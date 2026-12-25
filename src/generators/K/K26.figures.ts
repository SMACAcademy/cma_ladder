/**
 * K26 figure templates: a gap with its sign, what it is worth, a measure that counts errors too, the yardstick among several places,
 * causes of a gap (time, pay, mix of cases), a partner who goes on improving, and what closing a part of the gap brings.
 */
import type { CommonError, McqQuestion } from '@/content/types';
import { table } from '@/content/rich';
import type { Template } from '../api';
import { signedErrors } from '../C/C22.shared';
import { COUNT, RUPEES, amounts, computedTextTemplate, count, err, figureTemplate, grab, percents, rupees, val } from '../C/costing.shared';
import { dec, keyed, pickFirm, rate, retry, twoMarks, whole, wholeSlips } from './K22.shared';

const WORK = [
  { doing: 'handles claims', one: 'claim', many: 'claims' },
  { doing: 'enters invoices', one: 'invoice', many: 'invoices' },
  { doing: 'packs orders', one: 'order', many: 'orders' },
  { doing: 'takes bookings', one: 'booking', many: 'bookings' },
  { doing: 'answers letters', one: 'letter', many: 'letters' },
  { doing: 'checks loan papers', one: 'loan file', many: 'loan files' },
] as const;
/** Work that takes long enough to be timed in many minutes. */
const LONG = [
  { doing: 'handles claims', one: 'claim', many: 'claims' },
  { doing: 'checks loan papers', one: 'loan file', many: 'loan files' },
  { doing: 'repairs pumps', one: 'repair', many: 'repairs' },
  { doing: 'services lifts', one: 'visit', many: 'visits' },
] as const;
const SHARE = { dp: 0, text: (x: number) => `${x}%`, roundingNote: 'Shares in the options are rounded to whole per cent.' };

const atMostAll = (es: CommonError<number>[]) => es.filter((e) => e.value <= 100);
/** 'an order', 'a claim'. */
const an = (one: string) => `${/^[aeiou]/.test(one) ? 'an' : 'a'} ${one}`;
const near = (x: number, d = 1) => Math.round(x * 10 ** d) / 10 ** d;

// ---------------------------------------------------------------- the gap

/** [what is measured, unit behind the figure, is more better?] */
const MEASURES = [
  ['parcels packed in an hour of work', '', true], ['units made from 100 kg of steel', '', true], ['calls answered in an hour', '', true], ['trips made by a van in a month', '', true],
  ['minutes for a booking', '', false], ['complaints for 1,000 orders', '', false], ['days from order to delivery', '', false], ['cost of an invoice', '₹ ', false], ['kg of waste for 100 kg of cloth', '', false], ['cost of a repair', '₹ ', false],
] as const;
const gapSay = (better: boolean, p: number) => `${better ? 'Positive' : 'Negative'} gap of ${near(p)}%`;
const signOfGap = computedTextTemplate({
  id: 'K26.gap-with-its-sign',
  conceptId: 'c5',
  difficulty: 'easy',
  build: retry((rng) => {
    const [what, sign, more] = rng.pick(MEASURES);
    const partner = rng.step(20, 80, 5);
    const p = rng.pick([10, 15, 20, 25, 30, 40, 50]);
    const up = rng.bool();
    const own = partner * (1 + (up ? p : -p) / 100);
    const byOwn = near((100 * Math.abs(own - partner)) / own);
    if (!whole(own) || Math.abs(byOwn - p) < 1) return null;
    const better = up === more;
    return {
      text: `${pickFirm(rng)} compares itself with a benchmarking partner. Measure: **${what}**. The firm has ${sign}${own}, the partner ${sign}${partner}. What is the performance gap?`,
      conventions: ['The gap is worked out as a percentage of the partner’s figure. It is positive where the firm does better than the partner, and negative where it does worse.'],
      hints: ['Is a high or a low figure good here?', 'The yardstick stands below the line.'],
      working: [
        { title: 'Difference', text: `${sign}${own} against ${sign}${partner}: ${sign}${near(Math.abs(own - partner))}` },
        { title: 'Of the partner’s figure', text: `${near(Math.abs(own - partner))} ÷ ${partner} = ${p}%` },
        { title: 'Good or bad', text: `Here ${more ? 'more' : 'less'} is better, and the firm has ${up ? 'more' : 'less'}: ${better ? 'positive' : 'negative'}` },
      ],
      explanation: `${gapSay(better, p)}. The sign speaks of better or worse, and not of a higher or lower figure. ${better ? 'Here the partner may learn from the firm.' : 'Here the firm has something to learn.'}`,
      correct: gapSay(better, p),
      errors: [
        err(gapSay(!better, p), 'Gave the gap the wrong sign.', `For this measure ${more ? 'a high' : 'a low'} figure is good.`, true),
        err(gapSay(better, byOwn), 'Divided by the firm’s own figure.', 'The partner is the yardstick.'),
        err(gapSay(!better, byOwn), 'Gave the gap the wrong sign, and divided by the firm’s own figure.', 'The partner is the yardstick, and the sign tells who does better.'),
      ],
    };
  }),
  check: (q) => {
    const [, own = '', partner = ''] = /has (?:₹ )?([\d,.]+), the partner (?:₹ )?([\d,.]+)\./.exec(q.prompt.text) ?? [];
    const more = MEASURES.find(([w]) => q.prompt.text.includes(`**${w}**`))?.[2];
    const d = Number(own) / Number(partner) - 1;
    return gapSay(more === d > 0, near(Math.abs(d) * 100));
  },
});

const worth = figureTemplate({
  id: 'K26.what-the-gap-is-worth',
  conceptId: 'c5',
  difficulty: 'easy',
  format: RUPEES,
  build: retry((rng) => {
    const w = rng.pick(WORK);
    const b = rng.step(20, 120, 2);
    const a = b + rng.step(10, 80, 2);
    const n = rng.step(2000, 20_000, 500);
    const big = rng.step(4000, 40_000, 1000);
    const s = rng.pick([40, 50, 60, 70, 75, 80]);
    if (big === n) return null;
    const answer = (n * (a - b) * s) / 100;
    return {
      text: `${pickFirm(rng)} ${w.doing}, ${count(n)} a year at ${rupees(a)} each. Its benchmarking partner has ${count(big)} a year at ${rupees(b)} each, worked out by the same rules. The team finds that **${s}% of the gap** can be closed. The rest comes from things that the firm cannot change. How much would the firm save in a year?`,
      hints: ['How large is the gap in one piece of work?', 'For how many pieces does the firm pay?'],
      working: [
        { title: `Gap for one ${w.one}`, text: `${rupees(a)} − ${rupees(b)} = ${rupees(a - b)}` },
        { title: 'Whole gap in a year', text: `${count(n)} × ${rupees(a - b)} = ${rupees(n * (a - b))}` },
        { title: 'Part that can be closed', text: `${s}% = ${rupees(answer)}` },
      ],
      explanation: `${rupees(answer)}. The cost of the partner is not yet the target. The target is ${rupees(a)} − ${s}% of ${rupees(a - b)} = ${rate(a - ((a - b) * s) / 100)} for ${an(w.one)}.`,
      answer,
      errors: keyed(rng, wholeSlips([
        err(n * (a - b), 'Took the whole gap.', `Only ${s}% of it can be closed.`),
        err((big * (a - b) * s) / 100, 'Took the volume of the partner.', 'The firm saves on its own work only.'),
        err((n * (a - b) * (100 - s)) / 100, 'Took the part that remains.', `${s}% is the part that can be closed.`),
        err((n * a * s) / 100, 'Took the share of the whole cost.', 'The share belongs to the gap.'),
        err(n * (a - (b * s) / 100), 'Took the share of the partner’s cost.', 'The share belongs to the gap.'),
      ]), 2),
    };
  }),
  check: (q) => { const [a = NaN, b = NaN] = amounts(q); return (grab(q, /, ([\d,]+) a year at/) * (a - b) * (percents(q)[0] ?? NaN)) / 100; },
});

// ---------------------------------------------------------------- measure and partner

const dearCheap = (x: number, one: string) => `${x > 0 ? 'Dearer' : 'Cheaper'} by ${rate(Math.abs(x) / 100)} for ${an(one)}`;
const rightCost = computedTextTemplate({
  id: 'K26.cost-with-its-errors',
  conceptId: 'c3',
  difficulty: 'medium',
  build: retry((rng) => {
    const w = rng.pick([['order', 'orders'], ['parcel', 'parcels'], ['invoice', 'invoices'], ['booking', 'bookings']] as const);
    const [a, b] = [rng.step(24, 90, 1), rng.step(24, 90, 1)];
    const [fa, fb] = [rng.step(4, 60, 2), rng.step(4, 60, 2)];
    const r = rng.step(200, 900, 50);
    const paise = (x: number) => Math.round(x * 100);
    const answer = paise(a - b + ((fa - fb) * r) / 1000);
    // The quick look and the full look should often tell different stories.
    if (a === b || Math.abs(a - b) > 20 || Math.abs(fa - fb) < 6 || Math.abs(answer) < 150 || (Math.sign(a - b) === Math.sign(answer) && rng.bool(0.35))) return null;
    const errors = signedErrors(rng, answer, [
      err(paise(a - b), 'Compared the work only, without its errors.', 'Errors cost money too, though in another department.', true),
      err(paise(a - b - ((fa - fb) * r) / 1000), 'Took the errors off the cost.', 'An error adds to the cost.'),
      err(paise(a - b + (fa * r) / 1000), 'Added only the firm’s own errors.', 'The partner makes errors as well.'),
      err(paise(a - b + ((fa - fb) * r) / 100), `Took the errors for 100 ${w[1]}.`, 'They are given for 1,000.'),
    ], (x) => dearCheap(x, w[0]), { mistake: 'Took firm and partner for one another.', why: 'Compare the full cost of the firm with that of the partner.' });
    if (errors === null) return null;
    const cost = (x: number, f: number) => x + (f * r) / 1000;
    return {
      text: `${pickFirm(rng)} compares the handling of ${an(w[0])} with a partner of like size. An error is put right by another department, and this costs ${rupees(r)} each time in both firms. It is **not** in the cost of handling. How does the firm stand if errors are counted too?`,
      tables: [table(['Particulars', 'Firm', 'Partner'], [['Cost of handling one', rupees(a), rupees(b)], ['Errors in 1,000', String(fa), String(fb)]])],
      hints: [`What do the errors cost for each ${w[0]}?`],
      working: [
        { title: 'Firm', text: `${rupees(a)} + ${fa} × ${rupees(r)} ÷ 1,000 = ${rate(cost(a, fa))}` },
        { title: 'Partner', text: `${rupees(b)} + ${fb} × ${rupees(r)} ÷ 1,000 = ${rate(cost(b, fb))}` },
        { title: 'Difference', text: dearCheap(answer, w[0]) },
      ],
      explanation: `${dearCheap(answer, w[0])}. ${Math.sign(a - b) === Math.sign(answer) ? `The handling alone would show ${rupees(Math.abs(a - b))}.` : 'The handling alone would show the opposite.'} A measure for benchmarking has to catch the whole result of the work, or the wrong firm becomes the model.`,
      correct: dearCheap(answer, w[0]),
      errors,
    };
  }),
  check: (q) => {
    const full = (c: number) => val(q, 'Cost of handling one', c) + (val(q, 'Errors in 1,000', c) * (amounts(q)[0] ?? NaN)) / 1000;
    return dearCheap(Math.round((full(1) - full(2)) * 100), /handling of an? (\w+)/.exec(q.prompt.text)?.[1] ?? '');
  },
});

const PLACES = ['Agra', 'Bhopal', 'Cuttack', 'Erode', 'Hubli', 'Jammu', 'Kochi', 'Madurai', 'Nashik', 'Patna'] as const;
const yardstick = computedTextTemplate({
  id: 'K26.which-depot-is-the-yardstick',
  conceptId: 'c3',
  difficulty: 'medium',
  build: retry((rng) => {
    const names = rng.shuffle([...PLACES]).slice(0, 4);
    const least = rng.pick([94, 95, 96]);
    // Four depots: the right one, cheap but late, small total, very punctual.
    const unit = rng.step(60, 110, 2);
    const list = [
      { n: rng.step(3000, 6000, 100), u: unit, ok: least + rng.int(0, 1), role: 'right' },
      { n: rng.step(3000, 6000, 100), u: unit - rng.step(4, 16, 2), ok: least - rng.int(2, 6), role: 'late' },
      { n: rng.step(1200, 2200, 100), u: unit + rng.step(6, 24, 2), ok: least + rng.int(-1, 1), role: 'small' },
      { n: rng.step(3000, 6000, 100), u: unit + rng.step(6, 24, 2), ok: least + 3, role: 'punctual' },
    ].map((d, i) => ({ ...d, name: names[i] as string }));
    const total = (d: (typeof list)[number]) => d.n * d.u;
    const by = (role: string) => list.find((d) => d.role === role) as (typeof list)[number];
    const [right, late, small, best] = ['right', 'late', 'small', 'punctual'].map(by) as [(typeof list)[number], (typeof list)[number], (typeof list)[number], (typeof list)[number]];
    if (list.some((d) => d !== small && total(d) <= total(small)) || small.u === best.u) return null;
    return {
      text: `${pickFirm(rng)} compares the four depots from which it delivers. All costs are worked out by the same rules, and the towns are of like size. Customers insist that at least ${least}% of all deliveries arrive on time. Management wants one depot as the yardstick for the **cost of a delivery**. Which one should it be?`,
      tables: [table(['Depot', 'Deliveries', 'Cost of the month', 'On time'], rng.shuffle([...list]).map((d) => [d.name, count(d.n), rupees(total(d)), `${d.ok}%`]))],
      hints: ['Which depots do what customers insist on?', 'What does a delivery cost in each of them?'],
      working: [
        ...list.map((d) => ({ title: d.name, text: `${rupees(total(d))} ÷ ${count(d.n)} = ${rupees(d.u)}, ${d.ok}% on time` })),
        { title: 'Punctual enough', text: list.filter((d) => d.ok >= least).map((d) => d.name).join(', ') },
      ],
      explanation: `${right.name}. With ${rupees(right.u)} it has the lowest cost of a delivery among the depots that reach ${least}%. A yardstick has to be good at the thing that is compared, without failing in what customers need.`,
      correct: right.name,
      errors: [
        err(late.name, 'Took the lowest cost of a delivery without a look at the service.', `Only ${late.ok}% arrive on time. This may be the reason for the low cost.`, true),
        err(small.name, 'Took the lowest total cost.', `It also has the fewest deliveries. One costs ${rupees(small.u)}.`),
        err(best.name, 'Took the best service.', `It is the yardstick for punctual work. But a delivery costs ${rupees(best.u)}.`),
      ],
    };
  }),
  check: (q) => {
    const least = grab(q, /at least (\d+)%/);
    const rows = (q.prompt.tables?.[0]?.rows ?? []).map((r) => ({ name: r[0] ?? '', ok: Number.parseInt(r[3] ?? '', 10), u: Number((r[2] ?? '').replace(/\D/g, '')) / Number((r[1] ?? '').replace(/\D/g, '')) }));
    return rows.filter((r) => r.ok >= least).sort((x, y) => x.u - y.u)[0]?.name ?? '';
  },
});

// ---------------------------------------------------------------- causes of a gap

const timePart = figureTemplate({
  id: 'K26.gap-that-comes-from-time',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  build: retry((rng) => {
    const w = rng.pick(LONG);
    const [t1, t2] = [rng.step(20, 60, 2), rng.step(12, 40, 2)];
    const [r1, r2] = [rng.int(5, 14), rng.int(3, 10)];
    const n = rng.step(1000, 9000, 500);
    if (t1 - t2 < 4 || r1 - r2 < 1 || r2 < 0.6 * r1) return null;
    const answer = n * (t1 - t2) * r1;
    return {
      text: `${pickFirm(rng)} ${w.doing}, ${count(n)} a year. One ${w.one} takes ${t1} minutes, and a minute costs ${rupees(r1)}. In the partner firm it takes ${t2} minutes at ${rupees(r2)}. The partner works in a small town, where pay is lower, and the firm cannot move. Which part of the yearly gap comes from the **longer time**?`,
      conventions: ['The extra minutes are valued at what a minute costs the firm.'],
      hints: ['How many minutes fewer would the firm need with the partner’s way of working?'],
      working: [
        { title: 'Whole gap', text: `${count(n)} × (${rupees(t1 * r1)} − ${rupees(t2 * r2)}) = ${rupees(n * (t1 * r1 - t2 * r2))}` },
        { title: 'From the longer time', text: `${count(n)} × ${t1 - t2} minutes × ${rupees(r1)} = ${rupees(answer)}` },
        { title: 'From the dearer minute', text: `${count(n)} × ${t2} minutes × ${rupees(r1 - r2)} = ${rupees(n * t2 * (r1 - r2))}` },
      ],
      explanation: `${rupees(answer)}. This is the part from which the firm can learn: how does the partner need only ${t2} minutes? The dearer minute comes from the place, and no visit to the partner changes that.`,
      answer,
      errors: keyed(rng, [
        err(n * (t1 * r1 - t2 * r2), 'Gave the whole gap.', 'A part of it comes from lower pay in a small town.'),
        err(n * (t1 - t2) * r2, 'Valued the minutes at the partner’s cost.', 'The firm would save minutes at its own cost.'),
        err(n * t2 * (r1 - r2), 'Gave the part that comes from pay.', 'The question asks for the longer time.'),
        err(n * t1 * (r1 - r2), 'Took the pay for all of the firm’s minutes.', 'The question asks for the longer time.'),
        err(n * t1 * r1, 'Gave the whole cost of the firm.', 'Only the extra minutes belong to the gap in time.'),
      ], 2),
    };
  }),
  check: (q) => (grab(q, /, ([\d,]+) a year\./) * (grab(q, /takes (\d+) minutes, and/) - grab(q, /firm it takes (\d+) minutes/))) * (amounts(q)[0] ?? NaN),
});

const slowQuick = (x: number) => `${near(Math.abs(x) / 10)} ${Math.abs(x) === 10 ? 'minute' : 'minutes'} ${x > 0 ? 'slower' : 'quicker'}`;
const mix = computedTextTemplate({
  id: 'K26.averages-with-the-same-mix',
  conceptId: 'c5',
  difficulty: 'complex',
  build: retry((rng) => {
    const w = rng.pick(LONG);
    const [e, h] = [rng.step(8, 24, 1), rng.step(30, 80, 1)];
    const [pe, ph] = [e + rng.int(-5, 5), h + rng.int(-10, 10)];
    const own = rng.pick([30, 40, 50, 60, 70, 80]);
    const other = rng.pick([20, 30, 40, 50, 60, 70, 80, 90]);
    const avg = (x: number, y: number, s: number) => (x * (100 - s) + y * s) / 100;
    const ten = (x: number) => Math.round(x * 1e6) / 1e5;
    const answer = ten(avg(e, h, own) - avg(pe, ph, own));
    const raw = ten(avg(e, h, own) - avg(pe, ph, other));
    if (own === other || !whole(answer) || !whole(raw) || Math.abs(answer) < 8 || (Math.sign(raw) === Math.sign(answer) && rng.bool(0.5))) return null;
    const errors = signedErrors(rng, answer, [
      err(raw, 'Compared the two averages as they are.', 'The two firms do not have the same share of hard cases.', true),
      err(ten(avg(e, h, other) - avg(pe, ph, other)), 'Used the partner’s shares.', 'The question asks about the firm’s own mix.'),
      err(ten((e - pe + h - ph) / 2), 'Took the plain average of both kinds.', `Hard cases are ${own}% of the firm’s work, not a half.`),
      err(ten(h - ph), 'Looked at the hard cases only.', 'The simple ones count as well.'),
      err(ten(e - pe), 'Looked at the simple cases only.', 'The hard ones count as well.'),
    ], slowQuick, { mistake: 'Took firm and partner for one another.', why: 'More minutes than the partner means slower.' });
    if (errors === null) return null;
    const line = (x: number, y: number, s: number) => `${100 - s}% × ${x} + ${s}% × ${y} = ${near(avg(x, y, s))}`;
    return {
      text: `${pickFirm(rng)} ${w.doing}. On average it needs ${near(avg(e, h, own))} minutes for ${an(w.one)}, and its partner ${near(avg(pe, ph, other))}. But there are simple cases and hard ones, and the two firms get them in different shares. How does the firm stand on average, if the partner is measured **with the firm’s own mix of cases**?`,
      tables: [table(['Particulars', 'Firm', 'Partner'], [['Minutes for a simple case', String(e), String(pe)], ['Minutes for a hard case', String(h), String(ph)], ['Share of hard cases', `${own}%`, `${other}%`]])],
      hints: ['Leave the partner’s minutes, and change its shares.'],
      working: [
        { title: 'Firm', text: `${line(e, h, own)} minutes` },
        { title: 'Partner, with the firm’s mix', text: `${line(pe, ph, own)} minutes` },
        { title: 'Difference', text: slowQuick(answer) },
      ],
      explanation: `${slowQuick(answer)}. ${Math.sign(raw) === Math.sign(answer) ? `The plain averages show ${slowQuick(raw)}. The rest of that difference comes from the mix of cases.` : raw === 0 ? 'The plain averages show no difference at all.' : `The plain averages show the opposite, ${slowQuick(raw)}. This comes from the mix of cases, and not from the work.`} Before a gap is explained, like has to be compared with like.`,
      correct: slowQuick(answer),
      errors,
    };
  }),
  check: (q) => {
    const s = Number.parseInt(q.prompt.tables?.[0]?.rows[2]?.[1] ?? '', 10) / 100;
    const d = (label: string) => val(q, label, 1) - val(q, label, 2);
    return slowQuick(Math.round(10 * ((1 - s) * d('Minutes for a simple case') + s * d('Minutes for a hard case'))));
  },
});

// ---------------------------------------------------------------- closing the gap

const years = figureTemplate({
  id: 'K26.years-until-the-partner-is-reached',
  conceptId: 'c6',
  difficulty: 'medium',
  format: COUNT,
  build: retry((rng) => {
    const w = rng.pick(LONG);
    const y = rng.int(1, 5);
    const x = y + rng.int(1, 7);
    const n = rng.int(3, 12);
    const p = rng.int(y * n + 5, y * n + 40);
    const a = p + n * (x - y);
    return {
      text: `${pickFirm(rng)} ${w.doing}. One ${w.one} takes ${a} minutes. The partner needs ${p} minutes. The firm can cut its time by ${x} ${x === 1 ? 'minute' : 'minutes'} each year. The partner also goes on improving, by ${y} ${y === 1 ? 'minute' : 'minutes'} a year. After **how many years** has the firm caught up?`,
      hints: ['By how much does the gap shrink in a year?'],
      working: [
        { title: 'Gap today', text: `${a} − ${p} = ${a - p} minutes` },
        { title: 'It shrinks each year by', text: `${x} − ${y} = ${x - y}` },
        { title: 'Years', text: `${a - p} ÷ ${x - y} = ${n}` },
      ],
      explanation: `${n} years. Then both need ${p - n * y} minutes. The best firm does not wait, so a benchmark has to be measured again from time to time.`,
      answer: n,
      errors: keyed(rng, [
        err(Math.ceil((a - p) / x), 'Let the partner stand still.', `The partner gets better too, by ${y} a year.`),
        err(Math.ceil((a - p) / (x + y)), 'Added the two improvements.', 'The partner moves in the same direction and runs ahead.'),
        err(Math.ceil(a / x), 'Took the firm’s whole time.', 'Only the gap has to be closed.'),
        err(Math.ceil((a - p) / y), 'Divided by the partner’s improvement.', 'The gap shrinks by the difference of the two.'),
        err(a - p, 'Gave the gap in minutes.', 'Divide it by what is gained in a year.'),
      ], 2),
    };
  }),
  check: (q) => (grab(q, /takes (\d+) minutes/) - grab(q, /needs (\d+) minutes/)) / (grab(q, /its time by (\d+)/) - grab(q, /improving, by (\d+)/)),
});

const moving = figureTemplate({
  id: 'K26.saving-when-the-partner-moves-on',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build: retry((rng) => {
    const w = rng.pick(LONG);
    const p = rng.step(100, 500, 20);
    const r = rng.pick([5, 10, 15, 20]);
    const then = (p * (100 - r) ** 2) / 10_000;
    const a = p + rng.step(20, 200, 10);
    const n = rng.step(1000, 9000, 500);
    if (!whole(n * then) || !whole((n * p * (100 - r)) / 100)) return null;
    const answer = n * (a - then);
    return {
      text: `${pickFirm(rng)} ${w.doing}, ${count(n)} a year at ${rupees(a)} each. The partner’s cost is ${rupees(p)} and falls by ${r}% each year. The firm wants to be level with the partner **two years from now**. By how much must the cost of its year’s work then be lower than today?`,
      conventions: ['The number of cases stays the same, and so do all prices.'],
      hints: ['What will the partner’s cost be in two years?'],
      working: [
        { title: 'Partner in two years', text: `${rupees(p)} × ${dec((100 - r) / 100, 2)} × ${dec((100 - r) / 100, 2)} = ${rate(then)}` },
        { title: `Cut for one ${w.one}`, text: `${rupees(a)} − ${rate(then)} = ${rate(a - then)}` },
        { title: 'In a year', text: `${count(n)} × ${rate(a - then)} = ${rupees(answer)}` },
      ],
      explanation: `${rupees(answer)}. Today’s gap is ${rupees(n * (a - p))}. A target taken from today’s figure of the partner would leave the firm behind again when it is reached.`,
      answer,
      errors: keyed(rng, wholeSlips([
        err(n * (a - p), 'Aimed at the partner’s cost of today.', `It falls by ${r}% each year.`),
        err(n * (a - (p * (100 - r)) / 100), 'Let the partner improve for one year only.', 'Two years pass.'),
        err(n * then, 'Gave the cost that is left.', 'The question asks for the cut.'),
        err((n * a * (10_000 - (100 - r) ** 2)) / 10_000, 'Cut the firm’s cost at the rate of the partner.', 'At the same rate the firm would never catch up.'),
        err((n * (a - p) * (100 - r) ** 2) / 10_000, 'Let the gap shrink by the partner’s rate.', 'If the partner gets cheaper, the gap grows.'),
      ]), 2),
    };
  }),
  check: (q) => { const [a = NaN, p = NaN] = amounts(q); return grab(q, /, ([\d,]+) a year at/) * (a - p * (1 - (percents(q)[0] ?? NaN) / 100) ** 2); },
});

const firstYear = figureTemplate({
  id: 'K26.gain-in-the-first-year',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build: retry((rng) => {
    const w = rng.pick(WORK);
    const n = rng.step(6000, 48_000, 1200);
    const s = rng.pick([40, 50, 60, 70, 75, 80]);
    const save = rng.step(20, 90, 5);
    const start = rng.int(2, 6);
    const left = 12 - start;
    const [run, once] = [rng.step(5000, 30_000, 1000), rng.step(50_000, 400_000, 10_000)];
    const gross = (n * s * save * left) / 1200;
    const answer = gross - run * left - once;
    if (!whole(gross, (n * s * left) / 1200) || answer < 20_000) return null;
    return {
      text: `${pickFirm(rng)} ${w.doing}, ${count(n)} a year, spread evenly. After a visit to its partner it will work in a new way that saves ${rupees(save)} for ${an(w.one)}. The new way fits only ${s}% of the cases. The others go on as before. Study and training cost ${rupees(once)} once. The new software costs ${rupees(run)} a month from the day when the new way begins, which is **after ${start} months**. What is the net gain in the first 12 months?`,
      hints: ['In how many months, and for how many cases, is something saved?'],
      working: [
        { title: 'Cases in the new way', text: `${count(n)} × ${left} ÷ 12 × ${s}% = ${count((n * s * left) / 1200)}` },
        { title: 'Saved', text: `× ${rupees(save)} = ${rupees(gross)}` },
        { title: 'Software', text: `${left} × ${rupees(run)} = ${rupees(run * left)}` },
        { title: 'Net gain', text: `${rupees(gross)} − ${rupees(run * left)} − ${rupees(once)} = ${rupees(answer)}` },
      ],
      explanation: `${rupees(answer)}. A practice seldom fits all the work of another firm, and it does not start on the day of the visit. Both belong in the sum before a promise is made.`,
      answer,
      errors: keyed(rng, wholeSlips([
        err((n * save * left) / 12 - run * left - once, 'Counted all cases.', `The new way fits ${s}% of them.`),
        err((n * s * save) / 100 - run * 12 - once, 'Counted the full year.', `In the first ${start} months nothing is saved.`),
        err(gross - run * left, 'Forgot the study and the training.', 'They are paid in this year as well.'),
        err(gross - once, 'Forgot the software.', 'It has to be paid each month.'),
        err(gross - run * 12 - once, 'Paid for the software from the first month.', 'It is paid from the day when the new way begins.'),
      ]), 2),
    };
  }),
  check: (q) => {
    const [save = NaN, once = NaN, run = NaN] = amounts(q);
    const months = 12 - grab(q, /after (\d+) months/);
    return months * ((grab(q, /, ([\d,]+) a year, spread/) / 12) * ((percents(q)[0] ?? NaN) / 100) * save - run) - once;
  },
});

const least = figureTemplate({
  id: 'K26.least-part-of-the-gap',
  conceptId: 'c6',
  difficulty: 'complex',
  format: SHARE,
  build: retry((rng) => {
    const w = rng.pick(WORK);
    const b = rng.step(20, 100, 5);
    const g = rng.step(20, 100, 5);
    const n = rng.step(4000, 20_000, 1000);
    const gap = n * g;
    const y = rng.pick([2, 3, 4]);
    const answer = rng.int(12, 85);
    const run = rng.step(20_000, 200_000, 5000);
    const once = y * ((gap * answer) / 100 - run);
    if (!whole(once) || once % 1000 !== 0 || once < 60_000) return null;
    const p = (x: number) => Math.round(x * 100);
    return {
      text: `${pickFirm(rng)} ${w.doing}, ${count(n)} a year at ${rupees(b + g)} each. A benchmarking partner spends ${rupees(b)} each. A programme to learn from the partner would cost ${rupees(once)} at the start and ${rupees(run)} in each year. The board agrees only if the programme pays for itself **within ${y} years**. Which part of the gap must be closed at least?`,
      conventions: ['The part is closed at once and stays closed. Interest is left out.'],
      hints: ['What does the programme cost for a year, if its first cost is spread?', 'What would the whole gap be worth in a year?'],
      working: [
        { title: 'Whole gap in a year', text: `${count(n)} × ${rupees(g)} = ${rupees(gap)}` },
        { title: 'Must be saved in a year', text: `${rupees(once)} ÷ ${y} + ${rupees(run)} = ${rupees(once / y + run)}` },
        { title: 'Part of the gap', text: `${rupees(once / y + run)} ÷ ${rupees(gap)} = ${answer}%` },
      ],
      explanation: `${answer}%. Now the team can ask a clear question: is it likely that so much of the gap comes from ways of working that the firm can copy? ${answer > 60 ? 'This is a lot. Size, place and kind of cases must explain very little of the gap.' : 'If a large part comes from size or place, even this may be hard.'}`,
      answer,
      errors: keyed(rng, atMostAll([
        err(p(once / y / gap), 'Left out the yearly cost.', 'It must be earned as well.'),
        err(p((once + run) / gap), 'Wanted all of it back in one year.', `The board gives ${y} years.`),
        err(p((once + run) / y / gap), 'Spread the yearly cost too.', 'It falls due in each year.'),
        err(p((once / y + run) / (n * (b + g))), 'Divided by the whole cost of the firm.', 'The question asks for a part of the gap.'),
        err(p((once / y + run) / (n * b)), 'Divided by the cost at the partner’s level.', 'The question asks for a part of the gap.'),
        err(100 - answer, 'Gave the part that may stay open.', 'The question asks for the part that must be closed.'),
      ]), 2),
    };
  }),
  check: (q) => {
    const [a = NaN, b = NaN, once = NaN, run = NaN] = amounts(q);
    return (100 * (once / grab(q, /within (\d+) years/) + run)) / (grab(q, /, ([\d,]+) a year at/) * (a - b));
  },
});

export const figureTemplates: Template[] = [signOfGap, worth, rightCost, yardstick, timePart, mix, years, moving, firstYear, least].map((t: Template<McqQuestion>) => twoMarks(t));
