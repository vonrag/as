import {PHOTOS} from './theme';
import words from './audio-words.json';
import {project, CITY, MAP_W, LL, HWY, HWY_E, HWY_V, WAR, WAR_M, COLUMN, NEAR_Y, NORTH, SOUTH, AWAIT, N_F, S_F, LEN_R, TO_YUKH, BOLD, N_PUSH, YUKH_IN, JAW_N, JAW_S, BUD, BREAK, ESC, DEF_Y, MOZH, RES, BRIDGE_LL} from './geo';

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
export const T_Q = tw('Как за'), T_OST = tw('осталась'), T_2 = tw('Второе октября'), T_NEM = tw('Немцы начинают'), T_TY = tw('Тайфун'), T_300 = tw('До Москвы'), T_SOV = tw('Советское командование'), T_SH = tw('вдоль шоссе'), T_STR = tw('Самые сильные'), T_OBH = tw('Но немцы'), T_SEV = tw('С севера'), T_YUG = tw('С юга'), T_TAI = tw('её тайно'), T_LUD = tw('Людей на'), T_VTR = tw('втрое'), T_TNK = tw('а танков');
export const T_OB = tw('Оборона прорвана'), T_K3 = tw('К исходу'), T_80 = tw('южный клин'), T_50 = tw('северный'), T_BOL = tw('Генерал Болдин'), T_NAV = tw('навстречу'), T_3D = tw('Три дня'), T_NOS = tw('но клин'), T_5 = tw('Пятое октября') + 0.75, T_LET = tw('Советские лётчики'), T_KOL = tw('колонну'), T_25 = tw('двадцать пять'), T_200 = tw('До Москвы', 1), T_NEV = tw('Лётчикам'), T_NEV2 = tw('не верят'), T_SB = tw('Командующего'), T_PAN = tw('обвиняют'), T_UZH = tw('А немцы'), T_ST = tw('Сталин требует'), T_57 = tw('пять семь');
export const T_PRI = tw('Приказ отходить'), T_6 = tw('только шестого'), T_PZ = tw('Поздно'), T_7 = tw('Седьмого октября'), T_SX = tw('сходятся'), T_KZ = tw('Кольцо закрыто'), T_4 = tw('Внутри'), T_37 = tw('А вместе'), T_NI = tw('В ночь'), T_ZV = tw('звонит'), T_PUT = tw('пути на'), T_UT = tw('Утром'), T_MED = tw('в Медыни'), T_TRI = tw('трёх');
export const T_KO = tw('Но кольцо'), T_LUK = tw('Генерал Лукин'), T_PRO = tw('на прорыв'), T_BOG = tw('у села'), T_12 = tw('Двенадцатого'), T_BR = tw('пробить'), T_ZAK = tw('но немцы', 1), T_VYR = tw('Вырваться'), T_SAM = tw('Сам Лукин'), T_PLEN = tw('и попадает'), T_CE = tw('Цена страшная'), T_780 = tw('Два фронта'), T_POL = tw('Больше полумиллиона');
export const T_I = tw('И всё'), T_28 = tw('двадцать восемь'), T_DOR = tw('На дороге', 1), T_VST = tw('встретили'), T_STA = tw('десантники'), T_POD = tw('и подольские'), T_AK = tw('А к'), T_SHL = tw('уже шли'), T_14 = tw('четырнадцать дивизий'), T_16 = tw('и шестнадцать'), FIN_T = tw('Дорога на', 1) - 0.05, FIN2_T = tw('Её успели') - 0.05, FIN3_T = tw('пока под') - 0.05;

// ── камера (центр кадра — y 1000: сверху место под виджеты) ──
const c_ = (t: number, at: LL, z: number): Cam => ({t, at, z});
const CAM_RAW: Cam[] = [
  c_(0, [34.95, 55.05], 3.3), c_(T_2 - 0.3, [35.05, 55.05], 3.6), c_(T_NEM, [35.0, 55.0], 3.55), c_(T_300, [35.0, 55.0], 3.45), c_(T_SOV - 0.3, [35.0, 55.0], 3.55),
  c_(T_SOV + 1.7, [33.6, 55.05], 5.0), c_(T_STR - 0.2, [33.5, 55.05], 5.4), c_(T_STR + 1.4, [32.95, 55.1], 8.4), c_(T_OBH - 0.1, [32.95, 55.1], 8.8), c_(T_OBH + 1.8, [33.55, 54.95], 3.75), c_(T_TAI - 0.2, [33.5, 54.95], 3.95), c_(T_TAI + 1.5, [32.3, 57.3], 2.05), c_(T_LUD - 0.6, [32.3, 57.3], 2.08),
  c_(T_LUD + 1.6, [33.55, 54.98], 3.7), c_(T_OB - 0.1, [33.5, 55.0], 3.95), c_(T_OB + 1.6, [33.45, 54.95], 4.8), c_(T_K3 - 0.1, [33.5, 54.98], 4.9), c_(T_K3 + 2.0, [33.85, 54.98], 4.2), c_(T_BOL - 0.1, [33.9, 55.0], 4.4), c_(T_BOL + 1.7, [33.62, 55.57], 12.6), c_(T_3D, [33.62, 55.57], 13.6), c_(T_5 - 0.8, [33.65, 55.58], 14.6),
  c_(T_5 + 1.7, [34.68, 54.62], 8.8), c_(T_KOL - 0.1, [34.72, 54.64], 11), c_(T_25 + 0.4, [34.76, 54.665], 15.5), c_(T_200 - 0.2, [34.84, 54.68], 16.5), c_(T_200 + 1.7, [36.35, 55.3], 5.1), c_(T_SB - 0.2, [36.35, 55.3], 5.4), c_(T_UZH - 1.4, [35.95, 55.05], 7), c_(T_UZH + 1.0, [35.235, 54.765], 27), c_(T_ST - 0.2, [35.235, 54.765], 31),
  c_(T_ST + 2.2, [36.25, 55.3], 5.4), c_(T_PRI - 0.1, [36.25, 55.3], 5.6), c_(T_PRI + 1.8, [33.95, 55.08], 6.4), c_(T_7 - 0.1, [33.95, 55.1], 6.9), c_(T_SX, [34.2, 55.22], 9.5), c_(T_KZ - 0.2, [34.2, 55.28], 10.8), c_(T_KZ + 1.8, [33.75, 55.09], 7.2), c_(T_37 - 0.1, [33.75, 55.09], 7.5), c_(T_37 + 1.7, [34.1, 55.67], 3.2), c_(T_NI - 0.1, [34.1, 55.67], 3.3),
  c_(T_NI + 1.8, [36.4, 55.42], 5.3), c_(T_UT - 0.2, [36.4, 55.42], 5.7), c_(T_UT + 1.6, [36.25, 55.12], 9), c_(T_MED - 0.3, [36.15, 55.08], 10), c_(T_MED + 1.7, [35.878, 54.982], 34), c_(T_KO - 0.3, [35.874, 54.98], 39),
  c_(T_KO + 2.4, [33.93, 55.17], 11), c_(T_LUK + 0.4, [33.93, 55.19], 12), c_(T_PRO, [33.98, 55.26], 17), c_(T_BOG + 1.2, [34.05, 55.325], 30), c_(T_ZAK, [34.075, 55.335], 36), c_(T_VYR - 0.1, [34.08, 55.34], 38), c_(T_SAM - 0.2, [34.07, 55.335], 33), c_(T_CE - 0.2, [34.03, 55.3], 22),
  c_(T_CE + 2.0, [34.1, 55.3], 6.2), c_(T_I - 0.3, [34.1, 55.3], 5.8), c_(T_I + 1.6, [33.85, 55.25], 9.4), c_(T_DOR - 0.1, [33.88, 55.25], 10.2), c_(T_DOR + 2.2, [35.3, 54.785], 26), c_(T_AK - 0.2, [35.31, 54.788], 31),
  c_(T_AK + 2.4, [36.7, 55.5], 4.2), c_(FIN_T - 0.2, [36.65, 55.5], 4.3), c_(FIN_T + 1.8, [35.5, 55.45], 4.1), c_(FIN3_T, [35.45, 55.45], 4.25), c_(END, [35.4, 55.45], 4.6),
];
const ZOOM_RATE = 1.45, PAN_RATE = 360, MIN_GAP = 0.15;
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

// ── фронт: фаза → фаза, доля перехода; в хуке неделя пролетает за 4 секунды и отматывается назад ──
const ph = (t: number, f: number) => ({t, f});
export type TLs = {t: number; f: number}[];
export const smo = (tl: TLs, t: number) => { let i = 0; while (i < tl.length - 1 && tl[i + 1].t <= t) i++; const a = tl[i], b = tl[Math.min(i + 1, tl.length - 1)], u = b.t === a.t ? 0 : Math.min(1, Math.max(0, (t - a.t) / (b.t - a.t))); return a.f + (b.f - a.f) * u * u * (3 - 2 * u); };
export const HOOK_E = 3.75, REW: [number, number] = [T_2 - 0.42, T_2 + 0.85];
export const hookU = (t: number) => { const u = Math.min(1, Math.max(0, (t + 0.35) / (HOOK_E + 0.35))); return 1.15 * u - 0.15 * u * u; };   // быстрое начало, без замедлений на датах
export const FRONT_TL: TLs = [ph(0, 0), ph(T_OB + 0.1, 0), ph(T_OB + 1.9, 1), ph(T_K3 + 0.9, 1), ph(T_50 + 1.0, 2), ph(T_3D, 2), ph(T_5 + 0.3, 3), ph(T_7 - 0.1, 3), ph(T_KZ + 0.1, 4), ph(T_KO + 0.1, 4), ph(T_KO + 1.8, 5), ph(T_PRO, 5), ph(T_12 + 1.0, 6), ph(T_CE + 0.2, 6), ph(T_CE + 2.4, 7), ph(T_I - 0.3, 7), ph(T_I + 1.3, 5), ph(T_DOR + 0.1, 5), ph(T_DOR + 1.5, 4), ph(T_AK + 0.2, 4), ph(T_AK + 2.4, 5), ph(9999, 5)];
export type FS = {a: number; b: number; u: number};
export const frontAt = (t: number): FS => {
  if (t < REW[0]) { const p = 4 * hookU(t), a = Math.min(3, Math.floor(p)); return {a, b: a + 1, u: Math.min(1, p - a)}; }
  if (t < REW[1]) { const u = Math.max(0, (t - REW[0]) / (REW[1] - REW[0])); return {a: 4, b: 0, u: u * u * (3 - 2 * u)}; }
  let i = 0; while (i < FRONT_TL.length - 1 && FRONT_TL[i + 1].t <= t) i++; const A = FRONT_TL[i], B = FRONT_TL[Math.min(i + 1, FRONT_TL.length - 1)], v = B.t === A.t ? 0 : Math.min(1, Math.max(0, (t - A.t) / (B.t - A.t))); return {a: A.f, b: B.f, u: v * v * (3 - 2 * v)};
};
const wedgeF = (F: number[], t0: number) => (t: number) => { const s = frontAt(t), g = t < REW[1] + 0.4 ? 1 : Math.min(1, Math.max(0, (t - t0) / 1.3)), e = g * g * (3 - 2 * g); return Math.max(0.02, (F[s.a] + (F[s.b] - F[s.a]) * s.u) * e); };
const NF = wedgeF(N_F, T_SEV - 0.1), SF = wedgeF(S_F, T_YUG - 0.1);

// ── плашка даты; в начале дни бегут от 2 до 8 октября ──
export const hookDay = (t: number) => Math.min(7, 1 + Math.floor(7 * hookU(t) * 0.999));
const PILL: [number, string, string, string][] = [
  [T_2 - 0.05, '2 ОКТЯБРЯ', '1941', 'НАЧАЛО'], [T_TY - 0.05, '2 ОКТЯБРЯ', '1941', '«ТАЙФУН»'], [T_SOV - 0.05, '1 ОКТЯБРЯ', '1941', 'НАКАНУНЕ'], [T_OBH - 0.05, '2 ОКТЯБРЯ', '1941', 'УДАР'], [T_TAI - 0.05, 'СЕНТЯБРЬ', '1941', 'ПЕРЕБРОСКА'], [T_LUD - 0.05, '2 ОКТЯБРЯ', '1941', 'СИЛЫ'], [T_OB - 0.05, '2 ОКТЯБРЯ', '1941', 'ПРОРЫВ'],
  [T_K3 - 0.05, '3 ОКТЯБРЯ', '1941', 'КЛИНЬЯ'], [T_BOL - 0.05, '3 – 5 ОКТЯБРЯ', '1941', 'КОНТРУДАР'], [T_5 - 0.1, '5 ОКТЯБРЯ', '1941', 'ЮХНОВ'], [T_PRI - 0.05, '6 ОКТЯБРЯ', '1941', 'ПРИКАЗ'], [T_7 - 0.05, '7 ОКТЯБРЯ', '1941', 'ВЯЗЬМА'], [T_4 - 0.05, '7 ОКТЯБРЯ', '1941', 'КОТЁЛ'],
  [T_NI - 0.05, '8 ОКТЯБРЯ', '1941', 'НОЧЬ, 2:30'], [T_UT - 0.05, '8 ОКТЯБРЯ', '1941', 'УТРО'], [T_KO - 0.05, '10 ОКТЯБРЯ', '1941', 'КОТЁЛ'], [T_LUK - 0.05, '11 ОКТЯБРЯ', '1941', 'ПРОРЫВ'], [T_12 - 0.05, '12 ОКТЯБРЯ', '1941', 'ПРОРЫВ'], [T_SAM - 0.05, 'ОКТЯБРЬ', '1941', 'ПЛЕН'], [T_CE - 0.05, 'ОКТЯБРЬ', '1941', 'ЦЕНА'],
  [T_I - 0.05, '7 – 13 ОКТЯБРЯ', '1941', 'КОТЁЛ'], [T_DOR - 0.05, '5 – 10 ОКТЯБРЯ', '1941', 'ЮХНОВ'], [T_AK - 0.05, 'ОКТЯБРЬ', '1941', 'РЕЗЕРВЫ'],
];
export function dateAt(t: number) {
  if (t < T_2 - 0.4) { const d = hookDay(t); return {text: `${d + 1} ОКТЯБРЯ`, year: '1941', tag: 'ДЕНЬ ' + d}; }
  let v = PILL[0]; for (const p of PILL) if (t >= p[0]) v = p; return {text: v[1], year: v[2], tag: v[3]};
}

// ── состояние мира ──
export const NIGHT_TL: TLs = [ph(0, 0), ph(T_PRI, 0), ph(T_PZ, 0.25), ph(T_7, 0.1), ph(T_NI - 0.6, 0.1), ph(T_NI + 0.8, 0.95), ph(T_UT - 0.4, 0.9), ph(T_UT + 1.4, 0), ph(T_SAM - 0.3, 0), ph(T_SAM + 1.0, 0.45), ph(T_CE, 0.6), ph(T_CE + 1.4, 0.85), ph(T_I - 0.4, 0.8), ph(T_I + 0.8, 0), ph(9999, 0)];
export const SNOW_TL: TLs = [ph(0, 0), ph(T_NI - 0.2, 0), ph(T_NI + 1.2, 0.8), ph(T_UT, 0.75), ph(T_UT + 1.6, 0), ph(9999, 0)];   // первый снег — ночь на 7-е и следующие
export const RAIN_TL: TLs = [ph(0, 0), ph(T_LUK - 0.3, 0), ph(T_LUK + 0.8, 0.5), ph(T_CE, 0.5), ph(T_CE + 1.2, 0), ph(9999, 0)];
// немецкий заслон у Богородицкого: брешь открывается и закрывается (0 … 1)
export const GAP_TL: TLs = [ph(0, 0), ph(T_BR - 0.1, 0), ph(tw('брешь') + 0.35, 1), ph(T_ZAK + 0.35, 1), ph(tw('закрывают', 0, 'e') + 0.1, 0), ph(9999, 0)];
export const CORDON_ON: [number, number] = [T_PRO, T_CE + 1.2];

export type Ring = {from: number; to: number; pts: LL[]; dur: number; color: string; fill?: boolean; dash?: boolean};
const circ = (c: LL, r: number, n = 48, k = 1.73): LL[] => Array.from({length: n + 1}, (_, i) => [c[0] + r * k * Math.cos(-1.57 + i * 2 * Math.PI / n), c[1] - r * Math.sin(-1.57 + i * 2 * Math.PI / n)] as LL);
export const RINGS: Ring[] = [
  {from: T_STR + 0.1, to: T_OBH + 0.3, pts: circ([32.95, 55.05], 0.27, 48, 1.1), dur: 0.9, color: '#FFC531', fill: true}, {from: T_25, to: T_200 + 0.1, pts: circ([34.72, 54.57], 0.2, 48, 3.1), dur: 1.0, color: '#FFC531', dash: true}, {from: T_NEV + 0.3, to: T_UZH + 0.4, pts: circ(CITY.yukhnov, 0.12), dur: 0.8, color: '#FF5A4D'},
  {from: T_KZ - 0.05, to: T_KZ + 1.6, pts: circ([34.34, 55.17], 0.07), dur: 0.5, color: '#FFC531', fill: true}, {from: T_37 + 0.7, to: T_NI + 0.2, pts: circ([33.65, 56.08], 0.17, 48, 3.2), dur: 1.0, color: '#FF5A4D', dash: true}, {from: T_37 + 1.0, to: T_NI + 0.2, pts: circ([34.5, 54.58], 0.13, 48, 3.0), dur: 1.0, color: '#FF5A4D', dash: true},
];
// ── разрывы: сколько в секунду и где ──
export type Fire = {from: number; to: number; r: number; c: LL; d: [number, number]; water?: boolean; k?: number};
export const FIRES: Fire[] = [
  {from: 0.0, to: 1.4, r: 15, c: [32.95, 55.45], d: [0.35, 0.16]}, {from: 0.0, to: 1.4, r: 15, c: [33.8, 54.15], d: [0.4, 0.2]}, {from: 1.2, to: 3.0, r: 13, c: [33.7, 55.5], d: [0.4, 0.16]}, {from: 1.2, to: 3.0, r: 13, c: [34.6, 54.5], d: [0.4, 0.3]}, {from: 2.6, to: T_2 - 0.4, r: 16, c: [34.3, 55.2], d: [0.35, 0.2]},
  {from: T_NEM + 0.2, to: T_300 + 0.6, r: 12, c: [32.75, 55.45], d: [0.25, 0.14]}, {from: T_NEM + 0.2, to: T_300 + 0.6, r: 12, c: [33.7, 54.05], d: [0.25, 0.16]},
  {from: T_OB, to: T_K3, r: 24, c: [32.75, 55.44], d: [0.25, 0.12]}, {from: T_OB, to: T_K3, r: 24, c: [33.65, 54.12], d: [0.28, 0.14]}, {from: T_K3 + 0.6, to: T_BOL, r: 11, c: [34.35, 54.4], d: [0.3, 0.2]}, {from: T_K3 + 0.6, to: T_BOL, r: 9, c: [33.35, 55.52], d: [0.25, 0.12]},
  {from: T_BOL + 1.3, to: T_5 - 0.2, r: 20, c: [33.66, 55.54], d: [0.14, 0.085]}, {from: T_UZH + 0.2, to: T_ST, r: 8, c: [35.24, 54.748], d: [0.05, 0.022]}, {from: T_PRI + 1.6, to: T_7 + 0.3, r: 8, c: [33.6, 55.0], d: [0.7, 0.35]}, {from: T_7 + 1.0, to: T_KZ + 0.6, r: 16, c: [34.28, 55.15], d: [0.2, 0.12]}, {from: T_KZ + 1.0, to: T_37 + 0.4, r: 13, c: [33.6, 55.02], d: [0.55, 0.3]}, {from: T_37 + 1.2, to: T_NI, r: 9, c: [33.7, 55.1], d: [0.6, 0.35]},
  {from: T_KO + 1.0, to: T_PRO, r: 16, c: [33.92, 55.15], d: [0.26, 0.2]}, {from: T_PRO, to: T_VYR, r: 19, c: [34.09, 55.32], d: [0.075, 0.045]}, {from: T_VYR, to: T_CE, r: 9, c: [34.05, 55.31], d: [0.1, 0.05]}, {from: T_I + 1.0, to: T_DOR + 0.2, r: 13, c: [33.9, 55.12], d: [0.3, 0.22]},
  {from: T_VST - 0.4, to: T_AK + 0.2, r: 13, c: [35.29, 54.77], d: [0.07, 0.03]}, {from: FIN_T + 1.0, to: END, r: 5, c: [33.95, 55.15], d: [0.25, 0.18], k: 0.85},
];
// ── дуги снарядов: откуда → куда ──
export type Arc = {from: number; to: number; a: LL; da: [number, number]; b: LL; db: [number, number]; n: number; ours: boolean};
export const ARCS: Arc[] = [
  {from: T_OB, to: T_K3 - 0.4, a: [32.2, 55.35], da: [0.12, 0.1], b: [32.8, 55.45], db: [0.2, 0.1], n: 7, ours: false}, {from: T_OB, to: T_K3 - 0.4, a: [33.05, 53.98], da: [0.12, 0.08], b: [33.7, 54.12], db: [0.2, 0.12], n: 7, ours: false},
  {from: T_NAV, to: T_5 - 0.4, a: [34.0, 55.52], da: [0.03, 0.08], b: [33.6, 55.54], db: [0.07, 0.05], n: 6, ours: true}, {from: T_NAV, to: T_5 - 0.4, a: [33.25, 55.54], da: [0.04, 0.06], b: [33.75, 55.54], db: [0.07, 0.05], n: 6, ours: false},
  {from: T_KO + 1.2, to: T_PRO - 0.3, a: [33.5, 55.1], da: [0.03, 0.12], b: [33.95, 55.16], db: [0.16, 0.12], n: 6, ours: false}, {from: T_KO + 1.4, to: T_PRO - 0.3, a: [34.36, 55.12], da: [0.03, 0.1], b: [33.98, 55.16], db: [0.14, 0.12], n: 5, ours: false}, {from: T_BOG, to: T_VYR + 0.4, a: [33.98, 55.3], da: [0.015, 0.02], b: [34.13, 55.33], db: [0.015, 0.02], n: 5, ours: true}, {from: T_BOG + 0.5, to: T_VYR + 0.6, a: [34.19, 55.32], da: [0.01, 0.03], b: [34.06, 55.315], db: [0.03, 0.02], n: 5, ours: false},
  {from: T_VST - 0.2, to: T_AK - 0.1, a: [35.40, 54.80], da: [0.02, 0.012], b: [35.255, 54.757], db: [0.03, 0.012], n: 5, ours: true}, {from: T_VST, to: T_AK - 0.1, a: [35.18, 54.745], da: [0.02, 0.01], b: [35.35, 54.79], db: [0.03, 0.012], n: 4, ours: false},
];
// ── движущиеся объекты ──
export type Mover = {kind: 'truck' | 'train' | 'tank' | 'plane' | 'foot' | 'cav' | 'aid' | 'car' | 'gtruck'; pts: LL[]; from: number; to: number; n: number; v: number; once?: boolean; k?: number; load?: boolean; gap?: number; enemy?: boolean; f?: (t: number) => number};
const L_ = (...p: LL[]): LL[] => p;
const cutE = tw('закрывают', 0, 'e');
export const MOVERS: Mover[] = [
  // колонны за остриями клиньев идут вместе с фронтом
  ...([[NORTH, NF], [SOUTH, SF]] as [LL[], (t: number) => number][]).flatMap(([p, f]): Mover[] => [{kind: 'tank', pts: p, from: -0.7, to: T_2 - 0.1, n: 4, v: 0, gap: 0.085, k: 1.15, enemy: true, f}, {kind: 'tank', pts: p, from: T_OB - 0.2, to: T_BOL + 0.6, n: 4, v: 0, gap: 0.07, k: 1.15, enemy: true, f}, {kind: 'tank', pts: p, from: T_7 - 0.3, to: T_KZ + 1.2, n: 4, v: 0, gap: 0.075, k: 1.2, enemy: true, f}]),
  {kind: 'plane', pts: L_([32.0, 54.3], [34.2, 55.0], [36.6, 55.6]), from: 0.1, to: T_2 - 0.3, n: 3, v: 0.3, k: 0.95, enemy: true}, {kind: 'plane', pts: L_([32.3, 54.7], [34.2, 55.1], [36.8, 55.7]), from: T_NEM - 0.2, to: T_SOV + 0.4, n: 4, v: 0.22, k: 1.05, enemy: true}, {kind: 'plane', pts: L_([32.0, 55.8], [33.2, 55.3], [34.6, 54.5]), from: T_OB, to: T_BOL, n: 3, v: 0.26, k: 1.05, enemy: true},
  {kind: 'tank', pts: AWAIT, from: T_SOV + 1.2, to: T_STR + 0.2, n: 3, v: 0.24, once: true, gap: 0.13, k: 1.05, enemy: true}, {kind: 'train', pts: LEN_R, from: T_TAI - 0.1, to: T_LUD + 0.3, n: 3, v: 0.42, once: true, gap: 0.2, k: 1.05, enemy: true},
  ...BOLD.map((p, i): Mover => ({kind: 'tank', pts: p, from: T_NAV - 0.3 + i * 0.2, to: T_NOS + 0.9, n: 3, v: 0.27, once: true, gap: 0.22, k: 1.3})), ...N_PUSH.map((p, i): Mover => ({kind: 'tank', pts: p, from: T_BOL + 0.9 + i * 0.2, to: T_5 - 0.2, n: 4, v: 0.16, once: true, gap: 0.17, k: 1.3, enemy: true})),
  {kind: 'gtruck', pts: COLUMN, from: T_5 + 0.6, to: T_200 + 0.6, n: 18, v: 0.045, k: 1.15, enemy: true}, {kind: 'plane', pts: L_([35.5, 54.75], [34.75, 54.6], [34.0, 54.35]), from: T_LET - 0.2, to: T_KOL + 1.6, n: 1, v: 0.27, once: true, k: 1.6}, {kind: 'plane', pts: L_([35.6, 54.62], [34.85, 54.52], [34.1, 54.2]), from: T_LET + 0.3, to: T_KOL + 2.2, n: 1, v: 0.27, once: true, k: 1.6}, {kind: 'plane', pts: L_([34.1, 54.42], [34.8, 54.62], [35.7, 54.9]), from: T_25 + 0.1, to: T_200 + 0.8, n: 2, v: 0.36, once: true, gap: 0.12, k: 1.6},
  ...YUKH_IN.map((p, i): Mover => ({kind: 'tank', pts: p, from: T_UZH - 0.4 + i * 0.3, to: T_ST + 0.4, n: 4, v: 0.3, once: true, gap: 0.2, k: 1.4, enemy: true})), {kind: 'plane', pts: L_([35.0, 54.70], [35.25, 54.76], [35.5, 54.84]), from: T_UZH + 0.4, to: T_ST + 0.6, n: 2, v: 0.32, k: 1.35, enemy: true},
  {kind: 'foot', pts: L_([32.95, 54.9], [33.5, 55.0], [34.0, 55.05]), from: T_PRI + 1.0, to: T_7, n: 5, v: 0.12, once: true, gap: 0.1, k: 1.15}, {kind: 'foot', pts: L_([33.05, 54.6], [33.55, 54.75], [34.0, 54.92]), from: T_PRI + 1.2, to: T_7, n: 5, v: 0.12, once: true, gap: 0.1, k: 1.15},
  {kind: 'car', pts: BUD, from: T_UT + 0.3, to: T_MED + 1.0, n: 1, v: 0.23, once: true, k: 1.5},
  ...BREAK.map((p, i): Mover => ({kind: 'foot', pts: p, from: T_PRO + 0.4 + i * 0.25, to: T_VYR + 0.3, n: 7, v: 0.17, k: 1.35})), {kind: 'foot', pts: ESC, from: tw('брешь'), to: T_SAM + 0.2, n: 5, v: 0.2, once: true, gap: 0.13, k: 1.35},
  ...[0, 1].map((i): Mover => ({kind: 'foot', pts: i ? L_([34.0, 54.95], [33.5, 54.86], [33.0, 54.72], [32.5, 54.68]) : HWY.filter(p => p[0] < 34.2 && p[0] > 32.3).slice().reverse(), from: T_CE + 1.6 + i * 0.3, to: T_I + 0.3, n: 8, v: 0.055, k: 1.25})),
  {kind: 'tank', pts: L_([34.2, 55.39], [34.15, 55.36], [34.128, 55.338]), from: T_ZAK - 0.1, to: T_CE, n: 2, v: 0.6, once: true, gap: 0.35, k: 1.4, enemy: true}, {kind: 'tank', pts: L_([34.21, 55.27], [34.17, 55.295], [34.142, 55.316]), from: T_ZAK, to: T_CE, n: 2, v: 0.6, once: true, gap: 0.35, k: 1.4, enemy: true},
  {kind: 'tank', pts: NEAR_Y.filter(p => p[0] < BRIDGE_LL[0] - 0.01), from: T_DOR + 1.0, to: T_AK + 0.6, n: 4, v: 0.2, once: true, gap: 0.16, k: 1.4, enemy: true}, ...DEF_Y.map((p, i): Mover => ({kind: 'foot', pts: p, from: T_VST - 0.3 + i * 0.3, to: T_AK + 0.6, n: 5, v: 0.2, once: true, gap: 0.16, k: 1.4})),
  ...RES.map((p, i): Mover => ({kind: 'train', pts: p, from: T_AK + 0.5 + i * 0.15, to: FIN_T + 0.7, n: 3, v: 0.14, k: 1.0})), {kind: 'tank', pts: WAR_M.filter(p => p[0] > 36.1).reverse(), from: T_16, to: FIN_T + 0.8, n: 3, v: 0.16, once: true, gap: 0.12, k: 1.05},
  ...[0, 1].map((i): Mover => ({kind: 'foot', pts: i ? L_([37.2, 55.68], [36.6, 55.6], [36.05, 55.53]) : L_([37.3, 55.3], [36.8, 55.12], [36.2, 55.0]), from: FIN2_T - 0.3 + i * 0.2, to: END, n: 4, v: 0.22, once: true, gap: 0.12, k: 1.15})),
];
export type Line = {from: number; to: number; pts: LL[]; kind: 'rail' | 'road' | 'hwy' | 'wire'; dur: number};
export const LINES: Line[] = [
  {from: -1, to: T_NEM + 0.4, pts: HWY, kind: 'hwy', dur: 0.4}, {from: T_300 - 0.1, to: T_TAI + 0.6, pts: HWY, kind: 'hwy', dur: 1.4}, {from: T_TAI - 0.1, to: T_LUD + 0.4, pts: LEN_R, kind: 'rail', dur: 1.1}, {from: T_LUD + 0.6, to: T_BOL + 0.5, pts: HWY, kind: 'hwy', dur: 0.5},
  {from: T_5 + 0.3, to: T_PRI + 0.8, pts: WAR, kind: 'hwy', dur: 0.9}, {from: T_PRI + 0.9, to: T_NI + 0.4, pts: HWY, kind: 'hwy', dur: 0.8}, {from: T_CE + 1.2, to: T_I + 0.4, pts: HWY, kind: 'hwy', dur: 0.8}, {from: T_ZV - 0.1, to: T_UT + 0.3, pts: L_([35.95, 55.5], [36.5, 55.6], [37.1, 55.68], [37.6, 55.75]), kind: 'wire', dur: 0.9}, {from: T_UT + 0.2, to: T_KO + 0.8, pts: WAR_M, kind: 'hwy', dur: 0.8},
  {from: T_DOR + 0.3, to: T_AK + 0.9, pts: WAR, kind: 'hwy', dur: 0.4}, ...RES.map((p, i): Line => ({from: T_AK + 0.4 + i * 0.12, to: FIN_T + 0.8, pts: p, kind: 'rail', dur: 1.2})), {from: T_AK + 0.6, to: END, pts: WAR_M, kind: 'hwy', dur: 1.0}, {from: FIN_T + 0.2, to: END, pts: HWY_V, kind: 'hwy', dur: 1.6},
];

// подписи на карте (постоянного размера)
export const LABELS: {t: string; at: LL; z: [number, number]; sz?: number; hide?: [number, number][]; col?: string}[] = [
  {t: 'УГРА', at: [35.405, 54.737], z: [22, 60], sz: 28, col: '#BFE0FF'}, {t: 'УГРА', at: [34.6, 54.93], z: [8, 13], sz: 22, col: '#A9D0FF', hide: [[T_7 - 1, T_KO + 2]]}, {t: 'ДНЕПР', at: [33.5, 55.38], z: [12.5, 19], sz: 22, col: '#A9D0FF', hide: [[T_KO - 1, T_CE + 2]]}, {t: 'ДЕСНА', at: [33.38, 54.33], z: [8, 13], sz: 22, col: '#A9D0FF'},
];
export type Ruler = {from: number; to: number; a: LL; b: LL; label: string; left?: boolean};
export const RULERS: Ruler[] = [
  {from: T_300 + 0.4, to: T_SOV + 0.4, a: [32.95, 54.55], b: [37.65, 55.32], label: '>300 КМ'}, {from: T_80 + 0.1, to: T_BOL + 0.3, a: [33.1, 54.62], b: [34.3, 54.85], label: '80 КМ'}, {from: T_50 + 0.1, to: T_BOL + 0.3, a: [32.72, 55.0], b: [33.5, 55.0], label: '50 КМ'}, {from: T_200 + 0.5, to: T_UZH - 0.6, a: [35.4, 54.55], b: [37.75, 55.42], label: '200 КМ'},
];
// плашки частей на карте
export type Chip = {n: string; at: LL | ((t: number) => LL); from: number; to: number; ours: boolean};
export const CHIPS: Chip[] = [
  {n: '19-я АРМИЯ', at: [33.12, 55.2], from: T_STR + 0.3, to: T_OBH + 0.4, ours: true}, {n: '16-я АРМИЯ', at: [33.12, 54.96], from: T_STR + 0.55, to: T_OBH + 0.4, ours: true}, {n: '4-я ТАНКОВАЯ ГРУППА', at: [32.6, 57.6], from: T_TAI + 0.8, to: T_LUD, ours: false},
  {n: 'ГРУППА БОЛДИНА', at: [34.02, 55.4], from: T_BOL + 1.2, to: T_5 - 0.3, ours: true}, {n: 'НЕМЕЦКИЕ ТАНКИ', at: [33.27, 55.61], from: T_NAV, to: T_5 - 0.3, ours: false},
  {n: '19-я', at: [33.55, 55.27], from: T_4 + 0.1, to: T_37 + 0.4, ours: true}, {n: '20-я', at: [33.15, 55.08], from: T_4 + 0.35, to: T_37 + 0.4, ours: true}, {n: '32-я', at: [33.85, 55.1], from: T_4 + 0.6, to: T_37 + 0.4, ours: true}, {n: '24-я', at: [33.45, 54.76], from: T_4 + 0.85, to: T_37 + 0.4, ours: true},
  {n: 'ЖУКОВ', at: [35.95, 55.4], from: T_NI + 1.0, to: T_UT + 0.1, ours: true}, {n: 'ОСТАТКИ АРМИЙ', at: [33.9, 55.12], from: T_LUK + 0.8, to: T_BOG + 0.4, ours: true},
  {n: 'ДЕСАНТНИКИ', at: [35.4, 54.822], from: T_STA - 0.05, to: T_AK + 0.1, ours: true}, {n: 'КУРСАНТЫ', at: [35.45, 54.772], from: tw('подольские'), to: T_AK + 0.1, ours: true}, {n: 'МОЖАЙСКАЯ ЛИНИЯ', at: [35.0, 55.78], from: tw('Можайской'), to: FIN_T + 0.3, ours: true}, {n: 'КОТЁЛ ЕЩЁ ДЕРЖИТСЯ', at: [34.35, 54.72], from: FIN3_T + 0.3, to: END, ours: true},
];

export type WK = 'road' | 'typhoon' | 'sector' | 'pincer' | 'ratio' | 'wedge' | 'three' | 'column' | 'report' | 'days57' | 'order' | 'ring4' | 'div37' | 'phone' | 'police' | 'breach' | 'loss' | 'hold28' | 'reserve' | 'gen';
export type Call =
  | {k: 'counter'; from: number; to: number; n: number; text: string; y?: number; plus?: boolean; pre?: string; suf?: string}
  | {k: 'stamp'; from: number; to: number; text: string; y?: number; rot?: number; color?: string; size?: number; under?: boolean}
  | {k: 'card'; from: number; to: number; who?: string; name: string; text: string; y?: number; portrait?: string}
  | {k: 'title'; from: number; to: number; a: string; b: string; y?: number}
  | {k: 'gen'; from: number; to: number; y: number; p: string; name: string; rank: string; lines: {t: string; at: number; col?: string}[]}
  | {k: Exclude<WK, 'gen'>; from: number; to: number; y: number};
const RED = '#FF5A4D', W_ = '#FFFFFF', YL = '#FFC531';
const Y = 470;
const st = (from: number, to: number, text: string, color: string, o: {rot?: number; size?: number; y?: number} = {}): Call => ({k: 'stamp', from, to, text, color, y: Y, rot: -3, size: 70, ...o});
const ti = (from: number, to: number, a: string, b: string): Call => ({k: 'title', from, to, a, b, y: 430});
const wg = (k: Exclude<WK, 'gen'>, from: number, to: number, y = 430): Call => ({k, from, to, y});
const gen = (from: number, to: number, p: string, name: string, rank: string, lines: {t: string; at: number; col?: string}[]): Call => ({k: 'gen', from, to, y: 430, p, name, rank, lines});
const P_ = PHOTOS;
const CALLS_RAW: Call[] = [
  wg('road', -0.6, T_2 - 0.15), ti(T_2 + 0.05, T_NEM - 0.1, '2 ОКТЯБРЯ', 'СОРОК ПЕРВОГО'), wg('typhoon', T_NEM - 0.05, T_300 - 0.1), {k: 'counter', from: T_300 - 0.05, to: T_SOV - 0.12, n: 300, suf: '+', text: 'КИЛОМЕТРОВ ДО МОСКВЫ', y: 430}, ti(T_SOV - 0.05, T_STR - 0.1, 'УДАРА ЖДУТ', 'ВДОЛЬ ШОССЕ'), wg('sector', T_STR - 0.05, T_OBH - 0.1),
  st(T_OBH - 0.03, T_SEV - 0.1, 'НЕМЦЫ ОБХОДЯТ ШОССЕ', YL, {rot: 3, size: 66}), wg('pincer', T_SEV - 0.05, T_TAI - 0.1), ti(T_TAI - 0.03, T_LUD - 0.1, 'ТАЙНО', 'ИЗ-ПОД ЛЕНИНГРАДА'), wg('ratio', T_LUD - 0.05, T_OB - 0.1), st(T_OB - 0.02, T_K3 - 0.1, 'ОБОРОНА ПРОРВАНА', RED, {rot: 3, size: 78}), wg('wedge', T_K3 - 0.05, T_BOL - 0.1),
  gen(T_BOL - 0.05, T_3D - 0.1, 'boldin', 'БОЛДИН', 'ГЕНЕРАЛ', [{t: 'ОПЕРАТИВНАЯ ГРУППА', at: T_BOL + 0.4}, {t: 'БЬЁТ НАВСТРЕЧУ', at: T_NAV - 0.05, col: YL}, {t: 'ТАНКАМ', at: tw('танкам'), col: YL}]), wg('three', T_3D - 0.05, T_5 - 0.12),
  ...(P_.pilots ? [] : [ti(T_5 - 0.05, T_KOL - 0.1, '5 ОКТЯБРЯ', 'ЛЁТЧИКИ НАД ЮХНОВОМ')]), wg('column', T_KOL - 0.05, T_200 - 0.1), {k: 'counter', from: T_200 - 0.05, to: T_NEV - 0.1, n: 200, text: 'КИЛОМЕТРОВ ДО МОСКВЫ', y: 430}, wg('report', T_NEV - 0.05, T_UZH - 0.1), st(T_UZH - 0.02, T_ST - 0.1, 'НЕМЦЫ УЖЕ В ЮХНОВЕ', RED, {rot: 3, size: 70}), wg('days57', T_ST - 0.05, T_PRI - 0.1),
  wg('order', T_PRI - 0.05, T_7 - 0.1), ti(T_7 - 0.05, T_KZ - 0.1, '7 ОКТЯБРЯ', 'КЛИНЬЯ СХОДЯТСЯ'), wg('ring4', T_KZ - 0.05, T_37 - 0.1), wg('div37', T_37 - 0.05, T_NI - 0.1), wg('phone', T_NI - 0.05, T_UT - 0.1),
  gen(T_UT - 0.05, T_MED - 0.1, 'budyonny', 'БУДЁННЫЙ', 'МАРШАЛ', [{t: 'КОМАНДУЕТ', at: tw('маршал')}, {t: 'РЕЗЕРВНЫМ ФРОНТОМ', at: tw('Будённый')}, {t: 'ЕДЕТ ЧЕРЕЗ МЕДЫНЬ', at: tw('рассказывает'), col: YL}]), wg('police', T_MED - 0.05, T_KO - 0.1),
  st(T_KO - 0.02, T_LUK - 0.1, 'КОЛЬЦО ЕЩЁ ДЕРЁТСЯ', YL, {rot: 3, size: 70}), gen(T_LUK - 0.05, T_12 - 0.1, 'lukin', 'ЛУКИН', 'ГЕНЕРАЛ', [{t: 'ОСТАТКИ АРМИЙ', at: tw('остатки')}, {t: 'НА ПРОРЫВ', at: T_PRO, col: YL}, {t: 'У БОГОРОДИЦКОГО', at: T_BOG}]), wg('breach', T_12 - 0.05, T_SAM - 0.1), gen(T_SAM - 0.05, T_CE - 0.1, 'lukin', 'ЛУКИН', 'ГЕНЕРАЛ', [{t: 'ТЯЖЕЛО РАНЕН', at: tw('тяжело'), col: RED}, {t: 'ПОПАЛ В ПЛЕН', at: T_PLEN, col: RED}]),
  st(T_CE - 0.02, T_780 - 0.1, 'ЦЕНА СТРАШНАЯ', RED, {rot: 3, size: 82}), wg('loss', T_780 - 0.05, (P_.prisoners ? T_POL : T_I) - 0.1), ...(P_.prisoners ? [st(T_POL - 0.02, T_I - 0.12, 'БОЛЬШЕ 500 000 В ПЛЕНУ', RED, {rot: -3, size: 66})] : []), wg('hold28', T_I - 0.05, T_DOR - 0.1), ti(T_DOR - 0.05, (P_.cadets ? T_POD : T_AK) - 0.12, 'ДОРОГУ ДЕРЖАТ', 'ДЕСАНТНИКИ И КУРСАНТЫ'), ...(P_.works ? [] : [ti(T_AK - 0.05, T_14 - 0.12, 'К МОЖАЙСКОЙ ЛИНИИ', 'ИДУТ РЕЗЕРВЫ')]), wg('reserve', T_14 - 0.05, FIN_T - 0.1),
];

// ── стрелки ──
export type Path = {from: number; to: number; pts: LL[]; color: string; dur: number; arrow?: boolean; w?: number; dash?: string; x?: boolean; tl?: TLs; f?: (t: number) => number};
const GRY = '#C3CAD6', OUR = '#FF6A5A', YEL = '#FFC531';
const P = (from: number, to: number, pts: LL[], color: string, dur: number, w = 15, o: Partial<Path> = {}): Path => ({from, to, pts, color, dur, arrow: true, w, ...o});
export const PATHS: Path[] = [
  P(-1, T_2 + 0.1, NORTH, GRY, 1, 24, {f: NF}), P(-1, T_2 + 0.1, SOUTH, GRY, 1, 24, {f: SF}), P(T_SOV + 0.9, T_STR + 0.4, AWAIT, GRY, 2.6, 18, {dash: '26 15'}), P(T_OBH + 0.5, T_TAI + 0.2, NORTH, GRY, 1.5, 11, {dash: '16 13'}), P(T_OBH + 0.8, T_TAI + 0.2, SOUTH, GRY, 1.7, 11, {dash: '16 13'}), P(T_SEV - 0.1, T_TAI + 0.5, NORTH, GRY, 1, 24, {f: NF}), P(T_YUG - 0.1, T_TAI + 0.5, SOUTH, GRY, 1, 24, {f: SF}), P(T_LUD + 0.5, T_BOL + 0.4, NORTH, GRY, 1, 24, {f: NF}), P(T_LUD + 0.5, T_BOL + 0.4, SOUTH, GRY, 1, 24, {f: SF}),
  ...BOLD.map((p, i) => P(T_NAV - 0.4 + i * 0.25, T_5 - 0.3, p, OUR, 1.6, 21, {x: false})), ...N_PUSH.map((p, i) => P(T_BOL + 0.8 + i * 0.2, T_5 - 0.2, p, GRY, 5.6, 21)), P(T_200 + 0.4, T_UZH - 0.7, WAR_M, GRY, 1.8, 15, {dash: '24 14'}), ...YUKH_IN.map((p, i) => P(T_UZH - 0.3 + i * 0.2, T_ST + 0.4, p, GRY, 1.4, 19)), P(T_ST + 1.4, T_PRI + 0.5, WAR_M.filter(p => p[0] < 36.4), GRY, 1.4, 16, {dash: '24 14', x: true}),
  P(T_7 - 0.2, T_37 + 0.2, NORTH, GRY, 1, 24, {f: NF}), P(T_7 - 0.2, T_37 + 0.2, SOUTH, GRY, 1, 24, {f: SF}), P(T_PUT, T_UT - 0.1, HWY_V, GRY, 2.6, 15, {dash: '24 14'}), P(T_PUT + 0.4, T_UT - 0.1, WAR_M, GRY, 2.4, 15, {dash: '24 14'}),
  ...BREAK.map((p, i) => P(T_PRO + 0.2 + i * 0.3, T_VYR + 0.6, p, OUR, 2.2, 21)), P(tw('брешь') - 0.1, T_ZAK + 1.0, ESC, YEL, 1.0, 13, {dash: '20 12'}), P(T_AK + 0.7, END, MOZH, YEL, 1.7, 10, {arrow: false, dash: '20 12'}), ...RES.map((p, i) => P(T_SHL + i * 0.2, FIN_T + 0.6, p, OUR, 2.6, 17)),
];
export type Marker = {from: number; to: number; at: [number, number]; label: string; color?: string; side?: 'right' | 'left'; below?: boolean};
const WH = '#FFFFFF', AMB = '#FFC531', GR = '#C9CED8';
export const MARKERS: Marker[] = [
  {from: 0.05, to: T_SOV + 0.7, at: CITY.moscow, label: 'МОСКВА', color: AMB, side: 'left'}, {from: 0.05, to: T_STR + 0.6, at: CITY.smolensk, label: 'СМОЛЕНСК', color: GR, below: true}, {from: 0.4, to: T_LUD - 1.9, at: CITY.vyazma, label: 'ВЯЗЬМА', color: WH, below: true},
  {from: T_STR + 0.4, to: T_OBH + 0.9, at: CITY.yartsevo, label: 'ЯРЦЕВО', color: WH, side: 'left', below: true}, {from: T_SEV + 0.5, to: T_TAI + 0.5, at: CITY.dukhov, label: 'ДУХОВЩИНА', color: AMB, below: true}, {from: T_YUG + 0.3, to: T_TAI + 0.7, at: CITY.roslavl, label: 'РОСЛАВЛЬ', color: AMB, side: 'left'}, {from: T_TAI + 0.5, to: T_LUD + 0.2, at: CITY.leningrad, label: 'ЛЕНИНГРАД', color: AMB}, {from: T_TAI + 1.0, to: T_LUD + 0.4, at: CITY.roslavl, label: 'РОСЛАВЛЬ', color: WH}, {from: T_TAI + 0.9, to: T_LUD + 0.2, at: CITY.moscow, label: 'МОСКВА', color: WH, below: true},
  {from: T_LUD + 1.0, to: T_BOL + 0.9, at: CITY.vyazma, label: 'ВЯЗЬМА', color: WH, below: true}, {from: T_LUD + 1.0, to: T_K3 + 1.2, at: CITY.smolensk, label: 'СМОЛЕНСК', color: GR, below: true}, {from: T_BOL + 1.0, to: T_5 + 0.3, at: CITY.kholm, label: 'ХОЛМ-ЖИРКОВСКИЙ', color: AMB, below: true},
  {from: T_5 + 0.9, to: T_NEV + 1.4, at: CITY.yukhnov, label: 'ЮХНОВ', color: AMB, side: 'left'}, {from: T_5 + 1.0, to: T_200 + 0.6, at: CITY.spasd, label: 'СПАС-ДЕМЕНСК', color: GR, below: true}, {from: T_NEV + 1.5, to: T_UZH + 1.0, at: CITY.yukhnov, label: 'ЮХНОВ', color: AMB, side: 'left'}, {from: T_UZH + 1.1, to: T_ST + 0.6, at: CITY.yukhnov, label: 'ЮХНОВ', color: AMB, side: 'left', below: true}, {from: T_200 + 1.0, to: T_UZH - 0.4, at: CITY.moscow, label: 'МОСКВА', color: WH, below: true}, {from: T_200 + 1.0, to: T_UZH, at: CITY.maloyar, label: 'МАЛОЯРОСЛАВЕЦ', color: WH, below: true},
  {from: T_ST + 1.2, to: T_PRI + 0.9, at: CITY.moscow, label: 'МОСКВА', color: AMB, below: true}, {from: T_ST + 1.2, to: T_PRI + 0.8, at: CITY.yukhnov, label: 'ЮХНОВ', color: WH, side: 'left'}, {from: T_ST + 1.2, to: T_PRI + 0.8, at: CITY.mozhaisk, label: 'МОЖАЙСК', color: WH, side: 'left'}, {from: T_ST + 1.2, to: T_PRI + 0.8, at: CITY.maloyar, label: 'МАЛОЯРОСЛАВЕЦ', color: WH, below: true},
  {from: T_PRI + 1.3, to: T_NI + 0.8, at: CITY.vyazma, label: 'ВЯЗЬМА', color: AMB}, {from: T_PRI + 1.3, to: T_7 + 0.8, at: CITY.yelnya, label: 'ЕЛЬНЯ', color: GR, below: true}, {from: T_PRI + 1.3, to: T_7 + 1.4, at: CITY.yartsevo, label: 'ЯРЦЕВО', color: GR, side: 'left'}, {from: T_37 + 1.1, to: T_NI + 0.5, at: CITY.rzhev, label: 'РЖЕВ', color: WH, below: true}, {from: T_37 + 1.1, to: T_NI + 0.4, at: [32.93, 55.83], label: 'БЕЛЫЙ', color: WH, below: true}, {from: T_37 + 1.1, to: T_NI + 0.7, at: CITY.yukhnov, label: 'ЮХНОВ', color: WH},
  {from: T_NI + 1.1, to: T_UT + 1.0, at: CITY.moscow, label: 'МОСКВА', color: AMB, below: true}, {from: T_NI + 1.1, to: T_MED + 0.4, at: CITY.maloyar, label: 'МАЛОЯРОСЛАВЕЦ', color: WH, below: true}, {from: T_NI + 1.3, to: T_UT + 1.2, at: CITY.yukhnov, label: 'ЮХНОВ', color: GR, side: 'left'}, {from: T_UT + 1.0, to: T_KO + 0.7, at: CITY.medyn, label: 'МЕДЫНЬ', color: AMB, below: true},
  {from: T_KO + 1.1, to: T_PRO + 1.2, at: CITY.vyazma, label: 'ВЯЗЬМА', color: WH, below: true}, {from: T_BOG - 0.1, to: T_CE + 0.6, at: CITY.bogor, label: 'БОГОРОДИЦКОЕ', color: AMB, below: true, side: 'left'}, {from: T_CE + 1.4, to: T_DOR + 0.7, at: CITY.vyazma, label: 'ВЯЗЬМА', color: AMB}, {from: T_CE + 1.4, to: T_I + 0.6, at: CITY.yukhnov, label: 'ЮХНОВ', color: GR, below: true},
  {from: T_DOR + 1.3, to: T_AK + 0.6, at: CITY.yukhnov, label: 'ЮХНОВ', color: WH, side: 'left', below: true}, {from: T_AK + 1.2, to: END, at: CITY.moscow, label: 'МОСКВА', color: AMB, below: true}, {from: T_AK + 1.4, to: END, at: CITY.mozhaisk, label: 'МОЖАЙСК', color: WH, side: 'left'}, {from: T_AK + 1.4, to: END, at: CITY.maloyar, label: 'МАЛОЯРОСЛАВЕЦ', color: WH, below: true}, {from: FIN_T + 0.9, to: END, at: CITY.vyazma, label: 'ВЯЗЬМА', color: AMB},
];

// ── фото-плашки ──
export type Plate = {pos?: string; fit?: 'contain'; from: number; to: number; img: string; cap: string; rot: number; shift?: number};
const PLATES_RAW: Plate[] = [
  {from: T_OBH - 0.05, to: T_SEV - 0.12, img: 'tanks', cap: 'НЕМЕЦКАЯ КОЛОННА НА ДОРОГЕ', rot: -1.2}, {from: T_5 - 0.05, to: T_KOL - 0.12, img: 'pilots', cap: 'СОВЕТСКИЕ ИСТРЕБИТЕЛИ', rot: 1.2}, {from: T_POL - 0.05, to: T_I - 0.12, img: 'prisoners', cap: 'КОЛОННА СОВЕТСКИХ ПЛЕННЫХ', rot: -1.2}, {from: T_POD - 0.05, to: T_AK - 0.12, img: 'cadets', cap: 'БОЙЦЫ В СТРОЮ', rot: 1.2}, {from: T_AK - 0.05, to: T_14 - 0.12, img: 'works', cap: 'ЖИТЕЛИ РОЮТ ПРОТИВОТАНКОВЫЙ РОВ', rot: -1.2},
];
export const PLATES: Plate[] = PLATES_RAW.filter(p => PHOTOS[p.img]);
const HGT: Record<string, number> = {counter: 260, stamp: 130, card: 190, title: 190, gen: 372, road: 330, typhoon: 330, sector: 330, pincer: 330, ratio: 400, wedge: 360, three: 330, column: 330, report: 360, days57: 372, order: 325, ring4: 310, div37: 380, phone: 385, police: 370, breach: 360, loss: 400, hold28: 380, reserve: 380};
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
// день операции: 2 октября — первый, 13 октября — двенадцатый
export const DAY_K: [number, number][] = [[T_OBH, 1], [T_K3, 1], [T_K3 + 1.5, 2], [T_BOL, 2], [T_3D + 2.5, 4], [T_5, 4], [T_PRI, 4], [T_PRI + 0.6, 5], [T_7, 5], [T_7 + 0.6, 6], [T_NI - 0.2, 6], [T_NI + 0.4, 7], [T_KO, 7], [T_KO + 1.5, 9], [T_LUK + 1, 10], [T_12, 10], [T_12 + 0.5, 11], [T_SAM, 11], [T_CE, 12], [9999, 12]];
