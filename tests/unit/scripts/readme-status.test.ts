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

  it('calls a paper complete only when every module has all its topics', () => {
    const row = (o: Outline, title: string) => statusTable(o).split('\n').find((l) => l.includes(`| ${title} |`));
    expect(row(outline, 'Cost Accounting')).toContain('**Complete**: 23 topics');
    const drop = (keep: number): Outline => {
      let left = keep;
      return { ...outline, courses: outline.courses.map((c) => (c.id !== 'P08' ? c : { ...c, units: c.units.map((u) => ({ ...u, topics: u.topics.filter(() => left-- > 0) })) })) };
    };
    expect(row(drop(22), 'Cost Accounting')).toContain('22 topics so far');
    expect(row(drop(1), 'Cost Accounting')).toContain('Pilot only: ');
    expect(row(drop(0), 'Cost Accounting')).toContain('Not written yet');
  });

  it('refuses a README without its markers', () => {
    expect(() => withStatus('# CMA Ladder', outline)).toThrow(/status markers/);
  });
});
