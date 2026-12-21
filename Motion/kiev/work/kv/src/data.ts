import {C} from './theme';
import words from './audio-words.json';
import {project, CITY, MAP_W, LL, TIP_B, TIP_C, AR_TO_MOSCOW, AR_GUD, AR_GUD2, AR_KLEIST, AR_BREAK, AR_MOSCOW_FIN} from './geo';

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
const OV: LL = [31.9, 50.45];       // весь котёл
const KIEV: LL = [30.45, 50.45];
const NORTH: LL = [32.6, 52.0];
const KREM: LL = [33.3, 49.4];
const GAP: LL = [33.35, 49.95];
const LOKH: LL = [33.3, 50.37];
const BREAK: LL = [32.7, 50.35];
const SHUM: LL = [33.05, 50.3];
const FAR: LL = [33.7, 51.2];

const CAM_RAW: Cam[] = [
  {t: 0, at: OV, z: 2.6}, {t: tw('Как') - 0.2, at: OV, z: 2.3}, {t: tw('Лето') - 0.2, at: OV, z: 2.2},
  {t: tw('Лето') + 1.4, at: KIEV, z: 4.5}, {t: tw('Город превращен') - 0.2, at: KIEV, z: 5.5},
  {t: tw('Город превращен') + 1.2, at: KIEV, z: 8}, {t: tw('Бои') - 0.2, at: KIEV, z: 8.5}, {t: tw('Ирпень') + 0.3, at: [30.3, 50.5], z: 10},
  {t: tw('В конце') + 1.2, at: [31.3, 50.5], z: 3.6}, {t: tw('любой ценой') + 0.4, at: [31.3, 50.5], z: 3.4},
  {t: tw('А немцы') + 1.2, at: OV, z: 2.05}, {t: tw('Танковая группа') - 0.2, at: NORTH, z: 2.4},
  {t: tw('поворачивает') + 0.4, at: [33.0, 51.6], z: 2.6}, {t: tw('Навстречу') - 0.2, at: [33.2, 51.2], z: 2.6},
  {t: tw('Навстречу') + 1.2, at: KREM, z: 4.0}, {t: tw('Командование') - 0.2, at: KREM, z: 4.2},
  {t: tw('Командование') + 1.2, at: OV, z: 2.2}, {t: tw('Двенадцатого') - 0.2, at: OV, z: 2.3},
  {t: tw('Двенадцатого') + 1.2, at: GAP, z: 2.9}, {t: tw('Четырнадцатого') - 0.2, at: GAP, z: 3.0},
  {t: tw('встречаются') + 0.3, at: LOKH, z: 6.0}, {t: tw('Кольцо замкнулось') - 0.1, at: LOKH, z: 5.5},
  {t: tw('Внутри', 1) + 0.2, at: OV, z: 2.3}, {t: tw('Разрешение') - 0.2, at: OV, z: 2.4},
  {t: tw('Девятнадцатого') + 0.3, at: KIEV, z: 4.5}, {t: tw('Колонны') - 0.2, at: KIEV, z: 4.6},
  {t: tw('Колонны') + 1.2, at: BREAK, z: 3.6}, {t: tw('Двадцатого') - 0.2, at: BREAK, z: 3.8},
  {t: tw('Двадцатого') + 1.2, at: SHUM, z: 8}, {t: tw('Вырваться') - 0.2, at: SHUM, z: 7.5},
  {t: tw('Вырваться') + 1.0, at: OV, z: 2.4}, {t: tw('Но поворот') - 0.2, at: OV, z: 2.3},
  {t: tw('Но поворот') + 1.4, at: FAR, z: 2.05}, {t: LAST_E + 6, at: FAR, z: 2.0},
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

// ── календарь: время ролика → дата (ДЕНЬ войны: 1 = 22 июня 1941) ──
const D = (m: number, d: number, y = 1941) => Date.UTC(y, m - 1, d) / 86400000;
const START = D(6, 22);
export const T_RW = tw('Лето');
const ANCH: [number, number][] = [
  [0, D(9, 14)], [T_RW - 0.3, D(9, 14)], [T_RW + 0.3, D(7, 7)], [tw('Город превращен'), D(7, 11)], [tw('Бои'), D(7, 20)], [tw('В конце'), D(7, 29)],
  [tw('любой ценой'), D(7, 30)], [tw('А немцы'), D(8, 21)], [tw('поворачивает'), D(8, 25)], [tw('Навстречу'), D(9, 8)], [tw('Командование'), D(9, 10)],
  [tw('Двенадцатого') - 0.2, D(9, 11)], [tw('Двенадцатого') + 0.3, D(9, 12)], [tw('Начальник'), D(9, 13)], [tw('Четырнадцатого') + 0.3, D(9, 14)],
  [tw('Разрешение'), D(9, 16)], [tw('семнадцатого'), D(9, 17)], [tw('Девятнадцатого'), D(9, 19)], [tw('Двадцатого'), D(9, 20)], [tw('Вырваться'), D(9, 22)],
  [tw('За всю'), D(9, 26)], [tw('Наступление'), D(9, 26)], [tw('в конце сентября') + 0.5, D(9, 30)], [999, D(9, 30)],
];
const MONTHS = ['ЯНВАРЯ', 'ФЕВРАЛЯ', 'МАРТА', 'АПРЕЛЯ', 'МАЯ', 'ИЮНЯ', 'ИЮЛЯ', 'АВГУСТА', 'СЕНТЯБРЯ', 'ОКТЯБРЯ', 'НОЯБРЯ', 'ДЕКАБРЯ'];
export function dateAt(t: number) {
  let v = ANCH[ANCH.length - 1][1];
  for (let i = 0; i < ANCH.length - 1; i++) {
    const [t0, d0] = ANCH[i], [t1, d1] = ANCH[i + 1];
    if (t >= t0 && t < t1) { v = d0 + (d1 - d0) * (t - t0) / (t1 - t0); break; }
  }
  const day = Math.floor(v + 1e-6), dt = new Date(day * 86400000);
  return {text: `${dt.getUTCDate()} ${MONTHS[dt.getUTCMonth()]}`, year: String(dt.getUTCFullYear()), tag: `ДЕНЬ ${day - START + 1}`, day, d0: D(7, 7)};
}

const ph = (t: number, f: number) => ({t, f});
// фазы немецкой территории (см. geo.ts): плавные переходы между точками
export const FRONT_TL: {t: number; f: number}[] = [
  ph(0, 2), ph(T_RW - 0.3, 2), ph(T_RW + 0.7, 0), ph(tw('поворачивает'), 0), ph(tw('фронту') + 0.3, 1), ph(tw('Четырнадцатого'), 1),
  ph(tw('встречаются') + 0.4, 2), ph(tw('Девятнадцатого'), 2), ph(tw('Киев', 3, 'e') + 0.6, 3), ph(tw('Вырваться'), 3), ph(tw('немногим', 0, 'e'), 4), ph(9999, 4),
];
// Клейст: плацдарм у Кременчуга появляется раньше (на слове «Кременчуга»)
export const FRONT_C_TL: {t: number; f: number}[] = [
  ph(0, 2), ph(T_RW - 0.3, 2), ph(T_RW + 0.7, 0), ph(tw('Кременчуга'), 0), ph(tw('Клейста') + 0.4, 1), ph(tw('Клейст бьет'), 1),
  ph(tw('встречаются') + 0.4, 2), ph(tw('Девятнадцатого'), 2), ph(tw('Киев', 3, 'e') + 0.6, 3), ph(tw('Вырваться'), 3), ph(tw('немногим', 0, 'e'), 4), ph(9999, 4),
];
export const T_RING = tw('Кольцо замкнулось');
export const POCKET_TL = [ph(0, 1), ph(tw('Как') - 0.2, 1), ph(T_RW, 0), ph(T_RING - 0.2, 0), ph(T_RING + 0.4, 1), ph(tw('Девятнадцатого'), 1), ph(tw('немногим', 0, 'e'), 0), ph(9999, 0)];
export const ARMY_TL = [ph(0, 1), ph(tw('Как') - 0.3, 1), ph(tw('Как') + 0.3, 0), ph(tw('Внутри', 1) - 0.2, 0), ph(tw('Внутри', 1) + 0.4, 1), ph(tw('Девятнадцатого'), 1), ph(tw('Девятнадцатого') + 1, 0), ph(9999, 0)];
export const UR_TL = [ph(0, 0), ph(tw('подступах') - 0.2, 0), ph(tw('подступах') + 0.4, 1), ph(tw('В конце') + 0.6, 1), ph(tw('В конце') + 1.4, 0), ph(9999, 0)];
// рвы: доля прорытой линии
export const DITCH_TL = [ph(0, 0), ph(tw('роют') - 0.2, 0), ph(tw('окопы', 0, 'e') + 0.3, 1), ph(tw('В конце') + 0.6, 1), ph(tw('В конце') + 1.4, 0), ph(9999, 0)];
// острия клешней: позиция по фазам (как FRONT_TL / FRONT_C_TL)
const tlAt = (tl: {t: number; f: number}[], t: number) => {
  let i = 0; while (i < tl.length - 1 && tl[i + 1].t <= t) i++;
  const a = tl[i], b = tl[Math.min(i + 1, tl.length - 1)];
  const u0 = b.t === a.t ? 0 : Math.min(1, Math.max(0, (t - a.t) / (b.t - a.t)));
  return {a: a.f, b: b.f, u: u0 * u0 * (3 - 2 * u0)};
};
const tipAt = (tips: LL[], tl: {t: number; f: number}[], t: number): LL => { const q = tlAt(tl, t), A = tips[q.a], B = tips[q.b]; return [A[0] + (B[0] - A[0]) * q.u, A[1] + (B[1] - A[1]) * q.u]; };
export const tipB = (t: number) => tipAt(TIP_B, FRONT_TL, t);
export const tipC = (t: number) => tipAt(TIP_C, FRONT_C_TL, t);
const kmBetween = (a: LL, b: LL) => { const R = 6371, r = Math.PI / 180; const dl = (b[1] - a[1]) * r, dg = (b[0] - a[0]) * r * Math.cos((a[1] + b[1]) / 2 * r); return R * Math.hypot(dl, dg); };
export const gapAt = (t: number) => { const k = kmBetween(tipB(t), tipC(t)); return k < 8 ? 0 : k; };
// разрывов в секунду
export const FIRE_TL: {t: number; f: number}[] = [
  ph(0, 4), ph(T_RW - 0.3, 4), ph(T_RW + 0.4, 0), ph(tw('Бои') - 0.3, 0), ph(tw('Бои'), 8), ph(tw('Ирпень', 0, 'e') + 0.6, 8), ph(tw('В конце'), 0),
  ph(tw('поворачивает'), 0), ph(tw('поворачивает') + 0.3, 5), ph(tw('фронту', 0, 'e'), 4), ph(tw('Навстречу'), 0),
  ph(tw('Двенадцатого') + 0.6, 0), ph(tw('Клейст бьет'), 8), ph(tw('встречаются'), 10), ph(T_RING + 1, 0),
  ph(tw('Колонны') - 0.2, 0), ph(tw('Колонны'), 10), ph(tw('воздуха', 0, 'e') + 0.5, 12), ph(tw('Кирпонос'), 8), ph(tw('Вырваться'), 4), ph(tw('немногим', 0, 'e'), 0), ph(9999, 0),
];
export const PLANES_TL = [ph(0, 0), ph(tw('под ударами') - 0.6, 0), ph(tw('под ударами'), 1), ph(tw('Двадцатого') + 1.0, 1), ph(tw('Двадцатого') + 2.0, 0), ph(9999, 0)];
export const FIN_T = tw('Этого времени');
export const FIN2_T = tw('им потом');
export const FIN3_T = tw('у ее стен');

// подписи на карте (постоянного размера)
export const LABELS: {t: string; at: LL; z: [number, number]; sz?: number}[] = [
  {t: 'ДНЕПР', at: [31.35, 50.05], z: [0, 99], sz: 22}, {t: 'ДЕСНА', at: [31.9, 51.6], z: [0, 99], sz: 18},
  {t: 'р. ИРПЕНЬ', at: [30.12, 50.72], z: [6, 99], sz: 18}, {t: 'НА МОСКВУ', at: [34.8, 53.6], z: [0, 99], sz: 20},
];
export type Ruler = {from: number; to: number; a: LL; b: LL; label?: string; dyn?: boolean};
export const RULERS: Ruler[] = [{from: tw('Между клешнями') - 0.1, to: tw('встречаются') + 0.6, a: [0, 0], b: [0, 0], dyn: true}];

export type Call =
  | {k: 'counter'; from: number; to: number; n: number; text: string; y?: number; plus?: boolean; pre?: string; suf?: string}
  | {k: 'stamp'; from: number; to: number; text: string; y?: number; rot?: number; color?: string; size?: number}
  | {k: 'card'; from: number; to: number; who?: string; name: string; text: string; y?: number; portrait?: string}
  | {k: 'title'; from: number; to: number; a: string; b: string; y?: number}
  | {k: 'clock'; from: number; to: number; run?: number; m0: number; m1: number; label: string; y?: number}
  | {k: 'live'; from: number; to: number; text: string; y?: number}
  | {k: 'dots'; from: number; to: number; n: number; head: string; note: string; y?: number}
  | {k: 'tele'; from: number; to: number; head: string; text: string; sign: string; y?: number};
const RED = '#FF5A4D';
const W_ = '#FFFFFF';
const GR = '#C9CED8';
const CALLS_RAW: Call[] = [
  // ── хук ──
  {k: 'stamp', from: tw('Две') - 0.1, to: tw('четыре') - 0.1, text: 'ДВЕ ТАНКОВЫЕ КЛЕШНИ', y: 600, rot: -3, color: GR, size: 60},
  {k: 'counter', from: tw('четыре') - 0.1, to: tw('и больше') - 0.1, n: 4, text: 'АРМИИ В КОЛЬЦЕ', y: 560},
  {k: 'counter', from: tw('и больше') - 0.05, to: tw('Как') - 0.1, n: 500000, plus: false, pre: '> ', text: 'ПОТЕРЯННЫХ БОЙЦОВ', y: 560},
  {k: 'stamp', from: tw('Как') - 0.05, to: T_RW - 0.2, text: 'КРУПНЕЙШЕЕ ОКРУЖЕНИЕ', y: 600, rot: 3, color: C.accent, size: 64},
  // ── оборона Киева ──
  {k: 'stamp', from: tw('держит Киев') - 0.1, to: tw('Город превращен') - 0.1, text: 'БОЛЬШЕ 2 МЕСЯЦЕВ ОБОРОНЫ', y: 600, rot: -3, color: W_, size: 54},
  {k: 'stamp', from: tw('укрепленный') - 0.1, to: tw('десятки') - 0.1, text: 'КИЕВСКИЙ УКРЕПРАЙОН', y: 600, rot: 3, color: C.accent, size: 60},
  {k: 'stamp', from: tw('десятки') - 0.1, to: tw('Бои') - 0.1, text: 'ДЕСЯТКИ ТЫСЯЧ КИЕВЛЯН РОЮТ РВЫ', y: 600, rot: -3, color: W_, size: 44},
  // ── Жуков и Сталин ──
  {k: 'card', from: tw('Жуков') - 0.1, to: tw('Сталин') - 0.1, who: 'Ж', name: 'ГЕОРГИЙ ЖУКОВ · НАЧАЛЬНИК ГЕНШТАБА', text: 'Предлагает оставить Киев и отойти за Днепр', portrait: 'zhukov'},
  {k: 'card', from: tw('Сталин') - 0.1, to: tw('Киев приказано') - 0.1, who: 'С', name: 'ИОСИФ СТАЛИН', text: 'Отказ. Жуков снят с поста начальника Генштаба', portrait: 'stalin'},
  {k: 'stamp', from: tw('Киев приказано') - 0.1, to: tw('А немцы') - 0.1, text: 'ДЕРЖАТЬ ЛЮБОЙ ЦЕНОЙ', y: 600, rot: 3, color: RED},
  // ── поворот на юг ──
  {k: 'title', from: tw('А немцы') - 0.05, to: tw('сначала') + 1.0, a: 'АВГУСТ 1941', b: 'НОВЫЙ ПЛАН'},
  {k: 'stamp', from: tw('хлеб') - 0.1, to: tw('Танковая группа') - 0.1, text: 'ХЛЕБ · УГОЛЬ · ЗАВОДЫ', y: 600, rot: -3, color: C.accent, size: 60},
  {k: 'card', from: tw('Танковая группа') - 0.1, to: tw('поворачивает') + 0.15, who: 'Г', name: 'ГЕЙНЦ ГУДЕРИАН · 2-Я ТАНКОВАЯ ГРУППА', text: 'Поворачивает с московского направления на юг', portrait: 'guderian'},
  {k: 'card', from: tw('Навстречу') - 0.1, to: tw('Командование') - 0.1, who: 'К', name: 'ЭВАЛЬД ФОН КЛЕЙСТ · 1-Я ТАНКОВАЯ ГРУППА', text: 'Готовит удар с плацдарма у Кременчуга', portrait: 'kleist'},
  {k: 'stamp', from: tw('просит') - 0.1, to: tw('Маршал') - 0.1, text: 'ПРОСЬБА ОТОЙТИ', y: 600, rot: -3, color: W_},
  {k: 'card', from: tw('Маршал') - 0.1, to: tw('Двенадцатого') - 0.1, who: 'Б', name: 'СЕМЁН БУДЁННЫЙ · ГЛАВКОМ НАПРАВЛЕНИЯ', text: 'Поддержал отход — снят 13 сентября', portrait: 'budyonny'},
  // ── клешни ──
  {k: 'title', from: tw('Двенадцатого') - 0.05, to: tw('Между клешнями') - 0.1, a: '12 СЕНТЯБРЯ', b: 'УДАР КЛЕЙСТА'},
  {k: 'live', from: tw('Между клешнями') - 0.1, to: tw('Начальник') - 0.1, text: 'МЕЖДУ КЛЕШНЯМИ'},
  {k: 'tele', from: tw('Начальник') - 0.1, to: tw('Ему отвечают') - 0.1, head: 'ТЕЛЕГРАММА В МОСКВУ', text: '«НАЧАЛО ПОНЯТНОЙ ВАМ КАТАСТРОФЫ — ДЕЛО ПАРЫ ДНЕЙ»', sign: 'НАЧ. ШТАБА ФРОНТА ТУПИКОВ'},
  {k: 'stamp', from: tw('Ему отвечают') - 0.1, to: tw('Четырнадцатого') - 0.1, text: 'ОТВЕТ: НЕ ПАНИКОВАТЬ', y: 600, rot: -3, color: RED},
  {k: 'live', from: tw('Четырнадцатого') - 0.1, to: T_RING - 0.1, text: 'МЕЖДУ КЛЕШНЯМИ'},
  {k: 'stamp', from: T_RING - 0.1, to: tw('Внутри', 1) - 0.1, text: 'КОЛЬЦО ЗАМКНУЛОСЬ', y: 600, rot: 3, color: RED, size: 76},
  {k: 'counter', from: tw('Внутри', 1) - 0.1, to: tw('сотни') - 0.1, n: 4, text: 'АРМИИ ВНУТРИ', y: 560},
  {k: 'stamp', from: tw('сотни') - 0.1, to: tw('Разрешение') - 0.1, text: 'БЕЗ ГОРЮЧЕГО И СНАРЯДОВ', y: 600, rot: -3, color: W_, size: 54},
  // ── конец котла ──
  {k: 'stamp', from: tw('Разрешение') - 0.1, to: tw('Девятнадцатого') - 0.1, text: 'ОТХОД — 17 СЕНТЯБРЯ', y: 600, rot: 3, color: C.accent},
  {k: 'title', from: tw('Девятнадцатого') - 0.05, to: tw('Колонны') - 0.1, a: '19 СЕНТЯБРЯ', b: 'КИЕВ ОСТАВЛЕН'},
  {k: 'card', from: tw('командующий') - 0.1, to: tw('Вырваться') - 0.1, who: 'К', name: 'МИХАИЛ КИРПОНОС · КОМАНДУЮЩИЙ ФРОНТОМ', text: 'Погиб 20 сентября у рощи Шумейково', portrait: 'kirponos'},
  {k: 'stamp', from: tw('Вырваться') - 0.1, to: tw('За всю') - 0.1, text: 'ВЫРВАЛИСЬ НЕМНОГИЕ', y: 600, rot: -3, color: W_},
  {k: 'dots', from: tw('За всю') - 0.1, to: tw('Но поворот') - 0.1, n: 60, head: 'БОЛЬШЕ 600 000', note: 'БЕЗВОЗВРАТНЫЕ ПОТЕРИ · 1 ТОЧКА = 10 000'},
  {k: 'stamp', from: tw('Но поворот') - 0.1, to: tw('Наступление') - 0.1, text: 'ПОЧТИ МЕСЯЦ ЗАДЕРЖКИ', y: 600, rot: -3, color: C.accent, size: 58},
  {k: 'title', from: tw('Наступление') - 0.05, to: FIN_T - 0.1, a: '30 СЕНТЯБРЯ', b: 'НАСТУПЛЕНИЕ НА МОСКВУ'},
];

// ── стрелки ──
export type Path = {fire?: boolean; from: number; to: number; pts: LL[]; color: string; dur: number; arrow?: boolean; w?: number; dash?: string};
const GRY = '#B8BFCC';
const END = LAST_E + 6;
export const PATHS: Path[] = [
  {from: tw('шедшая') - 0.2, to: tw('поворачивает') + 0.2, pts: AR_TO_MOSCOW, color: GRY, dur: 1.0, arrow: true, w: 12, dash: '22 14'},
  {from: tw('поворачивает') - 0.1, to: tw('Командование'), pts: AR_GUD, color: GRY, dur: 1.8, arrow: true, w: 14},
  {from: tw('Клейста') - 0.2, to: tw('Командование'), pts: AR_KLEIST.slice(0, 2), color: GRY, dur: 0.8, arrow: true, w: 14},
  {from: tw('Клейст бьет') - 0.1, to: T_RING + 1.5, pts: AR_KLEIST, color: GRY, dur: 2.0, arrow: true, w: 14},
  {from: tw('Между клешнями') - 0.1, to: T_RING + 1.5, pts: AR_GUD2, color: GRY, dur: 1.6, arrow: true, w: 14},
  ...AR_BREAK.map((pts, i) => ({from: tw('прорваться') - 0.1 + i * 0.25, to: tw('Двадцатого') + 0.5, pts, color: RED, dur: 1.6, arrow: true, w: 10})),
  {from: tw('Наступление') - 0.1, to: END, pts: AR_MOSCOW_FIN, color: GRY, dur: 1.6, arrow: true, w: 16},
];
export const RINGS: {from: number; to: number; at: LL; km: number; color: string}[] = [];
export const POLYS: {from: number; to: number; pts: LL[]; color: string}[] = [];
export type Marker = {from: number; to: number; at: [number, number]; label: string; color?: string; side?: 'right' | 'left'};
const WH = '#FFFFFF', AMB = '#FFC531';
export const MARKERS: Marker[] = [
  {from: 0.2, to: tw('Девятнадцатого') + 0.5, at: CITY.kiev, label: 'КИЕВ', color: WH, side: 'left'},
  {from: tw('Девятнадцатого') + 0.5, to: END, at: CITY.kiev, label: 'КИЕВ', color: RED, side: 'left'},
  {from: tw('Кременчуга') - 0.1, to: tw('Командование') + 1, at: CITY.kremen, label: 'КРЕМЕНЧУГ', color: WH, side: 'right'},
  {from: tw('поворачивает') + 0.6, to: tw('Командование'), at: CITY.konotop, label: 'КОНОТОП', color: WH, side: 'right'},
  {from: tw('Двенадцатого'), to: tw('Четырнадцатого'), at: CITY.romny, label: 'РОМНЫ', color: WH, side: 'right'},
  {from: tw('Двенадцатого') + 0.4, to: T_RING + 0.6, at: CITY.lubny, label: 'ЛУБНЫ', color: WH, side: 'left'},
  {from: tw('Четырнадцатого') - 0.1, to: tw('Разрешение'), at: CITY.lokh, label: 'ЛОХВИЦА', color: AMB, side: 'right'},
  {from: tw('роще') - 0.1, to: tw('За всю'), at: CITY.shum, label: 'РОЩА ШУМЕЙКОВО', color: AMB, side: 'right'},
];
export type Plate = {pos?: string; fit?: 'contain'; from: number; to: number; img: string; cap: string; rot: number; shift?: number};
const PLATES_RAW: Plate[] = [
  {from: tw('десятки') - 0.1, to: tw('Бои') - 0.15, img: 'ditch', cap: 'КИЕВЛЯНЕ РОЮТ РВЫ · ЛЕТО 1941', rot: -1.2},
  {from: tw('поворачивает') + 0.2, to: tw('Навстречу') - 0.15, img: 'tanks', cap: 'НЕМЕЦКИЕ ТАНКИ · УКРАИНА, 1941', rot: 1.2},
  {from: tw('Колонны') - 0.05, to: tw('воздуха', 0, 'e') + 0.2, img: 'columns', cap: 'ОТХОД ИЗ КОЛЬЦА · СЕНТЯБРЬ 1941', rot: -1.2},
  {from: tw('Вырваться') - 0.05, to: tw('За всю') - 0.15, img: 'wreck', cap: 'ПОСЛЕ БОЁВ В КОТЛЕ', rot: 1.2},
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
