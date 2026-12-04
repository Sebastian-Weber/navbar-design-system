// WCAG 2.2 AA contrast for every pair in tokens/contrast-pairs.json.
// Transparent colours are composited over their background (and the background over `base`).
import fs from 'node:fs';

const file = 'tokens/contrast-pairs.json';
const data = JSON.parse(fs.readFileSync(file, 'utf8'));
const list = JSON.parse(fs.readFileSync('tokens/build/tokens.json', 'utf8'));
const update = process.argv.includes('--record-known');

const lookup = (name) => {
  const [mode, n] = name.includes(':') ? name.split(':') : [null, name];
  const t = list.find((x) => x.name === n && (mode ? x.mode === mode : true));
  if (!t) throw new Error(`contrast: unknown token "${name}" in ${file}`);
  return t.value;
};
const rgba = (v) => {
  if (v === 'transparent') return [0, 0, 0, 0];
  if (v.startsWith('#')) { const h = v.slice(1); return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)).concat(h.length === 8 ? parseInt(h.slice(6), 16) / 255 : 1); }
  const m = v.match(/rgba?\(([^)]+)\)/); if (!m) throw new Error(`contrast: cannot read colour ${v}`);
  const p = m[1].split(',').map(Number); return [p[0], p[1], p[2], p[3] ?? 1];
};
const over = (top, bottom) => { const a = top[3]; return [0, 1, 2].map((i) => top[i] * a + bottom[i] * (1 - a)).concat(1); };
const lum = (c) => { const l = c.slice(0, 3).map((v) => v / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * l[0] + 0.7152 * l[1] + 0.0722 * l[2]; };
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };

let failed = 0, known = 0;
for (const p of data.pairs) {
  let bg = rgba(lookup(p.bg));
  if (bg[3] < 1) bg = over(bg, p.base ? over(rgba(lookup(p.base)), [255, 255, 255, 1]) : [255, 255, 255, 1]);
  const fg = over(rgba(lookup(p.text)), bg);
  const r = ratio(fg, bg);
  const min = p.size === 'normal' ? 4.5 : 3;
  const label = `${r.toFixed(2)}:1  ${p.text} on ${p.bg} (${p.size}, needs ${min}:1)`;
  if (r >= min) console.log(p.knownFailure ? `FIXED  ${label}  -> remove knownFailure` : `pass   ${label}`);
  else if (p.knownFailure) { known++; console.log(`KNOWN  ${label}  since ${p.knownFailure.since}`); }
  else if (update) { p.knownFailure = { since: new Date().toISOString().slice(0, 10) }; known++; console.log(`KNOWN  ${label}  (recorded now)`); }
  else { failed++; console.log(`FAIL   ${label}  ${p.where}`); }
}
if (update) fs.writeFileSync(file, JSON.stringify(data, null, 2) + '\n');
console.log(`contrast: ${data.pairs.length} pairs, ${failed} failing, ${known} known`);
process.exit(failed ? 1 : 0);
