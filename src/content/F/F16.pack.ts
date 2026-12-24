/**
 * F16 Cost of debt, preference shares, equity and retained earnings: the topic pack. One company raises money from every
 * source, and each cost is worked by the short formula, by yield or by the approach that its facts allow.
 */
import { toDecimals } from '@/engine/math/round';
import { capmCost, growthCost, interestAfterTax, perpetualCost, redeemableCost, retainedCost } from '@/engine/finance/capital';
import { annuityFactor, interpolatedRate, pvFactor } from '@/engine/finance/investment';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';

const T = 'F16';

const concepts: Concept[] = [
  { id: 'c1', title: 'What a cost of capital is', oneLiner: 'The return that those who supply the money require, as the company bears it.', links: ['c2', 'c6', 'c8'] },
  { id: 'c2', title: 'Debt that is never repaid', oneLiner: 'Interest after tax over what the company gets, or over the market price today.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'Debt to be repaid: the short formula', oneLiner: 'Add a yearly share of the gap between redemption value and proceeds, and divide by their average.', links: ['c2', 'c4', 'c5'] },
  { id: 'c4', title: 'Cost by yield', oneLiner: 'The rate at which all the payments are worth just what was received.', links: ['c3'] },
  { id: 'c5', title: 'Preference shares', oneLiner: 'Worked like debt, but a dividend saves no tax.', links: ['c3', 'c6'] },
  { id: 'c6', title: 'Equity by dividends or earnings', oneLiner: 'Dividend over price, with growth if it grows, or earnings over price.', links: ['c1', 'c7', 'c8'] },
  { id: 'c7', title: 'Equity by the asset pricing model', oneLiner: 'Risk-free rate plus beta times the premium that the market gives.', links: ['c6'] },
  { id: 'c8', title: 'Retained earnings', oneLiner: 'Not free: shareholders could have earned the cost of equity elsewhere.', links: ['c1', 'c6'] },
];

// ---------------------------------------------------------------- the worked example

/** Meghna Paper Ltd: debentures, preference shares, equity. Tax 30%. */
export const CASE = { tax: 30, debt: { coupon: 10, net: 94, red: 100, years: 6 }, pref: { rate: 12, net: 98, red: 110, years: 10 }, equity: { next: 12, price: 200, growth: 8, issue: 8 }, capm: { free: 7, beta: 1.2, market: 13 }, holders: { tax: 20, brokerage: 2 } } as const;
const { debt: d, pref: p, equity: e, capm: m, holders: h } = CASE;
const paid = interestAfterTax(d.coupon, CASE.tax);
const valueAt = (rate: number) => paid * annuityFactor(rate, d.years, 3) + d.red * pvFactor(rate, d.years, 3);
export const COSTS = {
  forEver: perpetualCost(paid, d.net),
  debt: redeemableCost(paid, d.red, d.net, d.years),
  at8: valueAt(8),
  at9: valueAt(9),
  yield: interpolatedRate(8, valueAt(8) - d.net, 9, valueAt(9) - d.net),
  pref: redeemableCost(p.rate, p.red, p.net, p.years),
  equity: growthCost(e.next, e.price, e.growth),
  fresh: growthCost(e.next, e.price - e.issue, e.growth),
  capm: capmCost(m.free, m.beta, m.market),
  retained: retainedCost(growthCost(e.next, e.price, e.growth), h.tax, h.brokerage),
} as const;
const f2 = (x: number) => `${toDecimals(x, 2)}%`;

const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'Suppose the debentures of Meghna Paper Ltd were to be repaid at ₹ 106 and not at par. What would they cost after tax by the short formula?',
    conventions: ['Net proceeds ₹ 94, interest ₹ 10 a year, 6 years, tax 30%. Only the interest is allowed for tax.'],
    hints: ['Both the yearly share of the gap and the average change.'],
    working: 'Gap ₹ 106 − ₹ 94 = ₹ 12, or ₹ 2 a year. Yearly cost ₹ 7 + ₹ 2 = ₹ 9. Average (₹ 106 + ₹ 94) ÷ 2 = ₹ 100. Cost ₹ 9 ÷ ₹ 100 = 9%.',
    explanation: 'The larger sum at the end adds ₹ 1 a year to the cost. It goes up to 9.00%.',
    choices: [
      ['8.40%', 'Took tax off the yearly share of the gap as well.', 'Only the interest of ₹ 10 is allowed for tax here.', 'key'],
      '9.00%',
      ['9.28%', 'Left the average at ₹ 97.', 'The average is of the net proceeds and the new redemption value.'],
      ['12.00%', 'Left out the tax saved on interest.', 'The interest of ₹ 10 costs only ₹ 7 after tax.'],
    ],
  },
  {
    conceptId: 'c8',
    difficulty: 'medium',
    text: 'Meghna Paper Ltd has ₹ 40 lakh of kept profit. Which of these uses would leave its shareholders worse off than a dividend? Leave out the taxes and the brokerage of shareholders.',
    conventions: ['The cost of equity is 14%. Each use has the usual risk of the business.'],
    hints: ['What could shareholders earn for themselves?'],
    working: 'Shareholders could earn 14% on other shares of equal risk. Any use that gives less takes something from them.',
    explanation: 'The project at 12% gives less than the 14% that shareholders could get, though it earns a profit.',
    choices: [
      'A project that earns 12% a year',
      ['A project that earns 15% a year', 'Took a small margin for a loss.', 'It earns more than the 14% shareholders could get elsewhere.', 'key'],
      ['A project that earns 14% a year', 'Took an even result for a loss.', 'Shareholders are then as well off either way.'],
      ['A project that earns 20% a year', 'Took a high return for a bad one.', 'At equal risk, more return is better.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Money has a price**',
      'A company uses money that belongs to others. Lenders want interest. Shareholders want dividends and a rising price. The **cost of capital** is the least that the company must earn to keep them all content. It is the rate that you use to discount a project.',
      '',
      'Some words that you will meet:',
      '- **Specific cost:** the cost of one source. The **overall** cost is the average of all of them, and it is the subject of the next topic.',
      '- **Explicit cost:** it comes from payments, such as interest. **Implicit cost:** nobody is paid, but something is given up. Retained earnings have one.',
      '- **Three parts:** a riskless rate, a premium for **business risk** (operating profit may fall short) and a premium for **financial risk** (interest and preference dividends still have to be met).',
      '- **Historical cost:** what old money cost when it was raised. **Future cost:** what new money would cost. Decisions need the second.',
      '',
      'For each source, ask two questions. What does the company **pay** each year, after any tax it saves? And how much money does it **get**?',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: debt, by formula and by yield',
    md: [
      `Meghna Paper Ltd issues 10% debentures of ₹ 100 at ₹ 95. The issue costs ₹ 1 each, so it gets **₹ 94**. It pays tax at 30%, and interest lowers taxable profit. The interest of ₹ 10 therefore costs only ₹ 7.`,
      '',
      `**If never repaid:** ₹ 7 ÷ ₹ 94 = **${f2(COSTS.forEver)}**.`,
      '',
      '**If repaid at ₹ 100 after 6 years,** the company gives back ₹ 6 more than it got. Spread this over the life: ₹ 1 a year. The money in use lies between ₹ 94 and ₹ 100, so take the average.',
      `Cost = (₹ 7 + ₹ 1) ÷ ₹ 97 = **${f2(COSTS.debt)}**. This is the **short formula**.`,
      '',
      '**By yield,** find the rate at which ₹ 7 a year and ₹ 100 at the end are worth ₹ 94 today. The table tries two rates.',
      `Cost = 8% + (95.36 − 94) ÷ (95.36 − 91.00) × 1 = **${f2(COSTS.yield)}**.`,
      'The two answers are close. The short formula leaves out compound interest, so use it only when the question allows.',
    ].join('\n'),
    table: {
      caption: 'What the payments are worth today (₹)',
      head: ['Rate', '₹ 7 a year for 6 years', '₹ 100 in year 6', 'Total'],
      rows: [8, 9].map((x) => [`${x}%`, `7 × ${toDecimals(annuityFactor(x, 6, 3), 3)} = ${toDecimals(7 * annuityFactor(x, 6, 3), 2)}`, `100 × ${toDecimals(pvFactor(x, 6, 3), 3)} = ${toDecimals(100 * pvFactor(x, 6, 3), 2)}`, toDecimals(valueAt(x), 2)]),
    },
  },
  {
    type: 'steps',
    title: 'Points that change the answer for debt',
    steps: [
      { title: 'New debt or old debt?', md: 'For new debt, use the net proceeds: face value, less discount or plus premium, less issue costs. For debt already in the market, use its **market price** today. The old issue price is history.' },
      { title: 'What is allowed for tax?', md: 'Interest always is, if the company has taxable profit. If the question says that the discount, issue costs and premium are allowed too, take the tax off the **whole** yearly charge: (interest + share of the gap) × (1 − tax rate).' },
      { title: 'Before or after tax?', md: 'Leave out the tax saving and you have the cost **before tax**. Interest over face value alone is only the rate printed on the debenture.' },
      { title: 'Can the holder take shares?', md: 'A convertible debenture ends with cash or shares. Holders take what is worth more. Use that value as the redemption value.' },
      { title: 'Is it repaid in parts?', md: 'Then interest falls as the balance falls. Set out the payments year by year and discount them.' },
    ],
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'example',
    title: 'Worked example: preference shares and equity',
    md: [
      `**Preference shares.** Shares of ₹ 100 with a 12% dividend bring in ₹ 98 after costs. They are redeemed at ₹ 110 after 10 years. The gap of ₹ 12 is ₹ 1.20 a year. Cost = ₹ 13.20 ÷ ₹ 104 = **${f2(COSTS.pref)}**. No tax comes off, because a dividend is paid out of profit **after** tax.`,
      '',
      'In India a company may issue only preference shares that can be redeemed, as a rule within 20 years (position in December 2026). In exam sums you may still meet capital that is kept for ever. Its cost is simply dividend ÷ net proceeds.',
      '',
      '**Equity.** No rate is promised, so the cost has to be estimated. The table shows four ways. They rest on different facts, and they seldom agree. State the one you use.',
    ].join('\n'),
    table: {
      caption: 'Meghna Paper Ltd: price ₹ 200, next dividend ₹ 12, earnings ₹ 24 a share',
      head: ['Approach', 'Working', 'Cost', 'It assumes'],
      rows: [
        ['Dividend and price', '₹ 12 ÷ ₹ 200', '6.00%', 'The dividend never changes'],
        ['Dividend and growth, at 8% a year', '₹ 12 ÷ ₹ 200 + 8%', f2(COSTS.equity), 'Steady growth for ever'],
        ['Earnings and price', '₹ 24 ÷ ₹ 200', '12.00%', 'Earnings stay level'],
        ['Asset pricing model, beta 1.2', '7% + 1.2 × (13% − 7%)', f2(COSTS.capm), 'Only market risk counts'],
      ],
    },
  },
  {
    type: 'text',
    md: [
      '**Three points on growth**',
      '- The formula uses the **next** dividend. If you are given the one just paid, raise it by the growth first.',
      '- Growth can come from the past. A dividend that went from ₹ 10 to ₹ 12.60 in 3 years grew at 8% a year, since 10 × 1.08 × 1.08 × 1.08 = 12.60.',
      '- Growth can come from kept profit: share of earnings kept × return on it. Keep 40% and earn 20%, and dividends grow at 8%.',
      '',
      '**New shares** bring in less than their price. If the issue costs ₹ 8 a share, the company gets ₹ 192. The cost is ₹ 12 ÷ ₹ 192 + 8% = ' + `**${f2(COSTS.fresh)}**.`,
      '',
      '**Realised yield** is a fifth approach. It takes the yearly return that shareholders in fact earned in past years, from dividends and the change in price. Say a share was bought at ₹ 100, paid ₹ 6 and was sold a year later at ₹ 108. It gave (6 + 8) ÷ 100 = 14%. Use it only if the risk of the company, and what shareholders ask, have not changed.',
      '',
      '**Retained earnings**',
      'Shareholders could have taken the money and bought other shares like these. So kept profit costs the same as existing equity, 14% here, with no issue costs.',
      `Some questions go further. Of a dividend, a holder would lose income tax at 20%, and 2% brokerage on what is left. The cost is then 14% × 80% × 98% = **${f2(COSTS.retained)}**. Do this only when the question asks for it, as each holder pays a different rate.`,
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'why',
    md: [
      '**Why is debt the cheapest, and equity the dearest?**',
      'Look at who takes the risk. Lenders are paid first, at a fixed rate, and often hold security. Preference shareholders come next. Equity shareholders get what is left, which may be nothing. The later you stand in the queue, the more you ask for.',
      'Tax widens the gap. The government in effect bears a part of the interest, but no part of a dividend. If a company makes losses and pays no tax, that help is gone, and its debt costs the full rate.',
      'Cheap debt has a hidden price, though. The more a company borrows, the riskier its shares become, and the more its shareholders ask. You will study that under capital structure.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);
const cards = [
  card('c1', 'Cost of capital', 'The least return a company must earn on its funds to satisfy those who supply them.', 'If capital costs 12%, a project that earns 11% destroys value.', 'Taking it for the cash paid out in the year.'),
  card('c1', 'Explicit and implicit cost', 'Explicit: from payments to those who supply the funds. Implicit: the return given up when funds are used in one way and not in another.', 'Interest is explicit. The cost of retained earnings is implicit.', 'Saying that a source without payments is free.'),
  card('c1', 'Three parts of the cost of capital', 'Riskless rate + premium for business risk + premium for financial risk.', '7% + 3% + 2% = 12%.', 'Leaving out financial risk when the company has borrowed much.'),
  card('c1', 'Which cost is right for a decision now?', 'The future cost: what new money would cost today.', 'Old debt at 9%, new debt at 12%: use 12%.', 'Using the rate at which old debt was raised.'),
  card('c2', 'After-tax cost of debt that is never repaid', 'Yearly interest × (1 − tax rate) ÷ net proceeds, or ÷ market price for old debt.', '₹ 10 × 70% ÷ ₹ 94 = 7.45%.', 'Dividing by the face value.'),
  card('c2', 'Net proceeds', 'Face value + premium, or − discount, − issue costs.', '₹ 100 − ₹ 5 − ₹ 1 = ₹ 94.', 'Leaving out the issue costs.'),
  card('c2', 'Debt of a company that pays no tax', 'It costs the full rate, as interest saves no tax.', 'A company with lasting losses pays 12% on 12% debt at par.', 'Taking off tax by habit.'),
  card('c3', 'Short formula for debt that is repaid', '(Interest after tax + (redemption value − net proceeds) ÷ years) ÷ average of redemption value and net proceeds.', '(7 + 6 ÷ 6) ÷ 97 = 8.25%.', 'Putting the whole gap into one year.'),
  card('c3', 'If the discount and the premium are allowed for tax', 'Take the tax off the whole yearly charge: (interest + yearly share of the gap) × (1 − tax rate).', '(10 + 1) × 70% ÷ 97 = 7.94%.', 'Doing so when the question allows only the interest.'),
  card('c3', 'Redemption value of a convertible debenture', 'The higher of the cash offered and the expected value of the shares on that date.', '10 shares at ₹ 15 against ₹ 100 in cash: use ₹ 150.', 'Using the share price of today.'),
  card('c4', 'Cost of debt by yield', 'The rate at which the after-tax payments, and the sum repaid, are worth the net proceeds.', '₹ 95.36 at 8% and ₹ 91.00 at 9%; ₹ 94 lies at 8.31%.', 'Discounting the interest before tax.'),
  card('c4', 'Most to pay for a bond', 'The present value of its interest and repayments, at the return the buyer wants.', 'Below face value if the buyer wants more than the bond pays.', 'Leaving out the sum repaid.'),
  card('c5', 'Cost of redeemable preference shares', '(Dividend + yearly share of the gap) ÷ average of redemption value and net proceeds. No tax comes off.', '(12 + 1.20) ÷ 104 = 12.69%.', 'Multiplying the dividend by (1 − tax rate).'),
  card('c6', 'Cost of equity by dividend growth', 'Next dividend ÷ price + growth. For new shares, take the issue costs off the price.', '₹ 12 ÷ ₹ 200 + 8% = 14%.', 'Using the dividend already paid.'),
  card('c6', 'Growth from kept profit', 'Share of earnings kept × return earned on it.', '40% × 20% = 8% a year.', 'Using the share paid out.'),
  card('c6', 'Cost of equity by earnings', 'Earnings per share ÷ market price. Take the preference dividend off first.', '₹ 24 ÷ ₹ 200 = 12%, for a price of 8.33 times earnings.', 'Dividing by the book value of the share.'),
  card('c6', 'Cost of equity by realised yield', 'The yearly return that shareholders in fact earned in the past, from dividends and the change in price.', 'Bought at ₹ 100, dividend ₹ 6, sold after a year at ₹ 108: 14%.', 'Using it when the risk of the company has changed.'),
  card('c7', 'Cost of equity by the asset pricing model', 'Risk-free rate + beta × (market return − risk-free rate).', '7% + 1.2 × 6% = 14.2%.', 'Multiplying the whole market return by beta.'),
  card('c8', 'Cost of retained earnings', 'The cost of existing equity, as shareholders could earn that elsewhere.', 'Equity 14%, so kept profit 14%, and new shares 14.25%.', 'Calling kept profit free.'),
  card('c8', 'Retained earnings, allowing for the holders’ tax and brokerage', 'Cost of equity × (1 − holders’ tax rate) × (1 − brokerage rate).', '14% × 80% × 98% = 10.98%.', 'Using the income tax rate of the company.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c5',
    difficulty: 'easy',
    text: 'A company has 10% debentures and 10% preference shares, both issued at par with no costs and never to be redeemed. It pays tax at 25%. Which costs less, and why?',
    hints: ['Which payment lowers taxable profit?'],
    working: 'Debentures: 10% × 75% = 7.5%. Preference shares: 10%, as a dividend saves no tax.',
    explanation: 'The debentures cost 7.5% and the preference shares 10%. The gap is the tax saved on interest.',
    choices: [
      ['Both cost the same, as both pay 10% on par', 'Left out the tax saving.', 'Interest lowers taxable profit. A dividend does not.', 'key'],
      ['Preference shares, as no dividend is due in a bad year', 'Took a right to wait for a lower cost.', 'The dividend can wait, but holders still expect 10%.'],
      'Debentures, as interest lowers the tax bill',
      ['Preference shares, as a dividend is not an expense', 'Turned the effect of tax round.', 'It is because the dividend is no expense that it saves no tax.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'Debentures of ₹ 100 carry 9% interest and will be repaid at par in 8 years. Lenders now want 11% on such debt. What can be said of their market price?',
    hints: ['Would you pay ₹ 100 for ₹ 9 a year, when ₹ 11 is on offer elsewhere?'],
    working: 'At ₹ 100 a buyer would earn 9%. To earn 11%, the buyer must pay less, and gain the rest when ₹ 100 is repaid.',
    explanation: 'It is below ₹ 100. The buyer makes up the shortfall in interest through the gain on repayment.',
    choices: [
      ['Above ₹ 100, as rates in the market have gone up', 'Moved price and rate the same way.', 'The interest is fixed at ₹ 9, so a higher rate means a lower price.', 'key'],
      ['Exactly ₹ 100, as they will be repaid at par', 'Looked at the last payment only.', 'That payment is 8 years away, and the interest until then is too low.'],
      'Below ₹ 100, as the interest is less than lenders now ask',
      ['It cannot be said until the tax rate is known', 'Brought in the company’s tax.', 'The price depends on what lenders ask, and not on the tax the company saves.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'A company earns ₹ 20 a share, pays out 60% and keeps the rest, on which it earns 15%. This will go on. The market price is ₹ 160, and next year’s earnings will be ₹ 20 a share. What is the cost of equity by the dividend growth approach?',
    hints: ['Growth = share kept × return on it.'],
    working: 'Next dividend: 60% of ₹ 20 = ₹ 12. Growth: 40% × 15% = 6%. Cost: ₹ 12 ÷ ₹ 160 + 6% = 7.5% + 6% = 13.5%.',
    explanation: 'The dividend gives 7.5% and growth 6%, so the cost is 13.5%.',
    choices: [
      ['16.5%, with growth of 60% × 15%', 'Took growth from the part paid out.', 'Only profit that is kept can make later earnings grow.', 'key'],
      ['12.5%, as ₹ 20 ÷ ₹ 160', 'Used the earnings approach.', 'That leaves out what the kept profit adds at 15%.'],
      ['7.5%, as ₹ 12 ÷ ₹ 160', 'Left out the growth.', 'Dividends will rise by 6% a year.'],
      '13.5%, with growth of 40% × 15%',
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: 'The risk-free rate goes up by 1 point. The return expected from the market goes up by 1 point too. What happens to the cost of equity of a company with a beta of 1.4, by the asset pricing model?',
    hints: ['What happens to the market premium?'],
    working: 'The premium, market less risk-free, is the same as before. So beta × premium is the same, and only the first term rises, by 1 point.',
    explanation: 'It goes up by 1 point. The reward for risk has not changed.',
    choices: [
      ['It goes up by 1.4 points', 'Applied beta to the rise in the market return.', 'The premium has not changed, as both rates went up together.', 'key'],
      'It goes up by 1 point',
      ['It goes up by 2.4 points', 'Counted both changes in full.', 'The rise in the risk-free rate comes off again inside the premium.'],
      ['It stays the same', 'Looked only at the premium.', 'The model starts from the risk-free rate, and that is higher.'],
    ],
  },
  {
    conceptId: 'c1',
    difficulty: 'complex',
    text: 'A company raises ₹ 1 crore by debentures at par and spends ₹ 2 lakh on the issue. Its analyst charges the ₹ 2 lakh to the first project that uses the money, and discounts at the cost of debt worked on ₹ 98 lakh. What is wrong?',
    hints: ['Where does the ₹ 2 lakh appear?'],
    working: 'Working the cost on ₹ 98 lakh already raises the rate for the issue costs. Taking ₹ 2 lakh off the project as well charges it again.',
    explanation: 'The issue costs are counted twice: once in the higher rate and once as an outlay.',
    choices: [
      'The issue costs are counted twice',
      ['The issue costs are left out altogether', 'Missed where they were charged.', 'They are in the rate, and in the outlay as well.', 'key'],
      ['The issue costs should be worked on face value', 'Changed the base.', 'The base for the rate is the net sum received, and that was right.'],
      ['The issue costs belong to the last project', 'Moved the charge to another project.', 'The fault is that one cost is charged in two ways.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: what does each rupee cost?'),
  cardsLevel(T, 2, 'Cards: debt, preference shares and equity'),
  questionLevel(T, 3, 'recognition', 'What moves a cost?', 10, 0.8, {
    templateIds: ['F16.true-statements-on-the-cost-of-capital', 'F16.what-moves-the-cost-of-new-debt', 'F16.approach-that-fits-the-facts', 'F16.tf-cost-of-capital'],
    handwrittenIds: hwIds(T, 1),
  }),
  questionLevel(T, 4, 'practice', 'First figures', 10, 0.7, {
    templateIds: ['F16.debt-with-no-repayment-date', 'F16.preference-capital-kept-up-for-ever', 'F16.equity-by-dividend-and-growth', 'F16.equity-by-capm'],
  }),
  questionLevel(T, 5, 'guided', 'Old debt, and money to be repaid', 8, 0.7, {
    templateIds: ['F16.old-debentures-at-todays-price', 'F16.redeemable-debt-by-the-short-formula', 'F16.redeemable-preference-shares'],
    handwrittenIds: hwIds(T, 2),
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Equity and retained earnings', 10, 0.7, {
    templateIds: ['F16.equity-by-earnings', 'F16.capm-with-the-market-return-to-find', 'F16.retained-earnings-after-tax-and-brokerage', 'F16.three-statements-on-the-sources'],
    handwrittenIds: hwIds(T, 4),
  }),
  questionLevel(T, 7, 'medium', 'By yield, and with tax on the gap', 8, 0.7, {
    templateIds: ['F16.cost-of-debt-by-yield', 'F16.redeemable-debt-with-the-gap-allowed-for-tax', 'F16.price-of-a-bond-repaid-in-parts'],
  }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 3, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 210 }),
];

const glossary = [
  { term: 'Cost of capital', definition: 'The least return a company must earn on its funds to satisfy those who supply them; also called the hurdle or cut-off rate.' },
  { term: 'Specific cost', definition: 'The cost of one source of funds taken alone; also called the component cost.' },
  { term: 'Implicit cost', definition: 'The return given up when funds are used in one way and not in the next best way; also called the opportunity cost.' },
  { term: 'Flotation cost', definition: 'What a company spends to issue shares or debentures, such as fees, brokerage and underwriting commission.' },
  { term: 'Net proceeds', definition: 'What the company gets from an issue after any discount and the issue costs.' },
  { term: 'Redemption value', definition: 'The sum paid to holders when debentures or preference shares are repaid.' },
  { term: 'Cost by yield', definition: 'The discount rate at which all payments to the holder are worth the net proceeds; also called the yield to maturity.' },
  { term: 'Convertible debenture', definition: 'A debenture that its holder may exchange for shares on stated terms.' },
  { term: 'Dividend growth approach', definition: 'Cost of equity as the next dividend over the price, plus a steady rate of growth.' },
  { term: 'Earnings yield', definition: 'Earnings per share over market price; the price-earnings ratio turned round.' },
  { term: 'Beta', definition: 'How much a share tends to move when the market moves by 1.' },
  { term: 'Market premium', definition: 'What the market is expected to give above the risk-free rate.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P11',
    unitId: 'P11-M4',
    unitTitle: 'Sources of finance and cost of capital',
    title: 'Cost of debt, preference shares, equity and retained earnings',
    summary:
      'What each source of funds costs a company: debentures kept for ever and debentures repaid, by the short formula and by yield, before and after tax; preference shares; equity by dividends, growth, earnings and the asset pricing model; and retained earnings, with or without the taxes and brokerage of shareholders.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
