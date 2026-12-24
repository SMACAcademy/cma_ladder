import { describe, expect, it } from 'vitest';
import { pack } from '@/content/D/D01.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/D/D01';
import { answerOf, at, build, cap, templateSuite } from './C01.suite';
import { dataChecks } from './D01.kit';

describe('D01 data and its use in decisions: templates', () => {
  templateSuite(templates, {
    atLeast: 20,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'],
    figures: {
      'D01.days-to-scan-the-records': (q) => {
        // Hours of one machine for the pages and then for the repeats, shared among the machines.
        const pages = at(q, 'Pages to be scanned');
        const alone = pages / at(q, 'Pages an hour for each scanner') + (pages * at(q, 'Pages that must be scanned a second time')) / 100 / at(q, 'Pages an hour for each scanner');
        return alone / at(q, 'Scanners at work') / at(q, 'Working hours a day');
      },
      'D01.faulty-scans-expected': (q) => {
        const faulty = (cap(q, /scanned ([\d,]+) loan/) / cap(q, /sample of (\d+)/)) * cap(q, /and (\d+) of them/);
        return faulty - (faulty * cap(q, /cures (\d+)%/)) / 100;
      },
    },
  });
  dataChecks(templates, pack, ['D01.days-to-scan-the-records', 'D01.faulty-scans-expected']);

  it('every kind of answer is asked for: scales, qualities, phases and steps', () => {
    for (const [id, many] of [['D01.which-scale', 4], ['D01.which-quality-is-missing', 7], ['D01.which-phase-of-a-digitisation-project', 6], ['D01.which-step-towards-a-decision', 6]] as const) {
      const seen = new Set(Array.from({ length: 200 }, (_, i) => answerOf(build<McqQuestion>(templates, id, i + 1))));
      expect(seen.size, id).toBe(many);
    }
  });

  it('the order of steps puts collecting first and acting last', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const q = build<McqQuestion>(templates, 'D01.order-from-data-to-decision', seed);
      const line = Object.fromEntries([...q.prompt.text.matchAll(/^([PQRS])\. (.+)$/gm)].map((m) => [m[1], m[2]!]));
      const order = answerOf(q).split(', ').map((l) => line[l]!);
      const first = order.findIndex((s) => /^(Record|Weigh|Note|Collect|Gather|Have drivers)/.test(s));
      expect(first, q.id).toBeLessThanOrEqual(0);
      const last = order.findIndex((s) => /^(Stop|Give the worst|Add a doctor|Call|Change the mould|End the|Hold|Ask customers)/.test(s));
      expect(last === -1 || last === 3, q.id).toBe(true);
    }
  });

  it('test parcels are struck out of notes that exist already, so that step cannot come first', () => {
    let seen = 0;
    for (let seed = 1; seed <= 200; seed++) {
      const text = build<McqQuestion>(templates, 'D01.order-from-data-to-decision', seed).prompt.text;
      if (!/test parcels/.test(text)) continue;
      expect(text).not.toMatch(/Remove test parcels/);
      if (/Strike the test parcels/.test(text)) { seen++; expect(text).toMatch(/out of the drivers’ notes/); }
    }
    expect(seen).toBeGreaterThan(0);
  });

  it('a wrong count on the only record is a fault of accuracy, not of consistency', () => {
    const items = Array.from({ length: 200 }, (_, i) => build<McqQuestion>(templates, 'D01.which-quality-is-missing', i + 1)).filter((q) => /240 bags/.test(q.prompt.text));
    expect(items.length).toBeGreaterThan(0);
    for (const q of items) {
      expect(q.prompt.text).toMatch(/only record/);
      expect(answerOf(q)).toMatch(/accura/i);
    }
  });

  it('e-mails and XML files are called semi-structured in the lesson', () => {
    expect(JSON.stringify(pack)).toMatch(/\*\*Semi-structured\*\* data[^"]*e-mail[^"]*XML/);
  });
});
