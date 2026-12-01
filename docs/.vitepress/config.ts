import { defineConfig } from 'vitepress';
import { examples } from './theme/examples';

const description = 'Animated SVG charts for JavaScript, TypeScript, React, Next.js, Vue, Nuxt, Svelte, Angular and plain HTML. Open source, MIT.';
const url = 'https://nervure.benmacha.tn';

export default defineConfig({
  title: 'nervure',
  description,
  lang: 'en',
  cleanUrls: true,
  lastUpdated: true,
  sitemap: { hostname: url },
  head: [
    ['link', { rel: 'icon', type: 'image/svg+xml', href: '/logo.svg' }],
    ['meta', { name: 'theme-color', content: '#2a9d8f' }],
    ['meta', { property: 'og:type', content: 'website' }],
    ['meta', { property: 'og:site_name', content: 'nervure' }],
    ['meta', { property: 'og:image', content: `${url}/preview.png` }],
    ['meta', { name: 'twitter:card', content: 'summary_large_image' }],
    ['meta', { name: 'author', content: 'Ali Ben Macha' }],
    ['script', { type: 'application/ld+json' }, JSON.stringify({ '@context': 'https://schema.org', '@type': 'SoftwareSourceCode', name: 'nervure', description, url, codeRepository: 'https://github.com/BenMacha/nervure', programmingLanguage: 'TypeScript', license: 'https://opensource.org/licenses/MIT', image: `${url}/preview.png`, author: { '@type': 'Person', name: 'Ali Ben Macha', url: 'https://benmacha.tn' } })],
  ],
  transformPageData(page) {
    if (page.params?.title) { page.title = `${page.params.title} chart`; page.description = `${page.params.text} Live examples and code.`; }
    const path = page.relativePath.replace(/(index)?\.md$/, '');
    const title = page.frontmatter.layout === 'home' ? 'nervure, animated SVG charts' : `${page.title} | nervure`;
    page.frontmatter.head = [
      ...(page.frontmatter.head ?? []),
      ['link', { rel: 'canonical', href: `${url}/${path}` }],
      ['meta', { property: 'og:url', content: `${url}/${path}` }],
      ['meta', { property: 'og:title', content: title }],
      ['meta', { property: 'og:description', content: page.description || description }],
    ];
  },
  themeConfig: {
    logo: '/logo.svg',
    search: { provider: 'local' },
    nav: [
      { text: 'Guide', link: '/guide/install' }, { text: 'Charts', link: '/charts/lines' }, { text: 'Live data', link: '/guide/live' },
      { text: 'Playground', link: '/playground' }, { text: 'API', link: '/api' },
    ],
    sidebar: [
      { text: 'Start', items: [{ text: 'Install', link: '/guide/install' }, { text: 'First chart', link: '/guide/start' }, { text: 'Frameworks', link: '/guide/frameworks' }, { text: 'CDN and plain HTML', link: '/guide/cdn' }] },
      { text: 'Use', items: [{ text: 'Colours', link: '/guide/colours' }, { text: 'Labels and notes', link: '/guide/labels' }, { text: 'Live data', link: '/guide/live' }, { text: 'Server side', link: '/guide/server' }, { text: 'Export', link: '/guide/export' }, { text: 'Accessibility', link: '/guide/accessibility' }] },
      { text: 'Charts', items: examples.map((e) => ({ text: e.title, link: `/charts/${e.id}` })) },
      { text: 'More', items: [{ text: 'Playground', link: '/playground' }, { text: 'API', link: '/api' }, { text: 'Changelog', link: '/changelog' }] },
    ],
    socialLinks: [{ icon: 'github', link: 'https://github.com/BenMacha/nervure' }],
    editLink: { pattern: 'https://github.com/BenMacha/nervure/edit/main/docs/:path' },
    footer: { message: 'MIT License', copyright: '© Ali Ben Macha' },
  },
});
