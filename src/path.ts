type P = [number, number];
const n = (v: number): string => String(Math.round(v * 100) / 100);

/** Polyline split at gaps (`null`). */
export function linePath(points: (P | null)[]): string {
  let d = ''; let pen = false;
  for (const p of points) { if (!p) { pen = false; continue; } d += `${pen ? 'L' : 'M'}${n(p[0])} ${n(p[1])}`; pen = true; }
  return d;
}

/** Area between an upper and a lower line, one closed shape per run without gap. */
export function areaPath(top: (P | null)[], bottom: (P | null)[]): string {
  let d = ''; let run: number[] = [];
  const close = () => {
    if (run.length > 1) d += `M${run.map((i) => `${n(top[i]![0])} ${n(top[i]![1])}`).join('L')}L${run.slice().reverse().map((i) => `${n(bottom[i]![0])} ${n(bottom[i]![1])}`).join('L')}Z`;
    run = [];
  };
  top.forEach((p, i) => { if (p && bottom[i]) run.push(i); else close(); });
  close();
  return d;
}

/** Rectangle whose corners are rounded on the side away from the axis only. */
export function barPath(x: number, y: number, w: number, h: number, r: number, side: 'top' | 'bottom' | 'left' | 'right'): string {
  const q = Math.max(0, Math.min(r, w / 2, h / 2));
  const [tl, tr, br, bl] = { top: [q, q, 0, 0], right: [0, q, q, 0], bottom: [0, 0, q, q], left: [q, 0, 0, q] }[side];
  return `M${n(x + tl)} ${n(y)}H${n(x + w - tr)}A${n(tr)} ${n(tr)} 0 0 1 ${n(x + w)} ${n(y + tr)}V${n(y + h - br)}A${n(br)} ${n(br)} 0 0 1 ${n(x + w - br)} ${n(y + h)}H${n(x + bl)}A${n(bl)} ${n(bl)} 0 0 1 ${n(x)} ${n(y + h - bl)}V${n(y + tl)}A${n(tl)} ${n(tl)} 0 0 1 ${n(x + tl)} ${n(y)}Z`;
}

export const polar = (cx: number, cy: number, r: number, a: number): P => [cx + r * Math.sin(a), cy - r * Math.cos(a)];

/** Ring sector; angles in radians, clockwise from 12 o'clock. A full turn is drawn as two halves. */
export function ringPath(cx: number, cy: number, r0: number, r1: number, a0: number, a1: number): string {
  if (a1 - a0 >= Math.PI * 2 - 1e-6) { const m = (a0 + a1) / 2; return ringPath(cx, cy, r0, r1, a0, m) + ringPath(cx, cy, r0, r1, m, a1 - 1e-6); }
  const big = a1 - a0 > Math.PI ? 1 : 0;
  const [A, B, C, D] = [polar(cx, cy, r1, a0), polar(cx, cy, r1, a1), polar(cx, cy, r0, a1), polar(cx, cy, r0, a0)];
  return `M${n(A[0])} ${n(A[1])}A${n(r1)} ${n(r1)} 0 ${big} 1 ${n(B[0])} ${n(B[1])}L${n(C[0])} ${n(C[1])}${r0 > 0 ? `A${n(r0)} ${n(r0)} 0 ${big} 0 ${n(D[0])} ${n(D[1])}` : ''}Z`;
}
