/** The families the icons are sorted in. */
export type Category =
  | 'ui'
  | 'text'
  | 'charts'
  | 'business'
  | 'realestate'
  | 'facilities'
  | 'weather'
  | 'transport'
  | 'traffic'
  | 'places'
  | 'communication'
  | 'people'
  | 'workplace'
  | 'education'
  | 'status'
  | 'files'
  | 'tools'
  | 'dev'
  | 'infra'
  | 'flow'
  | 'commerce'
  | 'finance'
  | 'health'
  | 'food'
  | 'nature'
  | 'sport'
  | 'media'
  | 'events'
  | 'security';

/**
 * The motion an icon plays after it is drawn, or on hover, click or loop.
 * `draw` redraws the whole icon; `write` redraws only its marked strokes.
 */
export type Motion =
  | 'draw'
  | 'write'
  | 'ring'
  | 'beat'
  | 'spin'
  | 'drop'
  | 'rise'
  | 'grow'
  | 'fall'
  | 'flow'
  | 'fill'
  | 'scan'
  | 'pulse'
  | 'swing'
  | 'shake'
  | 'blink'
  | 'float'
  | 'flicker'
  | 'flash'
  | 'flip'
  | 'send'
  | 'nudge'
  | 'pop'
  | 'bounce'
  | 'tilt'
  | 'lid';

/** Direction of `nudge` and `send`. */
export type Direction = 'u' | 'd' | 'l' | 'r' | 'ur' | 'ul' | 'dr' | 'dl';

/**
 * One icon, drawn on a 24 x 24 grid.
 *
 * Each shape is a string: optional flags, then a path (`M...`), a circle (`o cx cy r`),
 * a rectangle (`r x y width height radius`) or an ellipse (`e cx cy rx ry`).
 *
 * Flags: `*` area filled in the duo and colour colourings, `!` accent stroke in the duo colouring,
 * `#` solid shape (no stroke), `%` faint shape, `~` part of the moving group,
 * `^` moves on its own, one after the other, `1` to `4` tint of the shape in the colour colouring
 * (without it: tint 1 for strokes, 2 for accent strokes, 3 for areas).
 */
export interface IconDef {
  readonly name: string;
  readonly category: Category;
  readonly tags: readonly string[];
  readonly motion: Motion;
  /** Pivot of the motion, in grid units ("12 3"). Defaults to the centre. */
  readonly origin?: string;
  readonly dir?: Direction;
  readonly shapes: readonly string[];
  /** The four tints of the colour colouring: outline, accent, area, detail. Defaults to the palette of its family. */
  readonly colors?: readonly string[];
}

/**
 * `mono`: one colour, `currentColor`. `duo`: areas tinted and marks in the accent colour, two colours to play on.
 * `color`: up to four tints per icon (`--nv-icon-c1` to `--nv-icon-c4`), its own palette by default.
 */
export type Variant = 'mono' | 'duo' | 'color';

/** When the icon moves. */
export type Trigger = 'none' | 'load' | 'hover' | 'loop' | 'click';

export interface IconOptions {
  /** Width and height: a number of pixels or a CSS length. Default 24. */
  size?: number | string;
  /** Stroke colour (CSS `color`). Default `currentColor`. */
  color?: string;
  /** Accent colour of the duo colouring (`--nv-icon-accent`). */
  accent?: string;
  /** Fill of the areas in the duo colouring (`--nv-icon-fill`). */
  fill?: string;
  /** Default `mono`. */
  variant?: Variant;
  /** Tints of the colour colouring, in order (`--nv-icon-c1` to `--nv-icon-c4`); missing ones keep the icon's own. */
  colors?: readonly string[];
  /** Default `none`. */
  animate?: Trigger;
  /** In grid units. Default 2. */
  strokeWidth?: number;
  /** Accessible name. Without it the icon is decorative (`aria-hidden`). */
  title?: string;
  /** Extra classes on the `<svg>`. */
  class?: string;
  /** `iconSvg` only: add the animation stylesheet inside the `<svg>`. Default false. */
  css?: boolean;
}

/** How an icon moves: what the pages and the tools say about it. */
export interface IconTiming {
  readonly motion: Motion;
  /** Length of one play of the motion, ms (`load`, `hover`, `click`). */
  readonly duration: number;
  /** Length of one turn of the `loop` trigger, rest included, ms. */
  readonly loop: number;
  /** The moving shapes come in (they are hidden before) rather than move in place. */
  readonly enters: boolean;
  /** The loop turns at a steady speed, without a rest. */
  readonly steady: boolean;
}
