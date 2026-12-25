/**
 * F21 Choosing projects: the topic pack. Two rival chillers show how NPV and IRR come to disagree. Then follow short
 * budgets, unequal lives, a rate for each risk, and the value of financing.
 */
import { toDecimals } from '@/engine/math/round';
import { annuityFactor, equivalentAnnual, internalRate, netPresentValue, pvFactor } from '@/engine/finance/investment';
import { formatRupees as r } from '@/engine/math/money';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';

const T = 'F21';

const concepts: Concept[] = [
  { id: 'c1', title: 'Why NPV and IRR can disagree', oneLiner: 'Rivals that differ in size, timing or life may be ranked in two ways.', links: ['c2'] },
  { id: 'c2', title: 'Choosing between rivals', oneLiner: 'Take the higher NPV: the extra outlay must earn more than it costs.', links: ['c1', 'c5'] },
  { id: 'c3', title: 'Short budget, divisible projects', oneLiner: 'Rank by profitability index, and take a part of the last project.', links: ['c4'] },
  { id: 'c4', title: 'Short budget, whole projects', oneLiner: 'Compare the total NPV of every set that fits the budget.', links: ['c3'] },
  { id: 'c5', title: 'Unequal lives: equivalent annual value', oneLiner: 'Spread each NPV or cost over the life of its own machine.', links: ['c6'] },
  { id: 'c6', title: 'Unequal lives: common life', oneLiner: 'Repeat each machine until both cover the same number of years.', links: ['c5'] },
  { id: 'c7', title: 'Hurdle rates for different risks', oneLiner: 'Each division is tested at a rate that fits its own risk.', links: ['c2', 'c8'] },
  { id: 'c8', title: 'Adjusted present value', oneLiner: 'Value the project without debt, then add the effects of financing.', links: ['c7'] },
];

// ---------------------------------------------------------------- two chillers, a short budget and two lives

export const CHILLERS = { rate: 10, years: 4, small: { cost: 100_000, cash: 40_000 }, large: { cost: 300_000, cash: 105_000 } } as const;
const { small, large } = CHILLERS;
const level = (x: number) => Array.from({ length: CHILLERS.years }, () => x);
const npvAt = (p: { cost: number; cash: number }, k: number) => Math.round(netPresentValue(k, p.cost, level(p.cash)));
const PROFILE_RATES = [5, 10, 15, 20] as const;
const a4 = annuityFactor(CHILLERS.rate, CHILLERS.years, 3);
const [a3, a6, f3] = [annuityFactor(10, 3, 3), annuityFactor(10, 6, 3), pvFactor(10, 3, 3)];
export const FIGURES = {
  a4, a3, a6, f3,
  npvSmall: small.cash * a4 - small.cost,
  npvLarge: large.cash * a4 - large.cost,
  irrSmall: internalRate(small.cost, level(small.cash)) as number,
  irrLarge: internalRate(large.cost, level(large.cash)) as number,
  crossover: internalRate(large.cost - small.cost, level(large.cash - small.cash)) as number,
  profile: PROFILE_RATES.map((k) => [k, npvAt(small, k), npvAt(large, k)] as const),
  yearlyM: Math.round(equivalentAnnual(90_000, 10, 3, 3)),
  yearlyN: Math.round(equivalentAnnual(150_000, 10, 6, 3)),
  chainM: 90_000 * (1 + f3),
} as const;
const F = FIGURES;
const n = (x: number) => r(x).replace('₹ ', '');
const s = (x: number) => (x < 0 ? `−${n(-x)}` : n(x));
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'Bhavani Dairy’s cost of capital goes up from 10% to 14%. Which of its two chillers should it now choose?',
    conventions: ['The two chillers and their cash flows are those of the example.'],
    hints: ['On which side of the crossover rate does 14% lie?'],
    working: `The crossover rate is ${toDecimals(F.crossover, 1)}%. At 14%, the factor for 4 years is 2.914. Small: 40,000 × 2.914 − 1,00,000 = ₹ 16,560. Large: 1,05,000 × 2.914 − 3,00,000 = ₹ 5,970.`,
    explanation: 'The small one. Above the crossover rate, the extra ₹ 2,00,000 no longer earns its cost.',
    choices: [
      ['The large one, as its NPV was higher', 'Kept the choice that was right at 10%.', 'The order of the two changes at the crossover rate.', 'key'],
      'The small one, as 14% is past the crossover',
      ['Neither, as both now have an NPV below nil', 'Thought that a higher rate makes both fail.', 'Both have an IRR above 14%, so both NPVs are above nil.'],
      ['Either, as both have an IRR above 14%', 'Treated rivals as independent projects.', 'Only one can be chosen, and one of them adds more.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'Machine M of the text above adds ₹ 90,000 in 3 years, and N adds ₹ 1,50,000 in 6. Suppose the work ends for good after 3 years, and N could then be sold for a sum that brings its NPV over the 3 years to ₹ 80,000. Which machine is better?',
    hints: ['Over which years is the machine needed?'],
    working: 'Both now cover the same 3 years: M adds ₹ 90,000 and N adds ₹ 80,000.',
    explanation: 'M. The need lasts 3 years for both, so the two NPVs can be compared as they stand.',
    choices: [
      ['N, as it adds ₹ 1,50,000 in the long run', 'Counted years in which the machine is not needed.', 'The work ends after 3 years.', 'key'],
      ['M, as it adds ₹ 1,57,590 over 6 years', 'Repeated a machine that will not be bought again.', 'The choice is right, but only the first 3 years count.'],
      'M, as it adds ₹ 10,000 more over 3 years',
      ['N, as ₹ 80,000 comes on top of ₹ 1,50,000', 'Added two views of the same machine.', 'N is either kept for 6 years or sold after 3.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**When two sound projects stand in each other’s way**',
      'A single project is easy: a positive NPV and an IRR above the cost of capital always go together when an outlay is followed by inflows. Trouble starts when only one of two projects can be chosen. NPV and IRR may then rank them in opposite ways, for one of three reasons.',
      '- **Size**: a high rate on a small sum may add less than a fair rate on a large sum.',
      '- **Timing**: early cash gives a high IRR. Late cash is worth more when the discount rate is low.',
      '- **Life**: a short project may earn a high rate, but only for a few years.',
      '',
      '**Go by NPV.** It shows in rupees how much the owners gain. A rate is not a sum of money. There is a second reason. NPV treats the inflows as reinvested at the cost of capital, which a company can really earn. IRR treats them as reinvested at the project’s own rate, which may be far above that.',
      '',
      'You may meet other advice: that the IRR is the sounder guide for unequal lives, or the index for unequal outlays. Neither holds when money is not short. If a question asks you to rank by IRR or by index, do so. Then add which project gives the owners more, by NPV or by its equal yearly value.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: two chillers for Bhavani Dairy',
    md: [
      `The dairy needs one chiller for 4 years. The small one costs ${r(small.cost)} and brings in ${r(small.cash)} a year. The large one costs ${r(large.cost)} and brings in ${r(large.cash)} a year. The cost of capital is 10%, and the annuity factor is ${toDecimals(a4, 3)}.`,
      '',
      `**NPV:** small, ${n(small.cash)} × ${toDecimals(a4, 3)} − ${n(small.cost)} = ${r(F.npvSmall)}. Large, ${n(large.cash)} × ${toDecimals(a4, 3)} − ${n(large.cost)} = **${r(F.npvLarge)}**.`,
      `**IRR:** small, about **${toDecimals(F.irrSmall, 1)}%**. Large, about ${toDecimals(F.irrLarge, 1)}%.`,
      'So the two measures disagree. Look at the extra outlay as a project of its own.',
      `**Extra outlay:** ${r(large.cost - small.cost)} brings in ${r(large.cash - small.cash)} more a year. Its NPV is ${n(large.cash - small.cash)} × ${toDecimals(a4, 3)} − ${n(large.cost - small.cost)} = ${r(F.npvLarge - F.npvSmall)}. Its IRR is ${toDecimals(F.crossover, 1)}%, which is more than 10%.`,
      'The extra money earns more than it costs, so the dairy should take the **large** chiller.',
      `The rate of ${toDecimals(F.crossover, 1)}% is the **crossover rate**. There the two NPVs are equal. Above it, the small chiller is better by NPV as well.`,
    ].join('\n'),
    table: {
      caption: 'NPV of the two chillers at different rates (₹, factors not rounded)',
      head: ['Rate', 'Small', 'Large', 'Better by NPV'],
      rows: F.profile.map(([k, x, y]) => [`${k}%`, s(x), s(y), y > x ? 'Large' : 'Small']),
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'text',
    md: [
      '**When money is short**',
      'Under **capital rationing**, a company cannot pay for all its sound projects. Its own management may have set the limit (**soft** rationing), or the market may refuse more money (**hard** rationing). The aim is the highest total NPV within the budget. Suppose the budget is ₹ 20,00,000.',
      '- P costs ₹ 12,00,000 and has an NPV of ₹ 4,80,000: 40 paise a rupee.',
      '- Q costs ₹ 10,00,000 and has an NPV of ₹ 3,50,000: 35 paise a rupee.',
      '- R costs ₹ 10,00,000 and has an NPV of ₹ 3,30,000: 33 paise a rupee.',
      '',
      '**If projects can be split**, rank them by profitability index (or NPV on each rupee, which gives the same order). Take P in full and ₹ 8,00,000 of Q: ₹ 4,80,000 + 8/10 × ₹ 3,50,000 = **₹ 7,60,000**.',
      '**If projects are whole or nothing**, compare sets. P alone adds ₹ 4,80,000 and leaves ₹ 8,00,000 idle. Q and R fill the budget and add **₹ 6,80,000**. The order of the index would have missed them.',
      '',
      'Strike out any set that holds two rivals. Put in any project that the law demands, even if its NPV is negative.',
    ].join('\n'),
  },
  {
    type: 'steps',
    title: 'Comparing machines with different lives',
    steps: [
      { title: 'Ask whether the need goes on', md: 'If the work ends on a certain date, compare both machines up to that date, with a sale price for the one that lasts longer. If the need goes on and worn-out machines are replaced, use one of the two methods below.' },
      { title: 'Equivalent annual value', md: `Divide each NPV by the annuity factor for **its own life**. At 10%, machine M (3 years, NPV ₹ 90,000) gives 90,000 ÷ ${toDecimals(a3, 3)} = ${r(F.yearlyM)} a year. Machine N (6 years, NPV ₹ 1,50,000) gives 1,50,000 ÷ ${toDecimals(a6, 3)} = ${r(F.yearlyN)} a year. M is better.` },
      { title: 'Common life', md: `Repeat the machines until both cover the same years: 6 here. The second M is bought after 3 years, so M adds 90,000 × (1 + ${toDecimals(f3, 3)}) = ${r(F.chainM)}, against ₹ 1,50,000 for N. The choice is the same.` },
      { title: 'For machines that only cost money', md: 'Do the same with the present value of costs. The result is the equivalent annual **cost**, and the lower one wins.' },
      { title: 'State what you assume', md: 'Both methods suppose that each new machine has the same price and the same cash flows as the old one. If better machines are expected soon, a short life has an extra merit.' },
    ],
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'text',
    md: [
      '**A hurdle rate for each risk**',
      'The **hurdle rate** is the least return that a project must earn. A company in one trade can use its weighted average cost of capital. A **conglomerate** owns unlike businesses, and its average fits none of them. Say that the average is 13%, that a power division needs 10%, and that a film division needs 16%. At 13% for all, a safe project with an IRR of 12% is turned down though it adds value. A film with an IRR of 14% is accepted though it does not pay for its risk. In time, the group becomes riskier.',
      'So each division gets its own rate. Listed companies in the same trade show what investors ask for. Some firms add a few points to the rate for a longer payback or for a new kind of business.',
      '',
      '**Adjusted present value (APV)**',
      'The average cost of capital takes the usual mix of debt and share capital for granted. If a project is financed in its own way, value it in parts.',
      '1. **Base case**: NPV as if there were only share capital, at the rate for that risk.',
      '2. **Less** the cost of raising the money.',
      '3. **Plus** the present value of the tax saved on interest, often discounted at the rate of the loan.',
      'With a base case of −₹ 20,000, issue costs of ₹ 10,000 and tax savings worth ₹ 45,000, APV is **₹ 15,000**: accept.',
    ].join('\n'),
  },
  {
    type: 'why',
    md: [
      '**Why may the project with the lower rate be the better one?**',
      `Think of the small chiller as step one, and of the extra ${r(large.cost - small.cost)} as step two. Step one earns ${toDecimals(F.irrSmall, 1)}% and step two earns ${toDecimals(F.crossover, 1)}%. The large chiller is both steps together, so its rate of ${toDecimals(F.irrLarge, 1)}% lies between them.`,
      'If you turn it down because of the lower average, you give up step two. But step two is a sound project: it earns more than the 10% that the money costs. What counts is not the average rate of the whole, but whether each further rupee earns its keep.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Three causes of a conflict between NPV and IRR', 'Differences in size of outlay, in timing of inflows, and in length of life.', 'A stall for ₹ 1 lakh against a hall for ₹ 15 lakh: size.', 'Expecting a conflict between independent projects.'),
  card('c1', 'Reinvestment in NPV and in IRR', 'NPV: at the cost of capital. IRR: at the project’s own rate.', 'IRR 30%, cost of capital 11%: few further projects earn 30%.', 'Taking the IRR as what the owners will end up with.'),
  card('c1', 'Mutually exclusive projects', 'Rivals: if one is chosen, the others cannot be.', 'Two buildings planned for one plot.', 'Accepting both because both have a positive NPV.'),
  card('c2', 'NPV and IRR disagree on two rivals. Which decides?', 'NPV, if money is not short and the lives are alike.', `Small: IRR ${toDecimals(F.irrSmall, 1)}%. Large: NPV ${r(F.npvLarge)}. Take the large one.`, 'Choosing the higher rate.'),
  card('c2', 'Crossover rate', 'The discount rate at which two projects have the same NPV. It is the IRR of the difference between their flows.', `${n(large.cost - small.cost)} ÷ ${n(large.cash - small.cash)} = ${toDecimals((large.cost - small.cost) / (large.cash - small.cash), 3)}, which is the factor at ${toDecimals(F.crossover, 1)}%.`, 'Taking it for the rate at which NPV is nil.'),
  card('c2', 'Test of the extra outlay', 'Larger rival less smaller rival, judged as a project of its own.', `Extra NPV ${r(F.npvLarge - F.npvSmall)}: take the larger.`, 'Testing only the larger rival as a whole.'),
  card('c3', 'Capital rationing', 'Money is too short to take up every project with a positive NPV.', 'Sound projects of ₹ 9 crore, a budget of ₹ 5 crore.', 'Using a higher number of projects as the aim.'),
  card('c3', 'Divisible projects and one short budget', 'Rank by profitability index. Take a part of the last one.', '₹ 4,80,000 + 8/10 × ₹ 3,50,000 = ₹ 7,60,000.', 'Ranking by NPV.'),
  card('c4', 'Indivisible projects', 'Taken whole or not at all. Compare the total NPV of the sets that fit.', 'Q and R together beat P alone, though P has the best index.', 'Following the order of the index to the end.'),
  card('c4', 'Soft and hard capital rationing', 'Soft: a limit set by management. Hard: the market will not lend or invest more.', 'A board’s ceiling of ₹ 5 crore a year is soft.', 'Calling a strict internal limit hard.'),
  card('c5', 'Equivalent annual value', 'NPV ÷ annuity factor for the life of the project.', `90,000 ÷ ${toDecimals(a3, 3)} = ${r(F.yearlyM)} a year.`, 'Dividing the NPV by the number of years.'),
  card('c5', 'Equivalent annual cost', 'Present value of all costs ÷ annuity factor. The lowest is the best.', 'Used when machines do the same work and only costs differ.', 'Picking the highest, as with NPV.'),
  card('c6', 'Common life method', 'Repeat each project until both end in the same year. Discount each new start.', 'Lives of 4 and 6 years: compare over 12 years.', 'Adding the later NPVs without discounting them.'),
  card('c6', 'When not to repeat a machine', 'When the need ends on a known date, or when the next machine will differ.', 'A mine that closes in 5 years.', 'Using equal yearly values for a need that ends.'),
  card('c7', 'Hurdle rate', 'The least return that a project must earn. Also: cut-off rate, required rate of return.', 'Hurdle 13%, IRR 12%: rejected.', 'Taking the interest on the project’s loan for it.'),
  card('c7', 'One rate for a whole conglomerate', 'It lets in risky projects that earn too little and shuts out safe ones that earn enough.', 'Average 13%, power 10%, films 16%.', 'Thinking that the errors cancel out.'),
  card('c7', 'Finding a rate for a division', 'Look at listed companies in the same trade, and allow for how much debt they have.', 'A hotel division is compared with hotel companies.', 'Using the past profit of the division.'),
  card('c8', 'Adjusted present value', 'Base-case NPV − cost of raising money + present value of tax saved on interest.', '−₹ 20,000 − ₹ 10,000 + ₹ 45,000 = ₹ 15,000.', 'Adding the tax saving to an NPV at a rate that already holds it.'),
  card('c8', 'Base case', 'NPV of a project as if it had only share capital, at the rate for its risk.', '₹ 10,00,000 at 15%, with no loan in the figures.', 'Discounting it at the average cost of capital.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'Project A turns ₹ 100 into ₹ 150 in one year. Project B turns ₹ 1,000 into ₹ 1,200 in one year. Only one can be done, once, and the cost of capital is 10%. Which is better for the owners?',
    hints: ['What is left of each after paying 10% on the money?'],
    working: 'A: 150 ÷ 1.10 − 100 = ₹ 36.36. B: 1,200 ÷ 1.10 − 1,000 = ₹ 90.91.',
    explanation: 'B. Its rate of 20% is lower than the 50% of A, but it is earned on ten times the money.',
    choices: [
      ['A, as it earns 50% and B earns only 20%', 'Ranked by the rate.', 'The rate leaves out how much money it is earned on.', 'key'],
      ['A, as it puts only ₹ 100 at risk', 'Ranked by the outlay.', 'The cost of capital of 10% already pays for the risk.'],
      'B, as its NPV is ₹ 90.91 and not ₹ 36.36',
      ['Either, as both earn more than 10%', 'Stopped at the test for a single project.', 'Both pass, but only one can be done.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'A company has ₹ 10,00,000 this year for three independent projects that can be split. X needs ₹ 5,00,000 and has an index of 1.30. Y needs ₹ 8,00,000 and has an index of 1.25. Z needs ₹ 3,00,000 and has an index of 1.10. An investor offers ₹ 1,00,000 more, and asks for ₹ 1,15,000 in today’s money in return. Should the company accept?',
    hints: ['In which project would the next rupee go?'],
    working: 'X takes ₹ 5,00,000 and Y the next ₹ 5,00,000. Another ₹ 1,00,000 would go into Y as well. It would bring in ₹ 1,25,000 in present value.',
    explanation: 'Yes. The next ₹ 1,00,000 goes into Y, where it is worth ₹ 1,25,000. That is ₹ 10,000 more than it costs.',
    choices: [
      ['No, as Z would turn it into only ₹ 1,10,000', 'Put the new money into the last project.', 'Y is not yet complete, and it has a higher index than Z.', 'key'],
      ['Yes, as X would turn it into ₹ 1,30,000', 'Put the new money into the best project.', 'X is already taken in full.'],
      ['No, as ₹ 1,15,000 is more than ₹ 1,00,000', 'Looked at the price without the gain.', 'The money is worth more than ₹ 1,00,000 to a company that is short of it.'],
      'Yes, as Y would turn it into ₹ 1,25,000',
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'A cheap printer costs ₹ 60,000 and lasts 2 years. A strong one costs ₹ 1,00,000 and lasts 4 years. Running costs are the same. At 12%, the annuity factors are 1.690 for 2 years and 3.037 for 4 years. An office will always need a printer. Which one is cheaper for a year of service?',
    conventions: ['Printers are replaced by the same kind at the same price, and have no value at the end. Ignore tax.'],
    hints: ['Divide each price by the factor for its own life.'],
    working: '60,000 ÷ 1.690 = ₹ 35,503. 1,00,000 ÷ 3.037 = ₹ 32,927.',
    explanation: 'The strong one, by about ₹ 2,576 a year.',
    choices: [
      ['The cheap one, by ₹ 40,000 in all', 'Compared the prices alone.', 'The cheap printer has to be bought twice as often.', 'key'],
      ['The strong one, by ₹ 5,000 a year', 'Divided each price by the years.', 'Interest is left out: ₹ 1,00,000 is paid now, and the second ₹ 60,000 only after 2 years.'],
      'The strong one, by about ₹ 2,576 a year',
      ['The cheap one, by about ₹ 13,171 a year', 'Divided both prices by the factor for 4 years.', 'The cheap printer lasts 2 years, so its factor is 1.690.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'A group’s cost of capital is 13%. Its power division has a cost of capital of 10%, and its film division one of 16%. Four projects are on offer. Power 1 has an IRR of 12%, and Power 2 one of 9%. Film 1 has an IRR of 14%, and Film 2 one of 18%. For how many of them does the rate of 13% give the wrong verdict?',
    conventions: ['Each project has the usual risk of its division: an outlay now, and inflows later.'],
    hints: ['Judge each project twice: at 13%, and at the rate of its division.'],
    working: 'Power 1: rejected at 13%, sound at 10%. Power 2: rejected at both. Film 1: accepted at 13%, too weak at 16%. Film 2: accepted at both.',
    explanation: 'Two: Power 1 is wrongly rejected, and Film 1 is wrongly accepted. Projects far above or below both rates are judged rightly in any case.',
    choices: [
      ['None, as 13% is the true average', 'Took the average for a test that fits all.', 'It fits neither division.', 'key'],
      ['One, as only Film 1 is misjudged', 'Saw only the project that should not be taken.', 'Turning down Power 1 also costs the owners money.'],
      'Two, one in each of the divisions',
      ['Four, as 13% fits neither division', 'Took a wrong rate for a wrong verdict each time.', 'Power 2 fails and Film 2 passes at either rate.'],
    ],
  },
  {
    conceptId: 'c8',
    difficulty: 'complex',
    text: 'With share capital only, a project has an NPV of −₹ 40,000. The State offers a loan at 6% for it, when the market rate is 10%. In present value, the lower interest saves ₹ 55,000. The tax saved on the interest is worth ₹ 18,000. There are no issue costs. What follows for the project?',
    hints: ['Add up the parts, and then ask which part makes the project worth while.'],
    working: '−₹ 40,000 + ₹ 55,000 + ₹ 18,000 = ₹ 33,000.',
    explanation: 'Its APV is ₹ 33,000, so it should be accepted, but only with the cheap loan. A loan at 10% would save more tax, about ₹ 30,000, as its interest is higher. That still would not make up for −₹ 40,000.',
    choices: [
      ['Accept it with any loan, for the tax saved', 'Took the tax saving for the main point.', 'At the market rate of 10%, the tax saved would be about ₹ 30,000. That is less than the ₹ 40,000 that the project loses.', 'key'],
      'Accept it, if the cheap loan is really given',
      ['Reject it, as the project itself loses money', 'Stopped at the base case.', 'The loan is offered only for this project, so its benefit counts.'],
      ['Reject it, as ₹ 1,13,000 is lost in all', 'Took the two savings for costs.', 'Lower interest and lower tax both leave more for the owners.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: when projects compete'),
  cardsLevel(T, 2, 'Cards: rivals, short money and unequal lives'),
  questionLevel(T, 3, 'recognition', 'What causes it, and which tool fits?', 10, 0.8, {
    templateIds: ['F21.why-the-rankings-differ', 'F21.which-tool-fits', 'F21.match-terms', 'F21.true-hurdle-rates', 'F21.tf-capital-rationing'],
  }),
  questionLevel(T, 4, 'practice', 'First figures', 10, 0.7, {
    templateIds: ['F21.npv-of-the-extra-outlay', 'F21.value-for-each-year', 'F21.rate-of-the-other-division'],
    handwrittenIds: hwIds(T, 1),
  }),
  questionLevel(T, 5, 'guided', 'Short budgets', 8, 0.7, {
    templateIds: ['F21.npv-from-a-split-budget', 'F21.best-set-of-whole-projects'],
    handwrittenIds: hwIds(T, 2),
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Rivals and hurdle rates', 10, 0.7, {
    templateIds: ['F21.three-statements-rivals', 'F21.which-rival', 'F21.rate-where-two-npvs-meet', 'F21.verdict-at-the-right-rate'],
  }),
  questionLevel(T, 7, 'medium', 'Unequal lives, and tax saved on a loan', 8, 0.7, {
    templateIds: ['F21.which-life-gives-more-a-year', 'F21.npv-over-a-common-life', 'F21.pv-of-tax-saved-on-a-loan'],
    handwrittenIds: hwIds(T, 3),
  }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 4, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 240 }),
];

const glossary = [
  { term: 'Mutually exclusive projects', definition: 'Projects of which only one can be carried out, because each would take the place of the others.' },
  { term: 'Incremental cash flow', definition: 'The difference between the cash flows of two choices, year by year.' },
  { term: 'Crossover rate', definition: 'The discount rate at which two projects have the same net present value.' },
  { term: 'Capital rationing', definition: 'Choosing among sound projects when there is not enough money for all of them.' },
  { term: 'Soft capital rationing', definition: 'A limit on investment that a company’s own management has set.' },
  { term: 'Hard capital rationing', definition: 'A limit on investment that comes from outside, as lenders and investors will not supply more.' },
  { term: 'Divisible project', definition: 'A project of which a part can be taken up, with the same part of its net present value.' },
  { term: 'Equivalent annual value', definition: 'The equal yearly sum over a project’s life whose present value is the project’s net present value.' },
  { term: 'Common life', definition: 'A number of years that each of the machines compared fills by being replaced a whole number of times.' },
  { term: 'Hurdle rate', definition: 'The lowest return at which a company will accept a project of a given risk.' },
  { term: 'Conglomerate', definition: 'A company or group that runs businesses in unlike trades.' },
  { term: 'Adjusted present value', definition: 'The net present value of a project without debt, changed by the value of each effect of its financing.' },
  { term: 'Tax shield', definition: 'The tax saved because an expense, such as interest, lowers taxable profit.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P11',
    unitId: 'P11-M5',
    unitTitle: 'Capital budgeting',
    title: 'Choosing projects: conflicts, rationing, lives and hurdle rates',
    summary:
      'What to do when projects compete. Why NPV and IRR may rank rivals differently, and which to follow. How to spend a short budget on divisible and on whole projects, how to compare machines with different lives, why each division needs a hurdle rate for its own risk, and how adjusted present value brings in the effects of financing.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
