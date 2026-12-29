import { describe, expect, test } from 'vitest';
import { fits, isBest, pick, type Answers, type PickGame } from '../../src/lib/pick';

const g = (id: string, level: PickGame['level'], players: number[], maxMinutes: number, extra: Partial<PickGame> = {}): PickGame => ({
  id, level, players, maxMinutes, andUp: false, askHost: false, ...extra,
});
const ask = (a: Partial<Answers> = {}): Answers => ({ players: 4, experience: 'new', time: 'hour', ...a });
const seeds = Array.from({ length: 20 }, (_, i) => i + 1);
const listed = (games: PickGame[], a: Answers, seed = 1) => {
  const r = pick(games, a, seed);
  if (r.kind !== 'list') throw new Error('expected a list');
  return r;
};
const paired = (games: PickGame[], a: Answers, seed = 1) => {
  const r = pick(games, a, seed);
  if (r.kind !== 'pair') throw new Error('expected pairs');
  return r.pairs;
};

describe('fits', () => {
  test('7+ needs at least 7', () => {
    expect(fits(g('a', 2, [5, 6, 7, 8, 9, 10, 11], 90), 7)).toBe(true);
    expect(fits(g('late', 2, [8, 9], 90), 7)).toBe(true);
    expect(fits(g('b', 1, [2, 3, 4, 5, 6], 30), 7)).toBe(false);
    expect(fits(g('c', 1, [3], 20, { andUp: true }), 7)).toBe(true);
  });
  test('and up starts at the largest listed count', () => {
    const c = g('c', 1, [3], 20, { andUp: true });
    expect(([2, 3, 5] as const).map(n => fits(c, n))).toEqual([false, true, true]);
  });
  test('respects gaps in player counts', () => {
    const dune = g('dune', 4, [1, 2, 3, 4, 6], 120);
    expect(([4, 5, 6] as const).map(n => fits(dune, n))).toEqual([true, false, true]);
  });
});

describe('short visits', () => {
  test('never suggests a game that does not fit the group', () => {
    expect(listed([g('two', 1, [2], 20), g('four', 1, [4], 20)], ask()).ids).toEqual(['four']);
  });
  test('never suggests askHost games', () => {
    expect(listed([g('legacy', 1, [4], 20, { askHost: true }), g('ok', 1, [4], 20)], ask()).ids).toEqual(['ok']);
  });
  test('newcomers never get level 3 or 4 while 1 or 2 fits', () => {
    const games = [g('one', 1, [4], 20), g('two', 2, [4], 30), g('three', 3, [4], 30), g('four', 4, [4], 30)];
    for (const s of seeds) expect(listed(games, ask(), s).ids).toEqual(['one', 'two']);
  });
  test('some experience adds level 3 but not 4', () => {
    const games = [g('one', 1, [4], 20), g('three', 3, [4], 60), g('four', 4, [4], 60)];
    expect(listed(games, ask({ experience: 'some' })).ids).toEqual(['one', 'three']);
  });
  test('experts get level 1 only when 2 to 4 leave nothing in the time', () => {
    const one = g('one', 1, [4], 20);
    const two = g('two', 2, [4], 60);
    expect(listed([one, two], ask({ experience: 'lots' })).ids).toEqual(['two']);
    expect(listed([one, two], ask({ experience: 'lots', time: 'half' }))).toEqual({ kind: 'list', ids: ['one'], stretched: false });
  });
  test('limits are 30 and 60 minutes, inclusive', () => {
    const games = [g('m30', 1, [4], 30), g('m31', 1, [4], 31), g('m60', 1, [4], 60), g('m61', 1, [4], 61)];
    expect(listed(games, ask({ time: 'half' })).ids).toEqual(['m30']);
    expect(listed(games, ask()).ids).toEqual(['m30', 'm31', 'm60']);
  });
  test('stretches time before experience', () => {
    const games = [g('long2', 2, [4], 45), g('short4', 4, [4], 30)];
    expect(pick(games, ask({ time: 'half' }), 1)).toEqual({ kind: 'list', ids: ['long2'], stretched: true });
  });
  test('stretching shows the shortest four', () => {
    const games = [90, 50, 80, 60, 70].map(m => g(`m${m}`, 1, [4], m));
    expect(listed(games, ask({ time: 'half' })).ids).toEqual(['m50', 'm60', 'm70', 'm80']);
  });
  test('relaxes experience when no preferred level fits the group', () => {
    const games = [g('three', 3, [4], 30), g('four', 4, [4], 90)];
    expect(pick(games, ask({ time: 'half' }), 1)).toEqual({ kind: 'list', ids: ['three'], stretched: false });
    expect(pick([games[1]], ask({ time: 'half' }), 1)).toEqual({ kind: 'list', ids: ['four'], stretched: true });
  });
  test('shows at most four, easiest first', () => {
    const games = [g('z2', 2, [4], 20), ...['e', 'd', 'c', 'b', 'a'].map(id => g(id, 1, [4], 20))];
    for (const s of seeds) {
      const ids = listed(games, ask(), s).ids;
      expect(ids).toHaveLength(4);
      expect(ids).toEqual([...ids].sort((x, y) => (x === 'z2' ? 1 : y === 'z2' ? -1 : x.localeCompare(y))));
    }
  });
});

describe('evenings', () => {
  const single = (experience: Answers['experience']) => ask({ time: 'evening', plan: 'single', experience });
  const pair = (experience: Answers['experience']) => ask({ time: 'evening', plan: 'pair', experience });

  test('newcomers get level 3, never 4', () => {
    const games = [g('two', 2, [4], 60), g('three', 3, [4], 120), g('four', 4, [4], 120)];
    expect(listed(games, single('new')).ids).toEqual(['three']);
    expect(listed(games, single('some')).ids).toEqual(['three']);
  });
  test('newcomers fall to level 2, then level 1', () => {
    const one = g('one', 1, [4], 20);
    expect(listed([one, g('two', 2, [4], 60)], single('new')).ids).toEqual(['two']);
    expect(listed([one], single('new')).ids).toEqual(['one']);
  });
  test('only a level 4 game fits: still show it', () => {
    expect(listed([g('four', 4, [4], 120)], single('new')).ids).toEqual(['four']);
  });
  test('experts fill from 4 then 3, up to 3', () => {
    const games = [g('a4', 4, [4], 120), g('b4', 4, [4], 120), g('a3', 3, [4], 90), g('b3', 3, [4], 90), g('two', 2, [4], 60)];
    for (const s of seeds) {
      const ids = listed(games, single('lots'), s).ids;
      expect(ids).toHaveLength(3);
      expect(ids).toEqual(expect.arrayContaining(['a4', 'b4']));
      expect(ids).not.toContain('two');
    }
    expect(listed([games[4]], single('lots')).ids).toEqual(['two']);
  });
  test('every pair opens with a level 1 game of 30 minutes or less', () => {
    const games = [g('quick', 1, [4], 30), g('slow', 1, [4], 45), g('two', 2, [4], 20), g('big', 3, [4], 90)];
    expect(paired(games, pair('new'))).toEqual([{ opener: 'quick', big: 'big' }]);
  });
  test('pairs cover every opener and big game without repeating', () => {
    const games = [g('o1', 1, [4], 20), g('o2', 1, [4], 20), g('o3', 1, [4], 20), g('b1', 3, [4], 90), g('b2', 3, [4], 90)];
    const pairs = paired(games, pair('new'));
    expect(new Set(pairs.map(p => p.opener))).toEqual(new Set(['o1', 'o2', 'o3']));
    expect(new Set(pairs.map(p => p.big))).toEqual(new Set(['b1', 'b2']));
    expect(new Set(pairs.map(p => `${p.opener}+${p.big}`)).size).toBe(pairs.length);
  });
  test('never pairs a game with itself', () => {
    const games = [g('a', 1, [4], 20), g('b', 1, [4], 20)];
    for (const s of seeds) {
      const r = pick(games, pair('new'), s);
      if (r.kind === 'pair') for (const p of r.pairs) expect(p.opener).not.toBe(p.big);
    }
    expect(pick([games[0]], pair('new'), 1)).toEqual({ kind: 'list', ids: ['a'], stretched: false });
  });
  test('no opener fits: list the big games', () => {
    expect(pick([g('big', 3, [4], 90)], pair('new'), 1)).toEqual({ kind: 'list', ids: ['big'], stretched: false });
  });
});

describe('variety', () => {
  const games = Array.from({ length: 10 }, (_, i) => g(`g${i}`, 1, [4], 20));
  test('same seed gives same picks', () => {
    for (const s of seeds) expect(pick(games, ask(), s)).toEqual(pick(games, ask(), s));
  });
  test('different seeds give different picks', () => {
    expect(new Set(seeds.map(s => JSON.stringify(pick(games, ask(), s)))).size).toBeGreaterThan(5);
  });
});

test('empty catalogue gives an empty list', () => {
  expect(pick([], ask(), 1)).toEqual({ kind: 'list', ids: [], stretched: false });
  expect(pick([], ask({ time: 'evening', plan: 'pair' }), 1)).toEqual({ kind: 'list', ids: [], stretched: false });
});

test('games are ordered by weight, and by level when a game has no weight yet', () => {
  const base = { players: [2], andUp: false, maxMinutes: 20, askHost: false };
  const games: PickGame[] = [
    { ...base, id: 'heavier-easy', level: 1, weight: 2 },
    { ...base, id: 'lighter-step-up', level: 2, weight: 1.8 },
    { ...base, id: 'easy-no-weight', level: 1, weight: null },
    { ...base, id: 'lightest', level: 1, weight: 1 },
  ];
  const picks = pick(games, { players: 2, experience: 'new', time: 'half' }, 1);
  expect(picks).toMatchObject({ kind: 'list', ids: ['lightest', 'easy-no-weight', 'lighter-step-up', 'heavier-easy'] });
});

describe('best group size', () => {
  const best = g('best', 1, [2, 3, 4], 20, { bestWith: [4] });
  const less = g('less', 1, [2, 3, 4], 20, { lessWith: [4] });
  const plain = ['p1', 'p2', 'p3', 'p4', 'p5'].map(id => g(id, 1, [2, 3, 4], 20));
  const times = (id: string) => seeds.filter(s => listed([best, less, ...plain], ask(), s).ids.includes(id)).length;
  test('favours games that shine at this size, without hiding the rest', () => {
    expect(times('best')).toBeGreaterThan(times('p1'));
    expect(times('p1')).toBeGreaterThan(times('less'));
    expect(listed([less], ask()).ids).toEqual(['less']);
  });
  test('7 or more counts every larger size', () => {
    expect(isBest(g('kraken', 2, [5, 6, 7, 8, 9], 90, { bestWith: [8, 9] }), 7)).toBe(true);
    expect(isBest(g('flip', 1, [3], 20, { andUp: true, bestWith: [5, 6] }), 7)).toBe(false);
  });
});

test('a game that only struggles with far bigger groups is not held back for 7', () => {
  const flip = g('flip', 1, [3], 20, { andUp: true, lessWith: [10, 11] });
  const plain = ['p1', 'p2', 'p3', 'p4', 'p5'].map(id => g(id, 1, [3], 20, { andUp: true }));
  expect(seeds.filter(s => listed([flip, ...plain], ask({ players: 7 }), s).ids.includes('flip')).length).toBeGreaterThan(8);
});

describe('mood', () => {
  const team = (id: string, level: PickGame['level'] = 1) => g(id, level, [4], 25, { moods: ['team'] });
  const other = (id: string, level: PickGame['level'] = 1) => g(id, level, [4], 25, { moods: ['risk'] });
  test('shows only matching games when there are at least two', () => {
    const r = listed([team('a'), team('b'), other('c')], ask({ mood: 'team' }));
    expect(r.ids).toEqual(['a', 'b']);
    expect(r.missed).toBeUndefined();
  });
  test('fills up with others when only one matches, and says so', () => {
    const r = listed([team('a'), other('b'), other('c'), other('d')], ask({ mood: 'team' }));
    expect(r.ids).toContain('a');
    expect(r.ids).toHaveLength(3);
    expect(r.missed).toBe(true);
  });
  test('never beats what the group can handle', () => {
    expect(listed([team('hard', 4), other('easy')], ask({ mood: 'team' }))).toMatchObject({ ids: ['easy'], missed: true });
  });
  test('chooses the big game of a pair by mood', () => {
    const pairs = paired([other('warm'), other('x', 3), team('y', 3), team('z', 3)], ask({ time: 'evening', plan: 'pair', mood: 'team' }));
    expect(new Set(pairs.map(p => p.big))).toEqual(new Set(['y', 'z']));
  });
});
