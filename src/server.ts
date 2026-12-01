export interface StreamOptions {
  /** Milliseconds between two messages. */
  every: number;
  /** Name of the event; the browser side uses the same one. */
  event?: string;
  headers?: Record<string, string>;
  /** Stops the stream when the request is cancelled: pass `request.signal`. */
  signal?: AbortSignal;
}

/**
 * A server-sent event `Response`, for any server that speaks Web `Response` objects: Next.js route handlers, Remix,
 * SvelteKit, Nuxt, Astro, Hono, Bun, Deno, Cloudflare Workers. `read` is called for each message; an error skips one.
 */
export function eventStream<T>(
  read: (signal: AbortSignal) => T | Promise<T>,
  { every, event, headers, signal }: StreamOptions,
): Response {
  const stop = new AbortController();
  let timer: ReturnType<typeof setTimeout> | undefined;
  const text = new TextEncoder();
  const body = new ReadableStream<Uint8Array>({
    start(out) {
      const close = () => {
        clearTimeout(timer);
        if (stop.signal.aborted) return;
        stop.abort();
        try {
          out.close();
        } catch {
          /* already closed */
        }
      };
      signal?.addEventListener('abort', close, { once: true });
      if (signal?.aborted) {
        close();
        return;
      }
      const tick = async () => {
        try {
          const data = await read(stop.signal);
          if (!stop.signal.aborted)
            out.enqueue(text.encode(`${event ? `event: ${event}\n` : ''}data: ${JSON.stringify(data)}\n\n`));
        } catch {
          if (!stop.signal.aborted) out.enqueue(text.encode(': skipped\n\n'));
        }
        if (!stop.signal.aborted) timer = setTimeout(tick, Math.max(50, every));
      };
      void tick();
    },
    cancel() {
      clearTimeout(timer);
      stop.abort();
    },
  });
  return new Response(body, {
    headers: {
      'content-type': 'text/event-stream; charset=utf-8',
      'cache-control': 'no-cache, no-transform',
      'x-accel-buffering': 'no',
      ...headers,
    },
  });
}
