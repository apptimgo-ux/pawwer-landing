// Tras npm run build. Chrome limpio y una copia local del servidor de producción.
// El host .test evita que Next normalice 127.0.0.1 a localhost en la redirección.
process.env.NODE_ENV = 'production';
const assert = require('node:assert/strict');
const http = require('node:http');
const next = require('next');
const { chromium } = require('playwright');
const { once } = require('node:events');
const country = 'x-vercel-ip-country';
const query = '?utm_source=prueba&utm_medium=social&utm_campaign=dos%20idiomas&gclid=solo-test&periodo=anual&x=1&x=2';
const host = 'landing.test';

async function revisar(base, origin, browser) {
  for (const [headers, path, expected] of [
    [{}, '/', '/'],
    [{[country]:'US', cookie:'locale=es'}, '/', '/en'],
    [{[country]:'MX', cookie:'locale=en'}, '/', '/'],
    [{[country]:'US', cookie:'locale=manual-es'}, '/', '/'],
    [{[country]:'MX', cookie:'locale=manual-en'}, '/', '/en'],
    [{[country]:'US', 'sec-fetch-site':'same-origin'}, '/', '/'],
    [{[country]:'US', 'purpose':'prefetch'}, '/', '/'],
    [{[country]:'US', 'next-router-prefetch':'1'}, '/', '/'],
    [{[country]:'US'}, '/?lang=es', '/'],
    [{[country]:'MX'}, '/?lang=en', '/en'],
    [{[country]:'MX'}, '/en', '/en'],
    [{[country]:'MX'}, '/en/solutions/ad-analytics', '/en/solutions/ad-analytics'],
    [{[country]:'US'}, '/soluciones/analisis-anuncios', '/soluciones/analisis-anuncios'],
    [{[country]:'US'}, '/planes/esencial', '/planes/esencial'],
    [{[country]:'US'}, '/summit-inmobiliario/crecimiento', '/summit-inmobiliario/crecimiento'],
    [{'accept-language':'en;q=0.4,es-419;q=0.8'}, '/', '/'],
    [{'accept-language':'es;q=0,en-US'}, '/', '/en'],
    [{'accept-language':'*'}, '/', '/'],
    [{[country]:'XX','accept-language':'es-MX'}, '/', '/'],
    [{[country]:'ZZ','accept-language':'en-GB'}, '/', '/en'],
  ]) {
    const res = await fetch(base + path, { headers, redirect: 'manual', signal:AbortSignal.timeout(5000) });
    const redirect = path.startsWith('/?') || path === '/' ? expected === '/en' : false;
    assert.equal(res.status, redirect ? 307 : 200, JSON.stringify([headers,path]));
    assert.equal(res.headers.get('set-cookie'), null);
    if (redirect) assert.equal(new URL(res.headers.get('location'), origin).pathname, expected);
    if (path === '/' && !headers.purpose && !headers['next-router-prefetch']) {
      assert.match(res.headers.get('cache-control'), /private, no-store/);
    }
    await res.body?.cancel();
  }
  console.log('HTTP OK: 20 casos, rutas, cookies, idiomas ponderados y caché');

  for (const [pais, locale, path] of [
    ['MX','en-US','/'], ['US','es-MX','/en'], ['CA','fr-CA','/en'], ['ES','es-ES','/en'],
    ['CO','es-CO','/en'], ['BR','pt-BR','/en'], ['','es-MX','/'], ['','en-US','/en'],
  ]) {
    const mobile = pais === 'US';
    const context = await browser.newContext({ locale, serviceWorkers:'block',
      viewport: mobile ? { width:390, height:844 } : { width:1440, height:960 },
      reducedMotion:'reduce', extraHTTPHeaders: pais ? { [country]:pais } : {} });
    const visitas = [], scripts = [], docs = [], errores = [];
    // Interceptar ANTES de crear la pestaña. Nunca contactar a Analytics, Meta o CRM.
    await context.route('**/*', async route => {
      const r = route.request(), url = new URL(r.url());
      if (url.origin === origin && r.method() === 'GET' && !url.pathname.startsWith('/api/')) {
        if (['media','image'].includes(r.resourceType())) return route.abort();
        return route.continue();
      }
      if (url.href === 'https://crm.pawwerapp.com/api/landing/visita') {
        visitas.push(JSON.parse(r.postData()));
        return route.fulfill({ status:204 });
      }
      if (r.resourceType() === 'script') {
        scripts.push(url.hostname);
        return route.fulfill({ contentType:'application/javascript', body:'' });
      }
      return route.abort();
    });
    if (mobile) await context.addCookies([{ name:'locale', value:'es', url:origin }]);
    const p = await context.newPage();
    p.setDefaultTimeout(6500);
    p.on('pageerror', err => errores.push(err.message));
    const comprobarCampana = ruta => {
      const url = new URL(p.url());
      assert.equal(url.origin + url.pathname + url.hash, origin + ruta + '#planes');
      // Next puede serializar los espacios como "+" o "%20". Comprobar también claves repetidas.
      assert.deepEqual([...url.searchParams], [...new URLSearchParams(query)]);
    };
    const viaje = async (ruta) => {
      const solicitud = p.waitForRequest(r => r.url().endsWith('/api/landing/visita'));
      const res = await p.goto(origin + ruta, {waitUntil:'domcontentloaded'});
      await solicitud;
      assert.equal(res.status(), 200);
      docs.length = 0;
      for (let r = res.request(); r; r = r.redirectedFrom()) {
        docs.unshift(new URL(r.url()).pathname);
        if (r.redirectedTo()) assert.equal((await r.response()).status(), 307);
      }
    };
    const cambiar = async (a) => {
      if (mobile) await p.locator('.menu-btn').click();
      await Promise.all([p.waitForURL(u => u.pathname === a),
        p.locator('.lang-switch').click()]);
      assert.equal((await context.cookies()).find(c => c.name === 'locale')?.value, a === '/' ? 'manual-es' : 'manual-en');
    };
    await viaje('/' + query + '#planes');
    await p.getByRole('button',{name:path === '/' ? 'Rechazar opcionales' : 'Reject optional'}).waitFor();
    comprobarCampana(path);
    assert.deepEqual(docs, path === '/' ? ['/'] : ['/', '/en']);
    assert.deepEqual(visitas.map(v => [v.tipo,v.pagina,v.idioma,v.utm_source,v.utm_medium,v.utm_campaign]),
      [['visita',path,path === '/' ? 'es':'en','prueba','social','dos idiomas']]);
    assert.deepEqual(scripts, []);
    assert.equal(await p.locator('link[rel=canonical]').evaluate(a => a.href), 'https://www.pawwerapp.com'+path);
    if (mobile || pais === 'MX') {
      const aceptar = !mobile;
      await p.getByRole('button',{name:aceptar ? 'Aceptar todas':'Reject optional'}).click();
      if (aceptar) {
        await p.waitForFunction(() => !!window.fbq && !!window.gtag);
        await p.waitForLoadState('load');
        assert.deepEqual(await p.evaluate(() => [
          window.dataLayer.filter(v => v[1] === 'page_view').length,
          window.fbq.queue.filter(v => v[1] === 'PageView').length,
        ]), [1,1]);
      }
      // Examinar el destino localmente después del manejador de atribución.
      const crm = new URL(await p.locator('a.login').evaluate(link => {
        link.addEventListener('click', e => e.preventDefault(), { once:true });
        link.click();
        return link.href;
      }));
      assert.equal(crm.host,'crm.pawwerapp.com');
      assert.equal(crm.searchParams.get('utm_campaign'),'dos idiomas');
      assert.equal(crm.searchParams.get('gclid'), aceptar ? 'solo-test' : null);
      assert.equal(crm.searchParams.get('ad_consent'), aceptar ? 'granted' : null);
      const otra = mobile ? '/' : '/en';
      await cambiar(otra);
      comprobarCampana(otra);
      await viaje('/');
      assert.equal(p.url(),origin + otra);
      await viaje(mobile ? '/en' : '/soluciones/analisis-anuncios');
      assert.equal(new URL(p.url()).pathname,mobile ? '/en' : '/soluciones/analisis-anuncios');
      await viaje('/');
      assert.equal(p.url(),origin + otra);
      if (mobile) assert.deepEqual(scripts, []);
      else for (const proveedor of ['connect.facebook.net','www.googletagmanager.com']) assert.ok(scripts.includes(proveedor));
    }
    assert.deepEqual(errores, []);
    console.log(pais || 'sin país',locale,'→',path,'OK');
    await context.close();
  }
}

(async function main(){
  let handler, browser, app;
  const server = http.createServer((req,res)=>handler(req,res));
  server.listen(0,'127.0.0.1');
  await once(server,'listening');
  const port = server.address().port;
  try {
    app = next({dev:false, hostname:host, port});
    await app.prepare();
    console.log('Next preparado');
    handler = app.getRequestHandler();
    // La resolución externa también se bloquea si alguna petición elude el interceptor.
    browser = await chromium.launch({channel:'chrome', headless:true,
      args:['--host-resolver-rules=MAP landing.test 127.0.0.1, MAP * ~NOTFOUND, EXCLUDE 127.0.0.1',
        '--proxy-server=http://127.0.0.1:1','--proxy-bypass-list=landing.test']});
    console.log('Chrome de prueba preparado');
    await revisar('http://127.0.0.1:'+port,'http://'+host+':'+port,browser);
  } catch (e) {
    console.error(e); process.exitCode = 1;
  } finally {
    await browser?.close();
    server.close();
    server.closeAllConnections();
    await app?.close();
  }
})().then(() => process.exit(process.exitCode || 0)).catch(e => { console.error(e); process.exit(1); });
