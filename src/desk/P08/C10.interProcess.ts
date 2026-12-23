/** C10.d7: two processes that charge a profit, with the unrealised profit in process stock and in finished stock. */
import { interProcessStage, stockLayers, totalOf, transferProfit, type Layers, type ProfitBasis } from '@/engine/costing/process';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { account, agrees, clean, figure, inr, num, pickFirm, pickMonth, printed, step, unitOf, type Entry } from './kit';

const COLUMNS = ['Cost ₹', 'Profit ₹', 'Total ₹'] as const;
const layers = (label: string, l: Layers): Entry => [label, l.cost, l.profit === 0 ? null : l.profit, totalOf(l)];
const plain = (label: string, n: number): Entry => [label, n, null, n];
const profitLine = (n: number): Entry => ['To Costing Profit and Loss A/c (profit)', null, n, n];
const onWords = (pct: number, on: ProfitBasis) => `${pct}% on ${on === 'cost' ? 'cost' : 'the transfer price'}`;

function draw(rng: Rng) {
  const a = { material: rng.step(40_000, 90_000, 2000), wages: rng.step(20_000, 50_000, 2000), overheads: rng.step(10_000, 40_000, 2000) };
  const b = { material: rng.step(20_000, 50_000, 2000), wages: rng.step(20_000, 40_000, 2000), overheads: rng.step(10_000, 40_000, 2000) };
  // One process states its profit on cost, the other on the transfer price.
  const onCost = { pct: rng.pick([20, 25, 30]), on: 'cost' as const };
  const onPrice = { pct: 20, on: 'transfer price' as const };
  const [ta, tb] = rng.bool() ? [onCost, onPrice] : [onPrice, onCost];
  const one = interProcessStage({ primeCosts: a.material + a.wages, overheads: a.overheads, profitPct: ta.pct, on: ta.on });
  const closing = (totalOf(one.transfer) + b.material + b.wages) * rng.pick([0.05, 0.1, 0.2]);
  const two = interProcessStage({ received: one.transfer, primeCosts: b.material + b.wages, closing, overheads: b.overheads, profitPct: tb.pct, on: tb.on });
  const price = totalOf(two.transfer);
  const finished = price * rng.pick([0.1, 0.15, 0.2]);
  const held = stockLayers(two.transfer, finished);
  const sales = 1000 * Math.round(((price - finished) * (1.08 + 0.14 * rng.next())) / 1000);
  const whole = [closing, finished].every((x) => clean(x) && Math.round(x) % 50 === 0);
  if (!whole || !clean(one.transfer.profit, two.closing.profit, two.added, two.transfer.cost, held.profit)) return null;
  return { a, b, ta, tb, one, two, closing: Math.round(closing), price, finished: Math.round(finished), held, sales };
}

/** Few draws give whole profits at every stage, so one build looks at several. */
function pickDraw(rng: Rng) {
  for (let i = 0; i < 15; i += 1) {
    const c = draw(rng);
    if (c) return c;
  }
  return null;
}

function build(rng: Rng): DeskSheet | null {
  const c = pickDraw(rng);
  if (!c) return null;
  const [firm, month] = [pickFirm(rng), pickMonth(rng)];
  const { a, b, one, two, held } = c;
  const costA = one.transfer.cost;
  const priceA = totalOf(one.transfer);
  const primeB = totalOf(two.prime);
  const beforeProfit: Layers = { cost: two.transfer.cost, profit: two.transfer.profit - two.added };
  const sold: Layers = { cost: two.transfer.cost - held.cost, profit: two.transfer.profit - held.profit };
  const shown = c.sales - totalOf(sold);
  const realised = c.sales - sold.cost;
  const addedCosts = b.material + b.wages;
  /** Cost to the business of what Process B passes on, for a given profit in its closing stock. */
  const costOfB = (profitInStock: number) => costA + addedCosts - (c.closing - profitInStock) + b.overheads;

  return {
    prompt: {
      text: `The product of ${firm} passes through Process A and Process B to finished stock. Each process charges the next stage more than its cost. The figures for ${month} are given below.\n\nPrepare, with columns for cost, profit and total:\n(a) the Process A Account,\n(b) the Process B Account, and\n(c) the Finished Stock Account.\nState the profit really earned in the month.`,
      tables: [
        {
          head: ['Particulars', 'Process A', 'Process B', 'Finished stock'],
          rows: [
            ['Direct material', inr(a.material), inr(b.material), '—'],
            ['Direct wages', inr(a.wages), inr(b.wages), '—'],
            ['Production overheads', inr(a.overheads), inr(b.overheads), '—'],
            ['Closing stock', 'Nil', inr(c.closing), inr(c.finished)],
            ['Profit charged', onWords(c.ta.pct, c.ta.on), onWords(c.tb.pct, c.tb.on), '—'],
            ['Sales', '—', '—', inr(c.sales)],
          ],
        },
      ],
    },
    conventions: [
      'There was no opening stock.',
      'Closing stock of Process B is valued at prime cost to that process: goods received from Process A at the price charged, with the material and wages of Process B, before its overheads.',
      'Closing finished stock is valued at the price charged by Process B.',
      'Profit in a stock is in the same proportion as in the goods from which the stock is taken.',
    ],
    checkpoints: [
      {
        id: 'priceA', label: 'Output of Process A at the price charged to Process B', unit: 'rupees', value: priceA, tolerance: 1,
        look: c.ta.on === 'cost' ? `Add ${c.ta.pct}% of the total cost, overheads included.` : `The profit is on the price, so the cost is ${100 - c.ta.pct}% of it. Divide the total cost by ${100 - c.ta.pct}%.`,
      },
      {
        id: 'profitB', label: 'Unrealised profit in the closing stock of Process B', unit: 'rupees', value: two.closing.profit, tolerance: 1,
        look: 'Closing stock × profit of Process A ÷ (goods received + material + wages of Process B, at the total figure).',
        fromOwn: (own) => (c.closing * ((own.priceA ?? 0) - costA)) / ((own.priceA ?? 0) + addedCosts),
      },
      {
        id: 'priceB', label: 'Output of Process B at the price charged to finished stock', unit: 'rupees', value: c.price, tolerance: 1,
        look: `Deduct closing stock before you add the overheads. Then add profit of ${onWords(c.tb.pct, c.tb.on)}.`,
        fromOwn: (own) => {
          const total = (own.priceA ?? 0) + addedCosts - c.closing + b.overheads;
          return total + transferProfit(Math.max(total, 0), c.tb.pct, c.tb.on);
        },
      },
      {
        id: 'profitF', label: 'Unrealised profit in the closing finished stock', unit: 'rupees', value: held.profit, tolerance: 1,
        look: 'Closing finished stock × all the profit in the goods received ÷ their total price. The profit of Process A still in them counts too.',
        fromOwn: (own) => (c.finished * ((own.priceB ?? 0) - costOfB(own.profitB ?? 0))) / (own.priceB ?? 0),
      },
      {
        id: 'realised', label: 'Profit really earned in the month', unit: 'rupees', value: realised, tolerance: 2,
        look: 'Sales less what the goods sold cost the business. The cost column of the Finished Stock Account gives it.',
        fromOwn: (own) => c.sales - (costOfB(own.profitB ?? 0) - (c.finished - (own.profitF ?? 0))),
      },
    ],
    answer: [
      {
        text: [
          '**Working notes**',
          `1. Profit of Process A, ${onWords(c.ta.pct, c.ta.on)}: ${c.ta.on === 'cost' ? `${inr(costA)} × ${c.ta.pct}%` : `${inr(costA)} × ${c.ta.pct} ÷ ${100 - c.ta.pct}`} = ${inr(one.added)}. Price charged: ${inr(priceA)}.`,
          `2. Profit in the closing stock of Process B: ${inr(c.closing)} × ${inr(one.added)} ÷ ${inr(primeB)} = ${inr(two.closing.profit)}.`,
          `3. Profit of Process B, ${onWords(c.tb.pct, c.tb.on)}: ${c.tb.on === 'cost' ? `${inr(totalOf(beforeProfit))} × ${c.tb.pct}%` : `${inr(totalOf(beforeProfit))} × ${c.tb.pct} ÷ ${100 - c.tb.pct}`} = ${inr(two.added)}. Price charged: ${inr(c.price)}.`,
          `4. Profit in the closing finished stock: ${inr(c.finished)} × ${inr(two.transfer.profit)} ÷ ${inr(c.price)} = ${inr(held.profit)}.`,
        ].join('\n'),
      },
      {
        text: '**(a) Process A Account**',
        tables: [
          account('Process A Account', COLUMNS, [plain('To Direct material', a.material), plain('To Direct wages', a.wages), plain('To Production overheads', a.overheads), ['**Total cost**', costA, null, costA], profitLine(one.added)], [layers('By Process B A/c', one.transfer)]),
        ],
      },
      {
        text: '**(b) Process B Account**',
        tables: [
          account(
            'Process B Account',
            COLUMNS,
            [
              layers('To Process A A/c', one.transfer),
              plain('To Direct material', b.material),
              plain('To Direct wages', b.wages),
              layers('**Total before closing stock**', two.prime),
              layers('Less: Closing stock', two.closing),
              plain('To Production overheads', b.overheads),
              layers('**Total cost to Process B**', beforeProfit),
              profitLine(two.added),
            ],
            [layers('By Finished Stock A/c', two.transfer)],
          ),
        ],
      },
      {
        text: '**(c) Finished Stock Account**',
        tables: [
          account(
            'Finished Stock Account',
            COLUMNS,
            [layers('To Process B A/c', two.transfer), layers('Less: Closing stock', held), layers('**Goods sold**', sold), profitLine(shown)],
            [['By Sales', sold.cost, realised, c.sales]],
          ),
        ],
      },
      {
        text: `**Profit really earned**\nSales ${inr(c.sales)} − cost of the goods sold ${inr(sold.cost)} = **${inr(realised)}**.\nThe table below only checks this figure and earns no marks. It takes the profits shown in the three accounts, less the profit still in the two closing stocks.`,
        tables: [
          {
            caption: 'Check of the profit earned',
            head: ['Particulars', '₹'],
            rows: [
              ['Profit shown by Process A', num(one.added)],
              ['Profit shown by Process B', num(two.added)],
              ['Profit shown by the Finished Stock Account', num(shown)],
              ['Less: Provision on the stock of Process B', num(two.closing.profit)],
              ['Less: Provision on finished stock', num(held.profit)],
              ['**Profit really earned**', `**${num(realised)}**`],
            ],
          },
        ],
      },
    ],
    guide: [
      step(1, `Process A: profit taken on the right base and output charged at ${inr(priceA)}`),
      step(0.5, 'Process A Account laid out with cost, profit and total columns'),
      step(0.5, 'Process B debited with the goods received, their cost and profit kept apart'),
      step(0.5, 'Closing stock of Process B deducted before its overheads are added'),
      step(1, `Unrealised profit of ${inr(two.closing.profit)} found in that stock, with the working`),
      step(1, `Process B: profit taken on the right base and output charged at ${inr(c.price)}`),
      step(1, `Unrealised profit of ${inr(held.profit)} found in finished stock, with the working`),
      step(0.5, `Finished Stock Account: cost of the goods sold shown as ${inr(sold.cost)}`),
      step(1, `Profit really earned stated as ${inr(realised)}`),
    ],
    watch: [
      'Read whether each profit is on cost or on the transfer price. Here the two processes use different bases.',
      'Take closing stock of Process B off at prime cost, before you add its overheads.',
      'Finished stock holds the profit of **both** processes, not only that of Process B.',
      'The profit shown by the Finished Stock Account is not the whole profit earned. The profit column against sales gives it.',
    ],
  };
}

/** Follows the real cost through the business, and takes each profit as price less cost. */
function verify(s: DeskSheet): boolean {
  const charge = (cost: number, col: number) => {
    const [pct = NaN] = printed(s, 'Profit charged', col);
    const text = s.prompt.tables?.[0]?.rows.find((r) => r[0] === 'Profit charged')?.[col] ?? '';
    return text.endsWith('transfer price') ? cost / (1 - pct / 100) : cost * (1 + pct / 100);
  };
  const added = (col: number) => figure(s, 'Direct material', col) + figure(s, 'Direct wages', col);
  const costA = added(1) + figure(s, 'Production overheads', 1);
  const priceA = charge(costA, 1);
  const [stockB, stockF, sales] = [figure(s, 'Closing stock', 2), figure(s, 'Closing stock', 3), figure(s, 'Sales', 3)];
  const realShareB = (costA + added(2)) / (priceA + added(2));
  const priceB = charge(priceA + added(2) - stockB + figure(s, 'Production overheads', 2), 2);
  const costB = costA + added(2) - stockB * realShareB + figure(s, 'Production overheads', 2);
  const realStockF = (stockF * costB) / priceB;
  return agrees(s, { priceA, profitB: stockB * (1 - realShareB), priceB, profitF: stockF - realStockF, realised: sales - costB + realStockF });
}

export const interProcessUnit = unitOf(7, 'Inter-process profit and closing stocks', 'Two process accounts and a finished stock account in three columns, and the profit really earned', { build, verify });
