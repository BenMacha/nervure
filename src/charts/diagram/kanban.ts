import { inkOn, text, type Ctx } from '../../core/context.ts';
import { fit, svgEl } from '../../core/dom.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import type { KanbanSpec } from '../../specs/diagram.ts';
import { series, tips } from '../shared.ts';

const OVER = '#c8384f';

/** Columns of cards; a column holding more cards than its `limit` shows its count in red. */
function draw(c: Ctx, s: KanbanSpec): void {
  const n = s.columns.length;
  if (!n) return;
  const F = c.theme.font;
  const gap = 10;
  const w = (c.w - gap * (n - 1)) / n;
  const head = 34;
  const most = Math.max(1, ...s.columns.map((k) => k.cards.length));
  const cardH = Math.max(24, Math.min(58, (c.h - head - 8 - 6 * most) / most));
  const g = series(c);
  // one colour per tag and per person, the same on every card
  const cards = s.columns.flatMap((x) => x.cards);
  const tagList = [...new Set(cards.map((x) => x.tag).filter((x) => x !== undefined))];
  const people = [...new Set(cards.map((x) => x.owner).filter((x) => x !== undefined))];
  s.columns.forEach((col, i) => {
    const x = i * (w + gap);
    const color = c.color(col.name, col.color, i);
    const over = col.limit !== undefined && col.cards.length > col.limit;
    const e = svgEl('g', { 'data-series': col.name, 'data-over': String(over) }, g);
    svgEl('rect', { x, y: 0, width: w, height: c.h, rx: 10, fill: c.theme.grid, 'fill-opacity': 0.45 }, e);
    svgEl('rect', { x, y: 0, width: w, height: 4, rx: 2, fill: color }, e);
    const count = col.limit !== undefined ? `${col.cards.length} / ${col.limit}` : String(col.cards.length);
    text(c, x + 10, 24, fit(col.name, w - 60, 13, F), e, { size: 13, weight: 700, fill: c.theme.strong });
    text(c, x + w - 10, 24, count, e, { anchor: 'end', size: 12, weight: 600, fill: over ? OVER : c.theme.muted });
    col.cards.forEach((card, j) => {
      const y = head + j * (cardH + 6);
      if (y + cardH > c.h) return;
      const tag = card.color ?? (card.tag ? c.color(card.tag, undefined, tagList.indexOf(card.tag)) : color);
      const box = svgEl('g', { 'data-card': card.title }, e);
      svgEl(
        'rect',
        { x: x + 6, y, width: Math.max(0, w - 12), height: cardH, rx: 7, fill: c.theme.surface, stroke: c.theme.grid },
        box,
      );
      svgEl('rect', { x: x + 6, y: y + 6, width: 3, height: cardH - 12, rx: 1.5, fill: tag }, box);
      const two = cardH >= 40 && Boolean(card.tag ?? card.owner);
      text(c, x + 16, y + (two ? 18 : cardH / 2 + 4), fit(card.title, w - 30, 12, F), box, {
        size: 12,
        weight: 600,
        fill: c.theme.strong,
      });
      if (two) {
        const bits = [card.tag, card.owner].filter(Boolean).join(' · ');
        text(c, x + 16, y + 34, fit(bits, w - 30, 11, F), box, { size: 11, fill: c.theme.muted });
      }
      if (card.owner && cardH >= 30 && w > 120) {
        const r = Math.min(10, cardH / 4);
        const initials = card.owner
          .split(/\s+/)
          .map((p) => p[0] ?? '')
          .join('')
          .slice(0, 2)
          .toUpperCase();
        const face = c.color(card.owner, undefined, tagList.length + people.indexOf(card.owner));
        svgEl('circle', { cx: x + w - 14 - r, cy: y + cardH / 2, r, fill: face }, box);
        text(c, x + w - 14 - r, y + cardH / 2 + 3.5, initials, box, {
          anchor: 'middle',
          size: 9,
          weight: 700,
          fill: inkOn(face),
        });
      }
      tips(
        c,
        box,
        card.title,
        card.tag || card.owner ? [{ color: tag, name: card.owner ?? '', value: card.tag ?? '' }] : [],
      );
      if (c.anim)
        c.animate(
          box,
          [
            { opacity: 0, transform: 'translateY(-10px)' },
            { opacity: 1, transform: 'none' },
          ],
          350,
          i * 120 + j * 60,
        );
    });
  });
}

export const kanban: ChartDefinition<KanbanSpec> = {
  draw,
  describe: (s) => s.columns.map((k) => `${k.name} (${k.cards.length})`).join(', '),
  table: (s) => [
    ['Column', 'Card', 'Tag', 'Owner'],
    ...s.columns.flatMap((k) => k.cards.map((x) => [k.name, x.title, x.tag ?? '', x.owner ?? ''])),
  ],
};
