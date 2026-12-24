/**
 * A51 Lease accounting under AS 19, compared with Ind AS 116: the topic pack. Two kinds of lease, minimum lease
 * payments and residual value, the first record of the lessee, the split of rents, the lessor's investment, operating
 * rents, sale and leaseback, and the single method of Ind AS 116 for a lessee.
 */
import { presentValue, saleAndLeaseback, schedule } from '@/engine/accounting/lease';
import { formatRupees as r } from '@/engine/math/money';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';

const T = 'A51';

const concepts: Concept[] = [
  { id: 'c1', title: 'Finance lease or operating lease', oneLiner: 'Who carries the risks and has the rewards of the asset? The substance decides, not the title.', links: ['c2', 'c6', 'c7'] },
  { id: 'c2', title: 'Minimum lease payments', oneLiner: 'Rents without services and contingent rent, with the residual value that is guaranteed.', links: ['c1', 'c3', 'c5'] },
  { id: 'c3', title: 'Implicit rate and first record', oneLiner: 'The lessee starts with the lower of fair value and present value.', links: ['c2', 'c4'] },
  { id: 'c4', title: 'Finance charge and depreciation', oneLiner: 'Each rent pays interest on the balance first. The rest repays the liability.', links: ['c3', 'c8'] },
  { id: 'c5', title: 'The lessor’s net investment', oneLiner: 'Gross investment less unearned income, which is earned at a constant rate.', links: ['c2', 'c3'] },
  { id: 'c6', title: 'Operating lease rents', oneLiner: 'Rent is spread evenly over the term, whatever the dates of payment.', links: ['c1', 'c8'] },
  { id: 'c7', title: 'Sale and leaseback', oneLiner: 'Finance leaseback: defer. Operating leaseback: compare price, fair value and carrying amount.', links: ['c1', 'c5'] },
  { id: 'c8', title: 'What Ind AS 116 changes', oneLiner: 'The lessee records a right-of-use asset and a liability for nearly every lease.', links: ['c4', 'c6'] },
];

/** The lease of the worked example. Checked by hand in the pack test. */
export const DEAL = { rent: 1_00_000, years: 3, rate: 10, own: 40_000, open: 20_000 } as const;
export const START = presentValue(DEAL.rent, DEAL.years, DEAL.own, DEAL.rate);
export const FAIR = presentValue(DEAL.rent, DEAL.years, DEAL.own + DEAL.open, DEAL.rate);
export const PLAN = schedule(START, [DEAL.rent, DEAL.rent, DEAL.rent + DEAL.own], DEAL.rate);
export const GROSS = DEAL.rent * DEAL.years + DEAL.own + DEAL.open;
/** A sale above fair value with an operating leaseback. */
export const SALE = { carrying: 6_00_000, fair: 7_10_000, price: 7_50_000 } as const;
const back = saleAndLeaseback(SALE.carrying, SALE.fair, SALE.price);

const n = (x: number) => r(x).replace('₹ ', '');
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'A machine with a useful life of ten years is leased for two years. Then it goes back to the lessor, who will let it to others. The rents pay for about a fifth of its price. What kind of lease is this?',
    hints: ['Who bears the loss if nobody wants the machine after two years?'],
    working: 'The term is short, the rents pay for a small part, and the lessor carries the risk of the other eight years.',
    explanation: 'An operating lease. The risks and rewards of ownership stay with the lessor.',
    choices: [
      ['A finance lease, since only the lessee uses it now', 'Looked at the use during two years only.', 'Every lessee uses the asset during the lease. The question is who carries the risks of its whole life.', 'key'],
      'An operating lease, since the risks stay with the lessor',
      ['A finance lease, since rents are paid for it', 'Took every rent for a sign of a finance lease.', 'Rent is paid in both kinds.'],
      ['Neither, since title does not pass to the lessee', 'Looked for a transfer of title.', 'Every lease is one of the two kinds, and title alone does not decide.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: `In the worked example the first rent is ${r(DEAL.rent)}. Why does the lease liability fall by only ${r(PLAN[0]?.principal ?? 0)}?`,
    hints: ['What did the lessee owe for the year that has passed?'],
    working: `Finance charge ${r(START)} × 10% = ${r(PLAN[0]?.finance ?? 0)}. The rest of the rent, ${r(PLAN[0]?.principal ?? 0)}, is a repayment.`,
    explanation: `The other ${r(PLAN[0]?.finance ?? 0)} is the finance charge of the year.`,
    choices: [
      ['Because the rent includes the depreciation of the machine', 'Mixed the asset with the liability.', 'Depreciation writes off the asset and has nothing to do with the rent.', 'key'],
      ['Because the lessor pays a part of the rent back', 'Invented a payment.', 'The whole rent goes to the lessor.'],
      'Because a part of the rent is interest on the liability',
      ['Because the liability is spread evenly over the years', 'Used equal repayments.', 'An even spread would be a third of the liability each year.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Two ways to look at the same rent**',
      'A lessor owns an asset. A lessee uses it and pays rent. Sometimes this is a simple hire. Sometimes it is really a purchase with borrowed money, though the word “rent” is used. AS 19 Leases looks at the substance.',
      '- A **finance lease** passes substantially all risks and rewards of ownership to the lessee.',
      '- An **operating lease** is every other lease.',
      '',
      '**Signs of a finance lease.** One can be enough:',
      '- Ownership passes to the lessee by the end.',
      '- The lessee may buy at such a low price that the purchase is reasonably certain.',
      '- The term covers the major part of the asset’s economic life.',
      '- The present value of the minimum lease payments is substantially all of the fair value.',
      '- Only this lessee can use the asset without major changes.',
      '',
      'Weaker signs point the same way: a lessee who cancels bears the loss of the lessor; gains and losses in the residual value fall to the lessee; or the lessee may go on for a second period at a rent far below the market.',
      '',
      'AS 19 gives no fixed percentage for “major part” or “substantially all”. The kind is decided at the start of the lease.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'What counts, and for whom',
      head: ['Amount', 'Lessee: minimum lease payments', 'Lessor: minimum lease payments', 'Lessor: gross investment'],
      rows: [
        ['Fixed rents', 'Yes', 'Yes', 'Yes'],
        ['Residual value guaranteed by the lessee, or by someone for the lessee', 'Yes', 'Yes', 'Yes'],
        ['Residual value guaranteed by an independent party', 'No', 'Yes', 'Yes'],
        ['Unguaranteed residual value', 'No', 'No', 'Yes'],
        ['Services, and taxes refunded to the lessor', 'No', 'No', 'No'],
        ['Contingent rent, for example on sales', 'No', 'No', 'No'],
      ],
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'example',
    title: 'Worked example: one finance lease in two sets of books',
    md: [
      `Asha Ltd takes a machine for ${DEAL.years} years at ${r(DEAL.rent)} a year, paid at the end of each year. Asha Ltd guarantees a residual value of ${r(DEAL.own)}. The lessor expects ${r(DEAL.open)} more. The fair value is ${r(FAIR)}. The implicit rate is ${DEAL.rate}%, with factors 0.909, 0.826 and 0.751, together 2.486.`,
      '',
      `**Lessee, first record:** ${n(DEAL.rent)} × 2.486 + ${n(DEAL.own)} × 0.751 = ${r(START)}. This is below the fair value, so the asset and the liability both start at **${r(START)}**.`,
      `**Lessee, each year:** the finance charge is ${DEAL.rate}% of the liability at the start of the year. The rest of the payment is principal. The payment of year 3 is the rent and the guaranteed ${r(DEAL.own)}. The last charge brings the liability to nil, and takes up small differences from rounding.`,
      '**When is the fair value the lower amount?** Only when the lessee has worked with its own borrowing rate. Asset and liability then start at the fair value. The charge needs a higher rate, the one that brings the liability to nil. A problem usually gives it.',
      '',
      `**Lessor, first record:** gross investment ${n(DEAL.rent * DEAL.years)} + ${n(DEAL.own)} + ${n(DEAL.open)} = ${r(GROSS)}. Its present value is the fair value of ${r(FAIR)}. The difference, **${r(GROSS - FAIR)}**, is unearned finance income. The receivable starts at the net investment of ${r(FAIR)}.`,
      `**Lessor, year 1:** income ${n(FAIR)} × ${DEAL.rate}% = ${r((FAIR * DEAL.rate) / 100)}. It is more than the charge of the lessee, because the lessor also has money tied up in the unguaranteed part.`,
    ].join('\n'),
    table: {
      caption: 'Lease liability of Asha Ltd, ₹',
      head: ['Year', 'At the start', 'Finance charge', 'Paid', 'Principal', 'At the end'],
      rows: PLAN.map((y) => [String(y.year), n(y.opening), n(y.finance), n(y.paid), n(y.principal), y.closing === 0 ? 'Nil' : n(y.closing)]),
    },
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'steps',
    title: 'The other rules of AS 19',
    steps: [
      { title: 'Depreciation of the lessee', md: 'The leased asset is written off like an owned one. If it is not reasonably certain that the lessee will become the owner, take the shorter of lease term and useful life. Costs directly caused by arranging a finance lease are added to the asset. If the machine goes back, exam answers usually write off the whole recorded amount over the lease term, and deduct nothing for a guaranteed residual value unless the problem says so.' },
      { title: 'Operating lease', md: 'The asset stays in the books of the lessor, who writes it off. Both parties normally spread the rent evenly over the term. Three rents of ₹ 40,000 after a free first year make ₹ 1,20,000 ÷ 4 = ₹ 30,000 a year.' },
      { title: 'Sale, then a finance leaseback', md: 'The difference between price and carrying amount is deferred. It is released over the lease term in proportion to depreciation. A loss is deferred in the same way, unless the asset is impaired.' },
      { title: 'Sale, then an operating leaseback', md: `First take any fall of the fair value below the carrying amount as a loss. Then look at the price. **Not above fair value:** the result is taken at once; but a loss that low future rents make good is deferred. **Above fair value:** the excess is deferred. Carrying amount ${r(SALE.carrying)}, fair value ${r(SALE.fair)}, price ${r(SALE.price)}: ${r(back.now)} is profit now, and ${r(back.deferred)} is deferred.` },
    ],
  },
  {
    type: 'table',
    table: {
      caption: 'The lessee under AS 19 and under Ind AS 116',
      head: ['Point', 'AS 19', 'Ind AS 116'],
      rows: [
        ['Kinds of lease', 'Finance or operating', 'One method for all'],
        ['Office taken on an operating lease', 'Rent only; nothing on the balance sheet but rent due or prepaid', 'Right-of-use asset and lease liability'],
        ['Cost of the year', 'Rent on the straight line', 'Depreciation and interest'],
        ['Left out by choice', 'No such choice', 'Short-term leases, and assets of low value'],
        ['Guaranteed residual value', 'The whole guarantee', 'What the lessee expects to pay'],
        ['First amount of the asset', 'Lower of fair value and present value, with direct costs', 'Liability + rents paid before or at the start − incentives + direct costs + cost of restoring'],
        ['The lessor', 'Finance or operating', 'Finance or operating, as before'],
      ],
    },
  },
  {
    type: 'text',
    md: [
      '**Four points to remember on Ind AS 116**',
      '- It applies only to companies that have to follow Ind AS, or have chosen to, for years beginning on or after 1 April 2019. All others stay with AS 19.',
      '- A short-term lease has a term of twelve months or less and no option to buy. For low value, the asset is judged as if it were new.',
      '- The liability is the present value of rents not yet paid, at the implicit rate. If that rate cannot be readily found, the lessee’s own incremental borrowing rate is used.',
      '- A sale and leaseback is treated as a sale only if the buyer really gets control. The seller then shows profit only on the rights that have passed to the buyer.',
    ].join('\n'),
  },
  {
    type: 'why',
    md: [
      '**Why was the lessee’s rule changed?**',
      'Under the older rule, two companies could use the same kind of shops for the same rents, one on a finance lease and one on an operating lease. The first showed a large debt. The second showed almost nothing, although it was bound to pay for years.',
      '',
      'A lease that cannot be cancelled gives a right and a duty. Ind AS 116 puts both on the balance sheet, so readers can compare companies that lease with companies that borrow and buy.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);

const cards = [
  card('c1', 'What makes a lease a finance lease?', 'It passes substantially all risks and rewards of ownership to the lessee.', 'Nine years of a machine that lasts ten: finance lease, though title stays.', 'Deciding by the legal title alone.'),
  card('c1', 'Name the five main signs of a finance lease.', 'Transfer of ownership; bargain purchase option; major part of the life; present value near the fair value; asset only this lessee can use.', 'One clear sign can be enough.', 'Asking for all five together.'),
  card('c1', 'When is a lease classified again?', 'When the parties change its terms, other than by renewing it. Not when an estimate changes.', 'The machine will last a year longer than thought: no new classification.', 'Sorting leases afresh at each year end.'),
  card('c2', 'Minimum lease payments of the lessee', 'Fixed rents, without services and contingent rent, plus residual value guaranteed by or for the lessee.', '3 × ₹ 1,00,000 + ₹ 40,000 = ₹ 3,40,000.', 'Adding the whole expected residual value.'),
  card('c2', 'What do the lessor’s minimum lease payments have in addition?', 'Residual value guaranteed by an independent third party.', 'An insurer guarantees ₹ 15,000: lessor yes, lessee no.', 'Adding the unguaranteed value here. It comes in with the gross investment.'),
  card('c2', 'Contingent rent', 'Rent that depends on something other than time, such as sales or hours of use. Taken to profit and loss when it arises.', '2% of the sales of the shop.', 'Estimating it into the minimum lease payments.'),
  card('c3', 'First record of a finance lease by the lessee', 'Asset and liability at the lower of fair value and present value of the minimum lease payments.', 'Present value ₹ 2,78,640, fair value ₹ 2,93,660: ₹ 2,78,640.', 'Taking the sum of all rents.'),
  card('c3', 'Interest rate implicit in the lease', 'The rate at which the minimum lease payments of the lessor and the unguaranteed residual value are worth the fair value today.', 'If the lessee cannot find it: its incremental borrowing rate.', 'Leaving out the unguaranteed residual value.'),
  card('c4', 'Finance charge of a year', 'Implicit rate × liability during the year. The rest of the rent is principal.', '₹ 2,78,640 × 10% = ₹ 27,864; principal ₹ 72,136.', 'Spreading the total charge evenly.'),
  card('c4', 'The first rent is paid on the day the lease starts. How much of it is interest?', 'Nothing. No time has passed, so all of it is principal.', 'Interest of year 1 runs on the liability after that rent.', 'Working the charge on the full liability.'),
  card('c4', 'Over how many years does the lessee write off the asset?', 'Useful life if ownership is reasonably certain to pass. If not, the shorter of lease term and useful life.', 'Term 4, life 6, goes back: 4 years.', 'Always using the useful life.'),
  card('c5', 'Gross and net investment', 'Gross: minimum lease payments of the lessor + unguaranteed residual value. Net: gross less unearned finance income.', '₹ 3,60,000 − ₹ 66,340 = ₹ 2,93,660.', 'Showing the receivable at the gross amount.'),
  card('c5', 'How is unearned finance income earned?', 'At a constant rate on the net investment that is outstanding.', 'Year 1: ₹ 2,93,660 × 10% = ₹ 29,366.', 'Taking an equal part each year.'),
  card('c6', 'Rent of an operating lease with a free first year', 'All rents ÷ all years of the lease, the free year included.', '3 × ₹ 40,000 ÷ 4 = ₹ 30,000 a year.', 'Charging nothing in the free year.'),
  card('c7', 'Profit on a sale with a finance leaseback', 'Deferred and released over the lease term in proportion to depreciation.', 'Profit ₹ 3,00,000, term 5 years: ₹ 60,000 a year.', 'Taking the profit at once because the price was fair.'),
  card('c7', 'Operating leaseback, price above fair value', 'Up to fair value: now. The excess: deferred over the expected use.', 'Carrying 6,00,000, fair 7,10,000, price 7,50,000: 1,10,000 now, 40,000 later.', 'Taking 1,50,000 now.'),
  card('c7', 'Operating leaseback, fair value below carrying amount', 'The fall is a loss at once.', 'Carrying 6,00,000, fair 5,40,000: loss of 60,000 now, whatever the price.', 'Setting an excess price off against the fall.'),
  card('c8', 'What does a lessee record under Ind AS 116?', 'A right-of-use asset and a lease liability for every lease, except short-term leases and low-value assets if it so chooses.', 'An office for five years is on the balance sheet.', 'Applying the change to lessors as well.'),
  card('c8', 'First amount of the right-of-use asset', 'Lease liability + rents paid at or before the start − incentives + direct costs + estimated cost of restoring.', '5,00,000 + 40,000 − 10,000 + 6,000 + 14,000 = ₹ 5,50,000.', 'Adding the cost of moving in.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'A company leases special moulds for four years of an expected life of nine. They fit only its own product. The rents, discounted, come to 70% of the fair value. How should the company look at this lease?',
    hints: ['Which of the signs is present?', 'Could the lessor let the moulds to someone else?'],
    working: 'Term and present value do not point to a finance lease. But nobody else can use the moulds, so the lessor could earn nothing more from them without major changes.',
    explanation: 'The special nature of the asset points to a finance lease. The signs need not all be present, but each is weighed against the substance.',
    choices: [
      ['As an operating lease, because the term is under half of the life', 'Used one sign as if it were the only one.', 'The signs are not a list in which all must be present.', 'key'],
      ['As an operating lease, because title stays with the lessor', 'Asked for a transfer of title.', 'Title is only one of the signs.'],
      'As a likely finance lease, because no one else can use the moulds',
      ['As neither kind, because the signs disagree', 'Left the question open.', 'Every lease is classified, on the substance of the agreement.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'For the same finance lease the lessor shows a receivable of ₹ 8,40,000 at the start, and the lessee a liability of ₹ 7,95,000. Both used the same implicit rate, and neither made a mistake. Which fact explains the difference?',
    hints: ['Which payments does the lessor expect that the lessee has not promised?'],
    working: 'The lessor includes unguaranteed residual value and guarantees by third parties. The present value of these is ₹ 45,000.',
    explanation: 'The lessor expects a residual value for which the lessee has not given a guarantee.',
    choices: [
      ['The lessor earns finance income, which raises the receivable', 'Included unearned income.', 'It is taken off to reach the net investment.', 'key'],
      ['The lessee has paid the first rent on the day of the start', 'Looked at a payment that would lower both.', 'The receivable of the lessor would fall by the same rent.'],
      ['The lessee has deducted the depreciation of the first year', 'Mixed the asset with the liability.', 'Depreciation never lowers the liability, and none has arisen at the start.'],
      'The lessor expects a residual value that the lessee did not guarantee',
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'A shop is leased for five years on an operating lease. The rent is ₹ 2,00,000 a year. The lessor also pays the lessee ₹ 50,000 at the start as a gift for signing. The lessee spreads all benefits evenly. What is the yearly cost of rent under AS 19?',
    hints: ['Is the payment a gift, or a part of the price?'],
    working: 'Rents ₹ 10,00,000 less incentive ₹ 50,000 = ₹ 9,50,000. Over five years: ₹ 1,90,000.',
    explanation: '₹ 1,90,000. The payment at the start is a part of the bargain and lowers the rent over the whole term.',
    choices: [
      ['₹ 2,00,000, with ₹ 50,000 as income of the first year', 'Treated the incentive as separate income.', 'It was given to get the lessee to agree to these rents.', 'key'],
      '₹ 1,90,000 in each of the five years',
      ['₹ 1,50,000 in the first year and ₹ 2,00,000 after it', 'Set the incentive off in the first year only.', 'It belongs to all five years.'],
      ['₹ 2,10,000 in each of the five years', 'Added the incentive.', 'The lessee has received it, not paid it.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'A company sells a building with a carrying amount of ₹ 40,00,000 for ₹ 55,00,000, its fair value. It plans to lease the building back for a few years at market rent. How will the profit of the year change if the lease is written so that it becomes a finance lease?',
    hints: ['What happens to a profit under each kind of leaseback?'],
    working: 'Operating leaseback at fair value: ₹ 15,00,000 now. Finance leaseback: ₹ 15,00,000 deferred and released over the lease term.',
    explanation: 'The profit of ₹ 15,00,000 is no longer shown at once. It is released over the lease term, in proportion to depreciation.',
    choices: [
      ['No change, since the sale was made at fair value', 'Used the rule for an operating leaseback.', 'With a finance leaseback, the seller keeps the risks and rewards.', 'key'],
      ['The profit is never shown, since nothing was sold', 'Went too far.', 'It is deferred, and lowers the cost of later years.'],
      'The profit is spread over the lease term and not shown at once',
      ['Only the part above fair value is deferred', 'Mixed the two rules.', 'The price equals the fair value here, and that split belongs to operating leasebacks.'],
    ],
  },
  {
    conceptId: 'c8',
    difficulty: 'complex',
    text: 'A retailer rents all its shops on operating leases. It moves from AS 19 to Ind AS 116. Rents and shops stay the same. What happens to its operating profit before depreciation and interest, and to its total liabilities?',
    hints: ['Where was the rent shown before?', 'What takes its place?'],
    working: 'Rent leaves the operating costs, and depreciation and interest take its place below this profit. Lease liabilities appear on the balance sheet.',
    explanation: 'Both rise. The rent has gone from the costs above this profit, and the lease liabilities are now shown. The cash paid is the same.',
    choices: [
      'The profit rises, and the liabilities rise',
      ['The profit falls, and the liabilities rise', 'Counted depreciation and interest above this profit.', 'This profit is measured before them.', 'key'],
      ['The profit rises, and the liabilities stay the same', 'Forgot the lease liability.', 'The duty to pay rent for years is now shown as a debt.'],
      ['Nothing changes, since the rents are the same', 'Looked at the cash only.', 'The cash is the same, but it is shown in another way.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: rent or purchase?'),
  cardsLevel(T, 2, 'Cards: words and rules'),
  questionLevel(T, 3, 'recognition', 'Know the rules', 10, 0.8, {
    templateIds: ['A51.true-two-kinds-of-lease', 'A51.true-minimum-lease-payments', 'A51.true-books-of-the-lessor', 'A51.tf-sale-and-leaseback'],
    handwrittenIds: hwIds(T, 1),
  }),
  questionLevel(T, 4, 'practice', 'First figures', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'] }),
  questionLevel(T, 5, 'guided', 'Signs and amounts, step by step', 8, 0.7, {
    templateIds: ['A51.sign-of-a-finance-lease', 'A51.match-words-of-a-finance-lease', 'A51.gross-investment-of-the-lessor'],
    handwrittenIds: hwIds(T, 2),
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'The lessee’s books', 10, 0.7, {
    templateIds: ['A51.recorded-by-the-lessee-at-the-start', 'A51.finance-charge-of-the-second-year', 'A51.depreciation-of-the-lessee', 'A51.rent-payable-in-the-balance-sheet'],
    handwrittenIds: hwIds(T, 3),
  }),
  questionLevel(T, 7, 'medium', 'Lessor, leaseback and Ind AS 116', 10, 0.7, {
    templateIds: ['A51.gross-investment-of-the-lessor', 'A51.profit-released-on-a-finance-leaseback', 'A51.right-of-use-asset-at-the-start', 'A51.match-words-of-a-finance-lease'],
  }),
  questionLevel(T, 8, 'complex', 'Rates, income and splits', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 4, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 210 }),
];

const glossary = [
  { term: 'Finance lease', definition: 'A lease that passes substantially all risks and rewards of ownership to the lessee.' },
  { term: 'Operating lease', definition: 'A lease that is not a finance lease.' },
  { term: 'Minimum lease payments', definition: 'The payments that the lessee can be required to make for the asset, with guaranteed residual value.' },
  { term: 'Contingent rent', definition: 'Rent that depends on something other than time, such as sales or use.' },
  { term: 'Residual value', definition: 'The fair value that the asset is expected to have at the end of the lease term.' },
  { term: 'Interest rate implicit in the lease', definition: 'The rate at which all that the lessor will receive is worth the fair value today.' },
  { term: 'Incremental borrowing rate', definition: 'The rate the lessee would pay to borrow the price of the asset for a similar time and with similar security.' },
  { term: 'Gross investment', definition: 'Minimum lease payments of the lessor and the unguaranteed residual value.' },
  { term: 'Unearned finance income', definition: 'Gross investment less its present value at the implicit rate.' },
  { term: 'Net investment', definition: 'Gross investment less unearned finance income: the receivable of the lessor.' },
  { term: 'Sale and leaseback', definition: 'Selling an asset and taking the same asset on lease from the buyer.' },
  { term: 'Right-of-use asset', definition: 'Under Ind AS 116, the right of the lessee to use an asset for the lease term.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P06',
    unitId: 'P06-M5',
    unitTitle: 'Lease accounting',
    title: 'Lease accounting under AS 19, compared with Ind AS 116',
    summary:
      'Finance and operating leases and their signs; minimum lease payments with guaranteed and unguaranteed residual value; the rate implicit in the lease; the first record of the lessee; finance charge, principal and depreciation; gross and net investment and unearned finance income of the lessor; operating rents spread evenly; sale and leaseback in every case; and the right-of-use asset and lease liability of Ind AS 116.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
