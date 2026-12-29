/** Copies weights and ratings from BoardGameGeek into the game files, and lists anything else that differs. */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { z } from 'astro/zod';
import { XMLParser } from 'fast-xml-parser';
import sharp from 'sharp';
import { parse } from 'yaml';
import { gameSchema, type Game } from '../src/lib/game-schema';

const FOLDER = 'src/content/games';
/** Named after each game's BoardGameGeek number. */
const COVERS = 'src/assets/covers';
const PER_REQUEST = 20;
/** Fewer votes than this say more about the voters than the game. */
const ENOUGH_VOTES = 10;
const ENOUGH_SIZE_VOTES = 5;
const ENOUGH_RATINGS = 30;

export interface Thing {
  bggId: number;
  name: string;
  /** Null when too few people have rated it. */
  weight: number | null;
  /** Out of 10. Null when too few people have rated it. */
  rating: number | null;
  minPlayers: number;
  maxPlayers: number;
  minMinutes: number;
  maxMinutes: number;
  /** Player counts most voters like best, and those most of them advise against. */
  bestWith: number[];
  lessWith: number[];
  /** Address of the cover picture. */
  image: string | null;
}

const parser = new XMLParser({ ignoreAttributes: false, attributeNamePrefix: '', isArray: (tag, _path, _leaf, isAttribute) => !isAttribute && ['item', 'name', 'poll', 'poll-summary', 'results', 'result'].includes(tag) });

/** Reads BGG's vote on player counts. Counts like "4+" are left out: BGG means "more than the box says". */
function groupSizes(item: any): Pick<Thing, 'bestWith' | 'lessWith'> {
  const named = (list: any[] | undefined) => list?.find(p => p.name === 'suggested_numplayers');
  const rows: { count: number; votes: number[] }[] = (named(item.poll)?.results ?? [])
    .filter((r: any) => /^\d+$/.test(r.numplayers))
    .map((r: any) => ({ count: Number(r.numplayers), votes: (r.result ?? []).map((v: any) => Number(v.numvotes)) }))
    .filter((r: any) => r.votes.reduce((a: number, b: number) => a + b, 0) >= ENOUGH_SIZE_VOTES);
  const best = String(named(item['poll-summary'])?.result?.find((r: any) => r.name === 'bestwith')?.value ?? '');
  const ranges = [...best.matchAll(/(\d+)(?:[–-](\d+))?/g)].map(m => [Number(m[1]), Number(m[2] ?? m[1])] as const);
  return {
    bestWith: rows.map(r => r.count).filter(n => ranges.some(([a, b]) => n >= a && n <= b)),
    lessWith: rows.filter(({ votes: [b = 0, r = 0, no = 0] }) => no > b + r).map(r => r.count),
  };
}

export function parseThings(xml: string): Thing[] {
  const items: any[] = parser.parse(xml).items?.item ?? [];
  const weight = (ratings: any) => Number(ratings?.numweights?.value ?? 0) < ENOUGH_VOTES ? null : Math.round(Number(ratings.averageweight.value) * 100) / 100 || null;
  const rating = (ratings: any) => Number(ratings?.usersrated?.value ?? 0) < ENOUGH_RATINGS ? null : Math.round(Number(ratings.average.value) * 100) / 100 || null;
  return items.map(item => ({
    bggId: Number(item.id),
    name: String(item.name?.find((n: any) => n.type === 'primary')?.value ?? ''),
    weight: weight(item.statistics?.ratings),
    rating: rating(item.statistics?.ratings),
    minPlayers: Number(item.minplayers?.value),
    maxPlayers: Number(item.maxplayers?.value),
    minMinutes: Number(item.minplaytime?.value),
    maxMinutes: Number(item.maxplaytime?.value),
    ...groupSizes(item),
    image: item.image ? String(item.image).trim() : null,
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

/** Older files may not have the line yet, so it goes under the weight. */
export function setRating(yaml: string, rating: number): string {
  const line = /^bggRating:(?:[ \t]*[\d.]+)?/m;
  return line.test(yaml) ? yaml.replace(line, `bggRating: ${rating}`) : yaml.replace(/^bggWeight:.*$/m, m => `${m}\nbggRating: ${rating}`);
}

/** Like setWeight, for a list. Older files may not have the line yet, so it goes under `players`. */
export function setList(yaml: string, field: 'bestWith' | 'lessWith', counts: number[]): string {
  const value = `${field}: [${counts.join(', ')}]`;
  const line = new RegExp(`^${field}:[ \\t]*(\\[[^\\]]*\\])?`, 'm');
  return line.test(yaml) ? yaml.replace(line, value) : yaml.replace(/^players:.*$/m, m => `${m}\n${value}`);
}

/** From BGG_TOKEN, or from the host's Mac Keychain. Never from a file in this public project. */
function findToken(): string | undefined {
  if (process.env.BGG_TOKEN) return process.env.BGG_TOKEN;
  if (process.platform !== 'darwin') return undefined;
  try {
    return execFileSync('security', ['find-generic-password', '-s', 'bgg-token', '-w'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  } catch {
    return undefined;
  }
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

/** Saves a small copy, so the site never asks BGG for anything while guests use it. */
async function saveCover({ bggId, image }: Thing): Promise<boolean> {
  const path = join(COVERS, `${bggId}.jpg`);
  if (!image || existsSync(path)) return false;
  const reply = await fetch(image);
  if (!reply.ok) throw new Error(`The cover for game ${bggId} could not be downloaded (${reply.status}). Try again later.`);
  mkdirSync(COVERS, { recursive: true });
  await sharp(Buffer.from(await reply.arrayBuffer())).resize(700, 700, { fit: 'inside' }).flatten({ background: '#fff' }).jpeg({ quality: 82 }).toFile(path);
  return true;
}

async function main() {
  const token = findToken();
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
    const plays = (n: number) => game.players.includes(n) || (game.andUp && n > Math.max(...game.players));
    let changed = thing.weight ? setWeight(text, thing.weight) : text;
    if (thing.rating) changed = setRating(changed, thing.rating);
    changed = setList(changed, 'lessWith', thing.lessWith.filter(plays));
    changed = setList(changed, 'bestWith', thing.bestWith.filter(plays));
    writeFileSync(path, changed);
    if (await saveCover(thing)) console.log(`${game.title}: cover saved`);
    console.log(`${game.title}: weight ${thing.weight ?? 'not rated yet'}, rating ${thing.rating ?? 'not rated yet'} (BGG calls it "${thing.name}")`);
    for (const d of differences(game, thing)) console.log(`  not changed, please check ${d}`);
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await main().catch(e => { console.error(`\n${(e as Error).message}\n`); process.exit(1); });
}
