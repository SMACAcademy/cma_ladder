/** A64 word templates: timing and permanent differences, how sure one must be, rates, minimum tax, Pillar Two and Ind AS 12. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, pickTemplate, sceneTemplate, statementsTemplate, tfTemplate, type Fact, type Item, type Scene } from '../C/costing.shared';
import { twoMarks } from './A60.shared';

// ---------------------------------------------------------------- c1: what kind of difference

type Kind = 'later' | 'sooner' | 'forever' | 'none';
const KINDS = {
  later: { label: 'Timing difference: deferred tax liability', means: 'Less tax is paid now, and more later, because a cost is allowed sooner or an income taxed later.' },
  sooner: { label: 'Timing difference: deferred tax asset', means: 'More tax is paid now, and less later, because a cost is allowed later or an income taxed sooner.' },
  forever: { label: 'Permanent difference', means: 'It arises in one year and never reverses, so there is no deferred tax.' },
  none: { label: 'No difference at all', means: 'The books and the tax law count the same amount in the same year.' },
} as const;
const KIND_ITEMS: Item<Kind>[] = [
  item('Depreciation of the first year is higher for tax than in the books.', 'later', 'sooner', 'The tax saved now will be paid later, when depreciation for tax is lower.', 'First-year depreciation higher for tax than in the books'),
  item('A machine is written off in one year for tax, and over ten years in the books.', 'later', 'forever', 'The totals are the same in the end. Only the years differ.', 'A machine written off in one year for tax, ten years in the books'),
  item('Interest earned is recorded in the books as it accrues. It is taxed when it is received, which is next year.', 'later', 'sooner', 'The income is in the books now, and the tax on it comes later.', 'Interest in the books now, and taxed when received next year'),
  item('A bonus is charged in the books this year. It is still unpaid, and is allowed for tax only when it is paid.', 'sooner', 'forever', 'The cost will reduce tax in the year of payment.', 'An unpaid bonus, allowed for tax when it is paid'),
  item('Interest on a bank loan is charged now but not paid. Tax law allows it only when it is paid.', 'sooner', 'forever', 'The year of payment will allow it, so the difference reverses.', 'Unpaid bank interest, allowed for tax when it is paid'),
  item('A provision for doubtful debts is charged now. Tax law allows a debt only when it is written off.', 'sooner', 'forever', 'The deduction comes later, when the debt is written off.', 'A provision for doubtful debts, allowed when debts are written off'),
  item('Costs of forming a company are charged at once in the books. For tax they are allowed over five years.', 'sooner', 'later', 'The rest of the deduction reduces tax in the coming years.', 'Formation costs charged at once, allowed over five years for tax'),
  item('Rent is received in advance. It is taxed now, but it is income of the books next year.', 'sooner', 'later', 'Tax is paid before the income reaches the books.', 'Rent in advance, taxed now and in the books next year'),
  item('A penalty for breaking a law, which is never allowed as a deduction.', 'forever', 'sooner', 'No later year will allow it.', 'A penalty that tax law never allows'),
  item('An income that tax law exempts for ever.', 'forever', 'later', 'It is in the books, but it will never be taxed.', 'An income that is exempt for ever'),
  item('Half of a donation, which tax law does not allow in any year.', 'forever', 'sooner', 'The half that is not allowed stays so.', 'The half of a donation that is never allowed'),
  item('Personal expenses of a director, charged in the books and disallowed for good.', 'forever', 'sooner', 'The amount will not be allowed in a later year.', 'Expenses of a director, disallowed for good'),
  item('Wages charged in the books, paid in the year and allowed in the same year.', 'none', 'later', 'Both count the same amount in the same year.', 'Wages paid and allowed in the same year'),
  item('Cash sales, recorded and taxed in the same year.', 'none', 'later', 'Both count the same amount in the same year.', 'Cash sales, recorded and taxed in the same year'),
  item('Rent of the office, charged, paid and allowed in the same year.', 'none', 'sooner', 'Both count the same amount in the same year.', 'Office rent, paid and allowed in the same year'),
];

const TERMS: [string, string][] = [
  ['Accounting income', 'Profit of the period in the books, before tax'],
  ['Taxable income', 'Income of the period worked out by the tax law'],
  ['Current tax', 'Tax payable on the taxable income of the period'],
  ['Deferred tax', 'Tax effect of the differences that will reverse'],
  ['Tax expense', 'Current tax and deferred tax taken together'],
  ['Timing difference', 'Gap that arises in one period and can reverse later'],
  ['Permanent difference', 'Gap that arises in one period and never reverses'],
  ['Virtual certainty', 'So sure that for all practical purposes it is certain'],
  ['Deferred tax asset', 'Saving of tax in later years, from differences that exist now'],
];

// ---------------------------------------------------------------- c2: tax expense

const EXPENSE: Fact[] = [
  fact('Tax expense is current tax and deferred tax together.', 'Tax expense is current tax alone.', 'Both belong to the result of the period.'),
  fact('Current tax is worked on taxable income.', 'Current tax is worked on accounting income.', 'It is what is payable to the tax authorities for the period.'),
  fact('Deferred tax is worked on timing differences.', 'Deferred tax is worked on permanent differences.', 'Only a difference that will reverse changes the tax of later years.'),
  fact('A deferred tax liability is made by a charge to profit and loss.', 'A deferred tax liability is made by a credit to profit and loss.', 'The tax put off to later years is an expense of this one.'),
  fact('A permanent difference changes the tax of its own year only.', 'A permanent difference changes the tax of several years.', 'It never reverses, so no later year is touched.'),
  fact('Tax for AS 22 includes foreign taxes based on taxable income.', 'Tax for AS 22 leaves out foreign taxes, even those based on taxable income.', 'All taxes based on taxable income are covered, at home and abroad.'),
  fact('GST collected from customers is outside AS 22.', 'GST collected from customers is dealt with under AS 22.', 'It is based on supplies, and not on taxable income.'),
];

// ---------------------------------------------------------------- c4: how sure

const SURE: Scene[] = [
  {
    stem: 'A company has losses brought forward for tax. It expects profits on the strength of its own business plan, and has nothing else to show. Can it recognise a deferred tax asset for the losses?',
    correct: 'No, as a plan alone does not give virtual certainty',
    wrong: [
      err('Yes, as realistic estimates of profit are enough', 'Used the test of reasonable certainty.', 'With losses carried forward, virtual certainty with convincing evidence is needed.', true),
      err('Yes, but at half of its amount, for safety', 'Looked for a middle way.', 'The standard draws no such line.'),
      err('No, as an asset is never recognised for losses', 'Went too far.', 'It is recognised if there is virtual certainty, supported by convincing evidence.'),
    ],
    why: 'Forecasts such as business plans are not convincing evidence by themselves. The evidence has to exist in a concrete form.',
  },
  {
    stem: 'A company with losses brought forward holds a binding export order. It will earn enough taxable profit from it, and the buyer must pay heavy damages if it cancels. What about the deferred tax asset for the losses?',
    correct: 'It is recognised, up to the income that the order makes sure',
    wrong: [
      err('It is not recognised, as the profit has not yet been earned', 'Asked for profit already earned.', 'The test looks to future taxable income, if it is virtually certain.', true),
      err('It is recognised for all losses, whatever the order will earn', 'Went beyond the evidence.', 'The asset is limited to the income that is virtually certain.'),
      err('It is only mentioned in the notes, without any amount', 'Chose disclosure in place of recognition.', 'With convincing evidence the asset is recognised.'),
    ],
    why: 'A profitable order that binds the buyer is concrete evidence at the reporting date.',
  },
  {
    stem: 'A company has earned steady profits for years and has no losses carried forward. It has a provision for doubtful debts, to be allowed for tax later. What is needed before a deferred tax asset is recognised?',
    correct: 'Reasonable certainty of enough taxable income later',
    wrong: [
      err('Virtual certainty, with convincing evidence', 'Used the stricter test.', 'It is for a company with unabsorbed depreciation or losses carried forward.', true),
      err('Nothing more, as assets follow every difference', 'Left out prudence.', 'A deferred tax asset is always tested for future income.'),
      err('A signed order that covers the whole provision', 'Took one example of evidence as the rule.', 'Past record and realistic estimates are enough here.'),
    ],
    why: 'Without losses carried forward the test is reasonable certainty, normally met by the past record and realistic estimates.',
  },
  {
    stem: 'A company has losses carried forward. It also has a deferred tax liability on depreciation. The differences behind it will reverse within the time allowed for using the losses, and will give income equal to half of them. There is no other evidence. What is recognised for the losses?',
    correct: 'An asset for half of the losses, matched by the reversal',
    wrong: [
      err('No asset, as there is no virtual certainty of new profits', 'Overlooked the reversal.', 'Timing differences that will reverse give taxable income by themselves.', true),
      err('An asset for all the losses, as some income is certain', 'Went beyond the evidence.', 'Only the income that the reversal gives can support an asset.'),
      err('No asset, and the liability is removed from the books as well', 'Set the two off by dropping both.', 'The liability has to be recognised in any case.'),
    ],
    why: 'The reversal of timing differences gives sufficient income to that extent, and so supports the asset.',
  },
  {
    stem: 'A bank has accepted a company’s forecast of profits and has given it a loan on that basis. The company has unabsorbed depreciation. Its accountant says that the bank’s acceptance is convincing evidence. Is it?',
    correct: 'No, a forecast does not become concrete by being accepted',
    wrong: [
      err('Yes, as an outside party has examined the forecast', 'Relied on the outside party.', 'A forecast given to a lender is still a forecast.', true),
      err('Yes, if the bank is a scheduled bank', 'Added a condition.', 'The standing of the lender does not change what the paper is.'),
      err('Yes, up to the amount of the loan that was given', 'Tied evidence to the loan.', 'A loan gives money. It does not give taxable income.'),
    ],
    why: 'A projection submitted to a lender, even if accepted, cannot by itself be convincing evidence.',
  },
  {
    stem: 'Last year a company did not recognise a deferred tax asset, as future income was not reasonably certain. Trading has improved, and it is reasonably certain now. What does the company do this year?',
    correct: 'It recognises the asset now, in this year’s profit and loss',
    wrong: [
      err('It never recognises it, as the year of origin has passed', 'Took the first decision as final.', 'Unrecognised assets are assessed again at each balance sheet date.', true),
      err('It corrects last year’s accounts, as they were wrong', 'Took a new fact for an old error.', 'Last year’s decision was right on the facts of that time.'),
      err('It waits until the tax has in fact been saved', 'Waited for cash.', 'Certainty of the kind required is enough.'),
    ],
    why: 'At each balance sheet date the company looks again at assets not recognised before, and recognises them when the test is met.',
  },
  {
    stem: 'A company carries a deferred tax asset of an earlier year. It has now lost its main customers, and enough taxable income is no longer reasonably certain. What happens to the asset?',
    correct: 'It is written down to the amount that is still supported',
    wrong: [
      err('It stays, as it was rightly recognised in its year', 'Took the first decision as final.', 'The carrying amount is reviewed at each balance sheet date.', true),
      err('It is moved to a reserve until trading improves', 'Used a reserve as a shelter.', 'A write-down goes to profit and loss.'),
      err('It is spread as an expense over the next five years', 'Took it for a cost to be spread.', 'It is written down as soon as the support is gone.'),
    ],
    why: 'A deferred tax asset is reviewed at each balance sheet date, and is written down when the certainty is lost. The write-down may be reversed later.',
  },
  {
    stem: 'A company has a capital loss, which can be set off only against capital gains of later years. It has signed a binding agreement to sell land at a gain large enough for the loss. Can it recognise a deferred tax asset?',
    correct: 'Yes, as the gain of the right kind is virtually certain',
    wrong: [
      err('No, as a capital loss is a permanent difference', 'Took it as never to be used.', 'It can be set off later, so it is a timing difference.', true),
      err('Yes, against any profit that the company may make', 'Overlooked the limit on set-off.', 'Only capital gains can use up this loss.'),
      err('No, as the land has not yet been handed over', 'Waited for the sale.', 'A binding agreement to sell is convincing evidence.'),
    ],
    why: 'The income has to be of the kind against which the loss can be set off. A binding sale agreement can make it virtually certain.',
  },
];

const PRUDENCE: Fact[] = [
  fact('A deferred tax liability is recognised without any test of future income.', 'A deferred tax liability is recognised only if future income is virtually certain.', 'Prudence is a check on assets, and not on liabilities.'),
  fact('With losses carried forward, a deferred tax asset needs virtual certainty.', 'With losses carried forward, a deferred tax asset needs reasonable certainty only.', 'Such losses are strong evidence that taxable income may not come.'),
  fact('Without losses carried forward, a deferred tax asset needs reasonable certainty.', 'Without losses carried forward, a deferred tax asset needs no test at all.', 'The past record and realistic estimates normally show it.'),
  fact('Unrecognised deferred tax assets are looked at again on each balance sheet date.', 'A deferred tax asset left out once can never be recognised later.', 'What was not certain last year may be certain now.'),
  fact('A deferred tax asset is written down when the required certainty is lost.', 'A deferred tax asset keeps its first amount until it is used.', 'It is reviewed on each balance sheet date.'),
  fact('A company with losses carried forward discloses the evidence for its deferred tax asset.', 'A company with losses carried forward keeps the evidence for its deferred tax asset to itself.', 'Readers have to be able to judge the support.'),
];

// ---------------------------------------------------------------- c5, c6: measuring, minimum tax, tax holiday, showing

const MEASURE: Fact[] = [
  fact('Deferred tax is measured at rates enacted, or in substance enacted, by the balance sheet date.', 'Deferred tax is measured at the rate that management expects in the year of reversal.', 'An announced rate counts only if the announcement has the effect of enactment.'),
  fact('Deferred tax balances are not discounted to present value.', 'Deferred tax balances are discounted to present value.', 'Exact timing of each reversal would be needed, and companies could not be compared.'),
  fact('A change of rate is applied to opening deferred tax balances as well.', 'A change of rate is applied to new timing differences only.', 'The whole balance will reverse at the new rate.'),
  fact('The effect of a changed rate on opening deferred tax goes to profit and loss.', 'The effect of a changed rate on opening deferred tax goes to a reserve.', 'It is part of the tax expense of the period of change.'),
  fact('Average rates are used when different slabs of income bear different rates.', 'The highest rate is used when different slabs of income bear different rates.', 'Differences reverse as a part of the whole income.'),
  fact('Deferred tax is found at regular rates even in a year of minimum tax on book profit.', 'Deferred tax is found at the minimum tax rate in a year of minimum tax on book profit.', 'The minimum tax is current tax, and timing differences belong to the regular working.'),
];

const SPECIAL: Fact[] = [
  fact('Minimum tax paid on book profit is current tax of the period.', 'Minimum tax paid on book profit is deferred tax.', 'It is payable for that period.'),
  fact('No deferred tax is recognised on differences that reverse within a tax holiday.', 'Deferred tax is recognised on all differences, even those that reverse within a tax holiday.', 'No tax is payable on that income when they reverse, to the extent of the deduction.'),
  fact('Differences that arise first are taken to reverse first in a tax holiday.', 'Differences that arise last are taken to reverse first in a tax holiday.', 'The explanation in AS 22 lays down this order.'),
  fact('Deferred tax is shown apart from current assets and current liabilities.', 'Deferred tax is shown among current assets or current liabilities.', 'AS 22 asks for a separate heading.'),
  fact('Deferred tax assets and liabilities are offset if they fall under the same tax law and set-off is a legal right.', 'Deferred tax assets and liabilities of different countries are offset against each other.', 'Without the right to set off, both are shown.'),
  fact('The main components of deferred tax balances are disclosed in the notes.', 'Only the net balance of deferred tax is disclosed.', 'Readers can see from which differences the balance has come.'),
  fact('An MSME that is not a company need apply AS 22 to current tax only.', 'An MSME that is not a company need not apply AS 22 at all.', 'The relief, for periods beginning on or after 1 April 2024, is from deferred tax. Current tax is still accounted for.'),
];

// ---------------------------------------------------------------- c7: Pillar Two

const PILLAR: Fact[] = [
  fact('AS 22 covers taxes that arise from laws bringing in the Pillar Two rules.', 'AS 22 leaves out taxes that arise from laws bringing in the Pillar Two rules.', 'They are taxes on income. Only their deferred tax is left aside.'),
  fact('No deferred tax is recognised for Pillar Two income taxes.', 'Deferred tax for Pillar Two income taxes is recognised at 15%.', 'This is an exception to the usual rule of AS 22.'),
  fact('A company discloses that it has applied the Pillar Two exception.', 'A company need not say that it has applied the Pillar Two exception.', 'Readers have to know that this deferred tax has been left out.'),
  fact('Current tax for Pillar Two is disclosed separately.', 'Current tax for Pillar Two is merged with other current tax, without a word.', 'Readers can then see what the new tax costs.'),
  fact('Exposure to a Pillar Two law may be disclosed as an indicative range.', 'Exposure to a Pillar Two law must be disclosed as one exact amount.', 'The law may be new, and the working incomplete.'),
  fact('A small and medium-sized company may leave out the disclosures on exposure to Pillar Two.', 'A small and medium-sized company may recognise deferred tax for Pillar Two.', 'Its relief is from some disclosures. The exception to recognition stays.'),
  fact('The separate disclosure of Pillar Two current tax applies to years beginning on or after 1 April 2025.', 'The separate disclosure of Pillar Two current tax applies only to years beginning on or after 1 April 2030.', 'The amendment of 10 March 2026 fixed this date. The exception itself applied at once.'),
];

const PILLAR_SCENES: Scene[] = [
  {
    stem: 'The group of a large company will pay a top-up tax in one country under a Pillar Two law. Its accountant finds timing differences there and works out a deferred tax liability of ₹ 40,00,000 for the top-up tax. What should the company do?',
    correct: 'Recognise nothing, and say that the exception is applied',
    wrong: [
      err('Recognise it, as deferred tax follows all timing differences', 'Used the usual rule.', 'Deferred tax for Pillar Two income taxes is neither recognised nor disclosed.', true),
      err('Recognise nothing, and give the ₹ 40,00,000 in the notes', 'Moved the amount to the notes.', 'The exception covers information about this deferred tax too.'),
      err('Recognise it, but only if the group is a small company', 'Turned the relief around.', 'No company recognises it, whatever its size.'),
    ],
    why: 'AS 22 makes an exception for Pillar Two income taxes. The company discloses that it has applied it.',
  },
  {
    stem: 'A large company paid ₹ 25,00,000 of Pillar Two top-up tax for 2026-27, besides its ordinary income tax. How is it shown?',
    correct: 'As current tax, and disclosed separately from the rest',
    wrong: [
      err('As deferred tax, as it comes from a special law', 'Took a new tax for deferred tax.', 'It is payable for the period, so it is current tax.', true),
      err('As current tax, merged with the rest without a note', 'Left out the disclosure.', 'The current tax for Pillar Two is disclosed separately.'),
      err('As a penalty, outside the tax expense', 'Took a top-up for a fine.', 'It is a tax on income within AS 22.'),
    ],
    why: 'Pillar Two income taxes are taxes on income. Their current tax is disclosed separately for years beginning on or after 1 April 2025.',
  },
  {
    stem: 'A country where a large company has a branch enacted a Pillar Two law in January 2027. The law takes effect in 2028. The company prepares its accounts for the year to 31 March 2027. What does it give?',
    correct: 'Information on its exposure, in words and in figures',
    wrong: [
      err('Nothing, as the law is not yet in effect', 'Waited for the law to take effect.', 'This is just the time for which exposure is disclosed.', true),
      err('A provision for the tax of the first year, 2028', 'Provided for the future.', 'No tax is payable for 2026-27 under that law.'),
      err('A deferred tax liability at the new rate', 'Recognised deferred tax.', 'The exception forbids it.'),
    ],
    why: 'When such a law is enacted but not yet in effect, known or reasonably estimable information about the exposure is disclosed.',
  },
  {
    stem: 'A small and medium-sized company faces a Pillar Two law that is enacted but not yet in effect. What may it do under AS 22?',
    correct: 'Leave out the information on its exposure to the law',
    wrong: [
      err('Recognise deferred tax under the new law', 'Took the relief for a choice to recognise.', 'The exception to recognition holds for every company.', true),
      err('Keep silent about the exception that it applies', 'Stretched the relief.', 'The relief covers only the information on exposure.'),
      err('Leave out current tax once the law is in effect', 'Stretched the relief to the tax itself.', 'Current tax is always accounted for.'),
    ],
    why: 'The relief for such a company is from the disclosures on exposure alone.',
  },
  {
    stem: 'A Pillar Two law has been enacted and will take effect next year. A large company cannot yet estimate how it will be affected. What does it disclose?',
    correct: 'That it is not known, and how far its study has gone',
    wrong: [
      err('Nothing, as there is no figure that can be relied on', 'Took a missing figure as leave to be silent.', 'A statement to that effect is required.', true),
      err('The highest tax that could ever be payable', 'Went for the extreme.', 'Only what is known or reasonably estimable is given.'),
      err('A deferred tax liability of a nominal rupee', 'Recognised a token amount.', 'No deferred tax is recognised at all.'),
    ],
    why: 'To the extent that information is not known or cannot be estimated, the company says so and tells of its progress.',
  },
  {
    stem: 'A company asks from when it may leave out deferred tax on Pillar Two taxes. The change to AS 22 was issued on 10 March 2026. What is the answer?',
    correct: 'At once, and for earlier periods as well',
    wrong: [
      err('From years that begin on or after 1 April 2027', 'Pushed the date forward.', 'The exception was to be applied immediately upon issue.', true),
      err('At once, but not for earlier periods', 'Left out the look back.', 'The exception applies retrospectively.'),
      err('Only after its own country has passed such a law', 'Tied it to one country.', 'A group may meet such laws in other countries.'),
    ],
    why: 'The exception and the note about it apply immediately and retrospectively. The other disclosures are for years beginning on or after 1 April 2025.',
  },
  {
    stem: 'A country brings in a minimum top-up tax of its own on large groups, of the kind described in the Pillar Two rules. A company there asks whether the exception of AS 22 covers this home tax too. Does it?',
    correct: 'Yes, as such a domestic top-up tax is included',
    wrong: [
      err('No, as only taxes of foreign countries are covered', 'Looked at who collects the tax.', 'Laws for a qualified domestic top-up tax are named in AS 22.', true),
      err('No, as a minimum tax is always deferred tax', 'Confused two ideas.', 'A tax payable for the period is current tax.'),
      err('Yes, but only if the rate is above 30%', 'Added a condition.', 'AS 22 names no such rate.'),
    ],
    why: 'AS 22 covers laws that implement the Pillar Two rules, and among them qualified domestic minimum top-up taxes.',
  },
  {
    stem: 'A company covered by a Pillar Two law prepares interim accounts for the half-year to 30 September 2025. Must they show the current tax for Pillar Two separately?',
    correct: 'No, as interim periods up to 31 March 2026 are free',
    wrong: [
      err('Yes, as the year began on or after 1 April 2025', 'Overlooked the relief for interim periods.', 'It frees interim periods that end on or before 31 March 2026.', true),
      err('No, as interim accounts never show any tax', 'Went too far.', 'Tax of the period is part of interim accounts.'),
      err('Yes, but only as a deferred tax asset', 'Confused two kinds of tax.', 'No deferred tax is recognised for Pillar Two.'),
    ],
    why: 'The disclosures start with years beginning on or after 1 April 2025, but not in interim periods that end on or before 31 March 2026.',
  },
];

// ---------------------------------------------------------------- c8: Ind AS 12

const COMPARE: Fact[] = [
  fact('Ind AS 12 looks at balance sheet amounts. AS 22 looks at the profit and loss account.', 'AS 22 looks at balance sheet amounts. Ind AS 12 looks at the profit and loss account.', 'Ind AS 12 compares carrying amounts with tax bases.'),
  fact('Ind AS 12 speaks of temporary differences, and AS 22 of timing differences.', 'AS 22 speaks of temporary differences, and Ind AS 12 of timing differences.', 'Every timing difference is temporary, but not every temporary difference is one of timing.'),
  fact('Ind AS 12 recognises a deferred tax asset when future taxable profit is probable.', 'Ind AS 12 recognises a deferred tax asset only when future taxable profit is virtually certain.', 'Virtual certainty is a term of AS 22. For a history of losses, Ind AS 12 asks for convincing other evidence.'),
  fact('Under Ind AS 12, an upward revaluation of an asset can give rise to deferred tax.', 'Under AS 22, an upward revaluation of an asset gives rise to deferred tax, but not under Ind AS 12.', 'The revaluation changes the carrying amount and not the profit, so AS 22 sees no timing difference.'),
  fact('Neither AS 22 nor Ind AS 12 lets deferred tax be discounted.', 'Ind AS 12 requires deferred tax to be discounted.', 'On this point the two standards agree.'),
  fact('Under Ind AS 12, tax on an item outside profit or loss is shown outside it as well.', 'Under Ind AS 12, all tax is shown in profit or loss, wherever the item is.', 'The tax follows the item, for example to other comprehensive income.'),
  fact('Both AS 22 and Ind AS 12 now have an exception for deferred tax on Pillar Two taxes.', 'Only AS 22 has an exception for deferred tax on Pillar Two taxes.', 'Ind AS 12 was amended in August 2025 and AS 22 in March 2026.'),
];

export const wordTemplates: Template[] = [
  classifyTemplate({ id: 'A64.kind-of-difference', conceptId: 'c1', difficulty: 'easy', cats: KINDS, items: KIND_ITEMS, ask: 'What does this give rise to under AS 22? Take the tax law to be as the item says.', hints: ['Will the difference reverse? If so, is tax put off, or paid early?'] }),
  pickTemplate({
    id: 'A64.pick-by-kind', conceptId: 'c1', difficulty: 'medium', cats: KINDS, items: KIND_ITEMS,
    asks: { later: 'Which of these gives rise to a **deferred tax liability**?', sooner: 'Which of these gives rise to a **deferred tax asset**, if future income is certain enough?', forever: 'Which of these is a **permanent difference**?', none: 'Which of these makes **no difference at all** between the books and the tax working?' },
    hints: ['Take the tax law to be as each item says.', 'Ask of each: is the tax lower now and higher later, or the other way round?'],
  }),
  matchTemplate({ id: 'A64.match-terms', conceptId: 'c2', difficulty: 'easy', intro: 'Match each term of AS 22 with its meaning.', heads: ['Term', 'Meaning'], pairs: TERMS, hints: ['Start with the term you are surest of.'] }),
  factTemplate({ id: 'A64.true-tax-expense', conceptId: 'c2', difficulty: 'easy', about: 'the tax expense under AS 22', facts: EXPENSE, hints: ['Current tax looks at this year’s tax bill, and deferred tax at the years to come.'] }),
  sceneTemplate({ id: 'A64.is-the-asset-recognised', conceptId: 'c4', difficulty: 'medium', scenes: SURE, hints: ['Are there losses or unabsorbed depreciation carried forward? What evidence is there?'] }),
  factTemplate({ id: 'A64.true-prudence', conceptId: 'c4', difficulty: 'medium', about: 'prudence in AS 22', facts: PRUDENCE, hints: ['Assets have to be earned by future income. Liabilities do not.'] }),
  factTemplate({ id: 'A64.true-measuring', conceptId: 'c5', difficulty: 'medium', about: 'measuring deferred tax under AS 22', facts: MEASURE, hints: ['Which rates, and applied to which balance?'] }),
  statementsTemplate({ id: 'A64.statements-special-cases', conceptId: 'c6', difficulty: 'complex', about: 'special cases and presentation under AS 22', facts: SPECIAL, hints: ['Take minimum tax, the tax holiday and the balance sheet one by one.'] }),
  factTemplate({ id: 'A64.true-pillar-two', conceptId: 'c7', difficulty: 'medium', about: 'AS 22 and the Pillar Two rules', facts: PILLAR, hints: ['One thing is left out of the books, and a few things are told in the notes.'] }),
  sceneTemplate({ id: 'A64.pillar-two-cases', conceptId: 'c7', difficulty: 'complex', scenes: PILLAR_SCENES, hints: ['Tell current tax from deferred tax. Then ask what the notes must say, and for whom.'] }),
  factTemplate({ id: 'A64.compared-with-ind-as', conceptId: 'c8', difficulty: 'complex', about: 'AS 22 and Ind AS 12', facts: COMPARE, hints: ['One standard starts from the profit, the other from the balance sheet.'] }),
  tfTemplate({ id: 'A64.tf-ind-as', conceptId: 'c8', difficulty: 'easy', facts: COMPARE, hints: ['Which of the two standards does the statement speak of?'] }),
].map((t) => twoMarks(t as Template));
