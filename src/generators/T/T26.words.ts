/** T26 word templates: the three estimates, facts on spreads and chances, PERT beside CPM, and what a chance does not tell. */
import type { Template } from '../api';
import { twoMarks } from '../C/C10.shared';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, type Fact, type Scene } from '../C/costing.shared';

type Est = 'optimistic' | 'likely' | 'pessimistic' | 'expected';
const whichEstimate = classifyTemplate<Est>({
  id: 'T26.which-time-is-it',
  conceptId: 'c1',
  difficulty: 'easy',
  cats: {
    optimistic: { label: 'Optimistic time', means: 'The optimistic time is the shortest one, if everything goes well.' },
    likely: { label: 'Most likely time', means: 'The most likely time is the one that would come up most often.' },
    pessimistic: { label: 'Pessimistic time', means: 'The pessimistic time is the longest one, if a lot goes wrong.' },
    expected: { label: 'Expected time', means: 'The expected time is a weighted average of the three estimates.' },
  },
  ask: 'Which time of the activity is this?',
  hints: ['Is it one of the three estimates, or is it worked out from them?'],
  items: [
    item('“If the rain stays away and the steel comes early, we are done in five days.”', 'optimistic', 'likely', 'It takes for granted that all goes well.'),
    item('“On jobs like this one we mostly needed eight days.”', 'likely', 'expected', 'It is the time that came up most often.'),
    item('“With a strike at the port and a breakdown of the crane, it could take 20 days.”', 'pessimistic', 'likely', 'It reckons with bad luck on several sides.'),
    item('A planner weighs three figures 1, 4 and 1, and divides by 6.', 'expected', 'likely', 'It is worked out, not estimated.'),
    item('This time goes into the network, so that the critical path can be found.', 'expected', 'likely', 'The network needs one time for each activity: the average.'),
    item('In 50 repetitions of the job, this time would be seen more often than any other.', 'likely', 'expected', 'It is the peak of the curve of possible times.'),
    item('If the job could be done very often, its times would average this figure.', 'expected', 'likely', 'It is the mean and not the most common value.'),
    item('Hardly ever would the job take less than this.', 'optimistic', 'pessimistic', 'It is the lower end of the possible times.'),
    item('Hardly ever would the job take more than this, short of a disaster.', 'pessimistic', 'optimistic', 'It is the upper end of the possible times.'),
    item('In the PERT formula, this estimate gets the weight 4.', 'likely', 'expected', 'The other two estimates have the weight 1.'),
  ],
});

const TIME_FACTS: Fact[] = [
  fact('In the expected time, the most likely time has four times the weight of each of the other two.', 'In the expected time, all three estimates have the same weight.', 'The weights are 1, 4 and 1.'),
  fact('The expected time can lie above the most likely time.', 'The expected time is always the same as the most likely time.', 'If the pessimistic time is far off, it pulls the average up.'),
  fact('The pessimistic time leaves out disasters such as an earthquake.', 'The pessimistic time allows for a disaster such as an earthquake.', 'It is meant for bad luck of the usual kind: bad weather, late deliveries, breakdowns.'),
  fact('PERT describes the possible times of an activity by a beta curve, which may lean to one side.', 'PERT describes the possible times of an activity by a straight line.', 'With such a curve, the worst case can be further from the peak than the best case.'),
  fact('The standard deviation of an activity is a sixth of the distance between its two extreme estimates.', 'The standard deviation of an activity is a third of the distance between its two extreme estimates.', 'The extremes are taken to lie three standard deviations on each side.'),
  fact('An activity with equal optimistic and pessimistic times has a variance of zero.', 'An activity with equal optimistic and pessimistic times has the highest variance.', 'Its time is certain, so there is no spread.'),
  fact('The most likely time does not enter into the standard deviation of an activity.', 'The most likely time has the greatest weight in the standard deviation of an activity.', 'Only the distance from the best to the worst case counts.'),
  fact('Two activities may have the same expected time and still differ in how certain they are.', 'Two activities with the same expected time are equally certain.', 'The expected time says nothing about the spread.'),
];

const PATH_FACTS: Fact[] = [
  fact('The variances of the activities on the critical path are added to get the variance of the path.', 'The standard deviations of the activities on the critical path are added to get the standard deviation of the path.', 'Take the root only when all variances have been added.'),
  fact('Adding variances takes it for granted that the times of the activities do not depend on each other.', 'Adding variances takes it for granted that all activities are late together.', 'If one cause delays many of them, the real spread is larger.'),
  fact('The chance of finishing by the expected end is about one half.', 'The chance of finishing by the expected end is almost certain.', 'The normal curve has as much on one side of its middle as on the other.'),
  fact('For a date after the expected end, a smaller spread means a higher chance.', 'For a date after the expected end, a larger spread means a higher chance.', 'The narrower the curve, the more of it lies before the date.'),
  fact('For a date before the expected end, the chance of being in time is below 50%.', 'For a date before the expected end, the chance of being in time is above 50%.', 'More than half of the curve lies after such a date.'),
  fact('The z of a date is its distance from the expected end, measured in standard deviations.', 'The z of a date is its distance from the expected end, measured in variances.', 'Dividing by the standard deviation makes one table do for all projects.'),
  fact('The critical path is found with the expected times of the activities.', 'The critical path is found with the pessimistic times of the activities.', 'Each activity enters the network with its average time.'),
  fact('A path that is a little shorter than the critical one, but much less certain, can still delay the project.', 'A path that is shorter than the critical one cannot delay the project.', 'With bad luck, its real time may come out longer.'),
  fact('To keep a date with a higher chance, more reserve after the expected end is needed.', 'To keep a date with a higher chance, less reserve after the expected end is needed.', 'The higher the chance, the higher the z.'),
];

const METHOD_FACTS: Fact[] = [
  fact('PERT was made for projects whose times are uncertain, such as research and development.', 'PERT was made for work that is repeated every day with the same times.', 'Three estimates are of use where nobody knows the time for sure.'),
  fact('CPM works with one time for each activity.', 'CPM works with three times for each activity.', 'It suits work of a kind that has been done before, such as building.'),
  fact('CPM looks at time and cost together, for example when a project is to be shortened.', 'CPM looks at chances and leaves cost out.', 'The cost slope belongs to CPM.'),
  fact('PERT is built round events, and CPM round activities.', 'PERT is built round costs, and CPM round chances.', 'PERT asks when an event will be reached. CPM asks when the work is to be done.'),
  fact('Both PERT and CPM draw the project as a network and look for its critical path.', 'PERT draws a network, and CPM does without one.', 'They share the drawing and the two passes.'),
  fact('In both methods the result is only as good as the estimates.', 'In PERT the formulas put bad estimates right.', 'Three guesses do not make a fact.'),
  fact('PERT gives the chance of meeting a date.', 'PERT gives the date on which the project will end.', 'It knows an average and a spread, and not the future.'),
  fact('PERT tends to be too hopeful where several long paths meet.', 'PERT tends to be too gloomy where several long paths meet.', 'All of them must be in time, but only one of them is looked at.'),
];

const SCENES: Scene[] = [
  {
    stem: 'A firm tells its client: “By PERT the expected end is day 60, so we are nearly sure to be ready on day 60.” What is wrong with that?',
    correct: 'By the expected end the project is finished in only about half of all cases',
    wrong: [
      err('Nothing, since PERT has already taken bad luck into account', 'Took an average for a safe date.', 'The average weighs good and bad luck. It does not put a reserve on top.', true),
      err('The firm should have used the pessimistic times of all activities', 'Went to the other extreme.', 'It is most unlikely that everything goes wrong at once. A reserve in standard deviations does better.'),
      err('PERT gives chances only for single activities, not for a project', 'Limited PERT too much.', 'The variances along the critical path give the spread of the project.'),
    ],
    why: 'The expected end is the middle of the curve. A promise needs a date further to the right.',
  },
  {
    stem: 'The critical path has an expected length of 50 days and a variance of 4. Another path has 49 days and a variance of 36. The client wants day 54. Which path is the greater danger?',
    correct: 'The other path, with a z of only 5 ÷ 6 against 4 ÷ 2 on the critical one',
    wrong: [
      err('The critical path, since it has the longer expected length', 'Looked at the averages only.', 'It is 2 standard deviations away from the date, the other path less than one.', true),
      err('Neither, since both paths have an expected end before day 54', 'Overlooked the spread.', 'Both can be late, and the other path quite easily.'),
      err('Both in the same way, since they differ by one day only', 'Compared the lengths only.', 'Their spreads are 2 and 6 days.'),
    ],
    why: 'A shorter path with a wide spread may be more likely to miss the date than the critical path itself.',
  },
  {
    stem: 'All outdoor activities of a project depend on the monsoon. The planner has added their variances and finds a chance of 95% to be in time. What should the manager think?',
    correct: 'The real chance may be lower, as one long monsoon delays all of them together',
    wrong: [
      err('The chance is right, as the variances have been added and not the deviations', 'Checked the sum and not what it takes for granted.', 'Adding variances is right only if the times do not depend on each other.', true),
      err('The real chance is higher, as the activities can make up for each other', 'Expected luck to even out.', 'It does not, if the same cause works on all of them.'),
      err('The chance is of no use, as weather cannot be estimated at all', 'Threw the method away.', 'Three estimates can well cover good and bad weather. It is the common cause that is missing.'),
    ],
    why: 'With one cause behind many delays, slow activities are not made up for by fast ones. The spread is larger than the formula says.',
  },
  {
    stem: 'Two activities have an expected time of 12 days each. The first may take 11 to 13 days, the second 4 to 26. The manager can watch only one of them closely. Both are critical. Which one should it be?',
    correct: 'The second, as its time is far less certain than that of the first',
    wrong: [
      err('Either, as both have the same expected time and are critical', 'Looked at the average only.', 'The second may take more than twice its average.', true),
      err('The first, as an exact plan is easier to keep to', 'Turned the task round.', 'Work that hardly strays needs the least watching.'),
      err('The first, as the second may well finish early', 'Saw only the good side of uncertainty.', 'It may finish early, but it may also take 26 days.'),
    ],
    why: 'With equal averages, the spread shows where trouble may come from.',
  },
  {
    stem: 'A firm puts up its 40th house of the same type. The times of all steps are known from the first 39. The firm wants to know what it would cost to finish a week sooner. Which method fits?',
    correct: 'CPM, with one time for each step and the cost of each day saved',
    wrong: [
      err('PERT, with three estimates for each step and a chance for each date', 'Chose the method for uncertain times.', 'The times are well known here, and the question is about cost.', true),
      err('PERT, as only this method finds a critical path', 'Took the critical path for a feature of PERT.', 'Both methods find it.'),
      err('Neither, as networks are of use only for new kinds of work', 'Limited networks to research.', 'CPM comes from work that is well known, such as building and repairs.'),
    ],
    why: 'Known times and a trade of money against time: that is what CPM is made for.',
  },
  {
    stem: 'For a date after the expected end, the chance comes to 84%. The firm buys a machine that leaves the expected time of a critical activity as it is, but halves its spread. What happens to the chance?',
    correct: 'It rises, since less of the curve now lies beyond the date',
    wrong: [
      err('It stays the same, since the expected end has not moved', 'Looked at the average only.', 'The distance is the same, but it counts more standard deviations now.', true),
      err('It falls, since a narrow curve leaves less room for luck', 'Turned the effect round.', 'That would be so for a date before the expected end.'),
      err('It doubles, since the spread has been halved', 'Took a chance for a proportion.', 'A chance cannot be 168%, and it follows the normal curve.'),
    ],
    why: 'A smaller standard deviation makes z larger. For a date after the expected end, the chance goes up.',
  },
  {
    stem: 'A trainee works out the variance of a project by adding the variances of all 25 activities in the plan. The critical path has nine of them. What follows?',
    correct: 'The spread comes out too large, as 16 of them do not lie on the critical path',
    wrong: [
      err('The spread comes out right, as every activity is a part of the project', 'Counted work that runs beside the path.', 'The usual rule looks at the length of the critical path only.', true),
      err('The spread comes out too small, as the deviations should have been added', 'Took one rule wrongly for another.', 'Variances are the right thing to add. But add those of the critical path.'),
      err('The expected length comes out wrong, as it follows from the variance', 'Mixed up average and spread.', 'The expected length comes from the expected times.'),
    ],
    why: 'The curve belongs to the critical path, so only its activities go into it.',
  },
  {
    stem: 'Three paths of a project each have a chance of 80% to be ready by the date, and they do not depend on each other. The plan reports “chance 80%”. Is that right?',
    correct: 'No, all three must be ready, and that has a chance of only about 51%',
    wrong: [
      err('Yes, since the project has the same chance as its critical path', 'Looked at one path only.', 'The project waits for all three: 0.8 × 0.8 × 0.8 = 0.512.', true),
      err('No, with three paths the chance is higher than 80%', 'Took more paths as more safety.', 'More paths mean more ways to be late.'),
      err('No, the three chances add up to 240% and must be shared out', 'Added the chances.', 'For “all of them”, chances are multiplied.'),
    ],
    why: 'PERT looks at one path. Where several paths are close, the real chance is lower than the reported one.',
  },
  {
    stem: 'A trainee reads in a table: “chance 95%, z = 1.65”. The critical path has an expected length of 60 days and a standard deviation of 4 days. The trainee promises day 62, “with the reserve of 1.65 days, rounded up”. What is wrong?',
    correct: 'z counts standard deviations, so the reserve must be 1.65 × 4 = 6.6 days',
    wrong: [
      err('Nothing, as the table gives the reserve for a chance of 95%', 'Read z as a number of days.', 'Then every project would need the same reserve, whether its times are certain or not.', true),
      err('The reserve must be 1.65 × 16 = 26.4 days, as variances are used', 'Multiplied by the variance.', 'The variance is needed only to find the standard deviation.'),
      err('The reserve must be 95% of 60 days, that is, 57 days', 'Took a chance for a share of the time.', 'A chance says how often a date is kept, not how much time is needed.'),
    ],
    why: 'Expected length + z × standard deviation: 60 + 6.6 = 66.6, so day 67.',
  },
  {
    stem: 'To be left in peace, a foreman answers each request for three estimates with one figure: “8, 8 and 8 days”. Most of the critical path is the work of this team. What does this do to the PERT figures?',
    correct: 'The spread comes out far too small, and dates look safer than they are',
    wrong: [
      err('Nothing, as the expected time of 8 days is still right', 'Looked at the average only.', 'The variance of these activities is now zero, though their times are not certain.', true),
      err('The formula cannot be used, as the three estimates have to differ', 'Took equal figures for a fault of the formula.', 'It works, and it says that the time is certain. The estimate is at fault.'),
      err('The spread comes out too large, as every estimate counts in full', 'Turned the effect round.', 'Spread comes from the distance between the extremes, and here there is none.'),
    ],
    why: 'PERT cannot see that an estimate was given without thought. No distance between the extremes means no spread.',
  },
  {
    stem: 'By most likely times, path X takes 40 days and path Y 42. By expected times, X takes 44 days and Y 42. Which path is critical in PERT?',
    correct: 'X, since PERT adds up the expected times, and there X is longer',
    wrong: [
      err('Y, since the most likely times come true most often', 'Used the most likely times.', 'On X, bad luck can cost much more than good luck saves. The average shows that.', true),
      err('Both, since each of them is the longest by one of the measures', 'Mixed two measures.', 'PERT uses one time for each activity in the network: the expected one.'),
      err('Neither, since the two measures contradict each other', 'Expected the two measures to agree.', 'They differ whenever the extremes lie at unequal distances from the most likely time.'),
    ],
    why: 'The network of PERT is worked out with expected times. The critical path can be another one than with the most likely times.',
  },
  {
    stem: 'Before the start, PERT gave a chance of 90% to meet the date. Now the first critical activity is over. It took six days more than its expected time. The manager still reports “90%”. What is right?',
    correct: 'The chance has to be worked out again, with the time gone and the work that is left',
    wrong: [
      err('The 90% still hold, as PERT has already allowed for bad luck', 'Took a chance for a promise.', 'Part of the bad luck has now happened, and part of the reserve is used up.', true),
      err('The chance is now zero, as a critical activity was late', 'Took any delay for the end of all hope.', 'There was a reserve, and the later activities may go well.'),
      err('The chance has gone up, as one uncertain activity is out of the way', 'Counted only what is certain now.', 'The spread is smaller, but the expected end has moved by six days.'),
    ],
    why: 'What is finished has no spread any more, but its actual time counts. Both the expected end and the variance have changed.',
  },
];

export const wordTemplates: Template[] = [
  ...([
    whichEstimate,
    matchTemplate({
      id: 'T26.terms-and-meanings',
      conceptId: 'c1',
      difficulty: 'easy',
      intro: 'Match each term with its meaning.',
      heads: ['Term', 'Meaning'],
      pairs: [
        ['Optimistic time', 'The time if everything goes well'],
        ['Pessimistic time', 'The time if a lot goes wrong'],
        ['Most likely time', 'The time that would come up most often'],
        ['Expected time', 'The average of the estimates with the weights 1, 4 and 1'],
        ['Range', 'The longest time less the shortest'],
        ['Standard deviation', 'A sixth of the distance between the extremes'],
        ['Variance', 'The square of the standard deviation'],
        ['z', 'How many standard deviations a date lies from the middle'],
        ['Normal curve', 'The bell shape used for the length of the critical path'],
        ['Beta curve', 'The shape used for the possible times of one activity'],
      ],
      hints: ['Three of the terms are estimates. The others are worked out.'],
    }),
    factTemplate({ id: 'T26.true-three-estimates', conceptId: 'c1', difficulty: 'easy', about: 'the three estimates', facts: TIME_FACTS, hints: ['Try the statement with the estimates 4, 6 and 14.'] }),
    factTemplate({ id: 'T26.true-pert-and-cpm', conceptId: 'c7', difficulty: 'easy', about: 'PERT and CPM', facts: METHOD_FACTS, hints: ['One of them was made for new and uncertain work, the other for known work.'] }),
    factTemplate({ id: 'T26.true-spread-of-a-path', conceptId: 'c3', difficulty: 'medium', about: 'the spread of a project', facts: [...PATH_FACTS.slice(0, 4), ...TIME_FACTS.slice(4), ...PATH_FACTS.slice(6)], hints: ['What may be added, and what may not?'] }),
    statementsTemplate({ id: 'T26.three-statements-pert', conceptId: 'c7', difficulty: 'complex', about: 'PERT', facts: [...TIME_FACTS, ...PATH_FACTS, ...METHOD_FACTS], hints: ['Think of the average and the spread one after the other.'] }),
    sceneTemplate({ id: 'T26.what-a-chance-tells', conceptId: 'c7', difficulty: 'complex', scenes: SCENES, hints: ['What is the average, how wide is the spread, and what is taken for granted?'] }),
  ] as Template[]).map(twoMarks as (t: Template) => Template),
  tfTemplate({ id: 'T26.tf-chances', conceptId: 'c5', difficulty: 'medium', facts: PATH_FACTS, hints: ['Draw a bell curve and mark the date on it.'] }) as unknown as Template,
];
