import { MOODS, type Answers } from '../../src/lib/pick';

const times: Pick<Answers, 'time' | 'plan'>[] = [
  { time: 'half' }, { time: 'hour' }, { time: 'evening', plan: 'pair' }, { time: 'evening', plan: 'single' },
];

export const allAnswers: Answers[] = ([1, 2, 3, 4, 5, 6, 7] as const).flatMap(players =>
  (['new', 'some', 'lots'] as const).flatMap(experience => times.flatMap(t => [{ players, experience, ...t }, ...MOODS.map(mood => ({ players, experience, ...t, mood }))])),
);
