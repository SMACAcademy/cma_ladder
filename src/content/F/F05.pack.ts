/** F05 Alternative investment funds, and the rules of SEBI: the topic pack, a theory topic. */
import { formatRupees as r } from '@/engine/math/money';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';

const T = 'F05';

const concepts: Concept[] = [
  { id: 'c1', title: 'A private pool of money', oneLiner: 'An AIF collects money by private placement and invests it by a stated policy.', links: ['c2', 'c3'] },
  { id: 'c2', title: 'Three categories', oneLiner: 'I: favoured fields. II: the rest. III: complex trading, often with debt.', links: ['c1', 'c4'] },
  { id: 'c3', title: 'Conditions for a fund', oneLiner: 'Least size, least sums, most investors, time, spread, and the manager’s own stake.', links: ['c1', 'c6'] },
  { id: 'c4', title: 'Angel, venture, private equity', oneLiner: 'Three kinds of owners’ money, for three ages of a firm.', links: ['c2', 'c6'] },
  { id: 'c5', title: 'Hedge funds', oneLiner: 'Short sales, arbitrage, events and debt. The name does not promise safety.', links: ['c2', 'c6'] },
  { id: 'c6', title: 'Fees, hurdle and carry', oneLiner: 'Investors get money back and a hurdle first. Then the manager shares.', links: ['c4', 'c3'] },
  { id: 'c7', title: 'SEBI: aims and powers', oneLiner: 'Protect, develop, regulate: by making rules, applying them and deciding cases.', links: ['c8', 'c1'] },
  { id: 'c8', title: 'Which rules for what?', oneLiner: 'Issue, listing, takeover, insider trading, funds: each has regulations of its own.', links: ['c7', 'c2'] },
];

// ---------------------------------------------------------------- the worked example

/** A fund wound up after five years, in ₹ crore. */
export const FUND = { paid: 100, back: 210, years: 5, hurdle: 8, carry: 20 };
export const HURDLE = (FUND.paid * FUND.hurdle * FUND.years) / 100;
export const ABOVE = FUND.back - FUND.paid - HURDLE;
export const CARRY = (ABOVE * FUND.carry) / 100;
export const INVESTORS = FUND.back - CARRY;
/** A short sale: 1,000 shares sold at ₹ 500 and bought back at ₹ 440, with ₹ 5 a share for the lender. */
export const SHORT = { n: 1000, sold: 500, back: 440, fee: 5 };
export const SHORT_GAIN = SHORT.n * (SHORT.sold - SHORT.back - SHORT.fee);

const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'easy',
    text: 'A private equity fund buys large stakes in grown companies and does not borrow for it. In which category of alternative investment funds is it?',
    hints: ['Is its field specially favoured? Does it trade with debt?'],
    working: 'No favoured field such as start-ups or infrastructure, so not I. No complex trading with debt, so not III.',
    explanation: 'Category II takes the funds that fit neither of the other two, private equity among them.',
    choices: [
      ['Category I', 'Mixed it up with venture capital.', 'Category I is for favoured fields, such as young firms or infrastructure.', 'key'],
      'Category II',
      ['Category III', 'Mixed it up with a hedge fund.', 'Category III uses complex strategies and often debt.'],
      ['None, as it buys whole companies', 'Took the size of a stake for the test.', 'Private equity funds are alternative investment funds.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: 'SEBI has sent its observations on the draft offer document of a company, and the issue opens. After a year the shares have lost half their price. Who answers for this loss?',
    hints: ['What does SEBI look at when it reads an offer document?'],
    working: 'SEBI looks at disclosure. It does not judge price or prospects. If the document was true, the risk of a fall belongs to the buyer.',
    explanation: 'If nothing was hidden, the buyers bear the loss. SEBI’s observations are no promise of a gain.',
    choices: [
      ['SEBI, as it has read the document', 'Took a check of disclosure for a guarantee.', 'SEBI does not judge whether the price is good.', 'key'],
      ['The stock exchange, as it listed the shares', 'Took listing for a guarantee.', 'Listing opens a market and promises no price.'],
      ['The other holders, who sold too early', 'Looked for somebody to blame.', 'Holders may sell when they like.'],
      'The buyers, if the document was true and full',
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      'Mutual funds are open to everybody. An **alternative investment fund (AIF)** is the opposite: a **private pool**. It takes large sums from a limited number of investors, Indian or foreign, and invests them by a stated policy. It must be registered with SEBI and may not turn to the public.',
      'Family trusts, trusts for employees and funds with regulations of their own, such as mutual funds, are left out.',
      '',
      '**Three categories**',
      '- **Category I:** fields that are good for the economy or for society. Venture capital, angel, small-firm, infrastructure and social impact funds.',
      '- **Category II:** funds that fit neither of the others. Private equity and debt funds. No borrowing in order to invest.',
      '- **Category III:** complex trading, with derivatives and often with debt. Hedge funds.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'table',
    table: {
      caption: 'Usual conditions (rules in force in December 2026)',
      head: ['Point', 'Category I and II', 'Category III'],
      rows: [
        ['Corpus of a scheme, at least', '₹ 20 crore', '₹ 20 crore'],
        ['From each investor, at least', '₹ 1 crore', '₹ 1 crore'],
        ['Investors in a scheme, at most', '1,000', '1,000'],
        ['Form', 'Close-ended, three years or more', 'Open-ended or close-ended'],
        ['In one company, at most', '25% of investable funds', '10% of investable funds'],
        ['Manager’s own stake: the lower of', '2.5% of corpus or ₹ 5 crore', '5% of corpus or ₹ 10 crore'],
        ['Borrowing', 'Only for short gaps', 'Allowed within limits'],
      ],
    },
  },
  {
    type: 'text',
    md: [
      'There are exceptions. **Accredited investors** are persons or bodies whose income, wealth or holding of securities has been checked and certified under the rules of SEBI. They may put in less and are not counted among the 1,000. Employees and directors of the fund or its manager may start with ₹ 25 lakh. Social impact funds may be smaller.',
      '',
      '**Three kinds of owners’ money**',
      '- **Angels** back an idea. Since September 2025 an angel fund may take money from accredited investors only. It needs five of them before its first close, puts ₹ 10 lakh to ₹ 25 crore into one start-up, and each deal needs at least two of them.',
      '- **Venture capital** builds up young firms, pays in stages and sits on their boards. Most of them fail, and a few pay for all.',
      '- **Private equity** buys large stakes in grown firms, improves them and sells after some years.',
      'All three earn mostly at the **exit**, when the stake is listed or sold.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: who gets what at the end?',
    md: [
      `Investors paid ₹ ${FUND.paid} crore into a fund. After ${FUND.years} years it is wound up with ₹ ${FUND.back} crore. The hurdle is ${FUND.hurdle}% a year, simple. Above it the manager gets ${FUND.carry}% as **carried interest**, or carry.`,
      '',
      `1. Money back: ₹ ${FUND.paid} crore`,
      `2. Hurdle: ₹ ${FUND.paid} crore × ${FUND.hurdle}% × ${FUND.years} = ₹ ${HURDLE} crore`,
      `3. Left above it: ${FUND.back} − ${FUND.paid} − ${HURDLE} = ₹ ${ABOVE} crore`,
      `4. Carry: ${FUND.carry}% × ₹ ${ABOVE} crore = **₹ ${CARRY} crore**`,
      '',
      `The investors receive ₹ ${INVESTORS} crore in all. Many funds also let the manager “catch up” on the hurdle part. So always read how the shares are worked out.`,
    ].join('\n'),
  },
  {
    type: 'text',
    md: [
      '**Hedge funds** may gain in falling markets as well. Their usual ways:',
      '- **Selling short:** borrow shares, sell them, buy them back later.',
      '- **Arbitrage:** buy where a thing is cheap and sell where it is dear, at the same time.',
      '- **Trading on an event:** a merger, a split, a rescue.',
      '- **Leverage:** borrow in order to hold more.',
      `Example of a short sale: ${SHORT.n.toLocaleString('en-IN')} shares are sold at ₹ ${SHORT.sold} and bought back at ₹ ${SHORT.back}. The lender gets ₹ ${SHORT.fee} a share. Gain: 1,000 × (500 − 440 − 5) = **${r(SHORT_GAIN)}**. Had the price risen to ₹ 700, the loss would have been ₹ 2,05,000. A price has no ceiling, and so the loss has none.`,
    ].join('\n'),
  },
  {
    type: 'text',
    md: [
      '**SEBI**, the Securities and Exchange Board of India, was set up in 1988 and got its powers by the SEBI Act, 1992. Its three aims: **protect** investors, **develop** the market, **regulate** it. It works in three ways:',
      '- It **makes rules**: regulations and circulars.',
      '- It **carries them out**: registers, inspects, inquires.',
      '- It **decides cases**: bars, fines, takes back gains. Appeals go to the Securities Appellate Tribunal.',
      '',
      '**Which regulations for what?** Issue of capital and disclosure: raising money. Listing obligations: what a listed company has to tell. Takeovers: buying a large stake. Insider trading: using secret facts. Mutual funds and alternative funds: pools of money.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'why',
    md: [
      '**Why must the manager put in own money?**',
      'A manager with fees alone gains if the fund does well and loses nothing if it fails. That invites reckless bets.',
      'With own money at risk, a bad bet hurts the manager as well. The rule asks for a real investment, since giving up a fee would not have the same effect.',
      'It is the same thought as in the agency problem of a company.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);
const cards = [
  card('c1', 'Alternative investment fund (AIF)', 'A registered, private pool that invests by a stated policy.', '₹ 60 crore from 40 persons for start-ups.', 'Taking it for a mutual fund.'),
  card('c1', 'Private placement', 'An offer to a limited circle by a memorandum, not to the public.', 'No newspaper advertisement.', 'Thinking that private means without rules.'),
  card('c2', 'Category I', 'Fields favoured for society or the economy.', 'Start-ups, small firms, infrastructure, social impact.', 'Placing private equity here.'),
  card('c2', 'Category II', 'Funds that fit neither I nor III. No borrowing in order to invest.', 'Private equity, debt funds.', 'Placing venture capital here.'),
  card('c2', 'Category III', 'Complex trading, with derivatives and often with debt.', 'Hedge funds.', 'Thinking that it must be close-ended.'),
  card('c3', 'Three numbers for a scheme', '₹ 20 crore corpus, ₹ 1 crore from each investor, 1,000 investors.', 'Rules in December 2026, with exceptions.', 'Taking ₹ 1 crore as a ceiling. It is a minimum.'),
  card('c3', 'Limit for one company', 'Category I and II: 25% of investable funds. Category III: 10%.', '₹ 200 crore investable: ₹ 50 crore or ₹ 20 crore.', 'Taking the percentage of the whole corpus.'),
  card('c3', 'Continuing interest', 'Money that the manager or sponsor keeps in the fund.', 'Category II, ₹ 100 crore: ₹ 2.5 crore.', 'Taking the higher of percentage and fixed sum.'),
  card('c4', 'Angel, venture, private equity', 'Idea, young firm, grown firm.', '₹ 40 lakh for a first model; ₹ 900 crore for a hospital chain.', 'Expecting interest from any of them.'),
  card('c4', 'Money in stages', 'The next sum comes only if a goal is reached.', '₹ 2 crore now, ₹ 5 crore at 10,000 customers.', 'Taking the goal for a guarantee.'),
  card('c4', 'Exit', 'The sale that turns a stake into money.', 'Listing, sale to another firm or fund.', 'Waiting for dividends of a young firm.'),
  card('c5', 'Selling short', 'Sell borrowed shares, buy them back later.', 'Sold at ₹ 500, bought at ₹ 440: ₹ 60 less costs.', 'Thinking that the loss is limited to the price.'),
  card('c5', 'Leverage', 'Borrowed money makes gains and losses larger.', 'Own ₹ 50 crore, loans ₹ 150 crore: a fall of 25% wipes out the own money.', 'Looking only at the good year.'),
  card('c6', 'Hurdle and carry', 'Money back first, then the hurdle, then the manager’s share of the rest.', '210 − 100 − 40 = 70, and 20% of it is 14.', 'Taking the carry on the whole gain.'),
  card('c6', 'Multiple and return a year', 'Return a year = multiple ^ (1/years) − 1.', '1.44 times in two years: 20% a year.', 'Dividing the gain by the years.'),
  card('c7', 'Three aims of SEBI', 'Protect investors, develop the market, regulate it.', 'Set up in 1988, legal powers in 1992.', 'Expecting it to hold up prices.'),
  card('c7', 'Three ways of working', 'Making rules, carrying them out, deciding cases.', 'A regulation, an inspection, a fine.', 'Thinking that its orders are final. There is a tribunal.'),
  card('c8', 'Issue rules and listing rules', 'Raising money, or informing the market afterwards.', 'A rights issue; results of a quarter.', 'Exchanging the two.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'A fund sells 2,000 borrowed shares at ₹ 250 and must buy them back at ₹ 310. What is the result, apart from costs?',
    hints: ['Did the price move in the way that the fund hoped for?'],
    working: '2,000 × (₹ 250 − ₹ 310) = −₹ 1,20,000.',
    explanation: 'A loss of ₹ 1,20,000. A short seller loses when the price rises.',
    choices: [
      ['A gain of ₹ 1,20,000', 'Took the view of a buyer.', 'The fund sold first at the lower price.', 'key'],
      ['A loss of ₹ 6,20,000', 'Left out what was received for the sale.', '₹ 5,00,000 had come in from the sale.'],
      'A loss of ₹ 1,20,000',
      ['Nothing, as the shares were borrowed', 'Thought that borrowing shares takes away the risk.', 'They have to be bought and given back.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'Fund P turned ₹ 10 crore into ₹ 20 crore in three years. Fund Q turned ₹ 10 crore into ₹ 25 crore in six years. Which had the higher return a year?',
    hints: ['Find the yearly growth factor of each.'],
    working: 'P: 2 ^ (1/3) = 1.26, or 26% a year. Q: 2.5 ^ (1/6) = 1.165, or 16.5% a year.',
    explanation: 'Fund P, with about 26% a year against about 16.5%. A higher multiple may simply have taken longer.',
    choices: [
      ['Q, as 2.5 times is more than twice', 'Compared the multiples alone.', 'Q took twice as long.', 'key'],
      'P, with about 26% against 16.5% a year',
      ['Q, with 25% against 33% a year', 'Shared the gain over the years, and then took the lower figure.', 'By this rough way P would lead as well.'],
      ['Neither, as both began with ₹ 10 crore', 'Took the starting sum for the test.', 'The end value and the time decide.'],
    ],
  },
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'Which of these may offer its units to the public in a newspaper?',
    hints: ['Which of them is not a private pool?'],
    working: 'Venture capital, private equity and hedge funds are alternative investment funds, which raise money by private placement.',
    explanation: 'A scheme of a mutual fund is open to the public. The other three are private pools.',
    choices: [
      ['A venture capital fund', 'Took a favoured field for an open door.', 'It is in Category I, but still private.', 'key'],
      ['A private equity fund', 'Overlooked that it is an alternative fund.', 'It raises money by private placement.'],
      'A scheme of a mutual fund',
      ['A hedge fund', 'Overlooked that it is an alternative fund.', 'It raises money by private placement.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'complex',
    text: 'A Category II fund has a corpus of ₹ 320 crore, of which ₹ 20 crore are kept for expenses. It is no special fund. By the rules of December 2026, what are the least own stake of the manager and the most for one company?',
    hints: ['Own stake: the lower of 2.5% of the corpus and ₹ 5 crore.', 'One company: 25% of the investable funds.'],
    working: 'Own stake: 2.5% of ₹ 320 crore = ₹ 8 crore, but ₹ 5 crore is lower. One company: 25% × (320 − 20) = ₹ 75 crore.',
    explanation: 'The manager keeps at least ₹ 5 crore in the fund, and one company gets at most ₹ 75 crore.',
    choices: [
      ['₹ 8 crore and ₹ 75 crore', 'Took the higher figure for the own stake.', 'The lower of the two counts.', 'key'],
      ['₹ 5 crore and ₹ 80 crore', 'Took 25% of the whole corpus.', 'Money for expenses is not investable.'],
      '₹ 5 crore and ₹ 75 crore',
      ['₹ 8 crore and ₹ 80 crore', 'Made both slips.', 'The lower figure counts, and expenses come off first.'],
    ],
  },
  {
    conceptId: 'c8',
    difficulty: 'medium',
    text: 'A person buys shares of a listed company on the market until the stake reaches 27%, and then takes control. Which regulations of SEBI speak to this first of all?',
    hints: ['Who has to be given a chance to sell when control changes?'],
    working: 'Reaching a large stake with control calls for an open offer to the other holders. This is the field of the takeover regulations.',
    explanation: 'The regulations on substantial acquisition of shares and takeovers. The other holders must get an offer.',
    choices: [
      ['Those on issue of capital', 'Thought that new money is raised.', 'The company issues nothing here. Old shares change hands.', 'key'],
      'Those on large purchases and takeovers',
      ['Those on buy-back of securities', 'Took the buyer for the company itself.', 'In a buy-back a company purchases its own shares.'],
      ['Those on alternative funds', 'Took one buyer for a pool.', 'No fund is mentioned.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: private pools and their regulator'),
  cardsLevel(T, 2, 'Cards: funds, rules, SEBI'),
  questionLevel(T, 3, 'recognition', 'Which category, which power?', 10, 0.8, {
    templateIds: ['F05.which-category-of-fund', 'F05.true-of-alternative-funds', 'F05.match-regulations-and-subject', 'F05.which-power-does-sebi-use', 'F05.match-fund-and-mark'],
    handwrittenIds: hwIds(T, 3),
  }),
  questionLevel(T, 4, 'practice', 'First figures', 8, 0.7, { templateIds: ['F05.most-for-one-company', 'F05.gain-from-selling-short', 'F05.what-is-left-to-invest-after-fees', 'F05.own-stake-of-the-manager'], handwrittenIds: hwIds(T, 1) }),
  questionLevel(T, 5, 'guided', 'Conditions for a fund', 8, 0.7, { templateIds: ['F05.three-statements-on-conditions', 'F05.does-this-scheme-keep-the-rules', 'F05.own-stake-of-the-manager'] }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Which fund, which strategy?', 8, 0.7, { templateIds: ['F05.which-fund-would-do-this', 'F05.which-strategy-is-this', 'F05.yearly-return-from-a-multiple', 'F05.cases-of-young-firms'] }),
  questionLevel(T, 7, 'medium', 'SEBI and its rules', 8, 0.7, { templateIds: ['F05.true-of-sebi', 'F05.which-regulations-apply', 'F05.cases-for-sebi', 'F05.tf-alternative-and-mutual-funds'], handwrittenIds: hwIds(T, 5) }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 2, 4) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 210 }),
];

const glossary = [
  { term: 'Alternative investment fund', definition: 'A registered private pool of money that invests by a stated policy; AIF for short.' },
  { term: 'Corpus', definition: 'The total sum that investors have promised to a fund.' },
  { term: 'Investable funds', definition: 'The corpus less what is expected to go for the running of the fund.' },
  { term: 'Accredited investor', definition: 'A person or body whose income, wealth or holding of securities has been checked and certified under the rules of SEBI.' },
  { term: 'Venture capital', definition: 'Owners’ money for young firms with new ideas and high risk.' },
  { term: 'Private equity', definition: 'Owners’ money for large stakes in grown firms, mostly unlisted.' },
  { term: 'Hedge fund', definition: 'A fund that uses long and short positions, derivatives and often borrowed money.' },
  { term: 'Short sale', definition: 'The sale of borrowed securities, to be bought back later.' },
  { term: 'Arbitrage', definition: 'A purchase and a sale at the same time that use two prices for the same or a closely tied thing.' },
  { term: 'Hurdle rate', definition: 'The return that investors get before the manager shares in the gain.' },
  { term: 'Carried interest', definition: 'The manager’s share of the gain above the hurdle.' },
  { term: 'Securities Appellate Tribunal', definition: 'The body that hears appeals against orders of SEBI.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P11',
    unitId: 'P11-M2',
    unitTitle: 'Institutions and instruments in financial markets',
    title: 'Alternative investment funds, and the rules of SEBI',
    summary:
      'Private pools of money: their three categories and conditions, angel, venture capital, private equity and hedge funds, how gains are shared with the manager, and the aims, powers and main regulations of SEBI.',
    theory: true,
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
