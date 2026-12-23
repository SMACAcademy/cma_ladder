/**
 * Examiner probe for A27: every calculation, entry and account is worked again from the printed question by drawing up the
 * Consignment Account (cost in, stock and loss out), not by unit costs as the topic's own solver does, for seeds 1000 to 1300.
 */
import { describe, expect, it } from 'vitest';
import { templates } from '@/generators/A/A27';
import { cells, given, lines, numbers, sweeper, unswept, type Reader } from './A25.probekit';

const { seen, sweep } = sweeper(templates);
const FREIGHT = 'Consignor’s freight and insurance';
const INWARD = 'Consignee’s unloading and carriage inward';
const SELLING = 'Consignee’s selling expenses';
const PAID = 'Expenses paid by the consignee';

const bought = (r: Reader) => r.n('Goods sent') * r.n('Cost of each unit');
/** A sum at invoice price brought down to cost, with the base the loading was printed on. */
const atCost = (r: Reader, invoice: number) => {
  const pct = r.n('Loading');
  return /on cost$/.test(r.cell('Loading')) ? { cost: (invoice * 100) / (100 + pct), base: 'on cost' } : { cost: (invoice * (100 - pct)) / 100, base: 'on invoice price' };
};
const BASES = ['on cost', 'on invoice price'];

describe('A27 probe', () => {
  it('loading on either base', () => {
    sweep('A27.invoice-price', (q, r) => {
      const { cost, base } = atCost(r, given(q));
      expect(cost).toBeCloseTo(r.n('Cost of the goods sent'), 6);
      return base;
    }, BASES);
    sweep('A27.loading-in-stock', (q, r) => {
      const unsold = r.n('Invoice price of the unsold goods');
      const { cost, base } = atCost(r, unsold);
      expect(given(q)).toBeCloseTo(unsold - cost, 6);
      return base;
    }, BASES);
    sweep('A27.stock-from-invoice-price', (q, r) => {
      const { cost, base } = atCost(r, r.n('Invoice price of the goods sent'));
      expect(given(q)).toBeCloseTo(((cost + r.n(FREIGHT)) * r.n('Unsold at the year end')) / r.n('Goods sent'), 6);
      return base;
    }, BASES);
  });

  it('commissions, on the base the question names', () => {
    const plain = (r: Reader) => (r.n('Total sales') * r.n('Ordinary commission')) / 100;
    const risk = (r: Reader) => (r.n('Total sales') * r.n('Del credere commission')) / 100;
    const over = (r: Reader) => ((r.n('Total sales') - r.n('Invoice price of the goods sold')) * r.n('Overriding commission')) / 100;
    const onTotal = (c: string[]) => expect(c.join(' ')).toContain('both worked on total sales');
    sweep('A27.two-commissions', (q, r) => (onTotal(q.conventions), expect(given(q)).toBeCloseTo(plain(r) + risk(r), 6), undefined));
    sweep('A27.overriding-commission', (q, r) => void expect(given(q)).toBeCloseTo(plain(r) + over(r), 6));
    sweep('A27.three-commissions', (q, r) => (onTotal(q.conventions), expect(given(q)).toBeCloseTo(plain(r) + risk(r) + over(r), 6), undefined));
    sweep('A27.del-credere-loss', (q, r) => {
      onTotal(q.conventions);
      const lost = r.n('Lost through');
      expect(lost).toBeLessThan(r.n('Credit sales'));
      expect(given(q)).toBeCloseTo(plain(r) + risk(r) - lost, 6);
      return undefined;
    });
  });

  it('stock: expenses up to the godown count, selling expenses do not', () => {
    const stock = (r: Reader, extra: number) => ((bought(r) + r.n(FREIGHT) + extra) * r.n('Unsold at the year end')) / r.n('Goods sent');
    sweep('A27.stock-simple', (q, r) => void expect(given(q)).toBeCloseTo(stock(r, 0), 6));
    for (const id of ['A27.stock-with-expenses', 'A27.stock-with-expenses-mcq']) sweep(id, (q, r) => void expect(given(q)).toBeCloseTo(stock(r, r.n(INWARD)), 6));
  });

  it('losses: normal, in transit and in the godown', () => {
    sweep('A27.transit-loss', (q, r) => {
      // In transit: cost and the consignor's expenses. The consignee's were paid on the goods that arrived.
      expect(q.conventions.join(' ')).toContain('paid on the goods received');
      expect(given(q)).toBeCloseTo(((bought(r) + r.n(FREIGHT)) * r.n('Lost on the way')) / r.n('Goods sent'), 6);
      return undefined;
    });
    sweep('A27.godown-fire', (q, r) => {
      const gross = ((bought(r) + r.n(FREIGHT) + r.n(INWARD)) * r.n('Burnt in the godown')) / r.n('Goods sent');
      const claim = r.n('Insurance claim admitted');
      expect(claim).toBeLessThan(gross);
      expect(given(q)).toBeCloseTo(gross - claim, 6);
      return undefined;
    });
    sweep('A27.stock-after-normal-loss', (q, r) => {
      const good = r.n('Goods sent') - r.n('Lost by drying or leakage');
      const left = good - r.n('Sold');
      expect(left).toBeGreaterThan(0);
      expect(given(q)).toBeCloseTo((bought(r) + r.n(FREIGHT)) * (left / good), 6);
      return undefined;
    });
    sweep('A27.stock-after-transit-loss', (q, r) => {
      const sent = r.n('Goods sent');
      const got = sent - r.n('Lost on the way');
      const arrived = (bought(r) + r.n(FREIGHT)) * (got / sent) + r.n(INWARD);
      expect(given(q)).toBeCloseTo((arrived * (got - r.n('Sold'))) / got, 6);
      return undefined;
    });
  });

  it('profit, with and without stock, and the amount due after an advance', () => {
    const commission = (r: Reader) => (r.n('Total sales') * r.n('Commission')) / 100;
    sweep('A27.amount-due', (q, r) => void expect(given(q) + r.n('Advance already sent') + commission(r) + r.n(PAID)).toBeCloseTo(r.n('Total sales'), 6));
    for (const id of ['A27.profit-all-sold', 'A27.profit-all-sold-mcq']) {
      sweep(id, (q, r) => void expect(given(q)).toBeCloseTo(r.n('Total sales') - r.n('Cost of the goods sent') - r.n(FREIGHT) - r.n(PAID) - commission(r), 6));
    }
    sweep('A27.profit-with-stock', (q, r) => {
      const [sent, sold, price] = [r.n('Goods sent'), r.n('Sold'), r.n('Sold', 1)];
      const landed = bought(r) + r.n(FREIGHT) + r.n(INWARD);
      const debit = landed + r.n(SELLING) + (sold * price * r.n('Commission')) / 100;
      expect(given(q)).toBeCloseTo(sold * price + (landed * (sent - sold)) / sent - debit, 6);
      return undefined;
    });
  });

  it('entries', () => {
    sweep('A27.entry-consignee-sale', (q) => {
      const m = /from (.+?) for ₹ ([\d,]+)/.exec(q.prompt.text);
      const sum = numbers(m?.[2] ?? '')[0];
      expect(lines(q)).toEqual([`dr Bank A/c ${sum}`, `cr ${m?.[1]} A/c ${sum}`].sort());
      return undefined;
    });
    sweep('A27.entry-expenses-and-commission', (q, r) => {
      const who = /^(\w+) sends an account sales/.exec(q.prompt.text)?.[1];
      const sum = r.n(PAID) + (r.n('Total sales') * r.n('Commission')) / 100;
      expect(lines(q)).toEqual([`cr ${who} A/c ${sum}`, `dr Consignment A/c ${sum}`].sort());
      return undefined;
    });
    sweep('A27.entry-remove-loading', (q, r) => {
      const invoice = r.n('Invoice price of the goods sent');
      const { cost, base } = atCost(r, invoice);
      const sum = Math.round(invoice - cost);
      expect(sum).toBeCloseTo(invoice - cost, 6);
      expect(lines(q)).toEqual([`cr Consignment A/c ${sum}`, `dr Goods Sent on Consignment A/c ${sum}`]);
      return base;
    }, BASES);
  });

  it('accounts', () => {
    sweep('A27.format-consignee-account', (q, r) => {
      const [sales, advance, paid] = [r.n('Total sales'), r.n('Advance already sent'), r.n(PAID)];
      const fee = (sales * r.n('Commission')) / 100;
      expect(cells(q)).toEqual([
        `To Consignment A/c (sales): ${sales}/-`, `By Bank A/c (advance): -/${advance}`, `By Consignment A/c (expenses): -/${paid}`,
        `By Consignment A/c (commission): -/${fee}`, `By Bank A/c (balance): -/${sales - advance - paid - fee}`, `Total: ${sales}/${sales}`,
      ].sort());
      return undefined;
    });
    sweep('A27.format-consignment-account', (q, r) => {
      const [sent, sold, price] = [r.n('Goods sent'), r.n('Sold'), r.n('Sold', 1)];
      const sales = sold * price;
      const fee = (sales * r.n('Commission')) / 100;
      const landed = bought(r) + r.n(FREIGHT) + r.n(INWARD);
      const stock = (landed * (sent - sold)) / sent;
      const profit = sales + stock - landed - fee;
      expect(profit).toBeGreaterThan(0);
      expect(cells(q)).toEqual([
        `To Goods Sent on Consignment A/c: ${bought(r)}/-`, `To Bank A/c (freight and insurance): ${r.n(FREIGHT)}/-`, `To Consignee’s A/c (expenses): ${r.n(INWARD)}/-`,
        `To Consignee’s A/c (commission): ${fee}/-`, `To Profit and Loss A/c (profit): ${profit}/-`, `By Consignee’s A/c (sales): -/${sales}`,
        `By Stock on Consignment A/c: -/${stock}`, `Total: ${sales + stock}/${sales + stock}`,
      ].sort());
      return undefined;
    });
  });

  it('left no worked template out', () => {
    expect(unswept(templates, seen)).toEqual([]);
  });
});
