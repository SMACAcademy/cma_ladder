/** A51.d3 and A51.d4: sale and leaseback in every case, and one office lease under AS 19 and under Ind AS 116. */
import { toDecimals } from '@/engine/math/round';
import { factor, saleAndLeaseback, schedule, type LeaseYear } from '@/engine/accounting/lease';
import { LESSEES, factorLine, saidAs } from '@/generators/A/A51.figures';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { ROUNDED, factorsOf, planTable } from './A51.finance';
import { grab, journal, journalGap, ledger, money, sum, whole } from './A36.kit';
import { agrees, inr, num, step, unitsFor } from './kit';

const unitOf = unitsFor('A51');
const read = (x: string | undefined) => Number((x ?? '').replace(/,/g, '') || NaN);

// ---------------------------------------------------------------- d3: sale and leaseback

function buildBack(rng: Rng): DeskSheet | null {
  const firm = rng.pick(LESSEES);
  const years = rng.pick([4, 5]);
  const u = 10_000;
  const carrying = rng.int(60, 120) * u;
  const [up, over, up2, drop, more, up4, under] = Array.from({ length: 7 }, () => rng.int(3, 20) * u) as [number, number, number, number, number, number, number];
  const gain = up * years;
  // P: at fair value. Q: above it. R: fair value has fallen below the carrying amount. S: low price, low rents.
  const cases = [
    { name: 'P', fair: carrying + gain, price: carrying + gain, rents: 'At the market', low: false },
    { name: 'Q', fair: carrying + up2, price: carrying + up2 + over, rents: 'Above the market', low: false },
    { name: 'R', fair: carrying - drop, price: carrying - drop + more, rents: 'Above the market', low: false },
    { name: 'S', fair: carrying + up4, price: carrying - under, rents: 'Below the market, to make good the loss', low: true },
  ];
  if (new Set([gain, up2, over, drop, more, under]).size < 6 || drop === up2 + over) return null;
  const done = cases.map((c) => ({ ...c, ...saleAndLeaseback(carrying, c.fair, c.price, c.low) }));
  const [p, q, r, s] = done as [(typeof done)[0], (typeof done)[0], (typeof done)[0], (typeof done)[0]];

  return {
    prompt: {
      text: `${firm} sells a machine with a carrying amount of ${inr(carrying)} and takes it back on lease at once. The price has not been settled, and four offers are looked at. Under AS 19:\n(a) The leaseback is an operating lease. For each offer find the difference between price and carrying amount, the part taken to profit and loss at once, and the part deferred.\n(b) Suppose instead that offer P is taken with a **finance** leaseback of ${years} years, which begins on the first day of the year. Show the journal entries for the sale and for the profit released in the first year, and the Deferred Profit Account for that year.\n(c) Why do the two kinds of leaseback differ? (1 mark)`,
      tables: [{ head: ['Offer', 'Fair value ₹', 'Selling price ₹', 'Future rents'], rows: cases.map((c) => [c.name, num(c.fair), num(c.price), c.rents]) }],
    },
    conventions: [
      `In part (b) the present value of the minimum lease payments equals the fair value, and the machine is written off on the straight line over ${years} years.`,
      'The fall in value in offer R is not a sign of any other loss.',
    ],
    checkpoints: [
      money('q1', 'Offer Q: profit taken at once', q.now, 'How far does the fair value exceed the carrying amount?'),
      money('q2', 'Offer Q: profit deferred', q.deferred, 'The two parts together are price less carrying amount.', (o) => q.price - carrying - (o.q1 ?? 0)),
      money('r1', 'Offer R: loss taken at once', -r.now, 'The machine had lost value before the sale.'),
      money('r2', 'Offer R: profit deferred', r.deferred, 'Price less carrying amount is the profit deferred less the loss taken at once.', (o) => r.price - carrying + (o.r1 ?? 0)),
      money('s', 'Offer S: loss deferred', -s.deferred, 'What brings this loss back to the seller?'),
      money('b', 'Part (b): profit released in the first year', gain / years, 'The whole profit is deferred first.'),
    ],
    answer: [
      {
        text: '**(a)** Operating leaseback',
        tables: [
          {
            caption: 'Treatment of the difference under AS 19',
            head: ['Offer', 'Price less carrying amount', 'At once', 'Deferred', 'Reason'],
            rows: [
              ['P', saidAs(p.price - carrying), saidAs(p.now), saidAs(p.deferred), 'The price is the fair value. It is a normal sale.'],
              ['Q', saidAs(q.price - carrying), saidAs(q.now), saidAs(q.deferred), 'The excess over fair value is paid back through high rents.'],
              ['R', saidAs(r.price - carrying), saidAs(r.now), saidAs(r.deferred), 'The fall in value is a loss now. The excess over fair value is deferred.'],
              ['S', saidAs(s.price - carrying), saidAs(s.now), saidAs(s.deferred), 'Low rents make the loss good later.'],
            ],
          },
        ],
      },
      { text: 'A deferred profit is spread over the time for which the machine is expected to be used. The deferred loss of offer S is spread in proportion to the rents over that time.' },
      {
        text: `**(b)** Offer P with a finance leaseback. Profit deferred: ${inr(p.price)} − ${inr(carrying)} = ${inr(gain)}. Released each year: ${inr(gain)} ÷ ${years} = ${inr(gain / years)}.`,
        tables: [
          journal(`Journal of ${firm}`, [
            { dr: [['Bank', p.price]], cr: [['Machinery', carrying], ['Deferred Profit on Sale', gain]], why: 'Machine sold and taken back on a finance lease' },
            { dr: [['Machinery under Finance Lease', p.price]], cr: [['Lease Liability', p.price]], why: 'Leased machine and liability recorded at the fair value' },
            { dr: [['Deferred Profit on Sale', gain / years]], cr: [['Profit and Loss', gain / years]], why: 'Profit released in proportion to depreciation' },
          ]),
          ledger('Deferred Profit on Sale Account, first year', [['To Profit and Loss A/c', gain / years], ['To Balance c/d', gain - gain / years]], [['By Bank A/c (sale)', gain]]),
        ],
      },
      { text: '**(c)** After a finance leaseback the seller still has the risks and rewards of the machine. In substance it has borrowed money on it, so no profit has been earned yet. After an operating leaseback the risks and rewards have passed to the buyer, and the sale is real.' },
    ],
    guide: [
      step(0.5, `Offer P: ${inr(p.now)} at once`),
      step(1, `Offer Q: ${inr(q.now)} at once and ${inr(q.deferred)} deferred`),
      step(1, `Offer R: loss of ${inr(-r.now)} at once`),
      step(0.5, `Offer R: profit of ${inr(r.deferred)} deferred`),
      step(1, `Offer S: loss of ${inr(-s.deferred)} deferred, with the reason`),
      step(1, `Part (b): the whole profit of ${inr(gain)} deferred on the sale`),
      step(0.5, 'Leased machine and lease liability recorded'),
      step(0.5, `Release of ${inr(gain / years)} for the year`),
      step(1, 'Part (c): who has the risks and rewards after the sale'),
    ],
    watch: [
      'Compare the carrying amount with the fair value before you look at the price.',
      'In offer R a loss and a deferred profit stand side by side. Do not set one off against the other.',
      'Without the low rents, the loss of offer S would be taken at once.',
    ],
  };
}

function verifyBack(s: DeskSheet): boolean {
  const carrying = grab(s, /carrying amount of ₹ ([\d,]+)/);
  const of = (name: string) => {
    const row = (s.prompt.tables?.[0]?.rows ?? []).find((r) => r[0] === name);
    return [read(row?.[1]), read(row?.[2])] as const;
  };
  const [[, pp], [qf, qp], [rf, rp], [, sp]] = [of('P'), of('Q'), of('R'), of('S')];
  const book = s.answer.flatMap((b) => b.tables ?? []).find((t) => t.caption?.startsWith('Journal'));
  return agrees(s, { q1: qf - carrying, q2: qp - qf, r1: carrying - rf, r2: rp - rf, s: carrying - sp, b: (pp - carrying) / grab(s, /leaseback of (\d+) years/) }) && book !== undefined && journalGap(book) === 0;
}

export const leasebackUnit = unitOf(3, 'Sale and leaseback: four offers', 'Profit or loss at once and deferred, and the entries of a finance leaseback', { build: buildBack, verify: verifyBack });

// ---------------------------------------------------------------- d4: one office under both standards

function buildOffice(rng: Rng): DeskSheet | null {
  const firm = rng.pick(LESSEES);
  const [rate, years] = [rng.pick([8, 9, 10, 11, 12]), rng.pick([3, 4])];
  const [first, up] = [rng.step(2_00_000, 5_00_000, 10_000), rng.step(10_000, 40_000, 10_000)];
  const rents = Array.from({ length: years }, (_, i) => first + i * up);
  const worth = rents.map((x, i) => Math.round(x * factor(rate, i + 1) * 1000) / 1000);
  const start = Math.round(sum(worth) * 1000) / 1000;
  const [even, dep] = [sum(rents) / years, start / years];
  if (!whole(...worth, start, even, dep)) return null;
  const plan = schedule(start, rents, rate);
  const y1 = plan[0] as LeaseYear;
  const cost = plan.map((y) => dep + y.finance);
  const more = (cost[0] as number) - even;
  if (more <= 0 || even === first) return null;
  const signed = (x: number) => (x < 0 ? `−${num(-x)}` : num(x));

  return {
    prompt: {
      text: `${firm} rents an office for ${years} years. The rents are fixed in advance and are paid at the end of each year. Under AS 19 this is an operating lease. The company wants to know what would change if it had to follow Ind AS 116. Prepare:\n(a) the rent charged each year under AS 19, and the amount in the balance sheet at the end of year 1,\n(b) under Ind AS 116, the lease liability at the start, its movement over the lease, and the Lease Liability Account for year 1,\n(c) a table that compares the total cost of each year under both standards.\n(d) Name the two kinds of lease that a lessee may keep off the balance sheet under Ind AS 116. (1 mark)`,
      tables: [{ head: ['Year', 'Rent ₹'], rows: rents.map((x, i) => [String(i + 1), num(x)]) }],
    },
    conventions: [
      `The lessee cannot readily find the rate implicit in the lease. Its incremental borrowing rate is ${rate}%. ${factorLine(rate, years)}`,
      ROUNDED,
      'The office is used evenly. There are no direct costs, incentives or costs of restoring. The right-of-use asset is written off on the straight line.',
    ],
    checkpoints: [
      money('even', 'AS 19: rent charged each year', even, 'All rents, spread over all years.'),
      money('owed', 'AS 19: rent liability at the end of year 1', even - first, 'Charged but not yet paid.', (o) => (o.even ?? 0) - first),
      money('start', 'Ind AS 116: lease liability at the start', start, 'Each rent has its own factor.'),
      money('interest', 'Ind AS 116: interest of year 1', y1.finance, 'The rate on the liability at the start of the year.', (o) => Math.round(((o.start ?? 0) * rate) / 100), 1),
      money('cost', 'Ind AS 116: total cost of year 1', cost[0] as number, 'Two expenses take the place of rent.', (o) => (o.start ?? 0) / years + (o.interest ?? 0), 1),
    ],
    answer: [
      {
        text: [
          `**(a)** AS 19: total rents ${inr(sum(rents))} ÷ ${years} = **${inr(even)}** a year.`,
          `At the end of year 1: charged ${inr(even)}, paid ${inr(first)}. A liability for rent of **${inr(even - first)}** is shown. Neither the office nor the later rents appear in the balance sheet.`,
          '',
          `**(b)** Ind AS 116: lease liability at the start = ${rents.map((x, i) => `${num(x)} × ${toDecimals(factor(rate, i + 1), 3)}`).join(' + ')}`,
          `= ${worth.map((x) => num(x)).join(' + ')} = **${inr(start)}**`,
          `The right-of-use asset starts at the same amount. Depreciation: ${inr(start)} ÷ ${years} = ${inr(dep)} a year.`,
        ].join('\n'),
        tables: [
          planTable('Lease liability under Ind AS 116', 'Interest', plan),
          ledger('Lease Liability Account, year 1', [['To Bank A/c (rent)', first], ['To Balance c/d', y1.closing]], [['By Right-of-use Asset A/c', start], ['By Interest A/c', y1.finance]]),
        ],
      },
      {
        text: '**(c)**',
        tables: [
          {
            caption: 'Cost of the office in profit and loss',
            head: ['Year', 'AS 19: rent ₹', 'Ind AS 116: depreciation ₹', 'Ind AS 116: interest ₹', 'Ind AS 116: total ₹', 'Difference ₹'],
            rows: [
              ...plan.map((y, i) => [String(y.year), num(even), num(dep), num(y.finance), num(cost[i] as number), signed((cost[i] as number) - even)]),
              ['**Total**', `**${num(sum(rents))}**`, `**${num(start)}**`, `**${num(sum(plan.map((y) => y.finance)))}**`, `**${num(sum(cost))}**`, '**0**'],
            ],
          },
        ],
      },
      { text: `Year 1 costs ${inr(more)} more under Ind AS 116. Over the whole lease both totals are the rents paid. Only the timing changes, and the balance sheet shows a right-of-use asset and a liability.\n\n**(d)** Short-term leases, of twelve months or less and without an option to buy, and leases of assets that are of low value when new. The rents of such leases may be charged as an expense.` },
    ],
    guide: [
      step(1, `AS 19: ${inr(even)} a year on the straight line`),
      step(0.5, `AS 19: rent liability of ${inr(even - first)}`),
      step(1, `Ind AS 116: present value of the rents, ${inr(start)}`),
      step(1, 'Interest and principal of every year, ending at nil'),
      step(0.5, 'Lease Liability Account for year 1'),
      step(1, `Depreciation of ${inr(dep)} a year`),
      step(1, 'Comparison of all years, with equal totals'),
      step(1, 'Part (d): short-term leases and assets of low value'),
    ],
    watch: [
      'AS 19 spreads the rents without discounting. Ind AS 116 discounts them.',
      'The rents differ from year to year, so an annuity factor cannot be used.',
      'Under Ind AS 116 rent is not an expense of its own. Do not add it to depreciation and interest.',
    ],
  };
}

function verifyOffice(s: DeskSheet): boolean {
  const rents = (s.prompt.tables?.[0]?.rows ?? []).map((r) => read(r[1]));
  const fs = factorsOf(s);
  const start = Math.round(sum(rents.map((x, i) => x * (fs[i] ?? NaN))));
  const even = sum(rents) / rents.length;
  const interest = Math.round((start * grab(s, /borrowing rate is (\d+)%/)) / 100);
  return agrees(s, { even, owed: even - (rents[0] ?? NaN), start, interest, cost: interest + start / rents.length });
}

export const officeUnit = unitOf(4, 'One office lease under AS 19 and under Ind AS 116', 'Yearly rent, lease liability and a comparison of the cost', { build: buildOffice, verify: verifyOffice });
