/** Copies weights from BoardGameGeek into the game files, and lists anything else that differs. */
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { z } from 'astro/zod';
import { XMLParser } from 'fast-xml-parser';
import { parse } from 'yaml';
import { gameSchema, type Game } from '../src/lib/game-schema';

const FOLDER = 'src/content/games';
const PER_REQUEST = 20;
/** Fewer votes than this say more about the voters than the game. */
const ENOUGH_VOTES = 10;

export interface Thing {
  bggId: number;
  name: string;
  /** Null when too few people have rated it. */
  weight: number | null;
  minPlayers: number;
  maxPlayers: number;
  minMinutes: number;
  maxMinutes: number;
}

const parser = new XMLParser({ ignoreAttributes: false, attributeNamePrefix: '', isArray: tag => tag === 'item' || tag === 'name' });

export function parseThings(xml: string): Thing[] {
  const items: any[] = parser.parse(xml).items?.item ?? [];
  const weight = (ratings: any) => Number(ratings?.numweights?.value ?? 0) < ENOUGH_VOTES ? null : Math.round(Number(ratings.averageweight.value) * 100) / 100 || null;
  return items.map(item => ({
    bggId: Number(item.id),
    name: String(item.name?.find((n: any) => n.type === 'primary')?.value ?? ''),
    weight: weight(item.statistics?.ratings),
    minPlayers: Number(item.minplayers?.value),
    maxPlayers: Number(item.maxplayers?.value),
    minMinutes: Number(item.minplaytime?.value),
    maxMinutes: Number(item.maxplaytime?.value),
  }));
}

export function differences(game: Pick<Game, 'players' | 'andUp' | 'minutes'>, thing: Thing): string[] {
  const found: string[] = [];
  const min = Math.min(...game.players);
  const max = Math.max(...game.players);
  if (min !== thing.minPlayers || (!game.andUp && max !== thing.maxPlayers)) {
    found.push(`players: yours ${min} ${game.andUp ? 'and up' : `to ${max}`}, BGG ${thing.minPlayers} to ${thing.maxPlayers}`);
  }
  if (game.minutes.min !== thing.minMinutes || game.minutes.max !== thing.maxMinutes) {
    found.push(`minutes: yours ${game.minutes.min} to ${game.minutes.max}, BGG ${thing.minMinutes} to ${thing.maxMinutes}`);
  }
  return found;
}

/** Changes the one line, so the host's comments and order survive. */
export function setWeight(yaml: string, weight: number): string {
  const line = /^bggWeight:[ \t]*[\d.]*/m;
  if (!line.test(yaml)) throw new Error('This file has no bggWeight line.');
  return yaml.replace(line, m => `bggWeight: ${weight}${/[ \t]{2,}$/.test(m) ? m.match(/[ \t]+$/)![0] : ''}`);
}

export async function fetchThings(ids: number[], token: string, get: typeof fetch = fetch, pauseMs = 5000): Promise<Thing[]> {
  const things: Thing[] = [];
  for (let i = 0; i < ids.length; i += PER_REQUEST) {
    if (i > 0) await new Promise(r => setTimeout(r, pauseMs));
    const url = `https://boardgamegeek.com/xmlapi2/thing?id=${ids.slice(i, i + PER_REQUEST).join(',')}&stats=1`;
    const reply = await get(url, { headers: { Authorization: `Bearer ${token}` } });
    if (reply.status === 401 || reply.status === 403) throw new Error('BoardGameGeek refused the token. Check that it was copied whole and has been approved.');
    if (reply.status !== 200) throw new Error(`BoardGameGeek answered with ${reply.status}. Wait a few minutes and try again.`);
    things.push(...parseThings(await reply.text()));
  }
  return things;
}

async function main() {
  const token = process.env.BGG_TOKEN;
  if (!token) throw new Error('No token found. Put your BoardGameGeek token in BGG_TOKEN first; see the README.');

  const schema = gameSchema(z.any());
  const games = readdirSync(FOLDER).filter(f => /^[^_].*\.yaml$/.test(f)).map(f => {
    const path = join(FOLDER, f);
    const text = readFileSync(path, 'utf8');
    return { path, text, game: schema.parse(parse(text)) };
  });
  const things = new Map((await fetchThings(games.flatMap(g => g.game.bggId ?? []), token)).map(t => [t.bggId, t]));

  for (const { path, text, game } of games) {
    const thing = game.bggId ? things.get(game.bggId) : undefined;
    if (!thing) {
      console.log(`${game.title}: skipped, ${game.bggId ? 'BGG has no game with that number' : 'bggId is blank'}`);
      continue;
    }
    if (thing.weight) writeFileSync(path, setWeight(text, thing.weight));
    console.log(`${game.title}: weight ${thing.weight ?? 'not rated yet'} (BGG calls it "${thing.name}")`);
    for (const d of differences(game, thing)) console.log(`  not changed, please check ${d}`);
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await main().catch(e => { console.error(`\n${(e as Error).message}\n`); process.exit(1); });
}
