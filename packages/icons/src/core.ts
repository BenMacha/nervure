import { iconTree, toDom, toMarkup } from './render.ts';
import { iconCss } from './styles.ts';
import type { IconDef, IconOptions } from './types.ts';

export { iconCss, timing } from './styles.ts';
export { PALETTES, colorsOf } from './palette.ts';
export { iconTree, toMarkup, ACCENT } from './render.ts';
export type { IconNode } from './render.ts';
export type * from './types.ts';

const STYLE_ID = 'nv-icons-style';
const ready = new WeakSet<Document | ShadowRoot>();

/** True when the reader asked for less motion. */
export const reducedMotion = (): boolean =>
  typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Plays the animation of an icon again (the `click` trigger does it on each click). */
export function play(svg: Element): void {
  if (reducedMotion()) return;
  svg.classList.remove('nvi-on');
  void svg.getBoundingClientRect();
  svg.classList.add('nvi-on');
}

const onClick = (event: Event): void => {
  const target = event.target;
  if (!(target instanceof Element)) return;
  const own = target.closest('.nvi[data-animate=click]');
  if (own) {
    play(own);
    return;
  }
  const trigger = target.closest('.nv-icon-trigger');
  if (trigger) for (const svg of trigger.querySelectorAll('.nvi[data-animate=click]')) play(svg);
};

/**
 * Adds the animation stylesheet to a document or a shadow root, once, and listens to clicks
 * for the `click` trigger. `icon()`, the web component, React and Vue call it for you.
 */
export function injectStyles(root: Document | ShadowRoot | undefined = globalThis.document): void {
  if (!root || ready.has(root)) return;
  // A document is told by its node type, not `instanceof Document`: under jsdom or from another window (iframe),
  // the document does not come from this realm's `Document`, and a shadow root would then have no `ownerDocument`.
  const isDoc = (root as Node).nodeType === 9;
  const doc = isDoc ? (root as Document) : root.ownerDocument;
  if (!doc) return;
  ready.add(root);
  if (!root.querySelector(`#${STYLE_ID}`)) {
    const style = doc.createElement('style');
    style.id = STYLE_ID;
    style.textContent = iconCss;
    (isDoc ? ((root as Document).head ?? (root as Document).documentElement) : root).append(style);
  }
  root.addEventListener('click', onClick);
}

/** The icon as markup, for the server and for strings. Add `iconCss` once to the page for animations. */
export function iconSvg(def: IconDef, options: IconOptions = {}): string {
  const svg = toMarkup(iconTree(def, options));
  if (!options.css || (options.animate ?? 'none') === 'none') return svg;
  const at = svg.indexOf('>') + 1;
  return `${svg.slice(0, at)}<style>${iconCss}</style>${svg.slice(at)}`;
}

/** The icon as an `<svg>` element. Readers who ask for less motion get it still. */
export function icon(def: IconDef, options: IconOptions = {}, doc: Document = globalThis.document): SVGSVGElement {
  const animate = reducedMotion() ? 'none' : (options.animate ?? 'none');
  if (animate !== 'none') injectStyles(doc);
  return toDom(iconTree(def, { ...options, animate }), doc) as SVGSVGElement;
}
