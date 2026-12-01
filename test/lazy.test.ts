import { expect, it } from 'vitest';
import { createChart, load } from '../src/lazy.ts';

it('fetches the type it draws', async () => {
  const host = document.createElement('div');
  const c = await createChart(host, { type: 'gauge', value: 42 }, { animation: false });
  expect(host.textContent).toContain('42');
  c.destroy();
  await load('pie', 'nothing');
  await expect(createChart(host, { type: 'custom:none' })).rejects.toThrow(/unknown chart type/);
});
