import { inkOn, text, type Ctx } from '../../core/context.ts';
import { nextId, svgEl } from '../../core/dom.ts';

const initials = (name: string): string =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('');

/** A picture in a circle, or the initials when there is none. */
export function avatar(
  c: Ctx,
  parent: Element,
  x: number,
  y: number,
  r: number,
  o: { name: string; image?: string; color: string; text?: string },
): SVGGElement {
  const g = svgEl('g', { transform: `translate(${x} ${y})`, 'data-series': o.name }, parent);
  svgEl('circle', { r, fill: o.color, stroke: c.theme.halo, 'stroke-width': Math.max(1, r * 0.12) }, g);
  if (o.image) {
    const id = nextId();
    svgEl('circle', { r: Math.max(0.5, r * 0.94) }, svgEl('clipPath', { id }, g));
    svgEl(
      'image',
      {
        href: o.image,
        x: -r,
        y: -r,
        width: 2 * r,
        height: 2 * r,
        preserveAspectRatio: 'xMidYMid slice',
        'clip-path': `url(#${id})`,
      },
      g,
    );
  } else if (r > 5)
    text(c, 0, r * 0.34, o.text ?? initials(o.name), g, {
      anchor: 'middle',
      size: r * 0.92,
      weight: 700,
      fill: inkOn(o.color),
    });
  return g;
}
