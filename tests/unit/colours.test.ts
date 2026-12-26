import { expect, test } from 'vitest';
import { COLOURS } from '../../src/lib/colours';

const light = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map(i => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
};

test.each(Object.entries(COLOURS))('text is readable on %s', (_name, { background, text }) => {
  const [hi, lo] = [light(background), light(text)].sort((a, b) => b - a);
  expect((hi! + 0.05) / (lo! + 0.05)).toBeGreaterThanOrEqual(4.5);
});
