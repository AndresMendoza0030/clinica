import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import worker from '../worker.js';
import { newYearAt } from '../components/new-year.js';

const RealDate = Date;
const start = Date.parse('2026-12-26T00:00:00-06:00');
const stop = Date.parse('2027-01-04T00:00:00-06:00');
const midnight = Date.parse('2027-01-01T00:00:00-06:00');
const oneDay = 86400000;
const messages = new Set();
const page = async path => (await worker.fetch(new Request('https://test.local' + path))).text();
try {
  for (const t of [start-1, ...Array.from({length:9}, (_,i) => start + i*oneDay), midnight-1, stop-1, stop]) {
    globalThis.Date = class extends RealDate {
      constructor(...args) { super(...(args.length ? args : [t])); }
      static now() { return t; }
    };
    const day = newYearAt();
    const active = t >= start && t < stop;
    assert.equal(Boolean(day), active);
    const home = await page('/');
    assert.ok(home.includes('data-clinic-year>' + (t < midnight ? '2026' : '2027')));
    assert.ok(!home.includes('data-lighting="led" data-led-color='));
    assert.ok(!home.includes('data-classic-luna'));
    assert.ok(home.includes('id="virtual"'));
    assert.ok(home.includes('id="assistant"'));
    assert.ok(home.includes('Asistente virtual'));
    assert.ok(!home.includes('id="luna-launch"'));
    assert.ok(home.includes('href="#sedes"'));
    assert.equal(home.includes('id="ny27"'), active);
    assert.equal(home.includes('data-clinic-ny="2027"'), active);
    assert.equal(home.includes('data-ny-facade'), active);
    assert.equal(home.includes('role="timer"'), active && t < midnight);
    // No seasonal copy or artwork may take over the H1, CTAs or first slide.
    assert.equal(home.match(/<h1\b/g).length, 1);
    const hero = home.match(/<section id="inicio"[\s\S]*?<\/section>/)[0];
    assert.match(hero, /<h1 id="hero-title">Estudios de imagen <span>y laboratorio clínico<\/span><\/h1>/);
    assert.match(hero, /<figure class="hc-slide hc-slide--1"[^>]*>\s*<img src="\/assets\/visuals\/portada-interpretacion-espaldas-v3.webp"/);
    assert.match(hero, /<figure class="hc-slide hc-slide--2"[^>]*>\s*<img src="\/assets\/visuals\/portada-laboratorio.webp"/);
    assert.doesNotMatch(hero, /Adiós|despedimos|despedir|hc-festive/);
    for (const href of ['/estudios.html', '/laboratorio.html', '#sedes']) {
      const link = hero.indexOf('href="' + href + '"');
      assert.ok(link >= 0 && (!active || link < hero.indexOf('id="ny27"')));
    }
    if (!active) {
      assert.ok(!home.includes('/assets/2027/'));
      continue;
    }
    messages.add(day.day.message);
    assert.doesNotMatch(hero, /San Miguel|miguel-720/);
    assert.match(hero, /Conozca nuestras tres sedes/);
    assert.ok(hero.includes('href="#sede-' + day.day.art + '"'));
    assert.ok(hero.includes('Ver contacto de ' + day.day.name));
    assert.equal(home.match(/data-ny-facade/g).length, 3);
    assert.equal(home.match(/\/assets\/2027\/marca\.webp/g).length, 2);
    for (const branch of ['matriz', 'farid', 'advanced']) {
      const src = '/assets/2027/' + branch;
      assert.ok(home.includes('srcset="' + src + '-720.webp 720w, ' + src + '.webp 1536w"'));
      assert.ok(existsSync(new URL('../public' + src + '.webp', import.meta.url)));
    }
    assert.ok(hero.includes('<p>' + day.day.message + '</p>'));
    assert.ok(hero.includes('<strong id="ny-label">' + day.day.label + '</strong>'));
    const thumb = '/assets/2027/' + day.day.art + '-720.webp';
    assert.ok(hero.includes('src="' + thumb + '"'));
    assert.ok(existsSync(new URL('../public' + thumb, import.meta.url)));
    if (t === midnight) assert.equal(day.day.label, '¡Feliz Año Nuevo!');
  }
  assert.equal(messages.size, 9);
  for (const t of [start, stop]) {
    globalThis.Date = class extends RealDate {
      constructor(...args) { super(...(args.length ? args : [t])); }
      static now() { return t; }
    };
    for (const path of ['/portal-pacientes', '/portal-pacientes.html']) {
      assert.doesNotMatch(await page(path), /ny27|data-clinic-ny|\/assets\/2027\//);
    }
    for (const path of ['/estudios', '/laboratorio', '/historia']) {
      const other = await page(path);
      assert.equal(other.includes('/assets/2027/marca.webp'), t === start);
      assert.equal(other.includes('data-ny-facade'), t === start && path !== '/historia');
      assert.doesNotMatch(other, /id="ny27"|role="timer"/);
    }
  }
} finally {
  globalThis.Date = RealDate;
}
console.log('PASS: nine unique messages, Salvadoran midnight boundaries, timer, images, assistant, contacts and return to standard home.');
