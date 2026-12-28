import React from 'react';
import {spring, useCurrentFrame, useVideoConfig, staticFile, Img} from 'remotion';
import {C, FONT, PORTRAITS, PHOTOS, SUBS, W, H} from './theme';
import {dateAt, CALLS, Call, WK, PLATES, FIN_T, FIN2_T, FIN3_T, FIN4_T, SNOW_TL, RAIN_TL, tw, T_VG, T_GIT, T_SN, T_POL, T_VOR, T_OTS, T_300, T_FL, T_BY, T_SOB, T_10, T_GON, T_ZAD, T_18, T_MORE, T_SS, T_NOU, T_VZR, T_BOOM, T_SPI, T_DIV, T_SNI, T_OBR, T_RAS, T_POG, T_KN, T_56A, T_TON, T_PU, T_MA, T_PEH, T_OTK, T_PUL, T_ATA, T_28, T_BER, T_OPO, T_RAB, T_STU, T_16, T_SVO, T_8D, T_OKR, T_OTV, T_MIU, T_ZAP2, T_NAY, T_PRZ, T_PRV, T_PAR} from './data';
import words from './audio-words.json';

const useT = () => { const fr = useCurrentFrame(); const {fps} = useVideoConfig(); const t = fr / fps; return {t, f: t * fps, fps}; };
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
  if (!SUBS) return null;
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
  const fc = PORTRAITS[c.p]; // нет портрета — карточка только с текстом, по центру
  return (<Frame y={c.y} s={s} o={o} h={372}>{fc && <Face k={c.p} col={C.accent} z={z} w={300} h={316} />}<div style={{flex: 1, textAlign: fc ? 'left' : 'center'}}><div style={big(32, 'rgba(255,255,255,.75)')}>{c.rank}</div><div style={big(fc ? Math.min(76, 490 / (0.8 * c.name.length)) : Math.min(104, 800 / (0.8 * c.name.length)), '#fff')}>{c.name}</div>
    <div style={{height: 5, width: 180 * cl((t - c.from) / 0.8), background: C.accent, borderRadius: 3, margin: fc ? '16px 0 14px' : '16px auto 14px'}} />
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
const Fire: React.FC<{x: number; y: number; t: number; i: number; k?: number}> = ({x, y, t, i, k = 1}) => { const f = 0.7 + 0.3 * Math.sin(t * 16 + i * 2); return <g transform={`translate(${x},${y}) scale(${k})`}><path d={`M-20,10 Q-24,-14 -8,${-26 * f - 12} Q-2,-18 6,${-38 * f - 8} Q15,-16 20,10 Z`} fill="#FF7A1A" /><path d={`M-10,10 Q-10,-8 0,${-18 * f - 6} Q10,-6 10,10 Z`} fill="#FFE08A" /></g>; };
const tag2 = (x: number, y: number, k: number, l: string, col: string, sz = 30, anc: 'start' | 'middle' | 'end' = 'middle') => <text x={x} y={y} textAnchor={anc} {...tx(sz, col)} opacity={cl(k)} transform={`translate(0,${(1 - cl(k)) * 12})`}>{l}</text>;
// дуга кольца: углы в градусах, 0 — вверх, по часовой
const arc = (cx: number, cy: number, rx: number, ry: number, a0: number, a1: number) => 'M' + Array.from({length: 33}, (_, i) => { const a = (a0 + (a1 - a0) * i / 32) * Math.PI / 180; return `${(cx + rx * Math.sin(a)).toFixed(1)},${(cy - ry * Math.cos(a)).toFixed(1)}`; }).join('L');

const Easing2 = (x: number) => 1 + 2.7 * Math.pow(x - 1, 3) + 1.7 * Math.pow(x - 1, 2);
const EO = (v: number) => 1 - Math.pow(1 - cl(v), 3), IO = (v: number) => { const u = cl(v); return u * u * (3 - 2 * u); };
const Sv: React.FC<{h: number; mt?: number; w?: number; children: React.ReactNode}> = ({h, mt = 6, w = 860, children}) => <svg width={w} height={h} style={{display: 'block', margin: `${mt}px auto 0`, overflow: 'visible'}}>{children}</svg>;
const X_: React.FC<{x: number; y: number; k: number; r?: number}> = ({x, y, k, r = 32}) => k <= 0 ? null : <g transform={`translate(${x},${y}) scale(${Easing2(cl(k)) * r / 32})`}><circle r={32} fill="rgba(5,8,15,.92)" stroke="#FF5A4D" strokeWidth={6} /><path d="M-12,-12 L12,12 M12,-12 L-12,12" stroke="#FF5A4D" strokeWidth={8} strokeLinecap="round" /></g>;
const Ok: React.FC<{x: number; y: number; k: number; r?: number}> = ({x, y, k, r = 32}) => k <= 0 ? null : <g transform={`translate(${x},${y}) scale(${Easing2(cl(k)) * r / 32})`}><circle r={32} fill="rgba(5,8,15,.92)" stroke="#7FE08A" strokeWidth={6} /><path d="M-14,0 L-4,12 L15,-12" stroke="#7FE08A" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" fill="none" /></g>;
const RedStamp: React.FC<{k: number; text: string; w: number; x: number; y: number; r?: number; sz?: number}> = ({k, text, x, y, r = -9, sz = 72}) => k <= 0 ? null : <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) rotate(${r}deg) scale(${1.7 - 0.7 * EO(k)})`, opacity: cl(k * 3), border: '9px solid #E2382C', borderRadius: 12, padding: '4px 24px', background: 'rgba(233,224,196,.9)', color: '#D2281E', fontFamily: FONT, fontWeight: 900, fontSize: sz, letterSpacing: 3, whiteSpace: 'nowrap', lineHeight: 1.1}}>{text}</div>;
// дома: силуэт города, цвет — чей он сейчас
const HOUSES = Array.from({length: 13}, (_, i) => ({x: i * 66, w: 60, h: 56 + Math.round(rnd(i, 21) * 74), roof: i % 3}));
const City: React.FC<{y: number; u: number; k?: number; x?: number; dark?: boolean; lit?: boolean}> = ({y, u, k = 1, x = 0, dark, lit}) => (<g transform={`translate(${x},${y}) scale(${k})`}>{HOUSES.map((h, i) => { const on = u * 13.5 > i, f = dark ? '#2A2F3A' : lit ? '#5A6780' : on ? '#C93A30' : '#7C869A', w = dark ? (i % 5 === 2 ? '#FFC531' : '#11151F') : on ? '#FFE9A8' : '#3A4356'; return <g key={i}><path d={h.roof === 0 ? `M${h.x},0 L${h.x},${-h.h} L${h.x + h.w / 2},${-h.h - 22} L${h.x + h.w},${-h.h} L${h.x + h.w},0 Z` : `M${h.x},0 L${h.x},${-h.h} L${h.x + h.w},${-h.h} L${h.x + h.w},0 Z`} fill={f} stroke="#0B0F17" strokeWidth={3} />{Array.from({length: Math.floor((h.h - 14) / 24)}, (_, r) => [10, 34].map(dx => <rect key={r + '_' + dx} x={h.x + dx} y={-h.h + 12 + r * 24} width={14} height={13} fill={w} />))}</g>; })}</g>);
const star = (r: number) => Array.from({length: 10}, (_, j) => { const q = j % 2 ? r * 0.42 : r, a = -Math.PI / 2 + j * Math.PI / 5; return `${j ? 'L' : 'M'}${(Math.cos(a) * q).toFixed(2)},${(Math.sin(a) * q).toFixed(2)}`; }).join('') + 'Z';
// ворота: u = 0 — распахнуты, 1 — закрыты
const GateI: React.FC<{x: number; y: number; k?: number; u: number}> = ({x, y, k = 1, u}) => { const w = 34 + 116 * u, d = 30 * (1 - u); return (<g transform={`translate(${x},${y}) scale(${k})`} strokeLinejoin="round">
  {u < 0.99 && <g><path d="M-150,96 L-150,30 L-112,-14 L-84,14 L-40,-52 L-6,-8 L34,-72 L78,-10 L104,-34 L150,28 L150,96 Z" fill="#46587E" stroke="#0B0F17" strokeWidth={3} /><path d="M-40,-52 L-58,-26 L-42,-32 L-30,-22 L-20,-26 Z M34,-72 L12,-42 L30,-50 L42,-36 L58,-38 Z M104,-34 L90,-20 L106,-22 L122,-12 Z" fill="#F1F6FC" /><path d="M-26,96 Q-6,60 4,34 L14,34 Q14,62 44,96 Z" fill="#C9CED8" fillOpacity={0.75} /></g>}
  {[-1, 1].map(q => <g key={q} transform={`scale(${q},1)`}><path d={`M-150,-88 L${-150 + w},${-88 - d} L${-150 + w},${96 + d} L-150,96 Z`} fill="#C9862E" stroke="#0B0F17" strokeWidth={5} />{[0.25, 0.5, 0.75].map(v => <path key={v} d={`M${-150 + w * v},${-88 - d * v} L${-150 + w * v},${96 + d * v}`} stroke="#7A4A14" strokeWidth={3.4} />)}{[0.18, 0.8].map(v => <path key={v} d={`M-150,${-88 + 184 * v} L${-150 + w},${-88 - d + (184 + 2 * d) * v}`} stroke="#2A2F3A" strokeWidth={13} />)}</g>)}
  {[-1, 1].map(q => <g key={'p' + q}><rect x={q * 172 - 24} y={-112} width={48} height={212} rx={4} fill="#98A2B4" stroke="#0B0F17" strokeWidth={5} /><path d={`M${q * 172 - 30},-112 L${q * 172},-146 L${q * 172 + 30},-112 Z`} fill="#C93A30" stroke="#0B0F17" strokeWidth={5} /></g>)}
  {u > 0.97 && <rect x={-92} y={-12} width={184} height={26} rx={6} fill="#4A5468" stroke="#0B0F17" strokeWidth={5} />}</g>); };
const Oil: React.FC<{x: number; y: number; k?: number; t: number}> = ({x, y, k = 1, t}) => <g transform={`translate(${x},${y}) scale(${k})`}><path d="M-26,40 L-8,-36 L8,-36 L26,40 M-20,16 L20,16 M-14,-10 L14,-10 M-20,16 L14,-10 M20,16 L-14,-10" fill="none" stroke="#E9EEF5" strokeWidth={5} strokeLinejoin="round" /><path d={`M0,-38 Q-15,-54 0,${-62 - 4 * Math.sin(t * 9)} Q15,-54 0,-38`} fill="#FFC531" /></g>;
// лёд: полоса реки сбоку
const IceBar: React.FC<{y: number; h?: number; x?: number; w?: number}> = ({y, h = 20, x = 0, w = 860}) => <g><rect x={x} y={y + h} width={w} height={46} fill="#2F6FC4" /><path d={Array.from({length: Math.floor(w / 60)}, (_, i) => `M${x + 14 + i * 60},${y + h + 24} q12,-9 24,0`).join('')} stroke="#8CC4FF" strokeWidth={4} fill="none" strokeLinecap="round" /><rect x={x} y={y} width={w} height={h} fill="#E3F0FB" stroke="#9FC3E6" strokeWidth={2.5} /></g>;
const Tr: React.FC<{x: number; y: number; k?: number}> = ({x, y, k = 1}) => <g transform={`translate(${x},${y}) scale(${-k},${k})`}><rect x={0} y={-28} width={74} height={30} rx={3} fill="#6E7B45" stroke="#0B0F17" strokeWidth={3} /><path d="M10,-28 L10,2 M28,-28 L28,2 M46,-28 L46,2 M62,-28 L62,2" stroke="#4A5530" strokeWidth={3} /><path d="M-32,2 L-32,-12 L-22,-14 L-14,-32 L-2,-32 L-2,2 Z" fill="#8C9A63" stroke="#0B0F17" strokeWidth={3} strokeLinejoin="round" /><path d="M-18,-15 L-12,-27 L-6,-27 L-6,-15 Z" fill="#BFD6F2" />{[-18, 24, 56].map(v => <circle key={v} cx={v} cy={4} r={10} fill="#1A1E26" stroke="#E9EEF5" strokeWidth={3.4} />)}</g>;
const GerI: React.FC<{x: number; y: number; k?: number; o?: number; dir?: number}> = ({x, y, k = 1, o = 1, dir = 1}) => <g transform={`translate(${x},${y}) scale(${k * dir},${k})`} opacity={o}><path d="M-17,34 L-17,8 Q-17,-6 0,-6 Q17,-6 17,8 L17,34 Z" fill="#6B7588" stroke="#E9EEF5" strokeWidth={3} /><circle cy={-17} r={10} fill="#F0D2B0" stroke="#0B0F17" strokeWidth={2.4} /><path d="M-15,-17 Q-15,-34 0,-34 Q15,-34 15,-17 L18,-15 L-18,-15 Z" fill="#3A4356" stroke="#E9EEF5" strokeWidth={2.4} /></g>;
const Stu: React.FC<{x: number; y: number; k?: number}> = ({x, y, k = 1}) => <g transform={`translate(${x},${y}) scale(${Math.max(0.01, k)})`}><path d="M-17,34 L-17,8 Q-17,-6 0,-6 Q17,-6 17,8 L17,34 Z" fill="#2F5FA8" stroke="#C9D3E6" strokeWidth={3} /><path d="M-6,-5 L0,6 L6,-5" fill="#fff" /><circle cy={-17} r={10} fill="#F0D2B0" stroke="#0B0F17" strokeWidth={2.4} /><path d="M-11,-19 Q-12,-32 1,-31 Q13,-30 11,-18 Q4,-25 -11,-19 Z" fill="#4A2F1A" /><path d="M-6,14 L18,10 L18,26 L-6,30 Z" fill="#FFC531" stroke="#0B0F17" strokeWidth={2.4} strokeLinejoin="round" /></g>;
const ArrowH: React.FC<{x0: number; x1: number; y: number; col: string; w?: number; dash?: string}> = ({x0, x1, y, col, w = 20, dash}) => { const d = Math.sign(x1 - x0); return Math.abs(x1 - x0) < 6 ? null : <g><path d={`M${x0},${y} L${x1},${y}`} stroke="#05080F" strokeWidth={w + 8} strokeLinecap={dash ? 'butt' : 'round'} strokeDasharray={dash} /><path d={`M${x0},${y} L${x1},${y}`} stroke={col} strokeWidth={w} strokeLinecap={dash ? 'butt' : 'round'} strokeDasharray={dash} /><path d={`M${x1 + d * w * 1.5},${y} L${x1 - d * w * 0.4},${y - w * 1.15} L${x1 - d * w * 0.4},${y + w * 1.15} Z`} fill={col} stroke="#05080F" strokeWidth={4} strokeLinejoin="round" /></g>; };

// хук: дома один за другим становятся своими
const Hook: Wg<WK> = ({c}) => {
  const {t, s, o} = useW(c), u = cl((t - 0.45) / (T_VG - 0.45)), done = t >= T_VG - 0.03, k = done ? 1 + 0.12 * Math.max(0, 1 - (t - T_VG) / 0.3) : 1;
  return (<Panel y={c.y} s={Math.max(0.95, s)} o={o} label="РОСТОВ-НА-ДОНУ"><div style={{...big(done ? 80 : 74, done ? C.accent : '#fff'), transform: `scale(${k})`}}>{done ? 'ВЕРНУЛИ ГОРОД' : 'ГОРОД ПОД НЕМЦАМИ'}</div>
    <Sv h={206}><City y={200} u={u} />{u > 0.02 && u < 0.9 && [0, 1, 2].map(i => <Burst key={i} x={860 * u + 14 + i * 24} y={160 - i * 34} u={(t * 2.2 + i * 0.33) % 1} r={34} />)}{done && <g transform={`translate(430,60) scale(${Easing2(cl((t - T_VG) / 0.35))})`}><circle r={58 + 40 * ((t * 0.9) % 1)} fill="none" stroke={C.accent} strokeWidth={5} strokeOpacity={1 - ((t * 0.9) % 1)} /><path d={star(56)} fill="#E2281E" stroke={C.accent} strokeWidth={7} strokeLinejoin="round" /></g>}</Sv></Panel>);
};
// фельдмаршал снят
const Fired: Wg<WK> = ({c}) => {
  const {f, fps, t, s, o} = useW(c), h = t < 60, at = h ? T_SN : tw('другого', 1), z = 1.02 + 0.05 * cl((t - c.from) / (c.to - c.from)), k = cl((t - at + 0.05) / 0.22), l2 = pop(f, fps, (h ? tw('фельдмаршала') : at + 0.35) - 0.05);
  return (<Frame y={c.y} s={s} o={o} w={920} h={388}><div style={{width: 300, flex: 'none', position: 'relative'}}><Face k="rundstedt" col="#C3CAD6" z={z} w={300} h={332} /><RedStamp k={k} text="СНЯТ" x={150} y={196} w={260} r={-14} sz={84} /></div>
    <div style={{flex: 1}}><div style={big(34, 'rgba(255,255,255,.75)')}>{h ? 'ГИТЛЕР СНИМАЕТ' : 'ГИТЛЕР НАХОДИТ'}</div><div style={{...big(h ? 53 : 92, C.accent), marginTop: 6}}>{h ? 'ФЕЛЬДМАРШАЛА' : 'ДРУГОГО'}</div><div style={{height: 5, width: 180 * cl((t - c.from) / 0.8), background: C.accent, borderRadius: 3, margin: '18px 0 16px'}} /><div style={{...big(h ? 48 : 40, '#fff'), opacity: cl(l2), transform: `translateX(${(1 - cl(l2)) * 30}px)`}}>{h ? 'ЗА ЭТОТ ГОРОД' : 'РУНДШТЕДТА СНЯЛИ'}</div></div></Frame>);
};
// немцы рвутся к Москве: колонна и башня
const Msk: Wg<WK> = ({c}) => {
  const {t, s, o} = useW(c), u = IO((t - c.from) / (c.to - c.from));
  return (<Panel y={c.y} s={s} o={o} label="НЕМЦЫ РВУТСЯ"><div style={big(92)}>К МОСКВЕ</div><Sv h={150}><Road y={118} w={860} h={44} t={-t} />{[0, 1, 2, 3].map(i => <TankI key={i} x={30 + 300 * u + i * 104} y={92 + 1.4 * Math.sin(t * 19 + i)} k={1.35} />)}<Tower x={788} y={96} k={1.35} c="#C93A30" /></Sv></Panel>);
};
const Tower: React.FC<{x: number; y: number; k?: number; c?: string}> = ({x, y, k = 1, c = '#FFC531'}) => (<g transform={`translate(${x},${y}) scale(${k})`} strokeLinejoin="round"><path d="M-20,30 L-20,-14 L20,-14 L20,30 Z M-15,-14 L-15,-32 L15,-32 L15,-14 Z M-10,-32 L0,-66 L10,-32 Z" fill={c} stroke="#0B0F17" strokeWidth={3} /><circle cy={-23} r={6} fill="#FFE9A8" stroke="#0B0F17" strokeWidth={2} /><path d={star(9)} transform="translate(0,-72)" fill="#FFC531" /><path d="M-7,30 L-7,12 Q0,3 7,12 L7,30 Z" fill="#0B0F17" /></g>);
// полмиллиона жителей
const Pop: Wg<WK> = ({c}) => {
  const {t, s, o} = useW(c), u = EO((t - c.from - 0.1) / (T_POL + 0.4 - c.from)), n = Math.round(500 * u), N = 50;
  return (<Panel y={c.y} s={s} o={o} label="РОСТОВ ДО ВОЙНЫ"><div style={big(96)}>{n >= 500 ? '500 000' : `${n} 000`.replace(/^0 000$/, '0')} <span style={{fontSize: 48, color: '#fff'}}>ЖИТЕЛЕЙ</span></div>
    <Sv h={206} mt={12}>{Array.from({length: N}, (_, i) => { const r = i % 2, q = Math.floor(i / 2), k = cl((u * N - i) / 2 + 0.3); return <path key={i} d={MAN(0, 0)} transform={`translate(${6 + q * 34},${r * 104 + 6 - 8 * Math.sin(cl(k) * Math.PI)}) scale(${1.3},2)`} fill={r ? '#FF8A7A' : '#E9EEF5'} opacity={0.14 + 0.86 * k} />; })}</Sv></Panel>);
};
// ворота Кавказа и дорога к нефти
const Gate: Wg<WK> = ({c}) => {
  const {f, fps, t, s, o} = useW(c), oil = t >= T_OTS - 0.03, k = pop(f, fps, T_300 - 0.05), u = IO((t - T_OTS) / 2.2), sw = 0.08 + 0.05 * Math.sin(t * 2.2), km = Math.round(300 * cl((t - T_OTS - 0.3) / 1.9));
  return (<Panel y={c.y} s={s} o={o} label={oil ? 'ОТСЮДА ДО НЕФТИ МАЙКОПА' : 'РОСТОВ — ЭТО'}><div style={big(80, oil ? C.accent : C.accent)}>{oil ? (k > 0.02 ? 'МЕНЬШЕ 300 КМ' : `${km} КМ`) : 'ВОРОТА КАВКАЗА'}</div>
    <Sv h={246} mt={0}><GateI x={oil ? 170 : 430 - 0} y={150} k={oil ? 0.72 : 0.94} u={oil ? 0.05 : sw} />
      {oil && <><path d={`M170,206 L${170 + 560 * u},206`} stroke={C.accent} strokeWidth={9} strokeDasharray="24 14" /><g transform={`translate(${200 + 385 * u},180)`}><TankI x={0} y={0} k={1.25} /></g>{[690, 760, 826].map((x, i) => <g key={x} opacity={cl(pop(f, fps, T_OTS + 0.4 + i * 0.15))}><Oil x={x} y={i === 1 ? 140 : 160} k={i === 1 ? 1.35 : 1.05} t={t + i} /></g>)}</>}</Sv></Panel>);
};
// удар во фланг: колонна идёт к городу, сбоку бьёт 37-я
const Flank: Wg<WK> = ({c}) => {
  const {t, s, o} = useW(c), hit = t >= T_FL - 0.03, m = cl((t - c.from) / (c.to - c.from)), u = EO((t - T_FL + 0.15) / 0.7), b = t - T_BY;
  return (<Panel y={c.y} s={s} o={o} label="В ТОТ ЖЕ ДЕНЬ"><div style={big(78, hit ? '#FF6A5A' : '#fff')}>{hit ? 'УДАР ВО ФЛАНГ' : 'С СЕВЕРА, ИЗ СТЕПИ'}</div><Sv h={212}>
    <Road y={176} w={700} h={46} />{[0, 1, 2, 3, 4].map(i => <TankI key={i} x={60 + 90 * m + i * 104} y={152 + 1.3 * Math.sin(t * 18 + i)} k={1.3} o={b > i * 0.35 && i % 2 ? 0.75 : 1} />)}{[1, 3].map((i, j) => b > 0.2 + j * 0.5 && <Fire key={i} x={60 + 90 * m + i * 104} y={134} t={t} i={i} k={0.85} />)}<City x={718} y={194} u={2} k={0.165} /><g transform="translate(714,0)"><text x={74} y={150} textAnchor="middle" {...tx(26, '#FF8A7A')}>РОСТОВ</text></g>
    {hit && [0, 1, 2].map(i => { const x = 170 + i * 150, y0 = 0, y1 = 92 * u; return <g key={i}><path d={`M${x},${y0} L${x},${y1}`} stroke="#05080F" strokeWidth={34} /><path d={`M${x},${y0} L${x},${y1}`} stroke="#FF5A4D" strokeWidth={25} /><path d={`M${x},${y1 + 34} L${x - 32},${y1 - 6} L${x + 32},${y1 - 6} Z`} fill="#FF5A4D" stroke="#05080F" strokeWidth={4} strokeLinejoin="round" /></g>; })}
    {b > 0 && [0, 1, 2].map(i => <Burst key={i} x={150 + i * 150} y={146 + (i % 2) * 14} u={(b * 1.5 + i * 0.31) % 1} r={42} />)}</Sv></Panel>);
};
// новая армия: собрана за десять дней
const New37: Wg<WK> = ({c}) => {
  const {f, fps, t, s, o} = useW(c), n = Math.min(10, Math.max(0, Math.ceil(10 * cl((t - T_SOB + 0.15) / (T_10 + 0.15 - T_SOB)))));
  return (<Panel y={c.y} s={s} o={o} label="37-я АРМИЯ"><div style={big(80, n ? C.accent : '#fff')}>{n ? <>СОБРАНА ЗА {n} <span style={{fontSize: 56, color: '#fff'}}>{dayW(n)}</span></> : 'СОВСЕМ НОВАЯ'}</div>
    <Sv h={216} mt={10}>{Array.from({length: 10}, (_, i) => { const on = i < n, x = (i % 5) * 172 + 4, y = Math.floor(i / 5) * 110; return <g key={i} transform={`translate(${x},${y})`}><rect width={160} height={100} rx={12} fill={on ? 'rgba(201,58,48,.32)' : 'rgba(255,255,255,.07)'} stroke={on ? '#FF6A5A' : 'rgba(255,255,255,.16)'} strokeWidth={3} /><text x={14} y={34} {...tx(26, on ? C.accent : 'rgba(255,255,255,.4)')}>{i + 1}</text>{on && [0, 1, 2].map(j => <Cad key={j} x={58 + j * 34} y={62} k={0.86 * cl(pop(f, fps, T_SOB - 0.15 + i * (T_10 + 0.3 - T_SOB) / 10 + j * 0.05))} />)}</g>; })}</Sv></Panel>);
};
// гонка: кто успеет первым
const Race: Wg<WK> = ({c}) => {
  const {f, fps, t, s, o} = useW(c), km = t >= T_ZAD - 0.03, k = pop(f, fps, T_18 - 0.05), a = IO((t - T_GON) / (T_MORE - T_GON)), X = 664;
  return (<Panel y={c.y} s={s} o={o} label={km ? '37-я АРМИЯ ЗА ОДИН ДЕНЬ' : 'КТО УСПЕЕТ ПЕРВЫМ?'}><div style={big(88)}>{km ? <>{Math.round(18 * cl((t - T_ZAD) / (T_18 + 0.2 - T_ZAD)))} <span style={{fontSize: 56, color: '#fff'}}>КИЛОМЕТРОВ</span></> : 'ГОНКА'}</div>
    <Sv h={206}>{[0, 1].map(i => <g key={i}><rect x={0} y={i * 104} width={860} height={92} rx={14} fill={i ? 'rgba(195,202,214,.13)' : 'rgba(255,106,90,.16)'} /><path d={`M150,${46 + i * 104} L${X},${46 + i * 104}`} stroke="rgba(255,255,255,.35)" strokeWidth={5} strokeDasharray="20 16" strokeDashoffset={-t * 50} /></g>)}
      <text x={18} y={54} {...tx(28, '#FF8A7A')}>37-я</text><text x={18} y={158} {...tx(28, '#C9CED8')}>КЛЕЙСТ</text>{Array.from({length: 7}, (_, i) => <path key={i} d={`M${X + 18 + (i % 2) * 17},${i * 28} h17 v28 h-17 Z`} fill="#F4F6FA" />)}
      {[0, 1, 2].map(i => <Cad key={i} x={180 + 330 * a + i * 44} y={44 + 3 * Math.abs(Math.sin(t * 10 + i))} k={1.05} />)}{[0, 1].map(i => <TankI key={i} x={296 + 270 * a - i * 92} y={150 + 1.3 * Math.sin(t * 19 + i)} k={1.45} />)}<text x={786} y={108} textAnchor="middle" {...tx(27, '#fff')}>РОСТОВ</text></Sv></Panel>);
};
// танков у Клейста больше
const More: Wg<WK> = ({c}) => {
  const {t, s, o} = useW(c), u = EO((t - c.from) / 1.2), lead = t >= tw('больше') - 0.05;
  return (<Panel y={c.y} s={s} o={o} label="У КЛЕЙСТА"><div style={big(80, lead ? '#FF5A4D' : '#fff')}>ТАНКОВ БОЛЬШЕ</div><Sv h={200} mt={12}><text x={0} y={38} {...tx(26, '#FF8A7A')}>НАШИ</text><text x={0} y={136} {...tx(26, '#C9CED8')}>НЕМЦЫ</text>{Array.from({length: 4}, (_, i) => <TankI key={i} x={178 + i * 80} y={30} k={1.12} red o={cl(u * 5 - i)} />)}{Array.from({length: 18}, (_, i) => <TankI key={'g' + i} x={178 + (i % 9) * 80 + 1.5 * Math.sin(t * 17 + i)} y={114 + Math.floor(i / 9) * 56} k={1.12} o={cl(u * 20 - i)} />)}</Sv></Panel>);
};
// мост через Дон: прорвались — не удержали — взорван
const BridgeW: Wg<WK> = ({c}) => {
  const {t, s, o} = useW(c), no = t >= T_NOU - 0.03, bl = t - T_BOOM, gone = bl > 0, u = cl((t - c.from) / (T_NOU - c.from)), bk = IO((t - T_NOU - 0.6) / 1.2), Yb = 96, drop = Math.min(1, bl / 0.7);
  const seg = (x0: number, x1: number) => <g><path d={`M${x0},${Yb} L${x1},${Yb}`} stroke="#C9CED8" strokeWidth={13} /><path d={Array.from({length: Math.round((x1 - x0) / 46)}, (_, i) => `M${x0 + i * 46},${Yb} L${x0 + 23 + i * 46},${Yb - 46} L${x0 + 46 + i * 46},${Yb}`).join('') + `M${x0 + 23},${Yb - 46} L${x1 - 23},${Yb - 46}`} stroke="#8C96A8" strokeWidth={6} fill="none" strokeLinejoin="round" /></g>;
  return (<Panel y={c.y} s={s} o={o} label="МОСТ ЧЕРЕЗ ДОН"><div style={big(78, gone ? '#FF5A4D' : no ? C.accent : '#fff')}>{gone ? 'МОСТ ВЗОРВАН' : no ? 'НЕ УДЕРЖАТЬ' : 'ПРОРЫВ ЭСЭСОВЦЕВ'}</div><Sv h={218}>
    <IceBar y={158} x={90} w={680} h={3} /><path d="M0,92 L96,92 L118,212 L0,212 Z M860,92 L764,92 L742,212 L860,212 Z" fill="#5A4632" stroke="#0B0F17" strokeWidth={3} />{[270, 430, 590].map(x => <rect key={x} x={x - 13} y={Yb} width={26} height={92} fill="#6B7588" stroke="#0B0F17" strokeWidth={3} />)}
    {!gone ? seg(84, 776) : <>{seg(84, 314)}{seg(546, 776)}<g transform={`translate(${330 + 0},${70 * drop}) rotate(${20 * drop} 100 ${Yb})`} opacity={1 - 0.25 * drop}>{seg(8, 100)}</g><g transform={`translate(${440},${74 * drop}) rotate(${-24 * drop} 40 ${Yb})`} opacity={1 - 0.25 * drop}>{seg(0, 92)}</g></>}
    {!gone && [0, 1, 2, 3, 4].map(i => <GerI key={i} x={70 + 330 * u - 210 * bk + i * 46} y={Yb - 40 - 3 * Math.abs(Math.sin(t * 11 + i))} k={1.08} dir={bk > 0.05 && bk < 0.98 ? -1 : 1} />)}{!gone && no && [0, 1].map(i => <Burst key={i} x={500 + i * 70} y={60 + i * 20} u={(t * 2 + i * 0.4) % 1} r={34} />)}{!gone && [0, 1, 2].map(i => <Cad key={'c' + i} x={782 + i * 32} y={58} k={0.95} />)}
    {gone && bl < 1.1 && [0, 1, 2, 3].map(i => <Burst key={'b' + i} x={380 + i * 44} y={96 - (i % 2) * 34} u={bl / 0.9 - i * 0.07} r={84} />)}</Sv></Panel>);
};
// за спиной у немцев — советские дивизии
const Behind: Wg<WK> = ({c}) => {
  const {t, s, o} = useW(c), u = EO((t - T_SPI - 0.3) / 2.2), k = cl((t - T_DIV + 0.05) / 0.25);
  return (<Panel y={c.y} s={s} o={o} label="А ЗА СПИНОЙ У НИХ"><div style={big(66, k > 0 ? '#FF6A5A' : '#fff')}>{k > 0 ? 'СОВЕТСКИЕ ДИВИЗИИ' : 'В СТЕПИ'}</div><Sv h={218}>
    <City x={600} y={206} u={0} k={0.3} /><text x={676} y={134} textAnchor="middle" {...tx(26, '#C9CED8')}>РОСТОВ</text>{[0, 1, 2].map(i => <TankI key={i} x={430 + (i % 2) * 74} y={70 + i * 52} k={1.35} />)}
    {[0, 1, 2].map(i => <ArrowH key={i} x0={16} x1={16 + (300 - (i === 1 ? 0 : 36)) * u} y={48 + i * 60} col="#FF5A4D" w={22} />)}{[0, 1, 2, 3].map(i => <Cad key={'c' + i} x={40 + i * 54 + 70 * u} y={i % 2 ? 96 : 150} k={0.95} o={cl(u * 3 - 0.4)} />)}</Sv></Panel>);
};
// танки разворачивают на север
const Turn: Wg<WK> = ({c}) => {
  const {t, s, o} = useW(c), bk = t >= T_OBR - 0.03, u = cl((t - T_SNI) / (c.to - T_SNI - 0.3)), R = 62, L1 = 420, LA = Math.PI * R, L2 = 520, TT = L1 + LA + L2;
  const at = (d: number): [number, number, number] => d < L1 ? [200 + d, 176, 0] : d < L1 + LA ? [200 + L1 + R * Math.sin((d - L1) / R), 114 + R * Math.cos((d - L1) / R), -(d - L1) / R * 180 / Math.PI] : [200 + L1 - (d - L1 - LA), 52, -180];
  return (<Panel y={c.y} s={s} o={o} label="КЛЕЙСТ СНИМАЕТ ТАНКИ С РОСТОВА"><div style={big(74, bk ? C.accent : '#fff')}>{bk ? 'ОБРАТНО НА СЕВЕР' : 'РАЗВОРОТ'}</div><Sv h={222}>
    <path d={`M40,176 L620,176 A62,62 0 0 0 620,52 L30,52`} fill="none" stroke="#4A5468" strokeWidth={48} /><path d={`M40,176 L620,176 A62,62 0 0 0 620,52 L30,52`} fill="none" stroke="#E9EEF5" strokeWidth={4} strokeDasharray="22 18" strokeOpacity={0.7} /><City x={722} y={196} u={0} k={0.17} /><text x={770} y={150} textAnchor="middle" {...tx(23, '#C9CED8')}>РОСТОВ</text><path d="M34,52 L78,22 L78,82 Z" fill={C.accent} stroke="#0B0F17" strokeWidth={4} />
    {[0, 1, 2, 3].map(i => { const d = 330 + (TT - 330 - 40) * u * 0.86 - i * 104, [x, y, a] = at(Math.max(-150, d)), fl = Math.abs(a) > 90; return <g key={i} transform={`translate(${x},${y}) rotate(${fl ? a + 180 : a}) scale(${fl ? -1 : 1},1)`}><TankI x={0} y={-2} k={1.3} /></g>; })}</Sv></Panel>);
};
// кровавая неделя: без лишнего движения
const Blood: Wg<WK> = ({c}) => {
  const {f, fps, t, s, o} = useW(c), h = t >= T_POG - 0.03, w = t >= T_KN - 0.05, k = pop(f, fps, w ? T_KN - 0.05 : h ? T_POG - 0.05 : c.from), fl = 1 + 0.06 * Math.sin(t * 9) + 0.04 * Math.sin(t * 23);
  return (<Panel y={c.y} s={s} o={o} label={w ? 'РОСТОВЧАНЕ НАЗОВУТ ЭТИ ДНИ' : h ? 'ПОГИБШИХ' : 'В ГОРОДЕ РАССТРЕЛИВАЮТ'}><div style={{...big(w ? 72 : 84, w ? '#fff' : h ? '#FF5A4D' : '#fff'), opacity: cl(k)}}>{w ? '«КРОВАВАЯ НЕДЕЛЯ»' : h ? 'СОТНИ' : 'ЖИТЕЛЕЙ'}</div>
    <Sv h={224}><City y={218} u={0} dark />{[90, 260, 430, 600, 770].map((x, i) => { const kk = i === 2 ? 1 : cl((t - T_POG - i * 0.15) / 0.6); return kk <= 0 ? null : <g key={x} transform={`translate(${x},${212}) scale(${i === 2 ? 1.25 : 0.95})`} opacity={kk}><circle cy={-92} r={58 * fl} fill="#FFC531" fillOpacity={0.16} /><circle cy={-92} r={30 * fl} fill="#FFC531" fillOpacity={0.2} /><rect x={-13} y={-68} width={26} height={68} rx={4} fill="#F4EEDC" stroke="#0B0F17" strokeWidth={3} /><path d="M0,-68 L0,-76" stroke="#0B0F17" strokeWidth={3} /><path d={`M0,${-74} Q-13,-88 0,${-114 * fl + 4} Q13,-88 0,-74 Z`} fill="#FFB02E" /><path d={`M0,-76 Q-6,-86 0,-97 Q6,-86 0,-76 Z`} fill="#FFF4C2" /></g>; })}</Sv></Panel>);
};
// 56-я армия на другом берегу
const Army56: Wg<WK> = ({c}) => {
  const {f, fps, t, s, o} = useW(c), k = t >= T_56A - 0.03;
  return (<Panel y={c.y} s={s} o={o} label="НА ДРУГОМ БЕРЕГУ ДОНА"><div style={big(88, k ? '#FF6A5A' : '#fff')}>{k ? '56-я АРМИЯ' : 'ЖДУТ НАШИ'}</div><Sv h={202}>
    <IceBar y={150} x={210} w={420} h={2} /><path d="M0,130 L214,130 L236,196 L0,196 Z M860,130 L626,130 L604,196 L860,196 Z" fill="#5A4632" stroke="#0B0F17" strokeWidth={3} /><City x={6} y={130} u={0} k={0.235} /><text x={106} y={184} textAnchor="middle" {...tx(24, '#C9CED8')}>РОСТОВ</text>{[0, 1].map(i => <GerI key={i} x={90 + i * 74} y={96} k={0.9} />)}
    {Array.from({length: 10}, (_, i) => <Cad key={i} x={650 + (i % 5) * 44 + (i > 4 ? 20 : 0)} y={i > 4 ? 94 : 60} k={1.0 * cl(pop(f, fps, c.from + 0.2 + i * 0.07))} />)}<text x={420} y={190} textAnchor="middle" {...tx(28, '#fff')}>ДОН</text></Sv></Panel>);
};
// тонкий лёд: пушка, машина — нельзя, пехота — можно
const Ice: Wg<WK> = ({c}) => {
  const {t, s, o} = useW(c), thin = t >= T_TON - 0.03, ok = t >= T_PEH - 0.03, a = cl((t - T_PU + 0.1) / 0.3), b = cl((t - T_MA + 0.1) / 0.3), g0 = cl((t - T_TON) / 0.9), sg = a * 22, st2 = b * 22, m = cl((t - T_PEH) / 2.0);
  return (<Panel y={c.y} s={s} o={o} label={ok ? 'ПРОЙТИ МОЖЕТ' : 'ДОН ТОЛЬКО ЧТО ЗАМЁРЗ'}><div style={{...big(80, ok ? '#7FE08A' : thin ? '#BFE0FF' : '#fff'), marginTop: 8}}>{ok ? 'ТОЛЬКО ПЕХОТА' : thin ? 'ТОНКИЙ ЛЁД' : 'ПЕРВЫЙ ЛЁД'}</div><Sv h={226}>
    <IceBar y={150} h={14} /><path d={`M0,150 L860,150`} stroke="#fff" strokeWidth={3} strokeOpacity={0.8} />
    <g opacity={g0 * (ok ? 0.45 : 1)}><g transform={`translate(${150},${128 + sg}) rotate(${-7 * a})`}><Gun x={0} y={-2} k={1.35} flip /></g><g transform={`translate(${470},${138 + st2}) rotate(${6 * b})`}><Tr x={0} y={0} k={1.4} /></g></g>
    {[[150, a], [425, b]].map(([x, v], i) => v > 0.1 && <g key={i} stroke="#2F6FC4" strokeWidth={4} fill="none" strokeLinecap="round" opacity={v as number}><path d={`M${(x as number) - 66},150 l18,9 l-7,5 M${(x as number) + 64},150 l-16,8 l9,6 M${x},150 l7,14 M${(x as number) - 24},151 l-11,13 M${(x as number) + 30},151 l9,13`} /></g>)}
    <X_ x={150} y={40} k={a} /><X_ x={425} y={40} k={b} />{[0, 1, 2, 3].map(i => <Cad key={i} x={640 + i * 54 - 4 * m} y={114 - 3 * Math.abs(Math.sin(t * 9 + i)) * (ok ? 1 : 0)} k={1.12} o={ok ? 1 : 0.22} />)}<Ok x={724} y={36} k={cl((t - T_PEH) / 0.3)} /></Sv></Panel>);
};
// по открытому льду под пулемётами
const Assault: Wg<WK> = ({c}) => {
  const {t, s, o} = useW(c), rep = t >= T_ATA - 0.03, pm = t >= T_PUL - 0.03, a = t - T_OTK, P = 1.65, n = rep ? Math.min(3, 1 + Math.floor((t - T_ATA) / 0.55)) : 0, u = (a % P) / P, adv = u < 0.62 ? u / 0.62 : 1 - 0.85 * (u - 0.62) / 0.38;
  return (<Panel y={c.y} s={s} o={o} label={rep ? 'ОДНА ЗА ДРУГОЙ' : pm ? 'ПОД ПУЛЕМЁТАМИ' : '56-я АРМИЯ НАСТУПАЕТ'}><div style={big(78, rep ? '#FF5A4D' : '#BFE0FF')}>{rep ? 'АТАКИ ОТБИТЫ' : 'ПО ОТКРЫТОМУ ЛЬДУ'}</div><Sv h={222}>
    <IceBar y={166} x={0} w={690} h={12} /><path d="M860,96 L700,96 L672,222 L860,222 Z" fill="#5A4632" stroke="#0B0F17" strokeWidth={3} />{[0, 1].map(i => <g key={i}><GerI x={768 + i * 56} y={64} k={1.0} dir={-1} /><path d={`M${752 + i * 56},72 l-44,6`} stroke="#0B0F17" strokeWidth={9} strokeLinecap="round" /></g>)}
    {pm && Array.from({length: 7}, (_, i) => { const q = (t * 2.6 + i / 7) % 1, x = 704 - 560 * q, y = 78 + 74 * q + (rnd(i, 31) - 0.5) * 46 * q; return <path key={i} d={`M${x},${y} l34,${-4.6}`} stroke="#FFE08A" strokeWidth={4.5} strokeLinecap="round" strokeOpacity={1 - 0.5 * q} />; })}
    {Array.from({length: 7}, (_, i) => <Cad key={i} x={24 + i * 52 + 250 * adv} y={130 - 4 * Math.abs(Math.sin(t * 11 + i))} k={1.06} />)}{pm && [0, 1, 2].map(i => <Burst key={i} x={250 + i * 140 + 40 * Math.sin(i * 5)} y={150} u={(t * 1.4 + i * 0.37) % 1} r={34} />)}{Array.from({length: n}, (_, i) => <X_ key={'x' + i} x={250 + i * 90} y={36} k={cl((t - T_ATA - i * 0.55) / 0.25 + 0.2)} r={30} />)}</Sv></Panel>);
};
// ночь: ополченцы цепляются за берег
const Night: Wg<WK> = ({c}) => {
  const {t, s, o} = useW(c), on = t >= T_BER - 0.03, op = t >= T_OPO - 0.03, u = EO((t - T_28 - 0.3) / (T_OPO + 0.2 - T_28));
  return (<Panel y={c.y} s={s} o={o} label="НОЧЬ НА 28 НОЯБРЯ"><div style={big(66, op ? C.accent : '#fff')}>{op ? 'ПОЛК ОПОЛЧЕНЦЕВ' : on ? 'ЗАЦЕПИЛИСЬ ЗА БЕРЕГ' : 'ЕЩЁ ОДНА АТАКА'}</div><Sv h={232}>
    <circle cx={92} cy={42} r={30} fill="#F4EEDC" /><circle cx={106} cy={34} r={27} fill="#0F1524" />{Array.from({length: 14}, (_, i) => <circle key={i} cx={170 + rnd(i, 41) * 660} cy={8 + rnd(i, 42) * 50} r={2.2} fill="#fff" fillOpacity={0.4 + 0.5 * Math.abs(Math.sin(t * 2 + i))} />)}
    <IceBar y={176} x={0} w={560} h={12} /><path d="M860,92 L640,92 Q590,120 556,178 L548,232 L860,232 Z" fill="#5A4632" stroke="#0B0F17" strokeWidth={3} /><City x={700} y={92} u={0} k={0.18} />
    {Array.from({length: 7}, (_, i) => { const d = 640 * u - i * 62, x = 40 + d, up = cl((x - 540) / 100), y = 140 - 84 * up; return x < 0 ? null : <Wrk key={i} x={x} y={y - 3 * Math.abs(Math.sin(t * 10 + i)) * (1 - cl((u - 0.98) * 50))} k={1.08} />; })}
    {on && <g transform={`translate(676,${36}) scale(${Easing2(cl((t - T_BER) / 0.35))})`}><path d="M0,34 L0,-34" stroke="#E9EEF5" strokeWidth={6} strokeLinecap="round" /><path d={`M3,-33 Q26,${-42 + 4 * Math.sin(t * 7)} 50,-31 L50,-3 Q26,${-13 + 4 * Math.sin(t * 7)} 3,-4 Z`} fill="#E2281E" stroke="#0B0F17" strokeWidth={3} /></g>}</Sv></Panel>);
};
const Who: Wg<WK> = ({c}) => {
  const {f, fps, t, s, o} = useW(c), a = pop(f, fps, T_RAB - 0.05), b = pop(f, fps, T_STU - 0.05);
  return (<Panel y={c.y} s={s} o={o} label="ПОЛК РОСТОВСКОГО ОПОЛЧЕНИЯ"><div style={{display: 'flex', gap: 18, justifyContent: 'center', marginTop: 12}}>{[[a, 'РАБОЧИЕ'], [b, 'СТУДЕНТЫ']].map(([k, l], j) => <div key={j} style={box(k as number, 416, 270)}><svg width={410} height={196} style={{display: 'block', marginTop: 8}}>{[0, 1, 2].map(i => j ? <Stu key={i} x={90 + i * 115} y={106 + 3 * Math.sin(t * 5 + i)} k={2.1} /> : <Wrk key={i} x={90 + i * 115} y={106 + 3 * Math.sin(t * 5 + i)} k={2.1} />)}</svg><div style={big(46, (k as number) > 0.5 ? C.accent : '#fff')}>{l as string}</div></div>)}</div></Panel>);
};
// часы идут к шестнадцати
const Clock: Wg<WK> = ({c}) => {
  const {t, s, o} = useW(c), fr = t >= T_SVO - 0.03, u = EO((t - T_16) / (T_SVO - T_16)), hr = 7 + 9 * u, hh = Math.floor(hr + 0.02), k = cl((t - T_SVO + 0.05) / 0.3);
  return (<Panel y={c.y} s={s} o={o} label="29 НОЯБРЯ 1941"><div style={{display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 30, height: 270}}><svg width={230} height={230} viewBox="-115 -115 230 230"><circle r={106} fill="#E9ECF2" stroke={fr ? '#E2281E' : C.accent} strokeWidth={12} />{Array.from({length: 12}, (_, i) => <path key={i} d="M0,-90 L0,-74" stroke="#1B2233" strokeWidth={i % 3 ? 6 : 11} transform={`rotate(${i * 30})`} />)}<path d="M0,10 L0,-52" stroke="#1B2233" strokeWidth={13} strokeLinecap="round" transform={`rotate(${hr * 30})`} /><path d="M0,14 L0,-76" stroke="#A8342D" strokeWidth={8} strokeLinecap="round" transform={`rotate(${(hr % 1) * 360})`} /><circle r={9} fill="#1B2233" /></svg>
    <div style={{textAlign: 'left', width: 560}}><div style={big(120, fr ? '#fff' : C.accent)}>{hh}:00</div><div style={{...big(47, C.accent), opacity: cl(k), transform: `scale(${1.4 - 0.4 * Easing2(k)})`, transformOrigin: '0 50%', marginTop: 8}}>РОСТОВ СВОБОДЕН</div></div></div></Panel>);
};
// восемь дней оккупации
const Days8: Wg<WK> = ({c}) => {
  const {f, fps, t, s, o} = useW(c), n = Math.min(8, Math.max(1, Math.ceil(8 * cl((t - c.from) / (T_8D + 0.3 - c.from)))));
  return (<Panel y={c.y} s={s} o={o} label="НЕМЦЫ ПРОБЫЛИ В РОСТОВЕ"><div style={big(100)}>{n} <span style={{fontSize: 66, color: '#fff'}}>{dayW(n)}</span></div><Sv h={136} mt={10}>{Array.from({length: 8}, (_, i) => { const on = i < n, k = cl(pop(f, fps, c.from + (T_8D + 0.3 - c.from) * i / 8)); return <g key={i} transform={`translate(${4 + i * 107},0)`}><rect width={98} height={126} rx={12} fill={on ? '#E9ECF2' : 'rgba(255,255,255,.08)'} stroke="#0B0F17" strokeWidth={3} /><path d="M0,30 L0,12 Q0,0 12,0 L86,0 Q98,0 98,12 L98,30 Z" fill={on ? '#A8342D' : 'rgba(255,255,255,.14)'} /><text x={49} y={86} textAnchor="middle" {...tx(46, on ? '#1B2233' : 'rgba(255,255,255,.3)')}>{21 + i}</text>{on && <path d={`M18,112 L${18 + 62 * k},${112 - 66 * k}`} stroke="#E2281E" strokeWidth={8} strokeLinecap="round" />}</g>; })}</Sv></Panel>);
};
const dayW = (n: number) => (n % 100 > 10 && n % 100 < 15) || n % 10 === 0 || n % 10 > 4 ? 'ДНЕЙ' : n % 10 === 1 ? 'ДЕНЬ' : 'ДНЯ';
// угроза окружения — отход за Миус
const Trap: Wg<WK> = ({c}) => {
  const {t, s, o} = useW(c), out = t >= T_OTV - 0.03, a = 150 * EO((t - c.from - 0.2) / (T_OKR + 0.5 - c.from)) * (out ? 1 - 0.35 * cl((t - T_OTV) / 1.4) : 1), m = IO((t - T_OTV) / 1.7), mi = t >= T_MIU - 0.05, cx = 560, cy = 108;
  const jaw = (a0: number, a1: number) => { const A = a1 * Math.PI / 180, x = cx + 210 * Math.sin(A), y = cy - 88 * Math.cos(A), dir = Math.sign(a1 - a0), an = Math.atan2(88 * Math.sin(A) * dir, 210 * Math.cos(A) * dir) * 180 / Math.PI, d = arc(cx, cy, 210, 88, a0, a1); return Math.abs(a1 - a0) < 2 ? null : <g><path d={d} fill="none" stroke="#05080F" strokeWidth={34} strokeLinecap="round" /><path d={d} fill="none" stroke="#FF5A4D" strokeWidth={24} strokeLinecap="round" /><path d="M32,0 L-12,-27 L-12,27 Z" transform={`translate(${x},${y}) rotate(${an})`} fill="#FF5A4D" stroke="#05080F" strokeWidth={4} strokeLinejoin="round" /></g>; };
  return (<Panel y={c.y} s={s} o={o} label={out ? 'РУНДШТЕДТ ОТВОДИТ АРМИЮ' : '1-я ТАНКОВАЯ АРМИЯ'}><div style={big(72, out ? C.accent : '#FF5A4D')}>{out ? (mi ? 'ЗА РЕКУ МИУС' : 'ПРИКАЗ НА ОТХОД') : 'ГРОЗИТ ОКРУЖЕНИЕ'}</div><Sv h={222}>
    <path d="M196,0 Q226,54 192,108 Q164,160 204,222" fill="none" stroke="#05080F" strokeWidth={26} /><path d="M196,0 Q226,54 192,108 Q164,160 204,222" fill="none" stroke="#4B8FE6" strokeWidth={18} /><text x={212} y={212} {...tx(25, '#BFE0FF')}>МИУС</text>
    {jaw(88, 88 - a)}{jaw(92, 92 + a)}{[0, 1, 2, 3, 4].map(i => <g key={i} transform={`translate(${500 + (i % 3) * 68 - 446 * m + (i > 2 ? 30 : 0)},${i > 2 ? 138 : 86}) scale(${m > 0.02 ? -1 : 1},1)`}><TankI x={0} y={1.4 * Math.sin(t * 18 + i)} k={1.18} /></g>)}</Sv></Panel>);
};
// телеграмма: отход запрещён
const Tele: Wg<WK> = ({c}) => {
  const {t, s, o} = useW(c), k = cl((t - T_ZAP2 + 0.05) / 0.22);
  return (<div style={{position: 'absolute', top: c.y, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: o}}><div style={{width: 860, height: 322, boxSizing: 'border-box', background: '#E9E0C4', borderRadius: 10, padding: '20px 34px', color: '#1B2233', fontFamily: FONT, transform: `rotate(-1.2deg) scale(${0.7 + 0.3 * s})`, boxShadow: '0 18px 60px rgba(0,0,0,.65)', position: 'relative', backgroundImage: 'repeating-linear-gradient(180deg, transparent 0 54px, rgba(27,34,51,.1) 54px 56px)'}}><div style={{display: 'flex', justifyContent: 'space-between', fontWeight: 900, fontSize: 32, borderBottom: '4px solid #1B2233', paddingBottom: 10}}><span>ТЕЛЕГРАММА</span><span>ОТ ГИТЛЕРА</span></div><div style={{fontWeight: 900, fontSize: 62, marginTop: 20, whiteSpace: 'nowrap'}}>ОТХОД ЗА МИУС</div><div style={{height: 10, width: 300, background: 'rgba(27,34,51,.28)', marginTop: 22}} /><div style={{height: 10, width: 220, background: 'rgba(27,34,51,.28)', marginTop: 16}} /><RedStamp k={k} text="ЗАПРЕЩЕНО" x={520} y={214} w={600} r={-8} sz={88} /></div></div>);
};
// Гитлер прилетает и признаёт
const PlaneW: Wg<WK> = ({c}) => {
  const {f, fps, t, s, o} = useW(c), pr = t >= T_PRZ - 0.03, k = pop(f, fps, T_PRV - 0.05), u = IO((t - T_PAR) / (T_PRZ - T_PAR)), z = 1.02 + 0.05 * cl((t - T_PRZ) / 2.4);
  if (pr) return (<Frame y={c.y} s={Math.max(s, 0.99)} o={o} w={920} h={388}><div style={{width: 300, flex: 'none', position: 'relative'}}><Face k="rundstedt" col={k > 0.5 ? '#7FE08A' : '#C3CAD6'} z={z} w={300} h={332} />{k > 0.02 && <svg width={110} height={110} style={{position: 'absolute', right: -34, bottom: -10}} viewBox="-55 -55 110 110"><Ok x={0} y={0} k={k} r={44} /></svg>}</div><div style={{flex: 1}}><div style={big(36, 'rgba(255,255,255,.75)')}>ГИТЛЕР ПРИЗНАЁТ:</div><div style={{...big(62, '#fff'), marginTop: 12}}>РУНДШТЕДТ</div><div style={{...big(84, '#7FE08A'), marginTop: 6, opacity: cl(k), transform: `scale(${0.8 + 0.2 * k})`, transformOrigin: '0 50%'}}>БЫЛ ПРАВ</div></div></Frame>);
  return (<Panel y={c.y} s={s} o={o} label="ЧЕРЕЗ ПАРУ ДНЕЙ"><div style={big(68)}>ГИТЛЕР ЛЕТИТ НА ЮГ</div><Sv h={226}>{Array.from({length: 7}, (_, i) => { const x = ((i * 118 - t * (90 + 30 * (i % 3))) % 780 + 780) % 780 + 40, y = 40 + rnd(i, 51) * 150; return <g key={i} transform={`translate(${x},${y}) scale(${0.8 + 0.5 * rnd(i, 52)})`} fill="#fff" fillOpacity={0.16 * Math.min(1, (x - 40) / 90, (820 - x) / 90)}><ellipse rx={56} ry={17} /><ellipse cx={-16} cy={-12} rx={26} ry={16} /><ellipse cx={18} cy={-9} rx={22} ry={13} /></g>; })}
    <path d={`M20,92 Q430,${84} ${840},158`} fill="none" stroke="rgba(255,255,255,.35)" strokeWidth={5} strokeDasharray="16 14" /><PlaneI x={110 + 600 * u} y={98 + 40 * u * u + 4 * Math.sin(t * 5)} k={1.75} a={2 + 10 * u} /></Sv></Panel>);
};
// цитата из мемуаров: портрет и лист
const Quote: React.FC<{c: Extract<Call, {k: 'quote'}>}> = ({c}) => {
  const {f, fps, t, s, o} = useW(c), z = 1.02 + 0.05 * cl((t - c.from) / (c.to - c.from));
  return (<Frame y={c.y} s={s} o={o} w={920} h={388}><div style={{width: 270, flex: 'none', textAlign: 'center'}}><Face k={c.p} col="#C3CAD6" z={z} w={262} h={278} /><div style={{...big(35, '#fff'), marginTop: 8}}>{c.name}</div></div><div style={{flex: 1, position: 'relative', height: 336, boxSizing: 'border-box', background: '#E9E0C4', borderRadius: 8, padding: '18px 26px', color: '#1B2233', fontFamily: FONT, transform: 'rotate(1deg)', backgroundImage: 'repeating-linear-gradient(180deg, transparent 0 54px, rgba(27,34,51,.12) 54px 56px)'}}><div style={{fontWeight: 900, fontSize: 32, whiteSpace: 'nowrap', borderBottom: '4px solid #1B2233', paddingBottom: 10}}>{c.head}</div>
    {t < c.lines[0].at - 0.05 && <svg width={170} height={64} style={{position: 'absolute', left: 26, top: 96}}>{[0, 1, 2].map(i => <circle key={i} cx={20 + i * 46} cy={36 - 9 * Math.max(0, Math.sin(t * 9 - i * 0.9))} r={14} fill="#1B2233" opacity={0.75} />)}</svg>}
    {c.lines.map((l, i) => { const k = pop(f, fps, l.at - 0.05); return <div key={i} style={{fontWeight: 900, fontSize: Math.min(c.lines.length > 2 ? 54 : 76, 520 / (0.78 * l.t.length)), lineHeight: 1.08, marginTop: i ? 8 : 18, whiteSpace: 'nowrap', color: l.col ?? '#1B2233', opacity: cl(k), transform: `translateX(${(1 - cl(k)) * 30}px)`}}>{l.t}</div>; })}</div></Frame>);
};
// ополченцы вернулись за своим городом: в окнах загорается свет
const Home: Wg<WK> = ({c}) => {
  const {t, s, o} = useW(c), u = EO((t - c.from - 0.3) / (c.to - c.from - 0.6)), k = cl((t - tw('своим') + 0.05) / 0.25);
  return (<Panel y={c.y} s={s} o={o} label="ОНИ ВЕРНУЛИСЬ"><div style={{...big(74, C.accent), opacity: k, transform: `scale(${1.06 - 0.06 * EO(k)})`}}>ЗА СВОИМ ГОРОДОМ</div><Sv h={210}><City x={256} y={196} u={u} k={0.71} lit /><path d="M0,198 L860,198" stroke="rgba(255,255,255,.35)" strokeWidth={4} />
    {Array.from({length: 6}, (_, i) => { const x = 14 + i * 42 + 60 * u, y = 162 - 4 * Math.abs(Math.sin(t * 9 + i)); return i % 2 ? <Stu key={i} x={x} y={y} k={1.12} /> : <Wrk key={i} x={x} y={y} k={1.12} />; })}</Sv></Panel>);
};
const WGT: Record<WK, Wg<WK>> = {hook: Hook, fired: Fired, msk: Msk, pop: Pop, gate: Gate, flank: Flank, new37: New37, race: Race, more: More, bridge: BridgeW, behind: Behind, turn: Turn, blood: Blood, army56: Army56, ice: Ice, assault: Assault, night: Night, who: Who, clock: Clock, days8: Days8, trap: Trap, tele: Tele, plane: PlaneW, home: Home};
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

// финал без вопроса: ворота захлопываются
export const Finale: React.FC = () => {
  const {t, f, fps} = useT();
  if (t < FIN_T) return null;
  const a = pop(f, fps, FIN_T), b = pop(f, fps, FIN2_T), c = pop(f, fps, FIN3_T), d = pop(f, fps, FIN4_T + 0.6), u = Math.pow(cl((t - FIN3_T + 0.28) / 0.36), 2), sh = cl((t - FIN3_T - 0.08) / 0.7), tk = 430 - 300 * (1 - IO((t - FIN_T) / (FIN3_T - FIN_T))) - 90, hit = t > FIN3_T + 0.08 ? Math.min(1, (t - FIN3_T - 0.08) / 0.4) : 0;
  const row = (k: number): React.CSSProperties => ({transform: `scale(${0.8 + 0.2 * k})`, opacity: Math.min(1, k), whiteSpace: 'nowrap'});
  return (
    <div style={{position: 'absolute', top: 285, left: 40, right: 40, textAlign: 'center', fontFamily: FONT, fontWeight: 900, textShadow: '0 6px 30px #000, 0 0 4px #000'}}>
      <div style={{...row(a), fontSize: 60, color: '#fff', lineHeight: 1.1}}>РОСТОВ, НОЯБРЬ 1941</div>
      <svg width={1000} height={300} style={{display: 'block', margin: '2px auto 0', overflow: 'visible', opacity: cl(a)}}>
        {[0, 1, 2].map(i => <g key={i} opacity={u > 0.5 ? 1 - 0.35 * hit : 1}><TankI x={tk - i * 118 - 80 * EO(hit)} y={214 + 1.4 * Math.sin(t * 18 + i) * (1 - hit)} k={1.6} /></g>)}
        <GateI x={620} y={164} k={1.12} u={u} />{u > 0.9 && sh < 1 && [0, 1].map(i => <circle key={i} cx={620} cy={170} r={60 + (230 - i * 70) * sh} fill="none" stroke={i ? '#FFB45A' : '#fff'} strokeWidth={13 * (1 - sh) + 0.5} strokeOpacity={1 - sh} />)}
      </svg>
      <div style={{...row(b), fontSize: 76, color: '#fff', lineHeight: 1.0, marginTop: 6}}>ВОРОТА КАВКАЗА</div>
      <div style={{...row(c), fontSize: 92, color: C.accent, lineHeight: 1.05}}>ЗАХЛОПНУЛИСЬ</div>
      <div style={{display: 'inline-block', marginTop: 20, background: C.sov, border: '3px solid rgba(255,255,255,.85)', borderRadius: 60, padding: '10px 40px', fontSize: 36, color: '#fff', boxShadow: '0 10px 40px rgba(0,0,0,.6)', textShadow: 'none', ...row(d)}}>17 НОЯБРЯ – 2 ДЕКАБРЯ 1941</div>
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
