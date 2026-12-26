import { locations } from './clinic-locations.js';

// All dates are local to the clinic. The campaign never replaces a medical slide.
const start = Date.parse('2026-12-26T00:00:00-06:00');
const target = Date.parse('2027-01-01T00:00:00-06:00');
const dayMs = 86400000;
const days = [
  ['matriz', 'Gracias por estos 20 años de confianza. Nos ilusiona seguir cuidando de usted y su familia en 2027.'],
  ['farid', 'Gracias por elegir nuestra clínica para sus estudios. Nos alegrará seguir acompañándole en el nuevo año.'],
  ['advanced', 'En cada estudio, usted nos confía algo muy valioso. Gracias por permitirnos cuidar de su salud un año más.'],
  ['matriz', 'Desde 2006 hemos visto crecer a muchas familias. Nos hace ilusión empezar un nuevo año junto a la suya.'],
  ['farid', 'Que el nuevo año traiga salud y alegría a su hogar. Gracias por confiar en nuestro equipo para sus estudios.'],
  ['advanced', 'Esta noche recibimos el 2027 con ilusión. Gracias por su confianza. ¡Por otro año juntos!'],
  ['matriz', 'Todo el equipo de la Clínica Dr. Mendoza le desea salud y alegría. Nos hace felices comenzar 2027 a su lado.'],
  ['farid', 'Gracias por hacernos parte del cuidado de su familia. En 2027 seguimos a su lado en cada estudio.'],
  ['advanced', 'Comenzamos el año con la ilusión de seguir cuidando de usted y de los suyos. Gracias por contar con nosotros.'],
].map(([art, message], index) => ({
  art, message, name: locations.find(site => site.id === art).name,
  label: index < 6 ? 'Rumbo a 2027' : index === 6 ? '¡Feliz Año Nuevo!' : 'Juntos en 2027',
}));

export function newYearAt(now = Date.now()) {
  const index = Math.floor((now - start) / dayMs);
  return days[index] ? { now, index, day: days[index] } : null;
}

export function newYearGreeting({ now, day }) {
  return `<aside id="ny27" aria-labelledby="ny-label">
    <a class="ny-thumb" href="#sede-${day.art}" aria-label="Ver contacto de ${day.name}">
      <img width="144" height="96" src="/assets/2027/${day.art}-720.webp" alt="" decoding="async" fetchpriority="low">
      <span>${day.name}</span>
    </a>
    <div class="ny-copy">
      <div class="ny-line">
        <strong id="ny-label">${day.label}</strong>
        ${now < target ? `<div class="ny-clock" role="timer" aria-live="off" aria-label="Tiempo hasta el 1 de enero de 2027 en El Salvador" hidden>
          ${['d','h','min','s'].map(unit => `<span><b></b> ${unit}</span>`).join('')}
        </div>` : ''}
      </div>
      <p>${day.message}</p>
    </div>
  </aside>`;
}

// Only shared brand marks and current contact cards are dressed for the holiday.
// Archive photos, structured metadata and original image fallbacks stay intact.
export function applyNewYearTheme(html, { now, index }) {
  const calendar = JSON.stringify({ now, start, target, dayMs, index, days }).replaceAll('<', '\\u003c');
  const assets = `<link rel="stylesheet" href="/assets/2027/saludo.css?v=3"><script defer src="/assets/2027/saludo.js?v=3"></script>`;
  html = html.replace('<html ', '<html data-clinic-ny="2027" ')
    .replace('</head>', assets + '</head>')
    .replace('</body>', `<script id="ny-calendar" type="application/json">${calendar}</script></body>`)
    .replaceAll('<span class="clinic-seasonal-mark" aria-hidden="true"><img ',
      '<span class="clinic-seasonal-mark" aria-hidden="true"><img srcset="/assets/2027/marca.webp" ')
    .replace('<div class="cl-grid">', `<div class="ny-switch" hidden>
      <button type="button" aria-pressed="true"><span aria-hidden="true">✦</span> Luces de Año Nuevo</button>
    </div><div class="cl-grid">`);
  for (const { id, image } of locations) {
    const photo = new RegExp('(<div class="cl-photo vm-stage">)(<img class="vm-media" src="/assets/visuals/' + image + '\\.webp"[^>]*>)');
    html = html.replace(photo, (_, stage, img) =>
      `${stage}<picture><source data-ny-facade srcset="/assets/2027/${id}-720.webp 720w, /assets/2027/${id}.webp 1536w" sizes="(max-width:640px) 100vw, (max-width:960px) 45vw, 33vw">${img}</picture>`);
  }
  return html;
}
