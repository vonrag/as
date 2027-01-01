import {C} from './theme';
import words from './audio-words.json';
import {
  project, CITY, MAP_W, LL, AR_G1, AR_G2, AR_R1, AR_R2, AR_R3, AR_R4, WATER, SEA_SEV, SEA_BACK, SEA_SEV2, SEA_SEV3, ART, AR_LAND, AR_CITY, AR_G3, AR_G4,
} from './geo';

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
const OD: LL = [30.62, 46.55];        // Одесса и кольцо обороны
const BEL: LL = [30.42, 46.52];       // Беляевка — водовод
const PORT: LL = [30.80, 46.54];      // порт и восточный сектор
const GRIG: LL = [30.86, 46.58];      // Григорьевка
const SEAV: LL = [32.0, 45.6];        // море: Одесса — Севастополь
const OV: LL = [31.6, 46.6];          // общий план
const CRV: LL = [32.3, 46.0];         // Перекоп, Одесса и Севастополь
const FINV: LL = [31.8, 46.1];        // финал

const CAM_RAW: Cam[] = [
  {t: 0, at: OD, z: 5.2}, {t: tw('Как Одесса') - 0.2, at: OD, z: 6},
  {t: tw('Как Одесса') + 1.0, at: SEAV, z: 2.2}, {t: tw('врага', 0, 'e'), at: SEAV, z: 2.3},
  {t: tw('Август') + 1.0, at: OV, z: 1.15}, {t: tw('Город прижат') - 0.3, at: OV, z: 1.2},
  {t: tw('Город прижат') + 0.6, at: OD, z: 5}, {t: tw('Румыны захватывают') - 0.2, at: OD, z: 5.4},
  {t: tw('Румыны захватывают') + 0.7, at: BEL, z: 7.5}, {t: tw('Танков') - 0.2, at: BEL, z: 8},
  {t: tw('Танков') + 0.7, at: OD, z: 5.5}, {t: tw('Связь') - 0.2, at: OD, z: 5.8},
  {t: tw('Связь') + 0.9, at: SEAV, z: 2.2}, {t: tw('К сентябрю') - 0.2, at: SEAV, z: 2.3},
  {t: tw('К сентябрю') + 1.0, at: PORT, z: 9}, {t: tw('Тогда') - 0.2, at: PORT, z: 9.5},
  {t: tw('Тогда') + 0.7, at: GRIG, z: 7}, {t: tw('Но в конце') - 0.2, at: GRIG, z: 7.4},
  {t: tw('Но в конце') + 1.0, at: CRV, z: 1.5}, {t: tw('Эвакуация') - 0.2, at: CRV, z: 1.6},
  {t: tw('Эвакуация') + 0.8, at: OD, z: 5.5}, {t: tw('Последние') - 0.2, at: OD, z: 5.8},
  {t: tw('Последние') + 0.9, at: SEAV, z: 2.1}, {t: tw('Румыны понимают') - 0.2, at: SEAV, z: 2.2},
  {t: tw('Румыны понимают') + 0.8, at: OD, z: 5.5}, {t: tw('Всего') - 0.2, at: OD, z: 5.8},
  {t: tw('Всего') + 0.9, at: SEAV, z: 1.8}, {t: tw('А в катакомбах') - 0.2, at: SEAV, z: 1.9},
  {t: tw('А в катакомбах') + 0.8, at: OD, z: 6.5}, {t: tw('Одесса которую') - 0.2, at: OD, z: 7},
  {t: tw('Одесса которую') + 1.2, at: FINV, z: 1.5}, {t: LAST_E + 6, at: FINV, z: 1.6},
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

// ── календарь: время ролика → дата (ДЕНЬ 1 = 5 августа 1941) ──
const D = (m: number, d: number, y = 1941) => Date.UTC(y, m - 1, d) / 86400000;
const START = D(8, 5);
export const T_RW = tw('Август');
const ANCH: [number, number][] = [
  [0, D(8, 5)], [tw('Столько'), D(8, 5)], [tw('А потом'), D(10, 16)], [T_RW - 0.3, D(10, 16)], [T_RW + 0.3, D(8, 5)],
  [tw('тринадцатого') - 0.6, D(8, 5)], [tw('тринадцатого') + 0.3, D(8, 13)], [tw('Румыны захватывают'), D(8, 13)], [tw('Танков'), D(8, 20)],
  [tw('Связь'), D(8, 28)], [tw('К сентябрю'), D(9, 5)], [tw('Тогда'), D(9, 15)], [tw('двадцать второе') - 0.2, D(9, 21)], [tw('двадцать второе') + 0.3, D(9, 22)],
  [tw('Но в конце'), D(9, 24)], [tw('Ставка'), D(9, 30)], [tw('Эвакуация'), D(10, 1)], [tw('Последние'), D(10, 15)],
  [tw('Румыны понимают'), D(10, 15)], [tw('Румыны понимают') + 0.6, D(10, 16)], [999, D(10, 16)],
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

// ── территория противника: фазы 0..5 (см. geo.ts) ──
const ph = (t: number, f: number) => ({t, f});
export const FRONT_TL: {t: number; f: number}[] = [
  ph(0, 4), ph(tw('за одну'), 4), ph(tw('ночь', 0, 'e') + 0.6, 5), ph(T_RW - 0.2, 5), ph(T_RW + 1.2, 0),
  ph(tw('Фронт откатывается'), 0), ph(tw('суши', 0, 'e') + 0.2, 1), ph(tw('Беляевку'), 1), ph(tw('Беляевку') + 1.5, 1.45),
  ph(tw('К сентябрю'), 1.45), ph(tw('бьет по порту', 0, 'e'), 2), ph(tw('отбрасывает'), 2), ph(tw('противника', 0, 'e') + 0.2, 3),
  ph(tw('прорываются'), 3), ph(tw('Крыму', 0, 'e') + 0.4, 4), ph(tw('город пуст') - 0.6, 4), ph(tw('пуст', 0, 'e') + 0.6, 5), ph(9999, 5),
];
// финал без вопроса: «ВЗЯТЬ С ХОДУ» → «ДЕРЖАЛАСЬ 73 ДНЯ» → даты
export const FIN_T = tw('Одесса которую');
export const FIN2_T = tw('держалась семьдесят');
export const FIN3_T = tw('И ушла');
export const PILL_END = FIN_T - 0.2;

// подписи на карте; z = диапазон масштабов камеры, где подпись видна
export const LABELS: {t: string; at: LL; z: [number, number]; sz?: number}[] = [
  {t: 'ЧЁРНОЕ МОРЕ', at: [31.9, 44.95], z: [0.9, 4], sz: 26}, {t: 'КРЫМ', at: [34.1, 45.25], z: [0.9, 4], sz: 22},
  {t: 'РУМЫНИЯ', at: [28.2, 45.25], z: [0.9, 4], sz: 20}, {t: 'БЕССАРАБИЯ', at: [28.7, 46.75], z: [0.9, 3], sz: 16},
  {t: 'УКРАИНА', at: [32.6, 47.9], z: [0.9, 3], sz: 22}, {t: 'ДНЕПР', at: [33.95, 47.32], z: [0.9, 4], sz: 15},
  {t: 'ДНЕСТР', at: [29.75, 47.1], z: [0.9, 4], sz: 15}, {t: 'ДНЕСТР', at: [30.08, 46.40], z: [8, 40], sz: 16},
  {t: 'ОДЕССКИЙ ЗАЛИВ', at: [30.95, 46.45], z: [8, 40], sz: 15},
];

export type Call =
  | {k: 'counter'; from: number; to: number; n: number; text: string; y?: number; plus?: boolean; pre?: string; suf?: string}
  | {k: 'stamp'; from: number; to: number; text: string; y?: number; rot?: number; color?: string; size?: number}
  | {k: 'card'; from: number; to: number; who?: string; name: string; text: string; y?: number; portrait?: string};
const RED = '#FF5A4D';
const W_ = '#FFFFFF';
// ── подписи на экране, привязаны к словам ──
const BLU = '#9FD8FF';
const CALLS_RAW: Call[] = [
  // ── хук ──
  {k: 'counter', from: tw('Семьдесят'), to: tw('А потом') - 0.1, n: 73, text: 'ДНЯ ОБОРОНЫ', y: 560},
  {k: 'stamp', from: tw('за одну'), to: tw('Как Одесса') - 0.1, text: 'ЗА ОДНУ НОЧЬ', y: 640, rot: -3, color: RED},
  {k: 'stamp', from: tw('Как Одесса'), to: T_RW - 0.2, text: 'КАК ОНИ УШЛИ?', y: 1050, rot: 3, color: W_},
  // ── август ──
  {k: 'stamp', from: tw('тринадцатого'), to: tw('Город прижат') - 0.1, text: '13 АВГУСТА · ОКРУЖЕНИЕ', y: 640, rot: -3, color: RED},
  {k: 'stamp', from: tw('Город прижат'), to: tw('Против него') - 0.1, text: 'ПРИЖАТ К МОРЮ', y: 1050, rot: 3, color: C.accent},
  {k: 'counter', from: tw('больше трехсот'), to: tw('У защитников') - 0.1, n: 300000, text: 'СОЛДАТ · 4-Я РУМЫНСКАЯ АРМИЯ', y: 560, plus: true},
  {k: 'stamp', from: tw('в несколько'), to: tw('Румыны захватывают') - 0.1, text: 'В РАЗЫ МЕНЬШЕ', y: 1050, rot: -3, color: W_},
  // ── вода ──
  {k: 'stamp', from: tw('без воды'), to: tw('Танков') - 0.1, text: 'ГОРОД БЕЗ ВОДЫ', y: 1050, rot: 3, color: BLU},
  // ── НИ-1 ──
  {k: 'stamp', from: tw('На испуг'), to: tw('Связь') - 0.1, text: 'НИ-1 · «НА ИСПУГ»', y: 1050, rot: -3, color: C.accent},
  // ── море ──
  {k: 'stamp', from: tw('только по'), to: tw('К сентябрю') - 0.1, text: 'СВЯЗЬ — ТОЛЬКО МОРЕМ', y: 1050, rot: 3, color: BLU},
  // ── сентябрь ──
  {k: 'stamp', from: tw('бьет по'), to: tw('Тогда') - 0.1, text: 'ПОРТ ПОД ОБСТРЕЛОМ', y: 1050, rot: -3, color: RED},
  {k: 'stamp', from: tw('высаживается'), to: tw('Вместе') - 0.1, text: '22 СЕНТЯБРЯ · ДЕСАНТ', y: 1050, rot: 3, color: C.accent},
  {k: 'stamp', from: tw('отбрасывает'), to: tw('Но в конце') - 0.1, text: 'ВРАГ ОТБРОШЕН', y: 1050, rot: -3, color: C.accent},
  // ── Крым ──
  {k: 'stamp', from: tw('прорываются'), to: tw('Ставка') - 0.1, text: 'НЕМЦЫ У ПЕРЕКОПА', y: 1050, rot: 3, color: RED},
  {k: 'stamp', from: tw('Одессу оставить'), to: tw('Эвакуация') - 0.1, text: 'ОДЕССУ ОСТАВИТЬ', y: 1050, rot: -3, color: W_},
  // ── эвакуация ──
  {k: 'stamp', from: tw('ночью'), to: tw('Последние') - 0.1, text: 'НОЧЬЮ — ПОГРУЗКА', y: 1050, rot: 3, color: BLU},
  {k: 'stamp', from: tw('Последние'), to: tw('На позициях') - 0.1, text: '16 ОКТЯБРЯ · ПОСЛЕДНЯЯ НОЧЬ', y: 1050, rot: -3, color: W_},
  {k: 'stamp', from: tw('самострелы'), to: tw('Около') - 0.1, text: 'ПОЗИЦИИ «СТРЕЛЯЮТ»', y: 1050, rot: 3, color: C.accent},
  {k: 'counter', from: tw('Около тридцати'), to: tw('Румыны понимают') - 0.1, n: 35000, text: 'БОЙЦОВ ЗА ОДНУ НОЧЬ', y: 560, plus: true},
  {k: 'stamp', from: tw('город пуст'), to: tw('Всего') - 0.1, text: 'ГОРОД ПУСТ', y: 640, rot: -3, color: RED},
  // ── итоги ──
  {k: 'counter', from: tw('Всего'), to: tw('Потери') - 0.1, n: 80000, text: 'БОЙЦОВ ВЫВЕЗЕНО', y: 560, plus: true},
  {k: 'counter', from: tw('Потери'), to: tw('А в катакомбах') - 0.1, n: 90000, text: 'ПОТЕРИ РУМЫНСКОЙ АРМИИ', y: 560, plus: true},
];

// ── стрелки, маршруты, зоны ──
export type Path = {fire?: boolean; from: number; to: number; pts: LL[]; color: string; dur: number; arrow?: boolean; w?: number; dash?: string};
const AMB = '#FFC531', GRY = '#9AA3B5', ICE = '#9FD8FF';
const FIRE_PORT: LL[] = [[30.735, 46.505], [30.75, 46.495], [30.765, 46.485], [30.745, 46.475], [30.725, 46.488]];
const FIRE_BEL: LL[] = [[30.19, 46.49], [30.205, 46.482], [30.22, 46.475]];
export const PATHS: Path[] = [
  // хук: уход морем
  {from: tw('незаметно'), to: T_RW, pts: SEA_SEV, color: AMB, dur: 1.6, arrow: true, w: 8, dash: '16 10'},
  {from: tw('незаметно') + 0.3, to: T_RW, pts: SEA_SEV2, color: AMB, dur: 1.6, arrow: true, w: 6, dash: '16 10'},
  // август: немцы на восток, румыны на Одессу
  {from: tw('Фронт откатывается'), to: tw('Город прижат') + 0.4, pts: AR_G1, color: GRY, dur: 1.6, arrow: true, w: 10},
  {from: tw('Фронт откатывается') + 0.3, to: tw('Город прижат') + 0.4, pts: AR_G2, color: GRY, dur: 1.6, arrow: true, w: 10},
  {from: tw('Против него'), to: tw('Румыны захватывают') + 0.3, pts: AR_R1, color: GRY, dur: 1.4, arrow: true, w: 10},
  {from: tw('Против него') + 0.25, to: tw('Румыны захватывают') + 0.3, pts: AR_R2, color: GRY, dur: 1.4, arrow: true, w: 10},
  {from: tw('Против него') + 0.5, to: tw('Румыны захватывают') + 0.3, pts: AR_R3, color: GRY, dur: 1.4, arrow: true, w: 10},
  {from: tw('Против него') + 0.75, to: tw('Румыны захватывают') + 0.3, pts: AR_R4, color: GRY, dur: 1.4, arrow: true, w: 10},
  // вода
  {from: tw('откуда'), to: tw('без воды'), pts: WATER, color: ICE, dur: 1.4, arrow: true, w: 8, dash: '12 8'},
  {fire: true, from: tw('Беляевку'), to: tw('Танков'), pts: FIRE_BEL, color: RED, dur: 0.6},
  // море
  {from: tw('Корабли'), to: tw('К сентябрю') + 0.3, pts: SEA_SEV, color: AMB, dur: 1.5, arrow: true, w: 8, dash: '16 10'},
  {from: tw('а обратно'), to: tw('К сентябрю') + 0.3, pts: SEA_BACK, color: ICE, dur: 1.5, arrow: true, w: 7, dash: '16 10'},
  // сентябрь: обстрел порта, десант
  {from: tw('артиллерия'), to: tw('Тогда') + 0.3, pts: ART, color: RED, dur: 1.0, arrow: true, w: 8, dash: '10 8'},
  {fire: true, from: tw('бьет по') + 0.3, to: tw('Тогда') + 0.5, pts: FIRE_PORT, color: RED, dur: 1.0},
  {from: tw('высаживается'), to: tw('Но в конце') + 0.3, pts: AR_LAND, color: AMB, dur: 1.2, arrow: true, w: 11},
  {from: tw('Вместе'), to: tw('Но в конце') + 0.3, pts: AR_CITY, color: AMB, dur: 1.2, arrow: true, w: 11},
  // немцы к Крыму
  {from: tw('прорываются'), to: tw('Эвакуация') + 0.3, pts: AR_G3, color: GRY, dur: 1.4, arrow: true, w: 10},
  {from: tw('прорываются') + 0.3, to: tw('Эвакуация') + 0.3, pts: AR_G4, color: GRY, dur: 1.4, arrow: true, w: 10},
  {from: tw('войска нужны'), to: tw('Эвакуация') + 0.3, pts: SEA_SEV, color: AMB, dur: 1.3, arrow: true, w: 8, dash: '16 10'},
  // эвакуация
  {from: tw('Последние'), to: tw('Румыны понимают') + 0.3, pts: SEA_SEV, color: AMB, dur: 2.2, arrow: true, w: 8, dash: '16 10'},
  {from: tw('Последние') + 0.6, to: tw('Румыны понимают') + 0.3, pts: SEA_SEV2, color: AMB, dur: 2.2, arrow: true, w: 7, dash: '16 10'},
  {from: tw('Последние') + 1.2, to: tw('Румыны понимают') + 0.3, pts: SEA_SEV3, color: AMB, dur: 2.2, arrow: true, w: 7, dash: '16 10'},
  {from: tw('Всего'), to: tw('А в катакомбах') + 0.3, pts: SEA_SEV, color: AMB, dur: 1.6, arrow: true, w: 9, dash: '16 10'},
];
// кольца
export const RINGS: {from: number; to: number; at: LL; km: number; color: string}[] = [
  {from: FIN3_T, to: LAST_E + 6, at: CITY.odessa, km: 22, color: AMB},
];
export const POLYS: {from: number; to: number; pts: LL[]; color: string}[] = [];
export type Marker = {from: number; to: number; at: [number, number]; label: string; color?: string; side?: 'right' | 'left'};
const WH = '#FFFFFF';
export const MARKERS: Marker[] = [
  {from: tw('Одессу') - 0.2, to: tw('Как Одесса') + 0.6, at: CITY.odessa, label: 'ОДЕССА', color: WH, side: 'right'},
  {from: tw('незаметно') - 0.3, to: T_RW, at: CITY.sevastopol, label: 'СЕВАСТОПОЛЬ', color: WH, side: 'left'},
  {from: tw('тринадцатого'), to: tw('Румыны захватывают') + 0.3, at: CITY.odessa, label: 'ОДЕССА', color: AMB, side: 'right'},
  {from: tw('Беляевку') - 0.2, to: tw('Танков') + 0.3, at: CITY.belyaevka, label: 'БЕЛЯЕВКА', color: RED, side: 'right'},
  {from: tw('Связь') + 0.4, to: tw('К сентябрю') + 0.3, at: CITY.odessa, label: 'ОДЕССА', color: AMB, side: 'left'},
  {from: tw('Связь') + 0.4, to: tw('К сентябрю') + 0.3, at: CITY.sevastopol, label: 'СЕВАСТОПОЛЬ', color: WH, side: 'left'},
  {from: tw('по порту') - 0.2, to: tw('Тогда') + 0.4, at: CITY.port, label: 'ПОРТ', color: WH, side: 'left'},
  {from: tw('Григорьевки') - 0.2, to: tw('Но в конце') + 0.3, at: CITY.grigorievka, label: 'ГРИГОРЬЕВКА', color: AMB, side: 'right'},
  {from: tw('к Крыму') - 0.2, to: tw('Эвакуация') + 0.3, at: CITY.perekop, label: 'ПЕРЕКОП', color: RED, side: 'right'},
  {from: tw('Ставка'), to: tw('Эвакуация') + 0.3, at: CITY.odessa, label: 'ОДЕССА', color: AMB, side: 'left'},
  {from: tw('Севастополю') - 0.2, to: tw('Эвакуация') + 0.3, at: CITY.sevastopol, label: 'СЕВАСТОПОЛЬ', color: WH, side: 'left'},
  {from: tw('Последние') + 0.4, to: tw('Румыны понимают') + 0.3, at: CITY.sevastopol, label: 'СЕВАСТОПОЛЬ', color: WH, side: 'left'},
  {from: tw('Румыны понимают') + 0.3, to: tw('Всего') + 0.3, at: CITY.odessa, label: 'ОДЕССА', color: RED, side: 'right'},
  {from: tw('Всего') + 0.4, to: tw('А в катакомбах') + 0.3, at: CITY.sevastopol, label: 'СЕВАСТОПОЛЬ', color: WH, side: 'left'},
  {from: FIN3_T, to: LAST_E + 6, at: CITY.odessa, label: 'ОДЕССА', color: AMB, side: 'left'},
];
export type Plate = {pos?: string; fit?: 'contain'; from: number; to: number; img: string; cap: string; rot: number; shift?: number};
const PLATES_RAW: Plate[] = [
  {from: tw('штурмовала'), to: tw('А потом') - 0.15, img: 'stairs', cap: 'ОДЕССА · ПОТЁМКИНСКАЯ ЛЕСТНИЦА', rot: -1.3},
  {from: tw('У защитников'), to: tw('Румыны захватывают') - 0.15, img: 'barricade', cap: 'БАРРИКАДЫ НА УЛИЦАХ ОДЕССЫ · 1941', rot: 1.2},
  {from: tw('Это бронетрактор'), to: tw('Связь') - 0.15, img: 'ni1', cap: 'БРОНЕТРАКТОР НИ-1', rot: -1.2},
  {from: tw('Корабли'), to: tw('К сентябрю') - 0.15, img: 'port', cap: 'ОДЕССКИЙ ПОРТ', rot: 1.3},
  {from: tw('и порт'), to: tw('Но в конце') - 0.15, img: 'sailors', cap: 'МОРЯКИ ПОД ОДЕССОЙ · 1941', rot: -1.2},
  {from: tw('Потери'), to: tw('А в катакомбах') - 0.15, img: 'memorial', cap: 'ПАМЯТНИК ЗАЩИТНИКАМ ОДЕССЫ', rot: 1.2},
  {from: tw('А в катакомбах'), to: FIN_T - 0.15, img: 'partisans', cap: 'ОДЕССКИЕ ПАРТИЗАНЫ У КАТАКОМБ', rot: -1.3},
];
// плашки не накладываются друг на друга: предыдущая уходит за 0,15 с до следующей
export const PLATES: Plate[] = PLATES_RAW.map((p, i, a) => (i < a.length - 1 ? {...p, to: Math.min(p.to, a[i + 1].from - 0.15)} : p));

// выноски, которые по времени и месту пересекаются с фото-плашкой (y 440–980), уезжают под плашку
const CALL_H = (c: Call) => (c.k === 'counter' ? 260 : c.k === 'stamp' ? 180 : 170);
export const CALLS: Call[] = CALLS_RAW.map(c => {
  const y0 = (c as any).y ?? (c.k === 'card' ? 560 : c.k === 'stamp' ? 640 : 560);
  const hit = PLATES.some(p => Math.min(p.to, c.to) - Math.max(p.from, c.from) > 0.05 && y0 < 980 && y0 + CALL_H(c) > 440);
  return hit ? ({...c, y: c.k === 'counter' ? 1010 : 1040} as Call) : c;
});

// пока на экране фото-плашка, камера сдвигается: действие карты уходит в свободную полосу под субтитрами (px, плавная огибающая).
// Плашки ближе 5.5 с друг к другу сливаются в один интервал — карта не «качается» вверх-вниз между ними.
const SHIFT_IV: {from: number; to: number; k: number}[] = (() => {
  const iv: {from: number; to: number; k: number}[] = [];
  [...PLATES].sort((a, b) => a.from - b.from).forEach(p => {
    const k = p.shift ?? 700, last = iv[iv.length - 1];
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
