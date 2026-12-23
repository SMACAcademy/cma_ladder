/**
 * C12 word templates: capacity and rates (c1), bases (c2), machine hour rate (c3, c4), blanket and
 * departmental rates (c5), under- and over-absorption (c6, c7), and administrative, selling and
 * distribution overheads with reporting (c8). Every question comes from a bank of our own.
 */
import type { Template } from '../api';
import { twoMarks } from './C10.shared';
import { classifyTemplate, fact, factTemplate, item, statementsTemplate, tfTemplate, type Fact } from './costing.shared';

// ---------------------------------------------------------------- c1: capacity and the rate

const capacity = classifyTemplate({
  id: 'C12.name-the-capacity',
  conceptId: 'c1',
  difficulty: 'easy',
  cats: {
    installed: { label: 'Installed capacity', means: 'Installed capacity is the most the plant can produce, by the maker’s specifications or an expert study.' },
    practical: { label: 'Practical capacity', means: 'Practical capacity is installed capacity less the stoppages inside the plant that cannot be avoided, such as maintenance, set-up and holidays.' },
    normal: { label: 'Normal capacity', means: 'Normal capacity is the average achieved over several ordinary periods.' },
    abnormalIdle: { label: 'Abnormal idle capacity', means: 'Abnormal idle capacity is normal capacity less actual utilisation, when the actual is lower.' },
  },
  ask: 'What is this called in capacity determination?',
  conventions: ['Installed, practical and normal capacity have the meanings given in CAS 2 (Revised 2024).'],
  hints: ['Is it the most possible, the most after unavoidable stoppages, the average of ordinary years, or a part that was lost?'],
  items: [
    item('The maker’s plate says that the press can stamp 600 sheets an hour, day and night.', 'installed', 'practical', 'It is the most that the design allows, with no stoppage.'),
    item('Engineers test a new kiln and certify the most it can fire in a year.', 'installed', 'normal', 'An expert study of the maximum gives installed capacity.'),
    item('Output that three shifts could give if the line never stopped.', 'installed', 'practical', 'No allowance is made for any stoppage.'),
    item('The most the plant can do once holidays, planned servicing and changes of batch are allowed for.', 'practical', 'normal', 'Only unavoidable stoppages inside the plant have been taken off the maximum.'),
    item('Maximum output less the time that upkeep, set-ups and weekly offs must take, with orders assumed to be plentiful.', 'practical', 'installed', 'A shortage of orders is an outside cause, and practical capacity takes no account of it.'),
    item('The hours a machine could work in a year of 300 working days, after an hour a shift for cleaning and set-up.', 'practical', 'installed', 'The stoppages that come with the work itself have been deducted.'),
    item('The output a plant has reached on an average over four ordinary years.', 'normal', 'practical', 'It is an average of what was really achieved in ordinary conditions.'),
    item('The average output of the last five years, leaving out a year with a long lock-out.', 'normal', 'practical', 'Years upset by unusual events are left out of the average.'),
    item('The level on which CAS 3 absorbs fixed production overheads.', 'normal', 'installed', 'Using the usual level keeps the rate steady.'),
    item('Hours lost below the usual level in a strike that nobody expected.', 'abnormalIdle', 'normal', 'The plant ran below its usual level for an unusual reason.'),
    item('Normal output is 40,000 units; a shortage of orders kept it to 31,000. The missing 9,000 units.', 'abnormalIdle', 'normal', 'Actual output fell below the normal level.'),
    item('Output lost in three weeks without power, after a storm broke the lines.', 'abnormalIdle', 'practical', 'The stoppage was not one of the usual ones.'),
  ],
});

const RATE_FACTS: Fact[] = [
  fact('A predetermined rate rests on budgeted overheads and a budgeted base.', 'A predetermined rate rests on overheads and hours known at the year end.', 'It is fixed in advance, so that jobs can be costed as soon as they are done.'),
  fact('Fixed production overheads are absorbed on normal capacity.', 'Fixed production overheads are absorbed on installed capacity.', 'The usual level gives each unit a fair and steady share.'),
  fact('Variable production overheads are absorbed on actual production.', 'Variable production overheads are absorbed on normal capacity.', 'They arise with each unit that is really made.'),
  fact('An actual rate can be found only after the period is over.', 'An actual rate can be found before the period begins.', 'It needs the true cost and the true level of activity.'),
  fact('A low capacity level in the estimate gives a high overhead rate.', 'A low capacity level in the estimate gives a low overhead rate.', 'The same fixed cost is spread over fewer hours or units.'),
  fact('An actual rate moves from month to month with the output.', 'An actual rate stays the same whatever the output.', 'Fixed cost is shared by a different number of units each month.'),
  fact('Actual utilisation is usually shown as a percentage of installed capacity.', 'Actual utilisation is usually shown as a percentage of the budgeted sales.', 'It tells how much of what was installed is really used.'),
  fact('The cost of abnormal idle capacity is kept out of product cost.', 'The cost of abnormal idle capacity is added to product cost.', 'A strike does not make a product worth more.'),
  fact('Practical capacity is not reduced for a shortage of orders.', 'Practical capacity is reduced for a shortage of orders.', 'It allows only for unavoidable stoppages inside the plant, such as maintenance and set-up.'),
  fact('Idle capacity is installed capacity less actual utilisation.', 'Idle capacity is normal capacity less installed capacity.', 'It is then split: installed less normal is the normal part, and normal less actual the abnormal part.'),
  fact('Capacity may be stated in units, machine hours or labour hours.', 'Capacity may be stated only in rupees of sales.', 'Any measure of work that fits the plant will do.'),
  fact('A rate based on the sales expected next year looks at one year only.', 'A rate based on the sales expected next year looks at a cycle of years.', 'Normal capacity takes the longer view, over good and bad years.'),
];

const trueRate = factTemplate({
  id: 'C12.true-overhead-rates', conceptId: 'c1', difficulty: 'easy', about: 'overhead rates and capacity', facts: RATE_FACTS,
  hints: ['Is the rate set before or after the work? At what level of activity?'],
});

// ---------------------------------------------------------------- c2: bases

const bestBasis = classifyTemplate({
  id: 'C12.best-basis-of-absorption',
  conceptId: 'c2',
  difficulty: 'easy',
  cats: {
    machine: { label: 'Machine hours', means: 'Machine hours suit work in which machines cause most of the overheads.' },
    labour: { label: 'Direct labour hours', means: 'Labour hours suit work done mainly by hand, where overheads grow with time.' },
    units: { label: 'Units produced', means: 'A rate per unit is fair only where all the units are alike.' },
    material: { label: 'Direct material cost', means: 'Material cost suits work in which overheads really follow the material used.' },
  },
  ask: 'Which base is the most suitable for absorbing the production overheads?',
  hints: ['What makes the overheads of this place grow?'],
  items: [
    item('An automatic bottling line; power, repairs and depreciation are most of the overheads.', 'machine', 'labour', 'The overheads come from running the machines.'),
    item('A shop with costly computer-controlled cutters, watched by two people.', 'machine', 'labour', 'The machines, not the two people, cause the cost.'),
    item('A forge where jobs keep the presses busy for very different times.', 'machine', 'units', 'A job that holds the press longer should bear more.'),
    item('A plastics unit whose moulding machines run three shifts without operators.', 'machine', 'labour', 'There is hardly any labour to serve as a base.'),
    item('A workshop of hand embroiderers paid at different wage rates.', 'labour', 'machine', 'Overheads grow with the hours. A percentage of wages would load the work of better-paid hands.'),
    item('Assembly of furniture by hand, with simple tools.', 'labour', 'machine', 'The time of the workers is what the overheads follow.'),
    item('A garment repair shop where every piece needs a different time of handwork.', 'labour', 'units', 'Pieces differ in time, and the time is labour time.'),
    item('A kiln that makes bricks of a single size and nothing else.', 'units', 'machine', 'Every brick takes the same share of everything.'),
    item('A plant that fills only one kind of gas cylinder.', 'units', 'material', 'All the units are alike, so an equal share is fair.'),
    item('A mine that raises coal of one grade, costed per tonne.', 'units', 'labour', 'Each tonne is like the next.'),
    item('A jeweller’s vault and insurance; the cost rises with the gold used.', 'material', 'units', 'These overheads really follow the value of the material.'),
    item('Storage and handling of steel, the main overhead of a trader who only cuts bars to length.', 'material', 'labour', 'Handling and storage rise with the material passed through.'),
  ],
});

const BASE_FACTS: Fact[] = [
  fact('Time-based rates suit most overheads, as these grow with time.', 'Material-based rates suit most overheads, as these grow with prices.', 'Rent, salaries and depreciation all run with time.'),
  fact('A percentage of wages charges more to work done by highly paid workers.', 'A percentage of wages charges the same to all work of equal hours.', 'The charge follows the wage bill, not the hours.'),
  fact('A percentage of material cost changes with the price of the material.', 'A percentage of material cost stays fixed when the price of material changes.', 'A dearer metal takes more overhead though the work is the same.'),
  fact('A percentage of prime cost shares the weak points of wages and material.', 'A percentage of prime cost is the most accurate base of all.', 'It mixes two bases, neither of which measures time.'),
  fact('A labour hour rate needs records of the hours spent on each job.', 'A labour hour rate needs only the total of the wage bill.', 'Without the hours of each job there is nothing to multiply the rate by.'),
  fact('A rate per unit is fair only if the units are alike.', 'A rate per unit is fair for jobs of every size.', 'A large and a small job would bear the same overhead.'),
  fact('The base chosen should be the main cause of the overheads.', 'The base chosen should give the lowest cost for each job.', 'The aim is a true cost, not a small one.'),
  fact('A good rate is simple, steady and related to time.', 'A good rate changes with every bill that is received.', 'Costs of two periods could not be compared if the rate kept moving.'),
];

const trueBases = factTemplate({
  id: 'C12.true-bases-of-absorption', conceptId: 'c2', difficulty: 'medium', about: 'the bases of absorption', facts: BASE_FACTS,
  hints: ['Think of two jobs that differ only in the thing the base measures.'],
});

// ---------------------------------------------------------------- c3 and c4: the machine hour rate

const inTheRate = classifyTemplate({
  id: 'C12.place-in-machine-hour-rate',
  conceptId: 'c3',
  difficulty: 'easy',
  cats: {
    standing: { label: 'Standing charge', means: 'A standing charge stays the same however long the machine runs, and is spread over its hours.' },
    machine: { label: 'Machine expense', means: 'A machine expense comes from the machine itself: power, repairs, wear.' },
    operator: { label: 'Operator’s wages, in a comprehensive rate only', means: 'Only a comprehensive rate takes in the wages of the operator.' },
    out: { label: 'Left out of the rate', means: 'Finance costs, material of the job and abnormal costs are not in a machine hour rate.' },
  },
  ask: 'Where does it belong when the hourly rate of a machine is worked out?',
  conventions: ['Depreciation depends on the hours the machine runs.'],
  hints: ['Does it stay the same when the machine runs longer? Is it a normal cost of the machine at all?'],
  items: [
    item('The machine’s share of the factory rent.', 'standing', 'machine', 'Rent is the same whether the machine runs or not.'),
    item('A share of the salary of the supervisor of the shop.', 'standing', 'operator', 'It does not change with the hours of one machine.'),
    item('Lighting of the shop floor around the machine.', 'standing', 'machine', 'The lights are on for the shift, however long the machine runs.'),
    item('Yearly insurance of the machine.', 'standing', 'machine', 'The premium does not depend on the running hours.'),
    item('Electric power that turns the motor.', 'machine', 'standing', 'Power is used only while the machine runs.'),
    item('Regular repairs to worn parts.', 'machine', 'standing', 'Wear comes from running.'),
    item('Depreciation at so much for each running hour.', 'machine', 'standing', 'It arises with every hour the machine runs.'),
    item('Coolant used while the machine is cutting.', 'machine', 'out', 'It is used up as the machine runs.'),
    item('Pay of the worker who runs the machine all day.', 'operator', 'standing', 'An ordinary rate covers the machine alone; the wages are a direct cost of the job.'),
    item('Benefits paid to the machine’s operator along with wages.', 'operator', 'standing', 'They follow the operator’s wages into a comprehensive rate.'),
    item('Interest on the loan taken to buy the machine.', 'out', 'standing', 'It is a finance cost. How the machine was paid for does not change its working cost.'),
    item('Steel bars that the machine turns into bolts.', 'out', 'machine', 'That is direct material of the job.'),
    item('Heavy repairs after the machine was damaged in a fire.', 'out', 'machine', 'It is an abnormal cost and goes to the Costing Profit and Loss Account.'),
  ],
});

const SETUP_FACTS: Fact[] = [
  fact('A comprehensive machine hour rate includes the operator’s wages.', 'A comprehensive machine hour rate includes the material of the job.', 'It then covers the machine and the person who runs it.'),
  fact('A composite rate adds shares of rent, lighting and supervision to machine costs.', 'A composite rate leaves out shares of rent, lighting and supervision.', 'It brings in costs of the shop that do not come from the machine itself.'),
  fact('A group rate may be used for several machines that are alike.', 'A group rate may be used only when the machines are all different.', 'Like machines cost alike to run, so one rate is fair.'),
  fact('Power is normally charged only for hours in which the machine runs.', 'Power is normally charged for every hour, running or not.', 'A machine that is being set up draws hardly any.'),
  fact('An operator who minds two machines costs each of them half an hour’s wage.', 'An operator who minds two machines costs each of them a full hour’s wage.', 'The wage is paid once and shared by the machines minded.'),
  fact('A separate set-up rate shows what a change of job costs.', 'A separate set-up rate is needed when the machine makes one product only.', 'Many small jobs mean many set-ups, and they should bear that cost.'),
  fact('Hours of planned maintenance are not effective machine hours.', 'Hours of planned maintenance are counted as effective machine hours.', 'No job can use the machine at that time.'),
  fact('With more effective hours, the standing charge for an hour falls.', 'With more effective hours, the standing charge for an hour rises.', 'The same yearly amount is spread over more hours.'),
  fact('If set-up is unproductive, its hours are left out of the divisor.', 'If set-up is unproductive, its hours are added to the divisor.', 'Running hours alone must then recover the whole cost.'),
];

const trueSetup = factTemplate({
  id: 'C12.true-comprehensive-rate', conceptId: 'c4', difficulty: 'medium', about: 'machine hour rates and set-up time', facts: SETUP_FACTS,
  hints: ['Ask which hours a job can use, and what is spent in them.'],
});

// ---------------------------------------------------------------- c5: blanket and departmental rates

const BLANKET_FACTS: Fact[] = [
  fact('A blanket rate is one rate for the whole factory.', 'A blanket rate is a separate rate for each machine.', 'It takes no notice of the differences between departments.'),
  fact('A blanket rate may do where every job spends similar time in every department.', 'A blanket rate may do where jobs differ widely in their use of departments.', 'If all jobs use the departments alike, one rate gives the same result.'),
  fact('Departmental rates can use a different base in each department.', 'Departmental rates must use the same base in every department.', 'Machine hours may suit one shop and labour hours the next.'),
  fact('A blanket rate undercharges jobs that spend most time in costly departments.', 'A blanket rate overcharges jobs that spend most time in costly departments.', 'The one rate is an average, below the true rate of the costly department.'),
  fact('Departmental rates help managers to control the cost of each department.', 'A blanket rate helps managers to control the cost of each department.', 'Each head answers for what the department spent and recovered.'),
  fact('A blanket rate is quicker to work out than departmental rates.', 'A blanket rate takes more work than departmental rates.', 'There is one division, and no need to distribute overheads.'),
  fact('Multiple rates may be set for departments, cost centres or product lines.', 'Multiple rates may be set only for service departments.', 'They are set wherever costs differ enough to matter.'),
  fact('Wrong product costs from a blanket rate can lead to wrong prices.', 'A blanket rate has no effect on the prices that are quoted.', 'Some jobs look cheaper than they are, and others dearer.'),
];

const trueBlanket = factTemplate({
  id: 'C12.true-blanket-and-departmental', conceptId: 'c5', difficulty: 'medium', about: 'blanket and departmental rates', facts: BLANKET_FACTS,
  hints: ['A blanket rate is an average. Who gains and who loses by an average?'],
});

// ---------------------------------------------------------------- c6: under- and over-absorption

const underOrOver = classifyTemplate({
  id: 'C12.under-or-over-from-the-cause',
  conceptId: 'c6',
  difficulty: 'easy',
  cats: {
    under: { label: 'Under-absorption', means: 'Under-absorption means that less was charged to products than was spent.' },
    over: { label: 'Over-absorption', means: 'Over-absorption means that more was charged to products than was spent.' },
    none: { label: 'Neither of the two', means: 'What was charged equals what was spent when nothing differs from the estimate.' },
    unknown: { label: 'It cannot be told from this', means: 'When the two changes pull in opposite directions, the amounts are needed.' },
  },
  ask: 'A predetermined rate per machine hour is in use. What does this lead to?',
  conventions: ['Anything that is not mentioned was exactly as estimated.', 'All the overheads are fixed in amount unless a change is stated.'],
  hints: ['Compare: overheads charged = rate × actual hours. Overheads spent = actual amount.'],
  items: [
    item('Fewer machine hours were worked than estimated.', 'under', 'over', 'Fewer hours carry the rate, while the cost stays the same.'),
    item('Overheads cost more than estimated.', 'under', 'over', 'The rate was fixed on a lower amount.'),
    item('A strike closed the shop for ten days.', 'under', 'none', 'Hours were lost, and the overheads of those days were charged to no job.'),
    item('A breakdown cut the hours, and repairs raised the overheads.', 'under', 'unknown', 'Both changes work in the same direction.'),
    item('Orders poured in and more machine hours were worked than estimated.', 'over', 'under', 'More hours carried the rate, while the cost stayed the same.'),
    item('The rent of the factory was lowered during the year.', 'over', 'under', 'Less was spent than the rate was built on.'),
    item('More hours were worked than estimated, and less was spent.', 'over', 'unknown', 'Both changes work in the same direction.'),
    item('The hours were as estimated, and so was the amount spent.', 'none', 'over', 'The rate multiplied by the hours gives just what was spent.'),
    item('Overheads and hours were each 5% above the estimate.', 'none', 'unknown', 'Charged and spent both rise by 5%.'),
    item('More hours were worked than estimated, and more was spent.', 'unknown', 'over', 'One raises the amount charged and the other the amount spent.'),
    item('Fewer hours were worked than estimated, and less was spent.', 'unknown', 'under', 'The two changes pull in opposite directions.'),
  ],
});

// ---------------------------------------------------------------- c7: treatment

const treatment = classifyTemplate({
  id: 'C12.treatment-of-the-difference',
  conceptId: 'c7',
  difficulty: 'medium',
  cats: {
    rate: { label: 'Supplementary rate', means: 'A supplementary rate shares a large normal difference among goods sold, finished stock and work in progress.' },
    profit: { label: 'Costing Profit and Loss Account', means: 'The Costing Profit and Loss Account takes small differences and all those with abnormal causes.' },
    carry: { label: 'Carry forward in a reserve or suspense account', means: 'Carrying forward suits a difference within the year that later months are expected to cancel.' },
    none: { label: 'No adjustment is needed', means: 'No adjustment is needed when overheads charged and spent are equal.' },
  },
  ask: 'Which treatment fits best?',
  hints: ['Is the cause normal? Is the amount large? Is the year over?'],
  items: [
    item('At the year end a wrong estimate has left overheads 20% under-absorbed. A third of the output is still in stock.', 'rate', 'profit', 'The amount is large and normal, and stocks should bear their share.'),
    item('Overheads were heavily over-absorbed because hours were underestimated. Much of the output is unsold at the year end.', 'rate', 'profit', 'A negative rate brings the cost of stock and of goods sold back to normal.'),
    item('The price of power rose for good, the rate was not changed, and the shortfall is large at the year end.', 'rate', 'carry', 'The cost is a normal one, so it belongs to the products of the year.'),
    item('Under-absorption of ₹ 900 at the year end, on overheads of ₹ 24 lakh.', 'profit', 'rate', 'So small an amount is not worth sharing out.'),
    item('Under-absorption caused by a long lock-out.', 'profit', 'rate', 'The cause is abnormal, so product cost must not carry it.'),
    item('Overheads left unabsorbed because bad planning kept half the machines idle.', 'profit', 'rate', 'Avoidable idleness is a loss, not a cost of the goods.'),
    item('A flood stopped work in the last month of the year, and overheads of that month were not absorbed.', 'profit', 'carry', 'An abnormal loss is written off in the year in which it happens.'),
    item('A maker of coolers absorbs too little in winter; the summer months of the same year make up for it.', 'carry', 'profit', 'The difference is seasonal and will cancel before the year ends.'),
    item('At the end of May overheads are slightly over-absorbed. The pattern of the year makes this usual.', 'carry', 'rate', 'It is expected to cancel within the year.'),
    item('In a new plant the first quarter of the year is under-absorbed, as budgeted; the later quarters will more than cover it.', 'carry', 'profit', 'The later months of the same year are planned to cancel it.'),
    item('Overheads absorbed were ₹ 8,40,000 and those incurred ₹ 8,40,000, though the hours differed from the budget.', 'none', 'profit', 'Nothing is left over: the two amounts are equal.'),
    item('Both the hours and the overheads came out exactly as estimated.', 'none', 'carry', 'The amount charged equals the amount spent.'),
  ],
});

const TREAT_FACTS: Fact[] = [
  fact('Under-absorption makes the profit in the cost accounts too high until adjusted.', 'Under-absorption makes the profit in the cost accounts too low until adjusted.', 'Products were charged with less than was spent.'),
  fact('A positive supplementary rate corrects under-absorption.', 'A positive supplementary rate corrects over-absorption.', 'It adds to the cost of products what the first rate left out.'),
  fact('A supplementary rate adjusts stock as well as goods sold.', 'A supplementary rate adjusts goods sold only.', 'Part of the overheads is in goods that have not been sold yet.'),
  fact('Under-absorption with an abnormal cause goes to the Costing Profit and Loss Account.', 'Under-absorption with an abnormal cause goes into a supplementary rate.', 'Goods are not worth more because of a strike.'),
  fact('Carrying a balance into the next year mixes the costs of two years.', 'Carrying a balance into the next year keeps the costs of each year apart.', 'Next year’s products would bear the overheads of this year.'),
  fact('Cost statements show under- or over-absorption in the reconciliation.', 'Cost statements hide under- or over-absorption in the cost of material.', 'The reader can then see why cost and financial results differ.'),
  fact('The absorbed amount is the rate multiplied by the actual base.', 'The absorbed amount is the rate multiplied by the budgeted base.', 'Products are charged for the hours really worked on them.'),
  fact('An Overheads Adjustment Account may collect the differences first.', 'An Overheads Adjustment Account collects the sales of the period.', 'Its net balance then goes to the Costing Profit and Loss Account.'),
  fact('Unabsorbed fixed overheads of abnormal idle capacity are not product cost.', 'Unabsorbed fixed overheads of abnormal idle capacity are part of product cost.', 'Products bear fixed overheads at the rate for normal capacity.'),
];

const threeTreat = statementsTemplate({
  id: 'C12.three-statements-treatment', conceptId: 'c7', difficulty: 'complex', about: 'overheads that are under- or over-absorbed', facts: TREAT_FACTS,
  hints: ['Ask what the products were charged with, and what they should have been charged with.'],
});

const threeRates = statementsTemplate({
  id: 'C12.three-statements-rates', conceptId: 'c5', difficulty: 'complex', about: 'absorbing production overheads', facts: [...RATE_FACTS, ...BASE_FACTS, ...BLANKET_FACTS],
  hints: ['Take each alone: which cost, which base, which level of activity?'],
});

// ---------------------------------------------------------------- c8: administration, selling and distribution; reporting

const sellingBasis = classifyTemplate({
  id: 'C12.basis-for-selling-costs',
  conceptId: 'c8',
  difficulty: 'medium',
  cats: {
    direct: { label: 'Charge it to one product', means: 'A cost spent for one product alone is charged to that product.' },
    value: { label: 'Share it on sales value', means: 'Sales value suits general selling costs that help all the products.' },
    weight: { label: 'Share it on weight or volume moved', means: 'Weight or volume suits costs of storing and carrying goods.' },
    orders: { label: 'Share it on the number of orders', means: 'The number of orders suits costs that arise with each order, large or small.' },
  },
  ask: 'The firm sells several products. How is this cost best charged to them?',
  hints: ['What makes the cost larger: one product, more sales, heavier goods or more orders?'],
  items: [
    item('A film that advertises only the new cooker.', 'direct', 'value', 'One product caused the whole cost.'),
    item('Commission paid for the sale of water heaters alone.', 'direct', 'value', 'It can be traced to the heaters.'),
    item('Free repairs in the warranty period of the washing machine.', 'direct', 'orders', 'Only this product carries the warranty.'),
    item('Advertising of the brand name on city buses.', 'value', 'orders', 'All the products gain, roughly as they sell.'),
    item('Sponsorship of a cricket team in the firm’s name.', 'value', 'direct', 'No product is named, so all share it as they sell.'),
    item('Rent of a showroom in which all the products are on display.', 'value', 'weight', 'It serves the sale of every product.'),
    item('Freight paid to a carrier by the tonne.', 'weight', 'value', 'The carrier charges by weight.'),
    item('Rent of a warehouse for finished goods, let by the space filled.', 'weight', 'value', 'Bulky goods take more space.'),
    item('Diesel for the delivery trucks.', 'weight', 'orders', 'Heavier loads take more trips and more fuel.'),
    item('Salaries of clerks who enter orders and make out invoices.', 'orders', 'value', 'A small order takes as much time to enter as a large one.'),
    item('Bank charges at a fixed sum for each invoice collected.', 'orders', 'value', 'The charge arises once for every invoice.'),
    item('Stationery used for order forms and delivery notes.', 'orders', 'weight', 'Each order needs one set of papers.'),
  ],
});

const REPORT_FACTS: Fact[] = [
  fact('Selling and distribution overheads are left out of the value of stock.', 'Selling and distribution overheads are added to the value of stock.', 'They arise when goods are sold, not when they are made.'),
  fact('Penalties and demurrage are not selling and distribution overheads.', 'Penalties and demurrage are part of distribution overheads.', 'They come from faults and delays, not from normal selling.'),
  fact('Administrative overheads leave out production, marketing and finance costs.', 'Administrative overheads take in production, marketing and finance costs.', 'They are the cost of general management alone.'),
  fact('“Marketing overheads” is another name for selling and distribution overheads.', '“Marketing overheads” is another name for all overheads of the head office.', 'The cost statement may use either name.'),
  fact('Production, administrative and selling overheads are shown as separate heads.', 'Production, administrative and selling overheads are shown as one amount.', 'The reader needs to see what each function costs.'),
  fact('A cost statement states the basis on which overheads were assigned.', 'A cost statement keeps the basis of assigning overheads secret.', 'Without the basis the figures cannot be judged or compared.'),
  fact('Grants received for overheads are deducted, and the fact is disclosed.', 'Grants received for overheads are shown as sales, with no note.', 'Only the net cost is borne, and the reader should know why.'),
  fact('Abnormal cost kept out of overheads is disclosed, when material.', 'Abnormal cost kept out of overheads is never mentioned.', 'The reader can then see what the usual cost would hide.'),
  fact('Overheads for related parties and in foreign exchange are disclosed.', 'Overheads for related parties are disclosed only to those parties.', 'Such dealings may be on special terms, so the reader is told of them.'),
];

const trueReport = factTemplate({
  id: 'C12.true-other-overheads-and-reporting', conceptId: 'c8', difficulty: 'medium', about: 'administrative, selling and distribution overheads and their reporting', facts: REPORT_FACTS,
  hints: ['Think of what a reader of the cost statement needs to know.'],
});

const tfAbsorption = tfTemplate({
  id: 'C12.tf-absorption', conceptId: 'c6', difficulty: 'medium', facts: [...TREAT_FACTS, ...RATE_FACTS.slice(0, 6)],
  hints: ['Charged = rate × actual base. Compare it with what was spent.'],
});

export const wordTemplates: Template[] = [
  ...[capacity, trueRate, bestBasis, trueBases, inTheRate, trueSetup, trueBlanket, underOrOver, treatment, threeTreat, threeRates, sellingBasis, trueReport].map((t) => twoMarks(t)),
  tfAbsorption,
];
