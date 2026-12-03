import type { IconDef, IconTiming, Motion } from './types.ts';

interface MotionSpec {
  /** Keyframes, in percents only, ending on the resting state. */
  readonly k: string;
  /** Duration, ms. */
  readonly t: number;
  /** Turns around the box of the moving shape (`fill-box`) instead of a point of the grid. */
  readonly box?: string;
  /** Starts hidden: the moving shapes are not drawn in, they come in. */
  readonly enter?: true;
  /** Loops without a pause, at a steady speed. */
  readonly steady?: true;
  /** Default values of the custom properties it reads. */
  readonly vars?: string;
}

const N = 'transform:none';

/** The motions, by name. Every one ends where it started: the resting icon is the last frame. */
export const MOTIONS: Readonly<Record<Exclude<Motion, 'draw' | 'write'>, MotionSpec>> = {
  ring: {
    k: `0%,100%{${N}}10%{transform:rotate(14deg)}25%{transform:rotate(-12deg)}40%{transform:rotate(8deg)}55%{transform:rotate(-5deg)}70%{transform:rotate(2deg)}`,
    t: 1000,
  },
  beat: {
    k: `0%,100%{${N}}15%{transform:scale(1.16)}30%{transform:scale(.96)}45%{transform:scale(1.1)}65%{${N}}`,
    t: 900,
    box: '50% 55%',
  },
  spin: { k: `0%{${N}}100%{transform:rotate(360deg)}`, t: 1000, steady: true },
  drop: {
    k: `0%{transform:translateY(-6px);opacity:0}40%{opacity:1}62%{transform:translateY(1.2px)}80%{transform:translateY(-.4px)}100%{${N}}`,
    t: 750,
    enter: true,
  },
  rise: {
    k: `0%{transform:translateY(6px);opacity:0}40%{opacity:1}62%{transform:translateY(-1.2px)}80%{transform:translateY(.4px)}100%{${N}}`,
    t: 750,
    enter: true,
  },
  grow: { k: `0%{transform:scaleY(0)}70%{transform:scaleY(1.08)}100%{${N}}`, t: 650, box: '50% 100%', enter: true },
  fall: { k: `0%{transform:translateY(-4px);opacity:0}50%{opacity:1}100%{${N}}`, t: 650, enter: true },
  flow: { k: `0%{transform:translateX(-5px);opacity:0}60%{opacity:1}100%{${N}}`, t: 700, enter: true },
  fill: { k: `0%{transform:scaleX(0)}100%{${N}}`, t: 900, box: '0 50%', enter: true },
  scan: {
    k: `0%,100%{${N}}25%{transform:translate(-2px,-1.5px)}60%{transform:translate(2px,1px)}`,
    t: 1100,
  },
  pulse: { k: `0%,100%{${N};opacity:1}40%{transform:scale(1.18);opacity:.75}`, t: 750, box: '50% 50%' },
  swing: {
    k: `0%,100%{${N}}20%{transform:rotate(-11deg)}45%{transform:rotate(8deg)}70%{transform:rotate(-3deg)}`,
    t: 1000,
  },
  shake: {
    k: `0%,100%{${N}}15%,55%{transform:translateX(-1.5px)}35%,75%{transform:translateX(1.5px)}`,
    t: 600,
  },
  blink: { k: `0%,100%{${N}}35%,50%{transform:scaleY(.08)}`, t: 600 },
  float: {
    k: `0%,100%{${N}}35%{transform:translate(1.5px,-1px)}70%{transform:translate(-1px,.5px)}`,
    t: 1600,
  },
  flicker: {
    k: `0%,100%{${N}}20%{transform:scale(.93,1.08)}45%{transform:scale(1.05,.95)}70%{transform:scale(.97,1.04)}`,
    t: 1000,
    box: '50% 100%',
  },
  flash: { k: `0%,100%{opacity:1}15%,45%{opacity:.15}30%{opacity:1}`, t: 800 },
  flip: { k: `0%,100%{${N}}25%,75%{transform:scaleX(.08)}50%{transform:scaleX(-1)}`, t: 1000, box: '50% 50%' },
  send: {
    k: `0%,100%{${N};opacity:1}40%{transform:translate(calc(var(--dx)*7px),calc(var(--dy)*7px));opacity:0}41%{transform:translate(calc(var(--dx)*-7px),calc(var(--dy)*-7px));opacity:0}`,
    t: 950,
    vars: '--dx:1;--dy:-1;',
  },
  nudge: {
    k: `0%,100%{${N}}40%{transform:translate(calc(var(--dx)*3px),calc(var(--dy)*3px))}`,
    t: 650,
    vars: '--dx:1;--dy:0;',
  },
  pop: {
    k: `0%{transform:scale(0);opacity:0}60%{transform:scale(1.18);opacity:1}100%{${N}}`,
    t: 520,
    box: '50% 50%',
    enter: true,
  },
  bounce: {
    k: `0%,100%{${N}}30%{transform:translateY(-3.5px)}55%{${N}}72%{transform:translateY(-1.2px)}`,
    t: 900,
  },
  tilt: { k: `0%,100%{${N}}35%,65%{transform:rotate(var(--r,-30deg))}`, t: 1100 },
  lid: { k: `0%,100%{${N}}30%,60%{transform:translateY(-1.5px) rotate(-14deg)}`, t: 950 },
};

/** Motions whose shapes come in rather than move: they are not drawn in first. */
export const entering = (motion: Motion): boolean =>
  motion === 'write' || (motion !== 'draw' && MOTIONS[motion].enter === true);

const EASE = 'cubic-bezier(.34,.7,.3,1)';
/** A loop plays the motion in the first 60 % and rests for the rest. */
const REST = 0.6;
const squeeze = (k: string): string =>
  k.replace(/(\d+(?:\.\d+)?)%/g, (_, p: string) => `${Math.round(Number(p) * REST * 10) / 10}%`);

const LOAD = '.nvi[data-animate=load]';
const LOOP = '.nvi[data-animate=loop]';
const HOVER = ['.nvi[data-animate=hover]:hover', '.nv-icon-trigger:hover .nvi[data-animate=hover]'];
const CLICK = '.nvi.nvi-on[data-animate=click]';
const ON = [...HOVER, CLICK];
const all = (prefixes: readonly string[], child: string): string => prefixes.map((p) => `${p} ${child}`).join(',');

const DRAW = `@keyframes nvi-draw{0%{stroke-dasharray:1 2;stroke-dashoffset:1.001;fill-opacity:0;stroke-opacity:0}10%{stroke-opacity:1}55%{fill-opacity:0}100%{stroke-dasharray:1 2;stroke-dashoffset:0;fill-opacity:1}}@keyframes nvi-draw-l{0%{stroke-dasharray:1 2;stroke-dashoffset:1.001;fill-opacity:0;stroke-opacity:0;opacity:1}4%{stroke-opacity:1}30%{stroke-dasharray:1 2;stroke-dashoffset:0;fill-opacity:1}88%{opacity:1}100%{opacity:0}}@keyframes nvi-dot{0%{transform:scale(0);opacity:0}100%{${N}}}`;

const build = (): string => {
  const rules: string[] = [
    'nv-icon{display:inline-block;line-height:0;vertical-align:middle}',
    '.nvi{flex-shrink:0}',
    '.nvi-m{transform-box:view-box;transform-origin:12px 12px}',
    '.nvi-p{transform-box:fill-box;transform-origin:50% 50%}',
    DRAW,
    // Draw in, on load and at the start of a loop
    `${all([LOAD, LOOP], '.nvi-d')}{animation:nvi-draw .7s cubic-bezier(.45,0,.2,1) calc(var(--i,0)*60ms) backwards}`,
    `${all([LOAD, LOOP], '.nvi-p')}{animation:nvi-dot .4s ${EASE} calc(var(--i,0)*60ms + .25s) backwards}`,
    // Icons whose motion is the drawing itself draw again on hover and click, and draw in loop
    `${all(
      ON.map((s) => s.replace('.nvi', '.nvi.nvi-x')),
      '.nvi-d',
    )}{animation:nvi-draw .7s cubic-bezier(.45,0,.2,1) calc(var(--i,0)*60ms) backwards}`,
    `.nvi.nvi-x[data-animate=loop] .nvi-d{animation:nvi-draw-l 2.6s cubic-bezier(.45,0,.2,1) calc(var(--i,0)*60ms) infinite backwards}`,
    // `write`: the marked strokes draw again
    `${all([LOAD], '.nvi-write>*')}{animation:nvi-draw .8s cubic-bezier(.45,0,.2,1) calc(var(--nvi-w,0s) + var(--n,0)*110ms) backwards}`,
    `${all(ON, '.nvi-write>*')}{animation:nvi-draw .8s cubic-bezier(.45,0,.2,1) calc(var(--n,0)*110ms) backwards}`,
    `${LOOP} .nvi-write>*{animation:nvi-draw-l 2.6s cubic-bezier(.45,0,.2,1) calc(var(--nvi-w,0s) + var(--n,0)*110ms) infinite backwards}`,
  ];
  for (const [name, m] of Object.entries(MOTIONS)) {
    rules.push(`@keyframes nvi-${name}{${m.k}}`);
    if (!m.steady) rules.push(`@keyframes nvi-${name}-l{${squeeze(m.k)}}`);
    const box = m.box ? `transform-box:fill-box;transform-origin:${m.box};` : '';
    const loop = m.steady ? `nvi-${name} ${m.t * 1.2}ms linear` : `nvi-${name}-l ${Math.round(m.t / REST)}ms ${EASE}`;
    const fill = m.enter ? 'both' : 'none';
    rules.push(
      `.nvi-${name}{${box}${m.vars ?? ''}--nvi-k:nvi-${name};--nvi-t:${m.t}ms;--nvi-l:${loop};--nvi-f:${fill}}`,
    );
  }
  rules.push(
    `${all([LOAD], '.nvi-m')}{animation:var(--nvi-k) var(--nvi-t) ${EASE} calc(var(--nvi-w,0s) + var(--n,0)*110ms) var(--nvi-f)}`,
    `${all(ON, '.nvi-m')}{animation:var(--nvi-k) var(--nvi-t) ${EASE} calc(var(--n,0)*110ms) var(--nvi-f)}`,
    `${LOOP} .nvi-m{animation:var(--nvi-l) calc(var(--nvi-w,0s) + var(--n,0)*110ms) infinite var(--nvi-f)}`,
    // `write` moves its strokes, not its group
    '.nvi .nvi-write{animation:none!important}',
    // Readers who ask for less motion get the finished icon, at once
    '@media (prefers-reduced-motion:reduce){.nvi,.nvi *{animation:none!important}}',
  );
  return rules.join('');
};

/** The stylesheet of the animations: added once per document by `icon()`, or by hand with `iconSvg()`. */
export const iconCss: string = build();

/**
 * How long an icon moves. `draw` and `write` draw their strokes one after the other (60 ms apart, 0.7 s each);
 * the others play their motion once on load, hover and click, and over and over with `loop`.
 */
export function timing(def: IconDef): IconTiming {
  const strokes = Math.min(def.shapes.length, 9);
  if (def.motion === 'draw' || def.motion === 'write') {
    const marked =
      def.motion === 'write'
        ? Math.max(1, def.shapes.filter((s) => /[~^]/.test(/^[*!#%~^1-4]*/.exec(s)?.[0] ?? '')).length)
        : strokes;
    const duration = def.motion === 'write' ? 800 + (marked - 1) * 110 : 700 + (strokes - 1) * 60;
    return { motion: def.motion, duration, loop: 2600, enters: false, steady: false };
  }
  const m = MOTIONS[def.motion];
  return {
    motion: def.motion,
    duration: m.t,
    loop: m.steady ? Math.round(m.t * 1.2) : Math.round(m.t / REST),
    enters: m.enter === true,
    steady: m.steady === true,
  };
}
