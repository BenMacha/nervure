import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { append, live, poll, type Source } from '../src/live.ts';
import { eventStream } from '../src/server.ts';
import { createChart } from '../src/index.ts';
import '../src/element.ts';
import type { NervureElement } from '../src/element.ts';
import type { XYSpec } from '../src/types.ts';

const spec: XYSpec = { type: 'xy', categories: ['0'], series: [{ name: 's', data: [0] }] };
const make = () => {
  const d = document.createElement('div');
  document.body.appendChild(d);
  return createChart(d, spec, { animate: false });
};
beforeEach(() => {
  vi.useFakeTimers();
});
afterEach(() => {
  vi.useRealTimers();
  document.body.replaceChildren();
});

describe('append', () => {
  it('keeps the last points and leaves gaps', () => {
    let s: XYSpec = {
      ...spec,
      series: [
        { name: 'a', data: [0] },
        { name: 'b', data: [0] },
      ],
    };
    for (let i = 1; i < 5; i++) s = append(s, String(i), { a: i }, 3);
    expect(s.categories).toEqual(['2', '3', '4']);
    expect(s.series.map((x) => x.data)).toEqual([
      [2, 3, 4],
      [null, null, null],
    ]);
  });
});

describe('live', () => {
  it('polls, draws, and waits for the answer before calling again', async () => {
    const chart = make();
    const call = vi.fn(async () => 5);
    const l = live(chart, spec, poll(call, { every: 1000 }), { apply: (v, p) => append(p as XYSpec, 'x', { s: v }) });
    await vi.advanceTimersByTimeAsync(2500);
    expect(call).toHaveBeenCalledTimes(3);
    expect(l.status).toBe('live');
    l.stop();
    await vi.advanceTimersByTimeAsync(5000);
    expect(call).toHaveBeenCalledTimes(3);
    expect(l.status).toBe('stopped');
  });
  it('retries with growing waits after errors, then recovers', async () => {
    const chart = make();
    const onError = vi.fn();
    let n = 0;
    const call = vi.fn(async () => {
      if (n++ < 2) throw new Error('down');
      return 1;
    });
    const l = live(chart, spec, poll(call, { every: 60000 }), {
      apply: (_v, p) => p,
      onError,
      retry: { min: 100, max: 1000 },
    });
    await vi.advanceTimersByTimeAsync(0);
    expect(l.status).toBe('retrying');
    await vi.advanceTimersByTimeAsync(100);
    expect(call).toHaveBeenCalledTimes(2);
    await vi.advanceTimersByTimeAsync(199);
    expect(call).toHaveBeenCalledTimes(2);
    await vi.advanceTimersByTimeAsync(1);
    expect(l.status).toBe('live');
    expect(onError).toHaveBeenCalledTimes(2);
    l.stop();
  });
  it('draws only the last of many messages', async () => {
    const chart = make();
    const refresh = vi.spyOn(chart, 'refresh');
    const source: Source<number> = {
      start(push) {
        for (let i = 0; i < 50; i++) push(i);
      },
    };
    const l = live(chart, spec, source, {
      apply: (v) => ({ ...spec, series: [{ name: 's', data: [v] }] }),
      throttle: 100,
    });
    await vi.advanceTimersByTimeAsync(200);
    expect(refresh).toHaveBeenCalledTimes(1);
    expect(refresh.mock.calls[0][0]).toMatchObject({ series: [{ data: [49] }] });
    l.stop();
  });
  it('pauses, resumes, and ignores a late answer', async () => {
    const chart = make();
    let answer: (v: number) => void = () => {};
    const apply = vi.fn((_v: number, p) => p);
    const l = live(
      chart,
      spec,
      poll(
        () =>
          new Promise<number>((r) => {
            answer = r;
          }),
        { every: 10 },
      ),
      { apply },
    );
    l.pause();
    answer(1);
    await vi.advanceTimersByTimeAsync(50);
    expect(apply).not.toHaveBeenCalled();
    expect(l.status).toBe('paused');
    l.resume();
    answer(2);
    await vi.advanceTimersByTimeAsync(50);
    expect(apply).toHaveBeenCalledTimes(1);
    l.stop();
  });
  it('gives up when retry is false', async () => {
    const l = live(
      make(),
      spec,
      poll(
        async () => {
          throw new Error('x');
        },
        { every: 10 },
      ),
      { apply: () => null, retry: false },
    );
    await vi.advanceTimersByTimeAsync(10);
    expect(l.status).toBe('stopped');
  });
});

describe('eventStream', () => {
  it('sends JSON events, skips a failed read, and stops with the request', async () => {
    vi.useRealTimers();
    let n = 0;
    const stop = new AbortController();
    const r = eventStream(
      () => {
        n++;
        if (n === 2) throw new Error('x');
        return { n };
      },
      { every: 50, event: 'tick', signal: stop.signal },
    );
    expect(r.headers.get('content-type')).toContain('text/event-stream');
    const reader = r.body!.getReader();
    const read = async () => new TextDecoder().decode((await reader.read()).value);
    expect(await read()).toBe('event: tick\ndata: {"n":1}\n\n');
    expect(await read()).toBe(': skipped\n\n');
    stop.abort();
    expect((await reader.read()).done).toBe(true);
    const seen = n;
    await new Promise((ok) => setTimeout(ok, 120));
    expect(n).toBe(seen);
  });
});

describe('element', () => {
  it('draws from the attribute and the property, and cleans up', () => {
    vi.useRealTimers();
    const ready = vi.fn();
    const e = document.createElement('nervure-chart') as NervureElement;
    e.addEventListener('ready', ready);
    e.setAttribute('animation', 'false');
    e.setAttribute('spec', '{"type":"gauge","value":60}');
    document.body.appendChild(e);
    expect(ready).toHaveBeenCalledTimes(1);
    expect(e.textContent).toContain('60');
    e.spec = { type: 'gauge', value: 12 };
    expect(e.textContent).toContain('12');
    e.remove();
    expect(e.querySelector('svg')).toBeNull();
  });
});
