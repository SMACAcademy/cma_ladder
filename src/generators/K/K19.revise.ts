/** K19 figure templates on reports: how often they come (c3), what they change (c3), and what to do afterwards (c4). */
import { roundTo } from '@/engine/math/round';
import { revise, sampleChance } from '@/engine/strategic/doubt';
import type { Template } from '../api';
import { amounts, computedTextTemplate, count, err, figureTemplate, grab, percents, rupees, sum } from '../C/costing.shared';
import { PERCENT, RUPEES } from '../shared/objective';
import { at, dec, keyed, pct, tidy, twoMarks, whole } from './K16.shared';
import { prob, signed } from './K19.shared';

/** Who asks, whom, and about what. States: good and bad. */
interface Enquiry { firm: string; plan: string; good: string; bad: string; who: string; yes: string; no: string }
const ENQUIRIES: readonly Enquiry[] = [
  { firm: 'Navdeep Shoes', plan: 'a line of running shoes', good: 'a hit', bad: 'a flop', who: 'a buyers’ panel', yes: 'likes', no: 'dislikes' },
  { firm: 'Tapovan Resorts', plan: 'a hotel in a hill town', good: 'a success', bad: 'a failure', who: 'a travel agency', yes: 'recommends', no: 'advises against' },
  { firm: 'Bhugarbh Minerals', plan: 'a new mine', good: 'a rich one', bad: 'a poor one', who: 'a geologist', yes: 'praises', no: 'doubts' },
  { firm: 'Rasika Films', plan: 'a children’s film', good: 'a success', bad: 'a failure', who: 'a test audience', yes: 'enjoys', no: 'is bored by' },
  { firm: 'Annapurna Snacks', plan: 'a spicy chip', good: 'a seller', bad: 'a dud', who: 'a tasting panel', yes: 'likes', no: 'rejects' },
  { firm: 'Vidya Books', plan: 'a series of comics', good: 'a hit', bad: 'a flop', who: 'a school survey', yes: 'favours', no: 'rejects' },
];
const HIT = [70, 75, 80, 85, 90] as const;
const FALSE = [10, 15, 20, 25, 30, 40] as const;
const PRIOR = [20, 30, 40, 50, 60, 70] as const;

// ---------------------------------------------------------------- c3

const howOften = figureTemplate({
  id: 'K19.how-often-will-the-report-be-good',
  conceptId: 'c3',
  difficulty: 'easy',
  format: PERCENT,
  build(rng) {
    const e = rng.pick(ENQUIRIES);
    const [p, h, x] = [rng.pick(PRIOR), rng.pick(HIT), rng.pick(FALSE)];
    const answer = tidy((p * h + (100 - p) * x) / 100);
    return {
      text: `${e.firm} gives ${e.plan} a chance of ${p}% of being ${e.good}. Before the decision it asks ${e.who}. In the past, ${e.who} gave a good report on ${h}% of the plans that turned out well, and on ${x}% of those that turned out badly. What is the chance that the report will be good?`,
      hints: ['A good report can come in two ways.'],
      working: [
        { title: 'Plan is good, report is good', text: `${p / 100} × ${h / 100} = ${prob((p * h) / 10000)}` },
        { title: 'Plan is bad, report is good all the same', text: `${(100 - p) / 100} × ${x / 100} = ${prob(((100 - p) * x) / 10000)}` },
        { title: 'Chance of a good report', text: `${prob((p * h) / 10000)} + ${prob(((100 - p) * x) / 10000)} = ${prob(answer / 100)}, or ${pct(answer)}` },
      ],
      explanation: `The report will be good with a chance of ${pct(answer)}. In ${pct(((100 - p) * x) / 100)} of all cases, a good report belongs to a plan that would turn out badly.`,
      answer,
      errors: keyed(rng, [
        err(h, `Took the ${h}% for all plans.`, 'They hold only for plans that turn out well.'),
        err(tidy((p * h) / 100), 'Left out the good reports on bad plans.', `${x}% of the bad plans get a good report too.`),
        err(tidy((h + x) / 2), 'Averaged the two rates.', 'Good and bad plans are not equally likely here.'),
        err(p, 'Took the chance of a good plan.', 'A report is not the plan. It can be wrong both ways.'),
        err(tidy(((100 - p) * h + p * x) / 100), 'Exchanged good and bad plans.', `${p}% is the chance of a plan that turns out well.`),
        err(tidy(100 - answer), 'Gave the chance of a bad report.', 'The question asks for a good one.'),
      ].filter((s) => s.value > 0 && s.value < 100), 4),
    };
  },
  check(q) {
    const [p = NaN, h = NaN, x = NaN] = percents(q);
    // Out of 10,000 plans.
    return tidy((p * h + (100 - p) * x) / 100);
  },
});

const afterReport = figureTemplate({
  id: 'K19.chance-after-the-report',
  conceptId: 'c3',
  difficulty: 'medium',
  format: PERCENT,
  build(rng) {
    const e = rng.pick(ENQUIRIES);
    const [p, h, x] = [rng.pick(PRIOR), rng.pick(HIT), rng.pick(FALSE)];
    const good = rng.bool();
    const says = good ? [h / 100, x / 100] : [1 - h / 100, 1 - x / 100];
    const { report, after } = revise([p / 100, 1 - p / 100], says);
    const answer = roundTo(100 * at(after, 0), 2);
    const [a, b] = [tidy(p * at(says, 0) * 100), tidy((100 - p) * at(says, 1) * 100)];
    const word = good ? 'good' : 'bad';
    return {
      text: `${e.firm} gives ${e.plan} a chance of ${p}% of being ${e.good}. It asks ${e.who}. In the past, ${e.who} gave a good report on ${h}% of the plans that turned out well, and on ${x}% of those that turned out badly. All other reports were bad. Now the report is there: it is **${word}**. What is the chance now that the plan turns out well?`,
      conventions: ['The percentage is rounded to two decimal places.'],
      hints: ['Think of 10,000 such plans and count.', `Look only at those with a ${word} report. How many of them turn out well?`],
      working: [
        { title: 'Out of 10,000 plans', text: `${count(p * 100)} turn out well, ${count((100 - p) * 100)} badly` },
        { title: `Well, and a ${word} report`, text: `${count(p * 100)} × ${prob(at(says, 0))} = ${count(a)}` },
        { title: `Badly, and a ${word} report`, text: `${count((100 - p) * 100)} × ${prob(at(says, 1))} = ${count(b)}` },
        { title: 'Chance now', text: `${count(a)} ÷ (${count(a)} + ${count(b)}) = ${dec(answer)}%` },
      ],
      explanation: `The ${word} report moves the chance from ${p}% to ${dec(answer)}%. ${good ? 'It is not certain, since bad plans get good reports as well.' : 'It is not nil, since good plans get bad reports as well.'}`,
      answer,
      errors: keyed(rng, [
        err(100 * at(says, 0), 'Turned the question round.', `This is how often a good plan gets a ${word} report, not how often a ${word} report belongs to a good plan.`),
        err(tidy(a / 100), `Did not divide by all ${word} reports.`, `Only plans with a ${word} report are still in question.`),
        err(p, 'Left the first estimate as it was.', 'The report carries news.'),
        err((100 * at(says, 0)) / (at(says, 0) + at(says, 1)), 'Left out the first estimate.', 'Good and bad plans were not equally likely at the start.'),
        err(100 - answer, 'Gave the chance of a bad end.', 'The question asks for a good one.'),
        err(100 * report, `Gave the chance of a ${word} report.`, 'The report is already there.'),
      ].filter((s) => s.value > 0 && s.value < 100), 4),
    };
  },
  check(q) {
    const [p = NaN, h = NaN, x = NaN] = percents(q);
    const good = q.prompt.text.includes('it is **good**');
    const odds = (p / (100 - p)) * (good ? h / x : (100 - h) / (100 - x));
    return roundTo((100 * odds) / (1 + odds), 2);
  },
});

const BATCHES = [
  { firm: 'Kaveri Bearings', many: 'bearings', from: 'the new supplier' },
  { firm: 'Dhwani Phones', many: 'earphones', from: 'the night shift' },
  { firm: 'Shubhra Glass', many: 'lenses', from: 'the old furnace' },
  { firm: 'Vaidya Tubes', many: 'test tubes', from: 'a trader' },
  { firm: 'Lakshya Bulbs', many: 'bulbs', from: 'the second line' },
] as const;

const sample = figureTemplate({
  id: 'K19.chance-of-a-bad-lot-after-a-sample',
  conceptId: 'c3',
  difficulty: 'complex',
  format: PERCENT,
  build(rng) {
    const b = rng.pick(BATCHES);
    const [lo, hi] = rng.pick([[5, 20], [5, 25], [10, 30], [10, 40], [5, 30], [10, 25]] as const);
    const p = rng.pick([10, 20, 25, 30, 40]);
    const n = rng.pick([4, 5, 6]);
    const k = rng.pick([0, 1, 1, 2]);
    const [sb, sg] = [roundTo(sampleChance(n, k, hi / 100), 4), roundTo(sampleChance(n, k, lo / 100), 4)];
    const { report, after } = revise([p / 100, 1 - p / 100], [sb, sg]);
    const answer = roundTo(100 * at(after, 0), 2);
    if (answer < 3 || answer > 95) return null;
    const ways = k === 0 ? 1 : k === 1 ? n : (n * (n - 1)) / 2;
    const term = (d: number) => `${ways === 1 ? '' : `${ways} × `}${k === 0 ? '' : `${d / 100}${k === 2 ? '²' : ''} × `}${prob(1 - d / 100)}${'⁰¹²³⁴⁵⁶'[n - k]}`;
    return {
      text: `${b.firm} gets ${b.many} from ${b.from} in large lots. In a good lot ${lo}% of the ${b.many} are faulty, in a bad lot ${hi}%. From experience, ${p}% of the lots are bad. A checker takes ${n} ${b.many} from a new lot and finds ${k === 0 ? 'none' : k === 1 ? 'one' : 'two'} faulty. What is the chance now that the lot is bad?`,
      conventions: ['Chances of a sample are rounded to four decimal places, the answer to two.', 'The lots are so large that taking a few items does not change the shares.'],
      hints: [`How likely is this sample from a bad lot, and how likely from a good one?`, 'Then weigh both with the share of bad and good lots.'],
      working: [
        { title: 'This sample from a bad lot', text: `${term(hi)} = ${dec(sb, 4)}` },
        { title: 'This sample from a good lot', text: `${term(lo)} = ${dec(sg, 4)}` },
        { title: 'Weighted', text: `Bad: ${p / 100} × ${dec(sb, 4)} = ${dec((p / 100) * sb, 6)}. Good: ${(100 - p) / 100} × ${dec(sg, 4)} = ${dec((1 - p / 100) * sg, 6)}` },
        { title: 'Chance of a bad lot', text: `${dec((p / 100) * sb, 6)} ÷ ${dec(report, 6)} = ${dec(answer)}%` },
      ],
      explanation: `The sample moves the chance of a bad lot from ${p}% to ${dec(answer)}%. A few items say something, but they do not settle the matter.`,
      answer,
      errors: keyed(rng, [
        err(p, 'Left the first estimate as it was.', 'The sample carries news.'),
        err((100 * sb) / (sb + sg), 'Gave good and bad lots the same weight.', `Only ${p}% of the lots are bad.`),
        err(100 * sb, 'Turned the question round.', 'This is how often a bad lot gives such a sample.'),
        err(100 - answer, 'Gave the chance of a good lot.', 'The question asks for a bad one.'),
        err((100 * p * hi) / (p * hi + (100 - p) * lo), 'Worked as if a single item had been taken and found faulty.', `The sample had ${n} items, and ${n - k} of them were in order.`),
        err((100 * k) / n, 'Took the share of faulty items in the sample.', 'This is not the chance of a bad lot.'),
      ].filter((s) => s.value > 0 && s.value < 100), 3),
    };
  },
  check(q) {
    const [lo = NaN, hi = NaN, p = NaN] = percents(q).map((x) => x / 100);
    const n = grab(q, /takes (\d) /);
    const k = q.prompt.text.includes('finds none') ? 0 : q.prompt.text.includes('finds one') ? 1 : 2;
    const c = [1, n, (n * (n - 1)) / 2][k] as number;
    const s = (d: number) => roundTo(c * d ** k * (1 - d) ** (n - k), 4);
    return roundTo((100 * p * s(hi)) / (p * s(hi) + (1 - p) * s(lo)), 2);
  },
});

// ---------------------------------------------------------------- c4

const whatNow = computedTextTemplate({
  id: 'K19.what-to-do-after-the-report',
  conceptId: 'c4',
  difficulty: 'complex',
  build(rng) {
    const e = rng.pick(ENQUIRIES);
    const [p, h, x] = [rng.pick(PRIOR), rng.pick(HIT), rng.pick(FALSE)];
    const good = rng.bool();
    const says = good ? [h / 100, x / 100] : [1 - h / 100, 1 - x / 100];
    const { after } = revise([p / 100, 1 - p / 100], says);
    const q1 = roundTo(at(after, 0), 4);
    const win = rng.int(12, 50) * 1_00_000;
    const lose = rng.int(6, 40) * 1_00_000;
    const sale = rng.int(1, 6) * 1_00_000;
    const go = Math.round(tidy(q1 * win - (1 - q1) * lose));
    const before = (p * win - (100 - p) * lose) / 100;
    if (Math.abs(go - sale) < 60_000 || Math.abs(go) < 60_000) return null;
    const [A, B] = ['Go ahead', 'Sell the plan'];
    const best = go > sale ? A : B;
    const tell = (n: string, v: number) => `${n}, worth ${signed(v)} on average`;
    const correct = best === A ? tell(A, go) : `${B}, since going ahead is worth only ${signed(go)}`;
    const raw = Math.round(at(says, 0) * win - (1 - at(says, 0)) * lose);
    const turned = Math.round((1 - q1) * win - q1 * lose);
    const say = (v: number) => (v > sale ? tell(A, v) : `${B}, since going ahead is worth only ${signed(v)}`);
    const errors = [
      err(say(raw), 'Used the past record of the reports as the chance of a good end.', `${pct(100 * at(says, 0))} of the good plans get such a report. Asked for is the share of good plans among such reports.`),
      err(say(Math.round(before)), 'Used the first estimate.', `After the report, the chance is ${dec(100 * q1)}% and no longer ${p}%.`),
      err(best === A ? `${B}, since a sure ${rupees(sale)} is always better` : tell(A, Math.round(q1 * win)), best === A ? 'Preferred the sure sum without a sum.' : 'Forgot the loss.', best === A ? `Going ahead is worth ${signed(go)} on average, which is more.` : `With a chance of ${dec(100 * (1 - q1))}%, ${rupees(lose)} is lost.`),
      err(say(turned), 'Exchanged the chances of good and bad end.', `${dec(100 * q1)}% is the chance of a good end.`),
    ].filter((s, i, xs) => s.value !== correct && xs.findIndex((y) => y.value === s.value) === i).slice(0, 3);
    if (errors.length < 3) return null;
    return {
      text: `${e.firm} owns the rights to ${e.plan}. If it goes ahead, it earns ${rupees(win)} if the plan is ${e.good}, and loses ${rupees(lose)} if it is ${e.bad}. It could also sell the rights for ${rupees(sale)}. Its first estimate for a good end was ${p}%. Now ${e.who} has given a **${good ? 'good' : 'bad'}** report. In the past, ${h}% of the plans that ended well and ${x}% of those that ended badly had got a good report, the others a bad one. What should the firm do?`,
      conventions: ['Round the new chance to four decimal places and amounts to whole rupees. Use expected values.'],
      hints: ['Revise the chance first.', 'Then compare the expected profit with the sale.'],
      working: [
        { title: 'Good end and this report', text: `${p / 100} × ${prob(at(says, 0))} = ${prob((p / 100) * at(says, 0))}` },
        { title: 'Bad end and this report', text: `${(100 - p) / 100} × ${prob(at(says, 1))} = ${prob((1 - p / 100) * at(says, 1))}` },
        { title: 'Chance of a good end now', text: `${prob((p / 100) * at(says, 0))} ÷ ${prob((p / 100) * at(says, 0) + (1 - p / 100) * at(says, 1))} = ${dec(q1, 4)}` },
        { title: 'Going ahead', text: `${dec(q1, 4)} × ${rupees(win)} − ${dec(1 - q1, 4)} × ${rupees(lose)} = ${signed(go)}` },
        { title: 'Selling', text: rupees(sale) },
      ],
      explanation: `${best === A ? `Going ahead is worth ${signed(go)} on average, more than the sale for ${rupees(sale)}.` : `The sale brings ${rupees(sale)}, more than going ahead.`} ${before > sale === (go > sale) ? 'The report has not changed the choice, but it has made it surer.' : 'Before the report, the choice would have been the other one.'}`,
      correct,
      errors: errors.map((s, i) => ({ value: s.value, mistake: s.mistake, why: s.why, ...(i === 0 ? { key: true as const } : {}) })),
    };
  },
  check(q) {
    const [win = NaN, lose = NaN, sale = NaN] = amounts(q);
    const [p = NaN, h = NaN, x = NaN] = percents(q);
    const good = q.prompt.text.includes('**good**');
    const [a, b] = good ? [p * h, (100 - p) * x] : [p * (100 - h), (100 - p) * (100 - x)];
    const now = roundTo(a / (a + b), 4);
    const go = Math.round(tidy(now * win - (1 - now) * lose));
    return go > sale ? `Go ahead, worth ${signed(go)} on average` : `Sell the plan, since going ahead is worth only ${signed(go)}`;
  },
});

const turning = figureTemplate({
  id: 'K19.how-sure-must-the-firm-be',
  conceptId: 'c4',
  difficulty: 'medium',
  format: PERCENT,
  build(rng) {
    const e = rng.pick(ENQUIRIES);
    const win = rng.int(12, 50) * 1_00_000;
    const lose = rng.int(6, 40) * 1_00_000;
    const sale = rng.int(1, 9) * 1_00_000;
    const x = (100 * (lose + sale)) / (win + lose);
    if (x > 90 || x < 20) return null;
    return {
      text: `${e.firm} can sell the rights to ${e.plan} for ${rupees(sale)}, or use them itself. Used, they bring a profit of ${rupees(win)} if the plan is ${e.good}, and a loss of ${rupees(lose)} if it is ${e.bad}. ${e.who.charAt(0).toUpperCase()}${e.who.slice(1)} will soon report. From which chance of a good end on should the firm use the rights itself?`,
      conventions: ['Use expected values. The percentage is rounded to two decimal places.'],
      hints: ['At which chance is the expected profit as high as the sale?'],
      working: [
        { title: 'Let x be the chance', text: `x × ${rupees(win)} − (1 − x) × ${rupees(lose)} = ${rupees(sale)}` },
        { title: 'Solve', text: `x = (${rupees(sale)} + ${rupees(lose)}) ÷ (${rupees(win)} + ${rupees(lose)}) = ${dec(x)}%` },
      ],
      explanation: `The firm needs a chance of ${dec(x)}%. It can work this out before the report comes. Then it only has to look whether the revised chance lies above or below.`,
      answer: x,
      errors: keyed(rng, [
        err((100 * lose) / (win + lose), 'Left out the sale.', `Using the rights must bring more than ${rupees(sale)}, not more than nil.`),
        err((100 * (lose + sale)) / win, 'Divided by the profit only.', 'The gap between the two ends is profit plus loss.'),
        err((100 * sale) / win, 'Left out the loss.', `If the plan is ${e.bad}, ${rupees(lose)} is lost.`),
        err(100 - x, 'Gave the chance of a bad end.', 'The question asks for a good one.'),
        err((100 * (lose - sale)) / (win + lose), 'Took the sale off the loss.', 'The sale is what the firm gives up. It raises the hurdle.'),
      ].filter((s) => s.value > 0 && s.value < 100), 3),
    };
  },
  check(q) {
    const [sale = NaN, win = NaN, lose = NaN] = amounts(q);
    return tidy((100 * (sale + lose)) / (win + lose));
  },
});

const policy = figureTemplate({
  id: 'K19.average-with-the-report-as-a-guide',
  conceptId: 'c4',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const e = rng.pick(ENQUIRIES);
    const [p, h, x] = [rng.pick(PRIOR), rng.pick(HIT), rng.pick(FALSE)];
    const win = rng.int(12, 50) * 1_00_000;
    const lose = rng.int(6, 40) * 1_00_000;
    const fee = rng.int(2, 15) * 10_000;
    const v = (g: number, b: number) => (p * g * win - (100 - p) * b * lose) / 10000;
    const [good, bad] = [v(h, x), v(100 - h, 100 - x)];
    const answer = tidy(good - fee);
    if (good <= 0 || bad >= 0 || !whole(answer) || answer < 50_000) return null;
    return {
      text: `${e.firm} may bring out ${e.plan}. It brings ${rupees(win)} if it is ${e.good}, which has a chance of ${p}%, and loses ${rupees(lose)} if it is ${e.bad}. For ${rupees(fee)}, ${e.who} gives a report. A plan that would end well gets a good report in ${h}% of the cases, a plan that would end badly in ${x}%. The firm will go ahead **only if the report is good**, and otherwise drop the plan. What is its expected profit with this rule, after paying for the report?`,
      conventions: ['A plan that is dropped brings nothing and costs nothing further.'],
      hints: ['In which of the four cases does the firm go ahead?'],
      working: [
        { title: 'Ends well, good report', text: `${p / 100} × ${h / 100} × ${rupees(win)} = ${rupees(tidy((p * h * win) / 10000))}` },
        { title: 'Ends badly, good report', text: `${(100 - p) / 100} × ${x / 100} × ${rupees(lose)} = ${rupees(tidy(((100 - p) * x * lose) / 10000))} lost` },
        { title: 'Bad report', text: 'Plan dropped: nil' },
        { title: 'After the fee', text: `${rupees(tidy((p * h * win) / 10000))} − ${rupees(tidy(((100 - p) * x * lose) / 10000))} − ${rupees(fee)} = ${rupees(answer)}` },
      ],
      explanation: `The rule brings ${rupees(answer)} on average. Without a report, going ahead in any case would bring ${signed((p * win - (100 - p) * lose) / 100)}. ${answer > Math.max(0, (p * win - (100 - p) * lose) / 100) ? 'So the report is worth its fee.' : 'So the report is not worth its fee.'}`,
      answer,
      errors: keyed(rng, [
        err(tidy((p * h * win) / 10000 - ((100 - p) * lose) / 100 - fee), 'Charged the loss of all bad plans.', `The report stops ${100 - x}% of them.`),
        err(tidy((p * win) / 100 - ((100 - p) * x * lose) / 10000 - fee), 'Counted the profit of all good plans.', `${100 - h}% of them get a bad report and are dropped.`),
        err(tidy((p * h * win) / 10000 - fee), 'Forgot that bad plans can get a good report.', `In ${x}% of the cases they do, and the loss follows.`),
        err(tidy(good), 'Left out the fee.', 'It is paid whatever the report says.'),
        err(tidy(good - (fee * (p * h + (100 - p) * x)) / 10000), 'Charged the fee only when the report is good.', 'It is paid whatever the report says.'),
        err(tidy((p * win - (100 - p) * lose) / 100 - fee), 'Went ahead in every case.', 'After a bad report the plan is dropped.'),
      ].filter((s) => s.value > 0), 4),
    };
  },
  check(q) {
    const [win = NaN, lose = NaN, fee = NaN] = amounts(q);
    const [p = NaN, h = NaN, x = NaN] = percents(q).map((y) => y / 100);
    const { report, after } = revise([p, 1 - p], [h, x]);
    return tidy(report * sum([at(after, 0) * win, -at(after, 1) * lose]) - fee);
  },
});

export const reviseTemplates: Template[] = [howOften, afterReport, sample, whatNow, turning, policy].map((t) => twoMarks(t as Template));
