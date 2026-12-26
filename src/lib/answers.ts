import type { Answers, Experience, Plan, Time } from './pick';

const EXPERIENCES: Experience[] = ['new', 'some', 'lots'];
const TIMES: Time[] = ['half', 'hour', 'evening'];
const PLANS: Plan[] = ['pair', 'single'];

/** Answers live in the page address, so going back or sharing a link shows the same games. */
export function toQuery(answers: Answers, seed: number): string {
  const query = new URLSearchParams({ n: String(answers.players), xp: answers.experience, t: answers.time });
  if (answers.time === 'evening' && answers.plan) query.set('plan', answers.plan);
  query.set('s', String(seed));
  return `?${query}`;
}

/** Returns null for anything missing or invalid. */
export function fromQuery(search: string): { answers: Answers; seed: number } | null {
  const query = new URLSearchParams(search);
  const n = query.get('n') ?? '';
  const s = query.get('s') ?? '';
  const experience = EXPERIENCES.find(x => x === query.get('xp'));
  const time = TIMES.find(x => x === query.get('t'));
  if (!/^[1-7]$/.test(n) || !/^\d{1,10}$/.test(s) || !experience || !time) return null;

  const answers: Answers = { players: Number(n) as Answers['players'], experience, time };
  if (time === 'evening') {
    const plan = PLANS.find(x => x === query.get('plan'));
    if (!plan) return null;
    answers.plan = plan;
  }
  return { answers, seed: Number(s) };
}
