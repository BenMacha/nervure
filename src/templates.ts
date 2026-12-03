import type { DashboardItem } from './dashboard.ts';
import { random, sample, type Rand } from './samples.ts';
import type { ChartSpec } from './types.ts';

type Make = (r: Rand, seed: number) => DashboardItem[];
const card = (id: string, title: string, width: number, height: number, spec: ChartSpec): DashboardItem => ({
  id,
  title,
  width,
  height,
  spec,
});
const figure = (label: string, value: number, before: number, format: object, o: object = {}): ChartSpec => ({
  type: 'kpi',
  label,
  value,
  format,
  compare: { value: before, label: 'last year' },
  ...o,
});
const euros = { currency: 'EUR', compact: true };
const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const bars = (name: string, r: Rand, from: number, to: number): ChartSpec => ({
  type: 'xy',
  categories: months,
  series: [{ name, kind: 'bar', data: months.map(() => r(from, to)) }],
});

/** Dashboards by trade, with made-up figures: a start for yours. */
export const templates: Record<string, { title: string; text: string; icon: string; make: Make }> = {
  'real-estate': {
    title: 'Real estate',
    text: 'Sales, stock, a building floor by floor and the plan of a home.',
    icon: 'house',
    make: (r, s) => [
      card('revenue', 'Fees', 3, 2, figure('This year', r(800, 2400) * 1000, r(800, 2000) * 1000, euros)),
      card('sold', 'Sold', 3, 2, figure('Homes', r(80, 260), r(80, 220), {})),
      card(
        'delay',
        'Time to sell',
        3,
        2,
        figure('Days', r(45, 110), r(50, 110), { unit: 'days' }, { lowerIsBetter: true }),
      ),
      card('price', 'Price', 3, 2, figure('Per square metre', r(2600, 5200), r(2600, 5000), { currency: 'EUR' })),
      card('months', 'Sales by month', 7, 3, bars('Sales', r, 6, 30)),
      card('funnel', 'From visit to deed', 5, 3, {
        type: 'funnel',
        data: [
          ['Visits', 900],
          ['Offers', 260],
          ['Agreements', 180],
          ['Deeds', 150],
        ].map(([name, v]) => ({ name: String(name), value: Math.round(Number(v) * (0.8 + r(0, 40) / 100)) })),
      }),
      card('building', 'Les Jardins, building B', 6, 4, sample('building', s)),
      card('plan', 'Flat 3C', 6, 4, sample('floorplan', s)),
      card('agents', 'Top 5 advisers', 6, 4, { ...sample('ranking', s), unit: ' sales' } as ChartSpec),
      card('types', 'Homes for sale', 6, 4, {
        type: 'treemap',
        data: ['Two rooms', 'Three rooms', 'Four rooms', 'House', 'Studio', 'Land'].map((name) => ({
          name,
          value: r(8, 60),
        })),
      }),
    ],
  },
  restaurant: {
    title: 'Restaurant',
    text: 'The room, the orders, the dishes and the hours of the day.',
    icon: 'chef-hat',
    make: (r, s) => [
      card('sales', 'Today', 3, 2, figure('Sales', r(1800, 6400), r(1800, 6000), { currency: 'EUR' })),
      card('covers', 'Covers', 3, 2, figure('Served', r(80, 240), r(80, 220), {})),
      card('ticket', 'Average bill', 3, 2, figure('By guest', r(18, 42), r(18, 40), { currency: 'EUR' })),
      card(
        'wait',
        'Waiting',
        3,
        2,
        figure('In the kitchen', r(9, 24), r(9, 24), { unit: 'min' }, { lowerIsBetter: true }),
      ),
      card('room', 'The room, now', 7, 4, sample('tables', s)),
      card('top', 'Top 5 dishes', 5, 4, {
        type: 'ranking',
        top: 5,
        data: ['Couscous', 'Grilled fish', 'Ojja', 'Pizza', 'Brik', 'Salad'].map((name) => ({
          name,
          value: r(20, 140),
          previousRank: r(1, 6),
        })),
      }),
      card('hours', 'Orders by hour', 7, 3, sample('heatmap', s)),
      card('channels', 'Where orders come from', 5, 3, {
        type: 'pie',
        data: ['Room', 'Delivery', 'Take away', 'Terrace'].map((name) => ({ name, value: r(12, 60) })),
      }),
      card('stock', 'Stock', 5, 3, {
        type: 'progress',
        unit: ' %',
        data: ['Fish', 'Vegetables', 'Bread', 'Drinks'].map((name) => ({ name, value: r(12, 100) })),
      }),
      card('week', 'Reviews by day', 7, 3, sample('calendar', s)),
    ],
  },
  sport: {
    title: 'Sport',
    text: 'A line-up, a race, a tournament and the top scorers.',
    icon: 'trophy',
    make: (_, s) => [
      card('pitch', 'Line-up', 8, 4, sample('pitch', s)),
      card('scorers', 'Top scorers', 4, 4, { ...sample('ranking', s), unit: ' goals' } as ChartSpec),
      card('cup', 'Cup', 8, 4, sample('bracket', s)),
      card('podium', 'Final', 4, 4, sample('podium', s)),
      card('race', 'Race', 7, 4, sample('circuit', s)),
      card('form', 'Form', 5, 4, sample('radar', s)),
      card('points', 'Points over the seasons', 8, 4, sample('barrace', s)),
      card('heart', 'Heart rate', 4, 4, sample('organ', 4)),
    ],
  },
  health: {
    title: 'Health',
    text: 'Vital signs, a body, and the activity of a service. A picture to explain, not a medical tool.',
    icon: 'heart-pulse',
    make: (r, s) => [
      card('heart', 'Heart', 3, 3, { type: 'organ', organ: 'heart', value: r(60, 96), rate: r(60, 96), unit: ' bpm' }),
      card('ecg', 'Trace', 6, 3, { type: 'ecg', rate: r(60, 96) }),
      card('lungs', 'Oxygen', 3, 3, { type: 'organ', organ: 'lungs', value: r(94, 99), unit: ' %' }),
      card('body', 'Check-up', 5, 5, sample('body', s)),
      card('pressure', 'Blood pressure', 7, 3, {
        type: 'xy',
        categories: months,
        legend: true,
        series: [
          { name: 'High', data: r.walk(12, 124, 10) },
          { name: 'Low', data: r.walk(12, 80, 8) },
        ],
      }),
      card(
        'temp',
        'Temperature',
        3,
        2,
        figure('Now', 36 + r(2, 18) / 10, 37, { unit: '°C', decimals: 1 }, { lowerIsBetter: true }),
      ),
      card('steps', 'Steps', 4, 2, figure('Today', r(3000, 12000), r(3000, 10000), {})),
      card('beds', 'Beds', 6, 3, {
        type: 'building',
        floors: ['Cardiology', 'Surgery', 'Maternity', 'Emergency'].map((name) => ({
          name,
          units: Array.from({ length: 8 }, (_, i) => ({
            name: String(i + 1),
            state: r.pick(['free', 'occupied', 'occupied', 'reserved']),
          })),
        })),
      }),
      card('waiting', 'Waiting time', 6, 3, sample('boxplot', s)),
    ],
  },
  business: {
    title: 'Business',
    text: 'Revenue, margin, customers and where they come from.',
    icon: 'briefcase',
    make: (r, s) => [
      card('revenue', 'Revenue', 3, 2, figure('This year', r(2, 9) * 1e6, r(2, 8) * 1e6, euros)),
      card('margin', 'Margin', 3, 2, figure('This year', r(14, 34), r(14, 32), { percent: true })),
      card('clients', 'Customers', 3, 2, figure('Active', r(1200, 9800), r(1200, 9000), { compact: true })),
      card('churn', 'Lost', 3, 2, figure('Customers', r(2, 9), r(2, 9), { percent: true }, { lowerIsBetter: true })),
      card('trend', 'Revenue and margin', 8, 3, sample('mixed', s)),
      card('goal', 'Goal', 4, 3, sample('speedometer', s)),
      card('flow', 'From first visit to order', 7, 3, sample('sankey', s)),
      card('bridge', 'What changed', 5, 3, sample('waterfall', s)),
      card('team', 'Team', 6, 4, sample('orgchart', s)),
      card('plan', 'Plan', 6, 4, sample('timeline', s)),
    ],
  },
  finance: {
    title: 'Finance',
    text: 'Prices, a portfolio and its risks, with made-up figures.',
    icon: 'candlestick',
    make: (r, s) => [
      card('price', 'Price', 8, 4, sample('candlestick', s)),
      card('book', 'Portfolio', 4, 4, sample('donut', s)),
      card('value', 'Value', 3, 2, figure('Today', r(20, 90) * 1000, r(20, 80) * 1000, euros)),
      card('gain', 'Gain', 3, 2, figure('This year', r(2, 18), r(2, 16), { percent: true, sign: true })),
      card('risk', 'Risk', 3, 2, figure('Index', r(10, 60), r(10, 60), {}, { lowerIsBetter: true })),
      card('cash', 'Cash', 3, 2, figure('Available', r(2, 20) * 1000, r(2, 20) * 1000, euros)),
      card('spread', 'Returns', 6, 3, sample('histogram', s)),
      card('links', 'What moves together', 6, 3, sample('chord', s)),
    ],
  },
  education: {
    title: 'Education',
    text: 'Classes, results and attendance.',
    icon: 'graduation-cap',
    make: (r, s) => [
      card('pupils', 'Pupils', 3, 2, figure('Enrolled', r(400, 1600), r(400, 1500), {})),
      card('success', 'Success', 3, 2, figure('Exam', r(72, 98), r(70, 96), { percent: true })),
      card(
        'absent',
        'Absences',
        3,
        2,
        figure('This month', r(2, 9), r(2, 9), { percent: true }, { lowerIsBetter: true }),
      ),
      card('ratio', 'By teacher', 3, 2, figure('Pupils', r(14, 28), r(14, 28), {}, { lowerIsBetter: true })),
      card('marks', 'Marks by class', 7, 3, sample('violin', s)),
      card('subjects', 'Subjects', 5, 3, sample('radar', s)),
      card('days', 'Attendance', 7, 3, sample('calendar', s)),
      card('best', 'Top 5', 5, 3, sample('ranking', s)),
    ],
  },
  logistics: {
    title: 'Logistics',
    text: 'Orders, flows, stock and delays.',
    icon: 'truck',
    make: (r, s) => [
      card('orders', 'Orders', 3, 2, figure('Today', r(400, 4000), r(400, 3800), {})),
      card('late', 'Late', 3, 2, figure('Parcels', r(1, 9), r(1, 9), { percent: true }, { lowerIsBetter: true })),
      card('km', 'Distance', 3, 2, figure('Today', r(4, 30) * 1000, r(4, 30) * 1000, { unit: 'km', compact: true })),
      card('cost', 'Cost', 3, 2, figure('By parcel', r(3, 9), r(3, 9), { currency: 'EUR' }, { lowerIsBetter: true })),
      card('pipe', 'From order to door', 7, 3, sample('pipeline', s)),
      card('stock', 'Stock', 5, 3, sample('liquid', s)),
      card('net', 'Network', 6, 4, sample('network', s)),
      card('process', 'Process', 6, 4, sample('flowchart', s)),
    ],
  },
};

/**
 * The icon of each card, by template: names of `@nervure/icons`. nervure does not draw them; give the
 * dashboard an `icon` option to show them.
 */
export const templateIcons: Record<string, Record<string, string>> = {
  'real-estate': {
    revenue: 'house-euro',
    sold: 'sold-sign',
    delay: 'hourglass',
    price: 'measure-tape',
    months: 'chart-bar',
    funnel: 'chart-funnel',
    building: 'apartment',
    plan: 'floor-plan',
    agents: 'trophy',
    types: 'for-sale-sign',
  },
  restaurant: {
    sales: 'cash-register',
    covers: 'cutlery',
    ticket: 'receipt',
    wait: 'stopwatch',
    room: 'table',
    top: 'chef-hat',
    hours: 'clock',
    channels: 'delivery',
    stock: 'inventory',
    week: 'star',
  },
  sport: {
    pitch: 'football',
    scorers: 'goal',
    cup: 'trophy',
    podium: 'podium',
    race: 'checkered-flag',
    form: 'chart-radar',
    points: 'scoreboard',
    heart: 'heart-pulse',
  },
  health: {
    heart: 'heart',
    ecg: 'ecg',
    lungs: 'lungs',
    body: 'stethoscope',
    pressure: 'activity',
    temp: 'thermometer',
    steps: 'sneaker',
    beds: 'hospital-bed',
    waiting: 'hourglass',
  },
  business: {
    revenue: 'growth',
    margin: 'percent',
    clients: 'users',
    churn: 'user-minus',
    trend: 'chart-combo',
    goal: 'target',
    flow: 'sankey',
    bridge: 'chart-bar',
    team: 'org-chart',
    plan: 'gantt',
  },
  finance: {
    price: 'candlestick',
    book: 'chart-donut',
    value: 'wallet',
    gain: 'stock-up',
    risk: 'shield-alert',
    cash: 'cash',
    spread: 'chart-area',
    links: 'link',
  },
  education: {
    pupils: 'student',
    success: 'graduation-cap',
    absent: 'calendar-x',
    ratio: 'chalkboard',
    marks: 'clipboard-check',
    subjects: 'book-open',
    days: 'calendar-check',
    best: 'medal',
  },
  logistics: {
    orders: 'package-box',
    late: 'clock-alert',
    km: 'route',
    cost: 'coins',
    pipe: 'truck',
    stock: 'warehouse',
    net: 'network',
    process: 'workflow',
  },
};

/** The cards of a template, for `createDashboard`, each with the name of its icon. */
export function template(name: string, seed = 4): DashboardItem[] {
  const t = templates[name];
  if (!t) throw new Error(`nervure: no template "${name}"`);
  const icons = templateIcons[name] ?? {};
  return t.make(random(seed), seed).map((item) => (icons[item.id] ? { ...item, icon: icons[item.id] } : item));
}
