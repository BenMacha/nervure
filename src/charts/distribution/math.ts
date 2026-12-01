/** Small statistics shared by the distribution charts. */

const horner = (k: number[], x: number) => k.reduce((t, a) => t * x + a, 0);

/** Value at a share `p` of a sorted sample, between two values if needed. */
export function quantile(sorted: number[], p: number): number {
  if (!sorted.length) return 0;
  const i = (sorted.length - 1) * Math.max(0, Math.min(1, p));
  const k = Math.floor(i);
  return sorted[k] + (sorted[Math.min(k + 1, sorted.length - 1)] - sorted[k]) * (i - k);
}
export const mean = (v: number[]): number => (v.length ? v.reduce((t, x) => t + x, 0) / v.length : 0);
export const deviation = (v: number[]): number => {
  const m = mean(v);
  return Math.sqrt(mean(v.map((x) => (x - m) ** 2)));
};

/** Inverse of the standard normal distribution (rational approximation, error below 1e-9). */
export function normalQuantile(p: number): number {
  const q = Math.max(1e-12, Math.min(1 - 1e-12, p));
  if (q > 0.02425 && q < 0.97575) {
    const r = (q - 0.5) ** 2;
    return (
      ((q - 0.5) *
        horner(
          [
            -39.69683028665376, 220.9460984245205, -275.9285104469687, 138.357751867269, -30.66479806614716,
            2.506628277459239,
          ],
          r,
        )) /
      horner([-54.47609879822406, 161.5858368580409, -155.6989798598866, 66.80131188771972, -13.28068155288572, 1], r)
    );
  }
  const t = Math.sqrt(-2 * Math.log(Math.min(q, 1 - q)));
  const x =
    horner(
      [
        -0.007784894002430293, -0.3223964580411365, -2.400758277161838, -2.549732539343734, 4.374664141464968,
        2.938163982698783,
      ],
      t,
    ) / horner([0.007784695709041462, 0.3224671290700398, 2.445134137142996, 3.754408661907416, 1], t);
  return q < 0.5 ? x : -x;
}

/** Student quantile, from the normal one (Cornish-Fisher); close enough for a band. */
export function tQuantile(p: number, df: number): number {
  const z = normalQuantile(p);
  const d = Math.max(1, df);
  return z + (z ** 3 + z) / (4 * d) + (5 * z ** 5 + 16 * z ** 3 + 3 * z) / (96 * d * d);
}

/** Bandwidth of a Gaussian kernel (Silverman's rule). */
export const bandwidth = (v: number[]): number => 1.06 * (deviation(v) || 1) * Math.max(1, v.length) ** -0.2;

/** Kernel density of a sample at each of `at`. */
export function kde(sample: number[], at: number[], h = bandwidth(sample)): number[] {
  const n = sample.length;
  return at.map((x) =>
    n ? sample.reduce((t, v) => t + Math.exp(-0.5 * ((x - v) / h) ** 2), 0) / (n * h * Math.sqrt(2 * Math.PI)) : 0,
  );
}

/** Same number in [-1, 1] for the same index: points that do not move between drawings. */
export const jitter = (i: number, k = 0): number => {
  const s = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453;
  return (s - Math.floor(s)) * 2 - 1;
};

function invert(m: number[][]): number[][] | null {
  const n = m.length;
  const a = m.map((r, i) => [...r, ...r.map((_, j) => (i === j ? 1 : 0))]);
  for (let i = 0; i < n; i++) {
    let p = i;
    for (let k = i + 1; k < n; k++) if (Math.abs(a[k][i]) > Math.abs(a[p][i])) p = k;
    if (Math.abs(a[p][i]) < 1e-10) return null;
    [a[i], a[p]] = [a[p], a[i]];
    const v = a[i][i];
    a[i] = a[i].map((x) => x / v);
    for (let k = 0; k < n; k++) {
      const f = a[k][i];
      if (k !== i) a[k] = a[k].map((x, j) => x - f * a[i][j]);
    }
  }
  return a.map((r) => r.slice(n));
}

export interface Fit {
  /** Coefficients of 1, x, x² in the units of the data. */
  coef: number[];
  r2: number;
  predict: (x: number) => number;
  /** Half width of the confidence band of the line at x. */
  margin: (x: number) => number;
}
/** Least squares line (degree 1) or parabola (degree 2); `null` without enough distinct x. */
export function fitLine(points: { x: number; y: number }[], degree: 1 | 2 = 1, level = 0.95): Fit | null {
  const n = points.length;
  const k = degree + 1;
  if (n < k) return null;
  const mx = mean(points.map((p) => p.x));
  const sx = deviation(points.map((p) => p.x)) || 1;
  const row = (x: number) => Array.from({ length: k }, (_, j) => ((x - mx) / sx) ** j);
  const X = points.map((p) => row(p.x));
  const inv = invert(
    Array.from({ length: k }, (_, i) => Array.from({ length: k }, (_, j) => X.reduce((t, r) => t + r[i] * r[j], 0))),
  );
  if (!inv) return degree === 2 ? fitLine(points, 1, level) : null;
  const xty = Array.from({ length: k }, (_, i) => X.reduce((t, r, m) => t + r[i] * points[m].y, 0));
  const b = inv.map((r) => r.reduce((t, v, j) => t + v * xty[j], 0));
  const predict = (x: number) => row(x).reduce((t, v, j) => t + v * b[j], 0);
  const my = mean(points.map((p) => p.y));
  const sse = points.reduce((t, p) => t + (p.y - predict(p.x)) ** 2, 0);
  const sst = points.reduce((t, p) => t + (p.y - my) ** 2, 0);
  const s2 = n > k ? sse / (n - k) : 0;
  const t = tQuantile(0.5 + level / 2, n - k);
  // Back to the units of the data: (x - m) / s expanded.
  const coef =
    degree === 1
      ? [b[0] - (b[1] * mx) / sx, b[1] / sx]
      : [
          b[0] - (b[1] * mx) / sx + (b[2] * mx * mx) / (sx * sx),
          b[1] / sx - (2 * b[2] * mx) / (sx * sx),
          b[2] / (sx * sx),
        ];
  return {
    coef,
    r2: sst ? Math.max(0, 1 - sse / sst) : 1,
    predict,
    margin: (x) => {
      const v = row(x);
      return (
        t * Math.sqrt(Math.max(0, s2 * v.reduce((a, vi, i) => a + vi * inv[i].reduce((c, w, j) => c + w * v[j], 0), 0)))
      );
    },
  };
}

/** Segments where a grid of values crosses `level` (marching squares), in grid units. */
export function isolines(g: number[][], level: number): [number, number, number, number][] {
  const out: [number, number, number, number][] = [];
  const corner = [
    [0, 0],
    [1, 0],
    [1, 1],
    [0, 1],
  ];
  for (let j = 0; j + 1 < g.length; j++)
    for (let i = 0; i + 1 < g[j].length; i++) {
      const v = [g[j][i], g[j][i + 1], g[j + 1][i + 1], g[j + 1][i]];
      const up = v.map((x) => x >= level);
      const cut = [0, 1, 2, 3].map((a) => {
        const b = (a + 1) % 4;
        if (up[a] === up[b]) return null;
        const f = (level - v[a]) / (v[b] - v[a]);
        return [
          i + corner[a][0] + (corner[b][0] - corner[a][0]) * f,
          j + corner[a][1] + (corner[b][1] - corner[a][1]) * f,
        ];
      });
      const at = cut.filter((p): p is number[] => !!p);
      if (at.length === 2) out.push([at[0][0], at[0][1], at[1][0], at[1][1]]);
      else if (at.length === 4) {
        // Saddle: the middle of the cell decides which corners are joined.
        const [t, r, b, l] = cut as number[][];
        const pairs =
          mean(v) >= level === up[0]
            ? [
                [t, r],
                [b, l],
              ]
            : [
                [l, t],
                [r, b],
              ];
        pairs.forEach(([p, q]) => out.push([p[0], p[1], q[0], q[1]]));
      }
    }
  return out;
}
