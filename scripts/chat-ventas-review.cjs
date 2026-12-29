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
  const errors = [], sends = [], messages = [], profiles = [];
  const profile = {hasName:false, hasPhone:false};
  const initialName = width === 390;
  const initialPhone = width === 1440;
  const name = 'Demo local', phone = '+12025550123';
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
      profile.hasName ||= Boolean(body.name);
      profile.hasPhone ||= Boolean(body.phone);
    } else if (body.action === 'profile') {
      profiles.push(body);
      assert.equal(sends[0].token,body.token);
      assert.ok(body.name || body.phone);
      assert.ok(!body.text && !body.requestId);
      assert.ok(!(profile.hasName && body.name));
      assert.ok(!(profile.hasPhone && body.phone));
      profile.hasName ||= Boolean(body.name);
      profile.hasPhone ||= Boolean(body.phone);
    } else {
      assert.deepEqual(Object.keys(body).sort(), ['action', 'token']);
      if (!messages.length) return route.fulfill({ status:404, headers, json:{ok:false,error:'not_found'} });
    }
    return route.fulfill({ headers, json:{ok:true,messages,profile} });
  });
  const page = await ctx.newPage();
  page.on('pageerror', e => errors.push(e.message));
  page.setDefaultTimeout(8000);
  const trigger = page.locator('button[aria-controls="pawwer-sales-chat"]:not([data-sales-resume])');
  const panel = page.locator('dialog#pawwer-sales-chat');
  const resume = page.locator('[data-sales-resume]');
  const send = panel.locator('button[type=submit]:not([data-sales-save])');
  const contact = panel.locator('[data-sales-contact]');
  const save = panel.locator('[data-sales-save]');
  const nameField = panel.locator('[name=name]');
  const phoneField = panel.locator('[name=phone]');
  const text = panel.locator('textarea');
  const shot = phase => page.screenshot({path:'.next/sales-' + width + '-' + phase + '.png',animations:'disabled'});
  try {
    await page.goto(origin + (en ? '/en' : '/?lang=es'), {waitUntil:'domcontentloaded'});
    await resume.waitFor();
    await page.locator('.cookies-compacto').waitFor();
    assert.equal(await panel.count(),0);
    const bubble = await resume.boundingBox();
    const banner = await page.locator('section:has(.cookies-compacto)').last().boundingBox();
    assert.ok(bubble.x >= banner.x+banner.width || bubble.y+bubble.height <= banner.y, 'Clear of cookies');
    await shot('bubble');
    if (width < 600) {
      await page.evaluate(()=>window.scrollTo({top:950,behavior:'instant'}));
      const fixed = page.locator('.cta-fija.visible a[href="#planes"]');
      await fixed.waitFor();
      const checkGap = async () => {
        const chat = await resume.boundingBox();
        const plans = await fixed.boundingBox();
        assert.ok(plans.y - chat.y - chat.height >= 8, 'Chat clear of See plans');
        assert.ok(chat.x >= 0 && chat.x+chat.width <= width && chat.y >= 0);
      };
      await checkGap();
      await page.locator('.cookies-compacto button').first().click();
      await page.locator('.cookies-compacto').waitFor({state:'detached'});
      await checkGap();
      await shot('with-cta');
      await fixed.click();
      await page.waitForURL('**#planes');
      await fixed.waitFor({state:'hidden'});
    }
    await resume.click();
    await panel.waitFor();
    assert.equal(await text.inputValue(),'');
    assert.equal(await nameField.count(),0);
    assert.equal(await phoneField.count(),0);
    await page.keyboard.press('Escape');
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
    if (initialName || initialPhone) {
      await contact.click();
      assert.equal(await phoneField.inputValue(),'');
      await phoneField.fill('555');
      await send.click();
      assert.equal(calls,0);
      await phoneField.fill(initialPhone ? '+1 (202) 555-0123' : '');
      if (initialName) await nameField.fill(name);
    }
    await text.fill('Mensaje de prueba');
    await send.click();
    await panel.getByRole('alert').waitFor();
    assert.equal(await text.inputValue(),'Mensaje de prueba');
    await send.click();
    await panel.locator('[data-side=assistant]').waitFor();
    assert.equal(sends.length, 2);
    assert.deepEqual(sends[0], sends[1]);
    assert.equal(sends[1].name,initialName ? name : undefined);
    assert.equal(sends[1].phone,initialPhone ? phone : undefined);
    assert.equal(sends[1].lang, en ? 'en' : 'es');
    assert.equal(sends[1].period,'anual');
    assert.ok(sends[1].plan);
    assert.ok(sends[1].requestId);
    await text.waitFor();
    assert.equal(await phoneField.count(),0);
    await text.fill('Otro mensaje');
    if (!initialName) {
      await contact.click();
      if (initialPhone) assert.equal(await phoneField.count(),0);
      await nameField.fill(name);
      await save.click();
      await text.waitFor();
      assert.deepEqual(profiles.at(-1),{action:'profile',token:sends[1].token,name});
      assert.equal(await text.inputValue(),'Otro mensaje');
    }
    if (!initialPhone) {
      await contact.click();
      assert.equal(await nameField.count(),0);
      await phoneField.fill('+1 (202) 555-0123');
      await save.click();
      await text.waitFor();
      assert.deepEqual(profiles.at(-1),{action:'profile',token:sends[1].token,phone});
      assert.equal(await text.inputValue(),'Otro mensaje');
    }
    assert.equal(await contact.count(),0);
    assert.equal(await panel.locator('[data-side=visitor]').count(),1);
    assert.equal(await panel.locator('[data-side=assistant]').count(),1);
    assert.equal(sends.length,2);
    await send.click();
    await panel.locator('[data-side=visitor]').nth(1).waitFor();
    assert.ok(!('phone' in sends[2]) && !('name' in sends[2]));
    assert.notEqual(sends[2].requestId,sends[1].requestId);
    assert.equal(sends[2].token,sends[1].token);
    await text.fill('Borrador');
    reply('team');
    await page.keyboard.press('Escape');
    await resume.locator('i').waitFor();
    await resume.click();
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
    await contact.waitFor();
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
