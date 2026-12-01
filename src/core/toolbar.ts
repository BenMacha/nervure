import { htmlEl } from './dom.ts';
import type { ExportFormat, Theme, ToolbarOptions } from '../types.ts';

const LABELS: Record<ExportFormat, string> = { svg: 'SVG', png: 'PNG', csv: 'CSV', md: 'Markdown', figma: 'Figma' };

/** The export button and its menu, in plain HTML: style `.nervure-toolbar` as you wish. */
export class Toolbar {
  readonly element = htmlEl('div', 'nervure-toolbar', 'position:absolute;top:-10px;right:0;z-index:15;font-size:12px');
  private readonly button = htmlEl(
    'button',
    'nervure-toolbar-button',
    'border:0;background:none;color:inherit;font:inherit;cursor:pointer;padding:2px 8px;line-height:1.4;opacity:.7',
  );
  private readonly menu = htmlEl(
    'div',
    'nervure-toolbar-menu',
    'position:absolute;top:100%;right:0;display:none;min-width:90px;padding:4px;border-radius:8px;box-shadow:0 6px 20px -6px rgba(0,0,0,.28)',
  );
  private readonly outside = (e: Event): void => {
    if (!this.element.contains(e.target as Node)) this.toggle(false);
  };

  constructor(host: Element, o: ToolbarOptions, run: (format: ExportFormat) => void) {
    const { button, menu, element } = this;
    button.type = 'button';
    button.textContent = o.icon ?? '\u22ef';
    button.setAttribute('aria-label', o.label ?? 'Export');
    button.setAttribute('aria-haspopup', 'true');
    button.setAttribute('aria-expanded', 'false');
    for (const format of o.formats ?? (['svg', 'png', 'csv'] as const)) {
      const entry = htmlEl(
        'button',
        'nervure-toolbar-item',
        'display:block;width:100%;border:0;background:none;color:inherit;font:inherit;text-align:start;cursor:pointer;padding:4px 10px',
        o.labels?.[format] ?? LABELS[format],
      );
      entry.type = 'button';
      entry.addEventListener('click', () => {
        this.toggle(false);
        run(format);
      });
      menu.appendChild(entry);
    }
    button.addEventListener('click', () => {
      this.toggle(menu.style.display === 'none');
    });
    element.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        this.toggle(false);
        button.focus();
      }
    });
    document.addEventListener('pointerdown', this.outside);
    element.append(button, menu);
    if (!menu.childNodes.length) button.style.display = 'none';
    host.appendChild(element);
  }

  /** A button before the export one. */
  add(label: string, action: (button: HTMLButtonElement) => void): HTMLButtonElement {
    const b = htmlEl('button', 'nervure-toolbar-button', this.button.style.cssText, label);
    b.type = 'button';
    b.addEventListener('click', () => {
      action(b);
    });
    this.element.insertBefore(b, this.button);
    return b;
  }

  paint(theme: Theme): void {
    this.element.style.color = theme.label;
    this.element.style.fontFamily = theme.font;
    Object.assign(this.menu.style, { background: theme.surface, border: `1px solid ${theme.grid}` });
  }
  remove(): void {
    document.removeEventListener('pointerdown', this.outside);
    this.element.remove();
  }
  private toggle(open: boolean): void {
    this.menu.style.display = open ? 'block' : 'none';
    this.button.setAttribute('aria-expanded', String(open));
  }
}
