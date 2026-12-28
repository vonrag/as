import words from './audio-words.json';
const LAST = (words as {e: number}[])[words.length - 1].e;
export const W = 1080, H = 1920, FPS = 30, DUR = Math.ceil((LAST + 3.0) * 10) / 10;   // после последней фразы — ещё ~3 с титра
export const CX = 540, CY = 1000;   // центр камеры на экране: выше — виджеты
export const C = {
  bg: '#0B1220', slate: '#2C4068', north: '#2F63C4', south: '#D2382E', southCut: '#7C2A27',
  other: '#18274A', neutral: '#2B3A5E', accent: '#FFC531', ink: '#FFFFFF', fire: '#FF6A1A',
  sov: '#A8342D', sovHot: '#C93A30', fin: '#4F5869', neu: '#3A4358', sea: '#1A4A8C', peace: '#35503F', front: '#FF8A4C',
};
export const FONT = "'Montserrat', 'Arial Black', sans-serif";
// субтитры: false — убрать одной правкой
export const SUBS = true;
// 'flat' — плоская карта, основной вариант; 'relief' — объёмный рельеф и чистые цвета; 'full' — со всеми эффектами (текстуры, волны, отражения, частицы, небо)
export type Look = 'flat' | 'relief' | 'full';
export const LOOK = 'flat' as Look;
// true — после загрузки файла в public/portraits и public/photos
export const PORTRAITS: Record<string, boolean> = {kleist: true, rundstedt: true, reichenau: false};
export const PHOTOS: Record<string, boolean> = {tanks: false, blood: false, icemen: false, militia: false, street: false, free: false};
