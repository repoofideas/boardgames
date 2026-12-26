import { execFileSync } from 'node:child_process';
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';
import { afterAll, expect, test } from 'vitest';

const dir = 'tests/.tmp-games';
const clean = () => rmSync(dir, { recursive: true, force: true });
afterAll(clean);

test('a huge sideways phone photo comes out upright, small and without hidden details', async () => {
  clean();
  mkdirSync(dir, { recursive: true });
  // Orientation 6 means "turn me clockwise": stored 4000x3000, meant to be seen as 3000x4000.
  await sharp({ create: { width: 4000, height: 3000, channels: 3, background: 'red' } })
    .withMetadata({ orientation: 6 }).jpeg().toFile(join(dir, 'box.jpg'));
  const game = readFileSync('src/content/games/flip-7.yaml', 'utf8').replace(/^photo:.*$/m, 'photo: ./box.jpg');
  writeFileSync(join(dir, 'flip-7.yaml'), game);

  execFileSync('npx', ['astro', 'build', '--outDir', join(dir, 'dist')], {
    env: { ...process.env, GAMES_DIR: `./${dir}` }, stdio: 'pipe',
  });

  const html = readFileSync(join(dir, 'dist/games/flip-7/index.html'), 'utf8');
  const src = html.match(/<img[^>]+src="([^"]+)"/)![1]!;
  const built = await sharp(join(dir, 'dist', src.replace('/boardgames/', ''))).metadata();
  expect(built.width).toBeLessThanOrEqual(1200);
  expect(built.height!).toBeGreaterThan(built.width!);
  expect(built.exif).toBeUndefined();
  // The untouched original must not be published next to it.
  const published = readdirSync(join(dir, 'dist'), { recursive: true }).map(String).filter(f => /box/.test(f));
  expect(published).toHaveLength(1);
}, 60_000);
