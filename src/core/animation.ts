import { reducedMotion } from './dom.ts';
import type { AnimationOptions, RenderOptions } from '../types.ts';

export type Animate = (e: Element, frames: Keyframe[], duration: number, delay?: number, easing?: string) => void;
const EASING = 'cubic-bezier(.22,1,.36,1)';

/** A curve written as CSS `linear()`: points of `f` from 0 to 1. */
const sampled = (f: (t: number) => number): string =>
  `linear(${Array.from({ length: 41 }, (_, i) => Math.round(f(i / 40) * 1000) / 1000).join(',')})`;
const bounce = (t: number): number => {
  const k = 7.5625;
  if (t < 1 / 2.75) return k * t * t;
  if (t < 2 / 2.75) return k * (t -= 1.5 / 2.75) * t + 0.75;
  if (t < 2.5 / 2.75) return k * (t -= 2.25 / 2.75) * t + 0.9375;
  return k * (t -= 2.625 / 2.75) * t + 0.984375;
};
const elastic = (t: number): number =>
  t <= 0 || t >= 1 ? t : 2 ** (-10 * t) * Math.sin(((t * 10 - 0.75) * 2 * Math.PI) / 3) + 1;
const NAMED: Record<string, () => string> = { bounce: () => sampled(bounce), elastic: () => sampled(elastic) };
/** The CSS easing of a name: `bounce` and `elastic` become `linear()` curves, the rest is CSS already. */
export const easingOf = (name: string | undefined): string | undefined => NAMED[name ?? '']?.() ?? name;

/** What the caller asked for, or `null` when nothing must move. */
export function motion(options: RenderOptions, force = false): AnimationOptions | null {
  const wanted = options.animation ?? options.animate ?? true;
  if (wanted === false || (reducedMotion() && !force)) return null;
  return wanted === true ? {} : wanted;
}

/** The `animate` given to charts: they ask for their own timing, the options bend it. */
export function animator(o: AnimationOptions | null): Animate {
  if (!o) return () => undefined;
  const speed = o.speed && o.speed > 0 ? o.speed : 1;
  const wanted = easingOf(o.easing);
  return (e, frames, duration, delay = 0, easing = EASING) => {
    if (typeof e.animate !== 'function') return; // the final state is already drawn
    const shown = o.effect === 'fade' ? [{ opacity: 0 }, { opacity: 1 }] : frames;
    const timing = {
      duration: (o.duration ?? duration) / speed,
      delay: (o.delay ?? 0) + (o.stagger === false ? 0 : delay / speed),
      fill: 'backwards' as const,
    };
    try {
      e.animate(shown, { ...timing, easing: wanted ?? easing });
    } catch {
      e.animate(shown, { ...timing, easing }); // a browser without `linear()`, or an easing it does not read
    }
  };
}

const inside = (root: Element): Animation[] =>
  typeof root.getAnimations === 'function' ? root.getAnimations({ subtree: true }) : [];

/**
 * `loop`: plays again once every movement has ended, after a pause. Movements without end are not waited for.
 * Returns what stops it.
 */
export function replay(root: Element, again: () => void, pause = 900): () => void {
  let timer: ReturnType<typeof setTimeout> | undefined;
  let stopped = false;
  const ends = inside(root)
    .filter((a) => a.effect?.getTiming().iterations !== Infinity)
    .map((a) => a.finished);
  void Promise.allSettled(ends).then(() => {
    if (!stopped) timer = setTimeout(again, pause);
  });
  return () => {
    stopped = true;
    clearTimeout(timer);
  };
}

export const finishAnimations = (root: Element): void => {
  inside(root).forEach((a) => {
    if (a.effect?.getTiming().iterations === Infinity) a.cancel();
    else a.finish();
  });
};

/** Calls `action` once, when `e` is first seen. */
export function whenVisible(e: Element, action: () => void): () => void {
  if (typeof IntersectionObserver !== 'function') {
    action();
    return () => undefined;
  }
  const observer = new IntersectionObserver(
    (entries) => {
      if (entries.some((x) => x.isIntersecting)) {
        observer.disconnect();
        action();
      }
    },
    { threshold: 0.2 },
  );
  observer.observe(e);
  return () => {
    observer.disconnect();
  };
}

/** Movement that never ends (a flow in a pipe); nothing when the reader wants no motion. */
export function looper(o: AnimationOptions | null): (e: Element, frames: Keyframe[], duration: number) => void {
  return (e, frames, duration) => {
    if (o && typeof e.animate === 'function')
      e.animate(frames, {
        duration: duration / (o.speed && o.speed > 0 ? o.speed : 1),
        iterations: Infinity,
        easing: 'linear',
      });
  };
}
