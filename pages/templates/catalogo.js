import { Header } from '../../components/header.js';
import { Sedes } from '../../components/sedes.js';
import { Footer } from '../../components/footer.js';
import { locations } from '../../components/clinic-locations.js';
import { infoFor } from '../../components/fichas.js';
import { icons } from '../../components/procedimientos-iconos.js';
import { records, categories, imaging, pageFor } from '../../public/assets/procedimientos/datos.js';

const images = { rm: 'resonancia', tac: 'tomografia', rayosx: 'rayos-x', us: 'ultrasonografia', mamografia: 'mamografia', especiales: 'radiologo-v2' };
const icon = name => `<svg aria-hidden="true"><use href="#pr-${name}"/></svg>`;
const esc = text => String(text).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const branchFor = code => locations.find(s => s.id === (['rm','tac'].includes(code) ? 'advanced' : 'matriz'));
const external = (url, label, cls = '') => `<a class="${cls}" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(label)} ${icon('ext')}</a>`;

function card(r) {
  const {how, before, note, url} = infoFor(r);
  const site = branchFor(r.code);
  const source = r.lab ? 'MedlinePlus' : 'RadiologyInfo';
  const heading = r.lab && r.name !== 'Tiempo de sangramiento' ? '¿Qué muestra se usa?' : '¿Cómo se realiza?';
  return `<article class="sheet" id="${r.id}" tabindex="-1" aria-labelledby="nombre-${r.id}">
    <a href="#volver-${r.id}" class="cancel" aria-label="Cerrar ficha">${icon('close')}</a>
    <div class="stamp">${esc(r.category)}</div>
    <h2 id="nombre-${r.id}">${esc(r.name)}</h2><p>${esc(r.desc)}</p>
    <div class="columns">
      <div><h3>${icon(r.lab?'flask':'scan')}${heading}</h3><p>${esc(how)}</p></div>
      <div><h3>${icon('doc')}Antes de venir</h3><p>${esc(before)}</p>${note?`<p>${esc(note)}</p>`:''}</div>
      <div><h3>${icon('pin')}Sede de referencia</h3>
        <p><b>${esc(site.name)}</b><br>${esc(site.address)}<br>Tel. <a href="${site.phoneHref}">${site.phone}</a></p>
        <p class="contact">Confirme con recepción dónde se realiza su estudio.</p>
        ${external(site.maps, 'Ver en el mapa')}
      </div>
    </div>
    ${external(url, 'Información general de '+source, 'source')}
  </article>`;
}

function option(r) {
  const label = r.name.replace(/^(Resonancia de |TAC de |Radiografía de |Ultrasonografía de )/,'').replace(/^./u, c=>c.toUpperCase());
  return `<a id="volver-${r.id}" href="#${r.id}" class="line"><span>${esc(label)}</span>${icon('arrow')}</a>`;
}

function groupedList(items, sections, code) {
  const groups = new Map();
  for (const section of sections) {
    for (const [i,group] of section.groups.entries()) {
      const matches = items.filter(r => r.group === group.title);
      if (matches.length) groups.set(group.title, {section, matches, first: i===0});
    }
  }
  const parts = (code==='rm' || code==='us') ? sections : [null];
  let body = parts.map(part=>{
    const rows = [...groups].filter(([,g])=>!part || g.section===part);
    const heading = part ? `<h2 class="blockHead" id="${part.id}">${esc(part.title)}</h2>` : '';
    return heading+`<div class="groups${rows.length===1?' single':''}">`+rows.map(([title,g])=>
      `<section class="group"${g.first&&!part?` id="${g.section.id}"`:''}><h3>${esc(title)}</h3>${g.matches.map(option).join('')}</section>`
    ).join('')+'</div>';
  }).join('');
  // Keep links from the original cross-listed sections, with one canonical sheet per test.
  if (code==='rayosx') body += '<div class="related"><a id="especiales" href="/estudios-especiales.html">Estudios especiales y contrastados</a><a id="mamografia" href="/estudios-mamografia.html">Mamografía</a></div>';
  if (code==='especiales') body += '<div class="related"><a href="/estudios-mamografia.html#ficha-galactografia">Galactografía</a></div>';
  return body;
}

function categoriesFor(lab) {
  return '<div class="index">'+Object.keys(categories).filter(k=>imaging.has(k)!==lab).map(k=>{
    const count = records.filter(r=>r.code===k).length;
    const art = lab ? `<span class="chem">${icon('flask')}</span>` : `<img src="/assets/visuals/${images[k]}-720.webp" width="80" height="66" alt="">`;
    return `<a class="cat" href="${pageFor(k)}">${art}<span>${esc(categories[k])}<small>${count} ${lab?'exámenes':'estudios'}</small></span>${icon('arrow')}</a>`;
  }).join('')+'</div>';
}

export function catalogPage({code, title, lab=false, sections=[], preparationNote=''}) {
  const area=lab?'laboratorio':'estudios';
  const image=lab?'laboratorio':images[code || 'rm'];
  const kind=lab?'Laboratorio':'Estudios';
  const cta=code?(lab?'exámenes':'estudios'):'categorías';
  const items=records.filter(r=>code?r.code===code:r.lab===lab);
  const heading=code?(lab?'Seleccione su examen':'Seleccione su estudio'):(lab?'Exámenes por categoría':'Estudios por modalidad');
  const sectionId=code?'detalle':'categorias';
  const route=code?`<a href="/${area}.html">${kind}</a><span>/</span>${esc(categories[code])}`:kind;
  const prep=preparationNote?`<div class="preparation">${icon('doc')}<div><b>Preparación general</b>${preparationNote} Confirme las indicaciones con el equipo.</div></div>`:'';
  return `<!DOCTYPE html><html lang="es"><head>
    <meta charset="utf-8" /><meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="theme-color" content="#0a131d" />
    <title>${esc(title)} | Clínica Dr. Mendoza</title>
    <link rel="icon" href="/assets/visuals/favicon.webp" type="image/webp" />
    <link rel="stylesheet" href="/assets/fonts/v23/clinic-fonts.css">
    <link rel="stylesheet" href="/assets/procedimientos/catalogo.css?v=2">
    <script type="module" src="/assets/procedimientos/interfaz.js?v=2"></script>
  </head><body>
    ${Header(area)}
    <main id="catalogue">
      ${icons}
      <section class="subhero" id="top"><div class="paper"><div class="intro">
        <nav class="crumbs" aria-label="Ruta"><a href="/">Inicio</a><span>/</span>${route}</nav>
        <h1>${esc(title)}</h1>
        <div class="route-actions"><a class="focus" href="#${sectionId}">Ver ${cta} ${icon('down')}</a>
        ${external(branchFor(code).whatsappHref,'WhatsApp')}</div>
      </div></div>
      <figure class="equipment v3-page-art vm-stage" data-visual-motion="${lab?'lab':code==='especiales'?'reading':'scan'}">
        <img src="/assets/visuals/${image}.webp" srcset="/assets/visuals/${image}-720.webp 720w, /assets/visuals/${image}.webp 1536w" sizes="(max-width:760px) 100vw, 48vw" width="1536" height="1024" class="vm-media" alt="">
      </figure></section>
      <section id="${sectionId}" class="paper">
        <div class="tools"><h2>${heading}<small>${items.length} ${lab?'exámenes':'estudios'}</small></h2>
          <label class="searchbox" hidden>${icon('search')}<input id="query" type="search" placeholder="Nombre, zona o abreviatura" aria-label="Buscar en imágenes y laboratorio" aria-controls="inpage" maxlength="400" spellcheck="false" autocomplete="off"></label>
        </div>
        <div id="inpage" class="found" hidden><p role="status"></p><div class="matches"></div></div>
        <div id="usual">${code?items.map(card).join('')+prep+groupedList(items,sections,code):categoriesFor(lab)}</div>
      </section>
    </main>
    ${Sedes()}${Footer()}
  </body></html>`;
}
