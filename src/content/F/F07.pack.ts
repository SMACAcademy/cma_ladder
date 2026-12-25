/** F07 Trading, depositories, insider trading and credit rating: the topic pack, a theory topic. */
import { formatRupees as r } from '@/engine/math/money';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';

const T = 'F07';

const concepts: Concept[] = [
  { id: 'c1', title: 'From the trade to settlement', oneLiner: 'Order, trade, clearing, settlement. In India one working day later: T+1.', links: ['c2', 'c4'] },
  { id: 'c2', title: 'Clearing: netting and guarantee', oneLiner: 'The clearing corporation is the other side to everyone and sets off trades.', links: ['c1', 'c4'] },
  { id: 'c3', title: 'Demat and remat', oneLiner: 'Paper becomes entries, or entries become paper. The rights stay the same.', links: ['c4', 'c1'] },
  { id: 'c4', title: 'Depository, participant, owner', oneLiner: 'The depository is registered. The beneficial owner has the rights.', links: ['c3', 'c2'] },
  { id: 'c5', title: 'What is insider trading?', oneLiner: 'Trading with facts that are not public and would move the price.', links: ['c6', 'c7'] },
  { id: 'c6', title: 'Safeguards and penalties', oneLiner: 'Closed window, need to know, digital record, trading plan, heavy penalties.', links: ['c5', 'c4'] },
  { id: 'c7', title: 'Credit rating and its symbols', oneLiner: 'An opinion on whether a debt will be paid in time, from AAA to D.', links: ['c8', 'c5'] },
  { id: 'c8', title: 'Use and limits of ratings', oneLiner: 'No advice, no guarantee, paid for by the issuer, and open to change.', links: ['c7', 'c6'] },
];

// ---------------------------------------------------------------- the worked examples

/** Trades of one broker in one share on one day. */
export const NET = { bought: 3000, buyAt: 400, sold: 1800, sellAt: 405 };
export const TO_PAY = NET.bought * NET.buyAt - NET.sold * NET.sellAt;
/** An insider who sells before bad news. */
export const LEAK = { shares: 10_000, sold: 250, after: 190 };
export const AVOIDED = LEAK.shares * (LEAK.sold - LEAK.after);

const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'Shares are bought on a Friday. Monday and Tuesday are ordinary working days. When does the buyer get them under T+1?',
    hints: ['Which day is the first working day after Friday?'],
    working: 'Friday is T. Saturday and Sunday do not count. The first working day after it is Monday.',
    explanation: 'On Monday. T+1 means one working day after the trade.',
    choices: [
      ['On Saturday', 'Counted a day on which the market is closed.', 'Only working days count.', 'key'],
      ['On Tuesday', 'Counted two working days.', 'This would be T+2, the cycle of earlier years.'],
      'On Monday',
      ['On Friday', 'Settled on the day of the trade.', 'This would be T+0, which is optional and open only for some shares.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'A waiter hears two directors talk about a merger that is not public. The waiter buys shares of the company next morning. Is this insider trading?',
    hints: ['Does the rule ask for a post in the company, or for what a person knows?'],
    working: 'The merger is not public and would move the price. Whoever is in possession of such information is an insider.',
    explanation: 'Yes. It does not matter that the waiter has no post in the company and heard the news by chance.',
    choices: [
      ['No, as the waiter is not on the staff', 'Took a post in the company for the test.', 'Possession of the information is enough.', 'key'],
      ['No, as the news was heard by chance', 'Took intent for the test.', 'How a person comes to know it does not matter.'],
      ['Yes, but only if the merger fails', 'Tied it to the result.', 'What counts is what was known at the time of the trade.'],
      'Yes, as the facts were secret and mattered',
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      'You tap “buy” and see the shares in your account the next day. In between, several bodies have done their work.',
      '- **Order:** your broker places it on the exchange. There the best buying price meets the best selling price.',
      '- **Trade:** the bargain is struck. Its price stands, whatever happens later.',
      '- **Clearing:** the **clearing corporation** works out who owes what. It steps in as the buyer to every seller and the seller to every buyer.',
      '- **Settlement:** shares and money change hands.',
      '',
      '**Rolling settlement** means that the trades of each day are settled a fixed number of working days later. In India this is **T+1**: one working day after the trade. For some shares there is also an optional cycle on the same day, T+0 (position in December 2026).',
      '',
      'If a seller does not deliver, the clearing corporation gets the missing shares at an **auction**, and the seller bears the cost. It protects itself by **margins** from both sides and by a fund.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'example',
    title: 'Worked example: what netting saves',
    md: [
      `Clients of a broker buy ${NET.bought.toLocaleString('en-IN')} shares at ₹ ${NET.buyAt} and sell ${NET.sold.toLocaleString('en-IN')} of the same share at ₹ ${NET.sellAt} on one day.`,
      '',
      `1. Purchases: 3,000 × ₹ 400 = ${r(NET.bought * NET.buyAt)}`,
      `2. Sales: 1,800 × ₹ 405 = ${r(NET.sold * NET.sellAt)}`,
      `3. The broker pays the difference: **${r(TO_PAY)}**`,
      `4. The broker gets the difference in shares: 3,000 − 1,800 = **1,200 shares**`,
      '',
      `Without netting, ${r(NET.bought * NET.buyAt + NET.sold * NET.sellAt)} and 4,800 shares would have to move.`,
    ].join('\n'),
  },
  {
    type: 'text',
    md: [
      '**Depositories**',
      'Shares used to be paper. Certificates were lost, forged and slow to transfer. Since the Depositories Act, 1996, securities can be held as entries. India has two **depositories**, NSDL and CDSL. You reach them through a **depository participant**, often a bank or a broker.',
      '- **Demat** turns paper into entries. The holder gives the certificates and a request to the participant. The company’s registrar checks them and confirms. The certificates are cancelled and the account is credited.',
      '- **Remat** turns entries back into paper. It is rare, as shares of a listed company can as a rule be transferred only in demat form.',
      '- The **ISIN** is the number of a security, not of an account.',
      '',
      'In the register of the company the depository stands as **registered owner**, for the sake of easy transfer alone. You are the **beneficial owner**, with votes, dividends and risk.',
    ].join('\n'),
  },
  {
    type: 'text',
    md: [
      '**Insider trading**',
      'An **insider** is a connected person, or anyone at all who has **unpublished price sensitive information**. Such information is not generally available and would probably move the price: results, dividends, mergers, a change in capital, a default. An insider may neither **trade** nor **pass it on** without a legitimate purpose.',
      '',
      '**Safeguards in a listed company** (SEBI’s regulations of 2015, position in December 2026)',
      '- **Trading window:** closed for staff with access from the end of the quarter until 48 hours after the results.',
      '- **Need to know,** and a **digital record** of everybody who was told.',
      '- **No opposite trade** by such staff within six months.',
      '- **Trading plan:** published in advance. Trading may start 120 days later.',
      '',
      `**What is the gain?** An officer sells ${LEAK.shares.toLocaleString('en-IN')} shares at ₹ ${LEAK.sold} before bad news. Afterwards they stand at ₹ ${LEAK.after}. The loss avoided is 10,000 × ₹ 60 = **${r(AVOIDED)}**. The penalty may go up to ₹ 25 crore or three times the profit, whichever is higher, and is at least ₹ 10 lakh.`,
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'table',
    table: {
      caption: 'Rating symbols for long-term debt',
      head: ['Symbol', 'What it says', 'Class'],
      rows: [
        ['AAA', 'Highest safety', 'Investment'],
        ['AA', 'High safety', 'Investment'],
        ['A', 'Adequate safety', 'Investment'],
        ['BBB', 'Moderate safety', 'Investment'],
        ['BB', 'Moderate risk of default', 'Speculative'],
        ['B', 'High risk of default', 'Speculative'],
        ['C', 'Very high risk of default', 'Speculative'],
        ['D', 'In default, or soon expected to be', 'Default'],
      ],
    },
  },
  {
    type: 'text',
    md: [
      'A plus or a minus ranks within a class, so AA− is above A+. Debt of up to one year has symbols of its own: A1, A2, A3, A4 and D.',
      '',
      '**How a rating comes about**',
      'The issuer asks for it and pays for it. Analysts study the accounts, the business, the industry and the management. They meet the managers. A **rating committee** decides. The issuer is told and may ask for a review with new facts. After that the agency watches the debt to the end and may raise or lower the grade.',
      '',
      '**What it is good for:** buyers save work, and a strong issuer pays less interest.',
      '',
      '**What it is not**',
      '- It is no advice to buy, hold or sell, and no guarantee.',
      '- It says nothing on whether the price is fair, or whether market rates will rise.',
      '- It is not free of doubt: the issuer pays, the grade may come too late, and past facts may mislead.',
      '',
      'Agencies are registered with SEBI, but SEBI takes no part in the grades. Well-known ones are CRISIL, ICRA, CARE, India Ratings and Acuité.',
    ].join('\n'),
  },
  {
    type: 'why',
    md: [
      '**Why does the law bar insider trading, if both sides agreed to the price?**',
      'The other side agreed without knowing what the insider knew. It was a bargain with marked cards.',
      'If this were allowed, outsiders would expect to lose. They would stay away, or pay less for every share.',
      'Then all companies would find it harder to raise money. The rule protects the market, and not only the one who sold.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);
const cards = [
  card('c1', 'T+1', 'Settlement one working day after the trade.', 'Bought on Friday, settled on Monday.', 'Counting weekends and holidays.'),
  card('c1', 'Rolling settlement', 'The trades of each day are settled apart, a fixed number of days later.', 'Trades of Tuesday: Wednesday.', 'Collecting the trades of a week.'),
  card('c1', 'Trade and settlement', 'The trade fixes the price. Settlement carries it out.', 'A fall of the price overnight changes nothing.', 'Expecting to pay the price of the next day.'),
  card('c2', 'Clearing corporation', 'Becomes the buyer to every seller and the seller to every buyer.', 'You need not know who sold.', 'Taking it for the exchange itself.'),
  card('c2', 'Netting', 'Purchases and sales are set off, and only the difference moves.', '3,000 bought and 1,800 sold: 1,200 shares.', 'Using one price for both sides.'),
  card('c2', 'Auction of missing shares', 'Shares not delivered are bought elsewhere at the cost of the seller.', '50 shares missing, ₹ 30 dearer: ₹ 1,500.', 'Letting the buyer bear it.'),
  card('c3', 'Demat', 'Certificates become entries in an account.', 'Request form, certificates, check by the registrar, credit.', 'Thinking that the rights change.'),
  card('c3', 'Remat', 'Entries become certificates again.', 'A holder asks for paper.', 'Exchanging the two words.'),
  card('c3', 'ISIN', 'The number of a security.', 'All equity shares of one company have the same one.', 'Taking it for the account number.'),
  card('c4', 'Registered and beneficial owner', 'The depository is in the register. The holder has votes, dividends and risk.', '80 lakh shares in the name of the depository.', 'Letting the depository vote.'),
  card('c4', 'Depository participant', 'The agent through which holders reach the depository.', 'A bank or a broker.', 'Taking it for the owner of the shares.'),
  card('c5', 'Unpublished price sensitive information', 'Not generally available, and likely to move the price.', 'Results before they are out; a secret merger.', 'Including gossip about the canteen.'),
  card('c5', 'Insider', 'A connected person, or anyone who has such information.', 'A director, an auditor, a waiter who overheard it.', 'Thinking only of directors.'),
  card('c5', 'Passing it on', 'Telling a secret without a legitimate purpose is barred too.', 'A hint to a cousin.', 'Thinking that only trading counts.'),
  card('c6', 'Trading window', 'Closed from the end of the quarter until 48 hours after the results.', 'Results on Monday evening: open from Wednesday evening.', 'Trading minutes after the news.'),
  card('c7', 'AAA to D', 'From the highest safety down to default.', 'BBB is the last investment grade.', 'Placing BB on the safe side.'),
  card('c7', 'Plus and minus', 'They rank within one class.', 'AA− is above A+.', 'Reading them as a forecast.'),
  card('c8', 'What a rating is not', 'No advice, no guarantee, no view on the price.', 'An AAA bond falls when market rates rise.', 'Buying a share because the bonds are rated AAA.'),
  card('c8', 'Issuer pays', 'The one who is judged pays the judge.', 'Rules on disclosure guard against kind grades.', 'Thinking that buyers pay.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'complex',
    text: 'On one day a broker’s clients buy 4,000 shares at ₹ 300 and sell 4,000 of the same shares at ₹ 296. What has the broker to settle with the clearing corporation, apart from charges?',
    hints: ['Set off the shares, and then the money.'],
    working: 'Shares: 4,000 − 4,000 = 0. Money: 4,000 × ₹ 300 − 4,000 × ₹ 296 = 4,000 × ₹ 4 = ₹ 16,000 to pay.',
    explanation: 'No shares move, but the broker pays ₹ 16,000.',
    choices: [
      ['Nothing at all', 'Looked at the shares alone.', 'The prices differ, so money is left over.', 'key'],
      ['4,000 shares and ₹ 12,00,000', 'Left out the sales.', 'The sales are set off.'],
      'No shares, and ₹ 16,000 to pay',
      ['No shares, and ₹ 16,000 to receive', 'Turned the difference round.', 'The clients paid more than they received.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'A company declares a dividend. Lakshmi holds 300 of its shares in a demat account with a bank as participant. To whom does the dividend belong?',
    hints: ['Who is the beneficial owner?'],
    working: 'The depository is registered owner for transfers. The bank is only an agent. The rights belong to the beneficial owner.',
    explanation: 'To Lakshmi. The names of the beneficial owners are passed to the company, which pays them.',
    choices: [
      ['To the depository, as registered owner', 'Took the register for the right.', 'It is registered for the sake of transfer alone.', 'key'],
      ['To the bank, which keeps the account', 'Took the agent for the owner.', 'A participant only serves the holder.'],
      ['To the clearing corporation', 'Mixed up settling and owning.', 'Its work ended with the settlement.'],
      'To Lakshmi, the beneficial owner',
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'The results of the quarter to 30 June are published on 28 July at 6 in the evening. A director with access to the figures wants to buy shares and holds no other secret. From when on is this possible in December 2026’s rules at the earliest?',
    hints: ['When does the window close, and how long after the news does it stay closed?'],
    working: 'The window closes at the end of the quarter and opens 48 hours after the results: 28 July, 6 p.m. + 48 hours = 30 July, 6 p.m.',
    explanation: 'From 30 July, 6 in the evening. The public needs time to take in the news.',
    choices: [
      ['From 28 July, 6 in the evening', 'Opened the window with the news.', '48 hours have to pass.', 'key'],
      'From 30 July, 6 in the evening',
      ['From 1 July, as the quarter is over', 'Took the end of the quarter for the end of the bar.', 'The window closes on that day. The figures are still secret.'],
      ['From 25 November, 120 days later', 'Mixed it up with the trading plan.', 'The 120 days are for trades under a plan.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'easy',
    text: 'Order these grades from the safest to the weakest: BBB+, A−, AA−, BB+.',
    hints: ['First the letters, then the signs.'],
    working: 'Classes: AA above A above BBB above BB. The signs matter only within a class.',
    explanation: 'AA−, A−, BBB+, BB+.',
    choices: [
      ['BBB+, BB+, AA−, A−', 'Sorted by the signs first.', 'A plus does not lift a grade above the next class.', 'key'],
      'AA−, A−, BBB+, BB+',
      ['A−, AA−, BB+, BBB+', 'Thought that fewer letters are better.', 'Within each letter, more letters mean a better grade.'],
      ['BBB+, AA−, A−, BB+', 'Counted the letters.', 'AA and A stand above BBB.'],
    ],
  },
  {
    conceptId: 'c8',
    difficulty: 'medium',
    text: 'A fund holds an AAA bond with nine years to run. Market rates rise by 2 points, and the price of the bond falls by 12%. The rating stays AAA. Was the rating wrong?',
    hints: ['Which risk does the grade measure?'],
    working: 'The grade speaks of payment in time. The fall came from the market rate, which the grade does not cover.',
    explanation: 'No. The bond is as safe to be paid as before. The fund has met with the risk of interest rates.',
    choices: [
      ['Yes, as AAA bonds may not lose value', 'Took safety of payment for a steady price.', 'Prices of all bonds fall when rates rise.', 'key'],
      ['Yes, it had to be lowered to BBB', 'Tied the grade to the price.', 'The grade changes only if payment has become less sure.'],
      'No, as it does not cover market rates',
      ['No, as ratings hold for one year only', 'Invented a time limit.', 'The agency watches the bond for its whole life.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: after the click on “buy”'),
  cardsLevel(T, 2, 'Cards: settlement, demat, insiders, ratings'),
  questionLevel(T, 3, 'recognition', 'Who, what, which symbol?', 10, 0.8, {
    templateIds: ['F07.match-party-and-role', 'F07.which-rating-symbol-fits', 'F07.which-safeguard-is-this', 'F07.true-of-demat'],
    handwrittenIds: hwIds(T, 4),
  }),
  questionLevel(T, 4, 'practice', 'First figures', 8, 0.7, { templateIds: ['F07.on-which-day-is-the-trade-settled', 'F07.money-to-pay-after-netting', 'F07.cost-of-shares-not-delivered'] }),
  questionLevel(T, 5, 'guided', 'Clearing and demat', 8, 0.7, { templateIds: ['F07.three-statements-on-clearing', 'F07.who-does-this-step', 'F07.cost-of-shares-not-delivered'], handwrittenIds: hwIds(T, 2) }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Inside information', 8, 0.7, { templateIds: ['F07.is-this-inside-information', 'F07.loss-that-an-insider-avoided', 'F07.cases-of-insiders', 'F07.which-safeguard-is-this'] }),
  questionLevel(T, 7, 'medium', 'Ratings', 8, 0.7, { templateIds: ['F07.tf-credit-rating', 'F07.yearly-saving-from-a-better-rating', 'F07.cases-of-ratings', 'F07.yield-that-makes-up-for-default'], handwrittenIds: hwIds(T, 5) }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 1, 3) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 210 }),
];

const glossary = [
  { term: 'Settlement', definition: 'The exchange of securities and money after a trade.' },
  { term: 'Clearing corporation', definition: 'The body that stands between buyers and sellers, nets their trades and answers for settlement.' },
  { term: 'Margin', definition: 'Money or securities put up as a safeguard that a trade will be carried out.' },
  { term: 'Netting', definition: 'Setting off what is owed against what is due, so that only the difference moves.' },
  { term: 'Depository', definition: 'A body that keeps securities in electronic records.' },
  { term: 'Depository participant', definition: 'An agent of a depository that opens and serves the accounts of holders.' },
  { term: 'Demat', definition: 'The change from paper certificates to entries in an account; short for dematerialisation.' },
  { term: 'Beneficial owner', definition: 'The person to whom the rights and the risks of a security belong.' },
  { term: 'Insider', definition: 'A connected person, or anyone in possession of unpublished price sensitive information.' },
  { term: 'Trading window', definition: 'The time in which staff with access to secrets are allowed to trade in the shares of their company.' },
  { term: 'Credit rating', definition: 'An opinion of an agency on whether a debt will be paid in full and in time.' },
  { term: 'Investment grade', definition: 'The grades from AAA to BBB.' },
  { term: 'Surveillance', definition: 'The watch that a rating agency keeps on a debt after the first grade.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P11',
    unitId: 'P11-M2',
    unitTitle: 'Institutions and instruments in financial markets',
    title: 'Trading, depositories, insider trading and credit rating',
    summary:
      'What happens after a trade: clearing, netting and settlement at T+1; demat accounts and who owns the shares in them; what insider trading is and how it is held back; what a credit rating says and what it does not.',
    theory: true,
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
