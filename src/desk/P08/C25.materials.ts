/** C25.d1 to C25.d3: price and usage of two materials with stock left over, mix and yield of three materials, and figures worked back from a report. */
import { costVariances } from '@/engine/costing/variances';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { AMOUNT_ONLY, follow, side, tag, towards, way } from './C25.kit';
import { grab, rupeeCheck, statement, unitCheck } from './C22.kit';
import { agrees, clean, figure, inr, num, pickFirm, pickMonth, step, unitsFor } from './kit';

const unitOf = unitsFor('C25');
const add = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);
const table = (head: string[], rows: string[][]) => ({ head, rows });
const signed = (rng: Rng, xs: readonly number[]) => rng.pick([-1, 1]) * rng.pick(xs);
/** Every amount is far enough from nil to be worth a direction. */
const apart = (...xs: number[]) => xs.every((x) => Math.abs(x) >= 200);

// ---------------------------------------------------------------- d1

const GOODS = [['steel tables', 'Steel', 'Paint'], ['raincoats', 'Cloth', 'Lining'], ['wooden trays', 'Wood', 'Varnish'], ['cable drums', 'Copper', 'Rubber'], ['leather bags', 'Leather', 'Thread'], ['notice boards', 'Cork', 'Glue']] as const;

function buildStock(rng: Rng): DeskSheet | null {
  const [product, a, b] = rng.pick(GOODS);
  const units = rng.step(600, 2000, 100);
  const per = [rng.int(3, 7), rng.int(1, 2)] as const;
  const sp = [rng.int(20, 60), rng.int(70, 140)] as const;
  const ap = [sp[0] + signed(rng, [2, 3, 4]), sp[1] + signed(rng, [3, 4, 5, 6])] as const;
  const standard = [units * per[0], units * per[1]] as const;
  const used = [standard[0] + signed(rng, [40, 60, 80, 100, 120]), standard[1] + signed(rng, [20, 30, 40, 50])] as const;
  const left = [rng.step(200, 900, 50), rng.step(100, 400, 20)] as const;
  const bought = [used[0] + left[0], used[1] + left[1]] as const;
  const lines = [0, 1].map((i) => ({ standard: standard[i as 0], standardPrice: sp[i as 0], actual: used[i as 0], actualPrice: ap[i as 0] }));
  const v = costVariances(lines);
  const price = [0, 1].map((i) => used[i as 0] * (sp[i as 0] - ap[i as 0])) as [number, number];
  const usage = [0, 1].map((i) => (standard[i as 0] - used[i as 0]) * sp[i as 0]) as [number, number];
  const early = [0, 1].map((i) => bought[i as 0] * (sp[i as 0] - ap[i as 0])) as [number, number];
  const onPurchase = add(early);
  if (!apart(v.price, v.usage, v.cost, onPurchase, onPurchase - v.price)) return null;
  const names = [a, b];

  return {
    prompt: {
      text: `${pickFirm(rng)} makes ${product} from two materials that cannot replace each other. In ${pickMonth(rng)} it made ${num(units)} units. There was no stock of either material at the start of the month.\n\n(a) Find the price, usage and cost variances of each material and in total. Take the price variance on the quantity used.\n(b) What would the total price variance be if it were taken when the materials are received?\n(c) Explain the difference between the two price variances, and give one reason for preferring each way.`,
      tables: [
        table(['Particulars', a, b], [
          ['Standard quantity per unit', `${per[0]} kg`, `${per[1]} kg`],
          ['Standard price', `${inr(sp[0])} a kg`, `${inr(sp[1])} a kg`],
          ['Quantity bought', `${num(bought[0])} kg`, `${num(bought[1])} kg`],
          ['Amount paid', inr(bought[0] * ap[0]), inr(bought[1] * ap[1])],
          ['Stock at the end', `${num(left[0])} kg`, `${num(left[1])} kg`],
        ]),
      ],
    },
    conventions: ['Usage variances are valued at standard prices.', 'Each material was bought in one lot, at one price.', AMOUNT_ONLY],
    checkpoints: [
      rupeeCheck('price', towards('Total price variance on the quantity used', v.price), Math.abs(v.price), 'Quantity used = bought − stock at the end. Price paid = amount paid ÷ quantity bought. Set favourable off against adverse.'),
      rupeeCheck('usage', towards('Total usage variance', v.usage), Math.abs(v.usage), 'Standard quantity for the units made, less the quantity used, at the standard price.'),
      rupeeCheck('cost', towards('Total cost variance', v.cost), Math.abs(v.cost), 'Price and usage together, each with its direction.', follow({ price: v.price, usage: v.usage })),
      rupeeCheck('early', towards('Total price variance on purchase', onPurchase), Math.abs(onPurchase), 'The same price differences, on the quantities bought.'),
      rupeeCheck('gap', 'Difference between the two price variances', Math.abs(onPurchase - v.price), 'It belongs to the materials still in stock.', follow({ early: onPurchase, price: -v.price })),
    ],
    answer: [
      {
        text: '**Working: quantities and prices**',
        tables: [
          statement('Quantity used and price paid', names, [
            ['Quantity bought (kg)', ...bought],
            ['Less: Stock at the end (kg)', ...left],
            ['**Quantity used (kg)**', ...used],
            [`Standard quantity for ${num(units)} units (kg)`, ...standard],
            ['Price paid a kg (₹)', ...ap],
            ['Standard price a kg (₹)', ...sp],
          ]),
        ],
      },
      {
        text: '**(a) Variances of the month**',
        tables: [
          statement('Material variances (₹)', [...names, 'Total'], [
            ['Price: quantity used × (standard price − price paid)', ...price.map(tag), tag(v.price)],
            ['Usage: standard price × (standard quantity − quantity used)', ...usage.map(tag), tag(v.usage)],
            ['**Cost variance**', ...[0, 1].map((i) => tag(price[i as 0] + usage[i as 0])), tag(v.cost)],
          ]),
        ],
      },
      { text: `Check: standard cost of the output ${inr(add([0, 1].map((i) => standard[i as 0] * sp[i as 0])))}, cost of the materials used ${inr(add([0, 1].map((i) => used[i as 0] * ap[i as 0])))}. The difference is ${way(v.cost)}.` },
      {
        text: `**(b) Price variance on purchase**\n1. ${a}: ${num(bought[0])} × (${inr(sp[0])} − ${inr(ap[0])}) = ${way(early[0])}\n2. ${b}: ${num(bought[1])} × (${inr(sp[1])} − ${inr(ap[1])}) = ${way(early[1])}\nTotal: ${way(onPurchase)}.`,
      },
      {
        text: [
          '**(c) Why they differ**',
          `The difference of ${inr(Math.abs(onPurchase - v.price))} is the price variance on the ${num(left[0])} kg and ${num(left[1])} kg still in stock.`,
          '1. **On purchase:** the buyer’s work is judged at once, and stock is kept at standard price, which makes the stores records simple.',
          '2. **On use:** price and usage add up to the cost variance of the output, so the whole difference in the cost of that output is explained.',
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Quantities used of ${num(used[0])} kg and ${num(used[1])} kg, and prices paid of ${inr(ap[0])} and ${inr(ap[1])}`),
      step(1, `Price variances on use: ${way(price[0])} and ${way(price[1])}`),
      step(1, `Usage variances: ${way(usage[0])} and ${way(usage[1])}`),
      step(1, `Cost variance of ${way(v.cost)}, agreed with price and usage`),
      step(1, `Price variance on purchase of ${way(onPurchase)}`),
      step(1, 'The difference explained as the price variance on stock still held'),
      step(1, 'One reason for each way: early news and simple records, or a full account of the cost of output'),
    ],
    watch: [
      'The amount paid is for the quantity **bought**. Divide it by that quantity, not by the quantity used.',
      'Set off favourable against adverse when you add. Adding the bare amounts gives a wrong total.',
      'Do not go on to mix and yield: these two materials cannot replace each other.',
    ],
  };
}

function verifyStock(s: DeskSheet): boolean {
  const units = grab(s, /made ([\d,]+) units/);
  const one = (c: number) => {
    const f = (l: string) => figure(s, l, c);
    const [sp, bought, paid] = [f('Standard price'), f('Quantity bought'), f('Amount paid')];
    const used = bought - f('Stock at the end');
    return { price: used * sp - (paid * used) / bought, usage: units * f('Standard quantity per unit') * sp - used * sp, early: bought * sp - paid };
  };
  const [x, y] = [one(1), one(2)];
  const [price, usage, early] = [x.price + y.price, x.usage + y.usage, x.early + y.early];
  return agrees(s, { price: Math.abs(price), usage: Math.abs(usage), cost: Math.abs(price + usage), early: Math.abs(early), gap: Math.abs(early - price) });
}

// ---------------------------------------------------------------- d2

const BLENDS = [
  ['floor cleaner', 'Soda', 'Soap oil', 'Pine oil'], ['tile adhesive', 'Fine sand', 'Cement', 'Binder'], ['cattle feed', 'Maize', 'Oil cake', 'Mineral mix'],
  ['wall putty', 'Chalk', 'White cement', 'Resin'], ['garden manure', 'Compost', 'Bone meal', 'Potash'], ['ink base', 'Gum', 'Pigment', 'Varnish'],
] as const;

function buildMix(rng: Rng): DeskSheet | null {
  const [product, ...names] = rng.pick(BLENDS);
  const shares = rng.pick([[50, 30, 20], [40, 40, 20], [60, 30, 10], [40, 35, 25], [30, 50, 20]] as const);
  const loss = rng.pick([5, 10, 20]);
  const base = rng.int(12, 40);
  const sp = [base, base + rng.int(8, 25), base + rng.int(35, 70)];
  const ap = sp.map((p) => p + signed(rng, [1, 2, 3]));
  const input = rng.step(1000, 4000, 200);
  const need = input + 20 * signed(rng, [2, 3, 4, 5, 6]);
  const [d1, d2] = [5 * signed(rng, [3, 4, 5, 6, 8, 10]), 5 * signed(rng, [3, 4, 5, 6, 8, 10])];
  const revised = shares.map((x) => (input * x) / 100);
  const used = [revised[0]! + d1, revised[1]! + d2, revised[2]! - d1 - d2];
  const standard = shares.map((x) => (need * x) / 100);
  const output = (need * (100 - loss)) / 100;
  if (!clean(output, ...standard, ...used) || output > 0.98 * input) return null;
  const v = costVariances(names.map((_, i) => ({ standard: standard[i]!, standardPrice: sp[i]!, actual: used[i]!, actualPrice: ap[i]! })));
  if (!apart(v.price, v.mix, v.yield, v.usage, v.cost)) return null;
  const batch = add(shares.map((x, i) => x * sp[i]!));
  const each = (f: (i: number) => number) => names.map((_, i) => tag(f(i)));

  return {
    prompt: {
      text: `${pickFirm(rng)} makes ${product} by mixing three materials that can partly replace each other. In ${pickMonth(rng)} the output was ${num(output)} kg.\n\nFind the material price, mix, yield, usage and cost variances, and show that they agree with each other.`,
      tables: [
        table(['Material', 'Standard for 100 kg of input', 'Standard price a kg', 'Quantity used', 'Price paid a kg'],
          names.map((m, i) => [m, `${shares[i]} kg`, inr(sp[i]!), `${num(used[i]!)} kg`, inr(ap[i]!)])),
      ],
    },
    conventions: [
      `A normal loss of ${loss}% of input is expected.`,
      'The price variance is worked on the quantity used. All that was bought was used.',
      'The mix variance compares the quantities used with the same total in the standard mix.',
      AMOUNT_ONLY,
    ],
    checkpoints: [
      rupeeCheck('price', towards('Material price variance', v.price), Math.abs(v.price), 'Quantity used × (standard price − price paid), for each material.'),
      rupeeCheck('mix', towards('Material mix variance', v.mix), Math.abs(v.mix), 'Split the total used in the standard mix and compare, at standard prices.'),
      rupeeCheck('yield', towards('Material yield variance', v.yield), Math.abs(v.yield), `Input needed = output ÷ ${100 - loss}%. Value the difference in input at the average price of the standard mix.`),
      rupeeCheck('usage', towards('Material usage variance', v.usage), Math.abs(v.usage), 'Mix and yield together, each with its direction.', follow({ mix: v.mix, yield: v.yield })),
      rupeeCheck('cost', towards('Material cost variance', v.cost), Math.abs(v.cost), 'Price and usage together, each with its direction.', follow({ price: v.price, usage: v.usage })),
    ],
    answer: [
      {
        text: `**Working: three sets of quantities**\nInput needed for the output: ${num(output)} ÷ ${100 - loss}% = ${num(need)} kg. Input used: ${used.map(num).join(' + ')} = ${num(input)} kg.`,
        tables: [
          statement('Quantities in kg', [...names, 'Total'], [
            ['Used', ...used, input],
            ['Total used, in the standard mix', ...revised, input],
            ['Standard for the output', ...standard, need],
          ]),
        ],
      },
      {
        text: '**Variances**',
        tables: [
          statement('Material variances (₹)', [...names, 'Total'], [
            ['Price: used × (standard price − price paid)', ...each((i) => used[i]! * (sp[i]! - ap[i]!)), tag(v.price)],
            ['Mix: standard price × (total in the standard mix − used)', ...each((i) => (revised[i]! - used[i]!) * sp[i]!), tag(v.mix)],
            ['Yield: standard price × (standard − total in the standard mix)', ...each((i) => (standard[i]! - revised[i]!) * sp[i]!), tag(v.yield)],
          ]),
        ],
      },
      {
        text: [
          '**Agreement**',
          `1. Usage = mix + yield = ${way(v.mix)} and ${way(v.yield)} = ${way(v.usage)}.`,
          `2. Cost = price + usage = ${way(v.price)} and ${way(v.usage)} = ${way(v.cost)}.`,
          `3. Check: standard cost of the output ${num(need)} × ${inr(batch)} ÷ 100 = ${inr((need * batch) / 100)}; actual cost ${used.map((q, i) => `${num(q)} × ${inr(ap[i]!)}`).join(' + ')} = ${inr(add(used.map((q, i) => q * ap[i]!)))}. The difference is ${way(v.cost)}.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Input needed for the output, ${num(need)} kg, with the normal loss allowed for`),
      step(1, `Total used, ${num(input)} kg, split in the standard mix: ${revised.map(num).join(', ')}`),
      step(1, `Price variance of ${way(v.price)}, on the quantities used`),
      step(1, `Mix variance of ${way(v.mix)}`),
      step(0.5, 'Mix and yield both valued at standard prices, not at the prices paid'),
      step(1, `Yield variance of ${way(v.yield)}`),
      step(0.5, `Usage variance of ${way(v.usage)}, as mix and yield together`),
      step(1, `Cost variance of ${way(v.cost)}, checked against the two total costs`),
    ],
    watch: [
      `The input needed is output ÷ ${100 - loss}%. Adding ${loss}% to the output gives a different, wrong figure.`,
      'Mix keeps the total **used**. Yield compares that total with the total **needed**.',
      'Only the price variance uses the prices paid.',
    ],
  };
}

function verifyMix(s: DeskSheet): boolean {
  const rows = (s.prompt.tables?.[0]?.rows ?? []).map(([m = '']) => [1, 2, 3, 4].map((c) => figure(s, m, c)) as [number, number, number, number]);
  const loss = Number(/loss of (\d+)%/.exec(s.conventions[0] ?? '')?.[1]);
  const input = add(rows.map((r) => r[2]));
  const need = (grab(s, /output was ([\d,]+) kg/) * 100) / (100 - loss);
  const mean = add(rows.map((r) => r[0] * r[1])) / 100;
  const [paid, used] = [add(rows.map((r) => r[2] * r[3])), add(rows.map((r) => r[2] * r[1]))];
  return agrees(s, { price: Math.abs(used - paid), mix: Math.abs(input * mean - used), yield: Math.abs((need - input) * mean), usage: Math.abs(need * mean - used), cost: Math.abs(need * mean - paid) });
}

// ---------------------------------------------------------------- d3

function buildBack(rng: Rng): DeskSheet | null {
  const per = rng.int(2, 6);
  const sp = rng.int(20, 80);
  const units = rng.step(800, 3000, 100);
  const standard = units * per;
  const cheap = rng.bool() ? 1 : -1;
  // Cheaper material with more waste, or dearer material with less.
  const ap = sp - cheap * rng.int(2, 5);
  const used = standard + cheap * per * rng.step(20, 100, 10);
  const planned = units + 50 * signed(rng, [1, 2, 3, 4]);
  const v = costVariances([{ standard, standardPrice: sp, actual: used, actualPrice: ap }]);
  if (!apart(v.price, v.usage, v.cost)) return null;
  const paid = used * ap;
  const better = v.cost > 0;

  return {
    prompt: {
      text: `Part of a monthly cost report of ${pickFirm(rng)} has been lost. What is left shows the figures below for the one material that the firm uses. All material bought in the month was used.\n\n(a) Find the quantity used and the price paid per kg.\n(b) Find the number of units made.\n(c) Find the material cost variance.\n(d) The two variances may have one cause. Suggest it, and say whether the firm gained or lost from it on the whole.`,
      tables: [
        table(['Particulars', 'Details'], [
          ['Standard for one unit', `${per} kg`],
          ['Standard price', `${inr(sp)} a kg`],
          ['Units planned for the month', num(planned)],
          ['Paid for the material used', inr(paid)],
          ['Material price variance', way(v.price)],
          ['Material usage variance', way(v.usage)],
        ]),
      ],
    },
    conventions: ['The price variance was worked on the quantity used, and the usage variance at the standard price.', AMOUNT_ONLY],
    checkpoints: [
      { id: 'used', label: 'Quantity used (kg)', unit: 'units', value: used, tolerance: 0, look: 'Bring the amount paid to the standard price with the price variance, then divide by the standard price.' },
      { id: 'paid', label: 'Price paid per kg', unit: 'rupees', value: ap, tolerance: 0, look: 'Amount paid ÷ quantity used.', fromOwn: (own) => (own.used ? paid / own.used : 0) },
      { id: 'standard', label: 'Standard quantity for the units made (kg)', unit: 'units', value: standard, tolerance: 0, look: 'The usage variance ÷ standard price gives the kilograms saved or wasted.', fromOwn: (own) => (own.used ?? 0) + v.usage / sp },
      unitCheck('units', 'Units made', units, 'Standard quantity ÷ kilograms per unit.', (own) => (own.standard ?? 0) / per),
      rupeeCheck('cost', towards('Material cost variance', v.cost), Math.abs(v.cost), 'Set the price variance against the usage variance.'),
    ],
    answer: [
      {
        text: [
          '**(a) Quantity used and price paid**',
          `1. Material used, at the standard price: ${inr(paid)} ${v.price > 0 ? '+' : '−'} ${inr(Math.abs(v.price))} = ${inr(used * sp)}. The price variance is ${side(v.price)}, so the amount at standard is ${v.price > 0 ? 'higher' : 'lower'} than the amount paid.`,
          `2. Quantity used: ${inr(used * sp)} ÷ ${inr(sp)} = ${num(used)} kg.`,
          `3. Price paid: ${inr(paid)} ÷ ${num(used)} = ${inr(ap)} a kg.`,
        ].join('\n'),
      },
      {
        text: [
          '**(b) Units made**',
          `1. Kilograms ${v.usage > 0 ? 'saved' : 'used beyond the standard'}: ${inr(Math.abs(v.usage))} ÷ ${inr(sp)} = ${num(Math.abs(v.usage / sp))} kg.`,
          `2. Standard quantity: ${num(used)} ${v.usage > 0 ? '+' : '−'} ${num(Math.abs(v.usage / sp))} = ${num(standard)} kg.`,
          `3. Units made: ${num(standard)} ÷ ${per} = ${num(units)}. The plan of ${num(planned)} units has no part in this.`,
        ].join('\n'),
      },
      {
        text: `**(c) Material cost variance**\nPrice ${way(v.price)} and usage ${way(v.usage)}: **${way(v.cost)}**.\nCheck: standard cost ${num(units)} × ${per} × ${inr(sp)} = ${inr(standard * sp)}, amount paid ${inr(paid)}, difference ${inr(Math.abs(v.cost))}.`,
      },
      {
        text: `**(d) A common cause**\nThe firm paid ${inr(Math.abs(sp - ap))} a kg ${cheap > 0 ? 'less' : 'more'} than standard and used ${cheap > 0 ? 'more' : 'less'} material than the output should need. ${cheap > 0 ? 'It may have bought cheaper material of lower quality, which left more waste.' : 'It may have bought better material at a higher price, which left less waste.'} On the whole the firm **${better ? 'gained' : 'lost'}** ${inr(Math.abs(v.cost))}. Before it ${better ? 'goes on' : 'gives up the material'}, it should look at the quality of the finished units and at the time the workers needed.`,
      },
    ],
    guide: [
      step(1, `Material used valued at standard price: ${inr(used * sp)}`),
      step(1, `Quantity used of ${num(used)} kg`),
      step(0.5, `Price paid of ${inr(ap)} a kg`),
      step(1, `Usage variance turned into ${num(Math.abs(v.usage / sp))} kg, and standard quantity of ${num(standard)} kg`),
      step(1, `Units made: ${num(units)}, with the planned units left out`),
      step(1, `Cost variance of ${way(v.cost)}`),
      step(1, `One cause named for both: ${cheap > 0 ? 'cheaper material with more waste' : 'better material with less waste'}`),
      step(0.5, `The firm ${better ? 'gained' : 'lost'} on the whole`),
    ],
    watch: [
      `A${v.price > 0 ? ' favourable price variance means that the amount at standard is **more**' : 'n adverse price variance means that the amount at standard is **less**'} than the amount paid.`,
      'Standards are for the units **made**. The plan is not needed.',
      'Read price and usage together before you praise or blame anyone.',
    ],
  };
}

function verifyBack(s: DeskSheet): boolean {
  const f = (l: string) => figure(s, l);
  const variance = (l: string) => f(l) * (/adverse/.test(s.prompt.tables?.[0]?.rows.find((r) => r[0] === l)?.[1] ?? '') ? -1 : 1);
  const [per, sp, paid] = [f('Standard for one unit'), f('Standard price'), f('Paid for the material used')];
  const [price, usage] = [variance('Material price variance'), variance('Material usage variance')];
  const standard = (paid + price + usage) / sp;
  const used = (paid + price) / sp;
  return agrees(s, { used, paid: paid / used, standard, units: standard / per, cost: Math.abs(standard * sp - paid) });
}

export const stockUnit = unitOf(1, 'Two materials, with stock left over', 'Price, usage and cost variances, and the price variance on purchase', { build: buildStock, verify: verifyStock });
export const mixUnit = unitOf(2, 'Mix and yield of three materials', 'Price, mix, yield, usage and cost variances that agree', { build: buildMix, verify: verifyMix });
export const backUnit = unitOf(3, 'Figures worked back from a report', 'Quantity, price, units made and cost variance from two variances, with a likely cause', { build: buildBack, verify: verifyBack });
