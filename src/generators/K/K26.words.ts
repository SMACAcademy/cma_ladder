/** K26 word templates: what benchmarking is (c1), kinds of partners (c2), measures (c3), the five stages (c4), gaps and what follows (c5, c6), difficulties, trust and law (c7). */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, type Fact, type Scene } from '../C/costing.shared';
import { twoMarks } from './K22.shared';

const terms = matchTemplate({
  id: 'K26.match-the-term',
  conceptId: 'c1',
  difficulty: 'easy',
  intro: 'Match each term with its meaning.',
  heads: ['Term', 'Meaning'],
  pairs: [
    ['Benchmark', 'The best level reached by somebody, used as a yardstick'],
    ['Best practice', 'The way of working that leads to the best result'],
    ['Performance gap', 'The distance between the firm and its yardstick'],
    ['Baseline', 'The firm’s own performance, measured before anything is changed'],
    ['Benchmarking partner', 'The firm or department from which one learns'],
    ['Benchmarking protocol', 'What the partners agree on: questions, visits, secrecy'],
    ['Reverse engineering', 'Taking a rival’s product apart to see how it is made'],
    ['Primary data', 'Figures taken directly from the partner'],
    ['Secondary data', 'Figures from reports, journals and websites'],
    ['Process map', 'A drawing of all steps of a piece of work'],
    ['Paper goal', 'A figure that people try to reach for its own sake'],
    ['Site visit', 'A look at the partner’s work where it is done'],
  ],
  hints: ['Begin with the pair that you are sure of.'],
});

type Kind = 'product' | 'inside' | 'rival' | 'other';
const kinds = classifyTemplate<Kind>({
  id: 'K26.kind-of-benchmarking',
  conceptId: 'c2',
  difficulty: 'easy',
  cats: {
    product: { label: 'Product benchmarking (reverse engineering)', means: 'It takes a rival’s product apart and looks at its parts and features.' },
    inside: { label: 'Internal benchmarking', means: 'It compares departments, branches or works of one firm.' },
    rival: { label: 'Competitive benchmarking', means: 'It sets the work or the results of the firm beside those of a direct rival.' },
    other: { label: 'Best-in-class benchmarking outside the trade', means: 'It learns a process from a firm of another trade that is known for it.' },
  },
  ask: 'Which kind of benchmarking is this?',
  hints: ['With whom does the firm compare itself? Does it look at a thing or at the work?'],
  items: [
    item('A maker of irons buys four irons of other makers, opens them and counts the parts.', 'product', 'rival', 'The thing itself is studied, and not the work of the other makers.'),
    item('A shoe firm cuts a rival’s shoe in two to see how the sole is fixed.', 'product', 'rival', 'What is learned stands in the shoe, not in the rival’s works.'),
    item('Engineers weigh each part of a rival’s ceiling fan and work out what it may cost.', 'product', 'rival', 'The fan is taken apart, part by part.'),
    item('A bank compares how long a loan takes in each of its own twelve branches.', 'inside', 'rival', 'All branches belong to the same bank.'),
    item('A hotel group looks for the hotel of its own that uses the least water for a guest.', 'inside', 'other', 'The yardstick is found within the group.'),
    item('The cement works in the south of a firm learns kiln repair from the one in the north.', 'inside', 'other', 'Both works have the same owner.'),
    item('A bus company compares its fuel for a kilometre with that of its two rivals on the same roads.', 'rival', 'other', 'The others fight for the same passengers.'),
    item('A maker of paint compares its delivery time with that of the leading maker of paint.', 'rival', 'product', 'The work of a direct rival is the yardstick.'),
    item('A mobile phone shop sends visitors to rival shops to see how long customers wait.', 'rival', 'other', 'Rivals are watched at their work.'),
    item('A hospital studies how an airline checks a plane before take-off, to make its operations safer.', 'other', 'rival', 'The airline works in another trade but is known for its checks.'),
    item('A maker of furniture visits a firm that sends out flowers, to learn how fragile goods are packed in a hurry.', 'other', 'rival', 'The two firms sell to different customers. Only the process is alike.'),
    item('A tax office learns from a cinema chain how to give out places in a queue by phone.', 'other', 'inside', 'The process is known best in a trade that has nothing to do with taxes.'),
    item('A steel firm asks a mail-order house how it finds the right part among 60,000 in a store.', 'other', 'rival', 'The mail-order house is no rival. It is known for this one process.'),
  ],
});

type Stage = 'plan' | 'data' | 'analysis' | 'act' | 'watch';
const stages = classifyTemplate<Stage>({
  id: 'K26.stage-of-the-process',
  conceptId: 'c4',
  difficulty: 'easy',
  cats: {
    plan: { label: 'Planning', means: 'It chooses the process, the measures, the team and the kind of partner.' },
    data: { label: 'Collecting data', means: 'It agrees on the rules with the partner and gathers figures and answers.' },
    analysis: { label: 'Analysis', means: 'It makes the figures comparable, finds the gap and looks for its causes.' },
    act: { label: 'Implementation', means: 'It decides what can be done here, plans it and changes the work.' },
    watch: { label: 'Monitoring and review', means: 'It measures the results, keeps the lessons and renews the benchmark.' },
  },
  ask: 'In a benchmarking study, to which stage does this step belong?',
  hints: ['Is it before the visit, during it, over the figures, in the works, or after the change?'],
  items: [
    item('The firm decides to look at its returns desk, as complaints are highest there.', 'plan', 'analysis', 'First of all one has to choose what to study.'),
    item('Two packers and a clerk who know the work are named as the team.', 'plan', 'act', 'The team is set up before anybody asks a partner.'),
    item('The team settles that “minutes for a return” will be the measure.', 'plan', 'data', 'The measure must be fixed before figures are gathered.'),
    item('The team draws a map of its own steps before it looks at others.', 'plan', 'analysis', 'A firm has to know its own process first.'),
    item('Partner and firm sign what may be asked and who may see the answers.', 'data', 'plan', 'The protocol opens the work with the partner.'),
    item('A list of questions goes to the partner two weeks before the visit.', 'data', 'plan', 'The questions gather the facts.'),
    item('The team watches a morning’s work in the partner’s warehouse.', 'data', 'analysis', 'Seeing the work is a way of gathering facts.'),
    item('Figures of the partner are worked out again by the firm’s own rules.', 'analysis', 'data', 'Without it the gap would mean little.'),
    item('The team asks why the partner needs only six minutes.', 'analysis', 'data', 'It looks for the cause behind the gap.'),
    item('A gap of 40% is split into pay, volume and way of working.', 'analysis', 'act', 'Only then is it clear what can be learned.'),
    item('The new way of working is fitted to the firm’s small rooms and tried out on one shift.', 'act', 'analysis', 'A practice is adapted, and then brought in.'),
    item('Staff are trained, and a date is set for the change.', 'act', 'plan', 'This is the plan of action being carried out.'),
    item('Half a year later the minutes are measured again and compared with the aim.', 'watch', 'analysis', 'It shows whether the change has worked.'),
    item('The lessons of the study are written down for other departments.', 'watch', 'data', 'What was learned is kept for later studies.'),
    item('After two years the firm asks whether its partner is still the best.', 'watch', 'plan', 'A benchmark grows old and has to be renewed.'),
  ],
});

const IDEA: Fact[] = [
  fact('Benchmarking measures one’s own work against the best that can be found.', 'Benchmarking measures one’s own work against the average of the trade.', 'An average shows what is usual. The best shows what is possible.'),
  fact('Benchmarking asks how the better one works, and not only how far ahead it is.', 'Benchmarking ends when it is known how far ahead the better one is.', 'The figure shows the gap. Only the way of working behind it can be learned.'),
  fact('A benchmarking partner may belong to quite another trade.', 'A benchmarking partner has to belong to the same trade.', 'Many processes, such as billing or packing, are found in most firms.'),
  fact('Benchmarking is repeated from time to time.', 'Benchmarking is done once and for all.', 'The best firm of today goes on improving, or another one overtakes it.'),
  fact('Benchmarking can be used for costs, for time and for quality.', 'Benchmarking can be used for costs only.', 'Minutes for a claim or faults in 1,000 parts are as good a measure as rupees.'),
  fact('A department of the same firm can be the yardstick.', 'The yardstick always has to come from outside the firm.', 'If one branch does something best, the others can learn from it at little cost.'),
  fact('Benchmarking helps against the belief that the old way must be the best one.', 'Benchmarking proves that the old way of a firm is the best one.', 'Somebody else already works in another way, and it can be seen to work.'),
  fact('A budget looks at the firm’s own plan, and benchmarking looks at somebody better.', 'A budget and a benchmark are the same thing.', 'A budget can be kept while the whole firm works in an old way.'),
  fact('Benchmarking needs a look at one’s own process first.', 'Benchmarking starts with a visit to the partner, and one’s own process comes later.', 'Who does not know their own steps can neither ask nor compare.'),
  fact('A practice taken from a partner has to be fitted to the firm.', 'A practice taken from a partner should be copied without any change.', 'Rooms, customers, people and size are not the same.'),
  fact('Services and offices can be benchmarked as well as factories.', 'Only factories can be benchmarked, as services cannot be measured.', 'Waiting time, errors and cost of a case can be measured in any office.'),
  fact('A visit to a benchmarking partner rests on its consent and on open rules.', 'Benchmarking means finding out a rival’s secrets without its knowledge.', 'That would be spying. Partners agree on what is asked and shown.'),
];
const idea = factTemplate({ id: 'K26.true-of-benchmarking', conceptId: 'c1', difficulty: 'easy', about: 'benchmarking', facts: IDEA, hints: ['Think of the yardstick, and of what is learned from it.'] });

const STUDY: Fact[] = [
  fact('In a benchmarking study, the firm’s own process is mapped and measured before a partner is visited.', 'In a benchmarking study, the firm’s own process is mapped and measured after the visit to the partner.', 'Without a baseline nobody knows what to ask, and later nobody can show a gain.'),
  fact('The measures of a benchmarking study are fixed in the planning stage.', 'The measures of a benchmarking study are fixed when the data have come in.', 'If they are chosen later, one is tempted to pick those that look good.'),
  fact('A benchmarking protocol is agreed before the partners show each other figures.', 'A benchmarking protocol is drawn up when a study has ended.', 'It says what may be asked and who may see the answers.'),
  fact('Figures of a benchmarking partner are put on one footing before the gap is worked out.', 'Figures of a benchmarking partner can be compared as they come in.', 'The partner may count other costs, or have another mix of cases.'),
  fact('The causes of a gap are looked for in the analysis stage.', 'The causes of a gap are looked for after the new way of working has been brought in.', 'Who changes the work without knowing the cause may change the wrong thing.'),
  fact('A new practice is fitted to the firm and tried out before it is brought in everywhere.', 'A new practice is brought in everywhere at once, just as the partner has it.', 'A small trial shows what does not fit, at little cost.'),
  fact('Monitoring compares the results with the baseline and with the aim.', 'Monitoring compares the results with the hopes of the team only.', 'The baseline shows the gain, and the aim shows what is still missing.'),
  fact('After the last stage of benchmarking, the study of a process may begin anew.', 'After the last stage of benchmarking, a process needs no further study.', 'Partners improve and new leaders come up, so the benchmark grows old.'),
  fact('Published reports can help to find a partner before anybody is asked.', 'A partner can be found only by asking all firms of the trade.', 'Reports, prizes and journals show who is known for a process.'),
  fact('People whose work will change belong in the team from the planning stage on.', 'People whose work will change are told of the study when the new way begins.', 'They know the process and will have to carry the change.'),
  fact('What a benchmarking study has taught is written down for other departments.', 'What a benchmarking study has taught should stay within the team.', 'The next study can then begin where this one has ended.'),
  fact('Money and time for the change are settled in the implementation stage.', 'Money and time for the change need no thought, since the partner has shown the way.', 'Training, machines and a trial cost something in the firm that learns.'),
];
const studyTf = tfTemplate({ id: 'K26.tf-stages-of-a-study', conceptId: 'c4', difficulty: 'medium', facts: STUDY, hints: ['Think of the order: plan, collect, analyse, carry out, watch.'] });

const scene = (stem: string, right: string, why: string, ...wrong: readonly (readonly [string, string, string])[]): Scene =>
  ({ stem, correct: right, why, wrong: wrong.map(([t, m, w], i) => (i === 0 ? err(t, m, w, true) : err(t, m, w))) });

const PARTNERS: Scene[] = [
  scene('A chain of 40 chemists’ shops has never compared its own shops. It knows that some lose far more expired medicine than others. It has little money for a study.', 'The best of its own shops', 'It costs little, the figures are at hand and nobody has to be asked. Something can be learned at once.',
    ['The leading chain of chemists in the world', 'Began at the far end.', 'The study would be dear, while easy lessons lie in the next street.'], ['A direct rival in the same town', 'Expected help from a rival.', 'A rival has no reason to show how it works.'], ['A firm that makes medicine', 'Looked at the goods and not at the process.', 'It makes medicine and does not keep shops.']),
  scene('An airline is already the quickest of its trade in turning a plane round. It wants to become much quicker still.', 'A motor racing team that changes four wheels in seconds', 'In its own trade nobody is ahead. A team of another trade masters quick work around a standing vehicle.',
    ['The second quickest airline', 'Stayed within the trade.', 'It is slower, so it has little to teach here.'], ['The average of all airlines', 'Took what is usual for what is possible.', 'The firm is far better than the average already.'], ['Its own slowest airport', 'Turned the comparison round.', 'The slowest place could learn, but not teach.']),
  scene('A maker of pressure cookers sees that a rival’s cooker sells at a lower price. It wants to know whether the design is the reason.', 'The rival’s cooker, bought in a shop and taken apart', 'The answer lies in the parts, and the cooker can be bought by anybody.',
    ['The rival’s cost accountant', 'Asked for what a rival must not give.', 'Costs are secret, and asking for them could break the law.'], ['A firm known for quick deliveries', 'Chose a partner for another question.', 'Deliveries do not explain a design.'], ['The best of its own works', 'Looked inside for an answer that lies outside.', 'All its works make the same design.']),
  scene('Two hospitals of one town compete for patients. One of them wants to shorten the time in which a bill is ready when a patient leaves.', 'A hotel group known for quick bills', 'The process is the same: many small items on one bill, and a guest who waits. The hotel is no rival.',
    ['The other hospital of the town', 'Expected help from a rival.', 'It competes for the same patients and will hardly open its books.'], ['A firm that makes hospital beds', 'Looked at the trade and not at the process.', 'It writes a few large bills, and nobody waits for them at the desk.'], ['The ward with the shortest stay', 'Chose a partner for another question.', 'A short stay does not make a bill quick.']),
  scene('A dairy group has nine works with the same machines. In one of them cleaning takes half the time of the others.', 'Its own quickest works', 'Machines and rules are the same, so the difference must lie in the way of working. This can be passed on.',
    ['A dairy abroad with other machines', 'Went far for what is near.', 'Other machines would blur the comparison.'], ['The average of the nine works', 'Took the average for the best.', 'An average asks for less than what is possible, and it tells nobody how to clean.'], ['A firm that sells soap', 'Mixed up supplier and partner.', 'It knows its soap, but not the work in a dairy.']),
  scene('A mail-order house fears that a young rival delivers more reliably. It needs to know where it stands in the eyes of customers.', 'The young rival, through test orders and published figures', 'The question is about the place in the market. Test orders show it without asking for secrets.',
    ['Its own warehouse of ten years ago', 'Compared the firm with its past.', 'It may have improved, and the rival even more.'], ['A bank with short queues', 'Chose a partner of another trade for a question on this market.', 'Customers do not choose between a bank and a mail-order house.'], ['Its best own branch', 'Looked inside.', 'It would not show what the rival does better.']),
  scene('A city wants to answer calls about broken street lamps faster. No other city near it does better.', 'The call centre of an insurance firm that is known for quick help', 'Taking a report, sorting it and sending somebody out is the same process. The best one may work in another trade.',
    ['A city near it', 'Stayed within the trade.', 'The case says that none of them does better.'], ['A maker of lamps', 'Looked at the thing and not at the process.', 'The delay arises between the call and the van.'], ['The street with the fewest broken lamps', 'Chose another measure.', 'Few lamps break there. This says nothing of the time for an answer.']),
  scene('A sugar mill loses steam. All mills of its group are of the same age and equally bad.', 'A paper mill known for its use of steam', 'Steam is made and used in both. Within the group nobody can teach it.',
    ['The best mill of its own group', 'Looked inside, where nobody is good.', 'The case says that all of them are equally bad.'], ['A sweet maker that buys the sugar', 'Took a customer for a partner.', 'It knows sugar, but uses little steam.'], ['Last year’s figures of the mill', 'Compared the mill with its past.', 'It would only confirm the old way.']),
  scene('A bus company of a state and that of the next state do not serve the same roads. The next one has far fewer breakdowns, with the same buses.', 'The bus company of the next state', 'It does the same work with the same buses, and it is no rival. So it may well open its workshop.',
    ['The maker of the buses', 'Mixed up supplier and partner.', 'Both have the same buses. The difference lies in the care for them.'], ['A private bus firm on the same roads', 'Expected help from a rival.', 'It fights for the same passengers.'], ['The depot of its own with the newest buses', 'Mixed up age and care.', 'New buses break down less, whoever cares for them.']),
  scene('A bank asks why its new branches lose customers after the first year. Some of its old branches hardly lose any.', 'Its own old branches with loyal customers', 'The same bank with the same accounts does it better elsewhere. What do people there do after the first year?',
    ['A bank in another country', 'Went far for what is near.', 'Other laws and other customers make the comparison weak.'], ['A direct rival', 'Expected help from a rival.', 'A rival has no reason to show how it keeps its customers.'], ['The new branch with the most new customers', 'Chose another measure.', 'Winning customers is not the same as keeping them.']),
  scene('A school kitchen cooks 900 meals and throws away a fifth of them. It wants to waste less.', 'A canteen of a factory that throws away hardly anything', 'It also cooks for many people at a fixed hour, and it has solved this problem.',
    ['The best restaurant of the town', 'Took fame for the right skill.', 'It cooks single dishes to order. Its problem is another one.'], ['A school with a small kitchen that buys its meals', 'Chose a partner that does not do the work.', 'It does not cook, so it cannot show how to plan the amounts.'], ['A maker of kitchen machines', 'Mixed up supplier and partner.', 'Waste arises here from cooking too much, not from old machines.']),
  scene('A maker of tents wants to learn how the leading maker of tents runs its sewing room. It knows no one there.', 'A maker of school bags with an excellent sewing room', 'It sews strong cloth in small lots and is no rival. The visit can be agreed openly.',
    ['A worker of the leading firm, met in private', 'Took spying for benchmarking.', 'Benchmarking rests on open rules. Secrets of a rival are not to be bought.'], ['The price list of the leading firm', 'Took a price for a process.', 'It does not show how anybody sews.'], ['A dealer who sells both tents', 'Asked somebody who does not sew.', 'The dealer knows customers, but not the sewing room.']),
];
const partners = sceneTemplate({ id: 'K26.where-to-look-for-a-partner', conceptId: 'c2', difficulty: 'medium', scenes: PARTNERS.map((x) => ({ ...x, stem: `${x.stem} Which yardstick suits best?` })), hints: ['Who does this very thing better, and has no reason to hide it?'] });

const MEASURE: Scene[] = [
  scene('A repair service wants to learn how others get machines running again quickly.', 'Hours from the customer’s call until the machine runs', 'It covers the whole wait, whoever causes it. Customers feel just this.',
    ['Hours that a mechanic spends at the machine itself', 'Measured one step only.', 'A quick repair helps little if the part arrives after four days.'], ['Number of mechanics', 'Measured what goes in, not what comes out.', 'Many mechanics may still be slow.'], ['Sales of the repair service', 'Chose a figure with too many causes.', 'Sales move with prices and with the number of machines sold.']),
  scene('Two warehouses are to be compared on the cost of packing. One sends out many small orders, the other few large ones.', 'Packing cost of an order line', 'Work follows the lines that have to be picked. So both can be compared.',
    ['Packing cost as a percentage of sales', 'Took a base that follows prices.', 'Dear goods would make a slow warehouse look good.'], ['Total packing cost of the month', 'Compared totals.', 'The totals follow the amount of work.'], ['Packing cost of an order', 'Forgot that the orders differ.', 'An order with thirty lines is more work than one with two.']),
  scene('A help desk is measured by calls answered in an hour. Since then many customers call two or three times.', 'Share of problems that are solved at the first call', 'It rewards what the customer wants. Short calls that solve nothing no longer look good.',
    ['Number of calls that one person answers in a day', 'Repeated the same mistake with another figure.', 'Each second call would count as good work again.'], ['Length of the longest call', 'Measured a single case.', 'One hard case says nothing of the whole desk.'], ['Number of telephones', 'Measured the equipment.', 'It does not show how anybody works.']),
  scene('Hospitals of very different size want to compare how well they use their operating rooms.', 'Hours in use as a share of the hours open', 'A share does not depend on the size. It shows how much time is lost.',
    ['Number of operations carried out in a year', 'Compared totals.', 'A large hospital has more of them, well run or not.'], ['Cost of all operating rooms', 'Compared totals.', 'It follows the size as well.'], ['Operations of the best surgeon', 'Measured one person.', 'The use of the rooms depends on plans, cleaning and many people.']),
  scene('A paint maker wants to compare the waste of its works with a partner that makes larger tins.', 'Litres lost out of 1,000 litres mixed', 'It leaves the size of the tins out and shows what is lost of the same amount.',
    ['Tins of paint thrown away in a month', 'Counted unlike things.', 'A tin of the partner holds more, and its output differs.'], ['Money spent on cleaning', 'Took a cost that is only near the matter.', 'A clean works may still lose much paint.'], ['Tins sold in a month', 'Measured the output.', 'It does not show what was lost on the way.']),
  scene('A bank wants to compare the work of its loan desks. Some desks have many small loans, others a few large ones.', 'Minutes for a loan, shown apart for small and large loans', 'Large loans need more work. With two groups, like is compared with like.',
    ['Rupees lent for each employee', 'Took a base that follows the size of loans.', 'One large loan would outweigh a hundred small ones.'], ['Average minutes for a loan, over all loans of a desk', 'Forgot the mix.', 'A desk with many small loans would always look quick.'], ['Loans still open', 'Measured the past.', 'It shows what was lent in many years.']),
  scene('A bus firm wants to learn from others how to keep to the timetable.', 'Share of buses that arrive within five minutes of the plan', 'It is clear, does not depend on the size and is what passengers care about.',
    ['Average speed', 'Measured something else.', 'A quick bus that leaves too early is not on time either.'], ['Minutes of delay of the worst bus of the whole year', 'Measured a single case.', 'A landslide would decide the comparison.'], ['Number of complaints', 'Chose a figure with other causes.', 'Many people never complain, and others complain about seats.']),
  scene('Two foundries want to compare their use of power. One runs an old furnace, the other a new one. Both melt the same iron.', 'Units of power for a tonne of good castings', 'It counts only what can be sold. So power for castings that fail is seen too.',
    ['Units of power for a tonne of iron melted', 'Left out what fails after the melt.', 'A foundry with many faulty castings would look as good as the other.'], ['Power bill of the month', 'Mixed use with price and volume.', 'The tariffs and the output differ.'], ['Age of the furnace', 'Took a cause for a measure.', 'It may explain the gap, but it does not measure it.']),
  scene('A hotel chain compares the cleaning of rooms in its houses. Some guests stay one night, others two weeks.', 'Minutes for a departure, and minutes for a day of stay', 'A room is cleaned fully when a guest leaves, and lightly on other days. Two figures keep the mix out.',
    ['Number of rooms that each person cleans in a day', 'Forgot the mix.', 'A house with long stays has much light work and would look better.'], ['Cost of cleaning in a year', 'Compared totals.', 'It follows the size of the house and the pay of the town.'], ['Number of guests', 'Measured the business and not the work.', 'Two guests may share one room.']),
  scene('A sales office is to learn from a partner how to get paid sooner.', 'Days from the invoice until the money arrives', 'It shows the very thing that is to change, and can be worked out in any firm.',
    ['Reminders sent in a month', 'Measured effort, not effect.', 'Many reminders may be a sign of bad invoices.'], ['Total sum owed by customers at the year’s end', 'Compared totals.', 'It grows with sales, even if everybody pays on time.'], ['Bad debts of the largest customer', 'Measured a single case.', 'One failure says little about the office.']),
  scene('A printing works compares its set-up of machines with a partner. Its people soon learn that a short set-up is praised.', 'Minutes from the last good sheet of one job to the first good sheet of the next', 'The end is the first good sheet. So nobody can shorten the time by starting badly.',
    ['Minutes from the end of one job until the machine starts again', 'Left a gap in the measure.', 'It could start early and print waste for half an hour.'], ['Number of set-ups in a week', 'Measured how often and not how long.', 'It depends on the size of the orders.'], ['Cost of the machine', 'Measured the equipment.', 'It does not show how a set-up is done.']),
  scene('Two colleges want to compare the cost of teaching. One has many evening students who take half the courses.', 'Cost of a course hour taught to a student', 'It counts the teaching that was really given, for full and half students alike.',
    ['Yearly cost for each student on the list', 'Counted unlike students as one.', 'A student with half the courses needs half the teaching.'], ['Cost of all teachers', 'Compared totals.', 'It follows the size of the college.'], ['Marks of the best student', 'Measured something else.', 'It says nothing of the cost.']),
];
const measures = sceneTemplate({ id: 'K26.which-measure-to-compare', conceptId: 'c3', difficulty: 'medium', scenes: MEASURE.map((x) => ({ ...x, stem: `${x.stem} Which measure suits best?` })), hints: ['Does the figure follow the work? Can it be made to look good without better work?'] });

type Trouble = 'paper' | 'copy' | 'lead' | 'fear' | 'scope';
const troubles = classifyTemplate<Trouble>({
  id: 'K26.what-went-wrong',
  conceptId: 'c7',
  difficulty: 'medium',
  cats: {
    paper: { label: 'A paper goal', means: 'People chase the figure and forget the process behind it.' },
    copy: { label: 'Copy and paste', means: 'A practice is taken over without fitting it to the firm.' },
    lead: { label: 'No support from the top', means: 'Managers leave the study alone and give neither time nor money.' },
    fear: { label: 'Resistance of the staff', means: 'People were not told why, fear for their jobs and hold back.' },
    scope: { label: 'The wrong object', means: 'Time goes into a process that hardly matters.' },
  },
  ask: 'What went wrong in this benchmarking study?',
  hints: ['Ask who failed: those who chose, those who led, those who worked, or those who copied?'],
  items: [
    item('The partner answers a letter in one day. Now this firm does so too, with replies that say only “We are looking into it”.', 'paper', 'copy', 'The figure is reached, and no customer is better served.'),
    item('A works reached the partner’s stock of three days on 31 March, by sending goods to a rented hall.', 'paper', 'scope', 'The figure is met on one day. Nothing in the works has changed.'),
    item('Nurses note a patient as “seen” when they pass the bed, as the waiting time is to be like that of the best hospital.', 'paper', 'fear', 'The note has become the goal in place of the care.'),
    item('A small works took over the planning software of a partner with 4,000 people. It needs three clerks to feed it.', 'copy', 'scope', 'What suits a large partner does not suit a small works.'),
    item('A bank in villages closed its counters at noon, since its partner in the capital does. Its customers come in the afternoon.', 'copy', 'paper', 'Nobody asked whether the customers are the same.'),
    item('A maker of glass uses the partner’s conveyor, which was built for tins. Every tenth glass breaks.', 'copy', 'lead', 'The practice was not fitted to the goods.'),
    item('The team asked three times for two free days a week. The director replied that benchmarking must not cost anything.', 'lead', 'fear', 'Without time and money no study can succeed.'),
    item('The report has been lying on the desk of the board for a year. No one has read it.', 'lead', 'scope', 'Those who have to decide have not taken part.'),
    item('Each manager sent a trainee to the meetings, and nobody there could decide anything.', 'lead', 'fear', 'The managers have handed the matter down.'),
    item('Drivers heard from the newspaper that their depot was being compared. They now leave their time sheets blank.', 'fear', 'lead', 'Nobody had told them what the figures are for.'),
    item('In the store it is said that the study is there to find out who can be sent home. The answers to all questions are vague.', 'fear', 'paper', 'People protect themselves, and the facts stay hidden.'),
    item('Clerks go back to the old forms as soon as the team has left the room. Nobody ever asked for their view.', 'fear', 'copy', 'Those who do the work were not won over.'),
    item('For eight months a team studied how the best firms order office pens. The firm spends ₹ 9,000 a year on them.', 'scope', 'lead', 'Even a perfect result would hardly be felt.'),
    item('A firm loses customers through late deliveries. Its first study deals with the layout of the canteen.', 'scope', 'copy', 'The process that hurts most was not chosen.'),
    item('A maker of medicine compared its car park with six others, while one lot in eight failed the final test.', 'scope', 'paper', 'The costly weakness lies elsewhere.'),
  ],
});

const GAP: Fact[] = [
  fact('A negative gap means that the firm does worse than its yardstick.', 'A negative gap means that the firm’s figure is lower than that of its yardstick.', 'For costs and waiting times, a lower figure is the better one.'),
  fact('A gap of zero is a reason to look for ways to get ahead.', 'A gap of zero shows that there is nothing left to improve.', 'Both may be far from what is possible, and the partner will not stand still.'),
  fact('A part of a gap may come from the kind of cases and not from the work.', 'Every gap comes from the way of working.', 'Who gets the harder cases needs more time, even if the work is done equally well.'),
  fact('A gap in cost can come from pay in the place where the partner works.', 'A gap in cost proves that the partner works in a better way.', 'The same minutes cost less in a small town.'),
  fact('A target can lie between today’s figure and that of the partner.', 'The target must always be the partner’s figure.', 'Size, place and customers may keep a part of the gap open.'),
  fact('If the partner improves, a gap can grow although the firm improves too.', 'As long as the firm improves, the gap to its partner shrinks.', 'It shrinks only if the firm improves faster.'),
  fact('With a positive gap, the firm may be the one from which others learn.', 'With a positive gap, the firm has chosen the wrong measure.', 'It does better at this process. Another partner may still be better.'),
  fact('Two firms can have the same cost for a case and quite different ways of working.', 'Two firms with the same cost for a case must work in the same way.', 'One may be quick with dear people, the other slow with cheap ones.'),
  fact('A cost at another firm says little until it is known what it includes.', 'A cost at another firm can be compared as soon as it is known.', 'One firm may count rent, postage or errors, and the other may not.'),
  fact('A gap in minutes is often easier to explain than a gap in rupees.', 'A gap in rupees is always easier to explain than a gap in minutes.', 'Minutes are free of pay and prices, which differ from place to place.'),
  fact('The largest gap in per cent need not be the most urgent one.', 'The largest gap in per cent is always the most urgent one.', 'A gap of 10% in a large cost can weigh more than one of 60% in a small cost.'),
  fact('A partner may be behind in one process and far ahead in another.', 'A firm that leads in one process is the best partner for all others.', 'So a partner is chosen for one process, and not for its fame.'),
];
const gaps = statementsTemplate({ id: 'K26.three-statements-gap', conceptId: 'c5', difficulty: 'complex', about: 'the gap between a firm and its yardstick', facts: GAP, hints: ['Better or worse is not the same as higher or lower.'] });

const RULES: Fact[] = [
  fact('Rivals must not use benchmarking to exchange the prices that they plan to ask.', 'Rivals may exchange the prices that they plan to ask if they call it benchmarking.', 'This can lead to an agreement on prices. The Competition Act, 2002 forbids such agreements, as it stands in December 2026.'),
  fact('What a partner tells is used only for the study, unless the partner agrees to more.', 'What a partner tells may be passed on to anybody after the study.', 'Partners rely on secrecy. Without it nobody will open the door again.'),
  fact('One should ask a partner only for what one is ready to show as well.', 'One should ask a partner for everything and show nothing.', 'It is an exchange. Both sides want to learn something.'),
  fact('Managers have to stand behind the study with time and money.', 'A good study needs neither the time nor the money of managers.', 'Changes cross departments, and only managers can decide on them.'),
  fact('Staff should know why the comparison is made before it begins.', 'Staff should hear of the comparison only when the results are known.', 'Who fears for the job gives poor figures and blocks the change.'),
  fact('The people who do the work belong in the team.', 'The team should be made up of people who do not know the work.', 'They know the steps, and they will have to live with the change.'),
  fact('A short list of measures is better than a long one.', 'The more measures are compared, the better is the study.', 'With sixty figures, nobody sees the three that matter.'),
  fact('A first study should deal with a process that matters to customers or costs much.', 'A first study should deal with a process that nobody cares about, so that nothing can go wrong.', 'Benchmarking takes time and money. The gain has to be worth it.'),
  fact('Questions should reach the partner before the visit.', 'Questions should be kept secret until the visit.', 'The partner can prepare figures, and no time is lost on the day.'),
  fact('Published figures are cheap, but they seldom tell how the work is done.', 'Published figures show how the work is done.', 'They help to find a partner. The way of working is seen on a visit.'),
  fact('A bonus tied to the benchmark can spoil the figures.', 'A bonus tied to the benchmark makes the figures more honest.', 'People then look for ways to reach the number, with or without better work.'),
  fact('A test purchase in a rival’s shop is open to any customer and is a fair way to compare.', 'A test purchase in a rival’s shop is spying.', 'It shows only what every customer may see.'),
];
const rules = factTemplate({ id: 'K26.true-of-partners-and-people', conceptId: 'c7', difficulty: 'medium', about: 'partners, people and rules in benchmarking', facts: RULES, hints: ['What keeps trust, and what keeps to the law?'] });
const rulesThree = statementsTemplate({ id: 'K26.three-statements-conditions', conceptId: 'c7', difficulty: 'complex', about: 'how to run a benchmarking study', facts: RULES, hints: ['What keeps trust, and what keeps to the law?'] });

const NEXT: Scene[] = [
  scene('A firm needs 30 minutes for a claim, its partner 18. The partner checks only claims above ₹ 5,000, and its losses through wrong claims have not grown. In the firm four claims out of five are below this sum.', 'Try the rule on a part of the small claims, and watch the losses', 'The cause is known and can be copied. A trial shows whether the firm’s customers are as honest as those of the partner.',
    ['Ask each clerk to work 40% faster', 'Set the figure as the goal and forgot the cause.', 'The case gives another cause: the partner checks less often.'], ['Leave everything as it is, since a check of each claim can never be wrong', 'Held on to the old way.', 'The partner’s losses show that most of these checks bring nothing.'], ['Stop all checks from tomorrow', 'Went further than the partner.', 'The partner still checks the large claims.']),
  scene('A bakery pays ₹ 9 for energy for a tray of bread, its partner ₹ 6. Both use the same oven and the same energy for a tray. The partner’s state sells power at a lower price.', 'Drop this gap, and look for another process to compare', 'The whole gap comes from the tariff. The bakery has nothing to learn from the way in which the partner bakes.',
    ['Send the bakers to the partner for a week', 'Looked for a better way of working where there is none.', 'Both need the same energy for a tray.'], ['Bake at a lower heat until ₹ 6 is reached', 'Made the figure a paper goal.', 'The bread would suffer for a figure that depends on the tariff.'], ['Demand ₹ 6 from the bakery in next year’s budget', 'Asked for what cannot be done.', 'No baker can change the tariff of the state.']),
  scene('A dispatch office is level with its partner at 12 errors in 1,000 parcels. In another trade, firms that send out medicine reach fewer than one.', 'Take a firm that sends out medicine as the next partner', 'A gap of zero does not mean that the work is good. Somebody else shows what is possible.',
    ['Close the study, as there is no gap left', 'Took a zero gap for the end of the road.', 'Twelve errors in 1,000 still annoy customers each day.'], ['Look for a weaker partner to show the staff how good they are', 'Turned the comparison round.', 'Nothing can be learned from someone who is worse.'], ['Set a target of zero errors at any price', 'Forgot the cost and the way.', 'A target without a way of reaching it helps nobody.']),
  scene('A small workshop gets spare parts to its customers in four days. A large partner does it in one day, from 60 stores all over the country. Customers of the workshop say that two days would do.', 'Learn how the partner works within its stores, and aim at two days', 'The 60 stores cannot be copied, but the quick work inside them can. And customers do not ask for more than two days.',
    ['Build 60 stores as well', 'Copied without a look at size.', 'The orders of a small workshop would never pay for them.'], ['Give up, as so large a firm can never be a yardstick for a workshop', 'Threw away the good with the unsuitable.', 'A part of the partner’s speed has nothing to do with size.'], ['Aim at one day, since a benchmark must be reached in full', 'Took the yardstick for the target.', 'The target has to suit the customers and the means of the workshop.']),
  scene('A firm closed half of its gap to the partner in a year. But the partner has improved too, and the gap is now as wide as before.', 'Measure the partner again each year, and aim at where it will be', 'The benchmark moves. A target from an old figure is out of date when it is reached.',
    ['Go back to the old way, as the effort was in vain', 'Read the gap and not the work.', 'The firm works better than a year ago. Without that, the gap would be wider still.'], ['Keep the old figure of the partner as the aim, so that the success can be seen', 'Kept an old yardstick for comfort.', 'Customers compare with what the partner does today.'], ['Ask the partner to stop improving', 'Asked for the impossible.', 'No firm waits for another.']),
  scene('The partner packs an order for ₹ 21, the firm for ₹ 34. The team learns that the partner’s customers send back one order in ten because of wrong goods. In the firm it is one in a hundred.', 'Add the cost of wrong orders to both figures before any change', 'The cheap way may be the dear one. Only the full cost of a right order can be compared.',
    ['Take over the partner’s way of packing at once', 'Looked at one figure only.', 'The errors may come with it.'], ['Allow more errors, since the firm is clearly too careful with its orders', 'Drew a conclusion without a sum.', 'First it must be known what an error costs.'], ['Send the report to the board with a gap of 38%', 'Passed on a figure that misleads.', 'The board would believe that the partner is better.']),
  scene('A bank wants to learn quick loans from a partner. The partner’s clerks may decide on loans up to ₹ 5 lakh by themselves. In the bank each loan goes to the head office.', 'Decide first whether branches may get such a right, and train them for it', 'The speed comes from the right to decide. Without it no new form will help.',
    ['Buy the forms and the software that the partner uses for its loans', 'Copied what is easy to see.', 'The papers would still wait at the head office.'], ['Tell the head office to read faster', 'Went round the cause.', 'The partner has no such step at all.'], ['Hire clerks from the partner', 'Hoped that people alone bring the practice along.', 'Here they would have no right to decide either.']),
  scene('A study shows that a works could save ₹ 4 lakh a year in the paint shop and ₹ 30 lakh in deliveries. In per cent, the gap in the paint shop is three times as large. There is one team.', 'Begin with the deliveries', 'The team should go where the most money can be saved. A large per cent of a small cost is still little.',
    ['Begin with the paint shop, where the gap is widest', 'Went by the per cent.', 'Its whole gap is worth ₹ 4 lakh.'], ['Do both at once with half the team each', 'Split a small team.', 'The large gain would come later for the sake of a small one.'], ['Begin with a third process that nobody has measured', 'Left the known gain lying.', 'First take what is known to bring ₹ 30 lakh.']),
  scene('The best partner for a study of stock wants the firm’s price list for next season in return. The two firms sell the same goods.', 'Refuse, and look for a partner that is no rival', 'Future prices must not pass between rivals. The law forbids agreements on prices, and such an exchange comes close to it.',
    ['Send the list, since the partner gives something as well', 'Took a fair exchange for a lawful one.', 'That both sides agree makes it worse.'], ['Send last season’s list and call it the new one', 'Answered with a lie.', 'Benchmarking rests on trust. This ends it.'], ['Accept, if both lists are marked as secret and kept in a safe', 'Took secrecy for permission.', 'Two rivals would still know each other’s prices.']),
  scene('After a visit to its partner, a works moved its machines into cells. Set-ups are quicker now, but the output has not changed. The foreman says that benchmarking does not work.', 'Find the slowest place in the works, and see whether it was touched at all', 'The change may have helped where no time was missing. Then the output has to stay as it is.',
    ['Move the machines back', 'Gave up a gain too soon.', 'Quicker set-ups remain a gain, for example in smaller lots.'], ['Visit another partner and take over its layout', 'Looked for the next thing to copy.', 'Without knowing the cause the result would be the same.'], ['Wait for a year, since each change needs some time to show its effect', 'Waited without a question.', 'If the slowest place was not touched, a year will not help.']),
  scene('A group compares its ten branches. The best one needs 11 minutes for a parcel, the others 14 to 19. The manager of the best branch fears that the lead, and with it a bonus, will be lost.', 'Pay a bonus for teaching others as well, and let the best branch show its way', 'The lead of one branch is worth more if ten have it. The bonus should reward this.',
    ['Order all other branches to need no more than 11 minutes from next week on', 'Set a figure without a way.', 'The others do not know yet how it is done.'], ['Publish the names of the slow branches', 'Used the comparison to shame people.', 'They would hide problems in place of solving them.'], ['Leave it, since each branch must find its own way', 'Gave up the gain of the comparison.', 'Nine branches would search for what is known already.']),
  scene('A firm spends ₹ 60 on an invoice, the best partner ₹ 15. Three quarters of the partner’s customers order by machine, and no invoice is typed. The firm’s customers are small shops that order by phone.', 'Win some shops for orders by app, and set a target by the share that joins', 'The practice depends on how customers order. So the target has to follow how many of them can be won.',
    ['Set ₹ 15 as the target for next year', 'Forgot that customers differ.', 'Most shops will go on using the phone next year.'], ['Refuse all orders by phone from now on', 'Copied without a look at customers.', 'Small shops would buy elsewhere.'], ['Drop this partner, since its customers are different from those of the firm', 'Threw away the lesson.', 'It shows what an order without typing can save.']),
];
const next = sceneTemplate({ id: 'K26.what-follows-from-the-gap', conceptId: 'c6', difficulty: 'complex', scenes: NEXT.map((x) => ({ ...x, stem: `${x.stem} What should be done next?` })), hints: ['What is the cause of the gap, and can it be copied here?'] });

const all: Template[] = [terms, kinds, stages, idea, studyTf, partners, measures, troubles, rules, gaps, rulesThree, next];
export const wordTemplates: Template[] = all.map(twoMarks);
