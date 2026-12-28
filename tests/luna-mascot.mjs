import assert from 'node:assert/strict';
import fs from 'node:fs';
import { LunaPatients } from '../components/luna-patients.js';

for (const enabled of [true, false]) {
  const markup = LunaPatients(enabled);
  const ids = [...markup.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]);
  assert.equal(new Set(ids).size, ids.length, 'Duplicate ID in assistant');
  for (const [,ref] of markup.matchAll(/aria-(?:controls|labelledby|describedby)="([^"]+)"/g)) {
    assert.ok(ids.includes(ref), 'Missing element ' + ref);
  }
  assert.equal(markup.match(/class="av-portrait"/g)?.length, 2, 'Launcher and welcome');
  assert.match(markup, /aria-label="Asistente virtual"/);
  assert.doesNotMatch(markup, /\bLuna\b|\bcita[s]?\b|\bcotiz|\bprecio[s]?\b|\bresultado[s]?\b/i);
  assert.ok(markup.includes('data-available="' + enabled + '"'));
}

const cssURL = LunaPatients(true).match(/href="(\/assets\/asistente\/[^"]+\.css\?v=[^"]+)"/)[1];
const css = fs.readFileSync(new URL('../public' + cssURL, import.meta.url), 'utf8');
assert.match(css, /\[data-clinic-ny\][^{}]*\{[^{}]*festiva\.webp/);
assert.match(css, /prefers-reduced-motion:\s*no-preference/);
const paths = [...css.matchAll(/url\(["']?(\/assets\/asistente\/[\w-]+\.webp)/g)].map(m => m[1]);
assert.deepEqual([...new Set(paths)].sort(), ['/assets/asistente/festiva.webp', '/assets/asistente/mascota.webp']);
for (const imagePath of new Set(paths)) {
  const file = fs.readFileSync(new URL(`../public${imagePath}`, import.meta.url));
  assert.equal(file.toString('ascii', 0, 4), 'RIFF');
  assert.equal(file.toString('ascii', 8, 12), 'WEBP', 'The deployed .webp must actually contain WebP bytes');
  assert.equal(file.readUInt32LE(4) + 8, file.length, 'Complete WebP container');
  assert.ok(file.length < 256 * 1024, 'Keep the shared mascot artwork below its 256 KiB transfer budget');
  
  let dimensions;
  let hasAlpha = false;
  let hasImage = false;
  for (let offset = 12; offset < file.length;) {
    assert.ok(offset + 8 <= file.length, 'Complete WebP chunk header');
    const type = file.toString('ascii', offset, offset + 4);
    const length = file.readUInt32LE(offset + 4);
    const data = offset + 8;
    assert.ok(data + length <= file.length, `Complete ${type} chunk`);
    assert.notEqual(type, 'ANIM', 'The artwork should be a static image');
    if (type === 'VP8X') {
      assert.ok(length >= 10);
      dimensions = [file.readUIntLE(data + 4, 3) + 1, file.readUIntLE(data + 7, 3) + 1];
      hasAlpha ||= Boolean(file[data] & 0x10);
    } else if (type === 'VP8L') {
      assert.ok(length >= 5);
      assert.equal(file[data], 0x2f);
      const bits = file.readUInt32LE(data + 1);
      dimensions ||= [(bits & 0x3fff) + 1, ((bits >>> 14) & 0x3fff) + 1];
      hasAlpha ||= Boolean(bits & 0x10000000);
      hasImage = true;
    } else if (type === 'VP8 ') {
      assert.ok(length >= 10);
      assert.equal(file.subarray(data + 3, data + 6).toString('hex'), '9d012a');
      dimensions ||= [file.readUInt16LE(data + 6) & 0x3fff, file.readUInt16LE(data + 8) & 0x3fff];
      hasImage = true;
    }
    offset = data + length + (length % 2);
  }
  assert.ok(hasImage, 'WebP includes an image payload');
  assert.ok(hasAlpha, 'Transparent artwork is required for the floating artwork');
  assert.ok(dimensions[0] >= 400 && dimensions[1] >= 400, 'Provide sufficient resolution for high-density displays');
  if (imagePath.endsWith('festiva.webp')) assert.ok(dimensions[1] > dimensions[0], 'Allow for the raised headband');
}
console.log('PASS: two accessible portraits, references, regular and festive artwork with alpha, resolution and transfer budget.');
