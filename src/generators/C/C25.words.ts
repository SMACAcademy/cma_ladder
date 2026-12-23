/** C25 word templates: standard and estimated cost (c1), kinds of standard (c2), setting standards (c3), control by exception (c4), and the causes behind the material variances (c5 to c8). */
import type { Template } from '../api';
import { classifyTemplate, fact, factTemplate, item, statementsTemplate, tfTemplate, type Fact } from './costing.shared';
import { twoMarks } from './C22.shared';

type Cost = 'standard' | 'estimated' | 'budget' | 'actual';
const costKinds = classifyTemplate<Cost>({
  id: 'C25.which-figure-is-meant',
  conceptId: 'c1',
  difficulty: 'easy',
  cats: {
    standard: { label: 'A standard cost', means: 'This says what one unit should cost under stated conditions of work.' },
    estimated: { label: 'An estimated cost', means: 'This says what a product or job is likely to cost, with the usual waste included.' },
    budget: { label: 'A budget', means: 'This is a plan of totals for a department or the firm over a period.' },
    actual: { label: 'A historical cost', means: 'This is found after the work is done, from the records.' },
  },
  ask: 'Which figure is described?',
  hints: ['Does it say what a unit should cost, what it will probably cost, what a period may spend, or what was spent?'],
  items: [
    item('After a study of the work, engineers fix ₹ 84 as what a chair ought to cost if the work is done well.', 'standard', 'estimated', 'It is fixed by study, for efficient work, as a measure to be met.'),
    item('Each month the actual cost of a tile is compared with a figure of ₹ 31 that shows efficient work.', 'standard', 'budget', 'It is a cost per unit against which performance is measured.'),
    item('A card lists 4 kg of clay at ₹ 9 and 2 hours at ₹ 70 as the right input for one pot.', 'standard', 'estimated', 'It gives the right quantity and price of each input for one unit.'),
    item('To quote for a boat, a yard averages the cost of its last three boats and adds something for higher prices.', 'estimated', 'standard', 'It is built on the past and says what the boat will probably cost.'),
    item('A printer guesses that a leaflet will cost ₹ 3, counting the usual spoiled sheets, and sets the price from that.', 'estimated', 'standard', 'It includes the usual waste and serves to fix a price, not to control the work.'),
    item('Before taking an order, a tailor works out what the uniforms are likely to cost, judging by last year’s order.', 'estimated', 'actual', 'It is a forecast made before the work, from past figures.'),
    item('The canteen may spend up to ₹ 6 lakh next year.', 'budget', 'standard', 'It is a total for a department and a period.'),
    item('Next quarter the works plans to make 9,000 units and to spend ₹ 40 lakh in all.', 'budget', 'estimated', 'It is a plan in totals for a period.'),
    item('The sales department has ₹ 12 lakh for advertising until March, divided by month.', 'budget', 'standard', 'It sets a limit on the spending of a department over a period.'),
    item('The cost ledger shows that last month’s 700 lamps took ₹ 1,61,000.', 'actual', 'budget', 'It is taken from the records after the event.'),
    item('Once a bridge is finished, its cost sheet adds up all that was spent on it.', 'actual', 'estimated', 'It is known only after the work is done.'),
    item('The stores record shows what was really paid for the resin used in May.', 'actual', 'standard', 'It is what was paid, not what should have been paid.'),
  ],
});

type Kind = 'ideal' | 'attainable' | 'current' | 'basic';
const kinds = classifyTemplate<Kind>({
  id: 'C25.kinds-of-standard',
  conceptId: 'c2',
  difficulty: 'easy',
  cats: {
    ideal: { label: 'Ideal standard', means: 'This allows for no waste, breakdown or idle time at all.' },
    attainable: { label: 'Attainable standard', means: 'This asks for efficient work but allows for losses that cannot be avoided.' },
    current: { label: 'Current standard', means: 'This is based on present conditions, with the present level of waste.' },
    basic: { label: 'Basic standard', means: 'This is left unchanged for years, to show long-term trends.' },
  },
  ask: 'Which kind of standard is this?',
  hints: ['How much waste does it accept? For how long does it stay in force?'],
  items: [
    item('A bakery’s standard assumes that no loaf is ever burnt and no oven ever stops.', 'ideal', 'attainable', 'It assumes perfect conditions.'),
    item('The standard time leaves no room for breakdowns or tired workers. Nobody has ever met it.', 'ideal', 'attainable', 'Only perfect conditions would allow anyone to meet it.'),
    item('The standard quantity of cloth is the exact area of the shirt, with nothing for cutting waste.', 'ideal', 'current', 'Some cutting waste is certain, but this standard ignores it.'),
    item('A weaver who works well can meet the standard on most days. It allows for normal thread breaks.', 'attainable', 'ideal', 'It is demanding but can be reached, and it accepts normal stops.'),
    item('The standard is better than last year’s average, and includes a normal loss of 3% that no effort can prevent.', 'attainable', 'current', 'It asks for more than now, but not for the impossible.'),
    item('After a work study, the firm set times that a trained worker can keep up, with time for rest.', 'attainable', 'ideal', 'It rests on efficient and possible work.'),
    item('The standard simply takes over the waste and speed of the last few months.', 'current', 'attainable', 'It accepts the present level of work and asks for nothing better.'),
    item('Standards are set for this quarter from the way the plant works today, with its old machines and their frequent stops.', 'current', 'basic', 'It reflects present working conditions, good or bad.'),
    item('The standard gives no push to improve, because it is only what the firm manages already.', 'current', 'attainable', 'It repeats present performance.'),
    item('The standard was fixed nine years ago and has been kept, so that prices can be followed over time.', 'basic', 'current', 'It stays the same for a long time and serves as a base for comparison.'),
    item('Each year’s cost is shown as a percentage of the same old standard.', 'basic', 'ideal', 'An unchanged standard acts like the base year of an index.'),
    item('The standard is far out of date for control, but managers use it to see how efficiency has moved over ten years.', 'basic', 'current', 'It shows trends and is not a target for today.'),
  ],
});

const SETTING: Fact[] = [
  fact('A standard cost has two parts for each input: a quantity and a price.', 'A standard cost needs only a price for each input.', 'Cost is quantity multiplied by price, and each can go wrong for its own reason.'),
  fact('The purchase department is the best source for standard prices of material.', 'The production department is the best source for standard prices of material.', 'It knows the contracts, the suppliers and the way prices are moving.'),
  fact('Technical staff or work study should set standard quantities and times.', 'The accountant alone should set standard quantities and times.', 'They know what each product needs. The accountant turns this into money.'),
  fact('If the standard is today’s price and prices rise, price variances will be adverse soon.', 'If the standard is today’s price and prices rise, price variances will be favourable.', 'Everything bought later will cost more than the standard.'),
  fact('If the standard is the average price expected for a year of rising prices, variances will tend to be favourable at first and adverse later.', 'If the standard is the average price expected for a year of rising prices, there will be no price variance in any month.', 'Early purchases cost less than the average and later ones more.'),
  fact('A normal loss in the process is allowed for in the standard quantity.', 'A normal loss in the process is shown as an adverse usage variance.', 'It cannot be avoided, so the standard must include it.'),
  fact('The people who will answer for a standard should have a part in setting it.', 'Standards should be kept from the people who must meet them.', 'They are more likely to accept a standard that they understand and find fair.'),
  fact('The quality of the material must be settled before its standard quantity is fixed.', 'The quality of the material has no bearing on its standard quantity.', 'Better material costs more but may leave less waste.'),
  fact('Standards need revision when methods or prices change for good.', 'Standards need revision whenever a variance appears.', 'A variance is a signal to look for a cause. Changing the standard each time would hide it.'),
];
const settingTrue = factTemplate({
  id: 'C25.true-setting-standards',
  conceptId: 'c3',
  difficulty: 'medium',
  about: 'setting standards',
  hints: ['Who knows the prices, and who knows the work?', 'What must a fair standard already allow for?'],
  facts: SETTING,
});

const CONTROL: Fact[] = [
  fact('Management by exception means giving time to the variances that matter.', 'Management by exception means looking into every variance.', 'Time spent on small differences is not worth its cost.'),
  fact('A large favourable variance may need study as much as an adverse one.', 'A favourable variance never needs study.', 'The standard may be too loose, or a saving may have harmed quality.'),
  fact('Limits of tolerance show which variances to report.', 'Limits of tolerance show how much may be spent in all.', 'A variance within the limit is taken as chance and left alone.'),
  fact('Stock kept at standard price makes the stores records simpler.', 'Standard costing rules out keeping stock at standard price.', 'Each issue is priced alike, and no lots need to be followed.'),
  fact('Standard costing suits work that is repeated in the same way.', 'Standard costing suits work where every job is different.', 'A standard needs a method that stays the same.'),
  fact('Standards need revision often where products and methods change fast.', 'Standards work best where products and methods change fast.', 'Old standards give variances that mean nothing.'),
  fact('A standard that can never be met may discourage workers.', 'The harder a standard is, the better people work.', 'People stop trying when a target is out of reach.'),
  fact('Setting and keeping up standards costs time and money.', 'Standards cost nothing once they have been set.', 'They need study at the start and revision later.'),
  fact('Meeting the standard may be taken as good enough, which works against steady improvement.', 'Meeting the standard makes further improvement certain.', 'People may aim at the standard and at nothing better.'),
  fact('A standard gives the firm a figure for quotations before the work is done.', 'A standard cost is known only after the work is done.', 'It is fixed in advance, so it can help with prices and budgets.'),
];
const controlTrue = factTemplate({
  id: 'C25.true-uses-and-limits',
  conceptId: 'c4',
  difficulty: 'medium',
  about: 'the use of standards in control',
  hints: ['Ask what the manager gains, and what it costs.', 'In what kind of work would the standard still be right next month?'],
  facts: CONTROL,
});

const AGAINST: Fact[] = [
  fact('A budget is set for a period, and a standard cost for a unit.', 'A budget is set for a unit, and a standard cost for a period.', 'A budget speaks of totals, and a standard of one unit.'),
  fact('Budgets cover sales, cash and capital spending, while standard costs deal with the cost of output.', 'Standard costs cover sales, cash and capital spending, while budgets deal with the cost of output only.', 'Budgetary control takes in the whole firm.'),
  fact('A firm can have budgets without having standard costs.', 'A firm cannot have budgets without having standard costs.', 'Budgets may be built from estimates or from past figures.'),
  fact('Standard costs make budgets of production cost easier to draw up.', 'Standard costs make budgets of production cost unnecessary.', 'Units planned × standard cost gives the figure for the budget.'),
  fact('An estimated cost includes the usual waste, while a standard cost allows only for what is unavoidable.', 'A standard cost includes the usual waste, while an estimated cost allows for none.', 'The standard says what the cost should be, the estimate what it is likely to be.'),
  fact('A standard cost serves to control cost, while an estimated cost serves mainly to fix prices and to decide.', 'An estimated cost serves to control cost, while a standard cost serves only to fix prices.', 'A forecast is not a measure of good work.'),
  fact('Standard costing and budgetary control both compare actual figures with figures set in advance.', 'Only budgetary control compares actual figures with figures set in advance.', 'Both aim at control. They differ in scope and in detail.'),
  fact('Standard costing traces a difference to price and to quantity.', 'Standard costing shows a difference in total only.', 'This breakdown points to the department that can act.'),
];
const compareTrue = factTemplate({
  id: 'C25.true-standards-budgets-estimates',
  conceptId: 'c1',
  difficulty: 'medium',
  about: 'standard costs, estimated costs and budgets',
  hints: ['One unit, or a whole period?', 'What should be, or what is likely to be?'],
  facts: AGAINST,
});

type Var = 'price' | 'usage' | 'mix' | 'yield';
const causes = classifyTemplate<Var>({
  id: 'C25.which-variance-shows-it',
  conceptId: 'c7',
  difficulty: 'medium',
  cats: {
    price: { label: 'The price variance', means: 'This shows only the difference between the price paid and the standard price.' },
    usage: { label: 'The usage variance, with no mix or yield in it', means: 'This is for a material that nothing can replace, when more or less of it is used.' },
    mix: { label: 'The mix variance', means: 'This shows that the materials were combined in other proportions than planned.' },
    yield: { label: 'The yield variance', means: 'This shows more or less output than the total input should have given.' },
  },
  ask: 'In which variance does this show most directly?',
  hints: ['Did the price change, the quantity, the proportions or the output?'],
  items: [
    item('A supplier withdrew the discount for large orders.', 'price', 'usage', 'The same quantity now costs more a kilogram.'),
    item('The buyer had to pay for air freight because an order was placed late.', 'price', 'usage', 'The landed price rose. The quantity used did not.'),
    item('A poor monsoon raised the market price of cotton.', 'price', 'mix', 'Only the price is different.'),
    item('A bicycle needs one frame. Twelve frames were bent by careless handling and were replaced.', 'usage', 'yield', 'More frames were used than the bicycles made, and nothing was mixed.'),
    item('A tailor cut the cloth badly and needed two more rolls for the same shirts.', 'usage', 'yield', 'One material was used beyond the standard. It is not a mix.'),
    item('Better training cut the breakage of glass panes in fitting windows.', 'usage', 'price', 'Fewer panes were used for the same windows.'),
    item('Wax was short, so a polish was made with less wax and more oil. The total weight and the output were as planned.', 'mix', 'yield', 'Only the proportions of the inputs changed.'),
    item('A feed mill put in more maize and less oil cake, because oil cake came late. As much feed came out as usual.', 'mix', 'price', 'One input took the place of another.'),
    item('To save money, a blender used more of the cheap tea and less of the fine tea in each chest.', 'mix', 'price', 'The proportions differ from the standard. The price of each tea did not change.'),
    item('The right ingredients went in, in the right proportions, but more was lost in boiling than normal.', 'yield', 'mix', 'The mix was right. The output fell short.'),
    item('A worn seal let part of a correctly mixed batch leak away.', 'yield', 'usage', 'Less output came from a correct mix of inputs.'),
    item('Closer control of heat gave 94 kg of paste from 100 kg of the usual mixture. The normal figure is 90 kg.', 'yield', 'mix', 'The same mixture gave more output than normal.'),
  ],
});

const LINKS: Fact[] = [
  fact('Mix and yield variances together make up the usage variance.', 'Mix and yield variances together make up the cost variance.', 'Between them they explain the whole difference in quantity. The cost variance holds the price variance too.'),
  fact('The mix variance is found on the total quantity actually used.', 'The mix variance is found on the total quantity the output should have needed.', 'Keeping the total the same leaves only the proportions to compare.'),
  fact('Using more of the cheapest material than planned makes the mix variance favourable.', 'Using more of the cheapest material than planned makes the mix variance adverse.', 'The same total then costs less at standard prices.'),
  fact('A cheap mix may cause an adverse yield variance.', 'A favourable mix variance shows that the yield will be favourable too.', 'Leaving out a costly material can spoil the output, so read the two together.'),
  fact('Mix and yield variances are valued at standard prices.', 'Mix and yield variances are valued at the prices paid.', 'The price variance already holds the effect of the prices paid.'),
  fact('If only one material is used, there is no mix variance.', 'If only one material is used, there is no usage variance.', 'One material can have no proportions, but its quantity can still differ.'),
  fact('If the normal loss occurs exactly, the yield variance is nil.', 'If the normal loss occurs, the yield variance is adverse.', 'The standard already allows for the normal loss.'),
  fact('The kilograms in the mix differences add up to nil.', 'The rupees in the mix differences add up to nil.', 'What is added of one material is taken from another, but their prices differ.'),
];
const links = statementsTemplate({
  id: 'C25.three-statements-mix-and-yield',
  conceptId: 'c7',
  difficulty: 'complex',
  about: 'the mix and yield variances',
  hints: ['Which total is kept the same in the mix variance?', 'What has the standard already allowed for?'],
  facts: LINKS,
});

const READING: Fact[] = [
  fact('A favourable price variance and an adverse usage variance may have one cause: cheaper material of poor quality.', 'A favourable price variance and an adverse usage variance cannot have the same cause.', 'Poor material costs less but leaves more waste.'),
  fact('The price variance taken at purchase reaches the buyer sooner than one taken on use.', 'The price variance taken on use reaches the buyer sooner than one taken at purchase.', 'Material may lie in stock for months before it is used.'),
  fact('If material is bought and used in equal quantities, both ways of taking the price variance agree.', 'The two ways of taking the price variance always give different amounts.', 'The price difference is the same, and so is the quantity.'),
  fact('The production manager should not be blamed for a rise in market prices.', 'The production manager should answer for every material variance.', 'Prices are not in that manager’s hands. Usage usually is.'),
  fact('Usage is valued at the standard price so that buying does not affect it.', 'Usage is valued at the price paid so that it shows the true loss.', 'Otherwise a change in price would show up in the usage variance.'),
  fact('An adverse usage variance may be due to the buyer.', 'An adverse usage variance is always due to the workers.', 'Material of poor quality gives more waste, however well it is worked.'),
  fact('The standard cost used in the cost variance is for the actual output.', 'The standard cost used in the cost variance is for the budgeted output.', 'It would make no sense to compare the cost of 900 units with the standard for 1,000.'),
  fact('If purchases are larger than use, the price variance at purchase plus the usage variance does not give the cost variance of the output.', 'The price variance at purchase plus the usage variance always gives the cost variance of the output.', 'A part of that price variance belongs to material still in stock.'),
];
const reading = statementsTemplate({
  id: 'C25.three-statements-price-and-usage',
  conceptId: 'c6',
  difficulty: 'complex',
  about: 'the material price and usage variances',
  hints: ['Could one decision move both variances?', 'Compare the quantity bought with the quantity used.'],
  facts: READING,
});

const chain = statementsTemplate({
  id: 'C25.three-statements-control',
  conceptId: 'c4',
  difficulty: 'complex',
  about: 'standard costing as a means of control',
  hints: ['Think of the cost of looking into a variance.', 'Would the statement still hold in a firm that changes its products often?'],
  facts: CONTROL,
});

const kindsTrue = tfTemplate({
  id: 'C25.tf-kinds-of-standard',
  conceptId: 'c2',
  difficulty: 'medium',
  hints: ['What does this kind of standard leave out, or keep the same?'],
  facts: [
    fact('An ideal standard nearly always gives adverse variances.', 'An ideal standard nearly always gives favourable variances.', 'It assumes perfect work, which real work cannot reach.'),
    fact('An attainable standard includes the losses that cannot be avoided.', 'An attainable standard includes all the losses of the past year.', 'It allows for normal loss only, and asks for efficient work.'),
    fact('A current standard may keep present waste out of sight.', 'A current standard brings present waste to light.', 'Present waste is built into it, so no variance appears.'),
    fact('A basic standard is of little use for judging this month’s work.', 'A basic standard is the best measure of this month’s work.', 'It is kept for years and soon no longer fits present prices and methods.'),
    fact('An attainable standard is the most useful kind for encouraging workers.', 'An ideal standard is the most useful kind for encouraging workers.', 'A target that can be met with effort is taken seriously.'),
    fact('An ideal standard can show how much is lost by all the imperfections of the work.', 'An ideal standard shows only the losses that could be avoided.', 'It allows for none, so avoidable and unavoidable losses both show as variances.'),
    fact('A basic standard shows the trend of cost over several years.', 'A basic standard is revised each year to follow prices.', 'It works as a trend line only because it stays the same.'),
    fact('A current standard is based on present conditions of work.', 'A current standard is based on perfect conditions of work.', 'It takes present waste and speed as they are.'),
  ],
});

export const wordTemplates: Template[] = [...[costKinds, kinds, settingTrue, controlTrue, compareTrue, causes, links, reading, chain].map(twoMarks), twoMarks(kindsTrue)];
