import type { Level } from './pick';

export const LEVELS: Record<Level, { en: string; ko: string }> = {
  1: { en: 'Jump right in', ko: '바로 시작할 수 있어요' },
  2: { en: 'A small step up', ko: '조금 더 생각해야 해요' },
  3: { en: 'Settle in for the evening', ko: '느긋하게 자리 잡고 하는 게임이에요' },
  4: { en: 'Best with the host teaching', ko: '집주인이 알려주면 더 좋아요' },
};

export const ASK_HOST = { en: 'Ask the host first', ko: '먼저 집주인에게 물어보세요' };
