import assert from 'node:assert/strict';
import { launch, fixture } from './luna-fixture.mjs';

const browser = await launch();
try {
  const sizes = [[1280,900], [768,1024], [414,896], [390,844], [375,667], [320,568], [390,380]];
  const {page, ask, requests, config, errors} = await fixture(browser, route => route.fulfill({
    json: {text:'Plaza Farid, Avenida Roosevelt Norte #412.', links:[{label:'Contactar Plaza Farid',href:'https://wa.me/50378195960'}]}
  }));
  const dialog = page.locator('#assistant');
  assert.equal(await page.evaluate(() => document.activeElement.id), 'ask');
  assert.match(await dialog.innerText(), /Asistente virtual/);
  assert.doesNotMatch(await dialog.innerText(), /\bluna\b|vista previa/i);
  assert.equal(await page.locator('#av-shortcuts').isVisible(), false);
  assert.equal(await page.locator('#ask').getAttribute('maxlength'), '400');
  assert.equal(await page.locator('#av-privacy').isVisible(), false);

  for (const [width,height] of sizes) {
    await page.setViewportSize({width,height});
    const box = await dialog.boundingBox();
    assert.ok(box.x>=0 && box.y>=0 && box.x+box.width<=width+1 && box.y+box.height<=height+1);
    assert.ok(await page.locator('#av-scroll').evaluate(el => el.scrollWidth <= el.clientWidth+1));
    const sendBox = await page.locator('#av-send').boundingBox();
    assert.ok(sendBox.y >= 0 && sendBox.y + sendBox.height <= height, 'Send fits viewport');
    if (height > 500) {
      const portrait = await page.locator('#av-intro .av-portrait').boundingBox();
      const area = await page.locator('#av-scroll').boundingBox();
      assert.ok(portrait.width > 115 && portrait.height > portrait.width);
      assert.ok(portrait.y >= area.y-1 && portrait.y + portrait.height <= area.y+area.height+1);
    }
  }
  await page.setViewportSize({width:390,height:844});
  const artwork = () => page.locator('.av-portrait').evaluateAll(nodes => nodes.map(el => getComputedStyle(el).backgroundImage));
  const animations = () => page.locator('.av-portrait').evaluateAll(nodes => nodes.map(el => getComputedStyle(el,'::after').animationName));
  assert.ok((await artwork()).every(src => src.includes('/festiva.webp')));
  assert.deepEqual(await animations(), ['none','none']);
  await page.emulateMedia({reducedMotion:'no-preference'});
  assert.deepEqual(await animations(), ['av-glint','av-glint']);
  await page.evaluate(() => document.documentElement.removeAttribute('data-clinic-ny'));
  assert.ok((await artwork()).every(src => src.includes('/mascota.webp')));
  assert.deepEqual(await animations(), ['none','none']);

  await page.click('#av-quick');
  assert.deepEqual(await page.locator('#av-shortcuts a').evaluateAll(links => links.map(a => a.getAttribute('href'))),
    ['/estudios.html','/laboratorio.html','/#sedes']);
  await page.keyboard.press('Escape');
  assert.ok(await dialog.isVisible());
  assert.equal(await page.locator('#av-quick').getAttribute('aria-expanded'),'false');
  await page.click('#av-info');
  assert.match(await page.locator('#av-privacy').innerText(), /OpenAI/);
  const answer = await ask('¿Dónde queda Plaza Farid?');
  assert.deepEqual(requests, [{message:'¿Dónde queda Plaza Farid?'}]);
  assert.equal(await page.locator('.av-me').count(), 1);
  assert.match(await answer.innerText(), /Roosevelt/);
  const link = answer.locator('a');
  assert.equal(await link.count(),1);
  assert.equal(await link.getAttribute('href'),'https://wa.me/50378195960');
  assert.equal(await link.innerText(),'Contactar Plaza Farid');
  assert.equal(await link.getAttribute('target'),'_blank');
  assert.equal(await link.getAttribute('rel'),'noopener noreferrer');
  await page.click('#av-clear');
  assert.equal(await page.locator('#av-log .av-line').count(),0);
  assert.ok(await page.locator('#av-intro').isVisible());
  await page.keyboard.press('Escape');
  assert.equal(await dialog.isVisible(),false);
  assert.equal(await page.evaluate(() => document.activeElement.id),'virtual');
  config.enabled = false;
  await page.reload();
  await page.click('#virtual');
  assert.equal(await page.locator('#ask').isVisible(),false);
  assert.equal(await page.locator('#av-send').isVisible(),false);
  assert.match(await dialog.innerText(),/no disponible/i);
  assert.ok(await page.locator('#av-shortcuts').isVisible());
  await page.evaluate(() => {
    document.querySelector('#ask').value = 'Hola';
    document.querySelector('#av-form').requestSubmit();
  });
  assert.equal(requests.length,1, 'Disabled assistant sends no requests');
  assert.equal(await page.evaluate(() => localStorage.length+sessionStorage.length),0);
  assert.deepEqual(errors,[]);
  console.log('PASS: seven viewports, holiday artwork, reduced motion, free text, optional links, focus, clear and disabled state.');
} finally { await browser.close(); }
