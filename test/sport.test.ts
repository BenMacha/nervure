import { afterEach, describe, expect, it, vi } from 'vitest';
import { createChart } from '../src/index.ts';
import { sample } from '../src/samples.ts';
import { clock } from '../src/charts/sport/kit.ts';
import { links } from '../src/charts/sport/passmap.ts';
import { density, thirds } from '../src/charts/sport/touchmap.ts';
import { zoneOf } from '../src/charts/sport/shotchart.ts';
import { setsWon } from '../src/charts/sport/tennis.ts';
import { targetOf } from '../src/charts/sport/serve.ts';
import { placesOf } from '../src/charts/sport/swimrace.ts';
import { along, laneLength, startOf } from '../src/charts/sport/trackrace.ts';
import { heightAt } from '../src/charts/sport/stageprofile.ts';
import { scoreName, scoreToPar } from '../src/charts/sport/golf.ts';
import { halves } from '../src/charts/sport/splits.ts';
import { finalScore } from '../src/charts/sport/matchline.ts';
import { chances } from '../src/charts/sport/winprob.ts';
import { decision } from '../src/charts/sport/fightcard.ts';
import { chance, slips } from '../src/charts/sport/chesseval.ts';
import { table } from '../src/charts/sport/medals.ts';
import type { ChartSpec, FightCardSpec, MatchLineSpec, PassMapSpec, WinProbSpec } from '../src/types.ts';

const KINDS = [
  'shotmap',
  'passmap',
  'touchmap',
  'shotchart',
  'tennis',
  'serve',
  'swimrace',
  'trackrace',
  'stageprofile',
  'golf',
  'splits',
  'matchline',
  'pizza',
  'faceoff',
  'winprob',
  'fightcard',
  'chesseval',
  'medals',
];
const host = (w = 640, h = 360) => {
  const d = document.createElement('div');
  Object.defineProperties(d, { clientWidth: { value: w }, clientHeight: { value: h } });
  document.body.appendChild(d);
  return d;
};
const make = (spec: ChartSpec, w?: number, h?: number) => createChart(host(w, h), spec, { animation: false });
const clean = (html: string) => {
  expect(html).not.toMatch(/NaN|Infinity|undefined/);
  expect(html).not.toMatch(/(width|height|r|rx)="-/);
};
afterEach(() => {
  document.body.replaceChildren();
});

describe('sport', () => {
  it('draws every sample with a text, a table and marks to read', () => {
    for (const kind of KINDS) {
      const c = make(sample(kind, 4));
      clean(c.svg.outerHTML);
      expect(c.svg.getAttribute('aria-label')).toBeTruthy();
      expect(c.toCSV().split('\r\n').length).toBeGreaterThan(2);
      expect(c.svg.querySelector('[data-part="series"]')?.childElementCount).toBeGreaterThan(0);
      expect(c.svg.textContent).not.toMatch(/[☀-➿]|[\u{1f300}-\u{1faff}]/u);
    }
  });
  it('draws nothing false with empty or odd data', () => {
    const side = { name: 'A' };
    const odd: ChartSpec[] = [
      { type: 'shotmap', shots: [] },
      { type: 'shotmap', shots: [{ x: NaN, y: 4, xg: 2, result: 'goal' }] },
      { type: 'passmap', players: [], passes: [{ from: 'a', to: 'b', count: 3 }] },
      { type: 'touchmap', touches: [] },
      { type: 'touchmap', touches: [[500, -20]], cells: 0 },
      { type: 'shotchart', shots: [] },
      { type: 'tennis', players: [side, side], sets: [] },
      { type: 'serve', serves: [] },
      { type: 'swimrace', swimmers: [] },
      { type: 'swimrace', swimmers: [{ name: 'a', splits: [] }] },
      { type: 'trackrace', runners: [] },
      { type: 'trackrace', runners: [{ name: 'a', lane: 40, time: -3 }], distance: 0 },
      { type: 'stageprofile', data: [{ distance: 0, elevation: 10 }] },
      { type: 'golf', par: [], players: [] },
      { type: 'golf', par: [4, 3], players: [{ name: 'a', strokes: [null] }] },
      { type: 'splits', splits: [] },
      { type: 'splits', splits: [0, -5] },
      { type: 'matchline', home: side, away: side, events: [] },
      { type: 'pizza', data: [] },
      { type: 'pizza', data: [{ name: 'a', value: 250 }] },
      { type: 'faceoff', home: side, away: side, stats: [{ name: 'a', home: 0, away: 0 }] },
      { type: 'winprob', home: side, away: side, data: [] },
      { type: 'fightcard', fighters: [side, side], judges: [] },
      { type: 'chesseval', evals: [] },
      { type: 'chesseval', evals: [200] },
      { type: 'medals', data: [] },
    ];
    for (const spec of odd)
      for (const [w, h] of [
        [640, 360],
        [40, 30],
      ]) {
        const c = make(spec, w, h);
        clean(c.svg.outerHTML);
        expect(c.toCSV()).not.toMatch(/NaN|undefined/);
      }
  });
  it('reads well at 300 pixels wide', () => {
    for (const kind of KINDS) clean(make(sample(kind, 2), 300, 260).svg.outerHTML);
  });

  it('writes times as on a clock', () => {
    expect(clock(252)).toBe('4:12');
    expect(clock(3725)).toBe('1:02:05');
    expect(clock(52.3, 2)).toBe('52.30');
    expect(clock(113.45, 2)).toBe('1:53.45');
    expect(clock(-12)).toBe('−0:12');
  });
  it('adds the passes of both ways on one link', () => {
    const spec: PassMapSpec = {
      type: 'passmap',
      players: [
        { id: 'a', name: 'A', x: 10, y: 10 },
        { id: 'b', name: 'B', x: 20, y: 20 },
      ],
      passes: [
        { from: 'a', to: 'b', count: 4 },
        { from: 'b', to: 'a', count: 3 },
        { from: 'a', to: 'z', count: 9 },
      ],
    };
    expect(links(spec)).toEqual([{ a: 'a', b: 'b', count: 7 }]);
    const clicked = vi.fn();
    const c = make({ ...spec, onItemClick: clicked });
    c.svg.querySelector<SVGElement>('[role="button"]')?.dispatchEvent(new MouseEvent('click'));
    expect(clicked).toHaveBeenCalledWith('a');
  });
  it('counts touches by cell and by third', () => {
    const grid = density(
      [
        [5, 5],
        [95, 95],
      ],
      4,
      2,
    );
    expect(grid[0][0]).toBeGreaterThan(grid[0][3]);
    expect(
      thirds([
        [10, 0],
        [50, 0],
        [90, 0],
        [99, 0],
      ]),
    ).toEqual([1, 1, 2]);
  });
  it('finds the zone of a basketball shot', () => {
    expect(zoneOf(50, 15)).toBe('Paint');
    expect(zoneOf(50, 80)).toBe('Three');
    expect(zoneOf(2, 5)).toBe('Three');
    expect(zoneOf(25, 30)).toBe('Mid-range');
  });
  it('counts sets, serves and places', () => {
    const won = setsWon({
      type: 'tennis',
      players: [{ name: 'A' }, { name: 'B' }],
      sets: [
        [6, 4],
        [3, 6],
        [7, 6],
      ],
    });
    expect(won).toEqual({ won: [2, 1], winner: 0 });
    expect(targetOf({ x: 3, y: 40, result: 'won' })).toBe('Wide');
    expect(targetOf({ x: 48, y: 40, result: 'won' })).toBe('T');
    expect(targetOf({ x: 97, y: 40, result: 'won' })).toBe('Wide');
    expect(
      placesOf([
        { name: 'a', splits: [30] },
        { name: 'b', splits: [29] },
        { name: 'c', splits: [] },
      ]),
    ).toEqual([2, 1, 3]);
  });
  it('staggers the starts of a 400 m so that each lane runs 400 m', () => {
    expect(laneLength(1)).toBeCloseTo(400, 6);
    expect(startOf(1, 400)).toBeCloseTo(0, 6);
    expect(startOf(8, 400)).toBeGreaterThan(startOf(2, 400));
    expect(laneLength(8) - startOf(8, 400)).toBeCloseTo(400, 6);
    const [x, y] = along(40, 0);
    expect(y).toBeCloseTo(40);
    expect(x).toBeGreaterThan(0);
  });
  it('reads a profile, a scorecard and splits', () => {
    const data = [
      { distance: 0, elevation: 100 },
      { distance: 10, elevation: 300 },
    ];
    expect(heightAt(data, 5)).toBe(200);
    expect(scoreName(-1)).toBe('Birdie');
    expect(scoreName(2)).toBe('Double bogey');
    expect(scoreToPar({ type: 'golf', par: [4, 3, 5], players: [] }, [3, 3, null])).toBe(-1);
    expect(halves([100, 100, 120, 120])).toEqual([200, 240]);
  });
  it('scores a match and its chances', () => {
    const m: MatchLineSpec = {
      type: 'matchline',
      home: { name: 'H' },
      away: { name: 'A' },
      events: [
        { minute: 10, team: 'home', kind: 'goal', player: 'a' },
        { minute: 20, team: 'home', kind: 'owngoal', player: 'b' },
        { minute: 30, team: 'away', kind: 'yellow', player: 'c' },
      ],
    };
    expect(finalScore(m)).toEqual([1, 1]);
    const w: WinProbSpec = { ...m, type: 'winprob', data: [{ minute: 5, home: 0.9, away: 0.4 }], events: [] };
    expect(chances(w)[0].away).toBeCloseTo(0.1);
  });
  it('gives the decision of the judges', () => {
    const f = (rounds: [number, number][][]): FightCardSpec => ({
      type: 'fightcard',
      fighters: [{ name: 'Red' }, { name: 'Blue' }],
      judges: rounds.map((r, i) => ({ name: `J${i}`, rounds: r })),
    });
    expect(decision(f([[[10, 9]], [[10, 9]], [[10, 9]]])).text).toMatch(/Unanimous decision for Red/);
    expect(decision(f([[[10, 9]], [[9, 10]], [[10, 9]]])).text).toMatch(/Split decision for Red/);
    expect(decision(f([[[10, 9]], [[10, 10]], [[10, 9]]])).text).toMatch(/Majority/);
    expect(decision(f([[[10, 9]], [[9, 10]]])).winner).toBe(-1);
  });
  it('finds the bad moves of a chess game', () => {
    expect(chance(0)).toBe(0);
    expect(chance(150)).toBe(1);
    // White plays, then Black gives away a won position.
    const found = slips([0.3, 0.2, 0.3, 4.5]);
    expect(found).toEqual([{ ply: 4, kind: 'blunder' }]);
  });
  it('sorts the medal table by gold, or by the total', () => {
    const data = [
      { name: 'a', gold: 1, silver: 9, bronze: 9 },
      { name: 'b', gold: 2, silver: 0, bronze: 0 },
    ];
    expect(table(data).map((d) => d.name)).toEqual(['b', 'a']);
    expect(table(data, 'total').map((d) => d.name)).toEqual(['a', 'b']);
  });
});
