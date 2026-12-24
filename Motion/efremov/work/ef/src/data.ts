import {C} from './theme';
import words from './audio-words.json';
import {project, CITY, MAP_W, LL, RAILS, POCKET, POCKET3, AR_BACK, AR_PLAN, ROAD33, SUPPLY, HIGHWAY, AR_JAW, JAW_T, AR_43, AR_SQ, AR_OUT, AIR, AIR_IN, AIR_OUT, HORSE, KM_PER_UNIT} from './geo';

// ── привязка ко времени слов диктора: tw('слово слово', n) — начало n-го вхождения фразы; tw(..., 'e') — конец ──
type Wd = {w: string; s: number; e: number};
const WORDS = words as Wd[];
const norm = (s: string) => s.toLowerCase().replace(/ё/g, 'е').replace(/[^а-яa-z0-9]/g, '');
const NW = WORDS.map(w => norm(w.w));
export function tw(phrase: string, nth = 0, edge: 's' | 'e' = 's'): number {
  const toks = phrase.split(/\s+/).map(norm).filter(Boolean);
  let seen = 0;
  for (let i = 0; i + toks.length <= NW.length; i++) {
    if (toks.every((t, k) => NW[i + k] === t)) {
      if (seen === nth) return edge === 's' ? WORDS[i].s : WORDS[i + toks.length - 1].e;
      seen++;
    }
  }
  throw new Error('нет фразы в озвучке: ' + phrase + ' #' + nth);
}
export const LAST_E = WORDS[WORDS.length - 1].e;
const END = LAST_E + 6;

export type Cam = {t: number; at: [number, number]; z: number};
const BASE_S = 1080 / MAP_W;
// ── опорные моменты ──
export const T_Q = tw('Как тридцать'), T_JAN = tw('Январь сорок'), T_VZ = tw('но Вязьма'), T_SUP = tw('а через неё'), T_GAP = tw('И вдруг'), T_40 = tw('сорок километров'), T17 = tw('Семнадцатого января'), T_ARM = tw('Армия наступает'), T_100 = tw('Впереди больше'), T_REAR = tw('Тылы отстают'), T_FEB = tw('И всё же');
export const T_ROAD = tw('Но весь прорыв'), T_COR = tw('Коридор шириной'), T3 = tw('Третьего февраля'), T_HIT = tw('немцы бьют'), T11 = tw('К одиннадцати'), T_SHUT = tw('они соединяются', 0, 'e') - 0.2, T_DOOR = tw('Дверь захлопнулась'), T_BEL = tw('Рядом в'), T_NOT = tw('но открыть'), T43 = tw('Сорок третья'), T_RING = tw('Кольцо не');
export const T_HOLD = tw('Окружённые держатся'), T_AIR = tw('Грузы везут'), T_MAR = tw('В марте'), T_RAD = tw('Спешите дать'), T_WND = tw('Раненых уже'), T_2AP = tw('Второго апреля'), T_LEAF = tw('немцы в листовке'), T_NO = tw('Армия не'), T9 = tw('Девятого апреля'), T_SEND = tw('Ефремов отправляет'), T_STAY = tw('а сам остаётся'), T12 = tw('Двенадцатого апреля'), T_UGRA = tw('Угра разлилась'), T_LINK = tw('На следующий вечер'), T_CUT = tw('обрывается'), T_OUT = tw('К своим пробиваются'), T19 = tw('Девятнадцатого апреля'), T_BUR = tw('Немцы хоронят'), T_WHO = tw('Кто виноват'), T_LIE = tw('А генерал лежит');
export const FIN_T = tw('в том самом') - 0.05, FIN2_T = tw('до которого его'), FIN3_T = tw('десяти километров');
// ── камера (центр кадра — y 1000: сверху место под виджеты) ──
const c_ = (t: number, at: LL, z: number): Cam => ({t, at, z});
const CAM_RAW: Cam[] = [
  c_(0, [34.84, 55.035], 11.2), c_(5.9, [34.90, 55.02], 12.2), c_(T_Q + 1.5, [34.72, 55.06], 6.7), c_(tw('одна', 0, 'e'), [34.72, 55.05], 7.2),
  c_(T_JAN + 2.1, [36.5, 55.6], 4.2), c_(tw('от Москвы') + 0.1, [36.4, 55.55], 4.3), c_(T_VZ + 1.1, [34.85, 55.22], 4.5), c_(T_GAP - 0.2, [34.8, 55.2], 4.8), c_(tw('открывается') + 0.2, [35.72, 55.12], 6.6), c_(T_40 + 0.4, [35.72, 55.115], 8.2), c_(T17 - 0.1, [35.70, 55.115], 8.5),
  c_(tw('Жуков приказывает') + 0.2, [35.28, 55.2], 5.3), c_(tw('на Вязьму', 0, 'e') - 0.2, [35.25, 55.2], 5.4), c_(T_ARM + 1.5, [35.82, 55.1], 8.6), c_(T_100 - 0.3, [35.75, 55.09], 8.8), c_(T_100 + 1.4, [35.2, 55.1], 5.2), c_(T_REAR - 0.1, [35.2, 55.08], 5.4), c_(T_REAR + 1.4, [35.45, 55.04], 7.4), c_(T_FEB - 0.2, [35.2, 55.03], 7.4),
  c_(tw('три дивизии') - 0.1, [34.62, 55.1], 7.6), c_(tw('в десяти') + 0.1, [34.42, 55.155], 13.2), c_(tw('от города', 0, 'e'), [34.42, 55.155], 13.6), c_(T_ROAD + 1.9, [34.95, 55.03], 7.2), c_(T_COR - 0.1, [35.0, 55.02], 7.6), c_(tw('четыре-пять') + 0.1, [35.12, 54.985], 16.5), c_(T3, [35.12, 54.985], 17.5), c_(T_HIT - 0.1, [35.13, 54.985], 14.0), c_(T_SHUT, [35.115, 54.98], 16.5), c_(T_DOOR - 0.1, [35.10, 54.98], 16.5),
  c_(tw('захлопнулась', 0, 'e'), [34.78, 55.02], 7.6), c_(T_BEL + 1.6, [34.42, 54.96], 6.6), c_(T_NOT - 0.1, [34.42, 54.95], 6.8), c_(tw('не могут', 0, 'e'), [34.6, 54.98], 7.0), c_(T43 + 1.7, [35.12, 54.98], 9.8), c_(tw('весь март', 0, 'e'), [35.08, 54.98], 9.6), c_(tw('не размыкается', 0, 'e'), [34.78, 55.02], 8.8),
  c_(tw('месяца', 0, 'e'), [34.76, 55.02], 9.6), c_(T_AIR + 1.0, [34.98, 55.06], 7.6), c_(tw('этого мало', 0, 'e'), [34.92, 55.05], 8.2), c_(T_MAR + 1.6, [34.75, 55.025], 10.6), c_(T_WND - 0.2, [34.75, 55.02], 11.6), c_(tw('три тысячи', 0, 'e'), [34.75, 55.02], 12.2), c_(T_LEAF + 0.4, [34.78, 55.02], 9.2), c_(T_NO - 0.1, [34.78, 55.01], 9.8), c_(T_NO + 1.0, [34.78, 55.0], 11.2),
  c_(tw('присылают'), [34.98, 55.05], 9.0), c_(T_SEND - 0.1, [34.90, 55.03], 9.8), c_(tw('раненых', 1, 'e'), [35.0, 55.05], 9.4), c_(tw('солдатами', 0, 'e'), [34.80, 55.0], 13.0), c_(tw('прорываться', 0, 'e'), [34.96, 54.95], 10.8), c_(T_UGRA + 0.9, [34.96, 54.945], 12.6), c_(T_LINK - 0.1, [34.96, 54.94], 13.0), c_(T_CUT + 0.2, [34.86, 54.97], 13.0),
  c_(T_OUT + 1.2, [34.97, 54.925], 11.6), c_(tw('группы', 0, 'e'), [34.98, 54.92], 11.8), c_(tw('раненый Ефремов'), [34.86, 54.89], 14.5), c_(tw('плен', 0, 'e'), [34.85, 54.875], 17.0), c_(T_BUR + 1.8, [34.85, 54.87], 14.0), c_(T_WHO - 0.2, [34.85, 54.87], 14.0), c_(T_WHO + 2.4, [34.62, 55.05], 7.6), c_(T_LIE + 1.6, [34.36, 55.18], 9.0), c_(FIN2_T, [34.36, 55.172], 10.2), c_(END, [34.36, 55.172], 11.4),
];
const ZOOM_RATE = 1.35, PAN_RATE = 340, MIN_GAP = 0.15;
function retime(src: Cam[]): Cam[] {
  const out: Cam[] = src.map(c => ({...c}));
  for (let i = out.length - 1; i >= 1; i--) {
    const a = out[i - 1], b = out[i];
    const pa = project(a.at[0], a.at[1]), pb = project(b.at[0], b.at[1]);
    const dz = Math.abs(Math.log(b.z / a.z));
    const pan = Math.hypot(pb[0] - pa[0], pb[1] - pa[1]) * BASE_S * Math.min(a.z, b.z);
    const need = Math.max(dz / ZOOM_RATE, Math.min(pan, 900) / PAN_RATE);
    if (b.t - a.t < need) {
      a.t = Math.max(0, b.t - need);
      for (let j = i - 2; j >= 0; j--) { if (out[j].t > out[j + 1].t - MIN_GAP) out[j].t = Math.max(0, out[j + 1].t - MIN_GAP); else break; }
    }
  }
  return out;
}
export const CAM: Cam[] = retime(CAM_RAW);

// ── календарь: время ролика → дата; метка — день в кольце (3.02.1942 — первый) ──
const D = (y: number, m: number, d: number) => Date.UTC(y, m - 1, d) / 86400000;
export const START = D(1942, 2, 2);
const ANCH: [number, number][] = [
  [0, D(1942, 1, 8)], [T17 - 0.2, D(1942, 1, 16)], [T17 - 0.1, D(1942, 1, 17)], [T_100, D(1942, 1, 18)], [T_FEB + 0.6, D(1942, 2, 2)], [T3 - 0.1, D(1942, 2, 2)], [T3 - 0.05, D(1942, 2, 3)], [T_HOLD - 0.25, D(1942, 2, 3)],
  [T_HOLD - 0.2, D(1942, 2, 4)], [T_MAR - 0.1, D(1942, 3, 9)], [T_MAR + 0.1, D(1942, 3, 10)], [T_2AP - 0.05, D(1942, 3, 10)], [T_2AP, D(1942, 4, 2)], [T9 - 0.05, D(1942, 4, 2)], [T9, D(1942, 4, 9)], [T12 - 0.05, D(1942, 4, 9)], [T12, D(1942, 4, 12)], [T_LINK - 0.05, D(1942, 4, 12)], [T_LINK, D(1942, 4, 13)], [T19 - 0.05, D(1942, 4, 13)], [T19, D(1942, 4, 19)], [9999, D(1942, 4, 19)],
];
const MONTHS = ['ЯНВАРЯ', 'ФЕВРАЛЯ', 'МАРТА', 'АПРЕЛЯ', 'МАЯ', 'ИЮНЯ', 'ИЮЛЯ', 'АВГУСТА', 'СЕНТЯБРЯ', 'ОКТЯБРЯ', 'НОЯБРЯ', 'ДЕКАБРЯ'];
export function dayAt(t: number) {
  let v = ANCH[ANCH.length - 1][1];
  for (let i = 0; i < ANCH.length - 1; i++) { const [t0, d0] = ANCH[i], [t1, d1] = ANCH[i + 1]; if (t >= t0 && t < t1) { v = d0 + (d1 - d0) * (t - t0) / (t1 - t0); break; } }
  return Math.floor(v + 1e-6);
}
export function dateAt(t: number) {
  const day = dayAt(t), dt = new Date(day * 86400000), n = day - START;
  if (t < T_JAN - 0.2) return {text: 'АПРЕЛЬ', year: '1942', tag: 'ПОД ВЯЗЬМОЙ', day};
  if (t < T17 - 0.1) return {text: 'ЯНВАРЬ', year: '1942', tag: t < T_VZ ? 'ПОД МОСКВОЙ' : 'ВЯЗЬМА', day};
  if (t >= T_WHO - 0.1) return {text: 'НАШИ ДНИ', year: 'СПОР', tag: 'НЕ ОКОНЧЕН', day};
  if (t >= T43 - 0.1 && t < T_HOLD - 0.15) return {text: 'ФЕВРАЛЬ – МАРТ', year: '1942', tag: 'КОЛЬЦО', day};
  const tag = t < T_100 ? 'ПРИКАЗ' : n < 1 ? 'НА ВЯЗЬМУ' : t < T11 ? 'НОЧНОЙ УДАР' : `ДЕНЬ ${Math.max(1, n)}`;
  return {text: `${dt.getUTCDate()} ${MONTHS[dt.getUTCMonth()]}`, year: '1942', tag, day};
}

const ph = (t: number, f: number) => ({t, f});
export type TLs = {t: number; f: number}[];
export const lin = (tl: TLs, t: number) => { let i = 0; while (i < tl.length - 1 && tl[i + 1].t <= t) i++; const a = tl[i], b = tl[Math.min(i + 1, tl.length - 1)]; return b.t === a.t ? a.f : a.f + (b.f - a.f) * Math.min(1, Math.max(0, (t - a.t) / (b.t - a.t))); };
// ── фазы фронта, прорыва и котла (см. geo.ts) ──
export const FRONT_TL: TLs = [
  ph(0, 4), ph(T_JAN - 1.0, 4), ph(T_JAN + 0.5, 0), ph(tw('Немцев отбросили') - 0.1, 0), ph(tw('от Москвы', 0, 'e') + 0.3, 1), ph(tw('в обороне') - 0.1, 1), ph(tw('разрыв', 0, 'e'), 2),
  ph(T_REAR - 0.4, 2), ph(tw('три дивизии') + 0.2, 3), ph(T43 + 0.4, 3), ph(tw('весь март', 0, 'e'), 4), ph(9999, 4),
];
export const W33_TL: TLs = [
  ph(0, 4), ph(T_Q - 0.1, 4), ph(T_Q + 1.2, 3), ph(T_JAN - 0.7, 3), ph(T_JAN - 0.6, 0), ph(T_REAR - 0.4, 0), ph(tw('хлеба'), 1), ph(tw('второго', 1), 1), ph(tw('стоят'), 2),
  ph(tw('весь февраль'), 2), ph(tw('весь март', 0, 'e') + 1.0, 3), ph(T_2AP - 0.2, 3), ph(T_NO, 4), ph(T12, 4), ph(T_UGRA, 5), ph(T_CUT - 0.2, 5), ph(T_OUT + 2.0, 6), ph(9999, 6),
];
export const W33_ON: [number, number][] = [[-1, T_JAN - 0.65], [T_REAR - 0.4, T_OUT + 1.95]];
export const BEL_TL: TLs = [ph(0, 1), ph(T_JAN - 0.7, 1), ph(T_JAN - 0.6, 0), ph(T_BEL - 0.1, 0), ph(tw('дерутся') + 0.3, 1), ph(T_LIE - 0.8, 1), ph(T_LIE + 0.8, 0), ph(9999, 0)], BEL_ON: [number, number][] = [[-1, T_JAN - 0.65], [T_BEL - 0.1, T_LIE + 0.75]];
// коридор: k — пережатие, r — разрыв
export const NECK_K: TLs = [ph(0, 0), ph(T_HIT + 0.2, 0), ph(tw('с севера'), 0.45), ph(T11, 0.62), ph(T_SHUT, 1), ph(9999, 1)], NECK_R: TLs = [ph(0, 0), ph(T_SHUT, 0), ph(T_DOOR + 0.4, 1), ph(9999, 1)], NECK_ON: [number, number] = [tw('хлеба') - 0.6, T_DOOR + 0.4];
// ── поход на Вязьму: доля пути, сколько километров осталось ──
export const MARCH_TL: TLs = [ph(0, 0), ph(T_100 + 0.2, 0), ph(T_REAR, 0.22), ph(T_FEB - 0.2, 0.56), ph(tw('стоят') + 0.1, 1), ph(9999, 1)];
const RP = ROAD33.map(p => project(p[0], p[1])), RL = RP.slice(1).map((q, i) => Math.hypot(q[0] - RP[i][0], q[1] - RP[i][1])), RT = RL.reduce((a, c) => a + c, 0);
export const ROAD_KM = RT * KM_PER_UNIT(55);
export const marchAt = (t: number) => { const q = MARCH_TL; let i = 0; while (i < q.length - 1 && q[i + 1].t <= t) i++; const a = q[i], b = q[Math.min(i + 1, q.length - 1)], u = b.t === a.t ? 0 : Math.min(1, Math.max(0, (t - a.t) / (b.t - a.t))); return a.f + (b.f - a.f) * u * u * (3 - 2 * u); };
export const leftAt = (t: number) => 10 + (1 - marchAt(t)) * ROAD_KM;
export const marchPos = (t: number): LL => { let want = RT * marchAt(t); for (let i = 0; i < RL.length; i++) { if (want <= RL[i]) { const f = want / RL[i]; return [ROAD33[i][0] + (ROAD33[i + 1][0] - ROAD33[i][0]) * f, ROAD33[i][1] + (ROAD33[i + 1][1] - ROAD33[i][1]) * f]; } want -= RL[i]; } return ROAD33[ROAD33.length - 1]; };

// ── состояние мира ──
export const ICE_TL: TLs = [ph(0, 0), ph(T_JAN - 0.6, 0), ph(T_JAN + 0.3, 1), ph(T9, 1), ph(T12 + 1.5, 0), ph(9999, 0)];
export const FLOOD_TL: TLs = [ph(0, 0.8), ph(T_JAN - 0.6, 0.8), ph(T_JAN, 0), ph(T12 + 1.0, 0), ph(T_UGRA - 0.1, 0.12), ph(T_UGRA + 1.5, 1), ph(T_WHO, 1), ph(T_LIE, 0.4), ph(9999, 0.4)];
export const SNOW_TL: TLs = [ph(0, 0), ph(T_JAN - 0.4, 0), ph(T_JAN + 0.8, 0.9), ph(T_RING, 0.8), ph(T_WND, 0.55), ph(T_2AP, 0.3), ph(T9, 0), ph(9999, 0)];
export const NIGHT_TL: TLs = [ph(0, 0), ph(T3 - 0.3, 0), ph(T3 + 0.6, 1), ph(T11 - 0.4, 0.9), ph(T_SHUT, 0), ph(T9 - 0.2, 0), ph(T9 + 0.6, 0.8), ph(T_STAY, 0.7), ph(T12, 0), ph(T_LINK - 0.2, 0), ph(T_LINK + 0.8, 0.85), ph(T_OUT + 0.4, 0.45), ph(T19, 0.4), ph(T_BUR + 1.5, 0.6), ph(T_WHO, 0.5), ph(T_LIE + 0.6, 0), ph(9999, 0)];

// кольца на карте: чертятся за указанное время
export type Ring = {from: number; to: number; pts: LL[]; dur: number; color: string; fill?: boolean; dash?: boolean};
export const RINGS: Ring[] = [
  {from: tw('осталась в') - 0.1, to: T_JAN - 0.7, pts: POCKET3, dur: 1.2, color: '#FFC531', fill: true},
  {from: T_DOOR - 0.05, to: T_NOT - 0.1, pts: POCKET, dur: 1.1, color: '#FFC531', fill: true}, {from: T_RING - 0.05, to: T_HOLD + 1.4, pts: POCKET3, dur: 1.2, color: '#FF5A4D', fill: true},
  {from: FIN_T + 0.2, to: END, pts: POCKET, dur: 1.2, color: '#FFC531', dash: true},
];
// разрыв в немецкой обороне: мигающая полоса
export const GAP = {from: tw('открывается') - 0.1, to: T_ARM - 0.2, pts: [[35.93, 55.2], [35.86, 55.1], [35.79, 54.98], [35.735, 54.87]] as LL[]};

// ── разрывы: сколько в секунду и где ──
export type Fire = {from: number; to: number; r: number; c: LL; d: [number, number]; water?: boolean; k?: number};
export const FIRES: Fire[] = [
  {from: 0, to: T_Q + 0.4, r: 8, c: [34.80, 54.99], d: [0.14, 0.05]}, {from: 1.6, to: T_Q, r: 6, c: [34.98, 54.92], d: [0.08, 0.05]}, {from: tw('осталась в'), to: T_JAN - 0.8, r: 6, c: [34.72, 55.02], d: [0.2, 0.05]},
  {from: tw('Немцев отбросили') - 0.2, to: T_VZ + 0.2, r: 10, c: [36.7, 55.55], d: [0.5, 0.5]}, {from: tw('стоят') - 0.6, to: T_ROAD, r: 7, c: [34.36, 55.12], d: [0.05, 0.03]},
  {from: T_HIT, to: T_SHUT + 0.4, r: 9, c: [35.12, 54.95], d: [0.06, 0.012], k: 1.1}, {from: T_HIT + 0.4, to: T_SHUT + 0.4, r: 8, c: [35.125, 55.005], d: [0.05, 0.012], k: 1.1}, {from: T11, to: T_DOOR + 0.6, r: 7, c: [35.12, 54.978], d: [0.03, 0.01], k: 1.1},
  {from: tw('дерутся') - 0.2, to: T_NOT + 0.6, r: 7, c: [34.32, 54.97], d: [0.2, 0.04]}, {from: tw('дерутся') - 0.2, to: T_NOT + 0.6, r: 4, c: [34.05, 54.8], d: [0.15, 0.1]},
  {from: T43 + 0.5, to: T_RING + 0.8, r: 11, c: [35.12, 54.95], d: [0.06, 0.08]}, {from: T_RING, to: T_AIR, r: 5, c: [34.72, 55.03], d: [0.2, 0.05]}, {from: T_MAR, to: T_LEAF, r: 5, c: [34.72, 55.03], d: [0.18, 0.045]}, {from: T_NO, to: T9 + 0.3, r: 6, c: [34.75, 55.01], d: [0.15, 0.04]},
  {from: T12 + 1.6, to: T_LINK, r: 7, c: [34.9, 54.955], d: [0.09, 0.03]}, {from: T_LINK, to: T_OUT + 0.4, r: 10, c: [34.85, 54.97], d: [0.07, 0.03]}, {from: T_OUT, to: T19 + 0.4, r: 7, c: [34.97, 54.91], d: [0.1, 0.05]},
];
// ── дуги снарядов: откуда → куда ──
export type Arc = {from: number; to: number; a: LL; da: [number, number]; b: LL; db: [number, number]; n: number; ours: boolean};
export const ARCS: Arc[] = [
  {from: 0.2, to: T_Q, a: [34.55, 54.9], da: [0.06, 0.03], b: [34.8, 54.99], db: [0.1, 0.03], n: 4, ours: false}, {from: 0.5, to: T_Q, a: [34.85, 55.12], da: [0.12, 0.02], b: [34.82, 55.0], db: [0.08, 0.02], n: 3, ours: false},
  {from: T_HIT + 0.1, to: T_SHUT, a: [35.15, 54.905], da: [0.05, 0.01], b: [35.11, 54.972], db: [0.06, 0.01], n: 4, ours: false}, {from: T_HIT + 0.5, to: T_SHUT, a: [35.15, 55.055], da: [0.05, 0.01], b: [35.12, 54.985], db: [0.06, 0.01], n: 4, ours: false},
  {from: T_RING, to: T_AIR, a: [34.6, 54.9], da: [0.1, 0.02], b: [34.72, 55.03], db: [0.15, 0.04], n: 4, ours: false}, {from: T_NO, to: T9, a: [34.6, 55.13], da: [0.15, 0.02], b: [34.76, 55.01], db: [0.1, 0.03], n: 5, ours: false}, {from: T_LINK, to: T_OUT, a: [34.7, 54.9], da: [0.08, 0.02], b: [34.85, 54.975], db: [0.06, 0.02], n: 5, ours: false},
];
// ── движущиеся объекты ──
export type Mover = {kind: 'truck' | 'train' | 'tank' | 'plane' | 'foot' | 'cav'; pts: LL[]; from: number; to: number; n: number; v: number; once?: boolean; k?: number; load?: boolean; gap?: number};
const REV = <T,>(a: T[]) => [...a].reverse();
const part = (a: LL[], u0: number, u1: number) => a.slice(Math.floor((a.length - 1) * u0), Math.ceil((a.length - 1) * u1) + 1);
export const TRAINS = REV(RAILS[0]);
export const MOVERS: Mover[] = [
  {kind: 'train', pts: TRAINS, from: T_VZ + 0.4, to: T_GAP + 1.4, n: 4, v: 0.055, k: 0.95}, {kind: 'train', pts: RAILS[1], from: T_VZ + 0.6, to: T_GAP + 1.0, n: 2, v: 0.10, k: 0.85},
  {kind: 'foot', pts: part(ROAD33, 0, 0.5), from: T_ARM - 0.1, to: T_100 + 0.6, n: 6, v: 0.06, k: 1.25},
  {kind: 'truck', pts: part(ROAD33, 0, 0.62), from: T_REAR - 0.2, to: T_FEB + 0.9, n: 7, v: 0.022, load: true, k: 1.1},
  {kind: 'truck', pts: SUPPLY, from: T_ROAD - 0.2, to: tw('с юга') + 0.3, n: 6, v: 0.07, load: true, k: 1.15},
  {kind: 'tank', pts: JAW_T[0], from: T_HIT - 0.1, to: T_DOOR + 0.6, n: 3, v: 0.19, once: true, gap: 0.14, k: 1.2}, {kind: 'tank', pts: JAW_T[1], from: T_HIT + 0.3, to: T_DOOR + 0.6, n: 3, v: 0.2, once: true, gap: 0.14, k: 1.2},
  ...HORSE.map((p, i): Mover => ({kind: 'cav', pts: p, from: tw('конники') - 0.2 + i * 0.15, to: T43 + 0.2, n: 3, v: 0.16, once: true, gap: 0.12, k: 1.15})),
  ...AR_43.map((p, i): Mover => ({kind: 'foot', pts: p, from: T43 + 0.2 + i * 0.1, to: T_RING + 1.0, n: 4, v: 0.18, k: 1.2})),
  ...AIR.map((p, i): Mover => ({kind: 'plane', pts: p, from: T_AIR - 1.6 + i * 0.3, to: T_MAR + 0.6, n: 2, v: 0.17, k: 1.35})),
  {kind: 'plane', pts: AIR_IN, from: tw('за генералом') - 0.4, to: T_SEND + 0.3, n: 1, v: 0.34, once: true, k: 1.9}, {kind: 'plane', pts: AIR_OUT, from: tw('на нём') - 0.4, to: T12 + 0.4, n: 1, v: 0.26, once: true, k: 1.9},
];
// парашюты: десантники в тылу; мешки с грузом в котле
export const CHUTES: {from: number; to: number; r: number; c: LL; d: [number, number]; cargo?: boolean}[] = [
  {from: tw('десантники') - 0.9, to: tw('не могут'), r: 9, c: [34.12, 54.82], d: [0.2, 0.09]}, {from: T_AIR + 0.2, to: tw('этого мало', 0, 'e') + 0.3, r: 3.5, c: [34.74, 55.02], d: [0.13, 0.035], cargo: true},
];
export type Line = {from: number; to: number; pts: LL[]; kind: 'rail' | 'road' | 'hwy'; dur: number};
export const LINES: Line[] = [
  {from: T_VZ, to: T_GAP + 1.4, pts: TRAINS, kind: 'rail', dur: 1.4}, {from: T_VZ + 0.3, to: T_GAP + 1.0, pts: RAILS[1], kind: 'rail', dur: 1.2},
  {from: T_ARM - 0.3, to: T_100 + 0.2, pts: part(ROAD33, 0, 0.5), kind: 'road', dur: 0.8}, {from: T_ROAD - 0.1, to: T_SHUT, pts: SUPPLY, kind: 'road', dur: 1.2}, {from: T_COR, to: T_BEL, pts: HIGHWAY, kind: 'hwy', dur: 1.0},
];
// группы, пробивавшиеся через Угру
export const GROUPS_T: [number, number][] = [[1.7, T_Q + 0.2], [T_OUT - 0.1, T_BUR]];
export const LOCK = {from: T_DOOR, to: T43 - 0.2, at: [35.09, 54.978] as LL};

// подписи на карте (постоянного размера)
export const LABELS: {t: string; at: LL; z: [number, number]; sz?: number; hide?: [number, number]; col?: string}[] = [
  {t: 'УГРА', at: [34.745, 55.125], z: [7.4, 12], sz: 22, col: '#A9D0FF'}, {t: 'УГРА', at: [35.055, 54.868], z: [10, 40], sz: 24, col: '#A9D0FF'}, {t: 'ВОРЯ', at: [35.145, 55.05], z: [11.5, 40], sz: 20, col: '#A9D0FF', hide: [T3, T_DOOR]},
];
export type Ruler = {from: number; to: number; a: LL; b: LL; label: string};
export const RULERS: Ruler[] = [
  {from: T_40 - 0.05, to: T17 + 0.6, a: [36.01, 55.2], b: [35.82, 54.87], label: '40 КМ'}, {from: tw('в десяти') - 0.1, to: T_ROAD - 0.1, a: [34.398, 55.112], b: [34.31, 55.188], label: '10 КМ'},
  {from: tw('четыре-пять') - 0.1, to: T_HIT + 0.2, a: [35.12, 54.9995], b: [35.12, 54.9565], label: '4–5 КМ'}, {from: FIN2_T, to: END, a: [34.398, 55.112], b: [34.31, 55.188], label: '10 КМ'},
];
// плашки частей на карте
export type Chip = {n: string; at: LL | ((t: number) => LL); from: number; to: number; ours: boolean};
const up = (dx: number, dy: number) => (t: number): LL => { const p = marchPos(t); return [p[0] + dx, p[1] + dy]; };
export const CHIPS: Chip[] = [
  {n: '33-я АРМИЯ', at: [34.79, 55.0], from: 0.1, to: T_Q + 0.2, ours: true}, {n: '33-я АРМИЯ', at: [34.73, 55.02], from: T_Q + 1.4, to: T_JAN - 0.7, ours: true},
  {n: 'РАЗРЫВ', at: [35.60, 55.03], from: tw('открывается') + 0.2, to: T17 + 0.5, ours: true}, {n: '33-я АРМИЯ', at: [35.93, 55.225], from: T17 + 0.7, to: T_ARM, ours: true}, {n: '33-я АРМИЯ', at: [35.86, 55.095], from: T_ARM + 0.6, to: T_100 - 0.1, ours: true},
  {n: '33-я АРМИЯ', at: up(0.02, 0.045), from: T_100 + 0.3, to: tw('три дивизии') - 0.1, ours: true},
  {n: '113-я ДИВИЗИЯ', at: [34.475, 55.105], from: tw('три дивизии') - 0.05, to: T_ROAD + 0.4, ours: true}, {n: '160-я ДИВИЗИЯ', at: [34.50, 55.08], from: tw('три дивизии') + 0.2, to: T_ROAD + 0.4, ours: true}, {n: '338-я ДИВИЗИЯ', at: [34.525, 55.055], from: tw('три дивизии') + 0.45, to: T_ROAD + 0.4, ours: true},
  {n: '33-я АРМИЯ', at: [34.68, 55.065], from: T_ROAD + 0.8, to: T_COR + 0.3, ours: true},
  {n: 'ПОЛК', at: [35.045, 54.992], from: tw('только полк') - 0.05, to: tw('с юга') + 0.2, ours: true}, {n: 'БАТАЛЬОН', at: [35.04, 54.966], from: tw('и батальон') - 0.05, to: tw('с юга') + 0.2, ours: true},
  {n: 'НЕМЦЫ', at: [35.235, 54.91], from: T_HIT, to: T_DOOR, ours: false}, {n: 'НЕМЦЫ', at: [35.235, 55.055], from: T_HIT + 0.3, to: T_DOOR, ours: false},
  {n: '33-я АРМИЯ', at: [34.72, 55.04], from: T_DOOR + 0.8, to: T43 + 0.4, ours: true}, {n: 'КОННИКИ БЕЛОВА', at: [34.33, 54.88], from: tw('конники') - 0.05, to: T43, ours: true}, {n: 'ДЕСАНТНИКИ', at: [34.12, 54.76], from: tw('десантники') - 0.05, to: T43, ours: true},
  {n: '43-я АРМИЯ', at: [35.42, 54.985], from: T43 - 0.05, to: T_RING + 0.6, ours: true}, {n: '33-я АРМИЯ', at: [34.76, 55.025], from: T_RING + 0.2, to: T_AIR + 0.2, ours: true}, {n: '33-я АРМИЯ', at: [34.76, 55.02], from: T_MAR + 0.8, to: T_LEAF + 0.2, ours: true},
  {n: '33-я АРМИЯ', at: [34.79, 55.005], from: T_NO - 0.1, to: T9 + 0.6, ours: true}, {n: 'ШТАБ ЕФРЕМОВА', at: [34.80, 55.022], from: T_STAY - 0.1, to: T12 + 0.4, ours: true}, {n: 'К СВОИМ', at: [35.13, 54.88], from: tw('прорываться') - 0.2, to: T_LINK, ours: true},
];

export type Call =
  | {k: 'counter'; from: number; to: number; n: number; text: string; y?: number; plus?: boolean; pre?: string; suf?: string}
  | {k: 'stamp'; from: number; to: number; text: string; y?: number; rot?: number; color?: string; size?: number}
  | {k: 'card'; from: number; to: number; who?: string; name: string; text: string; y?: number; portrait?: string}
  | {k: 'title'; from: number; to: number; a: string; b: string; y?: number}
  | {k: 'live' | 'drop' | 'duo' | 'clock' | 'days' | 'radio' | 'signal' | 'versus'; from: number; to: number; y: number};
const RED = '#FF5A4D', W_ = '#FFFFFF', GR = '#C9CED8';
const Y = 470;
const st = (from: number, to: number, text: string, color: string, o: {rot?: number; size?: number; y?: number} = {}): Call => ({k: 'stamp', from, to, text, color, y: Y, rot: -3, size: 70, ...o});
const ti = (from: number, to: number, a: string, b: string): Call => ({k: 'title', from, to, a, b, y: 430});
const wg = (k: 'live' | 'drop' | 'duo' | 'clock' | 'days' | 'radio' | 'signal' | 'versus', from: number, to: number): Call => ({k, from, to, y: 430});
const CALLS_RAW: Call[] = [
  // ── хук ──
  wg('drop', 0.03, T_Q + 0.12), ti(T_Q + 0.15, tw('дошла до') - 0.1, '33-Я АРМИЯ', 'ГЕНЕРАЛА ЕФРЕМОВА'), st(tw('дошла до') - 0.05, tw('и осталась') - 0.05, 'ДОШЛА ДО ВЯЗЬМЫ', W_), st(tw('и осталась'), T_JAN - 0.3, 'ОДНА В ТЫЛУ ВРАГА?', C.accent, {rot: 3}),
  // ── разрыв и приказ ──
  ti(T_JAN - 0.05, T_VZ - 0.1, 'НЕМЦЕВ ОТБРОСИЛИ', 'ОТ МОСКВЫ'), st(T_VZ - 0.05, T_SUP - 0.1, 'ВЯЗЬМА — У НЕМЦЕВ', GR),
  st(T_GAP, T_40 - 0.1, 'РАЗРЫВ В ОБОРОНЕ', C.accent, {rot: 3}), {k: 'counter', from: T_40 - 0.05, to: T17 - 0.1, n: 40, text: 'КМ ПОЧТИ БЕЗ ВОЙСК', y: 430}, wg('duo', T17, T_ARM - 0.1),
  // ── поход ──
  st(tw('без отдыха') - 0.05, T_100 - 0.2, 'МЕСЯЦ БЕЗ ОТДЫХА', W_, {size: 60}), wg('live', T_100 - 0.05, T_ROAD - 0.3), st(T_REAR - 0.05, tw('не хватает') - 0.05, 'ТЫЛЫ ОТСТАЮТ', GR, {y: 700, size: 62}), st(tw('не хватает'), T_FEB - 0.05, 'НЕТ ХЛЕБА И СНАРЯДОВ', RED, {y: 700, rot: 3, size: 62}), st(tw('три дивизии') - 0.05, T_ROAD - 0.35, 'ТРИ ДИВИЗИИ У ГОРОДА', C.accent, {y: 700, size: 62}),
  // ── коридор ──
  st(T_ROAD + 0.1, T_COR - 0.1, 'ВСЁ — НА ОДНОЙ ДОРОГЕ', W_, {rot: 3}), ti(T_COR - 0.05, tw('прикрывают') - 0.1, 'КОРИДОР', 'ШИРИНОЙ 4–5 КМ'), st(tw('прикрывают') - 0.05, T3 - 0.1, 'ТОЛЬКО ПОЛК И БАТАЛЬОН', RED), wg('clock', T3 - 0.05, T_DOOR - 0.1), st(T_DOOR - 0.05, T_BEL - 0.1, 'ДВЕРЬ ЗАХЛОПНУЛАСЬ', RED, {rot: 3}),
  // ── соседи по тылу и встречный удар ──
  st(T_BEL - 0.05, tw('дерутся') + 0.1, 'В ТОМ ЖЕ ТЫЛУ ВРАГА', W_), {k: 'card', from: tw('дерутся') + 0.15, to: T_NOT - 0.1, who: 'Б', name: 'ПАВЕЛ БЕЛОВ · КАВАЛЕРИЙСКИЙ КОРПУС', text: 'Дерётся в том же тылу', portrait: 'belov', y: 470}, st(T_NOT - 0.05, T43 - 0.1, 'ДОРОГУ НЕ ОТКРЫТЬ', GR, {rot: 3}),
  wg('days', T43 - 0.05, T_RING - 0.1), st(T_RING - 0.05, T_HOLD - 0.1, 'КОЛЬЦО НЕ РАЗОМКНУТЬ', RED),
  // ── в кольце ──
  ti(T_HOLD - 0.05, T_AIR - 0.12, '2,5 МЕСЯЦА', 'В ПОЛНОМ ОКРУЖЕНИИ'), st(tw('но этого') - 0.05, T_MAR - 0.15, 'ЭТОГО МАЛО', RED, {rot: 3, size: 60}), wg('radio', T_MAR - 0.05, T_WND - 0.1), {k: 'counter', from: T_WND - 0.05, to: T_2AP - 0.1, n: 3000, text: 'РАНЕНЫХ', y: 430},
  ti(T_2AP - 0.05, T_LEAF - 0.1, 'ЛИСТОВКА', 'ОТ НЕМЦЕВ'), st(tw('хвалят') - 0.05, tw('и предлагают') - 0.05, 'ХВАЛЯТ ХРАБРОСТЬ', W_, {size: 60}), st(tw('и предлагают'), T_NO - 0.15, 'ПРЕДЛАГАЮТ СДАТЬСЯ', GR, {rot: 3, size: 60}), st(T_NO - 0.08, T9 - 0.1, 'АРМИЯ НЕ СДАЁТСЯ', C.accent, {size: 78}),
  // ── самолёт ──
  ti(T9 - 0.05, T_SEND - 0.1, 'САМОЛЁТ', 'ПРИСЛАЛИ ЗА ГЕНЕРАЛОМ'), st(T_SEND - 0.05, T_STAY - 0.1, 'НА БОРТ — ЗНАМЁНА И РАНЕНЫЕ', W_, {rot: 3}), {k: 'card', from: T_STAY - 0.05, to: T12 - 0.1, who: 'Е', name: 'МИХАИЛ ЕФРЕМОВ · КОМАНДАРМ', text: 'Остаётся с солдатами', portrait: 'efremov', y: 470},
  // ── прорыв ──
  ti(T12 - 0.05, T_UGRA - 0.12, 'ПРИКАЗ', 'ПРОРЫВАТЬСЯ К СВОИМ'), st(tw('патронов') - 0.05, T_LINK - 0.1, 'ПАТРОНОВ ПОЧТИ НЕТ', RED, {rot: 3, size: 62}), wg('signal', T_LINK - 0.05, T_OUT - 0.1), st(T_OUT - 0.05, T19 - 0.1, 'ВЫХОДЯТ ТОЛЬКО ГРУППЫ', C.accent),
  ti(T19 - 0.05, tw('раненый Ефремов') - 0.1, 'ПОСЛЕДНИЙ', 'БОЙ'), {k: 'card', from: tw('раненый Ефремов') - 0.05, to: T_BUR - 0.12, who: 'Е', name: 'МИХАИЛ ЕФРЕМОВ, 45 ЛЕТ', text: 'Не сдался в плен', portrait: 'efremov', y: 470}, wg('versus', T_WHO - 0.05, T_LIE - 0.12),
];

// ── стрелки ──
export type Path = {from: number; to: number; pts: LL[]; color: string; dur: number; arrow?: boolean; w?: number; dash?: string; x?: boolean; tl?: TLs; f?: (t: number) => number};
const GRY = '#B8BFCC', OUR = '#FF6A5A', YEL = '#FFC531';
const P = (from: number, to: number, pts: LL[], color: string, dur: number, w = 15, o: Partial<Path> = {}): Path => ({from, to, pts, color, dur, arrow: true, w, ...o});
export const PATHS: Path[] = [
  ...AR_BACK.map((p, i) => P(tw('Немцев отбросили') - 0.1 + i * 0.2, T_VZ + 0.6, p, OUR, 1.3, 17)), P(tw('идти через') - 0.2, T_ARM - 0.1, AR_PLAN, YEL, 1.7, 14, {dash: '20 12'}), P(T_100 + 0.2, T_FEB + 0.6, [...ROAD33, [34.36, 55.14], CITY.vyazma as LL], YEL, 2.3, 9, {dash: '16 12'}), P(T_100 + 0.1, T_ROAD + 0.2, ROAD33, OUR, 1, 14, {f: marchAt}),
  P(T_HIT - 0.05, T_DOOR + 0.3, AR_JAW[0], GRY, 3.8, 24), P(T_HIT + 0.3, T_DOOR + 0.3, AR_JAW[1], GRY, 3.6, 24), ...AR_43.map((p, i) => P(T43 + 0.3 + i * 0.25, T_RING + 0.8, p, OUR, 2.6, 15, {x: true})), ...AR_SQ.map((p, i) => P(tw('весь февраль') + i * 0.3, T_HOLD + 1.0, p, GRY, 1.4, 13)),
  P(tw('прорываться') - 0.3, T_LINK + 0.4, AR_OUT, YEL, 1.3, 13, {dash: '18 11'}),
];
export type Marker = {from: number; to: number; at: [number, number]; label: string; color?: string; side?: 'right' | 'left'; below?: boolean};
const WH = '#FFFFFF', AMB = '#FFC531';
export const MARKERS: Marker[] = [
  {from: T_Q + 0.2, to: END, at: CITY.vyazma, label: 'ВЯЗЬМА', color: AMB, side: 'right'}, {from: 0.1, to: END, at: CITY.moscow, label: 'МОСКВА', color: WH, side: 'left'}, {from: 0.1, to: END, at: CITY.yukhnov, label: 'ЮХНОВ', color: GR, side: 'right'},
  {from: T_JAN, to: T_GAP + 1.0, at: CITY.gzhatsk, label: 'ГЖАТСК', color: GR, side: 'right'}, {from: T_JAN, to: T_GAP + 1.0, at: CITY.rzhev, label: 'РЖЕВ', color: GR, side: 'left'}, {from: T_VZ, to: T_GAP + 1.0, at: CITY.smolensk, label: 'СМОЛЕНСК', color: GR, side: 'right'},
  {from: T17 + 0.7, to: T_FEB, at: CITY.vereya, label: 'ВЕРЕЯ', color: WH, side: 'left'}, {from: T17 + 0.7, to: T_FEB, at: CITY.medyn, label: 'МЕДЫНЬ', color: WH, side: 'right'}, {from: T_REAR, to: T_BEL, at: CITY.iznoski, label: 'ИЗНОСКИ', color: WH, side: 'right'}, {from: T43, to: T_HOLD, at: CITY.iznoski, label: 'ИЗНОСКИ', color: WH, side: 'right'},
  {from: T_COR + 0.6, to: T_BEL, at: CITY.zakharovo, label: 'ЗАХАРОВО', color: GR, side: 'left', below: true}, {from: T19 + 0.4, to: T_LIE, at: CITY.slobodka, label: 'СЛОБОДКА', color: AMB, side: 'right'},
];

// ── фото-плашки ──
export type Plate = {pos?: string; fit?: 'contain'; from: number; to: number; img: string; cap: string; rot: number; shift?: number};
const PLATES_RAW: Plate[] = [
  {from: T_SUP - 0.05, to: T_GAP - 0.1, img: 'wehrmacht', cap: 'НЕМЕЦКИЕ ВОЙСКА ЗИМОЙ 1942-ГО', rot: -1.2}, {from: T_ARM - 0.02, to: T_100 - 0.2, img: 'march', cap: 'НА МАРШЕ, ЗИМА 1942-ГО', rot: 1.2}, {from: T_AIR - 0.05, to: T_MAR - 0.15, img: 'plane', cap: 'САМОЛЁТ НА СНЕЖНОЙ ПЛОЩАДКЕ', rot: -1.2},
  {from: T_LEAF - 0.05, to: T_NO - 0.15, img: 'leaflet', cap: 'НЕМЕЦКАЯ ЛИСТОВКА, 1942', rot: 1.2, fit: 'contain'}, {from: T_UGRA - 0.05, to: T_LINK - 0.1, img: 'flood', cap: 'ВЕСЕННЯЯ РАСПУТИЦА, 1942', rot: -1.2}, {from: T_BUR - 0.05, to: T_WHO - 0.12, img: 'grave', cap: 'МОГИЛА ЕФРЕМОВА В СЛОБОДКЕ, 1942', rot: 1.2}, {from: T_LIE - 0.05, to: FIN_T - 0.05, img: 'monument', cap: 'ПАМЯТНИК ЕФРЕМОВУ В ВЯЗЬМЕ', rot: -1.2},
];
export const PLATES: Plate[] = PLATES_RAW.map((p, i, a) => (i < a.length - 1 ? {...p, to: Math.min(p.to, a[i + 1].from - 0.15)} : p));

// выноски, которые по времени и месту пересекаются с фото-плашкой (y 440–905), уезжают под плашку
const HGT: Record<string, number> = {counter: 260, stamp: 130, card: 190, title: 190, live: 230, drop: 440, duo: 405, clock: 380, days: 380, radio: 380, signal: 330, versus: 330};
export const CALL_H = (c: Call) => HGT[c.k];
export const CALLS: Call[] = CALLS_RAW.map(c => {
  const y0 = (c as any).y ?? Y;
  const hit = PLATES.some(p => Math.min(p.to, c.to) - Math.max(p.from, c.from) > 0.05 && y0 < 915 && y0 + CALL_H(c) > 440);
  return hit && (c.k === 'counter' || c.k === 'stamp') ? ({...c, y: c.k === 'counter' ? 905 : 948} as Call) : c;
});

// пока на экране фото-плашка, карта уходит чуть ниже (px, плавная огибающая); близкие плашки сливаются в один интервал
const SHIFT_IV: {from: number; to: number; k: number}[] = (() => {
  const iv: {from: number; to: number; k: number}[] = [];
  [...PLATES].sort((a, b) => a.from - b.from).forEach(p => {
    const k = p.shift ?? 170, last = iv[iv.length - 1];
    if (last && p.from - last.to < 5.5) { last.to = Math.max(last.to, p.to); last.k = Math.max(last.k, k); }
    else iv.push({from: p.from, to: p.to, k});
  });
  return iv;
})();
export function plateShift(t: number): number {
  let m = 0;
  for (const p of SHIFT_IV) {
    const a = Math.min(1, Math.max(0, (t - (p.from - 1.0)) / 1.4)), b = Math.min(1, Math.max(0, (p.to + 0.3 - t) / 1.4)), u = Math.min(a, b);
    m = Math.max(m, p.k * u * u * (3 - 2 * u));
  }
  return m;
}
