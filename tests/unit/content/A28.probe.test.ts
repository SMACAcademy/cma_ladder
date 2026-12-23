/**
 * Examiner probe for A28: every calculation, entry and account is worked again from the printed question, for seeds 1000 to
 * 1300. The settlements are checked by what each co-venturer has in hand at the end, not by the topic's own solver.
 */
import { describe, expect, it } from 'vitest';
import type { Question } from '@/content/types';
import { templates } from '@/generators/A/A28';
import { cells, given, lines, numbers, sweeper, unswept, type Reader } from './A25.probekit';

const { seen, sweep } = sweeper(templates);

/** The two names of the ratio row, and the share of each in `profit`. */
function parties(r: Reader) {
  const [, A = '', B = ''] = /^Profit ratio, (\w+) : (\w+)$/.exec(r.label('Profit ratio')) ?? [];
  const [a = NaN, b = NaN] = [r.n('Profit ratio'), r.n('Profit ratio', 1)];
  return { A, B, a, b, share: (profit: number, who: string) => (profit * (who === A ? a : b)) / (a + b) };
}
const first = (q: Question) => numbers(q.prompt.text)[0] ?? NaN;

describe('A28 probe', () => {
  it('the profit of the venture and its shares', () => {
    sweep('A28.venture-profit', (q, r) => void expect(given(q)).toBe(r.n('Sales') + r.n('Goods taken over') - r.n('Goods bought') - r.n('Expenses')));
    sweep('A28.share-of-profit', (q, r) => {
      const p = parties(r);
      const who = /share of (\w+) in the profit/.exec(q.prompt.text)?.[1] ?? '';
      expect([p.A, p.B]).toContain(who);
      expect(given(q)).toBeCloseTo(p.share(r.n('Sales') - r.n('Goods bought') - r.n('Expenses'), who), 6);
      return who === p.A ? 'first' : 'second';
    }, ['first', 'second']);
    sweep('A28.share-after-commission', (q, r) => {
      const p = parties(r);
      const fee = (r.n('Sales') * r.n('Commission')) / 100;
      expect(r.label('Commission')).toBe(`Commission to ${p.A}`);
      expect(q.prompt.text).toContain(`share of ${p.B} in the profit`);
      expect(given(q)).toBeCloseTo(p.share(r.n('Sales') - r.n('Goods bought') - r.n('Expenses') - fee, p.B), 6);
      return undefined;
    });
    sweep('A28.goods-burnt', (q, r) => {
      const p = parties(r);
      expect(r.n('Insurance claim received')).toBeLessThan(r.n('Cost of the goods burnt'));
      expect(q.prompt.text).toContain(`share of ${p.B} in the profit`);
      expect(given(q)).toBeCloseTo(p.share(r.n('Sales of the other goods') + r.n('Insurance claim received') - r.n('Goods bought') - r.n('Expenses'), p.B), 6);
      return undefined;
    });
    sweep('A28.contract-with-shares', (q, r) => {
      const [face, value] = [r.n('Shares received'), r.n('Agreed value')];
      expect(value).toBeLessThan(face);
      // Shares come in at face value and leave at the agreed value, so the fall is a loss of the venture.
      expect(given(q)).toBe(r.n('Contract price received in cash') + face - r.n('Materials') - r.n('Wages') - (face - value));
      return undefined;
    });
    sweep('A28.own-stock-gain', (q, r) => {
      const p = parties(r);
      const agreed = r.n('Goods supplied by');
      const venture = r.n('Sales') - agreed - r.n('Expenses');
      expect(q.prompt.text).toContain(`total gain of ${p.A}`);
      expect(given(q)).toBeCloseTo(agreed - r.n('Cost of those goods') + p.share(venture, p.A), 6);
      return undefined;
    });
  });

  it('a joint bank account and a separate set of books', () => {
    sweep('A28.joint-bank-balance', (q, r) => {
      const put = r.rows.filter((x) => x[0]?.startsWith('Paid in by')).reduce((s, x) => s + (numbers(x[1] ?? '')[0] ?? NaN), 0);
      const spent = r.n('Goods bought') + r.n('Expenses paid');
      expect(put).toBeGreaterThanOrEqual(spent);
      // Just enough to give back what was put in, with the profit.
      expect(given(q)).toBe(put + (r.n('Sales banked') - spent));
      return undefined;
    });
    sweep('A28.due-to-venturer', (q, r) => {
      const p = parties(r);
      for (const l of ['Paid into the Joint Bank Account', 'Goods supplied', 'Goods taken over']) expect(r.label(l)).toContain(`by ${p.A}`);
      expect(given(q)).toBeCloseTo(r.n('Paid into') + r.n('Goods supplied') - r.n('Goods taken over') + p.share(r.n('Profit of the venture'), p.A), 6);
      return undefined;
    });
    sweep('A28.format-joint-venture-account', (q, r) => {
      const p = parties(r);
      const [bank, own, exp, sales, kept] = [r.n('Goods bought'), r.n('Goods supplied'), r.n('Expenses'), r.n('Sales banked'), r.n('Goods taken over')];
      const profit = sales + kept - bank - own - exp;
      expect(profit).toBeGreaterThan(0);
      const from = r.label('Goods supplied').replace('Goods supplied by ', '').replace(' from own stock', '');
      const to = r.label('Goods taken over').replace('Goods taken over by ', '');
      expect(cells(q)).toEqual([
        `To Joint Bank A/c (goods): ${bank}/-`, `To ${from} A/c (goods supplied): ${own}/-`, `To Joint Bank A/c (expenses): ${exp}/-`,
        `To ${p.A} A/c (share of profit): ${p.share(profit, p.A)}/-`, `To ${p.B} A/c (share of profit): ${p.share(profit, p.B)}/-`,
        `By Joint Bank A/c (sales): -/${sales}`, `By ${to} A/c (goods taken over): -/${kept}`, `Total: ${sales + kept}/${sales + kept}`,
      ].sort());
      return undefined;
    });
    sweep('A28.entry-goods-from-joint-bank', (q) => {
      expect(lines(q)).toEqual([`cr Joint Bank A/c ${first(q)}`, `dr Joint Venture A/c ${first(q)}`]);
      return undefined;
    });
    sweep('A28.entry-goods-taken-over', (q) => {
      const who = /, (\w+) takes over/.exec(q.prompt.text)?.[1];
      expect(lines(q)).toEqual([`cr Joint Venture A/c ${first(q)}`, `dr ${who} A/c ${first(q)}`]);
      return undefined;
    });
  });

  it('own books with every dealing', () => {
    sweep('A28.entry-paid-by-the-other', (q) => {
      const [, payer] = /(\w+) pays expenses/.exec(q.prompt.text) ?? [];
      const [, keeper] = /books of \*\*(\w+)\*\*/.exec(q.prompt.text) ?? [];
      expect(payer).not.toBe(keeper);
      expect(lines(q)).toEqual([`cr ${payer} A/c ${first(q)}`, `dr Joint Venture A/c ${first(q)}`]);
      return undefined;
    });
    sweep('A28.entry-profit-divided', (q, r) => {
      const p = parties(r);
      const profit = r.n('Profit of the venture');
      expect(q.prompt.text).toContain(`books of **${p.A}**`);
      expect(lines(q)).toEqual([`cr Profit and Loss A/c ${p.share(profit, p.A)}`, `cr ${p.B} A/c ${p.share(profit, p.B)}`, `dr Joint Venture A/c ${profit}`].sort());
      return undefined;
    });
  });

  it('the memorandum account and own dealings', () => {
    for (const id of ['A28.memorandum-profit', 'A28.memorandum-profit-mcq']) {
      sweep(id, (q, r) => {
        const net = (who: string) => r.rows.filter((x) => x[0]?.endsWith(` by ${who}`)).reduce((s, x) => s + (x[0]?.startsWith('Sales') ? 1 : -1) * (numbers(x[1] ?? '')[0] ?? NaN), 0);
        const [, A = '', B = ''] = /^(\w+) and (\w+) each/.exec(q.prompt.text) ?? [];
        expect(given(q)).toBe(net(A) + net(B));
        return undefined;
      });
    }
    sweep('A28.own-account-balance', (q, r) => {
      const p = parties(r);
      expect(q.prompt.text).toContain(`due from ${p.B}`);
      // What A has in hand after B pays the balance is A's share of the profit.
      const inHand = r.n('Sales made') + given(q) - r.n('Goods bought') - r.n('Expenses paid');
      expect(inHand).toBeCloseTo(p.share(r.n('Profit shown'), p.A), 6);
      return undefined;
    });
    sweep('A28.format-own-dealings-account', (q, r) => {
      const p = parties(r);
      const [goods, ea, eb, sa, sb] = [`Goods bought by ${p.A}`, `Expenses paid by ${p.A}`, `Expenses paid by ${p.B}`, `Sales made by ${p.A}`, `Sales made by ${p.B}`].map((l) => r.n(l)) as [number, number, number, number, number];
      const mine = p.share(sa + sb - goods - ea - eb, p.A);
      const total = goods + ea + mine;
      expect(total - sa).toBeGreaterThan(0);
      expect(cells(q)).toEqual([
        `To Bank A/c (goods): ${goods}/-`, `To Bank A/c (expenses): ${ea}/-`, `To Profit and Loss A/c (share of profit): ${mine}/-`,
        `By Bank A/c (sales): -/${sa}`, `By Bank A/c (balance received): -/${total - sa}`, `Total: ${total}/${total}`,
      ].sort());
      return undefined;
    });
  });

  it('after settlement each holds just the share of the profit', () => {
    const settle = (q: Question, r: Reader, fee: number, kept: number) => {
      const p = parties(r);
      const [goods, ea, eb, sales] = [r.n(`Goods bought by ${p.A}`), r.n(`Expenses paid by ${p.A}`), r.n(`Expenses paid by ${p.B}`), r.n(`Sales made by ${p.B}`)];
      const profit = sales + kept - goods - ea - eb - fee;
      expect(q.prompt.text).toContain(`must ${p.B} send to ${p.A}`);
      expect(given(q) + kept - goods - ea).toBeCloseTo(p.share(profit, p.A), 6);
      expect(sales - eb - given(q)).toBeCloseTo(p.share(profit, p.B) + fee, 6);
      return undefined;
    };
    for (const id of ['A28.settlement', 'A28.settlement-mcq']) sweep(id, (q, r) => settle(q, r, 0, 0));
    sweep('A28.settlement-in-full', (q, r) => settle(q, r, (r.n('Sales made') * r.n('Commission')) / 100, r.n('Goods taken over')));
  });

  it('left no worked template out', () => {
    expect(unswept(templates, seen)).toEqual([]);
  });
});
