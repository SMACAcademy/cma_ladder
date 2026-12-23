/** C06.d1 and C06.d4: a cost sheet from the balances of a year, and a stock found by working back after a fire. */
import type { Rng } from '@/generators/rng';
import type { Checkpoint, DeskSheet } from '../types';
import { agrees, clean, figure, inr, num, pickFirm, step, unitsFor } from './kit';

const unitOf = unitsFor('C06');
const YEAR = 'the year ended 31 March 2026';
const CONV = 'Administration overheads relate to production.';

// ---------------------------------------------------------------- d1: from the balances to the profit

const B = {
  purchases: 'Purchases of raw material', returns: 'Returns of raw material to suppliers', freight: 'Freight inward', wages: 'Direct wages paid', royalty: 'Royalty on units made',
  power: 'Factory power', rent: 'Rent', salaries: 'Salaries', plant: 'Depreciation of plant', scrap: 'Sale of normal factory scrap', delivery: 'Delivery and advertising', interest: 'Interest on loans', tax: 'Income tax', sales: 'Sales',
} as const;
const S = { m: 'Raw material', w: 'Work in progress', f: 'Finished goods' } as const;

function buildSheet(rng: Rng): DeskSheet | null {
  const k = (a: number, b: number, by = 1000) => rng.step(a, b, by);
  const v = {
    purchases: k(2_40_000, 4_20_000, 5000), returns: k(4000, 12_000), freight: k(5000, 14_000), wages: k(1_20_000, 2_00_000, 2000), royalty: k(6000, 18_000), power: k(24_000, 46_000), rent: k(30_000, 60_000, 5000),
    salaries: k(80_000, 1_40_000, 5000), plant: k(16_000, 34_000), scrap: k(2000, 7000), delivery: k(28_000, 56_000), interest: k(8000, 20_000), tax: k(20_000, 48_000),
  };
  const due = k(4000, 12_000);
  const [m0, m1, w0, w1, f0, f1] = [k(24_000, 60_000), k(24_000, 60_000), k(14_000, 34_000), k(14_000, 34_000), k(26_000, 60_000), k(26_000, 60_000)];
  const rentPart = rng.pick([60, 70, 80]);
  const salaryPart = rng.pick([30, 40]);
  const rentF = (v.rent * rentPart) / 100;
  const salF = (v.salaries * salaryPart) / 100;
  const consumed = m0 + v.purchases - v.returns + v.freight - m1;
  const wages = v.wages + due;
  const prime = consumed + wages + v.royalty;
  const gross = v.power + rentF + salF + v.plant;
  const factory = gross - v.scrap;
  const works = prime + factory + w0 - w1;
  const admin = v.rent - rentF + v.salaries - salF;
  const production = works + admin;
  const sold = production + f0 - f1;
  const cost = sold + v.delivery;
  const profit = k(60_000, 1_40_000);
  if (!clean(consumed, factory, works, admin, sold) || m0 === m1 || w0 === w1 || f0 === f1) return null;
  const sales = cost + profit;
  const all = { ...v, sales };
  const firm = pickFirm(rng);

  const checkpoints: Checkpoint[] = [
    { id: 'consumed', label: 'Raw material consumed', unit: 'rupees', value: consumed, tolerance: 0, look: 'Opening stock, purchases less returns, freight, less closing stock.' },
    { id: 'prime', label: 'Prime cost', unit: 'rupees', value: prime, tolerance: 0, look: 'Add the wages of the year, with those still owed, and the direct expense.', fromOwn: (o) => (o.consumed ?? 0) + wages + v.royalty },
    { id: 'factory', label: 'Factory overheads after the sale of scrap', unit: 'rupees', value: factory, tolerance: 0, look: 'Take only the factory’s share of rent and salaries.' },
    { id: 'works', label: 'Works cost', unit: 'rupees', value: works, tolerance: 0, look: 'Add opening and deduct closing work in progress.', fromOwn: (o) => (o.prime ?? 0) + (o.factory ?? 0) + w0 - w1 },
    { id: 'sold', label: 'Cost of goods sold', unit: 'rupees', value: sold, tolerance: 0, look: 'Works cost, administration overheads, then the finished goods.', fromOwn: (o) => (o.works ?? 0) + admin + f0 - f1 },
    { id: 'profit', label: 'Profit', unit: 'rupees', value: profit, tolerance: 0, look: 'Deduct selling and distribution cost too. Two items of the list do not belong here.', fromOwn: (o) => sales - (o.sold ?? 0) - v.delivery },
  ];

  return {
    prompt: {
      text: `The books of ${firm} show the amounts below for ${YEAR}.\n\nDirect wages of ${inr(due)} for March 2026 have not been paid or recorded. The factory bears ${rentPart}% of the rent and ${salaryPart}% of the salaries. The office bears the rest.\n\nPrepare a cost sheet that shows the prime cost, the works cost, the cost of production, the cost of goods sold and the profit. (7 marks)`,
      tables: [
        { caption: 'Amounts for the year', head: ['Item', '₹'], rows: (Object.keys(B) as (keyof typeof B)[]).map((x) => [B[x], num(all[x])]) },
        { caption: 'Stocks (₹)', head: ['Stock', '1 April 2025', '31 March 2026'], rows: [[S.m, num(m0), num(m1)], [S.w, num(w0), num(w1)], [S.f, num(f0), num(f1)]] },
      ],
    },
    conventions: [CONV, 'Work in progress is valued at works cost, and finished goods at cost of production.'],
    checkpoints,
    answer: [
      {
        text: `**Cost sheet of ${firm} for ${YEAR}**`,
        tables: [
          {
            head: ['Particulars', '₹', '₹'],
            rows: [
              ['Opening stock of raw material', num(m0), ''],
              ['Add: Purchases less returns', num(v.purchases - v.returns), ''],
              ['Add: Freight inward', num(v.freight), ''],
              ['Less: Closing stock of raw material', num(m1), ''],
              ['Raw material consumed', '', num(consumed)],
              ['Direct wages, with the amount owed', '', num(wages)],
              ['Royalty', '', num(v.royalty)],
              ['**Prime cost**', '', `**${num(prime)}**`],
              ['Factory power', num(v.power), ''],
              [`Rent, ${rentPart}%`, num(rentF), ''],
              [`Salaries, ${salaryPart}%`, num(salF), ''],
              ['Depreciation of plant', num(v.plant), ''],
              ['Less: Sale of scrap', num(v.scrap), num(factory)],
              ['Add: Opening work in progress', '', num(w0)],
              ['Less: Closing work in progress', '', num(w1)],
              ['**Works cost**', '', `**${num(works)}**`],
              [`Office share of rent, ${100 - rentPart}%`, num(v.rent - rentF), ''],
              [`Office share of salaries, ${100 - salaryPart}%`, num(v.salaries - salF), num(admin)],
              ['**Cost of production**', '', `**${num(production)}**`],
              ['Add: Opening finished goods', '', num(f0)],
              ['Less: Closing finished goods', '', num(f1)],
              ['**Cost of goods sold**', '', `**${num(sold)}**`],
              ['Delivery and advertising', '', num(v.delivery)],
              ['**Cost of sales**', '', `**${num(cost)}**`],
              ['**Profit**', '', `**${num(profit)}**`],
              ['Sales', '', num(sales)],
            ],
          },
        ],
      },
      {
        text: `**Notes**\n1. Direct wages: ${num(v.wages)} + ${num(due)} = ${inr(wages)}. Cost follows the work done, not the payment.\n2. Interest on loans and income tax are left out. Interest is a cost of finance, and income tax is charged on profit.\n3. Administration overheads are treated as related to production, as the question states.`,
      },
    ],
    guide: [
      step(1, `Raw material consumed of ${inr(consumed)}, with returns deducted and freight added`),
      step(1, `Prime cost of ${inr(prime)}, with the wages owed and the royalty`),
      step(1, 'Rent and salaries shared between factory and office'),
      step(1, `Factory overheads after scrap, ${inr(factory)}`),
      step(1, `Work in progress adjusted, and works cost of ${inr(works)}`),
      step(1, `Cost of production, and cost of goods sold of ${inr(sold)}`),
      step(0.5, `Profit of ${inr(profit)}`),
      step(0.5, 'Interest and income tax left out, with the reason'),
    ],
    watch: [
      'Write the name of each stage. A total without a name is hard to give marks for.',
      'Say in a note why an item is left out. An item that is simply missing looks forgotten.',
      'Show how rent and salaries were shared.',
    ],
  };
}

function verifySheet(s: DeskSheet): boolean {
  const f = (x: keyof typeof B) => figure(s, B[x]);
  const drop = (x: keyof typeof S) => figure(s, S[x]) - figure(s, S[x], 2);
  const due = Number(/wages of ₹ ([\d,]+)/.exec(s.prompt.text)?.[1]?.replace(/,/g, ''));
  const [rent = NaN, sal = NaN] = [...s.prompt.text.matchAll(/(\d+)%/g)].map((m) => Number(m[1]) / 100);
  const consumed = f('purchases') - f('returns') + f('freight') + drop('m');
  const prime = consumed + f('wages') + due + f('royalty');
  const factory = Math.round(f('power') + f('plant') - f('scrap') + f('rent') * rent + f('salaries') * sal);
  const works = prime + factory + drop('w');
  // Every cost of making and selling, whoever bears it, with the fall in the three stocks.
  const total = f('purchases') - f('returns') + f('freight') + f('wages') + due + f('royalty') + f('power') + f('rent') + f('salaries') + f('plant') - f('scrap') + f('delivery') + drop('m') + drop('w') + drop('f');
  return agrees(s, { consumed, prime, factory, works, sold: total - f('delivery'), profit: f('sales') - total });
}

export const sheetUnit = unitOf(1, 'Cost sheet from the balances of a year', 'A cost sheet with shared expenses, three stocks and items to leave out', { build: buildSheet, verify: verifySheet });

// ---------------------------------------------------------------- d4: stock destroyed by fire

const F = { sales: 'Sales', selling: 'Selling and distribution overheads', f0: 'Finished goods on 1 April 2026', f1: 'Finished goods on the day of the fire', wages: 'Direct wages', m0: 'Raw material on 1 April 2026', buy: 'Purchases of raw material', carriage: 'Carriage inward' } as const;

function buildFire(rng: Rng): DeskSheet | null {
  const k = (a: number, b: number, by = 1000) => rng.step(a, b, by);
  const margin = rng.pick([10, 15, 20, 25]);
  const adminPct = rng.pick([5, 10, 20, 25]);
  const factoryPct = rng.pick([50, 60, 75, 80]);
  const wages = k(60_000, 1_20_000, 2000);
  const factory = (wages * factoryPct) / 100;
  const consumed = k(1_20_000, 2_40_000, 1000);
  const works = consumed + wages + factory;
  const admin = (works * adminPct) / 100;
  const production = works + admin;
  const [f0, f1] = [k(20_000, 60_000), k(20_000, 60_000)];
  const sold = production + f0 - f1;
  const sales = Math.ceil((sold + 12_000) / (100 - margin) / 10) * 1000 + 1000 * rng.int(0, 12);
  const cost = (sales * (100 - margin)) / 100;
  const selling = cost - sold;
  const m0 = k(20_000, 50_000);
  const carriage = k(3000, 9000);
  const lost = k(18_000, 56_000);
  const buy = consumed + lost - m0 - carriage;
  const saved = k(2000, 9000, 500);
  if (!clean(admin, selling, cost, buy) || selling < 12_000 || selling > 60_000 || f0 === f1) return null;
  const v = { sales, selling, f0, f1, wages, m0, buy, carriage };
  const firm = pickFirm(rng);

  const checkpoints: Checkpoint[] = [
    { id: 'cost', label: 'Cost of sales', unit: 'rupees', value: cost, tolerance: 0, look: 'The profit is a percentage of sales.' },
    { id: 'sold', label: 'Cost of goods sold', unit: 'rupees', value: sold, tolerance: 0, look: 'Take off what was added last in a cost sheet.', fromOwn: (o) => (o.cost ?? 0) - selling },
    { id: 'production', label: 'Cost of production', unit: 'rupees', value: production, tolerance: 0, look: 'Turn the signs of the two stocks of finished goods.', fromOwn: (o) => (o.sold ?? 0) + f1 - f0 },
    { id: 'works', label: 'Works cost', unit: 'rupees', value: works, tolerance: 0, look: 'The cost of production is more than 100% of the works cost.', fromOwn: (o) => ((o.production ?? 0) * 100) / (100 + adminPct) },
    { id: 'consumed', label: 'Raw material consumed', unit: 'rupees', value: consumed, tolerance: 0, look: 'Works cost less wages and factory overheads.', fromOwn: (o) => (o.works ?? 0) - wages - factory },
    { id: 'claim', label: 'Raw material lost, after the part saved', unit: 'rupees', value: lost - saved, tolerance: 0, look: 'What should have been in the store, less what was saved.', fromOwn: (o) => m0 + buy + carriage - (o.consumed ?? 0) - saved },
  ];

  return {
    prompt: {
      text: `On 30 September 2026 a fire destroyed most of the raw material of ${firm}. Material that cost ${inr(saved)} was saved. The records of issues were burnt, but the figures below are known for the six months up to the fire.\n\nFactory overheads are ${factoryPct}% of direct wages. Administration overheads are ${adminPct}% of works cost. The profit is ${margin}% of sales.\n\n(a) Work back to the raw material consumed. (5 marks)\n(b) Find the cost of the raw material lost in the fire. (2 marks)`,
      tables: [{ head: ['Item', '₹'], rows: (Object.keys(F) as (keyof typeof F)[]).map((x) => [F[x], num(v[x])]) }],
    },
    conventions: [CONV, 'There was no work in progress on either date.', 'The fire did not touch the finished goods.', 'Finished goods are valued at cost of production.'],
    checkpoints,
    answer: [
      {
        text: '**(a) Statement working back from sales**',
        tables: [
          {
            head: ['Particulars', 'Working', '₹'],
            rows: [
              ['Sales', '', num(sales)],
              ['Less: Profit', `${margin}% of sales`, num(sales - cost)],
              ['**Cost of sales**', '', `**${num(cost)}**`],
              ['Less: Selling and distribution overheads', '', num(selling)],
              ['**Cost of goods sold**', '', `**${num(sold)}**`],
              ['Add: Closing finished goods', '', num(f1)],
              ['Less: Opening finished goods', '', num(f0)],
              ['**Cost of production**', '', `**${num(production)}**`],
              ['Less: Administration overheads', `${num(production)} × ${adminPct} ÷ ${100 + adminPct}`, num(admin)],
              ['**Works cost**', '', `**${num(works)}**`],
              ['Less: Factory overheads', `${factoryPct}% of ${num(wages)}`, num(factory)],
              ['Less: Direct wages', '', num(wages)],
              ['**Raw material consumed**', '', `**${num(consumed)}**`],
            ],
          },
        ],
      },
      {
        text: '**(b) Raw material lost**',
        tables: [
          {
            head: ['Particulars', '₹'],
            rows: [
              ['Opening stock', num(m0)],
              ['Add: Purchases', num(buy)],
              ['Add: Carriage inward', num(carriage)],
              ['Less: Consumed', num(consumed)],
              ['Stock that should have been in the store', num(lost)],
              ['Less: Material saved', num(saved)],
              ['**Cost of the material lost**', `**${num(lost - saved)}**`],
            ],
          },
        ],
      },
      { text: `The raw material lost had cost **${inr(lost - saved)}**. It is an abnormal loss. It goes to the Costing Profit and Loss Account and not into the cost of the output.` },
    ],
    guide: [
      step(1, `Cost of sales of ${inr(cost)} from sales and the profit rate`),
      step(1, `Selling overheads taken off: cost of goods sold ${inr(sold)}`),
      step(1, `Finished goods adjusted with the signs turned: cost of production ${inr(production)}`),
      step(1, `Works cost of ${inr(works)}, dividing by ${100 + adminPct}%`),
      step(1, `Raw material consumed of ${inr(consumed)}`),
      step(1, `Stock that should have been there, ${inr(lost)}`),
      step(1, `Material saved deducted: loss of ${inr(lost - saved)}`),
    ],
    watch: [
      `Do not deduct ${adminPct}% from the cost of production. The rate is on the works cost.`,
      'Going back up a cost sheet, closing finished goods are added and opening finished goods are deducted.',
      'Read what is asked: the stock at the fire, or the loss after the part saved.',
    ],
  };
}

function verifyFire(s: DeskSheet): boolean {
  const f = (x: keyof typeof F) => figure(s, F[x]);
  const [fac = NaN, adm = NaN, margin = NaN] = [...s.prompt.text.matchAll(/(\d+)%/g)].map((m) => Number(m[1]));
  const saved = Number(/cost ₹ ([\d,]+) was saved/.exec(s.prompt.text)?.[1]?.replace(/,/g, ''));
  const c = Object.fromEntries(s.checkpoints.map((x) => [x.id, x.value]));
  // Go down the sheet from the material consumed, and see that the sales come out.
  const consumed = c.consumed ?? NaN;
  const works = consumed + f('wages') + (f('wages') * fac) / 100;
  const production = works + (works * adm) / 100;
  const sold = production + f('f0') - f('f1');
  const cost = sold + f('selling');
  return Math.abs((cost * 100) / (100 - margin) - f('sales')) < 1e-6 && agrees(s, { cost, sold, production, works, consumed, claim: f('m0') + f('buy') + f('carriage') - consumed - saved });
}

export const fireUnit = unitOf(4, 'Stock lost in a fire, found by working back', 'A statement from sales back to material, and the loss', { build: buildFire, verify: verifyFire });
