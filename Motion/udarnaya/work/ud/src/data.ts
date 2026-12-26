import {C, PHOTOS} from './theme';
import words from './audio-words.json';
import {project, CITY, MAP_W, LL, BAG, POCKET5, POCKET6, TO_LEN, HIT13, ICE_X, ROAD, BREACH, SUPPLY, AR54, SCOUTS, JAW, JAW_T, PUSH, PUSH2, NGR, RETREAT, LEAVE, EXIT, VLASOV, ISK_E, ISK_W, REBORN, HOME, DET} from './geo';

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
const e_ = (p: string, n = 0) => tw(p, n, 'e');
// ── опорные моменты ──
export const T_OUT13 = tw('к своим'), T_Q = tw('Как армия'), T_SAMA = tw('и сама'), T_JAN = tw('Январь сорок'), T_5M = tw('Город в'), T_HUN = tw('люди умирают'), T_GO = tw('Пробить к'), T_2SH = tw('Вторая ударная');
export const T13 = tw('Тринадцатого января'), T_ICE = tw('по льду'), T_BRK = tw('К концу'), T_MB = tw('у деревни'), T_CAV = tw('В брешь'), T_60 = tw('Впереди шестьдесят'), T_LYU = tw('а за ними'), T_MEET = tw('Там армию');
export const T28 = tw('Двадцать восьмого'), T_4 = tw('остаётся четыре'), T_SC = tw('Разведчики доходят'), T_CUT = tw('Но передовой'), T_AMMO = tw('патроны кончаются'), T_NOT = tw('Город взять');
export const T_NAR = tw('А весь'), T_12 = tw('В самом'), T_ALL = tw('Через неё'), T_BR = tw('хлеб снаряды'), T_SH = tw('снаряды раненые'), T_WO = tw('раненые'), T15 = tw('Пятнадцатого марта'), T_CLO = tw('Через несколько'), T_MAR = tw('В конце'), T_800 = tw('Сначала всего');
export const T_SPR = tw('Но приходит'), T_BOG = tw('Болота тают'), T_RD = tw('дороги тонут'), T_HND = tw('грузы несут'), T_50 = tw('Паёк'), T_NOA = tw('и то не'), T_HOR = tw('Едят'), T_NG = tw('По пояс'), T_NGW = tw('чтобы возить');
export const T_MAY = tw('В мае'), T_PART = tw('Часть войск'), T_LATE = tw('Но в последние'), T_TRAP = tw('ловушка'), T_IN = tw('Внутри сорок'), T_JUN = tw('Весь июнь'), T19 = tw('Девятнадцатого числа'), T_300 = tw('Проход триста'), T_2000 = tw('По нему'), T_SHUT = tw('Потом он');
export const T25 = tw('В ночь'), T_RISE = tw('поднимаются'), T_ABLE = tw('кто ещё'), T_NOSH = tw('Снарядов нет'), T_FIRE = tw('Полосу земли'), T_VAL = tw('Её назовут'), T_MORN = tw('Утром проход'), T_VL = tw('Командующий армией'), T_VPL = tw('попадает в'), T_VBR = tw('и переходит'), T_SIL = tw('Из-за его'), T_NOW = tw('А её'), T_FND = tw('Поисковики');
export const T_NEW = tw('Но армию'), T_18 = tw('Восемнадцатого января'), T_PRV = tw('блокаду прорвали'), T_43 = tw('сорок третьего'), FIN_T = tw('И с востока') - 0.05, FIN2_T = tw('пробилась она') - 0.05, FIN3_T = tw('Вторая ударная', 1) - 0.05;

// ── камера (центр кадра — y 1000: сверху место под виджеты) ──
const c_ = (t: number, at: LL, z: number): Cam => ({t, at, z});
const CAM_RAW: Cam[] = [
  c_(0, [31.365, 58.852], 19), c_(T_Q - 0.4, [31.375, 58.852], 21), c_(T_Q + 2.2, [31.0, 59.50], 2.02), c_(e_('в окружение'), [31.02, 59.49], 2.12),
  c_(T_JAN + 1.9, [30.55, 59.85], 5.2), c_(T_GO - 0.2, [30.55, 59.85], 5.6), c_(T_GO + 1.8, [31.05, 59.51], 2.05), c_(e_('ударная армия'), [31.1, 59.50], 2.15),
  c_(T13 + 1.5, [31.62, 58.84], 13.5), c_(e_('Волхов'), [31.60, 58.84], 15.5), c_(T_MB + 0.3, [31.52, 58.84], 13), c_(T_CAV - 0.1, [31.48, 58.84], 13.5), c_(T_CAV + 2.0, [31.26, 58.91], 8.4), c_(T_60 - 0.2, [31.2, 58.93], 7.6),
  c_(T_60 + 1.8, [31.24, 59.14], 4.0), c_(e_('станция Любань'), [31.24, 59.15], 4.1), c_(T_MEET + 1.4, [31.42, 59.24], 3.9), c_(T28 - 0.1, [31.4, 59.25], 4.0), c_(T_4 + 0.3, [31.17, 59.29], 13), c_(e_('четыре километра'), [31.20, 59.318], 21),
  c_(T_SC + 0.8, [31.215, 59.328], 27), c_(e_('до окраины'), [31.215, 59.328], 28), c_(T_CUT + 1.0, [31.165, 59.30], 20), c_(e_('не удаётся'), [31.17, 59.305], 21.5),
  c_(T_NAR + 1.9, [31.17, 59.02], 4.3), c_(tw('на горловине'), [31.2, 59.0], 4.5), c_(T_12 + 0.6, [31.43, 58.838], 14.5), c_(e_('двенадцать километров'), [31.43, 58.838], 15.5), c_(T15 - 0.1, [31.42, 58.842], 14.5), c_(T15 + 2.4, [31.43, 58.84], 16), c_(e_('горловина закрыта'), [31.43, 58.84], 21),
  c_(T_MAR + 0.2, [31.43, 58.84], 22), c_(T_800 + 0.4, [31.43, 58.838], 40), c_(T_SPR - 0.1, [31.43, 58.838], 42), c_(T_BOG + 0.6, [31.24, 58.94], 8.2), c_(T_50 - 0.1, [31.24, 58.94], 9.0), c_(e_('павших лошадей'), [31.22, 58.93], 10.6), c_(T_NG + 1.4, [31.29, 58.885], 15.5), c_(T_MAY - 0.1, [31.28, 58.886], 16.8),
  c_(T_MAY + 1.6, [31.08, 59.02], 5.8), c_(T_PART + 0.2, [31.12, 58.99], 6.4), c_(T_LATE - 0.1, [31.24, 58.92], 8.4), c_(e_('захлопывается') - 0.3, [31.42, 58.842], 18), c_(T_IN - 0.1, [31.38, 58.85], 17), c_(T_IN + 1.2, [31.21, 58.888], 11), c_(e_('тысяч человек', 1), [31.21, 58.888], 11.5),
  c_(T_JUN + 1.5, [31.40, 58.843], 20), c_(e_('с двух сторон'), [31.41, 58.843], 21), c_(e_('с окружёнными'), [31.425, 58.84], 36), c_(T_300 + 0.8, [31.428, 58.8385], 58), c_(T_2000, [31.428, 58.8385], 60), c_(T_2000 + 1.6, [31.41, 58.842], 32), c_(T_SHUT + 0.4, [31.425, 58.84], 34), c_(e_('закрывается снова'), [31.425, 58.84], 36),
  c_(T25 + 1.6, [31.365, 58.853], 24), c_(T_RISE, [31.375, 58.852], 26), c_(T_NOSH, [31.41, 58.847], 27), c_(T_FIRE + 0.5, [31.43, 58.843], 32), c_(T_MORN - 0.1, [31.43, 58.843], 35), c_(e_('навсегда'), [31.42, 58.845], 29),
  c_(T_VL + 2.2, [31.02, 58.875], 10.5), c_(T_VPL + 0.6, [30.85, 58.872], 13), c_(e_('сторону врага'), [30.82, 58.872], 14), c_(T_SIL + 2.0, [31.08, 58.98], 6.6), c_(T_NOW - 0.1, [31.08, 58.98], 6.9), c_(T_NOW + 2.0, [31.25, 58.90], 10.5), c_(T_NEW - 0.1, [31.26, 58.895], 12.5),
  c_(T_NEW + 1.8, [31.5, 59.45], 3.0), c_(T_18 - 0.05, [31.45, 59.5], 3.2), c_(T_18 + 1.9, [31.12, 59.89], 13.5), c_(e_('блокаду прорвали') + 0.1, [31.10, 59.895], 15.5), c_(FIN2_T + 0.3, [30.87, 59.885], 5.6), c_(END, [30.85, 59.885], 6.1),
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

// ── плашка даты ──
const PILL: [number, string, string, string][] = [
  [-1, 'ИЮНЬ', '1942', 'В КОЛЬЦЕ'], [T_Q - 0.05, 'ЯНВАРЬ – ИЮНЬ', '1942', 'ВОЛХОВ'], [T_JAN - 0.1, 'ЯНВАРЬ', '1942', 'ЛЕНИНГРАД'], [T_GO - 0.1, 'ЯНВАРЬ', '1942', 'ЗАДАЧА'], [T13 - 0.05, '13 ЯНВАРЯ', '1942', 'НАСТУПЛЕНИЕ'], [T_BRK - 0.05, '24 ЯНВАРЯ', '1942', 'ПРОРЫВ'], [T_60 - 0.1, 'ФЕВРАЛЬ', '1942', 'К ЛЮБАНИ'],
  [T28 - 0.05, '28 ФЕВРАЛЯ', '1942', 'У ЛЮБАНИ'], [T_NAR - 0.05, 'ФЕВРАЛЬ', '1942', 'ГОРЛОВИНА'], [T15 - 0.05, '15 МАРТА', '1942', 'УДАР'], [T_CLO - 0.05, '19 МАРТА', '1942', 'ОКРУЖЕНИЕ'], [T_MAR - 0.05, '28 МАРТА', '1942', 'КОРИДОР'], [T_SPR - 0.05, 'АПРЕЛЬ', '1942', 'РАСПУТИЦА'], [T_NG - 0.05, 'МАЙ', '1942', 'УЗКОКОЛЕЙКА'],
  [T_MAY - 0.05, '14 МАЯ', '1942', 'ПРИКАЗ'], [T_LATE - 0.05, '30 МАЯ', '1942', 'ЛОВУШКА'], [T_JUN - 0.05, 'ИЮНЬ', '1942', 'В КОЛЬЦЕ'], [T19 - 0.05, '19 ИЮНЯ', '1942', 'КОРИДОР'], [T_SHUT - 0.05, '22 ИЮНЯ', '1942', 'В КОЛЬЦЕ'], [T25 - 0.05, '25 ИЮНЯ', '1942', 'ПРОРЫВ'],
  [T_VL - 0.05, '11 ИЮЛЯ', '1942', 'ПЛЕН'], [T_SIL - 0.05, 'ДЕСЯТИЛЕТИЯ', 'ПОСЛЕ', 'ВОЙНЫ'], [T_NOW - 0.05, 'НАШИ ДНИ', 'МЯСНОЙ', 'БОР'], [T_NEW - 0.05, 'ЯНВАРЬ', '1943', 'СНОВА В СТРОЮ'], [T_18 - 0.05, '18 ЯНВАРЯ', '1943', 'ЛЕНИНГРАД'],
];
export function dateAt(t: number) { let v = PILL[0]; for (const p of PILL) if (t >= p[0]) v = p; return {text: v[1], year: v[2], tag: v[3]}; }

const ph = (t: number, f: number) => ({t, f});
export type TLs = {t: number; f: number}[];
export const smo = (tl: TLs, t: number) => { let i = 0; while (i < tl.length - 1 && tl[i + 1].t <= t) i++; const a = tl[i], b = tl[Math.min(i + 1, tl.length - 1)], u = b.t === a.t ? 0 : Math.min(1, Math.max(0, (t - a.t) / (b.t - a.t))); return a.f + (b.f - a.f) * u * u * (3 - 2 * u); };
// ── фазы фронта и «мешка» (см. geo.ts) ──
export const FRONT_TL: TLs = [ph(0, 2), ph(T_JAN - 0.9, 2), ph(T_JAN + 0.1, 0), ph(T_ICE + 0.6, 0), ph(T_MB + 0.7, 1), ph(T_MEET + 0.6, 1), ph(T28 + 0.6, 2), ph(T_PRV - 0.4, 2), ph(T_PRV + 1.0, 3), ph(9999, 3)];
export const W2_TL: TLs = [
  ph(0, 6), ph(T_Q - 0.2, 6), ph(T_Q + 1.6, 4), ph(T_JAN - 0.9, 4), ph(T_JAN - 0.1, 0), ph(T_CAV - 0.5, 0), ph(T_60 - 0.1, 1), ph(T_60 + 0.6, 1), ph(T_MEET + 1.6, 2), ph(T28 + 0.3, 2), ph(T_4 + 1.6, 3), ph(T_CUT, 3), ph(T_CUT + 1.6, 4),
  ph(T_MAY + 1.2, 4), ph(T_LATE + 0.2, 5), ph(T_IN + 1.6, 5), ph(T19 + 0.6, 6), ph(T_MORN + 0.4, 6), ph(T_VL + 0.5, 7), ph(9999, 7),
];
export const W2_ON: [number, number][] = [[-1, T_JAN - 0.12], [T_CAV - 0.5, T_VL + 0.45]];
export const DET_TL: TLs = [ph(0, 0), ph(T_CUT + 1.4, 0), ph(T_NOT + 0.2, 1), ph(T_NAR + 0.4, 2), ph(9999, 2)], DET_ON: [number, number] = [T_CUT, T_NAR + 0.35];
// горловина: ширина в километрах и разрыв
export const NK_TL: TLs = [
  ph(0, 0.45), ph(T_OUT13 + 1.6, 0.45), ph(T_Q - 0.6, 0), ph(T_JAN - 0.12, 0), ph(T_JAN, 12), ph(T15 + 0.3, 12), ph(e_('и с севера'), 5), ph(T_CLO + 0.3, 2.6), ph(e_('горловина закрыта') - 0.2, 0), ph(T_MAR + 0.3, 0), ph(e_('пробивают снова'), 0.8), ph(T_SPR - 0.1, 0.8), ph(T_BOG + 0.5, 4),
  ph(T_LATE + 0.6, 4), ph(e_('захлопывается') - 0.3, 0), ph(T19 + 1.0, 0), ph(e_('с окружёнными') - 0.1, 0.3), ph(T_SHUT, 0.3), ph(e_('закрывается снова') - 0.4, 0), ph(T_RISE - 0.3, 0), ph(T_RISE + 1.2, 0.3), ph(T_MORN + 0.2, 0.3), ph(tw('закрывается навсегда') + 0.5, 0), ph(9999, 0),
];
export const NR_TL: TLs = [ph(0, 0), ph(T_Q - 0.6, 0), ph(T_Q + 0.6, 0.6), ph(T_JAN - 0.12, 0.6), ph(T_JAN, 0), ph(e_('горловина закрыта') - 0.2, 0), ph(e_('горловина закрыта') + 0.4, 0.5), ph(T_MAR - 0.1, 0.5), ph(T_MAR + 0.3, 0), ph(e_('захлопывается') - 0.3, 0), ph(e_('захлопывается') + 0.6, 0.8), ph(T19 + 0.2, 0.7), ph(T19 + 1.0, 0),
  ph(e_('закрывается снова') - 0.4, 0), ph(e_('закрывается снова') + 0.3, 0.35), ph(T_RISE - 1.0, 0.35), ph(T_RISE - 0.3, 0), ph(tw('закрывается навсегда') + 0.5, 0), ph(e_('навсегда') + 0.4, 1), ph(9999, 1)];
export const NALL_TL: TLs = [ph(0, 1), ph(T_JAN, 1), ph(T_CAV, 0.62), ph(T_60 - 0.05, 0.62), ph(T_LYU, 1), ph(9999, 1)];   // раскрытие горловины в январе
export const NK_ON: [number, number][] = [[-1, T_JAN - 0.12], [T_60 - 0.1, T_VL + 0.45]];
export const neckKm = (t: number) => smo(NK_TL, t);
// ── поход к Любани: доля пути и сколько километров осталось ──
export const MARCH_TL: TLs = [ph(0, 0), ph(T_CAV, 0.04), ph(T_60, 0.3), ph(T_LYU, 0.36), ph(T_MEET + 1, 0.55), ph(T28, 0.6), ph(e_('четыре километра') - 0.2, 1), ph(9999, 1)];
export const LEFT_TL: TLs = [ph(0, 60), ph(T_LYU, 60), ph(T28 + 0.2, 31), ph(e_('четыре километра') - 0.4, 4), ph(9999, 4)];
export const marchAt = (t: number) => smo(MARCH_TL, t), leftAt = (t: number) => smo(LEFT_TL, t);

// ── состояние мира ──
export const ICE_TL: TLs = [ph(0, 0), ph(T_JAN - 0.8, 0), ph(T_JAN + 0.2, 1), ph(T_SPR + 0.2, 1), ph(T_BOG + 0.8, 0), ph(T_NEW - 0.1, 0), ph(T_NEW + 0.8, 1), ph(9999, 1)];
export const BOG_TL: TLs = [ph(0, 0.55), ph(T_Q, 0.5), ph(T_JAN - 0.6, 0.3), ph(T_JAN, 0), ph(T_SPR + 0.4, 0), ph(T_BOG + 1.2, 1), ph(T_NG, 0.95), ph(T_JUN, 0.75), ph(T_VL, 0.6), ph(T_NOW, 0.6), ph(T_NEW - 0.2, 0.5), ph(T_NEW + 0.6, 0), ph(9999, 0)];
export const SNOW_TL: TLs = [ph(0, 0), ph(T_JAN - 0.5, 0), ph(T_JAN + 0.8, 0.95), ph(T_NAR, 0.8), ph(T_MAR, 0.6), ph(T_SPR + 0.8, 0), ph(T_NEW, 0), ph(T_NEW + 1.0, 0.85), ph(9999, 0.6)];
export const NIGHT_TL: TLs = [ph(0, 0.55), ph(T_Q - 0.2, 0.5), ph(T_Q + 0.8, 0), ph(T_JAN, 0.1), ph(T_5M, 0.45), ph(T_GO, 0.35), ph(T_GO + 1, 0), ph(T_CUT, 0), ph(T_AMMO, 0.45), ph(T_NOT + 1.0, 0.45), ph(T_NAR + 0.8, 0), ph(T_TRAP - 0.4, 0), ph(T_TRAP + 0.7, 0.55), ph(T_IN + 1.0, 0.5), ph(T_JUN + 0.6, 0.1), ph(T_SHUT, 0.1), ph(T25 - 0.2, 0.2), ph(T25 + 0.9, 0.85), ph(T_MORN - 0.4, 0.8), ph(T_MORN + 1.2, 0), ph(T_VBR, 0), ph(T_SIL + 0.6, 0.65), ph(T_NOW - 0.3, 0.6), ph(T_NOW + 0.7, 0), ph(9999, 0)];
export const PEACE_TL: TLs = [ph(0, 0), ph(T_SIL + 0.2, 0), ph(T_SIL + 1.4, 1), ph(T_NEW + 0.1, 1), ph(T_NEW + 0.9, 0), ph(9999, 0)];   // после войны: без линии фронта, лесной цвет

export type Ring = {from: number; to: number; pts: LL[]; dur: number; color: string; fill?: boolean; dash?: boolean};
const circ = (c: LL, r: number, n = 48): LL[] => Array.from({length: n + 1}, (_, i) => [c[0] + r * 1.94 * Math.cos(-1.57 + i * 2 * Math.PI / n), c[1] - r * Math.sin(-1.57 + i * 2 * Math.PI / n)] as LL);
export const RINGS: Ring[] = [
  {from: T_SAMA, to: T_JAN - 0.5, pts: BAG, dur: 1.3, color: '#FFC531', fill: true}, {from: T_JAN + 0.4, to: T_GO + 0.6, pts: circ([30.34, 59.90], 0.17), dur: 1.4, color: '#FF5A4D', dash: true},
  {from: T_CUT + 0.6, to: T_NAR - 0.1, pts: circ([31.17, 59.31], 0.034), dur: 0.9, color: '#FF5A4D', fill: true}, {from: tw('держится'), to: T_12 + 0.4, pts: circ(CITY.myasnoy, 0.075), dur: 0.8, color: '#FFC531', fill: true},
  {from: T_TRAP + 0.7, to: T_JUN - 0.1, pts: POCKET5, dur: 1.2, color: '#FF5A4D', fill: true}, {from: T_NOW + 0.4, to: T_NEW + 0.2, pts: BAG, dur: 2.2, color: '#FFC531', dash: true},
];
// ── разрывы: сколько в секунду и где ──
export type Fire = {from: number; to: number; r: number; c: LL; d: [number, number]; water?: boolean; k?: number};
export const FIRES: Fire[] = [
  {from: 0.1, to: T_Q + 0.2, r: 6, c: [31.33, 58.86], d: [0.06, 0.035], k: 0.9}, {from: 0.6, to: T_Q + 0.2, r: 6, c: [31.43, 58.84], d: [0.02, 0.022]}, {from: T_5M, to: T_GO, r: 4, c: [30.32, 59.90], d: [0.12, 0.05], k: 0.9},
  {from: T13 + 0.4, to: T_BRK + 0.4, r: 12, c: [31.57, 58.84], d: [0.05, 0.05]}, {from: T_ICE, to: T_BRK, r: 5, c: [31.65, 58.845], d: [0.05, 0.04], water: true}, {from: T_BRK, to: T_CAV + 0.4, r: 10, c: [31.46, 58.84], d: [0.03, 0.05]}, {from: T_CAV + 0.6, to: T_60 + 0.5, r: 5, c: [31.2, 58.95], d: [0.16, 0.08]},
  {from: T_MEET + 0.6, to: T28 + 0.4, r: 7, c: [31.5, 59.42], d: [0.08, 0.04]}, {from: T_4, to: T_CUT, r: 7, c: [31.23, 59.325], d: [0.05, 0.02]}, {from: T_CUT + 0.2, to: T_NOT + 0.8, r: 9, c: [31.17, 59.30], d: [0.055, 0.025]}, {from: T_NOT, to: T_NAR + 0.3, r: 6, c: [31.22, 59.335], d: [0.03, 0.015]},
  {from: T15 + 0.4, to: T_CLO + 1.6, r: 10, c: [31.425, 58.795], d: [0.03, 0.016]}, {from: T15 + 1.6, to: T_CLO + 1.6, r: 10, c: [31.43, 58.885], d: [0.03, 0.016]}, {from: T_CLO, to: T_MAR + 0.6, r: 9, c: [31.43, 58.84], d: [0.025, 0.014]}, {from: T_MAR + 0.4, to: T_800 + 1.2, r: 12, c: [31.43, 58.838], d: [0.016, 0.01]},
  {from: T_BOG + 0.6, to: T_50, r: 3, c: [31.43, 58.838], d: [0.03, 0.04]}, {from: T_LATE + 0.8, to: T_IN, r: 13, c: [31.43, 58.84], d: [0.025, 0.02]}, {from: T_IN + 0.4, to: T_JUN + 0.4, r: 6, c: [31.2, 58.89], d: [0.15, 0.06]}, {from: T_JUN + 0.4, to: T19 + 0.8, r: 12, c: [31.43, 58.84], d: [0.03, 0.016]}, {from: T19 + 0.8, to: T_300 + 0.2, r: 8, c: [31.43, 58.838], d: [0.012, 0.006]},
  {from: T_300 + 0.4, to: T_SHUT + 0.6, r: 5, c: [31.43, 58.838], d: [0.014, 0.008]}, {from: T_SHUT, to: T25 + 0.4, r: 12, c: [31.43, 58.838], d: [0.018, 0.01]}, {from: T25 + 0.4, to: T_RISE, r: 5, c: [31.34, 58.86], d: [0.05, 0.03], k: 0.9}, {from: T_RISE - 0.3, to: T_FIRE + 0.2, r: 8, c: [31.41, 58.848], d: [0.04, 0.025]}, {from: T_FIRE, to: T_MORN + 1.6, r: 15, c: [31.432, 58.843], d: [0.03, 0.022]},
  {from: T_18 + 0.8, to: T_PRV + 0.9, r: 11, c: [31.12, 59.90], d: [0.09, 0.03]},
];
// ── дуги снарядов: откуда → куда ──
export type Arc = {from: number; to: number; a: LL; da: [number, number]; b: LL; db: [number, number]; n: number; ours: boolean};
export const ARCS: Arc[] = [
  {from: 0.3, to: T_Q - 0.1, a: [31.40, 58.775], da: [0.03, 0.01], b: [31.425, 58.835], db: [0.02, 0.008], n: 3, ours: false}, {from: 0.3, to: T_Q - 0.1, a: [31.42, 58.915], da: [0.03, 0.01], b: [31.42, 58.845], db: [0.02, 0.008], n: 3, ours: false},
  {from: T13 + 0.5, to: T_BRK + 1.0, a: [31.72, 58.85], da: [0.02, 0.05], b: [31.55, 58.84], db: [0.03, 0.05], n: 5, ours: true}, {from: T13 + 0.7, to: T_BRK + 0.6, a: [31.50, 58.85], da: [0.02, 0.05], b: [31.64, 58.845], db: [0.03, 0.04], n: 4, ours: false},
  {from: T15 + 0.4, to: T_CLO + 1.4, a: [31.40, 58.745], da: [0.04, 0.01], b: [31.43, 58.815], db: [0.03, 0.015], n: 4, ours: false}, {from: T15 + 1.4, to: T_CLO + 1.4, a: [31.44, 58.945], da: [0.04, 0.01], b: [31.43, 58.862], db: [0.03, 0.015], n: 4, ours: false},
  {from: T_FIRE - 0.1, to: T_MORN + 1.2, a: [31.41, 58.795], da: [0.045, 0.006], b: [31.43, 58.838], db: [0.03, 0.006], n: 7, ours: false}, {from: T_FIRE + 0.1, to: T_MORN + 1.2, a: [31.43, 58.892], da: [0.045, 0.006], b: [31.43, 58.848], db: [0.03, 0.006], n: 7, ours: false}, {from: T_300, to: T_SHUT + 0.4, a: [31.42, 58.825], da: [0.012, 0.002], b: [31.43, 58.838], db: [0.01, 0.002], n: 3, ours: false},
  {from: T_18 + 0.9, to: T_PRV + 0.4, a: [31.30, 59.90], da: [0.02, 0.03], b: [31.14, 59.90], db: [0.03, 0.02], n: 4, ours: true}, {from: T_18 + 0.9, to: T_PRV + 0.4, a: [30.95, 59.89], da: [0.02, 0.03], b: [31.08, 59.90], db: [0.03, 0.02], n: 4, ours: true},
];
// ── движущиеся объекты ──
export type Mover = {kind: 'truck' | 'train' | 'tank' | 'plane' | 'foot' | 'cav' | 'aid' | 'horse'; pts: LL[]; from: number; to: number; n: number; v: number; once?: boolean; k?: number; load?: boolean; gap?: number; enemy?: boolean};
const REV = <T,>(a: T[]) => [...a].reverse();
const part = (a: LL[], u0: number, u1: number) => a.slice(Math.floor((a.length - 1) * u0), Math.ceil((a.length - 1) * u1) + 1);
export const MOVERS: Mover[] = [
  ...ICE_X.map((p, i): Mover => ({kind: 'foot', pts: p, from: T13 + 0.7 + i * 0.12, to: T_CAV - 0.2, n: 5, v: 0.2, k: 1.25})),
  {kind: 'cav', pts: BREACH[0], from: T_CAV - 0.2, to: T_60 + 0.6, n: 5, v: 0.26, k: 1.15}, {kind: 'cav', pts: BREACH[1], from: T_CAV + 0.2, to: T_60 + 0.8, n: 4, v: 0.24, k: 1.15}, {kind: 'foot', pts: part(ROAD, 0, 0.45), from: tw('за ней') - 0.1, to: T_60 + 1.4, n: 6, v: 0.13, k: 1.2},
  {kind: 'foot', pts: part(ROAD, 0, 0.8), from: T_60 + 0.8, to: T28 + 0.6, n: 8, v: 0.07, k: 1.0}, {kind: 'foot', pts: part(AR54, 0, 0.62), from: T_MEET + 0.3, to: T28 + 0.4, n: 4, v: 0.14, k: 1.1}, {kind: 'cav', pts: part(ROAD, 0.55, 1), from: T28 + 0.7, to: T_SC + 0.4, n: 5, v: 0.17, k: 1.1},
  ...SCOUTS.map((p, i): Mover => ({kind: 'foot', pts: p, from: T_SC - 0.1 + i * 0.22, to: T_CUT + 0.6, n: 1, v: 0.42, once: true, k: 1.3})),
  {kind: 'truck', pts: SUPPLY, from: T_NAR + 0.6, to: T_CLO + 0.9, n: 7, v: 0.10, load: true, k: 1.1}, {kind: 'aid', pts: REV(SUPPLY), from: T_WO - 0.5, to: T_CLO + 0.7, n: 3, v: 0.10, k: 1.15},
  {kind: 'tank', pts: JAW_T[0], from: T15 + 0.5, to: T_MAR, n: 3, v: 0.17, once: true, gap: 0.13, k: 1.2, enemy: true}, {kind: 'tank', pts: JAW_T[1], from: T15 + 1.6, to: T_MAR, n: 3, v: 0.2, once: true, gap: 0.13, k: 1.2, enemy: true},
  {kind: 'tank', pts: PUSH[0], from: T_MAR + 0.2, to: T_SPR - 0.1, n: 3, v: 0.36, once: true, gap: 0.2, k: 1.25}, {kind: 'foot', pts: PUSH[1], from: T_MAR + 0.3, to: T_SPR - 0.1, n: 3, v: 0.3, once: true, gap: 0.22, k: 1.25},
  {kind: 'foot', pts: part(SUPPLY, 0.15, 1), from: T_RD, to: T_NG - 0.1, n: 9, v: 0.05, k: 1.15}, {kind: 'train', pts: NGR, from: T_NG + 1.4, to: T_MAY + 0.3, n: 2, v: 0.16, load: true, k: 0.95}, {kind: 'aid', pts: REV(NGR), from: T_NGW, to: T_MAY + 0.4, n: 3, v: 0.16, k: 1.15},
  ...RETREAT.map((p, i): Mover => ({kind: 'foot', pts: p, from: T_MAY + 1.0 + i * 0.15, to: T_LATE + 0.4, n: 4, v: 0.24, k: 1.1})), {kind: 'cav', pts: LEAVE, from: T_PART - 0.4, to: T_LATE + 1.2, n: 4, v: 0.24, k: 1.1}, {kind: 'truck', pts: LEAVE, from: T_PART - 0.1, to: T_LATE + 1.2, n: 4, v: 0.24, k: 1.05, load: true},
  {kind: 'tank', pts: JAW_T[0], from: T_LATE + 0.3, to: T_IN + 0.2, n: 3, v: 0.32, once: true, gap: 0.13, k: 1.2, enemy: true}, {kind: 'tank', pts: JAW_T[1], from: T_LATE + 0.3, to: T_IN + 0.2, n: 3, v: 0.32, once: true, gap: 0.13, k: 1.2, enemy: true},
  ...PUSH2.map((p, i): Mover => ({kind: i < 2 ? 'tank' : 'foot', pts: p, from: T_JUN + 0.4 + i * 0.12, to: T19 + 0.7, n: 3, v: 0.32, k: 1.2})), {kind: 'tank', pts: PUSH[0], from: T19 + 0.5, to: T_300 + 0.4, n: 4, v: 0.42, once: true, gap: 0.16, k: 1.3}, {kind: 'aid', pts: EXIT, from: T_2000 - 0.6, to: T_SHUT + 0.5, n: 7, v: 0.13, k: 1.3},
  {kind: 'foot', pts: REBORN, from: T_NEW + 0.6, to: T_18 + 0.9, n: 5, v: 0.24, k: 1.15}, {kind: 'tank', pts: ISK_E[0], from: T_18 + 0.6, to: T_PRV + 0.4, n: 3, v: 0.26, once: true, gap: 0.16, k: 1.2}, {kind: 'foot', pts: ISK_E[1], from: T_18 + 0.6, to: T_PRV + 0.4, n: 3, v: 0.26, once: true, gap: 0.18, k: 1.2}, {kind: 'foot', pts: ISK_W[0], from: T_18 + 0.7, to: T_PRV + 0.4, n: 3, v: 0.27, once: true, gap: 0.18, k: 1.2}, {kind: 'foot', pts: ISK_W[1], from: T_18 + 0.7, to: T_PRV + 0.4, n: 3, v: 0.27, once: true, gap: 0.18, k: 1.2},
  {kind: 'train', pts: HOME, from: FIN_T + 0.6, to: END, n: 3, v: 0.12, k: 0.95},
];
export type Line = {from: number; to: number; pts: LL[]; kind: 'rail' | 'road' | 'hwy'; dur: number};
export const LINES: Line[] = [
  {from: T_CAV - 0.2, to: T28 + 1.6, pts: part(ROAD, 0, 0.82), kind: 'road', dur: 6.5}, {from: T_NAR + 0.2, to: T_CLO + 1.2, pts: SUPPLY, kind: 'road', dur: 1.3}, {from: T_BOG, to: T_NG, pts: SUPPLY, kind: 'road', dur: 0.8}, {from: T_NG + 0.2, to: T_MAY + 1.0, pts: NGR, kind: 'rail', dur: 2.6}, {from: FIN_T + 0.2, to: END, pts: HOME, kind: 'rail', dur: 1.6},
];
// 40 фигурок: каждая — тысяча человек; 13 уходят по коридору
export const MEN_T = {from: -1, go: T_OUT13 - 0.1, end: e_('вышли тринадцать'), to: T_Q + 0.5}, MEN2_T = {from: T_IN - 0.1, to: T_JUN + 0.3};
export const GROUPS_T: [number, number][] = [[T_RISE - 0.4, T_FIRE + 0.6]];
export const LOCKS = [{from: e_('горловина закрыта') - 0.35, to: T_MAR + 0.2, at: [31.428, 58.838] as LL}, {from: e_('захлопывается') - 0.45, to: T_IN + 0.5, at: [31.428, 58.838] as LL}, {from: e_('закрывается снова') - 0.45, to: T25 + 0.3, at: [31.428, 58.838] as LL}, {from: tw('навсегда'), to: T_VL + 0.6, at: [31.428, 58.838] as LL}];
export const FINDS_T: [number, number] = [T_NOW + 0.3, T_NEW + 0.3];
export const FLASH_T: [number, number] = [T_PRV + 0.1, FIN_T + 0.4];

// подписи на карте (постоянного размера)
export const LABELS: {t: string; at: LL; z: [number, number]; sz?: number; hide?: [number, number][]; col?: string}[] = [
  {t: 'ЛАДОЖСКОЕ ОЗЕРО', at: [31.45, 60.35], z: [2.2, 3.6], sz: 26, col: '#CFE0F7'}, {t: 'ВОЛХОВ', at: [31.685, 58.80], z: [11, 40], sz: 26, col: '#A9D0FF'}, {t: 'КЕРЕСТЬ', at: [31.292, 58.822], z: [13, 40], sz: 22, col: '#A9D0FF', hide: [[-1, T_Q], [T_NG - 0.5, T_MAY + 1], [T25, T_VL]]}, {t: 'БОЛОТА', at: [31.36, 58.945], z: [7.4, 11], sz: 22, col: '#BFE0FF', hide: [[-1, T_BOG + 0.4], [T_NG, 9999]]},
];
export type Ruler = {from: number; to: number; a: LL; b: LL; label: string; left?: boolean};
export const RULERS: Ruler[] = [
  {from: T_4 + 0.9, to: T_CUT + 0.2, a: [31.196, 59.317], b: CITY.lyuban, label: '4 КМ'}, {from: T_12 + 0.4, to: T15 + 0.6, a: [31.424, 58.8915], b: [31.424, 58.7845], label: '12 КМ', left: true},
  {from: e_('восемьсот') - 0.5, to: T_SPR + 0.1, a: [31.428, 58.8416], b: [31.428, 58.8344], label: '800 М'}, {from: T_300 + 0.3, to: T_2000 + 0.6, a: [31.428, 58.8394], b: [31.428, 58.8366], label: '300 М'},
];
// плашки частей на карте
export type Chip = {n: string; at: LL | ((t: number) => LL); from: number; to: number; ours: boolean};
const RP = ROAD.map(p => project(p[0], p[1])), RL = RP.slice(1).map((q, i) => Math.hypot(q[0] - RP[i][0], q[1] - RP[i][1])), RT = RL.reduce((a, c) => a + c, 0);
export const marchPos = (t: number): LL => { let want = RT * marchAt(t); for (let i = 0; i < RL.length; i++) { if (want <= RL[i]) { const f = want / RL[i]; return [ROAD[i][0] + (ROAD[i + 1][0] - ROAD[i][0]) * f, ROAD[i][1] + (ROAD[i + 1][1] - ROAD[i][1]) * f]; } want -= RL[i]; } return ROAD[ROAD.length - 1]; };
const along = (P: LL[], u: number): LL => { const v = Math.min(0.9999, Math.max(0, u)) * (P.length - 1), i = Math.floor(v), f = v - i; return [P[i][0] + (P[i + 1][0] - P[i][0]) * f, P[i][1] + (P[i + 1][1] - P[i][1]) * f]; };
const rebornPos = (t: number): LL => { const u = Math.min(1, Math.max(0, (t - T_NEW - 0.3) / 1.8)); return along(REBORN, 0.62 * u * u * (3 - 2 * u)); };
const N2 = '2-я УДАРНАЯ АРМИЯ';
export const CHIPS: Chip[] = [
  {n: N2, at: [31.95, 59.25], from: T_2SH - 0.1, to: T13 + 0.2, ours: true}, {n: N2, at: [31.72, 58.896], from: T13 + 0.9, to: T_CAV - 0.1, ours: true}, {n: '13-й КАВКОРПУС', at: [31.17, 58.965], from: T_CAV + 1.2, to: T_60 + 0.2, ours: true}, {n: N2, at: [30.86, 59.02], from: T_60 + 1.2, to: T_MEET + 0.3, ours: true},
  {n: 'ЛЕНИНГРАДСКИЙ ФРОНТ', at: [31.80, 59.285], from: T_MEET + 0.6, to: T28 + 0.4, ours: true}, {n: N2, at: [31.0, 59.0], from: T_MEET + 0.5, to: T28 + 0.3, ours: true}, {n: 'РАЗВЕДЧИКИ', at: [31.195, 59.352], from: T_SC, to: T_CUT + 0.1, ours: true}, {n: 'ПЕРЕДОВОЙ ОТРЯД', at: [31.16, 59.283], from: T_CUT + 0.4, to: T_NOT + 0.9, ours: true},
  {n: N2, at: [30.98, 59.05], from: T_NAR + 0.8, to: T_12 + 0.1, ours: true}, {n: 'НЕМЦЫ', at: [31.35, 58.785], from: T15 + 0.3, to: T_CLO + 0.4, ours: false}, {n: '2-я УДАРНАЯ', at: [31.34, 58.855], from: T_CLO, to: T_MAR + 0.6, ours: true},
  {n: N2, at: [31.12, 58.985], from: T_BOG + 0.8, to: T_NG + 0.1, ours: true}, {n: N2, at: [31.03, 59.10], from: T_MAY + 1.0, to: T_PART + 0.4, ours: true}, {n: 'НЕМЦЫ', at: [31.36, 58.787], from: T_LATE + 0.9, to: T_IN + 0.2, ours: false}, {n: 'НЕМЦЫ', at: [31.50, 58.905], from: T_LATE + 0.9, to: T_IN + 0.2, ours: false},
  {n: '59-я АРМИЯ', at: [31.515, 58.862], from: T_JUN + 0.6, to: T19 + 0.7, ours: true}, {n: '2-я УДАРНАЯ', at: [31.325, 58.868], from: T_JUN + 0.6, to: T19 + 1.2, ours: true}, {n: '2-я УДАРНАЯ', at: [31.315, 58.872], from: T25 + 1.0, to: T_NOSH + 0.6, ours: true}, {n: 'СВОИ', at: [31.487, 58.8295], from: T_RISE, to: T_MORN, ours: true},
  {n: N2, at: rebornPos, from: T_NEW + 0.4, to: T_18 + 0.4, ours: true}, {n: '2-я УДАРНАЯ', at: [31.30, 59.915], from: T_18 + 1.0, to: T_PRV + 0.1, ours: true}, {n: '67-я АРМИЯ', at: [30.955, 59.905], from: T_18 + 1.2, to: T_PRV + 0.1, ours: true},
];

export type WK = 'hook' | 'months' | 'live' | 'ammo' | 'cargo' | 'gauge' | 'bread' | 'order' | 'june' | 'clock' | 'decades';
export type Call =
  | {k: 'counter'; from: number; to: number; n: number; text: string; y?: number; plus?: boolean; pre?: string; suf?: string}
  | {k: 'stamp'; from: number; to: number; text: string; y?: number; rot?: number; color?: string; size?: number; under?: boolean}
  | {k: 'card'; from: number; to: number; who?: string; name: string; text: string; y?: number; portrait?: string}
  | {k: 'title'; from: number; to: number; a: string; b: string; y?: number}
  | {k: WK; from: number; to: number; y: number};
const RED = '#FF5A4D', W_ = '#FFFFFF', GR = '#C9CED8', ICE = '#D9ECFF';
const Y = 470;
const st = (from: number, to: number, text: string, color: string, o: {rot?: number; size?: number; y?: number} = {}): Call => ({k: 'stamp', from, to, text, color, y: Y, rot: -3, size: 70, ...o});
const ti = (from: number, to: number, a: string, b: string): Call => ({k: 'title', from, to, a, b, y: 430});
const wg = (k: WK, from: number, to: number, y = 430): Call => ({k, from, to, y});
const CALLS_RAW: Call[] = [
  wg('hook', -0.6, T_Q - 0.08), ti(T_Q - 0.02, T_SAMA - 0.12, 'ШЛА СПАСАТЬ', 'ЛЕНИНГРАД'), st(T_SAMA - 0.05, T_JAN - 0.2, 'САМА В ОКРУЖЕНИИ?', C.accent, {rot: 3, size: 78}),
  ti(T_JAN - 0.05, T_5M - 0.1, 'ЯНВАРЬ', 'СОРОК ВТОРОГО'), wg('months', T_5M - 0.05, T_HUN - 0.1), st(T_HUN + 0.05, T_GO - 0.12, 'ГОРОД УМИРАЕТ ОТ ГОЛОДА', RED, {size: 60}), ti(T_GO - 0.05, T_2SH - 0.12, 'ЗАДАЧА:', 'ПРОБИТЬ ДОРОГУ К ГОРОДУ'), st(T_2SH - 0.05, T13 - 0.1, 'ВТОРАЯ УДАРНАЯ АРМИЯ', C.accent, {rot: 3, size: 66}),
  ti(T13 - 0.05, T_BRK - 0.12, '13 ЯНВАРЯ', 'ПО ЛЬДУ ЧЕРЕЗ ВОЛХОВ'), st(T_BRK - 0.02, T_MB - 0.1, 'ОБОРОНА ПРОРВАНА', C.accent, {size: 76}), ti(T_MB - 0.05, T_CAV - 0.12, 'ПРОРЫВ', 'У МЯСНОГО БОРА'), st(T_CAV + 0.1, T_60 - 0.12, 'КОННИЦА УХОДИТ В БРЕШЬ', W_, {rot: 3, size: 60}),
  wg('live', T_60 - 0.05, T_SC - 0.1), st(T_SC - 0.05, T_CUT - 0.1, 'РАЗВЕДЧИКИ У ОКРАИНЫ', W_, {size: 64}), st(T_CUT, T_AMMO - 0.1, 'ОТРЯД ОТРЕЗАН', RED, {rot: 3, size: 80}), wg('ammo', T_AMMO - 0.05, T_NOT - 0.1), st(T_NOT - 0.02, T_NAR - 0.1, 'ЛЮБАНЬ НЕ ВЗЯТЬ', RED, {size: 78}),
  ti(T_NAR - 0.02, T_12 - 0.12, 'ВСЁ ДЕРЖИТСЯ', 'НА ОДНОЙ ГОРЛОВИНЕ'), wg('gauge', T_12 - 0.05, T_ALL - 0.12), wg('cargo', T_ALL - 0.05, T15 - 0.12), wg('gauge', T15 - 0.05, T_MAR - 0.15), wg('gauge', T_MAR + 0.0, T_SPR - 0.12),
  ti(T_SPR - 0.05, T_RD - 0.12, 'ПРИШЛА ВЕСНА', 'БОЛОТА ТАЮТ'), st(T_RD - 0.02, T_50 - 0.12, 'ГРУЗЫ НЕСУТ НА РУКАХ', W_, {size: 62}), wg('bread', T_50 - 0.05, T_HOR - 0.12), st(T_HOR - 0.05, T_NG - 0.12, 'ЕДЯТ ПАВШИХ ЛОШАДЕЙ', RED, {rot: 3, size: 64}),
  ti(T_NG - 0.05, T_NGW - 0.12, 'ПО ПОЯС В ВОДЕ', 'СТРОЯТ УЗКОКОЛЕЙКУ'), st(T_NGW + 0.02, T_MAY - 0.12, 'ТУДА ХЛЕБ, ОБРАТНО РАНЕНЫХ', C.accent, {size: 56}),
  wg('order', T_MAY - 0.05, T_PART - 0.1), st(T_PART - 0.05, T_LATE - 0.12, 'ЧАСТЬ ВОЙСК УСПЕВАЕТ ВЫЙТИ', W_, {size: 56}), ti(T_LATE - 0.02, T_TRAP - 0.12, '30 МАЯ', 'НЕМЦЫ БЬЮТ СНОВА'), st(T_TRAP - 0.03, T_IN - 0.12, 'ЛОВУШКА ЗАХЛОПНУЛАСЬ', RED, {rot: 3, size: 66}), {k: 'counter', from: T_IN - 0.05, to: T_JUN - 0.12, n: 40000, text: 'ЧЕЛОВЕК В КОЛЬЦЕ', y: 430},
  wg('june', T_JUN - 0.05, T19 - 0.1), ti(T19 - 0.05, T_300 - 0.12, '19 ИЮНЯ', 'ТАНКИ ПРОБИЛИСЬ'), wg('gauge', T_300 - 0.05, T_2000 - 0.12), {k: 'counter', from: T_2000 - 0.05, to: T_SHUT - 0.12, n: 2000, text: 'РАНЕНЫХ ВЫНЕСЛИ', y: 430}, st(T_SHUT - 0.05, T25 - 0.12, 'ПРОХОД ЗАКРЫТ', RED, {rot: 3, size: 80}),
  ti(T25 - 0.02, T_ABLE - 0.12, 'НОЧЬ', 'НА 25 ИЮНЯ'), st(T_ABLE - 0.05, T_RISE - 0.12, 'ИДУТ ВСЕ, КТО МОЖЕТ', W_, {size: 66}), st(T_RISE - 0.05, T_NOSH - 0.12, 'ПОСЛЕДНИЙ ПРОРЫВ', C.accent, {rot: 3, size: 74}), st(T_NOSH - 0.03, T_FIRE - 0.12, 'СНАРЯДОВ НЕТ', RED, {rot: 3, size: 84}), st(T_FIRE + 0.1, T_VAL - 0.12, 'ОГОНЬ С ДВУХ СТОРОН', RED, {size: 66}), ti(T_VAL - 0.05, T_MORN - 0.12, 'ДОЛИНА', 'СМЕРТИ'), wg('clock', T_MORN - 0.05, T_VL - 0.12),
  {k: 'card', from: T_VL - 0.02, to: T_VPL - 0.12, who: 'В', name: 'АНДРЕЙ ВЛАСОВ', text: 'Командующий 2-й ударной армией', portrait: 'vlasov', y: 470}, st(T_VPL - 0.05, T_VBR - 0.1, 'ПОПАДАЕТ В ПЛЕН', GR, {size: 74}), st(T_VBR - 0.05, T_SIL - 0.12, 'ПЕРЕХОДИТ К ВРАГУ', RED, {rot: 3, size: 74}), wg('decades', T_SIL - 0.03, T_NOW - 0.12),
  ti(T_NOW - 0.02, T_FND - 0.15, 'БОЙЦОВ НАХОДЯТ', 'ДО СИХ ПОР'), {k: 'counter', from: T_FND - 0.02, to: T_NEW - 0.12, n: 40000, suf: '+', text: 'ПОХОРОНИЛИ ПОИСКОВИКИ', y: 430},
  st(T_NEW - 0.02, T_18 - 0.1, 'АРМИЮ СОБРАЛИ ЗАНОВО', C.accent, {size: 66}), ti(T_18 - 0.03, T_43 - 0.12, 'ОПЕРАЦИЯ', '«ИСКРА»'), st(T_PRV - 0.05, FIN_T - 0.1, 'БЛОКАДА ПРОРВАНА', C.accent, {rot: 3, size: 76}),
];

// ── стрелки ──
export type Path = {from: number; to: number; pts: LL[]; color: string; dur: number; arrow?: boolean; w?: number; dash?: string; x?: boolean; tl?: TLs; f?: (t: number) => number};
const GRY = '#B8BFCC', OUR = '#FF6A5A', YEL = '#FFC531';
const P = (from: number, to: number, pts: LL[], color: string, dur: number, w = 15, o: Partial<Path> = {}): Path => ({from, to, pts, color, dur, arrow: true, w, ...o});
export const PATHS: Path[] = [
  P(T_Q + 0.9, T_SAMA + 1.0, TO_LEN, YEL, 1.8, 17, {dash: '24 14'}), P(tw('дорогу') - 0.2, T13 + 0.3, TO_LEN, YEL, 2.0, 17, {dash: '24 14'}), ...HIT13.map((p, i) => P(T13 + 0.6 + i * 0.18, T_CAV + 0.1, p, OUR, 2.0, 17)), ...BREACH.map((p, i) => P(T_CAV + 0.1 + i * 0.4, T_60 + 0.4, p, OUR, 2.4, 16)),
  P(T_60 + 0.6, T28 + 0.5, part(ROAD, 0, 0.8), YEL, 2.4, 9, {dash: '16 12', arrow: false}), P(T_60 + 0.2, T_SC + 0.2, ROAD, OUR, 1, 14, {f: marchAt}), P(T_MEET + 0.3, T28 + 0.6, AR54, OUR, 1.6, 16), P(T_NOT, T_NAR + 0.1, [[31.195, 59.318], [31.215, 59.33], [31.235, 59.342]], OUR, 0.6, 12, {x: true}),
  P(T15 + 0.2, T_MAR + 0.1, JAW[0], GRY, 4.6, 24), P(tw('с юга') + 0.3, T_MAR + 0.1, JAW[1], GRY, 3.8, 24), ...PUSH.map((p, i) => P(T_MAR + 0.2 + i * 0.15, T_800 + 1.0, p, OUR, 1.4, 16)), P(T_LATE + 0.4, T_IN + 0.3, JAW[0], GRY, 2.8, 24), P(T_LATE + 0.4, T_IN + 0.3, JAW[1], GRY, 2.8, 24),
  ...RETREAT.map((p, i) => P(T_MAY + 0.9 + i * 0.15, T_LATE + 0.2, p, OUR, 2.6, 12, {dash: '16 11'})), ...PUSH2.map((p, i) => P(T_JUN + 0.4 + i * 0.25, T19 + 0.5, p, OUR, 1.4, 15, {x: true})), P(T19 + 0.7, T_300 + 0.3, PUSH[0], OUR, 1.6, 18), P(T19 + 0.8, T_300 + 0.3, PUSH[1], OUR, 1.6, 16), P(T_2000 + 0.2, T_SHUT + 0.1, EXIT, YEL, 1.8, 9, {dash: '16 11'}),
  P(T_VL + 0.7, T_SIL + 0.3, VLASOV, GRY, 2.4, 12, {dash: '16 11'}), P(T_NEW + 0.3, T_18 + 0.8, REBORN, YEL, 1.8, 15, {dash: '22 13'}), ...ISK_E.map((p, i) => P(T_18 + 0.7 + i * 0.12, FIN_T, p, OUR, 2.4, 18)), ...ISK_W.map((p, i) => P(T_18 + 0.8 + i * 0.12, FIN_T, p, OUR, 2.3, 16)),
];
export type Marker = {from: number; to: number; at: [number, number]; label: string; color?: string; side?: 'right' | 'left'; below?: boolean};
const WH = '#FFFFFF', AMB = '#FFC531';
export const MARKERS: Marker[] = [
  {from: T_Q + 0.4, to: T13 + 0.1, at: CITY.leningrad, label: 'ЛЕНИНГРАД', color: AMB, side: 'left'}, {from: 0.2, to: T_Q + 0.6, at: CITY.myasnoy, label: 'МЯСНОЙ БОР', color: WH, side: 'right'}, {from: T_JAN + 1.2, to: T_GO + 0.4, at: CITY.shlis, label: 'ШЛИССЕЛЬБУРГ', color: GR, side: 'right'}, {from: T_JAN + 1.2, to: T_GO + 0.4, at: CITY.mga, label: 'МГА', color: GR, side: 'right'},
  {from: T_MB - 0.2, to: T_60 + 0.6, at: CITY.myasnoy, label: 'МЯСНОЙ БОР', color: AMB, side: 'right'}, {from: T_60 + 0.7, to: T_MEET + 0.3, at: CITY.myasnoy, label: 'МЯСНОЙ БОР', color: WH, side: 'right'}, {from: T_LYU, to: T_NAR + 0.8, at: CITY.lyuban, label: 'ЛЮБАНЬ', color: AMB, side: 'right'}, {from: T_60 + 0.8, to: T_4, at: CITY.chudovo, label: 'ЧУДОВО', color: GR, side: 'right'}, {from: T28 + 1.2, to: T_4 + 1.4, at: CITY.gorka, label: 'КРАСНАЯ ГОРКА', color: WH, side: 'left'},
  {from: T_NAR + 0.8, to: T_12, at: CITY.lyuban, label: 'ЛЮБАНЬ', color: GR, side: 'right'}, {from: T_NAR + 0.5, to: T_800 - 0.2, at: CITY.myasnoy, label: 'МЯСНОЙ БОР', color: AMB, side: 'right'}, {from: T_NG + 0.5, to: T_MAY + 0.4, at: CITY.myasnoy, label: 'МЯСНОЙ БОР', color: WH, side: 'right'}, {from: T_MAY + 1.0, to: T_300, at: CITY.myasnoy, label: 'МЯСНОЙ БОР', color: WH, side: 'right'}, {from: T_SHUT, to: T_VL + 1.4, at: CITY.myasnoy, label: 'МЯСНОЙ БОР', color: WH, side: 'right', below: true},
  {from: T_VPL - 0.3, to: T_SIL + 0.6, at: CITY.tuhov, label: 'ТУХОВЕЖИ', color: AMB, side: 'right'}, {from: T_NOW + 0.8, to: T_NEW + 0.2, at: CITY.myasnoy, label: 'МЯСНОЙ БОР', color: AMB, side: 'left', below: true}, {from: T_NEW + 0.6, to: T_18 + 0.8, at: CITY.leningrad, label: 'ЛЕНИНГРАД', color: AMB, side: 'left'}, {from: T_18 + 1.4, to: FIN_T + 0.5, at: CITY.shlis, label: 'ШЛИССЕЛЬБУРГ', color: WH, side: 'left'}, {from: FIN_T + 0.7, to: END, at: CITY.leningrad, label: 'ЛЕНИНГРАД', color: AMB, side: 'left', below: true},
];

// ── фото-плашки ──
export type Plate = {pos?: string; fit?: 'contain'; from: number; to: number; img: string; cap: string; rot: number; shift?: number};
const PLATES_RAW: Plate[] = [
  {from: T_HUN - 0.05, to: T_GO - 0.12, img: 'city', cap: 'ЗА ВОДОЙ · БЛОКАДНЫЙ ЛЕНИНГРАД', rot: -1.2}, {from: T_CAV - 0.02, to: T_60 - 0.12, img: 'cavalry', cap: 'СОВЕТСКАЯ КОННИЦА, ЗИМА 1942', rot: 1.2}, {from: T_RD - 0.05, to: T_50 - 0.12, img: 'mud', cap: 'ВОЛХОВСКИЙ ФРОНТ, ВЕСНА 1942', rot: -1.2}, {from: T_NGW - 0.05, to: T_MAY - 0.12, img: 'narrow', cap: 'УЗКОКОЛЕЙКА НА ВОЛХОВСКОМ ФРОНТЕ', rot: 1.2},
  {from: T_FND - 0.05, to: T_NEW - 0.12, img: 'memorial', cap: 'МЕМОРИАЛ В МЯСНОМ БОРУ', rot: -1.2}, {from: T_43 - 0.05, to: FIN_T - 0.08, img: 'meeting', cap: 'ВСТРЕЧА ФРОНТОВ · ЯНВАРЬ 1943', rot: 1.2, shift: 300},
];
export const PLATES: Plate[] = PLATES_RAW.filter(p => PHOTOS[p.img]);
const HGT: Record<string, number> = {counter: 260, stamp: 130, card: 190, title: 190, hook: 350, months: 210, live: 250, ammo: 240, cargo: 310, gauge: 320, bread: 335, order: 325, june: 315, clock: 315, decades: 325};
export const CALL_H = (c: Call) => HGT[c.k];
// выноски, которые по времени пересекаются с фото-плашкой (y 440–905), уезжают под неё
export const CALLS: Call[] = CALLS_RAW.map(c => {
  const y0 = (c as any).y ?? Y, hit = PLATES.some(p => Math.min(p.to, c.to) - Math.max(p.from, c.from) > 0.05 && y0 < 915 && y0 + CALL_H(c) > 440);
  return hit && (c.k === 'counter' || c.k === 'stamp') ? ({...c, y: c.k === 'counter' ? 905 : 948} as Call) : c;
});

// пока на экране фото-плашка, карта уходит чуть ниже (px, плавная огибающая); близкие плашки сливаются в один интервал
const SHIFT_IV: {from: number; to: number; k: number}[] = (() => {
  const iv: {from: number; to: number; k: number}[] = [];
  [...PLATES].sort((a, b) => a.from - b.from).forEach(p => {
    const k = p.shift ?? 170, last = iv[iv.length - 1];
    if (last && p.from - last.to < 3) { last.to = Math.max(last.to, p.to); last.k = Math.max(last.k, k); }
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
