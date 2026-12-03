// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { existsSync } from 'node:fs';

interface Reply {
  result?: {
    content?: { text: string }[];
    isError?: boolean;
    tools?: { name: string }[];
    protocolVersion?: string;
    resources?: unknown[];
  };
  error?: { code: number };
}
// The data of the server is written by the build.
describe.runIf(existsSync('mcp/data.json'))('MCP server', async () => {
  // @ts-expect-error plain JavaScript
  const { answer } = (await import('../mcp/server.mjs')) as { answer: (m: object) => Reply | undefined };
  const call = (name: string, args: object = {}) =>
    answer({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name, arguments: args } })!.result!;
  const text = (name: string, args: object = {}) => call(name, args).content![0].text;
  it('speaks the protocol', () => {
    expect(
      answer({ id: 1, method: 'initialize', params: { protocolVersion: '2025-03-26' } })!.result!.protocolVersion,
    ).toBe('2025-03-26');
    expect(answer({ method: 'notifications/initialized' })).toBeUndefined();
    expect(answer({ id: 2, method: 'nope' })!.error!.code).toBe(-32601);
    expect(answer({ id: 3, method: 'tools/list' })!.result!.tools!.length).toBeGreaterThan(5);
    expect(answer({ id: 4, method: 'resources/list' })!.result!.resources!.length).toBeGreaterThan(10);
  });
  it('finds charts, fields, code, guides and maps', () => {
    expect(text('find_chart', { need: 'stock price' })).toContain('candlestick');
    expect(text('get_chart', { chart: 'sankey' })).toContain('links');
    expect(text('get_framework', { framework: 'vue' })).toContain('@nervure/chart/vue');
    expect(text('get_guide', { topic: 'live' })).toContain('poll');
    expect(text('find_map', { place: 'تونس' })).toContain('countries/tn');
    expect(text('find_map', { place: 'palestine' })).toContain('countries/ps');
    expect(text('get_options')).toContain('toolbar');
    expect(call('get_chart', { chart: 'nope' }).isError).toBe(true);
  });
  it('checks a spec', () => {
    expect(text('check_spec', { spec: '{"type":"gauge","value":3}' })).toContain('right');
    expect(text('check_spec', { spec: '{"type":"gauge","valeu":3}' })).toContain('valeu');
    expect(text('check_spec', { spec: '{' })).toContain('JSON');
    expect(text('check_spec', { spec: '{"type":"zzz"}' })).toContain('Unknown type');
  });
});
