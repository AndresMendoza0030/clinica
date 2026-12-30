import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {launch, origin} from './luna-fixture.mjs';
import worker from '../worker.js';

const env={LUNA_PATIENTS_ENABLED:'true', LUNA_PATIENTS_MODEL:'test', LUNA_PATIENTS_OPENAI_API_KEY:'local',
  LUNA_PATIENTS_BUDGET:{idFromName(){throw Error('La orden debe resolverse localmente')}}};
const browser=await launch();
try {
  for(const [width,height,mobile] of [[1440,900,false],[360,800,true]]) {
    const page=await browser.newPage({viewport:{width,height},isMobile:mobile,hasTouch:mobile,reducedMotion:'reduce'});
    page.setDefaultTimeout(7000);
    const activate=locator=>mobile?locator.tap():locator.click();
    const errors=[];
    page.on('pageerror',err=>errors.push(err.message));
    await page.context().route('**/*',async route=>{
      const req=route.request(),url=new URL(req.url());
      if(url.origin!==origin) return route.abort();
      const path=fileURLToPath(new URL('../public'+url.pathname,import.meta.url));
      if(url.pathname.startsWith('/assets/') && existsSync(path)) return route.fulfill({path});
      const response=await worker.fetch(new Request(url,{method:req.method(),headers:req.headers(),body:req.postData()}),env);
      return route.fulfill({status:response.status,headers:Object.fromEntries(response.headers),body:await response.text()});
    });
    await page.goto(origin+'/estudios.html');
    const input=page.locator('#query'), matches=page.locator('.matches .opt');
    for(const [query,title,side] of [['RM rodilla derecha','Resonancia de rodilla','derecho'],
      ['radiografía de tobillo izquierdo','Radiografía de tobillo','izquierdo']]) {
      await input.fill(query);
      assert.match(await matches.first().innerText(),new RegExp(title));
      assert.match(await page.locator('#inpage [role=status]').innerText(),new RegExp(side));
    }
    const order='resonancia de rodilla y hemograma';
    await input.fill(order);
    assert.equal(await matches.count(),2);
    assert.equal(await page.locator('#inpage h3').count(),2);
    await input.press('Enter');
    assert.ok(await matches.first().evaluate(el=>el===document.activeElement));
    await page.keyboard.press('ArrowDown');
    assert.ok(await matches.last().evaluate(el=>el===document.activeElement));
    await activate(matches.last());
    assert.equal(await page.locator('.sheet:target h2').innerText(),'Hemograma + plaquetas');
    await input.fill('hemogrma y examen desconocido');
    assert.match(await page.locator('#inpage').innerText(),/1 de 2/);
    assert.match(await page.locator('#inpage').innerText(),/aproximadas/);
    assert.match(await page.locator('#inpage').innerText(),/Sin coincidencias/);
    await input.fill('RX');
    assert.equal(await matches.count(),18);
    await activate(page.getByRole('button',{name:'Ver más estudios'}));
    assert.equal(await matches.count(),36);
    await input.press('Escape');
    assert.ok(await page.locator('#usual').isVisible());
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));

    await page.goto(origin);
    assert.equal(await page.locator('#query').count(),0);
    await activate(page.locator('#virtual'));
    await page.locator('#ask').fill('RM rodilla derecha y hemograma');
    await page.locator('#ask').press('Enter');
    const links=page.locator('#av-log .av-line:not(.av-me) a');
    await links.first().waitFor();
    assert.deepEqual(await links.evaluateAll(all=>all.map(a=>a.getAttribute('href'))),
      ['/estudios-rm.html#ficha-resonancia-de-rodilla','/laboratorio-hematologia.html#ficha-hemograma-plaquetas']);
    assert.match(await links.first().innerText(),/lado derecho/);
    const openSheet = async (link,title) => {
      const [popup]=await Promise.all([page.waitForEvent('popup'),activate(link)]);
      assert.equal(await popup.locator('.sheet:target h2').innerText(),title);
      assert.equal(await popup.evaluate(()=>window.opener),null);
      await popup.close();
      assert.ok(await page.locator('#assistant').isVisible());
    };
    await openSheet(links.first(),'Resonancia de rodilla');
    await openSheet(links.last(),'Hemograma + plaquetas');
    const ask=async message=>{
      await page.locator('#ask').fill(message);
      await activate(page.locator('#av-send'));
      await page.waitForFunction(()=>!document.querySelector('#av-send').disabled);
      assert.ok(await page.locator('#av-scroll').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
      return page.locator('#av-log .av-line:not(.av-me)').last();
    };
    const followup=await ask('¿Cómo me preparo?');
    assert.equal(await followup.locator('.av-sheet').count(),2);
    assert.match(await followup.innerText(),/lado derecho/);
    assert.match(await followup.innerText(),/El hemograma por sí solo/);
    const simple=await ask('TAC de tórax sin contraste');
    assert.match(await simple.innerText(),/TAC de tórax simple/);
    assert.doesNotMatch(await simple.innerText(),/6 horas/);
    const contrasted=await ask('¿Y con contraste?');
    assert.match(await contrasted.innerText(),/6 horas de ayuno y examen de creatinina/);
    await activate(page.locator('#av-clear'));
    assert.equal(await page.locator('#av-log .av-sheet').count(),0);
    await ask('¿Cómo me preparo?');
    assert.equal(await page.locator('#av-log .av-sheet').count(),0);
    assert.deepEqual(errors,[]);
    await page.close();
    console.log('PASS catálogo y asistente '+width+'×'+height+(mobile?' táctil':' escritorio'));
  }
} finally {await browser.close()}
