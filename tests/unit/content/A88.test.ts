import { describe, expect, it } from 'vitest';
import { pack } from '@/content/A/A88.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/A/A88';
import { at, build, cap, cellOf, n, pc, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const has = (q: McqQuestion, s: string) => q.prompt.text.includes(s);
/** Loss if a contract is kept, or the penalty if that is lower. */
const least = (loss: number, penalty: number) => (loss < penalty ? loss : penalty);

describe('A88 provisions and contingencies: templates', () => {
  templateSuite(templates, {
    atLeast: 22,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'],
    figures: {
      'A88.expected-cost-of-warranties': (q) => (rs(q)[0]! * pc(q)[1]!) / 100 + (rs(q)[1]! * pc(q)[2]!) / 100,
      'A88.middle-of-a-range': (q) => rs(q)[1]! + (rs(q)[2]! - rs(q)[1]!) / 2,
      'A88.demand-under-appeal': (q) => (has(q, 'contingent liability') ? rs(q)[0]! - rs(q)[1]! - rs(q)[2]! : rs(q)[1]! + rs(q)[2]!),
      'A88.claim-with-an-insurer': (q) => rs(q)[0]! - (has(q, 'virtually certain') ? rs(q)[1]! : 0),
      'A88.loss-making-contract': (q) => least(rs(q)[1]! - rs(q)[0]!, rs(q)[2]!),
      'A88.liable-with-others': (q) => (rs(q)[0]! * (100 - pc(q)[1]! - (has(q, 'insolvent') ? 0 : pc(q)[2]!))) / 100,
      'A88.claim-payable-after-years': (q) => rs(q)[0]! * (q.conventions!.some((c) => c.includes('not Ind AS')) ? 1 : cap(q, /at \d+% is (0\.\d+)/)),
      'A88.interest-on-a-provision': (q) => {
        const p = cap(q, /provision was ₹ ([\d,]+)/);
        const i = pc(q)[0]! / 100;
        return p * i * (has(q, 'second year') ? 1 + i : 1);
      },
      'A88.charge-of-the-year': (q) =>
        at(q, 'Provision needed on 31 March 2027') + at(q, 'Claims paid in the year') - at(q, 'Provision on 1 April 2026') - at(q, 'Money received from suppliers for parts that failed'),
      'A88.cost-of-closing-a-plant': (q) => n(cellOf(q, 'Payments to staff who have to leave')) + at(q, 'Compensation for ending the lease of the plant'),
      'A88.warranties-of-two-years': (q) => (rs(q)[1]! * (pc(q)[0]! + pc(q)[1]!)) / 100 - rs(q)[2]!,
      'A88.damage-done-so-far': (q) => rs(q)[0]! * (1 - (1 - pc(q)[0]! / 100) * (1 - pc(q)[1]! / 100)),
      'A88.new-estimate-of-a-discounted-provision': (q) => rs(q)[2]! * cap(q, /one year is (0\.\d+)/) - rs(q)[1]! * (1 + pc(q)[0]! / 100),
      'A88.cost-of-fulfilling-a-contract': (q) =>
        least(
          at(q, 'Materials still to be used') + at(q, 'Wages still to be paid for the contract') + at(q, 'Share in depreciation of the machine used for this and other contracts') - at(q, 'Price still to be received'),
          at(q, 'Penalty if the contract is given up'),
        ),
    },
  });
  intermediateChecks(templates, pack);

  it('a disputed demand is for customs duty, as income tax has a standard of its own', () => {
    for (let seed = 1; seed <= 20; seed++) expect(build<McqQuestion>(templates, 'A88.demand-under-appeal', seed).prompt.text).toContain('customs duty');
  });

  it('has twelve cases or more to judge', () => {
    for (const id of ['A88.judge-the-case']) {
      const seen = new Set(Array.from({ length: 300 }, (_, s) => build<McqQuestion>(templates, id, s + 1).prompt.text));
      expect(seen.size, id).toBeGreaterThanOrEqual(12);
    }
  });
});
