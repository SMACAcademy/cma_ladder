/** K28 word templates: which part a case belongs to (c1), which revisions are fair (c5), the two standards (c1), terms, and who answers (c6). */
import type { Template } from '../api';
import { classifyTemplate, fact, factTemplate, item, matchTemplate, statementsTemplate, tfTemplate, type Fact } from '../C/costing.shared';
import { twoMarks } from './K27.shared';

type Part = 'planPrice' | 'planUse' | 'workPrice' | 'workUse';
const whichPart = classifyTemplate<Part>({
  id: 'K28.which-part-is-it',
  conceptId: 'c1',
  difficulty: 'easy',
  cats: {
    planPrice: { label: 'Planning, price or rate', means: 'This is for a standard price or rate that no longer fits the market.' },
    planUse: { label: 'Planning, usage or efficiency', means: 'This is for a standard quantity or time that no longer fits the work.' },
    workPrice: { label: 'Operating, price or rate', means: 'This is for a price or rate that differs from what the market of that time asked.' },
    workUse: { label: 'Operating, usage or efficiency', means: 'This is for a quantity or time that differs from what the work of that time needed.' },
  },
  ask: 'In which variance does the effect belong?',
  hints: ['Was the plan out of date, or did somebody do better or worse than the conditions allowed?', 'Then ask: the price of a unit, or the quantity?'],
  items: [
    item('After the budget was set, the world price of palm oil rose by a quarter for every buyer.', 'planPrice', 'workPrice', 'The whole market moved, so the standard price is out of date.'),
    item('The state raised the minimum wage in June. The standard was set in March.', 'planPrice', 'workPrice', 'Everybody has to pay the new wage.'),
    item('The rupee fell against the dollar, and an imported chemical became dearer in rupees. Its price in dollars is unchanged.', 'planPrice', 'workPrice', 'The exchange rate is beyond the control of the buyer.'),
    item('A new safety rule asks for thicker glass, so each window needs more of it than the standard says.', 'planUse', 'workUse', 'The standard quantity belongs to the old rule.'),
    item('The standard time of a seat was set for hand sewing. Since then sewing machines have been put in.', 'planUse', 'workUse', 'The work is another one now, and the old time does not fit it.'),
    item('The planners had forgotten that a tenth of the leather is lost in cutting.', 'planUse', 'workUse', 'The standard quantity was wrong from the start.'),
    item('Most of the staff is new this quarter. Their slower pace was known in the works, but not put into the standard.', 'planUse', 'workUse', 'A slower pace had to be expected, so the standard time was too short.'),
    item('The buyer ordered in a hurry and paid 6% more than others paid in the same week.', 'workPrice', 'planPrice', 'The market is the measure, and the firm paid more.'),
    item('By ordering for two months at a time, the buyer got a rebate that small orders do not get.', 'workPrice', 'planPrice', 'The price was better than what the market asked for the usual order.'),
    item('A foreman put a highly paid fitter on work that is planned for a helper.', 'workPrice', 'planUse', 'The rate for the hour was higher than the work needed.'),
    item('A roll of cloth was cut to the wrong length and thrown away.', 'workUse', 'planUse', 'The standard was right. The waste was made in the works.'),
    item('A machine was set badly for two days and used too much dye. The standard for dye is not in doubt.', 'workUse', 'planUse', 'More was used than the work needed.'),
    item('A better cutting pattern, found by the workers this month, saved some of the leather.', 'workUse', 'planUse', 'They did better than the standard of that time could expect.'),
  ],
});

type Answer = 'event' | 'error' | 'work' | 'swing';
const mayBeRevised = classifyTemplate<Answer>({
  id: 'K28.may-the-standard-be-revised',
  conceptId: 'c5',
  difficulty: 'medium',
  cats: {
    event: { label: 'Yes: an outside event changed the conditions', means: 'This needs an event that hit the whole trade or came from outside the firm, and that will last.' },
    error: { label: 'Yes: the plan held an error from the start', means: 'This needs a mistake in the plan that was there before the work began.' },
    work: { label: 'No: the cause lies in the department’s own work', means: 'This is for causes that the department could have avoided.' },
    swing: { label: 'No: it is a normal swing that will pass', means: 'This is for small or short changes that the average of the standard already covers.' },
  },
  ask: 'A manager asks for a revised standard, so that the difference becomes a planning variance. Should the request be granted?',
  hints: ['Who or what caused it, and will it last?'],
  items: [
    item('A new law makes each truck carry two drivers in place of one. The standard for transport allows for one.', 'event', 'error', 'The law binds every firm, and it is there to stay.'),
    item('A flood closed the nearest quarry for good, and stone now has to come from twice as far away.', 'event', 'swing', 'No one in the firm could prevent it, and the longer way will stay.'),
    item('The government put a new duty on imported pulp in the middle of the year.', 'event', 'error', 'The duty was not known when the plan was made, and all buyers pay it.'),
    item('The standard for paint was typed as 0.6 litres. The test sheets of the laboratory say 0.9 litres.', 'error', 'work', 'The wrong figure was in the plan before the first piece was painted.'),
    item('The planners took the price of zinc from a list that was two years old.', 'error', 'event', 'The standard was out of date on the day on which it was set.'),
    item('The standard time leaves out the drying time, which every piece has always needed.', 'error', 'work', 'The time was needed from the beginning, so the plan was too tight.'),
    item('The works used too much glue, because the nozzles had not been cleaned for weeks.', 'work', 'swing', 'Cleaning is the task of the department itself.'),
    item('Material was spoiled in the yard, as the storekeeper had not covered it before the rain that comes every June.', 'work', 'event', 'The rain is known, and the cover was forgotten.'),
    item('The rate variance is adverse, since the manager gave much of the work to staff on overtime after a slow start of the month.', 'work', 'event', 'The slow start and the overtime are matters of the department’s own planning of work.'),
    item('Usage of thread was 0.4% above the standard this week, after 0.5% below it last week.', 'swing', 'work', 'Such changes to both sides cancel over time.'),
    item('The price of onions was 3% above the average of the season for four days. The standard is a price for the season.', 'swing', 'event', 'An average covers days above it and days below it.'),
    item('One batch took an hour longer than the standard. The twenty batches before it were on both sides of the standard.', 'swing', 'work', 'A single result a little off the average is no reason to change the plan.'),
  ],
});

const LEVELS: Fact[] = [
  fact('The planning variance compares the original standard with the revised one.', 'The planning variance compares the original standard with the actual cost.', 'It shows how far the plan was from what would have been fair.'),
  fact('The operating variance compares the revised standard with the actual result.', 'The operating variance compares the original standard with the actual result.', 'It measures people against the conditions in which they worked.'),
  fact('Planning and operating variance add up to the usual variance.', 'Planning and operating variance are found by two systems and cannot be added.', 'They split the same difference at the revised standard.'),
  fact('Both standards are taken for the output that was made.', 'The original standard is taken for the output that was planned.', 'Otherwise the change in output would get into the planning variance.'),
  fact('The revised standard is set with what is known after the period.', 'The revised standard is set before the period begins.', 'It says what a fair standard would have been, seen from the end.'),
  fact('A nil price variance may hide an outdated plan and a poor purchase.', 'A nil price variance shows that both the plan and the purchase were right.', 'A favourable planning part and an adverse operating part of the same size cancel.'),
  fact('A planning variance can be favourable.', 'A planning variance is always adverse.', 'If prices fall for everybody, the old standard was too high.'),
  fact('If the standard is not revised, the whole variance is an operating one.', 'If the standard is not revised, the whole variance is a planning one.', 'Without a second standard there is nothing to split off.'),
  fact('In the market size and market share variances, market size is the planning part.', 'In the market size and market share variances, market share is the planning part.', 'The size of the market is outside the control of the sales office, and its share is not.'),
  fact('Splitting a variance does not change the actual profit.', 'Splitting a variance raises the actual profit by the planning part.', 'Only the explanation of the difference changes.'),
  fact('If only the price standard is revised, usage has no planning part.', 'If only the price standard is revised, usage and price get equal planning parts.', 'The two standard quantities are the same, so nothing lies between them.'),
  fact('Operating usage may be valued at the original or at the revised price, so the custom has to be stated.', 'Operating usage has to be valued at the price that was paid.', 'Both standard prices are in use. The total of all the variances is the same.'),
];
const levelFacts = factTemplate({
  id: 'K28.true-two-standards',
  conceptId: 'c1',
  difficulty: 'medium',
  about: 'planning and operating variances',
  hints: ['Three figures stand in a row: original standard, revised standard, actual.'],
  facts: LEVELS,
});

const REVISION: Fact[] = [
  fact('The case for a revised standard should be judged by someone other than the manager who gains from it.', 'The case for a revised standard is best judged by the manager whose variance it changes.', 'Otherwise every poor result would be called a planning error.'),
  fact('The original standard stays on record beside the revised one.', 'The original standard is wiped out once a revised one is set.', 'The planning variance is the distance between the two.'),
  fact('A revision needs a reason that can be checked, such as a published price or a new law.', 'A revision needs only the word of the department that asks for it.', 'The new figure must not rest on the wish to look better.'),
  fact('Favourable changes in the market call for a revision as much as adverse ones.', 'Only adverse changes in the market call for a revision.', 'Otherwise managers would be paid for luck and excused for bad luck.'),
  fact('Frequent revisions make it hard to know what target people are working to.', 'Frequent revisions make targets clearer for the people who work.', 'A target that moves every week is no target.'),
  fact('A revised standard known only after the month cannot have guided the work of that month.', 'A revised standard known only after the month guides the work of that month better.', 'It serves the judgement afterwards, and the plan of the next period.'),
  fact('Planning variances help to make the next plan better.', 'Planning variances have no use, since nobody can control them.', 'They show which forecasts were poor and which prices should be watched.'),
  fact('A revision takes time and money, so it is kept for large and lasting changes.', 'A revision should be made for every change, however small.', 'Small swings are part of what an average standard covers.'),
  fact('A manager can still be asked how the department reacted to an outside event.', 'After an outside event nothing can be asked of a manager.', 'The price may be given, but the amount used, the source and the timing can be chosen.'),
  fact('A standard should not be revised for waste that the department could have avoided.', 'A standard should be revised for any waste, as it cannot be undone.', 'Such waste is exactly what the operating variance has to show.'),
  fact('Some planning variances could have been avoided with better forecasts.', 'No planning variance could ever have been avoided.', 'Facts that were known and not used are the fault of the planners.'),
  fact('With an outdated standard, people may stop taking the reports seriously.', 'With an outdated standard, people work harder to reach it.', 'Nobody feels answerable for a gap that everyone knows to be false.'),
];
const revisionFacts = factTemplate({
  id: 'K28.true-revising-a-standard',
  conceptId: 'c5',
  difficulty: 'easy',
  about: 'the revision of a standard after the period',
  hints: ['Who gains from the revision, and what does it show the next planner?'],
  facts: REVISION,
});

const statements = statementsTemplate({
  id: 'K28.three-statements-two-standards',
  conceptId: 'c5',
  difficulty: 'complex',
  about: 'original and revised standards',
  hints: ['Take each statement by itself.', 'Ask which two of the three figures it compares, and who gains from it.'],
  facts: [...LEVELS, ...REVISION],
});

const match = matchTemplate({
  id: 'K28.match-the-parts',
  conceptId: 'c3',
  difficulty: 'medium',
  intro: 'Match each variance with its formula. SQ and SP are the original standard, RQ and RP the revised one, and AQ and AP the actual figures.',
  heads: ['Variance', 'Formula'],
  pairs: [
    ['Planning part of price', '(SP − RP) × AQ'],
    ['Operating part of price', '(RP − AP) × AQ'],
    ['Planning part of usage', '(SQ − RQ) × SP'],
    ['Operating part of usage', '(RQ − AQ) × SP'],
    ['Whole price variance', '(SP − AP) × AQ'],
    ['Whole usage variance', '(SQ − AQ) × SP'],
  ],
  hints: ['Planning goes from the original to the revised standard, and operating from there to the actual figure.'],
});

const tf = tfTemplate({
  id: 'K28.tf-who-answers',
  conceptId: 'c6',
  difficulty: 'medium',
  hints: ['Could this person have changed the cause?'],
  facts: [
    fact('The buyer answers for the operating part of the price variance.', 'The buyer answers for the planning part of the price variance.', 'The buyer can beat the market of the month, but cannot move it.'),
    fact('The planners answer for forecasts that were known and not used.', 'The planners answer for events that nobody could foresee.', 'They can only use what was known when the plan was made.'),
    fact('A sales manager may be praised in a month in which sales fell below the budget.', 'A sales manager can never be praised in a month in which sales fell below the budget.', 'If the market shrank even more, the firm has gained a larger share of it.'),
    fact('A bonus on the usual price variance may pay a buyer for a fall of the market.', 'A bonus on the usual price variance pays a buyer only for skill.', 'Prices that fall for everybody make the variance favourable by themselves.'),
    fact('A large planning variance is a reason to look at the way in which forecasts are made.', 'A large planning variance is a reason to blame the works.', 'It lies between two standards, before any work is done.'),
    fact('An adverse operating variance may stand behind a favourable total.', 'An adverse operating variance cannot stand behind a favourable total.', 'A favourable planning part may be the larger one and hide it.'),
    fact('The treasurer, and not the buyer, may have to explain a loss on the exchange rate.', 'The buyer, and not the treasurer, always has to explain a loss on the exchange rate.', 'Cover against a change of the rate is a matter of finance.'),
    fact('After a lasting change, the revised standard becomes the plan of the next period.', 'After a lasting change, the original standard should stay the plan of the next period.', 'If the old standard is kept, the same planning variance will come back every month.'),
    fact('If a dearer material was bought because the design was changed, the designers should be asked too.', 'If a dearer material was bought because the design was changed, only the buyer should be asked.', 'The buyer has to buy what the design asks for.'),
    fact('A works manager can be asked for the operating usage variance even in a month of new methods.', 'A works manager cannot be asked for any variance in a month of new methods.', 'The revised standard already allows for the new methods.'),
    fact('Market share is a matter for the sales office, although rivals also have a part in it.', 'Market share is never a matter for the sales office, because rivals have a part in it.', 'To hold its own against rivals is what a sales office is for.'),
    fact('People may see a revised standard as unfair if they learn of it only when they are judged by it.', 'People see a revised standard as fair even if they learn of it only when they are judged by it.', 'They could not aim at a target that they did not know. So explain the reason, and tell them early.'),
  ],
});

export const wordTemplates: Template[] = [...[whichPart, mayBeRevised, levelFacts, revisionFacts, statements, match].map(twoMarks), twoMarks(tf)];
