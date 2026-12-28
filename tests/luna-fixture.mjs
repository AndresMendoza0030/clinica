import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { LunaPatients } from '../components/luna-patients.js';

const require = createRequire(import.meta.url);
const pw = process.env.LUNA_PLAYWRIGHT_MODULE ? await import(process.env.LUNA_PLAYWRIGHT_MODULE) : require('playwright');
const chromium = pw.chromium || pw.default.chromium;
export const launch = () => chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium',
  headless: true,
  args: ['--no-sandbox', '--disable-background-networking']
});
export const origin = 'https://test.local';

// The real browser loads the deployed assets. Every request, including the API, is intercepted.
export async function fixture(browser, reply, options = {}) {
  const page = await browser.newPage({ reducedMotion: 'reduce', serviceWorkers: 'block', ...options });
  const requests = [], errors = [];
  const config = { enabled: true, festive: true };
  page.setDefaultTimeout(6000);
  page.on('pageerror', error => errors.push(error.message));
  await page.route('**/*', async route => {
    const request = route.request(), url = new URL(request.url());
    if (url.origin !== origin) return route.abort();
    if (url.pathname === '/') {
      return route.fulfill({ contentType: 'text/html; charset=utf-8', body:
        '<!doctype html><html lang="es"' + (config.festive ? ' data-clinic-ny="2027"' : '') +
        '><head><meta name="viewport" content="width=device-width, initial-scale=1"></head><body><section id="sedes"></section>' +
        LunaPatients(config.enabled) + '</body></html>' });
    }
    if (/^\/assets\/asistente\/(?:asistente\.(?:css|js)|(?:mascota|festiva)\.webp)$/.test(url.pathname)) {
      return route.fulfill({path: fileURLToPath(new URL('../public' + url.pathname, import.meta.url))});
    }
    if (url.pathname === '/api/luna-pacientes') {
      assert.equal(request.method(), 'POST');
      assert.equal(request.headers().origin, origin);
      const payload = request.postDataJSON();
      requests.push(payload);
      return reply(route, payload);
    }
    errors.push(url.pathname);
    return route.abort();
  });
  await page.goto(origin);
  await page.locator('#virtual').click();
  async function ask(message) {
    const count = requests.length;
    await page.fill('#ask', message);
    await page.press('#ask', 'Enter');
    await page.waitForFunction(() => !document.querySelector('#av-send').disabled);
    assert.equal(requests.length, count + 1);
    return page.locator('#av-log .av-line:not(.av-me)').last();
  }
  return {page, requests, errors, config, ask};
}
