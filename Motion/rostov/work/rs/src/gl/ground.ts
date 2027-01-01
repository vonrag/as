// Рисование на плоскости земли в 2D-холст: маски (занятая территория, свечение фронта, реки) и «наклейки» (стрелки, рельсы, кольца)
import {toG, View} from './view';
import {CX, CY} from '../theme';

export type P2 = [number, number];
export const parseD = (d: string): P2[][] => d.split('M').filter(Boolean).map(r => r.replace(/Z/g, '').split('L').map(q => { const [x, y] = q.split(','); return [+x, +y] as P2; }).filter(q => !isNaN(q[1])));
export const bbOf = (r: P2[]) => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const p of r) { if (p[0] < a) a = p[0]; if (p[0] > c) c = p[0]; if (p[1] < b) b = p[1]; if (p[1] > d) d = p[1]; } return [a, b, c, d]; };
export const hitBB = (b: number[], v: View) => b[2] >= v.bb[0] && b[0] <= v.bb[2] && b[3] >= v.bb[1] && b[1] <= v.bb[3];
const NEAR = 0.24;
export class Ground {
  kx: number; ky: number; ym: number;
  constructor(public c: CanvasRenderingContext2D, public v: View, public w: number, public h: number) { this.kx = w / (v.x1 - v.x0); this.ky = h / (v.y1 - v.y0); this.ym = (NEAR - 1) * v.P / v.st; }
  scr(X: number, Y: number): [number, number, number] { const v = this.v, f = v.P / (Y * v.st + v.P); return [(CX + f * X - v.x0) * this.kx, (CY - f * Y * v.ct - v.y0) * this.ky, f]; }
  // многоугольник с отсечением по ближней плоскости
  poly(rings: P2[][], fill: string) {
    const {c, ym} = this; c.beginPath();
    for (const r of rings) { const G = r.map(p => toG(this.v, p[0], p[1])); let first = true; const n = G.length;
      for (let i = 0; i < n; i++) { const a = G[i], b = G[(i + 1) % n], ia = a[1] > ym, ib = b[1] > ym; const put = (X: number, Y: number) => { const q = this.scr(X, Y); if (first) { c.moveTo(q[0], q[1]); first = false; } else c.lineTo(q[0], q[1]); };
        if (ia) put(a[0], a[1]); if (ia !== ib) { const u = (ym - a[1]) / (b[1] - a[1]); put(a[0] + (b[0] - a[0]) * u, ym + 0.01); } }
      c.closePath(); }
    c.fillStyle = fill; c.fill('evenodd');
  }
  clip(pts: P2[]): P2[][] { const {ym} = this, out: P2[][] = []; let cur: P2[] = []; for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], ia = a[1] > ym, ib = b[1] > ym; if (!ia && !ib) { if (cur.length > 1) out.push(cur); cur = []; continue; } const u = (ym + 0.01 - a[1]) / (b[1] - a[1] || 1), m: P2 = [a[0] + (b[0] - a[0]) * u, ym + 0.01]; if (!cur.length) cur.push(ia ? a : m); cur.push(ib ? b : m); if (!ib) { out.push(cur); cur = []; } } if (cur.length > 1) out.push(cur); return out; }
  // линия: толщина в px у центра кадра, вдаль тоньше (не тоньше min)
  line(pts: P2[], widths: [number, string][], min = 0, real = 0) {
    const {c} = this; c.lineJoin = 'round'; c.lineCap = 'round';
    const segs = this.clip(pts.map(p => toG(this.v, p[0], p[1]))).map(q => q.map(p => this.scr(p[0], p[1])));
    for (const [w, col] of widths) { c.strokeStyle = col; for (const q of segs) { let i = 0; while (i < q.length - 1) { const lv = Math.round(Math.log(q[i][2]) * 26); c.beginPath(); c.moveTo(q[i][0], q[i][1]); let any = false; do { i++; c.lineTo(q[i][0], q[i][1]); any = any || (q[i][0] > -200 && q[i][0] < this.w + 200 && q[i][1] < this.h + 200); } while (i < q.length - 1 && Math.round(Math.log(q[i][2]) * 26) === lv); if (!any && i > 1) continue; c.lineWidth = Math.max(Math.max(w, real) * Math.exp(lv / 26), min) * this.kx; c.stroke(); } } }
  }
  // лента: лежит на земле в перспективе; a…b — участок по длине (px), dash — пунктир
  ribbon(pts: P2[], w: number, col: string, dash?: [number, number], a = 0, b = 1e9, w0 = w) {
    const {c} = this, G = pts.map(p => toG(this.v, p[0], p[1])), L = [0]; for (let i = 1; i < G.length; i++) L.push(L[i - 1] + Math.hypot(G[i][0] - G[i - 1][0], G[i][1] - G[i - 1][1])); const tot = Math.min(b, L[L.length - 1]); if (tot <= a) return; c.fillStyle = col; c.beginPath();
    const at = (l: number): [number, number, number] => { let i = 0; while (i < L.length - 2 && L[i + 1] < l) i++; const d = L[i + 1] - L[i] || 1, u = (l - L[i]) / d; return [G[i][0] + (G[i + 1][0] - G[i][0]) * u, G[i][1] + (G[i + 1][1] - G[i][1]) * u, i]; };
    const one = (l0: number, l1: number) => { const st = [l0]; for (const l of L) if (l > l0 + 0.5 && l < l1 - 0.5) st.push(l); st.push(l1); const P: P2[] = [], Q: P2[] = []; st.forEach((l, j) => { const p = at(l), e = Math.min(8, (l1 - l0) / 4), p0 = at(Math.max(l0, l - e)), p1 = at(Math.min(l1, l + e)), dx = p1[0] - p0[0], dy = p1[1] - p0[1], n = Math.hypot(dx, dy) || 1, hw = (w0 + (w - w0) * Math.min(1, l / (tot || 1))) / 2; void j; if (p[1] < this.ym) return; P.push([p[0] - dy / n * hw, p[1] + dx / n * hw]); Q.push([p[0] + dy / n * hw, p[1] - dx / n * hw]); }); if (P.length < 2) return; const all = [...P, ...Q.reverse()].map(p => this.scr(p[0], Math.max(this.ym, p[1]))); all.forEach((q, j) => j ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.closePath(); };
    if (!dash) one(a, tot); else for (let l = a; l < tot; l += dash[0] + dash[1]) one(l, Math.min(tot, l + dash[0]));
    c.fill('nonzero');
  }
  // фигура вокруг точки: локальные координаты (вправо, вперёд) в px, поворот по курсу на карте
  shape(x: number, y: number, ang: number, pts: P2[], col: string) { const {c, v} = this, g = toG(v, x, y), d = toG(v, x + Math.cos(ang) / v.s, y + Math.sin(ang) / v.s), a = Math.atan2(d[1] - g[1], d[0] - g[0]), ca = Math.cos(a), sa = Math.sin(a); if (g[1] < this.ym + 60) return; c.beginPath(); pts.forEach((p, i) => { const q = this.scr(g[0] + p[0] * ca - p[1] * sa, g[1] + p[0] * sa + p[1] * ca); if (i) c.lineTo(q[0], q[1]); else c.moveTo(q[0], q[1]); }); c.closePath(); c.fillStyle = col; c.fill(); }
  disc(x: number, y: number, r: number, col: string) { this.shape(x, y, 0, Array.from({length: 24}, (_, i): P2 => [r * Math.cos(i * Math.PI / 12), r * Math.sin(i * Math.PI / 12)]), col); }
}
