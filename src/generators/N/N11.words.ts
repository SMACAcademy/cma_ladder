/** N11 word templates: what a new estimate does to average and spread, what PERT takes for granted, paths that meet, promises, and scenes from firms with uncertain projects. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, type Fact, type Scene } from '../C/costing.shared';
import { twoMarks } from './N10.shared';

const changes = classifyTemplate({
  id: 'N11.what-a-new-estimate-changes',
  conceptId: 'c1',
  difficulty: 'easy',
  ask: 'What happens to the expected time and to the standard deviation of this activity?',
  hints: ['Expected time: (o + 4m + p) ÷ 6. Standard deviation: (p − o) ÷ 6.'],
  cats: {
    both: { label: 'Both rise', means: 'Both rise only if the weighted sum of the estimates and the distance of the extremes grow.' },
    mean: { label: 'Only the expected time rises', means: 'This needs a higher weighted sum with the same distance between the extremes.' },
    spread: { label: 'Only the standard deviation rises', means: 'This needs a greater distance between the extremes with the same weighted sum.' },
    none: { label: 'Both stay as they are', means: 'This needs the same weighted sum and the same distance between the extremes.' },
  },
  items: [
    item('An activity has the estimates 4, 7 and 10 days. The only supplier may go on strike, so the pessimistic time is raised to 16. The other two stay.', 'both', 'mean', 'The weighted sum grows by 6, and so does the distance of the extremes.'),
    item('The most likely time of laying a cable is raised from 8 to 10 days. The two extremes stay at 5 and 14.', 'mean', 'both', 'The most likely time does not enter into the standard deviation.'),
    item('For the test of a pump, the optimistic time falls by 2 days, and the pessimistic time rises by 2 days. The most likely time stays.', 'spread', 'none', 'The changes of the sum cancel out, but the extremes move apart by 4 days.'),
    item('The team works one day a week elsewhere. All three estimates of an activity are therefore raised by 3 days.', 'mean', 'both', 'The whole curve moves to later times without getting wider.'),
    item('After a trial run, the optimistic time falls by 4 days, the most likely time rises by 1 day, and the pessimistic time stays.', 'spread', 'mean', 'In the sum, −4 and 4 × 1 cancel out. The extremes are 4 days further apart.'),
    item('The wage of the fitters goes up. The estimates of their activity stay at 3, 5 and 13 days.', 'none', 'mean', 'Cost does not enter into the two formulas.'),
    item('A new machine is slower to set up but surer to run. The optimistic and the pessimistic time rise by 4 days each, and the most likely time falls by 2.', 'none', 'spread', 'In the sum, 4 + 4 and 4 × (−2) cancel out. The distance of the extremes is as before.'),
    item('The most likely time falls by 1 day, and the pessimistic time rises by 4 days. The optimistic time stays.', 'spread', 'both', 'In the sum, 4 × (−1) and 4 cancel out. The extremes are 4 days further apart.'),
    item('The activity before this one ends 5 days late. The three estimates of this activity stay.', 'none', 'mean', 'It starts later, but how long it takes is the same as before.'),
    item('Rain may come early this year. The optimistic and the pessimistic time of the earthwork rise by 3 days each. The most likely time stays.', 'mean', 'both', 'The sum grows by 6. Both extremes move by the same step, so their distance stays.'),
    item('Two experts disagree. The optimistic time falls by 1 day, the pessimistic time rises by 7 days, and the most likely time stays.', 'both', 'spread', 'The sum grows by 6, and the distance of the extremes by 8.'),
    item('The network is drawn again, and the activity now has 4 days of float. Its estimates stay at 6, 9 and 18 days.', 'none', 'spread', 'Float belongs to its place in the network and not to its own time.'),
    item('A permit may be refused at the first try. The most likely time rises by 2 days, and the pessimistic time by 10. The optimistic time stays.', 'both', 'mean', 'The sum grows by 18, and the distance of the extremes by 10.'),
  ],
});

const RULES: Fact[] = [
  fact('If all activities of a path have certain times, the path has a standard deviation of zero.', 'If all activities of a path have certain times, the path has a standard deviation of one.', 'Without any spread in the parts, there is none in the whole.'),
  fact('Four equal activities in a row stray twice as far as one of them.', 'Four equal activities in a row stray four times as far as one of them.', 'The variance is four times as large, and its root is taken last.'),
  fact('If the curve of an activity leans to one side, its expected time does not cut the chances into equal halves.', 'The expected time of an activity always cuts the chances into equal halves.', 'The point with equal chances on both sides is the median. In a leaning curve, average and median lie apart.'),
  fact('PERT takes a normal curve for the length of a path, as it is a sum of many times.', 'PERT takes a normal curve for each single activity.', 'For a single activity, a beta curve is assumed. A sum of many independent times comes near to the normal curve.'),
  fact('A date promised with a chance of 95% is still missed about once in twenty projects.', 'A date promised with a chance of 95% is never missed.', 'The other 5% are real cases too.'),
  fact('In the formula of the expected time, the weights 1, 4 and 1 are a convention.', 'In the formula of the expected time, the weights are measured anew for each activity.', 'They come from the beta curve that PERT assumes. No job has to follow it.'),
  fact('A chance worked out at the start should be worked out again at each review.', 'A chance worked out at the start holds until the end of the project.', 'Finished work has a known time and no spread. Both the average and the spread of the rest have changed.'),
  fact('PERT gives an average cost only if a cost for each day is added to it.', 'PERT gives the average cost of a project without any further figures.', 'It is a method for times. Money has to be brought in.'),
  fact('If one cause delays many activities, the true spread is larger than the one from added variances.', 'If one cause delays many activities, the true spread is smaller than the one from added variances.', 'Adding variances supposes that slow and fast work partly make up for each other. Under a common cause, they are slow together.'),
  fact('With few activities on a path, the normal curve is only a rough picture.', 'With few activities on a path, the normal curve fits best.', 'The curve appears when many independent times are added.'),
  fact('PERT can be used for a project that has never been done before.', 'PERT can be used only if the project has been done before.', 'That is what the three estimates are for: people who know the work can give them without records.'),
  fact('An estimator who always adds a private reserve makes the expected end too late.', 'An estimator who always adds a private reserve makes no difference to PERT.', 'The formulas take the estimates as they are given.'),
];
const rules = factTemplate({ id: 'N11.true-about-its-assumptions', conceptId: 'c7', difficulty: 'easy', about: 'PERT and what it takes for granted', facts: RULES, hints: ['Which curve is meant: that of one activity, or that of a whole path?'] });

const PROMISES: Fact[] = [
  fact('To promise a date with 99% instead of 95%, a firm needs a longer reserve.', 'To promise a date with 99% instead of 95%, a firm needs a shorter reserve.', 'The higher the chance, the further the date lies from the expected end.'),
  fact('A bid at the expected cost loses money in about half of all cases.', 'A bid at the expected cost hardly ever loses money.', 'If cost grows with time, the expected cost is covered only if the work ends by its expected end.'),
  fact('For the same chance, a path with twice the standard deviation needs twice the reserve.', 'For the same chance, a path with twice the standard deviation needs the same reserve.', 'The reserve is z times the standard deviation.'),
  fact('For a promise “not later than”, the whole risk lies on the late side.', 'For a promise “not later than”, the risk is shared out over both sides of the curve.', 'An early end breaks no such promise. So 95% belongs to a z of 1.645 and not of 1.96.'),
  fact('Help that makes a time certain can be worth money even if the average stays the same.', 'Help that leaves the average the same is worth nothing.', 'A smaller spread lowers the chance of a penalty for a date after the expected end.'),
  fact('An expected penalty is an average over many cases and not the sum that will be paid.', 'An expected penalty is the sum that will be paid in the end.', 'In one project, either the whole penalty is due or none.'),
  fact('If the date lies before the expected end, a wider spread raises the chance to be in time.', 'If the date lies before the expected end, a wider spread lowers the chance to be in time.', 'More of the curve then reaches the early dates. Such a date needs luck.'),
  fact('The price of a promise should grow with the penalty behind it.', 'The price of a promise has nothing to do with the penalty behind it.', 'The higher the penalty, the more an early and a safe end are worth.'),
  fact('With a fixed penalty for any delay, the length of the delay does not matter for the expected penalty.', 'With a fixed penalty for any delay, the expected penalty grows with the length of the delay.', 'Only the chance of being late counts, times the fixed amount.'),
  fact('A reserve measured in days says little unless the spread is known.', 'A reserve measured in days says all about the safety of a date.', 'Four days are a lot with a standard deviation of 2 days, and little with one of 8.'),
  fact('Two firms can give the same date with different chances of keeping it.', 'Two firms that give the same date have the same chance of keeping it.', 'It depends on the expected end and the spread of each firm.'),
  fact('A client who asks for a date with certainty asks for more than PERT can give.', 'A client who asks for a date with certainty can be served by PERT.', 'The normal curve never quite ends. Only high chances can be offered.'),
];
const promises = tfTemplate({ id: 'N11.tf-promises-and-penalties', conceptId: 'c5', difficulty: 'medium', facts: PROMISES, hints: ['Where does the date lie on the curve, and which side of it hurts?'] });

const PATHS: Fact[] = [
  fact('For two paths without a common activity, the chances to be in time are multiplied.', 'For two paths without a common activity, the average of the chances to be in time is taken.', 'Both must be in time, as with two coins that must both show heads.'),
  fact('The chance that both paths are in time is never above that of the less likely path.', 'The chance that both paths are in time lies between those of the two paths.', 'The project waits for both, so a second path can only lower the chance.'),
  fact('The usual figure of PERT is too hopeful if a second path is nearly as long as the critical one.', 'The usual figure of PERT is too gloomy if a second path is nearly as long as the critical one.', 'The usual figure leaves out the cases in which the second path is late.'),
  fact('Two paths that share their most uncertain activity tend to be late together.', 'Two paths that share their most uncertain activity are late independently of each other.', 'If this activity takes long, it delays both.'),
  fact('If paths share activities, multiplying their chances makes the project look worse than it is.', 'If paths share activities, multiplying their chances makes the project look better than it is.', 'The late cases of the two paths fall partly together, and the product counts them as if they did not.'),
  fact('With two critical paths, the one with the larger variance is less likely to keep a date after the expected end.', 'With two critical paths, the one with the smaller variance is less likely to keep a date after the expected end.', 'Its curve is wider, so more of it lies beyond the date.'),
  fact('A path that is much shorter and has little spread can be left out of the reckoning.', 'Every path has to be counted, even one that is much shorter and has little spread.', 'If its z is above 3, it is in time in nearly all cases, and a factor near 1 changes nothing.'),
  fact('Where many paths meet, the average date of the event is later than PERT says.', 'Where many paths meet, the average date of the event is earlier than PERT says.', 'The event waits for the latest path. By chance, some path is often later than its own average.'),
  fact('Making a critical activity faster can bring a riskier path to the front.', 'Making a critical activity faster can never change which path matters most.', 'The path without this activity stays as it was, and may now be the one that endangers the date.'),
  fact('The variances of two paths side by side must not be added.', 'The variances of two paths side by side must be added.', 'Variances are added along a chain of work, as the times of the chain are added too.'),
  fact('The path with the lowest z is the greatest danger to a date.', 'The path with the highest z is the greatest danger to a date.', 'z tells how many standard deviations of reserve a path has until the date.'),
  fact('Simulation can cover paths that share activities.', 'Simulation cannot cover paths that share activities.', 'It draws a time for every activity and looks for the longest path again in each run.'),
];
const meeting = statementsTemplate({ id: 'N11.three-statements-on-paths-that-meet', conceptId: 'c4', difficulty: 'complex', about: 'projects with several long paths', facts: PATHS, hints: ['Picture two teams that must both arrive before the bus can leave.'] });

const terms = matchTemplate({
  id: 'N11.match-terms',
  conceptId: 'c7',
  difficulty: 'medium',
  intro: 'Match each term with its meaning.',
  heads: ['Term', 'Meaning'],
  hints: ['Some terms belong to one activity, and some to the whole path.'],
  pairs: [
    ['Beta curve', 'Shape that PERT assumes for the time of one activity'],
    ['Normal curve', 'Shape that PERT assumes for the length of a path'],
    ['Variance', 'Measure of spread that may be added along a path'],
    ['Standard deviation', 'Root of the variance, measured in days or weeks'],
    ['z', 'Distance of a date from the expected end in standard deviations'],
    ['Expected time', 'Average of three estimates with the weights 1, 4 and 1'],
    ['Merge bias', 'Error from looking at one path where several meet'],
    ['Pessimistic time', 'Estimate if a lot goes wrong, short of disaster'],
    ['Median', 'Point with equal chances on both sides'],
    ['Expected penalty', 'Penalty times the chance that it is due'],
  ],
});

const SCENES: Scene[] = [
  {
    stem: 'A seed firm needs 40 weeks on average for a trial, with a standard deviation of 5 weeks. The sales head tells dealers “ready in 40 weeks, that is what PERT says”. What should the project head add?',
    correct: 'In about half of all cases, 40 weeks will not be enough',
    why: 'The expected end is the middle of the curve. A promise to dealers needs a reserve of some standard deviations.',
    wrong: [err('In 95 of 100 cases, 40 weeks will be enough', 'Took the average for a safe date.', 'For 95%, the firm would need 40 + 1.645 × 5, a little over 48 weeks.', true), err('The trial can never end before week 35', 'Took one standard deviation for a limit.', 'About one case in six ends before week 35.'), err('The trial will surely end between weeks 35 and 45', 'Took one standard deviation for a full stretch.', 'Only about two in three cases lie there.')],
  },
  {
    stem: 'A tunnel has two teams that dig from both ends and share no work. Each team is in time with a chance of 90%. The planner reports a chance of 90% for the tunnel. What is right?',
    correct: 'It is 81%, as both teams must be in time',
    why: '0.9 × 0.9 = 0.81. The tunnel is open only when both teams have met.',
    wrong: [err('It is 90%, as both teams have the same chance', 'Took the average of the two chances.', 'Each team can spoil the date by itself.', true), err('It is 99%, as one team can help the other', 'Worked out the chance that at least one team is in time.', 'The tunnel needs both halves.'), err('It is 80%, as the two risks are added', 'Counted one case twice.', 'In 1% of all cases both are late. This case may be counted only once.')],
  },
  {
    stem: 'For a new drone, the estimates of the motor test are 5, 6 and 7 days, and those of the flight permit 2, 6 and 28 days. Both lie on the critical path. The manager has time to look after one of them. Which one, and why?',
    correct: 'The permit, as most of the spread of the path comes from it',
    why: 'The standard deviations are (7 − 5) ÷ 6 = 0.33 and (28 − 2) ÷ 6 = 4.33 days. Better news on the permit makes the whole date safer.',
    wrong: [err('Either of them, as both have the same most likely time', 'Looked at the most likely time only.', 'The permit may take four times as long, and its expected time is 9 days.', true), err('The motor test, as its time is known best of the two', 'Turned the reason round.', 'Work that hardly strays needs the least care.'), err('Neither of them, as chance cannot be influenced', 'Took a spread for fate.', 'Asking early, or a complete set of papers, narrows the spread of a permit.')],
  },
  {
    stem: 'A firm must pay ₹ 10,00,000 if it is late. The chance of being late is 16%. A partner offers to take over this risk for ₹ 1,30,000. The firm could well bear the penalty. What do the figures say?',
    correct: 'Accept, as the risk costs more than that on average',
    why: 'The expected penalty is 16% of ₹ 10,00,000, or ₹ 1,60,000. The offer is ₹ 30,000 cheaper on average.',
    wrong: [err('Decline, as the penalty is not likely to be due', 'Looked at the chance alone.', 'A small chance of a large sum is worth something: ₹ 1,60,000 here.', true), err('Decline, as the expected penalty is lower than that', 'Made a slip in the expected penalty.', '16% of ₹ 10,00,000 is ₹ 1,60,000, and that is above ₹ 1,30,000.'), err('Accept, as the firm saves ₹ 8,70,000 for certain', 'Took the penalty for certain.', 'It is due in 16 of 100 cases only.')],
  },
  {
    stem: 'All outdoor steps of a ship’s recovery depend on calm sea. The planner adds their variances and gets a chance of 95%. The captain doubts it. Who is right?',
    correct: 'The captain, as rough sea would delay all steps together',
    why: 'Added variances suppose that the times do not depend on each other. With one common cause, delays pile up instead of evening out.',
    wrong: [err('The planner, as adding the variances is the rule of PERT', 'Used a rule without its condition.', 'The rule holds only for times that do not depend on each other.', true), err('The captain, as the standard deviations should be added', 'Mixed up two rules.', 'That would suppose that all steps are always late in the same measure. The truth lies between.'), err('The planner, as a calm day makes up for a rough one', 'Expected luck to even out.', 'One storm hits several steps at once.')],
  },
  {
    stem: 'A review finds that the finished half of a project took 6 weeks less than planned. The date for the client stays. The chance to be in time was 70% at the start. What is the best next step?',
    correct: 'Work out a new expected end and spread from the open work',
    why: 'The known time replaces the expected one, and the variance of finished work drops out. Both changes raise the chance here, but the figure must be worked out.',
    wrong: [err('Keep the 70%, as the estimates of the open work are the same', 'Kept an old figure.', 'The 6 weeks won are a reserve that was not there before.', true), err('Report 100%, as the project is ahead of its plan', 'Took a good start for a sure end.', 'The open work can still stray.'), err('Report 35%, as only half of the work is finished', 'Took the share of the work for a chance.', 'The chance follows from the date, the expected end and the spread.')],
  },
  {
    stem: 'The planner asks an engineer for three estimates and hears: “9 days, 10 days, 11 days. But last year it took me 25.” What should the planner do?',
    correct: 'Ask again, as the pessimistic time must cover such bad luck',
    why: 'The pessimistic time is meant for a case in which a lot goes wrong. If 25 days happened last year, 11 is no honest worst case, and the spread comes out too small.',
    wrong: [err('Take the figures, as the engineer knows such work best', 'Trusted figures that contradict the record.', 'Last year’s case shows that 11 days can be far from enough.', true), err('Take 25 days for all three, to be on the safe side', 'Turned one bad case into the rule.', 'The time would then look certain, and far too long.'), err('Take the average of the four figures as a fixed time', 'Threw the spread away.', 'PERT needs to know how far the time can stray.')],
  },
  {
    stem: 'An instrument maker has two critical paths, each with an expected length of 60 days. Their variances are 9 and 25. The client wants day 65. The textbook way uses one path only. Which one is it, and what does it still leave out?',
    correct: 'The one with 25; the other path can be late as well',
    why: 'The wider path has z = 5 ÷ 5 = 1, against 5 ÷ 3 = 1.67. Using it is the careful choice, but the true chance is still lower, as both must be in time.',
    wrong: [err('The one with 9; the other path can be late as well', 'Took the smaller variance.', 'This would give the more hopeful figure of the two.', true), err('The one with 25; nothing is left out in this way', 'Took one path for the whole project.', 'The path with variance 9 misses day 65 in about one case in twenty.'), err('Neither; the two variances are added to make 34', 'Added variances of paths side by side.', 'They are added only along one chain.')],
  },
  {
    stem: 'A battery maker can buy a tested part. The expected end stays at day 80, but the standard deviation of the critical path falls from 8 to 4 days. The contract says day 76. What does the tested part do for the chance to be in time?',
    correct: 'It lowers it, as day 76 lies before the expected end',
    why: 'z goes from −4 ÷ 8 = −0.5 to −4 ÷ 4 = −1. A date before the expected end needs luck, and a narrow curve leaves less of it.',
    wrong: [err('It raises it, as less spread is always safer', 'Used a rule for dates after the expected end.', 'Here the firm needs an end earlier than the average, and that is rarer with a small spread.', true), err('It leaves it as it is, as the expected end stays', 'Looked at the average only.', 'The date is now one standard deviation away instead of half of one.'), err('It doubles it, as the spread is halved', 'Took a chance for a proportion.', 'Chances follow the area of the curve.')],
  },
  {
    stem: 'A software house has built the same payroll system for 30 clients. The times of all steps are known within a day. The 31st client asks what it would cost to be ready two weeks sooner. Which method fits best?',
    correct: 'CPM with crash costs, as times are known and money is asked for',
    why: 'Known times need no three estimates. The trade of cost against time is the field of CPM.',
    wrong: [err('PERT with three estimates, as software is always uncertain', 'Went by the trade and not by the case.', 'After 30 projects, the times are known within a day.', true), err('PERT with crash costs, as clients ask for a date with a chance', 'Read a question that was not asked.', 'The client asks for the cost of two weeks.'), err('A bar chart alone, as the order of the steps never changes', 'Left out the critical path.', 'Without it, money may be spent on steps that do not matter for the end.')],
  },
  {
    stem: 'A perfume maker reads in a report: “Expected end week 30, standard deviation 0 weeks.” The estimates of all critical activities are of the kind 4, 4, 4. What should the board conclude?',
    correct: 'Nobody has thought about what may go wrong',
    why: 'Three equal estimates hide the uncertainty instead of measuring it. The report looks exact, but it says nothing about risk.',
    wrong: [err('The project will be finished in week 30 for certain', 'Took missing information for certainty.', 'New work without any spread is not believable.', true), err('The planner has made a slip in the formula', 'Looked for the fault in the sums.', '(4 − 4) ÷ 6 = 0 is right. The estimates are the weak point.'), err('The project should be planned with a normal curve', 'Named a curve that does not help.', 'Without a spread, there is no curve to draw.')],
  },
  {
    stem: 'A path of a telescope project has an expected length of 50 days and a standard deviation of 2 days. A second path has 44 days and 6 days. They share no activity. The client wants day 53. The manager watches the first path only, “because it is critical”. What do you tell the manager?',
    correct: 'Both paths have the same z and the same chance to be late',
    why: '(53 − 50) ÷ 2 = 1.5, and (53 − 44) ÷ 6 = 1.5. The shorter path is just as dangerous, and the project is in time only if both are.',
    wrong: [err('The first path is right, as it is 6 days longer', 'Compared the expected lengths only.', 'Measured in its own spread, the second path is no further from the date.', true), err('Only the second path matters, as it strays three times as far', 'Compared the spreads only.', 'It also has three times as many days to spare.'), err('Neither path matters, as both are expected before day 53', 'Took the averages for certain.', 'Each path is late in about 7 of 100 cases.')],
  },
];
const scenes = sceneTemplate({ id: 'N11.what-the-board-should-hear', conceptId: 'c7', difficulty: 'complex', scenes: SCENES, hints: ['Look for the average, the spread, the side that hurts, and what is taken for granted.'] });

export const wordTemplates: Template[] = [changes, rules, promises, terms, meeting, scenes].map((t) => twoMarks(t as Template)) as Template[];
