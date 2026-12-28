import { norm, records as source } from './datos.js';

const aliases={rm:'resonancia magnetica rm rmn mri imanes',tac:'tac tc tomografia computarizada axial escaner scan ct',rayosx:'rx rayos x placa radiografia radiografias radiologico',us:'ultrasonografia usg us ultra eco ultrasonido ultrasonidos ecografia sonografia',mamografia:'mamografia mamografias mastografia mamo mamaria',especiales:'estudios especiales contrastados',quimica:'analisis sangre bioquimica',hematologia:'hematicos',coprologia:'examenes heces fecal',uroanalisis:'orina urinaria',perfiles:'perfil analisis',inmunologia:'serologia',bacteriologia:'microbiologia'};
const stop=new Set(('el la los las del de en mi su para un una me pidieron indicaron ordenaron dijeron hacer hacerme quiero busco necesito buscar como que es se realiza consiste sobre saber quisiera por al le examen examenes estudio estudios prueba pruebas procedimiento procedimientos informacion preparacion preparar preparo donde buen dia buenas hola hacen quisiera ver acerca tengo y a tomar toma pueden favor').split(' '));
const flatten=q=>norm(q).replace(/\br m n?\b/g,'rm ').replace(/\bt a c\b/g,'tac').replace(/\br x\b/g,'rx').replace(/\bus g\b/g,'usg').replace(/\bhb a1c\b/g,'hba1c').replace(/\brayosx\b/g,'rayos x').replace(/\bsin contraste\b/g,'sincontraste').replace(/\bcon contraste\b/g,'concontraste').replace(/\bcontrastad[ao]\b/g,'concontraste').trim();
const termsOf=q=>[...new Set(flatten(q).split(/ +/).filter((x,i,all)=>x&&(!stop.has(x)||(x==='a'&&all[i-1]==='hepatitis'))))];
const records=source.map(({code,name,desc,also,group,id,category,lab})=>{
 const primary=norm(name),extra=norm(also),tags=norm(category+' '+(aliases[code]||'')+' '+(lab?'laboratorio lab analisis':'imagenes imagen radiologia'));
 const generic=(code==='tac'||code==='rm')&&!/simple|contraste|Angio-TAC/.test(name);
 const availability=code==='tac'&&/simple/i.test(name)?' sincontraste sin contraste':generic?' contraste concontraste sincontraste':(/con contraste/i.test(name)||name==='Angio-TAC'?' concontraste contraste':'');
 const words=[...new Set((primary+' '+extra+' '+tags+availability+' '+flatten(name+' '+also)).split(' ').filter(Boolean))];
 return {code,name,desc,also,group,id,category,lab,primary,extra,tags,words};
});
const chosen=['Resonancia de rodilla','Hemograma + plaquetas','TAC cerebral','Ultrasonografía abdominal','Radiografía de tórax PA','Mamografía digitalizada','Glucosa','Examen general de orina','Perfil lipídico','Perfil tiroideo','Urocultivo','Hemoglobina glicosilada (HbA1c)'];
function near(a,b){
 if(Math.abs(a.length-b.length)>1||a.length<5||b.length<5||/\d/.test(a+b))return false;
 if(a.length>b.length)return near(b,a);
 let p=0;while(p<a.length&&a[p]===b[p])p++;
 if(a.length!==b.length)return a.slice(p)===b.slice(p+1);
 return a.slice(p+1)===b.slice(p+1)||(a[p]===b[p+1]&&a[p+1]===b[p]&&a.slice(p+2)===b.slice(p+2));
}
export function find(q,scope='all',cat=''){
 const pool=records.filter(r=>(!cat||cat===r.code)&&(scope==='all'||r.lab===(scope==='lab')));
 const terms=termsOf(q),normal=norm(q);
 const allowBrief=new Set(['rm','tc','us','rx','ct','t3','t4','tp','lh','bh','bhc','bhcg','hcg','hiv','vih','rx','usg','tac','rmn','tsh','vdrl','tpt','fsh','x','b','d','c','a']);
 function match(r,soft){
  let v=0,miss=0;
  for(const t of terms){
   if(r.primary.split(' ').includes(t)){v+=18;continue}
   if(r.extra.split(' ').includes(t)){v+=13;continue}
   if(r.words.includes(t)){v+=10;continue}
   if(t.length>1&&!allowBrief.has(t)&&r.words.some(w=>w.length>3&&w.startsWith(t))){v+=6;continue}
   if(t.length===1&&!allowBrief.has(t)&&r.primary.split(' ').some(w=>w[0]===t)){v++;continue}
   if(soft&&miss<2&&r.words.some(w=>near(w,t))){miss++;v+=1;continue}
   return -1;
  }
  if(r.primary===normal)v+=150;
  if(terms.includes('concontraste')&&/con contraste/.test(r.name))v+=50;
  if(terms.includes('sincontraste')&&/simple|sin contraste/.test(r.name))v+=50;
  if(r.name==='Ultrasonografía abdominal'&&terms.some(t=>t==='abdominal'||t==='abdomen'))v+=12;
  if((r.name==='Examen general de orina'||r.name==='Examen general de heces')&&terms.length===1)v+=5;
  if(r.name==='Mamografía'&&terms.includes('mamografia'))v+=8;
  if(terms.includes('sincontraste')&&r.primary.includes('alta resolucion'))return -1;
  if(terms.includes('concontraste')&&r.primary.includes('alta resolucion'))return -1;
  if(r.primary.startsWith(normal)&&normal)v+=4;
  const rank=chosen.indexOf(r.name);
  if(rank>=0)v+=(12-rank)/14;
  return v;
 }
 const run=soft=>pool.map(r=>[r,match(r,soft)]).filter(x=>x[1]>=0).sort((a,b)=>b[1]-a[1]||a[0].name.localeCompare(b[0].name,'es')).map(x=>x[0]);
 if(normal&&!terms.length&&!/^(examen|examenes|estudios?|pruebas?|procedimientos?)$/.test(normal))return {list:[],soft:false};
 let list=run(false),soft=false;
 if(!list.length&&terms.some(t=>t.length>=5)){list=run(true);soft=!!list.length}
 return {list,soft};
}
