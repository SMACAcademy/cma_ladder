/** T22 word templates on total quality: its idea, customers, small steps, people and suppliers, tools and costs. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, type Fact, type Scene } from '../C/costing.shared';
import { twoMarks } from './T28.shared';

type Tool = 'sheet' | 'pareto' | 'cause' | 'flow';
const tools = classifyTemplate<Tool>({
  id: 'T22.name-the-tool',
  conceptId: 'c5',
  difficulty: 'easy',
  cats: {
    sheet: { label: 'A check sheet', means: 'This is a simple form on which each fault gets a stroke in the right box.' },
    pareto: { label: 'A Pareto chart', means: 'This shows causes in falling order, so that the few that matter most stand first.' },
    cause: { label: 'A cause-and-effect diagram', means: 'This collects possible causes of one trouble, like the bones of a fish.' },
    flow: { label: 'A flow chart', means: 'This draws the steps of a process in their order.' },
  },
  ask: 'Which tool of quality fits best?',
  hints: ['Is the task to collect, to rank, to find possible causes, or to see the steps?'],
  items: [
    item('At each table, waiters are to note with one stroke whether a dish came back cold, late, wrong or too salty.', 'sheet', 'pareto', 'The faults must first be counted. A form with four boxes does it.'),
    item('A clerk wants to count for two weeks at which hour of the day most calls are lost.', 'sheet', 'flow', 'A form with one line for each hour collects the figures.'),
    item('Packers are to mark on a drawing of the box where each dent is found.', 'sheet', 'cause', 'It is a form on which faults are marked at their place.'),
    item('Nurses note each day how often a file was missing, and on which ward.', 'sheet', 'pareto', 'Collecting comes first. Ranking can follow later.'),
    item('Nine kinds of faults were counted in 600 shirts. The manager wants to see which two or three make up most of them.', 'pareto', 'sheet', 'The bars in falling order show the few large ones first.'),
    item('A courier firm knows the number of complaints for each of twelve reasons and can work on two of them only.', 'pareto', 'cause', 'The two largest reasons should come first.'),
    item('Repair costs of a year are to be ranked by machine, with a line for the running total in per cent.', 'pareto', 'sheet', 'Falling order and a running total are the marks of this chart.'),
    item('A shop wants to show its staff that three of fifteen causes lead to four fifths of all returns.', 'pareto', 'flow', 'The chart separates the few important causes from the many small ones.'),
    item('A team asks why bread burns. It lists what may be wrong with the oven, the dough, the method and the staff.', 'cause', 'flow', 'Possible causes are collected under a few main headings.'),
    item('Six people sit down to find all reasons why letters may arrive late, grouped by people, machines, method and material.', 'cause', 'pareto', 'Nothing has been counted yet. All ideas are written down first.'),
    item('One fault in glass jars has no clear reason. All possible reasons are to be drawn as branches that lead to it.', 'cause', 'flow', 'The branches lead to one effect, the fault.'),
    item('A clinic wants to put all possible reasons for long waits on one sheet, before it measures any of them.', 'cause', 'sheet', 'Ideas come before the counting here.'),
    item('Nobody can say how an order passes from the counter to the store. All steps and decisions are to be drawn.', 'flow', 'cause', 'The picture of the steps shows gaps and loops.'),
    item('A bank wants to see at which points a loan request waits, goes back or is checked twice.', 'flow', 'sheet', 'The path of the request must be drawn, step by step.'),
    item('Two shifts do the same job in a different order. Both ways are to be drawn beside each other.', 'flow', 'cause', 'The order of the steps is what matters.'),
    item('A new worker is to understand the way of a parcel from the gate to the van at a glance.', 'flow', 'pareto', 'Boxes and arrows show the way.'),
  ],
});

type Picture = 'histogram' | 'scatter' | 'control' | 'pareto';
const pictures = classifyTemplate<Picture>({
  id: 'T22.which-picture-of-the-figures',
  conceptId: 'c5',
  difficulty: 'medium',
  cats: {
    histogram: { label: 'A histogram', means: 'It shows how often values in each range occur.' },
    scatter: { label: 'A scatter diagram', means: 'It shows with dots whether two measured things move together.' },
    control: { label: 'A control chart', means: 'It follows a process over time, between two limits.' },
    pareto: { label: 'A Pareto chart', means: 'It ranks causes from the largest to the smallest.' },
  },
  ask: 'Which picture answers the question?',
  hints: ['Look for the spread of one thing, the link of two things, the course over time, or a ranking.'],
  items: [
    item('How are the weights of 500 bags spread around one kilogram?', 'histogram', 'control', 'Bars for each range of weight show the spread and its shape.'),
    item('Do most repairs take one to two hours, or are there many short and many long ones?', 'histogram', 'pareto', 'The number of repairs in each range of time shows the shape.'),
    item('Do the lengths of 200 bolts form one hill, or two, as if they came from two machines?', 'histogram', 'scatter', 'Two hills in the bars would point to two sources.'),
    item('What share of last month’s deliveries took less than two days, two to four, or more than four?', 'histogram', 'control', 'The deliveries are counted in ranges of time.'),
    item('Do more cakes crack when the oven is hotter?', 'scatter', 'histogram', 'Each dot stands for one baking, with its heat and its cracked cakes.'),
    item('Does the number of mistakes rise with the hours that a clerk has worked without a break?', 'scatter', 'control', 'Two things are measured for each clerk: hours and mistakes.'),
    item('Is there a link between the dampness of the wood and the gaps in the finished doors?', 'scatter', 'pareto', 'Dampness on one side and gaps on the other: do the dots form a line?'),
    item('Do branches with more training days have fewer complaints?', 'scatter', 'histogram', 'Each branch gives one dot, with training and complaints.'),
    item('A sample of five bottles is taken each hour. Is the filling still steady, or does it begin to drift?', 'control', 'histogram', 'The averages are entered hour by hour between two limits.'),
    item('Was yesterday’s high number of wrong parcels just chance, or has something changed since last week?', 'control', 'pareto', 'A point outside the limits shows that more than chance is at work.'),
    item('Seven readings in a row lie above the middle line. When did the change begin?', 'control', 'scatter', 'The course over time shows when a run began.'),
    item('Must the machine be reset now, or do the small changes from hour to hour have no meaning?', 'control', 'scatter', 'Within the limits, one leaves the machine alone.'),
    item('Which three of the eleven reasons cause most of the returns?', 'pareto', 'histogram', 'Reasons are put in falling order.'),
    item('On which two faults should the team work first, if it has time for two only?', 'pareto', 'control', 'The two highest bars come first.'),
    item('Which suppliers cause the largest part of the cost of rejects?', 'pareto', 'scatter', 'The suppliers are ranked by the cost that they cause.'),
    item('How many of the fourteen kinds of complaint make up four fifths of all complaints?', 'pareto', 'histogram', 'The running total over the ranked bars gives the answer.'),
  ],
});

type Step = 'plan' | 'do' | 'check' | 'act';
const circle = classifyTemplate<Step>({
  id: 'T22.step-of-the-circle',
  conceptId: 'c3',
  difficulty: 'medium',
  cats: {
    plan: { label: 'Plan', means: 'Here one studies the trouble, sets an aim and chooses a change.' },
    do: { label: 'Do', means: 'Here the change is tried out, best on a small scale.' },
    check: { label: 'Check', means: 'Here the result is compared with the aim.' },
    act: { label: 'Act', means: 'Here one makes a good change the new rule, or starts again with what was learnt.' },
  },
  ask: 'Which step of the circle plan, do, check, act is this?',
  hints: ['Has the change been chosen, tried, compared with the aim, or made the rule?'],
  items: [
    item('A bakery finds that 8% of its loaves burn. It looks for the cause and decides to try a lower heat. The aim is 3%.', 'plan', 'do', 'The trouble is studied, and an aim and a change are fixed.'),
    item('A clinic studies why patients wait 50 minutes and decides that it will try fixed appointments in one of its rooms.', 'plan', 'do', 'The change has been chosen but not yet tried.'),
    item('A team collects figures on late parcels, picks the main cause, and writes down who will change what by when.', 'plan', 'check', 'The figures serve to choose the change, not to judge its result.'),
    item('A press shop sets itself the aim of halving the time for a change of tools and chooses the first idea to be tested.', 'plan', 'act', 'Aim and idea are fixed before anything is changed.'),
    item('For two weeks, one of the four ovens is run at the lower heat.', 'do', 'check', 'The change is tried out on a small scale.'),
    item('One room of the clinic works with appointments for a month, while the others go on as before.', 'do', 'act', 'It is a trial, not yet the rule for all.'),
    item('On line 2, the workers test the new way of changing tools for ten days and write down each time.', 'do', 'check', 'The new way is being tried. The times will be judged later.'),
    item('Two vans drive the new route for three weeks as a trial.', 'do', 'plan', 'The plan has been made. Now it is carried out on a small scale.'),
    item('After two weeks, the loaves of the test oven are counted: 4% burnt, against an aim of 3% and 8% before.', 'check', 'act', 'The result is compared with the aim.'),
    item('The waiting times in the room with appointments are set beside those of the other rooms.', 'check', 'plan', 'The trial is judged by its figures.'),
    item('The team asks whether the tool change is really faster, and whether more faults came with it.', 'check', 'do', 'Result and side effects of the trial are examined.'),
    item('Parcels on the new route were late in 2% of cases. On the old one it was 6%. The team looks at the reasons.', 'check', 'act', 'Old and new results are compared.'),
    item('As the trial went well, the lower heat becomes the rule for all four ovens, and the instruction is rewritten.', 'act', 'do', 'What has proved good becomes the new standard.'),
    item('As the trial has shown that appointments do not help, the team gives them up, writes down the lesson and decides to go round again.', 'act', 'check', 'The lesson is drawn, and the circle starts again.'),
    item('All lines now change tools in the new way. New workers learn it from the first day.', 'act', 'plan', 'The gain is made to last by a new rule.'),
    item('The new route is entered in the driving plan of the firm, and all drivers are told to use it.', 'act', 'do', 'A change that has proved good is made the rule.'),
  ],
});

type Cost = 'prevent' | 'appraise' | 'inside' | 'outside';
const costs = classifyTemplate<Cost>({
  id: 'T22.name-the-cost-of-quality',
  conceptId: 'c6',
  difficulty: 'easy',
  cats: {
    prevent: { label: 'Prevention cost', means: 'It is spent so that faults do not arise.' },
    appraise: { label: 'Appraisal cost', means: 'It is spent on finding out whether something is good.' },
    inside: { label: 'Internal failure cost', means: 'It comes from faults that are found before the customer gets the product.' },
    outside: { label: 'External failure cost', means: 'It comes from faults that reach the customer.' },
  },
  ask: 'Which cost of quality is it?',
  hints: ['Is the fault prevented, looked for, found in the works, or found by the customer?'],
  items: [
    item('A course in which welders learn to avoid cracks.', 'prevent', 'appraise', 'The course stops faults before they arise.'),
    item('Work with a supplier so that its parts are right from the start.', 'prevent', 'appraise', 'Good parts on arrival prevent faults in the product.'),
    item('A design review before the first piece is made.', 'prevent', 'appraise', 'Weak points of the design are removed before anything is produced.'),
    item('A simple stop on a drill so that no hole can be too deep.', 'prevent', 'inside', 'The stop makes the mistake impossible.'),
    item('Pay of the staff who inspect finished lamps.', 'appraise', 'prevent', 'They find faults but do not prevent them.'),
    item('A laboratory test of each tank of milk.', 'appraise', 'prevent', 'The test tells whether the milk is good.'),
    item('Yearly checking of the scales and gauges used for testing.', 'appraise', 'prevent', 'Correct gauges belong to the cost of measuring quality.'),
    item('Checking a sample of each lot that a supplier delivers.', 'appraise', 'prevent', 'The parts are already made. The check sorts out bad lots.'),
    item('Doors that are planed again because they do not close.', 'inside', 'outside', 'The fault is found in the works and put right there.'),
    item('Cloth that is thrown away because the colour is uneven.', 'inside', 'outside', 'The scrap arises before anything is sold.'),
    item('A second test of radios that have been repaired after the final check.', 'inside', 'appraise', 'Without the fault, no second test would be needed.'),
    item('A line that stands still for an hour while the cause of bad pieces is found.', 'inside', 'appraise', 'The standstill comes from a fault within the works.'),
    item('Free repair of fans within the guarantee.', 'outside', 'inside', 'The customer has found the fault.'),
    item('Freight for shoes that buyers send back.', 'outside', 'inside', 'The faulty shoes had left the works.'),
    item('A hotline for complaints about a new kettle.', 'outside', 'appraise', 'It is needed because faults reach the customers.'),
    item('Damages paid because a ladder broke.', 'outside', 'inside', 'The harm arose at the customer.'),
  ],
});

const IDEA: Fact[] = [
  fact('In total quality management, everybody in the firm is responsible for quality.', 'In total quality management, the inspectors alone are responsible for quality.', 'Faults arise in design, buying, making and service, and must be avoided there.'),
  fact('Quality means to meet or exceed what customers expect.', 'Quality means to use the dearest material.', 'A plain bus seat that lasts can be better than a costly one that tears.'),
  fact('It is better to do the work right the first time than to sort out bad pieces.', 'It is cheaper to sort out bad pieces than to avoid them.', 'A bad piece has already used material, work and time.'),
  fact('Improvement never ends.', 'Once the aim has been reached, improvement can stop.', 'Customers expect more each year, and rivals do not wait.'),
  fact('Total quality is a way of thinking for the whole firm, not only a set of tools.', 'Total quality is a set of charts that a firm can buy.', 'Tools help, but they do nothing without people who want to use them.'),
  fact('Top managers must show by what they do that quality comes first.', 'Total quality can be left to a department while top managers look after costs.', 'If the head ships bad goods to meet a date, nobody believes the posters.'),
  fact('Decisions should rest on facts and figures.', 'Decisions about quality should rest on the feeling of the oldest worker.', 'What everybody believes to be the cause is often not the cause.'),
  fact('Better quality can lower costs.', 'Better quality always costs more.', 'Less scrap, less repair and fewer returns save money.'),
  fact('Total quality covers services and offices too.', 'Total quality is meant for factories only.', 'A wrong bill or a long wait is a fault as well.'),
  fact('Most faults come from the way in which work is organised.', 'Most faults come from careless workers.', 'Unclear orders, poor material and bad tools make good people produce faults.'),
  fact('Whoever does a job should check it before passing it on.', 'Work should be passed on unchecked, as the final inspection will find all faults.', 'This is called quality at the source. A fault costs least where it arises.'),
  fact('It takes years to build a culture of quality.', 'A culture of quality can be introduced by a circular within a month.', 'Habits and trust change slowly.'),
];

const CUSTOMERS: Fact[] = [
  fact('The next department is a customer too.', 'Only those who pay for the goods are customers.', 'It receives the work and suffers from its faults. It is called an internal customer.'),
  fact('A firm should ask its customers what they want and not guess.', 'Engineers know better than customers what is good for them.', 'What seems important in the works may mean nothing to the buyer.'),
  fact('A customer who complains gives the firm a chance to improve.', 'A customer who complains is a nuisance, best kept away.', 'Most unhappy customers say nothing and buy elsewhere.'),
  fact('Few complaints do not prove that customers are satisfied.', 'If nobody complains, all customers are satisfied.', 'Many leave without a word. The firm must ask.'),
  fact('Quality includes delivery on time and friendly service.', 'Quality is a matter of the product alone.', 'A good chair that comes three weeks late has annoyed the buyer.'),
  fact('Different customers can expect different things from the same product.', 'All customers expect the same from a product.', 'One wants a light phone, another a battery that lasts.'),
  fact('What delighted customers last year may be taken for granted today.', 'What delighted customers once will delight them always.', 'Expectations rise, so the product must improve too.'),
  fact('A feature that no customer wants adds cost, not quality.', 'Each additional feature raises the quality of a product.', 'Quality is judged by the user.'),
  fact('To keep a customer costs less than to win a new one.', 'New customers are cheaper to win than old ones are to keep.', 'Satisfied customers come back and tell others.'),
  fact('For the canteen of a firm, the workers are the customers.', 'The canteen of a firm has no customers, as it sells nothing outside.', 'Those who receive the service are its internal customers.'),
  fact('Internal customers should be asked what they need, like others.', 'Internal customers must take what they get.', 'A report that the next office cannot use is a fault.'),
  fact('What customers want must be turned into figures that the works can check.', 'What customers want cannot be turned into figures.', '“Opens easily” can become a force of so many grams at the lid.'),
];

const SMALL: Fact[] = [
  fact('Kaizen means many small improvements by all, all the time.', 'Kaizen means one large investment every ten years.', 'The word is Japanese for a change to the better.'),
  fact('Small steps usually cost little and can be undone.', 'Small steps are dearer than a complete rebuilding.', 'If a step fails, the old way is back in an hour.'),
  fact('The ideas for small steps come mostly from the people who do the work.', 'The ideas for small steps come mostly from outside experts.', 'They see each day what is awkward or slow.'),
  fact('A small step should be tried out before it becomes the rule.', 'A small step should be made the rule at once, without a trial.', 'Even good ideas can have side effects.'),
  fact('After a good step, the new way is written down as the standard.', 'After a good step, everybody goes on in the old way.', 'Without a standard, the gain is lost within weeks.'),
  fact('Kaizen and large changes can go together.', 'A firm that uses kaizen can never make a large change.', 'A new machine is a leap. Afterwards, small steps make the best of it.'),
  fact('Order and cleanliness at the workplace are a good beginning.', 'Order at the workplace has nothing to do with improvement.', 'In good order, missing tools and leaks are seen at once.'),
  fact('In the circle plan, do, check, act, one compares the result with the aim before one makes a change the rule.', 'In the circle plan, do, check, act, a change becomes the rule before its result is known.', 'Check comes before act.'),
  fact('If a trial fails, the circle starts again with a better idea.', 'If a trial fails, improvement has reached its end.', 'A failed trial teaches what is not the cause.'),
  fact('Ideas need a quick answer, even if the answer is no.', 'Ideas should be collected for a year and then be answered together.', 'Who hears nothing makes no second suggestion.'),
  fact('One should ask “why?” several times until the root of a mistake is found.', 'It is enough to correct each mistake when it is seen.', 'A leak that is wiped up comes back. A tight pipe does not leak.'),
  fact('The aim of small steps is also to make work easier and safer.', 'The aim of small steps is only to make people work faster.', 'Less lifting and searching help the worker and the firm.'),
];

const TOGETHER: Fact[] = [
  fact('Workers may stop the line when they see a serious fault.', 'Workers should let faulty pieces pass and tell the inspector later.', 'Each further piece would have the same fault.'),
  fact('People need training before they are asked to improve their work.', 'People can improve their work without any training.', 'They must know the tools and have time to use them.'),
  fact('Teams from several departments solve troubles that no department can solve alone.', 'Each department should solve its troubles without the others.', 'A late order may start in sales, wait in design and be blamed on the works.'),
  fact('Few good suppliers over many years can help quality more than many changing ones.', 'The best way to good parts is to change to the cheapest supplier each month.', 'A partner who may stay will invest in better parts.'),
  fact('A supplier should learn how its parts behave in use.', 'What happens to its parts is no business of a supplier.', 'Only then can it remove the cause of a fault.'),
  fact('Praise and reward for good ideas keep improvement alive.', 'Rewards for good ideas do harm, as all are paid already.', 'People repeat what is noticed.'),
  fact('Fear makes people hide their mistakes.', 'Fear makes people avoid all mistakes.', 'A hidden fault goes on to the customer.'),
  fact('Pay by the number of pieces alone can harm quality.', 'Pay by the number of pieces alone improves quality.', 'It rewards speed, whether the pieces are good or not.'),
  fact('To empower people means to let them decide within clear limits.', 'To empower people means to leave them without any rules.', 'A clerk may replace a broken cup at once, up to a fixed sum.'),
  fact('Managers must give time and money for improvement.', 'Improvement must be done after work and without any cost.', 'A meeting of an hour a week shows that the firm means it.'),
  fact('Parts of a reliable supplier need little checking on arrival.', 'Parts of each supplier must be checked one by one for ever.', 'If the process of the supplier is under control, a small sample is enough.'),
  fact('The buying department serves quality best if it looks at the whole cost of a part.', 'The buying department serves quality best if it looks at the price alone.', 'Scrap, delays and returns belong to the cost of a cheap part.'),
];

const NEXT: Scene[] = [
  { stem: 'The sewing room complains that the cutting room sends pieces without size marks. The head of cutting says: “They are not our customers.” What is the answer of total quality?', correct: 'The sewing room is a customer inside the firm', wrong: [err('The head is right, as only shops buy the shirts', 'Knew only the customer outside.', 'Whoever receives the work of others is a customer too.', true), err('The sewing room should guess the sizes as well as it can', 'Passed the fault on.', 'Wrong guesses end up in the shirts.'), err('The shops should be asked to sort the sizes', 'Left the fault to the buyer.', 'The fault costs least where it arises.')], why: 'If each step serves the next one well, the last customer is served well too.' },
  { stem: 'A maker of lunch boxes adds a clock to the lid. Tests show that the box now leaks. Sales fall. What went wrong?', correct: 'The firm added what nobody asked for and lost what all expect', wrong: [err('The clock was too cheap and should have been a better one', 'Improved the wrong thing.', 'Buyers of a lunch box want it to be tight.', true), err('The price should have been raised to show the quality', 'Took price for quality.', 'A dearer box that leaks sells even worse.'), err('The buyers did not read the instructions', 'Blamed the customers.', 'A box must be tight without instructions.')], why: 'Quality is what the user needs. Some things are expected without a word, such as a tight lid.' },
  { stem: 'A bus firm had only four complaints last year and says that passengers are happy. Yet their number falls by 10% a year. What should the firm do?', correct: 'Ask passengers, and also those who no longer come', wrong: [err('Nothing, as four complaints are very few', 'Took silence for praise.', 'Most people who are unhappy simply stay away.', true), err('Make it harder to complain, so that the number falls further', 'Fought the message.', 'The passengers would leave all the same.'), err('Add buses on all lines without asking anybody', 'Guessed the reason.', 'The reason may be dirt, delay or price.')], why: 'The falling number is the real complaint. The firm must find out its reason.' },
  { stem: 'Buyers say that they want a “strong bag”. The engineers do not know what to do with this. What is the next step?', correct: 'Turn it into a figure, such as a weight that the handles must hold', wrong: [err('Use the thickest cloth that can be bought', 'Guessed a solution.', 'The seams or the handles may be the weak point.', true), err('Tell the buyers that “strong” is not a technical term', 'Sent the task back.', 'It is the task of the firm to translate the wish.'), err('Leave the bag as it is, as the wish is unclear', 'Gave up.', 'One question to the buyers would clear it up.')], why: 'A wish becomes useful in the works when it can be measured and tested.' },
  { stem: 'The accounts office sends each department a report of forty pages a month. Nobody reads it. What would total quality suggest?', correct: 'Ask the departments which figures they need, and send those', wrong: [err('Print the report on better paper with colours', 'Improved the look.', 'Forty pages that nobody needs stay useless.', true), err('Order all heads to sign that they have read it', 'Forced a useless product on its users.', 'A signature does not make the report useful.'), err('Send the report twice a month so that it is noticed', 'Doubled the waste.', 'More of what nobody needs helps nobody.')], why: 'The departments are the customers of the office. A product is good if its user can use it.' },
  { stem: 'A shop replaces each faulty kettle at once and with a smile. Customers praise it. The same fault comes back month after month. What is missing?', correct: 'The fault is not reported to the maker, so its cause remains', wrong: [err('Nothing, as the customers are satisfied', 'Stopped at good manners.', 'Each replaced kettle costs money and a second trip for the buyer.', true), err('The shop should ask for proof before it replaces a kettle', 'Made it harder for the customer.', 'The kettles are really faulty.'), err('The shop should sell no kettles any more', 'Dropped the product.', 'The fault may be easy to remove.')], why: 'Good service repairs the harm. Only a look at the cause ends it.' },
  { stem: 'A clinic is proud of its modern machines. Patients say that nobody explains the results to them. What does this tell the clinic?', correct: 'For patients, being told clearly is a part of quality', wrong: [err('Patients cannot judge the quality of a clinic', 'Left the judgement to the experts.', 'They judge what matters to them, and this decides whether they return.', true), err('The machines are not modern enough yet', 'Went on with the wrong subject.', 'Nobody has complained about the machines.'), err('Patients should bring somebody who understands the results', 'Passed the task to the patients.', 'Explaining is a task of the clinic.')], why: 'Experts look at the technical side. Users also look at time, care and clear words.' },
  { stem: 'Two groups buy the same rice cooker: students want it small and cheap, families want it large. The firm builds one of middle size. Both groups grumble. What does this show?', correct: 'Customers are not all alike, so their wishes must be looked at apart', wrong: [err('The middle size is best, as it is fair to both', 'Took the average for the aim.', 'It is too large for the one and too small for the other.', true), err('Customers always grumble, whatever is built', 'Gave up on customers.', 'Both groups have said clearly what they want.'), err('The firm should build the size that is cheapest to make', 'Looked at its own cost only.', 'A cheap cooker that nobody likes stays on the shelf.')], why: 'Quality is measured by the needs of a user. Different users need different products.' },
  { stem: 'A works delivers parts with a tolerance ten times finer than the buyer asked for. The price is high, and the buyer turns to a rival. What did the works forget?', correct: 'Quality is what the buyer needs, not the finest that is possible', wrong: [err('Finer parts are always better, so the buyer is wrong', 'Took precision for quality.', 'The buyer pays for something without any use.', true), err('The works should have been still more precise', 'Went on in the same direction.', 'The price would have been even higher.'), err('The buyer should have been told nothing about the tolerance', 'Hid the matter.', 'The price would still be too high.')], why: 'What goes beyond the need costs money and does not help the user.' },
  { stem: 'The warehouse packs orders quickly, and drivers then search for each box in the pile. The head of the warehouse says that packing is perfect. How should this be judged?', correct: 'By the driver’s work too, as the driver receives the boxes', wrong: [err('By the speed of packing, as this is the task of the warehouse', 'Judged one step alone.', 'The time won there is lost by the drivers.', true), err('By the number of boxes, as more boxes mean more output', 'Counted pieces.', 'A box that is not found is not delivered.'), err('By the drivers’ strength, as they should search faster', 'Blamed the next step.', 'The pile was made by the warehouse.')], why: 'The driver is the internal customer. Boxes in the order of the route would serve both.' },
  { stem: 'A hotel asks guests to fill in a form with sixty questions. One in a hundred does. What is better?', correct: 'Two or three short questions, and a look at what guests do', wrong: [err('A form with a hundred questions, to learn more', 'Asked for more from fewer.', 'Even fewer guests would answer.', true), err('No questions, as guests never tell the truth', 'Gave up listening.', 'Short questions get honest answers.'), err('Questions to the staff only, as they know the guests', 'Asked the wrong people.', 'Staff can add to the picture but cannot replace the guests.')], why: 'Listening must be easy for the customer. Bookings that are not repeated also tell a story.' },
  { stem: 'A new phone is tested by its engineers only. In the shops, older buyers cannot read the display. When should they have been asked?', correct: 'During the design, before the first phone was built', wrong: [err('After the sale, when the first complaints came in', 'Waited for the harm.', 'By then thousands of phones are built.', true), err('At the final inspection, with each finished phone', 'Relied on inspection.', 'The inspection only compares the phone with the design.'), err('Never, as older buyers should choose another phone', 'Sent customers away.', 'They wanted to buy this one.')], why: 'A change on paper costs little. After production starts, it costs very much.' },
];

const PEOPLE: Scene[] = [
  { stem: 'A worker sees that each tenth bolt has no thread, puts them aside and goes on. The bad bolts keep coming for the whole shift. What should the firm change?', correct: 'Let the worker stop the machine and call for help', wrong: [err('Give the worker a larger box for the bad bolts', 'Made room for the fault.', 'Hundreds of bad bolts are made in the meantime.', true), err('Put an inspector beside the worker', 'Added a second pair of eyes.', 'The fault has been seen already. It is not being stopped.'), err('Deduct the bad bolts from the pay of the worker', 'Punished the person who found the fault.', 'Next time, nobody would find any.')], why: 'Quality at the source means that the person who sees a fault may act on it.' },
  { stem: 'The buyer of a works changes the supplier of springs each time another one is cheaper by a rupee. Faults in the product rise. What do you advise?', correct: 'Work with one or two good suppliers for years', wrong: [err('Test each spring on arrival for ever', 'Paid for sorting.', 'It costs more than the rupee that is saved and removes no cause.', true), err('Change the supplier still more often, to keep them keen', 'Raised the disorder.', 'Each change brings new faults.'), err('Make all springs in the own works', 'Took on what others do better.', 'Nothing says that the works can make springs.')], why: 'A supplier who can count on orders will improve its process together with the firm.' },
  { stem: 'The head of a firm opens the “year of quality” with a speech. In the same week, the head orders that a faulty lot be shipped, “as the month must be closed”. What do the workers learn?', correct: 'That the figures of the month count more than quality', wrong: [err('That quality matters, as the head said so', 'Listened to the words.', 'People watch what is done, not what is said.', true), err('That faulty lots are the task of the sales staff', 'Looked for a department.', 'The head made the decision.'), err('That a year is too short for quality', 'Looked at the time.', 'The trouble is not the length but the example.')], why: 'Leadership shows itself when quality costs something.' },
  { stem: 'Sewers are paid by the piece. Their speed rises, and so do the returns from the shops. Which way of pay supports quality better?', correct: 'Pay for good pieces, with a share in lower returns', wrong: [err('A higher rate for each piece, good or bad', 'Paid more for the wrong thing.', 'Speed would rise again, and care would fall.', true), err('A fine for each piece that comes back after months', 'Relied on fear.', 'The sewer can hardly be found, and faults will be hidden.'), err('The same rate, with a poster about quality', 'Changed the words and not the reason.', 'The pay still says: faster.')], why: 'What is paid for is what is done. So the reward must include quality.' },
  { stem: 'A firm asks its workers to use charts and to solve problems. Nobody has shown them how, and there is no time for it. After two months nothing has happened. What was missing?', correct: 'Training, and an hour a week that is kept free for it', wrong: [err('Pressure, with a list of those who made no chart', 'Asked for forms, not for results.', 'People would fill in charts without any use.', true), err('Better workers, who know such charts already', 'Blamed the people.', 'Charts can be learnt in a few hours.'), err('A larger number of different charts', 'Made it harder.', 'They could not use even the first one.')], why: 'Whoever asks for improvement must give the skill and the time for it.' },
  { stem: 'Orders are late. Sales blames the works, the works blames buying, buying blames sales. Who should look into it?', correct: 'A team with people from all three departments', wrong: [err('The works alone, as the orders are finished there', 'Took the last step for the cause.', 'The delay may have begun much earlier.', true), err('An outside judge who decides who is guilty', 'Looked for a culprit.', 'The aim is a better process, not a verdict.'), err('Each department for itself, so that nobody interferes', 'Kept the walls.', 'The delay may arise between the departments.')], why: 'An order runs through all departments. Only together can they see its whole way.' },
  { stem: 'At a hotel desk, a guest shows a wrong charge of ₹ 300. The clerk must call the manager, who is away until evening. How can the hotel do better?', correct: 'Let clerks correct charges up to a fixed sum', wrong: [err('Let the guest wait, as rules must be kept', 'Put the rule above the guest.', 'The wait costs more goodwill than ₹ 300.', true), err('Let clerks decide on any sum without a record', 'Gave up all limits.', 'Freedom needs clear limits and a short note.'), err('Have a second manager present at all hours', 'Bought a dear answer.', 'A simple rule solves the matter at no cost.')], why: 'To empower people means to let them act at once within limits that are known.' },
  { stem: 'A team found a way to save 20 minutes for each order. Six weeks later, everybody works in the old way again. What was forgotten?', correct: 'To write down the new way and to train all in it', wrong: [err('To look for a way that saves 40 minutes', 'Wanted a larger step.', 'It would have been lost in the same way.', true), err('To keep the way secret within the team', 'Shut out the others.', 'The gain grows if all use it.'), err('To pay the team before the trial', 'Looked at the money.', 'The idea was good. It did not become the rule.')], why: 'After check comes act: the good way becomes the standard.' },
  { stem: 'A supplier of paint learns only from the invoice deduction that a lot was bad. It does not know why. How can the buyer help itself?', correct: 'Show the supplier the faulty parts and look for the cause together', wrong: [err('Raise the deduction until the paint gets better', 'Relied on punishment.', 'Without knowing the fault, the supplier can only guess.', true), err('Keep the reason secret, so as not to help rivals', 'Hid what would solve the trouble.', 'The buyer suffers from the bad paint too.'), err('Paint the faulty parts a second time each month', 'Repaired the result.', 'The next lot will be bad again.')], why: 'Suppliers are a part of the process. They need to know how their product behaves in use.' },
  { stem: 'In one shop floor meeting, a worker admits a mistake that spoiled 40 plates. The foreman shouts. What will happen next time?', correct: 'The mistake will be hidden, and the cause will stay', wrong: [err('The worker will make no more mistakes', 'Believed in fear.', 'Fear does not remove the cause.', true), err('The other workers will admit their mistakes too', 'Misjudged the effect.', 'They have seen what happens to those who do.'), err('The plates will become better by themselves', 'Expected a result without a reason.', 'Nothing in the process has changed.')], why: 'Faults must come to light before they can be removed. This needs trust.' },
  { stem: 'A cook proposes to put the pans beside the stove and not in the cellar. The manager answers after five months: “Not now.” How many ideas will come next year?', correct: 'Hardly any, as ideas need a quick and honest answer', wrong: [err('Many more, as people like to be patient', 'Misjudged the wait.', 'After five months, most have given up.', true), err('As many as before, since an answer was given', 'Overlooked the time and the missing reason.', 'An answer without a reason after months feels like none.'), err('More, if a prize is offered for the best one', 'Looked at the prize only.', 'Without answers, a prize does not help for long.')], why: 'A small idea can be tried within a day. That is the best answer.' },
  { stem: 'A new worker gets no introduction and learns from a neighbour. The faults of the first month cost ₹ 40,000. A training of three days costs ₹ 9,000 and would avoid three quarters of them. What do you say?', correct: 'Train, as it saves ₹ 21,000 for each new worker', wrong: [err('Do not train, as ₹ 9,000 is spent without output', 'Looked at one side.', 'It avoids faults worth ₹ 30,000.', true), err('Train, as it saves ₹ 31,000 for each new worker', 'Took all faults as avoided.', 'Only three quarters of ₹ 40,000 are avoided.'), err('Do not train, as a quarter of the faults remains', 'Asked for perfection.', 'What counts is what is saved, not what is left.')], why: '₹ 40,000 × 3 ÷ 4 = ₹ 30,000. Less ₹ 9,000 leaves ₹ 21,000.' },
];

const FAIL: Scene[] = [
  { stem: 'A works doubles its inspectors. Fewer faults reach the customers, but as many are made as before. Has it introduced total quality?', correct: 'No, as faults are sorted out and not avoided', wrong: [err('Yes, as fewer faults reach the customers', 'Looked only at the end.', 'Each faulty piece has still cost material and work.', true), err('Yes, as more people now look after quality', 'Counted heads.', 'Quality should be the concern of those who do the work.'), err('No, as the customers find no faults at all', 'Mixed up the facts.', 'Fewer reach them, not none.')], why: 'Inspection protects the customer but leaves the cause. Total quality looks for the cause.' },
  { stem: 'A manager buys posters, badges and a book of charts and calls it total quality. After a year nothing has changed. What was misunderstood?', correct: 'That tools do not replace a new way of working', wrong: [err('That more charts were needed', 'Tried more of the same.', 'Charts that nobody uses change nothing.', true), err('That total quality works only in Japan', 'Blamed the place.', 'Firms in many countries work in this way.'), err('That a year is much too long for such a change', 'Misjudged the time.', 'Such a change usually takes longer.')], why: 'Total quality is a culture: customer, people and improvement every day. Tools serve it.' },
  { stem: 'A firm cuts the training budget to save ₹ 2 lakh. Scrap rises by ₹ 3 lakh and returns by ₹ 5 lakh. What do the figures show?', correct: 'Prevention was cut, and faults cost four times the saving', wrong: [err('The firm saved ₹ 2 lakh, as the budget shows', 'Read one line only.', 'Scrap and returns stand in other lines.', true), err('Training causes scrap, as both were in one year', 'Turned the link round.', 'Scrap rose after the training was cut.'), err('Faults cost ₹ 3 lakh, as returns belong to sales', 'Left out the largest item.', 'Returns come from faults, whoever books them.')], why: '₹ 3 lakh + ₹ 5 lakh = ₹ 8 lakh against ₹ 2 lakh. Prevention is mostly the cheapest cost of quality.' },
  { stem: 'The share of faulty tiles jumps from 2% to 3% on one day. The manager stops the kiln and changes three settings at once. On earlier days, the share moved between 1% and 4% without any reason. What do you say?', correct: 'It may be chance, so changes only disturb the process', wrong: [err('It was right, as each rise needs an answer at once', 'Took chance for a cause.', 'The share lies within its usual range.', true), err('It was right, but five settings should be changed', 'Went still further.', 'After many changes, nobody knows what has helped.'), err('It was wrong, as 3% is less than 2%', 'Misread the figures.', '3% is more, but not unusual here.')], why: 'A control chart shows which changes mean something. Within the limits, leave the process alone.' },
  { stem: 'A team works for months on a rare fault that is interesting. Two common faults that make up 70% of all returns are left. What would a Pareto chart have shown?', correct: 'That the two common faults should come first', wrong: [err('That the rare fault is the most interesting one', 'Took interest for importance.', 'The chart ranks by number or cost.', true), err('That all faults are equally important', 'Overlooked the ranking.', 'Two of them make up 70%.'), err('That faults cannot be ranked', 'Denied what the chart does.', 'Ranking is its very purpose.')], why: 'First the few causes with the largest effect, then the many small ones.' },
  { stem: 'Two things rise together in a scatter diagram: the number of fans running and the number of faulty castings. The manager takes away the fans. What was overlooked?', correct: 'That hot days may cause both', wrong: [err('That dots cannot show whether two things rise together', 'Denied what the picture shows.', 'They do rise together. The question is why.', true), err('That fans always cause faults in castings', 'Took a link for a cause.', 'The fans run because it is hot.'), err('That faulty castings cause the fans to run', 'Turned the link round.', 'Nobody switches on a fan because of a bad casting.')], why: 'A link is a hint, not a proof. A trial with and without fans on days of equal heat would show more.' },
  { stem: 'A firm copies the canteen, the songs and the uniforms of a famous factory with few faults. Its own faults stay as many as before. What should it have studied?', correct: 'How that factory finds causes and changes its work', wrong: [err('How the songs are sung, as details matter', 'Copied more of the surface.', 'Songs do not remove the cause of a fault.', true), err('How much the uniforms cost, to buy cheaper ones', 'Looked at the price.', 'The uniforms are not the point.'), err('Nothing, as firms cannot learn from each other', 'Went to the other extreme.', 'They can, if they look at methods and not at signs.')], why: 'To learn from the best means to understand why they are good.' },
  { stem: 'A works reaches its aim of 2% faults. The manager dissolves the teams, “as the task is done”. Two years later a rival offers 0.5%. What was the mistake?', correct: 'Improvement was treated as a project with an end', wrong: [err('The aim of 2% was reached too early', 'Regretted a success.', 'A new aim should have followed.', true), err('The rival works with less care, as its price is lower', 'Invented a fact.', 'No price is given, and 0.5% shows more care.'), err('The teams should have been larger', 'Looked at the size.', 'The teams were good. They were dissolved.')], why: 'In total quality, a reached aim is the start for the next one.' },
  { stem: 'To lower complaints, a firm no longer prints its phone number on the packs. Complaints fall by half. Is this progress?', correct: 'No, as only the messages have become fewer', wrong: [err('Yes, as complaints have fallen by half', 'Took the measure for the thing.', 'Customers have the same faults and no way to tell.', true), err('Yes, as customers now read the packs with more care', 'Invented a reason.', 'Nothing points to this.'), err('No, as complaints should have fallen to none', 'Asked for still less information.', 'The firm needs these messages.')], why: 'A figure is only good if it shows the real state. Here the firm has closed its own eyes.' },
  { stem: 'The design office finishes a pump and passes it on. The works finds that it cannot be built in this way, and changes it. The customer finds that it is too loud. How could both have been avoided?', correct: 'By bringing works and customer in during the design', wrong: [err('By a final inspection before the pump is sent', 'Relied on the last step.', 'By then, the pump is built.', true), err('By a design office that works faster', 'Looked at the speed.', 'The faults would only come sooner.'), err('By a clause that the customer must accept any noise', 'Shifted the trouble to the customer.', 'The customer will not buy a second pump.')], why: 'A large part of the later cost and trouble is fixed in the design.' },
  { stem: 'A restaurant measures the time from order to dish and halves it. Guests now get cold food quickly. What should be added?', correct: 'A measure of what guests expect besides speed', wrong: [err('A still shorter time, so that nothing gets cold', 'Pushed the same measure further.', 'The food is cold because it is made too early.', true), err('A bonus for the fastest cook', 'Rewarded the wrong thing.', 'It would push in the same direction.'), err('A sign that says that food may be cold', 'Lowered the promise.', 'Guests want warm food, not a warning.')], why: 'One measure alone can harm the rest. Temperature and returns should be measured as well.' },
  { stem: 'A firm lets each worker check the own work before passing it on, and drops half of the final inspectors. Faults fall. Why could this work?', correct: 'A fault is seen where it arises and costs least there', wrong: [err('Inspectors cause faults by looking at the goods', 'Invented an effect.', 'Inspectors find faults and do not cause them.', true), err('Workers do not report the faults that they find', 'Assumed bad faith.', 'Then more faults would reach the customers.'), err('Fewer inspectors always lead to fewer faults', 'Made a rule of one case.', 'Without the check at the source, faults would have passed.')], why: 'This is quality at the source. The worker can also remove the cause at once.' },
];

const TERMS: (readonly [string, string])[] = [
  ['Kaizen', 'Many small improvements by everybody, without an end'],
  ['Internal customer', 'The next department that receives the work'],
  ['Quality at the source', 'Whoever does the work also checks it'],
  ['Empowerment', 'People may decide on their own within clear limits'],
  ['Benchmarking', 'Comparing oneself with the best in order to learn'],
  ['Plan, do, check, act', 'Circle in which a change is tried before it becomes the rule'],
  ['Quality circle', 'Small group of workers that solves troubles of its own work'],
  ['Zero defects', 'Aim of doing the work right the first time, each time'],
  ['Partnership with suppliers', 'Working with few suppliers for years, on quality too'],
];

export const wordTemplates: Template[] = [
  tools,
  pictures,
  circle,
  costs,
  factTemplate({ id: 'T22.true-about-total-quality', conceptId: 'c1', difficulty: 'easy', about: 'total quality management', facts: IDEA, hints: ['Who is responsible for quality, and when does the work on it end?'] }),
  factTemplate({ id: 'T22.true-about-customers', conceptId: 'c2', difficulty: 'easy', about: 'customers and quality', facts: CUSTOMERS, hints: ['Who receives the work, and who judges it?'] }),
  factTemplate({ id: 'T22.true-about-small-steps', conceptId: 'c3', difficulty: 'medium', about: 'kaizen and improvement in small steps', facts: SMALL, hints: ['Think of a cook who puts the pans beside the stove.'] }),
  matchTemplate({ id: 'T22.match-the-terms', conceptId: 'c1', difficulty: 'medium', intro: 'Match each term of total quality with its meaning.', heads: ['Term', 'Meaning'], pairs: TERMS, hints: ['Start with the term that you know best.'] }),
  sceneTemplate({ id: 'T22.people-and-suppliers', conceptId: 'c4', difficulty: 'medium', scenes: PEOPLE, hints: ['What would help the people concerned to do good work the next time?'] }),
  sceneTemplate({ id: 'T22.whose-quality', conceptId: 'c2', difficulty: 'complex', scenes: NEXT, hints: ['Who uses the result, and what does this user need?'] }),
  sceneTemplate({ id: 'T22.what-was-misunderstood', conceptId: 'c1', difficulty: 'complex', scenes: FAIL, hints: ['Is a cause removed, or only a sign of it?'] }),
  statementsTemplate({ id: 'T22.three-statements-on-people', conceptId: 'c4', difficulty: 'complex', about: 'people, teams and suppliers in total quality', facts: TOGETHER, hints: ['What makes people show faults and remove their causes?'] }),
].map((t) => twoMarks(t as Template));
