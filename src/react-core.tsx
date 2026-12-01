'use client';

import { useEffect, useRef, type CSSProperties } from 'react';
import { createChart } from './core/create.ts';
import { createFigure, type Figure as FigureHandle, type FigureOptions } from './figure.ts';
import type { ChartHandle, ChartSpec, RenderOptions } from './types.ts';

export interface ChartProps extends RenderOptions {
  spec: ChartSpec;
  className?: string;
  style?: CSSProperties;
  onReady?: (handle: ChartHandle | null) => void;
}

/** `spec` and `theme` should be memoised: a new object redraws the chart. */
export function Chart({
  spec,
  theme,
  locale,
  animate,
  animation,
  toolbar,
  zoom,
  className,
  style,
  onReady,
}: ChartProps) {
  const host = useRef<HTMLDivElement>(null);
  const handle = useRef<ChartHandle | null>(null);
  const ready = useRef(onReady);
  ready.current = onReady;
  useEffect(() => {
    const options = { theme, locale, animate, animation, toolbar, zoom };
    if (handle.current) handle.current.update(spec, options);
    else {
      handle.current = createChart(host.current!, spec, options);
      ready.current?.(handle.current);
    }
  }, [spec, theme, locale, animate, animation, toolbar, zoom]);
  useEffect(
    () => () => {
      handle.current?.destroy();
      handle.current = null;
      ready.current?.(null);
    },
    [],
  );
  return <div ref={host} className={className} style={style} />;
}

export interface FigureProps extends FigureOptions {
  className?: string;
  style?: CSSProperties;
}
/** A figure that counts; a new `value` counts from the one shown. */
export function Figure({ className, style, ...options }: FigureProps) {
  const host = useRef<HTMLSpanElement>(null);
  const handle = useRef<FigureHandle | null>(null);
  const latest = useRef(options);
  latest.current = options;
  const key = JSON.stringify(options, (_, v: unknown) => (typeof v === 'function' ? 'function' : v));
  useEffect(() => {
    if (handle.current) handle.current.update(latest.current);
    else handle.current = createFigure(host.current!, latest.current);
  }, [key]);
  useEffect(
    () => () => {
      handle.current?.destroy();
      handle.current = null;
    },
    [],
  );
  return <span ref={host} className={className} style={style} />;
}
