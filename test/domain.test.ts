import { describe, expect, it } from 'vitest';
import { places } from '../src/charts/domain/pitch.ts';
import { hemicycle } from '../src/charts/domain/parliament.ts';
import { trackPoints } from '../src/charts/domain/circuit.ts';

describe('domains', () => {
  it('places eleven players inside the ground', () => {
    for (const f of ['4-3-3', '4-2-3-1', '5-3-2']) {
      const p = places(f);
      expect(p).toHaveLength(11);
      p.flat().forEach((v) => {
        expect(v).toBeGreaterThan(0);
        expect(v).toBeLessThan(1);
      });
    }
  });
  it('gives each seat a place', () => {
    for (const n of [1, 7, 120, 577]) {
      const s = hemicycle(n);
      expect(s).toHaveLength(n);
      s.forEach((x) => {
        expect(Math.abs(x.angle)).toBeLessThanOrEqual(Math.PI / 2 + 1e-9);
      });
    }
  });
  it('closes the track', () => {
    const p = trackPoints('city', 400, 300);
    expect(Math.hypot(p[0][0] - p[p.length - 1][0], p[0][1] - p[p.length - 1][1])).toBeLessThan(20);
  });
});
