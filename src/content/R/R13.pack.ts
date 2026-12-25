/**
 * R13 Foreign exchange market and quotations: the topic pack. Parties and their aims, days of delivery, kinds of quotation,
 * the two sides and the spread, premium and discount, accounts among banks, and the two positions of a bank.
 */
import { closingPositions, premiumOfQuoted, premiumPct, spreadPct, squaring, turned } from '@/engine/markets/quotations';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { twoSides } from './R13.drawing';

const T = 'R13';
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const concepts: Concept[] = [
  { id: 'c1', title: 'Who deals, and why', oneLiner: 'Customers, banks, brokers, the central bank: payment, hedging, speculation and arbitrage.', links: ['c4', 'c8'] },
  { id: 'c2', title: 'Days of delivery', oneLiner: 'Cash today, tom on the next working day, spot on the second, forward later.', links: ['c6'] },
  { id: 'c3', title: 'Direct and indirect quotations', oneLiner: 'So many units of one currency for one unit of another, and how to turn this round.', links: ['c4'] },
  { id: 'c4', title: 'Bid, ask and the side of the customer', oneLiner: 'The bank buys low and sells high. The customer always has the other side.', links: ['c3', 'c5'] },
  { id: 'c5', title: 'The spread and the margin of the bank', oneLiner: 'What a deal costs, in rupees and in per cent.', links: ['c4'] },
  { id: 'c6', title: 'Premium and discount', oneLiner: 'The gap between forward and spot, turned into per cent a year.', links: ['c2', 'c3'] },
  { id: 'c7', title: 'Nostro, vostro and loro accounts', oneLiner: 'Ours with you, yours with us, theirs with you.', links: ['c8'] },
  { id: 'c8', title: 'Exchange position and cash position', oneLiner: 'The first shows the risk of the rate, the second the money for payments.', links: ['c7', 'c1'] },
];

// ---------------------------------------------------------------- the worked examples

export const SPOT = { bid: 92.3, ask: 92.55 };
export const LATER = { bid: 92.95, ask: 93.25 };
export const ROUND = turned(SPOT, 100);
export const SPREAD = spreadPct(SPOT);
export const PREMIUM = [premiumPct(SPOT.bid, LATER.bid, 3), premiumPct(SPOT.ask, LATER.ask, 3)];
export const DISCOUNT = premiumOfQuoted(SPOT.ask, LATER.ask, 3);

export const OPEN = { position: 50_000, cash: 1_20_000 };
export const DAY = [
  { amount: 80_000, position: 1, cash: 1 },
  { amount: 60_000, position: -1, cash: -1 },
  { amount: 90_000, position: 1, cash: 0 },
  { amount: 1_50_000, position: -1, cash: 0 },
  { amount: 40_000, position: -1, cash: 0 },
  { amount: 70_000, position: 0, cash: -1 },
] as const;
export const END = closingPositions(OPEN, DAY);
export const TARGET = { position: 20_000, cash: 1_00_000 };
export const DEALS = squaring(END, TARGET);

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c4',
    difficulty: 'easy',
    text: 'A bank quotes ₹ per £: bid 121.4000, ask 121.9000. An importer needs £ 20,000. What does the importer pay?',
    conventions: ['The quotation gives the rupees for one pound. Bid and ask are the rates of the bank.'],
    hints: ['Does the bank buy or sell pounds here?'],
    working: 'The bank sells pounds, and it sells at the ask: 20,000 × 121.90.',
    explanation: '₹ 24,38,000. The importer buys, the bank sells, and the bank sells high.',
    choices: [
      ['₹ 24,28,000', 'Took the bid.', 'At the bid the bank buys pounds. The importer wants to have some.', 'key'],
      '₹ 24,38,000',
      ['₹ 24,33,000', 'Took the average of both rates.', 'No customer deals at the middle rate.'],
      ['₹ 24,48,000', 'Added the spread to the ask.', 'The ask is the full price.'],
    ],
  },
  {
    conceptId: 'c8',
    difficulty: 'medium',
    text: 'A bank buys an export bill for US $ 50,000 today. The bill will be paid abroad in a month. What changes today?',
    hints: ['Is a rate fixed today? Does a dollar reach the account in New York today?'],
    working: 'The exporter is paid in rupees at today’s rate, so US $ 50,000 is bought. The nostro account gets them in a month.',
    explanation: 'Only the exchange position rises. From today, the bank bears the risk that the dollar falls.',
    choices: [
      ['Both positions rise, as the bank has bought and paid for the dollars', 'Took the purchase for a receipt.', 'The bank has paid in rupees. The dollars are still on their way.', 'key'],
      ['Only the cash position rises, as a bill is as good as money', 'Turned the two positions round.', 'The balance in New York does not move before the bill is paid.'],
      'Only the exchange position rises, as the rate is fixed but no dollar has come in',
      ['Nothing changes until the bill is paid, as it may still be dishonoured', 'Waited for the money.', 'The rate is fixed today, and this is what the exchange position counts.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**A market without a hall**',
      'Currencies are traded by banks, brokers and customers who are linked by screens and telephones, from Asia to Europe and America. In April 2025, currencies worth about US $ 9.5 trillion changed hands each day. Payments for goods are a small part of this.',
      '- **Customers** (exporters, importers, travellers, funds) need a currency or want to fix a rate. In India they deal with an **authorised dealer**, mostly a bank.',
      '- **Banks** are market makers. They quote two rates, buy and sell on their own account, and pass on what they do not want to keep.',
      '- **Brokers** bring two banks together for a commission. They carry no risk of the rate.',
      '- The **central bank** may buy or sell to calm the market. If it sells dollars, it holds the rupee up.',
      '',
      'The aim of a deal is payment, **hedging** (a known sum is protected), **speculation** (a risk is taken on a view) or **arbitrage** (a gap between known prices is used).',
      '',
      '**When is delivery?** **Cash** or ready: today. **Tom**: the next working day. **Spot**: the second working day, on which banks are open in both places. **Forward**: any later day, at a rate that is fixed now. A rate on the screen is a spot rate if nothing else is said.',
      '',
      '**What does a quotation say?** “₹ per US $ 92.30” means 92.30 rupees for one dollar. The dollar is the **base** currency, the rupee the **quoted** one. For somebody in India this is a **direct** quotation: home money for a unit of foreign money. In New York it is an **indirect** one. An **American** quotation gives US dollars for one unit of another currency, a **European** one gives another currency for one US dollar.',
    ].join('\n'),
  },
  { type: 'diagram', svg: twoSides, alt: 'A line of prices in rupees for one US dollar. At the bid of 92.30 the bank buys, and a customer who sells dollars gets this rate. At the ask of 92.55 the bank sells, and a customer who buys dollars pays this rate. The gap between them, 0.25, is the spread.' },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'steps',
    title: 'Five steps from a quotation to an answer',
    steps: [
      { title: 'Name the base currency', md: 'It is the one that stands after “per”. Bid and ask are about **this** currency.' },
      { title: 'Ask what the bank does', md: '**The bank buys low and sells high.** An exporter sells dollars, so the bank buys: bid. An importer buys dollars, so the bank sells: ask.' },
      { title: 'Turn the quotation round if you must', md: 'Divide 1 (or 100) by both rates. The **ask gives the new bid**, and the bid gives the new ask. The bid stays the smaller figure.' },
      { title: 'Relate the spread to the ask', md: 'Spread % = (ask − bid) ÷ ask × 100. It is what a customer loses who buys and at once sells back. Some papers divide by the bid or by the middle rate, so follow the question. It is wide for rare currencies, small sums, distant dates and unsteady days.' },
      { title: 'Turn a premium into a yearly rate', md: 'Premium % a year = (forward − spot) ÷ spot × 12 ÷ months × 100. Above nil, the base currency is at a **premium**, below nil at a **discount**. For the quoted currency, divide by the **forward** rate instead.' },
    ],
  },
  {
    type: 'example',
    title: 'Worked example: four questions to one quotation',
    md: [
      'Meru Bank quotes ₹ per US $: bid 92.3000, ask 92.5500 for spot delivery, and bid 92.9500, ask 93.2500 for delivery in three months.',
      '',
      '**1. An exporter sells US $ 40,000 spot.** The bank buys: 40,000 × 92.30 = **₹ 36,92,000**.',
      '**2. How wide is the spot spread?** 0.25 ÷ 92.55 = **0.27%**. The forward spread of 0.30 is wider.',
      '**3. What does the bank quote in US $ per ₹ 100?** 100 ÷ 92.55 = **1.0805** bid, and 100 ÷ 92.30 = **1.0834** ask.',
      '**4. At which premium is the dollar?** For exporters: 0.65 ÷ 92.30 × 4 = **2.82%** a year. For importers: 0.70 ÷ 92.55 × 4 = **3.03%** a year. Seen from the rupee, the second one is a discount of 0.70 ÷ 93.25 × 4 = 3.00%.',
      '',
      'If a bank adds a **margin** of its own for customers, it takes it off the market bid and puts it on the market ask. Both times it works against the customer.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: the day of a dealer',
    md: [
      '**Accounts.** To pay in New York, an Indian bank keeps dollars there. It calls this its **nostro** account: ours with you. For the bank in New York it is a **vostro** account: yours with us. If two banks speak of the account of a third one, it is a **loro** account.',
      '',
      '**Two positions.** The **exchange position** counts each deal on the day its **rate is fixed**, for whatever date. Overbought (long) gains if the currency rises, oversold (short) loses. The **cash position** is the balance of the nostro account, and changes when **money moves**.',
      '',
      'Meru Bank starts overbought by US $ 50,000, with US $ 1,20,000 in New York. The table shows the day. In the evening it is **oversold by US $ 30,000** and has **US $ 70,000** in the account.',
      '',
      'The rules of the bank ask for US $ 1,00,000 in the account and an overbought position of US $ 20,000.',
      '**1. Account first:** buy US $ 30,000 for value today. The exchange position rises to nil.',
      '**2. Risk second:** buy US $ 20,000 forward. The account does not move.',
    ].join('\n'),
    table: {
      caption: 'Meru Bank, deals of the day (US $)',
      head: ['Deal', 'Exchange position', 'Nostro account'],
      rows: [
        ['Opening', '50,000', '1,20,000'],
        ['Received by wire for exporters', '+80,000', '+80,000'],
        ['Sent by wire for importers', '−60,000', '−60,000'],
        ['Export bills bought, paid abroad next month', '+90,000', '—'],
        ['Sold forward to importers', '−1,50,000', '—'],
        ['Drafts sold, not yet presented', '−40,000', '—'],
        ['Drafts of last week, paid abroad today', '—', '−70,000'],
        ['**Close**', '**−30,000**', '**70,000**'],
      ],
    },
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'why',
    md: [
      '**Why does a bank need two positions and not just one?**',
      'Because it can fail in two ways. It can lose money when the rate moves, and it can stand without dollars when a bill is presented.',
      'Say a bank has sold US $ 1,00,000 to an importer today and has bought the same sum forward from an exporter. Its exchange position is square: whatever the dollar does, both rates are fixed. But the importer’s dollars leave New York today, and the exporter’s dollars come in three months. Without a balance or a loan, the account is overdrawn.',
      'The other way round, an account full of dollars says nothing of the risk. If the same dollars have been sold forward, a fall of the dollar does no harm.',
      'So a dealer first asks: “What can I pay?” Then: “What do I lose if the rate moves by one rupee?” The first question is answered by the nostro account, the second by the exchange position.',
    ].join('\n'),
  },
];

const card = cardMaker(T);
const cards = [
  card('c1', 'Hedging, speculation, arbitrage in currencies', 'Hedging protects a known sum. Speculation opens a risk on a view. Arbitrage uses a gap between prices that are known at once.', 'An exporter sells next month’s dollars forward: hedging.', 'Calling a deal without any sum behind it a hedge.'),
  card('c1', 'Market maker and broker', 'A market maker quotes bid and ask and deals on its own account. A broker only brings two sides together for a commission.', 'A bank that buys US $ 1 lakh now holds the risk of the rate.', 'Thinking that a broker owns the currency.'),
  card('c1', 'How a central bank holds its currency up', 'It sells foreign currency from its reserves and takes in home currency.', 'Dollars sold, rupees taken in: the rupee is steadied.', 'Saying that it buys dollars for this.'),
  card('c2', 'Cash, tom and spot delivery', 'Cash: today. Tom: the next working day. Spot: the second working day, open in both places.', 'Deal on Friday, spot delivery on Tuesday.', 'Counting Saturday and Sunday.'),
  card('c2', 'Rate for value today if the currency is at a premium', 'Spot rate less the gap from tom to spot, less the gap from cash to tom.', '92.30 − 0.02 − 0.01 = 92.27.', 'Adding the gaps although a later day costs more.'),
  card('c3', 'Direct and indirect quotation', 'Direct: home currency for a fixed amount of foreign money. Indirect: foreign currency for a fixed amount of home money.', 'In India ₹ per US $ is direct, US $ per ₹ 100 is indirect.', 'Forgetting that the same rate is the other kind in the other country.'),
  card('c3', 'Base currency and quoted currency', 'The base currency is the one of which a unit is priced. The quoted currency is the price.', '₹ per €: the euro is the base.', 'Taking bid and ask for rates of the quoted currency.'),
  card('c3', 'American and European quotation', 'American: US dollars for one unit of another currency. European: another currency for one US dollar.', 'US $ per £ is American, ¥ per US $ is European.', 'Going by the place where the bank sits.'),
  card('c3', 'How to turn a two-way quotation round', 'New bid = 1 ÷ old ask. New ask = 1 ÷ old bid.', '92.30 and 92.55 become 1.0805 and 1.0834 for ₹ 100.', 'Leaving bid and ask on their old sides.'),
  card('c4', 'Which rate does a customer get?', 'Selling the base currency: the bid. Buying it: the ask. The bank buys low and sells high.', 'An exporter gets the bid, an importer pays the ask.', 'Letting the customer’s wish decide.'),
  card('c4', 'Which of several banks is best?', 'For a seller the one with the highest bid, for a buyer the one with the lowest ask, charges counted in.', 'A bank can be best for exporters and worst for importers.', 'Looking at the narrowest spread only.'),
  card('c5', 'Spread in per cent', '(Ask − bid) ÷ ask × 100. The loss of a customer who buys and sells back at once.', '0.25 ÷ 92.55 = 0.27%.', 'Reading the rupees of the spread as per cent.'),
  card('c5', 'When is a spread wide?', 'For currencies that are seldom traded, small sums, bank notes, distant dates and unsteady days.', 'Notes for travellers: 2% to 3%.', 'Taking it for a fee that is the same for all.'),
  card('c5', 'Rate for a customer with a margin of the bank', 'Market bid × (1 − margin) for a seller, market ask × (1 + margin) for a buyer.', 'Ask 92.55, margin 0.2%: 92.7351.', 'Starting from the wrong side of the market.'),
  card('c6', 'Forward premium in per cent a year', '(Forward − spot) ÷ spot × 12 ÷ months × 100. Below nil it is a discount.', '92.30 to 92.95 in 3 months: 2.82%.', 'Giving the figure for three months as a yearly one.'),
  card('c6', 'Premium of the dollar and discount of the rupee', 'The same gap. For the dollar it is divided by the spot rate in ₹ per US $, for the rupee by the forward rate.', '3.03% against 3.00%.', 'Taking both for equal in an exact answer.'),
  card('c7', 'Nostro, vostro and loro account', 'Nostro: ours with you. Vostro: yours with us. Loro: theirs with you, the account of a third bank.', 'The dollars of an Indian bank in New York: its nostro account.', 'Forgetting that the same account has another name for the other bank.'),
  card('c8', 'Exchange position of a bank', 'All that has been bought less all that has been sold in a currency, counted when the rate is fixed.', 'Bought forward for June: it counts today.', 'Waiting until the money moves.'),
  card('c8', 'Cash position of a bank', 'The balances of its accounts abroad. They change when money comes in or goes out.', 'A draft counts when it is presented and paid.', 'Taking it for the risk of the rate.'),
  card('c8', 'Overbought and oversold', 'Overbought (long): more bought than sold, gains if the currency rises. Oversold (short): the reverse.', 'Oversold by US $ 30,000: a rise of ₹ 1 costs ₹ 30,000.', 'Mixing up long and short.'),
  card('c8', 'How to reach a target for both positions', 'First a deal for value today that puts the account right. Then a forward deal for the rest of the exchange position.', 'Buy 30,000 for today, then 20,000 forward.', 'Forgetting that the first deal also moves the exchange position.'),
];

const written: WrittenQuestion[] = [
  {
    conceptId: 'c3',
    difficulty: 'easy',
    text: 'In a year, the rate moves from ₹ 90 to ₹ 93 for one US dollar. What has happened?',
    hints: ['How many rupees does a dollar cost now?'],
    working: 'A dollar costs ₹ 3 more: 3 ÷ 90 = 3.33%. A rupee brings less: 90 ÷ 93 − 1 = −3.23%.',
    explanation: 'The dollar has gained 3.33% and the rupee has lost 3.23%. The gap is the same, but the base is not.',
    choices: [
      ['The rupee has gained 3.33% and the dollar has lost 3.23%', 'Read the higher figure as a stronger rupee.', 'More rupees are needed for the same dollar.', 'key'],
      ['The dollar has gained 3.33% and the rupee has lost 3.33%', 'Used one base for both.', 'The loss of the rupee is measured from what a rupee brought before.'],
      'The dollar has gained 3.33% and the rupee has lost 3.23%',
      ['The dollar has gained 3.23% and the rupee has lost 3.33%', 'Exchanged the two bases.', '3 ÷ 90 belongs to the dollar.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'Palar Bank quotes ₹ per €: bid 104.2000, ask 104.6000. A software house gets € 50,000 and pays € 20,000 for licences on the same day. How many rupees more does it have if it sets the two off against each other, instead of selling and buying the full sums?',
    conventions: ['The quotation gives the rupees for one euro. Bid and ask are the rates of the bank.'],
    hints: ['Which part need not go through the bank at all?'],
    working: 'Set off: 30,000 × 104.20 = 31,26,000. Two deals: 50,000 × 104.20 − 20,000 × 104.60 = 52,10,000 − 20,92,000 = 31,18,000.',
    explanation: '₹ 8,000. This is the spread of ₹ 0.40 on the € 20,000 that need not be sold and bought.',
    choices: [
      ['Nothing, as the same € 30,000 is left over', 'Overlooked the spread.', 'Euros sold at 104.20 are bought back at 104.60.', 'key'],
      '₹ 8,000',
      ['₹ 12,000', 'Reckoned the spread on the euros that are left over.', 'They are sold once in both cases.'],
      ['₹ 20,000', 'Reckoned the spread on the whole receipt.', 'Only the euros that are both sold and bought cost the spread.'],
    ],
  },
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'On Thursday an importer buys euros for spot delivery. Friday is a holiday in Paris, but not in India. Saturday and Sunday are closed in both places. When do the euros arrive?',
    hints: ['Count only the days on which both places are open.'],
    working: 'Friday does not count. Monday is the first common working day, Tuesday the second.',
    explanation: 'On Tuesday. A holiday in one of the two places is enough to move the delivery.',
    choices: [
      ['On Monday, as Friday and Monday are working days in India', 'Looked at one place only.', 'Euros are paid in Paris, and Paris is closed on Friday.', 'key'],
      ['On Saturday, two days after the deal', 'Counted calendar days.', 'Weekends do not count.'],
      'On Tuesday, the second day on which both places are open',
      ['On Wednesday, as a holiday puts the delivery off by two days', 'Made the holiday count twice.', 'It is left out of the count, and no more.'],
    ],
  },
  {
    conceptId: 'c8',
    difficulty: 'complex',
    text: 'A bank is overbought by US $ 80,000. Its nostro account shows US $ 20,000. It must have US $ 70,000 in the account and a square exchange position. Which deals does it need?',
    conventions: ['A deal for value today changes both positions, a forward deal changes the exchange position only.'],
    hints: ['Begin with the account.', 'What is the exchange position after the first deal?'],
    working: 'Account: 70,000 − 20,000 = buy 50,000 for value today. Exchange position: 80,000 + 50,000 = 1,30,000 overbought. Sell 1,30,000 forward.',
    explanation: 'Buy US $ 50,000 for value today and sell US $ 1,30,000 forward. The purchase for the account adds to the risk, so more has to be sold forward.',
    choices: [
      ['Buy US $ 50,000 for value today and sell US $ 80,000 forward', 'Left the first deal out of the exchange position.', 'After the purchase, the bank is overbought by US $ 1,30,000.', 'key'],
      ['Sell US $ 80,000 for value today and buy US $ 50,000 forward', 'Began with the exchange position.', 'The account would be overdrawn by US $ 60,000.'],
      'Buy US $ 50,000 for value today and sell US $ 1,30,000 forward',
      ['Buy US $ 50,000 for value today and sell US $ 30,000 forward', 'Took the purchase off the position.', 'A purchase raises an overbought position.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'Spot, ₹ per US $: bid 92.0000, ask 92.2000. Forward for six months: bid 93.3800, ask 93.7000. An exporter can sell dollars forward, an importer can buy them forward. Which statement is right?',
    conventions: ['Relate the premium to the spot rate of the same side. Take six months as half a year, without compounding. Bid and ask are the rates of the bank.'],
    hints: ['The exporter compares bid with bid, the importer ask with ask.'],
    working: 'Exporter: 1.38 ÷ 92.00 × 2 = 3.00%. Importer: 1.50 ÷ 92.20 × 2 = 3.25%.',
    explanation: 'The exporter gains a premium of 3.00% a year, the importer pays 3.25%. The gap between the two is the wider forward spread, which stays with the bank.',
    choices: [
      'The exporter gets 3.00% a year on top of the spot rate, the importer pays 3.25%',
      ['Both have a premium of 3.00% a year, as it is one and the same dollar', 'Overlooked the two sides.', 'The importer deals at the ask, spot and forward.', 'key'],
      ['The exporter gets 3.25% a year on top of the spot rate, the importer pays 3.00%', 'Exchanged the sides.', 'The bank buys at the bid. The exporter has the lower rate.'],
      ['The exporter gets 1.50% a year on top of the spot rate, the importer pays 1.63%', 'Left the figures for half a year.', 'Multiply by 12 ÷ 6.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

const ladder = [
  lessonLevel(T, 1, 'Lesson: two rates and two positions'),
  cardsLevel(T, 2, 'Cards: words of the dealing room'),
  questionLevel(T, 3, 'recognition', 'Who, when and what kind?', 10, 0.8, { templateIds: ['R13.aim-of-the-deal', 'R13.match-terms-of-the-market', 'R13.direct-or-indirect', 'R13.nostro-vostro-or-loro', 'R13.tf-quotations'] }),
  questionLevel(T, 4, 'practice', 'Bid or ask?', 10, 0.7, { templateIds: ['R13.rupees-of-one-deal', 'R13.spread-in-per-cent', 'R13.premium-in-per-cent-a-year', 'R13.day-of-delivery'], handwrittenIds: hwIds(T, 1) }),
  questionLevel(T, 5, 'guided', 'Several deals, several banks', 8, 0.7, { templateIds: ['R13.receipt-and-payment-in-two-currencies', 'R13.best-of-three-banks', 'R13.quotation-turned-round', 'R13.rate-with-the-margin-of-the-bank'], handwrittenIds: hwIds(T, 2) }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Delivery and forward premium', 10, 0.7, { templateIds: ['R13.highest-premium-of-three-dates', 'R13.rate-for-value-today', 'R13.three-statements-on-premium-and-discount', 'R13.true-of-the-market'], handwrittenIds: hwIds(T, 3) }),
  questionLevel(T, 7, 'medium', 'The two positions of a bank', 10, 0.7, { templateIds: ['R13.what-the-deal-changes', 'R13.exchange-position-at-the-close', 'R13.nostro-balance-at-the-close', 'R13.three-statements-on-positions'] }),
  questionLevel(T, 8, 'complex', 'Dealers, targets and slips', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 4, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 230 }),
];

const glossary = [
  { term: 'Foreign exchange market', definition: 'The network of banks, brokers and customers in which one currency is changed into another.' },
  { term: 'Authorised dealer', definition: 'A bank or other firm that the Reserve Bank allows to deal in foreign exchange with customers.' },
  { term: 'Base currency', definition: 'The currency of which one unit (or 100 units) is priced in a quotation.' },
  { term: 'Quoted currency', definition: 'The currency in which the price is given. Also called counter or term currency.' },
  { term: 'Direct quotation', definition: 'Home currency for a fixed amount of foreign money.' },
  { term: 'Indirect quotation', definition: 'Foreign currency for a fixed amount of home money.' },
  { term: 'American quotation', definition: 'US dollars for one unit of another currency. The European form gives another currency for one US dollar.' },
  { term: 'Bid', definition: 'The rate at which the bank buys the base currency.' },
  { term: 'Ask', definition: 'The rate at which the bank sells the base currency. Also called offer.' },
  { term: 'Spread', definition: 'The gap between ask and bid. It pays for the work and the risk of the bank.' },
  { term: 'Spot delivery', definition: 'Exchange of the two currencies on the second working day after the deal.' },
  { term: 'Tom delivery', definition: 'Exchange on the next working day. Cash or ready delivery is on the day of the deal.' },
  { term: 'Forward premium', definition: 'A currency costs more for later delivery than for spot delivery. If it costs less, it is at a discount.' },
  { term: 'Nostro account', definition: 'The account of a bank with a bank abroad, in foreign currency: “ours with you”.' },
  { term: 'Vostro account', definition: 'The account that a bank abroad keeps with the bank at home: “yours with us”.' },
  { term: 'Loro account', definition: 'The account of a third bank, of which two other banks speak: “theirs with you”.' },
  { term: 'Exchange position', definition: 'Purchases less sales of a currency by a bank, counted from the day on which the rate is fixed.' },
  { term: 'Cash position', definition: 'The balances of a bank in its nostro accounts.' },
  { term: 'Overbought', definition: 'More bought than sold in a currency, also called long. The reverse is oversold, or short.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P14',
    unitId: 'P14-M15',
    unitTitle: 'Foreign exchange market',
    title: 'Foreign exchange market and quotations',
    summary: 'Who deals in currencies and why, cash, tom, spot and forward delivery, direct and indirect quotations, bid, ask and spread, premium and discount in per cent a year, nostro, vostro and loro accounts, and the exchange and cash position of a bank through a whole day.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
