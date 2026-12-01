import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(__dirname, '../../../maps');
const read = (p: string) => JSON.parse(readFileSync(`${root}/${p}.json`, 'utf8'));
const slug = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
export interface MapPageData { slug: string; path: string; kind: 'world' | 'continent' | 'country' | 'france'; title: string; name: string; name_fr: string; name_ar: string; code: string; continent: string; projection: string }

export function pages(): MapPageData[] {
  const index = read('index'); const extra = { name_fr: '', name_ar: '', code: '', continent: '' };
  const wide = new Set(['RU', 'US', 'CA', 'FR', 'NO', 'NZ', 'FJ', 'KI']);
  return [
    { ...extra, slug: 'world', path: 'world', kind: 'world', title: 'World map', name: 'World', name_fr: 'Monde', name_ar: 'العالم', projection: 'naturalEarth' },
    { ...extra, slug: 'continents', path: 'continents', kind: 'world', title: 'Map of the continents', name: 'Continents', projection: 'naturalEarth' },
    ...index.continents.map((c: { path: string; name: string }) => ({ ...extra, slug: slug(c.name), path: c.path, kind: 'continent', title: `Map of ${c.name}`, name: c.name, projection: c.name === 'Africa' || c.name === 'South America' ? 'mercator' : c.name === 'Antarctica' ? 'equirectangular' : 'conic' })),
    ...index.countries.map((c: Record<string, string>) => ({ slug: `country-${slug(c.name)}`, path: c.path, kind: 'country', title: `Map of ${c.name}`, name: c.name, name_fr: c.name_fr, name_ar: c.name_ar, code: c.code, continent: c.continent ?? 'Other places', projection: wide.has(c.code) ? 'equirectangular' : 'mercator' })),
    { ...extra, slug: 'france-departments', path: 'france/departements', kind: 'france', title: 'Map of the departments of France', name: 'Departments', projection: 'conic' },
    { ...extra, slug: 'tunisia-delegations', path: 'tunisia/delegations', kind: 'france', title: 'Map of the delegations of Tunisia', name: 'Tunisia, delegations', projection: 'mercator' },
    ...index.france.map((d: Record<string, string>) => ({ ...extra, slug: `france-municipalities-${d.code.toLowerCase()}-${slug(d.name)}`, path: d.path, kind: 'france', title: `Map of the municipalities of ${d.name}`, name: `${d.code} ${d.name}`, code: d.code, projection: 'mercator' })),
  ] as MapPageData[];
}
export function places(path: string): { id: string; name: string; name_fr?: string; name_ar?: string }[] {
  const t = read(path); const all = (Object.values(t.objects) as { geometries: { id: string; properties?: Record<string, string> }[] }[])[0].geometries;
  return all.map((g) => ({ id: String(g.id), name: g.properties?.name ?? String(g.id), name_fr: g.properties?.name_fr, name_ar: g.properties?.name_ar })).sort((a, b) => a.name.localeCompare(b.name));
}

declare const data: { pages: MapPageData[] };
export { data };
export default { load: () => ({ pages: pages() }) };
