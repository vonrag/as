import {camAt} from '../src/MapLayer';
const fps = 30; let prev: any = null; const rows: any[] = [];
for (let f = 0; f < 154 * fps; f++) {
  const t = f / fps; const c = camAt(t);
  if (prev) rows.push({t, dz: Math.abs(Math.log(c.z / prev.z)) * fps, pan: Math.hypot(c.cx - prev.cx, c.cy - prev.cy) * 1.108 * c.z * fps});
  prev = c;
}
const top = [...rows].sort((a, b) => b.dz - a.dz).slice(0, 8).map(r => `${r.t.toFixed(1)}s dz=${r.dz.toFixed(2)}`);
const topPan = [...rows].sort((a, b) => b.pan - a.pan).slice(0, 8).map(r => `${r.t.toFixed(1)}s pan=${r.pan.toFixed(0)}px/s`);
console.log('zoom rate (ln/s) max:', top.join(' | ')); console.log('pan:', topPan.join(' | '));
const big = rows.filter(r => r.dz > 0.3).length; console.log('frames with dz>0.3:', big, 'of', rows.length);
