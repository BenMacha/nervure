import { createChart } from '../src/index.ts';
import type { ChartSpec } from '../src/types.ts';
const M = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const w = (a: number, b: number) => M.map((_, i) => Math.round(a + b * Math.sin(i / 1.7) + i * b * 0.12));
const R = '#d1495b';
const V = '#2a9d8f';
const N = '#30466b';
const G = '#b8b4ad';
const charts: [string, ChartSpec][] = [
  [
    'Lines',
    {
      type: 'xy',
      categories: M,
      legend: true,
      series: [
        { name: '2026', data: w(80, 22), color: R },
        { name: '2025', data: w(70, 18), color: V, dashed: true },
      ],
    },
  ],
  [
    'Area',
    {
      type: 'xy',
      categories: M,
      series: [{ name: 'Revenue', kind: 'area', data: w(800, 200), color: N, dots: false }],
    },
  ],
  [
    'Range',
    {
      type: 'xy',
      categories: M,
      legend: true,
      grid: 'dashed',
      series: [
        { name: 'Range', kind: 'band', low: w(60, 15), data: w(100, 22), color: V },
        { name: 'Median', data: w(80, 18), color: V, dots: false, width: 2.5 },
      ],
    },
  ],
  [
    'Bars',
    {
      type: 'xy',
      categories: M,
      series: [{ name: 'Orders', kind: 'bar', data: w(40, 14), color: R, showLabel: true }],
    },
  ],
  [
    'Horizontal bars, negative values',
    {
      type: 'xy',
      horizontal: true,
      categories: ['A very long name that will be shortened', 'Area B', 'Area C', 'Area D', 'Area E'],
      series: [
        {
          name: 'Change',
          kind: 'bar',
          data: [42, 31, 12, -8, -21],
          color: N,
          showLabel: true,
          colors: [undefined, undefined, undefined, R, R],
        },
      ],
    },
  ],
  [
    'Stacked with totals',
    {
      type: 'xy',
      horizontal: true,
      stacked: true,
      totals: true,
      legend: true,
      categories: ['Area A', 'Area B', 'Area C', 'Area D'],
      series: [
        { name: 'Coffee', kind: 'bar', data: [40, 25, 12, 30], color: R },
        { name: 'Tea', kind: 'bar', data: [18, 0, 9, 14], color: N },
        { name: 'Juice', kind: 'bar', data: [6, 4, 2, 0], color: V },
      ],
    },
  ],
  [
    'Two axes',
    {
      type: 'xy',
      legend: true,
      categories: M,
      axes: [{ side: 'left' }, { side: 'right' }],
      series: [
        { name: 'Revenue', kind: 'bar', data: w(900, 200), color: G },
        { name: 'Visits', data: w(40, 10), color: N, axis: 1, dots: false },
        { name: 'Sign-ups', data: w(22, 6), color: R, axis: 1, dots: false },
      ],
    },
  ],
  [
    'Donut',
    {
      type: 'pie',
      data: [
        { name: 'Search', value: 42, color: R },
        { name: 'Direct', value: 31, color: N },
        { name: 'Social', value: 18, color: V },
        { name: 'E-mail', value: 5, color: G },
        { name: 'Print', value: 2, color: '#e9b44c' },
        { name: 'Events', value: 1, color: '#7a5195' },
      ],
    },
  ],
  [
    'Radar',
    {
      type: 'radar',
      indicators: ['Speed', 'Range', 'Comfort', 'Price', 'Safety', 'Design'].map((name) => ({ name, max: 100 })),
      series: [
        { name: '2025', values: [60, 70, 55, 80, 40, 65], color: G },
        { name: '2026', values: [75, 72, 68, 85, 62, 70], color: R },
      ],
    },
  ],
  ['Gauge', { type: 'gauge', value: 57.3, color: V, unit: ' %', name: 'Target 60 %' }],
  [
    'Scatter',
    {
      type: 'scatter',
      color: R,
      xLabel: 'Shops',
      yLabel: 'Visits per shop',
      data: Array.from({ length: 34 }, (_, i) => ({
        x: 5 + ((i * 37) % 60),
        y: 20 + ((i * 53) % 80),
        r: (i * 29) % 100,
        label: `Zone ${i}`,
        color: i % 5 ? undefined : N,
      })),
    },
  ],
  [
    'Gaps and a single point',
    {
      type: 'xy',
      categories: M,
      series: [{ name: 'Series', data: [3, 4, null, 5, null, null, 6, 7, 6.5, null, 8, 9], color: N }],
    },
  ],
  [
    'Target, note, axis titles',
    {
      type: 'xy',
      categories: M,
      heading: 'Orders',
      subheading: 'smooth line, reference line and note',
      xTitle: 'Month',
      axes: [{ title: 'Orders' }],
      lines: [{ value: 75, label: 'Target 75', color: V }],
      annotations: [{ at: 'May', value: w(60, 20)[4], text: 'New shop' }],
      series: [{ name: 'Orders', data: w(60, 20), curve: 'smooth', dots: false }],
    },
  ],
  [
    'Steps and labels',
    {
      type: 'xy',
      categories: M.slice(0, 6),
      series: [{ name: 'Price', data: [10, 10, 12, 15, 14, 18], curve: 'step', showLabel: true, color: R }],
    },
  ],
  [
    'Rotated labels',
    {
      type: 'xy',
      labelAngle: -45,
      categories: [
        'North coast',
        'South coast',
        'Old harbour',
        'Green valley',
        'Upper town',
        'Lakeside',
        'West hills',
        'Central station',
      ],
      series: [{ name: 'Visits', kind: 'bar', data: [32, 28, 25, 21, 18, 14, 9, 6], showLabel: true }],
    },
  ],
  [
    'Treemap',
    {
      type: 'treemap',
      data: [
        ['Bread', 48],
        ['Fruit', 36],
        ['Cheese', 27],
        ['Coffee', 22],
        ['Tea', 17],
        ['Juice', 12],
        ['Nuts', 8],
        ['Honey', 6],
        ['Salt', 3],
      ].map(([name, value]) => ({ name: String(name), value: Number(value) })),
    },
  ],
  [
    'Packed circles',
    {
      type: 'pack',
      data: [
        ['Bread', 48],
        ['Fruit', 36],
        ['Cheese', 27],
        ['Coffee', 22],
        ['Tea', 17],
        ['Juice', 12],
        ['Nuts', 8],
        ['Honey', 6],
        ['Salt', 3],
      ].map(([name, value]) => ({ name: String(name), value: Number(value) })),
    },
  ],
  [
    'Funnel',
    {
      type: 'funnel',
      data: [
        { name: 'Visitors', value: 5200 },
        { name: 'Sign-ups', value: 1850 },
        { name: 'Trials', value: 940 },
        { name: 'Customers', value: 310 },
      ],
    },
  ],
  [
    'Waterfall',
    {
      type: 'waterfall',
      data: [
        { name: 'Start', value: 120, total: true },
        { name: 'New', value: 45 },
        { name: 'Upsell', value: 18 },
        { name: 'Lost', value: -32 },
        { name: 'End', value: 151, total: true },
      ],
    },
  ],
  [
    'Heatmap',
    {
      type: 'heatmap',
      rows: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
      columns: ['8 h', '10 h', '12 h', '14 h', '16 h', '18 h'],
      labels: true,
      color: V,
      values: [
        [2, 5, 9, 7, 4, 1],
        [3, 6, 11, 8, 5, 2],
        [2, 7, 14, 9, 6, null],
        [4, 8, 12, 10, 7, 3],
        [5, 9, 10, 6, 3, 1],
      ],
    },
  ],
  [
    'Timeline',
    {
      type: 'timeline',
      rows: ['Reviews', 'Design', 'Build', 'Launch'],
      now: Date.UTC(2026, 4, 20),
      nowLabel: 'Today',
      marks: [
        { row: 'Reviews', at: Date.UTC(2026, 1, 10), label: 'First review' },
        { row: 'Reviews', at: Date.UTC(2026, 4, 2), label: 'Second review' },
      ],
      bars: [
        { row: 'Design', start: Date.UTC(2026, 0, 12), end: Date.UTC(2026, 2, 5) },
        { row: 'Build', start: Date.UTC(2026, 1, 20), end: Date.UTC(2026, 5, 15) },
        { row: 'Launch', start: Date.UTC(2026, 5, 10), end: Date.UTC(2026, 6, 30) },
      ],
    },
  ],
  [
    'Radial tree',
    {
      type: 'tree',
      root: {
        name: 'Company',
        children: ['Sales', 'Product', 'Support', 'Finance'].map((name, i) => ({
          name,
          children: Array.from({ length: 4 + i * 2 }, (_, k) => ({ name: `${name} ${k + 1}` })),
        })),
      },
    },
  ],
  [
    'Sparkline',
    {
      type: 'xy',
      bare: true,
      categories: M,
      series: [{ name: 'Trend', kind: 'area', data: w(30, 12), curve: 'smooth', dots: false }],
    },
  ],
  ['Gauge with a target', { type: 'gauge', value: 64, target: 80, unit: ' %', name: 'Goal 80 %' }],
];
for (const [t, spec] of charts) {
  const s = document.createElement('section');
  s.innerHTML = '<h2></h2><div class="c"></div>';
  s.querySelector('h2')!.textContent = t;
  document.querySelector('#m')!.appendChild(s);
  createChart(s.querySelector<HTMLElement>('.c')!, spec, { locale: 'en-GB' });
}
