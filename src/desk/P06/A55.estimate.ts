/** A55.d1 and A55.d2: a claim with stock valued away from cost, and one with slow-moving goods in columns of their own. */
import type { Rng } from '@/generators/rng';
import type { Checkpoint, DeskSheet } from '../types';
import { COVER, cut, pickTrader, simple, statement } from './A55.kit';
import { account, agrees, clean, figure, inr, num, printed, step, unitsFor } from './kit';

const unitOf = unitsFor('A55');

// ---------------------------------------------------------------- d1: stock valued below and above cost

const L = {
  open: 'Stock on 1 April 2025, as valued',
  bought: 'Purchases',
  wages: 'Carriage and wages',
  sales: 'Sales',
  close: 'Stock on 31 March 2026, as valued',
} as const;
const N = { bought: 'Purchases in the ledger', transit: 'Goods in those purchases that were still on the way', wages: 'Carriage and wages', sales: 'Sales' } as const;

function buildValued(rng: Rng): DeskSheet | null {
  const rate = rng.pick([20, 25, 30]);
  const [down, up] = [rng.pick([10, 20]), rng.pick([10, 20])];
  const s2 = (a: number, b: number) => rng.step(a, b, 2000);
  const [open, close] = [s2(90_000, 1_80_000), s2(90_000, 2_00_000)];
  const sales = rng.step(8_00_000, 14_00_000, 20_000);
  const wages = s2(30_000, 80_000);
  const bought = (sales * (100 - rate)) / 100 - open - wages + close;
  const [openShown, closeShown] = [(open * (100 - down)) / 100, (close * (100 + up)) / 100];
  const gross = (sales * rate) / 100;

  const [p, w] = rng.pick(COVER);
  const stock = w * rng.step(20_000, 40_000, 1000);
  const insured = (stock * p) / w;
  const saved = w * rng.step(1000, 6000, 500);
  const now = { wages: s2(10_000, 30_000), sales: rng.step(3_00_000, 6_00_000, 10_000), transit: s2(10_000, 40_000) };
  const received = stock + (now.sales * (100 - rate)) / 100 - close - now.wages;
  const loss = stock - saved;
  const claim = cut(loss, stock, insured);
  if (!clean(openShown, closeShown, bought, insured, received, claim) || received < 1_00_000 || stock > 3_00_000 || loss < 0.55 * stock || insured === saved) return null;
  const firm = pickTrader(rng);
  const fire = rng.pick(['12 July 2026', '25 August 2026', '8 September 2026', '19 October 2026']);
  const profitNow = (now.sales * rate) / 100;

  const checkpoints: Checkpoint[] = [
    { id: 'close', label: 'Stock on 31 March 2026 at cost', unit: 'rupees', value: close, tolerance: 1, look: `The figure shown is ${100 + up}% of cost.` },
    { id: 'rate', label: 'Gross profit as a percentage of sales, 2025-26', unit: 'percent', value: rate, tolerance: 0.05, look: 'Both stocks have to be at cost in the Trading Account.', fromOwn: (own) => ((sales - (open + bought + wages - (own.close ?? 0))) / sales) * 100 },
    { id: 'stock', label: 'Stock on the date of the fire', unit: 'rupees', value: stock, tolerance: 1, look: 'Leave out goods on the way. Gross profit is a percentage of sales.', fromOwn: (own) => (own.close ?? 0) + received + now.wages - (now.sales * (100 - (own.rate ?? 0))) / 100 },
    { id: 'loss', label: 'Loss of stock', unit: 'rupees', value: loss, tolerance: 1, look: 'Stock on the date of the fire less goods saved.', fromOwn: (own) => (own.stock ?? 0) - saved },
    { id: 'claim', label: 'Claim to be made', unit: 'rupees', value: claim, tolerance: 1, look: 'Compare the sum insured with the stock on the date of the fire.', fromOwn: (own) => cut(own.loss ?? 0, own.stock ?? 0, insured) },
  ];

  return {
    prompt: {
      text: `A fire on ${fire} destroyed most of the stock of ${firm}. Prepare:\n(a) the Trading Account for the year ended 31 March 2026, to find the usual rate of gross profit,\n(b) a Memorandum Trading Account up to the date of the fire, and\n(c) a statement of the claim to be made.`,
      tables: [
        { caption: 'Year ended 31 March 2026', head: ['Particulars', '₹'], rows: [[L.open, num(openShown)], [L.bought, num(bought)], [L.wages, num(wages)], [L.sales, num(sales)], [L.close, num(closeShown)]] },
        { caption: `1 April 2026 to ${fire}`, head: ['Particulars up to the fire', '₹'], rows: [[N.bought, num(received + now.transit)], [N.transit, num(now.transit)], [`${N.wages} up to the fire`, num(now.wages)], [`${N.sales} up to the fire`, num(now.sales)], ['Goods saved from the fire', num(saved)], ['Sum insured, with an average clause', num(insured)]] },
      ],
    },
    conventions: [
      `Up to 31 March 2025 stock was valued at ${down}% below cost. The stock of 31 March 2026 was valued at ${up}% above cost.`,
      'The account and the claim are to be drawn up at cost. The rate of gross profit on sales has not changed.',
      'Carriage and wages are direct expenses of the goods.',
    ],
    checkpoints,
    answer: [
      {
        text: [
          '**Working notes**',
          `1. Stock on 1 April 2025 at cost: ${inr(openShown)} × 100 ÷ ${100 - down} = ${inr(open)}.`,
          `2. Stock on 31 March 2026 at cost: ${inr(closeShown)} × 100 ÷ ${100 + up} = ${inr(close)}.`,
          `3. Rate of gross profit: ${inr(gross)} ÷ ${inr(sales)} = ${rate}% of sales.`,
          `4. Purchases that had reached the godown: ${inr(received + now.transit)} − ${inr(now.transit)} = ${inr(received)}.`,
        ].join('\n'),
      },
      { text: '**(a)**', tables: [simple('Trading Account for the year ended 31 March 2026', [['To Opening Stock (at cost)', open], ['To Purchases', bought], ['To Carriage and Wages', wages], ['To Gross Profit c/d', gross]], [['By Sales', sales], ['By Closing Stock (at cost)', close]])] },
      { text: '**(b)**', tables: [simple(`Memorandum Trading Account, 1 April 2026 to ${fire}`, [['To Opening Stock (at cost)', close], ['To Purchases, less goods on the way', received], ['To Carriage and Wages', now.wages], [`To Gross Profit (${rate}% of sales)`, profitNow]], [['By Sales', now.sales], ['By Stock on the date of the fire (balancing figure)', stock]])] },
      {
        text: `**(c)** The stock was worth ${inr(stock)} and was insured for ${inr(insured)} only. So the average clause applies: ${inr(loss)} × ${num(insured)} ÷ ${num(stock)} = ${inr(claim)}.`,
        tables: [statement('Statement of claim for loss of stock', [['Stock on the date of the fire', stock], ['Less: Goods saved', -saved], ['**Loss of stock**', loss], ['Less: Share of the loss not insured', -(loss - claim)], ['**Claim to be made**', claim]])],
      },
    ],
    guide: [
      step(0.5, `Stock of 1 April 2025 brought to cost: ${inr(open)}`),
      step(0.5, `Stock of 31 March 2026 brought to cost: ${inr(close)}`),
      step(1, 'Trading Account for 2025-26 with both stocks at cost, in proper form'),
      step(0.5, `Gross profit of ${inr(gross)}, which is ${rate}% of sales`),
      step(1, `Goods on the way taken out: purchases of ${inr(received)}`),
      step(1, `Memorandum Trading Account with gross profit of ${inr(profitNow)}`),
      step(1, `Stock on the date of the fire of ${inr(stock)}, as the balancing figure`),
      step(0.5, `Loss of stock of ${inr(loss)}`),
      step(1, `Average clause applied: claim of ${inr(claim)}`),
    ],
    watch: [
      'The percentages are on cost. Divide the value shown; do not take the percentage off it.',
      'Use the closing stock at cost twice: for last year’s rate and to open the new account.',
      'Average compares the sum insured with the whole stock, not with the loss.',
    ],
  };
}

function verifyValued(s: DeskSheet): boolean {
  const [down, up] = [...(s.conventions[0] ?? '').matchAll(/(\d+)%/g)].map((m) => Number(m[1])) as [number, number];
  const [open, close] = [figure(s, L.open) / (1 - down / 100), figure(s, L.close) / (1 + up / 100)];
  const sold = open + figure(s, L.bought) + figure(s, L.wages) - close;
  const share = sold / figure(s, L.sales);
  const stock = close + figure(s, N.bought) - figure(s, N.transit) + figure(s, `${N.wages} up to the fire`) - figure(s, `${N.sales} up to the fire`) * share;
  const loss = stock - figure(s, 'Goods saved from the fire');
  return agrees(s, { close, rate: 100 * (1 - share), stock, loss, claim: loss * Math.min(1, figure(s, 'Sum insured, with an average clause') / stock) });
}

export const valuedUnit = unitOf(1, 'Claim when stock was not valued at cost', 'A Trading Account, a Memorandum Trading Account and a statement of claim', { build: buildValued, verify: verifyValued });

// ---------------------------------------------------------------- d2: slow-moving goods

const S = {
  open: 'Stock on 1 April 2025, at cost',
  bought: 'Purchases',
  sales: 'Sales',
  close: 'Stock on 31 March 2026, as shown in the books',
  bought2: 'Purchases up to the fire',
  sales2: 'Sales up to the fire',
  saved: 'Goods saved from the fire',
  insured: 'Sum insured, with an average clause',
} as const;

function buildSlow(rng: Rng): DeskSheet | null {
  const rate = rng.pick([20, 25, 30]);
  const s2 = (a: number, b: number) => rng.step(a, b, 2000);
  const slowCost = rng.step(16_000, 40_000, 4000);
  const down = (slowCost * rng.pick([50, 60, 75])) / 100;
  const got = (slowCost * 3 * rng.pick([50, 60, 70, 80])) / 400;
  const left = (slowCost * rng.pick([40, 50, 60])) / 400;
  const [open, closeAtCost] = [s2(80_000, 1_60_000), s2(1_10_000, 2_20_000)];
  const closeShown = closeAtCost - (slowCost - down);
  const sales = rng.step(7_00_000, 12_00_000, 20_000);
  const bought = (sales * (100 - rate)) / 100 - open + closeAtCost;
  const gross = (sales * rate) / 100;
  const normalOpen = closeShown - down;

  const [p, w] = rng.pick(COVER);
  const total = w * rng.step(20_000, 40_000, 1000);
  const normal = total - left;
  const insured = (total * p) / w;
  const saved = w * rng.step(1000, 6000, 500);
  const normalSales = rng.step(3_00_000, 6_00_000, 10_000);
  const bought2 = normal + (normalSales * (100 - rate)) / 100 - normalOpen;
  const loss = total - saved;
  const claim = cut(loss, total, insured);
  const profit = got + left - down;
  if (!clean(down, got, left, normalOpen, bought, bought2, normal, insured, claim) || bought2 < 1_00_000 || total > 3_00_000 || loss < 0.55 * total || profit === 0) return null;
  const firm = pickTrader(rng);
  const fire = rng.pick(['12 July 2026', '25 August 2026', '8 September 2026', '19 October 2026']);
  const profitNow = (normalSales * rate) / 100;

  const checkpoints: Checkpoint[] = [
    { id: 'rate', label: 'Usual gross profit as a percentage of sales', unit: 'percent', value: rate, tolerance: 0.05, look: 'Put the write-down back into closing stock first.' },
    { id: 'normal', label: 'Normal stock on the date of the fire', unit: 'rupees', value: normal, tolerance: 1, look: 'Take the slow goods out of the opening stock, at the value they had in it, and their sale out of sales.', fromOwn: (own) => normalOpen + bought2 - (normalSales * (100 - (own.rate ?? 0))) / 100 },
    { id: 'total', label: 'Total stock on the date of the fire', unit: 'rupees', value: total, tolerance: 1, look: 'Add the slow goods still in hand, at what they would have fetched.', fromOwn: (own) => (own.normal ?? 0) + left },
    { id: 'loss', label: 'Loss of stock', unit: 'rupees', value: loss, tolerance: 1, look: 'Total stock less goods saved.', fromOwn: (own) => (own.total ?? 0) - saved },
    { id: 'claim', label: 'Claim to be made', unit: 'rupees', value: claim, tolerance: 1, look: 'Loss × sum insured ÷ total stock, if the sum insured is less.', fromOwn: (own) => cut(own.loss ?? 0, own.total ?? 0, insured) },
  ];
  const columns = ['Normal ₹', 'Slow ₹', 'Total ₹'];

  return {
    prompt: {
      text: `The godown of ${firm} caught fire on ${fire}. The stock of 31 March 2026 included slow-moving goods. They had been bought during 2025-26 for ${inr(slowCost)}, and were written down to ${inr(down)} at the end of that year. Three-fourths of them were sold in May 2026 for ${inr(got)}. The rest would have fetched ${inr(left)} on the date of the fire.\n\nPrepare:\n(a) the Trading Account for the year ended 31 March 2026, to find the usual rate of gross profit,\n(b) a Memorandum Trading Account up to the date of the fire, with columns for normal and slow-moving goods, and\n(c) a statement of the claim to be made.`,
      tables: [{ head: ['Particulars', '₹'], rows: [[S.open, num(open)], [S.bought, num(bought)], [S.sales, num(sales)], [S.close, num(closeShown)], [S.bought2, num(bought2)], [S.sales2, num(normalSales + got)], [S.saved, num(saved)], [S.insured, num(insured)]] }],
    },
    conventions: [
      'None of the slow-moving goods were sold before 1 April 2026. All other goods are valued at cost and earn the usual rate of gross profit.',
      'Slow-moving goods in hand on the date of the fire are valued at what they would have fetched.',
      'The profit or loss on slow-moving goods is shown in their own column.',
    ],
    checkpoints,
    answer: [
      {
        text: [
          '**Working notes**',
          `1. Closing stock of 2025-26 at cost: ${inr(closeShown)} + write-down of ${inr(slowCost - down)} = ${inr(closeAtCost)}.`,
          `2. Usual rate: ${inr(gross)} ÷ ${inr(sales)} = ${rate}% of sales.`,
          `3. Normal opening stock: ${inr(closeShown)} − ${inr(down)} = ${inr(normalOpen)}.`,
          `4. Normal sales: ${inr(normalSales + got)} − ${inr(got)} = ${inr(normalSales)}. Gross profit at ${rate}%: ${inr(profitNow)}.`,
        ].join('\n'),
      },
      { text: '**(a)**', tables: [simple('Trading Account for the year ended 31 March 2026', [['To Opening Stock', open], ['To Purchases', bought], ['To Gross Profit c/d', gross]], [['By Sales', sales], ['By Closing Stock (at cost)', closeAtCost]])] },
      {
        text: '**(b)**',
        tables: [
          account(
            `Memorandum Trading Account, 1 April 2026 to ${fire}`,
            columns,
            [['To Opening Stock', normalOpen, down, closeShown], ['To Purchases', bought2, null, bought2], ['To Gross Profit', profitNow, profit > 0 ? profit : null, profitNow + Math.max(profit, 0)]],
            [['By Sales', normalSales, got, normalSales + got], ...(profit < 0 ? [['By Loss', null, -profit, -profit] as const] : []), ['By Stock on the date of the fire', normal, left, total]],
          ),
        ],
      },
      {
        text: `**(c)** Total stock of ${inr(total)} was insured for ${inr(insured)}. Under the average clause: ${inr(loss)} × ${num(insured)} ÷ ${num(total)} = ${inr(claim)}.`,
        tables: [statement('Statement of claim for loss of stock', [['Normal goods', normal], ['Slow-moving goods', left], ['**Stock on the date of the fire**', total], ['Less: Goods saved', -saved], ['**Loss of stock**', loss], ['Less: Share of the loss not insured', -(loss - claim)], ['**Claim to be made**', claim]])],
      },
    ],
    guide: [
      step(1, `Write-down put back: closing stock at cost of ${inr(closeAtCost)}`),
      step(1, `Trading Account with gross profit of ${inr(gross)}, or ${rate}% of sales`),
      step(1, `Slow-moving goods taken out of opening stock at ${inr(down)}`),
      step(0.5, `Sale of slow-moving goods taken out: normal sales of ${inr(normalSales)}`),
      step(1, `Normal stock on the date of the fire of ${inr(normal)}`),
      step(0.5, `Slow column closed with stock of ${inr(left)} and its own ${profit > 0 ? 'profit' : 'loss'}`),
      step(0.5, `Total stock of ${inr(total)}`),
      step(0.5, `Loss of ${inr(loss)} after goods saved`),
      step(1, `Average clause applied: claim of ${inr(claim)}`),
    ],
    watch: [
      'The write-down is put back for last year’s rate, but the goods leave this year’s opening stock at their reduced value.',
      'Do not apply the usual rate to the sale of slow-moving goods.',
      'The goods still in hand were burnt too. Add them before you apply average.',
    ],
  };
}

function verifySlow(s: DeskSheet): boolean {
  const [cost, down, got, left] = [...s.prompt.text.matchAll(/₹ ([\d,]+)/g)].map((m) => Number((m[1] ?? '').replace(/,/g, ''))) as [number, number, number, number];
  const f = (k: keyof typeof S) => printed(s, S[k])[0] ?? NaN;
  const share = (f('open') + f('bought') - f('close') - cost + down) / f('sales');
  const normal = f('close') - down + f('bought2') - (f('sales2') - got) * share;
  const total = normal + left;
  const loss = total - f('saved');
  return agrees(s, { rate: 100 - 100 * share, normal, total, loss, claim: loss * Math.min(1, f('insured') / total) });
}

export const slowUnit = unitOf(2, 'Claim with slow-moving goods in stock', 'A Trading Account, a Memorandum Trading Account in columns and a statement of claim', { build: buildSlow, verify: verifySlow });
