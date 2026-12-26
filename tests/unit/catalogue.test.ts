import { readdirSync, readFileSync } from 'node:fs';
import { z } from 'astro/zod';
import { describe, expect, test } from 'vitest';
import { parse } from 'yaml';
import { gameSchema, toPickGame, type Game } from '../../src/lib/game-schema';
import { fits, pick } from '../../src/lib/pick';
import { allAnswers } from './all-answers';

const folder = 'src/content/games';
const schema = gameSchema(z.string());
const games = new Map<string, Game>(
  readdirSync(folder).filter(f => /^[^_].*\.yaml$/.test(f))
    .map(f => [f.replace('.yaml', ''), schema.parse(parse(readFileSync(`${folder}/${f}`, 'utf8')))]),
);
const byTitle = new Map([...games.values()].map(g => [g.title, g]));

// The host's own additions are welcome, so this checks these 27 and allows more.
const LEVELS: Record<number, string[]> = {
  1: ['Flip 7', 'Wavelength card game', 'Hot Streak', 'Magical Athlete', 'Magical Athlete: Second Wind', 'Yahtzee', 'Clue', 'Rummikub', 'Railroad Ink Challenge'],
  2: ['Cascadia', 'The Crew: Mission Deep Sea', 'Bomb Busters', 'Horrified', 'Sky Team', 'The Lord of the Rings: Duel for Middle-earth', 'Feed the Kraken', 'The Search for Planet X', 'Everdell Duo', 'Container'],
  3: ['Rolling Heights', 'Clank! Catacombs', 'Wyrmspan', 'Slay the Spire: The Board Game', 'Pandemic Legacy: Season 1'],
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
  expect(byTitle.get('Dune: Imperium – Uprising')!.players).not.toContain(5);
  expect(byTitle.get('Magical Athlete')!.titleKo).toBe('야단법석 달리기');
});

describe.each([...games])('%s', (_id, game) => {
  test('text is short enough for a phone', () => {
    for (const lang of ['en', 'ko'] as const) {
      expect(game.themeShort[lang].length).toBeLessThanOrEqual(40);
      expect(game.description[lang].length).toBeLessThanOrEqual(90);
    }
  });
});

test('every answer gives fitting games, whatever the shuffle', () => {
  const pool = [...games].map(([id, g]) => toPickGame(id, g));
  const find = (id: string) => pool.find(g => g.id === id)!;
  for (const answers of allAnswers) {
    for (let seed = 1; seed <= 20; seed++) {
      const picks = pick(pool, answers, seed);
      const ids = picks.kind === 'list' ? picks.ids : picks.pairs.flatMap(p => [p.opener, p.big]);
      expect(ids.length, JSON.stringify(answers)).toBeGreaterThan(0);
      for (const id of ids) {
        expect(fits(find(id), answers.players), `${id} for ${answers.players}`).toBe(true);
        expect(find(id).askHost).toBe(false);
      }
    }
  }
});
