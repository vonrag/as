import {oldT, oldTSmooth} from './warp';
import React, {createContext, useEffect, useState} from 'react';
import {interpolate, Easing, useCurrentFrame, useVideoConfig, staticFile, delayRender, continueRender} from 'remotion';
import {
  project, ptsD, MAP_W, MAP_H, LAND_D, NEUTRAL_D, LAKES, RIVERS, RIVER_PTS, BOX_OV, BOX_LAD, BOX_NV, ENEMY_PH, FIN_HELD, KM_PER_UNIT, PYAT_LAND, PYAT_CLIP, PYAT_EDGE, PYAT_C, ICE_CROSS, GUNS_W, GUNS_E, RAIL_NEW, RAIL_TO_LEN, BRIDGE, CITY, LAT_TIP, LAT_S, X_W0, X_E0,
} from './geo';
import type {LL} from './geo';
import type {BB} from './geo';
import {CAM, plateShift, PATHS, RINGS, POLYS, MARKERS, FRONT_TL, LABELS, FIN_T, PYAT_TL, ICE_TL, FIRE_TL, BOAT_TL, TRACER_TL, WEDGE_TL, HATCH_TL, GUNS_TL, RAIL_TL, TRAIN_TL, RULERS, T_MEET, T_DZOT, T_TRENCH, T_MINE, T_BRIDGE, gapAt, xWAt, xEAt} from './data';
import {C, W, FONT} from './theme';

const BASE = W / MAP_W;
export const S_BASE = BASE; // карта по ширине кадра
export const Cam = createContext({s: BASE});
const ease = Easing.bezier(0.45, 0, 0.15, 1);
const CY = 940; // экранная y центра камеры

function camRaw(t: number) {
  let i = 0;
  while (i < CAM.length - 1 && CAM[i + 1].t <= t) i++;
  const a = CAM[i], b = CAM[Math.min(i + 1, CAM.length - 1)];
  const u = b.t === a.t ? 0 : Math.min(1, Math.max(0, (t - a.t) / (b.t - a.t)));
  const pz = u * u * u * (u * (u * 6 - 15) + 10); // smootherstep: нулевая скорость и ускорение на концах
  const z = a.z * Math.pow(b.z / a.z, pz);
  // центр движется «в экранных координатах»: при приближении плавно «въезжает» в цель, а не скачет
  const q = Math.abs(1 / b.z - 1 / a.z) < 1e-9 ? pz : (1 / z - 1 / a.z) / (1 / b.z - 1 / a.z);
  const pa = project(a.at[0], a.at[1]), pb = project(b.at[0], b.at[1]);
  return {cx: pa[0] + (pb[0] - pa[0]) * q, cy: pa[1] + (pb[1] - pa[1]) * q, lz: Math.log(z)};
}
// сглаживание камеры: треугольное окно по (cx, cy, ln z)
export function camAt(t: number) {
  const R = 0.5, N = 8;
  let sw = 0, ax = 0, ay = 0, lz = 0;
  for (let k = -N; k <= N; k++) {
    const w = 1 - Math.abs(k) / (N + 1), c = camRaw(Math.max(0, t + (k / N) * R));
    const sc = BASE * Math.exp(c.lz);
    const clamp = (v: number, lo: number, hi: number) => (lo > hi ? (lo + hi) / 2 : Math.min(hi, Math.max(lo, v)));
    // фото-плашка: карта уезжает вниз; на общих планах (z<2.2) сдвиг отключается плавно — без упора в границы карты
    const cyShift = c.cy - plateShift(Math.max(0, t + (k / N) * R)) * sstep(Math.exp(c.lz), 2.2, 5.5) / sc;
    sw += w; ax += clamp(c.cx, W / 2 / sc, MAP_W - W / 2 / sc) * w; ay += clamp(cyShift, 945 / sc, MAP_H - 1000 / sc) * w; lz += c.lz * w;
  }
  return {cx: ax / sw, cy: ay / sw, z: Math.exp(lz / sw), tilt: 0, ext: 0};
}
function pointAt(pts: [number, number][], p: number): {d: string; x: number; y: number; ang: number} {
  const P = pts.map(q => project(q[0], q[1]));
  const L = P.slice(1).map((q, i) => Math.hypot(q[0] - P[i][0], q[1] - P[i][1]));
  const tot = L.reduce((a, c) => a + c, 0);
  let want = tot * p, d = `M${P[0][0]},${P[0][1]}`, x = P[0][0], y = P[0][1], ang = 0;
  for (let i = 0; i < L.length; i++) {
    const f = Math.min(1, want / L[i]);
    x = P[i][0] + (P[i + 1][0] - P[i][0]) * f; y = P[i][1] + (P[i + 1][1] - P[i][1]) * f;
    ang = Math.atan2(P[i + 1][1] - P[i][1], P[i + 1][0] - P[i][0]);
    d += ` L${x},${y}`;
    want -= L[i]; if (want <= 0) break;
  }
  return {d, x, y, ang};
}

// ── фронт: FRONT_TL — пары (время, номер фазы); между соседними точками фазы плавно перетекают одна в другую ──
function enemyAt(t: number): [number, number][] {
  let i = 0;
  while (i < FRONT_TL.length - 1 && FRONT_TL[i + 1].t <= t) i++;
  const a = FRONT_TL[i], b = FRONT_TL[Math.min(i + 1, FRONT_TL.length - 1)];
  const u0 = b.t === a.t ? 0 : Math.min(1, Math.max(0, (t - a.t) / (b.t - a.t))), u = u0 * u0 * (3 - 2 * u0);
  const A = ENEMY_PH[a.f], B = ENEMY_PH[b.f];
  return A.map((p, k): [number, number] => [p[0] + (B[k][0] - p[0]) * u, p[1] + (B[k][1] - p[1]) * u]);
}
const f2 = (v: number) => (Math.round(v * 100) / 100).toString();
const sstep = (z: number, a: number, b: number) => { const u = Math.min(1, Math.max(0, (z - a) / (b - a))); return u * u * (3 - 2 * u); };
const hex = (c: string) => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
const lerpHex = (a: string, b: string, u: number) => { const A = hex(a), B = hex(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * u)).join(',')})`; };
const EDGE = '#05080F';
const polyD = (P: [number, number][]) => 'M' + P.map(p => f2(p[0]) + ',' + f2(p[1])).join('L') + 'Z';
const FIN_D = ptsD(FIN_HELD);
const PYL_D = ptsD(PYAT_LAND), PYC_D = ptsD(PYAT_CLIP), PYE_D = ptsD(PYAT_EDGE, false);
// ── эффекты «Невского пятачка»: значения по временным точкам, взрывы, лодки, трассеры, воронки ──
const tlAt = (tl: {t: number; f: number}[], t: number) => {
  let i = 0;
  while (i < tl.length - 1 && tl[i + 1].t <= t) i++;
  const a = tl[i], b = tl[Math.min(i + 1, tl.length - 1)];
  const u0 = b.t === a.t ? 0 : Math.min(1, Math.max(0, (t - a.t) / (b.t - a.t)));
  return a.f + (b.f - a.f) * (u0 * u0 * (3 - 2 * u0));
};
const linAt = (tl: {t: number; f: number}[], t: number) => {
  let i = 0;
  while (i < tl.length - 1 && tl[i + 1].t <= t) i++;
  const a = tl[i], b = tl[Math.min(i + 1, tl.length - 1)];
  return b.t === a.t ? a.f : a.f + (b.f - a.f) * Math.min(1, Math.max(0, (t - a.t) / (b.t - a.t)));
};
const hash = (i: number, k: number) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
const PYP = PYAT_LAND.map(p => project(p[0], p[1]));
const inPoly = (x: number, y: number, P: [number, number][]) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { if ((P[i][1] > y) !== (P[j][1] > y) && x < (P[j][0] - P[i][0]) * (y - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; } return c; };
const PBB = [Math.min(...PYP.map(p => p[0])), Math.min(...PYP.map(p => p[1])), Math.max(...PYP.map(p => p[0])), Math.max(...PYP.map(p => p[1]))];
const randIn = (k: number): [number, number] => {
  for (let j = 0; j < 40; j++) { const x = PBB[0] + hash(k, j * 2 + 1) * (PBB[2] - PBB[0]), y = PBB[1] + hash(k, j * 2 + 2) * (PBB[3] - PBB[1]); if (inPoly(x, y, PYP)) return [x, y]; }
  return project(PYAT_C[0], PYAT_C[1]);
};
// взрывы: заранее рассчитанный список (время, место, сила)
type Ev = {t: number; x: number; y: number; k: number; water: boolean};
// куда ложатся снаряды: до встречи — между клиньями в «горле», потом — по коридору
const shotAt = (t: number, id: number): [number, number] => {
  const u = hash(id, 1), v = hash(id, 2);
  if (t < T_MEET + 0.5) { const a = xWAt(t) + 0.006, b = Math.max(a + 0.01, xEAt(t) - 0.006); return project(a + (b - a) * u, 59.872 + v * 0.062); }
  return project(31.0 + u * 0.25, 59.874 + v * 0.06);
};
const EVS: Ev[] = (() => {
  const out: Ev[] = []; let n = 0;
  for (let t = 0; t < 130; t += 1 / 60) {
    const r = linAt(FIRE_TL, t); if (r <= 0) continue;
    if (hash(n++, 7) < r / 60) { const id = out.length; const [x, y] = shotAt(t, id + 1000); out.push({t, x, y, k: 0.7 + hash(id, 4) * 0.6, water: false}); }
  }
  return out;
})();
// воронки: копятся, пока держится пятачок
const CRAT = Array.from({length: 420}, (_, i) => { const [x, y] = randIn(i + 5000); return {x, y, r: 0.012 + hash(i, 11) * 0.03, i}; });
const EVT_LAND = EVS.filter(e => !e.water);
const cratersBy = (t: number) => { let n = 0; for (const e of EVT_LAND) { if (e.t > t) break; n++; } return Math.min(CRAT.length, Math.floor(n * 0.45)); };
const Explosions: React.FC<{t: number; s: number}> = ({t, s}) => {
  const R = Math.min(80, Math.max(24, 0.5 * s)) / s;
  return (<g>{EVS.filter(e => t >= e.t && t < e.t + 1.2).map((e, i) => {
    const a = t - e.t, r = R * e.k;
    const fl = Math.max(0, 1 - a / 0.14), fb = Math.max(0, 1 - a / 0.5), sh = Math.max(0, 1 - a / 0.55), sm = Math.max(0, 1 - a / 1.2);
    return (<g key={i}>
      <circle cx={e.x} cy={e.y - r * 0.2 * a} r={r * (0.9 + a * 0.9)} fill={e.water ? '#DDEBF7' : '#3A3330'} opacity={0.45 * sm} />
      <circle cx={e.x} cy={e.y} r={r * (0.5 + 1.9 * (1 - sh))} fill="none" stroke={e.water ? '#FFFFFF' : '#FFD9A0'} strokeWidth={r * 0.12} opacity={0.8 * sh} />
      {!e.water && <circle cx={e.x} cy={e.y} r={r * (0.35 + 0.65 * (1 - fb))} fill="#FF7A1A" opacity={0.95 * fb} />}
      <circle cx={e.x} cy={e.y} r={r * 0.55 * (0.6 + 0.4 * fl)} fill="#FFF4C2" opacity={fl} />
    </g>);
  })}</g>);
};
export const shakeAt = (t: number) => {
  let dx = 0, dy = 0;
  for (const e of EVS) { if (e.t > t) break; const a = t - e.t; if (a < 0.35) { const k = (1 - a / 0.35) * e.k; dx += Math.sin(e.t * 91 + a * 60) * 6 * k; dy += Math.cos(e.t * 53 + a * 70) * 6 * k; } }
  const m = Math.hypot(dx, dy); if (m > 9) { dx *= 9 / m; dy *= 9 / m; }
  return [dx, dy];
};
const Boats: React.FC<{t: number; s: number; ice: number}> = ({t, s, ice}) => {
  const n = tlAt(BOAT_TL, t); if (n < 0.05) return null;
  const px = Math.min(1.8, Math.max(0.6, s / 80));
  const out: React.ReactNode[] = [];
  for (let i = 0; i < 6; i++) {
    const vis = Math.min(1, Math.max(0, n - i)); if (vis <= 0) continue;
    const c = ICE_CROSS[i % ICE_CROSS.length], a = project(c[0][0], c[0][1]), b = project(c[1][0], c[1][1]);
    const off = ((i * 0.37) % 1 - 0.5) * 0.18;
    const P = ice > 0.5 ? 6.5 + (i % 3) : 3.4 + (i % 3) * 0.5, cyc = Math.floor((t + i * 1.3) / P), u = ((t + i * 1.3) / P) % 1;
    const hit = hash(i, cyc) < 0.32, hu = 0.45 + hash(i, cyc + 50) * 0.25;
    const x = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u + off;
    const ang = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI;
    const fade = Math.min(1, u / 0.08, (1 - u) / 0.08) * vis;
    if (ice > 0.5) {
      for (let k = 0; k < 4; k++) { const uk = u - k * 0.035; if (uk < 0) continue; const xk = a[0] + (b[0] - a[0]) * uk, yk = a[1] + (b[1] - a[1]) * uk + off + Math.sin(k * 2.1) * 0.004;
        out.push(<circle key={`p${i}_${k}`} cx={xk} cy={yk} r={2.6 * px / s} fill="#10151F" opacity={fade} />); }
      continue;
    }
    if (hit && u > hu) {
      const a2 = (u - hu) * P; if (a2 < 0.8) out.push(<g key={'h' + i} opacity={vis * (1 - a2 / 0.8)}><circle cx={x} cy={y} r={(6 + a2 * 40) * px / s} fill="none" stroke="#FFFFFF" strokeWidth={2.4 / s} /><circle cx={x} cy={y} r={(10 - a2 * 8) * px / s} fill="#E8F2FF" /></g>);
      continue;
    }
    out.push(<g key={'b' + i} transform={`translate(${x},${y}) rotate(${ang}) scale(${px / s})`} opacity={fade}>
      <path d="M-26,-7 L-46,-13 M-26,7 L-46,13" stroke="#DDEBFA" strokeWidth={2} opacity={0.75} />
      <path d="M-12,-5 L10,-5 L15,0 L10,5 L-12,5 Z" fill="#1A1E26" stroke="#E9EEF5" strokeWidth={1.6} />
      <circle cx={-3} cy={0} r={2.2} fill="#9FB3CC" /><circle cx={4} cy={0} r={2.2} fill="#9FB3CC" />
    </g>);
  }
  return <g>{out}</g>;
};
const TRSRC = project(31.07, 59.832);
const Tracers: React.FC<{t: number; s: number}> = ({t, s}) => {
  const k = tlAt(TRACER_TL, t); if (k < 0.05) return null;
  return (<g opacity={k}>{Array.from({length: 12}).map((_, i) => {
    const P = 0.7 + hash(i, 1) * 0.5, cyc = Math.floor((t + i * 0.23) / P), u = ((t + i * 0.23) / P) % 1;
    if (u > 0.6) return null;
    const [tx, ty] = project(31.0 + hash(cyc * 13 + i, 21) * 0.25, 59.874 + hash(cyc * 7 + i, 22) * 0.05);
    const sx = TRSRC[0] + (hash(i, cyc) - 0.5) * 12, sy = TRSRC[1] + (hash(i, cyc + 3) - 0.5) * 3;
    const v = u / 0.6, L = 60 / s, dx = tx - sx, dy = ty - sy, d = Math.hypot(dx, dy);
    const x1 = sx + dx * v, y1 = sy + dy * v, x0 = x1 - dx / d * L, y0 = y1 - dy / d * L;
    return (<g key={i}><line x1={x0} y1={y0} x2={x1} y2={y1} stroke="#FF9A3C" strokeWidth={6 / s} opacity={0.35} strokeLinecap="round" />
      <line x1={x0} y1={y0} x2={x1} y2={y1} stroke="#FFE6A8" strokeWidth={2.4 / s} strokeLinecap="round" /></g>);
  })}</g>);
};

const Flame: React.FC<{x: number; y: number; k: number; t: number; s: number; r?: number}> = ({x, y, k, t, s, r = 1}) => {
  const fl = 0.75 + 0.25 * Math.sin(t * 11 + k * 2.1);
  const ox = ((k % 3) - 1) * 9 * r / s, oy = (((k + 1) % 3) - 1) * 9 * r / s - (4 + 5 * Math.abs(Math.sin(t * 4 + k))) * r / s;
  return (<g transform={`translate(${x + ox},${y + oy})`}>
    <circle r={22 * fl * r / s} fill="#FF6A1A" opacity={0.28} />
    <circle r={11 * fl * r / s} fill="#FF6A1A" opacity={0.9} />
    <circle r={5 * fl * r / s} fill="#FFE08A" />
  </g>);
};

// растры рельефа грузятся до первого кадра (SVG <image> сам Remotion не ждёт)
// ── «Искра»: клинья, укрепления, пушки, железная дорога ──
const lerpLL = (a: LL, b: LL, u: number): [number, number] => { const P = project(a[0], a[1]), Q = project(b[0], b[1]); return [P[0] + (Q[0] - P[0]) * u, P[1] + (Q[1] - P[1]) * u]; };
const wedgeW = (x: number) => ptsD([[30.94, LAT_S], [x - 0.016, LAT_S], [x, LAT_TIP], [x - 0.012, 59.94], [x - 0.02, 60.01], [30.94, 60.01]]);
const wedgeE = (x: number) => ptsD([[31.45, LAT_S], [x + 0.016, LAT_S], [x, LAT_TIP], [x + 0.012, 59.94], [x + 0.02, 60.01], [31.45, 60.01]]);
const BOTTLE_D = ptsD([[30.96, LAT_S], [31.27, LAT_S], [31.27, 60.01], [30.96, 60.01]]);
const FORTS = Array.from({length: 16}, (_, i) => ({k: i % 3, ll: [31.0 + hash(i, 31) * 0.24, 59.876 + hash(i, 32) * 0.058] as LL, i}));
const FORT_T = [T_DZOT, T_TRENCH, T_MINE];
const Forts: React.FC<{t: number; s: number}> = ({t, s}) => {
  if (t < T_DZOT - 0.1 || t > T_MEET + 1) return null;
  const xw = xWAt(t), xe = xEAt(t);
  return (<g>{FORTS.map(f => {
    const a0 = Math.min(1, Math.max(0, (t - FORT_T[f.k] - f.i * 0.03) / 0.3));
    const gone = Math.min(1, Math.max(0, (xw - f.ll[0]) / 0.008, (f.ll[0] - xe) / 0.008));
    const a = a0 * (1 - gone); if (a <= 0.01) return null;
    const [x, y] = project(f.ll[0], f.ll[1]); const k = 1 / s;
    return (<g key={f.i} transform={`translate(${x},${y}) scale(${k})`} opacity={a}>
      {f.k === 0 && <g><rect x={-11} y={-9} width={22} height={18} rx={3} fill="#1A1E26" stroke="#E9EEF5" strokeWidth={2.4} /><rect x={-7} y={-2} width={14} height={4} fill="#FF9A3C" /></g>}
      {f.k === 1 && <path d="M-18,0 L-10,-7 L-2,5 L6,-7 L14,5 L20,-2" fill="none" stroke="#0B0F17" strokeWidth={7} strokeLinejoin="round" strokeLinecap="round" />}
      {f.k === 1 && <path d="M-18,0 L-10,-7 L-2,5 L6,-7 L14,5 L20,-2" fill="none" stroke="#E9EEF5" strokeWidth={3} strokeLinejoin="round" strokeLinecap="round" />}
      {f.k === 2 && <g><circle r={8} fill="#1A1E26" stroke="#FF5A4D" strokeWidth={2.4} /><path d="M-4,-4 L4,4 M4,-4 L-4,4" stroke="#FF5A4D" strokeWidth={2.4} /></g>}
    </g>);
  })}</g>);
};
const Guns: React.FC<{t: number; s: number}> = ({t, s}) => {
  const a = tlAt(GUNS_TL, t); if (a < 0.02) return null;
  const all = [...GUNS_W.map(g => ({g, dir: 1})), ...GUNS_E.map(g => ({g, dir: -1}))];
  return (<g opacity={a}>{all.map(({g, dir}, i) => {
    const [x, y] = project(g[0], g[1]); const cyc = Math.floor(t * 3 + i * 0.37), fr = (t * 3 + i * 0.37) % 1;
    const fire = hash(i, cyc) < 0.55 && fr < 0.35, fl = fire ? 1 - fr / 0.35 : 0;
    return (<g key={i} transform={`translate(${x},${y}) scale(${dir / s},${1 / s})`}>
      <path d="M-4,-2 L26,-8" stroke="#0B0F17" strokeWidth={7} strokeLinecap="round" /><path d="M-4,-2 L26,-8" stroke="#D9DEE7" strokeWidth={3.4} strokeLinecap="round" />
      <rect x={-14} y={-6} width={20} height={12} rx={3} fill="#1A1E26" stroke="#D9DEE7" strokeWidth={2.2} />
      <circle cx={-10} cy={7} r={4} fill="#1A1E26" stroke="#D9DEE7" strokeWidth={1.8} /><circle cx={2} cy={7} r={4} fill="#1A1E26" stroke="#D9DEE7" strokeWidth={1.8} />
      {fl > 0 && <g><circle cx={32} cy={-9} r={14 * fl + 4} fill="#FF7A1A" opacity={0.55 * fl} /><circle cx={32} cy={-9} r={7 * fl + 2} fill="#FFF4C2" opacity={fl} /></g>}
    </g>);
  })}</g>);
};
const partPath = (pts: LL[], p: number) => { if (p <= 0) return ''; return pointAtD(pts, p); };
function pointAtD(pts: LL[], p: number) { return pointAt(pts as [number, number][], Math.min(1, p)).d; }
const Rail: React.FC<{t: number; s: number}> = ({t, s}) => {
  const pr = tlAt(RAIL_TL, t); if (pr <= 0.001) return null;
  const d = partPath(RAIL_NEW, pr), q = pointAt(RAIL_NEW as [number, number][], Math.min(1, pr));
  const tr = tlAt(TRAIN_TL, t);
  const bridgeA = Math.min(1, Math.max(0, (t - T_BRIDGE) / 0.6));
  const full = [...RAIL_NEW, ...RAIL_TO_LEN.slice(1)];
  const lenD = tr > 0 ? ptsD(RAIL_TO_LEN, false) : '';
  const tp = tr > 0 && tr < 1 ? pointAt(full as [number, number][], tr) : null;
  const w = (v: number) => v / s;
  return (<g fill="none" strokeLinecap="butt" strokeLinejoin="round">
    {lenD && <g opacity={Math.min(1, tr * 5)}><path d={lenD} stroke="#0B0F17" strokeWidth={w(9)} /><path d={lenD} stroke="#F2F4F8" strokeWidth={w(5)} /><path d={lenD} stroke="#0B0F17" strokeWidth={w(5)} strokeDasharray={`${w(9)} ${w(9)}`} /></g>}
    <path d={d} stroke="#0B0F17" strokeWidth={w(10)} />
    <path d={d} stroke="#F2F4F8" strokeWidth={w(6)} />
    <path d={d} stroke="#0B0F17" strokeWidth={w(6)} strokeDasharray={`${w(10)} ${w(10)}`} />
    {pr < 0.999 && <g transform={`translate(${q.x},${q.y})`}><circle r={w(14)} fill="#FFC531" opacity={0.35} /><circle r={w(6)} fill="#FFC531" /></g>}
    {bridgeA > 0 && <path d={ptsD(BRIDGE, false)} stroke="#9FD8FF" strokeWidth={w(16)} opacity={0.5 * bridgeA} strokeLinecap="round" />}
    {tp && <g transform={`translate(${tp.x},${tp.y}) rotate(${tp.ang * 180 / Math.PI}) scale(${1 / s})`}>
      {[0, 1, 2].map(k => <circle key={k} cx={-30 - k * 16} cy={-14 - k * 6 + Math.sin(t * 6 + k) * 2} r={7 + k * 3} fill="#E9EEF5" opacity={0.5 - k * 0.13} stroke="none" />)}
      <rect x={-24} y={-9} width={40} height={18} rx={4} fill="#1A1E26" stroke="#FFC531" strokeWidth={2.6} />
      <rect x={-60} y={-8} width={32} height={16} rx={3} fill="#1A1E26" stroke="#E9EEF5" strokeWidth={2} />
      <rect x={-96} y={-8} width={32} height={16} rx={3} fill="#1A1E26" stroke="#E9EEF5" strokeWidth={2} />
    </g>}
  </g>);
};

const RELIEF_FILES = ['relief.jpg', 'relief_lad.jpg', 'relief_nv.jpg', 'neva_mask.png', 'neva_land.png'];
export const MapLayer: React.FC = () => {
  const [hRelief] = useState(() => delayRender('relief'));
  useEffect(() => {
    let n = RELIEF_FILES.length;
    const done = () => { if (--n === 0) continueRender(hRelief); };
    RELIEF_FILES.forEach(f => { const im = new window.Image(); im.onload = done; im.onerror = done; im.src = staticFile(f); });
  }, [hRelief]);
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = oldT(frame / fps);
  const cam = camAt(oldTSmooth(frame / fps));
  const s = BASE * cam.z;
  const z = cam.z;
  // видимая область карты (с запасом) — для отсева мелких объектов
  const vx0 = cam.cx - 580 / s, vx1 = cam.cx + 580 / s, vy0 = cam.cy - 980 / s, vy1 = cam.cy + 1020 / s;
  const inView = (b: BB) => b[2] >= vx0 && b[0] <= vx1 && b[3] >= vy0 && b[1] <= vy1;
  const boxIn = (b: {x: number; y: number; w: number; h: number}) => b.x + b.w >= vx0 && b.x <= vx1 && b.y + b.h >= vy0 && b.y <= vy1;

  // ── состояния сюжета ──
  const enemyD = polyD(enemyAt(t));
  const detLad = boxIn(BOX_LAD) ? sstep(z, 2.6, 4.2) : 0;
  const lakeMin = 3.2, riverMin = 22;
  // финал: свечение кольца гаснет
  const glowK = 1 - sstep(t, FIN_T + 1.0, FIN_T + 4.0) * 0.5;
  const detNv = boxIn(BOX_NV) ? sstep(z, 9, 22) : 0;
  const pa = tlAt(PYAT_TL, t), ice = tlAt(ICE_TL, t);
  const waterC = lerpHex(C.sea, '#C9DCEC', ice * 0.85);
  const nCr = 0;
  const [shx, shy] = shakeAt(t);
  const shK = 0; // тряска камеры отключена
  const [pcx, pcy] = project(30.9482, 59.8372);
  const sw = (px: number) => px / s;
  const wedA = tlAt(WEDGE_TL, t), hatchA = tlAt(HATCH_TL, t), xw = xWAt(t), xe = xEAt(t);

  return (
    <Cam.Provider value={{s}}>
      <div style={{position: 'absolute', inset: 0}}>
        <svg width={W} height={1920} style={{position: 'absolute', left: 0, top: 0, transform: `translate(${shx * shK}px,${shy * shK}px)`}}>
          <defs>
            {/* суша: Natural Earth 10m */}
            <clipPath id="landC" clipPathUnits="userSpaceOnUse">
              <path d={LAND_D} transform={`translate(${W / 2},${CY}) scale(${s}) translate(${-cam.cx},${-cam.cy})`} />
            </clipPath>
            <mask id="nevaM" maskUnits="userSpaceOnUse" x={BOX_NV.x} y={BOX_NV.y} width={BOX_NV.w} height={BOX_NV.h}><image href={staticFile('neva_mask.png')} x={BOX_NV.x} y={BOX_NV.y} width={BOX_NV.w} height={BOX_NV.h} preserveAspectRatio="none" /></mask>
            <mask id="landM" maskUnits="userSpaceOnUse" x={BOX_NV.x} y={BOX_NV.y} width={BOX_NV.w} height={BOX_NV.h}><image href={staticFile('neva_land.png')} x={BOX_NV.x} y={BOX_NV.y} width={BOX_NV.w} height={BOX_NV.h} preserveAspectRatio="none" /></mask>
            <clipPath id="enC" clipPathUnits="userSpaceOnUse"><path d={enemyD} /></clipPath>
            <pattern id="hatch" patternUnits="userSpaceOnUse" width={sw(16)} height={sw(16)} patternTransform="rotate(45)"><rect width={sw(3.5)} height={sw(16)} fill="#FF8A4C" opacity={0.6} /></pattern>
            <clipPath id="pyC" clipPathUnits="userSpaceOnUse"><path d={PYC_D} /></clipPath>
            <clipPath id="pyL" clipPathUnits="userSpaceOnUse"><path d={PYL_D} /></clipPath>
            <linearGradient id="fadeTop" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={C.bg} stopOpacity="1" /><stop offset="1" stopColor={C.bg} stopOpacity="0" /></linearGradient>
            <linearGradient id="fadeBot" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={C.bg} stopOpacity="0" /><stop offset="1" stopColor={C.bg} stopOpacity="1" /></linearGradient>
          </defs>
          <g transform={`translate(${W / 2},${CY}) scale(${s}) translate(${-cam.cx},${-cam.cy})`}>
            {/* фон */}
            <rect x={-3000} y={-3000} width={MAP_W + 6000} height={MAP_H + 6000} fill={C.sea} />
          </g>
          <g clipPath="url(#landC)">
            <g transform={`translate(${W / 2},${CY}) scale(${s}) translate(${-cam.cx},${-cam.cy})`}>
              <rect x={-3000} y={-3000} width={MAP_W + 6000} height={MAP_H + 6000} fill={C.sov} />
              <path d={NEUTRAL_D} fill={C.fin} />
              <path d={FIN_D} fill={C.fin} />
              <path d={enemyD} fill={C.fin} />
              {hatchA > 0.01 && <path d={BOTTLE_D} fill="url(#hatch)" clipPath="url(#enC)" opacity={hatchA} />}
              {wedA > 0.01 && <g opacity={wedA}>
                <path d={wedgeW(xw)} fill={C.sov} clipPath="url(#enC)" /><path d={wedgeE(xe)} fill={C.sov} clipPath="url(#enC)" />
                <image href={staticFile('relief.jpg')} x={BOX_OV.x} y={BOX_OV.y} width={BOX_OV.w} height={BOX_OV.h} preserveAspectRatio="none" style={{mixBlendMode: 'overlay'}} opacity={0} />
              </g>}
            </g>
          </g>
          <g transform={`translate(${W / 2},${CY}) scale(${s}) translate(${-cam.cx},${-cam.cy})`}>
            {/* рельеф: overlay по всей карте + слой детализации (Ленинград и Ладога) */}
            <image href={staticFile('relief.jpg')} x={BOX_OV.x} y={BOX_OV.y} width={BOX_OV.w} height={BOX_OV.h} preserveAspectRatio="none" style={{mixBlendMode: 'overlay'}} opacity={0.97} />
            {detLad > 0.01 && <image href={staticFile('relief_lad.jpg')} x={BOX_LAD.x} y={BOX_LAD.y} width={BOX_LAD.w} height={BOX_LAD.h} preserveAspectRatio="none" style={{mixBlendMode: 'overlay'}} opacity={detLad} />}
            {detNv > 0.01 && <image href={staticFile('relief_nv.jpg')} x={BOX_NV.x} y={BOX_NV.y} width={BOX_NV.w} height={BOX_NV.h} preserveAspectRatio="none" style={{mixBlendMode: 'overlay'}} opacity={detNv} />}
            {/* Нева по маске рельефа z13 */}
            <rect x={BOX_NV.x} y={BOX_NV.y} width={BOX_NV.w} height={BOX_NV.h} fill={waterC} mask="url(#nevaM)" />
          </g>
          <g clipPath="url(#landC)">
            <g transform={`translate(${W / 2},${CY}) scale(${s}) translate(${-cam.cx},${-cam.cy})`}>
              {/* фронт: свечение по границе немецкой и финской территории (только по суше) */}
              <g fill="none" strokeLinejoin="round" strokeLinecap="round" opacity={glowK}>
                {[enemyD, FIN_D].map((d, i) => <g key={i}>
                  <path d={d} stroke={C.front} strokeWidth={sw(15)} opacity={0.14} />
                  <path d={d} stroke={C.front} strokeWidth={sw(7.5)} opacity={0.3} />
                  <path d={d} stroke={C.front} strokeWidth={sw(3.4)} opacity={0.98} />
                </g>)}
              </g>
              {wedA > 0.01 && <g fill="none" strokeLinejoin="round" clipPath="url(#enC)" opacity={wedA}>
                {[wedgeW(xw), wedgeE(xe)].map((d, i) => <g key={'wg' + i}>
                  <path d={d} stroke={C.front} strokeWidth={sw(15)} opacity={0.16} /><path d={d} stroke={C.front} strokeWidth={sw(7.5)} opacity={0.32} /><path d={d} stroke="#FFD0A0" strokeWidth={sw(3.4)} />
                </g>)}
              </g>}
            </g>
          </g>
          <g transform={`translate(${W / 2},${CY}) scale(${s}) translate(${-cam.cx},${-cam.cy})`}>

            {/* воронки: копятся под обстрелом */}
            {detNv > 0.01 && <g opacity={detNv}>{CRAT.slice(0, nCr).map(c => <circle key={'cr' + c.i} cx={c.x} cy={c.y} r={c.r} fill="#2B1C17" fillOpacity={0.55} stroke="#E7B38A" strokeOpacity={0.35} strokeWidth={c.r * 0.35} />)}</g>}
            {/* Невский пятачок: вода поверх линии фронта, суша — наша, свечение по краю */}
            {pa > 0.01 && <g opacity={Math.min(1, pa * 1.6)} transform={`translate(${pcx},${pcy}) scale(${0.25 + 0.75 * pa},1) translate(${-pcx},${-pcy})`}>
              <g clipPath="url(#pyC)">
                <rect x={BOX_NV.x} y={BOX_NV.y} width={BOX_NV.w} height={BOX_NV.h} fill={waterC} mask="url(#nevaM)" />
              </g>
              <g clipPath="url(#pyL)">
                <g mask="url(#landM)">
                  <rect x={BOX_NV.x} y={BOX_NV.y} width={BOX_NV.w} height={BOX_NV.h} fill={C.sov} />
                  <image href={staticFile('relief.jpg')} x={BOX_OV.x} y={BOX_OV.y} width={BOX_OV.w} height={BOX_OV.h} preserveAspectRatio="none" style={{mixBlendMode: 'overlay'}} opacity={0.97} />
                  <image href={staticFile('relief_nv.jpg')} x={BOX_NV.x} y={BOX_NV.y} width={BOX_NV.w} height={BOX_NV.h} preserveAspectRatio="none" style={{mixBlendMode: 'overlay'}} opacity={detNv} />
                </g>
                {CRAT.slice(0, nCr).map(c => <circle key={'pc' + c.i} cx={c.x} cy={c.y} r={c.r} fill="#2B1C17" fillOpacity={0.6} stroke="#F2C49A" strokeOpacity={0.4} strokeWidth={c.r * 0.35} />)}
              </g>
              <g fill="none" strokeLinejoin="round" strokeLinecap="round">
                <path d={PYE_D} stroke={C.front} strokeWidth={sw(16)} opacity={0.16} />
                <path d={PYE_D} stroke={C.front} strokeWidth={sw(7)} opacity={0.35} />
                <path d={PYE_D} stroke="#FFD0A0" strokeWidth={sw(3.2)} opacity={0.98} />
              </g>
            </g>}
            {false && <path d={PYL_D} fill="none" stroke="#FFC531" strokeWidth={sw(2.5)} strokeDasharray={`${sw(10)} ${sw(8)}`} opacity={0.55 * (1 - pa) * detNv} />}
            <Forts t={t} s={s} /><Rail t={t} s={s} /><Guns t={t} s={s} />
            <Boats t={t} s={s} ice={ice} /><Tracers t={t} s={s} /><Explosions t={t} s={s} />
            {/* озёра и реки */}
            {LAKES.map((l, i) => (l.diag * s < lakeMin || !inView(l.bb)) ? null : <path key={'lk' + i} d={l.d} fill={C.sea} stroke={EDGE} strokeOpacity={0.55} strokeWidth={sw(0.8)} />)}
            <g fill="none" stroke={C.sea} strokeLinecap="round" strokeLinejoin="round" strokeWidth={sw(Math.min(2.6, 1 + z * 0.12))} opacity={0.9 * (1 - detNv)}>
              {RIVERS.map((r, i) => (r.diag * s < riverMin || !inView(r.bb)) ? null : <path key={'rv' + i} d={r.d} />)}
            </g>
            {/* Нева и Волхов: шире остальных рек */}
            <g fill="none" stroke={waterC} strokeLinecap="round" strokeLinejoin="round" opacity={1 - detNv}>
              <path d={RIVER_PTS[0]} strokeWidth={Math.max(sw(3), 0.55)} />
              <path d={RIVER_PTS[1]} strokeWidth={Math.max(sw(2.6), 0.4)} />
            </g>

            {/* зоны (обмен) */}
            {POLYS.map((p, i) => {
              if (t < p.from || t > p.to + 0.5) return null;
              const a = Math.min(1, (t - p.from) / 0.6) * Math.min(1, (p.to + 0.5 - t) / 0.5);
              const d = 'M' + p.pts.map(q => { const [x, y] = project(q[0], q[1]); return f2(x) + ',' + f2(y); }).join('L') + 'Z';
              return <path key={'pz' + i} d={d} fill={p.color} fillOpacity={0.2 * a} stroke={p.color} strokeWidth={sw(4)} strokeDasharray={`${sw(16)} ${sw(10)}`} opacity={a} strokeLinejoin="round" />;
            })}
            {/* стрелки и маршруты */}
            {PATHS.map((p, i) => {
              if (t < p.from || t > p.to + 0.6) return null;
              const pr = Math.min(1, (t - p.from) / p.dur), o = interpolate(t, [p.to, p.to + 0.6], [1, 0], {extrapolateLeft: 'clamp'});
              const q = pointAt(p.pts, ease(pr)), w = (p.w || 5) / s;
              const ah = Math.max(15, (p.w || 5) * 2.3) / s;
              const dash = p.dash ? p.dash.split(' ').map(v => (parseFloat(v) / s).toString()).join(' ') : undefined;
              if (p.fire) return null;
              return (
                <g key={i} opacity={o}>
                  <path d={q.d} fill="none" stroke={EDGE} strokeWidth={w * 2.0} opacity={0.75} strokeLinecap={dash ? 'butt' : 'round'} strokeLinejoin="round" strokeDasharray={dash} />
                  {!dash && <path d={q.d} fill="none" stroke={p.color} strokeWidth={w * 2.6} opacity={0.22} strokeLinecap="round" strokeLinejoin="round" />}
                  <path d={q.d} fill="none" stroke={p.color} strokeWidth={w} strokeLinecap={dash ? 'butt' : 'round'} strokeLinejoin="round" strokeDasharray={dash} />
                  {p.arrow && <polygon points={`${ah},0 ${-ah * 0.7},${-ah * 0.75} ${-ah * 0.7},${ah * 0.75}`} fill={p.color} stroke={EDGE} strokeWidth={w * 0.5} strokeOpacity={0.75} paintOrder="stroke" transform={`translate(${q.x},${q.y}) rotate(${q.ang * 180 / Math.PI})`} />}
                </g>
              );
            })}
            {/* артподготовка: огни вдоль линии */}
            {PATHS.filter(p => p.fire && t > p.from && t < p.to + 2).map((p, i) => {
              const pr = ease(Math.min(1, (t - p.from) / p.dur)); const n = Math.floor(pr * 18); const fade = Math.min(1, (p.to + 2 - t) / 1.5);
              return (<g key={'f' + i} opacity={fade}>{Array.from({length: n}).map((_, k) => {
                const q = pointAt(p.pts, k / 18);
                return <Flame key={k} x={q.x} y={q.y} k={k} t={t} s={s} />;
              })}</g>);
            })}
            {/* кольца окружения («мотти») */}
            {RINGS.map((r, i) => {
              if (t < r.from || t > r.to + 0.6) return null;
              const [x, y] = project(r.at[0], r.at[1]);
              const rr = r.km / KM_PER_UNIT(r.at[1]);
              const grow = Easing.out(Easing.cubic)(Math.min(1, (t - r.from) / 0.9));
              const o = Math.min(1, (r.to + 0.6 - t) / 0.6), pulse = 0.9;
              return (<g key={'ri' + i} opacity={o}>
                <circle cx={x} cy={y} r={rr * grow} fill={r.color} fillOpacity={0.1} />
                <circle cx={x} cy={y} r={rr * grow} fill="none" stroke={r.color} strokeWidth={sw(3.5)} strokeDasharray={`${sw(14)} ${sw(9)}`} opacity={pulse} />
              </g>);
            })}
            {/* метки: точка + одна волна кольца при появлении (подпись — в HTML ниже) */}
            {MARKERS.map((m, i) => {
              if (t < m.from || t > m.to) return null;
              const [x, y] = project(m.at[0], m.at[1]);
              const a = Easing.out(Easing.cubic)(Math.min(1, (t - m.from) / 0.5)) * Math.min(1, (m.to - t) / 0.5);
              const ph = Math.min(1, (t - m.from) * 0.8);
              const ringA = ph < 1 ? Math.min(1, ph * 6) * (1 - ph) * 0.8 : 0;
              const col = m.color || '#FFFFFF';
              return (
                <g key={i} opacity={a} transform={`translate(${x},${y})`}>
                  {ringA > 0 && <circle r={(10 + ph * 34) / s} fill="none" stroke={col} strokeWidth={3 / s} opacity={ringA} />}
                  <circle r={7 / s} fill={col} stroke={C.bg} strokeWidth={2 / s} />
                </g>
              );
            })}
            {/* края карты: плавный уход в фон (общий план Европы) */}
            <rect x={-3000} y={-3000} width={MAP_W + 6000} height={3000} fill={C.bg} />
            <rect x={-3000} y={MAP_H} width={MAP_W + 6000} height={3000} fill={C.bg} />
            <rect x={-3000} y={0} width={MAP_W + 6000} height={110 / s} fill="url(#fadeTop)" />
            <rect x={-3000} y={MAP_H - 110 / s} width={MAP_W + 6000} height={110 / s} fill="url(#fadeBot)" />
          </g>
        </svg>
        {/* подписи на карте и у меток — текст постоянного размера (не масштабируется с картой — не мерцает) */}
        {LABELS.map((l, i) => {
          const [x, y] = project(l.at[0], l.at[1]); const X = W / 2 + (x - cam.cx) * s, Y = CY + (y - cam.cy) * s;
          if (X < -300 || X > W + 300 || Y < -100 || Y > 2020) return null;
          return <div key={'l' + i} style={{position: 'absolute', left: X, top: Y, transform: 'translate(-50%, -50%)', fontFamily: FONT, fontWeight: 800, fontSize: Math.max(16, l.sz || 22), letterSpacing: 3,
            color: 'rgba(201,212,238,.62)', textShadow: '0 0 4px #05080F, 0 0 2px #05080F', whiteSpace: 'nowrap', pointerEvents: 'none'}}>{l.t}</div>;
        })}
        {RULERS.map((r, i) => {
          if (t < r.from || t > r.to) return null;
          const a = Math.min(1, (t - r.from) / 0.4, (r.to - t) / 0.4);
          const A = r.dyn ? [xw + 0.004, r.a[1]] : r.a, B = r.dyn ? [xe - 0.004, r.b[1]] : r.b;
          const [ax, ay] = project(A[0], A[1]), [bx, by] = project(B[0], B[1]);
          const X1 = W / 2 + (ax - cam.cx) * s, Y1 = CY + (ay - cam.cy) * s, X2 = W / 2 + (bx - cam.cx) * s, Y2 = CY + (by - cam.cy) * s;
          const g = gapAt(t), txt = r.dyn ? (g < 0.3 ? '0 КМ' : `${Math.round(g)} КМ`) : r.label!;
          const L = Math.hypot(X2 - X1, Y2 - Y1); if (r.dyn && L < 8) return null;
          const ang = Math.atan2(Y2 - Y1, X2 - X1) * 180 / Math.PI, vert = Math.abs(ang) > 45;
          const MX = (X1 + X2) / 2, MY = (Y1 + Y2) / 2;
          return <React.Fragment key={'r' + i}><div style={{position: 'absolute', left: X1, top: Y1, width: L, height: 0, transform: `rotate(${ang}deg)`, transformOrigin: '0 0', opacity: a, pointerEvents: 'none'}}>
            <div style={{position: 'absolute', left: 0, right: 0, top: -2, height: 4, background: '#FFC531', boxShadow: '0 0 0 2px rgba(5,8,15,.8)'}} />
            <div style={{position: 'absolute', left: -2, top: -16, width: 4, height: 32, background: '#FFC531', boxShadow: '0 0 0 2px rgba(5,8,15,.8)'}} />
            <div style={{position: 'absolute', right: -2, top: -16, width: 4, height: 32, background: '#FFC531', boxShadow: '0 0 0 2px rgba(5,8,15,.8)'}} />
          </div>
          <div style={{position: 'absolute', left: MX + (vert ? 24 : 0), top: MY + (vert ? 0 : -34), transform: vert ? 'translate(0,-50%)' : 'translate(-50%,-100%)', opacity: a, background: 'rgba(5,8,15,.92)', border: '3px solid #FFC531', borderRadius: 10,
            padding: '2px 14px', fontFamily: FONT, fontWeight: 900, fontSize: 38, color: '#FFC531', whiteSpace: 'nowrap', pointerEvents: 'none'}}>{txt}</div></React.Fragment>;
        })}
        {MARKERS.map((m, i) => {
          if (t < m.from || t > m.to) return null;
          const [x, y] = project(m.at[0], m.at[1]); const X = W / 2 + (x - cam.cx) * s, Y = CY + (y - cam.cy) * s;
          const a = Easing.out(Easing.cubic)(Math.min(1, (t - m.from) / 0.5)) * Math.min(1, (m.to - t) / 0.5);
          const hw = m.label.length * 9.8 + 18;
          const dx = m.side === 'right' ? hw : m.side === 'left' ? -hw : 0;
          return <div key={'m' + i} style={{position: 'absolute', left: X + dx, top: Y - 56, transform: 'translateX(-50%)', height: 38, lineHeight: '38px', padding: '0 14px', borderRadius: 8,
            background: 'rgba(5,8,15,.92)', fontFamily: FONT, fontWeight: 800, fontSize: 24, color: '#fff', whiteSpace: 'nowrap', opacity: a, pointerEvents: 'none'}}>{m.label}</div>;
        })}
      </div>
    </Cam.Provider>
  );
};
