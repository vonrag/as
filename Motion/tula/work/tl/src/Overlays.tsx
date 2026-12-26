import React from 'react';
import {spring, useCurrentFrame, useVideoConfig, staticFile, Img} from 'remotion';
import {C, FONT, PORTRAITS, PHOTOS, W, H} from './theme';
import {dateAt, CALLS, Call, WK, PLATES, FIN_T, FIN2_T, FIN3_T, FIN4_T, SNOW_TL, RAIN_TL, DAY_K, DAYS, tw, hookU, hookDay, T_NO, T_KUR, T_STO, T_170, T_50, T_NEP, T_NK, T_ZEN, T_RAB, T_15, T_4D, T_29, T_40, T_2Z, T_DVE, T_14, T_ROV, T_VRY, T_OTB, T_38, T_BAR, T_VOS, T_NO2, T_CHI, T_PUS, T_PUL, T_MIN, T_POT, T_VEN, T_TAM, T_BEL, T_NAZ, T_2D, T_NAV, T_3DK, T_ZHD, T_SHO, T_KL, T_10, T_ZHU, T_DVA, T_VYA, T_V3, T_MNO, T_BOL, T_ESL, T_ZAN, T_17, T_SEV, T_MOR, T_35, T_GOR, T_PEH} from './data';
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
  const v = Math.abs(c.n) < 10 ? c.n : Math.round(c.n * e);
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
// боец: шинель, лицо, пилотка
const Cad: React.FC<{x: number; y: number; k?: number; o?: number; grey?: boolean}> = ({x, y, k = 1, o = 1, grey}) => (<g transform={`translate(${x},${y}) scale(${Math.max(0.01, k)})`} opacity={o}><path d="M-17,34 L-17,8 Q-17,-6 0,-6 Q17,-6 17,8 L17,34 Z" fill={grey ? '#3A4356' : CAD} stroke={grey ? '#6B7588' : '#FFB3A8'} strokeWidth={3} /><circle cy={-17} r={10} fill={grey ? '#6B7588' : '#F0D2B0'} stroke="#0B0F17" strokeWidth={2.4} /><path d="M-12,-20 Q-9,-35 4,-33 Q13,-30 12,-19 Z" fill={grey ? '#4A5261' : '#7D8B4E'} stroke="#0B0F17" strokeWidth={2.4} />{!grey && <circle cx={1} cy={-26} r={2.6} fill="#E2281E" />}</g>);
// 45-мм пушка: ствол влево
const Gun: React.FC<{x: number; y: number; k?: number; o?: number; dead?: boolean; flip?: boolean}> = ({x, y, k = 1, o = 1, dead, flip}) => (<g transform={`translate(${x},${y}) scale(${flip ? -k : k},${k})`} opacity={o} strokeLinecap="round"><path d="M8,-6 L62,18" stroke={dead ? '#4A5261' : '#C9CED8'} strokeWidth={7} /><path d="M0,-14 L-66,-20" stroke="#0B0F17" strokeWidth={11} /><path d="M0,-14 L-66,-20" stroke={dead ? '#5A6476' : '#E9EEF5'} strokeWidth={6.5} /><path d="M-14,-42 L-4,-44 L2,6 L-12,6 Z" fill={dead ? '#4A5261' : '#8C9A63'} stroke="#0B0F17" strokeWidth={3} strokeLinejoin="round" /><circle cx={2} cy={8} r={17} fill="#1A1E26" stroke={dead ? '#5A6476' : '#E9EEF5'} strokeWidth={5} /><circle cx={2} cy={8} r={4} fill={dead ? '#5A6476' : '#E9EEF5'} /></g>);
// 85-мм зенитка: ствол вверх-влево
const Flak: React.FC<{x: number; y: number; k?: number; t: number}> = ({x, y, k = 1, t}) => { const u = (t * 1.6) % 1, r = u < 0.2 ? 6 * (1 - u / 0.2) : 0; return (<g transform={`translate(${x},${y}) scale(${k})`} strokeLinecap="round"><path d="M-46,34 L46,34 M-26,34 L0,4 L26,34" stroke="#E9EEF5" strokeWidth={7} fill="none" strokeLinejoin="round" /><g transform={`rotate(-46) translate(${-r},0)`}><path d="M18,0 L82,0" stroke="#0B0F17" strokeWidth={14} /><path d="M18,0 L82,0" stroke="#E9EEF5" strokeWidth={8} /><rect x={-22} y={-13} width={44} height={26} rx={5} fill="#8C9A63" stroke="#0B0F17" strokeWidth={3} />{u < 0.12 && <circle cx={92} r={14 * (1 - u / 0.12) + 4} fill="#FFD36A" />}</g></g>); };
const TruckI: React.FC<{x: number; y: number; k?: number; n?: number}> = ({x, y, k = 1, n = 3}) => (<g transform={`translate(${x},${y}) scale(${k})`}>{Array.from({length: n}, (_, i) => <g key={i} transform={`translate(${14 + i * 21},-30) scale(.62)`}><path d="M-12,20 L-12,4 Q-12,-6 0,-6 Q12,-6 12,4 L12,20 Z" fill={CAD} /><circle cy={-15} r={9} fill="#F0D2B0" /><path d="M-11,-18 Q-8,-31 4,-29 Q12,-27 11,-17 Z" fill="#7D8B4E" /></g>)}<rect x={0} y={-24} width={74} height={26} rx={3} fill="#6E7B45" stroke="#0B0F17" strokeWidth={3} /><path d="M-32,2 L-32,-12 L-22,-14 L-14,-32 L-2,-32 L-2,2 Z" fill="#8C9A63" stroke="#0B0F17" strokeWidth={3} strokeLinejoin="round" /><path d="M-18,-15 L-12,-27 L-6,-27 L-6,-15 Z" fill="#BFD6F2" />{[-18, 24, 56].map(v => <circle key={v} cx={v} cy={4} r={10} fill="#1A1E26" stroke="#E9EEF5" strokeWidth={3.4} />)}</g>);
const PlaneI: React.FC<{x: number; y: number; k?: number; a?: number}> = ({x, y, k = 1, a = 0}) => <g transform={`translate(${x},${y}) rotate(${a}) scale(${k})`}><path d="M34,0 Q30,-5 20,-5 L8,-5 L2,-40 L-9,-40 L-8,-5 L-22,-4 L-27,-15 L-33,-15 L-31,0 L-33,15 L-27,15 L-22,4 L-8,5 L-9,40 L2,40 L8,5 L20,5 Q30,5 34,0 Z" fill="#C9CED8" stroke="#10151F" strokeWidth={2.6} strokeLinejoin="round" /><path d="M-3,-30 L-3,-18 M-9,-24 L3,-24 M-3,18 L-3,30 M-9,24 L3,24" stroke="#10151F" strokeWidth={3.4} /></g>;
const Burst: React.FC<{x: number; y: number; u: number; r?: number}> = ({x, y, u, r = 40}) => u < 0 || u > 1 ? null : <g transform={`translate(${x},${y})`}><circle r={r * (0.4 + 1.1 * u)} fill="none" stroke="#FFD9A0" strokeWidth={6 * (1 - u) + 0.5} strokeOpacity={1 - u} /><circle r={r * (0.35 + 0.5 * u)} fill="#FF7A1A" fillOpacity={0.95 * (1 - u)} />{u < 0.3 && <circle r={r * 0.4} fill="#FFF4C2" fillOpacity={1 - u / 0.3} />}</g>;
const box = (k: number, w: number, h: number, on = true): React.CSSProperties => ({width: w, height: h, borderRadius: 18, boxSizing: 'border-box', background: 'rgba(255,255,255,.07)', border: `3px solid ${on && k > 0.5 ? C.accent : 'rgba(255,255,255,.14)'}`, opacity: Math.max(0.16, cl(k)), transform: `scale(${0.86 + 0.14 * k})`, position: 'relative', overflow: 'hidden', textAlign: 'center'});

// рабочий: телогрейка, кепка
const Wrk: React.FC<{x: number; y: number; k?: number; o?: number}> = ({x, y, k = 1, o = 1}) => (<g transform={`translate(${x},${y}) scale(${Math.max(0.01, k)})`} opacity={o}><path d="M-17,34 L-17,8 Q-17,-6 0,-6 Q17,-6 17,8 L17,34 Z" fill="#4A5A7A" stroke="#C9D3E6" strokeWidth={3} /><path d="M0,-4 L0,34 M-17,12 L17,12 M-17,22 L17,22" stroke="#2B3750" strokeWidth={2.4} /><circle cy={-17} r={10} fill="#F0D2B0" stroke="#0B0F17" strokeWidth={2.4} /><path d="M-13,-20 Q-11,-32 1,-32 Q12,-32 12,-22 L19,-19 L12,-17 Z" fill="#2B3750" stroke="#C9D3E6" strokeWidth={2} /></g>);
// кремлёвская башня — знак Тулы
const Tower: React.FC<{x: number; y: number; k?: number; c?: string}> = ({x, y, k = 1, c = '#FFC531'}) => (<g transform={`translate(${x},${y}) scale(${k})`}><path d="M-22,30 L-22,-8 L-26,-8 L-26,-22 L-18,-22 L-18,-16 L-10,-16 L-10,-22 L-4,-22 L-4,-16 L4,-16 L4,-22 L10,-22 L10,-16 L18,-16 L18,-22 L26,-22 L26,-8 L22,-8 L22,30 Z" fill={c} stroke="#0B0F17" strokeWidth={3} strokeLinejoin="round" /><path d="M-18,-24 L0,-52 L18,-24 Z" fill="#7FA86B" stroke="#0B0F17" strokeWidth={3} strokeLinejoin="round" /><path d="M0,-52 L0,-62" stroke="#0B0F17" strokeWidth={4} /><path d="M-7,30 L-7,14 Q0,5 7,14 L7,30 Z" fill="#0B0F17" /></g>);
const Fire: React.FC<{x: number; y: number; t: number; i: number; k?: number}> = ({x, y, t, i, k = 1}) => { const f = 0.7 + 0.3 * Math.sin(t * 16 + i * 2); return <g transform={`translate(${x},${y}) scale(${k})`}><path d={`M-20,10 Q-24,-14 -8,${-26 * f - 12} Q-2,-18 6,${-38 * f - 8} Q15,-16 20,10 Z`} fill="#FF7A1A" /><path d={`M-10,10 Q-10,-8 0,${-18 * f - 6} Q10,-6 10,10 Z`} fill="#FFE08A" /></g>; };
// всадник
const Rider: React.FC<{x: number; y: number; k?: number; t: number; i: number}> = ({x, y, k = 1, t, i}) => { const g = Math.sin(t * 13 + i * 1.6), h = Math.cos(t * 13 + i * 1.6); return (<g transform={`translate(${x},${y - 3 * Math.abs(g)}) scale(${k})`} strokeLinecap="round" strokeLinejoin="round"><path d={`M-20,8 L${-28 - 9 * g},30 M-14,10 L${-14 + 9 * g},32 M16,8 L${22 + 10 * h},30 M12,10 L${10 - 9 * h},32`} stroke="#8A5A34" strokeWidth={6} fill="none" /><path d="M-28,-4 Q-24,-12 -10,-11 L10,-11 Q18,-12 25,-28 L30,-36 L34,-30 L46,-21 L42,-14 L32,-16 Q26,2 20,10 L-20,10 Q-28,6 -28,-4 Z" fill="#A06A3E" stroke="#0B0F17" strokeWidth={2.6} /><path d={`M-28,-3 Q-42,${2 + 4 * g} -44,${16 + 4 * g}`} stroke="#5A3A20" strokeWidth={6} fill="none" /><path d="M-9,-10 L-8,-30 Q-4,-38 5,-32 L9,-14 L2,6" fill="#C93A30" stroke="#0B0F17" strokeWidth={2.4} /><circle cx={0} cy={-42} r={8.4} fill="#F0D2B0" stroke="#0B0F17" strokeWidth={2.2} /><path d="M-9,-45 Q-7,-56 3,-55 Q10,-53 9,-45 Z" fill="#4A3A2A" stroke="#0B0F17" strokeWidth={2.2} /><path d={`M6,-28 L22,${-40 + 3 * g} L${40},${-62 + 4 * g}`} stroke="#E9EEF5" strokeWidth={4} fill="none" /></g>); };
const Phone: React.FC<{x: number; y: number; k?: number; t: number; ring: boolean}> = ({x, y, k = 1, t, ring}) => (<g transform={`translate(${x},${y}) rotate(${ring ? 5 * Math.sin(t * 34) : 0}) scale(${k})`}><path d="M-34,22 L-26,-6 Q-24,-12 -16,-12 L16,-12 Q24,-12 26,-6 L34,22 Q35,30 26,30 L-26,30 Q-35,30 -34,22 Z" fill="#1A1E26" stroke="#E9EEF5" strokeWidth={4} /><circle cy={9} r={12} fill="#E9EEF5" /><circle cy={9} r={5} fill="#1A1E26" /><path d="M-40,-14 Q-42,-30 -24,-30 L24,-30 Q42,-30 40,-14 L24,-14 Q22,-20 14,-20 L-14,-20 Q-22,-20 -24,-14 Z" fill="#1A1E26" stroke="#E9EEF5" strokeWidth={4} strokeLinejoin="round" />{ring && [0, 1].map(i => <path key={i} d={`M${46 + i * 13},${-34 - i * 9} q${12 + i * 4},${20 + i * 5} 0,${40 + i * 10}`} stroke="#FFC531" strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.5 + 0.5 * Math.sin(t * 20 + i)} />)}</g>);
const tag2 = (x: number, y: number, k: number, l: string, col: string, sz = 30, anc: 'start' | 'middle' | 'end' = 'middle') => <text x={x} y={y} textAnchor={anc} {...tx(sz, col)} opacity={cl(k)} transform={`translate(0,${(1 - cl(k)) * 12})`}>{l}</text>;
// дуга кольца: углы в градусах, 0 — вверх, по часовой
const arc = (cx: number, cy: number, rx: number, ry: number, a0: number, a1: number) => 'M' + Array.from({length: 33}, (_, i) => { const a = (a0 + (a1 - a0) * i / 32) * Math.PI / 180; return `${(cx + rx * Math.sin(a)).toFixed(1)},${(cy - ry * Math.cos(a)).toFixed(1)}`; }).join('L');
const Jaw: React.FC<{cx: number; cy: number; rx: number; ry: number; a0: number; a1: number; w?: number}> = ({cx, cy, rx, ry, a0, a1, w = 26}) => { const a = a1 * Math.PI / 180, x = cx + rx * Math.sin(a), y = cy - ry * Math.cos(a), dir = Math.sign(a1 - a0), an = Math.atan2(ry * Math.sin(a) * dir, rx * Math.cos(a) * dir) * 180 / Math.PI, d = arc(cx, cy, rx, ry, a0, a1); return Math.abs(a1 - a0) < 1 ? null : <g><path d={d} fill="none" stroke="#05080F" strokeWidth={w + 10} strokeLinecap="round" /><path d={d} fill="none" stroke="#C3CAD6" strokeWidth={w} strokeLinecap="round" /><path d={`M${w * 1.25},0 L${-w * 0.5},${-w * 1.05} L${-w * 0.5},${w * 1.05} Z`} transform={`translate(${x},${y}) rotate(${an})`} fill="#C3CAD6" stroke="#05080F" strokeWidth={4} strokeLinejoin="round" /></g>; };

// хук: кольцо вокруг Тулы почти сомкнулось, дни бегут
const Hook: Wg<WK> = ({c}) => {
  const {t, s, o} = useW(c), u = hookU(t), v = cl((t + 0.3) / 2.0), e = 1 - Math.pow(1 - v, 2.2), nk = cl((t - tw('не смог') + 0.05) / 0.25), pul = 0.6 + 0.4 * Math.sin(t * 11), L = 840, cx = 420, cy = 146;
  return (<Panel y={c.y} s={Math.max(0.94, s)} o={o} label={nk > 0 ? '43 ДНЯ ОБОРОНЫ' : 'ТУЛА, ОСЕНЬ 1941'}><div style={big(80, nk > 0 ? C.accent : '#fff')}>{nk > 0 ? 'НЕ ВЗЯЛ' : `ДЕНЬ ${hookDay(t)}`}</div>
    <svg width={L} height={234} style={{display: 'block', margin: '4px auto 0'}}><ellipse cx={cx} cy={cy + 2} rx={150} ry={56} fill="#A8342D" fillOpacity={0.55} /><path d={`M${cx},${cy - 40} L${cx},0`} stroke="#FF8A7A" strokeWidth={26} strokeOpacity={0.8} /><path d={`M${cx},${cy - 40} L${cx},4`} stroke="#fff" strokeWidth={4} strokeDasharray="14 11" strokeDashoffset={-t * 60} />
      <Jaw cx={cx} cy={cy} rx={300} ry={74} a0={180} a1={180 - 163 * e + 2.5 * Math.sin(t * 12) * (v >= 1 ? 1 : 0)} /><Jaw cx={cx} cy={cy} rx={300} ry={74} a0={180} a1={180 + 163 * e - 2.5 * Math.sin(t * 12) * (v >= 1 ? 1 : 0)} />
      <Tower x={cx} y={cy + 10} k={1.02} />{Array.from({length: 4}, (_, i) => <Cad key={i} x={cx + [-112, -66, 66, 112][i]} y={cy + 6} k={0.82} />)}<g opacity={cl((v - 0.85) / 0.15)}><text x={cx + 62} y={36} {...tx(30, `rgba(255,197,49,${pul.toFixed(2)})`)}>10 КМ</text></g>
      <rect x={20} y={222} width={800} height={10} rx={5} fill="rgba(255,255,255,.14)" /><rect x={20} y={222} width={800 * u} height={10} rx={5} fill={C.accent} /></svg></Panel>);
};
// что было до этого: Вязьма и курсанты
const West: Wg<WK> = ({c}) => {
  const {f, fps, t, s, o} = useW(c), a = pop(f, fps, c.from + 0.05), b = pop(f, fps, T_KUR - 0.05), cl1 = cl((t - c.from) / 1.4);
  return (<Panel y={c.y} s={s} o={o} label="НА ЗАПАДЕ ОТ МОСКВЫ"><div style={{display: 'flex', gap: 18, justifyContent: 'center', marginTop: 14}}><div style={box(a, 410, 232)}><svg width={404} height={138} style={{display: 'block', marginTop: 8}}><ellipse cx={202} cy={70} rx={88} ry={34} fill="#A8342D" />{[-46, 0, 46].map((x, i) => <path key={i} d={MAN(202 + x - 11, 48)} fill="#FFB3A8" />)}<Jaw cx={202} cy={70} rx={136} ry={52} a0={270} a1={270 + 176 * cl1} w={17} /><Jaw cx={202} cy={70} rx={136} ry={52} a0={270} a1={270 - 176 * cl1} w={17} /></svg><div style={big(38, '#fff')}>ВЯЗЬМА</div><div style={big(30, '#C3CAD6')}>КОЛЬЦО ЗАКРЫТО</div></div>
    <div style={box(b, 410, 232)}><svg width={404} height={138} style={{display: 'block', marginTop: 8}}><Road y={98} w={404} h={42} t={0} /><TankI x={62 + 5 * Math.sin(t * 11)} y={78} k={1.15} /><Burst x={146} y={76} u={(t * 2.1) % 1} r={22} />{[0, 1, 2, 3].map(i => <Cad key={i} x={196 + i * 44} y={i % 2 ? 76 : 62} k={1.05} />)}</svg><div style={big(38, '#fff')}>КУРСАНТЫ</div><div style={big(30)}>ЗАДЕРЖАЛИ НЕМЦЕВ</div></div></div></Panel>);
};
// дорога с юга: Орёл — Тула — Москва
const Route: Wg<WK> = ({c}) => {
  const {f, fps, t, s, o} = useW(c), u = cl((t - c.from) / 3.2), e = u * u * (3 - 2 * u), k1 = pop(f, fps, T_STO + 0.55), k2 = cl((t - T_170 + 0.5) / 0.6), X = [60, 420, 780], tk = X[0] + 10 + (X[1] - X[0] - 175) * e;
  return (<Panel y={c.y} s={s} o={o} label="ДОРОГА НА МОСКВУ С ЮГА"><div style={big(66, t < T_STO ? '#FF5A4D' : t < T_170 - 0.5 ? '#fff' : C.accent)}>{t < T_STO ? 'ТАНКИ ГУДЕРИАНА' : t < T_170 - 0.5 ? 'НА ПУТИ — ТУЛА' : '170 КИЛОМЕТРОВ'}</div><svg width={840} height={200} style={{display: 'block', margin: '8px auto 0'}}><Road y={118} w={840} h={46} t={0} />
    {k2 > 0 && <g><path d={`M${X[1] + 40},62 L${X[1] + 40 + (X[2] - X[1] - 80) * k2},62`} stroke={C.accent} strokeWidth={6} /><path d={`M${X[1] + 40},48 l0,28 M${X[1] + 40 + (X[2] - X[1] - 80) * k2},48 l0,28`} stroke={C.accent} strokeWidth={6} /></g>}
    {[0, 1, 2].map(i => <TankI key={i} x={Math.max(20, tk - i * 0) + i * 66} y={96 + Math.sin(t * 19 + i) * 1.2} k={0.98} />)}<g transform={`translate(${X[1]},96) scale(${0.7 + 0.45 * k1})`}><Tower x={0} y={0} k={1} c={k1 > 0.5 ? '#FFC531' : '#C9CED8'} /></g>
    <path d={`M${X[2] - 14},126 l0,-52 l14,-14 l14,14 l0,52 Z M${X[2] - 7},58 l7,-28 l7,28 Z`} fill={C.accent} stroke="#0B0F17" strokeWidth={3} /><text x={8} y={184} {...tx(28, 'rgba(255,255,255,.8)')}>ОРЁЛ</text><text x={X[1]} y={184} textAnchor="middle" {...tx(32, k1 > 0.5 ? C.accent : '#fff')}>ТУЛА</text><text x={832} y={184} textAnchor="end" {...tx(28, C.accent)}>МОСКВА</text></svg></Panel>);
};
// 50-я армия вырвалась и ещё в пути
const Army50: Wg<WK> = ({c}) => {
  const {f, fps, t, s, o} = useW(c), k = pop(f, fps, T_NEP + 0.1), way = t >= T_NEP - 0.02, br = cl((t - tw('вырвалась') + 0.1) / 0.5);
  return (<Panel y={c.y} s={s} o={o} label="50-я АРМИЯ"><div style={big(66, way ? '#FF5A4D' : C.accent)}>{way ? 'ЕЩЁ В ПУТИ' : 'ВЫРВАЛАСЬ ИЗ КОТЛА'}</div><svg width={840} height={176} style={{display: 'block', margin: '8px auto 0'}}><path d="M150,112 Q400,84 700,104" stroke="#4A5468" strokeWidth={30} fill="none" strokeLinecap="round" /><path d="M150,112 Q400,84 700,104" stroke="#E9EEF5" strokeWidth={4} strokeDasharray="22 18" fill="none" strokeOpacity={0.7} />
    <path d={arc(92, 88, 78, 62, 90 + 44 * br, 450 - 44 * br)} fill="none" stroke="#C3CAD6" strokeWidth={15} strokeLinecap="round" />{Array.from({length: 7}, (_, i) => { const u = ((t - c.from) * 0.115 + i / 7) % 1, x = 96 + 520 * u, y = 100 - 22 * Math.sin(u * 2.9); return <g key={i} opacity={cl(u / 0.08) * cl((1 - u) / 0.1)}><Cad x={x} y={y - 3 * Math.abs(Math.sin(t * 7 + i))} k={0.92} /></g>; })}
    <Tower x={764} y={102} k={1.15} /><text x={92} y={96} textAnchor="middle" {...tx(23, '#C3CAD6')}>КОТЁЛ</text><text x={764} y={166} textAnchor="middle" {...tx(28, C.accent)}>ТУЛА</text><g opacity={cl(k)}><text x={410} y={164} textAnchor="middle" {...tx(27, 'rgba(255,255,255,.85)')}>ПОДХОДИТ К ГОРОДУ</text></g></svg></Panel>);
};
// кто в городе: три отряда, 1500 человек за 4 дня
const Garrison: Wg<WK> = ({c}) => {
  const {f, fps, t, s, o} = useW(c), K = [T_NK, T_ZEN, T_RAB].map(v => pop(f, fps, v - 0.05)), n = Math.round(1500 * cl((t - T_15 + 0.05) / 0.8) / 50) * 50, k15 = pop(f, fps, T_15 - 0.05), k4 = pop(f, fps, T_4D - 0.05);
  return (<Panel y={c.y} s={s} o={o} label="В ТУЛЕ"><div style={{display: 'flex', gap: 14, justifyContent: 'center', marginTop: 12}}>{['ПОЛК НКВД', 'ЗЕНИТЧИКИ', 'РАБОЧИЙ ПОЛК'].map((n1, i) => <div key={n1} style={{...box(K[i], 282, 176), borderColor: i === 2 && k15 > 0.5 ? '#FF6A5A' : K[i] > 0.5 ? C.accent : 'rgba(255,255,255,.14)'}}><svg width={276} height={116} style={{display: 'block', marginTop: 6}}>{i === 0 && [0, 1, 2, 3, 4].map(j => <Cad key={j} x={46 + j * 46} y={62} k={1.12} />)}{i === 1 && <><Flak x={112} y={76} k={1.0} t={t} /><Cad x={206} y={74} k={1.0} /><Cad x={246} y={74} k={1.0} /></>}{i === 2 && [0, 1, 2, 3, 4].map(j => <Wrk key={j} x={46 + j * 46} y={62} k={1.12} />)}</svg><div style={{...big(30, '#fff'), marginTop: 6}}>{n1}</div></div>)}</div>
    <div style={{display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 26, marginTop: 14, height: 104}}><div style={{...big(92), opacity: Math.max(0.08, cl(k15)), transform: `scale(${0.85 + 0.15 * k15})`}}>{k15 > 0.05 ? ru(n) : '1 500'}</div><div style={{textAlign: 'left', opacity: Math.max(0.08, cl(k15))}}><div style={big(34, '#fff')}>ЧЕЛОВЕК</div><div style={{...big(34, '#FF8A7A'), opacity: Math.max(0.1, cl(k4))}}>ЗА 4 ДНЯ</div></div></div></Panel>);
};
// сорок танков против двух зениток
const Duel: Wg<WK> = ({c}) => {
  const {f, fps, t, s, o} = useW(c), n = Math.round(40 * cl((t - T_40 + 0.15) / 0.8)), k = pop(f, fps, T_DVE - 0.05);
  return (<Panel y={c.y} s={s} o={o} label="ОРЛОВСКОЕ ШОССЕ"><svg width={PHOTOS.zenitka ? 500 : 860} height={284} style={{display: 'block', margin: '10px auto 0'}}><text x={250} y={74} textAnchor="middle" {...tx(84, C.accent)}>{Math.max(1, n)}<tspan fontSize={36} fill="#fff" dx={12}>ТАНКОВ</tspan></text>{Array.from({length: 40}, (_, i) => <TankI key={i} x={34 + (i % 8) * 60} y={114 + Math.floor(i / 8) * 40} k={0.76} o={i < n ? 1 : 0.14} />)}
    <g opacity={PHOTOS.zenitka ? 0 : Math.max(0.12, cl(k))}><path d="M536,96 L536,276" stroke="rgba(255,255,255,.2)" strokeWidth={4} /><text x={700} y={74} textAnchor="middle" {...tx(84, '#FF8A7A')}>2<tspan fontSize={36} fill="#fff" dx={12}>ЗЕНИТКИ</tspan></text><Flak x={640} y={196} k={1.22} t={t} /><Flak x={776} y={196} k={1.22} t={t + 0.31} /></g></svg></Panel>);
};
const Hits: Wg<WK> = ({c}) => {
  const {t, s, o} = useW(c), H = Array.from({length: 14}, (_, k) => HIT_AT(k)), n = H.filter(v => t >= v).length, ORD = [31, 22, 35, 13, 27, 38, 18, 30, 9, 24, 33, 5, 20, 37];
  return (<Panel y={c.y} s={s} o={o} label="ОГОНЬ В УПОР"><div style={{...big(88, C.accent), height: 88}}>{n < 1 ? <span style={{fontSize: 58, lineHeight: '88px'}}>ЗЕНИТКИ БЬЮТ</span> : <><span style={{fontSize: 54, color: '#fff'}}>ПОДБИТО</span> {n} <span style={{fontSize: 54, color: '#fff'}}>ИЗ 40</span></>}</div><svg width={860} height={224} style={{display: 'block', margin: '6px auto 0'}}>{Array.from({length: 40}, (_, i) => { const x = 46 + (i % 10) * 85, y = 32 + Math.floor(i / 10) * 55, h = ORD.indexOf(i), a = h >= 0 ? t - H[h] : -1; return <g key={i}><TankI x={x} y={y} k={1.02} o={a > 0 ? 0.35 : 1} />{a > 0 && <Fire x={x} y={y - 4} t={t} i={i} k={0.72} />}{a > 0 && a < 0.6 && <Burst x={x} y={y - 4} u={a / 0.6} r={30} />}</g>; })}</svg></Panel>);
};
// обходят ров — ворвались на окраину — отброшены
const Ditch: Wg<WK> = ({c}) => {
  const {t, s, o} = useW(c), inn = t >= T_VRY - 0.03, out = t >= T_OTB - 0.03, u = cl((t - T_ROV) / (T_VRY + 0.8 - T_ROV)), bk = cl((t - T_OTB) / 0.8), e = (u * u * (3 - 2 * u)) * (1 - 0.62 * bk * bk * (3 - 2 * bk));
  const P0: [number, number][] = [[40, 150], [150, 146], [250, 70], [360, 34], [470, 52], [560, 104], [640, 120]], N = 60, pt = (v: number): [number, number] => { const q = Math.min(0.9999, v) * (P0.length - 1), i = Math.floor(q), w = q - i, g = (k: 0 | 1) => { const a = P0[Math.max(0, i - 1)][k], b = P0[i][k], d = P0[i + 1][k], h = P0[Math.min(P0.length - 1, i + 2)][k]; return 0.5 * (2 * b + (d - a) * w + (2 * a - 5 * b + 4 * d - h) * w * w + (3 * b - a - 3 * d + h) * w * w * w); }; return [g(0), g(1)]; };
  const D = 'M' + Array.from({length: N + 1}, (_, i) => pt(e * i / N).map(v => v.toFixed(1)).join(',')).join('L'), h = pt(e), h0 = pt(Math.max(0, e - 0.03)), ang = Math.atan2(h[1] - h0[1], h[0] - h0[0]) * 180 / Math.PI;
  return (<Panel y={c.y} s={s} o={o} label="ЮЖНАЯ ОКРАИНА ТУЛЫ"><div style={big(inn && !out ? 58 : 66, out ? C.accent : inn ? '#FF5A4D' : '#fff')}>{out ? 'ОТБРОШЕНЫ' : inn ? 'ВОРВАЛИСЬ НА ОКРАИНУ' : 'ОБХОДЯТ РОВ'}</div><svg width={840} height={212} style={{display: 'block', margin: '6px auto 0'}}><path d="M330,84 L378,84 L366,206 L342,206 Z" fill="#16100A" stroke="#C9A66B" strokeWidth={6} strokeLinejoin="round" /><text x={354} y={78} textAnchor="middle" {...tx(24, '#C9A66B')}>РОВ</text>
    {[[590, 128], [664, 104], [738, 128], [600, 186], [674, 172], [748, 188]].map(([x, y], i) => <g key={i} transform={`translate(${x},${y})`}><rect x={-26} y={-20} width={52} height={36} fill={inn && !out && i < 2 ? '#98A2B4' : '#E25546'} stroke="#0B0F17" strokeWidth={3} /><path d="M-32,-18 L0,-40 L32,-18 Z" fill="#7C2A27" stroke="#0B0F17" strokeWidth={3} strokeLinejoin="round" /><rect x={-7} y={-6} width={14} height={14} fill="#FFE08A" /></g>)}
    {e > 0.02 && <><path d={D} fill="none" stroke="#05080F" strokeWidth={26} strokeLinecap="round" /><path d={D} fill="none" stroke="#C3CAD6" strokeWidth={16} strokeLinecap="round" /><path d="M24,0 L-12,-23 L-12,23 Z" transform={`translate(${h[0]},${h[1]}) rotate(${ang})`} fill="#C3CAD6" stroke="#05080F" strokeWidth={4} /></>}<TankI x={52} y={156} k={1.25} />
    {out && [0, 1, 2].map(i => <Cad key={i} x={590 - 150 * bk + i * 44} y={120 + (i % 2) * 14} k={1.05} o={cl(bk * 4)} />)}{out && <Burst x={h[0] + 26} y={h[1]} u={((t - T_OTB) * 1.9) % 1} r={34} />}</svg></Panel>);
};
const N38: Wg<WK> = ({c}) => {
  const {t, s, o} = useW(c), n = Math.round(38 * cl((t - tw('подбито') + 0.05) / (T_38 + 0.55 - tw('подбито')))), d = Math.min(3, 1 + Math.floor(cl((t - c.from) / 1.1) * 3));
  return (<Panel y={c.y} s={s} o={o} label={n < 1 ? '30 ОКТЯБРЯ – 1 НОЯБРЯ' : 'ПОДБИТО ЗА ТРИ ДНЯ'}><div style={{display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 30}}><div style={{...big(108), height: 108}}>{n < 1 ? <span style={{fontSize: 62, lineHeight: '108px'}}>ТРИ ДНЯ БОЁВ</span> : <>{n} <span style={{fontSize: 54, color: '#fff'}}>ТАНКОВ</span></>}</div><div style={{display: 'flex', gap: 8}}>{[1, 2, 3].map(i => <div key={i} style={{width: 54, height: 54, borderRadius: 10, background: i <= d ? C.accent : 'rgba(255,255,255,.12)', color: i <= d ? '#0B1220' : 'rgba(255,255,255,.4)', fontFamily: FONT, fontWeight: 900, fontSize: 32, lineHeight: '54px'}}>{i}</div>)}</div></div>
    <svg width={860} height={206} style={{display: 'block', margin: '4px auto 0'}}>{Array.from({length: 38}, (_, i) => { const x = 42 + (i % 10) * 86, y = 34 + Math.floor(i / 10) * 50, on = i < n; return <g key={i}><TankI x={x} y={y} k={0.98} o={on ? 0.42 : 0.9} />{on && <Fire x={x} y={y - 4} t={t} i={i} k={0.62} />}</g>; })}</svg></Panel>);
};
// ёж, мешки, брусчатка: улица перекрыта
const Barric: Wg<WK> = ({c}) => {
  const {f, fps, t, s, o} = useW(c), hd = (i: number) => pop(f, fps, c.from + 0.1 + i * 0.09);
  return (<Panel y={c.y} s={s} o={o} label="УЛИЦЫ ТУЛЫ"><div style={big(72)}>БАРРИКАДЫ</div><svg width={840} height={196} style={{display: 'block', margin: '6px auto 0'}}>{[0, 1, 2, 3, 4, 5].map(i => <g key={i}><rect x={8 + i * 140} y={18 + (i % 3) * 12} width={124} height={130} fill="#33415F" stroke="#0B0F17" strokeWidth={3} />{[0, 1, 2, 3].map(j => <rect key={j} x={24 + i * 140 + (j % 2) * 54} y={36 + (i % 3) * 12 + Math.floor(j / 2) * 44} width={36} height={26} fill={(i + j) % 3 ? '#1B2740' : '#FFE08A'} />)}</g>)}
    <rect x={0} y={150} width={840} height={46} fill="#4A5468" />{Array.from({length: 15}, (_, i) => { const r = i < 8 ? 0 : 1, x = r ? 150 + (i - 8) * 78 : 110 + i * 78, k = hd(i % 8); return <rect key={'m' + i} x={x} y={146 - r * 30 - (1 - k) * 40} width={74} height={30} rx={13} fill="#C9A66B" stroke="#4A3A20" strokeWidth={3} opacity={cl(k)} />; })}
    {[70, 250, 430, 610, 780].map((x, i) => { const k = hd(i + 2); return <g key={x} transform={`translate(${x},${158 - (1 - k) * 60}) scale(${1.1 * Math.max(0.01, k)})`} strokeLinecap="round"><path d="M-28,28 L28,-28 M-28,-28 L28,28 M0,-34 L0,32" stroke="#0B0F17" strokeWidth={15} /><path d="M-28,28 L28,-28 M-28,-28 L28,28 M0,-34 L0,32" stroke="#C3CAD6" strokeWidth={8.5} /></g>; })}</svg></Panel>);
};
// заводы уехали, цеха работают
const Works: Wg<WK> = ({c}) => {
  const {f, fps, t, s, o} = useW(c), work = t >= T_NO2 - 0.03, K = [T_CHI + 0.4, T_PUS, T_PUL, T_MIN].map(v => pop(f, fps, v - 0.05)), hm = Math.abs(Math.sin(t * 7)), x0 = -((t - c.from) * 190);
  const spark = (x: number, y: number, i: number) => { const u = (t * 2.6 + i * 0.37) % 1; return <g key={i} opacity={1 - u}>{[-50, -20, 15, 48].map((a, j) => <path key={j} d={`M${x + Math.sin(a / 57) * 22 * u},${y - Math.cos(a / 57) * 22 * u} l${Math.sin(a / 57) * 9},${-Math.cos(a / 57) * 9}`} stroke="#FFD36A" strokeWidth={4} strokeLinecap="round" />)}</g>; };
  if (!work) return (<Panel y={c.y} s={s} o={o} label="ГЛАВНЫЕ ЗАВОДЫ"><div style={big(68, t >= T_VOS - 0.05 ? C.accent : '#fff')}>{t >= T_VOS - 0.05 ? 'НА ВОСТОК' : 'ВЫВЕЗЛИ'}</div><svg width={840} height={226} style={{display: 'block', margin: '8px auto 0'}}><g opacity={0.5}><path d="M20,164 L20,74 L90,104 L90,74 L160,104 L160,74 L230,104 L230,164 Z" fill="#33415F" stroke="#5B6B8C" strokeWidth={4} /><rect x={36} y={22} width={24} height={60} fill="#33415F" stroke="#5B6B8C" strokeWidth={4} /></g><path d="M0,186 L840,186 M0,204 L840,204" stroke="#8C96A8" strokeWidth={6} /><path d="M0,195 L840,195" stroke="#5A4630" strokeWidth={26} strokeDasharray="12 22" strokeOpacity={0.7} />
    {Array.from({length: 4}, (_, i) => { const x = 180 + i * 150 - 190 - x0 * 0.55; return <g key={i} transform={`translate(${x},176)`}><rect x={-64} y={-24} width={128} height={18} fill="#5A6476" stroke="#0B0F17" strokeWidth={3} />{i % 2 ? <><rect x={-44} y={-70} width={88} height={46} rx={4} fill="#8C96A8" stroke="#0B0F17" strokeWidth={3} /><circle cx={0} cy={-47} r={15} fill="#C9CED8" stroke="#0B0F17" strokeWidth={3} /></> : <><rect x={-52} y={-60} width={46} height={36} fill="#C9A66B" stroke="#0B0F17" strokeWidth={3} /><rect x={2} y={-74} width={48} height={50} fill="#C9A66B" stroke="#0B0F17" strokeWidth={3} /></>}{[-40, 40].map(v => <circle key={v} cx={v} cy={0} r={11} fill="#1A1E26" stroke="#E9EEF5" strokeWidth={3.4} />)}</g>; })}</svg></Panel>);
  return (<Panel y={c.y} s={Math.max(s, 0.99)} o={o} label="В ОСТАВШИХСЯ ЦЕХАХ"><div style={big(64, t >= T_PUL - 0.5 ? C.accent : '#fff')}>{t >= tw('собирают') - 0.05 ? 'СОБИРАЮТ' : t >= T_CHI - 0.05 ? 'ЧИНЯТ' : 'РАБОТА ИДЁТ'}</div><div style={{display: 'flex', gap: 14, justifyContent: 'center', marginTop: 12}}>{['ТАНКИ', 'ПУШКИ', 'ПУЛЕМЁТЫ', 'МИНОМЁТЫ'].map((n, i) => <div key={n} style={box(K[i], 212, 232)}><svg width={206} height={170} style={{display: 'block', marginTop: 4}}><path d="M10,150 L196,150" stroke="#6B7588" strokeWidth={8} />
    {i === 0 && <><TankI x={92} y={118} k={2.3} red /><g transform={`translate(160,52) rotate(${-40 + 40 * hm})`}><path d="M0,0 L-10,46" stroke="#C9A66B" strokeWidth={8} strokeLinecap="round" /><rect x={-20} y={-14} width={36} height={18} rx={3} fill="#C9CED8" stroke="#0B0F17" strokeWidth={3} /></g>{spark(126, 84, 0)}</>}{i === 1 && <><Gun x={112} y={118} k={1.5} />{spark(60, 84, 1)}</>}
    {i === 2 && <g strokeLinecap="round"><path d="M56,142 L100,108 L150,142 M100,108 L112,144" stroke="#8C96A8" strokeWidth={8} fill="none" /><path d="M36,88 L150,96" stroke="#0B0F17" strokeWidth={32} /><path d="M36,88 L150,96" stroke="#7D8B4E" strokeWidth={24} /><path d="M10,86 L38,88" stroke="#C9CED8" strokeWidth={10} /><rect x={148} y={78} width={26} height={36} rx={4} fill="#5E6B3A" stroke="#0B0F17" strokeWidth={3} />{spark(98, 74, 2)}</g>}
    {i === 3 && <g strokeLinecap="round"><path d="M70,142 L112,72" stroke="#0B0F17" strokeWidth={26} /><path d="M70,142 L112,72" stroke="#7D8B4E" strokeWidth={18} /><path d="M100,96 L128,146 M100,96 L150,142" stroke="#C9CED8" strokeWidth={6} /><rect x={42} y={138} width={52} height={12} rx={4} fill="#8C96A8" stroke="#0B0F17" strokeWidth={3} />{spark(118, 62, 3)}</g>}</svg><div style={{...big(28, '#fff'), marginTop: 6}}>{n}</div></div>)}</div></Panel>);
};
const Lost: Wg<WK> = ({c}) => {
  const {f, fps, t, s, o} = useW(c), T1 = [tw('Сталиногорск'), T_VEN + 0.05];
  return (<Panel y={c.y} s={s} o={o} label="К ВОСТОКУ ОТ ТУЛЫ"><div style={big(66, '#FF5A4D')}>ПОТЕРЯНЫ</div><div style={{display: 'flex', gap: 18, justifyContent: 'center', marginTop: 12}}>{['СТАЛИНОГОРСК', 'ВЕНЁВ'].map((n, i) => { const k = pop(f, fps, T1[i] - 0.05), x = cl((t - T1[i] - 0.3) / 0.35); return <div key={n} style={{...box(k, 410, 172), borderColor: k > 0.5 ? '#FF5A4D' : 'rgba(255,255,255,.14)'}}><svg width={404} height={104} style={{display: 'block', marginTop: 8}}>{[0, 1, 2, 3, 4].map(j => <g key={j}><rect x={52 + j * 62} y={92 - [44, 66, 52, 76, 40][j]} width={50} height={[44, 66, 52, 76, 40][j]} fill={x > j / 5 ? '#6B7588' : '#C93A30'} stroke="#0B0F17" strokeWidth={3} />{j === 1 && <rect x={132} y={6} width={13} height={26} fill={x > 0.2 ? '#6B7588' : '#C93A30'} stroke="#0B0F17" strokeWidth={3} />}</g>)}<path d={`M30,14 L${30 + 344 * x},${14 + 80 * x}`} stroke="#FF5A4D" strokeWidth={9} strokeLinecap="round" opacity={x > 0 ? 1 : 0} /></svg><div style={{...big(38, '#fff'), marginTop: 8}}>{n}</div></div>; })}</div></Panel>);
};
const Kash: Wg<WK> = ({c}) => {
  const {f, fps, t, s, o} = useW(c), k = pop(f, fps, tw('чуть больше') - 0.05), u = cl((t - c.from) / 2.2);
  return (<Panel y={c.y} s={s} o={o} label="ОТ КАШИРЫ ДО МОСКВЫ"><div style={{...big(92), opacity: Math.max(0.1, cl(k)), transform: `scale(${0.85 + 0.15 * k})`}}><span style={{fontSize: 46, color: '#fff'}}>ЧУТЬ БОЛЬШЕ</span> 100 КМ</div><svg width={840} height={150} style={{display: 'block', margin: '6px auto 0'}}><Road y={88} w={840} h={46} t={0} />{[0, 1, 2, 3].map(i => <TankI key={i} x={44 + 66 * i + 96 * u * (2 - u)} y={68 + Math.sin(t * 19 + i) * 1.2} k={1.02} />)}{Array.from({length: 6}, (_, i) => <path key={i} d="M0,-13 L17,0 L0,13" transform={`translate(${430 + i * 46 + ((t * 40) % 46)},88)`} stroke="#FF5A4D" strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={0.25 + 0.75 * Math.max(0, Math.sin(t * 7 - i * 0.9))} />)}
    <path d="M770,96 l0,-52 l14,-14 l14,14 l0,52 Z M777,28 l7,-24 l7,24 Z" fill={C.accent} stroke="#0B0F17" strokeWidth={3} /><text x={832} y={142} textAnchor="end" {...tx(27, C.accent)}>МОСКВА</text><text x={8} y={142} {...tx(27, 'rgba(255,255,255,.8)')}>КАШИРА</text></svg></Panel>);
};
const Belov: Wg<WK> = ({c}) => {
  const {f, fps, t, s, o} = useW(c), a = pop(f, fps, tw('встречают зенитчики') - 0.05), b = pop(f, fps, T_BEL - 0.05), bk = t >= T_NAZ - 0.03, d = Math.max(0, t - T_NAZ) * 60;
  return (<Panel y={c.y} s={s} o={o} label="У КАШИРЫ"><div style={big(68, bk ? C.accent : '#fff')}>{bk ? 'НЕМЦЕВ ОТБРОСИЛИ' : 'ТАНКИ ОСТАНОВЛЕНЫ'}</div><div style={{display: 'flex', gap: 18, justifyContent: 'center', marginTop: 12}}><div style={box(a, 330, 218)}><svg width={324} height={150} style={{display: 'block', marginTop: 6}}><Flak x={122} y={106} k={1.24} t={t} /><Cad x={224} y={106} k={1.12} /><Cad x={274} y={106} k={1.12} /></svg><div style={{...big(36, '#fff'), marginTop: 8}}>ЗЕНИТЧИКИ</div></div>
    <div style={box(b, 500, 218)}><div style={{display: 'flex'}}>{PORTRAITS.belov && <Img src={staticFile('portraits/belov.jpg')} style={{width: 150, height: 156, objectFit: 'cover', filter: 'grayscale(1)', borderRight: `4px solid ${C.accent}`}} />}<svg width={PORTRAITS.belov ? 340 : 494} height={156} style={{display: 'block'}}><path d="M0,138 L494,138" stroke="#6B7B8C" strokeWidth={8} strokeDasharray="30 12" strokeDashoffset={t * 160} />{(PORTRAITS.belov ? [0, 1, 2] : [0, 1, 2, 3]).map(i => <Rider key={i} x={62 + i * 104} y={98 + (i % 2) * 8} k={1.12} t={t} i={i} />)}{!PORTRAITS.belov && <TankI x={452 + d} y={114} k={1.0} />}</svg></div><div style={{...big(36, '#fff'), marginTop: 8}}>КОННИЦА БЕЛОВА</div></div></div></Panel>);
};
// клещи: танки с востока, пехота с запада
const Pincer: Wg<WK> = ({c}) => {
  const {t, s, o} = useW(c), nv = t >= T_NAV - 0.03, a = cl((t - T_2D - 0.2) / 2.2), b = cl((t - T_NAV - 0.1) / 2.2), ea = a * (2 - a), eb = b * (2 - b);
  return (<Panel y={c.y} s={s} o={o} label="2 ДЕКАБРЯ"><div style={big(64, nv ? '#fff' : '#FF5A4D')}>{nv ? 'С ЗАПАДА — ПЕХОТА' : 'С ВОСТОКА — ТАНКИ'}</div><svg width={860} height={234} style={{display: 'block', margin: '6px auto 0'}}><path d="M430,150 L430,0" stroke="#FF8A7A" strokeWidth={26} strokeOpacity={0.75} /><path d="M430,150 L430,0" stroke="#fff" strokeWidth={4} strokeDasharray="14 11" strokeDashoffset={-t * 50} /><text x={452} y={24} {...tx(24, C.accent)}>К МОСКВЕ</text><ellipse cx={430} cy={178} rx={118} ry={44} fill="#A8342D" /><Tower x={430} y={178} k={1.05} /><text x={430} y={230} textAnchor="middle" {...tx(25, C.accent)}>ТУЛА</text>
    <path d={`M840,76 L${840 - 250 * ea},76`} stroke="#C3CAD6" strokeWidth={22} strokeLinecap="round" /><path d="M-34,0 L4,-28 L4,28 Z" transform={`translate(${838 - 250 * ea},76)`} fill="#C3CAD6" />{[0, 1, 2].map(i => <g key={i} transform={`translate(${830 - 240 * ea + 56 + i * 74 * Math.max(0.25, ea)},${116}) scale(-1,1)`}><TankI x={0} y={0} k={1.12} /></g>)}<text x={846} y={44} textAnchor="end" {...tx(26, '#C3CAD6')}>ВОСТОК</text>
    <g opacity={Math.max(0.2, cl(b * 5))}><path d={`M20,76 L${20 + 190 * eb},76`} stroke="#C3CAD6" strokeWidth={22} strokeLinecap="round" /><path d="M34,0 L-4,-28 L-4,28 Z" transform={`translate(${22 + 190 * eb},76)`} fill="#C3CAD6" />{[0, 1, 2, 3, 4].map(i => <path key={i} d={MAN(0, 0)} transform={`translate(${16 + i * 34 * Math.max(0.6, eb)},${104 + 2.4 * Math.sin(t * 9 + i)}) scale(1.25)`} fill="#C9CED8" />)}<text x={14} y={44} {...tx(26, '#C3CAD6')}>ЗАПАД</text></g></svg></Panel>);
};
// перерезаны рельсы и шоссе
const Cut: Wg<WK> = ({c}) => {
  const {f, fps, t, s, o} = useW(c), A = [T_ZHD, T_SHO], cutd = t >= tw('перерезаны') - 0.05;
  return (<Panel y={c.y} s={s} o={o} label="3 ДЕКАБРЯ · НА МОСКВУ"><div style={big(68, cutd ? '#FF5A4D' : '#fff')}>{cutd ? 'ПЕРЕРЕЗАНЫ' : 'ДВЕ ДОРОГИ'}</div><div style={{display: 'flex', gap: 18, justifyContent: 'center', marginTop: 12}}>{['ЖЕЛЕЗНАЯ ДОРОГА', 'ШОССЕ'].map((n, i) => { const k = pop(f, fps, c.from + 0.1 + i * 0.15), x = cl((t - A[i] - 0.2) / 0.3); return <div key={n} style={{...box(k, 410, 206), borderColor: x > 0.5 ? '#FF5A4D' : 'rgba(255,255,255,.14)'}}><svg width={404} height={142} style={{display: 'block', marginTop: 6}}>{i === 0 ? <g>{[-1, 1].map(d => <g key={d} transform={`translate(${202 + d * (4 + 24 * x)},80) rotate(${d * 7 * x})`}>{Array.from({length: 6}, (_, j) => <rect key={j} x={d > 0 ? 8 + j * 30 : -20 - j * 30} y={-36} width={12} height={72} rx={2} fill="#6E5430" />)}<path d={`M0,-20 L${d * 190},-20 M0,20 L${d * 190},20`} stroke="#E9EEF5" strokeWidth={8} /></g>)}</g> : <g>{[-1, 1].map(d => <g key={d} transform={`translate(${202 + d * 20 * x},80) rotate(${d * 6 * x})`}><rect x={d > 0 ? 0 : -196} y={-34} width={196} height={68} fill="#4A5468" /><path d={`M${d * 10},0 L${d * 190},0`} stroke="#E9EEF5" strokeWidth={6} strokeDasharray="26 18" /></g>)}</g>}
    {x > 0 && <g transform={`translate(202,80) scale(${0.5 + 0.5 * Easing2(x)})`}><circle r={40} fill="rgba(5,8,15,.9)" stroke="#FF5A4D" strokeWidth={8} /><path d="M-16,-16 L16,16 M16,-16 L-16,16" stroke="#FF5A4D" strokeWidth={11} strokeLinecap="round" /></g>}<Burst x={202} y={80} u={(t - A[i] - 0.15) / 0.6} r={56} /></svg><div style={{...big(34, '#fff'), marginTop: 6}}>{n}</div></div>; })}</div></Panel>);
};
const Easing2 = (x: number) => 1 + 2.7 * Math.pow(x - 1, 3) + 1.7 * Math.pow(x - 1, 2);
// между клещами — 10 километров
const Gap: Wg<WK> = ({c}) => {
  const {f, fps, t, s, o} = useW(c), k = pop(f, fps, T_10 - 0.05), j = 5 * Math.sin(t * 15), sh = 1 - cl((t - c.from) / 0.9), tooth = (d: number) => <g transform={`translate(${430 + d * (118 + 130 * sh * sh + j)},96) scale(${d},1)`}><path d="M0,0 L56,-46 L300,-46 L300,46 L56,46 Z" fill="#8C96A8" stroke="#0B0F17" strokeWidth={5} strokeLinejoin="round" /><path d="M56,-46 L40,-24 L62,-14 L30,0 L62,14 L40,24 L56,46" fill="#C9CED8" stroke="#0B0F17" strokeWidth={4} strokeLinejoin="round" /></g>;
  return (<Panel y={c.y} s={s} o={o} label="МЕЖДУ КЛЕЩАМИ"><div style={{...big(104), opacity: Math.max(0.1, cl(k)), transform: `scale(${0.82 + 0.18 * k})`}}>10 <span style={{fontSize: 60, color: '#fff'}}>КИЛОМЕТРОВ</span></div><svg width={860} height={184} style={{display: 'block', margin: '4px auto 0'}}><rect x={330} y={0} width={200} height={184} fill="#A8342D" fillOpacity={0.55} /><path d="M430,184 L430,0" stroke="#fff" strokeWidth={6} strokeDasharray="20 14" strokeDashoffset={-t * 60} />{tooth(-1)}{tooth(1)}<g transform="translate(130,102)"><path d={MAN(-34, -20)} fill="#1A1E26" /><path d={MAN(-4, -20)} fill="#1A1E26" /></g><g transform="translate(730,98) scale(-1,1)"><rect x={-26} y={-3} width={52} height={15} rx={5} fill="#1A1E26" /><rect x={-13} y={-17} width={26} height={15} rx={4} fill="#1A1E26" /><path d="M12,-10 L36,-10" stroke="#1A1E26" strokeWidth={5} /></g>
    <g opacity={cl(k)}><path d="M318,166 L542,166 M318,152 l0,28 M542,152 l0,28" stroke={C.accent} strokeWidth={6} /></g></svg></Panel>);
};
// разговор Жукова и Болдина: реплики встают вслед за голосом
const PhoneW: Wg<WK> = ({c}) => {
  const {f, fps, t, s, o} = useW(c), ring = t < tw('Болдину') , ans = t >= T_BOL - 0.05, zh = !ans && (t < tw('командующему') || t >= T_V3 - 0.1), dv = pop(f, fps, T_DVA - 0.05), q = t >= T_V3 - 0.1, z = 1.02 + 0.04 * cl((t - c.from) / (c.to - c.from));
  const L1: [string, number][] = [['«В ТРЕТИЙ РАЗ', T_V3], ['ПОПАДАЕТЕ', tw('попадаете')], ['В ОКРУЖЕНИЕ.', tw('в окружение')], ['НЕ МНОГОВАТО ЛИ?»', T_MNO]], L2: [string, number][] = [['«ЕСЛИ БЫ Я', T_ESL], ['ОСТАВИЛ ТУЛУ,', tw('оставил')], ['ГУДЕРИАН ЗАНЯЛ', T_ZAN], ['БЫ ЕЁ»', tw('занял бы')]], LL_ = ans ? L2 : L1, cur = ans ? T_BOL : c.from;
  return (<Frame y={c.y} s={s} o={o} w={930} h={396}><div style={{width: 270, flex: 'none', textAlign: 'center'}}><Face k={zh ? 'zhukov' : 'boldin'} col={C.accent} z={z} w={262} h={282} /><div style={{...big(36), marginTop: 8}}>{zh ? 'ЖУКОВ' : 'БОЛДИН'}</div></div>
    <div style={{flex: 1, height: 338, position: 'relative'}}><div style={{display: 'flex', alignItems: 'center', gap: 16, height: 84}}>{(q || dv >= 0.02) && <svg width={112} height={84} viewBox="-52 -46 112 84"><Phone x={0} y={2} k={0.98} t={t} ring={ring} /></svg>}<div style={big(ans ? 44 : 46, ans ? C.accent : '#fff')}>{ans ? 'ОТВЕЧАЕТ:' : q ? 'СПРАШИВАЕТ:' : zh ? 'ЗВОНИТ' : 'КОМАНДАРМ-50'}</div></div>
      {!q && dv < 0.02 && <svg width={540} height={236} style={{display: 'block', marginTop: 12}}><circle cx={240} cy={112} r={70 + ((t * 90) % 70)} fill="none" stroke={C.accent} strokeWidth={5} opacity={0.6 * (1 - ((t * 90) % 70) / 70)} /><Phone x={240} y={112} k={2.5} t={t} ring /></svg>}
      {!q && dv < 0.02 ? null : !q ? <div style={{marginTop: 16, opacity: cl(dv), transform: `translateX(${(1 - cl(dv)) * 26}px)`}}><div style={big(34, 'rgba(255,255,255,.85)')}>ВЫХОДИЛ ИЗ ОКРУЖЕНИЯ</div><div style={{display: 'flex', gap: 14, marginTop: 14}}>{[0, 1].map(i => { const k = i ? pop(f, fps, T_VYA - 0.05) : dv; return <div key={i} style={box(k, 246, 152)}><svg width={240} height={88} style={{display: 'block', marginTop: 6}}><path d={arc(104, 46, 74, 34, 128, 412)} fill="none" stroke="#C3CAD6" strokeWidth={13} strokeLinecap="round" /><path d={`M96,46 L${150 + 34 * cl(k)},46`} stroke="#FF6A5A" strokeWidth={13} strokeLinecap="round" /><path d="M26,0 L-6,-19 L-6,19 Z" transform={`translate(${152 + 34 * cl(k)},46)`} fill="#FF6A5A" /></svg><div style={big(32, i ? C.accent : '#fff')}>{i ? 'ВЯЗЬМА' : '1-й РАЗ'}</div></div>; })}</div></div>
        : <div style={{background: ans ? '#E9E0C4' : '#DDE3EC', borderRadius: 14, padding: '16px 26px 18px', color: '#1B2233', minHeight: 208, boxSizing: 'border-box', position: 'relative', opacity: cl((t - cur) / 0.2 + (ans ? 0 : 1))}}><div style={{position: 'absolute', left: ans ? -22 : 60, top: ans ? 60 : -20, width: 0, height: 0, ...(ans ? {borderTop: '16px solid transparent', borderBottom: '16px solid transparent', borderRight: '24px solid #E9E0C4'} : {borderLeft: '16px solid transparent', borderRight: '16px solid transparent', borderBottom: '22px solid #DDE3EC'})}} />{t < LL_[0][1] - 0.05 && <svg width={160} height={60} style={{position: 'absolute', left: 26, top: 70}}>{[0, 1, 2].map(i => <circle key={i} cx={20 + i * 44} cy={30 - 8 * Math.max(0, Math.sin(t * 9 - i * 0.9))} r={13} fill="#1B2233" opacity={0.75} />)}</svg>}{LL_.map(([l, at], i) => { const k = pop(f, fps, at - 0.05); return <div key={l} style={{...big(Math.min(45, 520 / (0.76 * l.length)), i === 3 || (ans && i === 2) ? '#A8342D' : '#1B2233'), marginTop: i ? 5 : 0, opacity: cl(k), transform: `translateX(${(1 - cl(k)) * 24}px)`}}>{l}</div>; })}</div>}</div></Frame>);
};
// семнадцать часов боя за шоссе
const H17: Wg<WK> = ({c}) => {
  const {t, s, o} = useW(c), u = cl((t - T_17 + 0.05) / 1.3), n = Math.max(5, Math.round(17 * u)), nn = t >= T_SEV - 0.03, m = cl((t - c.from) / (c.to - c.from)), g = cl((t - T_SEV) / 2.4), a = 360 * 17 / 12 * u;
  return (<Panel y={c.y} s={s} o={o} label="БОЙ ЗА ШОССЕ"><div style={{display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 28}}><svg width={136} height={136} viewBox="-68 -68 136 136"><circle r={62} fill="#E9ECF2" stroke={C.accent} strokeWidth={8} />{Array.from({length: 12}, (_, i) => <path key={i} d="M0,-52 L0,-43" stroke="#1B2233" strokeWidth={5} transform={`rotate(${i * 30})`} />)}<path d="M0,6 L0,-30" stroke="#1B2233" strokeWidth={8} strokeLinecap="round" transform={`rotate(${a})`} /><path d="M0,8 L0,-42" stroke="#A8342D" strokeWidth={5} strokeLinecap="round" transform={`rotate(${a * 12 + t * 120})`} /><circle r={6} fill="#1B2233" /></svg><div style={big(104)}>{n} <span style={{fontSize: 62, color: '#fff'}}>ЧАСОВ</span></div></div>
    <svg width={860} height={176} style={{display: 'block', margin: '6px auto 0'}}><Road y={98} w={860} h={52} t={0} /><Tower x={40} y={96} k={0.95} />{[0, 1, 2, 3, 4].map(i => <Cad key={i} x={110 + 110 * m + i * 42} y={i % 2 ? 84 : 68} k={1.05} />)}<Burst x={404 + 60 * m} y={72} u={(t * 2.2) % 1} r={34} /><Burst x={446 + 50 * m} y={96} u={(t * 1.7 + 0.4) % 1} r={26} /><TankI x={470 + 34 * m} y={78} k={1.0} />
      {nn && [0, 1, 2].map(i => <g key={i} transform={`translate(${900 - 250 * g + i * 82},78) scale(-1,1)`}><TankI x={0} y={0} k={1.2} red /></g>)}<text x={8} y={166} {...tx(26, C.accent)}>ПОЛК ИЗ ТУЛЫ</text>{nn && <text x={852} y={166} textAnchor="end" {...tx(26, '#FF8A7A')}>С СЕВЕРА — ТАНКИ ГЕТМАНА</text>}</svg></Panel>);
};
const Frost: Wg<WK> = ({c}) => {
  const {f, fps, t, s, o} = useW(c), k = pop(f, fps, T_35 - 0.05), u = cl((t - c.from) / 1.1), v = Math.round(35 * u), h = 176 - 148 * u;
  return (<Panel y={c.y} s={s} o={o} label="МОРОЗ"><div style={{display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 44, height: 290}}><svg width={150} height={286} viewBox="-75 -20 150 286"><rect x={-26} y={-14} width={52} height={210} rx={26} fill="#E9ECF2" stroke="#0B0F17" strokeWidth={5} /><circle cy={214} r={42} fill="#E9ECF2" stroke="#0B0F17" strokeWidth={5} /><circle cy={214} r={29} fill="#4B8FE6" /><rect x={-10} y={176 - h + 4} width={20} height={h + 26} rx={8} fill="#4B8FE6" />{Array.from({length: 8}, (_, i) => <path key={i} d={`M26,${8 + i * 23} l${i % 2 ? 14 : 24},0`} stroke="#E9ECF2" strokeWidth={5} />)}</svg><div style={{textAlign: 'left'}}><div style={{...big(172, '#BFE0FF'), transform: `scale(${0.94 + 0.06 * cl(k)})`, transformOrigin: '0 50%'}}>−{v}°</div></div>
    <svg width={150} height={150} viewBox="-75 -75 150 150"><g transform={`rotate(${t * 26})`} stroke="#E6F3FF" strokeWidth={7} strokeLinecap="round">{[0, 60, 120, 180, 240, 300].map(a => <path key={a} transform={`rotate(${a})`} d="M0,0 L0,-62 M0,-42 L-16,-56 M0,-42 L16,-56 M0,-24 L-12,-35 M0,-24 L12,-35" />)}</g></svg></div></Panel>);
};
const Fuel: Wg<WK> = ({c}) => {
  const {f, fps, t, s, o} = useW(c), u = cl((t - tw('кончилось') + 0.2) / 0.9), a = 62 - 124 * u, b = pop(f, fps, T_PEH - 0.05), st0 = cl((t - tw('не пробилась') + 0.05) / 0.3);
  return (<Panel y={c.y} s={s} o={o} label="У НЕМЦЕВ"><div style={{display: 'flex', gap: 18, justifyContent: 'center', marginTop: 12}}><div style={{...box(1, 410, 306), borderColor: u > 0.9 ? '#FF5A4D' : C.accent}}><svg width={404} height={226} style={{display: 'block', marginTop: 6}}><path d={arc(202, 128, 108, 108, -78, 78)} fill="none" stroke="#33415F" strokeWidth={22} /><path d={arc(202, 128, 108, 108, -78, -44)} fill="none" stroke="#FF5A4D" strokeWidth={22} /><path d="M0,10 L0,-86" stroke="#E9EEF5" strokeWidth={8} strokeLinecap="round" transform={`translate(202,128) rotate(${a + (u >= 1 ? 1.5 * Math.sin(t * 18) : 0)})`} /><circle cx={202} cy={128} r={13} fill="#E9EEF5" /><text x={92} y={150} textAnchor="middle" {...tx(34, '#FF5A4D')}>0</text><TankI x={202} y={190} k={1.7} o={1 - 0.45 * u} /></svg><div style={{...big(42, u > 0.7 ? '#FF5A4D' : '#fff'), marginTop: 8}}>{u > 0.7 ? 'НЕТ ГОРЮЧЕГО' : 'ГОРЮЧЕЕ'}</div></div>
    <div style={{...box(b, 410, 306), borderColor: st0 > 0.5 ? '#FF5A4D' : 'rgba(255,255,255,.14)'}}><svg width={404} height={226} style={{display: 'block', marginTop: 6}}><path d="M0,186 Q100,166 200,180 T404,176 L404,226 L0,226 Z" fill="#DCE6F2" />{[0, 1, 2, 3].map(i => <path key={i} d={MAN(0, 0)} transform={`translate(${28 + i * 46 + 34 * cl((t - T_PEH) / 1.0)},${92 + 4 * Math.sin(t * 8 + i) * (1 - st0)}) scale(1.9)`} fill="#C9CED8" opacity={1 - 0.35 * st0} />)}<g transform="translate(330,150)">{[0, 1, 2].map(i => <Cad key={i} x={-34 + i * 36} y={8} k={1.15} />)}</g>{st0 > 0 && <g transform={`translate(256,118) scale(${0.6 + 0.4 * Easing2(st0)})`}><circle r={34} fill="rgba(5,8,15,.92)" stroke="#FF5A4D" strokeWidth={7} /><path d="M-13,-13 L13,13 M13,-13 L-13,13" stroke="#FF5A4D" strokeWidth={9} strokeLinecap="round" /></g>}</svg><div style={{...big(42, st0 > 0.5 ? '#FF5A4D' : '#fff'), marginTop: 8}}>{st0 > 0.5 ? 'НЕ ПРОБИЛАСЬ' : 'ПЕХОТА'}</div></div></div></Panel>);
};
// цитата из мемуаров: портрет и лист
const Quote: React.FC<{c: Extract<Call, {k: 'quote'}>}> = ({c}) => {
  const {f, fps, t, s, o} = useW(c), z = 1.02 + 0.05 * cl((t - c.from) / (c.to - c.from));
  return (<Frame y={c.y} s={s} o={o} w={920} h={388}><div style={{width: 270, flex: 'none', textAlign: 'center'}}><Face k={c.p} col="#C3CAD6" z={z} w={262} h={278} /><div style={{...big(35, '#fff'), marginTop: 8}}>{c.name}</div></div><div style={{flex: 1, position: 'relative', height: 336, boxSizing: 'border-box', background: '#E9E0C4', borderRadius: 8, padding: '18px 26px', color: '#1B2233', fontFamily: FONT, transform: 'rotate(1deg)', backgroundImage: 'repeating-linear-gradient(180deg, transparent 0 54px, rgba(27,34,51,.12) 54px 56px)'}}><div style={{fontWeight: 900, fontSize: 32, whiteSpace: 'nowrap', borderBottom: '4px solid #1B2233', paddingBottom: 10}}>{c.head}</div>
    {t < c.lines[0].at - 0.05 && <svg width={170} height={64} style={{position: 'absolute', left: 26, top: 96}}>{[0, 1, 2].map(i => <circle key={i} cx={20 + i * 46} cy={36 - 9 * Math.max(0, Math.sin(t * 9 - i * 0.9))} r={14} fill="#1B2233" opacity={0.75} />)}</svg>}
    {c.lines.map((l, i) => { const k = pop(f, fps, l.at - 0.05); return <div key={i} style={{fontWeight: 900, fontSize: Math.min(c.lines.length > 2 ? 64 : 76, 520 / (0.78 * l.t.length)), lineHeight: 1.08, marginTop: i ? 8 : 18, whiteSpace: 'nowrap', color: l.col ?? '#1B2233', opacity: cl(k), transform: `translateX(${(1 - cl(k)) * 30}px)`}}>{l.t}</div>; })}</div></Frame>);
};
const WGT: Record<Exclude<WK, 'gen' | 'quote'>, Wg<WK>> = {hook: Hook, west: West, route: Route, army50: Army50, garrison: Garrison, duel: Duel, hits: Hits, ditch: Ditch, n38: N38, barric: Barric, works: Works, lost: Lost, kash: Kash, belov: Belov, pincer: Pincer, cut: Cut, gap: Gap, phone: PhoneW, h17: H17, frost: Frost, fuel: Fuel};
export const Callouts: React.FC = () => {
  const {t} = useT();
  return <>{CALLS.map((c, i) => {
    if (t < c.from || t >= c.to) return null;
    switch (c.k) {
      case 'counter': return <Counter key={i} c={c} />;
      case 'stamp': return <Stamp key={i} c={c} />;
      case 'title': return <Title key={i} c={c} />;
      case 'gen': return <Gen key={i} c={c} />;
      case 'quote': return <Quote key={i} c={c} />;
      default: { const G = WGT[c.k]; return <G key={i} c={c} />; }
    }
  })}</>;
};

// полоса внизу: день обороны из сорока трёх
const dayIn = (t: number) => { let i = 0; while (i < DAY_K.length - 2 && DAY_K[i + 1][0] <= t) i++; const a = DAY_K[i], b = DAY_K[i + 1]; return a[1] + (b[1] - a[1]) * cl((t - a[0]) / (b[0] - a[0])); };
export const Bars: React.FC = () => {
  const {t} = useT(), from = T_29 + 0.3, to = FIN_T - 0.1;
  if (t < from - 0.3 || t > to) return null;
  const o = Math.min(1, (t - from + 0.3) / 0.4, (to - t) / 0.4), d = dayIn(t), BW = 288, n = Math.round(d);
  return (<div style={{position: 'absolute', top: 1502, left: 90, width: 790, opacity: o}}>
    <div style={{display: 'flex', alignItems: 'center', gap: 18, background: 'rgba(8,12,22,.9)', borderRadius: 18, padding: '12px 22px', boxShadow: '0 10px 40px rgba(0,0,0,.5)'}}>
      <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 28, color: '#fff', whiteSpace: 'nowrap', width: 284, flex: 'none'}}>ТУЛА ДЕРЖИТСЯ</div>
      <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 28, color: C.accent, whiteSpace: 'nowrap', width: 136, flex: 'none'}}>ДЕНЬ {n}</div>
      <svg width={BW} height={30} style={{flex: 'none'}}><rect y={6} width={BW} height={18} rx={9} fill="rgba(255,255,255,.14)" /><rect y={6} width={Math.max(18, d / DAYS * BW)} height={18} rx={9} fill={C.accent} /></svg>
    </div>
  </div>);
};

// финал без вопроса
const dayW = (n: number) => (n % 100 > 10 && n % 100 < 15) || n % 10 === 0 || n % 10 > 4 ? 'ДНЕЙ' : n % 10 === 1 ? 'ДЕНЬ' : 'ДНЯ';
export const Finale: React.FC = () => {
  const {t, f, fps} = useT();
  if (t < FIN_T) return null;
  const a = pop(f, fps, FIN_T), b = pop(f, fps, FIN2_T), c = pop(f, fps, FIN3_T), e = pop(f, fps, FIN4_T), d = pop(f, fps, FIN4_T + 1.5), n = Math.round(43 * cl((t - FIN2_T) / 0.7));
  const row = (k: number): React.CSSProperties => ({transform: `scale(${0.8 + 0.2 * k})`, opacity: Math.min(1, k), whiteSpace: 'nowrap'});
  return (
    <div style={{position: 'absolute', top: 285, left: 40, right: 40, textAlign: 'center', fontFamily: FONT, fontWeight: 900, textShadow: '0 6px 30px #000, 0 0 4px #000'}}>
      <div style={{...row(a), fontSize: 62, color: '#fff', lineHeight: 1.1}}>БИТВА ЗА ТУЛУ</div>
      <div style={{...row(b), fontSize: 150, color: C.accent, lineHeight: 0.98, marginTop: 2}}>{Math.max(1, n)} {dayW(Math.max(1, n))}</div>
      <div style={{...row(c), fontSize: 50, color: '#fff', lineHeight: 1.1, marginTop: 20}}>ПОСЛЕДНИЕ 10 КИЛОМЕТРОВ</div>
      <div style={{...row(e), fontSize: 64, color: C.accent, lineHeight: 1.1, marginTop: 6}}>ГУДЕРИАН НЕ ПРОШЁЛ</div>
      <div style={{display: 'inline-block', marginTop: 26, background: C.sov, border: '3px solid rgba(255,255,255,.85)', borderRadius: 60, padding: '10px 40px', fontSize: 36, color: '#fff', boxShadow: '0 10px 40px rgba(0,0,0,.6)', textShadow: 'none', ...row(d)}}>24 ОКТЯБРЯ – 5 ДЕКАБРЯ 1941</div>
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


