/** V14 word templates: rent plans, terms, the room between two rents, the implicit rate, and leveraged leases. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, twoMarks, type Category, type Fact, type Item, type Scene } from './V14.shared';

type P = 'level' | 'up' | 'down' | 'balloon' | 'late' | 'advance';
const PLANS: Record<P, Category> = {
  level: { label: 'Level plan, paid at the end of each period', means: 'In this plan, all rents are equal, and each falls at the end of its period.', chosen: 'Took it for a plan of equal rents.' },
  up: { label: 'Stepped-up plan', means: 'In a stepped-up plan, the rents rise in steps over the years.', chosen: 'Took it for a plan of rising rents.' },
  down: { label: 'Stepped-down plan', means: 'In a stepped-down plan, the rents fall in steps over the years.', chosen: 'Took it for a plan of falling rents.' },
  balloon: { label: 'Ballooned plan', means: 'In a ballooned plan, small rents are followed by one very large payment at the end.', chosen: 'Took it for a plan with one large payment at the end.' },
  late: { label: 'Deferred plan', means: 'In a deferred plan, no rent is paid for a first time, and equal higher rents follow.', chosen: 'Took it for a plan with a time free of rent.' },
  advance: { label: 'Plan paid at the start of each period', means: 'In this plan, rents are paid in advance: each at the start of its period.', chosen: 'Took it for a plan paid at the start of each period.' },
};
const CASES: Item<P>[] = [
  item('A cinema leases a projector. Rents at the end of years 1 to 5: ₹ 4 lakh, 4 lakh, 4 lakh, 4 lakh, 4 lakh.', 'level', 'advance', 'All five are equal, and they fall at the end of the year.'),
  item('A new hotel pays ₹ 3 lakh, 3.6 lakh, 4.3 lakh and 5.2 lakh for its kitchen, as it expects more guests each year.', 'up', 'balloon', 'The rents rise year by year, with no single jump at the end.'),
  item('A games hall pays ₹ 9 lakh, 7 lakh, 5 lakh and 3 lakh, since new machines draw the most guests.', 'down', 'level', 'The rents follow the takings, which fall as the machines grow old.'),
  item('A film maker pays ₹ 50,000 a month for a camera crane, and ₹ 30 lakh when the film is sold.', 'balloon', 'up', 'Nearly the whole price waits for one last payment.'),
  item('A fruit farm leases a cold store. It pays nothing for two years, until the trees bear, and then ₹ 11 lakh a year.', 'late', 'balloon', 'There is a time without rent, and then all rents are equal.'),
  item('A clinic pays the rent of each quarter on its first day, always the same sum.', 'advance', 'level', 'The day of payment is the mark here: the first day of the quarter.'),
  item('A toll company pays 2 crore in each of the first five years, 3 crore in each of the next five and 4 crore in the last five.', 'up', 'late', 'The rents rise from block to block, as traffic grows.'),
  item('A printer pays a rent of ₹ 80,000 each month for five years, on the last day of the month.', 'level', 'advance', 'Equal rents at the end of each period.'),
  item('A ropeway pays ₹ 6 lakh a year for four years and ₹ 40 lakh in year 5.', 'balloon', 'up', 'One payment is many times the others.'),
  item('A school bus firm pays ₹ 12 lakh in year 1 and a tenth less in each later year.', 'down', 'level', 'Each rent is lower than the one before.'),
  item('A software house moves in today and pays one year of rent for its servers today. The next rents are due on the same day of each later year.', 'advance', 'late', 'The first rent falls due on the first day.'),
  item('A sugar mill leases a boiler in April. The first rent is due after 18 months, when the first season is sold. From then on, all rents are equal.', 'late', 'advance', 'The first 18 months are free of rent.'),
];

const TERMS: [string, string][] = [
  ['Lessee’s break-even rent', 'Rent at which leasing costs the same as owning'],
  ['Lessor’s break-even rent', 'Rent that gives the owner just the return it wants'],
  ['Implicit rate', 'Rate at which rents and value at the end are worth the price'],
  ['Ballooned rent', 'Small rents with one large payment at the end'],
  ['Deferred rent', 'No rent at first, and higher rents later'],
  ['Stepped rent', 'Rents that rise or fall by an agreed measure'],
  ['Equity participant', 'Lessor who pays a part of the price with its own money'],
  ['Loan participant', 'Lender who pays the larger part and is served first'],
  ['Room to bargain', 'Rents that lie between the needs of both sides'],
  ['Escrow account', 'Account of a neutral third party that takes in the rents and passes them on'],
];

const ROOM: Fact[] = [
  fact('A lease can help both sides only if the lessee’s highest rent is not below the lessor’s lowest rent.', 'A lease can help both sides only if the lessee’s highest rent is below the lessor’s lowest rent.', 'The rent agreed on must be high enough for one and low enough for the other.'),
  fact('A discount that only the lessor gets on the price widens the room to bargain.', 'A discount that only the lessor gets on the price narrows the room to bargain.', 'The lessor’s lowest rent falls, and the lessee’s highest rent stays.'),
  fact('If both sides pay the same price and the same tax, borrow at the same rate, pay the same for upkeep and expect the same value at the end, there is no room to gain.', 'If both sides pay the same price and the same tax, borrow at the same rate, pay the same for upkeep and expect the same value at the end, the room to gain is largest.', 'What one side wins, the other then loses. Gains come from differences.'),
  fact('If the lessee’s own loans become dearer, it can pay a higher rent than before.', 'If the lessee’s own loans become dearer, it can only pay a lower rent than before.', 'Owning gets dearer in comparison, so the lease may cost more too.'),
  fact('A lessor who expects a higher value at the end can ask for a lower rent.', 'A lessor who expects a higher value at the end has to ask for a higher rent.', 'More of the price comes back through the sale.'),
  fact('At the lessee’s break-even rent, the net advantage of leasing is nil.', 'At the lessee’s break-even rent, the net advantage of leasing is at its highest.', 'Leasing and owning cost the same there.'),
  fact('At the lessor’s break-even rent, the lessor still earns the return it asks for.', 'At the lessor’s break-even rent, the lessor earns nothing at all.', 'The wanted return is in the discount rate. Only a gain on top of it is missing.'),
  fact('Each side works out its limit with its own tax rate and its own cost of money.', 'Both sides work out their limits with the tax rate of the lessor.', 'The same rent has another value for each of them.'),
  fact('If both sides pay the same tax and discount at the same rate, a higher rent leaves their common gain as it is.', 'If both sides pay the same tax and discount at the same rate, a higher rent raises their common gain.', 'It only moves money from the lessee to the lessor.'),
  fact('A lessee who pays no tax can pay as rent the full sum that a lease is worth to it each year.', 'A lessee who pays no tax can pay more rent than a taxed one, since rents save it tax.', 'Without tax there is no step from after tax to before tax.'),
];

const SCENES: Scene[] = [
  {
    stem: 'Lessee and lessor pay tax at 25%, borrow at 11% and expect the same value of the crane at the end. Yet they agree on a rent that helps both. What can explain this?',
    correct: 'The lessor buys the crane at a lower price than the lessee could',
    wrong: [
      err('The lessor writes the crane off, and the lessee may not', 'Counted a mere shift as a gain.', 'With the same tax rate, the lessor gains what the lessee gives up.', true),
      err('The rents save tax for the lessee and cost none for the lessor', 'Left out the lessor’s tax.', 'Rents are income of the lessor and taxed at the same 25%.'),
      err('The rents are paid later than the instalments of a loan', 'Took a later day for a gain.', 'At the same rate, the lessor loses by waiting what the lessee wins.'),
    ],
    why: 'A common gain needs a difference: in price, tax, cost of money, upkeep, or the use of the thing after the lease.',
  },
  {
    stem: 'A lessee’s highest rent is ₹ 8.2 lakh a year, the lessor’s lowest ₹ 8.6 lakh. The lessor is sure that the machine will fetch far more at the end than the lessee believes. What may bring them together?',
    correct: 'The lessor counts on this value and lowers the rent',
    wrong: [
      err('The lessee counts on this value and raises its limit', 'Turned the effect round.', 'A higher value at the end makes owning more attractive, so the lessee’s limit would fall.', true),
      err('They meet in the middle, at ₹ 8.4 lakh a year', 'Split a gap in which both lose.', 'At ₹ 8.4 lakh the lessee pays too much and the lessor gets too little.'),
      err('They agree on ₹ 8.6 lakh and pay it at the start of the year', 'Made it worse for the lessee.', 'An earlier rent of the same size costs the lessee still more.'),
    ],
    why: 'The side that values the asset at the end most highly should own it. This is why a lessor with a good market for used machines can offer low rents.',
  },
  {
    stem: 'A lessor pays 40% tax, the lessee none. The law allows a quick write-off of the asset. The lessor’s lowest rent is ₹ 5.1 lakh, the lessee’s highest ₹ 5.6 lakh. The law now slows the write-off down. What happens?',
    correct: 'The lessor’s limit rises, and the room becomes smaller',
    wrong: [
      err('The lessee’s limit falls, and the room becomes smaller', 'Moved the wrong limit.', 'The lessee pays no tax, so depreciation never mattered to it.', true),
      err('Both limits rise by the same sum, and the room stays', 'Moved both limits.', 'Only the lessor uses the write-off.'),
      err('The lessor’s limit falls, and the room becomes larger', 'Turned the effect round.', 'Later tax savings are worth less, so the rents have to bring more.'),
    ],
    why: 'The tax saving comes later and is worth less today. The lessor has to make up for this with the rent.',
  },
  {
    stem: 'A dairy asks for a plan without rent in the first year. The lessor agrees and raises the later rents so that it still earns 14%. The dairy’s own loans cost 11%. Tax is left out. What does the plan do for the dairy?',
    correct: 'It helps its cash now, but this respite costs 14% a year',
    wrong: [
      err('It gives the dairy one year of use for nothing', 'Took a delay for a gift.', 'The later rents hold the interest of the first year.', true),
      err('It costs the dairy nothing, as the lessor earns the same', 'Looked at the lessor only.', 'For the dairy, money costs 11%. It pays 14% on a larger sum for longer.'),
      err('It makes the lease cheaper, as later payments weigh less', 'Forgot that the later rents are higher.', 'At 11%, rents that grow by 14% a year become dearer by the delay.'),
    ],
    why: 'All plans of this lessor have the same value at 14%. At the dairy’s 11%, the plans that pay later are worth more, so they cost more.',
  },
  {
    stem: 'The highest rent of a lessee is worked out as ₹ 9.0 lakh, paid at the end of each year. The lessor insists on rents at the start of each year. The lessee discounts at 9% after tax, and its tax is settled at the end of the year. What happens to its limit?',
    correct: 'It falls, and by more than the 9% of one year',
    wrong: [
      err('It falls by just the 9% of one year, to ₹ 8.26 lakh', 'Moved the tax saving as well.', 'The rent comes a year earlier, but the tax saving does not. So the loss is greater.', true),
      err('It stays, as the number and the size of the rents are the same', 'Left out the day of payment.', 'Money paid earlier costs more.'),
      err('It rises, as the lessee is rid of its duty sooner', 'Turned the effect round.', 'Paying earlier is a burden, not a relief.'),
    ],
    why: 'Only the rents move. The tax saved on them stays at the ends of the years, so it makes up for less.',
  },
  {
    stem: 'A lessor quotes “8% a year” for five years. It takes the price, adds 8% of it for each year and divides by five. The lessee has a bank offer at 12%. What should it find out first?',
    correct: 'The implicit rate of the rents, which lies well above 8%',
    wrong: [
      err('Nothing, as 8% is lower than the 12% of the bank', 'Compared a flat rate with a true one.', 'The 8% is taken on the full price all the time, though the debt falls with each rent.', true),
      err('The sum of all rents, which must not exceed the price', 'Asked for finance without interest.', 'No lessor lets for less than its price and interest.'),
      err('The depreciation of the lessor, which should be 8% as well', 'Mixed up two things.', 'Depreciation does not tell what the finance costs.'),
    ],
    why: 'Five rents of 28% of the price have an annuity factor of 3.571. This belongs to a rate of about 12.4%.',
  },
  {
    stem: 'For a lease with a high tax advantage, lessor and lessee find a room between ₹ 6.0 lakh and ₹ 7.0 lakh. Five other lessors make offers for the same machine. Where will the rent end up?',
    correct: 'Near ₹ 6.0 lakh, as the lessors compete',
    wrong: [
      err('At ₹ 6.5 lakh, as both share the gain equally', 'Took a custom for a law.', 'Nothing forces an equal share. It depends on who has other choices.', true),
      err('Near ₹ 7.0 lakh, as the lessee gains from leasing anyway', 'Gave the gain to the side with rivals.', 'A lessor who asks for so much loses the deal to another.'),
      err('Below ₹ 6.0 lakh, as each lessor wants the deal', 'Went below the floor.', 'There a lessor would earn less than it can elsewhere.'),
    ],
    why: 'The room says where the rent can lie. Competition decides where in the room.',
  },
  {
    stem: 'A lessor’s limit is ₹ 4.0 lakh a year without upkeep. The lessee asks the lessor to take over upkeep, which costs the lessor ₹ 30,000 and would cost the lessee ₹ 50,000 a year. Both pay tax at 30%. How do the limits move?',
    correct: 'The lessor’s by ₹ 30,000 and the lessee’s by ₹ 50,000',
    wrong: [
      err('The lessor’s by ₹ 21,000 and the lessee’s by ₹ 35,000', 'Took the costs after tax.', 'The rent is a sum before tax too, so the full costs have to be added.', true),
      err('Both limits by ₹ 40,000, the middle of the two costs', 'Used one cost for both sides.', 'Each side counts what it pays or saves itself.'),
      err('Only the lessor’s, by ₹ 30,000 a year', 'Left out the saving of the lessee.', 'The lessee no longer pays ₹ 50,000 and can give more rent.'),
    ],
    why: 'The room grows by ₹ 20,000. The task goes to the side that does it at less cost.',
  },
  {
    stem: 'After signing, a lessee learns that the lessor’s lowest rent was far below the rent agreed on. The rent is still below the lessee’s own limit. Was the lease a mistake?',
    correct: 'No, it beats owning, though the lessee could have asked for more',
    wrong: [
      err('Yes, as the lessor earns more than its wanted return', 'Judged by the gain of the other side.', 'For the lessee it counts whether leasing is cheaper than owning.', true),
      err('Yes, as the rent should always equal the lessor’s lowest rent', 'Took the floor for the fair price.', 'Any rent within the room helps both.'),
      err('No, as the lessor will have to pay the difference back', 'Made up a duty.', 'The contract stands as it was agreed.'),
    ],
    why: 'The lessee gained, but it left a part of the common gain to the other side. Knowing both limits helps in the next talks.',
  },
  {
    stem: 'Two lessees want the same machine. Usha Mills borrows at 9%, Kiran Tiles at 15%. Neither pays tax, and the machine is worth nothing at the end. Who can pay the higher rent, and why?',
    correct: 'Kiran Tiles, as owning on its dear loans costs it more a year',
    wrong: [
      err('Usha Mills, as its cheap loans leave it more money for rents', 'Took cheap loans for a reason to lease.', 'Usha Mills can own at low cost. So it will not pay a high rent.', true),
      err('Both the same, as the machine and its price are the same', 'Left out the cost of money.', 'The rent takes the place of an instalment, which differs between them.'),
      err('Usha Mills, as a lower rate makes the rents weigh less', 'Turned the effect round.', 'At a lower rate, later rents weigh more.'),
    ],
    why: 'The limit is the price divided by the annuity factor at the firm’s own rate. At 15% the factor is smaller, so the limit is higher.',
  },
  {
    stem: 'A lessor wants 12% a year after tax. By mistake, its clerk finds the rent with 12% before tax, for a lessor who pays 30% tax. The asset is written off evenly to nil. What follows?',
    correct: 'The rent is too low, and the lessor earns less than 12% after tax',
    wrong: [
      err('The rent is too high, and the lessor may lose the deal', 'Turned the error round.', 'Tax takes a part of the return, so the rent has to bring more.', true),
      err('The rent is right, as depreciation cancels the tax on the rents', 'Took a part for the whole.', 'Depreciation frees only the price. The return itself is taxed.'),
      err('The rent is right, as lessors do not pay tax on rents', 'Made up a rule.', 'Rents are income.'),
    ],
    why: 'Of 12% before tax, roughly 8.4% are left at a tax rate of 30%.',
  },
  {
    stem: 'A town leases street lamps. Its highest rent was found with a life of eight years. The lessor offers six years, after which the town would have to find new lamps. What has to be done before the two rents are compared?',
    correct: 'Add to the lease what light costs the town in years 7 and 8',
    wrong: [
      err('Nothing, as both are rents for one year', 'Compared unlike lives.', 'Owning gives light for eight years, the lease for six.', true),
      err('Divide the rent of the lease by six and multiply by eight', 'Changed the figure without a reason.', 'A yearly rent is not a sum for all years.'),
      err('Discount the lease at a rate that is a third higher', 'Tried to cure a gap in time by a rate.', 'The missing years need their own costs.'),
    ],
    why: 'The highest rent holds only for a lease that serves the same need for the same time.',
  },
];

const RATE: Fact[] = [
  fact('At the implicit rate, rents and value at the end are together worth the price.', 'At the implicit rate, the rents alone are worth the price, whatever the value at the end.', 'The lessor receives both, so both belong to its return.'),
  fact('With the same level rents, a value at the end raises the implicit rate.', 'With the same level rents, a value at the end lowers the implicit rate.', 'The lessor gets more for the same price.'),
  fact('If the same rents are paid at the start of each year instead of the end, the implicit rate rises.', 'If the same rents are paid at the start of each year instead of the end, the implicit rate falls.', 'The lessor has its money back sooner.'),
  fact('With level rents and nothing left at the end, price divided by rent is the annuity factor.', 'With level rents and nothing left at the end, rent divided by price is the implicit rate.', 'A rent holds interest and a part of the price. The factor has to be looked up in a table.'),
  fact('A flat rate on the full price lies below the implicit rate of the same rents.', 'A flat rate on the full price lies above the implicit rate of the same rents.', 'The debt falls with each rent, but the flat rate is taken on the full price each year.'),
  fact('Before tax, an implicit rate below the bank’s rate speaks for the lease, if the firm keeps the asset at the end in either case.', 'Before tax, an implicit rate above the bank’s rate speaks for the lease, if the firm keeps the asset at the end in either case.', 'It is the price of the finance, and a lower price is better for the user.'),
  fact('Two plans with the same implicit rate can have very different sums of rents.', 'Two plans with the same implicit rate have the same sum of rents.', 'A plan that pays later has to pay more rupees.'),
  fact('To estimate the rate between two columns of a table, one takes a share of the step between the factors.', 'To estimate the rate between two columns of a table, one takes the average of all rates in the table.', 'A factor near the left column belongs to a rate near the left one.'),
  fact('For a lessee, the implicit rate is a cost. For the lessor it is a return.', 'For lessee and lessor alike, a higher implicit rate is better.', 'The same rents leave one side and reach the other.'),
];

const LEVER: Fact[] = [
  fact('In a leveraged lease, the lender is paid out of the rents before the lessor.', 'In a leveraged lease, the lessor is paid out of the rents before the lender.', 'The lender has the first claim on the rents and on the asset.'),
  fact('In a plain leveraged lease, the lender cannot turn to the lessor’s other property if the lessee fails.', 'In a plain leveraged lease, the lender can turn to all other property of the lessor if the lessee fails.', 'Its claims are limited to the rents and the asset. So it looks closely at the lessee.'),
  fact('In a leveraged lease, the lessor writes off the whole price for tax, although it pays only a part itself.', 'In a leveraged lease, the lessor may write off only the part that it pays itself.', 'It owns the whole asset. The loan is its debt.'),
  fact('If the lease as a whole earns more than the loan costs, borrowing raises the return on the lessor’s own money.', 'If the lease as a whole earns more than the loan costs, borrowing lowers the return on the lessor’s own money.', 'The surplus on the lender’s part goes to the lessor.'),
  fact('If the lease as a whole earns less than the loan costs, borrowing lowers the return on the lessor’s own money.', 'If the lease as a whole earns less than the loan costs, borrowing raises the return on the lessor’s own money.', 'The lender must be paid in full, and the gap comes out of the lessor’s share.'),
  fact('Leveraged leases suit costly assets, such as aircraft and power plants.', 'Leveraged leases suit cheap assets that are let by the day.', 'Several parties and contracts are only worth their cost if the sum is large.'),
  fact('A trustee or an escrow account can make sure that the rents reach the lender first.', 'A trustee in a leveraged lease lends the largest part of the price.', 'It holds and passes on what others have paid.'),
  fact('With a larger loan at a low rate, the rent of a leveraged lease can be lower for the same return on own money.', 'With a larger loan at a low rate, the rent of a leveraged lease must be higher for the same return on own money.', 'Cheap money takes the place of dear money.'),
];

const words: Template[] = [
  classifyTemplate({ id: 'V14.which-rent-plan', conceptId: 'c5', difficulty: 'easy', cats: PLANS, items: CASES, ask: 'Which plan is this?', hints: ['Look at the size of the rents and at the day of the first one.'] }) as Template,
  matchTemplate({ id: 'V14.match-rent-words', conceptId: 'c7', difficulty: 'easy', intro: 'Match each term with its meaning.', heads: ['Term', 'Meaning'], pairs: TERMS, hints: ['Start with the one you are sure of.'] }) as Template,
  factTemplate({ id: 'V14.true-of-the-room-to-bargain', conceptId: 'c3', difficulty: 'easy', about: 'the limits of lessee and lessor', facts: ROOM, hints: ['The lessee has a ceiling, the lessor a floor.'] }) as Template,
  statementsTemplate({ id: 'V14.three-statements-on-the-implicit-rate', conceptId: 'c4', difficulty: 'medium', about: 'the implicit rate of a lease', facts: RATE, hints: ['It is the rate at which the lessor gets just its price back.'] }) as Template,
  sceneTemplate({ id: 'V14.what-moves-the-limits', conceptId: 'c3', difficulty: 'complex', scenes: SCENES, hints: ['Ask for each side: does owning or letting become dearer?'] }) as Template,
  tfTemplate({ id: 'V14.tf-leveraged-lease', conceptId: 'c7', difficulty: 'medium', facts: LEVER, hints: ['Who is paid first, and who owns the asset?'] }) as Template,
];
export const wordTemplates: Template[] = words.map(twoMarks);
