import { expect, test } from 'vitest';
import { href } from '../../src/lib/href';

test.each([
  ['/', '/boardgames/', '/boardgames/'],
  ['/games/cascadia/', '/boardgames', '/boardgames/games/cascadia/'],
  ['/games/', '/', '/games/'],
])('href(%s) under %s', (path, base, want) => expect(href(path, base)).toBe(want));
