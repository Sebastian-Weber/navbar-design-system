// Runs axe-core on every story in storybook-static (build it first).
// shadcn stories run in light and dark mode. Violations listed in scripts/a11y-known.json
// are reported but do not fail; anything new fails.
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { chromium } from 'playwright';

const dir = 'storybook-static';
const knownFile = 'scripts/a11y-known.json';
if (!fs.existsSync(path.join(dir, 'index.json'))) { console.log('FAIL   a11y: run npm run build-storybook first'); process.exit(1); }

const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const server = http.createServer((req, res) => {
  const f = path.join(dir, decodeURIComponent(req.url.split('?')[0]));
  fs.readFile(f, (err, buf) => {
    if (err) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream' }); res.end(buf);
  });
}).listen(0, '127.0.0.1');
await new Promise((r) => server.once('listening', r));
const base = `http://127.0.0.1:${server.address().port}`;

const stories = Object.values(JSON.parse(fs.readFileSync(path.join(dir, 'index.json'), 'utf8')).entries)
  .filter((e) => e.type === 'story' && !e.id.startsWith('foundations-'));
const runs = stories.flatMap((e) => (e.id.startsWith('shadcn-') ? ['light', 'dark'] : ['light']).map((theme) => ({ id: e.id, theme, key: theme === 'light' ? e.id : `${e.id}@dark` })));
const known = JSON.parse(fs.readFileSync(knownFile, 'utf8')).stories;
const axe = fs.readFileSync(path.join(path.dirname(new URL(import.meta.resolve('axe-core')).pathname), 'axe.min.js'), 'utf8');

const browser = await chromium.launch(process.env.PW_CHANNEL ? { channel: process.env.PW_CHANNEL } : {});
let failed = 0, knownCount = 0;
for (const r of runs) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  await page.route(/^https?:\/\/(?!127\.0\.0\.1)/, (route) => route.abort()); // no external images; same result offline and in CI
  await page.goto(`${base}/iframe.html?id=${r.id}&viewMode=story&globals=theme:${r.theme}`, { waitUntil: 'load' });
  await page.waitForSelector('#storybook-root > *', { timeout: 15000 });
  await page.waitForTimeout(800); // play functions (e.g. open the dropdown)
  await page.addScriptTag({ content: axe });
  const violations = await page.evaluate(async () => (await window.axe.run(document, {
    runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'],
    // A story shows one component, not a page: page-level rules do not apply.
    rules: { 'landmark-one-main': { enabled: false }, 'page-has-heading-one': { enabled: false }, region: { enabled: false } },
  })).violations.map((v) => ({ id: v.id, nodes: v.nodes.length })));
  await page.close();
  const allowed = new Set(known[r.key]?.rules || []);
  const fresh = violations.filter((v) => !allowed.has(v.id));
  const old = violations.filter((v) => allowed.has(v.id));
  knownCount += old.length;
  for (const rule of allowed) if (!violations.some((v) => v.id === rule)) console.log(`FIXED  ${r.key}: ${rule} -> remove it from ${knownFile}`);
  if (fresh.length) { failed++; console.log(`FAIL   ${r.key}: ${fresh.map((v) => `${v.id} (${v.nodes})`).join(', ')}`); }
  else console.log(`${old.length ? 'KNOWN ' : 'pass  '} ${r.key}${old.length ? ': ' + old.map((v) => v.id).join(', ') : ''}`);
}
await browser.close(); server.close();
console.log(`a11y: ${runs.length} runs (${stories.length} stories), ${failed} failing, ${knownCount} known violations`);
process.exit(failed ? 1 : 0);
