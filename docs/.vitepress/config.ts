import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitepress';
import { groups } from './data/catalog';
import { categories as iconFamilies, icons as iconSet } from '../../packages/icons/src/index.ts';
import pkg from '../../package.json';
import { dateUses } from '../datetime/uses.ts';

const description = 'Open source SVG charts, maps, diagrams and dashboards for React, Next.js, Vue, Svelte, Angular, Symfony, Laravel and plain HTML. MIT.';
const url = 'https://nervurejs.github.io';
const person = { '@type': 'Person', name: 'Ali Ben Macha', url: 'https://benmacha.tn' };
const datetime = (file: string) => fileURLToPath(new URL(`../../packages/datetime/src/${file}`, import.meta.url));
const icons = (file: string) => fileURLToPath(new URL(`../../packages/icons/src/${file}`, import.meta.url));
/** Sections with an image of their own when shared: docs/public/og/<section>.png. */
const ogSections = ['maps', 'icons', 'datetime', 'dashboards', 'guide', 'compare', 'ai'];
const clean = (path: string) => path.replace(/(^|\/)index\.md$/, '$1').replace(/\.md$/, '');

export default defineConfig({
  title: 'nervure',
  titleTemplate: ':title | nervure charts',
  description,
  lang: 'en',
  cleanUrls: true,
  lastUpdated: true,
  // Files of the repository, linked from the pages that include them
  ignoreDeadLinks: [/AGENTS/, /CODE_OF_CONDUCT/, /SECURITY/, /LICENSE/],
  // The README of the map files in public/ is not a page; the playground only sends to the editor
  srcExclude: ['public/**'],
  sitemap: { hostname: url, transformItems: (items) => items.filter((i) => !/^playground$/.test(i.url)) },
  vite: {
    build: { chunkSizeWarningLimit: 900 },
    // The icons are read from their folder, not from npm: the site shows the code of the branch
    resolve: {
      alias: [
        { find: /^@nervure\/icons$/, replacement: icons('index.ts') },
        { find: /^@nervure\/icons\/vue$/, replacement: icons('vue.ts') },
        { find: /^@nervure\/datetime$/, replacement: datetime('index.ts') },
        { find: /^@nervure\/datetime\/vue$/, replacement: datetime('vue.ts') },
      ],
    },
  },
  head: [
    ['link', { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }],
    ['link', { rel: 'alternate', type: 'text/plain', href: '/llms.txt', title: 'nervure for AI assistants' }],
    ['meta', { name: 'theme-color', content: '#0c3b34' }],
    ['meta', { property: 'og:type', content: 'website' }],
    ['meta', { property: 'og:site_name', content: 'nervure' }],
    ['meta', { property: 'og:image:width', content: '1200' }],
    ['meta', { property: 'og:image:height', content: '630' }],
    ['meta', { name: 'twitter:card', content: 'summary_large_image' }],
    ['meta', { name: 'author', content: 'Ali Ben Macha' }],
  ],
  transformPageData(page) {
    const p = page.params;
    if (p?.title) { page.title = page.relativePath.startsWith('maps/') ? `${p.title} in SVG` : p.title; page.description = p.description; }
    const path = clean(page.relativePath);
    const title = page.frontmatter.titleTemplate === false ? page.title : `${page.title} | nervure ${path.startsWith('icons/') ? 'icons' : path.startsWith('datetime/') ? 'date picker' : 'charts'}`;
    // The image of a chart is its own; the other sections have one each (scripts/og.mjs draws them)
    const section = path.split('/')[0];
    const image = `${url}/og/${path.startsWith('charts/') && path !== 'charts/' ? `chart-${path.slice(7)}` : ogSections.includes(section) ? section : 'nervure'}.png`;
    const crumbs = path.split('/').filter(Boolean);
    const data: object[] = [{ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'nervure', item: `${url}/` }, ...crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 2, name: i === crumbs.length - 1 ? page.title : c, item: `${url}/${crumbs.slice(0, i + 1).join('/')}${i < crumbs.length - 1 ? '/' : ''}` }))] }];
    if (!path) data.push({ '@context': 'https://schema.org', '@type': 'SoftwareSourceCode', name: 'nervure', description, url, codeRepository: 'https://github.com/nervurejs/nervure', programmingLanguage: 'TypeScript', runtimePlatform: 'Web', license: 'https://opensource.org/licenses/MIT', image: `${url}/og/nervure.png`, author: person });
    else if (path === 'datetime/') data.push({ '@context': 'https://schema.org', '@type': 'SoftwareSourceCode', name: '@nervure/datetime', description: page.description, url: `${url}/datetime/`, codeRepository: 'https://github.com/nervurejs/nervure/tree/main/packages/datetime', programmingLanguage: 'TypeScript', runtimePlatform: 'Web browser', license: 'https://opensource.org/licenses/MIT', author: person, keywords: 'date picker, date range picker, datetime picker, time zone, quarter picker, month picker, week picker, period picker' });
    else if (p?.title && (path.startsWith('charts/') || path.startsWith('icons/') || path.startsWith('datetime/'))) data.push({ '@context': 'https://schema.org', '@type': 'TechArticle', headline: page.title, description: page.description, image, author: person, isPartOf: { '@type': 'WebSite', name: 'nervure', url } });
    page.frontmatter.head = [...(page.frontmatter.head ?? []),
      ['link', { rel: 'canonical', href: `${url}/${path}` }], ['meta', { property: 'og:url', content: `${url}/${path}` }], ['meta', { property: 'og:title', content: title }], ['meta', { property: 'og:description', content: page.description || description }], ['meta', { property: 'og:image', content: image }], ['meta', { property: 'og:image:alt', content: title }], ['meta', { name: 'twitter:title', content: title }], ['meta', { name: 'twitter:description', content: page.description || description }], ['meta', { name: 'twitter:image', content: image }], ['meta', { name: 'twitter:image:alt', content: title }],
      ...data.map((d): [string, Record<string, string>, string] => ['script', { type: 'application/ld+json' }, JSON.stringify(d)]),
    ];
  },
  themeConfig: {
    logo: { light: '/wordmark.svg', dark: '/wordmark-dark.svg', alt: 'nervure' },
    search: { provider: 'local', options: { _render(src, env, md) { const html = md.render(src, env); return env.relativePath?.startsWith('maps/') ? html.split('<h2')[0] : html; } } },
    nav: [{ text: 'Charts', link: '/charts/' }, { text: 'Dashboards', link: '/dashboards/' }, { text: 'Maps', link: '/maps/' }, { text: 'Icons', link: '/icons/' }, { text: 'Dates', link: '/datetime/' }, { text: 'Editor', link: '/editor' }, { text: 'Guide', link: '/guide/install' }, { text: 'AI', link: '/ai/' }, { text: 'Compare', link: '/compare/' }, { text: 'API', link: '/api' },
      // the version of package.json, so the bar follows each release
      {
        text: `v${pkg.version}`,
        items: [
          { text: 'Changelog', link: '/changelog' },
          { text: 'Releases on GitHub', link: 'https://github.com/nervurejs/nervure/releases' },
          { text: 'npm', link: 'https://www.npmjs.com/package/nervure' },
        ],
      },
    ],
    sidebar: {
      '/datetime/': [
        { text: 'Date and time picker', items: [{ text: 'Examples', link: '/datetime/' }, { text: 'Guide', link: '/datetime/guide' }, { text: 'Compared with other pickers', link: '/datetime/compare' }] },
        { text: 'By use', items: dateUses.map((u) => ({ text: u.menu, link: `/datetime/${u.slug}` })) },
      ],
      '/icons/': [
        { text: 'Icons', items: [{ text: 'Every icon', link: '/icons/' }, { text: 'Guide', link: '/icons/guide' }, { text: 'Compared with other sets', link: '/icons/compare/' }] },
        ...iconFamilies.map((f) => ({ text: f.name, collapsed: true, items: Object.values(iconSet).filter((i) => i.category === f.id).map((i) => ({ text: i.name, link: `/icons/${i.name}` })) })),
      ],
      '/charts/': groups.map((g) => ({ text: g.name, collapsed: true, items: g.entries.map((e) => ({ text: e.title, link: `/charts/${e.id}` })) })),
      '/maps/': [{ text: 'Maps', items: [{ text: 'Every map', link: '/maps/' }, { text: 'World', link: '/maps/world' }, { text: 'Continents', link: '/maps/continents' }, { text: 'True size', link: '/maps/true-size' }, { text: 'French departments', link: '/maps/france-departments' }, { text: 'How maps work', link: '/guide/maps' }] }],
      '/': [
        { text: 'Start', items: [{ text: 'Install', link: '/guide/install' }, { text: 'First chart', link: '/guide/start' }, { text: 'Frameworks', link: '/guide/frameworks' }, { text: 'Symfony and Laravel', link: '/guide/symfony-laravel' }, { text: 'CDN and plain HTML', link: '/guide/cdn' }, { text: 'Size and lazy loading', link: '/guide/size' }] },
        { text: 'Look', items: [{ text: 'Colours', link: '/guide/colours' }, { text: 'CSS', link: '/guide/css' }, { text: 'Figures', link: '/guide/figures' }, { text: 'Zoom', link: '/guide/zoom' }, { text: 'Labels and notes', link: '/guide/labels' }, { text: 'Series and bars', link: '/guide/series' }, { text: 'Axes', link: '/guide/axes' }, { text: 'Lines, gaps and segments', link: '/guide/lines' }, { text: 'Animation', link: '/guide/animation' }, { text: 'Accessibility', link: '/guide/accessibility' }] },
        { text: 'Data', items: [{ text: 'Live data', link: '/guide/live' }, { text: 'Time axis', link: '/guide/time' }, { text: 'Linked charts', link: '/guide/linked' }, { text: 'Events', link: '/guide/events' }, { text: 'Tooltip', link: '/guide/tooltip' }, { text: 'Legend', link: '/guide/legend' }, { text: 'Plugins', link: '/guide/plugins' }, { text: 'Server side', link: '/guide/server' }, { text: 'Mermaid', link: '/guide/mermaid' }, { text: '3D charts', link: '/guide/3d' }, { text: 'Theme charts', link: '/guide/themes' }, { text: 'Maps', link: '/guide/maps' }, { text: 'Dashboards', link: '/guide/dashboards' }, { text: 'Dashboard templates', link: '/dashboards/' }, { text: 'Export', link: '/guide/export' }, { text: 'Your own chart', link: '/guide/custom' }] },
        { text: 'Project', items: [{ text: 'API', link: '/api' }, { text: 'Compare', link: '/compare/' }, { text: 'Roadmap', link: '/roadmap' }, { text: 'AI assistants', link: '/ai/' }, { text: 'Contribute', link: '/contribute' }, { text: 'Logo', link: '/logo' }, { text: 'Changelog', link: '/changelog' }] },
      ],
    },
    socialLinks: [{ icon: 'github', link: 'https://github.com/nervurejs/nervure' }, { icon: 'npm', link: 'https://www.npmjs.com/package/nervure' }],
    // Pages made from a template open what they are made of: the code of the chart, the file of the map
    editLink: {
      pattern: ({ relativePath, params }) =>
        params?.source
          ? `https://github.com/nervurejs/nervure/${String(params.source).endsWith('.json') ? 'blob' : 'edit'}/dev/${params.source}`
          : `https://github.com/nervurejs/nervure/edit/dev/docs/${relativePath}`,
    },
    footer: { message: 'MIT License. <a href="https://github.com/sponsors/BenMacha">Sponsor</a> <a href="/sitemap">Sitemap</a> <a href="#cookies">Cookies</a>', copyright: '© <a href="https://benmacha.tn">Ali Ben Macha</a>' },
  },
});
