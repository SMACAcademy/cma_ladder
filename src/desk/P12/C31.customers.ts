/** C31.d1 and C31.d2: a statement of profit by customer with a change of terms, and the used and unused capacity of an activity. */
import { toDecimals } from '@/engine/math/round';
import { capacityCost } from '@/engine/costing/abc';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { exact, grab, search, statement } from './C30.kit';
import { agrees, clean, figure, inr, num, pickFirm, step, unitsFor } from './kit';

const unitOf = unitsFor('C31');
type Three = [number, number, number];
const three = (f: (i: 0 | 1 | 2) => number): Three => [f(0), f(1), f(2)];
const COLS = ['X', 'Y', 'Z'] as const;

// ---------------------------------------------------------------- d1

function buildCustomers(rng: Rng): DeskSheet | null {
  const c = search(4000, () => {
    const goods = rng.pick([60, 65, 70]);
    const list: Three = [20_000 * rng.int(20, 35), 20_000 * rng.int(15, 32), 20_000 * rng.int(25, 45)];
    const disc: Three = [rng.pick([4, 5, 6]), rng.pick([0, 2, 5]), rng.pick([10, 12, 15])];
    const orders: Three = [rng.int(12, 30), rng.int(30, 70), 10 * rng.int(12, 24)];
    const urgent: Three = [rng.int(1, 4), rng.int(4, 12), rng.int(20, 60)];
    const back: Three = [rng.int(1, 5), rng.int(4, 12), rng.int(10, 40)];
    const [order, rush, ret] = [50 * rng.int(8, 22), 100 * rng.int(6, 20), 50 * rng.int(6, 20)];
    const margin = three((i) => (list[i] * (100 - goods - disc[i])) / 100);
    const serve = three((i) => orders[i] * order + urgent[i] * rush + back[i] * ret);
    const left = three((i) => margin[i] - serve[i]);
    const fewer = 10 * rng.int(4, 10);
    const charge = 100 * rng.int(3, 12);
    if (orders[2] - fewer <= urgent[2] + 10 || charge >= rush) return null;
    const gain = fewer * order + urgent[2] * charge;
    if (!clean(...margin) || left[2] > -8000 || left[2] < -120_000 || left[1] < 10_000 || left[0] < 1.2 * left[1] || left[2] + gain < 5000) return null;
    return { goods, list, disc, orders, urgent, back, order, rush, ret, margin, serve, left, fewer, charge, gain };
  });
  if (c === null) return null;
  const { goods, list, disc, orders, urgent, back, order, rush, ret, margin, serve, left, fewer, charge, gain } = c;
  const later = left[2] + gain;
  const firm = pickFirm(rng);
  const off = three((i) => (list[i] * disc[i]) / 100);
  const cost = three((i) => (list[i] * goods) / 100);
  const loss = -left[2];

  return {
    prompt: {
      text: `${firm} sells to three large customers. The goods cost ${goods}% of the list price. The firm also knows the cost of its selling activities.\n\n(a) Prepare a statement of the profit or loss from each customer.\n(b) Customer Z agrees to send ${fewer} orders fewer for the same goods, and to pay ${inr(charge)} for each urgent delivery. What will Z then bring in, if the number of urgent deliveries stays the same and the cost of the orders saved comes to an end?\n(c) Advise the firm on its dealings with X and with Z.`,
      tables: [
        {
          head: ['Per year', ...COLS],
          rows: [
            ['Sales at list price', ...list.map((x) => inr(x))],
            ['Discount on list price', ...disc.map((d) => (d === 0 ? 'Nil' : `${d}%`))],
            ['Orders', ...orders.map(num)],
            ['Urgent deliveries', ...urgent.map(num)],
            ['Returns', ...back.map(num)],
          ],
        },
        { head: ['Activity', 'Rate'], rows: [['Handling an order', inr(order)], ['Extra for an urgent delivery', inr(rush)], ['Handling a return', inr(ret)]] },
      ],
    },
    conventions: ['Goods returned are replaced, so sales do not change. Head office cost is not shared among customers.'],
    checkpoints: [
      exact('margin', 'Margin on the goods sold to Z', margin[2], 'List price less discount, less cost of goods, both as percentages of the list price.'),
      exact('serve', 'Cost of serving Z', serve[2], 'Orders, urgent deliveries and returns, each at its rate.'),
      exact('loss', 'Loss on Z', loss, 'Cost of serving Z − margin on the goods sold to Z.', (own) => (own.serve ?? 0) - (own.margin ?? 0)),
      exact('x', 'Profit from X', left[0], 'Margin on the goods sold to X − cost of serving X.'),
      exact('y', 'Profit from Y', left[1], 'Margin on the goods sold to Y − cost of serving Y.'),
      exact('later', 'Profit from Z on the new terms', later, 'Add the cost of the orders saved and the new charge to the present result.', (own) => gain - (own.loss ?? 0)),
    ],
    answer: [
      {
        text: '**(a) Profit from each customer**',
        tables: [
          statement('Customer profitability for a year', COLS.map((x) => `${x} (₹)`), [
            ['Sales at list price', ...list],
            ['Less: Discount', ...three((i) => off[i]).map((x) => (x === 0 ? null : x))],
            [`Less: Cost of goods, ${goods}%`, ...cost],
            ['**Margin on goods**', ...margin],
            ['Less: Handling orders', ...orders.map((n) => n * order)],
            ['Less: Urgent deliveries', ...urgent.map((n) => n * rush)],
            ['Less: Returns', ...back.map((n) => n * ret)],
            ['**Cost to serve**', ...serve],
            ['**Profit or (loss)**', ...left],
          ]),
        ],
      },
      { text: `**(b) New terms for Z**\nOrder cost saved: ${fewer} × ${inr(order)} = ${inr(fewer * order)}. Charge received: ${urgent[2]} × ${inr(charge)} = ${inr(urgent[2] * charge)}. Result: ${inr(fewer * order)} + ${inr(urgent[2] * charge)} − ${inr(loss)} = profit of ${inr(later)}.` },
      {
        text: [
          '**(c) Advice**',
          `1. **X** brings in the most, ${inr(left[0])}, with few orders. The firm should look after this customer well, for a rival would like to win X.`,
          `2. **Z** has the largest discount and causes the most work. The goods earn a margin of ${inr(margin[2])}, so the trouble is the way Z buys. Agree the new terms first. A smaller discount could follow.`,
          '3. Ending the sales to Z should come last. The margin would be lost at once, while the pay of the order staff might go on.',
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Margins after discount of ${margin.map((x) => inr(x)).join(', ')}`),
      step(1, `Each activity charged by the customer’s own use; ${inr(serve[2])} in all for Z`),
      step(1, `Profits of ${inr(left[0])} from X and ${inr(left[1])} from Y`),
      step(1, `Loss of ${inr(loss)} on Z`),
      step(1, `Order cost saved and charge received added, for a profit of ${inr(later)} from Z`),
      step(1, 'X: protect and serve well, with a reason from the figures'),
      step(1, 'Z: change the way of buying first; dropping Z only as a last step, with a reason'),
    ],
    watch: [
      'Both percentages are taken on the **list price**.',
      'An urgent order is also an order. It bears the handling cost and the extra cost.',
      'In part (b), start from the present loss. Do not work out the whole statement again.',
    ],
  };
}

function verifyCustomers(s: DeskSheet): boolean {
  const pct = (c: number) => {
    const x = s.prompt.tables?.[0]?.rows.find((r) => r[0] === 'Discount on list price')?.[c] ?? '';
    return x === 'Nil' ? 0 : Number(x.replace('%', ''));
  };
  const goods = grab(s, /goods cost (\d+)% of/);
  const f = (l: string, c = 1) => figure(s, l, c);
  const margin = (c: number) => f('Sales at list price', c) * (1 - pct(c) / 100 - goods / 100);
  const serve = (c: number) => f('Orders', c) * f('Handling an order') + f('Urgent deliveries', c) * f('Extra for an urgent delivery') + f('Returns', c) * f('Handling a return');
  // Z on the new terms, worked from the start.
  const orders = f('Orders', 3) - grab(s, /to send (\d+) orders fewer/);
  const later = margin(3) - orders * f('Handling an order') - f('Urgent deliveries', 3) * (f('Extra for an urgent delivery') - grab(s, /pay ₹ ([\d,]+) for each/)) - f('Returns', 3) * f('Handling a return');
  return agrees(s, { margin: margin(3), serve: serve(3), loss: serve(3) - margin(3), x: margin(1) - serve(1), y: margin(2) - serve(2), later });
}

// ---------------------------------------------------------------- d2

const DESKS = [
  { name: 'order desk', work: 'orders', one: 'order', small: 'stationery and messages', cut: 'Regular customers will join several orders in one' },
  { name: 'billing section', work: 'invoices', one: 'invoice', small: 'paper and postage', cut: 'Regular customers will get one invoice for each week' },
  { name: 'purchase office', work: 'purchase orders', one: 'purchase order', small: 'forms and messages', cut: 'Yearly contracts with suppliers will make many orders needless' },
  { name: 'claims section', work: 'claims', one: 'claim', small: 'forms and postage', cut: 'Better packing will prevent many claims' },
] as const;

function buildCapacity(rng: Rng): DeskSheet | null {
  const x = rng.pick(DESKS);
  const c = search(4000, () => {
    const staff = rng.int(5, 12);
    const each = 100 * rng.int(8, 25);
    const pay = 12_000 * rng.int(15, 35);
    const other = 12_000 * rng.int(5, 40);
    const flex = 5 * rng.int(4, 20);
    const practical = staff * each;
    const used = practical - 100 * rng.int(8, 30);
    const down = rng.pick([20, 25, 30, 40]);
    const later = (used * (100 - down)) / 100;
    const need = Math.ceil(later / each);
    const system = 10_000 * rng.int(6, 30);
    const committed = staff * pay + other;
    const cap = capacityCost({ committed, flexiblePerUnit: flex, practical, used });
    const wrong = committed / used + flex;
    const freed = staff - need;
    const saving = freed * pay + (used - later) * flex - system;
    if (used < 0.6 * practical || !clean(cap.rate, wrong, later) || freed < 1 || later % each === 0 || saving < 50_000 || wrong - cap.rate < 10) return null;
    return { staff, each, pay, other, flex, practical, used, down, later, need, system, committed, cap, wrong, freed, saving };
  });
  if (c === null) return null;
  const { staff, each, pay, other, flex, practical, used, down, later, need, system, committed, cap, wrong, freed, saving } = c;
  const firm = pickFirm(rng);

  return {
    prompt: {
      text: `The ${x.name} of ${firm} has ${staff} staff. After rests and training, each can deal with ${num(each)} ${x.work} a year. This year they dealt with ${num(used)} ${x.work}.\n\n(a) Find the cost of one ${x.one} on practical capacity, and divide the cost of the year between capacity used and unused.\n(b) The accountant wants to divide the whole cost by the ${x.work} dealt with. What rate would that give, and why does it mislead?\n(c) ${x.cut}. Their number will fall by ${down}% from this year, and a new system will cost ${inr(system)} a year. The firm will keep only the staff it needs. What will it save in a year?`,
      tables: [
        {
          head: ['Cost of the section', 'Amount'],
          rows: [
            ['Pay of one member of staff, a year', inr(pay)],
            ['Rent and computers, a year', inr(other)],
            [`Cost of ${x.small}, for each ${x.one}`, inr(flex)],
          ],
        },
      ],
    },
    conventions: ['Staff work full time, and those not needed move to vacant posts elsewhere in the firm. Rent and computers will not change.'],
    checkpoints: [
      exact('rate', `Cost of one ${x.one} on practical capacity`, cap.rate, 'Pay, rent and computers ÷ what all the staff can deal with, plus the cost that arises each time.'),
      exact('used', 'Cost of capacity used', cap.usedCost, 'What was dealt with this year × the rate.', (own) => used * (own.rate ?? 0)),
      exact('unused', 'Cost of unused capacity', cap.unusedCost, 'Unused capacity × the committed part of the rate only.', (own) => (practical - used) * ((own.rate ?? 0) - flex)),
      exact('wrong', 'Rate on the work dealt with', wrong, 'The whole cost of the year ÷ what was dealt with.'),
      { id: 'need', label: 'Staff needed next year', unit: 'plain', value: need, tolerance: 0, look: 'Divide next year’s number by what one person can do, and round up.' },
      exact('saving', 'Net saving in a year', saving, 'Pay of the posts freed + the cost that arises each time − the new system.', (own) => (staff - (own.need ?? 0)) * pay + (used - later) * flex - system),
    ],
    answer: [
      {
        text: `**(a) Used and unused capacity**\nCommitted cost: ${staff} × ${inr(pay)} + ${inr(other)} = ${inr(committed)}. Practical capacity: ${staff} × ${num(each)} = ${num(practical)}.\nRate: ${inr(committed)} ÷ ${num(practical)} = ${inr(cap.fixedRate)}, plus ${inr(flex)}, or **${inr(cap.rate)}** for one ${x.one}.`,
        tables: [
          statement('Cost of the section for the year', ['Units', 'Rate (₹)', 'Amount (₹)'], [
            ['Capacity used', used, cap.rate, cap.usedCost],
            ['Unused capacity, committed cost only', cap.unusedUnits, cap.fixedRate, cap.unusedCost],
            ['**Total cost**', null, null, cap.supplied],
          ]),
        ],
      },
      { text: `**(b) A rate on the work dealt with**\n${inr(cap.supplied)} ÷ ${num(used)} = ${inr(wrong)}. This is ${inr(wrong - cap.rate)} more, because it loads each ${x.one} with the cost of idle time. If the number falls again, the rate goes up, although the work on one ${x.one} is the same. Prices based on it would rise just when business is slack, and nobody would be asked about the idle capacity.` },
      {
        text: `**(c) Saving next year**\nNumber: ${num(used)} × ${100 - down}% = ${num(later)}. Staff needed: ${num(later)} ÷ ${num(each)} = ${toDecimals(later / each, 2)}, so ${need}. Posts freed: ${staff} − ${need} = ${freed}.`,
        tables: [
          statement('Net saving in a year', ['Amount (₹)'], [
            [`Pay: ${freed} × ${inr(pay)}`, freed * pay],
            [`Cost each time: ${num(used - later)} × ${inr(flex)}`, (used - later) * flex],
            ['Less: New system', system],
            ['**Net saving**', saving],
          ]),
        ],
      },
    ],
    guide: [
      step(1, `Rate of ${inr(cap.rate)}, with ${inr(cap.fixedRate)} of it committed`),
      step(1, `Capacity used ${inr(cap.usedCost)}`),
      step(1, `Unused capacity ${inr(cap.unusedCost)}, at the committed rate only`),
      step(0.5, `Rate of ${inr(wrong)} on the work dealt with`),
      step(1, 'Explains that this rate hides idle capacity and rises when work falls'),
      step(1, `Staff needed: ${need}, in whole persons`),
      step(0.5, 'Rent and computers left out of the saving, because they do not change'),
      step(1, `Net saving of ${inr(saving)} after the new system`),
    ],
    watch: [
      `Unused capacity has no cost of ${x.small}. Nothing was spent on work not done.`,
      'Used and unused cost together must equal what was spent in the year.',
      'Staff come in whole numbers. Round **up**, or some of the work will not be done.',
    ],
  };
}

function verifyCapacity(s: DeskSheet): boolean {
  const g = (re: RegExp) => grab(s, re);
  const [staff, each, used] = [g(/has (\d+) staff/), g(/each can deal with ([\d,]+) /), g(/they dealt with ([\d,]+) /)];
  const [pay, other, flex] = [0, 1, 2].map((i) => Number((s.prompt.tables?.[0]?.rows[i]?.[1] ?? 'NaN').replace(/[₹, ]/g, ''))) as Three;
  const spent = staff * pay + other + used * flex;
  const unused = ((staff * pay + other) * (staff * each - used)) / (staff * each);
  const later = used * (1 - g(/fall by (\d+)%/) / 100);
  let need = 0;
  while (need * each < later - 1e-9) need += 1;
  const next = need * pay + other + later * flex + g(/new system will cost ₹ ([\d,]+)/);
  return agrees(s, { rate: (spent - unused) / used, used: spent - unused, unused, wrong: spent / used, need, saving: spent - next });
}

export const customersUnit = unitOf(1, 'What three customers earn for the firm', 'Statement of profit by customer, new terms for one of them, and advice', { build: buildCustomers, verify: verifyCustomers });
export const capacityUnit = unitOf(2, 'Used and unused capacity of an activity', 'Rate on practical capacity, a misleading rate, and the saving when posts are freed', { build: buildCapacity, verify: verifyCapacity });
