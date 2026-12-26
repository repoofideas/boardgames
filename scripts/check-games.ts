/** Runs after the site is built, so every file is already known to be valid. Stops guests from ever getting no suggestion. */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { z } from 'astro/zod';
import { parse } from 'yaml';
import { gameSchema, toPickGame } from '../src/lib/game-schema';
import { fits } from '../src/lib/pick';

const GROUPS = [1, 2, 3, 4, 5, 6, 7] as const;

/** Returns plain messages about what is wrong. Empty means all is well. */
export function checkGames(folder: string): string[] {
  const files = readdirSync(folder).filter(f => !/^[_.]/.test(f));
  const misnamed = files.filter(f => /\.(yml|ya?ml\.txt|YA?ML)$/.test(f))
    .map(f => `${f} is not shown on the site. Rename it to ${f.replace(/\..*$/, '')}.yaml.`);

  const schema = gameSchema(z.any());
  const suggested = files.filter(f => f.endsWith('.yaml'))
    .map(f => toPickGame(f, schema.parse(parse(readFileSync(join(folder, f), 'utf8')))))
    .filter(g => !g.askHost);
  // Time and experience are stretched when needed, so only group size can leave guests with nothing.
  const empty = GROUPS.filter(n => !suggested.some(g => fits(g, n)))
    .map(n => `No game can be suggested to ${n === 7 ? '7 or more players' : n === 1 ? '1 player' : `${n} players`}. Add one that fits, or check the players lines.`);
  return [...misnamed, ...empty];
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const problems = checkGames('src/content/games');
  if (problems.length > 0) {
    console.error(`\nThe site was not updated:\n\n${problems.map(p => `  - ${p}`).join('\n')}\n`);
    process.exit(1);
  }
  console.log('Every group size has a game.');
}
