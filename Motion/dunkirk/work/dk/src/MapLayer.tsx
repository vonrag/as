import {oldT, oldTSmooth} from './warp';
import React, {createContext, useEffect, useState} from 'react';
import {interpolate, Easing, useCurrentFrame, useVideoConfig, staticFile, delayRender, continueRender} from 'remotion';
import {project, ptsD, MAP_W, MAP_H, LAND_D, LAKES, RIVERS, BIG_D, BOX_OV, BOX_KV, ALLY_PH, ENG, LILLE, AA_CANAL, PERIM, MOLE, ROUTE_X, ROUTE_Y, ROUTE_Z, BEACH, ARMIES} from './geo';
import type {LL, BB} from './geo';
import {CAM, plateShift, PATHS, MARKERS, FRONT_TL, LILLE_TL, ARMY_TL, CANAL_TL, PERIM_TL, ROUTES_TL, SHIPS_TL, MOLE_TL, WADE_TL, LABELS, FIN_T, FIRE_TL, PLANES_TL, RULERS, T_RW} from './data';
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

type TL = {t: number; f: number}[];
const seg = (tl: TL, t: number) => {
  let i = 0; while (i < tl.length - 1 && tl[i + 1].t <= t) i++;
  const a = tl[i], b = tl[Math.min(i + 1, tl.length - 1)];
  const u0 = b.t === a.t ? 0 : Math.min(1, Math.max(0, (t - a.t) / (b.t - a.t)));
  return {a, b, u0, u: u0 * u0 * (3 - 2 * u0)};
};
const tlAt = (tl: TL, t: number) => { const q = seg(tl, t); return q.a.f + (q.b.f - q.a.f) * q.u; };
const linAt = (tl: TL, t: number) => { const q = seg(tl, t); return q.a.f + (q.b.f - q.a.f) * q.u0; };
// ── союзная территория: 2 многоугольника с фазами ──
function polyAt(k: number, tl: TL, t: number): [number, number][] {
  const q = seg(tl, t), A = ALLY_PH[k][q.a.f], B = ALLY_PH[k][q.b.f];
  return A.map((p, i): [number, number] => [p[0] + (B[i][0] - p[0]) * q.u, p[1] + (B[i][1] - p[1]) * q.u]);
}
const f2 = (v: number) => (Math.round(v * 100) / 100).toString();
const sstep = (z: number, a: number, b: number) => { const u = Math.min(1, Math.max(0, (z - a) / (b - a))); return u * u * (3 - 2 * u); };
const EDGE = '#05080F';
const polyD = (P: [number, number][]) => 'M' + P.map(p => f2(p[0]) + ',' + f2(p[1])).join('L') + 'Z';
const hash = (i: number, k: number) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
const ENG_D = ptsD(ENG), LILLE_D = ptsD(LILLE), CANAL_D = ptsD(AA_CANAL, false), PERIM_D = ptsD(PERIM, false), MOLE_D = ptsD(MOLE, false);
const ROUTES = [ROUTE_Z, ROUTE_X, ROUTE_Y], ROUTES_D = ROUTES.map(r => ptsD(r, false));

// ── взрывы: где ложатся бомбы и снаряды ──
const zoneAt = (t: number): {c: LL; r: [number, number]} => {
  if (t < T_RW) return {c: [2.5, 51.02], r: [0.16, 0.05]};
  if (t < 17) return {c: [5.6, 50.8], r: [0.35, 0.25]};
  if (t < 24.5) return {c: [4.9, 49.75], r: [0.3, 0.15]};
  if (t < 34) return {c: [2.6, 50.15], r: [0.8, 0.1]};
  if (t < 45) return {c: [1.75, 50.85], r: [0.12, 0.1]};
  if (t < 87) return {c: [2.36, 51.058], r: [0.02, 0.006]};
  if (t < 101) return {c: [2.5, 51.078], r: [0.08, 0.01]};
  if (t < 110.5) return {c: [3.06, 50.62], r: [0.12, 0.07]};
  return {c: [2.45, 51.06], r: [0.15, 0.025]};
};
type Ev = {t: number; x: number; y: number; k: number};
const EVS: Ev[] = (() => {
  const out: Ev[] = []; let n = 0;
  for (let t = 0; t < 152; t += 1 / 60) {
    const r = linAt(FIRE_TL, t); if (r <= 0) continue;
    if (hash(n++, 7) < r / 60) { const id = out.length, z = zoneAt(t); const [x, y] = project(z.c[0] + (hash(id, 1) * 2 - 1) * z.r[0], z.c[1] + (hash(id, 2) * 2 - 1) * z.r[1]); out.push({t, x, y, k: 0.7 + hash(id, 4) * 0.6}); }
  }
  return out;
})();
const Explosions: React.FC<{t: number; s: number}> = ({t, s}) => {
  const R = 34 / s;
  return (<g>{EVS.filter(e => t >= e.t && t < e.t + 1.2).map((e, i) => {
    const a = t - e.t, r = R * e.k;
    const fl = Math.max(0, 1 - a / 0.14), fb = Math.max(0, 1 - a / 0.5), sh = Math.max(0, 1 - a / 0.55), sm = Math.max(0, 1 - a / 1.2);
    return (<g key={i}>
      <circle cx={e.x} cy={e.y - r * 0.2 * a} r={r * (0.9 + a * 0.9)} fill="#3A3330" opacity={0.45 * sm} />
      <circle cx={e.x} cy={e.y} r={r * (0.5 + 1.9 * (1 - sh))} fill="none" stroke="#FFD9A0" strokeWidth={r * 0.12} opacity={0.8 * sh} />
      <circle cx={e.x} cy={e.y} r={r * (0.35 + 0.65 * (1 - fb))} fill="#FF7A1A" opacity={0.95 * fb} />
      <circle cx={e.x} cy={e.y} r={r * 0.55 * (0.6 + 0.4 * fl)} fill="#FFF4C2" opacity={fl} />
    </g>);
  })}</g>);
};

// ── самолёты: силуэты постоянного размера в экранных координатах ──
const Planes: React.FC<{t: number}> = ({t}) => {
  const a = tlAt(PLANES_TL, t); if (a < 0.02) return null;
  const raf = t > 110;
  return (<g opacity={a}>{[0, 1, 2, 3, 4].map(i => {
    const P = 3.0 + i * 0.45, u = ((t + i * 1.3) / P) % 1;
    const y0 = 380 + i * 170 + hash(i, 2) * 80, dir = raf ? (i % 2 ? 1 : -1) : -1;
    const x = dir > 0 ? -120 + u * 1320 : 1200 - u * 1320, y = y0 + (raf ? 0 : u * 260);
    const ang = dir > 0 ? 0 : 180 - (raf ? 0 : 11);
    const fade = Math.min(1, u / 0.1, (1 - u) / 0.1);
    const col = raf ? '#9FD8FF' : '#E9EEF5';
    return (<g key={i} transform={`translate(${x},${y}) rotate(${ang}) scale(1.3)`} opacity={fade}>
      <path d="M-60,0 L-20,0" stroke="#FFFFFF" strokeWidth={2} opacity={0.35} />
      <path d="M18,0 L-14,-3 L-18,0 L-14,3 Z M4,-1 L-4,-22 L-9,-22 L-5,-1 Z M4,1 L-4,22 L-9,22 L-5,1 Z M-12,-1 L-17,-8 L-20,-8 L-18,0 L-20,8 L-17,8 L-12,1 Z" fill="#11151D" stroke={col} strokeWidth={1.6} strokeLinejoin="round" />
    </g>);
  })}</g>);
};
// ── корабли на маршрутах X/Y/Z ──
const ShipIcon: React.FC<{x: number; y: number; ang: number; k: number; o: number; big?: boolean}> = ({x, y, ang, k, o, big}) => (
  <g transform={`translate(${x},${y}) rotate(${ang}) scale(${k})`} opacity={o}>
    <path d="M-34,-6 L-60,-12 M-34,6 L-60,12" stroke="#DDEBFA" strokeWidth={2} opacity={0.6} />
    <path d={big ? 'M-30,-6 L22,-6 L32,0 L22,6 L-30,6 Z' : 'M-16,-5 L10,-5 L17,0 L10,5 L-16,5 Z'} fill="#1A1E26" stroke="#E9EEF5" strokeWidth={1.8} strokeLinejoin="round" />
    {big && <rect x={-10} y={-3} width={12} height={6} fill="#9FB3CC" />}
  </g>
);
const Ships: React.FC<{t: number; s: number}> = ({t, s}) => {
  const n = tlAt(SHIPS_TL, t); if (n < 0.05) return null;
  const out: React.ReactNode[] = [];
  for (let i = 0; i < 14; i++) {
    const vis = Math.min(1, Math.max(0, n - i)); if (vis <= 0) continue;
    const r = ROUTES[i % 3], P = 7 + (i % 4) * 1.3, ph = (t + i * 2.37) / P, u0 = ph % 1, back = Math.floor(ph) % 2 === 1;
    const u = back ? 1 - u0 : u0;
    const q = pointAt(r as [number, number][], Math.max(0.001, u));
    const ang = q.ang * 180 / Math.PI + (back ? 180 : 0);
    const fade = Math.min(1, u0 / 0.06, (1 - u0) / 0.06) * vis;
    out.push(<ShipIcon key={i} x={q.x} y={q.y} ang={ang} k={(i % 3 === 0 ? 1.2 : 0.9) / s} o={fade} big={i % 3 === 0} />);
  }
  return <g>{out}</g>;
};
// ── мол: эсминцы у стенки и колонна солдат ──
const Mole: React.FC<{t: number; s: number}> = ({t, s}) => {
  const a = tlAt(MOLE_TL, t); if (a < 0.02) return null;
  const P = MOLE.map(p => project(p[0], p[1])), A = P[0], B = P[P.length - 1];
  const dx = B[0] - A[0], dy = B[1] - A[1], L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, nx = uy, ny = -ux;
  const ang = Math.atan2(dy, dx) * 180 / Math.PI;
  const dots: React.ReactNode[] = [];
  for (let i = 0; i < 40; i++) { const u = ((t * 0.08 + i / 40) % 1); const lane = (i % 3) - 1; dots.push(<circle key={i} cx={A[0] + dx * u + nx * lane * 5 / s} cy={A[1] + dy * u + ny * lane * 5 / s} r={3 / s} fill="#10151F" stroke="#FFE6A8" strokeWidth={1 / s} />); }
  return (<g opacity={a}>
    <path d={MOLE_D} fill="none" stroke={EDGE} strokeWidth={26 / s} strokeLinecap="round" opacity={0.6} />
    <path d={MOLE_D} fill="none" stroke="#C9CED8" strokeWidth={18 / s} strokeLinecap="round" />
    {[0.45, 0.8].map((u, k) => <ShipIcon key={k} x={A[0] + dx * u - nx * 26 / s} y={A[1] + dy * u - ny * 26 / s} ang={ang} k={1.5 / s} o={Math.min(1, Math.max(0, (t - MOLE_TL[1].t - 1.5 - k * 0.6) / 0.5))} big />)}
    {dots}
  </g>);
};
const partD = (pts: LL[], p: number) => p <= 0 ? '' : pointAt(pts as [number, number][], Math.min(1, p)).d;

const RELIEF_FILES = ['relief.jpg', 'relief_dk.jpg'];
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
  const vx0 = cam.cx - 580 / s, vx1 = cam.cx + 580 / s, vy0 = cam.cy - 980 / s, vy1 = cam.cy + 1020 / s;
  const inView = (b: BB) => b[2] >= vx0 && b[0] <= vx1 && b[3] >= vy0 && b[1] <= vy1;
  const boxIn = (b: {x: number; y: number; w: number; h: number}) => b.x + b.w >= vx0 && b.x <= vx1 && b.y + b.h >= vy0 && b.y <= vy1;
  const sw = (px: number) => px / s;
  const T = `translate(${W / 2},${CY}) scale(${s}) translate(${-cam.cx},${-cam.cy})`;
  const toScr = (ll: LL): [number, number] => { const [x, y] = project(ll[0], ll[1]); return [W / 2 + (x - cam.cx) * s, CY + (y - cam.cy) * s]; };

  const lilleA = tlAt(LILLE_TL, t);
  const ally = [polyD(polyAt(0, FRONT_TL, t)), polyD(polyAt(1, FRONT_TL, t)), ENG_D];
  const detKv = boxIn(BOX_KV) ? sstep(z, 3.5, 6.0) : 0;
  const glowK = 1 - sstep(t, FIN_T + 1.0, FIN_T + 4.0) * 0.4;
  const canalA = tlAt(CANAL_TL, t), perimA = tlAt(PERIM_TL, t), routeA = tlAt(ROUTES_TL, t), wadeA = tlAt(WADE_TL, t);
  const lakeMin = 3.2, riverMin = 18;
  const glow = (d: string, k: string, o = 1) => <g key={k} opacity={o}>
    <path d={d} stroke={C.front} strokeWidth={sw(34)} opacity={0.16} />
    <path d={d} stroke={C.front} strokeWidth={sw(17)} opacity={0.34} />
    <path d={d} stroke={C.front} strokeWidth={sw(8.5)} opacity={0.98} />
  </g>;

  return (
    <Cam.Provider value={{s}}>
      <div style={{position: 'absolute', inset: 0}}>
        <svg width={W} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
          <defs>
            <clipPath id="landC" clipPathUnits="userSpaceOnUse"><path d={LAND_D} transform={T} /></clipPath>
            <linearGradient id="fadeTop" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={C.bg} stopOpacity="1" /><stop offset="1" stopColor={C.bg} stopOpacity="0" /></linearGradient>
            <linearGradient id="fadeBot" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={C.bg} stopOpacity="0" /><stop offset="1" stopColor={C.bg} stopOpacity="1" /></linearGradient>
          </defs>
          <g transform={T}><rect x={-3000} y={-3000} width={MAP_W + 6000} height={MAP_H + 6000} fill={C.sea} /></g>
          <g clipPath="url(#landC)">
            <g transform={T}>
              <rect x={-3000} y={-3000} width={MAP_W + 6000} height={MAP_H + 6000} fill={C.fin} />
              {/* свечение союзной территории снизу, заливки сверху — стыки не видны */}
              <g fill="none" strokeLinejoin="round" strokeLinecap="round" opacity={glowK}>
                {ally.map((d, i) => glow(d, 'g' + i))}
                {lilleA > 0.01 && glow(LILLE_D, 'gl', lilleA)}
              </g>
              {ally.map((d, i) => <path key={'al' + i} d={d} fill={C.sov} />)}
              {lilleA > 0.01 && <path d={LILLE_D} fill={C.sov} opacity={lilleA} />}
            </g>
          </g>
          <g transform={T}>
            <image href={staticFile('relief.jpg')} x={BOX_OV.x} y={BOX_OV.y} width={BOX_OV.w} height={BOX_OV.h} preserveAspectRatio="none" style={{mixBlendMode: 'overlay'}} opacity={0.97} />
            {detKv > 0.01 && <image href={staticFile('relief_dk.jpg')} x={BOX_KV.x} y={BOX_KV.y} width={BOX_KV.w} height={BOX_KV.h} preserveAspectRatio="none" style={{mixBlendMode: 'overlay'}} opacity={detKv} />}
            {LAKES.map((l, i) => (l.diag * s < lakeMin || !inView(l.bb)) ? null : <path key={'lk' + i} d={l.d} fill={C.sea} stroke={EDGE} strokeOpacity={0.55} strokeWidth={sw(0.8)} />)}
            <g fill="none" stroke={C.sea} strokeLinecap="round" strokeLinejoin="round" strokeWidth={sw(Math.min(3, 1.4 + z * 0.15))} opacity={0.95}>
              {RIVERS.map((r, i) => (r.diag * s < riverMin || !inView(r.bb)) ? null : <path key={'rv' + i} d={r.d} />)}
            </g>
            <path d={BIG_D} fill="none" stroke="#2C68B8" strokeWidth={sw(4.5)} strokeLinecap="round" strokeLinejoin="round" />
            {/* канал Аа: линия остановки танков */}
            {canalA > 0.01 && <g opacity={canalA}>
              <path d={CANAL_D} fill="none" stroke={EDGE} strokeWidth={sw(12)} strokeLinecap="round" strokeLinejoin="round" opacity={0.6} />
              <path d={CANAL_D} fill="none" stroke="#7FC4FF" strokeWidth={sw(6)} strokeLinecap="round" strokeLinejoin="round" />
              {AA_CANAL.filter((_, i) => i % 2 === 0).map((p, i) => { const [x, y] = project(p[0] - 0.03, p[1]); return <g key={i} transform={`translate(${x},${y}) scale(${1 / s})`}>
                <circle r={17} fill="#D2382E" stroke="#fff" strokeWidth={3} /><rect x={-10} y={-3.5} width={20} height={7} fill="#fff" /></g>; })}
            </g>}
            {/* периметр Дюнкерка */}
            {perimA > 0.01 && <path d={PERIM_D} fill="none" stroke="#FFC531" strokeWidth={sw(5)} strokeDasharray={`${sw(16)} ${sw(10)}`} opacity={perimA} strokeLinejoin="round" />}
            {/* маршруты через пролив */}
            {routeA > 0.01 && <g fill="none" opacity={routeA * 0.7}>{ROUTES_D.map((d, i) => <path key={i} d={d} stroke="#E9EEF5" strokeWidth={sw(3)} strokeDasharray={`${sw(10)} ${sw(9)}`} strokeLinejoin="round" />)}</g>}
            <Ships t={t} s={s} />
            <Mole t={t} s={s} />
            <Explosions t={t} s={s} />
            {/* стрелки */}
            {PATHS.map((p, i) => {
              if (t < p.from || t > p.to + 0.6) return null;
              const pr = Math.min(1, (t - p.from) / p.dur), o = interpolate(t, [p.to, p.to + 0.6], [1, 0], {extrapolateLeft: 'clamp'});
              const q = pointAt(p.pts as [number, number][], ease(pr)), w = (p.w || 5) / s;
              const ah = Math.max(15, (p.w || 5) * 2.3) / s;
              const dash = p.dash ? p.dash.split(' ').map(v => (parseFloat(v) / s).toString()).join(' ') : undefined;
              return (
                <g key={i} opacity={o}>
                  <path d={q.d} fill="none" stroke={EDGE} strokeWidth={w * 2.0} opacity={0.75} strokeLinecap={dash ? 'butt' : 'round'} strokeLinejoin="round" strokeDasharray={dash} />
                  {!dash && <path d={q.d} fill="none" stroke={p.color} strokeWidth={w * 2.6} opacity={0.22} strokeLinecap="round" strokeLinejoin="round" />}
                  <path d={q.d} fill="none" stroke={p.color} strokeWidth={w} strokeLinecap={dash ? 'butt' : 'round'} strokeLinejoin="round" strokeDasharray={dash} />
                  {p.arrow && <polygon points={`${ah},0 ${-ah * 0.7},${-ah * 0.75} ${-ah * 0.7},${ah * 0.75}`} fill={p.color} stroke={EDGE} strokeWidth={w * 0.5} strokeOpacity={0.75} paintOrder="stroke" transform={`translate(${q.x},${q.y}) rotate(${q.ang * 180 / Math.PI})`} />}
                </g>
              );
            })}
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
            <rect x={-3000} y={-3000} width={MAP_W + 6000} height={3000} fill={C.bg} />
            <rect x={-3000} y={MAP_H} width={MAP_W + 6000} height={3000} fill={C.bg} />
            <rect x={-3000} y={0} width={MAP_W + 6000} height={110 / s} fill="url(#fadeTop)" />
            <rect x={-3000} y={MAP_H - 110 / s} width={MAP_W + 6000} height={110 / s} fill="url(#fadeBot)" />
          </g>
          {/* пляжи: очереди в воду и шлюпки (экранные координаты) */}
          {wadeA > 0.01 && <g opacity={wadeA}>{BEACH.map((b, i) => {
            const [X, Y] = toScr(b); const out: React.ReactNode[] = [];
            for (let k = 0; k < 9; k++) out.push(<circle key={k} cx={X - k * 4} cy={Y - 10 - k * 13} r={5} fill="#10151F" stroke="#FFE6A8" strokeWidth={1.4} />);
            const P = 4 + (i % 3) * 0.7, u = ((t + i * 0.9) / P) % 1, v = u < 0.5 ? u * 2 : 2 - u * 2;
            out.push(<ShipIcon key="b" x={X - 40 - v * 30} y={Y - 130 - v * 170} ang={-100} k={1.0} o={1} />);
            out.push(<ShipIcon key="s" x={X - 70} y={Y - 330} ang={-12} k={1.6} o={1} big />);
            return <g key={i}>{out}</g>;
          })}</g>}
          <Planes t={t} />
        </svg>
        {/* подписи постоянного размера */}
        {LABELS.map((l, i) => {
          const za = sstep(z, l.z[0] - 0.5, l.z[0]) * (1 - sstep(z, l.z[1], l.z[1] + 0.5)); if (za < 0.02) return null;
          const [x, y] = project(l.at[0], l.at[1]); const X = W / 2 + (x - cam.cx) * s, Y = CY + (y - cam.cy) * s;
          if (X < -300 || X > W + 300 || Y < -100 || Y > 2020) return null;
                    return <div key={'l' + i} style={{position: 'absolute', left: X, top: Y, transform: 'translate(-50%, -50%)', fontFamily: FONT, fontWeight: 800, fontSize: Math.max(16, l.sz || 22), letterSpacing: 3, opacity: za,
            color: 'rgba(201,212,238,.7)', textShadow: '0 0 4px #05080F, 0 0 2px #05080F', whiteSpace: 'nowrap', pointerEvents: 'none'}}>{l.t}</div>;
        })}
        {(() => { const a = tlAt(ARMY_TL, t); if (a < 0.02) return null; return ARMIES.map((m, i) => {
          const [X, Y] = toScr(m.at); const ai = Math.min(1, Math.max(0, a * 4 - i * 0.6));
          return <div key={'a' + i} style={{position: 'absolute', left: X, top: Y, transform: `translate(-50%,-50%) scale(${0.6 + 0.4 * ai})`, opacity: ai, padding: '4px 14px', borderRadius: 10, background: 'rgba(5,8,15,.9)',
            border: '3px solid #FFC531', fontFamily: FONT, fontWeight: 900, fontSize: 26, color: '#fff', whiteSpace: 'nowrap', pointerEvents: 'none'}}>{m.n}</div>;
        }); })()}
        {RULERS.map((r, i) => {
          if (t < r.from || t > r.to) return null;
          const a = Math.min(1, (t - r.from) / 0.4, (r.to - t) / 0.4);
          const [X1, Y1] = toScr(r.a), [X2, Y2] = toScr(r.b);
          const L = Math.hypot(X2 - X1, Y2 - Y1); if (L < 30) return null;
          const ang = Math.atan2(Y2 - Y1, X2 - X1) * 180 / Math.PI, vert = Math.abs(ang) > 45 && Math.abs(ang) < 135;
          const MX = (X1 + X2) / 2, MY = (Y1 + Y2) / 2;
          return <React.Fragment key={'r' + i}><div style={{position: 'absolute', left: X1, top: Y1, width: L, height: 0, transform: `rotate(${ang}deg)`, transformOrigin: '0 0', opacity: a, pointerEvents: 'none'}}>
            <div style={{position: 'absolute', left: 0, right: 0, top: -2, height: 4, background: '#FFC531', boxShadow: '0 0 0 2px rgba(5,8,15,.8)'}} />
            <div style={{position: 'absolute', left: -2, top: -16, width: 4, height: 32, background: '#FFC531', boxShadow: '0 0 0 2px rgba(5,8,15,.8)'}} />
            <div style={{position: 'absolute', right: -2, top: -16, width: 4, height: 32, background: '#FFC531', boxShadow: '0 0 0 2px rgba(5,8,15,.8)'}} />
          </div>
          <div style={{position: 'absolute', left: MX + (vert ? 28 : 0), top: MY + (vert ? 0 : -34), transform: vert ? 'translate(0,-50%)' : 'translate(-50%,-100%)', opacity: a, background: 'rgba(5,8,15,.92)', border: '3px solid #FFC531', borderRadius: 10,
            padding: '2px 14px', fontFamily: FONT, fontWeight: 900, fontSize: 40, color: '#FFC531', whiteSpace: 'nowrap', pointerEvents: 'none'}}>{r.label}</div></React.Fragment>;
        })}
        {MARKERS.map((m, i) => {
          if (t < m.from || t > m.to) return null;
          const [x, y] = project(m.at[0], m.at[1]); const X = W / 2 + (x - cam.cx) * s, Y = CY + (y - cam.cy) * s;
          const a = Easing.out(Easing.cubic)(Math.min(1, (t - m.from) / 0.5)) * Math.min(1, (m.to - t) / 0.5);
          const hw = m.label.length * 9.8 + 18;
          const dx = m.side === 'right' ? hw : m.side === 'left' ? -hw : 0;
          return <div key={'m' + i} style={{position: 'absolute', left: X + dx, top: Y - 56, transform: 'translateX(-50%)', height: 38, lineHeight: '38px', padding: '0 14px', borderRadius: 8,
            background: 'rgba(5,8,15,.92)', fontFamily: FONT, fontWeight: 800, fontSize: 24, color: m.color && m.color !== '#FFFFFF' ? m.color : '#fff', whiteSpace: 'nowrap', opacity: a, pointerEvents: 'none'}}>{m.label}</div>;
        })}
      </div>
    </Cam.Provider>
  );
};
