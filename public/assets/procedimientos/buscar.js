import { norm, records as source } from './datos.js';

const aliases = {
  rm: 'resonancia magnetica rm rmn irm mri imanes',
  tac: 'tac tc tomografia computarizada axial escaner scan ct',
  rayosx: 'rx rayos x placa radiografia radiografias radiologico',
  us: 'ultrasonografia usg us ultra eco ultrasonido ultrasonidos ecografia sonografia',
  mamografia: 'mamografia mamografias mastografia mamo mamaria',
  especiales: 'estudios especiales contrastados',
  quimica: 'analisis sangre bioquimica',
  hematologia: 'hematicos',
  coprologia: 'examenes heces fecal',
  uroanalisis: 'orina urinaria',
  perfiles: 'perfil analisis',
  inmunologia: 'serologia',
  bacteriologia: 'microbiologia',
};
const chosen = ['Resonancia de rodilla','Hemograma + plaquetas','TAC cerebral','Ultrasonografía abdominal','Radiografía de tórax PA','Mamografía digitalizada','Glucosa','Examen general de orina','Perfil lipídico','Perfil tiroideo','Urocultivo','Hemoglobina glicosilada (HbA1c)'];
const stop = new Set('el la los las del de en mi su para un una me pidieron indicaron ordenaron dijeron mandaron hacer hacerme quiero busco necesito buscar como que es se realiza consiste sobre saber quisiera por al le examen examenes estudio estudios prueba pruebas procedimiento procedimientos informacion preparacion preparar preparo donde buen dia buenas hola hacen ver acerca tengo y e a tomar toma pueden favor'.split(' '));
const clinicalArticles = new Set('el la los las un una de del en y e por'.split(' '));
const variants = new Map(Object.entries({
  ginecologico:'ginecologica', placas:'placa', radiografico:'radiografia', ecosonograma:'ultrasonido', sonograma:'ultrasonido',
  rodillas:'rodilla', tobillos:'tobillo', hombros:'hombro', caderas:'cadera', munecas:'muneca',
  manos:'mano', pies:'pie', codos:'codo', oidos:'oido', costilla:'costillas', talon:'calcaneo',
  pipi:'orina', popo:'heces', pupu:'heces',
  anteroposterior:'ap', posteroanterior:'pa', lat:'lateral',
  derechas:'derecha', derechos:'derecha', dcha:'derecha', dcho:'derecha', der:'derecha', derecho:'derecha',
  izquierdas:'izquierda', izquierdos:'izquierda', izq:'izquierda', izda:'izquierda', izdo:'izquierda', izquierdo:'izquierda',
}));
const extraNames = {
  'Hemograma + plaquetas':'cuadro hematico biometria hematica completa',
  'Eritrosedimentación':'VSG velocidad de sedimentación globular',
  'Hemocultivo':'cultivo de sangre', 'Tiempo de trombina':'TT',
  'Resonancia de columna lumbar':'espalda baja', 'Radiografía de mandíbula':'quijada',
};
function expandContrast(text) {
  return text.replace(/\b([cs])\s*\/\s*(?:c\b\.?|contraste\b)/gi,
    (_,c) => c.toLowerCase()==='s' ? 'sin contraste' : 'con contraste');
}
export function normalizeOrder(text) {
  return norm(expandContrast(text))
    .replace(/\br m(?: n)?\b/g,'rm').replace(/\bt a c\b/g,'tac').replace(/\bt c\b/g,'tc')
    .replace(/\br x\b/g,'rx').replace(/\bu s g\b|\bus g\b/g,'usg').replace(/\bhb a1c\b/g,'hba1c')
    .replace(/\bmi[di]\b/g,w=>'miembros inferiores '+(w==='mid'?'derecha':'izquierda'))
    .replace(/\bms[di]\b/g,w=>'miembros superiores '+(w==='msd'?'derecha':'izquierda'))
    .replace(/\bmiembro (inferior|superior)\b/g,'miembros $1es')
    .replace(/\brayosx\b/g,'rayos x').replace(/\bcon contraste\b|\bcontrastad[oa]\b/g,'concontraste')
    .replace(/\bsin contraste\b/g,'sincontraste')
    .replace(/\b(?:del |de |al )?lado (?=derech[oa]\b|izquierd[oa]\b)/g,'')
    .replace(/\bamb(?:as|os)(?: lados)?\b|\b(?:de )?los dos lados\b/g,'bilateral ')
    .replace(/\b\w+\b/g, word => variants.get(word) || word).trim();
}
const sideWords = new Set(['derecha','izquierda','bilateral','unilateral']);
const paired = /\b(rodilla|tobillo|hombro|muneca|codo|cadera|pie|mano|claviculas?|calcaneo|escapula|humero|antebrazo|femur|pierna|costillas|oido|orbitas|mama|rinones|renal|renales|ocular|miembros|carotidas|testicular|temporomandibular|sacroiliacas|dedos)\b/;
const records = source.map(r => {
  const primary = normalizeOrder(r.name);
  const primaryWords = new Set(primary.split(' '));
  const extra = normalizeOrder(r.also+' '+(extraNames[r.name] || ''));
  const extraWords = new Set(extra.split(' '));
  const tags = norm(r.category+' '+(aliases[r.code] || '')+' '+(r.lab?'laboratorio lab analisis':'imagenes imagen radiologia'));
  const protocol = r.code==='tac' && /\bsimple\b/.test(primary) ? 'sincontraste'
    : r.name==='Angio-TAC' ? 'concontraste' : '';
  const pairedRegion = !/abdomen de pie/.test(primary) && paired.test(primary+' '+extra);
  const words = new Set((primary+' '+extra+' '+tags+' '+protocol).split(/ +/));
  return {...r, primary, primaryWords, extraWords, words, pairedRegion};
});
const vocabulary = new Set(records.flatMap(r => [...r.words]));
const bareModality = new Map(['rm','tac','rayosx','us','mamografia'].flatMap(code => aliases[code].split(' ').map(word => [word,code])));
const modalityOf = words => words.map(w=>bareModality.get(w)).find(Boolean);
const otherRegions = new Set('abdomen pelvis torax cerebro cabeza columna cervical dorsal lumbar cuello'.split(' '));
const anatomyWord = word => paired.test(word) || otherRegions.has(word);
const specimens = new Set(['sangre','orina','heces','suero','esputo']);
const genericQueries = /^(?:examen(?:es)?|estudios?|pruebas?|procedimientos?)$/;
function oneEdit(a,b) {
  if (Math.min(a.length,b.length)<5 || Math.abs(a.length-b.length)>1 || /\d/.test(a+b)) return false;
  if (a.length>b.length) return oneEdit(b,a);
  let i=0;
  while(i<a.length && a[i]===b[i]) i++;
  if(a.length!==b.length) return a.slice(i)===b.slice(i+1);
  return a.slice(i+1)===b.slice(i+1) ||
    (a[i]===b[i+1] && a[i+1]===b[i] && a.slice(i+2)===b.slice(i+2));
}
// Compound catalog entries keep their internal conjunction, including when embedded in a list.
const junction = (a,b) => normalizeOrder(a).split(' ').at(-1)+'|'+normalizeOrder(b).split(' ')[0];
const separator = /(?:\s*[,;+\n/]\s*|\s+[ye]\s+)/iu;
const compounds = new Set(['hemoglobina|hematocrito','plaquetas|hemograma']);
for (const r of source) {
  const parts = r.name.split(separator);
  parts.slice(1).forEach((part,i) => compounds.add(junction(parts[i],part)));
}
function sections(q) {
  // Protocol slashes belong to the study that precedes them.
  const protectedText=expandContrast(q);
  const parts=protectedText.split(/(\s*[,;+\n/]\s*|\s+[ye]\s+)/iu);
  const result=[];
  let current=parts[0];
  for(let i=1;i<parts.length;i+=2) {
    const next=parts[i+1];
    const pair=junction(current,next);
    // The catalog combines abdomen and pelvis for CT, but lists them separately for MRI.
    const modality=modalityOf(normalizeOrder(current).split(' '));
    const separateRegions=pair==='abdomen|pelvis' && modality && modality!=='tac';
    const joined=!separateRegions && !/[,;\n]/.test(parts[i]) && (compounds.has(pair) ||
      /^(derecha\|izquierda|izquierda\|derecha|con\|sincontraste|sin\|concontraste|concontraste\|sincontraste|sincontraste\|concontraste)$/.test(pair));
    if(joined) current+=parts[i]+next;
    else {
      if(current.trim()) result.push(current.trim());
      current=next;
    }
  }
  if(current.trim()) result.push(current.trim());
  return result;
}
function matchPart(text,pool,strict,approximateAllowed) {
  const normal=normalizeOrder(text);
  const words=normal.split(/ +/);
  const sides=words.filter(w=>sideWords.has(w));
  const bilateral=sides.includes('bilateral') || (sides.includes('derecha') && sides.includes('izquierda'));
  const side=bilateral?'bilateral':sides.find(w=>w==='derecha'||w==='izquierda') || sides[0] || '';
  const ignored=strict?clinicalArticles:stop;
  if ((sides.includes('unilateral') && bilateral) || (sides.includes('bilateral') && sides.some(s=>s!=='bilateral'))) {
    return {text,side:'',list:[],soft:false};
  }
  const terms=[...new Set(words.filter((w,i)=>w && !sideWords.has(w) &&
    (!ignored.has(w) || (words[i-1]==='hepatitis'))))];
  if (!terms.length && text.trim() && !genericQueries.test(normal)) return {text,side,list:[],soft:false};
  const list=[];
  const approx=[];

  const modality=modalityOf(words);
  for(const r of pool) {
    // A request for a routine scan cannot acquire a specialized protocol from
    // a loose body-part synonym (e.g. RM cerebral -> angiorresonancia).
    if (modality && terms.length>1) {
      if (/^angio/.test(r.primary) && !terms.some(t=>t.startsWith('angio'))) continue;
      if (r.primary.startsWith('uro tac') && !terms.some(t=>/^(uro|urotac|pielo)$/.test(t))) continue;
      if (r.primary.includes('difusion') && !terms.includes('difusion')) continue;
    }
    if(side && (r.lab || !r.pairedRegion ||
      (bilateral && (r.words.has('unilateral') || sides.includes('unilateral'))) ||
      (!bilateral && r.words.has('bilateral')))) continue;
    let score=0, approximate=false;
    for(const t of terms) {
      // A category keyword alone cannot verify the specimen of a particular test.
      if(terms.length>1 && specimens.has(t) && !r.primaryWords.has(t) && !r.extraWords.has(t)) {
        score=-1;
        break;
      }
      if(r.words.has(t)) {
        score+=r.primaryWords.has(t)?18:r.extraWords.has(t)?13:10;
      } else if(approximateAllowed && !vocabulary.has(t) && t.length>=4 && !/\d/.test(t) &&
        [...r.words].some(w=>w.startsWith(t) || oneEdit(t,w))) {
        score++; approximate=true;
      } else {
        score=-1;
        break;
      }
    }
    if(score<0) continue;
    if(r.primary===normal) score+=150;
    if(r.primary.startsWith(normal) && normal) score+=4;
    // Prefer the named body part over a longer study mentioning it (pie vs. dedos del pie).
    if(terms.includes(r.primary.split(' de ').at(-1))) score+=6;
    if(r.name==='Radiografía de abdomen de pie' && terms.includes('pie') && !terms.includes('abdomen') && !terms.includes('abdominal')) continue;
    if(side && r.words.has(bilateral?'bilateral':'unilateral')) score+=16;
    if(r.name==='Ultrasonografía abdominal' && terms.some(t=>t==='abdomen'||t==='abdominal')) score+=12;
    if(terms.length===1 && ((terms[0]==='heces' && r.name==='Examen general de heces') ||
        (terms[0]==='orina' && r.name==='Examen general de orina'))) score+=8;
    if(r.name==='Mamografía' && terms.includes('mamografia')) score+=8;
    const rank=chosen.indexOf(r.name);
    if(rank>=0) score+=(12-rank)/14;
    (approximate?approx:list).push({r,score});
  }
  const soft=!list.length && !!approx.length;
  const ranked=soft?approx:list;
  ranked.sort((a,b)=>b.score-a.score || a.r.name.localeCompare(b.r.name,'es'));
  return {text,side,soft,list:ranked.map(item=>item.r)};
}
export function find(q,scope='all',cat='', {strict=false, approximate=!strict}={}) {
  const pool=records.filter(r=>(!cat || cat===r.code) && (scope==='all' || r.lab===(scope==='lab')));
  const parts=sections(q);
  let previousModality;
  const groups=(parts.length?parts:[q]).map(text=>{
    let inherited='';
    const words=normalizeOrder(text).split(' ');
    // “RX de rodilla y tobillo” carries the stated modality to the second body part.
    // A separately named test (e.g. a hemogram) starts its own search.
    if (previousModality==='us' && words.some(w=>['transvaginal','vesical','transrectal'].includes(w)) && !modalityOf(words)) {
      inherited='us';
    } else if(previousModality && words.some(anatomyWord) &&
        words.every(w=>anatomyWord(w)||sideWords.has(w)||clinicalArticles.has(w)||/^(?:concontraste|sincontraste|simple)$/.test(w))) {
      inherited=previousModality;
    } else {
      previousModality=modalityOf(words);
    }
    const candidates=inherited?pool.filter(r=>r.code===inherited):pool;
    return {...matchPart(text,candidates,strict,approximate),inherited};
  });
  return {groups, list:[...new Set(groups.flatMap(g=>g.list))], soft:groups.some(g=>g.soft)};
}
