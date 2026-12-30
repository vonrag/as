import React from 'react';
import {spring, useCurrentFrame, useVideoConfig, staticFile, Img} from 'remotion';
import {C, FONT, PORTRAITS, PHOTOS, SUBS, W, H} from './theme';
import * as D from './data';
import {dateAt, CALLS, Call, WK, PLATES, FIN_T, FIN2_T, FIN3_T, SNOW_TL, RAIN_TL, tw} from './data';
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
  {PORTRAITS[k] ? <Img src={staticFile(`portraits/${k}.jpg`)} style={{width: '100%', height: '100%', objectFit: 'cover', filter: 'grayscale(1)', transform: `scale(${z})`}} /> : <svg width="100%" height="100%" viewBox="0 0 200 240"><path d="M100,44a40,44 0 1,0 0.01,0ZM18,240Q22,158 74,146L126,146Q178,158 182,240Z" fill="#3A4A6E" />{k === 'zoya' ? <path d="M54,104Q44,30 100,28Q156,30 146,104Q150,128 136,130L133,82Q100,70 67,82L64,130Q50,128 54,104Z" fill="#2A3753" /> : <path d="M56,72Q58,34 100,32Q142,34 144,72L152,78L48,78Z" fill="#2A3753" />}</svg>}</div>);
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

// хук: имя, под которым её узнала страна, — и красная черта поперёк
const Hook: Wg<WK> = ({c}) => {
  const {t, s, o} = useW(c), k = EO((t - D.T_SOV - 0.1) / 0.42), no = t >= D.T_NET - 0.02, q = cl((t - D.T_NET - 0.3) / 0.25), sh = no ? 6 * Math.max(0, 1 - (t - D.T_NET) / 0.35) * Math.sin(t * 60) : 0;
  return (<Panel y={c.y} s={Math.max(0.97, s)} o={o} label={no ? 'НО ЗВАЛИ ЕЁ ИНАЧЕ' : 'ОБ ЭТОЙ ДЕВУШКЕ УЗНАЛА ВСЯ СТРАНА'}><div style={{position: 'relative', width: 860, height: 226}}><svg width={860} height={226} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>{k < 0.5 && <><Rad x={118} y={112} t={t} dir={-1} /><Rad x={742} y={112} t={t} dir={1} /></>}</svg>
    <div style={{...big(196, no ? 'rgba(255,255,255,.45)' : '#fff'), position: 'absolute', left: 0, right: 0, top: 6, textAlign: 'center', transform: `translateX(${sh}px)`, letterSpacing: 6}}>ТАНЯ</div><svg width={860} height={226} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>{k > 0 && <g><path d={`M92,152 L${92 + 670 * k},${152 - 84 * k}`} stroke="#05080F" strokeWidth={34} strokeLinecap="round" /><path d={`M92,152 L${92 + 670 * k},${152 - 84 * k}`} stroke="#E2382C" strokeWidth={22} strokeLinecap="round" /></g>}{q > 0 && <g transform={`translate(790,52) scale(${Easing2(q)}) rotate(10)`}><circle r={62} fill={C.accent} stroke="#05080F" strokeWidth={8} /><text y={35} textAnchor="middle" {...tx(100, '#0B1220')}>?</text></g>}</svg></div></Panel>);
};
// «Колизей»: люди идут к дверям с двух сторон
const Vol: Wg<WK> = ({c}) => {
  const {t, s, o} = useW(c), u = EO((t - Math.max(D.T_2K - 0.15, c.from + 0.05)) / 0.9), n = Math.round(2000 * u / 50) * 50, w = (t - c.from);
  return (<Panel y={c.y} s={s} o={o} label="В КИНОТЕАТРЕ «КОЛИЗЕЙ» СОБИРАЮТ"><div style={{...big(82), marginTop: 2, height: 90, lineHeight: '90px'}}>{u > 0 ? <>{`≈ ${ru(n)}`} <span style={{fontSize: 46, color: '#fff'}}>ДОБРОВОЛЬЦЕВ</span></> : <span style={{fontSize: 76, color: '#fff'}}>ДОБРОВОЛЬЦЕВ</span>}</div><Scene h={234} id="cVol" ground={36}>
    <g transform="translate(430,202)" strokeLinejoin="round"><path d="M-300,0 L-300,-84 L-150,-84 L-150,0 Z M150,0 L150,-78 L330,-78 L330,0 Z" fill="#A89E88" stroke="#0B0F17" strokeWidth={4} />{[-262, -210, 190, 238, 286].map(x => <rect key={x} x={x - 11} y={-60} width={22} height={28} fill="#FFC531" stroke="#0B0F17" strokeWidth={3} />)}<path d="M-160,0 L-160,-118 L160,-118 L160,0 Z" fill="#C9BFA6" stroke="#0B0F17" strokeWidth={4} /><path d="M-184,-114 L0,-188 L184,-114 L184,-104 L-184,-104 Z" fill="#E4DBC2" stroke="#0B0F17" strokeWidth={4} /><path d="M-46,-70 L-46,-92 Q-46,-132 0,-132 Q46,-132 46,-92 L46,-70 Z" fill="#1B2433" stroke="#0B0F17" strokeWidth={4} /><path d="M-92,-64 L92,-64 L92,-78 L-92,-78 Z" fill="#F2EBD8" stroke="#0B0F17" strokeWidth={4} /><rect x={-34} y={-60} width={68} height={60} fill="#FFC531" stroke="#0B0F17" strokeWidth={4} /><path d="M0,-60 L0,0" stroke="#0B0F17" strokeWidth={3} />{[-78, -52, 52, 78].map(x => <g key={x}><rect x={x - 8} y={-60} width={16} height={60} fill="#F2EBD8" stroke="#0B0F17" strokeWidth={3} /></g>)}<text y={-138} textAnchor="middle" {...tx(23, '#A8342D')}>КОЛИЗЕЙ</text></g>
    {[1, -1].map(d => Array.from({length: 9}, (_, i) => { const q = (w * 0.13 + i / 9) % 1, x = 430 + d * (430 - 390 * q); return <Fig key={d + '_' + i} x={x} y={190 + (i % 3) * 9 - 3 * Math.abs(Math.sin(t * 8 + i))} k={0.98} dir={-d} coat={['#C93A30', '#4A6A8C', '#7A5A3C', '#5C7050'][i % 4]} hat={['#7A5A3C', '#3A4356', '#8C6A48'][i % 3]} o={cl((0.96 - q) / 0.08) * cl(q / 0.05 + 0.2)} />; }))}</Scene></Panel>);
};
// карточка героини
const Zoya: Wg<WK> = ({c}) => {
  const {t, f, fps, s, o} = useW(c), a = pop(f, fps, D.T_ZO2 - 0.05), b = pop(f, fps, D.T_DES - 0.05), d = pop(f, fps, D.T_18 - 0.05), z = 1.02 + 0.05 * cl((t - c.from) / (c.to - c.from));
  return (<Frame y={c.y} s={s} o={o} h={372}><Face k="zoya" col={C.accent} z={z} w={284} h={316} /><div style={{flex: 1, textAlign: 'left'}}><div style={{...big(34, 'rgba(255,255,255,.8)'), opacity: 0.25 + 0.75 * cl(b)}}>ДЕСЯТИКЛАССНИЦА</div><div style={{...big(118), marginTop: 6, opacity: cl(a), transform: `scale(${0.8 + 0.2 * a})`, transformOrigin: '0 50%'}}>ЗОЯ</div><div style={{...big(41, '#fff'), opacity: cl(a), marginTop: 2}}>КОСМОДЕМЬЯНСКАЯ</div><div style={{height: 5, width: 180 * cl((t - c.from) / 0.8), background: C.accent, borderRadius: 3, margin: '18px 0 14px'}} /><div style={{...big(56, '#fff'), opacity: cl(d), transform: `translateX(${(1 - cl(d)) * 34}px)`}}>18 ЛЕТ</div></div></Frame>);
};
// три дня подготовки: мина, бутылка с горючим, компас
const Three: Wg<WK> = ({c}) => {
  const {f, fps, t, s, o} = useW(c), p = t >= D.T_PDG - 0.03, n = pop(f, fps, D.T_TRD - 0.05);
  const ic = (j: number) => j === 0 ? <g><rect x={-52} y={-20} width={104} height={48} rx={8} fill="#6E7B45" stroke="#0B0F17" strokeWidth={4} /><path d="M-52,-4 L52,-4" stroke="#0B0F17" strokeWidth={3} /><circle cy={-30} r={11} fill="#C9CED8" stroke="#0B0F17" strokeWidth={4} /><path d="M11,-30 L58,-44" stroke="#C9CED8" strokeWidth={4} /></g> : j === 1 ? <g><path d="M-22,44 L-22,-6 Q-22,-20 -9,-28 L-9,-46 L9,-46 L9,-28 Q22,-20 22,-6 L22,44 Z" fill="#3F6B4A" stroke="#0B0F17" strokeWidth={4} strokeLinejoin="round" /><rect x={-22} y={4} width={44} height={26} fill="#E9E0C4" stroke="#0B0F17" strokeWidth={3} /><Fire x={0} y={-52} t={t} i={2} k={0.8} /></g> : <g><circle r={46} fill="#E9ECF2" stroke="#0B0F17" strokeWidth={5} /><circle r={36} fill="none" stroke="#8C96A8" strokeWidth={3} strokeDasharray="3 8" /><g transform={`rotate(${24 + 16 * Math.sin(t * 2.4)})`}><path d="M0,-34 L10,0 L-10,0 Z" fill="#E2382C" /><path d="M0,34 L10,0 L-10,0 Z" fill="#3A4356" /></g><circle r={5} fill="#0B1220" /></g>;
  return (<Panel y={c.y} s={s} o={o} label={p ? 'НА ПОДГОТОВКУ — ВСЕГО' : 'ЕЁ БЕРУТ В'}><div style={{...big(p ? 92 : 62, p ? C.accent : '#fff'), height: 100, lineHeight: '100px'}}>{p ? '3 ДНЯ' : 'ДИВЕРСИОННУЮ ЧАСТЬ'}</div><div style={{display: 'flex', gap: 16, marginTop: 10, justifyContent: 'center'}}>{[0, 1, 2].map(j => { const k = p ? pop(f, fps, D.T_PDG + 0.1 + j * 0.55) : 0.35, on = p && k > 0.5; return <div key={j} style={{...box(on ? 1 : k, 276, 204, on), transform: `scale(${0.9 + 0.1 * cl(k)})`}}><div style={{...big(30, on ? C.accent : 'rgba(255,255,255,.7)'), marginTop: 14}}>{j + 1}-й ДЕНЬ</div><svg width={270} height={142}><g transform={`translate(135,${j === 1 ? 82 : 74})`}>{ic(j)}</g></svg></div>; })}</div><div style={{opacity: 0 * n}} /></Panel>);
};
// приказ Ставки
const Order: Wg<WK> = ({c}) => {
  const {f, fps, t, s, o} = useW(c), a = pop(f, fps, D.T_SJG - 0.05), b = pop(f, fps, D.T_MOR - 0.05);
  return (<Sheet y={c.y} s={s} o={o} h={350}><div style={{display: 'flex', justifyContent: 'space-between', borderBottom: '4px solid #1B2233', paddingBottom: 10}}><span style={ink(38)}>ПРИКАЗ СТАВКИ{PHOTOS.german ? ' № 0428' : ''}</span><span style={ink(38, '#A8342D')}>17 НОЯБРЯ</span></div>
    <div style={{display: 'flex', alignItems: 'center', marginTop: 20, opacity: 0.16 + 0.84 * cl(a), transform: `translateX(${(1 - cl(a)) * 14}px)`}}><svg width={120} height={104} style={{flex: 'none', overflow: 'visible'}}><Izba x={56} y={98} k={0.98} fire={EO((t - D.T_SJG) / 0.8)} t={t} i={1} /></svg><div style={{marginLeft: 26}}><div style={ink(56)}>СЖИГАТЬ ДЕРЕВНИ</div><div style={ink(34, '#5A4A2A', 800)}>ГДЕ СТОЯТ НЕМЦЫ</div></div></div>
    {PHOTOS.german ? <div style={{marginTop: 26}}>{[700, 760, 540].map((w, i) => <div key={i} style={{height: 11, width: w * cl((t - c.from - 0.3) * 1.6 - i * 0.5), background: 'rgba(27,34,51,.24)', marginTop: 17, borderRadius: 4}} />)}</div> : <div style={{display: 'flex', alignItems: 'center', marginTop: 16, opacity: 0.16 + 0.84 * cl(b), transform: `translateX(${(1 - cl(b)) * 14}px)`}}><svg width={120} height={92} style={{flex: 'none', overflow: 'visible'}}><g transform="translate(56,46)" stroke="#2F6FC4" strokeWidth={8} strokeLinecap="round"><g transform={`rotate(${t * 26})`}>{[0, 60, 120].map(q => <g key={q} transform={`rotate(${q})`}><path d="M0,-40 L0,40 M-11,-30 L0,-20 L11,-30 M-11,30 L0,20 L11,30" fill="none" strokeWidth={6.5} /></g>)}</g></g></svg><div style={{marginLeft: 26}}><div style={ink(56)}>ВЫГНАТЬ НА МОРОЗ</div></div></div>}</Sheet>);
};
// последнее письмо маме
const Letter: Wg<WK> = ({c}) => {
  const {t, s, o} = useW(c), u = cl((t - c.from - 0.3) / 3.0), k = cl((t - D.T_POS + 0.02) / 0.22), L = [620, 690, 560, 640, 380];
  const at = u * 5, li = Math.min(4, Math.floor(at)), px = 40 + L[li] * (at - li), py = 132 + li * 38;
  return (<Sheet y={c.y} s={s} o={o} h={340} c="#F1EBDA" r={1}><svg width={792} height={300} style={{overflow: 'visible'}}><text x={40} y={56} {...tx(50, '#23407A')} fontStyle="italic">Маме</text><text x={752} y={50} textAnchor="end" {...tx(30, '#6B5A3A', 800)}>17 ноября 1941</text>{[0, 1, 2, 3, 4, 5].map(i => <path key={i} d={`M20,${108 + i * 38} L772,${108 + i * 38}`} stroke="#B9C3D6" strokeWidth={2} />)}
    {L.map((w, i) => { const v = cl(at - i); return v <= 0 ? null : <path key={i} d={'M' + Array.from({length: Math.max(2, Math.ceil(w * v / 9))}, (_, q) => `${40 + q * 9},${(100 + i * 38 - 7 + 9 * Math.sin(q * 1.9 + i) * (0.5 + 0.5 * rnd(q, i + 3)) * (rnd(Math.floor(q / 5), i + 9) < 0.16 ? 0 : 1)).toFixed(1)}`).join('L')} fill="none" stroke="#23407A" strokeWidth={4.4} strokeLinejoin="round" strokeLinecap="round" />; })}
    {u < 1 && <g transform={`translate(${px},${py - 34}) rotate(-38)`}><rect x={0} y={-9} width={120} height={18} rx={4} fill="#A8342D" stroke="#0B0F17" strokeWidth={3} /><path d="M0,-9 L-24,0 L0,9 Z" fill="#E9C99A" stroke="#0B0F17" strokeWidth={3} /></g>}</svg><RedStamp k={k} text="ПОСЛЕДНЕЕ" x={452} y={196} w={600} r={-8} sz={84} /></Sheet>);
};
// двадцать человек уходят на запад через линию фронта
const Cross: Wg<WK> = ({c}) => {
  const {t, s, o} = useW(c), u = IO((t - D.T_GRP - 0.6) / (D.T_TSK - D.T_GRP - 0.7)), p = t >= D.T_PRH - 0.05;
  return (<Panel y={c.y} s={s} o={o} label={p ? 'ПЕРЕХОДЯТ ЛИНИЮ ФРОНТА' : 'ДВЕ ГРУППЫ ПО 10'}><div style={big(92)}>20 <span style={{fontSize: 56, color: '#fff'}}>ЧЕЛОВЕК</span></div><Scene h={226} id="cCr" ground={92} gy="#AEBFD3">
    <g>{[40, 116, 196, 262].map((x, i) => <Fir key={i} x={x} y={142 + (i % 2) * 8} k={0.92} c={i % 2 ? '#27483F' : '#335A4B'} />)}</g><g stroke="#0B0F17" strokeWidth={4}>{[0, 1, 2, 3].map(i => <path key={i} d={`M${352 + i * 13},${142 + i * 26} L${336 + i * 13},${106 + i * 26} M${336 + i * 13},${142 + i * 26} L${352 + i * 13},${106 + i * 26}`} />)}</g><path d="M344,100 L392,226" stroke="#FF8A4C" strokeWidth={8} strokeDasharray="18 12" /><text x={24} y={36} {...tx(25, '#C3CAD6')}>НЕМЕЦКИЙ ТЫЛ</text><text x={690} y={34} textAnchor="middle" {...tx(25, '#FF8A7A')}>СВОИ</text>
    {Array.from({length: 20}, (_, i) => { const r = i > 9 ? 1 : 0, q = i % 10, x = 470 + q * 40 + r * 18 - 470 * u + 10; return <Fig key={i} x={x} y={146 + r * 42 - 3.5 * Math.abs(Math.sin(t * 8.5 + i))} k={0.94} dir={-1} coat="#DCE4EE" hat={r ? '#C9D3DF' : '#E9ECF2'} pack o={cl((x + 20) / 30)} />; })}</Scene></Panel>);
};
// задание: десять деревень
const Ten: Wg<WK> = ({c}) => {
  const {f, fps, t, s, o} = useW(c), h = t >= D.T_PET - 0.05, k = pop(f, fps, D.T_PET - 0.05);
  return (<Panel y={c.y} s={s} o={o} label={t >= D.T_ODN - 0.05 ? 'ОДНА ИЗ НИХ' : 'ЗАДАНИЕ'}><div style={{...big(h ? 84 : 88, h ? C.accent : '#fff'), height: 100, lineHeight: '100px'}}>{h ? 'ПЕТРИЩЕВО' : '10 ДЕРЕВЕНЬ'}</div><Sv h={226} mt={8}>{Array.from({length: 10}, (_, i) => { const r = i > 4 ? 1 : 0, q = i % 5, me = i === 7, a = cl(pop(f, fps, D.T_TSK + 0.15 + i * 0.12)); return <g key={i} opacity={a * (h && !me ? 0.3 : 1)}><Izba x={90 + q * 170} y={(r ? 214 : 98) + (1 - a) * 20} k={me ? 1.02 + 0.14 * cl(k) : 1.0} lit={1} hi={me && h} /></g>; })}</Sv></Panel>);
};
const KFace: React.FC<{k: string; n: string; on: number; w: number; h: number; sz: number; col?: string}> = ({k, n, on, w, h, sz, col = '#E9EEF5'}) => <div style={{width: w, textAlign: 'center', opacity: 0.14 + 0.86 * cl(on), transform: `scale(${0.88 + 0.12 * cl(on)})`}}><div style={{display: 'flex', justifyContent: 'center'}}><Face k={k} col={col} z={1.03} w={h * 0.88} h={h} /></div><div style={{...big(sz, col === '#E9EEF5' ? '#fff' : col), marginTop: 8}}>{n}</div></div>;
// из двадцати дошли трое
const Trio: Wg<WK> = ({c}) => {
  const {f, fps, t, s, o} = useW(c), u = EO((t - D.T_DOH - 0.2) / 1.5), v = [pop(f, fps, D.T_KRA - 0.05), pop(f, fps, D.T_KLU - 0.05), pop(f, fps, D.T_ZO3 - 0.05)], n = Math.round(20 - 17 * u);
  return (<Panel y={c.y} s={s} o={o} label="ДО ПЕТРИЩЕВА ДОХОДЯТ"><div style={big(86, u > 0.98 ? C.accent : '#fff')}>{n} <span style={{fontSize: 48, color: '#fff'}}>ИЗ 20</span></div><Sv h={56} mt={4}>{Array.from({length: 20}, (_, i) => { const me = i > 7 && i < 11, d = me ? 0 : cl(u * 18 - (i > 9 ? i - 3 : i)); return <path key={i} d={MAN(0, 0)} transform={`translate(${10 + i * 42.4},${2 + 6 * d}) scale(1.3,1.2)`} fill={me ? C.accent : '#E9EEF5'} opacity={1 - 0.86 * d} />; })}</Sv>
    <div style={{display: 'flex', gap: 14, justifyContent: 'center', marginTop: 10}}><KFace k="kraynov" n="КРАЙНОВ" on={v[0]} w={276} h={176} sz={34} /><KFace k="klubkov" n="КЛУБКОВ" on={v[1]} w={276} h={176} sz={34} /><KFace k="zoya" n="ЗОЯ" on={v[2]} w={276} h={176} sz={34} col={C.accent} /></div></Panel>);
};
// ночь на 27 ноября: три дома
const Fire3: Wg<WK> = ({c}) => {
  const {t, s, o} = useW(c), n = D.T_F.filter(q => t > q).length, X = [70, 190, 310, 430, 550, 670, 790], F: Record<number, number> = {1: 0, 3: 1, 5: 2};
  return (<Panel y={c.y} s={s} o={o} label="В НОЧЬ НА 27 НОЯБРЯ"><div style={{...big(n ? 74 : 84, n ? '#FF8A2A' : '#fff'), height: 96, lineHeight: '96px'}}>{n === 0 ? 'ПЕТРИЩЕВО' : n === 1 ? 'ГОРИТ ДОМ' : `ГОРЯТ ${n} ДОМА`}</div><Scene h={232} id="cF3" ground={48} gy={n ? '#C9B8A8' : '#8FA3BC'} sky={n ? '#231A2C' : NIGHT}>{[10, 130, 250, 370, 500, 610, 730, 850].map((x, i) => <Fir key={i} x={x} y={186} k={0.9 + 0.25 * rnd(i, 5)} c="#16302C" snow={false} />)}<circle cx={742} cy={40} r={22} fill="#E9ECF2" fillOpacity={0.9} /><circle cx={733} cy={34} r={19} fill={n ? '#231A2C' : NIGHT} />
    {X.map((x, i) => { const q = F[i], k = q === undefined ? 0 : EO((t - D.T_F[q]) / 0.5); return <Izba key={i} x={x} y={212 - (i % 2) * 10} k={1.05} lit={1} fire={k} t={t} i={i} />; })}</Scene></Panel>);
};
// трое теряют друг друга
const Split: Wg<WK> = ({c}) => {
  const {f, fps, s, o} = useW(c), A: [string, string, number, number, string, string][] = [['kraynov', 'КРАЙНОВ', D.T_KR2, D.T_KSV, 'К СВОИМ', '#7FE08A'], ['klubkov', 'КЛУБКОВ', D.T_KL2, D.T_PLN, 'В ПЛЕНУ', '#FF5A4D'], ['zoya', 'ЗОЯ', D.T_OST, D.T_LES, 'ОДНА В ЛЕСУ', C.accent]];
  return (<Panel y={c.y} s={s} o={o} label="ТРОЕ ТЕРЯЮТ ДРУГ ДРУГА"><div style={{display: 'flex', gap: 14, justifyContent: 'center', marginTop: 14}}>{A.map(([k, n, a, b, r, col]) => { const u = cl(pop(f, fps, a - 0.05)), v = pop(f, fps, b - 0.05); return <div key={k} style={{width: 280, height: 322, boxSizing: 'border-box', borderRadius: 18, padding: 12, background: 'rgba(255,255,255,.06)', border: `4px solid ${v > 0.5 ? col : 'rgba(255,255,255,.16)'}`}}><div style={{opacity: 0.4 + 0.6 * u}}><div style={{display: 'flex', justifyContent: 'center'}}><Face k={k} col={u > 0.5 ? '#E9EEF5' : 'rgba(255,255,255,.4)'} z={1.03} w={172} h={184} /></div><div style={{...big(35, '#fff'), marginTop: 8}}>{n}</div></div><div style={{marginTop: 9, opacity: cl(v), transform: `scale(${0.7 + 0.3 * cl(v)})`, background: col, color: '#0B1220', borderRadius: 12, fontFamily: FONT, fontWeight: 900, fontSize: 29, padding: '6px 0', whiteSpace: 'nowrap'}}>{r}</div></div>; })}</div></Panel>);
};
// развилка в лесу: к своим — или назад, в Петрищево
const Choice: Wg<WK> = ({c}) => {
  const {t, f, fps, s, o} = useW(c), no = t >= D.T_NOV - 0.05, vz = t >= D.T_VOZ - 0.05, m = EO((t - D.T_VOZ + 0.1) / 1.6), g = pop(f, fps, D.T_MOG + 0.25), x = 430 - 230 * m;
  const Sg = (X: number, l: string, d: number, on: boolean, k: number, col: string) => <g transform={`translate(${X},84)`} opacity={(on ? 1 : 0.4) * cl(k)}><path d="M0,30 L0,132" stroke="#6E4E36" strokeWidth={12} /><path d={d < 0 ? 'M-150,0 L-116,-34 L132,-34 L132,34 L-116,34 Z' : 'M150,0 L116,-34 L-132,-34 L-132,34 L116,34 Z'} fill={on ? col : '#3A4356'} stroke="#0B0F17" strokeWidth={5} strokeLinejoin="round" /><text x={d < 0 ? 10 : -10} y={11} textAnchor="middle" {...tx(31, on ? '#0B1220' : '#fff')}>{l}</text></g>;
  return (<Panel y={c.y} s={s} o={o} label={no ? '28 НОЯБРЯ, ВЕЧЕР' : 'ОДНА В ЛЕСУ'}><div style={{...big(82, no ? C.accent : '#fff'), height: 96, lineHeight: '96px'}}>{vz ? 'ВОЗВРАЩАЕТСЯ' : no ? 'НО ЗОЯ…' : 'МОГЛА УЙТИ'}</div><Scene h={232} id="cCh" ground={52} gy="#93A7C0">{[16, 70, 300, 352, 520, 566, 800, 848].map((q, i) => <Fir key={i} x={q} y={190} k={1.0 + 0.3 * rnd(i, 8)} c={i % 2 ? '#1F3B38' : '#27483F'} />)}{Sg(196, 'ПЕТРИЩЕВО', -1, no, pop(f, fps, c.from + 0.2), C.accent)}{Sg(676, 'К СВОИМ', 1, !no, g, '#7FE08A')}
    {m > 0.02 && Array.from({length: Math.floor(m * 15)}, (_, i) => <ellipse key={i} cx={424 - i * 15.4} cy={219 + (i % 2) * 7} rx={5} ry={2.6} fill="#4F6480" />)}<Fig x={x} y={178 - (vz && m < 0.97 ? 4 * Math.abs(Math.sin(t * 9)) : 0)} k={1.35} dir={no ? -1 : 1} coat="#6E7B45" hat="#7A5A3C" pack /></Scene></Panel>);
};
// сарай: спичка, фонарь хозяина, патруль
const Barn: Wg<WK> = ({c}) => {
  const {t, s, o} = useW(c), z = t >= D.T_ZAM - 0.05, h = t >= D.T_HVA - 0.05, l = EO((t - D.T_ZAM + 0.1) / 0.9), g = EO((t - D.T_HVA + 0.2) / 1.1), fl = h ? 0 : 1;
  return (<Panel y={c.y} s={s} o={o} label={h ? 'НЕМЦЫ' : z ? 'ЕЁ ЗАМЕЧАЕТ' : 'ПРОБУЕТ ПОДЖЕЧЬ'}><div style={{...big(86, h ? '#FF5A4D' : z ? C.accent : '#fff'), height: 98, lineHeight: '98px'}}>{h ? 'СХВАТИЛИ ЗОЮ' : z ? 'ХОЗЯИН' : 'САРАЙ'}</div><Scene h={232} id="cBa" ground={50} gy="#7F93AC" sky="#0A1226">{[720, 770, 830, 640].map((q, i) => <Fir key={i} x={q} y={188} k={1.05 + 0.3 * rnd(i, 8)} c="#16302C" />)}
    <g transform="translate(330,200)" strokeLinejoin="round"><path d="M-150,0 L-150,-84 L150,-84 L150,0 Z" fill="#54402E" stroke="#0B0F17" strokeWidth={4} />{Array.from({length: 14}, (_, i) => <path key={i} d={`M${-130 + i * 20},-84 L${-130 + i * 20},0`} stroke="#0B0F17" strokeOpacity={0.4} strokeWidth={2.4} />)}<path d="M-172,-80 L-104,-150 L104,-150 L172,-80 Z" fill="#D3DEE9" stroke="#0B0F17" strokeWidth={4} /><path d="M-44,0 L-44,-62 L44,-62 L44,0 Z" fill="#120D0A" stroke="#0B0F17" strokeWidth={4} /><path d="M-40,0 Q-30,-34 -6,-26 Q14,-40 40,0 Z" fill="#C9A24A" /></g>
    {l > 0 && <path d={`M56,150 L${56 + 560 * l},${96} L${56 + 560 * l},226 Z`} fill="#FFE08A" fillOpacity={0.26} />}{l > 0 && <g opacity={cl(l * 3)}><Fig x={40} y={176} k={1.2} coat="#4A3A2C" hat="#2E2620" /><rect x={52} y={142} width={17} height={22} rx={4} fill="#FFE08A" stroke="#0B0F17" strokeWidth={3} /></g>}
    <Fig x={534} y={184} k={1.25} dir={-1} coat="#6E7B45" hat="#7A5A3C" />{fl > 0 && <g transform={`translate(508,180)`}><circle r={24 + 4 * Math.sin(t * 17)} fill="#FF9A3A" fillOpacity={0.25} /><Fire x={0} y={2} t={t} i={1} k={0.36} /></g>}
    {g > 0 && [0, 1].map(i => <GerI key={i} x={900 - (220 + i * 66) * g + i * 130} y={186} k={1.3} dir={-1} />)}</Scene></Panel>);
};
// допрос: пустая строка вместо имени
const Silent: Wg<WK> = ({c}) => {
  const {t, s, o} = useW(c), nm = t >= D.T_IMY - 0.05, k = cl((t - D.T_NEN + 0.02) / 0.22), bl = Math.floor(t * 2) % 2;
  return (<Sheet y={c.y} s={s} o={o} h={350} c="#B9BCC2" r={0.8}><div style={{display: 'flex', justifyContent: 'space-between', borderBottom: '4px solid #1B2233', paddingBottom: 10}}><span style={ink(40)}>НОЧНОЙ ДОПРОС</span><span style={ink(34, '#4A5261')}>28 НА 29 НОЯБРЯ</span></div><div style={{display: 'flex', alignItems: 'flex-end', marginTop: 40, opacity: nm ? 1 : 0.55}}><span style={ink(84)}>ИМЯ:</span><div style={{flex: 1, height: 84, marginLeft: 26, borderBottom: '7px solid #1B2233', position: 'relative'}}>{!k && <div style={{position: 'absolute', left: 14, bottom: 12, width: 9, height: 62, background: bl ? '#1B2233' : 'transparent'}} />}</div></div>{[620, 480].map((w, i) => <div key={i} style={{height: 12, width: w, background: 'rgba(27,34,51,.2)', marginTop: 28, borderRadius: 4}} />)}<RedStamp k={k} text="НЕ НАЗВАЛА" x={470} y={206} w={700} r={-7} sz={88} /></Sheet>);
};
// 29 ноября: только дата, свеча и её слова
const Day29: Wg<WK> = ({c}) => {
  const {t, o} = useW(c), a = cl((t - c.from) / 0.7), q = t >= D.T_ZAP - 0.05, L: [string, number, number][] = [['ЭТО СЧАСТЬЕ —', D.T_Q1, 78], ['УМЕРЕТЬ', D.T_Q2, 78], ['ЗА СВОЙ НАРОД', D.T_Q3, 78]], f = 0.92 + 0.05 * Math.sin(t * 7) + 0.03 * Math.sin(t * 13.3), b = cl((t - D.T_KAZ) / 0.8);
  return (<div style={{position: 'absolute', top: c.y, left: 60, right: 60, height: 400, opacity: o, fontFamily: FONT, textAlign: 'center', textShadow: '0 6px 30px #000, 0 0 4px #000'}}><svg width={140} height={170} style={{position: 'absolute', left: q ? 0 : 410, top: q ? 96 : 210, overflow: 'visible', opacity: a}}><circle cx={70} cy={50} r={86 * f} fill="#FFB45A" fillOpacity={0.13} /><circle cx={70} cy={50} r={46 * f} fill="#FFC531" fillOpacity={0.2} /><path d={`M70,${66 - 58 * f} Q90,44 70,68 Q50,44 70,${66 - 58 * f} Z`} fill="#FFE9A8" /><rect x={56} y={74} width={28} height={92} rx={5} fill="#EFE6D2" /><path d="M70,66 L70,76" stroke="#3A2A20" strokeWidth={4} /></svg>
    {!q && <div style={{opacity: a}}><div style={{...big(98, '#fff')}}>29 НОЯБРЯ 1941</div><div style={{...big(44, 'rgba(255,255,255,.85)'), marginTop: 20, opacity: b}}>ЕЙ БЫЛО 18 ЛЕТ</div></div>}
    {q && <div style={{paddingLeft: 150, paddingTop: 66, textAlign: 'left'}}>{L.map(([l, at, sz], i) => { const k = EO((t - at + 0.05) / 0.6); return <div key={i} style={{...big(sz, i === 2 ? C.accent : '#fff'), fontSize: i === 1 ? 92 : 74, opacity: k, transform: `translateY(${(1 - k) * 16}px)`, marginBottom: 8}}>{i === 0 ? '«' : ''}{l}{i === 2 ? '»' : ''}</div>; })}</div>}</div>);
};
// шесть дней — и контрнаступление
const Six: Wg<WK> = ({c}) => {
  const {t, f, fps, s, o} = useW(c), k = t >= D.T_KON - 0.05, m = Math.max(0, t - D.T_6D - 0.5) * 215, DAY = ['30', '1', '2', '3', '4', '5'];
  return (<Panel y={c.y} s={s} o={o} label={k ? 'ПОД МОСКВОЙ' : 'ЧЕРЕЗ'}><div style={{...big(k ? 70 : 96, k ? '#FF6A5A' : C.accent), height: 104, lineHeight: '104px'}}>{k ? 'КОНТРНАСТУПЛЕНИЕ' : '6 ДНЕЙ'}</div><Sv h={124} mt={2}>{DAY.map((d, i) => { const a = cl(pop(f, fps, D.T_6D + 0.05 + i * 0.22)), l = i === 5; return <g key={d} transform={`translate(${72 + i * 143.2},60) scale(${0.8 + 0.2 * a})`} opacity={0.15 + 0.85 * a}><rect x={-60} y={-56} width={120} height={112} rx={14} fill={l && a > 0.5 ? '#A8342D' : '#E9ECF2'} stroke={l && a > 0.5 ? C.accent : '#0B0F17'} strokeWidth={l ? 6 : 3} /><text y={-28} textAnchor="middle" {...tx(21, l && a > 0.5 ? '#FFE9A8' : '#A8342D')}>{i ? 'ДЕКАБРЯ' : 'НОЯБРЯ'}</text><text y={36} textAnchor="middle" {...tx(58, l && a > 0.5 ? '#fff' : '#1B2233')}>{d}</text></g>; })}</Sv>
    <Sv h={96} mt={8}><Road y={78} w={860} h={30} t={-t} />{[0, 1, 2, 3, 4, 5, 6].map(i => { const x = 900 - m + i * 122; return x < 30 || x > 840 ? null : <g key={i} transform={`translate(${x},${50 + 1.3 * Math.sin(t * 19 + i)}) scale(-1,1)`} opacity={Math.min(cl((x - 30) / 50), cl((840 - x) / 40))}><TankI x={0} y={0} k={1.5} red /></g>; })}</Sv></Panel>);
};
// изба в Пушкине: старик у печи
const Old: Wg<WK> = ({c}) => {
  const {t, s, o} = useW(c), r = t >= D.T_VSH - 0.05, a = EO((t - D.T_VSH + 0.05) / 0.4), b = EO((t - D.T_REC + 0.05) / 0.4), f = 0.7 + 0.3 * Math.sin(t * 8) * Math.sin(t * 3.1);
  return (<Panel y={c.y} s={s} o={o} label={r ? 'СТАРИК РАССКАЗЫВАЕТ' : 'РЯДОМ ГРЕЕТСЯ'}><div style={{position: 'relative'}}><Scene h={330} id="cOl" ground={40} gy="#4A3626" sky="#2A1E18"><rect width={860} height={296} fill="#3A2A20" />{[50, 100, 150, 200, 250].map(q => <path key={q} d={`M0,${q} L860,${q}`} stroke="#1F1612" strokeWidth={5} />)}<circle cx={92} cy={224} r={150 + 14 * f} fill="#FF8A2A" fillOpacity={0.14} />
    <g><rect x={20} y={110} width={150} height={186} rx={6} fill="#D9D2C4" stroke="#0B0F17" strokeWidth={4} /><path d="M52,296 L52,220 Q52,186 95,186 Q138,186 138,220 L138,296 Z" fill="#160E0A" stroke="#0B0F17" strokeWidth={4} /><Fire x={95} y={284} t={t} i={3} k={1.5} /><Fire x={74} y={288} t={t} i={5} k={0.9} /></g>
    <Fig x={246} y={236} k={1.75} coat="#5C4A38" hat="#8C6A48" beard /><Fig x={776} y={236} k={1.75} dir={-1} coat="#6E7B45" hat="#3A4356" /><g transform="translate(730,254) rotate(-8)"><rect x={-26} y={-17} width={52} height={34} rx={4} fill="#E9E0C4" stroke="#0B0F17" strokeWidth={3} /><path d="M0,-17 L0,17" stroke="#0B0F17" strokeWidth={2.4} /></g></Scene>
    {a > 0 && <div style={{position: 'absolute', left: 296, top: 26, width: 420, background: '#F4F1E8', borderRadius: 26, padding: '16px 24px 18px', boxSizing: 'border-box', textAlign: 'left', transform: `scale(${0.6 + 0.4 * a})`, transformOrigin: '0% 90%', opacity: a, boxShadow: '0 10px 30px rgba(0,0,0,.5)'}}><div style={ink(46)}>«ЕЁ ВЕШАЛИ,</div><div style={{...ink(46, '#A8342D'), opacity: b, marginTop: 4}}>А ОНА РЕЧЬ</div><div style={{...ink(46, '#A8342D'), opacity: b, marginTop: 4}}>ГОВОРИЛА»</div><div style={{position: 'absolute', left: -22, bottom: 26, width: 0, height: 0, borderTop: '16px solid transparent', borderBottom: '16px solid transparent', borderRight: '28px solid #F4F1E8'}} /></div>}</div></Panel>);
};
// ночная дорога в Петрищево
const Walk: Wg<WK> = ({c}) => {
  const {t, s, o} = useW(c), m = (t - c.from) * 150, p = t >= D.T_PES - 0.05, v = t >= D.T_VPE - 0.05;
  return (<Panel y={c.y} s={s} o={o} label={v ? 'ПЕШКОМ, НОЧЬЮ' : 'ТОЙ ЖЕ НОЧЬЮ'}><div style={{...big(86, v ? C.accent : '#fff'), height: 98, lineHeight: '98px'}}>{v ? 'В ПЕТРИЩЕВО' : p ? 'ПЕШКОМ' : 'ЛИДОВ УХОДИТ'}</div><Scene h={222} id="cWa" ground={54} gy="#8FA3BC"><circle cx={690} cy={48} r={27} fill="#F4F1E8" /><circle cx={690} cy={48} r={56} fill="#F4F1E8" fillOpacity={0.1} />{Array.from({length: 9}, (_, i) => { const x = ((i * 118 - m * 0.45) % 1062 + 1062) % 1062 - 100; return <Fir key={i} x={x} y={174} k={0.86 + 0.3 * rnd(i, 12)} c="#1B3532" />; })}{Array.from({length: 18}, (_, i) => { const x = 392 - i * 26 - (m % 26); return x < 0 ? null : <ellipse key={i} cx={x} cy={204 + (i % 2) * 7} rx={6} ry={3} fill="#4F6480" fillOpacity={1 - i / 20} />; })}{Array.from({length: 5}, (_, i) => { const x = ((i * 240 - m * 1.35) % 1200 + 1200) % 1200 - 140; return <Fir key={'f' + i} x={x} y={244} k={1.25} c="#142A28" />; })}<Fig x={420} y={156 - 5 * Math.abs(Math.sin(t * 8.5))} k={1.5} coat="#6E7B45" hat="#3A4356" pack /></Scene></Panel>);
};
// партизаны вспоминают встречу в лесу
const Meet: Wg<WK> = ({c}) => {
  const {t, s, o} = useW(c), g = EO((t - D.T_LS2) / 1.4), n = t >= D.T_NAZ - 0.05, a = EO((t - D.T_TAN + 0.08) / 0.35), d = t >= D.T_DEV - 0.05;
  return (<Panel y={c.y} s={s} o={o} label={n ? 'ОНА НАЗВАЛАСЬ' : 'ПАРТИЗАНЫ ВСПОМИНАЮТ'}><div style={{...big(a > 0 ? 100 : 74, a > 0 ? C.accent : '#fff'), height: 104, lineHeight: '104px'}}>{a > 0 ? 'ТАНЕЙ' : d ? 'ДЕВУШКА В ЛЕСУ' : 'ВСТРЕЧА В ЛЕСУ'}</div><Scene h={226} id="cMe" ground={56} gy="#93A7C0" sky="#13203C">{[30, 96, 170, 420, 486, 560, 760, 826].map((q, i) => <Fir key={i} x={q} y={182} k={1.12 + 0.35 * rnd(i, 14)} c={i % 2 ? '#1F3B38' : '#27483F'} />)}<Fig x={236} y={168} k={1.5} coat="#7A5A3C" hat="#3A2E26" pack /><Fig x={304} y={176} k={1.5} coat="#4A5A48" hat="#7A5A3C" beard />
    {g > 0 && <Fig x={760 - 170 * g} y={170 - (g < 0.97 ? 4 * Math.abs(Math.sin(t * 9)) : 0)} k={1.5} dir={-1} coat="#C93A30" hat="#7A5A3C" pack o={cl(g * 3)} />}{a > 0 && <g transform={`translate(566,62) scale(${Easing2(cl(a))})`}><path d="M-112,-44 L112,-44 Q130,-44 130,-26 L130,20 Q130,38 112,38 L42,38 L24,64 L10,38 L-112,38 Q-130,38 -130,20 L-130,-26 Q-130,-44 -112,-44 Z" fill="#F4F1E8" stroke="#0B0F17" strokeWidth={4} /><text y={18} textAnchor="middle" {...tx(56, '#A8342D')}>«ТАНЯ»</text></g>}</Scene></Panel>);
};
// блокнот Лидова: имя выводится карандашом
const Note: Wg<WK> = ({c}) => {
  const {t, s, o} = useW(c), u = IO((t - D.T_ETO + 0.75) / 1.5), W0 = 520;
  return (<Sheet y={c.y} s={s} o={o} h={370} w={800} c="#F1EBDA" r={-1.6}><svg width={732} height={330} style={{overflow: 'visible'}}>{Array.from({length: 16}, (_, i) => <g key={i}><circle cx={16 + i * 46.6} cy={6} r={7} fill="#0B1220" /><path d={`M${16 + i * 46.6},6 q-9,-26 6,-30`} stroke="#8C96A8" strokeWidth={6} fill="none" strokeLinecap="round" /></g>)}{[0, 1, 2, 3, 4].map(i => <path key={i} d={`M0,${86 + i * 58} L732,${86 + i * 58}`} stroke="#B9C3D6" strokeWidth={2.4} />)}<text x={6} y={74} {...tx(34, '#6B5A3A', 800)}>БЛОКНОТ ЛИДОВА</text><defs><clipPath id="cNt"><rect x={90} y={84} width={W0 * u + 4} height={190} /></clipPath></defs><g clipPath="url(#cNt)"><text x={96} y={238} {...tx(168, '#23407A')} fontStyle="italic" letterSpacing={4}>Таня</text></g><path d={`M100,276 Q300,${268} ${100 + 470 * cl((u - 0.86) / 0.14)},272`} stroke="#A8342D" strokeWidth={9} fill="none" strokeLinecap="round" opacity={u > 0.87 ? 1 : 0} />
    <g transform={`translate(${96 + W0 * u},${206 + 26 * Math.sin(t * 17) * (u > 0.02 && u < 0.98 ? 1 : 0)}) rotate(-42)`}><rect x={22} y={-12} width={150} height={24} rx={5} fill="#FFC531" stroke="#0B0F17" strokeWidth={4} /><path d="M22,-12 L-8,0 L22,12 Z" fill="#E9C99A" stroke="#0B0F17" strokeWidth={4} strokeLinejoin="round" /><path d="M2,-4 L-8,0 L2,4 Z" fill="#23407A" /></g></svg></Sheet>);
};
// газетная полоса: рисованная схема, не копия номера
const News: React.FC<{y: number; s: number; o: number; date: string; t: number; ph: number; children: React.ReactNode}> = ({y, s, o, date, t, ph, children}) => (<Sheet y={y} s={s} o={o} h={400} c="#E9E4D6" r={-1.4}><div style={{display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', borderBottom: '6px solid #1B2233', paddingBottom: 6}}><span style={{...ink(76), letterSpacing: 8}}>ПРАВДА</span><span style={ink(28, '#A8342D')}>{date}</span></div>{children}<div style={{display: 'flex', gap: 20, marginTop: 14}}>{[0, 1, 2, 3].map(i => <div key={i} style={{flex: 1}}>{[0, 1, 2, 3, 4, 5].map(q => <div key={q} style={{height: 7, marginBottom: 7, width: `${(q === 5 ? 60 : 92 + 8 * rnd(i, q)) * cl((t - ph) * 3 - i * 0.4 - q * 0.1)}%`, background: 'rgba(27,34,51,.42)'}} />)}</div>)}</div></Sheet>);
const Paper: Wg<WK> = ({c}) => { const {t, f, fps, s, o} = useW(c), a = pop(f, fps, D.T_OCH - 0.05), b = pop(f, fps, tw('«Таня»') - 0.05); return (<News y={c.y} s={s} o={o} date="27 ЯНВАРЯ 1942" t={t} ph={D.T_27 + 0.25}><div style={{...ink(32, '#4A5261'), textAlign: 'center', marginTop: 12, opacity: 0.14 + 0.86 * cl(a)}}>ОЧЕРК П. ЛИДОВА</div><div style={{...ink(128), textAlign: 'center', letterSpacing: 10, opacity: cl(b), transform: `scale(${1.35 - 0.35 * cl(b)})`, lineHeight: 1.05}}>ТАНЯ</div></News>); };
const Paper2: Wg<WK> = ({c}) => { const {t, f, fps, s, o} = useW(c), a = pop(f, fps, D.T_18F + 0.6), b = pop(f, fps, D.T_IM2 - 0.05); return (<News y={c.y} s={s} o={o} date="18 ФЕВРАЛЯ 1942" t={t} ph={D.T_18F + 0.4}><div style={{...ink(64), textAlign: 'center', marginTop: 12, opacity: cl(a)}}>КТО БЫЛА ТАНЯ</div><div style={{textAlign: 'center', marginTop: 8, height: 88}}><span style={{display: 'inline-block', background: '#C93A30', color: '#fff', fontFamily: FONT, fontWeight: 900, fontSize: 50, padding: '10px 22px', borderRadius: 8, whiteSpace: 'nowrap', opacity: cl(b), transform: `scale(${1.3 - 0.3 * cl(b)})`}}>ЗОЯ КОСМОДЕМЬЯНСКАЯ</span></div></News>); };
// очерк читают по радио — и о девушке узнаёт страна
const Radio: Wg<WK> = ({c}) => {
  const {t, s, o} = useW(c), v = t >= D.T_STR - 0.05, u = EO((t - D.T_RAD) / 3.2), N = 15;
  return (<Panel y={c.y} s={s} o={o} label={v ? 'О ДЕВУШКЕ УЗНАЁТ' : 'ОЧЕРК ЧИТАЮТ'}><div style={{...big(94, v ? C.accent : '#fff'), height: 104, lineHeight: '104px'}}>{v ? 'ВСЯ СТРАНА' : 'ПО РАДИО'}</div><Sv h={222} mt={6}><g transform="translate(430,96)"><path d="M-30,96 L-10,20 L10,20 L30,96 Z" fill="#3A4356" stroke="#0B0F17" strokeWidth={4} /><path d="M-66,-24 L18,-62 L18,34 L-66,2 Z" fill="#5A6476" stroke="#0B0F17" strokeWidth={5} strokeLinejoin="round" transform="translate(-16,0)" /><path d="M66,-24 L-18,-62 L-18,34 L66,2 Z" fill="#8C96A8" stroke="#0B0F17" strokeWidth={5} strokeLinejoin="round" transform="translate(16,0)" /><circle cy={-12} r={17} fill="#E2382C" stroke="#0B0F17" strokeWidth={4} /></g><Rad x={322} y={84} t={t} dir={-1} /><Rad x={538} y={84} t={t} dir={1} />
    {Array.from({length: N}, (_, i) => { const d = Math.abs(i - 7) / 7, k = cl(u * 1.6 - d); return <path key={i} d={MAN(0, 0)} transform={`translate(${12 + i * 56},${150 - 6 * Math.sin(k * Math.PI)}) scale(1.6,1.62)`} fill={k > 0.5 ? C.accent : '#E9EEF5'} opacity={i > 5 && i < 9 ? 0 : 0.16 + 0.84 * k} />; })}</Sv></Panel>);
};
// страна знает о ней, но не знает, кто она
const Who: Wg<WK> = ({c}) => {
  const {t, s, o} = useW(c), n = t >= D.T_NIK - 0.05, k = EO((t - D.T_KTO + 0.05) / 0.5);
  return (<Frame y={c.y} s={s} o={o} h={380}><div style={{width: 290, height: 324, flex: 'none', borderRadius: 18, border: `7px solid ${C.accent}`, boxSizing: 'border-box', background: '#1B2740', overflow: 'hidden'}}><svg width="100%" height="100%" viewBox="0 0 200 224"><path d="M18,224 Q22,158 74,146 L126,146 Q178,158 182,224 Z" fill="#0B1220" /><path d="M100,40 a42,48 0 1,0 0.01,0 Z" fill="#0B1220" /><path d="M52,104 Q44,28 100,26 Q156,28 148,104 Q152,126 138,128 L134,80 L66,80 L62,128 Q48,126 52,104 Z" fill="#0B1220" /><text x={100} y={142} textAnchor="middle" {...tx(118 + 7 * Math.sin(t * 4), C.accent)}>?</text></svg></div><div style={{flex: 1, textAlign: 'left'}}><div style={{...big(74, '#fff'), opacity: k}}>КТО ОНА?</div><div style={{height: 5, width: 200 * k, background: C.accent, borderRadius: 3, margin: '20px 0'}} /><div style={{...big(50, C.accent), opacity: n ? 1 : 0}}>НЕ ЗНАЕТ</div><div style={{...big(50, C.accent), opacity: n ? 1 : 0, marginTop: 6}}>НИКТО</div></div></Frame>);
};
// три недели — и «Таня» превращается в «Зою»
const Weeks: Wg<WK> = ({c}) => {
  const {t, s, o} = useW(c), u = cl((t - D.T_3W - 0.1) / 1.5), fl = cl((t - D.T_NAH - 0.1) / 0.55), z = fl > 0.5;
  return (<Panel y={c.y} s={s} o={o} label="НАСТОЯЩЕЕ ИМЯ НАХОДЯТ"><div style={{height: 176, display: 'flex', alignItems: 'center', justifyContent: 'center'}}><div style={{...big(164, z ? C.accent : 'rgba(255,255,255,.6)'), letterSpacing: 8, transform: `scaleY(${Math.max(0.04, Math.abs(1 - 2 * fl))})`}}>{z ? 'ЗОЯ' : 'ТАНЯ'}</div></div><Sv h={66} mt={6}>{Array.from({length: 21}, (_, i) => { const k = cl(u * 21 - i); return <rect key={i} x={6 + i * 40.6 + Math.floor(i / 7) * 3} y={8} width={33} height={48} rx={7} fill={k > 0.5 ? C.accent : '#3A4356'} stroke="#0B0F17" strokeWidth={2.5} />; })}</Sv><div style={{...big(42, '#fff'), marginTop: 6}}>ЧЕРЕЗ ТРИ НЕДЕЛИ</div></Panel>);
};
// указ: Золотая Звезда посмертно
const Hero: Wg<WK> = ({c}) => {
  const {t, f, fps, s, o} = useW(c), a = pop(f, fps, D.T_PSM - 0.05), b = pop(f, fps, D.T_GER - 0.05), p = t >= D.T_PER - 0.05, k = pop(f, fps, D.T_PER - 0.05), z = 1.02 + 0.06 * cl((t - c.from) / (c.to - c.from)), gl = (t * 0.45) % 1, zi = pop(f, fps, tw('Зое Космодемьянской') - 0.05), d0 = cl((D.T_PSM + 0.05 - t) / 0.22);
  return (<Frame y={c.y} s={s} o={o} w={920} h={400}><Face k="zoya" col={C.accent} z={z} w={290} h={330} /><div style={{flex: 1, textAlign: 'center', position: 'relative', height: 330}}>{d0 > 0 && <div style={{position: 'absolute', left: 0, right: 0, top: 28, opacity: d0}}><div style={{...big(118, '#fff')}}>УКАЗ</div><div style={{...big(42), marginTop: 8}}>16 ФЕВРАЛЯ 1942</div><div style={{height: 5, width: 180 * cl((t - c.from) / 0.8), background: C.accent, borderRadius: 3, margin: '20px auto 18px'}} /><div style={{...big(34, '#fff'), opacity: cl(zi), transform: `translateX(${(1 - cl(zi)) * 30}px)`}}>ЗОЕ КОСМОДЕМЬЯНСКОЙ</div></div>}<div style={{opacity: 1 - d0}}><svg width={530} height={158} style={{overflow: 'visible'}}><g transform={`translate(265,84) scale(${0.3 + 0.7 * cl(b)})`} opacity={0.12 + 0.88 * cl(b)}>{Array.from({length: 12}, (_, i) => <path key={i} d="M0,-84 L0,-104" transform={`rotate(${i * 30 + t * 14})`} stroke={C.accent} strokeWidth={6} strokeLinecap="round" strokeOpacity={0.7} />)}<path d={star(72)} fill="#E9B52B" stroke="#7A5410" strokeWidth={4} strokeLinejoin="round" />{[0, 1, 2, 3, 4].map(i => <path key={i} d={`M0,0 L0,-72 L${17.8},${-24.5} Z`} transform={`rotate(${i * 72})`} fill="#FFE08A" fillOpacity={0.55} />)}<path d="M-26,-62 L-6,-62 L26,40 L6,40 Z" fill="#fff" fillOpacity={0.35 * Math.sin(gl * Math.PI)} transform={`translate(${-60 + 120 * gl},0)`} clipPath="none" opacity={0} /></g></svg>
    {!p ? <div><div style={{...big(56, '#fff'), marginTop: 4, opacity: 0.2 + 0.8 * cl(b)}}>ГЕРОЙ</div><div style={{...big(37), marginTop: 6, opacity: 0.2 + 0.8 * cl(b)}}>СОВЕТСКОГО СОЮЗА</div><div style={{display: 'inline-block', marginTop: 14, background: '#A8342D', color: '#fff', fontFamily: FONT, fontWeight: 900, fontSize: 32, padding: '7px 24px', borderRadius: 10, opacity: cl(a), transform: `scale(${0.7 + 0.3 * cl(a)})`}}>ПОСМЕРТНО</div></div> : <div style={{opacity: cl(k), transform: `scale(${0.8 + 0.2 * k})`}}><div style={{...big(84), marginTop: 2}}>ПЕРВАЯ</div><div style={{...big(38, '#fff'), marginTop: 6}}>ИЗ ЖЕНЩИН</div><div style={{...big(38, '#fff'), marginTop: 6}}>ЗА ЭТУ ВОЙНУ</div></div>}</div></div></Frame>);
};
const WGT: Record<WK, Wg<WK>> = {hook: Hook, vol: Vol, zoya: Zoya, three: Three, order: Order, letter: Letter, cross: Cross, ten: Ten, trio: Trio, fire3: Fire3, split: Split, choice: Choice, barn: Barn, silent: Silent, day29: Day29, six: Six, old: Old, walk: Walk, meet: Meet, note: Note, paper: Paper, radio: Radio, who: Who, weeks: Weeks, hero: Hero, paper2: Paper2};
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

// финал без вопроса: её письмо, счёт дней — и настоящее имя
export const Finale: React.FC = () => {
  const {t, f, fps} = useT();
  if (t < FIN_T) return null;
  const F2 = PHOTOS.petr ? D.T_81 - 0.05 : FIN2_T, p1 = t < FIN2_T, p3 = t >= FIN3_T, a = pop(f, fps, FIN_T), o1 = Math.min(1, (FIN2_T - t) / 0.25), o2 = Math.min(1, (t - F2) / 0.25, (FIN3_T - t) / 0.25), d1 = EO((t - F2 - 0.05) / (PHOTOS.petr ? 0.5 : 1.0)), d2 = EO((t - D.T_81 - 0.2) / 1.4), n1 = pop(f, fps, FIN3_T), n2 = pop(f, fps, D.FIN4_T + 0.15), n3 = pop(f, fps, D.LAST_E + 0.1), st = EO((t - FIN3_T - 0.35) / 0.35);
  const Q: [string, number][] = [['Вернусь с задания,', D.T_VER], ['так приеду погостить', D.T_TAK], ['домой.', D.T_DOM]];
  const row = (k: number): React.CSSProperties => ({transform: `scale(${0.8 + 0.2 * k})`, opacity: Math.min(1, k), whiteSpace: 'nowrap'});
  return (<div style={{position: 'absolute', top: 290, left: 0, right: 0, fontFamily: FONT, fontWeight: 900}}>
    {p1 && <div style={{display: 'flex', justifyContent: 'center', opacity: o1}}><div style={{width: 900, height: 470, boxSizing: 'border-box', background: '#F1EBDA', borderRadius: 12, padding: '26px 48px', transform: `rotate(-1.2deg) scale(${0.75 + 0.25 * a})`, boxShadow: '0 20px 70px rgba(0,0,0,.7)', backgroundImage: 'repeating-linear-gradient(180deg, transparent 0 82px, rgba(80,110,170,.32) 82px 85px)'}}><div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline'}}><span style={ink(34, '#6B5A3A', 800)}>ПОСЛЕДНЕЕ ПИСЬМО МАМЕ</span><span style={ink(30, '#A8342D', 800)}>17.11.1941</span></div><div style={{marginTop: 48, position: 'relative'}}>{t < D.T_VER + 0.4 && <svg width={800} height={280} style={{position: 'absolute', left: 0, top: 0, opacity: cl((D.T_VER + 0.3 - t) / 0.5)}}>{[690, 740, 520].map((w, i) => { const v = cl((t - FIN_T - 0.15) / 0.62 - i); return v <= 0 ? null : <path key={i} d={'M' + Array.from({length: Math.max(2, Math.ceil(w * v / 10))}, (_, q) => `${8 + q * 10},${(44 + i * 85 + 12 * Math.sin(q * 1.9 + i) * (0.5 + 0.5 * rnd(q, i + 3)) * (rnd(Math.floor(q / 5), i + 9) < 0.16 ? 0 : 1)).toFixed(1)}`).join('L')} fill="none" stroke="#23407A" strokeOpacity={0.5} strokeWidth={5} strokeLinejoin="round" strokeLinecap="round" />; })}</svg>}{Q.map(([l, at], i) => { const w = cl((t - at + 0.05) / (i === 2 ? 0.5 : 1.0)); return <div key={i} style={{height: 94, clipPath: `inset(-10px ${(1 - w) * 100}% -20px 0)`}}><span style={{...ink(62, '#23407A', 700), fontStyle: 'italic'}}>{i === 0 ? '«' : ''}{l}{i === 2 ? '»' : ''}</span></div>; })}</div></div></div>}
    {t >= F2 && !p3 && <div style={{display: 'flex', justifyContent: 'center', opacity: o2}}><div style={{width: 940, background: 'rgba(8,12,22,.92)', border: '2px solid rgba(255,255,255,.14)', borderRadius: 26, padding: '26px 20px 24px', boxSizing: 'border-box', textAlign: 'center'}}><div style={{display: 'flex', justifyContent: 'center', alignItems: 'baseline', gap: 26}}><div style={{...big(80, '#FF6A5A')}}>12 ДНЕЙ</div><div style={{...big(104), opacity: 0.13 + 0.87 * cl((t - D.T_81) / 0.35), width: 470, textAlign: 'left', fontVariantNumeric: 'tabular-nums'}}>+ {t < D.T_81 ? 81 : Math.max(1, Math.round(81 * EO((t - D.T_81 - 0.1) / 0.9)))} <span style={{fontSize: 58}}>ДЕНЬ</span></div></div>
      <svg width={900} height={262} style={{overflow: 'visible', marginTop: 14}}><g transform="translate(0,36)"><path d="M90,96 L810,96" stroke="#3A4356" strokeWidth={16} strokeLinecap="round" /><path d={`M90,96 L${90 + 93 * d1},96`} stroke="#FF6A5A" strokeWidth={16} strokeLinecap="round" />{t >= D.T_81 && <path d={`M183,96 L${183 + 627 * d2},96`} stroke={C.accent} strokeWidth={16} strokeLinecap="round" />}
        {[[90, '17 НОЯБРЯ', 'ПИСЬМО', 1, '#E9EEF5'], [183, '29 НОЯБРЯ', 'КАЗНЬ', cl((d1 - 0.9) * 10), '#FF6A5A'], [810, '18 ФЕВРАЛЯ', 'ИМЯ', cl((d2 - 0.95) * 20), C.accent]].map(([x, l, m, k, col], i) => <g key={i} transform={`translate(${x},96)`} opacity={0.2 + 0.8 * (k as number)}><circle r={24} fill="#0B1220" stroke={col as string} strokeWidth={9} /><text x={i === 1 ? -22 : 0} y={i === 1 ? -80 : 72} textAnchor={i === 1 ? 'start' : 'middle'} {...tx(29, '#fff')}>{l as string}</text><text x={i === 1 ? -22 : 0} y={i === 1 ? -44 : 110} textAnchor={i === 1 ? 'start' : 'middle'} {...tx(32, col as string)}>{m as string}</text></g>)}</g></svg></div></div>}
    {p3 && <div style={{textAlign: 'center', textShadow: '0 6px 30px #000, 0 0 4px #000', marginTop: -32}}><div style={{...row(n1), position: 'relative', display: 'inline-block'}}><span style={{fontSize: 62, color: 'rgba(255,255,255,.85)'}}>ЕЁ ЗВАЛИ НЕ ТАНЯ</span><div style={{position: 'absolute', right: -8, top: '50%', height: 12, width: 208 * st, background: '#E2382C', borderRadius: 7, transform: 'translateY(-12px) rotate(-5deg)', transformOrigin: '100% 50%'}} /></div>
      <div style={{display: 'flex', justifyContent: 'center', marginTop: 20, ...row(pop(f, fps, FIN3_T + 0.25))}}><div style={{boxShadow: '0 18px 60px rgba(0,0,0,.7)', borderRadius: 18}}><Face k="zoya" col={C.accent} z={1.02 + 0.05 * cl((t - FIN3_T) / 5)} w={356} h={392} /></div></div>
      <div style={{...row(n2), marginTop: 20, display: 'flex', justifyContent: 'center', alignItems: 'baseline', gap: 26}}><span style={{fontSize: 62, color: '#fff'}}>ЕЁ ЗВАЛИ</span><span style={{fontSize: 200, color: C.accent, lineHeight: 1.0, letterSpacing: 4}}>ЗОЯ</span></div><div style={{display: 'inline-block', marginTop: 12, background: C.sov, border: '3px solid rgba(255,255,255,.85)', borderRadius: 60, padding: '10px 36px', fontSize: 34, color: '#fff', boxShadow: '0 10px 40px rgba(0,0,0,.6)', textShadow: 'none', ...row(n3)}}>ЗОЯ КОСМОДЕМЬЯНСКАЯ, 1923 – 1941</div></div>}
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
