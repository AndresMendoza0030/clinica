import assert from 'node:assert/strict';
import worker from '../worker.js';
import {records,categories,pageFor} from '../public/assets/procedimientos/datos.js';
import {find} from '../public/assets/procedimientos/buscar.js';
import {infoFor} from '../components/fichas.js';
const page=async path=> (await worker.fetch(new Request('https://www.clinicadrmendoza.com'+path))).text();
for (const path of ['/','/index.html','/historia','/portal-pacientes.html']) {
  assert.doesNotMatch(await page(path),/id="query"|assets\/procedimientos\/|id="ficha-/);
}
assert.equal(records.length,291);
assert.equal(new Set(records.map(r=>r.id)).size,291);
assert.equal(Object.keys(categories).length,14);
for(const path of ['/estudios.html','/laboratorio.html',...Object.keys(categories).map(pageFor)]){
  const html = await page(path);
  assert.match(html,/aria-label="Buscar en imágenes y laboratorio"/);
  assert.equal((html.match(/id="query"/g)||[]).length,1);
  assert.doesNotMatch(html,/\b(citas?|agendar|cotiz\w*|precios?|resultados?|Luna)\b/i);
  const items=records.filter(r=>pageFor(r.code)===path);
  assert.equal((html.match(/class="sheet"/g)||[]).length,items.length);
  assert.equal((html.match(/class="line"/g)||[]).length,items.length,path);
  for(const r of items){
    const {how,before,url}=infoFor(r);
    assert.ok(r.desc && before && how);
    assert.ok(['medlineplus.gov','www.radiologyinfo.org'].includes(new URL(url).hostname));
    assert.ok(html.includes('href="#'+r.id+'"'),r.name);
    assert.ok(html.includes('id="'+r.id+'"'),r.name);
    assert.ok(find(r.name).list.some(v=>v.id===r.id),r.name);
  }
}
for(const [q,expected] of [['rm rodilla','Resonancia de rodilla'],['hemogrma','Hemograma + plaquetas'],['TAC de tórax sin contraste','TAC de tórax simple'],['hepatitis A','Hepatitis A cualitativo / cuantitativo'],['azucar en sangre','Glucosa'],['EGO','Examen general de orina'],['TSH','TSH']]){
  assert.ok(find(q).list[0]?.name.includes(expected),q+' -> '+find(q).list[0]?.name);
}
console.log('PASS 291 fichas, sus enlaces, 14 categorías, búsqueda y aislamiento de la portada.');
