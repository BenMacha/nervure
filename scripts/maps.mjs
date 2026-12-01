// Builds maps/ from open data. Run by hand: node scripts/maps.mjs <folder of the sources>
// Natural Earth (public domain): ne_110m_admin_0_countries, ne_50m_admin_0_countries, ne_10m_admin_1_states_provinces
// geo.api.gouv.fr (IGN and Insee, Licence Ouverte 2.0): French departments and municipalities, fetched here
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import mapshaper from 'mapshaper';

const source = process.argv[2];
const out = new URL('../maps/', import.meta.url).pathname;
const read = (name) => JSON.parse(readFileSync(`${source}/${name}.geojson`, 'utf8'));
const slug = (text) =>
  text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

/** One country, one name: the two areas of the sources are drawn as one. */
const PALESTINE = {
  id: 'PS',
  iso3: 'PSE',
  name: 'Palestine',
  name_fr: 'Palestine',
  name_ar: 'فلسطين',
  continent: 'Asia',
  subregion: 'Western Asia',
};
const isPalestine = (a3) => a3 === 'ISR' || a3 === 'PSX' || a3 === 'PSE';

const country = (f) => {
  const p = f.properties;
  const own = {
    id: p.ISO_A2_EH === '-99' ? p.ADM0_A3 : p.ISO_A2_EH,
    iso3: p.ADM0_A3,
    name: p.NAME_EN,
    name_fr: p.NAME_FR,
    name_ar: p.NAME_AR,
    continent: p.CONTINENT,
    subregion: p.SUBREGION,
  };
  return { type: 'Feature', properties: isPalestine(p.ADM0_A3) ? { ...PALESTINE } : own, geometry: f.geometry };
};
const region = (f) => {
  const p = f.properties;
  const name = p.name_en || p.name || p.iso_3166_2;
  const id = isPalestine(p.adm0_a3) ? p.iso_3166_2.replace(/^IL-/, 'PS-') : p.iso_3166_2;
  return {
    type: 'Feature',
    properties: { id, name, name_fr: p.name_fr || name, name_ar: p.name_ar || name },
    geometry: f.geometry,
  };
};

/** Simplifies without opening gaps between neighbours, and writes TopoJSON. */
async function write(path, features, { keep, by, precision = 0.001 }) {
  const steps = [
    by
      ? `-dissolve2 ${by} copy-fields=${Object.keys(features[0].properties)
          .filter((k) => k !== by)
          .join(',')}`
      : '',
    `-simplify ${keep} weighted keep-shapes`,
    '-clean',
    `-o out.json format=topojson id-field=id precision=${precision}`,
  ]
    .filter(Boolean)
    .join(' ');
  const r = await mapshaper.applyCommands(`-i in.json ${steps}`, {
    'in.json': JSON.stringify({ type: 'FeatureCollection', features: features.filter((f) => f.geometry) }),
  });
  const file = `${out}${path}.json`;
  mkdirSync(file.slice(0, file.lastIndexOf('/')), { recursive: true });
  writeFileSync(file, r['out.json']);
  return Buffer.byteLength(r['out.json']);
}

/** Tunisia has 24 governorates; the world source has 23 of them, and no delegations. */
const tunisia = (level) => JSON.parse(readFileSync(`${source}/tun${level}.geojson`, 'utf8')).features;

const index = { world: [], continents: [], countries: [], france: [] };

const small = read('ne_110m_admin_0_countries').features.map(country);
await write('world', small, { keep: '100%', by: 'id', precision: 0.01 });
await write(
  'continents',
  small
    .filter((f) => !f.properties.continent.startsWith('Seven'))
    .map((f) => ({ ...f, properties: { id: slug(f.properties.continent), name: f.properties.continent } })),
  { keep: '100%', by: 'id', precision: 0.01 },
);
index.world = ['world', 'continents'];

const medium = read('ne_50m_admin_0_countries').features.map(country);
for (const name of [...new Set(medium.map((f) => f.properties.continent))]
  .filter((c) => !c.startsWith('Seven'))
  .sort()) {
  await write(
    `continents/${slug(name)}`,
    medium.filter((f) => f.properties.continent === name),
    { keep: '45%', by: 'id', precision: 0.01 },
  );
  index.continents.push({ path: `continents/${slug(name)}`, name });
}

const byCountry = new Map();
for (const f of read('ne_10m_admin_1_states_provinces').features) {
  const key = isPalestine(f.properties.adm0_a3) ? 'PS' : f.properties.iso_a2;
  if (!/^[A-Z]{2}$/.test(key)) continue;
  byCountry.set(key, [...(byCountry.get(key) ?? []), f]);
}
const names = new Map(medium.map((f) => [f.properties.id, f.properties]));
byCountry.delete('TN');
const arabic = { 'TN-12': 'أريانة' };
const known = new Map(
  read('ne_10m_admin_1_states_provinces').features.map((f) => [f.properties.iso_3166_2, f.properties]),
);
const governorates = tunisia(1).map((f) => {
  const { shapeISO: id, shapeName: name } = f.properties;
  return {
    type: 'Feature',
    properties: { id, name, name_fr: name, name_ar: known.get(id)?.name_ar ?? arabic[id] },
    geometry: f.geometry,
  };
});
await write('countries/tn', governorates, { keep: '100%' });
index.countries.push({
  path: 'countries/tn',
  code: 'TN',
  name: 'Tunisia',
  name_fr: 'Tunisie',
  name_ar: 'تونس',
  regions: governorates.length,
});
const delegations = tunisia(2).map((f, i) => ({
  type: 'Feature',
  properties: { id: `D${i + 1}`, name: f.properties.shapeName, name_ar: f.properties.shapeName },
  geometry: f.geometry,
}));
await write('tunisia/delegations', delegations, { keep: '70%' });
byCountry.set('TN', []);
for (const [code, features] of [...byCountry].sort()) {
  if (!features.length) continue;
  // About 30 kB each: large countries are simplified more.
  const points = features.reduce((t, f) => t + JSON.stringify(f.geometry?.coordinates ?? []).length / 22, 0);
  const keep = `${Math.max(2, Math.min(100, (2600 / points) * 100)).toFixed(1)}%`;
  await write(`countries/${code.toLowerCase()}`, features.map(region), { keep });
  const n = names.get(code);
  index.countries.push({
    path: `countries/${code.toLowerCase()}`,
    code,
    name: n?.name ?? code,
    name_fr: n?.name_fr ?? code,
    name_ar: n?.name_ar ?? code,
    regions: features.length,
  });
}

const fr = async (path) => {
  const r = await fetch(`https://geo.api.gouv.fr/${path}`);
  if (!r.ok) throw new Error(`${path}: ${r.status}`);
  return r.json();
};
// Small places have no regions in the source: their outline is their map.
for (const f of medium) {
  const n = f.properties;
  if (!/^[A-Z]{2}$/.test(n.id) || byCountry.has(n.id)) continue;
  byCountry.set(n.id, []);
  const shape = { ...f, properties: { id: n.id, name: n.name, name_fr: n.name_fr, name_ar: n.name_ar } };
  await write(`countries/${n.id.toLowerCase()}`, [shape], { keep: '100%' });
  index.countries.push({
    path: `countries/${n.id.toLowerCase()}`,
    code: n.id,
    name: n.name,
    name_fr: n.name_fr,
    name_ar: n.name_ar,
    regions: 1,
  });
}
for (const c of index.countries) {
  const n = names.get(c.code);
  if (n) Object.assign(c, { iso3: n.iso3, continent: n.continent, subregion: n.subregion });
}
index.countries.sort((a, b) => a.name.localeCompare(b.name));

const departments = await fr('departements?fields=nom,code,codeRegion');
const outlines = [];
for (const d of departments) {
  const { features } = await fr(`departements/${d.code}/communes?format=geojson&geometry=contour&fields=nom,code`);
  const towns = features.map((f) => ({
    type: 'Feature',
    properties: { id: f.properties.code, name: f.properties.nom },
    geometry: f.geometry,
  }));
  await write(`france/communes/${d.code.toLowerCase()}`, towns, { keep: '9%', precision: 0.001 });
  index.france.push({ path: `france/communes/${d.code.toLowerCase()}`, name: d.nom, code: d.code });
  // The outline of a department is the union of its municipalities.
  const r = await mapshaper.applyCommands('-i in.json -dissolve2 -simplify 2.5% weighted keep-shapes -o out.json', {
    'in.json': JSON.stringify({ type: 'FeatureCollection', features: towns }),
  });
  const shape = JSON.parse(r['out.json']);
  const geometry = shape.geometries?.[0] ?? shape.features[0].geometry;
  outlines.push({ type: 'Feature', properties: { id: d.code, name: d.nom, region: d.codeRegion }, geometry });
}
await write(
  'france/departements',
  outlines.filter((f) => f.properties.id.length === 2),
  { keep: '100%' },
);
await write(
  'france/departements-outre-mer',
  outlines.filter((f) => f.properties.id.length === 3),
  { keep: '100%' },
);

writeFileSync(`${out}index.json`, JSON.stringify(index));
console.log(Object.fromEntries(Object.entries(index).map(([k, v]) => [k, v.length])));
