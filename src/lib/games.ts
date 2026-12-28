import { getCollection } from 'astro:content';
import { toPickGame } from './game-schema';
import { byWeight } from './pick';

/** Every game, easiest first. */
export async function allGames() {
  const games = await getCollection('games');
  return games.sort((a, b) => byWeight(toPickGame(a.id, a.data), toPickGame(b.id, b.data)));
}
