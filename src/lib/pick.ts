export type Level = 1 | 2 | 3 | 4;
export type Experience = 'new' | 'some' | 'lots';
export type Time = 'half' | 'hour' | 'evening';
export type Plan = 'pair' | 'single';

export interface PickGame {
  id: string;
  level: Level;
  /** BoardGameGeek weight, when there is one. Used only for ordering. */
  weight?: number | null;
  /** Supported player counts. May have gaps. */
  players: number[];
  /** Any count above the largest listed also works. */
  andUp: boolean;
  maxMinutes: number;
  askHost: boolean;
}

export interface Answers {
  /** 7 means "7 or more". */
  players: 1 | 2 | 3 | 4 | 5 | 6 | 7;
  experience: Experience;
  time: Time;
  plan?: Plan;
}

export type Picks =
  | { kind: 'list'; ids: string[]; stretched: boolean }
  | { kind: 'pair'; pairs: { opener: string; big: string }[] };

const WARM_UP_MINUTES = 30;
const LIMIT = { half: 30, hour: 60 };
const MAX_SHORT = 4;
const MAX_BIG = 3;

/** Where a game with no weight yet goes: among typical games of its level. */
const TYPICAL_WEIGHT: Record<Level, number> = { 1: 1.3, 2: 2.1, 3: 2.7, 4: 3.5 };

/** Sorts the easiest first. */
export function byWeight(a: Pick<PickGame, 'id' | 'level' | 'weight'>, b: Pick<PickGame, 'id' | 'level' | 'weight'>): number {
  const weight = (g: typeof a) => g.weight ?? TYPICAL_WEIGHT[g.level];
  return weight(a) - weight(b) || a.level - b.level || a.id.localeCompare(b.id);
}

export function fits(game: PickGame, players: Answers['players']): boolean {
  const most = Math.max(...game.players);
  if (players === 7) return game.andUp || most >= 7;
  return game.players.includes(players) || (game.andUp && players > most);
}

export function pick(games: PickGame[], answers: Answers, seed: number): Picks {
  const random = mulberry32(seed);
  const pool = games.filter(g => !g.askHost && fits(g, answers.players));
  if (answers.time !== 'evening') return shortVisit(pool, answers.experience, LIMIT[answers.time], random);

  const big = bigGames(pool, answers.experience, random);
  if (answers.plan === 'pair') {
    const pairs = pairUp(pool, big, random);
    if (pairs.length > 0) return { kind: 'pair', pairs };
  }
  return list(big);
}

function shortVisit(pool: PickGame[], experience: Experience, limit: number, random: () => number): Picks {
  const inTime = (g: PickGame) => g.maxMinutes <= limit;
  const levels: Record<Experience, Level[][]> = { new: [[1, 2]], some: [[1, 2, 3]], lots: [[2, 3, 4], [1]] };
  const preferred = levels[experience].map(set => pool.filter(g => set.includes(g.level)));

  const choices = [
    ...preferred.map(set => ({ set: set.filter(inTime), stretched: false })),
    ...preferred.map(set => ({ set, stretched: true })),
    { set: pool.filter(inTime), stretched: false },
    { set: pool, stretched: true },
  ];
  const choice = choices.find(c => c.set.length > 0);
  if (!choice) return list([]);

  const ordered = choice.stretched
    ? [...choice.set].sort((a, b) => a.maxMinutes - b.maxMinutes || a.id.localeCompare(b.id))
    : shuffle(choice.set, random);
  return list(ordered.slice(0, MAX_SHORT), choice.stretched);
}

/** Up to three big games, best match for the group's experience first. */
function bigGames(pool: PickGame[], experience: Experience, random: () => number): PickGame[] {
  const level = (n: Level) => shuffle(pool.filter(g => g.level === n), random);
  const tiers =
    experience === 'lots'
      ? [[...level(4), ...level(3)], level(2), level(1)]
      : [level(3), level(2), level(1), level(4)];
  return (tiers.find(t => t.length > 0) ?? []).slice(0, MAX_BIG);
}

function pairUp(pool: PickGame[], big: PickGame[], random: () => number) {
  const openers = shuffle(pool.filter(g => g.level === 1 && g.maxMinutes <= WARM_UP_MINUTES), random);
  const pairs = new Map<string, { opener: string; big: string }>();
  for (let i = 0; i < Math.max(big.length, openers.length); i++) {
    const main = big[i % big.length];
    if (!main) break;
    const others = openers.filter(o => o.id !== main.id);
    const opener = others[i % others.length];
    if (opener) pairs.set(`${opener.id} ${main.id}`, { opener: opener.id, big: main.id });
  }
  return [...pairs.values()];
}

function list(games: PickGame[], stretched = false): Picks {
  const ids = [...games].sort(byWeight).map(g => g.id);
  return { kind: 'list', ids, stretched };
}

function shuffle<T>(items: T[], random: () => number): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}

/** Small seeded random generator, so the same address always shows the same games. */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
