import { expect, test, type Page } from '@playwright/test';
import { expectAccessible } from './helpers';

const choose = (page: Page, name: string) => page.getByRole('radio', { name, exact: true }).check();
const guests = (page: Page) => page.locator('.scene [data-guest]').filter({ visible: true });
const boxes = (page: Page) => page.locator('.scene [data-box]').filter({ visible: true });
const turn = (page: Page, name: RegExp) => page.getByRole('button', { name });
const roll = (page: Page) => page.getByRole('button', { name: 'Show us some games' });

test('one question at a time, and each answer moves the piece on', async ({ page }) => {
  await page.goto('');
  await expect(page.getByRole('radio', { name: '4', exact: true })).toBeVisible();
  await expect(page.getByText('What have you played before?')).toBeHidden();
  await expect(page.locator('#track')).toHaveAttribute('data-at', '0');
  await choose(page, '4');
  await expect(page.getByRole('group', { name: 'What have you played before?' })).toBeVisible();
  await expect(page.getByRole('radio', { name: '4', exact: true })).toBeHidden();
  await expect(page.locator('#track')).toHaveAttribute('data-at', '1');
});

test('the table fills up with the guests and their games', async ({ page }) => {
  await page.goto('');
  await expect(guests(page)).toHaveCount(0);
  await choose(page, '7+');
  await expect(guests(page)).toHaveCount(7);
  await turn(page, /^Question 1/).click();
  await choose(page, '3');
  await expect(guests(page)).toHaveCount(3);
  await choose(page, 'Lots, bring on the big boxes');
  await expect(boxes(page)).toHaveCount(3);
  await choose(page, 'Solving a puzzle');
  await expect(page.locator('.scene g[data-mood=puzzle]')).toBeVisible();
  await choose(page, '1+ hours');
  await expect(page.locator('.scene g[data-when=evening]')).toBeVisible();
});

test('guests can go back to an earlier question, but not skip ahead', async ({ page }) => {
  await page.goto('');
  await expect(turn(page, /^Question 2/)).toBeDisabled();
  await choose(page, '4');
  await turn(page, /^Question 1/).click();
  await expect(page.getByRole('radio', { name: '4', exact: true })).toBeChecked();
  await page.getByRole('button', { name: 'Next' }).click();
  await expect(page.getByText('What have you played before?')).toBeVisible();
});

test('the die rolls once, and is ready again after going back', async ({ page }) => {
  await page.goto('?n=4&xp=new&t=hour&s=1');
  await roll(page).click();
  await expect(page.locator('.scene')).toHaveClass(/rolling/);
  await expect(page).toHaveURL(/suggestions/);
  await page.goBack();
  await expect(page.locator('.scene')).not.toHaveClass(/rolling/);
  await roll(page).click();
  await expect(page).toHaveURL(/suggestions/);
});

test.describe('reduced motion', () => {
  test.use({ contextOptions: { reducedMotion: 'reduce' } });
  test('goes straight to the games', async ({ page }) => {
    await page.goto('?n=4&xp=new&t=hour&s=1');
    await roll(page).click();
    await expect(page).toHaveURL(/suggestions/);
  });
});

for (const locale of ['en-US', 'ko-KR']) {
  test.describe(locale, () => {
    test.use({ locale });
    test('every turn is accessible and keeps the button on screen', async ({ page }) => {
      await page.goto('?n=7&xp=lots&t=evening&plan=pair&s=1');
      for (let i = 0; i < 5; i++) {
        await page.locator('#track button').nth(i).click();
        await expectAccessible(page);
        await expect(page.locator('#questions [type=submit]')).toBeInViewport({ ratio: 1 });
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      }
    });
  });
}

test.describe('narrow phone', () => {
  test.use({ viewport: { width: 340, height: 700 } });
  test('Next never covers the question', async ({ page }) => {
    await page.goto('?n=4&xp=new&mood=team&t=hour&s=1');
    for (let i = 0; i < 3; i++) {
      await page.locator('#track button').nth(i).click();
      await page.evaluate(() => Promise.allSettled(document.getAnimations().map(a => a.finished)));
      const text = await page.locator('fieldset:visible legend [lang=en]').evaluate(e => { const r = document.createRange(); r.selectNodeContents(e); return Math.max(...[...r.getClientRects()].map(c => c.right)); });
      expect(text).toBeLessThanOrEqual((await page.locator('#next').boundingBox())!.x);
    }
  });
});
