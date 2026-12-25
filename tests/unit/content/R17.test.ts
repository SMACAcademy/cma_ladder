import { describe, it } from 'vitest';
import { pack } from '@/content/R/R17.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/R/R17';
import { answerOf, cap, templateSuite } from './C01.suite';
import { bothWays, finalChecks } from './R13.kit';

const round = (x: number) => Math.round(x + 1e-6);
const inr = (x: number) => `₹ ${round(x).toLocaleString('en-IN')}`;
const has = (q: McqQuestion, s: string) => q.prompt.text.includes(s);
const spot = (q: McqQuestion) => cap(q, /spot is ₹ ([\d.]+\d)/);
const forward = (q: McqQuestion) => cap(q, /forward at ₹ ([\d.]+\d)/);
const strike = (q: McqQuestion) => cap(q, /exercise price of ₹ ([\d.]+\d)/);
const sum = (q: McqQuestion) => cap(q, /will (?:pay|receive) \D+([\d,]+\d)/);
const isCall = (q: McqQuestion) => has(q, 'a call on');
/** Premium of the whole sum with interest, as a loan that is paid back on the last day. */
const loan = (q: McqQuestion) => { const p = sum(q) * cap(q, /premium of ₹ ([\d.]+\d)/); return p + (p * cap(q, /Interest is ([\d.]+)%/) * cap(q, / in (\d+) months/)) / 1200; };
/** Cash on the last day by way of the market and the worth of the right, less or plus the loan. */
const withOption = (q: McqQuestion) => {
  const s = spot(q);
  const worth = Math.max(0, isCall(q) ? s - strike(q) : strike(q) - s) * sum(q);
  return isCall(q) ? sum(q) * s - worth + loan(q) : sum(q) * s + worth - loan(q);
};
const rates = (q: McqQuestion) => [...q.prompt.text.matchAll(/ at ([\d.]+)%/g)].slice(0, 4).map((m) => Number(m[1])) as [number, number, number, number];
const gain = (q: McqQuestion) => { const [ah, af, bh, bf] = rates(q); return bh - ah - (bf - af); };

describe('R17 Currency futures, options and swaps: templates', () => {
  templateSuite(templates, {
    atLeast: 24,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'],
    figures: {
      'R17.gain-in-ticks': (q) => {
        const [a, b] = [cap(q, /at ₹ ([\d.]+\d) and/), cap(q, /closes them at ₹ ([\d.]+\d)/)];
        const ticks = Math.round(Math.abs(a - b) * 400);
        return ticks * 2.5 * cap(q, /(\d+) futures on/);
      },
      'R17.margin-account-after-some-days': (q) => {
        const [first, floor, k] = [cap(q, /margin of ₹ ([\d,]+\d)/), cap(q, /falls below ₹ ([\d,]+\d)/), cap(q, /(\d+) futures of/) * 1000 * (has(q, 'A firm buys') ? 1 : -1)];
        const prices = [cap(q, /each at ₹ ([\d.]+\d)/), ...[.../next three days are (.*?)\. What/.exec(q.prompt.text)![1]!.matchAll(/[\d.]+\d/g)].map((m) => Number(m[0]))];
        let level = first;
        prices.slice(1).forEach((p, i) => { level += k * (p - prices[i]!); if (Math.round(level) < floor) level = first; });
        return round(level);
      },
      'R17.side-and-number-of-contracts': (q) => {
        const [a, size] = [sum(q), cap(q, /contract is for \D+([\d,]+\d)/)];
        const low = Math.floor(a / size);
        return `${has(q, 'will pay') ? 'Buy' : 'Sell'} ${a - low * size > (low + 1) * size - a ? low + 1 : low} contracts`;
      },
      'R17.margin-for-the-covering-contracts': (q) => round((sum(q) * (has(q, 'the whole sum') ? 1 : cap(q, /wants (\d+)% of it/) / 100) * cap(q, /futures price is ₹ ([\d.]+\d)/) * cap(q, /margin of ([\d.]+)%/)) / 100),
      'R17.rupees-after-a-hedge-with-futures': (q) => {
        const basis = cap(q, /closes them at ₹ ([\d.]+\d)/) - cap(q, /spot rate of ₹ ([\d.]+\d)/);
        return round(sum(q) * (cap(q, /each at ₹ ([\d.]+\d)/) - basis));
      },
      'R17.rate-that-a-futures-hedge-gives': (q) => cap(q, /futures at ₹ ([\d.]+\d)/) - (cap(q, /futures price ₹ ([\d.]+\d)/) - cap(q, /payment, spot is ₹ ([\d.]+\d)/)),
      'R17.hedge-that-leaves-a-rest-open': (q) => {
        const size = cap(q, /futures of \D+([\d,]+\d) each/);
        const covered = Math.round(sum(q) / size) * size;
        const [f0, f1] = [cap(q, /each at ₹ ([\d.]+\d)/), cap(q, /closed at ₹ ([\d.]+\d)/)];
        return round(covered * (f0 - (f1 - spot(q))) + (sum(q) - covered) * spot(q));
      },
      'R17.rupees-on-the-last-day-of-an-option': (q) => round(sum(q) * (isCall(q) ? Math.min(spot(q), strike(q)) : Math.max(spot(q), strike(q)))),
      'R17.premium-with-its-interest': (q) => round(loan(q)),
      'R17.result-with-an-option-at-a-later-rate': (q) => round(withOption(q)),
      'R17.rate-from-which-the-option-wins': (q) => forward(q) + ((isCall(q) ? -1 : 1) * loan(q)) / sum(q),
      'R17.forward-contract-against-an-option': (q) => round(Math.abs(withOption(q) - sum(q) * forward(q))),
      'R17.best-way-in-hindsight': (q) => {
        const z = isCall(q) ? 1 : -1;
        const ways = [['No cover', sum(q) * spot(q)], ['The forward contract', sum(q) * forward(q)], ['The option', withOption(q)]] as [string, number][];
        ways.sort((a, b) => z * (a[1] - b[1]));
        return `${ways[0]![0]}, by ${inr(Math.abs(ways[0]![1] - ways[1]![1]))}`;
      },
      'R17.payments-of-a-currency-swap': (q) => {
        const rupees = cap(q, /loan of \D+([\d,]+\d) at/) * cap(q, /spot rate of ₹ ([\d.]+\d)/);
        return round(rupees * (cap(q, /pays ([\d.]+)% on the rupees/) / 100 + (has(q, 'end of the last year?') ? 1 : 0)));
      },
      'R17.worth-of-a-running-currency-swap': (q) => {
        const [i1, i2] = [cap(q, /with ([\d.]+)% interest, and pay/), cap(q, /and pay ₹ [\d,]+ with ([\d.]+)%/)];
        // By a forward rate: change the foreign sum in one year at the parity rate and discount the net rupees.
        const [f, h] = [1 + cap(q, /one year is ([\d.]+)%/) / 100, 1 + cap(q, /and ([\d.]+)% on rupees/) / 100];
        const net = (cap(q, /will get \D+([\d,]+\d)/) * (100 + i1) * spot(q) * h) / f / 100 - (cap(q, /and pay ₹ ([\d,]+\d)/) * (100 + i2)) / 100;
        return round(Math.abs(net / h));
      },
      'R17.saving-of-two-borrowers': gain,
      'R17.rate-after-the-swap': (q) => {
        const [, af, bh] = rates(q);
        const m = /ratio (\d) : (\d)/.exec(q.prompt.text);
        const [x, y] = m ? [Number(m[1]), Number(m[2])] : [1, 1];
        const rest = gain(q) - cap(q, /keeps ([\d.]+)%/);
        return has(q, 'Which rate on rupees') ? bh - (rest / (x + y)) * y : af - (rest / (x + y)) * x;
      },
      'R17.rupees-saved-by-a-swap': (q) => round(((cap(q, /The sum is \D+([\d,]+\d)/) * cap(q, /in rupees at ₹ ([\d.]+\d)/)) / 100) * (gain(q) / 2)),
    },
  });
  finalChecks(templates, pack);

  it('directions go both ways', () => {
    for (const id of ['rupees-after-a-hedge-with-futures', 'rate-that-a-futures-hedge-gives', 'hedge-that-leaves-a-rest-open'] as const) bothWays(templates, `R17.${id}`, (q) => /pay/.test(q.prompt.text.split('.')[0]!));
    bothWays(templates, 'R17.side-and-number-of-contracts', (q) => answerOf(q).startsWith('Buy'));
    bothWays(templates, 'R17.rupees-on-the-last-day-of-an-option', (q) => `${isCall(q)}${spot(q) > strike(q)}`, 25, 4);
    bothWays(templates, 'R17.forward-contract-against-an-option', (q) => has(q, 'better off'));
    bothWays(templates, 'R17.best-way-in-hindsight', (q) => answerOf(q).startsWith('No cover'));
    bothWays(templates, 'R17.payments-of-a-currency-swap', (q) => has(q, 'the last year?'));
    bothWays(templates, 'R17.worth-of-a-running-currency-swap', (q) => has(q, 'loss'));
    bothWays(templates, 'R17.saving-of-two-borrowers', (q) => { const [ah, af, bh, bf] = rates(q); return bh > ah && bf > af; });
  });
});
