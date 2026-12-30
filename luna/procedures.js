import { infoFor } from '../components/fichas.js';
import { find, normalizeOrder } from '../public/assets/procedimientos/buscar.js';
import { norm, pageFor } from '../public/assets/procedimientos/datos.js';
import { contact } from './catalog.js';

export const MAX_STUDIES = 8;
const byId = new Map(find('').list.map(r => [r.id.slice(6), r]));
const sideLabels = { derecha:'lado derecho', izquierda:'lado izquierdo', bilateral:'ambos lados', unilateral:'un lado' };
const contrastLabels = { concontraste:'con contraste', sincontraste:'sin contraste' };
const generalProtocol = r => ['rm','tac'].includes(r.code) &&
  !/contraste|simple|alta resolucion|angio|difusion|espectroscopia|elastografia|osteo/.test(r.primary);
const modalities = /^(?:rm|rmn|irm|mri|resonancia(?: magnetica)?|tac|tc|ct|tomografia(?: computarizada)?|us|usg|eco|ultrasonografia|ultrasonido|ecografia|rx|rayos x|radiografia|placa)(?: concontraste| sincontraste| simple)?$/;
const tidy = text => text.replace(/^[\s,;:?!¿¡.]+|[\s,;:?!¿¡.]+$/g,'');
const plain = text => text.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/\s+/g,' ').trim();

// Strip only whole, familiar question frames. Keep delimiters, clinical modifiers and
// the order of the studies intact for the same parser that serves the public pages.
function question(message, context) {
  let q = tidy(plain(message)).replace(/^(?:hola|buenas(?: tardes| noches)?|buenos dias|buen dia)\b[ ,:!¡¿]*/,'')
    .replace(/[, ]*(?:por favor|gracias)$/,'').trim();
  q = q.replace(/^y (?:para )?/,'');
  const intent = /\b(?:ayun\w*|prepar\w*|antes de|llevar)\b/.test(q) || context==='preparacion' ? 'preparacion'
    : /\b(?:como se|como me (?:hacen|realizan|toman)|en que consiste|muestra)\b/.test(q) ? 'realizacion'
    : /\b(?:para que|que (?:es|son|mide|detecta|evalua|estudia))\b/.test(q) ? 'descripcion' : 'ficha';
  q = q.replace(/^(?:(?:me (?:puede|pueden|podria|podrian) (?:decir|explicar)|(?:quiero|quisiera|necesito) saber)\s+)/,'')
    .replace(/^(?:(?:mi (?:orden|boleta) (?:dice|indica|incluye)|me (?:pidieron|indicaron|mandaron|ordenaron)|(?:quiero|necesito|tengo que|voy a|debo) hacerme|busco|buscar|necesito|tengo (?:una )?orden para|tengo (?=una? ))\b[: ,]*)/,'');
  q = tidy(q.replace(/(?:[\s,;¿?.]+)(?:y )?(?:como (?:me preparo|debo prepararme)|que preparacion (?:necesit[oa]|requiere[n]?)|(?:tengo que|debo|necesito|hay que) (?:ir en ayunas|ayunar)|(?:necesito|requieren?) ayuno|preparacion|como se (?:hace[n]?|realiza[n]?)|para que sirve[n]?)$/,''));
  q = q.replace(/^(?:(?:como (?:me preparo|prepararme|debo prepararme)|(?:tengo que|debo|necesito|hay que) (?:ir en ayunas|ayunar)|(?:cuantas horas de )?ayuno(?: (?:necesito|se requiere|requiere))?|(?:que |cual es la |la )?preparacion(?: (?:necesito|se necesita|requiere[n]?|lleva[n]?|previa))?|que (?:debo|tengo que) llevar|que (?:es|son|mide|detecta|evalua|estudia)|para que sirve[n]?|como (?:se |me )(?:hace[n]?|realiza[n]?|toma[n]?)|en que consiste[n]?|(?:quiero |quisiera )?(?:informacion|fichas?))(?: (?:de|del|para|sobre))?[\s:,]+)/,'')
    .replace(/^(?:mi|una?|el|la|los|las)\s+/,'');
  return {query:tidy(q), intent};
}

// Scope alternatives instead of defaulting to a contrast, projection or modality.
function canonical(q) {
  return q.replace(/^(?:rmn?|irm|mri|resonancia magnetica)\b/,'resonancia')
    .replace(/^resonancia (?:de )?cerebral$/,'resonancia cerebro')
    .replace(/^(?:tc|ct|tomografia(?: computarizada)?)\b/,'tac')
    .replace(/^(?:radiografias|rx|rayos x|placa)\b/,'radiografia')
    .replace(/^(?:usg?|eco|ecografia|ultrasonido|sonografia)\b/,'ultrasonografia')
    .replace(/\b(?:de|del|el|la|los|las|un|una|derecha|izquierda)\b/g,' ').replace(/\s+/g,' ').trim();
}
// The public index contains symptom and anatomy aliases for browsing. A
// symptom or a generic adjective alone is not a request for that examination.
const namedScan = /\b(?:rm|rmn|irm|mri|resonancia|angiorresonancia|angio|tac|ct|tc|tomografia|escaner|urotac|angiotac|rayos x|placa|rx|radiografias?|eco|usg?|ultrasonografia|ultrasonido|ecografia|doppler|mamografia|elastografia)\b/;
const testAliases = /^(?:hemograma|hemoleucograma|hemograma completo|cuadro hematico|biometria hematica(?: completa)?|conteo sanguineo completo|bhc?|cbc|vsg|ggt|tt|tp|pt|ttpa|tpt|ptt|pcr|ego|egh|hba1c|a1c|bhcg|beta hcg|hcg|glucemia|glicemia|azucar(?: en sangre)?|lipidograma|tirotropina|glicada|hemoglobina (?:glicosilada|glucada)|(?:examen )?(?:general )?(?:de )?(?:orina|heces)|cultivo de (?:orina|heces|sangre))$/;
function choices(group) {
  const raw = normalizeOrder(group.text);
  const normal = group.inherited ? group.inherited+' '+raw : raw;
  const name = normal.replace(/^(?:un|una|el|la|los|las) /,'');
  if (name.length<2 || modalities.test(name) ||
      /^(?:sangre en heces|sangre|heces|ayunas|ayuno|basal|libre|simple|sincontraste|concontraste|lateral|ap|pa|derecha|izquierda|bilateral|unilateral)$/.test(name)) return [];
  let list=group.list, contrast='';
  const protocols=normal.match(/\b(?:concontraste|sincontraste|simple)\b/g) || [];
  // General sheets are not confirmation of a particular protocol.
  if (!list.length && protocols.length===1 && !/\b(?:sin|con)\b/.test(normal)) {
    const base=raw.replace(protocols[0],'').trim();
    if (!modalities.test(base) && (group.inherited || namedScan.test(base))) {
      list=find(base,'all',group.inherited,{strict:true}).list.filter(generalProtocol);
      contrast=protocols[0]==='simple'?'sincontraste':protocols[0];
    }
  }
  if (!list.length) return [];
  const target=canonical(contrast?normal.replace(protocols[0],'').trim():normal);
  const exact=list.find(r=>r.primary===normal) || list.find(r=>canonical(r.primary)===target);
  if (exact) list=[exact];
  if (list.length>4) return [];
  const scan=group.inherited || namedScan.test(name);
  if (scan && /^(?:tac|tomografia|rm|resonancia|rx|ultrasonografia|usg|eco|radiografia|ultrasonido) (?:de |del )?(?:con|sin|alta|resolucion|estudio|simple|contraste|izquierda|derecha)$/.test(name)) return [];
  const named=exact || scan || testAliases.test(name);
  const primaryTerm=list.some(r=>name.split(' ').some(w=>w.length>1 && r.primaryWords.has(w) &&
    !/^(?:el|la|en|de|del|por|con|sin|las|los|una?|examen|prueba|sangre)$/.test(w)));
  if (!named && !primaryTerm && !group.soft) return [];
  if (!named && /\b(?:tumor\w*|derrame|aneurisma|vertigo|gestacion|embarazo|dolor|sangrado|varicoceles|ateromatosis)\b/.test(name)) return [];
  const unspecifiedRoute=list.some(r=>
    (r.primary.includes('transrectal') && !name.includes('transrectal')) ||
    (r.primary.includes('ginecologica abdominal') && !/\b(?:abdominal|abdomen)\b/.test(name)));
  const possible=group.soft || list.length>1 || unspecifiedRoute ||
    (!named && !/^(?:prueba|examen|perfil|cultivo|analisis) /.test(name));
  return list.map(r=>({r,side:group.side,contrast,possible}));
}

// Stateless, short-lived UI hint. Only validated public sheet identifiers and
// compatible modifiers are accepted. Never accept text, URLs or a client history.
function encode(items) {
  return 'fichas:'+items.map(({r,side,contrast,possible})=>
    [r.id.slice(6),side,contrast,possible?'p':''].join('.')).join(',');
}
export function readSheets(context) {
  if (typeof context!=='string' || !/^fichas:[a-z0-9.,_-]{1,520}$/.test(context)) return null;
  const entries=context.slice(7).split(',');
  if (entries.length>MAX_STUDIES) return null;
  const items=[];
  for (const entry of entries) {
    const [slug,side,contrast,flag]=entry.split('.');
    const r=byId.get(slug);
    if (!r || !['','p'].includes(flag)) return null;
    if (side && (!Object.hasOwn(sideLabels,side) || !r.pairedRegion || r.lab ||
        (r.words.has('bilateral') && side!=='bilateral') ||
        (r.words.has('unilateral') && side==='bilateral'))) return null;
    if (contrast && (!Object.hasOwn(contrastLabels,contrast) || !generalProtocol(r))) return null;
    items.push({r,side,contrast,possible:flag==='p'});
  }
  return encode(items)===context ? items : null;
}

function groupCards(items) {
  const unique=new Map();
  for (const item of items) {
    const {r,side,contrast,possible}=item;
    const key=[r.id,contrast,possible].join('/');
    if (!unique.has(key)) unique.set(key,{...item,sides:new Set(),items:[]});
    unique.get(key).items.push(item);
    if (side && !r.primaryWords.has(side)) unique.get(key).sides.add(sideLabels[side]);
  }
  return [...unique.values()];
}
function render(items,intent,partial=false) {
  const cards=groupCards(items).map(({r,sides,contrast,possible})=>{
    const qualifiers=[[...sides].join(' y '),contrastLabels[contrast]].filter(Boolean);
    const label=r.name+(qualifiers.length?' ('+qualifiers.join(', ')+', según su orden)':'');
    const {before,note,how}=infoFor(r,{withoutContrast:contrast==='sincontraste'});
    const preparation=[before,note].filter(Boolean).join('\n');
    let detail={preparacion:preparation,realizacion:how,descripcion:r.desc,ficha:preparation}[intent];
    if (possible) detail='Posible coincidencia. Verifique el nombre en su orden.';
    else if (contrast) detail='Ficha general. Confirme el protocolo con la clínica.\n'+detail;
    return {label,href:pageFor(r.code)+'#'+r.id,detail};
  });
  const plural=cards.length>1;
  let intro={
    preparacion:plural?'Preparación para los '+cards.length+' estudios.':'Esta es la preparación publicada por la clínica.',
    realizacion:plural?'Así se realizan los '+cards.length+' estudios.':'Así se realiza el estudio.',
    descripcion:plural?'Estas son las '+cards.length+' fichas del catálogo.':'Esto indica el catálogo de la clínica.',
    ficha:plural?'Encontré '+cards.length+' fichas con su preparación.':'Preparación según la ficha de la clínica.'
  }[intent];
  if (items.some(i=>i.possible)) intro=plural?'Encontré '+cards.length+' fichas. Revise las posibles coincidencias con su orden.':'¿Es este el estudio de su orden?';
  if (partial) intro+=' No pude identificar todos los estudios. Puede escribir el nombre que falta tal como aparece en su orden.';
  const links=cards.map(({label,href})=>({label,href}));
  if (partial) links.push(contact);
  const text=[intro,...cards.map(c=>c.label+'\n'+c.detail)].join('\n\n');
  const context=encode(items);
  return {text,intro,cards,links,reaction:'responding',context:context.length<=527?context:undefined};
}

function followup(message,previous,intent) {
  // «Ambos estudios» refers to the order, not to both sides of a joint.
  const both=norm(message).match(/^(?:(?:y|entonces) )?(.*?)(?:para )?(?:ambos|ambas|los dos|las dos|todos|todas)(?: estudios| pruebas| examenes| fichas)?$/);
  if (both && previous.length>1) {
    if (!both[1].trim()) return render(previous,intent);
    if (/^(?:como me preparo|como se realizan|que preparacion necesito|preparacion|necesito ayuno|para que sirven)$/.test(both[1].trim())) return render(previous,intent);
  }
  const q=normalizeOrder(message).replace(/^(?:y |entonces |perdon |era )+/,'');
  const general=/^(?:como (?:me preparo|debo prepararme|se (?:hacen?|realizan?|toman?))|para que sirven?|(?:que |cual es la |la )?preparacion(?: (?:necesito|requiere[n]?))?|(?:requiere[n]? |necesito )?ayuno|(?:tengo que|debo|necesito|hay que) (?:ir en ayunas|ayunar)|que (?:debo|tengo que) llevar)(?: para (?:ambos|los dos|todas|todos|eso))?$/;
  if (general.test(q) || /^(?:ayunas|en ayunas|cuantas horas de ayuno|hay que ir en ayunas)$/.test(q)) return render(previous,intent);
  const detail=q.replace(/^(?:como me preparo para |como se (?:hace|realiza) |para que sirve |solo |para )?(?:la |el )?/,'');
  const cards=groupCards(previous);
  if (cards.length===1 && cards[0].possible && /^(?:si|correcto|ese|esa|asi es)$/.test(detail)) {
    return render(previous.map(i=>({...i,possible:false})),intent);
  }
  if (/^(?:primer[oa]|segund[oa]|tercer[oa]|ultim[oa])$/.test(detail)) {
    const index=detail.startsWith('primer')?0:detail.startsWith('segund')?1:detail.startsWith('tercer')?2:cards.length-1;
    if (cards[index]) return render(cards[index].items.map(i=>({...i,possible:false})),intent);
  }
  if (Object.hasOwn(contrastLabels,detail)) {
    const candidates=previous.filter(i=>['rm','tac'].includes(i.r.code));
    if (candidates.length===1 && generalProtocol(candidates[0].r)) {
      return render([{...candidates[0],contrast:detail,possible:false}],intent);
    }
    if (candidates.length===1) {
      const {r}=candidates[0];
      if (/^TAC de tórax (?:simple|con contraste)$/.test(r.name) || r.name.startsWith('Uro-TAC ')) {
        const base=r.name.startsWith('Uro-TAC ')?'Uro-TAC':'TAC de tórax';
        return lookup(base+' '+contrastLabels[detail],intent);
      }
    }
  }
  if (Object.hasOwn(sideLabels,detail)) {
    const paired=previous.filter(i=>i.r.pairedRegion && !i.r.lab);
    if (paired.length===1) {
      const item={...paired[0],side:detail};
      if (readSheets(encode([item]))) return render([item],intent);
    }
  }
  if (previous.some(i=>i.possible) && detail && detail.split(' ').length<=5 && !/^(?:de|del|en|y|la|el|por|sin|con|no)$/.test(detail)) {
    const matches=previous.filter(i=>i.possible && detail.split(' ').every(w=>i.r.words.has(w)));
    if (matches.length===1) return render([{...matches[0],possible:false}],intent);
  }
  return null;
}

function lookup(query,intent) {
  if (!query || query.length>400) return null;
  const {groups}=find(query,'all','',{strict:true,approximate:true});
  if (groups.length>MAX_STUDIES) return null;
  const selected=groups.map(choices);
  const items=selected.flat();
  if (!items.length || items.length>MAX_STUDIES) return null;
  const missing=groups.filter((_,idx)=>!selected[idx].length);
  // An unresolved examination can be reported alongside the others. A second
  // question, price, personal measurement or unattached qualifier cannot.
  if (missing.some(g=>!/^(?:examen|prueba|estudio|analisis) (?:[a-z]{2,24} ){0,3}[a-z]{2,24}$/.test(norm(g.text)))) return null;
  return render(items,intent,!!missing.length);
}

export function resolveProcedures(message,context) {
  const {query,intent}=question(message,context);
  const previous=readSheets(context);
  if (previous) {
    const result=followup(message,previous,intent);
    if (result) return result;
  }
  return lookup(query,intent);
}

// A model may extract literal spans from a longer question, never invent a
// procedure, supply patient-facing text, or discard a side, specimen or protocol.
const framing=new Set(('hola buen buenos dia dias buenas noches tardes gracias muchas por favor '+
  'quisiera quiero saber me puede pueden podria podrian ayudar ayudarme orientar orientarme ayuda contar decir decirme explicar explicarme explicaran explican explicaria '+
  'necesito hacerme debo tengo voy hacer hicieron mandaron pidieron indicaron solicitaron ordenaron gustaria entender saber funciona proceso realizarme '+
  'en mi orden boleta solicitud dice figura aparecen aparece estan tengo escrito anotado sale incluye tambien '+
  'usted ustedes si cual cuales como que es son para sirve sirven se realiza realizan hacen consiste '+
  'informacion de sobre ficha fichas preparar preparo prepararme preparacion antes ir venir acudir llevar '+
  'ayuno ayunar ayunas requieren requiere necesita necesitan estudio estudios examenes estos estas ambos cuantas horas lleva llevan hay previa '+
  'seria respecto a al la el un una las los y e del lo mas ademas otro otra luego detalles dar darme recordarme podrias indicarme deben tener cuenta hay algo especial acerca esperar puedo paso pasos explicarme cuentan contarme').split(' '));
export const procedureIntents=['ficha','preparacion','realizacion','descripcion'];
export function resolveExtracted(message,selection,context) {
  if (!selection || Object.keys(selection).sort().join()!=='id,kind,studies' ||
      selection.kind!=='procedures' || !procedureIntents.includes(selection.id) ||
      !Array.isArray(selection.studies) || selection.studies.length>MAX_STUDIES) return null;
  if (!selection.studies.length) {
    // The model signals a reference, but never receives the previous order.
    const previous=readSheets(context);
    const words=norm(message);
    const reference=/\b(?:estas pruebas|estos (?:estudios|examenes)|ambos estudios|las fichas|esas pruebas|esos (?:estudios|examenes)|lo anterior|los dos|cada uno|cada una|ese (?:estudio|examen)|esa prueba)\b/g;
    const rest=words.replace(reference,'');
    if (rest===words || !previous || !safeFrame(rest)) return null;
    return render(previous,selection.id);
  }
  let rest=plain(message);
  const fragments=[];
  for (const study of selection.studies) {
    if (typeof study!=='string' || !norm(study) || study.length>400) return null;
    const phrase=plain(study);
    const pos=rest.indexOf(phrase);
    if (pos<0 || /[a-z0-9]/.test(rest.charAt(pos-1)+rest.charAt(pos+phrase.length))) return null;
    if (!safeFrame(rest.slice(0,pos))) return null;
    rest=rest.slice(pos+phrase.length);
    fragments.push(phrase);
  }
  if (!safeFrame(rest)) return null;
  // Preserve a joined procedure even if the extractor splits its name in two.
  return lookup(fragments.join(' y '),selection.id);
}
function safeFrame(text) {
  const frame=norm(text).replace(/\b(?:para )?(?:ambos|los dos) estudios\b/g,'');
  return !/[\d@$]/.test(text) && !/\bambos\b/.test(frame) &&
    frame.split(' ').every(w=>!w || framing.has(w));
}
