/** Games rated this highly get a large picture. */
export const FAVOURITE = 8;

/** A BGG number as guests see it, with one decimal. */
export const score = (n: number | null | undefined): string | null => (n ? (Math.round(n * 10) / 10).toFixed(1) : null);

/** Judged on the number guests see, so a game showing 8.0 is never small. */
export const isFavourite = (rating: number | null | undefined): boolean => Number(score(rating) ?? 0) >= FAVOURITE;

export type Size = 'large' | 'small' | 'alone';

/** Small pictures go two to a row. One left over keeps its small size, in a row of its own. */
export function sizes(large: boolean[]): Size[] {
  const result: Size[] = [];
  for (let i = 0; i < large.length; i++) {
    if (large[i]) result.push('large');
    else if (i + 1 < large.length && !large[i + 1]) { result.push('small', 'small'); i++; }
    else result.push('alone');
  }
  return result;
}
