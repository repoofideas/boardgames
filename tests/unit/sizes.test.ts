import { expect, test } from 'vitest';
import { isFavourite, score, sizes } from '../../src/lib/sizes';

test('games rated 8 or higher, as shown, are favourites', () => {
  expect([8.7, 8, 7.96, 7.94, 5.6, null, undefined].map(isFavourite)).toEqual([true, true, true, false, false, false, false]);
  expect(score(7.96)).toBe('8.0');
  expect(score(null)).toBeNull();
});

test('a small picture with no small neighbour sits alone in its row', () => {
  expect(sizes([false, false, true, false, true, false, false, false])).toEqual(['small', 'small', 'large', 'alone', 'large', 'small', 'small', 'alone']);
  expect(sizes([true, true])).toEqual(['large', 'large']);
  expect(sizes([])).toEqual([]);
});
