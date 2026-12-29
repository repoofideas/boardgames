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
  const game = readFileSync('tests/fixtures/game.yaml', 'utf8').replace(/^photo:.*$/m, 'photo: ./box.jpg');
  writeFileSync(join(dir, 'test-game.yaml'), game);

  execFileSync('npx', ['astro', 'build', '--outDir', join(dir, 'dist')], {
    env: { ...process.env, GAMES_DIR: `./${dir}` }, stdio: 'pipe',
  });

  const html = readFileSync(join(dir, 'dist/games/test-game/index.html'), 'utf8');
  const src = html.match(/<img[^>]+src="([^"]+)"/)![1]!;
  const built = await sharp(join(dir, 'dist', src.replace(/^.*?(?=_astro\/)/, ''))).metadata();
  expect(built.width).toBeLessThanOrEqual(1200);
  expect(built.height!).toBeGreaterThan(built.width!);
  expect(built.exif).toBeUndefined();
  // The untouched original must not be published next to the small copies.
  const published = readdirSync(join(dir, 'dist'), { recursive: true }).map(String).filter(f => /box/.test(f));
  expect(published.length).toBeGreaterThan(0);
  for (const f of published) {
    const { width, exif } = await sharp(join(dir, 'dist', f)).metadata();
    expect(width, f).toBeLessThanOrEqual(1200);
    expect(exif, f).toBeUndefined();
  }
}, 60_000);

function buildWithWeight(weight: string) {
  clean();
  mkdirSync(dir, { recursive: true });
  const game = readFileSync('tests/fixtures/game.yaml', 'utf8').replace(/^bggWeight:.*$/m, `bggWeight: ${weight}`);
  writeFileSync(join(dir, 'test-game.yaml'), game);
  execFileSync('npx', ['astro', 'build', '--outDir', join(dir, 'dist')], {
    env: { ...process.env, GAMES_DIR: `./${dir}` }, stdio: 'pipe',
  });
  return readFileSync(join(dir, 'dist/games/test-game/index.html'), 'utf8');
}

test('a game with a weight shows the score, a bar and the BGG credit', () => {
  const html = buildWithWeight('1.85');
  expect(html).toContain('Weight: 1.9 out of 5');
  expect(html).toContain('난이도: 5점 중 1.9');
  expect(html).toContain('data-weight-bar');
  expect(html).toContain('href="https://boardgamegeek.com"');
}, 60_000);

test('without any weights there is no score and no credit', () => {
  const html = buildWithWeight('');
  expect(html).not.toContain('out of 5');
  expect(html).not.toContain('data-weight-bar');
  expect(html).not.toContain('boardgamegeek.com');
}, 60_000);
