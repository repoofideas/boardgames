import { readFileSync } from 'node:fs';
import { expect, test, vi } from 'vitest';
import { differences, fetchThings, parseThings, setList, setRating, setWeight } from '../../scripts/fetch-bgg';
import { gameSchema } from '../../src/lib/game-schema';
import { validGame } from './fixture';
import { z } from 'astro/zod';

const xml = readFileSync('tests/fixtures/bgg-thing.xml', 'utf8');
const [cascadia, unrated] = parseThings(xml);
const game = (over = {}) => gameSchema(z.any()).parse({ ...validGame(), ...over });

test('reads a reply, and treats a weight of 0 as no score yet', () => {
  expect(cascadia).toEqual({ bggId: 295947, name: 'Cascadia', weight: 1.85, rating: null, minPlayers: 1, maxPlayers: 4, minMinutes: 30, maxMinutes: 45, bestWith: [2, 3], lessWith: [4], image: 'https://example.com/cascadia.jpg' });
  expect(unrated!.weight).toBeNull();
});

test('reads a reply holding a single game', () => {
  const single = xml.replace(/<item type="boardgame" id="999999">[\s\S]*?<\/item>/, '');
  expect(parseThings(single)).toHaveLength(1);
});

test('reports different players and minutes', () => {
  expect(differences(game(), cascadia!)).toEqual([]);
  expect(differences(game({ players: [1, 2, 3, 4, 5, 6], minutes: { min: 20, max: 45 } }), cascadia!)).toEqual([
    'players: yours 1 to 6, BGG 1 to 4',
    'minutes: yours 20 to 45, BGG 30 to 45',
  ]);
});

test('"and up" games have no largest number to compare', () => {
  expect(differences(game({ players: [1], andUp: true }), cascadia!)).toEqual([]);
});

test('changes only the weight line', () => {
  const before = '# my note\ntitle: "A"\nbggWeight:   # fill in later\nplayers: [1, 2]\n';
  expect(setWeight(before, 1.85)).toBe('# my note\ntitle: "A"\nbggWeight: 1.85   # fill in later\nplayers: [1, 2]\n');
  expect(setWeight('bggWeight: 2.1\r\nx: 1\r\n', 3)).toBe('bggWeight: 3\r\nx: 1\r\n');
  expect(() => setWeight('title: "A"\n', 2)).toThrow('bggWeight');
});

test('asks for 20 games at a time, with the token in the header only', async () => {
  const get = vi.fn(async (_url: string, _init: RequestInit) => new Response(xml));
  await fetchThings(Array.from({ length: 27 }, (_, i) => i + 1), 'secret', get as unknown as typeof fetch, 0);
  expect(get).toHaveBeenCalledTimes(2);
  const [url, init] = get.mock.calls[0]!;
  expect(new URL(url).searchParams.get('id')!.split(',')).toHaveLength(20);
  expect(url).not.toContain('secret');
  expect(init.headers).toEqual({ Authorization: 'Bearer secret' });
});

test('says plainly when the token is refused, without showing it', async () => {
  const get = (async () => new Response('', { status: 401 })) as unknown as typeof fetch;
  const error = await fetchThings([1], 'secret', get, 0).catch(e => e as Error);
  expect((error as Error).message).toContain('refused the token');
  expect((error as Error).message).not.toContain('secret');
});

test('ignores a weight only a few people have voted on', () => {
  const votes = (n: number) => parseThings(xml.replace(/<numweights value="\d+"/g, `<numweights value="${n}"`))[0]!.weight;
  expect(votes(9)).toBeNull();
  expect(votes(10)).toBe(1.85);
});

test('fills in group sizes, adding the line when a file has none', () => {
  expect(setList('players: [1, 2]\nbestWith: []   # note\n', 'bestWith', [2])).toBe('players: [1, 2]\nbestWith: [2]   # note\n');
  expect(setList('players: [1, 2] # all\nx: 1\n', 'bestWith', [2])).toBe('players: [1, 2] # all\nbestWith: [2]\nx: 1\n');
});

test('reads the rating, unless only a few people have rated the game', () => {
  const rated = (n: number) => parseThings(xml.replace('<average value="7.9" />', `<usersrated value="${n}" /><average value="7.8649" />`))[0]!.rating;
  expect(rated(30)).toBe(7.86);
  expect(rated(29)).toBeNull();
});

test('fills in the rating, adding the line under the weight when a file has none', () => {
  expect(setRating('bggRating: 7   # note\nx: 1\n', 8.02)).toBe('bggRating: 8.02   # note\nx: 1\n');
  expect(setRating('bggRating:   # note\n', 8.02)).toBe('bggRating: 8.02   # note\n');
  expect(setRating('bggWeight: 2.1 # w\nx: 1\n', 8.02)).toBe('bggWeight: 2.1 # w\nbggRating: 8.02\nx: 1\n');
});
