import { icon, resolveIcon } from './index.ts';
import type { IconName } from './icons/index.ts';
import type { IconOptions, Trigger, Variant } from './types.ts';

const ATTRS = [
  'name',
  'size',
  'color',
  'accent',
  'fill',
  'colors',
  'variant',
  'animate',
  'stroke-width',
  'label',
] as const;

// On the server there is no HTMLElement: the class is defined but never registered.
const Base: typeof HTMLElement =
  typeof HTMLElement === 'undefined' ? (Object as unknown as typeof HTMLElement) : HTMLElement;

/**
 * `<nv-icon name="bell" animate="hover" variant="duo" label="Notifications">`; `variant="color" colors="#e03131,#1098ad"`.
 * Draws in the light DOM, so the colours and the CSS custom properties of the page apply.
 */
export class NvIcon extends Base {
  static readonly observedAttributes = ATTRS;

  connectedCallback(): void {
    this.render();
  }

  attributeChangedCallback(): void {
    if (this.isConnected) this.render();
  }

  /** Plays the animation again. */
  play(): void {
    const svg = this.querySelector('svg');
    if (!svg) return;
    svg.classList.remove('nvi-on');
    void svg.getBoundingClientRect();
    svg.classList.add('nvi-on');
  }

  private render(): void {
    const name = this.getAttribute('name');
    if (!name) {
      this.replaceChildren();
      return;
    }
    let def;
    try {
      def = resolveIcon(name as IconName);
    } catch {
      this.replaceChildren();
      return;
    }
    const get = (key: string): string | undefined => this.getAttribute(key) ?? undefined;
    const size = get('size');
    const stroke = get('stroke-width');
    const options: IconOptions = {
      size: size && /^\d+(\.\d+)?$/.test(size) ? Number(size) : (size ?? 24),
      color: get('color'),
      accent: get('accent'),
      fill: get('fill'),
      colors: get('colors')
        ?.split(',')
        .map((c) => c.trim()),
      variant: (get('variant') as Variant | undefined) ?? 'mono',
      animate: (get('animate') as Trigger | undefined) ?? 'none',
      strokeWidth: stroke ? Number(stroke) : undefined,
      title: get('label'),
    };
    if (options.animate === 'hover') this.classList.add('nv-icon-trigger');
    else this.classList.remove('nv-icon-trigger');
    this.replaceChildren(icon(def, options, this.ownerDocument));
  }
}

/** Registers `<nv-icon>` (or another tag name), once. */
export function defineIconElement(tag = 'nv-icon'): void {
  if (typeof customElements === 'undefined' || customElements.get(tag)) return;
  customElements.define(tag, tag === 'nv-icon' ? NvIcon : class extends NvIcon {});
}

defineIconElement();

declare global {
  interface HTMLElementTagNameMap {
    'nv-icon': NvIcon;
  }
}
