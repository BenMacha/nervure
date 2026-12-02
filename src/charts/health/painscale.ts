import { isNum, text, type Ctx } from '../../core/context.ts';
import { svgEl } from '../../core/dom.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import type { PainScaleSpec } from '../../specs/health.ts';
import { appear, centred, counted, series, tips } from '../shared.ts';
import { across, clamp, face, SCALE } from './kit.ts';

const WORDS = ['No pain', 'Mild', 'Moderate', 'Severe', 'Very severe', 'Worst possible'];
/** Face of a score from 0 to 10: 0 to 5; only 0 has no pain, and a half step goes to the milder face. */
export const faceOf = (v: number): number => (v <= 0 ? 0 : Math.max(1, Math.ceil(clamp(v, 0, 10) / 2 - 0.5)));

function draw(c: Ctx, s: PainScaleSpec): void {
  if (!isNum(s.value)) return;
  const v = clamp(s.value, 0, 10);
  const word = (k: number) => s.labels?.[k] ?? WORDS[k];
  const k = faceOf(v);
  const g = series(c);
  const cw = (c.w - 16) / 6;
  const size = Math.round(Math.max(16, Math.min(34, c.h * 0.13)));
  const words = cw >= 46 && c.h >= 200;
  const r = Math.max(6, Math.min(cw * 0.36, c.h * 0.13));
  const block = size + 28 + r * 2 + (words ? 60 : 26) + 10;
  let y = Math.max(4, (c.h - block) / 2) + size;
  const figure = text(c, c.w / 2, y, '', g, { anchor: 'middle', size, weight: 700, fill: c.theme.strong });
  counted(c, figure, v, ' / 10');
  appear(c, text(c, c.w / 2, y + 18, word(k), g, { anchor: 'middle', size: 13, weight: 700, fill: SCALE[k] }), 500);
  y += 28 + r;
  for (let i = 0; i < 6; i++) {
    const x = 8 + (i + 0.5) * cw;
    const on = i === k;
    const e = face(svgEl('g', { opacity: on ? undefined : 0.55 }, g), x, y, on ? r : r * 0.82, i / 5, SCALE[i]);
    e.setAttribute('data-series', word(i));
    if (on && c.anim) {
      e.style.transformOrigin = `${x}px ${y}px`;
      c.animate(
        e,
        [{ transform: 'scale(0.6)' }, { transform: 'scale(1.15)', offset: 0.7 }, { transform: 'none' }],
        600,
        700,
      );
    }
    tips(c, e, `${i * 2}`, [{ color: SCALE[i], name: word(i) }]);
    text(c, x, y + r + 16, String(i * 2), g, {
      anchor: 'middle',
      size: 12,
      weight: on ? 700 : 400,
      fill: on ? c.theme.strong : c.theme.muted,
    });
    if (words) centred(c, g, word(i), x, y + r + 34, cw - 4, { size: 10, lines: 2, fill: c.theme.muted });
  }
  // The line from 0 to 10 and its pointers.
  const by = y + r + (words ? 60 : 26);
  const L = 8 + cw * 0.5;
  const R = c.w - 8 - cw * 0.5;
  const x = (u: number) => L + (u / 10) * (R - L);
  svgEl('rect', { x: L, y: by, width: R - L, height: 6, rx: 3, fill: across(c, SCALE) }, g);
  const pointer = (u: number, solid: boolean) => {
    const p = svgEl(
      'circle',
      {
        cx: x(u),
        cy: by + 3,
        r: 6,
        fill: solid ? c.theme.strong : c.theme.surface,
        stroke: c.theme.strong,
        'stroke-width': 2,
      },
      g,
    );
    if (solid && c.anim)
      c.animate(
        p,
        [{ transform: `translateX(${L - x(u)}px)` }, { transform: 'none' }],
        900,
        100,
        'cubic-bezier(.65,0,.35,1)',
      );
  };
  if (isNum(s.previous)) pointer(clamp(s.previous, 0, 10), false);
  pointer(v, true);
}

export const painscale: ChartDefinition<PainScaleSpec> = {
  draw,
  describe: (s) => (isNum(s.value) ? `Pain ${s.value} out of 10: ${WORDS[faceOf(s.value)]}` : 'No score'),
  table: (s) => [
    ['Score', 'Words', 'Previous'],
    [
      isNum(s.value) ? s.value : null,
      isNum(s.value) ? WORDS[faceOf(s.value)] : '',
      isNum(s.previous) ? s.previous : null,
    ],
  ],
};
