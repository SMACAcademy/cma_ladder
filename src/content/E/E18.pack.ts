/**
 * E18 Credit control: the topic pack. The lesson follows one imaginary economy through a boom and a slump. How
 * banks create credit is E25's subject; the other work of the central bank and the money market are E26's. Rates
 * are examples only.
 */
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Card, Concept, Difficulty, LessonBlock, McqQuestion, OptionId } from '../types';

const T = 'E18';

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
  { id: 'c10', title: 'Two kinds of credit control', oneLiner: 'Quantitative tools change the total of credit; qualitative tools change where it goes.', links: ['c11', 'c14'] },
  { id: 'c11', title: 'Bank rate policy', oneLiner: 'A higher bank rate makes funds dearer for banks, then for borrowers, and the demand for credit falls.', links: ['c10', 'c16'] },
  { id: 'c12', title: 'Open market operations', oneLiner: 'Selling securities draws cash out of banks; buying them puts cash in.', links: ['c10', 'c16'] },
  { id: 'c13', title: 'Variation of the reserve ratio', oneLiner: 'A higher cash reserve ratio leaves banks less of each deposit to lend.', links: ['c10', 'c15'] },
  { id: 'c14', title: 'Qualitative or selective controls', oneLiner: 'Credit is steered by purpose or area through requests (moral suasion) and binding directives.', links: ['c10', 'c15'] },
  { id: 'c15', title: 'Control in inflation and recession', oneLiner: 'Tighten credit when prices race ahead, ease it in a slump, and use a selective tool for a local trouble.', links: ['c11', 'c12', 'c13'] },
  { id: 'c16', title: 'What limits each tool', oneLiner: 'Control is weak when banks have other funds, when nobody wants loans, or when a tool has no legal force.', links: ['c11', 'c12', 'c14'] },
];

const lessonChecks: McqQuestion[] = [
  mcq('lesson:E18:01', 'c12', 'easy', 'The central bank buys Government securities from banks. What happens?',
    [['Banks lose cash and can lend less', 'Reversed the flow of money.', 'The central bank pays for what it buys, so cash comes to the banks.', 'key'],
      ['Banks must keep a larger share of deposits as cash', 'Took a purchase for a change in the reserve ratio.', 'The reserve ratio has not been touched.'],
      ['Banks may lend only to chosen trades', 'Took it for a selective control.', 'A purchase of securities acts on total credit.'],
      'Banks gain cash and can lend more'],
    'Who pays whom when the central bank buys?', 'The central bank pays the banks, so their cash base grows.', 'Purchases of securities expand credit.'),
  mcq('lesson:E18:02', 'c15', 'medium', 'Traders are using bank loans to hoard edible oil. Industry needs all the credit it now gets. Which step fits best?',
    [['Raise the cash reserve ratio', 'Used a tool that hits every borrower.', 'Industry would lose credit as well.', 'key'],
      'Order banks to stop loans against stocks of edible oil',
      ['Sell Government securities', 'Used a tool that cuts all credit.', 'The trouble lies in one use of credit only.'],
      ['Lower the bank rate', 'Made credit cheaper for hoarders too.', 'Cheaper loans would help hoarding to go on.']],
    'Is the trouble with all credit or with one use of it?', 'Only one use does harm, so a selective control is right.', 'A directive against one kind of loan stops the hoarding and leaves the credit of industry alone.'),
];

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**A tap that somebody must watch**',
      'In the imaginary country of Saptagiri, banks lend freely in a good year. Shops, builders and traders all spend more, but farms and mills cannot turn out goods so fast. Prices climb. Two years later the mood has turned: few people borrow, sales drop and mills close.',
      'Bank credit made both swings larger. So the central bank watches the flow and turns it up or down. This is **credit control**.',
      'It has two kinds of tool. **Quantitative** tools change the total amount of credit. **Qualitative**, or selective, tools leave the total alone and change where credit goes.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'The tools and how they work',
      head: ['Tool', 'Kind', 'To reduce credit', 'To expand credit'],
      rows: [
        ['Bank rate policy', 'Quantitative', 'Raise the rate', 'Lower the rate'],
        ['Open market operations', 'Quantitative', 'Sell securities', 'Buy securities'],
        ['Variation of the reserve ratio', 'Quantitative', 'Raise the ratio', 'Lower the ratio'],
        ['Moral suasion', 'Qualitative', 'Request banks to go slow on some loans', 'Request banks to help some borrowers'],
        ['Directives', 'Qualitative', 'Forbid some loans', 'Order more loans for a sector or an area'],
      ],
    },
  },
  { type: 'check', question: lessonChecks[0] as McqQuestion },
  {
    type: 'steps',
    title: 'Worked example: cooling a boom in Saptagiri',
    steps: [
      { title: 'Bank rate', md: 'The **bank rate** is what the central bank charges when it lends to banks or rediscounts their bills. It goes from 6% to 7%. Banks keep their margin of 3%, so their lending rate goes from 9% to 10%, and fewer people want loans.' },
      { title: 'Open market operations', md: 'The central bank sells securities of ₹ 200 crore. Buyers pay from their bank deposits, or banks buy the securities themselves. Either way banks have less cash to lend.' },
      { title: 'Reserve ratio', md: 'Banks hold deposits of ₹ 10,000 crore. The **cash reserve ratio** goes from 4% to 5%, so banks must keep ₹ 500 crore and not ₹ 400 crore. They can lend ₹ 100 crore less at once.' },
      { title: 'In a slump', md: 'Every step is turned round: lower the bank rate, buy securities, lower the ratio.' },
    ],
  },
  {
    type: 'why',
    md: [
      '**Why buying bonds changes the rate of interest**',
      'A bond of ₹ 1,000 pays ₹ 80 a year, which is 8%. The central bank buys so many that the price goes up to ₹ 1,600. The bond still pays ₹ 80, so a new buyer earns only 80 ÷ 1,600 = 5%.',
      'The central bank only wished to add cash, but it has also lowered the effective rate of interest. It cannot choose the one without the other.',
    ].join('\n'),
  },
  {
    type: 'text',
    md: [
      '**Selective tools**',
      'Sometimes the trouble sits in one corner. Loans may be feeding speculation in land, or weavers may get no loans at all. A cut in all credit would then hurt everyone, and a growing economy needs credit for investment. So the central bank steers credit by **purpose** or by **area**.',
      'Under **moral suasion** it requests banks to act. No law compels them, though few banks like to refuse the guardian of the system. A **directive** is an order: it may forbid a kind of loan or tell banks to lend to a priority sector.',
      'You may meet three more names. The **statutory liquidity ratio** is the share of deposits that banks must hold in safe, liquid assets. A **repo** is a short loan against securities. **Margin requirements** are selective: they fix how much of a security’s value the borrower must find without a loan.',
      '',
      '**What the tools cannot do**',
      [
        '• The bank rate has little effect if banks can get cheap funds elsewhere.',
        '• Cheap credit does not help if businesses see no use for a loan.',
        '• Open market operations need an active market in securities. Where it is missing, the reserve ratio works better, as it reaches every bank.',
      ].join('\n'),
    ].join('\n'),
  },
  { type: 'check', question: lessonChecks[1] as McqQuestion },
];

const cards: Card[] = [
  card(22, 'c10', 'Credit control', 'The steps a central bank takes to regulate how much credit banks give and where it goes.', 'It cools a boom by making loans dearer.', 'Thinking that it only ever means cutting credit. In a slump it means expanding it.'),
  card(23, 'c10', 'Quantitative controls', 'Tools that act on the total amount of credit: bank rate policy, open market operations and variation of the reserve ratio.', 'A higher reserve ratio cuts the lending power of every bank.', 'Counting moral suasion among them.'),
  card(24, 'c14', 'Qualitative controls', 'Tools that act on the direction of credit, by purpose or by area. They are also called selective controls.', 'No loans for hoarding grain; more loans for backward districts.', 'Thinking that they change total credit by a rate or a ratio.'),
  card(25, 'c11', 'Bank rate', 'The rate at which the central bank lends to banks or rediscounts their bills. It is also called the discount rate.', 'If it goes up from 6% to 7%, lending rates go up too.', 'Mixing it up with the rate that banks charge the public, the market rate.'),
  card(26, 'c11', 'How the bank rate reaches the borrower', 'Bank rate up, cost of funds up, lending rate up, demand for loans down. For more credit, the chain runs the other way.', 'Bank rate 6% and margin 3% give a lending rate of 9%. At a bank rate of 7% it is 10%.', 'Expecting the market rate to move against the bank rate.'),
  card(27, 'c12', 'Open market operations', 'The buying and selling of securities by the central bank. A sale takes cash from banks; a purchase adds to it.', 'Buyers of ₹ 200 crore of bonds pay with money from their bank accounts.', 'Thinking that a sale puts money into the economy.'),
  card(28, 'c12', 'Bond price and effective rate', 'The yearly interest on a bond is fixed. If its price rises, the effective rate falls. If its price falls, the effective rate rises.', 'Interest of ₹ 80 on a price of ₹ 1,600 is 5%.', 'Working out the rate on the face value after the price has changed.'),
  card(29, 'c13', 'Cash reserve ratio', 'The share of deposits that a bank must keep as cash. The larger the reserve, the smaller the credit from the same deposits.', 'At 5% on deposits of ₹ 10,000 crore, ₹ 500 crore is kept and ₹ 9,500 crore can be lent.', 'Moving credit in the same direction as the ratio.'),
  card(30, 'c13', 'Change in the ratio', 'Funds locked up or released at once = deposits × change in the ratio.', 'From 4% to 5% on ₹ 10,000 crore locks up ₹ 100 crore.', 'Taking the whole reserve at the new ratio as the change.'),
  card(31, 'c14', 'Moral suasion', 'The central bank asks banks to go easy on some loans or to give more of others. It has no legal force.', 'The Governor asks banks to go slow on loans for gold.', 'Taking it for an order.'),
  card(32, 'c14', 'Directives', 'Binding orders to banks: to stop some kind of loan, or to lend to priority sectors.', 'Banks are forbidden to lend against stocks of sugar.', 'Thinking that banks may ignore them, as with a request.'),
  card(33, 'c15', 'Policy in inflation', 'Raise the bank rate, sell securities, raise the reserve ratio. Credit becomes dearer and scarcer, and demand cools.', 'Loans for cars and houses fall when the rate goes up.', 'Buying securities, which would add to credit.'),
  card(34, 'c15', 'Policy in recession', 'Lower the bank rate, buy securities, lower the reserve ratio. Credit becomes cheaper and more plentiful.', 'Mills borrow to reopen when loans are cheap.', 'Raising the reserve ratio to make banks safer, which would cut credit further.'),
  card(35, 'c16', 'Limits of bank rate policy', 'It works only if banks depend on the central bank for funds and if businesses want loans.', 'In a slump, a lower rate may find no borrowers.', 'Thinking that cheap credit is always taken up.'),
  card(36, 'c16', 'When the reserve ratio suits best', 'Where the money market is poorly developed, it works better than the bank rate or open market operations, since it reaches every bank.', 'With few buyers for bonds, selling them has little effect. A higher ratio still binds all banks.', 'Thinking that it reaches only banks that borrow from the central bank.'),
];

const handwritten: McqQuestion[] = [
  mcq(hw(13), 'c10', 'easy', 'Which of these is a qualitative control of credit?',
    [['Variation of the reserve ratio', 'Chose a tool that acts on total credit.', 'It changes what every bank can lend.', 'key'],
      ['Open market operations', 'Chose a tool that acts on total credit.', 'Trade in securities changes the cash of banks in general.'],
      'Moral suasion',
      ['Bank rate policy', 'Chose a tool that acts on total credit.', 'It changes the cost of all credit.']],
    'Which one can be aimed at a single kind of loan?', 'A request can name one sector. The other three act on all credit.', 'Moral suasion is a request about where credit should go, so it is qualitative.'),
  mcq(hw(14), 'c13', 'easy', 'Banks hold deposits of ₹ 50,000 crore. The cash reserve ratio is lowered from 5% to 4.5%. What happens at once?',
    ['Banks can lend ₹ 250 crore more',
      ['Banks can lend ₹ 250 crore less', 'Moved lending in the wrong direction.', 'Less has to be kept as cash, so more can be lent.', 'key'],
      ['Banks can lend ₹ 2,250 crore more', 'Used the whole reserve at the new ratio.', 'Only the change of 0.5% is released.'],
      ['Nothing changes, as deposits are the same', 'Looked at deposits alone.', 'The share of deposits that may be lent has gone up.']],
    'Work out 0.5% of the deposits.', '0.5% of 50,000 = 250.', 'A lower ratio releases ₹ 250 crore for loans.', ['Banks lend out all they are free to lend.', 'The rates are examples.']),
  mcq(hw(15), 'c11', 'medium', 'The central bank raises the bank rate, but the volume of bank loans hardly changes. Which fact would explain this?',
    [['Banks borrow heavily from the central bank', 'Chose the case in which the tool works best.', 'Banks that depend on the central bank feel the higher rate.', 'key'],
      ['Banks keep the same profit margin', 'Thought that a steady margin blocks the rise.', 'With the same margin, the lending rate goes up in full.'],
      ['The central bank also sells securities', 'Named a step that adds to the squeeze.', 'A sale of securities would reduce loans further.'],
      'Banks raise plenty of cheap funds from other sources'],
    'When would a bank not care about the bank rate?', 'A bank with other cheap funds does not borrow from the central bank.', 'Bank rate policy depends on how far banks need the central bank’s loans.'),
  mcq(hw(16), 'c15', 'medium', 'A country is in recession. Which set of steps would help it?',
    [['Lower the bank rate, sell securities, lower the reserve ratio', 'Let in one step that cuts credit.', 'A sale of securities takes cash out of banks.', 'key'],
      'Lower the bank rate, buy securities, lower the reserve ratio',
      ['Raise the bank rate, buy securities, raise the reserve ratio', 'Let in two steps that cut credit.', 'A higher rate and a higher ratio both reduce credit.'],
      ['Raise the bank rate, sell securities, raise the reserve ratio', 'Gave the policy for inflation.', 'All three steps reduce credit.']],
    'Each step must make credit cheaper or more plentiful.', 'Cheaper funds, more cash in banks and a smaller required reserve all expand credit.', 'In a recession all three quantitative tools are turned towards more credit.'),
  mcq(hw(17), 'c14', 'complex', 'In a developing country, land speculators borrow from banks and push up land prices. Factories are also asking for more loans to expand. Why is a selective control better here than a rise in the reserve ratio?',
    [['It lowers total credit faster', 'Judged it by the total.', 'A selective control does not aim at total credit.', 'key'],
      ['It needs no action by banks', 'Forgot who gives the loans.', 'Banks must refuse one kind of loan.'],
      'It stops one use of credit and leaves investment alone',
      ['It makes loans cheaper for speculators and factories alike', 'Took it for an easing of credit.', 'It bars loans to speculators.']],
    'Who else would be hurt by a higher reserve ratio?', 'A higher ratio cuts loans to factories too. A ban on loans for speculation does not.', 'Where investment needs credit, steering it is better than cutting all of it.'),
];

const t = (...names: string[]) => names.map((n) => `${T}.${n}`);
const h = (...ns: number[]) => ns.map(hw);

const ladder = [
  lessonLevel(T, 1, 'Lesson: turning the tap of credit'),
  cardsLevel(T, 2, 'Cards: the tools and their limits'),
  questionLevel(T, 3, 'recognition', 'Spot the tool', 8, 0.8, { templateIds: t('quantitative-tools', 'tool-in-action', 'selective-method'), handwrittenIds: h(13) }),
  questionLevel(T, 4, 'practice', 'First practice', 8, 0.7, { kinds: ['mcq'], difficulty: ['easy'], handwrittenIds: h(14) }),
  questionLevel(T, 5, 'guided', 'Guided practice', 8, 0.7, { kinds: ['mcq'], difficulty: ['medium'], handwrittenIds: h(15) }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'The three quantitative tools', 8, 0.7, { templateIds: t('new-lending-rate', 'open-market-two-statements', 'effective-rate-on-a-bond', 'funds-after-a-ratio-change') }),
  questionLevel(T, 7, 'medium', 'Choosing the policy', 8, 0.7, { templateIds: t('selective-two-statements', 'moves-that-cut-credit', 'right-policy'), handwrittenIds: h(16) }),
  questionLevel(T, 8, 'complex', 'Harder questions', 8, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: h(17) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq'], difficulty: ['easy', 'medium', 'complex'], handwrittenIds: h(15, 17) }),
  questionLevel(T, 10, 'challenge', 'Challenge: exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 72 }),
];

const glossary = [
  { term: 'Credit control', definition: 'Regulation by the central bank of the amount and the direction of bank credit.' },
  { term: 'Quantitative controls', definition: 'Tools that act on total credit: bank rate, open market operations and the reserve ratio.' },
  { term: 'Qualitative controls', definition: 'Selective tools that act on the direction of credit, by purpose or by area.' },
  { term: 'Bank rate', definition: 'The rate at which the central bank lends to banks or rediscounts their bills; the discount rate.' },
  { term: 'Market rate', definition: 'The rate at which banks lend to the public.' },
  { term: 'Open market operations', definition: 'The purchase and sale of securities by the central bank.' },
  { term: 'Cash reserve ratio', definition: 'The share of its deposits that a bank must keep as cash.' },
  { term: 'Repo', definition: 'A sale of securities with an agreement to buy them back on a fixed date at a fixed price; in effect a short loan.' },
  { term: 'Effective rate of interest', definition: 'The yearly interest on a bond as a percentage of the price paid for it.' },
  { term: 'Moral suasion', definition: 'A request by the central bank to banks, with no legal force.' },
  { term: 'Directive', definition: 'A binding order of the central bank to banks about their loans.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P04',
    unitId: 'P04-M3',
    unitTitle: 'Money and banking',
    title: 'Credit control',
    summary: 'How a central bank regulates bank credit: bank rate policy, open market operations and the reserve ratio, the selective controls, the choice of policy in inflation and recession, and the limits of each tool.',
    theory: true,
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
