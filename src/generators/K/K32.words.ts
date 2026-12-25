/** K32 word templates: the three profits (c1), last year as the measure (c2 to c4), working back (c5, c6), and statements that do not agree (c7). */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, sceneTemplate, statementsTemplate, tfTemplate, type Fact, type Scene } from '../C/costing.shared';
import { twoMarks } from './K27.shared';

// ---------------------------------------------------------------- which step (c1)

type Step = 'volume' | 'price' | 'cost' | 'none';
const whichStep = classifyTemplate<Step>({
  id: 'K32.between-which-two-profits',
  conceptId: 'c1',
  difficulty: 'easy',
  cats: {
    volume: { label: 'Budget to standard, as sales volume or mix', means: 'Only the units sold and their mix change here, each at its standard profit.' },
    price: { label: 'Standard to actual, as sales price', means: 'Here the price that a unit brought differs from the standard price.' },
    cost: { label: 'Standard to actual, as a cost variance', means: 'Here the cost of the output, or the overheads it absorbs, differ from the standard.' },
    none: { label: 'On neither step', means: 'This is for matters that change neither the budget, nor the standard, nor the actual profit of the month.' },
  },
  ask: 'On which step of the reconciliation does this show?',
  conventions: ['Absorption costing. Standard profit is the standard profit of the units really sold, and no stock is kept.'],
  hints: ['Does it change the number of units sold, or what a unit brings and costs?'],
  items: [
    item('A dealer took 300 units more than the budget held, at the standard price.', 'volume', 'price', 'Only the number of units sold differs.'),
    item('A flood closed the main market, and fewer units were sold at the usual price.', 'volume', 'cost', 'Units that are not sold take their standard profit with them.'),
    item('Buyers moved from the dear model to the cheap one, both at their standard prices.', 'volume', 'price', 'The sales mix changes the standard profit of the units sold.'),
    item('The firm won a larger share of its market without touching the price.', 'volume', 'price', 'A larger share means more units, each at its standard profit.'),
    item('A discount was given on every unit sold.', 'price', 'volume', 'The price of a unit differs from the standard.'),
    item('Buyers paid more than the standard price, as the goods were scarce.', 'price', 'volume', 'Each unit brought more than planned.'),
    item('The government raised the fixed selling price in the middle of the month.', 'price', 'cost', 'The units sold after it brought more than the standard price.'),
    item('The supplier raised the price of the raw material.', 'cost', 'price', 'The cost of a unit differs from its standard. The word price means the price paid here.'),
    item('Operators needed more hours for each unit than allowed.', 'cost', 'volume', 'The cost of the output is above its standard.'),
    item('More was spent on fixed overheads than budgeted.', 'cost', 'none', 'It is an expenditure variance, and the standard profit does not hold it.'),
    item('Fewer units were made, so that some of the fixed overheads were not absorbed.', 'cost', 'volume', 'The overhead volume variance is a cost variance. The lost sales margin is shown on the other step.'),
    item('Owners put in more capital for a building that will be ready next year.', 'none', 'cost', 'Capital that is paid in is neither income nor cost of the month.'),
    item('A customer paid an old invoice two months late.', 'none', 'price', 'The sale was counted when the goods were sold. Only cash moves now.'),
    item('The firm paid back a part of a loan from its bank balance.', 'none', 'cost', 'Cash and debt fall together. The repayment is not a cost.'),
  ],
});

// ---------------------------------------------------------------- two years (c2 and c4)

const YEARS: Fact[] = [
  fact('To compare two years, this year’s sales are first brought back to last year’s prices.', 'To compare two years, last year’s profit is first raised by the change in prices.', 'Only then does the comparison show how the volume has changed.'),
  fact('Sales of ₹ 66 lakh after a price rise of 10% are ₹ 60 lakh at the old prices.', 'Sales of ₹ 66 lakh after a price rise of 10% are ₹ 59.40 lakh at the old prices.', 'The 10% belong to the old price, so ₹ 66 lakh are 110%.'),
  fact('If sales value rose less than selling prices, fewer units were sold.', 'If sales value rose, more units must have been sold.', 'The change in value holds both price and volume.'),
  fact('With last year as the standard, costs that follow the volume are allowed to change with it.', 'With last year as the standard, all costs are allowed to change with the volume.', 'Fixed costs stay as they were, whatever the volume.'),
  fact('A higher material cost than last year is no proof of waste.', 'A higher material cost than last year proves that more was wasted.', 'A larger output and higher prices raise it as well.'),
  fact('The effect of the volume on profit is last year’s contribution × the change in volume.', 'The effect of the volume on profit is last year’s profit × the change in volume.', 'Fixed costs do not move with the volume, so the whole contribution counts.'),
  fact('The change in fixed costs is split into a change in prices and a change in what was used.', 'The change in fixed costs is split into price, volume and usage in proportion to the output.', 'Fixed costs are not expected to follow the output.'),
  fact('A profit can rise from one year to the next although the works became less efficient.', 'If the profit rose from one year to the next, the works became more efficient.', 'Better selling prices can hide the loss of efficiency.'),
  fact('With last year as the measure, faults of last year stay hidden in the yardstick.', 'With last year as the measure, faults of last year come to light.', 'A cost that was too high last year is taken as normal.'),
  fact('One price index for the sales is fair only if the mix of products stayed much the same.', 'One price index for the sales is fair whatever happens to the mix of products.', 'If buyers moved to dearer products, sales rise without a change in price or in units.'),
  fact('If hours and rates of both years are known, the labour variances can be worked out as with standards.', 'If hours and rates of both years are known, labour variances still need a standard cost card.', 'Last year’s rate and last year’s hours for each unit of output serve as the standard.'),
  fact('All variances against last year add up to the change in profit.', 'All variances against last year add up to this year’s profit.', 'They lead from the profit of last year to the profit of this year.'),
];
const years = factTemplate({
  id: 'K32.true-two-years-compared',
  conceptId: 'c2',
  difficulty: 'easy',
  about: 'comparing the profits of two years',
  hints: ['Prices, volume and efficiency change at the same time. How are they taken apart?'],
  facts: YEARS,
});

// ---------------------------------------------------------------- working back (c5)

const BACK: Fact[] = [
  fact('On the way from actual cost back to standard cost, a favourable variance is added.', 'On the way from actual cost back to standard cost, a favourable variance is taken off.', 'Favourable means that less was spent than the standard.'),
  fact('On the way from actual sales back to sales at the standard price, an adverse price variance is added.', 'On the way from actual sales back to sales at the standard price, an adverse price variance is taken off.', 'Adverse means that the units brought less than the standard price.'),
  fact('Hours worked + efficiency variance ÷ standard rate gives the standard hours, with favourable as plus.', 'Hours worked + rate variance ÷ standard rate gives the standard hours, with favourable as plus.', 'The efficiency variance is the gap between standard hours and hours worked.'),
  fact('Fixed overheads absorbed are budgeted overheads with a favourable volume variance added.', 'Fixed overheads absorbed are actual overheads with a favourable volume variance added.', 'The volume variance is the gap between absorbed and budgeted overheads.'),
  fact('Actual fixed overheads are the budgeted ones with an adverse expenditure variance added.', 'Actual fixed overheads are the budgeted ones with an adverse volume variance added.', 'Only the expenditure variance compares what was spent with the budget.'),
  fact('The first aim in working back is usually the number of units made or sold.', 'The first aim in working back is usually the actual profit.', 'All standard figures follow from the units.'),
  fact('The sales margin volume variance ÷ standard profit a unit gives the gap in units sold.', 'The sales price variance ÷ standard profit a unit gives the gap in units sold.', 'The volume variance is this gap × standard profit a unit.'),
  fact('A price variance on receipt leads to the quantity bought.', 'A price variance on receipt leads to the quantity used.', 'It is worked out on everything that was received.'),
  fact('A usage variance alone does not give the quantity used. The output must be known too.', 'A usage variance alone gives the quantity used.', 'It shows only the gap between the quantity used and the standard for the output.'),
  fact('A total cost variance alone does not show whether price or quantity was the cause.', 'A total cost variance alone shows whether price or quantity was the cause.', 'Quite different price and usage variances can have the same sum.'),
  fact('If hours paid, rate variance and wages are known, the standard rate can be found.', 'If hours paid, rate variance and wages are known, the standard hours can be found.', 'Wages and rate variance give the hours at the standard rate. For standard hours the efficiency variance is needed.'),
  fact('An answer found by working back is tested by working the variances forward from it.', 'An answer found by working back cannot be tested without the original records.', 'If each variance comes out as given, the figures fit.'),
];
const back = factTemplate({
  id: 'K32.true-working-back',
  conceptId: 'c5',
  difficulty: 'medium',
  about: 'finding actual figures from variances',
  hints: ['Write the variance as an equation, and put in what is known.', 'Favourable means a lower cost or a higher income than the standard.'],
  facts: BACK,
});

// ---------------------------------------------------------------- why it does not agree (c7)

type Why = 'stock' | 'twice' | 'missing' | 'outside';
const whyNot = classifyTemplate<Why>({
  id: 'K32.why-the-end-differs-from-the-books',
  conceptId: 'c7',
  difficulty: 'medium',
  cats: {
    stock: { label: 'Stock carries a variance', means: 'The books and the statement charge a variance on goods or material in stock at different times.' },
    twice: { label: 'Something is counted twice', means: 'The same gap stands in two lines of the statement.' },
    missing: { label: 'A variance was left out', means: 'A gap between standard and actual has no line in the statement.' },
    outside: { label: 'An item outside the standards', means: 'The books hold an income or a cost that is not a part of the works and its sales.' },
  },
  ask: 'The end of the reconciliation differs from the profit in the books. What is the reason here?',
  hints: ['Is the gap a matter of time, a line too many, a line too few, or an item that no standard covers?'],
  items: [
    item('The price variance is taken on all material received, and the books value the material left at the price paid.', 'stock', 'twice', 'The part on the material left is in the statement now, and in the books only when it is used.'),
    item('The statement charges all variances to the month, and the books put a part of them on unsold goods.', 'stock', 'missing', 'What lies on the unsold goods reaches the books with their sale.'),
    item('Finished goods stand at standard cost in the statement and at actual cost in the books.', 'stock', 'outside', 'Two values of the same stock give two profits.'),
    item('Mix, yield and the whole usage variance are all listed and added.', 'twice', 'missing', 'Mix and yield are the parts of the usage variance.'),
    item('The capacity and efficiency variances of fixed overheads are listed beside the full volume variance.', 'twice', 'stock', 'Capacity and efficiency are the parts of the volume variance.'),
    item('The labour rate variance was worked at the full overtime rate, and overtime pay is shown once more in a line of its own.', 'twice', 'outside', 'Extra pay for overtime is then in two lines.'),
    item('Workers were paid for ten hours of a power failure, and neither idle time nor efficiency shows these hours.', 'missing', 'outside', 'Hours that were paid and have no line leave a gap.'),
    item('Fixed overheads were spent as planned, but fewer hours of output absorbed them, and no line says so.', 'missing', 'stock', 'The volume variance of the overheads is absent.'),
    item('A discount given to one large buyer was noted by the sales office but not in the statement.', 'missing', 'outside', 'This is a part of the sales price variance.'),
    item('The books hold interest received on a bank deposit.', 'outside', 'missing', 'Interest is not covered by any standard of the works.'),
    item('The books hold a loss on the sale of an old lorry.', 'outside', 'missing', 'Such a loss has no standard. It needs a line after the operating profit.'),
    item('The books hold a donation to a relief fund.', 'outside', 'twice', 'It is a cost of the firm, but no part of the standard cost.'),
  ],
});

const AGREE: Fact[] = [
  fact('A variance on the wrong side moves the end of the statement by twice its amount.', 'A variance on the wrong side moves the end of the statement by its amount.', 'It is taken off where it should be added, or the other way round.'),
  fact('A variance that was left out moves the end of the statement by its own amount.', 'A variance that was left out moves the end of the statement by twice its amount.', 'It is simply not there. Only a wrong sign counts double.'),
  fact('The statement can end at the right figure although two of its lines are wrong.', 'If the statement ends at the right figure, all of its lines are right.', 'Two errors can cancel each other.'),
  fact('An actual profit equal to the budget can hide large variances.', 'An actual profit equal to the budget shows that the month went as planned.', 'Favourable and adverse variances may cancel each other.'),
  fact('If the volume variance is taken at contribution, no fixed overhead volume variance is shown.', 'If the volume variance is taken at contribution, a fixed overhead volume variance is shown as well.', 'Then the fixed overheads are not absorbed by units, so volume cannot change them.'),
  fact('If the volume variance is taken at standard profit, a fixed overhead volume variance belongs in the statement.', 'If the volume variance is taken at standard profit, a fixed overhead volume variance must be left out.', 'The standard profit counts fixed cost as a cost of each unit, and the overhead line puts this right.'),
  fact('Interest on a bank deposit is shown after the operating profit, outside the variances.', 'Interest on a bank deposit is shown as a favourable sales price variance.', 'No standard of the works covers it.'),
  fact('Mix and yield variances may stand in the statement only in place of the usage variance.', 'Mix and yield variances stand in the statement beside the usage variance.', 'They are its two parts.'),
  fact('If stock is valued at standard cost, all variances reach the profit of the month.', 'If stock is valued at actual cost, all variances reach the profit of the month.', 'At actual cost, a part of the variances waits in the stock.'),
  fact('A price variance on receipt is known earlier than one on issue.', 'A price variance on issue is known earlier than one on receipt.', 'The buyer can be asked as soon as the goods arrive.'),
  fact('If a favourable and an adverse variance of the same amount are both left out, the end is still right.', 'If a favourable and an adverse variance of the same amount are both left out, the end is wrong by twice the amount.', 'They cancel each other. So a right end does not prove that all lines are there.'),
  fact('If idle time has a line of its own, labour efficiency is worked on the hours worked.', 'If idle time has a line of its own, labour efficiency is worked on the hours paid.', 'With the hours paid, the idle hours would stand in both lines.'),
];
const three = statementsTemplate({
  id: 'K32.three-statements-reconciling',
  conceptId: 'c7',
  difficulty: 'complex',
  about: 'reconciling budgeted and actual profit',
  hints: ['Test each statement with a small example of your own.'],
  facts: AGREE,
});

// ---------------------------------------------------------------- reading a statement (c4)

const READING: Scene[] = [
  {
    stem: 'The profit of a firm rose by ₹ 4 lakh against last year. Led back to its causes: selling prices ₹ 9 lakh favourable, prices of inputs ₹ 3 lakh adverse, volume ₹ 1 lakh favourable, usage and efficiency ₹ 3 lakh adverse. The works manager asks for a bonus “for the better profit”. What is the best answer?',
    correct: 'No, as the works used more for its output than last year’s pace allows',
    wrong: [err('Yes, as the profit is ₹ 4 lakh higher than last year', 'Looked at the end of the statement only.', 'The rise came from selling prices.', true), err('Yes, as the volume went up by ₹ 1 lakh as well', 'Gave the works the credit for sales.', 'The line of the works is usage and efficiency, and it is adverse.'), err('No, as the prices of inputs went up by ₹ 3 lakh', 'Named a reason that the works cannot answer for.', 'Prices of inputs are set in the market. Usage is what the works decides.')],
    why: 'The line that the works answers for is ₹ 3 lakh adverse. Better selling prices covered it.',
  },
  {
    stem: 'Against last year, the sales value of a firm is 5% higher and its selling prices are 12% higher. Material costs are the same as last year, and so are the prices of materials. The board is glad “that material was used so well”. What is true?',
    correct: 'More material was used for each unit than last year',
    wrong: [err('Material was used better, as sales rose and its cost did not', 'Took sales value for output.', 'Prices rose by 12% and sales by only 5%, so the output fell.', true), err('Material was used just as last year, as its cost is the same', 'Left out the change in output.', 'A smaller output should have cost less material.'), err('Nothing can be said without the standard cost card', 'Asked for figures that are not needed.', 'Last year can serve as the measure.')],
    why: 'Volume: 105 ÷ 112 = 93.75% of last year. With the same material cost at the same prices, each unit took about 7% more.',
  },
  {
    stem: 'After a new layout of the works, wages fell from ₹ 40 lakh to ₹ 38 lakh. The output fell by 10%, and wage rates did not change. A director calls the new layout “a saving of ₹ 2 lakh”. What does the comparison with last year show?',
    correct: 'An adverse efficiency variance of ₹ 2 lakh',
    wrong: [err('A favourable efficiency variance of ₹ 2 lakh', 'Compared the wages as they stand.', 'For 90% of the output only ₹ 36 lakh were allowed.', true), err('An adverse rate variance of ₹ 2 lakh', 'Found the amount and gave it the wrong name.', 'The rates did not change.'), err('Neither gain nor loss, as wages follow the output', 'Expected the wages to have followed.', 'They fell by 5%, and the output by 10%.')],
    why: 'Allowed: 90% of ₹ 40 lakh = ₹ 36 lakh. Paid at the same rates: ₹ 38 lakh. The output took more hours than last year’s pace.',
  },
  {
    stem: 'A firm cut its selling prices by 10% and sold 20% more units. Last year it had sales of ₹ 50 lakh and variable costs of ₹ 30 lakh. Costs for each unit and the fixed costs did not change. What did the price cut do to the profit?',
    correct: 'It fell by ₹ 2 lakh',
    wrong: [err('It rose by ₹ 4 lakh', 'Counted the volume and left out the lower price.', 'Each of the units, old and new, now brings 10% less.', true), err('It fell by ₹ 1 lakh', 'Took the lower price on the old units only.', 'The new units are sold at the lower price too: 10% of ₹ 60 lakh.'), err('It rose by ₹ 10 lakh', 'Took the further sales at the old price for profit.', 'The further units also cost ₹ 6 lakh, and the prices fell.')],
    why: 'Volume: 20% of the contribution of ₹ 20 lakh = ₹ 4 lakh favourable. Price: 10% of ₹ 60 lakh = ₹ 6 lakh adverse.',
  },
  {
    stem: 'Two reports explain the same change in profit. One uses last year as the measure, the other the budget. The first shows a favourable material usage variance, the second an adverse one. How can this be?',
    correct: 'The works did better than last year, but worse than the budget',
    wrong: [err('One of the reports must hold an error', 'Expected one answer from two yardsticks.', 'The sign depends on what the use is compared with.', true), err('The prices of the material rose between the two reports', 'Named a price cause for a usage variance.', 'Usage is valued at a fixed price, so a price change does not turn its sign.'), err('The works did worse than last year, but better than the budget', 'Turned the two results round.', 'Favourable against last year means that less was used than last year.')],
    why: 'The budget asked for a better use of material than the works had last year. The works came closer, but did not reach it.',
  },
  {
    stem: 'A firm sells a dear and a cheap model. Neither price changed, and the number of units was the same as last year. But many buyers moved to the dear model, and sales rose by 8%. A clerk enters “volume 8% higher” and allows 8% more material. What is the weak point?',
    correct: 'The rise comes from the mix, so each model needs its own line',
    wrong: [err('The rise comes from prices, so no more material is allowed at all', 'Took a dearer mix for a price rise.', 'Neither price changed.', true), err('There is none, as sales at the same prices always measure the volume', 'Trusted one index for two models.', 'It holds only if the mix stays the same.'), err('The allowance is too low, as a dear model always takes more material', 'Guessed a fact about the models.', 'Nothing is known of the material in each of them. This is why they need their own lines.')],
    why: 'One figure for all sales measures volume only if the mix stays much the same. Here the units did not change, only the models.',
  },
  {
    stem: 'The profit fell by ₹ 6 lakh against last year. The statement shows usage and efficiency ₹ 5 lakh favourable, prices of inputs ₹ 11 lakh adverse, and all other lines nil. The board wants to replace the works manager. What is the best comment?',
    correct: 'The works did well, and input prices were not passed on',
    wrong: [err('The board is right, as the profit went down', 'Took the end of the statement for the work of one manager.', 'The line of the works is favourable.', true), err('The buyer has failed, as the prices of inputs are ₹ 11 lakh higher', 'Went from a variance straight to blame.', 'If the whole market rose, the buyer could do little.'), err('The standards were too loose, as usage is favourable', 'Used an argument that does not fit the measure.', 'Last year’s use is the measure here, and it was beaten.')],
    why: 'Less was used than last year, worth ₹ 5 lakh. Inputs became dearer by ₹ 11 lakh, and the sales price line is nil. So look at buying and selling prices.',
  },
  {
    stem: 'A state board fixes the selling price of a product. Last year a firm had sales of ₹ 100 lakh and inputs of ₹ 80 lakh. This year the price rose by 4%, all inputs became 9% dearer, and the volume was the same. The profit is again ₹ 20 lakh. What must have happened?',
    correct: 'Usage or spending improved enough to make up for dearer inputs',
    wrong: [err('Nothing of weight, as the profit is the same as last year', 'Took a steady profit for a steady year.', 'Two effects have cancelled each other.', true), err('The price rise of 4% covered the dearer inputs in full', 'Did not work the two percentages on their bases.', '4% of ₹ 100 lakh is ₹ 4 lakh, but 9% of ₹ 80 lakh is ₹ 7.20 lakh.'), err('More units were sold than last year at the higher price', 'Named a cause that the case rules out.', 'The volume was the same.')],
    why: 'Price: ₹ 4 lakh favourable. Dearer inputs: ₹ 7.20 lakh adverse at last year’s use. As the profit did not fall, less must have been used or spent.',
  },
  {
    stem: 'Against last year, the sales value of a firm fell by 6%. Its selling prices are 6% lower as well, and it makes one product. The sales manager reports “that customers were lost”. What does the comparison show?',
    correct: 'As many units as last year, at lower prices',
    wrong: [err('Fewer units than last year, as the sales value fell by 6%', 'Took sales value for volume.', 'The lower prices explain the whole fall.', true), err('More units than last year, as lower prices bring in buyers', 'Expected what often happens.', 'Then the sales value would have fallen by less than the prices.'), err('About 12% fewer units, as both changes work together', 'Added two figures that show the same thing.', 'The fall in prices is the reason for the fall in value.')],
    why: 'Volume: 94 ÷ 94 = 100% of last year. The effect on profit stands in the line for selling prices.',
  },
  {
    stem: 'Fixed costs were ₹ 20 lakh last year and are ₹ 23 lakh this year. All that is bought for them became 5% dearer, and the volume rose by 10%. A clerk allows ₹ 23.10 lakh and finds the spending in order. How much is really allowed?',
    correct: '₹ 21 lakh, as fixed costs do not follow the volume',
    wrong: [err('₹ 23.10 lakh, as both prices and volume went up', 'Let the fixed costs grow with the volume.', 'Only the dearer prices are a reason.', true), err('₹ 22 lakh, as the volume went up by 10%', 'Took the volume and left the prices out.', 'It should be the other way round.'), err('₹ 20 lakh, as fixed costs stay the same for ever', 'Read fixed as never changing.', 'They do not follow the volume, but dearer prices raise them.')],
    why: '₹ 20 lakh × 105% = ₹ 21 lakh. So ₹ 2 lakh more were used than last year, and this needs a reason.',
  },
  {
    stem: 'The profit fell by ₹ 5 lakh against last year: volume ₹ 7 lakh adverse, usage and efficiency ₹ 2 lakh favourable, all other lines nil. The works could have made as much as last year, but orders were missing. Who should be asked first?',
    correct: 'The sales office, about the orders that did not come',
    wrong: [err('The works manager, as the profit went down', 'Took the end of the statement for the work of one manager.', 'The line of the works is favourable.', true), err('The buyer, as a smaller volume needs less material', 'Asked a person whose line is nil.', 'Prices of inputs did not change the profit.'), err('Nobody, as a loss of volume is a matter of chance', 'Gave up on the largest line.', 'Lost orders have causes, such as price, service or a rival.')],
    why: 'The whole fall lies in the volume, and the works had room for more. The market or the sales work must explain it.',
  },
  {
    stem: 'Last year a fire stopped the works for two months, while the workers were still paid. Against that year, labour efficiency is ₹ 6 lakh favourable. The board praises its new training for this. What is the weak point?',
    correct: 'Last year is a poor measure, as it holds two months without output',
    wrong: [err('There is none, as last year is always a fair measure', 'Trusted the yardstick without a look at it.', 'Faults and accidents of last year are in it.', true), err('The gain is too small, as two months were won back', 'Compared the gain with nothing that is known.', 'The question is where the gain comes from.'), err('The gain belongs to the buyer, as wages are an input', 'Mixed up efficiency and price.', 'Efficiency is about hours and not about what is paid for them.')],
    why: 'Pay without output made last year’s hours for a unit too high. A year without a fire beats them even if nobody works better.',
  },
];
const scenes = sceneTemplate({
  id: 'K32.what-the-yearly-statement-says',
  conceptId: 'c4',
  difficulty: 'complex',
  hints: ['Take prices and volume out first. What is left?', 'Who decides about the line in question?'],
  scenes: READING,
});

const tf = tfTemplate({
  id: 'K32.tf-between-the-profits',
  conceptId: 'c1',
  difficulty: 'medium',
  hints: ['Budgeted profit, then the volume, then the standard profit, then prices and costs, then the actual profit.'],
  facts: [
    fact('Budgeted profit and standard profit are equal if the planned units were sold in the planned mix.', 'Budgeted profit and standard profit are equal if the planned costs were kept.', 'Only the units and their mix lie between them.'),
    fact('The standard profit is the standard profit a unit × the units really sold.', 'The standard profit is the standard profit a unit × the units in the budget.', 'With the units of the budget it would be the budgeted profit.'),
    fact('A month can end above its budgeted profit and below its standard profit.', 'A month that ends above its budgeted profit also ends above its standard profit.', 'This happens if many more units were sold, but prices or costs were poor.'),
    fact('In a table of budget, standard and actual, the first gap is for the sales side and the second mainly for prices and costs.', 'In a table of budget, standard and actual, the first gap is for costs and the second for the volume sold.', 'From budget to standard only the units change.'),
    fact('A cost that is partly fixed is moved to the actual output only in its variable part.', 'A cost that is partly fixed is moved to the actual output in full.', 'The fixed part is allowed as budgeted.'),
    fact('The sales price variance lies between the standard and the actual profit.', 'The sales price variance lies between the budgeted and the standard profit.', 'The standard profit is worked at standard prices.'),
    fact('With one product, the standard profit falls below the budgeted one if fewer units are sold.', 'With one product, the standard profit rises above the budgeted one if fewer units are sold.', 'Each unit that is not sold takes its standard profit with it.'),
    fact('A three-way statement shows sales and each cost for budget, standard and actual side by side.', 'A three-way statement shows the accounts of three months side by side.', 'So the reader sees at which step each line changed.'),
    fact('Losses on the sale of old machines are kept apart from the variances.', 'Losses on the sale of old machines are a part of the overhead expenditure variance.', 'No standard of the month covers them.'),
    fact('With marginal costing, the step from budget to standard is taken at contribution.', 'With marginal costing, the step from budget to standard is taken at sales value.', 'Each further unit brings its price less its variable cost.'),
    fact('With absorption costing, fixed overheads that no unit absorbed lie between the standard and the actual profit.', 'With absorption costing, fixed overheads that no unit absorbed lie between the budgeted and the standard profit.', 'The standard profit charges each unit sold with its full standard cost. What no unit has borne comes after it.'),
    fact('With several products, the standard profit can fall although more units were sold.', 'With several products, the standard profit always rises if more units were sold.', 'Buyers may have moved to products that bring less profit a unit.'),
  ],
});

export const wordTemplates: Template[] = [...[whichStep, years, back, whyNot, scenes, three].map(twoMarks), twoMarks(tf)];
