import type { Row } from './context.ts';
import { htmlEl, reducedMotion } from './dom.ts';
import type { Theme, TooltipOptions } from '../types.ts';

/** Text written safely inside HTML. */
export const escape = (text: string): string => text.replace(/[&<>"']/g, (ch) => `&#${ch.charCodeAt(0)};`);

/** HTML given by the caller, without scripts, frames or event attributes. */
function trusted(html: string): Node[] {
  const body = new DOMParser().parseFromString(html, 'text/html').body;
  body.querySelectorAll('script,iframe,object,embed,link,meta,style').forEach((e) => {
    e.remove();
  });
  body.querySelectorAll('*').forEach((e) => {
    for (const a of [...e.attributes])
      if (/^on/i.test(a.name) || /^\s*javascript:/i.test(a.value)) e.removeAttribute(a.name);
  });
  return [...body.childNodes];
}

export class Tooltip {
  readonly element = htmlEl(
    'div',
    'nervure-tooltip',
    'position:absolute;left:0;top:0;z-index:20;pointer-events:none;opacity:0;transition:opacity .12s;max-width:320px;padding:8px 10px;border-radius:8px;font-size:12px;line-height:1.45;box-shadow:0 6px 20px -6px rgba(0,0,0,.28)',
  );

  constructor(host: Element) {
    this.element.setAttribute('role', 'tooltip');
    if (reducedMotion()) this.element.style.transition = 'none';
    host.appendChild(this.element);
  }

  paint(theme: Theme): void {
    Object.assign(this.element.style, {
      background: theme.surface,
      color: theme.label,
      border: `1px solid ${theme.grid}`,
      fontFamily: theme.font,
    });
  }
  hide(): void {
    this.element.style.opacity = '0';
  }

  /** Names and categories come from data: `textContent` only, never parsed as HTML (`html` is the caller's own). */
  show(
    x: number,
    y: number,
    width: number,
    height: number,
    theme: Theme,
    title: string,
    rows: Row[],
    place: TooltipOptions['position'] = 'auto',
    html?: string,
  ): void {
    const e = this.element;
    if (html !== undefined) e.replaceChildren(...trusted(html));
    else
      e.replaceChildren(
        htmlEl('div', 'nervure-tooltip-title', `font-weight:600;color:${theme.strong}`, title),
        ...rows.map((r) => {
          const line = htmlEl(
            'div',
            'nervure-tooltip-row',
            'display:flex;align-items:center;gap:6px;white-space:nowrap',
          );
          if (r.color)
            line.appendChild(
              htmlEl(
                'span',
                'nervure-tooltip-dot',
                `width:9px;height:9px;border-radius:3px;flex:none;background:${r.color}`,
              ),
            );
          line.append(r.value !== undefined && r.name ? `${r.name} : ` : r.name);
          if (r.value !== undefined) line.appendChild(htmlEl('b', '', '', r.value));
          return line;
        }),
      );
    const w = e.offsetWidth;
    const h = e.offsetHeight;
    const side = place === 'left' || place === 'right';
    const left =
      place === 'auto' || side
        ? place === 'left' || (place === 'auto' && x + 14 + w > width)
          ? x - w - 14
          : x + 14
        : x - w / 2;
    const top = side || place === 'auto' ? y - h / 2 : place === 'top' ? y - h - 14 : y + 14;
    const clamp = (v: number, most: number) => Math.max(0, Math.min(most, v));
    e.style.transform = `translate(${Math.round(clamp(left, width - w))}px,${Math.round(clamp(top, height - h))}px)`;
    e.style.opacity = '1';
  }
}
