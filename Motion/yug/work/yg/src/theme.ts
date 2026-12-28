import words from './audio-words.json';
const LAST = (words as {e: number}[])[words.length - 1].e;
export const W = 1920, H = 1080, FPS = 30, DUR = Math.ceil((LAST + 3.4) * 10) / 10;   // после последней фразы — ещё ~3,4 с титра
export const CX = 1230, CY = 540;          // точка кадра, куда смотрит камера карты: левая колонка занята виджетами
export const COL = {x: 80, w: 720}, DY = 50;   // DY: левая колонка опущена к середине кадра (субтитров внизу нет)
export const C = {
  bg: '#0B1220', south: '#D2382E', accent: '#FFC531', ink: '#FFFFFF', fire: '#FF6A1A',
  sov: '#A8342D', sovHot: '#C93A30', fin: '#4F5869', neu: '#6E6A58', sea: '#1A4A8C', front: '#FF8A4C', panel: 'rgba(8,12,22,.92)',
};
export const FONT = "'Montserrat', 'Arial Black', sans-serif";
// true — после загрузки файла в public/portraits и public/photos
export const PORTRAITS: Record<string, boolean> = {guderian: true, halder: true, zhukov: true, stalin: true, kirponos: true, kleist: true, budyonny: true, rundstedt: false, manstein: false, petrov: false, pavlichenko: false, timoshenko: false, smirnov: false};
export const PHOTOS: Record<string, boolean> = {
  border: true, ditch: true, loading: true, train: true, barricade: true, ni1: true, wreck: true, sailors: true, stairs: true, t34: true, assembly: true, parade: true, ruins: true,
  dubno: false, uman: false, dam: false, odport: false, armenia: false, rostov: false, landing: false, galleries: false, adzh: false, dora: false, b30: false, tashkent: false, sev42: false,
};
