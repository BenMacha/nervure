import { readdirSync, readFileSync } from 'node:fs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { topoFeatures } from '../src/geo/features.ts';
import { createChart } from '../src/index.ts';
import { listMaps, loadMap } from '../src/maps.ts';
import type { Topology } from '../src/types.ts';

const root = new URL('../maps/', import.meta.url).pathname;
const files = (dir = ''): string[] =>
  readdirSync(root + dir, { withFileTypes: true }).flatMap((f) =>
    f.isDirectory() ? files(`${dir}${f.name}/`) : [`${dir}${f.name}`],
  );
const read = (path: string) => readFileSync(`${root}${path}`, 'utf8');
const map = (path: string) => JSON.parse(read(`${path}.json`)) as Topology;
afterEach(() => {
  document.body.replaceChildren();
  vi.unstubAllGlobals();
});

describe('map files', () => {
  it('have one Palestine, and no other name for it', () => {
    for (const f of files()) expect(read(f), f).not.toMatch(/isra[eë]l|إسرائيل/i);
    for (const p of ['world', 'continents/asia']) {
      const found = topoFeatures(map(p)).filter((f) => f.id === 'PS');
      expect(found).toHaveLength(1);
      expect(found[0].properties?.name).toBe('Palestine');
      expect(topoFeatures(map(p)).some((f) => f.id === 'IL')).toBe(false);
    }
    expect(
      topoFeatures(map('countries/ps'))
        .map((f) => String(f.id))
        .every((id) => id.startsWith('PS-')),
    ).toBe(true);
  });
  it('are all listed, with an id and a name for each place', () => {
    const index = JSON.parse(read('index.json')) as Awaited<ReturnType<typeof listMaps>>;
    expect(index.countries.length).toBeGreaterThan(200);
    expect(index.france).toHaveLength(101);
    for (const m of [...index.countries, ...index.continents])
      for (const f of topoFeatures(map(m.path))) {
        expect(f.id, m.path).toBeTruthy();
        expect(f.properties?.name, m.path).toBeTruthy();
      }
  });
  it('are drawn', () => {
    for (const [p, projection] of [
      ['world', 'naturalEarth'],
      ['world', 'orthographic'],
      ['countries/tn', 'conic'],
      ['france/communes/75', 'mercator'],
    ] as const) {
      const host = document.createElement('div');
      const c = createChart(host, { type: 'map', geo: map(p), projection, zoom: true }, { animation: false });
      expect(c.svg.outerHTML).not.toMatch(/NaN|Infinity|undefined/);
      expect(c.svg.querySelectorAll('[data-part="series"] path').length).toBeGreaterThan(15);
    }
  });
});

it('loads a map once, and again after a failure', async () => {
  const fetch = vi
    .fn()
    .mockResolvedValueOnce({ ok: false, status: 404 })
    .mockResolvedValue({ ok: true, json: async () => ({ type: 'Topology' }) });
  vi.stubGlobal('fetch', fetch);
  await expect(loadMap('nope', '/m')).rejects.toThrow(/404/);
  await loadMap('nope', '/m');
  await loadMap('/nope.json', '/m/');
  expect(fetch).toHaveBeenCalledTimes(2);
  expect(fetch.mock.calls[0][0]).toBe('/m/nope.json');
});
