// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { renderToSVG, toMarkdown } from '../src/render.ts';
import '../src/3d.ts';
import '../src/themes.ts';
import { ShimDocument, serialize } from '../src/render/shim.ts';
import { sample, samples } from '../src/samples.ts';
import type { ChartSpec, FeatureCollection } from '../src/types.ts';

const square = (id: string, x: number): FeatureCollection['features'][number] => ({
  type: 'Feature',
  id,
  properties: { name: `Place ${id}` },
  geometry: {
    type: 'Polygon',
    coordinates: [
      [
        [x, 0],
        [x + 10, 0],
        [x + 10, 10],
        [x, 10],
        [x, 0],
      ],
    ],
  },
});
const geo: FeatureCollection = { type: 'FeatureCollection', features: [square('a', 0), square('b', 20)] };
/** Map types have no sample: their data is a file. */
const extra: ChartSpec[] = [{ type: 'map', geo, values: { a: 3, b: 7 }, title: 'Map' }];

describe('the shim', () => {
  it('keeps attributes, style, text and order, and writes XML', () => {
    const d = new ShimDocument();
    const svg = d.createElementNS('http://www.w3.org/2000/svg', 'svg');
    const g = d.createElementNS('http://www.w3.org/2000/svg', 'g');
    g.setAttribute('data-part', 'axes');
    g.classList.add('a', 'b');
    g.style.cursor = 'pointer';
    g.style.transformOrigin = '1px 2px';
    svg.append(g, 'x < y & "z"');
    g.textContent = 'A';
    expect(g.getAttribute('style')).toBe('cursor: pointer; transform-origin: 1px 2px;');
    expect(svg.querySelector('[data-part="axes"]')).toBe(g);
    expect(svg.querySelectorAll('svg > g.a, rect')).toEqual([g]);
    expect(g.closest('svg')).toBe(svg);
    expect(serialize(svg)).toBe(
      '<svg xmlns="http://www.w3.org/2000/svg"><g data-part="axes" class="a b" style="cursor: pointer; transform-origin: 1px 2px;">A</g>x &lt; y &amp; "z"</svg>',
    );
    const copy = svg.cloneNode(true);
    g.remove();
    expect(copy.children).toHaveLength(1);
    expect(svg.children).toHaveLength(0);
  });
  it('is taken away after a drawing', () => {
    renderToSVG(sample('pie'));
    expect(typeof globalThis.document).toBe('undefined');
    expect(typeof globalThis.XMLSerializer).toBe('undefined');
  });
});

describe('renderToSVG', () => {
  const specs = [...Object.keys(samples).map((k) => sample(k, 4)), ...extra];
  for (const spec of specs)
    it(`${spec.type}${'title' in spec && spec.title ? ` (${spec.title})` : ''}: a standalone SVG`, () => {
      const svg = renderToSVG(spec, { width: 640, height: 360 });
      expect(svg).toMatch(/^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg"/);
      expect(svg).toMatch(/ width="640" /);
      expect(svg).toMatch(/ viewBox="0 0 640 360"/);
      expect(svg).not.toMatch(/NaN|Infinity|undefined|\[object/);
      expect(svg).toMatch(/<\/svg>$/);
    });
  it('covers every chart type', () => {
    const types = new Set(specs.map((s) => s.type));
    const registered = readdirSync('src/charts', { recursive: true })
      .map(String)
      .filter((f) => f.endsWith('index.ts'))
      .flatMap((f) =>
        [...readFileSync(`src/charts/${f}`, 'utf8').matchAll(/registerChart\('([\w-]+)'/g)].map((m) => m[1]),
      );
    expect(registered.length).toBeGreaterThan(50);
    expect(registered.filter((t) => !types.has(t as ChartSpec['type']))).toEqual([]);
  });
  it('takes the size, the theme, the format and the file options', () => {
    const svg = renderToSVG(
      { type: 'xy', categories: ['A', 'B'], series: [{ name: 'S', data: [1200, 3400], showLabel: true }] },
      {
        width: 400,
        height: 200,
        theme: 'dark',
        locale: 'fr-FR',
        format: { currency: 'EUR' },
        title: 'Orders',
        background: '#000',
      },
    );
    expect(svg).toMatch(/viewBox="0 0 400 228"/);
    expect(svg).not.toMatch(/ style=/);
    expect(svg).toContain('Orders');
    expect(svg).toContain('#d1d5db');
    expect(svg).toContain('€');
  });
  it('writes a Figma SVG', () => {
    const svg = renderToSVG(sample('line', 1), { figma: true });
    expect(svg).toMatch(/data-name="legend"/);
    expect(svg).toMatch(/id="series/);
    expect(svg).not.toMatch(/var\(|currentColor|foreignObject|style="/);
    const texts = svg.match(/<text [^>]*>/g) ?? [];
    expect(texts.length).toBeGreaterThan(5);
    expect(texts[0]).toContain('font-family="Inter"');
    for (const t of texts) for (const k of ['family', 'size', 'weight']) expect(t).toContain(` font-${k}="`);
  });
  it('draws dense points as SVG where there is no canvas', () => {
    const data = Array.from({ length: 4000 }, (_, i) => ({ x: i % 97, y: (i * 7) % 89, label: `P${i}`, radius: 1 }));
    const svg = renderToSVG({ type: 'scatter', data });
    expect(svg.match(/<circle/g)?.length).toBe(4000);
  });
});

describe('toMarkdown', () => {
  it('writes a table under the title, figures formatted and aligned', () => {
    const md = toMarkdown(
      {
        type: 'pie',
        title: 'Sales | 2026',
        format: { currency: 'EUR' },
        data: [
          { name: 'North', value: 1200.5 },
          { name: 'South\nEast', value: 30 },
        ],
      },
      { locale: 'en-GB' },
    );
    expect(md.split('\n')).toEqual([
      '## Sales \\| 2026',
      '',
      expect.stringMatching(/^\| Name \| Value/) as string,
      expect.stringMatching(/^\| --- \| ---: /) as string,
      expect.stringMatching(/^\| North \| €1,200\.50? /) as string,
      expect.stringMatching(/^\| South East \| €30/) as string,
    ]);
  });
});
