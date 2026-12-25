/** K05 word templates: what buyers mean by quality, from inspection to total quality, what a programme needs, and one problem in six steps. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, type Category, type Fact, type Item, type Scene } from '../C/costing.shared';
import { twoMarks } from './K06.shared';

// ---------------------------------------------------------------- c1

type View = 'spec' | 'use' | 'value' | 'image' | 'service';
const VIEWS: Record<View, Category> = {
  spec: { label: 'Conformance to specification', means: 'This view compares the goods with a measure set by the designer.' },
  use: { label: 'Fitness for use', means: 'This view asks whether the goods do the job that this user has for them.' },
  value: { label: 'Value for the price paid', means: 'This view sets what one gets against what one pays.' },
  image: { label: 'Psychological criteria', means: 'This view rests on feeling, atmosphere and a good name.' },
  service: { label: 'Support services', means: 'This view looks at the help that comes with the goods, before and after the sale.' },
};
const VOICES: Item<View>[] = [
  item('“The shaft must be 20 mm thick, and 0.1 mm more or less is allowed. This one has 20.05 mm, so it is good.”', 'spec', 'use', 'The measured size lies within the limits set in the drawing.'),
  item('“Each bag of rice must hold between 4.95 and 5.05 kg. We weighed fifty bags, and all of them did.”', 'spec', 'value', 'A measured weight is compared with a stated one.'),
  item('“Our rule says that a call is answered within 20 seconds. It was 14 seconds on average, and never above 20.”', 'spec', 'service', 'The time is measured against a rule. This is possible for services too.'),
  item('“The boots are fine shoes, but on a wet boat deck I slip. For my work they are no good.”', 'use', 'spec', 'The boots may match their drawing. They do not suit this user’s work.'),
  item('“This tractor is slow on the road. I need it for steep terraces, and there it is the best.”', 'use', 'value', 'The user judges by the task, not by a general measure.'),
  item('“The knife is not pretty, but it cuts bread for forty guests each morning without a pause.”', 'use', 'image', 'It does the work that this kitchen has for it.'),
  item('“Both courses teach the same. This one costs half as much, so I got the better deal.”', 'value', 'use', 'The content is equal, and the price decides.'),
  item('“For ₹ 9,000 I would have sent this chair back. For ₹ 1,500 it is a good one.”', 'value', 'use', 'The same chair is good or bad depending on its price.'),
  item('“The dearer paint covers twice the wall with each litre. For my money I get more.”', 'value', 'spec', 'What one gets is set against what one pays.'),
  item('“I cannot say why, but a watch of this house feels right. My father wore one.”', 'image', 'value', 'A name and a memory speak here, not a measure.'),
  item('“The doctor’s treatment was like any other. But everybody smiled, and the room was calm. I would go there again.”', 'image', 'service', 'The mood of the place shaped the judgement. The treatment itself was ordinary.'),
  item('“The pump broke, as pumps do. A fitter came within two hours and brought the part. I will buy there again.”', 'service', 'use', 'The help after the sale made the good impression.'),
  item('“The college teaches well. But it took five months and four letters to get my certificate.”', 'service', 'spec', 'Not the teaching is blamed, but the work around it.'),
  item('“The printer is like others. But the shop set it up at my desk and answers each call.”', 'service', 'value', 'The help that comes with the printer decides.'),
];
const views = classifyTemplate({
  id: 'K05.which-view-of-quality',
  conceptId: 'c1',
  difficulty: 'easy',
  cats: VIEWS,
  items: VOICES,
  ask: 'By which view of quality is this person judging?',
  hints: ['What is the yardstick: a drawing, a task, the price, the help, or a feeling?'],
});

const DIMENSIONS = [
  ['Performance', 'how well a mixer grinds in a minute'],
  ['Reliability', 'a lamp that lights each time it is switched on'],
  ['Durability', 'the years that a pair of shoes lasts'],
  ['Serviceability', 'a pump that a village fitter can mend in an hour'],
  ['Features', 'an alarm and a light as extras in a clock'],
  ['Conformance', 'a bolt with just the thickness of the drawing'],
  ['Consistency', 'a haircut that is as good on each visit'],
  ['Timeliness', 'a parcel that comes on the promised day'],
  ['Courtesy', 'a clerk who greets and listens'],
  ['Responsiveness', 'a hotel that finds a cot for a baby at once'],
  ['Atmosphere', 'soft light and quiet music in a tea room'],
] as const;
const dimensions = matchTemplate({
  id: 'K05.match-the-dimensions',
  conceptId: 'c1',
  difficulty: 'easy',
  intro: 'Match each dimension of quality with the example that shows it.',
  heads: ['Dimension', 'Example'],
  pairs: DIMENSIONS,
  hints: ['Reliable: works when needed. Durable: works for long. Consistent: the same each time.'],
});

const TWO_VIEWS: Scene[] = [
  {
    stem: 'A maker of umbrellas tests each one: length, weight and colour are just as in the drawing. Buyers complain that the umbrellas turn over in the wind of the coast, where most of them are sold. What is wrong?',
    correct: 'They conform to a drawing that does not fit their use',
    wrong: [
      err('They do not conform to the drawing that was laid down', 'Took each fault for a failure of the works.', 'Length, weight and colour are just as planned.', true),
      err('They are fit for their use, but the buyers are too strict', 'Blamed the buyers.', 'An umbrella for a windy coast must stand wind.'),
      err('They have a poor name, although nothing is wrong with them', 'Took a real fault for a matter of feeling.', 'They turn over. This is no matter of taste.'),
    ],
    why: 'More tests against the same drawing would change nothing. The drawing itself must be changed, after asking the buyers.',
  },
  {
    stem: 'A clinic has short waiting times, and its records show few wrong treatments. In a survey, patients rate it low and call it “cold”. A clinic nearby with the same results is rated high. Where should the first clinic look?',
    correct: 'At courtesy and atmosphere, which patients notice',
    wrong: [
      err('At its waiting times, which patients count in minutes', 'Went for what can be measured.', 'They are short already.', true),
      err('At its treatments, which patients can judge the best', 'Took patients for experts in medicine.', 'The results are good and equal to those next door.'),
      err('At nothing at all, as the survey has only feelings in it', 'Left feelings out of quality.', 'In a service, feelings are a part of what is bought.'),
    ],
    why: 'A service cannot be held in the hand. People judge it by how they were treated, too.',
  },
  {
    stem: 'A maker of ovens adds a clock, a radio and six colours. Returns rise, as the door no longer closes well after a year. Sales fall. Which reading fits?',
    correct: 'More features were bought with less durability',
    wrong: [
      err('More durability was bought with fewer features', 'Turned the two round.', 'The extras were added, and the door suffers.', true),
      err('More features are needed, as six colours are few', 'Asked for more of the same.', 'Buyers go because of the door.'),
      err('More features always mean a product of higher quality', 'Took extras for quality.', 'An oven whose door does not close has lost its main task.'),
    ],
    why: 'The dimensions of quality can work against each other. The firm must know which of them its buyers put first.',
  },
  {
    stem: 'A hotel promises breakfast within 30 minutes. It needs 28 on some days and 9 on others. No order was ever late. Guests are annoyed all the same. Which dimension fails?',
    correct: 'Consistency, as nobody knows what to expect',
    wrong: [
      err('Conformance, as the limit of the hotel is broken', 'Did not compare with the limit.', 'Each order came within 30 minutes.', true),
      err('Durability, as a breakfast does not last for long', 'Used a word for goods.', 'It speaks of the life of a product.'),
      err('Serviceability, as the hotel is a service trade', 'Was misled by the sound of the word.', 'It means how easily goods can be repaired.'),
    ],
    why: 'Within the limits, large swings can still trouble a guest. The spread matters as well as the limit.',
  },
  {
    stem: 'Two pens do the same work and last equally long. Pen A costs ₹ 10 and pen B ₹ 900. Students buy A, and firms buy B as a gift for guests. What do the two groups show?',
    correct: 'Each group has its own view of what quality is',
    wrong: [
      err('Only the students have understood what quality is', 'Took value for the price as the only view.', 'For a gift, a good name counts.', true),
      err('Only the firms have understood what quality is', 'Took a high price for quality.', 'The student pays 90 times less for the same work.'),
      err('Neither group can judge, as the pens work alike', 'Left out price and name.', 'Both groups have a clear reason for their choice.'),
    ],
    why: 'Students look at value for the price paid, firms at the impression. A maker must decide for whom its pen is made.',
  },
  {
    stem: 'A maker of pumps for farms wins a prize for the best design. In a survey, farmers say: “A great pump. But if it stops in the hot season, we wait three weeks for a part.” They buy a plainer pump whose parts are in each village. What did the farmers judge by?',
    correct: 'By support and by how easily the pump is repaired',
    wrong: [
      err('By features and by the prize that the pump has won', 'Took the view of the jury.', 'The farmers admit that it is a great pump and still do not buy it.', true),
      err('By the price alone, as a plainer pump costs less', 'Read a price into the case.', 'The farmers speak of three weeks, not of rupees.'),
      err('By conformance, as the pump does not match its plan', 'Took the fault for one of the works.', 'Nothing in the case says that the pump differs from its plan.'),
    ],
    why: 'For a farmer in the hot season, a pump that stands still is no good pump, whatever a jury says.',
  },
  {
    stem: 'A bus company sets itself a target: 95% of its buses must leave the depot in time. It reaches 97%. Riders complain that they wait for long, as buses get stuck on the way. What should change?',
    correct: 'The measure, so that it shows what riders feel',
    wrong: [
      err('The target, so that 99% leave the depot in time', 'Tightened the wrong measure.', 'Buses would still get stuck on the way.', true),
      err('The riders’ habits, so that they arrive later', 'Left the problem to the customers.', 'They pay for a bus that comes when it should.'),
      err('Nothing, as 97% is better than the target of 95%', 'Was content with its own number.', 'The number measures the depot, not the ride.'),
    ],
    why: 'To meet one’s own standard is of use only if the standard stands for something that the customer wants.',
  },
  {
    stem: 'An airline and a bus line both reach the same town. The airline’s guests complain about a delay of 20 minutes. The bus riders praise a trip that was 20 minutes late. What explains this best?',
    correct: 'Each group compares the trip with what it expected',
    wrong: [
      err('The guests of the airline do not know what quality is', 'Blamed one group.', 'They paid for speed and did not get it.', true),
      err('The delay of the bus was shorter than that of the plane', 'Misread the figures.', 'Both were 20 minutes late.'),
      err('The bus has more features than the plane on offer', 'Named a dimension without any sign of it.', 'Nothing of the kind is said.'),
    ],
    why: 'Quality is measured against expectation, and price is one of the things that raise it.',
  },
  {
    stem: 'A maker of school desks asks its designers what a good desk is. They name fine wood and a smooth edge. Then it asks schools. They name desks that can be stacked, and screws that a caretaker can tighten. What should the maker learn?',
    correct: 'That the user’s list should lead the design',
    wrong: [
      err('That the designers’ list should lead the design', 'Trusted the maker’s own view.', 'The schools buy the desks and live with them.', true),
      err('That schools cannot say what a good desk is', 'Did not take the users seriously.', 'Their two points are clear and can be built.'),
      err('That both lists are the same in other words', 'Did not compare the lists.', 'Not one point is on both of them.'),
    ],
    why: 'Fitness for use is defined by the user. Fine wood may still be welcome, but it comes second.',
  },
  {
    stem: 'A maker of batteries keeps all its limits, yet some batteries last 5 hours and others 9. The limit is “at least 5 hours”. Its rival’s batteries all last between 6 and 7 hours and sell better, though the average of both makers is about the same. Why?',
    correct: 'Users can rely on the rival’s, as they vary little',
    wrong: [
      err('Users get more hours in total from the rival’s', 'Expected a higher average.', 'The averages are about the same.', true),
      err('Users dislike the limit of 5 hours as it is unfair', 'Turned to the wording of the limit.', 'Hardly any user knows it.'),
      err('Users prefer batteries that break their limits', 'Misread the case.', 'Neither maker breaks a limit.'),
    ],
    why: 'Someone who plans with 6 hours is let down by a battery that lasts 5. Less variation is worth much to users.',
  },
  {
    stem: 'A bank measures quality by the number of wrong bookings: 2 in a million. Customers leave, as a loan takes 40 days, against 10 at another bank. Which statement is right?',
    correct: 'The bank is good at a dimension that is not in doubt',
    wrong: [
      err('The bank should lower its wrong bookings to 1 in a million', 'Worked on what is good already.', 'No customer leaves because of bookings.', true),
      err('The bank has no fault, as customers want low errors only', 'Took one dimension for all of them.', 'They leave because of the time.'),
      err('The other bank must make more mistakes, as it is faster', 'Took speed for carelessness.', 'The case says nothing of the kind.'),
    ],
    why: 'Correct bookings are taken for granted. Timeliness decides between the two banks.',
  },
  {
    stem: 'A maker of rain boots gets two offers of rubber. Rubber R lasts 6 years, rubber S 3 years and costs ₹ 80 less for a pair. The boots are for children, who outgrow a pair within a year. Which boots are of better quality for these buyers?',
    correct: 'Those of S, as they do the job for less money',
    wrong: [
      err('Those of R, as they last twice as long as the others', 'Took durability for quality as such.', 'Nobody can use years four to six, nor even year two.', true),
      err('Those of R, as a higher cost shows a better quality', 'Took cost for quality.', 'The buyer pays for years that no child can use.'),
      err('Neither, as both rubbers wear out in the end', 'Asked for boots that last for ever.', 'They need to last for a year.'),
    ],
    why: 'Quality is fitness for a use at a fair price. More durability than the use needs is a cost and no gain.',
  },
];
const twoViews = sceneTemplate({ id: 'K05.which-view-decides', conceptId: 'c1', difficulty: 'complex', scenes: TWO_VIEWS, hints: ['Whose yardstick is used, and what does the user want?'] });

// ---------------------------------------------------------------- c2

type Stage = 'inspect' | 'control' | 'assure' | 'total';
const STAGES: Record<Stage, Category> = {
  inspect: { label: 'Inspection', means: 'Here finished work is checked and the bad is taken out.' },
  control: { label: 'Quality control', means: 'Here the running work is watched by samples and records and set right.' },
  assure: { label: 'Quality assurance', means: 'Here design and process are planned so that faults have no chance.' },
  total: { label: 'Total quality management', means: 'Here all people and all departments take part, with the customer as the aim.' },
};
const SIGHTS: Item<Stage>[] = [
  item('At the gate, a worker looks at each finished bucket and throws the cracked ones on a heap.', 'inspect', 'control', 'The buckets are done. Bad ones are only taken out.'),
  item('Before a bale of cloth is sent, two people look over its whole length for holes.', 'inspect', 'control', 'The check comes after the work and changes nothing in the weaving.'),
  item('All light bulbs are switched on once before they are packed. Dark ones go to the waste.', 'inspect', 'assure', 'Good and bad are separated at the end.'),
  item('Every half hour, five biscuits are weighed. If the mean drifts, the oven belt is adjusted.', 'control', 'inspect', 'Samples of the running work lead to a correction.'),
  item('Between two steps, a sample of castings is measured, and the readings are written on a chart next to the machine.', 'control', 'inspect', 'Checks between the steps, with records, keep the process in view.'),
  item('A nurse checks the temperature of a store of medicine every two hours and turns the cooling up or down.', 'control', 'assure', 'The running process is measured and corrected.'),
  item('A maker proves in trials, before the start, that its new filling line gives the right weight. It writes down how the line must be set.', 'assure', 'control', 'The process is planned and proved before the first sale.'),
  item('After a fault, engineers search for its root and change the drawing, so that the fault cannot come back.', 'assure', 'control', 'The cause is removed in the design. This is prevention.'),
  item('A supplier may deliver only after its process has been audited and its people trained.', 'assure', 'inspect', 'Confidence is built before the goods are made.'),
  item('Clerks, drivers and fitters all belong to teams that improve their own work. The managing director reads their results each month.', 'total', 'assure', 'All departments and all ranks take part.'),
  item('The pay office asks its “customers”, the departments, what they need, and halves its errors.', 'total', 'control', 'Even an office far from the works serves a customer.'),
  item('A firm links its yearly goals, its training and its dealings with suppliers to what customers want, in each department.', 'total', 'assure', 'Quality has become the way in which the whole firm is run.'),
];
const stages = classifyTemplate({
  id: 'K05.stage-of-quality-work',
  conceptId: 'c2',
  difficulty: 'easy',
  cats: STAGES,
  items: SIGHTS,
  ask: 'Which stage of quality work does this show?',
  hints: ['After the work, during the work, before the work, or everywhere?'],
});

const GROWTH: Fact[] = [
  fact('Inspection finds faults after they have been made.', 'Inspection keeps faults from being made.', 'It is a filter at the end. The waste has already been paid for.'),
  fact('Quality assurance works on design and process before the goods are made.', 'Quality assurance begins once the goods are finished.', 'It plans the work so that good results are to be expected.'),
  fact('A change from detection to prevention must be backed by top management.', 'A change from detection to prevention can be left to the inspectors.', 'It needs money, new designs and work across departments, which inspectors cannot decide.'),
  fact('Where others check the work, people may feel less responsible for it.', 'Where others check the work, people always work with more care.', 'They may think that somebody else will find the fault.'),
  fact('Sampling during the work belongs to quality control.', 'Sampling during the work belongs to total quality management only.', 'Samples, records and corrections came long before the idea of total quality.'),
  fact('Total quality management still uses inspection where it is needed.', 'Total quality management forbids any inspection.', 'Tests lose weight, but a safety valve will be tested all the same.'),
  fact('Quality assurance gives confidence that requirements will be met.', 'Quality assurance pays the buyer if a product fails.', 'It is a system of planned work and not an insurance.'),
  fact('A cause that lies in the design cannot be removed by the last inspector.', 'A cause that lies in the design is best removed by the last inspector.', 'The inspector can only sort out its results, day after day.'),
  fact('Total quality takes in offices and suppliers as well as the works.', 'Total quality ends at the door of the works.', 'A wrong invoice or a late part spoils the result too.'),
  fact('Quality control and inspection share a weakness: both react to what has gone wrong.', 'Quality control and inspection share a strength: both remove causes in the design.', 'Both wait for faults. To avoid them is the task of assurance.'),
  fact('The move from inspection to total quality widens the task from products to the whole firm.', 'The move from inspection to total quality narrows the task from the whole firm to products.', 'It goes from the piece to the process, then to the system, then to everybody.'),
  fact('Seconds sold at a low price are a sign of work in the detection mode.', 'Seconds sold at a low price are a sign of work in the prevention mode.', 'The fault was found, but not avoided.'),
];
const tf = tfTemplate({ id: 'K05.tf-from-inspection-to-total-quality', conceptId: 'c2', difficulty: 'medium', facts: GROWTH, hints: ['Does the step find faults, or does it avoid them?'] });
const growth = statementsTemplate({ id: 'K05.statements-on-the-stages', conceptId: 'c2', difficulty: 'complex', about: 'the way from inspection to total quality', facts: GROWTH, hints: ['Judge each statement alone. Watch for “any”, “always” and “only”.'] });

// ---------------------------------------------------------------- c3

const RIVALS: Fact[] = [
  fact('Better quality can lower cost and raise sales at the same time.', 'Better quality always raises cost, so it must lower profit.', 'Less waste lowers cost, and content buyers come back.'),
  fact('In many markets, a certain level of quality is needed just to be considered.', 'In every market, quality is an extra that buyers can do without.', 'Whoever falls below this level is not even asked for a price.'),
  fact('A good name for quality can support a higher price.', 'A good name for quality forces a firm to lower its price.', 'Buyers pay for being sure.'),
  fact('It usually costs less to keep a buyer than to win a new one.', 'It usually costs less to win a new buyer than to keep an old one.', 'A new buyer must first be found and convinced.'),
  fact('Quality that rivals can copy quickly gives only a short lead.', 'Quality gives a lasting lead, however quickly rivals can copy it.', 'A lead lasts if it rests on people and habits that are hard to copy.'),
  fact('What delighted buyers some years ago may be taken for granted today.', 'What delighted buyers some years ago will delight them for good.', 'Expectations rise with what the whole market offers.'),
  fact('Goods in regulated trades must meet safety rules before they may be sold.', 'Goods in regulated trades may be sold first and checked for safety later.', 'Food, medicine and electrical goods must meet such rules first.'),
  fact('A firm should compare its quality with that of rivals and not only with its own past.', 'A firm should compare its quality only with its own past.', 'It may improve and still fall behind.'),
  fact('More quality than buyers want to pay for can lower profit.', 'More quality raises profit, whether buyers want it or not.', 'Its cost is real, and its price cannot be had.'),
  fact('Internal savings from fewer faults arise even if no rival notices.', 'Savings from fewer faults arise only if rivals notice them.', 'Less scrap and rework help the firm in any market.'),
  fact('Lost buyers may go without a complaint.', 'Buyers who leave always tell the firm why.', 'So a low number of complaints does not prove content buyers.'),
  fact('Speed and good service can win buyers from a rival with equal goods.', 'Only the goods themselves can win buyers from a rival.', 'Quality includes the service that comes with the goods.'),
];
const rivals = factTemplate({ id: 'K05.true-of-quality-and-rivals', conceptId: 'c3', difficulty: 'easy', about: 'quality in a competitive market', facts: RIVALS, hints: ['Think of cost, price, and buyers who come back.'] });

// ---------------------------------------------------------------- c4

const WORDS = [
  ['Commitment', 'the top managers set the aim and give money and training for it'],
  ['Culture', 'quality becomes a normal part of each person’s work and thinking'],
  ['Continuous improvement', 'there is always another step, however small'],
  ['Co-operation', 'employees take part in planning improvements and their measures'],
  ['Customer focus', 'users outside and colleagues inside come first'],
  ['Control', 'procedures and records show whether an improvement works'],
  ['People', 'teams have members who like a challenge and work well together'],
  ['Process', 'a set order of steps keeps a team from jumping to conclusions'],
  ['Problem', 'teams take on something that can be solved and is worth money'],
  ['Preparation', 'training in creative thinking and in statistics comes first'],
] as const;
const sixCs = matchTemplate({
  id: 'K05.match-the-cs-and-ps',
  conceptId: 'c4',
  difficulty: 'easy',
  intro: 'Match each of these words from the six Cs and the four Ps of total quality with what it asks for.',
  heads: ['Word', 'What it asks for'],
  pairs: WORDS,
  hints: ['The Cs describe the firm. The Ps describe the work of the teams.'],
});

type C = 'commit' | 'culture' | 'always' | 'coop' | 'customer' | 'control';
const CS: Record<C, Category> = {
  commit: { label: 'Commitment', means: 'It is about top managers who stand behind the programme themselves.' },
  culture: { label: 'Culture', means: 'It is about attitudes, and about training that changes them.' },
  always: { label: 'Continuous improvement', means: 'It is about going on after each success.' },
  coop: { label: 'Co-operation', means: 'It is about employees who take part in planning.' },
  customer: { label: 'Customer focus', means: 'It is about the needs of users outside and inside the firm.' },
  control: { label: 'Control', means: 'It is about procedures, records and measures.' },
};
const LACKS: Item<C>[] = [
  item('The board names a “quality officer” and never speaks of quality again. Requests for training money stay unanswered.', 'commit', 'culture', 'The task was handed to one person, and the top gives neither time nor money.'),
  item('Directors ask all departments to put quality first. In the same week they order a faulty lot to be shipped to reach the sales target.', 'commit', 'customer', 'The top does not keep its own word, and everybody sees it.'),
  item('Workers say: “Quality is the business of the inspectors.” Nobody has ever trained them or asked them to think otherwise.', 'culture', 'coop', 'An old attitude lives on, and no training works against it.'),
  item('Whoever reports a fault is laughed at. So faults are hidden, although money and time for quality are there.', 'culture', 'control', 'The habit of blaming keeps people silent.'),
  item('After a prize for its first success, the firm declares the programme finished and sends the teams home.', 'always', 'commit', 'Total quality was taken for a project with an end.'),
  item('“We have reached our target of 2% faults. Nothing more needs to be done,” writes the works manager.', 'always', 'control', 'A target reached is the start of the next step.'),
  item('Engineers from the head office write the new way of working. The people on the line first hear of it when it is hung up on the wall.', 'coop', 'culture', 'Those who do the work had no part in the plan.'),
  item('New measures for the drivers are worked out by the finance office alone. The drivers find them absurd and ignore them.', 'coop', 'control', 'Measures are there. But those who are measured were not asked.'),
  item('Teams spend a year on a finer paint for the inside of a lid that no user ever sees. Complaints about the hinge pile up.', 'customer', 'always', 'The teams work hard on something that no user needs.'),
  item('The store hands out parts when it suits the store. That the assembly line waits for them troubles nobody there.', 'customer', 'coop', 'The assembly line is the store’s customer inside the firm.'),
  item('Teams have changed many things. Nobody wrote down how things were before, so nobody can tell whether they are better now.', 'control', 'always', 'Without records and measures, progress cannot be shown.'),
  item('Each shift has its own way of setting the machine. A good setting found in May is forgotten in July.', 'control', 'culture', 'No written procedure keeps what has been learned.'),
];
const lacking = classifyTemplate({
  id: 'K05.which-c-is-missing',
  conceptId: 'c4',
  difficulty: 'medium',
  cats: CS,
  items: LACKS,
  ask: 'Which of the six Cs is most plainly missing here?',
  hints: ['Is it the top, the attitude, the end of the effort, the people’s part, the user, or the records?'],
});

const FAILS: Scene[] = [
  {
    stem: 'A maker of lamps forms 30 quality teams in one month. Each picks its own problem. After a year, 26 have not finished. They chose tasks such as “better morale” and “a new works”. Members who never come to meetings are still on the lists. What would help most?',
    correct: 'Fewer teams with willing members and problems that can be solved',
    wrong: [
      err('More teams, so that at least some of them will finish a task', 'Took number for success.', '26 of 30 have failed for reasons that more teams would share.', true),
      err('Larger problems, so that the teams see how much is at stake', 'Made the tasks still harder.', 'The tasks were too large and too vague already.'),
      err('A fine for each team that has not finished within a year', 'Tried to force it.', 'A task that cannot be solved will not be solved under threat.'),
    ],
    why: 'People and problem are two of the four Ps. Without them, a programme ends in meetings without results.',
  },
  {
    stem: 'After two years of total quality, the staff of a bank spend a day a week on meetings and charts. Customers wait longer than before. The quality office reports “412 teams active”. What has happened?',
    correct: 'The programme has become an aim in itself',
    wrong: [
      err('The programme needs more teams to work', 'Asked for more of the same.', 'There are 412 of them, and customers wait longer.', true),
      err('The programme is a success, as 412 teams show', 'Measured effort and not effect.', 'The customer has not gained anything.'),
      err('The programme failed, as banks have no quality', 'Kept quality for goods.', 'Waiting time is a clear matter of quality.'),
    ],
    why: 'This is often called total quality paralysis. Teams should be measured by what customers notice.',
  },
  {
    stem: 'A hotel group asks its room staff for ideas. Middle managers send them back: “This is for us to decide.” Ideas stop coming after two months. The top still speaks of total quality in each letter. Where should it start?',
    correct: 'With the middle managers: their part, their fears, their training',
    wrong: [
      err('With the room staff, who should be told to send more ideas again', 'Went to those who did their part.', 'Their ideas were sent back.', true),
      err('With a new letter, which should explain total quality still better', 'Believed in words.', 'Letters have been written. The ideas stop one level below.'),
      err('With the guests, who should be asked to send their ideas instead', 'Went round the obstacle.', 'Guests can help too, but their ideas would land on the same desks.'),
    ],
    why: 'Middle managers often fear for their authority. They need a new part to play: to coach and to clear the way.',
  },
  {
    stem: 'A maker of toys lists what its customers want. The list was written by the sales manager in one evening. The teams work through it for a year. A survey then shows that parents care most about small parts that come off, which is not on the list. Which step was left out?',
    correct: 'Checking its own ideas with real customers',
    wrong: [
      err('Comparing itself with the best of its rivals', 'Named another step.', 'It is useful, but it does not show what these parents want.', true),
      err('Ranking the points of the list by their weight', 'Improved a wrong list.', 'What is not on the list cannot be ranked.'),
      err('Writing down the results of each of the teams', 'Named a task for later.', 'Records do not repair a wrong start.'),
    ],
    why: 'A firm may begin with its own ideas. Before it acts, it must hear customers and correct the list.',
  },
  {
    stem: 'A clinic visits a famous hotel to learn how guests are received. It copies the hotel’s desk, its uniforms and its form for guests. Patients are no happier. They had complained about unclear bills. What went wrong with the comparison?',
    correct: 'It copied an answer to a question that patients had not raised',
    wrong: [
      err('It compared itself with a firm of another trade, which never helps', 'Kept comparisons within the trade.', 'A hotel can teach a clinic much, if the question is right.', true),
      err('It should have copied the prices of the hotel as well as its desk', 'Copied even more.', 'The patients complained about bills that they could not read.'),
      err('It should have waited until the hotel came to visit the clinic', 'Turned to a side issue.', 'Who visits whom does not matter here.'),
    ],
    why: 'Benchmarking starts with one’s own weak point. Then one looks for somebody who does just this well, such as a firm with clear bills.',
  },
  {
    stem: 'A maker of tiles pays each team a bonus for every idea handed in. It gets 3,000 ideas in a year, carries out 40, and the share of broken tiles is unchanged. What should the bonus depend on?',
    correct: 'On ideas that were carried out and brought a measured gain',
    wrong: [
      err('On the number of pages that a team has written about its idea', 'Paid for paper once more.', 'Long ideas are no better than many ideas.', true),
      err('On nothing, as a reward has no place in total quality at all', 'Threw out all rewards.', 'Recognition helps. It must be given for the right thing.'),
      err('On the rank of the member who has handed in the idea in person', 'Paid for rank.', 'Those at the kiln often know most.'),
    ],
    why: 'People do what is rewarded. Here it was the handing in of ideas.',
  },
  {
    stem: 'A printing house tells its people: “Each of you may stop the press if something is wrong.” In the first month, a worker stops it. The shift head shouts at the worker because of the lost hour. What will probably follow?',
    correct: 'Nobody will stop the press again, and faults will be printed',
    wrong: [
      err('The press will be stopped more often, as the rule is now known', 'Believed the rule and not the example.', 'People learn from what happens to others.', true),
      err('Nothing will follow, as the rule is written and stays in force', 'Trusted the paper.', 'A rule that is punished is no rule.'),
      err('The lost hour will be made up for, so the matter ends there', 'Looked at one hour only.', 'The harm lies in all later faults that nobody reports.'),
    ],
    why: 'Culture is what people see happen. One such scene undoes many speeches.',
  },
  {
    stem: 'An office cuts its errors by 60%. In the same week it dismisses a third of its staff, “as fewer errors need fewer people”. The next programme gets no ideas at all. What was the mistake?',
    correct: 'The staff learned that improvement costs them their work',
    wrong: [
      err('The staff learned too little about statistics in time', 'Looked for a gap in training.', 'They cut the errors by 60%.', true),
      err('The errors should have been cut by more than 60% at once', 'Asked for a larger success.', 'The trouble came from what followed the success.'),
      err('The next programme should have begun a week earlier', 'Looked at dates.', 'A week changes nothing in what people have seen.'),
    ],
    why: 'Whoever wants ideas must say what happens to the hours saved. New work, less overtime or normal departures are ways.',
  },
  {
    stem: 'A maker of locks trains 400 people in statistics during one week. Eight months later, the first teams are formed. Hardly anyone remembers the course. What should be done next time?',
    correct: 'Train each team when it starts, on its own problem',
    wrong: [
      err('Train all 400 again, with a longer course this time', 'Repeated the mistake at a higher cost.', 'It would be forgotten in the same way.', true),
      err('Train nobody, as statistics are soon forgotten anyway', 'Gave up training.', 'What is used at once is kept.'),
      err('Train the managers only, as they remember far better', 'Kept knowledge at the top.', 'The teams need it for their work.'),
    ],
    why: 'Preparation is one of the four Ps. It works if it comes just before it is needed.',
  },
  {
    stem: 'The purchase office of a bus maker is praised for the lowest prices. The works is praised for few faults. Seats from the cheapest supplier tear, and both offices blame each other. What does total quality ask for?',
    correct: 'One shared aim across both offices, such as cost over the seat’s life',
    wrong: [
      err('A stricter target for the works, as the seats tear in its buses', 'Charged the place where the fault shows.', 'The works did not choose the seats.', true),
      err('A separate target for each office, as mixed aims confuse people', 'Kept the walls between offices.', 'The separate targets have caused the quarrel.'),
      err('A judge for quarrels, as offices with two aims will always fight', 'Settled the quarrel, not its cause.', 'With one aim there would be less to fight about.'),
    ],
    why: 'A firm is a chain of processes. Targets that end at the office door make one office save at the cost of the next.',
  },
  {
    stem: 'A maker of soap starts with its hardest problem, which touches seven departments. After 18 months there is no result, and people call the programme a waste. What would have been the better start?',
    correct: 'A small problem with a clear gain within some months',
    wrong: [
      err('Two hard problems at once, so that one of them is solved', 'Doubled the load.', 'Both would have touched many departments.', true),
      err('A problem of no weight, so that nothing can go wrong', 'Went to the other end.', 'A trivial success convinces nobody.'),
      err('No problem at all, until the seven departments agree', 'Waited for perfect conditions.', 'Without a success, they have little reason to agree.'),
    ],
    why: 'From small to big, with something that can be solved, and with thanks for those who did it. A first success wins others over.',
  },
  {
    stem: 'A works has halved its scrap in a year. The managers want to praise the engineers in the firm’s paper. The idea came from two workers at the press, and a store clerk supplied the data. Which way fits total quality best?',
    correct: 'Name all of them, and say what each has added',
    wrong: [
      err('Name the engineers, as they know the technique best', 'Praised by rank.', 'The idea was not theirs.', true),
      err('Name nobody, as praise makes the others jealous', 'Kept silent to avoid trouble.', 'Those who helped would feel overlooked, all of them.'),
      err('Name the managers, as they have led the programme', 'Gave the credit to the top.', 'They made it possible, but others found the way.'),
    ],
    why: 'Recognition is a part of the plan. It shows the next team that its work will be seen.',
  },
];
const fails = sceneTemplate({ id: 'K05.what-went-wrong', conceptId: 'c4', difficulty: 'complex', scenes: FAILS, hints: ['Who takes part, what do they work on, and what do they see happen?'] });

// ---------------------------------------------------------------- c5

type P = 'problem' | 'rank' | 'analyse' | 'innovate' | 'solve' | 'evaluate';
const PRAISE: Record<P, Category> = {
  problem: { label: 'Problem identification', means: 'Here the team looks for areas in which customers are not content.' },
  rank: { label: 'Ranking', means: 'Here the team decides which problem comes first.' },
  analyse: { label: 'Analysis', means: 'Here the team asks why, and how much.' },
  innovate: { label: 'Innovation', means: 'Here the team collects possible answers and looks for obstacles and helpers.' },
  solve: { label: 'Solution', means: 'Here the chosen answer is put into practice.' },
  evaluate: { label: 'Evaluation', means: 'Here the team measures what has changed.' },
};
const DOINGS: Item<P>[] = [
  item('A team of a laundry reads 200 complaints and lists where customers are not content.', 'problem', 'rank', 'It collects the trouble. Nothing is put in order yet.'),
  item('A team asks the sales office in which points rivals do better.', 'problem', 'analyse', 'A missing advantage is a possible problem. Its cause is not yet looked for.'),
  item('A team has nine problems on its list. Each member gives points for weight and for ease of solving, and the points are added.', 'rank', 'problem', 'The problems are known. Now their order is settled.'),
  item('A team puts “late bills” before “cold tea”, as late bills trouble more guests and are easy to measure.', 'rank', 'analyse', 'It chooses what comes first.'),
  item('“Why are the bills late? The slips come late. Why? The waiter must sign them first. Why?”', 'analyse', 'problem', 'The team goes back from cause to cause.'),
  item('A team works out how much of the damage comes from the gate and how much from the lorry.', 'analyse', 'evaluate', 'It measures causes, before anything has been changed.'),
  item('A team writes down 25 ideas for a safer parcel, even strange ones, and does not judge any of them yet.', 'innovate', 'solve', 'Ideas are collected. None is carried out yet.'),
  item('A team asks who might be against its plan, who could help, and whose consent it needs.', 'innovate', 'solve', 'Before the plan starts, obstacles and helpers are named.'),
  item('The new parcel is introduced. Packers are trained, and the instructions are rewritten.', 'solve', 'innovate', 'The chosen answer is put into practice.'),
  item('From Monday on, waiters no longer sign the slips. The till sends them straight to the office.', 'solve', 'analyse', 'The change is made.'),
  item('Three months after the change, a team counts damaged parcels and compares them with the time before.', 'evaluate', 'analyse', 'It measures the effect of the change.'),
  item('A team finds that late bills fell from 30% to 6%, and asks what stands behind the 6%.', 'evaluate', 'problem', 'It judges the result. The rest is the start of a new round.'),
];
const praiseStep = classifyTemplate({
  id: 'K05.step-of-praise',
  conceptId: 'c5',
  difficulty: 'easy',
  cats: PRAISE,
  items: DOINGS,
  ask: 'Which step of PRAISE is this?',
  hints: ['P, R, A, I, S, E: find, order, ask why, collect ideas, act, measure.'],
});

const REMEDIES = [
  ['The effects are plain, but nobody can name the problem', 'brainstorm, and let the group vote in several rounds'],
  ['The problem is as vague as “bad morale”', 'define it so narrowly that it can be counted'],
  ['Each department puts its own problem first', 'rank together, with points agreed beforehand'],
  ['The team grabs the first quick fix', 'ask “why?” again until the root is reached'],
  ['Good ideas never become a plan', 'write down obstacles, helpers and the next action for each idea'],
  ['Middle managers block the change', 'inform them early, train them and let them take part'],
  ['Nobody knows whether the change has worked', 'fix a measure and note its value before the start'],
  ['The old habit returns after some weeks', 'write the new way down, and check it at set times'],
] as const;
const remedies = matchTemplate({
  id: 'K05.match-trouble-and-remedy',
  conceptId: 'c5',
  difficulty: 'medium',
  intro: 'A team works through PRAISE and meets these troubles. Match each trouble with the remedy that fits it best.',
  heads: ['Trouble', 'Remedy'],
  pairs: REMEDIES,
  hints: ['Name the step in which the trouble arises. Then ask what is missing there.'],
});

const ROUND: Fact[] = [
  fact('Ranking comes before the search for causes.', 'Ranking comes after the change has been made.', 'The team first decides which problem is worth its time.'),
  fact('A problem is ranked by its weight and by how easily it can be measured and solved.', 'A problem is ranked by the rank of the person who has named it.', 'Facts should decide, and not the voice of the boss.'),
  fact('Asking “why?” several times helps to get from a symptom to its cause.', 'Asking “why?” once is enough to get from a symptom to its cause.', 'The first answer is often just the next symptom.'),
  fact('Ideas are collected first and judged later.', 'Each idea is judged as soon as it is spoken.', 'Early criticism silences those who are unsure.'),
  fact('Before a change, the team should know whose help it needs.', 'Before a change, the team should hide its plan from those it touches.', 'Resistance is weaker if people have been asked.'),
  fact('A solution includes training and new instructions.', 'A solution ends with the decision to change.', 'Without them, people fall back into the old way.'),
  fact('Evaluation needs a figure from the time before the change.', 'Evaluation needs only a figure from the time after the change.', 'A result means something only in comparison.'),
  fact('After the last step, a team goes back to the first one.', 'After the last step, the matter of quality is closed.', 'What is left, or what has newly appeared, is the next problem.'),
  fact('A first task should be small, but not trivial.', 'A first task should be the hardest one that the firm has.', 'It must succeed within a fair time and still impress others.'),
  fact('Teams should be thanked in public for what they have reached.', 'Teams should not be thanked, as quality is their duty.', 'Recognition encourages the next team.'),
  fact('“Lower the share of torn bags from 4% to 1% by June” can be used as a task.', '“Improve communication” can be used as a task without further words.', 'A task must say what is counted, how far it should go, and by when.'),
  fact('Quick fixes are the main danger in the step of analysis.', 'Quick fixes are the main aim of the step of analysis.', 'They treat what is seen and leave the cause in place.'),
];
const round = statementsTemplate({ id: 'K05.statements-on-praise', conceptId: 'c5', difficulty: 'complex', about: 'PRAISE and the start of a quality programme', facts: ROUND, hints: ['Find, order, ask why, collect ideas, act, measure, and again.'] });

// ---------------------------------------------------------------- c7

const USES: Fact[] = [
  fact('A firm with 400 articles can set the prices of the few large sellers with great care and use a simple cost rule for the rest.', 'A firm with 400 articles must study the price of each one with the same care.', 'Managers’ time is scarce, and a few articles bring most of the sales.'),
  fact('The 80 and 20 of the rule are a rough pattern and may be 70 and 30.', 'The 80 and 20 of the rule are a law that holds in each case.', 'The figures of the case must be worked out.'),
  fact('In stock control, items with a large yearly value are checked most often.', 'In stock control, items with the most pieces are checked most often.', 'A thousand screws may tie up less money than two motors.'),
  fact('A few cost drivers often cause most of the overhead.', 'Each cost driver causes about the same part of the overhead.', 'To watch these few gives most of the control.'),
  fact('Customers can be ranked by the profit that they bring.', 'Customers can be ranked only by the sales that they bring.', 'A large buyer with many small orders can bring a loss.'),
  fact('A small customer who brings a loss today may be worth keeping if growth is likely.', 'A small customer who brings a loss today must be dropped at once.', 'A ranking shows where to look. The decision needs more facts.'),
  fact('Ranking faults by their cost can give another order than ranking them by their number.', 'Ranking faults by their cost gives the same order as ranking them by their number.', 'A rare fault can be very dear.'),
  fact('A Pareto chart shows where to look, but not why something happens.', 'A Pareto chart shows the root of each problem.', 'The search for causes begins after the ranking.'),
  fact('A cause that is small in cost may still come first if it endangers people.', 'A cause that is small in cost may always be left for later.', 'The ranking by cost does not hold for safety.'),
  fact('After the largest cause is cured, the ranking must be drawn up again.', 'After the largest cause is cured, the old ranking stays valid.', 'Another cause is now the largest, and shares have changed.'),
  fact('The many small articles may be needed so that buyers of the large ones stay.', 'The many small articles can be dropped without any effect on the large ones.', 'A shop without screws may lose the buyers of its drills.'),
  fact('Very large groups such as “others” should be split before they are ranked.', 'Very large groups such as “others” should be ranked first and cured as one.', 'A group of unlike things has no common cause.'),
];
const uses = factTemplate({ id: 'K05.true-of-the-80-20-rule', conceptId: 'c7', difficulty: 'medium', about: 'the use of the 80:20 rule', facts: USES, hints: ['The rule shows where to look. It does not decide.'] });

export const wordTemplates: Template[] = [views, dimensions, stages, rivals, sixCs, praiseStep, tf, lacking, remedies, uses, twoViews, growth, fails, round].map((t) => twoMarks(t as Template));
