/** N18.d1: a list of bills with faults, sales of two lines after cleaning, the work that each line causes, and whether to give one of them up. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { agrees, inr, num, step, unitsFor } from './kit';
import { at, drawUntil, grab, rupeeCheck, signed, total } from './N17.kit';

const FIRMS = [
  { firm: 'Yogita Frames', a: 'Classic', b: 'Custom', goods: 'picture frames' },
  { firm: 'Barsha Candles', a: 'Home', b: 'Party', goods: 'candles' },
  { firm: 'Ilakshi Bags', a: 'School', b: 'Travel', goods: 'bags' },
  { firm: 'Kadambari Papers', a: 'Office', b: 'Wedding', goods: 'paper goods' },
] as const;
interface Bill { no: number; line: 0 | 1; back: boolean; amount: number }

function draw(rng: Rng, want: { keep: boolean; fooled: boolean }): DeskSheet | null {
  const k = rng.pick(FIRMS);
  const lines = [k.a, k.b] as const;
  const big = Array.from({ length: 3 }, () => rng.step(24, 60, 2) * 1000);
  const small = Array.from({ length: 4 }, () => rng.step(5, 16, 1) * 1000);
  const back = rng.step(2, 5, 1) * 1000;
  if (new Set([...big, ...small]).size < 7 || small.some((s) => s <= back)) return null;
  const real: Bill[] = [...big.map((amount) => ({ line: 0 as const, back: false, amount })), ...small.map((amount) => ({ line: 1 as const, back: false, amount })), { line: 1 as const, back: true, amount: back }].map((b) => ({ ...b, no: 0 }));
  const bills = rng.shuffle(real).map((b, i) => ({ ...b, no: 401 + i }));
  // One bill is entered twice, and one amount stands in thousands.
  const sold = bills.filter((b) => !b.back);
  const [twice, thin] = rng.shuffle(sold).slice(0, 2) as [Bill, Bill];
  const shown = (b: Bill) => (b === thin ? b.amount / 1000 : b.amount);
  const list = bills.flatMap((b) => (b === twice ? [b, b] : [b]));
  const goods = [rng.step(50, 70, 5), rng.step(55, 75, 5)] as const;
  const [perBill, perBack] = [rng.step(500, 3000, 100), rng.step(600, 2400, 100)];
  const rent = rng.step(8, 20, 1) * 1000;
  const net = ([0, 1] as const).map((l) => total(bills.filter((b) => b.line === l).map((b) => (b.back ? -b.amount : b.amount)))) as [number, number];
  const other = 7 * perBill + perBack + rent;
  // The report takes the list as it is and shares all other costs by its sales.
  const raw = ([0, 1] as const).map((l) => total(list.filter((b) => b.line === l).map(shown))) as [number, number];
  const share = Math.round((other * raw[1]) / (raw[0] + raw[1]));
  const said = ([0, 1] as const).map((l) => Math.round((raw[l] * (100 - goods[l])) / 100) - (l === 1 ? share : other - share)) as [number, number];
  const gross = ([0, 1] as const).map((l) => (net[l] * (100 - goods[l])) / 100) as [number, number];
  const work = [3 * perBill, 4 * perBill + perBack] as const;
  const left = [gross[0] - work[0], gross[1] - work[1]] as const;
  if (left[0] < 6000 || Math.abs(left[1]) < 800 || Math.abs(said[1]) < 800 || said[0] <= 0) return null;
  const keep = left[1] > 0;
  const fooled = said[1] > 0 !== keep;
  // Keep or give up, and a dashboard that points the wrong way or the right one: all four should come up.
  if (keep !== want.keep || fooled !== want.fooled) return null;
  const profit = left[0] + left[1] - rent;
  const without = left[0] - rent;
  if (profit <= 0 || without <= 0) return null;
  const rest = Math.round((raw[1] * (100 - at(goods, 1))) / 100);
  const wrong = said[1] > 0 ? `a profit of ${inr(said[1])}` : `a loss of ${inr(-said[1])}`;
  return {
    prompt: {
      text: `${k.firm} sells two lines of ${k.goods}: ${k.a} and ${k.b}. The first table shows all bills of a usual week, as they came out of the system. A dashboard has added them up as they stand. It shows ${wrong} for the line ${k.b}.\n\nA look at the paper bills shows:\n- One bill stands in the list twice.\n- Bill ${thin.no} was entered in thousands of rupees.\n- The dashboard has added the return to the sales. It must be taken off.\n\nReturned goods can be sold again, so goods cost arises on net sales only. The dashboard has deducted goods cost at the rates of the second table and shared all other costs by sales. In fact, each sales bill costs ${inr(perBill)} for packing, delivery and office work, and each return ${inr(perBack)}. Rent of ${inr(rent)} a week must be paid in any case, also if one line is given up.\n\nPrices and costs cannot be changed, and a line that is offered must serve every order, large or small. Who buys one line does not buy the other. Nothing else could be sold in place of a line.\n\n(a) Clean the list and find the net sales of both lines.\n(b) Work out for each line what it leaves after goods cost and after the work that it causes itself.\n(c) What is the profit of the week with both lines, and without ${k.b}?\n(d) Why did the dashboard come to its figure? Name two reasons.\n(e) Advise the firm on the line ${k.b} and on its data.`,
      tables: [
        { caption: 'Bills of the week', head: ['Bill', 'Line', 'Kind', 'Amount as entered (₹)'], rows: list.map((b) => [String(b.no), at(lines, b.line), b.back ? 'return' : 'sale', num(shown(b))]) },
        { caption: 'Goods cost', head: ['Line', 'In per cent of net sales'], rows: lines.map((n, l) => [n, `${at(goods, l)}%`]) },
      ],
    },
    conventions: ['All results are whole rupees.'],
    checkpoints: [
      rupeeCheck('na', `Net sales of ${k.a}`, net[0], 'Each bill once, in full rupees.'),
      rupeeCheck('nb', `Net sales of ${k.b}`, net[1], 'Each sale once and in full rupees, less the return.'),
      rupeeCheck('la', `${k.a}: left before rent`, left[0], 'Net sales, less goods cost, less three sales bills.', (o) => ((o.na ?? 0) * (100 - goods[0])) / 100 - work[0]),
      rupeeCheck('both', 'Profit with both lines', profit, 'Rent comes off once.'),
      rupeeCheck('one', `Profit without ${k.b}`, without, 'The rent stays.', (o) => (o.la ?? 0) - rent),
    ],
    answer: [
      {
        text: `**(a) Clean list**\nBill ${twice.no} is counted once. Bill ${thin.no} is ${inr(thin.amount)}. The return of ${inr(back)} is taken off.`,
        tables: [{ head: ['₹', k.a, k.b], rows: [['Sales', num(total(bills.filter((b) => b.line === 0).map((b) => b.amount))), num(total(small))], ['Return', '–', `−${num(back)}`], ['**Net sales**', `**${num(net[0])}**`, `**${num(net[1])}**`]] }],
      },
      {
        text: '**(b) What each line leaves**',
        tables: [{ head: ['₹', k.a, k.b], rows: [['Net sales', num(net[0]), num(net[1])], [`Goods cost (${goods[0]}% and ${goods[1]}%)`, num(net[0] - gross[0]), num(net[1] - gross[1])], [`Sales bills (3 and 4, at ${num(perBill)})`, num(3 * perBill), num(4 * perBill)], ['Return', '–', num(perBack)], ['**Left before rent**', `**${num(left[0])}**`, `**${signed(left[1])}**`]] }],
      },
      { text: `**(c) Profit of the week**\nWith both lines: ${num(left[0])} ${keep ? '+' : '−'} ${num(Math.abs(left[1]))} − ${num(rent)} = **${inr(profit)}**. Without ${k.b}: ${num(left[0])} − ${num(rent)} = **${inr(without)}**.` },
      {
        text: `**(d) Why the dashboard is wrong**\n1. **The data were not clean.** It shows sales of ${inr(raw[0])} and ${inr(raw[1])} instead of ${inr(net[0])} and ${inr(net[1])}. A bill was counted twice, one was a thousand times too small, and the return had the wrong sign.\n2. **All other costs were shared by sales.** ${k.b} has ${num(net[1])} of ${num(net[0] + net[1])} in net sales, but four of the seven sales bills and the return. On the other hand, the rent was shared as well, although it does not depend on ${k.b}.\nIts figure can be rebuilt. Sales of ${inr(raw[1])} leave ${inr(rest)} after goods cost of ${at(goods, 1)}%. All other costs come to 7 × ${num(perBill)} + ${num(perBack)} + ${num(rent)} = ${inr(other)}. By sales, ${num(raw[1])} ÷ ${num(raw[0] + raw[1])} of this is ${inr(share)}. ${num(rest)} − ${num(share)} = ${signed(said[1])}, which is the ${said[1] > 0 ? 'profit' : 'loss'} on the dashboard.`,
      },
      {
        text: `**(e) Advice**\n${keep
          ? `**Keep ${k.b}.** It leaves ${inr(left[1])} a week before rent. Without it, the profit would fall by just this amount, as the rent stays.`
          : `**Give ${k.b} up.** Its own costs are ${inr(-left[1])} a week higher than what its sales leave after goods cost. Without it, the profit rises by this amount, although the rent stays.`} ${fooled ? 'The dashboard would have led to the opposite decision.' : 'The dashboard points in the same direction, but by luck, as its figures are wrong.'} One week is a small sample. ${Math.abs(left[1]) < 3000 ? 'The result is close to nil, so' : 'All the same,'} the same calculation should be made for some more weeks.\nFor the data, the system should refuse a bill number that is already there and warn of amounts that are far from the usual size. Returns need a code of their own. The total of the dashboard should be compared with the ledger each week.`,
      },
    ],
    guide: [
      step(1, 'Clean list: one bill once, one in full rupees, the return taken off'),
      step(1, `Net sales of ${inr(net[0])} and ${inr(net[1])}`),
      step(1, 'Goods cost, bills and return charged to the line that causes them'),
      step(1, `Profit of ${inr(profit)} with both lines and ${inr(without)} with one`),
      step(1, 'Two reasons for the wrong figure: faults in the data, and costs shared by sales'),
      step(1, `Advice to ${keep ? 'keep' : 'give up'} ${k.b}, with the rent left aside`),
      step(1, 'Checks at entry, more weeks, and a comparison with the ledger'),
    ],
    watch: [
      'The number of a bill shows what is entered twice, not the amount.',
      'Rent stays in both cases. It must not decide about one line.',
      `The repeated bill also costs only one bill of ${inr(perBill)}.`,
    ],
  };
}

const build = (rng: Rng): DeskSheet | null => {
  const want = { keep: rng.bool(), fooled: rng.bool(0.6) };
  return drawUntil((r) => draw(r, want), 20000)(rng);
};

function verify(s: DeskSheet): boolean {
  const rows = s.prompt.tables?.[0]?.rows ?? [];
  const thin = grab(s, /Bill (\d+) was entered in thousands/);
  const once = [...new Map(rows.map((r) => [r[0], r])).values()];
  const [first = '', second = ''] = (s.prompt.tables?.[1]?.rows ?? []).map((r) => r[0] ?? '');
  const goods = (s.prompt.tables?.[1]?.rows ?? []).map((r) => Number((r[1] ?? '').replace('%', '')) / 100);
  const value = (r: readonly string[]) => Number(at(r, 3).replace(/,/g, '')) * (Number(r[0]) === thin ? 1000 : 1) * (r[2] === 'return' ? -1 : 1);
  const [bill, back, rent] = [grab(s, /sales bill costs ₹ ([\d,]+)/), grab(s, /each return ₹ ([\d,]+)/), grab(s, /Rent of ₹ ([\d,]+)/)];
  const of = (n: string, g: number) => { const own = once.filter((r) => r[1] === n); const net = total(own.map(value)); return { net, left: Math.round(net * (1 - g) - total(own.map((r) => (r[2] === 'return' ? back : bill)))) }; };
  const [a, b] = [of(first, at(goods, 0)), of(second, at(goods, 1))];
  return agrees(s, { na: a.net, nb: b.net, la: a.left, both: a.left + b.left - rent, one: a.left - rent });
}
export const linesUnit = unitsFor('N18')(1, 'Give a line up because of a dashboard?', 'A list of bills with faults, net sales of two lines, the work that each of them causes, and the profit with and without one', { build, verify });

