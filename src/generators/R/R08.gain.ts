/** R08 templates on relative cost and the building of a swap (c2, c3) and on the use of a swap by an investor (c6). */
import type { Table } from '@/content/types';
import { cheapestShare, swapGain } from '@/engine/markets/swaps';
import type { Template } from '../api';
import type { Rng } from '../rng';
import {
  BP_NOTE, POINTS, RATE, RUPEES, bps, computedTextTemplate, crores, CRORE, err, figureTemplate, grab, keyed, marginIn, overRef, patiently, pickBank, pickBorrower, rupees, threeBorrowers, twoBorrowers, twoMarks,
} from './R08.shared';

/** Two borrowers in basis points; the first is the stronger one. `wide`: the gap is wider in the fixed market. */
interface Pair {
  a: string;
  b: string;
  fa: number;
  fb: number;
  ma: number;
  mb: number;
  gain: number;
  wide: boolean;
}
function drawPair(rng: Rng, unit = 5): Pair {
  const [a, b] = twoBorrowers(rng);
  const wide = rng.bool(0.6);
  const small = rng.int(4, 12) * 5;
  const large = small + rng.int(6, 20) * unit;
  const fa = rng.int(150, 190) * 5;
  const ma = rng.int(0, 10) * 5;
  const [fg, mg] = wide ? [large, small] : [small, large];
  return { a, b, fa, ma, fb: fa + fg, mb: ma + mg, gain: swapGain({ fixed: fa, margin: ma }, { fixed: fa + fg, margin: ma + mg }).total, wide };
}
const offers = (p: Pair): Table => ({ head: ['Borrower', 'Fixed rate', 'Floating rate'], rows: [[p.a, bps(p.fa), overRef(p.ma)], [p.b, bps(p.fb), overRef(p.mb)]] });
type Q = { prompt: { text: string; tables?: Table[] } };
/** The offers read back from the table, in basis points: [name, fixed, margin]. */
const read = (q: Q): [string, number, number][] => (q.prompt.tables?.[0]?.rows ?? []).map((r) => [r[0] ?? '', Math.round(parseFloat(r[1] ?? '') * 100), marginIn(r[2] ?? '')]);
const SAME = 'Both loans are of the same size and life. Rates are for a year.';

// ---------------------------------------------------------------- c2

const wholeGain = figureTemplate({
  id: 'R08.whole-gain-from-relative-cost',
  conceptId: 'c2',
  difficulty: 'easy',
  format: RATE,
  build(rng) {
    const p = drawPair(rng);
    const [fg, mg] = [p.fb - p.fa, p.mb - p.ma];
    const [wantsA, wantsB] = p.wide ? ['floating', 'fixed'] : ['fixed', 'floating'];
    return {
      text: `Two companies need loans and get the offers in the table. ${p.a} would like to pay a ${wantsA} rate, ${p.b} a ${wantsB} rate. How many per cent a year can the two save **together** if they arrange a swap, before any fee of a bank?`,
      tables: [offers(p)],
      conventions: [SAME],
      hints: ['By how much is the weaker company dearer in each market?', 'Compare the two gaps.'],
      working: [
        { title: 'Gap in the fixed market', text: `${bps(p.fb)} − ${bps(p.fa)} = ${bps(fg)}` },
        { title: 'Gap in the floating market', text: `${bps(p.mb)} − ${bps(p.ma)} = ${bps(mg)}` },
        { title: 'Saving of both', text: `${bps(Math.max(fg, mg))} − ${bps(Math.min(fg, mg))} = ${bps(p.gain)}` },
      ],
      explanation: `${p.a} is cheaper in both markets, but its lead is larger in the ${p.wide ? 'fixed' : 'floating'} one. If each borrows where it is relatively better off, the two loans together cost ${bps(p.gain)} less than the two loans they want.`,
      answer: p.gain / 100,
      errors: keyed(rng, [
        err((fg + mg) / 100, 'Added the two gaps.', 'The saving is the difference between them.'),
        err(Math.max(fg, mg) / 100, 'Took the wider gap alone.', `The other loan costs ${p.b} more as well, by ${bps(Math.min(fg, mg))}.`),
        err(Math.min(fg, mg) / 100, 'Took the narrower gap alone.', 'Compare both gaps. Their difference can be saved.'),
        err(p.gain / 200, 'Gave the share of one company.', 'The question asks for both together.'),
      ], 2),
    };
  },
  check(q) {
    const [x, y] = read(q) as [[string, number, number], [string, number, number]];
    // What they want costs, less what the exchange costs.
    return Math.abs(x[1] + y[2] - (y[1] + x[2])) / 100;
  },
});

const whoBorrows = computedTextTemplate({
  id: 'R08.who-borrows-where-before-a-swap',
  conceptId: 'c2',
  difficulty: 'medium',
  build(rng) {
    const p = drawPair(rng);
    const [fg, mg] = [p.fb - p.fa, p.mb - p.ma];
    const plan = (aFixed: boolean, save: number) => `${p.a} ${aFixed ? 'fixed' : 'floating'}, ${p.b} ${aFixed ? 'floating' : 'fixed'}, saving ${bps(save)}`;
    return {
      text: `The table shows what two companies would pay for a loan. They think of a swap. In which market should each of them borrow, and how much do both save together in a year against the opposite choice?`,
      tables: [offers(p)],
      conventions: [SAME, 'Leave out the fee of a bank.'],
      hints: ['The stronger company borrows where its lead is larger.'],
      working: [
        { title: 'Gaps', text: `Fixed: ${bps(fg)}. Floating: ${bps(mg)}` },
        { title: 'Where each is relatively better off', text: `${p.a} in the ${p.wide ? 'fixed' : 'floating'} market, ${p.b} in the ${p.wide ? 'floating' : 'fixed'} market` },
        { title: 'Saving', text: `${bps(Math.max(fg, mg))} − ${bps(Math.min(fg, mg))} = ${bps(p.gain)}` },
      ],
      explanation: `${p.b} pays more in both markets, but its handicap is smaller in the ${p.wide ? 'floating' : 'fixed'} one. After the loans are taken, the swap gives each company the kind of rate that it wants.`,
      correct: plan(p.wide, p.gain),
      errors: [
        err(plan(!p.wide, p.gain), 'Turned the two markets round.', `The lead of ${p.a} is larger in the ${p.wide ? 'fixed' : 'floating'} market.`, true),
        err(plan(p.wide, fg + mg), 'Added the two gaps.', 'The saving is the difference between them.'),
        err(plan(!p.wide, fg + mg), 'Turned the markets round and added the gaps.', 'Each borrows where it is relatively better off, and the saving is the difference between the gaps.'),
        err(plan(p.wide, Math.max(fg, mg)), 'Took the wider gap for the saving.', `In the other market ${p.b} pays ${bps(Math.min(fg, mg))} more too.`),
      ],
    };
  },
  check(q) {
    const [x, y] = read(q) as [[string, number, number], [string, number, number]];
    const [one, two] = [x[1] + y[2], y[1] + x[2]];
    return `${x[0]} ${one < two ? 'fixed' : 'floating'}, ${y[0]} ${one < two ? 'floating' : 'fixed'}, saving ${bps(Math.abs(one - two))}`;
  },
});

const costAfterShare = computedTextTemplate({
  id: 'R08.cost-after-the-gain-is-shared',
  conceptId: 'c2',
  difficulty: 'medium',
  build(rng) {
    const p = drawPair(rng, 10);
    const [s, t] = rng.pick([[60, 40], [70, 30], [40, 60], [30, 70], [80, 20], [20, 80]] as const);
    const fee = rng.pick([0, 10, 20]);
    const left = p.gain - fee;
    const [ga, gb] = [(left * s) / 100, (left * t) / 100];
    if (left < 30 || !Number.isInteger(ga) || !Number.isInteger(gb)) return null;
    // Each wants the market in which it is relatively worse off.
    const askA = rng.bool();
    const [who, own, other, floats, start] = askA ? [p.a, ga, gb, p.wide, p.wide ? p.ma : p.fa] : [p.b, gb, ga, !p.wide, p.wide ? p.fb : p.mb];
    const show = (bp: number) => (floats ? overRef(bp) : bps(bp));
    const kind = floats ? 'floating' : 'fixed';
    return {
      text: `${p.a} wants a ${p.wide ? 'floating' : 'fixed'} rate and ${p.b} a ${p.wide ? 'fixed' : 'floating'} rate. Each borrows in the other market, and they exchange the interest through a swap.${fee > 0 ? ` A bank gets ${bps(fee)} a year for its help.` : ''} ${fee > 0 ? 'What is then left of the whole saving' : 'The whole saving'} is shared in the ratio ${s / 10}:${t / 10} between ${p.a} and ${p.b}. What does the loan cost ${who} after the swap?`,
      tables: [offers(p)],
      conventions: [SAME],
      hints: ['How large is the whole saving?', `What would ${who} pay for a ${kind} rate loan without the swap?`],
      working: [
        { title: 'Whole saving', text: `${bps(Math.max(p.fb - p.fa, p.mb - p.ma))} − ${bps(Math.min(p.fb - p.fa, p.mb - p.ma))} = ${bps(p.gain)}${fee > 0 ? `, less ${bps(fee)} for the bank = ${bps(left)}` : ''}` },
        { title: `Share of ${who}`, text: `${bps(left)} × ${askA ? s : t}% = ${bps(own)}` },
        { title: 'Cost after the swap', text: `${show(start)} less ${bps(own)} = ${show(start - own)}` },
      ],
      explanation: `The saving is reckoned from the ${kind} rate that ${who} would have had to pay by itself, and not from the loan that it takes in the other market.`,
      correct: show(start - own),
      errors: [
        err(show(start - other), 'Took the share of the other company.', `${who} gets ${askA ? s : t}% of ${bps(left)}.`, true),
        err(show(start - left), 'Took off the whole saving.', 'It is shared between the two.'),
        err(show(start + own), 'Added the saving to the cost.', 'It makes the loan cheaper.'),
        ...(fee > 0 ? [err(show(start - (p.gain * (askA ? s : t)) / 100), 'Forgot the fee of the bank.', `Only ${bps(left)} is left to share.`)] : []),
        err(show((floats ? p.ma + p.mb - start : p.fa + p.fb - start) - own), 'Started from the rate of the other company.', `Without the swap, ${who} would pay ${show(start)}.`),
      ],
    };
  },
  check(q) {
    const rows = read(q) as [[string, number, number], [string, number, number]];
    const [one, two] = [rows[0][1] + rows[1][2], rows[1][1] + rows[0][2]];
    const m = /ratio (\d+):(\d+) between/.exec(q.prompt.text);
    const fee = Math.round(100 * (grab(q, /bank gets ([\d.]+)%/) || 0));
    const i = q.prompt.text.includes(`cost ${rows[0][0]} after`) ? 0 : 1;
    const own = ((Math.abs(one - two) - fee) * Number(m?.[i + 1])) / 10;
    // One is cheaper: the first borrower takes the fixed loan and so wants a floating rate.
    const floats = one < two === (i === 0);
    return floats ? overRef(rows[i][2] - own) : bps(rows[i][1] - own);
  },
});

const threeParties = figureTemplate({
  id: 'R08.saving-in-a-swap-of-three',
  conceptId: 'c2',
  difficulty: 'complex',
  format: RATE,
  build: patiently((rng) => {
    const names = threeBorrowers(rng);
    const cost = names.map(() => [rng.int(2, 16) * 5, rng.int(2, 16) * 5, rng.int(160, 180) * 5]);
    const wanted = cost.reduce((s, r, i) => s + (r[i] as number), 0);
    const best = cheapestShare(cost);
    const gain = wanted - best.sum;
    // Every company must take a loan that it does not want, so that all three are needed.
    if (gain < 45 || gain % 15 !== 0 || best.kinds.some((k, i) => k === i)) return null;
    const c = (i: number, k: number) => cost[i]?.[k] as number;
    const twoOnly = Math.max(...[[0, 1], [0, 2], [1, 2]].map(([i, j]) => c(i as number, i as number) + c(j as number, j as number) - c(i as number, j as number) - c(j as number, i as number)));
    const ways = cheapestCount(cost, best.sum);
    if (ways !== 1) return null;
    const lowest = sumOf([0, 1, 2].map((k) => Math.min(...[0, 1, 2].map((i) => c(i, k)))));
    const kinds = ['bill', 'overnight', 'fixed'];
    const heads = ['Tied to the bill rate', 'Tied to the overnight rate', 'Fixed rate'];
    return {
      text: `Three companies borrow the same sum for the same time. ${names[0]} wants a rate tied to the Treasury bill rate, ${names[1]} one tied to the overnight rate, and ${names[2]} a fixed rate. Each may borrow in any market, but each market is used by one of them only. A swap between the three then gives each the kind of rate that it wants. If the largest possible saving is shared equally, how many per cent a year does **each** company save?`,
      tables: [{ head: ['Borrower', ...heads], rows: names.map((x, i) => [x, `bill rate + ${bps(c(i, 0))}`, `overnight rate + ${bps(c(i, 1))}`, bps(c(i, 2))]) }],
      conventions: ['Leave out the fee of a bank. In the sum of all three costs, the bill rate and the overnight rate appear once whoever borrows where, so they cancel out.'],
      hints: ['Add up margins and fixed rate for the loans that they want.', 'Then look for the cheapest way to share out the three markets.'],
      working: [
        { title: 'Loans that they want', text: `${bps(c(0, 0))} + ${bps(c(1, 1))} + ${bps(c(2, 2))} = ${bps(wanted)}` },
        { title: 'Cheapest way', text: `${names.map((x, i) => `${x}: ${kinds[best.kinds[i] as number]} ${bps(c(i, best.kinds[i] as number))}`).join(', ')}. Together ${bps(best.sum)}` },
        { title: 'Saving', text: `${bps(wanted)} − ${bps(best.sum)} = ${bps(gain)}, or ${bps(gain / 3)} for each` },
      ],
      explanation: 'With three parties, gaps cannot be compared in pairs only. Add up the cost of each way to share out the markets. There are six ways, and the two reference rates are the same in all of them.',
      answer: gain / 300,
      errors: keyed(rng, [
        err(gain / 100, 'Gave the saving of all three together.', 'It is shared by three companies.'),
        err(twoOnly / 300, 'Looked only at an exchange between two of them.', 'If all three take part, more can be saved.'),
        err(gain / 200, 'Shared the saving between two.', 'Three companies take part.'),
        err(twoOnly / 200, 'Let only two of them exchange, and shared between these two.', 'All three take part, and all three get the same share.'),
        err((wanted - lowest) / 300, 'Took the lowest offer in each market.', 'One company would then have to take two of the loans.'),
      ], 2),
    };
  }, 12),
  check(q) {
    const cost = (q.prompt.tables?.[0]?.rows ?? []).map((r) => r.slice(1).map((s) => Math.round(100 * Number(/(\d+\.\d+)%/.exec(s)?.[1]))));
    const at = (i: number, k: number) => cost[i]?.[k] as number;
    const orders = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]].map((p) => p.reduce((s, k, i) => s + at(i, k), 0));
    return ((orders[0] as number) - Math.min(...orders)) / 300;
  },
});
const sumOf = (xs: readonly number[]): number => xs.reduce((x, y) => x + y, 0);
/** How many ways of sharing out the three markets cost just this much. */
function cheapestCount(cost: readonly (readonly number[])[], sum: number): number {
  return [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]].filter((p) => p.reduce((s, k, i) => s + (cost[i]?.[k] as number), 0) === sum).length;
}

// ---------------------------------------------------------------- c3

const allIn = figureTemplate({
  id: 'R08.fixed-cost-of-a-floating-loan-with-a-swap',
  conceptId: 'c3',
  difficulty: 'easy',
  format: RATE,
  build(rng) {
    const [m, s, today] = [rng.int(8, 40) * 5, rng.int(130, 170) * 5, rng.int(110, 128) * 5];
    if (Math.abs(today + m - s) < 15) return null;
    const who = pickBorrower(rng);
    return {
      text: `${who} has a loan at the reference rate + ${bps(m)}. The reference rate stands at ${bps(today)}. ${pickBank(rng)} offers a swap for the same sum, life and dates: ${who} pays ${bps(s)} fixed and receives the reference rate. What does the loan cost in all with the swap, in per cent a year?`,
      conventions: ['Loan and swap reckon interest in the same way.'],
      hints: ['What is paid to the lender, what to the bank, and what comes in?'],
      working: [
        { title: 'Going out', text: `Reference rate + ${bps(m)} to the lender, and ${bps(s)} to the bank` },
        { title: 'Coming in', text: 'Reference rate from the bank' },
        { title: 'Cost', text: `${bps(s)} + ${bps(m)} = ${bps(s + m)}` },
      ],
      explanation: 'The reference rate comes in and goes out again, so its height no longer matters. The margin of the loan stays with the borrower.',
      answer: (s + m) / 100,
      errors: keyed(rng, [
        err(s / 100, 'Forgot the margin of the loan.', `The swap brings the reference rate only. The ${bps(m)} above it is still due.`),
        err((s - m) / 100, 'Took the margin off.', 'The borrower pays the margin, so it comes on top.'),
        err((today + m) / 100, 'Gave the cost of today without the swap.', 'With the swap the cost is fixed.'),
        err((s + m + today) / 100, 'Added the reference rate as well.', 'It is received from the bank and passed on to the lender.'),
      ], 2),
    };
  },
  check: (q) => grab(q, /rate \+ ([\d.]+)%/) + grab(q, /pays ([\d.]+)% fixed/),
});

const rateFromBank = figureTemplate({
  id: 'R08.fixed-rate-that-the-bank-has-to-pay',
  conceptId: 'c3',
  difficulty: 'complex',
  format: RATE,
  build(rng) {
    const p = drawPair(rng, 10);
    if (!p.wide) return null;
    const cut = rng.pick([10, 20, 30]);
    const left = p.gain - cut;
    if (left < 40 || left % 10 !== 0) return null;
    const half = left / 2;
    const forA = rng.bool();
    // A borrows fixed, pays the reference rate and receives x. B borrows floating, receives the reference rate and pays y.
    const x = p.fa - p.ma + half;
    const y = p.fb - half - p.mb;
    const bank = pickBank(rng);
    const answer = forA ? x : y;
    return {
      text: `${p.a} borrows at its fixed rate and ${p.b} at its floating rate. ${bank} stands between them with two swaps. In both, the floating side is just the reference rate. ${bank} keeps ${bps(cut)} a year, and the two companies share the rest of the saving equally. Which fixed rate must ${forA ? `${bank} pay to ${p.a}` : `${p.b} pay to ${bank}`}?`,
      tables: [offers(p)],
      conventions: [SAME],
      hints: [`What should the loan of ${forA ? p.a : p.b} cost in the end?`, 'Then put together what it pays and what it gets, and solve for the rate that is missing.'],
      working: [
        { title: 'Saving for each', text: `${bps(p.fb - p.fa)} − ${bps(p.mb - p.ma)} − ${bps(cut)} = ${bps(left)}, so ${bps(half)} for each` },
        forA
          ? { title: `Cost of ${p.a} in the end`, text: `${overRef(p.ma)} less ${bps(half)} = ${overRef(p.ma - half)}` }
          : { title: `Cost of ${p.b} in the end`, text: `${bps(p.fb)} − ${bps(half)} = ${bps(p.fb - half)}` },
        forA
          ? { title: 'Missing rate', text: `${bps(p.fa)} + reference rate − rate = ${overRef(p.ma - half)}, so the rate is ${bps(x)}` }
          : { title: 'Missing rate', text: `${overRef(p.mb)} − reference rate + rate = ${bps(p.fb - half)}, so the rate is ${bps(y)}` },
      ],
      explanation: `${p.a} receives ${bps(x)} and ${p.b} pays ${bps(y)}. The difference of ${bps(y - x)} is what the bank keeps.`,
      answer: answer / 100,
      errors: keyed(rng, forA ? [
        err(y / 100, 'Gave the rate of the other swap.', `This is what ${p.b} pays. The bank keeps ${bps(cut)} of it.`),
        err((p.fa - p.ma) / 100, `Left the saving of ${p.a} out.`, `It is to end ${bps(half)} below its own floating rate.`),
        err((p.fa - p.ma - half) / 100, 'Took the saving off.', `The more ${p.a} receives, the cheaper its loan. So its saving comes on top.`),
        err((p.fa + p.ma + half) / 100, 'Added the margin instead of taking it off.', `${p.a} wants to pay less than ${overRef(p.ma)}, and pays the bare reference rate to the bank.`),
        err(p.fa / 100, `Passed on the fixed rate of ${p.a}.`, `Then its loan would cost the bare reference rate.`),
      ] : [
        err(x / 100, 'Gave the rate of the other swap.', `This is what ${p.a} receives. The bank adds ${bps(cut)}.`),
        err((p.fb - half) / 100, 'Forgot the margin that the lender gets.', `${p.b} also pays ${bps(p.mb)} above the reference rate to its lender.`),
        err((p.fb - p.mb) / 100, `Left the saving of ${p.b} out.`, `It is to end ${bps(half)} below its own fixed rate.`),
        err((p.fb - half + p.mb) / 100, 'Added the margin instead of taking it off.', `The margin is a part of what the loan costs ${p.b}.`),
        err(p.fb / 100, `Gave the fixed rate that ${p.b} could get by itself.`, 'Then the swap would save nothing.'),
      ], 2),
    };
  },
  check(q) {
    const [a, b] = read(q) as [[string, number, number], [string, number, number]];
    const cut = Math.round(100 * grab(q, /keeps ([\d.]+)% a year/));
    const half = (b[1] - a[1] - (b[2] - a[2]) - cut) / 2;
    return (/Bank pay to/.test(q.prompt.text) ? a[1] - (a[2] - half) : b[1] - half - b[2]) / 100;
  },
});

const bankIncome = figureTemplate({
  id: 'R08.yearly-income-of-the-bank-in-the-middle',
  conceptId: 'c3',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [a, b] = twoBorrowers(rng);
    const bank = pickBank(rng);
    const sum = rng.int(4, 24) * 5 * CRORE;
    const x = rng.int(140, 170) * 5;
    const spread = rng.int(1, 4) * 5;
    const extra = rng.int(1, 3) * 5;
    const y = x + spread;
    if (spread === extra) return null;
    return {
      text: `${bank} has two swaps on ${crores(sum)} each. It receives ${bps(y)} fixed from ${b} and pays it the reference rate. It pays ${bps(x)} fixed to ${a} and receives the reference rate + ${bps(extra)} from it. What do the two swaps bring the bank in a year?`,
      conventions: ['All four rows of payments fall on the same dates and are reckoned in the same way.'],
      hints: ['Set what comes in against what goes out, first for the fixed and then for the floating sides.'],
      working: [
        { title: 'Fixed sides', text: `${bps(y)} − ${bps(x)} = ${bps(spread)}` },
        { title: 'Floating sides', text: `Reference rate + ${bps(extra)} − reference rate = ${bps(extra)}` },
        { title: 'Income', text: `${bps(spread + extra)} of ${crores(sum)} = ${rupees((sum * (spread + extra)) / 10_000)}` },
      ],
      explanation: 'The bank has no view on rates: whatever the reference rate is, it comes in on one swap and goes out on the other. The margin pays for its work and for the risk that one of the companies fails.',
      answer: (sum * (spread + extra)) / 10_000,
      errors: keyed(rng, [
        err((sum * spread) / 10_000, 'Left the floating sides out.', `The bank gets ${bps(extra)} more than it pays there.`),
        err((sum * Math.abs(spread - extra)) / 10_000, 'Took the margin on the floating sides off.', 'The bank receives it, so it adds to the income.'),
        err((2 * sum * (spread + extra)) / 10_000, 'Counted the principal of both swaps.', `The margin of ${bps(spread + extra)} is earned once on ${crores(sum)}, by both swaps together.`),
        err((sum * extra) / 10_000, 'Left the fixed sides out.', `The bank gets ${bps(spread)} more than it pays there.`),
      ], 2),
    };
  },
  check: (q) => (grab(q, /on ₹ (\d+) crore each/) * CRORE * (grab(q, /receives ([\d.]+)% fixed/) - grab(q, /pays ([\d.]+)% fixed/) + grab(q, /rate \+ ([\d.]+)%/))) / 100,
});

// ---------------------------------------------------------------- c6

const investor = computedTextTemplate({
  id: 'R08.income-of-an-investor-after-a-swap',
  conceptId: 'c6',
  difficulty: 'medium',
  build(rng) {
    const s = rng.int(130, 165) * 5;
    const gap = rng.int(3, 22) * 5 * (rng.bool(0.75) ? 1 : -1);
    const fixed = rng.bool();
    const who = rng.pick(['An insurer', 'A pension fund', 'A mutual fund', 'A staff welfare fund', 'A finance company'] as const);
    if (fixed) {
      const c = s + gap;
      return {
        text: `${who} holds bonds that pay ${bps(c)} a year and were bought at face value. It wants income that follows the market, but does not want to sell. It agrees on a swap on the face value: it pays ${bps(s)} fixed and receives the reference rate. What does it earn a year on bonds and swap together?`,
        conventions: ['Bonds and swap run for the same time, with the same dates. The bonds are paid in full.'],
        hints: ['Add up all that comes in and take off what goes out.'],
        working: [{ title: 'Income', text: `${bps(c)} − ${bps(s)} + reference rate = ${overRef(gap)}` }],
        explanation: 'The fixed coupon goes to the other party, and a floating rate comes in for it. The bonds themselves stay where they are, along with the risk that their issuer fails.',
        correct: overRef(gap),
        errors: [
          err(overRef(-gap), 'Took the difference the wrong way round.', `${bps(c)} comes in and ${bps(s)} goes out.`, true),
          err('reference rate alone', 'Left out the gap between the two fixed rates.', `The bonds pay ${bps(c)}, and the swap costs ${bps(s)}.`),
          err(bps(Math.abs(gap)), 'Forgot what the swap brings.', 'The reference rate comes in on top.'),
          err(overRef(c), 'Forgot the fixed payment.', `${bps(s)} goes out each year.`),
        ],
      };
    }
    const m = Math.abs(gap);
    return {
      text: `${who} holds notes that pay the reference rate + ${bps(m)} and were bought at face value. It expects lower rates and wants a steady income. It agrees on a swap on the face value: it pays the reference rate and receives ${bps(s)} fixed. What does it earn a year on notes and swap together?`,
      conventions: ['Notes and swap run for the same time, with the same dates. The notes are paid in full.'],
      hints: ['Add up all that comes in and take off what goes out.'],
      working: [{ title: 'Income', text: `Reference rate + ${bps(m)} − reference rate + ${bps(s)} = ${bps(s + m)}` }],
      explanation: 'The floating rate comes in from the notes and goes out again. The margin of the notes stays with the holder, on top of the fixed rate.',
      correct: bps(s + m),
      errors: [
        err(bps(s), 'Forgot the margin of the notes.', `The notes pay ${bps(m)} more than the holder passes on.`, true),
        err(bps(s - m), 'Took the margin off.', 'The holder receives it.'),
        err(overRef(m), 'Gave the income without the swap.', 'The reference rate goes out through the swap.'),
        err(overRef(s + m), 'Counted the reference rate as income that stays.', 'It comes in from the notes and is paid on.'),
      ],
    };
  },
  check(q) {
    const t = q.prompt.text;
    if (t.includes('holds bonds')) return overRef(Math.round(100 * (grab(q, /pay ([\d.]+)% a year/) - grab(q, /pays ([\d.]+)% fixed/))));
    return bps(Math.round(100 * (grab(q, /receives ([\d.]+)% fixed/) + grab(q, /rate \+ ([\d.]+)%/))));
  },
});

const spreadOver = figureTemplate({
  id: 'R08.what-is-left-after-paying-for-protection',
  conceptId: 'c8',
  difficulty: 'easy',
  format: POINTS,
  build(rng) {
    const g = rng.int(130, 146) * 5;
    const cds = rng.int(14, 44) * 5;
    const left = rng.int(3, 12) * 5;
    const y = g + cds + left;
    const who = pickBorrower(rng);
    return {
      text: `Bonds of ${who} yield ${bps(y)} a year at face value. Government bonds of the same life yield ${bps(g)}. Protection against a default of ${who} costs ${cds} basis points a year. An investor buys the bonds and protection on their full face value. By how many basis points a year does this beat the Government bonds, as long as all parties pay?`,
      conventions: [BP_NOTE],
      hints: ['What is left of the yield after the premium?'],
      working: [
        { title: 'After the premium', text: `${bps(y)} − ${bps(cds)} = ${bps(y - cds)}` },
        { title: 'Above the Government bonds', text: `${bps(y - cds)} − ${bps(g)} = ${left} basis points` },
      ],
      explanation: `A rest of this kind is no gift. It pays for the danger that the seller of the protection fails, and for bonds that are harder to sell.`,
      answer: left,
      errors: keyed(rng, [
        err(y - g, 'Left out the premium.', `Protection costs ${cds} basis points.`),
        err(cds, 'Gave the premium itself.', 'This is what the protection costs, and not what is left.'),
        err(y - g + cds, 'Added the premium.', 'The investor pays it.'),
        err((y - g) / 2, 'Halved the gap between the two yields.', `Take off the premium of ${cds} basis points.`),
      ].filter((e) => Number.isInteger(e.value)), 2),
    };
  },
  check: (q) => Math.round(100 * (grab(q, /yield ([\d.]+)% a year/) - grab(q, /life yield ([\d.]+)%/)) - grab(q, /costs (\d+) basis/)),
});

export const gainTemplates: Template[] = [wholeGain, whoBorrows, costAfterShare, threeParties, allIn, rateFromBank, bankIncome, investor, spreadOver].map((t) => twoMarks(t as Template));
