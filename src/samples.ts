import type { ChartSpec, Topology, TravelMode } from './types.ts';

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
// Sport
const PLAYERS = [
  'Amine Gharbi',
  'Rami Jaziri',
  'Salim Ayari',
  'Hedi Mansour',
  'Nader Ferchichi',
  'Karim Ben Ali',
  'Yassin Khelifi',
  'Omar Saidi',
  'Bilel Trabelsi',
  'Adel Haddad',
  'Sami Mejri',
];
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

// Batch E: domains and maps.
/** Continents drawn with a few points, from Natural Earth (public domain): enough for a sample, not for a real map. Shared borders are shared arcs. */
const ARCS =
  '141 -3 151 -10 141 -9,141 -9 141 -3,170 -44 174 -41 169 -47 167 -46 170 -44,126 -32 115 -34 114 -22 132 -11 136 -12 136 -15 140 -18 143 -11 154 -28 150 -37 146 -39 141 -38 138 -33 136 -35 131 -31 126 -32,39 -5 41 -15 35 -20 35 -24 28 -33 20 -35 12 -18 14 -11 9 4 4 6 -8 4 -18 15 -16 24 -6 36 10 37 10 34 19 30 22 33 34 31,34 31 35 30,35 30 33 29 43 12 51 12 39 -5,50 -12 45 -26 44 -17 50 -12,-123 49 -134 58 -147 61 -165 54 -157 59 -166 61 -161 65 -168 66 -162 66 -167 68 -157 71 -96 67 -94 72 -87 67 -86 70 -81 69 -93 62 -95 59 -92 57 -82 55 -80 51 -77 57 -78 62 -74 62 -68 58 -65 60 -56 54 -71 47 -65 49 -64 46 -60 46 -67 45 -76 39 -76 36 -81 31 -80 25 -86 30 -97 27 -96 19 -87 22 -89 16 -83 15 -82 9 -77 9,-77 9 -78 7,-78 7 -103 18 -114 32 -109 23 -112 25 -124 40 -123 49,-88 74 -97 77 -81 76 -88 74,-56 51 -53 47 -59 48 -56 51,-79 72 -62 67 -68 66 -66 62 -78 64 -73 68 -90 72 -79 72,-122 74 -116 73 -123 71 -126 72 -125 74 -122 74,-107 73 -102 69 -119 72 -107 73,-96 81 -86 79 -96 81,-92 82 -62 83 -81 76 -89 76 -85 78 -87 80 -82 80 -92 82,-47 83 -12 81 -20 80 -18 80 -22 77 -19 74 -26 70 -22 70 -40 65 -45 60 -52 64 -54 67 -51 70 -55 70 -51 71 -59 76 -73 78 -47 83,53 42 50 45 53 47 49 46,49 46 48 50 61 51 61 54 69 55 87 49 99 52 118 50 124 53 131 48 135 48 131 42,131 42 127 34 125 40 118 39 122 37 119 35 122 29 116 23 106 20 109 12 105 9 100 13 99 9 104 1 91 23 80 16 78 8 73 21 49 30 52 24 56 26 60 22 55 17 43 13 35 30,34 31 36 37 28 37 26 39 40 41 40 43,40 43 49 42,49 42 52 37 55 41 53 42,141 -9 131 -1 141 -3,118 4 116 -4 110 -3 110 2 117 7 118 4,123 1 120 -1 123 -1 123 -5 121 -3 120 -6 120 0 123 1,104 -1 105 -6 95 5 104 -1,142 39 140 35 131 34 130 31 140 41 142 39,-58 -34 -57 -37 -65 -41 -68 -52 -75 -52 -70 -20 -81 -6 -78 7,-77 9 -72 12 -72 9 -70 12 -62 11 -54 6,-54 6 -55 2 -52 4,-52 4 -50 0 -35 -7 -41 -22 -48 -25 -54 -34 -58 -34,49 46 47 45 49 42,40 43 37 45 39 47 34 44 32 47 28 42,26 42 28 42,26 41 26 42,26 41 23 40 22 36 13 46 18 40 16 38 9 44 3 43 -2 37 -9 37 -9 43 -1 44 -5 49 8 54 9 57 11 54 20 54 23 59 29 60 21 61 24 66 18 63 16 56 6 59 5 62 15 68 28 71 41 67 33 67 37 64 44 66 43 69 69 68 67 71 70 73 73 72 72 66 75 73 82 72 81 74 104 78 114 76 109 74 127 74 131 71 140 73 180 69 180 65 177 65 179 62 164 60 157 51 156 57 164 63 142 59 135 55 141 53 140 48 131 42,54 74 69 77 58 74 55 72 58 71 52 71 54 74,-175 67 -170 66 -173 64 -180 65 -180 69 -175 67,15 80 22 79 16 77 10 80 15 80,-3 53 -5 59 2 53 -5 50 -3 53,-15 66 -19 63 -24 66 -15 66';
const CONTINENTS: [string, string, string][] = [
  ['oceania', 'Oceania', '0 1|2|3'],
  ['africa', 'Africa', '4 5 6|7'],
  ['north-america', 'North America', '8 9 10|11|12|13|14|15|16|17|18'],
  ['asia', 'Asia', '19 20 21 -6 22 23 24|-2 25|26|27|28|29'],
  ['south-america', 'South America', '30 -10 31 32 33'],
  ['europe', 'Europe', '-21 34 -24 35 -37 -38 38|39|40|41|42|43'],
];
const WORLD: Topology = {
  type: 'Topology',
  arcs: ARCS.split(',').map((arc) => {
    const n = arc.split(' ').map(Number);
    return Array.from({ length: n.length / 2 }, (_, i) => [n[i * 2], n[i * 2 + 1]]);
  }),
  objects: {
    continents: {
      type: 'GeometryCollection',
      geometries: CONTINENTS.map(([id, name, rings]) => ({
        type: 'MultiPolygon',
        id,
        properties: { name },
        arcs: rings.split('|').map((ring) => [ring.split(' ').map(Number)]),
      })),
    },
  },
};
const BIG_CITIES: [string, number, number][] = [
  ['Tunis', 10.2, 36.8],
  ['Cairo', 31.2, 30],
  ['Lagos', 3.4, 6.5],
  ['Nairobi', 36.8, -1.3],
  ['Johannesburg', 28, -26.2],
  ['Paris', 2.35, 48.86],
  ['London', -0.1, 51.5],
  ['Istanbul', 29, 41],
  ['Moscow', 37.6, 55.8],
  ['Dubai', 55.3, 25.3],
  ['Mumbai', 72.9, 19.1],
  ['Beijing', 116.4, 39.9],
  ['Tokyo', 139.7, 35.7],
  ['Jakarta', 106.8, -6.2],
  ['Sydney', 151.2, -33.9],
  ['New York', -74, 40.7],
  ['Mexico City', -99.1, 19.4],
  ['Los Angeles', -118.2, 34],
  ['São Paulo', -46.6, -23.5],
  ['Buenos Aires', -58.4, -34.6],
];
/** Middle of some countries, with their names as in the maps of nervure. */
const COUNTRIES: [string, string, number, number, string][] = [
  ['US', 'United States of America', -96, 37, 'Americas'],
  ['CA', 'Canada', -98, 57, 'Americas'],
  ['MX', 'Mexico', -102, 24, 'Americas'],
  ['BR', 'Brazil', -54, -14, 'Americas'],
  ['AR', 'Argentina', -64, -37, 'Americas'],
  ['CO', 'Colombia', -73, 4, 'Americas'],
  ['PE', 'Peru', -75, -9, 'Americas'],
  ['CL', 'Chile', -71, -36, 'Americas'],
  ['GB', 'United Kingdom', -2, 54, 'Europe'],
  ['FR', 'France', 2, 47, 'Europe'],
  ['DE', 'Germany', 11, 51, 'Europe'],
  ['ES', 'Spain', -3, 40, 'Europe'],
  ['IT', 'Italy', 13, 43, 'Europe'],
  ['PL', 'Poland', 19, 52, 'Europe'],
  ['SE', 'Sweden', 17, 62, 'Europe'],
  ['UA', 'Ukraine', 31, 49, 'Europe'],
  ['RU', 'Russia', 96, 60, 'Europe'],
  ['TR', 'Turkey', 35, 39, 'Asia'],
  ['EG', 'Egypt', 31, 27, 'Africa'],
  ['NG', 'Nigeria', 9, 9, 'Africa'],
  ['ZA', 'South Africa', 25, -28, 'Africa'],
  ['KE', 'Kenya', 38, 0, 'Africa'],
  ['ET', 'Ethiopia', 40, 9, 'Africa'],
  ['DZ', 'Algeria', 2, 28, 'Africa'],
  ['MA', 'Morocco', -7, 31, 'Africa'],
  ['TN', 'Tunisia', 10, 34, 'Africa'],
  ['CD', 'Democratic Republic of the Congo', 22, -4, 'Africa'],
  ['SD', 'Sudan', 30, 15, 'Africa'],
  ['PS', 'Palestine', 35, 31.5, 'Asia'],
  ['SA', 'Saudi Arabia', 45, 24, 'Asia'],
  ['IR', 'Iran', 54, 32, 'Asia'],
  ['PK', 'Pakistan', 69, 30, 'Asia'],
  ['IN', 'India', 79, 22, 'Asia'],
  ['BD', 'Bangladesh', 90, 24, 'Asia'],
  ['CN', "People's Republic of China", 104, 35, 'Asia'],
  ['JP', 'Japan', 138, 36, 'Asia'],
  ['KR', 'South Korea', 128, 37, 'Asia'],
  ['VN', 'Vietnam', 106, 16, 'Asia'],
  ['TH', 'Thailand', 101, 15, 'Asia'],
  ['PH', 'Philippines', 122, 12, 'Asia'],
  ['ID', 'Indonesia', 114, -1, 'Asia'],
  ['AU', 'Australia', 133, -25, 'Oceania'],
];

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
  }), // Batch E: domains and maps.
  rings: (r) => ({
    type: 'rings',
    data: [
      { name: 'Move', value: r(240, 820), goal: 600, unit: ' kcal', color: '#d1495b' },
      { name: 'Exercise', value: r(8, 52), goal: 30, unit: ' min', color: '#7cb342' },
      { name: 'Stand', value: r(4, 12), goal: 12, unit: ' h', color: '#4f9dde' },
    ],
  }),
  battery: (r) => ({
    type: 'battery',
    data: ['Phone', 'Laptop', 'Watch', 'Earbuds'].map((name, i) => ({
      name,
      level: i === 3 ? r(3, 18) : r(15, 100),
      charging: i === 0,
    })),
  }),
  weather: (r) => {
    const icons = ['sun', 'partly', 'cloud', 'rain', 'storm', 'partly', 'sun', 'snow'] as const;
    const highs = r.walk(7, r(12, 24), 6, -5);
    return {
      type: 'weather',
      data: DAYS.map((label, i) => {
        const icon = r.pick(icons.slice(0, highs[i] < 4 ? 8 : 7));
        const wet = icon === 'rain' || icon === 'storm' || icon === 'snow';
        return {
          label,
          icon,
          max: Math.round(highs[i]),
          min: Math.round(highs[i] - r(4, 10)),
          rain: wet ? r(55, 95) : r(0, 30),
        };
      }),
    };
  },
  league: (r) => ({
    type: 'league',
    teams: CITIES.map((name) => {
      const won = r(2, 13);
      const drawn = r(0, 18 - won);
      return {
        name,
        won,
        drawn,
        lost: 18 - won - drawn,
        for: won * 2 + r(2, 12),
        against: (18 - won - drawn) * 2 + r(2, 10),
        form: Array.from({ length: 5 }, () => r.pick(['W', 'D', 'L'] as const)),
      };
    }),
    zones: [
      { from: 1, to: 2, label: 'Promotion' },
      { from: 3, to: 4, label: 'Play-offs' },
      { from: 9, to: 10, label: 'Relegation' },
    ],
  }),
  hypnogram: (r) => ({
    type: 'hypnogram',
    start: `23:${String(r(0, 5) * 10).padStart(2, '0')}`,
    data: [0, 1, 2, 3, 4].flatMap((k) => [
      { stage: 'light' as const, minutes: r(8, 22) },
      { stage: 'deep' as const, minutes: Math.max(4, r(30, 45) - k * 9) },
      { stage: 'light' as const, minutes: r(10, 25) },
      { stage: 'rem' as const, minutes: r(8, 14) + k * 6 },
      ...(r(0, 2) ? [] : [{ stage: 'awake' as const, minutes: r(2, 8) }]),
    ]),
  }),
  elevation: (r) => {
    const hills = [
      [9, r(320, 460), 3.6, 'Col Blanc'],
      [22, r(600, 820), 5, 'Pic Noir'],
      [34, r(220, 380), 3, ''],
    ] as const;
    const data: { distance: number; elevation: number; label?: string }[] = Array.from({ length: 81 }, (_, i) => {
      const km = i / 2;
      const h = hills.reduce((t, [at, high, wide]) => t + high * Math.exp(-(((km - at) / wide) ** 2) / 2), 0);
      return { distance: km, elevation: Math.round(420 + h + Math.sin(km * 0.9) * 12) };
    });
    // Each name goes on the top of its hill.
    hills.forEach(([at, , , label]) => {
      const near = data.slice(at * 2 - 6, at * 2 + 7);
      const top = near.reduce((m, d) => (d.elevation > m.elevation ? d : m), near[0]);
      if (label) top.label = label;
    });
    return { type: 'elevation', data };
  },
  seatmap: (r) => {
    const plane = r(0, 1) === 0;
    const state = () => r.pick(['free', 'taken', 'taken', 'free', 'free', 'taken'] as const);
    if (plane)
      return {
        type: 'seatmap',
        layout: 'plane',
        categories: [
          { name: 'Business', price: 420 },
          { name: 'Comfort', price: 210 },
          { name: 'Economy', price: 120 },
        ],
        rows: Array.from({ length: 14 }, (_, i) => ({
          name: String(i + 1),
          seats: [0, 1, 2, -1, 3, 4, 5].map((k) =>
            k < 0
              ? null
              : {
                  id: `${i + 1}${'ABCDEF'[k]}`,
                  state:
                    i === 5 && k === 2 ? ('selected' as const) : i === 12 && k < 2 ? ('accessible' as const) : state(),
                  category: i < 3 ? 'Business' : i < 7 ? 'Comfort' : 'Economy',
                },
          ),
        })),
      };
    return {
      type: 'seatmap',
      layout: 'theatre',
      categories: [
        { name: 'Front', price: 60 },
        { name: 'Middle', price: 45 },
        { name: 'Back', price: 30 },
      ],
      rows: 'ABCDEFGHIJ'.split('').map((name, i) => ({
        name,
        seats: Array.from({ length: 18 }, (_, k) =>
          k === 4 || k === 13
            ? null
            : {
                state:
                  i === 4 && (k === 8 || k === 9)
                    ? ('selected' as const)
                    : i === 9 && k < 2
                      ? ('accessible' as const)
                      : state(),
                category: i < 3 ? 'Front' : i < 7 ? 'Middle' : 'Back',
              },
        ),
      })),
    };
  },
  moon: (r) => ({ type: 'moon', month: `2026-${String(r(1, 12)).padStart(2, '0')}` }),
  cartogram: (r) => ({
    type: 'cartogram',
    projection: 'naturalEarth',
    geo: {
      type: 'FeatureCollection',
      features: COUNTRIES.map(([id, name, lon, lat]) => ({
        type: 'Feature',
        id,
        properties: { name },
        geometry: { type: 'Point', coordinates: [lon, lat] },
      })),
    },
    values: Object.fromEntries(COUNTRIES.map(([id]) => [id, r(4, 140)])),
    groups: Object.fromEntries(COUNTRIES.map(([id, , , , group]) => [id, group])),
  }),
  bubblemap: (r) => ({
    type: 'map',
    geo: WORLD,
    projection: 'naturalEarth',
    points: BIG_CITIES.map(([label, lon, lat]) => ({ label, lon, lat, value: r(5, 100) })),
  }),
  globe: (r) => ({
    type: 'map',
    geo: WORLD,
    projection: 'orthographic',
    rotate: [r(0, 40), r(10, 35)],
    zoom: true,
    color: ['#1d6a5e', '#2a9d8f', '#edb73b'],
    values: Object.fromEntries(CONTINENTS.map(([id]) => [id, r(10, 99)])),
    routes: BIG_CITIES.slice(5, 9).map(([label, lon, lat]) => ({
      from: [10.2, 36.8] as [number, number],
      to: [lon, lat] as [number, number],
      label,
    })),
    points: [{ label: 'Tunis', lon: 10.2, lat: 36.8 }],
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
  bar_stack_groups: (r) => ({
    type: 'xy',
    categories: ['Q1', 'Q2', 'Q3', 'Q4'],
    legend: true,
    stacked: true,
    series: [
      ['Coffee', 'Shop'],
      ['Tea', 'Shop'],
      ['Coffee', 'Web'],
      ['Tea', 'Web'],
    ].map(([drink, stack]) => ({
      name: `${drink} (${stack})`,
      kind: 'bar' as const,
      stack,
      color: drink === 'Coffee' ? (stack === 'Shop' ? '#7c5cff' : '#b9a8ff') : stack === 'Shop' ? '#2a9d8f' : '#8fd3c9',
      data: [0, 1, 2, 3].map(() => r(10, 45)),
    })),
  }),
  line_points: (r) => ({
    type: 'xy',
    categories: MONTHS.slice(0, 8),
    legend: true,
    series: (['circle', 'square', 'triangle', 'star'] as const).map((shape, k) => ({
      name: ['North', 'South', 'East', 'West'][k],
      data: r.walk(8, r(30, 70), 12),
      dots: { shape, size: 5 },
    })),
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
  // Maps
  choropleth: (r) => ({ type: 'map', geo: TUNISIA, values: byRegion(r, 20, 900), legend: true, zoom: true }),
  flowmap: (r) => ({
    type: 'flowmap',
    geo: WORLD,
    projection: 'naturalEarth',
    places: BIG_CITIES.map(([label, lon, lat]) => ({ label, lon, lat })),
    flows: ['Tunis', 'Dubai', 'New York'].flatMap((from) =>
      r
        .some(BIG_CITIES, 5)
        .filter(([to]) => to !== from)
        .slice(0, 4)
        .map(([to]) => ({ from, to, value: r(10, 120) })),
    ),
  }),
  spikemap: (r) => ({ type: 'spikemap', geo: TUNISIA, values: byRegion(r, 40, 1000), legend: true }),
  dotdensity: (r) => ({
    type: 'dotdensity',
    geo: TUNISIA,
    series: [
      { name: 'Towns', values: byRegion(r, 40, 900, 1000) },
      { name: 'Countryside', values: byRegion(r, 30, 400, 1000) },
    ],
  }),
  hexbinmap: (r) => ({
    type: 'hexbinmap',
    geo: WORLD,
    projection: 'naturalEarth',
    legend: true,
    points: BIG_CITIES.flatMap(([, lon, lat]) => {
      const count = r(6, 40);
      const ys = r.normal(count, lat, 4);
      return r.normal(count, lon, 6).map((x, i) => ({ lon: x, lat: ys[i] }));
    }),
  }),
  pinmap: (r) => ({
    type: 'pinmap',
    geo: WORLD,
    projection: 'naturalEarth',
    zoom: true,
    points: BIG_CITIES.map(([label, lon, lat]) => ({ label, lon, lat, value: r(2, 90) })),
  }),
  piemap: (r) => ({
    type: 'piemap',
    geo: WORLD,
    projection: 'naturalEarth',
    names: ['Solar', 'Wind', 'Hydro', 'Gas'],
    places: r
      .some(
        COUNTRIES.filter(([id]) =>
          'US CA MX BR AR GB ES PL TN EG NG ZA KE SA IN CN JP ID AU RU'.split(' ').includes(id),
        ),
        12,
      )
      .map(([, label, lon, lat]) => ({
        label,
        lon,
        lat,
        values: [r(0, 40), r(0, 30), r(0, 25), r(5, 60)],
      })),
  }),
  // Places
  metro: (r) => {
    const st = (id: string, name: string, x: number, y: number, side?: 'top' | 'bottom' | 'left' | 'right') => ({
      id,
      name,
      x,
      y,
      side,
      value: r(4, 60) * 1000,
    });
    return {
      type: 'metro',
      stations: [
        st('bardo', 'Bardo', 0, 4),
        st('saadoun', 'Bab Saadoun', 2, 4),
        st('republique', 'République', 4, 4, 'bottom'),
        st('barcelone', 'Barcelone', 6, 4, 'top'),
        st('marine', 'Tunis Marine', 8.5, 4),
        st('goulette', 'La Goulette', 11, 4, 'right'),
        st('ariana', 'Ariana', 4, 0, 'left'),
        st('manar', 'El Manar', 4, 2, 'left'),
        st('montfleury', 'Montfleury', 4, 6, 'left'),
        st('benarous', 'Ben Arous', 6, 8, 'bottom'),
        st('jelloud', 'Jebel Jelloud', 6, 6, 'right'),
        st('marsa', 'La Marsa', 11, 0, 'right'),
        st('carthage', 'Carthage', 11, 2, 'right'),
        st('rades', 'Radès', 11, 6, 'right'),
        { ...st('ezzahra', 'Ezzahra', 11, 8, 'right'), closed: true },
      ],
      lines: [
        { name: 'Line 1', stations: ['bardo', 'saadoun', 'republique', 'barcelone', 'marine', 'goulette'] },
        { name: 'Line 2', stations: ['ariana', 'manar', 'republique', 'montfleury', 'benarous'] },
        { name: 'Line 3', stations: ['marsa', 'carthage', 'goulette', 'rades', 'ezzahra'] },
        { name: 'Line 4', stations: ['barcelone', 'jelloud', 'benarous'] },
      ],
    };
  },
  departures: (r) => {
    const towns = ['Sousse', 'Sfax', 'Bizerte', 'Nabeul', 'Gabès', 'Monastir', 'Hammam-Lif', 'Borj Cédria'];
    let t = 8 * 60 + r(0, 10);
    return {
      type: 'departures',
      now: '08:04',
      data: towns.map((destination, i) => {
        t += r(4, 14);
        const late = r(0, 9);
        return {
          time: `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`,
          destination,
          line: `${['G', 'A', 'B'][i % 3]} ${r(10, 99)}`,
          platform: String(r(1, 6)),
          delay: late > 5 && i !== 5 ? r(3, 25) : 0,
          cancelled: i === 5 && late > 3,
          status: i === 0 ? 'Boarding' : undefined,
        };
      }),
    };
  },
  arena: (r) => ({
    type: 'arena',
    field: 'pitch',
    sections: [
      ...Array.from({ length: 16 }, (_, i) => {
        const capacity = r(8, 15) * 100;
        return {
          name: String(101 + i),
          capacity,
          sold: Math.min(capacity, Math.round(capacity * (r(35, 110) / 100))),
          price: r(2, 6) * 10,
        };
      }),
      ...Array.from({ length: 12 }, (_, i) => {
        const capacity = r(12, 20) * 100;
        return {
          name: String(201 + i),
          tier: 1,
          capacity,
          sold: Math.round(capacity * (r(10, 95) / 100)),
          price: r(1, 3) * 10,
        };
      }),
    ],
  }),
  parking: (r) => ({
    type: 'parking',
    rows: ['A', 'B', 'C', 'D'].map((name, k) => ({
      name,
      spaces: Array.from({ length: 14 }, (_, i) => {
        if (i === 7) return null;
        const kind =
          k === 0 && i < 2 ? 'ev' : k === 3 && i < 2 ? 'accessible' : k === 1 && i > 11 ? 'reserved' : undefined;
        return { id: `${name}${i + 1}`, kind, taken: r(0, 100) < (kind ? 40 : 68) } as const;
      }),
    })),
  }),
  warehouse: (r) => ({
    type: 'warehouse',
    racks: ['A', 'B', 'C', 'D'].map((name) => ({
      name: `Rack ${name}`,
      levels: Array.from({ length: 4 }, (_, l) =>
        Array.from({ length: 5 }, () => (r(0, 30) === 0 ? null : Math.min(1, r(0, 100 - l * 12) / 90))),
      ),
    })),
  }),
  rooms: (r) => {
    const rooms = [
      { name: 'Carthage', seats: 12 },
      { name: 'Dougga', seats: 8 },
      { name: 'Kerkouane', seats: 6 },
      { name: 'El Jem', seats: 4 },
      { name: 'Sbeitla', seats: 20 },
    ];
    const titles = [
      'Weekly team',
      'Client call',
      'Interview',
      'Budget review',
      'Training',
      'Design review',
      'Lunch talk',
    ];
    return {
      type: 'rooms',
      now: '14:20',
      rooms,
      bookings: rooms.flatMap((room) => {
        const out: { room: string; from: number; to: number; title: string; people: number }[] = [];
        let t = 8 + r(0, 4) / 2;
        while (t < 18) {
          const long = r(1, 4) / 2;
          if (r(0, 3) > 0)
            out.push({
              room: room.name,
              from: t,
              to: Math.min(19, t + long),
              title: r.pick(titles),
              people: r(2, room.seats),
            });
          t += long + r(0, 3) / 2;
        }
        return out;
      }),
    };
  },
  queue: (r) => ({
    type: 'queue',
    counters: Array.from({ length: 6 }, (_, i) => ({
      name: `Desk ${i + 1}`,
      waiting: i === 4 ? 0 : r(0, 11),
      open: i !== 4,
      minutes: r(2, 4),
    })),
  }),
  lift: (r) => {
    const floors = ['11', '10', '9', '8', '7', '6', '5', '4', '3', '2', '1', 'G', 'B1'];
    return {
      type: 'lift',
      floors: floors.map((name) => ({
        name,
        up: name === 'G' ? r(140, 220) : name === 'B1' ? r(30, 60) : r(2, 25),
        down: name === 'G' || name === 'B1' ? r(0, 8) : r(15, 60),
      })),
      cars: [
        { name: 'A', floor: 'G', going: 'up', load: r(40, 90) / 100 },
        { name: 'B', floor: floors[r(1, 6)], going: 'down', load: r(10, 50) / 100 },
        { name: 'C', floor: floors[r(0, 3)], load: 0 },
      ],
    };
  },
  property: (r) => {
    const area = r(68, 92);
    const town = r(38, 46) * 100;
    return {
      type: 'property',
      format: { currency: 'EUR' },
      name: 'Three-room flat with a balcony',
      place: 'Lyon, Croix-Rousse',
      price: Math.round((area * (town + r(-400, 900))) / 1000) * 1000,
      area,
      rooms: 3,
      bedrooms: 2,
      floor: '4 of 6',
      energy: r.pick(['B', 'C', 'D']),
      compare: [
        { name: 'This street', value: town + r(200, 900) },
        { name: 'Croix-Rousse', value: town + r(0, 500) },
        { name: 'Lyon', value: town },
        { name: 'Villeurbanne', value: town - r(600, 1100) },
      ],
    };
  },
  amenities: (r) => ({
    type: 'amenities',
    name: 'Sousse, Khezama',
    data: (
      [
        ['Schools', 'school'],
        ['Transport', 'transport'],
        ['Shops', 'shop'],
        ['Health', 'health'],
        ['Parks', 'park'],
        ['Restaurants', 'food'],
        ['Sport', 'sport'],
        ['Culture', 'culture'],
      ] as const
    ).map(([name, icon]) => ({ name, icon, score: r(30, 98) / 10, minutes: r(2, 18) })),
  }),
  skyline: (r) => ({
    type: 'skyline',
    data: (
      [
        ['Tunis', 'spire'],
        ['Sfax', 'flat'],
        ['Sousse', 'dome'],
        ['Lyon', 'stepped'],
        ['Marseille', 'gable'],
        ['Nantes', 'flat'],
        ['Bizerte', 'spire'],
        ['Lille', 'stepped'],
      ] as const
    ).map(([name, roof]) => ({ name, roof, value: r(12, 95) * 10 })),
    unit: ' homes',
  }),
  busline: (r) => {
    let m = 0;
    let on = 0;
    const names = [
      'Bab Jedid',
      'Medina',
      'Boujaafar',
      'Khezama',
      'Sahloul',
      'Hammam Sousse',
      'Kantaoui',
      'Chott Meriem',
    ];
    return {
      type: 'busline',
      line: '12',
      at: r(15, 45) / 10,
      stops: names.map((name, i) => {
        m += i ? r(2, 6) : 0;
        const off = i ? Math.min(on, r(2, 14)) : 0;
        const up = i === names.length - 1 ? 0 : r(3, 18);
        on += up - off;
        return {
          name,
          minutes: m,
          on: up,
          off: i === names.length - 1 ? on + off : off,
          connections: i === 0 ? ['2', '7'] : i === 4 ? ['Train'] : undefined,
        };
      }),
    };
  },
  expo: (r) => {
    const firms = [
      'Atelier Nabeul',
      'Céramique Djerba',
      'Huiles de Sfax',
      'Tapis Kairouan',
      'Verre de Lyon',
      'Bois du Jura',
      'Savons de Marseille',
      'Dattes Tozeur',
      'Cuirs de Fès',
      'Lin de Lille',
    ];
    const stands = [];
    for (let bx = 0; bx < 4; bx++)
      for (let by = 0; by < 2; by++)
        for (let k = 0; k < 4; k++) {
          const state = r.pick(['sold', 'sold', 'sold', 'free', 'reserved']);
          stands.push({
            id: `${'ABCD'[bx]}${by * 4 + k + 1}`,
            x: 6 + bx * 13 + (k % 2) * 4.5,
            y: 6 + by * 15 + Math.floor(k / 2) * 5,
            width: 4.5,
            depth: 5,
            state,
            exhibitor: state === 'sold' ? r.pick(firms) : undefined,
          });
        }
    return {
      type: 'expo',
      width: 60,
      depth: 38,
      stands,
      entrances: [
        { side: 'bottom', at: 30, name: 'Main door' },
        { side: 'left', at: 19, name: 'North door' },
      ],
    };
  },
  marina: (r) => ({
    type: 'marina',
    pontoons: ['A', 'B', 'C', 'D'].map((name, p) => ({
      name: `Pontoon ${name}`,
      berths: Array.from({ length: 10 - p }, (_, i) => {
        const length = 8 + p * 2 + r(0, 3);
        const k = r(0, 10);
        return { id: `${name}${i + 1}`, length, boat: k < 7 ? length - r(0, 2) : undefined, reserved: k === 10 };
      }),
    })),
  }),
  energy: (r) => ({ type: 'energy', value: r(80, 300), gas: r(5, 60) }),
  isochrone: (r) => ({
    type: 'isochrone',
    origin: 'Tunis Marine',
    mode: 'transit',
    rings: [10, 20, 30, 45],
    places: (
      [
        ['La Goulette', 90],
        ['Carthage', 65],
        ['La Marsa', 50],
        ['Ariana', 345],
        ['Bardo', 285],
        ['Manouba', 270],
        ['Ben Arous', 185],
        ['Radès', 140],
        ['Hammam-Lif', 160],
      ] as const
    ).map(([name, bearing], i) => ({ name, bearing, minutes: 13 + i * 4 + r(0, 6) })),
  }),
  wayfinding: (r) => ({
    type: 'wayfinding',
    current: r(1, 3),
    steps: [
      { turn: 'start', text: 'Leave the train at platform 2', landmark: 'Gare de Lyon-Part-Dieu' },
      { turn: 'straight', text: 'Follow the signs to Hall B', distance: r(90, 140) },
      { turn: 'lift', text: 'Take the lift to level 2', landmark: 'Lift 3' },
      { turn: 'right', text: 'Turn right after the café', distance: r(30, 50) },
      { turn: 'slight-left', text: 'Pass the shops', distance: r(60, 90) },
      { turn: 'stairs-up', text: 'Go up to the gates', distance: 20 },
      { turn: 'left', text: 'Turn left at the screens', distance: r(20, 40) },
      { turn: 'arrive', text: 'Gate B12', landmark: 'On your right' },
    ],
  }),
  train: (r) => ({
    type: 'train',
    sectors: ['A', 'B', 'C', 'D', 'E', 'F'],
    cars: Array.from({ length: 8 }, (_, i) => ({
      name: String(i + 1),
      load: i < 2 ? r(20, 55) / 100 : r(35, 105) / 100,
      tags: ([i === 0 && 'first', i === 1 && 'quiet', i === 3 && 'accessible', i === 7 && 'bike'] as const).filter(
        (x) => x !== false,
      ),
    })),
  }),
  marey: (r) => {
    const stations = [
      { name: 'Tunis', km: 0 },
      { name: 'Hammam-Lif', km: 17 },
      { name: 'Borj Cédria', km: 25 },
      { name: 'Grombalia', km: 40 },
      { name: 'Bou Argoub', km: 50 },
      { name: 'Bir Bou Rekba', km: 60 },
      { name: 'Enfidha', km: 100 },
      { name: 'Kalâa Kebira', km: 128 },
      { name: 'Sousse', km: 142 },
    ];
    const run = (start: number, speed: number, stops: number[], back = false) => {
      const order = back ? [...stations.keys()].reverse() : [...stations.keys()];
      const times: (number | null)[] = stations.map(() => null);
      let t = start;
      order.forEach((i, k) => {
        if (k) t += Math.abs(stations[i].km - stations[order[k - 1]].km) / speed + (stops.includes(i) ? 1.5 : 0);
        times[i] = stops.includes(i) || k === 0 || k === order.length - 1 ? Math.round(t) : null;
      });
      return times;
    };
    const all = [0, 1, 2, 3, 4, 5, 6, 7, 8];
    return {
      type: 'marey',
      stations,
      trains: [
        { name: 'Express 1', kind: 'Express', times: run(6 * 60 + r(0, 10), 1.6, [0, 6, 8]) },
        { name: 'Local 11', kind: 'Local', times: run(6 * 60 + r(15, 25), 0.95, all) },
        { name: 'Express 3', kind: 'Express', times: run(7 * 60 + r(0, 20), 1.6, [0, 3, 6, 8]) },
        { name: 'Local 13', kind: 'Local', times: run(7 * 60 + r(30, 45), 0.95, all) },
        { name: 'Express 2', kind: 'Express', times: run(6 * 60 + r(20, 40), 1.6, [0, 6, 8], true) },
        { name: 'Local 12', kind: 'Local', times: run(6 * 60 + r(0, 10), 0.95, all, true) },
      ].map((t) => ({
        ...t,
        times: t.times.map((m) =>
          m === null ? null : `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`,
        ),
      })),
    };
  },
  // Health: made-up figures, plausible but of nobody.
  bloodpressure: (r) => ({
    type: 'bloodpressure',
    data: ['1 Mar', '4 Mar', '8 Mar', '11 Mar', '15 Mar', '18 Mar', '22 Mar', '25 Mar', '29 Mar'].map((label, i) => {
      const systolic = r(128, 146) - i * 2 + r(-4, 4);
      return { label, systolic, diastolic: Math.round(systolic * 0.62) + r(-3, 4), pulse: r(62, 84) };
    }),
  }),
  glucose: (r) => {
    const meals = [
      [7 * 60 + 30, 'Breakfast', r(55, 80)],
      [12 * 60 + 45, 'Lunch', r(70, 110)],
      [19 * 60 + 30, 'Dinner', r(60, 100)],
    ] as const;
    return {
      type: 'glucose',
      meals: meals.map(([t, name]) => ({
        time: `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`,
        name,
      })),
      data: Array.from({ length: 96 }, (_, i) => {
        const t = i * 15;
        const rise = meals.reduce(
          (s, [m, , h]) => s + (t >= m ? h * ((t - m) / 50) * Math.exp(1 - (t - m) / 50) : 0),
          0,
        );
        const dawn = t < 300 ? -r(10, 30) * Math.sin((t / 300) * Math.PI) : 0;
        return { time: t, value: Math.round(105 + rise + dawn + r(-6, 6)) };
      }),
    };
  },
  hrzones: (r) => {
    const target = [
      ...Array<number>(10).fill(r(105, 120)),
      ...Array<number>(30).fill(r(140, 150)),
      ...Array<number>(8).fill(r(165, 178)),
      ...Array<number>(12).fill(r(125, 135)),
    ];
    let v = 90;
    return {
      type: 'hrzones',
      zones: [
        { name: 'Z1 Easy', from: 95, to: 114 },
        { name: 'Z2 Steady', from: 114, to: 133 },
        { name: 'Z3 Tempo', from: 133, to: 152 },
        { name: 'Z4 Hard', from: 152, to: 171 },
        { name: 'Z5 Max', from: 171, to: 190 },
      ],
      data: target.map((t) => (v = Math.round(v + (t - v) * 0.3 + r(-3, 3)))),
    };
  },
  bmi: (r) => ({ type: 'bmi', weight: r(64, 92), height: r(165, 182), previous: r(250, 290) / 10 }),
  growth: (r) => {
    const ages = [0, 6, 12, 18, 24, 30, 36, 42, 48, 54, 60];
    const median = [49.1, 65.7, 74, 80.7, 86.4, 90.7, 95.1, 99, 102.7, 106.2, 109.4];
    const sd = [1.9, 2.3, 2.6, 2.9, 3.2, 3.5, 3.8, 4, 4.3, 4.5, 4.7];
    const z = r(-6, 10) / 10;
    return {
      type: 'growth',
      unit: 'cm',
      yLabel: 'Height (cm)',
      ages,
      curves: [
        ['P3', -1.88],
        ['P15', -1.04],
        ['P50', 0],
        ['P85', 1.04],
        ['P97', 1.88],
      ].map(([name, k]) => ({
        name: name as string,
        data: median.map((m, i) => Math.round((m + (k as number) * sd[i]) * 10) / 10),
      })),
      child: [0, 2, 4, 6, 9, 12, 15, 18, 24, 30, 36].map((age, i) => {
        const k = ages.findIndex((a) => a >= age);
        const j = Math.max(0, k - 1);
        const f = k === j ? 0 : (age - ages[j]) / (ages[k] - ages[j]);
        const at = (v: number[]) => v[j] + (v[k] - v[j]) * f;
        return { age, value: Math.round((at(median) + (z + i * 0.04) * at(sd)) * 10) / 10 };
      }),
    };
  },
  vaccines: (r) => {
    const today = r(13, 17);
    const doses = (...months: number[]) =>
      months.map((month) => ({ month, given: month < today - 1 || (month <= today && r(0, 1) === 1) }));
    return {
      type: 'vaccines',
      today,
      ages: [
        { label: 'Birth', month: 0 },
        { label: '2 m', month: 2 },
        { label: '4 m', month: 4 },
        { label: '6 m', month: 6 },
        { label: '12 m', month: 12 },
        { label: '16 m', month: 16 },
        { label: '6 y', month: 72 },
        { label: '11 y', month: 132 },
      ],
      data: [
        { name: 'Hepatitis B', doses: doses(0, 2, 6) },
        { name: 'Diphtheria, tetanus', doses: doses(2, 4, 12, 72, 132) },
        { name: 'Polio', doses: doses(2, 4, 12, 72) },
        { name: 'Pneumococcal', doses: doses(2, 4, 12) },
        { name: 'Measles, mumps', doses: doses(12, 16) },
        {
          name: 'Meningococcal',
          doses: [
            { month: 6, given: true },
            { month: 12, given: false },
          ],
        },
      ],
    };
  },
  medication: (r) => {
    const day = (n: number) =>
      Array.from({ length: 7 }, (_, i) =>
        i > 5 - n ? null : r.pick(['taken', 'taken', 'taken', 'taken', 'late', 'missed', 'taken'] as const),
      );
    return {
      type: 'medication',
      days: DAYS,
      data: [
        { name: 'Metformin 500 mg', time: '08:00', states: day(0) },
        { name: 'Metformin 500 mg', time: '20:00', states: day(1) },
        { name: 'Lisinopril 10 mg', time: '08:00', states: day(0) },
        { name: 'Vitamin D', time: '12:00', states: day(0).map((k, i) => (i === 3 ? 'skipped' : k)) },
      ],
    };
  },
  painscale: (r) => ({ type: 'painscale', value: r(3, 8), previous: r(5, 9) }),
  mood: (r) => ({
    type: 'mood',
    data: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12', '13', '14'].map((d, i) => ({
      label: `${d} Apr`,
      mood: Math.max(1, Math.min(5, Math.round(3 + Math.sin(i / 2) + r(-10, 10) / 10))),
    })),
  }),
  fever: (r) => {
    const peak = r(390, 402) / 10;
    const labels = [
      'Mon 08',
      'Mon 14',
      'Mon 20',
      'Tue 02',
      'Tue 08',
      'Tue 14',
      'Tue 20',
      'Wed 08',
      'Wed 14',
      'Wed 20',
      'Thu 08',
    ];
    return {
      type: 'fever',
      data: labels.map((label, i) => ({
        label,
        value: Math.round((36.8 + (peak - 36.8) * Math.exp(-(((i - 3.5) / 2.4) ** 2)) + r(-2, 2) / 10) * 10) / 10,
      })),
      doses: [
        { label: 'Mon 20', name: 'Paracetamol 1 g' },
        { label: 'Tue 08', name: 'Paracetamol 1 g' },
        { label: 'Tue 20', name: 'Paracetamol 1 g' },
      ],
    };
  },
  spo2: (r) => {
    const dips = Array.from({ length: r(5, 8) }, () => [r(40, 410), r(4, 8), r(2, 4)]);
    const base = r(95, 97);
    return {
      type: 'spo2',
      start: '23:00',
      data: Array.from({ length: 420 }, (_, i) => {
        const dip = dips.reduce((s, [at, depth, width]) => s + depth * Math.exp(-(((i - at) / width) ** 2)), 0);
        return Math.round(base + Math.sin(i / 37) * 0.8 + Math.sin(i / 11) * 0.4 - dip);
      }),
    };
  },
  stepcount: (r) => ({
    type: 'stepcount',
    goal: 8000,
    data: DAYS.concat(DAYS).map((d, i) => ({
      label: `${d.slice(0, 2)} ${i + 1}`,
      steps: r(3500, 12500) + (i > 10 ? 3000 : 0),
    })),
  }),
  macros: (r) => ({
    type: 'macros',
    goal: 2200,
    data: [
      { name: 'Protein', grams: r(80, 130), goal: 120 },
      { name: 'Carbohydrates', grams: r(180, 280), goal: 250 },
      { name: 'Fat', grams: r(50, 85), goal: 70 },
    ],
  }),
  menstrual: (r) => ({ type: 'menstrual', length: r(27, 31), period: r(4, 6), day: r(6, 22) }),
  wards: (r) => ({
    type: 'wards',
    data: [
      ['Emergency', 18],
      ['Cardiology', 24],
      ['Surgery', 30],
      ['Maternity', 16],
      ['Paediatrics', 20],
      ['Intensive care', 10],
    ].map(([name, beds]) => {
      const occupied = Math.min(beds as number, Math.round(((beds as number) * r(70, 100)) / 100));
      return { name: name as string, beds: beds as number, occupied, reserved: r(0, 2), closed: r(0, 3) === 0 ? 2 : 0 };
    }),
  }),
  triage: (r) => ({
    type: 'triage',
    data: [
      { level: 1, waiting: r(0, 1), wait: r(0, 2), target: 1 },
      { level: 2, waiting: r(1, 4), wait: r(6, 18), target: 10 },
      { level: 3, waiting: r(5, 11), wait: r(35, 75), target: 60 },
      { level: 4, waiting: r(8, 16), wait: r(70, 140), target: 120 },
      { level: 5, waiting: r(3, 9), wait: r(90, 200), target: 240 },
    ],
  }),
  epicurve: (r) => {
    const start = new Date(2025, 0, 6).getTime();
    const label = (from: number, i: number): string => {
      const d = new Date(from + i * DAY);
      return `${d.getDate()} ${MONTHS[d.getMonth()]}`;
    };
    const wave = (i: number, at: number, size: number, width: number) => size * Math.exp(-(((i - at) / width) ** 2));
    const a = r(28, 36);
    const b = r(76, 86);
    return {
      type: 'epicurve',
      waves: [
        { from: label(start, a - 20), to: label(start, a + 22), name: 'First wave' },
        { from: label(start, b - 18), to: label(start, b + 20), name: 'Second wave' },
      ],
      data: Array.from({ length: 110 }, (_, i) => ({
        label: label(start, i),
        cases: Math.max(
          0,
          Math.round(
            (wave(i, a, r(260, 340), 9) + wave(i, b, r(180, 260), 11) + 12) * (i % 7 > 4 ? 0.6 : 1) + r(-15, 15),
          ),
        ),
      })),
    };
  },
  dental: (r) => ({
    type: 'dental',
    data: [
      { tooth: 16, state: 'filled' as const },
      { tooth: 26, state: 'crown' as const },
      { tooth: 36, state: r.pick(['caries', 'filled'] as const), note: 'Check in 6 months' },
      { tooth: 46, state: 'root' as const },
      { tooth: 18, state: 'missing' as const },
      { tooth: 38, state: 'missing' as const },
      { tooth: 47, state: 'implant' as const },
      { tooth: 24, state: r.pick(['caries', 'healthy'] as const) },
      { tooth: 11, state: r.pick(['filled', 'healthy'] as const) },
    ],
  }),
  audiogram: (r) => {
    const loss = [0, 0, 5, 15, 35, 50];
    return {
      type: 'audiogram',
      right: loss.map((v) => v + r(0, 2) * 5),
      left: loss.map((v, i) => v + r(0, 2) * 5 + (i > 3 ? 10 : 0)),
    };
  },
  labpanel: (r) => ({
    type: 'labpanel',
    data: [
      { name: 'Haemoglobin', value: r(118, 162) / 10, low: 12, high: 16, unit: 'g/dL', previous: 13.9 },
      { name: 'White cells', value: r(38, 118) / 10, low: 4, high: 10, unit: '10⁹/L' },
      { name: 'Platelets', value: r(140, 420), low: 150, high: 400, unit: '10⁹/L' },
      { name: 'Glucose (fasting)', value: r(48, 72) / 10, low: 3.9, high: 5.6, unit: 'mmol/L', previous: 5.4 },
      { name: 'Cholesterol', value: r(39, 66) / 10, low: 0, high: 5.2, unit: 'mmol/L', previous: 5.9 },
      { name: 'Creatinine', value: r(55, 120), low: 60, high: 110, unit: 'µmol/L' },
      { name: 'Vitamin D', value: r(30, 95), low: 50, high: 125, unit: 'nmol/L' },
    ],
  }),
  // Sport
  shotmap: (r) => ({
    type: 'shotmap',
    team: 'Sfax Lions',
    color: '#c8384f',
    shots: Array.from({ length: 17 }, (_, i) => {
      const close = i < 2;
      const x = close ? r(44, 56) : r(20, 80);
      const y = close ? r(4, 10) : r(5, 32);
      const xg = Math.max(0.02, Math.round(0.85 * Math.exp(-Math.hypot((x - 50) * 0.68, y * 1.05) / 7) * 100) / 100);
      const result =
        close || r(0, 100) / 100 < xg ? ('goal' as const) : r.pick(['saved', 'missed', 'blocked'] as const);
      return { x, y, xg, result, minute: r(1, 90), player: r.pick(PLAYERS), id: `shot-${i}` };
    }),
  }),
  passmap: (r) => {
    const spots: [number, number][] = [
      [8, 50],
      [30, 86],
      [24, 62],
      [24, 38],
      [30, 14],
      [42, 50],
      [54, 70],
      [54, 30],
      [72, 84],
      [78, 50],
      [72, 16],
    ];
    const players = spots.map(([x, y], i) => ({
      id: `p${i + 1}`,
      name: PLAYERS[i],
      number: i + 1,
      x: x + r(-3, 3),
      y: y + r(-3, 3),
      touches: r(30, 95),
    }));
    return {
      type: 'passmap',
      team: 'Sfax Lions',
      color: '#c8384f',
      players,
      passes: players.flatMap((a, i) =>
        players
          .filter((b, j) => j !== i && Math.hypot(a.x - b.x, a.y - b.y) < 42)
          .map((b) => ({
            from: a.id,
            to: b.id,
            count: Math.max(0, Math.round(r(0, 14) * (1 - Math.hypot(a.x - b.x, a.y - b.y) / 50))),
          })),
      ),
    };
  },
  touchmap: (r) => {
    const along = r.normal(90, 64, 16);
    const across = r.normal(90, 20, 12);
    return {
      type: 'touchmap',
      player: 'Rami Jaziri',
      touches: along.map((a, i): [number, number] => [a, Math.abs(across[i])]),
    };
  },
  shotchart: (r) => ({
    type: 'shotchart',
    color: '#30466b',
    shots: Array.from({ length: 64 }, (_, i) => {
      const a = (r(-75, 75) * Math.PI) / 180;
      const d = r.pick([0.6, 1.2, 2, 3.5, 5, 6, 7.2, 7.4, 7.6]) + r(0, 5) / 10;
      return {
        x: Math.round(50 + (d * Math.sin(a)) / 0.15),
        y: Math.round((1.575 + d * Math.cos(a)) / 0.14),
        made: r(0, 100) < 68 - d * 5,
        player: r.pick(PLAYERS.slice(0, 5)),
        id: `b${i}`,
      };
    }),
  }),
  tennis: (r) => ({
    type: 'tennis',
    players: [
      { name: 'Yasmine Haddad', seed: 3 },
      { name: 'Clara Morel', seed: 8 },
    ],
    sets: [
      [6, r(2, 4)],
      [6, 7],
      [7, 6],
    ],
    tiebreaks: [null, r(3, 5), r(3, 5)],
    stats: [
      { name: 'Aces', values: [r(4, 9), r(1, 5)] },
      { name: 'Double faults', values: [r(1, 4), r(2, 6)], lowerIsBetter: true },
      { name: 'First serves in', values: [r(58, 70), r(52, 66)], unit: ' %' },
      { name: 'Break points won', values: [r(3, 5), r(1, 3)] },
      { name: 'Winners', values: [r(24, 36), r(18, 30)] },
      { name: 'Unforced errors', values: [r(16, 26), r(20, 34)], lowerIsBetter: true },
    ],
  }),
  serve: (r) => ({
    type: 'serve',
    player: 'Yasmine Haddad',
    serves: Array.from({ length: 72 }, (_, i) => {
      const deuce = i % 2 === 0;
      const roll = r(0, 100);
      const fault = roll < 28;
      const target = r.pick([0.08, 0.5, 0.92]);
      const inBox = (deuce ? target : 1 - target) * 48 + r(-4, 4);
      return {
        x: Math.max(1, Math.min(99, deuce ? inBox : 100 - inBox)) + (fault && roll < 10 ? (deuce ? -6 : 6) : 0),
        y: fault && roll >= 10 ? r(55, 64) : r(30, 52),
        result: fault
          ? ('fault' as const)
          : roll >= 88
            ? ('ace' as const)
            : roll < 68
              ? ('won' as const)
              : ('lost' as const),
        speed: r(158, 204),
      };
    }),
  }),
  swimrace: (r) => ({
    type: 'swimrace',
    pool: 50,
    swimmers: [
      'Ines Ayari',
      'Léa Martin',
      'Salma Ben Amor',
      'Chloé Bernard',
      'Nour Khelifi',
      'Emma Petit',
      'Rim Saidi',
      'Julie Robert',
    ].map((name, i) => {
      let t = 0;
      return {
        name,
        lane: i + 1,
        splits: [26.2, 28.4, 28.9, 28.3].map((s) => Math.round((t += s + r(0, 120) / 100) * 100) / 100),
      };
    }),
  }),
  trackrace: (r) => ({
    type: 'trackrace',
    distance: 400,
    runners: [
      'Youssef Trabelsi',
      'Hugo Lefèvre',
      'Omar Jaziri',
      'Lucas Moreau',
      'Aziz Gharbi',
      'Théo Garnier',
      'Malek Ferchichi',
      'Nathan Roux',
    ].map((name, i) => ({ name, lane: i + 1, time: Math.round((44.4 + r(0, 220) / 100) * 100) / 100 })),
  }),
  stageprofile: (r) => {
    const hills = [
      [52, 380, 6],
      [95, 210, 4],
      [138, 1050, 9],
      [174, 720, 6],
    ];
    return {
      type: 'stageprofile',
      start: 'Bizerte',
      finish: 'Kesra',
      color: '#e9b44c',
      data: Array.from({ length: 89 }, (_, i) => {
        const km = i * 2;
        const h = hills.reduce((t, [at, high, wide]) => t + high * Math.exp(-(((km - at) / wide) ** 2)), 60 + km * 1.6);
        return { distance: km, elevation: Math.round(h + r(0, 25)) };
      }),
      climbs: [
        { name: 'Col de Zaghouan', at: 52, category: 3 as const, length: 5.2, grade: 5.1 },
        { name: 'Côte de Testour', at: 95, category: 4 as const, length: 2.4, grade: 4.6 },
        { name: 'Mont Chambi', at: 138, category: 'HC' as const, length: 14.8, grade: 7.2 },
        { name: 'Montée de Kesra', at: 174, category: 1 as const, length: 9.6, grade: 6.9 },
      ],
      sprints: [{ at: 78, name: 'Testour' }],
      feeds: [{ at: 112, length: 3 }],
    };
  },
  golf: (r) => {
    const par = [4, 4, 3, 5, 4, 4, 3, 4, 5, 4, 3, 5, 4, 4, 3, 4, 5, 4];
    return {
      type: 'golf',
      par,
      players: ['Sami Ayari', 'Paul Girard', 'Hedi Mansour'].map((name) => ({
        name,
        strokes: par.map((p) => p + r.pick(p === 5 ? [-2, -1, -1, 0, 0, 0, 1] : [-1, 0, 0, 0, 0, 0, 0, 1, 1, 2])),
      })),
    };
  },
  splits: (r) => ({
    type: 'splits',
    target: 255,
    splits: Array.from({ length: 21 }, (_, i) => 252 + r(-8, 8) + (i > 14 ? (i - 14) * 2 : 0)),
  }),
  matchline: (r) => ({
    type: 'matchline',
    home: { name: 'Sfax Lions', color: '#c8384f' },
    away: { name: 'Bizerte Port', color: '#2f5fae' },
    events: [
      { minute: r(8, 20), team: 'home' as const, kind: 'goal' as const, player: 'Rami Jaziri' },
      { minute: r(25, 35), team: 'away' as const, kind: 'yellow' as const, player: 'Hugo Lefèvre' },
      { minute: r(38, 44), team: 'away' as const, kind: 'goal' as const, player: 'Lucas Moreau' },
      { minute: 46, team: 'home' as const, kind: 'sub' as const, player: 'Omar Gharbi', detail: 'for Adel Saidi' },
      { minute: r(55, 62), team: 'home' as const, kind: 'penalty' as const, player: 'Karim Ben Ali' },
      {
        minute: r(63, 70),
        team: 'away' as const,
        kind: 'sub' as const,
        player: 'Théo Garnier',
        detail: 'for Nathan Roux',
      },
      { minute: r(71, 76), team: 'home' as const, kind: 'yellow' as const, player: 'Nader Ferchichi' },
      {
        minute: r(80, 84),
        team: 'away' as const,
        kind: 'red' as const,
        player: 'Hugo Lefèvre',
        detail: 'second yellow',
      },
      { minute: r(86, 90), team: 'home' as const, kind: 'goal' as const, player: 'Omar Gharbi' },
    ],
  }),
  pizza: (r) => ({
    type: 'pizza',
    player: 'Rami Jaziri, winger',
    colors: { Attack: '#d1495b', Possession: '#2a9d8f', Defence: '#30466b' },
    data: [
      ['Goals', 'Attack'],
      ['Shots', 'Attack'],
      ['Expected goals', 'Attack'],
      ['Dribbles', 'Attack'],
      ['Passes', 'Possession'],
      ['Key passes', 'Possession'],
      ['Carries', 'Possession'],
      ['Crosses', 'Possession'],
      ['Tackles', 'Defence'],
      ['Interceptions', 'Defence'],
      ['Duels won', 'Defence'],
      ['Pressures', 'Defence'],
    ].map(([name, group]) => ({
      name,
      group,
      value: r(group === 'Defence' ? 15 : 45, 99),
      raw: `${(r(5, 60) / 10).toFixed(1)} per 90 min`,
    })),
  }),
  faceoff: (r) => {
    const own = r(48, 64);
    return {
      type: 'faceoff',
      home: { name: 'Sfax Lions', color: '#c8384f' },
      away: { name: 'Bizerte Port', color: '#2f5fae' },
      stats: [
        { name: 'Possession', home: own, away: 100 - own, unit: ' %' },
        { name: 'Shots', home: r(10, 18), away: r(5, 13) },
        { name: 'Shots on target', home: r(4, 8), away: r(2, 6) },
        { name: 'Expected goals', home: r(120, 240) / 100, away: r(50, 140) / 100 },
        { name: 'Corners', home: r(3, 9), away: r(1, 6) },
        { name: 'Passes', home: r(420, 560), away: r(300, 440) },
        { name: 'Fouls', home: r(8, 14), away: r(10, 17), lowerIsBetter: true },
        { name: 'Yellow cards', home: r(0, 2), away: r(1, 4), lowerIsBetter: true },
      ],
    };
  },
  winprob: (r) => {
    const goals = [
      { minute: r(14, 26), team: 'home' as const, label: 'Jaziri' },
      { minute: r(48, 58), team: 'away' as const, label: 'Moreau' },
      { minute: r(76, 86), team: 'home' as const, label: 'Gharbi' },
    ];
    const sig = (v: number) => 1 / (1 + Math.exp(-v));
    return {
      type: 'winprob',
      home: { name: 'Sfax Lions', color: '#c8384f' },
      away: { name: 'Bizerte Port', color: '#2f5fae' },
      events: goals,
      data: Array.from({ length: 91 }, (_, m) => {
        const d = goals.filter((g) => g.minute <= m).reduce((t, g) => t + (g.team === 'home' ? 1 : -1), 0);
        const t = (90 - m) / 90 + 0.3;
        const wobble = r(-3, 3) / 100;
        return {
          minute: m,
          home: Math.round((sig((1.4 * d - 0.45) / t) + wobble) * 1000) / 1000,
          away: Math.round(sig((-1.4 * d - 0.75) / t) * 1000) / 1000,
        };
      }),
    };
  },
  fightcard: (r) => ({
    type: 'fightcard',
    fighters: [
      { name: 'Karim Mansour', color: '#c8384f' },
      { name: 'Hugo Lefèvre', color: '#2f5fae' },
    ],
    judges: ['Judge A', 'Judge B', 'Judge C'].map((name) => ({
      name,
      rounds: Array.from({ length: 10 }, (_, k): [number, number] => {
        const roll = r(0, 100);
        return roll < 6 ? [10, 10] : roll < 10 && k > 5 ? [10, 8] : roll < 58 ? [10, 9] : [9, 10];
      }),
    })),
  }),
  chesseval: (r) => {
    const opening = [
      'e4',
      'e5',
      'Nf3',
      'Nc6',
      'Bb5',
      'a6',
      'Ba4',
      'Nf6',
      'O-O',
      'Be7',
      'Re1',
      'b5',
      'Bb3',
      'd6',
      'c3',
      'O-O',
    ];
    const pool = [
      'h3',
      'Na5',
      'Bc2',
      'c5',
      'd4',
      'Qc7',
      'Nbd2',
      'Bd7',
      'Nf1',
      'Rfe8',
      'Ng3',
      'g6',
      'Bg5',
      'Bf8',
      'Qd2',
      'Nc4',
      'Qe2',
      'Bg7',
      'Rad1',
      'Rad8',
    ];
    let v = 0.3;
    const evals = Array.from({ length: 64 }, (_, i) => {
      v += r(-30, 30) / 100;
      if (i === 23) v += 2.6;
      if (i === 38) v -= 1.7;
      if (i > 44) v += 0.25;
      return Math.round(v * 10) / 10;
    });
    return {
      type: 'chesseval',
      white: 'Amira Ben Ali',
      black: 'Louise Fontaine',
      evals,
      moves: evals.map((_, i) => opening[i] ?? pool[i % pool.length]),
    };
  },
  medals: (r) => ({
    type: 'medals',
    data: CITIES.map((name) => ({ name, gold: r(0, 9), silver: r(0, 9), bronze: r(0, 10) })),
    top: 8,
  }),
  // Themes: transport, cars, real estate, financing, crypto, money, products (`import '@nervure/chart/themes'`)
  delays: (r) => {
    const hours = Array.from({ length: 18 }, (_, i) => String(i + 6).padStart(2, '0'));
    const rush = (h: number) => (h === 8 || h === 9 || h === 17 || h === 18 ? 1 : 0);
    return {
      type: 'delays',
      hours,
      lines: ['A', 'B', 'C', 'D', 'T1', 'T2'].map((name, k) => ({
        name,
        delays: hours.map((h, i) =>
          k === 5 && i > 15
            ? null
            : Math.max(0, Math.round((r(0, 30) / 10 + rush(Number(h)) * r(2, 9 + k * 2)) * 10) / 10),
        ),
      })),
    };
  },
  modeshare: (r) => {
    const today = { walk: r(18, 26), bike: r(4, 9), bus: r(10, 16), metro: r(14, 20), car: r(30, 40) };
    return {
      type: 'modeshare',
      name: '2026',
      data: Object.entries(today).map(([mode, value]) => ({ mode, value })) as { mode: TravelMode; value: number }[],
      compare: {
        name: '2030 goal',
        data: [
          { mode: 'walk', value: today.walk + 3 },
          { mode: 'bike', value: today.bike + 8 },
          { mode: 'bus', value: today.bus + 2 },
          { mode: 'metro', value: today.metro + 4 },
          { mode: 'car', value: today.car - 17 },
        ],
      },
    };
  },
  journeys: (r) => ({
    type: 'journeys',
    format: { currency: 'EUR' },
    data: [
      {
        name: 'Metro',
        mode: 'metro',
        cost: 2.15,
        co2: 0.1,
        legs: [
          { kind: 'walk', minutes: r(4, 8) },
          { kind: 'wait', minutes: r(2, 5) },
          { kind: 'ride', minutes: r(14, 20), name: 'Line 4' },
          { kind: 'walk', minutes: r(3, 6) },
        ],
      },
      {
        name: 'Bus',
        mode: 'bus',
        cost: 2.15,
        co2: 0.6,
        legs: [
          { kind: 'walk', minutes: r(2, 4) },
          { kind: 'wait', minutes: r(5, 10) },
          { kind: 'ride', minutes: r(24, 34), name: 'Bus 38' },
          { kind: 'walk', minutes: r(2, 5) },
        ],
      },
      { name: 'Bike', mode: 'bike', cost: 0, co2: 0, legs: [{ kind: 'bike', minutes: r(22, 30) }] },
      {
        name: 'Car',
        mode: 'car',
        cost: r(6, 12),
        co2: 3.8,
        legs: [
          { kind: 'walk', minutes: 1 },
          { kind: 'drive', minutes: r(18, 32), name: 'Ring road' },
          { kind: 'park', minutes: r(5, 12) },
          { kind: 'walk', minutes: r(3, 6) },
        ],
      },
    ],
  }),
  carcluster: (r) => ({
    type: 'carcluster',
    speed: r(60, 130),
    rpm: r(1800, 4200),
    gear: String(r(3, 6)),
    fuel: r(15, 90),
    temperature: r(85, 98),
    range: r(120, 620),
    odometer: r(20000, 140000),
  }),
  evcharge: (r) => {
    const peak = r(120, 180);
    const start = r(8, 20);
    const data: { minute: number; soc: number; power: number }[] = [];
    let soc = start;
    for (let m = 0; m <= 40 && soc < 97; m += 2) {
      const power = Math.round(soc < 50 ? peak - r(0, 8) : Math.max(15, peak * (1 - (soc - 50) / 55)));
      data.push({ minute: m, soc: Math.round(soc), power });
      soc += (power * 2) / 60 / 0.75;
    }
    return { type: 'evcharge', data, target: 80, price: 0.49, format: { currency: 'EUR' } };
  },
  carservice: (r) => {
    const odo = r(60000, 90000);
    return {
      type: 'carservice',
      odometer: odo,
      format: { currency: 'EUR' },
      events: [
        { name: 'Service', at: 15000, kind: 'service', cost: r(150, 250), date: '2022-03' },
        { name: 'Inspection', at: 28000, kind: 'inspection', cost: 80, date: '2023-01' },
        { name: 'Service', at: 30000, kind: 'service', cost: r(150, 250), date: '2023-02' },
        { name: 'Tyres', at: 42000, kind: 'tyres', cost: r(400, 650), date: '2023-11' },
        { name: 'Service', at: 45000, kind: 'service', cost: r(150, 250), date: '2024-04' },
        { name: 'Brakes', at: 58000, kind: 'brakes', cost: r(250, 400), date: '2025-01' },
        { name: 'Service', at: 60000, kind: 'service', cost: r(150, 250), date: '2025-03' },
        { name: 'Service', at: 75000, kind: 'service' },
        { name: 'Inspection', at: 88000, kind: 'inspection' },
        { name: 'Service', at: 90000, kind: 'service' },
        { name: 'Timing belt', at: 120000, kind: 'repair' },
      ],
    };
  },
  priceladder: (r) => {
    const data = ['Old town', 'Harbour', 'Station', 'University', 'Riverside', 'Hills', 'North park', 'Market'].map(
      (name) => {
        const value = r(28, 72) * 100;
        return {
          name,
          value,
          low: Math.round(value * (r(70, 85) / 100)),
          high: Math.round(value * (r(118, 140) / 100)),
        };
      },
    );
    return {
      type: 'priceladder',
      format: { currency: 'EUR' },
      data,
      mark: { name: 'This flat', value: r(38, 60) * 100 },
    };
  },
  yieldgrid: (r) => {
    const base = r(14, 20) * 10000;
    return {
      type: 'yieldgrid',
      format: { currency: 'EUR', compact: true },
      prices: [0, 1, 2, 3, 4, 5].map((i) => base + i * 30000),
      rents: [700, 800, 900, 1000, 1100, 1200],
      target: 5,
      mark: { price: base + 60000, rent: 900 },
    };
  },
  lots3d: (r) => ({
    type: 'lots3d',
    format: { currency: 'EUR' },
    floors: ['Ground floor', 'Floor 1', 'Floor 2', 'Floor 3', 'Floor 4'].map((name, f) => ({
      name,
      lots: Array.from({ length: f === 4 ? 4 : 6 }, (_, k) => {
        const rooms = f === 4 ? 4 : r(1, 4);
        return {
          name: `${String.fromCharCode(65 + f)}${k + 1}`,
          state: r.pick(f > 2 ? ['sold', 'sold', 'reserved', 'free'] : ['free', 'free', 'reserved', 'sold']),
          rooms,
          area: rooms * r(18, 24) + 10,
          price: (rooms * r(18, 24) + 10) * r(42, 55) * 100,
        };
      }),
    })),
  }),
  amortization: (r) => ({
    type: 'amortization',
    format: { currency: 'EUR' },
    amount: r(18, 32) * 10000,
    rate: r(28, 42) / 10,
    years: 20,
    insurance: 0.3,
    start: 2026,
  }),
  debtratio: (r) => {
    const income = r(38, 60) * 100;
    return {
      type: 'debtratio',
      format: { currency: 'EUR' },
      income,
      charges: [
        { name: 'Home loan', value: Math.round(income * (r(22, 30) / 100)) },
        { name: 'Car loan', value: r(18, 32) * 10 },
        { name: 'Student loan', value: r(8, 16) * 10 },
      ],
    };
  },
  borrowing: (r) => {
    const base = r(30, 36) / 10;
    return {
      type: 'borrowing',
      format: { currency: 'EUR', compact: true },
      income: r(40, 60) * 100,
      charges: r(0, 3) * 100,
      insurance: 0.3,
      deposit: r(20, 50) * 1000,
      price: r(28, 38) * 10000,
      rates: [10, 15, 20, 25].map((years, i) => ({ years, rate: Math.round((base + i * 0.15) * 100) / 100 })),
    };
  },
  halving: (r) => ({ type: 'halving', height: r(905000, 935000) }),
  volcone: (r) => {
    const prices = [r(400, 600) * 100];
    let mood = 1;
    for (let i = 1; i < 400; i++) {
      if (i % 60 === 0) mood = r(5, 25) / 10;
      prices.push(Math.round(prices[i - 1] * (1 + ((r(0, 2000) - 1000) / 1000) * 0.03 * mood + 0.0004)));
    }
    return { type: 'volcone', prices };
  },
  wallet: (r) => ({
    type: 'wallet',
    format: { currency: 'EUR' },
    data: [
      ['Cedar', 'CDR'],
      ['Nimbus', 'NMB'],
      ['Quartz', 'QTZ'],
      ['Harbor', 'HBR'],
      ['Stable coin', 'USDX'],
    ].map(([name, symbol], i) => {
      const value = Math.round(r(10, 60) * 100 * (i ? 1 / (i + 1) : 2));
      return {
        name,
        symbol,
        value,
        amount: Math.round((value / r(2, 900)) * 1000) / 1000,
        change: symbol === 'USDX' ? 0 : r(-80, 90) / 10,
        cost: Math.round(value * (r(60, 140) / 100)),
      };
    }),
  }),
  compound: (r) => ({
    type: 'compound',
    format: { currency: 'EUR' },
    initial: r(1, 5) * 1000,
    monthly: r(10, 30) * 10,
    rate: r(30, 60) / 10,
    years: 30,
    goal: r(8, 14) * 10000,
  }),
  envelopes: (r) => ({
    type: 'envelopes',
    format: { currency: 'EUR' },
    elapsed: r(40, 75) / 100,
    data: [
      ['Groceries', 450],
      ['Rent', 900],
      ['Transport', 120],
      ['Eating out', 150],
      ['Leisure', 100],
      ['Clothes', 80],
    ].map(([name, budget]) => ({
      name: name as string,
      budget: budget as number,
      spent: Math.round((budget as number) * (r(20, 115) / 100)),
    })),
  }),
  fxboard: (r) => ({
    type: 'fxboard',
    base: 'EUR',
    amount: 100,
    data: [
      ['USD', 'US dollar', 1.08],
      ['GBP', 'Pound sterling', 0.85],
      ['CHF', 'Swiss franc', 0.95],
      ['JPY', 'Yen', 162],
      ['TND', 'Tunisian dinar', 3.36],
      ['MAD', 'Moroccan dirham', 10.9],
    ].map(([code, name, rate]) => {
      let v = rate as number;
      const history = Array.from({ length: 30 }, () => {
        v *= 1 + (r(-100, 104) / 100) * 0.006;
        return Number(v.toPrecision(4));
      });
      return { code: code as string, name: name as string, rate: history[29], history };
    }),
  }),
  specmatrix: (r) => ({
    type: 'specmatrix',
    format: { currency: 'EUR' },
    products: [
      { name: 'Model S', price: r(30, 40) * 10, rating: r(36, 44) / 10 },
      { name: 'Model M', price: r(45, 55) * 10, rating: r(38, 47) / 10, badge: 'Popular' },
      { name: 'Model L', price: r(65, 80) * 10, rating: r(40, 48) / 10 },
    ],
    features: [
      { name: 'Battery', values: [r(8, 12), r(14, 18), r(18, 24)], unit: 'h' },
      { name: 'Weight', values: [r(180, 220), r(230, 260), r(280, 320)], unit: 'g', better: 'low' },
      { name: 'Screen', values: [6.1, 6.4, 6.9], unit: '″' },
      { name: 'Storage', values: [128, 256, 512], unit: 'GB' },
      { name: 'Water resistant', values: [false, true, true] },
      { name: 'Wireless charging', values: [false, false, true] },
      { name: 'Colours', values: ['3', '5', '2'] },
      { name: 'Warranty', values: [1, 2, 2], unit: 'yr' },
    ],
  }),
  ratings: (r) => ({
    type: 'ratings',
    counts: [r(500, 900), r(200, 400), r(60, 140), r(20, 60), r(30, 90)],
    aspects: [
      { name: 'Quality', value: r(38, 48) / 10 },
      { name: 'Value for money', value: r(32, 45) / 10 },
      { name: 'Delivery', value: r(35, 49) / 10 },
    ],
  }),
  pricetrack: (r) => {
    const base = r(180, 260);
    const data: { date: string; price: number }[] = [];
    const at = (d: number) => new Date(Date.UTC(2026, 0, 1 + d)).toISOString().slice(0, 10);
    let price = base;
    for (let d = 0; d < 180; d += r(6, 14)) {
      const sale = (d >= 40 && d < 54) || (d >= 130 && d < 144);
      const hike = d >= 120 && d < 130;
      price = sale ? Math.round(base * 0.78) : hike ? base + r(20, 40) : base + r(-8, 8);
      data.push({ date: at(d), price });
    }
    data.push({ date: at(180), price });
    return {
      type: 'pricetrack',
      format: { currency: 'EUR' },
      data,
      promos: [
        { from: at(40), to: at(54), name: 'Spring sale' },
        { from: at(130), to: at(144), name: 'Summer sale' },
      ],
    };
  },
  stocklevel: (r) => {
    const at = (d: number) => new Date(Date.UTC(2026, 2, 1 + d)).toISOString().slice(0, 10);
    const data: { date: string; stock: number }[] = [];
    const orders: { placed: string; received: string; quantity: number }[] = [];
    let stock = 420;
    let dueDay = -1;
    for (let d = 0; d < 90; d++) {
      if (dueDay === d) {
        stock += 400;
        dueDay = -1;
      }
      stock = Math.max(0, stock - r(8, 22));
      if (dueDay < 0 && stock <= 150) {
        const lead = r(5, 11);
        dueDay = d + lead;
        orders.push({ placed: at(d), received: at(d + lead), quantity: 400 });
      }
      data.push({ date: at(d), stock });
    }
    return {
      type: 'stocklevel',
      data,
      reorder: 150,
      safety: 60,
      max: 600,
      orders: orders.filter((o) => o.received <= at(89)),
    };
  },
  // 3D (`import '@nervure/chart/3d'`)
  pie3d: (r) => ({ type: 'pie3d', data: items(r, 5), explode: [0] }),
  donut3d: (r) => ({ type: 'donut3d', data: items(r, 6) }),
  columns3d: (r) => ({
    type: 'columns3d',
    categories: ['Q1', 'Q2', 'Q3', 'Q4'],
    series: ['2024', '2025', '2026'].map((name) => ({ name, data: [0, 1, 2, 3].map(() => r(20, 100)) })),
  }),
  columns3d_cylinder: (r) => ({
    type: 'columns3d',
    shape: 'cylinder',
    categories: MONTHS.slice(0, 6),
    series: ['Online', 'Shops'].map((name) => ({ name, data: r.walk(6, r(30, 60), 16, 5) })),
  }),
  columns3d_cone: (r) => ({
    type: 'columns3d',
    shape: 'cone',
    categories: TEAMS,
    series: [{ name: 'Sales', data: TEAMS.map(() => r(20, 100)) }],
  }),
  stacked3d: (r) => ({
    type: 'stacked3d',
    categories: MONTHS.slice(0, 6),
    series: FOODS.slice(0, 3).map((name) => ({ name, data: MONTHS.slice(0, 6).map(() => r(10, 50)) })),
  }),
  stacked3d_percent: (r) => ({
    type: 'stacked3d',
    percent: true,
    shape: 'cylinder',
    categories: TEAMS,
    series: ['Phone', 'Web', 'Shop'].map((name) => ({ name, data: TEAMS.map(() => r(10, 60)) })),
  }),
  ribbon3d: (r) => ({
    type: 'ribbon3d',
    categories: MONTHS,
    series: TEAMS.slice(0, 4).map((name) => ({ name, data: r.walk(12, r(30, 70), 20, 5) })),
  }),
  surface3d: (r) => {
    const [p, q] = [r(0, 30) / 10, r(0, 30) / 10];
    return {
      type: 'surface3d',
      x: Array.from({ length: 21 }, (_, j) => String(j * 5)),
      y: Array.from({ length: 21 }, (_, i) => String(i * 5)),
      z: Array.from({ length: 21 }, (_, i) =>
        Array.from(
          { length: 21 },
          (_, j) =>
            Math.round(
              (40 * Math.exp(-((i - 7) ** 2 + (j - 13) ** 2) / 30) +
                25 * Math.exp(-((i - 15) ** 2 + (j - 6) ** 2) / 22) +
                6 * Math.sin(i / 3 + p) * Math.cos(j / 4 + q)) *
                10,
            ) / 10,
        ),
      ),
      titles: { x: 'East (km)', y: 'North (km)', z: 'Height (m)' },
    };
  },
  surface3d_wire: (r) => {
    const p = r(0, 30) / 10;
    return {
      type: 'surface3d',
      wireframe: true,
      z: Array.from({ length: 17 }, (_, i) =>
        Array.from({ length: 17 }, (_, j) => {
          const d = Math.hypot(i - 8, j - 8) / 1.4;
          return Math.round((50 * Math.cos(d) * Math.exp(-(d * d) / 30) + p * 3) * 10) / 10;
        }),
      ),
    };
  },
  scatter3d: (r) => ({
    type: 'scatter3d',
    drops: true,
    titles: { x: 'Price', y: 'Weight', z: 'Score' },
    series: TEAMS.slice(0, 3).map((name, k) => ({
      name,
      data: Array.from({ length: 14 }, () => ({
        x: r(10, 40) + k * 25,
        y: r(5, 60) + (k === 1 ? 30 : 0),
        z: r(10, 50) + k * 15,
        size: r(1, 20),
      })),
    })),
  }),
  pyramid3d: (r) => ({
    type: 'pyramid3d',
    data: ['Leaders', 'Managers', 'Leads', 'Seniors', 'Juniors'].map((name, i) => ({
      name,
      value: Math.round(r(4, 10) * (i + 1) ** 1.6),
    })),
  }),
  funnel3d: (r) => ({ type: 'funnel3d', data: falling(r, 5) }),
  map3d: (r) => ({ type: 'map3d', geo: TUNISIA, nameKey: 'name', values: byRegion(r, 20, 900) }),
  bubbles3d: (r) => ({
    type: 'bubbles3d',
    titles: { x: 'Price', y: 'Reach', z: 'Margin' },
    series: TEAMS.slice(0, 3).map((name, k) => ({
      name,
      data: Array.from({ length: 7 }, (_, i) => ({
        x: r(10, 40) + k * 22,
        y: r(10, 50) + (k === 1 ? 35 : 0),
        z: r(10, 40) + k * 12,
        size: r(5, 100),
        label: `${name} ${i + 1}`,
      })),
    })),
  }),
  area3d: (r) => ({
    type: 'area3d',
    categories: MONTHS,
    series: TEAMS.slice(0, 3).map((name) => ({ name, data: r.walk(12, r(30, 70), 18, 5) })),
  }),
  area3d_stacked: (r) => ({
    type: 'area3d',
    stacked: true,
    categories: MONTHS.slice(0, 8),
    series: ['Phone', 'Web', 'Shop'].map((name) => ({ name, data: r.walk(8, r(20, 40), 10, 4) })),
  }),
  line3d: (r) => {
    const p = r(0, 30) / 10;
    return {
      type: 'line3d',
      titles: { x: 'East (m)', y: 'North (m)', z: 'Height (m)' },
      series: [
        {
          name: 'Flight',
          data: Array.from({ length: 24 }, (_, i) => ({
            x: Math.round((50 + 40 * Math.cos(i / 3.2 + p)) * 10) / 10,
            y: Math.round((50 + 40 * Math.sin(i / 3.2 + p)) * 10) / 10,
            z: Math.round((5 + i * 4 + r(0, 4)) * 10) / 10,
            label: `${String(Math.floor(i / 2) + 9).padStart(2, '0')}:${i % 2 ? '30' : '00'}`,
          })),
        },
      ],
    };
  },
  histogram3d: (r) => ({
    type: 'histogram3d',
    x: ['18-24', '25-34', '35-44', '45-54', '55-64', '65+'],
    y: ['< 20k', '20-40k', '40-60k', '60-80k', '> 80k'],
    titles: { x: 'Age', y: 'Income', z: 'People' },
    z: Array.from({ length: 5 }, (_, i) =>
      Array.from({ length: 6 }, (_, j) => Math.round(80 * Math.exp(-((i - 2) ** 2 + (j - 2.5) ** 2) / 6) + r(0, 15))),
    ),
  }),
  waterfall3d: (r) => {
    const a = r(90, 160);
    const steps = [r(20, 60), r(10, 40), -r(10, 50), -r(5, 30)];
    return {
      type: 'waterfall3d',
      data: [
        { name: 'Start', value: a, total: true },
        ...['New', 'Upsell', 'Lost', 'Refunds'].map((name, i) => ({ name, value: steps[i] })),
        { name: 'End', value: a + steps.reduce((x, y) => x + y), total: true },
      ],
    };
  },
  gauge3d: (r) => ({
    type: 'gauge3d',
    value: r(20, 95),
    target: 80,
    unit: ' %',
    name: 'Goal 80 %',
    bands: [
      { to: 50, color: '#e9c46a', name: 'Low' },
      { to: 100, color: '#8ecae6', name: 'Good' },
    ],
  }),
  cylinder3d: (r) => ({
    type: 'cylinder3d',
    unit: ' m³',
    max: 500,
    data: ['Tank A', 'Tank B', 'Tank C', 'Tank D'].map((name) => ({ name, value: r(60, 480) })),
  }),
  cone3d: (r) => ({
    type: 'cone3d',
    data: ['Board', 'Directors', 'Managers', 'Leads', 'Staff'].map((name, i) => ({
      name,
      value: Math.round(r(4, 10) * (i + 1) ** 2.2),
    })),
  }),
  polar3d: (r) => ({ type: 'polar3d', data: MONTHS.map((name) => ({ name, value: r(10, 100) })) }),
  heatmap3d: (r) => ({
    type: 'heatmap3d',
    columns: DAYS,
    rows: ['Morning', 'Noon', 'Afternoon', 'Evening'],
    values: Array.from({ length: 4 }, (_, i) => DAYS.map((_, j) => r(5, 40) + (j < 5 ? 20 : 0) + (i === 1 ? 25 : 0))),
  }),
  globe3d: (r) => ({
    type: 'globe3d',
    geo: WORLD,
    data: BIG_CITIES.map(([name, lon, lat]) => ({ name, lon, lat, value: r(5, 100) })),
  }),
  building3d: (r) => ({
    type: 'building3d',
    data: ['Ground', 'Floor 1', 'Floor 2', 'Floor 3', 'Floor 4', 'Floor 5', 'Floor 6', 'Floor 7'].map((name) => ({
      name,
      value: r(35, 100),
    })),
  }),
  treemap3d: (r) => ({ type: 'treemap3d', data: items(r, 9, 6, 90) }),
  flow3d: (r) => ({ type: 'flow3d', links: flows(r) }),
  radar3d: (r) => {
    const axes = ['Speed', 'Price', 'Comfort', 'Safety', 'Range', 'Space'];
    return {
      type: 'radar3d',
      axes,
      series: ['2024', '2025', '2026'].map((name) => ({ name, data: axes.map(() => r(35, 100)) })),
    };
  },
  progress3d: (r) => ({
    type: 'progress3d',
    max: 100,
    data: TEAMS.slice(0, 4).map((name) => ({ name, value: r(25, 95), target: r(60, 90) })),
  }),
  pictorial3d: (r) => ({
    type: 'pictorial3d',
    icon: 'house',
    unit: 10,
    data: TEAMS.slice(0, 4).map((name) => ({ name, value: r(40, 260) })),
  }),
  pictorial3d_cars: (r) => ({
    type: 'pictorial3d',
    icon: 'car',
    data: ['Petrol', 'Diesel', 'Hybrid', 'Electric'].map((name) => ({ name, value: r(8, 30) })),
  }),
  candles3d: (r) => ({ type: 'candles3d', data: candles(r, 20) }),
  timeline3d: (r) => ({
    type: 'timeline3d',
    events: ['Idea', 'First sketch', 'Prototype', 'Beta', 'Launch', 'Version 2'].map((label, i) => ({
      label,
      date: `2026-${String(1 + i * 2).padStart(2, '0')}-${String(r(1, 28)).padStart(2, '0')}`,
      text: r.pick(['On time', 'Late', 'Early']),
    })),
  }),
  wall3d: (r) => ({
    type: 'wall3d',
    data: Array.from({ length: 182 }, (_, i) => {
      const day = new Date(Date.UTC(2026, 0, 1) + i * DAY);
      const rest = day.getUTCDay() % 6 === 0;
      return { date: day.toISOString().slice(0, 10), value: r(0, rest ? 3 : 12) };
    }),
  }),
  // Themes: weather, nature, energy (`import '@nervure/chart/themes'`)
  meteogram: (r) => {
    const base = r(8, 16);
    const wind0 = r(8, 20);
    const dir0 = r(180, 280);
    const data = Array.from({ length: 24 }, (_, i) => {
      const h = i * 3;
      const temperature = Math.round((base + 6 * Math.sin(((h % 24) - 9) * (Math.PI / 12)) + i * 0.15) * 10) / 10;
      const wind = Math.max(2, wind0 + r(-6, 8));
      const wet = i > 8 && i < 15;
      return {
        label: `${['Mon', 'Tue', 'Wed'][Math.floor(h / 24)]} ${String(h % 24).padStart(2, '0')}h`,
        temperature,
        rain: wet ? r(0, 60) / 10 : r(0, 4) > 3 ? r(0, 8) / 10 : 0,
        wind,
        gust: wind + r(5, 20),
        direction: (dir0 + r(-25, 25) + i * 4) % 360,
      };
    });
    return {
      type: 'meteogram',
      data,
      feels: data.map((d) => Math.round((d.temperature - d.wind / 8) * 10) / 10),
    };
  },
  windrose: (r) => {
    const dirs = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
    const main = r(8, 13);
    return {
      type: 'windrose',
      classes: ['0–10 km/h', '10–20 km/h', '20–30 km/h', '30–40 km/h', 'Over 40 km/h'],
      calm: r(30, 60) / 10,
      data: dirs.map((direction, i) => {
        const near = Math.max(0, 1 - Math.min(Math.abs(i - main), 16 - Math.abs(i - main)) / 4);
        const k = 0.6 + near * 3;
        return {
          direction,
          values: [2.1, 1.6, 0.9, 0.4, 0.15].map((v) => Math.round(v * k * (0.7 + r(0, 6) / 10) * 10) / 10),
        };
      }),
    };
  },
  sunpath: (r) => {
    const rise = 5 * 60 + r(30, 120);
    const set = 18 * 60 + r(0, 180);
    const t = (m: number) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
    return {
      type: 'sunpath',
      sunrise: t(rise),
      sunset: t(set),
      dawn: t(rise - 32),
      dusk: t(set + 33),
      noonAltitude: r(35, 68),
      now: t(r(rise + 60, set - 60)),
      moonrise: t(r(14, 20) * 60),
      moonset: t(r(2, 7) * 60),
      previous: set - rise - r(1, 3),
    };
  },
  barometer: (r) => {
    const value = r(9950, 10300) / 10;
    return { type: 'barometer', value, previous: Math.round((value + r(-50, 50) / 10) * 10) / 10 };
  },
  treerings: (r) => {
    const start = 1950 + r(0, 15);
    const dry = [start + r(5, 20), start + r(30, 45), start + r(55, 65)];
    return {
      type: 'treerings',
      data: Array.from({ length: 2026 - start }, (_, i) => ({
        year: start + i,
        width:
          Math.round(
            (dry.includes(start + i) ? 0.6 + r(0, 3) / 10 : Math.max(0.8, 4.2 - i * 0.035 + r(-8, 8) / 10)) * 100,
          ) / 100,
      })),
      events: [
        { year: dry[0], name: 'Dry summer' },
        { year: dry[1], name: 'Drought' },
        { year: dry[2], name: 'Heat wave' },
      ],
    };
  },
  riverlevel: (r) => {
    const peak = r(14, 22);
    const top = r(38, 52) / 10;
    return {
      type: 'riverlevel',
      unit: 'm',
      forecastFrom: 24,
      thresholds: [
        { name: 'Watch', value: 2.5 },
        { name: 'Flood warning', value: 3.5 },
        { name: 'Severe flood', value: 4.5 },
      ],
      data: Array.from({ length: 32 }, (_, i) => ({
        label: `${['Thu', 'Fri', 'Sat', 'Sun'][Math.floor(i / 8)]} ${String((i % 8) * 3).padStart(2, '0')}h`,
        level: Math.round((1.2 + (top - 1.2) * Math.exp(-((i - peak) ** 2) / 30) + r(-5, 5) / 100) * 100) / 100,
      })),
    };
  },
  airquality: (r) => ({
    type: 'airquality',
    value: r(30, 170),
    pollutants: [
      { name: 'PM2.5', index: r(20, 160), value: r(50, 600) / 10, unit: 'µg/m³' },
      { name: 'PM10', index: r(15, 90), value: r(100, 900) / 10, unit: 'µg/m³' },
      { name: 'O₃', index: r(10, 110), value: r(200, 800) / 10, unit: 'ppb' },
      { name: 'NO₂', index: r(5, 70), value: r(50, 500) / 10, unit: 'ppb' },
    ],
  }),
  species: (r) => ({
    type: 'species',
    data: [
      { name: 'Birds', kind: 'bird', count: r(80, 180), previous: r(90, 170) },
      { name: 'Butterflies', kind: 'butterfly', count: r(30, 90), previous: r(40, 100) },
      { name: 'Wild bees', kind: 'bee', count: r(20, 70), previous: r(30, 70) },
      { name: 'Amphibians', kind: 'amphibian', count: r(5, 30), previous: r(10, 30) },
      { name: 'Fish', kind: 'fish', count: r(20, 60), previous: r(20, 60) },
      { name: 'Mammals', kind: 'mammal', count: r(4, 20), previous: r(4, 20) },
    ],
  }),
  loadcurve: (r) => {
    const base = r(28, 38) * 1000;
    const load = Array.from({ length: 48 }, (_, i) => {
      const h = i / 2;
      const day = Math.exp(-((h - 12.5) ** 2) / 18) * 0.35 + Math.exp(-((h - 19.5) ** 2) / 5) * 0.4;
      return Math.round(base * (0.78 + day) + r(-400, 400));
    });
    return {
      type: 'loadcurve',
      every: 30,
      data: load,
      price: load.map((v) => Math.round(v / 450 + r(-6, 6))),
      peak: [['06:00', '22:00']],
    };
  },
  genmix: (r) => {
    const n = 24;
    const sun = (h: number) => Math.max(0, Math.sin(((h - 6) / 14) * Math.PI));
    const nuclear = r(30, 40) * 1000;
    const wind = r(3, 12) * 1000;
    const demand = Array.from({ length: n }, (_, h) =>
      Math.round(
        (48 + 10 * Math.exp(-((h - 12) ** 2) / 20) + 9 * Math.exp(-((h - 19) ** 2) / 6)) * 1000 + r(-800, 800),
      ),
    );
    const solar = Array.from({ length: n }, (_, h) => Math.round(sun(h) * r(9, 14) * 1000));
    const windD = Array.from({ length: n }, () => Math.round(wind + r(-1500, 1500)));
    const hydro = Array.from({ length: n }, (_, h) =>
      Math.round((5 + 3 * Math.exp(-((h - 19) ** 2) / 6)) * 1000 + r(-300, 300)),
    );
    const nuc = Array.from({ length: n }, () => nuclear + r(-300, 300));
    const gas = demand.map((d, h) => Math.max(500, d - nuc[h] - solar[h] - windD[h] - hydro[h] - 1500));
    return {
      type: 'genmix',
      sources: [
        { name: 'Nuclear', kind: 'nuclear', data: nuc },
        { name: 'Hydro', kind: 'hydro', data: hydro },
        { name: 'Wind', kind: 'wind', data: windD },
        { name: 'Solar', kind: 'solar', data: solar },
        { name: 'Bioenergy', kind: 'bio', data: Array.from({ length: n }, () => 1500 + r(-100, 100)) },
        { name: 'Gas', kind: 'gas', data: gas },
      ],
      demand,
    };
  },
  plantboard: (r) => ({
    type: 'plantboard',
    data: (
      [
        ['North 1', 'North', 'nuclear', 1300],
        ['North 2', 'North', 'nuclear', 1300],
        ['River 1', 'River', 'nuclear', 900],
        ['Lake dam', 'Lake', 'hydro', 600],
        ['Coast CCGT', 'Coast', 'gas', 450],
        ['Ridge wind', 'Ridge', 'wind', 300],
        ['Plain solar', 'Plain', 'solar', 250],
        ['Harbour CCGT', 'Harbour', 'gas', 420],
      ] as const
    ).map(([name, site, kind, capacity]) => {
      const state = r.pick(['running', 'running', 'running', 'reduced', 'maintenance', 'outage', 'stopped'] as const);
      const output =
        state === 'running'
          ? Math.round((capacity * r(85, 100)) / 100)
          : state === 'reduced'
            ? Math.round((capacity * r(30, 70)) / 100)
            : 0;
      return { name, site, kind, capacity, output, state };
    }),
  }),
  powermeter: (r) => {
    const value = r(20000, 80000) + r(0, 9) / 10;
    const peak = Math.round(value * 0.62);
    return {
      type: 'powermeter',
      value,
      previous: value - r(250, 520),
      since: 'since 1 Nov',
      power: r(5, 40) / 10,
      registers: [
        { name: 'Peak hours', value: peak },
        { name: 'Off-peak hours', value: Math.round(value) - peak },
      ],
    };
  },
  tariffclock: (r) => ({
    type: 'tariffclock',
    periods: [
      { from: '22:00', to: '06:00', name: 'Off-peak', price: 0.1696 },
      { from: '06:00', to: '17:00', name: 'Peak', price: 0.2146 },
      { from: '17:00', to: '20:00', name: 'Evening peak', price: 0.2795 },
      { from: '20:00', to: '22:00', name: 'Peak', price: 0.2146 },
    ],
    usage: Array.from(
      { length: 24 },
      (_, h) =>
        Math.round(
          (0.25 + (h >= 18 && h <= 21 ? 1.1 : h >= 7 && h <= 8 ? 0.7 : h >= 1 && h <= 5 ? 0.9 : 0.3) + r(0, 30) / 100) *
            100,
        ) / 100,
    ),
    now: `${String(r(6, 21)).padStart(2, '0')}:${String(r(0, 59)).padStart(2, '0')}`,
  }),
  reactor: (r) => {
    const power = r(60, 100);
    return {
      type: 'reactor',
      name: 'Unit 2',
      power,
      rods: Math.max(2, 100 - power - r(0, 10)),
      temperature: r(2900, 3150) / 10,
      pressure: r(1530, 1560) / 10,
      nominal: 1300,
      state: 'running',
    };
  },
  doserate: (r) => ({ type: 'doserate', value: r(6, 45) / 100, total: r(10, 80) / 100, limit: 1 }),
  reactorfleet: (r) => {
    const periods = Array.from({ length: 26 }, (_, i) => `W${i + 1}`);
    return {
      type: 'reactorfleet',
      periods,
      data: ['A1', 'A2', 'B1', 'B2', 'C1', 'C2', 'D1', 'D2'].map((name, k) => {
        const stop = r(0, 20);
        const long = r(3, 7);
        const forced = r(0, 25);
        return {
          name: `Unit ${name}`,
          capacity: k < 4 ? 1300 : 900,
          states: periods.map((_, j) =>
            j >= stop && j < stop + long
              ? k % 3 === 0
                ? 'refuel'
                : 'planned'
              : j === forced && k % 2
                ? 'forced'
                : r(0, 12) > 10
                  ? 'reduced'
                  : 'on',
          ),
        };
      }),
    };
  },
  crudespread: (r) => {
    const brent = r.walk(30, r(70, 85), 3.2, 40);
    return {
      type: 'crudespread',
      data: brent.map((b, i) => ({
        label: `${i + 1} Oct`,
        first: b,
        second: Math.round((b - 3.5 - r(0, 20) / 10) * 100) / 100,
      })),
    };
  },
  tankfarm: (r) => ({
    type: 'tankfarm',
    data: (
      [
        ['T-101', 'Crude', 80000],
        ['T-102', 'Crude', 80000],
        ['T-201', 'Gasoline', 40000],
        ['T-202', 'Diesel', 50000],
        ['T-203', 'Diesel', 50000],
        ['T-301', 'Jet fuel', 30000],
      ] as const
    ).map(([name, product, capacity]) => ({
      name,
      product,
      capacity,
      volume: Math.round((capacity * r(8, 97)) / 100),
    })),
  }),
  refinery: (r) => {
    const parts: [string, number][] = [
      ['LPG', r(2, 4)],
      ['Gasoline', r(38, 46)],
      ['Jet fuel', r(8, 11)],
      ['Diesel', r(25, 30)],
      ['Heavy fuel oil', r(3, 6)],
      ['Other products', r(6, 10)],
    ];
    const all = parts.reduce((a, [, v]) => a + v, 0);
    return {
      type: 'refinery',
      input: r(15, 40) * 10000,
      data: parts.map(([name, v]) => ({ name, share: Math.round((v / all) * 1000) / 10 })),
    };
  },
  gasstorage: (r) => {
    const periods = MONTHS.flatMap((m) => [`${m} 1`, `${m} 15`]);
    // Empty at the end of winter, full in the autumn.
    const curve = (low: number, high: number, shift: number) =>
      periods.map((_, i) => {
        const t = (Math.cos(((i - 19 + shift) / 24) * 2 * Math.PI) + 1) / 2;
        return Math.round((low + (high - low) * t) * 10) / 10;
      });
    const now = r(14, 20);
    const year = curve(r(28, 40), r(88, 96), r(-1, 1));
    return {
      type: 'gasstorage',
      periods,
      data: year.map((v, i) => (i <= now ? v : null)),
      low: curve(18, 80, 1),
      high: curve(48, 99, -1),
      average: curve(32, 90, 0),
      target: { period: 'Nov 1', value: 90 },
    };
  },
  degreedays: (r) => {
    const normal = [410, 350, 300, 190, 90, 20, 0, 0, 40, 160, 290, 380];
    return {
      type: 'degreedays',
      base: 18,
      data: MONTHS.map((label, i) => {
        const degreeDays = Math.max(0, Math.round(normal[i] * (0.8 + r(0, 40) / 100)));
        return { label, degreeDays, normal: normal[i], use: Math.round(degreeDays * r(28, 34) + 350) };
      }),
    };
  },
};

/** A spec of this kind, from made-up data. */
export function sample(kind: string, seed = 1): ChartSpec {
  const make = samples[kind];
  if (!make) throw new Error(`nervure: no sample "${kind}"`);
  return make(random(seed));
}

// Maps
/** Governorates of Tunisia drawn with a few points, from the map of nervure: enough for a sample, not for a real map. */
const TN_ARCS =
  '261 663 18 4 -4 7,275 674 10 -7 -7 -6,278 661 -2 0,276 661 -5 -3,271 658 -2 -6 -5 2 -5 -4,259 650 -9 9 12 1 -1 3,278 661 4 -6 10 -3,292 652 -9 -14 5 -1 -3 -8,285 629 -10 -4 2 5 -11 3 -2 7 -3 -2 -7 4,254 642 5 8,271 658 5 -1 0 4,88 615 28 7 15 -2 13 5,144 625 5 -10 -5 -4 10 -7 0 -9 12 -6 1 -7 -15 -18 3 -16 -4 2,151 550 -34 9 -5 -4 -1 -9 -18 1 -8 -5,85 542 1 5 -10 6 -1 16 10 21 -4 7 8 14 -1 4,268 594 8 3 0 6 12 1 -1 14,287 618 10 -3 4 4 2 -4,303 615 -6 -21 6 -16 -8 3 8 -3 15 -20,318 558 -6 -5 3 -7 -8 -1 -8 -12 1 -5 8 2 3 -3,311 527 -4 -7 -7 1 -5 7 -8 -1 -7 6 1 6,281 539 -15 22 10 17 -8 16,221 408 5 -1 -4 7 14 3 6 10 2 -2 12 8 -9 1 -10 7 19 41,256 482 0 4 9 8 7 1,272 495 21 -6 16 9 -3 5 7 3 8 -4 5 6 7 -13 8 4 5 -9 6 -1,352 489 2 -5 -12 -8 0 -9 -17 -15 -2 -7 -9 -2 -5 -9 -14 -4 -10 -10 -6 2 -2 -5 -8 -1 -17 -17,252 399 -9 2 -3 -4 -8 7 -7 -2 -4 6,347 446 15 0 -7 -5 -8 5,362 448 5 8 5 -2 3 9 7 -3 -5 -2 3 -5 -18 -5,88 615 3 7 -20 3 -6 5 30 12 4 8 -6 6 24 6 -5 3 2 9 14 1 10 6,138 681 4 -2 1 -7 7 -3 -9 -11 12 -3 -1 -8 6 -7 -1 -7 -5 -7,152 626 -8 -1,281 539 -10 -4 5 -5 -10 -14 4 -4 -3 -5 5 -12,256 482 -5 2 -4 16 -10 -3 -12 1 -11 8 -9 2 -2 6 -7 2 4 5 -4 8,196 529 -19 23 13 -3 14 5 -6 5 4 5 -3 6 27 21,226 591 5 0 2 -5 5 2 16 -8 2 11 8 -3 4 6,151 550 -5 -2 3 -5 18 -1 1 -6 9 -1 7 -7,184 528 -13 -9 -6 -10 12 -7 -3 -2 0 -6 8 -6 -5 -6 -24 -8 3 -7 -14 -6,142 461 -33 -18 -27 10,82 453 -8 19 7 3 5 15 12 14 -17 8 0 9 8 6 -4 15,311 527 13 2 7 -7 13 12 9 1,353 535 5 -4 -4 -18 13 -10 -5 -1 -10 -13,254 642 -2 4 -12 -11 -4 3,236 638 -8 7 -1 8 -3 -2 -10 5 -7 8,207 664 20 5 5 8 18 -5,250 672 -4 -8 11 3 4 -4,221 408 -16 -1,205 407 1 10 -5 1 -6 10 -14 2 4 6 -10 2 1 10 -10 4 -9 -4 -15 13,184 528 12 1,24 323 11 3 50 32 21 16 9 12,115 386 60 13,175 399 10 -8 -9 -5 -1 -13 10 -22 9 -3 2 -6 8 2 2 -5 6 0 -13 -9 13 -8 9 -14,221 308 8 -6 12 -1 0 -14,241 287 3 -7 7 -2 -8 -4 4 -8 -9 -12 8 -5 -1 -4 -24 15 -50 -15 -85 -15,86 230 -4 32 -20 23 0 5 -29 9 -8 14 -1 10,138 681 20 15,158 696 3 -11 8 0 6 -14 13 -6 -4 -8 6 -5 17 12,236 638 -12 -13,224 625 -9 -4 -22 5 -16 -12 -2 3 -14 0 -9 9,241 287 25 1 33 16 12 -4 -9 -5 4 -4 48 -1 -2 -7 9 -16 2 -15 -5 -4 6 -15 9 -15 11 1 -16 -8 -3 -6,365 205 -29 -14 -7 -11 -14 -3 -4 -5 2 -4 -10 -14 -14 0 -11 -7 -15 -19 16 -39 2 -19 -4 -10 -33 -42 -38 -15 -50 186 -70 41,252 399 2 -15 7 -15 17 -15 20 -9 -6 -1,292 344 -14 -21 -12 -2 -9 -8 -36 -5,175 399 27 4 3 4,158 696 14 8 3 -2 51 13 10 -2 3 -5 -11 -4 3 -10 11 3 1 6 -11 0 7 5 9 -3 9 2 21 -9 -13 -2 -1 -2 5 -3 3 4 0 -4,272 691 -13 -1 -9 -18,272 691 -4 -6 7 -11,292 652 12 4 7 12 15 3 15 10 0 4 12 4 11 -21 -17 -15 -16 -27 -23 -6 -5 -5,287 618 -2 11,318 558 15 1 0 -8 22 -8 -2 -8,224 625 1 -9 -16 -10 13 -6 4 -9,115 386 -30 -1 -2 11 -18 4 -11 13 10 20,64 433 8 5 6 8 -4 3 8 4,292 344 15 2 -2 -3 4 0 -2 2 15 6 2 -10 -6 -8 2 -4 8 -2 15 6 0 13 4 -4 3 3 11 -11 2 -6 -4 -4 5 -5 -4 -3 3 1 16 -9 -16 4 4 -11 27 -3 -11 9 23 -10 -8 -51 12 -14 -1 -7 -44 -20,323 356 1 13 19 -1 -4 3 17 -8 0 -4 -17 -16 -6 11 -7 -4 -3 6,24 323 -22 37 4 21 -3 6 8 4 4 9 8 -3 9 4 4 20 28 12';
const TN: [string, string, string][] = [
  ['11', 'Tunis', '0 1 2 3 4 5'],
  ['13', 'Ben Arous', '-3 6 7 8 9 -5 10'],
  ['33', 'El Kef', '11 12 13 14'],
  ['51', 'Sousse', '15 16 17 18 19 20'],
  ['61', 'Sfax', '21 22 23 24 25|26|27'],
  ['32', 'Jendouba', '-12 28 29 30'],
  ['41', 'Kairouan', '-21 31 -23 32 33 34'],
  ['42', 'Kasserine', '-14 35 36 37 38'],
  ['53', 'Mahdia', '-20 39 40 -24 -32'],
  ['14', 'Manouba', '-6 -10 41 42 43 44'],
  ['43', 'Sidi Bouzid', '-22 45 46 -37 47 -33'],
  ['73', 'Kébili', '48 49 50 51 52 53'],
  ['31', 'Béja', '-30 54 55 -43 56 57'],
  ['83', 'Tataouine', '-53 58 59'],
  ['81', 'Gabès', '-26 60 61 -51 62 -46'],
  ['23', 'Bizerte', '-44 -56 63 64'],
  ['12', 'Ariana', '-1 -45 -65 65'],
  ['21', 'Nabeul', '-8 66 -17 67'],
  ['52', 'Monastir', '-19 68 -40'],
  ['34', 'Siliana', '-13 -31 -58 69 -34 -48 -36'],
  ['22', 'Zaghouan', '-9 -68 -16 -35 -70 -57 -42'],
  ['71', 'Gafsa', '-38 -47 -63 -50 70 71'],
  ['82', 'Médenine', '-52 -62 72 -59|73'],
  ['72', 'Tozeur', '-49 74 -71'],
];
const TUNISIA: Topology = {
  type: 'Topology',
  transform: { scale: [0.01, 0.01], translate: [7.5, 30.2] },
  arcs: TN_ARCS.split(',').map((arc) => {
    const n = arc.split(' ').map(Number);
    return Array.from({ length: n.length / 2 }, (_, i) => [n[i * 2], n[i * 2 + 1]]);
  }),
  objects: {
    governorates: {
      type: 'GeometryCollection',
      geometries: TN.map(([id, name, rings]) => ({
        type: 'MultiPolygon',
        id: `TN-${id}`,
        properties: { name },
        arcs: rings.split('|').map((ring) => [ring.split(' ').map(Number)]),
      })),
    },
  },
};
const byRegion = (r: Rand, from: number, to: number, k = 1) =>
  Object.fromEntries(TN.map(([id]) => [`TN-${id}`, r(from, to) * k]));
