import fs from 'fs';
const md = fs.readFileSync('../../script.md', 'utf8');
const blocks = [...md.matchAll(/## \d+ · .*?\((\d+):(\d+)–(\d+):(\d+)\)\n(.+)\n/g)];
const out = [];
for (const b of blocks) {
  const t0 = +b[1] * 60 + +b[2], t1 = +b[3] * 60 + +b[4];
  const words = b[5].trim().split(/\s+/);
  const weights = words.map(w => w.length + (/[.?!]$/.test(w) ? 4 : /[,:]$/.test(w) ? 2 : 0) + 1.5);
  const sum = weights.reduce((a, c) => a + c, 0);
  const span = (t1 - t0) - 0.4;
  let t = t0 + 0.1;
  words.forEach((w, i) => { const d = span * weights[i] / sum; out.push({w, s: +t.toFixed(3), e: +(t + d).toFixed(3)}); t += d; });
}
fs.writeFileSync('src/words.json', JSON.stringify(out));
console.log(out.length, 'слов');
