import {C} from './theme';
import words from './audio-words.json';
import {
  project, CITY, MAP_W, LL,
  AR_PEREKOP, AR_SIVASH, AR_KERCH, AR_YALTA, RT_EAST, RT_NORTH, EVAC, AR_MEK1, AR_MEK2, RT_RES, AR_SAP1, AR_SAP2, AR_SAP3, FIRE_SAP,
  AR_CITY1, AR_CITY2, RT_KHER, SHIPS, FIRE_SEA,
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
const SEVH: LL = [33.56, 44.60];    // хук: Севастополь
const CR: LL = [34.5, 45.35];       // весь Крым
const NORTH: LL = [34.05, 45.85];   // Перекоп и Сиваш
const KER: LL = [35.9, 45.25];      // Керчь
const CR2: LL = [34.3, 45.0];       // отход к Севастополю
const BS: LL = [32.2, 43.5];        // Чёрное море: Румыния и Турция
const FORT: LL = [33.75, 44.75];     // Севастополь-крепость на фоне Крыма
const EVW: LL = [31.0, 44.35];      // эвакуация морем — в Румынию
const SAP0: LL = [33.60, 44.585];   // Сапун-гора над городом
const MEK: LL = [33.625, 44.635];   // Мекензиевы горы
const SAP: LL = [33.625, 44.556];   // штурм Сапун-горы
const CITY_V: LL = [33.55, 44.60];  // освобождение города
const KHER: LL = [33.43, 44.575];   // Херсонес
const SEA: LL = [33.36, 44.56];     // корабли у Херсонеса
const FINV: LL = [34.4, 45.1];      // финал: весь Крым

const CAM_RAW: Cam[] = [
  {t: 0, at: SEVH, z: 21}, {t: tw('Как городкрепость'), at: SEVH, z: 26},
  {t: tw('Апрель') + 0.9, at: CR, z: 3.0}, {t: tw('Семнадцатая') + 2.2, at: CR, z: 3.15},
  {t: tw('Восьмого апреля') + 0.8, at: NORTH, z: 5.0}, {t: tw('Сиваш') + 0.4, at: NORTH, z: 5.3},
  {t: tw('Через три дня') + 0.8, at: KER, z: 4.6}, {t: tw('Керчь') + 0.4, at: KER, z: 4.8},
  {t: tw('Немецкие и румынские') + 0.9, at: CR2, z: 3.3}, {t: tw('Севастополю', 0, 'e'), at: CR2, z: 3.45},
  {t: tw('Но Гитлер') + 0.8, at: BS, z: 1.15}, {t: tw('Турция', 0, 'e') + 0.3, at: BS, z: 1.22},
  {t: tw('Севастополь объявлен') + 0.6, at: FORT, z: 6.0}, {t: tw('Командующий') + 0.6, at: FORT, z: 6.4},
  {t: tw('увести') + 0.5, at: EVW, z: 1.7}, {t: tw('лишается', 0, 'e') + 0.6, at: EVW, z: 1.78},
  {t: tw('Немцы надеются') + 1.2, at: SAP0, z: 22}, {t: tw('Пятого мая') - 0.3, at: SAP0, z: 24},
  {t: tw('Пятого мая') + 0.9, at: MEK, z: 23}, {t: tw('резервы', 0, 'e'), at: MEK, z: 25},
  {t: tw('Но главный') + 0.8, at: SAP, z: 30}, {t: tw('вверх', 0, 'e') + 0.5, at: SAP, z: 33},
  {t: tw('Девятого мая') + 0.8, at: CITY_V, z: 24}, {t: tw('Разрешение') + 0.4, at: CITY_V, z: 25},
  {t: tw('Последние') + 0.6, at: KHER, z: 25}, {t: tw('Корабли') + 0.6, at: SEA, z: 19}, {t: tw('солдатами', 0, 'e'), at: SEA, z: 20},
  {t: tw('Двенадцатого') + 0.6, at: KHER, z: 25},
  {t: tw('Немцы и румыны') + 1.0, at: FINV, z: 3.2}, {t: LAST_E + 6, at: FINV, z: 3.35},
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

// ── календарь: время ролика → дата (ДЕНЬ 1 = 8 апреля 1944; в хуке — оборона 1941–42 и пять дней штурма) ──
const D = (m: number, d: number, y = 1944) => Date.UTC(y, m - 1, d) / 86400000;
const START = D(4, 8);
export const T_RW = tw('Апрель');
const ANCH: [number, number][] = [
  [0, D(10, 30, 1941)], [tw('Столько') + 0.2, D(10, 30, 1941)], [tw('году') + 0.3, D(7, 4, 1942)], [tw('В сорок четвертом') - 0.1, D(7, 4, 1942)],
  [tw('В сорок четвертом') + 0.2, D(5, 5)], [tw('штурма', 0, 'e') + 0.2, D(5, 9)], [T_RW - 0.4, D(5, 9)],
  [T_RW + 0.3, D(4, 7)], [tw('Восьмого апреля'), D(4, 7)], [tw('Восьмого апреля') + 0.3, D(4, 8)],
  [tw('Через три дня'), D(4, 9)], [tw('Керчь') + 0.2, D(4, 11)], [tw('Немецкие и румынские') + 0.3, D(4, 12)],
  [tw('Севастополю', 0, 'e'), D(4, 16)], [tw('Но Гитлер'), D(4, 16)], [tw('лишается'), D(5, 1)], [tw('Немцы надеются'), D(5, 3)],
  [tw('Пятого мая'), D(5, 4)], [tw('Пятого мая') + 0.3, D(5, 5)], [tw('седьмое мая') - 0.2, D(5, 6)], [tw('седьмое мая') + 0.1, D(5, 7)],
  [tw('К вечеру'), D(5, 7)], [tw('Девятого мая') - 0.2, D(5, 8)], [tw('Девятого мая') + 0.1, D(5, 9)],
  [tw('Двенадцатого') - 0.2, D(5, 11)], [tw('Двенадцатого') + 0.1, D(5, 12)], [999, D(5, 12)],
];
const MONTHS = ['ЯНВАРЯ', 'ФЕВРАЛЯ', 'МАРТА', 'АПРЕЛЯ', 'МАЯ', 'ИЮНЯ', 'ИЮЛЯ', 'АВГУСТА', 'СЕНТЯБРЯ', 'ОКТЯБРЯ', 'НОЯБРЯ', 'ДЕКАБРЯ'];
export function dateAt(t: number) {
  let v = ANCH[ANCH.length - 1][1];
  for (let i = 0; i < ANCH.length - 1; i++) {
    const [t0, d0] = ANCH[i], [t1, d1] = ANCH[i + 1];
    if (t >= t0 && t < t1) { v = d0 + (d1 - d0) * (t - t0) / (t1 - t0); break; }
    if (t < ANCH[0][0]) v = ANCH[0][1];
  }
  const day = Math.floor(v + 1e-6), dt = new Date(day * 86400000);
  const y = dt.getUTCFullYear();
  // хук: 1941–42 — «ОБОРОНА»; флешфорвард 5–9 мая 1944 — «ШТУРМ · ДЕНЬ 1–5»; дальше — день операции
  const tag = y < 1943 ? 'ОБОРОНА' : t < T_RW - 0.4 ? `ШТУРМ · ДЕНЬ ${day - D(5, 5) + 1}` : (day < START ? 'НАКАНУНЕ' : `ДЕНЬ ${day - START + 1}`);
  return {text: `${dt.getUTCDate()} ${MONTHS[dt.getUTCMonth()]}`, year: String(y), tag};
}

// ── территория у немцев: фазы 0..5 (7 апр · 13 апр · 16 апр–6 мая · 8 мая · 9–12 мая · 12 мая) ──
const ph = (t: number, f: number) => ({t, f});
export const FRONT_TL: {t: number; f: number}[] = [
  ph(0, 0), ph(tw('Восьмого апреля') + 1.6, 0), ph(tw('Немецкие и румынские'), 0.45), ph(tw('откатываются', 0, 'e') + 0.6, 1),
  ph(tw('Севастополю', 0, 'e') + 0.6, 2), ph(tw('К вечеру') + 0.1, 2), ph(tw('взята', 0, 'e') + 0.3, 3),
  ph(tw('Девятого мая') + 0.2, 3), ph(tw('освобожден', 0, 'e') + 0.3, 4), ph(tw('Двенадцатого') + 0.2, 4), ph(tw('сдаются', 0, 'e'), 5), ph(9999, 5),
];
export const FIN_ANS = ['СИЛА УДАРА', 'ПРИКАЗ ГИТЛЕРА'];
// финал (классический): вопрос диктора → заголовок; кнопки — вместе с вариантами ответа в голосе
export const FIN_T = tw('Так почему');
export const BTN1_T = tw('Сила удара') - 0.1;
export const BTN2_T = tw('или приказ') - 0.1;

// подписи на карте; z = диапазон масштабов камеры, где подпись видна
export const LABELS: {t: string; at: LL; z: [number, number]; sz?: number}[] = [
  {t: 'КРЫМ', at: [34.45, 45.4], z: [2.0, 6.5], sz: 30}, {t: 'ЧЁРНОЕ МОРЕ', at: [33.0, 43.5], z: [0.9, 4.2], sz: 24},
  {t: 'АЗОВСКОЕ МОРЕ', at: [36.4, 46.1], z: [1.5, 6.5], sz: 20}, {t: 'РУМЫНИЯ', at: [27.9, 45.35], z: [0.9, 2.4], sz: 24},
  {t: 'ТУРЦИЯ', at: [33.6, 41.15], z: [0.9, 2.4], sz: 24}, {t: 'СССР', at: [35.5, 47.1], z: [0.9, 2.6], sz: 26},
  {t: 'СИВАШ', at: [34.78, 45.72], z: [3.6, 9], sz: 16},
  {t: 'БАЛАКЛАВА', at: [33.605, 44.488], z: [14, 60], sz: 16}, {t: 'ИНКЕРМАН', at: [33.628, 44.612], z: [14, 60], sz: 16},
  {t: 'СЕВЕРНАЯ БУХТА', at: [33.545, 44.630], z: [18, 60], sz: 14},
];

export type Call =
  | {k: 'counter'; from: number; to: number; n: number; text: string; y?: number; plus?: boolean; pre?: string; suf?: string}
  | {k: 'stamp'; from: number; to: number; text: string; y?: number; rot?: number; color?: string; size?: number}
  | {k: 'card'; from: number; to: number; who?: string; name: string; text: string; y?: number; portrait?: string};
const RED = '#FF5A4D';
const W_ = '#FFFFFF';
// ── подписи на экране, привязаны к словам ──
const CALLS_RAW: Call[] = [
  // ── хук ──
  {k: 'counter', from: tw('Двести'), to: tw('В сорок четвертом') - 0.1, n: 250, text: 'ДНЕЙ ОБОРОНЫ · 1941–42', y: 560},
  {k: 'counter', from: tw('за пять') - 0.1, to: tw('Как городкрепость') - 0.1, n: 5, text: 'ДНЕЙ ШТУРМА · 1944', y: 560},
  {k: 'stamp', from: tw('Как городкрепость'), to: T_RW - 0.2, text: 'КАК ОН ПАЛ ТАК БЫСТРО?', y: 1050, rot: -3, color: W_},
  // ── апрель: Перекоп, Сиваш, Керчь ──
  {k: 'stamp', from: tw('Семнадцатая'), to: tw('Восьмого апреля') - 0.1, text: '17-Я АРМИЯ В ЛОВУШКЕ', y: 640, rot: -3, color: RED},
  {k: 'stamp', from: tw('Восьмого апреля'), to: tw('Через три дня') - 0.1, text: '8 АПРЕЛЯ · ПЕРЕКОП И СИВАШ', y: 1050, rot: 3, color: C.accent, size: 62},
  {k: 'stamp', from: tw('Керчь') - 0.3, to: tw('откатываются') - 0.1, text: '11 АПРЕЛЯ · КЕРЧЬ', y: 1050, rot: -3, color: C.accent},
  {k: 'stamp', from: tw('откатываются'), to: tw('Но Гитлер') - 0.1, text: 'ВСЕ — К СЕВАСТОПОЛЮ', y: 1050, rot: 3, color: RED},
  // ── приказ Гитлера ──
  {k: 'stamp', from: tw('Но Гитлер'), to: tw('Румыния') - 0.2, text: 'ЭВАКУАЦИЯ ЗАПРЕЩЕНА', y: 640, rot: -3, color: RED},
  {k: 'stamp', from: tw('Севастополь объявлен'), to: tw('Командующий') - 0.1, text: 'СЕВАСТОПОЛЬ — КРЕПОСТЬ', y: 640, rot: 3, color: C.accent},
  {k: 'card', from: tw('Командующий'), to: tw('лишается') - 0.1, who: 'Е', name: 'ГЕНЕРАЛ Э. ЕНЕКЕ', text: 'ПРОСИТ УВЕСТИ 17-Ю АРМИЮ МОРЕМ', y: 1040},
  {k: 'stamp', from: tw('лишается'), to: tw('Немцы надеются') - 0.1, text: 'СНЯТ С ДОЛЖНОСТИ', y: 1050, rot: -4, color: RED},
  // ── штурм ──
  {k: 'stamp', from: tw('опоясанную'), to: tw('Пятого мая') - 0.1, text: 'ТРАНШЕИ И ДОТЫ', y: 1050, rot: 3, color: W_},
  {k: 'stamp', from: tw('Пятого мая'), to: tw('Но главный') - 0.1, text: '5 МАЯ · УДАР С СЕВЕРА', y: 1050, rot: -3, color: C.accent},
  {k: 'stamp', from: tw('Но главный'), to: tw('Полтора') - 0.1, text: '7 МАЯ · САПУН-ГОРА', y: 640, rot: 3, color: RED},
  {k: 'counter', from: tw('Полтора'), to: tw('потом пехота') - 0.1, n: 90, text: 'МИНУТ АРТПОДГОТОВКИ', y: 560},
  {k: 'stamp', from: tw('К вечеру'), to: tw('Девятого мая') - 0.1, text: 'ГРЯДА ВЗЯТА', y: 640, rot: -3, color: C.accent},
  {k: 'stamp', from: tw('Девятого мая'), to: tw('Разрешение') - 0.1, text: '9 МАЯ · ОСВОБОЖДЁН', y: 1050, rot: 3, color: C.accent},
  // ── Херсонес ──
  {k: 'stamp', from: tw('Разрешение'), to: tw('Последние') - 0.1, text: 'ЭВАКУАЦИЯ — ПОЗДНО', y: 640, rot: -3, color: RED},
  {k: 'stamp', from: tw('Корабли') + 0.3, to: tw('Двенадцатого') - 0.1, text: 'КОРАБЛИ ТОНУТ', y: 1050, rot: 3, color: RED},
  {k: 'stamp', from: tw('Двенадцатого'), to: tw('Немцы и румыны') - 0.1, text: '12 МАЯ · КАПИТУЛЯЦИЯ', y: 1050, rot: -3, color: C.accent},
  {k: 'counter', from: tw('Немцы и румыны'), to: tw('Красная армия потеряла') - 0.1, n: 100000, text: 'ПОТЕРИ НЕМЦЕВ И РУМЫН', y: 560, plus: true},
  {k: 'counter', from: tw('Красная армия потеряла'), to: tw('Так почему') - 0.1, n: 18000, text: 'ПОГИБЛИ В КРАСНОЙ АРМИИ', y: 560, plus: true},
];

// ── стрелки, маршруты, зоны ──
export type Path = {fire?: boolean; from: number; to: number; pts: LL[]; color: string; dur: number; arrow?: boolean; w?: number; dash?: string};
const AMB = '#FFC531', GRY = '#9AA3B5';
export const PATHS: Path[] = [
  // 8 апреля: Перекоп и Сиваш; 11 апреля: Керчь
  {from: tw('Перекопа') - 0.2, to: tw('Немецкие и румынские') + 1.0, pts: AR_PEREKOP, color: RED, dur: 2.4, arrow: true, w: 9},
  {from: tw('Сиваш') - 0.2, to: tw('Немецкие и румынские') + 1.0, pts: AR_SIVASH, color: RED, dur: 2.2, arrow: true, w: 9},
  {from: tw('Приморская') - 0.2, to: tw('Немецкие и румынские') + 1.0, pts: AR_KERCH, color: RED, dur: 2.8, arrow: true, w: 9},
  {from: tw('Керчь') + 0.4, to: tw('Но Гитлер') + 0.3, pts: AR_YALTA, color: RED, dur: 2.0, arrow: true, w: 8},
  // отход к Севастополю
  {from: tw('откатываются'), to: tw('Но Гитлер') + 0.3, pts: RT_EAST, color: GRY, dur: 2.2, arrow: true, w: 8},
  {from: tw('откатываются') + 0.2, to: tw('Но Гитлер') + 0.3, pts: RT_NORTH, color: GRY, dur: 2.0, arrow: true, w: 8},
  // Енеке просит увести войска морем — в Румынию
  {from: tw('увести'), to: tw('Немцы надеются') + 0.3, pts: EVAC, color: AMB, dur: 2.0, arrow: true, w: 6, dash: '18 12'},
  // 5 мая: удар с севера; немцы перебрасывают резервы
  {from: tw('бьют с севера') - 0.1, to: tw('Но главный') + 0.6, pts: AR_MEK1, color: RED, dur: 1.6, arrow: true, w: 10},
  {from: tw('Мекензиевым') - 0.1, to: tw('Но главный') + 0.6, pts: AR_MEK2, color: RED, dur: 1.6, arrow: true, w: 10},
  {from: tw('перебрасывают'), to: tw('Но главный') + 0.6, pts: RT_RES, color: GRY, dur: 1.4, arrow: true, w: 8},
  // 7 мая: Сапун-гора — артподготовка, штурм
  {fire: true, from: tw('Полтора'), to: tw('потом пехота'), pts: FIRE_SAP, color: RED, dur: 2.5},
  {from: tw('потом пехота'), to: tw('Девятого мая') + 0.5, pts: AR_SAP1, color: RED, dur: 1.8, arrow: true, w: 10},
  {from: tw('потом пехота') + 0.2, to: tw('Девятого мая') + 0.5, pts: AR_SAP2, color: RED, dur: 1.8, arrow: true, w: 10},
  {from: tw('потом пехота') + 0.4, to: tw('Девятого мая') + 0.5, pts: AR_SAP3, color: RED, dur: 1.8, arrow: true, w: 9},
  // 9 мая: в город
  {from: tw('Девятого мая') + 0.3, to: tw('Последние'), pts: AR_CITY1, color: RED, dur: 1.6, arrow: true, w: 10},
  {from: tw('Девятого мая') + 0.5, to: tw('Последние'), pts: AR_CITY2, color: RED, dur: 1.6, arrow: true, w: 10},
  // Херсонес: отход, корабли под бомбами
  {from: tw('отходят') - 0.1, to: tw('Двенадцатого') + 0.5, pts: RT_KHER, color: GRY, dur: 1.6, arrow: true, w: 9},
  {from: tw('Корабли'), to: tw('Двенадцатого'), pts: SHIPS, color: GRY, dur: 1.6, arrow: true, w: 6, dash: '14 10'},
  {fire: true, from: tw('под бомбами'), to: tw('Двенадцатого') - 0.5, pts: FIRE_SEA, color: RED, dur: 1.6},
];
// кольца: Севастополь-крепость
const AMB2 = '#FFC531';
export const RINGS: {from: number; to: number; at: LL; km: number; color: string}[] = [
  {from: 0.4, to: tw('Как городкрепость'), at: [33.56, 44.6], km: 12, color: AMB2},
  {from: tw('Севастополь объявлен') + 0.2, to: tw('увести') + 0.4, at: [33.56, 44.6], km: 22, color: AMB2},
];
export const POLYS: {from: number; to: number; pts: LL[]; color: string}[] = [];
export type Marker = {from: number; to: number; at: [number, number]; label: string; color?: string; side?: 'right' | 'left'};
const WH = '#FFFFFF';
export const MARKERS: Marker[] = [
  {from: 0.3, to: tw('Как городкрепость') + 0.3, at: CITY.sevastopol, label: 'СЕВАСТОПОЛЬ', color: WH, side: 'left'},
  {from: tw('Перекопа') - 0.2, to: tw('Через три дня') + 0.6, at: CITY.perekop, label: 'ПЕРЕКОП', color: WH, side: 'left'},
  {from: tw('Сиваш') - 0.2, to: tw('Через три дня') + 0.6, at: CITY.sivash, label: 'СИВАШ', color: WH, side: 'right'},
  {from: tw('Керчь') - 0.4, to: tw('Немецкие и румынские') + 1.0, at: CITY.kerch, label: 'КЕРЧЬ', color: WH},
  {from: tw('Севастополю') - 0.3, to: tw('Но Гитлер') + 0.4, at: CITY.sevastopol, label: 'СЕВАСТОПОЛЬ', color: WH, side: 'left'},
  {from: tw('Румыния') - 0.2, to: tw('Севастополь объявлен'), at: CITY.constanta, label: 'РУМЫНИЯ', color: AMB},
  {from: tw('Турция') - 0.2, to: tw('Севастополь объявлен'), at: CITY.istanbul, label: 'ТУРЦИЯ', color: AMB},
  {from: tw('Севастополь объявлен') - 0.1, to: tw('увести') + 0.4, at: CITY.sevastopol, label: 'КРЕПОСТЬ', color: AMB, side: 'left'},
  {from: tw('увести') + 0.8, to: tw('Немцы надеются'), at: CITY.constanta, label: 'КОНСТАНЦА', color: WH},
  {from: tw('Сапунгору') - 0.2, to: tw('Пятого мая') + 0.2, at: CITY.sapun, label: 'САПУН-ГОРА', color: RED, side: 'right'},
  {from: tw('Мекензиевым') - 0.2, to: tw('Но главный') + 0.2, at: CITY.mekenzi, label: 'МЕКЕНЗИЕВЫ ГОРЫ', color: WH, side: 'right'},
  {from: tw('Сапунгоре') - 0.2, to: tw('Девятого мая'), at: CITY.sapun, label: 'САПУН-ГОРА', color: RED, side: 'left'},
  {from: tw('Девятого мая') + 0.2, to: tw('Последние') + 0.3, at: CITY.sevastopol, label: 'СЕВАСТОПОЛЬ · 9 МАЯ', color: WH, side: 'left'},
  {from: tw('мыс Херсонес') - 0.2, to: tw('Немцы и румыны') + 0.4, at: CITY.khersones, label: 'МЫС ХЕРСОНЕС', color: WH, side: 'right'},
];
export type Plate = {pos?: string; fit?: 'contain'; from: number; to: number; img: string; cap: string; rot: number; shift?: number};
const PLATES_RAW: Plate[] = [
  {from: tw('Столько') + 0.1, to: tw('В сорок четвертом') - 0.2, img: 'ruins', cap: 'РАЗРУШЕННЫЙ СЕВАСТОПОЛЬ', rot: -1.3, pos: '50% 50%'},
  {from: tw('Четвертый Украинский') - 0.2, to: tw('Перекопа') - 0.35, img: 'tolbukhin', cap: 'Ф. И. ТОЛБУХИН · 4-Й УКРАИНСКИЙ ФРОНТ', rot: 1.2, fit: 'contain'},
  {from: tw('Перекопа') - 0.2, to: tw('Приморская') - 0.2, img: 'perekop', cap: 'СОВЕТСКИЕ БОЙЦЫ В КРЫМУ', rot: -1.2, pos: '50% 45%'},
  {from: tw('Немецкие и румынские'), to: tw('Немецкие и румынские') + 3.8, img: 'crimea', cap: 'ТАНКИ Т-34 В КРЫМУ · 1944', rot: 1.3, pos: '50% 60%'},
  {from: tw('Немцы надеются') + 0.2, to: tw('Пятого мая') - 0.2, img: 'sapun', cap: 'ДИОРАМА «ШТУРМ САПУН-ГОРЫ»', rot: 1.2, pos: '50% 50%'},
  {from: tw('потом пехота') + 1.2, to: tw('Девятого мая') - 0.15, img: 'banner', cap: 'БОИ ЗА САПУН-ГОРУ · 7 МАЯ 1944', rot: -1.3, pos: '50% 50%'},
  {from: tw('Девятого мая'), to: tw('Разрешение') - 0.15, img: 'liberated', cap: 'САЛЮТ В ОСВОБОЖДЁННОМ СЕВАСТОПОЛЕ', rot: 1.2, pos: '50% 35%'},
  {from: tw('Двенадцатого') - 0.1, to: tw('Немцы и румыны') - 0.15, img: 'khersones', cap: 'БРОШЕННАЯ НЕМЕЦКАЯ ТЕХНИКА · МАЙ 1944', rot: -1.2, pos: '50% 45%'},
  {from: tw('Немцы и румыны'), to: tw('Немцы и румыны') + 3.8, img: 'pows', cap: 'ПЛЕННЫЕ В СЕВАСТОПОЛЕ · МАЙ 1944', rot: 1.3, pos: '50% 50%'},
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
