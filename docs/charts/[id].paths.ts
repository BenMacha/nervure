import { examples } from '../.vitepress/theme/examples';

export default {
  paths: () => examples.map((e) => ({
    params: { id: e.id, title: e.title, text: e.text.replace(/`/g, '') },
    content: `${e.text}\n\n<Example id="${e.id}" />\n\n## Code\n\n${e.variants.map((v) => `${v.title ? `### ${v.title}\n\n` : ''}\`\`\`ts\ncreateChart(host, ${JSON.stringify(v.spec, null, 2).replace(/"([a-zA-Z]\w*)":/g, '$1:').replace(/\[\s+([^[\]{}]*?)\s+\]/g, (_, x: string) => `[${x.replace(/\s*\n\s*/g, ' ')}]`)});\n\`\`\``).join('\n\n')}\n\nEvery field is in the [API](/api). Change this chart in the [playground](/playground).`,
  })),
};
