import AxeBuilder from '@axe-core/playwright';
import { expect, type Page } from '@playwright/test';

export async function expectAccessible(page: Page) {
  // Judge the page as guests read it, once everything has stopped moving.
  await page.evaluate(() => Promise.allSettled(document.getAnimations().map(a => a.finished)).then(() => {}));
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations.map(v => `${v.id}: ${v.nodes.map(n => n.target).join(', ')}`)).toEqual([]);
}

/** Every bilingual pair must show exactly one language. */
export async function expectOnly(page: Page, lang: 'en' | 'ko') {
  await expect(page.locator('html')).toHaveAttribute('lang', lang);
  const other = lang === 'en' ? 'ko' : 'en';
  expect(await page.locator(`[data-t][lang=${lang}]:visible`).count()).toBeGreaterThan(0);
  await expect(page.locator(`[data-t][lang=${other}]:visible`)).toHaveCount(0);
}
