import React from 'react';
import {spring, useCurrentFrame, useVideoConfig, staticFile, Img} from 'remotion';
import {C, FONT, PORTRAITS, PHOTOS, W, H} from './theme';
import {dateAt, dayAt, START, CALLS, Call, PLATES, FIN_T, FIN2_T, FIN3_T, SNOW_TL, tw, leftAt, T3, T_HIT, T_SHUT, T43, T_MAR, T_WND, T_HOLD, T_CUT, T_OUT, T_LINK, T_WHO} from './data';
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
// хук: 115 фигурок по 100 бойцов — остаётся 9
const MAN = (x: number, y: number) => `M${x + 9},${y}a6,6 0 1,0 0.01,0ZM${x},${y + 34}L${x},${y + 20}Q${x},${y + 13} ${x + 9},${y + 13}Q${x + 18},${y + 13} ${x + 18},${y + 20}L${x + 18},${y + 34}Z`;
const MEN = Array.from({length: 115}, (_, i) => ({x: (i % 23) * 32 + 8, y: Math.floor(i / 23) * 43 + 2, k: rnd(i, 51)}));
const ORD = MEN.map((m, i) => ({i, k: m.k})).sort((a, b) => a.k - b.k).map(q => q.i), LEFT = new Set(ORD.slice(106));
const Drop: Wg<WK> = ({c}) => {
  const {t, s, o} = useW(c);
  const t0 = tw('к своим') - 0.1, t1 = tw('девять') + 0.02, up = cl((t - c.from) / 0.55), u = cl((t - t0) / (t1 - t0)), e = 1 - Math.pow(1 - u, 2), gone = Math.round(106 * e), after = t >= t0;
  const v = after ? Math.round(11500 - (11500 - 889) * e) : Math.round(11500 * (1 - Math.pow(1 - up, 3)));
  const lost = new Set(ORD.slice(0, gone));
  const D = (f: (i: number) => boolean) => MEN.filter((_, i) => f(i)).map(m => MAN(m.x, m.y)).join('');
  return (<Panel y={c.y} s={0.6 + 0.4 * s} o={o} label={after ? 'К СВОИМ ПРОРВАЛИСЬ' : 'БОЙЦОВ В КОТЛЕ'}>
    <div style={big(136)}>{ru(v)}</div>
    <svg width={740} height={218} style={{display: 'block', margin: '8px auto 0'}}><path d={D(i => lost.has(i))} fill="#5A6478" fillOpacity={0.38} /><path d={D(i => !lost.has(i) && !(u >= 1 && LEFT.has(i)))} fill="#FFFFFF" />{u >= 1 && <path d={D(i => LEFT.has(i))} fill={C.accent} />}</svg>
  </Panel>);
};
type WK = 'live' | 'drop' | 'duo' | 'clock' | 'days' | 'radio' | 'signal' | 'versus' | 'leaflet';
const Live: Wg<WK> = ({c}) => { const {t, s, o} = useW(c); return <Panel y={c.y} s={s} o={o} label="ДО ВЯЗЬМЫ"><div style={big(130)}>{Math.round(leftAt(t))} КМ</div></Panel>; };
// приказ: Жуков → Ефремов
const Face: React.FC<{img: string; who: string; name: string; role: string; k: number}> = ({img, who, name, role, k}) => (<div style={{width: 270, textAlign: 'center', opacity: cl(k), transform: `scale(${0.7 + 0.3 * k})`}}>
  <div style={{width: 176, height: 176, margin: '0 auto', borderRadius: 88, border: `7px solid ${C.accent}`, overflow: 'hidden', background: '#1B2740', display: 'flex', alignItems: 'center', justifyContent: 'center', boxSizing: 'border-box'}}>{PORTRAITS[img] ? <Img src={staticFile(`portraits/${img}.jpg`)} style={{width: '100%', height: '100%', objectFit: 'cover', filter: 'grayscale(1)'}} /> : <span style={big(76, '#fff')}>{who}</span>}</div>
  <div style={{...big(36, '#fff'), marginTop: 10}}>{name}</div><div style={{fontFamily: FONT, fontWeight: 800, fontSize: 22, color: C.accent, marginTop: 2, whiteSpace: 'nowrap'}}>{role}</div></div>);
const Duo: Wg<WK> = ({c}) => {
  const {t, f, fps, s, o} = useW(c), a = pop(f, fps, c.from + 0.3), b = pop(f, fps, tw('генералу Ефремову') - 0.05), g = cl((t - tw('приказывает')) / 0.7), v = pop(f, fps, tw('идти через') + 0.1);
  return (<Panel y={c.y} s={s} o={o} label="ПРИКАЗ 17 ЯНВАРЯ">
    <div style={{display: 'flex', alignItems: 'center', justifyContent: 'center', marginTop: 12, height: 264}}><Face img="zhukov" who="Ж" name="ЖУКОВ" role="ЗАПАДНЫЙ ФРОНТ" k={a} />
      <svg width={170} height={110}><path d={`M10,55 L${10 + 118 * g},55`} stroke={C.accent} strokeWidth={14} strokeLinecap="round" strokeOpacity={g > 0 ? 1 : 0} />{g > 0.1 && <path d={`M${10 + 118 * g},26 L${54 + 104 * g},55 L${10 + 118 * g},84 Z`} fill={C.accent} />}</svg>
      <Face img="efremov" who="Е" name="ЕФРЕМОВ" role="33-Я АРМИЯ" k={b} /></div>
    <div style={{...big(46), opacity: cl(v), transform: `scale(${0.8 + 0.2 * v})`, marginTop: 4}}>ЧЕРЕЗ БРЕШЬ — НА ВЯЗЬМУ</div>
  </Panel>);
};
// часы: с 02:00 до 11:00 3 февраля
const Clock: Wg<WK> = ({c}) => {
  const {t, s, o} = useW(c), h = 2 + 9 * (() => { const u = cl((t - T_HIT) / (T_SHUT - T_HIT)); return u * u * (3 - 2 * u); })(), hh = Math.floor(h + 1e-6), mm = Math.floor((h - hh) * 60 / 5 + 1e-6) * 5, am = (h % 1) * 360, ah = h / 12 * 360, done = t >= T_SHUT;
  const hand = (deg: number, L: number, w: number, col: string) => <path d={`M100,100 L${100 + Math.sin(deg * Math.PI / 180) * L},${100 - Math.cos(deg * Math.PI / 180) * L}`} stroke={col} strokeWidth={w} strokeLinecap="round" />;
  const pt = (q: number) => `${100 + Math.sin(q / 12 * 6.283) * 78},${100 - Math.cos(q / 12 * 6.283) * 78}`;
  return (<Panel y={c.y} s={s} o={o} label="3 ФЕВРАЛЯ 1942">
    <div style={{display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 40, marginTop: 8}}>
      <svg width={236} height={236} viewBox="0 0 200 200"><circle cx={100} cy={100} r={94} fill="#10151F" stroke="#E9EEF5" strokeWidth={6} />{h > 2.05 && <path d={`M100,100 L${pt(2)} A78,78 0 ${h - 2 > 6 ? 1 : 0},1 ${pt(h)} Z`} fill="#FF5A4D" fillOpacity={0.4} />}{Array.from({length: 12}, (_, i) => <path key={i} d={`M${100 + Math.sin(i / 12 * 6.283) * 86},${100 - Math.cos(i / 12 * 6.283) * 86} L${100 + Math.sin(i / 12 * 6.283) * (i % 3 ? 78 : 72)},${100 - Math.cos(i / 12 * 6.283) * (i % 3 ? 78 : 72)}`} stroke="#E9EEF5" strokeWidth={i % 3 ? 3 : 5} />)}{hand(ah, 46, 9, '#FFFFFF')}{hand(am, 68, 6, C.accent)}<circle cx={100} cy={100} r={7} fill={C.accent} /></svg>
      <div style={{textAlign: 'left', width: 430}}><div style={big(120, done ? '#FF5A4D' : C.accent)}>{`${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`}</div><div style={{...big(31, '#fff'), marginTop: 8}}>{done ? 'КОРИДОР ЗАКРЫТ' : t >= T_HIT ? 'УДАР С ДВУХ СТОРОН' : 'НОЧЬ'}</div></div>
    </div>
  </Panel>);
};
// два месяца встречного удара: 28 + 31 день
const Days: Wg<WK> = ({c}) => {
  const {t, s, o} = useW(c), tF = T43 + 0.5, tM = tw('весь март'), e = tw('весь март', 0, 'e') + 0.1, n = t < tM ? 28 * cl((t - tF) / (tM - tF)) : 28 + 31 * cl((t - tM) / (e - tM));
  const cell = (i: number, cols: number) => { const on = i < n; return <div key={i} style={{width: 34, height: 34, borderRadius: 6, background: on ? C.sovHot : 'rgba(255,255,255,.10)', border: `2px solid ${on ? '#FFB3A8' : 'rgba(255,255,255,.16)'}`, boxSizing: 'border-box'}} />; };
  const mon = (l: string, a: number, k: number) => <div><div style={{...big(40, n > a ? C.accent : 'rgba(255,255,255,.5)'), marginBottom: 12}}>{l}</div><div style={{display: 'grid', gridTemplateColumns: 'repeat(7, 34px)', gap: 7}}>{Array.from({length: k}, (_, i) => cell(a + i, 7))}</div></div>;
  return (<Panel y={c.y} s={s} o={o} label="43-Я АРМИЯ БЬЁТ НАВСТРЕЧУ"><div style={{display: 'flex', justifyContent: 'center', gap: 60, marginTop: 14, height: 262}}>{mon('ФЕВРАЛЬ', 0, 28)}{mon('МАРТ', 28, 31)}</div></Panel>);
};
// радиограмма: слова печатаются вместе с голосом
const RADIO: [string, number][] = [['СПЕШИТЕ', 0], ['ДАТЬ', 0], ['БОЕПРИПАСЫ.', 0], ['НЕТ', 1], ['У НАС', 1], ['БОЕПРИПАСОВ', 1]];
const RT_ = [tw('Спешите дать'), tw('дать боеприпасы'), tw('боеприпасы'), tw('Нет у'), tw('у нас'), tw('боеприпасов')];
const Radio: Wg<WK> = ({c}) => {
  const {t, s, o} = useW(c), line = (l: number) => RADIO.map((r, i) => ({...r, i})).filter(r => r[1] === l && t >= RT_[r.i] - 0.05).map(r => r[0]).join(' '), row = t < RT_[1] + 0.2 ? 0 : t < RT_[3] - 0.05 ? 1 : 2, cur = (l: number) => l === row && t < RT_[5] + 0.3 && Math.floor(t * 2.4) % 2 === 0 ? ' ▌' : '';
  return (<div style={{position: 'absolute', top: c.y, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: o}}><div style={{width: 820, transform: `scale(${0.7 + 0.3 * s}) rotate(-1deg)`, background: '#E9E0C4', borderRadius: 8, padding: '22px 34px 26px', boxShadow: '0 18px 60px rgba(0,0,0,.65)', color: '#1B2233'}}>
    <div style={{display: 'flex', justifyContent: 'space-between', borderBottom: '4px solid #1B2233', paddingBottom: 10, fontFamily: FONT, fontWeight: 900, fontSize: 32}}><span>РАДИОГРАММА</span><span style={{color: '#A8342D'}}>МАРТ 1942</span></div>
    <div style={{fontFamily: FONT, fontWeight: 800, fontSize: 28, marginTop: 12}}>ЕФРЕМОВ → ЖУКОВУ</div>
    <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 48, lineHeight: 1.25, marginTop: 12, height: 192, whiteSpace: 'nowrap'}}><div style={{height: 60}}>{line(0).replace(' БОЕПРИПАСЫ.', '')}{cur(0)}</div><div style={{height: 60}}>{t >= RT_[2] - 0.05 ? 'БОЕПРИПАСЫ.' : ''}{cur(1)}</div><div style={{height: 60, color: '#A8342D', fontSize: 46}}>{line(1)}{cur(2)}</div></div>
  </div></div>);
};
// связь: живой сигнал сменяется ровной линией
const Signal: Wg<WK> = ({c}) => {
  const {t, s, o} = useW(c), cutX = cl((t - T_CUT) / 0.5), live = 1 - cutX, off = t >= T_CUT + 0.1;
  const d = 'M' + Array.from({length: 151}, (_, i) => { const x = i / 150 * 660, env = 0.35 + 0.65 * Math.abs(Math.sin(i * 0.21 + t * 3)); return `${x.toFixed(1)},${(70 + Math.sin(i * 0.9 + t * 26) * 52 * env * live + (Math.sin(i * 7.3 + t * 90) * 5) * live).toFixed(1)}`; }).join('L');
  return (<Panel y={c.y} s={s} o={o} label="СВЯЗЬ С 33-Й АРМИЕЙ"><svg width={660} height={140} style={{display: 'block', margin: '8px auto'}}><path d={d} fill="none" stroke={off ? '#FF5A4D' : '#8BE08B'} strokeWidth={6} strokeLinejoin="round" /></svg><div style={big(66, off ? '#FF5A4D' : '#8BE08B')}>{off ? 'СВЯЗИ НЕТ' : 'НА СВЯЗИ'}</div></Panel>);
};
// спор: две версии, без вердикта
const Versus: Wg<WK> = ({c}) => {
  const {t, f, fps, o} = useW(c), a = pop(f, fps, c.from), b = pop(f, fps, c.from + 0.45), q = pop(f, fps, c.from + 0.9);
  const box = (k: number, x: number, l1: string, l2: string, col: string) => <div style={{width: 392, height: 190, transform: `translateX(${(1 - k) * x}px)`, opacity: cl(k), background: 'rgba(8,12,22,.94)', border: `5px solid ${col}`, borderRadius: 22, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', boxSizing: 'border-box'}}><div style={big(38, col)}>{l1}</div><div style={{...big(35, '#fff'), marginTop: 10}}>{l2}</div></div>;
  return (<div style={{position: 'absolute', top: c.y, left: 0, right: 0, opacity: o}}><div style={{...big(56, '#fff'), textAlign: 'center', textShadow: '0 4px 20px #000', marginBottom: 20}}>КТО ВИНОВАТ?</div><div style={{display: 'flex', justifyContent: 'center', gap: 110, position: 'relative'}}>{box(a, -160, 'ОШИБКА', 'КОМАНДАРМА?', '#FF6A5A')}{box(b, 160, 'ОШИБКА', 'ШТАБА ФРОНТА?', '#FF6A5A')}<div style={{position: 'absolute', left: '50%', top: 95, width: 90, height: 90, marginLeft: -45, marginTop: -45, borderRadius: 45, background: C.accent, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${q})`, ...big(32, '#1B1400')}}>ИЛИ</div></div></div>);
};
// листовка: две мысли из неё — вслед за голосом; перед словами «Армия не сдаётся» бумага рвётся
const TEAR = '0% 0%, 100% 0%, 100% 50%, 92% 46%, 83% 52%, 74% 47%, 64% 53%, 55% 48%, 46% 54%, 36% 48%, 27% 53%, 17% 47%, 8% 52%, 0% 48%', TEAR2 = '0% 48%, 8% 52%, 17% 47%, 27% 53%, 36% 48%, 46% 54%, 55% 48%, 64% 53%, 74% 47%, 83% 52%, 92% 46%, 100% 50%, 100% 100%, 0% 100%';
const Leaflet: Wg<WK> = ({c}) => {
  const {t, f, fps, s} = useW(c), a = pop(f, fps, tw('хвалят') - 0.05), b = pop(f, fps, tw('предлагают') - 0.05), t0 = tw('сдаться', 0, 'e') + 0.02, q = cl((t - t0) / 0.55), e = q * q;
  const page = (<div style={{width: 800, height: 344, boxSizing: 'border-box', background: '#E9E0C4', padding: '22px 34px', color: '#1B2233', fontFamily: FONT}}>
    <div style={{display: 'flex', justifyContent: 'space-between', borderBottom: '4px solid #1B2233', paddingBottom: 10, fontWeight: 900, fontSize: 34, whiteSpace: 'nowrap'}}><span>НЕМЕЦКАЯ ЛИСТОВКА</span><span style={{color: '#A8342D'}}>2 АПРЕЛЯ</span></div>
    <div style={{fontWeight: 800, fontSize: 26, marginTop: 12, color: '#5A4A2A'}}>О ЧЁМ В НЕЙ ГОВОРИЛОСЬ:</div>
    <div style={{fontWeight: 900, fontSize: 46, marginTop: 18, whiteSpace: 'nowrap', opacity: cl(a), transform: `translateX(${(1 - a) * -40}px)`}}>ХВАЛЯТ ХРАБРОСТЬ АРМИИ</div>
    <div style={{fontWeight: 900, fontSize: 56, marginTop: 36, whiteSpace: 'nowrap', color: '#A8342D', opacity: cl(b), transform: `translateX(${(1 - b) * -40}px)`}}>ПРЕДЛАГАЮТ СДАТЬСЯ</div>
  </div>);
  const half = (cp: string, dir: number) => <div style={{position: 'absolute', left: 0, top: 0, clipPath: `polygon(${cp})`, transform: `translate(${dir * 130 * e}px, ${(dir < 0 ? -40 : 170) * e}px) rotate(${dir * 13 * e}deg)`, opacity: 1 - cl((q - 0.55) / 0.45)}}>{page}</div>;
  return (<div style={{position: 'absolute', top: c.y, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}><div style={{position: 'relative', width: 800, height: 344, transform: `scale(${0.6 + 0.4 * s}) rotate(${1.2 - 4 * (1 - s)}deg)`, opacity: cl(s), filter: 'drop-shadow(0 18px 30px rgba(0,0,0,.6))'}}>{q > 0 ? <>{half(TEAR, -1)}{half(TEAR2, 1)}</> : page}</div></div>);
};
const WGT: Record<WK, Wg<WK>> = {leaflet: Leaflet, live: Live, drop: Drop, duo: Duo, clock: Clock, days: Days, radio: Radio, signal: Signal, versus: Versus};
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

// полоса внизу: дни в кольце, патроны на исходе
export const Bars: React.FC = () => {
  const {t} = useT();
  const from = T_HOLD, to = T_OUT - 0.1;
  if (t < from - 0.3 || t > to) return null;
  const o = Math.min(1, (t - from + 0.3) / 0.4, (to - t) / 0.4), n = Math.max(1, dayAt(t) - START), u = cl(n / 70), v = Math.max(0.04, 1 - 0.96 * Math.pow(u, 0.8)), hot = v < 0.35;
  return (<div style={{position: 'absolute', top: 1502, left: 90, width: 790, opacity: o}}>
    <div style={{display: 'flex', alignItems: 'center', gap: 18, background: 'rgba(8,12,22,.9)', borderRadius: 18, padding: '12px 22px', boxShadow: '0 10px 40px rgba(0,0,0,.5)'}}>
      <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 30, color: '#fff', whiteSpace: 'nowrap', width: 330}}>В КОЛЬЦЕ <span style={{color: C.accent}}>{n}</span> ДН.</div>
      <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 24, color: hot ? '#FF5A4D' : 'rgba(255,255,255,.75)', whiteSpace: 'nowrap'}}>ПАТРОНЫ</div>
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
      <div style={{...row(a), fontSize: 104, color: C.accent, lineHeight: 1.0}}>33-Я АРМИЯ</div>
      <div style={{...row(a), fontSize: 54, color: '#fff', lineHeight: 1.1, marginTop: 6}}>ГЕНЕРАЛА ЕФРЕМОВА</div>
      <div style={{...row(b), fontSize: 54, color: '#fff', lineHeight: 1.1, marginTop: 26}}>ДО ВЯЗЬМЫ НЕ ХВАТИЛО</div>
      <div style={{...row(c), fontSize: 104, color: C.accent, lineHeight: 1.0, marginTop: 4}}>10 КИЛОМЕТРОВ</div>
      <div style={{display: 'inline-block', marginTop: 22, background: C.sov, borderRadius: 60, padding: '10px 44px', fontSize: 40, color: '#fff', boxShadow: '0 10px 40px rgba(0,0,0,.6)', textShadow: 'none', ...row(d)}}>1942</div>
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


