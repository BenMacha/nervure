export interface Body {
  x: number;
  y: number;
  r: number;
}

/** Spreads the nodes of a graph. No chance involved: the same data gives the same drawing. */
export function forceLayout(
  radii: number[],
  links: { a: number; b: number }[],
  w: number,
  h: number,
  steps = 260,
): Body[] {
  const n = radii.length;
  const ideal = Math.sqrt((w * h) / Math.max(1, n)) * 0.75;
  const bodies: Body[] = radii.map((r, i) => {
    const a = i * 2.399963;
    const d = Math.sqrt((i + 0.5) / n) * Math.min(w, h) * 0.42;
    return { x: w / 2 + d * Math.cos(a), y: h / 2 + d * Math.sin(a), r };
  });
  for (let step = 0; step < steps; step++) {
    const heat = (1 - step / steps) * ideal * 0.12;
    const move = bodies.map(() => [0, 0]);
    const push = (i: number, j: number, f: number) => {
      const dx = bodies[i].x - bodies[j].x;
      const dy = bodies[i].y - bodies[j].y;
      const d = Math.hypot(dx, dy) || 0.01;
      move[i][0] += (dx / d) * f;
      move[i][1] += (dy / d) * f;
      move[j][0] -= (dx / d) * f;
      move[j][1] -= (dy / d) * f;
    };
    for (let i = 0; i < n; i++)
      for (let j = i + 1; j < n; j++) {
        const d = Math.hypot(bodies[i].x - bodies[j].x, bodies[i].y - bodies[j].y);
        push(i, j, (ideal * ideal) / Math.max(d, 4) + Math.max(0, bodies[i].r + bodies[j].r + 8 - d) * 6);
      }
    links.forEach(({ a, b }) => {
      if (a !== b) push(a, b, -(Math.hypot(bodies[a].x - bodies[b].x, bodies[a].y - bodies[b].y) ** 2) / ideal);
    });
    bodies.forEach((p, i) => {
      const fx = move[i][0] + (w / 2 - p.x) * 0.6;
      const fy = move[i][1] + (h / 2 - p.y) * 0.6;
      const f = Math.hypot(fx, fy) || 1;
      const k = Math.min(f, heat) / f;
      p.x = Math.max(p.r + 2, Math.min(w - p.r - 2, p.x + fx * k));
      p.y = Math.max(p.r + 2, Math.min(h - p.r - 2, p.y + fy * k));
    });
  }
  return bodies;
}
