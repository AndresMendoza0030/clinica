import { find } from './buscar.js?v=2';
import { pageFor } from './datos.js';

// La búsqueda permanece en el navegador. Cada ficha tiene un enlace estable
// y puede abrirse directamente sin ejecutar JavaScript.
const input = document.getElementById('query');
const usual = document.getElementById('usual');
const found = document.getElementById('inpage');
const matches = found.querySelector('.matches');
const status = found.querySelector('[role=status]');
const svg = name => {
  const el = document.createElementNS('http://www.w3.org/2000/svg','svg');
  const use = document.createElementNS(el.namespaceURI,'use');
  use.setAttribute('href','#pr-'+name);
  el.setAttribute('aria-hidden','true');
  el.append(use);
  return el;
};

function row(record) {
  const a = document.createElement('a');
  a.href = document.getElementById(record.id) ? '#'+record.id : pageFor(record.code)+'#'+record.id;
  a.className = 'opt';
  const label = document.createElement('span');
  const category = document.createElement('small');
  category.textContent = record.category;
  label.append(record.name,category);
  a.append(svg(record.lab?'flask':'scan'),label,svg('arrow'));
  return a;
}

let exactMatch = false;
function search() {
  const q = input.value.trim();
  usual.hidden = !!q;
  found.hidden = !q;
  matches.replaceChildren();
  status.textContent = '';
  exactMatch = false;
  if (!q) return;
  const {groups} = find(q);
  const multiple = groups.length>1;
  const matched = groups.filter(g=>g.list.length);
  exactMatch = !multiple && groups[0].list.length===1 && !groups[0].soft;
  if (multiple) {
    status.textContent = `Con coincidencias en el catálogo: ${matched.length} de ${groups.length}.`;
  }
  for (const group of groups) {
    if (multiple) {
      const heading = document.createElement('h3');
      heading.textContent = group.text;
      matches.append(heading);
    }
    const detail = multiple ? document.createElement('p') : status;
    if (multiple) matches.append(detail);
    if (!group.list.length) {
      detail.textContent = 'Sin coincidencias. Revise el nombre y los detalles de la orden.';
      continue;
    }
    const count = group.list.length;
    const side = {derecha:'derecho', izquierda:'izquierdo', bilateral:'ambos lados', unilateral:'un solo lado'}[group.side];
    detail.textContent = (group.soft?'Coincidencias aproximadas · ':'')+count+(count===1?' estudio':' estudios')+
      (side?' · '+(group.side==='derecha'||group.side==='izquierda'?'Lado indicado: ':'Según su orden: ')+side:'');
    appendResults(group.list);
  }
}

function appendResults(list) {
  const container = document.createElement('div');
  matches.append(container);
  const more = document.createElement('button');
  more.type='button';
  more.className='more';
  more.textContent='Ver más estudios';
  let start=0;
  function appendPage() {
    more.remove();
    const items=list.slice(start,start+18).map(row);
    container.append(...items);
    if (start) items[0]?.focus();
    start+=items.length;
    if (start<list.length) container.append(more);
  }
  more.addEventListener('click',appendPage);
  appendPage();
}

function reset() {
  input.value='';
  search();
}
function selected() {
  const card=document.getElementById(location.hash.slice(1));
  if (!card?.classList.contains('sheet')) return;
  reset();
  card.focus({preventScroll:true});
  card.scrollIntoView({block:'start'});
}
input.addEventListener('input',search);
input.addEventListener('keydown',e=>{
  if(e.isComposing)return;
  if(e.key==='Escape'){e.preventDefault();reset()}
  if(e.key==='Enter'||e.key==='ArrowDown'){
    e.preventDefault();
    const first=matches.querySelector('.opt');
    if(exactMatch && e.key==='Enter')first?.click();
    else first?.focus();
  }
});
matches.addEventListener('keydown',e=>{
  if(e.key==='Escape'){e.preventDefault();reset();input.focus()}
  if(e.key==='ArrowUp' || e.key==='ArrowDown'){
    e.preventDefault();
    const options=[input,...matches.querySelectorAll('a.opt,button')];
    options[options.indexOf(e.target)+(e.key==='ArrowUp'?-1:1)]?.focus();
  }
});
matches.addEventListener('click',e=>{
  const link=e.target.closest('a.opt');
  if (!link || e.ctrlKey || e.shiftKey || e.altKey || e.metaKey || e.button!==0) return;
  if (link.getAttribute('href').startsWith('#')) {
    e.preventDefault();
    const hash=link.hash;
    reset();
    if(location.hash===hash)selected();
    else location.hash=hash;
  }
});
window.addEventListener('hashchange',selected);
window.addEventListener('pageshow',()=>{if(input.value)search()});
input.parentElement.hidden=false;
selected();
