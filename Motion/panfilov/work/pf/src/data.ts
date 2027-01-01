import {PHOTOS} from './theme';
import words from './audio-words.json';
import {project, CITY, LL, FK, HWY, RAIL, RAIL_L, DEF, along, TANKWAYS, GUNS, TO_VOL, BOL_IN, VOL_IN, NOV_IN, DUB_IN, TO_MSK, KR_OUT, BACK} from './geo';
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
export const T_DER = tw('держала'), T_41 = tw('сорок один'), T_KOG = tw('когда по'), T_NEB = tw('не больше'), T_12 = tw('двенадцати');
export const T_OKT = tw('Октябрь'), T_DOR = tw('Дорога'), T_VOL = tw('Волоколамск'), T_POC = tw('почти'), T_ZAK = tw('Закрыть'), T_PNF = tw('Панфилова'), T_11K = tw('одиннадцать'), T_SOB = tw('собранных'), T_ALM = tw('Алма-Ате'), T_BOI = tw('Большого');
export const T_SPL = tw('Сплошной'), T_NEV = tw('не выходит'), T_PUS = tw('Панфилов собирает'), T_SAP = tw('а сапёры'), T_MIN = tw('ставят'), T_NPU = tw('на их');
export const T_16 = tw('Шестнадцатого октября'), T_SOV = tw('к совхозу'), T_BOL = tw('Болычево'), T_IDE = tw('идёт'), T_60 = tw('больше шестидесяти'), T_6 = tw('Шесть'), T_ART = tw('артиллеристы'), T_3 = tw('три подрываются'), T_POD = tw('подрываются');
export const T_OTH = tw('Дивизия отходит'), T_NOB = tw('но не'), T_NED = tw('за неделю'), T_15 = tw('не больше пятнадцати'), T_25 = tw('Двадцать пятого'), T_VBO = tw('в бой'), T_125 = tw('до ста двадцати');
export const T_DV = tw('Через два'), T_VO2 = tw('Волоколамск', 1), T_POT = tw('потерян'), T_NO = tw('Но новая'), T_5K = tw('в пяти'), T_ZAG = tw('за городом');
export const T_16N = tw('Шестнадцатого ноября'), T_NAS = tw('наступают'), T_RAZ = tw('У разъезда'), T_DUB = tw('Дубосеково'), T_4R = tw('четвёртая'), T_140 = tw('до ста сорока'), T_PRO = tw('Против'), T_PTR = tw('противотанковые'), T_GRA = tw('гранаты'), T_BUT = tw('бутылки'), T_KV = tw('К вечеру'), T_OST = tw('остаётся'), T_25L = tw('двадцати пяти бойцов');
export const T_GAZ = tw('Газеты'), T_28 = tw('двадцати восьми'), T_POG = tw('Погибло'), T_100 = tw('больше ста'), T_18N = tw('Восемнадцатого ноября'), T_18B = tw('ноября', 1), T_GUS = tw('Гусенево'), T_RYA = tw('рвётся'), T_GEN = tw('Генерал Панфилов'), T_PGB = tw('погибает'), T_EGO = tw('Его дивизия'), T_GVA = tw('гвардейской'), T_IMY = tw('получает');
export const T_8D = tw('Восьмого'), T_KRY = tw('Крюково'), T_PAN = tw('панфиловцы'), T_TAN = tw('танкистами'), T_KAV = tw('кавалеристами'), T_OTB = tw('отбрасывают');
export const FIN_T = tw('За пятьдесят') - 0.05, T_NEM = tw('немцы прошли'), T_90 = tw('около девяноста'), T_DOM = tw('До Москвы'), T_40 = tw('меньше сорока'), FIN2_T = tw('Их они') - 0.05, T_NEP = tw('не прошли');

// ── камера: at — место, которое должно оказаться в свободной части кадра (на dy px ниже центра: сверху виджеты) ──
export type Cam = {t: number; at: LL; z: number};
const c_ = (t: number, p: LL, z: number, dy = 190): Cam => ({t, at: [p[0], p[1] + dy / (1.08 * z * 45.4545 / Math.cos(p[1] * Math.PI / 180))], z});
const DB: LL = [36.004, 55.985], GU = CITY.gusen, KR = CITY.kryuk, STR: LL = [35.76, 55.934];
const CAM_RAW: Cam[] = [
  c_(0, STR, 12.6, 160), c_(T_KOG, STR, 13.4, 160), c_(T_OKT - 0.35, STR, 13.8, 160), c_(T_DOR + 0.7, [36.72, 55.93], 8.4), c_(T_ZAK - 0.3, [36.7, 55.93], 8.8), c_(T_PNF + 0.6, [35.85, 55.95], 12.2, 220), c_(T_SOB + 1, [35.82, 55.95], 12.8), c_(T_SPL, STR, 13.6, 170), c_(T_NEV + 0.6, STR, 14.2, 170), c_(T_PUS + 1.4, [35.74, 55.98], 20, 200), c_(T_SAP + 0.2, [35.68, 55.99], 23), c_(T_NPU + 0.3, [35.66, 56.0], 25),
  c_(T_BOL - 0.2, [35.68, 55.762], 38), c_(T_6, [35.67, 55.761], 46), c_(T_3 + 0.4, [35.65, 55.758], 52), c_(T_OTH - 0.1, [35.67, 55.765], 47), c_(T_NED - 0.1, [35.82, 55.86], 20.5), c_(T_25 - 0.2, [35.83, 55.87], 21.5), c_(T_VBO + 0.9, [35.86, 56.03], 27), c_(T_DV - 0.1, [35.88, 56.03], 29), c_(T_VO2 + 0.4, [35.95, 56.033], 42), c_(T_NO, [35.965, 56.033], 44), c_(T_5K + 0.3, [36.0, 56.032], 52),
  c_(T_16N + 0.1, [36.0, 56.03], 50), c_(T_NAS + 0.2, [36.02, 56.01], 18, 220), c_(T_RAZ - 0.2, [36.03, 56.0], 19.5, 220), c_(T_DUB + 1.0, DB, 148), c_(T_PRO, DB, 172), c_(T_GRA, DB, 184), c_(T_KV, DB, 192), c_(T_25L + 0.5, [36.018, 55.985], 168), c_(T_GAZ, [36.018, 55.985], 160), c_(T_18N + 0.1, [36.03, 55.988], 132),
  c_(T_GUS + 0.3, GU, 104), c_(T_RYA + 0.2, GU, 122), c_(T_GEN + 0.2, GU, 116), c_(T_PGB + 0.9, GU, 92), c_(T_GVA + 0.9, [36.68, 55.96], 10.2), c_(T_8D - 0.1, [36.75, 55.96], 10.8), c_(T_KRY + 0.4, KR, 36), c_(T_OTB - 0.2, [37.16, 55.98], 40), c_(FIN_T - 0.3, [37.12, 55.985], 34),
  c_(T_NEM + 0.6, [36.65, 55.86], 9.0, 130), c_(T_DOM + 0.2, [36.655, 55.86], 9.05, 130), c_(T_40 + 0.6, [36.66, 55.86], 9.1, 130), c_(FIN2_T + 1.4, [36.7, 56.0], 8.4, 330), c_(LAST_E + 1.2, [36.7, 56.0], 8.0, 330), c_(END, [36.7, 56.0], 7.6, 330),
];
const RATE = 1.8, MIN_GAP = 0.15;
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
const FRONT: {t: number; f: FK}[] = [
  fr(-1, 'o15'), fr(T_60, 'o15'), fr(T_3 + 0.3, 'o17'), fr(T_OTH + 0.2, 'o17'), fr(T_15 + 1.2, 'o23'), fr(T_VBO + 0.4, 'o23'), fr(T_POT + 0.5, 'o27'), fr(T_NO + 0.3, 'o27'), fr(T_ZAG, 'o30'), fr(T_KV - 0.3, 'o30'), fr(T_25L + 0.9, 'n16'), fr(T_18N - 0.6, 'n16'), fr(T_18N + 1.3, 'n18'), fr(T_EGO - 0.2, 'n18'), fr(T_8D - 0.2, 'd05'), fr(T_OTB - 0.2, 'd05'), fr(FIN_T - 0.2, 'd08'), fr(FIN2_T - 0.1, 'd08'), fr(LAST_E + 2.4, 'd25'), fr(9999, 'd25'),
];
export type FS = {a: FK; b: FK; u: number};
export const frontAt = (t: number): FS => { let i = 0; while (i < FRONT.length - 1 && FRONT[i + 1].t <= t) i++; const A = FRONT[i], B = FRONT[Math.min(i + 1, FRONT.length - 1)], v = B.t === A.t ? 0 : Math.min(1, Math.max(0, (t - A.t) / (B.t - A.t))); return {a: A.f, b: B.f, u: v * v * (3 - 2 * v)}; };
export const ISL: {k: string; on: [number, number]; tl: TLs; foe?: boolean; fade?: boolean}[] = [];

// ── плашка даты ──
const PILL: [number, string, string, string][] = [
  [-1, 'ОСЕНЬ', '1941', 'ПОД МОСКВОЙ'], [T_OKT - 0.05, 'ОКТЯБРЬ', '1941', 'ВОЛОКОЛАМСК'], [T_16 - 0.05, '16 ОКТЯБРЯ', '1941', 'БОЛЫЧЕВО'], [T_OTH - 0.05, 'ОКТЯБРЬ', '1941', 'ОТХОД'], [T_25 - 0.05, '25 ОКТЯБРЯ', '1941', 'УДАР'], [T_DV - 0.05, '27 ОКТЯБРЯ', '1941', 'ВОЛОКОЛАМСК'], [T_NO - 0.05, '30 ОКТЯБРЯ', '1941', 'НОВАЯ ЛИНИЯ'],
  [T_16N - 0.05, '16 НОЯБРЯ', '1941', 'НАСТУПЛЕНИЕ'], [T_RAZ - 0.05, '16 НОЯБРЯ', '1941', 'ДУБОСЕКОВО'], [T_18B, '18 НОЯБРЯ', '1941', 'ГУСЕНЕВО'], [T_EGO - 0.05, 'НОЯБРЬ', '1941', 'ГВАРДИЯ'], [T_8D - 0.05, '8 ДЕКАБРЯ', '1941', 'КРЮКОВО'],
];
export function dateAt(t: number) { let v = PILL[0]; for (const p of PILL) if (t >= p[0]) v = p; return {text: v[1], year: v[2], tag: v[3]}; }

// ── состояние мира ──
export const NIGHT_TL: TLs = [ph(0, 0), ph(T_KV - 0.2, 0), ph(T_25L + 0.6, 0.42), ph(T_GAZ, 0.5), ph(T_POG + 0.4, 0.92), ph(T_18N + 0.4, 0.92), ph(T_GUS, 0.4), ph(T_GEN - 0.2, 0.4), ph(T_PGB, 0.88), ph(T_EGO - 0.1, 0.88), ph(T_GVA + 0.4, 0.05), ph(9999, 0.05)];
export const SNOW_TL: TLs = [ph(0, 0), ph(T_16N - 0.6, 0), ph(T_NAS, 0.6), ph(T_KV, 0.8), ph(T_GVA, 0.6), ph(T_KRY, 0.7), ph(FIN_T, 0.4), ph(9999, 0.35)];
export const RAIN_TL: TLs = [ph(0, 0), ph(T_OTH, 0), ph(T_NED, 0.4), ph(T_DV, 0.4), ph(T_NO, 0), ph(9999, 0)];

export type Ring = {from: number; to: number; pts: LL[]; dur: number; color: string; fill?: boolean; dash?: boolean};
const circ = (c: LL, r: number, n = 48, k = 1.78, a0 = -1.57, a1 = 4.71): LL[] => Array.from({length: n + 1}, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [c[0] + r * k * Math.cos(a), c[1] - r * Math.sin(a)] as LL; });
export const RINGS: Ring[] = [{from: T_BOL - 0.1, to: T_60 + 0.8, pts: circ(CITY.bolych, 0.019), dur: 0.7, color: '#FFC531', dash: true}, {from: T_RAZ + 0.1, to: T_DUB + 0.7, pts: circ(CITY.dubos, 0.03), dur: 0.6, color: '#FFC531', dash: true}, {from: T_KRY - 0.4, to: T_TAN, pts: circ(KR, 0.028), dur: 0.7, color: '#FFC531', dash: true}];
export const FLASH: {t: number; at: LL}[] = [{t: T_RYA + 0.05, at: [GU[0] + 0.004, GU[1] - 0.0012]}, {t: T_OTB + 1.0, at: KR}];
// ── разрывы: сколько в секунду и где ──
export type Fire = {from: number; to: number; r: number; c: LL; d: [number, number]; water?: boolean; k?: number};
export const FIRES: Fire[] = [
  {from: -1, to: T_OKT + 0.4, r: 13, c: [35.675, 55.93], d: [0.05, 0.17]}, {from: T_6 - 1.0, to: T_OTH + 0.5, r: 11, c: [35.65, 55.76], d: [0.07, 0.03]}, {from: T_OTH + 0.4, to: T_25, r: 16, c: [35.8, 55.88], d: [0.1, 0.12]}, {from: T_VBO, to: T_POT, r: 24, c: [35.88, 56.02], d: [0.09, 0.07]}, {from: T_VO2 - 0.4, to: T_NO, r: 14, c: CITY.volok, d: [0.03, 0.02]},
  {from: T_16N, to: T_RAZ + 0.6, r: 22, c: [36.03, 56.0], d: [0.08, 0.14]}, {from: T_4R - 0.2, to: T_25L + 0.6, r: 7, c: [36.003, 55.985], d: [0.009, 0.0085]}, {from: T_GUS + 0.4, to: T_GEN - 0.2, r: 3.5, c: GU, d: [0.018, 0.009]},
  {from: T_EGO + 1.4, to: T_8D + 0.4, r: 20, c: [36.8, 56.0], d: [0.4, 0.2]}, {from: T_KRY, to: T_OTB + 0.6, r: 15, c: [37.17, 55.99], d: [0.05, 0.04]}, {from: T_OTB + 0.6, to: FIN_T, r: 12, c: [37.08, 56.0], d: [0.06, 0.05]}, {from: FIN2_T + 0.2, to: LAST_E + 2.2, r: 14, c: [36.5, 56.0], d: [0.5, 0.3]},
];
// ── дуги снарядов ──
export type Arc = {from: number; to: number; a: LL; da: [number, number]; b: LL; db: [number, number]; n: number; ours: boolean};
export const ARCS: Arc[] = [
  {from: -0.5, to: T_OKT, a: [35.8, 55.93], da: [0.02, 0.15], b: [35.62, 55.93], db: [0.03, 0.17], n: 5, ours: true}, {from: T_6 - 0.8, to: T_3 + 0.4, a: [35.765, 55.771], da: [0.004, 0.018], b: [35.63, 55.76], db: [0.05, 0.02], n: 7, ours: true}, {from: T_VBO + 0.2, to: T_POT, a: [35.72, 56.02], da: [0.04, 0.06], b: [35.92, 56.02], db: [0.05, 0.04], n: 5, ours: false}, {from: T_4R, to: T_KV + 1, a: [35.97, 55.984], da: [0.01, 0.01], b: [36.009, 55.985], db: [0.002, 0.008], n: 4, ours: false},
  {from: T_PTR, to: T_KV, a: [36.009, 55.985], da: [0.001, 0.008], b: [35.985, 55.984], db: [0.006, 0.008], n: 5, ours: true}, {from: T_PAN, to: T_OTB + 1.4, a: [37.3, 55.96], da: [0.03, 0.06], b: [37.14, 55.99], db: [0.04, 0.04], n: 6, ours: true},
];
// ── колонны и люди ──
export type Mover = {kind: 'truck' | 'gtruck' | 'car' | 'tank' | 'plane' | 'foot' | 'cav'; pts: LL[]; from: number; to: number; n: number; v: number; once?: boolean; gap?: number; k?: number; load?: boolean; enemy?: boolean; f?: (t: number) => number};
const go = (a: number, b: number, u0 = 0, u1 = 1) => (t: number) => u0 + (u1 - u0) * Math.min(1, Math.max(0, (t - a) / (b - a)));
const RET: LL[][] = [[[35.72, 56.02], [35.79, 55.99], [35.86, 55.965]], [[35.73, 55.9], [35.84, 55.89], [35.95, 55.88]], [[35.74, 55.78], [35.89, 55.79], [36.03, 55.8]]];
export const MOVERS: Mover[] = [
  ...TANKWAYS.map((p): Mover => ({kind: 'tank', enemy: true, pts: p, from: -1, to: T_OKT + 0.3, n: 3, v: 0.22, k: 0.95})), ...TO_VOL.map((p): Mover => ({kind: 'tank', enemy: true, pts: p, from: T_OKT + 0.4, to: T_ZAK + 0.4, n: 3, v: 0.24, k: 1.05})), {kind: 'truck', load: true, pts: HWY.filter(p => p[0] > 35.75 && p[0] < 37.4).reverse(), from: T_ZAK - 0.4, to: T_SPL + 0.4, n: 6, v: 0.1, k: 1.0},
  {kind: 'tank', enemy: true, pts: BOL_IN, from: T_IDE - 0.2, to: T_OTH + 0.8, n: 7, v: 0.1, k: 1.12}, {kind: 'tank', enemy: true, pts: BOL_IN.map((p): LL => [p[0] - 0.004, p[1] + 0.0075]), from: T_IDE - 0.2, to: T_OTH + 0.8, n: 6, v: 0.092, k: 1.12}, ...RET.map((p): Mover => ({kind: 'foot', pts: p, from: T_OTH + 0.1, to: T_25 + 0.4, n: 3, v: 0.17, k: 1.1})),
  ...VOL_IN.map((p): Mover => ({kind: 'tank', enemy: true, pts: p, from: T_25 + 0.3, to: T_NO + 0.2, n: 7, v: 0.13, k: 1.1})), ...NOV_IN.map((p): Mover => ({kind: 'tank', enemy: true, pts: p, from: T_16N + 1.0, to: T_DUB + 0.5, n: 4, v: 0.17, k: 1.0})),
  ...DUB_IN.map((p, i): Mover => ({kind: 'tank', enemy: true, pts: p, from: T_DUB, to: T_GAZ - 0.3, n: 4, v: 1, gap: 0.16, k: 1.35, f: (t: number) => (0.62 + 0.42 * go(T_DUB, T_KV)(t)) + 0.8 * go(T_KV, T_GAZ - 0.3)(t) - 0.06 * i})),
  ...TO_MSK.map((p): Mover => ({kind: 'tank', enemy: true, pts: p, from: T_EGO + 0.8, to: T_KRY - 0.3, n: 4, v: 0.18, k: 1.0})), {kind: 'foot', pts: KR_OUT[0], from: T_PAN - 0.2, to: FIN_T + 0.2, n: 4, v: 0.17, k: 1.3}, {kind: 'tank', pts: KR_OUT[1], from: T_TAN - 0.2, to: FIN_T + 0.2, n: 4, v: 0.19, k: 1.25}, {kind: 'cav', pts: KR_OUT[2], from: T_KAV - 0.2, to: FIN_T + 0.2, n: 5, v: 0.22, k: 1.2},
  ...BACK.map((p): Mover => ({kind: 'tank', pts: p, from: FIN2_T + 0.3, to: END, n: 4, v: 0.14, k: 1.0})),
];
export type Line = {from: number; to: number; pts: LL[]; kind: 'rail' | 'road' | 'hwy'; dur: number};
export const LINES: Line[] = [{from: T_DOR - 0.2, to: T_SOV - 0.4, pts: HWY, kind: 'hwy', dur: 1.7}, {from: T_VBO - 0.4, to: T_DUB, pts: HWY, kind: 'hwy', dur: 0.9}, {from: T_RAZ - 0.5, to: T_EGO + 0.4, pts: RAIL, kind: 'rail', dur: 0.8}, {from: T_18B, to: FIN2_T + 9, pts: HWY, kind: 'hwy', dur: 0.8}, {from: T_8D, to: FIN_T + 0.4, pts: RAIL_L, kind: 'rail', dur: 1.2}];

// ── свои слои: полоса дивизии, пушки, мины, окопы 4-й роты ──
export const DEF_ON: [number, number] = [-1.6, T_NED + 0.6], GUN_ON: [number, number] = [T_PUS + 0.2, T_NED], MINE_ON: [number, number] = [T_SAP + 0.25, T_NED], TR_ON: [number, number] = [T_RAZ + 0.7, T_18N + 0.6];

// ── стрелки ──
export type Path = {from: number; to: number; pts: LL[]; color: string; dur: number; arrow?: boolean; w?: number; dash?: string; x?: boolean};
const GRY = '#C3CAD6', OUR = '#FF6A5A', YL = '#FFC531', WH = '#FFFFFF';
const P = (from: number, to: number, pts: LL[], color: string, dur: number, w = 15, o: Partial<Path> = {}): Path => ({from, to, pts, color, dur, arrow: true, w, ...o});
export const PATHS: Path[] = [
  ...TO_VOL.map((p, i) => P(T_OKT + 0.2 + i * 0.15, T_ZAK + 0.6, p, GRY, 1.5, 26)), P(T_SOV - 0.4, T_OTH + 0.5, BOL_IN, GRY, 1.5, 24), ...VOL_IN.map((p, i) => P(T_25 + 0.2 + i * 0.2, T_NO, p, GRY, 2.6, 26)), ...NOV_IN.map((p, i) => P(T_16N + 0.1 + i * 0.12, T_DUB + 0.4, p, GRY, 1.2, 24)), ...DUB_IN.map((p, i) => P(T_DUB + 0.2 + i * 0.2, T_GAZ - 0.2, p, GRY, 2.2, 20)),
  P(T_NEM - 0.2, FIN2_T, [CITY.bolych, [36.2, 55.87], [36.7, 55.95], [37.13, 55.978]], GRY, T_90 + 0.9 - T_NEM, 22), ...TO_MSK.map((p, i) => P(T_EGO + 0.5 + i * 0.2, T_KRY - 0.2, p, GRY, 2.6, 26)), ...KR_OUT.map((p, i) => P([T_PAN, T_TAN, T_KAV][i] - 0.1, FIN_T + 0.3, p, OUR, 1.9, 24)), ...BACK.map((p, i) => P(FIN2_T + 0.2 + i * 0.15, END, p, OUR, 2.8, 28)),
];
// ── подписи на карте ──
const WAT = 'rgba(150,196,255,.92)', TWN = 'rgba(236,240,250,.9)';
export const LABELS: {t: string; at: LL; z: [number, number]; sz?: number; col?: string; hide?: [number, number][]}[] = [
  {t: 'р. РУЗА', at: [36.03, 55.775], z: [11, 30], sz: 21, col: WAT}, {t: 'р. ЛАМА', at: [35.93, 56.2], z: [11, 30], sz: 21, col: WAT}, {t: 'р. ИСТРА', at: [36.98, 55.82], z: [9, 26], sz: 21, col: WAT, hide: [[FIN_T, 9999]]}, {t: 'ВОЛОКОЛАМСКОЕ ШОССЕ', at: [36.19, 55.905], z: [8, 13], sz: 21, col: '#F2DDA4', hide: [[-9, T_DOR + 1.2], [T_ZAK, 9999]]},
  {t: 'ИСТРА', at: [36.86, 55.945], z: [6, 30], sz: 21, col: TWN, hide: [[FIN_T, 9999]]}, {t: 'КЛИН', at: [36.73, 56.38], z: [6, 30], sz: 21, col: TWN, hide: [[FIN2_T, 9999]]}, {t: 'МОЖАЙСК', at: [36.03, 55.475], z: [6, 30], sz: 21, col: TWN}, {t: 'РУЗА', at: [36.23, 55.72], z: [14, 40], sz: 20, col: TWN}, {t: 'ОСТАШЁВО', at: [35.93, 55.878], z: [16, 40], sz: 20, col: TWN}, {t: 'КАЛИНИН', at: [35.9, 56.92], z: [5, 12], sz: 21, col: TWN},
];
export type Marker = {from: number; to: number; at: LL; label: string; color?: string; side?: 'right' | 'left'; below?: boolean; big?: boolean};
export const MARKERS: Marker[] = [
  {from: -0.6, to: T_OKT + 0.2, at: CITY.lvovo, label: 'ЛЬВОВО', color: WH, side: 'left'}, {from: -0.6, to: T_OKT + 0.2, at: CITY.bolych, label: 'БОЛЫЧЕВО', color: WH, side: 'left', below: false}, {from: -0.6, to: T_16 + 0.4, at: CITY.volok, label: 'ВОЛОКОЛАМСК', color: YL, big: true}, {from: T_DOR + 0.15, to: T_ZAK + 0.6, at: CITY.moscow, label: 'МОСКВА', color: YL, big: true, side: 'left'},
  {from: T_SOV, to: T_NED + 0.3, at: CITY.bolych, label: 'СОВХОЗ БОЛЫЧЕВО', color: YL, big: true, below: true}, {from: T_OTH + 1.2, to: T_16N + 0.6, at: CITY.volok, label: 'ВОЛОКОЛАМСК', color: YL, big: true, below: false}, {from: T_16N + 0.7, to: T_DUB, at: CITY.volok, label: 'ВОЛОКОЛАМСК', color: '#C3CAD6', side: 'left'}, {from: T_16N + 1.0, to: T_18N + 0.3, at: CITY.dubos, label: 'ДУБОСЕКОВО', color: YL, big: true, below: true},
  {from: T_18B, to: T_GVA, at: GU, label: 'ГУСЕНЕВО', color: YL, big: true, below: true}, {from: T_GVA - 0.2, to: T_KRY + 0.4, at: CITY.moscow, label: 'МОСКВА', color: YL, big: true, side: 'left', below: true}, {from: T_KRY - 0.5, to: FIN_T + 0.3, at: KR, label: 'КРЮКОВО', color: YL, big: true, below: true},
  {from: FIN_T + 0.7, to: END, at: CITY.bolych, label: 'БОЛЫЧЕВО', color: WH, below: true}, {from: FIN_T + 0.9, to: END, at: KR, label: 'КРЮКОВО', color: WH, side: 'left'}, {from: FIN_T + 1.2, to: END, at: CITY.moscow, label: 'МОСКВА', color: YL, big: true, below: true},
];
export type Chip = {n: string; at: LL; from: number; to: number; ours: boolean};
export const CHIPS: Chip[] = [
  {n: '316-я ДИВИЗИЯ', at: [35.86, 55.93], from: T_ZAK + 1.4, to: T_SPL - 0.25, ours: true}, {n: 'ПУШКИ', at: [35.87, 55.958], from: T_PUS + 0.7, to: T_16 + 0.2, ours: true}, {n: 'МИНЫ', at: [35.625, 56.071], from: T_MIN, to: T_16 + 0.2, ours: true}, {n: 'ПУШКИ', at: [35.79, 55.7715], from: T_6, to: T_OTH + 0.6, ours: true}, {n: 'МИНЫ', at: [35.622, 55.735], from: T_3 - 0.1, to: T_OTH + 0.6, ours: true},
  {n: '4-я РОТА', at: [36.0165, 55.9925], from: T_4R - 0.1, to: T_KV + 1.0, ours: true}, {n: 'НЕМЕЦКИЕ ТАНКИ', at: [35.99, 55.972], from: T_140, to: T_KV, ours: false}, {n: 'КОМАНДНЫЙ ПУНКТ', at: [36.222, 56.0522], from: tw('рядом'), to: T_PGB + 0.2, ours: true}, {n: '8-я ГВАРДЕЙСКАЯ', at: [37.292, 55.992], from: T_PAN - 0.1, to: FIN_T, ours: true}, {n: 'ТАНКИСТЫ', at: [37.31, 56.075], from: T_TAN - 0.1, to: FIN_T, ours: true}, {n: 'КАВАЛЕРИСТЫ', at: [37.21, 55.887], from: T_KAV - 0.1, to: FIN_T, ours: true},
];
export type Ruler = {from: number; to: number; a: LL; b: LL; label: string; left?: boolean; low?: boolean};
export const RULERS: Ruler[] = [
  {from: -0.5, to: T_OKT - 0.1, a: [35.81, 56.103], b: [35.81, 55.761], label: '41 КМ'}, {from: T_SPL, to: T_PUS + 0.1, a: [35.81, 56.103], b: [35.81, 55.761], label: '41 КМ'}, {from: T_15 - 0.1, to: T_25 + 0.3, a: [35.68, 55.81], b: [35.895, 55.87], label: '≈ 15 КМ', low: true}, {from: T_5K - 0.2, to: T_16N + 0.3, a: [35.962, 56.022], b: [36.042, 56.022], label: '5 КМ', low: true},
  {from: T_40 - 0.1, to: FIN2_T, a: KR, b: CITY.moscow, label: '< 40 КМ'},
];
void along; void DEF; void GUNS;

// ── виджеты ──
export type WK = 'hook' | 'road' | 'div' | 'gaps' | 'mines' | 'sixty' | 'nine' | 'week' | 'big125' | 'lost' | 'five' | 'company' | 'arms' | 'left25' | 'truth' | 'kp' | 'guard' | 'trio' | 'push';
export type Ln = {t: string; at: number; col?: string};
export type Call =
  | {k: 'title'; from: number; to: number; a: string; b: string; y?: number}
  | {k: 'gen'; from: number; to: number; y: number; p: string; name: string; rank: string; lines: Ln[]}
  | {k: WK; from: number; to: number; y: number};
const Y = 430, g = 0.1;
const ti = (from: number, to: number, a: string, b: string): Call => ({k: 'title', from, to, a, b, y: Y});
const wg = (k: WK, from: number, to: number, y = Y): Call => ({k, from, to, y});
const gen = (from: number, to: number, p: string, name: string, rank: string, lines: Ln[]): Call => ({k: 'gen', from, to, y: Y, p, name, rank, lines});
export const CALLS: Call[] = [
  wg('hook', -0.6, T_OKT - g), wg('road', T_OKT - 0.05, T_ZAK - g), wg('div', T_11K - 0.05, T_BOI - g), ti(T_BOI - 0.05, T_SPL - g, 'БОЛЬШОГО БОЯ', 'ЕЩЁ НЕ ВИДЕЛИ'), wg('gaps', T_SPL - 0.05, T_PUS - g), wg('mines', T_SAP - 0.05, T_16 - g), wg('sixty', T_16 - 0.05, T_6 - g), wg('nine', T_6 - 0.05, T_OTH - g), wg('week', T_OTH - 0.05, T_25 - g),
  wg('big125', T_25 - 0.05, T_DV - g), wg('lost', T_DV - 0.05, T_NO - g), wg('five', T_NO - 0.05, T_16N - g), wg('company', T_RAZ - 0.05, T_PRO - g), wg('arms', T_GRA - 0.12, T_KV - g), wg('left25', T_KV - 0.05, T_GAZ - g), wg('truth', T_GAZ - 0.05, T_18B - g, 420), wg('kp', T_18B - 0.05, T_GEN - g),
  gen(T_GEN - 0.05, T_EGO - g, 'panfilov', 'ПАНФИЛОВ', 'ГЕНЕРАЛ', [{t: '18 НОЯБРЯ 1941', at: T_PGB, col: YL}]), wg('guard', T_EGO - 0.05, T_8D - g), wg('trio', T_8D - 0.05, T_OTB - g), wg('push', T_OTB - 0.05, FIN_T - g),
];

// ── фото ──
export type Plate = {pos?: string; fit?: 'contain'; from: number; to: number; img: string; cap: string; rot: number; shift?: number; y?: number};
const PLATES_RAW: Plate[] = [
  {from: T_ZAK - 0.05, to: T_11K - 0.12, img: 'officers', cap: 'ПАНФИЛОВ С ОФИЦЕРАМИ, 1941', rot: 1.2, pos: '50% 20%'}, {from: T_PUS - 0.05, to: T_SAP - 0.12, img: 'gun', cap: 'РАСЧЁТ ПРОТИВОТАНКОВОЙ ПУШКИ', rot: -1.2, pos: '50% 60%'},
  {from: T_16N - 0.05, to: T_RAZ - 0.12, img: 'gtanks', cap: 'НЕМЕЦКИЕ ТАНКИ ЗИМОЙ', rot: 1.2, pos: '40% 60%'}, {from: T_PRO - 0.05, to: T_GRA - 0.19, img: 'ptr', cap: 'БОЙЦЫ С ПРОТИВОТАНКОВЫМ РУЖЬЁМ', rot: -1.2, pos: '50% 60%'}, {from: FIN2_T + 0.05, to: 9999, img: 'memorial', cap: 'МЕМОРИАЛ У ДУБОСЕКОВА', rot: 0, pos: '50% 60%', y: 560},
];
void project;
export const PLATES: Plate[] = PLATES_RAW.filter(p => PHOTOS[p.img]);
const HGT: Record<string, number> = {title: 190, gen: 372, hook: 400, road: 390, div: 390, gaps: 360, mines: 390, sixty: 390, nine: 390, week: 380, big125: 390, lost: 390, five: 380, company: 390, arms: 390, left25: 390, truth: 480, kp: 390, guard: 390, trio: 390, push: 190};
export const CALL_H = (c: Call) => HGT[c.k];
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
