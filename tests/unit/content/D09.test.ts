import { describe, expect, it } from 'vitest';
import { pack } from '@/content/D/D09.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/D/D09';
import { answerOf, build, cap, templateSuite } from './C01.suite';
import { dataChecks, rowsOf } from './D01.kit';

describe('D09 XBRL, cloud, BI, AI and automation: templates', () => {
  const figures = {
    'D09.idle-share-of-own-servers': (q: McqQuestion) => {
      const room = cap(q, /peak of ([\d,]+) users/) * (1 + cap(q, /reserve of (\d+)%/) / 100);
      return (100 * (room - cap(q, /only ([\d,]+) users/))) / room;
    },
    // Month by month, both ways are paid for.
    'D09.own-server-or-cloud': (q: McqQuestion) => {
      let [mine, cloud] = [cap(q, /buy one for ₹ ([\d,]+),/), 0];
      for (let m = 0; m < 12 * cap(q, /server for (\d+) years/); m++) {
        mine += cap(q, /costs ₹ ([\d,]+) a month to run/);
        cloud += cap(q, /public cloud for ₹ ([\d,]+) a month/);
      }
      return mine - cloud;
    },
    'D09.payback-of-a-software-robot': (q: McqQuestion) => {
      const gain = cap(q, /wages of ₹ ([\d,]+) a month/) - cap(q, /upkeep cost ₹ ([\d,]+) a month/);
      let [left, months] = [cap(q, /robot costs ₹ ([\d,]+)\./), 0];
      while (left > gain) { left -= gain; months += 1; }
      return months + left / gain;
    },
    'D09.net-saving-with-exceptions': (q: McqQuestion) => {
      const [n, min, wage, share, bot] = [cap(q, /handles ([\d,]+) /), cap(q, /clerk (\d+) minutes/), cap(q, /at ₹ (\d+) an hour/), cap(q, /handle (\d+)%/), cap(q, /robot costs ₹ ([\d,]+) a month/)];
      const each = (min / 60) * wage;
      const before = n * each;
      const after = n * (1 - share / 100) * each + bot;
      return before - after;
    },
  };
  templateSuite(templates, { atLeast: 19, concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'], figures });
  dataChecks(templates, pack, Object.keys(figures));

  it('one document alone is well-formed, by taking out closed pairs from the inside', () => {
    const fine = (s: string) => {
      let [t, was] = [s.replace(/>\d+</g, '><').replace(/>\d+</g, '><'), ''];
      while (t !== was) { was = t; t = t.replace(/<(\w+)><\/\1>/, t.replace(/<(\w+)><\/\1>/, '') === '' ? 'DONE' : ''); }
      return t === 'DONE';
    };
    for (let seed = 1; seed <= 200; seed++) {
      const q = build<McqQuestion>(templates, 'D09.which-is-well-formed', seed);
      expect(q.options.filter((o) => fine(o.text)).map((o) => o.text)).toEqual([answerOf(q)]);
    }
  });

  it('the figure read has the tag and the period asked for', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const q = build<McqQuestion>(templates, 'D09.read-the-tagged-report', seed);
      const [, tag, period] = /give for the ([a-z ]+) of the (year to March \d{4})/.exec(q.prompt.text)!;
      const hit = rowsOf(q).filter((r) => `${r[0]}, ${r[1]}`.toLowerCase() === `${tag}, ${period}`.toLowerCase());
      expect(hit).toHaveLength(1);
      expect(answerOf(q)).toBe(`₹ ${hit[0]![3]}`);
    }
  });

  it('gives tagged figures in whole currency units, as XBRL does', () => {
    const q = build<McqQuestion>(templates, 'D09.read-the-tagged-report', 1);
    for (const r of rowsOf(q)) {
      expect(r[2]).toBe('Indian rupee');
      expect(r[3]).toMatch(/,00,000$/);
    }
  });

  it('asks for every way of learning and every method of business intelligence', () => {
    for (const [id, many] of [['D09.which-way-of-learning', 4], ['D09.which-method-of-bi', 5], ['D09.which-cloud-service', 9], ['D09.which-kind-of-cloud', 9]] as const) {
      expect(new Set(Array.from({ length: 200 }, (_, i) => answerOf(build<McqQuestion>(templates, id, i + 1)))).size, id).toBe(many);
    }
  });
});
