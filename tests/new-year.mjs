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
    assert.ok(home.includes('id="luna-launch"'));
    assert.ok(home.includes('href="#sedes"'));
    assert.equal(home.includes('id="ny27"'), active);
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
    assert.ok(hero.includes('<p>' + day.day.message + '</p>'));
    assert.ok(hero.includes('<strong id="ny-label">' + day.day.label + '</strong>'));
    const thumb = '/assets/2027/' + day.day.art + '-720.webp';
    assert.ok(hero.includes('src="' + thumb + '"'));
    assert.ok(existsSync(new URL('../public' + thumb, import.meta.url)));
    if (t === midnight) assert.equal(day.day.label, '¡Feliz Año Nuevo!');
  }
  assert.equal(messages.size, 9);
  assert.ok(!(await page('/portal-pacientes')).includes('ny27'));
  assert.ok(!(await page('/estudios')).includes('/assets/2027/'));
} finally {
  globalThis.Date = RealDate;
}
console.log('PASS: nine unique messages, Salvadoran midnight boundaries, timer, images, Luna, contacts and return to standard home.');
