/**
 * C19 Contract costing: the topic pack. The Contract Account, plant at the site by both methods, work
 * certified and uncertified, retention, price terms, profit on contracts that are not finished, work in
 * progress in the balance sheet, and where the accounting standard parts from the costing convention.
 */
import { contractWip, escalation, estimatedProfit, notionalProfit, profitTaken } from '@/engine/costing/contract';
import { formatRupees as r } from '@/engine/math/money';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from './costing.helpers';

const T = 'C19';

const concepts: Concept[] = [
  { id: 'c1', title: 'The Contract Account', oneLiner: 'Each contract has its own account; nearly every cost at the site is direct, and what is unused, returned or lost comes out.', links: ['c2', 'c3'] },
  { id: 'c2', title: 'Plant at the site', oneLiner: 'Charge the depreciation, or debit the cost and credit the value left: the contract bears the same amount.', links: ['c1', 'c7'] },
  { id: 'c3', title: 'Certified work and retention money', oneLiner: 'Certified work is at contract price, uncertified work at cost, and part of each certificate is held back.', links: ['c1', 'c5'] },
  { id: 'c4', title: 'Price terms', oneLiner: 'A price may be fixed, may move with input prices under an escalation clause, or may be cost plus a profit.', links: ['c1', 'c3'] },
  { id: 'c5', title: 'Notional profit and the share taken', oneLiner: 'By the costing convention, nothing, one-third or two-thirds is taken as the work goes on, cut for cash not received.', links: ['c3', 'c6'] },
  { id: 'c6', title: 'Contracts near completion', oneLiner: 'When the cost still to come can be estimated, profit on the whole contract is shared out by work or by cost.', links: ['c5', 'c8'] },
  { id: 'c7', title: 'Work in progress in the balance sheet', oneLiner: 'Work certified and uncertified, less the profit held back and the cash received; next year it is brought down and the rest of the profit follows.', links: ['c5', 'c2'] },
  { id: 'c8', title: 'What the accounting standard requires', oneLiner: 'Published accounts take profit by stage of completion, make no cut for cash, and show an expected loss at once.', links: ['c5', 'c6'] },
];

// ---------------------------------------------------------------- the worked example

/** Nira Bridges, a footbridge at ₹ 40,00,000, year to 31 March 2026. */
export const YEAR = {
  price: 4_000_000, materials: 1_260_000, returned: 20_000, site: 40_000, wages: 700_000, owed: 20_000,
  direct: 90_000, office: 120_000, plant: 300_000, depPct: 20, certified: 2_400_000, uncertified: 60_000, paid: 80,
} as const;
export const DEP = (YEAR.plant * YEAR.depPct) / 100;
export const COST = YEAR.materials - YEAR.returned - YEAR.site + YEAR.wages + YEAR.owed + YEAR.direct + YEAR.office + DEP;
export const CASH = (YEAR.certified * YEAR.paid) / 100;
export const NOTIONAL = notionalProfit(YEAR.certified, YEAR.uncertified, COST);
export const SHARE = profitTaken({ notional: NOTIONAL, certified: YEAR.certified, price: YEAR.price, cash: CASH });
export const WIP = contractWip(YEAR.certified, YEAR.uncertified, SHARE.reserve, CASH);

/** The same contract a few months from the end. */
export const LATE = { price: 4_000_000, costToDate: 3_285_000, costToCome: 365_000, certified: 3_400_000, cash: 2_720_000 } as const;
export const WAYS = estimatedProfit(LATE);
/** What the standard would show at the end of the first year, with total cost estimated at the same figure. */
export const BY_STAGE = (WAYS.total * COST) / WAYS.totalCost;

/** The same contract finished in its second year, at the cost that was estimated. */
export const OPENING = YEAR.certified + YEAR.uncertified - SHARE.reserve;
export const SECOND_COST = WAYS.totalCost - COST;
export const SECOND_PROFIT = YEAR.price - OPENING - SECOND_COST;

/** Cement cost ₹ 6,00,000 after a rise of 20%; the clause passes on 50% of the rise beyond 5%. */
export const CLAUSE = { spent: 600_000, rise: 20, free: 5, share: 50 } as const;
export const RISE = escalation(CLAUSE.spent, CLAUSE.rise, CLAUSE.free, CLAUSE.share);

const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });
const n = (x: number) => r(x).replace('₹ ', '');

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c5',
    difficulty: 'easy',
    text: `In the worked example, suppose the contract price were ${r(5_000_000)} and every other figure stayed the same. How much profit would be taken?`,
    hints: ['What part of the price would then be certified?'],
    working: `${r(YEAR.certified)} ÷ ${r(5_000_000)} = 48%, which is below one-half. One-third is taken: ${r(NOTIONAL)} × 1/3 × 80% = ${r(72_000)}.`,
    explanation: `${r(72_000)}. With 48% certified the fraction drops to one-third.`,
    choices: [
      [r(144_000), 'Kept the fraction of two-thirds.', 'Less than one-half of the new price is certified.', 'key'],
      r(72_000),
      [r(90_000), 'Did not reduce the share for cash.', 'The share is multiplied by 80%, the part of the certificate that was paid.'],
      [r(0), 'Thought it was too early to take any profit.', 'Nothing is taken only below one-fourth.'],
    ],
  },
  {
    conceptId: 'c8',
    difficulty: 'medium',
    text: 'A contract at ₹ 50,00,000 is 40% complete. It is now certain that it will cost ₹ 53,00,000 in all. How much loss do the published accounts show, under the accounting standard?',
    hints: ['Can part of a loss that is already expected be left for next year?'],
    working: 'Expected loss: ₹ 53,00,000 − ₹ 50,00,000 = ₹ 3,00,000. The stage of the work does not matter.',
    explanation: '₹ 3,00,000. An expected loss is shown in full as soon as it is known.',
    choices: [
      ['₹ 1,20,000', 'Took 40% of the loss.', 'Profit is taken by stage; an expected loss is not.', 'key'],
      ['₹ 2,00,000', 'Took two-thirds of the loss.', 'Two-thirds belongs to profit under the costing convention.'],
      '₹ 3,00,000',
      ['Nothing until the work ends', 'Waited for the loss to happen.', 'A loss that is foreseen must be shown at once.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**One bridge, one account**',
      'Nira Bridges is building a footbridge for a town. The work will take almost two years, all of it at one site and for one customer, called the **contractee**. The firm opens an account for this contract alone and collects in it everything the bridge costs. This is **contract costing**: job costing for large work done away from the works.',
      '',
      'Because the site serves one contract, nearly every cost is direct: materials, wages, a sub-contractor’s bill, crane hire, even the site supervisor. Only head office costs have to be shared among contracts.',
      '',
      'Some things come out again. Materials returned to the store, or moved to another contract, leave at cost. Materials still lying at the site are carried down to next year. Materials stolen or burnt go to the Costing Profit and Loss Account, because a theft does not build a bridge. If the contractee supplies material free, there is no cost, so only a note is made.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'Plant at the site: two ways, one result',
      head: ['Way', 'Debit', 'Credit', 'Suits'],
      rows: [
        ['Charge the depreciation', `Depreciation ${r(DEP)}`, 'Nothing', 'Plant that moves from site to site'],
        ['Debit the plant', `Cost ${r(YEAR.plant)}`, `Value left ${r(YEAR.plant - DEP)}`, 'Plant sent to one site for a long time'],
        ['Net charge either way', r(DEP), '—', 'Hired plant: the hire is a direct expense'],
      ],
    },
  },
  {
    type: 'steps',
    title: 'From the cost of work to the profit taken',
    steps: [
      { title: 'Cost of work to date', md: 'Add all costs, wages owed included. Take off materials returned, lost or left at the site, and the value of plant if its cost was debited.' },
      { title: 'Work certified', md: 'The architect certifies approved work at **contract price**. If only cash is given, divide it by the percentage paid. The rest is **retention money**.' },
      { title: 'Notional profit', md: 'Work certified + work uncertified **at cost** − cost of work to date.' },
      { title: 'The fraction', md: 'Work certified ÷ contract price. Below one-fourth: nothing. From one-fourth to below one-half: one-third. From one-half on: two-thirds. A **loss** is charged in full at any stage.' },
      { title: 'The cut for cash', md: 'Multiply by cash received ÷ work certified. What is not taken is held back in work in progress.' },
    ],
  },
  {
    type: 'example',
    title: 'Worked example: Nira Bridges, year to 31 March 2026',
    md: [
      `The contract price is ${r(YEAR.price)}. Materials sent were ${r(YEAR.materials)}, of which ${r(YEAR.returned)} went back and ${r(YEAR.site)} is at the site. Wages paid were ${r(YEAR.wages)} and ${r(YEAR.owed)} is owed. Direct expenses were ${r(YEAR.direct)} and the share of office costs ${r(YEAR.office)}. Plant costing ${r(YEAR.plant)} was there all year and loses ${YEAR.depPct}% a year. Work certified is ${r(YEAR.certified)}, ${YEAR.paid}% of it paid. Uncertified work cost ${r(YEAR.uncertified)}.`,
      '',
      `Notional profit is ${r(YEAR.certified)} + ${r(YEAR.uncertified)} − ${r(COST)} = **${r(NOTIONAL)}**. With 60% of the price certified, two-thirds is taken, cut to 80% for cash: ${r(NOTIONAL)} × 2/3 × 80% = **${r(SHARE.taken)}**. The other ${r(SHARE.reserve)} is held back.`,
      '',
      `In the balance sheet the contract stands at ${r(YEAR.certified)} + ${r(YEAR.uncertified)} − ${r(SHARE.reserve)} − cash ${r(CASH)} = **${r(WIP)}**. Plant ${r(YEAR.plant - DEP)} and materials ${r(YEAR.site)} at the site are separate assets, and the ${r(YEAR.owed)} of wages is a liability.`,
    ].join('\n'),
    table: {
      caption: 'Contract Account, first part (plant debited at cost)',
      head: ['Dr. Particulars', '₹', 'Cr. Particulars', '₹'],
      rows: [
        ['To Materials', n(YEAR.materials), 'By Materials returned', n(YEAR.returned)],
        ['To Wages, paid and owed', n(YEAR.wages + YEAR.owed), 'By Materials at site c/d', n(YEAR.site)],
        ['To Direct expenses', n(YEAR.direct), 'By Plant at site c/d', n(YEAR.plant - DEP)],
        ['To Office overheads', n(YEAR.office), 'By Cost of work to date c/d', n(COST)],
        ['To Plant', n(YEAR.plant), '—', '—'],
        ['Total', n(COST + YEAR.returned + YEAR.site + YEAR.plant - DEP), 'Total', n(COST + YEAR.returned + YEAR.site + YEAR.plant - DEP)],
      ],
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'why',
    md: [
      '**Why hold profit back at all?**',
      'A bridge half built can still go wrong. Rock may be found, or cement may become dear. If the whole notional profit were taken now, a later loss would have to be charged against profit that has been counted, and perhaps paid out. So the convention takes little at first and more as the end comes near. It takes a loss at once, because caution never hides bad news.',
      'Uncertified work is kept at cost for the same reason. No one has yet agreed to pay for it.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: `Near completion: price ${r(LATE.price)}, estimated cost ${r(WAYS.totalCost)}, estimated profit ${r(WAYS.total)}`,
      head: ['Basis', 'Working', 'Profit to date'],
      rows: [
        ['Work certified', `× ${r(LATE.certified)} ÷ ${r(LATE.price)}`, r(WAYS.byWork)],
        ['Work certified, cut for cash', `× cash ${r(LATE.cash)} ÷ ${r(LATE.certified)}`, r(WAYS.byWorkAndCash)],
        ['Cost', `× ${r(LATE.costToDate)} ÷ ${r(WAYS.totalCost)}`, r(WAYS.byCost)],
        ['Cost, cut for cash', 'the same cash share', r(WAYS.byCostAndCash)],
      ],
    },
  },
  {
    type: 'text',
    md: [
      '**The second year, and the end of the contract**',
      `Next year the Contract Account opens with last year’s work in progress. Work certified and uncertified come down on the **debit** side, and the profit held back on the **credit** side. For Nira Bridges that is a net ${r(OPENING)}. Materials and plant left at the site are debited too, and then the costs of the new year.`,
      '',
      `When the work is finished, the **Contractee’s Account** is debited and the Contract Account credited with the full contract price. All the profit that is left is taken, because nothing can go wrong any more. If the second year adds costs of ${r(SECOND_COST)} in all, its profit is ${r(YEAR.price)} − ${r(OPENING)} − ${r(SECOND_COST)} = **${r(SECOND_PROFIT)}**. With the ${r(SHARE.taken)} of the first year, that makes ${r(SECOND_PROFIT + SHARE.taken)}, the profit of the whole contract.`,
      '',
      'Cash from the contractee is credited to the **Contractee’s Account**, never to the Contract Account. Until the end it is shown as a deduction from work in progress. After the end, the balance of the Contractee’s Account is what is still owed, often the retention money.',
      '',
      '**What the price depends on**',
      '- **Fixed price.** The price stays, whatever the work costs. The contractor carries the risk.',
      `- **Escalation clause.** The price moves if input prices move beyond a limit. Say cement cost ${r(CLAUSE.spent)} after a rise of ${CLAUSE.rise}%, and the clause passes on ${CLAUSE.share}% of the rise beyond ${CLAUSE.free}%. At the old price the cement was ${r(500_000)}. The rise beyond ${CLAUSE.free}% is ${CLAUSE.rise - CLAUSE.free}% of that, ${r(75_000)}, and half of it, **${r(RISE)}**, is added to the contract price.`,
      '- **Cost plus.** The price is the allowed cost with an agreed profit on top. It suits work whose cost nobody can estimate, such as urgent repairs. The contractor is safe but has little reason to save, so the contractee checks the cost records.',
      '',
      'Extra work asked for later is added to the same contract if it is small. If it is large, it is treated as a contract of its own.',
    ].join('\n'),
  },
  {
    type: 'why',
    md: [
      '**Where the exam and the accounting standard differ**',
      'The one-third and two-thirds rule is a **costing convention**. Exam problems still use it, so use it unless the question says otherwise. It is not what published accounts follow. Contractors under Accounting Standards follow **AS 7**, Construction Contracts; companies under Ind AS follow **Ind AS 115**.',
      `Under AS 7, once the outcome can be estimated reliably, profit is taken by **stage of completion**, for example cost to date ÷ estimated total cost. For Nira Bridges that is ${r(COST)} ÷ ${r(WAYS.totalCost)} = 60% of ${r(WAYS.total)}, or ${r(BY_STAGE)}, against ${r(SHARE.taken)} by the convention.`,
      'There is no fixed fraction and no cut for cash, because payments do not show how much work has been done. If the outcome cannot be estimated yet, revenue is taken only up to the cost likely to be recovered. If the whole contract is expected to make a loss, all of that loss is shown at once. Ind AS 115 reaches much the same result when control of the work passes to the customer as it is built.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'What makes contract costing different from job costing?', 'It is job costing for large work at a site: long, few contracts, nearly all costs direct, paid in stages on certificates.', 'A bridge over two years against a batch of visiting cards in a day.', 'Treating site supervision as an overhead to be shared.'),
  card('c1', 'Materials that leave a contract', 'Returned, moved to another contract or left at the site: credit at cost. Stolen, burnt or sold at a loss: the loss goes to the Costing Profit and Loss Account.', 'Pipes worth ₹ 8,000 stolen: credit the contract, charge profit and loss.', 'Leaving stolen materials in the cost of the work.'),
  card('c1', 'Materials supplied free by the contractee', 'No entry in the Contract Account, only a note, as long as the contract price does not change.', 'The town supplies the lamps for a footbridge.', 'Debiting them at market price.'),
  card('c2', 'Plant charged by depreciation', 'Debit the contract with depreciation for the time the plant was at the site.', `${r(YEAR.plant)} at 20% for a full year: ${r(DEP)}.`, 'Charging a full year for plant used for a few months.'),
  card('c2', 'Plant debited at cost to a contract', 'Debit the full cost. Credit the value on return to the store, or at the year end. The difference is the cost of use.', `Debit ${r(YEAR.plant)}, credit ${r(YEAR.plant - DEP)}: net ${r(DEP)}.`, 'Crediting the depreciation in place of the value left.'),
  card('c3', 'Work certified and work uncertified in a contract', 'Certified: approved by an architect or surveyor, valued at contract price. Uncertified: done since then, valued at cost.', '60% certified of a ₹ 40,00,000 contract: ₹ 24,00,000.', 'Valuing uncertified work at contract price.'),
  card('c3', 'Retention money', 'The part of work certified that the contractee holds back as cover against defects. Work certified − cash due on it.', `Certified ${r(YEAR.certified)}, paid 80%: retention ${r(YEAR.certified - CASH)}.`, 'Taking the percentage on the contract price.'),
  card('c3', 'Work certified when only the cash is known', 'Cash received ÷ percentage paid.', `${r(CASH)} ÷ 80% = ${r(YEAR.certified)}.`, 'Adding 20% to the cash.'),
  card('c4', 'Escalation clause: the amount', 'Bring the cost back to old prices. Find the rise beyond the limit. Apply the share agreed in the clause.', `${r(600_000)} after a 20% rise was ${r(500_000)}. Half of the 15% beyond 5% is ${r(RISE)}.`, 'Taking the percentage on the new cost.'),
  card('c4', 'Cost-plus contract', 'The price is the allowed cost with an agreed profit on top. It suits work whose cost cannot be estimated.', 'Urgent repairs after a flood.', 'Taking the profit as a percentage of the price when it is agreed on cost.'),
  card('c5', 'Notional profit on a contract', 'Work certified + work uncertified at cost − cost of work to date.', `${n(YEAR.certified)} + ${n(YEAR.uncertified)} − ${n(COST)} = ${n(NOTIONAL)}.`, 'Leaving out the uncertified work, whose cost is in the cost to date.'),
  card('c5', 'Share of notional profit by the costing convention', 'Certified below 1/4 of the price: none. From 1/4 to below 1/2: 1/3. From 1/2 on: 2/3. Then × cash received ÷ work certified.', `${r(NOTIONAL)} × 2/3 × 80% = ${r(SHARE.taken)}.`, 'Stopping before the cut for cash.'),
  card('c5', 'A loss on a contract that is not finished', 'By the costing convention the whole loss to date goes to the Costing Profit and Loss Account, whatever the stage.', 'A notional loss of ₹ 30,000 at 20% certified: charge ₹ 30,000.', 'Holding part of the loss back.'),
  card('c6', 'Estimated profit on a contract', 'Contract price − (cost to date + further cost, with any allowance for contingencies). Used when the end is near.', `${r(LATE.price)} − ${r(WAYS.totalCost)} = ${r(WAYS.total)}.`, 'Using it for a contract that has only begun.'),
  card('c6', 'Four ways to share out estimated profit', '× work certified ÷ price, or × cost to date ÷ total cost; each may then be × cash received ÷ work certified.', `Profit ${r(WAYS.total)}, 85% certified: ${r(WAYS.byWork)}.`, 'Comparing cost to date with the contract price.'),
  card('c7', 'A contract in the balance sheet', 'Work certified + work uncertified − profit held back − cash received.', `${n(YEAR.certified)} + ${n(YEAR.uncertified)} − ${n(SHARE.reserve)} − ${n(CASH)} = ${n(WIP)}.`, 'Taking off the profit taken in place of the profit held back.'),
  card('c7', 'A contract brought into its second year', 'Debit work certified and uncertified; credit the profit held back. Add the new costs. If the work ends, credit the full price and take all the profit left.', `${n(YEAR.price)} − ${n(OPENING)} − ${n(SECOND_COST)} = ${n(SECOND_PROFIT)}.`, 'Forgetting the profit held back last year.'),
  card('c7', 'Contractee’s Account', 'Credited with cash as it comes in; debited with the full contract price when the work is finished. The balance is what the contractee still owes.', `Price ${r(YEAR.price)}, paid 95%: ${r(YEAR.price * 0.05)} still due.`, 'Crediting the cash to the Contract Account.'),
  card('c8', 'AS 7 against the costing convention', 'AS 7 takes profit by stage of completion if the outcome can be estimated reliably. No fixed fractions, no cut for cash. An expected loss is shown in full.', '60% complete, expected profit ₹ 3,50,000: ₹ 2,10,000.', 'Using the one-third rule in published accounts.'),
  card('c8', 'Which standard covers construction contracts?', 'AS 7 for entities that follow Accounting Standards; Ind AS 115 for companies that follow Ind AS.', 'A small building firm uses AS 7.', 'Quoting Ind AS 11, which Ind AS 115 has replaced.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'medium',
    text: 'Steel costing ₹ 90,000 is moved from Contract 12, where it was not needed, to Contract 15 of the same firm. Steel of that kind now sells at ₹ 1,05,000. Which entry is right?',
    hints: ['Has the firm sold anything to an outsider?'],
    working: 'The steel stays inside the firm, so it moves at cost: Contract 15 is debited and Contract 12 credited with ₹ 90,000.',
    explanation: 'Debit Contract 15 and credit Contract 12 with the cost of ₹ 90,000. No profit arises on a transfer inside the firm.',
    choices: [
      ['Debit Contract 15, credit Contract 12: ₹ 1,05,000', 'Moved the steel at its market price.', 'A firm cannot earn a profit by moving its own steel.', 'key'],
      ['Debit Contract 12, credit Contract 15: ₹ 90,000', 'Turned the entry round.', 'The contract that receives the steel is debited.'],
      'Debit Contract 15, credit Contract 12: ₹ 90,000',
      ['Debit the store, credit Contract 12: ₹ 90,000', 'Sent the steel to the store.', 'It went straight to the other contract, which now has the use of it.'],
    ],
  },
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'Two accountants record the same plant on the same contract. Asha charges depreciation of ₹ 45,000. Imran debits the cost of ₹ 3,00,000 and credits ₹ 2,55,000 at the year end. How do their figures for the cost of work to date compare?',
    hints: ['What is left on the contract after Imran’s two entries?'],
    working: 'Imran’s net charge: ₹ 3,00,000 − ₹ 2,55,000 = ₹ 45,000, the same as Asha’s.',
    explanation: 'They are the same. Cost less the value left is the depreciation.',
    choices: [
      ['Imran’s is higher by ₹ 2,55,000', 'Looked at the debit and forgot the credit.', 'The plant at the site is credited, so only the wear stays on the contract.', 'key'],
      ['Imran’s is higher by ₹ 3,00,000', 'Added the full cost of the plant to the charge.', 'Most of that cost comes back as the value left.'],
      ['Asha’s is higher by ₹ 45,000', 'Thought Imran charges nothing.', 'The gap between the debit and the credit is Imran’s charge.'],
      'The two figures are the same',
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'complex',
    text: 'A contractor has done work that cost ₹ 9,00,000. Its contract price would be ₹ 10,50,000. The architect has certified work at ₹ 8,40,000, which had cost ₹ 7,20,000. At what value does the rest of the work stand in the Contract Account?',
    hints: ['Has anyone agreed to pay the contract price for it?'],
    working: 'Cost of all the work ₹ 9,00,000 less cost of the certified part ₹ 7,20,000 = ₹ 1,80,000.',
    explanation: '₹ 1,80,000, its cost. Contract price is used only for work that has been certified.',
    choices: [
      ['₹ 2,10,000', 'Valued it at contract price.', '₹ 10,50,000 − ₹ 8,40,000 includes a profit that no one has yet accepted.', 'key'],
      '₹ 1,80,000',
      ['₹ 60,000', 'Took the certificate off the total cost.', 'The certificate is at contract price, so it cannot be set against cost.'],
      ['₹ 1,20,000', 'Gave the profit on the certified work.', '₹ 8,40,000 − ₹ 7,20,000 is profit, not the value of the remaining work.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'complex',
    text: 'Three contracts each show a notional result of ₹ 60,000. Contract A: profit, 20% certified. Contract B: profit, 60% certified, 90% of it paid. Contract C: loss, 20% certified. By the usual costing convention, what is the net effect on the Costing Profit and Loss Account?',
    hints: ['Take them one by one.', 'Is a loss held back?'],
    working: 'A: nothing. B: ₹ 60,000 × 2/3 × 90% = ₹ 36,000 credit. C: ₹ 60,000 debit. Net: ₹ 24,000 debit.',
    explanation: 'A net charge of ₹ 24,000: no profit from A, ₹ 36,000 from B and the full loss of C.',
    choices: [
      ['A net credit of ₹ 36,000', 'Held the loss back because the contract is at an early stage.', 'A loss is charged in full at any stage.', 'key'],
      ['A net charge of ₹ 20,000', 'Did not reduce the profit of B for cash.', 'Two-thirds of ₹ 60,000 must still be cut to 90%.'],
      'A net charge of ₹ 24,000',
      ['A net charge of ₹ 6,000', 'Took one-third of the profit of A, cut to 90%.', 'Below one-fourth, no profit is taken.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'easy',
    text: 'A dam has to be repaired before the rains. No one knows how much damage there is under the water. The state wants the work to start tomorrow. Which price terms fit best?',
    hints: ['Can anyone work out a fair price today?'],
    working: 'The cost cannot be estimated, so a fixed price would be a guess. Allowed cost with an agreed profit is fair to both.',
    explanation: 'Cost-plus terms, with the state’s right to check the cost records.',
    choices: [
      ['A fixed price settled today', 'Chose terms that need a known cost.', 'With the damage unseen, a fixed price would be a guess, and probably a padded one.', 'key'],
      'Allowed cost and an agreed profit',
      ['A fixed price with an escalation clause', 'Thought the doubt is about input prices.', 'The doubt is about how much work there is, not about the price of cement.'],
      ['No price until the work has been certified', 'Left the terms open.', 'The way in which the price is found must be agreed before the work begins.'],
    ],
  },
  {
    conceptId: 'c8',
    difficulty: 'medium',
    text: 'A contractor under AS 7 has received a large advance, equal to 50% of the contract price, but has done only 10% of the work. The outcome can be estimated reliably. On what does the profit shown this year depend?',
    hints: ['Does money received build anything?'],
    working: 'The stage of completion measures work performed: 10%. Advances do not reflect it.',
    explanation: 'On the stage of completion, 10%. The advance is a liability until the work is done.',
    choices: [
      ['On the cash received, 50%', 'Took the advance as a measure of progress.', 'An advance is paid for work still to come.', 'key'],
      ['On one-third of the profit so far', 'Used the costing convention.', 'AS 7 has no fixed fractions.'],
      ['On nothing, as less than one-fourth is done', 'Used the costing convention for an early contract.', 'Under AS 7 the test is whether the outcome can be estimated reliably, and here it can.'],
      'On the stage of completion, 10%',
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: a bridge, its costs and its profit'),
  cardsLevel(T, 2, 'Cards: contract accounts and profit'),
  questionLevel(T, 3, 'recognition', 'Know the terms', 10, 0.8, {
    templateIds: ['C19.true-contract-costing', 'C19.place-in-contract-account', 'C19.kind-of-price-terms', 'C19.true-certified-and-retention', 'C19.tf-contracts'],
    handwrittenIds: hwIds(T, 5),
  }),
  questionLevel(T, 4, 'practice', 'First figures', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'] }),
  questionLevel(T, 5, 'guided', 'Cost of the work and plant, step by step', 8, 0.7, {
    templateIds: ['C19.cost-of-work-to-date', 'C19.plant-charge-for-months', 'C19.plant-at-site-credit', 'C19.true-plant-at-site', 'C19.cost-plus-price', 'C19.true-price-terms'],
    handwrittenIds: hwIds(T, 1, 2),
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Notional profit and the share taken', 10, 0.7, {
    templateIds: ['C19.work-certified-from-cash', 'C19.notional-profit', 'C19.which-share-of-profit', 'C19.profit-taken-from-notional', 'C19.profit-held-back'],
  }),
  questionLevel(T, 7, 'medium', 'Near the end, and in the balance sheet', 10, 0.7, {
    templateIds: ['C19.estimated-total-profit', 'C19.estimated-profit-by-work', 'C19.true-contract-balance-sheet', 'C19.true-accounting-standard', 'C19.standard-profit-by-stage'],
    handwrittenIds: hwIds(T, 6),
  }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 3, 4) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 150 }),
];

const glossary = [
  { term: 'Contract costing', definition: 'Job costing for large work done at a site for one customer, with an account for each contract.' },
  { term: 'Contractee', definition: 'The customer who orders the work and pays the contractor.' },
  { term: 'Contract Account', definition: 'The account in which the costs, the value of work and the profit of one contract are brought together.' },
  { term: 'Contractee’s Account', definition: 'The personal account of the customer: credited with cash received, debited with the contract price when the work is finished.' },
  { term: 'Sub-contract', definition: 'Part of the work passed on to another firm, whose bill is a direct expense of the contract.' },
  { term: 'Work certified', definition: 'Work approved by an architect or surveyor, valued at contract price.' },
  { term: 'Work uncertified', definition: 'Work done but not yet approved, valued at cost.' },
  { term: 'Retention money', definition: 'The part of work certified that the contractee holds back as cover against defects.' },
  { term: 'Escalation clause', definition: 'A term that changes the contract price when input prices move beyond an agreed limit.' },
  { term: 'Cost-plus contract', definition: 'A contract priced at the allowed cost with an agreed profit on top.' },
  { term: 'Notional profit', definition: 'Work certified and uncertified, less the cost of work to date, on a contract still under way.' },
  { term: 'Estimated profit', definition: 'Contract price less the estimated total cost, for a contract near its end.' },
  { term: 'Plant at site', definition: 'Plant still at the site on the closing date, shown at its value after depreciation.' },
  { term: 'Stage of completion', definition: 'How much of the contract has been performed, measured by cost, by survey or by physical progress.' },
  { term: 'AS 7', definition: 'The Accounting Standard on construction contracts for entities that do not follow Ind AS.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P08',
    unitId: 'P08-M5',
    unitTitle: 'Methods of costing',
    title: 'Contract costing',
    summary:
      'The Contract Account and what enters it; plant at the site by both methods; work certified, work uncertified and retention money; fixed prices, escalation clauses and cost-plus terms; notional and estimated profit and the share taken on a contract that is not finished; work in progress in the balance sheet; finishing a contract in a later year; and how the accounting standard differs from the costing convention.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
