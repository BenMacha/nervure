/** Code shown on the pages, written from a spec. */
export function literal(value: unknown, depth = 0): string {
  const pad = '  '.repeat(depth + 1); const end = '  '.repeat(depth);
  if (Array.isArray(value)) {
    const flat = `[${value.map((v) => literal(v, depth + 1)).join(', ')}]`;
    if (flat.length + depth * 2 < 100 && !flat.includes('\n')) return flat;
    if (value.every((v) => typeof v !== 'object' || v === null)) { const lines: string[] = []; let line = ''; for (const v of value) { const t = `${literal(v)}, `; if (line.length + t.length > 92) { lines.push(line.trimEnd()); line = ''; } line += t; } lines.push(line.replace(/, $/, ',')); return `[\n${lines.map((l) => pad + l).join('\n')}\n${end}]`; }
    return `[\n${value.map((v) => `${pad}${literal(v, depth + 1)},`).join('\n')}\n${end}]`;
  }
  if (value && typeof value === 'object') {
    const pairs = Object.entries(value).filter(([, v]) => v !== undefined).map(([k, v]) => `${/^[a-z_$][\w$]*$/i.test(k) ? k : `'${k}'`}: ${literal(v, depth + 1)}`);
    const flat = `{ ${pairs.join(', ')} }`; if (flat.length + depth * 2 < 130 && !flat.includes('\n')) return flat;
    return `{\n${pairs.map((p) => `${pad}${p},`).join('\n')}\n${end}}`;
  }
  return typeof value === 'string' ? `'${value.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'` : String(value);
}

const indent = (text: string, by: number) => text.replace(/\n/g, `\n${' '.repeat(by)}`);
const attribute = (spec: unknown) => JSON.stringify(spec).replace(/&/g, '&amp;').replace(/'/g, '&#39;');

export interface Tab { name: string; lang: string; code: string }
/** Types of the 3D family, drawn once `@nervure/chart/3d` is loaded (bars3d is in the main file). */
const THREE_D = new Set(['pie3d', 'donut3d', 'columns3d', 'stacked3d', 'ribbon3d', 'surface3d', 'scatter3d', 'pyramid3d', 'funnel3d', 'map3d', 'bubbles3d', 'area3d', 'line3d', 'histogram3d', 'waterfall3d', 'gauge3d', 'cylinder3d', 'cone3d', 'polar3d', 'heatmap3d', 'globe3d', 'building3d', 'treemap3d', 'flow3d', 'radar3d', 'progress3d', 'pictorial3d', 'candles3d', 'timeline3d', 'wall3d']);
/** Types of the theme charts, drawn once `@nervure/chart/themes` is loaded. */
export const THEMES = new Set(['meteogram', 'windrose', 'sunpath', 'barometer', 'treerings', 'riverlevel', 'airquality', 'species', 'loadcurve', 'genmix', 'plantboard', 'powermeter', 'tariffclock', 'reactor', 'doserate', 'reactorfleet', 'crudespread', 'tankfarm', 'refinery', 'gasstorage', 'degreedays', 'delays', 'modeshare', 'journeys', 'carcluster', 'evcharge', 'carservice', 'priceladder', 'yieldgrid', 'lots3d', 'amortization', 'debtratio', 'borrowing', 'halving', 'volcone', 'wallet', 'compound', 'envelopes', 'fxboard', 'specmatrix', 'ratings', 'pricetrack', 'stocklevel']);

export function tabsFor(spec: object): Tab[] {
  const tabs = plainTabs(spec);
  const type = (spec as { type: string }).type;
  const entry = THREE_D.has(type) ? '3d' : THEMES.has(type) ? 'themes' : null;
  if (!entry) return tabs;
  return tabs.map((t) => ({ ...t, code: t.name === 'HTML' ? t.code.replace('</' + 'script>', '</' + `script>\n<script src="https://cdn.jsdelivr.net/npm/nervure/cdn/nervure.${entry}.min.js"></` + 'script>') : t.lang === 'twig' || t.lang === 'blade' ? t.code.replace("import '@nervure/chart/element';", `import '@nervure/chart/element'; import '@nervure/chart/${entry}';`) : t.code.replace(/^( *)(import [^\n]+;)$/m, `$1$2\n$1import '@nervure/chart/${entry}';`) }));
}
function plainTabs(spec: object): Tab[] {
  const s = literal(spec); const short = JSON.stringify(spec).length > 700 ? '{ … }' : null;
  return [
    { name: 'HTML', lang: 'html', code: `<script src="https://cdn.jsdelivr.net/npm/nervure"></` + `script>\n<nervure-chart style="height: 340px" spec='${short ?? attribute(spec)}'></nervure-chart>` },
    { name: 'React', lang: 'tsx', code: `import { Chart } from '@nervure/chart/react';\n\nconst spec = ${s};\n\nexport default function Example() {\n  return <Chart spec={spec} style={{ height: 340 }} />;\n}` },
    { name: 'Vue', lang: 'vue', code: `<script setup>\nimport { NervureChart } from '@nervure/chart/vue';\n\nconst spec = ${s};\n</` + `script>\n\n<template>\n  <div style="height: 340px"><NervureChart :spec="spec" /></div>\n</template>` },
    { name: 'Svelte', lang: 'svelte', code: `<script>\n  import { chart } from '@nervure/chart/svelte';\n\n  const spec = ${indent(s, 2)};\n</` + `script>\n\n<div use:chart={{ spec }} style="height: 340px"></div>` },
    { name: 'Angular', lang: 'ts', code: `import { Component, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';\nimport '@nervure/chart/element';\n\n@Component({\n  selector: 'app-example',\n  schemas: [CUSTOM_ELEMENTS_SCHEMA],\n  template: \`<nervure-chart [spec]="spec" style="height: 340px"></nervure-chart>\`,\n})\nexport class ExampleComponent {\n  spec = ${indent(s, 2)};\n}` },
    { name: 'Symfony', lang: 'twig', code: `{# assets/app.js: import '@nervure/chart/element'; #}\n<nervure-chart style="height: 340px" spec="{{ spec|json_encode|e('html_attr') }}"></nervure-chart>\n\n{# In the controller #}\n{# return $this->render('page.html.twig', ['spec' => ['type' => '${(spec as { type: string }).type}', …]]); #}` },
    { name: 'Laravel', lang: 'blade', code: `{{-- resources/js/app.js: import '@nervure/chart/element'; --}}\n<nervure-chart style="height: 340px" spec="{{ json_encode($spec) }}"></nervure-chart>` },
  ];
}
