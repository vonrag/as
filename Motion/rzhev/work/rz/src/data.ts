import {C} from './theme';
import words from './audio-words.json';
import {project, CITY, MAP_W, LL, TIP, W33, W_VAZ, W_BEL, W_LUC, AR_HOOK, AR_TO_MOSCOW, AR_KAL, AR_ZAP, AR_CUT1, AR_CUT2, AR_33, AR_CLOSE, AR_OUT, AR_SUM, AR_STAL, AR_MARS_E, AR_MARS_W, AR_MARS_L, AR_CUTOFF, AR_LEAVE} from './geo';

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

export type Cam = {t: number; at: [number, number]; z: number};
const BASE_S = 1080 / MAP_W;
// ── опорные моменты ──
export const T_RW = tw('Январь');
export const T1 = tw('Восьмого'), T2 = tw('Тридцатое'), T3 = tw('Двадцать пятое'), T4 = tw('И все же');
export const FIN_T = tw('Солдаты запомнят');
export const FIN2_T = tw('Цена была');
export const FIN3_T = tw('Но на Москву');
// ── камера ──
const OV: LL = [35.25, 56.0];        // выступ и Москва
const SAL: LL = [34.55, 55.9];       // весь выступ
const HK: LL = [34.75, 56.3];         // хук: город ниже счётчика
const EFR: LL = [34.85, 55.11];
const RZ: LL = [34.33, 56.27];
const CAM_RAW: Cam[] = [
  {t: 0, at: HK, z: 2.75}, {t: tw('Как') - 0.2, at: HK, z: 2.5}, {t: tw('держать Ржев') + 0.4, at: OV, z: 2.0}, {t: T_RW - 0.2, at: OV, z: 1.95},
  {t: tw('Немцев только') + 0.2, at: [36.0, 56.2], z: 2.45}, {t: tw('но под') + 0.2, at: [35.7, 56.05], z: 2.5}, {t: tw('На карте') + 1.2, at: OV, z: 2.05}, {t: tw('Внутри') - 0.2, at: [35.5, 56.0], z: 2.15},
  {t: tw('Внутри') + 1.2, at: [34.9, 55.88], z: 2.8}, {t: T1 - 0.2, at: [34.9, 55.9], z: 2.65},
  {t: tw('Калининский') + 0.2, at: [34.95, 56.15], z: 2.35}, {t: tw('Выступ хотят') - 0.2, at: [34.9, 56.1], z: 2.4}, {t: tw('Выступ хотят') + 1.0, at: [34.5, 55.9], z: 3.1},
  {t: tw('Тридцать третья') + 1.2, at: EFR, z: 5.6}, {t: tw('Два с половиной') - 0.2, at: EFR, z: 6.4}, {t: tw('В апреле') + 0.4, at: [34.75, 55.09], z: 7.4}, {t: tw('плен') + 0.1, at: [34.75, 55.08], z: 7.2},
  {t: T2 + 1.2, at: [34.45, 56.2], z: 4.2}, {t: tw('Немецкой девятой') - 0.2, at: [34.45, 56.24], z: 4.5},
  {t: tw('траншеи') - 0.2, at: [34.35, 56.3], z: 8.5}, {t: tw('неделями', 0, 'e'), at: [34.34, 56.31], z: 9.6}, {t: tw('Осенью') + 0.8, at: RZ, z: 11.5}, {t: T3 - 0.4, at: RZ, z: 12.2},
  {t: T3 + 1.6, at: [35.15, 55.9], z: 2.2}, {t: tw('а здесь') - 0.2, at: [35.15, 55.9], z: 2.25}, {t: tw('операция') + 0.6, at: [33.72, 56.0], z: 3.8}, {t: tw('Через три') - 0.2, at: [33.7, 55.98], z: 4.1},
  {t: tw('Зато') - 0.2, at: [33.72, 55.98], z: 3.9}, {t: tw('Зато') + 1.4, at: [35.15, 55.9], z: 2.3}, {t: T4 - 0.2, at: [35.1, 55.9], z: 2.35},
  {t: tw('После Сталинграда'), at: SAL, z: 2.7}, {t: tw('Третьего марта') - 0.3, at: SAL, z: 2.9}, {t: tw('Третьего марта') + 1.4, at: [34.33, 56.37], z: 6.5}, {t: tw('Фронт отодвигается') - 0.3, at: [34.33, 56.36], z: 7},
  {t: tw('Фронт отодвигается') + 1.5, at: [35.3, 55.95], z: 2.0}, {t: LAST_E + 6, at: [35.3, 56.1], z: 1.88},
];
const ZOOM_RATE = 1.3, PAN_RATE = 240, MIN_GAP = 0.15;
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

// ── календарь: время ролика → дата; метка — день битвы (1 = 8 января 1942) ──
const D = (y: number, m: number, d: number) => Date.UTC(y, m - 1, d) / 86400000;
const START = D(1942, 1, 8);
const ANCH: [number, number][] = [
  [0, D(1942, 1, 8)], [T1 - 0.1, D(1942, 1, 8)], [tw('Калининский'), D(1942, 1, 8)], [tw('Выступ хотят'), D(1942, 1, 20)], [tw('прорывается'), D(1942, 2, 1)], [tw('немцы закрывают'), D(1942, 2, 3)], [tw('Два с половиной'), D(1942, 2, 5)],
  [tw('В апреле') - 0.1, D(1942, 4, 12)], [tw('раненый'), D(1942, 4, 18)], [T2 - 0.3, D(1942, 4, 19)], [T2 + 0.3, D(1942, 7, 30)], [tw('Немецкой девятой'), D(1942, 8, 4)], [tw('За каждую'), D(1942, 8, 8)],
  [tw('неделями', 0, 'e'), D(1942, 8, 21)], [tw('Осенью'), D(1942, 9, 10)], [tw('на окраинах'), D(1942, 9, 21)], [tw('но город'), D(1942, 10, 1)], [T3 - 0.4, D(1942, 10, 1)], [T3 + 0.3, D(1942, 11, 25)], [tw('Удары'), D(1942, 11, 25)],
  [tw('Но прорвавшиеся'), D(1942, 11, 29)], [tw('Через три'), D(1942, 12, 7)], [tw('останавливают'), D(1942, 12, 20)], [T4 - 0.2, D(1942, 12, 22)], [T4 + 0.8, D(1943, 2, 10)], [tw('в марте') - 0.1, D(1943, 2, 27)], [tw('в марте') + 0.2, D(1943, 3, 1)],
  [tw('Модель сам'), D(1943, 3, 1)], [tw('Третьего марта') - 0.3, D(1943, 3, 2)], [tw('Третьего марта'), D(1943, 3, 3)], [tw('Фронт отодвигается'), D(1943, 3, 4)], [tw('километров', 0, 'e') + 0.4, D(1943, 3, 31)], [999, D(1943, 3, 31)],
];
const MONTHS = ['ЯНВАРЯ', 'ФЕВРАЛЯ', 'МАРТА', 'АПРЕЛЯ', 'МАЯ', 'ИЮНЯ', 'ИЮЛЯ', 'АВГУСТА', 'СЕНТЯБРЯ', 'ОКТЯБРЯ', 'НОЯБРЯ', 'ДЕКАБРЯ'];
export function dateAt(t: number) {
  if (t < T_RW - 0.2) return {text: '1942–1943', year: 'РЖЕВ', tag: '14 МЕСЯЦЕВ', day: START};
  if (t < T1 - 0.1) return {text: 'ЯНВАРЬ', year: '1942', tag: 'ГОД', day: START};
  let v = ANCH[ANCH.length - 1][1];
  for (let i = 0; i < ANCH.length - 1; i++) {
    const [t0, d0] = ANCH[i], [t1, d1] = ANCH[i + 1];
    if (t >= t0 && t < t1) { v = d0 + (d1 - d0) * (t - t0) / (t1 - t0); break; }
  }
  const day = Math.floor(v + 1e-6), dt = new Date(day * 86400000);
  return {text: `${dt.getUTCDate()} ${MONTHS[dt.getUTCMonth()]}`, year: String(dt.getUTCFullYear()), tag: `ДЕНЬ ${day - START + 1}`, day};
}

const ph = (t: number, f: number) => ({t, f});
type TLs = {t: number; f: number}[];
// фазы фронта (см. geo.ts)
export const FRONT_TL: TLs = [
  ph(0, 3), ph(T_RW - 0.2, 3), ph(T_RW + 0.9, 0), ph(tw('Немцев только') - 0.1, 0), ph(tw('столицы', 0, 'e') + 0.6, 1), ph(T1 + 0.6, 1), ph(tw('Выступ хотят') + 0.6, 2), ph(T2 - 0.4, 2), ph(T2 + 1.0, 3),
  ph(tw('Немецкой девятой'), 3), ph(tw('на окраинах') + 0.6, 4), ph(tw('Модель сам') - 0.1, 4), ph(tw('в Ржев', 0, 'e') + 0.3, 5), ph(tw('Фронт отодвигается') + 0.4, 5), ph(tw('километров', 0, 'e') + 0.3, 6), ph(9999, 6),
];
// прорывы: 33-я армия и три удара «Марса»
export const W33_TL: TLs = [ph(0, 0), ph(tw('прорывается') - 0.6, 0), ph(tw('самому городу', 0, 'e'), 1), ph(tw('немцы закрывают') + 0.1, 1), ph(tw('спиной', 0, 'e') + 0.3, 2), ph(tw('Два с половиной') + 0.5, 2), ph(tw('В апреле') + 0.6, 3), ph(tw('стреляется') - 0.2, 3), ph(tw('плен', 0, 'e'), 4), ph(9999, 4)];
export const MARS_TL: TLs = [ph(0, 0), ph(tw('Удары') - 0.1, 0), ph(tw('другу', 0, 'e') + 0.3, 1), ph(tw('корпуса') - 0.2, 1), ph(tw('в окружение', 0, 'e') + 0.1, 2), ph(tw('Через три'), 2), ph(tw('останавливают', 0, 'e'), 3), ph(9999, 3)];
export const WEDGES = [
  {tl: W33_TL, ph: W33, on: [tw('прорывается') - 0.7, tw('плен', 0, 'e') + 0.1]},
  {tl: MARS_TL, ph: W_VAZ, on: [tw('Удары') - 0.2, tw('останавливают', 0, 'e') + 0.1]},
  {tl: MARS_TL, ph: W_BEL, on: [tw('Удары') - 0.2, tw('останавливают', 0, 'e') + 0.1]},
  {tl: MARS_TL, ph: W_LUC, on: [tw('Удары') - 0.2, tw('Модель сам')]},
];
const fade = (from: number, to: number, a = 0.4, b = 0.5): TLs => [ph(0, from <= 0 ? 1 : 0), ph(Math.max(0.001, from), from <= 0 ? 1 : 0), ph(Math.max(0.002, from + a), 1), ph(to - b, 1), ph(to, 0), ph(9999, 0)];
export const SAL_TL = fade(tw('огромный') - 0.3, tw('Внутри') + 0.6);
export const RAIL_TL = fade(tw('срезать') - 0.2, tw('Осенью'));
export const RAIN_TL: TLs = [ph(0, 0), ph(T2 + 1.2, 0), ph(tw('дожди'), 1), ph(tw('в грязи', 0, 'e'), 1), ph(tw('Вальтер'), 0), ph(9999, 0)];
export const SNOW_TL: TLs = [ph(0, 0), ph(T_RW, 0), ph(T_RW + 1.2, 1), ph(tw('В апреле'), 1), ph(tw('раненый'), 0), ph(T3, 0), ph(T3 + 1.0, 1), ph(T4 + 1, 1), ph(tw('Третьего марта'), 0.5), ph(tw('Из пяти'), 0), ph(9999, 0)];
export const T_TRENCH = tw('траншеи'), T_DZOT = tw('дзоты'), T_MINE = tw('минные'), T_FORT_END = T3 - 0.2;

// ── линейка «до Москвы» ──
const tlAt = (tl: TLs, t: number) => {
  let i = 0; while (i < tl.length - 1 && tl[i + 1].t <= t) i++;
  const a = tl[i], b = tl[Math.min(i + 1, tl.length - 1)];
  const u0 = b.t === a.t ? 0 : Math.min(1, Math.max(0, (t - a.t) / (b.t - a.t)));
  return {a: a.f, b: b.f, u: u0 * u0 * (3 - 2 * u0)};
};
export const tipAt = (t: number): LL => { const q = tlAt(FRONT_TL, t), A = TIP[q.a], B = TIP[q.b]; return [A[0] + (B[0] - A[0]) * q.u, A[1] + (B[1] - A[1]) * q.u]; };
const kmBetween = (a: LL, b: LL) => { const R = 6371, r = Math.PI / 180; const dl = (b[1] - a[1]) * r, dg = (b[0] - a[0]) * r * Math.cos((a[1] + b[1]) / 2 * r); return R * Math.hypot(dl, dg); };
export const gapAt = (t: number) => kmBetween(tipAt(t), CITY.moscow as LL);

// ── разрывы: сколько в секунду и где ──
type Fire = {from: number; to: number; r: number; c: LL; d: [number, number]};
export const FIRES: Fire[] = [
  {from: 0, to: 3.9, r: 5, c: [34.6, 56.25], d: [0.9, 0.2]}, {from: 2.8, to: T_RW - 0.3, r: 5, c: [35.3, 55.6], d: [0.25, 0.5]},
  {from: tw('Калининский') + 0.3, to: tw('Западный'), r: 9, c: [33.9, 56.45], d: [0.7, 0.18]}, {from: tw('Западный'), to: tw('Выступ хотят') + 0.5, r: 9, c: [36.0, 55.45], d: [0.25, 0.45]},
  {from: tw('Тридцать третья') + 0.6, to: tw('городу', 0, 'e'), r: 8, c: [34.9, 55.07], d: [0.35, 0.1]}, {from: tw('немцы закрывают'), to: tw('Два с половиной'), r: 9, c: [35.1, 55.06], d: [0.12, 0.14]},
  {from: tw('Два с половиной'), to: tw('В апреле'), r: 9, c: [34.62, 55.04], d: [0.27, 0.14]}, {from: tw('В апреле'), to: tw('раненый'), r: 7, c: [34.76, 54.94], d: [0.13, 0.07]},
  {from: T2 + 0.9, to: tw('Немецкой девятой'), r: 9, c: [34.6, 56.27], d: [0.6, 0.12]}, {from: tw('траншеи') - 0.2, to: tw('За каждую'), r: 6, c: [34.34, 56.34], d: [0.22, 0.05]},
  {from: tw('За каждую'), to: tw('Осенью') + 0.4, r: 11, c: [34.34, 56.33], d: [0.13, 0.035]}, {from: tw('Осенью') + 0.4, to: T3 - 0.4, r: 11, c: [34.35, 56.283], d: [0.12, 0.022]},
  {from: tw('Удары') - 0.1, to: tw('Через три'), r: 9, c: [34.32, 55.97], d: [0.2, 0.07]}, {from: tw('Удары') - 0.1, to: tw('Через три'), r: 9, c: [33.08, 55.67], d: [0.28, 0.09]}, {from: tw('Через три'), to: tw('останавливают'), r: 5, c: [33.7, 55.8], d: [0.6, 0.2]},
  {from: tw('Модель сам'), to: tw('Третьего марта') + 0.5, r: 5, c: [34.1, 56.15], d: [0.5, 0.12]},
];

// подписи на карте (постоянного размера)
export const LABELS: {t: string; at: LL; z: [number, number]; sz?: number; from?: number; to?: number}[] = [
  {t: 'ВОЛГА', at: [35.15, 56.56], z: [0, 99], sz: 20}, {t: 'ВОЛГА', at: [34.45, 56.235], z: [7, 99], sz: 20}, {t: 'ДНЕПР', at: [33.45, 55.0], z: [0, 6], sz: 18}, {t: 'р. ВАЗУЗА', at: [34.74, 55.93], z: [3.4, 99], sz: 17},
];
export type Ruler = {from: number; to: number; a: LL; b: LL; label?: string; dyn?: boolean};
export const RULERS: Ruler[] = [
  {from: tw('в двухстах') - 0.3, to: T_RW - 0.1, a: [34.4, 56.25], b: [37.55, 55.76], label: '200 КМ'},
  {from: tw('он смотрит') - 0.1, to: tw('Внутри') + 0.4, a: [0, 0], b: [0, 0], dyn: true},
  {from: tw('Фронт отодвигается') + 0.6, to: FIN_T - 0.1, a: [0, 0], b: [0, 0], dyn: true},
];
// плашки армий и фронтов на карте
export type Chip = {n: string; at: LL; from: number; to: number; ours: boolean};
export const CHIPS: Chip[] = [
  {n: '9-я АРМИЯ', at: [34.4, 56.0], from: tw('две немецкие') - 0.1, to: tw('Калининский') - 0.2, ours: false}, {n: '4-я АРМИЯ', at: [35.35, 55.42], from: tw('две немецкие') + 0.4, to: tw('Калининский') - 0.2, ours: false},
  {n: 'КАЛИНИНСКИЙ ФРОНТ', at: [34.55, 56.9], from: tw('Калининский') - 0.1, to: tw('Выступ хотят') + 0.4, ours: true}, {n: 'ЗАПАДНЫЙ ФРОНТ', at: [36.3, 55.9], from: tw('Западный') - 0.1, to: tw('Выступ хотят') + 0.4, ours: true},
  {n: '33-я АРМИЯ', at: [34.64, 55.04], from: tw('почти к самому'), to: tw('раненый') - 0.2, ours: true},
  {n: '9-я АРМИЯ', at: [34.05, 56.12], from: tw('девятой') - 0.1, to: tw('траншеи') - 0.2, ours: false},
];

export type Call =
  | {k: 'counter'; from: number; to: number; n: number; text: string; y?: number; plus?: boolean; pre?: string; suf?: string}
  | {k: 'stamp'; from: number; to: number; text: string; y?: number; rot?: number; color?: string; size?: number}
  | {k: 'card'; from: number; to: number; who?: string; name: string; text: string; y?: number; portrait?: string}
  | {k: 'title'; from: number; to: number; a: string; b: string; y?: number}
  | {k: 'live'; from: number; to: number; text: string; y?: number}
  | {k: 'houses'; from: number; to: number; y?: number};
const RED = '#FF5A4D';
const W_ = '#FFFFFF';
const GR = '#C9CED8';
const CALLS_RAW: Call[] = [
  // ── хук ──
  {k: 'counter', from: 0.1, to: tw('четыре') - 0.1, n: 14, text: 'МЕСЯЦЕВ БОЁВ', y: 440},
  {k: 'counter', from: tw('четыре') - 0.1, to: tw('и больше') - 0.05, n: 4, text: 'НАСТУПЛЕНИЯ', y: 440},
  {k: 'counter', from: tw('и больше'), to: tw('Как') - 0.1, n: 400000, pre: '> ', text: 'БЕЗВОЗВРАТНЫХ ПОТЕРЬ', y: 440},
  {k: 'stamp', from: tw('Как') - 0.05, to: tw('в двухстах') - 0.4, text: 'КАК ДЕРЖАЛСЯ РЖЕВ?', y: 600, rot: 3, color: C.accent, size: 66},
  // ── выступ ──
  {k: 'stamp', from: tw('под Ржевом') - 0.1, to: tw('На карте') - 0.1, text: 'РЖЕВ · ВЯЗЬМА', y: 600, rot: -3, color: GR, size: 70},
  {k: 'stamp', from: tw('огромный') - 0.1, to: tw('он смотрит') - 0.15, text: 'РЖЕВСКО-ВЯЗЕМСКИЙ ВЫСТУП', y: 600, rot: 3, color: C.accent, size: 56},
  {k: 'live', from: tw('он смотрит') - 0.1, to: tw('Внутри') - 0.1, text: 'ОТ ФРОНТА ДО МОСКВЫ'},
  {k: 'counter', from: tw('Внутри') + 0.3, to: tw('Пока они') - 0.1, n: 2, text: 'НЕМЕЦКИЕ АРМИИ', y: 425},
  {k: 'stamp', from: tw('угроза') - 0.1, to: T1 - 0.1, text: 'УГРОЗА МОСКВЕ', y: 545, rot: -3, color: RED},
  // ── первое наступление ──
  {k: 'title', from: T1 - 0.05, to: tw('Калининский') - 0.1, a: '8 ЯНВАРЯ 1942', b: 'ПЕРВОЕ НАСТУПЛЕНИЕ'},
  {k: 'stamp', from: tw('срезать') - 0.1, to: tw('Тридцать третья') - 0.1, text: 'ЦЕЛЬ — ВЯЗЬМА', y: 600, rot: 3, color: C.accent, size: 70},
  {k: 'card', from: tw('генерала') - 0.2, to: tw('немцы закрывают') - 0.15, who: 'Е', name: 'МИХАИЛ ЕФРЕМОВ · КОМАНДУЮЩИЙ 33-Й АРМИЕЙ', text: 'Прорывается к самой Вязьме', portrait: 'efremov'},
  {k: 'stamp', from: tw('немцы закрывают') - 0.1, to: tw('Два с половиной') - 0.1, text: 'БРЕШЬ ЗАКРЫТА', y: 600, rot: -3, color: RED},
  {k: 'counter', from: tw('Два с половиной') - 0.05, to: tw('В апреле') - 0.1, n: 75, pre: '≈ ', text: 'ДНЕЙ В ОКРУЖЕНИИ', y: 540},
  {k: 'stamp', from: tw('при попытке') - 0.1, to: tw('раненый') - 0.1, text: 'ПРОРЫВ К СВОИМ', y: 600, rot: 3, color: W_},
  {k: 'card', from: tw('раненый') - 0.1, to: T2 - 0.15, who: 'Е', name: 'МИХАИЛ ЕФРЕМОВ · АПРЕЛЬ 1942', text: 'Ранен. Плену предпочёл смерть', portrait: 'efremov'},
  // ── второе наступление ──
  {k: 'title', from: T2 - 0.05, to: tw('Льют') + 0.6, a: '30 ИЮЛЯ 1942', b: 'ВТОРОЕ НАСТУПЛЕНИЕ'},
  {k: 'card', from: tw('Немецкой девятой') - 0.1, to: T_TRENCH - 0.1, who: 'М', name: 'ВАЛЬТЕР МОДЕЛЬ · 9-Я АРМИЯ', text: 'Мастер обороны', portrait: 'model'},
  {k: 'stamp', from: T_TRENCH - 0.1, to: tw('За каждую') - 0.1, text: 'ТРАНШЕИ · ДЗОТЫ · МИНЫ', y: 600, rot: -3, color: W_, size: 58},
  {k: 'counter', from: tw('За каждую') - 0.1, to: tw('Осенью') - 0.1, n: 20, pre: '≈ ', text: 'ДНЕЙ — ЗА ДЕРЕВНЮ ПОЛУНИНО', y: 540},
  {k: 'stamp', from: tw('но город') - 0.1, to: T3 - 0.2, text: 'ГОРОД НЕ ВЗЯТ', y: 600, rot: 3, color: RED},
  // ── «Марс» ──
  {k: 'title', from: T3 - 0.05, to: tw('Под Сталинградом') - 0.1, a: '25 НОЯБРЯ 1942', b: 'ТРЕТЬЕ НАСТУПЛЕНИЕ'},
  {k: 'stamp', from: tw('Под Сталинградом') - 0.05, to: tw('а здесь') - 0.05, text: 'СТАЛИНГРАД: КОЛЬЦО ЗАМКНУТО', y: 600, rot: -3, color: C.accent, size: 50},
  {k: 'title', from: tw('операция') - 0.1, to: tw('Удары') - 0.1, a: 'ОПЕРАЦИЯ', b: '«МАРС»'},
  {k: 'stamp', from: tw('Но прорвавшиеся') - 0.1, to: tw('Через три') - 0.1, text: 'КОРПУСА В ОКРУЖЕНИИ', y: 535, rot: 3, color: RED, size: 62},
  {k: 'stamp', from: tw('Через три') - 0.1, to: tw('Зато') - 0.1, text: '20 ДЕКАБРЯ · ОСТАНОВЛЕНО', y: 555, rot: -3, color: W_, size: 56},
  {k: 'stamp', from: tw('танковые дивизии') - 0.1, to: T4 - 0.1, text: 'РЕЗЕРВЫ СКОВАНЫ', y: 600, rot: 3, color: C.accent, size: 66},
  // ── отход ──
  {k: 'title', from: tw('выступ исчезает') - 0.1, to: tw('После Сталинграда') + 0.6, a: 'ФЕВРАЛЬ 1943', b: 'ПЛАН «БЮФФЕЛЬ»'},
  {k: 'stamp', from: tw('не хватает') - 0.1, to: tw('в марте') - 0.15, text: 'НЕТ СИЛ ДЕРЖАТЬ ВЫСТУП', y: 600, rot: -3, color: GR, size: 58},
  {k: 'title', from: tw('в марте') - 0.1, to: tw('Третьего марта') - 0.15, a: 'МАРТ 1943', b: 'МОДЕЛЬ ОТХОДИТ'},
  {k: 'houses', from: tw('Из пяти') - 0.1, to: tw('Фронт отодвигается') - 0.1},
  {k: 'live', from: tw('Фронт отодвигается') - 0.05, to: FIN_T - 0.1, text: 'ОТ ФРОНТА ДО МОСКВЫ'},
];

// ── стрелки ──
export type Path = {from: number; to: number; pts: LL[]; color: string; dur: number; arrow?: boolean; w?: number; dash?: string; x?: boolean};
const GRY = '#B8BFCC', OUR = '#FF6A5A';
const END = LAST_E + 6;
export const PATHS: Path[] = [
  ...AR_HOOK.map((pts, i) => ({from: tw('четыре') - 0.1 + i * 0.28, to: tw('Как') - 0.2, pts, color: OUR, dur: 0.7, arrow: true, w: 16})),
  {from: tw('он смотрит'), to: tw('Внутри') + 0.2, pts: AR_TO_MOSCOW, color: GRY, dur: 1.0, arrow: true, w: 14},
  {from: tw('Калининский') + 0.2, to: tw('Тридцать третья'), pts: AR_KAL, color: OUR, dur: 1.8, arrow: true, w: 15},
  {from: tw('Западный') - 0.1, to: tw('Тридцать третья'), pts: AR_ZAP, color: OUR, dur: 1.4, arrow: true, w: 15},
  {from: tw('Выступ хотят') + 0.2, to: tw('Тридцать третья') + 0.4, pts: AR_CUT1, color: '#FFC531', dur: 1.2, arrow: true, w: 10, dash: '20 12'},
  {from: tw('Выступ хотят') + 0.5, to: tw('Тридцать третья') + 0.4, pts: AR_CUT2, color: '#FFC531', dur: 1.2, arrow: true, w: 10, dash: '20 12'},
  {from: tw('Ефремова') - 0.1, to: tw('немцы закрывают') - 0.1, pts: AR_33, color: OUR, dur: 2.2, arrow: true, w: 14},
  ...AR_CLOSE.map((pts, i) => ({from: tw('немцы закрывают') - 0.1 + i * 0.15, to: tw('В апреле'), pts, color: GRY, dur: 1.2, arrow: true, w: 16})),
  {from: tw('при попытке') - 0.1, to: T2 - 0.6, pts: AR_OUT, color: OUR, dur: 1.6, arrow: true, w: 12, dash: '16 10'},
  ...AR_SUM.map((pts, i) => ({from: T2 + 1.0 + i * 0.3, to: tw('Немецкой девятой') + 0.4, pts, color: OUR, dur: 1.4, arrow: true, w: 15})),
  {from: tw('Под Сталинградом') - 0.1, to: tw('операция'), pts: AR_STAL, color: '#FFC531', dur: 1.2, arrow: true, w: 12, dash: '22 14'},
  {from: tw('Удары') - 0.1, to: tw('Через три'), pts: AR_MARS_E, color: OUR, dur: 2.4, arrow: true, w: 15}, {from: tw('Удары') + 0.2, to: tw('Через три'), pts: AR_MARS_W, color: OUR, dur: 2.4, arrow: true, w: 15},
  {from: tw('с двух') + 0.1, to: tw('Через три'), pts: AR_MARS_L, color: OUR, dur: 1.6, arrow: true, w: 11},
  ...AR_CUTOFF.map((pts, i) => ({from: tw('корпуса') - 0.1 + i * 0.12, to: tw('останавливают'), pts, color: GRY, dur: 0.9, arrow: true, w: 13})),
  {from: tw('Зато') + 0.8, to: T4 + 0.3, pts: AR_STAL, color: GRY, dur: 1.4, arrow: true, w: 13, dash: '22 14', x: true},
  ...AR_LEAVE.map((pts, i) => ({from: tw('Модель сам') - 0.1 + i * 0.2, to: tw('Третьего марта') + 0.4, pts, color: GRY, dur: 1.5, arrow: true, w: 15})),
];
export type Marker = {from: number; to: number; at: [number, number]; label: string; color?: string; side?: 'right' | 'left'};
const WH = '#FFFFFF', AMB = '#FFC531';
const M_FREE = tw('в Ржев') + 0.1;
export const MARKERS: Marker[] = [
  {from: 0.2, to: M_FREE, at: CITY.rzhev, label: 'РЖЕВ', color: WH, side: 'left'}, {from: M_FREE, to: END, at: CITY.rzhev, label: 'РЖЕВ', color: AMB, side: 'left'},
  {from: tw('держать Ржев') - 0.6, to: T2 + 0.2, at: CITY.vyazma, label: 'ВЯЗЬМА', color: WH, side: 'left'}, {from: T3 + 0.8, to: tw('операция') + 0.2, at: CITY.vyazma, label: 'ВЯЗЬМА', color: WH, side: 'left'}, {from: tw('Зато') + 1.0, to: END, at: CITY.vyazma, label: 'ВЯЗЬМА', color: WH, side: 'left'},
  {from: 0.2, to: END, at: CITY.moscow, label: 'МОСКВА', color: AMB, side: 'left'},
  {from: T2 + 0.6, to: tw('Осенью'), at: CITY.zubtsov, label: 'ЗУБЦОВ', color: WH, side: 'right'}, {from: tw('За каждую') - 0.1, to: tw('Осенью') + 0.3, at: CITY.polunino, label: 'ПОЛУНИНО', color: AMB, side: 'right'},
  {from: tw('операция') - 0.2, to: tw('Зато') + 0.4, at: CITY.bely, label: 'БЕЛЫЙ', color: WH, side: 'left'}, {from: tw('операция') - 0.2, to: tw('Зато') + 0.4, at: CITY.sychevka, label: 'СЫЧЁВКА', color: WH, side: 'right'},
];
export const POINTERS: {from: number; to: number; at: LL; text: string}[] = [
  {from: tw('Под Сталинградом'), to: tw('операция'), at: [36.85, 55.15], text: 'СТАЛИНГРАД ↘'}, {from: tw('Зато') + 1.0, to: T4, at: [36.75, 55.15], text: 'К СТАЛИНГРАДУ ↘'},
];

// ── фото-плашки ──
export type Plate = {pos?: string; fit?: 'contain'; from: number; to: number; img: string; cap: string; rot: number; shift?: number};
const PLATES_RAW: Plate[] = [
  {from: tw('Немцев только') - 0.05, to: tw('под Ржевом') - 0.15, img: 'winter', cap: 'НАСТУПЛЕНИЕ ПОД МОСКВОЙ · ЗИМА 1941–42', rot: -1.2},
  {from: tw('танки и') - 0.2, to: tw('Немецкой девятой') - 0.15, img: 'mud', cap: 'РАСПУТИЦА · ЛЕТО 1942', rot: 1.2},
  {from: tw('Осенью') - 0.05, to: tw('но город') - 0.15, img: 'street', cap: 'БОИ ЗА РЖЕВ · ОСЕНЬ 1942', rot: -1.2},
  {from: tw('Удары') - 0.05, to: tw('Но прорвавшиеся') - 0.15, img: 'mars', cap: 'ОПЕРАЦИЯ «МАРС» · ДЕКАБРЬ 1942', rot: 1.2},
  {from: tw('Третьего марта') - 0.1, to: tw('Из пяти') - 0.15, img: 'ruins', cap: 'ОСВОБОЖДЁННЫЙ РЖЕВ · МАРТ 1943', rot: -1.2},
];
export const PLATES: Plate[] = PLATES_RAW.map((p, i, a) => (i < a.length - 1 ? {...p, to: Math.min(p.to, a[i + 1].from - 0.15)} : p));

// выноски, которые по времени и месту пересекаются с фото-плашкой (y 440–980), уезжают под плашку
const CALL_H = (c: Call) => (c.k === 'counter' ? 260 : c.k === 'stamp' ? 180 : c.k === 'houses' ? 420 : 170);
export const CALLS: Call[] = CALLS_RAW.map(c => {
  const y0 = (c as any).y ?? (c.k === 'card' ? 560 : c.k === 'stamp' ? 640 : 560);
  const hit = PLATES.some(p => Math.min(p.to, c.to) - Math.max(p.from, c.from) > 0.05 && y0 < 915 && y0 + CALL_H(c) > 440);
  return hit && (c.k === 'counter' || c.k === 'stamp') ? ({...c, y: c.k === 'counter' ? 920 : 940} as Call) : c;
});

// пока на экране фото-плашка, камера сдвигается: действие карты уходит в свободную полосу под субтитрами (px, плавная огибающая).
// Плашки ближе 5.5 с друг к другу сливаются в один интервал — карта не «качается» вверх-вниз между ними.
const SHIFT_IV: {from: number; to: number; k: number}[] = (() => {
  const iv: {from: number; to: number; k: number}[] = [];
  [...PLATES].sort((a, b) => a.from - b.from).forEach(p => {
    const k = p.shift ?? 260, last = iv[iv.length - 1];
    if (last && p.from - last.to < 5.5) { last.to = Math.max(last.to, p.to); last.k = Math.max(last.k, k); }
    else iv.push({from: p.from, to: p.to, k});
  });
  return iv;
})();
export function plateShift(t: number): number {
  let m = 0;
  for (const p of SHIFT_IV) {
    const a = Math.min(1, Math.max(0, (t - (p.from - 1.0)) / 1.4)), b = Math.min(1, Math.max(0, (p.to + 0.3 - t) / 1.4));
    const u = Math.min(a, b);
    m = Math.max(m, p.k * u * u * (3 - 2 * u));
  }
  return m;
}
