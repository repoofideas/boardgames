import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { parse } from 'yaml';

test('publishing builds before testing, so the host sees messages that name the file', () => {
  const workflow = parse(readFileSync('.github/workflows/deploy.yml', 'utf8'));
  const step = workflow.jobs.build.steps.find((s: any) => s.with?.['build-cmd']);
  expect(step.with['build-cmd']).toBe('npm run build && npm test');
  expect(workflow.jobs.deploy.needs).toBe('build');
});
