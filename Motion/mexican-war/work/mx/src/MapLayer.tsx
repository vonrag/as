import {oldT, oldTSmooth} from './warp';
import React, {createContext, useEffect, useState} from 'react';
import {interpolate, Easing, useCurrentFrame, useVideoConfig, staticFile, delayRender, continueRender} from 'remotion';
import {
  project, MAP_W, MAP_H, COUNTRY_D, LAKES, RIVERS, US_D, MX_D, STATES_ALL_D, STATE_D, STATE_CENTER, CSA_D, SLAVE_D, CSA_LINE_D, SLAVE_LINE_D,
  M45N_D, W1_D, W2_D, GADS_D, STRIP_D, NEWB_D, NUECES_D, RG_D, NPH, NCHAIN, BOX_OV, BOX_TX, BOX_CEN, BOX_SW, KM_PER_UNIT_EQ,
} from './geo';
import type {BB} from './geo';
import {CAM, plateShift, PATHS, TRAILS, RINGS, POLYS, MARKERS, FRONT_TL, LABELS, FLASHES, REWIND_T, TREATY_T, FLASH_FWD} from './data';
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
    // фото-плашка: карта уезжает вниз; на общих планах (z<1.4) сдвиг отключается плавно
    const cyShift = c.cy - plateShift(Math.max(0, t + (k / N) * R)) * sstep(Math.exp(c.lz), 1.4, 2.8) / sc;
    sw += w; ax += clamp(c.cx, W / 2 / sc, MAP_W - W / 2 / sc) * w; ay += clamp(cyShift, 0, MAP_H) * w; lz += c.lz * w;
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

// ── фронт Тейлора: смесь фаз NPH; фаза — непрерывная функция времени (FRONT_TL) ──
function phaseAt(t: number): number {
  let i = 0;
  while (i < FRONT_TL.length - 1 && FRONT_TL[i + 1].t <= t) i++;
  const a = FRONT_TL[i], b = FRONT_TL[Math.min(i + 1, FRONT_TL.length - 1)];
  const u = b.t === a.t ? 0 : Math.min(1, Math.max(0, (t - a.t) / (b.t - a.t)));
  return a.f + (b.f - a.f) * (u * u * (3 - 2 * u));
}
function frontAt(t: number): [number, number][] {
  const ph = phaseAt(t), i0 = Math.min(NPH.length - 2, Math.floor(ph)), u = ph - i0;
  const A = NPH[i0], B = NPH[i0 + 1];
  return A.map((p, k): [number, number] => [p[0] + (B[k][0] - p[0]) * u, p[1] + (B[k][1] - p[1]) * u]);
}
const f2 = (v: number) => (Math.round(v * 100) / 100).toString();
const sstep = (z: number, a: number, b: number) => { const u = Math.min(1, Math.max(0, (z - a) / (b - a))); return u * u * (3 - 2 * u); };
const hex = (c: string) => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
const lerpHex = (a: string, b: string, u: number) => { const A = hex(a), B = hex(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * u)).join(',')})`; };
const OTHERS = Object.keys(COUNTRY_D).filter(k => k !== 'US' && k !== 'MX');
const EDGE = '#05080F';
const NCHAIN_D = NCHAIN.map(p => { const q = project(p[0], p[1]); return f2(q[0]) + ',' + f2(q[1]); }).join('L');
const CESS_EDGE: [number, number][] = [[-124.4, 42.0], [-106.3, 42.0], [-106.3, 37.0], [-103.0, 37.0], [-103.0, 32.0], [-106.6, 32.0]];
const CESS_EDGE_D = 'M' + CESS_EDGE.map(p => { const q = project(p[0], p[1]); return f2(q[0]) + ',' + f2(q[1]); }).join('L');

// растры рельефа грузятся до первого кадра (SVG <image> сам Remotion не ждёт)
const RELIEF_FILES = ['relief.jpg', 'relief_tx.jpg', 'relief_cen.jpg', 'relief_sw.jpg'];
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
  const hookA = 1 - sstep(t, REWIND_T, REWIND_T + 0.9);                 // хук: карта показана в состоянии 2 февраля 1848
  const treatyA = sstep(t, TREATY_T, TREATY_T + 3.6);                    // договор: уступка закрашивается
  const cess = Math.max(hookA, treatyA);
  const cessCol = lerpHex(C.sovHot, C.sov, t < 50 ? 0 : sstep(t, TREATY_T + 2, TREATY_T + 9));   // свежезахваченное — ярче, потом «остывает»
  const flashFwd = sstep(t, FLASH_FWD.from, FLASH_FWD.from + 0.6) * (1 - sstep(t, FLASH_FWD.to, FLASH_FWD.to + 0.6));
  const civil = sstep(t, 143.0, 143.9);
  const csaA = Math.max(flashFwd, civil);
  const newB = Math.max(hookA * (1 - 0.0), treatyA) * (1 - 0.0);
  const w1 = sstep(t, 70.2, 70.9), w2 = sstep(t, 72.3, 73.0);
  const wSettle = sstep(t, 71.6, 75.0);
  const hotMix = (u: number) => lerpHex(C.sovHot, C.sov, u);
  const polkA = sstep(t, 32.8, 33.6) * (1 - sstep(t, 39.0, 39.8));
  const stripA = sstep(t, 28.0, 28.8) * (1 - sstep(t, 44.4, 45.2));
  const nueA = sstep(t, 26.0, 26.8) * (1 - sstep(t, 51.5, 52.5));
  const rgA = sstep(t, 28.8, 29.6) * (1 - sstep(t, 51.5, 52.5));
  const slaveA = sstep(t, 118.2, 119.2) * (1 - sstep(t, 130.0, 131.0));
  const revert = 1 - sstep(t, TREATY_T + 0.5, TREATY_T + 3.0);          // после мира оккупированные зоны Мексики снова мексиканские
  const wedgeA = sstep(t, 60.2, 61.2) * revert;
  const fr = frontAt(t);
  const P = fr.map(p => project(p[0], p[1]));
  const frontD = 'M' + P.map(p => f2(p[0]) + ',' + f2(p[1])).join('L');
  const ring = frontD + 'L' + NCHAIN_D + 'Z';
  const detTx = boxIn(BOX_TX) ? sstep(z, 2.0, 3.4) : 0;
  const detCen = boxIn(BOX_CEN) ? sstep(z, 2.0, 3.4) : 0;
  const detSw = boxIn(BOX_SW) ? sstep(z, 2.0, 3.4) : 0;
  const lakeMin = 3.2, riverMin = 22;
  const labelA = (l: {z: [number, number]; from?: number; to?: number}) => {
    let a = Math.min(1, Math.max(0, Math.log(z / l.z[0]) / 0.35)) * Math.min(1, Math.max(0, Math.log(l.z[1] / z) / 0.35));
    if (l.from !== undefined && l.to !== undefined) a *= Math.min(1, Math.max(0, (t - l.from) / 0.5)) * Math.min(1, Math.max(0, (l.to - t) / 0.5));
    return a;
  };
  const sw = (px: number) => px / s;
  const glow = (d: string, col: string, w: number, op: number, dash?: string) => (
    <g fill="none" strokeLinejoin="round" strokeLinecap="round" opacity={op}>
      <path d={d} stroke={col} strokeWidth={sw(w * 4.4)} opacity={0.14} strokeDasharray={dash} />
      <path d={d} stroke={col} strokeWidth={sw(w * 2.2)} opacity={0.3} strokeDasharray={dash} />
      <path d={d} stroke={col} strokeWidth={sw(w)} opacity={0.98} strokeDasharray={dash} />
    </g>
  );

  return (
    <Cam.Provider value={{s}}>
      <div style={{position: 'absolute', inset: 0}}>
        <svg width={W} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
          <defs>
            <clipPath id="usClip"><path d={US_D} /></clipPath>
            <clipPath id="mxClip"><path d={MX_D} /></clipPath>
            <linearGradient id="fadeTop" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={C.bg} stopOpacity="1" /><stop offset="1" stopColor={C.bg} stopOpacity="0" /></linearGradient>
            <linearGradient id="fadeBot" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={C.bg} stopOpacity="0" /><stop offset="1" stopColor={C.bg} stopOpacity="1" /></linearGradient>
          </defs>
          <g transform={`translate(${W / 2},${CY}) scale(${s}) translate(${-cam.cx},${-cam.cy})`}>
            {/* море */}
            <rect x={-3000} y={-3000} width={MAP_W + 6000} height={MAP_H + 6000} fill={C.sea} />
            {/* соседи — нейтральные */}
            {OTHERS.map(id => <path key={id} d={COUNTRY_D[id]} fill={C.neu} stroke={EDGE} strokeOpacity={0.8} strokeWidth={sw(1.2)} strokeLinejoin="round" />)}
            {/* Мексика — графит, США — красные */}
            <path d={MX_D} fill={C.fin} stroke={EDGE} strokeOpacity={0.85} strokeWidth={sw(1.2)} strokeLinejoin="round" />
            <path d={US_D} fill={C.sov} stroke={EDGE} strokeOpacity={0.85} strokeWidth={sw(1.2)} strokeLinejoin="round" />

            {/* всё, что внутри современных США */}
            <g clipPath="url(#usClip)">
              <path d={M45N_D} fill={C.fin} />
              {w1 > 0.01 && <path d={W1_D} fill={hotMix(wSettle)} opacity={w1} />}
              {w2 > 0.01 && <path d={W2_D} fill={hotMix(wSettle)} opacity={w2} />}
              {cess > 0.01 && <path d={M45N_D} fill={cessCol} opacity={cess} />}
              <path d={GADS_D} fill={C.fin} />
              {polkA > 0.01 && <path d={M45N_D} fill={C.accent} opacity={0.2 * polkA} />}
              {slaveA > 0.01 && <path d={SLAVE_D} fill="#000" opacity={0.34 * slaveA} />}
              {csaA > 0.01 && <path d={CSA_D} fill={C.fin} opacity={0.97 * csaA} />}
              {stripA > 0.01 && <path d={STRIP_D} fill={C.accent} opacity={0.24 * stripA} />}
              {FLASHES.map((f, i) => {
                if (t < f.from || t > f.to) return null;
                const a = Math.min(1, (t - f.from) / 0.25) * Math.min(1, (f.to - t) / 0.35) * (0.62 + 0.18 * Math.sin(t * 12));
                return <path key={'fl' + i} d={f.st.map(k => STATE_D[k]).join('')} fill={C.accent} opacity={a} />;
              })}
            </g>

            {/* оккупированные зоны Мексики */}
            <g clipPath="url(#mxClip)">
              {wedgeA > 0.01 && <path d={ring} fill={C.sovHot} opacity={0.94 * wedgeA} />}
              {TRAILS.map((tr, i) => {
                if (t < tr.from) return null;
                const pr = ease(Math.min(1, (t - tr.from) / tr.dur));
                const q = pointAt(tr.pts, pr);
                return (<g key={'tr' + i} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={revert}>
                  <path d={q.d} stroke={C.front} strokeWidth={tr.w * 1.9} opacity={0.2} />
                  <path d={q.d} stroke={C.sovHot} strokeWidth={tr.w} opacity={0.96} />
                </g>);
              })}
            </g>

            {/* рельеф: overlay по суше (море нейтрально-серое) + слои детализации */}
            <image href={staticFile('relief.jpg')} x={BOX_OV.x} y={BOX_OV.y} width={BOX_OV.w} height={BOX_OV.h} preserveAspectRatio="none" style={{mixBlendMode: 'overlay'}} opacity={0.97} />
            {detTx > 0.01 && <image href={staticFile('relief_tx.jpg')} x={BOX_TX.x} y={BOX_TX.y} width={BOX_TX.w} height={BOX_TX.h} preserveAspectRatio="none" style={{mixBlendMode: 'overlay'}} opacity={detTx} />}
            {detCen > 0.01 && <image href={staticFile('relief_cen.jpg')} x={BOX_CEN.x} y={BOX_CEN.y} width={BOX_CEN.w} height={BOX_CEN.h} preserveAspectRatio="none" style={{mixBlendMode: 'overlay'}} opacity={detCen} />}
            {detSw > 0.01 && <image href={staticFile('relief_sw.jpg')} x={BOX_SW.x} y={BOX_SW.y} width={BOX_SW.w} height={BOX_SW.h} preserveAspectRatio="none" style={{mixBlendMode: 'overlay'}} opacity={detSw} />}

            {/* озёра и реки */}
            {LAKES.map((l, i) => (l.diag * s < lakeMin || !inView(l.bb)) ? null : <path key={'lk' + i} d={l.d} fill={C.sea} stroke={EDGE} strokeOpacity={0.55} strokeWidth={sw(0.8)} />)}
            <g fill="none" stroke={C.sea} strokeLinecap="round" strokeLinejoin="round" strokeWidth={sw(Math.min(2.6, 1 + z * 0.12))} opacity={0.9}>
              {RIVERS.map((r, i) => (r.diag * s < riverMin || !inView(r.bb)) ? null : <path key={'rv' + i} d={r.d} />)}
            </g>
            {/* границы штатов — тонкие тёмные линии */}
            <path d={STATES_ALL_D} fill="none" stroke={EDGE} strokeOpacity={0.4} strokeWidth={sw(0.9)} strokeLinejoin="round" />

            {/* рубеж Полка: край территории, на которую он нацелился */}
            {polkA > 0.01 && <path d={CESS_EDGE_D} fill="none" stroke={C.accent} strokeWidth={sw(4)} strokeDasharray={`${sw(16)} ${sw(10)}`} strokeLinecap="round" opacity={0.95 * polkA} />}
            {/* полоса Нуэсес — Рио-Гранде */}
            {stripA > 0.01 && <path d={STRIP_D} fill="none" stroke={C.accent} strokeWidth={sw(3.5)} strokeDasharray={`${sw(14)} ${sw(9)}`} strokeLinejoin="round" opacity={0.95 * stripA} />}
            {nueA > 0.01 && glow(NUECES_D, '#E9ECF2', 3.6, nueA)}
            {rgA > 0.01 && glow(RG_D, C.front, 3.6, rgA)}
            {/* граница 1848 — свечение */}
            {newB > 0.01 && glow(NEWB_D, C.front, 3.2, newB)}
            {/* фронт Тейлора */}
            {wedgeA > 0.01 && glow(frontD, C.front, 3.4, wedgeA)}
            {/* линия «Конфедерация / Союз» и граница рабовладельческих штатов */}
            {csaA > 0.01 && glow(CSA_LINE_D, C.front, 3.6, csaA)}
            {slaveA > 0.01 && glow(SLAVE_LINE_D, C.accent, 3.4, slaveA)}

            {/* подписи */}
            {LABELS.map((l, i) => { const a = labelA(l); if (a < 0.02) return null; const [x, y] = project(l.at[0], l.at[1]); return (
              <text key={'l' + i} transform={`translate(${x},${y}) rotate(${l.rot || 0}) scale(${1 / s})`} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={l.sz || 22} letterSpacing={3}
                fill={l.fill || '#C9D4EE'} fillOpacity={(l.fill ? 0.95 : 0.62) * a} stroke="#05080F" strokeOpacity={0.7 * a} strokeWidth={4} paintOrder="stroke">{l.t}</text>); })}
            {/* подписи вспышек (штаты) */}
            {FLASHES.map((f, i) => {
              if (!f.label || t < f.from || t > f.to) return null;
              const a = Math.min(1, (t - f.from) / 0.25) * Math.min(1, (f.to - t) / 0.35);
              const [x, y] = project((f.at || STATE_CENTER[f.st[0]])[0], (f.at || STATE_CENTER[f.st[0]])[1]);
              return <text key={'fb' + i} transform={`translate(${x},${y}) scale(${1 / s})`} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={30} letterSpacing={3} fill="#fff" stroke="#05080F" strokeWidth={6} paintOrder="stroke" opacity={a}>{f.label}</text>;
            })}

            {/* зоны */}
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
              return (
                <g key={i} opacity={o}>
                  {!dash && <path d={q.d} fill="none" stroke={p.color} strokeWidth={w * 2.2} opacity={0.3} strokeLinecap="round" strokeLinejoin="round" />}
                  <path d={q.d} fill="none" stroke={p.color} strokeWidth={w} strokeLinecap={dash ? 'butt' : 'round'} strokeLinejoin="round" strokeDasharray={dash} />
                  {p.arrow && <polygon points={`${ah},0 ${-ah * 0.7},${-ah * 0.75} ${-ah * 0.7},${ah * 0.75}`} fill={p.color} transform={`translate(${q.x},${q.y}) rotate(${q.ang * 180 / Math.PI})`} />}
                </g>
              );
            })}
            {/* кольца вокруг захваченной столицы */}
            {RINGS.map((r, i) => {
              if (t < r.from || t > r.to + 0.6) return null;
              const [x, y] = project(r.at[0], r.at[1]);
              const rr = r.km / (KM_PER_UNIT_EQ * Math.cos(r.at[1] * Math.PI / 180));
              const grow = Easing.out(Easing.cubic)(Math.min(1, (t - r.from) / 0.9));
              const o = Math.min(1, (r.to + 0.6 - t) / 0.6), pulse = 0.78 + 0.22 * Math.sin(t * 5 + i * 2);
              return (<g key={'ri' + i} opacity={o}>
                <circle cx={x} cy={y} r={rr * grow} fill={r.color} fillOpacity={0.14} />
                <circle cx={x} cy={y} r={rr * grow} fill="none" stroke={r.color} strokeWidth={sw(3.5)} strokeDasharray={`${sw(14)} ${sw(9)}`} opacity={pulse} />
              </g>);
            })}
            {/* метки */}
            {MARKERS.map((m, i) => {
              if (t < m.from || t > m.to) return null;
              const [x, y] = project(m.at[0], m.at[1]);
              const a = Easing.out(Easing.cubic)(Math.min(1, (t - m.from) / 0.5)) * Math.min(1, (m.to - t) / 0.5);
              const ph = ((t - m.from) * 0.8) % 1; // кольцо: плавно нарастает и гаснет, без резкого сброса
              const ringA = Math.min(1, ph * 6) * (1 - ph) * 0.8;
              const col = m.color || '#FFFFFF';
              const hw = m.label.length * 9.8 + 18;
              const dx = m.side === 'right' ? hw : m.side === 'left' ? -hw : 0;
              return (
                <g key={i} opacity={a} transform={`translate(${x},${y})`}>
                  <circle r={(10 + ph * 34) / s} fill="none" stroke={col} strokeWidth={3 / s} opacity={ringA} />
                  <circle r={7 / s} fill={col} stroke={C.bg} strokeWidth={2 / s} />
                  <g transform={`translate(0,${-26 / s}) scale(${1 / s})`}>
                    <g transform={`translate(${dx},0)`}>
                      <rect x={-hw} y={-30} width={hw * 2} height={38} rx={8} fill="#05080F" opacity={0.92} />
                      <text x={0} y={-3} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={24} fill="#fff">{m.label}</text>
                    </g>
                  </g>
                </g>
              );
            })}
            {/* края карты: плавный уход в фон */}
            <rect x={-3000} y={-3000} width={MAP_W + 6000} height={3000} fill={C.bg} />
            <rect x={-3000} y={MAP_H} width={MAP_W + 6000} height={3000} fill={C.bg} />
            <rect x={-3000} y={0} width={MAP_W + 6000} height={110 / s} fill="url(#fadeTop)" />
            <rect x={-3000} y={MAP_H - 110 / s} width={MAP_W + 6000} height={110 / s} fill="url(#fadeBot)" />
          </g>
        </svg>
      </div>
    </Cam.Provider>
  );
};
