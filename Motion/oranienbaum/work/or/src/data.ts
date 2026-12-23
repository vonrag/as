import {C} from './theme';
import words from './audio-words.json';
import {project, CITY, MAP_W, LL, W_OR, W_PU, COAST, RING1, RING2, RING_G, AR_GULF, AR_PUSH, AR_HOOK, AR_ORB, AR_ORB2, AR_PUL, AR_EXP, SEA_LEN, SEA_LISY, RAIL_OR, SHIP_ARC} from './geo';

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
export const T_RW = tw('Сентябрь сорок'), T_R2 = tw('замыкается второе'), T_SUM = tw('Летом'), T_WIN = tw('зимой'), T_2Y = tw('Проходит два'), T_WAIT = tw('Немцы ждут'), T_NOV = tw('С ноября'), T_CH = tw('С церкви'), T_NIGHT = tw('Поэтому корабли'), T_DAY = tw('А днем'), T_CARGO = tw('За два месяца');
export const T14 = tw('Четырнадцатое января'), T15 = tw('На следующий'), T19 = tw('Девятнадцатого января'), T_RING = tw('Теперь в кольце'), T_GUN = tw('Захвачены'), T_SHELL = tw('Из таких'), T27 = tw('Двадцать седьмого'), T_NO = tw('Блокады больше');
const T_MEET = tw('у Ропши') + 0.25;
export const FIN_T = tw('Пятачок который'), FIN2_T = tw('который не'), FIN3_T = tw('помог освободить');
// ── камера (центр кадра — y 1060: сверху залив и место под виджеты) ──
const PK: LL = [29.47, 59.875], OV: LL = [29.82, 59.86], TWO: LL = [29.90, 59.90], RP: LL = [29.98, 59.80];
const c_ = (t: number, at: LL, z: number): Cam => ({t, at, z});
const CAM_RAW: Cam[] = [
  c_(0, [29.84, 59.885], 4.9), c_(tw('Впереди') - 0.2, [29.80, 59.88], 5.1), c_(tw('Впереди') + 1.2, PK, 6.9), c_(tw('А потом') - 0.2, PK, 7.3), c_(tw('ударила') + 0.4, [29.62, 59.835], 6.2), c_(tw('под носом'), [29.62, 59.83], 6.6),
  c_(T_RW + 1.4, [29.95, 59.80], 4.3), c_(tw('отрезают') - 0.2, [29.90, 59.82], 4.6), c_(tw('Вокруг города') + 0.2, [30.18, 59.90], 3.35), c_(tw('а здесь') - 0.1, [30.15, 59.90], 3.4), c_(T_R2 + 0.6, [29.62, 59.87], 5.6), c_(tw('Блокада внутри') - 0.3, [29.66, 59.875], 5.3), c_(tw('внутри блокады') + 0.7, [30.08, 59.91], 3.8),
  c_(tw('Шестьдесят пять') + 0.2, PK, 7.0), c_(tw('Немцы пытаются') - 0.2, [29.46, 59.87], 7.2), c_(tw('Но в центре') - 0.1, [29.50, 59.86], 6.7), c_(tw('форт') + 0.4, [29.37, 59.93], 10.5), c_(tw('достают') - 0.2, [29.40, 59.92], 9.0), c_(tw('любого участка') + 0.3, [29.46, 59.88], 6.7),
  c_(tw('корабли') - 0.3, [29.62, 59.94], 7.6), c_(tw('Бывали') - 0.2, [29.62, 59.92], 7.8), c_(tw('батальон') + 0.4, [29.72, 59.815], 13.0), c_(tw('К концу') - 0.2, [29.72, 59.81], 14.0), c_(tw('выдыхается') + 0.2, PK, 6.8),
  c_(tw('Теперь пятачку') + 0.6, [29.62, 59.90], 6.6), c_(T_SUM + 1.0, [29.92, 59.955], 10.0), c_(T_WIN - 0.2, [29.91, 59.955], 11.2), c_(tw('Тридцать семь') - 0.1, [29.90, 59.955], 11.6), c_(tw('на виду') + 0.8, [29.89, 59.940], 10.3), c_(T_2Y - 0.4, [29.89, 59.950], 9.9),
  c_(tw('Фронт здесь') + 0.2, [29.50, 59.875], 6.4), c_(T_WAIT - 0.2, [29.50, 59.875], 6.6), c_(T_WAIT + 1.4, [30.40, 59.84], 3.85), c_(tw('А командующий') - 0.1, [30.40, 59.83], 3.95), c_(tw('решает бить') + 0.4, [29.72, 59.85], 5.8), c_(T_NOV - 0.2, [29.72, 59.85], 6.0),
  c_(T_NOV + 1.6, [29.98, 59.93], 7.2), c_(T_CH - 0.2, [29.97, 59.93], 7.4), c_(tw('в Петергофе') + 0.4, [29.93, 59.925], 10.2), c_(tw('видят весь') + 1.4, [29.92, 59.935], 8.6), c_(T_NIGHT + 0.6, [29.96, 59.935], 8.6), c_(tw('без радиосвязи'), [29.95, 59.935], 9.4), c_(T_DAY, [29.92, 59.94], 9.4), c_(tw('эвакуируют'), [29.90, 59.94], 9.0),
  c_(T_CARGO + 1.2, [29.72, 59.885], 7.6), c_(T14 - 0.3, [29.68, 59.88], 8.0), c_(tw('Вторая ударная бьет') + 0.2, [29.68, 59.815], 8.6), c_(tw('и прорывает') + 0.6, [29.74, 59.80], 7.8), c_(T15 + 0.8, [30.02, 59.80], 6.0), c_(T19 - 0.2, RP, 6.4), c_(tw('они встречаются'), [29.95, 59.79], 7.4), c_(tw('у Ропши') + 0.1, [29.93, 59.785], 8.4),
  c_(T_RING + 1.0, [30.0, 59.83], 8.6), c_(T_GUN - 0.2, [30.01, 59.82], 8.0), c_(tw('тяжелых орудий') + 0.4, [30.03, 59.80], 7.4), c_(T_SHELL + 1.0, [30.18, 59.86], 7.2), c_(T27 - 0.2, [30.22, 59.88], 7.2), c_(tw('над Невой') + 0.2, [30.33, 59.935], 9.6), c_(T_NO, [30.33, 59.935], 9.2),
  c_(FIN_T - 0.1, [30.25, 59.92], 7.6), c_(FIN_T + 2.6, TWO, 4.35), c_(END, TWO, 4.1),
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

// ── календарь: время ролика → дата; метка — день окружения (16.09.1941 → 14.01.1944 = 850 дней) ──
const D = (y: number, m: number, d: number) => Date.UTC(y, m - 1, d) / 86400000;
export const START = D(1941, 9, 16), HOLD = 850;
const ANCH: [number, number][] = [
  [0, D(1941, 9, 8)], [T_RW, D(1941, 9, 8)], [tw('у Петергофа', 0, 'e'), D(1941, 9, 16)], [tw('Вокруг города'), D(1941, 9, 16)], [T_R2, D(1941, 9, 17)], [tw('Немцы пытаются'), D(1941, 9, 19)], [tw('Бывали'), D(1941, 9, 23)], [tw('К концу'), D(1941, 9, 26)], [tw('выдыхается', 0, 'e'), D(1941, 9, 30)],
  [T_2Y, D(1941, 10, 1)], [T_WAIT - 0.5, D(1943, 9, 28)], [tw('А командующий'), D(1943, 9, 30)], [T_NOV - 0.2, D(1943, 10, 20)], [T_NOV + 0.4, D(1943, 11, 5)], [T_CH, D(1943, 11, 12)], [T_NIGHT, D(1943, 11, 14)], [T_DAY, D(1943, 11, 25)], [T_CARGO, D(1943, 12, 1)], [T14 - 0.2, D(1944, 1, 13)],
  [T14 + 0.1, D(1944, 1, 14)], [T15, D(1944, 1, 14)], [T15 + 0.3, D(1944, 1, 15)], [tw('Сорок вторая', 0, 'e'), D(1944, 1, 15)], [T19 - 0.1, D(1944, 1, 18)], [T19 + 0.1, D(1944, 1, 19)], [T_RING, D(1944, 1, 19)], [T_RING + 0.6, D(1944, 1, 20)], [T_SHELL, D(1944, 1, 21)], [T27 - 0.1, D(1944, 1, 26)], [T27 + 0.1, D(1944, 1, 27)], [9999, D(1944, 1, 27)],
];
const MONTHS = ['ЯНВАРЯ', 'ФЕВРАЛЯ', 'МАРТА', 'АПРЕЛЯ', 'МАЯ', 'ИЮНЯ', 'ИЮЛЯ', 'АВГУСТА', 'СЕНТЯБРЯ', 'ОКТЯБРЯ', 'НОЯБРЯ', 'ДЕКАБРЯ'];
const MNAME = ['ЯНВАРЬ', 'ФЕВРАЛЬ', 'МАРТ', 'АПРЕЛЬ', 'МАЙ', 'ИЮНЬ', 'ИЮЛЬ', 'АВГУСТ', 'СЕНТЯБРЬ', 'ОКТЯБРЬ', 'НОЯБРЬ', 'ДЕКАБРЬ'];
export function dayAt(t: number) {
  let v = ANCH[ANCH.length - 1][1];
  for (let i = 0; i < ANCH.length - 1; i++) { const [t0, d0] = ANCH[i], [t1, d1] = ANCH[i + 1]; if (t >= t0 && t < t1) { v = d0 + (d1 - d0) * (t - t0) / (t1 - t0); break; } }
  return Math.floor(v + 1e-6);
}
export function dateAt(t: number) {
  const day = dayAt(t), dt = new Date(day * 86400000), n = day - START, tag = n < 1 ? 'ЛЕНИНГРАД' : n < HOLD ? `ДЕНЬ ${n}` : n === HOLD ? 'УДАР' : day >= D(1944, 1, 27) ? 'САЛЮТ' : 'ПРОРЫВ', y = String(dt.getUTCFullYear());
  if (t < T_RW - 0.2) return {text: '1941–1944', year: 'ПЛАЦДАРМ', tag: '850 ДНЕЙ', day: START};
  if (t >= T_SUM - 0.1 && t < T_WIN - 0.1) return {text: 'ЛЕТОМ', year: '1942–43', tag: 'БАРЖИ', day};
  if (t >= T_WIN - 0.1 && t < T_2Y - 0.1) return {text: 'ЗИМОЙ', year: '1941–43', tag: 'ЛЁД', day};
  if ((t >= T_2Y - 0.1 && t < T_NOV - 0.2) || (t >= T_CARGO - 0.1 && t < T14 - 0.2) || (t >= T_NOV - 0.2 && t < T_CARGO)) return {text: MNAME[dt.getUTCMonth()], year: y, tag, day};
  return {text: `${dt.getUTCDate()} ${MONTHS[dt.getUTCMonth()]}`, year: y, tag, day};
}

const ph = (t: number, f: number) => ({t, f});
export type TLs = {t: number; f: number}[];
const fade = (from: number, to: number, a = 0.4, b = 0.5): TLs => [ph(0, from <= 0 ? 1 : 0), ph(Math.max(0.001, from), from <= 0 ? 1 : 0), ph(Math.max(0.002, from + a), 1), ph(to - b, 1), ph(to, 0), ph(9999, 0)];
// ── фазы фронта (см. geo.ts) ──
export const FRONT_TL: TLs = [
  ph(0, 2), ph(T_RW - 1.0, 2), ph(T_RW + 0.3, 0), ph(tw('Немцы выходят') - 0.1, 0), ph(tw('у Петергофа', 0, 'e'), 1), ph(tw('а здесь') - 0.2, 1), ph(T_R2 + 0.7, 2),
  ph(T_GUN - 0.4, 2), ph(T_GUN + 1.0, 3), ph(FIN_T - 0.4, 3), ph(FIN_T + 1.4, 4), ph(9999, 4),
];
export const NEVA_LO_TL: TLs = [ph(0, 1), ph(T_GUN - 0.4, 1), ph(T_GUN + 1, 0), ph(9999, 0)], NEVA_UP_TL: TLs = [ph(0, 1), ph(tw('Захвачены') - 40, 1), ph(tw('Захвачены') - 39, 0), ph(9999, 0)];
const OR_TL: TLs = [ph(0, 0), ph(tw('Вторая ударная бьет') + 0.6, 0), ph(tw('оборону', 0, 'e') + 0.2, 1), ph(tw('идет Сорок') + 0.4, 1), ph(T_MEET, 2), ph(9999, 2)], PU_TL: TLs = [ph(0, 0), ph(tw('навстречу') + 0.2, 0), ph(tw('Сорок вторая', 0, 'e') + 0.4, 1), ph(T19 - 0.2, 1), ph(T_MEET, 2), ph(9999, 2)];
export const WEDGES = [{tl: OR_TL, ph: W_OR, on: [tw('Вторая ударная бьет') + 0.5, T_GUN + 0.9]}, {tl: PU_TL, ph: W_PU, on: [tw('навстречу') + 0.1, T_GUN + 0.9]}];
// ── сколько километров между армиями ──
const GAP_TL: TLs = [ph(0, 35), ph(tw('навстречу'), 32), ph(tw('Сорок вторая', 0, 'e') + 0.4, 20), ph(T19 - 0.2, 20), ph(T_MEET, 0), ph(9999, 0)];
export const lin = (tl: TLs, t: number) => { let i = 0; while (i < tl.length - 1 && tl[i + 1].t <= t) i++; const a = tl[i], b = tl[Math.min(i + 1, tl.length - 1)]; return b.t === a.t ? a.f : a.f + (b.f - a.f) * Math.min(1, Math.max(0, (t - a.t) / (b.t - a.t))); };
export const gapAt = (t: number) => lin(GAP_TL, t);
// длина берега: растёт вместе с линией на карте
export const COAST_T = [tw('Шестьдесят пять') - 0.1, tw('берега до'), tw('в глубину', 0, 'e') + 0.4];
export const coastAt = (t: number) => Math.min(1, Math.max(0, (t - COAST_T[0]) / (COAST_T[1] - COAST_T[0])));

// ── состояние мира ──
export const ICE_TL: TLs = [ph(0, 0), ph(T_WIN - 0.3, 0), ph(T_WIN + 0.6, 1), ph(T_2Y + 0.1, 1), ph(T_2Y + 0.9, 0), ph(T_2Y + 1.3, 0), ph(T_2Y + 2.1, 1), ph(T_2Y + 2.5, 1), ph(T_2Y + 3.3, 0), ph(9999, 0)];
export const SNOW_TL: TLs = [ph(0, 0), ph(T_WIN - 0.2, 0), ph(T_WIN + 0.7, 1), ph(T_2Y, 1), ph(T_2Y + 1, 0), ph(T_CARGO, 0), ph(T14 - 0.2, 0.3), ph(T14 + 0.8, 0.8), ph(T_RING, 0.7), ph(T27, 0.3), ph(T_NO, 0), ph(9999, 0)];
export const NIGHT_TL: TLs = [ph(0, 0), ph(T_NIGHT - 0.2, 0), ph(T_NIGHT + 0.7, 1), ph(T_DAY - 0.2, 1), ph(T_DAY + 0.7, 0), ph(T27 - 0.3, 0), ph(T27 + 0.8, 1), ph(FIN_T - 0.2, 1), ph(FIN_T + 1.6, 0.15), ph(9999, 0.15)];
export const LIGHT_TL: TLs = [ph(0, 0), ph(T27 - 0.2, 0), ph(T27 + 0.9, 1), ph(FIN_T, 1), ph(FIN_T + 1.6, 0.35), ph(9999, 0.35)];
export const POCK_TL: TLs = [ph(0, 0.75), ph(tw('А потом') - 0.2, 0.75), ph(tw('А потом') + 0.4, 0.35), ph(T_RW - 0.6, 0.35), ph(T_RW - 0.1, 0), ph(tw('в глубину'), 0), ph(tw('решает бить') - 0.1, 0), ph(tw('решает бить') + 0.5, 0.8), ph(T_NOV - 0.2, 0.8), ph(T_NOV + 0.5, 0), ph(FIN_T + 1.6, 0), ph(FIN_T + 2.4, 0.6), ph(9999, 0.6)];   // подсветка плацдарма

// кольца на карте: чертятся за указанное время
export type Ring = {from: number; to: number; pts: LL[]; dur: number; color: string; fill?: boolean};
export const RINGS: Ring[] = [
  {from: tw('уже замкнулось') - 0.1, to: tw('Шестьдесят пять') - 0.1, pts: RING1, dur: 1.5, color: '#FFFFFF'}, {from: T_R2 - 0.1, to: tw('Шестьдесят пять') - 0.1, pts: RING2, dur: 1.3, color: '#FFC531', fill: true},
  {from: FIN_T + 1.4, to: END, pts: RING2, dur: 1.2, color: '#FFC531', fill: true},
  {from: T_RING - 0.1, to: T_GUN + 0.6, pts: RING_G, dur: 0.9, color: '#FFC531', fill: true},
];
export const COAST_PTS = COAST;
// дальность тяжёлых орудий форта (≈32 км — до Старого Петергофа)
export const RANGE = {at: CITY.gorka, r: 71.5, from: tw('его тяжелые'), to: tw('Бывали') + 0.2};
export const T_FORT = [tw('форт') - 0.4, tw('К концу') + 0.4];
// 16 контратак одного батальона: веер коротких стрел от одной точки
export const ATT = {at: [29.715, 59.812] as LL, from: tw('шел в') - 0.2, to: tw('раз', 0, 'e') - 0.1, off: tw('К концу') + 0.2, n: 16};
export const attAt = (t: number) => Math.min(ATT.n, Math.max(0, Math.floor((t - ATT.from) / (ATT.to - ATT.from) * ATT.n) + (t >= ATT.from ? 1 : 0)));
// наблюдатели на церкви в Петергофе
export const EYE = {at: CITY.church, from: T_CH - 0.1, to: T_CARGO + 0.3, night: [T_NIGHT + 0.3, T_DAY + 0.2]};
// накопление Второй ударной на плацдарме: значки появляются, 14 января уходят вперёд
export const ARMY_TL: TLs = [ph(0, 0), ph(tw('везут Вторую') + 0.6, 0), ph(T_CH, 0.12), ph(T_NIGHT, 0.12), ph(T_DAY, 0.35), ph(T_CARGO, 0.45), ph(tw('семьсот', 0, 'e'), 1), ph(9999, 1)], T_GO = tw('Вторая ударная бьет') + 0.3;

// ── разрывы: сколько в секунду и где ──
export type Fire = {from: number; to: number; r: number; c: LL; d: [number, number]; water?: boolean; k?: number};
export const FIRES: Fire[] = [
  {from: 0, to: tw('Как ее'), r: 5, c: [29.45, 59.765], d: [0.32, 0.02]}, {from: 0.4, to: tw('Как ее'), r: 4, c: [29.83, 59.85], d: [0.05, 0.03]}, {from: tw('ударила') - 0.2, to: tw('под носом'), r: 7, c: [29.73, 59.76], d: [0.12, 0.03]},
  {from: tw('Немцы выходят'), to: tw('Вокруг города') + 0.4, r: 8, c: [29.95, 59.80], d: [0.16, 0.06]}, {from: tw('а здесь'), to: tw('Блокада внутри') + 0.6, r: 6, c: [29.80, 59.84], d: [0.08, 0.05]},
  {from: tw('Немцы пытаются') - 0.2, to: tw('Но в центре') + 0.4, r: 9, c: [29.60, 59.79], d: [0.24, 0.025]}, {from: tw('его тяжелые') + 0.5, to: tw('Бывали') + 0.4, r: 7, c: [29.45, 59.755], d: [0.32, 0.02]}, {from: tw('его тяжелые') + 0.7, to: tw('Бывали') + 0.4, r: 5, c: [29.85, 59.83], d: [0.04, 0.04]},
  {from: tw('один батальон'), to: tw('штурм') + 0.4, r: 8, c: [29.73, 59.793], d: [0.055, 0.008]},
  {from: tw('на виду') - 0.3, to: T_2Y, r: 6, c: [29.90, 59.965], d: [0.10, 0.022], water: true}, {from: tw('Фронт здесь') - 0.4, to: T_WAIT, r: 2.5, c: [29.50, 59.77], d: [0.3, 0.02]},
  {from: T14 + 0.3, to: tw('Вторая ударная бьет') + 0.4, r: 12, c: [29.67, 59.775], d: [0.13, 0.018]}, {from: tw('Вторая ударная бьет') + 0.4, to: T15 + 0.6, r: 13, c: [29.70, 59.755], d: [0.14, 0.03]}, {from: tw('навстречу'), to: T19, r: 11, c: [30.17, 59.765], d: [0.13, 0.03]}, {from: tw('навстречу'), to: T19, r: 5, c: [29.78, 59.745], d: [0.1, 0.03]}, {from: T19, to: tw('у Ропши', 0, 'e') + 0.2, r: 9, c: [29.90, 59.735], d: [0.08, 0.02]},
  {from: T_RING + 0.2, to: T_GUN + 0.4, r: 8, c: [30.0, 59.82], d: [0.13, 0.04]},
];
// ── дуги снарядов: откуда → куда ──
export type Arc = {from: number; to: number; a: LL; da: [number, number]; b: LL; db: [number, number]; n: number; ours: boolean};
const G = CITY.gorka, dg: [number, number] = [0.004, 0.002];
export const ARCS: Arc[] = [
  {from: tw('его тяжелые') + 0.1, to: tw('Бывали') + 0.1, a: G, da: dg, b: [29.80, 59.82], db: [0.07, 0.03], n: 3, ours: true}, {from: tw('его тяжелые') + 0.3, to: tw('Бывали') + 0.1, a: G, da: dg, b: [29.48, 59.752], db: [0.14, 0.012], n: 4, ours: true}, {from: tw('его тяжелые') + 0.5, to: tw('Бывали') + 0.1, a: G, da: dg, b: [29.13, 59.77], db: [0.06, 0.02], n: 3, ours: true},
  {from: tw('Ему помогают') + 0.3, to: tw('Бывали') + 0.1, a: CITY.kronstadt, da: [0.02, 0.005], b: [29.86, 59.82], db: [0.07, 0.03], n: 4, ours: true}, {from: tw('корабли') - 0.1, to: tw('Бывали') + 0.1, a: [29.88, 59.995], da: [0.03, 0.02], b: [29.92, 59.83], db: [0.06, 0.03], n: 3, ours: true},
  {from: tw('на виду') - 0.5, to: T_2Y - 0.2, a: [29.97, 59.868], da: [0.09, 0.004], b: [29.89, 59.968], db: [0.09, 0.02], n: 8, ours: false},
  {from: T14 + 0.1, to: tw('Вторая ударная бьет') + 1.0, a: CITY.kronstadt, da: [0.02, 0.005], b: [29.68, 59.775], db: [0.12, 0.018], n: 6, ours: true}, {from: T14 + 0.1, to: tw('Вторая ударная бьет') + 1.0, a: G, da: dg, b: [29.62, 59.77], db: [0.1, 0.015], n: 5, ours: true},
];
// ── движущиеся объекты ──
export type Mover = {kind: 'truck' | 'train' | 'ship' | 'barge' | 'dark' | 'tank'; pts: LL[]; from: number; to: number; n: number; v: number; once?: boolean; k?: number; load?: boolean};
const REV = <T,>(a: T[]) => [...a].reverse();
const off = (a: LL[], x: number, y: number): LL[] => a.map(p => [p[0] + x, p[1] + y] as LL);
export const MOVERS: Mover[] = [
  {kind: 'tank', pts: off(AR_HOOK, 0.045, 0.014), from: tw('отсюда ударила'), to: tw('под носом') + 0.4, n: 6, v: 0.30, once: true, k: 0.9},
  {kind: 'ship', pts: SHIP_ARC, from: tw('Кронштадт корабли') - 0.2, to: tw('Бывали') + 0.2, n: 2, v: 0.12, k: 1.3}, {kind: 'train', pts: RAIL_OR, from: tw('и бронепоезда') - 0.6, to: tw('батальон') + 0.6, n: 1, v: 0.20, once: true, k: 1.0},
  {kind: 'barge', pts: SEA_LISY, from: T_SUM - 0.1, to: T_WIN + 0.2, n: 4, v: 0.12, load: true, k: 1.2}, {kind: 'barge', pts: SEA_LEN, from: T_SUM + 0.3, to: T_WIN + 0.2, n: 5, v: 0.10, load: true, k: 1.2},
  {kind: 'truck', pts: SEA_LISY, from: T_WIN + 0.4, to: T_2Y + 0.4, n: 7, v: 0.10, load: true, k: 1.1},
  {kind: 'ship', pts: SEA_LEN, from: tw('на пятачок везут') - 0.2, to: T_NIGHT + 0.2, n: 5, v: 0.09, k: 1.2}, {kind: 'barge', pts: SEA_LISY, from: tw('на пятачок везут'), to: T_NIGHT + 0.2, n: 4, v: 0.10, load: true, k: 1.15},
  {kind: 'dark', pts: SEA_LEN, from: T_NIGHT + 0.2, to: T_DAY + 0.2, n: 5, v: 0.10, k: 1.25}, {kind: 'dark', pts: SEA_LISY, from: T_NIGHT + 0.2, to: T_DAY + 0.2, n: 4, v: 0.11, k: 1.15},
  {kind: 'barge', pts: REV(SEA_LISY), from: T_DAY + 0.2, to: T_CARGO + 0.5, n: 4, v: 0.11, load: true, k: 1.15}, {kind: 'barge', pts: REV(SEA_LEN), from: T_DAY + 0.2, to: T_CARGO + 0.5, n: 5, v: 0.10, load: true, k: 1.3},
  {kind: 'dark', pts: SEA_LISY, from: T_CARGO + 0.6, to: T14 + 0.1, n: 3, v: 0.12, k: 1.05}, {kind: 'dark', pts: SEA_LEN, from: T_CARGO + 0.6, to: T14 + 0.1, n: 5, v: 0.11, k: 1.1},
  {kind: 'tank', pts: off(AR_ORB, -0.035, -0.012), from: tw('Вторая ударная бьет') + 0.5, to: T19 + 0.2, n: 5, v: 0.095, once: true}, {kind: 'tank', pts: off(AR_PUL, 0, 0.017), from: tw('от Пулковских'), to: T19 + 2.2, n: 5, v: 0.17, once: true},
];
export type Line = {from: number; to: number; pts: LL[]; kind: 'rail' | 'ice' | 'sea'; dur: number};
export const LINES: Line[] = [
  {from: tw('корабли и') - 0.2, to: tw('шел в') - 0.2, pts: RAIL_OR, kind: 'rail', dur: 1.0},
  {from: T_SUM - 0.2, to: T_WIN + 0.1, pts: SEA_LISY, kind: 'sea', dur: 0.9}, {from: T_SUM + 0.1, to: T_WIN + 0.1, pts: SEA_LEN, kind: 'sea', dur: 0.9}, {from: T_WIN + 0.1, to: T_2Y + 0.4, pts: SEA_LISY, kind: 'ice', dur: 1.4},
  {from: tw('на пятачок везут') - 0.5, to: T14 - 0.1, pts: SEA_LEN, kind: 'sea', dur: 1.2}, {from: tw('на пятачок везут') - 0.3, to: T14 - 0.1, pts: SEA_LISY, kind: 'sea', dur: 1.2},
];
// откуда обстреливали город: дуги остаются на месте, потом гаснут
export const GHOST = {from: T_SHELL - 0.1, off: T27 - 0.7, a: [[30.02, 59.76], [30.07, 59.775], [30.11, 59.745], [30.15, 59.765], [30.19, 59.75], [30.09, 59.72], [30.22, 59.775]] as LL[], b: [[30.27, 59.93], [30.31, 59.915], [30.33, 59.945], [30.36, 59.93], [30.39, 59.915], [30.29, 59.955], [30.36, 59.90]] as LL[]};
export const GUNS_T = [T_GUN - 0.2, T27 - 0.3];
// салют: 24 залпа
export const T_SAL = T27 + 0.5, SALVO_N = 24, SAL_END = FIN_T + 0.4;

// подписи на карте (постоянного размера)
export const LABELS: {t: string; at: LL; z: [number, number]; sz?: number; hide?: [number, number]}[] = [
  {t: 'ФИНСКИЙ ЗАЛИВ', at: [29.44, 60.035], z: [4.8, 8.0], sz: 28}, {t: 'НЕВСКАЯ ГУБА', at: [30.02, 59.925], z: [4.9, 14], sz: 20, hide: [T_GUN - 0.3, T_SHELL]}, {t: 'КОТЛИН', at: [29.70, 60.022], z: [6.9, 12], sz: 18}, {t: 'ЛАДОГА', at: [31.45, 60.15], z: [0, 4.4], sz: 24},
];
export type Ruler = {from: number; to: number; a: LL; b: LL; label: string};
export const RULERS: Ruler[] = [{from: tw('до двадцати') - 0.1, to: tw('Немцы пытаются') - 0.1, a: [29.30, 59.985], b: [29.30, 59.765], label: 'ДО 25 КМ'}];
// плашки армий на карте
export type Chip = {n: string; at: LL; from: number; to: number; ours: boolean};
export const CHIPS: Chip[] = [
  {n: 'НЕМЦЫ', at: [29.62, 59.745], from: tw('немцы за') - 0.1, to: tw('А потом'), ours: false}, {n: 'ПЛАЦДАРМ', at: [29.47, 59.85], from: 0.2, to: tw('А потом') + 0.2, ours: true},
  {n: '8-я АРМИЯ', at: [29.50, 59.86], from: tw('часть Восьмой') - 0.1, to: tw('Шестьдесят пять') - 0.2, ours: true}, {n: '18-я АРМИЯ', at: [29.72, 59.685], from: tw('Немцы выходят') + 0.3, to: tw('Вокруг города') + 0.2, ours: false},
  {n: 'БАТАЛЬОН МОРСКОЙ ПЕХОТЫ', at: [29.715, 59.835], from: tw('батальон морской') - 0.1, to: tw('К концу') + 0.2, ours: true},
  {n: '?', at: [31.045, 59.715], from: tw('у Мги') - 0.05, to: tw('решает бить') - 0.2, ours: false}, {n: '?', at: [30.32, 59.695], from: tw('у Пулкова') - 0.05, to: tw('решает бить') - 0.2, ours: false}, {n: '?', at: [30.65, 59.65], from: tw('у Колпина') - 0.05, to: tw('решает бить') - 0.2, ours: false},
  {n: '2-я УДАРНАЯ', at: [29.60, 59.875], from: tw('Вторую ударную') - 0.1, to: T_CH - 0.1, ours: true}, {n: '2-я УДАРНАЯ', at: [29.59, 59.862], from: T14 + 0.2, to: T_RING + 0.2, ours: true}, {n: '42-я АРМИЯ', at: [30.23, 59.84], from: tw('Сорок вторая') - 0.1, to: T_RING + 0.2, ours: true},
  {n: 'НЕМЦЫ', at: [30.02, 59.835], from: T_RING + 0.1, to: T_GUN + 0.2, ours: false},
];

export type Call =
  | {k: 'counter'; from: number; to: number; n: number; text: string; y?: number; plus?: boolean; pre?: string; suf?: string}
  | {k: 'stamp'; from: number; to: number; text: string; y?: number; rot?: number; color?: string; size?: number}
  | {k: 'card'; from: number; to: number; who?: string; name: string; text: string; y?: number; portrait?: string}
  | {k: 'title'; from: number; to: number; a: string; b: string; y?: number}
  | {k: 'live'; from: number; to: number; text: string; y?: number; m: 'gap' | 'coast'}
  | {k: 'tally'; from: number; to: number; y?: number}
  | {k: 'months'; from: number; to: number; y?: number}
  | {k: 'cargo'; from: number; to: number; y?: number};
const RED = '#FF5A4D', W_ = '#FFFFFF', GR = '#C9CED8', BL = '#8CC4FF';
const Y = 470;
const st = (from: number, to: number, text: string, color: string, o: {rot?: number; size?: number; y?: number} = {}): Call => ({k: 'stamp', from, to, text, color, y: Y, rot: -3, size: 70, ...o});
const ti = (from: number, to: number, a: string, b: string): Call => ({k: 'title', from, to, a, b, y: 430});
const CALLS_RAW: Call[] = [
  // ── хук ──
  ti(0.05, tw('Впереди') - 0.1, 'В КОЛЬЦЕ', 'У САМОГО ЛЕНИНГРАДА'),
  st(tw('Впереди') - 0.05, tw('за спиной') - 0.05, 'ВПЕРЕДИ — НЕМЦЫ', GR), st(tw('за спиной') - 0.05, tw('Восемьсот') - 0.1, 'ЗА СПИНОЙ — МОРЕ', BL, {rot: 3}),
  {k: 'counter', from: tw('Восемьсот') - 0.1, to: tw('А потом') - 0.1, n: 850, text: 'ДНЕЙ В ОКРУЖЕНИИ', y: 430},
  st(tw('А потом') + 0.1, tw('Как ее') - 0.1, 'УДАР ЦЕЛОЙ АРМИИ', RED), st(tw('Как ее') - 0.05, T_RW - 0.4, 'КАК СПРЯТАЛИ АРМИЮ?', C.accent, {rot: 3, size: 68}),
  // ── второе кольцо ──
  ti(T_RW - 0.05, tw('у Петергофа', 0, 'e') + 0.1, 'СЕНТЯБРЬ 1941', 'НЕМЦЫ ВЫХОДЯТ К ЗАЛИВУ'),
  st(tw('и отрезают') - 0.05, tw('Вокруг города') - 0.1, '8-Я АРМИЯ ОТРЕЗАНА', RED, {rot: 3}), st(tw('уже замкнулось') - 0.1, tw('а здесь') - 0.05, 'КОЛЬЦО № 1: ЛЕНИНГРАД', W_), st(tw('а здесь') + 0.05, tw('Блокада внутри') - 0.1, 'КОЛЬЦО № 2: ОРАНИЕНБАУМ', C.accent, {rot: 3}),
  ti(tw('Блокада внутри') - 0.05, tw('Шестьдесят пять') - 0.1, 'БЛОКАДА', 'ВНУТРИ БЛОКАДЫ'),
  {k: 'live', from: tw('Шестьдесят пять') - 0.05, to: tw('Немцы пытаются') - 0.1, text: 'БЕРЕГ ПЛАЦДАРМА', m: 'coast', y: 430},
  // ── штурм ──
  st(tw('форт') - 0.1, tw('его тяжелые') - 0.1, 'ФОРТ «КРАСНАЯ ГОРКА»', C.accent, {rot: 3}),
  st(tw('до любого'), tw('Кронштадт корабли') - 0.1, 'ВЕСЬ ФРОНТ ПОД ОГНЁМ', RED), {k: 'tally', from: tw('батальон морской') - 0.1, to: tw('К концу') - 0.1, y: 430},
  st(tw('штурм') - 0.1, tw('хлеб') - 0.1, 'ШТУРМ ОТБИТ', C.accent, {rot: 3}),
  // ── снабжение ──
  st(tw('хлеб') - 0.05, T_SUM - 0.1, 'НУЖНЫ ХЛЕБ И СНАРЯДЫ', W_, {size: 64}), ti(T_SUM - 0.05, T_WIN - 0.1, 'ЛЕТОМ', 'НА БАРЖАХ'), ti(T_WIN - 0.05, tw('Тридцать семь') - 0.1, 'ЗИМОЙ', 'ПО ЛЬДУ ЗАЛИВА'),
  {k: 'counter', from: tw('Тридцать семь') - 0.05, to: tw('Эту трассу') - 0.1, n: 37, text: 'КИЛОМЕТРОВ ПО ЛЬДУ', y: 430},
  // ── пауза ──
  {k: 'months', from: T_2Y - 0.05, to: T_WAIT - 0.1, y: 430}, st(tw('ждут большого') - 0.1, tw('А командующий') - 0.1, 'ЖДУТ УДАРА ЗДЕСЬ', GR), {k: 'card', from: tw('А командующий') + 0.1, to: T_NOV - 0.15, who: 'Г', name: 'ЛЕОНИД ГОВОРОВ · КОМАНДУЮЩИЙ ФРОНТОМ', text: 'Решает бить с пятачка', portrait: 'govorov', y: 470},
  // ── переброска ──
  ti(T_NOV - 0.05, tw('Вторую ударную') - 0.2, 'НОЯБРЬ 1943', 'АРМИЮ ВЕЗУТ ПО МОРЮ'), st(tw('немецкие наблюдатели') - 0.1, tw('видят весь') - 0.05, 'НАБЛЮДАТЕЛИ НА ЦЕРКВИ', GR, {size: 62}), st(tw('видят весь'), T_NIGHT - 0.1, 'ВИДЕН ВЕСЬ ЗАЛИВ', RED, {rot: 3}),
  st(T_NIGHT + 0.1, tw('без радиосвязи') - 0.05, 'ТОЛЬКО НОЧЬЮ', C.accent), st(tw('без радиосвязи'), T_DAY - 0.05, 'РАДИО МОЛЧИТ', W_, {rot: 3}),
  st(T_DAY + 0.05, tw('будто плацдарм') - 0.05, 'ДНЁМ — ОБРАТНО', W_), st(tw('будто плацдарм'), T_CARGO - 0.1, 'МНИМАЯ ЭВАКУАЦИЯ', C.accent, {rot: 3}), {k: 'cargo', from: T_CARGO - 0.05, to: T14 - 0.15, y: 430},
  // ── удар ──
  ti(T14 - 0.05, tw('Вторая ударная бьет') - 0.1, '14 ЯНВАРЯ 1944', '«ЯНВАРСКИЙ ГРОМ»'), {k: 'card', from: tw('Вторая ударная бьет') - 0.05, to: tw('и прорывает') - 0.1, who: 'Ф', name: 'ИВАН ФЕДЮНИНСКИЙ · 2-Я УДАРНАЯ', text: 'Бьёт с плацдарма', portrait: 'fedyuninsky', y: 470},
  {k: 'live', from: tw('навстречу') + 0.1, to: T_MEET + 0.15, text: 'МЕЖДУ АРМИЯМИ', m: 'gap', y: 430}, st(T_MEET + 0.2, T_RING + 0.6, 'ВСТРЕЧА У РОПШИ', C.accent, {rot: 3}), st(T_RING + 0.65, T_GUN - 0.1, 'В КОЛЬЦЕ — НЕМЦЫ', RED),
  {k: 'counter', from: tw('восемьдесят пять') - 0.1, to: T_SHELL - 0.1, n: 85, text: 'ТЯЖЁЛЫХ ОРУДИЙ ЗАХВАЧЕНО', y: 430}, st(T_SHELL + 0.1, T27 - 0.2, '> 2 ЛЕТ ОБСТРЕЛОВ', RED, {rot: 3}),
  ti(T27 - 0.05, T_NO - 0.1, '27 ЯНВАРЯ 1944', 'САЛЮТ НАД НЕВОЙ'), st(T_NO + 0.05, FIN_T - 0.15, 'БЛОКАДЫ БОЛЬШЕ НЕТ', C.accent, {size: 68}),
];

// ── стрелки ──
export type Path = {from: number; to: number; pts: LL[]; color: string; dur: number; arrow?: boolean; w?: number; dash?: string; x?: boolean; tl?: TLs};
const GRY = '#B8BFCC', OUR = '#FF6A5A';
const P = (from: number, to: number, pts: LL[], color: string, dur: number, w = 15, o: Partial<Path> = {}): Path => ({from, to, pts, color, dur, arrow: true, w, ...o});
export const PATHS: Path[] = [
  P(tw('ударила') - 0.2, T_RW - 0.9, AR_HOOK, OUR, 1.2, 18), ...AR_GULF.map((p, i) => P(tw('Немцы выходят') - 0.1 + i * 0.3, tw('Вокруг города') + 0.2, p, GRY, 1.5, 15)), ...AR_PUSH.map((p, i) => P(tw('Немцы пытаются') + 0.1 + i * 0.25, tw('достают') + 0.2, p, GRY, 1.2, 14)),
  ...['у Мги', 'у Пулкова', 'у Колпина'].map((w, i) => P(tw(w) - 0.15, tw('решает бить') - 0.4, AR_EXP[i], '#FFFFFF', 0.6, 11, {dash: '18 11'})),
  P(tw('решает бить') + 0.1, T_NOV - 0.1, AR_HOOK, '#FFC531', 1.1, 13, {dash: '20 12'}), P(tw('Вторая ударная бьет') + 0.2, T_RING + 0.2, AR_ORB, OUR, 3.4, 17, {tl: [ph(tw('Вторая ударная бьет') + 0.2, 0), ph(tw('оборону', 0, 'e') + 0.2, 0.5), ph(T19 - 0.2, 0.58), ph(T_MEET, 1), ph(9999, 1)]}), P(tw('Вторая ударная бьет') + 0.7, T19 + 0.4, AR_ORB2, OUR, 2.4, 12), P(tw('навстречу') + 0.1, T_RING + 0.2, AR_PUL, OUR, 4.4, 17, {tl: [ph(tw('навстречу') + 0.1, 0), ph(tw('Сорок вторая', 0, 'e') + 0.4, 0.5), ph(T19 - 0.2, 0.54), ph(T_MEET, 1), ph(9999, 1)]}),
];
export type Marker = {from: number; to: number; at: [number, number]; label: string; color?: string; side?: 'right' | 'left'; below?: boolean};
const WH = '#FFFFFF', AMB = '#FFC531';
export const MARKERS: Marker[] = [
  {from: 0.1, to: END, at: CITY.leningrad, label: 'ЛЕНИНГРАД', color: AMB, side: 'right'}, {from: 0.1, to: END, at: CITY.oranienbaum, label: 'ОРАНИЕНБАУМ', color: WH, side: 'left'},
  {from: tw('к Финскому'), to: T_GUN + 0.1, at: CITY.peterhof, label: 'ПЕТЕРГОФ', color: GR, side: 'right'}, {from: T_SHELL - 0.1, to: END, at: CITY.peterhof, label: 'ПЕТЕРГОФ', color: WH, side: 'right'},
  {from: tw('форт') - 0.2, to: tw('батальон') + 0.4, at: CITY.gorka, label: 'КРАСНАЯ ГОРКА', color: AMB, side: 'right'}, {from: tw('Кронштадт корабли') - 0.1, to: tw('батальон морской') + 0.2, at: CITY.kronstadt, label: 'КРОНШТАДТ', color: WH, side: 'left'}, {from: tw('через Кронштадт') - 0.8, to: T_WAIT, at: CITY.kronstadt, label: 'КРОНШТАДТ', color: WH, side: 'left'}, {from: T_NOV, to: T14 + 1, at: CITY.kronstadt, label: 'КРОНШТАДТ', color: WH, side: 'left'},
  {from: T_SUM, to: T_WAIT - 0.6, at: CITY.lisy, label: 'ЛИСИЙ НОС', color: WH, side: 'right'}, {from: T_NOV + 0.6, to: T14, at: CITY.lisy, label: 'ЛИСИЙ НОС', color: WH, side: 'right'},
  {from: tw('у Мги') - 0.1, to: tw('решает бить'), at: CITY.mga, label: 'МГА', color: GR, side: 'right'}, {from: tw('у Пулкова') - 0.1, to: tw('решает бить'), at: CITY.pulkovo, label: 'ПУЛКОВО', color: GR, side: 'left'}, {from: tw('у Колпина') - 0.1, to: tw('решает бить'), at: CITY.kolpino, label: 'КОЛПИНО', color: GR, side: 'right'},
  {from: tw('от Пулковских') - 0.1, to: T27, at: CITY.pulkovo, label: 'ПУЛКОВО', color: WH, side: 'right'}, {from: T15, to: T_GUN + 0.3, at: CITY.ropsha, label: 'РОПША', color: AMB, side: 'left', below: true},
];

// ── фото-плашки ──
export type Plate = {pos?: string; fit?: 'contain'; from: number; to: number; img: string; cap: string; rot: number; shift?: number};
const PLATES_RAW: Plate[] = [
  {from: tw('Немцы пытаются') - 0.05, to: tw('Но в центре') - 0.1, img: 'marines', cap: 'МОРСКАЯ ПЕХОТА', rot: -1.2},
  {from: tw('его тяжелые') - 0.05, to: tw('до любого') - 0.1, img: 'gorka', cap: 'ФОРТ «КРАСНАЯ ГОРКА», НАШИ ДНИ', rot: 1.2},
  {from: tw('корабли и') + 0.2, to: tw('один батальон') - 0.1, img: 'train', cap: 'МОРЯКИ НА БРОНЕПОЕЗДЕ', rot: -1.2},
  {from: tw('Эту трассу') - 0.05, to: T_2Y - 0.15, img: 'iceroad', cap: 'ПОЛУТОРКА НА ЛЬДУ', rot: 1.2},
  {from: tw('Вторую ударную') - 0.1, to: T_CH - 0.15, img: 'loading', cap: 'ПОГРУЗКА НА БАРЖИ, 1943', rot: -1.2},
  {from: tw('и прорывает') - 0.05, to: tw('навстречу') - 0.05, img: 'attack', cap: 'НАСТУПЛЕНИЕ, ЯНВАРЬ 1944', rot: 1.2},
  {from: T_GUN - 0.05, to: T_SHELL - 0.1, img: 'guns44', cap: 'ЗАХВАЧЕННЫЕ НЕМЕЦКИЕ ОРУДИЯ', rot: -1.2},
  {from: T_NO - 0.05, to: FIN_T - 0.15, img: 'palace', cap: 'ПЕТЕРГОФ ПОСЛЕ ОСВОБОЖДЕНИЯ', rot: 1.2},
];
export const PLATES: Plate[] = PLATES_RAW.map((p, i, a) => (i < a.length - 1 ? {...p, to: Math.min(p.to, a[i + 1].from - 0.15)} : p));

// выноски, которые по времени и месту пересекаются с фото-плашкой (y 440–905), уезжают под плашку
export const CALL_H = (c: Call) => (c.k === 'counter' ? 260 : c.k === 'stamp' ? 130 : c.k === 'live' ? 230 : c.k === 'tally' ? 330 : c.k === 'months' ? 330 : c.k === 'cargo' ? 460 : 190);
export const CALLS: Call[] = CALLS_RAW.map(c => {
  const y0 = (c as any).y ?? Y;
  const hit = PLATES.some(p => Math.min(p.to, c.to) - Math.max(p.from, c.from) > 0.05 && y0 < 915 && y0 + CALL_H(c) > 440);
  return hit && (c.k === 'counter' || c.k === 'stamp') ? ({...c, y: c.k === 'counter' ? 905 : 930} as Call) : c;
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
