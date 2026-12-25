import {geoPath, geoAlbersUsa} from 'd3-geo';
import {feature} from 'topojson-client';
import statesTopo from 'us-atlas/states-albers-10m.json';

const proj = geoAlbersUsa().scale(1300).translate([487.5, 305]);
export const project = (lon: number, lat: number): [number, number] => (proj([lon, lat]) as [number, number]) || [0, 0];

const gen = geoPath();
const SKIP = new Set(['02', '15', '72', '78']); // Аляска, Гавайи и т.п.
const FEATS: any[] = (feature(statesTopo as any, (statesTopo as any).objects.states) as any).features.filter((f: any) => !SKIP.has(String(f.id).padStart(2, '0')));
export const FEATURES = FEATS.map((f: any) => ({id: String(f.id).padStart(2, '0'), geom: f.geometry}));
export const STATES: {id: string; d: string}[] = (feature(statesTopo as any, (statesTopo as any).objects.states) as any).features
  .filter((f: any) => !SKIP.has(String(f.id).padStart(2, '0')))
  .map((f: any) => ({id: String(f.id).padStart(2, '0'), d: gen(f) as string}));

export const CITY: Record<string, [number, number]> = {
  washington: [-77.04, 38.9], richmond: [-77.43, 37.54], sumter: [-79.87, 32.75], bullrun: [-77.5, 38.81],
  shiloh: [-88.32, 35.15], antietam: [-77.74, 39.47], gettysburg: [-77.23, 39.83], vicksburg: [-90.88, 32.35],
  atlanta: [-84.39, 33.75], savannah: [-81.1, 32.08], appomattox: [-78.8, 37.38],
};
export const BLOCKADE: [number, number][] = [
  [-76.1, 36.7], [-75.2, 35.2], [-77.6, 33.6], [-79.6, 32.4], [-80.6, 31.2], [-80.9, 29.5], [-80.2, 27.5], [-79.7, 25.6], [-80.8, 24.5],
  [-83.3, 25.3], [-84.2, 27.5], [-85.5, 29.2], [-87.5, 29.9], [-89.0, 29.2], [-91.5, 28.7], [-94.0, 29.0], [-95.2, 28.7],
];
export const MISSISSIPPI: [number, number][] = [[-89.2, 37.0], [-89.9, 35.2], [-90.9, 33.5], [-90.9, 32.35], [-91.4, 31.0], [-90.4, 29.9]];
export const MARCH: [number, number][] = [[-84.39, 33.75], [-83.5, 33.3], [-82.6, 33.0], [-81.8, 32.5], [-81.1, 32.08]];
export const LEE_NORTH: [number, number][] = [[-78.6, 38.2], [-78.0, 39.0], [-77.6, 39.5], [-77.23, 39.83]];
export const RETREAT: [number, number][] = [[-77.5, 38.81], [-77.35, 38.88], [-77.04, 38.9]];
export const GRANT: [number, number][] = [[-77.9, 38.5], [-77.7, 38.3], [-77.5, 38.1], [-77.3, 37.65], [-77.4, 37.2]];
