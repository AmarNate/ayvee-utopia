// writes the function list as a page (tools/functions.md) from the list itself and the results of a run.
//   node tools/list_functions.mjs results.json [more.json ...]   later files win, line by line
import { LINES } from './functions.mjs';
import fs from 'node:fs';
const got = {};
for (const f of process.argv.slice(2)) for (const r of JSON.parse(fs.readFileSync(f))) got[r.id + ' ' + r.where] = r;
const cell = (s) => String(s || '').replace(/\|/g, '\\|').replace(/\s*\n\s*/g, ' ');
const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const version = /version: '(α[^']+)'/.exec(html)[1];
let out = `# Ay-Vee ${version} · every function\n\nMade by tools/list_functions.mjs from tools/functions.mjs and the results of the run. Do not write in it.\n`,
  group = '',
  n = { PASS: 0, FAIL: 0, 'NEEDS HIS HANDS': 0 };
for (const L of LINES) {
  if (L.group !== group) out += `\n## ${(group = L.group)}\n\n| What he presses | What it should do | How it is proven | Result |\n|---|---|---|---|\n`;
  const res = L.where.map((w) => {
    const r = got[L.id + ' ' + w];
    if (r) n[r.status] = (n[r.status] || 0) + 1;
    return (L.where.length > 1 ? w + ': ' : '') + (r ? r.status + (r.status === 'FAIL' ? ' (' + r.got + ')' : '') : 'not run');
  });
  out += `| ${cell(L.press)} | ${cell(L.should)} | ${cell(L.proof)} | ${cell(res.join('; ') + (L.hands ? '. His hands: ' + L.hands : ''))} |\n`;
}
out += `\n**${n.PASS} pass, ${n['NEEDS HIS HANDS']} need his hands, ${n.FAIL} fail.**\n`;
fs.writeFileSync(new URL('./functions.md', import.meta.url), out);
console.log(n);
