import {geoPath, geoMercator} from 'd3-geo';
import {feature} from 'topojson-client';
import world from 'world-atlas/countries-50m.json';

export const MAP_W = 975, MAP_H = 1000;
export const proj = geoMercator().scale(2292).center([108, 15.5]).translate([MAP_W / 2, MAP_H / 2]);
export const project = (lon: number, lat: number): [number, number] => (proj([lon, lat]) as [number, number]) || [0, 0];

const gen = geoPath(proj);
// ISO numeric id → название
const KEEP: Record<string, string> = {
  '704': 'vn', '418': 'la', '116': 'kh', '764': 'th', '156': 'cn', '104': 'mm', '458': 'my', '608': 'ph', '360': 'id', '096': 'bn', '626': 'tl', '050': 'bd', '356': 'in',
};
const all = (feature(world as any, (world as any).objects.countries) as any).features;
export const COUNTRIES: {id: string; d: string}[] = all
  .filter((f: any) => KEEP[String(f.id).padStart(3, '0')])
  .map((f: any) => ({id: KEEP[String(f.id).padStart(3, '0')], d: gen(f) as string}));
export const Y17 = project(106, 17)[1]; // 17-я параллель (линия раздела)

export const CITY: Record<string, [number, number]> = {
  hanoi: [105.85, 21.03], hue: [107.59, 16.46], danang: [108.2, 16.06], khesanh: [106.73, 16.63], saigon: [106.7, 10.78],
  dienbienphu: [103.02, 21.39], tonkin: [107.8, 19.8], haiphong: [106.68, 20.86], dmz: [107.0, 17.0],
};
// тропа Хо Ши Мина: Север → Лаос → Камбоджа → Юг (упрощённо)
export const TRAIL: [number, number][] = [
  [105.6, 18.3], [105.0, 17.6], [105.9, 16.8], [106.4, 16.0], [106.7, 15.0], [107.1, 14.2], [106.8, 13.2], [106.4, 12.2], [106.3, 11.4],
];
export const NORTH_BOMB: [number, number][] = [
  [105.85, 21.03], [106.68, 20.86], [105.6, 19.8], [105.9, 18.7], [106.2, 17.9], [106.9, 17.2], [105.4, 20.4], [104.0, 21.2],
];
export const DANANG_LAND: [number, number][] = [[111.2, 16.8], [109.6, 16.2], [108.2, 16.06]];
export const TET_CITIES: [number, number][] = [
  [106.7, 10.78], [107.59, 16.46], [108.2, 16.06], [109.2, 13.8], [109.0, 12.25], [105.8, 10.0], [106.0, 11.2], [107.0, 10.3],
  [108.4, 11.9], [108.0, 12.7], [106.3, 10.6], [105.3, 10.1], [107.2, 11.5], [108.9, 15.1], [109.2, 13.1], [105.5, 9.2], [106.4, 10.4], [107.5, 10.5],
];
export const WITHDRAW: [number, number][] = [[107.4, 14.0], [109.6, 14.2], [112.0, 14.4]];
export const FINAL_PUSH: [number, number][] = [[107.59, 16.46], [108.0, 14.0], [107.2, 12.2], [106.7, 10.78]];
