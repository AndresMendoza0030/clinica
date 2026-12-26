// The campaign is a secondary greeting. It never changes the services or carousel.
const start = Date.parse('2026-12-26T00:00:00-06:00');
const target = Date.parse('2027-01-01T00:00:00-06:00');
const dayMs = 86400000;
const days = [
  ['miguel', 'Gracias por estos 20 años de confianza. Nos ilusiona seguir cuidando de usted y su familia en 2027.'],
  ['luna2027', 'Su confianza nos ha acompañado desde 2006. Nos alegrará recibirle de nuevo en el año que comienza.'],
  ['rojo', 'Gracias por elegirnos para sus estudios. En 2027 nos encantará seguir siendo parte del cuidado de su salud.'],
  ['miguel', 'Hace 20 años abrimos nuestras puertas en San Miguel. Gracias por crecer con nosotros. ¡Vamos por otro año juntos!'],
  ['luna2027', 'Gracias por hacernos parte del cuidado de su familia. Que en 2027 compartamos muchos momentos de alegría y salud.'],
  ['rojo', 'Esta noche recibimos el 2027 con ilusión. Gracias por su confianza y por acompañarnos en este nuevo comienzo.'],
  ['miguel', 'Le deseamos salud y alegría en familia. Gracias por elegirnos. Nos hace muy felices comenzar otro año a su lado.'],
  ['luna2027', 'Gracias por la confianza que nos ha brindado. Este nuevo año nos alegra seguir atendiendo a su familia en San Miguel.'],
  ['rojo', 'Comenzamos el año con la ilusión de seguir cuidando de usted y de los suyos. Gracias por contar con nosotros.'],
].map(([art, message], index) => ({
  art, message,
  label: index < 6 ? 'Rumbo a 2027' : index === 6 ? '¡Feliz Año Nuevo!' : 'Juntos en 2027',
}));

export function newYearAt(now = Date.now()) {
  const index = Math.floor((now - start) / dayMs);
  return days[index] ? { now, index, day: days[index] } : null;
}

export function newYearGreeting({ now, day, index }) {
  const config = JSON.stringify({ now, start, target, dayMs, index, days }).replaceAll('<', '\\u003c');
  return `<aside id="ny27" aria-labelledby="ny-label">
    <div class="ny-thumb" aria-hidden="true" data-art="${day.art}">
      <img width="88" height="88" src="/assets/2027/${day.art}-720.webp" alt="" decoding="async" fetchpriority="low">
    </div>
    <div class="ny-copy">
      <div class="ny-line">
        <strong id="ny-label">${day.label}</strong>
        ${now < target ? `<div class="ny-clock" role="timer" aria-live="off" aria-label="Tiempo hasta el 1 de enero de 2027 en El Salvador" hidden>
          ${['d','h','min','s'].map(unit => `<span><b></b> ${unit}</span>`).join('')}
        </div>` : ''}
      </div>
      <p>${day.message}</p>
    </div>
    <script id="ny-calendar" type="application/json">${config}</script>
  </aside>`;
}
