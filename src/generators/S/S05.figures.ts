/**
 * S05 figure templates: economic profit (c1), EVA of a centre and of the firm (c3, c4), the change of EVA in effects
 * (c5), capital tied up in daily work (c6) and capital shared among plans (c7). Each `check` works from the printed question.
 */
import { table } from '@/content/rich';
import { eva } from '@/engine/costing/divisions';
import { isWhole } from '@/engine/math/money';
import { choicesWithin, evaChange, shareByUse, type Choice, type Plan } from '@/engine/operations/valuecentres';
import type { Template } from '../api';
import { PERCENT, RUPEES, amounts, figureTemplate, grab, percents, pickFirm, rupees, val } from '../C/costing.shared';
import { atTwoMarks, computedTextTemplate, err } from './S01.kit';

const LAKH = 1_00_000;
const metres = (x: number) => x.toLocaleString('en-IN');
const whole = (...xs: number[]) => xs.every((x) => isWhole(x) && x > 0);

// ---------------------------------------------------------------- c1

const economic = figureTemplate({
  id: 'S05.economic-profit-of-a-firm',
  conceptId: 'c1',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const r = rng.int(8, 16);
    const capital = rng.step(10 * LAKH, 80 * LAKH, 5 * LAKH);
    const normal = (capital * r) / 100;
    const pure = Math.round((normal * rng.pick([0.3, 0.6, 1.4, 1.7, 2, 2.4])) / 5000) * 5000;
    const profit = normal + pure;
    if (!whole(normal, pure) || pure === normal) return null;
    return {
      text: `${pickFirm(rng)} works without loans. Its owners have put ${rupees(capital)} into it. At the same risk they could earn ${r}% a year elsewhere. The accounts show a profit after tax of ${rupees(profit)} for the year. What is the economic profit?`,
      conventions: ['The owners’ capital did not change during the year.'],
      hints: ['How much of the profit is only the normal return on the capital?'],
      working: [
        { title: 'Normal return', text: `${r}% of ${rupees(capital)} = ${rupees(normal)}` },
        { title: 'Economic profit', text: `${rupees(profit)} − ${rupees(normal)} = ${rupees(pure)}` },
      ],
      explanation: `${rupees(normal)} of the profit is what the capital could have earned elsewhere. Only the rest is a pure surplus.`,
      answer: eva(profit, capital, r),
      errors: [
        err(profit, 'Took the accounting profit for the economic one.', 'It still contains the normal return on the capital.', true),
        err(normal, 'Gave the normal return.', 'This part has to be taken off the profit.'),
        err(profit + normal, 'Added the normal return.', 'The capital has a cost, so the return is taken off.'),
        err((profit * (100 - r)) / 100, 'Took the percentage off the profit.', 'The rate applies to the capital and not to the profit.'),
      ],
    };
  },
  check(q) {
    const [c = NaN, p = NaN] = amounts(q);
    return p - (c * (percents(q)[0] ?? NaN)) / 100;
  },
});

const normalRate = figureTemplate({
  id: 'S05.normal-return-behind-two-profits',
  conceptId: 'c1',
  difficulty: 'medium',
  format: PERCENT,
  build(rng) {
    const r = rng.int(8, 16);
    const gap = rng.pick([3, 4, 5, 6, 18, 20, 22]);
    const capital = rng.step(20 * LAKH, 90 * LAKH, 5 * LAKH);
    const pure = (capital * gap) / 100;
    const profit = (capital * (r + gap)) / 100;
    return {
      text: `For the same year, ${pickFirm(rng)} reports an accounting profit after tax of ${rupees(profit)} and an economic profit of ${rupees(pure)}. It has no loans, and the owners’ capital is ${rupees(capital)}. Which normal rate of return on capital has been assumed?`,
      hints: ['What lies between the two profits?'],
      working: [
        { title: 'Normal return', text: `${rupees(profit)} − ${rupees(pure)} = ${rupees(profit - pure)}` },
        { title: 'As a rate', text: `${rupees(profit - pure)} ÷ ${rupees(capital)} = ${r}%` },
      ],
      explanation: `The two profits differ by the normal return on capital, which is ${r}% of ${rupees(capital)}.`,
      answer: r,
      errors: [
        err(r + gap, 'Divided the whole accounting profit by the capital.', 'This rate contains the surplus as well.', true),
        err(gap, 'Divided the economic profit by the capital.', 'This is the surplus above the normal return.'),
        err(r + 2 * gap, 'Added the two profits.', 'The economic profit is a part of the accounting profit.'),
        err((100 * (profit - pure)) / profit, 'Divided by the profit.', 'A rate of return is measured on the capital.'),
      ],
    };
  },
  check(q) {
    const [p = NaN, e = NaN, c = NaN] = amounts(q);
    return (100 * (p - e)) / c;
  },
});

// ---------------------------------------------------------------- c3

const manager = figureTemplate({
  id: 'S05.eva-that-the-manager-controls',
  conceptId: 'c3',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [k, t] = [rng.pick([10, 12, 15]), rng.pick([20, 25, 30])];
    const contribution = rng.step(30 * LAKH, 70 * LAKH, 1 * LAKH);
    const own = rng.step(6 * LAKH, 20 * LAKH, 1 * LAKH);
    const head = rng.step(2 * LAKH, 8 * LAKH, 1 * LAKH);
    const capital = rng.step(40 * LAKH, 120 * LAKH, 10 * LAKH);
    const building = rng.step(10 * LAKH, 40 * LAKH, 10 * LAKH);
    const after = (x: number) => (x * (100 - t)) / 100;
    const answer = eva(after(contribution - own), capital, k);
    if (!whole(answer, after(head), after(contribution - own)) || answer < LAKH || answer > 25 * LAKH) return null;
    return {
      text: `The head of a division of ${pickFirm(rng)} decides on prices, on the costs of the division, and on its machines and stocks. The head office alone decides on its own costs and on the building. Capital costs ${k}% a year, and income tax is ${t}%. What is the economic value added (EVA) by which the **head of the division** should be judged?`,
      tables: [table(['Particulars', 'Amount'], [
        ['Contribution of the division', rupees(contribution)],
        ['Fixed costs decided in the division', rupees(own)],
        ['Share of head office costs', rupees(head)],
        ['Machines and stocks of the division', rupees(capital)],
        ['Building assigned by the head office', rupees(building)],
      ])],
      conventions: ['Take tax at the given rate on the profit by which the head of the division is judged.', 'Judge a manager only by what the manager can influence.'],
      hints: ['Which cost and which part of the capital are not for this manager to decide?'],
      working: [
        { title: 'Controllable profit before tax', text: `${rupees(contribution)} − ${rupees(own)} = ${rupees(contribution - own)}` },
        { title: 'After tax', text: `${100 - t}% of ${rupees(contribution - own)} = ${rupees(after(contribution - own))}` },
        { title: 'Capital charge', text: `${k}% of ${rupees(capital)} = ${rupees((capital * k) / 100)}` },
        { title: 'EVA', text: `${rupees(after(contribution - own))} − ${rupees((capital * k) / 100)} = ${rupees(answer)}` },
      ],
      explanation: 'Neither the head office costs nor the building can be influenced by the head of the division, so both stay out of this figure.',
      answer,
      errors: [
        err(eva(after(contribution - own - head), capital + building, k), 'Charged everything that is connected with the division.', 'This judges the division as an investment and not its manager, who decides neither on head office costs nor on the building.', true),
        err(eva(after(contribution - own - head), capital, k), 'Took off the share of head office costs.', 'The manager has no say in them.'),
        err(eva(after(contribution - own), capital + building, k), 'Charged for the building.', 'The head office alone decides on it.'),
        err(eva(contribution - own, capital, k), 'Left out income tax.', 'EVA starts from the profit after tax.'),
        err(after(contribution - own), 'Forgot the charge for capital.', 'The machines and stocks have to earn their cost.'),
        err(after(contribution - own - (capital * k) / 100), 'Took tax off after the charge for capital.', 'The charge is taken off the profit after tax.'),
      ],
    };
  },
  check(q) {
    const [k = NaN, t = NaN] = percents(q);
    return ((val(q, 'Contribution of the division') - val(q, 'Fixed costs decided in the division')) * (100 - t) - val(q, 'Machines and stocks of the division') * k) / 100;
  },
});

// ---------------------------------------------------------------- c4

const wholeFirm = figureTemplate({
  id: 'S05.from-the-centres-to-the-firm',
  conceptId: 'c4',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const k = rng.pick([10, 12, 15]);
    const parts = [rng.step(6 * LAKH, 20 * LAKH, LAKH), rng.step(4 * LAKH, 12 * LAKH, LAKH), rng.step(2 * LAKH, 9 * LAKH, LAKH)];
    const all = parts.reduce((a, b) => a + b, 0);
    const cost = rng.step(1 * LAKH, 6 * LAKH, 0.5 * LAKH);
    const capital = rng.step(10 * LAKH, 50 * LAKH, 5 * LAKH);
    const charge = (capital * k) / 100;
    const answer = all - cost - charge;
    if (answer < 2 * LAKH || Math.abs(cost - charge) < 20_000) return null;
    const names = ['Paper', 'Ink', 'Pens'];
    return {
      text: `${pickFirm(rng)} works out the economic value added (EVA) of its three centres as shown below. The head office is not charged to them. It costs ${rupees(cost)} a year after tax and uses capital of ${rupees(capital)}. Capital costs ${k}% a year. What is the EVA of the **whole firm**?`,
      tables: [table(['Centre', 'EVA'], names.map((n, i) => [n, rupees(parts[i] as number)]))],
      hints: ['What has not been charged to any centre so far?'],
      working: [
        { title: 'EVA of the centres', text: `${parts.map((p) => rupees(p)).join(' + ')} = ${rupees(all)}` },
        { title: 'Capital of the head office', text: `${k}% of ${rupees(capital)} = ${rupees(charge)}` },
        { title: 'EVA of the firm', text: `${rupees(all)} − ${rupees(cost)} − ${rupees(charge)} = ${rupees(answer)}` },
      ],
      explanation: 'The centres must together earn the cost of the head office and of its capital before the firm as a whole adds value.',
      answer,
      errors: [
        err(all, 'Added up the centres and stopped.', 'Nobody has paid for the head office and its capital yet.', true),
        err(all - cost, 'Forgot the capital of the head office.', 'It costs money like any other capital.'),
        err(all - charge, 'Forgot the yearly cost of the head office.', 'The cost after tax lowers the profit of the firm.'),
        err(answer - charge, 'Charged for the capital twice.', 'It is charged once a year.'),
        err(answer - cost, 'Took the yearly cost off twice.', 'It arises once a year.'),
      ],
    };
  },
  check(q) {
    const [cost = NaN, capital = NaN] = amounts(q);
    const all = (q.prompt.tables?.[0]?.rows ?? []).reduce((a, r) => a + val(q, r[0] ?? ''), 0);
    return all - cost - (capital * (percents(q)[0] ?? NaN)) / 100;
  },
});

const shared = figureTemplate({
  id: 'S05.centre-with-a-shared-warehouse',
  conceptId: 'c4',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const k = rng.pick([10, 12, 15]);
    const [a, b] = rng.pick([[3, 2], [3, 1], [2, 3], [1, 3], [1, 4], [4, 1]] as const);
    const metre = rng.pick([100, 200, 400]);
    const store = rng.step(20 * LAKH, 80 * LAKH, 10 * LAKH);
    const own = rng.step(30 * LAKH, 90 * LAKH, 5 * LAKH);
    const share = shareByUse(store, [a, b])[0] as number;
    const nopat = ((own + share) * k) / 100 + rng.step(2 * LAKH, 9 * LAKH, 0.5 * LAKH);
    const answer = eva(nopat, own + share, k);
    if (!whole(share, nopat)) return null;
    return {
      text: `Two centres of ${pickFirm(rng)}, Tea and Coffee, share a warehouse in which ${rupees(store)} of capital is tied up. Tea uses ${metres(a * metre)} square metres of it and Coffee ${metres(b * metre)}. Tea has further capital of ${rupees(own)} and an operating profit after tax of ${rupees(nopat)}. Capital costs ${k}% a year. What is the economic value added (EVA) of **Tea**?`,
      conventions: ['Charge the capital of the warehouse to the centres by the area that they use.', 'The yearly costs of the warehouse have already been charged.'],
      hints: ['Which part of the warehouse does Tea use?'],
      working: [
        { title: 'Share of the warehouse', text: `${rupees(store)} × ${metres(a * metre)} ÷ ${metres((a + b) * metre)} = ${rupees(share)}` },
        { title: 'Capital of Tea', text: `${rupees(own)} + ${rupees(share)} = ${rupees(own + share)}` },
        { title: 'EVA', text: `${rupees(nopat)} − ${k}% of ${rupees(own + share)} = ${rupees(answer)}` },
      ],
      explanation: `Tea has to earn the cost of its own capital and of the ${metres(a * metre)} square metres that it uses.`,
      answer,
      errors: [
        err(eva(nopat, own, k), 'Left out the warehouse.', 'The capital in it costs money too, and Tea uses a part of it.', true),
        err(eva(nopat, own + store, k), 'Charged the whole warehouse to Tea.', 'Coffee uses a part of it.'),
        err(eva(nopat, own + store / 2, k), 'Split the warehouse in halves.', 'The two centres use different areas.'),
        err(eva(nopat, own + store - share, k), 'Took the share of Coffee.', 'Tea pays for its own area.'),
        err(((own + share) * k) / 100, 'Gave the charge for capital.', 'It has to be taken off the profit.'),
      ],
    };
  },
  check(q) {
    const [w = NaN, own = NaN, n = NaN] = amounts(q);
    const [a, b] = [grab(q, /uses ([\d,]+) square/), grab(q, /Coffee ([\d,]+)\./)];
    return n - ((own + (w * a) / (a + b)) * (percents(q)[0] ?? NaN)) / 100;
  },
});

// ---------------------------------------------------------------- c5

const oneEffect = figureTemplate({
  id: 'S05.one-effect-in-the-change',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const k0 = rng.int(8, 13);
    const k1 = k0 + rng.pick([1, 2, 3]);
    const c0 = rng.step(60 * LAKH, 200 * LAKH, 10 * LAKH);
    const c1 = c0 + rng.step(10 * LAKH, 60 * LAKH, 10 * LAKH);
    const n0 = (c0 * k0) / 100 + rng.step(4 * LAKH, 12 * LAKH, LAKH);
    const n1 = n0 + rng.step(3 * LAKH, 15 * LAKH, LAKH);
    const e = evaChange({ nopat: n0, capital: c0, rate: k0 }, { nopat: n1, capital: c1, rate: k1 });
    const byCapital = rng.int(0, 1) === 1;
    const [answer, other] = byCapital ? [-e.capital, -e.rate] : [-e.rate, -e.capital];
    const [text, wrongBase] = byCapital ? ['additional capital', ((c1 - c0) * k1) / 100] : ['higher cost of capital', ((k1 - k0) * c0) / 100];
    if (Math.abs(answer - other) < 10_000) return null;
    return {
      text: `The figures of a centre of ${pickFirm(rng)} are given below. By how much did the **${text}** alone lower its economic value added (EVA)?`,
      tables: [table(['Particulars', 'Last year', 'This year'], [
        ['Operating profit after tax', rupees(n0), rupees(n1)],
        ['Capital employed', rupees(c0), rupees(c1)],
        ['Cost of capital', `${k0}%`, `${k1}%`],
      ])],
      conventions: ['Charge the additional capital at last year’s rate.', 'Apply the rise of the rate to the whole capital of this year.'],
      hints: ['Change one thing at a time.', byCapital ? 'Keep the rate at its old level.' : 'Take all the capital of this year.'],
      working: byCapital
        ? [{ title: 'Additional capital', text: `${rupees(c1)} − ${rupees(c0)} = ${rupees(c1 - c0)}` }, { title: 'At last year’s rate', text: `${k0}% of ${rupees(c1 - c0)} = ${rupees(answer)}` }]
        : [{ title: 'Rise of the rate', text: `${k1}% − ${k0}% = ${k1 - k0} ${k1 - k0 === 1 ? 'point' : 'points'}` }, { title: 'On the capital of this year', text: `${k1 - k0}% of ${rupees(c1)} = ${rupees(answer)}` }],
      explanation: `The ${text} lowered EVA by ${rupees(answer)}. The rest of the change comes from the other two causes.`,
      answer,
      errors: [
        err(other, 'Worked out the other effect.', byCapital ? 'This is the effect of the higher rate.' : 'This is the effect of the additional capital.', true),
        err(wrongBase, byCapital ? 'Used the rate of this year.' : 'Used the capital of last year.', 'The conventions of the question fix the base.'),
        err(answer + other, 'Took both effects together.', 'Only one of the two causes is asked for.'),
        err(n1 - n0, 'Gave the rise of the profit.', 'This raised EVA and did not lower it.'),
        err(Math.abs(e.total), 'Gave the whole change of EVA.', 'It has three causes, and only one is asked for.'),
      ],
    };
  },
  check(q) {
    const f = (l: string, c: number) => val(q, l, c);
    const [c0, c1, k0, k1] = [f('Capital employed', 1), f('Capital employed', 2), f('Cost of capital', 1), f('Cost of capital', 2)];
    return q.prompt.text.includes('**additional capital**') ? ((c1 - c0) * k0) / 100 : (c1 * k1 - c1 * k0) / 100;
  },
});

const CENTRES = ['North', 'East', 'South', 'West'] as const;
const gained = computedTextTemplate({
  id: 'S05.centre-that-gained-most',
  conceptId: 'c5',
  difficulty: 'complex',
  build(rng) {
    const k = rng.pick([10, 12, 15]);
    const cap = () => rng.step(100, 200, 10);
    const make = (dn: number, dc: number, start: number) => {
      const c0 = cap();
      const n0 = (c0 * k) / 100 + start;
      return { n0, n1: n0 + dn, c0, c1: c0 + dc };
    };
    // Best: a small rise of profit with less capital. Then the largest rise of profit, the highest EVA, and one that falls back.
    const kinds = {
      best: make(rng.int(3, 5), -rng.step(30, 60, 10), rng.int(1, 4)),
      profit: make(rng.int(10, 13), rng.step(60, 90, 10), rng.int(2, 5)),
      high: make(rng.int(1, 2), rng.pick([0, 10]), rng.int(16, 20)),
      back: make(rng.int(4, 6), rng.step(50, 80, 10), rng.int(4, 8)),
    };
    type Kind = keyof typeof kinds;
    const order = rng.shuffle(Object.keys(kinds) as Kind[]);
    const rows = order.map((kind, i) => {
      const x = kinds[kind];
      const c = evaChange({ nopat: x.n0, capital: x.c0, rate: k }, { nopat: x.n1, capital: x.c1, rate: k });
      return { ...x, kind, name: CENTRES[i] as string, gain: c.total, now: eva(x.n1, x.c1, k) };
    });
    const best = rows.find((r) => r.kind === 'best')!;
    const high = rows.find((r) => r.kind === 'high')!;
    if (rows.some((r) => ![r.n0, r.n1].every((v) => isWhole(v)) || (r !== best && r.gain > best.gain - 1.5)) || rows.some((r) => r !== high && r.now >= high.now)) return null;
    const show = (x: number) => String(Math.round(x * 100) / 100).replace('-', '−');
    const moved = (x: number) => (Math.abs(x) < 0.005 ? 'did not change at all' : `${x > 0 ? 'rose by only' : 'even fell by'} ₹ ${show(Math.abs(x))} lakh`);
    return {
      text: `${pickFirm(rng)} rewards the centre whose economic value added (EVA) has **risen most** since last year. Capital costs ${k}% in both years. Which centre gets the reward?`,
      tables: [table(['Centre (₹ lakh)', 'Profit after tax, last year', 'Profit after tax, this year', 'Capital, last year', 'Capital, this year'], rows.map((r) => [r.name, ...[r.n0, r.n1, r.c0, r.c1].map(String)]))],
      conventions: ['Profit after tax means the operating profit after tax.'],
      hints: ['Change of EVA = change of profit − rate × change of capital.', 'Less capital raises EVA.'],
      working: rows.map((r) => ({ title: r.name, text: `Profit ${show(r.n1 - r.n0)}, capital ${show(r.c1 - r.c0)}: ${show(r.n1 - r.n0)} ${r.c1 < r.c0 ? '+' : '−'} ${k}% of ${Math.abs(r.c1 - r.c0)} = ${show(r.gain)}` })),
      explanation: `The EVA of ${best.name} rose by ₹ ${show(best.gain)} lakh. A smaller capital counts like a higher profit.`,
      correct: best.name,
      errors: rows.filter((r) => r !== best).map((r) => (r.kind === 'profit'
        ? err(r.name, 'Chose the largest rise of profit.', `It needed much more capital, so its EVA ${moved(r.gain)}.`, true)
        : r.kind === 'high'
          ? err(r.name, 'Chose the highest EVA of this year.', `The reward is for the rise. Its EVA ${moved(r.gain)}.`)
          : err(r.name, 'Did not charge for the new capital.', `After the charge for it, EVA ${moved(r.gain)}.`))),
    };
  },
  check(q) {
    const k = (percents(q)[0] ?? NaN) / 100;
    const rows = (q.prompt.tables?.[0]?.rows ?? []).map(([n = '', ...x]) => ({ n, x: x.map(Number) as [number, number, number, number] }));
    return rows.map(({ n, x: [n0, n1, c0, c1] }) => ({ n, up: n1 - k * c1 - (n0 - k * c0) })).sort((a, b) => b.up - a.up)[0]?.n ?? '';
  },
});

// ---------------------------------------------------------------- c6

const stockDays = figureTemplate({
  id: 'S05.value-of-fewer-days-of-stock',
  conceptId: 'c6',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const k = rng.pick([10, 12, 15]);
    const daily = rng.step(20_000, 1_50_000, 10_000);
    const from = rng.step(40, 90, 5);
    const to = from - rng.step(10, 35, 5);
    const freed = daily * (from - to);
    const extra = rng.pick([0, 0.2, 0.3]) * ((freed * k) / 100);
    const cost = Math.round(extra / 1000) * 1000;
    const answer = (freed * k) / 100 - cost;
    if (!whole(answer) || to < 15) return null;
    return {
      text: `The store manager of ${pickFirm(rng)} wants to turn the aim “more economic value added (EVA)” into daily work. The store holds goods for ${from} days, and each day of stock ties up ${rupees(daily)}. Better planning would bring this down to ${to} days${cost > 0 ? `, but would cost ${rupees(cost)} a year after tax` : ' at no extra cost'}. Capital costs ${k}% a year. By how much would EVA rise each year?`,
      conventions: ['The capital set free is paid back to those who supplied it.'],
      hints: ['How much capital is set free?', 'What did this capital cost each year?'],
      working: [
        { title: 'Capital set free', text: `${from - to} days × ${rupees(daily)} = ${rupees(freed)}` },
        { title: 'Charge saved', text: `${k}% of ${rupees(freed)} = ${rupees((freed * k) / 100)}` },
        ...(cost > 0 ? [{ title: 'Less cost of planning', text: `${rupees((freed * k) / 100)} − ${rupees(cost)} = ${rupees(answer)}` }] : []),
      ],
      explanation: `The store manager cannot change the EVA of the firm directly, but can change the days of stock. ${from - to} days fewer are worth ${rupees(answer)} a year.`,
      answer,
      errors: [
        err(freed, 'Took the capital set free for a yearly gain.', 'The capital is set free once. Each year only its cost is saved.', true),
        err((daily * to * k) / 100 - cost, 'Took the days that remain.', 'The gain comes from the days that fall away.'),
        cost > 0 ? err((freed * k) / 100, 'Forgot the cost of the better planning.', 'It lowers the profit each year.') : err((daily * (from + to) * k) / 100, 'Added the days.', 'The difference between old and new days counts.'),
        err((freed * k) / 200 - cost, 'Took half of the capital set free, as an average.', `All ${from - to} days fall away for the whole year.`),
        ...(cost > 0 ? [err(answer - cost, 'Took the cost of planning off twice.', 'It arises once a year.')] : [err((daily * (from - to) * k) / 1200, 'Took the charge of one month.', 'The gain of a whole year is asked for.')]),
      ],
    };
  },
  check(q) {
    const [daily = NaN, cost = 0] = amounts(q);
    const [from, to] = [grab(q, /for (\d+) days/), grab(q, /down to (\d+) days/)];
    return ((from - to) * daily * (percents(q)[0] ?? NaN)) / 100 - cost;
  },
});

// ---------------------------------------------------------------- c7

const NAMES = ['A', 'B', 'C', 'D'] as const;
const label = (c: Choice) => (c.names.length === 1 ? `Plan ${c.names[0]} only` : `Plans ${c.names.slice(0, -1).join(', ')} and ${c.names[c.names.length - 1]}`);
/** The three ways of choosing that mislead: most profit, highest rate first, and most capital used. */
export function misled(budget: number, plans: readonly Plan[], k: number) {
  const sets = choicesWithin(budget, plans, k);
  const profit = [...sets].sort((a, b) => b.nopat - a.nopat)[0] as Choice;
  let left = budget;
  const greedy: string[] = [];
  for (const p of [...plans].sort((a, b) => b.nopat / b.capital - a.nopat / a.capital)) if (p.capital <= left) { greedy.push(p.name); left -= p.capital; }
  const rate = sets.find((s) => s.names.join('') === [...greedy].sort().join('')) as Choice;
  const single = sets.filter((s) => s.names.length === 1)[0] as Choice;
  return { sets, profit, rate, single };
}
const rationed = computedTextTemplate({
  id: 'S05.capital-for-the-best-plans',
  conceptId: 'c7',
  difficulty: 'complex',
  build(rng) {
    const k = rng.pick([10, 12, 15]);
    const plans: Plan[] = rng.shuffle([30, 40, 50, 60, 70, 80]).slice(0, 4).map((capital, i) => {
      const r = k + (i === 0 ? -rng.int(1, 3) : rng.int(3, 14));
      return { capital, nopat: (capital * r) / 100, name: '' };
    });
    const shown = rng.shuffle(plans).map((p, i) => ({ ...p, name: NAMES[i] as string }));
    const budget = rng.pick([100, 110, 120]);
    const { sets, rate, profit, single } = misled(budget, shown, k);
    const [best, next] = sets as [Choice, Choice];
    if (!shown.every((p) => isWhole(p.nopat * 10)) || best.value < next.value + 0.4 || rate === best) return null;
    const used = new Set([best, rate]);
    const slips = [err(label(rate), 'Took the plans with the highest rates first.', `These use only ₹ ${rate.capital} lakh and add ₹ ${Math.round(rate.value * 100) / 100} lakh.`, true)];
    const more: [Choice, string][] = [[profit, 'Chose the largest profit.'], [single, 'Chose the best single plan.'], ...sets.slice(1).map((s) => [s, 'Did not compare all sets that the capital allows.'] as [Choice, string])];
    for (const [c, mistake] of more) {
      if (slips.length === 3) break;
      if (used.has(c)) continue;
      used.add(c);
      slips.push(err(label(c), mistake, `This adds ₹ ${Math.round(c.value * 100) / 100} lakh, less than the best choice.`));
    }
    if (slips.length < 3) return null;
    const f = (x: number) => String(Math.round(x * 100) / 100).replace('-', '−');
    return {
      text: `${pickFirm(rng)} has ₹ ${budget} lakh of capital for its centres this year and cannot raise more. Each plan can be carried out once, in full or not at all. Capital costs ${k}% a year. Which choice adds most to the economic value added (EVA) of the firm?`,
      tables: [table(['Plan', 'Capital (₹ lakh)', 'Yearly profit after tax (₹ lakh)'], shown.map((p) => [p.name, String(p.capital), f(p.nopat)]))],
      conventions: ['Capital that is not used is not raised and costs nothing.'],
      hints: ['Find the EVA of each plan.', `Then look for the plans that fit into ₹ ${budget} lakh and add most together.`],
      working: [
        ...shown.map((p) => ({ title: `Plan ${p.name}`, text: `${f(p.nopat)} − ${k}% of ${p.capital} = ${f(eva(p.nopat, p.capital, k))}` })),
        { title: 'Best choice', text: `${label(best)}: capital ${best.capital}, EVA ${f(best.value)}` },
      ],
      explanation: `${label(best)}: this choice needs ₹ ${best.capital} lakh and adds ₹ ${f(best.value)} lakh, more than any other within ₹ ${budget} lakh.`,
      correct: label(best),
      errors: slips,
    };
  },
  check(q) {
    const budget = grab(q, /has ₹ (\d+) lakh/);
    const k = percents(q)[0] ?? NaN;
    const plans = (q.prompt.tables?.[0]?.rows ?? []).map(([name = '', c, n]) => ({ name, capital: Number(c), nopat: Number(n) }));
    const best = choicesWithin(budget, plans, k)[0];
    return best ? label(best) : '';
  },
});

export const figureTemplates: Template[] = atTwoMarks([economic, normalRate, manager, wholeFirm, shared, oneEffect, gained, stockDays, rationed]);
