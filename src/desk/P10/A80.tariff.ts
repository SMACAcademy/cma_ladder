/** A80.d3: a whole question: the annual fixed cost of a power station with all its parts, and the charge for each unit. */
import { toDecimals } from '@/engine/math/round';
import { loanInterest, returnOnEquity } from '@/engine/accounting/electricityAccounts';
import { pickGenerator } from '@/generators/A/A80.shared';
import type { Rng } from '@/generators/rng';
import { wholeQuestion } from '../desk';
import type { DeskSheet } from '../types';
import { count, given, grab } from './company.kit';
import { lakh, lines } from './A78.kit';
import { agrees, clean, figure, num, step, unitsFor } from './kit';

const unitOf = unitsFor('A80');
const L = {
  cost: 'Capital cost allowed on 1 April 2025', land: 'Land owned by the company, included in this cost', add: 'Plant added and allowed during 2025-26', loan: 'Loan for the tariff still outstanding on 1 April 2025', om: 'Operation and maintenance expenses for the year', stock: 'Coal and oil for the working capital', rec: 'Receivables for the working capital', fuel: 'Fuel used in the year',
} as const;
type K = keyof typeof L;
const KEYS = Object.keys(L) as K[];

function build(rng: Rng): DeskSheet | null {
  // With half a per cent in the rate, an odd number of thousands and 2,000 of new plant keep the return whole.
  const re = rng.pick([15, 15, 15.5, 16.5]);
  const half = re !== 15;
  const x = { cost: 1000 * (half ? 2 * rng.int(3, 10) - 1 : rng.int(6, 20)), land: 200 * rng.int(1, 5), add: half ? 2000 : 400 * rng.int(1, 4), loan: 0, om: 60 * rng.int(6, 16), stock: 10 * rng.int(10, 40), rec: 0, fuel: 0 } as Record<K, number>;
  const [ri, rw] = [rng.pick([8, 9, 10]), rng.pick([10, 12])];
  const dep = ((x.cost - x.land + x.add / 2) * 5) / 100;
  // The average loan is a multiple of 100 and the working capital one of 50, so that both kinds of interest are whole.
  x.loan = 100 * Math.round((x.cost * 0.7 * (0.55 + 0.35 * rng.next())) / 100) - Math.round(x.add * 0.35 - dep / 2);
  x.rec = 50 * rng.int(12, 24) - x.stock - x.om / 12 - x.om / 5;
  const roe = returnOnEquity(x.cost * 0.3, x.add, re);
  const loan = loanInterest(x.loan, x.add, dep, ri);
  const month = x.om / 12;
  const spares = x.om / 5;
  const wc = x.stock + x.rec + month + spares;
  const iw = (wc * rw) / 100;
  const fixed = roe + loan.interest + dep + x.om + iw;
  const units = 100 * rng.int(20, 60);
  x.fuel = 10 * Math.round((units * (1.5 + 1.2 * rng.next())) / 10);
  const r = (n: number) => Math.round(n * 1e6) / 1e6;
  if (!clean(r(dep), r(roe), r(loan.interest), r(iw), r(loan.closing)) || x.rec < 150) return null;
  const [d, e, i, w, f] = [r(dep), r(roe), r(loan.interest), r(iw), r(fixed)];
  const open = x.cost * 0.3;
  const end = r(open + x.add * 0.3);
  const close = r(loan.closing);
  const name = pickGenerator(rng);
  return {
    prompt: {
      text: `${name} owns a coal-fired power station. Its tariff for 2025-26 is to be worked out from the figures below.\n\n1. Equity is 30% of capital cost. The return on equity is ${re}% on the average equity of the year.\n2. The other 70% is loan. The repayment of the year is equal to the depreciation. Interest is ${ri}% on the average loan.\n3. Depreciation is 5% on the average cost without land.\n4. Working capital covers the coal, oil and receivables given, spares of 20% of operation and maintenance expenses, and these expenses for one month. Interest is ${rw}%.\n5. The station will send out ${num(units)} lakh units.\n\nPrepare a statement of the annual fixed cost, and find the charge for each unit that recovers fixed cost and fuel.`,
      tables: [given(KEYS.map((k) => [L[k], x[k]] as const), ['Particulars', '₹ lakh'])],
    },
    conventions: ['An average is half the sum of the figures at the start and the end of the year. Give the charge for each unit in rupees to two decimal places.'],
    checkpoints: [
      count('dep', 'Depreciation, in ₹ lakh', d, 'Take the land off, then add half of the new plant.'),
      count('roe', 'Return on equity, in ₹ lakh', e, '30% of the new plant is equity too.'),
      count('int', 'Interest on loan, in ₹ lakh', i, 'The loan rises by 70% of the new plant and falls by the depreciation.', (own) => ((x.loan + (x.add * 0.7 - (own.dep ?? 0)) / 2) * ri) / 100),
      count('wc', 'Interest on working capital, in ₹ lakh', w, 'Four parts, two of them from operation and maintenance.'),
      count('fixed', 'Annual fixed cost, in ₹ lakh', f, 'Five parts, without the fuel.', (own) => (own.dep ?? 0) + (own.roe ?? 0) + (own.int ?? 0) + (own.wc ?? 0) + x.om),
    ],
    answer: [
      {
        text: '**Workings**',
        tables: [
          lines('Depreciation', [['Cost without land on 1 April 2025', x.cost - x.land], ['Add: half of the new plant', x.add / 2], ['Average', x.cost - x.land + x.add / 2], ['**Depreciation, 5%**', d]]),
          lines('Return on equity', [[`Equity at the start, 30% of ${num(x.cost)}`, open], [`Equity at the end, with 30% of ${num(x.add)}`, end], ['Average', r((open + end) / 2)], [`**Return, ${re}%**`, e]]),
          lines('Interest on loan', [['Loan at the start', x.loan], [`Add: 70% of ${num(x.add)}`, r(x.add * 0.7)], ['Less: repayment, equal to depreciation', -d], ['Loan at the end', close], ['Average', r((x.loan + close) / 2)], [`**Interest, ${ri}%**`, i]]),
          lines('Interest on working capital', [['Coal and oil', x.stock], ['Receivables', x.rec], [`Spares, 20% of ${num(x.om)}`, spares], [`One month of ${num(x.om)}`, month], ['Working capital', wc], [`**Interest, ${rw}%**`, w]]),
        ],
      },
      {
        text: `**Statement of the annual fixed cost of ${name}, 2025-26**`,
        tables: [lines('Annual fixed cost', [['Return on equity', e], ['Interest on loan', i], ['Depreciation', d], ['Interest on working capital', w], ['Operation and maintenance expenses', x.om], ['**Annual fixed cost**', f]])],
      },
      { text: `**Charge for each unit**\nFixed cost: ${num(f)} ÷ ${num(units)} = ₹ ${toDecimals(f / units, 2)}.\nFuel: ${num(x.fuel)} ÷ ${num(units)} = ₹ ${toDecimals(x.fuel / units, 2)}.\nTogether: ${num(f + x.fuel)} ÷ ${num(units)} = ₹ ${toDecimals((f + x.fuel) / units, 2)} for each unit.` },
    ],
    guide: [
      step(1, `Depreciation of ${lakh(d)}, without the land`),
      step(1, `Return on equity of ${lakh(e)} on the average`),
      step(1, 'Movement of the loan with 70% of the new plant and the repayment'),
      step(0.5, `Interest on loan of ${lakh(i)}`),
      step(1, 'Working capital with its four parts'),
      step(0.5, `Interest on working capital of ${lakh(w)}`),
      step(1, `Statement of the annual fixed cost of ${lakh(f)}`),
      step(1, 'Charge for each unit, with fixed cost and fuel'),
    ],
    watch: ['Depreciation comes first, because the loan needs it.', 'Fuel is recovered by the energy charge. It is no part of the annual fixed cost.', 'The rates change with the kind of station and with the tariff period. Take those of the question.'],
  };
}

export const tariffUnit = wholeQuestion(
  unitOf(3, 'Annual fixed cost of a power station', 'Return on equity, interest, depreciation and working capital, up to the charge for each unit', {
    build,
    verify(s) {
      const v = (k: K) => figure(s, L[k]);
      const dep = 0.05 * (v('cost') - v('land')) + 0.025 * v('add');
      const roe = (0.3 * v('cost') + 0.15 * v('add')) * (grab(s, /equity is ([\d.]+)% on the average/) / 100);
      const int = (v('loan') + 0.35 * v('add') - dep / 2) * (grab(s, /Interest is (\d+)% on the average loan/) / 100);
      const wc = (v('stock') + v('rec') + v('om') * (0.2 + 1 / 12)) * (grab(s, /one month\. Interest is (\d+)%/) / 100);
      return agrees(s, { dep, roe, int, wc, fixed: dep + roe + int + wc + v('om') });
    },
  }),
);
