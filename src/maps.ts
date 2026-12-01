import type { Topology } from './types.ts';

const HOME = 'https://nervure.benmacha.tn/maps/';
const loaded = new Map<string, Promise<Topology>>();

/**
 * Loads a map: `world`, `continents`, `continents/africa`, `countries/tn`, `france/departements`, `france/communes/75`.
 * `base` is where the files are; copy the `maps` folder to serve them yourself.
 */
export function loadMap(path: string, base: string = HOME): Promise<Topology> {
  const url = `${base.replace(/\/?$/, '/')}${path.replace(/^\/|\.json$/g, '')}.json`;
  const known = loaded.get(url);
  if (known) return known;
  const request = fetch(url).then((r) => {
    if (!r.ok) throw new Error(`nervure: no map "${path}" (HTTP ${String(r.status)})`);
    return r.json() as Promise<Topology>;
  });
  loaded.set(url, request);
  // A failed request may be tried again.
  request.catch(() => loaded.delete(url));
  return request;
}

export interface MapIndex {
  world: string[];
  continents: { path: string; name: string }[];
  countries: { path: string; code: string; name: string; name_fr: string; name_ar: string; regions: number }[];
  france: { path: string; name: string; code: string }[];
}
/** The list of every map. */
export const listMaps = (base?: string): Promise<MapIndex> => loadMap('index', base) as unknown as Promise<MapIndex>;
