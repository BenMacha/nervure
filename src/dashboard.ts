import { createChart } from './index.ts';
import { htmlEl, nextId } from './core/dom.ts';
import { resolveTheme } from './core/theme.ts';
import type { ChartHandle, ChartSpec, RenderOptions } from './types.ts';

export interface DashboardItem {
  id: string;
  spec: ChartSpec;
  title?: string;
  subtitle?: string;
  /**
   * An icon before the title: an element of your own, or a name given to the `icon` option of the
   * dashboard (for instance the name of a `@nervure/icons` icon).
   */
  icon?: string | Element;
  /** Columns and rows taken by the card. */
  width?: number;
  height?: number;
  options?: RenderOptions;
}
export interface DashboardOptions extends Omit<RenderOptions, 'sync'> {
  items: DashboardItem[];
  columns?: number;
  /** Height of a row and space between cards, in pixels. */
  rowHeight?: number;
  gap?: number;
  /** Under this width, each card takes the whole line. */
  stackUnder?: number;
  /** A series hidden in one chart is hidden in all of them. */
  link?: boolean;
  /** Linked cursors: every chart shows the category under the pointer; a name joins charts outside too. */
  sync?: boolean | string;
  /** Cards can be moved, with the mouse or the arrow keys on their title. */
  editable?: boolean;
  onMove?: (ids: string[]) => void;
  /**
   * Turns the `icon` name of a card into an element, called again by `play()`. nervure draws no icon
   * itself: `(name) => icon(name, { animate: 'load' })` with `@nervure/icons`, or your own set.
   */
  icon?: (name: string, item: DashboardItem) => Element | null | undefined;
}
export interface Dashboard {
  readonly element: HTMLElement;
  chart(id: string): ChartHandle | undefined;
  add(item: DashboardItem): void;
  update(id: string, spec: ChartSpec): void;
  remove(id: string): void;
  /** Puts a card at a place, 0 for the first. */
  move(id: string, index: number): void;
  order(): string[];
  /** Plays every entrance animation again, and draws the icons again. */
  play(): void;
  destroy(): void;
}

interface Card {
  item: DashboardItem;
  element: HTMLElement;
  chart: ChartHandle;
}

/** Several charts on a grid. Style `.nervure-dashboard`, `.nervure-card` and `.nervure-card-title` as you wish. */
export function createDashboard(host: HTMLElement, o: DashboardOptions): Dashboard {
  const columns = o.columns ?? 12;
  const gap = o.gap ?? 16;
  const { items, theme, locale, animation, animate, toolbar, syncZoom, keyboard, table } = o;
  const sync = o.sync === true ? `nervure-dashboard-${nextId()}` : typeof o.sync === 'string' ? o.sync : undefined;
  const element = htmlEl(
    'div',
    'nervure-dashboard',
    `display:grid;gap:${gap}px;grid-auto-rows:${o.rowHeight ?? 110}px;grid-auto-flow:row dense`,
  );
  host.appendChild(element);
  let cards: Card[] = [];

  const span = (item: DashboardItem, stacked: boolean): string =>
    stacked ? '1 / -1' : `span ${Math.min(columns, item.width ?? 4)}`;
  const layout = (): void => {
    const stacked = element.clientWidth > 0 && element.clientWidth < (o.stackUnder ?? 640);
    element.style.gridTemplateColumns = stacked ? '1fr' : `repeat(${columns},minmax(0,1fr))`;
    cards.forEach((c) => {
      c.element.style.gridColumn = span(c.item, stacked);
      c.element.style.gridRow = `span ${c.item.height ?? 3}`;
      element.appendChild(c.element);
    });
  };
  const place = (id: string, index: number): void => {
    const from = cards.findIndex((c) => c.item.id === id);
    if (from < 0) return;
    const [card] = cards.splice(from, 1);
    cards.splice(Math.max(0, Math.min(cards.length, index)), 0, card);
    layout();
    o.onMove?.(cards.map((c) => c.item.id));
  };

  const makeMovable = (card: HTMLElement, title: HTMLElement, id: string): void => {
    title.tabIndex = 0;
    title.style.cursor = 'grab';
    title.setAttribute('aria-roledescription', 'movable card');
    card.draggable = true;
    card.addEventListener('dragstart', (e) => {
      e.dataTransfer?.setData('text/plain', id);
    });
    card.addEventListener('dragover', (e) => {
      e.preventDefault();
    });
    card.addEventListener('drop', (e) => {
      e.preventDefault();
      const moved = e.dataTransfer?.getData('text/plain');
      if (moved && moved !== id)
        place(
          moved,
          cards.findIndex((c) => c.item.id === id),
        );
    });
    title.addEventListener('keydown', (e) => {
      const step =
        e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : 0;
      if (!step) return;
      e.preventDefault();
      place(id, Math.max(0, cards.findIndex((c) => c.item.id === id) + step));
      title.focus();
    });
  };

  const iconOf = (item: DashboardItem): HTMLElement | undefined => {
    const made = typeof item.icon === 'string' ? o.icon?.(item.icon, item) : item.icon;
    if (!made) return undefined;
    const box = htmlEl('span', 'nervure-card-icon', 'display:inline-flex;flex:none;line-height:0');
    box.setAttribute('aria-hidden', 'true');
    box.appendChild(made);
    return box;
  };

  const build = (item: DashboardItem): Card => {
    const t = resolveTheme(host, theme);
    const card = htmlEl(
      'section',
      'nervure-card',
      `display:flex;flex-direction:column;min-width:0;min-height:0;box-sizing:border-box;padding:14px 16px;border:1px solid ${t.grid};border-radius:10px;background:${t.surface};color:${t.label};font-family:${t.font}`,
    );
    card.dataset.id = item.id;
    const title = item.title ?? (o.editable ? item.id : '');
    const mark = iconOf(item);
    if (title || mark) {
      const heading = htmlEl(
        'h3',
        'nervure-card-title',
        `margin:0 0 ${item.subtitle ? 2 : 8}px;font-size:14px;line-height:1.3;color:${t.strong}` +
          (mark ? ';display:flex;align-items:center;gap:8px' : ''),
      );
      if (mark) {
        // Hovering the card plays the icons that move on hover (the class of `@nervure/icons`)
        card.classList.add('nv-icon-trigger');
        heading.appendChild(mark);
      }
      if (title) heading.appendChild(document.createTextNode(title));
      card.appendChild(heading);
      if (o.editable) makeMovable(card, heading, item.id);
    }
    if (item.subtitle)
      card.appendChild(
        htmlEl('p', 'nervure-card-subtitle', `margin:0 0 8px;font-size:12px;color:${t.muted}`, item.subtitle),
      );
    const body = htmlEl('div', 'nervure-card-chart', 'flex:1;min-height:0;position:relative');
    card.appendChild(body);
    element.appendChild(card);
    const onToggle = o.link
      ? (name: string, visible: boolean) => {
          cards.forEach((c) => {
            if (c.item.id !== item.id) c.chart.toggle(name, visible);
          });
        }
      : undefined;
    const chart = createChart(body, item.spec, {
      theme,
      locale,
      animation,
      animate,
      toolbar,
      onToggle,
      sync,
      syncZoom,
      keyboard,
      table,
      ...item.options,
    });
    return { item, element: card, chart };
  };

  const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(layout) : null;
  cards = items.map(build);
  layout();
  cards.forEach((c) => {
    c.chart.resize();
  });
  observer?.observe(element);
  const find = (id: string) => cards.find((c) => c.item.id === id);
  return {
    element,
    chart: (id) => find(id)?.chart,
    add(item) {
      if (find(item.id)) throw new Error(`nervure: a card "${item.id}" already exists`);
      cards.push(build(item));
      layout();
    },
    update(id, spec) {
      const c = find(id);
      if (c) {
        c.item = { ...c.item, spec };
        c.chart.update(spec);
      }
    },
    remove(id) {
      const c = find(id);
      if (!c) return;
      c.chart.destroy();
      c.element.remove();
      cards = cards.filter((x) => x !== c);
    },
    move: place,
    order: () => cards.map((c) => c.item.id),
    play() {
      cards.forEach((c) => {
        c.chart.play();
        const old = c.element.querySelector('.nervure-card-icon');
        const fresh = typeof c.item.icon === 'string' ? iconOf(c.item) : undefined;
        if (old && fresh) old.replaceWith(fresh);
      });
    },
    destroy() {
      observer?.disconnect();
      cards.forEach((c) => {
        c.chart.destroy();
      });
      element.remove();
      cards = [];
    },
  };
}
