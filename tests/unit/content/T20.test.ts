import { describe, expect, it } from 'vitest';
import { pack } from '@/content/T/T20.pack';
import type { McqQuestion, Question } from '@/content/types';
import { templates } from '@/generators/T/T20';
import { answerOf, build, cap, n, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const rows = (q: Question) => q.prompt.tables![0]!.rows;
const many = (id: string, count = 300) => Array.from({ length: count }, (_, i) => build<McqQuestion>(templates, id, i + 1));

describe('T20 lean operations: templates', () => {
  templateSuite(templates, {
    atLeast: 20,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'],
    figures: {
      'T20.takt-time': (q) => {
        // Units at this pace fill the working time exactly.
        const shifts = q.prompt.text.includes('one shift') ? 1 : cap(q, /runs (\d) shifts/);
        const seconds = shifts * (cap(q, /of (\d+) hours/) * 60 - cap(q, /with (\d+) minutes/)) * 60;
        expect(n(answerOf(q)) * cap(q, /need ([\d,]+) /)).toBeCloseTo(seconds, 4);
        return n(answerOf(q));
      },
      'T20.share-of-useful-time': (q) => {
        const all = rows(q).map((r) => n(r[1]!));
        return (100 * (all[1]! + all[3]! + all[5]!)) / all.reduce((a, b) => a + b, 0);
      },
      'T20.days-in-the-works': (q) => cap(q, /down to ([\d,]+)/) / (cap(q, /and ([\d,]+) are finished/) * (1 + cap(q, /rises by (\d+)%/) / 100)),
      'T20.most-stock-in-a-loop': (q) => {
        const out = q.prompt.text.includes('one card is') ? 1 : cap(q, /Now (\d) cards/);
        return (cap(q, /with (\d+) kanban/) - out) * cap(q, /box holds (\d+)/);
      },
      'T20.number-of-cards': (q) => {
        const perRound = cap(q, /uses ([\d,]+) /) * (cap(q, /box takes ([\d.]+)/) + cap(q, /moving take ([\d.]+)/));
        const boxes = n(answerOf(q));
        const want = perRound * (1 + cap(q, /margin of (\d+)%/) / 100);
        // The boxes last for a round with the margin, and one box less would not.
        expect(boxes * cap(q, /A box holds (\d+)/)).toBeGreaterThan(want);
        expect((boxes - 1) * cap(q, /A box holds (\d+)/)).toBeLessThan(want);
        return boxes;
      },
      'T20.lots-or-one-by-one': (q) => {
        const [units, steps, minutes] = [cap(q, /order for (\d+)/), cap(q, /passes (\d+) stations/), cap(q, /station takes (\d+)/)];
        // Walk through the stations.
        const finish = (whole: boolean) => {
          let ready = Array<number>(units).fill(0);
          for (let s = 0; s < steps; s++) {
            let free = 0;
            const done = ready.map((r) => (free = Math.max(free, r) + minutes));
            ready = whole ? done.map(() => done.at(-1)!) : done;
          }
          return ready.at(-1)!;
        };
        return finish(true) - finish(false);
      },
      'T20.how-often-each-kind': (q) => {
        const free = (cap(q, /has ([\d,]+) hours a month/) - cap(q, /needs (\d+) of them/)) * 60;
        return free / (cap(q, /it takes (\d+) minutes/) * cap(q, /make (\d+) kinds/));
      },
      'T20.less-stock-by-quick-changes': (q) => {
        const [kinds, demand, free] = [cap(q, /makes (\d+) kinds/), cap(q, /press, ([\d,]+) of each/), cap(q, /\. (\d+) hours a month/)];
        const stock = (hours: number) => (demand / (free / hours / kinds) / 2) * kinds;
        return stock(cap(q, /set-up takes (\d+) hours/)) - stock(cap(q, /it takes (\d+) minutes/) / 60);
      },
    },
  });
  intermediateChecks(templates, pack);

  it('gives the formula of takt time and of the number of cards with the question', () => {
    for (const [id, start] of [['T20.takt-time', 'Takt time = '], ['T20.number-of-cards', 'Cards = ']] as const) {
      for (const q of many(id, 40)) expect(q.conventions?.some((c) => c.startsWith(start)), id).toBe(true);
    }
  });

  it('word banks are wide enough', () => {
    for (const id of ['principle-of-lean', 'kind-of-waste', 'tool-of-lean', 'which-of-the-five', 'advice-on-waste', 'advice-on-just-in-time']) {
      expect(new Set(many(`T20.${id}`).map((q) => q.prompt.text)).size, id).toBeGreaterThanOrEqual(12);
    }
  });
});
