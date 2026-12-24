/** F05 templates with figures: a manager's own stake, a limit for one company, carry, a multiple, a short sale, a fund with debt, and fees. */
import { toDecimals } from '@/engine/math/round';
import type { Template } from '../api';
import { PERCENT, RUPEES, amounts, count, err, figureTemplate, grab, percents, pickCompany, rupees, twoMarks } from './F03.shared';

const CRORE = 10_000_000;
const DATE = 'Rules in force in December 2026.';

const ownStake = figureTemplate({
  id: 'F05.own-stake-of-the-manager',
  conceptId: 'c3',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const third = rng.pick([true, false]);
    const corpus = rng.int(3, 80) * 10;
    const [rate, cap] = third ? [5, 10] : [2.5, 5];
    const [otherRate, otherCap] = third ? [2.5, 5] : [5, 10];
    const share = (corpus * rate) / 100;
    if (share === cap) return null;
    const low = Math.min(share, cap) * CRORE;
    const capped = share > cap;
    return {
      text: `An alternative investment fund of Category ${third ? 'III' : 'II'} has a corpus of ₹ ${corpus} crore. How much must its manager or sponsor at least keep invested in the fund as a continuing interest?`,
      conventions: [`${DATE} Category I and II: 2.5% of the corpus or ₹ 5 crore, whichever is lower. Category III: 5% of the corpus or ₹ 10 crore, whichever is lower.`],
      hints: ['Work out the percentage first, and then set it against the fixed sum of the same category.'],
      working: [
        { title: 'Share of the corpus', text: `₹ ${corpus} crore × ${rate}% = ${rupees(share * CRORE)}` },
        { title: 'Lower of the two', text: `${rupees(share * CRORE)} or ${rupees(cap * CRORE)}: ${rupees(low)}` },
      ],
      explanation: `The lower figure counts: ${rupees(low)}. A manager with own money in the fund has more reason to take care.`,
      answer: low,
      errors: [
        err(Math.max(share, cap) * CRORE, 'Took the higher of the two.', 'The rule asks for the lower one.', true),
        err(Math.min((corpus * otherRate) / 100, otherCap) * CRORE, 'Used the rule for the other category.', `This fund is in Category ${third ? 'III' : 'II'}.`),
        err((capped ? (corpus * otherRate) / 100 : otherCap) * CRORE, 'Mixed the rules of two categories.', 'Rate and fixed sum must come from the same line.'),
        err((share + cap) * CRORE, 'Added the two figures.', 'Only one of them counts, the lower one.'),
      ],
    };
  },
  check: (q) => {
    const corpus = grab(q, /corpus of ₹ (\d+) crore/);
    const third = q.prompt.text.includes('Category III');
    return Math.min((corpus * (third ? 5 : 2.5)) / 100, third ? 10 : 5) * CRORE;
  },
});

const oneCompany = figureTemplate({
  id: 'F05.most-for-one-company',
  conceptId: 'c3',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const third = rng.pick([true, false]);
    const investable = rng.int(5, 70) * 8;
    const spent = rng.int(1, 6) * 4;
    const corpus = investable + spent;
    const rate = third ? 10 : 25;
    const answer = (investable * rate * CRORE) / 100;
    const wrong = (base: number, r: number) => Math.round((base * r * CRORE) / 100);
    return {
      text: `A Category ${third ? 'III' : 'I'} fund has a corpus of ₹ ${corpus} crore. ₹ ${spent} crore of it is set aside for the expenses of the fund, and the rest is investable. What is the most that it may invest in one company?`,
      conventions: [`${DATE} Category I and II: not more than 25% of the investable funds in one company. Category III: not more than 10%. The fund is not one of the special funds for accredited investors.`],
      hints: ['Of which sum is the percentage taken?'],
      working: [
        { title: 'Investable funds', text: `₹ ${corpus} crore − ₹ ${spent} crore = ₹ ${investable} crore` },
        { title: 'Limit', text: `${rate}% of ₹ ${investable} crore = ${rupees(answer)}` },
      ],
      explanation: `The limit makes the fund spread its money. Here one company may get at most ${rupees(answer)}.`,
      answer,
      errors: [
        err(wrong(corpus, rate), 'Took the percentage of the whole corpus.', 'Money set aside for expenses is not investable.', true),
        err(wrong(investable, third ? 25 : 10), 'Used the limit of another category.', `The limit for this category is ${rate}%.`),
        err(wrong(investable - spent, rate), 'Took the expenses off twice.', 'They come off the corpus once.'),
        err(wrong(investable, third ? 20 : 50), 'Used the wider limit of large funds for accredited investors.', 'This fund is not one of them.'),
      ],
    };
  },
  check: (q) => ((grab(q, /corpus of ₹ (\d+) crore/) - grab(q, /₹ (\d+) crore of it/)) * (q.prompt.text.includes('Category III') ? 10 : 25) * CRORE) / 100,
});

const carry = figureTemplate({
  id: 'F05.managers-share-of-the-gain',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const paid = rng.int(4, 40) * 5;
    const years = rng.int(3, 6);
    const hurdle = rng.pick([8, 9, 10]);
    const cut = rng.pick([10, 15, 20]);
    const back = Math.round(paid * rng.pick([1.7, 1.8, 2, 2.2, 2.5, 3]));
    const need = (paid * hurdle * years) / 100;
    const above = back - paid - need;
    if (above <= 0.1 * paid) return null;
    const rs = (x: number) => Math.round(x * CRORE);
    const answer = rs((above * cut) / 100);
    return {
      text: `Investors paid ₹ ${paid} crore into a fund. After ${years} years the fund is wound up with ₹ ${back} crore. Investors first get their money back with a hurdle return of ${hurdle}% a year. Of what then remains, the manager receives ${cut}% as carried interest. How much is this?`,
      conventions: ['The hurdle return is simple interest on the money paid in. The manager does not catch up on the hurdle part. Ignore fees and tax.'],
      hints: ['What has to go to the investors before the manager gets a share?'],
      working: [
        { title: 'Money paid in and hurdle', text: `${rupees(rs(paid))} + ${rupees(rs(paid))} × ${hurdle}% × ${years} = ${rupees(rs(paid + need))}` },
        { title: 'Above the hurdle', text: `${rupees(rs(back))} − ${rupees(rs(paid + need))} = ${rupees(rs(above))}` },
        { title: 'Carried interest', text: `${cut}% × ${rupees(rs(above))} = ${rupees(answer)}` },
      ],
      explanation: `The manager shares only in the gain above the hurdle and gets ${rupees(answer)}.`,
      answer,
      errors: [
        err(rs(((back - paid) * cut) / 100), 'Took the share of the whole gain.', `Investors keep the first ${hurdle}% a year for themselves.`, true),
        err(rs((back * cut) / 100), 'Took the share of all the money.', 'The money that investors paid in is no gain.'),
        err(rs(((back - paid - need / years) * cut) / 100), 'Took the hurdle for one year.', `The money was in the fund for ${years} years.`),
        err(rs((Math.max(0, back - paid * (1 + hurdle / 100) ** years) * cut) / 100), 'Let the hurdle return grow with compound interest.', 'It is simple interest here.'),
        err(rs((Math.max(0, back - paid - (back * hurdle * years) / 100) * cut) / 100), 'Worked out the hurdle on the money at the end.', 'It is a return on the money paid in.'),
      ],
    };
  },
  check: (q) => {
    const [h, c] = percents(q) as [number, number];
    const [paid, back, years] = [grab(q, /paid ₹ (\d+) crore/), grab(q, /with ₹ (\d+) crore/), grab(q, /After (\d+) years/)];
    return Math.round(((back - paid * (1 + (h * years) / 100)) * c * CRORE) / 100);
  },
});

const YIELDS = [[2, 1.2], [2, 1.3], [2, 1.4], [2, 1.5], [2, 1.6], [3, 1.2], [3, 1.1], [3, 1.3], [3, 1.4], [3, 1.5], [4, 1.2], [4, 1.1], [4, 1.5], [2, 1.25], [2, 1.35]] as const;
const multiple = figureTemplate({
  id: 'F05.yearly-return-from-a-multiple',
  conceptId: 'c6',
  difficulty: 'medium',
  format: PERCENT,
  build(rng) {
    const [n, g] = rng.pick(YIELDS);
    const paid = rng.int(1, 9) * 100 * 100_000;
    const back = Math.round(paid * g ** n);
    const times = back / paid;
    const gain = (times - 1) * 100;
    return {
      text: `A venture capital fund put ${rupees(paid)} into ${pickCompany(rng)} and sold its stake for ${rupees(back)} exactly ${n} years later. Nothing was received in between. What was the return a year, compounded yearly?`,
      hints: [`Which growth factor, multiplied by itself ${n} times, gives the multiple?`],
      working: [
        { title: 'Multiple', text: `${rupees(back)} ÷ ${rupees(paid)} = ${Number(toDecimals(times, 4))}` },
        { title: 'Growth a year', text: `${Number(toDecimals(times, 4))} ^ (1/${n}) = ${g}` },
        { title: 'Return', text: `${g} − 1 = ${toDecimals((g - 1) * 100, 2)}%` },
      ],
      explanation: `The stake grew by ${toDecimals((g - 1) * 100, 0)}% a year. A multiple alone tells nothing about time.`,
      answer: (g - 1) * 100,
      errors: [
        err(gain / n, 'Shared the whole gain evenly over the years.', 'This leaves out growth on earlier growth.', true),
        err(gain, 'Gave the gain of the whole time.', `The gain was made over ${n} years.`),
        err((times ** (1 / (n + 1)) - 1) * 100, 'Counted a year too many.', `The stake was held for ${n} years.`),
        err((gain / 100 / (times * n)) * 100, 'Measured the gain against the final value.', 'A return is measured against the money put in.'),
      ],
    };
  },
  check: (q) => {
    const [paid, back] = amounts(q) as [number, number];
    return ((back / paid) ** (1 / grab(q, /exactly (\d+) years/)) - 1) * 100;
  },
});

const short = figureTemplate({
  id: 'F05.gain-from-selling-short',
  conceptId: 'c5',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const n = rng.int(2, 40) * 500;
    const sold = rng.int(20, 90) * 10;
    const bought = sold - rng.int(3, 15) * 5;
    const fee = rng.int(1, 4);
    const dividend = rng.int(1, 6);
    const each = sold - bought - fee - dividend;
    if (each < 4 || bought < 60) return null;
    const answer = n * each;
    return {
      text: `A hedge fund borrows ${count(n)} shares and sells them at ₹ ${sold} each. Later it buys the same number at ₹ ${bought} and gives them back. The lender gets a fee of ₹ ${fee} a share, and also the dividend of ₹ ${dividend} a share that was paid in the meantime. What does the fund gain?`,
      conventions: ['Ignore brokerage, tax and interest.'],
      hints: ['The fund sells first and buys later. What does it owe the lender besides the shares?'],
      working: [
        { title: 'For one share', text: `₹ ${sold} − ₹ ${bought} − ₹ ${fee} − ₹ ${dividend} = ₹ ${each}` },
        { title: 'In all', text: `${count(n)} × ₹ ${each} = ${rupees(answer)}` },
      ],
      explanation: `The price fell after the sale, so buying back cost less. After fee and dividend, ${rupees(answer)} is left. A rise in price would have meant a loss without a fixed limit.`,
      answer,
      errors: [
        err(n * (sold - bought), 'Left out fee and dividend.', 'The lender must be put in the same place as an owner, and gets a fee as well.', true),
        err(n * (sold - bought - fee), 'Left out the dividend.', 'The borrower of the shares has to make good the dividend.'),
        err(n * (sold - bought - fee + dividend), 'Added the dividend as income.', 'The fund had sold the shares. It pays the dividend and does not receive it.'),
        err(n * Math.max(1, each - dividend), 'Took the dividend off twice.', 'It is paid to the lender once.'),
        err(n * Math.max(1, each - fee), 'Took the fee off twice.', 'It is paid once.'),
      ],
    };
  },
  check: (q) => {
    const [sold, bought, fee, dividend] = amounts(q) as [number, number, number, number];
    return grab(q, /borrows ([\d,]+) shares/) * (sold - bought - fee - dividend);
  },
});

const geared = figureTemplate({
  id: 'F05.return-of-a-fund-with-borrowing',
  conceptId: 'c5',
  difficulty: 'complex',
  format: PERCENT,
  build(rng) {
    const own = rng.int(4, 30) * 10;
    const ratio = rng.pick([0.5, 1, 1.5, 2]);
    const debt = own * ratio;
    const [earns, costs] = [rng.int(-6, 22), rng.int(8, 12)];
    const answer = earns + ratio * (earns - costs);
    if (earns === 0 || answer < 2 || answer === earns || earns === costs) return null;
    return {
      text: `A Category III fund has ₹ ${own} crore from its investors and borrows ₹ ${debt} crore at ${costs}% a year. It invests both sums and earns ${earns}% on them in the year. What return do the investors get on their own money?`,
      conventions: ['Ignore fees and tax.'],
      hints: ['Earn on all the money, pay for the borrowed part, and share the rest among the investors.'],
      working: [
        { title: 'Earned', text: `${earns}% of ₹ ${own + debt} crore = ₹ ${Number(toDecimals((earns * (own + debt)) / 100, 2))} crore` },
        { title: 'Interest', text: `${costs}% of ₹ ${debt} crore = ₹ ${Number(toDecimals((costs * debt) / 100, 2))} crore` },
        { title: 'Return on own money', text: `₹ ${Number(toDecimals((answer * own) / 100, 2))} crore ÷ ₹ ${own} crore = ${toDecimals(answer, 2)}%` },
      ],
      explanation: earns > costs ? `The borrowed money earned more than it cost, which lifts the return from ${earns}% to ${toDecimals(answer, 2)}%. In a bad year borrowing deepens the loss in the same way.` : `The borrowed money earned less than it cost, which pulls the return from ${earns}% down to ${toDecimals(answer, 2)}%.`,
      answer,
      errors: [
        err(earns, 'Left the borrowing out.', 'The borrowed money earns something and costs something.', true),
        err(earns * (1 + ratio), 'Left out the interest.', `The loan costs ${costs}% a year.`),
        err(Math.abs(earns - costs), 'Took only the difference of the two rates.', 'The own money earns the full rate.'),
        err((earns + ratio * (earns - costs)) / (1 + ratio), 'Shared the result over all the money.', 'The question asks for the return on the investors’ money.'),
        err(earns + (earns - costs), 'Took the loan to be as large as the own money.', 'Weigh the gain on the loan by its size.'),
        err(earns - ratio * (earns - costs), 'Counted the effect of the loan with the wrong sign.', earns > costs ? 'The loan earns more than it costs, so it adds to the return.' : 'The loan costs more than it earns, so it lowers the return.'),
      ],
    };
  },
  check: (q) => {
    const [costs, earns] = percents(q) as [number, number];
    const [own, debt] = [grab(q, /has ₹ (\d+) crore/), grab(q, /borrows ₹ (\d+) crore/)];
    return ((own + debt) * earns - debt * costs) / own;
  },
});

const fees = figureTemplate({
  id: 'F05.what-is-left-to-invest-after-fees',
  conceptId: 'c6',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const promised = rng.int(3, 60) * 10 * 1_000_000;
    const rate = rng.pick([1, 1.5, 2, 2.5]);
    const years = rng.int(4, 8);
    const setUp = rng.int(2, 20) * 100_000;
    const yearly = (promised * rate) / 100;
    const answer = promised - yearly * years - setUp;
    return {
      text: `Investors promise a fund ${rupees(promised)} and pay it in over its life of ${years} years. The manager charges ${rate}% of the promised sum as a fee each year. Setting up the fund costs ${rupees(setUp)} once. How much is left to invest?`,
      conventions: ['Fees and costs are paid out of the promised money. Ignore GST and any income.'],
      hints: ['How often is the fee charged?'],
      working: [
        { title: 'Fees', text: `${rupees(promised)} × ${rate}% × ${years} = ${rupees(yearly * years)}` },
        { title: 'Left', text: `${rupees(promised)} − ${rupees(yearly * years)} − ${rupees(setUp)} = ${rupees(answer)}` },
      ],
      explanation: `A small yearly rate adds up: ${Number(toDecimals(rate * years, 1))}% of the promised money goes in fees. ${rupees(answer)} can be invested.`,
      answer,
      errors: [
        err(promised - yearly - setUp, 'Charged the fee for one year only.', `The fee is due in each of the ${years} years.`, true),
        err(promised - yearly * years, 'Left out the cost of setting up.', 'This is paid from the promised money too.'),
        err(promised - (yearly + setUp) * years, 'Charged the cost of setting up every year.', 'It arises once.'),
        err(promised - yearly * (years + 1) - setUp, 'Counted a year too many.', `The fund lives for ${years} years.`),
        err(promised - yearly * (years - 1) - setUp, 'Counted a year too few.', `The fund lives for ${years} years.`),
      ],
    };
  },
  check: (q) => {
    const [promised, setUp] = amounts(q) as [number, number];
    return promised * (1 - ((percents(q)[0] as number) * grab(q, /life of (\d+) years/)) / 100) - setUp;
  },
});

export const figureTemplates: Template[] = [oneCompany, short, fees, ownStake, multiple, carry, geared].map((t) => twoMarks(t as Template));
