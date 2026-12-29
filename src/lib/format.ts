export type Lang = 'en' | 'ko';

export function playersText(game: { players: number[]; andUp: boolean }, lang: Lang): string {
  const counts = [...new Set(game.players)].sort((a, b) => a - b);
  if (game.andUp) return lang === 'en' ? `${counts[0]} or more players` : `${counts[0]}명 이상`;

  // Group neighbouring numbers, so 1,2,3,4,6 becomes [1,4] and [6,6].
  const runs: [number, number][] = [];
  for (const n of counts) {
    const last = runs.at(-1);
    if (last && n === last[1] + 1) last[1] = n;
    else runs.push([n, n]);
  }

  if (lang === 'ko') return runs.map(([a, b]) => (a === b ? `${a}명` : `${a}~${b}명`)).join(' 또는 ');
  const parts = runs.map(([a, b]) => (a === b ? `${a}` : b === a + 1 ? `${a} or ${b}` : `${a} to ${b}`));
  return `${parts.join(', or ')} ${counts.length === 1 && counts[0] === 1 ? 'player' : 'players'}`;
}

export function bestText(bestWith: number[], lang: Lang): string {
  const [first, last] = [Math.min(...bestWith), Math.max(...bestWith)];
  if (lang === 'ko') return `${first === last ? first : `${first}~${last}`}명이 딱 좋아요`;
  return `Best with ${first === last ? first : `${first} ${last === first + 1 ? 'or' : 'to'} ${last}`}`;
}

export function minutesText(game: { minutes: { min: number; max: number } }, lang: Lang): string {
  const { min, max } = game.minutes;
  if (lang === 'ko') return min === max ? `${min}분` : `${min}~${max}분`;
  return min === max ? `${min} min` : `${min} to ${max} min`;
}
