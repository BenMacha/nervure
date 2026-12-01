import { pages, places } from '../.vitepress/data/maps.data';

const row = (p: ReturnType<typeof places>[number], names: boolean) => `| \`${p.id}\` | ${p.name} |${names ? ` ${p.name_fr ?? ''} | <span lang="ar" dir="rtl">${p.name_ar ?? ''}</span> |` : ''}`;
export default {
  paths: () => pages().map((p) => {
    const list = places(p.path); const names = p.kind !== 'france' && p.slug !== 'continents';
    const what = p.kind === 'country' ? (list.length > 1 ? `${list.length} regions` : 'its outline') : p.kind === 'france' ? `${list.length} ${p.slug === 'france-departments' ? 'departments' : p.slug === 'tunisia-delegations' ? 'delegations' : 'municipalities'}` : `${list.length} ${p.slug === 'continents' ? 'continents' : 'countries'}`;
    return {
      params: { slug: p.slug, source: `maps/${p.path}.json`, title: p.title, description: `${p.title} in SVG, with ${what}: names, codes, figures, zoom. Free, to use in React, Vue, Svelte, Angular or HTML, or to save as SVG and PNG.`, page: { path: p.path, name: p.name, projection: p.projection, places: list.slice(0, 400), slug: p.slug } },
      content: `${p.kind === 'country' ? `${p.name}${p.name_fr && p.name_fr !== p.name ? `, ${p.name_fr} in French` : ''}${p.name_ar ? `, <span lang="ar" dir="rtl">${p.name_ar}</span> in Arabic` : ''}. ` : ''}The map has ${what}. The figures on it are made up: give yours with the codes below.\n\n<MapPage :page="$params.page" />\n\n## ${p.kind === 'country' ? 'Regions and codes' : 'Places and codes'}\n\n| Code | Name |${names ? ' French | Arabic |' : ''}\n|---|---|${names ? '---|---|' : ''}\n${list.slice(0, 1200).map((x) => row(x, names)).join('\n')}\n\nSource: ${p.slug === 'tunisia-delegations' || p.slug === 'country-tunisia' ? 'OpenStreetMap contributors, by geoBoundaries, ODbL 1.0.' : p.kind === 'france' ? 'IGN and Insee, by geo.api.gouv.fr, Licence Ouverte 2.0.' : 'Natural Earth, public domain.'} Shapes are simplified for the screen.`,
    };
  }),
};
