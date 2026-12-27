import words from './audio-words.json';
const LAST = (words as {e: number}[])[words.length - 1].e;
export const W = 1920, H = 1080, FPS = 30, DUR = Math.ceil((LAST + 3.4) * 10) / 10;   // после последней фразы — ещё ~3,4 с титра
export const CX = 1230, CY = 490;          // точка кадра, куда смотрит камера карты: левая колонка занята виджетами
export const COL = {x: 80, w: 720};        // левая колонка
export const C = {
  bg: '#0B1220', south: '#D2382E', accent: '#FFC531', ink: '#FFFFFF', fire: '#FF6A1A',
  sov: '#A8342D', sovHot: '#C93A30', fin: '#4F5869', sea: '#1A4A8C', front: '#FF8A4C', panel: 'rgba(8,12,22,.92)',
};
export const FONT = "'Montserrat', 'Arial Black', sans-serif";
// true — после загрузки файла в public/portraits и public/photos
export const PORTRAITS: Record<string, boolean> = {guderian: true, halder: true, zhukov: true, rokossovsky: true, stalin: true, kirponos: true, kleist: true, budyonny: true, belov: true, boldin: true, volnyansky: true, hoth: false, pavlov: false, lukin: false, brauchitsch: false};
export const PHOTOS: Record<string, boolean> = {
  gate: true, citadel: true, gavrilov: true, germans: true, tanks: true, ruins: true, yelnya: true, wreck: true, typhoon: true, prisoners: true, hedgehogs: true, mud: true, workers: true, zenitka: true, parade: true, winter: true, march: true, klin: true, frost: true, skiers: true, column: true, attack: true,
  border: false, planes: false, buinichi: false, simonov: false, lights: false, militia: false, katukov: false, t34: false, cadets: false, pillbox: false, polosukhin: false, ditches: false, panfilov: false, abandoned: false,
};
