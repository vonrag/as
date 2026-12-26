import React from 'react';
import {spring, useCurrentFrame, useVideoConfig, staticFile, Img} from 'remotion';
import {C, FONT, PORTRAITS, PHOTOS, W, H} from './theme';
import {dateAt, CALLS, Call, WK, PLATES, FIN_T, FIN2_T, FIN3_T, SNOW_TL, RAIN_TL, GAP_TL, DAY_K, tw, hookU, hookDay, T_TY, T_STR, T_SEV, T_YUG, T_VTR, T_TNK, T_80, T_50, T_3D, T_NOS, T_25, T_NEV2, T_SB, T_PAN, T_57, T_6, T_PZ, T_KZ, T_4, T_ZV, T_PUT, T_TRI, T_BR, T_VYR, T_780, T_POL, T_28, T_14, T_16, T_OB, T_CE} from './data';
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
const Card: React.FC<{c: Extract<Call, {k: 'card'}>}> = ({c}) => {
  const {t, f, fps} = useT();
  const s = pop(f, fps, c.from);
  const has = c.portrait && PORTRAITS[c.portrait];
  return (
    <div style={{position: 'absolute', top: c.y ?? 560, left: 80, right: 150, display: 'flex', alignItems: 'center', gap: 28, transform: `translateY(${(1 - s) * 40}px)`, opacity: Math.min(1, s) * Math.min(1, (c.to - t) / 0.25)}}>
      <div style={{width: 150, height: 150, borderRadius: 75, border: `7px solid ${C.accent}`, overflow: 'hidden', flex: 'none', background: '#1B2740', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
        {has ? <Img src={staticFile(`portraits/${c.portrait}.jpg`)} style={{width: '100%', height: '100%', objectFit: 'cover', filter: 'grayscale(1)'}} /> : <span style={{fontFamily: FONT, fontWeight: 900, fontSize: 70, color: '#fff'}}>{c.who}</span>}
      </div>
      <div style={{flex: 1, background: 'rgba(8,12,22,.88)', borderRadius: 22, padding: '20px 28px', boxShadow: '0 10px 40px rgba(0,0,0,.5)'}}>
        <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 40, color: '#fff', lineHeight: 1.12}}>{c.text}</div>
        <div style={{fontFamily: FONT, fontWeight: 800, fontSize: 28, color: C.accent, marginTop: 8}}>{c.name}</div>
      </div>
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
// хук: заслон на дороге к столице тает день за днём
const Hook: Wg<WK> = ({c}) => {
  const {t, s, o} = useW(c), u = hookU(t), left = Math.max(1, Math.round(12 - 11.4 * u)), L = 800, end = t >= tw('почти без') - 0.05;
  return (<Panel y={c.y} s={Math.max(0.94, s)} o={o} label="ДОРОГА НА МОСКВУ">
    <div style={big(end ? 80 : 92, end ? '#FF5A4D' : C.accent)}>{end ? 'ПОЧТИ БЕЗ ВОЙСК' : `ДЕНЬ ${hookDay(t)}`}</div>
    <svg width={L} height={150} style={{display: 'block', margin: '10px auto 0'}}><Road y={98} w={L} t={t} h={46} />
      {Array.from({length: 12}, (_, i) => { const on = i >= 12 - left; return <g key={i} transform={`translate(${108 + i * 52},${i % 2 ? 62 : 48})`} opacity={on ? 1 : 0.16}><path d="M-16,30 L-16,6 Q-16,-6 0,-6 Q16,-6 16,6 L16,30 Z" fill={on ? '#C93A30' : '#8C96A8'} stroke={on ? '#FFB3A8' : 'none'} strokeWidth={3} /><path d="M-13,-12 Q-13,-26 0,-26 Q13,-26 13,-12 Z" fill={on ? '#FFB3A8' : '#8C96A8'} /></g>; })}
      <TankI x={34 + 30 * u} y={66} k={1.15} /><path d={`M${L - 62},78 l0,-34 l12,-12 l12,12 l0,34 Z M${L - 54},32 l4,-22 l4,22 Z`} fill={C.accent} /><text x={4} y={146} {...tx(24, 'rgba(255,255,255,.75)', 800)}>НЕМЦЫ</text><text x={L - 4} y={146} textAnchor="end" {...tx(24, C.accent)}>МОСКВА</text></svg>
  </Panel>);
};
const SPIR = (a0: number) => 'M' + Array.from({length: 46}, (_, i) => { const a = a0 + i * 0.16, r = 14 + i * 2.05; return `${(Math.cos(a) * r).toFixed(1)},${(Math.sin(a) * r).toFixed(1)}`; }).join('L');
const Typhoon: Wg<WK> = ({c}) => {
  const {f, fps, t, s, o} = useW(c), k = pop(f, fps, T_TY - 0.05);
  return (<Panel y={c.y} s={s} o={o} label="НЕМЕЦКАЯ ОПЕРАЦИЯ"><div style={{display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 34, marginTop: 8}}>
    <svg width={230} height={230} viewBox="-115 -115 230 230"><g transform={`rotate(${t * 190})`}>{[0, 1, 2].map(i => <path key={i} d={SPIR(i * 2.094)} fill="none" stroke={i ? '#C3CAD6' : C.accent} strokeWidth={13} strokeLinecap="round" />)}</g><circle r={11} fill="#fff" /></svg>
    <div style={{textAlign: 'left', width: 520}}><div style={{...big(92), opacity: Math.max(0.1, cl(k)), transform: `scale(${0.8 + 0.2 * k})`, transformOrigin: '0 50%'}}>«ТАЙФУН»</div><div style={{...big(34, '#fff'), marginTop: 12}}>ЦЕЛЬ — МОСКВА</div></div></div></Panel>);
};
// самые сильные армии стоят поперёк шоссе
const Sector: Wg<WK> = ({c}) => {
  const {f, fps, t, s, o} = useW(c);
  return (<Panel y={c.y} s={s} o={o} label="САМЫЕ СИЛЬНЫЕ АРМИИ"><svg width={820} height={226} style={{display: 'block', margin: '14px auto 0'}}><Road y={113} w={820} t={t} h={52} />
    {['19-я', '16-я'].map((n, i) => { const q = pop(f, fps, T_STR + 0.15 + i * 0.3), y = i ? 170 : 56; return <g key={n} transform={`translate(430,${y}) scale(${Math.max(0.01, q)})`}><rect x={-150} y={-44} width={300} height={88} rx={16} fill="#A8342D" stroke="#FFB3A8" strokeWidth={5} /><text y={15} textAnchor="middle" {...tx(40)}>{n} АРМИЯ</text></g>; })}
    <TankI x={86 + 12 * Math.sin(t * 5)} y={112} k={1.5} /><path d="M190,113 L250,113 M232,96 L252,113 L232,130" stroke={C.accent} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" /><text x={806} y={78} textAnchor="end" {...tx(26, C.accent)}>К МОСКВЕ</text></svg></Panel>);
};
const Pincer: Wg<WK> = ({c}) => {
  const {f, fps, t, s, o} = useW(c), a = pop(f, fps, T_SEV - 0.05), b = pop(f, fps, T_YUG - 0.05);
  const box = (k: number, dir: string, n: string, g: string, up: boolean) => <div style={{width: 392, height: 232, borderRadius: 18, boxSizing: 'border-box', padding: '16px 18px', background: 'rgba(255,255,255,.07)', border: `3px solid ${k > 0.5 ? '#C3CAD6' : 'rgba(255,255,255,.14)'}`, display: 'flex', gap: 12, alignItems: 'center', opacity: Math.max(0.15, cl(k)), transform: `scale(${0.86 + 0.14 * k})`}}>
    <svg width={118} height={196} viewBox="-59 -98 118 196"><g transform={up ? '' : 'scale(1,-1)'}><path d={`M-34,-70 C40,-70 40,-10 14,${20 + 6 * Math.sin(t * 6)}`} fill="none" stroke="#C3CAD6" strokeWidth={22} strokeLinecap="round" /><path d={`M-14,${10 + 6 * Math.sin(t * 6)} L36,${18 + 6 * Math.sin(t * 6)} L0,${58 + 6 * Math.sin(t * 6)} Z`} fill="#C3CAD6" /></g></svg>
    <div style={{textAlign: 'left'}}><div style={big(26, C.accent)}>{dir}</div><div style={{...big(74, '#fff'), marginTop: 6}}>{n}</div><div style={{...big(24, 'rgba(255,255,255,.75)'), marginTop: 8, lineHeight: 1.2}}>ТАНКОВАЯ<br />ГРУППА</div><div style={{...big(21, C.accent), marginTop: 8}}>{g}</div></div></div>;
  return (<Panel y={c.y} s={s} o={o} label="В ОБХОД ШОССЕ"><div style={{display: 'flex', gap: 18, justifyContent: 'center', marginTop: 16}}>{box(a, 'С СЕВЕРА', '3-я', 'ДУХОВЩИНА', true)}{box(b, 'С ЮГА', '4-я', 'РОСЛАВЛЬ', false)}</div></Panel>);
};
// силы на участках прорыва: люди втрое, танки в 8,5 раза
const Ratio: Wg<WK> = ({c}) => {
  const {f, fps, t, s, o} = useW(c), a = pop(f, fps, T_VTR - 0.05), t8 = tw('восемь с'), n = 8.5 * cl((t - T_TNK - 0.4) / (tw('половиной') + 0.2 - T_TNK - 0.4)), b = pop(f, fps, t8 - 0.05);
  const row = (y: number, name: string, k: number, x: string, ours: React.ReactNode, their: React.ReactNode) => <g transform={`translate(0,${y})`}><rect x={0} y={0} width={840} height={136} rx={16} fill="rgba(255,255,255,.06)" /><text x={22} y={36} {...tx(26, 'rgba(255,255,255,.75)')}>{name}</text>{ours}{their}<g transform={`translate(746,76) scale(${Math.max(0.01, k)})`}><text textAnchor="middle" y={22} {...tx(66, C.accent)}>{x}</text></g></g>;
  return (<Panel y={c.y} s={s} o={o} label="УЧАСТКИ ПРОРЫВА"><svg width={840} height={296} style={{display: 'block', margin: '14px auto 0'}}>
    {row(0, 'ЛЮДИ', a, '×3', <path d={MAN(46, 0)} transform="translate(0,54) scale(1.5)" fill="#FF6A5A" />, <g>{[0, 1, 2].map(i => <path key={i} d={MAN(0, 0)} transform={`translate(${250 + i * 70},54) scale(1.5)`} fill="#C9CED8" opacity={cl(pop(f, fps, T_VTR - 0.35 + i * 0.16))} />)}</g>)}
    {row(150, 'ТАНКИ НА ЮГЕ', b, '×8,5', <TankI x={86} y={86} k={1.25} red />, <g>{Array.from({length: 9}, (_, i) => { const v = cl(n - i); return <g key={i} clipPath={i === 8 ? 'url(#halfT)' : undefined}><TankI x={236 + (i % 5) * 92} y={i < 5 ? 56 : 108} k={1.05} o={v > 0.02 ? (i === 8 ? cl(v * 2) : v) : 0} /></g>; })}<defs><clipPath id="halfT"><rect x={400} y={80} width={112} height={60} /></clipPath></defs></g>)}
  </svg></Panel>);
};
// клинья за два дня: 80 и 50 километров
const Wedge: Wg<WK> = ({c}) => {
  const {t, s, o} = useW(c), a = 80 * cl((t - T_80 - 0.1) / 1.5), b = 50 * cl((t - T_50) / 0.95), bar = (n: string, v: number, on: boolean) => <div style={{marginTop: 18, textAlign: 'left', opacity: on ? 1 : 0.25}}><div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end'}}><span style={big(34, '#fff')}>{n}</span><span style={big(66)}>{Math.round(v)} КМ</span></div>
    <svg width={820} height={46} style={{display: 'block', marginTop: 2}}><rect x={0} y={16} width={820} height={18} rx={9} fill="rgba(255,255,255,.12)" /><rect x={0} y={12} width={Math.max(8, v * 9.1)} height={26} rx={8} fill="#C3CAD6" /><path d={`M${v * 9.1 - 4},0 l44,25 l-44,25 Z`} transform="translate(0,-1) scale(1,0.96)" fill="#C3CAD6" stroke="#05080F" strokeWidth={3} /></svg></div>;
  return (<Panel y={c.y} s={s} o={o} label="ПРОШЛИ ЗА ДВА ДНЯ">{bar('ЮЖНЫЙ КЛИН', a, t >= T_80 - 0.1)}{bar('СЕВЕРНЫЙ КЛИН', b, t >= T_50 - 0.1)}</Panel>);
};
// три дня боёв у Холм-Жирковского
const Three: Wg<WK> = ({c}) => {
  const {f, fps, t, s, o} = useW(c), on = t >= T_NOS - 0.05;
  return (<Panel y={c.y} s={s} o={o} label="ХОЛМ-ЖИРКОВСКИЙ"><div style={big(66, on ? '#FF5A4D' : C.accent)}>{on ? 'НЕ ОСТАНОВИТЬ' : 'ТРИ ДНЯ БОЁВ'}</div><div style={{display: 'flex', gap: 18, justifyContent: 'center', marginTop: 16}}>{[3, 4, 5].map((d, i) => { const k = pop(f, fps, T_3D + i * 0.28); return <div key={d} style={{width: 236, height: 176, borderRadius: 16, boxSizing: 'border-box', background: `rgba(168,52,45,${0.75 * cl(k)})`, border: `4px solid ${k > 0.5 ? '#FFB3A8' : 'rgba(255,255,255,.16)'}`, transform: `scale(${0.86 + 0.14 * k})`, position: 'relative'}}><div style={{...big(52, '#fff'), marginTop: 12}}>{d}</div><div style={big(22, 'rgba(255,255,255,.85)')}>ОКТЯБРЯ</div>
    <svg width={200} height={70} style={{position: 'absolute', left: 14, bottom: 4}}><TankI x={44 + 3 * Math.sin(t * 22 + i)} y={42} red /><g transform="translate(200,0) scale(-1,1)"><TankI x={44} y={42} /></g><circle cx={100} cy={32} r={9 + 7 * Math.abs(Math.sin(t * 9 + i))} fill="#FFB43A" fillOpacity={0.9} /></svg></div>; })}</div></Panel>);
};
// колонна 25 километров
const Column: Wg<WK> = ({c}) => {
  const {t, s, o} = useW(c), n = Math.round(25 * cl((t - T_25 + 0.1) / 0.9)), W0 = 840, on = t >= T_25 - 0.1;
  return (<Panel y={c.y} s={s} o={o} label="КОЛОННА ТАНКОВ И МАШИН"><div style={{...big(on ? 118 : 84), height: 124, lineHeight: '124px'}}>{on ? `${n} КМ` : 'К ЮХНОВУ'}</div><svg width={W0} height={116} style={{display: 'block', margin: '6px auto 0'}}><Road y={66} w={W0} t={-t * 0.4} h={74} />
    {Array.from({length: 9}, (_, i) => { const x = ((i * 104 + t * 150) % 936) - 48; return <g key={i} opacity={cl((x + 40) / 50) * cl((W0 + 30 - x) / 60)}>{i % 3 === 0 ? <TankI x={x} y={66} k={1.25} /> : <g transform={`translate(${x},66)`}><rect x={-38} y={-24} width={46} height={34} rx={4} fill={i % 3 === 1 ? '#8C96A8' : '#A9B1C0'} /><path d="M12,10 L12,-14 L26,-14 L36,0 L36,10 Z" fill="#C9CED8" />{[-24, 22].map(k => <circle key={k} cx={k} cy={12} r={9} fill="#3A4356" stroke="#C9CED8" strokeWidth={3} />)}</g>}</g>; })}
    <path d={`M8,8 L${W0 - 8},8 M8,-2 L8,18 M${W0 - 8},-2 L${W0 - 8},18`} stroke={C.accent} strokeWidth={5} strokeDasharray={`${W0 * cl((t - T_25 + 0.1) / 0.9)} 2000`} /></svg></Panel>);
};
// донесение, которому не поверили
const Report: Wg<WK> = ({c}) => {
  const {f, fps, t, s, o} = useW(c), a = pop(f, fps, T_NEV2 - 0.05), b = pop(f, fps, T_PAN + 0.05), p2 = t >= T_SB - 0.05, k = cl((t - T_SB + 0.05) / 0.35), nm = cl((t - tw('Сбытова') + 0.1) / 0.3);
  return (<div style={{position: 'absolute', top: c.y, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: o}}><div style={{width: 820, height: 348, boxSizing: 'border-box', position: 'relative', transform: `scale(${0.7 + 0.3 * s}) rotate(-1.2deg)`, background: '#E9E0C4', borderRadius: 8, padding: '22px 34px', boxShadow: '0 18px 60px rgba(0,0,0,.65)', color: '#1B2233', fontFamily: FONT, backgroundImage: 'repeating-linear-gradient(180deg, transparent 0 57px, rgba(27,34,51,.12) 57px 59px)'}}>
    <div style={{display: 'flex', justifyContent: 'space-between', borderBottom: '4px solid #1B2233', paddingBottom: 10, fontWeight: 900, fontSize: 33, whiteSpace: 'nowrap'}}><span>ДОНЕСЕНИЕ ЛЁТЧИКОВ</span><span style={{color: '#A8342D'}}>5 ОКТЯБРЯ</span></div>
    <div style={{fontWeight: 900, fontSize: 44, marginTop: 16, whiteSpace: 'nowrap'}}>КОЛОННА, 25 КМ</div>
    <div style={{fontWeight: 800, fontSize: 32, marginTop: 6, whiteSpace: 'nowrap'}}>ИДЁТ К ЮХНОВУ</div>
    {!p2 && <div style={{position: 'absolute', right: 40, bottom: 26, border: '8px solid #A8342D', borderRadius: 12, padding: '4px 26px', fontWeight: 900, fontSize: 66, color: '#A8342D', transform: `rotate(-4deg) scale(${1.5 - 0.5 * Math.min(1, a)})`, opacity: cl(a)}}>НЕ ВЕРЯТ</div>}
    {p2 && <div style={{opacity: k, transform: `translateX(${(1 - k) * 30}px)`, borderTop: '3px dashed rgba(27,34,51,.5)', marginTop: 14, paddingTop: 12}}><div style={{fontWeight: 900, fontSize: 40, whiteSpace: 'nowrap', opacity: nm}}>ПОЛКОВНИК СБЫТОВ</div><div style={{fontWeight: 800, fontSize: 25, marginTop: 2, whiteSpace: 'nowrap'}}>АВИАЦИЯ МОСКОВСКОГО ОКРУГА</div></div>}
    {p2 && <div style={{position: 'absolute', right: 26, top: 96, border: '8px solid #A8342D', borderRadius: 12, padding: '2px 22px', fontWeight: 900, fontSize: 62, color: '#A8342D', background: 'rgba(233,224,196,.9)', transform: `rotate(7deg) scale(${1.5 - 0.5 * Math.min(1, b)})`, opacity: cl(b)}}>ПАНИКА</div>}
  </div></div>);
};
// Сталин: задержать на 5–7 дней
const Days57: Wg<WK> = ({c}) => {
  const {f, fps, t, s, o} = useW(c), z = 1.02 + 0.05 * cl((t - c.from) / (c.to - c.from)), a = pop(f, fps, tw('задержать') - 0.05), b = pop(f, fps, T_57 - 0.05);
  return (<Frame y={c.y} s={s} o={o} h={372}><Face k="stalin" col={C.accent} z={z} w={290} h={316} /><div style={{flex: 1}}><div style={big(32, 'rgba(255,255,255,.75)')}>СТАЛИН ТРЕБУЕТ</div><div style={{...big(58, '#fff'), marginTop: 6, opacity: Math.max(0.1, cl(a))}}>ЗАДЕРЖАТЬ</div>
    <div style={{...big(82), marginTop: 6, opacity: Math.max(0.1, cl(b)), transform: `scale(${0.85 + 0.15 * b})`, transformOrigin: '0 50%'}}>5–7 ДНЕЙ</div>
    <div style={{display: 'flex', gap: 9, marginTop: 18}}>{Array.from({length: 7}, (_, i) => { const k = pop(f, fps, T_57 + 0.05 + i * 0.1); return <div key={i} style={{width: 60, height: 74, borderRadius: 10, boxSizing: 'border-box', border: `3px solid ${i < 5 ? C.accent : 'rgba(255,197,49,.55)'}`, background: `rgba(255,197,49,${(i < 5 ? 0.85 : 0.22) * cl(k)})`, transform: `scale(${0.8 + 0.2 * cl(k)})`, ...big(34, i < 5 ? '#0B1220' : C.accent), lineHeight: '68px', textAlign: 'center', opacity: Math.max(0.2, cl(k))}}>{i + 1}</div>; })}</div></div></Frame>);
};
// приказ отходить — поздно
const Order: Wg<WK> = ({c}) => {
  const {f, fps, s, o} = useW(c), a = pop(f, fps, tw('войска получают') - 0.05), d = pop(f, fps, T_6 - 0.05), b = pop(f, fps, T_PZ - 0.02);
  return (<div style={{position: 'absolute', top: c.y, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: o}}><div style={{width: 780, height: 318, boxSizing: 'border-box', position: 'relative', transform: `scale(${0.7 + 0.3 * s}) rotate(-1.4deg)`, background: '#E9E0C4', borderRadius: 8, padding: '24px 36px', boxShadow: '0 18px 60px rgba(0,0,0,.65)', color: '#1B2233', fontFamily: FONT}}>
    <div style={{display: 'flex', justifyContent: 'space-between', borderBottom: '4px solid #1B2233', paddingBottom: 12, fontWeight: 900, fontSize: 40, whiteSpace: 'nowrap'}}><span>ПРИКАЗ</span><span style={{color: '#A8342D', opacity: cl(d), transform: `scale(${0.8 + 0.2 * d})`}}>6 ОКТЯБРЯ 1941</span></div>
    <div style={{fontWeight: 900, fontSize: 76, marginTop: 6, lineHeight: 1.1, whiteSpace: 'nowrap'}}>ОТХОДИТЬ</div>
    <div style={{fontWeight: 800, fontSize: 34, marginTop: 4, opacity: cl(a), whiteSpace: 'nowrap'}}>ВОЙСКАМ ПОД ВЯЗЬМОЙ</div>
    <div style={{position: 'absolute', right: 26, bottom: 10, border: '9px solid #A8342D', borderRadius: 12, padding: '0 28px', fontWeight: 900, fontSize: 72, color: '#A8342D', background: 'rgba(233,224,196,.92)', transform: `rotate(-6deg) scale(${1.6 - 0.6 * Math.min(1, b)})`, opacity: cl(b)}}>ПОЗДНО</div>
  </div></div>);
};
const Ring4: Wg<WK> = ({c}) => {
  const {f, fps, t, s, o} = useW(c), e = cl((t - T_KZ + 0.1) / 0.75);
  return (<Panel y={c.y} s={s} o={o} label={t < T_4 - 0.05 ? 'КОЛЬЦО ЗАКРЫТО' : 'ВНУТРИ 4 АРМИИ'}><svg width={840} height={226} viewBox="0 0 840 226" style={{display: 'block', margin: '12px auto 0'}}>
    <rect x={14} y={14} width={812} height={198} rx={99} fill={`rgba(168,52,45,${0.25 + 0.1 * Math.sin(t * 5)})`} /><path d="M826,113 A99,99 0 0 1 727,212 L113,212 A99,99 0 0 1 113,14 L727,14 A99,99 0 0 1 826,113" fill="none" stroke="#C9CED8" strokeWidth={15} strokeLinecap="round" pathLength={100} strokeDasharray={`${Math.max(0.1, 100 * e)} 200`} />
    {['19-я', '20-я', '24-я', '32-я'].map((x, i) => { const q = pop(f, fps, T_4 + 0.1 + i * 0.22); return <g key={x} transform={`translate(${156 + i * 176},113) scale(${Math.max(0.01, q)})`}><rect x={-78} y={-50} width={156} height={100} rx={16} fill="#A8342D" stroke="#FFB3A8" strokeWidth={5} /><text y={6} textAnchor="middle" {...tx(46)}>{x}</text><text y={34} textAnchor="middle" {...tx(21, '#fff', 800)}>АРМИЯ</text></g>; })}</svg></Panel>);
};
const Div37: Wg<WK> = ({c}) => {
  const {f, fps, t, s, o} = useW(c), t0 = tw('тридцать семь'), n = Math.round(37 * cl((t - tw('с соседними') + 0.1) / (tw('дивизий', 0, 'e') - tw('с соседними') - 0.3))), a = pop(f, fps, t0 - 0.05);
  return (<Panel y={c.y} s={s} o={o} label="ВМЕСТЕ С СОСЕДНИМИ КОТЛАМИ"><div style={{...big(120, '#FF6A5A'), transform: `scale(${1 + 0.06 * Math.max(0, 1 - Math.abs(t - t0 - 0.2) / 0.3) * a})`}}>{n} <span style={{fontSize: 64, color: '#fff'}}>ДИВИЗИЙ</span></div><svg width={840} height={166} style={{display: 'block', margin: '10px auto 0'}}>{Array.from({length: 37}, (_, i) => { const r = i < 13 ? 0 : i < 25 ? 1 : 2, j = r === 0 ? i : r === 1 ? i - 13 : i - 25, cnt = r === 0 ? 13 : 12, on = i < n; return <g key={i} transform={`translate(${420 + (j - (cnt - 1) / 2) * 63},${26 + r * 55})`}><rect x={-26} y={-21} width={52} height={42} rx={8} fill={on ? '#A8342D' : 'rgba(255,255,255,.06)'} stroke={on ? '#FFB3A8' : 'rgba(255,255,255,.14)'} strokeWidth={3} />{on && <path d="M-14,-9 L14,9 M14,-9 L-14,9" stroke="#fff" strokeWidth={4} strokeLinecap="round" />}</g>; })}</svg></Panel>);
};
// ночной звонок
const Phone: Wg<WK> = ({c}) => {
  const {f, fps, t, s, o} = useW(c), z = 1.02 + 0.05 * cl((t - c.from) / (c.to - c.from)), a = pop(f, fps, tw('Жуков звонит') - 0.05), b = pop(f, fps, tw('Сталину') - 0.05), m = pop(f, fps, T_PUT - 0.05), ring = t < T_PUT ? Math.sin(t * 46) * 9 * cl((t - T_ZV) * 6) : 0;
  return (<div style={{position: 'absolute', top: c.y, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: o}}><div style={{width: 920, height: 384, boxSizing: 'border-box', padding: '22px 26px', transform: `scale(${0.7 + 0.3 * s})`, background: 'rgba(8,12,22,.94)', border: '2px solid rgba(255,255,255,.14)', borderRadius: 26, boxShadow: '0 14px 50px rgba(0,0,0,.6)'}}>
    <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}><div style={{opacity: Math.max(0.12, cl(a)), textAlign: 'center'}}><Face k="zhukov" col={C.accent} z={z} w={210} h={204} /><div style={{...big(30, '#fff'), marginTop: 8}}>ЖУКОВ</div></div>
      <svg width={400} height={236} viewBox="0 0 400 236"><path d="M6,130 Q100,176 200,150 Q300,176 394,130" fill="none" stroke="#5A6478" strokeWidth={7} strokeLinecap="round" /><path d="M6,130 Q100,176 200,150 Q300,176 394,130" fill="none" stroke={C.accent} strokeWidth={9} strokeLinecap="round" strokeDasharray="26 60" strokeDashoffset={-t * 190} strokeOpacity={cl((t - T_ZV) * 4)} />
        <g transform={`translate(200,96) rotate(${ring})`}><path d="M-52,34 Q-56,2 -30,-6 L30,-6 Q56,2 52,34 Z" fill="#1A1E26" stroke="#E9EEF5" strokeWidth={5} strokeLinejoin="round" /><circle cy={16} r={13} fill="none" stroke="#E9EEF5" strokeWidth={5} /><path d="M-60,-22 Q-60,-44 0,-44 Q60,-44 60,-22 L40,-16 L32,-26 Q0,-32 -32,-26 L-40,-16 Z" fill="#1A1E26" stroke="#E9EEF5" strokeWidth={5} strokeLinejoin="round" /></g><text x={200} y={222} textAnchor="middle" {...tx(30, 'rgba(255,255,255,.75)')}>2:30 НОЧИ</text></svg>
      <div style={{opacity: Math.max(0.12, cl(b)), textAlign: 'center'}}><Face k="stalin" col="#C9CED8" z={z} w={210} h={204} /><div style={{...big(30, '#fff'), marginTop: 8}}>СТАЛИН</div></div></div>
    <div style={{...big(41, C.accent), textAlign: 'center', marginTop: 16, opacity: cl(m), transform: `scale(${0.85 + 0.15 * m})`}}>ПУТИ НА МОСКВУ <span style={{color: '#FF5A4D'}}>НЕ ПРИКРЫТЫ</span></div>
  </div></div>);
};
// три милиционера
const Police: Wg<WK> = ({c}) => {
  const {f, fps, t, s, o} = useW(c), n = pop(f, fps, T_TRI - 0.05);
  return (<Panel y={c.y} s={s} o={o} label="МЕДЫНЬ, ДОРОГА К СТОЛИЦЕ">{t < T_TRI - 0.05 ? <div style={big(74, '#fff')}>КТО ЕЁ ДЕРЖИТ?</div> : <div style={{...big(74), transform: `scale(${0.75 + 0.25 * n})`}}>3 МИЛИЦИОНЕРА</div>}<svg width={840} height={206} style={{display: 'block', margin: '8px auto 0'}}><Road y={166} w={840} h={58} t={0} />
    {[0, 1, 2].map(i => { const k = pop(f, fps, T_TRI - 0.05 + i * 0.16); return <g key={i} transform={`translate(${452 + i * 84},${168 + (1 - k) * 30}) scale(${1.05 * Math.max(0.01, k)})`} opacity={cl(k)}><path d="M-26,0 L-26,-58 Q-26,-84 0,-84 Q26,-84 26,-58 L26,0 Z" fill="#3E63A8" stroke="#0B0F17" strokeWidth={4} /><path d="M-26,-34 L26,-34" stroke="#1B2233" strokeWidth={7} /><circle cy={-104} r={17} fill="#F0D2B0" stroke="#0B0F17" strokeWidth={4} /><path d="M-20,-108 Q-20,-132 0,-132 Q20,-132 20,-108 Z" fill="#24407C" stroke="#0B0F17" strokeWidth={4} /><path d="M-22,-108 L22,-108" stroke="#0B0F17" strokeWidth={6} strokeLinecap="round" /><circle cy={-119} r={4.6} fill="#E2483C" /></g>; })}
    <g transform={`translate(${70 + 168 * (1 - Math.pow(1 - cl((t - c.from) / 3.2), 2))},${160 + (t < T_TRI ? Math.sin(t * 22) * 1.4 : 0)})`}><path d="M-62,0 L-62,-24 Q-60,-32 -46,-32 L-34,-56 Q-32,-60 -26,-60 L12,-60 Q18,-60 21,-55 L32,-33 L58,-28 Q66,-26 66,-18 L66,0 Z" fill="#1A1E26" stroke="#E9EEF5" strokeWidth={4} strokeLinejoin="round" /><path d="M-28,-36 L-20,-51 L-7,-51 L-7,-36 Z M1,-36 L1,-51 L10,-51 L18,-36 Z" fill="#A9C4E6" />{[-36, 38].map(k => <circle key={k} cx={k} cy={2} r={14} fill="#3A4356" stroke="#E9EEF5" strokeWidth={4} />)}<path d="M66,-16 L124,-26 L124,2 Z" fill="#FFE9A8" fillOpacity={0.35} /></g>
    <text x={20} y={66} {...tx(25, 'rgba(255,255,255,.75)', 800)}>← ЮХНОВ</text><text x={820} y={66} textAnchor="end" {...tx(25, C.accent)}>МОСКВА →</text></svg></Panel>);
};
// брешь в кольце открылась и закрылась
const Breach: Wg<WK> = ({c}) => {
  const {t, s, o} = useW(c), g = lin(GAP_TL, t), t2 = tw('закрывают'), closed = t >= t2 - 0.05, few = t >= T_VYR - 0.05, gap = 26 * g;
  return (<Panel y={c.y} s={s} o={o} label="КОЛЬЦО У БОГОРОДИЦКОГО"><div style={big(66, few ? '#fff' : closed ? '#FF5A4D' : C.accent)}>{few ? 'ВЫРВАЛИСЬ НЕМНОГИЕ' : closed ? 'БРЕШЬ ЗАКРЫТА' : t >= T_BR - 0.05 ? 'ПРОБИТА БРЕШЬ' : '12 ОКТЯБРЯ'}</div><svg width={840} height={216} style={{display: 'block', margin: '10px auto 0'}}>
    <circle cx={250} cy={108} r={94} fill="rgba(168,52,45,.45)" /><circle cx={250} cy={108} r={94} fill="none" stroke="#C9CED8" strokeWidth={16} pathLength={360} strokeDasharray={`${360 - 2 * gap} ${Math.max(0.01, 2 * gap)}`} strokeDashoffset={-gap} />
    {Array.from({length: 22}, (_, i) => { const a = rnd(i, 21) * 6.28, r = 66 * Math.sqrt(rnd(i, 22)), run = i < 6, u = run ? cl((t - tw('брешь') - i * 0.24) / 1.7) : 0, x0 = 250 + Math.cos(a) * r, y0 = 108 + Math.sin(a) * r, x1 = 480 + i * 56, y1 = 78 + (i % 3) * 30, xm = 340, v = u * u * (3 - 2 * u); const x = v < 0.4 ? x0 + (xm - x0) * v / 0.4 : xm + (x1 - xm) * (v - 0.4) / 0.6, y = v < 0.4 ? y0 + (108 - y0) * v / 0.4 : 108 + (y1 - 108) * (v - 0.4) / 0.6; return <circle key={i} cx={x} cy={y} r={9} fill={run && v > 0.4 ? C.accent : '#FF6A5A'} stroke="#0B0F17" strokeWidth={3} />; })}
    <text x={820} y={204} textAnchor="end" {...tx(26, C.accent)}>К СВОИМ →</text></svg></Panel>);
};
// потери двух фронтов: фигурка — десять тысяч человек
const Loss: Wg<WK> = ({c}) => {
  const {t, s, o} = useW(c), u = cl((t - T_780 - 0.35) / (tw('человек', 0, 'e') - T_780 - 0.5)), n = Math.round(78 * u), m = Math.round(52 * cl((t - T_POL + 0.05) / 1.1)), at = (i: number) => MAN((i % 26) * 32 + 4, Math.floor(i / 26) * 50 + 2);
  return (<Panel y={c.y} s={s} o={o} label="ПОТЕРИ ДВУХ ФРОНТОВ"><div style={big(108, '#FF6A5A')}>≈{ru(n * 10000)}</div>
    <svg width={836} height={154} style={{display: 'block', margin: '6px auto 0'}}><path d={Array.from({length: 78}, (_, i) => i < n ? '' : at(i)).join('')} fill="rgba(255,255,255,.1)" /><path d={Array.from({length: n}, (_, i) => at(i)).join('')} fill="#FF6A5A" />{m > 0 && <path d={Array.from({length: m}, (_, i) => at(77 - i)).join('')} fill={C.accent} />}</svg>
    <div style={{...big(42, m > 0 ? C.accent : 'rgba(255,255,255,.6)'), marginTop: 12, whiteSpace: 'nowrap'}}>{m > 0 ? 'БОЛЬШЕ 500 000 — В ПЛЕНУ' : 'ЧЕЛОВЕК'}</div></Panel>);
};
// окружённые держат 28 немецких дивизий
const Hold28: Wg<WK> = ({c}) => {
  const {t, s, o} = useW(c), n = Math.round(28 * cl((t - tw('держали') + 0.05) / (T_28 + 0.35 - tw('держали'))));
  return (<Panel y={c.y} s={s} o={o} label="КОТЁЛ ПРИКОВАЛ К СЕБЕ"><div style={big(104)}>{n} <span style={{fontSize: 48, color: '#fff'}}>НЕМЕЦКИХ ДИВИЗИЙ</span></div><svg width={840} height={194} style={{display: 'block', margin: '8px auto 0'}}><ellipse cx={420} cy={97} rx={148 + 5 * Math.sin(t * 5)} ry={46 + 3 * Math.sin(t * 5)} fill="#A8342D" stroke="#FFB3A8" strokeWidth={5} /><text x={420} y={108} textAnchor="middle" {...tx(34)}>ВЯЗЬМА</text>
    {Array.from({length: 28}, (_, i) => { const a = i / 28 * 6.283 - 1.57, pw = 0.62, cs = Math.cos(a), sn = Math.sin(a), x = 420 + Math.sign(cs) * Math.pow(Math.abs(cs), pw) * 378, y = 97 + Math.sign(sn) * Math.pow(Math.abs(sn), pw) * 76, on = i < n; return <g key={i} transform={`translate(${x},${y})`}><rect x={-23} y={-15} width={46} height={30} rx={6} fill={on ? '#8C96A8' : 'rgba(255,255,255,.06)'} stroke={on ? '#E9EEF5' : 'rgba(255,255,255,.14)'} strokeWidth={3} />{on && <path d="M-12,-6 L12,6 M12,-6 L-12,6" stroke="#10151F" strokeWidth={3.4} />}</g>; })}</svg></Panel>);
};
// резервы к Можайской линии
const Reserve: Wg<WK> = ({c}) => {
  const {f, fps, t, s, o} = useW(c), a = Math.round(14 * cl((t - T_14 + 0.05) / 0.9)), b = Math.round(16 * cl((t - T_16 + 0.05) / 1.1)), kb = pop(f, fps, T_16 - 0.05);
  return (<Panel y={c.y} s={s} o={o} label="СВЕЖИЕ ВОЙСКА"><div style={{display: 'flex', alignItems: 'center', gap: 20, marginTop: 8}}><div style={{...big(96), width: 150, textAlign: 'right'}}>{a}</div><div style={{...big(48, '#fff'), textAlign: 'left'}}>ДИВИЗИЙ</div></div>
    <svg width={840} height={50} style={{display: 'block', margin: '4px auto 0'}}>{Array.from({length: 14}, (_, i) => <rect key={i} x={6 + i * 59.5} y={4} width={50} height={40} rx={8} fill={i < a ? '#C93A30' : 'rgba(255,255,255,.06)'} stroke={i < a ? '#FFB3A8' : 'rgba(255,255,255,.14)'} strokeWidth={3} />)}</svg>
    <div style={{display: 'flex', alignItems: 'center', gap: 20, marginTop: 6, opacity: Math.max(0.15, cl(kb))}}><div style={{...big(96), width: 150, textAlign: 'right'}}>{b}</div><div style={{...big(48, '#fff'), textAlign: 'left'}}>ТАНКОВЫХ БРИГАД</div></div>
    <svg width={840} height={44} style={{display: 'block', margin: '2px auto 0'}}>{Array.from({length: 16}, (_, i) => <TankI key={i} x={24 + i * 52} y={24} k={0.82} red o={i < b ? 1 : 0.18} />)}</svg></Panel>);
};
const WGT: Record<Exclude<WK, 'gen'>, Wg<WK>> = {road: Hook, typhoon: Typhoon, sector: Sector, pincer: Pincer, ratio: Ratio, wedge: Wedge, three: Three, column: Column, report: Report, days57: Days57, order: Order, ring4: Ring4, div37: Div37, phone: Phone, police: Police, breach: Breach, loss: Loss, hold28: Hold28, reserve: Reserve};
export const Callouts: React.FC = () => {
  const {t} = useT();
  return <>{CALLS.map((c, i) => {
    if (t < c.from || t >= c.to) return null;
    switch (c.k) {
      case 'counter': return <Counter key={i} c={c} />;
      case 'stamp': return <Stamp key={i} c={c} />;
      case 'card': return <Card key={i} c={c} />;
      case 'title': return <Title key={i} c={c} />;
      case 'gen': return <Gen key={i} c={c} />;
      default: { const G = WGT[c.k]; return <G key={i} c={c} />; }
    }
  })}</>;
};

// полоса внизу: день операции
const dayIn = (t: number) => { let i = 0; while (i < DAY_K.length - 2 && DAY_K[i + 1][0] <= t) i++; const a = DAY_K[i], b = DAY_K[i + 1]; return a[1] + (b[1] - a[1]) * cl((t - a[0]) / (b[0] - a[0])); };
export const Bars: React.FC = () => {
  const {t} = useT(), from = T_OB + 0.3, to = T_CE - 0.1;
  if (t < from - 0.3 || t > to) return null;
  const o = Math.min(1, (t - from + 0.3) / 0.4, (to - t) / 0.4), d = dayIn(t);
  return (<div style={{position: 'absolute', top: 1502, left: 90, width: 790, opacity: o}}>
    <div style={{display: 'flex', alignItems: 'center', gap: 18, background: 'rgba(8,12,22,.9)', borderRadius: 18, padding: '12px 22px', boxShadow: '0 10px 40px rgba(0,0,0,.5)'}}>
      <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 30, color: '#fff', whiteSpace: 'nowrap', width: 400}}>ДЕНЬ ОПЕРАЦИИ <span style={{color: C.accent}}>{Math.round(d)}</span></div>
      <div style={{flex: 1, height: 18, borderRadius: 9, background: 'rgba(255,255,255,.14)', overflow: 'hidden'}}><div style={{width: `${d / 12 * 100}%`, height: '100%', background: C.accent, borderRadius: 9}} /></div>
      <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 24, color: 'rgba(255,255,255,.75)', whiteSpace: 'nowrap'}}>ИЗ 12</div>
    </div>
  </div>);
};

// финал без вопроса
export const Finale: React.FC = () => {
  const {t, f, fps} = useT();
  if (t < FIN_T) return null;
  const a = pop(f, fps, FIN_T), b = pop(f, fps, FIN2_T), c = pop(f, fps, FIN3_T), d = pop(f, fps, FIN3_T + 1.3);
  const row = (k: number): React.CSSProperties => ({transform: `scale(${0.8 + 0.2 * k})`, opacity: Math.min(1, k), whiteSpace: 'nowrap'});
  return (
    <div style={{position: 'absolute', top: 290, left: 40, right: 40, textAlign: 'center', fontFamily: FONT, fontWeight: 900, textShadow: '0 6px 30px #000, 0 0 4px #000'}}>
      <div style={{...row(a), fontSize: 66, color: '#fff', lineHeight: 1.1}}>ДОРОГУ НА МОСКВУ</div>
      <div style={{...row(b), fontSize: 82, color: C.accent, lineHeight: 1.05, marginTop: 6}}>УСПЕЛИ ЗАКРЫТЬ</div>
      <div style={{...row(c), fontSize: 58, color: '#fff', lineHeight: 1.1, marginTop: 26}}>ПОКА ДЕРЖАЛСЯ</div>
      <div style={{...row(c), fontSize: 74, color: '#FF6A5A', lineHeight: 1.05, marginTop: 4}}>ВЯЗЕМСКИЙ КОТЁЛ</div>
      <div style={{display: 'inline-block', marginTop: 28, background: C.sov, borderRadius: 60, padding: '10px 44px', fontSize: 40, color: '#fff', boxShadow: '0 10px 40px rgba(0,0,0,.6)', textShadow: 'none', ...row(d)}}>2 – 13 ОКТЯБРЯ 1941</div>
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


