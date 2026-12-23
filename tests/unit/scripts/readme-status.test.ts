import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { Outline } from '@/content/types';
import { statusTable, withStatus } from '../../../scripts/readme-status';

const outline = JSON.parse(readFileSync('src/generated/outline.json', 'utf8')) as Outline;
const readme = readFileSync('README.md', 'utf8').replace(/\r\n/g, '\n');

describe('README status table', () => {
  it('has a row for each of the 22 papers and is up to date', () => {
    expect(statusTable(outline).split('\n')).toHaveLength(24);
    expect(withStatus(readme, outline)).toBe(readme);
  });

  it('refuses a README without its markers', () => {
    expect(() => withStatus('# CMA Ladder', outline)).toThrow(/status markers/);
  });
});
