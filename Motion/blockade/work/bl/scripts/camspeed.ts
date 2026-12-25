import {DUR} from '../src/theme';
import {camAt} from '../src/MapLayer';
const dt = 1 / 30;
const out: string[] = [];
let prev = camAt(0);
let worst = {pan: 0, t: 0}, worstZ = {z: 0, t: 0};
for (let f = 1; f < Math.ceil(DUR*30); f++) {
  const t = f * dt, c = camAt(t);
  const sc = 1.92 * c.z;
  const pan = Math.hypot(c.cx - prev.cx, c.cy - prev.cy) * sc / dt;
  const zr = Math.abs(Math.log(c.z / prev.z)) / dt;
  if (pan > worst.pan) worst = {pan, t};
  if (zr > worstZ.z) worstZ = {z: zr, t};
  if (f % 15 === 0 && (pan > 1150 || zr > 1.35)) out.push(`${t.toFixed(1)}s pan ${pan.toFixed(0)} px/s  zoom ${zr.toFixed(2)} ln/s  z=${c.z.toFixed(2)}`);
  prev = c;
}
console.log(out.join('\n'));
console.log('max pan', worst.pan.toFixed(0), 'px/s at', worst.t.toFixed(1), '| max zoom rate', worstZ.z.toFixed(2), 'ln/s at', worstZ.t.toFixed(1));
