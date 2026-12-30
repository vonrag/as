import React from 'react';
import {spring, useCurrentFrame, useVideoConfig, staticFile, Img} from 'remotion';
import {C, FONT, PORTRAITS, PHOTOS, SUBS, W, H} from './theme';
import * as D from './data';
import {dateAt, CALLS, Call, WK, PLATES, FIN_T, FIN2_T, SNOW_TL, RAIN_TL} from './data';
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
  {PORTRAITS[k] ? <Img src={staticFile(`portraits/${k}.jpg`)} style={{width: '100%', height: '100%', objectFit: 'cover', filter: 'grayscale(1)', transform: `scale(${z})`}} /> : <svg width="100%" height="100%" viewBox="0 0 200 240"><path d="M100,44a40,44 0 1,0 0.01,0ZM18,240Q22,158 74,146L126,146Q178,158 182,240Z" fill="#3A4A6E" />{<path d="M56,72Q58,34 100,32Q142,34 144,72L152,78L48,78Z" fill="#2A3753" />}</svg>}</div>);
// портрет + строки вслед за голосом
const Gen: React.FC<{c: Extract<Call, {k: 'gen'}>}> = ({c}) => {
  const {f, fps, t, s, o} = useW(c), z = 1.02 + 0.05 * cl((t - c.from) / (c.to - c.from));
  const fc = true; // нет портрета — в рамке силуэт
  return (<Frame y={c.y} s={s} o={o} h={372}>{fc && <Face k={c.p} col={C.accent} z={z} w={300} h={316} />}<div style={{flex: 1, textAlign: fc ? 'left' : 'center'}}><div style={big(32, 'rgba(255,255,255,.75)')}>{c.rank}</div><div style={big(fc ? Math.min(76, 490 / (0.8 * c.name.length)) : Math.min(104, 800 / (0.8 * c.name.length)), '#fff')}>{c.name}</div>
    <div style={{height: 5, width: 180 * cl((t - c.from) / 0.8), background: C.accent, borderRadius: 3, margin: fc ? '16px 0 14px' : '16px auto 14px'}} />
    {c.lines.map((l, i) => { const k = pop(f, fps, l.at - 0.05); return <div key={i} style={{...big(Math.min(44, 500 / (0.79 * l.t.length)), l.col ?? '#fff'), marginTop: i ? 10 : 0, opacity: cl(k), transform: `translateX(${(1 - cl(k)) * 34}px)`}}>{l.t}</div>; })}</div></Frame>);
};
const CAD = '#C93A30';
// боец: шинель, лицо, пилотка
const Cad: React.FC<{x: number; y: number; k?: number; o?: number; grey?: boolean}> = ({x, y, k = 1, o = 1, grey}) => (<g transform={`translate(${x},${y}) scale(${Math.max(0.01, k)})`} opacity={o}><path d="M-17,34 L-17,8 Q-17,-6 0,-6 Q17,-6 17,8 L17,34 Z" fill={grey ? '#3A4356' : CAD} stroke={grey ? '#6B7588' : '#FFB3A8'} strokeWidth={3} /><circle cy={-17} r={10} fill={grey ? '#6B7588' : '#F0D2B0'} stroke="#0B0F17" strokeWidth={2.4} /><path d="M-12,-20 Q-9,-35 4,-33 Q13,-30 12,-19 Z" fill={grey ? '#4A5261' : '#7D8B4E'} stroke="#0B0F17" strokeWidth={2.4} />{!grey && <circle cx={1} cy={-26} r={2.6} fill="#E2281E" />}</g>);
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

// ── общие фигуры этого ролика ──
const YEL = C.accent, NIGHT = '#0E1830';
// человек в зимней одежде: пальто, ушанка
const Fig: React.FC<{x: number; y: number; k?: number; coat?: string; hat?: string; o?: number; dir?: number; pack?: boolean; beard?: boolean}> = ({x, y, k = 1, coat = '#C93A30', hat = '#7A5A3C', o = 1, dir = 1, pack, beard}) => (<g transform={`translate(${x},${y}) scale(${Math.max(0.01, k) * dir},${Math.max(0.01, k)})`} opacity={o}>{pack && <rect x={-24} y={-2} width={13} height={25} rx={5} fill="#6E7B45" stroke="#0B0F17" strokeWidth={2.4} />}<path d="M-17,36 L-16,6 Q-15,-7 0,-7 Q15,-7 16,6 L17,36 Z" fill={coat} stroke="#0B0F17" strokeWidth={2.8} strokeLinejoin="round" /><circle cy={-18} r={10.5} fill="#F0D2B0" stroke="#0B0F17" strokeWidth={2.4} />{beard && <path d="M-9,-14 Q-8,2 1,3 Q10,1 10,-14 Q0,-9 -9,-14 Z" fill="#D9DEE7" stroke="#0B0F17" strokeWidth={1.8} />}<path d="M-13,-13 L-13,-24 Q-11,-34 0,-34 Q11,-34 13,-24 L13,-13 L8,-14 L8,-22 L-8,-22 L-8,-14 Z" fill={hat} stroke="#0B0F17" strokeWidth={2.4} strokeLinejoin="round" /></g>);
const Fir: React.FC<{x: number; y: number; k?: number; c?: string; snow?: boolean}> = ({x, y, k = 1, c = '#27483F', snow = true}) => (<g transform={`translate(${x},${y}) scale(${k})`} strokeLinejoin="round"><path d="M0,-100 L24,-62 L13,-62 L34,-30 L20,-30 L42,0 L-42,0 L-20,-30 L-34,-30 L-13,-62 L-24,-62 Z" fill={c} stroke="#0B0F17" strokeWidth={3} /><rect x={-5} y={0} width={10} height={10} fill="#3A2A20" />{snow && <path d="M0,-100 L15,-76 L2,-70 L-14,-77 Z M-13,-62 L8,-62 L-8,-46 L-24,-46 Z M-20,-30 L6,-30 L-12,-13 L-32,-14 Z" fill="#E4EDF6" fillOpacity={0.9} />}</g>);
const Izba: React.FC<{x: number; y: number; k?: number; lit?: number; fire?: number; t?: number; i?: number; burnt?: boolean; hi?: boolean}> = ({x, y, k = 1, lit = 0, fire = 0, t = 0, i = 0, burnt, hi}) => (<g transform={`translate(${x},${y}) scale(${k})`} strokeLinejoin="round">{fire > 0.02 && <ellipse cx={0} cy={-34} rx={96} ry={84} fill="#FF7A1A" fillOpacity={(0.2 + 0.05 * Math.sin(t * 9 + i)) * cl(fire)} />}<path d="M-42,0 L-42,-42 L42,-42 L42,0 Z" fill={burnt ? '#231D1A' : '#6E4E36'} stroke={hi ? C.accent : '#0B0F17'} strokeWidth={hi ? 5 : 3.4} />{[-32, -21, -10].map(q => <path key={q} d={`M-42,${q} L42,${q}`} stroke="#0B0F17" strokeOpacity={0.35} strokeWidth={2} />)}<path d="M-52,-40 L0,-80 L52,-40 Z" fill={burnt ? '#2B2523' : '#E4EDF6'} stroke={hi ? C.accent : '#0B0F17'} strokeWidth={hi ? 5 : 3.4} /><rect x={-26} y={-32} width={18} height={18} fill={fire > 0.3 ? '#FF7A1A' : lit > 0 ? '#FFC531' : '#1B2433'} stroke="#0B0F17" strokeWidth={2.4} /><rect x={10} y={-32} width={18} height={18} fill={fire > 0.3 ? '#FF7A1A' : lit > 0 ? '#FFC531' : '#1B2433'} stroke="#0B0F17" strokeWidth={2.4} />{fire > 0.02 && <g><Fire x={-22} y={-60} t={t} i={i} k={1.15 * cl(fire)} /><Fire x={14} y={-66} t={t} i={i + 3} k={1.45 * cl(fire)} /><Fire x={34} y={-36} t={t} i={i + 5} k={0.8 * cl(fire)} /></g>}</g>);
// ночной кадр-окно со снежной землёй
const Scene: React.FC<{h: number; id: string; children: React.ReactNode; sky?: string; ground?: number; gy?: string; mt?: number}> = ({h, id, children, sky = NIGHT, ground = 44, gy = '#B9C8DA', mt = 10}) => (<svg width={860} height={h} style={{display: 'block', margin: `${mt}px auto 0`}}><defs><clipPath id={id}><rect width={860} height={h} rx={18} /></clipPath></defs><g clipPath={`url(#${id})`}><rect width={860} height={h} fill={sky} />{Array.from({length: 26}, (_, i) => <circle key={i} cx={rnd(i, 41) * 860} cy={rnd(i, 42) * (h - ground - 40)} r={1.2 + 1.6 * rnd(i, 43)} fill="#fff" fillOpacity={0.55} />)}<path d={`M0,${h - ground} Q180,${h - ground - 14} 400,${h - ground} T860,${h - ground - 4} L860,${h} L0,${h} Z`} fill={gy} />{children}</g><rect x={1.5} y={1.5} width={857} height={h - 3} rx={18} fill="none" stroke="rgba(255,255,255,.16)" strokeWidth={3} /></svg>);
const Sheet: React.FC<{y: number; s: number; o: number; h: number; w?: number; r?: number; c?: string; children: React.ReactNode}> = ({y, s, o, h, w = 860, r = -1.2, c = '#E9E0C4', children}) => (<div style={{position: 'absolute', top: y, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: o}}><div style={{width: w, height: h, boxSizing: 'border-box', background: c, borderRadius: 10, padding: '18px 34px', color: '#1B2233', fontFamily: FONT, transform: `rotate(${r}deg) scale(${0.7 + 0.3 * s})`, boxShadow: '0 18px 60px rgba(0,0,0,.65)', position: 'relative'}}>{children}</div></div>);
const ink = (sz: number, col = '#1B2233', w = 900): React.CSSProperties => ({fontFamily: FONT, fontWeight: w, fontSize: sz, color: col, lineHeight: 1.1, whiteSpace: 'nowrap'});
const Rad: React.FC<{x: number; y: number; t: number; dir: number; col?: string}> = ({x, y, t, dir, col = C.accent}) => <g fill="none" stroke={col} strokeWidth={9} strokeLinecap="round">{[0, 1, 2].map(i => { const u = (t * 1.1 - i * 0.2 + 10) % 1; return <path key={i} d={`M${x + dir * (18 + i * 26)},${y - 20 - i * 20} Q${x + dir * (38 + i * 38)},${y} ${x + dir * (18 + i * 26)},${y + 20 + i * 20}`} strokeOpacity={0.25 + 0.75 * Math.pow(1 - u, 1.4)} />; })}</g>;

// танк сбоку: серый — немецкий, тёмный с красной звездой — наш
const Tk: React.FC<{x: number; y: number; k?: number; own?: boolean; dead?: boolean; o?: number; dir?: number}> = ({x, y, k = 1, own, dead, o = 1, dir = 1}) => { const a = dead ? '#2A2F3A' : own ? '#4C5A34' : '#8C96A8', b = dead ? '#3A4356' : own ? '#66753F' : '#C9CED8'; return (<g transform={`translate(${x},${y}) scale(${k * dir},${k})`} opacity={o} strokeLinejoin="round"><path d="M-44,0 Q-50,-14 -36,-16 L36,-16 Q50,-14 44,0 Q42,14 30,15 L-30,15 Q-42,14 -44,0 Z" fill="#1A1E26" stroke={b} strokeWidth={3} />{[-28, -10, 9, 28].map(q => <circle key={q} cx={q} cy={1} r={8} fill={a} stroke="#0B0F17" strokeWidth={2.4} />)}<path d="M-40,-16 L-32,-28 L34,-28 L42,-16 Z" fill={a} stroke="#0B0F17" strokeWidth={3} /><path d="M14,-38 L64,-40" stroke="#0B0F17" strokeWidth={9} strokeLinecap="round" /><path d="M14,-38 L64,-40" stroke={b} strokeWidth={5} strokeLinecap="round" /><path d="M-20,-28 L-15,-48 L14,-48 L22,-28 Z" fill={b} stroke="#0B0F17" strokeWidth={3} />{own && !dead && <path d={star(8)} transform="translate(0,-37)" fill="#E2382C" />}</g>); };
// противотанковая пушка сбоку
const GunI: React.FC<{x: number; y: number; k?: number; dir?: number; fire?: number}> = ({x, y, k = 1, dir = 1, fire = 0}) => (<g transform={`translate(${x},${y}) scale(${k * dir},${k})`} strokeLinejoin="round"><path d="M-6,-24 L-70,24" stroke="#0B0F17" strokeWidth={12} strokeLinecap="round" /><path d="M-6,-24 L-70,24" stroke="#6E7B45" strokeWidth={7} strokeLinecap="round" /><g transform={`translate(${-10 * fire},0)`}><path d="M-10,-34 L86,-46" stroke="#0B0F17" strokeWidth={15} strokeLinecap="round" /><path d="M-10,-34 L86,-46" stroke="#8C9A5A" strokeWidth={9} strokeLinecap="round" /></g><path d="M10,-72 L22,-74 L32,-12 L14,-8 Z" fill="#6E7B45" stroke="#0B0F17" strokeWidth={4} /><circle cx={4} cy={2} r={25} fill="#1A1E26" stroke="#C9CED8" strokeWidth={6} />{[0, 45, 90, 135].map(a => <path key={a} d="M0,-22 L0,22" transform={`translate(4,2) rotate(${a})`} stroke="#C9CED8" strokeWidth={3} />)}{fire > 0 && <g><circle cx={104} cy={-48} r={26 * fire} fill="#FF7A1A" /><circle cx={104} cy={-48} r={14 * fire} fill="#FFF4C2" /></g>}</g>);
const MineI: React.FC<{x: number; y: number; k?: number}> = ({x, y, k = 1}) => (<g transform={`translate(${x},${y}) scale(${Math.max(0.01, k)})`}><ellipse cx={0} cy={5} rx={34} ry={13} fill="#0B0F17" /><path d="M-32,2 L-32,-8 Q0,-22 32,-8 L32,2 Q0,16 -32,2 Z" fill="#6E7B45" stroke="#0B0F17" strokeWidth={4} /><ellipse cx={0} cy={-13} rx={12} ry={5} fill="#FF5A4D" stroke="#0B0F17" strokeWidth={3} /></g>);
// дневной кадр-окно: небо, лес на горизонте, земля
const Field: React.FC<{h: number; id: string; children: React.ReactNode; ground?: number; snow?: boolean; sky?: string; gy?: string}> = ({h, id, children, ground = 80, snow, sky, gy}) => (<svg width={860} height={h} style={{display: 'block', margin: '10px auto 0'}}><defs><clipPath id={id}><rect width={860} height={h} rx={18} /></clipPath></defs><g clipPath={`url(#${id})`}><rect width={860} height={h} fill={sky ?? (snow ? '#5F7188' : '#4E5F73')} /><path d={'M0,' + (h - ground) + Array.from({length: 44}, (_, i) => `L${i * 20 + 4},${(h - ground - 14 - 26 * rnd(i, 61)).toFixed(0)}L${i * 20 + 16},${(h - ground - 6 - 10 * rnd(i, 62)).toFixed(0)}`).join('') + `L860,${h - ground}Z`} fill={snow ? '#2B4038' : '#26382F'} /><rect y={h - ground} width={860} height={ground} fill={gy ?? (snow ? '#C3D0DE' : '#5A5236')} />{children}</g><rect x={1.5} y={1.5} width={857} height={h - 3} rx={18} fill="none" stroke="rgba(255,255,255,.16)" strokeWidth={3} /></svg>);
const num = (sz = 92): React.CSSProperties => ({...big(sz), height: 104, lineHeight: '104px'});
const Sm: React.FC<{sz?: number; col?: string; children: React.ReactNode}> = ({sz = 50, col = '#fff', children}) => <span style={{fontSize: sz, color: col}}>{children}</span>;
const LP = {letterSpacing: 0, whiteSpace: 'nowrap' as const};

// хук: одни и те же двенадцать бойцов на 41 километре и на 12
const Hook: Wg<WK> = ({c}) => {
  const {t, f, fps, s, o} = useW(c), u = 0.2 + 0.8 * IO((t + 0.15) / (D.T_41 + 0.3)), p = pop(f, fps, D.T_41 - 0.05), a = pop(f, fps, D.T_KOG - 0.05), v = EO((t - D.T_NEB + 0.1) / 0.6), k12 = pop(f, fps, D.T_12 - 0.3), N = 12;
  const men = (w: number, y: number, on: number, col: string) => Array.from({length: N}, (_, i) => { const x = 14 + (w - 28) * (i + 0.5) / N, q = cl(on * (N + 2) - i); return <path key={i} d={MAN(-11, 0)} transform={`translate(${x},${y}) scale(${w < 400 ? 0.92 : 1.25})`} fill={col} opacity={q} />; });
  return (<Panel y={c.y} s={Math.max(0.97, s)} o={o} label="ФРОНТ ОДНОЙ ДИВИЗИИ"><svg width={860} height={330} style={{display: 'block', overflow: 'visible', marginTop: 8}}>
    <g transform={`translate(0,96) scale(${1 + 0.1 * (p > 0 ? Math.max(0, 1 - Math.abs(t - D.T_41 - 0.25) / 0.45) : 0)})`}><text x={0} y={0} {...tx(116, C.accent)}>{Math.round(41 * u)} КМ</text></g><text x={860} y={-2 + 90} textAnchor="end" {...tx(34, '#fff')} opacity={0.9}>НА ДЕЛЕ</text>
    <rect x={0} y={172} width={860} height={18} rx={9} fill="rgba(255,255,255,.1)" /><rect x={0} y={172} width={860 * u} height={18} rx={9} fill="#FF5A4D" />{men(Math.max(260, 860 * u), 116, 9, '#FF8A7A')}{u >= 0.99 && Array.from({length: N}, (_, i) => { const q = (t * 1.1 + rnd(i, 81)) % 1, x = 14 + 832 * (i + 0.5) / N; return q < 0.14 ? <g key={i}><circle cx={x + 20} cy={128} r={10 * (1 - q / 0.14) + 3} fill="#FFE9A8" /><path d={`M${x + 28},128 L${x + 28 + 150 * q},128`} stroke="#FFC531" strokeWidth={3} strokeLinecap="round" /></g> : null; })}
    <g opacity={0.34 + 0.66 * cl(a)}><rect x={0} y={302} width={860} height={18} rx={9} fill="rgba(255,255,255,.1)" /><rect x={0} y={302} width={252 * (a > 0 ? Math.max(0.02, v) : 0)} height={18} rx={9} fill="#7FE08A" />{men(252, 252, v, '#BFF2C6')}<g transform={`translate(290,298) scale(${0.8 + 0.2 * cl(k12)})`} opacity={cl(k12)}><text {...tx(92, '#7FE08A')}>12 КМ</text></g>{a <= 0 && <text x={0} y={284} {...tx(60, 'rgba(255,255,255,.75)')}>? КМ</text>}<text x={860} y={292} textAnchor="end" {...tx(34, '#fff')} opacity={0.9}>ПО УСТАВУ</text></g>
  </svg></Panel>);
};
// дорога на Москву: шлагбаум поднимается
const RoadW: Wg<WK> = ({c}) => {
  const {t, s, o} = useW(c), op = t >= D.T_POC - 0.05, k = EO((t - D.T_POC) / 0.7), d = t >= D.T_DOR - 0.05, ad = (t - c.from) * 34;
  return (<Panel y={c.y} s={s} o={o} label={d ? 'ДОРОГА НА МОСКВУ' : 'СОРОК ПЕРВЫЙ ГОД'}><div style={num(op ? 88 : 92)}>{op ? <Sm sz={84} col="#FF5A4D">ПОЧТИ ОТКРЫТА</Sm> : d ? <>108 <Sm>КИЛОМЕТРОВ</Sm></> : <Sm sz={96}>ОКТЯБРЬ</Sm>}</div><Field h={236} id="cRo" ground={92}>
    <path d="M0,176 L860,176 L860,222 L0,222 Z" fill="#3E4656" /><path d="M0,199 L860,199" stroke="#E9EEF5" strokeWidth={5} strokeDasharray="34 24" strokeOpacity={0.8} />
    <g transform="translate(772,176)" strokeLinejoin="round"><path d="M-58,0 L-58,-44 L-44,-44 L-44,-56 L-30,-56 L-30,-44 L30,-44 L30,-56 L44,-56 L44,-44 L58,-44 L58,0 Z" fill="#A8342D" stroke="#0B0F17" strokeWidth={4} /><path d="M-19,0 L-19,-92 L19,-92 L19,0 Z" fill="#C93A30" stroke="#0B0F17" strokeWidth={4} /><path d="M-17,-92 L0,-140 L17,-92 Z" fill="#3F6B4A" stroke="#0B0F17" strokeWidth={4} /><circle cy={-68} r={12} fill="#E9E0C4" stroke="#0B0F17" strokeWidth={3} /><path d="M0,-68 L0,-76 M0,-68 L6,-66" stroke="#0B0F17" strokeWidth={2.6} /><path d={star(15)} transform="translate(0,-150)" fill={C.accent} stroke="#0B0F17" strokeWidth={2.6} /></g>
    <g transform="translate(430,170)"><rect x={-13} y={-58} width={26} height={66} rx={4} fill="#C9CED8" stroke="#0B0F17" strokeWidth={4} /><g transform={`translate(0,-46) rotate(${-68 * k})`}><rect x={-22} y={-9} width={196} height={18} rx={6} fill="#F2F4F8" stroke="#0B0F17" strokeWidth={4} />{[20, 72, 124].map(q => <rect key={q} x={q} y={-7} width={26} height={14} fill="#E2382C" />)}</g><circle cy={-46} r={9} fill="#0B0F17" /></g><g transform="translate(430,92)"><rect x={-142} y={-32} width={284} height={44} rx={8} fill="#1F4F9A" stroke="#fff" strokeWidth={3.5} /><text y={2} textAnchor="middle" {...tx(29)}>ВОЛОКОЛАМСК</text></g>
    {[0, 1, 2, 3].map(i => <Tk key={i} x={-150 + ad - i * 128 + 150 * k + (i === 0 ? 130 : 130)} y={204} k={0.98} />)}</Field></Panel>);
};
// одиннадцать тысяч человек из Алма-Аты: эшелон идёт к Москве
const Div: Wg<WK> = ({c}) => {
  const {t, s, o} = useW(c), u = EO((t - c.from - 0.05) / 1.1), n = Math.round(110 * u) * 100, b = t >= D.T_SOB - 0.05, m = cl((t - D.T_SOB + 0.2) / (c.to - D.T_SOB + 0.4)), tr = 900 - 1150 * m;
  return (<Panel y={c.y} s={s} o={o} label={b ? 'СОБРАНА ЛЕТОМ В АЛМА-АТЕ' : 'ДИВИЗИЯ ПАНФИЛОВА'}><div style={num()}>{ru(n)} <Sm>ЧЕЛОВЕК</Sm></div>{!b ? <Sv h={236} mt={10}>{Array.from({length: 110}, (_, i) => { const r = Math.floor(i / 22), q = i % 22, k = cl(u * 118 - i); return <path key={i} d={MAN(0, 0)} transform={`translate(${6 + q * 39},${4 + r * 47}) scale(0.98)`} fill="#FF6A5A" stroke="#5A1512" strokeWidth={1.4} opacity={k} />; })}</Sv> : <Field h={236} id="cDi" ground={74} sky="#7FA6CF" gy="#8A7A46">
    <path d="M0,170 L70,86 L122,128 L210,40 L292,132 L360,74 L440,150 L540,58 L640,140 L716,88 L800,140 L860,104 L860,180 L0,180 Z" fill="#5C7896" stroke="#0B0F17" strokeWidth={3} /><path d="M210,40 L240,74 L222,82 L204,70 L184,72 Z M540,58 L572,90 L548,98 L526,84 L512,88 Z M360,74 L382,98 L362,102 L342,94 Z M70,86 L88,104 L66,110 L52,106 Z M716,88 L740,108 L716,114 L694,106 Z" fill="#F2F6FA" /><path d="M0,210 L860,210" stroke="#2A2F3A" strokeWidth={6} />{Array.from({length: 30}, (_, i) => <path key={i} d={`M${i * 30 + 6},214 L${i * 30 + 6},224`} stroke="#3A2A20" strokeWidth={9} />)}
    <g transform={`translate(${tr},206)`} strokeLinejoin="round">{[0, 1, 2, 3].map(i => <circle key={i} cx={38 + i * 34 + 8 * Math.sin(t * 5 + i)} cy={-92 - i * 9} r={13 + i * 5} fill="#E9EEF5" fillOpacity={0.55 - 0.11 * i} />)}<path d="M4,-12 L4,-46 L78,-46 L78,-70 L124,-70 L124,-12 Z" fill="#1A1E26" stroke="#E9EEF5" strokeWidth={3} /><rect x={24} y={-72} width={16} height={28} fill="#1A1E26" stroke="#E9EEF5" strokeWidth={3} /><path d={star(12)} transform="translate(4,-29)" fill="#E2382C" /><rect x={90} y={-62} width={22} height={18} fill="#FFC531" />{[22, 48, 74, 104].map(q => <circle key={q} cx={q} cy={-8} r={11} fill="#3A4356" stroke="#E9EEF5" strokeWidth={3} />)}
      {Array.from({length: 7}, (_, w) => <g key={w} transform={`translate(${138 + w * 150},0)`}><rect x={0} y={-58} width={138} height={48} rx={4} fill="#8A3A2C" stroke="#0B0F17" strokeWidth={3.4} /><rect x={42} y={-52} width={54} height={42} fill="#2A1712" />{[0, 1].map(m2 => <g key={m2}><circle cx={57 + m2 * 24} cy={-38} r={7.4} fill="#F0D2B0" /><path d={`M${49 + m2 * 24},-41 Q${57 + m2 * 24},-53 ${65 + m2 * 24},-41 Z`} fill="#7D8B4E" /><rect x={48 + m2 * 24} y={-30} width={18} height={20} rx={5} fill="#7A6A44" /></g>)}{[26, 112].map(q => <circle key={q} cx={q} cy={-7} r={9} fill="#3A4356" stroke="#0B0F17" strokeWidth={3} />)}</g>)}</g></Field>}</Panel>);
};
// сплошной обороны не выходит: между узлами — бреши
const Gaps: Wg<WK> = ({c}) => {
  const {t, f, fps, s, o} = useW(c), no = t >= D.T_NEV - 0.05, u = EO((t - c.from - 0.1) / 1.0), G = [54, 300, 560, 806], bl = 0.55 + 0.45 * Math.sin(t * 9);
  return (<Panel y={c.y} s={s} o={o} label="СПЛОШНАЯ ОБОРОНА"><div style={num(84)}>{no ? <Sm sz={90} col="#FF5A4D">НЕ ВЫХОДИТ</Sm> : <Sm sz={90}>41 КИЛОМЕТР</Sm>}</div><Sv h={204} mt={8}><path d={`M0,140 L${860 * u},140`} stroke="#0B0F17" strokeWidth={30} strokeLinecap="round" /><path d={`M0,140 L${860 * u},140`} stroke={no ? '#4A2A26' : '#FF6A5A'} strokeWidth={18} strokeLinecap="round" />
    {G.map((x, i) => <g key={i} opacity={cl(u * 5 - i)}><path d={`M${x - 52},140 L${x + 52},140`} stroke="#FF6A5A" strokeWidth={20} strokeLinecap="round" /><path d={`M${x - 52},140 L${x + 52},140`} stroke="#5A1512" strokeWidth={20} strokeDasharray="4 13" />{[-34, 0, 34].map(q => <path key={q} d={MAN(-11, 0)} transform={`translate(${x + q},78) scale(1.15)`} fill="#FF8A7A" />)}</g>)}
    {no && [177, 430, 683].map((x, i) => { const k = pop(f, fps, D.T_NEV + i * 0.13); return <g key={i} transform={`translate(${x},116) scale(${cl(k) * (0.9 + 0.1 * k)})`}><path d="M-60,24 L60,24" stroke="#FFC531" strokeWidth={8} strokeDasharray="14 10" strokeOpacity={bl} /><ArrowH x0={0} x1={0} y={0} col="#C3CAD6" /><path d="M0,-92 L0,-12 M-22,-36 L0,-8 L22,-36" stroke="#05080F" strokeWidth={24} strokeLinecap="round" strokeLinejoin="round" fill="none" /><path d="M0,-92 L0,-12 M-22,-36 L0,-8 L22,-36" stroke="#C3CAD6" strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" fill="none" /><text y={82} textAnchor="middle" {...tx(30, C.accent)}>БРЕШЬ</text></g>; })}</Sv></Panel>);
};
// сапёры ставят мины на пути танков
const MinesW: Wg<WK> = ({c}) => {
  const {t, f, fps, s, o} = useW(c), P = [330, 420, 510, 600, 690], u = cl((t - c.from - 0.2) / 1.7), X = 300 + 430 * u, tk = (t - c.from) * 26;
  return (<Panel y={c.y} s={s} o={o} label="САПЁРЫ СТАВЯТ"><div style={num()}>МИНЫ <Sm sz={48}>НА ПУТИ ТАНКОВ</Sm></div><Field h={236} id="cMi" ground={104}><path d="M0,166 L860,166 L860,222 L0,222 Z" fill="#6E6340" /><path d="M0,180 L860,180 M0,208 L860,208" stroke="#4A4228" strokeWidth={9} strokeDasharray="22 8" />
    {[0, 1].map(i => <Tk key={i} x={70 + tk - i * 132} y={196} k={1.05} />)}{P.map((x, i) => { const at = c.from + 0.2 + 1.7 * (x - 300) / 430; return t < at ? null : <MineI key={i} x={x} y={196 + (i % 2 ? 9 : -5)} k={0.86 * cl(pop(f, fps, at))} />; })}
    <g transform={`translate(${X + 40},${166 - 3 * Math.abs(Math.sin(t * 8))})`}><Fig x={0} y={0} k={1.5} coat="#7A6A44" hat="#7D8B4E" pack /><path d="M8,18 L-22,34" stroke="#0B0F17" strokeWidth={6} strokeLinecap="round" /></g></Field></Panel>);
};
const tankGrid = (n: number, cols: number, k: number, dx: number, dy: number, t: number, t0: number, dt: number, x0 = 0, y0 = 0) => Array.from({length: n}, (_, i) => { const q = i % cols, r = Math.floor(i / cols), a = cl((t - t0 - i * dt) / 0.16); return a <= 0 ? null : <Tk key={i} x={x0 + q * dx - (1 - a) * 26} y={y0 + r * dy} k={k} o={a} />; });
// Болычево: больше шестидесяти танков
const Sixty: Wg<WK> = ({c}) => {
  const {t, s, o} = useW(c), on = t >= D.T_IDE - 0.1, n = Math.min(60, Math.round(60 * EO((t - D.T_IDE + 0.05) / 1.3)));
  return (<Panel y={c.y} s={s} o={o} label="СОВХОЗ БОЛЫЧЕВО"><div style={num()}>{on ? <>{(n >= 60 ? '> ' : '') + n} <Sm>ТАНКОВ</Sm></> : <Sm sz={96}>16 ОКТЯБРЯ</Sm>}</div><Sv h={236} mt={10}>{tankGrid(64, 13, 0.56, 66.5, 49, t, c.from + 0.35, 0.03, 26, 36)}</Sv></Panel>);
};
// шесть подожгли, три подорвались
const Nine: Wg<WK> = ({c}) => {
  const {t, s, o} = useW(c), b = t >= D.T_3 - 0.05, fr = Math.max(0, 1 - ((t - D.T_6) % 0.55) / 0.16) * (t < D.T_3 ? 1 : 0);
  const cellB = (on: boolean): React.CSSProperties => ({width: 422, height: 238, borderRadius: 18, boxSizing: 'border-box', background: 'rgba(255,255,255,.06)', border: `3px solid ${on ? C.accent : 'rgba(255,255,255,.14)'}`, opacity: on ? 1 : 0.35, overflow: 'hidden'});
  return (<Panel y={c.y} s={s} o={o} label="ПОДБИТЫЕ ТАНКИ"><div style={num()}>6 <Sm sz={44} col={b ? 'rgba(255,255,255,.6)' : '#fff'}>СОЖГЛИ</Sm><span style={{opacity: b ? 1 : 0.15}}>{'  '}+ 3 <Sm sz={44}>НА МИНАХ</Sm></span></div><div style={{display: 'flex', gap: 16, marginTop: 8}}>
    <div style={cellB(true)}><svg width={416} height={232}><rect width={416} height={232} fill="#4E5F73" /><rect y={112} width={416} height={120} fill="#6B6242" /><GunI x={82} y={176} k={1.0} fire={fr} />{Array.from({length: 6}, (_, i) => { const a = t - D.T_6 - 0.1 - i * 0.27, x = 218 + (i % 3) * 72, y = i < 3 ? 104 : 190; return <g key={i}><Tk x={x} y={y} k={0.62} dir={-1} dead={a > 0} />{a > 0 && <Fire x={x} y={y - 14} t={t} i={i} k={0.95 * cl(a / 0.3)} />}{a > 0 && a < 0.6 && <Burst x={x} y={y - 8} u={a / 0.6} r={38} />}</g>; })}</svg></div>
    <div style={cellB(b)}><svg width={416} height={232}><rect width={416} height={232} fill="#4E5F73" /><rect y={164} width={416} height={68} fill="#7A6E48" />{[0, 1, 2].map(i => { const x = 76 + i * 132, a = t - D.T_POD + 0.25 - i * 0.42; return <g key={i}>{a < 0 && <MineI x={x} y={198} k={0.8} />}<g transform={`translate(0,${a > 0 && a < 0.35 ? -24 * Math.sin(a / 0.35 * Math.PI) : 0}) rotate(${a > 0 ? -9 : 0},${x},176)`}><Tk x={x} y={176} k={0.98} dir={-1} dead={a > 0} o={b ? 1 : 0.8} /></g>{a > 0 && a < 0.75 && <Burst x={x} y={184} u={a / 0.75} r={64} />}{a > 0.3 && [0, 1, 2].map(q => { const u = (t * 0.55 + q / 3 + i * 0.2) % 1; return <circle key={q} cx={x + 8 + 20 * u} cy={150 - 92 * u} r={11 + 18 * u} fill="#1A1E26" fillOpacity={0.8 * (1 - u)} />; })}{a > 0.25 && <Fire x={x + 4} y={150} t={t} i={i + 4} k={0.7 * cl((a - 0.25) / 0.3)} />}</g>; })}</svg></div></div></Panel>);
};
// неделя боёв: отход шаг за шагом, лицом к врагу
const Week: Wg<WK> = ({c}) => {
  const {t, s, o} = useW(c), nb = t >= D.T_NOB - 0.05, nd = t >= D.T_NED - 0.05, u = cl((t - D.T_NED) / (D.T_15 + 1.6 - D.T_NED)), km = Math.round(15 * u), X = 640 * (nd ? u : 0) * 0.86;
  return (<Panel y={c.y} s={s} o={o} label={nd ? 'СЕМЬ ДНЕЙ БОЁВ' : 'ДИВИЗИЯ ОТХОДИТ,'}><div style={num(88)}>{nd ? <><Sm sz={56}>НЕ БОЛЬШЕ </Sm>{km} <Sm sz={56}>КМ</Sm></> : <Sm sz={92} col={nb ? C.accent : 'rgba(255,255,255,.25)'}>НО НЕ БЕЖИТ</Sm>}</div><Sv h={222} mt={8}>
    <path d="M10,196 L850,196" stroke="#4A5468" strokeWidth={12} strokeLinecap="round" /><path d={`M10,196 L${10 + X},196`} stroke="#8C96A8" strokeWidth={12} strokeLinecap="round" />
    {Array.from({length: 7}, (_, i) => { const k = cl(u * 7 - i + 0.15), x = 30 + i * 116; return <g key={i} opacity={nd ? 0.35 + 0.65 * k : 0.2}><rect x={x} y={4} width={104} height={48} rx={10} fill={k > 0.5 ? C.accent : 'rgba(255,255,255,.1)'} stroke="rgba(255,255,255,.3)" strokeWidth={2} /><text x={x + 52} y={39} textAnchor="middle" {...tx(36, k > 0.5 ? '#0B1220' : '#fff')}>{i + 1}</text></g>; })}
    {[0, 1].map(i => <Tk key={i} x={-10 + X * 0.94 + 60 - i * 108} y={176} k={0.86} o={X * 0.94 + 60 - i * 108 > 40 ? 1 : 0.55} />)}{[0, 1, 2, 3].map(i => <Fig key={i} x={198 + X + i * 42} y={152 - 3 * Math.abs(Math.sin(t * 6 + i * 1.3))} k={1.18} dir={-1} coat="#C93A30" hat="#7D8B4E" />)}{(t * 2.2) % 1 < 0.25 && <circle cx={176 + X} cy={150} r={11} fill="#FFE9A8" />}</Sv></Panel>);
};
// до ста двадцати пяти танков сразу
const Big125: Wg<WK> = ({c}) => {
  const {t, s, o} = useW(c), on = t >= D.T_VBO - 0.05, n = Math.min(125, Math.round(125 * EO((t - D.T_VBO) / 1.9))), sh = 5 * Math.sin(t * 26) * (on && t < c.to - 0.4 ? 0.5 : 0);
  return (<Panel y={c.y} s={s} o={o} label="В БОЙ ИДУТ СРАЗУ"><div style={num(on ? 98 : 92)}>{on ? <><Sm sz={60}>ДО </Sm>{n} <Sm sz={60}>ТАНКОВ</Sm></> : <Sm sz={92}>25 ОКТЯБРЯ</Sm>}</div><Sv h={240} mt={8}><g transform={`translate(${sh * 0.3},0)`}>{tankGrid(125, 21, 0.36, 41.2, 39, t, c.from + 0.3, 0.019, 16, 26)}</g></Sv></Panel>);
};
// город сереет и отмечен как потерянный
const Lost: Wg<WK> = ({c}) => {
  const {t, s, o} = useW(c), u = 1 - cl((t - D.T_VO2 + 0.2) / 0.9), k = cl((t - D.T_POT + 0.02) / 0.2);
  return (<Panel y={c.y} s={s} o={o} label="ЧЕРЕЗ ДВА ДНЯ"><div style={num(88)}><Sm sz={88} col={k > 0 ? 'rgba(255,255,255,.55)' : '#fff'}>ВОЛОКОЛАМСК</Sm></div><div style={{position: 'relative'}}><Sv h={240} mt={8}><rect y={196} width={860} height={16} rx={8} fill="#4A5468" /><City y={196} u={u} />{[0, 1, 2].map(i => <Tk key={i} x={-120 + i * 118 + 330 * cl((t - c.from) / 2.2)} y={206} k={0.92} />)}</Sv><RedStamp k={k} text="ПОТЕРЯН" x={452} y={128} w={600} r={-7} sz={104} /></div></Panel>);
};
// новая линия всего в пяти километрах
const Five: Wg<WK> = ({c}) => {
  const {t, f, fps, s, o} = useW(c), u = EO((t - D.T_5K + 0.35) / 0.8), n = Math.max(1, Math.round(5 * u)), k = pop(f, fps, c.from + 0.35);
  return (<Panel y={c.y} s={s} o={o} label="НОВАЯ ЛИНИЯ"><div style={num(100)}>{u > 0 ? <>{n} КМ <Sm sz={56}>ЗА ГОРОДОМ</Sm></> : <Sm sz={84}>СНОВА ОБОРОНА</Sm>}</div><Sv h={226} mt={8}><rect y={186} width={860} height={16} rx={8} fill="#4A5468" /><City y={186} u={0} k={0.47} x={0} />
    {u > 0 && <g><path d={`M410,96 L${410 + 200 * u},96`} stroke={C.accent} strokeWidth={8} /><path d="M410,76 L410,116" stroke={C.accent} strokeWidth={8} /><path d={`M${410 + 200 * u},76 L${410 + 200 * u},116`} stroke={C.accent} strokeWidth={8} /><text x={510} y={68} textAnchor="middle" {...tx(46, C.accent)} opacity={cl(u * 2 - 0.6)}>5 КМ</text></g>}
    <g opacity={cl(k)} transform={`translate(${(1 - cl(k)) * 60},0)`}><path d="M632,186 Q650,158 668,186 T704,186 T740,186 T776,186 T812,186 T848,186" fill="#8A6A44" stroke="#0B0F17" strokeWidth={4} />{[0, 1, 2, 3, 4].map(i => <Fig key={i} x={656 + i * 42} y={144 - (i % 2) * 5} k={1.22} dir={-1} coat="#C93A30" hat="#7D8B4E" />)}</g></Sv></Panel>);
};
const KEEP25 = new Set(Array.from({length: 25}, (_, i) => (i * 37 + 11) % 140));
const comp = (t: number, on: (i: number) => number, off: (i: number) => number, col = '#FF6A5A') => Array.from({length: 140}, (_, i) => { const r = Math.floor(i / 28), q = i % 28, a = cl(on(i)), d = cl(off(i)); return a <= 0 ? null : <path key={i} d={MAN(0, 0)} transform={`translate(${5 + q * 30.6},${3 + r * 47 + 5 * d}) scale(0.98)`} fill={d > 0.5 ? '#5A6476' : KEEP25.has(i) && off(i) > -9 ? C.accent : col} opacity={a * (1 - 0.72 * d)} />; });
// четвёртая рота
const CompanyW: Wg<WK> = ({c}) => {
  const {t, s, o} = useW(c), r4 = t >= D.T_4R - 0.05, m = t >= D.T_140 - 0.05, n = Math.round(140 * EO((t - D.T_140) / 0.9));
  return (<Panel y={c.y} s={s} o={o} label={r4 ? 'РАЗЪЕЗД ДУБОСЕКОВО' : 'ПУТЬ НА МОСКВУ'}><div style={num()}>{m ? <><Sm sz={56}>ДО </Sm>{n} <Sm>ЧЕЛОВЕК</Sm></> : r4 ? <Sm sz={96}>4-я РОТА</Sm> : <Sm sz={84}>У РАЗЪЕЗДА</Sm>}</div>{!r4 && <Field h={236} id="cDb" ground={96} snow>{[40, 104, 706, 770, 826].map((x, i) => <Fir key={i} x={x} y={150} k={1.0 + 0.3 * rnd(i, 9)} />)}<Izba x={236} y={166} k={1.35} lit={1} /><path d="M0,206 L860,206" stroke="#2A2F3A" strokeWidth={6} /><path d="M330,206 L420,180 L640,180 L730,206" fill="none" stroke="#2A2F3A" strokeWidth={5} />{Array.from({length: 30}, (_, i) => <path key={i} d={`M${i * 30 + 6},210 L${i * 30 + 6},221`} stroke="#3A2A20" strokeWidth={9} />)}<g transform="translate(505,150)"><path d="M0,24 L0,-44" stroke="#3A2A20" strokeWidth={8} /><rect x={-136} y={-78} width={272} height={48} rx={6} fill="#E9E0C4" stroke="#0B0F17" strokeWidth={4} /><text y={-43} textAnchor="middle" {...tx(31, '#22304A')}>ДУБОСЕКОВО</text></g></Field>}{r4 && <Sv h={240} mt={10}>{comp(t, i => (t - D.T_4R + 0.22 - (i % 28) * 0.03 - Math.floor(i / 28) * 0.12) / 0.2, () => -99)}</Sv>}</Panel>);
};
// чем останавливать танки
const Arms: Wg<WK> = ({c}) => {
  const {f, fps, t, s, o} = useW(c), A: [string, number][] = [['РУЖЬЯ', c.from], ['ГРАНАТЫ', D.T_GRA], ['БУТЫЛКИ', D.T_BUT]];
  const ic = (j: number) => j === 0 ? <g transform="rotate(-14)" strokeLinejoin="round"><path d="M-112,-4 L96,-4" stroke="#0B0F17" strokeWidth={15} strokeLinecap="round" /><path d="M-112,-4 L96,-4" stroke="#8C96A8" strokeWidth={8} strokeLinecap="round" /><rect x={-124} y={-15} width={22} height={22} rx={4} fill="#C9CED8" stroke="#0B0F17" strokeWidth={4} /><path d="M30,-6 L112,2 L116,28 L92,28 L60,12 L30,10 Z" fill="#8A5A34" stroke="#0B0F17" strokeWidth={4} /><path d="M-46,0 L-62,48 M-46,0 L-28,48" stroke="#0B0F17" strokeWidth={9} strokeLinecap="round" /><path d="M-46,0 L-62,48 M-46,0 L-28,48" stroke="#C9CED8" strokeWidth={4.5} strokeLinecap="round" /></g> : j === 1 ? <g strokeLinejoin="round">{[-46, 0, 46].map((x, i) => <g key={i} transform={`translate(${x},${i === 1 ? -4 : 6}) rotate(${(i - 1) * 13})`}><rect x={-8} y={4} width={16} height={56} rx={5} fill="#8A5A34" stroke="#0B0F17" strokeWidth={4} /><rect x={-19} y={-44} width={38} height={50} rx={7} fill="#6E7B45" stroke="#0B0F17" strokeWidth={4} /><path d="M-19,-26 L19,-26 M-19,-10 L19,-10" stroke="#0B0F17" strokeWidth={3} /></g>)}</g> : <g>{[-36, 36].map((x, i) => <g key={i} transform={`translate(${x},4) rotate(${(i ? 1 : -1) * 7})`} strokeLinejoin="round"><path d="M-24,52 L-24,-4 Q-24,-20 -9,-30 L-9,-50 L9,-50 L9,-30 Q24,-20 24,-4 L24,52 Z" fill="#3F6B4A" stroke="#0B0F17" strokeWidth={4} /><rect x={-24} y={8} width={48} height={26} fill="#E9E0C4" stroke="#0B0F17" strokeWidth={3} /><Fire x={0} y={-56} t={t} i={i * 3} k={0.95} /></g>)}</g>;
  return (<Panel y={c.y} s={s} o={o} label="У РОТЫ ПРОТИВ ТАНКОВ"><div style={num(80)}><Sm sz={t >= D.T_BUT - 0.05 ? 66 : 80} col={C.accent}>{t >= D.T_BUT - 0.05 ? 'БУТЫЛКИ С ГОРЮЧИМ' : 'ГРАНАТЫ'}</Sm></div><div style={{display: 'flex', gap: 16, marginTop: 10, justifyContent: 'center'}}>{A.map(([l, at], j) => { const k = pop(f, fps, at - 0.05), on = k > 0.5; return <div key={j} style={{...box(on ? 1 : 0.35, 276, 222, on), transform: `scale(${0.9 + 0.1 * cl(k)})`}}><svg width={270} height={160}><g transform="translate(135,88)">{ic(j)}</g></svg><div style={{...big(31, on ? C.accent : 'rgba(255,255,255,.7)'), marginTop: 4}}>{l}</div></div>; })}</div></Panel>);
};
// к вечеру остаётся двадцать пять
const Left25: Wg<WK> = ({c}) => {
  const {t, s, o} = useW(c), e = D.T_25L + 0.25, st = D.T_KV + 0.15, u = cl((t - st) / (e - st)), n = Math.round(140 - 115 * u);
  return (<Panel y={c.y} s={s} o={o} label="К ВЕЧЕРУ В РОТЕ"><div style={num(100)}>{u >= 1 ? <><Sm sz={56}>НЕ БОЛЬШЕ </Sm>25</> : <>{n} <Sm>ЧЕЛОВЕК</Sm></>}</div><Sv h={240} mt={10}>{comp(t, () => 1, i => KEEP25.has(i) ? 0 : (u * 1.12 - rnd(i, 71)) / 0.1)}</Sv></Panel>);
};
// сильное место: газетное «28» — и больше ста погибших
const N100 = 104, G28 = new Set(Array.from({length: 28}, (_, i) => 26 + i % 28));
const Truth: Wg<WK> = ({c}) => {
  const {t, f, fps, o} = useW(c), P = D.T_POG - 0.06, p2 = t >= P, a = pop(f, fps, c.from), b = pop(f, fps, D.T_28 - 0.12), k = EO((t - P) / 0.5), n = t < D.T_100 ? 0 : 1, z = pop(f, fps, D.T_100 - 0.12), sh = '0 10px 50px #000, 0 0 6px #000';
  void G28;
  return (<div style={{position: 'absolute', top: c.y - 40, left: 0, right: 0, opacity: o, fontFamily: FONT, fontWeight: 900, textAlign: 'center'}}>
    <div style={{position: 'absolute', left: 0, right: 0, top: 26, display: 'flex', justifyContent: 'center', opacity: cl(a) * (1 - k), transform: `translateY(${-60 * k}px)`}}><div style={{width: 860, transform: `rotate(-1.6deg) scale(${0.8 + 0.2 * a})`, background: '#E4D8B8', padding: '10px 12px 6px', borderRadius: 6, boxShadow: '0 20px 60px rgba(0,0,0,.75)'}}><Img src={staticFile('photos/zvezda.jpg')} style={{width: 836, display: 'block'}} /></div></div>
    {k < 1 && <div style={{position: 'absolute', left: 0, right: 0, top: 186, textShadow: sh, opacity: cl(b) * cl(1 - k * 1.25), transform: `scale(${0.6 + 0.4 * b - 0.22 * k})`}}><div style={{fontSize: 290, lineHeight: '290px', color: '#fff', letterSpacing: -6}}>28</div></div>}
    {p2 && <div style={{position: 'absolute', left: 0, right: 0, top: 34, textShadow: sh}}><div style={{fontSize: 80, lineHeight: '90px', whiteSpace: 'nowrap'}}><span style={{color: '#fff', opacity: cl(k * 1.8 - 0.8), display: 'inline-block', transform: `translateX(${218 * (1 - (n ? cl(z) : 0))}px)`}}>ПОГИБЛО</span> <span style={{color: '#FF6A5A', opacity: n ? cl(z) : 0}}>БОЛЬШЕ</span></div><div style={{fontSize: 336, lineHeight: '310px', color: '#FF5A4D', letterSpacing: -4, opacity: n ? cl(z) : 0, transform: `scale(${0.7 + 0.3 * z})`}}>100</div></div>}
    <svg width={860} height={116} style={{position: 'absolute', left: 110, top: 474, overflow: 'visible'}}>{Array.from({length: N100}, (_, i) => { const r = Math.floor(i / 52), q = i % 52, m = i < 28, x0 = 12 + i * 30.2, y0 = 26, x1 = 4 + q * 16.55, y1 = r * 54, x = m ? x0 + (x1 - x0) * IO(k) : x1, y = m ? y0 + (y1 - y0) * IO(k) : y1, on = m ? cl(b * 1.4 - i * 0.012) : cl((t - D.T_POG - 0.15 - (i - 28) * 0.012) / 0.16), sc = m ? 1.15 + (0.78 - 1.15) * IO(k) : 0.78; return on <= 0 ? null : <path key={i} d={MAN(0, 0)} transform={`translate(${x},${y}) scale(${sc},${sc * 1.1})`} fill={m ? `rgb(255,${Math.round(255 - 149 * k)},${Math.round(255 - 165 * k)})` : '#FF6A5A'} stroke="#0B0F17" strokeWidth={1.6} opacity={on} />; })}</svg>
    {p2 && <div style={{position: 'absolute', left: 0, right: 0, top: 598, fontWeight: 800, fontSize: 29, color: 'rgba(255,255,255,.82)', letterSpacing: 2, textShadow: '0 2px 12px #000', opacity: cl((t - D.T_100 - 0.2) / 0.3)}}>ПО СЛОВАМ КОМАНДИРА ПОЛКА</div>}</div>);
};
// Гусенево: мина рядом с командным пунктом
const KpW: Wg<WK> = ({c}) => {
  const {t, s, o} = useW(c), h = t >= D.T_RYA - 0.02, u = cl((t - D.T_RYA + 0.75) / 0.75), a = t - D.T_RYA, mx = 850 - 236 * u, my = -10 + 188 * u * u;
  return (<Panel y={c.y} s={s} o={o} label={h ? 'РЯДОМ С КОМАНДНЫМ ПУНКТОМ' : 'ДЕРЕВНЯ ГУСЕНЕВО'}><div style={num(92)}>{h ? <Sm sz={88} col="#FF5A4D">РАЗРЫВ МИНЫ</Sm> : <Sm sz={92}>18 НОЯБРЯ</Sm>}</div><Field h={236} id="cKp" ground={62} snow sky="#44546B">{[30, 88, 772, 822].map((x, i) => <Fir key={i} x={x} y={192} k={1.1 + 0.25 * rnd(i, 8)} />)}<Izba x={300} y={206} k={1.75} lit={1} />
    <g transform="translate(150,206)"><path d="M0,0 L0,-128 M-20,-112 L20,-112 M-15,-94 L15,-94" stroke="#1A1E26" strokeWidth={6} strokeLinecap="round" />{[0, 1].map(i => { const q = (t * 0.9 + i * 0.5) % 1; return <circle key={i} cy={-124} r={8 + 34 * q} fill="none" stroke={C.accent} strokeWidth={4} strokeOpacity={0.8 * (1 - q)} />; })}</g><g transform="translate(430,196)"><path d="M0,10 L0,-54" stroke="#3A2A20" strokeWidth={8} /><rect x={-44} y={-74} width={88} height={40} rx={5} fill="#E9E0C4" stroke="#0B0F17" strokeWidth={4} /><text y={-43} textAnchor="middle" {...tx(30, '#A8342D')}>КП</text></g>
    {u > 0 && a < 0 && <g><path d={`M${mx + 60},${my - 74} L${mx},${my}`} stroke="#FFE9A8" strokeWidth={5} strokeOpacity={0.7} strokeDasharray="12 9" /><g transform={`translate(${mx},${my}) rotate(${128})`}><path d="M-22,-7 Q0,-14 24,0 Q0,14 -22,7 Z" fill="#1A1E26" stroke="#E9EEF5" strokeWidth={3} /><path d="M-22,0 L-36,-9 L-36,9 Z" fill="#1A1E26" stroke="#E9EEF5" strokeWidth={3} /></g></g>}
    {a >= 0 && <g><ellipse cx={612} cy={206} rx={44} ry={12} fill="#2A2320" />{a < 1.1 && <Burst x={612} y={188} u={a / 1.1} r={104} />}{Array.from({length: 14}, (_, i) => { const an = -Math.PI * (0.12 + 0.76 * i / 13), v = 150 + 130 * rnd(i, 5), x = 612 + Math.cos(an) * v * a, y = 196 + Math.sin(an) * v * a + 210 * a * a; return y > 214 || a > 1.4 ? null : <circle key={i} cx={x} cy={y} r={5 + 4 * rnd(i, 6)} fill="#3A2E26" />; })}{[0, 1, 2, 3].map(q => { const v = (t * 0.4 + q / 4) % 1; return <circle key={q} cx={612 + 26 * v} cy={190 - 130 * v} r={16 + 34 * v} fill="#2A2F3A" fillOpacity={0.7 * (1 - v) * cl(a / 0.4)} />; })}</g>}</Field></Panel>);
};
// гвардейское знамя
const Guard: Wg<WK> = ({c}) => {
  const {t, f, fps, s, o} = useW(c), g8 = t >= D.T_GVA - 0.05, im = pop(f, fps, D.T_IMY - 0.05), k = pop(f, fps, D.T_GVA - 0.05), wv = (x: number) => 7 * Math.sin(x / 74 - t * 4.4) * Math.min(1, x / 160), N = 30, W1 = 800, H1 = 300;
  const top = Array.from({length: N + 1}, (_, i) => [i * W1 / N, wv(i * W1 / N)]), d = 'M' + top.map(p => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join('L') + 'L' + top.slice().reverse().map(p => `${p[0].toFixed(1)},${(p[1] + H1).toFixed(1)}`).join('L') + 'Z';
  return (<div style={{position: 'absolute', top: c.y, left: 0, right: 0, height: 390, opacity: o}}><svg width={1080} height={390} style={{overflow: 'visible'}}><g transform={`translate(${130 - 60 * (1 - cl(s))},24) scale(${0.85 + 0.15 * cl(s)})`}><path d="M-14,-24 L-14,380" stroke="#0B0F17" strokeWidth={22} strokeLinecap="round" /><path d="M-14,-24 L-14,380" stroke="#C9A24A" strokeWidth={13} strokeLinecap="round" /><path d={star(22)} transform="translate(-14,-44)" fill={C.accent} stroke="#0B0F17" strokeWidth={4} /><path d={d} fill="#B3231C" stroke="#0B0F17" strokeWidth={5} strokeLinejoin="round" /><path d={d} fill="none" stroke={C.accent} strokeWidth={5} transform="translate(12,12) scale(0.97,0.92)" strokeOpacity={0.9} />
    {!g8 && <g transform={`translate(400,${152 + wv(400)})`}><text textAnchor="middle" y={-20} {...tx(46, '#FFE9A8')}>СТРЕЛКОВАЯ ДИВИЗИЯ</text><text textAnchor="middle" y={84} {...tx(118, '#fff')}>316-я</text></g>}{g8 && <g transform={`translate(400,${146 + wv(400)})`}><g transform={`scale(${0.75 + 0.25 * k})`} opacity={cl(k)}><text textAnchor="middle" y={-26} {...tx(110, C.accent)}>8-я</text><text textAnchor="middle" y={48} {...tx(70, '#fff')}>ГВАРДЕЙСКАЯ</text></g><g opacity={cl(im)} transform={`translate(0,${(1 - cl(im)) * 20})`}><text textAnchor="middle" y={122} {...tx(52, '#FFE9A8')}>ИМЕНИ ПАНФИЛОВА</text></g></g>}</g></svg></div>);
};
const Horse: React.FC<{x: number; y: number; k?: number; t: number; i: number}> = ({x, y, k = 1, t, i}) => { const l = 12 * Math.sin(t * 11 + i * 2); return (<g transform={`translate(${x},${y - 4 * Math.abs(Math.sin(t * 11 + i * 2))}) scale(${k})`} strokeLinejoin="round" strokeLinecap="round"><path d={`M-34,6 L${-44 - l},44 M-24,8 L${-20 + l},44 M22,8 L${18 - l},44 M32,4 L${46 + l},42`} stroke="#0B0F17" strokeWidth={13} /><path d={`M-34,6 L${-44 - l},44 M-24,8 L${-20 + l},44 M22,8 L${18 - l},44 M32,4 L${46 + l},42`} stroke="#6E4A30" strokeWidth={7} /><path d="M-40,-14 Q-62,-8 -64,16" fill="none" stroke="#2A1712" strokeWidth={8} /><path d="M-42,-12 Q-30,-22 0,-18 Q26,-20 36,-30 L52,-58 L62,-62 L60,-52 L80,-38 L74,-28 L58,-34 L46,-2 Q36,14 0,12 Q-36,16 -42,-12 Z" fill="#7A5234" stroke="#0B0F17" strokeWidth={4} /><path d="M-10,-20 L-14,-52 Q-10,-62 2,-62 Q14,-60 14,-50 L10,-18 Z" fill="#7A6A44" stroke="#0B0F17" strokeWidth={3.4} /><path d="M2,-18 L12,8" stroke="#0B0F17" strokeWidth={9} /><circle cx={2} cy={-73} r={10} fill="#F0D2B0" stroke="#0B0F17" strokeWidth={3} /><path d="M-10,-76 Q-8,-92 4,-90 Q15,-88 14,-76 Z" fill="#7D8B4E" stroke="#0B0F17" strokeWidth={3} /><path d="M12,-50 L44,-88" stroke="#0B0F17" strokeWidth={7} /><path d="M12,-50 L44,-88" stroke="#E9EEF5" strokeWidth={3.6} /></g>); };
// Крюково: кто вместе идёт в наступление
const Trio: Wg<WK> = ({c}) => {
  const {f, fps, t, s, o} = useW(c), A: [string, number][] = [['ПАНФИЛОВЦЫ', D.T_PAN], ['ТАНКИСТЫ', D.T_TAN], ['КАВАЛЕРИСТЫ', D.T_KAV]], kr = t >= D.T_KRY - 0.4;
  const ic = (j: number) => j === 0 ? <g>{[-66, 0, 66].map((x, i) => <Fig key={i} x={x} y={4 - 5 * Math.abs(Math.sin(t * 8 + i))} k={1.7} coat="#C93A30" hat="#7A5A3C" />)}</g> : j === 1 ? <Tk x={-8} y={40 + Math.sin(t * 20)} k={1.75} own /> : <Horse x={-6} y={26} k={1.08} t={t} i={0} />;
  return (<Panel y={c.y} s={s} o={o} label={kr ? 'СТАНЦИЯ' : 'ПОД МОСКВОЙ'}><div style={num()}><Sm sz={96} col={kr ? C.accent : '#fff'}>{kr ? 'КРЮКОВО' : '8 ДЕКАБРЯ'}</Sm></div><div style={{display: 'flex', gap: 14, marginTop: 10, justifyContent: 'center'}}>{A.map(([l, at], j) => { const k = pop(f, fps, at - 0.05), on = k > 0.5; return <div key={j} style={{...box(on ? 1 : Math.max(0.22, k), 278, 222, on), transform: `scale(${0.9 + 0.1 * cl(k)})`}}><svg width={272} height={164} style={{overflow: 'visible'}}><g transform="translate(136,86)">{ic(j)}</g></svg><div style={{...big(28, on ? C.accent : 'rgba(255,255,255,.7)'), marginTop: 2}}>{l}</div></div>; })}</div></Panel>);
};
const Push: Wg<WK> = ({c}) => {
  const {t, f, fps} = useT(), s = spring({frame: f - c.from * fps, fps, config: {damping: 9, stiffness: 220, mass: 0.6}});
  return (<div style={{position: 'absolute', top: c.y + 30, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: Math.min(1, (c.to - t) / 0.25)}}><div style={{transform: `rotate(-3deg) scale(${1.4 - 0.4 * Math.min(1, s)})`, border: `10px solid ${C.accent}`, borderRadius: 14, padding: '12px 40px', background: 'rgba(11,18,32,.88)', ...big(76), letterSpacing: 2, boxShadow: '0 14px 50px rgba(0,0,0,.6)'}}>ОТБРОСИЛИ НАЗАД</div></div>);
};
void LP; void GerI; void Scene; void Sheet; void CAD; void Cad; void X_; void Ok; void TankI; void Road; void tag2; void arc; void Rad; void PHOTOS; void NIGHT; void YEL; void ink;
const WGT: Record<WK, Wg<WK>> = {hook: Hook, road: RoadW, div: Div, gaps: Gaps, mines: MinesW, sixty: Sixty, nine: Nine, week: Week, big125: Big125, lost: Lost, five: Five, company: CompanyW, arms: Arms, left25: Left25, truth: Truth, kp: KpW, guard: Guard, trio: Trio, push: Push};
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

// финал: пройденное против оставшегося — и ответ на вопрос из начала
export const Finale: React.FC = () => {
  const {t, f, fps} = useT();
  if (t < FIN_T) return null;
  const p2 = t >= FIN2_T, a = pop(f, fps, FIN_T), o1 = Math.min(1, (FIN2_T - t) / 0.25), dn = Math.round(50 * EO((t - FIN_T) / 0.8)), u = IO((t - D.T_NEM + 0.1) / (D.T_90 + 0.9 - D.T_NEM)), r = EO((t - D.T_DOM) / 0.9), k40 = pop(f, fps, D.T_40 - 0.05), k90 = pop(f, fps, D.T_90 - 0.05), n1 = pop(f, fps, FIN2_T), n2 = pop(f, fps, D.T_NEP - 0.35), n3 = pop(f, fps, D.LAST_E + 0.25);
  const X0 = 40, XK = 40 + 780 * 94 / 132, X1 = 820;
  const row = (k: number): React.CSSProperties => ({transform: `scale(${0.8 + 0.2 * k})`, opacity: Math.min(1, k), whiteSpace: 'nowrap'});
  return (<div style={{position: 'absolute', top: 290, left: 0, right: 0, fontFamily: FONT, fontWeight: 900}}>
    {!p2 && <div style={{display: 'flex', justifyContent: 'center', opacity: o1}}><div style={{width: 948, background: 'rgba(8,12,22,.93)', border: '2px solid rgba(255,255,255,.14)', borderRadius: 26, padding: '24px 22px 20px', boxSizing: 'border-box', textAlign: 'center', transform: `scale(${0.75 + 0.25 * a})`, boxShadow: '0 14px 50px rgba(0,0,0,.6)'}}>
      <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', padding: '0 24px'}}><div style={big(80, '#fff')}>{dn} ДНЕЙ</div><div style={{...big(96), opacity: Math.max(0.12, cl(k90)), transform: `scale(${0.85 + 0.15 * k90})`, transformOrigin: '100% 60%'}}>≈ 90 КМ</div></div>
      <svg width={900} height={250} style={{overflow: 'visible', marginTop: 6}}><g transform="translate(20,0)"><path d={`M${X0},130 L${X1},130`} stroke="#2A3753" strokeWidth={26} strokeLinecap="round" /><path d={`M${XK},130 L${XK + (X1 - XK) * r},130`} stroke="#FF5A4D" strokeWidth={26} strokeLinecap="round" opacity={r > 0 ? 1 : 0} /><path d={`M${X0},130 L${X0 + (XK - X0) * u},130`} stroke="#A9B1C0" strokeWidth={26} strokeLinecap="round" />
        {u < 1 || t < D.T_DOM + 8 ? <Tk x={X0 + (XK - X0) * u - 26} y={100} k={1.0} /> : null}{[[X0, 'БОЛЫЧЕВО', 'start', 1], [XK, 'КРЮКОВО', 'middle', cl(u * 6 - 5)], [X1, 'МОСКВА', 'end', 1]].map(([x, l, an, k], i) => <g key={i} opacity={0.3 + 0.7 * (k as number)}><circle cx={x as number} cy={130} r={19} fill="#0B1220" stroke={i === 2 ? C.accent : '#fff'} strokeWidth={8} /><text x={(x as number) + (i === 0 ? -34 : i === 2 ? 34 : 0)} y={192} textAnchor={an as 'start'} {...tx(29, i === 2 ? C.accent : '#fff')}>{l as string}</text></g>)}
        <path d={star(25)} transform={`translate(${X1},74)`} fill="#E2382C" stroke={C.accent} strokeWidth={4} />{r > 0 && <g opacity={cl(r * 2)}><path d={`M${XK + 26},106 L${XK + 26},92 L${X1 - 36},92 L${X1 - 36},106`} fill="none" stroke="#FF5A4D" strokeWidth={5} /></g>}<g opacity={cl(k40)} transform={`translate(${430},236) scale(${0.85 + 0.15 * k40})`}><text textAnchor="middle" {...tx(43, '#fff')}>ДО МОСКВЫ <tspan fill="#FF5A4D">МЕНЬШЕ 40 КМ</tspan></text></g></g></svg></div></div>}
    {p2 && <div style={{textAlign: 'center', textShadow: '0 6px 30px #000, 0 0 4px #000', marginTop: -18}}><div style={{...row(n1), fontSize: 60, lineHeight: '70px', color: '#fff'}}>ЭТИ 40 КМ НЕМЦЫ</div><div style={{...row(n2), fontSize: 134, lineHeight: '146px', color: C.accent}}>НЕ ПРОШЛИ</div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 756, display: 'flex', justifyContent: 'center'}}><div style={{background: C.sov, border: '3px solid rgba(255,255,255,.85)', borderRadius: 60, padding: '10px 36px', fontSize: 35, color: '#fff', boxShadow: '0 10px 40px rgba(0,0,0,.6)', textShadow: 'none', ...row(n3)}}>ДИВИЗИЯ ПАНФИЛОВА: 41 КМ ВМЕСТО 12</div></div></div>}
  </div>);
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
    <div style={{position: 'absolute', top: p.y ?? 440, left: 0, right: 150, display: 'flex', justifyContent: 'center', opacity: Math.min(1, sp * 3) * out, transform: `translateY(${(1 - sp) * 50}px) rotate(${p.rot}deg) scale(${0.85 * (0.88 + 0.12 * Math.min(1, sp))})`, transformOrigin: '50% 0%'}}>
      <div style={{background: '#EDEBE4', padding: '14px 14px 0', borderRadius: 6, boxShadow: '0 24px 70px rgba(0,0,0,.65)', width: 800}}>
        <div style={{width: 772, height: 480, overflow: 'hidden', background: '#000'}}>
          {PHOTOS[p.img] ? (p.fit === 'contain' ? <div style={{position: 'relative', width: '100%', height: '100%', overflow: 'hidden'}}><Img src={staticFile(`photos/${p.img}.jpg`)} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', filter: 'blur(28px) brightness(.55)', transform: 'scale(1.3)'}} /><Img src={staticFile(`photos/${p.img}.jpg`)} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'contain', transform: `scale(${zoom})`}} /></div> : <Img src={staticFile(`photos/${p.img}.jpg`)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: p.pos || '50% 40%', transform: `scale(${zoom})`}} />) : <div style={{width: '100%', height: '100%', background: 'linear-gradient(135deg,#3a3f4a,#1b1f27)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 44, color: 'rgba(255,255,255,.35)', textAlign: 'center', padding: 40}}>ФОТО ПОЯВИТСЯ ЗДЕСЬ</div>}
        </div>
        <div style={{padding: '12px 4px 14px', fontFamily: FONT, fontWeight: 800, fontSize: 26, color: '#1B2233', letterSpacing: 0.5}}>{p.cap}</div>
      </div>
    </div>
  );
};
