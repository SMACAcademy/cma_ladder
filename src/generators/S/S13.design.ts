/** S13 templates, second half: rules for a new design (c4), figures of a process (c5), dangers (c6). */
import { toDecimals } from '@/engine/math/round';
import { table } from '@/content/rich';
import type { Template } from '../api';
import { PERCENT, RUPEES, figureTemplate, grab, rupees, sum, val, type OptionFormat } from '../C/costing.shared';
import { atTwoMarks, classifyTemplate, err, fact, factTemplate, item, matchTemplate, scene, sceneTemplate, statementsTemplate, type Fact, type Scene } from './S01.kit';

// ---------------------------------------------------------------- c4: rules for a new design

type RuleA = 'join' | 'decide' | 'order' | 'versions';
const rulesA = classifyTemplate<RuleA>({
  id: 'S13.which-rule-jobs-and-order',
  conceptId: 'c4',
  difficulty: 'medium',
  cats: {
    join: { label: 'Several jobs become one', means: 'Joining jobs means that one person does what used to pass through several hands.' },
    decide: { label: 'Those who do the work decide', means: 'Letting workers decide means that a case need no longer climb to a superior.' },
    order: { label: 'Steps follow their natural order', means: 'Natural order means that a step begins when its input is ready, side by side with others where possible.' },
    versions: { label: 'A process has several versions', means: 'Several versions mean that simple and difficult cases take different ways.' },
  },
  ask: 'Which rule of process design is applied here?',
  hints: ['Fewer hands, more power to decide, a better sequence, or different ways for different cases?'],
  items: [
    item('Until now, one clerk took the order, a second checked the stock and a third wrote the bill. Now one person does all three.', 'join', 'decide', 'Three jobs have become one.'),
    item('Reception, measuring and billing at a tailor’s shop are now done by the same assistant.', 'join', 'versions', 'One person covers what three used to do.'),
    item('A loan passes no longer through five specialists; one trained adviser does the whole work.', 'join', 'versions', 'The hand-overs fall away as one person does it all.'),
    item('At a garage, the person who takes the call also finds the fault, orders the part and rings the customer back.', 'join', 'order', 'Four tasks lie in one hand.'),
    item('Shop assistants may refund up to ₹ 2,000 on their own. They used to ring the area office.', 'decide', 'join', 'The decision moves to the person at the counter.'),
    item('A nurse on the spot may order a second blood test without waiting for the head of the ward.', 'decide', 'order', 'The person who does the work decides.'),
    item('Drivers settle small disputes over a delivery themselves instead of writing a report to the office.', 'decide', 'join', 'No superior has to be asked.'),
    item('The line worker stops the machine when something looks wrong. No foreman has to be called for it.', 'decide', 'versions', 'Judgement is left to the worker.'),
    item('The foundations are poured while the walls are still being drawn. Before, all drawings had to be finished.', 'order', 'join', 'Work begins as soon as what it needs is there.'),
    item('The laboratory no longer waits for the bill of the ward. It tests as soon as the sample arrives.', 'order', 'decide', 'The test needs the sample and not the bill.'),
    item('Two checks that do not depend on each other now run at the same time.', 'order', 'versions', 'Side by side replaces one after the other.'),
    item('The visa office asks for the photograph at the time of printing and not on the first day, when nobody needs it.', 'order', 'versions', 'Each input is asked for where it is needed.'),
    item('An insurer has three ways for claims: at once by phone, by one adviser, or by a team of experts.', 'versions', 'join', 'Each kind of case takes its own path.'),
    item('Travellers with hand baggage use a gate of their own; the others go to the counter.', 'versions', 'order', 'Simple cases need not follow the path of difficult ones.'),
    item('A bank sorts applications on arrival: plain ones take 20 minutes, odd ones go to a specialist.', 'versions', 'decide', 'Not every case needs the full path.'),
    item('Repairs under ₹ 500 are done on the spot, larger ones in the workshop, and very large ones by the maker.', 'versions', 'decide', 'There are three ways for three sizes of case.'),
  ],
});

type RuleB = 'place' | 'checks' | 'contact' | 'both';
const rulesB = classifyTemplate<RuleB>({
  id: 'S13.which-rule-place-and-checks',
  conceptId: 'c4',
  difficulty: 'medium',
  cats: {
    place: { label: 'Work is done where it makes the most sense', means: 'Work may move across departments, or even to a supplier or customer, if it is done best there.' },
    checks: { label: 'Only checks that pay are kept', means: 'A check is kept only if it saves more than it costs.' },
    contact: { label: 'One case manager is the contact', means: 'A case manager is the one person to whom the customer turns, however many people are at work behind.' },
    both: { label: 'Local decisions rest on shared data', means: 'Shared data let local offices decide while the whole firm sees and coordinates.' },
  },
  ask: 'Which rule of process design is applied here?',
  hints: ['Where is the work done, what does a check cost, whom does the customer call, or who sees the data?'],
  items: [
    item('A department buys its pencils in the shop next door instead of asking the central buying office.', 'place', 'checks', 'For so small an order, the department itself is the best place.'),
    item('The maker of the bottles now watches the stock of bottles in the dairy and refills it.', 'place', 'both', 'The supplier can do this best.'),
    item('Customers of a kitchen shop enter their own measures on a screen; the office no longer types them.', 'place', 'contact', 'The one who knows the measures enters them.'),
    item('The unit that uses a machine now also does its small repairs, not a department at the other end of the yard.', 'place', 'checks', 'The work moves to where it is quickest.'),
    item('Bus tickets are no longer checked at every stop. Spot checks cost a fifth and lose almost nothing.', 'checks', 'place', 'The full check cost more than it saved.'),
    item('Travel bills under ₹ 1,000 are paid without a look. Each check used to cost ₹ 300.', 'checks', 'contact', 'The cost of a check is held against its use.'),
    item('Four people used to compare the same list. One comparison is left, as the others never found a thing.', 'checks', 'both', 'Checks without a use are dropped.'),
    item('Because goods are paid on arrival, nobody has to compare invoices with delivery notes any more.', 'checks', 'place', 'A reconciliation that cost much and found little falls away.'),
    item('A family that builds a house speaks with one adviser only, though 14 offices are at work behind the scenes.', 'contact', 'both', 'One person answers for the whole case.'),
    item('Every patient has one nurse who knows all dates and answers all questions.', 'contact', 'place', 'The patient need not ring from door to door.'),
    item('An exporter used to call transport, customs and accounts. Now one person takes the call and knows it all.', 'contact', 'both', 'A single contact stands between the customer and a complex process.'),
    item('In a large power project, the client gets one name and one number for all questions.', 'contact', 'checks', 'It is the role of a case manager.'),
    item('Sellers in 40 towns agree on prices themselves. All see the same stock and prices on their screens at once.', 'both', 'place', 'The decision is local, and the data keep the whole together.'),
    item('Each hospital of a group orders for itself, but a common system adds up the orders and gets the bulk price.', 'both', 'place', 'It joins the gain of freedom with the gain of size.'),
    item('Branches decide on small loans, while the head office sees every loan in the common system the same minute.', 'both', 'contact', 'Freedom and overview go together.'),
    item('Every plant plans its own week. As all plans lie in one database, two plants never order the same crane.', 'both', 'checks', 'Coordination happens through shared information.'),
  ],
});

export const RULES: Fact[] = [
  fact('One person who handles a whole case saves hand-overs.', 'One person who handles a whole case adds hand-overs.', 'With each change of hands, a file waits and somebody has to read it anew.'),
  fact('Unless the law demands it, a check is worth keeping only if it saves more than it costs.', 'A check is worth keeping whatever it costs.', 'To guard ₹ 100 with a check of ₹ 300 makes a firm poorer.'),
  fact('Simple and difficult cases should be able to take different ways.', 'All cases should take the way that was built for the most difficult one.', 'Otherwise the many simple cases wait for experts whom they do not need.'),
  fact('Steps that do not depend on each other can run side by side.', 'Steps that do not depend on each other must run one after the other.', 'Only a step that needs the result of another has to wait for it.'),
  fact('A case manager gives the customer a single contact.', 'A case manager sends the customer from office to office.', 'The case manager knows the state of the case and speaks for all who work on it.'),
  fact('Shared data can join local decisions with an overview of the whole.', 'Shared data force every decision back to the head office.', 'The centre can see everything without having to approve everything.'),
  fact('Work can move to a supplier or a customer if it is done best there.', 'Work must never cross the border of the firm in a new design.', 'A customer who enters an address makes fewer mistakes than a clerk who guesses it.'),
  fact('Generalists with good data can do much of what specialists did before.', 'Generalists can never take over any work from specialists.', 'Most cases are plain. Specialists are then called only for the odd ones.'),
  fact('Power to decide should lie with those who do the work.', 'Power to decide should lie as many levels above the work as possible.', 'Each question to a superior costs waiting time.'),
  fact('Every place where two records are compared is a place where time can be saved.', 'The more often records are compared, the quicker a process becomes.', 'Entering a thing once, and correctly, makes the comparison needless.'),
  fact('A process should begin with the result that is wanted.', 'A process should begin with the forms that are already printed.', 'Forms serve the result and can be changed.'),
  fact('Fewer hand-overs often improve quality as well as speed.', 'Fewer hand-overs improve speed only at the expense of quality.', 'At each hand-over, knowledge is lost and mistakes creep in.'),
];
const rules = factTemplate({ id: 'S13.true-of-process-design', conceptId: 'c4', difficulty: 'medium', about: 'the new design of a process', facts: RULES, hints: ['Follow a single case: where does it lie waiting?'] });
const ruleStatements = statementsTemplate({ id: 'S13.statements-on-process-design', conceptId: 'c4', difficulty: 'complex', about: 'the new design of a process', facts: RULES, hints: ['Follow a single case: who touches it, who decides, where does it wait?'] });

const pairs = matchTemplate({
  id: 'S13.match-process-words',
  conceptId: 'c4',
  difficulty: 'easy',
  intro: 'Match each term with its meaning.',
  heads: ['Term', 'Meaning'],
  pairs: [
    ['Process', 'Chain of steps that ends in a result for a customer'],
    ['Process map', 'Drawing of all steps, hand-overs and waits'],
    ['Hand-over', 'Point at which work passes to another person'],
    ['Case manager', 'Single contact for a customer in a complex process'],
    ['Reconciliation', 'Comparing two records of the same thing'],
    ['Clean sheet', 'Designing as if nothing existed yet'],
    ['Generalist', 'Person who handles a whole case and not one part'],
    ['Routine', 'Way of working that people follow without thinking'],
    ['Cycle time', 'Time from the start of a case to its end'],
    ['Turnaround strategy', 'Plan to lead a failing firm back to profit'],
    ['Automation', 'Machines or software take over steps'],
    ['Bottleneck', 'Step at which work piles up'],
  ],
  hints: ['Begin with the pairs you know and strike them out.'],
});

export const REDESIGN: Scene[] = [
  scene('At Vagai Loans an application passes five desks in six days. The work itself takes 90 minutes. Nine cases in ten are plain. Which new design fits best?',
    'One adviser for all plain cases', 'Most of the time is waiting between desks. Plain cases do not need five specialists.',
    ['Five faster desks with new computers', 'Sped up the 90 minutes.', 'The six days are waiting time, which would hardly change.'],
    ['A sixth desk that watches the other five', 'Added a hand-over.', 'One more desk means one more wait.'],
    ['Experts for all cases, plain or not', 'Built for the hardest case.', 'Nine cases in ten would wait for someone they do not need.']),
  scene('A firm spends ₹ 450 to check each travel bill. On average a check finds an error of ₹ 60. Which step follows from good process design?',
    'Pay at once and check a small sample', 'A full check costs far more than it saves. A sample keeps people careful.',
    ['Check each bill twice, to be on the safe side', 'Doubled the loss.', 'Each bill would then cost ₹ 900 to save little more than ₹ 60.'],
    ['Forbid all travel, so that no bills arise', 'Threw out the work with the bill.', 'Trips serve the business.'],
    ['Keep the check, as errors must never be paid', 'Forgot the cost of the check.', 'Finding ₹ 60 for ₹ 450 makes the firm poorer.']),
  scene('Customers of a solar firm ring four offices to learn when their panel will come. The four offices are needed, as grid, roof, loan and permit are difficult matters. What helps the customer most?',
    'One case manager who knows the whole case', 'The complex work goes on behind, and the customer has one contact.',
    ['A list with the numbers of all four offices', 'Left the work to the customer.', 'The customer would still have to ring four times.'],
    ['Closing three of the four offices at once', 'Overlooked that they are needed.', 'The scene says that all four matters are difficult.'],
    ['A fifth office for complaints about the four', 'Added one more call.', 'It would deal with anger and not with its cause.']),
  scene('In a hospital group, each hospital buys for itself and pays high prices. When the centre bought for all, orders took five weeks. Which design avoids both faults?',
    'One system joins all their orders', 'Shared data give the bulk price without taking the decision away.',
    ['Each hospital buys alone and in secret', 'Went back to the first fault.', 'Prices would stay high.'],
    ['The centre buys, with twice the staff', 'Kept the second fault.', 'Each order would still travel to the centre and back.'],
    ['The hospitals take turns to buy for a year', 'Shared out the fault.', 'The others would wait for whoever buys that year.']),
  scene('A works draws a machine completely, then buys the steel, then builds the hall. Each step waits for the one before. The hall needs only the outer size, which is known after a week. What should change?',
    'The hall begins as soon as the size is known', 'A step needs only its own input and not the end of all that comes before it.',
    ['The drawing should take a week longer', 'Lengthened the first step.', 'Everything behind it would move back too.'],
    ['The hall should be built before any drawing', 'Turned the order round.', 'Without the size, the hall may not fit.'],
    ['The steel should be bought after the hall', 'Changed something else.', 'It would only create another wait.']),
  scene('Clerks at Kaling Cement type each order into a list; the store types it again; accounts type it a third time and then compare all three. Which step helps most?',
    'Enter it once, for all to use', 'Two entries and the comparison fall away together with their mistakes.',
    ['Compare the three lists twice a day', 'Polished a needless step.', 'The comparison exists only because of the triple entry.'],
    ['Teach all clerks to type faster', 'Sped up needless work.', 'The order would still be typed three times.'],
    ['Print the three lists in three colours', 'Changed the look.', 'The work and the errors would stay.']),
  scene('Clerks at the counter of a gas firm know in 95 of 100 cases what to do but must ask a superior each time. Queues are long. Which rule should guide the new design?',
    'Let the clerks decide within clear limits', 'Asking costs time and in 95 cases brings nothing.',
    ['Let superiors sit at the counter instead', 'Used dear staff for plain cases.', 'The cost would rise, and other work would stay undone.'],
    ['Let customers write a letter to the superior', 'Moved the wait elsewhere.', 'A letter takes longer than the queue.'],
    ['Let the clerks ask two superiors, not one', 'Added a step.', 'The queue would grow.']),
  scene('An airport has one path for all: every traveller waits behind groups with twenty suitcases. Which principle of design is ignored?',
    'Different cases may take different ways', 'Travellers without baggage could have a path of their own.',
    ['Every case must take the longest way', 'Named the fault as if it were the rule.', 'This is what happens now.'],
    ['Checks must be doubled for small groups', 'Added checks without a reason.', 'Nothing in the scene asks for it.'],
    ['All travellers must have a suitcase', 'Changed the customer.', 'The process has to fit the customer.']),
  scene('A new design gives one person the whole case. After a month the staff make many mistakes in the parts they never did before. What was left out?',
    'Training and data for the wider task', 'Whoever takes over five jobs has to learn them and needs the right information on the screen.',
    ['A sixth person who does the case again', 'Brought back the hand-over.', 'It would undo the design.'],
    ['A fine for each mistake in the first month', 'Punished what was not taught.', 'Fear does not teach the work.'],
    ['A return to the five desks at once', 'Gave up at the first trouble.', 'The design can be sound. The staff were not prepared.']),
  scene('Which sign tells that a new design has gone too far in dropping checks?',
    'Errors now cost more than checks did', 'Checks are to be kept as long as they save more than they cost.',
    ['The process has become twice as fast', 'Took the aim for the damage.', 'Speed is what was wanted.'],
    ['Nobody carries files to the second floor', 'Took a saving for the damage.', 'It is a needless walk less.'],
    ['Staff decide small matters on their own', 'Took a rule of design for a fault.', 'It is a gain as long as errors stay small.']),
  scene('A bank wants to know why a card takes twelve days. What should it do first?',
    'Follow one card through all its steps', 'Before anything can be designed anew, it must be known how the work truly flows.',
    ['Buy the software that a rival has bought', 'Began with the remedy.', 'It is not yet known what is wrong.'],
    ['Order all desks to finish in half the time', 'Gave an order without knowledge.', 'The desks may not be what costs the time.'],
    ['Ask each head for the written rules only', 'Trusted the paper.', 'What people really do often differs from the rules.']),
  scene('A dealer in tiles lets each branch keep its own list of stock. Branch A turns a buyer away, while branch B has the tile 2 km off. What is the best new design?',
    'One stock record that all branches see', 'The branches go on selling by themselves but see the stock of the whole firm.',
    ['One central shop instead of all the branches', 'Closed what customers like.', 'The trouble is missing data and not the number of branches.'],
    ['A larger stock of all tiles in each branch', 'Paid for missing data with stock.', 'It costs far more than a shared list.'],
    ['A letter from A to B at the end of a month', 'Shared the data too late.', 'The buyer will have gone by then.']),
];
const redesign = sceneTemplate({ id: 'S13.choose-the-new-design', conceptId: 'c4', difficulty: 'complex', scenes: REDESIGN, hints: ['Where does the case wait, and which steps does the customer not need?'] });

// ---------------------------------------------------------------- c5: figures

const CASES = [
  { what: 'a loan application', steps: ['Enter the data', 'Check the borrower', 'Set the terms', 'Write the offer'] },
  { what: 'an insurance claim', steps: ['Open the file', 'Check the policy', 'Assess the damage', 'Order the payment'] },
  { what: 'an order for a special machine part', steps: ['Take the order', 'Check the drawing', 'Fix the price', 'Confirm the date'] },
  { what: 'an application for a gas connection', steps: ['Receive the form', 'Visit the house', 'Plan the pipe', 'Fix the date'] },
  { what: 'a request for a building permit', steps: ['Register the request', 'Check the plan', 'Ask the fire office', 'Write the permit'] },
] as const;

const share = figureTemplate({
  id: 'S13.share-of-time-worked',
  conceptId: 'c5',
  difficulty: 'easy',
  format: PERCENT,
  build(rng) {
    const c = rng.pick(CASES);
    const days = rng.pick([4, 5, 6, 8, 10, 12]);
    const mins = c.steps.map(() => rng.step(10, 60, 5));
    const work = sum(mins);
    const total = days * 8 * 60;
    // No halves in the third decimal place, so that rounding is never in doubt.
    if ((work * 10_000) % total === total / 2) return null;
    const longest = Math.max(...mins);
    return {
      text: `The table shows how long people really work on ${c.what}. From the start to the end, the case takes ${days} working days of 8 hours. In what percentage of this time is it being worked on?`,
      tables: [table(['Step', 'Working time (minutes)'], c.steps.map((s, i) => [s, String(mins[i])]))],
      conventions: ['The steps follow one another. The rest of the time, the case lies waiting.', 'Share = working time ÷ total time × 100.'],
      hints: ['Turn the days into minutes.', 'Add up the four steps.'],
      working: [
        { title: 'Working time', text: `${mins.join(' + ')} = ${work} minutes` },
        { title: 'Time from start to end', text: `${days} × 8 × 60 = ${total} minutes` },
        { title: 'Share', text: `${work} ÷ ${total} × 100 = ${toDecimals((work / total) * 100, 2)}%` },
      ],
      explanation: 'The case lies waiting nearly all the time. So faster steps bring little, and fewer hand-overs bring much.',
      answer: (work / total) * 100,
      errors: [
        err((work / (days * 24 * 60)) * 100, 'Reckoned with days of 24 hours.', 'The question speaks of working days of 8 hours.', true),
        err((longest / total) * 100, 'Took the longest step only.', 'All four steps are work on the case.'),
        err((work / 4 / total) * 100, 'Took the average of the steps.', 'The steps follow one another, so their times are added up.'),
        err((work / (days * 6 * 60)) * 100, 'Reckoned with days of 6 hours.', 'The question gives 8 hours a day.'),
        err((work / (total - work)) * 100, 'Divided by the waiting time.', 'The share is taken of the whole time, work and waiting together.'),
        err((work / ((days - 1) * 8 * 60)) * 100, 'Left out one of the days.', 'The whole time from start to end counts.'),
      ],
    };
  },
  check: (q) => (sum((q.prompt.tables?.[0]?.rows ?? []).map((r) => Number(r[1]))) / (grab(q, /takes (\d+) working/) * 480)) * 100,
});

const HOURS: OptionFormat = { dp: 1, text: (n) => `${toDecimals(n, 1)} hours`, roundingNote: 'Times in the options are rounded to one decimal place.' };
const triage = figureTemplate({
  id: 'S13.average-time-after-redesign',
  conceptId: 'c5',
  difficulty: 'medium',
  format: HOURS,
  build(rng) {
    const c = rng.pick(CASES);
    const plain = rng.pick([70, 75, 80, 85, 90]);
    const [quick, slow] = [rng.pick([2, 3, 4, 5]), rng.step(24, 60, 4)];
    const old = rng.step(48, 96, 8);
    const answer = (plain * quick + (100 - plain) * slow) / 100;
    // The answer has one decimal place at most, so that rounding is never in doubt.
    if ((plain * quick + (100 - plain) * slow) % 10 !== 0) return null;
    return {
      text: `Up to now ${c.what} took ${old} hours. In the new design, one trained person handles plain cases from start to end, and experts handle the difficult ones. What is the new average time for a case?`,
      tables: [table(['Kind of case', 'Share of all cases', 'New time for a case'], [['Plain', `${plain}%`, `${quick} hours`], ['Difficult', `${100 - plain}%`, `${slow} hours`]])],
      conventions: ['The average is weighted by the share of each kind.'],
      hints: ['Out of 100 cases, how many are plain and how many are difficult?'],
      working: [
        { title: '100 cases', text: `${plain} × ${quick} + ${100 - plain} × ${slow} = ${plain * quick} + ${(100 - plain) * slow} = ${plain * quick + (100 - plain) * slow} hours` },
        { title: 'Average', text: `${plain * quick + (100 - plain) * slow} ÷ 100 = ${toDecimals(answer, 1)} hours` },
      ],
      explanation: `The average falls from ${old} to ${toDecimals(answer, 1)} hours, as the many plain cases no longer follow the path of the few difficult ones.`,
      answer,
      errors: [
        err((quick + slow) / 2, 'Took the plain average of the two times.', 'Plain cases are far more frequent, so their time has more weight.', true),
        err((plain * slow + (100 - plain) * quick) / 100, 'Exchanged the shares.', 'The larger share belongs to the plain cases.'),
        err((plain * quick) / 100 + ((100 - plain) * old) / 100, 'Kept the old time for difficult cases.', 'The new design gives them a new time too.'),
        err((plain * quick) / 100, 'Left out the difficult cases.', 'They are part of the average.'),
        err(((100 - plain) * slow) / 100, 'Left out the plain cases.', 'They are part of the average.'),
      ],
    };
  },
  check: (q) => (val(q, 'Plain') * val(q, 'Plain', 2) + val(q, 'Difficult') * val(q, 'Difficult', 2)) / 100,
});

const PAPERS = ['travel bill', 'claim for a broken windscreen', 'supplier’s bill for small goods', 'refund to a customer', 'medical bill of an employee', 'delivery note'] as const;
const checks = figureTemplate({
  id: 'S13.amount-from-which-a-check-pays',
  conceptId: 'c5',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const faulty = rng.pick([2, 4, 5, 8, 10]);
    const over = rng.pick([10, 20, 25, 40, 50]);
    const limit = 1000 * rng.int(2, 30);
    const cost = (limit * faulty * over) / 10_000;
    if (cost < 40 || cost > 600 || !Number.isInteger(cost)) return null;
    const paper = rng.pick(PAPERS);
    return {
      text: `At present every ${paper} is checked. In future a check is to be made only where it saves at least what it costs. From which amount upwards should a ${paper} be checked?`,
      tables: [table(['Item', 'Figure'], [['Cost of one check', rupees(cost)], ['Share of papers that are too high', `${faulty}%`], ['Excess in such a paper, as a share of its amount', `${over}%`]])],
      conventions: ['The two shares are the same for small and large amounts.', 'A check finds every excess, and the excess is then saved in full.', 'Average saving of a check = amount × share of papers that are too high × share of the excess.'],
      hints: ['How much does a check save on average for each rupee of the paper?', `${faulty}% of ${over}%`],
      working: [
        { title: 'Average saving for each rupee checked', text: `${faulty}% × ${over}% = ${(faulty * over) / 100}%` },
        { title: 'Amount at which saving = cost', text: `${rupees(cost)} ÷ ${(faulty * over) / 100}% = ${rupees(limit)}` },
      ],
      explanation: `Below ${rupees(limit)} a check costs more than it saves on average. The firm can pay such papers at once and check only a sample.`,
      answer: limit,
      errors: [
        err((cost * 100) / over, 'Took every paper to be too high.', `Only ${faulty}% are too high. Most checks find nothing, and they cost money as well.`, true),
        err((cost * 100) / faulty, 'Took the whole amount of a faulty paper as saved.', 'Only the excess is saved. The rest has to be paid in any case.'),
        err((cost * 100) / (faulty + over), 'Added the two shares.', 'One is a share of the other, so they have to be multiplied.'),
        err(limit * 2, 'Asked for twice the cost as saving.', 'The rule asks for a saving that at least equals the cost.'),
        err((limit * (100 + over)) / 100, 'Took the excess as a share of the right amount.', 'The table gives it as a share of the amount on the paper, which is the larger one.'),
        err((cost * 10_000) / (faulty * (100 - over)), 'Took the sound part of the paper for the excess.', 'What is saved is the excess and not the rest.'),
      ],
    };
  },
  check: (q) => val(q, 'Cost of one check') / ((val(q, 'Share of papers that are too high') / 100) * (val(q, 'Excess in such a paper, as a share of its amount') / 100)),
});

// ---------------------------------------------------------------- c6: dangers

export const RISKS: Fact[] = [
  fact('To design a process anew, one must first understand the old one.', 'To design a process anew, one should know as little as possible of the old one.', 'The old way holds knowledge and duties that would otherwise be forgotten.'),
  fact('Even a simple process, such as buying paper, can prove complex.', 'A simple process, such as buying paper, never holds surprises.', 'Many people and unwritten habits take part in it.'),
  fact('Many routines work although no single person understands them fully.', 'Every routine is fully known to the head of the department.', 'Knowledge is spread over many people who each know their part.'),
  fact('A clean sheet can destroy abilities that grew over years.', 'A clean sheet keeps all the abilities of the old process.', 'What nobody wrote down is easily lost when the old way is swept aside.'),
  fact('Re-engineering has often disappointed those who expected quick savings.', 'Re-engineering has always brought the savings that were expected.', 'The work is harder and takes longer than the plan on paper suggests.'),
  fact('Staff who fear for their posts may hold back what they know.', 'Staff who fear for their posts explain the process most openly.', 'Nobody likes to help to remove their own desk. Open talk and fair offers help.'),
  fact('Re-engineering needs the open support of the top managers.', 'Re-engineering works best if the top managers stay out of it.', 'It crosses the borders of departments, and only the top can settle disputes between them.'),
  fact('A trial with a part of the cases lowers the risk of a new design.', 'A trial with a part of the cases raises the risk of a new design.', 'Faults then show while the old way still runs.'),
  fact('Used only to cut posts, re-engineering loses the trust of the staff.', 'Used only to cut posts, re-engineering wins the trust of the staff.', 'People then hide what they know, and the next change becomes harder.'),
  fact('Several processes at once can overtax a firm.', 'Designing all processes anew in the same week is safest.', 'It is wiser to begin with the process that matters most to customers.'),
  fact('A new process needs new skills and rewards as well.', 'A new process needs nothing more than a new flow chart.', 'Someone who now handles the whole case must be trained, and pay by single steps no longer fits.'),
  fact('Checks that the law demands must stay in a new design.', 'A new design may drop checks that the law demands.', 'Only steps that serve neither the customer nor a duty can be dropped.'),
];
const risks = factTemplate({ id: 'S13.true-of-the-dangers', conceptId: 'c6', difficulty: 'medium', about: 'the dangers of re-engineering', facts: RISKS, hints: ['What can be lost when an old way is swept aside?'] });
const riskStatements = statementsTemplate({ id: 'S13.statements-on-the-dangers', conceptId: 'c6', difficulty: 'complex', about: 'the dangers of re-engineering', facts: RISKS, hints: ['Think of hidden knowledge, of fear, and of duties.'] });

export const DANGER: Scene[] = [
  scene('A tea trader replaces its old way of blending by a new one drawn by outsiders in two weeks. The tea now tastes different every month. The old blender, who has left, used to add “a little of the wet garden after rain”. What was lost?',
    'Knowledge that nobody had written down', 'Skill that has grown over years can vanish with a clean sheet.',
    ['The software in which the old way was kept', 'Looked for a file.', 'The scene shows that the knowledge lay with a person.'],
    ['The right to blend tea in more than one way', 'Raised a point of law.', 'Nothing of the kind is said.'],
    ['The low price at which the tea was bought', 'Looked at buying.', 'The trouble is taste, not price.']),
  scene('Staff of a railway office learn from the canteen that “a re-engineering” is coming. When the team asks how the work is done, it gets short and wrong answers. What is the most likely cause?',
    'Fear for their posts, as nobody has spoken with them', 'People protect themselves by keeping silent. Open words come first.',
    ['Poor memory of the staff in this office', 'Blamed their ability.', 'They do the work every day.'],
    ['Too many details in the written rules', 'Looked at the rules.', 'The answers are wrong and not too detailed.'],
    ['A process that is too simple to describe', 'Guessed at the process.', 'Simple work is easy to describe.']),
  scene('A new design drops the second signature on large payments, as it “only costs time”. The auditor protests: a rule of the regulator demands it. Who is right?',
    'The auditor, as duties of law must stay', 'Only steps that serve neither the customer nor a duty may go.',
    ['The team, as speed is the aim of the design', 'Put speed above the law.', 'A design that breaks a rule cannot be used.'],
    ['The team, as a clean sheet knows no rules', 'Took the picture literally.', 'Old habits may be forgotten, but not the law.'],
    ['The auditor, as no check may ever be dropped', 'Gave a wrong reason.', 'Many checks can go. This one is demanded by a rule.']),
  scene('Pinaki Foods wants to design buying, making, selling, staffing and accounts anew, all on 1 July. Which advice is best?',
    'Begin with the process that matters most', 'Attention and good people are scarce. A first success also helps the next step.',
    ['Add two more processes to save time', 'Added to the burden.', 'Five at once are too many as it is.'],
    ['Begin with the process that is least known', 'Chose the hardest for the start.', 'It would need the longest study and serve customers least.'],
    ['Leave the date open for all of them', 'Avoided the decision.', 'Without a date nothing will happen.']),
  scene('A new way of handling claims is ready on paper. The head wants to switch over all 300 offices tonight. What lowers the risk most?',
    'A trial in a few offices first', 'Faults come to light while most offices still work in the old way.',
    ['A celebration in all 300 offices', 'Took joy for care.', 'It does not find any faults.'],
    ['A ban on questions during the switch', 'Silenced those who see the faults.', 'Just their questions show what is missing.'],
    ['A second paper that praises the new way', 'Trusted in words.', 'It would not show how the way works in practice.']),
  scene('After a new design, the clerks handle whole cases but are still paid by the number of forms filled in. Output falls. What was overlooked?',
    'Rewards must fit the new process', 'Whoever cares for a whole case fills in fewer forms and is punished for it.',
    ['Forms must be printed in larger numbers', 'Looked at the paper.', 'More forms are just what is not wanted.'],
    ['Clerks must never handle a whole case', 'Blamed the design.', 'The pay contradicts the design, and it can be changed.'],
    ['Output must fall in every new process', 'Took the damage for a law.', 'It need not, if work and pay fit together.']),
  scene('The buying of screws at a works seems simple. A study of three weeks finds 17 people, 9 lists and a phone call that nobody had mentioned but without which nothing would arrive. What does this teach?',
    'Even simple processes are complex when studied', 'Much of the work rests on habits that stand in no rule.',
    ['Screws should no longer be used at the works', 'Drew an absurd conclusion.', 'The matter is the way of buying and not the screw.'],
    ['Studies make simple matters complex', 'Blamed the study.', 'It showed what was there already.'],
    ['Phone calls must be forbidden at once', 'Acted before understanding.', 'Without this call nothing would arrive.']),
  scene('Two years after a re-engineering, costs are down by 5% instead of the promised 50%. Departments kept their borders, the head never appeared, and three heads of department blocked the team. What was missing above all?',
    'Leadership from the top', 'Only the top can settle disputes that run across departments.',
    ['A more precise target than 50%', 'Looked at the figure.', 'The target was clear. Nobody carried it through.'],
    ['A longer list of departments', 'Added borders.', 'The borders were a part of the trouble.'],
    ['A cheaper team for the project', 'Looked at the cost of the team.', 'The gain was lost by blocking and not by the team’s cost.']),
  scene('A manager says: “We have re-engineered 400 people away. More is not needed.” The remaining staff work in the old way and are overburdened. What is the best judgement?',
    'Posts were cut, but the process was not changed', 'If the work stays the same, fewer people only mean longer waits.',
    ['It was a success, as posts are what counts', 'Took fewer posts for a new process.', 'The aim is a better way of working. Fewer posts can be a result.'],
    ['It was a success, as cost is always lower', 'Looked at one figure.', 'Faults, delays and lost customers cost money too.'],
    ['It failed, as posts must never be cut', 'Made a rule of the opposite.', 'A better process may need fewer people.']),
  scene('Why is it risky to leave the design of a new process to outside consultants alone?',
    'They do not know the unwritten ways of the firm', 'The staff know what really happens and which exceptions occur.',
    ['They are not allowed to look at processes', 'Raised a point of law.', 'It is their usual work.'],
    ['They always propose the same process', 'Made a rule out of a suspicion.', 'Their wide experience is a strength. It has to be joined with inside knowledge.'],
    ['They know the firm better than its staff', 'Turned the reason round.', 'It is just the other way.']),
  scene('A clinic designs its reception anew and forgets that a porter used to calm frightened children on the way. Complaints rise. What should the team have done before the change?',
    'Watch the old process and those who work in it', 'What the porter did stood in no job description. It could only be seen.',
    ['Read the job description of the porter once more', 'Trusted the paper.', 'It did not mention what mattered.'],
    ['Ask the maker of the new software', 'Asked those who cannot know.', 'They have never seen the porter with a child.'],
    ['Count the complaints of the past ten years', 'Looked for faults only.', 'The porter prevented complaints, so none would have pointed to it.']),
  scene('A firm sees that its new design is quick but that customers with unusual wishes are sent away. What is the best repair?',
    'Add a second path for unusual cases', 'A process may have several versions. The quick one stays for the many plain cases.',
    ['Send all cases along the slow old path', 'Gave up the gain.', 'The many plain cases would wait again.'],
    ['Tell customers to have plain wishes only', 'Changed the customer.', 'The firm would lose them to its rivals.'],
    ['Drop the quick path for a year', 'Took away what works.', 'The trouble lies with the unusual cases alone.']),
];
const danger = sceneTemplate({ id: 'S13.what-went-wrong', conceptId: 'c6', difficulty: 'medium', scenes: DANGER, hints: ['Was the old way understood? Were the people prepared? Was the law kept?'] });

export const designTemplates: Template[] = atTwoMarks([pairs, share, rulesA, rulesB, rules, triage, risks, danger, redesign, checks, ruleStatements, riskStatements]);
