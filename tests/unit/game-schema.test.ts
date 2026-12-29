import { z } from 'astro/zod';
import { expect, test } from 'vitest';
import { gameSchema, toPickGame } from '../../src/lib/game-schema';
import { validGame } from './fixture';

const schema = gameSchema(z.string());

test.each([
  ['missing Korean text', { theme: { en: 'x' } }, 'theme.ko'],
  ['blank text', { theme: { en: ' ', ko: 'x' } }, 'theme.en'],
  ['min above max', { minutes: { min: 60, max: 30 } }, 'minutes'],
  ['no player counts', { players: [] }, 'players'],
  ['level 5', { level: 5 }, 'level'],
  ['unknown colour', { colour: 'beige' }, 'colour'],
  ['half a location', { location: { en: 'Top shelf', ko: null } }, 'location.ko'],
  ['non-YouTube video', { video: { en: 'https://example.com' } }, 'video.en'],
  ['unknown mood', { moods: ['sleepy'] }, 'moods.0'],
  ['weight above 5', { bggWeight: 6 }, 'bggWeight'],
])('rejects %s', (_name, change, path) => {
  const result = schema.safeParse({ ...validGame(), ...change });
  expect(result.success).toBe(false);
  expect(result.error!.issues.map(i => i.path.join('.'))).toContain(path);
});

test('rejects a misspelled field and names it', () => {
  const result = schema.safeParse({ ...validGame(), tilte: 'x' });
  expect(JSON.stringify(result.error!.issues)).toContain('tilte');
});

test('blank and missing optional fields are both valid', () => {
  expect(schema.safeParse(validGame()).success).toBe(true);
  const { titleKo, bggId, bggWeight, photo, location, andUp, askHost, ...required } = validGame();
  expect(schema.safeParse(required).success).toBe(true);
});

test('toPickGame keeps what the picker needs', () => {
  expect(toPickGame('cascadia', schema.parse(validGame()))).toEqual({
    id: 'cascadia', level: 2, weight: null, players: [1, 2, 3, 4], andUp: false, maxMinutes: 45, askHost: false, bestWith: [], lessWith: [], moods: [],
  });
});

test.each([['themeShort', 40], ['description', 90]] as const)('%s longer than %i characters is refused plainly', (field, max) => {
  const withText = (ko: string) => gameSchema(z.any()).safeParse({ ...validGame(), [field]: { en: 'a', ko } });
  expect(withText('가'.repeat(max)).success).toBe(true);
  const result = withText('가'.repeat(max + 1));
  expect(result.error!.issues[0]).toMatchObject({ path: [field, 'ko'], message: `is too long; keep it to ${max} characters` });
});
