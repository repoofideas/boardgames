import { expect, test, type Page } from '@playwright/test';
import { expectAccessible } from './helpers';

const choose = (page: Page, name: string) => page.getByRole('radio', { name, exact: true }).check();
const go = (page: Page) => page.getByRole('button', { name: 'Show us some games' });
const shown = (page: Page) => page.locator('#picks .spine').evaluateAll(els => els.map(e => (e as HTMLElement).dataset.game));

async function answer(page: Page, ...answers: string[]) {
  await page.goto('');
  for (const a of answers) await choose(page, a);
  await go(page).click();
  await expect(page).toHaveURL(/suggestions/);
  await expect(page.locator('#picks .spine').first()).toBeVisible();
}
const SHORT = ['4', 'Monopoly, Uno, that sort of thing', 'Surprise us', 'About an hour'];
const PAIR = ['4', 'Monopoly, Uno, that sort of thing', 'Surprise us', '1+ hours', 'A warm-up, then a big one'];

test('the button waits for every visible question', async ({ page }) => {
  await page.goto('');
  await expect(go(page)).toBeDisabled();
  await choose(page, '4');
  await choose(page, 'Monopoly, Uno, that sort of thing');
  await choose(page, 'Surprise us');
  await expect(go(page)).toBeDisabled();
  await choose(page, 'About an hour');
  await expect(go(page)).toBeEnabled();
});

test('a long evening asks one more question, and forgets it again', async ({ page }) => {
  await page.goto('');
  const extra = page.getByText('How should the evening go?');
  await expect(extra).toBeHidden();
  await choose(page, '4');
  await choose(page, 'Monopoly, Uno, that sort of thing');
  await choose(page, 'Surprise us');
  await choose(page, '1+ hours');
  await expect(extra).toBeVisible();
  await expect(go(page)).toBeDisabled();
  await choose(page, 'Straight to one big game');
  await expect(go(page)).toBeEnabled();
  await page.getByRole('button', { name: /^Question 4/ }).click();
  await choose(page, 'About an hour');
  await expect(extra).toBeHidden();
  await choose(page, '1+ hours');
  await expect(go(page)).toBeDisabled();
});

test('suggests fitting games and keeps them after going back', async ({ page }) => {
  await answer(page, ...SHORT);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(/Four of you/, { useInnerText: true, ignoreCase: true });
  const before = await shown(page);
  expect(before.length).toBeGreaterThan(0);
  expect(before).not.toContain('pandemic-legacy-season-1');
  const levels = await page.locator('#picks .spine').evaluateAll(els => els.map(e => Number((e as HTMLElement).dataset.level)));
  expect(Math.max(...levels)).toBeLessThanOrEqual(2);
  await page.locator('#picks .spine').first().click();
  await expect(page).toHaveURL(/games\//);
  await page.goBack();
  await expect(page.locator('#picks .spine').first()).toBeVisible();
  expect(await shown(page)).toEqual(before);
});

test('change answers keeps them filled in', async ({ page }) => {
  await answer(page, ...PAIR);
  await page.getByRole('link', { name: 'Change answers' }).click();
  await expect(page.getByLabel('4', { exact: true })).toBeChecked();
  await expect(page.getByLabel('A warm-up, then a big one')).toBeChecked();
  await expect(go(page)).toBeEnabled();
});

test('an evening pair shows what to start with, what comes next, and the total', async ({ page }) => {
  await answer(page, ...PAIR);
  const items = page.locator('#picks > li');
  await expect(items).toHaveCount(2);
  await expect(items.nth(0).locator('.spine')).toHaveAttribute('data-level', '1');
  await expect(items.nth(1).locator('.spine')).toHaveAttribute('data-level', '3');
  await expect(items.nth(0)).toContainText('Start with');
  await expect(items.nth(1)).toContainText('Then');
  // The total is the two boxes' own times added together.
  const range = async (i: number) => {
    const n = (await items.nth(i).locator('.fact:nth-child(2) [lang=en]').innerText()).match(/\d+/g)!.map(Number);
    return [n[0]!, n.at(-1)!] as const;
  };
  const [a, b] = [await range(0), await range(1)];
  const [min, max] = [a[0] + b[0], a[1] + b[1]];
  await expect(page.locator('[data-note=pair] [lang=en]')).toHaveText(`About ${min === max ? min : `${min} to ${max}`} min in total`);
});

test('another pair is offered only when there is one', async ({ page }) => {
  await answer(page, ...PAIR);
  const another = page.getByRole('button', { name: 'Show another pair' });
  const pairs = Number(await page.locator('#picks').getAttribute('data-pairs'));
  if (pairs === 1) return expect(another).toBeHidden();
  const seen = new Set<string>();
  for (let i = 0; i < pairs; i++) {
    seen.add((await shown(page)).join());
    await another.click();
  }
  expect(seen.size).toBe(pairs);
  expect(seen).toContain((await shown(page)).join());
});

test('one big game shows a list without pair labels', async ({ page }) => {
  await answer(page, '4', 'Monopoly, Uno, that sort of thing', 'Surprise us', '1+ hours', 'Straight to one big game');
  await expect(page.locator('#picks .spine').first()).toHaveAttribute('data-level', '3');
  await expect(page.locator('.when:visible')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Show another pair' })).toBeHidden();
});

test('says so when games run longer than asked', async ({ page }) => {
  // Pretend every game is long, whatever the real catalogue holds.
  await page.route('**/suggestions/**', async route => {
    const response = await route.fetch();
    await route.fulfill({ response, body: (await response.text()).replace(/"maxMinutes":\d+/g, '"maxMinutes":200') });
  });
  await answer(page, '4', 'Monopoly, Uno, that sort of thing', 'Surprise us', 'Half an hour');
  await expect(page.getByText('These run a little longer')).toBeVisible();
  await expect(page.getByText('Easiest first.')).toBeHidden();
});

for (const [n, heading] of [['1', 'Just you'], ['7+', 'Seven or more']] as const) {
  test(`heading for ${n}`, async ({ page }) => {
    await answer(page, n, 'Monopoly, Uno, that sort of thing', 'Surprise us', 'About an hour');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(new RegExp(heading), { useInnerText: true, ignoreCase: true });
  });
}

for (const search of ['', '?n=99', '?n=4&xp=new&t=evening&s=1', '?n=<b>&xp=new&t=hour&s=1']) {
  test(`a broken link "${search}" goes back to the questions`, async ({ page }) => {
    await page.goto('suggestions/' + search);
    await expect(go(page)).toBeVisible();
  });
}

test('works by keyboard alone', async ({ page }, info) => {
  test.skip(info.project.name !== 'android', 'iPhone WebKit does not tab to links');
  await page.goto('');
  await page.getByLabel('1', { exact: true }).focus();
  for (let i = 0; i < 3; i++) await page.keyboard.press('ArrowRight');
  await expect(page.getByLabel('4', { exact: true })).toBeChecked();
  for (const question of ['What have you played before?', 'What are you in the mood for?', 'How long do you want to play?']) {
    await page.keyboard.press('Tab');
    await expect(page.getByRole('button', { name: 'Next' })).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('group', { name: question })).toBeFocused();
    await page.keyboard.press('Tab');
    await page.keyboard.press('Space');
  }
  await page.keyboard.press('Tab');
  await expect(go(page)).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/suggestions/);
});

for (const locale of ['en-US', 'ko-KR']) {
  test.describe(locale, () => {
    test.use({ locale });
    test('questions and suggestions are accessible and fit the screen', async ({ page }) => {
      for (const path of ['?n=4&xp=new&t=evening&plan=pair&s=1', 'suggestions/?n=4&xp=new&t=evening&plan=pair&s=1', 'suggestions/?n=4&xp=new&t=half&s=1']) {
        await page.goto(path);
        await expectAccessible(page);
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
      }
    });
  });
}

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('guests can still browse', async ({ page }) => {
    await page.goto('suggestions/');
    await expect(page.getByRole('link', { name: /^Browse all \d+ games$/ })).toBeVisible();
  });
});

test('the mood shapes the suggestions, and is remembered', async ({ page }) => {
  await answer(page, '4', 'Monopoly, Uno, that sort of thing', 'Working as a team', 'About an hour');
  await expect(page).toHaveURL(/mood=team/);
  const games = JSON.parse((await page.locator('#games').textContent())!) as { id: string; moods: string[] }[];
  for (const id of await shown(page)) expect(games.find(g => g.id === id)!.moods).toContain('team');
  await page.getByRole('link', { name: 'Change answers' }).click();
  await expect(page.getByLabel('Working as a team')).toBeChecked();
});

test('says so when few games match the mood', async ({ page }) => {
  await page.route('**/suggestions/**', async route => {
    const response = await route.fetch();
    await route.fulfill({ response, body: (await response.text()).replace(/"moods":\[[^\]]*\]/g, '"moods":[]') });
  });
  await page.goto('suggestions/?n=4&xp=new&t=hour&mood=team&s=1');
  await expect(page.getByText('Not much here matches that mood')).toBeVisible();
});

test('points out games that are best at this group size', async ({ page }) => {
  await page.goto('suggestions/?n=4&xp=new&t=hour&s=1');
  await expect(page.locator('#picks .spine').first()).toBeVisible();
  const games = JSON.parse((await page.locator('#games').textContent())!) as { id: string; bestWith: number[] }[];
  const best = (await shown(page)).filter(id => games.find(g => g.id === id)!.bestWith.includes(4));
  const marked = await page.locator('#picks .spine:has(.perfect)').evaluateAll(els => els.map(e => (e as HTMLElement).dataset.game));
  expect(marked).toEqual(best);
});

test('suggestions are large only when highly rated, except the one chosen for the group', async ({ page }) => {
  await page.goto('suggestions/?n=4&xp=some&t=hour&s=3');
  const items = page.locator('#picks > li');
  for (const li of await items.all()) {
    const rating = Number(((await li.locator('.score.rating [lang=en]').textContent()) ?? '0').replace(/[^\d.]/g, ''));
    await expect(li).toHaveAttribute('data-size', rating >= 8 ? 'large' : /small|alone/);
  }
  await page.getByRole('button', { name: 'You pick for us' }).click();
  await expect(page.locator('h1')).toContainText(/Tonight/i, { useInnerText: true });
  await expect(items.first()).toHaveAttribute('data-size', 'large');
});
