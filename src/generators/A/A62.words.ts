/** A62 word templates: when a grant is recorded, grants for assets by two methods, for expenses, promoters' contribution, refund, Ind AS 20. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, pickTemplate, sceneTemplate, statementsTemplate, tfTemplate, type Fact, type Item, type Scene } from '../C/costing.shared';
import { twoMarks } from './A60.shared';

// ---------------------------------------------------------------- c1: kinds of grant, and recognition

type Kind = 'asset' | 'income' | 'reserve' | 'none';
const KINDS = {
  asset: { label: 'Deducted from an asset, or deferred income over its life', means: 'This is the choice for a grant tied to an asset that is depreciated.' },
  income: { label: 'Income of the periods that bear the related cost', means: 'A grant that meets expenses is matched with those expenses.' },
  reserve: { label: 'Credited to capital reserve', means: 'This is for promoters’ contribution, and for an unconditional grant for land that is not deducted from the land.' },
  none: { label: 'Not recorded as a grant this year', means: 'A grant needs reasonable assurance that conditions will be met and money received.' },
} as const;
const KIND_ITEMS: Item<Kind>[] = [
  item('A subsidy of 20% of the price of a machine, received after the machine was installed.', 'asset', 'income', 'The grant is tied to a depreciable asset.', 'A subsidy of 20% of the price of a machine'),
  item('A grant towards buying a boat that the company will depreciate over twelve years.', 'asset', 'reserve', 'The boat is a depreciable asset, and the benefit follows its depreciation.', 'A grant towards a boat to be depreciated'),
  item('A state pays part of the cost of a solar plant that the company has put up.', 'asset', 'reserve', 'The plant is depreciable. No part of the project cost is given as promoters’ share.', 'State money for a solar plant'),
  item('A sum paid each year towards the wages of apprentices employed in that year.', 'income', 'asset', 'It meets an expense of the year.', 'A yearly sum towards wages of apprentices'),
  item('Half the interest paid by the company this year is met by the state.', 'income', 'asset', 'Interest is an expense of this year, and the grant goes with it.', 'A subsidy for interest paid this year'),
  item('A payment towards the extra cost of selling salt in a hill district at a fixed price.', 'income', 'reserve', 'It makes good a cost of the current trade.', 'A payment for selling at a low fixed price'),
  item('A sum equal to 15% of the total investment in a new unit in a backward area, with no repayment expected.', 'reserve', 'asset', 'It is measured by total investment and is in the nature of promoters’ contribution.', 'A sum based on total investment in a new unit'),
  item('Money for a plot of land, with no condition to be met. The company does not deduct grants from assets.', 'reserve', 'asset', 'Land is not depreciated, so there is no charge to match, and no obligation either.', 'Money for land without conditions, if grants are not deducted from assets'),
  item('A scheme has been announced, but the company does not yet meet its conditions and may never do so.', 'none', 'income', 'There is no reasonable assurance that the conditions will be met.', 'A scheme whose conditions may never be met'),
  item('An advance has come in for a project that the company now expects to give up, and it will have to be returned.', 'none', 'reserve', 'Receipt alone is not enough. The money is a liability.', 'An advance that will have to be returned'),
  item('Free technical advice from a state agency, on which no value can be placed.', 'none', 'income', 'Help on which no value can reasonably be placed is not treated as a grant.', 'Free advice that cannot be valued'),
];

const RECOGNITION: Fact[] = [
  fact('A grant is recorded when there is reasonable assurance of meeting its conditions and of receiving it.', 'A grant is recorded as soon as the company has sent in its application.', 'Both tests have to be met: conditions and receipt.'),
  fact('Having received the money is not by itself proof that the conditions will be met.', 'Having received the money is by itself proof that the conditions will be met.', 'The money may still have to be returned.'),
  fact('A grant in cash and a grant in kind are both government grants.', 'Only a grant in cash is a government grant.', 'Land or a machine may be given in place of money.'),
  fact('A normal sale of goods to a ministry is not a government grant.', 'A normal sale of goods to a ministry is a government grant.', 'It cannot be told apart from ordinary trade.'),
  fact('An asset given free by the state is recorded at a nominal value.', 'An asset given free by the state is recorded at its market value.', 'AS 12 records it at a nominal value, as it cost the company nothing.'),
  fact('An asset given at a concessional price is recorded at what the company paid.', 'An asset given at a concessional price is recorded at its market value.', 'Cost of acquisition is used under AS 12.'),
  fact('“Government” takes in state bodies and similar agencies, local, national or international.', '“Government” means the central government of the country alone.', 'A municipal body or an international agency may also give a grant.'),
  fact('State help on which no value can be placed is not a grant under AS 12.', 'State help on which no value can be placed is a grant of a nominal amount under AS 12.', 'Such help, for example free advice, is left out of the definition.'),
  fact('Assets given free or at a concession are disclosed in the notes.', 'Assets given free or at a concession need not be mentioned in the notes.', 'AS 12 asks for the nature and extent of all grants, and gifts in kind are among them.'),
];

// ---------------------------------------------------------------- c2, c3: grants for assets

const ASSETS: Fact[] = [
  fact('A grant for a machine may be deducted from its gross value.', 'A grant for a machine must be credited to capital reserve.', 'Deducting it brings the benefit year by year, through lower depreciation.'),
  fact('A grant for a machine may be kept as deferred income and released over its life.', 'A grant for a machine may be taken wholly to income in the year of receipt.', 'The release follows the depreciation of the machine.'),
  fact('Deferred income is released in the proportion in which depreciation is charged.', 'Deferred income is released equally each year, whatever the method of depreciation.', 'With a reducing balance the release falls along with the charge.'),
  fact('If a grant equals nearly the whole cost of an asset, the asset is shown at a nominal value.', 'If a grant equals nearly the whole cost of an asset, the asset is left out of the books.', 'It is still controlled by the company, so it stays in sight.'),
  fact('Both methods give the same net effect on the profit of each year.', 'The deduction method gives a higher profit in each year than the deferred income method.', 'One lowers depreciation. The other sets an equal income against it.'),
  fact('The deferred income method shows a larger asset than the deduction method.', 'The deferred income method shows a smaller asset than the deduction method.', 'The asset stays at full cost, and the balance of the grant is shown apart.'),
  fact('The balance of deferred government grants is shown separately from shareholders’ funds.', 'The balance of deferred government grants is shown as a part of share capital.', 'It is not owners’ money. It waits to be taken to income.'),
];

const METHODS: Scene[] = [
  {
    stem: 'Two companies buy like machines for ₹ 10,00,000 and get a grant of ₹ 2,00,000 each. A deducts the grant from cost. B keeps it as deferred income. Both write off cost evenly over 5 years. How do they compare in the first year?',
    correct: 'Profits are equal, but B shows ₹ 1,60,000 more in assets',
    wrong: [
      err('B has more profit by ₹ 40,000 and more assets by ₹ 1,60,000', 'Saw the income of B and forgot its higher depreciation.', 'B charges ₹ 2,00,000 and takes ₹ 40,000 as income. A charges ₹ 1,60,000.', true),
      err('Profits are equal, and so are the assets in the balance sheet', 'Took the two methods as alike in every way.', 'A carries ₹ 6,40,000 and B carries ₹ 8,00,000.'),
      err('A has more profit by ₹ 40,000, as its depreciation is lower', 'Saw the lower charge of A and forgot the income of B.', 'The income of B makes up for its higher charge.'),
    ],
    why: 'A charges ₹ 1,60,000. B charges ₹ 2,00,000 less ₹ 40,000 of grant. B carries ₹ 8,00,000 against ₹ 6,40,000, with ₹ 1,60,000 of deferred grant on the other side.',
  },
  {
    stem: 'A company uses the deferred income method. Its machine is written off by the reducing balance method at 20%. The accountant releases the grant in equal parts over ten years. What is wrong?',
    correct: 'The release should follow the depreciation, falling each year',
    wrong: [
      err('Nothing is wrong, as a grant is spread evenly in all cases', 'Took equal parts as the rule.', 'The proportion in which depreciation is charged is the measure.', true),
      err('The whole grant should be income of the year of receipt', 'Took receipt as the test.', 'The benefit has to be matched with the cost it helps to meet.'),
      err('The grant should be released when the machine is sold', 'Put off the income to the end.', 'It is released over the useful life of the machine.'),
    ],
    why: 'The grant is released year by year, in step with the depreciation of the plant.',
  },
  {
    stem: 'A state gives a grant of ₹ 49,90,000 for a testing plant that costs ₹ 50,00,000. The company deducts grants from cost. How is the plant shown?',
    correct: 'At a nominal value, as the grant is almost the whole cost',
    wrong: [
      err('At ₹ 50,00,000, as no grant may bring an asset near to nil', 'Refused to deduct a large grant.', 'The deduction is made, and a nominal value is left.', true),
      err('Not at all, as the company has paid almost nothing for it', 'Left the plant out.', 'An asset that the company controls is kept in sight at a nominal value.'),
      err('At ₹ 25,00,000, which is one half of the full cost', 'Made up a rule.', 'No such share is found in the standard.'),
    ],
    why: 'A grant that pays for all or almost all of an asset leaves only a nominal value to show.',
  },
  {
    stem: 'A company deducts a grant from the cost of its machine. A lender complains that the balance sheet hides the true size of the plant. What does the other method of AS 12 do about this?',
    correct: 'It keeps the asset at full cost and shows the grant apart',
    wrong: [
      err('It keeps the asset at full cost and hides the grant in sales', 'Put the grant in sales.', 'The grant is shown as deferred income, and its release as income from grants.', true),
      err('It shows the asset at its fair value with the grant in reserve', 'Mixed grants with revaluation.', 'A grant does not lead to a revaluation.'),
      err('It shows the asset at a nominal value with a note on the grant', 'Took the rule for a grant of almost the whole cost.', 'Here the grant is only a part of the cost.'),
    ],
    why: 'Under the deferred income method the gross value of the asset is not touched. The unreleased grant stands on the other side of the balance sheet.',
  },
  {
    stem: 'A machine with a grant is bought on 1 October. The company closes its books on 31 March and charges depreciation by months. Under the deferred income method, how much of the first full year’s release is taken in this year?',
    correct: 'Half of it, as half a year of depreciation is charged',
    wrong: [
      err('All of it, as the grant was received in this year', 'Looked at receipt.', 'The release goes with depreciation, and only six months are charged.', true),
      err('None of it, as the machine was not used for a year', 'Waited for a full year.', 'Depreciation is charged for six months, and so is the release.'),
      err('Twice as much, to make up for the late start', 'Added more to make up.', 'The first months of the year have nothing to do with the machine.'),
    ],
    why: 'The release is in the proportion of the depreciation charged. Six months of depreciation bring six months of the grant.',
  },
  {
    stem: 'A company shows a machine at ₹ 12,00,000 and a balance of deferred government grant of ₹ 3,00,000. The machine is now sold. What happens to the ₹ 3,00,000, if nothing has to be refunded?',
    correct: 'It is taken to income along with the result of the sale',
    wrong: [
      err('It is released over the life that the machine would have had', 'Went on as if the machine were still there.', 'No more depreciation will be charged, so nothing is left to match.', true),
      err('It is moved to capital reserve as an unused balance', 'Turned income into a reserve.', 'The grant was tied to a depreciable asset, and is income.'),
      err('It is added to the cost of the next machine to be bought', 'Tied the grant to another asset.', 'The grant was given for the machine that has been sold.'),
    ],
    why: 'The grant was waiting to be matched with depreciation. With the machine its whole remaining cost leaves the books, and the rest of the grant goes with it.',
  },
  {
    stem: 'Two companies have the same machine and the same grant. One uses the deduction method and the other deferred income. Which figure differs between them?',
    correct: 'The depreciation shown in the statement of profit and loss',
    wrong: [
      err('The net profit shown in the statement of profit and loss', 'Took a difference of form as one of profit.', 'The higher charge is met by income from the grant.', true),
      err('The cash received from the state in the year', 'Looked at the cash.', 'Both receive the same sum, whatever the method.'),
      err('The total cost of the machine over its whole life, net of grant', 'Looked at the whole life.', 'Over the life both bear the price less the grant.'),
    ],
    why: 'Depreciation is on the net cost in one and on the full cost in the other. The other company shows income from the grant to make up.',
  },
  {
    stem: 'A company has two machines, each with a grant. It wants to deduct one grant from cost and to defer the other, choosing whichever looks better. What objection is there?',
    correct: 'Like grants need one policy, applied consistently and disclosed',
    wrong: [
      err('Deducting a grant from cost is not allowed by the standard', 'Struck out one method.', 'AS 12 allows both methods.', true),
      err('Grants have to be credited to capital reserve in both cases', 'Used the rule for promoters’ contribution.', 'These grants are tied to machines that are depreciated.'),
      err('There is no objection, as the profit is the same in either case', 'Looked at profit alone.', 'The balance sheet differs, and readers would be misled.'),
    ],
    why: 'The method is an accounting policy. It is applied in the same way to like grants from year to year, and it has to be disclosed.',
  },
];

// ---------------------------------------------------------------- c4: grants for expenses, compensation

const REVENUE: Scene[] = [
  {
    stem: 'A state pays ₹ 6,00,000 in one sum towards training costs. The company spends ₹ 5,00,000 this year, ₹ 3,00,000 next year and ₹ 2,00,000 in the third. How much of the grant is income of this year?',
    correct: '₹ 3,00,000, in proportion to the training cost',
    wrong: [
      err('₹ 6,00,000, as the whole sum came in this year', 'Took receipt as the test.', 'The grant is matched with the cost it is meant to meet.', true),
      err('₹ 2,00,000, a third for each of the three years', 'Spread it evenly.', 'The cost is not the same in each year.'),
      err('Nil, until all the training has been given', 'Waited for the end.', 'Income is taken as the cost is incurred.'),
    ],
    why: 'Of a total cost of ₹ 10,00,000, half falls in this year. Half of the grant goes with it.',
  },
  {
    stem: 'A cyclone stopped a salt works last year. This year the state agrees to pay ₹ 8,00,000 for the loss already suffered, with nothing more to be done. When is it income?',
    correct: 'This year, when it becomes receivable',
    wrong: [
      err('Last year, by restating the accounts of that year', 'Went back to the year of the loss.', 'It is recorded in the period in which it becomes receivable.', true),
      err('Over the years in which the works will be used', 'Tied it to an asset.', 'It makes good a past loss, and no later cost is related to it.'),
      err('Never, as it belongs to capital reserve', 'Treated it as promoters’ contribution.', 'It has nothing to do with capital put into the business.'),
    ],
    why: 'A grant for losses already incurred, with no further related costs, is income of the period in which it becomes receivable. It is shown as an extraordinary item if it is one under AS 5.',
  },
  {
    stem: 'A company receives a subsidy of ₹ 40,000 for freight that it has charged to expense. Where may the subsidy be shown?',
    correct: 'As other income, or as a deduction from freight',
    wrong: [
      err('As other income only, as no set-off is allowed', 'Allowed only one of the two ways.', 'AS 12 accepts a deduction from the related expense too.', true),
      err('As a deduction from freight only, as it is not income', 'Allowed only one of the two ways.', 'It may be shown separately or under other income as well.'),
      err('As a part of sales, since freight is a cost of selling', 'Added it to sales.', 'It is not received from customers for goods.'),
    ],
    why: 'Grants related to revenue are shown as a credit in the statement of profit and loss, or are deducted from the related expense. Either presentation is accepted.',
  },
  {
    stem: 'A town gives a company, free of cost, a shed that is worth ₹ 25,00,000 in the market. The company follows AS 12. At what amount is the shed recorded?',
    correct: 'At a nominal value',
    wrong: [
      err('At its market value of ₹ 25,00,000', 'Used market value.', 'AS 12 records a non-monetary asset given free at a nominal value.', true),
      err('At half its market value, ₹ 12,50,000', 'Made up a middle way.', 'No such measure is found in the standard.'),
      err('Not at all, as nothing was paid', 'Left the shed out.', 'A nominal value keeps it in sight.'),
    ],
    why: 'AS 12 uses a nominal value for a gift in kind. The shed cost the company nothing.',
  },
  {
    stem: 'The state lets a company have a boiler worth ₹ 9,00,000 for ₹ 2,00,000. The company follows AS 12. What is the cost of the boiler in the books?',
    correct: '₹ 2,00,000, the price that was paid',
    wrong: [
      err('₹ 9,00,000, with ₹ 7,00,000 as a grant', 'Used market value.', 'AS 12 uses the acquisition cost for assets given at a concession.', true),
      err('₹ 7,00,000, the value of the concession', 'Recorded the benefit and not the cost.', 'The benefit shows itself in lower depreciation.'),
      err('A nominal value, as with a free asset', 'Used the rule for free assets.', 'Something was paid here, and that is the cost.'),
    ],
    why: 'For a non-monetary asset given at a concessional rate, the acquisition cost is recorded.',
  },
  {
    stem: 'A company gets a grant for keeping a rural clinic open for four years. The yearly cost of the clinic is the same. The whole grant is received on the first day. What is the entry on that day?',
    correct: 'Debit Bank, credit Deferred Government Grant',
    wrong: [
      err('Debit Bank, credit Other Income', 'Took it all to income at once.', 'The cost it meets will be borne over four years.', true),
      err('Debit Bank, credit Capital Reserve', 'Used the rule for promoters’ contribution.', 'The grant is for running expenses.'),
      err('Debit Bank, credit Clinic Building', 'Tied it to an asset.', 'It is not given for a building.'),
    ],
    why: 'The part that belongs to costs of later periods is carried as deferred income, and a quarter is released each year.',
  },
  {
    stem: 'A grant towards the pay of researchers comes in on 1 March 2027 for work to be done from April 2027 to March 2028. The company closes its books on 31 March. How much is income of 2026-27?',
    correct: 'None of it, as the related cost falls in the next year',
    wrong: [
      err('All of it, as the money has come in', 'Took receipt as the test.', 'It is matched with the pay of 2027-28.', true),
      err('One month’s share, from 1 March to 31 March', 'Counted from the date of receipt.', 'No work on it has been done in March.'),
      err('Half of it, as two financial years are touched', 'Shared it between the years.', 'All the related cost falls in one of them.'),
    ],
    why: 'It is carried as deferred income on 31 March 2027 and taken to income along with the pay of the researchers.',
  },
  {
    stem: 'The state gives money to keep a mill in business after a bad year. It is for immediate support, with no conditions about later spending. How is it treated?',
    correct: 'As income of the period in which it becomes receivable',
    wrong: [
      err('As deferred income, over the next five years', 'Looked for later costs where there are none.', 'Nothing in the future is tied to it.', true),
      err('As a deduction from the cost of the mill’s machines', 'Tied it to assets.', 'It was not given for buying machines.'),
      err('As a loan, until the mill is making profits again', 'Took it as repayable.', 'No repayment is asked for.'),
    ],
    why: 'Immediate financial support with no further related costs is income when it becomes receivable, and is disclosed as an extraordinary item if it is one.',
  },
];

// ---------------------------------------------------------------- c5: capital reserve

const CAPITAL: Fact[] = [
  fact('A grant measured by the total investment in a project is in the nature of promoters’ contribution.', 'A grant measured by the total investment in a project is income of the first year.', 'It stands in place of capital that the promoters would have put in.'),
  fact('Promoters’ contribution is credited to capital reserve.', 'Promoters’ contribution is carried as deferred income.', 'It is treated as a part of shareholders’ funds.'),
  fact('Capital reserve made from promoters’ contribution cannot be paid out as dividend.', 'Capital reserve made from promoters’ contribution can be paid out as dividend after one year.', 'It is not profit earned.'),
  fact('A company that does not deduct grants from assets credits an unconditional grant for land to capital reserve.', 'A company that does not deduct grants from assets takes an unconditional grant for land to income over ten years.', 'Land is not depreciated, so no charge arises that could be matched.'),
  fact('If a grant for land requires spending, it is income over the periods that bear this cost.', 'If a grant for land requires spending, it is still credited to capital reserve in full.', 'The cost of meeting the condition is what the grant is matched with.'),
  fact('A grant tied to a depreciable machine is not credited to capital reserve.', 'A grant tied to a depreciable machine is credited to capital reserve.', 'It is deducted from cost or deferred, so that it reaches income over the life.'),
  fact('With promoters’ contribution, no repayment is ordinarily expected.', 'With promoters’ contribution, repayment is ordinarily expected.', 'Otherwise it would be a loan and not a grant.'),
];

// ---------------------------------------------------------------- c6: refund

const REFUND: Fact[] = [
  fact('Under AS 12, a grant that becomes refundable is an extraordinary item.', 'Under AS 12, a grant that becomes refundable is a change in accounting policy.', 'It is shown as AS 5 asks for such items.'),
  fact('Refund of a grant for expenses is first set against its unamortised deferred balance.', 'Refund of a grant for expenses is wholly charged to profit and loss, even if a deferred balance is left.', 'Only what the balance cannot cover is charged to profit and loss.'),
  fact('Under the deduction method, a refund is added to the book value of the asset.', 'Under the deduction method, a refund is charged at once to profit and loss.', 'The help that lowered the cost has gone, so the cost goes up again.'),
  fact('After a refund is added to the asset, depreciation changes for the years to come only.', 'After a refund is added to the asset, the depreciation of past years is charged as arrears.', 'AS 12 asks for the revised book value to be written off over the residual useful life.'),
  fact('Refund of promoters’ contribution is taken from capital reserve.', 'Refund of promoters’ contribution is charged to profit and loss.', 'It goes back the way it came.'),
  fact('Refund of a grant for land that was credited to capital reserve reduces this reserve.', 'Refund of a grant for land that was credited to capital reserve is charged to profit and loss.', 'The refund undoes the entry made on receipt, as it does with promoters’ contribution.'),
  fact('A grant may become refundable because some condition was not fulfilled.', 'A grant may become refundable only if it was recorded at a wrong amount.', 'Leaving the backward area too early is a usual case.'),
  fact('A possible refund that is not probable is a contingent liability.', 'A possible refund that is not probable is deducted from the asset.', 'It is dealt with under the standard on provisions, and is disclosed in a note.'),
];

// ---------------------------------------------------------------- c7: Ind AS 20

const COMPARE: Fact[] = [
  fact('Ind AS 20 does not let promoters’ contribution go direct to shareholders’ funds.', 'Ind AS 20 requires promoters’ contribution to go direct to shareholders’ funds.', 'It asks for grants to pass through profit or loss on a systematic basis.'),
  fact('Ind AS 20 allows an asset given free to be recorded at fair value or at a nominal amount.', 'Ind AS 20 allows an asset given free to be recorded at a nominal amount only.', 'AS 12 allows only the nominal value.'),
  fact('Both AS 12 and Ind AS 20 now allow a grant to be deducted from the asset.', 'Ind AS 20 forbids a grant to be deducted from the asset.', 'Ind AS 20 has allowed it for periods beginning on or after 1 April 2018.'),
  fact('A refund is an extraordinary item under AS 12, but a change in an estimate under Ind AS 20.', 'A refund is a change in an estimate under AS 12, but an extraordinary item under Ind AS 20.', 'Ind AS does not allow any item to be called extraordinary.'),
  fact('When a grant for an asset is refunded, Ind AS 20 charges the missed depreciation of past years at once.', 'When a grant for an asset is refunded, AS 12 charges the missed depreciation of past years at once.', 'AS 12 spreads the higher book value over the years that are left.'),
  fact('Under both sets, a grant needs reasonable assurance about its conditions and its receipt.', 'Under Ind AS 20, a grant is recorded only when the money has been received.', 'The test of recognition is the same.'),
  fact('A loan from the state below the market rate of interest contains a grant under Ind AS 20.', 'A loan from the state below the market rate of interest contains a grant under AS 12.', 'Ind AS 20 measures the benefit. AS 12 has no such rule.'),
];

const TERMS: [string, string][] = [
  ['Government grant', 'Help from the state in cash or kind for past or future compliance with conditions'],
  ['Deferred income', 'Grant received that waits to be matched with later costs'],
  ['Promoters’ contribution', 'Grant measured by the whole investment in a project, without expected repayment'],
  ['Nominal value', 'Token amount at which an asset given free is recorded'],
  ['Refundable grant', 'Grant to be returned because some condition was not fulfilled'],
  ['Capital reserve', 'Part of shareholders’ funds that is not free for dividend'],
  ['Residual useful life', 'Years of use that are left to an asset'],
  ['Grant related to income', 'Help towards expenses, such as wages, interest or training'],
  ['Reasonable assurance', 'Degree of certainty needed before a grant is recorded'],
];

export const wordTemplates: Template[] = [
  classifyTemplate({ id: 'A62.how-is-it-treated', conceptId: 'c1', difficulty: 'easy', cats: KINDS, items: KIND_ITEMS, ask: 'How is this treated under AS 12?', hints: ['What was the help given for: an asset, an expense, or the project as a whole?', 'Is the grant assured?'] }),
  factTemplate({ id: 'A62.true-recognition', conceptId: 'c1', difficulty: 'easy', about: 'recording a government grant under AS 12', facts: RECOGNITION, hints: ['Two things have to be reasonably certain.'] }),
  pickTemplate({
    id: 'A62.pick-by-treatment', conceptId: 'c1', difficulty: 'medium', cats: KINDS, items: KIND_ITEMS,
    asks: { asset: 'Under AS 12, which of these is **deducted from an asset or deferred** over its life?', income: 'Under AS 12, which of these is **income of the periods** that bear the related cost?', reserve: 'Under AS 12, which of these is credited to **capital reserve**?', none: 'Under AS 12, which of these is **not recorded** as a grant this year?' },
    hints: ['Find out for each what the help was given for.'],
  }),
  factTemplate({ id: 'A62.true-asset-grants', conceptId: 'c2', difficulty: 'medium', about: 'grants for depreciable assets under AS 12', facts: ASSETS, hints: ['Two methods are allowed. Compare them line by line.'] }),
  sceneTemplate({ id: 'A62.two-methods', conceptId: 'c3', difficulty: 'complex', scenes: METHODS, hints: ['Write the first year of each method side by side.'] }),
  sceneTemplate({ id: 'A62.grants-for-expenses', conceptId: 'c4', difficulty: 'medium', scenes: REVENUE, hints: ['Which cost does the grant meet, and when is that cost borne?'] }),
  factTemplate({ id: 'A62.true-capital-reserve', conceptId: 'c5', difficulty: 'medium', about: 'grants for land and promoters’ contribution under AS 12', facts: CAPITAL, hints: ['Is there any charge to profit with which the grant could be matched?'] }),
  matchTemplate({ id: 'A62.match-terms', conceptId: 'c5', difficulty: 'easy', intro: 'Match each term with its meaning in AS 12.', heads: ['Term', 'Meaning'], pairs: TERMS, hints: ['Start with the term you are surest of.'] }),
  statementsTemplate({ id: 'A62.statements-refund', conceptId: 'c6', difficulty: 'complex', about: 'a grant that has to be refunded, under AS 12', facts: REFUND, hints: ['How was the grant recorded when it came in? The refund undoes that.'] }),
  factTemplate({ id: 'A62.compared-with-ind-as', conceptId: 'c7', difficulty: 'complex', about: 'AS 12 and Ind AS 20', facts: COMPARE, hints: ['Think of capital reserve, free assets, refunds and cheap loans.'] }),
  tfTemplate({ id: 'A62.tf-ind-as', conceptId: 'c7', difficulty: 'easy', facts: COMPARE, hints: ['Which of the two sets does the statement speak of?'] }),
].map((t) => twoMarks(t as Template));
