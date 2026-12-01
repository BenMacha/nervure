'use client';

import { useEffect, useRef, type CSSProperties } from 'react';
import { createChart } from './core/create.ts';
import type { ChartHandle, ChartSpec, RenderOptions } from './types.ts';

export interface ChartProps extends RenderOptions {
  spec: ChartSpec;
  className?: string;
  style?: CSSProperties;
  onReady?: (handle: ChartHandle | null) => void;
}

/** `spec` and `theme` should be memoised: a new object redraws the chart. */
export function Chart({ spec, theme, locale, animate, animation, toolbar, className, style, onReady }: ChartProps) {
  const host = useRef<HTMLDivElement>(null);
  const handle = useRef<ChartHandle | null>(null);
  const ready = useRef(onReady);
  ready.current = onReady;
  useEffect(() => {
    const options = { theme, locale, animate, animation, toolbar };
    if (handle.current) handle.current.update(spec, options);
    else {
      handle.current = createChart(host.current!, spec, options);
      ready.current?.(handle.current);
    }
  }, [spec, theme, locale, animate, animation, toolbar]);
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
