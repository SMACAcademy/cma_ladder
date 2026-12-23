/**
 * A11 Final accounts of non-manufacturing entities: the topic pack (concepts, lesson, cards, hand-written
 * questions, ladder and glossary). Final accounts of a sole trader in the horizontal (T) form, with the
 * closing adjustments taught at Foundation.
 */
import { formatRupees as r } from '@/engine/math/money';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Card, Concept, LessonBlock, Question } from '../types';

const T = 'A11';
const HW = 'hw';

const TF_ASK = 'State whether the statement is true or false, and give a reason.';
const FY_END = 'The financial year ends on 31 March.';
const WHOLE_RUPEES = 'Give the answer in whole rupees.';

// ---------------------------------------------------------------- concepts

const concepts: Concept[] = [
  {
    id: 'c1',
    title: 'Trading Account and gross profit',
    oneLiner: 'The Trading Account sets net sales and closing stock against opening stock, net purchases and direct expenses to find the gross profit.',
    links: ['c2', 'c7', 'c9'],
  },
  {
    id: 'c2',
    title: 'Profit and Loss Account and net profit',
    oneLiner: 'The Profit and Loss Account starts from the gross profit, charges indirect expenses and losses, adds other incomes and finds the net profit.',
    links: ['c1', 'c4', 'c3'],
  },
  {
    id: 'c3',
    title: 'Balance Sheet, capital and marshalling',
    oneLiner: 'The Balance Sheet lists capital and liabilities against assets on the last day, arranged in the order of liquidity or of permanence.',
    links: ['c2', 'c6'],
  },
  {
    id: 'c4',
    title: 'Outstanding, prepaid, accrued and advance items',
    oneLiner: 'Expenses and incomes are adjusted to what belongs to the year, and each adjustment also appears in the Balance Sheet.',
    links: ['c2', 'c3'],
  },
  {
    id: 'c5',
    title: 'Depreciation, bad debts and provisions',
    oneLiner: 'Depreciation and the provision for doubtful debts are charged against profit and also reduce the asset.',
    links: ['c2', 'c3'],
  },
  {
    id: 'c6',
    title: 'The proprietor: interest on capital and drawings, goods withdrawn and samples',
    oneLiner: 'Interest on capital is an expense credited to capital, interest on drawings an income charged to the proprietor; goods withdrawn and samples leave purchases at cost.',
    links: ['c3', 'c1'],
  },
  {
    id: 'c7',
    title: 'Abnormal loss of goods',
    oneLiner: 'Goods lost by fire or theft are credited to the Trading Account at cost; the part the insurer will not pay is a loss in the Profit and Loss Account.',
    links: ['c1', 'c2'],
  },
  {
    id: 'c8',
    title: 'Closing and adjusting entries',
    oneLiner: 'Adjusting entries bring the year’s figures up to date; closing entries empty the nominal accounts into the Trading and Profit and Loss Accounts and carry the result to capital.',
    links: ['c4', 'c2'],
  },
  {
    id: 'c9',
    title: 'Manufacturing Account',
    oneLiner: 'A firm that makes its own goods first draws up a Manufacturing Account to find the cost of goods manufactured, which takes the place of purchases in the Trading Account.',
    links: ['c1'],
  },
];

// ---------------------------------------------------------------- lesson

/** The worked example: Meera Textiles, year ended 31 March 2026. Figures are checked in the pack test. */
export const EXAMPLE = {
  capital: 200000,
  drawings: 36000,
  furniture: 80000,
  openingStock: 60000,
  purchases: 310000,
  sales: 520000,
  wages: 18000,
  carriageIn: 4000,
  salaries: 66000,
  rent: 33000,
  insurance: 6000,
  debtors: 70000,
  creditors: 45000,
  bank: 82000,
  closingStock: 75000,
  outstandingSalaries: 6000,
  prepaidInsurance: 1500,
  depRate: 10,
  furtherBadDebts: 2000,
  provisionRate: 5,
  withdrawn: 4000,
} as const;

const E = EXAMPLE;
const purchasesNet = E.purchases - E.withdrawn;
const tradingDebit = E.openingStock + purchasesNet + E.wages + E.carriageIn;
const GP = E.sales + E.closingStock - tradingDebit;
const dep = (E.furniture * E.depRate) / 100;
const remainingDebtors = E.debtors - E.furtherBadDebts;
const provision = (remainingDebtors * E.provisionRate) / 100;
const badDebtCharge = E.furtherBadDebts + provision;
const salariesCharged = E.salaries + E.outstandingSalaries;
const insuranceCharged = E.insurance - E.prepaidInsurance;
const plDebit = salariesCharged + E.rent + insuranceCharged + dep + badDebtCharge;
const NP = GP - plDebit;
const closingCapital = E.capital + NP - E.drawings - E.withdrawn;
const BS_TOTAL = closingCapital + E.creditors + E.outstandingSalaries;
const assetsTotal = E.furniture - dep + E.closingStock + (remainingDebtors - provision) + E.prepaidInsurance + E.bank;

export const EXAMPLE_RESULT = { GP, NP, closingCapital, BS_TOTAL, assetsTotal };

const TB_ROWS: [string, number, 'dr' | 'cr'][] = [
  ['Capital', E.capital, 'cr'],
  ['Drawings', E.drawings, 'dr'],
  ['Furniture and Fittings', E.furniture, 'dr'],
  ['Opening Stock', E.openingStock, 'dr'],
  ['Purchases', E.purchases, 'dr'],
  ['Sales', E.sales, 'cr'],
  ['Wages', E.wages, 'dr'],
  ['Carriage Inwards', E.carriageIn, 'dr'],
  ['Salaries', E.salaries, 'dr'],
  ['Rent', E.rent, 'dr'],
  ['Insurance', E.insurance, 'dr'],
  ['Sundry Debtors', E.debtors, 'dr'],
  ['Sundry Creditors', E.creditors, 'cr'],
  ['Cash at Bank', E.bank, 'dr'],
];
const tbTotal = TB_ROWS.filter((x) => x[2] === 'dr').reduce((s, x) => s + x[1], 0);

export const EXAMPLE_TB = {
  head: ['Particulars', 'Dr ₹', 'Cr ₹'],
  rows: [...TB_ROWS.map(([label, n, side]) => [label, side === 'dr' ? r(n) : '—', side === 'cr' ? r(n) : '—']), ['Total', r(tbTotal), r(tbTotal)]],
};

export const EXAMPLE_ADJUSTMENTS = [
  `Closing stock on 31 March 2026 was valued at ${r(E.closingStock)}.`,
  `Salaries of ${r(E.outstandingSalaries)} for March 2026 are still unpaid.`,
  `Insurance prepaid at the year end is ${r(E.prepaidInsurance)}.`,
  `Charge depreciation on Furniture and Fittings at ${E.depRate}% a year.`,
  `Write off a further ${r(E.furtherBadDebts)} as bad debts and make the provision for doubtful debts ${E.provisionRate}% of the remaining debtors.`,
  `The proprietor took goods costing ${r(E.withdrawn)} for personal use; no entry has been made.`,
];

const lessonChecks: Question[] = [
  {
    id: 'lesson:A11:01',
    templateId: 'lesson',
    topicId: T,
    conceptId: 'c4',
    kind: 'numeric',
    difficulty: 'easy',
    marks: 2,
    prompt: {
      text: `Rent paid by Sahil Electricals during the year ended 31 March 2026 is ${r(66000)}, as shown in the trial balance. Rent of ${r(6000)} for March 2026 is still unpaid. What amount of rent is charged in the Profit and Loss Account?`,
    },
    conventions: [FY_END, WHOLE_RUPEES],
    hints: ['The account carries the rent of the whole year, paid or not.'],
    working: [{ title: 'Rent charged', text: `${r(66000)} + ${r(6000)} = ${r(72000)}` }],
    explanation: `The unpaid rent of ${r(6000)} belongs to this year, so it is added: ${r(72000)}. It is also shown as a current liability.`,
    unit: 'rupees',
    answer: 72000,
    tolerance: 0,
    display: r(72000),
    errors: [
      { value: 60000, mistake: 'Deducted the outstanding rent.', why: 'Rent still to be paid adds to this year’s charge.', key: true },
      { value: 66000, mistake: 'Used the trial balance figure.', why: 'The trial balance shows only what was paid.' },
      { value: 6000, mistake: 'Gave only the outstanding rent.', why: 'The question asks for the rent of the whole year.' },
    ],
  },
  {
    id: 'lesson:A11:02',
    templateId: 'lesson',
    topicId: T,
    conceptId: 'c3',
    kind: 'tf',
    difficulty: 'easy',
    marks: 2,
    prompt: {
      text: `${TF_ASK}\n\nIn the worked example, the goods of ${r(E.withdrawn)} taken by the proprietor change the gross profit but leave the closing capital of Meera Pillai unchanged.`,
    },
    conventions: [],
    hints: ['Follow both effects: purchases, and drawings.', 'Does a lower purchases figure change the net profit?'],
    working: [
      {
        title: 'Check the statement',
        text: `Purchases fall by ${r(E.withdrawn)}, so the gross profit and the net profit rise by ${r(E.withdrawn)}; drawings rise by the same ${r(E.withdrawn)}. The two cancel in the capital.`,
      },
    ],
    explanation: `True. The profit rises by ${r(E.withdrawn)} and the drawings rise by ${r(E.withdrawn)}, so the closing capital is the same as if the goods had never been bought.`,
    answer: true,
    reason: `Taking the goods out of purchases raises the profit by ${r(E.withdrawn)}, and adding them to drawings takes the same ${r(E.withdrawn)} off the capital, so the capital does not change.`,
    errors: [
      {
        value: false,
        mistake: 'Followed only one of the two effects.',
        why: 'The goods leave purchases (raising profit) and go to drawings (lowering capital) by the same amount.',
        key: true,
      },
    ],
  },
];

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Meera Pillai closes the books of Meera Textiles**',
      'Meera Pillai runs a cotton fabrics shop in Kochi. On 31 March the ledger is balanced and a trial balance agrees. Now Meera wants to know two things: did the shop make money this year, and what does the business own and owe today?',
      '',
      'The trial balance alone cannot say. Some of the year’s salaries are still unpaid. Part of the insurance paid covers next year. The furniture is a year older. A few customers will never pay. And Meera took some cloth home for the family, which nobody recorded.',
      '',
      'So the accountant first brings each figure up to date: these are the **adjustments**. Then the figures are sorted into three statements. The **Trading Account** shows what the shop made on buying and selling cloth. The **Profit and Loss Account** shows what was left after running the shop. The **Balance Sheet** shows what the business owns and owes on 31 March.',
    ].join('\n'),
  },
  {
    type: 'why',
    md: [
      '**Why adjust at all?**',
      'Profit compares what a year earned with what it cost to earn it. The cash paid or received in a year is not the same thing: salaries for March belong to this year even if they are paid in April, and insurance paid for next year does not.',
      'Each adjustment brings an expense or an income to the amount that belongs to the year, and leaves behind an asset or a liability on the last day. That is why every adjustment outside the trial balance appears twice.',
    ].join('\n'),
  },
  {
    type: 'text',
    md: [
      '**From the story to the rule**',
      '• **Trading Account** (debit side): opening stock, purchases less returns, and **direct expenses** such as wages and carriage inwards. Credit side: sales less returns, and closing stock. The balance is the **gross profit**.',
      '• **Profit and Loss Account**: starts with the gross profit; debits the **indirect expenses** (salaries, rent, insurance, carriage outwards, depreciation, bad debts) and losses; credits other incomes. The balance is the **net profit**, added to capital.',
      '• **Balance Sheet**: capital (opening capital + net profit + interest on capital − drawings − interest on drawings) and liabilities on one side, assets on the other. Both sides agree.',
      '',
      'An item already **inside** the trial balance appears **once** in the final accounts. An adjustment given **outside** it appears **twice**: once in the Trading or Profit and Loss Account, once in the Balance Sheet (or in capital).',
      '',
      '**A firm that makes its goods** draws up one more account first. The **Manufacturing Account** collects opening work-in-progress, raw materials consumed, factory wages and factory overheads, and deducts closing work-in-progress. The balance is the **cost of goods manufactured**, carried to the Trading Account in place of purchases. Raw materials consumed are the opening stock plus purchases less the closing stock.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'The two effects of the usual adjustments',
      head: ['Adjustment', 'First effect', 'Second effect'],
      rows: [
        ['Closing stock', 'Credit side of the Trading Account', 'Current asset'],
        ['Outstanding expense', 'Added to the expense', 'Current liability'],
        ['Prepaid expense', 'Deducted from the expense', 'Current asset'],
        ['Accrued income', 'Added to the income', 'Current asset'],
        ['Income received in advance', 'Deducted from the income', 'Current liability'],
        ['Depreciation', 'Debited to the Profit and Loss Account', 'Deducted from the asset'],
        ['Further bad debts and provision', 'Debited to the Profit and Loss Account (old provision taken off)', 'Deducted from sundry debtors'],
        ['Interest on capital', 'Debited to the Profit and Loss Account', 'Added to capital'],
        ['Interest on drawings', 'Credited to the Profit and Loss Account', 'Added to drawings (less capital)'],
        ['Goods withdrawn by the proprietor', 'Deducted from purchases, at cost', 'Added to drawings (less capital)'],
        ['Free samples', 'Deducted from purchases, at cost', 'Added to advertisement'],
        ['Goods sent on approval, not yet accepted, but recorded as sold', 'Deducted from sales at the selling price; the goods join the closing stock at cost', 'Deducted from sundry debtors at the selling price; the goods are part of the stock'],
        ['Goods lost by fire, partly insured', 'Credit side of the Trading Account, at cost', 'Claim is a current asset; the rest is a loss in the Profit and Loss Account'],
      ],
    },
  },
  { type: 'check', question: lessonChecks[0] as Question },
  {
    type: 'example',
    title: 'Worked example: the facts',
    md: [
      'Trial balance of Meera Textiles on 31 March 2026, with these adjustments:',
      ...EXAMPLE_ADJUSTMENTS.map((a, i) => `${i + 1}. ${a}`),
    ].join('\n'),
    table: EXAMPLE_TB,
  },
  {
    type: 'steps',
    title: 'Worked example: the final accounts',
    steps: [
      {
        title: 'Working notes',
        md: [
          `Purchases less goods withdrawn: ${r(E.purchases)} − ${r(E.withdrawn)} = ${r(purchasesNet)}`,
          `Salaries: ${r(E.salaries)} + ${r(E.outstandingSalaries)} = ${r(salariesCharged)}; insurance: ${r(E.insurance)} − ${r(E.prepaidInsurance)} = ${r(insuranceCharged)}`,
          `Depreciation: ${r(E.furniture)} × ${E.depRate}% = ${r(dep)}`,
          `Provision: (${r(E.debtors)} − ${r(E.furtherBadDebts)}) × ${E.provisionRate}% = ${r(provision)}; bad debts and provision charged: ${r(E.furtherBadDebts)} + ${r(provision)} = ${r(badDebtCharge)}`,
        ].join('\n'),
      },
      {
        title: 'Trading Account',
        md: `Debit: opening stock ${r(E.openingStock)}, purchases ${r(purchasesNet)}, wages ${r(E.wages)}, carriage inwards ${r(E.carriageIn)} (total ${r(tradingDebit)}). Credit: sales ${r(E.sales)}, closing stock ${r(E.closingStock)}. **Gross profit ${r(GP)}**.`,
      },
      {
        title: 'Profit and Loss Account',
        md: `Gross profit ${r(GP)} less salaries ${r(salariesCharged)}, rent ${r(E.rent)}, insurance ${r(insuranceCharged)}, depreciation ${r(dep)}, bad debts and provision ${r(badDebtCharge)} (total ${r(plDebit)}). **Net profit ${r(NP)}**.`,
      },
      {
        title: 'Capital',
        md: `${r(E.capital)} + net profit ${r(NP)} − drawings ${r(E.drawings)} − goods withdrawn ${r(E.withdrawn)} = **${r(closingCapital)}**`,
      },
      {
        title: 'Balance Sheet',
        md: [
          `Liabilities: capital ${r(closingCapital)}, sundry creditors ${r(E.creditors)}, outstanding salaries ${r(E.outstandingSalaries)}.`,
          `Assets: furniture ${r(E.furniture - dep)}, closing stock ${r(E.closingStock)}, debtors ${r(remainingDebtors - provision)}, prepaid insurance ${r(E.prepaidInsurance)}, cash at bank ${r(E.bank)}.`,
          `Both sides total **${r(BS_TOTAL)}**.`,
        ].join('\n'),
      },
    ],
  },
  {
    type: 'why',
    md: [
      '**Why the Balance Sheet agrees**',
      'Every adjustment is a double entry: one effect in the profit, one in an asset, a liability or the capital. The trial balance agreed before the adjustments, and each adjustment adds equal debits and credits, so once the net profit is carried to capital the two sides must agree again.',
      'If they do not, look for an adjustment shown only once.',
    ].join('\n'),
  },
  { type: 'check', question: lessonChecks[1] as Question },
];

// ---------------------------------------------------------------- cards

const card = (n: number, conceptId: string, front: string, back: string, example: string, usualMistake: string): Card => ({
  id: `A11.card-${String(n).padStart(2, '0')}`,
  conceptId,
  front,
  back,
  example,
  usualMistake,
});

const cards: Card[] = [
  card(1, 'c1', 'What does the Trading Account find?', 'The gross profit: net sales and closing stock less opening stock, net purchases and direct expenses.', `Sales ${r(500000)}, closing stock ${r(60000)}; opening stock ${r(50000)}, purchases ${r(380000)}, wages ${r(20000)}: gross profit ${r(110000)}.`, 'Putting salaries or carriage outwards in the Trading Account; they are indirect expenses.'),
  card(2, 'c1', 'Direct or indirect: which expenses go to the Trading Account?', 'Only the costs of buying goods and bringing them ready for sale: wages, carriage inwards, freight, customs duty on purchases.', `Carriage inwards ${r(8000)} goes to the Trading Account; carriage outwards ${r(6000)} goes to the Profit and Loss Account.`, 'Treating every carriage as a direct expense; carriage outwards is a selling expense.'),
  card(3, 'c2', 'What does the Profit and Loss Account find?', 'The net profit: gross profit plus other incomes, less indirect expenses and losses. It is added to capital.', `Gross profit ${r(110000)} + commission ${r(5000)} − expenses ${r(70000)} = net profit ${r(45000)}.`, 'Starting the Profit and Loss Account without the gross profit, or leaving out other incomes.'),
  card(4, 'c2', 'Effect on profit of leaving an adjustment out', 'An expense left out overstates profit; an income left out understates it; by the full amount.', `Outstanding salaries of ${r(5000)} not recorded: net profit overstated by ${r(5000)}.`, 'Doubling the error, or thinking only the Balance Sheet is affected.'),
  card(5, 'c3', 'How is closing capital worked out?', 'Opening capital + net profit + interest on capital − drawings − goods withdrawn − interest on drawings.', `${r(300000)} + ${r(60000)} + ${r(15000)} − ${r(40000)} − ${r(5000)} − ${r(1000)} = ${r(329000)}.`, 'Forgetting goods withdrawn, or adding interest on drawings instead of deducting it.'),
  card(6, 'c3', 'Order of liquidity and order of permanence', 'Liquidity lists the most easily turned into cash first (cash in hand); permanence lists the most lasting first (goodwill, land and buildings).', `Cash in hand ${r(12000)} comes first by liquidity, last by permanence.`, 'Mixing the two orders in one Balance Sheet.'),
  card(7, 'c4', 'Outstanding expense: two effects', 'Added to the expense, and shown as a current liability.', `Wages paid ${r(40000)}, outstanding ${r(4000)}: wages charged ${r(44000)}; outstanding wages ${r(4000)} a liability.`, 'Deducting the outstanding amount, or showing it as an asset.'),
  card(8, 'c4', 'Prepaid expense, accrued income, income received in advance', 'Prepaid: less from the expense, an asset. Accrued: added to the income, an asset. In advance: less from the income, a liability.', `Insurance ${r(12000)} paid on 1 January for a year: prepaid ${r(9000)} (9 months) on 31 March.`, 'Counting the months already used as the prepaid part.'),
  card(9, 'c5', 'Bad debts and the provision in the Profit and Loss Account', 'Charge = bad debts + further bad debts + new provision − old provision.', `Bad debts ${r(3000)} + further ${r(2000)} + new provision ${r(9000)} − old ${r(7000)} = ${r(7000)}.`, 'Charging the new provision in full and ignoring the old one.'),
  card(19, 'c5', 'Debtors in the Balance Sheet', 'Sundry debtors − further bad debts − new provision for doubtful debts, as a current asset.', `${r(180000)} − ${r(4000)} − 5% of ${r(176000)} = ${r(167200)}.`, 'Working out the provision before taking off the further bad debts.'),
  card(17, 'c9', 'What does the Manufacturing Account find?', 'The cost of goods manufactured: opening work-in-progress + raw materials consumed + factory wages + factory overheads − closing work-in-progress.', `${r(10000)} + ${r(300000)} + ${r(150000)} + ${r(50000)} − ${r(15000)} = ${r(495000)}.`, 'Including office salaries or selling expenses, which belong to the Profit and Loss Account.'),
  card(18, 'c9', 'Raw materials consumed', 'Opening stock of raw materials + purchases and carriage inwards on them − closing stock of raw materials.', `${r(20000)} + ${r(310000)} − ${r(30000)} = ${r(300000)}.`, 'Bringing the closing stock of raw materials into the Trading Account; only finished goods belong there.'),
  card(20, 'c2', 'Commission of a manager on net profit', 'Before charging the commission: profit × rate ÷ 100. After charging it: profit × rate ÷ (100 + rate). It is an expense, and a liability until it is paid.', `Profit before commission ${r(110000)}, rate 10%: ${r(11000)} on the profit before charging it; ${r(10000)} on the profit after charging it.`, 'Taking 10% of the profit before commission when the rate is on the profit left after it.'),
  card(11, 'c6', 'Goods withdrawn by the proprietor', 'Drawings A/c Dr, Purchases A/c Cr, at cost (not selling price).', `Goods costing ${r(6000)} (selling price ${r(8000)}) taken: Drawings Dr ${r(6000)}, Purchases Cr ${r(6000)}.`, 'Crediting Sales at the selling price; nothing was sold.'),
  card(12, 'c6', 'Interest on capital and interest on drawings', 'Interest on capital: P&L Dr, Capital Cr. Interest on drawings: Drawings Dr, P&L (income) Cr.', `Capital ${r(200000)} at 6%: interest ${r(12000)} debited to P&L and added to capital.`, 'Treating interest on capital as an income of the business.'),
  card(13, 'c7', 'Goods lost by fire, partly insured', 'Credit the Trading Account with the cost; the claim is an asset; the part not covered is debited to the P&L.', `Cost ${r(40000)}, claim ${r(30000)}: Trading Cr ${r(40000)}; claim ${r(30000)} asset; loss ${r(10000)} in P&L.`, 'Charging the whole cost as the loss and ignoring the claim.'),
  card(14, 'c7', 'Normal loss or abnormal loss?', 'A normal, expected loss stays in the cost of goods; only an abnormal loss (fire, theft, flood) is shown separately.', `Evaporation of oil worth ${r(1500)} each year: normal, not shown separately.`, 'Showing every shortage as an abnormal loss.'),
  card(15, 'c8', 'Closing entries for the Trading Account', 'Trading A/c Dr, to opening stock, purchases and direct expenses; sales and closing stock Dr, Trading A/c Cr.', `Closing stock ${r(75000)}: Closing Stock A/c Dr, Trading A/c Cr ${r(75000)}.`, 'Reversing the entry; the account being closed goes on the side opposite its balance.'),
  card(16, 'c8', 'Last closing entries', 'Net profit: P&L A/c Dr, Capital A/c Cr. Drawings: Capital A/c Dr, Drawings A/c Cr.', `Net profit ${r(84100)}: P&L Dr, Capital Cr ${r(84100)}.`, 'Closing the drawings to the Profit and Loss Account; drawings are not an expense.'),
];

// ---------------------------------------------------------------- hand-written questions

const base = (n: number, conceptId: string, kind: Question['kind'], difficulty: Question['difficulty'], marks: number) => ({
  id: `${HW}:${T}:${String(n).padStart(2, '0')}`,
  templateId: 'handwritten',
  topicId: T,
  conceptId,
  kind,
  difficulty,
  marks,
});

const handwritten: Question[] = [
  {
    ...base(1, 'c1', 'tf', 'easy', 2),
    kind: 'tf',
    prompt: { text: `${TF_ASK}\n\nFreight and cartage paid by Imran Crockery House to bring goods bought from another city to its shop is debited to the Profit and Loss Account.` },
    conventions: [],
    hints: ['Is the cost part of getting the goods to the shop?'],
    working: [{ title: 'Check the statement', text: 'Freight and cartage on purchases are a cost of bringing the goods in: a direct expense.' }],
    explanation: 'False. Freight and cartage paid on goods bought are a direct expense, debited to the Trading Account.',
    answer: false,
    reason: 'Freight and cartage on purchases are part of the cost of bringing goods to the place of sale, so they are a direct expense of the Trading Account.',
    errors: [{ value: true, mistake: 'Treated a cost of bringing in purchases as a running expense.', why: 'Costs of getting goods to the shop are direct expenses.', key: true }],
  },
  {
    ...base(2, 'c5', 'tf', 'medium', 2),
    kind: 'tf',
    prompt: { text: `${TF_ASK}\n\nNandini Footwear made a net loss this year, so it need not keep a provision for doubtful debts on its sundry debtors.` },
    conventions: [],
    hints: ['Do the doubtful debts depend on whether the year made a profit?'],
    working: [{ title: 'Check the statement', text: 'A provision meets an expected loss on debtors whatever the result of the year.' }],
    explanation: 'False. A provision is an expense of the year and is made whether there is a profit or a loss.',
    answer: false,
    reason: 'A provision for doubtful debts covers a loss expected on debtors, so it is charged even in a year of loss.',
    errors: [{ value: true, mistake: 'Thought a provision needs a profit.', why: 'The debts are doubtful whatever the result of the year.', key: true }],
  },
  {
    ...base(3, 'c3', 'tf', 'easy', 2),
    kind: 'tf',
    prompt: { text: `${TF_ASK}\n\nIn the Balance Sheet of Tara Book House, interest on capital of ${r(18000)} is added to the capital, although it is also debited to the Profit and Loss Account.` },
    conventions: [],
    hints: ['Follow both effects of the adjustment.'],
    working: [{ title: 'Check the statement', text: 'Interest on capital: Profit and Loss A/c Dr, Capital A/c Cr.' }],
    explanation: 'True. Interest on capital is an expense of the business and is credited to the proprietor’s capital.',
    answer: true,
    reason: 'Interest on capital is charged to the Profit and Loss Account as a cost of using the proprietor’s money and is credited to the capital, its second effect.',
    errors: [{ value: false, mistake: 'Thought the interest is shown only once.', why: 'Every adjustment has two effects.', key: true }],
  },
  {
    ...base(4, 'c4', 'mcq', 'easy', 1),
    kind: 'mcq',
    prompt: { text: `Rohan Sports Corner received ${r(30000)} as rent for its spare room, covering 15 months from 1 January 2026. How much of it is income received in advance on 31 March 2026?` },
    conventions: [FY_END, 'Rent is spread evenly over the months it covers.'],
    hints: ['Count the months up to 31 March: they are earned.', 'The rest is received in advance.'],
    working: [
      { title: 'Rent a month', text: `${r(30000)} ÷ 15 = ${r(2000)}` },
      { title: 'In advance', text: `12 months after 31 March × ${r(2000)} = ${r(24000)}` },
    ],
    explanation: `January to March, 3 months (${r(6000)}), are earned this year; the other 12 months, ${r(24000)}, are received in advance, a current liability.`,
    options: [
      { id: 'a', text: r(24000) },
      { id: 'b', text: r(6000) },
      { id: 'c', text: r(30000) },
      { id: 'd', text: r(22500) },
    ],
    answer: 'a',
    errors: [
      { value: 'b', mistake: 'Gave the part earned this year.', why: 'The 3 months to 31 March are this year’s income, not the advance.', key: true },
      { value: 'c', mistake: 'Treated the whole receipt as received in advance.', why: 'Three months were earned this year.' },
      { value: 'd', mistake: 'Spread the rent over 12 months instead of 15.', why: 'The receipt covers 15 months, so each month is worth one-fifteenth of it.' },
    ],
  },
  {
    ...base(5, 'c3', 'mcq', 'medium', 1),
    kind: 'mcq',
    prompt: { text: 'Which of these appears on the liabilities side of the Balance Sheet of a sole trader?' },
    conventions: [],
    hints: ['Liabilities are amounts the business owes, including to the proprietor.'],
    working: [{ title: 'Classify', text: 'Commission received in advance is owed back as a service: a liability.' }],
    explanation: 'Commission received in advance is a liability until it is earned. Accrued interest and prepaid rent are assets; drawings are deducted from capital.',
    options: [
      { id: 'a', text: 'Accrued interest on investments' },
      { id: 'b', text: 'Commission received in advance' },
      { id: 'c', text: 'Prepaid rent' },
      { id: 'd', text: 'Drawings, shown as a separate item' },
    ],
    answer: 'b',
    errors: [
      { value: 'a', mistake: 'Took income due to the business as owed by it.', why: 'Accrued income is a current asset.', key: true },
      { value: 'c', mistake: 'Took an expense paid in advance as a liability.', why: 'A prepaid expense is a current asset.' },
      { value: 'd', mistake: 'Showed drawings as a liability.', why: 'Drawings are deducted from capital.' },
    ],
  },
  {
    ...base(6, 'c7', 'mcq', 'medium', 1),
    kind: 'mcq',
    prompt: { text: `Goods costing ${r(50000)} were stolen from Deepak Steel Traders. The insurer admitted ${r(35000)}. Which treatment is correct?` },
    conventions: ['Goods lost are taken out of the Trading Account at cost.'],
    hints: ['Take the goods out of the Trading Account at cost.', 'Who bears the part not covered?'],
    working: [{ title: 'Loss', text: `${r(50000)} − ${r(35000)} = ${r(15000)}` }],
    explanation: `Trading Account credited with ${r(50000)}; the claim of ${r(35000)} is a current asset; the loss of ${r(15000)} is debited to the Profit and Loss Account.`,
    options: [
      { id: 'a', text: `Trading Account Cr ${r(50000)}; Profit and Loss Account Dr ${r(15000)}; claim ${r(35000)} a current asset` },
      { id: 'b', text: `Trading Account Cr ${r(50000)}; Profit and Loss Account Dr ${r(50000)}; claim not shown` },
      { id: 'c', text: `Trading Account Cr ${r(15000)}; claim ${r(35000)} a current asset` },
      { id: 'd', text: `Profit and Loss Account Dr ${r(15000)} only` },
    ],
    answer: 'a',
    errors: [
      { value: 'b', mistake: 'Charged the whole cost and ignored the claim.', why: 'The insurer will pay part of it.', key: true },
      { value: 'c', mistake: 'Took out only the loss not covered.', why: 'The whole cost of the goods lost leaves the Trading Account.' },
      { value: 'd', mistake: 'Left the goods in the Trading Account.', why: 'Goods neither sold nor in stock must be credited to the Trading Account.' },
    ],
  },
  {
    ...base(7, 'c1', 'numeric', 'easy', 2),
    kind: 'numeric',
    prompt: {
      text: 'Find the gross profit of Kaveri Provision Stores for the year ended 31 March 2026.',
      tables: [
        {
          head: ['Item', 'Amount'],
          rows: [
            ['Opening stock', r(45000)],
            ['Purchases', r(320000)],
            ['Purchases returns', r(6000)],
            ['Sales', r(480000)],
            ['Sales returns', r(8000)],
            ['Carriage inwards', r(5000)],
            ['Carriage outwards', r(4000)],
            ['Closing stock', r(52000)],
          ],
        },
      ],
    },
    conventions: [FY_END, WHOLE_RUPEES],
    hints: ['Net sales less the cost of goods sold.', 'Carriage outwards is a selling expense.'],
    working: [
      { title: 'Net sales', text: `${r(480000)} − ${r(8000)} = ${r(472000)}` },
      { title: 'Cost of goods sold', text: `${r(45000)} + ${r(320000)} − ${r(6000)} + ${r(5000)} − ${r(52000)} = ${r(312000)}` },
      { title: 'Gross profit', text: `${r(472000)} − ${r(312000)} = ${r(160000)}` },
    ],
    explanation: `Gross profit = ${r(472000)} − ${r(312000)} = ${r(160000)}. Carriage outwards goes to the Profit and Loss Account.`,
    unit: 'rupees',
    answer: 160000,
    tolerance: 0,
    display: r(160000),
    errors: [
      { value: 156000, mistake: 'Charged carriage outwards in the Trading Account.', why: 'It is a selling expense.', key: true },
      { value: 108000, mistake: 'Left out the closing stock.', why: 'Goods in hand were not sold.' },
      { value: 162000, mistake: 'Ignored both kinds of returns.', why: 'Returns come off sales and purchases.' },
    ],
  },
  {
    ...base(8, 'c5', 'numeric', 'medium', 3),
    kind: 'numeric',
    prompt: {
      text: `The trial balance of Vikram Paints shows sundry debtors ${r(184000)}, bad debts ${r(3000)} and a provision for doubtful debts of ${r(8000)}. Write off a further ${r(4000)} as bad debts and keep the provision at 5% of the remaining debtors. Find the net charge to the Profit and Loss Account for bad debts and the provision.`,
    },
    conventions: [FY_END, WHOLE_RUPEES, 'Bad debts and the change in the provision are shown as one net figure.'],
    hints: ['New provision on debtors after the further bad debts.', 'Take off the old provision.'],
    working: [
      { title: 'New provision', text: `(${r(184000)} − ${r(4000)}) × 5% = ${r(9000)}` },
      { title: 'Net charge', text: `${r(3000)} + ${r(4000)} + ${r(9000)} − ${r(8000)} = ${r(8000)}` },
    ],
    explanation: `Bad debts ${r(7000)} plus the rise in the provision from ${r(8000)} to ${r(9000)} give a charge of ${r(8000)}.`,
    unit: 'rupees',
    answer: 8000,
    tolerance: 0,
    display: r(8000),
    errors: [
      { value: 16000, mistake: 'Ignored the old provision.', why: 'Only the change in the provision is charged.', key: true },
      { value: 8200, mistake: 'Worked out the provision before the further bad debts.', why: 'The provision is on the remaining debtors.' },
      { value: 4000, mistake: 'Worked out the provision on the remaining debtors but did not charge the further bad debts.', why: 'They are a loss of this year as well as coming off the debtors.' },
    ],
  },
  {
    ...base(9, 'c3', 'numeric', 'complex', 4),
    kind: 'numeric',
    prompt: {
      text: 'Using the worked example of Meera Textiles in the lesson, suppose the proprietor had also been allowed interest on capital at 6% a year. What would the closing capital be?',
      tables: [{ head: ['Opening capital', 'Net profit before interest on capital', 'Drawings', 'Goods withdrawn'], rows: [[r(E.capital), r(NP), r(E.drawings), r(E.withdrawn)]] }],
    },
    conventions: [FY_END, WHOLE_RUPEES, 'No capital was brought in during the year.'],
    hints: ['Interest on capital lowers the net profit and raises the capital by the same amount.'],
    working: [
      { title: 'Interest on capital', text: `${r(E.capital)} × 6% = ${r(12000)}` },
      { title: 'Closing capital', text: `${r(E.capital)} + (${r(NP)} − ${r(12000)}) + ${r(12000)} − ${r(E.drawings)} − ${r(E.withdrawn)} = ${r(closingCapital)}` },
    ],
    explanation: `The interest cuts the net profit by ${r(12000)} and adds ${r(12000)} to capital, so the closing capital stays ${r(closingCapital)}.`,
    unit: 'rupees',
    answer: closingCapital,
    tolerance: 0,
    display: r(closingCapital),
    errors: [
      { value: closingCapital + 12000, mistake: 'Added the interest to capital but did not charge it against the profit.', why: 'Interest on capital is also an expense in the Profit and Loss Account.', key: true },
      { value: closingCapital - 12000, mistake: 'Charged the interest against the profit but did not add it to capital.', why: 'The interest is credited to the proprietor’s capital.' },
      { value: closingCapital + E.withdrawn, mistake: 'Did not deduct the goods withdrawn.', why: 'Goods taken are drawings.' },
    ],
  },
  {
    ...base(10, 'c6', 'entry', 'medium', 2),
    kind: 'entry',
    prompt: { text: `Gurpreet Sandhu, the proprietor of Gurpreet Auto Spares, took spares costing ${r(7500)} (selling price ${r(9800)}) for the family car. Pass the entry.` },
    conventions: [FY_END, 'Goods taken out of the business without a sale are recorded at cost.'],
    hints: ['Nothing was sold.', 'At cost or at selling price?'],
    working: [{ title: 'Entry', text: `Drawings A/c Dr ${r(7500)}; Purchases A/c Cr ${r(7500)}` }],
    explanation: `Goods taken for personal use are drawings at cost: Drawings A/c Dr, Purchases A/c Cr ${r(7500)}.`,
    accounts: ['Drawings A/c', 'Purchases A/c', 'Sales A/c', 'Capital A/c'],
    answer: [
      { account: 'Drawings A/c', side: 'dr', amount: 7500 },
      { account: 'Purchases A/c', side: 'cr', amount: 7500 },
    ],
    narration: 'Being goods withdrawn by the proprietor for personal use.',
    errors: [
      {
        value: [
          { account: 'Drawings A/c', side: 'dr', amount: 9800 },
          { account: 'Sales A/c', side: 'cr', amount: 9800 },
        ],
        mistake: 'Credited Sales A/c at the selling price.',
        why: 'No sale took place; the goods leave purchases at cost.',
        key: true,
      },
      {
        value: [
          { account: 'Capital A/c', side: 'dr', amount: 7500 },
          { account: 'Purchases A/c', side: 'cr', amount: 7500 },
        ],
        mistake: 'Debited Capital A/c directly.',
        why: 'Withdrawals in the year are collected in Drawings A/c, which is closed to capital at the year end.',
      },
    ],
  },
  {
    ...base(11, 'c1', 'format', 'medium', 5),
    kind: 'format',
    prompt: {
      text: 'Prepare the Trading Account of Sunita Kitchenware for the year ended 31 March 2026. Wages of ₹ 3,000 are outstanding, and goods costing ₹ 5,000 were taken by the proprietor (no entry made). Closing stock is ₹ 70,000.',
      tables: [
        {
          head: ['Particulars', 'Dr ₹', 'Cr ₹'],
          rows: [
            ['Opening Stock', r(55000), '—'],
            ['Purchases', r(290000), '—'],
            ['Purchases Returns', '—', r(10000)],
            ['Sales', '—', r(420000)],
            ['Sales Returns', r(6000), '—'],
            ['Wages', r(21000), '—'],
            ['Carriage Inwards', r(4000), '—'],
          ],
        },
      ],
    },
    conventions: [
      FY_END,
      'In the Trading Account, show purchases in one row after deducting purchases returns and goods withdrawn, and sales in one row after deducting sales returns.',
      'Longer than an exam question: this is practice in setting out a whole account or statement. The exam itself is multiple choice.',
    ],
    hints: ['Adjust wages and purchases first.', 'Gross profit balances the account.'],
    working: [
      { title: 'Purchases', text: `${r(290000)} − ${r(10000)} − ${r(5000)} = ${r(275000)}` },
      { title: 'Wages', text: `${r(21000)} + ${r(3000)} = ${r(24000)}` },
      { title: 'Gross profit', text: `${r(414000)} + ${r(70000)} − (${r(55000)} + ${r(275000)} + ${r(24000)} + ${r(4000)}) = ${r(126000)}` },
    ],
    explanation: `Net sales ${r(414000)} and closing stock ${r(70000)} exceed the debit side of ${r(358000)} by the gross profit of ${r(126000)}.`,
    title: 'Trading Account of Sunita Kitchenware for the year ended 31 March 2026',
    columns: ['Dr ₹', 'Cr ₹'],
    labels: ['To Purchases less Returns', 'To Wages', 'To Gross Profit c/d', 'By Sales less Returns', 'By Closing Stock', 'Total', 'To Salaries', 'By Drawings'],
    answer: [
      { label: 'To Opening Stock', cells: [55000, null], given: true },
      { label: 'To Purchases less Returns', cells: [275000, null] },
      { label: 'To Wages', cells: [24000, null] },
      { label: 'To Carriage Inwards', cells: [4000, null], given: true },
      { label: 'To Gross Profit c/d', cells: [126000, null] },
      { label: 'By Sales less Returns', cells: [null, 414000] },
      { label: 'By Closing Stock', cells: [null, 70000] },
      { label: 'Total', cells: [484000, 484000], subtotal: true },
    ],
    alternatives: { 'To Purchases less Returns': ['To Purchases'], 'By Sales less Returns': ['By Sales'], 'To Gross Profit c/d': ['To Gross Profit'] },
    errors: [
      { value: 'To Purchases less Returns', mistake: 'Left the goods withdrawn in purchases.', why: 'Goods taken by the proprietor come off purchases at cost.', key: true },
      { value: 'To Wages', mistake: 'Left out the outstanding wages.', why: 'Wages for the year are charged whether paid or not.' },
    ],
  },
  {
    ...base(13, 'c9', 'mcq', 'medium', 1),
    kind: 'mcq',
    prompt: { text: `Rekha Soap Works had raw materials of ${r(18000)} on 1 April 2025 and ${r(24000)} on 31 March 2026. It bought raw materials of ${r(260000)} in the year. What were the raw materials consumed?` },
    conventions: [],
    hints: ['What was there, what came in, and what is left?'],
    working: [{ title: 'Raw materials consumed', text: `${r(18000)} + ${r(260000)} − ${r(24000)} = ${r(254000)}` }],
    explanation: `Materials of ${r(278000)} were there to be used. ${r(24000)} is left, so ${r(254000)} was used.`,
    options: [
      { id: 'a', text: `${r(266000)}` },
      { id: 'b', text: `${r(254000)}` },
      { id: 'c', text: `${r(260000)}` },
      { id: 'd', text: `${r(278000)}` },
    ],
    answer: 'b',
    errors: [
      { value: 'a', mistake: 'Took the two stocks the wrong way round.', why: 'The opening stock is added and the closing stock deducted.', key: true },
      { value: 'c', mistake: 'Ignored both stocks.', why: 'Materials used are not the same as materials bought.' },
      { value: 'd', mistake: 'Did not deduct the closing stock.', why: 'What is still in hand has not been used.' },
    ],
  },
  {
    ...base(14, 'c9', 'mcq', 'complex', 2),
    kind: 'mcq',
    prompt: { text: 'Find the cost of goods manufactured by Hill View Biscuits in the year ended 31 March 2026.', tables: [{ head: ['Item', 'Amount'], rows: [['Raw materials consumed', r(320000)], ['Factory wages', r(140000)], ['Factory rent', r(36000)], ['Office salaries', r(60000)], ['Opening work-in-progress', r(12000)], ['Closing work-in-progress', r(18000)]] }] },
    conventions: [],
    hints: ['Which cost has nothing to do with the factory?'],
    working: [{ title: 'Cost of goods manufactured', text: `${r(320000)} + ${r(140000)} + ${r(36000)} + ${r(12000)} − ${r(18000)} = ${r(490000)}` }],
    explanation: `Factory costs of ${r(496000)}, plus the opening and less the closing work-in-progress, give ${r(490000)}. Office salaries go to the Profit and Loss Account.`,
    options: [
      { id: 'a', text: `${r(550000)}` },
      { id: 'b', text: `${r(502000)}` },
      { id: 'c', text: `${r(490000)}` },
      { id: 'd', text: `${r(508000)}` },
    ],
    answer: 'c',
    errors: [
      { value: 'a', mistake: 'Included office salaries.', why: 'They are not a cost of making the goods.', key: true },
      { value: 'b', mistake: 'Took the work-in-progress the wrong way round.', why: 'Opening work-in-progress is added; closing work-in-progress is deducted.' },
      { value: 'd', mistake: 'Did not deduct the closing work-in-progress.', why: 'Half-made goods are not part of the goods finished this year.' },
    ],
  },
  {
    ...base(15, 'c2', 'mcq', 'complex', 2),
    kind: 'mcq',
    prompt: { text: `The draft accounts of Tara Book House show a net profit of ${r(180000)}. Unpaid salaries of ${r(9000)}, insurance of ${r(4000)} paid for next year and depreciation of ${r(12000)} were left out. What is the correct net profit?` },
    conventions: [],
    hints: ['Which of the three raises the profit?'],
    working: [{ title: 'Correct net profit', text: `${r(180000)} − ${r(9000)} + ${r(4000)} − ${r(12000)} = ${r(163000)}` }],
    explanation: `Unpaid salaries and depreciation are expenses of the year. The insurance paid for next year comes out of this year’s expenses, so it raises the profit.`,
    options: [
      { id: 'a', text: `${r(155000)}` },
      { id: 'b', text: `${r(163000)}` },
      { id: 'c', text: `${r(181000)}` },
      { id: 'd', text: `${r(187000)}` },
    ],
    answer: 'b',
    errors: [
      { value: 'a', mistake: 'Deducted the insurance paid for next year.', why: 'It is not an expense of this year, so the profit goes up.', key: true },
      { value: 'c', mistake: 'Added the unpaid salaries.', why: 'They are an expense of this year, so the profit goes down.' },
      { value: 'd', mistake: 'Added the depreciation.', why: 'Depreciation is an expense, so the profit goes down.' },
    ],
  },
  {
    ...base(16, 'c1', 'mcq', 'easy', 1),
    kind: 'mcq',
    prompt: { text: 'Which of these is debited to the Trading Account?' },
    conventions: [],
    hints: ['Look for a cost of buying goods and bringing them in.'],
    working: [{ title: 'Classify', text: 'Freight paid on goods bought is a direct expense.' }],
    explanation: 'Freight on purchases is part of the cost of the goods, so it goes to the Trading Account. The other three are indirect expenses.',
    options: [
      { id: 'a', text: 'Rent of the office' },
      { id: 'b', text: 'Discount allowed to customers' },
      { id: 'c', text: 'Freight paid on goods sold' },
      { id: 'd', text: 'Freight paid on goods bought' },
    ],
    answer: 'd',
    errors: [
      { value: 'c', mistake: 'Took a cost of selling for a cost of buying.', why: 'Freight on goods sold is a selling expense of the Profit and Loss Account.', key: true },
      { value: 'a', mistake: 'Chose an office expense.', why: 'Office rent is a cost of running the business.' },
      { value: 'b', mistake: 'Chose a cost of collecting money.', why: 'Discount allowed has nothing to do with buying the goods.' },
    ],
  },
];

// ---------------------------------------------------------------- ladder

const hw = (...ns: number[]) => ns.map((n) => `hw:${T}:${String(n).padStart(2, '0')}`);

const ladder = [
  lessonLevel(T, 1, 'Lesson: closing the books of a trader'),
  cardsLevel(T, 2, 'Cards: statements, adjustments and entries'),
  questionLevel(T, 3, 'recognition', 'Which account, which side?', 10, 0.8, {
    kinds: ['tf', 'mcq'],
    difficulty: ['easy'],
    handwrittenIds: hw(1, 3, 4, 16),
  }),
  questionLevel(T, 4, 'practice', 'First figures and entries', 8, 0.7, {
    templateIds: ['A11.gross-profit-mcq', 'A11.cost-of-goods-sold-mcq', 'A11.expense-charged', 'A11.income-credited', 'A11.abnormal-loss-charged-mcq', 'A11.entry-outstanding-expense-mcq', 'A11.entry-prepaid-expense-mcq'],
    handwrittenIds: hw(7),
  }),
  questionLevel(T, 5, 'guided', 'Adjustments, one at a time', 6, 0.7, {
    kinds: ['numeric', 'entry', 'mcq'],
    difficulty: ['easy', 'medium'],
    conceptIds: ['c4', 'c5', 'c6', 'c7'],
    handwrittenIds: hw(6, 8, 10),
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Manufacturing, Trading and Profit and Loss Accounts', 6, 0.7, {
    templateIds: ['A11.mcq-raw-materials-consumed', 'A11.format-trading', 'A11.format-profit-and-loss', 'A11.net-profit-from-gross-profit-mcq', 'A11.mcq-effect-of-omission', 'A11.mcq-manager-commission'],
    handwrittenIds: hw(11, 13),
  }),
  questionLevel(T, 7, 'medium', 'Capital, Balance Sheet and closing entries', 6, 0.7, {
    templateIds: ['A11.closing-capital-mcq', 'A11.capital-missing-from-trial-balance-mcq', 'A11.mcq-marshalling', 'A11.entry-closing-mcq', 'A11.debtors-in-balance-sheet', 'A11.mcq-goods-on-approval-balance-sheet'],
    handwrittenIds: hw(5),
  }),
  questionLevel(T, 8, 'complex', 'Harder problems', 6, 0.7, {
    kinds: ['mcq', 'numeric', 'format'],
    difficulty: ['complex'],
    handwrittenIds: hw(9, 14, 15),
  }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 10, 0.7, {
    kinds: ['tf', 'mcq', 'numeric', 'entry', 'format'],
    difficulty: ['easy', 'medium', 'complex'],
    handwrittenIds: hw(2),
  }),
  questionLevel(T, 10, 'challenge', 'Challenge', 10, 0.6, {
    kinds: ['mcq', 'numeric', 'entry'],
    difficulty: ['medium', 'complex'],
  }),
];

// ---------------------------------------------------------------- glossary

const glossary = [
  { term: 'Final accounts', definition: 'The Trading Account, the Profit and Loss Account and the Balance Sheet prepared at the end of a year.' },
  { term: 'Gross profit', definition: 'Net sales less the cost of goods sold: the balance of the Trading Account.' },
  { term: 'Net profit', definition: 'Gross profit plus other incomes, less indirect expenses and losses: the balance of the Profit and Loss Account, added to capital.' },
  { term: 'Direct expense', definition: 'An expense of buying goods and bringing them ready for sale, such as wages, carriage inwards and freight; debited to the Trading Account.' },
  { term: 'Indirect expense', definition: 'An expense of selling goods or running the business, such as salaries, rent and carriage outwards; debited to the Profit and Loss Account.' },
  { term: 'Adjustment', definition: 'A change made at the year end so that each expense and income shows the amount of the year and each asset and liability its amount on the last day.' },
  { term: 'Outstanding expense', definition: 'An expense of the year still unpaid on the last day: added to the expense and shown as a current liability.' },
  { term: 'Prepaid expense', definition: 'Part of an expense paid that belongs to a later year: deducted from the expense and shown as a current asset.' },
  { term: 'Accrued income', definition: 'Income earned in the year but not received by the last day: added to the income and shown as a current asset.' },
  { term: 'Income received in advance', definition: 'Income received for a later year: deducted from the income and shown as a current liability.' },
  { term: 'Provision', definition: 'An amount charged against profit to meet a known liability or a fall in the value of an asset whose amount cannot be found exactly.' },
  { term: 'Abnormal loss', definition: 'A loss of goods outside the normal course of trade, such as by fire or theft; taken out of the Trading Account at cost.' },
  { term: 'Marshalling', definition: 'Arranging the items of a Balance Sheet in a set order, either of liquidity or of permanence.' },
  { term: 'Closing entries', definition: 'Entries at the year end that transfer the balances of nominal accounts to the Trading and Profit and Loss Accounts, and the result to capital.' },
  { term: 'Manufacturing Account', definition: 'An account drawn up by a firm that makes its goods, to find what the goods finished in the year cost to make.' },
  { term: 'Work-in-progress', definition: 'Goods on which work has begun but which are not finished on the last day.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P02',
    unitId: 'P02-M3',
    unitTitle: 'Preparation of final accounts',
    title: 'Final accounts of a sole proprietor',
    summary:
      'Preparing the Trading Account, the Profit and Loss Account and the Balance Sheet of a sole trader from a trial balance, with the closing adjustments: stock, outstanding and prepaid items, accrued and advance incomes, depreciation, bad debts and provisions, the proprietor’s items and abnormal losses, and the closing entries.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
