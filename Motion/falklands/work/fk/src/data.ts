import {C} from './theme';
import {project} from './geo';

export type Cam = {t: number; at: [number, number]; z: number};
const CAM_RAW: Cam[] = [
  {t: 0, at: [-58.4, -51.5], z: 3.4}, {t: 13.5, at: [-55, -47], z: 1.1},
  {t: 30, at: [-56, -46], z: 1.15}, {t: 43, at: [-58.9, -51.6], z: 5.6}, {t: 52.5, at: [-58.9, -51.6], z: 5.6},
  {t: 62, at: [-46, -41], z: 1.1}, {t: 69, at: [-40, -50], z: 1.9},
  {t: 73, at: [-60, -53.5], z: 2.4}, {t: 83, at: [-58.5, -52.4], z: 3.2}, {t: 92, at: [-58.5, -52.2], z: 3.2},
  {t: 98, at: [-58.9, -51.6], z: 8}, {t: 109, at: [-58.4, -51.7], z: 8.5}, {t: 112, at: [-58.1, -51.7], z: 8.5},
  {t: 121, at: [-57.5, -50.8], z: 2.6}, {t: 150, at: [-57.5, -50.8], z: 2.6},
];
const ZOOM_RATE = 0.14, PAN_RATE = 140, MIN_GAP = 0.15;
function retime(src: Cam[]): Cam[] {
  const out: Cam[] = src.map(c => ({...c}));
  for (let i = out.length - 1; i >= 1; i--) {
    const a = out[i - 1], b = out[i];
    const pa = project(a.at[0], a.at[1]), pb = project(b.at[0], b.at[1]);
    const dz = Math.abs(Math.log(b.z / a.z));
    const pan = Math.hypot(pb[0] - pa[0], pb[1] - pa[1]) * 1.108 * Math.sqrt(a.z * b.z);
    const need = Math.max(dz / ZOOM_RATE, pan / PAN_RATE);
    if (b.t - a.t < need) {
      a.t = Math.max(0, b.t - need);
      for (let j = i - 2; j >= 0; j--) { if (out[j].t > out[j + 1].t - MIN_GAP) out[j].t = Math.max(0, out[j + 1].t - MIN_GAP); else break; }
    }
  }
  return out;
}
export const CAM: Cam[] = retime(CAM_RAW);

// ── календарь: время ролика → дата ──
const D = (m: number, dd: number, y = 1982) => Date.UTC(y, m - 1, dd) / 86400000;
const ANCH: [number, number][] = [
  [0, D(4, 2)], [17.4, D(4, 2)], [17.6, D(3, 1)], [38.2, D(3, 1)], [38.5, D(4, 2)], [52.2, D(4, 2)], [57.2, D(4, 5)], [65.4, D(4, 5)], [65.6, D(4, 25)], [70.6, D(4, 25)],
  [70.8, D(5, 2)], [82.8, D(5, 2)], [83.0, D(5, 4)], [96.9, D(5, 4)], [97.0, D(5, 21)], [105.0, D(5, 28)], [108.5, D(6, 11)], [110.2, D(6, 14)], [118.5, D(6, 14)], [122.9, D(6, 17)], [200, D(6, 17)],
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
  const n = day - D(4, 2) + 1;
  return {text: `${dt.getUTCDate()} ${MONTHS[dt.getUTCMonth()]}`, year: String(dt.getUTCFullYear()), n: n >= 1 && n <= 74 ? n : 0, after: n > 74};
}

// кто держит острова: 0 — британцы, 1 — аргентинцы
export const ISL_TL: [number, number][] = [[0, 0], [3.4, 0], [4.8, 1], [110.4, 1], [111.6, 0], [200, 0]];
export const GS_TL: [number, number][] = [[0, 0], [4.8, 1], [66.4, 1], [68, 0], [200, 0]];
// граница британского плацдарма на острове (долгота): правее — ещё аргентинцы
export const HELD_TL: [number, number][] = [[0, -70], [97.3, -70], [98.0, -59.4], [103, -59.2], [107, -58.6], [109.8, -58.2], [110.4, -57.2], [111.6, -56.0], [200, -56.0]];
export const LABELS: {t: string; at: [number, number]; size?: number; maxZ?: number}[] = [
  {t: 'АРГЕНТИНА', at: [-67, -41], size: 26}, {t: 'ЧИЛИ', at: [-72.8, -44.5], size: 16, maxZ: 1.6}, {t: 'УРУГВАЙ', at: [-55.6, -32.9], size: 16, maxZ: 1.6},
  {t: 'ЮЖНАЯ АТЛАНТИКА', at: [-44, -45], size: 22, maxZ: 1.6}, {t: 'ФОЛКЛЕНДЫ · МАЛЬВИНЫ', at: [-59.4, -50.1], size: 20, maxZ: 3},
  {t: 'ВОСТОЧНЫЙ ФОЛКЛЕНД', at: [-58.2, -52.35], size: 14, maxZ: 5},
];

export type Call =
  | {k: 'counter'; from: number; to: number; n: number; text: string; y?: number; plus?: boolean}
  | {k: 'stamp'; from: number; to: number; text: string; y?: number; rot?: number; color?: string}
  | {k: 'card'; from: number; to: number; who?: string; name: string; text: string; y?: number; portrait?: string};
export const CALLS: Call[] = [
  {k: 'stamp', from: 3.0, to: 6.0, text: 'ВТОРЖЕНИЕ', y: 1050, rot: -5, color: '#5AB1E8'},
  {k: 'stamp', from: 6.4, to: 8.9, text: 'ЗА ОДИН ДЕНЬ', y: 640, rot: 4},
  {k: 'counter', from: 9.4, to: 12.9, n: 12000, text: 'КМ ОТ ВЕЛИКОБРИТАНИИ', y: 560},
  {k: 'counter', from: 13.3, to: 16.9, n: 74, text: 'ДНЯ ДО КАПИТУЛЯЦИИ', y: 560},
  {k: 'stamp', from: 27.3, to: 30.0, text: 'С 1833 ГОДА', y: 640, rot: -4},
  {k: 'counter', from: 30.2, to: 33.4, n: 1800, text: 'ЖИТЕЛЕЙ ОСТРОВОВ', y: 560, plus: true},
  {k: 'card', from: 33.6, to: 38.4, name: 'ГАЛЬТЬЕРИ · ХУНТА', text: 'КРИЗИС ВНУТРИ СТРАНЫ', y: 1040, who: 'Г'},
  {k: 'counter', from: 38.6, to: 42.4, n: 80, text: 'БРИТАНСКИХ МОРПЕХОВ', y: 560},
  {k: 'stamp', from: 46.9, to: 49.6, text: 'МОРПЕХИ СДАЮТСЯ', y: 640, rot: 4, color: '#5AB1E8'},
  {k: 'stamp', from: 49.9, to: 52.4, text: 'ХУНТА УВЕРЕНА', y: 1050, rot: -4, color: '#FFFFFF'},
  {k: 'card', from: 53.8, to: 58.6, name: 'ТЭТЧЕР · ПРЕМЬЕР-МИНИСТР', text: 'ОТПРАВЛЯЕТ ФЛОТ', y: 1040, who: 'Т'},
  {k: 'counter', from: 58.8, to: 62.0, n: 100, text: 'КОРАБЛЕЙ ВЫШЛИ В МОРЕ', y: 560, plus: true},
  {k: 'stamp', from: 66.0, to: 69.4, text: 'ГЕОРГИЯ ВЗЯТА', y: 640, rot: -4},
  {k: 'stamp', from: 72.6, to: 77.0, text: 'КРЕЙСЕР ПОТОПЛЕН', y: 1050, rot: 4},
  {k: 'counter', from: 77.2, to: 80.6, n: 323, text: 'ПОГИБЛИ', y: 560},
  {k: 'stamp', from: 84.0, to: 87.4, text: 'РАКЕТА «ЭКЗОСЕТ»', y: 1050, rot: -4},
  {k: 'stamp', from: 93.4, to: 96.8, text: 'БОМБЫ НЕ ВЗРЫВАЮТСЯ', y: 640, rot: 4, color: '#FFFFFF'},
  {k: 'stamp', from: 97.3, to: 100.4, text: 'ВЫСАДКА · 21 МАЯ', y: 1050, rot: -4},
  {k: 'stamp', from: 110.4, to: 113.4, text: 'КАПИТУЛЯЦИЯ', y: 1050, rot: 4, color: '#5AB1E8'},
  {k: 'counter', from: 115.2, to: 117.7, n: 649, text: 'АРГЕНТИНЦЕВ ПОГИБЛО', y: 560},
  {k: 'counter', from: 117.8, to: 120.1, n: 255, text: 'БРИТАНЦЕВ', y: 560},
  {k: 'counter', from: 120.2, to: 122.8, n: 3, text: 'ЖИТЕЛЯ ОСТРОВОВ', y: 560},
  {k: 'stamp', from: 123.0, to: 125.5, text: 'ГАЛЬТЬЕРИ УХОДИТ', y: 640, rot: -4},
  {k: 'stamp', from: 125.8, to: 129.0, text: 'ДЕМОКРАТИЯ · 1983', y: 1050, rot: 4, color: '#FFFFFF'},
  {k: 'stamp', from: 134.0, to: 137.4, text: 'РЕФЕРЕНДУМ · 2013', y: 640, rot: -4},
];
export type Path = {fire?: boolean; from: number; to: number; pts: [number, number][]; color: string; dur: number; arrow?: boolean; w?: number};
import {ARG_LANDING, TASK_FORCE, TF_SG, BELGRANO_P, TF_LANDING, MARCH_1, MARCH_2, MARCH_N, PL} from './geo';
const BR = '#E0453A', AR = '#5AB1E8';
export const PATHS: Path[] = [
  {from: 1.2, to: 6.5, pts: ARG_LANDING, color: AR, dur: 3.4, arrow: true, w: 7},
  {from: 52.6, to: 66, pts: TASK_FORCE, color: BR, dur: 9, arrow: true, w: 6},
  {from: 63.4, to: 70.5, pts: TF_SG, color: BR, dur: 4, arrow: true, w: 6},
  {from: 72.4, to: 79, pts: BELGRANO_P, color: AR, dur: 3.6, arrow: true, w: 6},
  {from: 84.2, to: 93, pts: [PL.sheffield, [PL.sheffield[0] + 0.1, PL.sheffield[1] - 0.02]], color: BR, dur: 3, fire: true, w: 3},
  {from: 97.2, to: 101, pts: TF_LANDING, color: BR, dur: 2.5, arrow: true, w: 4},
  {from: 102.2, to: 107, pts: MARCH_N, color: BR, dur: 4, arrow: true, w: 4},
  {from: 102.5, to: 108, pts: MARCH_1, color: BR, dur: 1.8, arrow: true, w: 4},
  {from: 106.0, to: 110.4, pts: MARCH_2, color: BR, dur: 3.4, arrow: true, w: 4},
];
export type Marker = {from: number; to: number; at: [number, number]; label: string; color?: string};
export const MARKERS: Marker[] = [
  {from: 1.0, to: 8, at: PL.stanley, label: 'ПОРТ-СТЭНЛИ', color: '#FFFFFF'},
  {from: 31.0, to: 38, at: PL.buenosAires, label: 'БУЭНОС-АЙРЕС', color: AR},
  {from: 38.6, to: 56, at: PL.stanley, label: 'ПОРТ-СТЭНЛИ', color: '#FFFFFF'},
  {from: 64.6, to: 72, at: PL.southGeorgia, label: 'ЮЖНАЯ ГЕОРГИЯ', color: BR},
  {from: 74.4, to: 82, at: PL.belgrano, label: '«БЕЛЬГРАНО»', color: AR},
  {from: 83.6, to: 93, at: PL.sheffield, label: '«ШЕФФИЛД»', color: BR},
  {from: 97.4, to: 104, at: PL.sanCarlos, label: 'САН-КАРЛОС', color: BR},
  {from: 105.9, to: 110, at: PL.gooseGreen, label: 'ГУС-ГРИН', color: BR},
  {from: 108.2, to: 118, at: PL.stanley, label: 'ПОРТ-СТЭНЛИ', color: '#FFFFFF'},
];
export type Plate = {pos?: string; from: number; to: number; img: string; cap: string; rot: number};
export const PLATES: Plate[] = [
  {from: 0.9, to: 6.2, img: 'landing', cap: 'АРГЕНТИНЦЫ В ПОРТ-СТЭНЛИ · 1982', rot: -1.3},
  {from: 22.4, to: 27.2, img: 'islands', cap: 'ФОЛКЛЕНДСКИЕ ОСТРОВА', rot: 1.2, pos: '50% 60%'},
  {from: 33.6, to: 38.4, img: 'galtieri', cap: 'ГАЛЬТЬЕРИ · ГЛАВА ХУНТЫ', rot: -1.2, pos: '50% 18%'},
  {from: 42.5, to: 46.8, img: 'marines', cap: 'БРИТАНСКИЕ МОРПЕХИ', rot: 1.3, pos: '50% 40%'},
  {from: 53.8, to: 58.6, img: 'thatcher', cap: 'МАРГАРЕТ ТЭТЧЕР', rot: -1.2, pos: '50% 35%'},
  {from: 72.6, to: 77.0, img: 'belgrano', cap: 'КРЕЙСЕР «ГЕНЕРАЛ БЕЛЬГРАНО» ТОНЕТ', rot: 1.2, pos: '50% 45%'},
  {from: 85.0, to: 89.2, img: 'sheffield', cap: 'ЭСМИНЕЦ «ШЕФФИЛД» В ОГНЕ', rot: -1.3, pos: '50% 45%'},
  {from: 97.4, to: 101.6, img: 'sancarlos', cap: 'ВЫСАДКА В САН-КАРЛОСЕ', rot: 1.2, pos: '50% 50%'},
  {from: 110.6, to: 115.0, img: 'surrender', cap: 'АРГЕНТИНЦЫ СДАЮТСЯ · ИЮНЬ 1982', rot: -1.2, pos: '50% 45%'},
];
