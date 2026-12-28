import { XMLValidator } from 'fast-xml-parser';
import { expect, test } from 'vitest';
import { ART } from '../../src/lib/art';

test.each(Object.entries(ART))('the %s picture is a valid drawing', (_name, drawing) => {
  expect(XMLValidator.validate(`<svg>${drawing}</svg>`)).toBe(true);
  expect(drawing).not.toMatch(/undefined|NaN/);
});
