import { describe, expect, it } from 'vitest';
import type { McqQuestion } from '@/content/types';
import { pack } from '@/content/F/F05.pack';
import { templates } from '@/generators/F/F05';
import { build, cap, pc, rs, templateSuite } from './C01.suite';
import { financeChecks } from './finance.kit';

const CR = 1e7;

describe('F05 alternative investment funds, and the rules of SEBI: templates', () => {
  templateSuite(templates, {
    atLeast: 18,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'],
    figures: {
      'F05.most-for-one-company': (q) => {
        const investable = cap(q, /corpus of ₹ (\d+) crore/) - cap(q, /₹ (\d+) crore of it/);
        return Math.round((investable * CR) / (/Category III/.test(q.prompt.text) ? 10 : 4));
      },
      'F05.gain-from-selling-short': (q) => {
        const n = cap(q, /borrows ([\d,]+) shares/);
        const [sold, bought, fee, dividend] = rs(q) as [number, number, number, number];
        return n * sold - n * bought - n * fee - n * dividend;
      },
      'F05.what-is-left-to-invest-after-fees': (q) => {
        let left = rs(q)[0]! - rs(q)[1]!;
        for (let y = 0; y < cap(q, /life of (\d+) years/); y++) left -= (rs(q)[0]! * pc(q)[0]!) / 100;
        return Math.round(left);
      },
      'F05.own-stake-of-the-manager': (q) => {
        const corpus = cap(q, /corpus of ₹ (\d+) crore/) * CR;
        return Math.round(/Category III/.test(q.prompt.text) ? Math.min(corpus / 20, 10 * CR) : Math.min(corpus / 40, 5 * CR));
      },
      'F05.yearly-return-from-a-multiple': (q) => (Math.exp(Math.log(rs(q)[1]! / rs(q)[0]!) / cap(q, /exactly (\d+) years/)) - 1) * 100,
      'F05.managers-share-of-the-gain': (q) => {
        const [paid, back] = [cap(q, /paid ₹ (\d+) crore/) * CR, cap(q, /with ₹ (\d+) crore/) * CR];
        const hurdle = paid * (pc(q)[0]! / 100) * cap(q, /After (\d+) years/);
        return Math.round((back - paid - hurdle) * (pc(q)[1]! / 100));
      },
      'F05.return-of-a-fund-with-borrowing': (q) => {
        const [own, debt] = [cap(q, /has ₹ (\d+) crore/), cap(q, /borrows ₹ (\d+) crore/)];
        const [cost, earn] = pc(q) as [number, number];
        return ((own + debt) * (1 + earn / 100) - debt * (1 + cost / 100) - own) / (own / 100);
      },
    },
  });
  financeChecks(templates, pack);

  it('no question turns on the share of votes for a longer life, or on the bar on related parties, which are about to change', () => {
    // SEBI decided on 22 December 2026 to put 75% in place of two-thirds and to let angel funds invest in related parties.
    for (const id of ['F05.three-statements-on-conditions', 'F05.does-this-scheme-keep-the-rules', 'F05.cases-of-young-firms']) {
      for (let seed = 1; seed <= 200; seed++) expect(JSON.stringify(build(templates, id, seed)), `${id} ${seed}`).not.toMatch(/two-thirds|75%|related part/i);
    }
    expect(JSON.stringify(pack)).not.toMatch(/two-thirds|related part/i);
  });

  it('the figures on which a case about conditions turns are given beside it', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const q = build<McqQuestion>(templates, 'F05.does-this-scheme-keep-the-rules', seed);
      expect(q.conventions!.join(' ')).toMatch(/₹ 20 crore.*₹ 1 crore.*₹ 25 lakh.*1,000.*25%.*10%.*2\.5%.*₹ 5 crore/);
    }
  });

  it('an accredited investor may qualify by holdings of securities too, as since 15 October 2026', () => {
    expect(pack.glossary.find((g) => g.term === 'Accredited investor')!.definition).toMatch(/income, wealth or holding of securities/);
  });
});
