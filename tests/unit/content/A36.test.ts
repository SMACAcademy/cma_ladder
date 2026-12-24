import { describe, expect, it } from 'vitest';
import type { McqQuestion } from '@/content/types';
import { pack } from '@/content/A/A36.pack';
import { templates } from '@/generators/A/A36';
import { answerOf, at, build, cap, n, pc, rs, templateSuite } from './C01.suite';
import { levelSuite } from './C11.suite';

const rows = (q: McqQuestion) => q.prompt.tables?.[0]?.rows ?? [];
const said = (q: McqQuestion, re: RegExp) => n(re.exec(q.conventions.join(' '))?.[1]);
/** Cost price of ₹ 1 at invoice price. */
const costOfOne = (q: McqQuestion) => (q.prompt.text.includes('% on cost') ? 100 / (100 + (pc(q)[0] ?? NaN)) : 1 - (pc(q)[0] ?? NaN) / 100);

describe('A36 consignment: templates', () => {
  templateSuite(templates, {
    atLeast: 20,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'A36.loading-in-goods-destroyed': (q) => at(q, 'Goods destroyed on the way, at invoice price') * (1 - costOfOne(q)),
      'A36.net-effect-of-the-loading-entries': (q) => rows(q).reduce((s, r) => s + n(r[1]) * (1 - costOfOne(q)) * (r[0]?.includes('end') ? -1 : 1), 0),
      'A36.quantity-left-in-the-godown': (q) => rows(q).reduce((s, r, i) => s + (i === 0 ? 1 : -1) * n(r[1]), 0),
      'A36.stock-after-both-kinds-of-loss': (q) => {
        const [cost = NaN, freight = NaN, inward = NaN] = rs(q);
        const units = cap(q, /sent ([\d,]+) /);
        const wreck = cap(q, /On the way (\d+)/);
        const dry = cap(q, /where (\d+) /);
        const loss = wreck * (cost + freight / units);
        return ((units * cost + freight - loss + inward) * cap(q, /end (\d+) /)) / (units - wreck - dry);
      },
      'A36.theft-from-the-godown': (q) => {
        const units = cap(q, /sent ([\d,]+) /);
        const dry = cap(q, /and (\d+) \w+ had been lost/);
        return ((units * (rs(q)[0] ?? NaN) + n(rows(q)[0]?.[1]) + n(rows(q)[1]?.[1])) / (units - dry)) * cap(q, /Later (\d+)/);
      },
      'A36.net-loss-on-damaged-goods': (q) => {
        const pieces = at(q, 'Pieces damaged on the way');
        const scrap = at(q, 'Damaged pieces sold for');
        const each = at(q, 'Cost of each piece') + at(q, 'Freight paid by the consignor') / at(q, 'Pieces sent');
        return pieces * each - at(q, 'Received from the insurer') - scrap + (scrap * said(q, /(\d+)% commission/)) / 100;
      },
      'A36.goods-still-on-the-way': (q) => {
        const [cost = NaN, freight = NaN] = rs(q);
        const way = cap(q, /2026, (\d+) of them/);
        return way * cost + (freight * way) / cap(q, /sent (\d+)/);
      },
      'A36.stock-when-prices-fall': (q) => {
        const [cost = NaN, freight = NaN, inward = NaN, price = NaN, deliver = NaN] = rs(q);
        const sent = cap(q, /sent (\d+)/);
        const left = cap(q, /year (\d+) are/);
        return Math.min((left * (sent * cost + freight + inward)) / sent, left * (price - (price * (pc(q)[0] ?? NaN)) / 100 - deliver));
      },
      'A36.commission-with-a-share-of-the-surplus': (q) => {
        const [a = NaN, b = NaN] = pc(q);
        const [sent = NaN, left = NaN, sales = NaN] = rows(q).map((r) => n(r[1]));
        return ((sent - left) * (a - b) + sales * b) / 100;
      },
      'A36.security-deposit-carried-forward': (q) => (n(rows(q)[1]?.[1]) / 100) * (pc(q)[0] ?? NaN),
      'A36.final-draft-without-del-credere': (q) => {
        const [cash = NaN, credit = NaN, ...off] = rows(q).map((r) => n(r[1]));
        return cash + credit - ((cash + credit) / 100) * (pc(q)[0] ?? NaN) - off.reduce((a, b) => a + b, 0);
      },
      'A36.profit-with-goods-at-invoice-price': (q) => {
        // The whole Consignment Account at cost, side by side.
        const [sent = NaN, invoice = NaN, freight = NaN, lost = NaN, inward = NaN, sold = NaN, price = NaN] = rows(q).map((r) => n(r[1]));
        const cost = invoice * costOfOne(q);
        const loss = lost * (cost + freight / sent);
        const stock = ((sent * cost + freight - loss + inward) / (sent - lost)) * (sent - lost - sold);
        return sold * price + loss + stock - (sent * cost + freight + inward + (sold * price * said(q, /earns (\d+)%/)) / 100);
      },
      'A36.sales-from-the-final-draft': (q) => (rows(q).slice(0, 4).reduce((s, r) => s + n(r[1]), 0) * 100) / (100 - (pc(q)[0] ?? NaN)),
      'A36.cost-of-goods-sent-from-the-sales': (q) => {
        const [low = NaN, high = NaN, left = NaN] = rs(q);
        return (low + (high * 100) / (100 + cap(q, /at (\d+)% above/))) * costOfOne(q) + left;
      },
    },
  });
  levelSuite(templates, pack);

  it('stock is carried sometimes at cost and sometimes at net realisable value', () => {
    let low = 0;
    for (let seed = 1; seed <= 200; seed++) if (build<McqQuestion>(templates, 'A36.stock-when-prices-fall', seed).explanation.includes('would bring in only')) low++;
    expect(low).toBeGreaterThan(50);
    expect(low).toBeLessThan(170);
  });

  it('keyed answers of the entry banks follow simple rules', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const own = build<McqQuestion>(templates, 'A36.debit-when-goods-are-sold-on-credit', seed);
      if (/insolvent/.test(own.prompt.text)) expect(answerOf(own)).toBe(/No del credere/.test(own.prompt.text) ? 'Consignment' : 'No entry is needed');
      const load = build<McqQuestion>(templates, 'A36.entry-that-removes-the-loading', seed);
      if (/burnt|Thieves|flood/.test(load.prompt.text)) expect(answerOf(load)).toBe('Consignment Dr. To Abnormal Loss');
    }
  });
});
