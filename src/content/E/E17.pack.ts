/**
 * E17 Money: types, features and functions: the topic pack. One invented hill market runs through the lesson.
 * Bank credit is E25's subject, and the central bank's control of money is E18's and E26's.
 */
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Card, Concept, Difficulty, LessonBlock, McqQuestion, OptionId } from '../types';

const T = 'E17';

const card = (n: number, conceptId: string, front: string, back: string, example: string, usualMistake: string): Card => ({
  id: `${T}.card.${String(n).padStart(2, '0')}`,
  conceptId,
  front,
  back,
  example,
  usualMistake,
});

/** The right option is a bare text; a wrong one carries its mistake and the reason. */
type Option = string | readonly [text: string, mistake: string, why: string, key?: 'key'];

function mcq(id: string, conceptId: string, difficulty: Difficulty, text: string, options: readonly Option[], hint: string, working: string, explanation: string, conventions: string[] = []): McqQuestion {
  const letters: OptionId[] = ['a', 'b', 'c', 'd'];
  const right = options.findIndex((o) => typeof o === 'string');
  return {
    id,
    templateId: id.startsWith('hw') ? 'hw' : 'lesson',
    topicId: T,
    conceptId,
    kind: 'mcq',
    difficulty,
    marks: 1,
    prompt: { text },
    conventions,
    hints: [hint],
    working: [{ title: 'Working', text: working }],
    explanation,
    options: options.map((o, i) => ({ id: letters[i] as OptionId, text: typeof o === 'string' ? o : o[0] })),
    answer: letters[right] as OptionId,
    errors: options.flatMap((o, i) =>
      typeof o === 'string' ? [] : [{ value: letters[i] as OptionId, mistake: o[1], why: o[2], ...(o[3] === 'key' ? { key: true as const } : {}) }],
    ),
  };
}
const hw = (n: number) => `hw:${T}:${String(n).padStart(2, '0')}`;


const concepts: Concept[] = [
  { id: 'c10', title: 'Barter and its difficulties', oneLiner: 'Barter fails when wants do not match, goods spoil or cannot be divided, and there is no common measure.', links: ['c1', 'c11'] },
  { id: 'c11', title: 'Four types of money', oneLiner: 'Commodity, fiat, fiduciary and commercial bank money differ in where their value comes from.', links: ['c10', 'c12'] },
  { id: 'c1', title: 'Functions and qualities of money', oneLiner: 'Primary: exchange and measure. Secondary: store, deferred payment, transfer. Contingent: the rest. Good money is accepted by all and lasts.', links: ['c10', 'c12'] },
  { id: 'c12', title: 'Supply and value of money', oneLiner: 'M1, M2 and M3 measure the money supply; the value of money is what it buys, 1 ÷ P.', links: ['c11', 'c3'] },
  { id: 'c3', title: 'Fisher’s quantity theory', oneLiner: 'MV = PT: with V and T constant, prices move in proportion to the money supply.', links: ['c4', 'c12'] },
  { id: 'c4', title: 'The Cambridge cash balance equation', oneLiner: 'M = kPY: people keep a share k of money income as cash, and k is the inverse of velocity.', links: ['c3', 'c5'] },
  { id: 'c5', title: 'Keynes on money', oneLiner: 'People hold cash for transactions, precaution and speculation, and money acts on prices through interest.', links: ['c4', 'c3'] },
  { id: 'c13', title: 'Inflation and its causes', oneLiner: 'Inflation is a lasting rise in the general price level, pulled up by demand or pushed up by cost.', links: ['c12', 'c3'] },
];

const lessonChecks: McqQuestion[] = [
  mcq('lesson:E17:01', 'c11', 'easy', 'A shop must by law accept a ₹ 100 note, though the paper costs very little. Which type of money is the note?',
    ['Fiat money',
      ['Commodity money', 'Took the paper for the source of value.', 'The paper is worth almost nothing. Commodity money has a worth of its own.', 'key'],
      ['Fiduciary money', 'Took a legal duty for trust.', 'Fiduciary money may be refused. This note may not.'],
      ['Commercial bank money', 'Thought of the bank where notes are drawn.', 'Commercial bank money is created by loans and exists as deposits.']],
    'Why does the shop accept it?', 'The law obliges the shop to accept it, so it is legal tender.', 'Money that has value by order of the government is fiat money.'),
  mcq('lesson:E17:02', 'c3', 'medium', 'Money in circulation doubles. The velocity of money and the volume of transactions do not change. What does Fisher’s equation say about the value of money?',
    [['It doubles', 'Gave the change in prices.', 'Prices double. The value of money is the inverse of the price level.', 'key'],
      ['It stays the same', 'Thought that more money leaves its value alone.', 'With V and T constant, all of the change falls on prices.'],
      'It is halved',
      ['It falls to one-fourth', 'Applied the change twice.', 'Prices double once, so each rupee buys half as much.']],
    'First find the change in P. Then turn it over.', 'MV = PT, so P doubles. The value of money is 1 ÷ P, so it is halved.', 'Twice the money for the same transactions doubles prices, and each rupee then buys half as much.'),
];

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**A market without money**',
      'In an old hill market, Leela brings pots and wants salt. The salt seller does not want pots. This is the first trouble of **barter**, the exchange of goods for goods: wants must match on both sides.',
      'There are four more. The tomato grower cannot save up, because tomatoes rot. The owner of a cow cannot give half a cow. Nobody can say how many pots a blanket is worth, as there is no common measure. And a promise to pay with a goat next year leads to a quarrel over what the goat is worth by then.',
      'Money solves all five at once.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'Four types of money',
      head: ['Type', 'Where its value comes from', 'Example'],
      rows: [
        ['Commodity money', 'The good itself', 'Gold coins, shells, spices'],
        ['Fiat money', 'An order of the government: it is legal tender', 'Notes and coins'],
        ['Fiduciary money', 'Trust that it will be accepted; no law compels anyone', 'Cheques, drafts'],
        ['Commercial bank money', 'Loans that banks give beyond the currency they hold', 'Deposits created by lending'],
      ],
    },
  },
  {
    type: 'text',
    md: [
      '**What money does**',
      [
        '• **Primary functions:** medium of exchange and measure of value.',
        '• **Secondary functions:** store of value, standard of deferred payments and transfer of money.',
        '• **Contingent functions:** measuring and distributing the national income, helping buyers and firms to balance at the margin, serving as the basis of credit, and giving wealth its most liquid form.',
      ].join('\n'),
      '',
      '**What makes good money**',
      'Leela’s neighbours once tried to pay in salt. It melted in the rain and was heavy to carry. Good money is **generally acceptable**, **durable**, **portable**, **divisible** into small sums, **uniform**, so that one unit is as good as another, **hard to forge** and **limited in supply**, or it would lose its value.',
      '',
      '**How much money there is**',
      'The money supply is currency plus the deposits that people can use. **M1** is currency, demand deposits and other deposits with the Reserve Bank. **M2** adds the time part of savings deposits, certificates of deposit and term deposits up to one year. **M3** adds longer term deposits and the borrowings of banks, and is the usual measure of broad money. These are the Reserve Bank’s newer measures, also written NM1, NM2 and NM3. In the older set, M2 was M1 plus savings deposits with post offices, and M3 was M1 plus all time deposits with banks.',
    ].join('\n'),
  },
  { type: 'check', question: lessonChecks[0] as McqQuestion },
  {
    type: 'steps',
    title: 'Worked example: money, prices and the value of money',
    steps: [
      { title: 'Fisher’s equation', md: 'MV = PT. In an imaginary economy M is ₹ 6,000 crore, V is 5 and T is 1,500 crore. So P = 30,000 ÷ 1,500 = ₹ 20.' },
      { title: 'More money', md: 'M rises to ₹ 9,000 crore. Fisher takes V and T as constant, since the economy is assumed to be at full employment. P = 45,000 ÷ 1,500 = ₹ 30. Money rose by half and so did prices.' },
      { title: 'Value of money', md: 'The value of money is 1 ÷ P. It goes from 1/20 to 1/30, so a rupee now buys two-thirds of what it bought before.' },
      { title: 'The Cambridge version', md: 'M = kPY, where k is the share of money income PY that people keep as cash. If V is 5, then k = 1 ÷ 5 = 0.20. The more people hold, the slower money moves.' },
      { title: 'What critics say', md: 'Fisher’s equation is always true, so it does not show how money raises prices. It counts money used for transactions only, and full employment is rare.' },
    ],
  },
  {
    type: 'why',
    md: [
      '**Why Keynes looked at interest first**',
      'Keynes said that people hold cash for three reasons: day-to-day **transactions**, **precaution** against the unexpected, and **speculation** on the prices of bonds. When the money supply rises, there is more cash than people want to hold, and the rate of interest falls. Cheaper loans raise investment, jobs, income and demand, and only then do prices rise.',
      'So in this version money acts on prices through the rate of interest, not directly.',
    ].join('\n'),
  },
  {
    type: 'text',
    md: [
      '**Inflation**',
      '**Inflation** is a persistent rise in the general price level, which is the same as a fall in the value of money. In **demand-pull** inflation demand runs ahead of supply: the Government spends newly created money, taxes on income are cut, money circulates faster, the population grows or exports rise. In **cost-push** inflation goods become dearer to make: wages, imported inputs or indirect taxes go up. Hoarding, floods and real shortages of inputs raise prices by cutting what is on sale.',
      '',
      '**Gresham’s law** is about two kinds of money used side by side. People pay with the bad one and keep the good one, so bad money drives good money out of circulation.',
    ].join('\n'),
  },
  { type: 'check', question: lessonChecks[1] as McqQuestion },
];

const cards: Card[] = [
  card(1, 'c1', 'Functions of money', 'Primary: medium of exchange, measure of value. Secondary: store of value, standard of deferred payments, transfer. Contingent: national income, equal margins, basis of credit, liquidity.', 'A price tag of ₹ 250 uses money as a measure of value; paying the ₹ 250 uses it as a medium of exchange.', 'Calling store of value a primary function. It is secondary.'),
  card(30, 'c1', 'Qualities of good money', 'Generally acceptable, durable, portable, divisible, uniform, hard to forge and limited in supply.', 'A bag of tomatoes fails on several counts: it rots, it is heavy and no two tomatoes are alike.', 'Mixing up a quality with a function. Durability is what money is like; store of value is what it does.'),
  card(3, 'c11', 'Fiat money', 'Money that is legal tender by order of the government. It is backed by no commodity, and its material is worth far less than its face value.', 'The paper of a ₹ 500 note is worth almost nothing, yet the note buys ₹ 500 of goods.', 'Thinking that a note can be exchanged for gold at a bank.'),
  card(6, 'c3', 'Fisher’s equation of exchange', 'MV = PT. M is money in circulation, V its velocity, P the price level and T the total of transactions. MV is the supply side and PT the demand side.', 'M of ₹ 5,000 crore with V = 4 gives a money flow of ₹ 20,000 crore, which must equal PT.', 'Putting P on the side of M.'),
  card(8, 'c4', 'The Cambridge equation', 'M = kPY. Y is real income, P the price level and k the share of money income that people hold as cash. It is called the cash balance approach.', 'k = 0.25 and PY = ₹ 80,000 crore give a demand for money of ₹ 20,000 crore.', 'Taking k of real income Y and forgetting P.'),
  card(9, 'c4', 'k and V compared', 'The Cambridge k is the inverse of velocity: k = 1 ÷ V. If people keep a larger share of income as cash, money changes hands more slowly.', 'If V is 4, k is 0.25.', 'Thinking that k and V rise together.'),
  card(10, 'c5', 'Keynes’s three motives', 'Transactions: cash for daily dealings. Precautionary: cash for the unexpected. Speculative: cash held to gain from changes in bond prices. The first two depend on income, the third on interest.', 'Bus fare, a sum kept for a hospital bill, and cash waiting for cheaper bonds.', 'Mixing up a planned expense with an unexpected one.'),
  card(19, 'c10', 'Difficulties of barter', 'No coincidence of wants, no store of value, goods that cannot be divided, no common measure of value, and difficulty in future payments.', 'A potter who wants salt must find a salt seller who wants pots.', 'Leaving out future payments, the one about time.'),
  card(20, 'c11', 'Commodity money', 'A scarce or useful good that also serves as money. It is the oldest type and grew out of barter.', 'Gold coins, shells, beads and spices.', 'Taking a paper note backed by law for commodity money.'),
  card(21, 'c11', 'Fiduciary money', 'Money accepted on trust. It is not legal tender, so nobody is bound to take it.', 'A supplier may refuse a cheque and ask for cash.', 'Calling a cheque legal tender.'),
  card(22, 'c11', 'Commercial bank money', 'Money created when banks lend more than the currency they hold. It exists as claims on banks.', 'A loan credited to a borrower’s account can be spent at once.', 'Thinking that only the central bank adds to the money supply.'),
  card(23, 'c12', 'M1, M2 and M3', 'M1: currency, demand deposits, other deposits with the Reserve Bank. M2: M1 plus the time part of savings deposits, certificates of deposit and term deposits up to one year. M3: M2 plus longer term deposits and borrowings of banks. These are the newer measures; the older M2 was M1 plus post office savings.', 'A three-year fixed deposit is in M3 but not in M1 or M2.', 'Adding M1 again to an M2 that already contains it.'),
  card(24, 'c12', 'Value of money', 'What a unit of money buys. It is 1 ÷ P, the inverse of the price level. Internal value is what it buys at home; external value is how much foreign currency it buys.', 'If prices double, each rupee buys half as much.', 'Thinking that the value of money rises with prices.'),
  card(25, 'c12', 'Gresham’s law', 'Bad money drives good money out of circulation. People spend the cheaper money and keep the dearer.', 'With paper notes and gold coins in use, people pay in notes and lock up the coins.', 'Reversing it: good money does not drive out bad.'),
  card(26, 'c3', 'What Fisher assumes', 'Velocity is constant, total output is constant because of full employment, and money is wanted for transactions only.', 'So a 10% rise in M raises P by 10%.', 'Letting V or T change and still expecting proportional prices.'),
  card(27, 'c5', 'Keynes’s version of the theory', 'More money lowers the rate of interest. That raises investment, employment, income and demand, and then prices.', 'Cheaper loans lead firms to build, and the new wages are spent in shops.', 'Saying that money acts on prices directly in this version.'),
  card(28, 'c13', 'Demand-pull and cost-push inflation', 'Demand-pull: demand grows faster than supply. Cost-push: costs of production rise and are passed on in prices.', 'Newly printed money spent by the Government is demand-pull. A wage rise won by unions is cost-push.', 'Calling a cut in income tax cost-push. It leaves more to spend, so it adds to demand.'),
  card(29, 'c13', 'Deficit financing', 'The Government spends more than its revenue and meets the gap with new money. If output does not grow as well, prices rise.', 'New notes pay for a project while the supply of goods stays the same.', 'Thinking that it must always cause inflation, even when output grows as much.'),
];

const handwritten: McqQuestion[] = [
  mcq(hw(1), 'c1', 'easy', 'Which of these is not a function of money?',
    [['Transfer of value', 'Left out a secondary function.', 'Money can be sent from one person or place to another.'],
      ['Basis of credit', 'Left out a contingent function.', 'Bank credit rests on reserves of money.', 'key'],
      'Control of prices',
      ['Store of value', 'Left out a secondary function.', 'Money keeps buying power for later.']],
    'Which one is a task for policy makers and not something that money does?', 'Exchange, measure, store, deferred payment, transfer, and the contingent functions are done by money.', 'Money measures prices; it does not control them.'),
  mcq(hw(2), 'c3', 'easy', 'In an imaginary economy, P is ₹ 25 and T is 400 crore transactions. V is 5. What money stock does the equation of exchange require?',
    [['₹ 10,000 crore', 'Stopped at PT.', 'PT is the value of transactions. Each rupee is used five times, so less money is needed.', 'key'],
      ['₹ 50,000 crore', 'Multiplied by velocity.', 'M = PT ÷ V, so velocity divides.'],
      ['₹ 80 crore', 'Left out the price level.', 'Money pays for the value of transactions, PT, not for their number.'],
      '₹ 2,000 crore'],
    'Write MV = PT and solve for M.', '25 × 400 = 10,000; 10,000 ÷ 5 = 2,000.', 'M = PT ÷ V = ₹ 2,000 crore.', ['Equation of exchange: MV = PT.']),
  mcq(hw(5), 'c4', 'medium', 'In an imaginary economy, the price level is 1.20 and real income is ₹ 50,000 crore. Money balances demanded are ₹ 18,000 crore. What is the Cambridge k?',
    [['0.36', 'Used real income alone.', 'k is a share of money income, PY.', 'key'],
      '0.30',
      ['0.70', 'Gave the share not held as money.', 'k is the share that is held.'],
      ['3.33', 'Turned the fraction over.', 'k is cash balances divided by money income.']],
    'First find money income, PY.', 'PY = 1.20 × 50,000 = 60,000; k = 18,000 ÷ 60,000 = 0.30.', 'People hold 30% of their money income as cash.', ['Cambridge equation: M = kPY.']),
  mcq(hw(13), 'c12', 'medium', 'Savings are moved from cash in hand to a fixed deposit for three years. What happens to M1 and M3?',
    ['M1 falls and M3 stays the same',
      ['Both fall', 'Forgot that M3 counts long term deposits.', 'The money leaves M1 but is still counted in M3.', 'key'],
      ['Both stay the same', 'Put a long term deposit in M1.', 'M1 holds currency and demand deposits, not term deposits.'],
      ['M1 stays the same and M3 rises', 'Counted the deposit as new money.', 'It was already in M3 as currency.']],
    'Which measure counts currency, and which counts a three-year deposit?', 'Currency is in M1, M2 and M3. A three-year deposit is only in M3.', 'The money moves out of M1 and M2, but M3 contains both forms.'),
  mcq(hw(14), 'c13', 'medium', 'Mill owners raise the price of cloth after wages and the price of imported dye go up. Buyers want no more cloth than before. What kind of inflation is this?',
    [['Demand-pull inflation', 'Saw a rise in price and thought of demand.', 'Demand has not grown. The rise began with costs.', 'key'],
      ['Inflation from hoarding', 'Thought that goods were held back.', 'Nothing is being kept off the market.'],
      ['Inflation from faster circulation', 'Thought that people were spending faster.', 'Buyers want no more than before.'],
      'Cost-push inflation'],
    'Did the rise begin with buyers or with producers?', 'Wages and imported dye are costs of production.', 'When dearer factors and inputs raise prices, the inflation is cost-push.'),
  mcq(hw(15), 'c4', 'complex', 'The velocity of money in an economy falls from 5 to 4. What happens to the Cambridge k?',
    [['It falls from 0.25 to 0.20', 'Moved k in the same direction as velocity.', 'k is the inverse of velocity, so it rises when velocity falls.', 'key'],
      'It rises from 0.20 to 0.25',
      ['It falls from 5 to 4', 'Took k and velocity for the same figure.', 'k is 1 ÷ V.'],
      ['It rises from 0.50 to 0.60', 'Took k for the share that is not a fifth.', 'With V = 5 the share held is one-fifth, or 0.20.']],
    'k = 1 ÷ V.', '1 ÷ 5 = 0.20 and 1 ÷ 4 = 0.25.', 'People hold a larger share of income as cash, so money moves more slowly.', ['Income and transactions are taken as equal.']),
];

const t = (...names: string[]) => names.map((n) => `${T}.${n}`);
const h = (...ns: number[]) => ns.map(hw);

const ladder = [
  lessonLevel(T, 1, 'Lesson: from barter to money'),
  cardsLevel(T, 2, 'Cards: money and its value'),
  questionLevel(T, 3, 'recognition', 'Spot the idea', 8, 0.8, { templateIds: t('difficulty-of-barter', 'type-of-money', 'money-function', 'quality-of-money', 'cause-of-inflation'), handwrittenIds: h(1) }),
  questionLevel(T, 4, 'practice', 'First practice', 8, 0.7, { kinds: ['mcq'], difficulty: ['easy'], handwrittenIds: h(2) }),
  questionLevel(T, 5, 'guided', 'Guided practice', 8, 0.7, { kinds: ['mcq'], difficulty: ['medium'], handwrittenIds: h(5, 14) }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Money in figures', 8, 0.7, { templateIds: t('monetary-aggregate', 'fall-in-value-of-money', 'cambridge-k', 'fisher-velocity', 'cambridge-demand'), handwrittenIds: h(13) }),
  questionLevel(T, 7, 'medium', 'Money in words', 10, 0.7, { templateIds: t('group-of-functions', 'types-two-statements', 'fisher-two-statements', 'which-quantity-theory', 'cost-push-causes') }),
  questionLevel(T, 8, 'complex', 'Harder questions', 8, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: h(15) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq'], difficulty: ['easy', 'medium', 'complex'], handwrittenIds: h(5, 13, 15) }),
  questionLevel(T, 10, 'challenge', 'Challenge: exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 72 }),
];

const glossary = [
  { term: 'Barter', definition: 'Direct exchange of goods for goods, with no money.' },
  { term: 'Commodity money', definition: 'A scarce or useful good, such as gold, that is itself used as money.' },
  { term: 'Fiat money', definition: 'Money that people must accept because the government has declared it legal tender.' },
  { term: 'Fiduciary money', definition: 'Money accepted on trust and not by law, such as a cheque.' },
  { term: 'Commercial bank money', definition: 'Money that comes into being when banks lend more than the currency they hold.' },
  { term: 'Liquidity', definition: 'How quickly an asset can become cash at about its full worth.' },
  { term: 'Broad money', definition: 'M3: currency and all deposits with banks, long term ones included, with the borrowings of banks.' },
  { term: 'Value of money', definition: 'What a unit of money can buy; the inverse of the price level.' },
  { term: 'Gresham’s law', definition: 'Bad money drives good money out of circulation.' },
  { term: 'Velocity of circulation', definition: 'The average number of times a unit of money is spent in a period.' },
  { term: 'Cambridge K', definition: 'The share of money income that people hold as cash balances.' },
  { term: 'Liquidity preference', definition: 'The wish to keep wealth as money and not in bonds or other investments that pay interest.' },
  { term: 'Inflation', definition: 'A persistent rise in the general level of prices.' },
  { term: 'Deficit financing', definition: 'Meeting government spending beyond revenue by borrowing or by creating money.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P04',
    unitId: 'P04-M3',
    unitTitle: 'Money and banking',
    title: 'Money: types, features and functions',
    summary: 'The difficulties of barter, the four types of money, its functions and qualities, supply and value, the quantity theory of Fisher, Cambridge and Keynes, and inflation with its causes.',
    theory: true,
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
