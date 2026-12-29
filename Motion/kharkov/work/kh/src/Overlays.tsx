import React from 'react';
import {spring, useCurrentFrame, useVideoConfig, staticFile, Img} from 'remotion';
import {C, FONT, PORTRAITS, PHOTOS, SUBS, W, H} from './theme';
import {dateAt, CALLS, Call, WK, PLATES, FIN_T, FIN2_T, FIN3_T, FIN4_T, SNOW_TL, RAIN_TL, tw, T_100, T_16K, T_170, T_18, T_19, T_200, T_22T, T_270, T_50, T_CH4, T_CHM, T_DRU, T_DY2, T_EDI, T_G1, T_G2, T_G3, T_G4, T_GLU, T_GRL, T_KL1, T_LUD, T_MSH, T_NA3, T_NON, T_ODN, T_ONI, T_OST, T_PA1, T_PER, T_POZ, T_PRD, T_PRR, T_PUL, T_R0, T_RING, T_ROS, T_RST, T_SDO, T_SRZ, T_SVB, T_TNK, T_UDA, T_VKL, T_VOL, T_ZA2, T_ZA3, T_ZV2} from './data';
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
const TruckI: React.FC<{x: number; y: number; k?: number; n?: number}> = ({x, y, k = 1, n = 3}) => (<g transform={`translate(${x},${y}) scale(${k})`}>{Array.from({length: n}, (_, i) => <g key={i} transform={`translate(${14 + i * 21},-30) scale(.62)`}><path d="M-12,20 L-12,4 Q-12,-6 0,-6 Q12,-6 12,4 L12,20 Z" fill={CAD} /><circle cy={-15} r={9} fill="#F0D2B0" /><path d="M-11,-18 Q-8,-31 4,-29 Q12,-27 11,-17 Z" fill="#7D8B4E" /></g>)}<rect x={0} y={-24} width={74} height={26} rx={3} fill="#6E7B45" stroke="#0B0F17" strokeWidth={3} /><path d="M-32,2 L-32,-12 L-22,-14 L-14,-32 L-2,-32 L-2,2 Z" fill="#8C9A63" stroke="#0B0F17" strokeWidth={3} strokeLinejoin="round" /><path d="M-18,-15 L-12,-27 L-6,-27 L-6,-15 Z" fill="#BFD6F2" />{[-18, 24, 56].map(v => <circle key={v} cx={v} cy={4} r={10} fill="#1A1E26" stroke="#E9EEF5" strokeWidth={3.4} />)}</g>);
const Burst: React.FC<{x: number; y: number; u: number; r?: number}> = ({x, y, u, r = 40}) => u < 0 || u > 1 ? null : <g transform={`translate(${x},${y})`}><circle r={r * (0.4 + 1.1 * u)} fill="none" stroke="#FFD9A0" strokeWidth={6 * (1 - u) + 0.5} strokeOpacity={1 - u} /><circle r={r * (0.35 + 0.5 * u)} fill="#FF7A1A" fillOpacity={0.95 * (1 - u)} />{u < 0.3 && <circle r={r * 0.4} fill="#FFF4C2" fillOpacity={1 - u / 0.3} />}</g>;
const box = (k: number, w: number, h: number, on = true): React.CSSProperties => ({width: w, height: h, borderRadius: 18, boxSizing: 'border-box', background: 'rgba(255,255,255,.07)', border: `3px solid ${on && k > 0.5 ? C.accent : 'rgba(255,255,255,.14)'}`, opacity: Math.max(0.16, cl(k)), transform: `scale(${0.86 + 0.14 * k})`, position: 'relative', overflow: 'hidden', textAlign: 'center'});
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
const GerI: React.FC<{x: number; y: number; k?: number; o?: number; dir?: number}> = ({x, y, k = 1, o = 1, dir = 1}) => <g transform={`translate(${x},${y}) scale(${k * dir},${k})`} opacity={o}><path d="M-17,34 L-17,8 Q-17,-6 0,-6 Q17,-6 17,8 L17,34 Z" fill="#6B7588" stroke="#E9EEF5" strokeWidth={3} /><circle cy={-17} r={10} fill="#F0D2B0" stroke="#0B0F17" strokeWidth={2.4} /><path d="M-15,-17 Q-15,-34 0,-34 Q15,-34 15,-17 L18,-15 L-18,-15 Z" fill="#3A4356" stroke="#E9EEF5" strokeWidth={2.4} /></g>;
const ArrowH: React.FC<{x0: number; x1: number; y: number; col: string; w?: number; dash?: string}> = ({x0, x1, y, col, w = 20, dash}) => { const d = Math.sign(x1 - x0); return Math.abs(x1 - x0) < 6 ? null : <g><path d={`M${x0},${y} L${x1},${y}`} stroke="#05080F" strokeWidth={w + 8} strokeLinecap={dash ? 'butt' : 'round'} strokeDasharray={dash} /><path d={`M${x0},${y} L${x1},${y}`} stroke={col} strokeWidth={w} strokeLinecap={dash ? 'butt' : 'round'} strokeDasharray={dash} /><path d={`M${x1 + d * w * 1.5},${y} L${x1 - d * w * 0.4},${y - w * 1.15} L${x1 - d * w * 0.4},${y + w * 1.15} Z`} fill={col} stroke="#05080F" strokeWidth={4} strokeLinejoin="round" /></g>; };

// ── мешок: лежит на боку, горловина справа; m — половина высоты горловины, tie — верёвка ──
const sackD = (w: number, h: number, m: number) => `M${w},${-m} C${w - 70},${-m} ${w - 105},${-h} ${w - 200},${-h} L110,${-h} C28,${-h} 0,${-h * 0.55} 0,0 C0,${h * 0.55} 28,${h} 110,${h} L${w - 200},${h} C${w - 105},${h} ${w - 70},${m} ${w},${m} Z`;
const SackG: React.FC<{x: number; y: number; w: number; h: number; m: number; tie?: number; grey?: boolean; o?: number; children?: React.ReactNode}> = ({x, y, w, h, m, tie = 0, grey, o = 1, children}) => { const f = grey ? '#4F5869' : '#7A5A30', l = grey ? '#C9CED8' : '#E8CF9A', r = Math.max(m, 8) + 24; return (<g transform={`translate(${x},${y})`} opacity={o} strokeLinejoin="round">
  <path d={`M${w - 6},${-m} Q${w + 22},${-m - 4} ${w + 52},${-r} Q${w + 40},0 ${w + 52},${r} Q${w + 22},${m + 4} ${w - 6},${m} Z`} fill={f} stroke={l} strokeWidth={5} /><path d={sackD(w, h, m)} fill={f} stroke={l} strokeWidth={6} />
  <path d={sackD(w - 30, h - 15, Math.max(1, m - 6))} transform="translate(15,0)" fill="rgba(8,12,22,.55)" stroke={l} strokeWidth={2.6} strokeDasharray="14 10" strokeOpacity={0.6} />{children}
  {tie > 0 && <g transform={`translate(${w + 4},0) scale(${Easing2(cl(tie))})`}><rect x={-9} y={-m - 13} width={18} height={2 * m + 26} rx={8} fill={C.accent} stroke="#0B0F17" strokeWidth={4} /><path d={`M0,${m + 8} Q-26,${m + 40} -46,${m + 34} M2,${m + 8} Q20,${m + 46} 42,${m + 44}`} stroke={C.accent} strokeWidth={8} fill="none" strokeLinecap="round" /><circle cy={m + 9} r={10} fill={C.accent} stroke="#0B0F17" strokeWidth={4} /></g>}</g>); };
// вертикальная стрелка: от y0 к y1
const ArrowV: React.FC<{x: number; y0: number; y1: number; col: string; w?: number}> = ({x, y0, y1, col, w = 24}) => { const d = Math.sign(y1 - y0); return Math.abs(y1 - y0) < 6 ? null : <g><path d={`M${x},${y0} L${x},${y1}`} stroke="#05080F" strokeWidth={w + 8} /><path d={`M${x},${y0} L${x},${y1}`} stroke={col} strokeWidth={w} /><path d={`M${x},${y1 + d * w * 1.4} L${x - w * 1.15},${y1 - d * w * 0.3} L${x + w * 1.15},${y1 - d * w * 0.3} Z`} fill={col} stroke="#05080F" strokeWidth={4} strokeLinejoin="round" /></g>; };
const GREY = '#C3CAD6', REDA = '#FF5A4D';

// хук: рывок к Харькову — и кольцо за спиной
const Hook: Wg<WK> = ({c}) => {
  const {t, s, o} = useW(c), u = EO((t + 0.3) / (T_ZA2 + 0.6)), j = IO((t - T_ZA2 - 0.45) / (T_R0 - T_ZA2 - 0.45)), shut = t >= T_R0 - 0.03, k = shut ? 1 + 0.16 * Math.max(0, 1 - (t - T_R0) / 0.3) : 1, cx = 500, cy = 106;
  const jaw = (sg: number) => { const a0 = sg > 0 ? -58 : 238, a1 = a0 + sg * 148 * j, A = a1 * Math.PI / 180, x = cx + 268 * Math.sin(A), y = cy - 92 * Math.cos(A), an = Math.atan2(92 * Math.sin(A) * sg, 268 * Math.cos(A) * sg) * 180 / Math.PI, d = arc(cx, cy, 268, 92, a0, a1); return j < 0.02 ? null : <g><path d={d} fill="none" stroke="#05080F" strokeWidth={30} strokeLinecap="round" /><path d={d} fill="none" stroke={GREY} strokeWidth={21} strokeLinecap="round" />{!shut && <path d="M30,0 L-12,-26 L-12,26 Z" transform={`translate(${x},${y}) rotate(${an})`} fill={GREY} stroke="#05080F" strokeWidth={4} strokeLinejoin="round" />}</g>; };
  return (<Panel y={c.y} s={Math.max(0.95, s)} o={o} label="ДВЕ НЕДЕЛИ МАЯ 1942"><div style={{...big(shut ? 104 : 78, shut ? '#FF5A4D' : j > 0.02 ? C.accent : '#fff'), height: 108, lineHeight: '108px', transform: `scale(${k})`}}>{shut ? 'КОТЁЛ' : 'НАСТУПЛЕНИЕ'}</div>
    <Sv h={214}><City x={0} y={178} u={0} k={0.24} /><text x={104} y={206} textAnchor="middle" {...tx(25, '#C9CED8')}>ХАРЬКОВ</text>{jaw(1)}{jaw(-1)}{[0, 1, 2, 3, 4].map(i => <g key={i} transform={`translate(${840 - 420 * u + (i % 3) * 92 + (i > 2 ? 44 : 0)},${i > 2 ? 140 : 80}) scale(-1,1)`}><TankI x={0} y={1.4 * Math.sin(t * 19 + i) * (shut ? 0 : 1)} k={1.35} red /></g>)}
      {!shut && [0, 1].map(i => <Burst key={i} x={330 + i * 40} y={70 + i * 62} u={(t * 2 + i * 0.4) % 1} r={34} />)}</Sv></Panel>);
};
// зимой: красный клин входит в серую линию
const Wedge: Wg<WK> = ({c}) => {
  const {t, s, o} = useW(c), u = EO((t - T_VKL + 0.1) / (T_100 + 0.6 - T_VKL)), km = Math.round(100 * u), hot = t >= T_100 - 0.05, X = 700 - 520 * u, sm2 = 700;
  return (<Panel y={c.y} s={s} o={o} label="ЗИМОЙ КРАСНАЯ АРМИЯ"><div style={big(hot ? 78 : 66, hot ? C.accent : '#fff')}>{hot ? 'ПОЧТИ НА 100 КМ' : 'ВКЛИНИЛАСЬ В ФРОНТ'}</div><Sv h={216}>
    <rect x={0} y={0} width={sm2} height={206} rx={10} fill="#4F5869" /><path d={`M${sm2},0 L860,0 L860,206 L${sm2},206 Z`} fill="#A8342D" /><path d={`M${sm2},18 C${sm2 - 60},18 ${X + 120},22 ${X + 60},48 Q${X},74 ${X},103 Q${X},132 ${X + 60},158 C${X + 120},184 ${sm2 - 60},188 ${sm2},188 Z`} fill="#A8342D" stroke="#FF8A4C" strokeWidth={6} /><rect x={sm2 - 3} y={21} width={8} height={164} fill="#A8342D" /><path d={`M${sm2},0 L${sm2},16 M${sm2},190 L${sm2},206`} stroke="#FF8A4C" strokeWidth={6} />
    {[0, 1, 2, 3, 4, 5].map(i => { const x = X + 66 + (i % 3) * 76; return x > 830 ? null : <Cad key={i} x={x} y={(i > 2 ? 128 : 74) + 3 * Math.sin(t * 9 + i)} k={0.98} />; })}{u > 0.03 && <g><path d={`M${X},198 L${sm2},198`} stroke={C.accent} strokeWidth={6} /><path d={`M${X},186 L${X},206 M${sm2},186 L${sm2},206`} stroke={C.accent} strokeWidth={6} /></g>}<text x={64} y={112} textAnchor="middle" {...tx(27, '#C9CED8')} opacity={cl((X - 130) / 60)}>НЕМЦЫ</text><text x={sm2 - 90} y={112} textAnchor="middle" {...tx(44, '#fff')} opacity={cl(u * 3 - 1)}>{km} КМ</text></Sv></Panel>);
};
const SackW: Wg<WK> = ({c}) => {
  const {t, s, o} = useW(c), k = t >= T_MSH - 0.03, q = EO((t - T_MSH + 0.1) / 0.6);
  return (<Panel y={c.y} s={s} o={o} label="НА КАРТЕ ПОЛУЧИЛСЯ"><div style={big(78, k ? C.accent : '#fff')}>{k ? 'ПОХОЖ НА МЕШОК' : 'ГЛУБОКИЙ ВЫСТУП'}</div><Sv h={232} mt={10}>
    <path d="M620,28 C500,10 330,22 250,30 C160,40 116,66 112,112 C110,160 170,196 270,202 C380,210 500,206 620,196" fill="#A8342D" stroke="#FF8A4C" strokeWidth={7} opacity={1 - q} /><SackG x={90} y={112} w={600} h={96} m={58} o={q}><rect x={120} y={-54} width={380} height={108} rx={30} fill="#A8342D" fillOpacity={0.85} />{[0, 1, 2, 3, 4, 5].map(i => <Cad key={i} x={156 + i * 62} y={3 * Math.sin(t * 7 + i)} k={1.15} />)}</SackG></Sv></Panel>);
};
const Force: Wg<WK> = ({c}) => {
  const {t, s, o} = useW(c), a = EO((t - T_LUD + 0.35) / 1.1), b = EO((t - T_TNK + 0.1) / 0.8), N = 22;
  return (<Panel y={c.y} s={s} o={o} label="У ТИМОШЕНКО"><div style={{...big(74), marginTop: 6}}>{a > 0 ? `> ${ru(Math.round(600 * a) * 1000)}` : <span style={{color: 'rgba(255,255,255,.35)'}}>…</span>} <span style={{fontSize: 42, color: '#fff'}}>ЧЕЛОВЕК</span></div><Sv h={84} mt={8}>{Array.from({length: N}, (_, i) => <path key={i} d={MAN(0, 0)} transform={`translate(${8 + i * 38.6},${4 - 8 * Math.sin(cl(a * N - i) * Math.PI)}) scale(1.4,1.75)`} fill={i % 3 ? '#FF8A7A' : '#E9EEF5'} opacity={0.14 + 0.86 * cl(a * N - i)} />)}</Sv>
    <div style={{...big(74), marginTop: 12, opacity: 0.2 + 0.8 * cl(b * 3)}}>{ru(Math.round(1200 * b))} <span style={{fontSize: 42, color: '#fff'}}>ТАНКОВ</span></div><Sv h={62} mt={10}>{Array.from({length: 9}, (_, i) => <TankI key={i} x={42 + i * 96} y={32 + 1.3 * Math.sin(t * 18 + i)} k={1.42} red o={0.14 + 0.86 * cl(b * 9 - i)} />)}</Sv></Panel>);
};
// немецкий план: срезать выступ с двух сторон
const Shears: Wg<WK> = ({c}) => {
  const {f, fps, t, s, o} = useW(c), a = pop(f, fps, T_PA1 - 0.05), b = pop(f, fps, T_KL1 - 0.05), cut = cl((t - T_SRZ) / 0.8), ua = EO((t - T_PA1) / 0.7), ub = EO((t - T_KL1) / 0.7);
  const P1 = (k: number, p: string, n: string, d: string) => <div style={{width: 218, flex: 'none', textAlign: 'center', opacity: 0.2 + 0.8 * cl(k), transform: `scale(${0.9 + 0.1 * cl(k)})`}}><Face k={p} col={GREY} z={1.03} w={218} h={236} /><div style={{...big(38, '#fff'), marginTop: 8}}>{n}</div><div style={{...big(27), marginTop: 2}}>{d}</div></div>;
  return (<Frame y={c.y} s={s} o={o} w={930} h={392}><div style={{display: 'flex', gap: 14, alignItems: 'center', justifyContent: 'center', width: '100%'}}>{P1(a, 'paulus', 'ПАУЛЮС', 'С СЕВЕРА')}<div style={{width: 410, textAlign: 'center'}}><div style={big(32, 'rgba(255,255,255,.75)')}>ПЛАН НЕМЦЕВ:</div><div style={{...big(56, '#fff')}}>СРЕЗАТЬ</div><Sv h={222} w={410} mt={4}><SackG x={4} y={112} w={318} h={74} m={34} /><path d="M296,14 L296,210" stroke={C.accent} strokeWidth={6} strokeDasharray="14 10" opacity={cut} /><ArrowV x={296} y0={0} y1={52 * ua} col={GREY} w={26} /><ArrowV x={296} y0={224} y1={224 - 52 * ub} col={GREY} w={26} /></Sv></div>{P1(b, 'kleist', 'КЛЕЙСТ', 'С ЮГА')}</div></Frame>);
};
// календарь: немцы назначили на 18-е, Тимошенко успевает 12-го
const Cal: Wg<WK> = ({c}) => {
  const {f, fps, t, s, o} = useW(c), our = t >= T_PER - 0.03, a = pop(f, fps, T_18 - 0.05), b = pop(f, fps, tw('первым') - 0.15);
  return (<Panel y={c.y} s={s} o={o} label={our ? 'ТИМОШЕНКО УСПЕВАЕТ' : 'УДАР НЕМЦЕВ НАЗНАЧЕН'}><div style={big(92, our ? '#FF6A5A' : t >= T_18 - 0.05 ? '#fff' : 'rgba(255,255,255,.35)')}>{our ? 'ПЕРВЫМ' : 'НА 18 МАЯ'}</div><Sv h={176} mt={12}>{Array.from({length: 7}, (_, i) => { const d = 12 + i, g = d === 18 ? cl(a) : 0, r = d === 12 ? cl(b) : 0, on = g > 0.3 || r > 0.3, k = 1 + 0.1 * (g + r) * (1 + 0.3 * Math.sin(t * 6)); return <g key={i} transform={`translate(${60 + i * 123.4},84) scale(${k})`}><rect x={-54} y={-70} width={108} height={140} rx={14} fill={r > 0.3 ? '#A8342D' : g > 0.3 ? '#6B7588' : '#E9ECF2'} stroke={on ? C.accent : '#0B0F17'} strokeWidth={on ? 6 : 3} /><path d="M-54,-36 L-54,-56 Q-54,-70 -40,-70 L40,-70 Q54,-70 54,-56 L54,-36 Z" fill={on ? '#0B1220' : '#A8342D'} /><text x={0} y={-43} textAnchor="middle" {...tx(23, '#fff')}>МАЯ</text><text x={0} y={34} textAnchor="middle" {...tx(62, on ? '#fff' : '#1B2233')}>{d}</text></g>; })}</Sv></Panel>);
};
// удар на Харьков с двух сторон
const Two: Wg<WK> = ({c}) => {
  const {t, s, o} = useW(c), a = EO((t - T_ODN + 0.1) / 1.2), b = EO((t - T_DRU + 0.1) / 1.2), w = t >= T_DRU - 0.03 ? 2 : t >= T_ODN - 0.03 ? 1 : 0;
  return (<Panel y={c.y} s={s} o={o} label="НА ХАРЬКОВ"><div style={big(w ? 62 : 78, w ? '#FF6A5A' : '#fff')}>{w === 2 ? 'ИЗ САМОГО ВЫСТУПА' : w === 1 ? 'С СЕВЕРО-ВОСТОКА' : 'С ДВУХ СТОРОН'}</div><Sv h={226} mt={8}><City x={318} y={152} u={0.28 * (a + b)} k={0.26} /><text x={430} y={188} textAnchor="middle" {...tx(32, C.accent)}>ХАРЬКОВ</text>
    <ArrowH x0={852} x1={852 - 236 * a} y={56} col={REDA} w={26} />{a > 0.05 && [0, 1, 2].map(i => <Cad key={i} x={842 - 186 * a + i * 48} y={118 - 3 * Math.abs(Math.sin(t * 9 + i))} k={1.0} o={cl(a * 3 - i * 0.5)} />)}
    <ArrowH x0={8} x1={8 + 236 * b} y={166} col={REDA} w={26} />{b > 0.05 && [0, 1].map(i => <TankI key={i} x={62 + 120 * b - i * 0 + i * 86 - 40} y={106 + 1.3 * Math.sin(t * 18 + i)} k={1.4} red o={cl(b * 3 - i * 0.5)} />)}{(a > 0.6 || b > 0.6) && [0, 1].map(i => <Burst key={i} x={i ? 330 : 530} y={i ? 130 : 84} u={(t * 1.6 + i * 0.5) % 1} r={36} />)}</Sv></Panel>);
};
const Km50: Wg<WK> = ({c}) => {
  const {f, fps, t, s, o} = useW(c), u = EO((t - T_ZA3) / (T_50 + 0.3 - T_ZA3)), n = Math.round(50 * u);
  return (<Panel y={c.y} s={s} o={o} label="ЗА ТРИ ДНЯ"><div style={big(108)}>ДО {n} <span style={{fontSize: 66, color: '#fff'}}>КМ</span></div><Sv h={182} mt={8}><Road y={110} w={860} h={56} t={t} />{[0, 1, 2].map(i => { const x = 200 + i * 290, k = cl(pop(f, fps, T_ZA3 + 0.1 + i * 0.6)); return <g key={i} opacity={0.2 + 0.8 * k}><path d={`M${x},58 L${x},138`} stroke={C.accent} strokeWidth={6} /><rect x={x - 62} y={144} width={124} height={40} rx={10} fill="#0B1220" stroke={C.accent} strokeWidth={3} /><text x={x} y={173} textAnchor="middle" {...tx(26, '#fff')}>{12 + i} МАЯ</text></g>; })}{[0, 1, 2].map(i => <TankI key={i} x={Math.max(-60, 30 + 760 * u - i * 108)} y={82 + 1.4 * Math.sin(t * 19 + i)} k={1.5} red />)}</Sv></Panel>);
};
const Almost: Wg<WK> = ({c}) => {
  const {t, s, o} = useW(c), u = 0.74 * EO((t - c.from) / (c.to - c.from)), k = t >= T_SVB - 0.03;
  return (<Panel y={c.y} s={s} o={o} label="КАЖЕТСЯ, ЕЩЁ НЕМНОГО"><div style={big(k ? 72 : 84, k ? C.accent : '#fff')}>{k ? 'И ГОРОД СВОБОДЕН' : 'ДО ХАРЬКОВА'}</div><Sv h={214}><City y={206} u={u} />{[0, 1, 2].map(i => <Burst key={i} x={860 * u + 24 + i * 24} y={166 - i * 34} u={(t * 2.1 + i * 0.33) % 1} r={34} />)}</Sv></Panel>);
};
// каждый шаг на запад — глубже в мешок
const Deep: Wg<WK> = ({c}) => {
  const {t, s, o} = useW(c), u = IO((t - c.from) / (c.to - c.from)), k = t >= T_GLU - 0.03;
  return (<Panel y={c.y} s={s} o={o} label="КАЖДЫЙ ШАГ НА ЗАПАД"><div style={big(68, k ? C.accent : '#fff')}>{k ? 'ВСЁ ГЛУБЖЕ В МЕШОК' : 'УВОДИТ АРМИИ'}</div><Sv h={238} mt={10}><SackG x={10} y={116} w={680} h={102} m={64}>{[0, 1, 2, 3, 4, 5, 6, 7].map(i => { const x = 700 - 520 * u + (i % 4) * 70 + (i > 3 ? 34 : 0); return <Cad key={i} x={x} y={(i > 3 ? 34 : -26) - 4 * Math.abs(Math.sin(t * 10 + i))} k={1.16} o={cl((760 - x) / 60)} />; })}</SackG><ArrowH x0={846} x1={776} y={116} col={REDA} w={22} /></Sv></Panel>);
};
// горловина — единственная дорога назад
const Mouth: Wg<WK> = ({c}) => {
  const {t, s, o} = useW(c), g1 = t >= T_GRL - 0.03, e = t >= T_EDI - 0.03, p = 0.5 + 0.5 * Math.sin(t * 5), k = EO((t - T_GRL + 0.1) / 0.5);
  return (<Panel y={c.y} s={s} o={o} label={e ? 'ЕДИНСТВЕННАЯ' : 'А ЗА СПИНОЙ У НИХ'}><div style={big(e ? 84 : 92, g1 ? C.accent : 'rgba(255,255,255,.35)')}>{e ? 'ДОРОГА НАЗАД' : g1 ? 'ГОРЛОВИНА' : '…'}</div><Sv h={238} mt={8}><g transform="translate(0,118)"><rect x={250} y={-21} width={610} height={42} fill="#4A5468" /><path d="M250,0 L860,0" stroke="#F2DDA4" strokeWidth={5} strokeDasharray="26 18" strokeDashoffset={-t * 70} /></g><SackG x={10} y={118} w={560} h={102} m={52}>{[0, 1, 2, 3, 4, 5].map(i => <Cad key={i} x={92 + (i % 3) * 62} y={i > 2 ? 40 : -28} k={1.12} />)}<rect x={270} y={-21} width={300} height={42} fill="#4A5468" /><path d="M270,0 L590,0" stroke="#F2DDA4" strokeWidth={5} strokeDasharray="26 18" strokeDashoffset={-t * 70} /></SackG>
    {[0, 1].map(i => <TruckI key={i} x={640 + i * 122} y={108} k={0.98} n={2} />)}{k > 0 && <g opacity={k}><ellipse cx={600} cy={118} rx={34 + 5 * p} ry={86 + 6 * p} fill="none" stroke={C.accent} strokeWidth={8} /></g>}</Sv></Panel>);
};
// оборона прорвана в первый же день
const Breach: Wg<WK> = ({c}) => {
  const {t, s, o} = useW(c), u = EO((t - T_PRR + 0.25) / 1.0), hit = t >= T_PRR - 0.1, m = cl((t - c.from) / (c.to - c.from));
  return (<Panel y={c.y} s={s} o={o} label="В ПЕРВЫЙ ЖЕ ДЕНЬ"><div style={big(hit ? 70 : 78, hit ? '#FF5A4D' : '#fff')}>{hit ? 'ОБОРОНА ПРОРВАНА' : 'УДАР КЛЕЙСТА'}</div><Sv h={206}><path d="M0,190 L860,190" stroke="rgba(255,255,255,.3)" strokeWidth={5} />{Array.from({length: 7}, (_, i) => { const mid = i > 1 && i < 5, v = mid ? u : 0; return <g key={i} transform={`translate(${(i - 3) * 66 + 560 + (mid ? 46 : 0) * u},${186 + 10 * v}) rotate(${v * (i % 2 ? 70 : -60)})`} opacity={1 - 0.45 * v}><path d="M-30,0 L-6,-64 L6,-64 L30,0 Z" fill="#98A2B4" stroke="#0B0F17" strokeWidth={4} /></g>; })}
    {[0, 1, 2, 3].map(i => <TankI key={i} x={90 + 640 * m - i * 108} y={160 + 1.4 * Math.sin(t * 19 + i)} k={1.6} />)}{[0, 1, 2, 3].map(i => <Cad key={'c' + i} x={690 + i * 46 + 30 * u} y={152} k={1.0} />)}{hit && [0, 1, 2].map(i => <Burst key={i} x={500 + i * 66} y={132 - (i % 2) * 34} u={((t - T_PRR) * 1.4 + i * 0.3) % 1} r={56} />)}</Sv></Panel>);
};
// развилка: назад к горловине или дальше на Харьков
const Fork: Wg<WK> = ({c}) => {
  const {f, fps, t, s, o} = useW(c), no = t >= T_NON - 0.03, k = pop(f, fps, T_NON - 0.05), pr = t >= T_PRD - 0.05, m = Math.max(0, t - T_NON) * 88;
  const Sg = (x: number, l: string, dir: number, on: boolean, bad: number) => <g transform={`translate(${x},56)`} opacity={on ? 1 : 0.45}><path d="M0,40 L0,150" stroke="#8C96A8" strokeWidth={12} /><path d={dir < 0 ? 'M-168,0 L-130,-42 L160,-42 L160,42 L-130,42 Z' : 'M168,0 L130,-42 L-160,-42 L-160,42 L130,42 Z'} fill={on ? '#1F5FA8' : '#3A4356'} stroke="#fff" strokeWidth={5} strokeLinejoin="round" /><text x={dir < 0 ? 12 : -12} y={12} textAnchor="middle" {...tx(34)}>{l}</text>{bad > 0 && <X_ x={0} y={0} k={bad} r={40} />}</g>;
  return (<Panel y={c.y} s={s} o={o} label={no ? 'НО НАСТУПЛЕНИЕ НА ХАРЬКОВ' : 'ПОРА РАЗВОРАЧИВАТЬ'}><div style={big(82, no ? '#FF5A4D' : '#fff')}>{no ? (pr ? 'ПРОДОЛЖАЕТСЯ' : '…') : 'ТАНКИ НАЗАД'}</div><Sv h={222} mt={8}><Road y={188} w={860} h={52} t={no ? -t : 0} />{Sg(196, 'ХАРЬКОВ', -1, no, 0)}{Sg(664, 'НАЗАД', 1, !no, cl(k))}{[0, 1, 2, 3].map(i => <g key={i} transform={`translate(${((520 + i * 128 - m) % 960 + 960) % 960 - 50},162) scale(${no ? -1 : -1},1)`}><TankI x={0} y={no ? 1.4 * Math.sin(t * 19 + i) : 0} k={1.5} red /></g>)}</Sv></Panel>);
};
const Narrow: Wg<WK> = ({c}) => {
  const {t, s, o} = useW(c), u = EO((t - c.from - 0.2) / (c.to - c.from - 0.5)), m = 74 - 50 * u;
  return (<Panel y={c.y} s={s} o={o} label="ГОРЛОВИНА ЗА СПИНОЙ"><div style={{...big(104 - 26 * u, C.accent), height: 110, lineHeight: '110px'}}>ВСЁ УЖЕ</div><Sv h={228} mt={4}><SackG x={10} y={114} w={640} h={102} m={m}>{[0, 1, 2, 3, 4, 5, 6, 7].map(i => <Cad key={i} x={84 + (i % 4) * 64 - 10 * u} y={(i > 3 ? 40 : -28) - 3 * Math.abs(Math.sin(t * 9 + i))} k={1.12} />)}</SackG><ArrowV x={655} y0={0} y1={114 - m - 52} col={GREY} w={30} /><ArrowV x={655} y0={228} y1={114 + m + 52} col={GREY} w={30} />{[0, 1].map(i => <g key={i}><TankI x={756} y={i ? 194 : 32} k={1.35} /></g>)}</Sv></Panel>);
};
// приказ приходит 19-го, но уже поздно
const Order: Wg<WK> = ({c}) => {
  const {f, fps, t, s, o} = useW(c), d = pop(f, fps, T_19 - 0.1), k = cl((t - T_POZ + 0.05) / 0.22);
  return (<div style={{position: 'absolute', top: c.y, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: o}}><div style={{width: 860, height: 330, boxSizing: 'border-box', background: '#E9E0C4', borderRadius: 10, padding: '20px 34px', color: '#1B2233', fontFamily: FONT, transform: `rotate(-1.2deg) scale(${0.7 + 0.3 * s})`, boxShadow: '0 18px 60px rgba(0,0,0,.65)', position: 'relative', backgroundImage: 'repeating-linear-gradient(180deg, transparent 0 54px, rgba(27,34,51,.1) 54px 56px)'}}><div style={{display: 'flex', justifyContent: 'space-between', fontWeight: 900, fontSize: 40, borderBottom: '4px solid #1B2233', paddingBottom: 10}}><span>ПРИКАЗ</span><span style={{color: '#A8342D', opacity: cl(d), transform: `scale(${1.5 - 0.5 * cl(d)})`, transformOrigin: '100% 50%'}}>19 МАЯ</span></div><div style={{fontWeight: 900, fontSize: 60, marginTop: 22, whiteSpace: 'nowrap', lineHeight: 1.12}}>ОСТАНОВИТЬ<br />НАСТУПЛЕНИЕ</div><div style={{height: 10, width: 420, background: 'rgba(27,34,51,.28)', marginTop: 24}} /><RedStamp k={k} text="ПОЗДНО" x={556} y={206} w={600} r={-10} sz={124} /></div></div>);
};
// от горловины остаётся двадцать километров
const Neck20: Wg<WK> = ({c}) => {
  const {t, s, o} = useW(c), u = EO((t - c.from) / (T_OST + 0.2 - c.from)), n = t >= T_OST - 0.05, G = 78 - 34 * u;
  return (<Panel y={c.y} s={s} o={o} label="ОТ ГОРЛОВИНЫ ОСТАЁТСЯ"><div style={big(100, n ? C.accent : 'rgba(255,255,255,.35)')}>{n ? '≈ 20 КМ' : '…'}</div><Sv h={222} mt={6}>{[-1, 1].map(q => <g key={q}>{[0, 1, 2, 3].map(i => <TankI key={i} x={250 + i * 120} y={111 + q * (G + 22) + 1.3 * Math.sin(t * 18 + i)} k={1.45} />)}</g>)}<rect x={0} y={111 - G + 8} width={860} height={2 * G - 16} fill="#A8342D" fillOpacity={0.55} /><path d="M0,111 L860,111" stroke="#F2DDA4" strokeWidth={5} strokeDasharray="26 18" strokeDashoffset={-t * 70} />{[0, 1, 2].map(i => <Cad key={i} x={70 + i * 46} y={107 - 3 * Math.abs(Math.sin(t * 9 + i))} k={0.95} />)}
    <g stroke={C.accent} strokeWidth={8} strokeLinecap="round"><path d={`M790,${111 - G + 10} L790,${111 + G - 10} M768,${111 - G + 10} L812,${111 - G + 10} M768,${111 + G - 10} L812,${111 + G - 10}`} /></g></Sv></Panel>);
};
// танки Клейста встречаются с танками Паулюса
const Meet: Wg<WK> = ({c}) => {
  const {t, s, o} = useW(c), u = IO((t - c.from - 0.2) / (T_RING - c.from - 0.2)), hit = t - T_RING, a = t >= tw('танки Клейста') - 0.05, b = t >= T_RING - 0.05;
  const F = (p: string, x: number, n: string, on: boolean) => <div style={{position: 'absolute', left: x, top: 0, width: 190, textAlign: 'center', opacity: on ? 1 : 0.35}}><Face k={p} col={GREY} z={1.03} w={190} h={190} /><div style={{...big(34, on ? C.accent : '#fff'), marginTop: 8}}>{n}</div></div>;
  return (<Panel y={c.y} s={s} o={o} label="ТАНКИ КЛЕЙСТА И ТАНКИ ПАУЛЮСА"><div style={big(78, hit > -0.05 ? '#FF5A4D' : '#fff')}>{hit > -0.05 ? 'ВСТРЕТИЛИСЬ' : 'НАВСТРЕЧУ'}</div><div style={{position: 'relative', width: 860, height: 238, marginTop: 12}}>{F('kleist', 0, 'КЛЕЙСТ', a)}{F('paulus', 670, 'ПАУЛЮС', b)}<svg width={480} height={238} style={{position: 'absolute', left: 190, top: 0, overflow: 'visible'}}><Road y={142} w={480} h={60} />{[0, 1, 2].map(i => <TankI key={i} x={34 + 136 * u - i * 92} y={112 + 1.4 * Math.sin(t * 19 + i) * (hit > 0 ? 0 : 1)} k={1.45} o={34 + 136 * u - i * 92 < 20 ? 0 : 1} />)}{[0, 1, 2].map(i => <g key={'p' + i} transform={`translate(${446 - 136 * u + i * 92},112) scale(-1,1)`} opacity={446 - 136 * u + i * 92 > 460 ? 0 : 1}><TankI x={0} y={1.4 * Math.sin(t * 17 + i) * (hit > 0 ? 0 : 1)} k={1.45} /></g>)}
    {hit > 0 && hit < 1.2 && [0, 1, 2].map(i => { const v = cl(hit / 1.0 - i * 0.12); return v <= 0 ? null : <circle key={i} cx={240} cy={108} r={20 + 170 * v} fill="none" stroke={i === 1 ? C.accent : '#fff'} strokeWidth={12 * (1 - v) + 0.5} strokeOpacity={1 - v} />; })}{hit > 0 && <path d={star(30)} transform={`translate(240,52) scale(${Easing2(cl(hit / 0.35))})`} fill={C.accent} stroke="#0B0F17" strokeWidth={4} />}</svg></div></Panel>);
};
const Tied: Wg<WK> = ({c}) => {
  const {t, s, o} = useW(c), u = Math.pow(cl((t - c.from) / (T_ZV2 - c.from)), 2), k = t >= T_ZV2 - 0.05;
  return (<Panel y={c.y} s={s} o={o} label="22 МАЯ"><div style={big(82, k ? '#FF5A4D' : C.accent)}>{k ? 'МЕШОК ЗАВЯЗАН' : 'МЕШОК…'}</div><Sv h={238} mt={10}><SackG x={70} y={116} w={620} h={102} m={34 - 27 * u} tie={cl((t - T_ZV2 + 0.05) / 0.3)}>{[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => <Cad key={i} x={92 + (i % 5) * 72} y={(i > 4 ? 40 : -28) + 2 * Math.sin(t * 8 + i)} k={1.14} />)}</SackG></Sv></Panel>);
};
const In200: Wg<WK> = ({c}) => {
  const {t, s, o} = useW(c), u = EO((t - T_200 + 0.5) / 1.1), n = Math.round(200 * u), N = 39;
  return (<Panel y={c.y} s={s} o={o} label="ВНУТРИ КОТЛА"><div style={big(94)}>{n ? `> ${n} 000` : <span style={{color: 'rgba(255,255,255,.35)'}}>…</span>} <span style={{fontSize: 46, color: '#fff'}}>ЧЕЛОВЕК</span></div><Sv h={238} mt={8}><SackG x={40} y={116} w={690} h={106} m={7} tie={1}>{Array.from({length: N}, (_, i) => { const q = i % 13, r = Math.floor(i / 13), k = cl(u * N - i); return <path key={i} d={MAN(0, 0)} transform={`translate(${56 + q * 38},${-84 + r * 56 - 6 * Math.sin(k * Math.PI)}) scale(1.2,1.15)`} fill={(q + r) % 3 ? '#FF8A7A' : '#E9EEF5'} opacity={0.12 + 0.88 * k} />; })}</SackG></Sv></Panel>);
};
// прорыв к Донцу под пулемётами и танками
const Rush: Wg<WK> = ({c}) => {
  const {t, s, o} = useW(c), d = t >= T_SDO - 0.03, pm = t >= T_PUL - 0.03, a = t - T_ONI, Pd = 1.7, u = (a % Pd) / Pd, adv = u < 0.6 ? u / 0.6 : 1 - 0.8 * (u - 0.6) / 0.4;
  return (<Panel y={c.y} s={s} o={o} label={pm ? 'ПРЯМО НА ПУЛЕМЁТЫ И ТАНКИ' : d ? 'К СЕВЕРСКОМУ ДОНЦУ' : 'ОНИ ИДУТ НА ПРОРЫВ'}><div style={big(80, pm ? '#FF5A4D' : d ? '#8CC4FF' : '#fff')}>{pm ? 'ПОД ОГНЁМ' : d ? 'К СВОИМ' : 'СНОВА И СНОВА'}</div><Sv h={222}><path d="M0,190 L720,190" stroke="rgba(255,255,255,.35)" strokeWidth={6} /><path d="M722,168 Q742,196 730,222 L860,222 L860,168 Z" fill="#2F6FC4" /><path d={Array.from({length: 2}, (_, i) => `M${756 + i * 46},${196 + 2 * Math.sin(t * 4 + i)} q12,-9 24,0`).join('')} stroke="#8CC4FF" strokeWidth={4} fill="none" strokeLinecap="round" /><text x={800} y={152} textAnchor="middle" {...tx(27, '#8CC4FF')}>ДОНЕЦ</text>
    <g transform="translate(650,158) scale(-1,1)"><TankI x={0} y={0} k={1.7} /></g><g transform="translate(566,150)"><GerI x={0} y={0} k={1.05} dir={-1} /><path d="M-16,8 l-46,5" stroke="#0B0F17" strokeWidth={9} strokeLinecap="round" /></g>
    {Array.from({length: 7}, (_, i) => { const q = (t * 2.7 + i / 7) % 1, x = 500 - 460 * q, y = 160 + (rnd(i, 31) - 0.5) * 70 * q; return <path key={i} d={`M${x},${y} l34,0`} stroke="#FFE08A" strokeWidth={4.5} strokeLinecap="round" strokeOpacity={(pm ? 1 : 0.6) * (1 - 0.5 * q)} />; })}{Array.from({length: 8}, (_, i) => <Cad key={i} x={20 + i * 44 + 170 * adv} y={150 - 4 * Math.abs(Math.sin(t * 11 + i))} k={1.1} />)}{[0, 1, 2].map(i => <Burst key={i} x={210 + i * 130} y={166} u={(t * 1.4 + i * 0.37) % 1} r={38} />)}</Sv></Panel>);
};
// от мешка остаётся полоса
const Strip: Wg<WK> = ({c}) => {
  const {t, s, o} = useW(c), u = IO((t - T_CH4 - 0.3) / (T_16K - T_CH4 - 0.1)), a = EO((t - T_16K + 0.05) / 0.5), b = EO((t - T_NA3 + 0.05) / 0.4), w = 640 - 140 * u, h = 100 - 57 * u;
  return (<Panel y={c.y} s={s} o={o} label="ЧЕРЕЗ ЧЕТЫРЕ ДНЯ ОТ КОТЛА ОСТАЛОСЬ"><div style={big(100, a > 0 ? C.accent : 'rgba(255,255,255,.35)')}>{a > 0 ? (b > 0 ? '16 × 3 КМ' : '16 КМ') : 'ПОЛОСА'}</div><Sv h={226} mt={6}><path d={sackD(640, 100, 8)} transform="translate(90,106)" fill="none" stroke="rgba(255,255,255,.3)" strokeWidth={4} strokeDasharray="14 12" /><g transform={`translate(${430 - w / 2},${106 - h})`}><rect width={w} height={2 * h} rx={Math.min(h, 90)} fill="#A8342D" stroke="#FF8A4C" strokeWidth={6} />{Array.from({length: 8}, (_, i) => <Cad key={i} x={w / 2 - 196 + i * 56} y={h - 2 + (i % 2 ? 9 : -9) * (1 - u) * 3} k={1.08} />)}</g>
    <g stroke={C.accent} strokeWidth={6} opacity={a}><path d={`M${430 - w / 2},172 L${430 - w / 2 + w * a},172 M${430 - w / 2},158 L${430 - w / 2},186 M${430 + w / 2},158 L${430 + w / 2},186`} /></g><g stroke={C.accent} strokeWidth={6} opacity={b}><path d={`M712,${106 - h} L712,${106 + h} M698,${106 - h} L726,${106 - h} M698,${106 + h} L726,${106 + h}`} /></g>{tag2(430, 218, a, '16 КМ', C.accent, 34)}{tag2(738, 118, b, '3 КМ', C.accent, 34, 'start')}{[0, 1, 2].map(i => <Burst key={i} x={220 + i * 210} y={i % 2 ? 24 : 40} u={(t * 1.5 + i * 0.35) % 1} r={34} />)}</Sv></Panel>);
};
// вырвался примерно один из десяти
const Out22: Wg<WK> = ({c}) => {
  const {t, s, o} = useW(c), u = EO((t - T_22T + 0.7) / 1.1), n = Math.round(22 * u), N = 40;
  return (<Panel y={c.y} s={s} o={o} label="К СВОИМ ВЫРВУТСЯ"><div style={big(100)}>≈ {n} 000</div><Sv h={222} mt={8}>{Array.from({length: N}, (_, i) => { const q = i % 20, r = Math.floor(i / 20), lit = q > 17, k = lit ? cl(u * 3 - r * 0.4) : 0; return <path key={i} d={MAN(0, 0)} transform={`translate(${10 + q * 42.4 + 10 * k},${r * 112 + 4 - 8 * Math.sin(k * Math.PI)}) scale(1.36,2.1)`} fill={lit ? C.accent : '#FF8A7A'} opacity={lit ? 0.25 + 0.75 * k : 0.26} />; })}</Sv></Panel>);
};
// четыре погибших генерала — спокойно, без лишнего движения
const Four: Wg<WK> = ({c}) => {
  const {t, s, o} = useW(c), A: [string, string, string, string, number][] = [['kostenko', 'КОСТЕНКО', 'ГЕНЕРАЛ-', 'ЛЕЙТЕНАНТ', T_G1], ['bobkin', 'БОБКИН', 'АРМЕЙСКАЯ', 'ГРУППА', T_G2], ['gorodnyansky', 'ГОРОДНЯНСКИЙ', '6-я АРМИЯ', '', T_G3], ['podlas', 'ПОДЛАС', '57-я АРМИЯ', '', T_G4]];
  return (<Panel y={c.y} s={s} o={o} label="ГИБНУТ ЧЕТЫРЕ ГЕНЕРАЛА"><div style={{display: 'grid', gridTemplateColumns: '432px 432px', gap: 14, marginTop: 14}}>{A.map(([p, n, r1, r2, at]) => { const k = EO((t - at + 0.1) / 0.5); return <div key={p} style={{height: 172, boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 16, padding: 8, borderRadius: 18, background: 'rgba(255,255,255,.07)', border: `3px solid rgba(255,255,255,${0.12 + 0.4 * k})`}}><div style={{opacity: 0.12 + 0.88 * k, flex: 'none', filter: `brightness(${1 - 0.12 * k})`}}><Face k={p} col="#E9EEF5" z={1.03} w={132} h={150} /></div><div style={{textAlign: 'left', opacity: k, transform: `translateX(${(1 - k) * 18}px)`}}><div style={big(Math.min(42, 252 / (0.8 * n.length)), '#fff')}>{n}</div><div style={{height: 4, width: 90 * k, background: '#FF5A4D', borderRadius: 2, margin: '10px 0'}} /><div style={{...big(26, 'rgba(255,255,255,.75)'), lineHeight: 1.12}}>{r1}{r2 && <><br />{r2}</>}</div></div></div>; })}</div></Panel>);
};
// потери: 270 тысяч, из них 170 — безвозвратно
const Loss: Wg<WK> = ({c}) => {
  const {t, s, o} = useW(c), a = EO((t - T_270 + 0.7) / 1.4), h = t >= T_170 - 0.03, b = EO((t - T_170) / 1.1), n = Math.round(270 * a), N = 27;
  return (<Panel y={c.y} s={s} o={o} label={h ? 'ИЗ НИХ ПОГИБЛИ, ПРОПАЛИ, В ПЛЕНУ' : 'ПОТЕРИ КРАСНОЙ АРМИИ'}><div style={big(100, h ? '#FF5A4D' : C.accent)}>{h ? `${Math.round(170 * Math.max(0.02, b))} 000` : n ? `> ${n} 000` : <span style={{color: 'rgba(255,255,255,.35)'}}>…</span>}</div><Sv h={210} mt={12}>{Array.from({length: N}, (_, i) => { const k = cl(a * N - i), r = i < 17 ? cl(b * 17 - i) : 0, x = 16 + (i % 14) * 60 + (i > 13 ? 30 : 0), y = i > 13 ? 108 : 4; return <path key={i} d={MAN(0, 0)} transform={`translate(${x},${y}) scale(1.8,2.05)`} fill={r > 0.5 ? '#FF5A4D' : '#E9EEF5'} opacity={h ? (i < 17 ? 1 : 0.28) : 0.12 + 0.88 * k} />; })}</Sv><div style={{...big(26, 'rgba(255,255,255,.7)'), marginTop: 4}}>ОДНА ФИГУРА = 10 000 ЧЕЛОВЕК</div></Panel>);
};
// дыра в обороне: через месяц в неё ударят
const Gap: Wg<WK> = ({c}) => {
  const {t, s, o} = useW(c), hole = t >= T_DY2 - 0.05, at = t >= T_CHM - 0.03, u = EO((t - T_DY2 + 0.35) / 0.7), m = Math.max(0, t - T_UDA + 0.7) * 330;
  return (<Panel y={c.y} s={s} o={o} label={at ? 'ЧЕРЕЗ МЕСЯЦ НЕМЦЫ УДАРЯТ' : 'НА ЮГЕ, В ОБОРОНЕ'}><div style={big(at ? 82 : 104, at ? '#fff' : hole ? '#FF5A4D' : 'rgba(255,255,255,.35)')}>{at ? 'ВСЕЙ СИЛОЙ' : hole ? 'ДЫРА' : '…'}</div><Sv h={214} mt={8}>{Array.from({length: 48}, (_, i) => { const r = Math.floor(i / 12), q = i % 12, x = q * 74 - (r % 2 ? 37 : 0), y = r * 50, d = Math.abs(x + 35 - 430) / 200 + Math.abs(y - 100) / 260, out = d < 0.98 ? u : 0, w = x < 0 ? 33 : Math.min(70, 860 - x); return w < 8 ? null : <rect key={i} x={Math.max(0, x) + (x < 430 ? -1 : 1) * out * 40 * rnd(i, 3)} y={y + 190 * out * out} width={w} height={46} rx={5} fill="#A8342D" stroke="#0B0F17" strokeWidth={3} opacity={1 - out} />; })}<path d="M0,206 L860,206" stroke="rgba(255,255,255,.3)" strokeWidth={5} />
    {t > T_UDA - 0.7 && [0, 1, 2, 3, 4, 5].map(i => { const x = -40 + m - i * 116; return x < 6 || x > 860 ? null : <TankI key={i} x={x} y={174 + 1.4 * Math.sin(t * 19 + i)} k={1.6} o={Math.min(cl((x - 6) / 40), cl((860 - x) / 40))} />; })}</Sv></Panel>);
};
const Steps: Wg<WK> = ({c}) => {
  const {f, fps, t, s, o} = useW(c), a = pop(f, fps, T_ROS - 0.1), b = pop(f, fps, tw('августе') - 0.05);
  return (<Panel y={c.y} s={s} o={o} label="НЕМЦЫ ИДУТ ДАЛЬШЕ"><div style={{display: 'flex', gap: 18, justifyContent: 'center', marginTop: 12}}>{[[a, 'ИЮЛЬ', 'РОСТОВ'], [b, 'АВГУСТ', 'ВОЛГА']].map(([k, m, l], j) => <div key={j} style={box(k as number, 420, 296)}><div style={{...big(34, 'rgba(255,255,255,.8)'), marginTop: 12}}>{m as string}</div><svg width={414} height={168} style={{display: 'block', marginTop: 4}}>{j ? <g><path d={`M0,64 L150,50 Q190,90 176,168 L0,168 Z`} fill="#5A4632" stroke="#0B0F17" strokeWidth={3} /><rect x={150} y={96} width={270} height={80} fill="#2F6FC4" /><path d="M150,50 Q190,90 176,168 L0,168 L0,64 Z" fill="#5A4632" />{Array.from({length: 8}, (_, i) => <path key={i} d={`M${206 + (i % 4) * 52 + (i > 3 ? 22 : 0)},${116 + (i > 3 ? 28 : 0) + 2 * Math.sin(t * 3 + i)} q12,-9 24,0`} stroke="#8CC4FF" strokeWidth={4} fill="none" strokeLinecap="round" />)}<TankI x={64 + 4 * Math.sin(t)} y={38} k={1.45} /></g> : <g><City x={34} y={160} u={0} k={0.4} />{[0, 1].map(i => <Burst key={i} x={130 + i * 150} y={96 + i * 20} u={(t * 1.4 + i * 0.5) % 1} r={34} />)}</g>}</svg><div style={big(60, (k as number) > 0.5 ? C.accent : '#fff')}>{l as string}</div></div>)}</div></Panel>);
};
const WGT: Record<WK, Wg<WK>> = {hook: Hook, wedge: Wedge, sack: SackW, force: Force, shears: Shears, cal: Cal, two: Two, km50: Km50, almost: Almost, deep: Deep, mouth: Mouth, breach: Breach, fork: Fork, narrow: Narrow, order: Order, neck20: Neck20, meet: Meet, tied: Tied, in200: In200, rush: Rush, strip: Strip, out22: Out22, four: Four, loss: Loss, gap: Gap, steps: Steps};
export const Callouts: React.FC = () => {
  const {t} = useT();
  return <>{CALLS.map((c, i) => {
    if (t < c.from || t >= c.to) return null;
    switch (c.k) {
      case 'title': return <Title key={i} c={c} />;
      case 'gen': return <Gen key={i} c={c} />;
      default: { const G = WGT[c.k]; return <G key={i} c={c} />; }
    }
  })}</>;
};

// финал без вопроса: в мешке уже Паулюс
export const Finale: React.FC = () => {
  const {t, f, fps} = useT();
  if (t < FIN_T) return null;
  const a = pop(f, fps, FIN2_T), b = pop(f, fps, FIN3_T), c = pop(f, fps, FIN4_T), d = pop(f, fps, T_RST + 0.75), u = IO((t - FIN2_T) / (T_RST - FIN2_T)), tie = cl((t - T_RST) / 0.3), sh = cl((t - T_RST) / 0.9), arr = EO((t - FIN2_T + 0.2) / 1.2);
  const row = (k: number): React.CSSProperties => ({transform: `scale(${0.8 + 0.2 * k})`, opacity: Math.min(1, k), whiteSpace: 'nowrap'});
  return (
    <div style={{position: 'absolute', top: 285, left: 40, right: 40, textAlign: 'center', fontFamily: FONT, fontWeight: 900, textShadow: '0 6px 30px #000, 0 0 4px #000'}}>
      <div style={{...row(a), fontSize: 66, color: '#fff', lineHeight: 1.05}}>ПОД СТАЛИНГРАДОМ</div>
      <div style={{position: 'relative', width: 860, height: 316, margin: '10px auto 0', opacity: cl((t - FIN_T) / 0.35)}}>
        <svg width={860} height={316} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}><SackG x={40} y={160} w={650} h={142} m={80 - 72 * u} tie={tie} grey>{[0, 1, 2].map(i => <GerI key={i} x={400 + i * 52} y={i % 2 ? 26 : -6} k={1.25} o={cl((640 - 400 - i * 52) / 60)} />)}</SackG>
          <ArrowV x={696} y0={6} y1={6 + 32 * arr + 30 * u * (1 - tie)} col={REDA} w={30} /><ArrowV x={696} y0={314} y1={314 - 32 * arr - 30 * u * (1 - tie)} col={REDA} w={30} />{sh > 0 && sh < 1 && [0, 1].map(i => <circle key={i} cx={694} cy={160} r={40 + (200 - i * 60) * sh} fill="none" stroke={i ? C.accent : '#fff'} strokeWidth={13 * (1 - sh) + 0.5} strokeOpacity={1 - sh} />)}</svg>
        <div style={{position: 'absolute', left: 150, top: 48}}><Face k="paulus" col={C.accent} z={1.03} w={200} h={224} /></div>
      </div>
      <div style={{...row(b), fontSize: 66, color: '#fff', lineHeight: 1.0, marginTop: 14}}>В МЕШОК ПОПАДЁТ</div>
      <div style={{...row(c), fontSize: 92, color: C.accent, lineHeight: 1.05}}>САМ ПАУЛЮС</div>
      <div style={{display: 'inline-block', marginTop: 16, background: C.sov, border: '3px solid rgba(255,255,255,.85)', borderRadius: 60, padding: '10px 40px', fontSize: 36, color: '#fff', boxShadow: '0 10px 40px rgba(0,0,0,.6)', textShadow: 'none', ...row(d)}}>ХАРЬКОВ, 12 – 29 МАЯ 1942</div>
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
