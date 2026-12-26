import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { gameSchema } from './lib/game-schema';

const games = defineCollection({
  loader: glob({ base: process.env.GAMES_DIR ?? './src/content/games', pattern: '[!_]*.yaml' }),
  schema: ({ image }) => gameSchema(image()),
});

export const collections = { games };
