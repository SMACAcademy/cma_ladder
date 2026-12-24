/** A33 word templates: how a charge is found, start and stop of depreciation, disposal entries, estimates, funds, revaluation and intangibles. */
import type { Template } from '../api';
import { classifyTemplate, fact, factTemplate, item, matchTemplate, statementsTemplate, tfTemplate, type Fact } from '../C/costing.shared';
import { twoMarks } from './A29.shared';

// ---------------------------------------------------------------- c1

const how = classifyTemplate({
  id: 'A33.how-the-charge-is-found',
  conceptId: 'c1',
  difficulty: 'easy',
  ask: 'Which method is used?',
  hints: ['Does the charge stay equal, fall by a rate, fall in equal steps, or follow the output?'],
  cats: {
    slm: { label: 'Straight-line method', means: 'This gives an equal charge for each full year.' },
    wdv: { label: 'Written down value method', means: 'This takes a fixed rate of the book value at the start of each year.' },
    syd: { label: 'Sum of the years’ digits', means: 'This gives fractions such as 4/10, 3/10, 2/10 and 1/10 of the depreciable amount.' },
    use: { label: 'Units of production method', means: 'This gives a charge for each unit made, so it follows the output.' },
  },
  items: [
    item('An asset of ₹ 1,00,000 without residual value is charged with ₹ 40,000, ₹ 30,000, ₹ 20,000 and ₹ 10,000 in four years.', 'syd', 'wdv', 'The charge falls by the same ₹ 10,000 each year, in the parts 4, 3, 2 and 1.'),
    item('An asset of ₹ 1,00,000 is charged with ₹ 20,000, ₹ 16,000 and ₹ 12,800 in its first three years.', 'wdv', 'syd', 'Each charge is 20% of what is left, so each is 80% of the one before.'),
    item('An asset of ₹ 1,00,000 is charged with ₹ 18,000 in each of its first three years, whatever it produces.', 'slm', 'use', 'The amount is equal each year.'),
    item('A mould is charged with ₹ 2 for each toy pressed, so a year without output carries no charge.', 'use', 'slm', 'The charge depends on the number of toys.'),
    item('A van is charged with ₹ 60,000 in the first year and ₹ 45,000 in the second: 25% of the book value each time.', 'wdv', 'slm', 'The rate stays the same while the book value falls.'),
    item('A printing machine is charged with 5/15, 4/15 and 3/15 of its depreciable amount in the first three years.', 'syd', 'use', 'The parts are the years of life left, over the sum 15 for five years.'),
    item('Furniture is charged with one tenth of its cost less residual value every year for ten years.', 'slm', 'wdv', 'One tenth of a fixed amount is the same every year.'),
    item('A die is expected to stamp 5,00,000 parts. It stamps 40,000 parts this year, and 8% of the depreciable amount is charged.', 'use', 'syd', 'The share charged is the share of the expected output made this year.'),
    item('Under this method the book value never reaches exactly nil, however long the asset is used.', 'wdv', 'syd', 'A percentage of what is left always leaves something behind.'),
    item('The charge of a machine doubles in a year in which it makes twice as many units.', 'use', 'wdv', 'The charge moves with the output and not with time.'),
    item('The right to use a trade mark for five years brings equal benefits each year, and is written off in five equal parts.', 'slm', 'syd', 'Equal benefits are matched with equal charges.'),
    item('A machine with a life of 3 years and a depreciable amount of ₹ 60,000 is charged with ₹ 30,000, ₹ 20,000 and ₹ 10,000.', 'syd', 'wdv', 'The parts are 3/6, 2/6 and 1/6.'),
  ],
});

// ---------------------------------------------------------------- c2

const TIME: Fact[] = [
  fact('Under AS 10, depreciation begins when the asset is available for use.', 'Under AS 10, depreciation begins when the first product made with the asset is sold.', 'The asset must be in the place and condition needed for its use. Sales can come later.'),
  fact('Under AS 10, a machine on the straight-line method is depreciated while it stands idle for a month.', 'Under AS 10, a machine on the straight-line method is not depreciated while it stands idle for a month.', 'Time and new technology use up the machine as well. Only a usage method can give a nil charge.'),
  fact('Under AS 10, the engine of an aircraft can be depreciated apart from its body.', 'Under AS 10, an aircraft is depreciated as one item over one life.', 'Each part with a significant cost in relation to the whole is depreciated separately.'),
  fact('A building is depreciated even if its market price has gone up.', 'A building is not depreciated in a year in which its market price goes up.', 'Depreciation spreads the cost over the years of use. The market price does not measure the use.'),
  fact('Under AS 10, land and the building on it are treated as two assets.', 'Under AS 10, land and the building on it are treated as one asset.', 'Land normally has an unlimited life, while the building has a limited one.'),
  fact('Good repair does not remove the need to depreciate a machine.', 'A machine in good repair needs no depreciation.', 'Repairs keep the machine working for its expected life, but that life still ends.'),
  fact('A machine sold during the year is depreciated up to the day of the sale if the policy counts months in use.', 'A machine sold during the year is not depreciated in that year if the policy counts months in use.', 'The machine served the business until it was sold.'),
  fact('Under AS 10, no more depreciation is charged once the residual value is not below the carrying amount.', 'Under AS 10, depreciation is charged until the carrying amount is nil, whatever the residual value is.', 'There is nothing left to write off while the asset can bring in at least its carrying amount.'),
];

const time = tfTemplate({ id: 'A33.tf-when-depreciation-runs', conceptId: 'c2', difficulty: 'easy', facts: TIME, hints: ['Depreciation spreads the cost of an asset over its use. It does not follow market prices.'] });

// ---------------------------------------------------------------- c3

const DISPOSAL: Fact[] = [
  fact('A sale above book value but below cost gives a profit on disposal.', 'A sale above book value but below cost gives a loss on disposal.', 'The comparison is with the book value, since a part of the cost was charged earlier.'),
  fact('The provision for depreciation on a machine sold is credited to Machinery Disposal.', 'The provision for depreciation on a machine sold is credited to the buyer.', 'The disposal account compares cost with the depreciation charged and the price received.'),
  fact('If a provision account is kept, a machine sold leaves the Machinery Account at cost.', 'If a provision account is kept, a machine sold leaves the Machinery Account at book value.', 'The Machinery Account holds the cost, and the depreciation stands in the other account.'),
  fact('An insurance claim admitted for a machine that was lost is credited to Machinery Disposal.', 'An insurance claim admitted for a machine that was lost is credited to Sales.', 'It takes the place of a sale price. Sales is for goods dealt in.'),
  fact('Under AS 10, a gain on the sale of a machine is not shown as revenue from operations.', 'Under AS 10, a gain on the sale of a machine is shown as revenue from operations.', 'Revenue comes from the ordinary sale of goods and services.'),
  fact('A debit balance in Machinery Disposal, after all entries, is a loss.', 'A debit balance in Machinery Disposal, after all entries, is a profit.', 'The cost was more than the depreciation and the money received together.'),
  fact('A dealer’s fair allowance for an old machine counts as its sale price.', 'A dealer’s fair allowance for an old machine is added to the price of the new one.', 'The old machine pays for a part of the new one, whose full price is its cost.'),
  fact('The cost of taking down an old machine before its sale lowers the profit on disposal.', 'The cost of taking down an old machine before its sale is added to the new machine.', 'It is a cost of parting with the old machine.'),
];

const disposal = factTemplate({ id: 'A33.true-disposal', conceptId: 'c3', difficulty: 'easy', about: 'the disposal of machinery', facts: DISPOSAL, hints: ['Think of the Machinery Disposal Account and what stands on each side.'] });

const entries = matchTemplate({
  id: 'A33.match-disposal-entries',
  conceptId: 'c3',
  difficulty: 'medium',
  intro: 'A firm keeps machinery at cost, with a Provision for Depreciation Account. Match each event with its entry.',
  heads: ['Event', 'Entry'],
  hints: ['Everything about the machine that leaves passes through Machinery Disposal.'],
  pairs: [
    ['Cost of the machine sold is taken out', 'Machinery Disposal Dr. To Machinery'],
    ['Depreciation charged so far on it is moved', 'Provision for Depreciation Dr. To Machinery Disposal'],
    ['Price of the machine is received by cheque', 'Bank Dr. To Machinery Disposal'],
    ['Loss on the sale is closed', 'Profit and Loss Dr. To Machinery Disposal'],
    ['Profit on the sale is closed', 'Machinery Disposal Dr. To Profit and Loss'],
    ['Charge of the year is recorded', 'Depreciation Dr. To Provision for Depreciation'],
    ['Charge of the year is closed', 'Profit and Loss Dr. To Depreciation'],
    ['Insurance claim on a burnt machine is admitted', 'Insurance Company Dr. To Machinery Disposal'],
    ['Old machine is taken by the supplier of a new one', 'Machinery Dr. To Machinery Disposal'],
    ['Cost of taking down the old machine is paid', 'Machinery Disposal Dr. To Bank'],
  ],
});

// ---------------------------------------------------------------- c4

const CHANGES: Fact[] = [
  fact('Under AS 10, a new depreciation method is a change of an accounting estimate.', 'Under AS 10, a new depreciation method is a change of an accounting policy.', 'The method is an estimate of how the benefits of the asset are used up.'),
  fact('Under AS 10, a new method is applied to the present carrying amount from now on.', 'Under AS 10, a new method is applied again from the date of purchase.', 'A change of estimate affects this year and later years only.'),
  fact('Under AS 10, the method is reviewed at least at each financial year end.', 'Under AS 10, the method is fixed for the whole life of an asset.', 'If the pattern of use has changed much, the method has to follow it.'),
  fact('Under AS 10, the useful life is reviewed at least at each financial year end.', 'Under AS 10, the useful life is reviewed only when the asset is sold.', 'Wear, repairs and new technology can change what was expected.'),
  fact('A longer life for an old machine lowers its charge from the year of the review.', 'A longer life for an old machine is recorded by reducing the depreciation of past years.', 'The present carrying amount is spread over more years. The past charges stand.'),
  fact('Ind AS 16 treats a new depreciation method as a change of estimate, like AS 10.', 'Ind AS 16 treats a new depreciation method as a change of policy, unlike AS 10.', 'Both look forward only, and refer to the standard on estimates (Ind AS 8 or AS 5).'),
  fact('A method may be changed under AS 10 if the expected pattern of use has changed significantly.', 'A method may be changed under AS 10 if the profit of the year would look better.', 'The method has to show how the asset is used up, and not the profit wanted.'),
  fact('AS 5 asks for the effect of a material change of estimate to be disclosed.', 'AS 5 asks for a material change of estimate to be shown as an extraordinary item.', 'The nature and the amount of such a change are of use to readers. The change itself is an ordinary event.'),
];

const changes = factTemplate({ id: 'A33.true-changes', conceptId: 'c4', difficulty: 'medium', about: 'changes in depreciation in the accounts of a company', facts: CHANGES, hints: ['Is depreciation a rule chosen once, or an estimate of use?'] });

// ---------------------------------------------------------------- c5

const funds = classifyTemplate({
  id: 'A33.which-fund-or-method',
  conceptId: 'c5',
  difficulty: 'easy',
  ask: 'Which method is this?',
  hints: ['Look for investments, for a policy, for interest on the asset itself, or for a valuation.'],
  cats: {
    sinking: { label: 'Sinking fund method', means: 'This one invests the yearly charge outside the business, in securities.' },
    annuity: { label: 'Annuity method', means: 'This one debits the asset with interest on the money locked up in it.' },
    policy: { label: 'Insurance policy method', means: 'This one pays a yearly premium for a fixed sum on a fixed date.' },
    value: { label: 'Revaluation method', means: 'This one compares the values at the start and at the end of the year.' },
  },
  items: [
    item('An equal amount is charged each year and used to buy securities, which are sold when the machine has to be replaced.', 'sinking', 'policy', 'The charge builds a fund that is represented by investments.'),
    item('Interest received on government securities is invested again, together with the yearly charge.', 'sinking', 'annuity', 'The interest comes from outside investments of the fund.'),
    item('The asset is debited with interest on its opening book value, and an equal depreciation is credited to it each year.', 'annuity', 'sinking', 'Interest is treated as a cost of the money spent on the asset. Nothing is invested outside.'),
    item('A long lease is written off so that both its cost and the interest lost on that cost are covered.', 'annuity', 'policy', 'The interest is added to the lease itself.'),
    item('A premium is paid at the start of each year, and a fixed sum is received when the machine must be replaced.', 'policy', 'sinking', 'An insurer promises the sum, so its amount does not depend on market prices.'),
    item('The charge of the year is the opening value of the tools plus purchases, less the value at the year end.', 'value', 'annuity', 'The loss is found by valuing what is left.'),
    item('A dairy finds the yearly charge for its milk crates by counting and valuing them on 31 March.', 'value', 'sinking', 'Small items without separate records are valued each year.'),
    item('The money for a new machine is certain in amount and date, but the cost of cover makes the return smaller.', 'policy', 'annuity', 'The insurer carries the risk and is paid for it in the premium.'),
    item('Each year the net burden on profit rises, as the interest credited on the falling book value becomes smaller.', 'annuity', 'sinking', 'Depreciation is equal, while the interest credited to profit falls.'),
    item('A fall in the market price of the securities may leave too little money for the new machine.', 'sinking', 'policy', 'The fund carries the risk of its own investments.'),
    item('Livestock on a farm is valued by an expert at the start and at the end of the year.', 'value', 'annuity', 'No fixed rate would fit animals that are born, grow and die.'),
  ],
});

// ---------------------------------------------------------------- c6

const PPE: Fact[] = [
  fact('Under AS 10, a revaluation covers the whole class to which the asset belongs.', 'Under AS 10, a company may choose single assets of a class for revaluation.', 'Otherwise a company could pick only the assets whose prices have risen.'),
  fact('Under AS 10, a first increase from revaluation is credited to a revaluation surplus.', 'Under AS 10, a first increase from revaluation is credited to profit for the year.', 'The asset has not been sold, so the increase is no profit of the year. An increase that reverses an earlier charge is treated differently.'),
  fact('Under AS 10, a first fall from revaluation is charged to profit for the year.', 'Under AS 10, a first fall from revaluation is taken to the general reserve.', 'There is no surplus on that asset which could absorb it.'),
  fact('Under AS 10, a rise that reverses a fall charged to profit earlier is credited to profit.', 'Under AS 10, a rise that reverses a fall charged to profit earlier is credited to the surplus in full.', 'Income is recorded up to the amount that was charged before.'),
  fact('Under AS 10, a revaluation surplus may be moved to revenue reserves when the asset is sold.', 'Under AS 10, a revaluation surplus is moved to profit for the year when the asset is sold.', 'The transfer goes from one reserve to another, without passing through profit.'),
  fact('Under AS 10, a machine taken in exchange is recorded at fair value if the exchange has commercial substance.', 'Under AS 10, a machine taken in exchange is recorded at the original cost of the old machine.', 'Fair value has to be measured reliably. If it cannot be, the carrying amount of the asset given up is used.'),
  fact('Under AS 10, depreciation after a revaluation is based on the revalued amount.', 'Under AS 10, depreciation after a revaluation is still based on the first cost.', 'The new carrying amount is what is used up in the years that remain.'),
  fact('Under AS 10, compensation for a lost machine enters profit when it becomes receivable.', 'Under AS 10, compensation for a lost machine is deducted from the cost of its replacement.', 'The loss, the claim and the new machine are three separate events.'),
];

const ppe = statementsTemplate({ id: 'A33.statements-revaluation', conceptId: 'c6', difficulty: 'complex', about: 'property, plant and equipment of a company that follows AS 10', facts: PPE, hints: ['Has the asset been sold? If not, can a rise in its value be a profit?'] });

// ---------------------------------------------------------------- c7

const INTANGIBLE: Fact[] = [
  fact('AS 26 presumes that the life of an intangible asset is not longer than ten years, unless there is clear evidence.', 'AS 26 forbids a life of more than ten years for an intangible asset, even with clear evidence.', 'The presumption can be set aside, for example for a right fixed by contract for a longer time.'),
  fact('Under AS 26, goodwill built up inside the business is not an asset in the books.', 'Under AS 26, goodwill built up inside the business is written off over ten years.', 'Its cost cannot be measured reliably, and it is not a resource under the control of the enterprise that can be identified.'),
  fact('Under AS 26, spending on research is an expense when it is incurred.', 'Under AS 26, spending on research is an asset until the product is sold.', 'At that stage it cannot be shown that an asset exists which will bring benefits.'),
  fact('Under AS 26, amortisation begins when the asset is available for use.', 'Under AS 26, amortisation begins when the asset first earns a profit.', 'The rule is the same as for a machine.'),
  fact('Under AS 26, an intangible asset is carried at cost less amortisation and impairment.', 'Under AS 26, an intangible asset is revalued to its market price at each year end.', 'AS 26 has no revaluation model. Ind AS 38 allows one if there is an active market.'),
  fact('Ind AS 38 has intangible assets with an indefinite life, which are not amortised.', 'Ind AS 38 asks for every intangible asset to be amortised within ten years.', 'They are tested for impairment each year. AS 26 has no such class.'),
  fact('Under AS 26, the residual value of an intangible asset is normally taken as nil.', 'Under AS 26, the residual value of an intangible asset is normally one tenth of its cost.', 'Exceptions are a buyer who is bound to buy it at the end of its life, or an active market.'),
  fact('Under AS 26, development costs charged to profit earlier are not added to the asset later.', 'Under AS 26, development costs charged to profit earlier are added to the asset once it succeeds.', 'What was recorded as an expense stays an expense.'),
  fact('Under AS 26, the amortisation period is reviewed at least at each financial year end.', 'Under AS 26, the amortisation period is never changed after the first year.', 'A new expectation is a change of estimate, and it works forward.'),
];

const intangibles = factTemplate({ id: 'A33.true-intangible-assets', conceptId: 'c7', difficulty: 'medium', about: 'intangible assets in the accounts of a company', facts: INTANGIBLE, hints: ['AS 26 is careful: no asset without a cost that can be measured, and no long life without evidence.'] });

export const wordTemplates: Template[] = [how, time, disposal, entries, changes, funds, ppe, intangibles].map((t) => twoMarks(t as Template));
