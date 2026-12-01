import type { ChartHandle, ChartSpec, XYSpec } from './types.ts';

export type LiveStatus = 'connecting' | 'live' | 'paused' | 'retrying' | 'stopped';
/** Where data comes from. `start` is called again after an error; it returns how to stop. */
export interface Source<T> {
  start(push: (data: T) => void, fail: (error: unknown) => void, signal: AbortSignal): void;
}

export interface PollOptions<T> {
  every: number;
  init?: RequestInit;
  parse?: (response: Response) => Promise<T>;
}
/** Calls `url` (or your function) every `every` milliseconds. The next call starts after the previous answer. */
export function poll<T = unknown>(
  url: string | ((signal: AbortSignal) => Promise<T>),
  { every, init, parse }: PollOptions<T>,
): Source<T> {
  return {
    start(push, fail, signal) {
      const tick = async () => {
        if (signal.aborted) return;
        try {
          let data: T;
          if (typeof url === 'function') data = await url(signal);
          else {
            const r = await fetch(url, { ...init, signal });
            if (!r.ok) throw new Error(`HTTP ${r.status}`);
            data = parse ? await parse(r) : ((await r.json()) as T);
          }
          if (signal.aborted) return;
          push(data);
          const t = setTimeout(tick, Math.max(50, every));
          signal.addEventListener('abort', () => clearTimeout(t), { once: true });
        } catch (e) {
          if (!signal.aborted) fail(e);
        }
      };
      void tick();
    },
  };
}

/** Server-sent events: one JSON message per event. */
export function events<T = unknown>(
  url: string,
  { event = 'message', withCredentials = false, parse = JSON.parse as (text: string) => T } = {},
): Source<T> {
  return {
    start(push, fail, signal) {
      const es = new EventSource(url, { withCredentials });
      es.addEventListener(event, (e) => {
        try {
          push(parse((e as MessageEvent<string>).data));
        } catch (x) {
          es.close();
          fail(x);
        }
      });
      es.onerror = () => {
        es.close();
        if (!signal.aborted) fail(new Error('Event stream closed'));
      };
      signal.addEventListener('abort', () => es.close(), { once: true });
    },
  };
}

/** WebSocket; `hello` is sent on opening (a subscription, for example). */
export function socket<T = unknown>(
  url: string,
  {
    hello,
    protocols,
    parse = JSON.parse as (text: string) => T,
  }: { hello?: unknown; protocols?: string[]; parse?: (text: string) => T } = {},
): Source<T> {
  return {
    start(push, fail, signal) {
      const ws = new WebSocket(url, protocols);
      ws.onopen = () => {
        if (hello !== undefined) ws.send(typeof hello === 'string' ? hello : JSON.stringify(hello));
      };
      ws.onmessage = (e) => {
        try {
          push(parse(String(e.data)));
        } catch (x) {
          ws.close();
          if (!signal.aborted) fail(x);
        }
      };
      ws.onclose = () => {
        if (!signal.aborted) fail(new Error('Socket closed'));
      };
      signal.addEventListener('abort', () => ws.close(), { once: true });
    },
  };
}

export interface LiveOptions<T> {
  /** Turns a message into the next spec. Return `null` to ignore the message. */
  apply: (data: T, previous: ChartSpec) => ChartSpec | null;
  onStatus?: (status: LiveStatus) => void;
  onError?: (error: unknown) => void;
  /** Stops while the tab is hidden, and starts again when it comes back. Default: true. */
  pauseWhenHidden?: boolean;
  /** First and longest wait before trying again after an error, in milliseconds. */
  retry?: { min?: number; max?: number } | false;
  /** At most one drawing in this time, in milliseconds. Default: 100. */
  throttle?: number;
}
export interface Live {
  stop(): void;
  pause(): void;
  resume(): void;
  readonly status: LiveStatus;
}

/** Feeds a chart from a source. Retries with growing waits, and draws the last message only. */
export function live<T>(chart: ChartHandle, initial: ChartSpec, source: Source<T>, o: LiveOptions<T>): Live {
  let spec = initial;
  let status: LiveStatus = 'stopped';
  let run: AbortController | null = null;
  let tries = 0;
  let held = false;
  let ended = false;
  let retryTimer: ReturnType<typeof setTimeout> | undefined;
  let drawTimer: ReturnType<typeof setTimeout> | undefined;
  let last = 0;
  const min = o.retry ? (o.retry.min ?? 1000) : 1000;
  const max = o.retry ? (o.retry.max ?? 30000) : 30000;
  const set = (s: LiveStatus) => {
    if (s !== status) {
      status = s;
      o.onStatus?.(s);
    }
  };
  const draw = () => {
    drawTimer = undefined;
    last = Date.now();
    chart.refresh(spec);
  };
  const begin = () => {
    if (ended || held || run) return;
    set(tries ? 'retrying' : 'connecting');
    const mine = new AbortController();
    run = mine;
    source.start(
      (data) => {
        if (mine.signal.aborted) return;
        tries = 0;
        set('live');
        try {
          const next = o.apply(data, spec);
          if (!next) return;
          spec = next;
        } catch (e) {
          o.onError?.(e);
          return;
        }
        drawTimer ??= setTimeout(draw, Math.max(0, (o.throttle ?? 100) - (Date.now() - last)));
      },
      (e) => {
        if (mine.signal.aborted) return;
        mine.abort();
        run = null;
        o.onError?.(e);
        if (o.retry === false) {
          end();
          return;
        }
        set('retrying');
        retryTimer = setTimeout(begin, Math.min(max, min * 2 ** Math.min(tries++, 16)));
      },
      mine.signal,
    );
  };
  const halt = () => {
    clearTimeout(retryTimer);
    run?.abort();
    run = null;
  };
  const hidden = () => typeof document !== 'undefined' && document.hidden;
  const onVisibility = () => {
    if (held || ended) return;
    if (hidden()) {
      halt();
      set('paused');
    } else begin();
  };
  const watch = o.pauseWhenHidden !== false && typeof document !== 'undefined';
  function end() {
    if (ended) return;
    ended = true;
    halt();
    clearTimeout(drawTimer);
    if (watch) document.removeEventListener('visibilitychange', onVisibility);
    set('stopped');
  }
  if (watch) document.addEventListener('visibilitychange', onVisibility);
  if (watch && hidden()) set('paused');
  else begin();
  return {
    stop: end,
    pause() {
      if (ended) return;
      held = true;
      halt();
      set('paused');
    },
    resume() {
      if (ended) return;
      held = false;
      tries = 0;
      if (!(watch && hidden())) begin();
    },
    get status() {
      return status;
    },
  };
}

/** Adds one point to an `xy` spec and keeps the last `keep` ones. `values` is by series name; a missing one is a gap. */
export function append(spec: XYSpec, category: string, values: Record<string, number | null>, keep = 60): XYSpec {
  return {
    ...spec,
    categories: [...spec.categories, category].slice(-keep),
    series: spec.series.map((s) => ({ ...s, data: [...s.data, values[s.name] ?? null].slice(-keep) })),
  };
}
