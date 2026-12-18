import {geoPath, geoMercator} from 'd3-geo';
import {feature} from 'topojson-client';
import world from 'world-atlas/countries-50m.json';

export const MAP_W = 975, MAP_H = 1000;
const mk = () => geoMercator().scale(1000).center([-55, -47]).translate([MAP_W / 2, MAP_H / 2]);
export const proj = mk().clipExtent([[0, 0], [MAP_W, MAP_H]]);
const P0 = mk();
export const project = (lon: number, lat: number): [number, number] => (P0([lon, lat]) as [number, number]) || [0, 0];
const gen = geoPath(proj);
const KEEP: Record<string, string> = {'032': 'ar', '152': 'cl', '858': 'uy', '076': 'br', '238': 'fk', '239': 'gs', '010': 'aq'};
const all = (feature(world as any, (world as any).objects.countries) as any).features;
export const COUNTRIES: {id: string; d: string}[] = all
  .filter((f: any) => KEEP[String(f.id).padStart(3, '0')])
  .map((f: any) => ({id: KEEP[String(f.id).padStart(3, '0')], d: gen(f) as string}));

// ключевые точки (lon, lat)
export const PL = {
  stanley: [-57.85, -51.70] as [number, number],
  sanCarlos: [-59.05, -51.50] as [number, number],
  gooseGreen: [-58.97, -51.82] as [number, number],
  fitzroy: [-58.25, -51.80] as [number, number],
  hills: [-58.1, -51.68] as [number, number],
  southGeorgia: [-36.5, -54.28] as [number, number],
  belgrano: [-61.5, -55.4] as [number, number],
  sheffield: [-56.9, -53.07] as [number, number],
  buenosAires: [-58.4, -34.6] as [number, number],
  rioGrande: [-67.7, -53.8] as [number, number],
  gallegos: [-69.2, -51.6] as [number, number],
  deseado: [-65.9, -47.75] as [number, number],
  ushuaia: [-68.3, -54.8] as [number, number],
};
// пути (lon, lat)
export const ARG_LANDING: [number, number][] = [[-65.9, -47.75], [-62.5, -49.6], [-59.5, -51.0], [-58.05, -51.65]];
export const TASK_FORCE: [number, number][] = [[-28.5, -26.5], [-36, -33], [-44, -40], [-52, -47.5], [-56.5, -50.6], [-57.7, -51.6]];
export const TF_SG: [number, number][] = [[-30, -34], [-34.5, -48.5], [-36.3, -54.1]];
export const BELGRANO_P: [number, number][] = [[-67.5, -55.2], [-64.0, -55.4], [-61.5, -55.4]];
export const TF_LANDING: [number, number][] = [[-56.5, -51.2], [-58.5, -51.2], [-59.0, -51.45]];
export const MARCH_1: [number, number][] = [[-59.05, -51.5], [-58.99, -51.7], [-58.97, -51.82]];
export const MARCH_2: [number, number][] = [[-58.97, -51.82], [-58.5, -51.8], [-58.2, -51.78], [-58.0, -51.7]];
export const MARCH_N: [number, number][] = [[-59.05, -51.5], [-58.7, -51.55], [-58.3, -51.62], [-58.1, -51.68]];

// градусная сетка (каждые 10°)
export const GRAT: string[] = (() => {
  const out: string[] = [];
  for (let lon = -90; lon <= -20; lon += 10) out.push('M' + [-70, -65, -60, -55, -50, -45, -40, -35, -30, -25, -20].map(la => project(lon, la)).map(p => p.join(',')).join(' L'));
  for (let lat = -70; lat <= -20; lat += 10) out.push('M' + [-90, -80, -70, -60, -50, -40, -30, -20].map(lo => project(lo, lat)).map(p => p.join(',')).join(' L'));
  return out;
})();
