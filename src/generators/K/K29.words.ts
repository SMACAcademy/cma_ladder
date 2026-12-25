/** K29 word templates: who can control a variance (c1), what an hour or a kilogram really costs (c3 to c5), revision and responsibility. */
import type { Template } from '../api';
import { classifyTemplate, fact, factTemplate, item, matchTemplate, statementsTemplate, tfTemplate, type Fact } from '../C/costing.shared';
import { twoMarks } from './K27.shared';

type Who = 'buyer' | 'works' | 'board' | 'nobody';
const whoControls = classifyTemplate<Who>({
  id: 'K29.who-can-control-it',
  conceptId: 'c1',
  difficulty: 'easy',
  cats: {
    buyer: { label: 'The buyer', means: 'The buyer decides on suppliers, order sizes and the time of buying.' },
    works: { label: 'The works manager', means: 'The works manager decides how material, people and machines are used.' },
    board: { label: 'The board or head office', means: 'The board decides on capacity, leases and general pay.' },
    nobody: { label: 'Nobody in the firm', means: 'This is for a law, a tax or a world price that hits every firm alike.' },
  },
  ask: 'Who could have controlled the cause?',
  hints: ['Who took the decision that led to it?'],
  items: [
    item('Small orders were placed each week, and the rebate for large orders was lost.', 'buyer', 'works', 'The size of an order is a decision of buying.'),
    item('A supplier known for late delivery was chosen again, and an express service had to be paid.', 'buyer', 'nobody', 'Another supplier could have been chosen.'),
    item('A cheap grade of thread was ordered that breaks often.', 'buyer', 'works', 'The grade was chosen when the order was placed.'),
    item('Machines ran at the wrong speed for two days, and many pieces were spoiled.', 'works', 'board', 'The setting of the machines is a matter of the works.'),
    item('Three trained workers were put on sweeping, while beginners ran the lathes.', 'works', 'board', 'The works decide who does which work.'),
    item('The daily cleaning was left out to save time, and the line stopped twice.', 'works', 'nobody', 'Cleaning is part of the routine of the works.'),
    item('Rent went up, as a second hall was taken on lease for ten years.', 'board', 'works', 'A lease of ten years is signed at the top.'),
    item('Fixed overheads per unit are high, because a plant twice as large as needed was built.', 'board', 'works', 'The size of the plant was a decision on investment.'),
    item('All staff got a higher rate, after head office had signed a new house agreement.', 'board', 'nobody', 'It is an agreement of this firm, and its top signed it.'),
    item('The duty on imported resin was raised by law from one day to the next.', 'nobody', 'buyer', 'Every firm has to pay it.'),
    item('The world price of tin doubled after a mine abroad was flooded.', 'nobody', 'buyer', 'No buyer anywhere could get the old price.'),
    item('The state put up the price of power for all factories.', 'nobody', 'works', 'The tariff is set by the state. Only the amount used is a matter of the works.'),
  ],
});

type Cost = 'lost' | 'price' | 'over' | 'none';
const whatItCosts = classifyTemplate<Cost>({
  id: 'K29.what-does-it-really-cost',
  conceptId: 'c5',
  difficulty: 'medium',
  cats: {
    lost: { label: 'Its standard price and the contribution lost with it', means: 'This is for material or hours that limit the sales of the firm.' },
    price: { label: 'Its standard price only', means: 'This is for material that can be bought at any time, or hours that are paid only when used.' },
    over: { label: 'The full pay for overtime', means: 'This is for hours that are made up outside the usual time, with no sale lost.' },
    none: { label: 'Nothing extra', means: 'This is for hours or material that were paid for anyway and have no other use.' },
  },
  ask: 'What does each hour or kilogram that was used too much cost the firm?',
  hints: ['Is there more of it to be had?', 'Would it have been paid for in any case?'],
  items: [
    item('Only 5,000 kg of a rare resin can be had each month, and the goods are sold out.', 'lost', 'price', 'Each kilogram that is wasted takes a sale with it.'),
    item('The furnace runs day and night, and customers wait three months. An hour of its crew was lost.', 'lost', 'over', 'There is no hour left in which the output could be made up.'),
    item('Skilled welders cannot be found, and orders are turned down every week. A welder lost two hours.', 'lost', 'price', 'Two more hours of welding would have brought more sales.'),
    item('Sand is delivered within a day at the standard price. Some of it was spilled.', 'price', 'lost', 'More of it was simply bought, and no sale was lost.'),
    item('Packers are hired by the hour, as many as are needed. They took ten hours too many.', 'price', 'none', 'Ten more hours were paid, and nothing else was lost.'),
    item('Glue can be had at any time from the shop next door. Two tins too many were used.', 'price', 'lost', 'Two tins had to be bought in addition.'),
    item('The shop was behind the plan and caught up on Sunday at double pay. All orders went out in time.', 'over', 'lost', 'The Sunday hours were paid only because of the slow work.'),
    item('Slow assembly was made up in evening hours at one and a half times the usual pay. No customer had to wait.', 'over', 'price', 'An evening hour costs more than the standard rate.'),
    item('A late start in the paint shop was made up by a paid night shift, and the delivery was on time.', 'over', 'none', 'The night shift had to be paid in addition.'),
    item('Office staff on monthly pay took longer over a report in a quiet week.', 'none', 'price', 'The pay is the same, and nothing else was waiting.'),
    item('Workers with a yearly contract lost an hour in a month with too few orders.', 'none', 'lost', 'They are paid in any case, and there were no orders to fill.'),
    item('Cloth of an old pattern was wasted. Nobody buys it, and it was to be given away.', 'none', 'price', 'The cloth had no value left, and its price was spent long ago.'),
  ],
});

const CONTROL: Fact[] = [
  fact('Whether a cost can be controlled depends on the level of the manager and on the time that is looked at.', 'Whether a cost can be controlled depends only on the kind of cost.', 'A foreman cannot change the rent, but the board can, once the lease ends.'),
  fact('A report should reach the manager while the cause can still be put right.', 'A report may wait until all figures are exact, however long it takes.', 'A rough figure tomorrow helps more than an exact one in two months.'),
  fact('If two managers share a cause, both should be asked to explain it together.', 'If two managers share a cause, the variance should be left out of the report.', 'Weak material that is also handled badly needs both the buyer and the works.'),
  fact('Costs that a manager cannot control may be shown, but apart.', 'Costs that a manager cannot control should be added to the total by which the manager is judged.', 'They give the whole picture, but no judgement on the manager.'),
  fact('Each variance should go to the person who can act on its cause.', 'Each variance should go to the department in whose books it stands.', 'A loss in the works may come from a decision in the buying office.'),
  fact('A manager may control the amount used of something whose price is beyond control.', 'A manager who cannot control a price cannot control the cost at all.', 'Power is an example: the state sets the tariff, and the works switch the machines off.'),
  fact('A manager should have a say in the standards by which the work is judged.', 'A manager should not hear of the standards by which the work is judged.', 'People work better towards an aim that they know and think fair.'),
  fact('Favourable variances have to be explained like adverse ones.', 'Favourable variances need no explanation.', 'They may come from poor quality or from a loose standard.'),
  fact('A budget holder answers for the results of the staff to whom work was passed on.', 'A budget holder is free of all duty once work has been passed on to staff.', 'Tasks can be passed on, but the duty to answer for them stays.'),
  fact('Fixed overhead volume variances are seldom a matter for a foreman.', 'Fixed overhead volume variances are mostly a matter for the foreman.', 'Output depends on orders and capacity, which are settled at a higher level.'),
  fact('Different managers need different reports.', 'All managers should get the same full report.', 'The foreman needs hours and kilograms each day, and the board needs totals each month.'),
  fact('If the pay of managers hangs on variances, some will try to move costs to others.', 'If the pay of managers hangs on variances, costs are shown more honestly.', 'What is rewarded gets attention, and also gets twisted.'),
];
const controlFacts = factTemplate({
  id: 'K29.true-controllable',
  conceptId: 'c1',
  difficulty: 'easy',
  about: 'controllable variances and the people who answer for them',
  hints: ['Who can act, and in time?'],
  facts: CONTROL,
});

const RELEVANT: Fact[] = [
  fact('For a scarce material, the usage variance is valued at the price plus the contribution lost with a kilogram.', 'For a scarce material, the usage variance is valued at the contribution lost with a kilogram, without the price.', 'The kilogram was paid for, and it did not earn what it could have earned.'),
  fact('Scarcity does not change the material price variance.', 'Scarcity makes the material price variance larger, by the contribution that was lost.', 'It compares two prices for the kilograms that were bought. No sale hangs on it.'),
  fact('When lost sales are put into the usage variance, they are taken out of the sales volume variance.', 'When lost sales are put into the usage variance, they stay in the sales volume variance as well.', 'The same loss must not be counted twice.'),
  fact('Both ways of reporting lead from the same budgeted to the same actual contribution.', 'The relevant cost approach leads to a lower actual contribution.', 'Only the explanation changes, not the result of the month.'),
  fact('An hour lost where there is time to spare does not lose a sale.', 'An hour lost anywhere in the works loses a sale.', 'The hour can be made up from the spare time.'),
  fact('Wages that are paid in any case are not a relevant cost of slow work.', 'Wages that are paid in any case are the main relevant cost of slow work.', 'They would be the same if the work had been quick.'),
  fact('An hour saved where there is time to spare brings nothing, unless pay can be saved or the time be used.', 'An hour saved where there is time to spare is worth its standard wage in every case.', 'If the pay goes on and no work is waiting, only the spare time grows.'),
  fact('The price paid for old stock is a sunk cost.', 'The price paid for old stock is lost anew when the stock is wasted.', 'What counts is what the stock could still bring or save.'),
  fact('If the limiting factor changes, the relevant cost of the variances changes too.', 'The relevant cost of a variance is fixed for the year, like a standard price.', 'It depends on what limits the sales at that time.'),
  fact('A favourable usage variance of a scarce material is worth more than the books show.', 'A favourable usage variance of a scarce material is worth less than the books show.', 'Each kilogram that was saved can go into a further product.'),
  fact('If sales are limited by demand, usage variances are valued at the price alone.', 'If sales are limited by demand, usage variances are valued at the price plus the lost contribution.', 'More material would not have led to more sales.'),
  fact('Contribution per unit of the scarce input is the contribution of a product ÷ the input that it takes.', 'Contribution per unit of the scarce input is the contribution of a product × the input that it takes.', 'With 2 hours a product, one hour earns half of its contribution.'),
];
const relevantFacts = factTemplate({
  id: 'K29.true-relevant-cost',
  conceptId: 'c3',
  difficulty: 'medium',
  about: 'variances at their relevant cost',
  hints: ['What would the firm have saved or earned without the waste?'],
  facts: RELEVANT,
});

const statements = statementsTemplate({
  id: 'K29.three-statements-relevant-cost',
  conceptId: 'c6',
  difficulty: 'complex',
  about: 'responsibility for variances and their relevant cost',
  hints: ['Take each statement by itself.', 'Ask who could act, and what the firm would have had without the variance.'],
  facts: [...CONTROL, ...RELEVANT],
});

const match = matchTemplate({
  id: 'K29.match-the-term',
  conceptId: 'c2',
  difficulty: 'medium',
  intro: 'Match each term with its meaning.',
  heads: ['Term', 'Meaning'],
  pairs: [
    ['Basic standard', 'A standard kept unchanged for a long time'],
    ['Current standard', 'A standard that fits the conditions of the period'],
    ['Revision variance', 'Basic less current standard cost of the output made'],
    ['Controllable variance', 'One that a named person could have changed'],
    ['Joint responsibility', 'Two managers explain one variance together'],
    ['Sunk cost', 'Money that is spent and cannot be had back'],
    ['Limiting factor', 'What holds the sales down at this time'],
    ['Responsibility centre', 'A part of the firm whose head answers for its results'],
  ],
  hints: ['Start with the pair that you are sure of.'],
});

const tf = tfTemplate({
  id: 'K29.tf-reports-and-decisions',
  conceptId: 'c6',
  difficulty: 'medium',
  hints: ['What would the manager do after reading the report?'],
  facts: [
    fact('A small idle time variance may stand for a large loss.', 'A small idle time variance always stands for a small loss.', 'If all work waits for the machine, sales are lost as well as wages.'),
    fact('With the usual figures, a manager may cure the wrong stop first.', 'With the usual figures, a manager always cures the dearest stop first.', 'The books value each hour at its wage, whatever hangs on it.'),
    fact('An efficient shop that feeds a slow one may only pile up stock.', 'An efficient shop that feeds a slow one raises the output of the firm.', 'The slow shop decides how much is finished.'),
    fact('Units should be checked before they reach the machine for which all work waits.', 'Units should be checked after the machine for which all work waits, never before it.', 'Its hours are too dear to be spent on units that are already faulty.'),
    fact('A revision variance keeps the comparison with earlier months.', 'A revision variance makes a comparison with earlier months impossible.', 'The basic standard stays the same, and the change of conditions stands by itself.'),
    fact('The revision variance is taken out before managers are judged.', 'The revision variance is shared out among the managers.', 'It comes from conditions that none of them could change.'),
    fact('The sales office should not have to explain units that the works failed to make.', 'The sales office has to explain every unit that was not sold.', 'If orders were waiting, the loss was made in the works.'),
    fact('The relevant cost of a variance can be nil although the books show a large sum.', 'The relevant cost of a variance is at least the sum that the books show.', 'Hours that were paid in any case, with no work waiting, are an example.'),
    fact('A dearer worker at the place where all work waits may be the cheaper choice.', 'A dearer worker at the place where all work waits is always the dearer choice.', 'If hours are saved there, more can be sold.'),
    fact('To name one person for each variance is a help, but the cause may lie between two departments.', 'Each variance has exactly one cause and one person to blame.', 'Material, machine and handling often work together.'),
    fact('The usual variances are still needed for the books and for stock values.', 'The usual variances should be dropped once relevant costs are known.', 'Relevant costs serve decisions. The accounts need standard costs.'),
    fact('Next month another department may be the one that limits sales.', 'The department that limits sales stays the same for good.', 'Cure one stop, and the next slowest department sets the pace.'),
  ],
});

export const wordTemplates: Template[] = [...[whoControls, controlFacts, whatItCosts, relevantFacts, match, statements].map(twoMarks), twoMarks(tf)];
