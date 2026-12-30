import assert from 'node:assert/strict';
import { handleLuna, selectWithOpenAI } from '../luna/server.js';
import { fallback } from '../luna/catalog.js';
import { infoFor } from '../components/fichas.js';
import { records, pageFor } from '../public/assets/procedimientos/datos.js';
import { readSheets } from '../luna/procedures.js';

const origin='https://clinica.example';
let calls=0;
const env={
  LUNA_PATIENTS_ENABLED:'true',LUNA_PATIENTS_MODEL:'mock',LUNA_PATIENTS_OPENAI_API_KEY:'mock',
  LUNA_PATIENTS_BUDGET:{idFromName:x=>x,get:()=>({fetch:async()=>{
    calls++;
    return new Response(null,{status:204});
  }})}
};
const request=body=>new Request(origin+'/api/luna-pacientes',{
  method:'POST',headers:{origin,'content-type':'application/json'},body:JSON.stringify(body)
});
async function ask(message,context,provider=()=>assert.fail('Unexpected provider request')) {
  const response=await handleLuna(request({message,context}),env,provider);
  assert.equal(response.status,200,message);
  assert.equal(response.headers.get('cache-control'),'no-store');
  return response.json();
}
const names=data=>data.cards.map(c=>c.label);
const hrefs=data=>data.cards.map(c=>c.href);
const cardUrl=r=>pageFor(r.code)+'#'+r.id;
const named=name=>records.find(r=>r.name===name);

for (const record of records) {
  const {before,how,note}=infoFor(record);
  const basic=await ask(record.name);
  assert.deepEqual(hrefs(basic),[cardUrl(record)],record.name);
  assert.deepEqual(basic.links,[{label:record.name,href:cardUrl(record)}]);
  assert.equal(basic.cards[0].detail,[before,note].filter(Boolean).join('\n'));
  assert.ok(readSheets(basic.context),record.name);
  assert.equal((await ask('¿Cómo me preparo para '+record.name+'?')).cards[0].detail,basic.cards[0].detail);
  assert.equal((await ask('¿Para qué sirve?',basic.context)).cards[0].detail,record.desc);
  assert.equal((await ask('¿Cómo se realiza?',basic.context)).cards[0].detail,how);
}
for (const [i,r] of records.entries()) {
  const other=records[(i+1)%records.length];
  const query='Me indicaron '+r.name+' y '+other.name;
  const pair=await ask(query);
  assert.deepEqual(hrefs(pair),[cardUrl(r),cardUrl(other)],query);
  assert.ok(pair.cards.every(c=>!c.detail.startsWith('Posible')),query);
}
assert.equal(calls,0);
console.log('PASS 291 records and 291 pairs, exact links, institutional preparation, purpose and procedure.');

const order=await ask('Hola, ¿qué preparación necesito para una RM de rodilla derecha y un hemograma?');
assert.deepEqual(hrefs(order),['/estudios-rm.html#ficha-resonancia-de-rodilla',
  '/laboratorio-hematologia.html#ficha-hemograma-plaquetas']);
assert.match(order.cards[0].label,/lado derecho/);
assert.equal(order.cards[1].detail,infoFor(named('Hemograma + plaquetas')).before);
assert.deepEqual((await ask('¿Cómo me preparo para ambos?',order.context)).cards,order.cards);
assert.deepEqual((await ask('¿Y para el segundo?',order.context)).cards,[order.cards[1]]);
assert.deepEqual((await ask('¿Y la izquierda?',order.context)).cards[0].label,'Resonancia de rodilla (lado izquierdo, según su orden)');
const double=await ask('RM rodilla derecha, RM rodilla izquierda y hemograma');
assert.equal(double.cards.length,2);
assert.match(double.cards[0].label,/lado derecho y lado izquierdo/);
assert.deepEqual((await ask('El segundo',double.context)).cards,[order.cards[1]]);
const clarifying=await ask('¿Cómo me preparo?');
assert.equal(clarifying.context,'preparacion');
assert.deepEqual((await ask('RM rodilla derecha y hemograma',clarifying.context)).cards,order.cards);
assert.deepEqual(names(await ask('TAC abdomen y pelvis, TSH y T4 libre')),['TAC de abdomen y pelvis','TSH','T4 libre']);
assert.deepEqual(names(await ask('RX rodilla y tobillo izq.')),['Radiografía de rodilla','Radiografía de tobillo (lado izquierdo, según su orden)']);
assert.deepEqual(names(await ask('E.G.O. / cuadro hemático + HbA1c')),['Examen general de orina','Hemograma + plaquetas','Hemoglobina glicosilada (HbA1c)']);
assert.deepEqual(names(await ask('RM abdomen y pelvis con contraste')),['Resonancia de abdomen','Resonancia de pelvis (con contraste, según su orden)']);
const partial=await ask('Glucosa y examen desconocido');
assert.equal(partial.cards.length,1);
assert.match(partial.text,/No pude identificar todos/);
const typo=await ask('hemogrma');
assert.match(typo.cards[0].detail,/Posible/);
assert.equal((await ask('Sí',typo.context)).cards[0].detail,order.cards[1].detail);
const us=await ask('Ultrasonido vesical y transvaginal');
assert.match(us.cards[0].detail,/vejiga llena/);
assert.doesNotMatch(us.cards[1].detail,/vejiga llena/);
for(const query of ['USG de próstata','USG pélvica','sodio, potasio y cloro','PSA','rodilla derecha']) {
  const data=await ask(query);
  for (const card of data.cards) assert.match(card.detail,/Posible/,query);
}
const thorax=await ask('TAC de tórax');
assert.equal(thorax.cards.length,3);
assert.doesNotMatch(thorax.text,/creatinina|6 horas/);
const simple=await ask('Sin contraste',thorax.context);
assert.deepEqual(names(simple),['TAC de tórax simple']);
assert.doesNotMatch(simple.text,/6 horas|creatinina/);
const contrast=await ask('¿Y con contraste?',simple.context);
assert.deepEqual(names(contrast),['TAC de tórax con contraste']);
assert.match(contrast.text,/6 horas de ayuno y examen de creatinina/);
assert.deepEqual((await ask('TC tórax s/c',contrast.context)).cards,simple.cards);
assert.deepEqual((await ask('TC tórax c/c')).cards,contrast.cards);
assert.deepEqual((await ask('¿Cuántas horas de ayuno necesito para TAC de tórax con contraste?')).cards,contrast.cards);
for(const q of ['RM cerebral sin contraste','RM rodilla derecha sin contraste','TC abdomen simple']){
  const res=await ask(q);
  assert.match(res.text,/Ficha general/);
  assert.doesNotMatch(res.text,/angio|creatinina|6 horas/i);
}
assert.deepEqual(names(await ask('Angio cerebral sin contraste')),['Angiorresonancia cerebral sin contraste']);
const cerebral=await ask('RM cerebral');
assert.deepEqual(names(cerebral),['Resonancia de cerebro']);
assert.deepEqual(hrefs(await ask('¿Y sin contraste?',cerebral.context)),hrefs(cerebral));
assert.deepEqual(names(await ask('USG ginecológico abdominal')),['Ultrasonografía ginecológica abdominal']);
assert.match((await ask('¿Qué preparación lleva un ultrasonido vesical?')).text,/vejiga llena/);
assert.doesNotMatch((await ask('¿Cuál es el horario?',order.context)).text,/rodilla|hemograma/);
assert.equal(calls,0);
console.log('PASS multiple studies, context, sides, protocols, specimen, alternatives, typos and topic changes.');

for(const context of ['fichas:','fichas:constructor...','fichas:glucosa.derecha..',
  'fichas:hemograma-plaquetas..concontraste.','fichas:tac-de-torax-simple..concontraste.',
  'fichas:glucosa....','fichas:glucosa...x','fichas:glucosa...@','fichas:'+'x'.repeat(521)]) {
  assert.equal((await handleLuna(request({message:'Y el primero',context}),env)).status,400,context);
}
for (const msg of ['Mi DUI es 00000000-0','Mi correo es prueba@example.invalid','Me llamo Nombre de Prueba']) {
  assert.match((await ask(msg)).text,/privacidad/);
}
assert.equal(calls,0);
const handoff=()=>({kind:'handoff',id:'none',studies:[]});
for (const q of ['Derrame pleural','tumor','Aneurisma aórtico','gestación','embarazo','dolor de rodilla','glucosa alta',
  'hemograma y 180','hipertensión','glucosa en orina','T5 libre','hepatitis E','Angio-TAC sin contraste',
  'TAC de tórax con y sin contraste','RM rodilla sin y con contraste','hemograma derecho','A','D','ayunas',
  '¿Cuánto cuesta un hemograma?','¿Hay cupo hoy para una RM de rodilla?',
  '¿Suspendo mis medicamentos para la glucosa?','Tengo implantes, ¿puedo hacerme una RM de rodilla?']) {
  assert.equal((await ask(q,undefined,handoff)).text,fallback,q);
}

for(const q of ['¿Cuánto cuesta la RM?', '¿Hay cupo hoy para la RM?', 'Me solicitaron una RM sin contraste, quisiera saber más']) {
  const result=await ask(q,undefined,()=>({kind:'answer',id:'procedimiento_rm_contraste',studies:[]}));
  assert.equal(result.text,fallback,q);
}
const query='En mi boleta aparecen una RM de rodilla derecha y también un hemograma. ¿Me podría orientar sobre la preparación?';
const picked={kind:'procedures',id:'preparacion',studies:['RM de rodilla derecha','hemograma']};
let providerBody;
const selected=await ask(query,order.context,(msg,config,ctx)=>selectWithOpenAI(msg,config,async(url,options)=>{
  providerBody=JSON.parse(options.body);
  return Response.json({status:'completed',output:[{type:'message',content:[{type:'output_text',text:JSON.stringify(picked)}]}]});
},8000,ctx));
assert.equal(providerBody.store,false);
assert.deepEqual(providerBody.input,[{role:'user',content:query}]);
assert.ok(providerBody.text.format.schema.properties.kind.enum.includes('procedures'));
assert.ok(providerBody.text.format.schema.required.includes('studies'));
assert.deepEqual(selected.cards,order.cards);
assert.ok(providerBody.instructions.includes('Ya se mostraron fichas'));
assert.ok(!providerBody.instructions.includes(order.context));
const refer=()=>({kind:'procedures',id:'preparacion',studies:[]});
const reminder='¿Podría recordarme la preparación de esos estudios?';
assert.deepEqual((await ask(reminder,order.context,refer)).cards,order.cards);
assert.equal((await ask(reminder,undefined,refer)).text,fallback);
for(const msg of ['¿Me podría dar la preparación de esos estudios y una TAC?', '¿Cuánto cuestan esas pruebas?', '¿Puedo tomar pastillas antes de esos estudios?']) {
  assert.equal((await ask(msg,order.context,refer)).text,fallback,msg);
}
for(const result of [
  {...picked,text:'Indicaciones inventadas'}, {...picked,id:'precio'},
  {...picked,studies:['hemograma']}, {...picked,studies:['RM de rodilla','hemograma']},
  {...picked,studies:['RM de rodilla izquierda','hemograma']}, {...picked,studies:['RM de rodilla derecha','hemograma','T4']},
  {...picked,studies:['RM de rodilla derecha','hemograma','https://example.invalid/']},
  {...picked,studies:[{}]}, {...picked,studies:[]},
]) assert.equal((await ask(query,undefined,()=>result)).text,fallback);
for (const [q,studies] of [
  ['Me solicitaron una RM de rodilla sin contraste, quisiera orientación',['RM de rodilla','sin contraste']],
  ['Me solicitaron una RM de rodilla y también quiero saber cuánto cuesta',['RM de rodilla']],
  ['Me solicitaron una RM de rodilla y estoy embarazada',['RM de rodilla','estoy embarazada']],
  ['Me solicitaron una RM de rodilla sin contraste',['RM de rodilla']],
  ['Me solicitaron una glucosa en orina',['glucosa']],
  ['Me solicitaron una RM de rodilla izquierda',['RM de rodilla derecha']],
]) assert.equal((await ask(q,undefined,()=>({...picked,studies}))).text,fallback,q);
console.log('PASS guarded model extraction, mocked Responses API, privacy and unsafe requests.');
