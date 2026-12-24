/** C42.d1 to C42.d3: three products by value, two products by margin, and the market behind the volume. */
import { revisedUnits, salesVariances, type ProductSales } from '@/engine/costing/overheadSales';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { AMOUNT_ONLY, add, apart, eitherWay, follow, grab, pickFirm, rupeeCheck, statement, tag, towards, unitCheck, way } from './C40.kit';
import { agrees, clean, figure, inr, num, pickMonth, step, unitsFor } from './kit';

const unitOf = unitsFor('C42');
const BY_VALUE = 'Work by **value**: units are valued at budgeted selling prices.';
const BY_MARGIN = 'Work by **margin**: units are valued at the budgeted profit a unit, at standard total cost.';
const IN_UNITS = 'The mix is measured in units: the total sold is split in the budgeted ratio of units.';
const FAVOUR = 'More sales or profit than budgeted is favourable.';
const GOODS = [
  ['Soap', 'Shampoo', 'Hair oil'],
  ['Kettles', 'Toasters', 'Mixers'],
  ['Pens', 'Diaries', 'Files'],
  ['Shirts', 'Kurtas', 'Shawls'],
  ['Mugs', 'Plates', 'Bowls'],
] as const;

/** Products in a budgeted ratio of units, with a total sold that splits into it without a fraction. */
function products(rng: Rng, shares: readonly number[]): ProductSales[] {
  const scale = rng.step(100, 300, 20);
  const each = scale + eitherWay(rng, [10, 20, 30, 40]);
  const shift = shares.map(() => eitherWay(rng, [20, 30, 40, 50, 60, 70, 80]));
  shift[shift.length - 1] = -add(shift.slice(0, -1));
  return shares.map((s, i): ProductSales => {
    const price = rng.step(60, 300, 10);
    return { budgeted: scale * s, price, sold: each * s + shift[i]!, actualPrice: price + rng.pick([-6, -5, -4, -3, 2, 3, 4, 5]), cost: Math.round((price * rng.pick([0.5, 0.6, 0.7, 0.8])) / 5) * 5 };
  });
}
const believable = (ls: readonly ProductSales[]) => ls.every((l) => l.sold >= 0.5 * l.budgeted && l.sold <= 1.8 * l.budgeted && l.sold !== l.budgeted && l.price > l.cost + 5);

// ---------------------------------------------------------------- d1

function buildValue(rng: Rng): DeskSheet | null {
  const names = rng.pick(GOODS);
  const ls = products(rng, rng.pick([[2, 2, 1], [3, 2, 1], [5, 3, 2], [1, 2, 1], [2, 1, 1]]));
  if (!believable(ls)) return null;
  const rq = revisedUnits(ls);
  const v = salesVariances(ls);
  const { price, value } = v;
  const actual = add(ls.map((l) => l.sold * l.actualPrice));
  if (!apart(price, value.mix, value.quantity, value.volume, value.total)) return null;
  const [sold, bud] = [add(ls.map((l) => l.sold)), add(ls.map((l) => l.budgeted))];
  /** The learner’s own standard sales give the direction of the volume variance, which a slip may turn round. */
  const volumeSide = (own: Readonly<Record<string, number>>) => Math.sign((own.standard ?? 0) - value.budget);

  return {
    prompt: {
      text: `The sales budget and the sales of ${pickFirm(rng)} for ${pickMonth(rng)} are given below.\n\n(a) Find the budgeted sales, the actual sales and the standard sales (units sold at budgeted prices).\n(b) Find the sales price, volume, mix and quantity variances, product by product.\n(c) Show in one line how the variances lead from budgeted to actual sales.`,
      tables: [{ head: ['Product', 'Units budgeted', 'Budgeted price', 'Units sold', 'Actual price'], rows: ls.map((l, i) => [names[i]!, num(l.budgeted), inr(l.price), num(l.sold), inr(l.actualPrice)]) }],
    },
    conventions: [BY_VALUE, IN_UNITS, FAVOUR, AMOUNT_ONLY],
    checkpoints: [
      rupeeCheck('standard', 'Standard sales', value.standard, 'Units sold × budgeted price, for each product.'),
      rupeeCheck('price', towards('Price variance', price), Math.abs(price), 'Actual sales against standard sales.', (own) => Math.abs(actual - (own.standard ?? 0))),
      rupeeCheck('volume', towards('Volume variance', value.volume), Math.abs(value.volume), 'Standard sales against budgeted sales.', (own) => Math.abs((own.standard ?? 0) - value.budget)),
      rupeeCheck('mix', towards('Mix variance', value.mix), Math.abs(value.mix), `Split the ${num(sold)} units sold in the budgeted mix. Compare with the units sold, at budgeted prices.`),
      rupeeCheck('quantity', towards('Quantity variance', value.quantity), Math.abs(value.quantity), 'The revised units against the budgeted units, at budgeted prices.', (own) => Math.abs(volumeSide(own) * (own.volume ?? 0) - value.mix)),
      rupeeCheck('total', towards('Total sales variance', value.total), Math.abs(value.total), 'Price and volume together, each with its direction.', (own) => follow({ price: actual - (own.standard ?? 0), volume: volumeSide(own) })(own)),
    ],
    answer: [
      {
        text: `**(a) Sales**\nThe total of ${num(sold)} units in the budgeted mix (total ${num(bud)}) gives the revised units.`,
        tables: [
          statement('Sales in rupees, and revised units', ['Budgeted sales', 'Revised units', 'Standard sales', 'Actual sales'], [
            ...ls.map((l, i): [string, ...(number | string | null)[]] => [names[i]!, l.budgeted * l.price, rq[i]!, l.sold * l.price, l.sold * l.actualPrice]),
            ['**Total**', value.budget, sold, value.standard, actual],
          ]),
        ],
      },
      {
        text: '**(b) Variances**',
        tables: [
          statement('Sales variances by value (₹)', ['Price', 'Volume', 'Mix', 'Quantity'], [
            ...ls.map((l, i): [string, ...(number | string | null)[]] => [names[i]!, tag(l.sold * (l.actualPrice - l.price)), tag((l.sold - l.budgeted) * l.price), nilOr((l.sold - rq[i]!) * l.price), nilOr((rq[i]! - l.budgeted) * l.price)]),
            ['**Total**', tag(price), tag(value.volume), tag(value.mix), tag(value.quantity)],
          ]),
          {
            head: ['Variance', 'Units and rates'],
            rows: [
              ['Price', 'Units sold × (actual price − budgeted price)'],
              ['Volume', '(Units sold − budgeted units) × budgeted price'],
              ['Mix', '(Units sold − revised units) × budgeted price'],
              ['Quantity', '(Revised units − budgeted units) × budgeted price'],
            ],
          },
        ],
      },
      { text: `**(c) From budget to actual**\nBudgeted sales ${inr(value.budget)}; quantity ${way(value.quantity)}; mix ${way(value.mix)}; price ${way(price)}; actual sales ${inr(actual)}. The total variance is ${way(value.total)}.` },
    ],
    guide: [
      step(0.5, `Budgeted sales ${inr(value.budget)} and actual sales ${inr(actual)}`),
      step(1, `Standard sales: ${inr(value.standard)}`),
      step(1, `Price variance of ${way(price)}`),
      step(1, `Volume variance of ${way(value.volume)}`),
      step(1, `Revised units: ${rq.map(num).join(', ')}`),
      step(1, `Mix variance of ${way(value.mix)}`),
      step(1, `Quantity variance of ${way(value.quantity)}`),
      step(0.5, `Total of ${way(value.total)}, from budgeted to actual sales`),
    ],
    watch: [
      'Split the units **sold** in the **budgeted** mix, and not the other way round.',
      'Use the actual price in the price variance only.',
      'Set out one row for each product. The mix variances in units must add up to nil.',
    ],
  };
}
const nilOr = (x: number): string => (x === 0 ? 'Nil' : tag(x));

/** Product rows as numbers. */
const rowsOf = (s: DeskSheet) => (s.prompt.tables?.[0]?.rows ?? []).map((r) => r.slice(1).map((c) => Number(c.replace(/[₹,%\s]/g, ''))));

function verifyValue(s: DeskSheet): boolean {
  const rows = rowsOf(s) as [number, number, number, number][];
  const [b, q] = [add(rows.map((r) => r[0])), add(rows.map((r) => r[2]))];
  const [bud, std, act] = [add(rows.map((r) => r[0] * r[1])), add(rows.map((r) => r[2] * r[1])), add(rows.map((r) => r[2] * r[3]))];
  // Quantity at the average budgeted price, and mix as what is left of the volume.
  const quantity = (q - b) * (bud / b);
  return agrees(s, { standard: std, price: Math.abs(act - std), volume: Math.abs(std - bud), quantity: Math.abs(quantity), mix: Math.abs(std - bud - quantity), total: Math.abs(act - bud) });
}

// ---------------------------------------------------------------- d2

function buildMargin(rng: Rng): DeskSheet | null {
  const names = rng.pick(GOODS);
  const ls = products(rng, rng.pick([[3, 2], [2, 3], [3, 1], [1, 3], [1, 1], [4, 1]])) as [ProductSales, ProductSales];
  if (!believable(ls)) return null;
  const rq = revisedUnits(ls);
  const v = salesVariances(ls);
  const { price, margin, value } = v;
  const actual = margin.budget + margin.total;
  if (!apart(price, margin.mix, margin.quantity, margin.volume, margin.total, value.mix) || actual <= 0 || price > 0 === margin.volume > 0) return null;
  const m = ls.map((l) => l.price - l.cost) as [number, number];

  return {
    prompt: {
      text: `${pickFirm(rng)} sells two products. The figures below are for ${pickMonth(rng)}. The standard total cost is the same in the budget and for the actual sales.\n\n(a) Find the budgeted profit and the profit on actual sales at standard cost.\n(b) Find the sales margin price, mix, quantity and volume variances. Show that they lead from one profit to the other.\n(c) By value, the mix variance is ${way(value.mix)}. In two sentences, explain why the owner should look at the variance by margin.`,
      tables: [{ head: ['Product', 'Units budgeted', 'Budgeted price', 'Standard total cost', 'Units sold', 'Actual price'], rows: ls.map((l, i) => [names[i]!, num(l.budgeted), inr(l.price), inr(l.cost), num(l.sold), inr(l.actualPrice)]) }],
    },
    conventions: [BY_MARGIN, IN_UNITS, FAVOUR, AMOUNT_ONLY],
    checkpoints: [
      rupeeCheck('budget', 'Budgeted profit', margin.budget, 'Budgeted units × (budgeted price − standard cost).'),
      rupeeCheck('price', towards('Margin price variance', price), Math.abs(price), 'Units sold × (actual price − budgeted price).'),
      rupeeCheck('mix', towards('Margin mix variance', margin.mix), Math.abs(margin.mix), 'Units sold against the same total in the budgeted mix, at budgeted margins.'),
      rupeeCheck('quantity', towards('Margin quantity variance', margin.quantity), Math.abs(margin.quantity), 'The total sold in the budgeted mix against the budget, at budgeted margins.'),
      rupeeCheck('volume', towards('Margin volume variance', margin.volume), Math.abs(margin.volume), 'Mix and quantity together, each with its direction.', follow({ mix: margin.mix, quantity: margin.quantity })),
      rupeeCheck('profit', 'Profit on actual sales at standard cost', actual, 'Budgeted profit, moved by the price and the volume variance.', (own) => (own.budget ?? 0) + Math.sign(price) * (own.price ?? 0) + Math.sign(Math.sign(margin.mix) * (own.mix ?? 0) + Math.sign(margin.quantity) * (own.quantity ?? 0)) * (own.volume ?? 0)),
    ],
    answer: [
      {
        text: `**(a) Profits**\nBudgeted margins: ${names[0]} ${inr(m[0])}, ${names[1]} ${inr(m[1])}.`,
        tables: [
          statement('Profit at standard cost (₹)', ['Budget', 'Actual sales'], [
            ...ls.map((l, i): [string, ...(number | string | null)[]] => [names[i]!, l.budgeted * m[i]!, l.sold * (l.actualPrice - l.cost)]),
            ['**Total**', margin.budget, actual],
          ]),
        ],
      },
      {
        text: `**(b) Variances**\nRevised units: ${num(ls[0].sold + ls[1].sold)} sold in the budgeted mix = ${num(rq[0]!)} and ${num(rq[1]!)}.`,
        tables: [
          statement('Sales margin variances (₹)', [names[0], names[1], 'Total'], [
            ['Mix: (sold − revised) × margin', ...ls.map((l, i) => nilOr((l.sold - rq[i]!) * m[i]!)), tag(margin.mix)],
            ['Quantity: (revised − budgeted) × margin', ...ls.map((l, i) => nilOr((rq[i]! - l.budgeted) * m[i]!)), tag(margin.quantity)],
            ['**Volume**', ...ls.map((l, i) => tag((l.sold - l.budgeted) * m[i]!)), tag(margin.volume)],
            ['Price: sold × change in price', ...ls.map((l) => tag(l.sold * (l.actualPrice - l.price))), tag(price)],
            ['**Total margin variance**', ...ls.map((l, i) => nilOr((l.sold - l.budgeted) * m[i]! + l.sold * (l.actualPrice - l.price))), tag(margin.total)],
          ]),
        ],
      },
      { text: `Check: ${inr(margin.budget)} with ${way(price)} for price and ${way(margin.volume)} for volume gives ${inr(actual)}.` },
      { text: `**(c) Value or margin?**\nBy value, a unit counts at its selling price, whether it earns much or little. By margin, the change in mix is worth ${way(margin.mix)}, and this is what the owner gains or loses.` },
    ],
    guide: [
      step(1, `Budgeted profit of ${inr(margin.budget)}`),
      step(1, `Margin price variance of ${way(price)}`),
      step(0.5, `Revised units: ${num(rq[0]!)} and ${num(rq[1]!)}`),
      step(1, `Margin mix variance of ${way(margin.mix)}`),
      step(1, `Margin quantity variance of ${way(margin.quantity)}`),
      step(0.5, `Margin volume variance of ${way(margin.volume)}`),
      step(1, `Profit at standard cost of ${inr(actual)}, reached by both ways`),
      step(1, 'Part (c): turnover is not profit, and only the margin shows what a change in mix is worth'),
    ],
    watch: [
      'Use standard cost for the actual sales too. Changes in cost are not a matter of sales variances.',
      'Take the budgeted margin for volume, mix and quantity. The actual price belongs to the price variance.',
      'Show the bridge from one profit to the other. It proves your directions.',
    ],
  };
}

function verifyMargin(s: DeskSheet): boolean {
  const rows = rowsOf(s) as [number, number, number, number, number][];
  const [b, q] = [add(rows.map((r) => r[0])), add(rows.map((r) => r[3]))];
  const bud = add(rows.map((r) => r[0] * (r[1] - r[2])));
  const std = add(rows.map((r) => r[3] * (r[1] - r[2])));
  const act = add(rows.map((r) => r[3] * (r[4] - r[2])));
  const quantity = (bud * q) / b - bud;
  const printed = /mix variance is ₹ ([\d,]+) (adverse|favourable)/.exec(s.prompt.text);
  const valueMix = add(rows.map((r) => (r[3] - (q * r[0]) / b) * r[1]));
  const told = printed !== null && Number(printed[1]!.replace(/,/g, '')) === Math.abs(Math.round(valueMix)) && (printed[2] === 'favourable') === valueMix > 0;
  return told && agrees(s, { budget: bud, price: Math.abs(act - std), quantity: Math.abs(quantity), mix: Math.abs(std - bud - quantity), volume: Math.abs(std - bud), profit: act });
}

// ---------------------------------------------------------------- d3

function buildMarket(rng: Rng): DeskSheet | null {
  const thing = rng.pick(['water heaters', 'ceiling fans', 'pressure cookers', 'table lamps', 'school bags'] as const);
  const share = rng.pick([8, 10, 12, 15, 20]);
  const size = rng.step(10_000, 30_000, 1000);
  const actualSize = size + eitherWay(rng, [1000, 1500, 2000, 2500, 3000, 4000]);
  const [budgeted, steady] = [(size * share) / 100, (actualSize * share) / 100];
  const sold = steady + eitherWay(rng, [40, 60, 80, 100, 120, 150, 180]);
  const price = rng.step(200, 700, 20);
  const cost = Math.round((price * rng.pick([0.6, 0.7, 0.75])) / 10) * 10;
  const fixed = rng.step(10, 40, 5);
  const variable = cost - fixed;
  const actualPrice = price + eitherWay(rng, [4, 5, 6, 8, 10]);
  const c = price - variable;
  const [bySize, byShare, byPrice] = [(steady - budgeted) * c, (sold - steady) * c, sold * (actualPrice - price)];
  const volume = bySize + byShare;
  const planned = budgeted * c;
  if (!clean(budgeted, steady) || !apart(bySize, byShare, volume, byPrice) || volume === 0 || sold > 0.5 * actualSize) return null;

  return {
    prompt: {
      text: `${pickFirm(rng)} makes ${thing} and uses marginal costing. For ${pickMonth(rng)} it expected a market of ${num(size)} units and planned to hold ${share}% of it. The trade association now puts the market at ${num(actualSize)} units.\n\n(a) Find the budgeted contribution, and the sales price and volume variances by contribution.\n(b) Split the volume variance into the effects of market size and of market share.\n(c) Comment in two or three sentences on the work of the sales team.`,
      tables: [
        {
          head: ['Particulars', 'Budget', 'Actual'],
          rows: [
            ['Units sold', num(budgeted), num(sold)],
            ['Selling price', inr(price), inr(actualPrice)],
            ['Standard variable cost a unit', inr(variable), inr(variable)],
            ['Fixed cost a unit', inr(fixed), 'A fixed sum'],
          ],
        },
      ],
    },
    conventions: ['Under marginal costing the sales margin is the contribution. Fixed costs are a sum for the month; the rate a unit is only the budgeted sum ÷ budgeted units.', 'Market size: change in the market × budgeted share × budgeted contribution. Market share: units sold against the budgeted share of the actual market.', AMOUNT_ONLY],
    checkpoints: [
      rupeeCheck('planned', 'Budgeted contribution', planned, 'Budgeted units × (budgeted price − variable cost). Leave fixed cost out.'),
      rupeeCheck('price', towards('Sales price variance', byPrice), Math.abs(byPrice), 'Units sold × the change in price.'),
      rupeeCheck('volume', towards('Volume variance by contribution', volume), Math.abs(volume), 'Units above or below the budget × budgeted contribution a unit.', (own) => Math.abs(((own.planned ?? 0) / budgeted) * (sold - budgeted))),
      unitCheck('steady', 'Units at the budgeted share of the actual market', steady, `${share}% of the actual market.`),
      rupeeCheck('size', towards('Market size variance', bySize), Math.abs(bySize), 'Those units against the budget, at the budgeted contribution.', (own) => Math.abs((own.steady ?? 0) - budgeted) * c),
      rupeeCheck('share', towards('Market share variance', byShare), Math.abs(byShare), 'Units sold against those units, at the budgeted contribution.', (own) => Math.abs(sold - (own.steady ?? 0)) * c),
    ],
    answer: [
      {
        text: `**(a) Price and volume**\nBudgeted contribution a unit: ${inr(price)} − ${inr(variable)} = ${inr(c)}. For ${num(budgeted)} units: ${inr(planned)}.\nPrice variance: ${num(sold)} × ${inr(Math.abs(actualPrice - price))} = ${way(byPrice)}.\nVolume variance: ${num(Math.abs(sold - budgeted))} units ${sold > budgeted ? 'more' : 'fewer'} × ${inr(c)} = ${way(volume)}.`,
      },
      {
        text: `**(b) Behind the volume**\nAt ${share}% of ${num(actualSize)} units the firm would have sold ${num(steady)}.`,
        tables: [
          statement('Volume variance by contribution', ['Working', '₹'], [
            ['Market size', `(${num(steady)} − ${num(budgeted)}) × ${inr(c)}`, tag(bySize)],
            ['Market share', `(${num(sold)} − ${num(steady)}) × ${inr(c)}`, tag(byShare)],
            ['**Volume**', `(${num(sold)} − ${num(budgeted)}) × ${inr(c)}`, tag(volume)],
          ]),
        ],
      },
      {
        text: `**(c) The sales team**\nThe market ${actualSize > size ? 'grew, which would have brought more sales without any effort' : 'shrank, and no sales team can prevent that'}. The team ${byShare > 0 ? 'took more than its planned part of it' : 'lost ground to rivals'}: ${way(byShare)}. ${comment(byPrice > 0, byShare > 0)}`,
      },
    ],
    guide: [
      step(1, `Budgeted contribution of ${inr(planned)}, with fixed cost left out`),
      step(1, `Price variance of ${way(byPrice)}`),
      step(1, `Volume variance of ${way(volume)}`),
      step(1, `Units at a steady share: ${num(steady)}`),
      step(1, `Market size variance of ${way(bySize)}`),
      step(1, `Market share variance of ${way(byShare)}`),
      step(1, 'Comment that keeps the market apart from the work of the team, and looks at price and share together'),
    ],
    watch: [
      'Under marginal costing never take a share of fixed cost off the margin.',
      'Work out the units at the budgeted share of the **actual** market first. Everything in (b) starts from there.',
      'In the comment, use your figures. A favourable volume alone is no proof of good selling.',
    ],
  };
}
const comment = (dearer: boolean, gained: boolean): string =>
  dearer
    ? gained
      ? 'It did so at a higher price than planned, which speaks for the team or for the product.'
      : 'A price above the budget may have driven buyers away, so price and share should be judged together.'
    : gained
      ? 'A price below the budget helped, so the gain in share should be set against the adverse price variance.'
      : 'This happened although the price was below the budget, so the reasons need a closer look.';

function verifyMarket(s: DeskSheet): boolean {
  const [b, q] = [figure(s, 'Units sold'), figure(s, 'Units sold', 2)];
  const [p, a, v] = [figure(s, 'Selling price'), figure(s, 'Selling price', 2), figure(s, 'Standard variable cost a unit')];
  const [m0, m1] = [grab(s, /market of ([\d,]+) units/), grab(s, /market at ([\d,]+) units/)];
  // Contribution scales with the market at a steady share.
  const plan = b * p - b * v;
  const atSteady = (plan * m1) / m0;
  return agrees(s, {
    planned: plan, price: Math.abs(q * a - q * p), volume: Math.abs(q * (p - v) - plan), steady: (b * m1) / m0, size: Math.abs(atSteady - plan), share: Math.abs(q * (p - v) - atSteady),
  });
}

export const valueUnit = unitOf(1, 'Three products by value', 'Price, volume, mix and quantity variances, from budgeted to actual sales', { build: buildValue, verify: verifyValue });
export const marginUnit = unitOf(2, 'Two products by margin', 'Margin variances that lead from budgeted profit to the profit on actual sales', { build: buildMargin, verify: verifyMargin });
export const marketUnit = unitOf(3, 'The market or the sales team?', 'Variances by contribution, with the volume split into market size and market share', { build: buildMarket, verify: verifyMarket });
