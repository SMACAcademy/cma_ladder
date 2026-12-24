/** T21 word templates: production against productivity, whose productivity it is, index numbers, and ways to raise it. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, type Fact, type Item, type Scene } from '../C/costing.shared';
import { twoMarks } from './T28.shared';

type Way = 'both' | 'more' | 'better' | 'worse';
const moves = classifyTemplate<Way>({
  id: 'T21.production-or-productivity',
  conceptId: 'c1',
  difficulty: 'easy',
  cats: {
    both: { label: 'Both have risen', means: 'This needs a higher output and more output for each hour.' },
    more: { label: 'Production up, productivity down', means: 'This needs a higher output but less output for each hour.' },
    better: { label: 'Production down, productivity up', means: 'This needs a lower output but more output for each hour.' },
    worse: { label: 'Both have fallen', means: 'This needs a lower output and less output for each hour.' },
  },
  ask: 'What has happened to production and to labour productivity?',
  hints: ['Divide the output by the hours, before and after.'],
  items: [
    item('A tailoring shop sewed 500 shirts in 250 hours last month. This month it sewed 660 shirts in 300 hours.', 'both', 'more', '500 ÷ 250 = 2 shirts an hour, and 660 ÷ 300 = 2.2.'),
    item('A bakery made 800 loaves in 100 hours. With a new oven, it makes 900 loaves in the same 100 hours.', 'both', 'better', 'The hours are the same and the output is higher, so both rise: from 8 to 9 loaves an hour.'),
    item('A workshop repaired 60 pumps in 240 hours in April, and 72 pumps in 240 hours in May.', 'both', 'more', '60 ÷ 240 = 0.25 and 72 ÷ 240 = 0.3 pumps an hour.'),
    item('A call centre answered 3,000 calls in 200 hours. After a course, it answered 4,000 calls in 250 hours.', 'both', 'more', '3,000 ÷ 200 = 15 calls an hour, and 4,000 ÷ 250 = 16.'),
    item('A potter’s firm made 1,000 bowls in 200 hours. It hired helpers and made 1,200 bowls in 300 hours.', 'more', 'both', '1,000 ÷ 200 = 5 bowls an hour, but 1,200 ÷ 300 = only 4.'),
    item('A sweet shop packed 900 boxes in 90 hours. In the festival week it packed 1,500 boxes in 200 hours.', 'more', 'both', '10 boxes an hour fell to 7.5.'),
    item('A brick yard made 40,000 bricks with 20 workers. Now it makes 45,000 bricks with 25 workers who work the same hours.', 'more', 'both', '2,000 bricks for each worker fell to 1,800.'),
    item('A farm picked 600 crates of mangoes in 150 hours, and with new pickers 800 crates in 250 hours.', 'more', 'both', '4 crates an hour fell to 3.2.'),
    item('Demand for school bags fell. A firm sewed 400 bags in 160 hours in place of 600 bags in 300 hours.', 'better', 'worse', '600 ÷ 300 = 2 bags an hour, and 400 ÷ 160 = 2.5.'),
    item('A printer took fewer orders and gave up its slowest work: 9,000 sheets in 60 hours in place of 12,000 in 100 hours.', 'better', 'worse', '12,000 ÷ 100 = 120 sheets an hour, and 9,000 ÷ 60 = 150.'),
    item('A garage serviced 90 cars in 180 hours. In the rains it serviced 60 cars in 100 hours.', 'better', 'worse', '0.5 cars an hour rose to 0.6.'),
    item('A dairy cut one shift. It now fills 14,000 bottles in 70 hours. Before, it filled 18,000 bottles in 100 hours.', 'better', 'worse', '180 bottles an hour rose to 200.'),
    item('A mill wove 5,000 metres in 250 hours. After many power cuts it wove 3,600 metres in 240 hours.', 'worse', 'better', '20 metres an hour fell to 15.'),
    item('A shoe factory kept all its 40 workers although orders fell from 2,000 to 1,600 pairs a week.', 'worse', 'better', '50 pairs for each worker fell to 40.'),
    item('A foundry cast 480 wheels in 160 hours. With poor sand it cast 400 good wheels in 160 hours.', 'worse', 'better', '3 good wheels an hour fell to 2.5.'),
    item('A post office sorted 24,000 letters in 80 hours. With half the staff new to the work, it sorted 18,000 in 75 hours.', 'worse', 'more', '300 letters an hour fell to 240.'),
  ],
});

type In = 'labour' | 'material' | 'capital' | 'energy';
const INPUTS: Item<In>[] = [
  item('Shirts sewn for each hour that a tailor works.', 'labour', 'capital', 'Below the line stands an hour of a person.'),
  item('Value of sales for each person employed.', 'labour', 'capital', 'The people employed stand below the line.'),
  item('Letters carried in a day by each postman or postwoman.', 'labour', 'energy', 'The output is related to the people who do the work.'),
  item('Patients looked after for each hour of a nurse.', 'labour', 'material', 'A service is an output too. The input is an hour of work.'),
  item('Kilograms of sugar from a tonne of cane.', 'material', 'energy', 'The cane is the raw material.'),
  item('Shirts cut from a hundred metres of cloth.', 'material', 'labour', 'The cloth stands below the line.'),
  item('Loaves of bread from a sack of flour.', 'material', 'energy', 'Flour is the material of the bread.'),
  item('Good castings from a tonne of molten metal.', 'material', 'capital', 'The metal is used up in the product. Poor castings lower the figure.'),
  item('Value of output for each rupee invested in machines and buildings.', 'capital', 'material', 'Machines and buildings are the capital.'),
  item('Kilometres that a bus firm sells for each bus it owns.', 'capital', 'energy', 'The buses are what the firm has invested in.'),
  item('Hospital days sold for each bed.', 'capital', 'labour', 'The beds, with their rooms, are the capital of the hospital.'),
  item('Metres of cloth woven for each loom in a month.', 'capital', 'labour', 'The loom is the machine, not the weaver.'),
  item('Tonnes of cement for each unit of electricity.', 'energy', 'capital', 'Electricity is the input that is measured.'),
  item('Bricks burnt for each tonne of coal.', 'energy', 'material', 'The coal heats the kiln. It does not become a part of the brick.'),
  item('Tonnes carried over a kilometre for each litre of diesel.', 'energy', 'capital', 'Diesel moves the truck.'),
  item('Meals cooked for each cylinder of gas.', 'energy', 'material', 'Gas gives heat. The material would be rice and vegetables.'),
];
const inputs = classifyTemplate<In>({
  id: 'T21.whose-productivity',
  conceptId: 'c2',
  difficulty: 'easy',
  cats: {
    labour: { label: 'Labour productivity', means: 'This relates output to people or to their hours.' },
    material: { label: 'Material productivity', means: 'This relates output to the material that goes into it.' },
    capital: { label: 'Capital productivity', means: 'This relates output to machines, buildings or money invested.' },
    energy: { label: 'Energy productivity', means: 'This relates output to electricity, coal, gas or fuel.' },
  },
  ask: 'Which productivity does this figure measure?',
  hints: ['Which input stands below the line?'],
  items: INPUTS,
});

const BASIC: Fact[] = [
  fact('Productivity is output divided by the input used for it.', 'Productivity is the total output of a period.', 'The total output is production. Productivity relates it to what was used.'),
  fact('Production can rise while productivity falls.', 'If production rises, productivity rises too.', 'This happens if the input rises faster than the output.'),
  fact('Productivity rises if the same output is made with less input.', 'Productivity rises only if more is produced.', 'The ratio also rises when the lower figure gets smaller.'),
  fact('Services have a productivity too.', 'Only goods from a factory have a productivity.', 'Patients for each nurse hour or calls for each hour are examples.'),
  fact('Higher productivity makes room for higher pay without dearer goods.', 'Higher productivity must lead to dearer goods.', 'If a worker makes more in an hour, the labour cost of a piece falls.'),
  fact('Only good pieces should count as output.', 'Rejected pieces count as output, as work was spent on them.', 'Pieces that nobody can use are waste of material and time.'),
  fact('To raise productivity means to work better, not just harder.', 'To raise productivity means to make people work faster and longer.', 'Better methods, tools and planning often raise output with less effort.'),
  fact('Longer hours can raise production and lower output for each hour.', 'Longer hours raise output for each hour.', 'Tired people work more slowly and make more mistakes.'),
  fact('A high labour productivity may come from good machines.', 'A high labour productivity proves that people work hard.', 'The ratio says how much comes out for an hour, not why.'),
  fact('Productivity of different firms can be compared if output and input are counted alike.', 'Any two productivity figures can be compared, whatever they contain.', 'If one firm counts office staff and the other does not, the comparison misleads.'),
  fact('Idle machines lower the productivity of capital.', 'Idle machines leave the productivity of capital unchanged.', 'The machines stay in the lower figure, but the output falls.'),
  fact('Input per unit of output is the same measure turned upside down.', 'Input per unit of output has nothing to do with productivity.', 'Half an hour for a shirt is the same as two shirts an hour.'),
];

const INDEX: Fact[] = [
  fact('In the base year the index is 100.', 'In the base year the index is 0.', 'The base year is compared with itself.'),
  fact('An index of 112 means that productivity is 12% above the base year.', 'An index of 112 means that productivity is 12 times that of the base year.', '112 ÷ 100 = 1.12.'),
  fact('An index of 90 means that productivity is below that of the base year.', 'An index of 90 means that productivity rose by 90%.', 'Below 100 means a fall, here by 10%.'),
  fact('If the index goes from 120 to 126, productivity rises by 5% in this time.', 'If the index goes from 120 to 126, productivity rises by 6% in this time.', '6 points on 120 are 5%.'),
  fact('Outputs of different years should be valued at the same prices.', 'Outputs of each year should be valued at the prices of that year.', 'Otherwise dearer goods look like higher productivity.'),
  fact('If sales in rupees rise only because of higher prices, productivity has not risen.', 'If sales in rupees rise, productivity has risen.', 'The same goods sold for more money are no more output.'),
  fact('The base year should be a normal year.', 'The base year should be the worst year on record.', 'Compared with a very bad year, every later year looks good.'),
  fact('A fall from 20 to 16 units an hour is a fall of 20%.', 'A fall from 20 to 16 units an hour is a fall of 25%.', 'The fall is measured against the old figure: 4 ÷ 20.'),
  fact('An index for labour can rise while the one for material falls.', 'All productivity indices of a firm move together.', 'Hasty work may save hours and waste material.'),
  fact('To index several products together, each is given a weight, such as its price in the base year.', 'To index several products together, their pieces are simply added up.', 'A bicycle and a bell are not the same amount of output.'),
  fact('An index shows that something has changed, but not why.', 'An index shows the reason for each change.', 'The cause must be looked for in the works.'),
  fact('If output and hours both rise by 10%, the index of labour productivity does not change.', 'If output and hours both rise by 10%, the index of labour productivity rises by 10%.', '1.1 ÷ 1.1 = 1.'),
];

const TOGETHER: Fact[] = [
  fact('Total productivity relates the output to all inputs together.', 'Total productivity is the sum of the productivities of all inputs.', 'The inputs are added up in rupees and stand below the line.'),
  fact('To add up different inputs, they must be put in one unit, such as rupees.', 'Hours, kilograms and litres can be added up as they are.', 'Three hours and two kilograms do not make five of anything.'),
  fact('A robot can raise labour productivity and lower the productivity of capital.', 'A robot raises the productivity of labour and of capital in every case.', 'Fewer hours are needed, but much more money is invested.'),
  fact('Value added is output less what was bought from others.', 'Value added is output less the wages that were paid.', 'Material and services come from others. Wages are paid out of the value added.'),
  fact('Value added for each rupee of wages can fall although more is made in each hour.', 'Value added for each rupee of wages rises whenever more is made in each hour.', 'Dearer material or higher pay can take away the gain.'),
  fact('A single ratio, such as output for each hour, can mislead.', 'Output for each hour says all about how well a firm uses its means.', 'The gain may be paid for with more machines, fuel or waste.'),
  fact('A firm that buys parts ready made raises its output for each hour, but not always its value added.', 'A firm that buys parts ready made raises its value added.', 'The work moves to the supplier, and its price is taken off the value added.'),
  fact('Profit ÷ capital employed is influenced by prices as well as by productivity.', 'Profit ÷ capital employed depends only on how much is produced.', 'A higher selling price raises it without any better use of the means.'),
  fact('Conversion cost is the cost of turning material into goods, mainly wages and overhead.', 'Conversion cost is the cost of the material alone.', 'Value added ÷ conversion cost shows what the firm gets out of its own work.'),
  fact('The input with the largest share of cost deserves a close look.', 'All inputs deserve the same attention, whatever they cost.', '2% less material may save more than 10% less electricity.'),
  fact('An outlay on training is an input now and may raise output later.', 'An outlay on training raises the productivity of the same month.', 'At first, hours and money are spent. The gain comes over time.'),
  fact('If output rises by 20% and all inputs together by 25%, total productivity falls.', 'If output rises by 20% and all inputs together by 25%, total productivity rises.', '1.20 ÷ 1.25 = 0.96, a fall of 4%.'),
];

const RAISE: Fact[] = [
  fact('The first step to higher productivity is to measure it.', 'Productivity can only be raised once measuring is given up.', 'Without a figure, nobody can tell whether a change has helped.'),
  fact('Work on the bottleneck raises the output of the whole.', 'Work on any step raises the output of the whole.', 'A faster step before or after the bottleneck only waits longer.'),
  fact('Workers often know best what wastes their time.', 'Only engineers can find out what wastes time.', 'Good ideas come from those who do the work each day.'),
  fact('Goals for higher productivity should be demanding but within reach.', 'Goals for higher productivity should be out of reach, so that nobody rests.', 'A goal that nobody can reach is soon ignored.'),
  fact('Safe and well lit workplaces raise productivity.', 'Money for safety and light lowers productivity.', 'Accidents, mistakes and tired eyes cost hours.'),
  fact('Good maintenance raises the productivity of capital.', 'Maintenance is only a cost and does nothing for productivity.', 'Each hour of a breakdown is an hour without output.'),
  fact('If workers fear for their jobs, they will hardly help to raise productivity.', 'Fear of losing a job is the best way to higher productivity.', 'Who would suggest a way to save one’s own post?'),
  fact('Fewer rejects raise the productivity of labour and of material.', 'Fewer rejects help the material, but not the labour.', 'Work on a piece that is thrown away is lost as well.'),
  fact('Productivity also depends on roads, power supply, taxes and law.', 'Productivity depends only on what the firm itself does.', 'Trucks that wait and power cuts cost output in the best works.'),
  fact('A firm can learn from others who do the same work better.', 'What others do is of no use, as all firms differ.', 'To compare oneself with the best shows what is possible.'),
  fact('A gain should be shared with those who made it possible.', 'A gain should be kept quiet, so that nobody asks for a share.', 'A share in the gain keeps people willing to look for the next one.'),
  fact('Good managers can get more out of the same people and machines.', 'With modern machines, it does not matter how a firm is managed.', 'Planning, clear goals and trust decide how well the means are used.'),
];

const HELP: Scene[] = [
  { stem: 'In a furniture works, carpenters wait an hour a day for wood from the store. What raises labour productivity at the lowest cost?', correct: 'Bring the wood for each job to the bench in time', wrong: [err('Pay for one hour of overtime each day', 'Replaced lost time by dear time.', 'Output for each paid hour would not rise.', true), err('Buy faster saws for all the carpenters', 'Looked at the machines.', 'The saws are not what the carpenters wait for.'), err('Tell the carpenters to work faster in the other hours', 'Asked for effort in place of order.', 'The lost hour is a matter of planning.')], why: 'Waiting is paid time without output. Better supply costs little and gives back an eighth of the day.' },
  { stem: 'A tile works throws away 12% of its tiles after firing. Which productivity rises if this falls to 4%?', correct: 'That of labour, of material and of energy', wrong: [err('Only that of material, as clay is saved', 'Counted the clay alone.', 'Work and heat went into the broken tiles as well.', true), err('Only that of labour, as fewer tiles are made', 'Mixed up two effects.', 'More good tiles come from the same work, the same clay and the same heat.'), err('None of them, as just as many tiles are fired', 'Counted fired tiles as output.', 'Only good tiles are output.')], why: 'The output of good tiles rises, while all inputs stay as they are.' },
  { stem: 'A packing line has four steps. The third is the slowest and limits the line to 200 boxes an hour. Where should a new machine go?', correct: 'To the third step, as it limits the whole line', wrong: [err('To the first step, as all boxes pass it first', 'Took the first for the slowest.', 'More boxes would only pile up before the third step.', true), err('To the last step, as it decides what leaves the line', 'Looked at the end.', 'The last step can pass on only what the third delivers.'), err('To the step with the oldest machine', 'Went by age.', 'An old machine that is fast enough does no harm.')], why: 'The slowest step sets the output of the line.' },
  { stem: 'A garment firm sees that new sewers need three months to reach full speed, and that half of them leave within a year. What would help most?', correct: 'Find out why they leave, and keep more of them', wrong: [err('Hire more new sewers than are needed', 'Raised the number of beginners.', 'More beginners lower the output for each hour.', true), err('Shorten the training to a single week', 'Saved on the training.', 'The sewers would reach full speed even later.'), err('Pay new sewers less until they are fast', 'Gave them one more reason to leave.', 'Fewer would then stay to the end of the three months.')], why: 'Each sewer who leaves takes three months of learning along.' },
  { stem: 'Two departments share one printer. People walk 80 metres and queue for each sheet. Which change is a gain in productivity?', correct: 'A second small printer near the desks, if it costs less than the walks', wrong: [err('A larger printer in the same place', 'Kept the walk.', 'The queue may be shorter, but the 80 metres remain.', true), err('A rule that nobody may print more than once a day', 'Forbade the work.', 'Some work needs a sheet at once.'), err('A list on which each walk is written down', 'Measured without a change.', 'Writing it down costs even more time.')], why: 'Paid time spent on walking is an input without output. The new printer is an input too, so both are compared.' },
  { stem: 'A manager wants more output for each hour and puts up a board: “Work faster!” After a month nothing has changed. What was missing?', correct: 'A look at what holds the work up', wrong: [err('A larger board with stronger words', 'Tried more of the same.', 'Words do not remove obstacles.', true), err('A fine for each slow worker', 'Blamed the people.', 'Most delays come from methods, tools and supply.'), err('A promise that the board stays for a year', 'Took time for a cause.', 'What did not help in a month will hardly help in a year.')], why: 'Measure, look for the largest loss of time, change the method, and measure again.' },
  { stem: 'A cooling plant uses as much electricity at half load as at full load. How can its energy productivity be raised?', correct: 'Run it full for fewer hours, not half empty all day', wrong: [err('Run it for more hours at half load', 'Raised the hours and not the use.', 'Each tonne cooled would take twice the electricity.', true), err('Use a second plant, so that both run at half load', 'Split the load.', 'Two plants at half load use twice as much as one that is full.'), err('Measure the electricity only once a year', 'Changed the measuring.', 'The use stays the same, however often it is measured.')], why: 'The same electricity then cools twice as many goods.' },
  { stem: 'The workers of a pump factory have many ideas, but nobody has asked them for years. What is a sensible first step?', correct: 'Form small teams that solve problems of their own work', wrong: [err('Ask an outside expert to replace their ideas', 'Passed over those who know the work.', 'Experts can help, but they do not know each machine.', true), err('Put up a box and open it at the end of the year', 'Let ideas grow old.', 'If nobody answers, nobody writes a second time.'), err('Offer a prize for the worker with most output', 'Set people against each other.', 'A race for output does not bring out ideas.')], why: 'Teams that may try out their ideas and hear the result go on looking for better ways.' },
  { stem: 'A laundry has bought a second machine, but only one person can run it, and that person is ill. Labour and machines stand idle. What should the firm do for the future?', correct: 'Train several people for each machine', wrong: [err('Buy a third machine in reserve', 'Bought what was not missing.', 'Nobody could run it either.', true), err('Hire a second person who only waits for such days', 'Paid for waiting.', 'The person would be an input without output on most days.'), err('Close the laundry when somebody is ill', 'Accepted the loss.', 'All other hands would be idle too.')], why: 'People who know more than one task keep the work going.' },
  { stem: 'A works makes 60 kinds of screws. Many differ by a millimetre, and each change of the machine takes 40 minutes. What would raise output most?', correct: 'Fewer kinds of screws and quicker changes', wrong: [err('Still more kinds, so as to please each buyer', 'Raised the number of changes.', 'Each new kind costs 40 minutes for every lot.', true), err('Smaller lots of each kind, with changes as now', 'Raised the share of lost time.', 'With small lots, the machine is changed more often.'), err('Faster running of the machine between the changes', 'Looked at the smaller part.', 'The screws take little time. The changes take much.')], why: 'Standard sizes and quick changes turn set-up time into output.' },
  { stem: 'A bank branch opens accounts in 50 minutes. 35 of them are spent on typing the same data into three programs. What do you suggest?', correct: 'One entry that all three programs share', wrong: [err('Three clerks, each with one of the programs', 'Spread the waste over more people.', 'The same data would still be typed three times.', true), err('A faster course in typing for the clerk', 'Improved a step that is not needed.', 'Two of the three entries should not exist at all.'), err('A longer opening time of the branch', 'Added hours.', 'Each account would still take 50 minutes.')], why: 'A step that adds nothing should go before anyone tries to speed it up.' },
  { stem: 'After a change of method, output for each hour rose by 15%. The workers got nothing, and the firm cut 20 posts. A year later, a second change is planned. What is likely?', correct: 'The workers will hold back what they know', wrong: [err('The workers will bring many new ideas', 'Forgot what happened to the last ones.', 'Their ideas cost 20 of them their posts.', true), err('Output will rise by 15% again by itself', 'Took one gain for a law.', 'The first gain came from a change, and the next needs one as well.'), err('The change will work without the workers', 'Left out those who do the work.', 'A new method succeeds only if people use it.')], why: 'People help to raise productivity if they share in the gain and need not fear for their posts.' },
];

const MISLEAD: Scene[] = [
  { stem: 'A director reports: “Sales for each worker rose by 8%. We have become more productive.” In the same year, the firm raised its prices by 10%. What do you say?', correct: 'Fewer goods were sold for each worker than before', wrong: [err('Productivity rose by 8%, as the report says', 'Took rupees for goods.', 'The rise in prices alone would have given 10%.', true), err('Productivity rose by 18%, as both must be added', 'Added the rise in prices.', 'Dearer goods are not more goods.'), err('Nothing can be said, as sales are no output', 'Gave up too early.', 'Sales can stand for output, once the rise in prices is taken out.')], why: '1.08 ÷ 1.10 = 0.98. At equal prices, output for each worker fell by about 2%.' },
  { stem: 'A works closed its own paint shop and now buys painted parts. Output for each worker rose by a third. Has the work become better?', correct: 'Not shown, as part of the work is now done elsewhere', wrong: [err('Yes, as each worker now makes a third more', 'Compared unlike things.', 'The painters are gone, and their work is hidden in the price of the parts.', true), err('No, as output for each worker must fall if work is given away', 'Turned the effect round.', 'Fewer workers for the same output raise the ratio.'), err('Yes, as bought parts are always cheaper than own ones', 'Assumed what is not said.', 'Nothing is known about their price.')], why: 'Value added for each worker would be a better measure. It takes off what is bought.' },
  { stem: 'Department A makes 40 units an hour and department B makes 25. The head of B is blamed. A makes washers and B makes gearboxes. What is wrong?', correct: 'Units of different products cannot be compared', wrong: [err('Nothing, as 25 is less than 40', 'Compared numbers without a look at their meaning.', 'A gearbox takes far more work than a washer.', true), err('B should be compared with 32.5, the average', 'Averaged unlike units.', 'The average of washers and gearboxes means nothing.'), err('A should be blamed, as washers are cheap', 'Turned the blame round.', 'Without a standard, neither can be blamed.')], why: 'Compare each department with its own standard hours or with its own past.' },
  { stem: 'Output for each labour hour rose by 30% after robots were bought. The total cost of a piece rose as well. How can that be?', correct: 'Robots cost more than the hours they save', wrong: [err('It cannot be, as higher productivity always lowers the cost', 'Took labour for all inputs.', 'The robots are an input as well.', true), err('The workers must have become slower', 'Contradicted the figure.', 'Output for each hour rose by 30%.'), err('The pieces must have become worse', 'Guessed a cause that is not given.', 'Quality is not mentioned. Capital cost explains the rise.')], why: 'Labour productivity rose, that of capital fell. Only all inputs together show whether the change paid.' },
  { stem: 'A bus firm measures its drivers by kilometres in an hour. Its drivers begin to pass waiting people. What went wrong?', correct: 'The measure leaves out what the passengers need', wrong: [err('The drivers must drive still faster to stop for all', 'Kept the wrong measure.', 'Speed is not what the passengers want.', true), err('The measure should be taken once a year only', 'Changed how often it is taken.', 'It would push in the same wrong direction.'), err('Productivity cannot be measured in a bus firm', 'Gave up measuring.', 'Passengers carried for each bus hour would be a better figure.')], why: 'People do what is measured. So the output must be what customers really want.' },
  { stem: 'In June a dockyard finished three ships and in July none. Its index of productivity fell from 180 to 0. The same people worked as well as before. What should be changed?', correct: 'Work on unfinished ships should count as output too', wrong: [err('The workers of July should be replaced', 'Took a fault of measuring for a fault of the people.', 'They worked on ships that will be finished later.', true), err('July should be made the base year', 'Changed the base.', 'An index with a base of zero cannot be worked out.'), err('The index should be left out when it falls', 'Hid the figure.', 'It is the way of measuring that is wrong.')], why: 'With long jobs, the share completed in each month must be measured, or a longer time must be taken.' },
  { stem: 'A new machine saves two workers. The index of labour productivity rises from 100 to 125. Material waste rises too, and the material costs five times as much as the labour. What should the firm look at?', correct: 'Output for each rupee of all inputs together', wrong: [err('Output for each labour hour, as it has risen most', 'Picked the figure that looks best.', 'The largest input may have become worse.', true), err('Output for each machine, as the machine is new', 'Chose by what is new.', 'This leaves out labour and material.'), err('Output in pieces, whatever goes into it', 'Went back to production.', 'Without inputs there is no productivity.')], why: 'If material weighs five times as much, a small loss there can eat up a large gain in labour.' },
  { stem: 'A hospital counts “patients treated for each doctor hour”. The figure doubles, and so does the number of patients who must come back. What is the true picture?', correct: 'Patients who come back show that output was overstated', wrong: [err('Productivity has doubled, as twice as many were treated', 'Counted work done twice.', 'A patient who comes back was not treated well the first time.', true), err('Productivity cannot be judged, as patients are not goods', 'Excluded services.', 'Services can be measured if quality is part of the output.'), err('Productivity has halved, as patients come back', 'Went too far.', 'How many come back is not known, only that their number has doubled.')], why: 'Output means good output. A repeat visit is like a rejected piece.' },
  { stem: 'The index of a works reads 100, 60, 90. The manager praises a rise of 50% in the last year. What does the manager leave out?', correct: 'That it is still 10% below the first year', wrong: [err('That the rise was only 30%', 'Took points for per cent.', '30 points on 60 are 50%.', true), err('That the rise was 90%', 'Took the index for the rise.', '90 is the level, not the change.'), err('Nothing, as 50% is right and complete', 'Accepted a chosen base.', 'The bad year in the middle makes the last one look good.')], why: '90 ÷ 60 = 1.5 is right, but 90 is still below 100.' },
  { stem: 'Firm X makes 12 chairs for each worker a day, firm Y makes 9. X counts only those at the benches, while Y counts drivers and office staff too. Which firm is better?', correct: 'Not clear, as they count different people', wrong: [err('X, as 12 is more than 9', 'Compared figures with different contents.', 'With its drivers and office staff, X might have 8.', true), err('Y, as it has more staff', 'Took size for productivity.', 'More staff for the same output would be worse.'), err('Both are the same, as chairs are chairs', 'Looked at the output only.', 'The inputs are counted differently.')], why: 'Both must count the same kinds of people and hours before they are compared.' },
  { stem: 'A works paid 1,000 hours in March and made 2,000 units. In 200 of these hours, there was no power. How productive was the labour?', correct: '2 units for a paid hour, 2.5 for a worked hour', wrong: [err('2 units for an hour, and nothing more can be said', 'Left out the reason.', 'The two figures together show that lost time is the trouble, not the pace.', true), err('2.5 units for an hour, as the lost hours do not count at all', 'Hid the lost hours.', 'They were paid for and are a loss of the firm.'), err('10 units for an hour, as 200 hours were lost', 'Divided by the lost hours.', 'No units were made in these hours.')], why: '2,000 ÷ 1,000 and 2,000 ÷ 800. The first shows the result, the second the pace of work.' },
  { stem: 'A firm raises output for each hour by hiring only very experienced workers at twice the pay. Labour productivity rises by 40%. Has the firm gained?', correct: 'No, as the labour cost of a unit has risen', wrong: [err('Yes, as 40% more comes out of each hour', 'Counted hours and not their price.', 'Each hour costs twice as much.', true), err('Yes, as experienced workers never make mistakes', 'Assumed what is not said.', 'Nothing is known about mistakes.'), err('No, as productivity cannot rise by 40%', 'Doubted a given figure.', 'The rise is stated. The question is what it cost.')], why: 'Labour cost of a unit: 2 ÷ 1.4 = 1.43 times as much as before.' },
];

const RATIOS: (readonly [string, string])[] = [
  ['Labour productivity', 'Output ÷ hours worked'],
  ['Material productivity', 'Output ÷ kilograms of raw material used'],
  ['Capital productivity', 'Value of output ÷ value of machines and buildings'],
  ['Energy productivity', 'Output ÷ units of electricity used'],
  ['Total productivity', 'Value of output ÷ value of all inputs'],
  ['Value added', 'Value of output less all that is bought from others'],
  ['Productivity index', '100 × productivity of this year ÷ that of the base year'],
  ['Performance of a worker', '100 × standard time of the work done ÷ time worked on it'],
  ['Rate of absence', 'Days lost by absence ÷ days for which workers were due'],
];

export const wordTemplates: Template[] = [
  moves,
  inputs,
  factTemplate({ id: 'T21.true-about-productivity', conceptId: 'c1', difficulty: 'easy', about: 'productivity', facts: BASIC, hints: ['Think of a ratio with two parts, output and input.'] }),
  tfTemplate({ id: 'T21.tf-index', conceptId: 'c3', difficulty: 'medium', facts: INDEX, hints: ['Try the statement with small figures of your own.'] }),
  matchTemplate({ id: 'T21.match-the-ratios', conceptId: 'c4', difficulty: 'medium', intro: 'Match each measure with the way it is worked out.', heads: ['Measure', 'Way of working'], pairs: RATIOS, hints: ['The name often tells you what stands below the line.'] }),
  factTemplate({ id: 'T21.true-about-raising-it', conceptId: 'c7', difficulty: 'medium', about: 'raising productivity', facts: RAISE, hints: ['What helps people and machines to do more useful work in the same time?'] }),
  sceneTemplate({ id: 'T21.what-would-help', conceptId: 'c7', difficulty: 'medium', scenes: HELP, hints: ['Where are hours, material or machines spent without any output?'] }),
  statementsTemplate({ id: 'T21.three-statements-on-all-inputs', conceptId: 'c4', difficulty: 'complex', about: 'productivity of all inputs and value added', facts: TOGETHER, hints: ['What stands above and what below the line?'] }),
  sceneTemplate({ id: 'T21.figures-that-mislead', conceptId: 'c1', difficulty: 'complex', scenes: MISLEAD, hints: ['Ask what is counted as output, what as input, and at which prices.'] }),
].map((t) => twoMarks(t as Template));
