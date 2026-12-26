import { Sedes } from '../components/sedes.js';
import { newYearAt, newYearGreeting } from '../components/new-year.js';
import { HomeCarousel, homeCarouselCover, homeCarouselPreload } from '../components/home-carousel.js';
import { HomeTechHeader, HomeTechFooter, HomeTechStyle } from "../components/home-tech-style.js";

// Keep the 1536px originals available for wide and high-density displays.
function serviceImage(name, alt = '', feature = false) {
  const base = '/assets/visuals/' + name;
  // Allow for the existing hover scale/tilt as well as the grid's rendered width.
  const sizes = feature ? '(max-width: 670px) 108vw, 54vw' : '(max-width: 760px) 54vw, 36vw';
  return `<img class="vm-media" src="${base}.webp" srcset="${base}-720.webp 720w, ${base}.webp 1536w" sizes="${sizes}" width="1536" height="1024" alt="${alt}" loading="lazy" decoding="async" />`;
}

export function renderHomePage() {
  const season = newYearAt();
  return `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="theme-color" content="#0a131d" />
  <title>Clínica Radiológica y Laboratorio Clínico Dr. Mendoza | San Miguel</title>
  <meta name="description" content="Diagnóstico por imágenes y laboratorio clínico en San Miguel. Resonancia, tomografía, ultrasonografía, rayos X, mamografía y pruebas de laboratorio." />
  <meta property="og:type" content="website" />
  <meta property="og:locale" content="es_SV" />
  <meta property="og:title" content="Clínica Radiológica y Laboratorio Clínico Dr. Mendoza" />
  <meta property="og:description" content="Tecnología diagnóstica y atención cercana en San Miguel desde 2006." />
  <meta property="og:image" content="${homeCarouselCover}" />
  <link rel="icon" type="image/webp" href="/assets/visuals/favicon.webp" />
  ${homeCarouselPreload}
  ${season ? '<link rel="stylesheet" href="/assets/2027/saludo.css?v=2"><script defer src="/assets/2027/saludo.js?v=2"></script>' : ''}
  <link rel="preload" href="/assets/fonts/v23/manrope-latin.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="/assets/fonts/v23/clinic-fonts.css">
  ${HomeTechStyle()}
</head>
<body class="th-body">
  <a href="#contenido" class="th-skip-link" style="position:absolute;left:-10000px;top:auto;width:1px;height:1px;overflow:hidden" onfocus="this.style.cssText='position:fixed;top:12px;left:12px;background:white;color:black;padding:10px;z-index:90'" onblur="this.style.cssText='position:absolute;left:-10000px;top:auto;width:1px;height:1px;overflow:hidden'">Saltar al contenido</a>
  ${HomeTechHeader()}
  <main id="contenido">
    <section id="inicio" class="th-home-hero" aria-labelledby="hero-title">
      ${HomeCarousel()}
      <div class="th-shell th-hero-content">
        <div class="th-care">
          <a class="th-location" href="#sedes">
            <svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>
            Tres sedes en San Miguel <span aria-hidden="true">↗</span>
          </a>
          <h1 id="hero-title">Estudios de imagen <span>y laboratorio clínico</span></h1>
          <p class="th-hero-lead">Resonancia magnética, tomografía, rayos X, mamografía, ultrasonografía y análisis clínicos.</p>
          <div class="th-actions">
            <a href="/estudios.html" class="th-button th-button-primary">
              <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 8V5a2 2 0 0 1 2-2h3m8 0h3a2 2 0 0 1 2 2v3m0 8v3a2 2 0 0 1-2 2h-3M8 21H5a2 2 0 0 1-2-2v-3"/><circle cx="12" cy="12" r="5"/><path d="M3 12h18"/></svg>
              Ver estudios <span class="th-arrow" aria-hidden="true">→</span>
            </a>
            <a href="/laboratorio.html" class="th-button th-button-outline">
              <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 3h6m-5 0v7L4 19a1.5 1.5 0 0 0 1.4 2h13.2a1.5 1.5 0 0 0 1.4-2l-6-9V3M7.5 14h9"/></svg>
              Ver exámenes <span class="th-arrow" aria-hidden="true">→</span>
            </a>
          </div>
          ${season ? newYearGreeting(season) : ''}
        </div>
      </div>
    </section>

    <nav class="th-modality-strip" aria-label="Nuestros servicios">
      <a class="th-modality" href="/estudios-rm.html" data-visual-motion="scan">
        <span class="vm-stage">${serviceImage('resonancia')}</span>
        <span class="th-modality-number">01 / IMAGENOLOGÍA</span>
        <div><h2>Resonancia Magnética</h2><p>Estudios convencionales y especializados.</p><span class="th-modality-link" aria-hidden="true">→</span></div>
      </a>
      <a class="th-modality" href="/estudios-tac.html" data-visual-motion="scan">
        <span class="vm-stage">${serviceImage('tomografia')}</span>
        <span class="th-modality-number">02 / IMAGENOLOGÍA</span>
        <div><h2>Tomografía</h2><p>Tomografía multidetectores y otras modalidades.</p><span class="th-modality-link" aria-hidden="true">→</span></div>
      </a>
      <a class="th-modality" href="/estudios-rayosx.html" data-visual-motion="scan">
        <span class="vm-stage">${serviceImage('rayos-x')}</span>
        <span class="th-modality-number">03 / IMAGENOLOGÍA</span>
        <div><h2>Rayos X</h2><p>Estudios radiográficos según indicación médica.</p><span class="th-modality-link" aria-hidden="true">→</span></div>
      </a>
      <a class="th-modality" href="/estudios-mamografia.html" data-visual-motion="scan">
        <span class="vm-stage">${serviceImage('mamografia')}</span>
        <span class="th-modality-number">04 / IMAGENOLOGÍA</span>
        <div><h2>Mamografía</h2><p>Estudios de imagen para evaluación mamaria.</p><span class="th-modality-link" aria-hidden="true">→</span></div>
      </a>
      <a class="th-modality" href="/estudios-us.html" data-visual-motion="scan">
        <span class="vm-stage">${serviceImage('ultrasonografia')}</span>
        <span class="th-modality-number">05 / IMAGENOLOGÍA</span>
        <div><h2>Ultrasonografía</h2><p>Ultrasonido convencional y Doppler.</p><span class="th-modality-link" aria-hidden="true">→</span></div>
      </a>
      <a class="th-modality th-modality--lab" href="/laboratorio.html" data-visual-motion="lab">
        <span class="vm-stage">${serviceImage('laboratorio')}</span>
        <span class="th-modality-number">06 / LABORATORIO</span>
        <div><h2>Laboratorio Clínico</h2><p>Exámenes y perfiles para el seguimiento clínico.</p><span class="th-modality-link" aria-hidden="true">→</span></div>
      </a>
    </nav>

    <section id="institucional" class="th-institution" aria-labelledby="inst-title">
      <div class="th-shell th-institution-grid">
        <div>
          <div class="th-section-label">Nuestra Historia</div>
          <h2 id="inst-title" class="th-headline">Desde 2006,<br>cerca de usted.</h2>
          <p class="th-body-copy">
            Fundada el 5 de abril de 2006, la Clínica Radiológica y Laboratorio Clínico Dr. Mendoza
            acompaña a pacientes y médicos de San Miguel con servicios de diagnóstico
            y una atención basada en la confianza.
          </p>
          <p class="th-body-copy">
            De nuestra primera Matriz a tres sedes en San Miguel, nuestra historia crece
            junto a las personas que confían en nosotros.
          </p>
          <a class="th-inline-link" href="#sedes">Conozca Nuestras Sedes <span class="th-arrow" aria-hidden="true">→</span></a>
          <div class="th-facts" aria-label="Nuestra trayectoria">
            <div class="th-fact"><strong>2006</strong><span>Año de fundación</span></div>
            <div class="th-fact"><strong>20 años</strong><span>De trayectoria</span></div>
            <div class="th-fact"><strong>3</strong><span>Sedes en San Miguel</span></div>
          </div>
        </div>
        <figure class="th-institution-image th-institution-archive" style="margin:0">
          <img src="/assets/visuals/matriz-primeros-anos-restaurada.webp" srcset="/assets/visuals/matriz-primeros-anos-restaurada-720.webp 720w, /assets/visuals/matriz-primeros-anos-restaurada.webp 1448w" sizes="(max-width: 760px) 92vw, (max-width: 1440px) 55vw, 780px" width="1448" height="1086" alt="Fotografía restaurada de la primera Matriz en los primeros años de la clínica" loading="lazy" decoding="async" />
        </figure>
      </div>
    </section>

    <section id="laboratorio" class="th-lab-feature" aria-labelledby="lab-title">
      <div class="th-lab-image vm-stage" data-visual-motion="lab">
        ${serviceImage('laboratorio', 'Material de laboratorio clínico, imagen ilustrativa', true)}
      </div>
      <div class="th-lab-content">
        <div class="th-section-label">Laboratorio Clínico</div>
        <h2 id="lab-title">Análisis para acompañar cada etapa de su atención.</h2>
        <p>
          Consulte nuestro catálogo de exámenes y perfiles clínicos, organizados por especialidad
          para facilitar su búsqueda.
        </p>
        <a class="th-inline-link" href="/laboratorio.html">Explore el Laboratorio <span class="th-arrow" aria-hidden="true">→</span></a>
      </div>
    </section>

    ${Sedes()}
  </main>
  ${HomeTechFooter()}
</body>
</html>`;
}
