import { motion, whenVisible } from './core/animation.ts';
import { arrowPath, BAD, compareFigures, GOOD, inWords, type Comparison } from './core/compare.ts';
import { count } from './core/count.ts';
import { htmlEl, svgEl } from './core/dom.ts';
import { toFormatter, type Format } from './core/format.ts';
import type { AnimationOptions } from './types.ts';

export { CURRENCIES, LETTERS, formatter, type Format, type FormatOptions } from './core/format.ts';
export { compareFigures, type Comparison, type Compared } from './core/compare.ts';

export interface FigureOptions {
  value: number;
  /** Where counting starts, 0 by default. */
  from?: number;
  label?: string;
  format?: Format;
  /** One or several figures to compare with: last year, the target… */
  compare?: Comparison | Comparison[];
  locale?: string;
  animation?: boolean | AnimationOptions;
  up?: string;
  down?: string;
}
export interface Figure {
  readonly element: HTMLElement;
  /** Counts from the figure shown to the new one. */
  update(next: Partial<FigureOptions>): void;
  play(): void;
  destroy(): void;
}

/** A figure in the text of the page, that counts and compares itself. Style `.nervure-figure` as you wish. */
export function createFigure(host: HTMLElement, options: FigureOptions): Figure {
  let o = options;
  let stop = (): void => undefined;
  let stopWaiting = (): void => undefined;
  let shown = o.from ?? 0;
  const element = htmlEl('span', 'nervure-figure', 'display:inline-block;font-variant-numeric:tabular-nums');
  element.setAttribute('role', 'img');
  const label = htmlEl('span', 'nervure-figure-label', 'display:block');
  const value = htmlEl('span', 'nervure-figure-value', '');
  const deltas = htmlEl('span', 'nervure-figure-compare', 'display:block');
  element.append(label, value, deltas);
  host.appendChild(element);

  const write = (): ((v: number) => string) => toFormatter(o.format, o.locale);
  const comparisons = () => [o.compare ?? []].flat().map((c) => compareFigures(o.value, c, write(), o.locale));
  const drawDeltas = (moving: boolean): void => {
    deltas.replaceChildren(
      ...comparisons().map((c, i) => {
        const line = htmlEl(
          'span',
          'nervure-delta',
          `display:inline-flex;align-items:center;gap:.35em;margin-inline-end:.9em;color:${c.good === null ? 'inherit' : c.good ? (o.up ?? GOOD) : (o.down ?? BAD)}`,
        );
        line.dataset.direction = c.direction;
        const icon = svgEl('svg', {
          viewBox: '0 0 10 10',
          width: '.75em',
          height: '.75em',
          'aria-hidden': 'true',
          fill: 'currentColor',
        });
        svgEl('path', { d: arrowPath(c.direction) }, icon);
        line.append(icon, c.text, ...(c.label ? [htmlEl('span', 'nervure-delta-label', 'opacity:.75', c.label)] : []));
        if (moving && typeof icon.animate === 'function') {
          const away = c.direction === 'up' ? '60%' : c.direction === 'down' ? '-60%' : '0';
          line.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, delay: 500 + i * 120, fill: 'backwards' });
          icon.animate(
            [
              { transform: `translateY(${away})`, opacity: 0 },
              { transform: 'translateY(0)', opacity: 1, offset: 0.6 },
              { transform: 'translateY(-14%)', offset: 0.8 },
              { transform: 'none' },
            ],
            { duration: 700, delay: 500 + i * 120, fill: 'backwards', easing: 'ease-out' },
          );
        }
        return line;
      }),
    );
  };
  const show = (from: number, moving: boolean): void => {
    stop();
    const text = write();
    const m = motion({ animation: o.animation });
    label.textContent = o.label ?? '';
    label.hidden = !o.label;
    element.setAttribute(
      'aria-label',
      [o.label, text(o.value), ...comparisons().map(inWords)].filter(Boolean).join(', '),
    );
    drawDeltas(moving && m !== null);
    const duration = moving && m ? (m.duration ?? 1400) / (m.speed && m.speed > 0 ? m.speed : 1) : 0;
    // The width of the last figure is kept, so that the text around does not move.
    value.style.display = 'inline-block';
    stop = count(
      from,
      o.value,
      duration,
      (v) => {
        shown = v;
        value.textContent = text(v);
      },
      m?.delay ?? 0,
    );
  };
  const enter = (): void => {
    stopWaiting();
    const m = motion({ animation: o.animation });
    const start = m?.start ?? 'load';
    if (!m) {
      show(o.value, false);
      return;
    }
    if (start === 'load') {
      show(o.from ?? 0, true);
      return;
    }
    show(o.value, false);
    if (start === 'visible')
      stopWaiting = whenVisible(element, () => {
        show(o.from ?? 0, true);
      });
  };
  enter();
  return {
    element,
    update(next) {
      const from = shown;
      o = { ...o, ...next };
      show(from, true);
    },
    play() {
      show(o.from ?? 0, true);
    },
    destroy() {
      stopWaiting();
      stop();
      element.remove();
    },
  };
}

const Base = (typeof HTMLElement === 'undefined' ? Object : HTMLElement) as typeof HTMLElement;
const number = (text: string | null): number | undefined =>
  text === null || text.trim() === '' || !Number.isFinite(Number(text)) ? undefined : Number(text);

/** `<nervure-figure value="1840" currency="EUR" compact previous="1520" previous-label="last year">` */
export class NervureFigure extends Base {
  static observedAttributes = [
    'value',
    'label',
    'currency',
    'percent',
    'unit',
    'decimals',
    'compact',
    'previous',
    'previous-label',
    'lower-is-better',
    'locale',
    'animation',
  ];
  figure: Figure | null = null;
  #queued = false;

  connectedCallback(): void {
    this.figure ??= createFigure(this, this.#options());
  }
  disconnectedCallback(): void {
    this.figure?.destroy();
    this.figure = null;
  }
  attributeChangedCallback(): void {
    if (!this.figure || this.#queued) return;
    // Several attributes changed together make one update.
    this.#queued = true;
    queueMicrotask(() => {
      this.#queued = false;
      this.figure?.update(this.#options());
    });
  }
  #options(): FigureOptions {
    const read = (name: string) => this.getAttribute(name) ?? undefined;
    const has = (name: string) => this.hasAttribute(name) && this.getAttribute(name) !== 'false';
    const previous = number(this.getAttribute('previous'));
    const compact = number(this.getAttribute('compact'));
    const animation = read('animation');
    return {
      value: number(this.getAttribute('value')) ?? 0,
      label: read('label'),
      locale: read('locale'),
      format: {
        currency: read('currency'),
        percent: has('percent'),
        unit: read('unit'),
        decimals: number(this.getAttribute('decimals')),
        compact: compact ?? has('compact'),
      },
      compare:
        previous === undefined
          ? []
          : [{ value: previous, label: read('previous-label'), lowerIsBetter: has('lower-is-better') }],
      animation:
        animation === 'false' || animation === 'none'
          ? false
          : animation === 'load' || animation === 'manual'
            ? { start: animation }
            : { start: 'visible' },
    };
  }
}
export function defineFigure(name = 'nervure-figure'): void {
  if (typeof customElements !== 'undefined' && !customElements.get(name))
    customElements.define(name, name === 'nervure-figure' ? NervureFigure : class extends NervureFigure {});
}
defineFigure();
