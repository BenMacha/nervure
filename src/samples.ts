import type { ChartSpec } from './types.ts';

/** Made-up data for each chart type: the gallery, the editor and the tests use it. The same seed gives the same data. */
export interface Rand {
  (from: number, to: number): number;
  pick: <T>(list: readonly T[]) => T;
  some: <T>(list: readonly T[], count: number) => T[];
  walk: (count: number, start: number, move: number, floor?: number) => number[];
  normal: (count: number, mean: number, spread: number) => number[];
}

export function random(seed: number): Rand {
  let state = (seed * 2654435761 + 1) >>> 0;
  const next = (): number => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const r = ((from, to) => Math.round(from + next() * (to - from))) as Rand;
  r.pick = (list) => list[Math.floor(next() * list.length)];
  r.some = (list, count) =>
    list
      .map((v) => ({ v, k: next() }))
      .sort((a, b) => a.k - b.k)
      .slice(0, count)
      .map((x) => x.v);
  r.walk = (count, start, move, floor = 0) => {
    let v = start;
    return Array.from({ length: count }, () => {
      v = Math.max(floor, v + (next() - 0.46) * move);
      return Math.round(v * 10) / 10;
    });
  };
  r.normal = (count, mean, spread) =>
    Array.from(
      { length: count },
      () =>
        Math.round((mean + spread * Math.sqrt(-2 * Math.log(1 - next())) * Math.cos(2 * Math.PI * next())) * 10) / 10,
    );
  return r;
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const FOODS = [
  'Bread',
  'Fruit',
  'Cheese',
  'Coffee',
  'Tea',
  'Juice',
  'Nuts',
  'Honey',
  'Rice',
  'Olives',
  'Dates',
  'Soup',
];
const CITIES = ['Tunis', 'Sfax', 'Sousse', 'Bizerte', 'Gabes', 'Kairouan', 'Tozeur', 'Nabeul', 'Mahdia', 'Djerba'];
const TEAMS = ['North', 'South', 'East', 'West', 'Centre'];
const STAGES = ['Visitors', 'Sign-ups', 'Trials', 'Customers', 'Subscribers'];
const DAY = 86400000;
const items = (r: Rand, count: number, from = 8, to = 90, names = FOODS) =>
  r.some(names, count).map((name) => ({ name, value: r(from, to) }));
const falling = (r: Rand, count: number) => {
  let v = r(4000, 9000);
  return STAGES.slice(0, count).map((name) => {
    const d = { name, value: v };
    v = Math.round((v * r(35, 78)) / 100);
    return d;
  });
};
const candles = (r: Rand, count: number) => {
  let last = r(80, 160);
  return Array.from({ length: count }, (_, i) => {
    const open = last;
    const close = Math.round(Math.max(5, open + r(-70, 78) / 10) * 10) / 10;
    last = close;
    return {
      label: `${1 + (i % 28)} ${MONTHS[Math.floor(i / 28) % 12]}`,
      open,
      close,
      high: Math.round((Math.max(open, close) + r(2, 40) / 10) * 10) / 10,
      low: Math.round((Math.min(open, close) - r(2, 40) / 10) * 10) / 10,
      volume: r(200, 1800),
    };
  });
};
const shops = (r: Rand) =>
  TEAMS.slice(0, 4).map((name) => ({
    name,
    children: r.some(CITIES, r(2, 4)).map((city) => ({ name: city, value: r(6, 40) })),
  }));
const flows = (r: Rand) =>
  [
    ['Search', 'Home'],
    ['Social', 'Home'],
    ['E-mail', 'Product'],
    ['Search', 'Product'],
    ['Home', 'Product'],
    ['Home', 'Exit'],
    ['Product', 'Basket'],
    ['Product', 'Exit'],
    ['Basket', 'Order'],
    ['Basket', 'Exit'],
  ].map(([source, target]) => ({ source, target, value: r(8, 60) }));
const tree = () => ({
  name: 'Company',
  children: [
    ['Sales', 'Shops', 'Web', 'Export'],
    ['Product', 'Design', 'Build', 'Test'],
    ['Support', 'Phone', 'Chat'],
    ['Finance', 'Buying', 'Payroll'],
  ].map(([name, ...kids]) => ({ name, children: kids.map((k) => ({ name: k })) })),
});
const samples3 = (r: Rand, n = 4) =>
  TEAMS.slice(0, n).map((name) => ({ name, values: r.normal(r(40, 80), r(30, 70), r(6, 16)) }));

export const samples: Record<string, (r: Rand) => ChartSpec> = {
  line: (r) => ({
    type: 'xy',
    categories: MONTHS,
    legend: true,
    zoom: true,
    series: [
      { name: 'This year', data: r.walk(12, r(50, 90), 22), curve: 'smooth' },
      { name: 'Last year', data: r.walk(12, r(45, 80), 18), dashed: true, dots: false },
    ],
  }),
  area: (r) => ({
    type: 'xy',
    categories: MONTHS,
    series: [{ name: 'Revenue', kind: 'area', data: r.walk(12, r(400, 900), 180), curve: 'smooth', dots: false }],
  }),
  steps_line: (r) => ({
    type: 'xy',
    categories: MONTHS,
    series: [{ name: 'Price', data: r.walk(12, 20, 6), curve: 'step', dots: false }],
  }),
  band: (r) => {
    const mid = r.walk(12, 80, 18);
    return {
      type: 'xy',
      categories: MONTHS,
      legend: true,
      series: [
        { name: 'Range', kind: 'band', low: mid.map((v) => v - 14), data: mid.map((v) => v + 16), color: '#2a9d8f' },
        { name: 'Median', data: mid, color: '#2a9d8f', dots: false },
      ],
    };
  },
  bar: (r) => ({
    type: 'xy',
    categories: MONTHS.slice(0, 8),
    series: [{ name: 'Orders', kind: 'bar', data: Array.from({ length: 8 }, () => r(20, 90)), showLabel: true }],
  }),
  bar_horizontal: (r) => ({
    type: 'xy',
    horizontal: true,
    categories: r.some(CITIES, 7),
    series: [{ name: 'Visits', kind: 'bar', data: Array.from({ length: 7 }, () => r(12, 95)), showLabel: true }],
  }),
  bar_grouped: (r) => ({
    type: 'xy',
    categories: DAYS,
    legend: true,
    series: ['Shop', 'Web'].map((name) => ({ name, kind: 'bar' as const, data: DAYS.map(() => r(20, 80)) })),
  }),
  bar_stacked: (r) => ({
    type: 'xy',
    categories: DAYS,
    legend: true,
    stacked: true,
    series: ['Coffee', 'Tea', 'Juice'].map((name) => ({
      name,
      kind: 'bar' as const,
      data: DAYS.map(() => r(10, 40)),
      showLabel: false,
    })),
  }),
  mixed: (r) => ({
    type: 'xy',
    categories: MONTHS,
    legend: true,
    axes: [{ title: 'Revenue' }, { side: 'right', title: 'Margin' }],
    series: [
      { name: 'Revenue', kind: 'bar', data: MONTHS.map(() => r(400, 1200)) },
      { name: 'Margin', axis: 1, data: r.walk(12, 20, 6), curve: 'smooth' },
    ],
  }),
  log: (r) => ({
    type: 'xy',
    categories: MONTHS,
    axes: [{ scale: 'log' }],
    series: [
      { name: 'Users', data: MONTHS.map((_, i) => Math.round(8 * 1.9 ** i * (1 + r(0, 40) / 100))), curve: 'smooth' },
    ],
  }),
  sparkline: (r) => ({
    type: 'xy',
    bare: true,
    categories: MONTHS,
    series: [{ name: 'Trend', kind: 'area', data: r.walk(12, 40, 14), curve: 'smooth', dots: false }],
  }),
  pie: (r) => ({ type: 'pie', inner: 0, data: items(r, 5) }),
  donut: (r) => {
    const data = items(r, 5);
    return { type: 'pie', center: String(data.reduce((t, d) => t + d.value, 0)), data };
  },
  radar: (r) => ({
    type: 'radar',
    indicators: ['Speed', 'Range', 'Comfort', 'Price', 'Safety', 'Design'].map((name) => ({ name, max: 100 })),
    series: ['2025', '2026'].map((name) => ({ name, values: Array.from({ length: 6 }, () => r(35, 95)) })),
  }),
  gauge: (r) => ({ type: 'gauge', value: r(20, 95), target: 80, unit: ' %', name: 'Goal 80 %' }),
  scatter: (r) => ({
    type: 'scatter',
    xLabel: 'Price',
    yLabel: 'Sales',
    legend: true,
    data: Array.from({ length: 42 }, (_, i) => ({
      x: r(5, 65),
      y: r(10, 100),
      r: r(0, 100),
      label: `Item ${i + 1}`,
      group: TEAMS[i % 3],
    })),
  }),
  heatmap: (r) => ({
    type: 'heatmap',
    rows: DAYS.slice(0, 5),
    columns: ['8 h', '10 h', '12 h', '14 h', '16 h', '18 h'],
    labels: true,
    color: '#2a9d8f',
    values: Array.from({ length: 5 }, () => Array.from({ length: 6 }, () => r(1, 30))),
  }),
  timeline: (r) => {
    const t = Date.UTC(2026, 0, 8);
    return {
      type: 'timeline',
      rows: ['Design', 'Build', 'Test', 'Launch'],
      now: t + 110 * DAY,
      nowLabel: 'Today',
      bars: ['Design', 'Build', 'Test', 'Launch'].map((row, i) => ({
        row,
        start: t + (i * 40 + r(0, 12)) * DAY,
        end: t + (i * 40 + r(45, 75)) * DAY,
      })),
    };
  },
  treemap: (r) => ({ type: 'treemap', data: items(r, 9) }),
  pack: (r) => ({ type: 'pack', data: items(r, 10) }),
  funnel: (r) => ({ type: 'funnel', data: falling(r, 4) }),
  waterfall: (r) => {
    const a = r(90, 160);
    const steps = [r(20, 60), r(10, 40), -r(10, 50), -r(5, 30)];
    return {
      type: 'waterfall',
      data: [
        { name: 'Start', value: a, total: true },
        ...['New', 'Upsell', 'Lost', 'Refunds'].map((name, i) => ({ name, value: steps[i] })),
        { name: 'End', value: a + steps.reduce((x, y) => x + y), total: true },
      ],
    };
  },
  tree: () => ({ type: 'tree', root: tree() }),
  candlestick: (r) => ({ type: 'candlestick', data: candles(r, 60), averages: [5, 20], volume: true, zoom: true }),
  ohlc: (r) => ({ type: 'ohlc', data: candles(r, 36) }),
  heikinashi: (r) => ({ type: 'heikinashi', data: candles(r, 44) }),
  renko: (r) => ({ type: 'renko', data: candles(r, 80).map((d) => ({ label: d.label, close: d.close })) }),
  kagi: (r) => ({ type: 'kagi', data: candles(r, 120).map((d) => ({ label: d.label, close: d.close })) }),
  violin: (r) => ({ type: 'violin', data: samples3(r) }),
  beeswarm: (r) => ({ type: 'beeswarm', data: samples3(r, 3) }),
  ridgeline: (r) => ({ type: 'ridgeline', data: samples3(r, 5) }),
  histogram: (r) => ({ type: 'histogram', values: r.normal(300, 50, 14), curve: true }),
  errorbar: (r) => ({
    type: 'errorbar',
    data: r.some(CITIES, 6).map((name) => {
      const value = r(30, 80);
      return { name, value, low: value - r(4, 16), high: value + r(4, 16) };
    }),
  }),
  boxplot: (r) => ({ type: 'boxplot', data: samples3(r) }),
  hexbin: (r) => {
    const a = r.normal(420, 40, 12);
    const b = r.normal(420, 30, 8);
    return { type: 'hexbin', xLabel: 'Width', yLabel: 'Height', data: a.map((x, i) => ({ x, y: b[i] + x * 0.4 })) };
  },
  lollipop: (r) => ({ type: 'lollipop', data: items(r, 8) }),
  dumbbell: (r) => ({
    type: 'dumbbell',
    fromName: '2025',
    toName: '2026',
    data: r.some(CITIES, 6).map((name) => ({ name, from: r(20, 60), to: r(35, 95) })),
  }),
  bullet: (r) => ({
    type: 'bullet',
    data: ['Revenue', 'Margin', 'Orders', 'New clients'].map((name) => ({
      name,
      value: r(40, 95),
      target: r(60, 92),
      ranges: [40, 70, 100],
    })),
  }),
  slope: (r) => ({
    type: 'slope',
    columns: ['2025', '2026'],
    data: r.some(CITIES, 6).map((name) => ({ name, from: r(20, 90), to: r(20, 90) })),
  }),
  bump: (r) => {
    const cols = [0, 1, 2, 3, 4, 5].map(() => r.some([1, 2, 3, 4, 5], 5));
    return {
      type: 'bump',
      categories: MONTHS.slice(0, 6),
      series: TEAMS.map((name, i) => ({ name, ranks: cols.map((x) => x[i]) })),
    };
  },
  pareto: (r) => ({ type: 'pareto', data: items(r, 7) }),
  likert: (r) => ({
    type: 'likert',
    answers: ['Never', 'Rarely', 'Sometimes', 'Often', 'Always'],
    data: ['Easy to use', 'Fast', 'Good price', 'Would return'].map((name) => ({
      name,
      values: Array.from({ length: 5 }, () => r(4, 40)),
    })),
  }),
  population: (r) => {
    const ages = ['0-9', '10-19', '20-29', '30-39', '40-49', '50-59', '60-69', '70-79', '80+'];
    return {
      type: 'population',
      categories: ages,
      left: { name: 'Men', data: ages.map((_, i) => r(30, 44) - i * 2) },
      right: { name: 'Women', data: ages.map((_, i) => r(30, 46) - i * 2) },
    };
  },
  marimekko: (r) => ({
    type: 'marimekko',
    columns: TEAMS.slice(0, 4),
    series: ['Shop', 'Web', 'Phone'].map((name) => ({ name, data: [0, 1, 2, 3].map(() => r(10, 60)) })),
  }),
  pictogram: (r) => ({
    type: 'pictogram',
    unit: 10,
    shape: r.pick(['person', 'star', 'house'] as const),
    data: items(r, 5, 25, 105, TEAMS),
  }),
  waffle: (r) => ({ type: 'waffle', data: items(r, 4) }),
  progress: (r) => ({
    type: 'progress',
    unit: ' %',
    data: ['Design', 'Build', 'Test', 'Launch'].map((name) => ({ name, value: r(15, 100) })),
  }),
  bars3d: (r) => ({
    type: 'bars3d',
    rows: ['2024', '2025', '2026'],
    columns: ['Q1', 'Q2', 'Q3', 'Q4'],
    values: [0, 1, 2].map(() => [0, 1, 2, 3].map(() => r(20, 100))),
  }),
  stream: (r) => ({
    type: 'stream',
    categories: MONTHS,
    series: FOODS.slice(0, 5).map((name) => ({ name, data: r.walk(12, r(20, 50), 18, 4) })),
  }),
  horizon: (r) => ({
    type: 'horizon',
    categories: Array.from({ length: 48 }, (_, i) => `${i} h`),
    series: TEAMS.map((name) => ({ name, data: r.walk(48, 0, 14, -60) })),
  }),
  parallel: (r) => ({
    type: 'parallel',
    axes: ['Price', 'Speed', 'Range', 'Weight', 'Score'],
    data: Array.from({ length: 24 }, (_, i) => ({
      name: `Model ${i + 1}`,
      group: TEAMS[i % 3],
      values: [r(10, 60), r(80, 220), r(150, 600), r(600, 1900), r(1, 10)],
    })),
  }),
  kpi: (r) => ({
    type: 'kpi',
    label: 'Monthly revenue',
    value: r(1800000, 6400000),
    format: { currency: 'EUR', compact: true, letters: ['K', 'M', 'B'] },
    compare: [
      { value: r(1800000, 6000000), label: 'last year' },
      { value: r(3000000, 5000000), label: 'target' },
    ],
    trend: r.walk(14, 40, 12),
  }),
  rose: (r) => ({ type: 'rose', data: items(r, 8) }),
  radialbar: (r) => ({
    type: 'radialbar',
    unit: ' %',
    data: ['Design', 'Build', 'Test', 'Launch'].map((name) => ({ name, value: r(20, 98) })),
  }),
  polar: (r) => ({
    type: 'polar',
    categories: Array.from({ length: 24 }, (_, i) => `${i} h`),
    series: ['Week', 'Week-end'].map((name) => ({ name, data: r.walk(24, 30, 20, 4) })),
  }),
  chord: (r) => ({ type: 'chord', names: TEAMS, matrix: TEAMS.map(() => TEAMS.map(() => r(2, 40))) }),
  liquid: (r) => ({
    type: 'liquid',
    value: r(15, 92),
    unit: ' %',
    shape: r.pick(['circle', 'drop', 'square'] as const),
  }),
  thermometer: (r) => ({ type: 'thermometer', min: -10, max: 45, value: r(-5, 42), unit: ' °C' }),
  speedometer: (r) => ({ type: 'speedometer', value: r(10, 180), max: 200, unit: ' km/h' }),
  venn: (r) => ({
    type: 'venn',
    sets: [
      { name: 'Readers', value: r(60, 100) },
      { name: 'Buyers', value: r(40, 80) },
      { name: 'Members', value: r(30, 60) },
    ],
    overlaps: [
      { of: [0, 1], value: r(12, 30) },
      { of: [0, 2], value: r(8, 22) },
      { of: [1, 2], value: r(6, 18) },
      { of: [0, 1, 2], value: r(2, 6) },
    ],
  }),
  sankey: (r) => ({ type: 'sankey', links: flows(r) }),
  arc: (r) => ({ type: 'arc', links: flows(r) }),
  network: (r) => {
    const nodes = Array.from({ length: 18 }, (_, i) => ({
      id: `n${i}`,
      label: i < 10 ? CITIES[i] : FOODS[i - 10],
      value: r(4, 60),
      group: TEAMS[i % 3],
    }));
    return {
      type: 'network',
      nodes,
      links: nodes
        .slice(1)
        .flatMap((n, i) => [
          { source: n.id, target: nodes[r(0, i)].id },
          ...(i % 4 === 0 ? [{ source: n.id, target: nodes[r(0, 17)].id }] : []),
        ]),
    };
  },
  pipeline: (r) => ({ type: 'pipeline', flow: true, data: falling(r, 5) }),
  tunnel: (r) => ({ type: 'tunnel', shape: r.pick(['round', 'square'] as const), data: falling(r, 5) }),
  sunburst: (r) => ({ type: 'sunburst', data: shops(r) }),
  icicle: (r) => ({ type: 'icicle', data: shops(r) }),
  dendrogram: () => ({ type: 'dendrogram', root: tree() }),
  flowchart: () => ({
    type: 'flowchart',
    nodes: [
      { id: 'start', label: 'Order received', shape: 'round' },
      { id: 'stock', label: 'In stock?', shape: 'diamond' },
      { id: 'buy', label: 'Order from supplier' },
      { id: 'pay', label: 'Payment', shape: 'data' },
      { id: 'ok', label: 'Paid?', shape: 'diamond' },
      { id: 'pack', label: 'Pack and send' },
      { id: 'mail', label: 'Remind the client', shape: 'hexagon' },
      { id: 'end', label: 'Delivered', shape: 'round' },
    ],
    links: [
      { from: 'start', to: 'stock' },
      { from: 'stock', to: 'pay', label: 'yes' },
      { from: 'stock', to: 'buy', label: 'no' },
      { from: 'buy', to: 'ok', dashed: true },
      { from: 'pay', to: 'ok' },
      { from: 'ok', to: 'pack', label: 'yes' },
      { from: 'ok', to: 'mail', label: 'no' },
      { from: 'mail', to: 'pay', dashed: true },
      { from: 'pack', to: 'end' },
    ],
  }),
  orgchart: (r) => ({
    type: 'orgchart',
    root: {
      name: r.pick(['Amira', 'Youssef', 'Lina']),
      role: 'Director',
      children: [
        {
          name: 'Sami',
          role: 'Sales',
          children: [
            { name: 'Nour', role: 'Shops' },
            { name: 'Adam', role: 'Web' },
          ],
        },
        {
          name: 'Ines',
          role: 'Product',
          children: [
            { name: 'Omar', role: 'Design' },
            { name: 'Sara', role: 'Build' },
          ],
        },
        { name: 'Karim', role: 'Finance' },
      ],
    },
  }),
  mindmap: () => ({ type: 'mindmap', root: tree() }),
  sequence: () => ({
    type: 'sequence',
    actors: ['Browser', 'Server', 'Database'],
    messages: [
      { from: 'Browser', to: 'Server', text: 'Sign in' },
      { from: 'Server', to: 'Database', text: 'Find the user' },
      { from: 'Database', to: 'Server', text: 'User', dashed: true },
      { from: 'Server', to: 'Server', text: 'Check the password' },
      { from: 'Server', to: 'Browser', text: 'Token', dashed: true },
    ],
  }),
  er: () => ({
    type: 'er',
    entities: [
      { name: 'Client', fields: ['id', 'name', 'email'] },
      { name: 'Order', fields: ['id', 'client_id', 'date', 'total'] },
      { name: 'Line', fields: ['order_id', 'product_id', 'quantity'] },
      { name: 'Product', fields: ['id', 'name', 'price'] },
    ],
    relations: [
      { from: 'Client', to: 'Order', label: '1 to n' },
      { from: 'Order', to: 'Line', label: '1 to n' },
      { from: 'Line', to: 'Product', label: 'n to 1' },
    ],
  }),
  quadrant: (r) => ({
    type: 'quadrant',
    zones: ['Plan', 'Do first', 'Delegate', 'Drop'],
    xLabel: 'Urgency',
    yLabel: 'Importance',
    data: r.some(FOODS, 8).map((name) => ({ name, x: r(0, 100), y: r(0, 100) })),
  }),
  fishbone: () => ({
    type: 'fishbone',
    effect: 'Late delivery',
    causes: [
      { name: 'People', items: ['Training', 'Absences'] },
      { name: 'Method', items: ['Planning', 'Priorities'] },
      { name: 'Machines', items: ['Failures', 'Speed'] },
      { name: 'Material', items: ['Stock', 'Quality'] },
      { name: 'Place', items: ['Traffic', 'Space'] },
      { name: 'Measure', items: ['Estimates', 'Alerts'] },
    ],
  }),
  cycle: () => ({ type: 'cycle', center: 'Improve', steps: ['Plan', 'Do', 'Check', 'Act', 'Share'] }),
  triangle: (r) => ({
    type: 'triangle',
    data: ['Vision', 'Goals', 'Projects', 'Tasks'].map((name, i) => ({ name, value: r(1, 4) * 4 ** i })),
  }),
  kanban: (r) => {
    const people = ['Amira Ben Ali', 'Omar Jaziri', 'Sara Mejri', 'Nour Ayari'];
    const tags = ['Design', 'API', 'Docs', 'Bug'];
    const tasks = [
      'Sign-up page',
      'Price export',
      'Dark theme',
      'Map legend',
      'Search',
      'Invoices',
      'Onboarding',
      'Release notes',
      'Cache',
      'Mobile menu',
      'Alerts',
      'Audit log',
    ];
    let t = 0;
    const cards = (n: number) =>
      Array.from({ length: n }, () => ({
        title: tasks[t++ % tasks.length],
        tag: tags[r(0, tags.length - 1)],
        owner: people[r(0, people.length - 1)],
      }));
    return {
      type: 'kanban',
      columns: [
        { name: 'To do', cards: cards(r(3, 4)) },
        { name: 'Doing', limit: 3, cards: cards(r(2, 4)) },
        { name: 'Review', limit: 2, cards: cards(r(1, 3)) },
        { name: 'Done', cards: cards(r(2, 3)) },
      ],
    };
  },
  steps: (r) => ({
    type: 'steps',
    done: r(2, 4),
    data: [
      { name: 'Brief', text: 'Understand the need' },
      { name: 'Design', text: 'Draw two ideas' },
      { name: 'Build', text: 'Write and test' },
      { name: 'Launch', text: 'Open to everyone' },
    ],
  }),
  events: () => ({
    type: 'events',
    data: [
      { date: '2019', text: 'First shop' },
      { date: '2021', text: 'Online sales' },
      { date: '2023', text: 'Second country' },
      { date: '2024', text: 'New warehouse' },
      { date: '2026', text: 'One million clients' },
    ],
  }),
  hexmap: (r) => ({
    type: 'hexmap',
    color: '#2a9d8f',
    data: Array.from({ length: 28 }, (_, i) => ({
      name: `Z${i + 1}`,
      column: i % 7,
      row: Math.floor(i / 7),
      value: r(4, 99),
    })),
  }),
  ternary: (r) => ({
    type: 'ternary',
    axes: ['Sand', 'Clay', 'Silt'],
    data: Array.from({ length: 22 }, (_, i) => ({
      name: `Sample ${i + 1}`,
      values: [r(8, 70), r(5, 60), r(5, 60)] as [number, number, number],
    })),
  }),
  calendar: (r) => ({
    type: 'calendar',
    data: Array.from({ length: 240 }, (_, i) => ({
      date: new Date(Date.UTC(2026, 0, 1) + i * DAY).toISOString().slice(0, 10),
      value: Math.max(0, r(-4, 12)),
    })),
  }),
  punchcard: (r) => ({
    type: 'punchcard',
    rows: DAYS,
    columns: Array.from({ length: 12 }, (_, i) => `${i * 2} h`),
    values: DAYS.map(() => Array.from({ length: 12 }, () => r(0, 40))),
  }),
  wordcloud: (r) => ({ type: 'wordcloud', data: [...FOODS, ...CITIES].map((name) => ({ name, value: r(2, 100) })) }),
  triangles: (r) => ({
    type: 'triangles',
    color: '#7a5195',
    data: Array.from({ length: 21 }, (_, i) => ({ name: `T${i + 1}`, value: r(5, 99) })),
  }),
  pitch: (r) => {
    const names = ['Amine', 'Rami', 'Salim', 'Hedi', 'Nader', 'Karim', 'Yassin', 'Omar', 'Bilel', 'Adel', 'Sami'];
    const team = (name: string, formation: string, color: string) => ({
      color,
      name,
      formation,
      players: r.some(names, 11).map((n, i) => ({ name: n, number: i + 1 })),
    });
    return {
      type: 'pitch',
      teams: [
        team('Reds', r.pick(['4-3-3', '4-4-2', '3-5-2']), '#c8384f'),
        team('Blues', r.pick(['4-2-3-1', '5-3-2', '4-3-3']), '#2f5fae'),
      ],
      path: [
        [50, 50],
        [38, 30],
        [58, 22],
        [74, 48],
        [96, 50],
      ],
    };
  },
  circuit: (r) => ({
    type: 'circuit',
    track: r.pick(['city', 'oval', 'mountain'] as const),
    total: 12,
    runners: ['Lina', 'Sami', 'Nour', 'Adam', 'Ines', 'Omar'].map((name) => ({ name, laps: 6 + r(0, 190) / 100 })),
  }),
  barrace: (r) => ({
    type: 'barrace',
    top: 6,
    steps: Array.from({ length: 10 }, (_, i) => String(2017 + i)),
    series: r.some(CITIES, 9).map((name) => ({ name, values: r.walk(10, r(20, 60), 34, 2) })),
  }),
  ranking: (r) => ({
    type: 'ranking',
    top: 5,
    unit: ' pts',
    data: ['Amira Ben Ali', 'Youssef Trabelsi', 'Lina Gharbi', 'Omar Jaziri', 'Sara Mejri', 'Nour Ayari'].map(
      (name) => ({ name, value: r(120, 980), previousRank: r(1, 6) }),
    ),
  }),
  podium: (r) => {
    const names = r.some(['Lina', 'Adam', 'Nour', 'Sami', 'Ines'], 3);
    return {
      type: 'podium',
      unit: ' s',
      data: [58, 60, 63].map((v, i) => ({ name: names[i], value: v + r(0, 9) / 10 })),
    };
  },
  bracket: (r) => {
    const t = r.some(CITIES, 8);
    const play = (a: string, b: string) => {
      const x = r(0, 4);
      const y = (x + r(1, 3)) % 5;
      return { home: a, away: b, score: [x, y === x ? x + 1 : y] as [number, number] };
    };
    const won = (m: { home: string; away: string; score: [number, number] }) =>
      m.score[0] > m.score[1] ? m.home : m.away;
    const q = [0, 2, 4, 6].map((i) => play(t[i], t[i + 1]));
    const h = [0, 2].map((i) => play(won(q[i]), won(q[i + 1])));
    const f = play(won(h[0]), won(h[1]));
    return {
      type: 'bracket',
      rounds: [
        { name: 'Quarter-finals', matches: q },
        { name: 'Semi-finals', matches: h },
        { name: 'Final', matches: [f] },
      ],
    };
  },
  body: (r) => ({
    type: 'body',
    format: { percent: true },
    max: 100,
    values: {
      brain: r(30, 99),
      lungs: r(30, 99),
      heart: r(30, 99),
      liver: r(30, 99),
      stomach: r(30, 99),
      kidneys: r(30, 99),
    },
  }),
  organ: (r) => {
    const organ = r.pick(['heart', 'lungs', 'heart', 'brain', 'kidneys'] as const);
    return organ === 'heart'
      ? { type: 'organ', organ, value: r(58, 98), rate: r(58, 98), unit: ' bpm' }
      : { type: 'organ', organ, value: r(40, 99), unit: ' %' };
  },
  ecg: (r) => ({ type: 'ecg', rate: r(58, 110) }),
  floorplan: (r) => ({
    type: 'floorplan',
    unit: ' €/m²',
    rooms: [
      { name: 'Living room', x: 0, y: 0, width: 6, depth: 4.6 },
      { name: 'Kitchen', x: 6, y: 0, width: 3.4, depth: 3 },
      { name: 'Hall', x: 6, y: 3, width: 3.4, depth: 1.6 },
      { name: 'Bedroom', x: 0, y: 4.6, width: 4.2, depth: 3.8 },
      { name: 'Bathroom', x: 4.2, y: 4.6, width: 2.2, depth: 3.8 },
      { name: 'Office', x: 6.4, y: 4.6, width: 3, depth: 3.8 },
    ].map((x) => ({ ...x, value: r(28, 60) * 100 })),
  }),
  building: (r) => ({
    type: 'building',
    floors: ['5', '4', '3', '2', '1', '0'].map((f) => ({
      name: `Floor ${f}`,
      units: ['A', 'B', 'C', 'D'].map((u) => ({
        name: `${f}${u}`,
        state: r.pick(['free', 'let', 'sold', 'reserved']),
      })),
    })),
  }),
  tables: (r) => ({
    type: 'tables',
    tables: Array.from({ length: 12 }, (_, i) => ({
      name: `T${i + 1}`,
      x: (i % 4) * 33,
      y: Math.floor(i / 4) * 50,
      seats: r.pick([2, 4, 4, 6, 8]),
      state: r.pick(['free', 'busy', 'reserved', 'busy']),
      round: i % 3 !== 0,
    })),
  }),
  parliament: (r) => ({
    type: 'parliament',
    data: ['Left', 'Greens', 'Centre', 'Right', 'Others'].map((name) => ({ name, seats: r(18, 70) })),
  }),
  /* batch B */
  diverging: (r) => ({
    type: 'diverging',
    below: 'Fewer',
    above: 'More',
    sort: true,
    data: r.some(CITIES, 8).map((name) => ({ name, value: r(-40, 55) })),
  }),
  range: (r) => ({
    type: 'range',
    valueName: 'Today',
    data: r.some(CITIES, 6).map((name) => {
      const min = r(-4, 12);
      const max = min + r(8, 22);
      return { name, min, max, value: r(min, max) };
    }),
    format: { unit: '°C' },
  }),
  barcode: (r) => ({
    type: 'barcode',
    data: TEAMS.map((name) => ({ name, values: r.normal(r(18, 40), r(40, 70), r(6, 16)) })),
  }),
  cleveland: (r) => ({
    type: 'cleveland',
    valueName: 'This year',
    beforeName: 'Last year',
    data: r.some(CITIES, 8).map((name) => ({ name, value: r(30, 90), before: r(30, 90) })),
  }),
  circularbar: (r) => ({
    type: 'circularbar',
    sort: true,
    center: 'Sales',
    data: items(r, 12, 20, 100),
  }),
  facet: (r) => ({
    type: 'facet',
    categories: MONTHS,
    panels: TEAMS.slice(0, 4).map((name) => ({ name, data: r.walk(12, r(30, 60), 14) })),
  }),
  bubblematrix: (r) => ({
    type: 'bubblematrix',
    rows: TEAMS,
    columns: DAYS,
    values: TEAMS.map(() => DAYS.map(() => r(0, 100))),
  }),
  scorecard: (r) => ({
    type: 'scorecard',
    headings: ['Shop', 'Sales', 'vs last month'],
    sort: true,
    data: r.some(CITIES, 6).map((name) => {
      const value = r(200, 900);
      return { name, value, previous: Math.round((value * r(80, 125)) / 100) };
    }),
  }),
  nested: (r) => ({
    type: 'nested',
    valueName: 'Sales',
    targetName: 'Target',
    data: MONTHS.slice(0, 6).map((name) => ({ name, value: r(40, 100), target: r(70, 95) })),
  }),
  bar_stacked100: (r) => ({
    type: 'xy',
    categories: DAYS,
    legend: true,
    stacked: 'percent',
    series: ['Coffee', 'Tea', 'Juice'].map((name) => ({
      name,
      kind: 'bar' as const,
      data: DAYS.map(() => r(10, 40)),
    })),
  }),
  // batch C: finance and time
  pointfigure: (r) => ({
    type: 'pointfigure',
    data: candles(r, 160).map((d) => ({ label: d.label, close: d.close })),
    reversal: 3,
  }),
  depth: (r) => {
    const mid = r(980, 1020) / 10;
    const side = (sign: number) =>
      Array.from({ length: 24 }, (_, i) => ({
        price: Math.round((mid + sign * (0.05 + i * 0.12 + r(0, 5) / 100)) * 100) / 100,
        size: r(4, 40) + i * r(1, 6),
      }));
    return { type: 'depth', bids: side(-1), asks: side(1) };
  },
  volumeprofile: (r) => ({ type: 'volumeprofile', data: candles(r, 70), candles: true }),
  drawdown: (r) => ({
    type: 'drawdown',
    data: r
      .walk(120, 100, 6, 20)
      .map((value, i) => ({ label: `${MONTHS[i % 12]} ${2016 + Math.floor(i / 12)}`, value })),
  }),
  returns: (r) => ({
    type: 'returns',
    data: [2020, 2021, 2022, 2023, 2024, 2025].map((year, k) => ({
      year,
      months: MONTHS.map((_, m) => (k === 5 && m > 9 ? null : r(-70, 85) / 10)),
    })),
  }),
  spiral: (r) => ({
    type: 'spiral',
    period: 12,
    steps: MONTHS,
    turns: ['2021', '2022', '2023', '2024', '2025'],
    data: Array.from({ length: 60 }, (_, i) => ({
      label: `${MONTHS[i % 12]} ${2021 + Math.floor(i / 12)}`,
      value: Math.round(50 + 30 * Math.sin(((i % 12) / 12) * Math.PI * 2 - 1.2) + i * 0.4 + r(-8, 8)),
    })),
  }),
  gantt: (r) => {
    const start = Date.UTC(2026, 0, 5);
    const at = (days: number) => start + days * DAY;
    const a = r(8, 14);
    const b = a + r(10, 18);
    return {
      type: 'gantt',
      today: at(b + 4),
      tasks: [
        { id: 'brief', name: 'Brief', start: at(0), end: at(a), progress: 1 },
        { id: 'design', name: 'Design', start: at(a), end: at(b), progress: 1, after: ['brief'] },
        { id: 'build', name: 'Build', start: at(b), end: at(b + 28), progress: 0.35, after: ['design'] },
        { id: 'content', name: 'Content', start: at(b - 4), end: at(b + 18), progress: 0.6, after: ['brief'] },
        { id: 'test', name: 'Test', start: at(b + 28), end: at(b + 40), progress: 0, after: ['build', 'content'] },
        { id: 'launch', name: 'Launch', start: at(b + 42), after: ['test'] },
      ],
    };
  },
  milestones: () => ({
    type: 'milestones',
    data: [
      { date: 'Jan 2024', title: 'First idea', text: 'A sketch on paper and three people around a table.', done: true },
      { date: 'Jun 2024', title: 'Prototype', text: 'Ten testers use it every day for a month.', done: true },
      { date: 'Feb 2025', title: 'Public launch', text: 'Open to everybody, free for small teams.', done: true },
      { date: 'Oct 2025', title: 'Mobile app', text: 'The same tools in the pocket, offline too.', done: true },
      { date: 'May 2026', title: 'Ten thousand users', text: 'And a team of twelve.' },
      { date: '2027', title: 'Next steps', text: 'New languages and a plan for schools.' },
    ],
  }),
  clock: (r) => {
    const day = (peak: number, size: number) =>
      Array.from({ length: 24 }, (_, h) =>
        Math.max(0, Math.round(size * Math.exp(-(((h - peak) / 3.2) ** 2)) + r(0, size / 8))),
      );
    return {
      type: 'clock',
      series: [
        { name: 'Weekdays', data: day(13, 80).map((v, h) => v + Math.round(40 * Math.exp(-(((h - 8.5) / 1.6) ** 2)))) },
        { name: 'Weekend', data: day(16, 70) },
      ],
    };
  },
  // Batch A: distribution and statistics.
  density: (r) => ({ type: 'density', rug: true, xLabel: 'Minutes', data: samples3(r, 3) }),
  ecdf: (r) => ({ type: 'ecdf', xLabel: 'Delivery time (days)', data: samples3(r, 3) }),
  qq: (r) => ({
    type: 'qq',
    yLabel: 'Sample',
    data: [
      { name: 'Heights', values: r.normal(80, 170, 8) },
      { name: 'Waiting times', values: r.normal(80, 0, 1).map((v) => Math.round(Math.exp(v / 1.6) * 40 + 120)) },
    ],
  }),
  raincloud: (r) => ({ type: 'raincloud', data: samples3(r, 3) }),
  wilkinson: (r) => ({ type: 'wilkinson', xLabel: 'Score', values: r.normal(70, 60, 12) }),
  strip: (r) => ({ type: 'strip', data: samples3(r, 4).map((d) => ({ ...d, values: d.values.slice(0, r(20, 40)) })) }),
  contour: (r) => {
    const a = r.normal(160, 40, 9);
    const b = r.normal(160, 25, 7);
    const c = r.normal(120, 70, 7);
    const d = r.normal(120, 60, 6);
    return {
      type: 'contour',
      xLabel: 'Duration',
      yLabel: 'Wait',
      data: [...a.map((x, i) => ({ x, y: b[i] + x * 0.3 })), ...c.map((x, i) => ({ x, y: d[i] }))],
    };
  },
  regression: (r) => {
    const xs = Array.from({ length: 40 }, () => r(10, 90));
    const noise = r.normal(40, 0, 9);
    return {
      type: 'regression',
      xLabel: 'Hours of study',
      yLabel: 'Score',
      data: xs.map((x, i) => ({ x, y: Math.round(20 + x * 0.7 + noise[i]), label: `Student ${i + 1}` })),
    };
  },
  fan: (r) => {
    const history = r.walk(30, 100, 8, 40);
    const end = history[history.length - 1];
    const slope = r(-5, 15) / 10;
    const labels = Array.from({ length: 42 }, (_, i) => `${MONTHS[i % 12]} ${String(24 + Math.floor(i / 12))}`);
    return {
      type: 'fan',
      labels,
      history,
      forecast: Array.from({ length: 12 }, (_, i) => {
        const value = Math.round((end + slope * (i + 1)) * 10) / 10;
        const spread = 3 * Math.sqrt(i + 1);
        return {
          value,
          ranges: [0.67, 1.28, 1.96].map((z): [number, number] => [
            Math.round((value - z * spread) * 10) / 10,
            Math.round((value + z * spread) * 10) / 10,
          ]),
        };
      }),
    };
  },
  bubble: (r) => ({
    type: 'scatter',
    xLabel: 'Price',
    yLabel: 'Rating',
    labels: true,
    legend: true,
    data: r.some(CITIES, 9).map((label, i) => ({
      x: r(10, 90),
      y: r(20, 95),
      radius: r(7, 24),
      label,
      group: TEAMS[i % 3],
    })),
  }),
  // flow, hierarchy and diagrams, batch D
  alluvial: (r) => {
    const stages = ['2022', '2023', '2024'];
    const plans = ['Free', 'Basic', 'Pro', 'Gone'];
    const flows: { path: string[]; value: number }[] = [];
    for (const a of plans.slice(0, 3))
      for (const b of plans)
        for (const c of plans)
          if (r(0, 9) > 5 || (a === b && b === c)) flows.push({ path: [a, b, c], value: r(5, 60) });
    return { type: 'alluvial', stages, flows };
  },
  circlepack: (r) => ({
    type: 'circlepack',
    data: TEAMS.slice(0, 4).map((name) => ({
      name,
      children: r.some(CITIES, r(2, 3)).map((city) => ({
        name: city,
        children: r.some(FOODS, r(2, 4)).map((food) => ({ name: food, value: r(4, 40) })),
      })),
    })),
  }),
  adjacency: (r) => {
    const nodes = Array.from({ length: 14 }, (_, i) => ({
      id: `n${i}`,
      label: i < 10 ? CITIES[i] : FOODS[i - 10],
      group: TEAMS[i % 3],
    }));
    return {
      type: 'adjacency',
      nodes,
      links: nodes
        .slice(1)
        .flatMap((n, i) => [
          { source: n.id, target: nodes[r(0, i)].id, value: r(1, 9) },
          ...(i % 2 ? [{ source: n.id, target: nodes[(i + 3) % 14].id, value: r(1, 9) }] : []),
          ...(i > 2 ? [{ source: n.id, target: nodes[i - 2].id, value: r(1, 9) }] : []),
        ]),
    };
  },
  tidytree: (r) => ({
    type: 'tidytree',
    open: 2,
    root: {
      name: 'Shop',
      children: ['Kitchen', 'Garden', 'Office', 'Sport'].map((name) => ({
        name,
        children: r.some(FOODS, r(1, 4)).map((k) => ({
          name: k,
          children: r(0, 2) ? r.some(CITIES, r(1, 3)).map((x) => ({ name: x })) : undefined,
        })),
      })),
    },
  }),
  swimlane: () => ({
    type: 'swimlane',
    lanes: ['Customer', 'Sales', 'Warehouse', 'Finance'],
    steps: [
      { id: 'order', label: 'Places an order', lane: 'Customer', shape: 'round' },
      { id: 'check', label: 'Checks the order', lane: 'Sales' },
      { id: 'stock', label: 'In stock?', lane: 'Warehouse', shape: 'diamond' },
      { id: 'buy', label: 'Orders from supplier', lane: 'Warehouse' },
      { id: 'invoice', label: 'Sends the invoice', lane: 'Finance' },
      { id: 'ship', label: 'Ships the parcel', lane: 'Warehouse' },
      { id: 'pay', label: 'Pays', lane: 'Customer' },
      { id: 'close', label: 'Closes the order', lane: 'Sales', shape: 'round' },
    ],
    links: [
      { from: 'order', to: 'check' },
      { from: 'check', to: 'stock' },
      { from: 'stock', to: 'buy', label: 'no' },
      { from: 'stock', to: 'ship', label: 'yes' },
      { from: 'buy', to: 'ship' },
      { from: 'ship', to: 'invoice' },
      { from: 'invoice', to: 'pay' },
      { from: 'pay', to: 'close' },
    ],
  }),
  journey: (r) => ({
    type: 'journey',
    stages: [
      { name: 'Discover', touchpoints: ['Social post', 'Friend'], score: r(3, 4) },
      { name: 'Compare', touchpoints: ['Website', 'Reviews', 'Price page'], score: r(2, 4), note: 'Too many plans' },
      { name: 'Buy', touchpoints: ['Checkout', 'Payment'], score: r(3, 5) },
      { name: 'Wait', touchpoints: ['E-mail', 'Tracking'], score: r(1, 2), note: 'Late parcel' },
      { name: 'Use', touchpoints: ['App', 'Guide'], score: r(4, 5) },
      { name: 'Return', touchpoints: ['Newsletter'], score: r(3, 5) },
    ],
  }),
  pyramid: (r) => ({
    type: 'pyramid',
    data: [
      { name: 'Buyers', text: 'Paid at least once' },
      { name: 'Leads', text: 'Asked for a quote' },
      { name: 'Prospects', text: 'Opened an e-mail' },
      { name: 'Contacts', text: 'Known by name' },
    ].map((d, i) => ({ ...d, value: r(2, 5) * 3 ** i * 10 })),
  }),
  decision: (r) => ({
    type: 'decision',
    root: {
      name: 'New product?',
      children: [
        {
          name: 'Launch',
          cost: 40,
          children: [
            { name: 'Strong demand', probability: 0.4, value: r(150, 220) },
            { name: 'Fair demand', probability: 0.35, value: r(60, 100) },
            { name: 'Weak demand', probability: 0.25, value: r(5, 20) },
          ],
        },
        {
          name: 'Test first',
          cost: 10,
          children: [
            {
              name: 'Good test',
              probability: 0.55,
              children: [
                { name: 'Launch', cost: 40, value: r(120, 180) },
                { name: 'Stop', value: 0 },
              ],
            },
            { name: 'Bad test', probability: 0.45, value: 0 },
          ],
        },
        { name: 'Do nothing', value: 0 },
      ],
    },
  }),
  roadmap: (r) => {
    const st = ['done', 'doing', 'planned', 'risk'] as const;
    const at = (a: number, b: number) => ({ start: a, end: b, status: st[a < 2 ? (b <= 2 ? 0 : 1) : r(2, 3)] });
    return {
      type: 'roadmap',
      periods: ['Q1', 'Q2', 'Q3', 'Q4', 'Q1 next'],
      themes: ['Mobile app', 'Payments', 'Search', 'Support'],
      now: 1.6,
      items: [
        { theme: 'Mobile app', name: 'New design', ...at(0, 2) },
        { theme: 'Mobile app', name: 'Offline mode', ...at(2, 4) },
        { theme: 'Mobile app', name: 'Widgets', ...at(1, 3) },
        { theme: 'Payments', name: 'Wallets', ...at(0, 1) },
        { theme: 'Payments', name: 'Instalments', ...at(1, 3) },
        { theme: 'Payments', name: 'Invoices', ...at(3, 5) },
        { theme: 'Search', name: 'Filters', ...at(0, 2) },
        { theme: 'Search', name: 'Suggestions', ...at(2, 3) },
        { theme: 'Support', name: 'Chat', ...at(1, 2) },
        { theme: 'Support', name: 'Help centre', ...at(2, 5) },
      ],
    };
  },
  swot: () => ({
    type: 'swot',
    strengths: ['Loyal customers', 'Fast delivery', 'Strong brand in the south'],
    weaknesses: ['Small online shop', 'Few products for children'],
    opportunities: ['Tourists in summer', 'New mall next year', 'Orders by phone'],
    threats: ['Two new rivals', 'Rents going up', 'Higher price of flour'],
  }),
  wbs: (r) => ({
    type: 'wbs',
    root: {
      name: 'New website',
      children: [
        {
          name: 'Plan',
          done: 1,
          children: [
            { name: 'Goals', done: 1 },
            { name: 'Budget', done: 1 },
          ],
        },
        {
          name: 'Design',
          done: r(5, 9) / 10,
          children: [
            { name: 'Sitemap', done: 1 },
            { name: 'Mock-ups', done: r(4, 9) / 10, children: [{ name: 'Home' }, { name: 'Product page' }] },
          ],
        },
        {
          name: 'Build',
          done: r(1, 4) / 10,
          children: [{ name: 'Front end' }, { name: 'Back end' }, { name: 'Tests' }],
        },
        { name: 'Launch', done: 0, children: [{ name: 'Training' }, { name: 'Go live' }] },
      ],
    },
  }),
};

/** A spec of this kind, from made-up data. */
export function sample(kind: string, seed = 1): ChartSpec {
  const make = samples[kind];
  if (!make) throw new Error(`nervure: no sample "${kind}"`);
  return make(random(seed));
}
