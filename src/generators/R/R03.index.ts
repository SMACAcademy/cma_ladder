/** R03 figure templates on portfolios: lots for a full or part cover by the beta, a new beta up or down, the beta after a trade, and the result of the hedge when the index moves. */
import type { Template } from '../api';
import { betaWith, lotsForBeta } from '@/engine/markets/hedging';
import { toDecimals } from '@/engine/math/round';
import type { Rng } from '../rng';
import {
  NEAREST, PLAIN, RATIO, clearRound, computedTextTemplate, contractText, count, crore, err, figureTemplate, inrOf, keyed, level, lots, order, outcome, percents, pickFund, pickIndex, tidy, twoMarks,
} from './R03.shared';

interface Fund { name: string; index: string; value: number; beta: number; futures: number; point: number; contract: number }
function fund(rng: Rng): Fund {
  const [futures, point] = [rng.step(16_000, 28_000, 200), rng.pick([25, 50, 75])];
  return { name: pickFund(rng), index: pickIndex(rng), value: rng.step(20, 120, 5) * 1e7, beta: rng.pick([0.7, 0.75, 0.8, 0.85, 0.9, 1.1, 1.15, 1.2, 1.25, 1.3, 1.4]), futures, point, contract: futures * point };
}
const story = (f: Fund) => `The shares of ${f.name} are worth ${crore(f.value)} and have a beta of ${f.beta} against the ${f.index} index. ${contractText(f.futures, f.point)}.`;
const VALUE_OF_LOT = 'Take the futures price for the value of one lot.';
const num = (t: string, re: RegExp): number => Number((re.exec(t)?.[1] ?? '').replace(/,/g, ''));
const read = (q: { prompt: { text: string } }) => {
  const t = q.prompt.text;
  return { value: num(t, /worth ₹ ([\d,.]+) crore/) * 1e7, beta: num(t, /a beta of ([\d.]+\d)/), contract: num(t, /Futures stand at ([\d,]+),/) * num(t, /stands for ₹ (\d+) for/) };
};
const lotLine = (f: Fund) => ({ title: 'One lot', text: `${level(f.futures)} × ₹ ${f.point} = ${inrOf(f.contract)}` });
/** 2,100.00 */
const two = (x: number) => x.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const four = (...xs: string[]): boolean => new Set(xs).size === xs.length;

const full = computedTextTemplate({
  id: 'R03.lots-for-a-whole-portfolio',
  conceptId: 'c6',
  difficulty: 'medium',
  build(rng) {
    const f = fund(rng);
    const exact = lotsForBeta(f.value, f.beta, f.contract);
    const [plain, turned] = [-f.value / f.contract, -f.value / f.beta / f.contract];
    if (![exact, plain, turned].every(clearRound) || !four(order(exact), order(plain), order(turned), order(-exact))) return null;
    return {
      text: `${story(f)} The manager wants no market risk for the next two months but does not want to sell the shares. Which trade does this?`,
      conventions: [VALUE_OF_LOT, NEAREST],
      hints: ['By how much does the portfolio move if the index moves by 1%?'],
      working: [
        lotLine(f),
        { title: 'Value with its beta', text: `${crore(f.value)} × ${f.beta} = ${crore(f.value * f.beta)}` },
        { title: 'Lots', text: `${inrOf(f.value * f.beta)} ÷ ${inrOf(f.contract)} = ${two(-exact)}, so ${count(Math.round(-exact))}` },
      ],
      explanation: `With a beta of ${f.beta}, the portfolio moves like shares of the index worth ${crore(f.value * f.beta)}. This sum is what has to be sold. What stays is the risk of the single companies.`,
      correct: order(exact),
      errors: [
        err(order(plain), 'Left out the beta.', `The portfolio moves ${f.beta} times as much as the index.`, true),
        err(order(-exact), 'Bought in place of selling.', 'The owner of shares fears a fall, and only sold futures gain from it.'),
        err(order(turned), 'Divided by the beta.', f.beta > 1 ? 'A lively portfolio needs more futures and not fewer.' : 'A calm portfolio needs fewer futures and not more.'),
      ],
    };
  },
  check(q) {
    const { value, beta, contract } = read(q);
    return `Sell ${lots(Math.round((beta * value) / contract))}`;
  },
});

const part = computedTextTemplate({
  id: 'R03.lots-for-a-part-cover',
  conceptId: 'c6',
  difficulty: 'medium',
  build(rng) {
    const f = fund(rng);
    const share = rng.pick([25, 30, 40, 60, 70, 75, 80]);
    const all = lotsForBeta(f.value, f.beta, f.contract);
    const exact = (all * share) / 100;
    const [other, bare] = [(all * (100 - share)) / 100, (-f.value * share) / 100 / f.contract];
    if (![all, exact, other, bare].every(clearRound) || !four(order(exact), order(other), order(bare), order(all))) return null;
    return {
      text: `${story(f)} The manager is only a little worried and wants to take away ${share}% of the market risk. Which trade does this?`,
      conventions: [VALUE_OF_LOT, NEAREST],
      hints: ['How many lots would take away the whole market risk?'],
      working: [
        lotLine(f),
        { title: 'Whole market risk', text: `${inrOf(f.value * f.beta)} ÷ ${inrOf(f.contract)} = ${two(-all)} lots` },
        { title: `${share}% of it`, text: `${two(-exact)}, so ${count(Math.round(-exact))}` },
      ],
      explanation: `The beta falls from ${f.beta} to ${tidy((f.beta * (100 - share)) / 100)}. The fund still gains if the market climbs, though less than before.`,
      correct: order(exact),
      errors: [
        err(order(all), 'Covered the whole market risk.', `Only ${share}% are to go.`, true),
        err(order(other), 'Covered the part that was to stay.', `${share}% are to go, and ${100 - share}% stay.`),
        err(order(bare), 'Left out the beta.', `The portfolio moves ${f.beta} times as much as the index.`),
      ],
    };
  },
  check(q) {
    const { value, beta, contract } = read(q);
    return `Sell ${lots(Math.round((((percents(q)[0] as number) / 100) * beta * value) / contract))}`;
  },
});

const change = computedTextTemplate({
  id: 'R03.lots-for-another-beta',
  conceptId: 'c7',
  difficulty: 'complex',
  build(rng) {
    const f = fund(rng);
    const target = rng.pick([0.4, 0.5, 0.6, 0.95, 1.05, 1.35, 1.45, 1.5, 1.6]);
    const up = target > f.beta;
    if (Math.abs(target - f.beta) < 0.15) return null;
    const exact = lotsForBeta(f.value, f.beta, f.contract, target);
    const [whole, late] = [((up ? 1 : -1) * target * f.value) / f.contract, ((up ? 1 : -1) * f.beta * f.value) / f.contract];
    const third = rng.bool() ? { x: whole, m: 'Took the new beta for the change.', w: 'The shares bring a beta already. Only the difference has to come from futures.' } : { x: late, m: 'Took the old beta for the change.', w: `This would ${up ? 'double the beta' : 'bring the beta to nil'}.` };
    if (![exact, third.x].every(clearRound) || !four(order(exact), order(-exact), order(third.x), order(-third.x))) return null;
    return {
      text: `${story(f)} The manager expects ${up ? 'rising' : 'falling'} prices for some weeks and wants a beta of ${target} in this time. The shares are to stay as they are. Which trade does this?`,
      conventions: [VALUE_OF_LOT, NEAREST],
      hints: ['By how much has the beta to change, and in which direction?'],
      working: [
        lotLine(f),
        { title: 'Change of the beta', text: `${target} − ${f.beta} = ${up ? '+' : '−'}${tidy(Math.abs(target - f.beta))}` },
        { title: 'Lots', text: `${tidy(Math.abs(target - f.beta))} × ${inrOf(f.value)} ÷ ${inrOf(f.contract)} = ${two(Math.abs(exact))}, so ${count(Math.abs(Math.round(exact)))}` },
      ],
      explanation: `Bought futures add to the beta, and sold ones take from it. Nothing else changes: the fund keeps its shares, their dividends and the risk of the single companies.${up ? ' A higher beta also makes a fall more costly.' : ''}`,
      correct: order(exact),
      errors: [
        err(order(-exact), 'Traded in the wrong direction.', up ? 'Selling futures lowers the beta.' : 'Buying futures raises the beta.', true),
        err(order(third.x), third.m, third.w),
        err(order(-third.x), `${third.m} The direction is wrong too.`, `The change is ${up ? '+' : '−'}${tidy(Math.abs(target - f.beta))}.`),
      ],
    };
  },
  check(q) {
    const { value, beta, contract } = read(q);
    return order(((num(q.prompt.text, /wants a beta of ([\d.]+\d)/) - beta) * value) / contract);
  },
});

const now = figureTemplate({
  id: 'R03.beta-after-the-trade',
  conceptId: 'c7',
  difficulty: 'complex',
  format: RATIO,
  build(rng) {
    const f = fund(rng);
    const buy = rng.bool(0.4);
    const n = rng.step(20, 400, 5) * (buy ? 1 : -1);
    const answer = betaWith(f.value, f.beta, f.contract, n);
    const effect = Math.abs(answer - f.beta);
    if (effect < 0.12 || answer < 0.15 || answer > 1.9) return null;
    return {
      text: `${story(f)} To act on a view of the market, the manager has ${buy ? 'bought' : 'sold'} ${count(Math.abs(n))} lots. What is the beta of shares and futures together?`,
      conventions: [VALUE_OF_LOT, 'Measure the beta on the value of the shares.'],
      hints: ['What are all the lots worth, compared with the shares?'],
      working: [
        lotLine(f),
        { title: 'All lots', text: `${count(Math.abs(n))} × ${inrOf(f.contract)} = ${crore(Math.abs(n) * f.contract)}` },
        { title: 'Share of the portfolio', text: `${crore(Math.abs(n) * f.contract)} ÷ ${crore(f.value)} = ${toDecimals(effect, 4)}` },
        { title: 'New beta', text: `${f.beta} ${buy ? '+' : '−'} ${toDecimals(effect, 4)} = ${toDecimals(answer, 2)}` },
      ],
      explanation: `Futures on the index have a beta of 1 on their own value. ${buy ? 'Bought' : 'Sold'} futures worth ${toDecimals(effect * 100, 1)}% of the shares therefore change the beta by ${toDecimals(effect, 2)}.`,
      answer,
      errors: keyed(rng, [
        err(f.beta - (buy ? 1 : -1) * effect, 'Changed the beta in the wrong direction.', `${buy ? 'Bought futures raise' : 'Sold futures lower'} it.`),
        err(effect, 'Gave the change alone.', `The shares themselves have a beta of ${f.beta}.`),
        err(f.beta * (1 + (buy ? 1 : -1) * effect), 'Took the change as a part of the old beta.', 'The futures add or take their own beta of 1 on their value.'),
        err(f.beta, 'Kept the beta of the shares.', 'The futures move with the index as well.'),
      ]),
    };
  },
  check(q) {
    const { value, beta, contract } = read(q);
    return beta + ((q.prompt.text.includes('has bought') ? 1 : -1) * num(q.prompt.text, /has (?:bought|sold) ([\d,]+) lots/) * contract) / value;
  },
});

const outcomeOf = computedTextTemplate({
  id: 'R03.portfolio-and-futures-together',
  conceptId: 'c6',
  difficulty: 'complex',
  build(rng) {
    const f = fund(rng);
    const [down, move] = [rng.bool(0.65), rng.pick([4, 5, 6, 8, 10])];
    const share = rng.pick([40, 50, 60, 80, 100]);
    const n = Math.round((-lotsForBeta(f.value, f.beta, f.contract) * share) / 100);
    const s = down ? -1 : 1;
    const points = Math.round((f.futures * (move + rng.pick([-0.5, -0.3, 0.2, 0.4]))) / 100 / 10) * 10;
    const shares = tidy((s * f.value * f.beta * move) / 100);
    const futures = -s * points * f.point * n;
    const all = shares + futures;
    const plain = (s * f.value * move) / 100 + futures;
    if (Math.abs(all) < 0.02 * Math.abs(shares) || Math.abs(plain) < 1000 || !four(outcome(all), outcome(shares), outcome(shares - futures), outcome(plain))) return null;
    return {
      text: `${story(f)} The manager sells ${count(n)} lots. Two months later the index has ${down ? 'fallen' : 'climbed'} by ${move}%, and the shares have moved just as their beta says. The futures stand at ${level(f.futures + s * points)} and are bought back. What is the result of shares and futures together?`,
      conventions: [PLAIN],
      hints: ['First the shares: beta × move of the index. Then the futures: points × lots.'],
      working: [
        { title: 'Shares', text: `${crore(f.value)} × ${f.beta} × ${move}% = ${outcome(shares).toLowerCase()}` },
        { title: 'Futures', text: `${count(points)} points × ₹ ${f.point} × ${count(n)} = ${outcome(futures).toLowerCase()}` },
        { title: 'Together', text: outcome(all) },
      ],
      explanation: share === 100
        ? `The shares were covered in full. A small result is left: lots are rounded, and the futures did not move by exactly the same percentage as the index.`
        : `Only about ${share}% of the market risk was covered. So a part of the ${down ? 'loss' : 'gain'} on the shares is left. ${down ? '' : 'The futures cost a part of the gain: this is the price of the cover.'}`.trim(),
      correct: outcome(all),
      errors: [
        err(outcome(shares), 'Left out the futures.', `They brought a ${outcome(futures).toLowerCase()}.`, true),
        err(outcome(shares - futures), 'Took the futures the wrong way round.', `They were sold, so a ${down ? 'fall brings a gain' : 'rise brings a loss'}.`),
        err(outcome(plain), 'Let the shares move like the index.', `With a beta of ${f.beta} they moved by ${tidy(f.beta * move)}%.`),
      ],
    };
  },
  check(q) {
    const { value, beta } = read(q);
    const t = q.prompt.text;
    const s = t.includes('has fallen') ? -1 : 1;
    const pts = num(t, /futures stand at ([\d,]+) and are/) - num(t, /Futures stand at ([\d,]+),/);
    return outcome(tidy((s * value * beta * (percents(q)[0] as number)) / 100) - pts * num(t, /stands for ₹ (\d+) for/) * num(t, /sells ([\d,]+) lots/));
  },
});

export const indexTemplates: Template[] = [full, part, change, now, outcomeOf].map((t) => twoMarks(t as Template));
