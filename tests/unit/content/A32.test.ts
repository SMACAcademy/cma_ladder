import { describe, expect, it } from 'vitest';
import { pack } from '@/content/A/A32.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/A/A32';
import { answerOf, build, n, pc, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const inr = (x: number) => `₹ ${Math.abs(x).toLocaleString('en-IN')}`;
const amountsIn = (s: string) => [...s.matchAll(/₹ ([\d,]*\d)/g)].map((m) => n(m[1]));
const lines = (q: McqQuestion) => (q.prompt.tables?.[0]?.rows ?? []).map((r) => r[1] ?? '');
const add = (xs: number[]) => xs.reduce((a, b) => a + b, 0);

/**
 * The effect of putting each printed error right, worked out here by hand rule and not with the bank:
 * gross profit, net profit, assets, customer, drawings, and suspense (debit above zero).
 */
interface Effect { gross: number; net: number; assets: number; customer: number; drawings: number; suspense: number }
const NONE: Effect = { gross: 0, net: 0, assets: 0, customer: 0, drawings: 0, suspense: 0 };
function effect(text: string): Effect {
  const [a = NaN, b = NaN] = amountsIn(text);
  const e = (x: Partial<Effect>): Effect => ({ ...NONE, ...x });
  if (/sold on credit .* purchases book/.test(text)) return e({ gross: a + b, net: a + b, assets: a + b, customer: a + b });
  if (/a customer, were entered in the purchases returns/.test(text)) return e({ gross: -2 * a, net: -2 * a, assets: -2 * a, customer: -2 * a });
  if (/old machine/.test(text)) return e({ gross: -b, net: -a, assets: -a });
  if (/bills payable book/.test(text)) return e({ assets: -a, customer: -2 * a });
  if (/Office furniture/.test(text)) return e({ gross: a, net: a, assets: a });
  if (/own workers/.test(text)) return e({ gross: a, net: a, assets: a });
  if (/taken home/.test(text)) return e({ gross: a, net: a, drawings: a });
  if (/written off two years/.test(text)) return e({ net: a, assets: a, customer: a });
  if (/came back unpaid/.test(text)) return e({ net: a, assets: a, customer: a });
  if (/life insurance/.test(text)) return e({ net: a, drawings: a });
  if (/not entered in any book/.test(text)) return e({ gross: a, net: a });
  if (/received from .* posted to the debit/.test(text)) return e({ assets: -a - b, customer: -a - b, suspense: a + b });
  if (/posted to the credit of the account/.test(text)) return e({ suspense: -a - b });
  if (/discount column/.test(text)) return e({ net: -2 * a, suspense: -2 * a });
  if (/page of the sales book/.test(text)) return e({ gross: a - b, net: a - b, suspense: a - b });
  if (/page of the purchases book/.test(text)) return e({ gross: b - a, net: b - a, suspense: b - a });
  if (/sales returns book/.test(text)) return e({ gross: -a, net: -a, suspense: -a });
  if (/Interest of/.test(text)) return e({ net: 2 * a, suspense: 2 * a });
  if (/^Rent of/.test(text)) return e({ net: b - a, suspense: b - a });
  throw new Error(text);
}
const total = (q: McqQuestion, k: keyof Effect) => add(lines(q).map((t) => effect(t)[k]));
const second = (q: McqQuestion) => q.prompt.text.split('\n\n')[1] ?? '';

describe('A32 rectification of errors: templates', () => {
  templateSuite(templates, {
    atLeast: 22,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6'],
    figures: {
      'A32.wrong-side-and-wrong-amount': (q) => add(rs(q)),
      'A32.profit-after-one-double-error': (q) => (rs(q)[0] as number) + effect(second(q)).net,
      'A32.which-profit-changes': (q) => {
        const { gross, net } = effect(q.prompt.text.split('\n\n')[0] as string);
        if (gross === 0) return net === 0 ? 'Neither gross profit nor net profit changes' : 'Net profit changes, but not gross profit';
        expect(Math.sign(gross)).toBe(Math.sign(net));
        return `Gross profit and net profit both ${gross > 0 ? 'rise' : 'fall'}`;
      },
      'A32.gross-profit-after-four-errors': (q) => (rs(q)[0] as number) + total(q, 'gross'),
      'A32.machine-in-the-wrong-account': (q) => {
        const [draft, cost] = rs(q) as [number, number];
        const [, m, y] = /on 1 (\w+) (\d{4})/.exec(q.prompt.text) as unknown as [string, string, string];
        const from = new Date(`1 ${m} ${y} UTC`);
        const months = (2026 - from.getUTCFullYear()) * 12 + 3 - from.getUTCMonth();
        const charge = ((cost * (pc(q)[0] as number)) / 100 / 12) * months;
        return /debited to Purchases/.test(q.prompt.text) ? draft + cost - charge : draft - cost + charge;
      },
      'A32.profit-after-commission': (q) => {
        const [draft, stock, wages] = rs(q) as [number, number, number];
        const c = pc(q)[0] as number;
        const before = draft + (draft * c) / 100 + stock - wages;
        return before - (before * c) / (100 + c);
      },
      'A32.error-still-to-be-found': (q) => {
        const [, side, amount] = /a (debit|credit) balance of ₹ ([\d,]+)/.exec(q.prompt.text) as unknown as [string, string, string];
        const left = (side === 'debit' ? 1 : -1) * n(amount) + total(q, 'suspense');
        const debitBook = /adding up the (purchases|sales returns) book/.test(q.prompt.text);
        // A debit balance: a debit is missing (debit book short) or a credit is too large (credit book high).
        return `It was ${left > 0 === debitBook ? 'under' : 'over'}cast by ${inr(left)}`;
      },
      'A32.stock-wrong-in-two-years': (q) => {
        const [first, last, draft] = rs(q) as [number, number, number];
        const [w1, w2] = [...q.prompt.text.matchAll(/(over|under)cast/g)].map((m) => m[1]);
        // Cost of goods sold = opening + purchases − closing.
        const opening = w1 === 'over' ? -first : first;
        const closing = w2 === 'over' ? -last : last;
        return draft - opening + closing;
      },
      'A32.repairs-capitalised-two-years-ago': (q) => {
        const cost = rs(q)[0] as number;
        const rate = pc(q)[0] as number;
        let book = cost;
        for (let i = 0; i < 2; i++) book -= ((/straight-line/.test(q.prompt.text) ? cost : book) * rate) / 100;
        return book;
      },
      'A32.corrected-opening-capital': (q) => (rs(q)[0] as number) + total(q, 'net') - total(q, 'drawings'),
      'A32.corrected-total-of-assets': (q) => {
        expect(total(q, 'suspense')).toBe(0);
        return (rs(q)[0] as number) + total(q, 'assets');
      },
      'A32.correct-debtors': (q) => (rs(q)[0] as number) + total(q, 'customer'),
    },
  });
  intermediateChecks(templates, pack);

  it('a compound entry balances, and moves profit as the hand rule says', () => {
    for (let seed = 1; seed <= 300; seed++) {
      const q = build<McqQuestion>(templates, 'A32.entry-for-a-compound-error', seed);
      const [dr = '', cr = ''] = answerOf(q).split('; Cr. ');
      expect(add(amountsIn(dr)), q.id).toBe(add(amountsIn(cr)));
      const nominal = /(Sales Returns|Purchases Returns|Sales|Purchases|Wages|Insurance|Discount Allowed|Discount Received|Bad Debts Recovered|Loss on Sale of Machinery|Profit on Sale of Machinery) ₹ ([\d,]*\d)/g;
      const side = (s: string) => add([...s.matchAll(nominal)].map((m) => n(m[2])));
      expect(side(cr) - side(dr), q.id).toBe(effect(q.prompt.text.split('\n\n')[0] as string).net);
    }
  });

  it('the clue explains the difference and no other option does', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const q = build<McqQuestion>(templates, 'A32.clue-in-the-difference', seed);
      const gap = (rs(q)[0] as number) * (/the debit total is higher/.test(q.prompt.text) ? 1 : -1);
      const makes = (s: string) => (/not entered/.test(s) ? 0 : 2 * (amountsIn(s)[0] as number) * (/to the debit/.test(s) ? 1 : -1));
      expect(q.options.filter((o) => makes(o.text) === gap).map((o) => o.id)).toEqual([q.answer]);
    }
  });
});
