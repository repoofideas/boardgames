import { expect, test } from 'vitest';
import { bestText, minutesText, playersText } from '../../src/lib/format';

test.each([
  [[1, 2, 3, 4], false, '1 to 4 players', '1~4명'],
  [[1, 2, 3, 4, 6], false, '1 to 4, or 6 players', '1~4명 또는 6명'],
  [[4, 2, 3], false, '2 to 4 players', '2~4명'],
  [[1, 2], false, '1 or 2 players', '1~2명'],
  [[2], false, '2 players', '2명'],
  [[1], false, '1 player', '1명'],
  [[3], true, '3 or more players', '3명 이상'],
  [[2, 3, 4], true, '2 or more players', '2명 이상'],
])('playersText %j andUp=%s', (players, andUp, en, ko) => {
  expect(playersText({ players, andUp }, 'en')).toBe(en);
  expect(playersText({ players, andUp }, 'ko')).toBe(ko);
});

test.each([
  [30, 45, '30 to 45 min', '30~45분'],
  [20, 20, '20 min', '20분'],
])('minutesText %i-%i', (min, max, en, ko) => {
  expect(minutesText({ minutes: { min, max } }, 'en')).toBe(en);
  expect(minutesText({ minutes: { min, max } }, 'ko')).toBe(ko);
});

test.each([
  [[4], '4', '4명'], [[3, 4], '3 or 4', '3~4명'], [[8, 9, 10, 11], '8 to 11', '8~11명'],
])('bestText %j', (counts, en, ko) => {
  expect(bestText(counts, 'en')).toBe(`Best with ${en}`);
  expect(bestText(counts, 'ko')).toBe(`${ko}이 딱 좋아요`);
});
