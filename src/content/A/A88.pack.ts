/**
 * A88 Provisions and contingencies, Ind AS 37 and AS 29: the topic pack. Three conditions, legal and constructive obligations, best estimate,
 * discounting, reimbursement, onerous contracts, restructuring, contingent items, and the differences between the two standards.
 */
import { expectedValue, onerousProvision, presentValue, reimbursementAsset, unwind } from '@/engine/accounting/provisions';
import { formatRupees as r } from '@/engine/math/money';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';

const T = 'A88';

const concepts: Concept[] = [
  { id: 'c1', title: 'Provide, disclose, or do nothing', oneLiner: 'Present duty from a past event, probable outflow, reliable estimate: then a provision.', links: ['c2', 'c8'] },
  { id: 'c2', title: 'Legal and constructive obligations', oneLiner: 'A duty comes from law or contract, or from what a company has led others to expect.', links: ['c1', 'c7'] },
  { id: 'c3', title: 'Best estimate and expected value', oneLiner: 'Many like items: weigh all outcomes. One item: often the most likely outcome.', links: ['c1', 'c4'] },
  { id: 'c4', title: 'Discounting and unwinding', oneLiner: 'Ind AS 37 takes the present value if time matters. The provision then grows by interest.', links: ['c3', 'c5'] },
  { id: 'c5', title: 'Reimbursement, and the charge of a year', oneLiner: 'Money to be got back is a separate asset, and only if it is virtually certain.', links: ['c3', 'c4'] },
  { id: 'c6', title: 'Onerous contracts', oneLiner: 'The lower of the loss in keeping the contract and the penalty for breaking it.', links: ['c1', 'c7'] },
  { id: 'c7', title: 'Restructuring and future losses', oneLiner: 'A detailed plan, made known in time. Future losses and staff training stay out.', links: ['c2', 'c6'] },
  { id: 'c8', title: 'Contingent items, and AS 29 compared', oneLiner: 'Contingent items are not recorded. Where they are mentioned differs between the standards.', links: ['c1', 'c4'] },
];

// ---------------------------------------------------------------- the worked example

/** Sutlej Ltd, year ended 31 March 2027. */
export const S = {
  small: { chance: 15, cost: 1_000_000 }, large: { chance: 5, cost: 4_000_000 },
  damages: 1_210_000, rate: 10, years: 2, insurer: 400_000,
  contract: { benefit: 800_000, cost: 940_000, penalty: 180_000 },
  plan: 600_000,
} as const;
export const warranty = expectedValue([S.small, S.large]);
export const lawsuit = Math.round(presentValue(S.damages, S.rate, S.years));
export const growth = unwind(lawsuit, S.rate, S.years);
export const insurance = reimbursementAsset(lawsuit, S.insurer, true);
export const onerous = onerousProvision(S.contract);
export const totalInd = warranty + lawsuit + onerous;
export const totalAs = warranty + S.damages + onerous;

const n = (x: number) => r(x).replace('₹ ', '');
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'In the example, what does the passage of time cost Sutlej Ltd on the lawsuit in 2028-29, the second year after the year-end? Nothing else has changed.',
    hints: ['What does the provision stand at on 31 March 2028?', 'Interest is 10% of that.'],
    working: 'On 31 March 2028: ₹ 10,00,000 + 10% = ₹ 11,00,000. In 2028-29: ₹ 11,00,000 × 10% = ₹ 1,10,000.',
    explanation: 'Interest is worked on the opening provision of each year. After it the provision is ₹ 12,10,000, which is what has to be paid.',
    choices: [
      ['₹ 1,00,000', 'Took interest on the first amount again.', 'By then the provision has grown to ₹ 11,00,000.', 'key'],
      ['₹ 1,05,000', 'Spread the discount evenly over two years.', 'The cost grows with the provision.'],
      '₹ 1,10,000',
      ['₹ 2,10,000', 'Took the whole discount in one year.', 'A part of it belongs to 2027-28.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'Suppose Sutlej Ltd had told the workers of its detailed plan on 25 March 2027. The closing will cost ₹ 6,00,000 in payments to workers who leave and ₹ 2,00,000 to train those who stay. The plant will lose ₹ 3,00,000 before it closes. What provision is added?',
    hints: ['Now there is a constructive obligation. Which costs does the closing itself make necessary?'],
    working: 'Payments to workers who leave: ₹ 6,00,000. Training and future losses are left out.',
    explanation: 'Only direct costs of the restructuring count, and only those that do not serve the business that goes on.',
    choices: [
      ['₹ 8,00,000', 'Added the training of those who stay.', 'Training serves the business that goes on.', 'key'],
      ['₹ 11,00,000', 'Added the training and the future losses.', 'Neither is a direct cost of the closing that is owed already.'],
      '₹ 6,00,000',
      ['Nothing', 'Treated the plan as a secret decision.', 'Once the workers have been told, they can expect it to be carried out.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Three conditions**',
      'A provision is a liability with some doubt about its time or amount. It is recorded if all three conditions are met:',
      '- there is a present duty that comes from a **past event**;',
      '- an outflow is **probable**, which means more likely than not;',
      '- the amount can be **estimated reliably**.',
      '',
      'Companies under Ind AS follow **Ind AS 37**. Others follow **AS 29**. The three conditions are the same in both.',
      '',
      '**A test for the past event**',
      'Ask whether the company could still avoid the payment by acting in another way in the future. If it could, nothing is owed yet. So there is no provision for filters that the law requires from next year, for the next overhaul of a machine, or for losses expected next year.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'What to do on the last day of the year',
      head: ['A payment is', 'Treatment', 'Example'],
      rows: [
        ['Probable, and can be estimated', 'Provision in the balance sheet, with notes', 'Warranties on goods sold'],
        ['Possible, but not probable', 'Contingent liability, in the notes only', 'A lawsuit that the company will probably win'],
        ['Probable, but beyond any reliable estimate', 'Contingent liability, in the notes only', 'Extremely rare'],
        ['Remote', 'Nothing', 'A claim without merit'],
      ],
    },
  },
  {
    type: 'text',
    md: [
      '**Legal and constructive obligations**',
      'A **legal** obligation comes from a contract, from legislation or from another operation of law. A **constructive** obligation comes from the conduct of the company itself: a settled practice, a published policy or a clear statement has led others to expect that it will act. A shop that is known to give refunds to all unhappy customers has to provide for refunds, although no law asks for them.',
      '',
      'AS 29 does not use the term. It says that duties may also come from normal practice, custom and a wish to keep good relations or to act fairly. So the shop provides for its refunds under AS 29 as well.',
      '',
      '**The amount**',
      '- **Many like items:** weigh each outcome by its chance. This is the expected value.',
      '- **A range in which all sums are equally likely:** take the middle.',
      '- **A single duty:** the most likely outcome may be the best estimate, but look at the other outcomes too.',
      '- **Time:** under Ind AS 37, take the present value if the effect is material. The rate is before tax and reflects the risks of the liability. Each year the provision grows by interest, which is a finance cost.',
      '- **AS 29:** no discounting, except for decommissioning, restoration and similar liabilities within the cost of property, plant and equipment.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: four matters at the year-end',
    md: [
      'Sutlej Ltd follows Ind AS. On 31 March 2027 it looks at four matters:',
      `- **Warranties.** If all goods sold had small defects, repairs would cost ${r(S.small.cost)}; with large defects, ${r(S.large.cost)}. It expects no defect in 80% of the goods, a small one in 15% and a large one in 5%.`,
      `- **Lawsuit.** It will probably have to pay ${r(S.damages)} after two years. The discount rate is 10%. Its insurer has confirmed that it will pay ${r(S.insurer)} of this, which is virtually certain. Take the insurance money as worth the same today.`,
      `- **Contract.** An order will bring in ${r(S.contract.benefit)} and cost ${r(S.contract.cost)}. Giving it up would cost a penalty of ${r(S.contract.penalty)}.`,
      '- **Closing a plant.** The board approved a detailed plan on 20 March 2027. Nobody else has been told, and nothing has been started.',
      '',
      `- **Warranties:** 10,00,000 × 15% + 40,00,000 × 5% = 1,50,000 + 2,00,000 = ${n(warranty)}.`,
      `- **Lawsuit:** 12,10,000 ÷ 1.10² = ${n(lawsuit)}.`,
      `- **Contract:** loss in keeping it 1,40,000, penalty 1,80,000. The lower is ${n(onerous)}.`,
      '- **Plant:** no provision, as the workers could not yet expect anything. A material plan is disclosed.',
    ].join('\n'),
    table: {
      caption: 'Balance sheet of Sutlej Ltd on 31 March 2027',
      head: ['Matter', 'Provision ₹', 'Separate asset ₹'],
      rows: [
        ['Warranties', n(warranty), 'Nil'],
        ['Lawsuit', n(lawsuit), n(insurance)],
        ['Contract', n(onerous), 'Nil'],
        ['Closing a plant', 'Nil', 'Nil'],
        ['**Total**', `**${n(totalInd)}**`, `**${n(insurance)}**`],
      ],
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'text',
    md: [
      '**The same matters under AS 29**',
      `The lawsuit would stand at the full 12,10,000, and the provisions would come to ${r(totalAs)}. The other figures would be the same.`,
      '',
      '**Money to be got back**',
      'An insurer or a supplier may pay a part of the cost. This is an asset of its own, recorded only if the money is **virtually certain** to come once the company settles. It may not be higher than the provision. Profit or loss may show the expense net of it. The balance sheet may not.',
      '',
      '**Onerous contracts**',
      'A contract is onerous if its unavoidable costs are higher than what it will bring. The provision is the lower of the loss in keeping it and the penalty for breaking it. Under Ind AS 37 the cost of fulfilling a contract holds extra costs, such as materials and wages, and a share in other direct costs, such as the depreciation of a machine used for several contracts. Assets used for the contract are tested for impairment first.',
      '',
      '**Restructuring**',
      'Under Ind AS 37 a constructive obligation to restructure needs a **detailed formal plan**, and before the year-end the company must have started to carry it out or have told those affected. A decision of the board alone is not enough. AS 29 names no such steps and applies the general conditions.',
      '- **In:** direct costs that the restructuring makes necessary, such as payments to workers who leave.',
      '- **Out:** training or moving staff who stay, marketing, new systems, future losses, and gains on selling assets.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'why',
    md: [
      '**Why not provide for everything that may go wrong?**',
      'It sounds careful. But think of a company that has a very good year and sets aside ₹ 50,00,000 “for hard times”. Next year it does badly, takes the ₹ 50,00,000 back into profit, and shows two good years. Readers never see the bad one.',
      'So a provision needs a duty towards somebody else, and a best estimate of it. It may be used only for what it was made for, and what is no longer needed is reversed. A careful owner may still keep money back, as a reserve out of profit that everybody can see.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'Ind AS 37 and AS 29 compared',
      head: ['Point', 'Ind AS 37', 'AS 29'],
      rows: [
        ['Provision', 'A liability of uncertain timing or amount', 'A liability that can be measured only with a substantial degree of estimation'],
        ['Constructive obligation', 'Defined', 'Term not used, but duties from practice and custom count'],
        ['Discounting', 'If the effect of time is material', 'Only for decommissioning, restoration and similar liabilities in the cost of an asset'],
        ['Restructuring', 'Detailed formal plan, started or announced before the year-end', 'General conditions'],
        ['Cost of fulfilling a contract', 'Extra costs and a share in other direct costs', 'Not spelled out'],
        ['Contingent asset, inflow probable', 'Disclosed in the notes', 'Not in the accounts, but usually in the report of the board'],
        ['Reimbursement', 'Separate asset, if virtually certain', 'The same'],
        ['Small and medium-sized companies', 'No relief', 'Need not show the movement and the description of provisions'],
      ],
    },
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Three conditions for a provision', 'Present duty from a past event, probable outflow, reliable estimate.', 'Warranty on goods sold.', 'Providing because a cost is likely next year.'),
  card('c1', 'Probable', 'More likely than not.', 'A chance of 60% that a case is lost.', 'Taking it as nearly certain.'),
  card('c1', 'Contingent liability', 'A possible duty, or a present one with no probable outflow or no reliable estimate. Notes only.', 'A lawsuit that will probably be won.', 'Recording it at a small sum.'),
  card('c1', 'Liable together with others', 'Provide for the part you will probably pay. Disclose the part that others are expected to pay.', 'Own share 30% of ₹ 40,00,000: provide ₹ 12,00,000.', 'Providing for the whole.'),
  card('c2', 'Legal obligation', 'Comes from a contract, legislation or another operation of law.', 'A written warranty.', 'Thinking that only a law creates duties.'),
  card('c2', 'Constructive obligation', 'Practice, published policy or a clear statement has led others to expect that the company will act.', 'A shop known for its refunds.', 'Counting a decision that nobody outside the board knows of.'),
  card('c2', 'Constructive duties under AS 29', 'The term is not used. Duties from normal practice, custom and good relations count all the same.', 'The refunds are provided for under AS 29 too.', 'Saying that AS 29 knows legal duties only.'),
  card('c3', 'Expected value', 'Each outcome × its chance, added up. For a large number of like items.', '15% of 10,00,000 + 5% of 40,00,000 = ₹ 3,50,000.', 'Taking the most likely outcome, “no defect”, and providing nothing.'),
  card('c3', 'Range with equal chances', 'Take the middle of the range.', '₹ 20,00,000 to ₹ 30,00,000: ₹ 25,00,000.', 'Taking the highest sum to be careful.'),
  card('c4', 'Present value of a provision', 'Ind AS 37: discount at a pre-tax rate if the effect of time is material.', '12,10,000 ÷ 1.10² = ₹ 10,00,000.', 'Discounting a lawsuit under AS 29.'),
  card('c4', 'Unwinding of the discount', 'Opening provision × rate. It is a finance cost of the year.', '10,00,000 × 10% = ₹ 1,00,000, then ₹ 1,10,000.', 'Taking the same interest each year.'),
  card('c5', 'Reimbursement', 'A separate asset, if virtually certain, and not above the provision. The expense may be shown net.', 'Provision ₹ 9,00,000, insurer ₹ 10,00,000: asset ₹ 9,00,000.', 'Deducting it from the provision in the balance sheet.'),
  card('c5', 'Charge of a year', 'Closing provision − (opening provision − payments).', '5,00,000 − (4,00,000 − 2,50,000) = ₹ 3,50,000.', 'Charging the payments, or the closing provision.'),
  card('c6', 'Onerous contract', 'Provide the lower of the loss in keeping the contract and the penalty for breaking it.', 'Loss 1,40,000, penalty 1,80,000: ₹ 1,40,000.', 'Adding the two.'),
  card('c6', 'Cost of fulfilling a contract, Ind AS 37', 'Extra costs, and a share in other direct costs. General administration stays out.', 'Materials, wages, a share in depreciation of the machine used.', 'Taking extra costs alone.'),
  card('c7', 'When is there a duty to restructure?', 'Ind AS 37: a detailed formal plan, and a start or an announcement before the year-end.', 'Workers told on 25 March, year-end 31 March.', 'Taking the date of the board meeting.'),
  card('c7', 'Future operating losses', 'Never provided for. They are a sign that assets may be impaired.', 'A branch expected to lose money next year.', 'Providing because the loss is probable.'),
  card('c8', 'Contingent asset', 'Not recorded. If an inflow is probable: in the notes under Ind AS 37, usually in the board’s report under AS 29.', 'A claim that will probably be won.', 'Recording income before it is virtually certain.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'easy',
    text: 'A store gives money back to every unhappy buyer within 30 days. No law and no contract asks for it, but the practice is well known. Goods sold in March 2027 will probably bring refunds in April. What is right on 31 March 2027?',
    hints: ['Does anybody rely on the practice?'],
    working: 'Past event: the sale. Duty: buyers rely on a settled practice. Outflow: probable. So a provision is made.',
    explanation: 'Under Ind AS 37 this is a constructive obligation. AS 29 leads to the same result, as it counts duties from normal practice.',
    choices: [
      ['Nothing is done, as no law asks for refunds', 'Looked for legal duties only.', 'A settled practice on which buyers rely creates a duty as well.', 'key'],
      ['The refunds are disclosed in a note only', 'Took a present duty for a possible one.', 'For all sales together, an outflow is probable.'],
      'A provision is made for the refunds expected',
      ['The refunds are charged when they are paid in April', 'Went by the date of payment.', 'The sale in March is the event that created the duty.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'easy',
    text: 'A company sold 2,000 mixers in the year with a warranty. It expects 6% to come back with a defect that costs ₹ 300 to repair, and 1% with a defect that costs ₹ 1,400. No claims have been settled. What provision is made?',
    hints: ['Work out how many mixers come back with each defect.'],
    working: '2,000 × 6% × ₹ 300 = ₹ 36,000. 2,000 × 1% × ₹ 1,400 = ₹ 28,000. Together ₹ 64,000.',
    explanation: 'For many like items the outcomes are weighed by their chances.',
    choices: [
      ['₹ 36,000', 'Left out the dearer defect.', 'It is rare, but it will occur in about 20 mixers.', 'key'],
      ['₹ 42,000', 'Took every defect at ₹ 300.', '20 of them cost ₹ 1,400 each.'],
      '₹ 64,000',
      ['₹ 1,19,000', 'Took 7% of the mixers at the middle of the two costs.', 'Defects of the cheaper kind are six times as many.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'A provision for a claim was ₹ 7,50,000 on 1 April 2026. In the year the company settled the claim for ₹ 6,80,000, and nothing more is owed. What does profit or loss show for 2026-27?',
    hints: ['What is left of the provision after the payment? Is it needed?'],
    working: '₹ 7,50,000 − ₹ 6,80,000 = ₹ 70,000. The provision needed is nil, so ₹ 70,000 is reversed.',
    explanation: 'The payment is met out of the provision. What is no longer needed goes back to profit or loss, and is not kept for other uses.',
    choices: [
      ['An expense of ₹ 6,80,000', 'Charged the payment.', 'The cost was charged when the provision was made.', 'key'],
      ['Nothing, and ₹ 70,000 is kept for later claims', 'Kept a provision without a duty.', 'A provision is used only for what it was made for.'],
      'Income of ₹ 70,000 from the reversal',
      ['An expense of ₹ 70,000', 'Turned the sign round.', 'The claim cost less than had been provided.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'A company under Ind AS has a contract that will bring in ₹ 20,00,000. Still to come are materials and wages of ₹ 18,50,000, a share of ₹ 2,50,000 in the depreciation of a machine used for several contracts, and a share of ₹ 1,20,000 in the pay of head office staff. The penalty for giving up is ₹ 3,00,000. What provision is made?',
    hints: ['Which costs relate directly to fulfilling contracts?'],
    working: '₹ 18,50,000 + ₹ 2,50,000 = ₹ 21,00,000. Loss: ₹ 1,00,000, below the penalty of ₹ 3,00,000.',
    explanation: 'A share in other direct costs belongs to the cost of fulfilling the contract. General administration does not.',
    choices: [
      ['Nil', 'Took the extra costs alone.', 'With these the contract seems to gain ₹ 1,50,000, but a share in other direct costs belongs to its cost.', 'key'],
      ['₹ 2,20,000', 'Added the share in head office pay.', 'It does not relate directly to fulfilling contracts.'],
      '₹ 1,00,000',
      ['₹ 3,00,000', 'Took the penalty.', 'It costs less to fulfil the contract.'],
    ],
  },
  {
    conceptId: 'c8',
    difficulty: 'complex',
    text: 'Two companies each have a claim for ₹ 15,00,000 against a supplier, which they will probably win. The first follows Ind AS and the second AS 29. How do their accounts for the year differ?',
    hints: ['Neither may record income. Where does each mention the claim?'],
    working: 'Ind AS 37: disclosed in the notes. AS 29: not in the financial statements, but usually in the report of the board.',
    explanation: 'Neither records an asset before the inflow is virtually certain. The place of the disclosure differs.',
    choices: [
      ['They do not differ, as both disclose the claim in the notes', 'Applied Ind AS 37 to both.', 'AS 29 keeps contingent assets out of the financial statements.', 'key'],
      ['Only the first one records income of ₹ 15,00,000', 'Recorded a gain that is only probable.', 'It has to be virtually certain.'],
      'The first one has a note on the claim, and the second one has none',
      ['The second one has a note on the claim, and the first one has none', 'Turned the two standards round.', 'It is Ind AS 37 that asks for the note.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: what is owed at the year-end'),
  cardsLevel(T, 2, 'Cards: duties, estimates, contracts'),
  questionLevel(T, 3, 'recognition', 'Provide, disclose, or do nothing', 10, 0.8, { templateIds: ['A88.match-terms', 'A88.provide-or-disclose', 'A88.kind-of-obligation', 'A88.tf-provisions'], handwrittenIds: hwIds(T, 1) }),
  questionLevel(T, 4, 'practice', 'First figures', 10, 0.7, { templateIds: ['A88.expected-cost-of-warranties', 'A88.middle-of-a-range', 'A88.demand-under-appeal', 'A88.claim-with-an-insurer', 'A88.loss-making-contract'], handwrittenIds: hwIds(T, 2) }),
  questionLevel(T, 5, 'guided', 'Provisions, step by step', 8, 0.7, { templateIds: ['A88.liable-with-others', 'A88.charge-of-the-year', 'A88.cost-of-closing-a-plant'] }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Present value and the charge of a year', 10, 0.7, { templateIds: ['A88.claim-payable-after-years', 'A88.interest-on-a-provision', 'A88.charge-of-the-year'], handwrittenIds: hwIds(T, 3) }),
  questionLevel(T, 7, 'medium', 'Rules, and AS 29 compared', 10, 0.7, { templateIds: ['A88.pick-the-obligation', 'A88.true-on-measurement', 'A88.compared-with-as-29', 'A88.cost-of-closing-a-plant'] }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 4, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 180 }),
];

const glossary = [
  { term: 'Provision', definition: 'A liability with some doubt about when it has to be paid, or how much.' },
  { term: 'Contingent liability', definition: 'A possible duty, or a present one that will probably cost nothing or cannot be measured. It is disclosed and not recorded.' },
  { term: 'Contingent asset', definition: 'A possible gain from a past event that waits for something uncertain, such as the ruling of a court.' },
  { term: 'Constructive obligation', definition: 'A duty that a company creates by its settled practice, its published policy or a clear statement on which others rely.' },
  { term: 'Expected value', definition: 'The sum of all outcomes, each multiplied by its chance.' },
  { term: 'Best estimate', definition: 'What a company would reasonably pay at the year-end to settle a duty or to hand it over to someone else.' },
  { term: 'Unwinding of the discount', definition: 'The rise of a discounted provision as the day of payment comes nearer. It is a finance cost.' },
  { term: 'Reimbursement', definition: 'Money that someone else, such as an insurer, will pay towards the cost of a duty.' },
  { term: 'Onerous contract', definition: 'A contract whose unavoidable costs are higher than what it is expected to bring.' },
  { term: 'Restructuring', definition: 'A programme planned by management that changes the scope of a business or the way it is run.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P10',
    unitId: 'P10-M5',
    unitTitle: 'Accounting standards',
    title: 'Provisions and contingencies: Ind AS 37 and AS 29',
    summary:
      'When a cost is provided for, when it is only disclosed, and when nothing is done. Best estimate, expected value and present value. Money to be got back, onerous contracts and restructuring. Contingent liabilities and contingent assets. Where Ind AS 37 and AS 29 differ.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
