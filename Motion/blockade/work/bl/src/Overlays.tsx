import React from 'react';
import {spring, useCurrentFrame, useVideoConfig, staticFile, Img} from 'remotion';
import {C, FONT, PORTRAITS, PHOTOS, W, H, COL} from './theme';
import {dateAt, CALLS, Call, PLATES, FIN_T, FIN2_T, FIN3_T, SNOW_TL, CH, CHD, ATT, ATT_ON, DIARY, DIARY_ON, T_RW, T_SAL, SALVO_N, tw, gapAt, stampFit, LAST_E} from './data';
import words from './audio-words.json';

const useT = () => { const fr = useCurrentFrame(); const {fps} = useVideoConfig(); const t = fr / fps; return {t, f: fr, fps}; };
const pop = (f: number, fps: number, start: number) => spring({frame: f - start * fps, fps, config: {damping: 13, stiffness: 160, mass: 0.7}});
const rnd = (i: number, k: number) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
const ru = (n: number) => n.toLocaleString('ru-RU');
const cl = (v: number) => Math.min(1, Math.max(0, v));
const SH = '0 6px 30px #000, 0 0 4px #000', RED = '#FF5A4D';
type K<T extends Call['k']> = {c: Extract<Call, {k: T}>};

// ── шапка: дата, день блокады, глава ──
export const Pill: React.FC = () => {
  const {t} = useT();
  if (t >= FIN_T) return null;
  const d = dateAt(t), ci = CH.filter(c => t >= c.t).length, o = ci ? cl((t - CH[ci - 1].t - CHD) / 0.4) : 0;
  return (<div style={{position: 'absolute', top: 54, left: COL.x, display: 'flex', alignItems: 'center', gap: 18}}>
    <div style={{display: 'flex', alignItems: 'center', gap: 16, background: '#E9ECF2', borderRadius: 50, padding: '10px 32px', boxShadow: '0 10px 40px rgba(0,0,0,.5)', minWidth: 350, justifyContent: 'center'}}>
      <span style={{fontFamily: FONT, fontWeight: 900, fontSize: 46, color: '#0B1220', whiteSpace: 'nowrap'}}>{d.text}</span>
      <span style={{display: 'flex', flexDirection: 'column', lineHeight: 1.08}}>
        <span style={{fontFamily: FONT, fontWeight: 800, fontSize: 20, color: '#0B1220', whiteSpace: 'nowrap'}}>{d.year}</span>
        <span style={{fontFamily: FONT, fontWeight: 800, fontSize: 20, color: C.south, whiteSpace: 'nowrap'}}>{d.tag}</span>
      </span>
    </div>
    {ci > 0 && t < CH[12].t + 34 && <div style={{opacity: o, fontFamily: FONT, fontWeight: 800, fontSize: 24, color: '#fff', background: 'rgba(8,12,22,.82)', borderRadius: 30, padding: '10px 24px', whiteSpace: 'nowrap'}}><span style={{color: C.accent}}>{ci}</span> · {CH[ci - 1].n}</div>}
  </div>);
};
// ── титул главы в левой колонке ──
export const Chapters: React.FC = () => {
  const {t, f, fps} = useT();
  const i = CH.findIndex(c => t >= c.t - 0.05 && t < c.t + CHD); if (i < 0) return null;
  const c = CH[i], a = pop(f, fps, c.t), b = pop(f, fps, c.t + 0.15), o = cl((c.t + CHD - t) / 0.3), long = Math.max(...c.n.split(' ').map(x => x.length));
  return (<div style={{position: 'absolute', left: COL.x, top: 300, width: 820, opacity: o, fontFamily: FONT, fontWeight: 900, textShadow: SH}}>
    <div style={{display: 'flex', alignItems: 'center', gap: 22, opacity: cl(a), transform: `translateX(${(1 - a) * -50}px)`}}><div style={{width: 90 * cl(a), height: 8, background: C.accent, borderRadius: 4}} /><span style={{fontSize: 40, color: C.accent, letterSpacing: 4}}>ГЛАВА {i + 1}</span></div>
    <div style={{fontSize: Math.min(92, Math.floor(790 / (0.8 * long))), color: '#fff', lineHeight: 1.02, marginTop: 18, opacity: cl(b), transform: `translateX(${(1 - b) * -70}px)`}}>{c.n}</div>
    <div style={{fontSize: 34, color: '#C9CED8', marginTop: 18, letterSpacing: 3, opacity: cl(b)}}>{c.d}</div>
  </div>);
};
// ── лента «пять попыток» вверху справа ──
const Try: React.FC<{st: 'wait' | 'now' | 'bad' | 'ok' | 'ask'; r: number; k?: number; n: number; t: number}> = ({st, r, k = 1, n, t}) => {
  const col = st === 'bad' ? RED : st === 'ok' || st === 'now' || st === 'ask' ? C.accent : 'rgba(255,255,255,.28)', p = st === 'now' ? 0.5 + 0.5 * Math.sin(t * 5) : 0;
  return (<svg width={r * 2.3} height={r * 2.3} viewBox="-46 -46 92 92" style={{overflow: 'visible'}}>
    {st === 'now' && <circle r={40 + p * 6} fill="none" stroke={C.accent} strokeWidth={3} strokeOpacity={0.7 - p * 0.5} />}
    <circle r={37} fill={st === 'ok' ? C.accent : 'rgba(8,12,22,.9)'} stroke={col} strokeWidth={6} />
    {st === 'bad' && <path d="M-14,-14 L14,14 M14,-14 L-14,14" stroke={RED} strokeWidth={9} strokeLinecap="round" transform={`scale(${k})`} />}
    {st === 'ok' && <path d="M-17,1 L-5,14 L18,-13" fill="none" stroke="#0B1220" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" transform={`scale(${k})`} />}
    {(st === 'now' || st === 'wait' || st === 'ask') && <text y={13} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={36} fill={col}>{st === 'ask' ? '?' : n}</text>}
  </svg>);
};
export const Attempts: React.FC = () => {
  const {t, f, fps} = useT();
  if (t < ATT_ON[0] || t > ATT_ON[1]) return null;
  const o = Math.min(cl((t - ATT_ON[0]) / 0.4), cl((ATT_ON[1] - t) / 0.4));
  return (<div style={{position: 'absolute', top: 50, right: 80, opacity: o, background: 'rgba(8,12,22,.86)', borderRadius: 22, padding: '10px 22px 8px', boxShadow: '0 10px 40px rgba(0,0,0,.5)', textAlign: 'center'}}>
    <div style={{fontFamily: FONT, fontWeight: 800, fontSize: 19, color: 'rgba(255,255,255,.8)', letterSpacing: 2}}>ПОПЫТКИ ПРОРЫВА</div>
    <div style={{display: 'flex', gap: 12, marginTop: 5}}>{ATT.map((a, i) => <Try key={i} n={i + 1} t={t} r={21} k={Math.min(1.15, pop(f, fps, a.end))} st={t >= a.end ? (a.ok ? 'ok' : 'bad') : t >= a.on ? 'now' : 'wait'} />)}</div>
  </div>);
};

// ── субтитры: одна строка, активное слово жёлтое с подчёркиванием ──
type Wd = {w: string; s: number; e: number};
const WORDS = words as Wd[];
const bare = (w: string) => w.replace(/[.,:?!»"]+$/, m => (m.includes('»') ? '»' : '')).replace(/^["]+/, '');
const CHUNKS: Wd[][] = (() => {
  const out: Wd[][] = []; let cur: Wd[] = [];
  WORDS.forEach((w, i) => {
    cur.push(w);
    const len = cur.reduce((a, c) => a + bare(c.w).length + 1, 0), stop = /[.?!:]»?$/.test(w.w), comma = /,»?$/.test(w.w), nx = WORDS[i + 1];
    const short = bare(w.w).replace(/[«»]/g, '').length <= 3 && !stop && !comma, nl = nx ? bare(nx.w).length + 1 : 99;
    if (stop || (comma && len >= 9) || (!short && (len >= 24 || len + nl > 30)) || len + nl > 36) { out.push(cur); cur = []; }
  });
  if (cur.length) out.push(cur);
  return out;
})();
const CHUNK_OF = CHUNKS.flatMap((c, ci) => c.map((_, wi) => [ci, wi]));
export const Subtitles: React.FC = () => {
  const {t} = useT();
  let gi = -1;
  for (let i = WORDS.length - 1; i >= 0; i--) { if (t >= WORDS[i].s) { gi = i; break; } }
  const nx = WORDS[gi + 1], hold = gi >= 0 && nx && nx.s - WORDS[gi].e < 0.5 ? nx.s : gi >= 0 ? WORDS[gi].e + 0.25 : 0;
  if (gi < 0 || t >= hold) return null;
  const [ci, wi] = CHUNK_OF[gi], ch = CHUNKS[ci];
  return (<div style={{position: 'absolute', top: 898, left: 40, right: 40, display: 'flex', justifyContent: 'center', gap: 18}}>
    {ch.map((w, i) => {
      const active = i === wi || (bare(w.w).length <= 3 && i + 1 === wi);
      return <span key={i} style={{fontFamily: FONT, fontWeight: 900, fontSize: 58, textTransform: 'uppercase', whiteSpace: 'nowrap', color: active ? C.accent : '#fff', textShadow: '0 4px 18px rgba(0,0,0,.95), 0 0 4px #000, 0 0 2px #000', borderBottom: `6px solid ${active ? C.accent : 'transparent'}`, lineHeight: 1.12}}>{bare(w.w)}</span>;
    })}
  </div>);
};

// ── виджеты левой колонки ──
const Box: React.FC<{y: number; o?: number; children: React.ReactNode; tr?: string}> = ({y, o = 1, tr, children}) => <div style={{position: 'absolute', top: y, left: COL.x, width: COL.w, opacity: o, transform: tr, display: 'flex', justifyContent: 'center'}}>{children}</div>;
const Counter: React.FC<K<'counter'>> = ({c}) => {
  const {t, f, fps} = useT();
  const s = pop(f, fps, c.from), e = 1 - Math.pow(1 - cl((t - c.from) / 1.1), 3), n = ru(Math.round(c.n * e)), full = (c.pre ?? '') + ru(c.n) + (c.suf ?? '');
  const tight = (c.y ?? 330) >= 690, fs = Math.min(tight ? 118 : 176, Math.floor(COL.w / (0.66 * full.length)));
  return (<Box y={(c.y ?? 330) - (tight ? 6 : 0)} o={cl((c.to - t) / 0.3)} tr={`scale(${0.6 + 0.4 * s})`}><div style={{textAlign: 'center', fontFamily: FONT, fontWeight: 900, whiteSpace: 'nowrap'}}>
    <div style={{fontSize: fs, color: C.accent, lineHeight: 1.05, textShadow: '0 8px 40px rgba(0,0,0,.85), 0 0 30px rgba(255,197,49,.3), 0 0 4px #000', fontVariantNumeric: 'tabular-nums'}}>{c.pre ?? ''}{n}{c.suf ?? ''}</div>
    <div style={{fontSize: Math.min(tight ? 38 : 46, Math.floor(COL.w / (0.76 * c.text.length))), color: '#fff', textShadow: SH, marginTop: 2}}>{c.text}</div>
  </div></Box>);
};
const Stamp: React.FC<K<'stamp'>> = ({c}) => {
  const {t, f, fps} = useT();
  const s = spring({frame: f - c.from * fps, fps, config: {damping: 9, stiffness: 220, mass: 0.6}}), col = c.color || C.south, {lines, fs} = stampFit(c);
  return (<Box y={c.y ?? 380} o={cl((c.to - t) / 0.25)}><div style={{transform: `rotate(${c.rot ?? -2}deg) scale(${1.22 - 0.22 * Math.min(1, s)})`, border: `${fs > 50 ? 8 : 6}px solid ${col}`, borderRadius: 14, padding: fs > 50 ? '10px 30px' : '7px 24px', background: 'rgba(11,18,32,.78)', fontFamily: FONT, fontWeight: 900, fontSize: fs, color: col, letterSpacing: 1, lineHeight: 1.12, boxShadow: `0 0 0 3px rgba(0,0,0,.4), inset 0 0 20px ${col}33`, textAlign: 'center', whiteSpace: 'nowrap'}}>{lines.map((l, i) => <div key={i}>{l}</div>)}</div></Box>);
};
const Card: React.FC<K<'card'>> = ({c}) => {
  const {t, f, fps} = useT();
  const s = pop(f, fps, c.from), has = c.portrait && PORTRAITS[c.portrait];
  return (<Box y={c.y ?? 330} o={Math.min(cl(s), cl((c.to - t) / 0.25))} tr={`translateX(${(1 - s) * -60}px)`}><div style={{display: 'flex', alignItems: 'center', gap: 24, width: '100%'}}>
    <div style={{width: 158, height: 158, borderRadius: 79, border: `7px solid ${C.accent}`, overflow: 'hidden', flex: 'none', background: '#1B2740', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 10px 40px rgba(0,0,0,.6)'}}>
      {has ? <Img src={staticFile(`portraits/${c.portrait}.jpg`)} style={{width: '100%', height: '100%', objectFit: 'cover', filter: 'grayscale(1)'}} /> : <span style={{fontFamily: FONT, fontWeight: 900, fontSize: 74, color: '#fff'}}>{c.who}</span>}
    </div>
    <div style={{flex: 1, background: 'rgba(8,12,22,.9)', borderRadius: 20, padding: '18px 26px', boxShadow: '0 10px 40px rgba(0,0,0,.5)'}}>
      <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 38, color: '#fff', lineHeight: 1.12}}>{c.text}</div>
      <div style={{fontFamily: FONT, fontWeight: 800, fontSize: 23, color: C.accent, marginTop: 8, lineHeight: 1.2}}>{c.name}</div>
    </div>
  </div></Box>);
};
const Title: React.FC<K<'title'>> = ({c}) => {
  const {t, f, fps} = useT();
  const a = pop(f, fps, c.from), b = pop(f, fps, c.from + 0.22), fit = (s: string, m: number) => Math.min(m, Math.floor(COL.w / (0.79 * s.length)));
  return (<Box y={c.y ?? 330} o={cl((c.to - t) / 0.3)}><div style={{textAlign: 'center', fontFamily: FONT, fontWeight: 900, textShadow: SH, whiteSpace: 'nowrap'}}>
    <div style={{fontSize: fit(c.a, 92), color: '#fff', lineHeight: 1.05, transform: `scale(${0.7 + 0.3 * a})`, opacity: cl(a)}}>{c.a}</div>
    <div style={{fontSize: fit(c.b, 92), color: C.accent, lineHeight: 1.1, marginTop: 6, transform: `scale(${0.7 + 0.3 * b})`, opacity: cl(b)}}>{c.b}</div>
  </div></Box>);
};
const Panel: React.FC<{c: Call; label: string; children: React.ReactNode; w?: number}> = ({c, label, children, w}) => {
  const {t, f, fps} = useT(), s = pop(f, fps, c.from);
  return (<Box y={c.y ?? 330} o={Math.min(cl(s * 2), cl((c.to - t) / 0.25))}><div style={{transform: `scale(${0.8 + 0.2 * s})`, transformOrigin: '50% 30%', background: 'rgba(8,12,22,.93)', border: '2px solid rgba(255,255,255,.14)', borderRadius: 26, padding: '18px 30px 24px', boxShadow: '0 14px 50px rgba(0,0,0,.6)', textAlign: 'center', minWidth: 440, width: w, boxSizing: 'border-box', fontFamily: FONT}}>
    <div style={{fontWeight: 800, fontSize: 27, color: 'rgba(255,255,255,.78)', letterSpacing: 2, whiteSpace: 'nowrap'}}>{label}</div>{children}</div></Box>);
};
const Live: React.FC<K<'live'>> = ({c}) => { const {t} = useT(); return <Panel c={c} label={c.text}><div style={{fontWeight: 900, fontSize: 96, color: C.accent, lineHeight: 1.0, fontVariantNumeric: 'tabular-nums'}}>{Math.max(0, Math.round(gapAt(t)))} КМ</div></Panel>; };
const Clock: React.FC<K<'clock'>> = ({c}) => {
  const {t} = useT(), [h, m] = c.text.split(':').map(Number), e = 1 - Math.pow(1 - cl((t - c.from) / 0.9), 3), mm = (h * 60 + m - 90 * (1 - e)), tick = Array.from({length: 12}, (_, i) => i * 30);
  return (<Panel c={c} label={c.label}><div style={{display: 'flex', alignItems: 'center', gap: 34, marginTop: 10}}>
    <svg width={170} height={170} viewBox="-85 -85 170 170"><circle r={78} fill="#E9ECF2" stroke={C.accent} strokeWidth={8} />{tick.map(a => <line key={a} x1={0} y1={-66} x2={0} y2={-56} stroke="#0B1220" strokeWidth={5} transform={`rotate(${a})`} />)}<line x1={0} y1={8} x2={0} y2={-36} stroke="#0B1220" strokeWidth={10} strokeLinecap="round" transform={`rotate(${mm / 2})`} /><line x1={0} y1={10} x2={0} y2={-54} stroke={C.south} strokeWidth={6} strokeLinecap="round" transform={`rotate(${mm * 6})`} /><circle r={7} fill="#0B1220" /></svg>
    <div style={{fontWeight: 900, fontSize: 124, color: C.accent, lineHeight: 1, fontVariantNumeric: 'tabular-nums'}}>{c.text}</div></div></Panel>);
};
const Steps: React.FC<K<'steps'>> = ({c}) => {
  const {t, f, fps} = useT();
  return (<Panel c={c} label={c.label} w={COL.w}>{c.items.map((it, i) => { const k = pop(f, fps, it.t), on = t >= it.t; return (<div key={i} style={{display: 'flex', alignItems: 'center', gap: 22, height: 74, marginTop: 14, borderRadius: 14, background: on ? 'rgba(255,197,49,.13)' : 'rgba(255,255,255,.05)', padding: '0 24px', transform: `translateX(${on ? (1 - k) * -40 : 0}px)`}}>
    <div style={{width: 46, height: 46, borderRadius: 23, background: on ? C.accent : 'rgba(255,255,255,.12)', color: '#0B1220', fontWeight: 900, fontSize: 28, lineHeight: '46px', flex: 'none'}}>{i + 1}</div>
    <div style={{fontWeight: 900, fontSize: Math.min(42, Math.floor(560 / (0.76 * it.s.length))), color: '#fff', opacity: on ? cl(k) : 0, whiteSpace: 'nowrap'}}>{it.s}</div></div>); })}</Panel>);
};
const Tries: React.FC<{c: Call}> = ({c}) => {
  const {t, f, fps} = useT(), t1 = tw('и четыре раза');
  return (<Panel c={c} label="ПОПЫТКИ ПРОРВАТЬ КОЛЬЦО" w={COL.w}><div style={{display: 'flex', justifyContent: 'space-between', marginTop: 20}}>{[0, 1, 2, 3, 4].map(i => { const on = t >= t1 + i * 0.32 && i < 4; return <div key={i} style={{transform: `scale(${0.6 + 0.4 * pop(f, fps, c.from + 0.1 + i * 0.12)})`}}><Try n={i + 1} t={t} r={50} st={i === 4 ? (t > t1 + 1.3 ? 'ask' : 'wait') : on ? 'bad' : 'wait'} k={pop(f, fps, t1 + i * 0.32)} /></div>; })}</div></Panel>);
};
// нормы хлеба: рабочие и иждивенцы, пять дат
const NORM: [string, number, number][] = [['2 СЕНТ.', 600, 300], ['12 СЕНТ.', 500, 250], ['1 ОКТ.', 400, 200], ['13 НОЯБ.', 300, 150], ['20 НОЯБ.', 250, 125]];
const Norms: React.FC<{c: Call}> = ({c}) => {
  const {t} = useT(), at = (i: number) => i < 4 ? c.from + 0.25 + i * 0.38 : tw('С двадцатого ноября') + 0.1;
  const bar = (v: number, k: number, col: string, last: boolean) => (<div style={{display: 'flex', alignItems: 'center', gap: 12, height: 30}}><div style={{width: v / 600 * 390 * k, height: 26, borderRadius: 5, background: col}} /><span style={{fontWeight: 900, fontSize: last ? 32 : 25, color: last ? C.accent : '#fff', opacity: k}}>{v}</span></div>);
  return (<Panel c={c} label="ХЛЕБ, ГРАММОВ В ДЕНЬ" w={COL.w}>
    <div style={{display: 'flex', gap: 30, justifyContent: 'center', margin: '12px 0 8px', fontWeight: 800, fontSize: 23, color: '#fff'}}><span><i style={{display: 'inline-block', width: 20, height: 20, borderRadius: 4, background: C.accent, marginRight: 10, verticalAlign: -3}} />РАБОЧИЕ</span><span><i style={{display: 'inline-block', width: 20, height: 20, borderRadius: 4, background: RED, marginRight: 10, verticalAlign: -3}} />ИЖДИВЕНЦЫ</span></div>
    {NORM.map((r, i) => { const k0 = cl((t - at(i)) / 0.5), k = 1 - Math.pow(1 - k0, 3), last = i === 4; return (<div key={i} style={{display: 'flex', alignItems: 'center', gap: 18, padding: '7px 12px', borderRadius: 10, background: last && k0 > 0 ? 'rgba(255,197,49,.12)' : 'transparent', opacity: k0 > 0 ? 1 : 0.25}}><div style={{width: 128, textAlign: 'right', fontWeight: 800, fontSize: 25, color: last ? C.accent : 'rgba(255,255,255,.8)', whiteSpace: 'nowrap'}}>{r[0]}</div><div style={{flex: 1}}>{bar(r[1], k, C.accent, last)}{bar(r[2], k, RED, last)}</div></div>); })}
  </Panel>);
};
const Slice: React.FC<{c: Call}> = ({c}) => {
  const {t} = useT(), k = cl((t - tw('и почти половина')) / 0.7), D = 'M40,96 C10,60 40,14 104,20 C150,2 250,2 296,20 C360,14 390,60 360,96 L352,270 Q350,288 332,288 L68,288 Q50,288 48,270 Z';
  return (<Panel c={c} label="ДНЕВНОЙ ПАЁК · 125 ГРАММОВ" w={COL.w}><svg width={430} height={318} viewBox="0 -6 400 304" style={{marginTop: 12}}>
    <defs><clipPath id="sl"><path d={D} /></clipPath></defs><path d={D} fill="#6E4A22" /><g transform="translate(16,14) scale(.92)"><path d={D} fill="#A9783F" /></g>
    <g clipPath="url(#sl)">{Array.from({length: 60}, (_, i) => <ellipse key={i} cx={30 + rnd(i, 1) * 340} cy={24 + rnd(i, 2) * 250} rx={2 + rnd(i, 3) * 6} ry={2 + rnd(i, 4) * 4} fill="#6E4A22" fillOpacity={0.55} />)}
      <rect x={0} y={300 - 145 * k} width={400} height={150} fill="#3B3F48" fillOpacity={0.88} />{k > 0.02 && <line x1={0} x2={400} y1={300 - 145 * k} y2={300 - 145 * k} stroke={RED} strokeWidth={5} strokeDasharray="14 9" />}</g>
    <text x={200} y={106} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={42} fill="#FFF3D6" stroke="#4A2F10" strokeWidth={6} paintOrder="stroke">МУКА</text><text x={200} y={232} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={42} fill="#FF8A7A" opacity={k}>ПРИМЕСИ</text></svg>
    <div style={{fontWeight: 900, fontSize: k > 0.3 ? 33 : 40, lineHeight: '48px', whiteSpace: 'nowrap', color: k > 0.3 ? RED : C.accent, marginTop: 4}}>{k > 0.3 ? 'ПОЧТИ ПОЛОВИНА — ПРИМЕСИ' : 'ОДИН ТОНКИЙ ЛОМТИК'}</div></Panel>);
};
const Thermo: React.FC<{c: Call}> = ({c}) => {
  const {t, f, fps} = useT(), e = 1 - Math.pow(1 - cl((t - c.from) / 1.3), 2), v = -Math.round(30 * e), rows: [number, string][] = [[tw('Нет света'), 'НЕТ СВЕТА'], [tw('встал водопровод'), 'НЕТ ВОДЫ']];
  return (<Panel c={c} label="ЗИМА 1941–42" w={COL.w}><div style={{display: 'flex', gap: 40, alignItems: 'center', marginTop: 14, paddingLeft: 26}}>
    <svg width={110} height={360} viewBox="0 0 110 360"><rect x={36} y={8} width={38} height={290} rx={19} fill="#1B2740" stroke="#E9ECF2" strokeWidth={5} /><circle cx={55} cy={312} r={36} fill="#7FC4FF" stroke="#E9ECF2" strokeWidth={5} /><rect x={46} y={60 + 195 * e} width={18} height={250 - 195 * e} rx={6} fill="#7FC4FF" />{Array.from({length: 7}, (_, i) => <line key={i} x1={80} x2={i % 3 === 0 ? 102 : 94} y1={60 + i * 32} y2={60 + i * 32} stroke="#E9ECF2" strokeWidth={4} />)}</svg>
    <div style={{textAlign: 'left'}}><div style={{fontWeight: 900, fontSize: 150, color: '#9BD3FF', lineHeight: 1, fontVariantNumeric: 'tabular-nums'}}>{v < 0 ? '−' : ''}{Math.abs(v)}°</div>{rows.map((r, i) => { const k = pop(f, fps, r[0]); return <div key={i} style={{fontWeight: 900, fontSize: 48, color: RED, marginTop: 22, opacity: t >= r[0] ? cl(k) : 0, transform: `translateX(${(1 - k) * 40}px)`, whiteSpace: 'nowrap'}}>✕ {r[1]}</div>; })}</div></div></Panel>);
};
const Supply: React.FC<{c: Call}> = ({c}) => {
  const {t} = useT(), R: [string, number][] = [['ДОРОГИ', tw('дороги кончаются')], ['СНАРЯДЫ', tw('снаряды и еда')], ['ЕДА', tw('и еда') + 0.3]];
  return (<Panel c={c} label="2-Я УДАРНАЯ В КОТЛЕ" w={COL.w}>{R.map((r, i) => { const v = 0.72 * (1 - cl((t - r[1] + 0.3) / 1.0)) + 0.03; return (<div key={i} style={{display: 'flex', alignItems: 'center', gap: 20, marginTop: 20}}><div style={{width: 190, textAlign: 'left', fontWeight: 900, fontSize: 34, color: '#fff'}}>{r[0]}</div><div style={{flex: 1, height: 40, borderRadius: 10, background: 'rgba(255,255,255,.1)', overflow: 'hidden'}}><div style={{width: `${v * 100}%`, height: '100%', borderRadius: 10, background: v < 0.25 ? RED : C.accent}} /></div></div>); })}</Panel>);
};
const Man: React.FC<{on: number}> = ({on}) => <svg width={52} height={68} viewBox="0 0 52 68" style={{transform: `scale(${0.7 + 0.3 * on})`}}><g fill={on > 0.5 ? C.accent : 'rgba(255,255,255,.12)'}><circle cx={26} cy={13} r={12} /><path d="M6,66 Q6,29 26,29 Q46,29 46,66 Z" /></g></svg>;
const People: React.FC<{c: Call}> = ({c}) => {
  const {t} = useT(), k = cl((t - c.from - 0.1) / 1.9);
  return (<Panel c={c} label="В КОЛЬЦЕ · 1 ЗНАЧОК = 100 000" w={COL.w}><div style={{display: 'grid', gridTemplateColumns: 'repeat(9, 52px)', gap: '10px 18px', justifyContent: 'center', margin: '18px 0 12px'}}>{Array.from({length: 25}, (_, i) => <Man key={i} on={k * 25 > i ? 1 : 0} />)}</div><div style={{fontWeight: 900, fontSize: 62, color: C.accent, lineHeight: 1.05, whiteSpace: 'nowrap'}}>≈ {(2.5 * k).toFixed(1).replace('.', ',')} МЛН ЧЕЛОВЕК</div></Panel>);
};
const SEED: [string, string][] = [['РИС', '#F4EEDC'], ['ПШЕНИЦА', '#E5B85A'], ['КУКУРУЗА', '#FFD24A'], ['ОВЁС', '#D9C08A'], ['ГОРОХ', '#8FB45A'], ['ЯЧМЕНЬ', '#CFA764']];
const Sacks: React.FC<{c: Call}> = ({c}) => {
  const {f, fps, t} = useT(), k = cl((t - tw('но не берут')) / 0.3);
  return (<Panel c={c} label="ИНСТИТУТ РАСТЕНИЕВОДСТВА" w={COL.w}><div style={{display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px 0', margin: '16px 0 10px'}}>{SEED.map(([n, col], i) => <div key={n} style={{transform: `scale(${pop(f, fps, c.from + 0.1 + i * 0.12)})`}}><svg width={150} height={132} viewBox="0 0 150 132"><path d="M22,34 Q75,20 128,34 Q148,82 134,122 Q75,136 16,122 Q2,82 22,34 Z" fill="#B99A6B" stroke="#6B5230" strokeWidth={5} /><path d="M24,35 Q48,8 75,14 Q104,6 126,35 Q75,50 24,35 Z" fill={col} stroke="#6B5230" strokeWidth={4} />{Array.from({length: 12}, (_, j) => <circle key={j} cx={42 + rnd(j, i) * 66} cy={21 + rnd(j, i + 9) * 16} r={2.6} fill="#6B5230" fillOpacity={0.4} />)}<text x={75} y={94} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={n.length > 7 ? 16.5 : n.length > 6 ? 18 : 21} fill="#2B1E0C">{n}</text></svg></div>)}</div>
    <div style={{fontWeight: 900, fontSize: 40, color: C.accent, opacity: k, transform: `scale(${1.25 - 0.25 * k})`, whiteSpace: 'nowrap'}}>НЕ ВЗЯЛИ НИ ГОРСТИ</div></Panel>);
};
const Raise: React.FC<{c: Call}> = ({c}) => {
  const {t} = useT(), k0 = cl((t - tw('впервые повышают') + 0.3) / 1.0), k = 1 - Math.pow(1 - k0, 3), R: [string, number, number][] = [['РАБОЧИЕ', 250, 350], ['ОСТАЛЬНЫЕ', 125, 200]];
  return (<Panel c={c} label="НОРМА ХЛЕБА · 25 ДЕКАБРЯ" w={COL.w}>{R.map(([n, a, b], i) => <div key={n} style={{marginTop: 20, textAlign: 'left'}}><div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', fontWeight: 900, color: '#fff'}}><span style={{fontSize: 34}}>{n}</span><span style={{fontSize: 56, lineHeight: 1, color: C.accent, fontVariantNumeric: 'tabular-nums'}}>{Math.round(a + (b - a) * k)} Г <span style={{color: '#9BE37A', fontSize: 40, opacity: k}}>▲ +{b - a}</span></span></div><div style={{height: 34, borderRadius: 9, background: 'rgba(255,255,255,.1)', marginTop: 10, overflow: 'hidden', position: 'relative'}}><div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: `${(a + (b - a) * k) / 400 * 100}%`, background: '#9BE37A', borderRadius: 9}} /><div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: `${a / 400 * 100}%`, background: C.accent, borderRadius: 9}} /></div></div>)}</Panel>);
};
const Salvo: React.FC<{c: Call}> = ({c}) => {
  const {t} = useT(), span = (tw('Впервые за') + 3.4 - T_SAL) / SALVO_N, n = Math.min(SALVO_N, Math.floor((t - T_SAL) / span) + 1), g = pop(useT().f, 30, tw('из трехсот'));
  return (<Panel c={c} label="ПРАЗДНИЧНЫЙ САЛЮТ" w={COL.w}><div style={{fontWeight: 900, fontSize: 96, color: C.accent, lineHeight: 1.1}}>24 ЗАЛПА</div><div style={{display: 'grid', gridTemplateColumns: 'repeat(12, 36px)', gap: 14, justifyContent: 'center', margin: '14px 0 16px'}}>{Array.from({length: SALVO_N}, (_, i) => <div key={i} style={{width: 36, height: 36, borderRadius: 18, background: i < n ? C.accent : 'rgba(255,255,255,.1)', boxShadow: i < n ? '0 0 16px rgba(255,197,49,.7)' : 'none'}} />)}</div><div style={{fontWeight: 900, fontSize: 60, color: '#fff', opacity: t >= tw('из трехсот') ? cl(g) : 0, transform: `scale(${0.7 + 0.3 * g})`}}>324 ОРУДИЯ</div></Panel>);
};
const Rail17: React.FC<{c: Call}> = ({c}) => {
  const {t} = useT(), a = tw('за семнадцать дней') - 0.1, k = cl((t - a) / (tw('железной дороги', 0, 'e') - a));
  return (<Panel c={c} label="ЖЕЛЕЗНАЯ ДОРОГА ЧЕРЕЗ КОРИДОР" w={COL.w}><div style={{display: 'flex', justifyContent: 'space-around', marginTop: 8, fontWeight: 900}}>{[[Math.round(17 * k), 'ДНЕЙ'], [Math.round(33 * k), 'КМ ПУТИ']].map(([v, l], i) => <div key={i}><div style={{fontSize: 130, lineHeight: 1.05, color: C.accent, fontVariantNumeric: 'tabular-nums'}}>{v}</div><div style={{fontSize: 34, color: '#fff'}}>{l}</div></div>)}</div>
    <svg width={650} height={44} viewBox="0 0 650 44" style={{marginTop: 18}}>{Array.from({length: 33}, (_, i) => <rect key={i} x={6 + i * 19.6} y={4} width={9} height={36} rx={2} fill={i < k * 33 ? '#A98656' : 'rgba(255,255,255,.12)'} />)}<rect x={0} y={11} width={650 * k} height={5} fill="#E9ECF2" /><rect x={0} y={28} width={650 * k} height={5} fill="#E9ECF2" /></svg></Panel>);
};
export const Callouts: React.FC = () => {
  const {t} = useT();
  return <>{CALLS.map((c, i) => {
    if (t < c.from || t >= c.to) return null;
    switch (c.k) {
      case 'counter': return <Counter key={i} c={c} />; case 'stamp': return <Stamp key={i} c={c} />; case 'card': return <Card key={i} c={c} />; case 'title': return <Title key={i} c={c} />;
      case 'live': return <Live key={i} c={c} />; case 'clock': return <Clock key={i} c={c} />; case 'steps': return <Steps key={i} c={c} />; case 'tries': return <Tries key={i} c={c} />;
      case 'norms': return <Norms key={i} c={c} />; case 'slice': return <Slice key={i} c={c} />; case 'thermo': return <Thermo key={i} c={c} />; case 'supply': return <Supply key={i} c={c} />;
      case 'people': return <People key={i} c={c} />; case 'sacks': return <Sacks key={i} c={c} />; case 'raise': return <Raise key={i} c={c} />; case 'salvo': return <Salvo key={i} c={c} />; case 'rail17': return <Rail17 key={i} c={c} />;
    }
  })}</>;
};

// ── дневник: девять страниц записной книжки ──
export const Diary: React.FC = () => {
  const {t, f, fps} = useT();
  if (t < DIARY_ON[0] || t > DIARY_ON[1]) return null;
  const o = Math.min(cl((t - DIARY_ON[0]) / 0.4), cl((DIARY_ON[1] - t) / 0.4)), PW = 182, PH = 268, G = 14, X0 = (W - 9 * PW - 8 * G) / 2, last = DIARY.filter(d => t >= d.t).length - 1;
  return (<div style={{position: 'absolute', inset: 0, opacity: o, background: 'rgba(5,8,15,.55)'}}>
    <div style={{position: 'absolute', top: 252, left: 0, right: 0, textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 46, color: '#fff', textShadow: SH, letterSpacing: 2}}>ЗАПИСНАЯ КНИЖКА ТАНИ САВИЧЕВОЙ</div>
    {DIARY.map((d, i) => { const k = pop(f, fps, d.t), on = t >= d.t, cur = i === last, end = !d.b; return (<div key={i} style={{position: 'absolute', left: X0 + i * (PW + G), top: 372, width: PW, height: PH, borderRadius: 8, background: on ? '#EFE6CE' : 'rgba(239,230,206,.10)', border: on ? 'none' : '2px dashed rgba(239,230,206,.25)', boxSizing: 'border-box', boxShadow: on ? '0 14px 40px rgba(0,0,0,.6)' : 'none', transform: `rotate(${on ? (rnd(i, 3) - 0.5) * 3 * k : 0}deg) scale(${on ? (0.8 + 0.2 * k) * (cur ? 1.07 : 1) : 1})`, zIndex: cur ? 2 : 1, overflow: 'hidden'}}>
      {on && <><div style={{position: 'absolute', inset: 0, background: 'repeating-linear-gradient(180deg, transparent 0 32px, rgba(70,110,170,.35) 32px 34px)'}} /><div style={{position: 'absolute', left: 26, top: 0, bottom: 0, width: 2, background: 'rgba(200,60,50,.45)'}} />
        <div style={{position: 'absolute', right: 0, top: 0, width: 42, height: 42, background: C.sov, color: '#fff', fontFamily: FONT, fontWeight: 900, fontSize: 28, textAlign: 'center', lineHeight: '42px', borderBottomLeftRadius: 8}}>{d.l}</div>
        <div style={{position: 'absolute', left: 34, right: 8, top: end ? 74 : 86, fontFamily: FONT, fontStyle: 'italic', fontWeight: 800, color: '#1F3E8A', opacity: cl(k)}}><div style={{fontSize: Math.min(27, Math.floor(138 / (0.72 * Math.max(...d.a.split(' ').map(q => q.length))))), lineHeight: '34px'}}>{d.a}</div>{d.b && <div style={{fontSize: 21, lineHeight: '34px', color: '#3A4663', marginTop: 34}}>{d.b}</div>}</div></>}
    </div>); })}
  </div>);
};

// ── финал ──
export const Finale: React.FC = () => {
  const {t, f, fps} = useT();
  if (t < FIN_T) return null;
  const a = pop(f, fps, FIN_T + 0.1), b = pop(f, fps, FIN2_T), row = (k: number): React.CSSProperties => ({transform: `scale(${0.8 + 0.2 * k})`, opacity: cl(k), whiteSpace: 'nowrap', transformOrigin: '0 50%'});
  const L: [number, string, string][] = [[FIN3_T, '5', 'ПОПЫТОК'], [tw('восемьсот семьдесят два', 1), '872', 'ДНЯ'], [tw('и одна дорога'), '1', 'ДОРОГА ПО ЛЬДУ']], d = pop(f, fps, LAST_E + 0.3);
  return (<div style={{position: 'absolute', top: 178, left: COL.x + 16, width: 860, fontFamily: FONT, fontWeight: 900, textShadow: SH}}>
    <div style={{...row(a), fontSize: 112, color: C.accent, lineHeight: 1.0}}>ЛЕНИНГРАД</div><div style={{...row(b), fontSize: 62, color: '#fff', lineHeight: 1.15, marginTop: 6}}>ОСТАЛСЯ НА КАРТЕ</div>
    <div style={{marginTop: 34}}>{L.map(([t0, n, s], i) => { const k = pop(f, fps, t0); return <div key={i} style={{...row(k), display: 'flex', alignItems: 'baseline', gap: 24, height: 106}}><span style={{fontSize: 100, color: C.accent, minWidth: 222, textAlign: 'right', lineHeight: 1}}>{n}</span><span style={{fontSize: 48, color: '#fff'}}>{s}</span></div>; })}</div>
    <div style={{display: 'inline-block', marginTop: 26, background: C.sov, borderRadius: 60, padding: '10px 44px', fontSize: 42, color: '#fff', boxShadow: '0 10px 40px rgba(0,0,0,.6)', textShadow: 'none', ...row(d)}}>1941–1944</div>
  </div>);
};
// тонкая лента глав внизу
export const Progress: React.FC = () => {
  const {t} = useT(); const o = Math.min(cl((t - T_RW) / 0.5), 1), ends = [...CH.slice(1).map(c => c.t), LAST_E]; if (o <= 0) return null;
  return (<div style={{position: 'absolute', left: COL.x, right: COL.x, bottom: 24, display: 'flex', gap: 6, opacity: o}}>{CH.map((c, i) => <div key={i} style={{flex: ends[i] - c.t, height: 8, borderRadius: 4, background: 'rgba(255,255,255,.2)', overflow: 'hidden'}}><div style={{width: `${cl((t - c.t) / (ends[i] - c.t)) * 100}%`, height: '100%', background: C.accent, borderRadius: 4}} /></div>)}</div>);
};

// ── снег ──
type TLs = {t: number; f: number}[];
const lin = (tl: TLs, t: number) => { let i = 0; while (i < tl.length - 1 && tl[i + 1].t <= t) i++; const a = tl[i], b = tl[Math.min(i + 1, tl.length - 1)]; return b.t === a.t ? a.f : a.f + (b.f - a.f) * cl((t - a.t) / (b.t - a.t)); };
const FLAKES = Array.from({length: 130}, (_, i) => ({x: rnd(i, 1) * W, sp: 80 + rnd(i, 2) * 150, ph: rnd(i, 3) * (H + 80), r: 1.5 + rnd(i, 4) * 3.2, amp: 14 + rnd(i, 5) * 36, fq: 0.5 + rnd(i, 6) * 1.2, ph2: rnd(i, 7) * 6.28}));
export const Weather: React.FC = () => {
  const {t} = useT(), sn = lin(SNOW_TL, t) * 0.6;
  if (sn <= 0.005) return null;
  return (<div style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}>
    <div style={{position: 'absolute', inset: 0, background: `radial-gradient(ellipse at 50% 48%, rgba(120,170,230,0) 52%, rgba(120,175,235,${(0.2 * sn).toFixed(3)}) 100%)`}} />
    <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>{[0, 1, 2].map(b => <path key={'s' + b} fill="#F3F8FF" fillOpacity={(0.42 + b * 0.17) * sn} d={FLAKES.filter((_, i) => i % 3 === b).map(fl => {
      const y = ((t * fl.sp + fl.ph) % (H + 80)) - 40, x = (((fl.x + Math.sin(t * fl.fq + fl.ph2) * fl.amp + t * 26) % W) + W) % W, r = fl.r;
      return `M${(x - r).toFixed(1)},${y.toFixed(1)}a${r},${r} 0 1,0 ${2 * r},0a${r},${r} 0 1,0 ${-2 * r},0`; }).join('')} />)}</svg>
  </div>);
};

// ── фото-плашки ──
export const Plates: React.FC = () => {
  const {t, f, fps} = useT();
  const p = PLATES.find(x => t >= x.from && t < x.to);
  if (!p) return null;
  const sp = spring({frame: f - p.from * fps, fps, config: {damping: 14, stiffness: 140, mass: 0.8}}), out = cl((p.to - t) / 0.25), k = (t - p.from) / (p.to - p.from), zoom = p.fit === 'contain' && p.big ? 0.97 + 0.03 * k : 1.03 + 0.07 * k;
  const iw = p.big ? 1152 : p.tall ? 440 : 692, ih = p.big ? 594 : p.tall ? 630 : 420, src = staticFile(`photos/${p.img}.jpg`), full: React.CSSProperties = {position: 'absolute', inset: 0, width: '100%', height: '100%'};
  return (<>
    {p.big && <div style={{position: 'absolute', inset: 0, background: 'rgba(5,8,15,.62)', opacity: cl(sp * 2) * out}} />}
    <div style={{position: 'absolute', top: p.big ? 158 : 180, left: p.big ? (W - iw - 28) / 2 : COL.x, opacity: cl(sp * 3) * out, transform: `translate(${p.big ? 0 : (1 - sp) * -70}px,${p.big ? (1 - sp) * 50 : 0}px) scale(${0.92 + 0.08 * Math.min(1, sp)})`, transformOrigin: '50% 30%'}}>
      <div style={{background: '#EDEBE4', padding: '14px 14px 0', borderRadius: 6, boxShadow: '0 24px 70px rgba(0,0,0,.65)', width: iw + 28, boxSizing: 'border-box'}}>
        <div style={{width: iw, height: ih, overflow: 'hidden', background: '#000', position: 'relative'}}>
          {PHOTOS[p.img] ? (p.fit === 'contain' ? <><Img src={src} style={{...full, objectFit: 'cover', filter: 'blur(28px) brightness(.55)', transform: 'scale(1.3)'}} /><Img src={src} style={{...full, objectFit: 'contain', transform: `scale(${zoom})`}} /></> : <Img src={src} style={{...full, objectFit: 'cover', objectPosition: p.pos || '50% 40%', transform: `scale(${zoom})`}} />)
            : <div style={{...full, background: 'linear-gradient(135deg,#3a3f4a,#1b1f27)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontWeight: 900, color: 'rgba(255,255,255,.55)', textAlign: 'center'}}><div style={{fontSize: 120, lineHeight: 1, color: C.accent, opacity: 0.8}}>№ {p.no}</div><div style={{fontSize: 34, marginTop: 14}}>ЗДЕСЬ БУДЕТ ФОТО</div></div>}
        </div>
        <div style={{padding: '9px 4px 11px', fontFamily: FONT, fontWeight: 800, fontSize: p.big ? 28 : 23, color: '#1B2233', letterSpacing: 0.4, whiteSpace: 'nowrap', overflow: 'hidden'}}>{p.cap}</div>
      </div>
    </div></>);
};
// левая сторона чуть темнее — чтобы виджеты читались на любой карте
export const Shade: React.FC = () => <div style={{position: 'absolute', inset: 0, pointerEvents: 'none', background: 'linear-gradient(90deg, rgba(5,8,15,.62) 0%, rgba(5,8,15,.5) 30%, rgba(5,8,15,0) 50%), linear-gradient(0deg, rgba(5,8,15,.72) 0%, rgba(5,8,15,.45) 14%, rgba(5,8,15,0) 27%)'}} />;
