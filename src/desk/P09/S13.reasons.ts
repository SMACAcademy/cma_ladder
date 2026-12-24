/** S13.d2: is re-engineering called for here, and what is it? Then software alone, the steps of a project, or a check that does not pay. */
import { sceneUnit, type Part } from './S01.kit';

interface Firm {
  name: string;
  opening: string;
  process: string;
  /** Which of the three reasons, with evidence; what customers need; the leap aimed at. */
  reason: 'trouble' | 'ahead' | 'strong';
  proof: string;
  need: string;
  leap: string;
  /** The way across departments. */
  across: string;
  /** What software alone would do, and what it could make possible. */
  screen: string;
  enable: string;
  /** Check: name, cost, faulty %, excess %, usual amount. */
  paper: string;
  cost: number;
  faulty: number;
  over: number;
}

const REASON = {
  trouble: ['The firm is in deep trouble already.', 'Small steps would come too late'],
  ahead: ['The firm sees trouble coming.', 'There is still time to prepare the change with care'],
  strong: ['The firm is strong and wants to move further ahead.', 'It can pay for the change from its own profit, before anyone forces it'],
} as const;

const FIRMS: Firm[] = [
  {
    name: 'Betwa Phones', process: 'repairs', reason: 'trouble', opening: 'Betwa Phones repairs its phones in 24 days. Rivals need three. In a year it has lost a third of its dealers and has made its first loss. A repair passes from the shop to transport, stores, workshop and accounts. Each of the five says: “With us it goes quickly.” The head of IT wants to put all five forms on a screen.',
    proof: 'a third of the dealers and the profit are gone', need: 'a working phone, and soon', leap: '3 days instead of 24', across: 'shop, transport, stores, workshop and accounts', screen: 'five forms would travel faster from desk to desk, but there would still be five', enable: 'the shop could see the stock of parts and repair simple faults itself', paper: 'bill for a spare part', cost: 120, faulty: 5, over: 40,
  },
  {
    name: 'Girna Exports', process: 'tracing of grapes', reason: 'ahead', opening: 'Girna Exports sells grapes abroad and earns well. In two years, its most important country will take only grapes whose field can be named within an hour. Today the search through growers, packers, cold store and shipping takes four days on paper. The head of IT offers to scan all the papers.',
    proof: 'business is good, but in two years its present search will no longer be accepted', need: 'the name of the field within an hour', leap: 'one hour instead of four days', across: 'growers, packers, cold store and shipping', screen: 'the same four lists would lie on a screen and would still have to be compared one by one', enable: 'one code on each box could carry the field from the first day', paper: 'delivery note of a grower', cost: 60, faulty: 4, over: 30,
  },
  {
    name: 'Damodar Lifts', process: 'answering of faults', reason: 'strong', opening: 'Damodar Lifts is the first in its market. A stuck lift runs again after five hours, and rivals need eight. The board is not content. It wants 30 minutes. A call passes from the call centre to the planner, the fitter, the store and back. The head of IT would like to give the call centre a quicker telephone system.',
    proof: 'it leads its market, and no rival forces it to act', need: 'a lift that runs again at once', leap: '30 minutes instead of five hours', across: 'call centre, planner, fitter and store', screen: 'calls would be passed on sooner, but they would still be passed on four times', enable: 'the lift itself could report the fault to the nearest fitter, together with the part needed', paper: 'travel bill of a fitter', cost: 150, faulty: 10, over: 25,
  },
  {
    name: 'Koyna Credit', process: 'small loans', reason: 'trouble', opening: 'Koyna Credit lends to small shops. It decides after 19 days, and two shops in three have by then borrowed elsewhere. The loss has grown for three years. An application passes through branch, area office, risk, law and payment. The head of IT suggests that the 14 signatures be given by screen.',
    proof: 'two borrowers in three are lost, and the loss has grown for three years', need: 'an answer before the season begins', leap: 'one day instead of 19', across: 'branch, area office, risk, law and payment', screen: '14 needless signatures would be given faster and would still be needless', enable: 'the branch could see the data of the borrower at once and decide on plain cases', paper: 'claim for the costs of a visit', cost: 80, faulty: 8, over: 20,
  },
  {
    name: 'Manjira Books', process: 'orders', reason: 'ahead', opening: 'Manjira Books sends school books to shops and is doing well. But its largest customers, three chains, have announced that from next year they will order only from firms that deliver within two days. Manjira needs nine. An order passes from sales to credit, store, packing and transport. The head of IT proposes faster printers for the order forms.',
    proof: 'sales are good, but from next year three chains will demand delivery within two days', need: 'the books within two days', leap: 'two days instead of nine', across: 'sales, credit, store, packing and transport', screen: 'the form would be printed in a moment and would then lie in the same five trays', enable: 'the order could reach the store at the moment when the shop types it', paper: 'return of damaged books', cost: 45, faulty: 6, over: 25,
  },
  {
    name: 'Subansiri Tours', process: 'bookings for groups', reason: 'strong', opening: 'Subansiri Tours is the leader in journeys for school groups, with record profits. An offer takes four days, which schools accept, as no one else is faster. The board wants an offer during the first call. At present it passes from sales to hotels, buses, prices and back to sales. The head of IT proposes larger screens for everybody.',
    proof: 'it earns record profits, and nobody else is faster', need: 'a firm offer while the teachers are still planning', leap: 'one call instead of four days', across: 'sales, hotels, buses, prices and sales again', screen: 'larger screens would show the same waiting list more clearly', enable: 'the seller could see free rooms and buses at once and name the price', paper: 'bill of a bus driver', cost: 90, faulty: 5, over: 30,
  },
];

const inr = (n: number) => `₹ ${Math.round(n).toLocaleString('en-IN')}`;

const why = (f: Firm): Part => ({
  ask: `(a) Explain the idea of business process re-engineering, as described by Hammer and Champy, with the ${f.process} at ${f.name}: rethinking from the purpose, new design of a whole process, and a leap in results. Which reason for re-engineering applies here? (4 marks)`,
  title: '(a) The idea, applied to the case',
  points: [
    `**Fundamental rethinking.** The first question is what the process is there for and not how each desk could be quicker. Here the customer needs ${f.need}. Whatever does not serve this, or a duty of law, is open to question.`,
    `**New design of a whole process.** The old way is not mended but replaced, and it is viewed from end to end. Here it crosses ${f.across}. The time is lost between them, where nobody is in charge.`,
    `**A leap in results.** Re-engineering aims at a large gain in cost, quality, service or speed. Here the aim is ${f.leap}. A few per cent would not justify the effort and the risk.`,
    `**Reason.** ${REASON[f.reason][0]} The evidence: ${f.proof}. ${REASON[f.reason][1]}.`,
  ],
  guide: ['Rethinking from the purpose, with the need of the customer', 'Radical new design of the whole process across departments', 'Dramatic gain, with the figure from the case', 'The right one of the three reasons, with evidence'],
});

const software = (f: Firm): Part => ({
  ask: `(b) Judge the proposal of the head of IT at ${f.name}. What part does information technology play in re-engineering? (3 marks)`,
  title: '(b) Software alone, or a new way?',
  points: [
    `**What the proposal does.** It speeds up the old way without questioning it. Here ${f.screen}. This is not re-engineering.`,
    `**What technology can do.** Shared data often make a new way possible that was unthinkable on paper. Here ${f.enable}.`,
    '**The right order.** First ask what the customer needs, then draw the new way, and only then choose the software for it. If the software comes first, it sets the old faults in stone, and later changes become dearer.',
  ],
  guide: ['The proposal only automates the present way, shown with the case', 'Technology as an enabler of a new way, with an example here', 'Order: purpose, new design, then software'],
});

const steps = (f: Firm): Part => ({
  ask: `(b) The board of ${f.name} agrees. Describe how the project should go on, in three stages: before, during and after the new design. (3 marks)`,
  title: '(b) Three stages of the project',
  points: [
    `**Before: understand.** A team with people from ${f.across} follows real cases and writes down each step, each wait and each unwritten habit. The top gives its open support, as disputes between departments will come.`,
    '**During: draw and try.** The team starts from a clean sheet: join jobs, let the staff on the spot decide, drop needless checks. It tries the new way with a part of the cases while the old way still runs.',
    `**After: anchor.** Skills, posts and pay are adapted to the new way, and its results are measured against the aim of ${f.leap}. From then on, small improvements keep it in shape.`,
  ],
  guide: ['Team across departments studies the present process, with support from the top', 'New design by clear rules, and a trial', 'Training, pay, measurement and continuous improvement afterwards'],
});

const check = (f: Firm): Part => ({
  ask: `(b) ${f.name} also checks every ${f.paper} at a cost of ${inr(f.cost)}. In ${f.faulty}% of the papers the amount is too high, on average by ${f.over}% of it, and a check finds every such excess. Both shares are the same for small and large amounts. The average saving is the amount × the one share × the other. From which amount upwards does a check save at least what it costs? What do you recommend? (3 marks)`,
  title: '(b) A check that has to pay',
  points: [
    `**Saving for each rupee.** On average a check saves ${f.faulty}% × ${f.over}% = ${(f.faulty * f.over) / 100}% of the amount, since only ${f.faulty} papers in 100 are too high, and only the excess is saved.`,
    `**Limit.** ${inr(f.cost)} ÷ ${(f.faulty * f.over) / 100}% = ${inr((f.cost * 10_000) / (f.faulty * f.over))}. From this amount upwards, the average saving at least covers the cost of a check.`,
    '**Recommendation.** Smaller amounts should be paid at once, with a check of a small sample so that people remain careful. Larger amounts go on being checked. A rule of law or a suspicion of fraud can still demand a check below the limit.',
  ],
  guide: ['Average saving as the product of the two shares', 'Cost of a check divided by this share', 'Recommendation: pay small amounts at once and check a sample'],
});

export const reasonsUnit = sceneUnit<Firm>('S13', 2, {
  title: 'Does this firm need re-engineering?',
  asks: 'The idea of re-engineering and the reason for it in a case, then three points on software alone, on the stages of the project or on a check that must pay',
  scenes: FIRMS,
  opening: (f) => f.opening,
  first: why,
  seconds: [software, steps, check],
  convention: 'Where an amount is asked for, show your working. Give each other point two or three sentences.',
  own: (f) => [f.need, f.leap, f.proof],
  watch: [
    'Do not call every improvement re-engineering. Look for the new design and the leap.',
    'Give evidence for the reason: does the damage exist, lie ahead, or is there none?',
    'New software alone is not a new process.',
  ],
});
