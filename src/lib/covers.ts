import type { ImageMetadata } from 'astro';

const files = import.meta.glob<ImageMetadata>('../assets/covers/*.jpg', { eager: true, import: 'default' });

/** BoardGameGeek's cover for a game, once `npm run bgg` has fetched it. */
export const coverFor = (bggId: number | null | undefined): ImageMetadata | undefined => files[`../assets/covers/${bggId}.jpg`];
