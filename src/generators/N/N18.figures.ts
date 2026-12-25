/**
 * N18 figure templates: tables and outputs as programs print them, rows lost and doubled on the way to a clean store,
 * drivers of profit, and totals that mislead. Each `check` starts from the print.
 */
import { table } from '@/content/rich';
import { toDecimals } from '@/engine/math/round';
import type { Template } from '../api';
import { COUNT, PERCENT, RUPEES, computedTextTemplate, count, err, figureTemplate, grab, rupees } from '../C/costing.shared';
import { ONE_PLACE } from '../T/T02.shared';
import { FIRMS, again, at, column, plain, plus, readSigned, sg, total, twoMarks } from './N18.shared';

const pc = (n: number) => `${plain(n)}%`;

// ---------------------------------------------------------------- c2: from raw data to a clean store

const rowsLeft = figureTemplate({
  id: 'N18.rows-that-stay',
  conceptId: 'c2',
  difficulty: 'easy',
  format: COUNT,
  build(rng) {
    const [firm] = rng.pick(FIRMS);
    const n = rng.step(3000, 9000, 10);
    const [twins, tests, gaps] = [rng.step(120, 480, 10), rng.step(20, 90, 5), rng.step(80, 260, 10)];
    const found = rng.step(30, gaps - 30, 10);
    const answer = n - twins - tests - (gaps - found);
    return {
      text: `${firm} joins the order files of its shops into one file of ${count(n)} rows. A check finds ${twins} rows that repeat another row word for word, ${tests} test orders that nobody placed, and ${gaps} orders without an amount. For ${found} of these, the amount is found on the invoice. The others cannot be used. No row belongs to two of the groups. How many rows are left for the analysis?`,
      hints: ['Which of the faulty rows can be repaired?'],
      working: [{ title: 'Left out', text: `${twins} + ${tests} + (${gaps} − ${found}) = ${twins + tests + gaps - found}` }, { title: 'Left', text: `${count(n)} − ${count(twins + tests + gaps - found)} = ${count(answer)}` }],
      explanation: `${count(answer)} rows. Repeats and test orders go, and so do the ${gaps - found} orders whose amount is lost. The ${found} repaired rows stay.`,
      answer,
      errors: [
        err(n - twins - tests - gaps, 'Threw the repaired rows away.', `For ${found} rows, the amount was found. They are complete now.`, true),
        err(n - twins - tests, 'Kept the rows without an amount.', `${gaps - found} orders still have no amount.`),
        err(n - twins - tests - found, 'Left out the repaired rows and kept the others.', 'The rows that were repaired are the ones that can be used.'),
        err(n - 2 * twins - tests - (gaps - found), 'Left out both rows of each pair.', 'Only the repeat goes. The first row is a real order.'),
        err(n - twins - (gaps - found), 'Kept the test orders.', 'Nobody placed them, so they are not sales.'),
      ],
    };
  },
  check: (q) => {
    const [n, twins, tests, gaps, found] = [grab(q, /file of ([\d,]+) rows/), grab(q, /finds (\d+) rows/), grab(q, /word, (\d+) test/), grab(q, /and (\d+) orders without/), grab(q, /For (\d+) of these/)];
    return n - (twins + tests + gaps) + found;
  },
});

const join = figureTemplate({
  id: 'N18.total-after-a-bad-join',
  conceptId: 'c2',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [firm] = rng.pick(FIRMS);
    const sales = Array.from({ length: 5 }, () => rng.step(12_000, 90_000, 1000));
    const times = rng.shuffle([1, 1, 1, 0, rng.pick([2, 3])]);
    const answer = total(sales.map((s, i) => s * at(times, i)));
    const right = total(sales);
    const [lost, many] = [at(sales, times.indexOf(0)), times.findIndex((t) => t > 1)];
    if (new Set(sales).size < 5 || answer === right) return null;
    const extra = (at(times, many) - 1) * at(sales, many);
    return {
      text: `${firm} joins its table of sales with its list of customers, so that each sale gets the town of the customer. The program looks for the customer number in the list and makes one row for each match. A sale without a match drops out. The table shows how often each number stands in the list. Which total of sales will the joined report show?`,
      tables: [table(['Customer', 'Sales (₹)', 'Rows in the list'], sales.map((s, i) => [`C${i + 1}`, count(s), String(at(times, i))]))],
      hints: ['What happens to a sale whose customer stands in the list twice, and to one whose customer is missing?'],
      working: [{ title: 'Each sale once for each match', text: `${sales.map((s, i) => `${count(s)} × ${at(times, i)}`).join(' + ')} = ${rupees(answer)}` }, { title: 'True total', text: `${plus(sales)} = ${rupees(right)}` }],
      explanation: `The report shows ${rupees(answer)}. The sales are really ${rupees(right)}. C${times.indexOf(0) + 1} is lost (${rupees(lost)}), and C${many + 1} is counted ${at(times, many)} times (${rupees(extra)} too much). Compare totals before and after each join.`,
      answer,
      errors: [
        err(right, 'Gave the true total.', 'The report counts a sale once for each match in the list.', true),
        err(right - lost, 'Saw the missing customer only.', `C${many + 1} matches ${at(times, many)} rows, so its sales come up ${at(times, many)} times.`),
        err(right + extra, 'Saw the repeated customer only.', `C${times.indexOf(0) + 1} finds no match and drops out.`),
        err(right - lost - at(sales, many), 'Took the repeated customer out.', 'The program does not notice the repeat. It makes more rows.'),
        err(right - lost + at(times, many) * at(sales, many), 'Counted the repeated customer once too often.', `The true total already has C${many + 1} once.`),
      ],
    };
  },
  check: (q) => (q.prompt.tables?.[0]?.rows ?? []).reduce((s, r) => s + readSigned(r[1]) * readSigned(r[2]), 0),
});

// ---------------------------------------------------------------- c4: what BI software does

const CUBES = [
  { firm: 'Aishani Shoes', a: ['North', 'South'], b: ['sandals', 'boots', 'trainers'] },
  { firm: 'Zubeda Spices', a: ['Shops', 'Online'], b: ['pepper', 'saffron', 'cumin'] },
  { firm: 'Dhriti Sports', a: ['East', 'West'], b: ['bats', 'balls', 'nets'] },
  { firm: 'Jagriti Lights', a: ['Towns', 'Villages'], b: ['bulbs', 'lanterns', 'torches'] },
] as const;
const cell = computedTextTemplate({
  id: 'N18.which-cell-explains-the-change',
  conceptId: 'c4',
  difficulty: 'medium',
  build: (r) => again(r, (rng) => {
    const k = rng.pick(CUBES);
    const names = k.a.flatMap((a) => k.b.map((b) => `${a}, ${b}`));
    const before = names.map(() => rng.step(60, 900, 10));
    const change = names.map(() => rng.step(-60, 60, 10));
    const deep = rng.int(0, 5);
    change[deep] = -rng.step(130, 260, 10);
    const after = before.map((b, i) => b + at(change, i));
    const fall = total(change);
    if (Math.min(...before) < 60 || Math.min(...after) <= 0 || fall > -60 || new Set(before).size < 6) return null;
    const share = before.map((b, i) => at(change, i) / b);
    const steep = share.indexOf(Math.min(...share));
    const small = after.indexOf(Math.min(...after));
    const say = (i: number) => `${at(names, i)}: ${sg(at(change, i))}`;
    const second = change.map((c, i) => [c, i] as const).filter(([, i]) => i !== deep).sort((x, y) => x[0] - y[0])[0]?.[1] ?? 0;
    if (steep === deep || small === deep) return null;
    const rest = change.map((_, i) => i).filter((i) => i !== deep && i !== steep && i !== small);
    return {
      text: `The dashboard of ${k.firm} shows that sales fell by ₹ ${count(-fall)} lakh. A click on the figure opens the table below (₹ lakh). Which cell accounts for the largest part of the fall?`,
      tables: [table(['Cell', 'Last year', 'This year'], names.map((n, i) => [n, count(at(before, i)), count(at(after, i))]))],
      hints: ['The total is in rupees. In which unit must you compare the cells?'],
      working: [{ title: 'Changes', text: names.map((_, i) => say(i)).join('; ') }],
      explanation: `${at(names, deep)} fell by ₹ ${count(-at(change, deep))} lakh, more than any other cell. ${steep !== deep ? `${at(names, steep)} fell by a larger **share** of its own sales, but by fewer rupees.` : ''} Opening a total step by step is called drill-down. It shows where the change sits. Why it happened is the next question.`,
      correct: at(names, deep),
      errors: [
        err(at(names, steep), 'Looked for the largest fall in per cent.', 'A small cell can lose a large share and still matter little for the total.', true),
        ...(small !== steep ? [err(at(names, small), 'Took the smallest cell for the weakest.', 'It was small before as well. The question is about the change.')] : []),
        ...(second !== steep && second !== small ? [err(at(names, second), 'Overlooked a larger fall.', `${at(names, deep)} fell by more.`)] : []),
        ...rest.filter((i) => i !== second).map((i) => err(at(names, i), 'Chose a cell that hardly moved the total.', `${at(names, deep)} fell by more.`)),
      ],
    };
  }),
  check: (q) => {
    const rows = q.prompt.tables?.[0]?.rows ?? [];
    const best = [...rows].sort((x, y) => (readSigned(x[2]) - readSigned(x[1])) - (readSigned(y[2]) - readSigned(y[1])))[0] ?? [];
    return best[0] ?? '';
  },
});

// ---------------------------------------------------------------- c5: types of financial analytics

const volume = figureTemplate({
  id: 'N18.did-price-or-volume-grow',
  conceptId: 'c5',
  difficulty: 'medium',
  format: PERCENT,
  build(rng) {
    const [firm, goods] = rng.pick(FIRMS);
    const [p, v] = [rng.pick([4, 8, 10, 20]), rng.step(4, 40, 0.5)];
    const g = p + v + (p * v) / 100;
    if (p === v) return null;
    return {
      text: `A growth report of ${firm} says that sales of ${goods} in rupees went up by ${pc(g)} in a year. In the same year, all prices were raised by ${p}%. By how many per cent did the number of pieces sold go up?`,
      hints: ['Sales = price × number. What happens to the growth factors?'],
      working: [{ title: 'Factors', text: `${plain(1 + g / 100, 4)} = ${plain(1 + p / 100, 2)} × factor of the number` }, { title: 'Number', text: `${plain(1 + g / 100, 4)} ÷ ${plain(1 + p / 100, 2)} = ${plain(1 + v / 100, 3)}, so + ${plain(v)}%` }],
      explanation: `The number grew by ${plain(v)}%. The rest of the ${pc(g)} comes from the price. A growth analysis must part the two, as a rise in price alone brings no new customers.`,
      answer: v,
      errors: [
        err(g - p, 'Took one percentage off the other.', `The higher price also applies to the additional pieces. So divide the factors.`, true),
        err(g, 'Took the growth in rupees for the growth in pieces.', `A part of it is the price, which is ${p}% higher.`),
        err(g + p, 'Added the rise in price.', 'The growth in rupees already contains the price.'),
        err(((1 + g / 100) * (1 + p / 100) - 1) * 100, 'Multiplied by the price factor.', 'Sales in rupees are divided by the price to get the number.'),
        err(g / 2, 'Shared the growth evenly.', 'Nothing says that price and number grew alike.'),
      ],
    };
  },
  check: (q) => ((100 + grab(q, /went up by ([\d.]+)%/)) / (100 + grab(q, /raised by (\d+)%/)) - 1) * 100,
});

const driver = computedTextTemplate({
  id: 'N18.which-driver-moves-the-profit',
  conceptId: 'c5',
  difficulty: 'complex',
  build(rng) {
    const [firm] = rng.pick(FIRMS);
    const n = rng.step(2000, 9000, 500);
    const price = rng.step(200, 600, 20);
    const cost = rng.step(Math.round(price * 0.02) * 20, Math.round(price * 0.035) * 20, 10);
    const fixed = rng.step(200_000, 900_000, 20_000);
    if (n * (price - cost) - fixed < 50_000) return null;
    const step = [rng.int(1, 2), rng.int(2, 8), rng.int(2, 6), rng.int(5, 20)] as const;
    const names = ['Price', 'Number sold', 'Variable cost', 'Fixed cost'] as const;
    const gains = [(n * price * step[0]) / 100, (n * (price - cost) * step[1]) / 100, (n * cost * step[2]) / 100, (fixed * step[3]) / 100];
    const best = gains.indexOf(Math.max(...gains));
    const sorted = [...gains].sort((x, y) => y - x);
    if (!gains.every(Number.isInteger) || at(sorted, 0) < 1.08 * at(sorted, 1)) return null;
    const say = (i: number): string => names[i as 0];
    // The trap: more pieces at the full price, as if they cost nothing.
    const naive = (n * price * step[1]) / 100;
    const rest = [0, 1, 2, 3].filter((i) => i !== best);
    const big = step.indexOf(Math.max(...step));
    return {
      text: `${firm} sells ${count(n)} pieces a year at ${rupees(price)}. The variable cost of a piece is ${rupees(cost)}, and the fixed costs are ${rupees(fixed)}. The managers think that next year they can reach **one** of the changes in the table, while all else stays the same. Which one adds most to the profit?`,
      tables: [table(['Driver', 'Possible change'], [['Price', `+ ${step[0]}%`], ['Number sold', `+ ${step[1]}%`], ['Variable cost of a piece', `− ${step[2]}%`], ['Fixed cost', `− ${step[3]}%`]])],
      hints: ['On which amount does each per cent work?'],
      working: [
        { title: 'Price', text: `${step[0]}% of ${count(n)} × ${rupees(price)} = ${rupees(gains[0] as number)}` },
        { title: 'Number', text: `${step[1]}% of ${count(n)} × (${rupees(price)} − ${rupees(cost)}) = ${rupees(gains[1] as number)}` },
        { title: 'Variable cost', text: `${step[2]}% of ${count(n)} × ${rupees(cost)} = ${rupees(gains[2] as number)}` },
        { title: 'Fixed cost', text: `${step[3]}% of ${rupees(fixed)} = ${rupees(gains[3] as number)}` },
      ],
      explanation: `${names[best as 0]}, with ${rupees(at(gains, best))} more profit. This is what an analysis of value drivers does: it changes one driver at a time and ranks the effects. The size of the per cent alone says nothing.`,
      correct: say(best),
      errors: [
        ...rest.map((i, j) =>
          i === 1 && naive > at(gains, best)
            ? err(say(i), 'Counted the additional pieces at the full price.', `Each additional piece also costs ${rupees(cost)}. So the number adds ${rupees(at(gains, i))}, and the ${say(best).toLowerCase()} adds ${rupees(at(gains, best))}.`, j === 0 || undefined)
            : err(say(i), i === big ? 'Followed the largest per cent.' : 'Chose a driver with a smaller effect.', `It adds ${rupees(at(gains, i))}. The ${say(best).toLowerCase()} adds ${rupees(at(gains, best))}.`, j === 0 || undefined),
        ),
      ],
    };
  },
  check: (q) => {
    const [n, p, c, f] = [grab(q, /sells ([\d,]+) pieces/), grab(q, /year at ₹ ([\d,]+)/), grab(q, /piece is ₹ ([\d,]+)/), grab(q, /costs are ₹ ([\d,]+)/)];
    const s = column(q).map((x) => x / 100) as [number, number, number, number];
    const profit = (a: number, b: number, v: number, x: number) => n * (1 + b) * (p * (1 + a) - c * (1 + v)) - f * (1 + x);
    const now = profit(0, 0, 0, 0);
    const all = [['Price', profit(s[0], 0, 0, 0)], ['Number sold', profit(0, s[1], 0, 0)], ['Variable cost', profit(0, 0, s[2], 0)], ['Fixed cost', profit(0, 0, 0, s[3])]] as [string, number][];
    const best = all.sort((x, y) => y[1] - x[1])[0] as [string, number];
    return best[1] > now ? best[0] : '';
  },
});

const product = figureTemplate({
  id: 'N18.profit-after-the-hidden-work',
  conceptId: 'c5',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [firm] = rng.pick(FIRMS);
    const make = (big: boolean) => {
      const sales = rng.step(big ? 500 : 200, big ? 900 : 400, 20) * 1000;
      return { sales, direct: (sales * rng.int(50, 65)) / 100, orders: rng.step(big ? 40 : 300, big ? 120 : 700, 10), returns: rng.step(big ? 5 : 40, big ? 25 : 90, 5) };
    };
    const [a, b] = [make(true), make(false)];
    const [perOrder, perReturn] = [rng.step(60, 180, 10), rng.step(150, 400, 10)];
    const pool = (a.orders + b.orders) * perOrder + (a.returns + b.returns) * perReturn;
    const after = (x: typeof a) => x.sales - x.direct - x.orders * perOrder - x.returns * perReturn;
    const pick = rng.pick([0, 1]);
    const x = pick === 0 ? a : b;
    const bySales = x.sales - x.direct - (pool * x.sales) / (a.sales + b.sales);
    const answer = after(x);
    if (answer < 5000 || bySales <= 0) return null;
    const name = pick === 0 ? 'Standard' : 'Special';
    return {
      text: `Until now, ${firm} shared the cost of orders and returns over its two lines by sales. A new report takes the real numbers from the order system. Each order costs ${rupees(perOrder)}, and each return ${rupees(perReturn)}. Which profit does the new report show for the line **${name}**?`,
      tables: [table(['For the year', 'Standard', 'Special'], [['Sales (₹)', count(a.sales), count(b.sales)], ['Direct cost (₹)', count(a.direct), count(b.direct)], ['Orders', String(a.orders), String(b.orders)], ['Returns', String(a.returns), String(b.returns)]])],
      hints: ['Leave out the other line. What does this line itself cause?'],
      working: [{ title: 'After direct cost', text: `${count(x.sales)} − ${count(x.direct)} = ${rupees(x.sales - x.direct)}` }, { title: 'Orders and returns', text: `${x.orders} × ${rupees(perOrder)} + ${x.returns} × ${rupees(perReturn)} = ${rupees(x.orders * perOrder + x.returns * perReturn)}` }, { title: 'Profit', text: rupees(answer) }],
      explanation: `${rupees(answer)}. Shared by sales, the line would have shown ${rupees(Math.round(bySales))}. ${answer > bySales ? 'It was charged with work that the other line causes.' : 'Many small orders and returns stayed hidden behind the common rate.'}`,
      answer,
      errors: [
        err(bySales, 'Shared the cost by sales.', 'The new report charges each line with its own orders and returns.', true),
        err(x.sales - x.direct, 'Stopped after the direct cost.', 'Orders and returns cost money as well.'),
        err(x.sales - x.direct - x.orders * perOrder, 'Left out the returns.', `${x.returns} returns cost ${rupees(perReturn)} each.`),
        err(x.sales - x.direct - pool / 2, 'Shared the cost in halves.', 'The two lines do not cause the same number of orders and returns.'),
        err(x.sales - x.direct - (pool * x.orders) / (a.orders + b.orders), 'Shared all of it by orders.', 'Returns have a number and a cost of their own.'),
      ],
    };
  },
  check: (q) => {
    const c = q.prompt.text.includes('**Standard**') ? 1 : 2;
    const [s, d, o, r] = column(q, c) as [number, number, number, number];
    return s - d - o * grab(q, /order costs ₹ ([\d,]+)/) - r * grab(q, /each return ₹ ([\d,]+)/);
  },
});

// ---------------------------------------------------------------- c6: reading output

const pivot = figureTemplate({
  id: 'N18.amount-behind-a-share',
  conceptId: 'c6',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const [firm] = rng.pick(FIRMS);
    const shops = rng.shuffle(['Fort', 'Station', 'Market', 'Lake']).slice(0, 3);
    const sums = shops.map(() => rng.step(200, 900, 20) * 1000);
    const shares = shops.map(() => { const [c, u] = [rng.step(15, 45, 5), rng.step(20, 40, 5)]; return [c, u, 100 - c - u]; });
    const [r, c] = [rng.int(0, 2), rng.int(0, 2)];
    const heads = ['Cash', 'UPI', 'Card'];
    const [sum, share] = [at(sums, r), at(at(shares, r), c)];
    const all = total(sums);
    if (new Set(at(shares, r)).size < 3 || new Set(sums).size < 3) return null;
    const down = total(shares.map((x) => at(x, c)));
    return {
      text: `A pivot table of ${firm} shows the sales of three shops by the way of payment. The cells are set to “per cent of the row total”. How much did the shop at the ${at(shops, r)} take by ${at(heads, c)}?`,
      tables: [table(['Shop', ...heads, 'Row total (₹)'], shops.map((x, i) => [x, ...at(shares, i).map((v) => `${v}%`), count(at(sums, i))]))],
      hints: ['Per cent of what? The setting says it.'],
      working: [{ title: 'Share of the row', text: `${share}% × ${rupees(sum)} = ${rupees((share * sum) / 100)}` }],
      explanation: `${rupees((share * sum) / 100)}. In this setting, each row adds up to 100%. Before you use a percentage from a pivot table, find out what the 100% are.`,
      answer: (share * sum) / 100,
      errors: [
        err((share * all) / 100, 'Took the share of all three shops.', `The cells are shares of the row, and the row of ${at(shops, r)} has ${rupees(sum)}.`, true),
        err((sum * share) / down, 'Took the column for the whole.', 'The columns do not add up to 100% here.'),
        err((at(at(shares, r), (c + 1) % 3) * sum) / 100, 'Read the next column.', `The question asks for ${at(heads, c)}.`),
        err((share * at(sums, (r + 1) % 3)) / 100, 'Took the total of another shop.', `The row of ${at(shops, r)} has its own total.`),
        err(sum / 3, 'Shared the row evenly.', 'The three ways of payment have different shares.'),
      ],
    };
  },
  check: (q) => {
    const [, shop = '', way = ''] = /shop at the (\w+) take by (\w+)\?/.exec(q.prompt.text) ?? [];
    const t = q.prompt.tables?.[0];
    const row = t?.rows.find((r) => r[0] === shop);
    return (readSigned(row?.[t?.head.indexOf(way) ?? 0]) * readSigned(row?.[4])) / 100;
  },
});

const OUTPUTS = [
  { firm: 'Meghana Kitchens', y: 'sales of a shop in a week, in pieces', x: ['Visitors', 'Rainy days'], b0: [40, 120, 5], b1: [2, 9, 0.5], b2: [-12, -4, 0.5], v1: [100, 300, 10], v2: [1, 5, 1] },
  { firm: 'Nirupama Books', y: 'hours that a stocktaking takes', x: ['Shelves', 'Helpers'], b0: [20, 60, 2], b1: [0.5, 2.5, 0.5], b2: [-6, -2, 0.5], v1: [40, 120, 10], v2: [2, 6, 1] },
  { firm: 'Bindiya Gifts', y: 'parcels in a day', x: ['Orders by phone', 'Days to the festival'], b0: [100, 200, 10], b1: [1.5, 4, 0.5], b2: [-3, -0.5, 0.5], v1: [60, 200, 10], v2: [4, 30, 2] },
] as const;
const output = figureTemplate({
  id: 'N18.forecast-from-a-printed-output',
  conceptId: 'c6',
  difficulty: 'medium',
  format: ONE_PLACE,
  build(rng) {
    const k = rng.pick(OUTPUTS);
    const [b0, b1, b2, v1, v2] = [k.b0, k.b1, k.b2, k.v1, k.v2].map(([lo, hi, by]) => rng.step(lo, hi, by)) as [number, number, number, number, number];
    const answer = b0 + b1 * v1 + b2 * v2;
    const errors = [b0 / rng.int(3, 9), b1 / rng.int(3, 12), -b2 / rng.int(2, 5)].map((e) => Math.round(e * 100) / 100) as [number, number, number];
    const ts = [b0 / errors[0], b1 / errors[1], b2 / errors[2]].map((t) => Math.round(t * 100) / 100) as [number, number, number];
    if (answer < 10 || Math.min(...errors) < 0.05) return null;
    const d2 = (n: number) => (n < 0 ? `−${toDecimals(-n, 2)}` : toDecimals(n, 2));
    return {
      text: `A program has fitted a regression for ${k.firm}: the ${k.y}. The table shows a part of its output. What does it give for ${v1} (${k.x[0].toLowerCase()}) and ${v2} (${k.x[1].toLowerCase()})?`,
      tables: [table(['Term', 'Coefficient', 'Standard error', 't Stat'], [['Intercept', ...[b0, errors[0], ts[0]].map(d2)], [k.x[0], ...[b1, errors[1], ts[1]].map(d2)], [k.x[1], ...[b2, errors[2], ts[2]].map(d2)]])],
      conventions: ['One decimal place.'],
      hints: ['Which column holds the equation? What does the other column with the largest figures say?'],
      working: [{ title: 'Equation', text: `${plain(b0)} + ${plain(b1)} × ${v1} − ${plain(-b2)} × ${v2} = ${toDecimals(answer, 1)}` }],
      explanation: `${toDecimals(answer, 1)}. The coefficients are the equation, and the intercept is its constant. The standard error shows how unsure a coefficient is. The t Stat is the coefficient divided by its standard error.`,
      answer,
      errors: [
        err(b0 + b1 * v1 - b2 * v2, 'Lost the minus sign.', `Each step of “${k.x[1].toLowerCase()}” lowers the result.`, true),
        err(b1 * v1 + b2 * v2, 'Left out the intercept.', 'The intercept is the constant of the equation.'),
        err(b0 + b1 * v2 + b2 * v1, 'Exchanged the two causes.', 'Each value belongs to the row with its name.'),
        err(b0 + b1 * v1, 'Left out the second cause.', `The row “${k.x[1]}” is a part of the equation.`),
        err(b0 + b1 + b2, 'Added the coefficients only.', 'Each must be multiplied by the value of its cause.'),
      ].filter((e) => (e.value as number) > 0),
    };
  },
  check: (q) => {
    const [b0, b1, b2] = column(q) as [number, number, number];
    return b0 + b1 * grab(q, /give for (\d+)/) + b2 * grab(q, /and (\d+) \(/);
  },
});

const running = computedTextTemplate({
  id: 'N18.a-line-that-only-climbs',
  conceptId: 'c6',
  difficulty: 'medium',
  build(rng) {
    const [firm] = rng.pick(FIRMS);
    const months = ['April', 'May', 'June', 'July', 'August'];
    const sold = again(rng, (r) => { const xs = months.map(() => r.step(60, 240, 5)); return new Set(xs).size === 5 ? xs : null; });
    if (!sold) return null;
    const run = sold.map((_, i) => total(sold.slice(0, i + 1)));
    const m = rng.int(2, 4);
    const change = at(sold, m) - at(sold, m - 1);
    if (Math.abs(change) < 15) return null;
    const say = (n: number) => `${n > 0 ? 'Up' : 'Down'} by ₹ ${count(Math.abs(n))} lakh`;
    const before = at(sold, m - 1) - at(sold, m - 2);
    return {
      text: `A chart on the dashboard of ${firm} is called “Sales, year to date”. It climbs from month to month, and the manager is pleased. The table shows its points. How did the sales of ${at(months, m)} alone compare with those of ${at(months, m - 1)}?`,
      tables: [table(['Up to the end of', 'Sales, year to date (₹ lakh)'], months.slice(0, m + 1).map((x, i) => [x, count(at(run, i))]))],
      hints: ['What does each point contain besides its own month?'],
      working: [{ title: at(months, m - 1), text: `${count(at(run, m - 1))} − ${count(at(run, m - 2))} = ${at(sold, m - 1)}` }, { title: at(months, m), text: `${count(at(run, m))} − ${count(at(run, m - 1))} = ${at(sold, m)}` }, { title: 'Change', text: sg(change) }],
      explanation: `${say(change)}: ${at(sold, m)} after ${at(sold, m - 1)}. A line of running totals climbs as long as anything is sold at all. ${change < 0 ? 'Here it hides a weaker month.' : 'So its climbing proves nothing, although this month was in fact better.'}`,
      correct: say(change),
      errors: [
        err(say(at(sold, m)), 'Took the sales of the month for the change.', 'The step between two points is the whole month, not its change.', true),
        err(say(-change), 'Turned the direction round.', 'Compare the two last steps of the line.'),
        err(say(before), 'Looked one month too early.', `The question compares ${at(months, m)} with ${at(months, m - 1)}.`),
        err(say(at(run, m)), 'Took the last point for the change.', 'It holds all months since April.'),
      ],
    };
  },
  check: (q) => {
    const r = column(q);
    const n = r.length;
    const c = at(r, n - 1) - 2 * at(r, n - 2) + at(r, n - 3);
    return `${c > 0 ? 'Up' : 'Down'} by ₹ ${count(Math.abs(c))} lakh`;
  },
});

// ---------------------------------------------------------------- c7: wrong conclusions

const asked = figureTemplate({
  id: 'N18.who-has-really-said-so',
  conceptId: 'c7',
  difficulty: 'easy',
  format: PERCENT,
  build(rng) {
    const [firm] = rng.pick(FIRMS);
    const all = rng.step(2000, 9000, 500);
    const back = rng.pick([4, 5, 6, 8, 10, 12, 15]);
    const good = rng.step(60, 95, 5);
    const n = (all * back) / 100;
    const yes = (n * good) / 100;
    if (!Number.isInteger(n) || !Number.isInteger(yes)) return null;
    return {
      text: `${firm} sent a short survey to all its ${count(all)} buyers. ${count(n)} of them answered, and ${count(yes)} of these were satisfied. The dashboard now says: “${good}% of our buyers are satisfied.” Which share of all buyers has really said so?`,
      hints: ['What are the 100%?'],
      working: [{ title: 'Share of all buyers', text: `${count(yes)} ÷ ${count(all)} = ${pc((back * good) / 100)}` }],
      explanation: `Only ${pc((back * good) / 100)} have said so. Of the other buyers, ${count(all - n)} did not answer at all. Those who answer are often very pleased or very angry, so the ${good}% must not be carried over to all.`,
      answer: (back * good) / 100,
      errors: [
        err(good, 'Took the figure of the dashboard.', `${good}% is the share of those who answered.`, true),
        err(back, 'Gave the share of buyers who answered.', 'Not all who answered were satisfied.'),
        err((back * (100 - good)) / 100, 'Gave the buyers who were not satisfied.', 'The question asks for those who were.'),
        err(100 - back, 'Gave the buyers who did not answer.', 'They have said nothing, neither good nor bad.'),
        err((good * (100 - back)) / 100, 'Carried the good share over to the silent buyers.', 'Nobody knows what they think.'),
      ],
    };
  },
  check: (q) => (100 * grab(q, /and ([\d,]+) of these/)) / grab(q, /all its ([\d,]+)/),
});

const whole = figureTemplate({
  id: 'N18.average-of-the-averages',
  conceptId: 'c7',
  difficulty: 'medium',
  format: ONE_PLACE,
  build(rng) {
    const [firm] = rng.pick(FIRMS);
    const sales = [rng.step(400, 900, 50), rng.step(100, 300, 25), rng.step(50, 200, 25)];
    const margin = [rng.int(5, 14), rng.int(16, 28), rng.int(24, 40)];
    if (rng.bool()) margin.reverse();
    const poor = at(margin, 0) < at(margin, 2);
    const order = rng.shuffle([0, 1, 2]);
    const profit = sales.map((s, i) => (s * at(margin, i)) / 100);
    const answer = (100 * total(profit)) / total(sales);
    const mean = total(margin) / 3;
    if (Math.abs(answer - mean) < 2 || Math.abs(answer * 10 - Math.floor(answer * 10) - 0.5) < 0.05) return null;
    const shops = ['Head shop', 'Airport', 'Online'];
    return {
      text: `A dashboard of ${firm} shows the profit margin of three branches and below them their average, ${toDecimals(mean, 1)}%. What is the margin of the whole firm, in per cent of its sales?`,
      tables: [table(['Branch', 'Sales (₹ lakh)', 'Margin'], order.map((i) => [at(shops, i), count(at(sales, i)), `${at(margin, i)}%`]))],
      conventions: ['One decimal place.'],
      hints: ['How much profit does each branch really bring?'],
      working: [{ title: 'Profits', text: `${order.map((i) => plain(at(profit, i))).join(' + ')} = ${plain(total(profit))}` }, { title: 'Margin', text: `${plain(total(profit))} ÷ ${count(total(sales))} = ${toDecimals(answer, 1)}%` }],
      explanation: `${toDecimals(answer, 1)}%. The dashboard gives all branches the same weight. The branch with most sales has the ${poor ? 'lowest' : 'highest'} margin, so the simple average looks too ${poor ? 'good' : 'poor'}.`,
      answer,
      errors: [
        err(mean, 'Took the average of the three margins.', 'The branches are not of the same size.', true),
        err(at(margin, 1), 'Took the margin in the middle.', 'The margin of the firm depends on the sales behind each margin.'),
        err(at(margin, 0), 'Took the margin of the largest branch.', 'The two others belong to the firm as well.'),
        err((100 * total(profit)) / at(sales, 0), 'Divided by the sales of one branch.', 'Profit of all branches belongs to sales of all branches.'),
        err((at(margin, 0) + at(margin, 2)) / 2, 'Took the middle between lowest and highest.', 'This gives no weight to the sales either.'),
      ],
    };
  },
  check: (q) => {
    const [s, m] = [column(q, 1), column(q, 2)];
    return s.reduce((a, x, i) => a + x * at(m, i), 0) / total(s);
  },
});

const mix = computedTextTemplate({
  id: 'N18.both-better-and-all-worse',
  conceptId: 'c7',
  difficulty: 'complex',
  build(rng) {
    const [firm] = rng.pick(FIRMS);
    const [high, low] = [rng.int(26, 40), rng.int(8, 16)];
    const [upH, upL] = [rng.int(1, 3), rng.int(1, 3)];
    const [s0, s1] = [rng.step(30, 80, 10), rng.step(30, 80, 10)];
    if (Math.abs(s0 - s1) < 20) return null;
    const sizes = [rng.pick([400, 500, 600, 800]), rng.pick([500, 600, 800, 1000])] as const;
    const of = (h: number, l: number, share: number) => (h * share + l * (100 - share)) / 100;
    const [m0, m1] = [of(high, low, s0), of(high + upH, low + upL, s1)];
    const d = Math.round((m1 - m0) * 10) / 10;
    if (Math.abs(d) < 1) return null;
    const say = (x: number) => `${x > 0 ? 'Up' : 'Down'} by ${toDecimals(Math.abs(x), 1)} points`;
    // What the better margins bring with the old shares, and what the new shares bring on top.
    const better = of(high + upH, low + upL, s0) - m0;
    const shift = m1 - m0 - better;
    const moved = `from ${s0}% to ${s1}% of sales`;
    const amount = (size: number, share: number) => count((size * share) / 100);
    return {
      text: `${firm} sells own brands and other brands. The report is proud: “The margin has risen in both lines.” How has the margin of the whole firm changed, in percentage points?`,
      tables: [table(['Line', 'Last year: sales (₹ lakh)', 'Last year: margin', 'This year: sales (₹ lakh)', 'This year: margin'], [['Own brands', amount(sizes[0], s0), `${high}%`, amount(sizes[1], s1), `${high + upH}%`], ['Other brands', amount(sizes[0], 100 - s0), `${low}%`, amount(sizes[1], 100 - s1), `${low + upL}%`]])],
      conventions: ['One decimal place.'],
      hints: ['Work out the profit of the whole firm in both years.'],
      working: [{ title: 'Last year', text: `(${amount(sizes[0], s0)} × ${high}% + ${amount(sizes[0], 100 - s0)} × ${low}%) ÷ ${count(sizes[0])} = ${plain(m0)}%` }, { title: 'This year', text: `(${amount(sizes[1], s1)} × ${high + upH}% + ${amount(sizes[1], 100 - s1)} × ${low + upL}%) ÷ ${count(sizes[1])} = ${plain(m1)}%` }],
      explanation: `${say(d)}: from ${plain(m0)}% to ${plain(m1)}%. ${d < 0 ? `Both lines are better, and yet the firm is worse, as the share of own brands with their high margin fell ${moved}.` : shift < 0 ? `The better margins count for more than the mix here: the share of own brands with their high margin fell ${moved}, and this took ${toDecimals(-shift, 1)} points away.` : `The better margins alone would have brought ${toDecimals(better, 1)} points. The other ${toDecimals(shift, 1)} come from the mix: own brands with their high margin went ${moved}.`} Look at the parts and at their weights.`,
      correct: say(d),
      errors: [
        err(say((upH + upL) / 2), 'Took the average of both rises.', 'The weights of the two lines have changed as well.', true),
        err(say(of(high + upH, low + upL, s0) - m0), 'Kept the mix of last year.', `Own brands had ${s0}% of sales last year and have ${s1}% now.`),
        err(say(-d), 'Turned the direction round.', 'Last year comes first.'),
        err(say(of(high, low, s1) - m0 || 0.1), 'Kept the margins of last year.', 'The margins have risen too.'),
      ],
    };
  },
  check: (q) => {
    const c = [1, 2, 3, 4].map((i) => column(q, i)) as [number[], number[], number[], number[]];
    const m = (s: number[], g: number[]) => (at(s, 0) * at(g, 0) + at(s, 1) * at(g, 1)) / total(s);
    const d = m(c[2], c[3]) - m(c[0], c[1]);
    return `${d > 0 ? 'Up' : 'Down'} by ${toDecimals(Math.round(Math.abs(d) * 10) / 10, 1)} points`;
  },
});

export const figureTemplates: Template[] = [rowsLeft, join, cell, volume, driver, product, pivot, output, running, asked, whole, mix].map((t) => twoMarks(t as Template));
