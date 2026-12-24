import {CALLS, PLATES, MARKERS, CHIPS, RULERS, PATHS, CALL_H, FIN_T} from '../src/data';
import {DUR} from '../src/theme';
const items = CALLS.map(c => ({n: `${c.k}:${(c as any).text ?? (c as any).b ?? ''}`, f: c.from, t: c.to, y: (c as any).y ?? 470, h: CALL_H(c)}));
const pl = PLATES.map(p => ({n: 'plate:' + p.img, f: p.from, t: p.to, y: 440, h: 465}));
const all = [...items, ...pl, {n: 'finale', f: FIN_T, t: DUR, y: 290, h: 560}];
let bad = 0;
for (let a = 0; a < all.length; a++) for (let b = a + 1; b < all.length; b++) { const A = all[a], B = all[b], dt = Math.min(A.t, B.t) - Math.max(A.f, B.f);
  if (dt > 0.02 && A.y < B.y + B.h && B.y < A.y + A.h) { bad++; console.log('OVERLAP', A.n, A.f.toFixed(2), A.t.toFixed(2), '|', B.n, B.f.toFixed(2), B.t.toFixed(2), 'dt', dt.toFixed(2)); } }
all.forEach(q => { if (q.t - q.f < 1.0) { bad++; console.log('КОРОТКО', q.n, q.f.toFixed(1), (q.t - q.f).toFixed(2)); } if (q.y + q.h > 1320) { bad++; console.log('НИЗКО', q.n, q.y + q.h); } });
[...MARKERS.map(m => ({n: 'marker ' + m.label, from: m.from, to: m.to})), ...CHIPS.map(m => ({n: 'chip ' + m.n, from: m.from, to: m.to})), ...RULERS.map(m => ({n: 'ruler', from: m.from, to: m.to})), ...PATHS.map((m, i) => ({n: 'path ' + i, from: m.from, to: m.to}))].forEach(m => { if (m.to - m.from < 0.8) { bad++; console.log('КОРОТКО', m.n, m.from.toFixed(1), m.to.toFixed(1)); } });
const iv = all.map(q => [q.f, q.t]).sort((a, b) => a[0] - b[0]); let e = 0; iv.forEach(([f, t]) => { if (f - e > 1.5) console.log('пусто', e.toFixed(1), '→', f.toFixed(1)); e = Math.max(e, t); });
console.log('issues:', bad, 'DUR', DUR);
