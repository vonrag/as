import {PHOTOS, LOOK} from './theme';
import words from './audio-words.json';
import {project, CITY, LL, FK, TO_MSK, KL_FAR, KL_IN, A37, A37B, A37C, TO_BR, RAIL, BACK_N, ICE, ICE2, OUT_W, TO_MIUS, TRAP, MIUS_T, FLY_IN, CNT_M, PUSH_R, S42, S42B, OIL} from './geo';
import {fly} from './fly';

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

// ── опорные моменты ──
export const T_VER = tw('впервые'), T_VG = tw('вернула'), T_GIT = tw('а Гитлер'), T_SN = tw('снял'), T_FM = tw('фельдмаршала');
export const T_NOV = tw('Ноябрь'), T_MSK = tw('Немцы рвутся'), T_YUG = tw('А на юге'), T_KLE = tw('танки Клейста'), T_POD = tw('подходят'), T_DO = tw('До войны'), T_POL = tw('полмиллиона'), T_VOR = tw('Это ворота'), T_OTS = tw('отсюда'), T_MAI = tw('Майкопа'), T_300 = tw('меньше трёхсот');
export const T_17 = tw('Семнадцатого'), T_SHT = tw('Клейст идёт'), T_TOT = tw('И в тот'), T_SEV = tw('с севера'), T_FL = tw('во фланг'), T_BY = tw('бьёт'), T_NEW = tw('Совсем новая'), T_SOB = tw('её собрали'), T_10 = tw('десять дней');
export const T_GON = tw('Начинается гонка'), T_KTO = tw('кто успеет'), T_ZAD = tw('За день'), T_18 = tw('восемнадцать'), T_MORE = tw('Но танков'), T_21 = tw('Двадцать первого'), T_VR = tw('он в Ростове');
export const T_SS = tw('Эсэсовцы прорываются'), T_MOS = tw('к мосту'), T_NOU = tw('но удержать'), T_VZR = tw('Мост взорван'), T_BOOM = tw('взорван') + 0.12, T_SPI = tw('А за спиной'), T_DIV = tw('советские дивизии'), T_SNI = tw('Клейст снимает'), T_OBR = tw('обратно');
export const T_RAS = tw('А в самом'), T_LYU = tw('людей прямо'), T_POG = tw('Погибших'), T_NAZ = tw('Ростовчане'), T_KN = tw('кровавой'), T_56 = tw('На другом'), T_56A = tw('пятьдесят шестая'), T_ICE = tw('Река только'), T_TON = tw('Лёд такой'), T_PU = tw('ни пушек'), T_MA = tw('ни машин'), T_PEH = tw('Пройти может');
export const T_27 = tw('Двадцать седьмого'), T_OTK = tw('По открытому'), T_PUL = tw('под пулемётами'), T_ATA = tw('Атаки'), T_28 = tw('Но в ночь'), T_BER = tw('за правый'), T_OPO = tw('полк ополченцев'), T_ETO = tw('Это ростовские'), T_RAB = tw('рабочие'), T_STU = tw('студенты'), T_VEN = tw('Они вернулись');
export const T_29 = tw('Утром двадцать'), T_OSH = tw('общий'), T_16 = tw('К четырём'), T_SVO = tw('Ростов свободен'), T_8 = tw('Немцы пробыли'), T_8D = tw('восемь дней'), T_RUN = tw('Фельдмаршал Рундштедт'), T_KOM = tw('командует'), T_VID = tw('Он видит'), T_OKR = tw('окружить'), T_OTV = tw('и отводит'), T_MIU = tw('за реку');
export const T_ZAP = tw('Гитлер запрещает'), T_ZAP2 = tw('запрещает'), T_ROT = tw('Рундштедт отвечает'), T_OTM = tw('отмените'), T_ILI = tw('или найдите'), T_NAY = tw('Гитлер находит'), T_NK = tw('Но и новый'), T_70 = tw('Немцы откатываются'), T_70K = tw('семьдесят километров'), T_PAR = tw('Через пару'), T_PRZ = tw('признаёт'), T_PRV = tw('был прав');
export const T_DEC = tw('А ещё'), T_KA = tw('Красная армия', 1), T_LET = tw('Летом'), T_LET2 = tw('возьмут');
export const FIN_T = tw('Но в сорок') - 0.05, FIN2_T = tw('ворота Кавказа', 1) - 0.05, FIN3_T = tw('захлопнулись') - 0.05, FIN4_T = tw('прямо перед') - 0.05;

// ── камера (цель — чуть ниже центра кадра: сверху место под виджеты) ──
export type Cam = {t: number; at: LL; z: number};
const c_ = (t: number, at: LL, z: number): Cam => ({t, at, z});
const FLAT = LOOK === 'flat';
const CAM_RAW: Cam[] = [
  c_(0, [39.705, 47.238], 104), c_(1.8, [39.69, 47.243], 78), c_(T_GIT - 0.3, [39.5, 47.31], 28), c_(T_NOV - 0.4, [39.3, 47.45], 14), c_(T_MSK + 0.1, [36.9, FLAT ? 54.4 : 55.15], 2.9), c_(T_YUG - 0.2, [36.9, FLAT ? 54.35 : 55.1], 3.05), c_(T_KLE + 0.6, [38.35, 47.75], 6.6), c_(T_DO - 0.3, [38.6, 47.62], 8.0),
  c_(T_DO + 1.5, [39.708, 47.252], 74), c_(T_VOR - 0.2, [39.706, 47.25], 82), c_(T_OTS + 0.5, [40.0, 46.4], 2.3), c_(T_17 - 0.5, [40.0, 46.4], 2.22),
  c_(T_17 + 1.3, [39.42, 47.57], 9.0), c_(T_SEV - 0.1, [39.42, 47.59], 9.4), c_(T_FL + 0.4, [39.38, 47.6], 10.2), c_(T_NEW - 0.1, [39.4, 47.72], 12.0), c_(T_SOB + 0.6, [39.55, 47.98], 15), c_(T_GON, [39.52, 47.95], 14), c_(T_KTO + 0.6, [39.42, 47.54], 11), c_(T_MORE - 0.2, [39.44, 47.52], 12), c_(T_MORE + 1.6, [39.62, 47.4], 21), c_(T_21 + 0.1, [39.63, 47.38], 24), c_(T_VR + 0.1, [39.7, 47.262], 62),
  c_(T_SS, [39.698, 47.255], 74), c_(T_MOS + 0.3, [39.692, 47.222], 160), c_(T_VZR + 0.6, [39.693, 47.2185], 188), c_(T_SPI, [39.693, 47.22], 170), c_(T_DIV - 0.5, [39.58, 47.48], 14.5), c_(T_SNI, [39.57, 47.465], 15.5), c_(T_OBR, [39.6, 47.41], 20), c_(T_RAS - 0.3, [39.6, 47.405], 21),
  c_(T_RAS + 1.6, [39.713, 47.257], 86), c_(T_56 - 0.4, [39.712, 47.252], 112), c_(T_56 + 1.6, [39.71, 47.215], 96), c_(T_ICE - 0.1, [39.71, 47.212], 100), c_(T_TON, [39.704, 47.219], 150), c_(T_PEH, [39.704, 47.218], 162), c_(T_27 - 0.1, [39.7, 47.216], 150), c_(T_27 + 1.5, [39.69, 47.213], 92), c_(T_ATA, [39.69, 47.214], 98), c_(T_28 - 0.2, [39.688, 47.214], 104),
  c_(T_28 + 1.7, [39.652, 47.211], 160), c_(T_ETO, [39.651, 47.212], 196), c_(T_VEN - 0.1, [39.652, 47.213], 186), c_(T_VEN + 1.7, [39.69, 47.235], 100), c_(T_29, [39.7, 47.24], 82), c_(T_16 - 0.2, [39.695, 47.247], 74), c_(T_SVO + 0.5, [39.66, 47.265], 48), c_(T_8 + 0.9, [39.5, 47.36], 21), c_(T_RUN - 0.3, [39.46, 47.4], 19),
  c_(T_KOM + 0.1, [37.7, 48.6], 4.3), c_(T_VID - 0.1, [37.8, 48.5], 4.5), c_(T_OKR - 0.9, [39.24, 47.5], 12.5), c_(T_OTV, [39.22, 47.5], 13), c_(T_ZAP, [39.2, 47.49], 13.8), c_(T_NAY, [39.18, 47.48], 14.6), c_(T_NK + 0.6, [39.2, 47.48], 14), c_(T_70 + 0.3, [39.25, 47.48], 14.2), c_(T_PAR - 0.2, [39.24, 47.48], 13.8),
  c_(T_PAR + 1.7, [36.2, 48.1], 3.4), c_(T_PRZ, [36.8, 47.87], 4.6), c_(T_DEC - 0.2, [37.0, 47.85], 5.0), c_(T_KA + 0.2, [37.1, 55.5], 2.8), c_(T_LET - 0.2, [37.1, 55.5], 2.95), c_(T_LET2 - 0.1, [40.0, 47.9], 4.0), c_(FIN_T - 0.1, [40.0, 47.7], 4.4), c_(FIN2_T + 0.4, [39.6, 47.5], 9.5), c_(END, [39.55, 47.5], 11),
];
const RATE = 1.0, MIN_GAP = 0.15;
function retime(src: Cam[]): Cam[] {
  const out: Cam[] = src.map(c => ({...c}));
  for (let i = out.length - 1; i >= 1; i--) {
    const a = out[i - 1], b = out[i], need = fly(a, b).S / RATE;
    if (b.t - a.t < need) {
      a.t = Math.max(0, b.t - need);
      for (let j = i - 2; j >= 0; j--) { if (out[j].t > out[j + 1].t - MIN_GAP) out[j].t = Math.max(0, out[j + 1].t - MIN_GAP); else break; }
    }
  }
  return out;
}
export const CAM: Cam[] = retime(CAM_RAW);

// ── фронт: фаза → фаза ──
const ph = (t: number, f: number) => ({t, f});
export type TLs = {t: number; f: number}[];
const fr = (t: number, f: FK) => ({t, f});
const FRONT: {t: number; f: FK}[] = [fr(-0.7, 'r2'), fr(0.75, 'r2'), fr(T_GIT - 0.35, 'r5'), fr(T_SN, 'r5'), fr(T_NOV - 0.5, 'r5b'), fr(T_NOV + 0.4, 'r0'), fr(T_SHT + 0.2, 'r0'), fr(T_MORE - 0.4, 'r1'), fr(T_MORE + 0.3, 'r1'), fr(T_VR + 0.7, 'r2'), fr(T_SPI + 0.3, 'r2'), fr(T_OBR + 0.4, 'r3'), fr(T_BER + 0.2, 'r3'), fr(T_OPO + 0.3, 'r4'), fr(T_OSH + 0.3, 'r4'), fr(T_SVO + 1.0, 'r5'),
  fr(T_OTV + 0.2, 'r5'), fr(T_ZAP + 0.3, 'r5b'), fr(T_NK + 0.9, 'r5b'), fr(T_70K + 0.7, 'r6'), fr(T_PRZ, 'r6'), fr(T_DEC - 0.4, 'r6b'), fr(T_KA + 0.6, 'r6b'), fr(T_LET - 0.1, 'r7'), fr(T_LET + 0.9, 'r7'), fr(tw('снова', 0, 'e'), 'r8'), fr(FIN_T + 0.1, 'r8'), fr(FIN2_T + 0.5, 'r6'), fr(9999, 'r6')];
export type FS = {a: FK; b: FK; u: number};
export const frontAt = (t: number): FS => { let i = 0; while (i < FRONT.length - 1 && FRONT[i + 1].t <= t) i++; const A = FRONT[i], B = FRONT[Math.min(i + 1, FRONT.length - 1)], v = B.t === A.t ? 0 : Math.min(1, Math.max(0, (t - A.t) / (B.t - A.t))); return {a: A.f, b: B.f, u: v * v * (3 - 2 * v)}; };
export const ISL: {k: string; on: [number, number]; tl: TLs}[] = [{k: 'sev', on: [-1, T_LET + 0.6], tl: [ph(-1, 0), ph(9999, 0)]}, {k: 'sev', on: [FIN2_T, 9999], tl: [ph(-1, 0), ph(9999, 0)]}];

// ── плашка даты ──
const PILL: [number, string, string, string][] = [
  [-1, '29 НОЯБРЯ', '1941', 'РОСТОВ'], [T_NOV - 0.05, 'НОЯБРЬ', '1941', 'ЮГ'], [T_17 - 0.05, '17 НОЯБРЯ', '1941', 'ШТУРМ'], [T_GON - 0.05, '17 – 20 НОЯБРЯ', '1941', 'ГОНКА'], [T_21 - 0.05, '21 НОЯБРЯ', '1941', 'РОСТОВ'], [T_SPI - 0.05, 'НОЯБРЬ', '1941', 'СТЕПЬ'], [T_RAS - 0.05, '21 – 28 НОЯБРЯ', '1941', 'РОСТОВ'], [T_56 - 0.05, 'НОЯБРЬ', '1941', 'ДОН'],
  [T_27 - 0.05, '27 НОЯБРЯ', '1941', 'ШТУРМ'], [T_28 - 0.05, '28 НОЯБРЯ', '1941', 'НОЧЬ'], [T_VEN - 0.05, '28 НОЯБРЯ', '1941', 'РОСТОВ'], [T_29 - 0.05, '29 НОЯБРЯ', '1941', 'ШТУРМ'], [T_SVO - 0.05, '29 НОЯБРЯ', '1941', 'СВОБОДЕН'], [T_RUN - 0.05, 'КОНЕЦ НОЯБРЯ', '1941', 'ОТХОД'], [T_NAY - 0.05, '1 ДЕКАБРЯ', '1941', 'СМЕНА'], [T_70 - 0.05, '2 ДЕКАБРЯ', '1941', 'ОТХОД'], [T_PAR - 0.05, 'ДЕКАБРЬ', '1941', 'ЮГ'], [T_DEC - 0.05, 'ДЕКАБРЬ', '1941', 'МОСКВА'], [T_LET - 0.05, 'ИЮЛЬ', '1942', 'РОСТОВ'],
];
export function dateAt(t: number) { let v = PILL[0]; for (const p of PILL) if (t >= p[0]) v = p; return {text: v[1], year: v[2], tag: v[3]}; }

// ── состояние мира ──
export const NIGHT_TL: TLs = [ph(0, 0), ph(T_RAS - 0.3, 0), ph(T_RAS + 1.2, 1.0), ph(T_56 - 0.5, 1.05), ph(T_56 + 0.8, 0), ph(T_28 - 0.3, 0), ph(T_28 + 1.0, 0.95), ph(T_VEN + 0.4, 0.95), ph(T_29 + 0.6, 0), ph(9999, 0)];
export const SNOW_TL: TLs = [ph(0, 0.35), ph(T_NOV, 0.35), ph(T_NOV + 1, 0), ph(T_17, 0), ph(T_17 + 1.5, 0.4), ph(T_RAS, 0.4), ph(T_RAS + 1, 0.2), ph(T_56, 0.3), ph(T_ICE + 0.8, 0.95), ph(T_PEH, 0.7), ph(T_8, 0.5), ph(T_RUN, 0.4), ph(T_DEC, 0.5), ph(T_KA, 0.9), ph(T_LET, 0.8), ph(T_LET + 0.7, 0), ph(FIN_T, 0), ph(FIN_T + 1.4, 0.6), ph(9999, 0.6)];
export const RAIN_TL: TLs = [ph(0, 0), ph(9999, 0)];
export const ON = {ice: [T_ICE + 0.1, T_RUN + 0.5], blast: T_BOOM, hook: T_NOV - 0.5} as const;
export const CUT: {at: LL; from: number; to: number}[] = [];

export type Ring = {from: number; to: number; pts: LL[]; dur: number; color: string; fill?: boolean; dash?: boolean};
const circ = (c: LL, r: number, n = 48, k = 1.48, a0 = -1.57, a1 = 4.71): LL[] => Array.from({length: n + 1}, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [c[0] + r * k * Math.cos(a), c[1] - r * Math.sin(a)] as LL; });
export const RINGS: Ring[] = [
  {from: T_POD - 0.1, to: T_DO + 0.4, pts: circ(CITY.rostov, 0.13), dur: 0.7, color: '#FFC531', dash: true}, {from: T_VOR - 0.05, to: T_17, pts: circ(CITY.rostov, 0.2), dur: 0.7, color: '#FFC531', dash: true},
  {from: T_KTO - 0.1, to: T_MORE + 0.6, pts: circ(CITY.rostov, 0.075), dur: 0.7, color: '#FFC531', dash: true},
];
// ── разрывы: сколько в секунду и где ──
export type Fire = {from: number; to: number; r: number; c: LL; d: [number, number]; water?: boolean; k?: number};
export const FIRES: Fire[] = [
  {from: -0.4, to: 2.2, r: 22, c: [39.7, 47.232], d: [0.045, 0.02]}, {from: 0.0, to: 1.8, r: 9, c: [39.7, 47.205], d: [0.03, 0.006], water: true, k: 0.8}, {from: 1.6, to: T_SN, r: 15, c: [39.52, 47.3], d: [0.13, 0.06]},
  {from: T_MSK - 0.2, to: T_YUG, r: 14, c: [36.7, 55.6], d: [0.8, 0.9]}, {from: T_KLE + 0.6, to: T_DO, r: 8, c: [39.2, 47.5], d: [0.35, 0.3]},
  {from: T_SHT + 0.4, to: T_NEW, r: 14, c: [39.45, 47.42], d: [0.12, 0.1]}, {from: T_FL + 0.2, to: T_NEW, r: 16, c: [39.3, 47.82], d: [0.32, 0.1]}, {from: T_GON + 0.6, to: T_MORE + 0.4, r: 14, c: [39.4, 47.75], d: [0.3, 0.09]}, {from: T_GON + 1.0, to: T_MORE, r: 12, c: [39.62, 47.36], d: [0.1, 0.09]}, {from: T_MORE, to: T_21 + 0.6, r: 17, c: [39.68, 47.31], d: [0.1, 0.05]}, {from: T_21 + 0.4, to: T_SS + 0.6, r: 14, c: [39.72, 47.245], d: [0.05, 0.02]},
  {from: T_SS + 0.6, to: T_BOOM - 0.4, r: 8, c: [39.695, 47.213], d: [0.01, 0.006], k: 0.9}, {from: T_NOU, to: T_BOOM - 0.3, r: 7, c: [39.694, 47.2], d: [0.012, 0.003], water: true, k: 0.8}, {from: T_SPI + 1.2, to: T_SNI + 0.8, r: 16, c: [39.42, 47.62], d: [0.3, 0.09]}, {from: T_SNI + 0.6, to: T_RAS - 0.2, r: 15, c: [39.55, 47.5], d: [0.22, 0.05]},
  {from: T_27 + 0.6, to: T_28 - 0.1, r: 13, c: [39.69, 47.199], d: [0.075, 0.011], water: true, k: 0.85}, {from: T_OTK, to: T_28 - 0.1, r: 9, c: [39.69, 47.222], d: [0.07, 0.008], k: 0.85}, {from: T_28 + 0.8, to: T_VEN, r: 9, c: [39.65, 47.211], d: [0.02, 0.005], k: 0.95}, {from: T_BER, to: T_ETO + 1.5, r: 5, c: [39.655, 47.193], d: [0.016, 0.003], water: true, k: 0.8},
  {from: T_29 + 0.3, to: T_SVO + 0.4, r: 20, c: [39.71, 47.24], d: [0.05, 0.018]}, {from: T_OSH + 0.6, to: T_8 + 0.5, r: 14, c: [39.58, 47.28], d: [0.1, 0.04]}, {from: T_OKR - 0.8, to: T_ZAP, r: 10, c: [39.1, 47.6], d: [0.12, 0.25]}, {from: T_NK + 0.6, to: T_PAR - 0.2, r: 11, c: [39.12, 47.55], d: [0.16, 0.25]},
  {from: T_KA, to: T_LET + 0.2, r: 18, c: [36.9, 55.4], d: [0.9, 1.3]}, {from: T_LET + 1.2, to: FIN_T, r: 13, c: [39.7, 47.7], d: [1.2, 0.7]}, {from: FIN2_T + 0.4, to: END, r: 7, c: [39.0, 47.6], d: [0.12, 0.35], k: 0.85},
];
// ── дуги снарядов ──
export type Arc = {from: number; to: number; a: LL; da: [number, number]; b: LL; db: [number, number]; n: number; ours: boolean};
export const ARCS: Arc[] = [
  {from: 0.0, to: 2.0, a: [39.72, 47.19], da: [0.04, 0.004], b: [39.7, 47.24], db: [0.035, 0.01], n: 4, ours: true}, {from: T_FL, to: T_NEW, a: [39.6, 48.0], da: [0.25, 0.05], b: [39.4, 47.7], db: [0.15, 0.06], n: 3, ours: true}, {from: T_KTO + 0.6, to: T_MORE + 0.4, a: [39.5, 47.95], da: [0.25, 0.05], b: [39.4, 47.6], db: [0.15, 0.06], n: 3, ours: true},
  {from: T_NOU - 0.6, to: T_BOOM - 0.4, a: [39.715, 47.186], da: [0.012, 0.004], b: [39.692, 47.214], db: [0.008, 0.004], n: 3, ours: true}, {from: T_27 + 0.8, to: T_28 - 0.3, a: [39.69, 47.238], da: [0.05, 0.005], b: [39.69, 47.198], db: [0.06, 0.006], n: 5, ours: false}, {from: T_29 + 0.5, to: T_16 + 0.4, a: [39.72, 47.185], da: [0.05, 0.005], b: [39.7, 47.243], db: [0.04, 0.012], n: 5, ours: true},
];
// ── колонны и люди ──
export type Mover = {kind: 'truck' | 'gtruck' | 'car' | 'aid' | 'tank' | 'plane' | 'foot' | 'cav' | 'train' | 'ship' | 'war' | 'boat' | 'sub'; pts: LL[]; from: number; to: number; n: number; v: number; once?: boolean; gap?: number; k?: number; load?: boolean; enemy?: boolean; f?: (t: number) => number};
// три волны по льду: вперёд — и назад под огнём
const wave = (off: number, top: number) => (t: number) => { const a = t - T_27 - 0.8 - off, P = 2.45; if (a < 0) return 0; const u = (a % P) / P; return a > P * 3 ? 0.35 : top * (u < 0.62 ? u / 0.62 : 1 - 0.75 * (u - 0.62) / 0.38); };
export const MOVERS: Mover[] = [
  ...ICE2.slice(0, 3).map((p, i): Mover => ({kind: 'foot', pts: p, from: -0.5, to: 2.7, n: 3, v: 0.36, k: 1.05 - 0.05 * i})), ...OUT_W.map((p): Mover => ({kind: 'tank', enemy: true, pts: p, from: 1.6, to: T_SN + 0.4, n: 4, v: 0.26, k: 1.0})),
  {kind: 'tank', enemy: true, pts: KL_FAR, from: T_YUG + 0.4, to: T_DO + 0.2, n: 5, v: 0.13, k: 0.95}, ...KL_IN.map((p, i): Mover => ({kind: 'tank', enemy: true, pts: p, from: T_SHT + 0.4, to: T_NEW + 0.4, n: 4 - i, v: 0.12, k: 0.95})), ...A37.map((p): Mover => ({kind: 'foot', pts: p, from: T_SEV + 0.2, to: T_KTO, n: 3, v: 0.2, k: 0.95})),
  ...KL_IN.map((p, i): Mover => ({kind: 'tank', enemy: true, pts: p, from: T_GON + 0.6, to: T_VR + 0.4, n: 5 - i, v: 0.16, k: 0.98})), ...A37B.map((p): Mover => ({kind: 'foot', pts: p, from: T_KTO + 0.2, to: T_MORE + 0.8, n: 3, v: 0.2, k: 0.92})),
  {kind: 'foot', enemy: true, pts: TO_BR, from: T_SS + 0.3, to: T_BOOM - 0.2, n: 4, v: 0.3, k: 1.1}, ...A37B.map((p): Mover => ({kind: 'foot', pts: p, from: T_DIV - 0.9, to: T_RAS + 0.2, n: 3, v: 0.24, k: 0.95})), ...BACK_N.map((p): Mover => ({kind: 'tank', enemy: true, pts: p, from: T_SNI - 0.1, to: T_RAS + 0.4, n: 4, v: 0.27, k: 1.05})),
  ...ICE.map((p, i): Mover => ({kind: 'foot', pts: p, from: T_27 + 0.4, to: T_28 + 0.2, n: 3, v: 1, gap: 0.2, k: 1.05, f: wave(i * 0.22, 1.25)})), {kind: 'foot', pts: ICE[0], from: T_28 + 0.7, to: T_VEN + 0.6, n: 5, v: 0.26, k: 1.25},
  ...ICE2.map((p): Mover => ({kind: 'foot', pts: p, from: T_29 + 0.1, to: T_SVO + 0.6, n: 4, v: 0.25, k: 1.05})), ...OUT_W.map((p): Mover => ({kind: 'gtruck', enemy: true, pts: p, from: T_16 - 0.2, to: T_RUN - 0.2, n: 5, v: 0.25, k: 0.95})),
  ...TO_MIUS.map((p, i): Mover => ({kind: i % 2 ? 'gtruck' : 'tank', enemy: true, pts: p, from: T_OTV - 0.1, to: T_ROT, n: 4, v: 0.2, k: 0.92})), ...TO_MIUS.map((p, i): Mover => ({kind: i % 2 ? 'gtruck' : 'tank', enemy: true, pts: p, from: T_NK + 0.4, to: T_PAR + 0.2, n: 4, v: 0.2, k: 0.92})), ...PUSH_R.map((p): Mover => ({kind: 'foot', pts: p, from: T_70 - 0.2, to: T_PAR + 0.1, n: 4, v: 0.24, k: 0.95})),
  {kind: 'plane', enemy: true, pts: FLY_IN, from: T_PAR + 0.8, to: T_PRZ + 1.2, n: 1, v: 0.3, once: true, k: 1.6}, ...S42.map((p): Mover => ({kind: 'tank', enemy: true, pts: p, from: T_LET + 1.0, to: FIN_T + 0.2, n: 4, v: 0.3, k: 0.9})),
];
export type Line = {from: number; to: number; pts: LL[]; kind: 'rail' | 'road' | 'hwy' | 'trench' | 'ditch' | 'cut'; dur: number};
// мост взорван: рельсы обрываются у воды с обеих сторон
const RN: LL[] = [...RAIL.slice(0, 3), [39.6911, 47.2079]], RS: LL[] = [[39.6953, 47.201], ...RAIL.slice(4)];
export const LINES: Line[] = [
  {from: -1, to: T_GIT - 0.3, pts: RN, kind: 'rail', dur: 0.05}, {from: -1, to: T_GIT - 0.3, pts: RS, kind: 'rail', dur: 0.05}, {from: T_DO + 0.6, to: T_OTS, pts: RAIL, kind: 'rail', dur: 0.9}, {from: T_21 + 0.6, to: T_BOOM, pts: RAIL, kind: 'rail', dur: 0.9}, {from: T_BOOM, to: T_SPI + 1.0, pts: RN, kind: 'rail', dur: 0.02}, {from: T_BOOM, to: T_SPI + 1.0, pts: RS, kind: 'rail', dur: 0.02},
  {from: T_RAS + 0.6, to: T_8 + 1.0, pts: RN, kind: 'rail', dur: 0.5}, {from: T_RAS + 0.6, to: T_8 + 1.0, pts: RS, kind: 'rail', dur: 0.5}, {from: T_VOR + 0.4, to: T_17 + 0.2, pts: OIL, kind: 'cut', dur: 2.0}, {from: T_MIU - 0.4, to: T_PAR + 0.3, pts: MIUS_T, kind: 'trench', dur: 1.4}, {from: FIN2_T + 0.2, to: END, pts: MIUS_T, kind: 'trench', dur: 1.0},
];
export const SIGNS: {k: 'turret' | 'mine' | 'cave' | 'bread' | 'coal' | 'oil' | 'dora'; at: LL; from: number; to: number; k2?: number; z?: number; ang?: number; fire?: [number, number]}[] = [{k: 'oil', at: CITY.maikop, from: tw('до нефти') - 0.05, to: T_17 + 0.2, k2: 1.25}];
export const LIT: {at: LL; from: number; to: number; color?: string}[] = [{at: CITY.rostov, from: T_VG + 0.45, to: T_NOV - 0.3}, {at: CITY.rostov, from: T_SVO - 0.05, to: T_RUN + 0.2}, {at: CITY.rostov, from: FIN2_T, to: END}];
export const COLS: {pts: LL[]; n: number; from: number; to: number; adv0: number; adv1: number; t0: number; t1: number; hits: {i: number; t: number}[]; back?: number; gap: number}[] = [];
const W_ = (at: LL, t: number, to: number) => ({at, t, to});
export const WRECKS: {at: LL; t: number; to: number}[] = [W_([39.2, 47.76], T_BY + 0.2, T_NEW + 1), W_([39.42, 47.69], T_BY + 0.7, T_NEW + 1), W_([39.62, 47.61], T_BY + 1.2, T_NEW + 1), W_([39.3, 47.68], T_ZAD + 0.4, T_MORE + 1), W_([39.52, 47.62], T_18, T_MORE + 1), W_([39.45, 47.53], T_SNI + 1.5, T_RAS + 0.2), W_([39.62, 47.49], T_OBR, T_RAS + 0.2), W_([39.55, 47.29], T_OSH + 1.2, T_8 + 1.2), W_([39.45, 47.33], T_SVO + 0.6, T_RUN), W_([39.2, 47.5], T_70 - 0.4, T_PAR + 0.2), W_([39.12, 47.68], T_70 + 0.5, T_PAR + 0.2)];

// ── стрелки ──
export type Path = {from: number; to: number; pts: LL[]; color: string; dur: number; arrow?: boolean; w?: number; dash?: string; x?: boolean};
const GRY = '#C3CAD6', OUR = '#FF6A5A';
const P = (from: number, to: number, pts: LL[], color: string, dur: number, w = 15, o: Partial<Path> = {}): Path => ({from, to, pts, color, dur, arrow: true, w, ...o});
export const PATHS: Path[] = [
  ...ICE2.slice(0, 4).map((p, i) => P(-0.6 + i * 0.12, 2.2, p, OUR, 1.4, 20)), ...OUT_W.map((p, i) => P(1.7 + i * 0.2, T_NOV - 0.4, p, GRY, 1.6, 19, {dash: '24 14'})), ...TO_MSK.map((p, i) => P(T_NOV + 0.9 + i * 0.2, T_KLE + 0.4, p, GRY, 1.7, 22)), P(T_YUG + 0.1, T_DO + 0.5, KL_FAR, GRY, 2.1, 24),
  ...KL_IN.map((p, i) => P(T_SHT + 0.1 + i * 0.3, T_NEW + 0.5, p, GRY, 3.4, i ? 17 : 24)), ...A37.map((p, i) => P(T_SEV + i * 0.25, T_GON + 0.6, p, OUR, 1.9, 23)), ...KL_IN.map((p, i) => P(T_GON + 0.7 + i * 0.2, T_VR + 0.2, p, GRY, 6.0, i ? 17 : 24)), ...A37B.map((p, i) => P(T_GON + 0.9 + i * 0.2, T_MORE + 1.2, p, OUR, 5.4, 21)),
  P(T_SS + 0.2, T_BOOM, TO_BR, GRY, 2.0, 24), ...A37B.map((p, i) => P(T_SPI + 0.9 + i * 0.2, T_RAS + 0.2, p, OUR, 2.0, 22)), ...BACK_N.map((p, i) => P(T_SNI + 0.4 + i * 0.3, T_RAS + 0.3, p, GRY, 2.2, 22)),
  ...ICE.map((p, i) => P(T_27 + 0.3 + i * 0.15, T_ATA + 0.4, p, OUR, 1.6, 19)), P(T_28 + 1.0, T_VEN + 0.3, ICE[0], OUR, 2.0, 26), ...ICE2.map((p, i) => P(T_29 + 0.1 + i * 0.12, T_SVO + 0.7, p, OUR, 2.2, 21)), ...A37C.map((p, i) => P(T_OSH + 0.6 + i * 0.2, T_RUN - 0.2, p, OUR, 2.2, 20)), ...OUT_W.map((p, i) => P(T_16 + 0.2 + i * 0.2, T_RUN - 0.1, p, GRY, 2.0, 19, {dash: '24 14'})),
  ...TRAP.map((p, i) => P(T_VID + 0.6 + i * 0.3, T_ZAP, p, OUR, 2.2, 20, {dash: '26 14'})), ...TO_MIUS.map((p, i) => P(T_OTV + i * 0.2, T_ZAP2 + 0.3, p, GRY, 1.9, 21)), ...TO_MIUS.map((p, i) => P(T_NK + 0.6 + i * 0.2, T_PAR + 0.2, p, GRY, 2.4, 21)), ...PUSH_R.map((p, i) => P(T_70 - 0.2 + i * 0.2, T_PAR + 0.1, p, OUR, 1.8, 20)), P(T_PAR + 0.6, T_DEC, FLY_IN, GRY, 3.2, 9, {dash: '16 14', arrow: false}),
  ...CNT_M.map((p, i) => P(T_KA - 0.6 + i * 0.18, T_LET + 0.4, p, OUR, 2.0, 24)), ...S42.map((p, i) => P(T_LET + 0.9 + i * 0.2, FIN_T + 0.2, p, GRY, 1.9, 22)), P(T_LET2 + 0.8, FIN_T + 0.2, S42B, GRY, 1.0, 19, {dash: '24 14'}), ...PUSH_R.map((p, i) => P(FIN2_T + i * 0.2, END, p, OUR, 1.4, 22)),
];
// ── подписи на карте ──
const WAT = 'rgba(150,196,255,.92)';
export const LABELS: {t: string; at: LL; z: [number, number]; sz?: number; col?: string; hide?: [number, number][]}[] = [
  {t: 'ЧЁРНОЕ МОРЕ', at: [36.9, 44.0], z: [2.2, 4.0], sz: 26, col: WAT}, {t: 'АЗОВСКОЕ МОРЕ', at: [37.0, 46.2], z: [3.8, 9], sz: 24, col: WAT}, {t: 'КАВКАЗ', at: [42.2, 43.6], z: [2.3, 3.2], sz: 32}, {t: 'КУБАНЬ', at: [38.7, 45.5], z: [2.4, 3.2], sz: 26},
  {t: 'ДОН', at: [40.75, 47.47], z: [5.5, 12], sz: 24, col: WAT}, {t: 'р. МИУС', at: [38.72, 47.72], z: [8, 18], sz: 22, col: WAT}, {t: 'р. ТУЗЛОВ', at: [39.78, 47.49], z: [13, 26], sz: 22, col: WAT}, {t: 'ДОН', at: [39.79, 47.208], z: [55, 130], sz: 28, col: '#FFFFFF', hide: [[T_RAS, T_RUN]]}, {t: 'ТАГАНРОГ', at: [38.9, 47.18], z: [8.5, 20], sz: 22}, {t: 'НОВОЧЕРКАССК', at: [40.13, 47.385], z: [9.5, 24], sz: 22}, {t: 'ШАХТЫ', at: [40.215, 47.76], z: [8.5, 24], sz: 22}, {t: 'БАТАЙСК', at: [39.745, 47.118], z: [13, 60], sz: 22},
  {t: 'РОСТОВ-НА-ДОНУ', at: [39.715, 47.268], z: [42, 90], sz: 30, col: '#FFFFFF'}, {t: 'НАХИЧЕВАНЬ', at: [39.765, 47.247], z: [96, 145], sz: 22, col: '#FFFFFF'}, {t: 'ГНИЛОВСКАЯ', at: [39.645, 47.218], z: [92, 230], sz: 24, col: '#FFFFFF'},
];
export type Marker = {from: number; to: number; at: LL; label: string; color?: string; side?: 'right' | 'left'; below?: boolean; big?: boolean};
const WH = '#FFFFFF', AMB = '#FFC531', GR = '#C9CED8';
export const MARKERS: Marker[] = [
  {from: T_GIT - 0.6, to: T_NOV - 0.2, at: CITY.rostov, label: 'РОСТОВ', color: AMB, big: true}, {from: T_NOV + 0.6, to: T_YUG + 0.6, at: CITY.moscow, label: 'МОСКВА', color: AMB, big: true}, {from: T_YUG + 0.4, to: T_DO + 0.6, at: CITY.rostov, label: 'РОСТОВ', color: AMB, big: true},
  {from: T_VOR + 0.4, to: T_17 + 0.6, at: CITY.rostov, label: 'РОСТОВ', color: AMB, big: true}, {from: T_MAI - 0.1, to: T_17, at: CITY.maikop, label: 'МАЙКОП', color: WH, side: 'left'}, {from: T_17 + 0.7, to: T_VR - 0.1, at: CITY.rostov, label: 'РОСТОВ', color: AMB, big: true}, {from: T_SPI + 0.8, to: T_RAS, at: CITY.rostov, label: 'РОСТОВ', color: GR, big: true},
  {from: T_MOS - 0.1, to: T_SPI + 0.4, at: CITY.bridge, label: 'МОСТ', color: AMB, side: 'left'}, {from: T_SVO + 0.4, to: T_RUN + 0.6, at: CITY.rostov, label: 'РОСТОВ', color: AMB, big: true}, {from: T_VID + 0.4, to: T_PAR + 0.6, at: CITY.rostov, label: 'РОСТОВ', color: AMB}, {from: T_PAR + 0.9, to: T_DEC + 0.2, at: CITY.mariupol, label: 'МАРИУПОЛЬ', color: WH, below: true},
  {from: T_DEC + 0.5, to: T_LET + 0.4, at: CITY.moscow, label: 'МОСКВА', color: AMB, big: true}, {from: T_LET + 0.6, to: END, at: CITY.rostov, label: 'РОСТОВ', color: AMB, big: true},
];
export const FIN_PTS: {at: LL; t: number; a: string; b: string; side: 'left' | 'right' | 'below'; dy?: number}[] = [];
export type Chip = {n: string; at: LL; from: number; to: number; ours: boolean};
export const CHIPS: Chip[] = [
  {n: '1-я ТАНКОВАЯ АРМИЯ', at: [37.72, 47.44], from: T_KLE, to: T_DO + 0.1, ours: false}, {n: 'КЛЕЙСТ', at: [39.08, 47.45], from: T_SHT, to: T_NEW, ours: false}, {n: '37-я АРМИЯ', at: [39.62, 48.03], from: T_BY + 0.4, to: T_GON + 0.4, ours: true}, {n: '37-я АРМИЯ', at: [39.6, 47.82], from: T_KTO + 0.3, to: T_MORE + 0.6, ours: true}, {n: 'КЛЕЙСТ', at: [39.33, 47.4], from: T_KTO + 0.3, to: T_MORE + 0.8, ours: false},
  {n: 'ЭСЭСОВЦЫ', at: [39.6865, 47.2305], from: T_SS + 1.0, to: T_SPI, ours: false}, {n: 'СОВЕТСКИЕ ДИВИЗИИ', at: [39.42, 47.72], from: T_DIV - 0.1, to: T_RAS - 0.1, ours: true}, {n: '56-я АРМИЯ', at: [39.715, 47.186], from: T_56A - 0.1, to: T_ICE + 0.6, ours: true}, {n: '56-я АРМИЯ', at: [39.69, 47.181], from: T_27 + 1.0, to: T_28 - 0.1, ours: true},
  {n: 'ПОЛК ОПОЛЧЕНЦЕВ', at: [39.6515, 47.2055], from: T_OPO, to: T_VEN + 0.2, ours: true}, {n: '1-я ТАНКОВАЯ АРМИЯ', at: [39.2, 47.62], from: T_VID + 1.0, to: T_OTV + 0.6, ours: false}, {n: 'РУБЕЖ НА МИУСЕ', at: [38.98, 47.86], from: T_70K + 0.2, to: T_PAR + 0.2, ours: false},
];
export type Ruler = {from: number; to: number; a: LL; b: LL; label: string; left?: boolean; low?: boolean};
export const RULERS: Ruler[] = [{from: T_300 - 0.05, to: T_17 + 0.1, a: [40.75, 47.2], b: [40.75, 44.62], label: '< 300 КМ'}, {from: T_70K - 0.15, to: T_PAR + 0.1, a: [39.7, 47.33], b: [38.78, 47.33], label: '70 КМ', low: true}];

// ── виджеты ──
export type WK = 'hook' | 'fired' | 'msk' | 'pop' | 'gate' | 'flank' | 'new37' | 'race' | 'more' | 'bridge' | 'behind' | 'turn' | 'blood' | 'army56' | 'ice' | 'assault' | 'night' | 'who' | 'clock' | 'days8' | 'trap' | 'tele' | 'plane' | 'home';
export type Ln = {t: string; at: number; col?: string};
export type Call =
  | {k: 'counter'; from: number; to: number; n: number; text: string; y?: number; plus?: boolean; pre?: string; suf?: string}
  | {k: 'stamp'; from: number; to: number; text: string; y?: number; rot?: number; color?: string; size?: number}
  | {k: 'title'; from: number; to: number; a: string; b: string; y?: number}
  | {k: 'gen'; from: number; to: number; y: number; p: string; name: string; rank: string; lines: Ln[]}
  | {k: 'quote'; from: number; to: number; y: number; p: string; name: string; head: string; lines: Ln[]}
  | {k: WK; from: number; to: number; y: number};
const RED = '#FF5A4D', YL = '#FFC531', INK = '#A8342D', Y = 430;
export const st = (from: number, to: number, text: string, color: string, o: {rot?: number; size?: number; y?: number} = {}): Call => ({k: 'stamp', from, to, text, color, y: 470, rot: -3, size: 76, ...o});
const ti = (from: number, to: number, a: string, b: string): Call => ({k: 'title', from, to, a, b, y: Y});
const wg = (k: WK, from: number, to: number, y = Y): Call => ({k, from, to, y});
const gen = (from: number, to: number, p: string, name: string, rank: string, lines: Ln[]): Call => ({k: 'gen', from, to, y: Y, p, name, rank, lines});
const quo = (from: number, to: number, p: string, name: string, head: string, lines: Ln[]): Call => ({k: 'quote', from, to, y: Y, p, name, head, lines});
const P_ = PHOTOS, g = 0.1;
const CALLS_RAW: Call[] = [
  wg('hook', -0.6, T_GIT - g), wg('fired', T_GIT - 0.05, T_NOV - g), ti(T_NOV - 0.05, T_MSK - g, 'НОЯБРЬ', 'СОРОК ПЕРВОГО'), wg('msk', T_MSK - 0.05, T_YUG - g), gen(T_YUG - 0.05, T_DO - g, 'kleist', 'КЛЕЙСТ', '1-я ТАНКОВАЯ АРМИЯ', [{t: 'ИДЁТ ПО ЮГУ', at: T_KLE}, {t: 'К РОСТОВУ', at: T_POD, col: YL}]),
  wg('pop', T_DO - 0.05, T_VOR - g), wg('gate', T_VOR - 0.05, T_17 - g), ti(T_17 - 0.05, T_TOT - g, '17 НОЯБРЯ', 'ШТУРМ РОСТОВА'), wg('flank', T_TOT - 0.05, T_NEW - g), wg('new37', T_NEW - 0.05, T_GON - g), wg('race', T_GON - 0.05, T_MORE - g), ...(P_.tanks ? [] : [wg('more', T_MORE - 0.05, T_21 - g)]),
  ti(T_21 - 0.05, T_SS - g, '21 НОЯБРЯ', 'НЕМЦЫ В РОСТОВЕ'), wg('bridge', T_SS - 0.05, T_SPI - g), wg('behind', T_SPI - 0.05, T_SNI - g), wg('turn', T_SNI - 0.05, T_RAS - g), wg('blood', T_RAS - 0.05, (P_.blood ? T_NAZ : T_56) - g), wg('army56', T_56 - 0.05, T_ICE - g), wg('ice', T_ICE - 0.05, T_27 - g),
  ti(T_27 - 0.05, T_OTK - g, '27 НОЯБРЯ', 'АТАКА ПО ЛЬДУ'), wg('assault', T_OTK - 0.05, (P_.icemen ? T_ATA : T_28) - g), wg('night', T_28 - 0.05, T_ETO - g), ...(P_.militia ? [] : [wg('who', T_ETO - 0.05, T_VEN - g)]), wg('home', T_VEN - 0.05, T_29 - g),
  ti(T_29 - 0.05, (P_.street ? T_OSH : T_16) - g, '29 НОЯБРЯ', 'ОБЩИЙ ШТУРМ'), wg('clock', T_16 - 0.05, T_8 - g), ...(P_.free ? [] : [wg('days8', T_8 - 0.05, T_RUN - g)]), gen(T_RUN - 0.05, T_VID - g, 'rundstedt', 'РУНДШТЕДТ', 'ФЕЛЬДМАРШАЛ', [{t: 'КОМАНДУЕТ', at: T_KOM}, {t: 'ВСЕМИ ВОЙСКАМИ', at: tw('всеми'), col: YL}, {t: 'НА ЮГЕ', at: tw('на юге', 1), col: YL}]),
  wg('trap', T_VID - 0.05, T_ZAP - g), wg('tele', T_ZAP - 0.05, T_ROT - g), quo(T_ROT - 0.05, T_NAY - g, 'rundstedt', 'РУНДШТЕДТ', 'ОТВЕЧАЕТ ГИТЛЕРУ:', [{t: '«ОТМЕНИТЕ ПРИКАЗ', at: T_OTM}, {t: 'ИЛИ НАЙДИТЕ', at: T_ILI, col: INK}, {t: 'ДРУГОГО»', at: tw('другого'), col: INK}]), wg('fired', T_NAY - 0.05, T_NK - g),
  gen(T_NK - 0.05, T_70 - g, 'reichenau', 'РЕЙХЕНАУ', 'НОВЫЙ КОМАНДУЮЩИЙ', [{t: 'ПРОДОЛЖАЕТ', at: tw('продолжает')}, {t: 'ОТХОД', at: tw('отход'), col: YL}]), {k: 'counter', from: T_70 - 0.05, to: T_PAR - g, n: 70, text: 'КИЛОМЕТРОВ НАЗАД', y: Y}, wg('plane', T_PAR - 0.05, T_DEC - g), ti(T_DEC - 0.05, T_LET - g, 'ДЕКАБРЬ 1941', 'УДАР ПОД МОСКВОЙ'), ti(T_LET - 0.05, FIN_T - g, 'ЛЕТО 1942', 'РОСТОВ СНОВА ПОТЕРЯН'),
];

// ── фото-плашки ──
export type Plate = {pos?: string; fit?: 'contain'; from: number; to: number; img: string; cap: string; rot: number; shift?: number};
const PLATES_RAW: Plate[] = [
  {from: T_MORE - 0.05, to: T_21 - 0.12, img: 'tanks', cap: 'НЕМЕЦКИЕ ТАНКИ, 1941', rot: -1.2}, {from: T_NAZ - 0.05, to: T_56 - 0.12, img: 'blood', cap: 'РОСТОВ-НА-ДОНУ', rot: 1.2}, {from: T_ATA - 0.05, to: T_28 - 0.12, img: 'icemen', cap: 'АТАКА ПО ЛЬДУ', rot: -1.2},
  {from: T_ETO - 0.05, to: T_VEN - 0.12, img: 'militia', cap: 'ОПОЛЧЕНЦЫ', rot: 1.2}, {from: T_OSH - 0.05, to: T_16 - 0.12, img: 'street', cap: 'УЛИЧНЫЙ БОЙ', rot: -1.2}, {from: T_8 - 0.05, to: T_RUN - 0.12, img: 'free', cap: 'РОСТОВ СВОБОДЕН', rot: 1.2},
];
export const PLATES: Plate[] = PLATES_RAW.filter(p => PHOTOS[p.img]);
const HGT: Record<string, number> = {counter: 260, stamp: 140, title: 190, gen: 372, quote: 388, hook: 390, fired: 388, msk: 330, pop: 390, gate: 400, flank: 380, new37: 390, race: 390, more: 370, bridge: 390, behind: 380, turn: 370, blood: 390, army56: 370, ice: 400, assault: 390, night: 390, who: 370, clock: 380, days8: 340, trap: 390, tele: 330, plane: 390, home: 390};
export const CALL_H = (c: Call) => HGT[c.k];
export const CALLS: Call[] = CALLS_RAW;

// пока на экране фото-плашка, карта уходит чуть ниже (px, плавная огибающая); близкие плашки сливаются в один интервал
const SHIFT_IV: {from: number; to: number; k: number}[] = (() => {
  const iv: {from: number; to: number; k: number}[] = [];
  [...PLATES].sort((a, b) => a.from - b.from).forEach(p => {
    const k = p.shift ?? 60, last = iv[iv.length - 1];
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
void project;
