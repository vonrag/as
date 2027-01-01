import React from 'react';
import {spring, useCurrentFrame, useVideoConfig, staticFile, Img} from 'remotion';
import {C, FONT, PORTRAITS, PHOTOS, W, H} from './theme';
import {dateAt, CALLS, Call, WK, PLATES, FIN_T, FIN2_T, FIN3_T, SNOW_TL, RAIN_TL, DAY_K, tw, hookU, hookDay, T_5, T_POD, T_200, T_20K, T_TRV, T_PEH, T_ART, T_AGE, T_RUBI, T_57, T_250, T_2P, T_MOST, T_20, T_DV, T_SCH, T_OR, T_DOTY, T_ZEN, T_312, T_BOM, T_TYA, T_TIP, T_OBH, T_VYH, T_SPI, T_15, T_FLAG, T_POK, T_UY, T_ODN, T_5OR, T_SM, T_12D, T_LP, T_SAR, T_BYU, T_ZAM, T_STR, T_25, T_2T, T_OT, T_ON, T_2N, T_OST} from './data';
import {HIT_AT} from './MapLayer';
import words from './audio-words.json';
import {oldT} from './warp';

const useT = () => { const fr = useCurrentFrame(); const {fps} = useVideoConfig(); const t = oldT(fr / fps); return {t, f: t * fps, fps}; };
const useRealT = () => { const fr = useCurrentFrame(); const {fps} = useVideoConfig(); return {t: fr / fps}; };
const pop = (f: number, fps: number, start: number) => spring({frame: f - start * fps, fps, config: {damping: 13, stiffness: 160, mass: 0.7}});
const rnd = (i: number, k: number) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
const ru = (n: number) => n.toLocaleString('ru-RU');

export const Pill: React.FC = () => {
  const {t, f, fps} = useT();
  const d = dateAt(t);
  if (t >= FIN_T) return null;
  return (
    <div style={{position: 'absolute', top: 280, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 16, background: '#E9ECF2', borderRadius: 60, padding: '16px 40px', boxShadow: '0 10px 40px rgba(0,0,0,.5)', minWidth: 420, justifyContent: 'center'}}>
        <span style={{fontFamily: FONT, fontWeight: 900, fontSize: 54, color: '#0B1220'}}>{d.text}</span>
        <span style={{display: 'flex', flexDirection: 'column', lineHeight: 1.05}}>
          <span style={{fontFamily: FONT, fontWeight: 800, fontSize: 22, color: '#0B1220'}}>{d.year}</span>
          <span style={{fontFamily: FONT, fontWeight: 800, fontSize: 22, color: C.south}}>{d.tag}</span>
        </span>
      </div>
    </div>
  );
};

// субтитры по 1–3 слова, активное слово жёлтое с подчёркиванием
type Wd = {w: string; s: number; e: number};
const WORDS = words as Wd[];
const CHUNKS: Wd[][] = (() => {
  const out: Wd[][] = []; let cur: Wd[] = [];
  WORDS.forEach(w => {
    cur.push(w);
    const len = cur.reduce((a, c) => a + c.w.length, 0);
    const short = w.w.replace(/[.,:?!]+$/, '').length <= 3 && !/[.?!:,]$/.test(w.w);
    if (!short && (cur.length >= 2 || len > 17 || /[.?!:,]$/.test(w.w))) { out.push(cur); cur = []; }
    else if (cur.length >= 3) { out.push(cur); cur = []; }
  });
  if (cur.length) out.push(cur);
  return out;
})();
const bare = (w: string) => w.replace(/[.,:?!«»"]+$/, '').replace(/^[«"]+/, '');
const CHUNK_OF = CHUNKS.flatMap((c, ci) => c.map((_, wi) => [ci, wi]));
export const Subtitles: React.FC = () => {
  const {t} = useRealT();
  // индекс последнего слова, которое уже началось (без «опережений» и перекрытий — состояние меняется только на границах слов)
  let gi = -1;
  for (let i = WORDS.length - 1; i >= 0; i--) { if (t >= WORDS[i].s) { gi = i; break; } }
  // короткую паузу до следующего слова не гасим: иначе субтитры моргают на 1–5 кадров
  const nx = WORDS[gi + 1], hold = gi >= 0 && nx && nx.s - WORDS[gi].e < 0.5 ? nx.s : gi >= 0 ? WORDS[gi].e + 0.25 : 0;
  if (gi < 0 || t >= hold) return null;
  const [ci, wi] = CHUNK_OF[gi];
  const ch = CHUNKS[ci];
  return (
    <div style={{position: 'absolute', top: 1330, left: 60, right: 60, display: 'flex', justifyContent: 'center', gap: '0 20px', flexWrap: 'wrap'}}>
      {ch.map((w, i) => {
        // активное слово + короткие слова («и», «на», «к») подсвечиваются вместе со следующим — иначе мерцают
        const active = i === wi || (bare(w.w).length <= 3 && i + 1 === wi);
        return (
          <span key={i} style={{fontFamily: FONT, fontWeight: 900, fontSize: 66, textTransform: 'uppercase', color: active ? C.accent : '#fff', textShadow: '0 4px 18px rgba(0,0,0,.9), 0 0 3px #000', borderBottom: `7px solid ${active ? C.accent : 'transparent'}`, lineHeight: 1.1}}>{bare(w.w)}</span>
        );
      })}
    </div>
  );
};

const Counter: React.FC<{c: Extract<Call, {k: 'counter'}>}> = ({c}) => {
  const {t, f, fps} = useT();
  const s = pop(f, fps, c.from);
  const p = Math.min(1, (t - c.from) / 1.3), e = 1 - Math.pow(1 - p, 3);
  const v = Math.round(c.n * e);
  const n = (v < 0 ? '−' : '') + ru(Math.abs(v));
  const o = Math.min(1, (c.to - t) / 0.3);
  return (
    <div style={{position: 'absolute', top: c.y ?? 560, left: 0, right: 0, textAlign: 'center', transform: `scale(${0.6 + 0.4 * s})`, opacity: o}}>
      <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 168, color: C.accent, textShadow: '0 8px 40px rgba(0,0,0,.8), 0 0 30px rgba(255,197,49,.35)', whiteSpace: 'nowrap'}}>{c.pre ?? ''}{c.plus ? '≈' : ''}{n}{c.suf ?? ''}</div>
      <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 52, color: '#fff', textShadow: '0 4px 20px #000', marginTop: -6}}>{c.text}</div>
    </div>
  );
};
const Stamp: React.FC<{c: Extract<Call, {k: 'stamp'}>}> = ({c}) => {
  const {t, f, fps} = useT();
  const s = spring({frame: f - c.from * fps, fps, config: {damping: 9, stiffness: 220, mass: 0.6}});
  const col = c.color || C.south;
  return (
    <div style={{position: 'absolute', top: c.y ?? 640, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: Math.min(1, (c.to - t) / 0.25)}}>
      <div style={{transform: `rotate(${c.rot ?? -5}deg) scale(${1.4 - 0.4 * Math.min(1, s)})`, border: `10px solid ${col}`, borderRadius: 14, padding: '10px 36px', background: 'rgba(11,18,32,.82)', fontFamily: FONT, fontWeight: 900, fontSize: Math.min(c.size ?? 74, Math.floor(820 / (0.8 * c.text.length))), color: col, letterSpacing: 2, boxShadow: `0 0 0 3px rgba(0,0,0,.4), inset 0 0 20px ${col}33`, textAlign: 'center', maxWidth: 980, whiteSpace: 'nowrap'}}>{c.text}</div>
    </div>
  );
};
// заголовок главы: дата + название, крупно по центру
const Title: React.FC<{c: Extract<Call, {k: 'title'}>}> = ({c}) => {
  const {t, f, fps} = useT();
  const a = pop(f, fps, c.from), b = pop(f, fps, c.from + 0.25), o = Math.min(1, (c.to - t) / 0.3);
  return (<div style={{position: 'absolute', top: c.y ?? 420, left: 40, right: 40, textAlign: 'center', fontFamily: FONT, fontWeight: 900, textShadow: '0 6px 30px #000, 0 0 4px #000', opacity: o}}>
    <div style={{fontSize: Math.min(92, Math.floor(1000 / (0.78 * c.a.length))), whiteSpace: 'nowrap', color: '#fff', lineHeight: 1.0, transform: `scale(${0.7 + 0.3 * a})`, opacity: Math.min(1, a)}}>{c.a}</div>
    <div style={{fontSize: Math.min(76, Math.floor(1000 / (0.78 * c.b.length))), color: C.accent, lineHeight: 1.05, marginTop: 6, whiteSpace: 'nowrap', transform: `scale(${0.7 + 0.3 * b})`, opacity: Math.min(1, b)}}>{c.b}</div>
  </div>);
};
// тёмная панель-виджет (как в инфографике): подпись + крупное значение
const Panel: React.FC<{y: number; s: number; o: number; label: string; children: React.ReactNode}> = ({y, s, o, label, children}) => (
  <div style={{position: 'absolute', top: y, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: o}}>
    <div style={{transform: `scale(${0.7 + 0.3 * s})`, background: 'rgba(8,12,22,.92)', border: '2px solid rgba(255,255,255,.14)', borderRadius: 26, padding: '18px 44px 22px', boxShadow: '0 14px 50px rgba(0,0,0,.6)', textAlign: 'center', minWidth: 460}}>
      <div style={{fontFamily: FONT, fontWeight: 800, fontSize: 30, color: 'rgba(255,255,255,.75)', letterSpacing: 2}}>{label}</div>
      {children}
    </div>
  </div>
);
type TLs = {t: number; f: number}[];
type Wg<K extends string> = React.FC<{c: Extract<Call, {k: K}>}>;
const useW = (c: {from: number; to: number}) => { const {t, f, fps} = useT(); return {t, f, fps, s: pop(f, fps, c.from), o: Math.min(1, (c.to - t) / 0.25)}; };
const cl = (v: number) => Math.min(1, Math.max(0, v));
const big = (sz: number, col = C.accent): React.CSSProperties => ({fontFamily: FONT, fontWeight: 900, fontSize: sz, color: col, lineHeight: 1.05, whiteSpace: 'nowrap'});
// общие значки
const TankI: React.FC<{x: number; y: number; k?: number; red?: boolean; o?: number}> = ({x, y, k = 1, red, o = 1}) => (<g transform={`translate(${x},${y}) scale(${k})`} opacity={o}><rect x={-26} y={-3} width={52} height={15} rx={5} fill={red ? '#A8342D' : '#8C96A8'} /><rect x={-13} y={-17} width={26} height={15} rx={4} fill={red ? '#FF8A7A' : '#C9CED8'} /><path d="M12,-10 L36,-10" stroke={red ? '#FF8A7A' : '#C9CED8'} strokeWidth={5} strokeLinecap="round" />{[-18, -6, 6, 18].map(q => <circle key={q} cx={q} cy={13} r={5.4} fill={red ? '#5A1A16' : '#3A4356'} stroke={red ? '#FF8A7A' : '#C9CED8'} strokeWidth={2} />)}</g>);
const MAN = (x: number, y: number) => `M${x + 11},${y}a7.6,7.6 0 1,0 0.01,0ZM${x},${y + 42}L${x},${y + 25}Q${x},${y + 17} ${x + 11},${y + 17}Q${x + 22},${y + 17} ${x + 22},${y + 25}L${x + 22},${y + 42}Z`;
const Road: React.FC<{y: number; w: number; t?: number; h?: number}> = ({y, w, t = 0, h = 40}) => (<g><rect x={0} y={y - h / 2} width={w} height={h} rx={6} fill="#4A5468" /><path d={`M10,${y} L${w - 10},${y}`} stroke="#E9EEF5" strokeWidth={4} strokeDasharray="26 20" strokeDashoffset={-t * 60} strokeOpacity={0.75} /></g>);
const tx = (sz: number, fill = '#fff', w = 900) => ({fontFamily: FONT, fontWeight: w, fontSize: sz, fill});
const Frame: React.FC<{y: number; s: number; o: number; w?: number; h: number; children: React.ReactNode}> = ({y, s, o, w = 900, h, children}) => (<div style={{position: 'absolute', top: y, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: o}}><div style={{width: w, height: h, boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 34, padding: 26, transform: `scale(${0.7 + 0.3 * s})`, background: 'rgba(8,12,22,.94)', border: '2px solid rgba(255,255,255,.14)', borderRadius: 26, boxShadow: '0 14px 50px rgba(0,0,0,.6)'}}>{children}</div></div>);
// портрет в рамке; пока фото нет — силуэт
const Face: React.FC<{k: string; col: string; z: number; w?: number; h?: number}> = ({k, col, z, w = 270, h = 316}) => (<div style={{width: w, height: h, flex: 'none', borderRadius: 18, overflow: 'hidden', border: `7px solid ${col}`, boxSizing: 'border-box', background: '#1B2740'}}>
  {PORTRAITS[k] ? <Img src={staticFile(`portraits/${k}.jpg`)} style={{width: '100%', height: '100%', objectFit: 'cover', filter: 'grayscale(1)', transform: `scale(${z})`}} /> : <svg width="100%" height="100%" viewBox="0 0 200 240"><path d="M100,44a40,44 0 1,0 0.01,0ZM18,240Q22,158 74,146L126,146Q178,158 182,240Z" fill="#3A4A6E" /><path d="M56,72Q58,34 100,32Q142,34 144,72L152,78L48,78Z" fill="#2A3753" /></svg>}</div>);
// портрет + строки вслед за голосом
const Gen: React.FC<{c: Extract<Call, {k: 'gen'}>}> = ({c}) => {
  const {f, fps, t, s, o} = useW(c), z = 1.02 + 0.05 * cl((t - c.from) / (c.to - c.from));
  return (<Frame y={c.y} s={s} o={o} h={372}><Face k={c.p} col={C.accent} z={z} w={300} h={316} /><div style={{flex: 1}}><div style={big(32, 'rgba(255,255,255,.75)')}>{c.rank}</div><div style={big(Math.min(76, 490 / (0.8 * c.name.length)), '#fff')}>{c.name}</div>
    <div style={{height: 5, width: 180 * cl((t - c.from) / 0.8), background: C.accent, borderRadius: 3, margin: '16px 0 14px'}} />
    {c.lines.map((l, i) => { const k = pop(f, fps, l.at - 0.05); return <div key={i} style={{...big(Math.min(44, 500 / (0.79 * l.t.length)), l.col ?? '#fff'), marginTop: i ? 10 : 0, opacity: cl(k), transform: `translateX(${(1 - cl(k)) * 34}px)`}}>{l.t}</div>; })}</div></Frame>);
};
const CAD = '#C93A30';
// курсант: шинель, лицо, пилотка
const Cad: React.FC<{x: number; y: number; k?: number; o?: number; grey?: boolean}> = ({x, y, k = 1, o = 1, grey}) => (<g transform={`translate(${x},${y}) scale(${Math.max(0.01, k)})`} opacity={o}><path d="M-17,34 L-17,8 Q-17,-6 0,-6 Q17,-6 17,8 L17,34 Z" fill={grey ? '#3A4356' : CAD} stroke={grey ? '#6B7588' : '#FFB3A8'} strokeWidth={3} /><circle cy={-17} r={10} fill={grey ? '#6B7588' : '#F0D2B0'} stroke="#0B0F17" strokeWidth={2.4} /><path d="M-12,-20 Q-9,-35 4,-33 Q13,-30 12,-19 Z" fill={grey ? '#4A5261' : '#7D8B4E'} stroke="#0B0F17" strokeWidth={2.4} />{!grey && <circle cx={1} cy={-26} r={2.6} fill="#E2281E" />}</g>);
// 45-мм пушка: ствол влево
const Gun: React.FC<{x: number; y: number; k?: number; o?: number; dead?: boolean; flip?: boolean}> = ({x, y, k = 1, o = 1, dead, flip}) => (<g transform={`translate(${x},${y}) scale(${flip ? -k : k},${k})`} opacity={o} strokeLinecap="round"><path d="M8,-6 L62,18" stroke={dead ? '#4A5261' : '#C9CED8'} strokeWidth={7} /><path d="M0,-14 L-66,-20" stroke="#0B0F17" strokeWidth={11} /><path d="M0,-14 L-66,-20" stroke={dead ? '#5A6476' : '#E9EEF5'} strokeWidth={6.5} /><path d="M-14,-42 L-4,-44 L2,6 L-12,6 Z" fill={dead ? '#4A5261' : '#8C9A63'} stroke="#0B0F17" strokeWidth={3} strokeLinejoin="round" /><circle cx={2} cy={8} r={17} fill="#1A1E26" stroke={dead ? '#5A6476' : '#E9EEF5'} strokeWidth={5} /><circle cx={2} cy={8} r={4} fill={dead ? '#5A6476' : '#E9EEF5'} /></g>);
// 85-мм зенитка: ствол вверх-влево
const Flak: React.FC<{x: number; y: number; k?: number; t: number}> = ({x, y, k = 1, t}) => { const u = (t * 1.6) % 1, r = u < 0.2 ? 6 * (1 - u / 0.2) : 0; return (<g transform={`translate(${x},${y}) scale(${k})`} strokeLinecap="round"><path d="M-46,34 L46,34 M-26,34 L0,4 L26,34" stroke="#E9EEF5" strokeWidth={7} fill="none" strokeLinejoin="round" /><g transform={`rotate(-46) translate(${-r},0)`}><path d="M18,0 L82,0" stroke="#0B0F17" strokeWidth={14} /><path d="M18,0 L82,0" stroke="#E9EEF5" strokeWidth={8} /><rect x={-22} y={-13} width={44} height={26} rx={5} fill="#8C9A63" stroke="#0B0F17" strokeWidth={3} />{u < 0.12 && <circle cx={92} r={14 * (1 - u / 0.12) + 4} fill="#FFD36A" />}</g></g>); };
const TruckI: React.FC<{x: number; y: number; k?: number; n?: number}> = ({x, y, k = 1, n = 3}) => (<g transform={`translate(${x},${y}) scale(${k})`}>{Array.from({length: n}, (_, i) => <g key={i} transform={`translate(${14 + i * 21},-30) scale(.62)`}><path d="M-12,20 L-12,4 Q-12,-6 0,-6 Q12,-6 12,4 L12,20 Z" fill={CAD} /><circle cy={-15} r={9} fill="#F0D2B0" /><path d="M-11,-18 Q-8,-31 4,-29 Q12,-27 11,-17 Z" fill="#7D8B4E" /></g>)}<rect x={0} y={-24} width={74} height={26} rx={3} fill="#6E7B45" stroke="#0B0F17" strokeWidth={3} /><path d="M-32,2 L-32,-12 L-22,-14 L-14,-32 L-2,-32 L-2,2 Z" fill="#8C9A63" stroke="#0B0F17" strokeWidth={3} strokeLinejoin="round" /><path d="M-18,-15 L-12,-27 L-6,-27 L-6,-15 Z" fill="#BFD6F2" />{[-18, 24, 56].map(v => <circle key={v} cx={v} cy={4} r={10} fill="#1A1E26" stroke="#E9EEF5" strokeWidth={3.4} />)}</g>);
const PlaneI: React.FC<{x: number; y: number; k?: number; a?: number}> = ({x, y, k = 1, a = 0}) => <g transform={`translate(${x},${y}) rotate(${a}) scale(${k})`}><path d="M34,0 Q30,-5 20,-5 L8,-5 L2,-40 L-9,-40 L-8,-5 L-22,-4 L-27,-15 L-33,-15 L-31,0 L-33,15 L-27,15 L-22,4 L-8,5 L-9,40 L2,40 L8,5 L20,5 Q30,5 34,0 Z" fill="#C9CED8" stroke="#10151F" strokeWidth={2.6} strokeLinejoin="round" /><path d="M-3,-30 L-3,-18 M-9,-24 L3,-24 M-3,18 L-3,30 M-9,24 L3,24" stroke="#10151F" strokeWidth={3.4} /></g>;
const Burst: React.FC<{x: number; y: number; u: number; r?: number}> = ({x, y, u, r = 40}) => u < 0 || u > 1 ? null : <g transform={`translate(${x},${y})`}><circle r={r * (0.4 + 1.1 * u)} fill="none" stroke="#FFD9A0" strokeWidth={6 * (1 - u) + 0.5} strokeOpacity={1 - u} /><circle r={r * (0.35 + 0.5 * u)} fill="#FF7A1A" fillOpacity={0.95 * (1 - u)} />{u < 0.3 && <circle r={r * 0.4} fill="#FFF4C2" fillOpacity={1 - u / 0.3} />}</g>;
const box = (k: number, w: number, h: number, on = true): React.CSSProperties => ({width: w, height: h, borderRadius: 18, boxSizing: 'border-box', background: 'rgba(255,255,255,.07)', border: `3px solid ${on && k > 0.5 ? C.accent : 'rgba(255,255,255,.14)'}`, opacity: Math.max(0.16, cl(k)), transform: `scale(${0.86 + 0.14 * k})`, position: 'relative', overflow: 'hidden', textAlign: 'center'});

// хук: курсанты стоят поперёк шоссе, дни бегут
const Hook: Wg<WK> = ({c}) => {
  const {t, s, o} = useW(c), u = hookU(t), L = 820, days = t >= tw('почти две') - 0.05, d = hookDay(t), pr = Math.min(1, 1.7 * u), push = 150 + 128 * pr + 7 * Math.sin(t * 13) * (pr >= 1 ? 1 : 0);
  return (<Panel y={c.y} s={Math.max(0.94, s)} o={o} label="ДОРОГА НА МОСКВУ">
    <div style={big(92, C.accent)}>{days ? `ДЕНЬ ${d}` : '3500 КУРСАНТОВ'}</div>
    <svg width={L} height={176} style={{display: 'block', margin: '8px auto 0'}}><Road y={98} w={L} t={0} h={50} />
      <TankI x={push - 124} y={74} k={1.12} /><TankI x={push - 30} y={74} k={1.12} />{pr >= 1 && <Burst x={push + 38} y={74} u={(t * 2.3) % 1} r={24} />}
      {Array.from({length: 7}, (_, i) => <Cad key={i} x={392 + i * 34} y={i % 2 ? 80 : 62} k={0.98} />)}
      <path d={`M${L - 78},100 l0,-44 l14,-14 l14,14 l0,44 Z M${L - 69},42 l5,-26 l5,26 Z`} fill={C.accent} /><text x={L - 4} y={148} textAnchor="end" {...tx(23, C.accent)}>МОСКВА</text><text x={4} y={148} {...tx(23, 'rgba(255,255,255,.75)', 800)}>НЕМЦЫ</text>
      {Array.from({length: 12}, (_, i) => <rect key={i} x={132 + i * 45} y={140} width={38} height={26} rx={6} fill={i < d ? C.accent : 'rgba(255,255,255,.12)'} />)}</svg>
  </Panel>);
};
// моторизованный корпус: 200 танков и 20 000 солдат
const Corps: Wg<WK> = ({c}) => {
  const {f, fps, t, s, o} = useW(c), a = cl((t - T_200 + 0.1) / 0.8), b = cl((t - T_20K + 0.1) / 0.9), kb = pop(f, fps, T_20K - 0.1), n1 = Math.round(20 * a), n2 = Math.round(20 * b);
  return (<Panel y={c.y} s={s} o={o} label="МОТОРИЗОВАННЫЙ КОРПУС"><svg width={840} height={318} style={{display: 'block', margin: '10px auto 0'}}>
    <rect y={0} width={840} height={150} rx={16} fill="rgba(255,255,255,.06)" /><text x={24} y={92} {...tx(82, C.accent)} opacity={t < T_200 - 0.08 ? 0 : 1}>{Math.round(200 * a)}</text><text x={26} y={130} {...tx(27)}>ТАНКОВ</text>{Array.from({length: 20}, (_, i) => <TankI key={i} x={306 + (i % 10) * 55} y={i < 10 ? 46 : 104} k={0.8} o={i < n1 ? 1 : t < T_200 - 0.08 ? 0.18 + 0.3 * Math.max(0, Math.sin(t * 5 - i * 0.55)) : 0.18} />)}
    <g opacity={Math.max(0.16, cl(kb))}><rect y={166} width={840} height={150} rx={16} fill="rgba(255,255,255,.06)" /><text x={24} y={250} {...tx(66, C.accent)} opacity={t < T_20K - 0.08 ? 0 : 1}>{ru(Math.round(20 * b) * 1000)}</text><text x={26} y={294} {...tx(27)}>СОЛДАТ</text>{Array.from({length: 20}, (_, i) => <path key={i} d={MAN(0, 0)} transform={`translate(${312 + (i % 10) * 52},${i < 10 ? 176 : 244}) scale(1.36)`} fill={i < n2 ? '#C9CED8' : 'rgba(255,255,255,.12)'} />)}</g></svg></Panel>);
};
// два училища поднимают по тревоге
const Schools: Wg<WK> = ({c}) => {
  const {f, fps, t, s, o} = useW(c), al = t >= T_TRV - 0.05, bl = al ? 0.5 + 0.5 * Math.sin(t * 14) : 0, a = pop(f, fps, T_PEH - 0.05), b = pop(f, fps, T_ART - 0.05), k0 = pop(f, fps, tw('два военных') - 0.05), n = (t0: number, v: number) => ru(Math.round(v * cl((t - t0) / 0.6) / 50) * 50);
  return (<Panel y={c.y} s={s} o={o} label="ПОДОЛЬСК"><div style={{...big(76, al ? '#FF5A4D' : '#fff'), display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 22}}><svg width={62} height={62} viewBox="-31 -31 62 62"><circle r={30} fill="#FF5A4D" fillOpacity={0.28 * bl} /><path d="M-18,20 L-18,2 Q-18,-18 0,-18 Q18,-18 18,2 L18,20 Z" fill={bl > 0.5 ? '#FF8A7A' : '#A8342D'} stroke="#fff" strokeWidth={4} /></svg>{al ? 'ТРЕВОГА' : '5 ОКТЯБРЯ'}</div>
    <div style={{display: 'flex', gap: 18, justifyContent: 'center', marginTop: 14}}>{([['ПЕХОТНОЕ', 2000, a, T_PEH], ['АРТИЛЛЕРИЙСКОЕ', 1500, b, T_ART]] as [string, number, number, number][]).map(([nm, v, k, t0], i) => <div key={nm} style={{...box(Math.max(k, 0.42 * k0), 410, 192, k > 0.5), opacity: Math.max(0.16, cl(k), 0.55 * cl(k0))}}><svg width={400} height={92} style={{display: 'block', margin: '8px auto 0'}}>{i ? <><Gun x={150} y={58} k={1.02} /><Gun x={296} y={58} k={1.02} /></> : Array.from({length: 7}, (_, j) => <Cad key={j} x={62 + j * 46} y={50} k={1.02} />)}</svg><div style={{...big(28, '#fff'), marginTop: 4}}>{nm}</div><div style={{...big(42), opacity: cl(k)}}>≈{n(t0, v)}</div></div>)}</div></Panel>);
};
const Age: Wg<WK> = ({c}) => {
  const {f, fps, t, s, o} = useW(c), k = pop(f, fps, tw('восемнадцать девятнадцать') - 0.05);
  return (<Panel y={c.y} s={s} o={o} label="КУРСАНТАМ"><div style={{...big(128), opacity: Math.max(0.12, cl(k)), transform: `scale(${0.82 + 0.18 * k})`}}>18–19 <span style={{fontSize: 76, color: '#fff'}}>ЛЕТ</span></div><svg width={840} height={132} style={{display: 'block', margin: '6px auto 0'}}>{Array.from({length: 13}, (_, i) => { const q = pop(f, fps, T_AGE + 0.05 + i * 0.07); return <Cad key={i} x={52 + i * 61} y={74 + (1 - q) * 30} k={1.42 * q} o={cl(q)} />; })}</svg></Panel>);
};
// приказ: занять рубеж и продержаться 5–7 дней
const Task: Wg<WK> = ({c}) => {
  const {f, fps, t, s, o} = useW(c), a = pop(f, fps, T_RUBI - 0.05), i0 = pop(f, fps, tw('села Ильинское') - 0.05), b = pop(f, fps, tw('продержаться') - 0.05), r = pop(f, fps, tw('подойдут резервы') - 0.05);
  return (<div style={{position: 'absolute', top: c.y, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: o}}><div style={{width: 830, height: 366, boxSizing: 'border-box', position: 'relative', transform: `scale(${0.7 + 0.3 * s}) rotate(-1.2deg)`, background: '#E9E0C4', borderRadius: 8, padding: '20px 36px', boxShadow: '0 18px 60px rgba(0,0,0,.65)', color: '#1B2233', fontFamily: FONT}}>
    <div style={{display: 'flex', justifyContent: 'space-between', borderBottom: '4px solid #1B2233', paddingBottom: 8, fontWeight: 900, fontSize: 38, whiteSpace: 'nowrap'}}><span>ЗАДАЧА</span><span style={{color: '#A8342D'}}>5 ОКТЯБРЯ 1941</span></div>
    <div style={{fontWeight: 900, fontSize: 45, marginTop: 12, whiteSpace: 'nowrap', opacity: Math.max(0.12, cl(a))}}>ЗАНЯТЬ РУБЕЖ: <span style={{color: '#A8342D', opacity: cl(i0)}}>ИЛЬИНСКОЕ</span></div>
    <div style={{fontWeight: 900, fontSize: 45, marginTop: 6, whiteSpace: 'nowrap', opacity: Math.max(0.12, cl(b))}}>ПРОДЕРЖАТЬСЯ 5–7 ДНЕЙ</div>
    <div style={{display: 'flex', gap: 12, marginTop: 14}}>{Array.from({length: 7}, (_, i) => { const k = pop(f, fps, T_57 + 0.02 + i * 0.09); return <div key={i} style={{width: 94, height: 76, borderRadius: 10, boxSizing: 'border-box', border: '4px solid #A8342D', background: `rgba(168,52,45,${(i < 5 ? 0.92 : 0.16) * cl(k)})`, color: i < 5 && k > 0.4 ? '#fff' : '#A8342D', fontWeight: 900, fontSize: 40, lineHeight: '66px', textAlign: 'center', opacity: Math.max(0.25, cl(k))}}>{i + 1}</div>; })}</div>
    <div style={{fontWeight: 800, fontSize: 28, marginTop: 8, whiteSpace: 'nowrap', opacity: cl(r)}}>ПОКА НЕ ПОДОЙДУТ РЕЗЕРВЫ</div></div></div>);
};
const Forward: Wg<WK> = ({c}) => {
  const {f, fps, t, s, o} = useW(c), a = pop(f, fps, T_250 - 0.05), b = pop(f, fps, T_2P - 0.05), n = Math.round(250 * cl((t - T_250 + 0.05) / 0.8));
  return (<Panel y={c.y} s={s} o={o} label="ПЕРЕДОВОЙ ОТРЯД"><svg width={840} height={112} style={{display: 'block', margin: '10px auto 0'}}><Road y={86} w={840} t={-t * 1.6} h={44} />{Array.from({length: 5}, (_, i) => { const x = 930 - ((t - c.from) * 170 + 240 + i * 186) % 1010; return <g key={i} opacity={cl((x + 40) / 60) * cl((860 - x) / 60)}><TruckI x={x} y={78 + Math.sin(t * 17 + i) * 1.2} k={1.12} /></g>; })}</svg>
    <div style={{display: 'flex', gap: 18, justifyContent: 'center', marginTop: 14}}><div style={box(a, 410, 142)}><div style={{...big(84), marginTop: 10}}>{n}</div><div style={big(30, '#fff')}>КУРСАНТОВ</div></div><div style={box(b, 410, 142)}><div style={{display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16, marginTop: 12}}><span style={big(84)}>2</span><svg width={236} height={84}><Gun x={72} y={54} k={0.92} /><Gun x={186} y={54} k={0.92} /></svg></div><div style={big(30, '#fff')}>ПУШКИ</div></div></div></Panel>);
};
// мосты взрывают один за другим
const Bridges: Wg<WK> = ({c}) => {
  const {t, s, o} = useW(c), hit = t >= T_MOST - 0.1;
  return (<Panel y={c.y} s={s} o={o} label="КУРСАНТЫ И ДЕСАНТНИКИ"><div style={big(66, hit ? '#FF5A4D' : C.accent)}>{hit ? 'ВЗРЫВАЮТ МОСТЫ' : 'ОТХОДЯТ С БОЯМИ'}</div><div style={{display: 'flex', gap: 18, justifyContent: 'center', marginTop: 14}}>{['УГРА', 'ИЗВЕРЬ', 'ШАНЯ'].map((n, i) => { const a = t - T_MOST + 0.1 - [0, 0.75, 1.45][i], br = cl(a / 0.35); return <div key={n} style={{...box(1, 268, 150, false), border: `3px solid ${a > 0 ? '#FF5A4D' : 'rgba(255,255,255,.18)'}`}}><svg width={262} height={100} style={{display: 'block'}}><rect x={0} y={74} width={262} height={26} fill="#2C68B8" /><path d={`M${8 + (t * 30) % 40},86 h26 m30,0 h26 m30,0 h26 m30,0 h26`} stroke="#BFE0FF" strokeWidth={3} strokeOpacity={0.6} /><path d="M0,56 L40,56 L40,100 L0,100 Z M262,56 L222,56 L222,100 L262,100 Z" fill="#5A6B3E" />
    {[-1, 1].map(d => <g key={d} transform={`translate(${d < 0 ? 40 : 222},56) rotate(${-d * 26 * br * -1})`}><rect x={d < 0 ? 0 : -91} y={-5} width={91} height={11} fill="#F2F4F8" stroke="#0B0F17" strokeWidth={2.4} /><path d={d < 0 ? 'M4,-5 L22,-24 L44,-5 L66,-24 L88,-5' : 'M-4,-5 L-22,-24 L-44,-5 L-66,-24 L-88,-5'} stroke="#E9EEF5" strokeWidth={3.4} fill="none" /></g>)}<Burst x={131} y={50} u={a > 0 ? a / 0.7 : -1} r={46} /></svg><div style={big(30, a > 0 ? '#FF8A7A' : '#fff')}>{n}</div></div>; })}</div></Panel>);
};
const Twenty: Wg<WK> = ({c}) => {
  const {f, fps, t, s, o} = useW(c), k = pop(f, fps, T_20 - 0.05), u = cl((t - tw('в передовой') + 0.1) / (T_20 + 0.2 - tw('в передовой'))), N = 80, gone = Math.round(60 * u), ORD = Array.from({length: N}, (_, i) => i).sort((a, b) => rnd(a, 31) - rnd(b, 31)), dead = new Set(ORD.slice(0, gone));
  return (<Panel y={c.y} s={s} o={o} label="В ПЕРЕДОВОЙ РОТЕ"><div style={{...big(110), opacity: Math.max(0.08, cl(k)), transform: `scale(${0.82 + 0.18 * k})`}}>20 <span style={{fontSize: 62, color: '#fff'}}>ЧЕЛОВЕК</span></div><svg width={840} height={184} style={{display: 'block', margin: '8px auto 0'}}>{Array.from({length: N}, (_, i) => <path key={i} d={MAN((i % 20) * 41.6 + 12, Math.floor(i / 20) * 46 + 2)} fill={dead.has(i) ? 'rgba(255,255,255,.1)' : '#FF6A5A'} />)}</svg></Panel>);
};
// недостроенный дот: нет двери, нет щита, пушку ставят сами
const Pillbox: Wg<WK> = ({c}) => {
  const {f, fps, t, s, o} = useW(c), a = pop(f, fps, T_DV - 0.05), b = pop(f, fps, T_SCH - 0.05), g = cl((t - T_OR - 0.1) / 1.0), ge = g * g * (3 - 2 * g), own = t >= T_OR - 0.05;
  const tag = (x: number, y: number, k: number, l1: string, l2: string, anc: 'start' | 'end') => <g opacity={cl(k)} transform={`translate(${x},${y}) scale(${0.8 + 0.2 * k})`}><text textAnchor={anc} y={0} {...tx(33, '#FF5A4D')}>{l1}</text><text textAnchor={anc} y={36} {...tx(33, '#fff')}>{l2}</text></g>;
  return (<Panel y={c.y} s={s} o={o} label="ДОТ НА ИЛЬИНСКОМ РУБЕЖЕ"><div style={big(60, own ? C.accent : '#fff')}>{own ? 'ОРУДИЯ СТАВЯТ САМИ' : 'НЕ ДОСТРОЕН'}</div><svg width={860} height={262} style={{display: 'block', margin: '8px auto 0'}}>
    <path d="M0,228 Q220,214 430,222 T860,226 L860,262 L0,262 Z" fill="#4A5B35" /><path d="M262,228 L262,86 Q262,62 288,60 L590,60 Q612,62 612,86 L612,228 Z" fill="#AEB6C3" stroke="#0B0F17" strokeWidth={5} /><path d="M250,62 L624,62 L604,34 L274,34 Z" fill="#C9CED8" stroke="#0B0F17" strokeWidth={5} strokeLinejoin="round" />{[96, 132, 168, 204].map(y => <path key={y} d={`M266,${y} L608,${y}`} stroke="#8C96A8" strokeWidth={2.4} />)}
    <rect x={268} y={112} width={112} height={56} fill="#10151F" stroke="#0B0F17" strokeWidth={4} /><rect x={500} y={118} width={72} height={110} fill="#10151F" stroke="#0B0F17" strokeWidth={4} />
    {b > 0.05 && !own && <rect x={262} y={106} width={124} height={68} fill="none" stroke="#FF5A4D" strokeWidth={5} strokeDasharray="12 9" opacity={cl(b)} />}{a > 0.05 && !own && <rect x={494} y={112} width={84} height={118} fill="none" stroke="#FF5A4D" strokeWidth={5} strokeDasharray="12 9" opacity={cl(a)} />}
    {!own && tag(640, 146, a, 'НЕТ', 'ДВЕРИ', 'start')}{!own && tag(240, 122, b, 'НЕТ', 'БРОНЕЩИТА', 'end')}
    {own && <g>{ge > 0.02 && <g clipPath="url(#embr)"><Gun x={760 - 380 * ge} y={150} k={1.15} /></g>}<defs><clipPath id="embr"><path d="M0,0 L384,0 L384,262 L0,262 Z M498,116 L860,116 L860,262 L498,262 Z" /></clipPath></defs>{[0, 1, 2].map(i => { const x = 830 - 238 * ge + i * 52; return <Cad key={i} x={x} y={192 + Math.sin(t * 11 + i * 2) * 2.4} k={1.25} o={cl(g * 5)} />; })}</g>}</svg></Panel>);
};
const Allies: Wg<WK> = ({c}) => {
  const {f, fps, t, s, o} = useW(c), a = pop(f, fps, T_ZEN - 0.05), b = pop(f, fps, T_312 - 0.05);
  return (<Panel y={c.y} s={s} o={o} label="ОБОРОНУ ЗАНИМАЮТ РЯДОМ"><div style={{display: 'flex', gap: 18, justifyContent: 'center', marginTop: 14}}><div style={box(a, 410, 252)}><svg width={404} height={170} style={{display: 'block', marginTop: 8}}><Flak x={150} y={122} k={1.22} t={t} /><Cad x={262} y={122} k={1.15} /><Cad x={318} y={122} k={1.15} /></svg><div style={{...big(42), marginTop: 6}}>ЗЕНИТЧИКИ</div></div>
    <div style={box(b, 410, 252)}><div style={{...big(76), marginTop: 12}}>312-я</div><div style={{...big(29, '#fff'), marginTop: 2}}>СТРЕЛКОВАЯ ДИВИЗИЯ</div><svg width={404} height={108} style={{display: 'block', marginTop: 8}}>{Array.from({length: 7}, (_, i) => <Cad key={i} x={62 + i * 47} y={62} k={1.1} />)}</svg></div></div></Panel>);
};
// штурм: сначала бомбы, потом снаряды, потом танки
const Assault: Wg<WK> = ({c}) => {
  const {f, fps, t, s, o} = useW(c), K = [T_BOM, T_TYA, T_TIP].map(v => pop(f, fps, v - 0.05));
  return (<Panel y={c.y} s={s} o={o} label="ШТУРМ ИЛЬИНСКОГО РУБЕЖА"><div style={{display: 'flex', gap: 16, justifyContent: 'center', marginTop: 14}}>{['АВИАЦИЯ', 'ТЯЖЁЛЫЕ ОРУДИЯ', 'ТАНКИ И ПЕХОТА'].map((n, i) => <div key={n} style={{...box(K[i], 278, 252), border: `4px solid ${K[i] > 0.5 ? '#FF5A4D' : 'rgba(255,255,255,.14)'}`}}><svg width={270} height={196} style={{display: 'block'}}><path d="M0,176 L270,176 L270,196 L0,196 Z" fill="#4A5B35" />
    {i === 0 && <>{[0, 1].map(j => <PlaneI key={j} x={78 + j * 108} y={52 + j * 20 + 4 * Math.sin(t * 5 + j)} k={1.05} a={0} />)}{[0, 1, 2].map(j => { const u = (t * 1.5 + j / 3) % 1; return u < 0.72 ? <path key={j} d="M-5,-10 L5,-10 L5,6 L0,14 L-5,6 Z" transform={`translate(${62 + j * 68},${86 + 118 * u})`} fill="#E9EEF5" /> : <Burst key={j} x={62 + j * 68} y={172} u={(u - 0.72) / 0.28} r={30} />; })}</>}
    {i === 1 && <><g transform="translate(200,138)" strokeLinecap="round"><path d="M0,0 L48,34" stroke="#8C96A8" strokeWidth={9} /><path d="M0,-6 L-104,-70" stroke="#0B0F17" strokeWidth={22} /><path d="M0,-6 L-104,-70" stroke="#C9CED8" strokeWidth={15} /><circle cy={16} r={26} fill="#1A1E26" stroke="#C9CED8" strokeWidth={6} /></g><Burst x={88} y={62} u={(t * 1.7) % 1} r={34} /></>}
    {i === 2 && <><TankI x={92 + 6 * Math.sin(t * 6)} y={156} k={1.7} />{[0, 1, 2].map(j => <path key={j} d={MAN(0, 0)} transform={`translate(${168 + j * 32},${108 + 3 * Math.sin(t * 9 + j)}) scale(1.5)`} fill="#C9CED8" />)}<Burst x={166} y={136} u={(t * 2.1) % 1} r={20} /></>}</svg><div style={{...big(24.5, '#fff'), marginTop: 12}}>{n}</div></div>)}</div></Panel>);
};
// обход с юга: стрелка огибает рубеж и выходит на шоссе с тыла
const Flank: Wg<WK> = ({c}) => {
  const {t, s, o} = useW(c), rear = t >= T_SPI - 0.05, u = cl((t - T_OBH) / (T_SPI + 0.35 - T_OBH)), e = u * u * (3 - 2 * u), P0: [number, number][] = [[70, 96], [150, 170], [300, 214], [470, 214], [590, 170], [622, 112]];
  const pt = (v: number): [number, number] => { const q = v * (P0.length - 1), i = Math.min(P0.length - 2, Math.floor(q)), w = q - i, g = (k: 0 | 1) => { const a = P0[Math.max(0, i - 1)][k], b = P0[i][k], d = P0[i + 1][k], h = P0[Math.min(P0.length - 1, i + 2)][k]; return 0.5 * (2 * b + (d - a) * w + (2 * a - 5 * b + 4 * d - h) * w * w + (3 * b - a - 3 * d + h) * w * w * w); }; return [g(0), g(1)]; };
  const N = 40, D = 'M' + Array.from({length: N + 1}, (_, i) => pt(e * i / N)).map(p => p.map(v => v.toFixed(1)).join(',')).join('L'), h = pt(e), h0 = pt(Math.max(0, e - 0.03)), ang = Math.atan2(h[1] - h0[1], h[0] - h0[0]) * 180 / Math.PI;
  return (<Panel y={c.y} s={s} o={o} label="ИЛЬИНСКИЙ РУБЕЖ"><div style={big(68, rear ? '#FF5A4D' : C.accent)}>{rear ? 'НЕМЦЫ В ТЫЛУ' : 'ОБХОД С ЮГА'}</div><svg width={840} height={240} style={{display: 'block', margin: '6px auto 0'}}><Road y={84} w={840} h={46} t={0} /><path d="M330,6 Q312,60 326,100 T350,176" fill="none" stroke="#FFB3A8" strokeWidth={20} strokeLinecap="round" /><path d="M330,6 Q312,60 326,100 T350,176" fill="none" stroke="#C93A30" strokeWidth={12} strokeLinecap="round" />
    {[0, 1, 2, 3].map(i => <Cad key={i} x={372 + (i % 2) * 42} y={44 + Math.floor(i / 2) * 78} k={0.92} />)}<text x={440} y={150} {...tx(23)}>КУРСАНТЫ</text>
    {e > 0.01 && <><path d={D} fill="none" stroke="#05080F" strokeWidth={30} strokeLinecap="round" /><path d={D} fill="none" stroke="#C3CAD6" strokeWidth={19} strokeLinecap="round" /><path d="M26,0 L-14,-25 L-14,25 Z" transform={`translate(${h[0]},${h[1]}) rotate(${ang})`} fill="#C3CAD6" stroke="#05080F" strokeWidth={4} /></>}<TankI x={64} y={84} k={1.3} /><text x={824} y={46} textAnchor="end" {...tx(26, C.accent)}>К МОСКВЕ →</text></svg></Panel>);
};
const FlagP = (t: number, w = 62, h = 40) => { const y = (x: number) => 4.5 * Math.sin(t * 8 - x * 0.07) * (x / w); const X = [0, w * 0.25, w * 0.5, w * 0.75, w]; return 'M' + X.map(x => `${x},${y(x).toFixed(1)}`).join('L') + 'L' + X.slice().reverse().map(x => `${x},${(h + y(x)).toFixed(1)}`).join('L') + 'Z'; };
// колонна со стороны Москвы: на головном танке красный флаг
const FlagW: Wg<WK> = ({c}) => {
  const {f, fps, t, s, o} = useW(c), fl = pop(f, fps, T_FLAG - 0.1), own = t >= T_POK - 0.05, red = t >= T_FLAG - 0.05, q = pop(f, fps, T_POK + 0.2), dx = Math.max(0, 1 - (t - c.from) / 2.2);
  return (<Panel y={c.y} s={s} o={o} label="СО СТОРОНЫ МОСКВЫ"><div style={big(76, own ? '#fff' : red ? '#FF5A4D' : C.accent)}>{own ? 'ПОДКРЕПЛЕНИЕ?' : red ? 'КРАСНЫЙ ФЛАГ' : '15 ТАНКОВ'}</div><svg width={840} height={228} style={{display: 'block', margin: '6px auto 0'}}><Road y={176} w={840} t={-t * 0.9} h={64} />
    <g opacity={cl((t - tw('идут к') + 0.05) / 0.25) * cl((T_FLAG - 0.3 - t) / 0.25)}><text x={8} y={62} {...tx(34, '#FF8A7A')}>← К РУБЕЖУ</text></g><g opacity={cl((t - tw('со стороны') + 0.05) / 0.25) * cl((T_POK - t) / 0.25)}><text x={832} y={62} textAnchor="end" {...tx(34, C.accent)}>ОТ МОСКВЫ</text></g>
    {Array.from({length: 5}, (_, i) => <g key={i} transform={`translate(${340 + i * 118 + 260 * dx * dx},${166 + Math.sin(t * 19 + i) * 1.2}) scale(-1,1)`}><TankI x={0} y={0} k={1.55} /></g>)}
    <g transform={`translate(${190 + 260 * dx * dx},${158 + Math.sin(t * 19) * 1.2})`}><g transform="scale(-1,1)"><TankI x={0} y={0} k={2.1} /></g><g opacity={cl(fl)} transform={`translate(6,-34) scale(${0.6 + 0.4 * fl})`}><path d="M0,0 L0,-104" stroke="#E9EEF5" strokeWidth={6} strokeLinecap="round" /><path d={FlagP(t, 92, 58)} transform="translate(2,-104)" fill="#E2281E" stroke="#0B0F17" strokeWidth={3.4} strokeLinejoin="round" /></g></g>
    {own && [0, 1].map(i => <g key={i} transform={`translate(${46 + i * 48},${158 - 5 * Math.abs(Math.sin(t * 6 + i))})`}><Cad x={0} y={0} k={1.15 * q} /><path d="M12,2 L28,-26" stroke="#FFB3A8" strokeWidth={7} strokeLinecap="round" opacity={cl(q)} /></g>)}</svg></Panel>);
};
// засада: из пятнадцати танков уходит один
const Ambush: Wg<WK> = ({c}) => {
  const {f, fps, t, s, o} = useW(c), n = Array.from({length: 14}, (_, k) => HIT_AT(k)).filter(v => t >= v).length, one = t >= T_ODN - 0.35, k1 = pop(f, fps, T_ODN - 0.35), ORD = [0, 9, 4, 12, 2, 7, 11, 1, 6, 13, 3, 10, 5, 8];
  return (<Panel y={c.y} s={s} o={o} label="ОГОНЬ ПО КОЛОННЕ"><div style={{...big(one ? 78 : 92, one ? '#fff' : C.accent), transform: one ? `scale(${0.85 + 0.15 * k1})` : undefined}}>{one ? <>УШЁЛ <span style={{color: C.accent}}>ОДИН ТАНК</span></> : <><span style={{fontSize: 56, color: '#fff'}}>ПОДБИТО</span> {n} <span style={{fontSize: 56, color: '#fff'}}>ИЗ 15</span></>}</div><svg width={840} height={222} style={{display: 'block', margin: '8px auto 0'}}>
    {Array.from({length: 15}, (_, i) => { const x = i < 8 ? 56 + i * 104 : 108 + (i - 8) * 104, y = i < 8 ? 62 : 172, h = ORD.indexOf(i), a = h >= 0 ? t - HIT_AT(h) : -1, dead = a > 0, fy = 0.7 + 0.3 * Math.sin(t * 16 + i * 2); const go = i === 14 && one ? 26 * cl(k1) : 0;
      return <g key={i}><g transform={`translate(${x + go},${y}) scale(${i === 14 ? 1 : -1},1)`}><TankI x={0} y={0} k={1.32} o={dead ? 0.32 : 1} /></g>{i === 14 && one && <rect x={x - 50 + go} y={y - 42} width={108} height={70} rx={14} fill="none" stroke={C.accent} strokeWidth={5} opacity={cl(k1)} />}{dead && <g transform={`translate(${x},${y - 8})`}><path d={`M-20,10 Q-24,-14 -8,${-26 * fy - 12} Q-2,-18 6,${-38 * fy - 8} Q15,-16 20,10 Z`} fill="#FF7A1A" /><path d={`M-10,10 Q-10,-8 0,${-18 * fy - 6} Q10,-6 10,10 Z`} fill="#FFE08A" /></g>}{dead && a < 0.6 && <Burst x={x} y={y - 6} u={a / 0.6} r={34} />}</g>; })}</svg></Panel>);
};
const Guns5: Wg<WK> = ({c}) => {
  const {f, fps, t, s, o} = useW(c), k = pop(f, fps, T_5OR - 0.05), L5 = [1, 4, 6, 9, 11], u = cl((t - c.from - 0.4) / (T_5OR - c.from));
  return (<Panel y={c.y} s={s} o={o} label="У КУРСАНТОВ ОСТАЛОСЬ"><div style={{...big(108), opacity: Math.max(0.1, cl(k)), transform: `scale(${0.82 + 0.18 * k})`}}>5 <span style={{fontSize: 68, color: '#fff'}}>ОРУДИЙ</span></div><svg width={840} height={148} style={{display: 'block', margin: '8px auto 0'}}>{Array.from({length: 12}, (_, i) => { const ok = L5.includes(i), dead = !ok && rnd(i, 41) < u * 1.02; return <Gun key={i} x={86 + (i % 6) * 138} y={i < 6 ? 44 : 118} k={0.86} dead={dead} o={dead ? 0.32 : 1} />; })}</svg></Panel>);
};
// донесение генерала Смирнова
const Report: Wg<WK> = ({c}) => {
  const {f, fps, t, s, o} = useW(c), z = 1.02 + 0.05 * cl((t - c.from) / (c.to - c.from)), a = pop(f, fps, T_12D - 0.05), b = pop(f, fps, T_LP - 0.05), d = pop(f, fps, tw('докладывает') - 0.05);
  return (<Frame y={c.y} s={s} o={o} w={920} h={388}><Face k="smirnov" col={C.accent} z={z} w={270} h={330} /><div style={{flex: 1, height: 336, boxSizing: 'border-box', background: '#E9E0C4', borderRadius: 8, padding: '18px 24px', color: '#1B2233', fontFamily: FONT, transform: 'rotate(1deg)', backgroundImage: 'repeating-linear-gradient(180deg, transparent 0 54px, rgba(27,34,51,.12) 54px 56px)'}}>
    <div style={{fontWeight: 900, fontSize: 35, whiteSpace: 'nowrap', borderBottom: '4px solid #1B2233', paddingBottom: 8}}>ГЕНЕРАЛ СМИРНОВ</div><div style={{fontWeight: 800, fontSize: 26, color: '#A8342D', marginTop: 8, opacity: cl(d)}}>ДОКЛАДЫВАЕТ:</div>
    <div style={{fontWeight: 900, fontSize: 43, lineHeight: 1.08, marginTop: 6, whiteSpace: 'nowrap', opacity: cl(a), transform: `translateX(${(1 - cl(a)) * 30}px)`}}>ИДЁТ 12-й ДЕНЬ<br />ОБОРОНЫ,</div><div style={{fontWeight: 900, fontSize: 43, lineHeight: 1.08, marginTop: 6, color: '#A8342D', whiteSpace: 'nowrap', opacity: cl(b), transform: `translateX(${(1 - cl(b)) * 30}px)`}}>ЛЮДИ ПАДАЮТ<br />НА ХОДУ</div></div></Frame>);
};
// дот, замаскированный под сарай
const Barn: Wg<WK> = ({c}) => {
  const {t, s, o} = useW(c), xr = cl((t - tw('сарай', 0, 'e') + 0.35) / 0.5), hit = t >= T_BYU - 0.05, sil = t >= T_ZAM - 0.05 && t < T_STR - 0.05, again = t >= T_STR - 0.05, ph = (t * 2.1) % 1, fl = again && ph < 0.2 ? 1 - ph / 0.2 : 0;
  return (<Panel y={c.y} s={s} o={o} label="ДОТ ЛЕЙТЕНАНТА АЛЁШКИНА"><div style={big(66, again ? C.accent : sil ? '#8C96A8' : hit ? '#FF5A4D' : '#fff')}>{again ? 'СТРЕЛЯЕТ СНОВА' : sil ? 'ЗАМОЛЧАЛ' : hit ? 'ПО НЕМУ БЬЮТ' : xr > 0.5 ? 'А ВНУТРИ — ДОТ' : 'ПОХОЖ НА САРАЙ'}</div><svg width={860} height={256} style={{display: 'block', margin: '6px auto 0'}}><path d="M0,222 Q240,212 430,218 T860,220 L860,256 L0,256 Z" fill="#4A5B35" />
    <g opacity={sil ? 0.55 : 1}><path d="M322,218 L322,112 L600,112 L600,218 Z" fill="#AEB6C3" stroke="#0B0F17" strokeWidth={5} /><rect x={326} y={138} width={92} height={42} fill="#10151F" /><Gun x={424} y={178} k={1.12} />{[0, 1].map(i => <Cad key={i} x={508 + i * 50} y={182} k={1.08} />)}
      <g opacity={1 - 0.8 * xr}><rect x={300} y={100} width={322} height={120} fill="#A9793F" stroke="#0B0F17" strokeWidth={5} />{Array.from({length: 12}, (_, i) => <path key={i} d={`M${326 + i * 25},102 L${326 + i * 25},218`} stroke="#5A3F22" strokeWidth={3} />)}<rect x={500} y={132} width={66} height={86} fill="#6B4A2A" stroke="#5A3F22" strokeWidth={4} /><path d="M500,132 L566,218 M566,132 L500,218" stroke="#5A3F22" strokeWidth={4} /></g>
      <path d="M276,104 L330,30 L592,30 L646,104 Z" fill="#6B4A2A" stroke="#0B0F17" strokeWidth={5} strokeLinejoin="round" /><path d="M296,84 L626,84 M312,62 L610,62" stroke="#8C6A42" strokeWidth={4} /></g>
    {hit && !again && !sil && [0, 1, 2].map(i => { const u = ((t - T_BYU) * 1.8 + i * 0.36) % 1.1; return <Burst key={i} x={[312, 470, 602][i]} y={[150, 40, 128][i]} u={u} r={44} />; })}{sil && [0, 1, 2, 3].map(i => { const v = (t * 0.7 + i / 4) % 1; return <circle key={i} cx={390 + i * 46 + v * 20} cy={60 - v * 60} r={14 + v * 24} fill="#8C8F96" fillOpacity={0.6 * (1 - v)} />; })}
    {fl > 0 && <g><path d={`M344,156 L${290 - 40 * fl},132 L${300 - 20 * fl},150 L${236 - 60 * fl},158 L${300 - 20 * fl},166 L${290 - 40 * fl},182 Z`} fill="#FFD36A" /><circle cx={330} cy={157} r={18 * fl + 5} fill="#FFF4C2" /></g>}{again && [0, 1].map(i => { const u = (t * 2.1 + i * 0.5) % 1; return <path key={i} d={`M${250 - 250 * u},157 l-34,0`} stroke="#FFE9A8" strokeWidth={6} strokeLinecap="round" opacity={1 - u} />; })}{(t < T_BYU || again) && <TankI x={64} y={196} k={1.35} />}</svg></Panel>);
};
// потери: фигурка — сто человек
const Loss: Wg<WK> = ({c}) => {
  const {t, s, o} = useW(c), u = cl((t - T_2T + 0.15) / 1.0), n = Math.round(25 * u);
  return (<Panel y={c.y} s={s} o={o} label="ПОГИБЛИ, ПО САМОЙ ЧАСТОЙ ОЦЕНКЕ"><div style={{...big(116, '#FF6A5A'), opacity: t < T_2T - 0.1 ? 0.12 : 1}}>≈{ru(t < T_2T - 0.1 ? 2500 : n * 100)}</div><svg width={840} height={168} style={{display: 'block', margin: '4px auto 0'}}>{Array.from({length: 35}, (_, i) => { const r = i < 18 ? 0 : 1, x = r ? 48 + (i - 18) * 46.5 : 25 + i * 46.5; return <path key={i} d={MAN(0, 0)} transform={`translate(${x - 18},${r * 86}) scale(1.62)`} fill={i < n ? '#FF6A5A' : 'rgba(255,255,255,.3)'} />; })}</svg><div style={{...big(36, 'rgba(255,255,255,.8)'), marginTop: 8}}>ИЗ 3500 КУРСАНТОВ</div></Panel>);
};
// ждали 5–7 дней — дали почти две недели
const Compare: Wg<WK> = ({c}) => {
  const {f, fps, t, s, o} = useW(c), t7 = tw('пять-семь', 1), kb = pop(f, fps, T_ON - 0.05), n2 = Math.round(13 * cl((t - T_ON) / (T_2N + 0.75 - T_ON))), row = (y: number, name: string, val: string, on: (i: number) => number, col: string, k: number) => <g transform={`translate(0,${y})`} opacity={Math.max(0.15, cl(k))}><text x={6} y={30} {...tx(32, 'rgba(255,255,255,.8)')}>{name}</text><text x={834} y={32} textAnchor="end" {...tx(42, col)}>{val}</text>{Array.from({length: 14}, (_, i) => { const v = on(i); return <rect key={i} x={6 + i * 59.4} y={46} width={51} height={64} rx={9} fill={v > 0 ? col : 'rgba(255,255,255,.07)'} fillOpacity={v > 0 ? v : 1} stroke={v > 0 ? col : 'rgba(255,255,255,.16)'} strokeWidth={3} />; })}</g>;
  return (<Panel y={c.y} s={s} o={o} label="СКОЛЬКО ДЕРЖАЛИ ДОРОГУ"><svg width={840} height={284} style={{display: 'block', margin: '14px auto 0'}}>{row(0, 'ЖДАЛИ', '5–7 ДНЕЙ', i => { const k = pop(f, fps, t7 + i * 0.09); return i < 7 && k > 0.3 ? (i < 5 ? 1 : 0.35) : 0; }, '#C3CAD6', 1)}{row(148, 'ДАЛИ МОСКВЕ', t >= T_2N - 0.05 ? 'ПОЧТИ 2 НЕДЕЛИ' : '', i => i < n2 ? 1 : 0, C.accent, kb)}</svg></Panel>);
};
const WGT: Record<Exclude<WK, 'gen'>, Wg<WK>> = {hook: Hook, corps: Corps, schools: Schools, age: Age, task: Task, forward: Forward, bridges: Bridges, twenty: Twenty, pillbox: Pillbox, allies: Allies, assault: Assault, flank: Flank, flag: FlagW, ambush: Ambush, guns5: Guns5, report: Report, barn: Barn, loss: Loss, compare: Compare};
export const Callouts: React.FC = () => {
  const {t} = useT();
  return <>{CALLS.map((c, i) => {
    if (t < c.from || t >= c.to) return null;
    switch (c.k) {
      case 'counter': return <Counter key={i} c={c} />;
      case 'stamp': return <Stamp key={i} c={c} />;
      case 'title': return <Title key={i} c={c} />;
      case 'gen': return <Gen key={i} c={c} />;
      default: { const G = WGT[c.k]; return <G key={i} c={c} />; }
    }
  })}</>;
};

// полоса внизу: день обороны; отметка — сколько требовал приказ
const dayIn = (t: number) => { let i = 0; while (i < DAY_K.length - 2 && DAY_K[i + 1][0] <= t) i++; const a = DAY_K[i], b = DAY_K[i + 1]; return a[1] + (b[1] - a[1]) * cl((t - a[0]) / (b[0] - a[0])); };
export const Bars: React.FC = () => {
  const {t} = useT(), from = T_POD + 0.4, to = T_OST - 0.1;
  if (t < from - 0.3 || t > to) return null;
  const o = Math.min(1, (t - from + 0.3) / 0.4, (to - t) / 0.4), d = dayIn(t), N = 14, BW = 238, over = d > 7.02, n = Math.round(d);
  return (<div style={{position: 'absolute', top: 1502, left: 90, width: 790, opacity: o}}>
    <div style={{display: 'flex', alignItems: 'center', gap: 18, background: 'rgba(8,12,22,.9)', borderRadius: 18, padding: '12px 22px', boxShadow: '0 10px 40px rgba(0,0,0,.5)'}}>
      <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 30, color: '#fff', whiteSpace: 'nowrap', width: 208}}>ДЕРЖАТСЯ</div>
      <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 30, color: C.accent, whiteSpace: 'nowrap', width: 132}}>ДЕНЬ {n}</div>
      <svg width={BW} height={30} style={{flex: 'none'}}><rect y={6} width={BW} height={18} rx={9} fill="rgba(255,255,255,.14)" /><rect y={6} width={Math.min(d, 7) / N * BW} height={18} rx={9} fill={C.accent} />{over && <rect x={7 / N * BW} y={6} width={(d - 7) / N * BW} height={18} fill="#FF6A5A" />}<rect x={7 / N * BW - 2.5} y={0} width={5} height={30} rx={2} fill="#fff" /></svg>
      <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 21, color: 'rgba(255,255,255,.8)', whiteSpace: 'nowrap'}}>НУЖНО 7</div>
    </div>
  </div>);
};

// финал без вопроса
export const Finale: React.FC = () => {
  const {t, f, fps} = useT();
  if (t < FIN_T) return null;
  const a = pop(f, fps, FIN_T), b = pop(f, fps, FIN2_T), c = pop(f, fps, FIN3_T), d = pop(f, fps, FIN3_T + 0.9);
  const row = (k: number): React.CSSProperties => ({transform: `scale(${0.8 + 0.2 * k})`, opacity: Math.min(1, k), whiteSpace: 'nowrap'});
  return (
    <div style={{position: 'absolute', top: 285, left: 40, right: 40, textAlign: 'center', fontFamily: FONT, fontWeight: 900, textShadow: '0 6px 30px #000, 0 0 4px #000'}}>
      <div style={{...row(a), fontSize: 66, color: '#fff', lineHeight: 1.1}}>РЕЗЕРВЫ ПОДОШЛИ</div>
      <div style={{...row(b), fontSize: 68, color: C.accent, lineHeight: 1.05, marginTop: 6}}>НЕМЦЕВ ОСТАНОВИЛИ</div>
      <div style={{...row(c), fontSize: 52, color: '#fff', lineHeight: 1.1, marginTop: 28}}>ДОРОГУ ДЕРЖАЛИ</div>
      <div style={{...row(c), fontSize: 61, color: '#FF6A5A', lineHeight: 1.05, marginTop: 4}}>ПОДОЛЬСКИЕ КУРСАНТЫ</div>
      <div style={{display: 'inline-block', marginTop: 28, background: C.sov, border: '3px solid rgba(255,255,255,.85)', borderRadius: 60, padding: '10px 44px', fontSize: 40, color: '#fff', boxShadow: '0 10px 40px rgba(0,0,0,.6)', textShadow: 'none', ...row(d)}}>5 – 20 ОКТЯБРЯ 1941</div>
    </div>
  );
};

// ── погода: осенний дождь и снег ──
const lin = (tl: TLs, t: number) => { let i = 0; while (i < tl.length - 1 && tl[i + 1].t <= t) i++; const a = tl[i], b = tl[Math.min(i + 1, tl.length - 1)]; return b.t === a.t ? a.f : a.f + (b.f - a.f) * Math.min(1, Math.max(0, (t - a.t) / (b.t - a.t))); };
const FLAKES = Array.from({length: 100}, (_, i) => ({x: rnd(i, 1) * W, sp: 90 + rnd(i, 2) * 170, ph: rnd(i, 3) * (H + 80), r: 1.6 + rnd(i, 4) * 3.4, amp: 14 + rnd(i, 5) * 36, fq: 0.5 + rnd(i, 6) * 1.2, ph2: rnd(i, 7) * 6.28, a: 0.35 + rnd(i, 8) * 0.5}));
const DROPS = Array.from({length: 150}, (_, i) => ({x: rnd(i, 11) * (W + 300), sp: 1500 + rnd(i, 12) * 900, ph: rnd(i, 13) * (H + 200), l: 34 + rnd(i, 14) * 40}));
export const Weather: React.FC = () => {
  const {t} = useT();
  const sn = lin(SNOW_TL, t) * 0.7, rn = lin(RAIN_TL, t);
  if (sn <= 0.005 && rn <= 0.005) return null;
  return (<div style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}>
    {sn > 0.005 && <div style={{position: 'absolute', inset: 0, background: `radial-gradient(ellipse at 50% 48%, rgba(120,170,230,0) 52%, rgba(120,175,235,${(0.2 * sn).toFixed(3)}) 100%)`}} />}
    <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
      {rn > 0.005 && <path stroke="#BFD6F2" strokeWidth={2.6} strokeLinecap="round" strokeOpacity={0.5 * rn} fill="none" d={DROPS.map(q => { const y = ((t * q.sp + q.ph) % (H + 200)) - 100, x = q.x - y * 0.16; return `M${x.toFixed(1)},${y.toFixed(1)}l${(-q.l * 0.16).toFixed(1)},${q.l.toFixed(1)}`; }).join('')} />}
      {/* по одному контуру на уровень яркости и без opacity-групп: иначе браузер при рендере теряет плитки (пропадали субтитры) */}
      {sn > 0.005 && [0, 1, 2].map(b => <path key={'s' + b} fill="#F3F8FF" fillOpacity={(0.42 + b * 0.17) * sn} d={FLAKES.filter((_, i) => i % 3 === b).map(fl => {
        const y = ((t * fl.sp + fl.ph) % (H + 80)) - 40, x = (((fl.x + Math.sin(t * fl.fq + fl.ph2) * fl.amp + t * 18) % W) + W) % W, r = fl.r;
        return `M${(x - r).toFixed(1)},${y.toFixed(1)}a${r},${r} 0 1,0 ${2 * r},0a${r},${r} 0 1,0 ${-2 * r},0`; }).join('')} />)}
    </svg>
  </div>);
};

export const Plates: React.FC = () => {
  const {t, f, fps} = useT();
  const p = PLATES.find(x => t >= x.from && t < x.to);
  if (!p) return null;
  const sp = spring({frame: f - p.from * fps, fps, config: {damping: 14, stiffness: 140, mass: 0.8}});
  const out = Math.min(1, (p.to - t) / 0.25);
  const k = (t - p.from) / (p.to - p.from);
  const zoom = 1.04 + 0.08 * k;
  return (
    <div style={{position: 'absolute', top: 440, left: 0, right: 150, display: 'flex', justifyContent: 'center', opacity: Math.min(1, sp * 3) * out, transform: `translateY(${(1 - sp) * 50}px) rotate(${p.rot}deg) scale(${0.85 * (0.88 + 0.12 * Math.min(1, sp))})`, transformOrigin: '50% 0%'}}>
      <div style={{background: '#EDEBE4', padding: '14px 14px 0', borderRadius: 6, boxShadow: '0 24px 70px rgba(0,0,0,.65)', width: 800}}>
        <div style={{width: 772, height: 480, overflow: 'hidden', background: '#000'}}>
          {PHOTOS[p.img] ? (p.fit === 'contain' ? <div style={{position: 'relative', width: '100%', height: '100%', overflow: 'hidden'}}><Img src={staticFile(`photos/${p.img}.jpg`)} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', filter: 'blur(28px) brightness(.55)', transform: 'scale(1.3)'}} /><Img src={staticFile(`photos/${p.img}.jpg`)} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'contain', transform: `scale(${zoom})`}} /></div> : <Img src={staticFile(`photos/${p.img}.jpg`)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: p.pos || '50% 40%', transform: `scale(${zoom})`}} />) : <div style={{width: '100%', height: '100%', background: 'linear-gradient(135deg,#3a3f4a,#1b1f27)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 44, color: 'rgba(255,255,255,.35)', textAlign: 'center', padding: 40}}>ФОТО ПОЯВИТСЯ ЗДЕСЬ</div>}
        </div>
        <div style={{padding: '12px 4px 14px', fontFamily: FONT, fontWeight: 800, fontSize: 26, color: '#1B2233', letterSpacing: 0.5}}>{p.cap}</div>
      </div>
    </div>
  );
};


