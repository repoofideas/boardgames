import { expect, test } from 'vitest';
import { fromQuery, toQuery } from '../../src/lib/answers';
import { allAnswers } from './all-answers';

test('there are 420 answer sets', () => expect(allAnswers).toHaveLength(420));

test('every answer set survives the trip through the address', () => {
  for (const answers of allAnswers) {
    expect(fromQuery(toQuery(answers, 12345))).toEqual({ answers, seed: 12345 });
  }
});

test.each([
  '', '?n=0&xp=new&t=hour&s=1', '?n=8&xp=new&t=hour&s=1', '?n=abc&xp=new&t=hour&s=1', '?n=4.5&xp=new&t=hour&s=1',
  '?xp=new&t=hour&s=1', '?n=4&xp=zzz&t=hour&s=1', '?n=4&xp=new&t=week&s=1', '?n=4&xp=new&t=evening&s=1',
  '?n=4&xp=new&t=evening&plan=x&s=1', '?n=4&xp=new&t=hour', '?n=4&xp=new&t=hour&s=cat', '?n=4&xp=toString&t=hour&s=1',
])('refuses %j', search => expect(fromQuery(search)).toBeNull());

test('ignores a leftover plan on shorter visits', () => {
  expect(fromQuery('?n=4&xp=new&t=hour&plan=pair&s=1')!.answers).toEqual({ players: 4, experience: 'new', time: 'hour' });
});

test('a link without a mood, or with an unknown one, still works', () => {
  for (const extra of ['', '&mood=any', '&mood=sleepy']) {
    expect(fromQuery(`?n=4&xp=new&t=hour${extra}&s=1`)!.answers).toEqual({ players: 4, experience: 'new', time: 'hour' });
  }
});
