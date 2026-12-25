/**
 * E04 cardinal utility: wants and utility (c1), total and marginal utility (c2), the law of
 * diminishing marginal utility (c3) and spending across goods (c4). Each figure verify reworks the
 * answer from the printed tables alone.
 */
import type { CommonError, McqQuestion } from '@/content/types';
import { rich, table } from '@/content/rich';
import type { Template } from '../api';
import {
  ALLOCATIONS,
  ALL_SPENT,
  CONTINUOUS,
  GOODS,
  UTILS,
  WHOLE_UNITS,
  amount,
  amountsIn,
  answerIs,
  answerText,
  bundle,
  columnOf,
  count,
  err,
  exactAt,
  figureMcq,
  goodPair,
  mcqMeta,
  numbersIn,
  person,
  rowsOf,
  rupees,
  shows,
  sumTo,
  textMcq,
  utility,
  utilityFrom,
  withRetries,
  wordTemplate,
  type McqBody,
  type WordItem,
} from './E04.shared';

const at = <T,>(xs: readonly T[], i: number) => xs[i] as T;

/** The slips of a list other than the correct option, with the first of them marked key. */
const othersWithKey = (pool: CommonError<string>[], correct: string) =>
  pool.filter((e) => e.value !== correct).map((e, i) => (i === 0 ? { ...e, key: true as const } : e));

// ---------------------------------------------------------------- c1: wants and utility

const FEATURE_WRONG = [
  err('Wants are limited in number, so all of them can be met', 'Took one want being satiable for all wants being satiable.', 'A single want can be satisfied, but wants as a whole are unlimited.', true),
  err('Every want is felt with the same intensity', 'Ignored the differences in urgency.', 'Some wants are urgent and others less intensely felt, which is why choice matters.'),
  err('A want, once satisfied, never comes back', 'Ignored recurring wants.', 'Many wants, such as hunger, recur again and again.'),
  err('Each want can be met in only one way', 'Ignored alternative ways of meeting a want.', 'A want such as thirst may be met by water, juice or buttermilk.'),
  err('Wants stay the same across time, place and person', 'Treated wants as fixed.', 'Wants vary with time, place and person.'),
];

/** The same wrong options with entry `k` as the key mistake. */
const keyed = (pool: readonly CommonError<string>[], k: number): CommonError<string>[] =>
  pool.map(({ value, mistake, why }, i) => (i === k ? { value, mistake, why, key: true as const } : { value, mistake, why }));

const wantHint = 'Think of your own wants over a week.';

export const wantFeatureTemplate = wordTemplate('feature-of-wants', 'c1', 'easy', [
  {
    stem: 'Which of these is a true statement about human wants?',
    correct: 'Wants have no limit, though any one of them can be met',
    wrong: FEATURE_WRONG,
    hints: [wantHint],
    working: 'One want can be met, but others keep taking its place.',
    explanation: 'Wants are unlimited in number, while each single want is satiable.',
  },
  {
    stem: 'A limited income must be divided among buying a phone, paying fees and taking a holiday. Which feature of wants does this show?',
    correct: 'Wants compete with one another for limited resources',
    wrong: FEATURE_WRONG,
    hints: [wantHint],
    working: 'The same rupees cannot go to all three, so the wants compete.',
    explanation: 'Resources are scarce in relation to wants, so wants compete for satisfaction.',
  },
  {
    stem: 'A car is of no use to its owner without fuel. Which feature of wants does this show?',
    correct: 'Some wants need two or more goods together',
    wrong: FEATURE_WRONG,
    hints: [wantHint],
    working: 'The want for travel by car needs the car and the fuel together.',
    explanation: 'Some wants can be satisfied only by using more than one good.',
  },
  {
    stem: 'What can happen to a want that is repeated over a long time?',
    correct: 'It may become a habit or a custom',
    wrong: FEATURE_WRONG,
    hints: [wantHint],
    working: 'A morning cup of tea, taken daily, turns into a habit.',
    explanation: 'Wants may become habits and customs.',
  },
  {
    stem: 'A meal at noon ends a person’s hunger, but by evening the same person is hungry again. Which feature of wants does this show?',
    correct: 'Some wants come back even after they have been met',
    wrong: keyed(FEATURE_WRONG, 2),
    hints: [wantHint],
    working: 'The want for food was met at noon and is felt again by evening.',
    explanation: 'Many wants recur, so they have to be met again and again.',
  },
  {
    stem: 'Thirst can be met with water, buttermilk or coconut water. Which feature of wants does this show?',
    correct: 'One want can often be met in several different ways',
    wrong: keyed(FEATURE_WRONG, 3),
    hints: [wantHint],
    working: 'Any one of the three drinks meets the same want.',
    explanation: 'Many wants have alternative ways of being met, so a buyer can choose among goods.',
  },
  {
    stem: 'A patient buys medicine today and leaves a new shirt for next month. Which feature of wants does this show?',
    correct: 'Some wants are more urgent than others',
    wrong: keyed(FEATURE_WRONG, 1),
    hints: [wantHint],
    working: 'The want for medicine is felt more strongly, so it is met first.',
    explanation: 'Wants differ in urgency, and the more urgent ones are met first.',
  },
  {
    stem: 'People in a cold hill town want woollens, and people on a warm coast want light cotton. Which feature of wants does this show?',
    correct: 'Wants differ from one place to another',
    wrong: keyed(FEATURE_WRONG, 4),
    hints: [wantHint],
    working: 'The climate of each place shapes what its people want.',
    explanation: 'Wants vary with place, and with time and person too.',
  },
  {
    stem: 'As soon as a family has bought a scooter, it begins to wish for a car. Which feature of wants does this show?',
    correct: 'When one want is met, another takes its place',
    wrong: keyed(FEATURE_WRONG, 0),
    hints: [wantHint],
    working: 'The want for a scooter has been met, and a new want has come up.',
    explanation: 'New wants keep appearing, so wants as a whole have no end.',
  },
  {
    stem: 'After three rotis a hungry traveller wants no more for now. Which feature of wants does this show?',
    correct: 'Any single want can be fully met for the time being',
    wrong: keyed(FEATURE_WRONG, 3),
    hints: [wantHint],
    working: 'Three rotis were enough to end this one want.',
    explanation: 'Each single want can be satisfied, though wants as a whole cannot.',
  },
], [], 2);

export const utilityMeaningTemplate = wordTemplate('meaning-of-utility', 'c1', 'medium', [
  {
    stem: 'Tobacco harms health, yet a smoker wants it and gets satisfaction from it. Has tobacco any utility in the economic sense for this smoker?',
    correct: 'Yes: it satisfies a want of the smoker',
    wrong: [
      err('No: a harmful good can have no utility', 'Brought in moral or health judgement.', 'Utility has no concern with moral or ethical values.', true),
      err('No: only a good that is useful has utility', 'Mixed utility with usefulness.', 'Utility is different from usefulness.'),
      err('No: only the necessaries of life have utility', 'Limited utility to necessaries.', 'Comforts and luxuries satisfy wants too.'),
    ],
    hints: ['Utility asks whether a want is satisfied, not whether the want is good.'],
    working: 'The good satisfies a want of this consumer, so it has utility for this consumer.',
    explanation: 'In economics utility is want-satisfying power, whatever the good’s moral value.',
  },
  {
    stem: 'A woollen coat gives great satisfaction in a hill town in winter and almost none in a coastal town in May. What does this show about utility?',
    correct: 'Utility varies with place, time and person',
    wrong: [
      err('Utility is a fixed physical property of the good', 'Took utility to lie in the good itself.', 'The same coat gives different satisfaction in different settings.', true),
      err('Utility is another word for the price of a good', 'Mixed utility with price.', 'The coat’s price need not change between the two towns.'),
      err('Utility can be measured exactly and is equal for all', 'Took utility to be objective.', 'Utility is subjective and psychological.'),
    ],
    hints: ['Has the coat changed, or the setting?'],
    working: 'The coat is the same; the want for it differs with the setting.',
    explanation: 'Wants vary with time, place and person, and so does utility.',
  },
  {
    stem: 'Which description of utility fits its economic meaning?',
    correct: 'The power of a good to satisfy a want',
    wrong: [
      err('The usefulness of a good to society as a whole', 'Mixed utility with usefulness.', 'A good may satisfy a want without being useful to society.', true),
      err('The price a good fetches in the market', 'Mixed utility with price.', 'Price is what is paid; utility is the satisfaction expected.'),
      err('The cost of producing a good', 'Mixed utility with cost.', 'Utility is about the consumer’s want, not the producer’s cost.'),
    ],
    hints: ['It depends on the intensity of a want.'],
    working: 'A good has utility when it can satisfy a want.',
    explanation: 'Utility is a psychological idea: the power of a good to satisfy a want.',
  },
  {
    stem: 'Fresh air meets a pressing want, yet nobody pays for it. What follows about utility?',
    correct: 'A good with no price can still have utility',
    wrong: [
      err('A good must have a price before it has utility', 'Mixed utility with price.', 'Utility comes from meeting a want. A free good can do that.', true),
      err('Utility and price are always equal to each other', 'Took price for the measure of utility.', 'Air has a price of zero and great utility.'),
      err('Fresh air has no utility for those who breathe it', 'Took a zero price for zero utility.', 'Air meets one of the most pressing wants of all.'),
    ],
    hints: ['Does utility come from the price or from the want?'],
    working: 'Air satisfies a want, so it has utility, whatever its price.',
    explanation: 'Utility is the power to satisfy a want. It does not depend on a price being paid.',
  },
  {
    stem: 'Two friends watch the same film. One is thrilled and the other is bored. What does this show about utility?',
    correct: 'The same good can give two people different utility',
    wrong: [
      err('Utility lies in the film and not in the viewer', 'Took utility to lie in the good itself.', 'The film is the same for both, yet the satisfaction is not.', true),
      err('All who pay the same price get the same utility', 'Mixed utility with price.', 'The same ticket can bring very different satisfaction.'),
      err('A film has no utility, as it is not a material good', 'Limited utility to material goods.', 'A service can satisfy a want just as a good can.'),
    ],
    hints: ['What differs here: the film or the viewers?'],
    working: 'The film is the same, and only the minds of the viewers differ.',
    explanation: 'Utility is subjective: it depends on the person who consumes.',
  },
  {
    stem: 'A Tamil novel is given to a person who cannot read Tamil and has no other use for it. What utility does the novel have for that person?',
    correct: 'None, as it meets no want of that person',
    wrong: [
      err('The same as for a Tamil reader, as the novel is the same', 'Took utility to lie in the good itself.', 'Utility depends on the want of the person who has the good.', true),
      err('As much as the price that was paid for the novel', 'Mixed utility with price.', 'A price can be paid for a thing that meets no want of its holder.'),
      err('A great deal, as novels are useful to society', 'Mixed utility with usefulness.', 'Utility is judged by the want of the consumer, not by the good of society.'),
    ],
    hints: ['Is any want of this person satisfied?'],
    working: 'The novel satisfies no want of this person.',
    explanation: 'A good has utility only for a person whose want it can satisfy.',
  },
  {
    stem: 'When does a good come to have utility for a person?',
    correct: 'When it is able to meet some want of that person',
    wrong: [
      err('When it is good for the health of that person', 'Brought in health or moral judgement.', 'Even a harmful good has utility for a person who wants it.', true),
      err('When it has been paid for in full by that person', 'Mixed utility with purchase.', 'A good can satisfy a want whether or not it was paid for.'),
      err('When it has been made by human labour for sale', 'Mixed utility with production for sale.', 'Natural things, such as rain or sunlight, can satisfy wants too.'),
    ],
    hints: ['Think of the meaning of utility: a power to do what?'],
    working: 'Utility is the power to satisfy a want.',
    explanation: 'A good has utility for whoever has a want that it can satisfy.',
  },
  {
    stem: 'An umbrella gives its owner far more satisfaction on a rainy day than on a dry one. What has changed?',
    correct: 'The owner’s want for it, and so its utility',
    wrong: [
      err('Nothing, as the utility of a good never changes', 'Took utility for a fixed quality of the good.', 'The satisfaction has changed, so the utility has changed.', true),
      err('The umbrella’s form, and so its utility', 'Looked for the change in the good.', 'The umbrella is the same on both days.'),
      err('The umbrella’s price, and so its utility', 'Mixed utility with price.', 'The owner already has the umbrella. Its price plays no part.'),
    ],
    hints: ['Is it the umbrella or the need that is different?'],
    working: 'The umbrella is the same, and the want for it is stronger in the rain.',
    explanation: 'Utility changes with the intensity of the want, which varies with time.',
  },
  {
    stem: 'A sharp knife serves a cook at work and also a thief. What does economics say about its utility?',
    correct: 'It has utility for the cook and for the thief',
    wrong: [
      err('It has utility for the cook but not for the thief', 'Brought in moral judgement.', 'Economics does not ask whether a want is good or bad.', true),
      err('It has no utility at all, as it can do harm', 'Took a harmful use for the absence of utility.', 'It satisfies a want of each user, so it has utility.'),
      err('It has utility only while its price is high', 'Mixed utility with price.', 'Its power to satisfy a want does not come from its price.'),
    ],
    hints: ['Does the meaning of utility ask whether a want is right or wrong?'],
    working: 'It satisfies a want of each of them.',
    explanation: 'Utility has no moral meaning: any want that is satisfied will do.',
  },
  {
    stem: 'Why is utility called a subjective idea?',
    correct: 'It depends on the mind of the person who consumes',
    wrong: [
      err('It depends on the size and weight of the good', 'Took utility for a physical quality.', 'Two people can get different utility from things of the same size and weight.', true),
      err('It is fixed by the seller when the good is sold', 'Placed utility with the seller.', 'Utility is felt by the consumer and not set by the seller.'),
      err('It is written into the price of the good by law', 'Mixed utility with a legal price.', 'No law can fix how much satisfaction a person feels.'),
    ],
    hints: ['Who feels the satisfaction?'],
    working: 'Satisfaction is felt by a person, so it differs from mind to mind.',
    explanation: 'Utility is psychological: the same good can mean much to one person and little to another.',
  },
], [], 3);

// ---------------------------------------------------------------- c2: total and marginal utility

const tuTable = (tu: readonly number[], units: number) =>
  table(['Units', 'Total utility (utils)'], tu.slice(0, units).map((v, i) => [String(i + 1), count(v)]));

export const muFromTuTemplate: Template<McqQuestion> = {
  ...mcqMeta('marginal-from-total', 'c2', 'easy'),
  generate: withRetries((rng): McqBody | null => {
    const u = utility(rng);
    const n = rng.int(2, 4);
    const good = rng.pick(GOODS);
    const tn = at(u.tu, n - 1);
    const tp = at(u.tu, n - 2);
    const ans = tn - tp;
    return figureMcq(rng, {
      prompt: rich(`${person(rng)} records the total utility from ${good.many}, one unit after another. What is the marginal utility of unit ${n}?`, [tuTable(u.tu, 6)]),
      conventions: [CONTINUOUS],
      hints: ['Marginal utility is the addition made to total utility by one more unit.', `Take the total at ${n - 1} ${n === 2 ? 'unit' : 'units'} from the total at ${n} units.`],
      working: [{ title: 'Marginal utility', text: `MU = ${count(tn)} − ${count(tp)} = ${count(ans)} utils` }],
      explanation: `Unit ${n} raises total utility from ${count(tp)} to ${count(tn)} utils, so it adds ${count(ans)} utils.`,
      answer: ans,
      errors: exactAt(
        [
          err(tn, `Gave total utility at ${n} units.`, 'Marginal utility is the extra from the last unit, not the total so far.', true),
          err(tn / n, 'Gave the average utility per unit.', 'Dividing the total by the units gives an average, not the addition from the last unit.'),
          err(at(u.tu, n) - tn, `Used the step to unit ${n + 1}.`, `Unit ${n}’s marginal utility is the step from ${n - 1} to ${n} units.`),
          err(tp - (n >= 3 ? at(u.tu, n - 3) : 0), `Used the step to unit ${n - 1}.`, `Unit ${n}’s marginal utility is the step from ${n - 1} to ${n} units.`),
          err(tn + tp, 'Added the two totals.', 'The two totals are subtracted.'),
        ],
        0,
      ),
      format: UTILS,
    });
  }),
  verify(q) {
    const tu = columnOf(q, 1);
    const n = amount(/unit (\d)/.exec(q.prompt.text)?.[0]);
    return shows(q, at(tu, n - 1) - at(tu, n - 2));
  },
};

export const tuFromMuTemplate: Template<McqQuestion> = {
  ...mcqMeta('total-from-marginal', 'c2', 'easy'),
  generate: withRetries((rng): McqBody | null => {
    const u = utility(rng);
    const n = rng.int(3, 5);
    const good = rng.pick(GOODS);
    const ans = at(u.tu, n - 1);
    const mn = at(u.mu, n - 1);
    return figureMcq(rng, {
      prompt: rich(`The marginal utility of successive ${good.many} for ${person(rng)} is given below. What is the total utility of ${n} units?`, [
        table(['Unit', 'Marginal utility (utils)'], u.mu.slice(0, 6).map((v, i) => [String(i + 1), count(v)])),
      ]),
      conventions: [CONTINUOUS],
      hints: ['Total utility is the sum of the marginal utilities up to that unit.'],
      working: [{ title: 'Add', text: `${u.mu.slice(0, n).map(count).join(' + ')} = ${count(ans)} utils` }],
      explanation: `Total utility is the sum of the marginal utilities of all ${n} units.`,
      answer: ans,
      errors: [
        err(mn * n, 'Multiplied the last marginal utility by the units.', 'Each unit has its own marginal utility, and earlier units give more.', true),
        err(mn, 'Gave the marginal utility of the last unit.', 'Total utility adds up every unit, not only the last.'),
        err(at(u.tu, n - 2), 'Left out the last unit.', `The sum runs to unit ${n}.`),
        err(at(u.mu, 0) * n, 'Multiplied the first marginal utility by the units.', 'Later units add less than the first.'),
        err(at(u.tu, n), 'Added one unit too many.', `The sum stops at unit ${n}.`),
      ],
      format: UTILS,
    });
  }),
  verify(q) {
    const mu = columnOf(q, 1);
    const n = amount(/of (\d) units/.exec(q.prompt.text)?.[0]);
    return shows(q, sumTo(mu, n));
  },
};

export const relationTemplate = wordTemplate('total-and-marginal-relation', 'c2', 'medium', [
  {
    stem: 'Over a range of units, marginal utility is positive but falling. What is happening to total utility?',
    correct: 'It is rising at a falling rate',
    wrong: [
      err('It is falling', 'Read a falling marginal utility as a falling total.', 'While each unit still adds something, the total goes up.', true),
      err('It is rising at a rising rate', 'Missed that the additions are shrinking.', 'Smaller additions mean a slower rise.'),
      err('It is constant', 'Took a falling marginal utility for a zero one.', 'The total is constant only where marginal utility is zero.'),
    ],
    hints: ['Marginal utility is what each unit adds to the total.'],
    working: 'Each unit adds a positive amount, but a smaller one than before.',
    explanation: 'Positive additions raise the total; shrinking additions make it rise more slowly.',
  },
  {
    stem: 'The marginal utility of one more unit is exactly zero. What is true of total utility at this point?',
    correct: 'It is at its maximum',
    wrong: [
      err('It is zero', 'Took zero marginal utility for zero total utility.', 'Zero marginal utility means the last unit added nothing, while the total stays at its high point.', true),
      err('It is falling', 'Took zero marginal utility for a negative one.', 'The total falls only when marginal utility is negative.'),
      err('It is rising at a falling rate', 'Took zero for a small positive addition.', 'A unit that adds nothing does not raise the total.'),
    ],
    hints: ['What does the extra unit add to the total?'],
    working: 'The unit adds nothing, and the next would take something away.',
    explanation: 'Where marginal utility is zero, total utility is at its maximum and constant.',
  },
  {
    stem: 'Marginal utility has become negative. What happens to total utility as one more unit is consumed?',
    correct: 'It falls',
    wrong: [
      err('It stops changing', 'Took negative marginal utility for zero.', 'The total stops changing only where marginal utility is zero.', true),
      err('It rises at a falling rate', 'Took a negative addition for a small positive one.', 'A negative addition reduces the total.'),
      err('It rises at a rising rate', 'Ignored the minus sign.', 'A negative addition takes away from the total.'),
    ],
    hints: ['Add a negative number to the total.'],
    working: 'The extra unit takes away from the total.',
    explanation: 'When marginal utility is negative, total utility starts to decrease.',
  },
  {
    stem: 'For the very first unit consumed, how are total utility and marginal utility related?',
    correct: 'They are equal',
    wrong: [
      err('Total utility is greater than marginal utility', 'Applied the later pattern to the first unit.', 'There is nothing yet to add to, so the first unit’s utility is the whole total.', true),
      err('Marginal utility is greater than total utility', 'Reversed the two measures.', 'With positive marginal utility the total is never smaller than the last addition.'),
      err('Total utility is zero', 'Took the row for no units.', 'Total utility is zero only before anything is consumed.'),
    ],
    hints: ['Total utility is the sum of marginal utilities. How many are there so far?'],
    working: 'The sum has one term, so the total equals that term.',
    explanation: 'At the first unit, TU = MU.',
  },
  {
    stem: 'Total utility is rising, and each step up is larger than the step before. What is marginal utility doing?',
    correct: 'It is positive and rising',
    wrong: [
      err('It is positive and falling', 'Took the usual later pattern for this one.', 'Falling marginal utility would make each step up smaller.', true),
      err('It is negative and rising', 'Gave the wrong sign.', 'A negative addition would make the total fall.'),
      err('It is zero at each unit', 'Took a rising total for a constant one.', 'With zero additions the total would not rise at all.'),
    ],
    hints: ['Each step up in the total is one marginal utility.'],
    working: 'The steps are the marginal utilities, and they are positive and growing.',
    explanation: 'A total that rises faster and faster has marginal utility that is positive and rising.',
  },
  {
    stem: 'Total utility is still rising, but each step up is smaller than the last. What can be said of marginal utility?',
    correct: 'It is positive and falling',
    wrong: [
      err('It is negative and falling', 'Took a slower rise for a fall.', 'The total falls only when marginal utility is negative. Here it still rises.', true),
      err('It is positive and rising', 'Reversed the change in the steps.', 'Rising marginal utility would make each step larger.'),
      err('It is zero at each unit', 'Took a slower rise for no rise.', 'With zero additions the total would stay the same.'),
    ],
    hints: ['Is something still being added? Is it more or less than before?'],
    working: 'Each unit still adds something, but less than the one before.',
    explanation: 'A total that rises more and more slowly has marginal utility that is positive and falling.',
  },
  {
    stem: 'With one more unit, total utility has just begun to fall. What is the marginal utility of that unit?',
    correct: 'Below zero',
    wrong: [
      err('Exactly zero', 'Took a falling total for a constant one.', 'At zero the total would stay the same.', true),
      err('Above zero', 'Forgot that a positive addition raises the total.', 'A positive addition would raise the total.'),
      err('Equal to the total', 'Mixed up the two measures.', 'The two are equal only at the first unit.'),
    ],
    hints: ['What must be added to a total to make it smaller?'],
    working: 'A total falls only when something negative is added.',
    explanation: 'Once total utility falls, marginal utility is negative.',
  },
  {
    stem: 'How is total utility found from a list of marginal utilities?',
    correct: 'Add them up, from the first unit to the last',
    wrong: [
      err('Take the marginal utility of the last unit', 'Took the last addition for the whole.', 'The last unit’s figure leaves out all the units before it.', true),
      err('Multiply the last one by the number of units', 'Gave every unit the utility of the last.', 'Earlier units usually add more than the last one.'),
      err('Take the average of all the units consumed', 'Took an average for a total.', 'An average is the total divided by the units.'),
    ],
    hints: ['Each figure in the list is one addition.'],
    working: 'TU = MU₁ + MU₂ + MU₃ and so on.',
    explanation: 'Total utility is the sum of all the marginal utilities.',
  },
  {
    stem: 'Total utility is 60 utils at 5 units and still 60 utils at 6 units. What is the marginal utility of the sixth unit?',
    correct: 'Zero',
    wrong: [
      err('60 utils', 'Gave the total and not the addition.', '60 utils is the utility of all the units together.', true),
      err('10 utils', 'Gave the average of the six units.', '60 ÷ 6 is the average. The sixth unit itself added nothing.'),
      err('12 utils', 'Gave the average of the first five units.', '60 ÷ 5 is an average. The question asks what the sixth unit added.'),
    ],
    hints: ['How much did the sixth unit add?'],
    working: '60 − 60 = 0 utils',
    explanation: 'The total has not moved, so the sixth unit added nothing.',
  },
  {
    stem: 'A curve of total utility reaches its highest point at 7 units. Where is the marginal utility curve at 7 units?',
    correct: 'On the horizontal axis',
    wrong: [
      err('At its own highest point', 'Thought that both curves peak together.', 'Marginal utility is at its highest long before the total is.', true),
      err('Below the horizontal axis', 'Went past the peak of the total.', 'It goes below the axis only after the peak.'),
      err('On the vertical axis', 'Mixed up the two axes.', 'The vertical axis stands for no units at all.'),
    ],
    hints: ['What is the value of marginal utility when the total is at its peak?'],
    working: 'At the peak of the total, marginal utility is zero.',
    explanation: 'A value of zero lies on the horizontal axis, so the marginal utility curve meets that axis there.',
  },
], [], 2);

export const partialScheduleTemplate: Template<McqQuestion> = {
  ...mcqMeta('gap-in-the-schedule', 'c2', 'complex', 2),
  generate: withRetries((rng): McqBody | null => {
    const u = utility(rng);
    const good = rng.pick(GOODS);
    const tu2 = at(u.tu, 1);
    const tu5 = at(u.tu, 4);
    const mu3 = at(u.mu, 2);
    const mu5 = at(u.mu, 4);
    const ans = at(u.mu, 3);
    return figureMcq(rng, {
      prompt: rich(`Part of ${person(rng)}’s utility schedule for ${good.many} has been lost. From what remains, find the marginal utility of unit 4.`, [
        table(['Units', 'Total utility (utils)', 'Marginal utility (utils)'], [
          ['1', '—', '—'],
          ['2', count(tu2), '—'],
          ['3', '—', count(mu3)],
          ['4', '—', '—'],
          ['5', count(tu5), count(mu5)],
        ]),
      ]),
      conventions: [CONTINUOUS],
      hints: ['First find total utility at 3 units, going up from 2.', 'Then find total utility at 4 units, coming down from 5.'],
      working: [
        { title: 'Total at 3 units', text: `${count(tu2)} + ${count(mu3)} = ${count(tu2 + mu3)} utils` },
        { title: 'Total at 4 units', text: `${count(tu5)} − ${count(mu5)} = ${count(tu5 - mu5)} utils` },
        { title: 'Unit 4', text: `${count(tu5 - mu5)} − ${count(tu2 + mu3)} = ${count(ans)} utils` },
      ],
      explanation: 'A marginal utility is the step between two totals, so find the totals on each side of unit 4.',
      answer: ans,
      errors: exactAt(
        [
          err(tu5 - tu2 - mu3, 'Took the total at 5 units as the total at 4.', 'The figure in the fifth row includes unit 5, which must come off.', true),
          err(tu5 - tu2, 'Took the whole step from 2 to 5 units.', 'That step covers units 3, 4 and 5 together.'),
          err(tu5 - mu5 - mu3, 'Left out the total at 2 units.', 'The total at 3 units is the total at 2 plus the third unit’s marginal utility.'),
          err((tu5 - tu2) / 3, 'Took the average of units 3 to 5.', 'Marginal utility falls from unit to unit, so an average is not unit 4’s figure.'),
          err((tu5 - tu2 - mu3) / 2, 'Split the step from 3 to 5 units equally between units 4 and 5.', 'Unit 5’s marginal utility is given, so the total at 4 units comes from taking it off the total at 5; the two units do not add the same.'),
        ],
        0,
      ),
      format: UTILS,
    });
  }),
  verify(q) {
    const rows = rowsOf(q);
    const tu2 = amount(at(rows, 1)[1]);
    const mu3 = amount(at(rows, 2)[2]);
    const tu5 = amount(at(rows, 4)[1]);
    const mu5 = amount(at(rows, 4)[2]);
    return shows(q, tu5 - mu5 - (tu2 + mu3));
  },
};

// ---------------------------------------------------------------- c3: the law

export const lawStatementTemplate = wordTemplate('law-of-diminishing-marginal-utility', 'c3', 'easy', [
  {
    stem: 'What does the law of diminishing marginal utility say?',
    correct: 'Each extra unit of a good adds less satisfaction than the last',
    wrong: [
      err('Total satisfaction from a good falls with every extra unit taken', 'Took total utility for marginal utility.', 'The law is about the extra from each unit. Total utility keeps rising while that extra is positive.', true),
      err('A consumer buys more of a good when its price falls', 'Gave the law of demand.', 'That is about price and quantity; this law is about satisfaction from units.'),
      err('Each extra unit of a good costs more than the unit before it', 'Took a statement about cost for one about satisfaction.', 'The law concerns what a consumer gets, not what a unit costs.'),
    ],
    hints: ['Which word in the law’s name tells you what is shrinking?'],
    working: 'The law concerns marginal utility: the extra satisfaction from one more unit.',
    explanation: 'As a consumer takes more units, the extra satisfaction from each further unit goes on falling.',
  },
  {
    stem: 'As a consumer takes more and more units of a good, which measure does the law of diminishing marginal utility say goes on declining?',
    correct: 'The utility added by each extra unit',
    wrong: [
      err('The total utility from all units, starting from the first unit', 'Took total utility for marginal utility.', 'Total utility rises as long as marginal utility is positive.', true),
      err('The price of the good', 'Took a statement about satisfaction for one about price.', 'The law says nothing about the good’s price.'),
      err('The income of the consumer', 'Brought in income.', 'The consumer’s income is held unchanged.'),
    ],
    hints: ['Marginal means the extra from one more.'],
    working: 'It is marginal utility, not total utility, that declines.',
    explanation: 'It is the marginal and not the total utility that declines with more consumption.',
  },
  {
    stem: 'On which fact about wants does the law of diminishing marginal utility rest?',
    correct: 'Each single want can be satisfied',
    wrong: [
      err('Wants as a whole are limited', 'Took one want being satiable for all wants being satiable.', 'Wants as a whole are virtually unlimited; it is each single want that is satiable.', true),
      err('Every want is felt with equal force', 'Ignored differences of intensity.', 'Wants differ in intensity, and a want grows weaker as it is met.'),
      err('Wants stay the same for life', 'Treated wants as fixed.', 'Tastes are held unchanged only as an assumption of the law.'),
    ],
    hints: ['What happens to a want as you go on meeting it?'],
    working: 'As the want is met, its intensity falls, so each further unit adds less.',
    explanation: 'Because each want is satiable, its intensity falls as more units are consumed.',
  },
  {
    stem: 'A child enjoys the second mango less than the first and the third less than the second. Which law does this show?',
    correct: 'The law of diminishing marginal utility',
    wrong: [
      err('The law of demand', 'Took a law about price for one about satisfaction.', 'That law links price with the quantity bought. No price changes here.', true),
      err('The law of equi-marginal utility', 'Took a rule for several goods for one about a single good.', 'That law is about dividing money among several goods.'),
      err('The law of diminishing returns', 'Took a law of production for one of consumption.', 'That law is about output from more of one input.'),
    ],
    hints: ['Is this about price, output, several goods, or one good taken again and again?'],
    working: 'The extra satisfaction falls with each mango.',
    explanation: 'One good is taken unit after unit and each adds less, as the law says.',
  },
  {
    stem: 'A person drinks cups of tea one after another. According to the law of diminishing marginal utility, how does the fourth cup compare with the third?',
    correct: 'It adds less satisfaction than the third',
    wrong: [
      err('It adds the same satisfaction as the third', 'Took all units to give equal satisfaction.', 'As the want is met, each further cup adds less.', true),
      err('It adds more satisfaction than the third', 'Reversed the law.', 'The extra satisfaction goes down and not up.'),
      err('It adds as much as the first three together', 'Mixed up a marginal and a total figure.', 'The total of three cups is far more than one further cup can add.'),
    ],
    hints: ['What happens to the want for tea after three cups?'],
    working: 'By the fourth cup the want for tea is weaker than at the third.',
    explanation: 'The law says that marginal utility falls as more units are taken.',
  },
  {
    stem: 'A buyer will pay less for each further unit of a good. How does the law of diminishing marginal utility explain this?',
    correct: 'Each further unit adds less satisfaction',
    wrong: [
      err('Each further unit costs less to produce', 'Looked at cost and not at satisfaction.', 'The law is about what the buyer feels and not what the maker spends.', true),
      err('Each further unit is of a poorer quality', 'Forgot that the units are alike.', 'The law takes all units to be the same.'),
      err('Each further unit lowers the buyer’s income', 'Brought in income.', 'The law takes the consumer’s income as unchanged.'),
    ],
    hints: ['A buyer pays for satisfaction. What happens to it?'],
    working: 'Less extra satisfaction is worth less money to the buyer.',
    explanation: 'As marginal utility falls, so does the price that the buyer is ready to pay.',
  },
  {
    stem: 'Four units of a good are taken one after another. Which set of marginal utilities, in utils, agrees with the law of diminishing marginal utility?',
    correct: '20, 14, 9, 3',
    wrong: [
      err('3, 9, 14, 20', 'Read the list in the wrong direction.', 'Here each unit adds more than the one before.', true),
      err('11, 11, 11, 11', 'Took every unit to add the same.', 'The law says that each unit adds less than the last.'),
      err('14, 20, 9, 3', 'Missed the rise at the second unit.', 'The second unit adds more than the first, which the law does not allow.'),
    ],
    hints: ['Check each figure against the one before it.'],
    working: '20 is more than 14, 14 is more than 9, and 9 is more than 3.',
    explanation: 'Only this list falls at every step.',
  },
  {
    stem: 'In the law of diminishing marginal utility, one thing changes and the rest are held the same. What changes?',
    correct: 'The number of units consumed',
    wrong: [
      err('The price of the good consumed', 'Took the law of demand for this law.', 'The law of demand is the one about a change in price.', true),
      err('The income of the consumer', 'Brought in income.', 'Income is held the same.'),
      err('The tastes of the consumer', 'Let an assumption change.', 'Tastes are held the same, or the units could not be compared.'),
    ],
    hints: ['The law begins: as a person consumes more and more …'],
    working: 'The law follows what happens as more units are taken.',
    explanation: 'More units are consumed, and with all else the same each adds less.',
  },
  {
    stem: 'A fifth laddu gives less pleasure than the fourth, but it still gives some. What has happened to utility?',
    correct: 'Marginal utility has fallen and total utility has risen',
    wrong: [
      err('Marginal utility has fallen and total utility has fallen too', 'Took a smaller addition for a loss.', 'The fifth laddu still adds something, so the total goes up.', true),
      err('Marginal utility has risen and total utility has fallen', 'Swapped the two measures.', 'The fifth adds less than the fourth, so it is marginal utility that has fallen.'),
      err('Marginal utility has fallen and total utility is unchanged', 'Took a small addition for none.', 'The total is unchanged only when the last unit adds nothing.'),
    ],
    hints: ['Ask what the fifth adds, and whether that is more or less than the fourth added.'],
    working: 'The fifth adds less than the fourth, yet more than nothing.',
    explanation: 'While marginal utility falls but stays positive, total utility goes on rising.',
  },
  {
    stem: 'Water is vital, yet a home with plenty of it puts little value on one more glass. How does the law explain this?',
    correct: 'With so much already used, one more glass adds little',
    wrong: [
      err('Water has little power to satisfy any human want', 'Took a low marginal utility for a low total.', 'The total utility of water is very great. Only the last glass adds little.', true),
      err('Water has a low price, and a low price means low utility', 'Reasoned from price to utility.', 'The low value of one more glass comes from the large amount used.'),
      err('Water is a free gift, so it lies outside the law', 'Took a free good for an exception.', 'The law applies to free goods as well.'),
    ],
    hints: ['Think of the last glass, not of all water.'],
    working: 'Many units have been used, so the marginal utility of one more is small.',
    explanation: 'Total utility is large, but marginal utility is small when many units are used.',
  },
], [], 3);

const LAW_GAP = 'Consumption must be continuous, with no long gap between units';
const LAW_SIZE = 'Units must be of a standard, suitable size';
const LAW_SAME = 'Units must be identical in all respects';
const LAW_TASTE = 'Tastes and habits must stay unchanged';
const LAW_GOLD = 'The law may not apply to things like gold and cash, where having more can raise the desire for more';

const LAW_WRONG = [
  err(LAW_GAP, 'Blamed a time gap.', 'A gap matters only when the units are spread out in time.'),
  err(LAW_SIZE, 'Blamed the size of the unit.', 'Unit size matters only when a unit is too small to meet the want.'),
  err(LAW_SAME, 'Blamed a difference between units.', 'This applies only when the units differ from one another.'),
  err(LAW_TASTE, 'Blamed a change of taste.', 'This applies only when the consumer’s liking has changed.'),
  err(LAW_GOLD, 'Reached for the exception for gold and cash.', 'That exception concerns things where having more raises the desire for more.'),
];

const lawItem = (stem: string, correct: string, working: string): WordItem => ({
  stem,
  correct,
  wrong: othersWithKey(LAW_WRONG, correct),
  hints: ['Go through the conditions: same units, standard size, no gap, unchanged tastes.'],
  working,
  explanation: 'The law holds only under its assumptions, so a case that breaks one of them does not disprove it.',
});

export const lawAssumptionsTemplate = wordTemplate('assumption-of-the-law', 'c3', 'medium', [
  lawItem('A very thirsty runner is handed water a few drops at a time, and the second lot of drops satisfies more than the first. Which condition of the law is not met?', LAW_SIZE, 'A few drops are too small a unit to meet the want.'),
  lawItem('A family enjoys the same restaurant meal as much on its second visit, a month after the first. Which condition of the law is not met?', LAW_GAP, 'A month separates the two units.'),
  lawItem('Over one evening a listener plays one song three times. The third playing gives more pleasure than the first, because the listener has grown to love the song. Which condition of the law is not met?', LAW_TASTE, 'The song and the sitting are the same; the listener’s liking has changed along the way.'),
  lawItem('A diner’s second dish is a far better dish than the first and gives more satisfaction. Which condition of the law is not met?', LAW_SAME, 'The two dishes are not the same good.'),
  lawItem('A collector’s wish for one more gold coin grows stronger with every coin added. Which point about the law explains this?', LAW_GOLD, 'A larger stock of gold can raise the desire for it.'),
  lawItem('A hungry child is given cooked rice one grain at a time, and each grain is more welcome than the one before. Which condition of the law is not met?', LAW_SIZE, 'One grain is far too small a unit to begin to meet the want.'),
  lawItem('A guest eats one samosa in the morning and another late at night, and enjoys both equally. Which condition of the law is not met?', LAW_GAP, 'The want for a snack has had the whole day to return.'),
  lawItem('A second cup of coffee, made from a finer blend, pleases a visitor more than the first. Which condition of the law is not met?', LAW_SAME, 'The two cups are not the same good.'),
  lawItem('Halfway through a bowl of olives a diner who disliked them begins to like them, and each later olive pleases more. Which condition of the law is not met?', LAW_TASTE, 'The olives are alike and are eaten without a break; it is the diner’s liking that has changed.'),
  lawItem('A trader’s desire for cash grows with every lakh added to the pile. Which point about the law explains this?', LAW_GOLD, 'Having more cash can make a person want still more of it.'),
], [], 2);

const LAW_STEPS = [
  [12, 9, 6, 2],
  [10, 8, 5, 3],
  [14, 9, 7, 4],
  [15, 11, 6, 2],
  [13, 10, 7, 3],
] as const;

const falling = (xs: number[]) => xs.every((x, i) => i === 0 || x < at(xs, i - 1));

export const scheduleShowingLawTemplate: Template<McqQuestion> = {
  ...mcqMeta('schedule-that-shows-the-law', 'c3', 'complex'),
  generate: withRetries((rng): McqBody | null => {
    const k = rng.pick([1, 2, 3]);
    const d = rng.pick(LAW_STEPS).map((x) => x * k) as [number, number, number, number];
    const [a, b, c, e] = rng.shuffle(['Meera', 'Arjun', 'Farah', 'Rohan', 'Kavya', 'Imran', 'Neha', 'Anil']) as [string, string, string, string];
    const good = rng.pick(GOODS);
    const columns: [string, number[]][] = rng.shuffle<[string, number[]]>([
      [a, d],
      [b, [...d].reverse()],
      [c, [d[1], d[1], d[1], d[1]]],
      [e, [d[1], d[0], d[2], d[3]]],
    ]);
    const totals = columns.map(([, steps]) => utilityFrom(steps).tu);
    const rows = [0, 1, 2, 3].map((i) => [String(i + 1), ...totals.map((t) => count(at(t, i)))]);
    return textMcq(rng, {
      prompt: rich(`The table gives the total utility in utils that four consumers get from ${good.many}. Whose marginal utility diminishes at every unit?`, [
        table(['Units', ...columns.map(([n]) => n)], rows),
      ]),
      conventions: [CONTINUOUS],
      hints: ['Find each person’s marginal utilities first.', 'All four totals rise, so the rise alone tells you nothing.'],
      working: [
        { title: `Marginal utilities for ${a}`, text: `${d.map(count).join(', ')} utils` },
        { title: 'Check', text: 'Each addition is smaller than the one before.' },
      ],
      explanation: `${a}’s total rises by less at each step, which is what the law describes.`,
      correct: a,
      errors: [
        err(e, 'Looked only at the later units.', `${e}’s marginal utility rises at the second unit before it falls.`, true),
        err(b, 'Took the total that speeds up as showing the law.', `${b}’s additions grow, so marginal utility is rising.`),
        err(c, 'Took equal additions as diminishing.', `${c}’s additions stay the same, so marginal utility is constant.`),
      ],
    });
  }),
  verify(q) {
    const head = q.prompt.tables?.[0]?.head ?? [];
    const hits = head.slice(1).filter((_, c) => {
      const tu = columnOf(q, c + 1);
      return falling(tu.map((t, i) => t - (i === 0 ? 0 : at(tu, i - 1))));
    });
    return hits.length === 1 && answerText(q) === hits[0];
  },
};

// ---------------------------------------------------------------- c4: spending across goods

export const equalRatioTemplate = wordTemplate('equal-marginal-utility-per-rupee', 'c4', 'easy', [
  {
    stem: 'A consumer divides a fixed income between goods X and Y. At the division that gives the greatest satisfaction, which condition holds?',
    correct: 'MU of X ÷ price of X = MU of Y ÷ price of Y',
    wrong: [
      err('MU of X = MU of Y', 'Equated marginal utilities and ignored prices.', 'A dearer good must give more utility to be worth its price, so each MU is divided by its price.', true),
      err('Price of X = price of Y', 'Equated the prices.', 'Prices are given by the market; the consumer adjusts quantities.'),
      err('Total utility of X = total utility of Y', 'Equated total utilities.', 'What is equalised is the extra from the last rupee on each good.'),
      err('MU of X × price of X = MU of Y × price of Y', 'Multiplied by price instead of dividing.', 'Utility per rupee is MU divided by price.'),
    ],
    hints: ['Compare what the last rupee buys on each good.'],
    working: 'If the last rupee gives more on one good, moving spending to it raises satisfaction.',
    explanation: 'Satisfaction is greatest when the last rupee spent on each good adds the same utility.',
  },
  {
    stem: 'What does marginal utility divided by price tell a consumer about a good?',
    correct: 'The satisfaction added by the last rupee spent on it',
    wrong: [
      err('The total satisfaction from the good', 'Took a marginal figure for a total.', 'It looks only at the last unit, so it says nothing about the whole.', true),
      err('The most the consumer would pay for the good', 'Took it for worth in rupees.', 'That is the marginal utility itself expressed in money.'),
      err('The quantity of the good that the consumer will buy', 'Took it for a quantity.', 'It is utility per rupee, not a quantity.'),
    ],
    hints: ['Utils divided by rupees gives utils per what?'],
    working: 'Utils ÷ rupees = utils per rupee at the margin.',
    explanation: 'It measures how much satisfaction the last rupee on that good brings.',
  },
  {
    stem: 'The last rupee spent on tea adds more utility than the last rupee spent on biscuits. What should the consumer do to raise satisfaction?',
    correct: 'Move spending from biscuits to tea',
    wrong: [
      err('Move spending from tea to biscuits', 'Reversed the rule.', 'A rupee moved to the good with more utility per rupee gains more than it gives up.', true),
      err('Leave spending as it is', 'Took this as the best division.', 'At the best division the last rupee adds the same on both goods.'),
      err('Spend less on both and hold the rest as cash', 'Thought cutting both helps.', 'The gain comes from shifting between the goods, not from spending less.'),
    ],
    hints: ['Where does a rupee do more?'],
    working: 'Each rupee moved gains more on tea than it loses on biscuits.',
    explanation: 'As spending moves to tea, its marginal utility falls and that of biscuits rises, until the two are equal per rupee.',
  },
  {
    stem: 'Rice gives 80 utils for the last ₹ 20 spent on it, and dal gives 90 utils for the last ₹ 30. Where does the last rupee do more?',
    correct: 'On rice, with 4 utils a rupee',
    wrong: [
      err('On dal, with 90 utils in all', 'Compared the utils and ignored the money.', 'The 90 utils cost ₹ 30. That is only 3 utils a rupee.', true),
      err('On dal, with 3 utils a rupee', 'Chose the lower figure.', '4 utils a rupee on rice is more than 3 on dal.'),
      err('On neither, as both do the same', 'Did not divide by the money spent.', '80 ÷ 20 and 90 ÷ 30 are not equal.'),
    ],
    hints: ['Divide the utils by the rupees for each good.'],
    working: '80 ÷ 20 = 4 utils a rupee; 90 ÷ 30 = 3 utils a rupee',
    explanation: 'What counts is utility per rupee, and that is higher on rice.',
  },
  {
    stem: 'Which name is given to the rule that spending is best divided when the last rupee on each good adds equal utility?',
    correct: 'The law of equi-marginal utility',
    wrong: [
      err('The law of diminishing marginal utility', 'Took the law for one good for the rule for many.', 'That law is about more units of a single good.', true),
      err('The law of variable proportions', 'Took a law of production.', 'That law is about output from more of one input.'),
      err('The law of demand and supply', 'Took the working of a market.', 'That is about how a price is settled.'),
    ],
    hints: ['Equal at the margin, across goods.'],
    working: 'Equal utility at the margin gives the rule its name.',
    explanation: 'The law of equi-marginal utility is about spreading money across goods.',
  },
  {
    stem: 'At present the last rupee adds 6 utils on every good that a consumer buys. What should the consumer do to raise satisfaction?',
    correct: 'Leave the spending as it is',
    wrong: [
      err('Move spending to the cheapest good', 'Looked at price alone.', 'A rupee does the same work on every good, so a move gains nothing.', true),
      err('Move spending to the dearest good', 'Took a high price for high satisfaction.', 'Utility per rupee is already the same on the dearest good.'),
      err('Buy the same quantity of each good', 'Equated quantities.', 'The rule equates utility per rupee and not quantities.'),
    ],
    hints: ['Is there any good on which a rupee does more?'],
    working: '6 = 6 on every good, so no move gains anything.',
    explanation: 'When the last rupee adds the same on all goods, satisfaction is already greatest.',
  },
  {
    stem: 'A consumer keeps moving rupees from biscuits to tea. What happens to the marginal utility of tea, and why?',
    correct: 'It falls, because more tea is being bought',
    wrong: [
      err('It rises, because more money goes to tea', 'Took more spending for more utility at the margin.', 'More units mean a lower marginal utility.', true),
      err('It stays the same, because the price is the same', 'Tied marginal utility to price.', 'It depends on how many units are taken.'),
      err('It falls, because the price of tea goes up', 'Gave the wrong reason.', 'One buyer’s spending does not change the price here. The quantity has changed.'),
    ],
    hints: ['Recall the law of diminishing marginal utility.'],
    working: 'More units of tea are bought, so each adds less than the last.',
    explanation: 'This is why the moving stops: utility per rupee on tea comes down until it equals that on biscuits.',
  },
  {
    stem: 'The price of one good falls, and its marginal utility is as before. What happens to its marginal utility per rupee?',
    correct: 'It rises, so more of the good is bought',
    wrong: [
      err('It falls, so less of the good is bought', 'Divided the wrong way round.', 'The same utility divided by a smaller price is a larger figure.', true),
      err('It stays the same, so nothing is changed', 'Forgot that price is part of the ratio.', 'The ratio is marginal utility ÷ price, and the price has changed.'),
      err('It becomes zero, so none of it is bought', 'Took a lower price for lower utility.', 'The good still satisfies the same want.'),
    ],
    hints: ['The ratio is MU ÷ price. What happens to it when the lower number falls?'],
    working: 'The same MU ÷ a lower price gives a larger ratio.',
    explanation: 'A rupee now does more on this good, so spending moves to it. This is one reason why demand grows when price falls.',
  },
  {
    stem: 'Good X costs ₹ 10 and good Y costs ₹ 30. At the best division of spending, the marginal utility of X is 50 utils. What is that of Y?',
    correct: '150 utils',
    wrong: [
      err('50 utils', 'Equated marginal utilities and ignored prices.', '50 ÷ 30 is far less than 50 ÷ 10. The ratios must be equal.', true),
      err('17 utils', 'Divided by the price ratio.', 'A dearer good must have a higher marginal utility, not a lower one.'),
      err('70 utils', 'Added the gap between the prices.', 'The rule compares ratios and not differences.'),
    ],
    hints: ['Find utils per rupee on X, and give Y the same.'],
    working: '50 ÷ 10 = 5 utils a rupee; 5 × 30 = 150 utils',
    explanation: 'Y costs three times as much, so its last unit must add three times the utility.',
  },
  {
    stem: 'Why does a consumer divide marginal utility by price before comparing two goods?',
    correct: 'A unit of one good may cost more than a unit of the other',
    wrong: [
      err('A unit with a higher price always gives more utility', 'Took price for utility.', 'A dear good may give less satisfaction than a cheap one.', true),
      err('The two goods must be bought in equal quantities', 'Equated quantities.', 'The rule says nothing about equal quantities.'),
      err('The law of demand does not hold for two goods at once', 'Brought in another law.', 'That law holds for each good. It is not the reason here.'),
    ],
    hints: ['What does a buyer give up for one unit of each good?'],
    working: 'A unit is not a fair measure when prices differ, but a rupee is.',
    explanation: 'Dividing by price shows what one rupee does on each good, so the goods can be compared.',
  },
], [], 2);

export const rearrangeTemplate: Template<McqQuestion> = {
  ...mcqMeta('rearrange-spending', 'c4', 'medium', 2),
  generate: withRetries((rng): McqBody | null => {
    const [a, b] = goodPair(rng);
    const pa = rng.pick([10, 20, 25]);
    const pb = rng.pick([40, 50, 80, 100]);
    const ra = rng.int(3, 6);
    const rb = rng.int(1, 2);
    const mua = ra * pa;
    const mub = rb * pb;
    if (mua >= mub) return null;
    const rows = rng.shuffle([
      [a.name, rupees(pa), count(mua)],
      [b.name, rupees(pb), count(mub)],
    ]);
    return textMcq(rng, {
      prompt: rich(`${person(rng)} is buying ${a.name} and ${b.name}. The table gives the price of each and the marginal utility of the last unit bought. How should the spending change to raise total satisfaction?`, [
        table(['Good', 'Price', 'Marginal utility (utils)'], rows),
      ]),
      conventions: [ALL_SPENT],
      hints: ['Divide each marginal utility by its price.', 'Spend more where the last rupee does more.'],
      working: [
        { title: a.name, text: `${count(mua)} ÷ ${pa} = ${ra} utils per rupee` },
        { title: b.name, text: `${count(mub)} ÷ ${pb} = ${rb} ${rb === 1 ? 'util' : 'utils'} per rupee` },
      ],
      explanation: `The last rupee adds more on ${a.name}, even though the last unit of ${b.name} has the larger marginal utility.`,
      correct: `Spend more on ${a.name} and less on ${b.name}`,
      errors: [
        err(`Spend more on ${b.name} and less on ${a.name}`, 'Compared marginal utilities without dividing by price.', `The last unit of ${b.name} has the larger marginal utility but costs more, so it gives less per rupee.`, true),
        err('Keep the spending as it is', 'Took this as the best division.', 'The utility per rupee differs between the goods, so there is a gain from shifting.'),
        err('Spend less on both goods', 'Thought cutting both helps.', 'The whole income is spent on these goods, and the gain comes from shifting between them.'),
      ],
    });
  }),
  verify(q) {
    const rows = rowsOf(q);
    const ratio = (r: string[]) => amount(r[2]) / amount(r[1]);
    const [r0, r1] = [at(rows, 0), at(rows, 1)];
    const [hi, lo] = ratio(r0) > ratio(r1) ? [r0, r1] : [r1, r0];
    return ratio(r0) !== ratio(r1) && answerIs(q, `Spend more on ${hi[0]} and less on ${lo[0]}`);
  },
};

export const allocateTemplate: Template<McqQuestion> = {
  ...mcqMeta('best-bundle-from-marginal-utilities', 'c4', 'complex'),
  generate: withRetries((rng): McqBody | null => {
    const s = rng.pick(ALLOCATIONS);
    const [x, y] = goodPair(rng);
    const px = rng.pick([5, 10, 20]);
    const py = px * s.k;
    const [a, b] = s.best;
    const income = a * px + b * py;
    const mux = s.rx.map((r) => r * px);
    const muy = s.ry.map((r) => r * py);
    const ratio = at(s.rx, a - 1);
    const [ea, eb] = s.equalMu;
    return textMcq(rng, {
      prompt: rich(`${person(rng)} has ${rupees(income)} to spend on ${x.name} at ${rupees(px)} a unit and ${y.name} at ${rupees(py)} a unit. Which bundle gives the greatest total satisfaction?`, [
        table(['Unit', `MU of ${x.name} (utils)`, `MU of ${y.name} (utils)`], mux.map((m, i) => [String(i + 1), count(m), count(at(muy, i))])),
      ]),
      conventions: [ALL_SPENT, WHOLE_UNITS],
      hints: ['Divide each marginal utility by the good’s price.', 'Find a pair of units with equal utility per rupee that costs exactly the income.'],
      working: [
        { title: 'Utility per rupee', text: `At unit ${a} of ${x.name}: ${count(at(mux, a - 1))} ÷ ${px} = ${ratio}. At unit ${b} of ${y.name}: ${count(at(muy, b - 1))} ÷ ${py} = ${ratio}.` },
        { title: 'Spending', text: `${a} × ${rupees(px)} + ${b} × ${rupees(py)} = ${rupees(income)}` },
      ],
      explanation: 'The bundle equalises utility per rupee and uses the whole income, so no shift of spending can raise satisfaction.',
      correct: bundle(a, x, b, y),
      errors: [
        err(bundle(ea, x, eb, y), 'Equated marginal utilities and ignored prices.', 'This bundle costs the same, but only its marginal utilities match, not its marginal utilities per rupee.', true),
        err(bundle(a - 1, x, b - 1, y), 'Stopped at an equal ratio that leaves income unspent.', 'The ratios match here too, but the bundle does not use the whole income.'),
        err(bundle(a + 1, x, b + 1, y), 'Went to an equal ratio beyond the income.', 'The ratios match here too, but the bundle costs more than the income.'),
      ],
    });
  }),
  verify(q) {
    const [income, px, py] = amountsIn(q.prompt.text) as [number, number, number];
    const mux = columnOf(q, 1);
    const muy = columnOf(q, 2);
    let best = -1;
    let ties = 0;
    let found: [number, number] = [0, 0];
    for (let i = 0; i <= mux.length; i++) {
      for (let j = 0; j <= muy.length; j++) {
        if (i * px + j * py > income) continue;
        const u = sumTo(mux, i) + sumTo(muy, j);
        if (u > best) {
          best = u;
          ties = 1;
          found = [i, j];
        } else if (u === best) ties += 1;
      }
    }
    const shown = numbersIn(answerText(q));
    return ties === 1 && shown[0] === found[0] && shown[1] === found[1] && found[0] * px + found[1] * py === income;
  },
};
