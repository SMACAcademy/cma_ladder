/** A55.d3 and A55.d4: a claim from incomplete records with purchases and sales put right, and two fires under one policy. */
import { toDecimals } from '@/engine/math/round';
import { rateAfterPriceChange } from '@/engine/accounting/insuranceClaim';
import type { Rng } from '@/generators/rng';
import type { Checkpoint, DeskSheet } from '../types';
import { COVER, cut, pickTrader, simple, statement } from './A55.kit';
import { agrees, clean, figure, inr, num, step, unitsFor } from './kit';

const unitOf = unitsFor('A55');

// ---------------------------------------------------------------- d3: from debtors and creditors

const R = {
  stock: 'Stock at cost on 1 April 2026',
  debtors: 'Debtors on 1 April 2026',
  creditors: 'Creditors on 1 April 2026',
  got: 'Received from debtors',
  bad: 'Bad debts written off',
  paid: 'Paid to creditors',
  discount: 'Discount received from creditors',
  cash: 'Cash sales',
  debtors2: 'Debtors on the date of the fire',
  creditors2: 'Creditors on the date of the fire',
} as const;

function buildRecords(rng: Rng): DeskSheet | null {
  const mark = rng.pick([25, 60]);
  const cost = (x: number) => (x * 100) / (100 + mark);
  const s1 = (a: number, b: number) => rng.step(a, b, 1000);
  const v = { stock: s1(80_000, 1_60_000), debtors: s1(50_000, 1_10_000), creditors: s1(40_000, 90_000), got: 0, bad: rng.step(1000, 5000, 500), paid: 0, discount: rng.step(1000, 6000, 500), cash: s1(40_000, 1_00_000), debtors2: s1(50_000, 1_20_000), creditors2: s1(40_000, 1_00_000) };
  const credit = rng.step(3_00_000, 5_00_000, 4000);
  const approval = 8 * rng.step(1500, 4000, 500);
  const taken = s1(3000, 12_000);
  const samples = s1(2000, 8000);
  const [p, w] = rng.pick(COVER);
  const burnt = w * rng.step(20_000, 40_000, 1000);
  const insured = (burnt * p) / w;
  const saved = w * rng.step(1000, 6000, 500);
  const sold = credit + v.cash - approval;
  const owned = burnt + cost(approval);
  const net = owned + cost(sold) - v.stock;
  const bought = net + taken + samples;
  v.got = v.debtors + credit - v.bad - v.debtors2;
  v.paid = v.creditors + bought - v.discount - v.creditors2;
  const loss = burnt - saved;
  const claim = cut(loss, burnt, insured);
  if (!clean(insured, claim, cost(approval), cost(sold), v.got, v.paid) || bought < 1_50_000 || burnt > 3_00_000 || loss < 0.55 * burnt || taken === samples) return null;
  const firm = pickTrader(rng);
  const fire = rng.pick(['30 June 2026', '31 July 2026', '31 August 2026', '30 September 2026']);
  const gross = sold - cost(sold);

  const checkpoints: Checkpoint[] = [
    { id: 'credit', label: 'Credit sales shown by the Total Debtors Account', unit: 'rupees', value: credit, tolerance: 0, look: 'Receipts, bad debts and closing debtors, less opening debtors.' },
    { id: 'bought', label: 'Purchases shown by the Total Creditors Account', unit: 'rupees', value: bought, tolerance: 0, look: 'Payments, discount received and closing creditors, less opening creditors.' },
    { id: 'owned', label: 'Stock owned on the date of the fire', unit: 'rupees', value: owned, tolerance: 1, look: 'Take goods on approval out of sales. Take goods for own use and samples out of purchases.', fromOwn: (own) => v.stock + (own.bought ?? 0) - taken - samples - cost((own.credit ?? 0) + v.cash - approval) },
    { id: 'burnt', label: 'Stock in the godown on the date of the fire', unit: 'rupees', value: burnt, tolerance: 1, look: 'Goods with customers were not burnt. Take them out at cost.', fromOwn: (own) => (own.owned ?? 0) - cost(approval) },
    { id: 'claim', label: 'Claim to be made', unit: 'rupees', value: claim, tolerance: 1, look: 'Deduct the goods saved, then apply average.', fromOwn: (own) => cut((own.burnt ?? 0) - saved, own.burnt ?? 0, insured) },
  ];

  return {
    prompt: {
      text: `${firm} does not keep full books. A fire on ${fire} destroyed the goods in its godown, except goods worth ${inr(saved)}. The stock was insured for ${inr(insured)} under a policy with an average clause. From the figures below prepare:\n(a) the Total Debtors Account and the Total Creditors Account,\n(b) a Memorandum Trading Account up to the date of the fire, and\n(c) a statement of the claim to be made.`,
      tables: [{ head: [`1 April to ${fire}`, '₹'], rows: (Object.keys(R) as (keyof typeof R)[]).map((k) => [R[k], num(v[k])]) }],
    },
    conventions: [
      `All goods are sold at cost plus ${mark}%. All purchases are on credit.`,
      `Credit sales include goods sent on approval at a selling price of ${inr(approval)}. On the date of the fire they were still with customers, who had not decided. Debtors include that sum.`,
      `The owner took goods costing ${inr(taken)} for own use, and goods costing ${inr(samples)} were given away as samples.`,
    ],
    checkpoints,
    answer: [
      {
        text: [
          '**Working notes**',
          `1. Sales: ${inr(credit)} on credit + ${inr(v.cash)} for cash − ${inr(approval)} on approval = ${inr(sold)}.`,
          `2. Gross profit: ${inr(sold)} × ${mark} ÷ ${100 + mark} = ${inr(gross)}.`,
          `3. Purchases: ${inr(bought)} − ${inr(taken)} − ${inr(samples)} = ${inr(net)}.`,
          `4. Cost of goods on approval: ${inr(approval)} × 100 ÷ ${100 + mark} = ${inr(cost(approval))}.`,
        ].join('\n'),
      },
      {
        text: '**(a)**',
        tables: [
          simple('Total Debtors Account', [['To Balance b/d', v.debtors], ['To Credit Sales (balancing figure)', credit]], [['By Cash or Bank', v.got], ['By Bad Debts', v.bad], ['By Balance c/d', v.debtors2]]),
          simple('Total Creditors Account', [['To Cash or Bank', v.paid], ['To Discount Received', v.discount], ['To Balance c/d', v.creditors2]], [['By Balance b/d', v.creditors], ['By Purchases (balancing figure)', bought]]),
        ],
      },
      { text: '**(b)**', tables: [simple(`Memorandum Trading Account, 1 April to ${fire}`, [['To Opening Stock', v.stock], ['To Purchases, less own use and samples (note 3)', net], ['To Gross Profit', gross]], [['By Sales', sold], ['By Stock owned (balancing figure)', owned]])] },
      {
        text: `**(c)** The godown held goods of ${inr(burnt)}, insured for ${inr(insured)}. Under the average clause: ${inr(loss)} × ${num(insured)} ÷ ${num(burnt)} = ${inr(claim)}.`,
        tables: [statement('Statement of claim for loss of stock', [['Stock owned on the date of the fire', owned], ['Less: Goods with customers on approval, at cost', -cost(approval)], ['**Stock in the godown**', burnt], ['Less: Goods saved', -saved], ['**Loss of stock**', loss], ['Less: Share of the loss not insured', -(loss - claim)], ['**Claim to be made**', claim]])],
      },
    ],
    guide: [
      step(1, `Total Debtors Account with credit sales of ${inr(credit)}`),
      step(1, `Total Creditors Account with purchases of ${inr(bought)}`),
      step(0.5, 'Goods for own use and samples taken out of purchases at cost'),
      step(1, `Goods on approval taken out: sales of ${inr(sold)}`),
      step(0.5, `Gross profit of ${inr(gross)}, with the mark-up turned into a share of sales`),
      step(1, `Stock owned of ${inr(owned)}, as the balancing figure`),
      step(1, `Goods with customers left out at cost: ${inr(burnt)} in the godown`),
      step(1, `Loss of ${inr(loss)}, and claim of ${inr(claim)} after average`),
    ],
    watch: [
      `${mark}% on cost is not ${mark}% of sales.`,
      'Goods on approval matter twice: they are not sold, and they are not in the godown.',
      'Bad debts and discount belong in the debtors and creditors accounts, not in the Memorandum Trading Account.',
    ],
  };
}

function verifyRecords(s: DeskSheet): boolean {
  const f = (k: keyof typeof R) => figure(s, R[k]);
  const read = (t: string | undefined) => [...(t ?? '').matchAll(/₹ ([\d,]+)/g)].map((m) => Number((m[1] ?? '').replace(/,/g, '')));
  const [saved, insured] = read(s.prompt.text) as [number, number];
  const k = 1 / (1 + Number(/plus (\d+)%/.exec(s.conventions[0] ?? '')?.[1]) / 100);
  const approval = read(s.conventions[1])[0] ?? NaN;
  const [taken, samples] = read(s.conventions[2]) as [number, number];
  const credit = f('got') + f('bad') + f('debtors2') - f('debtors');
  const bought = f('paid') + f('discount') + f('creditors2') - f('creditors');
  // Goods in the godown: everything that came in, less all that went out, whether sold or not.
  const burnt = f('stock') + bought - taken - samples - (credit + f('cash')) * k;
  return agrees(s, { credit, bought, owned: burnt + approval * k, burnt, claim: (burnt - saved) * Math.min(1, insured / burnt) });
}

export const recordsUnit = unitOf(3, 'Claim from incomplete records', 'Total Debtors and Creditors Accounts, a Memorandum Trading Account and a statement of claim', { build: buildRecords, verify: verifyRecords });

// ---------------------------------------------------------------- d4: two fires

/** Old rate, rise in selling prices, rise in cost: the new rate is a whole number. */
const MOVES = [[25, 20, 12], [40, 20, 10], [30, 12, 20], [20, 12, 5], [20, 20, 5], [20, 28, 20], [25, 5, 12], [30, 5, 20]] as const;
const F = { open: 'Stock on 1 April 2026, at last year’s cost', bought: 'Purchases since the last date', transit: 'Goods in those purchases still on the way on the day of the fire', sales: 'Sales since the last date', saved: 'Goods saved undamaged' } as const;

function buildFires(rng: Rng): DeskSheet | null {
  const [old, selling, dearer] = rng.pick(MOVES);
  const rate = Math.round(rateAfterPriceChange(old, selling, dearer));
  const opening = rng.step(80_000, 1_60_000, 5000);
  const open = (opening * (100 + dearer)) / 100;
  const [p, w] = rng.pick(COVER);
  const stock1 = w * rng.step(20_000, 50_000, 1000);
  const insured = (stock1 * p) / w;
  const saved1 = w * rng.step(4000, 16_000, 1000);
  const claim1 = cut(stock1 - saved1, stock1, insured);
  const rest = insured - claim1;
  const [p2, w2] = rng.pick(COVER);
  const stock2 = (rest * w2) / p2;
  const saved2 = w2 * rng.step(500, 3000, 100);
  const claim2 = ((stock2 - saved2) * rest) / stock2;
  const [sales1, sales2] = [rng.step(3_00_000, 6_00_000, 10_000), rng.step(1_50_000, 3_00_000, 10_000)];
  const cost = (x: number) => (x * (100 - rate)) / 100;
  const bought1 = stock1 + cost(sales1) - open;
  const received2 = stock2 + cost(sales2) - saved1;
  const transit = rng.step(8000, 30_000, 1000);
  if (!clean(open, insured, claim1, stock2, claim2, bought1, received2) || stock2 % 100 !== 0 || saved1 > 0.5 * stock1 || saved2 > 0.4 * stock2 || stock1 > 3_60_000 || stock2 < 30_000 || bought1 < 80_000 || received2 < 40_000) return null;
  const firm = pickTrader(rng);
  const [d1, d2] = rng.pick([['31 July 2026', '30 November 2026'], ['31 August 2026', '31 December 2026'], ['30 June 2026', '31 October 2026']] as const);

  const checkpoints: Checkpoint[] = [
    { id: 'rate', label: 'New rate of gross profit on sales', unit: 'percent', value: rate, tolerance: 0.05, look: 'Take goods that sold at ₹ 100 last year. Raise the price and the cost.' },
    { id: 'stock1', label: 'Stock on the date of the first fire', unit: 'rupees', value: stock1, tolerance: 1, look: 'Raise the opening stock to this year’s cost before you use it.', fromOwn: (own) => open + bought1 - (sales1 * (100 - (own.rate ?? 0))) / 100 },
    { id: 'claim1', label: 'First claim', unit: 'rupees', value: claim1, tolerance: 1, look: 'Loss × sum insured ÷ stock.', fromOwn: (own) => cut((own.stock1 ?? 0) - saved1, own.stock1 ?? 0, insured) },
    { id: 'stock2', label: 'Stock on the date of the second fire', unit: 'rupees', value: stock2, tolerance: 1, look: 'This period opens with the goods saved from the first fire.', fromOwn: (own) => saved1 + received2 - (sales2 * (100 - (own.rate ?? 0))) / 100 },
    { id: 'claim2', label: 'Second claim', unit: 'rupees', value: claim2, tolerance: 1, look: 'Only what is left of the policy after the first claim covers the second fire.', fromOwn: (own) => cut((own.stock2 ?? 0) - saved2, own.stock2 ?? 0, insured - (own.claim1 ?? 0)) },
  ];

  return {
    prompt: {
      text: `${firm} had two fires in one year, on ${d1} and on ${d2}. It had insured its stock for ${inr(insured)} on 1 April 2026 under a policy with an average clause. After the first claim was paid, no further premium was paid to restore the sum insured.\n\nWork out the claim for each fire. Show the Memorandum Trading Account of each period.`,
      tables: [{ head: ['Particulars', `Up to ${d1} ₹`, `Then up to ${d2} ₹`], rows: [[F.open, num(opening), '—'], [F.bought, num(bought1), num(received2 + transit)], [F.transit, '—', num(transit)], [F.sales, num(sales1), num(sales2)], [F.saved, num(saved1), num(saved2)]] }],
    },
    conventions: [
      `Last year gross profit was ${old}% of sales. From 1 April 2026 selling prices rose by ${selling}% and the cost of goods by ${dearer}%.`,
      'All stock is to be taken at this year’s cost, the opening stock and the goods saved among them. Goods saved stand at this year’s cost in the table.',
      'A claim paid lowers the sum insured by the same amount.',
    ],
    checkpoints,
    answer: [
      {
        text: [
          '**Working notes**',
          `1. New rate: goods sold at ₹ 100 for a cost of ₹ ${100 - old} now sell at ₹ ${100 + selling} for a cost of ₹ ${Number(toDecimals(((100 - old) * (100 + dearer)) / 100, 2))}. Gross profit is ₹ ${Number(toDecimals(100 + selling - ((100 - old) * (100 + dearer)) / 100, 2))}, or ${rate}% of sales.`,
          `2. Opening stock at this year’s cost: ${inr(opening)} × ${100 + dearer}% = ${inr(open)}.`,
          `3. Policy left for the second fire: ${inr(insured)} − ${inr(claim1)} = ${inr(rest)}.`,
        ].join('\n'),
      },
      { text: '**First fire**', tables: [simple(`Memorandum Trading Account, 1 April to ${d1}`, [['To Opening Stock', open], ['To Purchases', bought1], [`To Gross Profit (${rate}% of sales)`, sales1 - cost(sales1)]], [['By Sales', sales1], ['By Stock on the date of the fire', stock1]]), statement('First claim', [['Stock on the date of the fire', stock1], ['Less: Goods saved', -saved1], ['**Loss of stock**', stock1 - saved1], ['**Claim after average**', claim1]])] },
      { text: `Average: ${inr(stock1 - saved1)} × ${num(insured)} ÷ ${num(stock1)} = ${inr(claim1)}.` },
      { text: '**Second fire**', tables: [simple(`Memorandum Trading Account, up to ${d2}`, [['To Opening Stock (goods saved)', saved1], ['To Purchases, less goods on the way', received2], [`To Gross Profit (${rate}% of sales)`, sales2 - cost(sales2)]], [['By Sales', sales2], ['By Stock on the date of the fire', stock2]]), statement('Second claim', [['Stock on the date of the fire', stock2], ['Less: Goods saved', -saved2], ['**Loss of stock**', stock2 - saved2], ['**Claim after average**', claim2]])] },
      { text: `Average, on the policy that was left: ${inr(stock2 - saved2)} × ${num(rest)} ÷ ${num(stock2)} = ${inr(claim2)}.` },
    ],
    guide: [
      step(1, `New rate of gross profit of ${rate}%, with working`),
      step(0.5, `Opening stock raised to ${inr(open)}`),
      step(1, `First Memorandum Trading Account: stock of ${inr(stock1)}`),
      step(1, `First claim of ${inr(claim1)}, after average`),
      step(1, 'Second account opened with the goods saved, and goods on the way taken out'),
      step(1, `Stock on the date of the second fire of ${inr(stock2)}`),
      step(0.5, `Policy left of ${inr(rest)}`),
      step(1, `Second claim of ${inr(claim2)}, after average`),
    ],
    watch: [
      'Do not add the rise in selling prices to the old rate. Work the rate again from ₹ 100.',
      'The second period does not open with an empty godown: the goods saved are its opening stock.',
      'The policy falls by the claim that was paid, not by the loss.',
    ],
  };
}

function verifyFires(s: DeskSheet): boolean {
  const [old, selling, dearer] = [...(s.conventions[0] ?? '').matchAll(/(\d+)%/g)].map((m) => Number(m[1]) / 100) as [number, number, number];
  const insured = Number((/for ₹ ([\d,]+)/.exec(s.prompt.text)?.[1] ?? '').replace(/,/g, ''));
  const f = (k: keyof typeof F, col = 1) => figure(s, F[k], col);
  const share = ((1 - old) * (1 + dearer)) / (1 + selling);
  const stock1 = f('open') * (1 + dearer) + f('bought') - f('sales') * share;
  const claim1 = (stock1 - f('saved')) * Math.min(1, insured / stock1);
  const stock2 = f('saved') + f('bought', 2) - f('transit', 2) - f('sales', 2) * share;
  const claim2 = (stock2 - f('saved', 2)) * Math.min(1, (insured - claim1) / stock2);
  return agrees(s, { rate: 100 - 100 * share, stock1, claim1, stock2, claim2 });
}

export const firesUnit = unitOf(4, 'Two fires under one policy', 'Two Memorandum Trading Accounts and two claims', { build: buildFires, verify: verifyFires });
