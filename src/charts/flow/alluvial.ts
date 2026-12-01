import { text, SIZE, type Ctx } from '../../core/context.ts';
import { fit, svgEl, textWidth } from '../../core/dom.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import type { AlluvialSpec } from '../../specs/flow.ts';
import { appear, grow, percent, row, series, tips } from '../shared.ts';

const WIDTH = 12;

function draw(c: Ctx, s: AlluvialSpec): void {
  const n = Math.max(s.stages.length, ...s.flows.map((f) => f.path.length));
  const flows = s.flows.filter((f) => f.value > 0 && f.path.length >= n);
  const all = flows.reduce((t, f) => t + f.value, 0);
  if (n < 1 || !all) return;
  const F = c.theme.font;
  // Categories of each stage, in the order they first appear.
  const cats = Array.from({ length: n }, (_, k) => [...new Set(flows.map((f) => f.path[k]))]);
  const head = s.stages.length ? 20 : 0;
  const gap = Math.min(10, (c.h - head) / 12 / Math.max(1, ...cats.map((x) => x.length)));
  const unit = (k: number) => (c.h - head - 2 - gap * (cats[k].length - 1)) / all;
  const lastRoom = Math.min(c.w * 0.22, 8 + Math.max(0, ...cats[n - 1].map((x) => textWidth(x, SIZE, F))));
  const step = (c.w - lastRoom - WIDTH) / Math.max(1, n - 1);
  const x = (k: number) => k * step;
  const names = [...new Set(cats.flat())];
  const colorOf = new Map(names.map((name, i) => [name, c.color(name, s.colors?.[name], i)]));
  // Inside a block, flows are sorted by where they come from, then where they go: few ribbons cross.
  const top = flows.map(() => new Array<number>(n).fill(0));
  const blocks: { k: number; name: string; y: number; h: number; value: number }[] = [];
  for (let k = 0; k < n; k++) {
    let y = head;
    const u = Math.max(0, unit(k));
    const index = (j: number, f: { path: string[] }) => (j >= 0 && j < n ? cats[j].indexOf(f.path[j]) : 0);
    cats[k].forEach((name) => {
      const mine = flows
        .map((f, i) => ({ f, i }))
        .filter(({ f }) => f.path[k] === name)
        .sort((a, b) => index(k - 1, a.f) - index(k - 1, b.f) || index(k + 1, a.f) - index(k + 1, b.f));
      const value = mine.reduce((t, { f }) => t + f.value, 0);
      blocks.push({ k, name, y, h: value * u, value });
      let at = y;
      for (const { f, i } of mine) {
        top[i][k] = at;
        at += f.value * u;
      }
      y += value * u + gap;
    });
  }
  if (head)
    s.stages.slice(0, n).forEach((name, k) => {
      const t = text(c, x(k) + (k === n - 1 && n > 1 ? WIDTH : 0), 13, fit(name, step - 8, SIZE, F), c.svg, {
        anchor: k === n - 1 && n > 1 ? 'end' : 'start',
        weight: 600,
        fill: c.theme.strong,
      });
      t.setAttribute('data-part', 'stage');
    });
  const g = series(c);
  flows.forEach((f, i) => {
    const h = f.value * Math.max(0, unit(0));
    const hk = (k: number) => f.value * Math.max(0, unit(k));
    let d = `M${x(0) + WIDTH} ${top[i][0]}`;
    for (let k = 1; k < n; k++) {
      const x0 = x(k - 1) + WIDTH;
      const x1 = x(k);
      const m = (x0 + x1) / 2;
      d += `C${m} ${top[i][k - 1]} ${m} ${top[i][k]} ${x1} ${top[i][k]}H${x1 + WIDTH}`;
    }
    d += `V${top[i][n - 1] + hk(n - 1)}`;
    for (let k = n - 1; k > 0; k--) {
      const x0 = x(k - 1) + WIDTH;
      const x1 = x(k);
      const m = (x0 + x1) / 2;
      d += `H${x1}C${m} ${top[i][k] + hk(k)} ${m} ${top[i][k - 1] + hk(k - 1)} ${x0} ${top[i][k - 1] + hk(k - 1)}`;
    }
    d += `V${top[i][0] + h}Z`;
    const color = colorOf.get(f.path[0]) ?? c.theme.muted;
    const e = svgEl('path', { d, fill: color, 'fill-opacity': 0.38, 'data-series': f.path[0] }, g);
    grow(c, e, 0, 0, 'X', 200 + i * 15, 900);
    tips(c, e, f.path.slice(0, n).join(' → '), [
      { color, name: '', value: `${c.fmt(f.value)} (${percent(c, f.value, all)})` },
    ]);
  });
  blocks.forEach((b) => {
    const e = svgEl(
      'rect',
      {
        x: x(b.k),
        y: b.y,
        width: WIDTH,
        height: Math.max(0.5, b.h),
        rx: 2,
        fill: colorOf.get(b.name),
        'data-stage': b.k,
        'data-category': b.name,
      },
      g,
    );
    appear(c, e, b.k * 150);
    tips(c, e, `${s.stages[b.k] ?? ''} · ${b.name}`, [row(c, undefined, percent(c, b.value, all), b.value)]);
    if (b.h < 11) return;
    const last = b.k === n - 1 && n > 1;
    const room = last ? lastRoom - 6 : Math.min(step - WIDTH - 10, c.w * 0.4);
    const t = text(
      c,
      last ? x(b.k) - 5 : x(b.k) + WIDTH + 5,
      b.y + b.h / 2 + 4,
      fit(b.name, room, SIZE, c.theme.font),
      g,
      {
        anchor: last ? 'end' : 'start',
        fill: c.theme.strong,
      },
    );
    t.setAttribute('paint-order', 'stroke');
    t.setAttribute('stroke', c.theme.surface);
    t.setAttribute('stroke-width', '3');
    t.setAttribute('pointer-events', 'none');
    appear(c, t, 400 + b.k * 150);
  });
}

export const alluvial: ChartDefinition<AlluvialSpec> = {
  draw,
  describe: (s) => s.flows.map((f) => `${f.path.join(' to ')} ${f.value}`).join(', '),
  table: (s) => {
    const n = Math.max(s.stages.length, ...s.flows.map((f) => f.path.length));
    return [
      [...Array.from({ length: n }, (_, k) => s.stages[k] ?? `Stage ${k + 1}`), 'Value'],
      ...s.flows.map((f) => [...Array.from({ length: n }, (_, k) => f.path[k] ?? ''), f.value]),
    ];
  },
};
