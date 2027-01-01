// Ejecutar sobre next start local. No se navega al CRM ni a servicios remotos.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { parse } = require('next/dist/compiled/node-html-parser');
const port = Number(process.argv[2] || 4185);
const origin = 'http://localhost:' + port;
const site = 'https://www.pawwerapp.com';
const request = (path, headers = {}) => fetch(origin + path, {
  redirect: 'manual', headers: {'x-vercel-ip-country': 'MX', ...headers}
});

async function main(){
  const paths = [...(await (await request('/sitemap.xml')).text()).matchAll(/<loc>(.*?)<\/loc>/g)].map(m => {
    const url = new URL(m[1]);
    assert.equal(url.origin,site);
    return url.pathname;
  });
  assert.equal(paths.length,38);
  assert.equal(new Set(paths).size,38);
  const llms = await (await request('/llms.txt')).text();
  assert(!llms.includes('{{price.'));
  assert(llms.includes('PAWWER in English') && llms.includes('PAWWER en español'));
  const settings = require('../content/settings.json');
  assert((await (await request('/robots.txt')).text()).includes(site+'/sitemap.xml'));
  const titles = new Set(), descriptions = new Set(), pages = new Map(), links = new Set();
  for(const path of paths) {
    const response = await request(path);
    assert.equal(response.status,200,path);
    const page = parse(await response.text());
    assert.equal(page.querySelectorAll('h1').length,1,path);
    const english = path === '/en' || path.startsWith('/en/');
    assert.equal(page.querySelector('html')?.getAttribute('lang'), english ? 'en' : 'es-MX', path);
    assert(!page.text.includes('{{price.'),path);
    if(path.endsWith('/pawwer-vs-kommo')){
      assert(llms.includes(site+path),path);
      assert(page.querySelector('a[href="https://www.kommo.com/buy/tariff/"]'),path);
      assert(page.querySelector('main').text.includes('US'+settings.prices.esencial));
    }
    if(path.endsWith('/marketing-agencias') || path.endsWith('/agency-marketing')){
      assert(page.querySelector('main a[href="'+(english?'/en':'/')+'#agencia"]'),path);
      assert(!page.querySelector('main a[href$="/empresarial"]'),path);
    }
    const title = page.querySelector('title')?.text;
    const desc = page.querySelector('meta[name=description]')?.getAttribute('content');
    assert(title && !titles.has(title),path+' title');
    assert(desc && !descriptions.has(desc),path+' description');
    titles.add(title);
    descriptions.add(desc);
    assert(!page.querySelector('meta[name=robots]')?.getAttribute('content')?.includes('noindex'),path);
    assert.equal(new URL(page.querySelector('link[rel=canonical]')?.getAttribute('href')).href,site+path,path);
    const alternate = Object.fromEntries(page.querySelectorAll('link[hreflang]').map(l=>[l.getAttribute('hreflang'),new URL(l.getAttribute('href')).href]));
    pages.set(site+path,alternate);
    const graph = page.querySelectorAll('script[type="application/ld+json"]').flatMap(s=>JSON.parse(s.text)['@graph']||[]);
    if (['/','/en'].includes(path)) {
      const faq=graph.find(g=>g['@type']==='FAQPage');
      assert(faq && faq.mainEntity.length>0);
      assert.deepEqual(page.querySelectorAll('#faq summary').map(q=>q.text),faq.mainEntity.map(q=>q.name));
      assert.deepEqual(page.querySelectorAll('#faq details p').map(q=>q.text),faq.mainEntity.map(q=>q.acceptedAnswer.text));
      assert.equal(page.querySelectorAll('#planes [data-plan]').length,4);
      for (const slug of ['esencial','content_creator','escala','empresarial']) {
        assert(page.querySelector('#faq').text.includes('US'+settings.prices[slug]),slug);
        assert(llms.includes('US'+settings.prices[slug]),slug);
      }
      for (const a of page.querySelectorAll('a[href]')) {
        const url=new URL(a.getAttribute('href'),site+path);
        if(url.origin===site)links.add(url.pathname);
        if(url.pathname===path && url.hash)assert(page.querySelector(url.hash),url.href);
      }
      for (const v of page.querySelectorAll('video[data-src],main img')) {
        for(const attr of ['src','poster','data-src']){
          const file=v.getAttribute(attr);
          if(file?.startsWith('/') && !file.startsWith('/_next/'))assert(fs.existsSync('public'+file),file);
        }
      }
      assert.equal(page.querySelector('.filmbar strong').text,path==='/'?'Video cinemático para tus contenidos':'Cinematic video for your content');
      assert.equal(page.querySelector('#agencia img').getAttribute('src'),'/portada/katie-agencia.webp');
      const names=page.querySelectorAll('#rail .sample b').map(el=>el.text);
      assert.deepEqual(names.slice(1,5),path==='/'?['Gastronomía','Comerciales','UGC','Bienes raíces']:['Food & dining','Commercials','UGC','Real estate']);
      assert.equal(page.querySelectorAll('#rail video')[1].getAttribute('data-src'),'/portada/gastronomia.mp4');
    }
    for (const el of page.querySelectorAll('img,video')) {
      for(const attr of ['src','poster','data-src']) assert.doesNotMatch(el.getAttribute(attr)||'',/\/portada\/(moda|lanzamiento)\.|\/estilos\/(en\/)?(food_promo|brandforge-(retro|graffiti|maximalism|aurora|cyberpunk|surreal-design))\./);
    }
    if(/\/(planes|plans)\//.test(path)){
      const app=graph.find(g=>g['@type']==='SoftwareApplication');
      assert.equal(app?.offers?.url,site+path);
      assert(app.offers.price>0&&app.offers.priceCurrency==='USD');
      assert.equal(app.applicationSubCategory, path.endsWith('/content_creator') ? 'Content creation' : 'CRM');
      assert(page.querySelector('main').text.replaceAll(',','').includes('$'+app.offers.price),path);
    }
  }
  for(const [url,alt] of pages){
    assert.equal(alt['es-MX'],alt['x-default']);
    assert.equal(alt[url.startsWith(site+'/en/')||url===site+'/en'?'en':'es-MX'],url);
    for (const pair of Object.values(alt))assert.deepEqual(pages.get(pair),alt,url);
    if(/\/(planes|plans|soluciones|solutions|comparar|compare)\//.test(url))assert(links.has(new URL(url).pathname),url);
  }
  for(const [country,cookie,language,expected] of [
    ['MX','','en-US',200],['US','locale=es','es-MX',307],['BR','','es',307],
    ['ES','','es',307],['CA','','fr',307],['CO','','es',307],['US','locale=manual-es','en',200],
    ['MX','locale=manual-en','es',307],['','','es-MX',200],['','','en-US',307],['','','',200]
  ]) {
    const res=await request('/?utm_campaign=revision',{'x-vercel-ip-country':country,'accept-language':language,cookie});
    assert.equal(res.status,expected,JSON.stringify([country,cookie,language]));
    if(expected===307){
      const dest=new URL(res.headers.get('location'),origin);
      assert.equal(dest.pathname,'/en');
      assert.equal(dest.searchParams.get('utm_campaign'),'revision');
      assert(res.headers.get('cache-control').includes('no-store'));
    }
  }
  console.log(pages.size+' URLs, 2 portadas, 8 fichas y 11 casos de idioma verificados.');
}
main().catch(error=>{console.error(error);process.exitCode=1});
