import {oldT, oldTSmooth} from './warp';
import React, {createContext, useEffect, useState} from 'react';
import {interpolate, Easing, useCurrentFrame, useVideoConfig, staticFile, delayRender, continueRender} from 'remotion';
import {
  project, MAP_W, MAP_H, COUNTRY_D, LAKES, RIVERS, RU_D, FI_D, Z_PET_D, Z_SAL_D, Z_LAD_D, HANKO_D, NEWB_D, MANN_D,
  BOX_OV, BOX_FIN, BOX_ISTH, B39, FRONT_PH, LAK_I,
} from './geo';
import type {BB} from './geo';
import {CAM, plateShift, PATHS, RINGS, POLYS, MARKERS, FRONT_TL, LABELS, CEDED_FLASH, PEACE_T, GER_T, BALT_T} from './data';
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

// ── фронт: смесь фаз FRONT_PH; фаза — непрерывная функция времени (FRONT_TL) ──
function phaseAt(t: number): number {
  let i = 0;
  while (i < FRONT_TL.length - 1 && FRONT_TL[i + 1].t <= t) i++;
  const a = FRONT_TL[i], b = FRONT_TL[Math.min(i + 1, FRONT_TL.length - 1)];
  const u = b.t === a.t ? 0 : Math.min(1, Math.max(0, (t - a.t) / (b.t - a.t)));
  return a.f + (b.f - a.f) * (u * u * (3 - 2 * u));
}
function frontAt(t: number): [number, number][] {
  const ph = phaseAt(t), i0 = Math.min(FRONT_PH.length - 2, Math.floor(ph)), u = ph - i0;
  const A = FRONT_PH[i0], B = FRONT_PH[i0 + 1];
  return A.map((p, k): [number, number] => [p[0] + (B[k][0] - p[0]) * u, p[1] + (B[k][1] - p[1]) * u]);
}
const f2 = (v: number) => (Math.round(v * 100) / 100).toString();
const sstep = (z: number, a: number, b: number) => { const u = Math.min(1, Math.max(0, (z - a) / (b - a))); return u * u * (3 - 2 * u); };
const hex = (c: string) => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
const lerpHex = (a: string, b: string, u: number) => { const A = hex(a), B = hex(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * u)).join(',')})`; };
const colorOf = (id: string, t: number): string => {
  if (id === 'RU' || id === 'BY' || id === 'UA') return C.sov;
  if (id === 'FI') return C.fin;
  if (id === 'EE' || id === 'LV' || id === 'LT') return lerpHex(C.neu, C.sov, sstep(t, BALT_T, BALT_T + 1.8));
  if (id === 'DE' || id === 'KGD' || id === 'PL' || id === 'CZ' || id === 'AT' || id === 'DK' || id === 'NO') return lerpHex(C.neu, C.fin, sstep(t, GER_T, GER_T + 1.8));
  return C.neu;
};
const REDS = ['BY', 'UA', 'RU'];
const OTHERS = Object.keys(COUNTRY_D).filter(k => !REDS.includes(k) && k !== 'FI');
const EDGE = '#05080F';
const KM_PER_UNIT_EQ = 6371 / 1508;

const Flame: React.FC<{x: number; y: number; k: number; t: number; s: number; r?: number}> = ({x, y, k, t, s, r = 1}) => {
  const fl = 0.75 + 0.25 * Math.sin(t * 11 + k * 2.1);
  const ox = ((k % 3) - 1) * 9 * r / s, oy = (((k + 1) % 3) - 1) * 9 * r / s - (4 + 5 * Math.abs(Math.sin(t * 4 + k))) * r / s;
  return (<g transform={`translate(${x + ox},${y + oy})`}>
    <circle r={22 * fl * r / s} fill="#FF6A1A" opacity={0.28} />
    <circle r={11 * fl * r / s} fill="#FF6A1A" opacity={0.9} />
    <circle r={5 * fl * r / s} fill="#FFE08A" />
  </g>);
};

// ломаная без «участка по воде»: вершины a..b (Ладога) отбрасываются, после них начинается новый подпуть
function linesD(P: [number, number][], a: number, b: number) {
  let d = '';
  P.forEach((p, i) => {
    if (i >= a && i <= b) return;
    d += (i === 0 || i - 1 === b ? 'M' : 'L') + f2(p[0]) + ',' + f2(p[1]);
  });
  return d;
}

// растры рельефа грузятся до первого кадра (SVG <image> сам Remotion не ждёт)
const RELIEF_FILES = ['relief.jpg', 'relief_fin.jpg', 'relief_isth.jpg'];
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
  const fr = frontAt(t);
  const P = fr.map(p => project(p[0], p[1]));
  const ring = 'M' + P.map(p => f2(p[0]) + ',' + f2(p[1])).join('L') + 'L' + B39.slice().reverse().map(p => { const q = project(p[0], p[1]); return f2(q[0]) + ',' + f2(q[1]); }).join('L') + 'Z';
  const frontD = linesD(P, LAK_I[0], LAK_I[1]);
  const flash = Math.max(0, Math.min(1, Math.min((t - CEDED_FLASH.from) / 0.6, (CEDED_FLASH.to - t) / 0.6)));
  const peaceOut = (1 - sstep(t, 116.2, 118.2)) * (1 - flash);   // фронт и клин растворяются после мира (и на время «флешфорварда»)
  const flashP = flash * (0.8 + 0.2 * Math.sin(t * 9));      // «получит больше земли»: уступленное мигает красным
  const ceded = sstep(t, PEACE_T, PEACE_T + 4.2);              // после мира уступленные земли закрашиваются
  const hanko = sstep(t, 123.2, 124.2);
  const newB = Math.max(sstep(t, PEACE_T, PEACE_T + 1.8), flashP * 0.95);
  const wedgeA = 0.94 * peaceOut;
  const manA = sstep(t, 88.4, 89.4) * (1 - sstep(t, 104.0, 105.0));
  const detFin = boxIn(BOX_FIN) ? sstep(z, 1.8, 3.2) : 0;
  const detIsth = boxIn(BOX_ISTH) ? sstep(z, 4.5, 8) : 0;
  const lakeMin = 3.2, riverMin = 22;
  const labelA = (l: {z: [number, number]}) => Math.min(1, Math.max(0, Math.log(z / l.z[0]) / 0.35)) * Math.min(1, Math.max(0, Math.log(l.z[1] / z) / 0.35));
  const sw = (px: number) => px / s;

  return (
    <Cam.Provider value={{s}}>
      <div style={{position: 'absolute', inset: 0}}>
        <svg width={W} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
          <defs>
            <clipPath id="rusClip"><path d={RU_D} /></clipPath>
            <clipPath id="finClip"><path d={FI_D} /></clipPath>
            <clipPath id="zonesClip"><path d={Z_PET_D} /><path d={Z_SAL_D} /><path d={Z_LAD_D} /></clipPath>
            <linearGradient id="fadeTop" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={C.bg} stopOpacity="1" /><stop offset="1" stopColor={C.bg} stopOpacity="0" /></linearGradient>
            <linearGradient id="fadeBot" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={C.bg} stopOpacity="0" /><stop offset="1" stopColor={C.bg} stopOpacity="1" /></linearGradient>
          </defs>
          <g transform={`translate(${W / 2},${CY}) scale(${s}) translate(${-cam.cx},${-cam.cy})`}>
            {/* море */}
            <rect x={-3000} y={-3000} width={MAP_W + 6000} height={MAP_H + 6000} fill={C.sea} />
            {/* красные: СССР (с БССР и УССР) — без обводки */}
            {REDS.map(id => <path key={id} d={COUNTRY_D[id]} fill={colorOf(id, t)} />)}
            {/* Финляндия 1939 = современная + уступленные зоны (режутся по суше России) */}
            <path d={FI_D} fill={C.fin} />
            <g clipPath="url(#rusClip)">
              <path d={Z_PET_D} fill={C.fin} /><path d={Z_SAL_D} fill={C.fin} /><path d={Z_LAD_D} fill={C.fin} />
              {flashP > 0.01 && <><path d={Z_SAL_D} fill={C.accent} opacity={flashP * 0.62} /><path d={Z_LAD_D} fill={C.accent} opacity={flashP * 0.62} /></>}
              {ceded > 0.01 && <><path d={Z_SAL_D} fill={C.sov} opacity={ceded} /><path d={Z_LAD_D} fill={C.sov} opacity={ceded} /></>}
            </g>
            {/* продвижение Красной Армии — клин между границей и фронтом, только по суше Финляндии 1939 г. */}
            {wedgeA > 0.01 && (
              <g opacity={wedgeA}>
                <g clipPath="url(#finClip)"><path d={ring} fill={C.sovHot} /></g>
                <g clipPath="url(#rusClip)"><g clipPath="url(#zonesClip)"><path d={ring} fill={C.sovHot} /></g></g>
              </g>
            )}
            {/* аренда Ханко */}
            {hanko > 0.01 && <g clipPath="url(#finClip)"><path d={HANKO_D} fill={C.sovHot} opacity={hanko} /></g>}
            {/* остальные страны */}
            {OTHERS.map(id => <path key={id} d={COUNTRY_D[id]} fill={colorOf(id, t)} stroke={EDGE} strokeOpacity={0.8} strokeWidth={sw(1.2)} strokeLinejoin="round" />)}

            {/* рельеф: overlay по суше (море нейтрально-серое) + слои детализации */}
            <image href={staticFile('relief.jpg')} x={BOX_OV.x} y={BOX_OV.y} width={BOX_OV.w} height={BOX_OV.h} preserveAspectRatio="none" style={{mixBlendMode: 'overlay'}} opacity={0.97} />
            {detFin > 0.01 && <image href={staticFile('relief_fin.jpg')} x={BOX_FIN.x} y={BOX_FIN.y} width={BOX_FIN.w} height={BOX_FIN.h} preserveAspectRatio="none" style={{mixBlendMode: 'overlay'}} opacity={detFin} />}
            {detIsth > 0.01 && <image href={staticFile('relief_isth.jpg')} x={BOX_ISTH.x} y={BOX_ISTH.y} width={BOX_ISTH.w} height={BOX_ISTH.h} preserveAspectRatio="none" style={{mixBlendMode: 'overlay'}} opacity={detIsth} />}

            {/* озёра и реки */}
            {LAKES.map((l, i) => (l.diag * s < lakeMin || !inView(l.bb)) ? null : <path key={'lk' + i} d={l.d} fill={C.sea} stroke={EDGE} strokeOpacity={0.55} strokeWidth={sw(0.8)} />)}
            <g fill="none" stroke={C.sea} strokeLinecap="round" strokeLinejoin="round" strokeWidth={sw(Math.min(2.6, 1 + z * 0.12))} opacity={0.9}>
              {RIVERS.map((r, i) => (r.diag * s < riverMin || !inView(r.bb)) ? null : <path key={'rv' + i} d={r.d} />)}
            </g>

            {/* граница 1939 г.: тонкая тёмная линия (без участка по воде Ладоги) */}
            <path d={linesD(B39.map(p => project(p[0], p[1])), LAK_I[0], LAK_I[1])} fill="none" stroke={EDGE} strokeOpacity={0.85 * (1 - ceded)} strokeWidth={sw(1.8)} strokeLinejoin="round" />
            {/* граница после мира (1940): свечение */}
            {newB > 0.01 && (
              <g fill="none" strokeLinejoin="round" strokeLinecap="round" opacity={newB}>
                <path d={NEWB_D} stroke={C.front} strokeWidth={sw(14)} opacity={0.14} />
                <path d={NEWB_D} stroke={C.front} strokeWidth={sw(7)} opacity={0.3} />
                <path d={NEWB_D} stroke={C.front} strokeWidth={sw(3.2)} opacity={0.98} />
              </g>
            )}
            {/* линия Маннергейма */}
            {manA > 0.01 && <path d={MANN_D} fill="none" stroke={C.accent} strokeWidth={sw(4)} strokeDasharray={`${sw(14)} ${sw(9)}`} strokeLinecap="round" opacity={0.95 * manA} />}
            {/* фронт: свечение (граница → линия фронта) */}
            {peaceOut > 0.01 && (
              <g fill="none" strokeLinejoin="round" strokeLinecap="round" opacity={peaceOut}>
                <path d={frontD} stroke={C.front} strokeWidth={sw(15)} opacity={0.14} />
                <path d={frontD} stroke={C.front} strokeWidth={sw(7.5)} opacity={0.3} />
                <path d={frontD} stroke={C.front} strokeWidth={sw(3.4)} opacity={0.98} />
              </g>
            )}

            {/* подписи */}
            {LABELS.map((l, i) => { const a = labelA(l); if (a < 0.02) return null; const [x, y] = project(l.at[0], l.at[1]); return (
              <text key={'l' + i} transform={`translate(${x},${y}) scale(${1 / s})`} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={l.sz || 22} letterSpacing={3}
                fill="#C9D4EE" fillOpacity={0.62 * a} stroke="#05080F" strokeOpacity={0.7 * a} strokeWidth={4} paintOrder="stroke">{l.t}</text>); })}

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
                  {!dash && <path d={q.d} fill="none" stroke={p.color} strokeWidth={w * 2.2} opacity={0.3} strokeLinecap="round" strokeLinejoin="round" />}
                  <path d={q.d} fill="none" stroke={p.color} strokeWidth={w} strokeLinecap={dash ? 'butt' : 'round'} strokeLinejoin="round" strokeDasharray={dash} />
                  {p.arrow && <polygon points={`${ah},0 ${-ah * 0.7},${-ah * 0.75} ${-ah * 0.7},${ah * 0.75}`} fill={p.color} transform={`translate(${q.x},${q.y}) rotate(${q.ang * 180 / Math.PI})`} />}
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
              const rr = r.km / (KM_PER_UNIT_EQ * Math.cos(r.at[1] * Math.PI / 180));
              const grow = Easing.out(Easing.cubic)(Math.min(1, (t - r.from) / 0.9));
              const o = Math.min(1, (r.to + 0.6 - t) / 0.6), pulse = 0.78 + 0.22 * Math.sin(t * 5 + i * 2);
              return (<g key={'ri' + i} opacity={o}>
                <circle cx={x} cy={y} r={rr * grow} fill={r.color} fillOpacity={0.1} />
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
            {/* края карты: плавный уход в фон (общий план Европы) */}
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
