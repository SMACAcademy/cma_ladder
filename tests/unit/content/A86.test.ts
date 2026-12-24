import { describe, expect, it } from 'vitest';
import { pack } from '@/content/A/A86.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/A/A86';
import { at, build, cap, pc, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const has = (q: McqQuestion, s: string) => q.prompt.text.includes(s);
const obligation = { open: 'Defined benefit obligation on 1 April 2026', close: 'Defined benefit obligation on 31 March 2027' };
const assets = { open: 'Plan assets on 1 April 2026', close: 'Plan assets on 31 March 2027' };
const paid = 'Benefits paid out of the plan';
/** Obligation and plan assets as they should stand if all goes as expected. */
const expectedObligation = (q: McqQuestion) => at(q, obligation.open) * (1 + pc(q)[0]! / 100) + at(q, 'Current service cost') - at(q, paid);
const expectedAssets = (q: McqQuestion) => at(q, assets.open) * (1 + pc(q)[0]! / 100) + at(q, 'Contributions of the company') - at(q, paid);
/** The table of present values is checked against the rate itself, to four places. */
const factor = (q: McqQuestion) => Math.round(10_000 / (1 + cap(q, /discount rate is (\d+)%/) / 100) ** cap(q, /due in (\d) year/)) / 10_000;

describe('A86 employee benefits: templates', () => {
  templateSuite(templates, {
    atLeast: 23,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'],
    figures: {
      'A86.leave-carried-forward': (q) => cap(q, /has ([\d,]+) employees/) * (pc(q)[0]! / 100) * cap(q, /will use (\d) day/) * rs(q)[0]!,
      'A86.share-of-profit-for-staff': (q) => (rs(q)[0]! / 100) * pc(q)[1]!,
      'A86.contribution-to-a-fund': (q) => (rs(q)[0]! / 100) * pc(q)[0]! - (has(q, 'What liability') ? rs(q)[1]! : 0),
      'A86.surplus-or-deficit': (q) => (has(q, 'What liability') ? rs(q)[0]! - rs(q)[1]! : Math.min(rs(q)[1]! - rs(q)[0]!, rs(q)[2]!)),
      'A86.current-service-cost': (q) => (rs(q)[0]! / 100) * pc(q)[0]! * factor(q),
      'A86.obligation-after-some-years': (q) => (rs(q)[0]! / 100) * pc(q)[0]! * factor(q) * (cap(q, /to stay for (\d) years/) - cap(q, /due in (\d) year/)),
      'A86.net-interest': (q) => ((rs(q)[0]! - rs(q)[1]!) / 100) * pc(q)[0]!,
      'A86.return-above-the-discount-rate': (q) => (at(q, assets.close) - expectedAssets(q)) * (has(q, 'What gain') ? 1 : -1),
      'A86.actuarial-gain-or-loss': (q) => (at(q, obligation.close) - expectedObligation(q)) * (has(q, 'actuarial loss') ? 1 : -1),
      'A86.cost-in-profit-or-loss': (q) => at(q, 'Current service cost') + (at(q, obligation.open) * pc(q)[0]!) / 100 - (at(q, assets.open) * pc(q)[0]!) / 100,
      'A86.remeasurement-of-the-year': (q) => (at(q, obligation.close) - expectedObligation(q) - (at(q, assets.close) - expectedAssets(q))) * (has(q, 'What loss') ? 1 : -1),
      'A86.charge-under-as-15': (q) => rs(q)[0]! + rs(q)[1]! - rs(q)[3]! + rs(q)[2]! + (rs(q)[3]! - rs(q)[4]!),
      'A86.better-plan-for-past-years': (q) => {
        const rest = rs(q)[0]! - rs(q)[1]!;
        return rs(q)[1]! + (q.conventions!.some((c) => c.includes('not Ind AS')) ? rest / cap(q, /need (\d) more/) : rest);
      },
      'A86.wages-for-gratuity': (q) => {
        const inside = at(q, 'Basic pay') + at(q, 'Dearness allowance');
        const outside = at(q, 'House rent allowance') + at(q, 'Conveyance allowance') + at(q, 'Overtime allowance and commission');
        return outside > inside ? (inside + outside) / 2 : inside;
      },
    },
  });
  intermediateChecks(templates, pack);

  it('has twelve cases or more to judge', () => {
    for (const id of ['A86.judge-the-case']) {
      const seen = new Set(Array.from({ length: 300 }, (_, s) => build<McqQuestion>(templates, id, s + 1).prompt.text));
      expect(seen.size, id).toBeGreaterThanOrEqual(12);
    }
  });
});
