// the build in files: does the page ask for every file there is, in the order it says, all by this version, and do the
// db and the stylesheet name the same colours. reads the files only, no browser.   node tools/scripts/files_check.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
let bad = 0;
const say = (ok, what, got = '') => {
  if (!ok) bad++;
  console.log((ok ? 'PASS ' : 'FAIL ') + what + (got ? ' · ' + got : ''));
};
const page = read('index.html'),
  db = read('js/db.js'),
  version = /version: '(α[^']+)'/.exec(db)[1];
const asked = [...page.matchAll(/(?:<script src|<link rel="stylesheet" href)="([^"]+)"/g)].map((m) => m[1]);
const names = asked.map((a) => a.split('?')[0]);
const there = ['js', 'js/vendor', 'css'].flatMap((d) => fs.readdirSync(path.join(ROOT, d)).filter((f) => /\.(js|css)$/.test(f)).map((f) => d + '/' + f));
say(names.every((n) => there.includes(n)) && there.every((n) => names.includes(n)) && new Set(names).size === names.length, 'every file there is is asked for, once', asked.length + ' files');
const wrong = asked.filter((a) => !a.endsWith('?v=' + version.slice(1)));
say(!wrong.length, 'every file is asked for by this version, so a browser never mixes two builds', version + (wrong.length ? ' but ' + wrong.join(' ') : ''));
say(page.includes(`<meta name="version" content="${version}">`) && page.includes(` ${version}</title>`), "the page and its title carry the db's version");
say(new RegExp(`v: '${version}'`).test(db), "What's new has a line for this version");
const toc = [...page.matchAll(/^ {7}([\w-]+\.js) /gm)].map((m) => m[1]),
  order = names.filter((n) => /^js\/[\w-]+\.js$/.test(n)).map((n) => n.slice(3));
say(toc.join() === order.join(), "the page's table of contents is the order the files are read in", toc.length + ' lines');
say(names.filter((n) => n.startsWith('js/')).at(-1) === 'js/home.js' && order.at(-2) === 'start.js', 'start.js is the last of the studio, home.js after it');
for (const f of there.filter((n) => !n.includes('vendor'))) if (!read(f).startsWith('/* ')) say(false, f + ' opens with what it is');
for (const f of there.filter((n) => n.startsWith('css/'))) if (!new RegExp(`--in-${f.slice(4, -4)}: 1;\\n}\\n$`).test(read(f))) say(false, f + ' ends with its sign (index.html looks for it)');
const css = there.filter((n) => n.startsWith('css/')).map(read).join('\n');
for (const m of db.matchAll(/id: '(\w+)', name: '([^']+)', awake: true, color: '(#\w{6})'/g)) {
  const [, id, name, color] = m,
    rgb = [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16)).join(', ');
  // --live is what the HUD wears while she is on the stage (Bod-e's is the one at :root), --c is her own name in the list
  const live = id === 'bode' ? /:root \{[^}]*--live: (#\w+);[^}]*--live-rgb: ([\d, ]+);/.exec(css) : new RegExp(`body\\[data-shape='${id}'\\] \\{[^}]*--live: (#\\w+);[^}]*--live-rgb: ([\\d, ]+);`).exec(css);
  const own = new RegExp(`\\[data-shape='${id}'\\][^{}]*\\{[^}]*--c: (#\\w+);`).exec(css);
  say(live && live[1] === color && live[2] === rgb && own && own[1] === color, name + ' has one colour in the db and in the stylesheet', color + ' / ' + (live ? live[1] + ' ' + live[2] : 'none') + ' / ' + (own ? own[1] : 'none'));
}
process.exit(bad ? 1 : 0);
