import React from 'react';
import {spring, staticFile, Img} from 'remotion';
import {C, FONT, PHOTOS, W, H, COL} from './theme';
import {dateAt, PLATES, FIN_T, SNOW_TL, RAIN_TL, CH, CHD, T1, HUD_ON, distAt, LAST_E} from './data';
import {useT, pop, rnd, cl, SH} from './Widgets';
import words from './audio-words.json';

// ── шапка: дата, день войны, глава ──
export const Pill: React.FC = () => {
  const {t} = useT();
  if (t >= FIN_T) return null;
  const d = dateAt(t), ci = CH.filter(c => t >= c.t).length, o = ci ? cl((t - CH[ci - 1].t - CHD) / 0.4) : 0;
  return (<div style={{position: 'absolute', top: 54, left: COL.x, display: 'flex', alignItems: 'center', gap: 18, opacity: cl((FIN_T - t) / 0.4)}}>
    <div style={{display: 'flex', alignItems: 'center', gap: 16, background: '#E9ECF2', borderRadius: 50, padding: '10px 32px', boxShadow: '0 10px 40px rgba(0,0,0,.5)', minWidth: 350, justifyContent: 'center'}}>
      <span style={{fontFamily: FONT, fontWeight: 900, fontSize: 46, color: '#0B1220', whiteSpace: 'nowrap'}}>{d.text}</span>
      <span style={{display: 'flex', flexDirection: 'column', lineHeight: 1.08}}><span style={{fontFamily: FONT, fontWeight: 800, fontSize: 20, color: '#0B1220', whiteSpace: 'nowrap'}}>{d.year}</span><span style={{fontFamily: FONT, fontWeight: 800, fontSize: 20, color: C.south, whiteSpace: 'nowrap'}}>{d.tag}</span></span>
    </div>
    {ci > 0 && <div style={{opacity: o, fontFamily: FONT, fontWeight: 800, fontSize: 24, color: '#fff', background: 'rgba(8,12,22,.82)', borderRadius: 30, padding: '10px 24px', whiteSpace: 'nowrap'}}><span style={{color: C.accent}}>{ci}</span> · {CH[ci - 1].n}</div>}
  </div>);
};
// ── титул главы в левой колонке ──
export const Chapters: React.FC = () => {
  const {t, f, fps} = useT();
  const i = CH.findIndex(c => t >= c.t - 0.05 && t < c.t + CHD); if (i < 0) return null;
  const c = CH[i], a = pop(f, fps, c.t), b = pop(f, fps, c.t + 0.15), o = cl((c.t + CHD - t) / 0.3), long = Math.max(...c.n.split(' ').map(x => x.length));
  return (<div style={{position: 'absolute', left: COL.x, top: 300, width: 820, opacity: o, fontFamily: FONT, fontWeight: 900, textShadow: SH}}>
    <div style={{display: 'flex', alignItems: 'center', gap: 22, opacity: cl(a), transform: `translateX(${(1 - a) * -50}px)`}}><div style={{width: 90 * cl(a), height: 8, background: C.accent, borderRadius: 4}} /><span style={{fontSize: 40, color: C.accent, letterSpacing: 4}}>ГЛАВА {i + 1}</span></div>
    <div style={{fontSize: Math.min(92, Math.floor(760 / (0.8 * long))), color: '#fff', lineHeight: 1.02, marginTop: 18, opacity: cl(b), transform: `translateX(${(1 - b) * -70}px)`}}>{c.n}</div>
    <div style={{fontSize: 34, color: '#C9CED8', marginTop: 18, letterSpacing: 3, opacity: cl(b)}}>{c.d}</div>
  </div>);
};
// ── «немцы до Москвы»: счётчик и дорога вверху справа ──
const ST: [string, number][] = [['БРЕСТ', 1000], ['МИНСК', 675], ['СМОЛЕНСК', 370], ['ВЯЗЬМА', 215], ['МОСКВА', 0]];
export const Hud: React.FC = () => {
  const {t} = useT(); if (t < HUD_ON[0] || t > HUD_ON[1]) return null;
  const o = Math.min(cl((t - HUD_ON[0]) / 0.5), cl((HUD_ON[1] - t) / 0.5)), km = distAt(t), v = distAt(t + 0.1) - distAt(t - 0.1), X = (k: number) => 14 + (1 - k / 1000) * 432, back = v > 0.05;
  return (<div style={{position: 'absolute', top: 46, right: 80, width: 500, opacity: o, background: 'rgba(8,12,22,.88)', borderRadius: 22, padding: '10px 20px 10px', boxSizing: 'border-box', boxShadow: '0 10px 40px rgba(0,0,0,.5)', fontFamily: FONT}}>
    <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline'}}><span style={{fontWeight: 800, fontSize: 22, color: 'rgba(255,255,255,.82)', letterSpacing: 1}}>НЕМЦЫ ДО МОСКВЫ</span><span style={{fontWeight: 900, fontSize: 46, lineHeight: 1.05, color: back ? '#9BE37A' : km < 60 ? '#FF5A4D' : C.accent, fontVariantNumeric: 'tabular-nums'}}>{Math.round(km)}<span style={{fontSize: 26}}> КМ</span></span></div>
    <svg width={460} height={42} viewBox="0 0 460 42" style={{display: 'block', overflow: 'visible'}}><path d="M14,12 L446,12" stroke="rgba(255,255,255,.2)" strokeWidth={9} strokeLinecap="round" /><path d={`M14,12 L${X(km)},12`} stroke="#AEB7C6" strokeWidth={9} strokeLinecap="round" />{ST.map(([n, k], i) => <g key={n}><circle cx={X(k)} cy={12} r={i === 4 ? 9 : 6.5} fill={i === 4 ? '#E2281E' : km <= k + 1 ? '#5A6476' : '#fff'} stroke="#05080F" strokeWidth={3} />{i !== 3 && <text x={X(k)} y={38} textAnchor={i === 0 ? 'start' : i === 4 ? 'end' : 'middle'} dx={i === 0 ? -8 : i === 4 ? 8 : 0} fontFamily={FONT} fontWeight={800} fontSize={14} fill="rgba(255,255,255,.75)">{n}</text>}</g>)}<path d={`M${X(km) - 9},0 L${X(km) + 8},12 L${X(km) - 9},24 Z`} fill={back ? '#9BE37A' : '#FF5A4D'} stroke="#05080F" strokeWidth={2.5} strokeLinejoin="round" transform={back ? `rotate(180 ${X(km)} 12)` : undefined} /></svg>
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

// ── финал: дорога и титр ──
export const Finale: React.FC = () => {
  const {t, f, fps} = useT(); if (t < FIN_T) return null;
  const a = pop(f, fps, FIN_T + 0.5), b = pop(f, fps, FIN_T + 0.75), d = pop(f, fps, LAST_E + 0.2);
  return (<div style={{position: 'absolute', top: 96, left: 96, fontFamily: FONT, fontWeight: 900, textShadow: SH, whiteSpace: 'nowrap'}}>
    <div style={{fontSize: 98, color: '#fff', lineHeight: 1.0, opacity: cl(a), transform: `translateX(${(1 - a) * -60}px)`}}>ДОРОГА</div><div style={{fontSize: 98, color: C.accent, lineHeight: 1.02, opacity: cl(b), transform: `translateX(${(1 - b) * -60}px)`}}>НА МОСКВУ</div>
    {t > LAST_E + 0.2 && <div style={{display: 'inline-block', marginTop: 24, background: C.sov, borderRadius: 60, padding: '9px 32px', fontSize: 32, color: '#fff', boxShadow: '0 10px 40px rgba(0,0,0,.6)', textShadow: 'none', transform: `scale(${0.7 + 0.3 * d})`, transformOrigin: '0 50%', opacity: cl(d)}}>ОСТАНОВЛЕНЫ · ЗИМА 1941</div>}
  </div>);
};
// тонкая лента глав внизу
export const Progress: React.FC = () => {
  const {t} = useT(), o = cl((t - T1) / 0.5), ends = [...CH.slice(1).map(c => c.t), LAST_E]; if (o <= 0) return null;
  return (<div style={{position: 'absolute', left: COL.x, right: COL.x, bottom: 24, display: 'flex', gap: 6, opacity: o}}>{CH.map((c, i) => <div key={i} style={{flex: ends[i] - c.t, height: 8, borderRadius: 4, background: 'rgba(255,255,255,.2)', overflow: 'hidden'}}><div style={{width: `${cl((t - c.t) / (ends[i] - c.t)) * 100}%`, height: '100%', background: C.accent, borderRadius: 4}} /></div>)}</div>);
};

// ── снег и дождь ──
type TLs = {t: number; f: number}[];
const lin = (tl: TLs, t: number) => { let i = 0; while (i < tl.length - 1 && tl[i + 1].t <= t) i++; const a = tl[i], b = tl[Math.min(i + 1, tl.length - 1)]; return b.t === a.t ? a.f : a.f + (b.f - a.f) * cl((t - a.t) / (b.t - a.t)); };
const FLAKES = Array.from({length: 150}, (_, i) => ({x: rnd(i, 1) * W, sp: 80 + rnd(i, 2) * 150, ph: rnd(i, 3) * (H + 80), r: 1.5 + rnd(i, 4) * 3.2, amp: 14 + rnd(i, 5) * 36, fq: 0.5 + rnd(i, 6) * 1.2, ph2: rnd(i, 7) * 6.28}));
const DROPS = Array.from({length: 190}, (_, i) => ({x: rnd(i, 11) * (W + 300), sp: 1300 + rnd(i, 12) * 700, ph: rnd(i, 13) * (H + 200), l: 28 + rnd(i, 14) * 34}));
export const Weather: React.FC = () => {
  const {t} = useT(), sn = lin(SNOW_TL, t) * 0.6, rn = lin(RAIN_TL, t);
  if (sn <= 0.005 && rn <= 0.005) return null;
  return (<div style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}>
    {sn > 0.005 && <div style={{position: 'absolute', inset: 0, background: `radial-gradient(ellipse at 50% 48%, rgba(120,170,230,0) 52%, rgba(120,175,235,${(0.2 * sn).toFixed(3)}) 100%)`}} />}
    <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
      {rn > 0.005 && <path stroke="#BFD6F2" strokeWidth={2.2} strokeLinecap="round" strokeOpacity={0.42 * rn} fill="none" d={DROPS.map(q => { const y = ((t * q.sp + q.ph) % (H + 200)) - 100, x = q.x - y * 0.16; return `M${x.toFixed(1)},${y.toFixed(1)}l${(-q.l * 0.16).toFixed(1)},${q.l.toFixed(1)}`; }).join('')} />}
      {sn > 0.005 && [0, 1, 2].map(b => <path key={'s' + b} fill="#F3F8FF" fillOpacity={Math.min(1, (0.42 + b * 0.17) * sn)} d={FLAKES.filter((_, i) => i % 3 === b).map(fl => {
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
// левая сторона чуть темнее — чтобы виджеты читались на любой карте; в финале карта открыта целиком
export const Shade: React.FC = () => { const {t} = useT(), k = 1 - 0.55 * cl((t - FIN_T + 0.4) / 0.8); return <><div style={{position: 'absolute', inset: 0, pointerEvents: 'none', opacity: k, background: 'linear-gradient(90deg, rgba(5,8,15,.62) 0%, rgba(5,8,15,.5) 30%, rgba(5,8,15,0) 50%)'}} /><div style={{position: 'absolute', inset: 0, pointerEvents: 'none', background: 'linear-gradient(0deg, rgba(5,8,15,.72) 0%, rgba(5,8,15,.45) 14%, rgba(5,8,15,0) 27%)'}} /></>; };
