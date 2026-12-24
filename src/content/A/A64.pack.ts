/**
 * A64 AS 22, taxes on income: the topic pack. Timing and permanent differences, current and deferred tax, how sure
 * future income must be, changed rates, minimum tax, tax holidays, the Pillar Two exception, and Ind AS 12.
 */
import { formatRupees as r } from '@/engine/math/money';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';

const T = 'A64';

const concepts: Concept[] = [
  { id: 'c1', title: 'Timing and permanent differences', oneLiner: 'Will the gap between the books and the tax law close later? Only then is there deferred tax.', links: ['c2', 'c3'] },
  { id: 'c2', title: 'Current tax and tax expense', oneLiner: 'Current tax on taxable income, plus deferred tax, is the tax expense of the year.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'Deferred tax liability and asset', oneLiner: 'Tax put off is a liability. Tax paid early is an asset.', links: ['c1', 'c4', 'c5'] },
  { id: 'c4', title: 'How sure future income must be', oneLiner: 'Reasonable certainty in general. Virtual certainty if losses are carried forward.', links: ['c3', 'c6'] },
  { id: 'c5', title: 'Which rate, and a changed rate', oneLiner: 'Rates enacted by the balance sheet date, on the whole balance, never discounted.', links: ['c3', 'c6'] },
  { id: 'c6', title: 'Minimum tax, tax holiday, presentation', oneLiner: 'Minimum tax is current tax. Holiday reversals are left out. Set-off is within one tax law only.', links: ['c4', 'c5'] },
  { id: 'c7', title: 'The Pillar Two exception', oneLiner: 'No deferred tax for these taxes. The notes say so, and show the current tax separately.', links: ['c2', 'c8'] },
  { id: 'c8', title: 'Compared with Ind AS 12', oneLiner: 'Ind AS 12 starts from the balance sheet and from temporary differences.', links: ['c1', 'c7'] },
];

// ---------------------------------------------------------------- the worked example

/** Saveri Ltd, 2026-27. */
export const CASE = { profit: 20_00_000, book: 3_00_000, tax: 5_00_000, fine: 1_00_000, bonus: 80_000, rate: 30 } as const;
const at = (x: number) => (x * CASE.rate) / 100;
export const taxable = CASE.profit + CASE.book - CASE.tax + CASE.fine + CASE.bonus;
export const current = at(taxable);
export const liability = at(CASE.tax - CASE.book);
export const asset = at(CASE.bonus);
export const expense = current + liability - asset;
const n = (x: number) => r(x).replace('₹ ', '');
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c3',
    difficulty: 'easy',
    text: 'In 2027-28 Saveri Ltd pays the bonus of ₹ 80,000. The rate of tax is still 30%. What happens to the deferred tax asset of ₹ 24,000?',
    hints: ['In which year does the tax law allow the bonus?'],
    working: 'The bonus is now allowed for tax, so current tax falls by ₹ 24,000. The asset has done its work.',
    explanation: 'The difference reverses. The asset is written off to profit and loss as deferred tax, and this offsets the lower current tax.',
    choices: [
      ['It stays in the balance sheet, as the tax was really paid', 'Took the asset for a payment in advance to the tax office.', 'It stood for a saving of tax to come. That saving has now come.', 'key'],
      'It reverses, as a charge of ₹ 24,000 for deferred tax',
      ['It doubles, as the bonus has been counted in two years', 'Took a reversal for a new difference.', 'The payment ends the difference.'],
      ['It is moved to the general reserve', 'Used a reserve.', 'Deferred tax goes through profit and loss.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'Suppose Saveri Ltd had losses carried forward for tax as well. It has always made realistic forecasts, and its forecast for next year shows a profit. Is that enough to recognise a deferred tax asset for the losses?',
    hints: ['Which of the two tests applies when there are losses carried forward?'],
    working: 'Losses carried forward: virtual certainty, supported by convincing evidence.',
    explanation: 'No. A forecast is not evidence in a concrete form. A binding and profitable order would be.',
    choices: [
      ['Yes, as the forecast is realistic', 'Used the test of reasonable certainty.', 'That test is for a company without losses carried forward.', 'key'],
      ['Yes, if the auditor agrees with the forecast', 'Relied on an opinion.', 'It would still be a forecast.'],
      ['No, as no evidence could ever be enough', 'Went too far.', 'A binding order at a profit is an example of what is enough.'],
      'No, as virtual certainty needs concrete evidence',
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Two answers to “how much did we earn?”**',
      'The books say one thing: **accounting income**. The tax law says another: **taxable income**. The tax office takes its share of the second, but the readers of the accounts look at the first. AS 22 brings the two together.',
      '',
      'Each gap between them is of one of two kinds:',
      '- **Permanent difference:** it never closes. A penalty that is never allowed is one.',
      '- **Timing difference:** it arises in one year and can reverse in a later one. Depreciation that is faster for tax is one. So is a bonus that is allowed only when it is paid.',
      '',
      '**Deferred tax** is the tax effect of timing differences. A permanent difference has none.',
      '- Less tax now and more later: **deferred tax liability**, by a charge.',
      '- More tax now and less later: **deferred tax asset**, by a credit, if future income is certain enough.',
      '',
      '**Tax expense = current tax + deferred tax.**',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: Saveri Ltd for 2026-27',
    md: [
      `The profit before tax is ${r(CASE.profit)}. The books charged depreciation of ${r(CASE.book)}, and the tax law allows ${r(CASE.tax)}. A penalty of ${r(CASE.fine)} is never allowed. A bonus of ${r(CASE.bonus)} is unpaid, and will be allowed when it is paid. The rate of tax is ${CASE.rate}%, and future income is reasonably certain.`,
      '',
      `Taxable income: ${r(CASE.profit)} + ${r(CASE.book)} − ${r(CASE.tax)} + ${r(CASE.fine)} + ${r(CASE.bonus)} = ${r(taxable)}.`,
      '',
      `Test the answer: tax on the profit and on the permanent difference is (${r(CASE.profit)} + ${r(CASE.fine)}) × ${CASE.rate}% = ${r(at(CASE.profit + CASE.fine))}. It agrees. The timing differences have moved tax between years, and have not changed the total.`,
    ].join('\n'),
    table: {
      caption: 'Tax expense for 2026-27',
      head: ['Item', 'Working', '₹'],
      rows: [
        ['Current tax', `${r(taxable)} × 30%`, n(current)],
        ['Deferred tax liability, depreciation', `${r(CASE.tax - CASE.book)} × 30%`, n(liability)],
        ['Deferred tax asset, bonus', `${r(CASE.bonus)} × 30%`, `−${n(asset)}`],
        ['Tax expense', '—', n(expense)],
      ],
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'steps',
    title: 'Eight rules for the harder questions',
    steps: [
      { title: 'Liabilities: always', md: 'A deferred tax liability is recognised without any test of future income.' },
      { title: 'Assets: reasonable certainty', md: 'The past record and realistic estimates must show enough taxable income to come.' },
      { title: 'Assets with losses or unabsorbed depreciation carried forward: virtual certainty', md: 'It needs **convincing evidence** in a concrete form, such as a binding and profitable order. A business plan is not enough. Timing differences that will reverse in time also give income, up to their amount.' },
      { title: 'Look again at each balance sheet date', md: 'Recognise an asset that was left out, if the test is met now. Write down one that has lost its support.' },
      { title: 'Rates', md: 'Use rates enacted, or in substance enacted, by the balance sheet date. If the rate changes, measure the **whole balance** again and take the effect to profit and loss. If different slabs of income bear different rates, use the average rate. Do not discount.' },
      { title: 'Minimum tax and tax holidays', md: 'Minimum tax on book profit is **current tax**. Deferred tax stays at the regular rate. In a tax holiday, leave out the differences that will reverse within it. Those that arise first are taken to reverse first.' },
      { title: 'In the balance sheet', md: 'Set deferred tax assets off against liabilities if both fall under the **same tax law** and the company has a legal right to set off current tax. An asset under the law of another country is shown by itself. Deferred tax has its own heading, apart from current assets and current liabilities, and the notes give its main components.' },
      { title: 'Who has a relief', md: 'Companies apply AS 22 to current and deferred tax. An **MSME that is not a company** need apply it to current tax only, for periods beginning on or after 1 April 2024.' },
    ],
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'text',
    md: [
      '**A new exception: Pillar Two taxes**',
      'Many countries have agreed on rules, called **Pillar Two**, to see that very large groups pay a minimum rate of tax in each country. Where a group pays less, a **top-up tax** makes good the gap. A country brings the rules in by its own law. An Indian company can meet such a law through its business abroad.',
      '',
      'Working out deferred tax on top-up taxes would be very hard. So an amendment to AS 22 was notified on 10 March 2026:',
      '- **Within AS 22:** these are taxes on income, and current tax on them is accounted for as usual.',
      '- **The exception:** deferred tax for them is neither recognised nor disclosed. The company says that it has applied the exception.',
      '- **Current tax** for Pillar Two is disclosed separately.',
      '- **Law enacted, but not yet in effect:** the company gives known or reasonably estimable information on its exposure, in words and figures. An indicative range will do. If it cannot tell yet, it says so and explains how far its study has gone.',
      '- **Relief:** a small and medium-sized company (SMC) may leave out this information on exposure. The exception itself applies to it as to all.',
      '- **Dates:** the exception and the note on it apply at once, and retrospectively. The other disclosures are for years beginning on or after 1 April 2025, but not in interim periods that end on or before 31 March 2026.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'AS 22 and Ind AS 12',
      head: ['Point', 'AS 22', 'Ind AS 12'],
      rows: [
        ['Where it starts', 'Profit in the books and taxable income', 'Carrying amounts and tax bases in the balance sheet'],
        ['Kind of difference', 'Timing differences', 'Temporary differences, which are wider'],
        ['Upward revaluation', 'No timing difference, so no deferred tax', 'Can give rise to deferred tax'],
        ['Deferred tax asset', 'Reasonable certainty. Virtual certainty if losses are carried forward', 'Future taxable profit is probable. With a history of recent losses, convincing other evidence is needed'],
        ['Tax on items outside profit and loss', 'Not dealt with', 'Shown where the item is shown'],
        ['Discounting', 'Not allowed', 'Not allowed'],
        ['Pillar Two', 'Exception, notified in March 2026', 'The same exception, notified in August 2025'],
      ],
    },
  },
  {
    type: 'why',
    md: [
      '**Why charge a tax that nobody asks for yet?**',
      'Think of two equal companies. One is allowed the whole cost of a machine for tax this year, and the other over ten years. If only the tax bill were charged, the first would look far better this year, and worse in each of the next nine. Yet both earn the same and pay the same tax in the end.',
      'Deferred tax takes away this false difference. The tax that the first company has put off is not a gift. It is a debt to its own later years, and so it is shown as a liability now.',
      '**Then why be strict about assets?** A tax saving to come is worth something only if there is income to save tax on. A company with a pile of losses has just shown that income may not come.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'Timing difference', 'A gap between taxable and accounting income that arises in one period and can reverse later.', 'Depreciation that is faster for tax.', 'Calling a penalty a timing difference.'),
  card('c1', 'Permanent difference', 'A gap that arises in one period and never reverses. No deferred tax.', 'A penalty that is never allowed.', 'Making a deferred tax asset for it.'),
  card('c2', 'Tax expense', 'Current tax + deferred tax.', '₹ 5,94,000 + ₹ 36,000 = ₹ 6,30,000.', 'Charging the tax payable alone.'),
  card('c2', 'From accounting income to taxable income', 'Add back what the books charged and tax does not allow now. Deduct what tax allows and the books did not charge.', '20,00,000 + 3,00,000 − 5,00,000 + 1,00,000 + 80,000 = 19,80,000.', 'Exchanging the two amounts of depreciation.'),
  card('c2', 'Quick test of the tax expense', '(Accounting income ± permanent differences) × rate, if the rate has not changed.', '(20,00,000 + 1,00,000) × 30% = 6,30,000.', 'Putting timing differences into the test.'),
  card('c3', 'Deferred tax liability', 'Less tax now and more later. Debit profit and loss, credit deferred tax liability.', '₹ 2,00,000 more depreciation for tax × 30% = ₹ 60,000.', 'Crediting it to profit.'),
  card('c3', 'Deferred tax asset', 'More tax now and less later. Debit deferred tax asset, credit profit and loss.', 'Unpaid bonus of ₹ 80,000 × 30% = ₹ 24,000.', 'Recognising it without asking about future income.'),
  card('c3', 'Balance of deferred tax on depreciation', '(Value in the books − value for tax) × rate.', '(12,00,000 − 7,20,000) × 30% = ₹ 1,44,000.', 'Taking the difference of the last year only.'),
  card('c4', 'Reasonable certainty', 'Test for a deferred tax asset where no losses are carried forward. The past record and realistic estimates show it.', 'Steady profits for many years.', 'Asking for a binding order here.'),
  card('c4', 'Virtual certainty', 'Test for a deferred tax asset where there are losses or unabsorbed depreciation carried forward. Convincing evidence in a concrete form.', 'A binding and profitable export order.', 'Relying on a business plan.'),
  card('c4', 'Losses, with timing differences that will reverse', 'The reversal gives taxable income, and supports an asset up to its amount.', 'Losses 50,00,000, reversal 20,00,000: asset on 20,00,000.', 'Recognising nothing at all.'),
  card('c5', 'Changed rate of tax', 'Measure the whole deferred tax balance at the new rate. The effect goes to profit and loss.', 'Differences 10,00,000, from 25% to 30%: charge ₹ 50,000.', 'Using the new rate for new differences only.'),
  card('c5', 'Discounting of deferred tax', 'Not allowed under AS 22, nor under Ind AS 12.', 'A liability of ₹ 60,000 due to reverse in five years stays at ₹ 60,000.', 'Taking its present value.'),
  card('c6', 'Minimum tax on book profit', 'It is current tax. Deferred tax is still measured at the regular rate.', 'Minimum tax ₹ 7,28,000 + deferred tax ₹ 7,25,000.', 'Using the minimum rate for deferred tax.'),
  card('c6', 'Differences in a tax holiday', 'No deferred tax on those that reverse within the holiday. The first to arise reverse first.', 'Of ₹ 38,00,000, ₹ 14,00,000 reverse within: liability on ₹ 24,00,000.', 'Taking all the differences.'),
  card('c6', 'Set-off of deferred tax', 'Assets and liabilities under the same tax law are set off, if there is a legal right to set off current tax.', 'Liability 5,00,000 and asset 2,00,000 under one law: show ₹ 3,00,000.', 'Setting off balances of two countries.'),
  card('c7', 'Pillar Two and deferred tax', 'Neither recognised nor disclosed. The company says that it has applied this exception.', 'Timing differences on a top-up tax: no entry.', 'Giving the amount in the notes.'),
  card('c7', 'Pillar Two: the relief for SMCs', 'They may leave out information on exposure to a law enacted but not yet in effect. Nothing else.', 'An SMC still says that it applied the exception.', 'Thinking that an SMC may recognise deferred tax.'),
  card('c8', 'Temporary difference', 'Ind AS 12: carrying amount of an asset or liability less its tax base.', 'Land revalued from 10,00,000 to 15,00,000 for the books only.', 'Taking it to mean the same as a timing difference.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'A company charged interest to a bank in its books, but did not pay it. The tax law allows such interest only in the year of payment. A student calls it a permanent difference, since it is not allowed this year. What is right?',
    hints: ['Will any later year allow it?'],
    working: 'Not allowed now, allowed on payment: the gap reverses.',
    explanation: 'It is a timing difference. It gives a deferred tax asset, if future income is certain enough.',
    choices: [
      ['The student is right, as this year’s tax does not allow it', 'Looked at this year only.', 'The question is whether the difference can reverse later.', 'key'],
      ['It is no difference, as the interest is a real cost', 'Looked at the books only.', 'The books count it now, and the tax law counts it later.'],
      'It is a timing difference, as it is allowed when it is paid',
      ['It is a timing difference that gives a liability', 'Took the wrong direction.', 'More tax is paid now and less later, which makes an asset.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'On 31 March 2027 a deferred tax liability stands at ₹ 7,50,000, at 25%. A minister said in a speech that the rate may go down to 22% one day. No law has been proposed. At which rate is the balance measured?',
    hints: ['Is the lower rate enacted, or in substance enacted?'],
    working: 'A speech about a possible change does not have the effect of an enactment.',
    explanation: 'At 25%. An announcement counts only when it has the substantive effect of actual enactment.',
    choices: [
      ['At 22%, as this will be the rate on reversal', 'Used an expected rate.', 'Only enacted or substantively enacted rates are used.', 'key'],
      'At 25%, the rate enacted by the balance sheet date',
      ['At 23.5%, the average of the two rates', 'Took an average of rates over time.', 'Average rates are for slabs of income within one year.'],
      ['At 25%, and then discounted for the years to reversal', 'Added a step.', 'AS 22 does not allow deferred tax to be discounted.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: 'An SMC pays a Pillar Two top-up tax through a branch abroad for the year to 31 March 2027. Which of these may it leave out of its notes?',
    hints: ['The relief of an SMC covers one subject only.'],
    working: 'Relief: information on exposure to a law that is enacted but not yet in effect.',
    explanation: 'It still says that it has applied the exception, and still discloses its current tax for Pillar Two.',
    choices: [
      ['Its current tax for Pillar Two', 'Stretched the relief.', 'This disclosure is required from every company for this year.', 'key'],
      ['The statement that it applied the exception', 'Stretched the relief.', 'Every company that applies the exception says so.'],
      ['Its current tax of every kind', 'Took the relief for one from tax itself.', 'Current tax is part of tax expense in every company.'],
      'Its exposure to such a law not yet in effect',
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'A company’s profit before tax is ₹ 50,00,000, which is also its book profit. Depreciation is ₹ 30,00,000 higher for tax than in the books. The regular rate is 25%, and minimum tax is 14% of book profit. No credit for minimum tax is recognised. What is the tax expense?',
    hints: ['Regular tax: 25% of ₹ 20,00,000.'],
    working: 'Current tax: the higher of ₹ 5,00,000 and ₹ 7,00,000. Deferred tax: ₹ 30,00,000 × 25% = ₹ 7,50,000.',
    explanation: '₹ 7,00,000 + ₹ 7,50,000 = ₹ 14,50,000. Deferred tax stays at the regular rate.',
    choices: [
      ['₹ 11,20,000', 'Used 14% for deferred tax.', 'The regular rate is used, even in a year of minimum tax.', 'key'],
      ['₹ 12,50,000', 'Took the regular tax as current tax.', 'The higher minimum tax is payable.'],
      '₹ 14,50,000',
      ['₹ 7,00,000', 'Left out the deferred tax.', 'The higher depreciation for tax puts tax off to later years, and this is charged too.'],
    ],
  },
  {
    conceptId: 'c8',
    difficulty: 'complex',
    text: 'Land that cost ₹ 10,00,000 is revalued to ₹ 16,00,000 in the books, through the revaluation reserve. The tax law will tax the gain when the land is sold. What do AS 22 and Ind AS 12 say about deferred tax now?',
    hints: ['Has accounting income changed? Has the carrying amount changed?'],
    working: 'Accounting income: no change. Carrying amount: ₹ 16,00,000 against a tax base of ₹ 10,00,000.',
    explanation: 'No timing difference exists, so AS 22 gives no deferred tax. Under Ind AS 12 there is a temporary difference, and the tax on it is shown in other comprehensive income.',
    choices: [
      ['Deferred tax under both, as the gain will be taxed', 'Took the two standards to be alike.', 'The gain has not entered profit, so AS 22 sees no timing difference.', 'key'],
      ['Deferred tax under AS 22 only', 'Exchanged the two standards.', 'It is Ind AS 12 that looks at carrying amounts.'],
      ['No deferred tax under either', 'Overlooked the balance sheet approach.', 'Under Ind AS 12 the higher carrying amount makes a temporary difference.'],
      'Deferred tax under Ind AS 12 only',
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: the tax of this year and of later years'),
  cardsLevel(T, 2, 'Cards: AS 22 point by point'),
  questionLevel(T, 3, 'recognition', 'What kind of difference?', 10, 0.8, { templateIds: ['A64.kind-of-difference', 'A64.true-tax-expense', 'A64.match-terms', 'A64.tf-ind-as'], handwrittenIds: hwIds(T, 1) }),
  questionLevel(T, 4, 'practice', 'First figures', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'] }),
  questionLevel(T, 5, 'guided', 'Current and deferred tax step by step', 8, 0.7, { templateIds: ['A64.current-tax', 'A64.deferred-tax-of-the-year', 'A64.asset-for-costs-allowed-when-paid', 'A64.total-tax-expense'] }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Certainty, rates and balances', 10, 0.7, {
    templateIds: ['A64.is-the-asset-recognised', 'A64.true-prudence', 'A64.true-measuring', 'A64.deferred-tax-balance-after-two-years', 'A64.balance-after-set-off', 'A64.pick-by-kind'],
    handwrittenIds: hwIds(T, 2),
  }),
  questionLevel(T, 7, 'medium', 'Tax expense and Pillar Two', 10, 0.7, {
    templateIds: ['A64.total-tax-expense', 'A64.true-pillar-two', 'A64.pillar-two-cases', 'A64.deferred-tax-balance-after-two-years', 'A64.charge-when-the-rate-changes'],
    handwrittenIds: hwIds(T, 3),
  }),
  questionLevel(T, 8, 'complex', 'Harder questions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 4, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 180 }),
];

const glossary = [
  { term: 'Accounting income', definition: 'Profit or loss of a period in the books, before tax.' },
  { term: 'Taxable income', definition: 'Income of a period worked out by the tax law, on which tax is payable.' },
  { term: 'Current tax', definition: 'Tax payable or recoverable on the taxable income or tax loss of a period.' },
  { term: 'Deferred tax', definition: 'The tax effect of timing differences.' },
  { term: 'Timing difference', definition: 'A difference that arises in one period and can reverse in a later one.' },
  { term: 'Permanent difference', definition: 'A difference that arises in one period and does not reverse.' },
  { term: 'Unabsorbed depreciation', definition: 'Depreciation allowed for tax that has found no income yet, and is carried forward.' },
  { term: 'Virtual certainty', definition: 'Certainty for all practical purposes, supported by evidence in a concrete form.' },
  { term: 'Minimum tax', definition: 'A least amount of tax, worked on book profit, that a company pays when its regular tax is lower.' },
  { term: 'Tax holiday', definition: 'A number of years in which all or part of an income is free of tax.' },
  { term: 'Pillar Two', definition: 'International rules, published by the OECD, under which very large groups pay a minimum rate of tax in each country.' },
  { term: 'Tax base', definition: 'Ind AS 12: the amount that the tax law gives to an asset or a liability.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P06',
    unitId: 'P06-M9',
    unitTitle: 'Accounting standards',
    title: 'AS 22: taxes on income',
    summary:
      'Timing and permanent differences, current tax, deferred tax liabilities and assets, reasonable and virtual certainty, a changed rate, minimum tax and tax holidays, the exception for Pillar Two taxes notified in March 2026 with its disclosures, and the comparison with Ind AS 12.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
