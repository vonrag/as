import React from 'react';
import {spring, useCurrentFrame, useVideoConfig, staticFile, Img} from 'remotion';
import {C, FONT, PORTRAITS, PHOTOS, W, H} from './theme';
import {dateAt, dayAt, START, HOLD, CALLS, Call, PLATES, FIN_T, FIN2_T, FIN3_T, SNOW_TL, T_R2, T_2Y, T_WAIT, T_CARGO, T14, tw, gapAt, coastAt, ATT, attAt} from './data';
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
const Live: React.FC<{c: Extract<Call, {k: 'live'}>}> = ({c}) => {
  const {t, f, fps} = useT();
  const s = pop(f, fps, c.from), o = Math.min(1, (c.to - t) / 0.25);
  const v = c.m === 'gap' ? Math.max(0, Math.round(gapAt(t))) : Math.round(65 * coastAt(t));
  return <Panel y={c.y ?? 430} s={s} o={o} label={c.text}><div style={{fontFamily: FONT, fontWeight: 900, fontSize: 130, color: C.accent, lineHeight: 1.05}}>{v} КМ</div></Panel>;
};
// 16 контратак: клетки заполняются вместе со стрелами на карте
const Tally: React.FC<{c: Extract<Call, {k: 'tally'}>}> = ({c}) => {
  const {t, f, fps} = useT();
  const s = pop(f, fps, c.from), o = Math.min(1, (c.to - t) / 0.25), n = attAt(t);
  return (<Panel y={c.y ?? 430} s={s} o={o} label="КОНТРАТАК ЗА ОДИН ДЕНЬ">
    <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 130, color: C.accent, lineHeight: 1.05}}>{n}</div>
    <div style={{display: 'grid', gridTemplateColumns: 'repeat(8, 52px)', gap: '10px 12px', justifyContent: 'center', marginTop: 10}}>
      {Array.from({length: ATT.n}).map((_, i) => <div key={i} style={{width: 52, height: 40, borderRadius: 8, background: i < n ? C.sovHot : 'rgba(255,255,255,.10)', border: `2px solid ${i < n ? '#FFB3A8' : 'rgba(255,255,255,.18)'}`, boxSizing: 'border-box'}} />)}
    </div>
  </Panel>);
};
// два года: 24 месяца, фронт на месте
const ML = 'ЯФМАМИИАСОНД';
const Months: React.FC<{c: Extract<Call, {k: 'months'}>}> = ({c}) => {
  const {t, f, fps} = useT();
  const s = pop(f, fps, c.from), o = Math.min(1, (c.to - t) / 0.25), p = Math.min(1, Math.max(0, (t - T_2Y) / (T_WAIT - 0.5 - T_2Y))), n = Math.floor(p * 24 + 0.001);
  return (<Panel y={c.y ?? 430} s={s} o={o} label="ОКТЯБРЬ 1941 → СЕНТЯБРЬ 1943">
    <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 84, color: C.accent, lineHeight: 1.1}}>{n >= 24 ? '2 ГОДА' : `${n} МЕС.`}</div>
    <div style={{display: 'grid', gridTemplateColumns: 'repeat(12, 48px)', gap: '10px 8px', justifyContent: 'center', marginTop: 10}}>
      {Array.from({length: 24}).map((_, i) => <div key={i} style={{width: 48, height: 48, borderRadius: 8, background: i < n ? C.accent : 'rgba(255,255,255,.10)', fontFamily: FONT, fontWeight: 900, fontSize: 24, lineHeight: '48px', textAlign: 'center', color: i < n ? '#1B1400' : 'rgba(255,255,255,.35)'}}>{ML[(i + 9) % 12]}</div>)}
    </div>
  </Panel>);
};
// что перевезли: три строки, каждая загорается на своём слове
const CargoIcon: React.FC<{i: number}> = ({i}) => (<svg width={92} height={64} viewBox="0 0 92 64">
  {i === 0 && [[20, 0], [46, -4], [72, 0]].map(([x, y], j) => <g key={j} transform={`translate(${x},${y + 8})`}><path d="M-9,8 Q0,-6 9,8 Z" fill={C.accent} /><circle cx={0} cy={12} r={6} fill="#F2D3A8" /><path d="M-11,46 L-11,28 Q0,16 11,28 L11,46 Z" fill={C.accent} /></g>)}
  {i === 1 && <g><rect x={12} y={34} width={62} height={18} rx={9} fill={C.accent} /><path d="M20,34 L26,22 L56,22 L62,34 Z" fill={C.accent} /><path d="M52,26 L88,22" stroke={C.accent} strokeWidth={6} strokeLinecap="round" />{[22, 36, 50, 64].map(x => <circle key={x} cx={x} cy={43} r={5} fill="#1B1400" />)}</g>}
  {i === 2 && <g><path d="M28,38 L84,14" stroke={C.accent} strokeWidth={8} strokeLinecap="round" /><path d="M34,40 L8,54" stroke={C.accent} strokeWidth={6} strokeLinecap="round" /><circle cx={36} cy={44} r={13} fill="none" stroke={C.accent} strokeWidth={6} /><circle cx={36} cy={44} r={3} fill={C.accent} /></g>}
</svg>);
const Cargo: React.FC<{c: Extract<Call, {k: 'cargo'}>}> = ({c}) => {
  const {t, f, fps} = useT();
  const s = pop(f, fps, c.from), o = Math.min(1, (c.to - t) / 0.25);
  const rows: [number, number, string][] = [[tw('пятьдесят тысяч') - 0.1, 50000, 'БОЙЦОВ'], [tw('двести танков') - 0.1, 200, 'ТАНКОВ'], [tw('семьсот орудий') - 0.1, 700, 'ОРУДИЙ']];
  return (<Panel y={c.y ?? 430} s={s} o={o} label="ПЕРЕВЕЗЕНО ЗА ДВА МЕСЯЦА">
    <div style={{width: 640, marginTop: 6}}>{rows.map(([t0, n, l], i) => { const p = Math.min(1, Math.max(0, (t - t0) / 0.8)), on = t >= t0, v = Math.round(n * (1 - Math.pow(1 - p, 3)));
      return <div key={i} style={{display: 'flex', alignItems: 'center', gap: 22, height: 104, opacity: on ? 1 : 0.22, borderTop: i ? '2px solid rgba(255,255,255,.1)' : 'none'}}><CargoIcon i={i} /><div style={{fontFamily: FONT, fontWeight: 900, fontSize: 76, color: C.accent, width: 300, textAlign: 'right', whiteSpace: 'nowrap'}}>{on ? ru(v) : '—'}</div><div style={{fontFamily: FONT, fontWeight: 900, fontSize: 38, color: '#fff'}}>{l}</div></div>; })}</div>
  </Panel>);
};
export const Callouts: React.FC = () => {
  const {t} = useT();
  return <>{CALLS.map((c, i) => {
    if (t < c.from || t >= c.to) return null;
    switch (c.k) {
      case 'counter': return <Counter key={i} c={c} />;
      case 'stamp': return <Stamp key={i} c={c} />;
      case 'card': return <Card key={i} c={c} />;
      case 'title': return <Title key={i} c={c} />;
      case 'live': return <Live key={i} c={c} />;
      case 'tally': return <Tally key={i} c={c} />;
      case 'months': return <Months key={i} c={c} />;
      case 'cargo': return <Cargo key={i} c={c} />;
    }
  })}</>;
};

// полоса внизу: сколько дней держится плацдарм
export const Bars: React.FC = () => {
  const {t} = useT();
  const from = tw('Шестьдесят пять'), to = tw('На следующий') - 0.2;
  if (t < from - 0.3 || t > to) return null;
  // во время рассказа о снабжении (лето/зима вообще) счётчик дней скрыт
  if (t > tw('Летом') && t < T_2Y - 0.1) return null;
  const o = Math.min(1, (t - from + 0.3) / 0.4, (to - t) / 0.4, t < T_2Y - 0.1 ? (tw('Летом') - t) / 0.3 : (t - T_2Y + 0.1) / 0.3), n = Math.min(HOLD, Math.max(1, dayAt(t) - START));
  return (<div style={{position: 'absolute', top: 1502, left: 90, width: 790, opacity: o}}>
    <div style={{display: 'flex', alignItems: 'center', gap: 20, background: 'rgba(8,12,22,.9)', borderRadius: 18, padding: '12px 22px', boxShadow: '0 10px 40px rgba(0,0,0,.5)'}}>
      <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 30, color: '#fff', whiteSpace: 'nowrap', width: 478}}>В КОЛЬЦЕ <span style={{color: C.accent}}>{n}</span> ИЗ {HOLD} ДНЕЙ</div>
      <div style={{flex: 1, height: 16, borderRadius: 8, background: 'rgba(255,255,255,.14)', overflow: 'hidden'}}><div style={{width: `${n / HOLD * 100}%`, height: '100%', background: `linear-gradient(90deg, ${C.sov}, ${C.accent})`, borderRadius: 8}} /></div>
    </div>
  </div>);
};

// финал без вопроса
export const Finale: React.FC = () => {
  const {t, f, fps} = useT();
  if (t < FIN_T) return null;
  const a = pop(f, fps, FIN_T), b = pop(f, fps, FIN2_T), c = pop(f, fps, FIN3_T), d = pop(f, fps, FIN3_T + 1.4);
  const row = (k: number): React.CSSProperties => ({transform: `scale(${0.8 + 0.2 * k})`, opacity: Math.min(1, k), whiteSpace: 'nowrap'});
  return (
    <div style={{position: 'absolute', top: 290, left: 40, right: 40, textAlign: 'center', fontFamily: FONT, fontWeight: 900, textShadow: '0 6px 30px #000, 0 0 4px #000'}}>
      <div style={{...row(a), fontSize: 80, color: C.accent, lineHeight: 1.05}}>ОРАНИЕНБАУМСКИЙ<br />ПЛАЦДАРМ</div>
      <div style={{...row(b), fontSize: 56, color: '#fff', lineHeight: 1.1, marginTop: 16}}>850 ДНЕЙ В КОЛЬЦЕ</div>
      <div style={{...row(c), fontSize: 60, color: '#fff', lineHeight: 1.1, marginTop: 20}}>НЕ СДАЛСЯ И ПОМОГ<br />СНЯТЬ БЛОКАДУ</div>
      <div style={{display: 'inline-block', marginTop: 26, background: C.sov, borderRadius: 60, padding: '12px 44px', fontSize: 42, color: '#fff', boxShadow: '0 10px 40px rgba(0,0,0,.6)', textShadow: 'none', ...row(d)}}>1941–1944</div>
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


