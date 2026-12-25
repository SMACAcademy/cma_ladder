/** R01 figure templates on the cost of a response and on lending: the expected loss of a loan, the part that security leaves open, a small book of loans, what a loan earns after its expected loss, and a guarantee against its fee. */
import type { Template } from '../api';
import { table } from '@/content/rich';
import { expectedLoss, partLost } from '@/engine/markets/riskMeasures';
import { RUPEES, computedTextTemplate, err, figureTemplate, grab, keyed, pickLender, percents, rupees, tidy, twoMarks } from './R01.shared';

const DEFAULT = 'Expected loss = exposure at default × probability of default × loss given default.';
const L = 1_00_000;

const oneLoan = figureTemplate({
  id: 'R01.expected-loss-of-a-loan',
  conceptId: 'c8',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const [loan, chance, back, due] = [rng.step(20, 300, 5) * L, rng.pick([1, 1.5, 2, 2.5, 3, 4, 5, 6]), rng.pick([30, 35, 40, 45, 55, 60, 65, 70]), rng.pick([8, 9, 10, 12])];
    const owed = tidy(loan * (1 + due / 100));
    const answer = tidy(expectedLoss(owed, chance, 100 - back));
    return {
      text: `${pickLender(rng)} has lent ${rupees(loan)} to a firm for a year. Firms with the same rating fail within a year with a probability of ${chance}%. A firm that fails owes the loan and interest of ${due}% on it, and the lender gets back ${back}% of all that is owed. How large is the expected loss for the year?`,
      conventions: [],
      hints: ['What is owed on the day of failure, and what part of it is lost?', 'How likely is this?'],
      working: [
        { title: 'Exposure at default', text: `${rupees(loan)} + ${due}% = ${rupees(owed)}` },
        { title: 'Loss given default', text: `100% − ${back}% = ${100 - back}%, or ${rupees((owed * (100 - back)) / 100)}` },
        { title: 'Expected loss', text: `${rupees((owed * (100 - back)) / 100)} × ${chance}% = ${rupees(answer)}` },
      ],
      explanation: `${DEFAULT} It is an average over many loans. This single loan will bring either no loss or a far larger one, so the lender puts ${rupees(answer)} into its price as a cost.`,
      answer,
      errors: keyed(rng, [
        err((owed * chance * back) / 10_000, 'Took the part that comes back for the part that is lost.', `If ${back}% come back, ${100 - back}% are lost.`),
        err((owed * chance) / 100, 'Let all that is owed be lost on default.', `${back}% of it come back.`),
        err((loan * chance * (100 - back)) / 10_000, 'Left out the interest that is owed.', `The exposure is ${rupees(owed)}.`),
        err((loan * chance) / 100, 'Took the chance times the loan and stopped.', 'The interest is owed too, and a part of all this comes back.'),
      ]),
    };
  },
  check(q) {
    const [chance, due, back] = percents(q) as [number, number, number];
    const owed = grab(q, /lent ₹ ([\d,]+)/) * (1 + due / 100);
    return ((owed - (owed * back) / 100) * chance) / 100;
  },
});

const SECURITIES = ['a warehouse', 'machines', 'a plot of land', 'a shop', 'lorries'] as const;
const secured = figureTemplate({
  id: 'R01.expected-loss-with-security',
  conceptId: 'c8',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const limit = rng.step(60, 300, 10);
    const drawn = rng.pick([50, 60, 70, 80]);
    const extra = rng.pick([20, 25, 40, 50, 60]);
    const cost = rng.pick([10, 15, 20, 25]);
    const chance = rng.pick([2, 3, 4, 5]);
    const used = (limit * drawn) / 100;
    const exposure = tidy(used + ((limit - used) * extra) / 100);
    const worth = Math.round((exposure * rng.int(45, 85)) / 1000) * 10;
    const net = tidy(worth * (1 - cost / 100));
    const lost = partLost(exposure, worth, cost);
    const answer = tidy(expectedLoss(exposure * L, chance, lost));
    if (worth <= 0 || exposure - net < 8 || !Number.isInteger(tidy(exposure * 10))) return null;
    const money = (x: number) => rupees(Math.round(x * L));
    return {
      text: `${pickLender(rng)} gives a firm a credit line of ${money(limit)}, secured by ${rng.pick(SECURITIES)}. The firm has drawn ${drawn}% of the line. Experience shows that firms in trouble draw another ${extra}% of the unused part before they fail. The security would bring ${money(worth)} in a forced sale, and the sale would cost ${cost}% of this price. The chance of failure within a year is ${chance}%. How large is the expected loss?`,
      conventions: ['Nothing comes back apart from the security. Leave out interest.'],
      hints: ['How much will be owed on the day of failure?', 'What does the security leave open?'],
      working: [
        { title: 'Exposure at default', text: `${money(used)} + ${extra}% × ${money(limit - used)} = ${money(exposure)}` },
        { title: 'Loss given default', text: `${money(exposure)} − ${money(worth)} × ${100 - cost}% = ${money(exposure - net)}` },
        { title: 'Expected loss', text: `${money(exposure - net)} × ${chance}% = ${rupees(answer)}` },
      ],
      explanation: 'The exposure is what will be owed on the day of failure, and not what is owed today. Firms in trouble use up their lines first.',
      answer,
      errors: keyed(rng, [
        err((Math.max(0, used - net) * L * chance) / 100, 'Took the sum drawn today for the exposure.', 'Before the failure, more will be drawn.'),
        err((Math.max(0, exposure - worth) * L * chance) / 100, 'Left out the cost of the sale.', `Only ${100 - cost}% of the price reaches the bank.`),
        err(((limit - net) * L * chance) / 100, 'Took the whole line for the exposure.', `Only ${extra}% of the unused part are drawn in addition.`),
        err((exposure * L * chance) / 100, 'Left out the security.', 'What it brings makes the loss smaller.'),
        err((net * L * chance) / 100, 'Took what the security brings for the loss.', 'The loss is what it does not cover.'),
      ]),
    };
  },
  check(q) {
    const t = q.prompt.text;
    const money = (re: RegExp) => Number((re.exec(t)?.[1] ?? '').replace(/,/g, ''));
    const [limit, worth] = [money(/line of ₹ ([\d,]+)/), money(/bring ₹ ([\d,]+)/)];
    const [drawn, extra, cost, chance] = percents(q) as [number, number, number, number];
    const owed = limit * (1 - (1 - drawn / 100) * (1 - extra / 100));
    return ((owed - worth + (worth * cost) / 100) * chance) / 100;
  },
});

const book = figureTemplate({
  id: 'R01.expected-loss-of-three-loans',
  conceptId: 'c8',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const rows = [0, 1, 2].map(() => ({ loan: rng.step(20, 200, 10), chance: rng.pick([0.5, 1, 1.5, 2, 3, 4, 5]), lost: rng.pick([20, 25, 30, 40, 50, 60, 75]) }));
    if (new Set(rows.map((r) => r.loan)).size < 3 || new Set(rows.map((r) => r.chance)).size < 3) return null;
    const each = rows.map((r) => tidy(expectedLoss(r.loan * L, r.chance, r.lost)));
    const answer = tidy(each.reduce((a, b) => a + b, 0));
    const total = rows.reduce((a, r) => a + r.loan, 0) * L;
    const mean = (f: (r: (typeof rows)[number]) => number) => rows.reduce((a, r) => a + f(r), 0) / 3;
    return {
      text: `${pickLender(rng)} has three loans to firms. How large is the expected loss of all three together for the year?`,
      tables: [table(['Loan', 'Exposure (₹)', 'Probability of default', 'Loss given default'], rows.map((r, i) => [['A', 'B', 'C'][i] as string, rupees(r.loan * L).replace('₹ ', ''), `${r.chance}%`, `${r.lost}%`]))],
      conventions: ['The three firms tend to fail in the same bad years.'],
      hints: ['Does it matter for an average that the firms fail together?'],
      working: rows.map((r, i) => ({ title: `Loan ${['A', 'B', 'C'][i]}`, text: `${rupees(r.loan * L)} × ${r.chance}% × ${r.lost}% = ${rupees(each[i] as number)}` })).concat([{ title: 'Together', text: rupees(answer) }]),
      explanation: `Expected losses simply add up, to ${rupees(answer)}, whether or not the firms fail together. The link between them matters for the losses **above** the average: bad years get worse. For these the bank needs capital.`,
      answer,
      errors: keyed(rng, [
        err((total * mean((r) => r.chance) * mean((r) => r.lost)) / 10_000, 'Used plain averages of the rates.', 'Each loan needs its own rates, as the sums differ.'),
        err(rows.reduce((a, r) => a + (r.loan * L * r.chance) / 100, 0), 'Left out the loss given default.', 'A part of each loan comes back.'),
        err(rows.reduce((a, r) => a + (r.loan * L * r.chance * (100 - r.lost)) / 10_000, 0), 'Took the parts that come back.', 'The last column gives what is lost.'),
        err(Math.max(...each), 'Gave the largest of the three only.', 'The question asks for all of them.'),
      ]),
    };
  },
  check: (q) => (q.prompt.tables?.[0]?.rows ?? []).reduce((a, r) => {
    const [x, p, l] = r.slice(1).map((c) => Number(c.replace(/[,%]/g, ''))) as [number, number, number];
    return a + ((x * p) / 100) * (l / 100);
  }, 0),
});

const left = (x: number) => `${x < 0 ? 'No' : 'Yes'}: ${rupees(Math.abs(x))} ${x < 0 ? 'are missing' : 'are left'}`;
const priced = computedTextTemplate({
  id: 'R01.does-the-loan-pay-for-its-risk',
  conceptId: 'c8',
  difficulty: 'complex',
  build(rng) {
    const [loan, funds, over] = [rng.step(40, 200, 10) * L, rng.int(12, 16) / 2, rng.int(4, 9) / 2];
    const [chance, lost, office] = [rng.pick([1, 2, 3, 4, 5]), rng.pick([30, 40, 45, 50, 60]), rng.pick([0.5, 0.75, 1])];
    const wants = rng.bool();
    const interest = tidy(funds + over);
    const el = (chance * lost) / 100;
    const margin = tidy((loan * (over - office - el)) / 100);
    const slips = [margin, tidy((loan * (over - office - chance)) / 100), tidy((loan * (over - office)) / 100), tidy((loan * (over - el)) / 100), tidy((loan * (over - office - (chance * (100 - lost)) / 100)) / 100)];
    if (margin > 0 !== wants || slips.every((x) => x > 0 === margin > 0) || slips.some((x) => Math.abs(x) < 1000) || new Set(slips.map((x) => left(x))).size < 5 || slips.some((x) => !Number.isInteger(tidy(x)))) return null;
    return {
      text: `${pickLender(rng)} could lend ${rupees(loan)} for a year at ${interest}%. The money costs the bank ${funds}%, and handling the loan costs ${office}% of the sum. The probability of default is ${chance}%, and ${lost}% of the sum lent would then be lost. Does the loan pay for its costs and its expected loss?`,
      conventions: ['Take the interest as if it were received in full, and compare all figures for one year.'],
      hints: ['How many percent of the loan are the expected loss?'],
      working: [
        { title: 'Margin over the cost of money', text: `${interest}% − ${funds}% = ${over}%` },
        { title: 'Expected loss', text: `${chance}% × ${lost}% = ${tidy(el)}%` },
        { title: 'What is left', text: `${over}% − ${office}% − ${tidy(el)}% = ${tidy(over - office - el) < 0 ? '−' : ''}${Math.abs(tidy(over - office - el))}%, or ${rupees(Math.abs(margin))}${margin < 0 ? ' too little' : ''}` },
      ],
      explanation: `${margin < 0 ? 'The bank should ask for a higher rate or for better security, or decline.' : 'What is left has to reward the capital held for bad years. Whether it is enough depends on how much capital that is.'} The expected loss is a cost like any other.`,
      correct: left(margin),
      errors: [
        err(left(slips[1] as number), 'Took the whole chance of default as the loss.', `On default, ${lost}% of the sum are lost and not all of it.`, true),
        err(left(slips[2] as number), 'Left out the expected loss.', 'Over many loans it is as certain as the other costs.'),
        err(left(slips[3] as number), 'Left out the cost of handling.', 'This cost comes whether the firm pays or not.'),
        err(left(slips[4] as number), 'Took the part that comes back for the part lost.', `${lost}% is the loss given default.`),
      ],
    };
  },
  check(q) {
    const loan = grab(q, /lend ₹ ([\d,]+)/);
    const [rate, funds, office, chance, lost] = percents(q) as [number, number, number, number, number];
    return left(tidy(loan * (rate / 100 - funds / 100 - office / 100) - ((loan * chance) / 100) * (lost / 100)));
  },
});

const guarantee = figureTemplate({
  id: 'R01.highest-fee-for-a-guarantee',
  conceptId: 'c8',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [loan, chance, lost, part] = [rng.step(50, 300, 10) * L, rng.pick([2, 3, 4, 5, 6]), rng.pick([40, 50, 60, 70, 80]), rng.pick([50, 60, 75, 80])];
    const saved = rng.pick([20, 25, 30, 40, 50]) * 1000;
    const answer = tidy((expectedLoss(loan, chance, lost) * part) / 100 + saved);
    return {
      text: `${pickLender(rng)} has lent ${rupees(loan)}. The probability of default is ${chance}% for the year, and the loss given default is ${lost}%. A guarantee fund offers to bear ${part}% of any loss. With it, the bank would also save ${rupees(saved)} a year on capital held for bad cases. Up to which yearly fee does the guarantee pay, on average?`,
      conventions: ['The guarantee fund itself is sure to pay. Count averages only.'],
      hints: ['Which part of the expected loss does the fund take over?'],
      working: [
        { title: 'Expected loss', text: `${rupees(loan)} × ${chance}% × ${lost}% = ${rupees(expectedLoss(loan, chance, lost))}` },
        { title: 'Taken over', text: `${part}% of it = ${rupees((expectedLoss(loan, chance, lost) * part) / 100)}` },
        { title: 'Highest fee', text: `${rupees((expectedLoss(loan, chance, lost) * part) / 100)} + ${rupees(saved)} = ${rupees(answer)}` },
      ],
      explanation: `A guarantee **transfers** risk. The bank should pay for what it is rid of and for the capital that is set free, and for no more. The rest of ${100 - part}% stays with the bank, which keeps it careful.`,
      answer,
      errors: keyed(rng, [
        err(tidy((expectedLoss(loan, chance, lost) * part) / 100), 'Left out the capital saved.', 'It is a gain from the guarantee as well.'),
        err(tidy(expectedLoss(loan, chance, lost) + saved), 'Let the fund bear the whole loss.', `It takes ${part}% of it.`),
        err(tidy((expectedLoss(loan, chance, lost) * (100 - part)) / 100 + saved), 'Took the part that stays with the bank.', 'The fee pays for the part that goes to the fund.'),
        err(tidy((loan * chance * part) / 10_000 + saved), 'Left out the loss given default.', `Only ${lost}% of the loan are lost on default.`),
      ]),
    };
  },
  check(q) {
    const [chance, lost, part] = percents(q) as [number, number, number];
    return grab(q, /lent ₹ ([\d,]+)/) * (chance / 100) * (lost / 100) * (part / 100) + grab(q, /save ₹ ([\d,]+)/);
  },
});

// ---------------------------------------------------------------- c2: what a response costs

const DANGERS = [['a break-in at the warehouse', 'a night guard'], ['a fire in the paint store', 'a fire warden'], ['a breakdown of the cooling plant', 'a service firm'], ['an attack on the payment system', 'a security firm']] as const;
const WAYS = ['Accept', 'Reduce', 'Transfer'] as const;
const response = computedTextTemplate({
  id: 'R01.cheapest-response-on-average',
  conceptId: 'c2',
  difficulty: 'medium',
  build(rng) {
    const [what, kind] = rng.pick(DANGERS);
    const [loss, chance] = [rng.step(20, 90, 5) * L, rng.pick([4, 5, 6, 8, 10])];
    const less = rng.pick([1, 2, 3]);
    const own = rng.pick([2, 4, 5]) * L;
    const [guard, premium] = [rng.step(30, 400, 10) * 1000, rng.step(40, 500, 10) * 1000];
    const costs = [(loss * chance) / 100, guard + (loss * less) / 100, premium + (own * chance) / 100].map(tidy) as [number, number, number];
    const best = costs.indexOf(Math.min(...costs));
    if (best !== rng.int(0, 2)) return null;
    const say = (k: number, x: number) => `${WAYS[k]}: ${rupees(x)} a year`;
    const sorted = [...costs].sort((a, b) => a - b) as [number, number, number];
    const [other, third] = [0, 1, 2].filter((k) => k !== best) as [number, number];
    // The slip is to stop at the outlay, for the right way or for another one.
    const slip = rng.pick([best, 1, 2]);
    const bare = [loss, guard, premium][slip] as number;
    if (sorted[1] - sorted[0] < 10_000 || costs.some((x) => !Number.isInteger(x))) return null;
    return {
      text: `Within a year, ${what} happens with a probability of ${chance}% and would then cost ${rupees(loss)}. The firm can bear this. It can also hire ${kind} for ${rupees(guard)} a year, which brings the probability down to ${less}%. Or it can insure for a premium of ${rupees(premium)} a year and bear the first ${rupees(own)} of a loss itself. Which way costs the least on average?`,
      conventions: ['The damage happens at most once a year and has always the same size. Count averages only.'],
      hints: ['Each way has a sure cost and an average loss that is left.'],
      working: [
        { title: 'Accept', text: `${rupees(loss)} × ${chance}% = ${rupees(costs[0])}` },
        { title: 'Reduce', text: `${rupees(guard)} + ${rupees(loss)} × ${less}% = ${rupees(costs[1])}` },
        { title: 'Transfer', text: `${rupees(premium)} + ${rupees(own)} × ${chance}% = ${rupees(costs[2])}` },
      ],
      explanation: `${WAYS[best]} is the cheapest way on average. A firm that could not survive a loss of ${rupees(loss)} may still choose to insure, as the average says nothing about the bad case.`,
      correct: say(best, costs[best] as number),
      errors: [
        err(say(slip, bare), slip === 0 ? 'Gave the loss itself.' : 'Left out the loss that is still to be borne.', slip === 0 ? `It comes with a chance of ${chance}% only.` : 'Its average belongs to the cost of this way.', true),
        err(say(other, costs[other] as number), 'Chose a dearer way.', `${WAYS[best]} costs ${rupees(costs[best] as number)} on average.`),
        err(say(third, costs[third] as number), 'Chose a dearer way.', `${WAYS[best]} costs ${rupees(costs[best] as number)} on average.`),
      ],
    };
  },
  check(q) {
    const t = q.prompt.text;
    const [chance, less] = percents(q).map((x) => x / 100) as [number, number];
    const [loss, guard, premium, own] = [...t.matchAll(/₹ ([\d,]+)/g)].map((m) => Number((m[1] as string).replace(/,/g, ''))) as [number, number, number, number];
    const costs = [loss - loss * (1 - chance), guard + loss * less, premium + own * chance].map((x) => Math.round(x));
    const k = costs.indexOf(Math.min(...costs));
    return `${WAYS[k]}: ${rupees(costs[k] as number)} a year`;
  },
});

export const creditTemplates: Template[] = [response, oneLoan, secured, book, priced, guarantee].map((t) => twoMarks(t as Template));
