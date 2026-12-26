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
    if (!active) {
      assert.ok(!home.includes('/assets/2027/'));
      continue;
    }
    messages.add(day.day.message);
    assert.ok(home.includes('<span>' + day.day.first + '</span> <em>' + day.day.second + '</em>'));
    assert.ok(home.includes(day.cover.image + '.webp'));
    assert.ok(home.includes(day.cover.image + '-720.webp'));
    for (const suffix of ['.webp', '-720.webp']) {
      assert.ok(existsSync(new URL('../public' + day.cover.image + suffix, import.meta.url)));
    }
    if (t === midnight) assert.equal(day.day.second, 'Año Nuevo!');
  }
  assert.equal(messages.size, 9);
  assert.ok(!(await page('/portal-pacientes')).includes('ny27'));
  assert.ok(!(await page('/estudios')).includes('/assets/2027/'));
} finally {
  globalThis.Date = RealDate;
}
console.log('PASS: nine unique messages, Salvadoran midnight boundaries, timer, images, Luna, contacts and return to standard home.');
