/**
 * A39 Not-for-profit organisations: all three statements: the topic pack. Follows A13 of the Foundation paper:
 * subscriptions with arrears written off, receipts that need a rule, special funds with investments, a restaurant
 * inside the club, and the way back from income to cash.
 */
import { lifeFeeLeft, subscriptionsReceived } from '@/engine/accounting/clubAccounts';
import { formatRupees as r } from '@/engine/math/money';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';

const T = 'A39';

const concepts: Concept[] = [
  { id: 'c1', title: 'Three statements, one story', oneLiner: 'Receipts and Payments shows cash of any year, Income and Expenditure shows this year only, and the balance sheet carries the rest.', links: ['c6', 'c7'] },
  { id: 'c2', title: 'Subscriptions in full', oneLiner: 'Income is what members owe for the year; cash also holds arrears and advances, and never what was written off.', links: ['c1', 'c6'] },
  { id: 'c3', title: 'Receipts that need a rule', oneLiner: 'Entrance fees, legacies, donations and life membership fees follow the rules of the club or the words of the giver.', links: ['c4', 'c7'] },
  { id: 'c4', title: 'Special funds and their investments', oneLiner: 'A fund takes the income, the gains and losses and the spending that belong to its purpose.', links: ['c3', 'c7'] },
  { id: 'c5', title: 'Restaurant, events and goods used up', oneLiner: 'Each activity bears its own costs, and goods for use are charged when they are used, not when they are paid for.', links: ['c1', 'c2'] },
  { id: 'c6', title: 'From income back to cash', oneLiner: 'Reverse every adjustment, leave out what moved no money, and add what never touched income.', links: ['c1', 'c2'] },
  { id: 'c7', title: 'Capital fund at both ends', oneLiner: 'Assets less liabilities and special funds at the start; then the surplus and the capital receipts.', links: ['c3', 'c4'] },
];

/** The club of the first worked example. The pack test works it again by hand. */
export const CLUB = (() => {
  const open = { furniture: 60_000, invested: 50_000, due: 8000, bank: 30_000, prize: 52_000, ahead: 3000, owing: 4000 };
  const got = { subs: 1_55_000, entrance: 12_000, life: 40_000, interest: 3000, legacy: 25_000, dinner: 18_000 };
  const paid = { salaries: 66_000, rent: 36_000, dinner: 11_000, prizes: 5000, furniture: 30_000, sundry: 9000 };
  const note = { members: 80, fee: 2000, arrears: 7000, next: 5000, owing: 6000, prepaid: 3000, pct: 8 };
  const sum = (o: Record<string, number>) => Object.values(o).reduce((a, b) => a + b, 0);
  const fund0 = open.furniture + open.invested + open.due + open.bank - open.prize - open.ahead - open.owing;
  const bank = open.bank + sum(got) - sum(paid);
  const income = note.members * note.fee;
  const due = income - open.ahead - (got.subs - note.arrears - note.next);
  const lost = open.due - note.arrears;
  const lifeLeft = lifeFeeLeft(got.life, 10, 1);
  const worn = open.furniture / 10 + paid.furniture / 20;
  const salaries = paid.salaries - open.owing + note.owing;
  const rent = paid.rent - note.prepaid;
  const surplus = income + got.entrance / 2 + got.life - lifeLeft + got.dinner - paid.dinner - salaries - rent - paid.sundry - lost - worn;
  const interest = (open.invested * note.pct) / 100;
  const prize = open.prize + interest - paid.prizes;
  const fund1 = fund0 + surplus + got.entrance / 2 + got.legacy;
  const assets = open.furniture + paid.furniture - worn + open.invested + interest - got.interest + due + note.prepaid + bank;
  const liabilities = fund1 + prize + lifeLeft + note.next + note.owing;
  return { open, got, paid, note, fund0, bank, income, due, lost, lifeLeft, worn, salaries, rent, surplus, interest, prize, fund1, assets, liabilities };
})();

/** The society of the second worked example, from income back to cash. */
export const BACK = (() => {
  const b = { dueStart: 12_000, dueEnd: 15_000, aheadStart: 5000, aheadEnd: 8000, writtenOff: 2000 };
  const v = { bank: 25_000, income: 2_40_000, salaries: 90_000, owe0: 6000, owe1: 9000, rent: 48_000, pre0: 4000, pre1: 5000, furn0: 1_20_000, furn1: 1_36_000, dep: 14_000, life0: 40_000, life1: 47_000, share: 5000, entrance: 10_000 };
  const subs = subscriptionsReceived(v.income, b);
  const salaries = v.salaries + v.owe0 - v.owe1;
  const rent = v.rent - v.pre0 + v.pre1;
  const furniture = v.furn1 + v.dep - v.furn0;
  const life = v.life1 + v.share - v.life0;
  return { b, v, subs, salaries, rent, furniture, life, bank: v.bank + subs + v.entrance + life - salaries - rent - furniture };
})();

const n = (x: number) => r(x).replace('₹ ', '');
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });
const { open, got, paid, note } = CLUB;
const B = BACK;

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: 'In the first worked example the members decide to treat the whole of the entrance fees as income. What changes?',
    hints: ['Follow the other half: where did it go, and where does it go now?'],
    working: `The surplus rises by the other half, ${r(got.entrance / 2)}. That amount is no longer added to the capital fund directly. The capital fund on 31 March 2026 stays at ${r(CLUB.fund1)}.`,
    explanation: `The surplus is ${r(got.entrance / 2)} higher, and the closing capital fund is the same.`,
    choices: [
      [`Surplus and capital fund both rise by ${r(got.entrance / 2)}`, 'Counted the second half twice.', 'It reached the capital fund before as well, though by the direct way.', 'key'],
      `The surplus rises by ${r(got.entrance / 2)}, and the closing capital fund stays the same`,
      ['Nothing changes, as the money received is the same', 'Looked at the cash only.', 'The Income and Expenditure Account shows more income.'],
      [`The surplus rises by ${r(got.entrance)}, and the closing capital fund stays the same`, 'Forgot that one half was income already.', 'Only the other half moves.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: `In the second worked example the arrears of ${r(B.b.writtenOff)} were in fact paid in March and were not written off. The members’ dues at the end stay as shown. What bank balance would the account then show?`,
    hints: ['One figure among the receipts changes.'],
    working: `Subscriptions received rise by ${r(B.b.writtenOff)} to ${r(B.subs + B.b.writtenOff)}. The bank balance is ${r(B.bank)} + ${r(B.b.writtenOff)} = ${r(B.bank + B.b.writtenOff)}.`,
    explanation: `The bank balance would be ${r(B.bank + B.b.writtenOff)}.`,
    choices: [
      [r(B.bank), 'Thought that arrears of last year do not touch the cash of this year.', 'They come in as money whatever year they belong to.', 'key'],
      [r(B.bank - B.b.writtenOff), 'Deducted the arrears received.', 'Money received raises the balance.'],
      r(B.bank + B.b.writtenOff),
      [r(B.bank + 2 * B.b.writtenOff), 'Counted the arrears twice.', 'The amount came in once.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Three statements, one story**',
      'A club that does not aim at profit still has to show its members where the money went, how the year turned out, and what is left.',
      '',
      '- **Receipts and Payments Account:** a summary of the cash book. All money of the year, whichever year or purpose it belongs to.',
      '- **Income and Expenditure Account:** only revenue items of this year, received or not. It ends in a surplus or a deficit.',
      '- **Balance sheet:** what the other two leave behind: balances due and prepaid, assets, special funds and the capital fund.',
      '',
      '**Some treatments are a matter of choice.** Entrance fees may be income or capital, and life membership fees may be capitalised or spread over years. A question states the rule of the club. If it does not, write your assumption down and keep to it. Legacies are usually capitalised, as they do not come every year.',
      '',
      '**A giver’s purpose is not a matter of choice.** Money given for a hall or for prizes is kept in a fund of its own.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'Where the marks hide',
      head: ['Item', 'Income and Expenditure Account', 'Balance sheet'],
      rows: [
        ['Subscriptions', 'Members × fee', 'Due: asset. In advance: liability'],
        ['Arrears given up as lost', 'An expense, apart from subscriptions', 'Leave the amount due'],
        ['Life membership fees, spread over ten years', 'One-tenth a year', 'The rest in the Life Membership Fund'],
        ['Fee left when a life member dies', '—', 'From the Life Membership Fund to the capital fund'],
        ['Interest on investments of a prize fund', '—', 'Add to the Prize Fund, with interest due'],
        ['Prizes', 'Only what the fund cannot pay', 'Deduct from the Prize Fund'],
        ['Building paid from a building fund', 'Depreciation and upkeep only', 'Building is an asset; the amount used goes to the capital fund'],
        ['Meals served free at an event', 'A cost of the event', '—'],
        ['Sports goods, stationery, medicines', 'What was used: opening stock + purchases − closing stock', 'Closing stock: asset. Due to the dealer: liability'],
      ],
    },
  },
  {
    type: 'example',
    title: 'Worked example: from the cash summary to the balance sheet',
    md: [
      `**On 1 April 2025** a club has furniture ${n(open.furniture)}, investments of the Prize Fund ${n(open.invested)}, subscriptions due ${n(open.due)} and bank ${n(open.bank)}. Against these: Prize Fund ${n(open.prize)}, subscriptions in advance ${n(open.ahead)}, outstanding salaries ${n(open.owing)}. **Capital fund: ${r(CLUB.fund0)}.**`,
      '',
      `**Received:** subscriptions ${n(got.subs)}, entrance fees ${n(got.entrance)}, life membership fees ${n(got.life)}, interest on the prize investments ${n(got.interest)}, legacy ${n(got.legacy)}, dinner tickets ${n(got.dinner)}. **Paid:** salaries ${n(paid.salaries)}, rent ${n(paid.rent)}, dinner ${n(paid.dinner)}, prizes ${n(paid.prizes)}, furniture on 1 October ${n(paid.furniture)}, sundry ${n(paid.sundry)}. So the bank balance is ${n(CLUB.bank)}.`,
      '',
      `**Notes.** ${note.members} members owe ${r(note.fee)} each. The receipts include ${n(note.arrears)} of arrears and ${n(note.next)} for next year; the other arrears are written off. Half of the entrance fees and the legacy are capitalised. One-tenth of the life fees is income each year. The prize investments earn ${note.pct}%. Salaries of ${n(note.owing)} are outstanding, and rent of ${n(note.prepaid)} is prepaid. Furniture loses 10% a year.`,
      '',
      `**Income:** subscriptions ${n(CLUB.income)}, entrance fees ${n(got.entrance / 2)}, life members ${n(got.life - CLUB.lifeLeft)}, dinner ${n(got.dinner - paid.dinner)}. **Expenditure:** salaries ${n(CLUB.salaries)}, rent ${n(CLUB.rent)}, sundry ${n(paid.sundry)}, arrears written off ${n(CLUB.lost)}, depreciation ${n(CLUB.worn)}. **Surplus: ${r(CLUB.surplus)}.**`,
      `**Subscriptions due:** ${n(CLUB.income)} − ${n(open.ahead)} − (${n(got.subs)} − ${n(note.arrears)} − ${n(note.next)}) = ${n(CLUB.due)}.`,
      `**Prize Fund:** ${n(open.prize)} + ${n(CLUB.interest)} − ${n(paid.prizes)} = ${n(CLUB.prize)}; interest of ${n(CLUB.interest - got.interest)} is still due.`,
    ].join('\n'),
    table: {
      caption: 'Balance sheet on 31 March 2026 (₹)',
      head: ['Funds and liabilities', '₹', 'Assets', '₹'],
      rows: [
        [`Capital fund: ${n(CLUB.fund0)} + ${n(CLUB.surplus)} + ${n(got.entrance / 2)} + ${n(got.legacy)}`, n(CLUB.fund1), 'Furniture', n(open.furniture + paid.furniture - CLUB.worn)],
        ['Prize Fund', n(CLUB.prize), 'Investments of the Prize Fund', n(open.invested)],
        ['Life Membership Fund', n(CLUB.lifeLeft), 'Interest due on them', n(CLUB.interest - got.interest)],
        ['Subscriptions in advance', n(note.next), 'Subscriptions due', n(CLUB.due)],
        ['Outstanding salaries', n(note.owing), 'Prepaid rent', n(note.prepaid)],
        ['—', '—', 'Bank', n(CLUB.bank)],
        ['Total', n(CLUB.liabilities), 'Total', n(CLUB.assets)],
      ],
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'text',
    md: [
      '**Special funds with a life of their own**',
      'Treat a special fund as a small club inside the club. It is credited with gifts for its purpose, with the interest its investments earn (received or due), and with a profit when an investment is sold. It is debited with what its purpose costs, and with a loss on its investments.',
      '',
      '**A building fund is different at the end.** Paying the builder turns money into a building, so the fund is not used up by the payment. When the building is ready, the amount spent out of the fund is transferred to the capital fund, and the building stays among the assets.',
      '',
      '**Restaurant and bar.** Draw up a small Trading Account. Purchases come from the suppliers’ account, not from the payments. Wages of the cook and depreciation of the kitchen are charged there. Food used for something else leaves the restaurant at cost.',
      '',
      '**Goods that are used up**, such as balls, stationery or medicines, are worked out in the same way, but nothing is sold: opening stock and purchases, less closing stock, are the expense of the year.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: from income back to cash',
    md: [
      `The Income and Expenditure Account of a society shows subscriptions ${n(B.v.income)}, transfer from the Life Membership Fund ${n(B.v.share)}, salaries ${n(B.v.salaries)}, rent ${n(B.v.rent)}, subscriptions written off ${n(B.b.writtenOff)} and depreciation ${n(B.v.dep)}. Entrance fees of ${n(B.v.entrance)} were capitalised. The bank balance at the start was ${n(B.v.bank)}.`,
      '',
      `**Subscriptions:** ${n(B.v.income)} + ${n(B.b.dueStart)} due at the start − ${n(B.b.writtenOff)} written off − ${n(B.b.dueEnd)} due at the end − ${n(B.b.aheadStart)} paid ahead last year + ${n(B.b.aheadEnd)} paid ahead now = ${r(B.subs)}.`,
      `**Salaries:** ${n(B.v.salaries)} + ${n(B.v.owe0)} − ${n(B.v.owe1)} = ${r(B.salaries)}. **Rent:** ${n(B.v.rent)} − ${n(B.v.pre0)} + ${n(B.v.pre1)} = ${r(B.rent)}.`,
      `**Furniture** went from ${n(B.v.furn0)} to ${n(B.v.furn1)} after depreciation: ${n(B.v.furn1)} + ${n(B.v.dep)} − ${n(B.v.furn0)} = ${r(B.furniture)} was bought.`,
      `**Life Membership Fund** went from ${n(B.v.life0)} to ${n(B.v.life1)}: ${n(B.v.life1)} + ${n(B.v.share)} − ${n(B.v.life0)} = ${r(B.life)} came in.`,
      '',
      `**Bank at the end:** ${n(B.v.bank)} + ${n(B.subs)} + ${n(B.v.entrance)} + ${n(B.life)} − ${n(B.salaries)} − ${n(B.rent)} − ${n(B.furniture)} = **${r(B.bank)}**.`,
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'steps',
    title: 'Order of work for a full problem',
    steps: [
      { title: 'Opening capital fund', md: 'All assets on the first day, less liabilities **and special funds**. Take balances as they stood then, before write-offs and depreciation of the year.' },
      { title: 'Subscriptions', md: 'Start from members × fee when it is given. Draw up the account with four balances and any write-off.' },
      { title: 'Funds', md: 'One small account for each fund. Nothing that belongs to a fund goes to income.' },
      { title: 'Trading Account and events', md: 'Strike the profit of the restaurant, and one net figure for each event.' },
      { title: 'Surplus and balance sheet', md: 'Adjust the expenses, find the surplus, and carry it to the capital fund with the capital receipts. Find the bank balance if it is not given.' },
    ],
  },
  {
    type: 'why',
    md: [
      '**Why does a building fund go to the capital fund when the building is ready?**',
      'The fund was a promise: this money is kept for the building. Once the building stands, the promise has been kept, and nobody can ask for the money any more. What the club has gained for good belongs to its capital fund.',
      '',
      'It would be wrong to deduct the cost from the fund and to show no building. The club would seem to have spent its wealth, while the hall is there for all to see. It would be wrong as well to leave the fund as it is, since readers would think that money for a building is still waiting.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Receipts and Payments Account', 'A summary of the cash book: all money of the year, of any year and any kind, between two cash balances.', 'A loan received and a roller bought both stand in it.', 'Leaving out capital items.'),
  card('c1', 'Income and Expenditure Account', 'Revenue items of this year only, received or not. The balance is a surplus or a deficit.', 'Subscriptions due for March are in; those for April are not.', 'Entering the full price of furniture.'),
  card('c2', 'Subscriptions received, from the income', 'Income + due at the start − written off − due at the end − in advance at the start + in advance at the end.', '₹ 2,40,000 + ₹ 12,000 − ₹ 2,000 − ₹ 15,000 − ₹ 5,000 + ₹ 8,000 = ₹ 2,38,000.', 'Forgetting the arrears that were written off.'),
  card('c2', 'Subscriptions due when the members are counted', 'Members × fee − received for this year − received last year for this year. Add old arrears that are still good.', '80 × ₹ 2,000 − ₹ 1,43,000 − ₹ 3,000 = ₹ 14,000.', 'Leaving out arrears of the year before.'),
  card('c3', 'Entrance fees', 'Income or capital, as the rules of the club say. State the treatment you use.', 'Half of ₹ 12,000 to income, half to the capital fund.', 'Using one treatment in one statement and another in the next.'),
  card('c3', 'Legacy', 'Money left by will. It is capitalised, unless the will or the rules of the club say otherwise.', 'Legacy ₹ 25,000: add it to the capital fund.', 'Adding it to the income of the year.'),
  card('c3', 'Life membership fees spread over years', 'Credit the fees to a fund and transfer an equal share to income each year.', '₹ 40,000 over ten years: ₹ 4,000 is income, ₹ 36,000 stays.', 'Taking the whole receipt as income.'),
  card('c3', 'When a life member dies', 'What is left of the fee moves from the Life Membership Fund to the capital fund.', 'Fee ₹ 10,000, three of ten years gone: ₹ 7,000 is moved.', 'Leaving it in the fund.'),
  card('c4', 'What a special fund is credited and debited with', 'Credited: gifts for its purpose, interest earned, profit on its investments. Debited: spending on its purpose, and losses.', '₹ 52,000 + ₹ 4,000 − ₹ 5,000 = ₹ 51,000.', 'Crediting only the interest received.'),
  card('c4', 'Building fund put to use', 'Building Fund Dr. To Capital Fund, with the amount used. The building stays an asset.', 'Hall ₹ 2,00,000 paid from the fund: the capital fund rises by ₹ 2,00,000.', 'Deducting the building from the fund and showing neither.'),
  card('c5', 'Profit of a restaurant or bar', 'Sales − (opening stock + purchases − closing stock − food used otherwise) − its own wages and depreciation.', 'Purchases = paid − due at the start + due at the end.', 'Taking the payments as the purchases.'),
  card('c5', 'Sports goods or stationery used', 'Opening stock + purchases − closing stock. Purchases = paid − due at the start + due at the end.', '₹ 8,000 + (₹ 50,000 − ₹ 6,000 + ₹ 9,000) − ₹ 11,000 = ₹ 50,000.', 'Charging the amount paid to the dealer.'),
  card('c5', 'Net result of an event', 'All tickets sold, paid or not, less all costs, paid or not.', 'Tickets ₹ 18,000, costs ₹ 11,000: ₹ 7,000 is income.', 'Comparing the money received with the money paid.'),
  card('c6', 'Items that never enter a Receipts and Payments Account', 'Depreciation, losses on assets, write-offs and transfers between funds.', 'Transfer of ₹ 5,000 from the Life Membership Fund: no receipt.', 'Entering depreciation as a payment.'),
  card('c6', 'Fees that came into a fund', 'Closing fund + transferred out − opening fund.', '₹ 47,000 + ₹ 5,000 − ₹ 40,000 = ₹ 12,000 received.', 'Taking the growth of the fund as the receipt.'),
  card('c7', 'Opening capital fund', 'Assets − liabilities − special funds, all as they stood on the first day.', '₹ 1,48,000 − ₹ 59,000 = ₹ 89,000.', 'Leaving the Prize Fund inside the capital fund.'),
  card('c7', 'Closing capital fund', 'Opening fund + surplus (or − deficit) + capital receipts + transfers from other funds.', '₹ 89,000 + ₹ 58,500 + ₹ 6,000 + ₹ 25,000 = ₹ 1,78,500.', 'Adding a capital receipt that is inside the surplus already.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'The bank balance of a society rose by ₹ 80,000 in the year. The treasurer reports a surplus of ₹ 80,000. The society received a loan of ₹ 50,000 and paid ₹ 35,000 for a computer on the last day. Nothing else needs an adjustment. What is the surplus?',
    hints: ['Which receipts and payments of the year are neither income nor expense?'],
    working: 'The loan is no income, so it comes out: ₹ 80,000 − ₹ 50,000 = ₹ 30,000. The computer is no expense, so it goes back in: ₹ 30,000 + ₹ 35,000 = ₹ 65,000. It was bought on the last day, so there is no depreciation.',
    explanation: 'The surplus is ₹ 65,000.',
    choices: [
      ['₹ 30,000', 'Took out the loan, and left the computer as an expense.', 'The computer is an asset that will serve the society for years.', 'key'],
      ['₹ 95,000', 'Turned both items the wrong way round.', 'The loan raised the bank balance without being income. The computer lowered it without being an expense.'],
      '₹ 65,000',
      ['₹ 1,15,000', 'Added the computer back, and left the loan in.', 'A loan has to be paid back. It is not income.'],
    ],
  },
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'Subscriptions due on 31 March 2026 are ₹ 18,000. Of these, ₹ 3,000 are owed for 2024-25 by a member who has moved abroad and will not pay. Arrears of ₹ 11,000 stood in the books on 1 April 2025. How is the ₹ 3,000 treated in the accounts for the year ended 31 March 2026?',
    hints: ['Was it income of this year?', 'Is it still worth anything?'],
    working: 'The ₹ 3,000 was income of 2024-25 and part of the opening arrears. It is lost now, so it is an expense of 2025-26, and the amount due falls to ₹ 15,000.',
    explanation: 'It is charged as an expense, and subscriptions due are shown at ₹ 15,000.',
    choices: [
      ['Deduct it from the opening capital fund', 'Corrected last year for something learnt this year.', 'On 1 April 2025 the member still owed the money, and nothing was known.', 'key'],
      ['Add it to the subscriptions of 2025-26', 'Treated an old claim as income of this year.', 'It belonged to 2024-25, and it will never be received.'],
      ['Leave it among the subscriptions due', 'Kept an asset that is worth nothing.', 'A claim that will not be paid is taken out of the assets.'],
      'Charge it as an expense, and show ₹ 15,000 as due',
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'complex',
    text: 'A society has a Medal Fund of ₹ 24,000, all invested at 7%. In the year the interest was received in full, medals cost ₹ 3,100, and nothing was given to the fund. The treasurer credited the interest to income and debited the medals to expenditure. How do the surplus and the fund change when this is put right?',
    hints: ['Take both entries out of income, and put them where they belong.'],
    working: 'Interest: ₹ 24,000 × 7% = ₹ 1,680. Taking both entries out changes the surplus by − ₹ 1,680 + ₹ 3,100 = + ₹ 1,420. The fund becomes ₹ 24,000 + ₹ 1,680 − ₹ 3,100 = ₹ 22,580.',
    explanation: 'The surplus rises by ₹ 1,420, and the fund falls by ₹ 1,420.',
    choices: [
      'The surplus rises by ₹ 1,420, and the fund falls by ₹ 1,420',
      ['The surplus falls by ₹ 1,420, and the fund rises by ₹ 1,420', 'Turned the correction the wrong way round.', 'Income had borne the medals, which cost more than the interest brought in.', 'key'],
      ['The surplus falls by ₹ 1,680, and the fund rises by ₹ 1,680', 'Moved the interest and forgot the medals.', 'The cost of the medals belongs to the fund too.'],
      ['The surplus rises by ₹ 3,100, and the fund falls by ₹ 3,100', 'Moved the medals and forgot the interest.', 'What the investments earn belongs to the fund too.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'The canteen of a society has sales of ₹ 90,000 and food costing ₹ 58,000 was used in the kitchen. Of this, food costing ₹ 4,000 went into lunches for the staff of the office, which the society gives them free. The cook is paid ₹ 24,000. What is entered in the Income and Expenditure Account?',
    hints: ['Who should bear the lunches of the office staff?'],
    working: 'Food for sales: ₹ 58,000 − ₹ 4,000 = ₹ 54,000. Canteen profit: ₹ 90,000 − ₹ 54,000 − ₹ 24,000 = ₹ 12,000. The lunches, ₹ 4,000, are a cost of the office staff.',
    explanation: 'Income: canteen profit of ₹ 12,000. Expenditure: staff lunches of ₹ 4,000.',
    choices: [
      ['Canteen profit of ₹ 12,000, and nothing for the lunches', 'Took the food out of the canteen, and charged it nowhere.', 'The food was used up. The office bears its cost.', 'key'],
      'Canteen profit of ₹ 12,000, and staff lunches of ₹ 4,000 as an expense',
      ['Canteen profit of ₹ 36,000, and staff lunches of ₹ 4,000 as an expense', 'Left out the wages of the cook.', 'The cook works for the canteen, so the wages are its cost.'],
      ['Canteen profit of ₹ 8,000, and staff lunches of ₹ 4,000 as an expense', 'Charged the lunches twice.', 'They leave the cost of the canteen before they are charged to the office.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'The Life Membership Fund of a society was ₹ 1,50,000 on 1 April 2025 and ₹ 1,62,000 on 31 March 2026. During the year ₹ 14,000 was transferred to income, and ₹ 6,000 to the capital fund for members who had died. What amount for life membership is in the Receipts and Payments Account?',
    hints: ['Two transfers made the fund smaller. What must have come in?'],
    working: 'Fees received = ₹ 1,62,000 + ₹ 14,000 + ₹ 6,000 − ₹ 1,50,000 = ₹ 32,000.',
    explanation: 'Life membership fees of ₹ 32,000 were received.',
    choices: [
      ['₹ 12,000', 'Took the growth of the fund as the receipt.', 'The two transfers left the fund in the same year.', 'key'],
      ['₹ 26,000', 'Left out the transfer to the capital fund.', 'It made the fund smaller too, without any payment.'],
      ['₹ 46,000', 'Counted the transfer to income twice.', 'It left the fund once.'],
      '₹ 32,000',
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: a club from cash to balance sheet, and back'),
  cardsLevel(T, 2, 'Cards: treatments and formulas'),
  questionLevel(T, 3, 'recognition', 'Which statement, which fund?', 10, 0.8, {
    templateIds: ['A39.true-three-statements', 'A39.tf-three-statements', 'A39.receipt-under-the-rules', 'A39.true-restaurant-and-events'],
    handwrittenIds: hwIds(T, 1),
  }),
  questionLevel(T, 4, 'practice', 'First figures', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'] }),
  questionLevel(T, 5, 'guided', 'Step by step: members, funds, restaurant', 8, 0.7, {
    templateIds: ['A39.subscriptions-due-from-members', 'A39.receipts-that-are-income', 'A39.fund-after-a-sale-of-investments', 'A39.profit-of-the-restaurant'],
    handwrittenIds: hwIds(T, 4),
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Working back, and the capital fund', 10, 0.7, {
    templateIds: ['A39.sports-goods-used-in-the-year', 'A39.from-income-back-to-cash', 'A39.cash-paid-for-equipment', 'A39.opening-fund-with-overdraft-and-prizes', 'A39.true-capital-fund', 'A39.match-fund-event-and-entry'],
    handwrittenIds: hwIds(T, 2),
  }),
  questionLevel(T, 7, 'complex', 'Several rules at once', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 3, 5) }),
  questionLevel(T, 8, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 9, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 150 }),
];

const glossary = [
  { term: 'Receipts and Payments Account', definition: 'A summary of the cash book of a club for a year, between the opening and the closing balance of cash and bank.' },
  { term: 'Income and Expenditure Account', definition: 'The account of the revenue items of one year of an organisation that does not aim at profit.' },
  { term: 'Surplus', definition: 'The excess of income over expenditure in a year. A deficit is the opposite.' },
  { term: 'Capital fund', definition: 'What a club owns, less its liabilities and its special funds. Also called the accumulated fund.' },
  { term: 'Entrance fee', definition: 'A single amount that a new member pays on joining, apart from the yearly subscription.' },
  { term: 'Legacy', definition: 'Money or property that a person leaves to the organisation by will.' },
  { term: 'Life Membership Fund', definition: 'Fees paid once for membership for life, as far as they have not yet been transferred to income.' },
  { term: 'Endowment', definition: 'A gift of which only the income may be spent, usually for a stated purpose.' },
  { term: 'Special fund', definition: 'Money kept for one purpose, such as prizes or a building, and shown apart from the capital fund.' },
  { term: 'Capitalised receipt', definition: 'A receipt that is added to the capital fund directly, and not through the surplus.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P06',
    unitId: 'P06-M3',
    unitTitle: 'Final accounts: commercial, not-for-profit and incomplete records',
    title: 'Not-for-profit organisations: all three statements',
    summary:
      'Clubs and societies in full: subscriptions with arrears, advances and write-offs; entrance fees, legacies, donations and life membership under the rules of the club; special funds with investments of their own and a building fund put to use; a restaurant, events and goods used up; receipts and payments worked back from income; and the capital fund at both ends of the year.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
