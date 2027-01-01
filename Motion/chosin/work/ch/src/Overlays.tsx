import React from 'react';
import {spring, useCurrentFrame, useVideoConfig, staticFile, Img} from 'remotion';
import {C, FONT, PORTRAITS, PHOTOS, W, H} from './theme';
import {dateAt, CALLS, Call, WK, PLATES, FIN_T, FIN2_T, FIN3_T, SNOW_TL, ROAD_TL, smo, tw, milesLeft, T_120, T_Q, T_XM, T_SLOW, T_STO, T_ORD, T_12, T_20, T_JAM, T_PL, T_COL, T_1000, T_HOLD, T_14, T_79, T_HAG, T_REF, T_ATT, T_105, T_98, T_50, T_HALFC, T_W, T_EVE} from './data';
import {milesAt} from './geo';
import profile from './profile.json';
import words from './audio-words.json';
import {oldT} from './warp';

const useT = () => { const fr = useCurrentFrame(); const {fps} = useVideoConfig(); const t = oldT(fr / fps); return {t, f: t * fps, fps}; };
const useRealT = () => { const fr = useCurrentFrame(); const {fps} = useVideoConfig(); return {t: fr / fps}; };
const pop = (f: number, fps: number, start: number) => spring({frame: f - start * fps, fps, config: {damping: 13, stiffness: 160, mass: 0.7}});
const rnd = (i: number, k: number) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
const num = (n: number) => n.toLocaleString('en-US');

export const Pill: React.FC = () => {
  const {t, f, fps} = useT();
  const d = dateAt(t);
  if (t >= FIN_T) return null;
  return (
    <div style={{position: 'absolute', top: 280, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 16, background: '#E9ECF2', borderRadius: 60, padding: '16px 40px', boxShadow: '0 10px 40px rgba(0,0,0,.5)', minWidth: 420, justifyContent: 'center'}}>
        <span style={{fontFamily: FONT, fontWeight: 900, fontSize: 52, color: '#0B1220', whiteSpace: 'nowrap'}}>{d.text}</span>
        <span style={{display: 'flex', flexDirection: 'column', lineHeight: 1.05, whiteSpace: 'nowrap'}}>
          <span style={{fontFamily: FONT, fontWeight: 800, fontSize: 22, color: '#0B1220'}}>{d.year}</span>
          <span style={{fontFamily: FONT, fontWeight: 800, fontSize: 22, color: '#1F55B8'}}>{d.tag}</span>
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
  const n = (v < 0 ? '−' : '') + num(Math.abs(v));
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
// фигурка бойца 18×40
const MAN = (x: number, y: number, k = 1) => `M${x + 9 * k},${y}a${6 * k},${6 * k} 0 1,0 0.01,0ZM${x},${y + 34 * k}L${x},${y + 20 * k}Q${x},${y + 13 * k} ${x + 9 * k},${y + 13 * k}Q${x + 18 * k},${y + 13 * k} ${x + 18 * k},${y + 20 * k}L${x + 18 * k},${y + 34 * k}Z`;
const eo = (u: number) => 1 - Math.pow(1 - cl(u), 3);
// хук: 30 фигурок в центре, 120 стягиваются вокруг — кольцо видно сразу
const OD = Array.from({length: 150}, (_, i) => { const c = i % 15, r = Math.floor(i / 15), us = c >= 5 && c <= 9 && r >= 2 && r <= 7, dx = c - 7, dy = r - 4.5; return {c, r, us, dx, dy, d: 0.75 * rnd(i, 61) + 0.25 * (Math.max(Math.abs(dx) / 7, Math.abs(dy) / 4.5))}; });
const Odds: Wg<WK> = ({c}) => {
  const {t, s, o} = useW(c), g = cl((t - T_120 + 0.1) / 0.5), gg = g * g * (3 - 2 * g), n1 = Math.round(30 * eo((t + 0.75) / 0.95)) * 1000, n2 = Math.round(120 * eo((t - T_120 - 0.1) / 1.6)) * 1000, pu = 0.5 + 0.5 * Math.sin(t * 5);
  const P0 = (q: typeof OD[0]) => [q.c * 53 + 8, q.r * 41 + 4];
  return (<div style={{position: 'absolute', top: c.y, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: o}}><div style={{width: 860, height: 572, transform: `scale(${0.85 + 0.15 * s})`, background: 'rgba(8,12,22,.80)', border: '2px solid rgba(255,255,255,.14)', borderRadius: 26, position: 'relative', boxShadow: '0 14px 50px rgba(0,0,0,.6)'}}>
    <div style={{position: 'absolute', top: 14, left: 0, width: 860 - 430 * gg, textAlign: 'center'}}><div style={big(92 - 8 * gg, '#8FBCFF')}>{num(n1)}</div><div style={big(26, '#fff')}>UN TROOPS</div></div>
    <div style={{position: 'absolute', top: 14, right: 0, width: 430, textAlign: 'center', opacity: gg, transform: `translateX(${(1 - gg) * 90}px)`}}><div style={big(84, '#FF6A5A')}>{num(n2)}</div><div style={big(26, '#fff')}>CHINESE TROOPS</div></div>
    <svg width={800} height={424} style={{position: 'absolute', left: 30, top: 142, overflow: 'visible'}}>
      {t > T_120 + 0.8 && <rect x={5 * 53 - 7} y={2 * 41 - 5} width={5 * 53 - 5} height={6 * 41} rx={14} fill="none" stroke="#FF8A4C" strokeWidth={5} strokeOpacity={0.55 + 0.45 * pu} />}
      <path d={OD.filter((q, i) => q.us && t > -0.75 + 1.1 * rnd(i, 62)).map(q => { const [x, y] = P0(q); return MAN(x, y); }).join('')} fill="#8FBCFF" />
      {OD.map((q, i) => { if (q.us) return null; const u = eo((t - T_120 - 0.05 - q.d * 1.7) / 0.7); if (u <= 0) return null; const [x, y] = P0(q); return <path key={i} d={MAN(x + q.dx * 46 * (1 - u), y + q.dy * 46 * (1 - u))} fill="#FF6A5A" fillOpacity={u} />; })}
    </svg></div></div>);
};
// домой к Рождеству
const Xmas: Wg<WK> = ({c}) => {
  const {t, f, fps, s, o} = useW(c), b = pop(f, fps, tw('home by') - 0.05), LT = [[78, 96], [118, 112], [62, 150], [104, 164], [136, 178], [46, 208], [92, 214], [132, 226]];
  return (<Panel y={c.y} s={s} o={o} label="MANY HOPE TO BE"><div style={{display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 46, marginTop: 6}}>
    <svg width={190} height={272} viewBox="0 0 190 272"><rect x={84} y={232} width={22} height={34} fill="#7A5534" /><path d="M95,26 L142,104 L118,104 L160,170 L134,170 L176,238 L14,238 L56,170 L30,170 L72,104 L48,104 Z" fill="#2E8B57" stroke="#0B1220" strokeWidth={4} strokeLinejoin="round" /><path d="M95,4 L101,20 L118,20 L104,30 L110,46 L95,36 L80,46 L86,30 L72,20 L89,20 Z" fill={C.accent} />{LT.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={7} fill={['#FF5A4D', '#FFC531', '#8FBCFF'][i % 3]} fillOpacity={0.45 + 0.55 * Math.abs(Math.sin(t * 4 + i * 1.3))} />)}</svg>
    <div style={{width: 250, borderRadius: 18, overflow: 'hidden', background: '#EDEBE4', transform: `scale(${0.8 + 0.2 * b}) rotate(${-3 + 3 * b}deg)`}}><div style={{background: '#C93A30', padding: '8px 0', ...big(34, '#fff')}}>DECEMBER</div><div style={{...big(150, '#1B2233'), padding: '0 0 10px'}}>25</div></div></div>
    <div style={{...big(56), marginTop: 6, opacity: cl(b)}}>HOME BY CHRISTMAS</div></Panel>);
};
// подъём: настоящий профиль дороги от порта до Юдам-ни
const PR = profile as number[];
const Climb: Wg<WK> = ({c}) => {
  const {t, s, o} = useW(c), u = smo(ROAD_TL, t), mi = milesAt(u), k = mi / 78 * (PR.length - 1), X = (i: number) => i / (PR.length - 1) * 780 + 10, Yy = (v: number) => 208 - v / 5000 * 182, top = PR.slice(0, Math.floor(k) + 1).map((v, i) => `${X(i).toFixed(1)},${Yy(v).toFixed(1)}`), i0 = Math.min(PR.length - 1, Math.floor(k)), v0 = PR[i0] + (PR[Math.min(PR.length - 1, i0 + 1)] - PR[i0]) * (k - i0), pts = [...top, `${X(k).toFixed(1)},${Yy(v0).toFixed(1)}`];
  const all = PR.map((v, i) => `${X(i).toFixed(1)},${Yy(v).toFixed(1)}`);
  return (<Panel y={c.y} s={s} o={o} label="ONE MOUNTAIN ROAD"><div style={{display: 'flex', justifyContent: 'center', gap: 60, marginTop: 2}}><div style={big(92)}>{Math.round(mi)} <span style={{fontSize: 44, color: '#fff'}}>MILES</span></div><div style={big(92, '#8FBCFF')}>{num(Math.round(v0 / 100) * 100)} <span style={{fontSize: 44, color: '#fff'}}>FT</span></div></div>
    <svg width={800} height={250} style={{display: 'block', margin: '4px auto 0'}}><path d={`M10,216 L${all.join('L')} L790,216 Z`} fill="#FFFFFF" fillOpacity={0.09} /><path d={`M10,216 L${pts.join('L')} L${X(k).toFixed(1)},216 Z`} fill="#2B62C9" fillOpacity={0.75} /><path d={`M${pts.join('L')}`} fill="none" stroke={C.accent} strokeWidth={6} strokeLinejoin="round" strokeLinecap="round" /><circle cx={X(k)} cy={Yy(v0)} r={11} fill="#fff" stroke="#0B1220" strokeWidth={4} />
      <text x={12} y={243} fontFamily={FONT} fontWeight={800} fontSize={24} fill="#8FBCFF">SEA</text><text x={788} y={243} textAnchor="end" fontFamily={FONT} fontWeight={800} fontSize={24} fill="#fff">CHOSIN RESERVOIR</text></svg></Panel>);
};
// план Смита — три шага вслед за голосом
const Plan: Wg<WK> = ({c}) => {
  const {f, fps, s, o} = useW(c);
  return (<Panel y={c.y} s={s} o={o} label="SMITH PREPARES"><div style={{marginTop: 12, width: 800}}>{([[T_SLOW + 0.05, 'SLOWS THE ADVANCE'], [T_STO, 'STORES SUPPLIES'], [T_ORD + 0.1, 'BUILDS AN AIRSTRIP']] as [number, string][]).map(([w, l], i) => { const k = pop(f, fps, w); return <div key={i} style={{display: 'flex', alignItems: 'center', gap: 24, height: 78, opacity: 0.18 + 0.82 * cl(k)}}><svg width={56} height={56}><rect x={3} y={3} width={50} height={50} rx={12} fill={k > 0.05 ? C.accent : 'none'} stroke={C.accent} strokeWidth={5} />{k > 0.05 && <path d="M14,29 L25,40 L43,17" fill="none" stroke="#1B1400" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={50} strokeDashoffset={50 * (1 - cl(k))} />}</svg><span style={big(52, '#fff')}>{l}</span></div>; })}</div></Panel>);
};
const Divs: Wg<WK> = ({c}) => {
  const {f, fps, s, o} = useW(c);
  return (<Panel y={c.y} s={s} o={o} label="CHINESE 9TH ARMY GROUP"><div style={{...big(84, '#FF6A5A'), marginTop: 2}}>12 DIVISIONS</div><svg width={760} height={150} style={{display: 'block', margin: '10px auto 0'}}>{Array.from({length: 12}, (_, i) => { const k = pop(f, fps, T_12 + 0.1 + i * 0.075), x = (i % 6) * 126 + 8, y = Math.floor(i / 6) * 76 + 4; return <g key={i} transform={`translate(${x + 57},${y + 31}) scale(${Math.max(0.001, k)})`}><rect x={-52} y={-29} width={104} height={58} rx={6} fill="#A8342D" stroke="#fff" strokeWidth={3.5} /><path d="M-52,-29 L52,29 M52,-29 L-52,29" stroke="#fff" strokeWidth={3.5} /></g>; })}</svg></Panel>);
};
// мороз: столбик термометра падает до −20 °F, рядом — что он делает
const Cold: Wg<WK> = ({c}) => {
  const {t, f, fps, s, o} = useW(c), v = 32 - 52 * eo((t - T_20 + 0.05) / 1.5), yy = (q: number) => 236 - (q + 40) / 90 * 210, a = pop(f, fps, T_JAM), b = pop(f, fps, T_PL + 0.1), ice = cl((t - tw('freezes')) / 0.6);
  return (<Panel y={c.y} s={s} o={o} label="AT NIGHT IT FALLS TO"><div style={{display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 34, marginTop: 6}}>
    <svg width={150} height={310} viewBox="0 0 150 310"><rect x={48} y={8} width={44} height={252} rx={22} fill="#10192C" stroke="#E9EEF5" strokeWidth={6} /><circle cx={70} cy={268} r={34} fill="#6FB4FF" stroke="#E9EEF5" strokeWidth={6} /><rect x={60} y={yy(v)} width={20} height={262 - yy(v)} rx={8} fill="#6FB4FF" />{[32, 0, -20, -40].map(q => <g key={q}><path d={`M96,${yy(q)} L110,${yy(q)}`} stroke="#fff" strokeWidth={4} /><text x={114} y={yy(q) + 7} fontFamily={FONT} fontWeight={800} fontSize={20} fill={q === -20 ? C.accent : '#fff'}>{q < 0 ? '−' + -q : q}</text></g>)}</svg>
    <div style={{width: 600, textAlign: 'left'}}><div style={big(128, '#9CCBFF')}>{v < 0 ? '−' : ''}{Math.abs(Math.round(v))}°F</div>
      <div style={{display: 'flex', alignItems: 'center', gap: 22, height: 88, opacity: cl(a), transform: `translateX(${(1 - a) * 40}px)`}}><svg width={190} height={70} viewBox="0 0 190 70"><path d="M4,46 L36,24 L62,26 L62,20 L128,20 L128,25 L186,25 L186,31 L128,32 L122,38 L78,38 L72,60 L58,60 L62,40 L40,42 L12,62 Z" fill="#D9C39A" stroke="#0B1220" strokeWidth={3} strokeLinejoin="round" /><path d="M66,20 L70,34 M88,20 L85,34 M108,20 L112,34 M140,31 L142,44 M154,31 L153,40 M168,31 L170,46" stroke="#CFE9FF" strokeWidth={5} strokeLinecap="round" strokeOpacity={cl(a)} /></svg><span style={big(46, '#fff')}>RIFLES JAM</span></div>
      <div style={{display: 'flex', alignItems: 'center', gap: 22, height: 96, opacity: cl(b), transform: `translateX(${(1 - b) * 40}px)`}}><svg width={190} height={92} viewBox="0 0 190 92"><path d="M74,4 L116,4 L116,18 Q138,24 138,42 L138,84 Q138,90 132,90 L58,90 Q52,90 52,84 L52,42 Q52,24 74,18 Z" fill="#E6D9A8" stroke="#0B1220" strokeWidth={3} /><rect x={52} y={46} width={86} height={26} fill="#fff" stroke="#0B1220" strokeWidth={2} /><path d="M95,49 L95,69 M85,59 L105,59" stroke="#C93A30" strokeWidth={6} /><path d="M54,40 L66,52 L60,66 L72,78 M136,38 L124,54 L132,68 L118,84" stroke="#CFE9FF" strokeWidth={5} fill="none" strokeOpacity={ice} /><path d="M52,42 Q52,24 74,18 L116,18 Q138,24 138,42 L138,84 Q138,90 132,90 L58,90 Q52,90 52,84 Z" fill="#9CCBFF" fillOpacity={0.5 * ice} /></svg><span style={big(46, '#fff')}>PLASMA FREEZES</span></div></div></div></Panel>);
};
// 2 500 → 1 000: сто фигурок по 25 человек
const M100 = Array.from({length: 100}, (_, i) => ({x: (i % 25) * 31 + 6, y: Math.floor(i / 25) * 46 + 2, k: rnd(i, 51)}));
const ORD = M100.map((m, i) => ({i, k: m.k})).sort((a, b) => a.k - b.k).map(q => q.i);
const men = (f: (i: number) => boolean) => M100.filter((_, i) => f(i)).map(m => MAN(m.x, m.y)).join('');
const Faith: Wg<WK> = ({c}) => {
  const {t, s, o} = useW(c), t1 = tw('1,000 reach') + 0.35, u = cl((t - T_COL - 0.5) / (t1 - T_COL - 0.5)), e = 1 - Math.pow(1 - u, 1.6), gone = Math.round(60 * e), lost = new Set(ORD.slice(0, gone)), v = u > 0 ? Math.round((2500 - 1500 * e) / 10) * 10 : Math.round(2500 * eo((t - tw('2,500') + 0.15) / 0.8));
  return (<Panel y={c.y} s={0.6 + 0.4 * s} o={o} label={t < T_1000 - 0.05 ? 'EAST OF THE RESERVOIR' : 'REACHED HAGARU-RI'}><div style={big(124, u > 0 && u < 1 ? '#FF5A4D' : C.accent)}>{u >= 1 ? '≈' : ''}{num(v)}</div><svg width={790} height={188} style={{display: 'block', margin: '8px auto 0'}}><path d={men(i => lost.has(i))} fill="#5A6478" fillOpacity={0.4} /><path d={men(i => !lost.has(i))} fill={u >= 1 ? C.accent : '#8FBCFF'} /></svg></Panel>);
};
const Fox: Wg<WK> = ({c}) => {
  const {t, f, fps, s, o} = useW(c), a = tw('for five'), e = tw('days', 1, 'e'), n = 5 * cl((t - a + 0.1) / (e - a + 0.2)), b = pop(f, fps, a - 0.1);
  return (<Panel y={c.y} s={s} o={o} label="FOX COMPANY, 7TH MARINES"><div style={{...big(124), marginTop: 2}}>{Math.round(240 * eo((t - c.from) / 0.9))} <span style={{fontSize: 56, color: '#fff'}}>MEN</span></div><div style={{display: 'flex', justifyContent: 'center', gap: 14, marginTop: 14, opacity: 0.3 + 0.7 * cl(b)}}>{[1, 2, 3, 4, 5].map(i => { const on = cl(n - i + 1); return <div key={i} style={{width: 138, height: 124, borderRadius: 16, border: `4px solid ${on >= 1 ? C.accent : 'rgba(255,255,255,.25)'}`, position: 'relative', overflow: 'hidden', background: 'rgba(255,255,255,.06)'}}><div style={{position: 'absolute', left: 0, bottom: 0, width: '100%', height: `${on * 100}%`, background: 'rgba(255,197,49,.9)'}} /><div style={{position: 'relative', ...big(30, on > 0.75 ? '#1B1400' : '#fff'), marginTop: 14}}>DAY</div><div style={{position: 'relative', ...big(62, on > 0.4 ? '#1B1400' : '#fff')}}>{i}</div></div>; })}</div></Panel>);
};
const Hours: Wg<WK> = ({c}) => {
  const {t, s, o} = useW(c), e = tw('79 hours', 0, 'e'), u = cl((t - T_14 - 0.6) / (e - 0.35 - T_14 - 0.6)), q = u * u * (3 - 2 * u), h = 79 * q, hand = (deg: number, L: number, w: number, col: string) => <path d={`M100,100 L${100 + Math.sin(deg * Math.PI / 180) * L},${100 - Math.cos(deg * Math.PI / 180) * L}`} stroke={col} strokeWidth={w} strokeLinecap="round" />;
  return (<Panel y={c.y} s={s} o={o} label="THE REAR GUARD"><div style={{display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 40, marginTop: 8}}><svg width={216} height={216} viewBox="0 0 200 200"><circle cx={100} cy={100} r={94} fill="#10151F" stroke="#E9EEF5" strokeWidth={6} />{Array.from({length: 12}, (_, i) => <path key={i} d={`M${100 + Math.sin(i / 12 * 6.283) * 86},${100 - Math.cos(i / 12 * 6.283) * 86} L${100 + Math.sin(i / 12 * 6.283) * 74},${100 - Math.cos(i / 12 * 6.283) * 74}`} stroke="#E9EEF5" strokeWidth={i % 3 ? 3 : 6} />)}{hand(h * 30, 46, 9, '#fff')}{hand(h * 90, 68, 6, C.accent)}<circle cx={100} cy={100} r={7} fill={C.accent} /></svg>
    <div style={{textAlign: 'left', width: 480}}><div style={big(66, '#fff')}>14 MILES</div><div style={{...big(120), marginTop: 2}}>{Math.round(h)} <span style={{fontSize: 56, color: '#fff'}}>HOURS</span></div></div></div>
    <div style={{height: 26, borderRadius: 13, background: 'rgba(255,255,255,.14)', width: 800, margin: '16px auto 4px', overflow: 'hidden'}}><div style={{width: `${q * 100}%`, height: '100%', background: C.accent, borderRadius: 13}} /></div></Panel>);
};
const StripW: Wg<WK> = ({c}) => {
  const {t, s, o} = useW(c), u = 40 * eo((t - T_HAG - 0.9) / 1.4);
  return (<Panel y={c.y} s={s} o={o} label="AIRSTRIP AT HAGARU-RI"><div style={{...big(112), marginTop: 2}}>{Math.round(u)}% <span style={{fontSize: 52, color: '#fff'}}>READY</span></div><div style={{position: 'relative', width: 800, height: 74, borderRadius: 14, background: '#1B2233', border: '4px solid rgba(255,255,255,.35)', margin: '12px auto 4px', overflow: 'hidden', boxSizing: 'border-box'}}><div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: `${u}%`, background: '#8E9AB0'}} /><svg width={800} height={66} style={{position: 'absolute', left: 0, top: 0}}><path d="M20,33 L780,33" stroke="#fff" strokeWidth={7} strokeDasharray="44 30" strokeOpacity={0.9} /></svg></div></Panel>);
};
const Face: React.FC<{img: string; who: string; sz?: number}> = ({img, who, sz = 170}) => (<div style={{width: sz, height: sz, borderRadius: sz / 2, border: `7px solid ${C.accent}`, overflow: 'hidden', background: '#1B2740', display: 'flex', alignItems: 'center', justifyContent: 'center', boxSizing: 'border-box', flex: 'none'}}>{PORTRAITS[img] ? <Img src={staticFile(`portraits/${img}.jpg`)} style={{width: '100%', height: '100%', objectFit: 'cover', filter: 'grayscale(1)'}} /> : <span style={big(sz * 0.45, '#fff')}>{who}</span>}</div>);
const Quote: Wg<WK> = ({c}) => {
  const {t, f, fps, s, o} = useW(c), a = pop(f, fps, tw('a retreat') - 0.1), x = cl((t - tw('a retreat', 0, 'e') + 0.1) / 0.3), b = pop(f, fps, tw('an attack') - 0.05), d = pop(f, fps, tw('in a new') - 0.05);
  return (<Panel y={c.y} s={s} o={o} label="GENERAL OLIVER P. SMITH"><div style={{display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 40, marginTop: 12, width: 820}}><Face img="smith" who="S" sz={190} />
    <div style={{width: 580, textAlign: 'left', height: 250}}><div style={{position: 'relative', display: 'inline-block', opacity: cl(a) * (1 - 0.45 * x), transform: `scale(${0.8 + 0.2 * a})`, transformOrigin: '0 50%', ...big(68, '#fff')}}>A RETREAT<div style={{position: 'absolute', left: -8, top: 34, height: 12, width: `calc(${x * 100}% + ${16 * x}px)`, background: '#FF5A4D', borderRadius: 6}} /></div>
      <div style={{...big(76), marginTop: 18, opacity: cl(b), transform: `translateX(${(1 - b) * 60}px)`}}>AN ATTACK</div><div style={{...big(48), marginTop: 6, opacity: cl(d), transform: `translateX(${(1 - d) * 60}px)`}}>IN A NEW DIRECTION</div></div></div></Panel>);
};
const Evac: Wg<WK> = ({c}) => {
  const {t, f, fps, s, o} = useW(c), b = pop(f, fps, T_98 + 0.1);
  const col = (n: number, t0: number, d: number, l: string, cc: string, k: number) => <div style={{width: 400, textAlign: 'center', opacity: cl(k)}}><div style={big(88, cc)}>{num(Math.round(n * eo((t - t0) / d) / 500) * 500)}</div><div style={{...big(38, '#fff'), marginTop: 2}}>{l}</div></div>;
  return (<Panel y={c.y} s={s} o={o} label="CARRIED AWAY BY SEA"><div style={{display: 'flex', justifyContent: 'center', marginTop: 8}}>{col(105000, T_105 - 0.3, 1.5, 'SOLDIERS', '#8FBCFF', 1)}{col(98000, T_98 + 0.2, 1.1, 'REFUGEES', C.accent, b)}</div></Panel>);
};
const Losses: Wg<WK> = ({c}) => {
  const {t, f, fps, s, o} = useW(c), u = cl((t - T_HALFC - 0.05) / 1.5), n = Math.round(59 * u), cold = new Set(ORD.slice(0, n)), b = pop(f, fps, T_HALFC - 0.05), up = eo((t - T_50 + 0.3) / 1.1);
  return (<Panel y={c.y} s={s} o={o} label="CHINESE 9TH ARMY GROUP LOST"><div style={big(124, '#FF6A5A')}>≈{num(Math.round(50 * up) * 1000)}</div><svg width={790} height={188} style={{display: 'block', margin: '8px auto 0'}}><path d={men(i => !cold.has(i) && i / 100 < up + 0.001)} fill="#FF6A5A" /><path d={men(i => cold.has(i))} fill="#9CCBFF" /></svg><div style={{...big(42, '#9CCBFF'), marginTop: 8, opacity: cl(b)}}>MORE THAN HALF: COLD AND HUNGER</div></Panel>);
};
const WGT: Record<WK, Wg<WK>> = {odds: Odds, xmas: Xmas, climb: Climb, plan: Plan, divs: Divs, cold: Cold, faith: Faith, fox: Fox, hours: Hours, strip: StripW, quote: Quote, evac: Evac, losses: Losses};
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

// полоса внизу: сколько миль осталось до моря
const ST: [number, string][] = [[78, ''], [64, ''], [53, ''], [0, 'SEA']];
export const Bars: React.FC = () => {
  const {t} = useT(), from = T_W, to = T_EVE - 0.05;
  if (t < from - 0.3 || t > to) return null;
  const o = Math.min(1, (t - from + 0.3) / 0.4, (to - t) / 0.4), m = milesLeft(t), u = 1 - m / 78;
  return (<div style={{position: 'absolute', top: 1488, left: 90, width: 800, opacity: o}}><div style={{display: 'flex', alignItems: 'center', gap: 22, background: 'rgba(8,12,22,.9)', borderRadius: 18, padding: '10px 24px', boxShadow: '0 10px 40px rgba(0,0,0,.5)'}}>
    <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 30, color: '#fff', whiteSpace: 'nowrap', width: 352}}>TO THE SEA <span style={{color: C.accent}}>{Math.round(m)}</span> MILES</div>
    <svg width={360} height={44}><path d="M8,22 L352,22" stroke="rgba(255,255,255,.2)" strokeWidth={12} strokeLinecap="round" /><path d={`M8,22 L${8 + 344 * u},22`} stroke={C.accent} strokeWidth={12} strokeLinecap="round" />{ST.map(([q], i) => <circle key={i} cx={8 + 344 * (1 - q / 78)} cy={22} r={8} fill={u >= 1 - q / 78 - 0.002 ? C.accent : '#5A6478'} stroke="#0B1220" strokeWidth={3} />)}<circle cx={8 + 344 * u} cy={22} r={13} fill="#fff" stroke="#0B1220" strokeWidth={4} /></svg>
  </div></div>);
};

// финал без вопроса
export const Finale: React.FC = () => {
  const {t, f, fps} = useT();
  if (t < FIN_T) return null;
  const a = pop(f, fps, FIN_T), b = pop(f, fps, FIN2_T), c = pop(f, fps, FIN3_T), d = pop(f, fps, FIN3_T + 1.3);
  const row = (k: number): React.CSSProperties => ({transform: `scale(${0.8 + 0.2 * k})`, opacity: Math.min(1, k), whiteSpace: 'nowrap'});
  return (<div style={{position: 'absolute', top: 290, left: 40, right: 40, textAlign: 'center', fontFamily: FONT, fontWeight: 900, textShadow: '0 6px 30px #000, 0 0 4px #000'}}>
    <div style={{...row(a), fontSize: 46, color: '#fff', lineHeight: 1.1}}>CHINA WON THE RESERVOIR</div>
    <div style={{...row(b), fontSize: 60, color: '#fff', lineHeight: 1.1, marginTop: 26}}>THE MARINE DIVISION</div>
    <div style={{...row(c), fontSize: 128, color: C.accent, lineHeight: 1.0, marginTop: 4}}>WALKED OUT</div>
    <div style={{display: 'inline-block', marginTop: 24, background: C.un, borderRadius: 60, padding: '10px 44px', fontSize: 38, color: '#fff', boxShadow: '0 10px 40px rgba(0,0,0,.6)', textShadow: 'none', ...row(d)}}>CHOSIN RESERVOIR · 1950</div>
  </div>);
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
  if (!p || !PHOTOS[p.img]) return null;   // нет снимка — нет таблички (камера при этом не меняется)
  const sp = spring({frame: f - p.from * fps, fps, config: {damping: 14, stiffness: 140, mass: 0.8}});
  const out = Math.min(1, (p.to - t) / 0.25);
  const k = (t - p.from) / (p.to - p.from);
  const zoom = 1.04 + 0.08 * k;
  return (
    <div style={{position: 'absolute', top: 440, left: 0, right: 150, display: 'flex', justifyContent: 'center', opacity: Math.min(1, sp * 3) * out, transform: `translateY(${(1 - sp) * 50}px) rotate(${p.rot}deg) scale(${0.85 * (0.88 + 0.12 * Math.min(1, sp))})`, transformOrigin: '50% 0%'}}>
      <div style={{background: '#EDEBE4', padding: '14px 14px 0', borderRadius: 6, boxShadow: '0 24px 70px rgba(0,0,0,.65)', width: 800}}>
        <div style={{width: 772, height: 480, overflow: 'hidden', background: '#000'}}>
          {PHOTOS[p.img] ? (p.fit === 'contain' ? <div style={{position: 'relative', width: '100%', height: '100%', overflow: 'hidden'}}><Img src={staticFile(`photos/${p.img}.jpg`)} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', filter: 'blur(28px) brightness(.55)', transform: 'scale(1.3)'}} /><Img src={staticFile(`photos/${p.img}.jpg`)} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'contain', transform: `scale(${zoom})`}} /></div> : <Img src={staticFile(`photos/${p.img}.jpg`)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: p.pos || '50% 40%', transform: `scale(${zoom})`}} />) : <div style={{width: '100%', height: '100%', background: 'linear-gradient(135deg,#3a3f4a,#1b1f27)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 44, color: 'rgba(255,255,255,.35)', textAlign: 'center', padding: 40}}>PHOTO GOES HERE</div>}
        </div>
        <div style={{padding: '12px 4px 14px', fontFamily: FONT, fontWeight: 800, fontSize: 26, color: '#1B2233', letterSpacing: 0.5}}>{p.cap}</div>
      </div>
    </div>
  );
};


