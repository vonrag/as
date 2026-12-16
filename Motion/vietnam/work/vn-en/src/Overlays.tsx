import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig, staticFile, Img} from 'remotion';
import {C, FONT, PORTRAITS, PHOTOS} from './theme';
import {PILLS, CALLS, Call, PLATES, FIN_T, BTN1_T, BTN2_T, BADGE_T, CTA_T, FIN_ANS} from './data';
import words from './audio-words.json';
import {oldT} from './warp';

const useT = () => { const fr = useCurrentFrame(); const {fps} = useVideoConfig(); const t = oldT(fr / fps); return {t, f: t * fps, fps}; };
const useRealT = () => { const fr = useCurrentFrame(); const {fps} = useVideoConfig(); return {t: fr / fps}; };
const pop = (f: number, fps: number, start: number) => spring({frame: f - start * fps, fps, config: {damping: 13, stiffness: 160, mass: 0.7}});

export const Pill: React.FC = () => {
  const {t, f, fps} = useT();
  const p = PILLS.find(x => t >= x.from && t < x.to);
  if (!p) return null;
  const s = pop(f, fps, p.from);
  const out = interpolate(t, [p.to - 0.2, p.to], [1, 0], {extrapolateLeft: 'clamp'});
  return (
    <div style={{position: 'absolute', top: 280, left: 0, right: 0, display: 'flex', justifyContent: 'center', transform: `scale(${0.7 + 0.3 * s})`, opacity: Math.min(1, s) * out}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 16, background: '#E9ECF2', borderRadius: 60, padding: '16px 40px', boxShadow: '0 10px 40px rgba(0,0,0,.5)'}}>
        <span style={{fontFamily: FONT, fontWeight: 900, fontSize: 54, color: '#0B1220'}}>{p.main}</span>
        <span style={{display: 'flex', flexDirection: 'column', lineHeight: 1.05}}>
          <span style={{fontFamily: FONT, fontWeight: 800, fontSize: 22, color: '#0B1220'}}>{p.year}</span>
          <span style={{fontFamily: FONT, fontWeight: 800, fontSize: 22, color: C.south}}>{p.sub}</span>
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
const bare = (w: string) => w.replace(/[.,:?!]+$/, '');
const CHUNK_OF = CHUNKS.flatMap((c, ci) => c.map((_, wi) => [ci, wi]));
export const Subtitles: React.FC = () => {
  const {t} = useRealT();
  // индекс последнего слова, которое уже началось (без «опережений» и перекрытий — состояние меняется только на границах слов)
  let gi = -1;
  for (let i = WORDS.length - 1; i >= 0; i--) { if (t >= WORDS[i].s) { gi = i; break; } }
  if (gi < 0 || t >= WORDS[gi].e + 0.25 || t >= CTA_T) return null;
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
  const n = Math.round(c.n * e).toLocaleString('en-US');
  const o = Math.min(1, (c.to - t) / 0.3);
  return (
    <div style={{position: 'absolute', top: c.y ?? 560, left: 0, right: 0, textAlign: 'center', transform: `scale(${0.6 + 0.4 * s})`, opacity: o}}>
      <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 168, color: C.accent, textShadow: '0 8px 40px rgba(0,0,0,.8), 0 0 30px rgba(255,197,49,.35)'}}>{c.big ?? `${c.pre ?? ''}${n}${c.suf ?? ''}`}</div>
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
      <div style={{transform: `rotate(${c.rot ?? -5}deg) scale(${1.4 - 0.4 * Math.min(1, s)})`, border: `10px solid ${col}`, borderRadius: 14, padding: '10px 36px', background: 'rgba(11,18,32,.55)', fontFamily: FONT, fontWeight: 900, fontSize: c.fs ?? 74, color: col, letterSpacing: 2, boxShadow: `0 0 0 3px rgba(0,0,0,.4), inset 0 0 20px ${col}33`, textAlign: 'center', maxWidth: 960, lineHeight: 1.08}}>{c.text}{c.sub && <><br />{c.sub}</>}{c.tag && <div style={{fontSize: 38, color: C.accent, letterSpacing: 3, marginTop: 8}}>{c.tag}</div>}</div>
    </div>
  );
};
const Card: React.FC<{c: Extract<Call, {k: 'card'}>}> = ({c}) => {
  const {t, f, fps} = useT();
  const s = pop(f, fps, c.from);
  const has = c.portrait && PORTRAITS[c.portrait];
  return (
    <div style={{position: 'absolute', top: c.y ?? 560, left: 80, right: 150, display: 'flex', alignItems: 'center', gap: 28, transform: `translateY(${(1 - s) * 40}px)`, opacity: Math.min(1, s) * Math.min(1, (c.to - t) / 0.25)}}>
      <div style={{width: 150, height: 150, borderRadius: 75, border: `7px solid ${C.north}`, overflow: 'hidden', flex: 'none', background: '#1B2740', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
        {has ? <Img src={staticFile(`portraits/${c.portrait}.jpg`)} style={{width: '100%', height: '100%', objectFit: 'cover', filter: 'grayscale(1)'}} /> : <span style={{fontFamily: FONT, fontWeight: 900, fontSize: 70, color: '#fff'}}>{c.who}</span>}
      </div>
      <div style={{flex: 1, background: 'rgba(8,12,22,.88)', borderRadius: 22, padding: '20px 28px', boxShadow: '0 10px 40px rgba(0,0,0,.5)'}}>
        <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 40, color: '#fff', lineHeight: 1.12}}>{c.text}</div>
        <div style={{fontFamily: FONT, fontWeight: 800, fontSize: 28, color: C.accent, marginTop: 8}}>{c.name}</div>
      </div>
    </div>
  );
};
export const Callouts: React.FC = () => {
  const {t} = useT();
  return <>{CALLS.map((c, i) => t >= c.from && t < c.to ? (c.k === 'counter' ? <Counter key={i} c={c} /> : c.k === 'stamp' ? <Stamp key={i} c={c} /> : <Card key={i} c={c} />) : null)}</>;
};

// финал: вопрос + две кнопки (кнопки появляются раньше, чем диктор задаёт вопрос)
export const Finale: React.FC = () => {
  const {t, f, fps} = useT();
  if (t < FIN_T) return null;
  const a = pop(f, fps, FIN_T), b = pop(f, fps, BTN1_T), c = pop(f, fps, BTN2_T);
  return (
    <div style={{position: 'absolute', top: 290, left: 40, right: 100, textAlign: 'center'}}>
      <div style={{fontFamily: FONT, fontWeight: 900, color: '#fff', lineHeight: 1.04, whiteSpace: 'nowrap', textShadow: '0 6px 30px #000', transform: `scale(${0.8 + 0.2 * a})`, opacity: Math.min(1, a)}}>
        <div style={{fontSize: 96}}>WHERE DID</div>
        <div style={{fontSize: 96}}>AMERICA</div>
        <div style={{fontSize: 118, color: C.accent}}>LOSE?</div>
      </div>
      <div style={{marginTop: 34, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22}}>
        {[['1', FIN_ANS[0], b], ['2', FIN_ANS[1], c]].map(([n, txt, k]: any) => (
          <div key={n} style={{display: 'flex', alignItems: 'center', gap: 18, background: C.north, borderRadius: 50, padding: '14px 44px 14px 18px', fontFamily: FONT, fontWeight: 900, fontSize: 52, color: '#fff', transform: `scale(${0.6 + 0.4 * k})`, opacity: Math.min(1, k), boxShadow: '0 10px 40px rgba(0,0,0,.5)', whiteSpace: 'nowrap'}}>
            <span style={{width: 62, height: 62, borderRadius: 31, background: '#fff', color: C.north, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{n}</span>{txt}
          </div>))}
      </div>
    </div>
  );
};

// значок канала (английский вариант: типографская версия значка «Было дело!» — красный фон, белое + жёлтое слово)
const ChannelIconEn: React.FC<{d: number}> = ({d}) => (
  <div style={{width: d, height: d, borderRadius: d / 2, background: '#B74040', overflow: 'hidden', position: 'relative', boxShadow: '0 14px 60px rgba(0,0,0,.6), 0 0 90px rgba(183,64,64,.45)'}}>
    <div style={{position: 'absolute', left: 0, right: 0, top: '27%', transform: 'rotate(-7deg)', textAlign: 'center', fontFamily: FONT, fontWeight: 900, lineHeight: 1.0, whiteSpace: 'nowrap'}}>
      <div style={{fontSize: d * 0.34, color: '#fff', letterSpacing: -2}}>It</div>
      <div style={{fontSize: d * 0.145, color: '#F6D664', letterSpacing: -0.5}}>happened!</div>
    </div>
  </div>
);
export const ChannelBadge: React.FC = () => {
  const {t, f, fps} = useT();
  if (t < BADGE_T) return null;
  const k = pop(f, fps, BADGE_T);
  return (
    <div style={{position: 'absolute', top: 905, left: 40, right: 100, display: 'flex', justifyContent: 'center'}}>
      <div style={{transform: `scale(${0.5 + 0.5 * k})`, opacity: Math.min(1, k * 1.5)}}><ChannelIconEn d={300} /></div>
    </div>
  );
};

// призыв подписаться — под значком канала; появляется вместе со словом «Subscribe» в голосе (субтитры в это время скрыты)
export const SubscribeCta: React.FC = () => {
  const {t, f, fps} = useT();
  if (t < CTA_T) return null;
  const k = pop(f, fps, CTA_T);
  return (
    <div style={{position: 'absolute', top: 1265, left: 40, right: 100, textAlign: 'center', fontFamily: FONT, fontWeight: 900, textTransform: 'uppercase', lineHeight: 1.12, textShadow: '0 4px 22px rgba(0,0,0,.95), 0 0 4px #000', opacity: Math.min(1, k * 1.5), transform: `translateY(${(1 - Math.min(1, k)) * 30}px)`}}>
      <div style={{fontSize: 78, color: C.accent}}>Subscribe</div>
      <div style={{fontSize: 50, color: '#fff'}}>so you don't miss</div>
      <div style={{fontSize: 50, color: '#fff'}}>the next episode</div>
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
    <div style={{position: 'absolute', top: 440, left: 0, right: 150, display: 'flex', justifyContent: 'center', opacity: Math.min(1, sp * 1.4) * out, transform: `translateY(${(1 - sp) * 50}px) rotate(${p.rot}deg) scale(${0.88 + 0.12 * Math.min(1, sp)})`}}>
      <div style={{background: '#EDEBE4', padding: '14px 14px 0', borderRadius: 6, boxShadow: '0 24px 70px rgba(0,0,0,.65)', width: 800}}>
        <div style={{width: 772, height: 480, overflow: 'hidden', background: '#000'}}>
          {PHOTOS[p.img] ? <Img src={staticFile(`photos/${p.img}.jpg`)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: p.pos || '50% 40%', transform: `scale(${zoom})`}} /> : <div style={{width: '100%', height: '100%', background: 'linear-gradient(135deg,#3a3f4a,#1b1f27)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 44, color: 'rgba(255,255,255,.35)', textAlign: 'center', padding: 40}}>ЗДЕСЬ БУДЕТ ФОТО</div>}
        </div>
        <div style={{padding: '12px 4px 14px', fontFamily: FONT, fontWeight: 800, fontSize: 26, color: '#1B2233', letterSpacing: 0.5}}>{p.cap}</div>
      </div>
    </div>
  );
};
