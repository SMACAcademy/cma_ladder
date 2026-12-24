/** K07 figure templates: cost and profit of a value stream, free capacity and its use, orders, and stock that falls. */
import type { Rng } from '../rng';
import { rich, table } from '@/content/rich';
import type { McqQuestion } from '@/content/types';
import { toDecimals } from '@/engine/math/round';
import type { Template } from '../api';
import { COUNT, PERCENT, RUPEES, amounts, answerText, count, err, figureTemplate, grab, meta, rupees, val } from '../C/costing.shared';
import { readNumber, textMcq, withRetries, type McqBody } from '../shared/objective';
import { at, changeErrors, keyed, patient, pickFirm, riseFall, tidy, twoMarks, whole } from './K06.shared';

const FAMILIES = [
  { many: 'kettles', one: 'kettle' }, { many: 'desk lamps', one: 'desk lamp' }, { many: 'water filters', one: 'water filter' },
  { many: 'stools', one: 'stool' }, { many: 'pumps', one: 'pump' }, { many: 'mixers', one: 'mixer' },
] as const;
const sign = (x: number) => (x < 0 ? 'falls' : 'rises');

// ---------------------------------------------------------------- c2

const average = figureTemplate({
  id: 'K07.average-cost-of-a-unit-sent',
  conceptId: 'c2',
  difficulty: 'easy',
  format: RUPEES,
  build: patient((rng: Rng) => {
    const f = rng.pick(FAMILIES);
    const sent = rng.step(400, 2_000, 50);
    const made = sent + rng.pick([-1, 1, 1]) * rng.pick([50, 100, 150, 200]);
    const avg = rng.step(180, 720, 10);
    const [pay, machines, space, firm] = [rng.step(40, 160, 5) * 1000, rng.step(15, 80, 5) * 1000, rng.step(5, 30, 1) * 1000, rng.step(10, 60, 2) * 1000];
    const material = avg * sent - pay - machines - space;
    if (material < 0.3 * avg * sent || material > 0.75 * avg * sent || material % 500 !== 0) return null;
    const own = avg * sent;
    return {
      text: `The value stream “${f.many}” of ${pickFirm(rng)} had these costs in a week: material used ${rupees(material)}; pay of its people ${rupees(pay)}; machines and repairs ${rupees(machines)}; space used ${rupees(space)}. If the cost of the head office were spread over all streams, its share would be ${rupees(firm)}. The stream made ${count(made)} ${f.many} and sent ${count(sent)} to customers. What is the **average cost of a ${f.one}** in value stream costing?`,
      hints: ['Which of these costs arise in the stream? And which number of units counts?'],
      working: [
        { title: 'Costs of the stream', text: `${rupees(material)} + ${rupees(pay)} + ${rupees(machines)} + ${rupees(space)} = ${rupees(own)}` },
        { title: 'For each unit sent', text: `${rupees(own)} ÷ ${count(sent)} = ${rupees(avg)}` },
      ],
      explanation: `${rupees(avg)}. The head office sustains the firm as a whole and stays outside. Dividing by units **sent** gives no reward for goods that go into the store.`,
      answer: avg,
      errors: keyed(rng, [
        err(own / made, 'Divided by the units made.', `Only ${count(sent)} went to customers.`),
        err((own + firm) / sent, 'Added a share of the head office.', 'It is a business-sustaining cost and no cost of the stream.'),
        err((own - space) / sent, 'Left out the space.', 'A stream is charged for the space that it uses.'),
        err((own - material) / sent, 'Left out the material.', 'All costs of the stream count. Conversion cost would be another figure.'),
        err((own + firm) / made, 'Took the usual full cost of a unit made.', 'The head office stays outside, and the units sent count.'),
      ], 3),
    };
  }, 200),
  check(q) {
    const [m, p, k, s] = amounts(q) as [number, number, number, number];
    return (m + p + k + s) / grab(q, /and sent ([\d,]+)/);
  },
});

// ---------------------------------------------------------------- c3

const profit = figureTemplate({
  id: 'K07.profit-of-a-value-stream',
  conceptId: 'c3',
  difficulty: 'medium',
  format: RUPEES,
  build: patient((rng: Rng) => {
    const f = rng.pick(FAMILIES);
    const [material, pay, machines] = [rng.step(12, 40, 1) * 10_000, rng.step(6, 20, 1) * 10_000, rng.step(3, 12, 1) * 10_000];
    const rent = rng.step(8, 24, 2) * 10_000;
    const part = rng.pick([20, 25, 30, 40]);
    const share = (rent * part) / 100;
    const [law, free] = [rng.step(4, 15, 1) * 10_000, rng.step(2, 9, 1) * 5_000];
    const cost = material + pay + machines + share;
    const sales = Math.round((cost * rng.pick([1.15, 1.2, 1.3, 1.4])) / 10_000) * 10_000;
    const answer = sales - cost;
    if (!whole(share) || answer < 30_000) return null;
    return {
      text: `From the books of ${pickFirm(rng)} for a month, with several value streams. What is the **profit of the value stream “${f.many}”**?`,
      tables: [table(['Item', 'Amount'], [
        [`Sales of ${f.many}`, rupees(sales)],
        [`Material used for ${f.many}`, rupees(material)],
        [`Pay of those who work only for ${f.many}, office staff included`, rupees(pay)],
        [`Machines used only for ${f.many}`, rupees(machines)],
        [`Rent of the whole hall; ${f.many} use ${part}% of it`, rupees(rent)],
        [`Board, audit and yearly accounts: share of ${f.many} by sales`, rupees(law)],
        [`Overhead “charged too little” to orders for ${f.many}`, rupees(free)],
      ])],
      hints: ['Take what the stream uses. Leave out what the firm as a whole needs, and what is only a figure of the old cost system.'],
      working: [
        { title: 'Space', text: `${rupees(rent)} × ${part}% = ${rupees(share)}` },
        { title: 'Costs of the stream', text: `${rupees(material)} + ${rupees(pay)} + ${rupees(machines)} + ${rupees(share)} = ${rupees(cost)}` },
        { title: 'Profit of the stream', text: `${rupees(sales)} − ${rupees(cost)} = ${rupees(answer)}` },
      ],
      explanation: `${rupees(answer)}. Board and audit sustain the firm. Overhead charged too little is no payment, but a difference between two ways of reckoning. A stream has all its costs at their full amount and needs no such line.`,
      answer,
      errors: keyed(rng, [
        err(answer - law, 'Took off the share of board and audit.', 'This is a business-sustaining cost.'),
        err(answer - free, 'Took off the overhead charged too little.', 'No overhead is charged to orders here, so none can be missing.'),
        err(answer + share, 'Left out the space.', `The stream uses ${part}% of the hall.`),
        err(answer - law - free, 'Took off everything in the list.', 'Two of the items do not belong to the stream.'),
        err(answer + share - rent, 'Charged the rent of the whole hall.', 'The rest is used by others or free.'),
      ].filter((e) => e.value > 0), 3),
    };
  }),
  check(q) {
    const rows = (q.prompt.tables?.[0]?.rows ?? []) as string[][];
    const f = (re: RegExp) => readNumber(rows.find((r) => re.test(r[0] ?? ''))?.[1]);
    const part = Number(/use (\d+)% of it/.exec(rows.map((r) => r[0]).join('\n'))?.[1]);
    return f(/^Sales/) - f(/^Material/) - f(/^Pay/) - f(/^Machines/) - (f(/^Rent/) * part) / 100;
  },
});

const accounts = figureTemplate({
  id: 'K07.from-the-streams-to-the-accounts',
  conceptId: 'c3',
  difficulty: 'complex',
  format: RUPEES,
  build: patient((rng: Rng) => {
    const [f, g] = rng.shuffle(FAMILIES).slice(0, 2) as [(typeof FAMILIES)[number], (typeof FAMILIES)[number]];
    const [a, b, firm] = [rng.step(30, 90, 1) * 10_000, rng.step(10, 60, 1) * 10_000, rng.step(10, 45, 1) * 10_000];
    const open = rng.step(20, 80, 1) * 10_000;
    const close = open + rng.pick([-1, -1, 1]) * rng.step(4, 18, 1) * 10_000;
    const change = close - open;
    const answer = a + b - firm + change;
    if (close < 50_000 || answer < 1_00_000 || Math.abs(change) < 40_000) return null;
    return {
      text: `${pickFirm(rng)} has two value streams. In the statements of the streams, **all** costs of the month are charged at once, even if goods were not sold. This month, “${f.many}” shows a profit of ${rupees(a)} and “${g.many}” one of ${rupees(b)}. Business-sustaining costs were ${rupees(firm)}. In the accounts for the owners, stock is valued at full cost: ${rupees(open)} at the start of the month and ${rupees(close)} at its end. Which **profit** do the accounts show?`,
      hints: ['Costs that went into the store are not yet charged in the accounts. Costs that came out of it are.'],
      working: [
        { title: 'Both streams', text: `${rupees(a)} + ${rupees(b)} = ${rupees(a + b)}` },
        { title: 'Less sustaining costs', text: `${rupees(a + b)} − ${rupees(firm)} = ${rupees(a + b - firm)}` },
        { title: 'Change in stock', text: `${rupees(close)} at the end, ${rupees(open)} at the start: ${change < 0 ? 'less' : 'more'} by ${rupees(Math.abs(change))}` },
        { title: 'Profit in the accounts', text: `${rupees(a + b - firm)} ${change < 0 ? '−' : '+'} ${rupees(Math.abs(change))} = ${rupees(answer)}` },
      ],
      explanation: `${rupees(answer)}. ${change < 0 ? 'Stock has fallen: goods made earlier were sold, and their cost is charged now.' : 'Stock has grown: a part of the costs of this month waits in the store.'} On a line of its own, this effect cannot be mistaken for good or bad work.`,
      answer,
      errors: keyed(rng, [
        err(a + b - firm - change, 'Took the change in stock the wrong way round.', 'If stock falls, the accounts charge more than was spent this month. If it grows, they charge less.'),
        err(a + b - firm, 'Left out the change in stock.', 'The streams charge all costs at once, the accounts only the cost of what was sold.'),
        err(a + b + change, 'Left out the business-sustaining costs.', 'They stand outside the streams, but the firm must bear them.'),
        err(a + b - firm + close, 'Added the whole stock at the end.', 'Only the change counts: the stock at the start came from earlier months.'),
      ].filter((e) => e.value > 0), 2),
    };
  }),
  check(q) {
    const [a, b, firm, open, close] = amounts(q) as [number, number, number, number, number];
    return a + b + close - (firm + open);
  },
});

// ---------------------------------------------------------------- c4

const room = figureTemplate({
  id: 'K07.capacity-that-is-free',
  conceptId: 'c4',
  difficulty: 'medium',
  format: PERCENT,
  build: patient((rng: Rng) => {
    const f = rng.pick(FAMILIES);
    const people = rng.int(5, 16);
    const minutes = rng.pick([420, 440, 450, 460]);
    const units = rng.step(80, 400, 10);
    const each = rng.int(6, 25);
    const [setups, set] = [rng.int(3, 8), rng.pick([30, 40, 45, 60])];
    const [redo, meet] = [rng.step(60, 400, 20), rng.step(100, 500, 20)];
    const all = people * minutes;
    const work = units * each;
    const other = setups * set + redo + meet;
    const p = (x: number) => (100 * x) / all;
    const answer = p(all - work - other);
    if (answer < 6 || answer > 35 || p(work) < 40) return null;
    return {
      text: `In the value stream “${f.many}” of ${pickFirm(rng)}, ${people} people work ${minutes} minutes a day each. A day brings ${count(units)} ${f.many}, and a ${f.one} takes ${each} minutes of work. The people also spend time on ${setups} set-ups of ${set} minutes each, ${count(redo)} minutes on rework, and ${count(meet)} minutes on moving goods and looking for things. Which share of their time does the box score show as **free**?`,
      hints: ['Three kinds of time: productive, used without value for the customer, and free.'],
      working: [
        { title: 'Time in a day', text: `${people} × ${minutes} = ${count(all)} minutes` },
        { title: 'Productive', text: `${count(units)} × ${each} = ${count(work)} minutes, or ${toDecimals(p(work), 2)}%` },
        { title: 'Used, but not productive', text: `${setups} × ${set} + ${count(redo)} + ${count(meet)} = ${count(other)} minutes, or ${toDecimals(p(other), 2)}%` },
        { title: 'Free', text: `${count(all)} − ${count(work)} − ${count(other)} = ${count(all - work - other)} minutes, or ${toDecimals(answer, 2)}%` },
      ],
      explanation: `${toDecimals(answer, 2)}%. If set-ups and rework shrink, this share grows. It is not money yet, but room for more orders.`,
      answer,
      errors: keyed(rng, [
        err(100 - p(work), 'Took all time that is not productive as free.', 'Set-ups, rework and moving goods fill time as well.'),
        err(p(other), 'Gave the share that is used without value.', 'This time is filled. It could become free.'),
        err(p(all - work - redo - meet), 'Left out the set-ups.', `They take ${count(setups * set)} minutes a day.`),
        err(p(all - work - set - redo - meet), 'Counted one set-up only.', `There are ${setups} a day.`),
        err((100 * (all - work - other)) / work, 'Divided by the productive time.', 'The box score gives shares of all time.'),
        err(p(all - work - other - setups * set), 'Took off the set-ups twice.', 'They count once.'),
      ].filter((e) => e.value > 0), 3),
    };
  }),
  check(q) {
    const g = (re: RegExp) => grab(q, re);
    const all = g(/, (\d+) people work/) * g(/work (\d+) minutes a day/);
    return 100 - (100 * (g(/brings ([\d,]+)/) * g(/takes (\d+) minutes/) + g(/on (\d+) set-ups/) * g(/set-ups of (\d+)/) + g(/each, ([\d,]+) minutes on rework/) + g(/and ([\d,]+) minutes on moving/))) / all;
  },
});

const units = figureTemplate({
  id: 'K07.more-units-from-the-same-time',
  conceptId: 'c4',
  difficulty: 'complex',
  format: COUNT,
  build: patient((rng: Rng) => {
    const f = rng.pick(FAMILIES);
    const now = rng.step(100, 300, 10);
    const [p, m] = [rng.int(8, 20), rng.int(2, 6)];
    const [people, machine] = [rng.step(2_400, 7_200, 60), rng.step(900, 1_800, 60)];
    const [pOff, mOff] = [rng.step(200, 1_000, 20), rng.step(200, 700, 20)];
    const [pCut, mCut] = [rng.pick([25, 40, 50, 60]), rng.pick([25, 40, 50, 60])];
    const [pNew, mNew] = [(pOff * (100 - pCut)) / 100, (mOff * (100 - mCut)) / 100];
    if (!whole(pNew, mNew) || now * p + pOff > people || now * m + mOff > machine) return null;
    const [byP, byM] = [Math.floor((people - pNew) / p), Math.floor((machine - mNew) / m)];
    const answer = Math.min(byP, byM) - now;
    if (answer < 10 || answer > 0.9 * now || Math.abs(byP - byM) < 6 || pCut === mCut) return null;
    const before = Math.min(Math.floor((people - pOff) / p), Math.floor((machine - mOff) / m)) - now;
    const tight = byP < byM ? 'people' : 'machine';
    return {
      text: `The value stream “${f.many}” of ${pickFirm(rng)} makes ${count(now)} ${f.many} a day. Small improvements will cut the time in the line “not productive” by ${pCut}% for people and by ${mCut}% for the machine. How many **more** ${f.many} a day can the stream make then at most? Demand is high enough.`,
      tables: [table(['Minutes a day', 'People', 'Machine'], [['Time in all', count(people), count(machine)], [`Work for one ${f.one}`, String(p), String(m)], ['Not productive, before the change', count(pOff), count(mOff)]])],
      conventions: ['The time that is not productive does not depend on the number of units. Only whole units count.'],
      hints: ['Work out the most units for people and for the machine. Which is the narrow point?'],
      working: [
        { title: 'People', text: `(${count(people)} − ${count(pNew)}) ÷ ${p}: ${count(byP)} whole units` },
        { title: 'Machine', text: `(${count(machine)} − ${count(mNew)}) ÷ ${m}: ${count(byM)} whole units` },
        { title: 'More than now', text: `${count(Math.min(byP, byM))} − ${count(now)} = ${count(answer)}` },
      ],
      explanation: `${count(answer)}. The ${tight === 'people' ? 'time of the people' : 'machine'} sets the limit. A box score that shows people and machine side by side makes this plain.`,
      answer,
      errors: keyed(rng, [
        err(Math.max(byP, byM) - now, 'Took the wider of the two points.', `The ${tight === 'people' ? 'people' : 'machine'} cannot keep up with this.`),
        err(before, 'Used the time before the change.', 'Less time is lost after it.'),
        err(Math.min(Math.floor(people / p), Math.floor(machine / m)) - now, 'Acted as if no time were lost any more.', 'Only a part of the lost time disappears.'),
        err(Math.min(byP, byM), 'Gave all units and not the additional ones.', `${count(now)} are made already.`),
        err(Math.min(Math.floor((people - (pOff * pCut) / 100) / p), Math.floor((machine - (mOff * mCut) / 100) / m)) - now, 'Took the cut for what remains.', `${100 - pCut}% and ${100 - mCut}% of the lost time remain.`),
      ].filter((e) => e.value > 0), 3),
    };
  }, 100),
  check(q) {
    const row = (l: string) => [val(q, l, 1), val(q, l, 2)] as [number, number];
    const label = String(q.prompt.tables?.[0]?.rows[1]?.[0]);
    const [all, each, off] = [row('Time in all'), row(label), row('Not productive, before the change')];
    const cut = [grab(q, /by (\d+)% for people/), grab(q, /by (\d+)% for the machine/)];
    const now = grab(q, /makes ([\d,]+)/);
    let n = 0;
    while ([0, 1].every((i) => (now + n + 1) * at(each, i) + at(off, i) * (1 - at(cut, i) / 100) <= at(all, i) + 1e-9)) n += 1;
    return n;
  },
});

// ---------------------------------------------------------------- c5

const lower = figureTemplate({
  id: 'K07.profit-while-stock-falls',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  build: patient((rng: Rng) => {
    const f = rng.pick(FAMILIES);
    const sold = rng.step(4_000, 20_000, 1_000);
    const [fix, vary] = [rng.step(40, 200, 10), rng.step(100, 400, 10)];
    const fixed = fix * sold;
    const down = rng.step(200, 1_500, 100);
    const last = Math.round((fixed * rng.pick([0.4, 0.6, 0.8, 1])) / 50_000) * 50_000;
    const answer = last - down * fix;
    if (down > 0.2 * sold || answer < 0.2 * last) return null;
    return {
      text: `Last year, ${pickFirm(rng)} made and sold ${count(sold)} ${f.many} and showed a profit of ${rupees(last)}. Fixed cost of the factory was ${rupees(fixed)}. The variable cost of a ${f.one} was ${rupees(vary)}. Stock was valued at full cost: variable cost plus fixed cost for ${count(sold)} ${f.many} a year.\n\nThis year it will sell just as many, at the same prices and costs, but make only ${count(sold - down)}, as stock is to fall. Which **profit** will the accounts show at full cost?`,
      hints: ['How much fixed cost of earlier years lies in the stock that is sold now?'],
      working: [
        { title: 'Fixed cost in one unit of stock', text: `${rupees(fixed)} ÷ ${count(sold)} = ${rupees(fix)}` },
        { title: 'Comes out of stock', text: `${count(down)} × ${rupees(fix)} = ${rupees(down * fix)}` },
        { title: 'Profit in the accounts', text: `${rupees(last)} − ${rupees(down * fix)} = ${rupees(answer)}` },
      ],
      explanation: `${rupees(answer)}. The work is as good as last year. The year bears its own fixed cost and a part of that of earlier years. In cash, the firm is better off, as it pays for ${count(down)} ${f.many} fewer.`,
      answer,
      errors: keyed(rng, [
        err(last, 'Expected the profit of last year.', 'This holds for marginal costing. At full cost, fixed cost comes out of the stock.'),
        err(last + down * fix, 'Took the effect the wrong way round.', 'Stock falls, so more fixed cost is charged, not less.'),
        err(last - down * (fix + vary), 'Took off the full cost of the units.', 'The variable cost of the units sold is the same as last year.'),
        err(last + down * vary, 'Added the variable cost that is not spent.', 'It is saved in cash. In the accounts, the cost of the units from stock takes its place.'),
      ].filter((e) => e.value > 0), 2),
    };
  }),
  check(q) {
    const [last, fixed] = amounts(q) as [number, number];
    const sold = grab(q, /sold ([\d,]+)/);
    return last - fixed * (1 - grab(q, /make only ([\d,]+)/) / sold);
  },
});

const cash: Template<McqQuestion> = {
  ...meta({ id: 'K07.cash-behind-the-profit', conceptId: 'c5', difficulty: 'complex' }, 'mcq', 1),
  generate: withRetries(patient((rng: Rng): McqBody | null => {
    const step = 50_000;
    const p0 = rng.step(30, 90, 1) * step;
    const p1 = p0 + rng.pick([-1, -1, -1, 1]) * rng.step(2, 20, 1) * step;
    const s0 = rng.step(40, 120, 1) * step;
    const s1 = s0 + rng.pick([-1, -1, -1, 1]) * rng.step(4, 30, 1) * step;
    const wear = rng.step(6, 20, 1) * step;
    const answer = p1 - p0 + s0 - s1;
    if (p1 <= 0 || s1 <= 0 || Math.abs(answer) < 1_00_000) return null;
    const errors = changeErrors(rng, answer, [
      err(p1 - p0, 'Took the change in profit for the change in cash.', 'Stock has changed as well.'),
      err(s0 - s1, 'Looked at the stock only.', 'The profit has changed as well.'),
      err(p1 - p0 - (s0 - s1), 'Took the change in stock the wrong way round.', 'Goods that leave the store need no new payment. Goods for the store do.'),
      err(answer + wear, 'Added the depreciation once more.', 'It is the same in both years, so it changes nothing between them.'),
    ]);
    if (!errors) return null;
    return textMcq(rng, {
      prompt: rich(`${pickFirm(rng)} began with lean work this year. Its accounts, with stock at full cost, show a profit of ${rupees(p1)}, against ${rupees(p0)} last year. Stock was ${rupees(s0)} at the start of this year and is ${rupees(s1)} at its end. Last year it had not changed. Depreciation is ${rupees(wear)} in each year. How has the **cash from operations** changed against last year?`),
      conventions: ['Customers pay at once, and all bills are paid at once. Ignore tax, and ignore that the value of stock contains a little depreciation.'],
      hints: ['Cash of a year = profit + depreciation + fall in stock (or − rise in stock).'],
      working: [
        { title: 'Last year', text: `${rupees(p0)} + ${rupees(wear)} = ${rupees(p0 + wear)}` },
        { title: 'This year', text: `${rupees(p1)} + ${rupees(wear)} ${s1 < s0 ? '+' : '−'} ${rupees(Math.abs(s0 - s1))} = ${rupees(p1 + wear + s0 - s1)}` },
        { title: 'Change', text: riseFall(answer) },
      ],
      explanation: `Cash from operations ${riseFall(answer).toLowerCase()}. ${p1 < p0 && answer > 0 ? 'The lower profit hides a better year in cash, as stock has been cut.' : p1 > p0 && answer < 0 ? 'The higher profit hides a worse year in cash, as goods were made for the store.' : `Profit ${sign(p1 - p0)} and stock ${sign(s1 - s0)}. Only both together show what has happened to the cash.`}`,
      correct: riseFall(answer),
      errors,
    });
  }, 40)),
  verify(q) {
    const [p1, p0, s0, s1, wear] = amounts(q) as [number, number, number, number, number];
    const v = p1 + wear + (s0 - s1) - (p0 + wear);
    return q.options.length === 4 && q.errors.filter((e) => e.key === true).length === 1 && q.errors.every((e) => e.value !== q.answer) && answerText(q) === riseFall(v);
  },
};

// ---------------------------------------------------------------- c6

const order: Template<McqQuestion> = {
  ...meta({ id: 'K07.order-below-the-average-cost', conceptId: 'c6', difficulty: 'complex' }, 'mcq', 1),
  generate: withRetries(patient((rng: Rng): McqBody | null => {
    const f = rng.pick(FAMILIES);
    const n = rng.step(200, 1_000, 50);
    const material = rng.step(120, 400, 10);
    const others = rng.step(80, 260, 10);
    const avg = material + others;
    const price = material + Math.round((others * rng.pick([0.2, 0.35, 0.5, 0.7])) / 5) * 5;
    const each = rng.pick([12, 15, 20, 24, 30]);
    const need = (n * each) / 60;
    const free = Math.round((need * rng.pick([0.4, 0.5, 0.6, 0.75, 0.8])) / 5) * 5;
    const rate = rng.pick([200, 250, 300, 360, 400]);
    const tool = rng.step(2, 20, 1) * 1_000;
    const over = need - free;
    const answer = n * (price - material) - over * rate - tool;
    if (!whole(need, answer) || over < 5 || Math.abs(answer) < 4_000 || price >= avg) return null;
    const errors = changeErrors(rng, answer, [
      err(n * (price - avg) - tool, 'Used the average cost of the stream.', 'Pay, machines and space of the stream are the same with and without the order.'),
      err(n * (price - material) - tool, 'Left out the overtime.', `Only ${count(free)} of the ${count(need)} hours are free.`),
      err(n * (price - material) - need * rate - tool, 'Paid overtime for all hours.', `${count(free)} hours are free and paid already.`),
      err(n * (price - material) - over * rate, 'Left out the special tool.', 'It is bought for this order only.'),
    ]);
    if (!errors) return null;
    return textMcq(rng, {
      prompt: rich(`In the value stream “${f.many}” of ${pickFirm(rng)}, a ${f.one} costs ${rupees(avg)} on average, of which ${rupees(material)} is material. A new customer abroad offers ${rupees(price)} each for ${count(n)} ${f.many}, once and only as a whole. The order needs ${each} minutes of work for each ${f.one}. The box score shows ${count(free)} free hours in the time in question, for which there is no other use. Further hours would be overtime at ${rupees(rate)}. The order also needs a special tool for ${rupees(tool)}, of no use afterwards. How would the order change the **profit of the firm**?`),
      conventions: ['The people of the stream are on fixed pay. All other costs and sales stay as they are.'],
      hints: ['What must be paid because of this order and would not be paid without it?'],
      working: [
        { title: 'Price less material', text: `${count(n)} × (${rupees(price)} − ${rupees(material)}) = ${rupees(n * (price - material))}` },
        { title: 'Overtime', text: `${count(n)} × ${each} ÷ 60 = ${count(need)} hours; ${count(need)} − ${count(free)} = ${count(over)} hours × ${rupees(rate)} = ${rupees(over * rate)}` },
        { title: 'Change in profit', text: `${rupees(n * (price - material))} − ${rupees(over * rate)} − ${rupees(tool)}: ${riseFall(answer).toLowerCase()}` },
      ],
      explanation: `Profit ${riseFall(answer).toLowerCase()}. ${answer > 0 ? `The price lies below the average cost of ${rupees(avg)}, but ${rupees(others)} of this is not material and is there in any case.` : 'It is not the average cost that speaks against the order, but the overtime and the tool that it needs.'} For lasting business, prices must also cover pay, machines and space.`,
      correct: riseFall(answer),
      errors,
    });
  }, 60)),
  verify(q) {
    const [, material, price, rate, tool] = amounts(q) as [number, number, number, number, number];
    const n = grab(q, /for ([\d,]+) [a-z ]+, once/);
    const over = n * (grab(q, /needs (\d+) minutes/) / 60) - grab(q, /shows ([\d,]+) free/);
    return q.options.length === 4 && q.errors.filter((e) => e.key === true).length === 1 && q.errors.every((e) => e.value !== q.answer) && answerText(q) === riseFall(tidy(n * price - n * material - over * rate - tool));
  },
};

const PARTS = ['handles', 'switches', 'lids', 'feet', 'cables'] as const;
const hours = figureTemplate({
  id: 'K07.free-hours-put-to-work',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build: patient((rng: Rng) => {
    const f = rng.pick(FAMILIES);
    const part = rng.pick(PARTS);
    const free = rng.step(80, 240, 10);
    const [perSale, perPart] = [rng.pick([2, 4, 5]), rng.pick([4, 5, 6, 8])];
    const gain = rng.step(200, 1_200, 20);
    const more = rng.step(10, 60, 5);
    const [buy, make] = [rng.step(40, 90, 5), rng.step(10, 35, 5)];
    const need = rng.step(200, 1_600, 40);
    const [saleHour, partHour] = [gain / perSale, (buy - make) * perPart];
    const saleHours = more * perSale;
    const partHours = need / perPart;
    if (!whole(saleHour, partHours) || Math.abs(saleHour - partHour) < 0.1 * saleHour || saleHours + partHours <= free) return null;
    const saleFirst = saleHour > partHour;
    const [h1, r1, r2, h2] = saleFirst ? [saleHours, saleHour, partHour, partHours] : [partHours, partHour, saleHour, saleHours];
    if (h1 >= free) return null;
    const left = free - h1;
    if (saleFirst ? !whole(left * perPart) : !whole(left / perSale)) return null;
    const answer = h1 * r1 + left * r2;
    const other = Math.min(h2, free);
    return {
      text: `Improvements set free ${count(free)} hours a week in the value stream “${f.many}” of ${pickFirm(rng)}. The people stay and are on fixed pay. The hours can be used in two ways:\n\n- **More sales.** Up to ${more} more ${f.many} a week can be sold. Each takes ${perSale} hours and brings ${rupees(gain)} after material.\n- **Own ${part}.** The stream buys ${count(need)} ${part} a week at ${rupees(buy)} each. It could make them itself, or a part of them. The material costs ${rupees(make)} each, and ${perPart} are made in an hour.\n\nWhat is the **most** that the firm can gain in a week from the free hours?`,
      conventions: ['Overtime is not possible.'],
      hints: ['What does an hour bring in each of the two uses? Begin with the better one.'],
      working: [
        { title: 'More sales, for an hour', text: `${rupees(gain)} ÷ ${perSale} = ${rupees(saleHour)}, for up to ${count(saleHours)} hours` },
        { title: `Own ${part}, for an hour`, text: `(${rupees(buy)} − ${rupees(make)}) × ${perPart} = ${rupees(partHour)}, for up to ${count(partHours)} hours` },
        { title: 'Best use', text: `${count(h1)} × ${rupees(r1)} + ${count(left)} × ${rupees(r2)} = ${rupees(answer)}` },
      ],
      explanation: `${rupees(answer)}. ${saleFirst ? 'More sales' : `Own ${part}`} come first, as an hour brings more there. The pay is the same in each case and does not count. Without a use, the ${count(free)} hours would bring nothing.`,
      answer,
      errors: keyed(rng, [
        err(other * r2 + (free - other) * r1, 'Began with the use that brings less for an hour.', `An hour brings ${rupees(saleHour)} with sales and ${rupees(partHour)} with ${part}.`),
        err(h1 * r1, 'Stopped after the first use.', `${count(left)} hours are left for the other one.`),
        err(free * r1, 'Used all hours in the better way.', `It takes only ${count(h1)} hours.`),
        err(more * gain + need * (buy - make), 'Added both uses in full.', `This would take ${count(saleHours + partHours)} hours.`),
      ], 3),
    };
  }, 200),
  check(q) {
    const [gain, buy, make] = amounts(q) as [number, number, number];
    const g = (re: RegExp) => grab(q, re);
    const [free, more, perSale, need, perPart] = [g(/free ([\d,]+) hours/), g(/Up to (\d+) more/), g(/takes (\d+) hours/), g(/buys ([\d,]+) /), g(/and (\d+) are made/)];
    let best = 0;
    for (let x = 0; x <= more && x * perSale <= free; x++) best = Math.max(best, x * gain + Math.min(need, (free - x * perSale) * perPart) * (buy - make));
    return best;
  },
});

// ---------------------------------------------------------------- c8

const SHARED = ['paint line', 'oven', 'washing plant', 'press', 'cooling tunnel'] as const;
const shared = figureTemplate({
  id: 'K07.charge-for-a-shared-machine',
  conceptId: 'c8',
  difficulty: 'easy',
  format: RUPEES,
  build: patient((rng: Rng) => {
    const f = rng.pick(FAMILIES);
    const machine = rng.pick(SHARED);
    const open = rng.pick([40, 48, 60, 72, 80, 100, 120]);
    const mine = rng.step(8, 60, 2);
    const theirs = rng.step(8, 60, 2);
    const rate = rng.step(400, 2_400, 50);
    const cost = rate * open;
    const idle = open - mine - theirs;
    if (idle < 0.08 * open || idle > 0.45 * open || mine === theirs) return null;
    return {
      text: `Two value streams of ${pickFirm(rng)} share one ${machine}. It costs ${rupees(cost)} a week and can run ${open} hours. This week, the stream “${f.many}” used it for ${mine} hours and the other stream for ${theirs} hours. A stream is charged only for the share of the hours that it uses. Hours that no stream uses are shown as a cost of the firm. What is charged to “${f.many}”?`,
      hints: ['Cost for each hour that the machine **can** run.'],
      working: [
        { title: 'Cost of an hour', text: `${rupees(cost)} ÷ ${open} = ${rupees(rate)}` },
        { title: `Charge to ${f.many}`, text: `${rupees(rate)} × ${mine} = ${rupees(rate * mine)}` },
      ],
      explanation: `${rupees(rate * mine)}. The ${idle} free hours cost ${rupees(rate * idle)}. No stream has used them, so they are shown apart. If one stream uses the machine less, the charge of the other does not rise.`,
      answer: rate * mine,
      errors: keyed(rng, [
        err((cost * mine) / (mine + theirs), 'Divided by the hours that were used.', `Then the streams would also pay for the ${idle} free hours.`),
        err(cost / 2, 'Split the cost equally.', 'The streams use the machine for different times.'),
        err(rate * theirs, 'Took the hours of the other stream.', `“${f.many.charAt(0).toUpperCase()}${f.many.slice(1)}” used ${mine} hours.`),
        err(rate * (mine + idle), 'Added the free hours.', 'They are shown as a cost of the firm.'),
        err(rate * (mine + idle / 2), 'Added half of the free hours.', 'No stream is charged for hours that it does not use.'),
      ], 3),
    };
  }, 60),
  check: (q) => (at(amounts(q), 0) * grab(q, /used it for (\d+) hours/)) / grab(q, /can run (\d+) hours/),
});

export const figureTemplates: Template[] = [average, shared, profit, room, lower, accounts, units, order, hours, cash].map((t) => twoMarks(t as Template));
