const ease = (t: number): number => 1 - (1 - t) ** 4;

/**
 * Counts from one figure to another, then stops exactly on it. Returns how to end at once.
 * Where there is no animation frame, the last figure is written straight away.
 */
export function count(
  from: number,
  to: number,
  duration: number,
  write: (value: number) => void,
  delay = 0,
  linear = false,
): () => void {
  if (typeof requestAnimationFrame !== 'function' || !(duration > 0) || from === to) {
    write(to);
    return () => undefined;
  }
  let frame = 0;
  let start: number | null = null;
  let over = false;
  // Whole figures stay whole while they count.
  const decimals = Math.min(6, Math.max(...[from, to].map((v) => (/\.(\d+)/.exec(String(v))?.[1] ?? '').length)));
  const end = (): void => {
    if (over) return;
    over = true;
    cancelAnimationFrame(frame);
    write(to);
  };
  const step = (now: number): void => {
    if (over) return;
    start ??= now + delay;
    const t = Math.max(0, (now - start) / duration);
    if (t >= 1) {
      end();
      return;
    }
    const value = from + (to - from) * (linear ? t : ease(t));
    write(linear ? value : Number(value.toFixed(decimals)));
    frame = requestAnimationFrame(step);
  };
  write(from);
  frame = requestAnimationFrame(step);
  return end;
}
