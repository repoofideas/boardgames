import { expect, test, type Page } from '@playwright/test';
import { readdirSync, readFileSync } from 'node:fs';
import { expectAccessible } from './helpers';

const LIST = 'suggestions/?n=4&xp=new&t=hour&s=3';
const PAIR = 'suggestions/?n=4&xp=new&t=evening&plan=pair&s=3';
const shown = (page: Page) => page.locator('#picks .spine').evaluateAll(els => els.map(e => (e as HTMLElement).dataset.game!));
const youPick = (page: Page) => page.getByRole('button', { name: /You pick for us|Pick again/ });
const h1 = (page: Page) => page.getByRole('heading', { level: 1 });

for (const motion of ['no-preference', 'reduce'] as const) {
  test.describe(`motion ${motion}`, () => {
    test.use({ contextOptions: { reducedMotion: motion } });
    test('"You pick for us" chooses one of the boxes and puts it on top', async ({ page }) => {
      await page.goto(LIST);
      const before = await shown(page);
      await youPick(page).click();
      await expect(h1(page)).toHaveText(/^Tonight you’re playing .+!$/, { useInnerText: true, ignoreCase: true });
      const after = await shown(page);
      expect([...after].sort()).toEqual([...before].sort());
      await expect(h1(page)).toContainText(await page.locator('#picks .name').first().innerText(), { useInnerText: true, ignoreCase: true });
      await expect(page.getByText('Or one of these').filter({ visible: true })).toHaveCount(after.length > 1 ? 1 : 0);
      await expect(page.getByText('Easiest first.')).toBeHidden();
      await expectAccessible(page);

      await youPick(page).click();
      await expect.poll(async () => (await shown(page))[0]).not.toBe(after[0]);
    });
  });
}

test('the choice is still there after opening the game and going back', async ({ page }) => {
  await page.goto(LIST);
  await youPick(page).click();
  await expect(h1(page)).toHaveText(/Tonight/, { useInnerText: true, ignoreCase: true });
  const chosen = (await shown(page))[0];
  await page.locator('#picks .spine').first().click();
  await expect(page).toHaveURL(/games\//);
  await page.goBack();
  await expect(h1(page)).toHaveText(/Tonight/, { useInnerText: true, ignoreCase: true });
  expect((await shown(page))[0]).toBe(chosen);
});

test('it can choose a pair too', async ({ page }) => {
  await page.goto(PAIR);
  test.skip(Number(await page.locator('#picks').getAttribute('data-pairs')) < 2, 'only one pair fits');
  await youPick(page).click();
  await expect(h1(page)).toHaveText(/^Tonight: .+, then .+!$/, { useInnerText: true, ignoreCase: true });
  const names = await page.locator('#picks .name').allInnerTexts();
  for (const name of names) await expect(h1(page)).toContainText(name, { useInnerText: true, ignoreCase: true });
});

const HEADINGS = {
  en: ['Just you?', 'Two of you?', 'Three of you?', 'Four of you?', 'Five of you?', 'Six of you?', 'Seven or more?'],
  ko: ['혼자세요?', '두 분이세요?', '세 분이세요?', '네 분이세요?', '다섯 분이세요?', '여섯 분이세요?', '일곱 분 이상이세요?'],
};
for (const lang of ['en', 'ko'] as const) {
  test.describe(lang, () => {
    test.use({ locale: lang === 'en' ? 'en-US' : 'ko-KR' });
    test(`each group size gets its own greeting in ${lang}`, async ({ page }) => {
      for (const [i, text] of HEADINGS[lang].entries()) {
        await page.goto(`suggestions/?n=${i + 1}&xp=new&t=hour&s=1`);
        await expect(h1(page)).toContainText(text, { useInnerText: true, ignoreCase: true });
      }
    });
  });
}

test('host’s picks wear a sticker, and only they do', async ({ page }) => {
  const picks = readdirSync('src/content/games').filter(f => /^[^_].*\.yaml$/.test(f))
    .filter(f => /^hostPick: true/m.test(readFileSync(`src/content/games/${f}`, 'utf8'))).map(f => f.replace('.yaml', ''));
  expect(picks.length).toBeGreaterThan(0);
  await page.goto('games/');
  const worn = await page.locator('.spine:has(.sticker)').evaluateAll(els => els.map(e => (e as HTMLElement).dataset.game!));
  expect(worn.sort()).toEqual(picks.sort());
  await page.goto(`games/${picks[0]}/`);
  await expect(page.locator('.sticker')).toContainText('Host’s pick');
});
