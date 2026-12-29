import assert from 'node:assert/strict';
import {launch,fixture} from './luna-fixture.mjs';

const browser=await launch();
try{
 const {page,requests,errors}=await fixture(browser,route=>route.fulfill({json:{text:'Horario de prueba.'}}));
 await page.addInitScript(()=>{
  window.events=[];
  class Speech {
   start(){
    window.events.push(this.lang);
    this.onstart?.();
    const final=this.onresult,last=this.onend;
    window.sentence=(text,confirmed=true)=>final({results:[Object.assign([{transcript:text}],{isFinal:confirmed})]});
    window.finish=last;
    window.deny=()=>this.onerror?.({error:'not-allowed'});
   }
   stop(){this.onend?.()}
   abort(){window.events.push('abort')}
  }
  Object.defineProperty(window,'webkitSpeechRecognition',{value:Speech});
  Object.defineProperty(window,'SpeechRecognition',{value:undefined});
 });
 await page.reload();
 await page.click('#virtual');
 const mic=page.locator('#av-mic'),start=page.locator('#av-voice-start'),ask=page.locator('#ask'),send=page.locator('#av-send');
 const clickStart=async()=>{await mic.click();await start.click()};
 const visible=async locator=>locator.evaluate(el=>{
  const box=el.getBoundingClientRect();
  return box.x>=0&&box.y>=0&&box.bottom<=innerHeight+1&&box.right<=innerWidth+1;
 });
 for(const [width,height] of [[1280,860],[390,844],[320,568],[390,380]]){
  await page.setViewportSize({width,height});
  await mic.click();
  assert.match(await page.locator('#av-voice-note').innerText(),/procesar el audio en línea/);
  assert.deepEqual(await page.evaluate(()=>window.events),[]);
  assert.ok(await send.isDisabled());
  assert.ok(await visible(start));
  assert.ok(await visible(send));
  assert.ok(await visible(mic));
  assert.ok(await page.locator('#av-form').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
  await page.keyboard.press('Escape');
  assert.ok(await page.locator('#assistant').isVisible());
  assert.ok(await start.isHidden());
 }
 await page.setViewportSize({width:360,height:700});
 await ask.fill('¿Cuáles son');
 await clickStart();
 assert.deepEqual(await page.evaluate(()=>window.events),['es-SV']);
 assert.match(await page.locator('#av-voice-note').innerText(),/Escuchando/);
 await page.evaluate(()=>{
  window.sentence('las',false);
  document.querySelector('#av-form').requestSubmit();
  window.sentence('los horarios?');
  window.sentence('los horarios?');
 });
 assert.equal(requests.length,0);
 assert.equal(await ask.inputValue(),'¿Cuáles son');
 await start.click();
 assert.equal(await ask.inputValue(),'¿Cuáles son los horarios?');
 assert.equal(requests.length,0);
 assert.ok(await send.isEnabled());
 await send.click();
 await page.locator('#av-log .av-line:not(.av-me)').waitFor();
 assert.deepEqual(requests,[{message:'¿Cuáles son los horarios?'}]);
 await clickStart();
 await page.click('#av-voice-cancel');
 await page.evaluate(()=>{window.sentence('Ignorar');window.finish()});
 assert.equal(await ask.inputValue(),'');
 await clickStart();
 await ask.fill('Texto manual');
 await page.evaluate(()=>{window.sentence('Tardía');window.finish()});
 assert.equal(await ask.inputValue(),'Texto manual');
 for(const phrase of ['Mi DUI es 12345678-0','me llamo Prueba','mi contraseña es demo','x'.repeat(395)]){
  await clickStart();
  await page.evaluate(text=>{window.sentence(text);window.finish()},phrase);
  assert.equal(await ask.inputValue(),'Texto manual');
  assert.ok(await send.isEnabled());
 }
 await clickStart();
 await page.evaluate(()=>window.deny());
 assert.match(await page.locator('#av-note').innerText(),/permiso/);
 assert.equal(await ask.inputValue(),'Texto manual');
 await clickStart();
 await page.click('#dismiss');
 await page.waitForFunction(()=>document.querySelector('#ask').value==='');
 await page.evaluate(()=>{window.sentence('No se conserva');window.finish()});
 await page.click('#virtual');
 assert.equal(await ask.inputValue(),'');
 assert.deepEqual(requests,[{message:'¿Cuáles son los horarios?'}]);
 assert.deepEqual(errors,[]);
 assert.equal(await page.evaluate(()=>localStorage.length+sessionStorage.length),0);
 console.log('PASS: consentimiento, es-SV, 4 tamaños, revisión, envío manual, cancelación, datos sensibles, límites, permisos y cierre.');
}finally{await browser.close()}
