import {CALLS, PLATES, MARKERS, CHIPS, RULERS, PATHS, CH, CHD, DIARY_ON, FIN_T, boxOf, plateBox} from '../src/data';
type R = [number, number, number, number];
const hit = (a: R, b: R) => a[0] < b[0] + b[2] && b[0] < a[0] + a[2] && a[1] < b[1] + b[3] && b[1] < a[1] + a[3];
type It = {n: string; f: number; t: number; r: R};
const it: It[] = [
  ...CALLS.map((c, i) => ({n: `${c.k}:${(c as any).text ?? (c as any).b ?? (c as any).name ?? (c as any).label ?? ''}`, f: c.from, t: c.to, r: boxOf(c)})),
  ...PLATES.map(p => ({n: 'plate:' + p.img, f: p.from, t: p.to, r: plateBox(p)})),
  ...CH.map(c => ({n: 'chapter:' + c.n, f: c.t, t: c.t + CHD, r: [80, 300, 820, 400] as R})),
  {n: 'diary', f: DIARY_ON[0], t: DIARY_ON[1], r: [90, 240, 1740, 420]}, {n: 'finale', f: FIN_T, t: 9999, r: [80, 178, 860, 640]},
];
let bad = 0;
for (let a = 0; a < it.length; a++) for (let b = a + 1; b < it.length; b++) {
  const A = it[a], B = it[b], dt = Math.min(A.t, B.t) - Math.max(A.f, B.f);
  if (dt > 0.05 && hit(A.r, B.r)) { bad++; console.log('OVERLAP', A.n, A.f.toFixed(1), A.t.toFixed(1), '|', B.n, B.f.toFixed(1), B.t.toFixed(1), 'dt', dt.toFixed(2)); }
}
it.forEach(q => { if (q.r[1] + q.r[3] > 892 && q.n !== 'diary') { bad++; console.log('НИЗКО', q.n, q.f.toFixed(1), q.r[1] + q.r[3]); } if (q.t - q.f < 1.0) { bad++; console.log('КОРОТКО', q.n, q.f.toFixed(1), (q.t - q.f).toFixed(2)); } });
[...MARKERS.map(m => ({n: 'marker ' + m.label, ...m})), ...CHIPS.map(m => ({...m, n: 'chip ' + m.n})), ...RULERS.map(m => ({n: 'ruler ' + m.label, ...m})), ...PATHS.map((m, i) => ({n: 'path ' + i, ...m}))].forEach(m => { if (m.to - m.from < 0.8) { bad++; console.log('КОРОТКО', m.n, m.from.toFixed(1), m.to.toFixed(1)); } });
// пустые места: левая колонка без виджета дольше 3,5 с
const iv = it.map(q => [q.f, q.t]).sort((a, b) => a[0] - b[0]); let e = 0; iv.forEach(([f, t]) => { if (f - e > 3.0) console.log('пусто', e.toFixed(1), '→', f.toFixed(1)); e = Math.max(e, t); });
console.log('issues:', bad);
