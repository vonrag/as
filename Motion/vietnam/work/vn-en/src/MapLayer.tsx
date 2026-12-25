import {oldT, oldTSmooth} from './warp';
import React, {createContext, useContext} from 'react';
import {interpolate, interpolateColors, Easing, useCurrentFrame, useVideoConfig, staticFile} from 'remotion';
import {COUNTRIES, project, Y17, MAP_W, MAP_H} from './geo';
import {CAM, PATHS, MARKERS, TET_START, TET_END, TL} from './data';
import {TET_CITIES} from './geo';
import {C, W, FONT} from './theme';

const BASE = W / MAP_W;
export const S_BASE = BASE; // карта по ширине кадра
export const Cam = createContext({s: BASE});
const ease = Easing.bezier(0.45, 0, 0.15, 1);

function camRaw(t: number) {
  let i = 0;
  while (i < CAM.length - 1 && CAM[i + 1].t <= t) i++;
  const a = CAM[i], b = CAM[Math.min(i + 1, CAM.length - 1)];
  const u = b.t === a.t ? 0 : Math.min(1, Math.max(0, (t - a.t) / (b.t - a.t)));
  const pz = u * u * u * (u * (u * 6 - 15) + 10); // smootherstep: нулевая скорость и ускорение на концах
  const z = a.z * Math.pow(b.z / a.z, pz);
  // центр движется «в экранных координатах»: при приближении плавно «въезжает» в цель, а не скачет
  const q = Math.abs(1 / b.z - 1 / a.z) < 1e-6 ? pz : (1 / z - 1 / a.z) / (1 / b.z - 1 / a.z);
  const pa = project(a.at[0], a.at[1]), pb = project(b.at[0], b.at[1]);
  return {cx: pa[0] + (pb[0] - pa[0]) * q, cy: pa[1] + (pb[1] - pa[1]) * q, lz: Math.log(z)};
}
// сглаживание камеры: треугольное окно ±0.9 с по (cx, cy, ln z): переходы растягиваются, углы на стыках исчезают
export function camAt(t: number) {
  const R = 1.4, N = 14;
  let sw = 0, ax = 0, ay = 0, lz = 0;
  for (let k = -N; k <= N; k++) {
    const w = 1 - Math.abs(k) / (N + 1), c = camRaw(Math.max(0, t + (k / N) * R));
    const sc = BASE * Math.exp(c.lz);
    const clamp = (v: number, lo: number, hi: number) => (lo > hi ? (lo + hi) / 2 : Math.min(hi, Math.max(lo, v)));
    sw += w; ax += clamp(c.cx, W / 2 / sc, MAP_W - W / 2 / sc) * w; ay += clamp(c.cy, 945 / sc, MAP_H - 1000 / sc) * w; lz += c.lz * w;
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

export const MapLayer: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = oldT(frame / fps);
  const cam = camAt(oldTSmooth(frame / fps));
  const s = BASE * cam.z;
  const E = (a: number, b: number, v: number) => Easing.inOut(Easing.cubic)(interpolate(t, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})) * (v);
  const vn = COUNTRIES.find(c => c.id === 'vn')!;
  const others = COUNTRIES.filter(c => c.id !== 'vn');
  // раскол Вьетнама по 17-й параллели: расходится в блоке 2 и закрывается
  const gap = 56 * Easing.bezier(0.3, 0, 0.2, 1)(interpolate(t, TL.gapOpen, [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})) * (1 - Easing.inOut(Easing.cubic)(interpolate(t, TL.gapClose, [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})));
  const dyN = -gap / 2, dyS = gap / 2;
  // цвета: серый → красный/синий (вспышка в 1.4 с); флуд красным на Юг в блоке 7
  const split = interpolate(t, TL.split, [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const cN = interpolateColors(split, [0, 1], [C.slate, C.south]);
  const cS = interpolateColors(split, [0, 1], [C.slate, C.north]);
  const flood = Easing.inOut(Easing.cubic)(interpolate(t, TL.flood, [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));
  const dim = 1 - 0.45 * interpolate(t, TL.dim, [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const nbr = (id: string) => (id === 'la' || id === 'kh' ? C.neutral : C.other);
  const showLine = t > TL.line[0] && t < TL.line[1];
  return (
    <Cam.Provider value={{s}}>
      <div style={{position: 'absolute', inset: 0}}>
        <div style={{position: 'absolute', inset: 0, transform: `translateY(40px)`}}>
          <svg width={W} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
            <defs>
              <clipPath id="clipN"><rect x={0} y={0} width={MAP_W} height={Y17} /></clipPath>
              <clipPath id="clipS"><rect x={0} y={Y17} width={MAP_W} height={MAP_H - Y17} /></clipPath>
              <clipPath id="clipNV"><path d={vn.d} clipPath="url(#clipN)" /></clipPath>
              <clipPath id="clipSV"><path d={vn.d} clipPath="url(#clipS)" /></clipPath>
              <clipPath id="clipV"><path d={vn.d} /></clipPath>
              <clipPath id="clipO">{others.map(c => <path key={c.id} d={c.d} />)}</clipPath>
              <filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={6 / s} result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
            </defs>
            <g transform={`translate(${W / 2},900) scale(${s}) translate(${-cam.cx},${-cam.cy})`}>
              <g opacity={dim}>
                {others.map(c => <path key={c.id} d={c.d} fill={nbr(c.id)} stroke={C.bg} strokeWidth={1.2 / s} strokeLinejoin="round" />)}
              </g>
              {/* Вьетнам: север и юг как две половины */}
              <g transform={`translate(0,${dyN})`}><g clipPath="url(#clipN)"><path d={vn.d} fill={cN} stroke={C.bg} strokeWidth={1.4 / s} strokeLinejoin="round" /></g></g>
              <g transform={`translate(0,${dyS})`}>
                <g clipPath="url(#clipS)">
                  <path d={vn.d} fill={cS} stroke={C.bg} strokeWidth={1.4 / s} strokeLinejoin="round" />
                  <rect x={0} y={Y17} width={MAP_W} height={(MAP_H - Y17) * flood} fill={C.south} clipPath="url(#clipV)" />
                </g>
              </g>
              {/* рельеф */}
              <image href={staticFile('relief.jpg')} x={0} y={0} width={MAP_W} height={MAP_H} clipPath="url(#clipO)" style={{mixBlendMode: 'overlay'}} opacity={0.95 * dim} preserveAspectRatio="none" />
              <g transform={`translate(0,${dyN})`}><image href={staticFile('relief.jpg')} x={0} y={0} width={MAP_W} height={MAP_H} clipPath="url(#clipNV)" style={{mixBlendMode: 'overlay'}} opacity={0.95} preserveAspectRatio="none" /></g>
              <g transform={`translate(0,${dyS})`}><image href={staticFile('relief.jpg')} x={0} y={0} width={MAP_W} height={MAP_H} clipPath="url(#clipSV)" style={{mixBlendMode: 'overlay'}} opacity={0.95} preserveAspectRatio="none" /></g>
              {showLine && <line x1={0} x2={MAP_W} y1={Y17} y2={Y17} stroke="#fff" strokeWidth={2.2 / s} opacity={interpolate(t, [TL.line[0] + 0.1, TL.line[0] + 1.7, TL.line[1] - 2, TL.line[1]], [0, 0.6, 0.6, 0])} />}
              {t > TET_START - 0.1 && t < TET_END + 6 && TET_CITIES.map((c, i) => {
                const [x, y] = project(c[0], c[1]);
                const lt = t - (TET_START + (i % 6) * 0.06);
                if (lt < 0) return null;
                const pulse = (lt * 0.9) % 1, fade = interpolate(t, [TET_END, TET_END + 5], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
                return (<g key={'r' + i} transform={`translate(${x},${y})`} opacity={fade * Math.min(1, lt * 4)}>
                  <circle r={(8 + pulse * 46) / s} fill="none" stroke={C.south} strokeWidth={4 / s} opacity={Math.min(1, pulse * 6) * (1 - pulse)} />
                  <circle r={9 / s} fill="#FF4B3E" stroke="#fff" strokeWidth={2 / s} />
                </g>);
              })}
              {PATHS.map((p, i) => {
                if (t < p.from || t > p.to + 0.6) return null;
                const pr = Math.min(1, (t - p.from) / p.dur), o = interpolate(t, [p.to, p.to + 0.6], [1, 0], {extrapolateLeft: 'clamp'});
                const q = pointAt(p.pts, ease(pr)), w = (p.w || 5) / s;
                const ah = 15 / s;
                return (
                  <g key={i} opacity={o}>
                    <path d={q.d} fill="none" stroke={p.color} strokeWidth={w * 2.2} opacity={0.3} strokeLinecap="round" strokeLinejoin="round" />
                    <path d={q.d} fill="none" stroke={p.color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
                    {p.arrow && <polygon points={`${ah},0 ${-ah * 0.7},${-ah * 0.75} ${-ah * 0.7},${ah * 0.75}`} fill={p.color} transform={`translate(${q.x},${q.y}) rotate(${q.ang * 180 / Math.PI})`} />}
                  </g>
                );
              })}
              {PATHS.filter(p => p.fire && t > p.from && t < p.to + 2).map((p, i) => {
                const pr = ease(Math.min(1, (t - p.from) / p.dur)); const n = Math.floor(pr * 18); const fade = Math.min(1, (p.to + 2 - t) / 1.5);
                return (<g key={'f' + i} opacity={fade}>{Array.from({length: n}).map((_, k) => {
                  const q = pointAt(p.pts, k / 18); const fl = 0.75 + 0.25 * Math.sin(t * 11 + k * 2.1);
                  const ox = ((k % 3) - 1) * 9 / s, oy = (((k + 1) % 3) - 1) * 9 / s - (4 + 5 * Math.abs(Math.sin(t * 4 + k))) / s;
                  return (<g key={k} transform={`translate(${q.x + ox},${q.y + oy})`}>
                    <circle r={22 * fl / s} fill="#FF6A1A" opacity={0.28} />
                    <circle r={11 * fl / s} fill="#FF6A1A" opacity={0.9} />
                    <circle r={5 * fl / s} fill="#FFE08A" />
                  </g>);
                })}</g>);
              })}
              {MARKERS.map((m, i) => {
                if (t < m.from || t > m.to) return null;
                const [x, y0] = project(m.at[0], m.at[1]);
                const y = y0 + (y0 < Y17 ? dyN : dyS);
                const a = Easing.out(Easing.cubic)(Math.min(1, (t - m.from) / 0.5)) * Math.min(1, (m.to - t) / 0.5);
                const ph = ((t - m.from) * 0.8) % 1; // кольцо: плавно нарастает и гаснет, без резкого сброса
                const ringA = Math.min(1, ph * 6) * (1 - ph) * 0.8;
                const col = m.color || '#FFFFFF';
                return (
                  <g key={i} opacity={a} transform={`translate(${x},${y})`}>
                    <circle r={(10 + ph * 34) / s} fill="none" stroke={col} strokeWidth={3 / s} opacity={ringA} />
                    <circle r={7 / s} fill={col} stroke={C.bg} strokeWidth={2 / s} />
                    <g transform={`translate(0,${-26 / s}) scale(${1 / s})`}>
                      <rect x={-(m.label.length * 9.5 + 16)} y={-30} width={m.label.length * 19 + 32} height={38} rx={8} fill="#05080F" opacity={0.92} />
                      <text x={0} y={-3} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={24} fill="#fff">{m.label}</text>
                    </g>
                  </g>
                );
              })}
            </g>
          </svg>
        </div>
      </div>
    </Cam.Provider>
  );
};
