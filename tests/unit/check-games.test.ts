import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, expect, test } from 'vitest';
import { checkGames } from '../../scripts/check-games';

const game = readFileSync('tests/fixtures/game.yaml', 'utf8');
let dir: string;
beforeEach(() => { dir = mkdtempSync(join(tmpdir(), 'games-')); });
afterEach(() => rmSync(dir, { recursive: true }));
const save = (name: string, text = game) => writeFileSync(join(dir, name), text);
const forAll = game.replace('players: [3]', 'players: [1]');

test('games that cover every group are fine', () => {
  save('a.yaml', forAll);
  save('_template.yaml', 'anything');
  expect(checkGames(dir)).toEqual([]);
});

test('says which group sizes have nothing to play', () => {
  save('a.yaml');
  expect(checkGames(dir)).toEqual([
    'No game can be suggested to 1 player. Add one that fits, or check the players lines.',
    'No game can be suggested to 2 players. Add one that fits, or check the players lines.',
  ]);
});

test('games marked "ask the host" do not count as suggestions', () => {
  save('a.yaml', forAll.replace('askHost: false', 'askHost: true'));
  expect(checkGames(dir)).toHaveLength(7);
});

test('a file with the wrong ending is pointed out, not ignored', () => {
  save('a.yaml', forAll);
  save('ticket.yml');
  expect(checkGames(dir)).toEqual(['ticket.yml is not shown on the site. Rename it to ticket.yaml.']);
});
