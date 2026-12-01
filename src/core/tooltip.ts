import type { Row } from './context.ts';
import { htmlEl, reducedMotion } from './dom.ts';
import type { Theme } from '../types.ts';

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

  /** Names and categories come from data: `textContent` only, never parsed as HTML. */
  show(x: number, y: number, width: number, height: number, theme: Theme, title: string, rows: Row[]): void {
    const e = this.element;
    e.replaceChildren(
      htmlEl('div', 'nervure-tooltip-title', `font-weight:600;color:${theme.strong}`, title),
      ...rows.map((r) => {
        const line = htmlEl('div', 'nervure-tooltip-row', 'display:flex;align-items:center;gap:6px;white-space:nowrap');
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
    const left = Math.max(0, x + 14 + w > width ? x - w - 14 : x + 14);
    const top = Math.max(0, Math.min(height - h, y - h / 2));
    e.style.transform = `translate(${Math.round(left)}px,${Math.round(top)}px)`;
    e.style.opacity = '1';
  }
}
