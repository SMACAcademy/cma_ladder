import { describe } from 'vitest';
import { pack } from '@/content/A/A71.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/A/A71';
import { cap, pc, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

/** Month numbers from 1 April: May ends month 2, January ends month 10. */
const ENDS: Record<string, number> = { May: 2, June: 3, July: 4, November: 8, December: 9, January: 10 };
const bought = (q: McqQuestion) => ENDS[/On \d+ (\w+)/.exec(q.prompt.text)![1]!]!;
/** Interest on ₹ 100 since the last 31 March or 30 September. */
const since = (q: McqQuestion) => (pc(q)[0]! * (bought(q) % 6)) / 12;
const number = (q: McqQuestion) => cap(q, /(?:buys|bought) ([\d,]+) of/);

describe('A71 redemption of debentures: templates', () => {
  templateSuite(templates, {
    atLeast: 22,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'A71.reserve-that-must-be-held': (q) => rs(q)[0]! * 0.1,
      'A71.transfer-still-needed-to-the-reserve': (q) => rs(q)[0]! / 10 - rs(q)[1]!,
      'A71.least-deposit-before-30-april': (q) => (rs(q)[1]! * 3) / 20,
      'A71.money-needed-beside-the-deposit': (q) => {
        const months = { July: 3, October: 6, January: 9 }[/on 31 (\w+)/.exec(q.prompt.text)![1]!]!;
        const deposit = (rs(q)[0]! * 3) / 20;
        return rs(q)[0]! + (rs(q)[0]! * pc(q)[0]!) / 100 - deposit - ((deposit * pc(q)[1]!) / 100) * (months / 12);
      },
      'A71.paid-to-holders-on-redemption': (q) => cap(q, /issued ([\d,]+)/) * 100 * (1 + cap(q, /at a premium of (\d+)%\. Interest/) / 100),
      'A71.money-paid-on-the-day-of-a-drawing': (q) => {
        const each = rs(q)[0]! / cap(q, /by (\d) equal/);
        const before = rs(q)[0]! - each * (q.prompt.text.includes('second') ? 1 : 2);
        return each + (each * pc(q)[1]!) / 100 + ((before * pc(q)[0]!) / 100) * 0.5;
      },
      'A71.money-paid-at-an-ex-interest-price': (q) => number(q) * (cap(q, /at ₹ (\d+) ex/) + since(q)),
      'A71.cost-of-debentures-at-a-cum-interest-price': (q) => number(q) * (cap(q, /at ₹ (\d+) cum/) - since(q)),
      'A71.profit-on-cancellation': (q) => number(q) * (100 - cap(q, /at ₹ (\d+) (?:cum|ex)/) + (/cum-interest/.test(q.prompt.text) ? since(q) : 0)),
      'A71.interest-cost-while-own-debentures-are-held': (q) => ((rs(q)[0]! * bought(q) + (rs(q)[0]! - rs(q)[1]!) * (12 - bought(q))) * pc(q)[0]!) / 1200,
      'A71.profit-on-the-sale-of-own-debentures': (q) => number(q) * (cap(q, /at ₹ (\d+) ex/) - cap(q, /at ₹ (\d+) cum/) + since(q)),
      'A71.shares-given-on-conversion': (q) => (rs(q)[0]! + (rs(q)[0]! * pc(q)[0]!) / 100) / (rs(q)[1]! + rs(q)[2]!),
      'A71.money-needed-when-some-holders-convert': (q) => {
        const due = rs(q)[0]! + (rs(q)[0]! * pc(q)[0]!) / 100;
        return due - (due * pc(q)[1]!) / 100 - (due * pc(q)[2]!) / 100;
      },
      'A71.sinking-fund-after-some-years': (q) => {
        let fund = 0;
        for (let y = 0; y < (q.prompt.text.includes('second year') ? 2 : 3); y++) fund = fund + (fund * pc(q)[0]!) / 100 + rs(q)[0]!;
        return fund;
      },
      'A71.yearly-sum-for-the-sinking-fund': (q) => {
        // Set the printed table figure against a fund built up year by year.
        const [years, rate] = [cap(q, /after (\d) years/), cap(q, /invested at (\d+)%/)];
        let one = 0;
        for (let y = 0; y < years; y++) one = one * (1 + rate / 100) + 1;
        const printed = Number(/grows to ₹ ([\d.]+) in/.exec((q.conventions ?? []).join(' '))![1]);
        if (Math.abs(printed - one) > 1e-9) return NaN;
        return (rs(q)[0]! * (1 + cap(q, /at a premium of (\d+)%/) / 100)) / one;
      },
      'A71.sinking-fund-left-for-general-reserve': (q) => {
        const [debt, open, set, sold] = rs(q) as [number, number, number, number];
        return open + (open * pc(q)[1]!) / 100 + set + (sold - open) - (debt * pc(q)[0]!) / 100;
      },
    },
  });
  intermediateChecks(templates, pack);
});
