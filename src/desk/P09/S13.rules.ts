/** S13.d3: four further rules of process design; then the three reasons for re-engineering, why it disappoints, or how to measure the leap. */
import { sceneUnit, type Part } from './S01.kit';

interface Route {
  name: string;
  opening: string;
  /** Four rules: steps side by side or in their natural order; versions; place; one contact. */
  order: string;
  version: string;
  place: string;
  contact: string;
  /** Three reasons: crisis now, trouble ahead, a lead to enlarge. */
  crisis: string;
  ahead: string;
  lead: string;
  /** Disappointment: what looks simple, what the clean sheet would destroy, a mere cut. */
  simple: string;
  skill: string;
  cut: string;
  /** Measures: cost; quality; service and speed. */
  cost: string;
  quality: string;
  speed: string;
}

const ROUTES: Route[] = [
  {
    name: 'Bhavani Hospital', opening: 'At Bhavani Hospital a patient who is to be operated on waits 19 days for a date. The blood test is ordered only after the bed has been found, and the bed only after the theatre is free. A cut finger and a new hip go through the same eleven offices. Each needle is ordered through the central purchasing office. Whoever asks for the state of things is sent from door to door.',
    order: 'blood test, bed and theatre can be arranged on the same day side by side, as none of them needs the result of the others', version: 'small operations get a short way of their own, and only large ones go through the full planning', place: 'the ward orders needles and bandages directly from the supplier under a yearly contract', contact: 'one nurse looks after the patient’s case from the first talk to the discharge',
    crisis: 'patients leave for other hospitals and complaints fill a cupboard', ahead: 'a clinic for day surgery is being built across the road', lead: 'the hospital already has the shortest wait in the city and wants to make it unbeatable',
    simple: 'even finding a bed depends on phone calls, favours and habits that no plan shows', skill: 'the older nurses know which patients must not lie next to each other', cut: 'only posts are cut while the eleven offices stay',
    cost: 'the cost of an operation from the first talk to the discharge', quality: 'the share of patients who have to come back because of an infection', speed: 'the days from the first talk to the operation',
  },
  {
    name: 'Subarna Insurance', opening: 'At Subarna Insurance a claim for a dented car takes 32 days. The expert is sent out only when the policy has been checked, although both could happen at once. A broken mirror needs as many stamps as a burnt lorry. Photographs are taken only by experts from the head office. Customers who ring up hear another voice each time.',
    order: 'policy and damage can be checked at the same time, as neither depends on the other', version: 'small damage is paid at once by a simple rule, and only large or odd cases go to experts', place: 'the customer or the garage takes the photographs on the spot and sends them in', contact: 'one clerk looks after the claim until the money has arrived',
    crisis: 'every third customer leaves after a claim, and losses have mounted for two years', ahead: 'newcomers promise payment by phone within a day and will enter the market next year', lead: 'the insurer is already the quickest and wants customers to choose it for this alone',
    simple: 'the check of a policy hides dozens of exceptions which only the clerks know', skill: 'the old experts recognise a staged accident by the way the glass lies', cut: 'the management only shortens the forms and calls it a new design',
    cost: 'the cost of handling a claim, apart from the damage itself', quality: 'the share of claims that are paid correctly the first time', speed: 'the days from the report to the payment',
  },
  {
    name: 'Kuntala Builders', opening: 'Kuntala Builders needs seven months to hand over the papers for a finished flat. The surveyor waits for the lawyer, and the lawyer for the bank, though each could work alone. A buyer who pays in cash goes through the same loan check as all others. Keys are handed out only at the head office, sixty kilometres away. Buyers do not know whom to ask.',
    order: 'surveyor, lawyer and bank work side by side as soon as the walls stand', version: 'buyers without a loan skip the loan check, and the others go through it', place: 'papers and keys are handed over at the building site', contact: 'one adviser guides each buyer from the booking to the key',
    crisis: 'buyers hold back their last payment, and wages are paid late', ahead: 'a new rule will soon call for the papers within three months', lead: 'the firm is known for quick building and wants to be as quick with its papers',
    simple: 'the papers for one flat pass through offices of the town whose habits nobody has written down', skill: 'the clerk in charge knows which office wants which form first', cut: 'half of the clerks are dismissed while all steps remain',
    cost: 'the cost of the papers for each flat', quality: 'the share of papers that are sent back because of a mistake', speed: 'the weeks from the last coat of paint to the key',
  },
  {
    name: 'Tista University', opening: 'Tista University needs 11 weeks to admit a student. Marks are checked first, then the fee, then the room in the hostel, always one after the other. A student from the same town and one from abroad fill in the same forty pages. Certificates have to be shown at the main campus, even by those who will study elsewhere. Questions are answered by whoever picks up the phone.',
    order: 'marks, fee and room are checked side by side, as none of them has to wait for another', version: 'students with plain papers take a short way, and only foreign or unclear certificates go to a specialist', place: 'each campus looks at the certificates of its own students', contact: 'one adviser answers for the applicant until the first lecture',
    crisis: 'half of the best applicants go elsewhere before the letter arrives, and courses stay empty', ahead: 'universities with online admission will open in the state next year', lead: 'the university is popular already and wants to be the first to admit within a day',
    simple: 'the check of marks alone knows a different rule for each school board', skill: 'one clerk recognises forged certificates by the paper', cut: 'the forty pages are put online just as they are',
    cost: 'the cost of admitting one student', quality: 'the share of admissions that have to be corrected later', speed: 'the days from the application to the answer',
  },
  {
    name: 'Jhelum Machines', opening: 'Jhelum Machines needs 16 weeks from an order to the delivery of a press. The buyers order steel only when the last drawing is signed, although the frame is always the same. A standard press and a special one go through the same nine departments. Every screw is bought by the head office. Customers call sales, sales calls the works, and the works calls back a week later.',
    order: 'steel for the common frame is ordered on the first day, while the special parts are still being drawn', version: 'standard presses go straight to the works, and only special ones go through the design office', place: 'the works buys small parts itself from the shop nearby', contact: 'one engineer looks after the order and answers the customer',
    crisis: 'customers cancel orders, and the bank has refused a further loan', ahead: 'a foreign maker is about to open a store with finished presses in the country', lead: 'the firm delivers faster than all rivals and wants to win the whole market by it',
    simple: 'an order changes on its way eight times without anyone noting it', skill: 'the foreman knows which two parts never fit together at the first try', cut: 'each department is told to be a tenth quicker, and the nine departments remain',
    cost: 'the cost of handling an order besides material and wages', quality: 'the share of presses that run without a fault from the first day', speed: 'the weeks from the order to the delivery',
  },
  {
    name: 'Ashoka Travels', opening: 'Ashoka Travels plans journeys for groups. An offer takes 15 days, as hotel, bus and guide are asked one after the other. A day trip for a school and a tour of three weeks go through the same six desks. A bus is booked only by the head office, even if the group starts from a branch far away. Customers explain their wishes anew at each desk.',
    order: 'hotel, bus and guide are asked on the same day, as the date is known from the start', version: 'day trips are offered from a ready list, and only long tours are planned one by one', place: 'the branch books the bus at the place where the group starts', contact: 'one planner looks after the group from the first call to the return',
    crisis: 'two groups in three book elsewhere before the offer comes, and salaries are overdue', ahead: 'websites on which groups put together their own journey are spreading', lead: 'its journeys are the most popular in the region, and it wants to be the quickest as well',
    simple: 'behind each booking stand old friendships with hotels that appear in no list', skill: 'an old planner knows which road is closed after rain', cut: 'the six desks get faster computers and nothing else',
    cost: 'the cost of an offer, including those that lead to no order', quality: 'the share of groups that come home without a complaint', speed: 'the days from the first call to the offer',
  },
];

const rules = (r: Route): Part => ({
  ask: `(a) Apply four rules of process design to ${r.name}: a natural order of the steps, several versions of a process, work at the place where it makes the most sense, and one person to turn to. (4 marks)`,
  title: '(a) Four rules for a new process',
  points: [
    `**Natural order.** Steps should follow one another only if one needs the result of the other. All else can run side by side. Here ${r.order}.`,
    `**Several versions.** One way for all cases has to be built for the most difficult one and is too heavy for the rest. Here ${r.version}.`,
    `**Work where it makes sense.** A task should be done where the knowledge and the need are, even if this crosses the borders of departments. Here ${r.place}.`,
    `**One person to turn to.** A case manager stands between the process and the customer, knows the state of things and can act. Here ${r.contact}.`,
  ],
  guide: ['Steps side by side unless one needs the other, applied', 'Short way for plain cases, full way for difficult ones, applied', 'Task moved to the place that suits it best, applied', 'Case manager as single contact, applied'],
});

const reasons = (r: Route): Part => ({
  ask: `(b) Firms re-engineer their processes for three kinds of reasons. Explain them, and give for each an example of what might be true of ${r.name}. (3 marks)`,
  title: '(b) Three reasons for re-engineering',
  points: [
    `**Deep trouble today.** The firm needs a leap in order to survive, as small steps would come too late. This would be so if ${r.crisis}.`,
    `**Trouble in sight.** The results are still fair, but a change inside or outside the firm will soon make the old way useless. This would be so if ${r.ahead}.`,
    `**A lead to be enlarged.** The firm is doing well and wants to get so far ahead that rivals cannot follow. This would be so if ${r.lead}.`,
  ],
  guide: ['Crisis now, with an example', 'Problem foreseen, with an example', 'Strong firm that wants to go further ahead, with an example'],
});

const fails = (r: Route): Part => ({
  ask: `(b) Many re-engineering projects disappoint. Give three causes that ${r.name} should guard against, with a remedy for each. (3 marks)`,
  title: '(b) Why re-engineering often disappoints',
  points: [
    `**The process was not understood.** Even plain work is more tangled than it looks. Here ${r.simple}. Remedy: follow real cases from start to end and draw a map of them first.`,
    `**A clean sheet wipes out ability.** Skill that has grown over years is lost with the old way. Here ${r.skill}. Remedy: find out what the present way does well and keep it.`,
    `**It is a cut and not a new design.** The project fails if ${r.cut}. Remedy: begin with what the customer needs, change the whole way, and train the people for it.`,
  ],
  guide: ['Process more complex than it seems; map it first', 'Grown abilities destroyed by the clean sheet; keep what works', 'Mere cuts or old steps kept; redesign from the customer'],
});

const measures = (r: Route): Part => ({
  ask: `(b) Michael Hammer and James Champy speak of dramatic gains in cost, quality, service and speed. Name for ${r.name} one measure each for cost, for quality and for speed of service, and say why a single one is not enough. (3 marks)`,
  title: '(b) Measuring the leap',
  points: [
    `**Cost.** A fitting measure is ${r.cost}. It covers the whole process and not just one desk. On its own it tempts people to save at the expense of the customer.`,
    `**Quality.** A fitting measure is ${r.quality}. It shows whether the new way is also a sound one. Without it, haste could look like success.`,
    `**Speed of service.** A fitting measure is ${r.speed}. It is what the customer feels. All three are taken before the change and again after it, as otherwise nobody can say whether there was a leap.`,
  ],
  guide: ['Cost of the whole process', 'Quality as the customer or the law sees it', 'Time for the customer; measured before and after, all three together'],
});

export const rulesUnit = sceneUnit<Route>('S13', 3, {
  title: 'Rules for a new process',
  asks: 'Natural order, several versions, the right place and one contact applied to a case, then three points on the reasons for re-engineering, on why it disappoints or on how to measure it',
  scenes: ROUTES,
  opening: (r) => r.opening,
  first: rules,
  seconds: [reasons, fails, measures],
  own: (r) => [r.order, r.version, r.place, r.contact],
  watch: [
    'Say what will be done differently. The name of a rule alone earns little.',
    'Steps can run side by side only if none of them needs the result of another.',
    'Re-engineering is not another word for cutting posts.',
  ],
});
