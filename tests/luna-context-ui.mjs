import assert from 'node:assert/strict';
import { handleLuna } from '../luna/server.js';
import { launch, fixture, origin } from './luna-fixture.mjs';

const browser = await launch();
try {
  const env = {
    LUNA_PATIENTS_ENABLED: 'true', LUNA_PATIENTS_MODEL: 'mock', LUNA_PATIENTS_OPENAI_API_KEY: 'mock',
    LUNA_PATIENTS_BUDGET: {idFromName: x => x, get: () => ({fetch: async () => new Response(null,{status:204})})}
  };
  const {page, ask, requests, errors} = await fixture(browser, async (route, data) => {
    const req = new Request(route.request().url(), {method:'POST', headers:{origin,'Content-Type':'application/json'}, body:JSON.stringify(data)});
    const res = await handleLuna(req, env, async () => ({kind:'clarify',id:'sede'}));
    return route.fulfill({status:res.status, json:await res.json()});
  }, {viewport: {width:390,height:844},hasTouch:true,isMobile:true});
  await ask('¿Dónde quedan?');
  const answer = await ask('Farid');
  assert.deepEqual(requests[1], {message:'Farid',context:'sede'});
  assert.match(await answer.textContent(), /Roosevelt Norte #412/);
  await ask('¿Dónde quedan?');
  assert.deepEqual(requests[2], {message:'¿Dónde quedan?'});
  await page.click('#dismiss');
  await page.click('#virtual');
  await ask('Farid');
  assert.deepEqual(requests[3], {message:'Farid'});
  await page.evaluate(() => {const now = Date.now; Date.now = () => now() + 6 * 60 * 1000;});
  await ask('Farid');
  assert.deepEqual(requests[4], {message:'Farid'});
  await page.click('#av-clear');
  await ask('Farid');
  assert.deepEqual(requests.at(-1), {message:'Farid'});
  assert.equal(await page.evaluate(() => localStorage.length + sessionStorage.length), 0);
  assert.deepEqual(errors, []);
  console.log('PASS: mobile follow-up, Farid answer, close, expiry, clear, no history and no browser storage.');
} finally { await browser.close(); }
