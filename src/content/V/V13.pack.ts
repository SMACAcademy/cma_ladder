/**
 * V13 Lease or buy: the topic pack. Who does what in a lease, finance and operating leases, what a lease gives and costs,
 * rents after tax, the loan table, the cost of owning, the net advantage of leasing, and the rate that fits the flows.
 */
import { annuityFactor, pvFactors } from '@/engine/finance/investment';
import { costOfOwning, each, loanByInstalment, outflowsOfBuying, worth } from '@/engine/investment/leasing';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { twoWays } from './V13.drawing';

const T = 'V13';
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const concepts: Concept[] = [
  { id: 'c1', title: 'Parties and kinds of lease', oneLiner: 'The lessor owns, the lessee uses. How much risk passes over decides the kind.', links: ['c2'] },
  { id: 'c2', title: 'What a lease gives and what it costs', oneLiner: 'No down payment and less risk, but no value at the end and no depreciation.', links: ['c1', 'c6'] },
  { id: 'c3', title: 'The rents after tax', oneLiner: 'Each rent saves tax. Look at the day of the rent and at the day of the saving.', links: ['c6', 'c7'] },
  { id: 'c4', title: 'The loan, year by year', oneLiner: 'Only the interest inside an instalment saves tax.', links: ['c5'] },
  { id: 'c5', title: 'The cost of owning', oneLiner: 'Price, less tax saved by depreciation, less what the asset brings at the end.', links: ['c4', 'c6'] },
  { id: 'c6', title: 'The net advantage of leasing', oneLiner: 'Cost of owning less cost of leasing, both after tax and in money of today.', links: ['c3', 'c5', 'c7'] },
  { id: 'c7', title: 'Which rate, and why it matters', oneLiner: 'Payments fixed by contract go with what a loan costs after tax.', links: ['c3', 'c6'] },
];

/** The lesson's boat: price, value at the end, depreciation, rent, loan rate, tax. */
export const BOAT = { price: 11_00_000, end: 1_00_000, dep: 2_00_000, rent: 3_00_000, loan: 15, tax: 40, k: 9, years: 5 };
export const F9 = pvFactors(BOAT.k, BOAT.years, 4);
export const A9 = annuityFactor(BOAT.k, BOAT.years, 4);
export const RENTS = Math.round(BOAT.rent * 0.6 * A9);
export const SHIELD = Math.round(BOAT.dep * 0.4 * A9);
export const SALE = Math.round(BOAT.end * (F9[4] as number));
export const OWNING = Math.round(costOfOwning({ price: BOAT.price, depreciation: each(BOAT.dep, 5), taxPct: BOAT.tax, factors: each(A9 / 5, 5) }) - SALE);
export const INSTALMENT = Math.round(BOAT.price / annuityFactor(BOAT.loan, BOAT.years, 4));
export const LOAN = loanByInstalment(BOAT.price, BOAT.loan, INSTALMENT, BOAT.years, Math.round);
export const OUT = outflowsOfBuying(LOAN, each(BOAT.dep, 5), BOAT.tax).map(Math.round);
export const LONG = Math.round(worth(OUT, F9) - SALE);
const num = (x: number) => x.toLocaleString('en-IN');
const r = (x: number) => `₹ ${num(x)}`;

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: `Kaveri Ferries finds a mistake: the boat will not fetch ${r(BOAT.end)} at the end but nothing. It is still written off by ${r(BOAT.dep)} a year, and the last ${r(BOAT.end)} becomes a loss that saves tax at the end of year 5. The tax rate is ${BOAT.tax}%. How does the cost of owning change? The factor of year 5 is ${String(F9[4])}.`,
    hints: ['What was the sale worth in money of today?', 'What does a loss of ₹ 1,00,000 save at a tax rate of 40%?'],
    working: 'Sale lost: 1,00,000 × 0.6499 = 64,990. Tax saved by the loss: 40,000 × 0.6499 = 25,996. Net: 38,994.',
    explanation: 'It rises by ₹ 38,994. The owner bears the risk of the value at the end, though the tax office bears a part of it. For a lessee nothing would change.',
    choices: [
      ['It rises by ₹ 64,990', 'Left out the tax saved by the loss.', 'The book value of ₹ 1,00,000 is a last deduction: it saves ₹ 40,000.', 'key'],
      ['It rises by ₹ 60,000', 'Did not discount.', 'The sale and the saving lie five years ahead.'],
      ['It falls by ₹ 25,996', 'Counted the saving only.', 'The sale of ₹ 1,00,000 is lost as well.'],
      'It rises by ₹ 38,994',
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'medium',
    text: 'A lease asks for ₹ 1,00,000 after tax at the end of each of three years. Buying on loan takes ₹ 70,000, ₹ 1,00,000 and ₹ 1,34,000. At 4% the lease is cheaper. What happens at 12%? The factors are 0.8929, 0.7972 and 0.7118.',
    hints: ['Buying less leasing: −30,000, nil and +34,000.'],
    working: 'At 12%: lease 1,00,000 × 2.4019 = 2,40,190; buying 62,503 + 79,720 + 95,381 = 2,37,604.',
    explanation: 'Buying is cheaper by ₹ 2,586. It pays later, and a higher rate makes late payments weigh less. So the choice depends on the rate, and the rate needs a reason.',
    choices: [
      'Buying becomes cheaper, by ₹ 2,586',
      ['The lease stays cheaper, by ₹ 4,000', 'Added up the payments without discounting.', 'The ₹ 34,000 more come in year 3, the ₹ 30,000 less already in year 1.', 'key'],
      ['The lease stays cheaper, by ₹ 2,586', 'Took the difference for the other side.', 'Buying costs ₹ 2,37,604, the lease ₹ 2,40,190.'],
      ['Buying becomes cheaper, by ₹ 26,787', 'Left out year 3 of buying less leasing.', 'Buying pays ₹ 34,000 more in that year.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**Whose is it, and who bears the risk?**',
      'In a lease the **lessor** owns a thing and lets the **lessee** use it for rent. If the lessee lets it on, there is a **sub-lessee** too.',
      '- **Finance lease:** it runs for most of the life of the thing and cannot be ended early. The rents pay back the price with interest. Repairs, idleness and ageing are the worry of the lessee.',
      '- **Operating lease:** it is short or can be ended. The lessor often sees to repairs, and has to let or sell the thing again.',
      '',
      '**For the lessee,** a lease finances the full price, spares other credit lines for a while and may leave the risk of ageing with the owner. **Against it** speak the lost value at the end, the lost depreciation, limits on changing the thing, and the price of leaving early. **The lessor** has good security, as it owns the thing, and can use the depreciation.',
      '',
      'How a lease appears in the books belongs to corporate financial reporting. The choice between leasing and buying looks only at cash.',
    ].join('\n'),
  },
  { type: 'diagram', svg: twoWays(), alt: 'Two ways to use a machine. Lease: the lessor pays the supplier, the lessee pays rents to the lessor, saves tax on the rents and gives the thing back. Purchase on loan: the user pays the supplier, owes instalments to the bank, saves tax on interest and depreciation, and may sell the thing at the end.' },
  {
    type: 'example',
    title: 'Worked example: a boat for five years',
    md: [
      `Kaveri Ferries needs a boat that costs ${r(BOAT.price)}. It can lease it for five years at ${r(BOAT.rent)} at the end of each year. Or it buys it on a loan at ${BOAT.loan}%, writes it off by ${r(BOAT.dep)} a year and sells it at the end for its book value of ${r(BOAT.end)}. The tax rate is ${BOAT.tax}%, and tax is saved on the last day of each year.`,
      '',
      `**Rate:** 15% × 0.60 = **9%**. The annuity factor for five years is ${String(A9)}, the factor of year 5 is ${String(F9[4])}.`,
      `**Leasing:** 3,00,000 × 0.60 × ${String(A9)} = **${r(RENTS)}**.`,
      `**Owning:** price 11,00,000, less tax saved by depreciation 80,000 × ${String(A9)} = ${num(SHIELD)}, less the sale 1,00,000 × ${String(F9[4])} = ${num(SALE)}. Left: **${r(OWNING)}**.`,
      `**Net advantage of leasing:** ${num(OWNING)} − ${num(RENTS)} = **${r(OWNING - RENTS)}**. The lease is cheaper.`,
      '',
      `**The same with the loan table.** The instalment is ${r(INSTALMENT)}. The outflows below, at 9% and less the sale, are worth ${r(LONG)}. The small gap to ${r(OWNING)} comes from rounded factors.`,
    ].join('\n'),
    table: {
      caption: 'Buying on loan, in rupees, before the sale',
      head: ['Year', 'Instalment', 'Interest', 'Depreciation', 'Tax saved', 'Net outflow'],
      rows: LOAN.map((y, i) => [String(i + 1), num(y.paid), num(y.interest), num(BOAT.dep), num(y.paid - (OUT[i] as number)), num(OUT[i] as number)]),
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'steps',
    title: 'Lease or buy, step by step',
    steps: [
      { title: 'Is the thing worth having?', md: 'This comes first, at the cost of capital that fits its risk. A cheap way to pay does not rescue a bad plan. A very good lease can rescue one that fails by little.' },
      { title: 'Rents after tax', md: 'Rent × (1 − tax rate). If the rent is paid at the start of the year and tax settled at its end, use a line for each.' },
      { title: 'Buying: loan, depreciation, sale', md: 'Instalment, less tax saved on interest and depreciation. In the last year the sale comes in, less tax on a gain over the written down value.' },
      { title: 'Costs that only one side bears', md: 'Repairs that the lessor pays, a management fee, a deposit. Whatever is the same under both ways drops out.' },
      { title: 'Discount and compare', md: 'Both ways at the same rate and for the same years. State the difference and name the cheaper way.' },
    ],
  },
  {
    type: 'why',
    md: [
      '**Why the cost of the loan after tax?**',
      'A rent is as fixed as an instalment, and a lease uses up borrowing power as a loan does. So the lease replaces a **loan**, not the mixture of loans and owners’ money that finances the whole firm.',
      '',
      'At this rate there is a short cut: instalments less tax saved on interest are worth just the sum borrowed. That is why the worked example could start from the price. **At any other rate the short cut fails**, and the loan table is needed.',
    ].join('\n'),
  },
  {
    type: 'text',
    md: [
      '**When a question wants other rates**',
      '- **One rate is given:** use it for both ways, and use the loan table.',
      '- **Rents at the loan’s rate before tax, tax savings at the cost of capital:** then the tax saved on interest is a line of its own. Net advantage = price − rents + tax saved on rents − tax saved on depreciation − tax saved on interest − value at the end.',
      '- **The value at the end** is less certain than the rents. It may get a higher rate.',
      '- **The firm pays no tax:** nothing is saved, and the loan costs its full rate.',
      '',
      '**Can the rate turn the answer?** Yes, if the two ways pay at different times. A higher rate favours the way whose payments come later. Rents at the start of the year or a loan with small first instalments make such a difference.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
];

const card = cardMaker(T);
const cards = [
  card('c1', 'Lessor and lessee', 'The lessor owns the thing and receives rents. The lessee uses it and pays.', 'A bank owns the dentist’s chair.', 'Calling the user the owner because its name is on the thing.'),
  card('c1', 'Finance lease', 'Hands nearly all risks and gains of ownership to the lessee, mostly for most of the life of the thing.', '14 of 15 years, no way out.', 'Thinking that ownership must pass.'),
  card('c1', 'Operating lease', 'The lessor keeps most risks and will let or sell the thing again.', 'A copier for two of its eight years.', 'Judging by the word in the heading of the contract.'),
  card('c1', 'Lease and hire purchase', 'In a hire purchase the user becomes the owner with the last instalment. In a plain lease the thing goes back.', 'A car after 36 instalments.', 'Letting a lessee write the thing off for tax.'),
  card('c2', 'What the lessee gains', 'Finance for the full price, less risk of ageing in short leases, sometimes repairs.', 'A scanner for three years.', 'Counting “no debt” as a gain: rents are a debt too.'),
  card('c2', 'What the lessee gives up', 'Depreciation for tax, the value at the end, freedom to change the thing or to stop early.', 'The boat is worth ₹ 1,00,000 at the end.', 'Leaving out the value at the end.'),
  card('c2', 'Why both sides can gain', 'The lessor uses depreciation that the lessee could not use, or buys and resells at better prices.', 'Lessee with past losses, lessor with profits.', 'Believing that one side’s gain is always the other’s loss.'),
  card('c3', 'Rent after tax', 'Rent × (1 − tax rate).', '3,00,000 × 0.60 = 1,80,000.', 'Adding depreciation to it.'),
  card('c3', 'Rent in advance', 'Rents fall today and at the ends of years 1 to n − 1. Tax saved falls at the ends of years 1 to n.', 'n = 3: rent factors 1 + two factors.', 'One factor for both.'),
  card('c3', 'Rent per thousand', 'Price ÷ 1,000 × quote. Multiply by 12 if it is per month.', '₹ 25 a month on 20 lakh: 6 lakh a year.', 'Reading it as a rate of interest.'),
  card('c4', 'Interest inside an instalment', 'What is still owed × rate. The rest of the instalment pays back the loan.', '11,00,000 × 15% = 1,65,000 in year 1.', 'Taking tax off the whole instalment.'),
  card('c4', 'Loan in equal parts', 'The same part each year, with interest on what is left. Payments fall.', '6 lakh, 10%, 3 years: 2.6, 2.4 and 2.2 lakh.', 'Interest on the full loan each year.'),
  card('c4', 'Net outflow of the buyer', 'Instalment − tax rate × (interest + depreciation).', '3,28,143 − 40% × 3,65,000 = 1,82,143.', 'Adding depreciation as a payment.'),
  card('c5', 'Cost of owning, short way', 'Price − tax saved by depreciation − value at the end, all in money of today.', '11,00,000 − 3,11,176 − 64,990 = 7,23,834.', 'Using it at a rate that is not the loan’s own rate after tax.'),
  card('c5', 'Sale at the end', 'Price less commission, less tax on the part above the written down value.', 'Net 5 lakh, value 4 lakh, tax 30%: 4.7 lakh.', 'Taxing the whole price.'),
  card('c6', 'Net advantage of leasing', 'Cost of owning − cost of leasing. Above nil: lease.', '7,23,834 − 7,00,146 = 23,688.', 'Turning the sign round.'),
  card('c6', 'Costs that drop out', 'Whatever is paid under both ways in the same way.', 'Wages of the operator.', 'Leaving out repairs that only an owner pays.'),
  card('c7', 'Rate for fixed payments', 'Loan rate × (1 − tax rate).', '15% × 0.60 = 9%.', 'Taking the average cost of capital.'),
  card('c7', 'Two rates in one sheet', 'Rents at the rate before tax: then the tax saved on interest is a line of its own.', 'Rents at 15%, tax savings at 12%.', 'Counting the tax on interest twice, or not at all.'),
  card('c7', 'When the rate turns the choice', 'If one way pays later than the other. A higher rate helps the later payer.', '100, 100, 100 against 70, 100, 134.', 'Assuming that the rate never matters.'),
];

const written: WrittenQuestion[] = [
  {
    conceptId: 'c5',
    difficulty: 'complex',
    text: 'A dredger costs ₹ 50,00,000. The bank lends only ₹ 40,00,000 of it, at 12%, and the owner pays the rest today. The tax rate is 25%, so the firm discounts at 9%. Nothing is left at the end. What is the cost of owning before the tax saved by depreciation?',
    hints: ['What are the instalments worth at the loan’s own rate after tax?'],
    working: 'Down payment 10,00,000 + loan after tax at 9%: 40,00,000 = 50,00,000.',
    explanation: 'Still ₹ 50,00,000. The down payment is money of today, and the loan costs what was borrowed. At its own rate after tax, a loan neither adds nor saves anything, whatever its size.',
    choices: [
      ['₹ 40,00,000, as only the loan has to be paid back', 'Left out the down payment.', 'The owner pays ₹ 10,00,000 today.', 'key'],
      ['More than ₹ 50,00,000, as interest comes on top', 'Counted interest and forgot the discounting.', 'Discounting at the rate of the loan takes the interest out again.'],
      '₹ 50,00,000, as at 9% the loan is worth what was borrowed',
      ['Less than ₹ 50,00,000, as interest saves tax', 'Counted this saving twice.', 'It is in the rate of 9% already.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'A mill has compared a lease and a purchase of a loom over six years. The lease is dearer by ₹ 52,000 in money of today. The sheet assumes that the loom can be sold for ₹ 3,00,000 at the end, its book value. The factor of year 6 is 0.60, and the tax rate is 30%. Down to which selling price does buying stay ahead?',
    hints: ['How much may the sale after tax fall, in money of year 6?', 'A sale below book value saves tax.'],
    working: '52,000 ÷ 0.60 = 86,667 after tax. ÷ 0.70 = 1,23,810 before tax. 3,00,000 − 1,23,810 = 1,76,190.',
    explanation: 'To about ₹ 1,76,190. Each rupee less on the sale costs the owner only 70 paise, as the loss saves tax. The mill should ask whether a used loom may fetch less than this.',
    choices: [
      ['₹ 2,48,000', 'Took ₹ 52,000 off the price at once.', 'It is money of today. In year 6 it is ₹ 86,667, and tax comes on top.', 'key'],
      ['₹ 2,13,333', 'Left out the tax saved by the loss.', 'The price may fall by ₹ 86,667 after tax, so by more before tax.'],
      '₹ 1,76,190',
      ['₹ 2,39,333', 'Took tax off the fall instead of adding it.', '₹ 86,667 is already after tax. Before tax it is ₹ 86,667 ÷ 0.70.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'A lessor offers two plans for the same three years: ₹ 2,00,000 at the end of each year, or ₹ 1,82,000 at the start of each year. The tax rate is 30%, and tax is settled at the end of each year. The lessee discounts at 7%. The factors are 0.9346, 0.8734 and 0.8163. Which plan costs less after tax?',
    hints: ['For the second plan, take the rents and the tax saved apart.'],
    working: 'End: 2,00,000 × 0.70 × 2.6243 = 3,67,402. Start: 1,82,000 × 2.8080 − 54,600 × 2.6243 = 5,11,056 − 1,43,287 = 3,67,769.',
    explanation: 'The rents at the end of the year are cheaper, by ₹ 367. Before tax, the earlier rents look better: 1,82,000 × 1.07 is only ₹ 1,94,740. But the tax saving on them does not come earlier, and it is smaller.',
    choices: [
      ['At the start, as 1,82,000 × 1.07 is below 2,00,000', 'Compared before tax.', 'The tax saved is 30% of a smaller sum, and it still comes at the end of the year.', 'key'],
      'At the end, by ₹ 367',
      ['At the start, by ₹ 9,663', 'Took the tax as saved at the start of the year.', 'Tax is settled at the end of each year: 54,600 × 2.6243.'],
      ['At the end, by ₹ 367 in each of the three years', 'Took a sum of today for a yearly one.', 'Both costs already hold all three years.'],
    ],
  },
  {
    conceptId: 'c1',
    difficulty: 'medium',
    text: 'A contract is headed “operating lease”. A cement firm takes a conveyor for 11 of its 12 years. It cannot end the contract, pays for repairs and insurance, and may keep the conveyor at the end for ₹ 1. What is it by its nature?',
    hints: ['Who bears the loss if the conveyor lies idle in year 6?'],
    working: 'Nearly the whole life, no way out, all upkeep, and a price of ₹ 1 at the end: risks and gains lie with the user.',
    explanation: 'A finance lease. What counts is who bears the risks and has the gains, not the heading. The option to buy for ₹ 1 also makes it all but certain that the firm will own the conveyor.',
    choices: [
      ['An operating lease, as the contract says so', 'Trusted the heading.', 'The terms decide. They hand nearly everything to the user.', 'key'],
      ['An operating lease, as the lessor is still the owner', 'Took ownership for the test.', 'The lessor is the owner in every lease.'],
      ['A purchase on loan, as the firm pays for repairs', 'Took one duty for ownership.', 'No loan was taken, and the conveyor belongs to the lessor until it is bought.'],
      'A finance lease, as risks and gains lie with the user',
    ],
  },
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'A courier firm pays 25% tax, a leasing company 40%. Both can borrow at the same rate, and both would write a van off in the same way. The courier says: “Whatever saves the lessor tax on the van, the lessor must pay again on my rents.” Why can the lease still help both?',
    hints: ['When does depreciation save tax, and when are the rents taxed?'],
    working: 'With a quick write-off, more tax is saved in the first years than is paid on the rents. The lessor has the use of the money until later.',
    explanation: 'The lessor saves 40% on depreciation, which is high in the first years, and pays 40% on rents that come evenly. The tax is put off, and time is worth money. The higher the tax rate, the greater the gain, and a part of it can go into a lower rent.',
    choices: [
      ['It cannot, as the lessor pays 40% on all rents', 'Looked at sums and not at dates.', 'The saving comes earlier than the tax on the rents. This has a value.', 'key'],
      ['Because the courier saves 40% on its rents', 'Gave the lessee the lessor’s tax rate.', 'The courier saves 25%, its own rate.'],
      'Because a quick write-off saves tax early and rents are taxed later',
      ['Because rents are not income of a leasing company', 'Made up a rule.', 'They are its main income.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

const ladder = [
  lessonLevel(T, 1, 'Lesson: a boat for five years'),
  cardsLevel(T, 2, 'Cards: parties, flows and rates'),
  questionLevel(T, 3, 'recognition', 'Who is who, and what belongs where', 10, 0.8, { templateIds: ['V13.who-is-who-in-a-lease', 'V13.match-lease-words', 'V13.which-flow-belongs-where', 'V13.true-of-what-a-lease-gives'] }),
  questionLevel(T, 4, 'practice', 'Rents, loans and the first rate', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'] }),
  questionLevel(T, 5, 'guided', 'The buyer’s side', 8, 0.7, { templateIds: ['V13.payment-on-a-loan-in-equal-parts', 'V13.tax-saved-on-interest-of-a-later-year', 'V13.net-cash-of-the-buyer-in-a-year', 'V13.cost-of-owning-without-the-loan-table'], handwrittenIds: hwIds(T, 5) }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Kinds of contract, rates and the sale', 10, 0.7, { templateIds: ['V13.what-kind-of-contract', 'V13.three-statements-on-the-rate', 'V13.what-the-sale-at-the-end-is-worth', 'V13.tf-cost-of-owning'], handwrittenIds: hwIds(T, 4) }),
  questionLevel(T, 7, 'medium', 'Lease or buy', 10, 0.7, { templateIds: ['V13.lease-or-buy-in-one-table', 'V13.net-cash-of-the-buyer-in-a-year', 'V13.cost-of-owning-without-the-loan-table', 'V13.what-the-sale-at-the-end-is-worth'], handwrittenIds: hwIds(T, 3) }),
  questionLevel(T, 8, 'complex', 'Hard cases', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 1, 2) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 210 }),
];

const glossary = [
  { term: 'Lease', definition: 'A contract by which an owner lets another use a thing for an agreed time against rent.' },
  { term: 'Lessor', definition: 'The owner who lets the thing and receives the rents.' },
  { term: 'Lessee', definition: 'The one who uses the thing and owes the rents.' },
  { term: 'Sub-lease', definition: 'A lease granted by somebody who has only hired the thing.' },
  { term: 'Finance lease', definition: 'A lease that hands over nearly all risks and gains of ownership to the lessee.' },
  { term: 'Operating lease', definition: 'A lease that leaves most risks and gains of ownership with the lessor.' },
  { term: 'Tax shield', definition: 'The tax that a deduction saves: the deduction times the tax rate.' },
  { term: 'Equated instalment', definition: 'A payment of the same size in each period that holds interest and a part of the loan.' },
  { term: 'Residual (salvage) value', definition: 'What a thing is worth at the end of the lease or of its use.' },
  { term: 'Written down value', definition: 'What is left of the cost after the depreciation of past years.' },
  { term: 'Net advantage of leasing (NAL)', definition: 'The cost of owning less the cost of leasing, in money of today and after tax.' },
  { term: 'After-tax cost of debt', definition: 'The loan rate times one less the tax rate.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P14',
    unitId: 'P14-M3',
    unitTitle: 'Leasing decisions',
    title: 'Lease or buy',
    summary: 'The parties to a lease, finance and operating leases, their gains and limits; rents after tax; loan instalments, interest, depreciation and sale for the buyer; the cost of owning and the net advantage of leasing; which discount rate fits which flow, and when the rate turns the answer.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
