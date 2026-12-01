export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** Squarified treemap: rectangles as close to squares as possible, in the order of decreasing values. */
export function squarify(values: number[], box: Box): Box[] {
  const total = values.reduce((a, b) => a + b, 0);
  const out: Box[] = values.map(() => ({ x: box.x, y: box.y, w: 0, h: 0 }));
  if (!(total > 0) || box.w <= 0 || box.h <= 0) return out;
  const areas = values.map((v) => (v / total) * box.w * box.h);
  let { x, y, w, h } = box;
  let i = 0;
  const worst = (from: number, to: number, side: number) => {
    let s = 0;
    let hi = 0;
    let lo = Infinity;
    for (let k = from; k < to; k++) {
      s += areas[k];
      hi = Math.max(hi, areas[k]);
      lo = Math.min(lo, areas[k]);
    }
    return Math.max((side * side * hi) / (s * s), (s * s) / (side * side * lo));
  };
  while (i < areas.length) {
    const side = Math.min(w, h);
    let j = i + 1;
    while (j < areas.length && worst(i, j + 1, side) <= worst(i, j, side)) j++;
    const sum = areas.slice(i, j).reduce((a, b) => a + b, 0);
    const depth = side > 0 ? sum / side : 0;
    let at = 0;
    for (let k = i; k < j; k++) {
      const len = depth > 0 ? areas[k] / depth : 0;
      out[k] = w >= h ? { x, y: y + at, w: depth, h: len } : { x: x + at, y, w: len, h: depth };
      at += len;
    }
    if (w >= h) {
      x += depth;
      w -= depth;
    } else {
      y += depth;
      h -= depth;
    }
    i = j;
  }
  return out;
}

export interface Circle {
  x: number;
  y: number;
  r: number;
}

/** Circles packed from the centre: each one goes to the free place nearest to it, touching two others. */
export function packCircles(radii: number[]): Circle[] {
  const placed: Circle[] = [];
  for (const r of radii) {
    if (!placed.length) {
      placed.push({ x: 0, y: 0, r });
      continue;
    }
    let best: Circle | null = null;
    let bestD = Infinity;
    const tryAt = (x: number, y: number) => {
      const d = Math.hypot(x, y) + r;
      if (d < bestD && placed.every((p) => Math.hypot(p.x - x, p.y - y) >= p.r + r - 1e-6)) {
        best = { x, y, r };
        bestD = d;
      }
    };
    for (let i = 0; i < placed.length; i++) {
      const a = placed[i];
      if (placed.length === 1) tryAt(a.x + a.r + r, a.y);
      for (let j = i + 1; j < placed.length; j++) {
        const b = placed[j];
        const A = a.r + r;
        const B = b.r + r;
        const d = Math.hypot(b.x - a.x, b.y - a.y);
        if (d > A + B || d === 0) continue;
        const u = (A * A - B * B + d * d) / (2 * d);
        const v = Math.sqrt(Math.max(0, A * A - u * u));
        const cx = a.x + (u * (b.x - a.x)) / d;
        const cy = a.y + (u * (b.y - a.y)) / d;
        tryAt(cx + (v * (b.y - a.y)) / d, cy - (v * (b.x - a.x)) / d);
        tryAt(cx - (v * (b.y - a.y)) / d, cy + (v * (b.x - a.x)) / d);
      }
    }
    placed.push(best ?? { x: Math.max(...placed.map((p) => p.x + p.r)) + r, y: 0, r });
  }
  return placed;
}
