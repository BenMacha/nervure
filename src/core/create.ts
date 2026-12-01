import { animator, looper, motion, whenVisible } from './animation.ts';
import { newView, SIZE, text, type Ctx } from './context.ts';
import { count } from './count.ts';
import { fit, svgEl } from './dom.ts';
import { exportCSV, exportMarkdown, exportPNG, exportSVG, save } from './export.ts';
import { toFormatter } from './format.ts';
import { definitionOf } from './registry.ts';
import { prefersDark, resolveTheme } from './theme.ts';
import { Toolbar } from './toolbar.ts';
import { Tooltip } from './tooltip.ts';
import { makeZoomable } from './zoom.ts';
import type {
  Annotation,
  ChartHandle,
  ChartSpec,
  ExportFormat,
  ExportOptions,
  ReferenceLine,
  RenderOptions,
} from '../types.ts';

/** Draws a chart inside `host`, which must have a size. The drawing follows the size of `host`. */
export function createChart(host: HTMLElement, first: ChartSpec, options: RenderOptions = {}): ChartHandle {
  let spec = first;
  let opts = options;
  let frame = 0;
  let moving = false;
  let stopWaiting = (): void => undefined;
  let palette: string[] | null = null;
  let notes: Annotation[] = [];
  let lines: ReferenceLine[] = [];
  const chosen = new Map<string, string>();
  const hidden = new Set<string>();
  let view = newView();

  if (typeof getComputedStyle === 'function' && getComputedStyle(host).position === 'static')
    host.style.position = 'relative';
  const svg = svgEl(
    'svg',
    { role: 'img', class: 'nervure', style: 'display:block;width:100%;height:100%;overflow:visible' },
    host,
  );
  const tooltip = new Tooltip(host);
  let toolbar: Toolbar | null = null;
  let toolbarOf: RenderOptions['toolbar'];

  let detachZoom = (): void => undefined;
  // Figures that are counting; they end before another drawing, and before an export.
  let settling: (() => void)[] = [];
  const settle = (): void => {
    settling.forEach((end) => end());
    settling = [];
  };
  const theme = () => ({ ...resolveTheme(host, opts.theme), ...(palette ? { palette } : {}) });

  const draw = (): void => {
    const w = host.clientWidth || 600;
    const h = host.clientHeight || 320;
    const t = theme();
    const chart = definitionOf(spec);
    const said = spec.description ?? chart.describe(spec);
    const nf = new Intl.NumberFormat(opts.locale, { maximumFractionDigits: 2 });
    settle();
    svg.replaceChildren();
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    svg.setAttribute('data-type', spec.type);
    svg.setAttribute('aria-label', spec.title ? `${spec.title}. ${said}` : said);
    tooltip.paint(t);
    tooltip.hide();
    toolbar?.paint(t);

    const inset = spec.insetTop ?? 0;
    const top = Math.min(inset + (spec.heading ? 24 : 0) + (spec.subheading ? 18 : 0), h / 2);
    const own = spec.type === 'xy' || spec.type === 'scatter' ? spec : undefined;
    const m = moving ? motion(opts, true) : null;
    const ctx: Ctx = {
      svg: svgEl('g', { 'data-part': 'chart', ...(top ? { transform: `translate(0 ${top})` } : {}) }, svg),
      root: svg,
      top,
      w,
      h: Math.max(20, h - top - (spec.insetBottom ?? 0)),
      theme: t,
      locale: opts.locale,
      anim: moving,
      animate: animator(m),
      loop: looper(motion(opts)),
      fmt: spec.format ? toFormatter(spec.format, opts.locale) : (v) => nf.format(v),
      count: (from, to, write, o) => {
        const duration = m ? (o?.duration ?? m.duration ?? 1200) / (m.speed && m.speed > 0 ? m.speed : 1) : 0;
        settling.push(count(from, to, duration, write, m?.delay ?? 0, o?.linear));
      },
      tip: (x, y, title, rows) => {
        tooltip.show(x * view.pan.k + view.pan.x, y * view.pan.k + view.pan.y + top, w, h, t, title, rows);
      },
      hide: () => {
        tooltip.hide();
      },
      color: (name, given, i) => chosen.get(name) ?? given ?? t.palette[i % Math.max(1, t.palette.length)] ?? t.muted,
      lines: [...(own?.lines ?? []), ...lines],
      notes: [...(own?.annotations ?? []), ...notes],
      hidden,
      toggled: (name, visible) => opts.onToggle?.(name, visible),
      view,
      redraw: draw,
    };
    moving = false;
    if (spec.heading)
      text(ctx, 4, inset + 17, fit(spec.heading, w - 40, 15, t.font), svg, {
        size: 15,
        weight: 700,
        fill: t.strong,
      }).setAttribute('data-part', 'heading');
    if (spec.subheading)
      text(ctx, 4, inset + (spec.heading ? 35 : 14), fit(spec.subheading, w - 40, SIZE, t.font), svg, {
        fill: t.muted,
      }).setAttribute('data-part', 'subheading');
    chart.draw(ctx, spec);
    detachZoom();
    // Lines and maps have a zoom of their own.
    if (opts.zoom && !('zoom' in spec && spec.zoom)) detachZoom = makeZoomable(ctx, ctx.svg);
    else detachZoom = () => undefined;
    spec.decorate?.({ svg, width: w, height: h, theme: t });
  };

  const play = (): void => {
    svg.style.visibility = '';
    moving = motion(opts) !== null;
    draw();
  };
  /** First drawing, and each `update`. */
  const enter = (): void => {
    stopWaiting();
    svg.style.visibility = '';
    const start = motion(opts)?.start ?? 'load';
    if (start === 'load' || motion(opts) === null) {
      play();
      return;
    }
    draw();
    svg.style.visibility = 'hidden'; // room is kept, so nothing jumps
    if (start === 'visible') stopWaiting = whenVisible(host, play);
  };

  const exported = (o?: ExportOptions): ExportOptions => ({
    ...(typeof opts.toolbar === 'object' ? opts.toolbar.options : {}),
    ...o,
  });
  const download = async (format: ExportFormat, fileName = 'chart', o?: ExportOptions): Promise<void> => {
    settle();
    if (format === 'csv') save(`${fileName}.csv`, `\ufeff${exportCSV(spec)}`, 'text/csv;charset=utf-8');
    else if (format === 'md') save(`${fileName}.md`, exportMarkdown(spec, opts.locale), 'text/markdown;charset=utf-8');
    else if (format === 'svg' || format === 'figma')
      save(`${fileName}.svg`, exportSVG(svg, theme(), exported({ figma: format === 'figma', ...o })), 'image/svg+xml');
    else save(`${fileName}.png`, await exportPNG(svg, theme(), exported(o)), 'image/png');
  };
  const copyForFigma = async (o?: ExportOptions): Promise<void> => {
    settle();
    const text = exportSVG(svg, theme(), exported({ ...o, figma: true }));
    const blob = (type: string) => new Blob([text], { type });
    try {
      await navigator.clipboard.write([
        new ClipboardItem({ 'image/svg+xml': blob('image/svg+xml'), 'text/plain': blob('text/plain') }),
      ]);
    } catch {
      // Browsers without SVG in the clipboard: Figma reads the text of an SVG too.
      await navigator.clipboard.writeText(text);
    }
  };
  const setToolbar = (): void => {
    if (opts.toolbar === toolbarOf) return;
    toolbarOf = opts.toolbar;
    toolbar?.remove();
    toolbar = null;
    if (!toolbarOf) return;
    const o = typeof toolbarOf === 'object' ? toolbarOf : {};
    toolbar = new Toolbar(host, o, (format) => {
      // Figma takes a paste: the file is saved only when the clipboard refuses.
      void (
        format === 'figma' ? copyForFigma().catch(() => download(format, o.fileName)) : download(format, o.fileName)
      ).catch((e: unknown) => {
        console.error(e);
      });
    });
  };

  setToolbar();
  enter();

  const size = (): string => `${host.clientWidth}x${host.clientHeight}`;
  let last = size();
  const observer =
    typeof ResizeObserver === 'function'
      ? new ResizeObserver(() => {
          if (size() === last) return;
          cancelAnimationFrame(frame);
          frame = requestAnimationFrame(() => {
            last = size();
            draw();
          });
        })
      : null;
  observer?.observe(host);
  const scheme = prefersDark();
  const onScheme = (): void => {
    if (opts.theme === 'auto') draw();
  };
  scheme?.addEventListener('change', onScheme);

  return {
    svg,
    update(next, o) {
      spec = next;
      if (o) opts = { ...opts, ...o };
      view = newView();
      setToolbar();
      enter();
    },
    refresh(next) {
      spec = next;
      draw();
    },
    resize: draw,
    play() {
      stopWaiting();
      play();
    },
    setColor(name, color) {
      chosen.set(name, color);
      draw();
    },
    setPalette(colors) {
      palette = colors;
      draw();
    },
    resetColors() {
      chosen.clear();
      palette = null;
      draw();
    },
    addAnnotation(x) {
      notes = [...notes, x];
      draw();
    },
    addLine(x) {
      lines = [...lines, x];
      draw();
    },
    clearNotes() {
      notes = [];
      lines = [];
      draw();
    },
    toggle(name, visible = hidden.has(name)) {
      if (visible) hidden.delete(name);
      else hidden.add(name);
      draw();
    },
    zoom(from, to) {
      view.range = [Math.max(0, Math.min(from, to)), Math.max(from, to)];
      draw();
    },
    resetZoom() {
      view = { ...newView(), folded: view.folded };
      draw();
    },
    destroy() {
      stopWaiting();
      settle();
      detachZoom();
      observer?.disconnect();
      cancelAnimationFrame(frame);
      scheme?.removeEventListener('change', onScheme);
      toolbar?.remove();
      tooltip.element.remove();
      svg.remove();
    },
    toSVG: (o) => {
      settle();
      return exportSVG(svg, theme(), exported(o));
    },
    toPNG: (o, background) => {
      settle();
      return exportPNG(svg, theme(), exported(typeof o === 'number' ? { scale: o, background } : o));
    },
    toCSV: () => exportCSV(spec),
    toMarkdown: () => exportMarkdown(spec, opts.locale),
    copyForFigma,
    download,
  };
}
