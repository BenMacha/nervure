import { createElement, useEffect, type CSSProperties, type ReactElement, type SVGProps } from 'react';
import { iconTree, injectStyles, type IconNode } from './core.ts';
import { resolveIcon } from './index.ts';
import type { IconName } from './icons/index.ts';
import type { IconDef, IconOptions } from './types.ts';

export type { IconName } from './icons/index.ts';
export type { IconDef, IconOptions, IconTiming, Trigger, Variant } from './types.ts';

export interface IconProps
  extends Omit<IconOptions, 'class' | 'css'>, Omit<SVGProps<SVGSVGElement>, keyof IconOptions | 'name' | 'ref'> {
  name: IconName | IconDef;
  className?: string;
}

const RENAME: Readonly<Record<string, string>> = {
  class: 'className',
  'stroke-width': 'strokeWidth',
  'stroke-linecap': 'strokeLinecap',
  'stroke-linejoin': 'strokeLinejoin',
  'fill-opacity': 'fillOpacity',
};

const styleObject = (style: string): CSSProperties => {
  const out: Record<string, string> = {};
  for (const part of style.split(';')) {
    const at = part.indexOf(':');
    if (at < 0) continue;
    const key = part.slice(0, at).trim();
    out[key.startsWith('--') ? key : key.replace(/-(\w)/g, (_, c: string) => c.toUpperCase())] = part
      .slice(at + 1)
      .trim();
  }
  return out;
};

const toReact = (node: IconNode, extra: object = {}): ReactElement => {
  const props: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(node.attrs)) {
    if (k === 'xmlns') continue;
    props[RENAME[k] ?? k] = k === 'style' ? styleObject(v) : v;
  }
  Object.assign(props, extra);
  const children = node.children.map((c) => (typeof c === 'string' ? c : toReact(c)));
  return createElement(node.tag, props, ...children);
};

/** `<Icon name="bell" animate="hover" />`. */
export function Icon(props: IconProps): ReactElement {
  const { name, size, color, accent, fill, colors, variant, animate, strokeWidth, title, className, ...rest } = props;
  useEffect(() => {
    if (animate && animate !== 'none') injectStyles(document);
  }, [animate]);
  const tree = iconTree(resolveIcon(name), {
    size,
    color,
    accent,
    fill,
    colors,
    variant,
    animate,
    strokeWidth,
    title,
    class: className,
  });
  return toReact(tree, rest);
}
