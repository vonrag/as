import {CALLS, PLATES, MARKERS} from '../src/data';
const H = (c: any) => c.k === 'counter' ? 260 : c.k === 'stamp' ? 180 : 170; // примерная высота
const items = CALLS.map((c, i) => ({i, c, y0: (c as any).y ?? (c.k === 'card' ? 560 : c.k === 'stamp' ? 640 : 560), h: H(c)}));
let bad = 0;
for (let a = 0; a < items.length; a++) for (let b = a + 1; b < items.length; b++) {
  const A = items[a], B = items[b];
  const to = Math.min(A.c.to, B.c.to), fr = Math.max(A.c.from, B.c.from);
  if (to - fr > 0.05 && A.y0 < B.y0 + B.h && B.y0 < A.y0 + A.h) { bad++; console.log('OVERLAP', (A.c as any).text, A.c.from, A.c.to, 'y', A.y0, '|', (B.c as any).text, B.c.from, B.c.to, 'y', B.y0, 'dt', (to - fr).toFixed(2)); }
}
// плашка 440..915 (уменьшена): коллауты, пересекающиеся с плашкой по времени и вертикали
PLATES.forEach(p => items.forEach(it => {
  const to = Math.min(p.to, it.c.to), fr = Math.max(p.from, it.c.from);
  if (to - fr > 0.05 && it.y0 < 915 && it.y0 + it.h > 440) { bad++; console.log('PLATE-OVERLAP', p.img, p.from, p.to, '|', (it.c as any).text, it.c.from, it.c.to, 'y', it.y0); }
}));
console.log('issues:', bad);
