/**
 * C10 word templates: when process costing suits and how a process account is laid out (c1), normal
 * loss (c2), abnormal loss and gain (c3, c4), equivalent units (c6), FIFO and weighted average (c7)
 * and inter-process profit (c8). Every question comes from a bank of our own statements or scenes.
 */
import type { Template } from '../api';
import { classifyTemplate, fact, factTemplate, item, statementsTemplate, tfTemplate, type Fact } from './costing.shared';
import { twoMarks } from './C10.shared';

// ---------------------------------------------------------------- c1

const PROCESS_FACTS: Fact[] = [
  fact('Cost is collected for each process over a period.', 'Cost is collected for each customer’s order.', 'Units pass in a stream and cannot be told apart, so the process, not the order, is what is costed.'),
  fact('The cost of a unit is an average for the period.', 'The cost of a unit is the actual cost traced to that unit.', 'All units of a process are alike, so its cost is shared equally among them.'),
  fact('The good output of one process becomes an input of the next.', 'Each process starts with fresh material and keeps its output.', 'Goods move from process to process, and their cost moves with them.'),
  fact('It suits work where identical units are made in a continuous flow.', 'It suits work where each unit is made to a buyer’s own design.', 'Work made to a buyer’s design needs job costing.'),
  fact('Part-finished units are common at the end of a period.', 'Part-finished units never arise at the end of a period.', 'Production does not stop at the month end, so some units are always between start and finish.'),
  fact('Some loss of material in the process is expected and planned for.', 'Any loss of material in the process is a sign of poor control.', 'Evaporation, dust and trimming cannot be avoided, and a normal allowance is made for them.'),
  fact('A process account has columns for units as well as for money.', 'A process account records money only.', 'Units are needed to find the losses and the cost of a unit.'),
  fact('A sugar mill or an oil refinery is a typical user.', 'A tailor of wedding clothes is a typical user.', 'The mill and the refinery make a uniform product without a break; the tailor works order by order.'),
  fact('One process may yield more than one product.', 'One process can yield only one product.', 'Joint products and by-products often come out of the same process.'),
  fact('Overheads that serve several processes are shared among them on a fair basis.', 'Overheads that serve several processes are left out of process costs.', 'Overheads are part of the cost of each process, even when they have to be apportioned.'),
];

const trueProcess = factTemplate({
  id: 'C10.true-process-costing',
  conceptId: 'c1',
  difficulty: 'easy',
  about: 'process costing',
  facts: PROCESS_FACTS,
  hints: ['Think of a factory where the same product flows without a break.'],
});

const sideOfAccount = classifyTemplate({
  id: 'C10.place-in-process-account',
  conceptId: 'c1',
  difficulty: 'medium',
  cats: {
    debit: { label: 'On the debit side', means: 'The debit side takes what goes into the process: units received, costs and any abnormal gain.' },
    good: { label: 'On the credit side, at the cost of a good unit', means: 'Good output and abnormal loss are credited at the cost of a good unit.' },
    scrap: { label: 'On the credit side, at scrap value only', means: 'Only the normal loss is credited at scrap value.' },
    none: { label: 'Not in the process account', means: 'Selling costs, and the sale of abnormal scrap, belong to other accounts.' },
  },
  ask: 'Where does this go in the account of the process?',
  conventions: ['Goods move between processes at cost.'],
  hints: ['Does it go into the process, or come out of it? At what value?'],
  items: [
    item('Wages of the workers who run the process.', 'debit', 'good', 'Wages are a cost put into the process.'),
    item('Goods received from the process before it.', 'debit', 'good', 'They are an input, at the cost they bring with them.'),
    item('Power used by the machines of the process.', 'debit', 'none', 'It is a cost of running the process.'),
    item('Good units above the output that was expected: an abnormal gain.', 'debit', 'good', 'The extra good units are treated like an input, so that both sides agree.'),
    item('A share of factory rent charged to the process.', 'debit', 'none', 'Overheads apportioned to the process are part of its cost.'),
    item('Good output passed on to the next process.', 'good', 'debit', 'It leaves the process at the cost of a good unit.'),
    item('Good output sent to the finished goods store.', 'good', 'none', 'Good output is credited at the cost of a good unit wherever it goes.'),
    item('Units lost in a breakdown, beyond the loss that was expected.', 'good', 'scrap', 'An abnormal loss is valued just as good units are.'),
    item('Units lost because a worker set the wrong temperature.', 'good', 'scrap', 'Loss from carelessness is abnormal and is valued at the cost of a good unit.'),
    item('Units of normal loss, which are sold as waste.', 'scrap', 'good', 'A normal loss carries no cost; the process is credited only with what the waste sells for.'),
    item('Trimmings that always arise and are sold to a dealer.', 'scrap', 'good', 'They are a normal loss, credited at what they sell for.'),
    item('Cost of advertising the finished product.', 'none', 'debit', 'It is a selling cost, not a cost of the process.'),
    item('Money from selling the scrap of an abnormal loss.', 'none', 'scrap', 'It is credited to the Abnormal Loss Account.'),
    item('Commission paid to salespeople.', 'none', 'debit', 'It is a selling cost, not a cost of the process.'),
  ],
});

// ---------------------------------------------------------------- c2 to c4

const NORMAL_FACTS: Fact[] = [
  fact('A normal loss carries no share of the process cost.', 'A normal loss carries a full share of the process cost.', 'Good output cannot be had without it, so the good units bear its cost.'),
  fact('A normal loss raises the cost of each good unit.', 'A normal loss leaves the cost of a good unit unchanged.', 'The same cost is shared by fewer units.'),
  fact('The scrap value of a normal loss is credited to the process account.', 'The scrap value of a normal loss is credited to the Costing Profit and Loss Account.', 'It lowers the cost of making the good units.'),
  fact('Normal loss is fixed in advance, from experience or tests.', 'Normal loss is whatever was lost in the month.', 'It is an expected figure; the difference from it is abnormal.'),
  fact('Normal loss that cannot be sold is shown in units only.', 'Normal loss that cannot be sold is left out of the process account.', 'The units must be entered so that the two sides agree; the amount is nil.'),
  fact('Evaporation in a boiling process is a normal loss.', 'Evaporation in a boiling process is an abnormal loss.', 'It comes from the nature of the process and is expected.'),
  fact('The rate for good units is found on the output expected after normal loss.', 'The rate for good units is found on the quantity put in.', 'Units of normal loss are taken out of the divisor.'),
  fact('A better price for normal scrap lowers the cost of a good unit.', 'A better price for normal scrap raises the cost of a good unit.', 'More money is credited to the process.'),
  fact('The allowance for normal loss is the same whatever is lost in fact.', 'The allowance for normal loss is cut when less is lost in fact.', 'The full allowance is credited, and an abnormal gain is debited for the difference.'),
];

const ABNORMAL_FACTS: Fact[] = [
  fact('An abnormal loss is valued at the same rate as good output.', 'An abnormal loss is valued at its scrap price in the process account.', 'It is work that should have given good units, so it takes the full cost.'),
  fact('An abnormal loss does not change the cost of a good unit.', 'An abnormal loss raises the cost of a good unit.', 'Its cost is taken out of the process at the normal rate.'),
  fact('The net cost of an abnormal loss goes to the Costing Profit and Loss Account.', 'The net cost of an abnormal loss is added to the good output.', 'It comes from an avoidable cause and is not a cost of making the goods.'),
  fact('Scrap money from an abnormal loss is credited to the Abnormal Loss Account.', 'Scrap money from an abnormal loss is credited to the process account.', 'The process account gets only the scrap value of the normal loss.'),
  fact('Abnormal loss is the actual loss less the normal loss.', 'Abnormal loss is the actual loss and the normal loss together.', 'Only the part beyond what was expected is abnormal.'),
  fact('Goods spoiled by a power failure are an abnormal loss.', 'Goods spoiled by a power failure are a normal loss.', 'The cause is an accident, not the nature of the process.'),
  fact('The process account is credited with an abnormal loss.', 'The process account is debited with an abnormal loss.', 'The lost units leave the process, as output does.'),
  fact('An abnormal loss is shown apart so that managers can act on it.', 'An abnormal loss is hidden in the cost of good units to keep records short.', 'A separate figure shows what the avoidable loss has cost.'),
];

const GAIN_FACTS: Fact[] = [
  fact('An abnormal gain arises when less is lost than was expected.', 'An abnormal gain arises when scrap sells above its usual price.', 'It is a gain in good units, measured against the normal loss.'),
  fact('An abnormal gain is debited to the process account.', 'An abnormal gain is credited to the process account.', 'The extra good units are treated like an input, so that both sides agree.'),
  fact('An abnormal gain is valued at the cost of a good unit.', 'An abnormal gain is valued at the scrap price of a lost unit.', 'The units gained are good units.'),
  fact('The Abnormal Gain Account is debited with scrap sales given up.', 'The Abnormal Gain Account is credited with scrap sales given up.', 'Fewer units were lost, so there was less scrap to sell than the process was credited with.'),
  fact('The net abnormal gain goes to the Costing Profit and Loss Account.', 'The net abnormal gain is taken off the cost of good output.', 'The cost of good units stays at the normal rate.'),
  fact('With an abnormal gain, normal loss is still credited in full.', 'With an abnormal gain, normal loss is credited only as far as it occurred.', 'The gain on the debit side makes up the difference in units.'),
  fact('The cost of a good unit is the same with or without an abnormal gain.', 'The cost of a good unit falls when there is an abnormal gain.', 'The rate rests on the expected output, not on the actual one.'),
  fact('Output above the expected output, with no other change, is an abnormal gain.', 'Output above the expected output, with no other change, is a smaller normal loss.', 'Normal loss is a fixed allowance; what is saved from it is a gain.'),
];

const trueNormal = factTemplate({
  id: 'C10.true-normal-loss', conceptId: 'c2', difficulty: 'medium', about: 'normal loss in a process', facts: NORMAL_FACTS,
  hints: ['Who has to bear the cost of a loss that cannot be avoided?'],
});
const trueAbnormal = factTemplate({
  id: 'C10.true-abnormal-loss', conceptId: 'c3', difficulty: 'medium', about: 'abnormal loss in a process', facts: ABNORMAL_FACTS,
  hints: ['A loss that could have been avoided is kept out of the cost of good units.'],
});
const trueGain = factTemplate({
  id: 'C10.true-abnormal-gain', conceptId: 'c4', difficulty: 'medium', about: 'abnormal gain in a process', facts: GAIN_FACTS,
  hints: ['The units gained are good units, yet they reduce the scrap that can be sold.'],
});

const kindOfLoss = classifyTemplate({
  id: 'C10.kind-of-loss',
  conceptId: 'c3',
  difficulty: 'easy',
  cats: {
    normal: { label: 'Normal loss', means: 'A normal loss is expected and comes from the nature of the process.' },
    loss: { label: 'Abnormal loss', means: 'An abnormal loss is beyond what is expected and comes from an avoidable or accidental cause.' },
    gain: { label: 'Abnormal gain', means: 'An abnormal gain is output saved because less was lost than expected.' },
    stock: { label: 'Closing work in progress', means: 'Work in progress is not lost; it is waiting to be finished.' },
  },
  ask: 'What is this in the books of the process?',
  hints: ['Was it expected? Was anything lost at all?'],
  items: [
    item('Water that always boils away while fruit pulp is thickened.', 'normal', 'loss', 'The process cannot run without this loss.'),
    item('Dust that rises whenever spices are ground, within the usual 2%.', 'normal', 'loss', 'It is part of grinding and within the allowance.'),
    item('Ends of cloth that remain after every cutting, as planned.', 'normal', 'loss', 'The waste is built into the way the cloth is cut.'),
    item('Three drums of paint ruined when the power failed.', 'loss', 'normal', 'A power failure is an accident, not part of the process.'),
    item('Oil spilled because a valve was left open.', 'loss', 'normal', 'Carelessness causes an abnormal loss.'),
    item('A lot of soap spoiled by material of poor quality, over and above the usual waste.', 'loss', 'normal', 'It is beyond the usual allowance and could have been avoided.'),
    item('Loss of 9% in a process where 6% is allowed: the extra 3%.', 'loss', 'normal', 'Only the part beyond the allowance is abnormal.'),
    item('Good output of 960 litres when the allowance for loss led the firm to expect 940.', 'gain', 'normal', 'Twenty litres more than expected came out good.'),
    item('The 1% saved when only 4% is lost and 5% is allowed.', 'gain', 'normal', 'Losing less than the allowance is a gain in good units.'),
    item('Extra good units from a new worker’s careful handling, beyond the expected output.', 'gain', 'stock', 'More good units than expected means less was lost than allowed.'),
    item('Units on which half the labour has been done by the last day of the month.', 'stock', 'loss', 'They are unfinished, not lost.'),
    item('Chemical still in the mixing tank when the month ends.', 'stock', 'loss', 'It will be finished next month, so it is stock.'),
  ],
});

const threeLosses = statementsTemplate({
  id: 'C10.three-statements-losses',
  conceptId: 'c4',
  difficulty: 'complex',
  about: 'losses and gains in a process',
  facts: [...NORMAL_FACTS, ...ABNORMAL_FACTS, ...GAIN_FACTS],
  hints: ['For each one, ask whether it was expected and which account takes it.'],
});

// ---------------------------------------------------------------- c6 and c7

const EQUIVALENT_FACTS: Fact[] = [
  fact('Equivalent units express part-finished work as whole finished units.', 'Equivalent units are the units ready for sale at the end of the month.', 'They measure work done, not goods in the store.'),
  fact('Each element of cost can have its own number of equivalent units.', 'All elements of cost must have the same number of equivalent units.', 'Material may be complete while labour has only begun.'),
  fact('A normal loss is given no equivalent units.', 'A normal loss is given equivalent units at full completion.', 'It carries no cost, so it takes no place in the divisor.'),
  fact('Scrap value of the normal loss is taken off the cost of material.', 'Scrap value of the normal loss is added to the equivalent units of material.', 'Scrap is mainly wasted material; a different treatment must be stated.'),
  fact('An abnormal loss counts to the stage it had reached.', 'An abnormal loss is left out of the equivalent units.', 'Its cost must be found, so its work is counted.'),
  fact('An abnormal gain is deducted at full completion.', 'An abnormal gain is deducted at the stage of the closing stock.', 'The units gained are finished good units.'),
  fact('Material added at the start is complete in the closing stock.', 'Material added at the start is half complete in the closing stock.', 'Every unit received all its material when it entered the process.'),
  fact('Units complete in every element count in full.', 'Units complete in every element count at the average stage of the month.', 'A finished unit is one whole equivalent unit for each element.'),
  fact('Cost per equivalent unit is found for each element of cost.', 'Cost per equivalent unit is found by dividing total cost by units put in.', 'Each element’s cost is divided by its own equivalent units.'),
  fact('Units received from an earlier process are complete for that cost.', 'Units received from an earlier process are at the stage of labour for that cost.', 'All the cost of the earlier process came with the units on the day they arrived.'),
];

const trueEquivalent = factTemplate({
  id: 'C10.true-equivalent-units', conceptId: 'c6', difficulty: 'easy', about: 'equivalent units', facts: EQUIVALENT_FACTS,
  hints: ['Equivalent units measure how much work was done, element by element.'],
});

const METHOD_FACTS: Fact[] = [
  fact('FIFO keeps the cost brought forward apart from this month’s cost.', 'FIFO mixes the cost brought forward with this month’s cost.', 'Mixing the two is the weighted average method.'),
  fact('The weighted average method ignores the stage of the opening stock.', 'The weighted average method needs the stage of the opening stock.', 'It looks only at how far units had gone by the end of the month.'),
  fact('Without opening stock, both methods give the same cost per unit.', 'Without opening stock, FIFO gives a higher cost per unit.', 'The methods differ only in how they treat opening work in progress.'),
  fact('Under FIFO, closing stock is valued at this month’s rates.', 'Under FIFO, closing stock is valued at last month’s rates.', 'The oldest units are taken to be finished first, so what is left was started this month.'),
  fact('With opening stock, FIFO shows fewer equivalent units than the average method.', 'With opening stock, FIFO shows more equivalent units than the average method.', 'FIFO leaves out the work done on the opening stock before this month.'),
  fact('Under FIFO, opening stock counts for the work left to do on it.', 'Under FIFO, opening stock counts for the work already done on it.', 'The work already done was counted in the month before.'),
  fact('The weighted average method smooths a sharp change in prices.', 'FIFO smooths a sharp change in prices.', 'Averaging old and new costs softens the change; FIFO keeps this month’s cost apart.'),
  fact('FIFO shows how this month’s cost per unit compares with last month’s.', 'The weighted average method shows this month’s cost per unit by itself.', 'Only FIFO rates hold the cost and the work of one month.'),
];

const threeEquivalent = statementsTemplate({
  id: 'C10.three-statements-equivalent',
  conceptId: 'c6',
  difficulty: 'complex',
  about: 'equivalent units and their valuation',
  facts: [...EQUIVALENT_FACTS, ...METHOD_FACTS],
  hints: ['Take each statement alone: which units, which element, whose cost?'],
});

const whichMethod = classifyTemplate({
  id: 'C10.fifo-or-average',
  conceptId: 'c7',
  difficulty: 'medium',
  cats: {
    fifo: { label: 'FIFO only', means: 'FIFO counts only this month’s work and keeps the cost brought forward apart.' },
    average: { label: 'Weighted average only', means: 'The weighted average method mixes the cost brought forward with this month’s cost.' },
    both: { label: 'Both methods', means: 'Closing stock, losses and finished work of the month are counted alike by both methods.' },
    none: { label: 'Neither method', means: 'Neither method gives a cost to normal loss or counts unfinished units as finished.' },
  },
  ask: 'Under which method is this done?',
  conventions: ['There is opening work in progress.', 'The two methods are FIFO and weighted average.'],
  hints: ['Look for what happens to the opening work in progress.'],
  items: [
    item('The opening units appear on a line of their own, for the work still to be done on them.', 'fifo', 'average', 'FIFO must show how much of this month’s work went into them.'),
    item('The cost of the opening stock is added whole to the finished units, outside the rates.', 'fifo', 'average', 'FIFO keeps last month’s cost out of this month’s rates.'),
    item('The stage of the opening stock must be known to count the month’s equivalent units.', 'fifo', 'both', 'Only FIFO has to separate last month’s work from this month’s.'),
    item('The rate is found by dividing only this month’s cost by only this month’s work.', 'fifo', 'average', 'This is the idea of FIFO.'),
    item('The cost of the opening stock is split by element and added to the month’s cost before dividing.', 'average', 'fifo', 'Old and new costs are averaged together.'),
    item('Every finished unit counts as one full unit, even if it was begun last month.', 'average', 'fifo', 'The average method does not separate the opening units.'),
    item('All finished units, old and new, leave the process at one single rate.', 'average', 'fifo', 'Averaging gives one rate for them all.'),
    item('Closing stock counts for the work already done on it.', 'both', 'average', 'The stage reached by the end of the month is counted by both.'),
    item('Each element of cost has its own rate per equivalent unit.', 'both', 'fifo', 'Rates by element are needed in either method.'),
    item('The value of output and closing stock together equals the total cost charged.', 'both', 'average', 'Both methods share out the same total; only the shares differ.'),
    item('Units of normal loss are given a share of labour cost.', 'none', 'both', 'A normal loss carries no cost in either method.'),
    item('Closing stock is counted as fully complete in labour, whatever its stage.', 'none', 'both', 'Both methods count only the work done on it.'),
  ],
});

// ---------------------------------------------------------------- c8

const INTER_FACTS: Fact[] = [
  fact('Goods may be charged to the next process at cost plus a profit.', 'Goods must always be charged to the next process at cost.', 'Some firms add a profit to see how each process performs.'),
  fact('Profit inside unsold stock is unrealised.', 'Profit inside unsold stock is earned once the goods change process.', 'A business cannot earn a profit by selling to itself.'),
  fact('Unrealised profit is taken off closing stock for the balance sheet.', 'Closing stock stays in the balance sheet at the price processes charge.', 'Stock must not be shown above its cost to the business.'),
  fact('The accounts carry columns for cost, profit and total.', 'The accounts carry a column for the total only.', 'The columns show how much of a stock figure is profit.'),
  fact('It shows whether a process can match the outside market price.', 'It shows how much tax each process has to pay.', 'Charging a market-like price lets managers compare making with buying.'),
  fact('It does not change the real profit of the business as a whole.', 'It raises the real profit of the business as a whole.', 'Profit is earned only on goods sold outside.'),
  fact('It makes stock valuation and the accounts harder.', 'It makes stock valuation and the accounts simpler.', 'Profit has to be traced and removed from every stock.'),
  fact('The first process holds no such profit in stocks of its own material.', 'The first process holds the most such profit in stocks of its own material.', 'It receives nothing from another process, so no profit has yet been added.'),
  fact('A provision for unrealised profit is made on closing stock.', 'A provision for unrealised profit is made on goods sold.', 'Goods sold outside have earned their profit.'),
];

const trueInter = factTemplate({
  id: 'C10.true-inter-process-profit', conceptId: 'c8', difficulty: 'medium', about: 'inter-process profit', facts: INTER_FACTS,
  hints: ['When does the business as a whole earn a profit?'],
});

// ---------------------------------------------------------------- true or false

const tfLoss = tfTemplate({
  id: 'C10.tf-losses',
  conceptId: 'c2',
  difficulty: 'easy',
  facts: [...NORMAL_FACTS, ...ABNORMAL_FACTS.slice(0, 5), ...GAIN_FACTS.slice(0, 3)],
  hints: ['Was the loss expected? If so, good units bear it.'],
});

const tfMethod = tfTemplate({
  id: 'C10.tf-fifo-and-average',
  conceptId: 'c7',
  difficulty: 'medium',
  facts: METHOD_FACTS,
  hints: ['The two methods differ only in what they do with the opening stock.'],
});

export const wordTemplates: Template[] = [
  ...[trueProcess, sideOfAccount, trueNormal, trueAbnormal, trueGain, kindOfLoss, threeLosses, trueEquivalent, threeEquivalent, whichMethod, trueInter].map((t) => twoMarks(t)),
  tfLoss,
  tfMethod,
];
