/** F01 Financial management: goals, functions and the finance head: the topic pack, a theory topic. */
import { formatRupees as r } from '@/engine/math/money';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';

const T = 'F01';

const concepts: Concept[] = [
  { id: 'c1', title: 'Three decisions, one aim', oneLiner: 'Where to invest, how to pay for it, and how much to hand to the owners.', links: ['c2', 'c4'] },
  { id: 'c2', title: 'What wealth means', oneLiner: 'Shares held × market price. A firm is worth its equity and its debt in the market.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'Profit against wealth', oneLiner: 'Profit is one year’s figure. Wealth asks how much cash, when, and how sure.', links: ['c2', 'c5'] },
  { id: 'c4', title: 'Functions of finance', oneLiner: 'Estimate, raise, invest, control, analyse, and share out.', links: ['c1', 'c6'] },
  { id: 'c5', title: 'Agency: whose interest?', oneLiner: 'Managers act for owners but have aims of their own. Watching them costs money.', links: ['c3', 'c6'] },
  { id: 'c6', title: 'The head of finance', oneLiner: 'Once a keeper of cash, now a partner in strategy who answers for the figures.', links: ['c4', 'c7'] },
  { id: 'c7', title: 'A changing world', oneLiner: 'Rates, currencies, rules, technology and nature all reach the cash of the firm.', links: ['c6', 'c3'] },
];

// ---------------------------------------------------------------- the worked example

/** Vaigai Foods Ltd may stop its spending on new recipes. */
export const FOODS = { shares: 1_000_000, saved: 6_000_000, lost: 5_000_000, years: 3, factor: 2.487 };
export const PER_SHARE = FOODS.saved / FOODS.shares;
/** Kaveri Cement: shares, debentures and their market prices. */
export const CEMENT = { shares: 500_000, price: 180, bonds: 20_000, quote: 950 };
export const EQUITY = CEMENT.shares * CEMENT.price;
export const DEBT = CEMENT.bonds * CEMENT.quote;

const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c3',
    difficulty: 'easy',
    text: 'Which question does the aim of the highest profit leave open, but the aim of the highest wealth answer?',
    hints: ['Think of two projects with the same total profit.'],
    working: 'A total of profits does not show in which years the cash comes, nor how sure it is. A present value takes both into account.',
    explanation: 'Wealth is a present value, so it depends on when cash comes and how risky it is.',
    choices: [
      ['How much is left after all costs of the year?', 'Named what profit does show.', 'This is just what a profit figure answers.', 'key'],
      'When will the cash come, and how sure is it?',
      ['How many units were sold during the year?', 'Named a figure of the sales records.', 'Neither aim is about units.'],
      ['Which method of depreciation was used?', 'Named a question of accounting.', 'The method changes profit in the books. Wealth does not answer the question, but is not touched by it.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'The managers of a company hold 1% of its shares. They buy a new office that costs ₹ 10 crore and is worth ₹ 4 crore to the business. Who bears most of the loss?',
    hints: ['Who owns the other 99%?'],
    working: 'The loss of value is ₹ 6 crore. Managers bear 1% of it as holders, which is ₹ 6 lakh. The other owners bear ₹ 5.94 crore.',
    explanation: 'The other shareholders bear 99% of the loss, while the managers enjoy the office. This gap is the core of the agency problem.',
    choices: [
      ['The managers, as they took the decision', 'Took the one who decides for the one who pays.', 'Managers lose only on their 1%.', 'key'],
      ['The lenders, as the office was paid for in cash', 'Looked at the lenders first.', 'Owners stand behind lenders and bear a loss before them.'],
      'The other shareholders, who own 99%',
      ['Nobody, as the office is an asset in the books', 'Took cost for worth.', 'The books show ₹ 10 crore, but the business gains only ₹ 4 crore.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Financial management** is about raising money and putting it to good use. It comes down to three decisions:',
      '- **Investment:** which plants, products or firms deserve the money, and how much belongs in stock, debtors and cash.',
      '- **Financing:** how much to raise, from whom, and in what mix of debt and equity.',
      '- **Dividend:** how much profit to pay out, and how much to keep for growth.',
      '',
      'The three hang together. A high dividend leaves less for investment, and more must then be borrowed.',
      '',
      '**The aim** is to raise the **wealth of the shareholders**. For one holder this is shares held × market price. The whole firm is worth the market value of its equity and of its debt.',
      `Example: Kaveri Cement has 5,00,000 shares at ${r(CEMENT.price)} and 20,000 debentures quoted at ${r(CEMENT.quote)}. The equity is worth ${r(EQUITY)}, the debt ${r(DEBT)}, and the firm **${r(EQUITY + DEBT)}**.`,
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: more profit, less wealth',
    md: [
      `Vaigai Foods Ltd has 10 lakh shares. It could stop its work on new recipes and save ${r(FOODS.saved)} this year. But without new products it would lose ${r(FOODS.lost)} of cash at the end of each of the ${FOODS.years} years after that. Money is worth 10%. Take the saving as cash at the end of year 1, and ignore tax.`,
      '',
      `**By profit of the year:** plus ${r(FOODS.saved)}, or ${r(PER_SHARE)} a share. The plan looks good.`,
      `**By wealth:** the lost cash is worth ${r(FOODS.lost)} × 2.487 = ${r(FOODS.lost * FOODS.factor)} at the end of year 1. This is ${r(FOODS.lost * FOODS.factor - FOODS.saved)} more than the saving.`,
      'So the plan raises the profit of one year and makes the shareholders poorer.',
      '',
      '**What went wrong?** Profit of one year is blind to later years. A total of all the profits would see them, but it would still miss **when** the cash comes and **how risky** it is.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'table',
    table: {
      caption: 'Two aims side by side',
      head: ['Point', 'Highest profit', 'Highest wealth'],
      rows: [
        ['Measured by', 'Profit in the accounts', 'Market value, or present value of cash'],
        ['Time of the cash', 'Left out', 'Counted, by discounting'],
        ['Risk', 'Left out', 'Counted, by a higher rate for riskier cash'],
        ['View', 'Mostly short', 'Long'],
        ['Clear meaning?', 'No: before or after tax, in total or per share?', 'Yes, though a price also moves with the market'],
        ['Said in its favour', 'Simple; a sign of efficiency; pays for growth', 'Covers dividends, growth, time and risk'],
        ['Said against it', 'Tempts managers to cut quality and care', 'Of little help if managers follow their own ends'],
      ],
    },
  },
  {
    type: 'text',
    md: [
      '**What the finance function does:** it estimates needs, chooses sources, sets the capital structure, judges long-lived assets (capital budgeting), looks after working capital, analyses the statements, plans profit, finds the break-even point, plans for tax, proposes the dividend, and values firms for mergers.',
      '',
      '**Agency.** Owners (the principals) hire managers (the agents). Two things make this hard: managers may **want** something else, and they **know** more than owners do. The costs are:',
      '- **Monitoring:** audits, reports, committees of the board.',
      '- **Bonding:** promises by the managers, such as holding shares for years.',
      '- **Residual loss:** value that is lost in spite of both.',
      '',
      'Pay linked to lasting results, an active board, an audit and the danger of a takeover all help. The aim is the lowest **total** cost, and not perfect control.',
      'There are other clashes too: owners against **lenders** (more risk after the loan is agreed), and a controlling family against **small holders**.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'text',
    md: [
      '**The head of finance (CFO).** Until about the middle of the last century, finance managers mostly raised funds and looked after cash. Then present values came into use, and they began to choose investments. Today the CFO is a partner of the chief executive.',
      '- **Money:** plans needs, raises funds at home and abroad, pays lenders on time, looks after cash.',
      '- **Value:** judges projects, the capital structure and the dividend.',
      '- **Risk:** interest rates, currencies, credit.',
      '- **Trust:** correct accounts, timely news to the market, tax and the law. In India the Companies Act, 2013 counts the CFO among the key managerial personnel.',
      '',
      '**The world outside** keeps changing the task: tougher rivals, new technology, moving rates and currencies, new tax rules, care for nature, and higher standards of fair dealing.',
    ].join('\n'),
  },
  {
    type: 'why',
    md: [
      '**Why the shareholders, and not everyone?**',
      'Workers get wages, lenders get interest, and suppliers get their price. These claims come first and are fixed. The shareholders get what is left.',
      'So a lasting gain for shareholders is possible only after the others have been paid what they were promised. If the firm cheats them, they leave, and the wealth goes too.',
      'This is why the aim is **long-run** wealth, **within the law**.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);
const cards = [
  card('c1', 'Three decisions of finance', 'Investment, financing and dividend.', 'Build a plant? Borrow for it? Pay a dividend this year?', 'Leaving out that working capital is a part of investment.'),
  card('c1', 'Two tasks in one line', 'Raise funds, and put them to good use.', 'A cheap loan that lies in the bank earns less than it costs.', 'Thinking that the job ends when the money has come in.'),
  card('c2', 'Wealth of a shareholder', 'Shares held × market price of a share.', '200 shares at ₹ 450: ₹ 90,000.', 'Using face value or book value.'),
  card('c2', 'Market value of a firm', 'Market value of its equity + market value of its debt.', '₹ 9 crore + ₹ 1.9 crore = ₹ 10.9 crore.', 'Adding the reserves. They are in the share price already.'),
  card('c2', 'Gain in wealth over a year', 'Change in price + dividend, for all the shares held.', 'Up ₹ 20 and a dividend of ₹ 5 on 100 shares: ₹ 2,500.', 'Counting the dividend alone.'),
  card('c3', 'Three things that profit does not show', 'When cash comes, how risky it is, and which “profit” is meant.', '₹ 10 lakh in year 1 and in year 5 look alike in a total.', 'Saying that profit is of no use at all.'),
  card('c3', 'More profit, less for each share', 'If new shares bring in less than the old ones earn, total profit rises and earnings per share fall.', 'Old shares earn ₹ 20 each and new ones ₹ 8.', 'Judging a share issue by the total profit.'),
  card('c3', 'When does an investment add wealth?', 'Only if it earns more than its funds cost.', '9% earned where 13% is wanted: more profit, less wealth.', 'Taking any profit as a gain.'),
  card('c4', 'Order of the first two functions', 'Estimate the need first. Then choose the sources.', 'Two years or twenty? The answer decides between a loan and shares.', 'Taking money because it is on offer.'),
  card('c4', 'Matching time', 'Pay for long-lived assets with long-term funds.', 'A loan for one year should not pay for a dam.', 'Trusting that short loans can always be renewed.'),
  card('c5', 'Agency problem', 'Those who decide are not those who own, and their aims differ.', 'A manager enjoys a costly office, and the owners pay for it.', 'Seeing it only between owners and managers. Lenders and small holders are touched too.'),
  card('c5', 'Three agency costs', 'Monitoring, bonding and residual loss.', 'An audit, a promise to hold shares, a good project turned down.', 'Calling every cost of a business an agency cost.'),
  card('c5', 'Owners against lenders', 'After a loan is agreed, owners may take more risk or pay out cash.', 'Loan terms limit dividends and further debt.', 'Thinking that lenders share in a big success.'),
  card('c6', 'How the finance head’s role grew', 'From raising funds and keeping cash to choosing investments, and then to strategy.', 'Present values came into use around the 1950s.', 'Describing the CFO as a chief bookkeeper.'),
  card('c6', 'CFO in Indian company law', 'One of the key managerial personnel under the Companies Act, 2013.', 'Named beside the chief executive or manager, the company secretary and whole-time directors.', 'Mixing up the CFO with the independent auditor.'),
  card('c7', 'Forces from outside', 'Rivals, technology, interest and exchange rates, tax, nature, ethics.', 'A weaker rupee makes imported parts dearer.', 'Treating them as problems of other departments.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'A company splits each share of ₹ 10 into two shares of ₹ 5. The market price falls from ₹ 600 to ₹ 300 on the same day. What has happened to the wealth of a holder of 100 shares?',
    hints: ['How many shares are held after the split?'],
    working: 'Before: 100 × ₹ 600 = ₹ 60,000. After: 200 × ₹ 300 = ₹ 60,000.',
    explanation: 'Nothing has changed. The holder has twice as many shares at half the price.',
    choices: [
      ['It has halved, as the price has halved', 'Looked at the price without the number of shares.', 'The holder now has 200 shares.', 'key'],
      ['It has doubled, as the number of shares has doubled', 'Looked at the number without the price.', 'Each new share is worth half as much.'],
      ['It cannot be found without the profit', 'Looked for a profit figure.', 'Wealth is shares held × price, and both are known.'],
      'It is the same, as 200 × ₹ 300 is ₹ 60,000',
    ],
  },
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'A company needs a crane for ₹ 80 lakh. It must settle whether the crane pays, and whether to use a loan or its own profit. How many of the three decisions of finance are touched?',
    hints: ['Using own profit means not paying it out.'],
    working: 'The crane: investment. Loan or own funds: financing. Own profit used here cannot be paid out: dividend.',
    explanation: 'All three. Keeping profit for the crane is at once a financing and a dividend decision.',
    choices: [
      ['One, as only the crane is bought', 'Saw the investment alone.', 'The money has to come from somewhere, and this is a decision too.', 'key'],
      ['Two, as no dividend is mentioned', 'Overlooked where own profit comes from.', 'Profit that is kept is profit not paid out.'],
      'All three, as kept profit is not paid out',
      ['None, as a crane is a matter for engineers', 'Kept finance out of a purchase.', 'Engineers say what the crane can do. Finance asks whether it pays.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'complex',
    text: 'A board may choose one of three plans to control its managers. Plan 1 costs ₹ 10 lakh and leaves a loss of ₹ 70 lakh. Plan 2 costs ₹ 30 lakh and leaves ₹ 25 lakh. Plan 3 costs ₹ 60 lakh and leaves ₹ 5 lakh. Which plan is best for the owners?',
    hints: ['Add the cost of control to the loss that remains.'],
    working: 'Plan 1: 10 + 70 = 80. Plan 2: 30 + 25 = 55. Plan 3: 60 + 5 = 65.',
    explanation: 'Plan 2, with a total of ₹ 55 lakh. Going on to Plan 3 costs ₹ 30 lakh more and saves only ₹ 20 lakh.',
    choices: [
      ['Plan 3, as it leaves the smallest loss', 'Looked at the remaining loss alone.', 'The owners pay for the control as well.', 'key'],
      ['Plan 1, as control costs least', 'Looked at the cost of control alone.', 'The loss that remains is the largest here.'],
      'Plan 2, as the total of both is lowest',
      ['None, as every plan leaves some loss', 'Looked for perfect control.', 'Perfect control would cost more than it saves.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'complex',
    text: 'A company reports a profit of ₹ 12 crore after tax. Its owners have ₹ 100 crore in it and could earn 15% elsewhere at the same risk. There is no debt. What do the figures say about the year?',
    hints: ['What would the owners have earned elsewhere?'],
    working: 'Wanted: 15% of ₹ 100 crore = ₹ 15 crore. Earned: ₹ 12 crore. Shortfall: ₹ 3 crore.',
    explanation: 'There is a profit, but ₹ 3 crore less than the owners could have earned elsewhere at the same risk.',
    choices: [
      ['Wealth grew by ₹ 12 crore', 'Took the whole profit as new wealth.', 'The money of the owners has a cost, though the accounts do not show it.', 'key'],
      ['The company made a loss of ₹ 3 crore', 'Mixed up the shortfall and a loss in the accounts.', 'The accounts show a profit. The shortfall is against what the owners could have had.'],
      ['Nothing, as there is no interest to pay', 'Took equity as free of cost.', 'Money without interest still has another use.'],
      'It earned ₹ 3 crore less than owners could want',
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'In the yearly accounts of a listed company a large error is found. The finance head says that a junior prepared the entry. What is right?',
    hints: ['Can the duty to answer for the figures be handed down?'],
    working: 'Tasks can be delegated. Responsibility for the financial statements stays with those who sign and certify them.',
    explanation: 'The finance head still answers for the figures and for the checks that should have caught the error.',
    choices: [
      ['The junior alone answers for it', 'Handed responsibility down with the task.', 'Delegating work does not remove the duty to check it.', 'key'],
      'The finance head still answers for the figures',
      ['Only the auditor answers for it', 'Made the auditor the author of the accounts.', 'The auditor gives an opinion. The company prepares the accounts.'],
      ['Nobody answers, as it was an honest error', 'Took honesty as an end to responsibility.', 'An honest error still has to be corrected, and the checks improved.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: what finance is for'),
  cardsLevel(T, 2, 'Cards: aims, functions, agency'),
  questionLevel(T, 3, 'recognition', 'Which decision, whose work?', 10, 0.8, {
    templateIds: ['F01.which-decision-is-this', 'F01.true-aims-of-financial-management', 'F01.whose-work-is-it', 'F01.match-question-and-function'],
    handwrittenIds: hwIds(T, 2),
  }),
  questionLevel(T, 4, 'practice', 'Wealth in figures', 8, 0.7, {
    templateIds: ['F01.wealth-of-one-shareholder', 'F01.gain-in-wealth-over-a-year', 'F01.market-value-of-a-firm', 'F01.true-of-the-changing-world'],
    handwrittenIds: hwIds(T, 1),
  }),
  questionLevel(T, 5, 'guided', 'Profit against wealth', 8, 0.7, {
    templateIds: ['F01.true-of-profit-and-wealth', 'F01.same-profit-but-not-the-same-wealth', 'F01.more-profit-but-less-for-each-share', 'F01.wealth-of-one-shareholder'],
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Agency', 8, 0.7, { templateIds: ['F01.which-agency-cost-is-this', 'F01.match-conflict-and-remedy', 'F01.where-interests-clash'] }),
  questionLevel(T, 7, 'medium', 'The finance head and the function', 8, 0.7, {
    templateIds: ['F01.three-statements-on-the-finance-head', 'F01.tf-functions-of-finance', 'F01.advice-for-the-finance-head'],
    handwrittenIds: hwIds(T, 5),
  }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 3, 4) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 210 }),
];

const glossary = [
  { term: 'Financial management', definition: 'Raising money for a firm and putting it to good use.' },
  { term: 'Investment decision', definition: 'The choice of assets, long-lived or current, in which money is placed.' },
  { term: 'Financing decision', definition: 'The choice of sources of money and of their mix.' },
  { term: 'Dividend decision', definition: 'The split of profit between payment to owners and money kept in the business.' },
  { term: 'Shareholder wealth', definition: 'The market value of the shares held.' },
  { term: 'Market value of a firm', definition: 'The market value of its equity together with that of its debt.' },
  { term: 'Agency problem', definition: 'The clash that arises when managers who act for owners have aims of their own.' },
  { term: 'Monitoring cost', definition: 'The cost of watching those who act for others, such as an audit.' },
  { term: 'Bonding cost', definition: 'A burden that managers accept to show that they will act for the owners.' },
  { term: 'Residual loss', definition: 'Value lost because some decisions still differ from what owners would want.' },
  { term: 'Chief financial officer', definition: 'The head of finance of a company; CFO for short.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P11',
    unitId: 'P11-M1',
    unitTitle: 'Fundamentals of financial management',
    title: 'Financial management: goals, functions and the finance head',
    summary:
      'The three decisions of finance, wealth and how it is measured, profit against wealth as an aim, the functions of finance, agency and its costs, and the growing role of the chief financial officer in a changing world.',
    theory: true,
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
