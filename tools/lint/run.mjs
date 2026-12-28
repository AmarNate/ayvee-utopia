// runs the three linters on every file of the build. AVLINT is the folder they are installed in (README.md here).
//   AVLINT=/tmp/lint node tools/lint/run.mjs [--fix]
// the studio's scripts share one set of names, so ESLint reads them as they run: put end to end, in the page's order.
// what it finds is told by file and line. --fix lets Prettier write.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url)),
  ROOT = path.resolve(process.env.AVROOT || path.join(HERE, '..', '..')),
  LINT = (process.env.AVLINT = path.resolve(process.env.AVLINT || '/tmp/lint')),
  bin = (n) => path.join(LINT, 'node_modules', '.bin', n);
const page = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const js = [...page.matchAll(/<script src="([^"?]+)/g)].map((m) => m[1]).filter((f) => !f.includes('vendor'));
const css = [...page.matchAll(/<link rel="stylesheet" href="([^"?]+)/g)].map((m) => m[1]);
let bad = 0;
const say = (n, k, more = '') => {
  bad += k;
  console.log((k ? 'FAIL ' : 'PASS ') + n + (k ? ' · ' + k : '') + (more ? '\n' + more : ''));
};
const fmt = spawnSync(bin('prettier'), ['--config', path.join(HERE, 'prettierrc.json'), process.argv.includes('--fix') ? '--write' : '--check', ...js, ...css], { cwd: ROOT, encoding: 'utf8' });
say('prettier', fmt.status ? 1 : 0, fmt.status ? fmt.stdout + fmt.stderr : '');
function eslint(name, files) {
  const at = [],
    lines = ['(function () {'];
  for (const f of files) {
    at.push([lines.length, f]);
    lines.push(...fs.readFileSync(path.join(ROOT, f), 'utf8').trimEnd().split('\n'));
  }
  lines.push('})();');
  const tmp = path.join(LINT, 'ayvee-' + name + '.js');
  fs.writeFileSync(tmp, lines.join('\n') + '\n');
  const r = spawnSync(bin('eslint'), ['-c', path.join(HERE, 'eslint.config.cjs'), '-f', 'json', tmp], { cwd: LINT, encoding: 'utf8', maxBuffer: 1e8 });
  if (!r.stdout.startsWith('[')) return say('eslint ' + name, 1, r.stdout + r.stderr);
  const found = JSON.parse(r.stdout)[0].messages.map((m) => {
    const [from, f] = at.filter((a) => a[0] < m.line).pop() || [0, '?'];
    return `  ${f}:${m.line - from} ${m.ruleId} ${m.message}`;
  });
  say('eslint ' + name, found.length, found.join('\n'));
}
eslint('studio', js.filter((f) => !f.endsWith('home.js')));
eslint('home', js.filter((f) => f.endsWith('home.js')));
const inPage = /<script>\n([\s\S]*?)<\/script>/.exec(page)[1];
fs.writeFileSync(path.join(LINT, 'ayvee-page.js'), inPage);
eslint('page', [path.relative(ROOT, path.join(LINT, 'ayvee-page.js'))]);
const st = spawnSync(bin('stylelint'), ['--config', path.join(HERE, 'stylelintrc.json'), '-f', 'json', ...css.map((f) => path.join(ROOT, f))], { cwd: LINT, encoding: 'utf8', maxBuffer: 1e8 });
const out = [st.stdout, st.stderr].find((s) => s.trim().startsWith('['));
if (!out) say('stylelint', 1, st.stdout + st.stderr);
else {
  const w = JSON.parse(out).flatMap((f) => f.warnings.map((m) => `  ${path.relative(ROOT, f.source)}:${m.line} ${m.text}`));
  say('stylelint', w.length, w.join('\n'));
}
process.exit(bad ? 1 : 0);
