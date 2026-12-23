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
export const PORTRAITS: Record<string, boolean> = {govorov: true, meretskov: true, zhukov: false, manstein: false};
export const PHOTOS: Record<string, boolean> = {
  balloons: true, factory: true, salute: true, sledges: true, symphony: true, water: true, card: true, evac: true, meet: true, pipe: true, roadsign: true, sleds: true, train: true, trucks: true, icetruck: true,
  artillery: true, attack: true, boats: true, land: true, stone: true, guns: true, iceatt: true, ruins: true, soldiers: true,
  badaev: false, tikhvin: false, vavilov: false, tanya: false, diary: false, myasnoy: false, cleaning: false, cabbage: false, danger: false, kronstadt: false, thunder: false, guns44: false,
};
