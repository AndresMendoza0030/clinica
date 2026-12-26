// Calendar boundaries are Salvadoran midnights (UTC−06 throughout this campaign).
const start = Date.parse('2026-12-26T00:00:00-06:00');
const target = Date.parse('2027-01-01T00:00:00-06:00');
const dayMs = 86400000;
const days = [
  ['miguel', 'Gracias,', 'San Miguel.', 'Este año cumplimos 20 años a su lado. Gracias por confiarnos su salud y la de su familia.'],
  ['luna2027', 'Tiempo para', 'estar juntos.', 'Luna y todo nuestro equipo le deseamos un fin de año con tiempo para conversar, reír y abrazar a los suyos.'],
  ['rojo', 'Cada visita', 'cuenta.', 'Al despedir este año, recordamos a cada persona que llegó a nuestras tres sedes. Gracias por elegirnos.'],
  ['miguel', 'De San Miguel,', 'con cariño.', 'A quienes están aquí y a quienes extrañan nuestra ciudad desde lejos, les enviamos un abrazo de fin de año.'],
  ['luna2027', 'Un deseo', 'para usted.', 'Que el 2027 le regale salud y muchos momentos de esos que después se cuentan en familia.'],
  ['rojo', 'Adiós,', '2026.', 'Esta noche despedimos un año muy especial para la clínica. Gracias por celebrar con nosotros estos 20 años.'],
  ['miguel', '¡Feliz', 'Año Nuevo!', 'Desde San Miguel, le deseamos un 2027 lleno de salud, paz y alegría junto a sus seres queridos.'],
  ['luna2027', '¡Bienvenido,', '2027!', 'Luna y el equipo de la clínica le enviamos un abrazo. Que cada día de este año le dé un motivo para sonreír.'],
  ['rojo', 'Un año más', 'a su lado.', 'Comenzamos el 2027 con gratitud por su confianza y con la ilusión de seguir cuidando de usted y su familia.'],
].map(([art, first, second, message], index) => ({
  art, first, second, message,
  date: index < 6 ? (26 + index) + ' de diciembre' : (index - 5) + ' de enero',
}));
const descriptions = {
  miguel: 'Ilustración de San Miguel al pie del volcán Chaparrastique, con fuegos artificiales dorados.',
  rojo: 'El año 2027 en dorado sobre seda roja.',
  luna2027: 'Luna, la mascota de la clínica, saluda con un gorrito de fiesta.',
};

export function newYearAt(now = Date.now()) {
  const index = Math.floor((now - start) / dayMs);
  const day = days[index];
  if (!day) return null;
  return {
    now, index, day,
    cover: { image: '/assets/2027/' + day.art, alt: descriptions[day.art], title: 'Año Nuevo 2027', festive: true },
  };
}

export function newYearGreeting({ now, day, index }) {
  // Include the daily copy (no private data), so open tabs change without a reload.
  const config = JSON.stringify({ now, start, target, dayMs, index, days, descriptions }).replaceAll('<', '\\u003c');
  return `<div id="ny27">
    <div class="ny-date"><svg width="23" height="23" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M10 1Q11 12 20 12Q11 13 10 23Q9 13 0 12Q9 11 10 1M20 0Q20 4 24 4Q20 4 20 8Q20 4 16 4Q20 4 20 0"/></svg>
      <span data-ny-date>${day.date}</span><i></i><span data-ny-label>${now < target ? 'Rumbo a 2027' : 'Año nuevo 2027'}</span>
    </div>
    <h1 id="hero-title"><span>${day.first}</span> <em>${day.second}</em></h1>
    <p class="th-hero-lead">${day.message}</p>
    ${now < target ? `<div class="ny-clock" role="timer" aria-live="off" aria-label="Tiempo hasta el 1 de enero de 2027 en El Salvador" hidden>
      ${['Días','Horas','Minutos','Segundos'].map(unit => `<span><b></b>${unit}</span>`).join('')}
    </div><noscript><p>Recibiremos el 2027 a la medianoche de El Salvador.</p></noscript>` : ''}
    <script id="ny-calendar" type="application/json">${config}</script>
  </div>`;
}
