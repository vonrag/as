import React from 'react';
import {spring, useCurrentFrame, useVideoConfig, staticFile, Img} from 'remotion';
import {C, FONT, PORTRAITS, PHOTOS, W, H} from './theme';
import {dateAt, CALLS, Call, PLATES, FIN_T, FIN2_T, FIN3_T, tw, EVAC, evacBy} from './data';
import words from './audio-words.json';
import {oldT} from './warp';

const useT = () => { const fr = useCurrentFrame(); const {fps} = useVideoConfig(); const t = oldT(fr / fps); return {t, f: t * fps, fps}; };
const useRealT = () => { const fr = useCurrentFrame(); const {fps} = useVideoConfig(); return {t: fr / fps}; };
const pop = (f: number, fps: number, start: number) => spring({frame: f - start * fps, fps, config: {damping: 13, stiffness: 160, mass: 0.7}});
const ru = (n: number) => n.toLocaleString('en-US');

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
  if (gi < 0 || t >= WORDS[gi].e + 0.25) return null;
  const [ci, wi] = CHUNK_OF[gi];
  const ch = CHUNKS[ci];
  return (
    <div style={{position: 'absolute', top: 1330, left: 60, right: 60, display: 'flex', justifyContent: 'center', gap: 20, flexWrap: 'wrap'}}>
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
    <div style={{fontSize: 76, color: C.accent, lineHeight: 1.05, marginTop: 6, transform: `scale(${0.7 + 0.3 * b})`, opacity: Math.min(1, b)}}>{c.b}</div>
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
const Clock: React.FC<{c: Extract<Call, {k: 'clock'}>}> = ({c}) => {
  const {t, f, fps} = useT();
  const s = pop(f, fps, c.from), o = Math.min(1, (c.to - t) / 0.25);
  const p = c.run !== undefined ? Math.min(1, Math.max(0, (t - c.run) / 1.8)) : 0, e = 1 - Math.pow(1 - p, 2);
  const m = Math.round(c.m0 + (c.m1 - c.m0) * e), hh = String(Math.floor(m / 60)).padStart(2, '0'), mm = String(m % 60).padStart(2, '0');
  return <Panel y={c.y ?? 540} s={s} o={o} label={c.label}><div style={{fontFamily: FONT, fontWeight: 900, fontSize: 130, color: C.accent, lineHeight: 1.05, fontVariantNumeric: 'tabular-nums'}}>{hh}:{mm}</div></Panel>;
};
// сравнение точками: каждая точка — 10 000 человек
const Dots: React.FC<{c: Extract<Call, {k: 'dots'}>}> = ({c}) => {
  const {t, f, fps} = useT();
  const s = pop(f, fps, c.from), o = Math.min(1, (c.to - t) / 0.25);
  const shown = Math.floor(Math.min(1, Math.max(0, (t - c.from - 0.3) / 1.6)) * c.n);
  return (<Panel y={c.y ?? 500} s={s} o={o} label={c.note}>
    <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 60, color: c.n2 ? '#4C8DFF' : '#FF5A4D', margin: '6px 0 14px'}}>{c.head}</div>
    <div style={{display: 'grid', gridTemplateColumns: `repeat(${c.n2 ? 9 : 12}, 34px)`, gap: 12, justifyContent: 'center'}}>
      {Array.from({length: c.n}).map((_, i) => <div key={i} style={{width: 34, height: 34, borderRadius: 17, background: i < shown ? (i >= c.n - (c.n2 ?? 0) ? '#4C8DFF' : '#FF5A4D') : 'rgba(255,255,255,.08)', boxShadow: i < shown ? '0 0 12px rgba(255,90,77,.45)' : 'none', transform: `scale(${i < shown ? 1 : 0.6})`}} />)}
    </div>
  </Panel>);
};
// столбики эвакуации по дням; лучший день подсвечен
const Chart: React.FC<{c: Extract<Call, {k: 'chart'}>}> = ({c}) => {
  const {t, f, fps} = useT();
  const s = pop(f, fps, c.from), o = Math.min(1, (c.to - t) / 0.25);
  const max = Math.max(...EVAC.map(e => e[1])), g = Math.min(1, Math.max(0, (t - c.from - 0.2) / 1.2));
  const lab = ['27', '28', '29', '30', '31', '1', '2', '3', '4'];
  return (<Panel y={c.y ?? 470} s={s} o={o} label={c.head}>
    <div style={{display: 'flex', alignItems: 'flex-end', gap: 14, height: 300, marginTop: 50, justifyContent: 'center'}}>
      {EVAC.map(([, n], i) => { const best = n === max, h = 260 * n / max * Math.min(1, Math.max(0, g * 1.6 - i * 0.07));
        return <div key={i} style={{display: 'flex', flexDirection: 'column', alignItems: 'center', width: 58}}>
          {best && <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 30, color: C.accent, marginBottom: 6, whiteSpace: 'nowrap'}}>{ru(n)}</div>}
          <div style={{width: 46, height: h, borderRadius: 6, background: best ? C.accent : 'rgba(255,255,255,.35)', boxShadow: best ? '0 0 20px rgba(255,197,49,.5)' : 'none'}} />
          <div style={{fontFamily: FONT, fontWeight: 800, fontSize: 22, color: best ? C.accent : 'rgba(255,255,255,.7)', marginTop: 6}}>{lab[i]}</div>
        </div>; })}
    </div>
    <div style={{fontFamily: FONT, fontWeight: 800, fontSize: 22, color: 'rgba(255,255,255,.6)', marginTop: 4}}>MAY ·························· JUNE</div>
  </Panel>);
};
// телеграмма: текст печатается по буквам
const Tele: React.FC<{c: Extract<Call, {k: 'tele'}>}> = ({c}) => {
  const {t, f, fps} = useT();
  const s = pop(f, fps, c.from), o = Math.min(1, (c.to - t) / 0.25);
  const n = Math.floor(Math.min(1, Math.max(0, (t - c.from - 0.3) / 2.6)) * c.text.length);
  const cur = Math.floor(t * 3) % 2 === 0 && n < c.text.length;
  return (<div style={{position: 'absolute', top: c.y ?? 500, left: 70, right: 150, opacity: o, transform: `translateY(${(1 - Math.min(1, s)) * 40}px) rotate(-1deg)`}}>
    <div style={{background: '#E9E3D2', borderRadius: 6, padding: '22px 34px 26px', boxShadow: '0 20px 60px rgba(0,0,0,.65)', borderTop: `12px solid ${C.sov}`}}>
      <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 30, color: C.sov, letterSpacing: 3}}>{c.head}</div>
      <div style={{fontFamily: "'Courier New', monospace", fontWeight: 700, fontSize: 46, color: '#1B2233', lineHeight: 1.18, marginTop: 14, minHeight: 165}}>{c.text.slice(0, n)}{cur ? '▌' : ''}</div>
      <div style={{fontFamily: FONT, fontWeight: 800, fontSize: 26, color: '#4A4F5C', marginTop: 12, textAlign: 'right'}}>{c.sign}</div>
    </div>
  </div>);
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
      case 'clock': return <Clock key={i} c={c} />;
      case 'chart': return <Chart key={i} c={c} />;
      case 'dots': return <Dots key={i} c={c} />;
      case 'tele': return <Tele key={i} c={c} />;
    }
  })}</>;
};

// полоса прогресса внизу: дни операции «Динамо» и сколько спасено
const BARS = () => {
  const d0 = Date.UTC(1940, 4, 27) / 86400000;
  return [{from: tw('On the first'), to: tw('In nine') - 0.2, label: 'DYNAMO', total: 9, day: (t: number) => Math.min(9, Math.max(1, dateAt(t).day - d0 + 1))}];
};
export const Bars: React.FC = () => {
  const {t} = useT();
  const b = BARS().find(x => t >= x.from - 0.3 && t < x.to + 0.4);
  if (!b) return null;
  const o = Math.min(1, (t - b.from + 0.3) / 0.4, (b.to + 0.4 - t) / 0.4);
  const n = b.day(t), k = evacBy(t) / 338226;
  return (<div style={{position: 'absolute', top: 1480, left: 90, width: 760, opacity: o}}>
    <div style={{display: 'flex', alignItems: 'center', gap: 18, background: 'rgba(8,12,22,.9)', borderRadius: 18, padding: '12px 22px', boxShadow: '0 10px 40px rgba(0,0,0,.5)'}}>
      <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 28, color: '#fff', whiteSpace: 'nowrap'}}>{b.label} · DAY <span style={{color: C.accent}}>{n}</span> OF {b.total} · <span style={{color: C.accent}}>{ru(evacBy(t))}</span> SAVED</div>
      <div style={{flex: 1, height: 16, borderRadius: 8, background: 'rgba(255,255,255,.12)', overflow: 'hidden'}}><div style={{width: `${k * 100}%`, height: '100%', background: `linear-gradient(90deg, ${C.sov}, ${C.accent})`, borderRadius: 8}} /></div>
    </div>
  </div>);
};

// финал без вопроса
export const Finale: React.FC = () => {
  const {t, f, fps} = useT();
  if (t < FIN_T) return null;
  const a = pop(f, fps, FIN_T), b = pop(f, fps, FIN2_T), c = pop(f, fps, FIN3_T), d = pop(f, fps, FIN3_T + 0.7);
  return (
    <div style={{position: 'absolute', top: 300, left: 40, right: 100, textAlign: 'center', fontFamily: FONT, fontWeight: 900, textShadow: '0 6px 30px #000'}}>
      <div style={{fontSize: 120, color: C.accent, transform: `scale(${0.7 + 0.3 * a})`, opacity: Math.min(1, a), lineHeight: 1.0, whiteSpace: 'nowrap'}}>DUNKIRK</div>
      <div style={{fontSize: 70, color: '#fff', transform: `scale(${0.8 + 0.2 * b})`, opacity: Math.min(1, b), lineHeight: 1.1, marginTop: 14}}>THE ARMY</div>
      <div style={{fontSize: 70, color: '#fff', transform: `scale(${0.8 + 0.2 * c})`, opacity: Math.min(1, c), lineHeight: 1.1, whiteSpace: 'nowrap'}}>THAT CAME HOME</div>
      <div style={{display: 'inline-block', marginTop: 30, background: C.sov, borderRadius: 60, padding: '12px 44px', fontSize: 44, color: '#fff', boxShadow: '0 10px 40px rgba(0,0,0,.6)', textShadow: 'none', transform: `scale(${0.6 + 0.4 * d})`, opacity: Math.min(1, d), whiteSpace: 'nowrap'}}>MAY–JUNE 1940</div>
    </div>
  );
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
          {PHOTOS[p.img] ? (p.fit === 'contain' ? <div style={{position: 'relative', width: '100%', height: '100%', overflow: 'hidden'}}><Img src={staticFile(`photos/${p.img}.jpg`)} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', filter: 'blur(28px) brightness(.55)', transform: 'scale(1.3)'}} /><Img src={staticFile(`photos/${p.img}.jpg`)} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'contain', transform: `scale(${zoom})`}} /></div> : <Img src={staticFile(`photos/${p.img}.jpg`)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: p.pos || '50% 40%', transform: `scale(${zoom})`}} />) : <div style={{width: '100%', height: '100%', background: 'linear-gradient(135deg,#3a3f4a,#1b1f27)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 44, color: 'rgba(255,255,255,.35)', textAlign: 'center', padding: 40}}>PHOTO COMING</div>}
        </div>
        <div style={{padding: '12px 4px 14px', fontFamily: FONT, fontWeight: 800, fontSize: 26, color: '#1B2233', letterSpacing: 0.5}}>{p.cap}</div>
      </div>
    </div>
  );
};


