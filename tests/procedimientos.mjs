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

const first = q => find(q).list[0]?.name;
for(const [q, expected,side] of [
  ['RM rodilla derecha','Resonancia de rodilla','derecha'],
  ['radiografía de tobillo izquierdo','Radiografía de tobillo','izquierda'],
  ['R. M. N. de hombro izq.','Resonancia de hombro','izquierda'],
  ['placa de costillas del lado derecho','Radiografía unilateral de costillas','derecha'],
  ['RX ambas costillas','Radiografía bilateral de costillas','bilateral'],
  ['RM rodillas derecha e izquierda','Resonancia de rodilla','bilateral'],
  ['RX pie derecho','Radiografía de pie','derecha'],
  ['TC de tórax c/c','TAC de tórax con contraste',''],
  ['TC de tórax s/c','TAC de tórax simple',''],
  ['RX cadera lat.','Radiografía de cadera lateral',''],
  ['Doppler arterial MID','Doppler arterial de miembros inferiores','derecha'],
  ['sonograma de tiroides','Ultrasonografía de tiroides',''],
  ['placa de quijada','Radiografía de mandíbula',''],
  ['examen de pupú','Examen general de heces',''],
  ['E.G.O.','Examen general de orina',''],
  ['hemogrma','Hemograma + plaquetas',''],
]) {
  const {groups}=find(q);
  assert.equal(groups.length,1,q);
  assert.equal(first(q),expected,q);
  assert.equal(groups[0].side,side,q);
}
for(const q of ['hepatitis E','T5 libre','glucosa en orina','RM rodilla con contraste',
  'hemograma derecho','RM rodilla sin y con contraste','TAC de tórax con y sin contraste']) {
  assert.equal(find(q).list.length,0,q);
}
for(const r of records) assert.equal(find(r.name).groups.length,1,r.name);
assert.equal(find('hemogrma').soft,true);
assert.equal(find('hemogrma','all','',{strict:true}).list.length,0);
for(const q of ['TC tórax s/c','RX de costillas derechas']) {
  assert.ok(find(q).list.every(r=>!/con contraste|bilateral/.test(r.name)),q);
}
for(const [q,expected] of [
  ['resonancia de rodilla y hemograma',['Resonancia de rodilla','Hemograma + plaquetas']],
  ['TAC abdomen y pelvis + glucosa; prueba inventada',['TAC de abdomen y pelvis','Glucosa',undefined]],
  ['IRM abdomen y pelvis',['Resonancia de abdomen','Resonancia de pelvis']],
  ['RX rodilla y tobillo izq.', ['Radiografía de rodilla','Radiografía de tobillo']],
  ['EGO / hemograma, TSH',['Examen general de orina','Hemograma + plaquetas','TSH']],
  ['RX columna lumbar AP y lateral y EGO',['Radiografía de columna lumbar AP y lateral','Examen general de orina']],
]) assert.deepEqual(find(q).groups.map(g=>g.list[0]?.name),expected,q);
assert.equal(find('RM rodilla y hemograma','lab').list.length,1);
console.log('PASS órdenes con lateralidad, alcance, términos alternativos, protocolos y combinaciones.');
for(const [q,expected] of [
  ['placa de pecho PA','Radiografía de tórax PA'],
  ['RX tórax AP','Radiografía de tórax AP portátil'],
  ['Doppler venoso MSI','Doppler venoso de miembros superiores'],
  ['creatinina en orina','Creatinina en orina'],
  ['VMA cuantitativo','VMA cuantitativo'],
  ['VMA cualitativo','VMA cualitativo'],
  ['PSA libre','PSA libre'],
]) assert.deepEqual(find(q).list.map(r=>r.name),[expected],q);
