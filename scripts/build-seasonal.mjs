// These lists preserve the production cascade and deferred script execution order.
import { mkdir, readFile, writeFile } from 'node:fs/promises';

const sources = new URL('../public/navidad/', import.meta.url);
const out = new URL('../public/assets/navidad/', import.meta.url);
const groups = {
  css: ['temporada', 'led-trim', 'led-locations', 'led-palette', 'marca', 'esferas-dialog', 'facade-lights'],
  js: ['led-palette', 'led-locations', 'led-trim', 'marca', 'esferas-dialog', 'facade-lights'],
};

await mkdir(out, { recursive: true });
for (const [extension, names] of Object.entries(groups)) {
  const files = await Promise.all(names.map(name => readFile(new URL(name + '.' + extension, sources), 'utf8')));
  await writeFile(new URL('temporada.' + extension, out), files.join('\n'));
}
