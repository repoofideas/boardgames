export type Level = 1 | 2 | 3 | 4;
export type Experience = 'new' | 'some' | 'lots';
export type Time = 'half' | 'hour' | 'evening';
export type Plan = 'pair' | 'single';
/** What a game feels like to play. A game can have several. */
export const MOODS = ['team', 'rivals', 'risk', 'puzzle'] as const;
export type Mood = (typeof MOODS)[number];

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
  /** Player counts that BoardGameGeek's players like best, and those most of them advise against. */
  bestWith?: number[];
  lessWith?: number[];
  moods?: Mood[];
}

export interface Answers {
  /** 7 means "7 or more". */
  players: 1 | 2 | 3 | 4 | 5 | 6 | 7;
  experience: Experience;
  time: Time;
  plan?: Plan;
  /** Left out when any mood will do. */
  mood?: Mood;
}

/** `missed` is set when some of the games don't match the mood, because too few did. */
export type Picks =
  | { kind: 'list'; ids: string[]; stretched: boolean; missed?: true }
  | { kind: 'pair'; pairs: { opener: string; big: string }[]; missed?: true };

const WARM_UP_MINUTES = 30;
const LIMIT = { half: 30, hour: 60 };
const MAX_SHORT = 4;
const MAX_BIG = 3;
/** With fewer matches than this, other games fill the list. */
const ENOUGH_FOR_MOOD = 2;
const MAX_MIXED = 3;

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

export const isBest = (game: Pick<PickGame, 'bestWith'>, players: Answers['players']) =>
  !!game.bestWith?.some(n => (players === 7 ? n >= 7 : n === players));

export function pick(games: PickGame[], answers: Answers, seed: number): Picks {
  const random = mulberry32(seed);
  const pool = games.filter(g => !g.askHost && fits(g, answers.players));
  if (answers.time !== 'evening') return shortVisit(pool, answers, LIMIT[answers.time], random);

  const { chosen: big, missed } = bigGames(pool, answers, random);
  if (answers.plan === 'pair') {
    const pairs = pairUp(pool, big, answers, random);
    if (pairs.length > 0) return { kind: 'pair', pairs, ...(missed && { missed }) };
  }
  return list(big, false, missed);
}

function shortVisit(pool: PickGame[], answers: Answers, limit: number, random: () => number): Picks {
  const inTime = (g: PickGame) => g.maxMinutes <= limit;
  const levels: Record<Experience, Level[][]> = { new: [[1, 2]], some: [[1, 2, 3]], lots: [[2, 3, 4], [1]] };
  const preferred = levels[answers.experience].map(set => pool.filter(g => set.includes(g.level)));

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
    : favour(choice.set, answers.players, random);
  const { chosen, missed } = forMood(ordered, answers.mood, MAX_SHORT);
  return list(chosen, choice.stretched, missed);
}

/** Up to three big games, best match for the group's experience first. */
function bigGames(pool: PickGame[], { experience, players, mood }: Answers, random: () => number) {
  const level = (n: Level) => favour(pool.filter(g => g.level === n), players, random);
  const tiers =
    experience === 'lots'
      ? [[...level(4), ...level(3)], level(2), level(1)]
      : [level(3), level(2), level(1), level(4)];
  return forMood(tiers.find(t => t.length > 0) ?? [], mood, MAX_BIG);
}

function pairUp(pool: PickGame[], big: PickGame[], { players }: Answers, random: () => number) {
  const openers = favour(pool.filter(g => g.level === 1 && g.maxMinutes <= WARM_UP_MINUTES), players, random);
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

/** Shuffles, but lets games that suit this group size float up. Chance still counts, so guests don't always see the same ones. */
function favour(games: PickGame[], players: Answers['players'], random: () => number): PickGame[] {
  const score = (g: PickGame) => (isBest(g, players) ? 2 : g.lessWith?.includes(players) ? 0 : 1);
  return shuffle(games, random)
    .map(game => ({ game, rank: score(game) + random() * 1.5 }))
    .sort((a, b) => b.rank - a.rank)
    .map(({ game }) => game);
}

/** Keeps the games that match the mood. With too few, others join them. */
function forMood(ordered: PickGame[], mood: Mood | undefined, most: number): { chosen: PickGame[]; missed?: true } {
  if (!mood || ordered.length === 0) return { chosen: ordered.slice(0, most) };
  const matching = ordered.filter(g => g.moods?.includes(mood));
  if (matching.length >= ENOUGH_FOR_MOOD || matching.length === ordered.length) return { chosen: matching.slice(0, most) };
  return { chosen: [...matching, ...ordered.filter(g => !matching.includes(g))].slice(0, MAX_MIXED), missed: true };
}

function list(games: PickGame[], stretched = false, missed?: true): Picks {
  const ids = [...games].sort(byWeight).map(g => g.id);
  return { kind: 'list', ids, stretched, ...(missed && { missed }) };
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
