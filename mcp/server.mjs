#!/usr/bin/env node
/**
 * MCP server of nervure, over stdio: `npx -y nervure`. It answers from a file of the package.
 * It reads nothing else on your computer, and calls no network.
 */
import { readFileSync } from 'node:fs';
import { createInterface } from 'node:readline';
import { pathToFileURL } from 'node:url';

const data = JSON.parse(readFileSync(new URL('./data.json', import.meta.url), 'utf8'));
const plain = (s) => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const words = (q) =>
  plain(q ?? '')
    .split(/\s+/)
    .filter(Boolean);
const search = (list, text, q) => {
  const w = words(q);
  return list
    .map((x) => ({ x, n: w.filter((k) => plain(text(x)).includes(k)).length }))
    .filter((r) => !w.length || r.n)
    .sort((a, b) => b.n - a.n)
    .map((r) => r.x);
};
const find = (name) => data.charts.find((c) => [c.id, c.kind, c.type, plain(c.title)].includes(plain(name ?? '')));
const string = (description) => ({ type: 'string', description });
const tool = (name, title, description, properties, required, run) => ({
  definition: {
    name,
    title,
    description,
    inputSchema: { type: 'object', properties, required, additionalProperties: false },
    annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  },
  run,
});

const tools = [
  tool(
    'find_chart',
    'Find a chart',
    'Finds which nervure charts suit a need, such as "compare two dates", "money flow" or "stock price". Without a need, lists all of them.',
    { need: string('What the chart must show') },
    [],
    ({ need }) =>
      search(data.charts, (c) => `${c.title} ${c.kind} ${c.family} ${c.what} ${c.when}`, need)
        .slice(0, need ? 8 : 200)
        .map((c) => `- ${c.title} (type "${c.type}", sample "${c.kind}"): ${c.what} Good for: ${c.when}`)
        .join('\n') || 'No chart matches. Call find_chart without a need to list all of them.',
  ),
  tool(
    'get_chart',
    'How to make a chart',
    'Every field of a chart type, with an example spec ready to change.',
    { chart: string('Type, sample or title, for example "sankey"') },
    ['chart'],
    ({ chart }) => {
      const c = find(chart);
      if (!c) throw new Error(`No chart "${chart}". Use find_chart.`);
      return `# ${c.title}\n\n${c.what} Good for: ${c.when}\nhttps://nervurejs.github.io/charts/${c.id}\n\n## Fields\n\n\`\`\`ts\n${data.specs[c.type]}\n\`\`\`\n\n## Example\n\n\`\`\`ts\nimport { createChart } from '@nervure/chart';\n\ncreateChart(host, ${c.spec});\n\`\`\`\n\nThe host element needs a height. Lists are cut to eight items here.`;
    },
  ),
  tool(
    'get_framework',
    'Code for a framework',
    `How to use nervure in a framework: ${Object.keys(data.frameworks).join(', ')}.`,
    { framework: { type: 'string', enum: Object.keys(data.frameworks) } },
    ['framework'],
    ({ framework }) => {
      const code = data.frameworks[framework];
      if (!code) throw new Error(`Unknown framework. One of: ${Object.keys(data.frameworks).join(', ')}`);
      return `npm install @nervure/chart\n\n\`\`\`\n${code}\n\`\`\`\n\n${framework === 'symfony' || framework === 'laravel' ? data.guides['symfony-laravel'] : ''}`;
    },
  ),
  tool(
    'get_guide',
    'Read a guide',
    `Guides: ${Object.keys(data.guides).join(', ')}.`,
    { topic: { type: 'string', enum: Object.keys(data.guides) } },
    ['topic'],
    ({ topic }) => {
      if (!data.guides[topic]) throw new Error(`Unknown guide. One of: ${Object.keys(data.guides).join(', ')}`);
      return data.guides[topic];
    },
  ),
  tool(
    'get_options',
    'Options and handle',
    'Fields shared by every chart, render options, animation, export, and the methods of the handle.',
    {},
    [],
    () => `\`\`\`ts\n${data.shared}\n\`\`\``,
  ),
  tool(
    'find_map',
    'Find a map',
    'Finds a map file by the name of a place, in English, French or Arabic, or by country code.',
    { place: string('Country, continent or French department') },
    ['place'],
    ({ place }) =>
      search(data.maps, (m) => `${m.name} ${m.name_fr ?? ''} ${m.name_ar ?? ''} ${m.code ?? ''}`, place)
        .slice(0, 12)
        .map(
          (m) =>
            `- ${m.name}${m.code ? ` (${m.code})` : ''}: loadMap('${m.path}')${m.regions ? `, ${m.regions} regions` : ''}`,
        )
        .join('\n') || 'No map of this place. Any GeoJSON works: pass it as "geo".',
  ),
  tool(
    'check_spec',
    'Check a spec',
    'Checks a spec in JSON before it is drawn: its type, and fields that do not exist.',
    { spec: string('The spec, in JSON') },
    ['spec'],
    ({ spec }) => {
      let s;
      try {
        s = JSON.parse(spec);
      } catch (e) {
        return `Not valid JSON: ${e.message}`;
      }
      const fields = data.specs[s?.type];
      if (!fields) return `Unknown type "${s?.type}". Types: ${Object.keys(data.specs).join(', ')}.`;
      const known = new Set([...`${fields}\n${data.shared}`.matchAll(/(?:^|[\s{;])(\w+)\??:/g)].map((m) => m[1]));
      const odd = Object.keys(s).filter((k) => !known.has(k));
      return odd.length
        ? `Unknown fields: ${odd.join(', ')}.\n\n\`\`\`ts\n${fields}\n\`\`\``
        : 'The type and the names of its fields are right.';
    },
  ),
];

const VERSIONS = ['2025-11-25', '2025-06-18', '2025-03-26', '2024-11-05'];
/** Answers one JSON-RPC message; `undefined` for a notification. */
export function answer(message) {
  const { id, method, params } = message;
  if (id === undefined || id === null) return undefined;
  const ok = (result) => ({ jsonrpc: '2.0', id, result });
  const fail = (code, text) => ({ jsonrpc: '2.0', id, error: { code, message: text } });
  switch (method) {
    case 'initialize':
      return ok({
        protocolVersion: VERSIONS.includes(params?.protocolVersion) ? params.protocolVersion : VERSIONS[0],
        capabilities: { tools: {}, resources: {} },
        serverInfo: { name: 'nervure', title: 'nervure', version: data.version },
        instructions:
          'nervure draws SVG charts, maps and diagrams. To make one: find_chart, then get_chart for its fields, then get_framework. Check a spec with check_spec. Never invent a field.',
      });
    case 'ping':
      return ok({});
    case 'tools/list':
      return ok({ tools: tools.map((t) => t.definition) });
    case 'tools/call': {
      const t = tools.find((x) => x.definition.name === params?.name);
      if (!t) return fail(-32602, `Unknown tool: ${params?.name}`);
      try {
        return ok({ content: [{ type: 'text', text: t.run(params.arguments ?? {}) }] });
      } catch (e) {
        return ok({ content: [{ type: 'text', text: e.message }], isError: true });
      }
    }
    case 'resources/list':
      return ok({
        resources: Object.keys(data.guides).map((g) => ({
          uri: `nervure://guide/${g}`,
          name: g,
          mimeType: 'text/markdown',
        })),
      });
    case 'resources/templates/list':
      return ok({ resourceTemplates: [] });
    case 'resources/read': {
      const g = String(params?.uri).replace('nervure://guide/', '');
      return data.guides[g]
        ? ok({ contents: [{ uri: params.uri, mimeType: 'text/markdown', text: data.guides[g] }] })
        : fail(-32002, 'Resource not found');
    }
    default:
      return fail(-32601, `Method not found: ${method}`);
  }
}

// Reads JSON-RPC messages on stdin, one per line. Exported so that the `nervure` package can start it.
export function serve() {
  if (process.stdin.isTTY)
    process.stderr.write('nervure MCP server. Add it to your assistant: https://nervurejs.github.io/ai/\n');
  createInterface({ input: process.stdin }).on('line', (line) => {
    if (!line.trim()) return;
    let message;
    try {
      message = JSON.parse(line);
    } catch {
      process.stdout.write(
        `${JSON.stringify({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } })}\n`,
      );
      return;
    }
    const reply = answer(message);
    if (reply) process.stdout.write(`${JSON.stringify(reply)}\n`);
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL((await import('node:fs')).realpathSync(process.argv[1])).href)
  serve();
