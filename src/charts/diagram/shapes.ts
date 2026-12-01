import type { FlowShape } from '../../specs/diagram.ts';

/** Outline of a flowchart box centred on (x, y). */
export function shapePath(shape: FlowShape, x: number, y: number, w: number, h: number): string {
  const [a, b] = [w / 2, h / 2];
  switch (shape) {
    case 'diamond':
      return `M${x} ${y - b}L${x + a} ${y}L${x} ${y + b}L${x - a} ${y}Z`;
    case 'round':
      return `M${x - a + b} ${y - b}H${x + a - b}A${b} ${b} 0 0 1 ${x + a - b} ${y + b}H${x - a + b}A${b} ${b} 0 0 1 ${x - a + b} ${y - b}Z`;
    case 'circle':
      return `M${x - a} ${y}A${a} ${b} 0 1 1 ${x + a} ${y}A${a} ${b} 0 1 1 ${x - a} ${y}Z`;
    case 'data':
      return `M${x - a + b * 0.6} ${y - b}H${x + a}L${x + a - b * 0.6} ${y + b}H${x - a}Z`;
    case 'hexagon':
      return `M${x - a} ${y}L${x - a + b * 0.6} ${y - b}H${x + a - b * 0.6}L${x + a} ${y}L${x + a - b * 0.6} ${y + b}H${x - a + b * 0.6}Z`;
    default:
      return `M${x - a + 5} ${y - b}H${x + a - 5}Q${x + a} ${y - b} ${x + a} ${y - b + 5}V${y + b - 5}Q${x + a} ${y + b} ${x + a - 5} ${y + b}H${x - a + 5}Q${x - a} ${y + b} ${x - a} ${y + b - 5}V${y - b + 5}Q${x - a} ${y - b} ${x - a + 5} ${y - b}Z`;
  }
}
