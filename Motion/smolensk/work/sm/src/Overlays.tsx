import React from 'react';
import {spring, useCurrentFrame, useVideoConfig, staticFile, Img} from 'remotion';
import {C, FONT, PORTRAITS, PHOTOS, W, H} from './theme';
import {dateAt, CALLS, Call, WK, PLATES, FIN_T, FIN2_T, FIN3_T, SNOW_TL, RAIN_TL, DAY_K, tw, rushAt, dayAt, T_KMP, T_GOT, T_GUD, T_FI, T_YA, T_KV, T_3A, T_KO, T_5, T_5G, T_3S, T_TN, T_NM, T30, T_OB, T_RO, T_RK, T11, T_ND, T_DIV, T_NAS, T_GV, T_GVS, T_PR, T_760, T_N100, T_TK, T_RAS, T_FR, T_NEW} from './data';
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
type Wg<K extends string> = React.FC<{c: Extract<Call, {k: K}>}>;
const useW = (c: {from: number; to: number}) => { const {t, f, fps} = useT(); return {t, f, fps, s: pop(f, fps, c.from), o: Math.min(1, (c.to - t) / 0.25)}; };
const cl = (v: number) => Math.min(1, Math.max(0, v));
const big = (sz: number, col = C.accent): React.CSSProperties => ({fontFamily: FONT, fontWeight: 900, fontSize: sz, color: col, lineHeight: 1.05, whiteSpace: 'nowrap'});
// хук: от границы до Днепра за 18 дней
const Hook: Wg<WK> = ({c}) => {
  const {t, s, o} = useW(c), u = rushAt(t), d = dayAt(t), q = Math.max(1, Math.round(18 * u)), L = 760, x = 26 + (L - 60) * u;
  return (<Panel y={c.y} s={Math.max(0.94, s)} o={o} label="НЕМЦЫ ПРОШЛИ">
    <div style={big(150)}>{Math.round(500 * u)} КМ</div>
    <svg width={L} height={118} style={{display: 'block', margin: '8px auto 0'}}>
      {Array.from({length: 18}, (_, i) => <rect key={i} x={i * (L / 18) + 3} y={62} width={L / 18 - 6} height={20} rx={5} fill={i < q ? (i === q - 1 ? C.accent : '#A8342D') : 'rgba(255,255,255,.14)'} />)}
      <g transform={`translate(${x},36)`}><rect x={-26} y={-9} width={52} height={20} rx={5} fill="#8C96A8" /><rect x={-14} y={-22} width={26} height={15} rx={4} fill="#C9CED8" /><path d="M10,-15 L40,-15" stroke="#C9CED8" strokeWidth={6} strokeLinecap="round" />{[-17, -6, 6, 17].map(k => <circle key={k} cx={k} cy={14} r={6.5} fill="#3A4356" stroke="#C9CED8" strokeWidth={2.4} />)}</g>
      <text x={4} y={112} fontFamily={FONT} fontWeight={800} fontSize={24} fill="rgba(255,255,255,.75)">ГРАНИЦА</text><text x={L / 2} y={112} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={28} fill="#fff">ДЕНЬ {d}</text><text x={L - 4} y={112} textAnchor="end" fontFamily={FONT} fontWeight={800} fontSize={24} fill="rgba(255,255,255,.75)">ДНЕПР</text>
    </svg>
  </Panel>);
};
// портрет в рамке; пока фото нет — силуэт
const Face: React.FC<{k: string; col: string; z: number; w?: number; h?: number}> = ({k, col, z, w = 270, h = 316}) => (<div style={{width: w, height: h, flex: 'none', borderRadius: 18, overflow: 'hidden', border: `7px solid ${col}`, boxSizing: 'border-box', background: '#1B2740'}}>
  {PORTRAITS[k] ? <Img src={staticFile(`portraits/${k}.jpg`)} style={{width: '100%', height: '100%', objectFit: 'cover', filter: 'grayscale(1)', transform: `scale(${z})`}} /> : <svg width="100%" height="100%" viewBox="0 0 200 240"><path d="M100,44a40,44 0 1,0 0.01,0ZM18,240Q22,158 74,146L126,146Q178,158 182,240Z" fill="#3A4A6E" /><path d="M56,72Q58,34 100,32Q142,34 144,72L152,78L48,78Z" fill="#2A3753" /></svg>}</div>);
// дневник Гальдера: слева портрет, справа страница, строки проступают вслед за голосом
const Diary = (date: string, rows: {t: string; at: () => number; sz: number; col?: string}[]): Wg<WK> => ({c}) => {
  const {t, s, o} = useW(c), z = 1.02 + 0.05 * cl((t - c.from) / (c.to - c.from));
  return (<div style={{position: 'absolute', top: c.y, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: o}}><div style={{width: 920, height: 372, boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 26, padding: 26, transform: `scale(${0.7 + 0.3 * s})`, background: 'rgba(8,12,22,.94)', border: '2px solid rgba(255,255,255,.14)', borderRadius: 26, boxShadow: '0 14px 50px rgba(0,0,0,.6)'}}>
    <div style={{width: 236, flex: 'none'}}><Face k="halder" col="#C9CED8" z={z} w={236} h={250} /><div style={{...big(31, '#fff'), marginTop: 12, textAlign: 'center'}}>ГАЛЬДЕР</div><div style={{...big(17, 'rgba(255,255,255,.75)'), marginTop: 5, textAlign: 'center'}}>НАЧАЛЬНИК ГЕНШТАБА</div></div>
    <div style={{flex: 1, height: 318, background: '#E9E0C4', borderRadius: 8, boxSizing: 'border-box', padding: '18px 26px', color: '#1B2233', fontFamily: FONT, transform: 'rotate(-1.2deg)', boxShadow: '0 10px 30px rgba(0,0,0,.5)', backgroundImage: 'repeating-linear-gradient(180deg, transparent 0 57px, rgba(27,34,51,.16) 57px 59px)'}}>
      <div style={{display: 'flex', justifyContent: 'space-between', borderBottom: '4px solid #1B2233', paddingBottom: 8, fontWeight: 900, fontSize: 27, whiteSpace: 'nowrap'}}><span>ДНЕВНИК</span><span style={{color: '#A8342D'}}>{date}</span></div>
      {rows.map((r, i) => { const k = cl((t - r.at() + 0.05) / 0.35); return <div key={i} style={{fontWeight: 900, fontSize: r.sz, lineHeight: 1.12, marginTop: i ? 5 : 13, color: r.col ?? '#1B2233', whiteSpace: 'nowrap', opacity: k, clipPath: `inset(-10px ${(1 - k) * 100}% -10px 0)`}}>{r.t}</div>; })}
    </div>
  </div></div>);
};
const Halder1 = Diary('3 ИЮЛЯ 1941', [{t: 'ИДЁТ 12-й ДЕНЬ ВОЙНЫ', at: () => tw('уже записал'), sz: 29}, {t: 'КАМПАНИЯ', at: () => T_KMP, sz: 50}, {t: 'ВЫИГРАНА', at: () => tw('выиграна'), sz: 50}, {t: 'ЗА 14 ДНЕЙ', at: () => tw('за четырнадцать'), sz: 70, col: '#A8342D'}]);
const Halder2 = Diary('11 АВГУСТА 1941', [{t: 'ПРОШЛО 39 ДНЕЙ', at: () => tw('Гальдер пишет'), sz: 29}, {t: 'МЫ НЕДООЦЕНИЛИ', at: () => T_ND, sz: 47}, {t: 'РУССКОГО', at: () => tw('русского колосса'), sz: 52}, {t: 'КОЛОССА', at: () => tw('колосса'), sz: 78, col: '#A8342D'}]);
// клещи: две танковые группы
const Pincer: Wg<WK> = ({c}) => {
  const {f, fps, s, o} = useW(c), a = pop(f, fps, T_GOT - 0.05), b = pop(f, fps, T_GUD - 0.05);
  const tank = <svg width={150} height={76} viewBox="-60 -40 130 70"><rect x={-46} y={-8} width={92} height={24} rx={8} fill="#8C96A8" /><rect x={-22} y={-30} width={44} height={24} rx={6} fill="#C9CED8" /><path d="M20,-19 L64,-19" stroke="#C9CED8" strokeWidth={8} strokeLinecap="round" />{[-34, -17, 0, 17, 34].map(k => <circle key={k} cx={k} cy={17} r={9} fill="#3A4356" stroke="#C9CED8" strokeWidth={3} />)}</svg>;
  const box = (k: number, dir: string, n: string, g: string, pic: React.ReactNode) => <div style={{width: 392, height: 232, borderRadius: 18, boxSizing: 'border-box', padding: '16px 18px', background: 'rgba(255,255,255,.07)', border: `3px solid ${k > 0.5 ? '#C3CAD6' : 'rgba(255,255,255,.14)'}`, display: 'flex', gap: 16, alignItems: 'center', opacity: Math.max(0.15, cl(k)), transform: `scale(${0.86 + 0.14 * k})`}}>{pic}<div style={{textAlign: 'left'}}><div style={big(26, C.accent)}>{dir}</div><div style={{...big(n.length > 5 ? 34 : 60, '#fff'), marginTop: 8}}>{n}</div><div style={{...big(22, 'rgba(255,255,255,.75)'), marginTop: 10, lineHeight: 1.2}}>{g}<br />ТАНКОВАЯ<br />ГРУППА</div></div></div>;
  return (<Panel y={c.y} s={s} o={o} label="КЛЕЩИ ВОКРУГ СМОЛЕНСКА"><div style={{display: 'flex', gap: 18, justifyContent: 'center', marginTop: 16}}>{box(a, 'С СЕВЕРА', 'ГОТ', '3-я', tank)}{box(b, 'С ЮГА', 'ГУДЕРИАН', '2-я', <Face k="guderian" col="#C3CAD6" z={1.04} w={138} h={178} />)}</div></Panel>);
};
// уличные бои: две недели, квартал за кварталом
const Blocks: Wg<WK> = ({c}) => {
  const {t, s, o} = useW(c), n = 14 * cl((t - T_FI - 0.1) / (tw('недели', 0, 'e') + 0.1 - T_FI)), own = (i: number) => Math.sin(i * 2.4 + 0.6 + Math.max(0, t - T_KV) * (1.1 + rnd(i, 3) * 1.5)) > 0;
  return (<Panel y={c.y} s={s} o={o} label="БОИ ЗА ГОРОД"><div style={big(92)}>ДЕНЬ {Math.max(1, Math.round(n))}</div><div style={{display: 'flex', gap: 8, marginTop: 14, justifyContent: 'center'}}>{Array.from({length: 14}, (_, i) => { const on = n > i + 0.4, r = own(i); return <div key={i} style={{width: 48, height: 78, borderRadius: 9, boxSizing: 'border-box', border: `3px solid ${on ? (r ? '#FFB3A8' : '#E9EEF5') : 'rgba(255,255,255,.16)'}`, background: on ? (r ? '#C93A30' : '#8C96A8') : 'rgba(255,255,255,.05)'}} />; })}</div></Panel>);
};
// три армии почти в кольце
const Ring3: Wg<WK> = ({c}) => {
  const {f, fps, t, s, o} = useW(c), k = cl((t - T_KO + 0.4) / 0.9), e = k * k * (3 - 2 * k);   // дуга окружения не замыкается до конца
  return (<Panel y={c.y} s={s} o={o} label="ПОЧТИ В КОЛЬЦЕ"><svg width={760} height={214} viewBox="0 0 760 214" style={{display: 'block', margin: '6px auto 0'}}>
    {['16-я', '19-я', '20-я'].map((n, i) => { const q = pop(f, fps, T_3A + 0.1 + i * 0.28), x = 176 + i * 204; return <g key={n} transform={`translate(${x},107) scale(${Math.max(0.01, q)})`}><rect x={-88} y={-52} width={176} height={104} rx={16} fill="#A8342D" stroke="#FFB3A8" strokeWidth={5} /><text y={6} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={50} fill="#fff">{n}</text><text y={36} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={22} fill="#fff">АРМИЯ</text></g>; })}
    <path d="M714.6,152 A95,95 0 0 1 631,202 L129,202 A95,95 0 0 1 129,12 L631,12 A95,95 0 0 1 714.6,62" fill="none" stroke="#C9CED8" strokeWidth={13} strokeLinecap="round" pathLength={100} strokeDasharray={`${Math.max(0.1, 100 * e)} 200`} />
    <path d="M692,107 L746,107" stroke={C.accent} strokeWidth={10} strokeDasharray="12 9" strokeDashoffset={t * 30} strokeOpacity={cl((t - T_KO - 0.3) / 0.3)} />
  </svg></Panel>);
};
// пять ударных групп
const Five: Wg<WK> = ({c}) => {
  const {f, fps, t, s, o} = useW(c), N = ['МАСЛЕННИКОВ', 'ХОМЕНКО', 'КАЛИНИН', 'РОКОССОВСКИЙ', 'КАЧАЛОВ'], n = N.filter((_, i) => t >= T_5G + i * 0.32).length;
  return (<Panel y={c.y} s={s} o={o} label={t >= T_3S - 0.05 ? 'НА СМОЛЕНСК С ТРЁХ СТОРОН' : 'УДАРНЫЕ ГРУППЫ'}><div style={{display: 'flex', gap: 28, alignItems: 'center', justifyContent: 'center', marginTop: 6}}>
    <div style={{...big(190), width: 170}}>{Math.max(1, n)}</div>
    <div style={{width: 520}}>{N.map((x, i) => { const k = pop(f, fps, T_5G + i * 0.32 - 0.05); return <div key={x} style={{height: 40, marginTop: i ? 5 : 0, borderRadius: 10, background: `rgba(168,52,45,${0.12 + 0.8 * cl(k)})`, border: `2px solid ${k > 0.5 ? '#FFB3A8' : 'rgba(255,255,255,.12)'}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 14, paddingLeft: 16, transform: `translateX(${(1 - cl(k)) * 40}px)`}}><svg width={34} height={24}><path d="M2,12 L22,12 M14,3 L25,12 L14,21" stroke="#fff" strokeOpacity={0.2 + 0.8 * cl(k)} strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg><span style={big(27, `rgba(255,255,255,${0.2 + 0.8 * cl(k)})`)}>{x}</span></div>; })}</div>
  </div></Panel>);
};
// темп наступления: 500 км за 18 дней — около 28 км в день — и остановка
const Speed: Wg<WK> = ({c}) => {
  const {t, s, o} = useW(c), u = cl((t - tw('втянуты')) / (tw('дальше', 0, 'e') - tw('втянуты') - 0.2)), v = 28 * (1 - u * u * (3 - 2 * u)), a = Math.PI * (1 - v / 32) , stop = v < 0.5, jit = stop ? 0 : Math.sin(t * 31) * 0.012;
  const pt = (r: number, q: number) => `${200 + Math.cos(q) * r},${190 - Math.sin(q) * r}`;
  return (<Panel y={c.y} s={s} o={o} label="ТЕМП НАСТУПЛЕНИЯ НА МОСКВУ"><div style={{display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 30, marginTop: 8}}>
    <svg width={400} height={226}><path d={`M${pt(160, Math.PI)} A160,160 0 0 1 ${pt(160, 0)}`} fill="none" stroke="rgba(255,255,255,.14)" strokeWidth={26} strokeLinecap="round" />{v > 0.3 && <path d={`M${pt(160, Math.PI)} A160,160 0 0 1 ${pt(160, a)}`} fill="none" stroke={C.accent} strokeWidth={26} strokeLinecap="round" />}
      {Array.from({length: 9}, (_, i) => { const q = Math.PI * (1 - i / 8); return <path key={i} d={`M${pt(136, q)} L${pt(118, q)}`} stroke="#E9EEF5" strokeWidth={5} strokeLinecap="round" />; })}
      <path d={`M200,190 L${pt(122, a + jit)}`} stroke={stop ? '#FF5A4D' : '#fff'} strokeWidth={11} strokeLinecap="round" /><circle cx={200} cy={190} r={17} fill={stop ? '#FF5A4D' : '#fff'} /></svg>
    <div style={{width: 330}}><div style={big(150, stop ? '#FF5A4D' : C.accent)}>{Math.round(v)}</div><div style={{...big(38, '#fff'), marginTop: 4}}>КМ В ДЕНЬ</div></div>
  </div></Panel>);
};
// приказ перейти к обороне
const Order: Wg<WK> = ({c}) => {
  const {f, fps, s, o} = useW(c), a = pop(f, fps, tw('группа армий', 1) - 0.05), b = pop(f, fps, T_OB - 0.05);
  return (<div style={{position: 'absolute', top: c.y, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: o}}><div style={{width: 780, height: 318, boxSizing: 'border-box', position: 'relative', transform: `scale(${0.7 + 0.3 * s}) rotate(-1.4deg)`, background: '#E9E0C4', borderRadius: 8, padding: '24px 36px', boxShadow: '0 18px 60px rgba(0,0,0,.65)', color: '#1B2233', fontFamily: FONT}}>
    <div style={{display: 'flex', justifyContent: 'space-between', borderBottom: '4px solid #1B2233', paddingBottom: 12, fontWeight: 900, fontSize: 36, whiteSpace: 'nowrap'}}><span>ДИРЕКТИВА № 34</span><span style={{color: '#A8342D'}}>30 ИЮЛЯ 1941</span></div>
    <div style={{fontWeight: 800, fontSize: 36, marginTop: 20, opacity: cl(a), transform: `translateX(${(1 - cl(a)) * 30}px)`}}>ГРУППЕ АРМИЙ «ЦЕНТР»</div>
    <div style={{display: 'inline-block', marginTop: 24, border: '8px solid #A8342D', borderRadius: 12, padding: '4px 30px', fontWeight: 900, fontSize: 76, color: '#A8342D', transform: `rotate(-3deg) scale(${1.5 - 0.5 * Math.min(1, b)})`, opacity: cl(b)}}>К ОБОРОНЕ</div>
  </div></div>);
};
// Рокоссовский: портрет и разорванное кольцо
const Rok: Wg<WK> = ({c}) => {
  const {f, fps, t, s, o} = useW(c), z = 1.02 + 0.05 * cl((t - c.from) / (c.to - c.from)), a = pop(f, fps, T_RK - 0.05), t1 = tw('пробить'), k = cl((t - t1) / 0.6), g = 34 * k;
  return (<div style={{position: 'absolute', top: c.y, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: o}}><div style={{width: 900, height: 372, boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 34, padding: 26, transform: `scale(${0.7 + 0.3 * s})`, background: 'rgba(8,12,22,.94)', border: '2px solid rgba(255,255,255,.14)', borderRadius: 26, boxShadow: '0 14px 50px rgba(0,0,0,.6)'}}>
    <Face k="rokossovsky" col={C.accent} z={z} w={300} h={316} />
    <div style={{flex: 1}}><div style={big(32, 'rgba(255,255,255,.75)')}>ГЕНЕРАЛ</div><div style={{...big(52, '#fff'), opacity: Math.max(0.25, cl(a))}}>РОКОССОВСКИЙ</div>
      <svg width={500} height={190} viewBox="0 0 500 190" style={{display: 'block', marginTop: 12}}><circle cx={150} cy={95} r={78} fill="rgba(168,52,45,.55)" stroke="none" /><circle cx={150} cy={95} r={78} fill="none" stroke="#C9CED8" strokeWidth={15} pathLength={360} strokeDasharray={`${360 - 2 * g} ${2 * g}`} strokeDashoffset={-g} /><text x={150} y={90} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={30} fill="#fff">ДВЕ</text><text x={150} y={122} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={30} fill="#fff">АРМИИ</text>
        <path d={`M470,95 L${470 - 200 * cl((t - T_RK - 0.1) / (t1 - T_RK))},95`} stroke="#FF6A5A" strokeWidth={24} strokeLinecap="butt" /><path d={`M${248 + 222 * (1 - cl((t - T_RK - 0.1) / (t1 - T_RK)))},95 l34,-32 l0,64 Z`} fill="#FF6A5A" /></svg></div>
  </div></div>);
};
// 200 дивизий ждали — 360 насчитали: точка — дивизия
const DOTS = Array.from({length: 360}, (_, i) => ({x: Math.floor(i / 10) * 22.4 + 11, y: (i % 10) * 20.5 + 11}));
const dotsD = (a: typeof DOTS) => a.map(p => `M${p.x - 7.4},${p.y}a7.4,7.4 0 1,0 14.8,0a7.4,7.4 0 1,0 -14.8,0Z`).join('');
const Divs: Wg<WK> = ({c}) => {
  const {t, s, o} = useW(c), a = Math.round(200 * cl((t - T_DIV) / 0.65)), b = Math.round(160 * cl((t - T_NAS - 0.05) / 1.35)), two = t >= T_NAS - 0.05;
  return (<Panel y={c.y} s={s} o={o} label={two ? 'НАСЧИТАЛИ СОВЕТСКИХ ДИВИЗИЙ' : 'ЖДАЛИ СОВЕТСКИХ ДИВИЗИЙ'}><div style={big(112, two ? '#FF6A5A' : '#fff')}>{a + b}</div>
    <svg width={808} height={208} style={{display: 'block', margin: '10px auto 0'}}><path d={dotsD(DOTS.slice(a + b))} fill="rgba(255,255,255,.09)" /><path d={dotsD(DOTS.slice(0, a))} fill="#E9EEF5" />{b > 0 && <path d={dotsD(DOTS.slice(200, 200 + b))} fill="#FF5A4D" />}</svg></Panel>);
};
// первые гвардейские: старый номер → новый
const Guards: Wg<WK> = ({c}) => {
  const {f, fps, t, s, o} = useW(c), G = [['100-я', '1-я'], ['127-я', '2-я'], ['153-я', '3-я'], ['161-я', '4-я']], tn = tw('гвардейскими');
  return (<Panel y={c.y} s={s} o={o} label="ПЕРВЫЕ ГВАРДЕЙСКИЕ ДИВИЗИИ"><div style={{display: 'flex', gap: 14, justifyContent: 'center', marginTop: 16}}>{G.map(([a, b], i) => { const k = pop(f, fps, T_GV + 0.1 + i * 0.3), q = pop(f, fps, T_GVS + 0.1 + i * 0.28), on = q > 0.5, sh = Math.max(0, 1 - Math.abs(t - tn - 0.1 - i * 0.08) / 0.3);
    return <div key={a} style={{width: 196, height: 232, borderRadius: 18, boxSizing: 'border-box', paddingTop: 14, background: on ? 'rgba(168,52,45,.55)' : 'rgba(255,255,255,.07)', border: `4px solid ${on ? C.accent : 'rgba(255,255,255,.2)'}`, opacity: cl(k), transform: `scale(${0.8 + 0.2 * k + 0.05 * sh})`}}>
      <svg width={104} height={108} viewBox="-52 -50 104 104" style={{display: 'block', margin: '0 auto'}}><path d={Array.from({length: 10}, (_, j) => { const r = j % 2 ? 19 : 47, an = -Math.PI / 2 + j * Math.PI / 5; return `${j ? 'L' : 'M'}${Math.cos(an) * r},${Math.sin(an) * r}`; }).join('') + 'Z'} fill={on ? C.accent : '#5A6478'} stroke="#0B0F17" strokeWidth={3} transform={`rotate(${(1 - cl(q)) * -70})`} /></svg>
      <div style={{...big(on ? 48 : 40, on ? C.accent : '#fff'), marginTop: 6}}>{on ? b : a}</div><div style={{...big(on ? 21 : 22, 'rgba(255,255,255,.85)'), marginTop: 6}}>{on ? 'ГВАРДЕЙСКАЯ' : 'ДИВИЗИЯ'}</div></div>; })}</div></Panel>);
};
// потери: фигурка — десять тысяч человек
const MAN = (x: number, y: number) => `M${x + 11},${y}a7.6,7.6 0 1,0 0.01,0ZM${x},${y + 42}L${x},${y + 25}Q${x},${y + 17} ${x + 11},${y + 17}Q${x + 22},${y + 17} ${x + 22},${y + 25}L${x + 22},${y + 42}Z`;
const Loss: Wg<WK> = ({c}) => {
  const {f, fps, t, s, o} = useW(c), u = cl((t - T_760 - 0.25) / (tw('тысяч человек') - T_760 - 0.2)), n = Math.round(76 * u), g = pop(f, fps, T_N100 + 0.1), w = pop(f, fps, tw('ранеными')), m = Math.round(10 * cl((t - tw('около ста')) / 0.7)), at = (i: number) => MAN((i % 26) * 32 + 4, Math.floor(i / 26) * 50 + 2);
  return (<Panel y={c.y} s={s} o={o} label="ПОТЕРИ КРАСНОЙ АРМИИ"><div style={big(108, '#FF6A5A')}>{ru(n * 10000)}</div>
    <svg width={836} height={154} style={{display: 'block', margin: '6px auto 0'}}><path d={Array.from({length: 76}, (_, i) => i < n ? '' : at(i)).join('')} fill="rgba(255,255,255,.1)" /><path d={Array.from({length: n}, (_, i) => at(i)).join('')} fill="#FF6A5A" /><path d={Array.from({length: Math.round(27 * w)}, (_, i) => at(49 + i)).join('')} fill="#FFB454" /></svg>
    <div style={{position: 'absolute', left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 90, marginTop: 14, opacity: cl((T_N100 - 0.1 - t) / 0.25)}}>
      {[['486 000', 'УБИТЫ И В ПЛЕНУ', '#FF6A5A', pop(f, fps, tw('убитыми'))], ['273 000', 'РАНЕНЫ', '#FFB454', w]].map(([a, b, col, k]) => <div key={a as string} style={{textAlign: 'center', opacity: cl(k as number), transform: `scale(${0.8 + 0.2 * (k as number)})`}}><div style={big(46, col as string)}>{a}</div><div style={{...big(24, '#fff'), marginTop: 4}}>{b}</div></div>)}
    </div>
    <div style={{display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 24, height: 76, borderTop: '2px solid rgba(255,255,255,.16)', marginTop: 8, paddingTop: 8, opacity: cl(g)}}><span style={big(34, '#C9CED8')}>НЕМЦЫ</span><svg width={330} height={46}><path d={Array.from({length: m}, (_, i) => MAN(i * 32 + 4, 2)).join('')} fill="#C9CED8" /></svg><span style={big(52, '#fff')}>≈100 000</span></div>
  </Panel>);
};
// танки: осталось меньше половины
const Tanks: Wg<WK> = ({c}) => {
  const {t, s, o} = useW(c), t0 = tw('осталось меньше') - 0.1, n = 20 - Math.round(11 * cl((t - t0) / 1.2)), ic = (x: number, y: number, on: boolean, i: number) => <g key={i} transform={`translate(${x},${y})`} opacity={on ? 1 : 0.2}><rect x={-26} y={-3} width={52} height={15} rx={5} fill="#8C96A8" /><rect x={-13} y={-17} width={26} height={15} rx={4} fill="#C9CED8" /><path d="M12,-10 L36,-10" stroke="#C9CED8" strokeWidth={5} strokeLinecap="round" />{[-18, -6, 6, 18].map(k => <circle key={k} cx={k} cy={13} r={5.4} fill="#3A4356" stroke="#C9CED8" strokeWidth={2} />)}{!on && <path d="M-22,-18 L24,18 M24,-18 L-22,18" stroke="#FF5A4D" strokeWidth={7} strokeLinecap="round" />}</g>;
  return (<Panel y={c.y} s={s} o={o} label="ТАНКИ НЕМЕЦКИХ ДИВИЗИЙ"><svg width={820} height={132} style={{display: 'block', margin: '18px auto 0'}}>{Array.from({length: 20}, (_, i) => ic(42 + (i % 10) * 80, 32 + Math.floor(i / 10) * 66, i < n, i))}</svg><div style={{...big(56, t >= tw('меньше половины') - 0.05 ? C.accent : '#fff'), marginTop: 12}}>{t >= tw('меньше половины') - 0.05 ? 'МЕНЬШЕ ПОЛОВИНЫ' : 'ОСТАЛОСЬ В СТРОЮ'}</div></Panel>);
};
// потерянные месяцы: лето ушло, впереди грязь и мороз
const Season: Wg<WK> = ({c}) => {
  const {f, fps, t, s, o} = useW(c), M = ['ИЮЛ', 'АВГ', 'СЕН', 'ОКТ', 'НОЯ'], a = pop(f, fps, T_RAS + 0.35), b = pop(f, fps, T_FR - 0.05);
  const drop = <svg width={90} height={92} viewBox="0 0 90 92"><path d="M18,40 a16,16 0 0 1 6,-30 a22,22 0 0 1 40,4 a14,14 0 0 1 6,26 Z" fill="#C9D6EA" />{[22, 42, 62].map((x, i) => <path key={i} d={`M${x},${50 + ((t * 40 + i * 9) % 22)} l-6,16`} stroke="#7FB6F2" strokeWidth={6} strokeLinecap="round" />)}</svg>;
  const flake = <svg width={90} height={92} viewBox="-45 -46 90 92"><g transform={`rotate(${t * 30})`}>{[0, 60, 120].map(r => <g key={r} transform={`rotate(${r})`}><path d="M0,-38 L0,38 M-10,-30 L0,-20 L10,-30 M-10,30 L0,20 L10,30" stroke="#E6F2FF" strokeWidth={6} fill="none" strokeLinecap="round" /></g>)}</g></svg>;
  return (<Panel y={c.y} s={s} o={o} label="ЛЕТНИЕ МЕСЯЦЫ ПОТЕРЯНЫ"><div style={{display: 'flex', gap: 12, justifyContent: 'center', marginTop: 16}}>{M.map((m, i) => { const war = i < 2, k = i === 3 ? a : i === 4 ? b : 1, on = i < 3 || k > 0.4, bg = war ? '#A8342D' : i === 3 ? 'rgba(111,86,56,.95)' : i === 4 ? 'rgba(70,120,180,.95)' : '#5A6478';
    return <div key={m} style={{width: 154, height: 236, borderRadius: 16, boxSizing: 'border-box', border: `4px solid ${on ? (war ? '#FFB3A8' : '#fff') : 'rgba(255,255,255,.16)'}`, background: on ? bg : 'rgba(255,255,255,.06)', transform: `scale(${i > 2 ? 0.86 + 0.14 * cl(k) : 1})`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'space-between', padding: '14px 0 16px'}}><div style={big(42, on ? '#fff' : 'rgba(255,255,255,.4)')}>{m}</div>
      {war ? <svg width={90} height={92} viewBox="-45 -46 90 92"><path d="M-30,30 L30,-30 M30,30 L-30,-30" stroke="#fff" strokeWidth={11} strokeLinecap="round" /></svg> : i === 3 ? <div style={{opacity: cl(a)}}>{drop}</div> : i === 4 ? <div style={{opacity: cl(b)}}>{flake}</div> : <svg width={90} height={92} viewBox="-45 -46 90 92"><path d="M0,-34 L0,26 M-22,6 L0,30 L22,6" stroke="#fff" strokeWidth={11} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>}
      <div style={big(23, on ? '#fff' : 'rgba(255,255,255,.4)')}>{war ? 'БОИ' : i === 3 ? 'ГРЯЗЬ' : i === 4 ? 'МОРОЗ' : 'НА КИЕВ'}</div></div>; })}</div></Panel>);
};
const WGT: Record<WK, Wg<WK>> = {hook: Hook, halder1: Halder1, halder2: Halder2, pincer: Pincer, blocks: Blocks, ring3: Ring3, five: Five, speed: Speed, order: Order, rok: Rok, divs: Divs, guards: Guards, loss: Loss, tanks: Tanks, season: Season};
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

// полоса внизу: день сражения
const dayIn = (t: number) => { let i = 0; while (i < DAY_K.length - 2 && DAY_K[i + 1][0] <= t) i++; const a = DAY_K[i], b = DAY_K[i + 1]; return a[1] + (b[1] - a[1]) * cl((t - a[0]) / (b[0] - a[0])); };
export const Bars: React.FC = () => {
  const {t} = useT(), from = T_NEW + 0.3, to = T_PR - 0.1;
  if (t < from - 0.3 || t > to) return null;
  const o = Math.min(1, (t - from + 0.3) / 0.4, (to - t) / 0.4), d = dayIn(t);
  return (<div style={{position: 'absolute', top: 1502, left: 90, width: 790, opacity: o}}>
    <div style={{display: 'flex', alignItems: 'center', gap: 18, background: 'rgba(8,12,22,.9)', borderRadius: 18, padding: '12px 22px', boxShadow: '0 10px 40px rgba(0,0,0,.5)'}}>
      <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 30, color: '#fff', whiteSpace: 'nowrap', width: 330}}>ДЕНЬ БОЁВ <span style={{color: C.accent}}>{Math.round(d)}</span></div>
      <div style={{flex: 1, height: 18, borderRadius: 9, background: 'rgba(255,255,255,.14)', overflow: 'hidden'}}><div style={{width: `${d / 63 * 100}%`, height: '100%', background: C.accent, borderRadius: 9}} /></div>
      <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 24, color: 'rgba(255,255,255,.75)', whiteSpace: 'nowrap'}}>2 МЕСЯЦА</div>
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
      <div style={{...row(a), fontSize: 62, color: '#fff', lineHeight: 1.1}}>ДВА МЕСЯЦА, КОТОРЫХ</div>
      <div style={{...row(b), fontSize: 62, color: '#fff', lineHeight: 1.1, marginTop: 4}}>НЕ ХВАТИЛО ДО МОСКВЫ</div>
      <div style={{...row(c), fontSize: 80, color: C.accent, lineHeight: 1.0, marginTop: 26}}>ОСТАЛИСЬ ПОД</div>
      <div style={{...row(c), fontSize: 108, color: C.accent, lineHeight: 1.0, marginTop: 4}}>СМОЛЕНСКОМ</div>
      <div style={{display: 'inline-block', marginTop: 28, background: C.sov, borderRadius: 60, padding: '10px 44px', fontSize: 40, color: '#fff', boxShadow: '0 10px 40px rgba(0,0,0,.6)', textShadow: 'none', ...row(d)}}>10 ИЮЛЯ – 10 СЕНТЯБРЯ 1941</div>
    </div>
  );
};

// ── погода: осенний дождь и снег ──
type TLs = {t: number; f: number}[];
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


