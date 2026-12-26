import { expect, test } from '@playwright/test';
import { expectOnly } from './helpers';

test.describe('Korean phone', () => {
  test.use({ locale: 'ko-KR' });
  test('starts in Korean, title included', async ({ page }) => {
    await page.goto('games/');
    await expectOnly(page, 'ko');
    await expect(page).toHaveTitle(/게임/);
  });
});

test.describe('English phone', () => {
  test.use({ locale: 'en-US' });
  test('starts in English and remembers a switch', async ({ page }) => {
    await page.goto('games/');
    await expectOnly(page, 'en');
    await page.getByRole('button', { name: '한국어' }).click();
    await expectOnly(page, 'ko');
    await expect(page.getByRole('button', { name: '한국어' })).toHaveAttribute('aria-pressed', 'true');
    await page.reload();
    await expectOnly(page, 'ko');
    await page.locator('[data-game=cascadia]').click();
    await expect(page).toHaveURL(/cascadia/);
    await expectOnly(page, 'ko');
  });

  test('still switches when the phone blocks storage', async ({ page }) => {
    const errors: Error[] = [];
    page.on('pageerror', e => errors.push(e));
    await page.addInitScript(() => {
      Object.defineProperty(window, 'localStorage', { get() { throw new Error('blocked'); } });
    });
    await page.goto('games/');
    await page.getByRole('button', { name: '한국어' }).click();
    await expectOnly(page, 'ko');
    expect(errors).toEqual([]);
  });
});
