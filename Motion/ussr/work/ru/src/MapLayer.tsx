import {oldT, oldTSmooth} from './warp';
import React from 'react';
import {interpolate, interpolateColors, Easing, useCurrentFrame, useVideoConfig, staticFile} from 'remotion';
import {REPUBLICS, NEIGHBORS, CENTROID, project, MAP_W, MAP_H} from './geo';
import {CAM, PATHS, MARKERS, EXIT, TINT, NONPART} from './data';
import {C, W, FONT} from './theme';

const BASE = W / MAP_W;
const ease = Easing.bezier(0.45, 0, 0.15, 1);
const cl = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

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
  const R = 1.2, N = 12;
  let sw = 0, ax = 0, ay = 0, lz = 0;
  for (let k = -N; k <= N; k++) {
    const w = 1 - Math.abs(k) / (N + 1), c = camRaw(Math.max(0, t + (k / N) * R));
    const sc = BASE * Math.exp(c.lz);
    const clamp = (v: number, lo: number, hi: number) => (lo > hi ? (lo + hi) / 2 : Math.min(hi, Math.max(lo, v)));
    sw += w; ax += clamp(c.cx, W / 2 / sc, MAP_W - W / 2 / sc) * w; ay += clamp(c.cy, 945 / sc, MAP_H - 1000 / sc) * w; lz += c.lz * w;
  }
  return {cx: ax / sw, cy: ay / sw, z: Math.exp(lz / sw)};
}
function pointAt(pts: [number, number][], p: number) {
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
const MOSCOW = project(37.62, 55.75);

function colorOf(id: string, t: number): string {
  const ex = EXIT[id];
  // до выхода: серый → красный (вспышка в 1.4 с), экономический «выцвет», референдум
  let base = interpolateColors(cl(t, 1.4, 2.6), [0, 1], [C.slate, C.south]);
  base = interpolateColors(cl(t, 30, 50), [0, 1], [base, '#A8322B']);
  if (NONPART.includes(id)) base = interpolateColors(Math.min(cl(t, 95.5, 97), 1 - cl(t, 103, 104.5)), [0, 1], [base, '#3F4962']);
  else if (id !== 'lt' && id !== 'ru' || id === 'ru') base = interpolateColors(Math.min(cl(t, 95.5, 97), 1 - cl(t, 103, 104.5)), [0, 1], [base, '#E0584D']);
  if (id === 'ru') {
    // Россия остаётся красной; в финале слегка темнее как «самостоятельная»
    return interpolateColors(cl(t, 140.6, 143), [0, 1], [base, '#B83A32']);
  }
  if (ex === undefined) return base;
  if (t < ex - 0.05) return base;
  const flash = interpolateColors(cl(t, ex - 0.05, ex + 0.1), [0, 1], [base, '#FFFFFF']);
  return interpolateColors(cl(t, ex + 0.1, ex + 0.9), [0, 1], [flash, TINT[id]]);
}
function offsetOf(id: string, t: number): [number, number] {
  const ex = EXIT[id];
  if (id === 'ru') return [0, 0];
  if (ex === undefined || t < ex) return [0, 0];
  const c = CENTROID[id];
  const dx = c[0] - MOSCOW[0], dy = c[1] - MOSCOW[1], n = Math.hypot(dx, dy) || 1;
  const k = Easing.out(Easing.back(1.8))(cl(t, ex, ex + 0.8)) * (id === 'lt' ? 11 : 9);
  return [dx / n * k, dy / n * k];
}

export const MapLayer: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = oldT(frame / fps);
  const cam = camAt(oldTSmooth(frame / fps));
  const s = BASE * cam.z;
  const dim = 1 - 0.0;
  const tetRing = (n: number) => n;
  void tetRing;
  return (
    <div style={{position: 'absolute', inset: 0}}>
      <div style={{position: 'absolute', inset: 0, transform: 'translateY(40px)'}}>
        <svg width={W} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
          <defs>
            <clipPath id="clipAll">{REPUBLICS.map(r => <path key={r.id} d={r.d} />)}{NEIGHBORS.map(n => <path key={n.id} d={n.d} />)}</clipPath>
          </defs>
          <g transform={`translate(${W / 2},900) scale(${s}) translate(${-cam.cx},${-cam.cy})`}>
            {NEIGHBORS.map(n => <path key={n.id} d={n.d} fill={C.other} stroke={C.bg} strokeWidth={1 / s} strokeLinejoin="round" />)}
            {REPUBLICS.filter(r => EXIT[r.id] !== undefined && t >= EXIT[r.id]).map(r => <path key={'g' + r.id} d={r.d} fill={C.other} stroke={C.bg} strokeWidth={1 / s} />)}
            {REPUBLICS.map(r => {
              const [ox, oy] = offsetOf(r.id, t);
              return <path key={r.id} d={r.d} fill={colorOf(r.id, t)} stroke="#0B1220" strokeWidth={2.2 / s} strokeLinejoin="round" transform={`translate(${ox},${oy})`} />;
            })}
            <image href={staticFile('relief.jpg')} x={0} y={0} width={MAP_W} height={MAP_H} clipPath="url(#clipAll)" style={{mixBlendMode: 'overlay'}} opacity={0.9 * dim} preserveAspectRatio="none" />
            {PATHS.map((p, i) => {
              if (t < p.from || t > p.to + 0.6) return null;
              const pr = Math.min(1, (t - p.from) / p.dur), o = interpolate(t, [p.to, p.to + 0.6], [1, 0], {extrapolateLeft: 'clamp'});
              const q = pointAt(p.pts, ease(pr)), w = (p.w || 5) / s, ah = (12 + (p.w || 5)) / s;
              return (
                <g key={i} opacity={o}>
                  <path d={q.d} fill="none" stroke={p.color} strokeWidth={w * 2.2} opacity={0.3} strokeLinecap="round" strokeLinejoin="round" />
                  <path d={q.d} fill="none" stroke={p.color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
                  {p.arrow && <polygon points={`${ah},0 ${-ah * 0.7},${-ah * 0.75} ${-ah * 0.7},${ah * 0.75}`} fill={p.color} transform={`translate(${q.x},${q.y}) rotate(${q.ang * 180 / Math.PI})`} />}
                </g>
              );
            })}
            {MARKERS.map((m, i) => {
              if (t < m.from || t > m.to) return null;
              const [x, y] = project(m.at[0], m.at[1]);
              const a = Easing.out(Easing.cubic)(Math.min(1, (t - m.from) / 0.5)) * Math.min(1, (m.to - t) / 0.5);
              const ph = ((t - m.from) * 0.8) % 1, ringA = Math.min(1, ph * 6) * (1 - ph) * 0.8;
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
  );
};
