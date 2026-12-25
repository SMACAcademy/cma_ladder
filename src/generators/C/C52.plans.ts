/**
 * C52 figure templates on trees with two decisions: the later square, a test before the launch and the right to
 * stop (c4), what a survey is worth (c5), and what the expected value leaves out: time and the chance of a loss
 * (c7). Each `check` works the answer again from the printed question.
 */
import { toDecimals } from '@/engine/math/round';
import { table } from '@/content/rich';
import { branchValues, chanceOfLoss, choiceAt, circle, outcomes, square, valueOf } from '@/engine/costing/decisionTree';
import type { McqQuestion } from '@/content/types';
import type { Template } from '../api';
import type { Rng } from '../rng';
import { twoMarks } from './C22.shared';
import { LEVELS, THREE, cash, inSum, lakh, pc, pickVenture, prob, signedVal, tidy, whole } from './C52.shared';
import { PERCENT, RUPEES, amounts, computedTextTemplate, err, figureTemplate, money, rupees, val } from './costing.shared';

const PLACES = 'Percentages are rounded to two decimal places.';
const NEUTRAL = 'The firm goes by expected value.';
const TIME = 'Ignore the time value of money.';

// ---------------------------------------------------------------- c4

const GROW = [
  { who: 'A gym', did: 'opened one hall', grow: 'Open a second hall', stay: 'Stay with one hall' },
  { who: 'A bakery', did: 'began with one oven', grow: 'Add a second oven', stay: 'Stay with one oven' },
  { who: 'A courier', did: 'started with six vans', grow: 'Buy six more vans', stay: 'Stay with six vans' },
  { who: 'A language school', did: 'began in one town', grow: 'Open in a second town', stay: 'Stay in one town' },
  { who: 'A fish farm', did: 'dug two ponds', grow: 'Dig two more ponds', stay: 'Stay with two ponds' },
  { who: 'A car wash', did: 'started with one bay', grow: 'Build another bay', stay: 'Stay with one bay' },
] as const;

const laterSquare = figureTemplate({
  id: 'C52.value-at-the-later-square',
  conceptId: 'c4',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const s = rng.pick(GROW);
    const p = rng.pick([0.6, 0.7, 0.75, 0.8]);
    const grow = [lakh(rng, 14, 26, 1), lakh(rng, 3, 7, 1)] as const;
    const stay = [lakh(rng, 7, 12, 1), lakh(rng, 2, 6, 1)] as const;
    const cost = lakh(rng, 4, 9);
    const gross = valueOf(circle([p, grow[0]], [1 - p, grow[1]]));
    const node = square([s.grow, circle([p, grow[0]], [1 - p, grow[1]]), cost], [s.stay, circle([p, stay[0]], [1 - p, stay[1]])]);
    const [a, b] = branchValues(node).map((x) => x.value) as [number, number];
    const answer = Math.max(a, b);
    if (!whole(a, b, gross) || a <= 0 || Math.abs(a - b) < 40_000) return null;
    const best = a > b ? s.grow : s.stay;
    return {
      text: `${s.who} ${s.did}, and the first year went well. The decision tree now shows a second square: the firm can grow at a cost of ${rupees(cost)}, or stay as it is. Demand in the coming years will be high with a probability of ${prob(p)}, and otherwise low. What value belongs at this square?`,
      tables: [table(['Branch', 'If demand is high', 'If demand is low'], [[s.grow, rupees(grow[0]), rupees(grow[1])], [s.stay, rupees(stay[0]), rupees(stay[1])]])],
      conventions: ['The amounts are receipts before the cost of growing.', TIME],
      hints: ['Find the expected value of each branch first.', 'Pay for the growth before you compare. A square takes the better branch.'],
      working: [
        { title: s.grow, text: `${prob(p)} × ${rupees(grow[0])} + ${prob(1 - p)} × ${rupees(grow[1])} − ${rupees(cost)} = ${rupees(a)}` },
        { title: s.stay, text: `${prob(p)} × ${rupees(stay[0])} + ${prob(1 - p)} × ${rupees(stay[1])} = ${rupees(b)}` },
        { title: 'At the square', text: `The higher of the two: ${rupees(answer)}` },
      ],
      explanation: `“${best}” is better, so the square is worth ${rupees(answer)}. This figure is carried back to the left. The other branch is crossed out.`,
      answer,
      errors: [
        err(gross, 'Compared before paying for the growth.', `The cost of ${rupees(cost)} belongs to that branch and must be taken off first.`, true),
        err(Math.min(a, b), 'Wrote down the weaker branch.', 'At a square the firm is free to choose, so it takes the better one.'),
        err((a + b) / 2, 'Averaged the two branches.', 'Averages belong to circles. At a square the firm chooses.'),
        err(a + b, 'Added the two branches.', 'The firm can go down only one of them.'),
        err(grow[0] - cost, 'Took high demand as certain.', 'After each branch there is still a circle with two outcomes.'),
        err(gross - tidy(p * cost), 'Weighed the cost with the probability of high demand.', 'The cost is paid in full, whatever the demand.'),
      ],
    };
  },
  check(q) {
    const p = Number(/probability of (0\.\d+)/.exec(q.prompt.text)?.[1]);
    const [r1, r2] = (q.prompt.tables?.[0]?.rows ?? []).map((r) => p * val(q, r[0] as string) + (1 - p) * val(q, r[0] as string, 2)) as [number, number];
    return Math.round(Math.max(r1 - (amounts(q)[0] ?? NaN), r2));
  },
});

const testFirst = figureTemplate({
  id: 'C52.expected-value-of-testing-first',
  conceptId: 'c4',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const v = pickVenture(rng);
    const [test, good, p] = [lakh(rng, 1, 2.5), rng.pick([0.4, 0.5, 0.6, 0.7]), rng.pick(THREE)];
    const x = [lakh(rng, 14, 28, 1), lakh(rng, 4, 9, 1), lakh(rng, -7, -2, 1)] as const;
    const bad = lakh(rng, 2, 6, 1);
    const sale = lakh(rng, 1, 2);
    const launch = valueOf(circle([p[0], x[0]], [p[1], x[1]], [p[2], x[2]]));
    const answer = valueOf(square(['test', circle([good, square(['launch', launch], ['sell', sale])], [1 - good, square(['launch', -bad], ['sell', sale])]), test]));
    if (!whole(launch, answer) || launch <= sale + 1_00_000 || answer < 50_000) return null;
    return {
      text: `${v.who} wants to test ${v.thing} in one town before anything else. The test costs ${rupees(test)}, and buyers will like the product with a probability of ${prob(good)}. If they like it, a full launch has the results in the table. If they do not, a full launch would bring an expected loss of ${rupees(bad)}. After the test the firm can also give up and sell the idea for ${rupees(sale)}. What is the expected value of the branch “Test first”?`,
      tables: [table(['After a good test', 'Probability', 'Profit or loss (−)'], LEVELS.map((l, i) => [l, prob(p[i as 0]), cash(x[i as 0])]))],
      conventions: ['The results of the launch are before the cost of the test.', TIME],
      hints: ['Start on the right. What will the firm do after a good test, and what after a bad one?', 'Weigh the two results, then pay for the test.'],
      working: [
        { title: 'After a good test', text: `Launch: ${LEVELS.map((_, i) => `${prob(p[i as 0])} × ${inSum(x[i as 0])}`).join(' + ')} = ${rupees(launch)}. This beats the sale at ${rupees(sale)}.` },
        { title: 'After a bad test', text: `Selling for ${rupees(sale)} beats a loss of ${rupees(bad)}` },
        { title: 'At the circle', text: `${prob(good)} × ${rupees(launch)} + ${prob(1 - good)} × ${rupees(sale)} = ${rupees(answer + test)}` },
        { title: 'Less the test', text: `${rupees(answer + test)} − ${rupees(test)} = ${rupees(answer)}` },
      ],
      explanation: `The firm launches only after a good test and sells the idea after a bad one. With this plan the branch is worth ${rupees(answer)}.`,
      answer,
      errors: [
        err(answer + test, 'Did not pay for the test.', `The ${rupees(test)} is spent as soon as this branch is taken.`, true),
        err(tidy(good * launch - (1 - good) * bad - test), 'Launched even after a bad test.', `At that square the firm can sell the idea for ${rupees(sale)} instead of losing money.`),
        err(tidy(good * launch - test), 'Took nothing for the case of a bad test.', `The idea can still be sold for ${rupees(sale)}.`),
        err(launch - test, 'Took a good test as certain.', `It comes with a probability of ${prob(good)}.`),
        err(tidy(good * (launch - test) + (1 - good) * sale), 'Took the test off only when it goes well.', 'The test is paid for in both cases.'),
        err(tidy(good * (launch + sale) + (1 - good) * sale - test), 'Added the sale of the idea to the launch.', 'The firm can launch or sell, not both.'),
      ],
    };
  },
  check(q) {
    const [test = NaN, , sale = NaN] = amounts(q);
    const g = Number(/like the product with a probability of (0\.\d+)/.exec(q.prompt.text)?.[1]);
    const launch = LEVELS.reduce((a, l) => a + val(q, l) * signedVal(q, l, 2), 0);
    return Math.round(g * launch + (1 - g) * sale - test);
  },
});

/** A survey that may be good or bad, the chance of success after each, and what success and failure bring. */
function drawSurvey(rng: Rng) {
  const [q, g, b] = [rng.pick([0.4, 0.5, 0.6]), rng.pick([0.8, 0.85, 0.9]), rng.pick([0.1, 0.15, 0.2, 0.25, 0.3])];
  const [win, lose] = [lakh(rng, 8, 30, 1), lakh(rng, 4, 16, 1)];
  const prior = tidy(q * g + (1 - q) * b);
  const after = (p: number) => tidy(p * win - (1 - p) * lose);
  return { q, g, b, win, lose, prior, now: after(prior), good: after(g), bad: after(b) };
}
type Survey = ReturnType<typeof drawSurvey>;
const surveyTable = (s: Survey) => table(['Result of the survey', 'Probability of this result', 'Probability of success after it'], [['Favourable', prob(s.q), prob(s.g)], ['Unfavourable', prob(1 - s.q), prob(s.b)]]);
const readSurvey = (q: McqQuestion) => {
  const [win = NaN, lose = NaN, ...rest] = amounts(q);
  const [f, g, u, b] = [val(q, 'Favourable'), val(q, 'Favourable', 2), val(q, 'Unfavourable'), val(q, 'Unfavourable', 2)];
  const ev = (p: number) => p * (win + lose) - lose;
  return { win, lose, rest, prior: f * g + u * b, f, u, good: ev(g), bad: ev(b), now: ev(f * g + u * b) };
};

const PLANS = {
  now: 'Launch at once, without a survey',
  survey: 'Survey, and launch only if it is favourable',
  both: 'Survey, and launch whatever it says',
  sell: 'Sell the idea now, without a survey',
} as const;

const plan = computedTextTemplate({
  id: 'C52.plan-that-the-tree-advises',
  conceptId: 'c4',
  difficulty: 'complex',
  build(rng) {
    const v = pickVenture(rng);
    const want = rng.pick(['now', 'survey', 'sell'] as const);
    for (let i = 0; i < 60; i++) {
      const s = drawSurvey(rng);
      const [fee, sale] = [lakh(rng, 0.5, 2.5), lakh(rng, 1, 5)];
      const wait = square(['launch', s.good], ['sell', sale]);
      const poor = square(['launch', s.bad], ['sell', sale]);
      const tree = square(['now', s.now], ['survey', circle([s.q, wait], [1 - s.q, poor]), fee], ['sell', sale]);
      const [a, b, c] = branchValues(tree).map((x) => x.value) as [number, number, number];
      const top = Math.max(a, b, c);
      const next = [a, b, c].filter((x) => x !== top);
      if (choiceAt(tree) !== want || next.length !== 2 || top - Math.max(...next) < 25_000 || choiceAt(poor) !== 'sell' || choiceAt(wait) !== 'launch' || !whole(s.now, s.good, s.bad, a, b)) continue;
      const both = tidy(s.now - fee);
      const mistakes = {
        now: err(PLANS.now, 'Left the other branches out of the comparison.', `Launching at once has an expected value of ${cash(a)}. ${want === 'survey' ? 'After an unfavourable survey the firm could still avoid the likely loss.' : 'A certain sale of the idea brings more.'}`, want === 'survey' ? true : undefined),
        survey: err(PLANS.survey, want === 'now' ? 'Took a survey as always worth its fee.' : 'Forgot what the survey costs, or that the sale is open now.', `After the fee this plan is worth ${cash(b)}, less than the best branch.`, want !== 'survey' ? true : undefined),
        sell: err(PLANS.sell, 'Took the certain amount because it is certain.', `The sale brings ${cash(c)}. By expected value another branch is better.`),
        both: err(PLANS.both, 'Paid for a survey and then paid no attention to it.', `This plan is worth ${cash(both)}: the value of launching at once less the fee. A survey that changes no decision is wasted.`),
      };
      return {
        text: `${v.who} can launch ${v.thing} at once, sell the idea at once for ${rupees(sale)}, or first pay ${rupees(fee)} for a survey and then decide between launching and selling at the same price. A success brings a profit of ${rupees(s.win)}, a failure a loss of ${rupees(s.lose)}. Without a survey, the probability of success is ${prob(s.prior)}. Which plan has the highest expected value?`,
        tables: [surveyTable(s)],
        conventions: ['Profit and loss are before the fee for the survey.', TIME],
        hints: ['Three branches leave the first square. Two of them are short.', 'On the survey branch, decide first what to do after each result.'],
        working: [
          { title: 'Launch at once', text: `${prob(s.prior)} × ${rupees(s.win)} − ${prob(1 - s.prior)} × ${rupees(s.lose)} = ${cash(a)}` },
          { title: 'After a favourable survey', text: `Launch: ${prob(s.g)} × ${rupees(s.win)} − ${prob(1 - s.g)} × ${rupees(s.lose)} = ${cash(s.good)}. Better than selling.` },
          { title: 'After an unfavourable survey', text: `Launch: ${prob(s.b)} × ${rupees(s.win)} − ${prob(1 - s.b)} × ${rupees(s.lose)} = ${cash(s.bad)}. Selling for ${rupees(sale)} is better.` },
          { title: 'Survey branch', text: `${prob(s.q)} × ${rupees(s.good)} + ${prob(1 - s.q)} × ${rupees(sale)} − ${rupees(fee)} = ${cash(b)}` },
          { title: 'Sell now', text: rupees(sale) },
        ],
        explanation: `${PLANS[want]}: this branch has the highest expected value, ${cash(top)}.`,
        correct: PLANS[want],
        errors: (['now', 'survey', 'sell', 'both'] as const).filter((k) => k !== want).map((k) => mistakes[k]),
      };
    }
    return null;
  },
  check(q) {
    const sale = Number((/at once for ₹ ([\d,]+)/.exec(q.prompt.text)?.[1] ?? '').replace(/,/g, ''));
    const fee = Number((/first pay ₹ ([\d,]+)/.exec(q.prompt.text)?.[1] ?? '').replace(/,/g, ''));
    const [, , win = NaN, lose = NaN] = amounts(q);
    const ev = (p: number) => p * (win + lose) - lose;
    const [f, g, u, b] = [val(q, 'Favourable'), val(q, 'Favourable', 2), val(q, 'Unfavourable'), val(q, 'Unfavourable', 2)];
    const now = ev(f * g + u * b);
    const all = { now, sell: sale, both: now - fee, survey: f * Math.max(ev(g), sale) + u * Math.max(ev(b), sale) - fee };
    return PLANS[(Object.keys(all) as (keyof typeof all)[]).reduce((x, y) => (all[y] > all[x] ? y : x))];
  },
});

const STAGES = [
  { who: 'A studio', job: 'a cartoon series', first: 'a first season', next: 'a second season', part: 'the drawings and rights' },
  { who: 'A software house', job: 'a game', first: 'a trial version', next: 'the full version', part: 'the program code' },
  { who: 'A mining firm', job: 'a granite quarry', first: 'a trial pit', next: 'the full quarry', part: 'the land and tools' },
  { who: 'A publisher', job: 'a set of school maps', first: 'the maps of one state', next: 'the maps of all states', part: 'the printing plates' },
  { who: 'A carmaker', job: 'a three-wheeler', first: 'fifty test vehicles', next: 'the full factory', part: 'the tools and designs' },
] as const;

const rightToStop = figureTemplate({
  id: 'C52.what-the-right-to-stop-is-worth',
  conceptId: 'c4',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const s = rng.pick(STAGES);
    const p = rng.pick([0.4, 0.55, 0.6, 0.65, 0.7]);
    const [gain, loss, sale] = [lakh(rng, 15, 30, 1), lakh(rng, 6, 14, 1), lakh(rng, 1, 4)];
    const free = valueOf(circle([p, gain], [1 - p, square(['go on', -loss], ['stop', sale])]));
    const bound = valueOf(circle([p, gain], [1 - p, -loss]));
    const answer = tidy(free - bound);
    if (!whole(free, bound, answer) || bound < 0) return null;
    return {
      text: `${s.who} plans ${s.job} in two stages: ${s.first}, then ${s.next}. The first stage goes well with a probability of ${prob(p)}, and then the second has an expected profit of ${rupees(gain)}. If the first goes badly, the second has an expected **loss** of ${rupees(loss)}. In that case the firm could stop after the first stage and sell ${s.part} for ${rupees(sale)}. By how much does this right to stop raise the expected value of the plan?`,
      conventions: [TIME, 'The cost of the first stage is the same with and without the right to stop.'],
      hints: ['On which path would the firm use its right?', 'How much better off is it there, and how likely is that path?'],
      working: [
        { title: 'After a bad first stage', text: `Selling for ${rupees(sale)} instead of losing ${rupees(loss)}: better by ${rupees(sale + loss)}` },
        { title: 'Weighed by its probability', text: `${prob(1 - p)} × ${rupees(sale + loss)} = ${rupees(answer)}` },
        { title: 'Check', text: `With the right ${rupees(free)}, without it ${rupees(bound)}` },
      ],
      explanation: `The right is used only after a bad start. It adds ${rupees(answer)} to the expected value. A plan that leaves a way out is worth more than one that does not.`,
      answer,
      errors: [
        err(sale + loss, 'Did not weigh the gain by its probability.', `A bad start has a probability of ${prob(1 - p)}.`, true),
        err(tidy((1 - p) * loss), 'Counted the loss avoided, but not the sale.', `Stopping also brings in ${rupees(sale)}.`),
        err(tidy((1 - p) * sale), 'Counted the sale, but not the loss avoided.', `Going on would have cost ${rupees(loss)}.`),
        err(tidy(p * (sale + loss)), 'Used the probability of a good start.', 'After a good start the firm goes on, so the right is not used.'),
        err(tidy((1 - p) * (loss - sale)), 'Took the sale off the loss avoided.', 'Money received and a loss avoided both help the firm, so they are added.'),
        err(free, 'Gave the whole value of the second stage.', 'The question asks how much the right to stop adds.'),
      ],
    };
  },
  check(q) {
    const [, loss = NaN, sale = NaN] = amounts(q);
    return Math.round((loss + sale) * (1 - Number(/probability of (0\.\d+)/.exec(q.prompt.text)?.[1])));
  },
});

// ---------------------------------------------------------------- c5

const surveyWorth = figureTemplate({
  id: 'C52.most-to-pay-for-a-survey',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const v = pickVenture(rng);
    const q = rng.pick([0.4, 0.45, 0.5, 0.55, 0.6, 0.7]);
    const [good, bad] = [lakh(rng, 6, 20, 1), lakh(rng, 4, 18, 1)];
    const now = tidy(q * good - (1 - q) * bad);
    const withIt = tidy(q * good);
    const answer = tidy(withIt - Math.max(now, 0));
    if (!whole(now, withIt) || Math.abs(now) < 40_000) return null;
    const worthNow = now > 0;
    return {
      text: `${v.who} may launch ${v.thing} or drop the idea, which brings nothing. A survey could show how buyers think. It would be favourable with a probability of ${prob(q)}, and a launch would then have an expected profit of ${rupees(good)}. Otherwise a launch would have an expected loss of ${rupees(bad)}. What is the most that the firm should pay for the survey?`,
      conventions: [NEUTRAL, 'The survey does not change the market. A launch without it has the same probabilities.'],
      hints: ['What would the firm expect with the survey, if it were free?', 'What can it expect without the survey? It may also drop the idea.'],
      working: [
        { title: 'With a free survey', text: `Launch only if it is favourable: ${prob(q)} × ${rupees(good)} = ${rupees(withIt)}` },
        { title: 'Launch without it', text: `${prob(q)} × ${rupees(good)} − ${prob(1 - q)} × ${rupees(bad)} = ${cash(now)}` },
        { title: 'Best without it', text: worthNow ? `Launch: ${rupees(now)}` : 'Drop the idea: nil' },
        { title: 'Most to pay', text: `${rupees(withIt)} − ${worthNow ? rupees(now) : 'nil'} = ${rupees(answer)}` },
      ],
      explanation: worthNow
        ? `Without the survey the firm would launch and expect ${rupees(now)}. The survey saves it from the bad launches: ${prob(1 - q)} × ${rupees(bad)} = ${rupees(answer)}.`
        : `Without the survey the firm would drop the idea. The survey finds the cases in which a launch pays, and that is worth ${rupees(answer)}.`,
      answer,
      errors: [
        worthNow
          ? err(withIt, 'Gave the expected value with the survey.', `The firm can expect ${rupees(now)} without it. Only the gain is worth paying for.`, true)
          : err(withIt - now, 'Compared with a launch that would never take place.', 'Without the survey the firm drops the idea and has nil, not a loss.', true),
        err(good - Math.abs(now), 'Took a favourable result as certain.', `It has a probability of ${prob(q)}.`),
        err(bad, 'Gave the whole loss that may be avoided.', `The loss threatens only with a probability of ${prob(1 - q)}.`),
        err(Math.abs(now), 'Gave the value of a launch without the survey.', 'The question asks what the survey adds.'),
        err(tidy(q * bad), 'Weighed the loss with the wrong probability.', `The loss belongs to the unfavourable result, ${prob(1 - q)}.`),
        err(good, 'Gave the profit after a favourable survey.', 'It has to be weighed and compared with the best plan without a survey.'),
      ],
    };
  },
  check(q) {
    const f = Number(/favourable with a probability of (0\.\d+)/.exec(q.prompt.text)?.[1]);
    const [g = NaN, b = NaN] = amounts(q);
    // The smaller of two gains: losses avoided, or profits found.
    return Math.round(Math.min((1 - f) * b, f * g));
  },
});

const perfectOrNot = figureTemplate({
  id: 'C52.survey-against-a-perfect-forecast',
  conceptId: 'c5',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const v = pickVenture(rng);
    const s = drawSurvey(rng);
    const base = Math.max(s.now, 0);
    const withSurvey = valueOf(circle([s.q, square(['launch', s.good], ['drop', 0])], [1 - s.q, square(['launch', s.bad], ['drop', 0])]));
    const perfect = tidy(s.prior * s.win);
    const answer = tidy(perfect - withSurvey);
    const worth = tidy(withSurvey - base);
    if (!whole(s.now, s.good, s.bad, withSurvey, perfect) || s.good <= 0 || s.bad >= 0 || worth < 40_000 || Math.abs(s.now) < 30_000) return null;
    return {
      text: `${v.who} may launch ${v.thing}. A success would bring a profit of ${rupees(s.win)}, a failure a loss of ${rupees(s.lose)}. Dropping the idea brings nothing. A survey is a help, but not always right: see the table. By how much would a forecast that is **always right** be worth more than this survey?`,
      tables: [surveyTable(s)],
      conventions: [NEUTRAL, 'Both values are found before any fee is paid.', `The overall probability of success is ${prob(s.q)} × ${prob(s.g)} + ${prob(1 - s.q)} × ${prob(s.b)} = ${prob(s.prior)}.`],
      hints: ['With a perfect forecast the firm launches only when success is sure to come.', 'With the survey it launches after a favourable result, and still fails now and then.'],
      working: [
        { title: 'With a perfect forecast', text: `${prob(s.prior)} × ${rupees(s.win)} = ${rupees(perfect)}` },
        { title: 'Launch after a favourable survey', text: `${prob(s.g)} × ${rupees(s.win)} − ${prob(1 - s.g)} × ${rupees(s.lose)} = ${rupees(s.good)}` },
        { title: 'After an unfavourable one', text: `A launch would have ${cash(s.bad)}, so the idea is dropped` },
        { title: 'With the survey', text: `${prob(s.q)} × ${rupees(s.good)} = ${rupees(withSurvey)}` },
        { title: 'Difference', text: `${rupees(perfect)} − ${rupees(withSurvey)} = ${rupees(answer)}` },
      ],
      explanation: `The expected value of perfect information (EVPI) is ${rupees(perfect - base)}, and the survey is worth ${rupees(worth)}: a difference of ${rupees(answer)}. No survey can be worth more than a perfect forecast.`,
      answer,
      errors: [
        err(perfect - base, 'Gave the full value of a perfect forecast.', 'The question asks how much more it is worth than the survey.', true),
        err(worth, 'Gave the value of the survey.', 'The question asks for the distance between the two.'),
        err(perfect, 'Gave the expected value with a perfect forecast.', 'The value with the survey has to be taken off.'),
        err(withSurvey, 'Gave the expected value with the survey.', 'It has to be compared with a perfect forecast.'),
        err(tidy(perfect - withSurvey + (1 - s.q) * -s.bad), 'Launched even after an unfavourable survey.', 'A launch would then have an expected loss, so the firm drops the idea.'),
        err(tidy(s.q * s.win - withSurvey), 'Weighed success with the probability of a favourable survey.', `Success has an overall probability of ${prob(s.prior)}.`),
        err(s.win - s.good, 'Compared the two only after a favourable survey.', 'All paths of the tree count, each with its probability.'),
      ],
    };
  },
  check(q) {
    const r = readSurvey(q);
    return Math.round(r.prior * r.win - r.f * Math.max(r.good, 0) - r.u * Math.max(r.bad, 0));
  },
});

// ---------------------------------------------------------------- c7

const lossOfPlan = figureTemplate({
  id: 'C52.chance-that-the-best-plan-loses',
  conceptId: 'c7',
  difficulty: 'medium',
  format: PERCENT,
  build(rng) {
    const v = pickVenture(rng);
    const [test, good, p] = [lakh(rng, 1.5, 3), rng.pick([0.4, 0.5, 0.6, 0.7]), rng.pick(THREE)];
    const x = [lakh(rng, 18, 34, 1), lakh(rng, 0.5, 9), lakh(rng, -7, -2, 1)] as const;
    const launch = circle([p[0], x[0]], [p[1], x[1]], [p[2], x[2]]);
    const tree = square(['test', circle([good, square(['launch', launch], ['drop', 0])], [1 - good, 0]), test], ['drop', 0]);
    if (valueOf(launch) <= 0 || choiceAt(tree) !== 'test' || x[1] === test || valueOf(tree) < 50_000) return null;
    const answer = 100 * chanceOfLoss(tree);
    const fairLoses = x[1] < test;
    const [w, f] = [tidy(good * p[2]), tidy(good * p[1])];
    if (outcomes(tree).length !== 4) return null;
    return {
      text: `${v.who} follows the best plan of its decision tree: test ${v.thing} for ${rupees(test)}, launch it only if the test goes well, and otherwise drop it. The test goes well with a probability of ${prob(good)}. The plan has a positive expected value. What is the probability that the firm nevertheless ends with a **loss**?`,
      tables: [table(['After the launch', 'Probability', 'Profit or loss (−)'], LEVELS.map((l, i) => [l, prob(p[i as 0]), cash(x[i as 0])]))],
      conventions: ['The profit and loss after the launch are before the cost of the test.', PLACES],
      hints: ['Follow each of the four paths to its end, and take off the test.', 'What is the result if the test goes badly and the idea is dropped?'],
      working: [
        { title: 'Test goes badly', text: `Result ${cash(-test)}, probability ${prob(1 - good)}` },
        ...LEVELS.map((l, i) => ({ title: l, text: `${cash(x[i as 0])} − ${rupees(test)} = ${cash(x[i as 0] - test)}, probability ${prob(good)} × ${prob(p[i as 0])} = ${prob(good * p[i as 0])}` })),
        { title: 'Paths with a loss', text: `${[1 - good, ...(fairLoses ? [f] : []), w].map(prob).join(' + ')} = ${pc(answer / 100)}` },
      ],
      explanation: `The firm loses money in ${tidy(answer)} of 100 such cases, although the expected value is positive. The expected value is an average and hides this risk.`,
      answer,
      errors: [
        err(100 * (w + (fairLoses ? f : 0)), 'Forgot the path on which the idea is dropped.', `The ${rupees(test)} for the test is gone in that case too, so it is a loss.`, true),
        err(100 * (1 - good), 'Counted only the path on which the idea is dropped.', 'A launch can end with a loss as well.'),
        err(100 * (1 - good + (fairLoses ? 0 : f) + w), fairLoses ? 'Left the cost of the test out for fair demand.' : 'Counted fair demand as a loss.', fairLoses ? `A profit of ${rupees(x[1])} does not cover the test.` : `Even after the test, fair demand leaves a profit of ${rupees(Math.abs(x[1] - test))}.`),
        err(100 * p[2], 'Looked at weak demand only, and not at the way there.', 'The probability of a path is the product of all its branches, and other paths lose as well.'),
        err(100 - answer, 'Gave the probability of a profit.', 'The question asks for a loss.'),
        err(100 * (1 - good + p[2]), 'Added the probability of weak demand without weighing it.', `Weak demand can come only after a good test: ${prob(good)} × ${prob(p[2])}.`),
      ],
    };
  },
  check(q) {
    const test = amounts(q)[0] ?? NaN;
    const g = Number(/goes well with a probability of (0\.\d+)/.exec(q.prompt.text)?.[1]);
    const gains = LEVELS.filter((l) => signedVal(q, l, 2) > test).reduce((a, l) => a + g * val(q, l), 0);
    return 100 * (1 - gains);
  },
});

const FACTORS = [['10%', 0.91, 0.83], ['12%', 0.89, 0.8], ['15%', 0.87, 0.76], ['20%', 0.83, 0.69]] as const;

const laterMoney = figureTemplate({
  id: 'C52.tree-with-money-of-later-years',
  conceptId: 'c7',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const v = pickVenture(rng);
    const [rate, f1, f2] = rng.pick(FACTORS);
    const [p, g] = [rng.pick([0.5, 0.6, 0.7]), rng.pick([0.5, 0.6, 0.8])];
    const [a1, a2] = [lakh(rng, 9, 16, 1), lakh(rng, 3, 6, 1)];
    const [b1, b2, c2] = [lakh(rng, 16, 28, 1), lakh(rng, 7, 12, 1), lakh(rng, 2, 5, 1)];
    const cost = lakh(rng, 8, 16, 1);
    const [e1, eGood] = [tidy(p * a1 + (1 - p) * a2), tidy(g * b1 + (1 - g) * b2)];
    const e2 = tidy(p * eGood + (1 - p) * c2);
    const answer = tidy(f1 * e1 + f2 * e2 - cost);
    if (!whole(e1, eGood, e2, answer, f1 * e1, f2 * e2) || answer < 1_00_000) return null;
    return {
      text: `${v.who} would pay ${rupees(cost)} today to launch ${v.thing}. Cash comes in at the end of year 1 and of year 2. Year 1 is good with a probability of ${prob(p)}, and otherwise poor. After a good year 1, year 2 will be strong with a probability of ${prob(g)}, and otherwise fair. What is the expected value of the launch **in today’s money**?`,
      tables: [money([['Year 1, if good', a1], ['Year 1, if poor', a2], ['Year 2, strong after a good year 1', b1], ['Year 2, fair after a good year 1', b2], ['Year 2, after a poor year 1', c2]], ['Cash received', 'Amount'])],
      conventions: [`At an interest rate of ${rate}, ₹ 1 received after one year is worth ₹ ${toDecimals(f1, 2)} today, and ₹ 1 received after two years ₹ ${toDecimals(f2, 2)}.`],
      hints: ['Find the expected cash of each year first.', 'Turn each year into today’s money before you add, and take off what is paid today.'],
      working: [
        { title: 'Expected cash of year 1', text: `${prob(p)} × ${rupees(a1)} + ${prob(1 - p)} × ${rupees(a2)} = ${rupees(e1)}` },
        { title: 'Year 2 after a good year 1', text: `${prob(g)} × ${rupees(b1)} + ${prob(1 - g)} × ${rupees(b2)} = ${rupees(eGood)}` },
        { title: 'Expected cash of year 2', text: `${prob(p)} × ${rupees(eGood)} + ${prob(1 - p)} × ${rupees(c2)} = ${rupees(e2)}` },
        { title: 'In today’s money', text: `${rupees(e1)} × ${toDecimals(f1, 2)} + ${rupees(e2)} × ${toDecimals(f2, 2)} = ${rupees(f1 * e1 + f2 * e2)}` },
        { title: 'Less paid today', text: `${rupees(f1 * e1 + f2 * e2)} − ${rupees(cost)} = ${rupees(answer)}` },
      ],
      explanation: `In today’s money the launch is worth ${rupees(answer)}. Without allowing for time it would seem to be worth ${rupees(e1 + e2 - cost)}, which is too much.`,
      answer,
      errors: [
        err(e1 + e2 - cost, 'Added the cash of different years as it stands.', 'Money that comes later is worth less today.', true),
        err(f1 * (e1 + e2) - cost, 'Used the first year’s value for both years.', `Cash of year 2 comes a year later, so each rupee is worth ₹ ${toDecimals(f2, 2)}.`),
        err(f1 * e1 + f2 * eGood - cost, 'Left out the way to year 2.', 'A strong or fair year 2 can follow only after a good year 1. The poor path counts too.'),
        err(f1 * e1 + f2 * e2 - f1 * cost, 'Reduced the payment of today as well.', 'What is paid today is already in today’s money.'),
        err(f1 * e1 + f2 * tidy(p * eGood) - cost, 'Took year 2 as empty after a poor year 1.', `The table shows ${rupees(c2)} for that path.`),
        err(f2 * e2 - (cost - e1), 'Left the cash of year 1 as it stands.', 'It comes after one year, so it is worth less today too.'),
      ],
    };
  },
  check(q) {
    const cost = amounts(q)[0] ?? NaN;
    const [p = NaN, g = NaN] = [...q.prompt.text.matchAll(/probability of (0\.\d+)/g)].map((m) => Number(m[1]));
    const [f1 = NaN, f2 = NaN] = [...(q.conventions[0] ?? '').matchAll(/₹ (0\.\d+)/g)].map((m) => Number(m[1]));
    // Path by path.
    const paths = [
      [p * g, val(q, 'Year 1, if good'), val(q, 'Year 2, strong after a good year 1')],
      [p * (1 - g), val(q, 'Year 1, if good'), val(q, 'Year 2, fair after a good year 1')],
      [1 - p, val(q, 'Year 1, if poor'), val(q, 'Year 2, after a poor year 1')],
    ] as const;
    return Math.round(paths.reduce((a, [r, y1, y2]) => a + r * (f1 * y1 + f2 * y2 - cost), 0));
  },
});

export const planTemplates: Template[] = [laterSquare, testFirst, plan, rightToStop, surveyWorth, perfectOrNot, lossOfPlan, laterMoney].map((t) => twoMarks(t as Template));
