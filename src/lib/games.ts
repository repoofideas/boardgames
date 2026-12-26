import { getCollection } from 'astro:content';

/** Every game, easiest first, then by name. */
export async function allGames() {
  const games = await getCollection('games');
  return games.sort((a, b) => a.data.level - b.data.level || a.data.title.localeCompare(b.data.title));
}
