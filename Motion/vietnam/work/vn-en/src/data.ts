import {C} from './theme';
import {CITY, TRAIL, DANANG_LAND, WITHDRAW, FINAL_PUSH, project} from './geo';
import {tw, LAST_E} from './tw';

// ── Все события привязаны к словам английской озвучки: tw('фраза', n-е вхождение, 's'|'e') — время в секундах голоса ──
export type Cam = {t: number; at: [number, number]; z: number};
const CAM_RAW: Cam[] = [
  {t: 0, at: [107, 15], z: 1.35}, {t: tw('More'), at: [106.8, 15.5], z: 1.45}, {t: tw('Earth'), at: [106.5, 15.5], z: 1.6},
  {t: tw('battle?', 0, 'e'), at: [106.5, 15.5], z: 1.6},
  // Дьенбьенфу
  {t: tw('French'), at: [103.8, 21], z: 2.8}, {t: tw('Indochina.', 0, 'e'), at: [104.2, 20.8], z: 2.9},
  // 17-я параллель
  {t: tw('parallel:', 0, 'e'), at: [107, 17], z: 2.3}, {t: tw('south,'), at: [107, 17], z: 2.6},
  {t: tw('region', 0, 'e'), at: [107.5, 19.5], z: 2.4},
  // Тонкинский залив
  {t: tw('Tonkin,'), at: [107.8, 19.6], z: 3.0}, {t: tw('Congress'), at: [106, 19.2], z: 2.4},
  {t: tw('In March') + 0.6, at: [106.2, 18.4], z: 2.3},
  // Дананг
  {t: tw('Da'), at: [109, 16.2], z: 3.2}, {t: tw('soldiers', 0, 'e'), at: [109, 16.2], z: 3.4},
  // война без фронта
  {t: tw('By day,'), at: [105.6, 18], z: 2.4}, {t: tw('power.', 0, 'e'), at: [106.2, 15.2], z: 2.5},
  {t: tw('Cambodia.', 0, 'e'), at: [106.6, 12.8], z: 2.5}, {t: tw('living.', 0, 'e'), at: [107, 14], z: 1.8},
  // Тет
  {t: tw('Some'), at: [107.1, 13.6], z: 1.9}, {t: tw('embassy'), at: [106.8, 11.3], z: 3.0},
  {t: tw('Saigon.', 0, 'e'), at: [106.9, 11.6], z: 3.0}, {t: tw('attack,', 0, 'e'), at: [107.2, 13.8], z: 2.0},
  {t: tw('Trust'), at: [108, 14], z: 1.5}, {t: tw('Nixon'), at: [109, 14], z: 1.4},
  // Париж и падение Сайгона
  {t: tw('South Vietnam'), at: [107.5, 12.5], z: 2.0}, {t: tw('January', 1), at: [107.3, 12], z: 1.9},
  {t: tw('Saigon,', 1, 'e'), at: [106.9, 10.9], z: 2.8}, {t: tw('over.', 0, 'e'), at: [107, 14.5], z: 1.9},
  {t: LAST_E + 6, at: [107, 14.5], z: 1.8},
];

// Ограничение скорости камеры: плавные, длинные приближения и отдаления (как в референсе).
// Момент ПРИБЫТИЯ в точку не меняется (он привязан к событию), а старт движения сдвигается раньше.
const ZOOM_RATE = 0.085;  // ln(z)/с
const PAN_RATE = 105;    // пикселей экрана/с
const MIN_GAP = 0.15;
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
      // сдвигаем предыдущие точки (обычно «удержание» плана) раньше, чтобы не пересекаться
      for (let j = i - 2; j >= 0; j--) { if (out[j].t > out[j + 1].t - MIN_GAP) out[j].t = Math.max(0, out[j + 1].t - MIN_GAP); else break; }
    }
  }
  return out;
}
export const CAM: Cam[] = retime(CAM_RAW);

// ── ключевые отрезки времени для карты ──
export const T_CUT = tw('Vietnam is');                       // раскол по 17-й параллели
export const TL = {
  split: [1.4, 2.6] as [number, number],                     // серый → красный/синий
  gapOpen: [tw('cut') - 0.5, tw('cut') + 2.0] as [number, number],
  gapClose: [tw('Washington') - 0.3, tw('Washington') + 2.7] as [number, number],
  flood: [tw('April,') + 0.3, tw('The war is over') - 0.6] as [number, number],   // юг заливается красным
  dim: [tw('On the evening') - 0.6, tw('On the evening') + 1.4, tw('January', 1) - 1.4, tw('January', 1) + 0.6] as [number, number, number, number],
  line: [tw('cut') - 1.2, tw('Congress') + 0.2] as [number, number],   // линия 17-й параллели
};
export const TET_START = tw('Some') + 0.3, TET_END = tw('But at home');

// ── финал: заголовок вопроса и кнопки — раньше, чем диктор задаёт вопрос ──
export const Q_T = tw('Where did America lose');
export const FIN_T = Q_T - 4.6;
export const BTN1_T = Math.min(Q_T - 3.4, FIN_T + 1.0);
export const BTN2_T = Math.min(Q_T - 2.2, FIN_T + 2.0);
export const FIN_ANS = ['IN THE JUNGLE', 'AT HOME'];
// значок канала и призыв подписаться (озвучен диктором)
export const BADGE_T = tw('Subscribe') - 0.3;
export const CTA_T = tw('Subscribe') - 0.1;

export const PILLS: {from: number; to: number; main: string; year: string; sub: string}[] = [
  {from: tw('Nineteen'), to: T_CUT, main: 'MAY', year: '1954', sub: 'DIEN BIEN PHU'},
  {from: T_CUT, to: tw('August,'), main: 'JULY', year: '1954', sub: 'GENEVA'},
  {from: tw('August,'), to: tw('In March'), main: 'AUGUST', year: '1964', sub: 'GULF OF TONKIN'},
  {from: tw('In March'), to: tw('Marines'), main: 'MARCH', year: '1965', sub: 'BOMBING'},
  {from: tw('Marines'), to: tw('But there'), main: 'MARCH', year: '1965', sub: 'DA NANG'},
  {from: tw('But there'), to: tw('January'), main: '1965–1972', year: '', sub: 'WAR WITHOUT A FRONT'},
  {from: tw('January'), to: tw('On the evening'), main: 'JANUARY 31', year: '1968', sub: 'TET'},
  {from: tw('On the evening'), to: tw('Johnson gives'), main: 'FEBRUARY', year: '1968', sub: 'CRONKITE'},
  {from: tw('Johnson gives'), to: tw('Nixon'), main: 'MARCH', year: '1968', sub: 'JOHNSON STEPS ASIDE'},
  {from: tw('Nixon'), to: tw('January', 1), main: '1969', year: '', sub: 'VIETNAMIZATION'},
  {from: tw('January', 1), to: tw('In April'), main: 'JANUARY 27', year: '1973', sub: 'PARIS'},
  {from: tw('In April'), to: FIN_T, main: 'APRIL 30', year: '1975', sub: 'SAIGON'},
];

export type Call =
  | {k: 'counter'; from: number; to: number; n: number; text: string; y?: number; pre?: string; suf?: string; big?: string}
  | {k: 'stamp'; from: number; to: number; text: string; sub?: string; tag?: string; fs?: number; y?: number; rot?: number; color?: string}
  | {k: 'card'; from: number; to: number; who?: string; name: string; text: string; y?: number; portrait?: string};
export const CALLS: Call[] = [
  {k: 'counter', from: tw('Fifty-eight'), to: tw('More') - 0.05, n: 58000, text: 'AMERICANS KILLED', y: 540},
  {k: 'counter', from: tw('More'), to: tw('And') - 0.05, n: 7000000, text: 'TONS OF BOMBS', y: 540, suf: '+'},
  {k: 'stamp', from: tw('still,') + 0.55, to: tw('Earth'), text: 'DEFEAT', y: 640, rot: -5},
  {k: 'stamp', from: tw('parallel:'), to: tw('regime') + 0.6, text: 'DIVIDED', y: 1050, rot: -5},
  {k: 'card', from: tw('Congress'), to: tw('hand.', 0, 'e') + 0.8, name: 'JOHNSON · 1964', text: 'CONGRESS GIVES THE PRESIDENT A FREE HAND', portrait: 'johnson', who: 'J', y: 1040},
  {k: 'counter', from: tw('half'), to: tw('But there') + 0.1, n: 543000, text: 'US TROOPS IN VIETNAM', y: 560, pre: '≈'},
  {k: 'card', from: tw('By day,'), to: tw('The Americans win') - 0.25, name: 'WAR WITHOUT A FRONT', text: 'PEACEFUL BY DAY, UNDER FIRE BY NIGHT', y: 1040, who: '?'},
  {k: 'card', from: tw('But the North'), to: tw('But the North') + 6.0, name: 'HO CHI MINH · NORTH VIETNAM', text: 'THE NORTH ACCEPTS ANY LOSSES', portrait: 'ho', who: 'H', y: 1040},
  {k: 'stamp', from: tw('The trail keeps'), to: tw('The trail keeps') + 3.3, text: 'THE TRAIL LIVES', y: 640, rot: 4, color: C.accent},
  {k: 'counter', from: tw('Some'), to: tw('They even') - 0.2, n: 80000, text: 'FIGHTERS · 100+ CITIES', y: 540, pre: '≈'},
  {k: 'stamp', from: tw('They even'), to: tw('The Americans beat') - 0.1, text: 'U.S. EMBASSY', y: 1060, rot: -4},
  {k: 'stamp', from: tw('Trust in'), to: tw('So where') - 0.15, text: 'TRUST COLLAPSES', y: 640, rot: 4},
  {k: 'stamp', from: tw('So where'), to: tw('On the evening') - 0.15, text: 'WHERE DID AMERICA', sub: 'REALLY LOSE?', tag: 'ANSWER AT THE END', fs: 58, y: 600, rot: -3},
  {k: 'card', from: tw('On the evening') + 0.1, to: tw('Protests') - 0.1, name: 'CRONKITE · CBS', text: 'THE WAR IS STALEMATED', portrait: 'cronkite', who: 'C', y: 560},
  {k: 'stamp', from: tw('Johnson gives'), to: tw('Nixon') - 0.1, text: 'NO SECOND TERM', y: 1050, rot: -4},
  {k: 'card', from: tw('Nixon'), to: tw('He calls') + 0.5, name: 'NIXON', text: 'PEACE WITH HONOR, TROOPS HOME', portrait: 'nixon', who: 'N', y: 1040},
  {k: 'stamp', from: tw('peace agreement'), to: tw('In April') - 0.2, text: 'PEACE', y: 640, rot: -5, color: '#7FB6FF'},
  {k: 'counter', from: tw('Vietnam has lost'), to: Q_T - 0.2, n: 0, big: '1–3', text: 'MILLION VIETNAMESE DEAD', y: 1010},
];
export type Path = {fire?: boolean; from: number; to: number; pts: [number, number][]; color: string; dur: number; arrow?: boolean; w?: number};
const off = (p: [number, number][], dlat: number): [number, number][] => p.map(q => [q[0], q[1] + dlat]);
export const PATHS: Path[] = [
  {from: tw('March') + 0.4, to: tw('Marines') + 0.9, pts: [[103.5, 21.4], [105.0, 21.0], [106.0, 20.2], [106.1, 19.0], [106.2, 17.9]], color: C.fire, dur: 3.2, w: 5, fire: true},
  {from: tw('Marines'), to: tw('Marines') + 3.6, pts: DANANG_LAND, color: '#FFFFFF', dur: 2.2, arrow: true, w: 7},
  {from: tw('But the North'), to: tw('living.', 0, 'e'), pts: TRAIL, color: C.accent, dur: tw('Cambodia.', 0, 'e') - tw('But the North'), arrow: true, w: 7},
  {from: tw('The bombs'), to: tw('living.', 0, 'e') + 1.0, pts: TRAIL, color: C.fire, dur: 3.0, w: 5, fire: true},
  {from: tw('Nixon'), to: tw('But without') + 1.5, pts: WITHDRAW, color: '#FFFFFF', dur: 4, arrow: true, w: 7},
  {from: tw('Nixon') + 0.6, to: tw('But without') + 1.5, pts: off(WITHDRAW, -1.6), color: '#FFFFFF', dur: 4, arrow: true, w: 7},
  {from: tw('Nixon') + 1.2, to: tw('But without') + 1.5, pts: off(WITHDRAW, 1.6), color: '#FFFFFF', dur: 4, arrow: true, w: 7},
  {from: tw('In April') + 0.3, to: tw('The war is over') - 0.2, pts: FINAL_PUSH, color: C.south, dur: 4.2, arrow: true, w: 9},
];
export type Marker = {from: number; to: number; at: [number, number]; label: string; color?: string};
export const MARKERS: Marker[] = [
  {from: tw('Dien'), to: T_CUT + 1.2, at: CITY.dienbienphu, label: 'DIEN BIEN PHU', color: C.accent},
  {from: tw('seventeenth') - 0.3, to: tw('Washington'), at: CITY.dmz, label: '17TH PARALLEL', color: '#FFFFFF'},
  {from: tw('August,') + 0.5, to: tw('Congress'), at: CITY.tonkin, label: 'GULF OF TONKIN', color: C.accent},
  {from: tw('Marines'), to: tw('But there'), at: CITY.danang, label: 'DA NANG', color: '#FFFFFF'},
  {from: tw('Some') + 1.0, to: tw('But at home'), at: CITY.hue, label: 'HUE', color: C.south},
  {from: tw('They even') - 0.3, to: tw('But at home'), at: CITY.saigon, label: 'SAIGON', color: C.south},
  {from: tw('In April'), to: tw('The war is over'), at: CITY.saigon, label: 'SAIGON', color: C.accent},
];

export type Plate = {pos?: string; from: number; to: number; img: string; cap: string; rot: number};
const PLATES_RAW: Plate[] = [
  {from: tw('The French'), to: T_CUT - 0.1, img: 'dienbienphu', cap: 'DIEN BIEN PHU · 1954', rot: -1.4},
  {from: tw('Marines'), to: tw('half') - 0.15, img: 'danang', cap: 'MARINES AT DA NANG · MARCH 1965', rot: 1.3},
  {from: tw('The Americans win'), to: tw('But the North') - 0.2, img: 'huey', cap: 'HUEY HELICOPTERS OVER THE JUNGLE', rot: -1.2},
  {from: tw('down the'), to: tw('The bombs') - 0.3, img: 'trail', cap: 'HO CHI MINH TRAIL · PORTERS', rot: 1.4},
  {from: tw('The Americans beat'), to: tw('But at home') - 0.2, img: 'hue', cap: 'BATTLE OF HUE · 1968', rot: -1.3},
  {from: tw('Protests'), to: tw('Johnson gives') + 1.2, img: 'antiwar', cap: 'ANTI-WAR MARCH · USA', rot: 1.2},
  {from: tw('tanks') - 0.1, to: tw('helicopters', 1) - 0.1, img: 'tank', cap: 'NORTH VIETNAMESE TANK AT THE PALACE · 1975', rot: 1.3},
  {from: tw('helicopters', 1), to: FIN_T - 0.3, img: 'roof', cap: 'EVACUATION · SAIGON, APRIL 1975', rot: -1.4},
];
export const PLATES: Plate[] = PLATES_RAW.map((p, i, a) => ({...p, to: Math.min(p.to, i + 1 < a.length ? a[i + 1].from - 0.15 : p.to)}));
