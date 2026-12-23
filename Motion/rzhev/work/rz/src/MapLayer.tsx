import {oldT, oldTSmooth} from './warp';
import React, {createContext, useEffect, useState} from 'react';
import {interpolate, Easing, useCurrentFrame, useVideoConfig, staticFile, delayRender, continueRender} from 'remotion';
import {project, ptsD, MAP_W, MAP_H, LAND_D, LAKES, RIVERS, VOLGA_D, VAZUZA_D, DNEPR_D, BOX_OV, BOX_RZ, ENEMY_PH, SALIENT, RAILS} from './geo';
import type {LL, BB} from './geo';
import {CAM, plateShift, PATHS, MARKERS, FRONT_TL, WEDGES, LABELS, FIN_T, FIRES, SAL_TL, RAIL_TL, CHIPS, POINTERS, RULERS, T_TRENCH, T_DZOT, T_MINE, T_FORT_END, gapAt, tipAt} from './data';
import {CITY} from './geo';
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
// ── немецкая территория и прорывы: многоугольники по фазам ──
function polyAt(PH: [number, number][][], tl: TL, t: number): [number, number][] {
  const q = seg(tl, t), A = PH[q.a.f], B = PH[q.b.f];
  return A.map((p, i): [number, number] => [p[0] + (B[i][0] - p[0]) * q.u, p[1] + (B[i][1] - p[1]) * q.u]);
}
const f2 = (v: number) => (Math.round(v * 100) / 100).toString();
const sstep = (z: number, a: number, b: number) => { const u = Math.min(1, Math.max(0, (z - a) / (b - a))); return u * u * (3 - 2 * u); };
const EDGE = '#05080F';
const polyD = (P: [number, number][]) => 'M' + P.map(p => f2(p[0]) + ',' + f2(p[1])).join('L') + 'Z';
const hash = (i: number, k: number) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
const SAL_D = ptsD(SALIENT), RAILS_D = RAILS.map(r => ptsD(r, false));

// ── взрывы ──
type Ev = {t: number; x: number; y: number; k: number};
const EVS: Ev[] = (() => {
  const out: Ev[] = []; let n = 0;
  FIRES.forEach((z, zi) => {
    for (let t = z.from; t < z.to; t += 1 / 60) {
      if (hash(n++, 7 + zi) < z.r / 60) { const id = out.length; const [x, y] = project(z.c[0] + (hash(id, 1) * 2 - 1) * z.d[0], z.c[1] + (hash(id, 2) * 2 - 1) * z.d[1]); out.push({t, x, y, k: 0.7 + hash(id, 4) * 0.6}); }
    }
  });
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
// ── оборона 9-й армии севернее Ржева: дзоты, траншеи, мины ──
const FORTS = Array.from({length: 27}, (_, i) => ({k: (i + Math.floor(i / 9)) % 3, i, ll: [34.13 + (i % 9) * 0.052 + hash(i, 31) * 0.02, 56.335 - Math.floor(i / 9) * 0.018 - Math.max(0, (i % 9) - 3) * 0.006 - hash(i, 32) * 0.005] as LL}));
const FORT_T = [T_DZOT, T_TRENCH, T_MINE];
const Forts: React.FC<{t: number; s: number}> = ({t, s}) => {
  if (t < T_TRENCH - 0.1 || t > T_FORT_END) return null;
  const out = Math.min(1, (T_FORT_END - t) / 0.5);
  return (<g>{FORTS.map(f => {
    const a = Math.min(1, Math.max(0, (t - FORT_T[f.k] - Math.floor(f.i / 3) * 0.05) / 0.3)) * out; if (a <= 0.01) return null;
    const [x, y] = project(f.ll[0], f.ll[1]); const k = 1.25 / s * (1.5 - 0.5 * a);
    return (<g key={f.i} transform={`translate(${x},${y}) scale(${k})`} opacity={a}>
      {f.k === 0 && <g><rect x={-11} y={-9} width={22} height={18} rx={3} fill="#1A1E26" stroke="#E9EEF5" strokeWidth={2.4} /><rect x={-7} y={-2} width={14} height={4} fill="#FF9A3C" /></g>}
      {f.k === 1 && <path d="M-24,0 L-15,-8 L-5,5 L5,-8 L15,5 L24,-2" fill="none" stroke="#0B0F17" strokeWidth={8} strokeLinejoin="round" strokeLinecap="round" />}
      {f.k === 1 && <path d="M-24,0 L-15,-8 L-5,5 L5,-8 L15,5 L24,-2" fill="none" stroke="#E9EEF5" strokeWidth={3.4} strokeLinejoin="round" strokeLinecap="round" />}
      {f.k === 2 && <g><circle r={8} fill="#1A1E26" stroke="#FF5A4D" strokeWidth={2.4} /><path d="M-4,-4 L4,4 M4,-4 L-4,4" stroke="#FF5A4D" strokeWidth={2.4} /></g>}
    </g>);
  })}</g>);
};
const RELIEF_FILES = ['relief.jpg', 'relief_rz.jpg'];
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

  const enemy = polyD(polyAt(ENEMY_PH, FRONT_TL, t));
  const wedges = WEDGES.filter(w => t >= w.on[0] && t <= w.on[1]).map(w => polyD(polyAt(w.ph, w.tl, t)));
  const detRz = boxIn(BOX_RZ) ? sstep(z, 2.6, 4.6) : 0;
  const glowK = 1 - sstep(t, FIN_T + 1.0, FIN_T + 4.0) * 0.5;
  const salA = tlAt(SAL_TL, t), railA = tlAt(RAIL_TL, t);
  const lakeMin = 3.2, riverMin = 18;

  return (
    <Cam.Provider value={{s}}>
      <div style={{position: 'absolute', inset: 0}}>
        <svg width={W} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
          <defs>
            <clipPath id="enemyC" clipPathUnits="userSpaceOnUse"><path d={enemy} /></clipPath>
            <clipPath id="landC" clipPathUnits="userSpaceOnUse"><path d={LAND_D} transform={T} /></clipPath>
            <linearGradient id="fadeTop" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={C.bg} stopOpacity="1" /><stop offset="1" stopColor={C.bg} stopOpacity="0" /></linearGradient>
            <linearGradient id="fadeBot" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={C.bg} stopOpacity="0" /><stop offset="1" stopColor={C.bg} stopOpacity="1" /></linearGradient>
          </defs>
          <g transform={T}><rect x={-3000} y={-3000} width={MAP_W + 6000} height={MAP_H + 6000} fill={C.sea} /></g>
          <g clipPath="url(#landC)">
            <g transform={T}>
              <rect x={-3000} y={-3000} width={MAP_W + 6000} height={MAP_H + 6000} fill={C.sov} />
              {/* линия фронта: свечение под заливкой */}
              <g fill="none" strokeLinejoin="round" strokeLinecap="round" opacity={glowK}>
                <path d={enemy} stroke={C.front} strokeWidth={sw(34)} opacity={0.16} />
                <path d={enemy} stroke={C.front} strokeWidth={sw(17)} opacity={0.34} />
                <path d={enemy} stroke={C.front} strokeWidth={sw(8.5)} opacity={0.98} />
              </g>
              <path d={enemy} fill={C.fin} />
              {/* прорывы внутрь выступа: свечение видно только на немецкой стороне, у горловины шва нет */}
              {wedges.length > 0 && <g clipPath="url(#enemyC)">
                <g fill="none" strokeLinejoin="round" strokeLinecap="round" opacity={glowK}>
                  {wedges.map((d, i) => <g key={'wg' + i}>
                    <path d={d} stroke={C.front} strokeWidth={sw(34)} opacity={0.16} />
                    <path d={d} stroke={C.front} strokeWidth={sw(17)} opacity={0.34} />
                    <path d={d} stroke={C.front} strokeWidth={sw(8.5)} opacity={0.98} />
                  </g>)}
                </g>
              </g>}
              {wedges.map((d, i) => <path key={'wf' + i} d={d} fill={C.sov} />)}
            </g>
          </g>
          <g transform={T}>
            <image href={staticFile('relief.jpg')} x={BOX_OV.x} y={BOX_OV.y} width={BOX_OV.w} height={BOX_OV.h} preserveAspectRatio="none" style={{mixBlendMode: 'overlay'}} opacity={0.97} />
            {detRz > 0.01 && <image href={staticFile('relief_rz.jpg')} x={BOX_RZ.x} y={BOX_RZ.y} width={BOX_RZ.w} height={BOX_RZ.h} preserveAspectRatio="none" style={{mixBlendMode: 'overlay'}} opacity={detRz} />}
            {/* озёра, реки, Днепр */}
            {LAKES.map((l, i) => (l.diag * s < lakeMin || !inView(l.bb)) ? null : <path key={'lk' + i} d={l.d} fill={C.sea} stroke={EDGE} strokeOpacity={0.55} strokeWidth={sw(0.8)} />)}
            <g fill="none" stroke={C.sea} strokeLinecap="round" strokeLinejoin="round" strokeWidth={sw(Math.min(3, 1.4 + z * 0.15))} opacity={0.95}>
              {RIVERS.map((r, i) => (r.diag * s < riverMin || !inView(r.bb)) ? null : <path key={'rv' + i} d={r.d} />)}
            </g>
            <path d={DNEPR_D + VAZUZA_D} fill="none" stroke={EDGE} strokeOpacity={0.45} strokeWidth={sw(Math.min(7, 4.5 + z * 0.25))} strokeLinecap="round" strokeLinejoin="round" />
            <path d={DNEPR_D + VAZUZA_D} fill="none" stroke="#2C68B8" strokeWidth={sw(Math.min(4.6, 2.8 + z * 0.2))} strokeLinecap="round" strokeLinejoin="round" />
            <path d={VOLGA_D} fill="none" stroke={EDGE} strokeOpacity={0.5} strokeWidth={sw(Math.min(12, 6 + z * 0.5))} strokeLinecap="round" strokeLinejoin="round" />
            <path d={VOLGA_D} fill="none" stroke="#2C68B8" strokeWidth={sw(Math.min(8.5, 4 + z * 0.4))} strokeLinecap="round" strokeLinejoin="round" />
            {/* железные дороги к выступу */}
            {railA > 0.01 && <g fill="none" strokeLinejoin="round" opacity={railA * 0.8}>{RAILS_D.map((d, i) => <g key={'rl' + i}>
              <path d={d} stroke={EDGE} strokeWidth={sw(6)} opacity={0.8} /><path d={d} stroke="#E9EEF5" strokeWidth={sw(3)} strokeDasharray={`${sw(12)} ${sw(10)}`} /></g>)}</g>}
            {/* выступ: пунктирный контур */}
            {salA > 0.01 && <path d={SAL_D} fill="#FFC531" fillOpacity={0.1 + 0.05 * Math.sin(t * 5)} stroke="#FFC531" strokeWidth={sw(5)} strokeDasharray={`${sw(18)} ${sw(12)}`} strokeDashoffset={sw(-t * 40)} strokeLinejoin="round" opacity={salA} />}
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
                  {p.x && pr >= 1 && (() => { const m = pointAt(p.pts as [number, number][], 0.45), k = Easing.out(Easing.back(2))(Math.min(1, Math.max(0, (t - p.from - p.dur) / 0.35))); return <g transform={`translate(${m.x},${m.y}) scale(${k / s})`}><circle r={34} fill="rgba(5,8,15,.92)" stroke="#FF5A4D" strokeWidth={7} /><path d="M-14,-14 L14,14 M14,-14 L-14,14" stroke="#FF5A4D" strokeWidth={9} strokeLinecap="round" /></g>; })()}
                </g>
              );
            })}
            <Forts t={t} s={s} />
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
        </svg>
        {/* подписи постоянного размера */}
        {LABELS.map((l, i) => {
          const za = sstep(z, l.z[0] - 0.5, l.z[0]) * (1 - sstep(z, l.z[1], l.z[1] + 0.5)); if (za < 0.02) return null;
          const [x, y] = project(l.at[0], l.at[1]); const X = W / 2 + (x - cam.cx) * s, Y = CY + (y - cam.cy) * s;
          if (X < -300 || X > W + 300 || Y < -100 || Y > 2020) return null;
          return <div key={'l' + i} style={{position: 'absolute', left: X, top: Y, transform: 'translate(-50%, -50%)', fontFamily: FONT, fontWeight: 800, fontSize: Math.max(16, l.sz || 22), letterSpacing: 3, opacity: za,
            color: 'rgba(201,212,238,.7)', textShadow: '0 0 4px #05080F, 0 0 2px #05080F', whiteSpace: 'nowrap', pointerEvents: 'none'}}>{l.t}</div>;
        })}
        {/* армии и фронты */}
        {CHIPS.map((m, i) => {
          if (t < m.from || t > m.to) return null;
          const [x, y] = project(m.at[0], m.at[1]); const X = W / 2 + (x - cam.cx) * s, Y = CY + (y - cam.cy) * s;
          const a = Math.min(1, (t - m.from) / 0.3, (m.to - t) / 0.3), col = m.ours ? '#FF6A5A' : '#B8BFCC';
          return <div key={'a' + i} style={{position: 'absolute', left: X, top: Y, transform: `translate(-50%,-50%) scale(${0.7 + 0.3 * a})`, opacity: a, padding: '6px 18px', borderRadius: 12, background: 'rgba(5,8,15,.92)',
            border: `4px solid ${col}`, fontFamily: FONT, fontWeight: 900, fontSize: 32, color: '#fff', whiteSpace: 'nowrap', pointerEvents: 'none'}}>{m.n}</div>;
        })}
        {POINTERS.map((m, i) => {
          if (t < m.from || t > m.to) return null;
          const [x, y] = project(m.at[0], m.at[1]); const X = W / 2 + (x - cam.cx) * s, Y = CY + (y - cam.cy) * s;
          return <div key={'pt' + i} style={{position: 'absolute', left: X, top: Y, transform: 'translate(-50%, -50%)', opacity: Math.min(1, (t - m.from) / 0.4, (m.to - t) / 0.4), fontFamily: FONT, fontWeight: 900, fontSize: 34, color: '#FFC531', textShadow: '0 0 8px #05080F, 0 0 3px #05080F', whiteSpace: 'nowrap', pointerEvents: 'none'}}>{m.text}</div>;
        })}
        {RULERS.map((r, i) => {
          if (t < r.from || t > r.to) return null;
          const g = gapAt(t); if (r.dyn && g < 1) return null;
          const a = Math.min(1, (t - r.from) / 0.4, (r.to - t) / 0.4);
          const A = r.dyn ? tipAt(t) : r.a, B = r.dyn ? CITY.moscow : r.b;
          const [ax, ay] = project(A[0], A[1]), [bx, by] = project(B[0], B[1]);
          const X1 = W / 2 + (ax - cam.cx) * s, Y1 = CY + (ay - cam.cy) * s, X2 = W / 2 + (bx - cam.cx) * s, Y2 = CY + (by - cam.cy) * s;
          const txt = r.dyn ? `${Math.round(g)} КМ` : r.label!;
          const L = Math.hypot(X2 - X1, Y2 - Y1); if (L < 30) return null;   // у «живой» линейки число показывает панель
          const ang = Math.atan2(Y2 - Y1, X2 - X1) * 180 / Math.PI, vert = Math.abs(ang) > 45;
          const MX = (X1 + X2) / 2, MY = (Y1 + Y2) / 2;
          return <React.Fragment key={'r' + i}><div style={{position: 'absolute', left: X1, top: Y1, width: L, height: 0, transform: `rotate(${ang}deg)`, transformOrigin: '0 0', opacity: a, pointerEvents: 'none'}}>
            <div style={{position: 'absolute', left: 0, right: 0, top: -2, height: 4, background: '#FFC531', boxShadow: '0 0 0 2px rgba(5,8,15,.8)'}} />
            <div style={{position: 'absolute', left: -2, top: -16, width: 4, height: 32, background: '#FFC531', boxShadow: '0 0 0 2px rgba(5,8,15,.8)'}} />
            <div style={{position: 'absolute', right: -2, top: -16, width: 4, height: 32, background: '#FFC531', boxShadow: '0 0 0 2px rgba(5,8,15,.8)'}} />
          </div>
          {!r.dyn && <div style={{position: 'absolute', left: MX + (vert ? 28 : 0), top: MY + (vert ? 0 : -34), transform: vert ? 'translate(0,-50%)' : 'translate(-50%,-100%)', opacity: a, background: 'rgba(5,8,15,.92)', border: '3px solid #FFC531', borderRadius: 10,
            padding: '2px 14px', fontFamily: FONT, fontWeight: 900, fontSize: 44, color: '#FFC531', whiteSpace: 'nowrap', pointerEvents: 'none'}}>{txt}</div>}</React.Fragment>;
        })}
        {MARKERS.map((m, i) => {
          if (t < m.from || t > m.to) return null;
          const [x, y] = project(m.at[0], m.at[1]); const X = W / 2 + (x - cam.cx) * s, Y = CY + (y - cam.cy) * s;
          const a = Easing.out(Easing.cubic)(Math.min(1, (t - m.from) / 0.5)) * Math.min(1, (m.to - t) / 0.5);
          const hw = m.label.length * 9.8 + 18;
          const dx = m.side === 'right' ? hw : m.side === 'left' ? -hw : 0;
          const over = Math.max(0, X + dx + hw - (W - 6), 6 - (X + dx - hw)), vis = Math.max(0, 1 - over / 50); if (vis <= 0) return null;   // подпись не режется краем кадра
          return <div key={'m' + i} style={{position: 'absolute', left: X + dx, top: Y - 56, transform: 'translateX(-50%)', height: 38, lineHeight: '38px', padding: '0 14px', borderRadius: 8,
            background: 'rgba(5,8,15,.92)', fontFamily: FONT, fontWeight: 800, fontSize: 24, color: m.color && m.color !== '#FFFFFF' ? m.color : '#fff', whiteSpace: 'nowrap', opacity: a * vis, pointerEvents: 'none'}}>{m.label}</div>;
        })}
      </div>
    </Cam.Provider>
  );
};
