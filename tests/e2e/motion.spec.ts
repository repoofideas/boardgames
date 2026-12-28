import { expect, test, type Page } from '@playwright/test';

const LIST = 'suggestions/?n=4&xp=new&t=hour&s=3';
const moving = (page: Page) => page.locator('#picks > li').evaluateAll(els =>
  els.map(e => getComputedStyle(e).animationName).filter(n => n !== 'none').length);
const named = (page: Page) => page.locator('.spine .art').evaluateAll(els =>
  els.filter(e => getComputedStyle(e).viewTransitionName !== 'none').length);

test('suggested boxes drop in, heaviest first, and end up in place', async ({ page }) => {
  await page.goto(LIST);
  const boxes = page.locator('#picks > li');
  const count = await boxes.count();
  expect(count).toBeGreaterThan(1);
  expect(await moving(page)).toBe(count);
  const delays = await boxes.evaluateAll(els => els.map(e => parseFloat(getComputedStyle(e).animationDelay)));
  expect(delays).toEqual([...delays].sort((a, b) => b - a));
  const total = await boxes.evaluateAll(els => Math.max(...els.map(e => {
    const s = getComputedStyle(e); return parseFloat(s.animationDelay) + parseFloat(s.animationDuration);
  })));
  expect(total).toBeLessThanOrEqual(1.1);
  await boxes.evaluateAll(els => Promise.all(els.flatMap(e => e.getAnimations().map(a => a.finished))));
  expect(await boxes.evaluateAll(els => els.every(e => ['none', 'matrix(1, 0, 0, 1, 0, 0)'].includes(getComputedStyle(e).transform)))).toBe(true);
});

test('going back does not replay the drop', async ({ page }) => {
  await page.goto(LIST);
  await page.locator('#picks .spine').first().click();
  await expect(page).toHaveURL(/games\//);
  await page.goBack();
  await expect(page.locator('#picks .spine').first()).toBeVisible();
  const running = await page.locator('#picks > li').evaluateAll(els => els.flatMap(e => e.getAnimations()).filter(a => a.playState === 'running').length);
  expect(running).toBe(0);
});

test('only the tapped box hands its picture to the game page', async ({ page }) => {
  await page.goto('games/');
  expect(await named(page)).toBe(0);
  await page.evaluate(() => addEventListener('click', e => e.preventDefault()));
  await page.locator('[data-game=cascadia]').click();
  await page.locator('[data-game=flip-7]').click();
  expect(await named(page)).toBe(1);
  await page.goto('games/flip-7/');
  await expect(page.locator('.cover .art')).toHaveCSS('view-transition-name', 'box-art');
});

test.describe('for guests who prefer less motion', () => {
  test.use({ contextOptions: { reducedMotion: 'reduce' } });
  test('nothing moves', async ({ page }) => {
    await page.goto(LIST);
    await expect(page.locator('#picks > li').first()).toBeVisible();
    expect(await moving(page)).toBe(0);
  });
});
