// 1. Drift: a fresh token build must match the generated files on disk.
// 2. Token references: every design-system variable the code names (--navbar-*, --color-*, --palette-*) must exist.
// 3. Colour budget: raw colours (hex, rgb(a), oklch) in active code may not exceed scripts/colour-budget.json.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const generated = ['src/styles/tokens.css', 'src/styles/tokens-dark.css', 'tokens/build/tokens.json'];
const budgetFile = 'scripts/colour-budget.json';
let failed = false;
const fail = (m) => { failed = true; console.log(`FAIL   ${m}`); };

// 1. drift
const before = generated.map((f) => (fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : ''));
execFileSync('node', ['tokens/build.mjs'], { stdio: 'ignore' });
let drift = false;
generated.forEach((f, i) => {
  if (fs.readFileSync(f, 'utf8') !== before[i]) { drift = true; fail(`drift: ${f} did not match a fresh build. It is rebuilt now; review and commit it.`); }
});
if (!drift) console.log('pass   drift: generated files match the tokens');

const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => {
  const p = path.join(d, e.name);
  return e.isDirectory() ? walk(p) : [p];
});
const files = walk('src').filter((f) => /\.(tsx?|css)$/.test(f) && !f.endsWith('.stories.tsx') && !/src[\\/]styles[\\/]tokens(-dark)?\.css$/.test(f));
const stripComments = (s) => s.replace(/\{\/\*[\s\S]*?\*\/\}/g, '').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`])\/\/.*$/gm, '$1');

// 2. token references
const defined = new Set(generated.slice(0, 2).flatMap((f) => [...fs.readFileSync(f, 'utf8').matchAll(/^\s*--([\w-]+):/gm)].map((m) => m[1])));
let refs = 0, badRefs = 0;
for (const f of files) {
  const src = stripComments(fs.readFileSync(f, 'utf8'));
  // var(--name) and the t("name") helper in NavbarC, which expands to var(--navbar-name)
  const names = [...src.matchAll(/var\(--((?:navbar|color|palette)-[\w-]+)/g)].map((m) => m[1])
    .concat(f.endsWith('NavbarC.tsx') ? [...src.matchAll(/\bt\("([\w-]+)"\)/g)].map((m) => `navbar-${m[1]}`) : []);
  for (const n of names) { refs++; if (!defined.has(n)) { badRefs++; fail(`token ref: --${n} in ${f} does not exist`); } }
}
if (!badRefs) console.log(`pass   token refs: ${refs} references, ${defined.size} variables defined`);

// 3. colour budget
const perFile = {};
for (const f of files) {
  const n = (stripComments(fs.readFileSync(f, 'utf8')).match(/#[0-9a-fA-F]{3,8}\b|\brgba?\(|\boklch\(/g) || []).length;
  if (n) perFile[f.split(path.sep).join('/')] = n;
}
const total = Object.values(perFile).reduce((a, b) => a + b, 0);
if (process.argv.includes('--set-budget')) {
  fs.writeFileSync(budgetFile, JSON.stringify({ $description: 'Maximum number of raw colours (hex, rgb(a), oklch) in active code: src without comments, stories and generated tokens. May only go down: lower it when you remove raw colours (npm run check:tokens -- --set-budget). The remaining ones in chart.tsx are recharts attribute selectors, not colours.', max: total, files: perFile }, null, 2) + '\n');
  console.log(`colour budget set to ${total}`);
}
const budget = JSON.parse(fs.readFileSync(budgetFile, 'utf8'));
if (total > budget.max) {
  fail(`colour budget: ${total} raw colours in active code, budget is ${budget.max}`);
  for (const [f, n] of Object.entries(perFile)) if (n > (budget.files[f] || 0)) console.log(`       ${f}: ${n} (was ${budget.files[f] || 0})`);
} else {
  console.log(`pass   colour budget: ${total} of ${budget.max}${total < budget.max ? ` (lower the budget to ${total})` : ''}`);
}
process.exit(failed ? 1 : 0);
