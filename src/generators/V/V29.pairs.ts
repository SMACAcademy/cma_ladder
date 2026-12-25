/** V29 figure templates on two securities: the range of risk, a sure return, least risk, the partner that helps, and short sales. */
import { table } from '@/content/rich';
import { leastRiskWeights, portfolioRisk } from '@/engine/investment/portfolio';
import { leastRiskWeight, pairRisk } from '@/engine/finance/riskReturn';
import type { Template } from '../api';
import {
  LAKH, NO_COSTS, PERCENT, RATIO, RUPEES, at, bare, columnOf, computedTextTemplate, err, figureTemplate, grab, keyed, keyedText, patiently, percent, percents, pickPerson, pickShares, plain, rate, rupees, twoMarks,
} from './V28.shared';

const lowest = figureTemplate({
  id: 'V29.lowest-risk-that-any-correlation-allows',
  conceptId: 'c3',
  difficulty: 'easy',
  format: PERCENT,
  build: patiently((rng) => {
    const w = rng.pick([0.3, 0.4, 0.45, 0.55, 0.6, 0.7]);
    const [s1, s2] = [rng.int(10, 24), rng.int(20, 42)];
    const [a, b] = [w * s1, (1 - w) * s2];
    const answer = Math.abs(a - b);
    if (answer < 1.5 || s1 >= s2) return null;
    const [p, q] = pickShares(rng, 2) as [string, string];
    return {
      text: `${percent(w)} of a portfolio is in ${p} (standard deviation ${s1}%) and the rest in ${q} (${s2}%). Nobody knows the correlation. What is the **lowest** standard deviation that the portfolio can have with these weights?`,
      hints: ['Which correlation gives the lowest risk?', 'At −1 the two weighted risks are subtracted.'],
      working: [
        { title: 'Weighted risks', text: `${plain(w)} × ${s1} = ${plain(a)}; ${plain(1 - w)} × ${s2} = ${plain(b)}` },
        { title: 'At a correlation of −1', text: `${plain(Math.max(a, b))} − ${plain(Math.min(a, b))} = ${rate(answer)}` },
      ],
      explanation: `The risk lies between ${rate(answer)} at a correlation of −1 and ${rate(a + b)} at +1. It would reach nil only if the two weighted risks were equal.`,
      answer,
      errors: keyed(rng, [
        err(Math.hypot(a, b), 'Took a correlation of nil.', 'A correlation below nil lowers the risk further.'),
        err(a + b, 'Took a correlation of +1.', 'This is the highest risk, and not the lowest.'),
        err(Math.abs((1 - w) * s1 - w * s2), 'Exchanged the weights.', 'Each weight belongs to its own share.'),
        err(s2 - s1, 'Left the weights out.', 'Each risk counts with its part of the money.'),
        err(Math.sqrt(Math.abs(b * b - a * a)), 'Subtracted the squares.', 'At −1 the variance is the square of the difference, and not the difference of the squares.'),
      ], 3),
    };
  }),
  check: (q) => {
    const [w, s1, s2] = percents(q) as [number, number, number];
    return pairRisk(w / 100, s1, s2, -1);
  },
});

const sureGain = figureTemplate({
  id: 'V29.sure-gain-over-the-bank-in-rupees',
  conceptId: 'c3',
  difficulty: 'medium',
  format: RUPEES,
  build: patiently((rng) => {
    const [s1, s2] = rng.pick([[10, 30], [12, 18], [10, 15], [20, 30], [15, 25], [16, 24], [14, 21], [12, 28], [18, 27]] as const);
    const w = s2 / (s1 + s2);
    const [e1, e2] = [rng.int(7, 11), rng.int(12, 19)];
    const money = rng.int(4, 40) * LAKH;
    const bank = rng.pick([5, 5.5, 6, 6.5, 7]);
    const r = w * e1 + (1 - w) * e2;
    const answer = (money * (r - bank)) / 100;
    if (r - bank < 1.2 || Math.abs(answer - Math.round(answer)) > 1e-6) return null;
    const [p, q] = pickShares(rng, 2) as [string, string];
    const gain = (x: number) => (money * (x - bank)) / 100;
    return {
      text: `Two shares have a correlation of −1. ${pickPerson(rng)} splits ${rupees(money)} between them so that no risk is left. A deposit would pay ${rate(bank)} a year. By how many rupees a year does the mixture beat the deposit?`,
      tables: [table(['Share', 'Expected return', 'Standard deviation'], [[p, `${e1}%`, `${s1}%`], [q, `${e2}%`, `${s2}%`]])],
      conventions: [NO_COSTS],
      hints: ['Weight of a share = risk of the **other** ÷ sum of both risks.', 'Compare the return of the mixture with the deposit, on the whole sum.'],
      working: [
        { title: 'Weights', text: `${p}: ${s2} ÷ (${s1} + ${s2}) = ${percent(w)}; ${q}: ${percent(1 - w)}` },
        { title: 'Sure return', text: `${plain(w)} × ${e1} + ${plain(1 - w)} × ${e2} = ${rate(r)}` },
        { title: 'Gain over the deposit', text: `(${rate(r)} − ${rate(bank)}) of ${rupees(money)} = ${rupees(answer)}` },
      ],
      explanation: `The mixture brings ${rate(r)} without any risk, ${rupees(answer)} more than the deposit. In real markets a pair with −1 does not last, and buyers would soon remove such a gap.`,
      answer,
      errors: keyed(rng, [
        err(gain((1 - w) * e1 + w * e2), 'Exchanged the weights.', 'The calmer share needs the larger part.'),
        err((money * r) / 100, 'Gave the whole return.', 'The deposit would have paid a part of it.'),
        err(gain((e1 + e2) / 2), 'Put half into each share.', 'With unequal risks, halves do not offset each other.'),
        err(gain(e1), 'Took the calmer share alone.', 'It still has a risk, and it earns less than the mixture.'),
      ], 2),
    };
  }),
  check: (q) => {
    const [e, s] = [columnOf(q, 1), columnOf(q, 2)];
    const [a, b] = [at(s, 1), at(s, 0)];
    const money = grab(q, /splits ₹ ([\d,]+)/);
    return Math.round((money * ((a * at(e, 0) + b * at(e, 1)) / (a + b) - grab(q, /pay ([\d.]+)%/))) / 100);
  },
});

const leastRisk = figureTemplate({
  id: 'V29.risk-of-the-safest-mixture',
  conceptId: 'c4',
  difficulty: 'medium',
  format: PERCENT,
  build: patiently((rng) => {
    const [s1, s2] = [rng.int(10, 22), rng.int(18, 40)];
    const r = rng.pick([-0.4, -0.3, -0.2, -0.1, 0.1, 0.2, 0.3]);
    if (s1 >= s2 || r > (0.75 * s1) / s2) return null;
    const c = r * s1 * s2;
    const w = leastRiskWeight(s1, s2, r);
    const answer = pairRisk(w, s1, s2, r);
    if (w > 0.95) return null;
    const [p, q] = pickShares(rng, 2) as [string, string];
    const plainW = s2 / (s1 + s2);
    return {
      text: `${p} has a standard deviation of ${s1}% and ${q} of ${s2}%. Their correlation is ${plain(r)}. How low can the standard deviation of a mixture of the two become?`,
      hints: ['First the weights with the least risk, then the risk with these weights.', 'Weight of the first share = (variance of the second − covariance) ÷ (sum of both variances − 2 × covariance).'],
      working: [
        { title: 'Covariance', text: `${bare(r)} × ${s1} × ${s2} = ${plain(c)}` },
        { title: `Weight of ${p}`, text: `(${plain(s2 * s2)} ${c < 0 ? '+' : '−'} ${plain(Math.abs(c))}) ÷ (${plain(s1 * s1)} + ${plain(s2 * s2)} ${c < 0 ? '+' : '−'} ${plain(2 * Math.abs(c))}) = ${rate(w * 100)}` },
        { title: 'Variance', text: `${plain(w)}² × ${plain(s1 * s1)} + ${plain(1 - w)}² × ${plain(s2 * s2)} + 2 × ${plain(w)} × ${plain(1 - w)} × ${bare(c)} = ${plain(answer * answer, 2)}` },
        { title: 'Standard deviation', text: `√${plain(answer * answer, 2)} = ${rate(answer)}` },
      ],
      explanation: `The least risk is ${rate(answer)}, below the ${s1}% of the calmer share alone. A short way: at least risk, the covariance of ${p} with the mixture equals the variance of the mixture.`,
      answer,
      errors: keyed(rng, [
        ...rng.shuffle([
          err(Math.abs(w * s1 - (1 - w) * s2), 'Subtracted the two weighted risks.', 'They cancel out like this only at a correlation of −1.'),
          c > 0
            ? err(Math.hypot(w * s1, (1 - w) * s2), 'Left the joint term out.', 'The two shares tend to move together, and this adds to the risk.')
            : err(Math.sqrt(Math.max(0, (w * s1) ** 2 + ((1 - w) * s2) ** 2 + 4 * w * (1 - w) * c)), 'Counted the joint term twice over.', 'The factor 2 already covers both cells of the pair.'),
        ]).slice(0, rng.int(0, 2)),
        err(pairRisk(1 - w, s1, s2, r), 'Exchanged the two weights.', 'The calmer share gets the larger part.'),
        err(pairRisk(0.5, s1, s2, r), 'Took halves.', 'Halves give the least risk only if both shares have the same risk.'),
        err(pairRisk(plainW, s1, s2, r), 'Used the weights for a correlation of −1.', 'Risk of the other ÷ sum of both risks fits only that case.'),
        err(s1, 'Took the calmer share alone.', `As the correlation is below ${s1} ÷ ${s2}, a little of the other share lowers the risk.`),
        err(Math.sqrt(w * s1 * s1 + (1 - w) * s2 * s2), 'Averaged the variances.', 'In a variance the weights are squared, and the covariance is added.'),
      ], 3),
    };
  }),
  check: (q) => {
    const [s1, s2] = percents(q) as [number, number];
    const r = Number((/correlation is (−?[\d.]+)\. /.exec(q.prompt.text)?.[1] ?? 'x').replace('−', '-'));
    return s1 * s2 * Math.sqrt((1 - r * r) / (s1 * s1 + s2 * s2 - 2 * r * s1 * s2));
  },
});

const limit = figureTemplate({
  id: 'V29.correlation-below-which-mixing-helps',
  conceptId: 'c4',
  difficulty: 'easy',
  format: RATIO,
  build: patiently((rng) => {
    const [s1, s2] = [rng.int(9, 24), rng.int(20, 45)];
    const answer = s1 / s2;
    if (answer > 0.88 || answer < 0.3) return null;
    const [p, q] = pickShares(rng, 2) as [string, string];
    return {
      text: `${p} has a standard deviation of ${s1}%, ${q} of ${s2}%. Some mixture of the two, without short sales, is to be less risky than ${p} alone. **Below** which figure must the correlation lie?`,
      hints: [`Think of the first rupees moved from ${p} to ${q}. When do they lower the risk?`, 'The covariance has to be below the variance of the calmer share.'],
      working: [
        { title: 'Condition', text: `correlation × ${s1} × ${s2} must be below ${s1}²` },
        { title: 'Limit', text: `${s1} ÷ ${s2} = ${plain(answer, 2)}` },
      ],
      explanation: `The limit is ${plain(answer, 2)}, the lower risk ÷ the higher risk. At or above it, the calmer share alone is the safest choice. The correlation need not be below nil.`,
      answer,
      errors: keyed(rng, [
        err(answer * answer, 'Divided the variances.', 'Dividing both sides by both standard deviations leaves the plain ratio.'),
        err(1 - answer, 'Took the distance from 1.', 'The limit is the ratio of the two risks itself.'),
        err(s1 / (s1 + s2), 'Divided by the sum of both risks.', 'That is a weight for a correlation of −1.'),
        err((s2 - s1) / (s2 + s1), 'Set the difference against the sum.', 'The condition is: covariance below the variance of the calmer share.'),
      ], 3),
    };
  }),
  check: (q) => {
    const [s1, s2] = percents(q) as [number, number];
    // The correlation at which the safest mixture just begins to need a short sale.
    let [lo, hi] = [-1, 1];
    for (let i = 0; i < 60; i++) { const mid = (lo + hi) / 2; if ((s1 * s1 - mid * s1 * s2) > 0) lo = mid; else hi = mid; }
    return lo;
  },
});

const bestPartner = computedTextTemplate({
  id: 'V29.partner-that-allows-the-lowest-risk',
  conceptId: 'c4',
  difficulty: 'complex',
  build: patiently((rng) => {
    const names = pickShares(rng, 5);
    const own = rng.int(18, 26);
    const s = [0, 1, 2, 3].map(() => rng.int(14, 44));
    const r = [0, 1, 2, 3].map(() => rng.int(-6, 9) / 10);
    const low = s.map((x, i) => {
      const w = Math.min(1, Math.max(0, leastRiskWeight(own, x, at(r, i))));
      return pairRisk(w, own, x, at(r, i));
    });
    const order = [0, 1, 2, 3].sort((a, b) => at(low, a) - at(low, b));
    const best = at(order, 0);
    const calm = s.indexOf(Math.min(...s));
    const loose = r.indexOf(Math.min(...r));
    if (new Set([best, calm, loose]).size < 3 || new Set(s).size < 4 || new Set(r).size < 4 || at(low, at(order, 1)) - at(low, best) < 0.8 || r.some((x, i) => x >= Math.min(own / at(s, i), at(s, i) / own))) return null;
    const rest = [0, 1, 2, 3].find((i) => i !== best && i !== calm && i !== loose) as number;
    const name = (i: number) => at(names, i);
    const told = (i: number) => `With the best weights, its mixture still has ${rate(at(low, i))}.`;
    return {
      text: `Shares of ${at(names, 4)} have a standard deviation of ${own}%. They are to be mixed with **one** of four other shares, each time with the weights that give the least risk. Which partner leads to the lowest risk of all?`,
      tables: [table(['Partner', 'Standard deviation', `Correlation with ${at(names, 4)}`], [0, 1, 2, 3].map((i) => [name(i), `${at(s, i)}%`, plain(at(r, i))]))],
      hints: ['Neither the lowest risk nor the lowest correlation decides alone.', 'Least variance = both variances multiplied × (1 − correlation²) ÷ (sum of both variances − 2 × covariance).'],
      working: [
        { title: 'Least risk with each partner', text: [0, 1, 2, 3].map((i) => `${name(i)}: ${rate(at(low, i))}`).join('; ') },
        { title: `Working for ${name(best)}`, text: `${plain(own * own)} × ${plain(at(s, best) ** 2)} × (1 − ${bare(at(r, best))}²) ÷ (${plain(own * own)} + ${plain(at(s, best) ** 2)} − 2 × ${bare(at(r, best) * own * at(s, best))}) = ${plain(at(low, best) ** 2, 2)}; root ${rate(at(low, best))}` },
      ],
      explanation: `${name(best)}. Its own risk and its tie to ${at(names, 4)} are both low enough to bring the mixture down to ${rate(at(low, best))}.`,
      correct: name(best),
      errors: keyedText(rng, [
        err(name(calm), 'Chose the partner with the lowest risk of its own.', told(calm)),
        err(name(loose), 'Chose the partner with the lowest correlation.', told(loose)),
        err(name(rest), 'Did not work out all four.', told(rest)),
      ], 2),
    };
  }, 60),
  check: (q) => {
    const own = grab(q, /deviation of (\d+)%/);
    const [s, r] = [columnOf(q, 1), columnOf(q, 2)];
    const low = s.map((x, i) => {
      const m = [[own * own, at(r, i) * own * x], [at(r, i) * own * x, x * x]];
      return portfolioRisk(leastRiskWeights(m), m);
    });
    return q.prompt.tables?.[0]?.rows[low.indexOf(Math.min(...low))]?.[0] ?? '';
  },
});

const shortAmount = figureTemplate({
  id: 'V29.money-behind-a-short-sale',
  conceptId: 'c5',
  difficulty: 'easy',
  format: RUPEES,
  build: patiently((rng) => {
    const own = rng.int(4, 30) * LAKH;
    const w = rng.pick([1.2, 1.25, 1.3, 1.4, 1.5, 1.6]);
    const [e1, e2] = [rng.int(14, 22), rng.int(5, 11)];
    const [p, q] = pickShares(rng, 2) as [string, string];
    const goal = w * e1 + (1 - w) * e2;
    const answer = own * w;
    return {
      text: `${pickPerson(rng)} has ${rupees(own)} and wants an expected return of ${rate(goal)}. Shares of ${p} promise ${e1}% and shares of ${q} ${e2}%. Shares of ${q} may be sold short, and the money from this sale can be used at once. For how much are shares of ${p} bought?`,
      conventions: [NO_COSTS, 'The lender of the shares asks for no deposit.'],
      hints: [`The goal lies above ${e1}%, so more than all of the money goes into ${p}.`, `Weight of ${p} = (goal − ${e2}) ÷ (${e1} − ${e2}).`],
      working: [
        { title: `Weight of ${p}`, text: `(${plain(goal)} − ${e2}) ÷ (${e1} − ${e2}) = ${plain(w)}` },
        { title: 'Purchase', text: `${plain(w)} × ${rupees(own)} = ${rupees(answer)}` },
        { title: 'Short sale', text: `${rupees(answer)} − ${rupees(own)} = ${rupees(answer - own)} of ${q}` },
      ],
      explanation: `Shares of ${p} are bought for ${rupees(answer)}: own money of ${rupees(own)}, and ${rupees(answer - own)} from the sale of borrowed shares of ${q}. The weights are ${plain(w * 100)}% and ${plain((1 - w) * 100)}%.`,
      answer,
      errors: keyed(rng, [
        err(answer - own, 'Gave the money from the short sale alone.', `The own money goes into ${p} as well.`),
        err(own, `Put only the own money into ${p}.`, `This gives ${e1}%, less than the goal.`),
        err((own * goal) / e1, 'Divided the goal by the return of one share.', `The shares sold short cost ${e2}% a year, and this has to be earned as well.`),
        err(own * (2 * w - 1), 'Counted the money from the short sale twice.', 'It can be spent once.'),
      ], 3),
    };
  }),
  check: (q) => {
    const own = grab(q, /has ₹ ([\d,]+)/);
    const [goal, e1, e2] = percents(q) as [number, number, number];
    return Math.round((own * (goal - e2)) / (e1 - e2));
  },
});

const shortReturn = figureTemplate({
  id: 'V29.year-of-a-portfolio-with-a-short-sale',
  conceptId: 'c5',
  difficulty: 'medium',
  format: PERCENT,
  build: patiently((rng) => {
    const own = rng.pick([5, 8, 10, 12, 16, 20]) * LAKH;
    const part = rng.pick([0.2, 0.25, 0.4, 0.5]);
    const [e1, e2] = [rng.int(12, 26), rng.int(-14, 30)];
    const answer = (1 + part) * e1 - part * e2;
    if (Math.abs(e2) < 4 || Math.abs(e1 - e2) < 4 || answer < 2) return null;
    const [p, q] = pickShares(rng, 2) as [string, string];
    return {
      text: `${pickPerson(rng)} has ${rupees(own)}, sells borrowed shares of ${q} for ${rupees(own * part)}, and puts all of the money into ${p}. In the year that follows, ${p} returns ${rate(e1)} and ${q} ${rate(e2)}. What is the return on the own money?`,
      conventions: [NO_COSTS, 'The returns contain all dividends. Dividends on borrowed shares are paid to their lender.'],
      hints: [`What does the holding of ${p} gain in rupees?`, `If ${q} rises, buying it back costs more than the sale brought.`],
      working: [
        { title: `Gain on ${p}`, text: `${rate(e1)} of ${rupees(own * (1 + part))} = ${rupees((own * (1 + part) * e1) / 100)}` },
        { title: `Result on ${q}`, text: `${rate(Math.abs(e2))} of ${rupees(own * part)} = ${rupees((own * part * Math.abs(e2)) / 100)}, a ${e2 > 0 ? 'loss, as the shares are bought back at a higher price' : 'gain, as the shares are bought back at a lower price'}` },
        { title: 'On the own money', text: `${rupees((own * answer) / 100)} ÷ ${rupees(own)} = ${rate(answer)}` },
      ],
      explanation: `The own money earns ${rate(answer)}: ${plain(1 + part)} × ${e1} ${e2 > 0 ? '−' : '+'} ${plain(part)} × ${Math.abs(e2)}.`,
      answer,
      errors: keyed(rng, [
        err((1 + part) * e1 + part * e2, 'Took the short sale for a purchase.', `A ${e2 > 0 ? 'rise' : 'fall'} of borrowed shares is a ${e2 > 0 ? 'loss' : 'gain'} for the seller.`),
        err((1 + part) * e1, 'Left out the shares that have to be given back.', 'They are bought back at the price of that day.'),
        err(((1 + part) * e1 - part * e2) / (1 + part), 'Divided by all the money that was invested.', 'The question asks for the return on the own money.'),
        err(e1 - e2, 'Subtracted the two returns.', 'The two positions differ in size.'),
      ], 2),
    };
  }),
  check: (q) => {
    const [own, sold] = [...q.prompt.text.matchAll(/₹ ([\d,]+)/g)].map((m) => Number((m[1] ?? '').replace(/,/g, ''))) as [number, number];
    const m = /returns (−?\d+)% and .*? (−?\d+)%\. What/.exec(q.prompt.text);
    const [a, b] = [m?.[1], m?.[2]].map((x) => Number((x ?? 'x').replace('−', '-'))) as [number, number];
    return (((own + sold) * (1 + a / 100) - sold * (1 + b / 100)) / own - 1) * 100;
  },
});

const shortRisk = figureTemplate({
  id: 'V29.risk-with-a-short-sale',
  conceptId: 'c5',
  difficulty: 'complex',
  format: PERCENT,
  build: patiently((rng) => {
    const w = rng.pick([1.2, 1.25, 1.3, 1.4, 1.5]);
    const [s1, s2] = [rng.int(14, 30), rng.int(12, 28)];
    const r = rng.pick([0.2, 0.3, 0.4, 0.5, 0.6, 0.7]);
    const v = 1 - w;
    const [a, b] = [w * s1, v * s2];
    const variance = a * a + b * b + 2 * a * b * r;
    const answer = Math.sqrt(variance);
    const [p, q] = pickShares(rng, 2) as [string, string];
    return {
      text: `A fund sells shares of ${q} short for ${percent(w - 1)} of its own money and holds ${percent(w)} in ${p}. The standard deviations are ${s1}% for ${p} and ${s2}% for ${q}, and the correlation is ${r}. What is the standard deviation of the return on the own money?`,
      hints: [`The weight of ${q} is below nil.`, 'What happens to the sign of the joint term?'],
      working: [
        { title: 'Squares', text: `(${plain(w)} × ${s1})² + (${plain(v)} × ${s2})² = ${plain(a * a, 2)} + ${plain(b * b, 2)}` },
        { title: 'Joint term', text: `2 × ${plain(w)} × (${plain(v)}) × ${r} × ${s1} × ${s2} = ${plain(2 * a * b * r, 2)}` },
        { title: 'Variance and root', text: `${plain(variance, 2)}; √${plain(variance, 2)} = ${rate(answer)}` },
      ],
      explanation: `The risk is ${rate(answer)}. The two shares tend to move together, so the short sale offsets a part of the larger holding of ${p}. ${answer > s1 ? `Still, the risk is above the ${s1}% of ${p} held with the own money alone.` : `The risk is even below the ${s1}% of ${p} held with the own money alone.`}`,
      answer,
      errors: keyed(rng, [
        err(Math.sqrt(a * a + b * b - 2 * a * b * r), 'Took the joint term to be above nil.', 'One weight is below nil, so the product is too.'),
        err(Math.sqrt(Math.max(0, a * a - b * b + 2 * a * b * r)), 'Subtracted the square of the short sale.', 'A square is never below nil, whatever the sign of the weight.'),
        err(Math.sqrt(a * a + b * b), 'Left the joint term out.', 'The two shares are correlated.'),
        err(a, `Counted ${p} alone.`, 'The borrowed shares have to be bought back at a price that swings as well.'),
        err(w * s1 + v * s2, 'Added weighted standard deviations.', 'This holds only for a correlation of +1.'),
      ], 2),
    };
  }),
  check: (q) => {
    const [short, w, s1, s2] = percents(q) as [number, number, number, number];
    const r = grab(q, /correlation is (0\.\d)/);
    const m = [[s1 * s1, r * s1 * s2], [r * s1 * s2, s2 * s2]];
    return portfolioRisk([w / 100, -short / 100], m);
  },
});

export const pairTemplates: Template[] = [lowest, sureGain, leastRisk, limit, bestPartner, shortAmount, shortReturn, shortRisk].map((t) => twoMarks(t as Template));
