import React from 'react';
import {CITY_LATS, CITY_E, CITY_W, project} from './geo';

// Схематичный план Сталинграда: вытянутая вдоль Волги полоса, продольные проспекты,
// поперечные улицы, кварталы, заводы, Мамаев курган, вокзал, элеватор. Нарисован вручную (не по OSM).
const edge = (arr: number[], lat: number) => {
  for (let i = 0; i < CITY_LATS.length - 1; i++) {
    const a = CITY_LATS[i], b = CITY_LATS[i + 1];
    if (lat <= a && lat >= b) { const k = (a - lat) / (a - b); return arr[i] + (arr[i + 1] - arr[i]) * k; }
  }
  return arr[arr.length - 1];
};
const P = (u: number, lat: number) => {
  const w = edge(CITY_W, lat), e = edge(CITY_E, lat);
  return project(w + (e - w) * u, lat);
};
const rnd = (i: number, j: number) => { const x = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return x - Math.floor(x); };

const U = [0.0, 0.12, 0.26, 0.4, 0.54, 0.68, 0.8, 0.9, 1.0];
const LAT0 = 48.95, LAT1 = 48.42, DL = 0.016;
const ROWS = Math.round((LAT0 - LAT1) / DL);
const ZONES: {a: number; b: number; u0: number; u1: number; name: string}[] = [
  {a: 48.885, b: 48.835, u0: 0.62, u1: 0.98, name: 'TRACTOR PLANT'},
  {a: 48.805, b: 48.775, u0: 0.66, u1: 0.98, name: 'BARRIKADY'},
  {a: 48.765, b: 48.735, u0: 0.72, u1: 0.98, name: 'RED OCTOBER'},
];

export const CityDetail: React.FC<{s: number; z: number}> = ({s, z}) => {
  const q = (z - 3.2) / 2;
  const o = Math.max(0, Math.min(1, q));
  if (o <= 0) return null;
  const lines: string[] = [];
  const cells: React.ReactElement[] = [];
  for (let r = 0; r < ROWS; r++) {
    const la = LAT0 - r * DL, lb = la - DL * 0.78;
    for (let c = 0; c < U.length - 1; c++) {
      const u0 = U[c] + 0.012, u1 = U[c + 1] - 0.012;
      const inZone = ZONES.some(zn => la <= zn.a && lb >= zn.b && u0 >= zn.u0 - 0.01 && u1 <= zn.u1 + 0.01);
      if (inZone) continue;
      const rr = rnd(r, c);
      if (rr < 0.12) continue;
      const pts = [P(u0, la), P(u1, la), P(u1, lb), P(u0, lb)];
      cells.push(<path key={r * 20 + c} d={'M' + pts.map(p => p.join(',')).join(' L') + ' Z'} fill={rr > 0.7 ? '#8E3228' : '#7A2A22'} opacity={0.9} />);
    }
  }
  for (const u of U) { lines.push('M' + [P(u, LAT0), P(u, LAT1)].map(p => p.join(',')).join(' L')); }
  const zon = ZONES.map((zn, i) => { const pts = [P(zn.u0, zn.a), P(zn.u1, zn.a), P(zn.u1, zn.b), P(zn.u0, zn.b)]; return (
    <g key={'z' + i}>
      <path d={'M' + pts.map(p => p.join(',')).join(' L') + ' Z'} fill="#A8452F" stroke="#E8A070" strokeWidth={0.8 / s} strokeOpacity={0.6} />
      {[0.2, 0.4, 0.6, 0.8].map(k => <path key={k} d={'M' + [P(zn.u0 + (zn.u1 - zn.u0) * k, zn.a), P(zn.u0 + (zn.u1 - zn.u0) * k, zn.b)].map(p => p.join(',')).join(' L')} stroke="#5A1D18" strokeWidth={0.8 / s} />)}
    </g>); });
  const kurgan = P(0.74, 48.742);
  const station = P(0.45, 48.707), elev = P(0.82, 48.688), pav = P(0.8, 48.711);
  const gully = 'M' + [P(0.0, 48.703), P(0.4, 48.7), P(0.75, 48.704), P(1.0, 48.699)].map(p => p.join(',')).join(' L');
  const lab = (p: number[], t: string, dx = 0) => <text x={p[0] + dx / s} y={p[1] - 7 / s} textAnchor="middle" fontSize={11 / s} fontWeight={800} fontFamily="Montserrat, sans-serif" fill="#F3E6D0" stroke="#05080F" strokeWidth={3 / s} paintOrder="stroke" opacity={Math.max(0, Math.min(1, (z - 5) / 2))}>{t}</text>;
  return (
    <g opacity={o}>
      {cells}
      <path d={lines.join(' ')} fill="none" stroke="#C9604A" strokeWidth={1.1 / s} opacity={0.8} />
      {Array.from({length: ROWS + 1}).map((_, r) => { const la = LAT0 - r * DL; return <path key={'h' + r} d={'M' + [P(0, la), P(1, la)].map(p => p.join(',')).join(' L')} stroke="#C9604A" strokeWidth={0.7 / s} opacity={0.55} />; })}
      {zon}
      <path d={gully} fill="none" stroke="#5E9BD8" strokeWidth={2 / s} opacity={0.8} />
      <ellipse cx={kurgan[0]} cy={kurgan[1]} rx={9 / s} ry={13 / s} fill="#E6B84A" opacity={0.35} stroke="#F4D27A" strokeWidth={1.2 / s} />
      <rect x={station[0] - 4 / s} y={station[1] - 4 / s} width={8 / s} height={8 / s} fill="#F3E6D0" stroke="#05080F" strokeWidth={1 / s} />
      <circle cx={elev[0]} cy={elev[1]} r={3.5 / s} fill="#F3E6D0" stroke="#05080F" strokeWidth={1 / s} />
      <circle cx={pav[0]} cy={pav[1]} r={3 / s} fill="#FFD23F" stroke="#05080F" strokeWidth={1 / s} />
      {lab(kurgan, 'MAMAYEV KURGAN', -52)}{lab(station, 'STATION')}{lab(elev, 'ELEVATOR', 24)}{lab(pav, "PAVLOV'S HOUSE", 50)}
      {ZONES.map((zn, i) => lab(P((zn.u0 + zn.u1) / 2, (zn.a + zn.b) / 2), zn.name))}
    </g>
  );
};
