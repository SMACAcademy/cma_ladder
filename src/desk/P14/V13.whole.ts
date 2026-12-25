/** V13.d1, a whole question: lease against a loan with level instalments at a given rate, then the same at the loan's own rate after tax. */
import { each, loanByInstalment, worth } from '@/engine/investment/leasing';
import type { Rng } from '@/generators/rng';
import { wholeQuestion } from '../desk';
import type { DeskSheet } from '../types';
import { agrees, amount, annuity4, at, byYear, closing, f4, factors4, grab, inr, near, num, onEdge, patient, step, sum, unitsFor } from './V13.kit';

const CASTS = [
  { firm: 'Mandovi Cruises', one: 'a river launch', the: 'the launch', risk: 'fuel rules for boats may change' },
  { firm: 'Ashwini Laundries', one: 'a steam press line', the: 'the line', risk: 'a better line may come out' },
  { firm: 'Trimurti Seeds', one: 'a sorting machine', the: 'the machine', risk: 'a better machine may come out' },
  { firm: 'Bhagirathi Ice', one: 'a freezing plant', the: 'the plant', risk: 'cooling gases may be banned' },
] as const;
const YEARS = 4;

interface Facts { price: number; loan: number; tax: number; rate: number; own: number; care: number; sale: number; rent: number; inst: number }
function sums(p: Facts) {
  const rows = loanByInstalment(p.price, p.loan, p.inst, YEARS, near);
  const dep = p.price / YEARS;
  const saved = rows.map((r) => ((r.interest + dep + p.care) * p.tax) / 100);
  const [f, g] = [factors4(p.rate, YEARS), factors4(p.own, YEARS)];
  const net = saved.map((s) => p.inst + p.care - near(s));
  const endCash = (p.sale * (100 - p.tax)) / 100;
  const flows = net.map((x, i) => (i === YEARS - 1 ? x - endCash : x));
  const pvs = flows.map((x, i) => near(x * at(f, i)));
  const after = (p.rent * (100 - p.tax)) / 100;
  const lease = near(after * annuity4(p.rate, YEARS));
  const a = annuity4(p.own, YEARS);
  const shield = near(((dep * p.tax) / 100) * a);
  const cared = near(((p.care * (100 - p.tax)) / 100) * a);
  const worthSale = near(endCash * at(g, YEARS - 1));
  const short = p.price - shield + cared - worthSale;
  const lease2 = near(after * a);
  return { rows, dep, saved, net, endCash, flows, pvs, buy: sum(pvs), after, lease, a, shield, cared, worthSale, short, lease2, f, g };
}

function build(rng: Rng): DeskSheet | null {
  const c = rng.pick(CASTS);
  const [loan, tax, own] = rng.pick([[12, 25, 9], [16, 25, 12], [10, 30, 7], [15, 40, 9], [20, 40, 12], [14, 50, 7]] as const);
  const rate = own + rng.pick([4, 5, 6]);
  if (rate === loan) return null;
  const price = rng.step(10, 60, 2) * 1_00_000;
  const inst = near(price / annuity4(loan, YEARS));
  const care = Math.round((price * rng.pick([0.03, 0.04, 0.05])) / 1000) * 1000;
  const sale = Math.round((price * rng.pick([0.1, 0.15, 0.2, 0.25])) / 10_000) * 10_000;
  // The rents at which each rate finds both ways equal. A rent between the two makes the rate decide.
  const free = sums({ price, loan, tax, rate, own, care, sale, rent: 0, inst });
  const [even, even2] = [free.buy / annuity4(rate, YEARS), free.short / annuity4(own, YEARS)].map((x) => x / (1 - tax / 100)) as [number, number];
  const rent = Math.round((rng.bool(0.35) ? (even + even2) / 2 : even * rng.pick([0.93, 0.96, 1.04, 1.07])) / 1000) * 1000;
  const s = sums({ price, loan, tax, rate, own, care, sale, rent, inst });
  const [adv, adv2] = [s.buy - s.lease, s.short - s.lease2];
  if ([adv, adv2].some((x) => Math.abs(x) < 0.0025 * price) || onEdge(...s.saved, ...s.flows.map((x, i) => x * at(s.f, i)))) return null;
  const same = adv > 0 === adv2 > 0;
  const way = (x: number) => (x > 0 ? 'lease' : 'buy');
  const table = closing(
    byYear([['Interest (₹)', s.rows.map((r) => r.interest)], ['Tax saved (₹)', s.saved.map(near)], ['Net outflow (₹)', s.flows], [`Factor at ${rate}%`, s.f.map(f4)], ['Present value (₹)', s.pvs]]),
    ['**Cost of buying**', '', '', '', '', `**${num(s.buy)}**`],
  );
  return {
    prompt: {
      text: `${c.firm} needs ${c.one} for ${YEARS} years.\n- **Buy on loan:** the price is ${inr(price)}. A bank lends all of it at ${loan}% a year, to be paid back in ${YEARS} equal instalments at the end of each year, with the interest inside. The price is written off in equal parts over the ${YEARS} years, down to nil. At the end ${c.the} is sold for ${inr(sale)}. Repairs cost ${inr(care)} at the end of each year.\n- **Lease:** the rent is ${inr(rent)} at the end of each year. The lessor pays for the repairs and takes ${c.the} back.\n\nThe tax rate is ${tax}%. The firm usually discounts at ${rate}%, its cost of capital.\n\n(a) Draw up the table of the loan.\n(b) Find the cost of buying in money of today at ${rate}%.\n(c) Find the cost of leasing at ${rate}%. Which way is cheaper?\n(d) The finance head says: “For rents and instalments we should discount at what the loan costs after tax.” Find both costs at this rate. Use the short way for the loan, and say why it is allowed here.\n(e) Which rate would you use, and what do you advise? Name one matter that the figures leave out.`,
      tables: [{ head: ['Rate', 'Factor of year 4', 'Annuity factor for 4 years'], rows: [loan, rate, own].sort((x, y) => x - y).map((r) => [`${r}%`, f4(at(factors4(r, YEARS), 3)), f4(annuity4(r, YEARS))]) }, byYear([[`Factor at ${rate}%`, s.f.map(f4)]])],
    },
    conventions: ['Other profits are large enough, so every deduction saves tax, on the last day of its year. The whole selling price is a gain, taxed on the day of the sale.', 'Round each sum to the nearest rupee. The interest of year 4 clears what rounding leaves on the loan.'],
    checkpoints: [
      amount('inst', 'Instalment', inst, 'Loan divided by the annuity factor at the rate of the loan.'),
      amount('buy', `Cost of buying at ${rate}%`, s.buy, 'Instalment and repairs, less tax saved on interest, depreciation and repairs. In year 4 the sale after tax comes off.', undefined, 0.0002),
      amount('lease', `Cost of leasing at ${rate}%`, s.lease, 'Rent after tax times the annuity factor.'),
      amount('adv', `Difference between both at ${rate}%, without its sign`, Math.abs(adv), 'Take one cost from the other.', (own2) => Math.abs((own2.buy ?? 0) - (own2.lease ?? 0)), 0.003),
      amount('short', `Cost of buying at the loan’s rate after tax`, s.short, 'Price, less tax saved by depreciation, plus repairs after tax, less the sale after tax.'),
      amount('gap', 'Difference between both at that rate, without its sign', Math.abs(adv2), 'The rents have to be discounted at the new rate too.', (own2) => Math.abs((own2.short ?? 0) - s.lease2), 0.003),
    ],
    answer: [
      { text: `**(a) Table of the loan**\nInstalment: ${num(price)} ÷ ${f4(annuity4(loan, YEARS))} = **${inr(inst)}**.`, tables: [byYear([['Owed at start (₹)', s.rows.map((r) => r.opening)], [`Interest at ${loan}% (₹)`, s.rows.map((r) => r.interest)], ['Paid back (₹)', s.rows.map((r) => r.principal)], ['Owed at end (₹)', s.rows.map((r) => r.closing)]])] },
      { text: `**(b) Buying at ${rate}%**\nDepreciation: ${num(price)} ÷ ${YEARS} = ${inr(s.dep)} a year. Tax saved: ${tax}% of interest, depreciation and repairs.\nNet outflow: ${num(inst)} + ${num(care)} less tax saved. In year ${YEARS} the sale after tax comes off: ${num(sale)} × ${(100 - tax) / 100} = ${inr(s.endCash)}.`, tables: [table] },
      { text: `**(c) Leasing at ${rate}%**\nRent after tax: ${num(rent)} × ${(100 - tax) / 100} = ${inr(s.after)}. Times ${f4(annuity4(rate, YEARS))} = **${inr(s.lease)}**.\n${adv > 0 ? 'Leasing' : 'Buying'} is cheaper by ${num(Math.max(s.buy, s.lease))} − ${num(Math.min(s.buy, s.lease))} = **${inr(Math.abs(adv))}**.` },
      { text: `**(d) At the cost of the loan after tax**\nRate: ${loan}% × ${(100 - tax) / 100} = ${own}%. At this rate, the instalments less the tax saved on interest are worth just the loan of ${inr(price)}. So no table is needed.\nBuying: ${num(price)} − ${num((s.dep * tax) / 100)} × ${f4(s.a)} + ${num((care * (100 - tax)) / 100)} × ${f4(s.a)} − ${num(s.endCash)} × ${f4(at(s.g, 3))} = ${num(price)} − ${num(s.shield)} + ${num(s.cared)} − ${num(s.worthSale)} = **${inr(s.short)}**.\nLeasing: ${num(s.after)} × ${f4(s.a)} = ${inr(s.lease2)}.\n${adv2 > 0 ? 'Leasing' : 'Buying'} is cheaper by **${inr(Math.abs(adv2))}**.` },
      {
        text: [
          '**(e) Advice**',
          `**Use ${own}%.** Rents and instalments are fixed by contract, and the lease takes the place of the loan. The cost of capital of ${rate}% holds the risk of the business. It belongs to the question whether ${c.the} is worth having at all.`,
          `**${adv2 > 0 ? 'Lease' : 'Buy'} ${c.the}.** ${same ? `Both rates lead to this answer, so it does not hang on the quarrel about the rate.` : `At ${rate}% one would ${way(adv)}, and at ${own}% one should ${way(adv2)}. Here the rate decides, so the board has to be told why ${own}% is right.`}`,
          `The figures leave out that ${c.risk}. Then the selling price of ${inr(sale)} may not be reached. ${adv2 > 0 ? 'With the lease, the lessor bears this risk.' : 'As the owner, the firm bears this risk itself. It should ask how low the price may fall before the lease wins.'}`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Instalment of ${inr(inst)} and the table of the loan for ${YEARS} years`),
      step(1, 'Tax saved on interest, depreciation and repairs in each year'),
      step(1, `Sale after tax of ${inr(s.endCash)} in year ${YEARS}, and cost of buying of ${inr(s.buy)}`),
      step(1, `Cost of leasing of ${inr(s.lease)}, and the cheaper way named`),
      step(1, `Rate of ${own}% and the short way: the loan is worth what was borrowed. Cost of buying ${inr(s.short)}`),
      step(1, `Rents at the new rate, and a difference of ${inr(Math.abs(adv2))}`),
      step(1, 'Choice of the rate with its reason, clear advice, and one matter outside the figures'),
    ],
    watch: [
      'Repairs belong to buying only. The rent holds them already.',
      'The part of an instalment that pays back the loan saves no tax.',
      `The short way works at ${own}% only. At ${rate}% the table is needed.`,
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [price, loan, sale, care, rent, tax, rate] = [/price is ₹ ([\d,]+)/, /of it at (\d+)% a year/, /is sold for ₹ ([\d,]+)/, /Repairs cost ₹ ([\d,]+)/, /rent is ₹ ([\d,]+)/, /tax rate is (\d+)%/, /discounts at (\d+)%/].map((r) => grab(s, r)) as [number, number, number, number, number, number, number];
  const own = (loan * (100 - tax)) / 100;
  const inst = near(price / annuity4(loan, YEARS));
  const x = sums({ price, loan, tax, rate, own, care, sale, rent, inst });
  const t = s.answer[4]?.text ?? '';
  // By another route: each kind of flow is discounted for itself.
  const f = factors4(rate, YEARS);
  const parts = worth(each(inst + care, YEARS), f) - (worth(x.rows.map((r) => r.interest + price / YEARS + care), f) * tax) / 100 - ((sale * (100 - tax)) / 100) * at(f, 3);
  return Math.abs(parts - x.buy) < 6 && t.includes(x.short > x.lease2 ? '**Lease the' : '**Buy the')
    && agrees(s, { inst, buy: x.buy, lease: x.lease, adv: Math.abs(x.buy - x.lease), short: x.short, gap: Math.abs(x.short - x.lease2) });
}

export const wholeUnit = wholeQuestion(unitsFor('V13')(1, 'Lease or loan, at two rates', 'Loan table, cost of buying and of leasing at the cost of capital, both again at the cost of the loan after tax, and advice', { build: patient(build, 500), verify }));
