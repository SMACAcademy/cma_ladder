/** F15 figure templates: long-term funds to raise, cash from a factor, the cost of commercial paper, and stakes in a start-up. */
import { toDecimals } from '@/engine/math/round';
import type { Rng } from '../rng';
import type { Template } from '../api';
import { RUPEES, TWO_PLACES, err, figureTemplate, grab, pct, percents, pickCompany, rupees, twoMarks, type OptionFormat } from './F16.shared';

const PERCENT_2: OptionFormat = { dp: 2, text: (n) => `${toDecimals(n, 2)}%`, roundingNote: 'Percentages in the options are rounded to two decimal places.' };
const L = 100_000;
const lakhs = (rng: Rng, lo: number, hi: number, by: number) => rng.step(lo, hi, by) * L;

const longTermNeed = figureTemplate({
  id: 'F15.long-term-funds-to-raise',
  conceptId: 'c1',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [fixed, low, extra] = [lakhs(rng, 40, 200, 5), lakhs(rng, 10, 60, 2), lakhs(rng, 6, 50, 2)];
    const peak = low + extra;
    const answer = fixed + low;
    return {
      text: `${pickCompany(rng)} plans fixed assets of ${rupees(fixed)}. Its working capital will never fall below ${rupees(low)}, but it rises to ${rupees(peak)} in the festival months. The company matches the life of its funds with the life of its assets. How much should it raise from long-term sources?`,
      hints: ['Which part of the working capital is needed all the year round?'],
      working: [
        { title: 'Permanent working capital', text: rupees(low) },
        { title: 'Long-term funds', text: `${rupees(fixed)} + ${rupees(low)} = ${rupees(answer)}` },
        { title: 'From short-term sources', text: `${rupees(peak)} − ${rupees(low)} = ${rupees(extra)}, in the busy months only` },
      ],
      explanation: `The need is ${rupees(answer)}. Working capital that is always there is as permanent as a machine. Only the extra ${rupees(extra)} of the busy months is met by short-term money.`,
      answer,
      errors: [
        err(fixed, 'Paid for the fixed assets only.', 'The lowest level of working capital is needed for good, so it calls for long-term funds too.', true),
        err(fixed + peak, 'Raised long-term funds for the busy months as well.', 'In the quiet months this money would lie idle, but it would still cost interest.'),
        err(fixed + (low + peak) / 2, 'Took the average working capital.', 'The matching rule goes by the level that is always needed.'),
        err(fixed + extra, 'Took the seasonal part in place of the permanent part.', 'The seasonal part comes and goes, and suits short-term money.'),
        err(fixed - low, 'Took the working capital off.', 'It is a further need for funds.'),
      ],
    };
  },
  check: (q) => grab(q, /assets of ₹ ([\d,]+)/) + grab(q, /below ₹ ([\d,]+)/),
});

const factorCash = figureTemplate({
  id: 'F15.cash-from-a-factor',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [sales, adv, fee] = [lakhs(rng, 10, 90, 2), rng.pick([70, 75, 80, 85]), rng.pick([1, 1.5, 2, 2.5, 3])];
    const [advance, charge] = [(sales * adv) / 100, (sales * fee) / 100];
    const answer = advance - charge;
    return {
      text: `${pickCompany(rng)} hands over invoices of ${rupees(sales)} to a factor. The factor pays ${adv}% of the invoices at once and keeps back the rest until the customers pay. From this first payment it takes off a commission of ${fee}% of the invoices. How much cash does the company get at once?`,
      conventions: ['Interest is charged later, and is left out here.'],
      hints: ['Both percentages are taken of the same amount.'],
      working: [
        { title: 'Advance', text: `${adv}% of ${rupees(sales)} = ${rupees(advance)}` },
        { title: 'Commission', text: `${fee}% of ${rupees(sales)} = ${rupees(charge)}` },
        { title: 'Cash at once', text: `${rupees(advance)} − ${rupees(charge)} = ${rupees(answer)}` },
      ],
      explanation: `The company gets ${rupees(answer)} at once. The part kept back, ${rupees(sales - advance)}, follows when the customers have paid.`,
      answer,
      errors: [
        err(advance, 'Forgot the commission.', 'The factor takes its commission off the first payment.', true),
        err(advance - (advance * fee) / 100, 'Took the commission on the advance.', 'It is worked out on the invoices, because the factor looks after all of them.'),
        err(sales - charge, 'Took the whole of the invoices as paid at once.', 'A part is kept back until the customers pay.'),
        err(sales - advance - charge, 'Gave what is kept back, less the commission.', 'The first payment is the larger part.'),
        err(advance - 2 * charge, 'Took the commission off twice.', 'It is charged once.'),
      ],
    };
  },
  check: (q) => {
    const [a, f] = percents(q) as [number, number];
    return (grab(q, /invoices of ₹ ([\d,]+)/) * (a - f)) / 100;
  },
});

const paperCost = figureTemplate({
  id: 'F15.cost-of-commercial-paper',
  conceptId: 'c4',
  difficulty: 'complex',
  format: PERCENT_2,
  build(rng) {
    const face = rng.step(2, 20, 1) * 50 * L;
    const days = rng.pick([73, 90, 120, 146, 180, 182]);
    const gap = Math.round((face * rng.int(12, 40)) / 1000);
    const costs = Math.round((face * rng.pick([2, 3, 4, 5])) / 1000);
    const net = face - gap - costs;
    const answer = ((face - net) / net) * (365 / days) * 100;
    if (answer < 6 || answer > 16 || Math.abs(((answer * 100) % 1) - 0.5) < 1e-3) return null;
    return {
      text: `${pickCompany(rng)} issues commercial paper with a face value of ${rupees(face)} for ${days} days. Investors pay ${rupees(face - gap)} for it, and the costs of the issue are ${rupees(costs)}. What does this money cost the company, as a simple rate per year?`,
      conventions: ['Count 365 days in a year.', TWO_PLACES],
      hints: ['How much can the company really use, and how much more must it pay back?'],
      working: [
        { title: 'Money that can be used', text: `${rupees(face - gap)} − ${rupees(costs)} = ${rupees(net)}` },
        { title: 'Cost for the period', text: `${rupees(face)} − ${rupees(net)} = ${rupees(face - net)}` },
        { title: 'Rate per year', text: `${rupees(face - net)} ÷ ${rupees(net)} × 365 ÷ ${days} = ${pct(answer)}` },
      ],
      explanation: `The cost is ${pct(answer)} a year. The company gets ${rupees(net)} and pays back ${rupees(face)} after ${days} days, so the gap is the price of the money.`,
      answer,
      errors: [
        err((gap / (face - gap)) * (365 / days) * 100, 'Left out the costs of the issue.', 'They reduce the money that the company can use, and add to its cost.', true),
        err(((face - net) / face) * (365 / days) * 100, 'Set the cost against the face value.', 'The company never had the use of the face value.'),
        err(((gap + 2 * costs) / (net - costs)) * (365 / days) * 100, 'Counted the costs of the issue twice.', 'They are paid once.'),
        err(((face / net) ** (365 / days) - 1) * 100, 'Compounded the cost.', 'A simple rate per year is asked for.'),
      ],
    };
  },
  check: (q) => {
    const net = grab(q, /pay ₹ ([\d,]+) for/) - grab(q, /issue are ₹ ([\d,]+)/);
    return (100 * 365 * (grab(q, /face value of ₹ ([\d,]+)/) / net - 1)) / grab(q, /for (\d+) days/);
  },
});

const investorShare = figureTemplate({
  id: 'F15.share-of-an-angel-investor',
  conceptId: 'c7',
  difficulty: 'easy',
  format: PERCENT_2,
  build(rng) {
    const [before, money] = [lakhs(rng, 100, 900, 50), lakhs(rng, 20, 300, 10)];
    const share = (100 * money) / (before + money);
    if (share < 8 || share > 35) return null;
    return {
      text: `The founders of ${pickCompany(rng)} and an angel investor agree that the company is worth ${rupees(before)} before the new money comes in. The investor pays in ${rupees(money)} for new shares. What part of the company does the investor own then?`,
      conventions: [TWO_PLACES],
      hints: ['What is the company worth once the money is in its bank account?'],
      working: [
        { title: 'Worth with the new money', text: `${rupees(before)} + ${rupees(money)} = ${rupees(before + money)}` },
        { title: 'Share of the investor', text: `${rupees(money)} ÷ ${rupees(before + money)} = ${pct(share)}` },
      ],
      explanation: `The investor owns ${pct(share)}, and the founders ${pct(100 - share)}. The new money belongs to the company, so it adds to its worth.`,
      answer: share,
      errors: [
        err((100 * money) / before, 'Set the money against the worth before it came in.', 'The investor holds a part of the company as it is after the payment.', true),
        err(100 - share, 'Gave the share of the founders.', 'The question asks for the investor.'),
        err((100 * money) / (before + 2 * money), 'Counted the new money twice.', 'It is added to the worth once.'),
        err((100 * money) / (before + money) / 2, 'Split the new shares between the investor and the founders.', 'All the new shares go to the investor, who pays for them.'),
      ],
    };
  },
  check: (q) => {
    const [v, m] = [grab(q, /worth ₹ ([\d,]+)/), grab(q, /pays in ₹ ([\d,]+)/)];
    return 100 - (100 * v) / (v + m);
  },
});

const founderStake = figureTemplate({
  id: 'F15.founder-after-two-rounds',
  conceptId: 'c7',
  difficulty: 'complex',
  format: PERCENT_2,
  build(rng) {
    const [own, a, b] = [rng.pick([60, 70, 75, 80, 90, 100]), rng.pick([10, 12, 15, 20, 25]), rng.pick([15, 20, 25, 30, 35])];
    if (a === b) return null;
    const mid = (own * (100 - a)) / 100;
    const answer = (mid * (100 - b)) / 100;
    return {
      text: `One founder holds ${own}% of the shares of ${pickCompany(rng)}. First an angel investor gets new shares that make up ${a}% of the enlarged company. Later a venture capital fund gets new shares that make up ${b}% of the company as it is then. What does the founder hold in the end?`,
      conventions: [TWO_PLACES, 'The founder neither buys nor sells any shares.'],
      hints: ['Each round shrinks every older holding in the same proportion.'],
      working: [
        { title: 'After the angel investor', text: `${own}% × ${100 - a}% = ${pct(mid)}` },
        { title: 'After the fund', text: `${pct(mid)} × ${100 - b}% = ${pct(answer)}` },
      ],
      explanation: `The founder holds ${pct(answer)}. The number of shares held is the same as before, but there are more shares in all. This shrinking is called dilution.`,
      answer,
      errors: [
        err(own - a - b, 'Took both percentages off the holding.', 'The second round shrinks what is left after the first, and other holders share in the shrinking.', true),
        err(mid, 'Stopped after the first round.', 'The fund’s new shares shrink the holding once more.'),
        err((own * (100 - b)) / 100, 'Left out the first round.', 'The angel investor also got new shares.'),
        err((own * (100 - a - b)) / 100, 'Added the two rounds together.', 'The second percentage is taken of the company after the first round.'),
        err((own * (100 - b)) / (100 + a), 'Read the first round as an addition to 100%.', 'The angel’s shares make up a part of the enlarged company.'),
      ],
    };
  },
  check: (q) => {
    const [own, a, b] = percents(q) as [number, number, number];
    return (own * (100 - a) * (100 - b)) / 10_000;
  },
});

export const figureTemplates: Template[] = [investorShare, longTermNeed, factorCash, paperCost, founderStake].map((t) => twoMarks(t));
