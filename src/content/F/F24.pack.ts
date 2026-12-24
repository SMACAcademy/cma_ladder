/**
 * F24 Managing receivables and payables: the topic pack. The costs of giving credit, credit policy, the money tied up in
 * debtors, judging a change by its extra profit, discounts and collection, factoring, ageing, and the cost of a supplier's
 * discount that is not taken.
 */
import { toDecimals } from '@/engine/math/round';
import { discountMissed, discountMissedCompound, held } from '@/engine/finance/workingCapital';
import { formatRupees as r } from '@/engine/math/money';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';

const T = 'F24';

const concepts: Concept[] = [
  { id: 'c1', title: 'Why give credit, and what it costs', oneLiner: 'Credit brings sales. It costs capital, administration, collection and bad debts.', links: ['c2', 'c4'] },
  { id: 'c2', title: 'Credit policy', oneLiner: 'Whom to give credit, on what terms, and how to collect.', links: ['c1', 'c5'] },
  { id: 'c3', title: 'Money tied up in debtors', oneLiner: 'Cost of credit sales × collection period ÷ 360, at variable or at total cost as stated.', links: ['c4', 'c7'] },
  { id: 'c4', title: 'Judging a change of policy', oneLiner: 'Extra contribution less extra bad debts, other costs and the cost of extra funds.', links: ['c3', 'c5'] },
  { id: 'c5', title: 'Cash discounts and collection effort', oneLiner: 'Both bring money in sooner. Each is worth its cost only up to a point.', links: ['c4', 'c2'] },
  { id: 'c6', title: 'Factoring', oneLiner: 'A factor collects debts, may lend against them, and may take the risk of loss.', links: ['c3', 'c7'] },
  { id: 'c7', title: 'Keeping watch over debts', oneLiner: 'The collection period gives an average. An ageing table shows which debts are old.', links: ['c3', 'c6'] },
  { id: 'c8', title: 'Paying suppliers', oneLiner: 'A discount not taken has a yearly cost. Compare it with the cost of other money.', links: ['c5', 'c1'] },
];

// ---------------------------------------------------------------- the worked example

export const NOW = { sales: 60_00_000, days: 30, badPct: 1 };
export const THEN = { sales: 75_00_000, days: 60, badPct: 2 };
export const V = 70;
export const FIXED = 9_00_000;
export const K = 20;
const look = (p: typeof NOW) => {
  const variable = (p.sales * V) / 100;
  const cost = variable + FIXED;
  const invested = held(cost, p.days, 360);
  const contribution = p.sales - variable;
  const bad = (p.sales * p.badPct) / 100;
  const funds = (invested * K) / 100;
  return { ...p, variable, cost, invested, contribution, bad, funds, result: contribution - bad - funds };
};
export const PAIR = [look(NOW), look(THEN)] as const;
export const GAIN = PAIR[1].result - PAIR[0].result;
export const RETURN = ((GAIN + PAIR[1].funds - PAIR[0].funds) / (PAIR[1].invested - PAIR[0].invested)) * 100;
export const MISSED = [discountMissed(2, 20, 360), discountMissedCompound(2, 20, 360)] as const;

const n = (x: number) => r(x).replace('₹ ', '');
const both = (f: (x: (typeof PAIR)[0]) => number): [string, string, string] => [n(f(PAIR[0])), n(f(PAIR[1])), n(f(PAIR[1]) - f(PAIR[0]))];
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'In the example of Tawa Ltd, a student works out the extra investment as ₹ 10,50,000 (the variable cost of the new sales) × 60 ÷ 360 = ₹ 1,75,000. What has the student missed?',
    hints: ['Who else will pay after 60 days?', 'Does this example measure the investment at variable cost?'],
    working: 'Old customers bought goods costing ₹ 51,00,000 in total. They will pay after 60 days and not after 30, which ties up another ₹ 4,25,000. With the ₹ 1,75,000 this makes ₹ 6,00,000.',
    explanation: 'Old customers will take 60 days too. That adds ₹ 4,25,000.',
    choices: [
      ['Fixed costs, which rise with the new sales', 'Expected fixed costs to grow.', 'They stay at ₹ 9,00,000 under both policies.', 'key'],
      'The longer wait for money from old customers',
      ['The profit in the new sales, which is also owed', 'Added profit to an investment at cost.', 'The company has not spent its own profit.'],
      ['The bad debts, which cut the investment', 'Mixed up two lines of the comparison.', 'Bad debts are counted as a cost by themselves.'],
    ],
  },
  {
    conceptId: 'c8',
    difficulty: 'easy',
    text: 'A supplier’s terms are 1/10, net 40. The bank lends at 14%. Not taking the discount costs 1 ÷ 99 × 360 ÷ 30 = 12.1% a year. The buyer has no spare cash. What should it do?',
    hints: ['Whose money is cheaper?'],
    working: 'The supplier’s money costs 12.1% and the bank’s 14%.',
    explanation: 'The supplier’s credit is the cheaper source here, so the buyer should pay on day 40.',
    choices: [
      ['Borrow from the bank and pay on day 10', 'Took any discount as worth taking.', 'It would pay 14% to save 12.1%.', 'key'],
      ['Pay on day 25, between the two dates', 'Looked for a middle way.', 'The discount is lost after day 10, and waiting until day 40 costs nothing more.'],
      ['Pay after day 40, to make the credit cheaper still', 'Went beyond the terms.', 'Paying late breaks the agreement, and can cost supplies and goodwill.'],
      'Pay on day 40, and use the supplier’s money until then',
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Selling now, being paid later**',
      'Tawa Ltd makes garden pumps. A dealer who must pay in cash buys ten. The same dealer with a month’s credit buys fifteen, sells them, and pays from the money that comes in. **Credit sells goods.** It also has four costs:',
      '- **Capital cost**: money is tied up until customers pay.',
      '- **Administration cost**: checking customers and keeping their accounts.',
      '- **Delinquency cost**: reminders, visits and extra interest when customers pay late.',
      '- **Default cost**: debts that are never paid.',
      '',
      'The aim is neither the highest sales nor the lowest bad debts. It is the **highest profit after all these costs**.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'Three parts of a credit policy',
      head: ['Part', 'What it settles', 'If it is loosened'],
      rows: [
        ['Credit standards', 'Which customers get credit, judged by the five Cs: character, capacity to pay, own capital, collateral, and the conditions of the trade', 'More sales, more bad debts, slower payment'],
        ['Credit terms', 'Credit period and cash discount, for example “2/10, net 30”: 2% off within 10 days, else the full price in 30', 'A longer period brings more sales and ties up more money'],
        ['Collection effort', 'Reminder, call, visit, and at last the law', 'Less effort costs less, but debts grow old'],
      ],
    },
  },
  {
    type: 'text',
    md: [
      '**How much money do debtors hold?**',
      '**Investment in debtors = cost of credit sales in a year × collection period ÷ 360**',
      'Customers owe the selling price, but the company has spent only the cost. Some questions count **total cost**, others only **variable cost**, because fixed costs would be there without the new sales. A few use the selling price. The three give different answers, so use the basis that is stated, or **write down your own**.',
      'The investment stays as long as the policy does, because new bills take the place of paid ones. Charge the required return on it for a **full year**.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: should Tawa Ltd give 60 days?',
    md: `Tawa Ltd gives 30 days. With 60 days for all customers it expects more sales, and more bad debts. Variable cost is ${V}% of sales and fixed costs are ${r(FIXED)} a year. The company wants ${K}% before tax on its money. It measures the investment in debtors at total cost, on a year of 360 days.`,
    table: {
      caption: 'Present and proposed policy (₹)',
      head: ['Particulars', '30 days', '60 days', 'Change'],
      rows: [
        ['Sales', ...both((x) => x.sales)],
        [`Variable cost, ${V}%`, ...both((x) => x.variable)],
        ['Contribution (A)', ...both((x) => x.contribution)],
        ['Bad debts, 1% and 2% (B)', ...both((x) => x.bad)],
        ['Total cost of sales, with fixed costs', ...both((x) => x.cost)],
        ['Investment: total cost × days ÷ 360', ...both((x) => x.invested)],
        [`Cost of funds at ${K}% (C)`, ...both((x) => x.funds)],
        ['A − B − C, before fixed costs', ...both((x) => x.result)],
      ],
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'text',
    md: [
      `**The verdict**: profit rises by ${r(GAIN)} a year, so the longer period is worth having. The last column alone would have been enough, as only **changes** matter. Fixed costs drop out of the comparison, except where they enter the investment.`,
      `The same answer comes from the **return on the extra investment**: (${r(PAIR[1].contribution - PAIR[0].contribution)} − ${r(PAIR[1].bad - PAIR[0].bad)}) ÷ ${r(PAIR[1].invested - PAIR[0].invested)} = ${RETURN}%, which is above the ${K}% that the company wants.`,
      '',
      '**Discounts and collection** are judged in the same way. A cash discount costs the discount on the sales that take it. In return it frees money and may cut bad debts. Extra spending on collection saves cost of funds and bad debts, but each further rupee saves less than the one before.',
      '',
      '**Keeping watch.** The **average collection period** is average debtors × 360 ÷ credit sales. Compare it with the terms. As an average can hide old debts, an **ageing table** sorts debts by how long they have been unpaid.',
    ].join('\n'),
  },
  {
    type: 'text',
    md: [
      '**Factoring: selling the debts.** A factor takes over the bills of a seller, keeps the accounts, collects the money, and usually advances most of it at once, less a reserve.',
      '- **With recourse**, a debt that a customer fails to pay comes back to the seller. The commission is lower.',
      '- **Without recourse**, the factor bears the loss. The commission is higher.',
      '- **On an online platform (TReDS)**, a micro, small or medium firm puts up a bill that a large buyer has accepted. Banks and factors bid to pay it early, without recourse to the seller. By law, companies owned by the central government must now settle such firms’ bills in this way (as in December 2026).',
      '',
      '**Is a factor worth its price?** Add the commission on sales and the interest on the advance. Take off what is saved: office costs, collection costs and, without recourse, bad debts. The net cost can be set against a bank loan of the same size. The reserve is not a cost, as it comes back.',
      '',
      '**The other side: your own suppliers.** Their credit may stand on an **open account**, on a **promissory note** that the buyer signs, or on a **bill** that the buyer accepts and the supplier can discount. Suppliers’ credit grows with your purchases and looks free. It is free only until the last day of the discount period.',
      '**Yearly cost of missing a discount = discount ÷ (100 − discount) × 360 ÷ extra days**',
      `With terms of 2/10, net 30, the buyer keeps ₹ 98 for 20 more days and pays ₹ 2 for it: 2 ÷ 98 × 360 ÷ 20 = **${toDecimals(MISSED[0], 1)}%** a year. Compounded every 20 days it is 1.0204 to the power 18, less 1, or about **${toDecimals(MISSED[1], 1)}%**. If money can be had for less, take the discount on day 10. If not, pay on the last day of the credit period, and not later.`,
      'With a micro or small enterprise the law sets a limit too: whatever the terms say, payment is due within **45 days**. After that, compound interest runs at three times the bank rate (as in December 2026).',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'why',
    md: [
      '**Why not simply refuse anyone who might not pay?**',
      'Suppose a class of dealers would buy goods worth ₹ 10,00,000 a year, and 8% of that would be lost. The loss of ₹ 80,000 sounds bad. But if variable cost is 70%, these dealers bring a contribution of ₹ 3,00,000. After the bad debts, ₹ 2,20,000 is left to pay for collection and for the money tied up.',
      'A policy with no bad debts at all may be turning away good profit. The right place to stop is where the **extra** contribution of the next class no longer covers its **extra** costs.',
    ].join('\n'),
  },
];

const card = cardMaker(T);
const cards = [
  card('c1', 'Four costs of giving credit', 'Capital, administration, delinquency (late payers) and default (bad debts).', 'A reminder by post is a delinquency cost.', 'Counting bad debts only.'),
  card('c1', 'Aim of credit management', 'The highest profit after all costs of credit. Not the highest sales, and not zero bad debts.', 'Extra contribution ₹ 4,50,000, extra costs ₹ 2,10,000.', 'Trying to have no bad debts at all.'),
  card('c2', 'Five Cs of credit', 'Character, capacity, capital, collateral, conditions.', 'Pays on time (character), has cash coming in (capacity).', 'Mixing up capital, which is own funds, and collateral, which is security.'),
  card('c2', 'What does 2/10, net 30 mean?', '2% off if paid within 10 days. Otherwise the full price in 30 days.', 'On ₹ 1,00,000: ₹ 98,000 by day 10.', 'Reading 2 as the days and 10 as the percentage.'),
  card('c3', 'Investment in debtors', 'Cost of credit sales × collection period ÷ 360, at variable or total cost as stated.', '₹ 51,00,000 × 30 ÷ 360 = ₹ 4,25,000.', 'Using the selling price when cost is asked.'),
  card('c3', 'Yearly cost of funds in debtors', 'Investment × required return, for a full year.', '₹ 6,00,000 × 20% = ₹ 1,20,000.', 'Charging it for the credit period only.'),
  card('c4', 'Test for a new credit policy', 'Extra contribution − extra bad debts − other extra costs − return on extra investment. Accept if positive.', '₹ 4,50,000 − ₹ 90,000 − ₹ 1,20,000 = ₹ 2,40,000.', 'Applying the new credit period to new customers only.'),
  card('c4', 'Extra bad debts of a new policy', 'New rate × all new sales, less old rate × old sales.', '2% of ₹ 75 lakh − 1% of ₹ 60 lakh = ₹ 90,000.', 'Applying the new rate to the extra sales only.'),
  card('c4', 'Return on the extra investment in debtors', '(Extra contribution − extra bad debts and other costs) ÷ extra investment. Accept if it is above the return wanted.', '₹ 3,60,000 ÷ ₹ 6,00,000 = 60%.', 'Dividing by the whole investment.'),
  card('c5', 'Gain or loss from a cash discount', 'Saving in cost of funds + bad debts saved − discount given.', 'Discount = sales × share that takes it × rate.', 'Giving the discount on all sales.'),
  card('c5', 'Average collection period with a discount', 'Weight each day of payment by its share of sales.', '60% on day 10 and 40% on day 60: 6 + 24 = 30 days.', 'Taking the plain average of the days.'),
  card('c6', 'Factoring with and without recourse', 'With: a bad debt comes back to the seller. Without: the factor bears it and charges more.', 'Commission of 1% with, 2.5% without.', 'Exchanging the two.'),
  card('c6', 'Net cost of factoring', 'Commission + interest on the advance − savings in office cost, collection and bad debts.', 'The reserve is not a cost, as it comes back.', 'Leaving out the savings.'),
  card('c6', 'What is TReDS?', 'The Trade Receivables Discounting System: online platforms on which banks and factors bid to pay the accepted bills of small firms early.', 'A workshop is paid in 3 days for a bill due in 45.', 'Thinking that the workshop must repay if the buyer defaults.'),
  card('c7', 'Average collection period', 'Average debtors × 360 ÷ credit sales.', '₹ 3,18,000 at ₹ 6,000 a day = 53 days.', 'Dividing by total sales, with cash sales in them.'),
  card('c7', 'Ageing of debts', 'A table of debts by the time they have been unpaid. It brings out old debts that an average hides.', '38% of the debts are overdue.', 'Trusting the average alone.'),
  card('c8', 'Yearly cost of not taking a discount', 'Discount ÷ (100 − discount) × 360 ÷ (day of payment − discount days).', '2/10, net 30: 2 ÷ 98 × 18 = 36.7%.', 'Dividing by the whole credit period.'),
  card('c8', 'Three forms of trade credit', 'Open account: a ledger entry. Promissory note: the buyer’s signed promise. Bill: drawn by the seller, accepted by the buyer.', 'An accepted bill can be discounted with a bank.', 'Thinking that an open account needs a signed promise.'),
  card('c8', 'How long may a buyer take to pay a micro or small supplier?', 'At most 45 days, even if longer terms were agreed. Then compound interest runs at three times the bank rate (as in December 2026).', 'Terms of 90 days with a small workshop do not hold.', 'Thinking that any agreed period is allowed.'),
  card('c8', 'When should a buyer take a cash discount?', 'When missing it costs more a year than other money. Then pay on the last discount day.', '36.7% against a loan at 13%: take it.', 'Comparing 2% with 13%.'),
];

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'medium',
    text: 'Last year a company had no bad debts at all. Its sales manager says that many shops buy from rivals who give credit more freely. What should the credit manager conclude?',
    hints: ['Can a standard be too strict?'],
    working: 'No bad debts means that every doubtful buyer was refused. Some of them would have paid, and their contribution is lost.',
    explanation: 'Standards may be too strict. The next class of customers should be tested by extra contribution and extra costs.',
    choices: [
      ['The policy is right, as nothing was lost', 'Looked at bad debts only.', 'The contribution on refused sales was lost, though no account shows it.', 'key'],
      ['Every shop should now get credit freely', 'Swung to the other extreme.', 'Some classes would cost more than they bring in.'],
      'The next class of buyers should be tested',
      ['Prices should be cut and credit stopped', 'Changed the question.', 'Shops leave for want of credit, so stopping it would lose more of them.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'complex',
    text: 'Two students judge the same longer credit period. One measures the investment in debtors at total cost and finds a gain of ₹ 18,000. The other uses variable cost and finds a gain of ₹ 31,000. Fixed costs do not change with the policy. Which view is soundest?',
    hints: ['Which money would really go out because of the new policy?'],
    working: 'Fixed costs are the same under both policies, so the new policy needs no more money for them. That speaks for variable cost. But many questions ask for total cost, and then that basis has to be used.',
    explanation: 'Both can be defended if stated. Where fixed costs do not change, variable cost shows the money that the policy itself needs.',
    choices: [
      'Both can stand if the basis is stated, and variable cost fits the facts',
      ['Only total cost can stand, as goods carry fixed costs in the accounts', 'Took the value of stock in the books for the money needed.', 'The new policy does not make the company spend more on fixed costs.', 'key'],
      ['Neither can stand, as debtors must be taken at the selling price', 'Took what customers owe for what has been spent.', 'The profit in the debts has never been paid out.'],
      ['The larger gain is right, as a policy should be shown at its best', 'Chose by the result.', 'A basis is chosen for its logic, before the result is known.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'A small exporter of handicrafts has bad debts of almost nothing and a clerk who keeps the ledgers well. A factor offers full service without recourse for 2.5% of sales. The exporter needs only quicker cash. What would suit it better?',
    hints: ['Which of the factor’s services does it need?'],
    working: 'Collection work and cover against bad debts are worth little to this firm. It would pay for services that it does not need.',
    explanation: 'Discounting bills with a bank, or factoring with recourse at a lower fee, gives the cash without the services it does not need.',
    choices: [
      ['Full service, as the risk of loss is then nil', 'Paid for cover that is hardly needed.', 'With bad debts near nil, the cover is worth very little to it.', 'key'],
      'Discounting bills, or a cheaper contract with recourse',
      ['No credit at all, so that cash comes in at once', 'Gave up the sales.', 'Buyers who need credit would go elsewhere.'],
      ['A long-term loan equal to one year’s sales', 'Took a permanent loan for a short need.', 'The need lasts for the time that bills are unpaid.'],
    ],
  },
  {
    conceptId: 'c8',
    difficulty: 'complex',
    text: 'Terms are 2/15, net 45. A buyer who misses the discount pays on day 75, a month late. A colleague says that this is wise, as the yearly cost falls from 24.5% to 12.2%. The bank lends at 14%. What is the best reply?',
    conventions: ['Take a year of 360 days and simple interest.'],
    hints: ['Is the lower figure the whole cost?'],
    working: '2 ÷ 98 × 360 ÷ 30 = 24.5%, and 2 ÷ 98 × 360 ÷ 60 = 12.2%. The second figure holds only if the supplier lets a month’s delay pass without any reply.',
    explanation: 'Within the terms the discount is worth 24.5%, so borrowing at 14% to pay on day 15 is better. The 12.2% leaves out what late payment does to supplies, prices and trust.',
    choices: [
      ['The colleague is right, as 12.2% is below 14%', 'Took the printed rate for the whole cost.', 'It is reached by breaking the terms, and that has a price which the rate does not show.', 'key'],
      ['Pay on day 45, as the two rates are then equal', 'Mixed up the rates.', 'On day 45 the cost is 24.5% a year, far above 14%.'],
      ['Never take the discount, as the bank wants 14%', 'Compared the bank’s rate with nothing.', 'The discount saves 24.5% a year, which is more than 14%.'],
      'Borrow at 14% and pay on day 15, within the terms',
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'easy',
    text: 'A company’s terms are 30 days, and its average collection period is 31 days. The ageing table shows that 12% of the debts are more than 120 days old. What does this show?',
    hints: ['How can the average stay low when some debts are very old?'],
    working: 'Many customers pay well before 30 days, and they pull the average down. A group of old debts is hidden behind them.',
    explanation: 'The average looks healthy, but one group of debts is very old and needs action.',
    choices: [
      ['Collection is sound, as the average is near 30 days', 'Trusted the average.', 'An average can hide a group of very old debts.', 'key'],
      ['The table must be wrong, as the two do not agree', 'Expected both to tell the same story.', 'Quick payers and very late payers can give the same average as punctual ones.'],
      ['Terms should be made longer, to 120 days for all', 'Changed the terms to suit the worst payers.', 'Most customers pay within the terms already.'],
      'Quick payers hide some very old debts that need action',
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

const ladder = [
  lessonLevel(T, 1, 'Lesson: selling now, being paid later'),
  cardsLevel(T, 2, 'Cards: credit given and credit taken'),
  questionLevel(T, 3, 'recognition', 'Costs, evidence and terms', 10, 0.8, { templateIds: ['F24.true-giving-credit', 'F24.which-cost-of-credit', 'F24.what-the-evidence-shows', 'F24.tf-factoring'], handwrittenIds: hwIds(T, 5) }),
  questionLevel(T, 4, 'practice', 'First figures', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'] }),
  questionLevel(T, 5, 'guided', 'Money tied up, step by step', 8, 0.7, { templateIds: ['F24.money-tied-up-in-debtors', 'F24.yearly-cost-of-funds-in-debtors', 'F24.average-collection-period', 'F24.yearly-cost-of-a-discount-given', 'F24.cost-of-a-discount-not-taken'] }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Policies, discounts and collection', 10, 0.7, {
    templateIds: ['F24.new-class-of-customers', 'F24.collection-period-with-a-discount', 'F24.gain-from-firmer-collection', 'F24.share-of-overdue-debts', 'F24.credit-decisions'],
    handwrittenIds: hwIds(T, 1),
  }),
  questionLevel(T, 7, 'medium', 'Factors and suppliers', 10, 0.7, {
    templateIds: ['F24.cash-received-from-a-factor', 'F24.three-statements-factoring', 'F24.discount-not-taken-and-late-payment', 'F24.compound-cost-of-a-discount-not-taken', 'F24.dealing-with-suppliers'],
    handwrittenIds: hwIds(T, 3),
  }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 2, 4) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 180 }),
];

const glossary = [
  { term: 'Credit standards', definition: 'The tests that a customer has to pass to get credit.' },
  { term: 'Credit terms', definition: 'The credit period and any cash discount.' },
  { term: 'Credit limit', definition: 'The most that a customer may owe at any one time.' },
  { term: 'Delinquency cost', definition: 'The cost of customers who pay late: reminders, visits and extra interest.' },
  { term: 'Default cost', definition: 'The loss on debts that are never paid.' },
  { term: 'Average collection period', definition: 'The days that credit customers take to pay on average.' },
  { term: 'Ageing schedule', definition: 'A table that groups debts by how long they have been unpaid.' },
  { term: 'Factoring', definition: 'Handing over trade debts to a factor, who collects them and may advance money against them.' },
  { term: 'Recourse', definition: 'The factor’s right to turn back to the seller when a customer does not pay.' },
  { term: 'Forfaiting', definition: 'Selling export claims of a longer term without recourse.' },
  { term: 'Seasonal dating', definition: 'Longer credit for goods sent before the season, so that dealers pay when they have sold them.' },
  { term: 'Trade credit', definition: 'Credit that a supplier gives by not asking for payment at once.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P11',
    unitId: 'P11-M6',
    unitTitle: 'Working capital management',
    title: 'Managing receivables and payables',
    summary:
      'Why businesses give credit and what it costs, credit standards, terms and collection, the money tied up in debtors at variable or total cost, judging a change by extra profit, cash discounts, factoring with and without recourse, ageing, and the yearly cost of a supplier’s discount that is not taken.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
