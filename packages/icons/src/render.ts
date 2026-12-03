import { colorsOf } from './palette.ts';
import { entering } from './styles.ts';
import type { Direction, IconDef, IconOptions, Trigger } from './types.ts';

/** A node of the icon, written out as a string, DOM, React or Vue. */
export interface IconNode {
  readonly tag: string;
  readonly attrs: Readonly<Record<string, string>>;
  readonly children: readonly (IconNode | string)[];
}

/** The nervure sap green: the accent when none is given. */
export const ACCENT = '#2a9d8f';
const accentVar = `var(--nv-icon-accent,${ACCENT})`;
const fillVar = `var(--nv-icon-fill,color-mix(in srgb,${accentVar} 28%,transparent))`;

const DIRS: Readonly<Record<Direction, readonly [number, number]>> = {
  u: [0, -1],
  d: [0, 1],
  l: [-1, 0],
  r: [1, 0],
  ur: [0.7, -0.7],
  ul: [-0.7, -0.7],
  dr: [0.7, 0.7],
  dl: [-0.7, 0.7],
};

const FLAGS = '*!#%~^1234';

/** A colour given by the user goes in a style attribute: it may not close it. */
const safe = (value: string): string => value.replace(/[;{}<>"\\]/g, '');

const shape = (spec: string): { flags: string; tag: string; attrs: Record<string, string> } => {
  let i = 0;
  while (i < spec.length && FLAGS.includes(spec.charAt(i))) i++;
  const flags = spec.slice(0, i);
  const body = spec.slice(i);
  const kind = body.charAt(0);
  const n = body
    .slice(1)
    .trim()
    .split(/[\s,]+/);
  if (kind === 'o') return { flags, tag: 'circle', attrs: { cx: n[0], cy: n[1], r: n[2] } };
  if (kind === 'e') return { flags, tag: 'ellipse', attrs: { cx: n[0], cy: n[1], rx: n[2], ry: n[3] } };
  if (kind === 'r') {
    const attrs: Record<string, string> = { x: n[0], y: n[1], width: n[2], height: n[3] };
    if (n[4]) attrs.rx = n[4];
    return { flags, tag: 'rect', attrs };
  }
  return { flags, tag: 'path', attrs: { d: body } };
};

/** Same as `fixed`, for the static files: plain colours, no custom properties. */
export interface TreeMode {
  readonly fixed?: boolean;
}

/** Builds the tree of an icon. `animate` is the trigger already settled (reduced motion included). */
export function iconTree(def: IconDef, options: IconOptions = {}, mode: TreeMode = {}): IconNode {
  const duo = options.variant === 'duo';
  const colour = options.variant === 'color';
  const tints = colour ? colorsOf(def) : [];
  /** Tint n (1 to 4) of the colour colouring: a custom property with the icon's own as fallback. */
  const tint = (n: number): string => (mode.fixed ? tints[n - 1] : `var(--nv-icon-c${n},${tints[n - 1]})`);
  const animate: Trigger = options.animate ?? 'none';
  const live = animate !== 'none';
  const enter = entering(def.motion);
  const accent = mode.fixed ? ACCENT : accentVar;
  const items: (IconNode | string)[] = [];
  let group: IconNode[] | null = null;
  let drawn = 0;
  let solo = 0;
  const moving: IconNode[] = [];
  const origin = def.origin
    ? def.origin
        .split(/\s+/)
        .map((v) => `${v}px`)
        .join(' ')
    : '';
  const dir = def.dir ? DIRS[def.dir] : null;
  const groupStyle = (n: number): string => {
    const parts: string[] = [];
    if (origin) parts.push(`transform-origin:${origin}`);
    if (dir) parts.push(`--dx:${dir[0]};--dy:${dir[1]}`);
    if (n) parts.push(`--n:${n}`);
    return parts.join(';');
  };
  const groupNode = (children: IconNode[], n: number): IconNode => {
    const attrs: Record<string, string> = { class: `nvi-m nvi-${def.motion}` };
    const style = groupStyle(n);
    if (style) attrs.style = style;
    return { tag: 'g', attrs, children };
  };

  for (const spec of def.shapes) {
    const { flags, tag, attrs } = shape(spec);
    const inGroup = flags.includes('~') || flags.includes('^');
    const solid = flags.includes('#');
    const accented = duo && flags.includes('!');
    const style: string[] = [];
    const slot = /[1-4]/.exec(flags)?.[0];
    const put = (key: 'fill' | 'stroke', value: string): void => {
      if (mode.fixed) attrs[key] = value;
      else style.push(`${key}:${value}`);
    };
    if (colour) {
      const marked = flags.includes('!') ? 2 : 1;
      if (solid) {
        attrs.stroke = 'none';
        put('fill', tint(slot ? Number(slot) : marked));
      } else if (flags.includes('*')) {
        put('fill', tint(slot ? Number(slot) : 3));
        put('stroke', tint(marked));
      } else put('stroke', tint(slot ? Number(slot) : marked));
    } else if (solid) {
      attrs.stroke = 'none';
      if (accented) {
        if (mode.fixed) attrs.fill = ACCENT;
        else style.push(`fill:${accent}`);
      } else attrs.fill = 'currentColor';
    } else {
      if (duo && flags.includes('*')) {
        if (mode.fixed) {
          attrs.fill = ACCENT;
          attrs['fill-opacity'] = '0.28';
        } else style.push(`fill:${fillVar}`);
      }
      if (accented) {
        if (mode.fixed) attrs.stroke = ACCENT;
        else style.push(`stroke:${accent}`);
      }
    }
    if (flags.includes('%')) attrs.opacity = '0.3';
    if (live) {
      const comesIn = inGroup && enter;
      if (!solid && (!comesIn || def.motion === 'write')) attrs.pathLength = '1';
      if (!comesIn) {
        attrs.class = solid ? 'nvi-p' : 'nvi-d';
        const i = Math.min(drawn++, 8);
        if (i) style.push(`--i:${i}`);
      }
    }
    if (style.length) attrs.style = style.join(';');
    const node: IconNode = { tag, attrs, children: [] };
    if (!live || !inGroup) {
      items.push(node);
      continue;
    }
    if (flags.includes('^')) {
      items.push(groupNode([node], ++solo));
      continue;
    }
    if (!group) {
      group = moving;
      items.push(groupNode(moving, 0));
    }
    group.push(node);
  }

  const svgClass = ['nvi', `nvi-${def.name}`];
  if (live && def.motion === 'draw') svgClass.push('nvi-x');
  if (options.class) svgClass.push(safe(options.class));
  const size = options.size ?? 24;
  const attrs: Record<string, string> = {
    xmlns: 'http://www.w3.org/2000/svg',
    width: String(size),
    height: String(size),
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    'stroke-width': String(options.strokeWidth ?? 2),
    'stroke-linecap': 'round',
    'stroke-linejoin': 'round',
    class: svgClass.join(' '),
  };
  if (live) {
    attrs['data-animate'] = animate;
    attrs.overflow = 'visible';
  }
  if (duo || colour) attrs['data-variant'] = options.variant as string;
  const style: string[] = [];
  if (options.color) style.push(`color:${safe(options.color)}`);
  if (options.accent) style.push(`--nv-icon-accent:${safe(options.accent)}`);
  if (options.fill) style.push(`--nv-icon-fill:${safe(options.fill)}`);
  options.colors?.forEach((c, i) => {
    if (c && i < 4) style.push(`--nv-icon-c${i + 1}:${safe(c)}`);
  });
  if (live && (animate === 'load' || animate === 'loop'))
    style.push(`--nvi-w:${enter ? 250 : Math.min(drawn, 8) * 60 + 450}ms`);
  if (style.length) attrs.style = style.join(';');
  const children: (IconNode | string)[] = [];
  if (options.title) {
    attrs.role = 'img';
    attrs['aria-label'] = options.title;
    children.push({ tag: 'title', attrs: {}, children: [options.title] });
  } else attrs['aria-hidden'] = 'true';
  if (!live) attrs.focusable = 'false';
  return { tag: 'svg', attrs, children: [...children, ...items] };
}

const escape = (value: string): string =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Writes a tree as markup. */
export function toMarkup(node: IconNode | string): string {
  if (typeof node === 'string') return escape(node);
  const attrs = Object.entries(node.attrs)
    .map(([k, v]) => ` ${k}="${escape(v)}"`)
    .join('');
  return `<${node.tag}${attrs}>${node.children.map(toMarkup).join('')}</${node.tag}>`;
}

const SVG_NS = 'http://www.w3.org/2000/svg';

/** Builds a tree as DOM nodes. */
export function toDom(node: IconNode, doc: Document): SVGElement {
  const el = doc.createElementNS(SVG_NS, node.tag);
  for (const [k, v] of Object.entries(node.attrs)) if (k !== 'xmlns') el.setAttribute(k, v);
  for (const child of node.children)
    el.append(typeof child === 'string' ? doc.createTextNode(child) : toDom(child, doc));
  return el;
}
