import { find } from './buscar.js';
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
  const {list, soft} = find(q);
  exactMatch = list.length===1 && !soft;
  if (!list.length) {
    status.textContent = 'No encontramos ese estudio. Pruebe con otra palabra o abreviatura.';
    return;
  }
  status.textContent = (soft?'Coincidencias aproximadas · ':'')+list.length+(list.length===1?' estudio':' estudios');
  const more = document.createElement('button');
  more.type='button';
  more.className='more';
  more.textContent='Ver más estudios';
  let start=0;
  function appendPage() {
    more.remove();
    const items=list.slice(start,start+18).map(row);
    matches.append(...items);
    if (start) items[0]?.focus();
    start+=items.length;
    if (start<list.length) matches.append(more);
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
  if(e.key==='ArrowDown'){e.preventDefault();e.target.nextElementSibling?.focus()}
  if(e.key==='ArrowUp'){e.preventDefault();(e.target.previousElementSibling||input).focus()}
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
