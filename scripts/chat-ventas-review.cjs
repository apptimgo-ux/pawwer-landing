// Ejecutar contra next start local. Todo acceso al CRM se simula en el navegador.
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const origin = 'http://127.0.0.1:' + Number(process.argv[2] || 3178);
const api = 'https://crm.pawwerapp.com/api/landing/chat';

async function review(browser, en, width) {
  const ctx = await browser.newContext({
    viewport: { width, height: width === 320 ? 568 : width < 600 ? 740 : 850 },
    isMobile: width < 600, hasTouch: width < 600,
    locale: en ? 'en-US' : 'es-MX', serviceWorkers: 'block',
  });
  const errors = [], sends = [], messages = [];
  const headers = { 'access-control-allow-origin': origin, 'access-control-allow-methods': 'POST',
    'access-control-allow-headers': 'content-type' };
  let calls = 0, expire = false;
  const reply = side => messages.push({ id: 'answer-' + messages.length, side, at: new Date().toISOString(),
    text: side === 'assistant' ? 'Prueba por IA' : '<b>Prueba de respuesta por una persona</b>' });
  await ctx.route('**/*', async route => {
    const request = route.request();
    if (new URL(request.url()).origin === origin) return route.continue();
    if (request.url() !== api) return route.abort();
    if (request.method() === 'OPTIONS') return route.fulfill({ status:204, headers });
    assert.equal(request.method(), 'POST');
    assert.equal(request.headers().origin, origin);
    assert.equal(request.headers().cookie, undefined);
    const body = request.postDataJSON();
    assert.match(body.token, /^[a-f0-9]{64}$/);
    ++calls;
    if (expire) return route.fulfill({ status:410, headers, json:{ok:false,error:'expired'} });
    if (body.action === 'send') {
      sends.push(body);
      if (sends.length === 1) return route.abort();
      messages.push({id:'test-' + sends.length, text:body.text, side:'visitor',
        requestId:body.requestId, at:new Date().toISOString()});
      if (sends.length === 2) reply('assistant');
    } else {
      assert.deepEqual(Object.keys(body).sort(), ['action', 'token']);
      if (!messages.length) return route.fulfill({ status:404, headers, json:{ok:false,error:'not_found'} });
    }
    return route.fulfill({ headers, json:{ok:true,messages} });
  });
  const page = await ctx.newPage();
  page.on('pageerror', e => errors.push(e.message));
  page.setDefaultTimeout(8000);
  const trigger = page.locator('button[aria-controls="pawwer-sales-chat"]:not([data-sales-resume])');
  const panel = page.locator('dialog#pawwer-sales-chat');
  const resume = page.locator('[data-sales-resume]');
  const send = panel.locator('button[type=submit]');
  const text = panel.locator('textarea');
  const shot = phase => page.screenshot({path:'.next/sales-' + width + '-' + phase + '.png',animations:'disabled'});
  try {
    await page.goto(origin + (en ? '/en' : '/?lang=es') + '#planes', {waitUntil:'domcontentloaded'});
    await trigger.first().click();
    await panel.waitFor();
    assert.equal(calls, 0);
    await page.keyboard.press('Escape');
    await page.goto(origin + (en ? '/en/plans/escala' : '/planes/escala') + '?periodo=anual', {waitUntil:'domcontentloaded'});
    await trigger.first().click();
    await panel.waitFor();
    assert.equal(await trigger.count(), 2);
    assert.match(await text.inputValue(), en ? /annual/i : /anual/i);
    await shot('open');
    const initial = await panel.locator('h3').boundingBox();
    const title = await panel.locator('h2').boundingBox();
    assert.ok(initial.y >= title.y + title.height, 'Visible welcome on small screens');
    assert.ok(await panel.evaluate(node => node.scrollWidth <= node.clientWidth + 1));
    await send.click();
    await panel.locator('[name=name]').fill('Demo local');
    await panel.locator('[name=phone]').fill('555');
    await send.click();
    assert.equal(calls, 0);
    await panel.locator('[name=phone]').fill('+1 (202) 555-0123');
    await text.fill('Mensaje de prueba');
    await send.click();
    await panel.getByRole('alert').waitFor();
    assert.equal(await text.inputValue(),'Mensaje de prueba');
    await send.click();
    await panel.locator('[data-side=assistant]').waitFor();
    assert.equal(sends.length, 2);
    assert.deepEqual(sends[0], sends[1]);
    assert.equal(sends[1].name,'Demo local');
    assert.equal(sends[1].phone,'+12025550123');
    assert.equal(sends[1].lang, en ? 'en' : 'es');
    assert.equal(sends[1].period,'anual');
    assert.ok(sends[1].plan);
    assert.ok(sends[1].requestId);
    assert.equal(await panel.locator('[name=phone]').count(), 0);
    await text.fill('Otro mensaje');
    await send.click();
    await panel.locator('[data-side=visitor]').nth(1).waitFor();
    assert.ok(!('phone' in sends[2]) && !('name' in sends[2]));
    assert.notEqual(sends[2].requestId,sends[1].requestId);
    assert.equal(sends[2].token,sends[1].token);
    await text.fill('Borrador');
    reply('team');
    await page.keyboard.press('Escape');
    await resume.locator('i').waitFor();
    await trigger.last().click();
    assert.equal(await panel.locator('[data-side=team] p').textContent(),messages.at(-1).text);
    assert.equal(await text.inputValue(),'Borrador');
    await shot('conversation');
    assert.doesNotMatch(await page.evaluate(()=>JSON.stringify(sessionStorage)), /Demo local|5550123|Borrador|Otro mensaje/);
    await page.reload({waitUntil:'domcontentloaded'});
    await resume.click();
    await panel.locator('[data-side=team]').waitFor();
    assert.equal(await panel.locator('[data-side=visitor]').count(), 2);
    expire = true;
    await text.fill('Nuevo borrador');
    await send.click();
    await panel.locator('[role=alert] button').click();
    await panel.locator('[name=phone]').waitFor();
    assert.equal(await text.inputValue(),'Nuevo borrador');
    assert.equal(await panel.locator('[data-side]').count(),0);
    assert.deepEqual(errors,[]);
    assert.equal(ctx.pages().length,1);
    console.log(en ? 'EN' : 'ES',width,'OK');
  } catch (e) {
    await shot('error').catch(()=>{});
    console.error(width,errors, await panel.innerText({timeout:600}).catch(()=>'sin panel'));
    throw e;
  } finally {
    await ctx.close();
  }
}

(async()=>{
  const browser = await chromium.launch({channel:'chrome',headless:true,args:['--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1']});
  try {
    const results = await Promise.allSettled([review(browser,false,320),review(browser,false,390),review(browser,true,1440)]);
    for (const result of results) if (result.status === 'rejected') throw result.reason;
  } finally { await browser.close(); }
})().catch(e=>{console.error(e); process.exitCode = 1;});
