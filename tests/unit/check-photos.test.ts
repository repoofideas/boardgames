import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import sharp from 'sharp';
import { afterAll, beforeAll, expect, test } from 'vitest';
import { checkPhoto } from '../../scripts/check-photos';

let dir: string;
beforeAll(() => { dir = mkdtempSync(join(tmpdir(), 'photos-')); });
afterAll(() => rmSync(dir, { recursive: true }));
const picture = () => sharp({ create: { width: 40, height: 30, channels: 3, background: 'red' } });

test('a normal photo is fine', async () => {
  await picture().jpeg().toFile(join(dir, 'ok.jpg'));
  expect(await checkPhoto(join(dir, 'ok.jpg'))).toBeNull();
});

test('a photo that knows where it was taken is refused', async () => {
  const path = join(dir, 'home.jpg');
  await picture()
    .withExif({ IFD3: { GPSLatitudeRef: 'N', GPSLatitude: '37/1 33/1 0/1', GPSLongitudeRef: 'E', GPSLongitude: '126/1 58/1 0/1' } })
    .jpeg().toFile(path);
  const message = await checkPhoto(path);
  expect(message).toContain('home.jpg');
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
