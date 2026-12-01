import type { Ctx } from '../core/context.ts';
import { svgEl } from '../core/dom.ts';

/** Drag to look closer, double click (or Escape) to see everything again. */
export function dragToZoom(
  c: Ctx,
  zone: SVGElement,
  box: { L: number; R: number; T: number; B: number },
  index: (x: number) => number,
  offset: number,
): void {
  let from: number | null = null;
  const at = (e: PointerEvent) => Math.max(box.L, Math.min(box.R, e.clientX - c.root.getBoundingClientRect().left));
  const brush = svgEl(
    'rect',
    {
      y: box.T,
      height: box.B - box.T,
      fill: c.theme.strong,
      'fill-opacity': 0.1,
      visibility: 'hidden',
      'pointer-events': 'none',
      'data-part': 'guide',
    },
    c.svg,
  );
  const all = () => {
    if (c.view.range) {
      c.view.range = null;
      c.hide();
      c.redraw();
    }
  };
  zone.style.cursor = 'crosshair';
  zone.style.touchAction = 'pan-y';
  zone.setAttribute('tabindex', '0');
  zone.addEventListener('pointerdown', (e) => {
    from = at(e);
    zone.setPointerCapture(e.pointerId);
  });
  zone.addEventListener('pointermove', (e) => {
    if (from === null) return;
    const to = at(e);
    brush.setAttribute('x', String(Math.min(from, to)));
    brush.setAttribute('width', String(Math.abs(to - from)));
    brush.setAttribute('visibility', 'visible');
  });
  zone.addEventListener('pointercancel', () => {
    from = null;
    brush.setAttribute('visibility', 'hidden');
  });
  zone.addEventListener('pointerup', (e) => {
    if (from === null) return;
    const ends = [index(from), index(at(e))].sort((a, b) => a - b);
    const far = Math.abs(at(e) - from) > 8;
    from = null;
    brush.setAttribute('visibility', 'hidden');
    if (!far || ends[0] === ends[1]) return;
    c.view.range = [ends[0] + offset, ends[1] + offset];
    c.hide();
    c.redraw();
  });
  zone.addEventListener('dblclick', all);
  zone.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') all();
  });
}
