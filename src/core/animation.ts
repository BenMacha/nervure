import { reducedMotion } from './dom.ts';
import type { AnimationOptions, RenderOptions } from '../types.ts';

export type Animate = (e: Element, frames: Keyframe[], duration: number, delay?: number, easing?: string) => void;
const EASING = 'cubic-bezier(.22,1,.36,1)';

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
  return (e, frames, duration, delay = 0, easing = EASING) => {
    if (typeof e.animate !== 'function') return; // the final state is already drawn
    const shown = o.effect === 'fade' ? [{ opacity: 0 }, { opacity: 1 }] : frames;
    e.animate(shown, {
      duration: (o.duration ?? duration) / speed,
      delay: (o.delay ?? 0) + (o.stagger === false ? 0 : delay / speed),
      easing: o.easing ?? easing,
      fill: 'backwards',
    });
  };
}

const inside = (root: Element): Animation[] =>
  typeof root.getAnimations === 'function' ? root.getAnimations({ subtree: true }) : [];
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
