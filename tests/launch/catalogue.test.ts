import { readdirSync, readFileSync } from 'node:fs';
import { z } from 'astro/zod';
import { expect, test } from 'vitest';
import { parse } from 'yaml';
import { gameSchema, type Game } from '../../src/lib/game-schema';

const folder = 'src/content/games';
const schema = gameSchema(z.string());
const games = new Map<string, Game>(
  readdirSync(folder).filter(f => /^[^_].*\.yaml$/.test(f))
    .map(f => [f.replace('.yaml', ''), schema.parse(parse(readFileSync(`${folder}/${f}`, 'utf8')))]),
);
const byTitle = new Map([...games.values()].map(g => [g.title, g]));

// Compares the games with what the host agreed before launch. Not part of publishing:
// afterwards the host is free to change, rename or remove any of them.
const LEVELS: Record<number, string[]> = {
  1: ['Flip 7', 'Wavelength card game', 'Hot Streak', 'Magical Athlete', 'Magical Athlete: Second Wind', 'Yahtzee', 'Clue', 'Rummikub', 'Railroad Ink Challenge'],
  2: ['Cascadia', 'The Crew: Mission Deep Sea', 'Bomb Busters', 'Horrified', 'Sky Team', 'The Lord of the Rings: Duel for Middle-earth', 'Feed the Kraken', 'The Search for Planet X'],
  3: ['Rolling Heights', 'Clank! Catacombs', 'Wyrmspan', 'Slay the Spire: The Board Game', 'Pandemic Legacy: Season 1', 'Everdell Duo', 'Container'],
  4: ['Arcs', 'Dune: Imperium – Uprising', 'Arkham Horror: The Card Game'],
};

test('all 27 games are here', () => {
  const missing = Object.values(LEVELS).flat().filter(t => !byTitle.has(t));
  expect(missing).toEqual([]);
});

test('videos match the agreed list', () => {
  const rows = readFileSync('docs/how-to-play-videos.md', 'utf8').split('\n').filter(l => l.includes('https://'));
  expect(rows).toHaveLength(27);
  for (const row of rows) {
    const [, name, en, ko] = row.split('|').map(c => c.trim());
    const game = byTitle.get(name!.replace(/ \((with|original).*\)$/, ''));
    expect(game?.video, name).toEqual({ en, ko: ko === 'English' ? null : ko });
  }
});

test('details the host gave', () => {
  expect(byTitle.get('Pandemic Legacy: Season 1')!.askHost).toBe(true);
  expect(byTitle.get('Dune: Imperium – Uprising')!.players).toEqual([2, 3, 4]);
  expect(byTitle.get('Magical Athlete')!.titleKo).toBe('야단법석 달리기');
});
