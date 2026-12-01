import { afterEach, expect, it } from 'vitest';
import { createChart } from '../src/index.ts';
import { kagiStrokes } from '../src/charts/finance/kagi.ts';
import { sample } from '../src/samples.ts';

const host = () => {
  const d = document.createElement('div');
  Object.defineProperties(d, { clientWidth: { value: 600 }, clientHeight: { value: 300 } });
  document.body.appendChild(d);
  return d;
};
afterEach(() => {
  document.body.replaceChildren();
});

const prices = [10, 11, 12, 11.5, 13, 12, 9, 9.5, 8, 10, 14].map((close, i) => ({ label: String(i), close }));

it('turns the Kagi line only on a large enough move', () => {
  const s = kagiStrokes(prices, 2);
  expect(s.map((x) => [x.from, x.to])).toEqual([
    [10, 13],
    [13, 8],
    [8, 14],
  ]);
  expect(kagiStrokes(prices, 0.2, true).length).toBe(3);
});
it('draws thick strokes above the last shoulder and thin ones below the last waist', () => {
  const c = createChart(host(), { type: 'kagi', data: prices, reversal: 2 }, { animation: false });
  const kinds = [...c.svg.querySelectorAll('[data-direction]')].map((e) => e.getAttribute('data-direction'));
  expect(kinds[0]).toBe('yang');
  expect(kinds).toContain('yin');
  expect(kinds.at(-1)).toBe('yang');
});
it('marks a Kanban column over its limit', () => {
  const c = createChart(
    host(),
    {
      type: 'kanban',
      columns: [
        { name: 'Doing', limit: 1, cards: [{ title: 'A' }, { title: 'B', owner: 'Sara Mejri', tag: 'API' }] },
        { name: 'Done', cards: [{ title: 'C' }] },
      ],
    },
    { animation: false },
  );
  expect(c.svg.querySelector('[data-series="Doing"]')!.getAttribute('data-over')).toBe('true');
  expect(c.svg.querySelector('[data-series="Done"]')!.getAttribute('data-over')).toBe('false');
  expect(c.svg.querySelectorAll('[data-card]').length).toBe(3);
  expect(c.toCSV()).toContain('Sara Mejri');
});
it('draws the samples', () => {
  for (const kind of ['kagi', 'kanban'])
    expect(createChart(host(), sample(kind, 3), { animation: false }).svg.innerHTML.length).toBeGreaterThan(500);
});
it('exports a well-formed SVG file, with its namespace once', () => {
  const svg = createChart(host(), sample('kanban', 2), { animation: false }).toSVG({ title: 'Board' });
  expect(svg.match(/xmlns="http:\/\/www\.w3\.org\/2000\/svg"/g)).toHaveLength(1);
  expect(new DOMParser().parseFromString(svg, 'image/svg+xml').querySelector('parsererror')).toBeNull();
});
