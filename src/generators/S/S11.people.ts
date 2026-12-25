/** S11 templates, second half: marketing and loyal customers (c5), productive staff (c6), and who manages people (c7). */
import { table } from '@/content/rich';
import type { Template } from '../api';
import { PERCENT, RUPEES, count, figureTemplate, grab, rupees, val } from '../C/costing.shared';
import { atTwoMarks, classifyTemplate, err, fact, factTemplate, item, pickTemplate, scene, sceneTemplate, statementsTemplate, type Fact, type Scene } from './S01.kit';

// ---------------------------------------------------------------- c5: marketing and loyal customers

export const FLOW: Fact[] = [
  fact('Marketing strategy covers segments, price, promotion, product design and distribution.', 'Marketing strategy covers advertising only.', 'Advertising is one of several choices. The first is which buyers to serve.'),
  fact('The defection rate is the share of customers who go over to rivals in a year.', 'The defection rate is the share of goods that buyers send back in a year.', 'Goods sent back are returns. Defection is about customers who leave.'),
  fact('Winning a new customer often costs a fixed sum once.', 'Winning a new customer costs a firm nothing.', 'Advertising, a new account and an opening gift are paid before the first profit comes in.'),
  fact('The longer a customer stays, the more sales share the cost of winning that customer.', 'The longer a customer stays, the more it has cost to win that customer.', 'The cost of winning is paid once and is spread over all later sales.'),
  fact('A lower defection rate can lower the cost per unit.', 'A lower defection rate has no bearing on cost.', 'Fewer new customers must then be won to keep sales level.'),
  fact('Loyal customers often bring new ones by praising the firm.', 'Loyal customers keep new ones away.', 'A friend’s advice costs the firm nothing and is trusted more than an advertisement.'),
  fact('To lower defection, a firm should ask those who left for their reasons.', 'To lower defection, a firm should forget those who left and look ahead.', 'Only the reasons for leaving show what must be changed for the others.'),
  fact('Low prices and strong promotion can speed up the way down the experience curve.', 'Low prices and strong promotion delay the way down the experience curve.', 'More sales mean more output, and with total output the cost of a unit falls.'),
  fact('Supply chain management aims at low stock and a high stock turnover.', 'Supply chain management aims at high stock and a low stock turnover.', 'Stock ties up money and room. A good flow needs little of it.'),
  fact('Just-in-time gives up the buffer that protects against late deliveries.', 'Just-in-time adds a buffer that protects against late deliveries.', 'Saving stock is the gain, and being open to disturbance is the price.'),
  fact('Buying from two suppliers lowers the risk of depending on one.', 'Buying from two suppliers doubles the risk of depending on one.', 'If one fails, the other can still deliver.'),
  fact('A customer who leaves soon after joining often means a loss.', 'A customer who leaves soon after joining is the most profitable kind.', 'The cost of winning has been paid, but too few sales have followed.'),
];
const flow = factTemplate({ id: 'S11.true-of-supply-and-marketing', conceptId: 'c5', difficulty: 'easy', about: 'supply chain and marketing strategy', facts: FLOW, hints: ['What costs money once, and what costs money as long as it lies there?'] });
const flowStatements = statementsTemplate({ id: 'S11.statements-on-supply-and-marketing', conceptId: 'c5', difficulty: 'complex', about: 'supply chain and marketing strategy', facts: FLOW, hints: ['Think of the cost of winning a customer and of the cost of holding stock.'] });

const SERVICES = ['a broadband firm', 'a chain of gyms', 'a mobile phone network', 'a milk delivery service', 'a pest control firm', 'a news app', 'a water-can service', 'a laundry service'] as const;
const defection = figureTemplate({
  id: 'S11.defection-rate',
  conceptId: 'c5',
  difficulty: 'medium',
  format: PERCENT,
  build(rng) {
    const start = 100 * rng.int(20, 90);
    const rate = rng.int(8, 30);
    const lost = (start * rate) / 100;
    const won = lost + 100 * rng.pick([-3, -2, 2, 3, 4, 5]);
    if (won <= 0 || won === lost) return null;
    const end = start - lost + won;
    return {
      text: `The figures of ${rng.pick(SERVICES)} for a year are given below. What is its yearly defection rate?`,
      tables: [table(['Customers', 'Number'], [['At the beginning of the year', count(start)], ['Won during the year', count(won)], ['At the end of the year', count(end)]])],
      conventions: ['Defection rate = customers lost to rivals during the year as a percentage of customers at the beginning.', 'All customers who left went to rivals, and all of them had been customers at the beginning.'],
      hints: ['First find how many were lost.', 'Lost = beginning + won − end.'],
      working: [
        { title: 'Customers lost', text: `${count(start)} + ${count(won)} − ${count(end)} = ${count(lost)}` },
        { title: 'Defection rate', text: `${count(lost)} ÷ ${count(start)} × 100 = ${rate}%` },
      ],
      explanation: `${count(lost)} of ${count(start)} customers left, which is ${rate}%. New customers hide this loss but do not undo it.`,
      answer: rate,
      errors: [
        err((Math.abs(end - start) / start) * 100, 'Took the change in the number of customers.', 'The change mixes those who left with those who came. The rate counts only those who left.', true),
        err((won / start) * 100, 'Took the customers won.', 'These are the ones who came and not the ones who left.'),
        err((lost / end) * 100, 'Divided by the customers at the end.', 'Those who left were part of the number at the beginning.'),
        err((lost / (start + won)) * 100, 'Divided by all customers of the year.', 'The convention asks for the number at the beginning.'),
      ],
    };
  },
  check: (q) => ((val(q, 'At the beginning of the year') + val(q, 'Won during the year') - val(q, 'At the end of the year')) / val(q, 'At the beginning of the year')) * 100,
});

const loyalty = figureTemplate({
  id: 'S11.gain-from-a-longer-stay',
  conceptId: 'c5',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [r1, r2] = rng.pick([[50, 25], [50, 20], [40, 25], [40, 20], [25, 20], [25, 10], [20, 10], [50, 40]] as const);
    const margin = rng.step(600, 3000, 100);
    const winning = rng.step(500, 2500, 100);
    const [y1, y2] = [100 / r1, 100 / r2];
    const [p1, p2] = [margin * y1 - winning, margin * y2 - winning];
    if (p1 <= 0) return null;
    const who = rng.pick(SERVICES);
    return {
      text: `The marketing head of ${who} plans better service that lowers the yearly defection rate from ${r1}% to ${r2}%. The better service costs nothing extra. What will be the profit from one customer over the whole stay after the change?`,
      tables: [table(['For one customer', 'Amount'], [['Cost of winning, paid once', rupees(winning)], ['Profit in each year, before the cost of winning', rupees(margin)]])],
      conventions: ['Average stay in years = 1 ÷ yearly defection rate. Example: if 5 customers in 100 leave each year, a customer stays 100 ÷ 5 = 20 years on average.', 'Interest is left out.'],
      hints: ['Turn the new defection rate into years.', 'The cost of winning is paid only once.'],
      working: [
        { title: 'Average stay after the change', text: `1 ÷ ${r2}% = ${y2} years` },
        { title: 'Profit from one customer', text: `${rupees(margin)} × ${y2} − ${rupees(winning)} = ${rupees(p2)}` },
        { title: 'For comparison, before the change', text: `${rupees(margin)} × ${y1} − ${rupees(winning)} = ${rupees(p1)}` },
      ],
      explanation: `The stay grows from ${y1} to ${y2} years, and the cost of winning is spread over all of them. One customer now brings ${rupees(p2)} instead of ${rupees(p1)}.`,
      answer: p2,
      errors: [
        err(margin * y2, 'Forgot the cost of winning the customer.', 'It must be taken off once.', true),
        err((margin - winning) * y2, 'Took off the cost of winning in each year.', 'It is paid once and not every year.'),
        err(p1, 'Used the old defection rate.', 'The question asks for the profit after the change.'),
        err(margin * (y1 + y2) - winning, 'Added the old and the new length of stay.', 'After the change a customer stays for the new average only.'),
        err(margin * y2 + winning, 'Added the cost of winning.', 'It is money spent and has to be taken off.'),
        err(p2 - p1, 'Gave the increase only.', 'The question asks for the whole profit after the change.'),
        err(margin * (1 - r2 / 100) * y2 - winning, 'Took the defection rate off the yearly profit as well.', 'The rate has already been used to find the length of the stay.'),
      ],
    };
  },
  check: (q) => val(q, 'Profit in each year, before the cost of winning') * (100 / grab(q, /to (\d+)%/)) - val(q, 'Cost of winning, paid once'),
});

// ---------------------------------------------------------------- c6: productive staff

type Lever = 'hire' | 'train' | 'team' | 'pay';
const levers = classifyTemplate<Lever>({
  id: 'S11.which-lever-of-productivity',
  conceptId: 'c6',
  difficulty: 'easy',
  cats: {
    hire: { label: 'Hiring strategy', means: 'Hiring strategy chooses people whose attitude and gifts fit the firm.' },
    train: { label: 'Training of employees', means: 'Training makes the people who are already there more skilled.' },
    team: { label: 'Self-managing teams', means: 'A self-managing team plans, shares out and controls its own work.' },
    pay: { label: 'Pay for performance', means: 'Pay for performance ties a part of the reward to results.' },
  },
  ask: 'Which way to raise the productivity of staff is this?',
  hints: ['Choosing people, teaching them, letting them run their work, or rewarding results?'],
  items: [
    item('A café tests applicants by letting them serve guests for one hour. Those who smile when it gets hectic are taken.', 'hire', 'train', 'People are chosen by their attitude before they join.'),
    item('A courier takes only riders who know the town by heart.', 'hire', 'train', 'The skill is sought in the person who joins.'),
    item('A design house turns down brilliant people who cannot work with others.', 'hire', 'team', 'It is a rule for whom to take.'),
    item('A clinic asks itself which qualities its strategy calls for and looks for them in each interview.', 'hire', 'pay', 'The choice of people is matched to the strategy.'),
    item('Welders of a boatyard spend two weeks a year learning new methods.', 'train', 'hire', 'Those already employed gain skills.'),
    item('A bank shows its tellers how to detect forged notes in half the time.', 'train', 'pay', 'New skill makes the same people quicker.'),
    item('Before new machines arrive, all 80 operators practise on a model.', 'train', 'team', 'Skills are built up for a more complex task.'),
    item('Experienced cooks teach the younger ones each Monday morning.', 'train', 'team', 'Knowledge is passed on to people in the firm.'),
    item('Nine people build a whole pump, set their own shifts and choose new members themselves.', 'team', 'hire', 'The group itself does what a superior used to do.'),
    item('The post of foreman is dropped. Each group of twelve orders its material and plans its holidays.', 'team', 'pay', 'The group takes over the duties of managers.'),
    item('In a print shop, eight people rotate through all tasks and decide among themselves who does what.', 'team', 'train', 'They run their work together and can stand in for one another.'),
    item('A group of ten nurses runs a ward on its own, with no superior on the spot.', 'team', 'hire', 'Planning and control lie with the group.'),
    item('Each shift that stays below 1% waste receives a bonus, shared equally.', 'pay', 'team', 'A result decides on part of the reward.'),
    item('Sellers receive 2% of the sales that are still paid for after a year.', 'pay', 'hire', 'The reward depends on a result.'),
    item('A mill doubles the yearly bonus if both quality and quantity reach their marks.', 'pay', 'train', 'The bonus is tied to measured results.'),
    item('Drivers are paid extra for each month without an accident.', 'pay', 'train', 'Safe driving is the result that is rewarded.'),
  ],
});

export const TEAMS: Scene[] = [
  scene('Harsh Lamps wants its fitters to help one another. It pays a bonus to the fastest fitter of each week. What will happen, and what would fit better?',
    'Help dries up; a bonus for the whole team fits', 'Whoever helps a colleague loses the bonus. A team bonus makes help worthwhile.',
    ['Help grows; the bonus should simply be doubled', 'Took more money for more help.', 'A larger prize for one person makes the others even stronger rivals.'],
    ['Nothing changes; people help from habit', 'Denied that pay steers.', 'A habit that costs money every week soon fades.'],
    ['Help dries up; all pay should be abolished', 'Threw out pay as a whole.', 'The trouble is what is rewarded, not that there is a reward.']),
  scene('A works abolishes all foremen on Monday and declares: “You are self-managing teams now.” By Friday there is chaos. What was forgotten above all?',
    'Training for the tasks of a manager', 'Planning, ordering and settling disputes have to be learnt before a team can take them over.',
    ['A higher number of foremen than before', 'Went back to the old order.', 'Then the teams would not manage themselves.'],
    ['A written rule for each hand movement', 'Added orders from above.', 'It would take away the freedom on which the idea rests.'],
    ['Larger teams of eighty to a hundred people', 'Took size for strength.', 'So many cannot settle matters by talking. Teams are small.']),
  scene('Which effect of self-managing teams lowers cost even if nobody works faster?',
    'Fewer levels of supervisors are needed', 'The team does part of what supervisors did, so the hierarchy becomes flatter.',
    ['Each member learns only one single task', 'Turned the idea round.', 'Members learn all tasks and can stand in for one another.'],
    ['More stock lies between the workplaces', 'Named an effect that costs money.', 'Stock raises cost.'],
    ['All decisions now need the head’s consent', 'Turned the idea round.', 'The team decides on its own work.']),
  scene('An airline wins by its friendly service. It has two applicants: P has long experience and is surly; Q is a beginner who gets on with everyone. Which choice fits the strategy, and why?',
    'Q, as warmth is hard to teach', 'The firm lives on friendliness. The routine of the work can be learnt in training.',
    ['P, as experience always beats attitude', 'Made a rule of experience.', 'A surly person harms just what the airline sells.'],
    ['P, as training a beginner costs money', 'Looked at one cost only.', 'Guests lost through surliness cost more.'],
    ['Either, as hiring has no link with strategy', 'Cut hiring off from strategy.', 'People carry out the strategy every day.']),
  scene('A call centre pays by the number of calls per hour. Calls become shorter, and the same customers ring three times. What is wrong with this pay?',
    'It rewards the wrong performance', 'What counts is the solved problem. The firm must define with care what it pays for.',
    ['It is too low for the number of calls', 'Thought of the amount.', 'More money for the same measure would only strengthen the effect.'],
    ['Pay must never depend on results at all', 'Made a rule out of one failure.', 'A bonus for problems solved at the first call could help.'],
    ['It is paid per hour and not per month', 'Looked at the period.', 'The measure is at fault and not the period.']),
  scene('Teams at Garuda Motors plan their work well, but their machines need nine hours to change from one model to another, so plans come to nothing. What does this show?',
    'Teams need flexible machines to do their best', 'Freedom to plan is of little use if the plant allows no other plan.',
    ['Teams should not plan their own work', 'Blamed the teams.', 'They plan well. The machines hold them back.'],
    ['The teams are paid too much for their work', 'Thought of pay.', 'Nothing in the scene is about pay.'],
    ['More supervisors would shorten the change', 'Trusted in supervision.', 'Looking on does not make a machine change faster.']),
  scene('Which figure would show most directly that training has made the workers of a brick works more productive?',
    'More good bricks an hour', 'Productivity relates output to the labour put in.',
    ['Hours spent in training rise', 'Took the input for the result.', 'Hours of training are what is spent, not what is gained.'],
    ['The number of workers rises', 'Took size for productivity.', 'More people make more bricks, but not each of them.'],
    ['The price of a brick rises', 'Mixed in the market.', 'Prices can rise for many reasons outside the works.']),
  scene('Productive research staff help the return on capital of a drug maker. Through which figure does this show?',
    'More sales from new drugs for each rupee of research', 'The same spending on research brings in more income.',
    ['Fewer new drugs for each rupee of research', 'Turned the figure round.', 'That would be a loss of productivity.'],
    ['Higher spending on research at equal sales', 'Took cost for success.', 'Higher cost at equal sales lowers the return.'],
    ['A larger number of laboratories at equal sales', 'Took plant for success.', 'More capital at equal sales lowers the return.']),
  scene('A team of seven at Usha Prints covers for a sick member without any order from above. What made this possible?',
    'All members have learnt all the tasks', 'Rotation through the tasks makes a team flexible.',
    ['Each member guards a task of one’s own', 'Took narrow roles for strength.', 'Then nobody could stand in.'],
    ['The head has a plan for every sick day', 'Looked upwards.', 'The scene says that no order came from above.'],
    ['The team is paid for each day of sickness', 'Invented a reward.', 'Nothing of the kind is said, and it would reward the wrong thing.']),
  scene('A sales force earns nearly all its pay from personal commission. The new strategy needs sellers, engineers and service staff to serve large buyers together. What is the danger?',
    'Personal pay works against teamwork', 'Sellers will not share buyers or time if it costs them their own income.',
    ['Personal commission is against the law', 'Raised a point of law.', 'It is a normal form of pay. The question is whether it fits.'],
    ['Engineers will sell more than the sellers', 'Guessed at a result.', 'The scene gives no ground for it.'],
    ['Large buyers will ask to pay commission', 'Mixed up who pays.', 'The firm pays its sellers, not the buyer.']),
  scene('Teams of a paint works were introduced in haste to save wages. After a year output is the same and tempers are short. What is the best judgement?',
    'The idea may be sound, but it was rushed', 'Teams need time, training and fitting equipment. Haste in cutting cost spoils them.',
    ['Teams never work outside of offices', 'Made a rule out of one case.', 'Many works use them with success.'],
    ['Output must rise at once if an idea is good', 'Allowed no time.', 'People have to learn the new way first.'],
    ['Wages should have been cut more deeply', 'Asked for more of the same.', 'The wish to save quickly was a part of the trouble.']),
  scene('Two mills pay the same yearly sum in bonuses. Mill P pays by each person’s output. Mill Q pays by the output of good cloth of each team. Where will an experienced weaver more likely show a newcomer the tricks of the trade?',
    'In Q, as the newcomer’s success pays for both', 'In a team bonus, help to one member raises the reward of all.',
    ['In P, as the weaver then earns more alone', 'Overlooked the cost of helping.', 'Time spent on teaching lowers the weaver’s own output and pay.'],
    ['In both alike, as the sums are the same', 'Compared only the sums.', 'What a bonus is paid for matters as much as its size.'],
    ['In neither, as bonuses make people selfish', 'Judged all bonuses alike.', 'The team bonus of Q rewards help.']),
];
const teams = sceneTemplate({ id: 'S11.teams-hiring-and-pay-scenes', conceptId: 'c6', difficulty: 'complex', scenes: TEAMS, hints: ['Ask what people in the scene are paid for, and what they have been taught.'] });

// ---------------------------------------------------------------- c7: who manages people

type Role = 'service' | 'regulator' | 'advisor' | 'agent';
const roles = classifyTemplate<Role>({
  id: 'S11.which-role-of-hr',
  conceptId: 'c7',
  difficulty: 'medium',
  cats: {
    service: { label: 'Service provider', means: 'As a service provider, the HR function carries out tasks such as recruiting for line managers, who decide.' },
    regulator: { label: 'Regulator', means: 'As a regulator, the HR function sets rules that line managers must keep.' },
    advisor: { label: 'Adviser', means: 'As an adviser, the HR function gives line managers its view on questions of staff strategy and good practice.' },
    agent: { label: 'Agent of change', means: 'As an agent of change, the HR function pushes the organisation forward to a new way of working.' },
  },
  ask: 'In which role does the human resource (HR) department act here?',
  hints: ['Does it do a task, set a rule, give a view, or push a change?'],
  items: [
    item('A branch head needs three clerks. HR advertises the posts and invites applicants; the branch head decides.', 'service', 'advisor', 'It does a task for a line manager who holds the responsibility.'),
    item('HR books rooms and trainers for the courses that the heads of works have asked for.', 'service', 'agent', 'It carries out what line managers have ordered.'),
    item('HR runs the payroll and prints the contracts that the department heads have agreed.', 'service', 'regulator', 'It is a service. The terms were agreed by others.'),
    item('On request, HR arranges the medical checks for the drivers of the dispatch head.', 'service', 'regulator', 'It fulfils a request.'),
    item('HR lays down that nobody may be promoted without two written appraisals.', 'regulator', 'advisor', 'It is a rule that all managers must keep.'),
    item('Heads of works may fix wages only within bands that HR has set.', 'regulator', 'service', 'HR draws the limits within which others decide.'),
    item('HR stops a hiring because the post was not advertised within the firm, as its own rule demands.', 'regulator', 'service', 'It enforces its rule.'),
    item('HR forbids overtime of more than eight hours a week in all branches.', 'regulator', 'agent', 'It sets a limit for line managers.'),
    item('The works manager asks whether team pay would suit the new strategy. HR shows how others do it and gives its view.', 'advisor', 'regulator', 'It gives a view. The manager decides.'),
    item('HR points out to a head of sales that the plan for commissions could harm teamwork, and leaves the choice to the head.', 'advisor', 'regulator', 'It is counsel and not a rule.'),
    item('Before a new works is planned, HR tells the board which skills can be found in each of three towns.', 'advisor', 'service', 'Its knowledge helps others to decide on a strategy.'),
    item('HR compares the firm’s appraisals with the best practice of the trade and proposes improvements to the managers.', 'advisor', 'agent', 'It recommends, and others decide.'),
    item('HR brings heads of all units together and wins them for doing away with four levels of rank.', 'agent', 'advisor', 'It moves the organisation to a new state.'),
    item('To break up old habits, HR lets managers swap posts for a month and keeps the pressure up until meetings change.', 'agent', 'regulator', 'It drives a change of culture.'),
    item('HR leads the move from single workplaces to teams, visits each hall and does not rest until the last one has changed.', 'agent', 'service', 'It is the motor of the change.'),
    item('HR takes the lead in turning a slow office into a quick service: it finds allies, removes obstacles and celebrates first successes.', 'agent', 'advisor', 'It pushes the firm forward itself.'),
  ],
});

type Side = 'hard' | 'soft';
const sides = pickTemplate<Side>({
  id: 'S11.pick-hard-or-soft-issue',
  conceptId: 'c7',
  difficulty: 'medium',
  cats: {
    hard: { label: 'Harder issue', means: 'Harder issues are systems and plans of personnel work.', chosen: 'Took a formal system for a matter of behaviour.' },
    soft: { label: 'Softer issue', means: 'Softer issues concern behaviour and culture.', chosen: 'Took a matter of behaviour for a formal system.' },
  },
  asks: { hard: 'Which of these is one of the **harder** issues of managing people, that is, a matter of formal systems?', soft: 'Which of these is one of the **softer** issues of managing people, that is, a matter of behaviour and culture?' },
  hints: ['Could it be settled by a form, a plan or a system, or only by the way people act together?'],
  items: [
    item('An audit of which skills the firm will need in five years', 'hard', 'soft', 'It is a formal survey of needs.'),
    item('A yearly round in which goals are set and results assessed', 'hard', 'soft', 'It is a system of appraisal.'),
    item('A new table of pay bands and bonuses', 'hard', 'soft', 'Rewards are laid down in a system.'),
    item('A plan for recruiting forty engineers by next summer', 'hard', 'soft', 'It is a formal plan for staff.'),
    item('A register of people who could follow the present heads', 'hard', 'soft', 'Succession is planned in a formal way.'),
    item('A budget and a timetable for training courses', 'hard', 'soft', 'Training is planned and paid for by a system.'),
    item('Questionnaires that colleagues fill in about each manager', 'hard', 'soft', 'It is a tool of assessment.'),
    item('The unspoken belief that bad news is best kept quiet', 'soft', 'hard', 'It is a matter of culture.'),
    item('The way a head reacts when someone admits a mistake', 'soft', 'hard', 'It is conduct, and it shapes the conduct of others.'),
    item('The patience needed until old habits give way', 'soft', 'hard', 'A change of behaviour takes its time.'),
    item('The pride of the night shift, which looks down on the day shift', 'soft', 'hard', 'It concerns how groups behave towards one another.'),
    item('The tone in which departments speak of each other', 'soft', 'hard', 'It is a part of the culture.'),
    item('The skill of leading each group in the style that it needs', 'soft', 'hard', 'It is about relations and leadership.'),
    item('The habit of waiting for orders although ideas are asked for', 'soft', 'hard', 'It is behaviour that has grown over years.'),
  ],
});

export const PEOPLE: Fact[] = [
  fact('Productive employees lower the cost of the goods sold for each rupee of sales.', 'Productive employees raise the cost of the goods sold for each rupee of sales.', 'More output for the same wages makes each unit cheaper.'),
  fact('The people a firm hires should fit its strategy.', 'The people a firm hires should be chosen without a thought of its strategy.', 'A firm that lives on friendly service needs friendly people.'),
  fact('A self-managing team usually has about five to fifteen members.', 'A self-managing team usually has several hundred members.', 'Only a small group can plan and settle its work by talking to one another.'),
  fact('Members of a self-managing team learn one another’s tasks.', 'Members of a self-managing team each keep to one narrow task.', 'So they can stand in for one another and spread the load.'),
  fact('Pay linked to the results of a team supports cooperation.', 'Pay linked to the results of a team sets its members against one another.', 'Whoever helps a member of the team also helps to earn the bonus.'),
  fact('Before pay is linked to performance, it must be clear which performance is wanted.', 'Pay can be linked to any figure, as people work harder in every case.', 'People follow the figure that is paid for, even if it harms the firm.'),
  fact('An appraisal from all sides also asks colleagues and sometimes customers.', 'An appraisal from all sides asks only the direct superior.', 'The superior sees just one part of a person’s work.'),
  fact('People are managed mostly by line managers and not only by the HR department.', 'People are managed by the HR department alone.', 'Line managers see their people daily and carry the strategy out with them.'),
  fact('Heavy pressure of short-term targets can keep line managers from developing people.', 'Heavy pressure of short-term targets helps line managers to develop people.', 'Training pays only after a time, and the target is due on Friday.'),
  fact('The HR department can find it hard to be rule-setter and adviser at once.', 'The HR department can be rule-setter and adviser at once without any conflict.', 'Few people open their hearts to someone who also checks whether they keep the rules.'),
  fact('New systems alone rarely change the culture of a firm.', 'New systems alone are enough to change the culture of a firm.', 'Behaviour changes slowly, through example and practice.'),
  fact('Top managers should draw middle managers into the making of strategy.', 'Top managers should pass over middle managers in the making of strategy.', 'Middle managers shape daily work. What they do not support will not last.'),
  fact('An outside recruiter knows many firms but not the details of this one.', 'An outside recruiter knows the details of this firm better than its own staff do.', 'Wide experience is the strength of outsiders, and distance is their weakness.'),
];
const people = factTemplate({ id: 'S11.true-of-people-strategy', conceptId: 'c6', difficulty: 'easy', about: 'human resource strategy', facts: PEOPLE, hints: ['Picture a team at work and ask what the statement would do to it.'] });
const peopleStatements = statementsTemplate({ id: 'S11.statements-on-people-strategy', conceptId: 'c7', difficulty: 'complex', about: 'human resource strategy', facts: PEOPLE, hints: ['Who sees the staff daily? What are people paid for?'] });

export const peopleTemplates: Template[] = atTwoMarks([flow, flowStatements, defection, loyalty, levers, teams, roles, sides, people, peopleStatements]);
