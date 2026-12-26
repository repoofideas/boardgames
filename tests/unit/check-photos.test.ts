import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import sharp from 'sharp';
import { afterAll, beforeAll, expect, test } from 'vitest';
import { checkPhoto, findPhotos } from '../../scripts/check-photos';

let dir: string;
beforeAll(() => { dir = mkdtempSync(join(tmpdir(), 'photos-')); });
afterAll(() => rmSync(dir, { recursive: true }));
const picture = () => sharp({ create: { width: 40, height: 30, channels: 3, background: 'red' } });

test('a normal photo is fine', async () => {
  await picture().jpeg().toFile(join(dir, 'ok.jpg'));
  expect(await checkPhoto(join(dir, 'ok.jpg'))).toBeNull();
});

test.each(['jpeg', 'png', 'webp'] as const)('a %s photo that knows where it was taken is refused', async format => {
  const path = join(dir, `home.${format}`);
  await picture()
    .withExif({ IFD3: { GPSLatitudeRef: 'N', GPSLatitude: '37/1 33/1 0/1', GPSLongitudeRef: 'E', GPSLongitude: '126/1 58/1 0/1' } })
    .toFormat(format).toFile(path);
  const message = await checkPhoto(path);
  expect(message).toContain(`home.${format}`);
  expect(message).toContain('location');
});

test.each(['box.heic', 'renamed.jpg'])('an HEIC photo called %s is refused', async name => {
  const path = join(dir, name);
  writeFileSync(path, Buffer.concat([Buffer.from([0, 0, 0, 24]), Buffer.from('ftypheic'), Buffer.alloc(32)]));
  const message = await checkPhoto(path);
  expect(message).toContain(name);
  expect(message).toContain('JPG');
});

test('a file that is not a picture is refused', async () => {
  writeFileSync(join(dir, 'notes.jpg'), 'hello');
  expect(await checkPhoto(join(dir, 'notes.jpg'))).toContain('notes.jpg');
});

test('photos are found wherever they were uploaded among the games', () => {
  const games = join(dir, 'games');
  mkdirSync(join(games, 'photos/new'), { recursive: true });
  for (const f of ['a.yaml', 'b.jpg', 'photos/.gitkeep', 'photos/c.HEIC', 'photos/new/d.webp']) writeFileSync(join(games, f), '');
  expect(findPhotos(games).sort()).toEqual(['b.jpg', 'photos/c.HEIC', 'photos/new/d.webp'].map(f => join(games, f)));
});
