/**
 * Writes the status table of README.md from the course map and the generated outline, so the page never claims more
 * than is written. `npm run catalogue` runs it; a unit test fails when the table is out of date.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { PAPERS } from '../src/content/courseMap';
import { LEVELS } from '../src/content/exams';
import { MODULES } from '../src/content/syllabus';
import type { Outline } from '../src/content/types';

const START = '<!-- status:start -->';
const END = '<!-- status:end -->';

export function statusTable(outline: Outline): string {
  const rows = PAPERS.map((paper) => {
    const planned = MODULES.filter((m) => m.paperId === paper.id).flatMap((m) => m.topics).length;
    const topics = outline.courses.find((c) => c.id === paper.id)?.units.flatMap((u) => u.topics) ?? [];
    const questions = topics.reduce((n, t) => n + t.counts.templates, 0);
    const state = topics.length === 0 ? 'Not written yet' : topics.length >= planned && paper.level === 'foundation' ? `**Complete**: ${topics.length} topics` : paper.level === 'foundation' ? `${topics.length} of ${Math.max(planned, topics.length)} planned topics so far` : `Pilot only: ${topics.map((x) => x.title).join(', ')}`;
    const level = LEVELS.find((l) => l.id === paper.level)?.title ?? paper.level;
    return `| ${level} | ${paper.number} | ${paper.title} | ${state} | ${questions || ''} |`;
  });
  return ['| Level | Paper | Title | Lessons and practice | Question patterns |', '|---|---|---|---|---|', ...rows].join('\n');
}

/** `readme` with its status table replaced. */
export function withStatus(readme: string, outline: Outline): string {
  const [a, b] = [readme.indexOf(START), readme.indexOf(END)];
  if (a < 0 || b < a) throw new Error('README.md has lost its status markers');
  return `${readme.slice(0, a + START.length)}\n${statusTable(outline)}\n${readme.slice(b)}`;
}

if (process.argv[1] && resolve(process.argv[1]).endsWith('readme-status.ts')) {
  const root = process.cwd();
  const file = join(root, 'README.md');
  const outline = JSON.parse(readFileSync(join(root, 'src/generated/outline.json'), 'utf8')) as Outline;
  writeFileSync(file, withStatus(readFileSync(file, 'utf8').replace(/\r\n/g, '\n'), outline));
  console.log('README.md: status table written');
}
