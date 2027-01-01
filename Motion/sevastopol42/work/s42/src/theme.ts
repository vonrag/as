import words from './audio-words.json';
const LAST = (words as {e: number}[])[words.length - 1].e;
export const W = 1080, H = 1920, FPS = 30, DUR = Math.ceil((LAST + 3.0) * 10) / 10;   // после последней фразы — ещё ~3 с титра
export const CX = 540, CY = 1000;   // центр камеры на экране: выше — виджеты
export const C = {
  bg: '#0B1220', south: '#D2382E', accent: '#FFC531', ink: '#FFFFFF', fire: '#FF6A1A',
  sov: '#A8342D', sovHot: '#C93A30', fin: '#4F5869', neu: '#6E6A58', sea: '#1A4A8C', front: '#FF8A4C',
};
export const FONT = "'Montserrat', 'Arial Black', sans-serif";
// субтитры: false — убрать одной правкой
export const SUBS = true;
export const PORTRAITS: Record<string, boolean> = {manstein: true, petrov: true, pyanzin: false};
export const PHOTOS: Record<string, boolean> = {sailors: true, b30: true, dora: true, landing: true, ruins: true, barrel: false, train: false, shtolni: false, khersones: false, cruiser: false};
