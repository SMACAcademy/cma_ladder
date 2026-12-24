/**
 * A51 word templates: the two kinds of lease (c1), minimum lease payments (c2), the words of a finance lease (c3),
 * the books of the lessor (c5), sale and leaseback (c7) and Ind AS 116 (c8).
 */
import type { Template } from '../api';
import { classifyTemplate, fact, factTemplate, item, matchTemplate, statementsTemplate, tfTemplate, type Fact } from '../C/costing.shared';
import { twoMarks } from './A36.shared';

// ---------------------------------------------------------------- c1: the two kinds

const KIND_FACTS: Fact[] = [
  fact('A finance lease passes nearly all risks and rewards of ownership to the lessee.', 'A finance lease leaves nearly all risks and rewards of ownership with the lessor.', 'This is the test of AS 19. All the signs only help to apply it.'),
  fact('A lease can be a finance lease although ownership never passes.', 'A lease can be a finance lease only if ownership passes in the end.', 'What counts is the substance: who has the use, the risk and the reward.'),
  fact('A lease is classified on the day it is agreed.', 'A lease is classified again at the end of each year.', 'A new look is needed only when the parties change the terms.'),
  fact('A new estimate of the life of the asset does not change the kind of lease.', 'A new estimate of the life of the asset changes the kind of lease.', 'A changed estimate or a default is not a new agreement.'),
  fact('An operating lease is any lease that is not a finance lease.', 'An operating lease is any lease that runs for less than five years.', 'There is no fixed number of years. The risks and rewards decide.'),
  fact('Under a finance lease, the lessee writes off the asset.', 'Under a finance lease, the lessor writes off the asset.', 'In substance the lessee is the owner, so the asset stands in the lessee’s books.'),
  fact('AS 19 does not cover agreements to use land.', 'AS 19 covers agreements to use land like any other lease.', 'Land, rights to minerals and licences for films or patents are outside AS 19.'),
  fact('The risk of a machine becoming out of date is a risk of ownership.', 'The risk of a machine becoming out of date is a risk of the lender only.', 'Idle time and falling value are risks of ownership too.'),
];
const trueKinds = factTemplate({
  id: 'A51.true-two-kinds-of-lease', conceptId: 'c1', difficulty: 'easy', about: 'finance and operating leases under AS 19', facts: KIND_FACTS,
  hints: ['Ask who carries the risks and has the rewards of the asset.'],
});

const sign = classifyTemplate<'owner' | 'option' | 'life' | 'value' | 'special'>({
  id: 'A51.sign-of-a-finance-lease',
  conceptId: 'c1',
  difficulty: 'medium',
  cats: {
    owner: { label: 'Ownership passes to the lessee', means: 'This needs a term by which the lessee becomes the owner at the end.' },
    option: { label: 'A purchase option that is sure to be used', means: 'This needs a right to buy at a price well below the expected fair value.' },
    life: { label: 'The term covers most of the asset’s life', means: 'This compares the lease term with the years for which the asset can be used.' },
    value: { label: 'The rents pay for nearly the whole fair value', means: 'This compares the present value of the minimum lease payments with the fair value.' },
    special: { label: 'Only this lessee can use the asset', means: 'This needs an asset made for one user, which others could not use without major changes.' },
  },
  ask: 'Which sign of a finance lease does this case show?',
  hints: ['Look at what the case tells: a transfer, a price, years, a present value, or the asset itself.'],
  items: [
    item('After the last rent the machine belongs to the lessee without any further payment.', 'owner', 'option', 'The agreement itself makes the lessee the owner. No choice has to be made.'),
    item('The agreement says that title to the bus passes to the lessee when the four years are over.', 'owner', 'life', 'Title passes under the agreement.'),
    item('The lessor must hand over the ownership papers of the press with the receipt for the last rent.', 'owner', 'option', 'The lessee becomes the owner in every case.'),
    item('At the end the lessee may buy the machine for ₹ 10,000. It is expected to be worth ₹ 3,00,000 then.', 'option', 'owner', 'The price is so low that the lessee will surely use the right.'),
    item('The lessee may take over the crane after five years at one-tenth of its expected market price.', 'option', 'owner', 'It is a right and not a duty, but it is reasonably certain that it will be used.'),
    item('The lessee has the right to buy the boiler for a very small sum, though nothing forces the lessee to do so.', 'option', 'value', 'A bargain price makes the purchase reasonably certain.'),
    item('A machine that can be used for eight years is leased for seven and a half years and then goes back.', 'life', 'value', 'The lessee has the use for nearly the whole life, although title stays with the lessor.'),
    item('A generator is leased for nine years. It is expected to be scrapped after ten.', 'life', 'special', 'Only one year of use is left for others.'),
    item('Vans that last about six years are leased for five and a half years.', 'life', 'owner', 'The term is the major part of the economic life.'),
    item('Discounted to today, the rents that the lessee must pay come to 97% of the price of the machine.', 'value', 'life', 'The lessee pays for substantially the whole machine.'),
    item('The fair value is ₹ 20,00,000, and the minimum lease payments have a present value of ₹ 19,60,000.', 'value', 'option', 'The present value is 98% of the fair value.'),
    item('In present value, the lessor gets back almost all that the asset cost from this one lessee.', 'value', 'life', 'This is the test that compares present value and fair value.'),
    item('The moulds were made to the lessee’s own design and fit no other product.', 'special', 'life', 'No one else could use them without major changes.'),
    item('The plant was built into the lessee’s works to its measurements. It would have to be rebuilt for anyone else.', 'special', 'owner', 'The asset is of a special nature, so its risks lie with this lessee.'),
    item('The lessor could not let the equipment to others, because it works only with the lessee’s secret process.', 'special', 'value', 'Its use is tied to one lessee.'),
  ],
});

// ---------------------------------------------------------------- c2: minimum lease payments

const LEAST_FACTS: Fact[] = [
  fact('Rent that depends on sales is not a part of the minimum lease payments.', 'Rent that depends on sales is a part of the minimum lease payments.', 'It is contingent rent, and is taken to profit and loss when it arises.'),
  fact('A residual value guaranteed by the lessee counts for both parties.', 'A residual value guaranteed by the lessee counts for the lessor only.', 'The lessee may have to pay it, and the lessor is sure to get it.'),
  fact('A guarantee by an independent insurer counts for the lessor only.', 'A guarantee by an independent insurer counts for the lessee only.', 'The lessor will get the money, but not from the lessee.'),
  fact('Payments for services are taken out of the minimum lease payments.', 'Payments for services are left in the minimum lease payments.', 'They do not pay for the use of the asset. Taxes refunded to the lessor are taken out too.'),
  fact('Unguaranteed residual value is a part of the gross investment.', 'Unguaranteed residual value is a part of the minimum lease payments.', 'Nobody has promised it, but the lessor expects to have it.'),
  fact('The lease term includes a renewal that the lessee is reasonably certain to use.', 'The lease term leaves out every renewal, however certain it is.', 'The certainty is judged at the start of the lease.'),
  fact('A bargain purchase price is a part of the minimum lease payments.', 'A bargain purchase price is left out of the minimum lease payments.', 'If it is reasonably certain that the lessee will buy, the price will be paid.'),
  fact('Residual value is the fair value expected at the end of the lease term.', 'Residual value is the fair value expected at the end of the asset’s life.', 'The lessor gets the asset back when the lease ends, not when the asset is worn out.'),
];
const trueLeast = factTemplate({
  id: 'A51.true-minimum-lease-payments', conceptId: 'c2', difficulty: 'easy', about: 'lease payments and residual value under AS 19', facts: LEAST_FACTS,
  hints: ['Who has promised to pay, and for what?'],
});

// ---------------------------------------------------------------- c3 and c5: the words of a finance lease

const words = matchTemplate({
  id: 'A51.match-words-of-a-finance-lease',
  conceptId: 'c3',
  difficulty: 'medium',
  intro: 'Match each item of a finance lease under AS 19 with the way it is found.',
  heads: ['Item', 'How it is found'],
  pairs: [
    ['Gross investment', 'Minimum lease payments of the lessor + unguaranteed residual value'],
    ['Unearned finance income at the start', 'Gross investment − its present value'],
    ['Net investment', 'Gross investment − unearned finance income'],
    ['First record of the lessee', 'Fair value or present value of the lessee’s payments, the lower one'],
    ['Finance charge of a year, rent paid at its end', 'Liability at the start of the year × implicit rate'],
    ['Principal in a rent', 'Rent − finance charge'],
    ['Unguaranteed residual value', 'Expected residual value − the guaranteed part'],
    ['Rate implicit in the lease', 'Rate that makes the present value of the gross investment equal to the fair value'],
  ],
  hints: ['First ask whose books each item belongs to. The lessor also counts the residual value that nobody guarantees.'],
});

const LESSOR_FACTS: Fact[] = [
  fact('The lessor shows a finance lease as a receivable.', 'The lessor shows a finance lease as a fixed asset.', 'In substance the asset was sold and the price is paid over the years.'),
  fact('The lessor shows an asset given on an operating lease as a fixed asset.', 'The lessor shows an asset given on an operating lease as a receivable.', 'The lessor still carries the risks of the asset and writes it off.'),
  fact('The receivable of the lessor starts at the net investment.', 'The receivable of the lessor starts at the gross investment.', 'The unearned finance income is taken off first.'),
  fact('Finance income gives a constant rate of return on the net investment.', 'Finance income gives the same amount of income in each year.', 'The net investment falls, so the income falls with it.'),
  fact('A part of each finance lease rent reduces the receivable of the lessor.', 'No part of a finance lease rent reduces the receivable of the lessor.', 'The rent brings back the investment, together with income on it.'),
  fact('Rent from an operating lease is normally shown on the straight line.', 'Rent from an operating lease is normally shown as it is received.', 'Another basis is used only if it shows the pattern of the benefit better.'),
  fact('The lessor may expect more than the lessee pays, because of residual value.', 'The lessor always expects exactly what the lessee pays.', 'Unguaranteed value and guarantees by others are in the lessor’s figures only.'),
  fact('Depreciation on an asset under an operating lease is charged by the lessor.', 'Depreciation on an asset under an operating lease is charged by the lessee.', 'The asset is in the books of the lessor.'),
];
const trueLessor = factTemplate({
  id: 'A51.true-books-of-the-lessor', conceptId: 'c5', difficulty: 'easy', about: 'the books of the lessor under AS 19', facts: LESSOR_FACTS,
  hints: ['Has the lessor in substance sold the asset or only lent it?'],
});

// ---------------------------------------------------------------- c7: sale and leaseback

const BACK_FACTS: Fact[] = [
  fact('A profit on a sale with a finance leaseback is deferred over the lease term.', 'A profit on a sale with a finance leaseback is taken at once.', 'The seller has kept the risks and rewards, so nothing has really been sold.'),
  fact('With an operating leaseback at fair value, the profit is taken at once.', 'With an operating leaseback at fair value, the profit is deferred.', 'The sale is a normal one, and the rents are normal rents.'),
  fact('With an operating leaseback, a price above fair value makes the excess deferred.', 'With an operating leaseback, a price above fair value makes the excess a profit at once.', 'The buyer gets the excess back through high rents.'),
  fact('With an operating leaseback, a loss made good by low rents is deferred.', 'With an operating leaseback, a loss made good by low rents is taken at once.', 'The seller gets the loss back through the rents of later years.'),
  fact('With an operating leaseback, a fair value below the carrying amount is a loss at once.', 'With an operating leaseback, a fair value below the carrying amount is a loss to be deferred.', 'The asset had lost this value before it was sold.'),
  fact('With an operating leaseback, a loss not made good by low rents is taken at once.', 'With an operating leaseback, a loss not made good by low rents is deferred.', 'Nothing in the later years will bring it back.'),
  fact('Under AS 19 a loss on a sale with a finance leaseback is normally deferred.', 'Under AS 19 a loss on a sale with a finance leaseback is always taken at once.', 'It is treated like a profit. Only a real fall in the value of the asset is a loss at once.'),
  fact('The deferred profit of a finance leaseback is released in step with depreciation.', 'The deferred profit of a finance leaseback is released in the last year.', 'It lowers the cost of using the asset in each year.'),
];
const tfBack = tfTemplate({ id: 'A51.tf-sale-and-leaseback', conceptId: 'c7', difficulty: 'easy', facts: BACK_FACTS, hints: ['Which kind of lease follows the sale, and how does the price compare with the fair value?'] });

// ---------------------------------------------------------------- c8: Ind AS 116

const NEW_FACTS: Fact[] = [
  fact('Under Ind AS 116 a lessee no longer sorts leases into finance and operating.', 'Under Ind AS 116 a lessee still sorts leases into finance and operating.', 'One method applies to all leases of the lessee, apart from the two exemptions.'),
  fact('Under Ind AS 116 a lessor still sorts leases into finance and operating.', 'Under Ind AS 116 a lessor no longer sorts leases into finance and operating.', 'The great change was made for the lessee only.'),
  fact('Under Ind AS 116 a lessee may expense the rents of a lease of low-value assets.', 'Under Ind AS 116 a lessee must record an asset even for a lease of low-value assets.', 'It is one of two exemptions. The value of the asset when new counts.'),
  fact('Under Ind AS 116 a lease of up to twelve months may be kept off the balance sheet.', 'Under Ind AS 116 a lease of up to three years may be kept off the balance sheet.', 'A short-term lease has a term of twelve months or less and no option to buy.'),
  fact('Under Ind AS 116 the cost of a lease with equal rents is highest in the first year.', 'Under Ind AS 116 the cost of a lease with equal rents is the same in every year.', 'Interest falls with the liability, while the depreciation stays equal.'),
  fact('Under Ind AS 116 rents tied to sales are left out of the lease liability.', 'Under Ind AS 116 rents tied to sales are estimated in the lease liability.', 'They become an expense when they arise. Rents tied to an index are different and are included.'),
  fact('Under Ind AS 116 a guaranteed residual value counts as far as payment is expected.', 'Under Ind AS 116 a guaranteed residual value always counts in full.', 'AS 19 includes the whole guarantee. Ind AS 116 includes what the lessee expects to pay.'),
  fact('Under Ind AS 116 the lessee replaces rent by depreciation and interest.', 'Under Ind AS 116 the lessee replaces rent by depreciation alone.', 'The right of use is written off, and the liability carries interest.'),
  fact('Over the whole lease, both standards charge the same total for an office lease.', 'Over the whole lease, Ind AS 116 charges a higher total for an office lease.', 'Only the timing differs. All that is charged in the end is what is paid.'),
];
const threeNew = statementsTemplate({
  id: 'A51.three-statements-ind-as-116', conceptId: 'c8', difficulty: 'complex', about: 'leases under Ind AS 116', facts: NEW_FACTS,
  hints: ['Is the statement about the lessee or the lessor?', 'What does the lessee record, and what may be left out?'],
});

export const wordTemplates: Template[] = [trueKinds, trueLeast, trueLessor, tfBack, sign, words, threeNew].map((t) => twoMarks(t as Template));
