import { describe } from 'vitest';
import { pack } from '@/content/A/A69.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/A/A69';
import { cap, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const prefs = (q: McqQuestion) => cap(q, /([\d,]+) \d+% Preference/);
const equity = (q: McqQuestion) => cap(q, /issues ([\d,]+) equity/);
/** The premium on redemption, in per cent. */
const extra = (q: McqQuestion) => cap(q, /at a premium of (\d+)%/);

describe('A69 redemption of preference shares: templates', () => {
  templateSuite(templates, {
    atLeast: 22,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'A69.paid-to-preference-shareholders': (q) => prefs(q) * 100 * (1 + cap(q, /now redeemed at a premium of (\d+)%/) / 100),
      'A69.transfer-to-capital-redemption-reserve': (q) => prefs(q) * 100 - equity(q) * 10,
      'A69.call-before-the-redemption': (q) => prefs(q) * (100 - cap(q, /on which ₹ (\d+)/)),
      'A69.reserve-when-the-proceeds-are-given': (q) => rs(q)[0]! - rs(q)[1]! / (1 + cap(q, /equity shares at a premium of (\d+)%/) / 100),
      'A69.premium-that-profits-must-bear': (q) => (rs(q)[0]! * extra(q)) / 100 - rs(q)[1]! - equity(q) * cap(q, /premium of ₹ (\d+)/),
      'A69.fewest-shares-at-par': (q) => (rs(q)[0]! - rs(q)[1]! - rs(q)[2]!) / 10,
      'A69.reserve-left-after-a-bonus-issue': (q) => rs(q)[0]! - (cap(q, /now has ([\d,]+)/) / cap(q, /every (\d+) shares/)) * 10,
      'A69.paid-when-some-holders-are-not-found': (q) => (prefs(q) - cap(q, /Holders of ([\d,]+)/)) * (100 + extra(q)),
      // Raised in steps until the condition of the law is met.
      'A69.fewest-shares-at-a-premium': (q) => {
        const [redeem, profits, sp, , each] = rs(q) as [number, number, number, number, number];
        let n = 0;
        while (profits - Math.max(0, redeem / 10 - sp - n * each) + n * 10 < redeem) n += 100;
        return n;
      },
      'A69.fewest-shares-when-profits-bear-the-premium': (q) => {
        const [redeem, profits] = rs(q) as [number, number];
        let n = 0;
        while (profits - (redeem * extra(q)) / 100 + n * 10 < redeem) n += 100;
        return n;
      },
      'A69.bank-balance-after-the-redemption': (q) => rs(q)[0]! + rs(q)[2]! + rs(q)[3]! + equity(q) * (10 + rs(q)[5]!) - rs(q)[1]! * (1 + extra(q) / 100),
      'A69.shares-to-issue-for-the-money-needed': (q) => {
        const [redeem, bank, sale, keep, face, over] = rs(q) as [number, number, number, number, number, number];
        return (redeem + (redeem * extra(q)) / 100 + keep - bank - sale) / (face + over);
      },
      'A69.general-reserve-needed-for-the-bonus': (q) => {
        const fresh = cap(q, /issued ([\d,]+) more/);
        return ((cap(q, /had ([\d,]+)/) + fresh) / cap(q, /every (\d+) equity/)) * 10 - rs(q)[1]! + fresh * 10;
      },
      'A69.reserve-when-some-calls-are-unpaid': (q) => (prefs(q) - cap(q, /unpaid on ([\d,]+)/)) * 100 - equity(q) * 10,
    },
  });
  intermediateChecks(templates, pack);
});
