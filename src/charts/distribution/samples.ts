import type { Ctx } from '../../core/context.ts';
import type { Cell } from '../../core/registry.ts';
import type { Sample } from '../../specs/distribution.ts';

export const clean = (c: Ctx, data: Sample[]) =>
  data.map((d, i) => ({ ...d, values: d.values.filter(Number.isFinite), color: c.color(d.name, d.color, i) }));
export const sampleText = (s: { data: Sample[] }): string =>
  s.data.map((d) => `${d.name} (${d.values.length})`).join(', ');
export const sampleTable = (s: { data: Sample[] }): Cell[][] => [
  ['Name', 'Value'],
  ...s.data.flatMap((d) => d.values.map((v): Cell[] => [d.name, v])),
];
