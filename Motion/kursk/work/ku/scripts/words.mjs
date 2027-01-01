import fs from 'fs';
const md = fs.readFileSync('../../script.md', 'utf8');
const T = [[0,15],[15,33],[33,58],[58,75],[75,92],[92,112],[112,125],[125,142],[142,154]];
const secs = md.split(/\n## /).slice(1).map(s => s.split('\n').slice(1).join(' ').trim());
const out = [];
secs.forEach((txt, bi) => {
  const [t0, t1] = T[bi]; const words = txt.split(/\s+/).filter(Boolean);
  const wt = words.map(w => w.length + (/[.?!]$/.test(w) ? 4 : /[,:]$/.test(w) ? 2 : 0) + 1.5);
  const sum = wt.reduce((a, c) => a + c, 0), span = (t1 - t0) - 0.4; let t = t0 + 0.1;
  words.forEach((w, i) => { const d = span * wt[i] / sum; out.push({w, s: +t.toFixed(3), e: +(t + d).toFixed(3)}); t += d; });
});
fs.writeFileSync('src/audio-words.json', JSON.stringify(out)); console.log(out.length, 'слов');
