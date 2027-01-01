const { chromium } = require('playwright');
const origin = 'http://127.0.0.1:' + Number(process.argv[2] || 3129);
const host = 'https://www.pawwerapp.com';
const errors = [];
const check = (ok, what) => { if (!ok) errors.push(what) };
async function inspectEditor(browser) {
  const settings = require('../content/settings.json');
  const ctx = await browser.newContext({serviceWorkers:'block', reducedMotion:'reduce'});
  try {
    // Padre local mínimo para probar el contrato postMessage sin abrir el CMS o autenticarlo.
    await ctx.route('**/*', route => {
      const req = route.request();
      const url = new URL(req.url());
      if (url.origin !== origin || req.method() !== 'GET' || url.pathname.startsWith('/api/')) return route.abort();
      if (url.pathname === '/fixture-editor') return route.fulfill({
        contentType: 'text/html', body: '<script>window.addEventListener("message",e=>{if(e.origin===location.origin&&e.data?.type==="pawwer:preview-ready")window.ready=true})</script><iframe src="/editor-preview"></iframe>'
      });
      return ['document','script','stylesheet','font'].includes(req.resourceType()) ? route.continue() : route.abort();
    });
    const page = await ctx.newPage();
    page.on('pageerror',e=>errors.push(e.message.slice(0,100)));
    await page.goto(origin+'/fixture-editor');
    await page.waitForFunction(()=>window.ready);
    const send = data => page.evaluate(d => document.querySelector('iframe').contentWindow.postMessage(d,location.origin),data);
    const frame = page.frameLocator('iframe');
    for (const locale of ['es','en']) {
      const draft = { ...require('../content/'+locale+'.json') };
      draft.blocks = [{type:'faq',anchor:'faq',items:[{q:'Pending'}]}];
      await send({type:'pawwer:draft',kind:'content',locale,data:draft});
      await frame.locator('#faq summary').filter({hasText:'Pending'}).waitFor({state:'attached',timeout:6000});
      const amount = locale === 'es' ? '$123' : '$456';
      await send({type:'pawwer:draft',kind:'settings',locale,data:{...settings,prices:{...settings.prices,esencial:amount}}});
      for (const selector of ['.faq__list', '[data-plan="esencial"] .plan__price']) {
        await frame.locator(selector).filter({hasText:amount}).waitFor({state:'attached',timeout:6000});
      }
    }
    console.log('Editor ES/EN: FAQ drafts and price changes verified');
  } finally { await ctx.close(); }
}
async function inspect(browser) {
  const xml = await (await fetch(origin+'/sitemap.xml')).text();
  const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);
  check(urls.length===38 && new Set(urls).size===38,'sitemap');
  const robots = await (await fetch(origin+'/robots.txt')).text();
  check(robots.includes('Sitemap: '+host+'/sitemap.xml') && !/^Disallow: \/$/m.test(robots),'robots');
  // Auditar el canonical español en su mercado. Los demás países se prueban en idioma-review.cjs.
  const page = await browser.newPage({javaScriptEnabled:false,locale:'en-US',extraHTTPHeaders:{'x-vercel-ip-country':'MX'}});
  await page.route('**/*',r=>new URL(r.request().url()).origin===origin && ['document','stylesheet'].includes(r.request().resourceType()) ? r.continue():r.abort());
  const pages = new Map(), links = new Set(), titles=new Set(), descriptions=new Set();
  for (const url of urls) {
    const path = new URL(url).pathname;
    const res=await page.goto(origin+path);
    check(new URL(url).origin===host && res.status()===200 && page.url()===origin+path,path+' HTTP');
    const data=await page.evaluate(()=>({
      canonical:[...document.querySelectorAll('link[rel=canonical]')].map(l=>l.href),
      alt:Object.fromEntries([...document.querySelectorAll('link[hreflang]')].map(l=>[l.hreflang,l.href])),
      title:document.title, description:document.querySelector('meta[name=description]')?.content,
      headings:document.querySelectorAll('h1').length, lang:document.documentElement.lang,
      robots:document.querySelector('meta[name=robots]')?.content,
      links:[...document.links].map(a=>a.pathname),
      graph:[...document.querySelectorAll('script[type="application/ld+json"]')].flatMap(s=>JSON.parse(s.textContent)['@graph']||[]),
      text:document.body.innerText, pricing:!!document.getElementById('planes')
    }));
    pages.set(path,data);
    check(data.lang === (path==='/en'||path.startsWith('/en/')?'en':'es-MX'), path+' document language');
    if(['/','/en'].includes(path)){data.links.forEach(l=>links.add(l));check(data.pricing,path+' missing plans anchor')}
    check(data.canonical.length===1 && data.canonical[0]===host+path,path+' canonical '+data.canonical);
    check(!data.robots?.includes('noindex') && data.headings===1 && data.text.length>300,path+' HTML '+data.headings);
    check(data.title && !titles.has(data.title),path+' title');
    check(data.description && !descriptions.has(data.description),path+' description');
    titles.add(data.title);descriptions.add(data.description);
    if(/\/(planes|plans)\//.test(path)){
      const app=data.graph.find(x=>x['@type']==='SoftwareApplication');
      check(app?.offers?.url===host+path && Number(app.offers.price)>0 && app.offers.priceCurrency==='USD' && data.text.replaceAll(',','').includes('$'+app.offers.price) && !data.graph.some(x=>x['@type']==='Product'),path+' offer');
    }
  }
  for (const [path,d] of pages){
    check(d.alt['x-default']===d.alt['es-MX'] && d.alt[path.startsWith('/en/')||path==='/en'?'en':'es-MX']===host+path,path+' language');
    for(const lang of ['es-MX','en']) {
      const other = pages.get(new URL(d.alt[lang]||origin).pathname);
      check(other && ['es-MX','en','x-default'].every(k=>other.alt[k]===d.alt[k]),path+' reciprocal '+lang);
    }
    if(/\/(soluciones|solutions|planes|plans|comparar|compare)\//.test(path))check(links.has(path),path+' orphan');
  }
  console.log({pages:pages.size,titles:titles.size,descriptions:descriptions.size,errors});
  await page.close();
  for(const [name,width,height] of [['desktop',1440,1000],['mobile',390,940]]) {
    const p=await browser.newPage({viewport:{width,height},reducedMotion:'reduce',extraHTTPHeaders:{'x-vercel-ip-country':'MX'}});
    await p.route('**/*',r=>new URL(r.request().url()).origin===origin && r.request().method()==='GET' && !r.request().url().includes('/api/') && r.request().resourceType()!=='media' ? r.continue():r.abort());
    p.on('pageerror',e=>errors.push(e.message.slice(0,100)));
    await p.goto(origin+'/');
    await p.getByRole('button',{name:'Rechazar opcionales'}).click({timeout:6000});
    await p.evaluate(()=>document.fonts.ready);
    const cookieColor = () => p.locator('.pastilla-cookies').evaluate(el => getComputedStyle(el).color);
    check(await cookieColor()==='rgb(209, 209, 213)',name+' cookies /');
    await p.screenshot({path:'./.next/inicio-'+name+'.png'});
    await p.getByRole('link',{name:'Análisis de anuncios',exact:true}).first().click({timeout:7000});
    await p.waitForURL('**/soluciones/analisis-anuncios');
    await p.evaluate(()=>document.fonts.ready);
    await p.locator('figure output').filter({hasText:/^MXN\s*400\.00$/}).waitFor();
    await p.evaluate(()=>window.scrollTo(0,0));
    await p.screenshot({path:'./.next/seo-'+name+'.png',fullPage:true});
    await p.locator('a[hreflang=en]').first().evaluate(a=>a.click());
    await p.waitForURL('**/en/solutions/ad-analytics');
    await p.locator('main a[href="/en#planes"]').first().evaluate(a=>a.click());
    await p.waitForURL('**/en#planes');
    for(const path of pages.keys()) if(/\/(soluciones|solutions|comparar|compare)\//.test(path)){
      await p.goto(origin+path);
      check(await cookieColor()==='rgb(75, 77, 87)',name+' cookies '+path);
      const shot=p.locator('figure img');
      if(await shot.count())await shot.evaluate(img=>img.decode());
      check(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),name+path);
      if(/pawwer-vs-kommo|marketing-agencias|automatizacion-whatsapp|crm-con-ia/.test(path)){
        await p.screenshot({path:'./.next/'+name+'-'+path.slice(1).replaceAll('/','-')+'.png',fullPage:true});
      }
    }
    await p.close();
  }
  await inspectEditor(browser);
  console.log('Desktop / mobile',errors.length,'errors');
  if(errors.length)throw Error(errors.join('\n'));
}
(async()=>{const b=await chromium.launch({channel:'chrome',headless:true,args:['--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1']});try{await inspect(b)}finally{await b.close()}})().catch(e=>{console.error(e.message);process.exitCode=1});
