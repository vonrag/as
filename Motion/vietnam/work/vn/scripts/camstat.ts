import {camAt} from '../src/MapLayer';
import {oldT, oldTSmooth} from '../src/warp';
const fps = 30;
function run(label: string, map: (t: number) => number) {
  const P: any[] = [];
  for (let f = 0; f < 154 * fps; f++) { const c = camAt(map(f / fps)); const s = 1.108 * c.z; P.push({x: c.cx * s, y: c.cy * s, lz: Math.log(c.z)}); }
  let maxDz = 0, maxPan = 0, jerk = 0, n = 0, maxJ = 0;
  for (let i = 2; i < P.length; i++) {
    const v1 = [P[i].x - P[i - 1].x, P[i].y - P[i - 1].y], v0 = [P[i - 1].x - P[i - 2].x, P[i - 1].y - P[i - 2].y];
    const j = Math.hypot(v1[0] - v0[0], v1[1] - v0[1]) * fps * fps; // px/s²
    const dz = Math.abs(P[i].lz - P[i - 1].lz) * fps;
    maxDz = Math.max(maxDz, dz); {const pv = Math.hypot(v1[0], v1[1]) * fps; if (pv > maxPan) { maxPan = pv; (globalThis as any).tp = i / fps; }} maxJ = Math.max(maxJ, j); jerk += j; n++;
  }
  console.log(label, 'maxZoomRate', maxDz.toFixed(3), 'maxPan px/s', maxPan.toFixed(0), 'meanAccel', (jerk / n).toFixed(1), 'maxAccel', maxJ.toFixed(0), 'panAt', ((globalThis as any).tp || 0).toFixed(1));
}
run('exact warp  ', oldT); run('smooth warp ', oldTSmooth);
