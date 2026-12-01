type P = [number, number];
const n = (v: number): string => String(Math.round(v * 100) / 100);

/** Polyline split at gaps (`null`). */
export function linePath(points: (P | null)[]): string {
  let d = '';
  let pen = false;
  for (const p of points) {
    if (!p) {
      pen = false;
      continue;
    }
    d += `${pen ? 'L' : 'M'}${n(p[0])} ${n(p[1])}`;
    pen = true;
  }
  return d;
}

/** Area between an upper and a lower line, one closed shape per run without gap. */
export function areaPath(top: (P | null)[], bottom: (P | null)[], curve: Curve = 'linear'): string {
  let d = '';
  let run: number[] = [];
  const close = () => {
    if (run.length > 1)
      d += `${curvePath(
        run.map((i) => top[i]),
        curve,
      )}L${curvePath(
        run
          .slice()
          .reverse()
          .map((i) => bottom[i]),
        curve,
      ).slice(1)}Z`;
    run = [];
  };
  top.forEach((p, i) => {
    if (p && bottom[i]) run.push(i);
    else close();
  });
  close();
  return d;
}

/** Rectangle whose corners are rounded on the side away from the axis only. */
export function barPath(
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  side: 'top' | 'bottom' | 'left' | 'right',
): string {
  const q = Math.max(0, Math.min(r, w / 2, h / 2));
  const [tl, tr, br, bl] = { top: [q, q, 0, 0], right: [0, q, q, 0], bottom: [0, 0, q, q], left: [q, 0, 0, q] }[side];
  return `M${n(x + tl)} ${n(y)}H${n(x + w - tr)}A${n(tr)} ${n(tr)} 0 0 1 ${n(x + w)} ${n(y + tr)}V${n(y + h - br)}A${n(br)} ${n(br)} 0 0 1 ${n(x + w - br)} ${n(y + h)}H${n(x + bl)}A${n(bl)} ${n(bl)} 0 0 1 ${n(x)} ${n(y + h - bl)}V${n(y + tl)}A${n(tl)} ${n(tl)} 0 0 1 ${n(x + tl)} ${n(y)}Z`;
}

export const polar = (cx: number, cy: number, r: number, a: number): P => [cx + r * Math.sin(a), cy - r * Math.cos(a)];

/** Ring sector; angles in radians, clockwise from 12 o'clock. A full turn is drawn as two halves. */
export function ringPath(cx: number, cy: number, r0: number, r1: number, a0: number, a1: number): string {
  if (a1 - a0 >= Math.PI * 2 - 1e-6) {
    const m = (a0 + a1) / 2;
    return ringPath(cx, cy, r0, r1, a0, m) + ringPath(cx, cy, r0, r1, m, a1 - 1e-6);
  }
  const big = a1 - a0 > Math.PI ? 1 : 0;
  const [A, B, C, D] = [polar(cx, cy, r1, a0), polar(cx, cy, r1, a1), polar(cx, cy, r0, a1), polar(cx, cy, r0, a0)];
  return `M${n(A[0])} ${n(A[1])}A${n(r1)} ${n(r1)} 0 ${big} 1 ${n(B[0])} ${n(B[1])}L${n(C[0])} ${n(C[1])}${r0 > 0 ? `A${n(r0)} ${n(r0)} 0 ${big} 0 ${n(D[0])} ${n(D[1])}` : ''}Z`;
}

export type Curve = 'linear' | 'smooth' | 'step';

/** Slopes of a monotone cubic (Fritsch-Carlson): smooth, without going past the points. */
function slopes(p: P[]): number[] {
  const n = p.length;
  const d = p.slice(1).map((b, i) => (b[1] - p[i][1]) / (b[0] - p[i][0] || 1));
  return p.map((_, i) => {
    if (i === 0) return d[0];
    if (i === n - 1) return d[n - 2];
    if (d[i - 1] * d[i] <= 0) return 0;
    const a = p[i][0] - p[i - 1][0];
    const b = p[i + 1][0] - p[i][0];
    return (3 * (a + b)) / ((2 * b + a) / d[i - 1] + (b + 2 * a) / d[i]);
  });
}

/** Line with the requested curve; gaps cut it. */
export function curvePath(points: (P | null)[], curve: Curve = 'linear'): string {
  if (curve === 'linear') return linePath(points);
  let d = '';
  let run: P[] = [];
  const close = () => {
    if (run.length) d += `M${n(run[0][0])} ${n(run[0][1])}`;
    const m = curve === 'smooth' && run.length > 1 ? slopes(run) : [];
    run.slice(1).forEach((b, i) => {
      const a = run[i];
      const t = (b[0] - a[0]) / 3;
      d +=
        curve === 'step'
          ? `H${n((a[0] + b[0]) / 2)}V${n(b[1])}H${n(b[0])}`
          : `C${n(a[0] + t)} ${n(a[1] + m[i] * t)} ${n(b[0] - t)} ${n(b[1] - m[i + 1] * t)} ${n(b[0])} ${n(b[1])}`;
    });
    run = [];
  };
  for (const p of points) {
    if (p) run.push(p);
    else close();
  }
  close();
  return d;
}
