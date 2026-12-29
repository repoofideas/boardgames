import { readdirSync, readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { score } from '../../src/lib/sizes';
import { expectAccessible } from './helpers';

const ids = readdirSync('src/content/games').filter(f => /^[^_].*\.yaml$/.test(f)).map(f => f.replace('.yaml', ''));

test('browse all lists every game, easiest first', async ({ page }) => {
  await page.goto('games/');
  const spines = page.locator('.spine');
  await expect(spines).toHaveCount(ids.length);
  await expect(page.getByRole('heading', { level: 1 })).toContainText(String(ids.length));
  const shown = await spines.evaluateAll(els => els.map(e => (e as HTMLElement).dataset.game!));
  const weights = shown.map(id => Number(readFileSync(`src/content/games/${id}.yaml`, 'utf8').match(/^bggWeight:\s*([\d.]+)/m)?.[1])).filter(Boolean);
  expect(weights.length).toBeGreaterThan(1);
  expect(weights).toEqual([...weights].sort((a, b) => a - b));
});

test('heavier games stand on thicker lines', async ({ page }) => {
  await page.goto('games/');
  const depth = (id: string) => page.locator(`[data-game=${id}] .picture`).evaluate(e => parseFloat(getComputedStyle(e, '::after').height));
  const [flip, cascadia, wyrmspan, arcs] = await Promise.all(['flip-7', 'cascadia', 'wyrmspan', 'arcs'].map(depth));
  expect([flip, cascadia, wyrmspan, arcs]).toEqual([flip, cascadia, wyrmspan, arcs].sort((a, b) => a! - b!));
  expect(new Set([flip, cascadia, wyrmspan, arcs]).size).toBe(4);
});

const field = (id: string, name: string) => Number(readFileSync(`src/content/games/${id}.yaml`, 'utf8').match(new RegExp(`^${name}:\\s*([\\d.]+)`, 'm'))?.[1] ?? 0);

test('covers show the weight and rating, and only highly rated games are large', async ({ page }) => {
  await page.goto('games/');
  const width: Record<string, number> = {};
  for (const id of ids) {
    const spine = page.locator(`[data-game=${id}]`);
    const [weight, rating] = [field(id, 'bggWeight'), field(id, 'bggRating')];
    await expect(spine.locator('.score.weight [lang=en]')).toHaveText(weight ? [`Weight ${score(weight)}`] : []);
    await expect(spine.locator('.score.rating [lang=en]')).toHaveText(rating ? [`Rating ${score(rating)}`] : []);
    width[id] = (await spine.boundingBox())!.width;
    // The numbers stay on the picture.
    if (weight && rating) {
      const [tags, frame] = [(await spine.locator('.scores').boundingBox())!, (await spine.locator('.frame').boundingBox())!];
      expect(tags.width, id).toBeLessThanOrEqual(frame.width + 1);
    }
  }
  const good = ids.filter(id => Number(score(field(id, 'bggRating'))) >= 8);
  expect(good.length).toBeGreaterThan(1);
  const rest = ids.filter(id => !good.includes(id));
  expect(Math.min(...good.map(id => width[id]!))).toBeGreaterThan(1.5 * Math.max(...rest.map(id => width[id]!)));
});

test('every box has a picture', async ({ page }) => {
  await page.goto('games/');
  await expect(page.locator('.spine .art')).toHaveCount(ids.length);
  // Every cover that was fetched is used, and really loads.
  const covers = readdirSync('src/assets/covers').length;
  await expect(page.locator('.spine img.art')).toHaveCount(covers);
  const broken = await page.locator('.spine img.art').evaluateAll(els => Promise.all(els.map(async e => {
    const img = e as HTMLImageElement; img.loading = 'eager'; await img.decode().catch(() => {}); return img.naturalWidth === 0;
  })));
  expect(broken).not.toContain(true);
});

test('a game page has its sections in order', async ({ page }) => {
  await page.goto('games/cascadia/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(/Cascadia/);
  const order = await page.locator('[data-section]').evaluateAll(els => els.map(e => (e as HTMLElement).dataset.section));
  expect(order).toEqual(['title', 'description', 'photo', 'facts', 'weight', 'theme', 'what-you-do', 'pick-it-if', 'video']);
  await expect(page.locator('[data-section=facts]')).toContainText('1 to 6 players');
  await expect(page.locator('[data-section=facts]')).toContainText('30 to 45 min');
});

test('every game explains its weight, with a number and bar only when it has a score', async ({ page }) => {
  for (const id of ids) {
    const scored = /^bggWeight:\s*\d/m.test(readFileSync(`src/content/games/${id}.yaml`, 'utf8'));
    await page.goto(`games/${id}/`);
    const weight = page.locator('[data-section=weight]');
    await expect(weight).toContainText('Uno sits near 1.');
    await expect(weight.getByText(/^Weight: [1-5]\.\d out of 5$/), id).toHaveCount(scored ? 1 : 0);
    await expect(weight.locator('[data-weight-bar]'), id).toHaveCount(scored ? 1 : 0);
  }
});

test.describe('in Korean', () => {
  test.use({ locale: 'ko-KR' });
  test('uses the Korean video when there is one', async ({ page }) => {
    await page.goto('games/cascadia/');
    const link = page.locator('[data-section=video] a:visible');
    await expect(link).toHaveAttribute('href', /lltBkclCDmM/);
    await expect(link).not.toContainText('영어');
  });
  test('labels the English video when there is no Korean one', async ({ page }) => {
    await page.goto('games/wyrmspan/');
    const link = page.locator('[data-section=video] a:visible');
    await expect(link).toHaveAttribute('href', /sQSkGQV_Pxg/);
    await expect(link).toContainText('영어 영상');
  });
  test('shows the Korean title beside the English one', async ({ page }) => {
    await page.goto('games/cascadia/');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Cascadia');
    await expect(page.getByText('캐스캐디아', { exact: true })).toBeVisible();
  });
});

test('Pandemic Legacy says to ask the host first', async ({ page }) => {
  await page.goto('games/pandemic-legacy-season-1/');
  await expect(page.getByText('Ask the host first')).toBeVisible();
  await page.goto('games/');
  await expect(page.locator('[data-game=pandemic-legacy-season-1]')).toContainText('Ask the host first');
});

for (const path of ['', 'games/', 'games/cascadia/', 'games/flip-7/', 'games/pandemic-legacy-season-1/', 'games/wyrmspan/']) {
  test(`/${path} is private, self-contained, fits the screen and is accessible`, async ({ page }) => {
    const outside: string[] = [];
    page.on('request', r => { if (!r.url().startsWith('http://localhost:4329/boardgames/') && !r.url().startsWith('data:')) outside.push(r.url()); });
    await page.goto(path);
    await page.waitForLoadState('networkidle');
    expect(outside).toEqual([]);
    await expect(page.locator('meta[name=robots]')).toHaveAttribute('content', 'noindex');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    await expectAccessible(page);
  });
}
