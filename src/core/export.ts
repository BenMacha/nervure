import { finishAnimations } from './animation.ts';
import { fit, svgEl } from './dom.ts';
import { toFormatter } from './format.ts';
import { definitionOf, type Cell } from './registry.ts';
import type { ChartSpec, ExportOptions, Theme } from '../types.ts';

/** What a stylesheet may have changed, and a file must keep. */
const STYLED = [
  'fill',
  'fill-opacity',
  'stroke',
  'stroke-opacity',
  'stroke-width',
  'stroke-dasharray',
  'stroke-linecap',
  'opacity',
  'font-family',
  'font-size',
  'font-weight',
  'font-style',
  'letter-spacing',
  'text-transform',
  'stop-color',
  'stop-opacity',
  'paint-order',
  'visibility',
  'display',
] as const;

const viewBox = (svg: SVGSVGElement): [number, number] => {
  const [, , w = 0, h = 0] = (svg.getAttribute('viewBox') ?? '').split(' ').map(Number);
  return [w, h];
};

function inlineStyles(from: Element, to: Element): void {
  const sources = from.querySelectorAll('*');
  const copies = to.querySelectorAll('*');
  sources.forEach((source, i) => {
    const css = getComputedStyle(source);
    const copy = copies[i];
    if (!copy || (source.closest('defs') !== null && source.tagName !== 'stop')) return;
    for (const name of STYLED) {
      const value = css.getPropertyValue(name);
      // Values equal to the attribute, or never set anywhere, would only make the file longer.
      if (
        (value && (copy.getAttribute(name) ?? '').includes('var(')) ||
        (value && copy.hasAttribute(name) && value !== copy.getAttribute(name))
      )
        copy.setAttribute(name, value);
      else if (value && !copy.hasAttribute(name) && value !== DEFAULTS[name]) copy.setAttribute(name, value);
    }
  });
}
const DEFAULTS: Record<string, string> = {
  fill: 'rgb(0, 0, 0)',
  'fill-opacity': '1',
  stroke: 'none',
  'stroke-opacity': '1',
  'stroke-width': '1px',
  'stroke-dasharray': 'none',
  'stroke-linecap': 'butt',
  opacity: '1',
  'font-style': 'normal',
  'letter-spacing': 'normal',
  'text-transform': 'none',
  'stop-color': 'rgb(0, 0, 0)',
  'stop-opacity': '1',
  'paint-order': 'normal',
  visibility: 'visible',
  display: 'inline',
  'font-weight': '400',
};

/** Standalone SVG; `title`, `subtitle` and `caption` are written in the file only. */
export function exportSVG(svg: SVGSVGElement, theme: Theme, o: ExportOptions = {}): string {
  finishAnimations(svg);
  const [w, h] = viewBox(svg);
  const copy = svg.cloneNode(true) as SVGSVGElement;
  if (typeof getComputedStyle === 'function') inlineStyles(svg, copy);
  // A layer drawn on a canvas (dense points) becomes a picture: a copy of a canvas has no pixels.
  const layers = svg.querySelectorAll('[data-part="canvas"]');
  copy.querySelectorAll('[data-part="canvas"]').forEach((holder, i) => {
    const pixels = layers[i]?.querySelector('canvas');
    const at = (k: string) => holder.getAttribute(k) ?? 0;
    const image = svgEl('image', {
      x: at('x'),
      y: at('y'),
      width: at('width'),
      height: at('height'),
      'data-part': 'canvas',
    });
    const url = pixels?.toDataURL('image/png');
    if (url && o.figma) {
      copy.setAttributeNS('http://www.w3.org/2000/xmlns/', 'xmlns:xlink', XLINK);
      image.setAttributeNS(XLINK, 'xlink:href', url);
    } else if (url) image.setAttribute('href', url);
    holder.replaceWith(image);
  });
  copy.querySelectorAll('[data-part="hover"],[data-part="guide"],[data-part="controls"]').forEach((e) => {
    e.remove();
  });
  for (const name of ['style', 'class', 'tabindex']) copy.removeAttribute(name);

  const pad = o.padding ?? 0;
  const top = (o.title ? 28 : 0) + (o.subtitle ? 20 : 0);
  const bottom = o.caption ? 24 : 0;
  const W = w + 2 * pad;
  const H = h + top + bottom + 2 * pad;
  if (top || bottom || pad) {
    const g = svgEl('g', { transform: `translate(${pad} ${pad + top})` });
    g.append(...copy.childNodes);
    copy.appendChild(g);
    const write = (y: number, value: string, size: number, fill: string, weight?: number) =>
      svgEl(
        'text',
        { x: pad + 4, y, 'font-size': size, 'font-family': theme.font, 'font-weight': weight, fill },
        copy,
        fit(value, w - 8, size, theme.font),
      );
    if (o.title) write(pad + 20, o.title, 17, theme.strong, 700);
    if (o.subtitle) write(pad + (o.title ? 42 : 15), o.subtitle, 13, theme.muted);
    if (o.caption) write(H - pad - 8, o.caption, 11, theme.muted);
  }
  if (o.background) copy.prepend(svgEl('rect', { width: W, height: H, fill: o.background }));
  if (o.figma) forFigma(svg, copy, theme);
  // the serializer writes the namespace: setting `xmlns` too gives it twice in some engines, an invalid file
  for (const [name, value] of Object.entries({
    width: W,
    height: H,
    viewBox: `0 0 ${W} ${H}`,
  }))
    copy.setAttribute(name, String(value));
  return new XMLSerializer().serializeToString(copy);
}

const XLINK = 'http://www.w3.org/1999/xlink';
/** What Figma reads well: named layers, plain colours, text with its font, nothing it would drop. */
function forFigma(svg: SVGSVGElement, copy: SVGSVGElement, theme: Theme): void {
  const css = typeof getComputedStyle === 'function' ? getComputedStyle(svg) : null;
  let ink = theme.label;
  if (css?.color) ink = css.color;
  // `var(--a, #fff)` keeps its fallback, or takes the value of the page; `currentColor` the colour of the chart.
  const plain = (v: string): string =>
    v
      .replace(
        /var\(\s*(--[\w-]+)\s*(?:,\s*([^()]*(?:\([^()]*\))?[^()]*))?\)/g,
        (_, name: string, fallback?: string) => {
          const found = css?.getPropertyValue(name).trim();
          if (found) return found;
          return fallback?.trim() ?? theme.label;
        },
      )
      .replace(/currentColor/gi, ink);
  const used = new Map<string, number>();
  const all = [copy, ...copy.querySelectorAll('*')];
  for (const e of all) {
    if (e.tagName === 'foreignObject') {
      e.remove();
      continue;
    }
    for (const name of e.getAttributeNames()) {
      const v = e.getAttribute(name) ?? '';
      if (/var\(|currentcolor/i.test(v)) e.setAttribute(name, plain(v));
    }
    e.removeAttribute('style');
    const part = e.getAttribute('data-part');
    if (part) {
      const name = [part, e.getAttribute('data-series')].filter(Boolean).join(' ');
      const n = (used.get(name) ?? 0) + 1;
      used.set(name, n);
      e.setAttribute('data-name', n > 1 ? `${name} ${n}` : name);
      if (!e.id) e.id = (n > 1 ? `${name}-${n}` : name).replace(/[^\w-]+/g, '-');
    }
    if (e.tagName === 'text') {
      // Figma has no `paint-order`: the halo would cover the letters.
      if (e.getAttribute('paint-order'))
        for (const k of ['paint-order', 'stroke', 'stroke-width']) e.removeAttribute(k);
      const inherited = (k: string, d: string) => e.closest(`[${k}]`)?.getAttribute(k) ?? d;
      // Figma knows fonts by name: `system-ui` or `sans-serif` alone become Inter, the font Figma ships.
      const named = inherited('font-family', theme.font)
        .split(',')
        .map((f) => f.trim().replace(/^["']|["']$/g, ''))
        .find((f) => f && !/^(system-ui|-apple-system|ui-\w+|sans-serif|serif|monospace|cursive|fantasy)$/.test(f));
      e.setAttribute('font-family', named ?? 'Inter');
      e.setAttribute('font-size', inherited('font-size', '12'));
      e.setAttribute('font-weight', inherited('font-weight', '400'));
    }
  }
}

export async function exportPNG(svg: SVGSVGElement, theme: Theme, o: ExportOptions = {}): Promise<Blob> {
  const scale = o.scale ?? 2;
  const img = new Image();
  img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(exportSVG(svg, theme, { ...o, background: o.background ?? theme.surface }))}`;
  await img.decode();
  const canvas = document.createElement('canvas');
  canvas.width = img.width * scale;
  canvas.height = img.height * scale;
  const g = canvas.getContext('2d');
  if (!g) throw new Error('nervure: no canvas, PNG export is not possible here');
  g.drawImage(img, 0, 0, canvas.width, canvas.height);
  return new Promise((ok, ko) => {
    canvas.toBlob((b) => {
      if (b) ok(b);
      else ko(new Error('nervure: PNG export failed'));
    }, 'image/png');
  });
}

/** A spreadsheet runs a cell that starts with these: the text gets a quote in front. */
const cell = (v: Cell): string => {
  if (v === null) return '';
  if (typeof v === 'number') return String(v);
  const safe = /^[=+\-@\t\r]/.test(v) ? `'${v}` : v;
  return /[",\n\r;]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
};
export const exportCSV = (spec: ChartSpec): string =>
  definitionOf(spec)
    .table(spec)
    .map((row) => row.map(cell).join(','))
    .join('\r\n');

/** The data of the chart as a Markdown table, under its title. */
export function exportMarkdown(spec: ChartSpec, locale?: string): string {
  const [head = [], ...rows] = definitionOf(spec).table(spec);
  const nf = new Intl.NumberFormat(locale, { maximumFractionDigits: 2 });
  const write = spec.format ? toFormatter(spec.format, locale) : (v: number) => nf.format(v);
  const md = (v: Cell): string =>
    v === null
      ? ''
      : typeof v === 'number'
        ? write(v)
        : v
            .replace(/\\/g, '\\\\')
            .replace(/\|/g, '\\|')
            .replace(/\s*[\r\n]+\s*/g, ' ');
  const numeric = head.map((_, i) => rows.length > 0 && rows.every((r) => r[i] == null || typeof r[i] === 'number'));
  const line = (cells: string[]) => `| ${cells.join(' | ')} |`;
  const title = spec.title ?? spec.heading;
  return [
    ...(title ? [`## ${md(title)}`, ''] : []),
    line(head.map(md)),
    line(numeric.map((n) => (n ? '---:' : '---'))),
    ...rows.map((r) => line(head.map((_, i) => md(r[i] ?? null)))),
  ].join('\n');
}

export function save(name: string, content: Blob | string, type: string): void {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(typeof content === 'string' ? new Blob([content], { type }) : content);
  a.download = name;
  a.click();
  setTimeout(() => {
    URL.revokeObjectURL(a.href);
  }, 1000);
}
