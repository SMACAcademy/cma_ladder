/** S14 templates, first half: control at every level (c1), three kinds of control (c2), four strategic controls (c3). */
import type { Template } from '../api';
import { atTwoMarks, classifyTemplate, fact, factTemplate, item, matchTemplate, pickTemplate, scene, sceneTemplate, statementsTemplate, type Fact, type Scene } from './S01.kit';

// ---------------------------------------------------------------- c1: control at every level

type Level = 'strategic' | 'management' | 'operational' | 'task';
const levels = classifyTemplate<Level>({
  id: 'S14.which-level-of-control',
  conceptId: 'c1',
  difficulty: 'easy',
  cats: {
    strategic: { label: 'Strategic control', means: 'Strategic control asks whether the direction of the whole firm is still right.' },
    management: { label: 'Management control', means: 'Management control takes the strategy as given and makes sure that the heads of divisions and departments use their means for it over the year.' },
    operational: { label: 'Operational control', means: 'Operational control compares the results of a short period with fixed standards and puts them right.' },
    task: { label: 'Task control', means: 'Task control sees to it that one single task is carried out properly.' },
  },
  ask: 'At which level of control does this take place?',
  hints: ['Is it about the direction of the firm, the means of a department for a year, the results of a week, or a single task?'],
  items: [
    item('The board asks whether anyone will still buy cable television in ten years.', 'strategic', 'management', 'The direction itself is in question.'),
    item('A rival has halved its prices for good. The top managers examine whether “cheapest in the market” can still be the aim.', 'strategic', 'operational', 'The way to win is being tested.'),
    item('The directors check whether the rule on imports, on which the whole plan rests, still holds.', 'strategic', 'management', 'An assumption behind the strategy is examined.'),
    item('After the first two shops abroad, the board decides whether to go abroad at all.', 'strategic', 'management', 'The course of the firm is at stake.'),
    item('The head of the North division explains to the managing director how its budget for the year serves the strategy.', 'management', 'strategic', 'The means of a division for a year are discussed.'),
    item('Twice a year, the heads of departments are judged by whether their people and money went into the chosen aims.', 'management', 'operational', 'It is about the use of means by heads of departments.'),
    item('The marketing head gets a budget and three targets for the year that follow from the plan of the firm.', 'management', 'task', 'A department is steered towards the strategy.'),
    item('The heads of buying and sales agree on yearly targets, so that they do not work against each other.', 'management', 'task', 'Departments are brought into line for a year.'),
    item('Every Monday, the scrap of last week is compared with the limit of 2%.', 'operational', 'management', 'The results of a short period are held against a standard.'),
    item('At the end of the shift, the foreman compares 480 pieces with the standard of 500 and looks for the cause.', 'operational', 'task', 'The output of a shift is compared with a standard.'),
    item('The daily report shows that late deliveries have risen above the limit. The planner changes the routes.', 'operational', 'strategic', 'A deviation in day-to-day work is put right.'),
    item('Each evening the hotel compares the number of complaints with the usual number and speaks with the staff.', 'operational', 'management', 'Daily results are watched against a norm.'),
    item('As soon as the stock of salt falls below 40 bags, the system orders 100 more.', 'task', 'operational', 'A single, clearly defined task runs by a rule.'),
    item('The tap shuts as soon as the tank is full.', 'task', 'operational', 'One task is controlled directly.'),
    item('A clerk ticks off each point of the list before the letter is posted.', 'task', 'management', 'The care is for one piece of work.'),
    item('The oven switches off at 220 degrees.', 'task', 'operational', 'A single process step is held to its value.'),
  ],
});

export const CONTROL: Fact[] = [
  fact('Strategic control asks whether strategy and structure work as they should.', 'Strategic control is only a check of cash and stock.', 'Its concern is whether the way chosen still leads to the aim.'),
  fact('Strategic control also looks at the future and at the motivation of staff.', 'Strategic control looks only at what has already happened.', 'People are to be kept awake to problems that are still to come.'),
  fact('A control system can tell managers how efficiently they produce.', 'A control system cannot say anything about efficiency.', 'Without a measure of input and output, no one knows whether a new method is better.'),
  fact('Complaints and returned goods are useful signs of quality.', 'Complaints and returned goods say nothing about quality.', 'If they are counted regularly, trouble shows early.'),
  fact('To further innovation, control should leave room for experiments.', 'To further innovation, control should punish every failed experiment.', 'Where each mistake is punished, nobody tries anything new.'),
  fact('Watching how staff treat customers can show where training is needed.', 'Watching how staff treat customers serves only to dismiss people.', 'It can uncover gaps in skill and better ways of working.'),
  fact('A control system should be flexible enough for unexpected events.', 'A control system should stay the same whatever happens.', 'Targets from a calm year may be senseless after a flood.'),
  fact('Control needs accurate and timely information.', 'Control needs information that is accurate, even if it arrives a year late.', 'Decisions based on old figures come too late to help.'),
  fact('Measures are needed for the firm, its divisions, its functions and its people.', 'Measures are needed only for the workers on the shop floor.', 'Performance arises at all four levels, and each has something to answer for.'),
  fact('Measures at one level must not harm results at another level.', 'Measures at one level never affect results at another level.', 'A division can improve its own figure at the expense of the firm.'),
  fact('Controls should follow the strategy.', 'Controls should be chosen first, and the strategy should follow from them.', 'What is measured gets attention, so the measures have to fit the aim.'),
  fact('A culture that supports the strategy lowers the need for formal control.', 'A culture that supports the strategy raises the need for formal control.', 'People who share an aim do by themselves what rules would have to force.'),
  fact('Goals at a lower level should be derived from the goals above.', 'Each level should set its goals without a look at the others.', 'Only then does the work of one person add to the result of the whole.'),
];
const control = factTemplate({ id: 'S14.true-of-control', conceptId: 'c1', difficulty: 'easy', about: 'strategic control', facts: CONTROL, hints: ['What is control there for, beyond counting mistakes?'] });
const controlStatements = statementsTemplate({ id: 'S14.statements-on-control', conceptId: 'c1', difficulty: 'complex', about: 'strategic control', facts: CONTROL, hints: ['Hold each statement against the purpose: to keep the firm on the way to its aim.'] });

// ---------------------------------------------------------------- c2: personal, output and behaviour control

type Kind = 'boss' | 'peers' | 'output' | 'behaviour';
const kinds = classifyTemplate<Kind>({
  id: 'S14.which-kind-of-control',
  conceptId: 'c2',
  difficulty: 'easy',
  cats: {
    boss: { label: 'Personal control by a superior', means: 'In personal control by a superior, one person guides another face to face.' },
    peers: { label: 'Personal control by the group', means: 'In personal control by the group, colleagues watch over and help one another.' },
    output: { label: 'Output control', means: 'Output control sets a target for the result and measures whether it was reached.' },
    behaviour: { label: 'Behaviour control', means: 'Behaviour control lays down by rules how the work is to be done.' },
  },
  ask: 'Which kind of control is described?',
  hints: ['A talk, a team, a target or a rule?'],
  items: [
    item('The head of the ward walks through every morning, asks each nurse about the night and helps with difficult cases.', 'boss', 'peers', 'A superior meets the staff face to face.'),
    item('A master carpenter stands beside the young ones and corrects how they hold the plane.', 'boss', 'behaviour', 'The guidance comes from a person and not from a rule book.'),
    item('Every Friday, the sales head sits down with each seller and asks what was difficult.', 'boss', 'output', 'The control lies in the talk between two people.'),
    item('The editor reads the article together with the young reporter and asks where each fact comes from.', 'boss', 'peers', 'One person of higher rank questions another directly.'),
    item('In a team of six, whoever comes late hears it from the other five. No foreman is needed.', 'peers', 'boss', 'The group sees to it itself.'),
    item('Programmers read one another’s work before it goes out and point out faults.', 'peers', 'behaviour', 'Colleagues check colleagues.'),
    item('The members of a rowing crew agree that nobody may rest at the expense of the others.', 'peers', 'behaviour', 'The group keeps its own members from shirking.'),
    item('In a cooperative dairy, neighbours warn a member who waters the milk, as all share the price.', 'peers', 'output', 'The members watch over one another.'),
    item('A division is to earn 18% on its capital this year. How it does so is up to its head.', 'output', 'behaviour', 'Only the end result is fixed.'),
    item('Each seller must win ten new customers a month and gets a bonus for more.', 'output', 'behaviour', 'What counts is the number at the end.'),
    item('The laboratory has one aim: no more than two wrong tests in 10,000.', 'output', 'behaviour', 'A result is set and measured.'),
    item('A driver is judged by the share of parcels that arrive on time.', 'output', 'boss', 'The measure is the outcome of the work.'),
    item('The handbook of a hotel lays down in 14 steps how a bed is made.', 'behaviour', 'output', 'The way of doing it is fixed.'),
    item('No branch may spend more than its budget for travel, and each trip needs form 7.', 'behaviour', 'output', 'Budgets and procedures direct what people may do.'),
    item('In a chain of tea stalls, each cup is brewed for exactly four minutes with six grams of tea.', 'behaviour', 'output', 'Standard steps make the result predictable.'),
    item('Before every flight, the crew reads the same list aloud in the same order.', 'behaviour', 'peers', 'A rule prescribes each step.'),
  ],
});

type Fit = 'output' | 'behaviour';
const fits = pickTemplate<Fit>({
  id: 'S14.pick-output-or-behaviour',
  conceptId: 'c2',
  difficulty: 'easy',
  cats: {
    output: { label: 'Output control', means: 'A result is set as target.', chosen: 'Took a target for the result for a rule on how to work.' },
    behaviour: { label: 'Behaviour control', means: 'The way of working is laid down.', chosen: 'Took a rule on how to work for a target for the result.' },
  },
  asks: { output: 'Which of these is an example of **output control**?', behaviour: 'Which of these is an example of **behaviour control**?' },
  hints: ['Is the end fixed, or the way to it?'],
  items: [
    item('A return on capital of 16% for the year', 'output', 'behaviour', 'It names an end and leaves the way open.'),
    item('Fewer than 1% of the shirts returned', 'output', 'behaviour', 'It is a result that can be counted.'),
    item('Each shop to raise its sales by a tenth', 'output', 'behaviour', 'How it is done is left to the shop.'),
    item('An answer to every customer within a day', 'output', 'behaviour', 'What is measured is the time that results.'),
    item('Three new products on the market by March', 'output', 'behaviour', 'The outcome and its date are fixed.'),
    item('A cost of at most ₹ 40 for each bottle', 'output', 'behaviour', 'It is a target for a result.'),
    item('Ninety pupils in a hundred to pass', 'output', 'behaviour', 'Only the outcome is named.'),
    item('Rules on how to greet a guest at the door', 'behaviour', 'output', 'They tell people how to act.'),
    item('Three bids to be obtained before each order', 'behaviour', 'output', 'It is a procedure on the way to an order.'),
    item('Gloves to be worn whenever glass is cut', 'behaviour', 'output', 'It is a rule for the work itself.'),
    item('Spending only within the approved budget lines', 'behaviour', 'output', 'An operating budget directs what may be done.'),
    item('The same recipe and oven time in all bakeries', 'behaviour', 'output', 'The way of working is standardised.'),
    item('A fixed order of questions for each interview', 'behaviour', 'output', 'The steps are laid down.'),
    item('Two people to open the safe, never one alone', 'behaviour', 'output', 'It is a rule for how something is done.'),
  ],
});

// ---------------------------------------------------------------- c3: four strategic controls

type Strat = 'premise' | 'watch' | 'alert' | 'implement';
const strategic = classifyTemplate<Strat>({
  id: 'S14.which-strategic-control',
  conceptId: 'c3',
  difficulty: 'medium',
  cats: {
    premise: { label: 'Premise control', means: 'Premise control checks whether the named assumptions behind the strategy still hold.' },
    watch: { label: 'Strategic surveillance', means: 'Strategic surveillance keeps a broad and open watch inside and outside the firm, without a fixed question.' },
    alert: { label: 'Special alert control', means: 'Special alert control is the quick and thorough review of the strategy after a sudden event.' },
    implement: { label: 'Implementation control', means: 'Implementation control judges the strategy by the steps taken so far, for example at milestones.' },
  },
  ask: 'Which type of strategic control is this?',
  hints: ['A known assumption, an open watch, a shock, or a step in carrying out the plan?'],
  items: [
    item('The plan rests on interest rates below 8%. A clerk reports each month whether this still holds.', 'premise', 'watch', 'A named assumption is checked again and again.'),
    item('“We assumed that no new rival would come before 2030. Is that still so?” The question is asked every quarter.', 'premise', 'watch', 'The assumption was written into the plan and is tested.'),
    item('The strategy counts on a subsidy for solar pumps. Every new budget is read for this one point.', 'premise', 'alert', 'It is the check of one key condition of the plan.'),
    item('A maker of baby food keeps comparing the birth rate with the figure on which its plan was built.', 'premise', 'implement', 'The figure in the plan is an assumption about the outside world.'),
    item('Managers read trade journals and talk at fairs without looking for anything in particular.', 'watch', 'premise', 'The watch is broad and has no fixed question.'),
    item('Drivers, sellers and fitters are asked to report whatever strikes them as odd out in the market.', 'watch', 'premise', 'Many open eyes look for whatever may matter.'),
    item('A small team collects news, rumours and patents from all fields and looks for threats that nobody has thought of.', 'watch', 'alert', 'It searches widely, before anything has happened.'),
    item('Once a month, the heads share over tea what they have noticed inside and outside the firm.', 'watch', 'implement', 'It is a general watch and not a check of the plan.'),
    item('The largest rival is bought overnight by a giant. The crisis team meets the same day to look at the whole strategy.', 'alert', 'premise', 'A sudden event sets off a review at once.'),
    item('A fire destroys the only works. A plan prepared for such a case is opened, and the board rethinks its course.', 'alert', 'implement', 'A shock calls for a quick and thorough review.'),
    item('After a scandal over poisoned toys in the trade, the board spends the weekend on the question of whether to go on with toys.', 'alert', 'watch', 'A sudden event forces an immediate review.'),
    item('War closes a sea route without warning. Within hours, a small group examines what is left of the plan.', 'alert', 'premise', 'The trigger is a sudden and unexpected event.'),
    item('The entry into the South runs in five steps. After the second, the board looks at results and decides whether to take the third.', 'implement', 'alert', 'A milestone in carrying out the plan is reviewed.'),
    item('Three projects must succeed or the strategy will fail. Their progress is watched with special care.', 'implement', 'watch', 'Critical steps of the plan are followed closely.'),
    item('Before the largest sum of the plan is released, the results so far are reviewed in full.', 'implement', 'premise', 'A large use of means is a typical milestone.'),
    item('Budgets and time plans of the new works are compared with progress, and the plan as a whole is judged by it.', 'implement', 'watch', 'The progress of the steps shows whether the plan works.'),
  ],
});

export const STRATEGIC: Fact[] = [
  fact('Premise control tests the assumptions on which a strategy rests.', 'Premise control tests whether the buildings of a firm are safe.', 'If a vital assumption fails, the strategy may have to change, and the sooner this is seen the better.'),
  fact('Premises concern the wider environment as well as the industry.', 'Premises concern only what happens inside the firm.', 'Inflation and laws belong to the first, rivals and suppliers to the second.'),
  fact('Strategic surveillance is broad and has no fixed question.', 'Strategic surveillance checks one assumption that was named in advance.', 'Its use lies in finding what nobody had thought of.'),
  fact('Special alert control is triggered by a sudden, unexpected event.', 'Special alert control takes place on fixed dates of the year.', 'Crisis teams and emergency plans stand ready for it.'),
  fact('Milestone reviews belong to implementation control.', 'Milestone reviews belong to strategic surveillance.', 'They take place at critical points while the strategy is being carried out.'),
  fact('A milestone review can lead to a change of the strategy.', 'A milestone review may only confirm the strategy.', 'It would be pointless if the answer were fixed in advance.'),
  fact('Strategic thrusts are projects on which the success of the strategy hangs.', 'Strategic thrusts are attacks by rivals on the firm.', 'Watching them shows early whether the strategy can succeed.'),
  fact('The traditional approach compares results with goals after the strategy has run.', 'The traditional approach tests the assumptions while the strategy runs.', 'It is a feedback loop, often tied to the yearly plan, and therefore slow.'),
  fact('The contemporary approach asks whether goals still fit the present world.', 'The contemporary approach takes the goals as given and measures only the gap.', 'Managers keep watching the environment and question what the plan takes for granted.'),
  fact('Control by yearly feedback alone comes too late for a strategy.', 'Control by yearly feedback alone is enough for a strategy.', 'A strategy takes years, and its basis may break long before the results show it.'),
  fact('Operational control usually works by the traditional approach.', 'Operational control usually works by changing the goals each week.', 'For short periods with clear standards, a comparison after the event is good enough.'),
  fact('A firm has little power over its environment but can watch it.', 'A firm can set the inflation rate if its control is good.', 'What cannot be changed can still be seen in time.'),
];
const stratFacts = factTemplate({ id: 'S14.true-of-strategic-controls', conceptId: 'c3', difficulty: 'medium', about: 'the types of strategic control', facts: STRATEGIC, hints: ['Which control has a named assumption, a wide watch, a shock or a step?'] });
const stratStatements = statementsTemplate({ id: 'S14.statements-on-strategic-controls', conceptId: 'c3', difficulty: 'complex', about: 'the types of strategic control', facts: STRATEGIC, hints: ['Think of when each control starts: on a fixed point, at all times, or after a shock.'] });

const words = matchTemplate({
  id: 'S14.match-control-words',
  conceptId: 'c3',
  difficulty: 'easy',
  intro: 'Match each term with its meaning.',
  heads: ['Term', 'Meaning'],
  pairs: [
    ['Premise', 'Assumption on which a plan is built'],
    ['Milestone', 'Critical point at which the plan is reviewed'],
    ['Surveillance', 'Broad, open watch without a fixed question'],
    ['Standard', 'Level against which a result is measured'],
    ['Deviation', 'Gap between a result and its standard'],
    ['Tolerance', 'Range within which no action is taken'],
    ['Crisis team', 'Group that acts after a sudden event'],
    ['Agent', 'Someone who decides on behalf of another'],
    ['Principal', 'Someone on whose behalf another decides'],
    ['Goal congruence', 'Own aims and aims of the firm point the same way'],
    ['Key performance indicator', 'Figure that shows whether an aim is being met'],
    ['Free rider', 'Someone who leaves the work to the others'],
  ],
  hints: ['Begin with the pairs you know and strike them out.'],
});

// ---------------------------------------------------------------- c1: a good control system

export const SYSTEM: Scene[] = [
  scene('The weekly report of a paper mill has 64 pages with 900 figures. Nobody reads it any more. Which rule for control is broken?',
    'Use as little information as will do', 'A few figures decide most of the result. The flood of the others hides them.',
    ['Report each figure twice as often', 'Added to the flood.', 'Even fewer people would then read it.'],
    ['Control long-term results as well', 'Named a rule that is not at stake.', 'The scene speaks of the number of figures and not of their time span.'],
    ['Reward good results rather than punish', 'Named a rule that is not at stake.', 'Nothing is said of rewards or punishment.']),
  scene('Managers of a transport firm are fined for each missed target. Since then they ask for low targets and hide late trips. What is the best remedy?',
    'Reward success instead of punishing failure', 'Heavy punishment makes people fudge figures and beg for low targets.',
    ['Raise the fines until nobody hides anything', 'Strengthened the cause.', 'The more there is to lose, the more is hidden.'],
    ['Stop measuring late trips from now on', 'Gave up control.', 'Late trips matter. What is wrong is the punishment.'],
    ['Let the managers set the size of the fines', 'Left the punishment in place.', 'Fear would remain, whoever sets the amount.']),
  scene('In a firm, cooperation between divisions decides on success. It is not measured, “because that is difficult”. What should be done?',
    'Measure it all the same, if only roughly', 'What matters should be watched, even if only by judgement. Otherwise nobody attends to it.',
    ['Measure something that is easy to count', 'Chose the easy measure instead of the right one.', 'Attention would go to something that does not matter.'],
    ['Leave it out, as only figures are exact', 'Took exactness for importance.', 'A rough look at what matters is worth more than an exact one at trifles.'],
    ['Split the firm, so no cooperation is needed', 'Changed the firm to suit the measure.', 'Cooperation is what makes this firm succeed.']),
  scene('A firm rewards the heads of its works by the profit of each quarter. Repairs are put off, and training is stopped. Which rule is broken?',
    'Long-term results must be controlled too', 'If only the quarter counts, people save at the expense of the future.',
    ['Only the profit of a month should count', 'Made the span still shorter.', 'Even more would then be put off.'],
    ['Repairs should be hidden from the board', 'Hid the damage.', 'The machines would go on wearing out.'],
    ['Control must use as many figures as possible', 'Turned a rule round.', 'What is missing is the long view and not a larger number of figures.']),
  scene('The figures on faults at a glass works reach the foreman after ten weeks. By then, 40,000 bad jars have been sold. Which quality does the control system lack?',
    'It is not timely', 'Only quick news lets the foreman stop the damage.',
    ['It is not accurate', 'Took late for wrong.', 'The figures may be right. They come too late.'],
    ['It is not flexible', 'Named another quality.', 'Nothing unexpected has happened to which the system would have to adapt.'],
    ['It is not secret', 'Invented a quality.', 'Control figures should reach those who can act.']),
  scene('A flood closes the roads for a month. The sales targets stay as they were, and all sellers lose their bonus. Which quality does the control system lack?',
    'It is not flexible', 'A target from normal times has lost its sense and should be adapted.',
    ['It is not accurate', 'Doubted the figures.', 'The sales are measured correctly.'],
    ['It is not timely', 'Named another quality.', 'The figures are there in time.'],
    ['It is not strict', 'Asked for the opposite.', 'More strictness would make the injustice worse.']),
  scene('Branch heads report “sales” in three ways: with tax, without tax, and including orders not yet delivered. The board compares them. Which quality is missing first of all?',
    'The figures are not accurate', 'Unlike figures give no true picture, however soon they arrive.',
    ['The figures are not on time', 'Named another quality.', 'Nothing is said of a delay.'],
    ['The figures are too few', 'Asked for more of the same.', 'More unlike figures would not help.'],
    ['The figures are not flexible', 'Named another quality.', 'What is missing is one meaning of “sales” for all.']),
  scene('The head of a works is called whenever output differs from the plan by a single piece and does nothing else all day. Which rule helps?',
    'Act only outside a tolerance range', 'Small swings are normal. Only larger gaps deserve the time of a manager.',
    ['Set the plan anew after each piece', 'Turned the measure into a shadow of the result.', 'Then nothing could be learnt from a gap.'],
    ['Give up all plans for the output', 'Threw out control as a whole.', 'Large gaps would then go unseen too.'],
    ['Call a second manager each time', 'Doubled the waste.', 'The small gaps would still not deserve attention.']),
  scene('Inspectors from the head office bring new control sheets that nobody in the workshops understands. The sheets are filled in with invented figures. What was neglected?',
    'Controls must be accepted by their users', 'People who see no sense in a control find ways around it.',
    ['Controls must come as a full surprise', 'Named the cause as if it were a rule.', 'Just this lack of talk led to the invented figures.'],
    ['Sheets must be filled in twice a day', 'Asked for more of the same.', 'There would be twice as many invented figures.'],
    ['Inspectors must stay in the workshops', 'Relied on watching alone.', 'Without understanding, the sheets would remain senseless.']),
  scene('A firm changes its strategy from low prices to first-class service. Its control system still measures nothing but cost per customer. What is likely to happen?',
    'Service suffers, as only cost is watched', 'People do what is measured. Controls have to follow the strategy.',
    ['Service improves by itself in time', 'Hoped without a reason.', 'The measure rewards the opposite.'],
    ['Cost and service both lose importance', 'Overlooked the power of a measure.', 'Cost will remain the centre of attention.'],
    ['The strategy adapts to the measure for good', 'Turned the order round.', 'The strategy comes first, and the measure should be changed.']),
  scene('Division A saves cost by sending goods with faults on to division B, which has to repair them at three times the saving. Both are judged by their own cost alone. What does this show?',
    'A measure can harm the firm as a whole', 'What helps one division costs the firm more than it saves.',
    ['Division B works worse than division A', 'Believed the figures.', 'B bears the cost of faults that A has made.'],
    ['Cost should never be measured at all', 'Went too far.', 'Cost matters, but faults passed on must count as well.'],
    ['Division A has found a real saving', 'Looked at one division only.', 'The firm loses twice as much as A gains.']),
  scene('In a small firm of weavers, everyone knows and shares the aim: the finest cloth of the region. What does this mean for formal control?',
    'Less of it is needed than elsewhere', 'A shared culture leads people without rules.',
    ['More of it is needed than elsewhere', 'Turned the link round.', 'Formal control has to replace what a common aim does by itself.'],
    ['It should be left to the customers', 'Mixed up praise and control.', 'Customers see the cloth but not the work.'],
    ['It must measure the finest thread daily', 'Prescribed a detail.', 'Nothing in the scene calls for it.']),
];
const system = sceneTemplate({ id: 'S14.fault-in-the-control-system', conceptId: 'c1', difficulty: 'medium', scenes: SYSTEM, hints: ['What do people do because of this control, and is it what the strategy needs?'] });

export const controlTemplates: Template[] = atTwoMarks([levels, control, kinds, fits, words, strategic, stratFacts, system, controlStatements, stratStatements]);
