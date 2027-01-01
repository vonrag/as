import React from 'react';
import {spring, useCurrentFrame, useVideoConfig, staticFile, Img} from 'remotion';
import {C, FONT, PORTRAITS, PHOTOS, W, H} from './theme';
import {dateAt, CALLS, Call, WK, PLATES, FIN_T, FIN2_T, FIN3_T, SNOW_TL, tw, leftAt, neckKm, T_5M, T_HUN, T_SC, T_LYU, T_AMMO, T_NOT, T_BR, T_SH, T_WO, T15, T_MAR, T_50, T_NOA, T_MAY, T_JUN, T19, T_IN, T_MORN, T_NOSH, T_SIL, T_VPL, T_VBR, T_OUT13, T_300} from './data';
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
      <div style={{transform: `rotate(${c.rot ?? -5}deg) scale(${1.4 - 0.4 * Math.min(1, s)})`, border: `10px solid ${col}`, borderRadius: 14, padding: '10px 36px', background: 'rgba(11,18,32,.55)', fontFamily: FONT, fontWeight: 900, fontSize: Math.min(c.size ?? 74, Math.floor(820 / (0.8 * c.text.length))), color: col, letterSpacing: 2, boxShadow: `0 0 0 3px rgba(0,0,0,.4), inset 0 0 20px ${col}33`, textAlign: 'center', maxWidth: 980, whiteSpace: 'nowrap'}}>{c.text}</div>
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
    <div style={{fontSize: 92, color: '#fff', lineHeight: 1.0, transform: `scale(${0.7 + 0.3 * a})`, opacity: Math.min(1, a)}}>{c.a}</div>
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
type Wg<K extends string> = React.FC<{c: Extract<Call, {k: K}>}>;
const useW = (c: {from: number; to: number}) => { const {t, f, fps} = useT(); return {t, f, fps, s: pop(f, fps, c.from), o: Math.min(1, (c.to - t) / 0.25)}; };
const cl = (v: number) => Math.min(1, Math.max(0, v));
const big = (sz: number, col = C.accent): React.CSSProperties => ({fontFamily: FONT, fontWeight: 900, fontSize: sz, color: col, lineHeight: 1.05, whiteSpace: 'nowrap'});
// хук: 40 фигурок по тысяче бойцов — к своим вышли 13
const MAN = (x: number, y: number) => `M${x + 13},${y}a9,9 0 1,0 0.01,0ZM${x},${y + 50}L${x},${y + 30}Q${x},${y + 20} ${x + 13},${y + 20}Q${x + 26},${y + 20} ${x + 26},${y + 30}L${x + 26},${y + 50}Z`;
const MEN = Array.from({length: 40}, (_, i) => ({x: (i % 20) * 38 + 8, y: Math.floor(i / 20) * 62 + 3, k: rnd(i, 51)}));
const ORD = MEN.map((m, i) => ({i, k: m.k})).sort((a, b) => a.k - b.k).map(q => q.i), LEFT = new Set(ORD.slice(27));
const Hook: Wg<WK> = ({c}) => {
  const {t, s, o} = useW(c);
  const t0 = T_OUT13 - 0.05, t1 = tw('вышли тринадцать', 0, 'e') - 0.1, u = cl((t - t0) / (t1 - t0)), e = 1 - Math.pow(1 - u, 2), gone = Math.round(27 * e), after = t >= t0;
  const v = after ? 40000 - 1000 * gone : 40000, lost = new Set(ORD.slice(0, gone));
  const D = (f: (i: number) => boolean) => MEN.filter((_, i) => f(i)).map(m => MAN(m.x, m.y)).join('');
  return (<Panel y={c.y} s={Math.max(0.94, s)} o={o} label={u >= 1 ? 'К СВОИМ ВЫШЛИ' : after ? 'ИЗ СОРОКА ТЫСЯЧ' : 'ЧЕЛОВЕК В КОЛЬЦЕ'}>
    <div style={big(136)}>{ru(v)}</div>
    <svg width={764} height={120} style={{display: 'block', margin: '10px auto 0'}}><path d={D(i => lost.has(i))} fill="#5A6478" fillOpacity={0.38} /><path d={D(i => !lost.has(i) && !(u >= 1 && LEFT.has(i)))} fill="#FFFFFF" />{u >= 1 && <path d={D(i => LEFT.has(i))} fill={C.accent} />}</svg>
  </Panel>);
};
// блокада: пятый месяц
const Months: Wg<WK> = ({c}) => {
  const {t, s, o} = useW(c), n = 1 + 4 * cl((t - T_5M - 0.1) / (T_HUN - T_5M - 0.7));
  return (<Panel y={c.y} s={s} o={o} label="ГОРОД В БЛОКАДЕ"><div style={{display: 'flex', gap: 12, marginTop: 16, justifyContent: 'center'}}>{['СЕН', 'ОКТ', 'НОЯ', 'ДЕК', 'ЯНВ'].map((m, i) => { const on = n >= i + 0.95, last = i === 4; return <div key={m} style={{width: 138, height: 104, borderRadius: 14, boxSizing: 'border-box', border: `4px solid ${on ? (last ? C.accent : '#FFB3A8') : 'rgba(255,255,255,.18)'}`, background: on ? (last ? '#C93A30' : 'rgba(168,52,45,.75)') : 'rgba(255,255,255,.06)', display: 'flex', alignItems: 'center', justifyContent: 'center', ...big(42, on ? '#fff' : 'rgba(255,255,255,.4)')}}>{m}</div>; })}</div></Panel>);
};
// сколько осталось до Любани
const Live: Wg<WK> = ({c}) => { const {t, s, o} = useW(c), v = leftAt(t), k = 1 - v / 60; return (<Panel y={c.y} s={s} o={o} label="ДО ЛЮБАНИ"><div style={big(130)}>{Math.round(v)} КМ</div>
  <div style={{position: 'relative', width: 660, height: 16, borderRadius: 8, background: 'rgba(255,255,255,.14)', margin: '12px auto 6px'}}><div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: `${k * 100}%`, background: C.accent, borderRadius: 8}} /><div style={{position: 'absolute', left: `${k * 100}%`, top: -8, width: 32, height: 32, marginLeft: -16, borderRadius: 16, background: '#FF6A5A', border: '4px solid #fff', boxSizing: 'border-box'}} /></div></Panel>); };
// патроны на исходе
const Ammo: Wg<WK> = ({c}) => { const {t, s, o} = useW(c), n = 12 - Math.round(11 * cl((t - T_AMMO - 0.1) / (T_NOT - T_AMMO - 0.55)));
  return (<Panel y={c.y} s={s} o={o} label="ПАТРОНЫ У ОТРЯДА"><svg width={680} height={150} style={{display: 'block', margin: '14px auto 0'}}>{Array.from({length: 12}, (_, i) => { const on = i < n, x = i * 57 + 9; return <g key={i} opacity={on ? 1 : 0.2}><path d={`M${x},50 Q${x + 1},14 ${x + 17},4 Q${x + 33},14 ${x + 34},50 Z`} fill={on ? '#D98A4A' : '#5A6478'} /><rect x={x - 1} y={54} width={36} height={78} rx={3} fill={on ? '#E8BE55' : '#5A6478'} /><rect x={x - 4} y={136} width={42} height={10} rx={3} fill={on ? '#B98F2E' : '#5A6478'} /></g>; })}</svg></Panel>); };
// горловина: две «челюсти» и просвет между ними
const kmTxt = (km: number) => km <= 0.06 ? 'ЗАКРЫТА' : km < 0.95 ? `${Math.round(km * 10) * 100} М` : `${Math.round(km)} КМ`;
const Gauge: Wg<WK> = ({c}) => {
  const {t, s, o} = useW(c), km = neckKm(t), shut = km <= 0.06, g = shut ? 0 : 26 + 440 * Math.sqrt(km / 12), L = 660, a = (L - g) / 2, tooth = (x: number, dir: number) => `M${x},8 l${dir * 14},16 l${-dir * 14},16 l${dir * 14},16 l${-dir * 14},16 l${dir * 14},16 l${-dir * 14},16`;
  return (<Panel y={c.y} s={s} o={o} label="ШИРИНА ГОРЛОВИНЫ"><div style={big(118, shut ? '#FF5A4D' : C.accent)}>{kmTxt(km)}</div>
    <svg width={L} height={112} style={{display: 'block', margin: '10px auto 2px'}}>
      <rect x={a} y={12} width={Math.max(0, g)} height={88} fill={C.sovHot} />{!shut && Array.from({length: 7}, (_, i) => { const x = a + (((i / 7 + t * 0.35) % 1) * g); return <circle key={i} cx={x} cy={56} r={6} fill="#FFE9A8" fillOpacity={g > 60 ? 0.9 : 0} />; })}
      <path d={`${tooth(a, 1)} L0,104 L0,8 Z`} fill="#8C96A8" /><path d={`${tooth(L - a, -1)} L${L},104 L${L},8 Z`} fill="#8C96A8" />
      <text x={a / 2 - 2} y={68} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={a < 135 ? 19 : 30} fill="#10151F">НЕМЦЫ</text><text x={L - a / 2 + 2} y={68} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={a < 135 ? 19 : 30} fill="#10151F">НЕМЦЫ</text>
    </svg></Panel>);
};
// через горловину идёт всё: хлеб, снаряды, раненые
const Cargo: Wg<WK> = ({c}) => {
  const {f, fps, s, o} = useW(c), it: [string, number, React.ReactNode][] = [
    ['ХЛЕБ', T_BR, <g key="a"><path d="M14,96 Q4,40 60,34 L116,34 Q170,40 160,96 Q160,112 146,112 L28,112 Q14,112 14,96 Z" fill="#C98A45" stroke="#0B0F17" strokeWidth={4} /><path d="M52,50 L40,78 M88,48 L76,78 M124,50 L112,78" stroke="#7A4B1E" strokeWidth={8} strokeLinecap="round" /></g>],
    ['СНАРЯДЫ', T_SH, <g key="b">{[0, 1, 2].map(i => <g key={i} transform={`translate(${20 + i * 48},0)`}><path d="M0,52 Q2,16 18,4 Q34,16 36,52 Z" fill="#8C96A8" stroke="#0B0F17" strokeWidth={3} /><rect x={0} y={52} width={36} height={58} rx={3} fill="#E8BE55" stroke="#0B0F17" strokeWidth={3} /></g>)}</g>],
    ['РАНЕНЫЕ', T_WO, <g key="c"><rect x={34} y={8} width={106} height={106} rx={18} fill="#F4F6FA" stroke="#0B0F17" strokeWidth={4} /><path d="M87,28 L87,94 M54,61 L120,61" stroke="#D8322A" strokeWidth={24} /></g>]];
  return (<Panel y={c.y} s={s} o={o} label="ЧЕРЕЗ ГОРЛОВИНУ"><div style={{display: 'flex', gap: 22, justifyContent: 'center', marginTop: 18}}>{it.map(([n, at, g]) => { const k = pop(f, fps, at - 0.06); return <div key={n} style={{width: 236, height: 206, borderRadius: 18, background: k > 0.02 ? 'rgba(255,197,49,.13)' : 'rgba(255,255,255,.05)', border: `3px solid ${k > 0.5 ? C.accent : 'rgba(255,255,255,.14)'}`, boxSizing: 'border-box', paddingTop: 16}}><div style={{opacity: Math.max(0.2, cl(k)), transform: `scale(${0.8 + 0.2 * k})`}}><svg width={174} height={120} style={{display: 'block', margin: '0 auto'}}>{g}</svg><div style={{...big(36, '#fff'), marginTop: 12}}>{n}</div></div></div>; })}</div></Panel>);
};
// паёк: 50 граммов сухарей, и то не каждый день (дни показаны условно)
const Bread: Wg<WK> = ({c}) => {
  const {t, s, o} = useW(c), miss = [2, 4, 5];
  return (<Panel y={c.y} s={s} o={o} label="СУХАРЕЙ В ДЕНЬ"><div style={big(128)}>50 ГРАММОВ</div>
    <div style={{display: 'flex', gap: 12, justifyContent: 'center', marginTop: 16}}>{Array.from({length: 7}, (_, i) => { const a = cl((t - T_50 - 0.4 - i * 0.17) / 0.25), q = miss.indexOf(i), x = q >= 0 ? cl((t - T_NOA - 0.05 - q * 0.17) / 0.2) : 0; return <div key={i} style={{width: 98, height: 98, borderRadius: 14, background: 'rgba(255,255,255,.07)', border: `3px solid ${x > 0.5 ? '#FF5A4D' : 'rgba(255,255,255,.18)'}`, boxSizing: 'border-box'}}><svg width={92} height={92}><g opacity={a * (1 - x)}><rect x={21} y={24} width={50} height={44} rx={9} fill="#C98A45" stroke="#7A4B1E" strokeWidth={4} />{[[34, 38], [46, 50], [58, 38], [34, 56], [58, 56]].map(([u, v], k) => <circle key={k} cx={u} cy={v} r={3} fill="#7A4B1E" />)}</g>{x > 0 && <path d="M28,28 L64,64 M64,28 L28,64" stroke="#FF5A4D" strokeWidth={10} strokeLinecap="round" strokeOpacity={x} />}</svg></div>; })}</div></Panel>);
};
// приказ Ставки
const Order: Wg<WK> = ({c}) => {
  const {f, fps, s, o} = useW(c), a = pop(f, fps, T_MAY + 0.55), b = pop(f, fps, tw('отходить') - 0.05);
  return (<div style={{position: 'absolute', top: c.y, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: o}}><div style={{width: 780, height: 318, boxSizing: 'border-box', position: 'relative', transform: `scale(${0.7 + 0.3 * s}) rotate(-1.4deg)`, background: '#E9E0C4', borderRadius: 8, padding: '24px 36px', boxShadow: '0 18px 60px rgba(0,0,0,.65)', color: '#1B2233', fontFamily: FONT}}>
    <div style={{display: 'flex', justifyContent: 'space-between', borderBottom: '4px solid #1B2233', paddingBottom: 12, fontWeight: 900, fontSize: 36, whiteSpace: 'nowrap'}}><span>ПРИКАЗ СТАВКИ</span><span style={{color: '#A8342D'}}>14 МАЯ 1942</span></div>
    <div style={{fontWeight: 800, fontSize: 32, marginTop: 22, opacity: cl(a)}}>ВТОРОЙ УДАРНОЙ АРМИИ</div>
    <div style={{display: 'inline-block', marginTop: 24, border: '8px solid #A8342D', borderRadius: 12, padding: '4px 30px', fontWeight: 900, fontSize: 76, color: '#A8342D', transform: `rotate(-3deg) scale(${1.5 - 0.5 * Math.min(1, b)})`, opacity: cl(b)}}>ОТХОДИТЬ</div>
  </div></div>);
};
// июнь: день за днём
const June: Wg<WK> = ({c}) => {
  const {t, s, o} = useW(c), n = 18 * cl((t - T_JUN - 0.15) / (T19 - T_JUN - 0.75));
  return (<Panel y={c.y} s={s} o={o} label="ИЮНЬ 1942 · БОИ ЗА КОРИДОР"><div style={{display: 'grid', gridTemplateColumns: 'repeat(10, 64px)', gap: 10, justifyContent: 'center', marginTop: 18}}>{Array.from({length: 30}, (_, i) => { const on = i < n, cur = on && i + 1 > n - 0.999; return <div key={i} style={{height: 64, borderRadius: 10, boxSizing: 'border-box', border: `3px solid ${cur ? C.accent : on ? '#FFB3A8' : 'rgba(255,255,255,.16)'}`, background: on ? (cur ? '#C93A30' : 'rgba(168,52,45,.8)') : 'rgba(255,255,255,.06)', display: 'flex', alignItems: 'center', justifyContent: 'center', ...big(30, on ? '#fff' : 'rgba(255,255,255,.35)')}}>{i + 1}</div>; })}</div></Panel>);
};
// утро 25 июня: проход закрыт к 9:30
const Clock: Wg<WK> = ({c}) => {
  const {t, s, o} = useW(c), te = tw('закрывается навсегда') + 0.3, h = 5 + 4.5 * (() => { const u = cl((t - T_MORN) / (te - T_MORN)); return u * u * (3 - 2 * u); })(), hh = Math.floor(h + 1e-6), mm = Math.floor((h - hh) * 60 / 5 + 1e-6) * 5, am = (h % 1) * 360, ah = h / 12 * 360, done = t >= te;
  const hand = (deg: number, L: number, w: number, col: string) => <path d={`M100,100 L${100 + Math.sin(deg * Math.PI / 180) * L},${100 - Math.cos(deg * Math.PI / 180) * L}`} stroke={col} strokeWidth={w} strokeLinecap="round" />;
  return (<Panel y={c.y} s={s} o={o} label="УТРО 25 ИЮНЯ">
    <div style={{display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 40, marginTop: 8}}>
      <svg width={226} height={226} viewBox="0 0 200 200"><circle cx={100} cy={100} r={94} fill="#10151F" stroke="#E9EEF5" strokeWidth={6} />{Array.from({length: 12}, (_, i) => <path key={i} d={`M${100 + Math.sin(i / 12 * 6.283) * 86},${100 - Math.cos(i / 12 * 6.283) * 86} L${100 + Math.sin(i / 12 * 6.283) * (i % 3 ? 78 : 72)},${100 - Math.cos(i / 12 * 6.283) * (i % 3 ? 78 : 72)}`} stroke="#E9EEF5" strokeWidth={i % 3 ? 3 : 5} />)}{hand(ah, 46, 9, '#FFFFFF')}{hand(am, 68, 6, C.accent)}<circle cx={100} cy={100} r={7} fill={C.accent} /></svg>
      <div style={{textAlign: 'left', width: 420}}><div style={big(120, done ? '#FF5A4D' : C.accent)}>{`${hh}:${String(mm).padStart(2, '0')}`}</div><div style={{...big(34, '#fff'), marginTop: 8}}>{done ? 'ПРОХОД ЗАКРЫТ' : 'ПРОХОД СЖИМАЕТСЯ'}</div></div>
    </div>
  </Panel>);
};
// командующий: портрет и судьба — статус меняется вслед за голосом
const Vlasov: Wg<WK> = ({c}) => {
  const {f, fps, t, s, o} = useW(c), st = t >= T_VBR - 0.05 ? 2 : t >= T_VPL - 0.05 ? 1 : 0, k = pop(f, fps, [c.from + 0.25, T_VPL - 0.05, T_VBR - 0.05][st]), col = [C.accent, '#C9CED8', '#FF5A4D'][st], z = 1 + 0.05 * cl((t - c.from) / (c.to - c.from));
  return (<div style={{position: 'absolute', top: c.y, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: o}}><div style={{width: 900, height: 372, boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 34, padding: 26, transform: `scale(${0.7 + 0.3 * s})`, background: 'rgba(8,12,22,.94)', border: '2px solid rgba(255,255,255,.14)', borderRadius: 26, boxShadow: '0 14px 50px rgba(0,0,0,.6)'}}>
    <div style={{width: 316, height: 316, flex: 'none', borderRadius: 20, overflow: 'hidden', border: `7px solid ${col}`, boxSizing: 'border-box', background: '#1B2740'}}>{PORTRAITS.vlasov && <Img src={staticFile('portraits/vlasov.jpg')} style={{width: '100%', height: '100%', objectFit: 'cover', filter: 'grayscale(1)', transform: `scale(${z})`}} />}</div>
    <div style={{flex: 1}}><div style={big(34, 'rgba(255,255,255,.75)')}>ГЕНЕРАЛ</div><div style={big(88, '#fff')}>ВЛАСОВ</div>
      <div style={{marginTop: 24, height: 104, display: 'flex', alignItems: 'center'}}>{st === 0 ? <div style={{...big(34), lineHeight: 1.25, opacity: cl(k)}}>КОМАНДУЮЩИЙ 2-й<br />УДАРНОЙ АРМИЕЙ</div> : <div style={{...big(st === 1 ? 52 : 35, col), border: `7px solid ${col}`, borderRadius: 14, padding: '12px 20px', transform: `rotate(-2deg) scale(${1.4 - 0.4 * Math.min(1, k)})`}}>{st === 1 ? 'В ПЛЕНУ' : 'ПЕРЕШЁЛ К ВРАГУ'}</div>}</div></div>
  </div></div>);
};
// молчание: строки документа закрашиваются одна за другой
const Decades: Wg<WK> = ({c}) => {
  const {t, s, o} = useW(c), L = [['ВТОРАЯ УДАРНАЯ АРМИЯ', 620, 46], ['МЯСНОЙ БОР, 1942', 440, 40], ['СПИСКИ ПАВШИХ', 360, 40]] as [string, number, number][], t0 = tw('об армии') - 0.1, t1 = tw('десятилетиями');
  return (<div style={{position: 'absolute', top: c.y, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: o}}><div style={{width: 780, height: 318, boxSizing: 'border-box', transform: `scale(${0.7 + 0.3 * s}) rotate(1.2deg)`, background: '#D9D2BC', borderRadius: 8, padding: '24px 36px', boxShadow: '0 18px 60px rgba(0,0,0,.65)', color: '#1B2233', fontFamily: FONT}}>
    <div style={{borderBottom: '4px solid #1B2233', paddingBottom: 12, fontWeight: 900, fontSize: 34}}>О ЧЁМ МОЛЧАЛИ</div>
    {L.map(([x, w, z], i) => { const k = cl((t - t0 - i * (t1 - t0) / 3) / 0.4); return <div key={i} style={{position: 'relative', height: 58, marginTop: i ? 10 : 18, display: 'flex', alignItems: 'center', fontWeight: 900, fontSize: z, whiteSpace: 'nowrap'}}>{x}<div style={{position: 'absolute', left: -8, top: 3, height: 52, width: (w + 90) * k, background: '#0B0F17', borderRadius: 3}} /></div>; })}
  </div></div>);
};
const WGT: Record<WK, Wg<WK>> = {hook: Hook, months: Months, live: Live, ammo: Ammo, cargo: Cargo, gauge: Gauge, bread: Bread, order: Order, june: June, clock: Clock, decades: Decades, vlasov: Vlasov};
export const Callouts: React.FC = () => {
  const {t} = useT();
  return <>{CALLS.map((c, i) => {
    if (t < c.from || t >= c.to) return null;
    switch (c.k) {
      case 'counter': return <Counter key={i} c={c} />;
      case 'stamp': return <Stamp key={i} c={c} />;
      case 'card': return <Card key={i} c={c} />;
      case 'title': return <Title key={i} c={c} />;
      default: { const G = WGT[c.k]; return <G key={i} c={c} />; }
    }
  })}</>;
};

// полоса внизу: дни в кольце, снаряды на исходе
const DAY_K: [number, number][] = [[T_IN, 1], [T_JUN, 4], [T19, 20], [T_300, 20], [tw('Потом он'), 23], [tw('В ночь'), 25], [T_MORN, 26]];
const dayIn = (t: number) => { let i = 0; while (i < DAY_K.length - 2 && DAY_K[i + 1][0] <= t) i++; const a = DAY_K[i], b = DAY_K[i + 1]; return Math.round(a[1] + (b[1] - a[1]) * cl((t - a[0]) / (b[0] - a[0]))); };
export const Bars: React.FC = () => {
  const {t} = useT();
  const from = T_IN + 0.3, to = T_MORN - 0.05;
  if (t < from - 0.3 || t > to) return null;
  const o = Math.min(1, (t - from + 0.3) / 0.4, (to - t) / 0.4), u = cl((t - from) / (T_NOSH + 0.3 - from)), v = 0.55 * (1 - u), hot = v < 0.25;
  return (<div style={{position: 'absolute', top: 1502, left: 90, width: 790, opacity: o}}>
    <div style={{display: 'flex', alignItems: 'center', gap: 18, background: 'rgba(8,12,22,.9)', borderRadius: 18, padding: '12px 22px', boxShadow: '0 10px 40px rgba(0,0,0,.5)'}}>
      <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 30, color: '#fff', whiteSpace: 'nowrap', width: 330}}>В КОЛЬЦЕ <span style={{color: C.accent}}>{dayIn(t)}</span> ДН.</div>
      <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 24, color: hot ? '#FF5A4D' : 'rgba(255,255,255,.75)', whiteSpace: 'nowrap'}}>СНАРЯДЫ</div>
      <div style={{flex: 1, height: 18, borderRadius: 9, background: 'rgba(255,255,255,.14)', overflow: 'hidden'}}><div style={{width: `${v * 100}%`, height: '100%', background: hot ? '#FF5A4D' : C.accent, borderRadius: 9}} /></div>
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
      <div style={{...row(a), fontSize: 62, color: '#fff', lineHeight: 1.1}}>С ВОСТОКА К ЛЕНИНГРАДУ</div>
      <div style={{...row(b), fontSize: 62, color: '#fff', lineHeight: 1.1, marginTop: 4}}>ПРОБИЛАСЬ</div>
      <div style={{...row(c), fontSize: 150, color: C.accent, lineHeight: 1.0, marginTop: 20}}>ВТОРАЯ</div>
      <div style={{...row(c), fontSize: 132, color: C.accent, lineHeight: 1.0, marginTop: 2}}>УДАРНАЯ</div>
      <div style={{display: 'inline-block', marginTop: 28, background: C.sov, borderRadius: 60, padding: '10px 44px', fontSize: 40, color: '#fff', boxShadow: '0 10px 40px rgba(0,0,0,.6)', textShadow: 'none', ...row(d)}}>18 ЯНВАРЯ 1943</div>
    </div>
  );
};

// ── погода: снег зимой ──
type TLs = {t: number; f: number}[];
const lin = (tl: TLs, t: number) => { let i = 0; while (i < tl.length - 1 && tl[i + 1].t <= t) i++; const a = tl[i], b = tl[Math.min(i + 1, tl.length - 1)]; return b.t === a.t ? a.f : a.f + (b.f - a.f) * Math.min(1, Math.max(0, (t - a.t) / (b.t - a.t))); };
const FLAKES = Array.from({length: 100}, (_, i) => ({x: rnd(i, 1) * W, sp: 90 + rnd(i, 2) * 170, ph: rnd(i, 3) * (H + 80), r: 1.6 + rnd(i, 4) * 3.4, amp: 14 + rnd(i, 5) * 36, fq: 0.5 + rnd(i, 6) * 1.2, ph2: rnd(i, 7) * 6.28, a: 0.35 + rnd(i, 8) * 0.5}));
export const Weather: React.FC = () => {
  const {t} = useT();
  const sn = lin(SNOW_TL, t) * 0.6;
  if (sn <= 0.005) return null;
  return (<div style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}>
    {sn > 0.005 && <div style={{position: 'absolute', inset: 0, background: `radial-gradient(ellipse at 50% 48%, rgba(120,170,230,0) 52%, rgba(120,175,235,${(0.2 * sn).toFixed(3)}) 100%)`}} />}
    <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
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


