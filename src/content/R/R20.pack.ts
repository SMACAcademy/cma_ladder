/**
 * R20 Translation and operating exposure: the topic pack. Three kinds of exposure told apart, four methods of translation with
 * one balance sheet, net exposed assets, cover for the books, the real rate, profit before and after a move, and ways to lower it.
 */
import { profitAt, realChange, slopeOf, type Trade } from '@/engine/markets/operatingExposure';
import { METHODS, exposed, translated, type Method, type Sheet } from '@/engine/markets/translation';
import { formatRupees } from '@/engine/math/money';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { kindsPicture } from './R20.drawing';

const T = 'R20';
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const concepts: Concept[] = [
  { id: 'c1', title: 'Three kinds of exposure', oneLiner: 'Agreed sums, translated books, and the trade of the years to come.', links: ['c2', 'c6'] },
  { id: 'c2', title: 'Four methods of translation', oneLiner: 'Each method decides which items take the rate of today and which keep the old one.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'Net exposed assets, gain and loss', oneLiner: 'Assets less debts at the new rate, times the move of the rate.', links: ['c2', 'c4', 'c5'] },
  { id: 'c4', title: 'What a translation difference means', oneLiner: 'A change in the books, not in cash. The standards say where it is shown.', links: ['c3', 'c5'] },
  { id: 'c5', title: 'Balance sheet hedge', oneLiner: 'Make assets and debts at the new rate equal. A forward contract puts cash at risk.', links: ['c3', 'c4'] },
  { id: 'c6', title: 'Operating exposure and the real rate', oneLiner: 'Future cash changes when the rate moves by more or less than prices explain.', links: ['c1', 'c7'] },
  { id: 'c7', title: 'Profit before and after a move', oneLiner: 'Prices, units and costs react. Rivals who import count as well.', links: ['c6', 'c8'] },
  { id: 'c8', title: 'Lowering it, and whether to cover at all', oneLiner: 'Markets, sourcing, place of production, prices and debts in the right currency.', links: ['c7', 'c5'] },
];

// ---------------------------------------------------------------- the worked examples

/** £ thousand; the rate goes from ₹ 120 to ₹ 126. */
export const WALES: Sheet = { cash: 100, debtors: 200, stock: 300, plant: 400, payables: 250, loan: 350 };
const [OLD, NEW] = [120, 126];
/** Rupee figures in lakh: £ thousand × ₹ ÷ 100. */
export const inLakh = (m: Method) => {
  const x = translated(WALES, m, OLD, NEW);
  const of = (i: keyof Sheet) => (WALES[i] * x.rates[i]) / 100;
  return { cash: of('cash'), debtors: of('debtors'), stock: of('stock'), plant: of('plant'), assets: x.assets / 100, payables: of('payables'), loan: of('loan'), equity: x.equity / 100, difference: x.difference / 100 };
};
const num = (x: number) => `${x < 0 ? '−' : ''}${Math.abs(Math.round(x)).toLocaleString('en-IN')}`;
const FOUR = METHODS.map(inLakh);
const row = (label: string, key: keyof ReturnType<typeof inLakh>, sum: string): string[] => [label, sum, ...FOUR.map((x) => (key === 'difference' ? `**${num(x[key])}**` : num(x[key])))];

export const LAMPS: Trade = { units: 10_000, priceAbroad: 50, priceHome: 0, costAbroad: 10, costHome: 2_400, fixed: 60_00_000 };
export const FANS: Trade = { units: 10_000, priceAbroad: 0, priceHome: 2_000, costAbroad: 0, costHome: 1_500, fixed: 30_00_000 };
export const RESULTS = {
  before: profitAt(LAMPS, 90),
  keep: profitAt(LAMPS, 99),
  cut: profitAt({ ...LAMPS, priceAbroad: 47, units: 12_000 }, 99),
  fansBefore: profitAt(FANS, 90),
  fansAfter: profitAt({ ...FANS, priceHome: 2_000 - (20 * 9) / 2 }, 81),
};
const inr = (x: number) => formatRupees(Math.round(x));

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'A company in Ohio has cash and debtors of US $ 300 thousand, stock at cost of US $ 200 thousand, plant of US $ 500 thousand, creditors of US $ 150 thousand and a long-term loan of US $ 350 thousand. The dollar rises from ₹ 90 to ₹ 95. What does the group in India show under the monetary and non-monetary method?',
    hints: ['Which items are money or claims to money?'],
    working: 'At the new rate: assets 300, debts 150 + 350 = 500. Net −200 thousand. −200 thousand × 5 = −₹ 10,00,000.',
    explanation: 'A loss of ₹ 10,00,000. More debts than assets take the new rate, and these debts have become dearer.',
    choices: [
      ['A gain of ₹ 25,00,000', 'Took all assets and debts at the new rate.', 'Stock at cost and plant keep the old rate under this method.', 'key'],
      ['A gain of ₹ 17,50,000', 'Counted the stock, and left the long-term loan out.', 'This is the current and non-current method.'],
      'A loss of ₹ 10,00,000',
      ['A gain of ₹ 10,00,000', 'Turned the direction round.', 'The net sum is a debt, and the dollar has risen.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'easy',
    text: 'An exporter gets € 5,00,000 a year from its buyers and pays € 2,00,000 a year for material from the same country. All other costs are in rupees. The euro falls for good from ₹ 105 to ₹ 100. By how much does the profit of a year fall, if prices in euros and units stay the same?',
    hints: ['How many euros does the firm keep each year?'],
    working: '(5,00,000 − 2,00,000) × (105 − 100) = 15,00,000.',
    explanation: 'By ₹ 15,00,000. The material also gets cheaper in rupees, so only the net receipts are open.',
    choices: [
      'By ₹ 15,00,000',
      ['By ₹ 25,00,000', 'Left the material out.', 'It is paid in euros and gets cheaper by ₹ 10,00,000.', 'key'],
      ['By ₹ 35,00,000', 'Added the two effects.', 'Receipts lose and costs gain, so they work against each other.'],
      ['By ₹ 10,00,000', 'Looked at the material only.', 'This is the part that is saved.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**One rate, three effects**',
      'When the rupee moves, a firm can feel it in three ways.',
      '- **Transaction exposure:** a sum in foreign money is agreed but not yet settled. This is the subject of “Transaction exposure: choosing the hedge”.',
      '- **Translation exposure:** a company abroad belongs to the group. Its books are turned into rupees, and the result depends on the rate. No cash moves.',
      '- **Operating exposure:** sales, prices and costs of later years change with the rate, although nothing is agreed yet. Also called economic exposure in a narrow sense.',
      '',
      '**Translation: which rate for which item?** Take the rate of the balance sheet date (the closing rate) or the old rate, at which the item came in:',
      '- **Closing rate method:** all assets and debts at the closing rate.',
      '- **Current and non-current method:** short-term items at the closing rate, plant and long-term debts at the old rate.',
      '- **Monetary and non-monetary method:** money and claims to money at the closing rate, whatever their term. Stock and plant at the old rate.',
      '- **Temporal method:** like the one before, but an item that is carried at a price of today takes the rate of today, such as stock at its market price.',
      '',
      '**Net exposed assets** = assets less debts that take the closing rate. **Gain or loss** = net exposed assets × (closing rate − old rate). Owners’ money stays at the old rate, and the difference makes both sides agree again. Income and expenses usually take the average rate of the year.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: one balance sheet, four results',
    md: [
      'A group in India owns a company in Wales. All items came in at ₹ 120 per £. Now the pound stands at ₹ 126. Stock is carried at cost. The table shows £ thousand first and then rupees in lakh: £ 100 thousand × ₹ 126 = ₹ 126 lakh.',
      '',
      '**A check by net exposed assets, × ₹ 6**',
      `- Closing rate: 1,000 − 600 = £ ${num(exposed(WALES, 'closing'))} thousand. Gain ₹ 24 lakh.`,
      `- Current and non-current: 600 − 250 = £ ${num(exposed(WALES, 'nonCurrent'))} thousand. Gain ₹ 21 lakh.`,
      `- Monetary and non-monetary: 300 − 600 = £ ${num(exposed(WALES, 'monetary'))} thousand. Loss ₹ 18 lakh.`,
      '- Temporal: the same here. With the stock at a market price of today it would be 600 − 600 = 0, and no difference at all.',
      '',
      'It is one company with one bank balance. Only the rule has changed, and a gain has become a loss.',
    ].join('\n'),
    table: {
      head: ['Item', '£ thousand', 'Closing', 'Current', 'Monetary', 'Temporal'],
      rows: [
        row('Cash', 'cash', '100'), row('Debtors', 'debtors', '200'), row('Stock', 'stock', '300'), row('Plant', 'plant', '400'), row('**Assets**', 'assets', '1,000'),
        row('Creditors', 'payables', '250'), row('Long-term loan', 'loan', '350'), row('Owners, at ₹ 120', 'equity', '400'), row('**Gain or loss**', 'difference', '—'),
      ],
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'text',
    md: [
      '**What the standards ask for** (as at December 2026)',
      '- **AS 11:** a **non-integral** operation takes the closing rate for all assets and debts, and the difference waits in a translation reserve. An **integral** one, a mere arm of the company, is translated item by item as if the company had dealt itself. The difference goes to profit and loss.',
      '- **Ind AS 21:** each operation has a **functional currency**. If the group reports in another one, assets and debts take the closing rate, and the difference goes through other comprehensive income.',
      'The bookkeeping is taught in “AS 11: changes in foreign exchange rates” and in “Independent branches and foreign branches”. The other two methods are older names. They still help to see what a rule does.',
      '',
      '**Cover for the books.** In a **balance sheet hedge**, assets and debts at the closing rate are made equal. The company abroad may take a loan in its own currency and send the money home, or the group may borrow in that currency. A forward contract works as well, but it is settled in cash, while the gain or loss that it offsets stands only in the books. So most firms cover the books only if a sale of the company is near, or if a loan contract sets a limit to a ratio.',
      '',
      '**Operating exposure hangs on the real rate.** Real change = new rate ÷ old rate × price level abroad ÷ price level at home − 1. If the dollar rises by 6% while prices in India rise by 6% more than abroad, nothing has changed for trade.',
      '- **Exposure in foreign money** = change of the yearly cash ÷ change of the rate.',
      '- With fixed prices abroad and fixed units, it is the net receipts: sales less costs in that currency.',
      '',
      '**Ways to lower it:**',
      '- **Marketing:** more markets, goods with a name, a wise price policy. A lower price pays only if units rise enough and the plant has room.',
      '- **Sourcing:** inputs in the currency of the sales, or suppliers in two countries.',
      '- **Place of production:** work done near the buyers.',
      '- **Finance:** debts in the currency of the receipts.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: an exporter, and a firm that never exports',
    md: [
      '**Sarayu Lamps** sells 10,000 lamps a year abroad at US $ 50. A lamp needs material for US $ 10 and other costs of ₹ 2,400. Fixed costs are ₹ 60,00,000. The dollar rises from ₹ 90 to ₹ 99 in real terms.',
      `- Before: (40 × 90 − 2,400) × 10,000 − 60,00,000 = **${inr(RESULTS.before)}**.`,
      `- Price kept: (40 × 99 − 2,400) × 10,000 − 60,00,000 = **${inr(RESULTS.keep)}**. The rate rose by 10%, the profit by 60%.`,
      `- Price lowered to US $ 47, with 20% more lamps: (37 × 99 − 2,400) × 12,000 − 60,00,000 = **${inr(RESULTS.cut)}**. This is less than with the old price.`,
      `- Exposure: ₹ 36,00,000 ÷ 9 = US $ ${slopeOf(LAMPS).toLocaleString('en-IN')} a year, the same as 40 × 10,000.`,
      '',
      '**Revati Fans** makes 10,000 fans a year and sells them in India at ₹ 2,000. Each costs ₹ 1,500, and fixed costs are ₹ 30,00,000. It has no foreign money at all. A rival brings fans in at US $ 20 each. The dollar falls from ₹ 90 to ₹ 81.',
      '- The rival saves 20 × 9 = ₹ 180 per fan and lowers its price by this sum. Revati has to follow by half, ₹ 90.',
      `- Before: 500 × 10,000 − 30,00,000 = **${inr(RESULTS.fansBefore)}**. After: 410 × 10,000 − 30,00,000 = **${inr(RESULTS.fansAfter)}**.`,
      '- The dollar fell by 10%, and the profit by 45%, without a single dollar in the books.',
    ].join('\n'),
  },
  { type: 'diagram', svg: kindsPicture(), alt: 'Three boxes on a line from the past to the years to come. Translation exposure: books of a company abroad, no cash moves, seldom covered. Transaction exposure: agreed sums not yet settled, cash within months, covered by contracts. Operating exposure: sales and costs not yet agreed, cash of many years, covered by the way the business is set up.' },
  {
    type: 'why',
    md: [
      '**Should a firm cover at all?**',
      'A forward contract at a fair price brings nothing on average. Owners who hold many shares can spread the risk of currencies on their own, and some of their firms gain from what hurts the others. If markets were perfect, cover would add nothing.',
      '',
      'Real markets are not perfect. Cover is worth its cost when it',
      '- makes a crisis less likely, with all the costs that a crisis brings,',
      '- keeps enough cash at hand for good projects in a bad year,',
      '- lowers the tax if high profits are taxed more heavily than low ones, or if losses cannot be used,',
      '- does something that owners cannot do as cheaply for themselves.',
      '',
      'Cover for agreed sums is easy, and forward contracts do it. Operating exposure lasts for years and has no fixed sum. It is lowered by decisions on markets, purchases and plants, and these belong to the managers of the business and not to the treasurer alone.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
];

const card = cardMaker(T);
const cards = [
  card('c1', 'Transaction exposure', 'Effect of the rate on sums that are agreed and not yet settled.', 'A bill of US $ 50,000 due in May.', 'Calling every effect of the rate by this name.'),
  card('c1', 'Translation exposure', 'Effect of the rate on books that are turned into another currency. No cash moves.', 'Plant in Wales at ₹ 126 instead of ₹ 120.', 'Taking the difference for a payment.'),
  card('c1', 'Operating exposure', 'Effect of a lasting change of the rate on future sales, prices and costs.', 'A mill loses orders to rivals abroad.', 'Thinking that only exporters have it.'),
  card('c2', 'Closing rate method', 'All assets and debts at the closing rate, owners’ money at the old rate.', '1,000 − 600 = 400 exposed.', 'Leaving the plant at the old rate.'),
  card('c2', 'Current and non-current method', 'Short-term items at the closing rate, plant and long-term debts at the old rate.', '600 − 250 = 350 exposed.', 'Taking the long-term loan at the closing rate.'),
  card('c2', 'Monetary and non-monetary method', 'Money and claims to money at the closing rate, whatever their term. Things at the old rate.', '300 − 600 = −300 exposed.', 'Leaving the long-term loan out.'),
  card('c2', 'Temporal method', 'Each item at the rate of the day to which its value belongs.', 'Stock at today’s price: rate of today.', 'Taking it for the same as the monetary method in every case.'),
  card('c3', 'Net exposed assets', 'Assets at the closing rate less debts at the closing rate.', '600 − 250 = £ 350 thousand.', 'Taking all net assets under every method.'),
  card('c3', 'Gain or loss of translation', 'Net exposed assets × (closing rate − old rate).', '−300 × 6 = −₹ 1,800 thousand.', 'Forgetting that net debts lose when the currency rises.'),
  card('c3', 'Difference of a year with a profit', 'Opening net assets × (closing − opening rate) + profit × (closing − average rate).', '400 × 6 + 50 × 3 = 2,550.', 'Letting the profit go through the whole move.'),
  card('c4', 'Is a translation loss a loss of cash?', 'No. Cash moves only when the company abroad is sold, pays out or repays.', 'The plant works as before.', 'Paying real money to avoid it.'),
  card('c4', 'Where does the difference go? AS 11', 'Non-integral: translation reserve. Integral: profit and loss.', 'A factory of its own: reserve.', 'Taking every difference to profit.'),
  card('c4', 'Where does the difference go? Ind AS 21', 'Through other comprehensive income, until the operation is disposed of.', 'Collected in equity.', 'Looking for integral operations: Ind AS 21 has none.'),
  card('c5', 'Balance sheet hedge', 'Make assets and debts at the closing rate equal in the same currency.', 'Borrow £ 400 thousand and send it home.', 'Keeping the borrowed cash in the company: then nothing changes.'),
  card('c5', 'Forward contract against a translation loss', 'Settled in cash, while the difference it offsets stands in the books.', 'Pound rises: cash is paid, gain on paper.', 'Calling it free of risk.'),
  card('c6', 'Real change of the rate', 'New ÷ old rate × price level abroad ÷ price level at home − 1.', '99/90 × 1.03/1.09 − 1 = 3.9%.', 'Judging competition by the rate alone.'),
  card('c6', 'Exposure in foreign money', 'Change of the yearly cash ÷ change of the rate.', '36,00,000 ÷ 9 = US $ 4,00,000.', 'Dividing the whole cash by the rate.'),
  card('c7', 'Exporter with costs in rupees: the currency rises by 10%', 'The profit rises by more than 10%, as the costs stay.', '₹ 60 lakh became ₹ 96 lakh.', 'Letting the profit rise by 10%.'),
  card('c7', 'Firm at home against imports: the currency falls', 'Rivals get cheaper, and the firm loses price or units.', '₹ 20 lakh became ₹ 11 lakh.', 'Saying that it has no exposure.'),
  card('c7', 'After a rise of the currency: lower the price?', 'Only if the extra units bring more than the lower price costs, and the plant has room.', '47 instead of 50 with 20% more: not enough.', 'Comparing receipts and leaving the costs out.'),
  card('c8', 'Four ways to lower operating exposure', 'Marketing, sourcing, place of production, finance.', 'Buy in the country where you sell.', 'Answering with a forward contract for the next bill.'),
  card('c8', 'When does cover add worth?', 'When it prevents a crisis, keeps cash for good projects, or saves tax.', 'A firm with high debts gains most.', 'Expecting a profit from it on average.'),
];

const written: WrittenQuestion[] = [
  {
    conceptId: 'c5',
    difficulty: 'complex',
    text: 'A company in Wales, translated at the closing rate, has net assets of £ 400 thousand. To cover them, it borrows £ 400 thousand and keeps the money in its bank in Cardiff, in pounds. The pound then falls by ₹ 5. What does the group see?',
    hints: ['What do assets and debts look like after the loan?'],
    working: 'Assets + 400, debts + 400. Net assets are still £ 400 thousand. 400 thousand × 5 = ₹ 20,00,000.',
    explanation: 'A loss of ₹ 20,00,000, as without the loan. The cover works only if the cash leaves the pound, for example if it is sent home and changed.',
    choices: [
      ['No difference, as the loan offsets the net assets', 'Overlooked the cash.', 'The cash in pounds is a new asset that falls as well.', 'key'],
      'A loss of ₹ 20,00,000, just as without the loan',
      ['A gain of ₹ 20,00,000, as the loan has become cheaper', 'Looked at the loan only.', 'All assets in pounds have fallen too.'],
      ['A loss of ₹ 40,00,000, as the loan doubles the sum', 'Added debt and assets.', 'A debt works against the assets.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'A group follows AS 11. Its company in Portugal buys, sells and borrows there and keeps its profits for new machines. The euro has fallen, and the closing rate brings a difference of ₹ 60 lakh against the group. What does this mean for the profit of the year and for the cash of the group?',
    hints: ['Is this company an arm of the group, or a business of its own?'],
    working: 'A business of its own is a non-integral operation. Its difference goes to the translation reserve.',
    explanation: 'Neither changes. The reserve in the balance sheet falls by ₹ 60 lakh, and it stays there until the company is sold or closed.',
    choices: [
      ['Profit falls by ₹ 60 lakh, and cash does not change', 'Treated it as integral.', 'It runs its own business, so the difference does not pass through profit and loss.', 'key'],
      ['Profit and cash both fall by ₹ 60 lakh', 'Took a difference in the books for a payment.', 'Nobody has paid anything.'],
      'Neither changes, and a reserve falls by ₹ 60 lakh',
      ['Neither changes, and the difference is left out of the books', 'Left it out.', 'It is shown in a reserve, so that readers can see it.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'The dollar goes from ₹ 90 to ₹ 95.40. Prices rise by 9% in India and by 3% in the United States. An exporter raises its rupee costs in line with prices in India, and its buyers accept a dollar price that rises by 3%. What happens to its margin in real terms?',
    hints: ['By how much do receipts per unit rise in rupees?'],
    working: 'Receipts per unit: 1.06 × 1.03 = 1.0918, or 9.2% more. Costs: 9% more.',
    explanation: 'It stays about the same. The rate has made up for the gap between the two rises of prices, so there is hardly any real change.',
    choices: [
      ['It rises by 6%, as each dollar brings 6% more rupees', 'Left the rise of prices out.', 'The costs in rupees have risen as well.', 'key'],
      'It stays about the same, as receipts and costs rise alike',
      ['It falls by 6%, as costs in India rise faster than prices abroad', 'Left the rate out.', 'The dearer dollar makes up for this gap.'],
      ['It falls by 3%, as the rate rises less than prices in India', 'Forgot the higher dollar price.', 'Receipts rise by the rate and by the price in dollars.'],
    ],
  },
  {
    conceptId: 'c8',
    difficulty: 'complex',
    text: 'An exporter to Germany loses ₹ 40 lakh of yearly cash if the euro falls by ₹ 5. It may buy machine parts for € 5 lakh a year in Germany instead of India, at the same price as today. What is left of the exposure, and what is the drawback?',
    hints: ['Exposure in euros: change of the cash ÷ change of the rate.'],
    working: '40,00,000 ÷ 5 = € 8,00,000. 8,00,000 − 5,00,000 = € 3,00,000. A fall by ₹ 5 then costs ₹ 15 lakh.',
    explanation: '€ 3 lakh a year stays open. The firm gives up the extra gain when the euro rises, and it depends on suppliers far away.',
    choices: [
      ['€ 13 lakh stays open, as costs in euros come on top', 'Added receipts and costs.', 'They work against each other.', 'key'],
      ['Nothing stays open, as the parts cover the sales', 'Took a part for the whole.', 'The exposure is € 8 lakh, and the parts take away € 5 lakh.'],
      ['€ 5 lakh stays open, and the firm loses when the euro rises', 'Mixed up what is covered and what is left.', 'With € 3 lakh open, a rise of the euro still helps, only by less.'],
      '€ 3 lakh stays open, and a rise of the euro helps less than before',
    ],
  },
  {
    conceptId: 'c1',
    difficulty: 'medium',
    text: 'A group in Pune does three things in one week. (i) It sells pumps to Oslo for € 80,000, payable in 90 days. (ii) It turns the books of its company in Austria into rupees. (iii) It works out how the sales of the next five years would react to a weaker euro. Which kinds of exposure are at work, in this order?',
    hints: ['Agreed sum, books, later trade.'],
    working: '(i) agreed and open: transaction. (ii) books: translation. (iii) sales not yet agreed: operating.',
    explanation: 'Transaction, translation, operating. The same euro appears in all three, but time and cash differ.',
    choices: [
      ['Operating, translation, transaction', 'Exchanged the first and the last.', 'A sale with an agreed price is a transaction. Later sales are not agreed yet.', 'key'],
      'Transaction, translation, operating',
      ['Transaction, operating, translation', 'Exchanged the last two.', 'Books are translated. Sales of later years belong to operating exposure.'],
      ['Translation, transaction, operating', 'Exchanged the first two.', 'The sale brings real cash in 90 days.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

const ladder = [
  lessonLevel(T, 1, 'Lesson: books, trade and the rate'),
  cardsLevel(T, 2, 'Cards: translation and operating exposure'),
  questionLevel(T, 3, 'recognition', 'Which kind of exposure, and who gains', 10, 0.8, { templateIds: ['R20.which-kind-of-exposure', 'R20.match-the-words-of-translation-and-operating-exposure', 'R20.who-gains-when-the-dollar-rises', 'R20.which-way-to-lower-operating-exposure'] }),
  questionLevel(T, 4, 'practice', 'First sums: one item, one profit, one price', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'] }),
  questionLevel(T, 5, 'guided', 'Step by step: assets, exposed sums and differences', 8, 0.7, { templateIds: ['R20.all-assets-under-a-method', 'R20.net-sum-that-takes-the-new-rate', 'R20.gain-or-loss-of-translation'] }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Books: meaning, size and cover', 10, 0.7, { templateIds: ['R20.true-of-translation-differences', 'R20.tf-what-a-translation-loss-means', 'R20.gain-or-loss-of-translation', 'R20.loan-that-closes-the-exposure', 'R20.net-sum-that-takes-the-new-rate'], handwrittenIds: hwIds(T, 2, 5) }),
  questionLevel(T, 7, 'medium', 'Trade: real rate, profit and ways to lower the risk', 10, 0.7, { templateIds: ['R20.real-change-of-the-rate', 'R20.exposure-from-two-results', 'R20.change-of-profit-with-inputs-from-abroad', 'R20.purchases-to-move-abroad', 'R20.three-statements-on-operating-exposure'] }),
  questionLevel(T, 8, 'complex', 'Whole cases and advice', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 1, 3, 4) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 210 }),
];

const glossary = [
  { term: 'Translation exposure', definition: 'The effect of the exchange rate on books in foreign money that are turned into the currency of the group.' },
  { term: 'Operating exposure', definition: 'The effect of a lasting change of the rate on future cash from trade that is not yet agreed.' },
  { term: 'Closing rate', definition: 'The exchange rate on the balance sheet date. Also called the current rate.' },
  { term: 'Closing rate method', definition: 'Translation of all assets and debts at the closing rate. Also called the current rate or net investment method.' },
  { term: 'Current and non-current method', definition: 'Translation of short-term items at the closing rate and of long-term items at their old rates.' },
  { term: 'Monetary item', definition: 'Money, or a sum to be received or paid in money, such as debtors, creditors and loans.' },
  { term: 'Temporal method', definition: 'Translation of each item at the rate of the day to which its value belongs.' },
  { term: 'Net exposed assets', definition: 'Assets less debts that are translated at the closing rate. Below nil they are net exposed debts.' },
  { term: 'Translation reserve', definition: 'The part of owners’ funds in which translation differences of a business abroad wait until it is sold or closed.' },
  { term: 'Functional currency', definition: 'The currency of the main economic surroundings in which an entity works.' },
  { term: 'Balance sheet hedge', definition: 'Making assets and debts at the closing rate equal in one currency, so that a move of the rate cancels out.' },
  { term: 'Real exchange rate', definition: 'The exchange rate corrected for the price levels of the two countries.' },
  { term: 'Pass-through', definition: 'The share of a move of the rate that a seller hands on to its buyers through the price.' },
  { term: 'Natural hedge', definition: 'Cover that comes from the business itself, such as costs or debts in the currency of the receipts.' },
];

/** The card on the real rate, worked out. */
export const CARD_REAL = realChange(90, 99, 9, 3);

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P14',
    unitId: 'P14-M16',
    unitTitle: 'Foreign exchange risk management',
    title: 'Translation and operating exposure',
    summary: 'Three kinds of exposure told apart; translation of a balance sheet by the closing rate, current and non-current, monetary and non-monetary and temporal methods; net exposed assets with gain and loss; the balance sheet hedge; the real rate; profit and cash of an exporter and of a firm that competes with imports before and after a move; ways to lower operating exposure; and whether to cover at all.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
