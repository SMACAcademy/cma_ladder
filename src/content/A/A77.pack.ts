/**
 * A77 Cash flow statement of a company: the topic pack. Two balance sheets and notes turned into a statement: profit rebuilt from the reserves,
 * adjustments, working capital under the heads of Schedule III, accounts for plant and investments, shares and debentures, and both methods.
 */
import { companyCashFlow } from '@/engine/accounting/companyCashFlow';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';

const T = 'A77';
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const concepts: Concept[] = [
  { id: 'c1', title: 'From two balance sheets to one statement', oneLiner: 'Every change in a balance has a cause. Rebuild the profit first, and then explain the rest.', links: ['c2', 'c4'] },
  { id: 'c2', title: 'From profit to operating profit', oneLiner: 'Clear the profit of charges without cash and of items of the other two groups.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'Working capital under Schedule III', oneLiner: 'Take only the current items that come from trading. Loans, dividends and plant go elsewhere.', links: ['c2', 'c5'] },
  { id: 'c4', title: 'Plant and investments', oneLiner: 'Draw up the account. What came in, less what was not paid in cash, is the payment.', links: ['c1', 'c5'] },
  { id: 'c5', title: 'Shares, debentures and dividends', oneLiner: 'Bonus shares, conversions and transfers bring no cash. Premiums do move cash.', links: ['c4', 'c3'] },
  { id: 'c6', title: 'Direct method and final check', oneLiner: 'Two methods give one operating figure, and closing cash agrees with the Balance Sheet.', links: ['c2', 'c5'] },
];

// ---------------------------------------------------------------- the worked example, in lakhs of rupees

/** Balances of the example on 31 March 2026 and 2027. */
export const SHEET = {
  liabilities: [['Equity share capital', 300, 380], ['Securities Premium', 20, 36], ['General Reserve', 70, 60], ['Surplus', 60, 96], ['12% Debentures', 100, 60], ['Trade payables', 64, 78], ['Payable for a machine', 0, 10], ['Provision for tax', 18, 22]],
  assets: [['Plant, at cost', 400, 500], ['Less: Accumulated depreciation', -120, -150], ['Long-term investments', 60, 40], ['Inventories', 130, 152], ['Trade receivables', 110, 134], ['Cash and bank', 52, 66]],
} as const;
export const EX = { dividend: 24, tax: 30, toReserve: 20, bonus: 30, soldCost: 50, soldDep: 35, soldPrice: 11, sharesFor: 20, premiumOnDebentures: 2, interest: 12, investmentPrice: 26 };
const e = EX;
export const pbt = 96 - 60 + e.toReserve + e.dividend + e.tax;
export const plantIn = 500 - 400 + e.soldCost;
export const plantPaid = plantIn - e.sharesFor - 10;
export const depreciation = 150 - 120 + e.soldDep;
const lossOnPlant = e.soldCost - e.soldDep - e.soldPrice;
const gainOnInvestments = e.investmentPrice - 20;
export const taxPaid = 18 + e.tax - 22;
export const issued = 380 - 300 - e.bonus - e.sharesFor;
export const flow = companyCashFlow({
  profitBeforeTax: pbt,
  adjustments: [depreciation, lossOnPlant, -gainOnInvestments, e.interest, e.premiumOnDebentures],
  workingCapital: [-(152 - 130), -(134 - 110), 78 - 64],
  taxPaid,
  investing: [-plantPaid, e.soldPrice, e.investmentPrice],
  financing: [issued + 16, -(40 + e.premiumOnDebentures), -e.interest, -e.dividend],
  opening: 52,
});

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: `In the example, suppose that the bonus issue had never been mentioned in the notes. Which wrong figure would appear first?`,
    hints: ['Two accounts were touched by the bonus issue: Equity Share Capital and General Reserve.'],
    working: `General Reserve fell by 10. With no bonus issue known, 10 would be taken as a transfer back to Surplus, and the profit would come to 80 in place of ${pbt}.`,
    explanation: 'The notes are as important as the balances. The bonus issue took 30 from General Reserve, and 20 came in from the profit.',
    choices: [
      ['The cash paid for plant', 'Looked at an account that the bonus issue does not touch.', 'Plant was taken over against other shares, which a separate note tells.'],
      ['The tax paid', 'Chose an account that has nothing to do with it.', 'The provision for tax and the charge do not change.'],
      'The profit before tax, as the transfer to General Reserve would be missed',
      ['The closing balance of cash and bank', 'Took the closing balance as a figure to be found.', 'It is given in the Balance Sheet. It would no longer agree with the statement.', 'key'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: `In the example, revenue was ₹ 900 lakh, all on credit. What does the direct method show as received from customers, in lakhs of rupees?`,
    hints: ['Trade receivables rose from 110 to 134.'],
    working: '110 + 900 − 134 = 876.',
    explanation: 'Receivables rose by 24, so 24 of the revenue has not come in yet. The indirect method deducts the same 24 from the profit.',
    choices: [
      ['924', 'Added the rise in receivables.', 'A rise means that customers still owe that part.', 'key'],
      '876',
      ['900', 'Took revenue as cash.', 'All sales were on credit, and receivables changed during the year.'],
      ['766', 'Deducted the closing receivables and forgot the opening ones.', 'What was owed at the start came in this year.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);
const m = (x: number) => (x < 0 ? `(${-x})` : String(x));

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**What the question gives, and what it wants**',
      'You receive two balance sheets, some notes, and at times the statement of profit and loss. The cash flow statement explains how cash and cash equivalents moved from the first balance to the second. Only three kinds of flow can explain it: **operating**, **investing** and **financing**.',
      '',
      '**The method in one sentence.** Take every line of the Balance Sheet, ask what changed it, and send the part that was cash to its group.',
      '',
      '**Four things hide in a change of balance:**',
      '- **Two movements in opposite directions.** Plant rises with a purchase and falls with a sale. The balance shows only the net effect.',
      '- **A deal without cash.** Bonus shares, debentures turned into shares, a building taken over for shares, a transfer to a reserve.',
      '- **A charge without cash.** Depreciation, goodwill amortised, a provision for doubtful debts.',
      '- **A sum still owed.** Interest accrued, unpaid dividend, tax payable, or a machine not yet paid for.',
      '',
      'A small ledger account for each such line brings the hidden figure out.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'Lines of the Balance Sheet and where their change leads, for a manufacturer under AS 3',
      head: ['Line', 'Ask', 'Goes to'],
      rows: [
        ['Surplus and General Reserve', 'Which transfers, dividends and bonus shares passed through them?', 'Profit before tax'],
        ['Trade receivables, inventories, trade payables, prepaid expenses', 'Did they rise or fall?', 'Working capital, in operating'],
        ['Provision for tax, advance tax', 'What was the charge of the year?', 'Tax paid, in operating'],
        ['Plant and its accumulated depreciation', 'What was sold or scrapped, and what is still owed?', 'Investing, with depreciation added back in operating'],
        ['Investments', 'At what gain or loss were they sold?', 'Investing'],
        ['Share capital and Securities Premium', 'Which shares brought no cash?', 'Financing'],
        ['Debentures and loans, with their current maturities', 'Was there a premium on redemption, or a conversion?', 'Financing'],
        ['Interest accrued, unpaid dividend', 'What became payable this year?', 'Financing'],
        ['Cash, bank and cash equivalents', 'Does the statement end at this figure?', 'The final check'],
      ],
    },
  },
  {
    type: 'example',
    title: 'Worked example: Kaveri Pumps Ltd, 2026-27',
    md: [
      'The balances are in lakhs of rupees. The company makes pumps and follows AS 3. Notes:',
      `- A dividend of ${e.dividend} was paid. The tax charge was ${e.tax}, and ${e.toReserve} was moved to General Reserve.`,
      `- Bonus shares of ${e.bonus} were issued out of General Reserve. Plant of ${e.sharesFor} was taken over for shares at face value. Other shares were issued for cash at a premium.`,
      `- A machine that had cost ${e.soldCost}, with depreciation of ${e.soldDep}, was sold for ${e.soldPrice}. Investments that had cost 20 were sold for ${e.investmentPrice}.`,
      `- Debentures of 40 were redeemed on 31 March 2027 at a premium of 5%, charged to profit. Their interest of ${e.interest} was paid in full.`,
      '',
      '**Workings**',
      `- Profit before tax: rise in Surplus 36 + transfer ${e.toReserve} + dividend ${e.dividend} + tax ${e.tax} = **${pbt}**`,
      `- Depreciation: 150 + ${e.soldDep} − 120 = **${depreciation}**. Loss on the machine: 50 − 35 − 11 = **${lossOnPlant}**`,
      `- Plant that came in: 500 + 50 − 400 = ${plantIn}. Less for shares ${e.sharesFor} and still owed 10: **${plantPaid}** paid`,
      `- Shares for cash: 80 − ${e.bonus} − ${e.sharesFor} = ${issued}, plus premium 16 = **${issued + 16}**`,
      `- Tax paid: 18 + ${e.tax} − 22 = **${taxPaid}**`,
    ].join('\n'),
    table: {
      caption: 'Balances (₹ in lakhs)',
      head: ['Balance', '31 March 2026', '31 March 2027'],
      rows: [
        ...SHEET.liabilities.map(([l, a, b]) => [l, a === 0 ? '–' : String(a), String(b)]),
        ['**Total**', '**632**', '**742**'],
        ...SHEET.assets.map(([l, a, b]) => [l, m(a), m(b)]),
        ['**Total**', '**632**', '**742**'],
      ],
    },
  },
  {
    type: 'table',
    table: {
      caption: 'Cash flow statement of Kaveri Pumps Ltd for the year ended 31 March 2027 (₹ in lakhs)',
      head: ['Particulars', 'Amount', 'Total'],
      rows: [
        ['Net profit before tax', String(pbt), '–'],
        ['Add: Depreciation', String(depreciation), '–'],
        ['Add: Loss on sale of a machine', String(lossOnPlant), '–'],
        ['Less: Profit on sale of investments', m(-gainOnInvestments), '–'],
        ['Add: Interest, and premium on redeeming debentures', String(e.interest + e.premiumOnDebentures), '–'],
        ['Operating profit before working capital changes', String(flow.operatingProfit), '–'],
        ['Rise in inventories and in trade receivables', m(-46), '–'],
        ['Rise in trade payables', '14', '–'],
        ['Tax paid', m(-taxPaid), '–'],
        ['**A. Operating activities**', '–', `**${flow.operating}**`],
        ['Plant bought', m(-plantPaid), '–'],
        ['Machine and investments sold', String(e.soldPrice + e.investmentPrice), '–'],
        ['**B. Investing activities**', '–', `**${m(flow.investing)}**`],
        ['Shares issued, with premium', String(issued + 16), '–'],
        ['Debentures redeemed, with premium', m(-42), '–'],
        ['Interest and dividend paid', m(-(e.interest + e.dividend)), '–'],
        ['**C. Financing activities**', '–', `**${m(flow.financing)}**`],
        ['**Net rise in cash (A + B + C)**', '–', `**${flow.net}**`],
        ['Cash and bank on 1 April 2026', '–', '52'],
        ['**Cash and bank on 31 March 2027**', '–', `**${flow.closing}**`],
      ],
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'why',
    md: 'Why start from profit at all, if cash is what we want? Because the gap between the two is the story. A company can report a good profit while its cash is stuck in stock and unpaid bills. The indirect method shows this gap line by line. The direct method shows where the cash came from. Both reach one figure, and a slip in either is caught by the closing balance.',
  },
  {
    type: 'steps',
    title: 'The order of work in a written question',
    steps: [
      { title: 'Read the notes and mark every deal without cash', md: 'Bonus shares, conversions, assets taken over for shares or debentures, transfers between reserves.' },
      { title: 'Rebuild the profit before tax', md: 'Change in Surplus + transfers to reserves + dividends declared in the year + tax charge. A **bonus issue** hides part of a transfer to General Reserve.' },
      { title: 'Draw up the accounts', md: 'Plant at cost, accumulated depreciation, investments, provision for tax. If plant is shown net, one account is enough: depreciation goes on the credit side.' },
      { title: 'Operating group', md: 'Add charges without cash, and interest and premium on redemption that were charged to profit. Take off gains and income from investments. Then trading items of working capital, and tax paid.' },
      { title: 'Investing group', md: 'Show purchases and sales separately. Allow for what is still owed for plant.' },
      { title: 'Financing group', md: 'Shares with their premium, debentures and preference shares with the premium paid on them, interest paid, dividends paid.' },
      { title: 'Agree the closing cash', md: 'If it does not agree, look for a line that was left out (the gap equals the line) or put on the wrong side (the gap is twice the line).' },
      { title: 'Note the deals without cash', md: 'Describe them below the statement.' },
    ],
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'text',
    md: [
      '**Points that need care**',
      '- **Provision for doubtful debts.** Add back its rise and take receivables **gross**, or take receivables **net** and leave the provision alone. Doing both counts it twice.',
      '- **Current liabilities are not all working capital.** Current maturities of a loan, interest accrued and unpaid dividend belong to financing. A supplier of plant belongs to investing.',
      '- **Overdraft.** Treat it as the question tells you. AS 3 does not name it. Many statements show its change under financing, as a borrowing.',
      '- **Business bought for shares.** Its plant and its stock came in without cash. Take the plant out of the purchases of plant, and the stock out of the change in inventories.',
      '- **Plant revalued.** The rise is no purchase. Remove it from the change in the balance.',
      '- **Foreign currency held.** The effect of a new rate on it stands after the three groups, so that opening and closing cash agree.',
      '',
      '**The direct method** changes only the operating group: received from customers, paid to suppliers, paid to employees, paid for other expenses, tax paid. Depreciation, provisions and losses on assets do not appear, because nobody is paid.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);
const cards = [
  card('c1', 'Profit before tax from the reserves', 'Change in Surplus + transfers to reserves + dividends declared in the year + tax charge.', '36 + 20 + 24 + 30 = 110 lakh.', 'Leaving out last year’s final dividend, declared this year.'),
  card('c1', 'Transfer to General Reserve when bonus shares were issued', 'Closing balance − opening balance + bonus shares issued out of it.', '60 − 70 + 30 = 20 lakh.', 'Taking the change in the reserve as the transfer.'),
  card('c1', 'Dividend proposed after the year-end', 'Not in the statement. Only the notes give it.', 'Proposed in May 2027: paid, if declared, in 2027-28.', 'Adding it to this year’s financing payments.'),
  card('c2', 'Premium on redeeming debentures, charged to profit', 'Add it back in operating. Show it with the redemption under financing.', 'Face value 40, premium 2: financing payment 42 lakh.', 'Leaving it in operating cash.'),
  card('c2', 'Rise in the provision for doubtful debts', 'Add it back and take receivables gross. Or take receivables net and do nothing else.', 'Gross rise 50, provision up 8: 8 − 50 = −42.', 'Adding it back and using net receivables.'),
  card('c2', 'Loss on a scrapped machine', 'Add it back. Investing shows nothing, as nothing came in.', 'Book value ₹ 60,000, scrap nil: add ₹ 60,000.', 'Showing the book value as an investing receipt.'),
  card('c3', 'Current items that are not working capital here', 'Current maturities, short-term loans, interest accrued, unpaid dividend, and suppliers of plant.', 'Payable for a machine up by 10: less paid for plant.', 'Taking every current liability as working capital.'),
  card('c3', 'Tax paid', 'Opening provision + charge − closing provision, each less advance tax.', '18 + 30 − 22 = 26 lakh.', 'Deducting the charge of the year.'),
  card('c4', 'Plant bought, from an account at cost', 'Closing + cost of plant sold or scrapped − opening.', '500 + 50 − 400 = 150 lakh.', 'Using the book value of what was sold.'),
  card('c4', 'Plant bought, from an account at net value', 'Closing + depreciation + book value of plant sold − opening.', '350 + 65 + 15 − 280 = 150 lakh.', 'Using the cost of what was sold.'),
  card('c4', 'Depreciation of the year', 'Closing accumulated depreciation + depreciation on plant sold − opening.', '150 + 35 − 120 = 65 lakh.', 'Taking the rise of 30 as the charge.'),
  card('c4', 'Business bought for shares', 'Outside the statement. Remove its plant from additions and its stock from the change in inventories.', 'Plant taken over for shares: described in a note.', 'Showing it as an investing payment and a financing receipt.'),
  card('c5', 'Cash from an issue of shares', 'Rise in share capital − bonus shares − shares for other assets − conversions + premium received.', '80 − 30 − 20 + 16 = 46 lakh.', 'Taking the whole rise in share capital.'),
  card('c5', 'Preference shares redeemed at a premium', 'Financing payment: face value + premium. The transfer to Capital Redemption Reserve is no flow.', 'Face value 10 lakh, premium 5%: 10.5 lakh.', 'Counting the transfer to the reserve as a payment.'),
  card('c5', 'Dividend paid', 'Opening unpaid dividend + declared in the year − closing unpaid dividend.', '2 + 24 − 3 = 23 lakh.', 'Taking the dividend proposed for the year.'),
  card('c6', 'Received from customers', 'Opening receivables + credit sales − bad debts − closing receivables.', '110 + 900 − 134 = 876 lakh.', 'Leaving out debts written off.'),
  card('c6', 'Closing cash does not agree: where to look', 'Gap equal to a line: it was left out. Gap twice a line: it is on the wrong side.', 'Gap 12, and a gain of 6 was added: take it off.', 'Entering a balancing figure.'),
  card('c6', 'Exchange rate and foreign cash', 'On a line of its own, after the three groups.', 'US $ 1,000 held, rate up by ₹ 2: ₹ 2,000.', 'Showing it under financing.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c3',
    difficulty: 'easy',
    text: 'Other current liabilities of a manufacturer rose by ₹ 1,90,000: interest accrued on a loan ₹ 40,000, advances from customers ₹ 1,20,000 and unpaid dividend ₹ 30,000. How much of the rise is added in the operating group under AS 3?',
    hints: ['Who is owed the money: a lender, a shareholder or a customer?'],
    working: 'Only the advances from customers arise from trading: ₹ 1,20,000.',
    explanation: 'Interest accrued and unpaid dividend are used to find the interest and the dividend paid, which are financing.',
    choices: [
      ['₹ 1,90,000', 'Took the whole line of the Balance Sheet.', 'The line holds items of two groups, and the note to it has to be read.', 'key'],
      ['₹ 1,60,000', 'Took the interest accrued as trading.', 'For a manufacturer, interest paid is financing.'],
      ['₹ 1,50,000', 'Took the unpaid dividend as trading.', 'It is owed to shareholders.'],
      '₹ 1,20,000',
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'complex',
    text: 'Plant is shown net of depreciation at ₹ 52,00,000, against ₹ 45,00,000 a year ago. Land inside this figure was revalued upwards by ₹ 6,00,000. Depreciation was ₹ 5,00,000. A machine with a book value of ₹ 2,00,000 was sold for ₹ 2,60,000. How much was paid for new plant?',
    hints: ['Remove the rise that cost nothing, and add back what lowered the balance.'],
    working: '52,00,000 − 45,00,000 = 7,00,000. Less revaluation 6,00,000 = 1,00,000. Add depreciation 5,00,000 and book value 2,00,000 = ₹ 8,00,000.',
    explanation: 'The revaluation raised the balance without cash. The price of ₹ 2,60,000 is a separate investing receipt.',
    choices: [
      ['₹ 14,00,000', 'Forgot the revaluation.', 'It is a rise in value and not a purchase.', 'key'],
      '₹ 8,00,000',
      ['₹ 8,60,000', 'Added back the price of the machine.', 'The balance fell by the book value of the machine.'],
      ['₹ 5,40,000', 'Deducted the price of the machine from the purchase.', 'AS 3 shows the purchase and the sale separately.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'complex',
    text: 'Debentures of ₹ 10,00,000 fell due. The holders of ₹ 7,00,000 took equity shares in exchange, and the others were paid ₹ 3,00,000 with a premium of ₹ 15,000. In the same year the company issued other shares for ₹ 5,00,000 in cash. What is the net financing flow of these deals?',
    hints: ['Three deals: a conversion, a repayment and an issue.'],
    working: '5,00,000 − 3,15,000 = ₹ 1,85,000 received.',
    explanation: 'The conversion of ₹ 7,00,000 moved no cash. It is described below the statement.',
    choices: [
      ['₹ 5,15,000 paid', 'Showed the converted debentures as repaid.', 'Their holders took shares and no cash.', 'key'],
      ['₹ 2,00,000 received', 'Left out the premium.', 'It was paid in cash with the face value.'],
      ['₹ 8,85,000 received', 'Took the shares given on conversion as issued for cash.', 'The holders paid with their debentures.'],
      '₹ 1,85,000 received',
    ],
  },
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'Preference shares of ₹ 8,00,000 were redeemed at a premium of 10%, met from Securities Premium. Debentures of ₹ 5,00,000 were redeemed at a premium of 4%, charged to profit. How much is added back to the profit before tax for the two premiums?',
    hints: ['Which of the two premiums has the profit felt?'],
    working: 'Only the premium on the debentures was charged to profit: 4% of 5,00,000 = ₹ 20,000.',
    explanation: 'Both premiums are part of the financing payments. Only the one that lowered the profit is added back.',
    choices: [
      ['₹ 1,00,000', 'Added back both premiums.', 'The premium of ₹ 80,000 went to Securities Premium and never lowered the profit.', 'key'],
      '₹ 20,000',
      ['₹ 80,000', 'Chose the wrong premium.', 'This one was met from Securities Premium.'],
      ['Nothing', 'Took a premium on redemption for an operating cost.', 'The premium charged to profit is a payment to lenders, so it has to be moved to financing.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'The three groups of a cash flow statement add up to a fall of ₹ 3,20,000. Cash and cash equivalents in the Balance Sheet fell by ₹ 2,90,000. The company holds a bank account in US dollars. What is the most likely reason, if there was no slip?',
    hints: ['Some changes in the rupee value of cash are not flows.'],
    working: 'Difference: −2,90,000 − (−3,20,000) = + ₹ 30,000, a gain on the dollar balance.',
    explanation: 'AS 3 shows the effect of exchange rates on foreign cash after the three groups. It explains such a difference.',
    choices: [
      'The rupee value of the dollar account rose by ₹ 30,000',
      ['The rupee value of the dollar account fell by ₹ 30,000', 'Took the effect the wrong way.', 'A fall in value would make the fall in cash larger than the flows show.', 'key'],
      ['Depreciation of ₹ 30,000 was not added back', 'Named a slip.', 'The question rules slips out, and depreciation is not a reason for a true difference.'],
      ['Bonus shares of ₹ 30,000 were issued', 'Named a deal without cash.', 'It changes neither the flows nor the cash.'],
    ],
  },
  {
    conceptId: 'c2',
    difficulty: 'complex',
    text: 'Up to last year a company valued its stock at cost less 10%, and the last Balance Sheet shows it at ₹ 4,50,000. This year it changed to cost, and closing stock is ₹ 5,80,000. The whole effect of the change is in this year’s operating profit of ₹ 6,00,000 before working capital changes. No other working capital item changed. What is the cash generated from operations?',
    hints: ['Did the change in valuation bring in any cash? Use the same basis for the profit and for the stock.'],
    working: 'Figures as they stand: 6,00,000 − (5,80,000 − 4,50,000) = ₹ 4,70,000. Both at cost: opening stock 4,50,000 ÷ 0.9 = 5,00,000, so profit is 5,50,000 and stock rose by 80,000: again ₹ 4,70,000.',
    explanation: 'A new way of valuing stock moves no cash. It raises the profit and the stock by the same ₹ 50,000, so the two effects cancel out.',
    choices: [
      ['₹ 5,20,000', 'Put the opening stock at cost, but left the gain of ₹ 50,000 in the profit.', 'If the stock is restated, the profit has to be restated too.', 'key'],
      ['₹ 4,20,000', 'Took the gain out of the profit, but left the opening stock at the old value.', 'The rise of ₹ 1,30,000 in stock already takes the gain out.'],
      '₹ 4,70,000',
      ['₹ 7,30,000', 'Added the rise in stock.', 'More stock ties up cash, so a rise is deducted.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: two balance sheets and one statement'),
  cardsLevel(T, 2, 'Cards: accounts and adjustments'),
  questionLevel(T, 3, 'recognition', 'Know the way', 10, 0.8, { templateIds: ['A77.true-from-two-balance-sheets', 'A77.match-figure-and-account', 'A77.true-method-and-checks', 'A77.match-payment-and-its-working', 'A77.tf-shares-and-debentures'], handwrittenIds: hwIds(T, 1) }),
  questionLevel(T, 4, 'practice', 'One account, one figure', 10, 0.7, { templateIds: ['A77.depreciation-of-the-year', 'A77.dividend-paid-in-cash', 'A77.cash-paid-to-employees', 'A77.cash-at-the-end-of-the-year'] }),
  questionLevel(T, 5, 'guided', 'Two accounts together, step by step', 8, 0.7, { templateIds: ['A77.profit-after-tax-from-two-reserves', 'A77.investments-sold-gain-to-capital-reserve', 'A77.debentures-redeemed-and-issued', 'A77.operating-cash-after-tax'] }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'From profit to operating cash', 10, 0.7, { templateIds: ['A77.true-adjustments-to-profit', 'A77.net-adjustment-to-profit', 'A77.use-of-a-current-item', 'A77.other-expenses-paid', 'A77.operating-cash-after-tax'], handwrittenIds: hwIds(T, 4) }),
  questionLevel(T, 7, 'medium', 'Investing, financing and the final check', 10, 0.7, { templateIds: ['A77.net-cash-used-in-financing', 'A77.debentures-redeemed-and-issued', 'A77.investments-sold-gain-to-capital-reserve', 'A77.use-of-a-current-item'], handwrittenIds: hwIds(T, 5) }),
  questionLevel(T, 8, 'complex', 'Company cases', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 2, 3, 6) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 180 }),
];

const glossary = [
  { term: 'Working account', definition: 'A ledger account drawn up only to find a missing figure, such as the plant bought.' },
  { term: 'Non-cash deal', definition: 'A deal that changes the Balance Sheet without cash, such as plant taken over for shares.' },
  { term: 'Appropriation', definition: 'A use of profit after tax, such as a dividend or a transfer to a reserve.' },
  { term: 'Operating profit before working capital changes', definition: 'Profit before tax, cleared of charges without cash and of investing and financing items.' },
  { term: 'Cash generated from operations', definition: 'Operating profit after working capital changes and before tax paid.' },
  { term: 'Current maturities', definition: 'The part of a long-term loan to be repaid within twelve months.' },
  { term: 'Capital Redemption Reserve', definition: 'A reserve built from profits when preference shares are redeemed without a fresh issue.' },
  { term: 'Conversion', definition: 'Debentures or loans exchanged for shares of the company.' },
  { term: 'Gross and net receivables', definition: 'Receivables before and after deducting the provision for doubtful debts.' },
  { term: 'Effect of exchange rate changes on cash', definition: 'The change in the rupee value of foreign cash held, shown after the three groups.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P10',
    unitId: 'P10-M3',
    unitTitle: 'Cash flow statement',
    title: 'Cash flow statement of a company',
    summary:
      'A company’s cash flow statement from two balance sheets and notes: profit rebuilt from the reserves and adjusted, working capital chosen from the heads of Schedule III, accounts for plant, investments, tax, shares and debentures, deals without cash left out, both methods for operating cash, and closing cash agreed with the Balance Sheet.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
