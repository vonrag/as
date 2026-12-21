import {C} from './theme';
import words from './audio-words.json';
import {project, CITY, MAP_W, LL, X_W0, X_E0, X_MEET, AR_REINF1, AR_REINF2} from './geo';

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
// ── камера ──
const CORR: LL = [31.12, 59.905];   // коридор / «бутылочное горло»
const RING: LL = [30.70, 59.90];    // город и кольцо
const BN: LL = [31.12, 59.900];
const WB: LL = [31.0, 59.902];      // правый берег Невы, пушки и лёд
const EB: LL = [31.27, 59.895];     // Волховский фронт
const MEET: LL = [31.11, 59.905];
const SHL: LL = [31.05, 59.935];
const SIN: LL = [31.09, 59.872];
const RAILV: LL = [31.18, 59.915];
const BR: LL = [31.03, 59.952];

const CAM_RAW: Cam[] = [
  {t: 0, at: CORR, z: 19}, {t: tw('коридор') - 0.2, at: CORR, z: 16}, {t: tw('Как') - 0.1, at: CORR, z: 14},
  {t: tw('Шестнадцать') + 1.0, at: RING, z: 3.6}, {t: tw('Между') - 0.2, at: RING, z: 3.9},
  {t: tw('Между') + 1.3, at: BN, z: 12}, {t: tw('Немцы называют') - 0.2, at: BN, z: 12.5}, {t: tw('укрепляют') + 0.3, at: BN, z: 14},
  {t: tw('В девять') + 0.6, at: WB, z: 17}, {t: tw('орудий') + 0.4, at: WB, z: 17.5},
  {t: tw('Через') + 0.8, at: BN, z: 12}, {t: tw('Ленинградский фронт') - 0.1, at: BN, z: 12.5},
  {t: tw('Ленинградский фронт') + 1.0, at: WB, z: 21}, {t: tw('а навстречу') - 0.1, at: WB, z: 22},
  {t: tw('а навстречу') + 1.0, at: EB, z: 16}, {t: tw('Каждый') - 0.2, at: EB, z: 16.5},
  {t: tw('Каждый') + 1.1, at: BN, z: 13}, {t: tw('десять') - 0.2, at: BN, z: 14},
  {t: tw('два', 1) + 0.2, at: MEET, z: 18}, {t: tw('Восемнадцатое') + 0.6, at: MEET, z: 24}, {t: tw('встречаются') + 0.4, at: MEET, z: 23},
  {t: tw('В тот же') + 0.9, at: SHL, z: 17}, {t: tw('Блокада прорвана') - 0.1, at: SHL, z: 16},
  {t: tw('Коридор вдоль') + 0.6, at: BN, z: 11}, {t: tw('Синявинские') - 0.1, at: BN, z: 11.5},
  {t: tw('Синявинские') + 0.8, at: SIN, z: 12.5}, {t: tw('Но за') - 0.2, at: SIN, z: 12},
  {t: tw('строят') + 0.4, at: RAILV, z: 10.5}, {t: tw('мост') - 0.1, at: RAILV, z: 11},
  {t: tw('мост') + 0.8, at: BR, z: 22}, {t: tw('Седьмого') - 0.2, at: BR, z: 20},
  {t: tw('приходит') + 0.4, at: [30.88, 59.955], z: 8}, {t: tw('Цена') - 0.3, at: [30.68, 59.955], z: 5.2},
  {t: tw('Цена') + 1.0, at: BN, z: 9}, {t: tw('Полностью') - 0.2, at: BN, z: 9.5},
  {t: tw('Полностью') + 1.0, at: RING, z: 3.4}, {t: tw('Но с') - 0.1, at: RING, z: 3.6},
  {t: tw('Но с') + 1.2, at: CORR, z: 10}, {t: LAST_E + 6, at: CORR, z: 9},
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

// ── календарь: время ролика → дата (ДЕНЬ блокады: 1 = 8 сентября 1941) ──
const D = (m: number, d: number, y = 1943) => Date.UTC(y, m - 1, d) / 86400000;
const START = D(9, 8, 1941);
export const T_RW = tw('Шестнадцать');
export const T_MEET = tw('встречаются');
const ANCH: [number, number][] = [
  [0, D(1, 18)], [T_RW - 0.3, D(1, 18)], [T_RW + 0.3, D(1, 11)], [tw('Двенадцатое') - 0.2, D(1, 11)], [tw('Двенадцатое') + 0.3, D(1, 12)],
  [tw('Каждый'), D(1, 13)], [tw('десять'), D(1, 15)], [tw('два', 1), D(1, 17)], [tw('Восемнадцатое'), D(1, 18)], [tw('Коридор вдоль'), D(1, 18)],
  [tw('строят'), D(1, 20)], [tw('Седьмого') - 0.2, D(2, 6)], [tw('Седьмого') + 0.3, D(2, 7)], [999, D(2, 7)],
];
const MONTHS = ['ЯНВАРЯ', 'ФЕВРАЛЯ', 'МАРТА', 'АПРЕЛЯ', 'МАЯ', 'ИЮНЯ', 'ИЮЛЯ', 'АВГУСТА', 'СЕНТЯБРЯ', 'ОКТЯБРЯ', 'НОЯБРЯ', 'ДЕКАБРЯ'];
export function dateAt(t: number) {
  let v = ANCH[ANCH.length - 1][1];
  for (let i = 0; i < ANCH.length - 1; i++) {
    const [t0, d0] = ANCH[i], [t1, d1] = ANCH[i + 1];
    if (t >= t0 && t < t1) { v = d0 + (d1 - d0) * (t - t0) / (t1 - t0); break; }
  }
  const day = Math.floor(v + 1e-6), dt = new Date(day * 86400000);
  return {text: `${dt.getUTCDate()} ${MONTHS[dt.getUTCMonth()]}`, year: String(dt.getUTCFullYear()), tag: `ДЕНЬ ${day - START + 1}`};
}

export const iskraDay = (t: number) => { const d = dateAt(t); return d; };

const ph = (t: number, f: number) => ({t, f});
// территория у немцев: 0 до 8.09.1941 · 1 кольцо · 2 после «Искры» (коридор вдоль Ладоги)
export const FRONT_TL: {t: number; f: number}[] = [
  ph(0, 2), ph(T_RW - 0.3, 2), ph(T_RW + 0.7, 1), ph(T_MEET + 0.2, 1), ph(T_MEET + 0.7, 2), ph(9999, 2),
];
// расстояние между фронтами, км (линейно между точками)
export const GAP_TL: {t: number; f: number}[] = [
  ph(0, 15), ph(tw('атаку'), 15), ph(tw('Каждый'), 13.5), ph(tw('десять'), 10), ph(tw('пять'), 5), ph(tw('два', 1), 2), ph(T_MEET + 0.3, 0), ph(9999, 0),
];
const lin = (tl: {t: number; f: number}[], t: number) => {
  let i = 0; while (i < tl.length - 1 && tl[i + 1].t <= t) i++;
  const a = tl[i], b = tl[Math.min(i + 1, tl.length - 1)];
  return b.t === a.t ? a.f : a.f + (b.f - a.f) * Math.min(1, Math.max(0, (t - a.t) / (b.t - a.t)));
};
export const gapAt = (t: number) => lin(GAP_TL, t);
// передний край клиньев (долгота острия)
export const xWAt = (t: number) => X_W0 + (X_MEET - X_W0) * (1 - gapAt(t) / 15);
export const xEAt = (t: number) => X_E0 - (X_E0 - X_MEET) * (1 - gapAt(t) / 15);
// клинья наступления видны с атаки до слияния в коридор
export const WEDGE_TL = [ph(0, 0), ph(tw('атаку') - 0.3, 0), ph(tw('атаку'), 1), ph(T_MEET + 1.2, 1), ph(T_MEET + 2.2, 0), ph(9999, 0)];
// штриховка «бутылочного горла»
export const HATCH_TL = [ph(0, 0), ph(tw('бутылочным') - 0.2, 0), ph(tw('бутылочным') + 0.4, 1), ph(T_MEET, 1), ph(T_MEET + 0.8, 0), ph(9999, 0)];
// укрепления: появляются на словах
export const T_DZOT = tw('Дзоты'), T_TRENCH = tw('траншеи'), T_MINE = tw('минные');
// пушки артподготовки
export const GUNS_TL = [ph(0, 0), ph(tw('начинают') - 0.3, 0), ph(tw('начинают') + 0.3, 1), ph(tw('атаку') + 0.6, 1), ph(tw('атаку') + 1.4, 0), ph(9999, 0)];
// разрывов в секунду (между точками — линейно)
export const FIRE_TL: {t: number; f: number}[] = [
  ph(0, 3), ph(tw('коридор'), 3), ph(T_RW - 0.3, 0), ph(tw('начинают'), 0), ph(tw('бить'), 22), ph(tw('минут', 0, 'e'), 22), ph(tw('атаку'), 9),
  ph(tw('Каждый'), 12), ph(tw('десять'), 9), ph(T_MEET, 4), ph(T_MEET + 0.6, 0), ph(tw('простреливается') - 0.3, 0), ph(tw('простреливается'), 7), ph(tw('Но за') + 0.4, 2), ph(tw('строят') + 1, 0), ph(9999, 0),
];
// лёд и бойцы на льду Невы
export const ICE_TL: {t: number; f: number}[] = [ph(0, 1), ph(9999, 1)];
export const BOAT_TL: {t: number; f: number}[] = [ph(0, 0), ph(tw('атаку') - 0.3, 0), ph(tw('атаку'), 4), ph(tw('Каждый') + 2.0, 4), ph(tw('Каждый') + 3.0, 0), ph(9999, 0)];
export const PYAT_TL: {t: number; f: number}[] = [ph(0, 0), ph(9999, 0)];
// обстрел коридора с Синявинских высот
export const TRACER_TL: {t: number; f: number}[] = [ph(0, 0), ph(tw('Синявинские') + 0.3, 0), ph(tw('остаются'), 1), ph(tw('Но за') + 0.3, 1), ph(tw('Но за') + 1.0, 0), ph(9999, 0)];
// стройка железной дороги (доля пути) и поезд
export const RAIL_TL = [ph(0, 0), ph(tw('строят') - 0.2, 0), ph(tw('мост') + 0.4, 1), ph(9999, 1)];
export const TRAIN_TL = [ph(0, 0), ph(tw('приходит') - 0.4, 0), ph(tw('Цена') - 0.3, 1), ph(9999, 1)];
export const T_BRIDGE = tw('мост');
export const FIN_T = tw('Но с');
export const FIN2_T = tw('у города');
export const FIN3_T = tw('дорога к');

// подписи на карте (постоянного размера)
export const LABELS: {t: string; at: LL; z: [number, number]; sz?: number}[] = [
  {t: 'ЛАДОЖСКОЕ ОЗЕРО', at: [31.25, 60.06], z: [0, 99], sz: 24}, {t: 'ФИНСКИЙ ЗАЛИВ', at: [29.0, 60.05], z: [0, 99], sz: 22},
  {t: 'НЕВА', at: [30.968, 59.892], z: [0, 99], sz: 18}, {t: 'СИНЯВИНСКИЕ ВЫСОТЫ', at: [31.08, 59.84], z: [0, 99], sz: 16},
];
// линейки-размеры на карте: a→b, подпись; dyn — расстояние между фронтами
export type Ruler = {from: number; to: number; a: LL; b: LL; label?: string; dyn?: boolean};
export const RULERS: Ruler[] = [
  {from: tw('коридор') - 0.1, to: tw('Как') + 0.6, a: [31.17, 59.869], b: [31.17, 59.941], label: '8 КМ'},
  {from: tw('около') - 0.1, to: T_MEET + 0.4, a: [0, 59.905], b: [0, 59.905], dyn: true},
  {from: tw('Коридор вдоль') - 0.1, to: tw('Синявинские') + 0.6, a: [31.17, 59.869], b: [31.17, 59.941], label: '8–11 КМ'},
];

export type Call =
  | {k: 'counter'; from: number; to: number; n: number; text: string; y?: number; plus?: boolean; pre?: string; suf?: string}
  | {k: 'stamp'; from: number; to: number; text: string; y?: number; rot?: number; color?: string; size?: number}
  | {k: 'card'; from: number; to: number; who?: string; name: string; text: string; y?: number; portrait?: string}
  | {k: 'title'; from: number; to: number; a: string; b: string; y?: number}
  | {k: 'clock'; from: number; to: number; run?: number; m0: number; m1: number; label: string; y?: number}
  | {k: 'live'; from: number; to: number; text: string; y?: number}
  | {k: 'dots'; from: number; to: number; n: number; head: string; note: string; y?: number};
const RED = '#FF5A4D';
const W_ = '#FFFFFF';
const ICE = '#9FD8FF';
const GR = '#C9CED8';
const CALLS_RAW: Call[] = [
  // ── хук ──
  {k: 'counter', from: tw('Семь') - 0.1, to: tw('коридор') - 0.1, n: 7, text: 'ДНЕЙ БОЁВ', y: 560},
  {k: 'stamp', from: tw('Как'), to: T_RW - 0.2, text: 'ОПЕРАЦИЯ «ИСКРА»', y: 600, rot: -3, color: C.accent},
  // ── блокада ──
  {k: 'counter', from: T_RW - 0.1, to: tw('Между') - 0.1, n: 16, text: 'МЕСЯЦЕВ БЛОКАДЫ', y: 560},
  {k: 'stamp', from: tw('бутылочным') - 0.1, to: tw('Двенадцатое') - 0.1, text: '«БУТЫЛОЧНОЕ ГОРЛО»', y: 600, rot: 3, color: C.accent},
  // ── 12 января ──
  {k: 'title', from: tw('Двенадцатое') - 0.05, to: tw('В девять') - 0.05, a: '12 ЯНВАРЯ 1943', b: 'ОПЕРАЦИЯ «ИСКРА»'},
  {k: 'clock', from: tw('В девять') - 0.05, to: tw('больше') - 0.1, m0: 570, m1: 570, label: 'НАЧАЛО АРТПОДГОТОВКИ'},
  {k: 'counter', from: tw('больше') - 0.1, to: tw('Через') - 0.1, n: 4500, suf: '+', text: 'ОРУДИЙ', y: 560},
  {k: 'clock', from: tw('Через') - 0.05, to: tw('атаку') - 0.1, run: tw('Через') + 0.2, m0: 570, m1: 710, label: '2 Ч 20 МИН ОГНЯ'},
  {k: 'card', from: tw('атаку') - 0.05, to: tw('а навстречу') - 0.1, who: 'Г', name: 'ЛЕНИНГРАДСКИЙ ФРОНТ', text: 'Леонид Говоров: атака по льду Невы', portrait: 'govorov'},
  {k: 'card', from: tw('а навстречу') - 0.05, to: tw('Каждый') - 0.1, who: 'М', name: 'ВОЛХОВСКИЙ ФРОНТ', text: 'Кирилл Мерецков: удар с востока', portrait: 'meretskov'},
  {k: 'stamp', from: T_DZOT - 0.1, to: tw('Немцы бросают') - 0.1, text: 'ДЗОТЫ · ТРАНШЕИ · МИНЫ', y: 600, rot: -3, color: W_, size: 56},
  {k: 'stamp', from: tw('Немцы бросают') - 0.1, to: tw('расстояние') - 0.1, text: 'НЕМЕЦКИЕ РЕЗЕРВЫ', y: 600, rot: 3, color: GR, size: 60},
  {k: 'live', from: tw('расстояние') - 0.1, to: tw('Восемнадцатое') - 0.1, text: 'МЕЖДУ ФРОНТАМИ'},
  // ── 18 января ──
  {k: 'title', from: tw('Восемнадцатое') - 0.05, to: tw('У Рабочих') - 0.05, a: '18 ЯНВАРЯ 1943', b: 'ФРОНТЫ ВСТРЕТИЛИСЬ'},
  {k: 'stamp', from: tw('освобожден') - 0.1, to: tw('Блокада прорвана') - 0.1, text: 'ШЛИССЕЛЬБУРГ СВОБОДЕН', y: 600, rot: -3, color: W_, size: 56},
  {k: 'stamp', from: tw('Блокада прорвана') - 0.1, to: tw('Коридор вдоль') - 0.1, text: 'БЛОКАДА ПРОРВАНА', y: 600, rot: 3, color: C.accent, size: 76},
  // ── коридор ──
  {k: 'stamp', from: tw('весь коридор') - 0.1, to: tw('Но за') - 0.1, text: 'ВСЁ ПРОСТРЕЛИВАЕТСЯ', y: 600, rot: -3, color: RED},
  {k: 'counter', from: tw('семнадцать') - 0.1, to: tw('тридцать три') - 0.1, n: 17, text: 'ДНЕЙ НА СТРОЙКУ', y: 560},
  {k: 'counter', from: tw('тридцать три') - 0.1, to: tw('мост') - 0.1, n: 33, text: 'КМ ЖЕЛЕЗНОЙ ДОРОГИ', y: 560},
  {k: 'stamp', from: tw('мост') - 0.1, to: tw('Седьмого') - 0.1, text: 'МОСТ ЧЕРЕЗ НЕВУ', y: 600, rot: -3, color: ICE},
  {k: 'title', from: tw('Седьмого') - 0.05, to: tw('первый поезд') - 0.1, a: '7 ФЕВРАЛЯ 1943', b: 'ПЕРВЫЙ ПОЕЗД'},
  // ── цена ──
  {k: 'dots', from: tw('Цена') - 0.1, to: tw('Полностью') - 0.1, n: 34, head: '≈ 34 000 ПОГИБШИХ', note: '1 ТОЧКА = 1 000 ЧЕЛОВЕК'},
  {k: 'stamp', from: tw('Полностью') - 0.1, to: FIN_T - 0.1, text: '27 ЯНВАРЯ 1944 — БЛОКАДА СНЯТА', y: 600, rot: -3, color: W_, size: 46},
];

// ── стрелки ──
export type Path = {fire?: boolean; from: number; to: number; pts: LL[]; color: string; dur: number; arrow?: boolean; w?: number; dash?: string};
const GRY = '#9AA3B5';
const END = LAST_E + 6;
export const PATHS: Path[] = [
  {from: tw('подкрепления') - 0.3, to: tw('Восемнадцатое'), pts: AR_REINF1, color: GRY, dur: 1.2, arrow: true, w: 9},
  {from: tw('подкрепления') - 0.1, to: tw('Восемнадцатое'), pts: AR_REINF2, color: GRY, dur: 1.2, arrow: true, w: 9},
];
export const RINGS: {from: number; to: number; at: LL; km: number; color: string}[] = [];
export const POLYS: {from: number; to: number; pts: LL[]; color: string}[] = [];
export type Marker = {from: number; to: number; at: [number, number]; label: string; color?: string; side?: 'right' | 'left'};
const WH = '#FFFFFF', AMB = '#FFC531';
export const MARKERS: Marker[] = [
  {from: T_RW + 0.5, to: tw('Между') + 1.0, at: CITY.leningrad, label: 'ЛЕНИНГРАД', color: WH, side: 'left'},
  {from: tw('Шлиссельбурга') - 0.1, to: tw('Двенадцатое'), at: CITY.shlis, label: 'ШЛИССЕЛЬБУРГ', color: RED, side: 'right'},
  {from: tw('Ленинградским') - 0.1, to: tw('Двенадцатое'), at: [30.955, 59.93], label: 'ЛЕНИНГРАДСКИЙ ФРОНТ', color: WH, side: 'right'},
  {from: tw('Волховским') - 0.1, to: tw('Двенадцатое'), at: [31.29, 59.89], label: 'ВОЛХОВСКИЙ ФРОНТ', color: WH, side: 'left'},
  {from: tw('номер один') - 0.1, to: tw('Блокада прорвана'), at: CITY.rp1, label: 'РАБОЧИЙ ПОСЁЛОК № 1', color: AMB, side: 'left'},
  {from: tw('номер пять') - 0.1, to: tw('Блокада прорвана'), at: CITY.rp5, label: '№ 5', color: AMB, side: 'right'},
  {from: tw('освобожден') - 0.1, to: tw('Коридор вдоль') + 0.5, at: CITY.shlis, label: 'ШЛИССЕЛЬБУРГ', color: WH, side: 'right'},
  {from: tw('Синявинские') - 0.1, to: tw('Но за'), at: CITY.sinyavino, label: 'СИНЯВИНО', color: RED, side: 'right'},
  {from: tw('строят') - 0.1, to: tw('Седьмого'), at: CITY.polyany, label: 'ПОЛЯНЫ', color: WH, side: 'right'},
  {from: tw('приходит') - 0.1, to: tw('Цена') + 1.0, at: CITY.finl, label: 'ЛЕНИНГРАД', color: WH, side: 'left'},
];
export type Plate = {pos?: string; fit?: 'contain'; from: number; to: number; img: string; cap: string; rot: number; shift?: number};
const PLATES_RAW: Plate[] = [
  {from: tw('орудий') - 0.2, to: tw('Через') - 0.15, img: 'guns', cap: 'АРТПОДГОТОВКА · 12 ЯНВАРЯ 1943', rot: -1.2},
  {from: tw('Каждый') - 0.05, to: T_DZOT - 0.15, img: 'ice', cap: 'АТАКА ПО ЛЬДУ НЕВЫ', rot: 1.2},
  {from: tw('бойцы двух') - 0.1, to: tw('освобожден') - 0.15, img: 'meet', cap: 'ВСТРЕЧА ФРОНТОВ · 18 ЯНВАРЯ 1943', rot: -1.2},
  {from: tw('первый поезд') - 0.1, to: tw('Цена') - 0.15, img: 'train', cap: 'ПЕРВЫЙ ПОЕЗД · 7 ФЕВРАЛЯ 1943', rot: 1.2},
];
export const PLATES: Plate[] = PLATES_RAW.map((p, i, a) => (i < a.length - 1 ? {...p, to: Math.min(p.to, a[i + 1].from - 0.15)} : p));

// выноски, которые по времени и месту пересекаются с фото-плашкой (y 440–980), уезжают под плашку
const CALL_H = (c: Call) => (c.k === 'counter' ? 260 : c.k === 'stamp' ? 180 : c.k === 'dots' ? 420 : 170);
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
