import { catalog } from '../.vitepress/data/catalog';

export default { paths: () => catalog.map((e) => ({ params: { id: e.id, title: e.title, description: `${e.title} in SVG: ${e.what} ${e.when} Live code to change and run, for React, Next.js, Vue, Svelte, Angular, Symfony, Laravel and HTML. Free, MIT.` } })) };
