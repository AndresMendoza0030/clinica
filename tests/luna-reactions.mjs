import assert from 'node:assert/strict';
import { launch, fixture } from './luna-fixture.mjs';

// Exercise pending and cancelled requests, errors and untrusted replies in the production script.
const browser = await launch();
try {
  let release;
  const markup = '<img src=x onerror=alert(1)>';
  const {page, requests, ask, errors} = await fixture(browser, async (route, {message}) => {
    if (message === 'Pendiente') {
      await new Promise(resolve => {release = resolve});
      return route.fulfill({json:{text:'Respuesta antigua'}});
    }
    if (message === 'Red') return route.abort();
    if (message === 'Límite') return route.fulfill({status:429,json:{text:'Privado'}});
    if (message === 'Servidor') return route.fulfill({status:503,json:{text:'Privado'}});
    if (message === 'Vacío') return route.fulfill({json:{text:' '}});
    if (message === 'Navegar') return route.fulfill({json:{text:markup, links:[
      {href:'/#sedes',label:markup}, {href:'/#sedes',label:'Duplicado'},
      {href:'https://wa.me/50378205613',label:'WhatsApp'},
      {href:'https://wa.me/50378205613?text=no',label:'Rechazado'},
      {href:'https://wa.me/50311111111',label:'Rechazado'},
      {href:'https://example.org',label:'Rechazado'},
      {href:'https://www.clinicadrmendoza.com/portal-pacientes',label:'Rechazado'},
      {href:'javascript:alert(1)',label:'Rechazado'}, {href:'http://[',label:'Rechazado'}, null
    ]}});
    return route.fulfill({json:{text:'Respuesta nueva'}});
  });
  const log = page.locator('#av-log'), send = page.locator('#av-send');
  for (const action of ['#dismiss','#av-clear']) {
    release = null;
    const pending = page.waitForRequest('**/api/luna-pacientes');
    await page.fill('#ask','Pendiente');
    await send.click();
    await pending;
    assert.ok(await send.isDisabled());
    assert.match(await page.locator('#av-status').textContent(), /Consultando/);
    const n = requests.length;
    await page.fill('#ask','Ignorada');
    await page.press('#ask','Enter');
    assert.equal(requests.length,n);
    await page.click(action);
    if (action === '#dismiss') await page.click('#virtual');
    assert.equal(await log.textContent(),'');
    assert.equal(await page.inputValue('#ask'),'');
    assert.ok(await send.isEnabled());
    const answer = await ask('Nueva');
    release();
    assert.match(await answer.innerText(),/Respuesta nueva/);
    assert.doesNotMatch(await log.innerText(),/antigua|Ignorada|Pendiente/);
    assert.equal(await log.locator('.av-line').count(),2);
  }
  for (const error of ['Red','Servidor','Vacío','Límite']) {
    const answer = await ask(error);
    assert.match(await answer.innerText(),error==='Límite'?/límite temporal/:/no puedo conectarme/);
    assert.doesNotMatch(await answer.innerText(),/Privado/);
    assert.equal(await answer.locator('a').getAttribute('href'), '/#sedes');
    assert.ok(await send.isEnabled());
  }
  assert.equal(await log.locator('.av-line').count(),8, 'At most four visible exchanges');
  await ask('<svg onload=alert(1)>');
  const response = await ask('Navegar');
  assert.equal(await log.locator('img,svg,script').count(),0);
  assert.equal(await response.locator('p').textContent(), markup);
  const links = response.locator('a');
  assert.equal(await links.count(),2);
  assert.equal(await links.first().textContent(),markup);
  assert.equal(await links.first().getAttribute('href'), '/#sedes');
  assert.equal(await links.last().getAttribute('href'), 'https://wa.me/50378205613');
  await links.first().click();
  await page.waitForURL('**/#sedes');
  assert.equal(await page.locator('#assistant').isVisible(),false);
  await page.waitForFunction(() => !document.getElementById('av-log').childElementCount);
  assert.deepEqual(errors,[]);
  console.log('PASS: pending, duplicate submit, clear, close, late replies, errors, limits, safe text, approved links and navigation.');
} finally { await browser.close(); }
