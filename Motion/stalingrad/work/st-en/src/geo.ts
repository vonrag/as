import {geoPath, geoMercator} from 'd3-geo';
import {feature} from 'topojson-client';
import world from 'world-atlas/countries-50m.json';

export const MAP_W = 975, MAP_H = 1000;
export const proj = geoMercator().scale(3100).center([43, 48.5]).translate([MAP_W / 2, MAP_H / 2]).clipExtent([[0, 0], [MAP_W, MAP_H]]);
export const project = (lon: number, lat: number): [number, number] => {
  const p = geoMercator().scale(3100).center([43, 48.5]).translate([MAP_W / 2, MAP_H / 2])([lon, lat]);
  return (p as [number, number]) || [0, 0];
};
const gen = geoPath(proj);
const KEEP: Record<string, string> = {'643': 'ru', '804': 'ua', '112': 'by', '398': 'kz', '268': 'ge', '031': 'az', '051': 'am', '792': 'tr', '616': 'pl', '498': 'md', '642': 'ro'};
const all = (feature(world as any, (world as any).objects.countries) as any).features;
export const COUNTRIES: {id: string; d: string}[] = all
  .filter((f: any) => KEEP[String(f.id).padStart(3, '0')])
  .map((f: any) => ({id: KEEP[String(f.id).padStart(3, '0')], d: gen(f) as string}));
export const SOVIET = ['ru', 'ua', 'by', 'kz', 'ge', 'az', 'am'];

export const CITY: Record<string, [number, number]> = {
  stalingrad: [44.52, 48.72], mamayev: [44.537, 48.742], kalach: [43.5, 49.0], voronezh: [39.2, 51.7], kotelnikovo: [43.15, 47.63], rostov: [39.7, 47.2], oil: [43.0, 44.0],
};
// схематичные линии рек (приблизительно)
export const VOLGA: [number, number][] = [[51.5, 53.4], [50.1, 53.2], [48.8, 52.9], [47.6, 52.2], [46.5, 51.6], [46.0, 51.5], [46.0, 50.8], [45.6, 50.1], [45.0, 49.4], [44.55, 48.95], [44.5, 48.7], [44.55, 48.4], [44.9, 47.8], [45.4, 47.1], [46.2, 46.5], [47.1, 46.3], [48.0, 45.9], [49.0, 45.5]];
export const DON: [number, number][] = [[39.2, 51.7], [40.0, 50.4], [41.0, 49.9], [42.2, 49.8], [43.0, 49.4], [43.5, 49.0], [42.9, 48.3], [42.1, 47.65], [40.9, 47.5], [39.7, 47.2]];

// линия фронта: долгота на сетке широт (немцы к западу от линии)
export const FL = [55.5, 54, 52.5, 51.2, 50, 49, 48.2, 47.4, 46.5, 45.5, 44.5, 43.5, 42.5];
export const FRONTS = {
  F0: [37.2, 37.3, 37.5, 37.8, 37.5, 38.0, 38.5, 38.6, 38.2, 38.0, 37.8, 37.5, 37.5],   // июнь 1942
  F1: [37.0, 37.2, 37.6, 39.2, 40.2, 40.8, 40.8, 39.7, 39.0, 38.5, 38.5, 38.5, 38.5],   // 17 июля
  F2: [37.0, 37.2, 38.0, 39.2, 41.0, 44.4, 43.9, 42.9, 41.8, 40.5, 40.2, 40.5, 40.5],   // 23 августа
  F3: [37.0, 37.2, 38.0, 39.2, 41.2, 44.5, 44.8, 44.5, 44.0, 44.0, 44.2, 44.0, 44.0],   // ноябрь (максимум)
  F4: [37.0, 37.2, 38.0, 38.8, 39.6, 40.5, 41.4, 42.6, 43.0, 42.8, 42.0, 41.0, 41.0],   // конец декабря
  F5: [37.0, 37.2, 38.0, 38.4, 38.8, 39.2, 39.4, 39.6, 39.5, 38.5, 38.5, 40.0, 40.0],   // февраль 1943
};
// участок города (западный берег Волги): граница с рекой и западный край
export const CITY_LATS = [48.96, 48.88, 48.80, 48.72, 48.64, 48.56, 48.48, 48.40];
export const CITY_E = [44.55, 44.53, 44.52, 44.51, 44.52, 44.54, 44.56, 44.58];
export const CITY_W = CITY_E.map(e => e - 0.3);
export const POCKET = {c: [43.8, 48.8] as [number, number], rx: 0.85, ry: 0.5};
export const URAN_N: [number, number][] = [[42.6, 50.2], [43.2, 49.6], [43.5, 49.0]];
export const URAN_S: [number, number][] = [[44.6, 47.3], [44.0, 48.0], [43.5, 49.0]];
export const BLITZ_N: [number, number][] = [[40.4, 49.8], [42.4, 49.5], [44.4, 49.2]];
export const BLITZ_S: [number, number][] = [[41.2, 46.9], [43.0, 47.7], [44.2, 48.4]];
export const MANSTEIN: [number, number][] = [[43.15, 47.63], [43.45, 47.95], [43.6, 48.2]];
export const SQUEEZE: [number, number][][] = [
  [[41.8, 49.3], [42.6, 48.95], [43.3, 48.8]], [[43.3, 50.0], [43.7, 49.4], [43.9, 48.9]],
  [[42.4, 47.8], [43.0, 48.2], [43.5, 48.6]], [[45.0, 47.8], [44.5, 48.2], [44.1, 48.5]],
];
