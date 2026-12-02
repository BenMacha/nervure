import { afterEach, describe, expect, it, vi } from 'vitest';
import { createApp, h, nextTick } from 'vue';
import { createChart, registerPlugin } from '../src/index.ts';
import { centerLabel, emptyState, plotAreaBorder } from '../src/plugins.ts';
import { chart as svelteChart } from '../src/svelte-core.ts';
import { NervureChart } from '../src/vue-core.ts';
import '../src/element.ts';
import type { ChartPointEvent, ChartSpec, NervurePlugin, RenderOptions } from '../src/types.ts';

const host = () => {
  const d = document.createElement('div');
  Object.defineProperties(d, { clientWidth: { value: 600 }, clientHeight: { value: 300 } });
  document.body.appendChild(d);
  return d;
};
afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});
const make = (spec: ChartSpec, o: RenderOptions = {}) => {
  const d = host();
  return { d, c: createChart(d, spec, { animation: false, ...o }) };
};
const sales: ChartSpec = {
  type: 'xy',
  categories: ['Jan', 'Feb', 'Mar'],
  series: [
    { name: 'Sales', data: [10, 20, 30], kind: 'bar' },
    { name: 'Goal', data: [15, 15, 25] },
  ],
};
const pie: ChartSpec = {
  type: 'pie',
  data: [
    { name: 'A', value: 3 },
    { name: 'B', value: 1 },
  ],
};
const move = (e: Element, x = 0, y = 0) =>
  e.dispatchEvent(new MouseEvent('pointermove', { bubbles: true, clientX: x, clientY: y }));
const leave = (e: Element) => e.dispatchEvent(new MouseEvent('pointerleave'));
const click = (e: Element) => e.dispatchEvent(new MouseEvent('click', { bubbles: true }));
const press = (svg: SVGSVGElement, key: string) =>
  svg.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
const tip = (d: HTMLElement) => d.querySelector<HTMLElement>('.nervure-tooltip')!;

describe('events on marks', () => {
  it('xy: hover gives the category and the nearest series, null when leaving; a click follows', () => {
    const onHover = vi.fn<(p: ChartPointEvent | null) => void>();
    const onClick = vi.fn<(p: ChartPointEvent) => void>();
    const { c } = make(sales, { onHover, onClick });
    const zone = c.svg.querySelector('[data-part="hover"]')!;
    const x = Number(zone.getAttribute('x')) + Number(zone.getAttribute('width')) * 0.9;
    move(zone, x, 0);
    const p = onHover.mock.calls[0][0]!;
    expect(p).toMatchObject({ type: 'xy', label: 'Mar', index: 2, item: 'Mar', title: 'Mar' });
    expect(['Sales', 'Goal']).toContain(p.series);
    expect(p.event.type).toBe('pointermove');
    // the same category again: nothing new
    move(zone, x + 1, 0);
    expect(onHover).toHaveBeenCalledTimes(1);
    click(zone);
    expect(onClick.mock.calls[0][0]).toMatchObject({ label: 'Mar', index: 2 });
    expect(onClick.mock.calls[0][0].event.type).toBe('click');
    leave(zone);
    expect(onHover).toHaveBeenLastCalledWith(null);
    expect((zone as SVGElement).style.cursor).toBe('pointer');
  });

  it('a click on a bar, a slice, a cell, a point or an item gives its data', () => {
    const cases: [ChartSpec, string, Record<string, unknown>][] = [
      [pie, '[data-series="B"]', { type: 'pie', label: 'B', value: 1, index: 1, item: { name: 'B', value: 1 } }],
      [
        {
          type: 'heatmap',
          columns: ['x', 'y'],
          rows: ['r1', 'r2'],
          values: [
            [1, 2],
            [3, 4],
          ],
        },
        '[data-part="series"] rect:nth-child(4)',
        { series: 'r2', label: 'y', value: 4, index: 1 },
      ],
      [
        { type: 'scatter', data: [{ x: 1, y: 2, label: 'p', group: 'g', id: 'a' }] },
        'circle',
        { series: 'g', label: 'p', value: 2, index: 0 },
      ],
      [
        {
          type: 'treemap',
          data: [
            { name: 'big', value: 5 },
            { name: 'small', value: 1 },
          ],
        },
        '[data-part="series"] rect',
        { label: 'big', value: 5, index: 0 },
      ],
      [
        {
          type: 'funnel',
          data: [
            { name: 'Seen', value: 100 },
            { name: 'Bought', value: 10 },
          ],
        },
        '[data-part="series"] path',
        { label: 'Seen', value: 100 },
      ],
      [
        {
          type: 'waterfall',
          data: [
            { name: 'Start', value: 10 },
            { name: 'Loss', value: -3 },
          ],
        },
        '[data-series="Loss"]',
        { label: 'Loss', value: -3, index: 1 },
      ],
    ];
    for (const [spec, selector, want] of cases) {
      const onClick = vi.fn<(p: ChartPointEvent) => void>();
      const { c } = make(spec, { onClick });
      click(c.svg.querySelector(selector)!);
      expect(onClick, spec.type).toHaveBeenCalledTimes(1);
      expect(onClick.mock.calls[0][0], spec.type).toMatchObject({ type: spec.type, ...want });
    }
  });

  it('radar: hover gives the indicator', () => {
    const onHover = vi.fn<(p: ChartPointEvent | null) => void>();
    const { c } = make(
      {
        type: 'radar',
        indicators: [{ name: 'Speed' }, { name: 'Power' }, { name: 'Range' }],
        series: [{ name: 'A', values: [3, 4, 5] }],
      },
      { onHover },
    );
    const zone = c.svg.querySelector('[data-part="hover"]')!;
    move(zone, Number(zone.getAttribute('cx')), 10);
    expect(onHover.mock.calls[0][0]).toMatchObject({ type: 'radar', label: 'Speed', index: 0, series: 'A', value: 3 });
  });

  it('a click on the legend is not a click on a mark', () => {
    const onClick = vi.fn();
    const { c } = make({ ...sales, legend: true }, { onClick });
    click(c.svg.querySelector('[data-part="legend-item"]')!);
    expect(onClick).not.toHaveBeenCalled();
  });

  it('Enter on a focused mark clicks it, with or without a shape', () => {
    const onClick = vi.fn<(p: ChartPointEvent) => void>();
    const { c } = make(sales, { onClick });
    c.svg.focus();
    press(c.svg, 'ArrowRight');
    press(c.svg, 'Enter');
    expect(onClick.mock.calls[0][0]).toMatchObject({ series: 'Sales', label: 'Jan', value: 10, index: 0 });
    // the line has no shape for each point
    press(c.svg, 'ArrowDown');
    press(c.svg, 'Enter');
    expect(onClick.mock.calls[1][0]).toMatchObject({ series: 'Goal', label: 'Jan', value: 15 });
    expect(onClick.mock.calls[1][0].event.type).toBe('keydown');
  });

  it('xy points carry the stack of a bar and the segment of a line', () => {
    const onClick = vi.fn<(p: ChartPointEvent) => void>();
    const { c } = make(
      {
        type: 'xy',
        stacked: true,
        categories: ['a', 'b', 'c'],
        series: [
          { name: 'North', kind: 'bar', stack: 'Plan', data: [1, 2, 3] },
          { name: 'Trend', data: [2, 3, 4], segments: [{ from: 1, label: 'forecast', dashed: true }] },
        ],
      },
      { onClick },
    );
    c.svg.focus();
    press(c.svg, 'ArrowRight');
    press(c.svg, 'Enter');
    expect(onClick.mock.calls[0][0]).toMatchObject({ series: 'North', stack: 'Plan', index: 0 });
    press(c.svg, 'ArrowDown');
    press(c.svg, 'End');
    press(c.svg, 'Enter');
    expect(onClick.mock.calls[1][0]).toMatchObject({ series: 'Trend', segment: 'forecast', index: 2, value: 4 });
  });

  it('charts without points of their own still say what is under the pointer', () => {
    const onClick = vi.fn<(p: ChartPointEvent) => void>();
    const { c } = make({ type: 'gauge', value: 40, name: 'Load' }, { onClick, keyboard: true });
    c.svg.focus();
    press(c.svg, 'ArrowRight');
    press(c.svg, 'Enter');
    expect(onClick.mock.calls[0][0]).toMatchObject({ type: 'gauge', label: 'Load', index: -1 });
  });
});

describe('tooltip', () => {
  it('false: no tooltip, onHover still works', () => {
    const onHover = vi.fn();
    const { d, c } = make(pie, { tooltip: false, onHover });
    move(c.svg.querySelector('[data-series="A"]')!, 10, 10);
    expect(tip(d).style.opacity).not.toBe('1');
    expect(onHover).toHaveBeenCalledTimes(1);
  });

  it('format writes the lines as text', () => {
    const { d, c } = make(pie, {
      tooltip: { format: (p) => [`<b>${p.label}</b>`, `value ${p.value}`] },
    });
    move(c.svg.querySelector('[data-series="A"]')!, 10, 10);
    expect(tip(d).textContent).toBe('<b>A</b>value 3');
    expect(tip(d).querySelector('b')).toBeNull();
    expect(tip(d).style.opacity).toBe('1');
  });

  it('html is the caller’s own: data is escaped by them, scripts and handlers are removed', () => {
    const spec: ChartSpec = { type: 'pie', data: [{ name: '<img src=x onerror=alert(1)>', value: 1 }] };
    const { d, c } = make(spec, {
      tooltip: {
        html: (p, escape) => `<strong onclick="x()">${escape(p.label)}</strong><script>bad()</script>`,
      },
    });
    move(c.svg.querySelector('[data-part="series"] path')!, 10, 10);
    const strong = tip(d).querySelector('strong')!;
    expect(strong.textContent).toBe('<img src=x onerror=alert(1)>');
    expect(strong.hasAttribute('onclick')).toBe(false);
    expect(tip(d).querySelector('script, img')).toBeNull();
  });

  it('opens on the asked side', () => {
    const { d, c } = make(pie, { tooltip: { position: 'top' } });
    Object.defineProperties(tip(d), { offsetWidth: { value: 40 }, offsetHeight: { value: 20 } });
    move(c.svg.querySelector('[data-series="A"]')!, 200, 100);
    expect(tip(d).style.transform).toBe('translate(180px,66px)');
    c.update(pie, { tooltip: { position: 'right' } });
    move(c.svg.querySelector('[data-series="A"]')!, 200, 100);
    expect(tip(d).style.transform).toBe('translate(214px,90px)');
  });

  it('the scatter tooltip of the spec still writes the lines', () => {
    const { d, c } = make({
      type: 'scatter',
      data: [{ x: 1, y: 2, label: 'p' }],
      tooltip: (p) => [`Point ${p.label}`, 'more'],
    });
    move(c.svg.querySelector('circle')!, 10, 10);
    expect(tip(d).textContent).toBe('Point pmore');
  });

  it('showTooltip, hideTooltip and setActive work from code, without onHover', () => {
    const onHover = vi.fn();
    const { d, c } = make(sales, { onHover });
    c.showTooltip('Goal', 1);
    expect(tip(d).style.opacity).toBe('1');
    expect(tip(d).textContent).toContain('Feb');
    c.hideTooltip();
    expect(tip(d).style.opacity).toBe('0');
    expect(onHover).not.toHaveBeenCalled();
    c.setActive('Sales', 2);
    expect(c.svg.querySelectorAll('[data-part="active"]')).toHaveLength(1);
    // kept when the chart is drawn again
    c.resize();
    expect(c.svg.querySelectorAll('[data-part="active"]')).toHaveLength(1);
    c.setActive(null);
    expect(c.svg.querySelector('[data-part="active"]')).toBeNull();
    // charts with one list of marks: any name
    const other = make(pie).c;
    other.showTooltip('', 1);
    expect(document.querySelectorAll('.nervure-tooltip')[1].textContent).toContain('B');
  });
});

describe('legend', () => {
  const at = (c: { svg: SVGSVGElement }) => c.svg.querySelector('[data-part="legend"] rect:nth-child(2)')!;
  it('goes at the top, the drawing below it', () => {
    const { c } = make({ ...sales, legend: { position: 'top' } });
    const legend = c.svg.querySelector('[data-part="legend"]')!;
    expect(legend.getAttribute('transform')).toMatch(/^translate\(0 -\d+/);
    expect(c.svg.querySelector('[data-part="chart"]')!.getAttribute('transform')).toBe('translate(0 30)');
  });

  it('goes on a side, one name by line, aligned', () => {
    const { c } = make({ ...sales, legend: { position: 'right', align: 'start' } });
    const items = c.svg.querySelectorAll('[data-part="legend-item"] rect:nth-child(2)');
    expect(items).toHaveLength(2);
    expect(items[0].getAttribute('x')).toBe(items[1].getAttribute('x'));
    expect(Number(items[0].getAttribute('x'))).toBeGreaterThan(440);
    expect(Number(items[1].getAttribute('y'))).toBeGreaterThan(Number(items[0].getAttribute('y')));
    const left = make({ ...sales, legend: { position: 'left' } }).c;
    expect(left.svg.querySelector('[data-part="chart"]')!.getAttribute('transform')).toMatch(/^translate\(1\d\d 0\)/);
    expect(Number(at(left).getAttribute('x'))).toBeLessThan(0);
  });

  it('a side legend falls back to the bottom when narrow', () => {
    const d = document.createElement('div');
    Object.defineProperties(d, { clientWidth: { value: 300 }, clientHeight: { value: 200 } });
    document.body.appendChild(d);
    const c = createChart(d, { ...sales, legend: { position: 'right' } }, { animation: false });
    expect(c.svg.querySelector('[data-part="chart"]')!.hasAttribute('transform')).toBe(false);
    expect(Number(at(c).getAttribute('y'))).toBeGreaterThan(150);
  });

  it('keeps the shape of each series in a legend on a side', () => {
    const spec = {
      type: 'radar',
      legend: { position: 'right' },
      indicators: [{ name: 'a' }, { name: 'b' }, { name: 'c' }],
      series: [
        { name: 'A', values: [1, 2, 3], dots: { shape: 'triangle' } },
        { name: 'B', values: [3, 2, 1] },
      ],
    } as ChartSpec;
    const { c } = make(spec);
    const items = c.svg.querySelectorAll('[data-part="legend-item"]');
    expect(items).toHaveLength(2);
    expect(items[0].querySelector('path')).not.toBeNull();
    expect(Number(items[0].querySelector('rect')!.getAttribute('x'))).toBeGreaterThan(400);
  });

  it('aligns at the start or the end', () => {
    const start = make({ ...sales, legend: { align: 'start' } }).c;
    const end = make({ ...sales, legend: { align: 'end' } }).c;
    expect(Number(at(start).getAttribute('x'))).toBe(8);
    expect(Number(at(end).getAttribute('x'))).toBeGreaterThan(300);
  });

  it('onClick is told, and false keeps the series', () => {
    const seen: [string, boolean][] = [];
    let allow = false;
    const onToggle = vi.fn();
    const spec = {
      ...sales,
      legend: {
        onClick: (name: string, visible: boolean) => {
          seen.push([name, visible]);
          return allow;
        },
      },
    } as ChartSpec;
    const { c } = make(spec, { onToggle });
    click(c.svg.querySelector('[data-part="legend-item"][data-series="Goal"]')!);
    expect(seen).toEqual([['Goal', false]]);
    expect(onToggle).not.toHaveBeenCalled();
    expect(c.legendItems().find((x) => x.name === 'Goal')!.visible).toBe(true);
    allow = true;
    click(c.svg.querySelector('[data-part="legend-item"][data-series="Goal"]')!);
    expect(onToggle).toHaveBeenCalledWith('Goal', false);
    expect(c.legendItems().find((x) => x.name === 'Goal')!.visible).toBe(false);
  });

  it('legendItems gives the names, colours and states, even without a drawn legend', () => {
    const { c } = make(sales);
    expect(c.svg.querySelector('[data-part="legend"]')).toBeNull();
    const items = c.legendItems();
    expect(items.map((x) => x.name)).toEqual(['Sales', 'Goal']);
    expect(items.every((x) => x.color && x.visible)).toBe(true);
    c.toggle('Sales', false);
    expect(c.legendItems()[0].visible).toBe(false);
    expect(
      make(pie)
        .c.legendItems()
        .map((x) => x.name),
    ).toEqual(['A', 'B']);
  });

  it('pie and radar take legend: false', () => {
    const narrow = document.createElement('div');
    Object.defineProperties(narrow, { clientWidth: { value: 300 }, clientHeight: { value: 300 } });
    document.body.appendChild(narrow);
    const p = createChart(narrow, { ...pie, legend: false }, { animation: false });
    expect(p.svg.querySelector('[data-part="legend"]')).toBeNull();
    const r = make({
      type: 'radar',
      legend: false,
      indicators: [{ name: 'a' }, { name: 'b' }, { name: 'c' }],
      series: [
        { name: 'A', values: [1, 2, 3] },
        { name: 'B', values: [3, 2, 1] },
      ],
    }).c;
    expect(r.svg.querySelector('[data-part="legend"]')).toBeNull();
  });
});

describe('plugins', () => {
  it('run before and after the drawing, in their layers, and at destroy', () => {
    const calls: string[] = [];
    const plugin: NervurePlugin = {
      id: 'probe',
      beforeDraw: (x) => {
        calls.push('before');
        x.add('rect', { width: 1, height: 1 }, 'below');
      },
      afterDraw: (x) => {
        calls.push(`after ${Math.round(x.area.width)} ${x.empty}`);
        x.add('text', { x: 1, y: 1 }, 'above', '<b>');
      },
      onDestroy: () => calls.push('destroy'),
    };
    const { c } = make(sales, { plugins: [plugin] });
    const parts = [...c.svg.children].map((e) => e.getAttribute('data-part'));
    expect(parts.indexOf('plugins-below')).toBeLessThan(parts.indexOf('chart'));
    expect(parts.indexOf('plugins-above')).toBeGreaterThan(parts.indexOf('chart'));
    expect(c.svg.querySelector('[data-part="plugins-below"] rect')).not.toBeNull();
    expect(c.svg.querySelector('[data-part="plugins-above"] text')!.textContent).toBe('<b>');
    expect(calls[0]).toBe('before');
    // the area is inside the axes
    expect(Number(calls[1].split(' ')[1])).toBeLessThan(600);
    expect(calls[1]).toMatch(/false$/);
    c.destroy();
    expect(calls.at(-1)).toBe('destroy');
  });

  it('registerPlugin runs on every chart until removed; one by id', () => {
    const after = vi.fn();
    const remove = registerPlugin({ id: 'global', afterDraw: after });
    make(pie, { plugins: [{ id: 'global', afterDraw: after }] });
    expect(after).toHaveBeenCalledTimes(1);
    remove();
    make(pie);
    expect(after).toHaveBeenCalledTimes(1);
  });

  it('plotAreaBorder frames the area inside the axes', () => {
    const { c } = make(sales, { plugins: [plotAreaBorder({ radius: 4, fill: '#eee' })] });
    const border = c.svg.querySelector('[data-part="plot-border"]')!;
    expect(Number(border.getAttribute('x'))).toBeGreaterThan(0);
    expect(border.getAttribute('rx')).toBe('4');
    expect(c.svg.querySelector('[data-part="plugins-below"] [data-part="plot-area"]')).not.toBeNull();
  });

  it('centerLabel writes in the hole of a donut and of a gauge', () => {
    const { c } = make(
      { ...pie, inner: 0.6 },
      {
        plugins: [centerLabel({ text: (x) => `${(x.spec as { data: unknown[] }).data.length} parts`, sub: 'total' })],
      },
    );
    const words = c.svg.querySelectorAll('[data-part="center-label"]');
    expect([...words].map((e) => e.textContent)).toEqual(['2 parts', 'total']);
    expect(words[0].getAttribute('x')).toBe('300');
    const g = make({ type: 'gauge', value: 30 }, { plugins: [centerLabel({ text: 'CPU' })] }).c;
    expect(g.svg.querySelector('[data-part="center-label"]')!.textContent).toBe('CPU');
  });

  it('emptyState speaks only when there is no data', () => {
    const empty = make(
      { type: 'xy', categories: ['a'], series: [{ name: 's', data: [null] }] },
      {
        plugins: [emptyState({ text: 'Nothing yet' })],
      },
    ).c;
    expect(empty.svg.querySelector('[data-part="empty-state"]')!.textContent).toBe('Nothing yet');
    expect(make(pie, { plugins: [emptyState()] }).c.svg.querySelector('[data-part="empty-state"]')).toBeNull();
    const none = make({ type: 'pie', data: [] }, { plugins: [emptyState()] }).c;
    expect(none.svg.querySelector('[data-part="empty-state"]')!.textContent).toBe('No data');
  });
});

describe('wrappers pass the new options', () => {
  it('Vue: @click, @hover, tooltip and plugins', async () => {
    const onClick = vi.fn();
    const onHover = vi.fn();
    const d = host();
    let handle: ReturnType<typeof createChart> | undefined;
    createApp({
      render: () =>
        h(NervureChart, {
          spec: pie,
          animation: false,
          tooltip: { format: () => 'custom' },
          plugins: [centerLabel({ text: 'Vue' })],
          onClick,
          onHover,
          onReady: (x: ReturnType<typeof createChart>) => (handle = x),
        }),
    }).mount(d);
    await nextTick();
    const slice = handle!.svg.querySelector('[data-series="A"]')!;
    move(slice, 10, 10);
    click(slice);
    expect(onHover.mock.calls[0][0]).toMatchObject({ label: 'A' });
    expect(onClick.mock.calls[0][0]).toMatchObject({ label: 'A' });
    expect(d.querySelector('.nervure-tooltip')!.textContent).toBe('custom');
    expect(handle!.svg.querySelector('[data-part="center-label"]')!.textContent).toBe('Vue');
  });

  it('Svelte action and the element', () => {
    const onClick = vi.fn();
    const d = host();
    const action = svelteChart(d, { spec: pie, animation: false, onClick });
    click(d.querySelector('[data-series="B"]')!);
    expect(onClick.mock.calls[0][0]).toMatchObject({ label: 'B' });
    action.destroy();

    const e = document.createElement('nervure-chart') as HTMLElement & {
      spec: ChartSpec;
      options: RenderOptions;
      chart: ReturnType<typeof createChart> | null;
    };
    document.body.appendChild(e);
    const heard = vi.fn();
    e.addEventListener('point-click', (x) => heard((x as CustomEvent).detail));
    e.options = { animation: false };
    e.spec = pie;
    click(e.chart!.svg.querySelector('[data-series="A"]')!);
    expect(heard.mock.calls[0][0]).toMatchObject({ label: 'A', type: 'pie' });
  });
});
