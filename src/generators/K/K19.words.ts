/** K19 word templates: doubts that hang together, reports that may be wrong, measures of risk, and cases for a judgement. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, type Category, type Fact, type Item, type Scene } from '../C/costing.shared';
import { twoMarks } from './K16.shared';

const REPORTS: Fact[] = [
  fact('A report changes a choice only if some possible result would lead to another choice.', 'A report is worth its price even if every result leads to the same choice.', 'News that changes nothing can only cost money.'),
  fact('How often good plans get good reports is not the same as how often good reports belong to good plans.', 'How often good plans get good reports is the same as how often good reports belong to good plans.', 'The second figure also depends on how many plans are good at all.'),
  fact('If only few plans are good, many of the good reports belong to bad plans.', 'If only few plans are good, nearly all good reports belong to good plans.', 'The many bad plans bring many false good reports.'),
  fact('The first estimate and the report both go into the revised chance.', 'Once a report is there, the first estimate plays no part.', 'A weak report should move a well-founded estimate only a little.'),
  fact('A report that is good equally often for good and bad plans tells nothing.', 'A report that is good equally often for good and bad plans still raises the chance.', 'The revised chance is then the same as the first estimate.'),
  fact('The chances of a good end after each report, weighed with the reports, give back the first estimate.', 'The chances of a good end after each report, weighed with the reports, are higher than the first estimate.', 'Before the report comes, one cannot expect it to be good news on average.'),
  fact('A second report from the same people adds less than one from independent people.', 'A second report from the same people adds as much as one from independent people.', 'Those who erred once will probably err in the same way again.'),
  fact('A revised chance of 0.6 leaves a chance of 0.4 of a bad end.', 'A revised chance of 0.6 means that the plan will end well.', 'A report makes a doubt smaller and seldom removes it.'),
  fact('The record of the past reports has to come from similar cases.', 'The record of past reports may come from any kind of case.', 'A firm that judges soaps well may judge films poorly.'),
  fact('A larger sample moves the first estimate more than a small one with the same share of faults.', 'A larger sample moves the first estimate less than a small one with the same share of faults.', 'More items carry more news.'),
  fact('The chance at which a choice turns can be worked out before the report comes.', 'The chance at which a choice turns can be known only after the report.', 'It follows from profit, loss and the other way open to the firm.'),
  fact('A bad report lowers the chance of a good end but need not stop the plan.', 'A bad report must always stop the plan.', 'If much can be won and little lost, even a small chance may be enough.'),
];

const SPREADS: Fact[] = [
  fact('A sum that is certain changes the expected profit, but not its standard deviation.', 'A sum that is certain changes the standard deviation of the profit.', 'It moves all results by the same amount.'),
  fact('For independent contracts, variances add up.', 'For independent contracts, standard deviations add up.', 'Good and bad results balance each other in part.'),
  fact('Plans of very different size are better compared by the coefficient of variation.', 'Plans of very different size are better compared by the standard deviation alone.', 'A spread of ₹ 1 lakh is much for a stall and little for a mill.'),
  fact('The coefficient of variation cannot be used well if the expected profit is close to nil.', 'The coefficient of variation is most useful if the expected profit is close to nil.', 'Dividing by nearly nothing gives huge figures without a meaning.'),
  fact('Two plans with the same expected profit and standard deviation can still have different chances of a loss.', 'Two plans with the same expected profit and standard deviation have the same chance of a loss.', 'One may have a rare large loss, the other many small ones.'),
  fact('High fixed cost raises the risk for each rupee of profit.', 'High fixed cost lowers the risk for each rupee of profit.', 'The spread stays the same and the profit gets smaller.'),
  fact('Doubts that move together make the total spread wider.', 'Doubts that move together make the total spread narrower.', 'All go wrong at the same time.'),
  fact('The normal curve allows a chance to be read off from mean and standard deviation.', 'The normal curve allows a chance to be read off from the mean alone.', 'The distance from the mean is counted in standard deviations.'),
  fact('On the normal curve, half of all results lie below the mean.', 'On the normal curve, about two thirds of all results lie below the mean.', 'The curve is symmetrical.'),
  fact('Averages of single costs may be added to get the average total cost.', 'Averages of single costs may be added only if the costs are independent.', 'Averages always add up. For variances independence is needed.'),
  fact('Break-even units worked out from average costs can give a wrong chance of a loss.', 'Break-even units worked out from average costs always give the right chance of a loss.', 'Each pair of costs has its own break-even point.'),
  fact('A careful owner may prefer a plan with a lower expected profit.', 'A careful owner always takes the plan with the highest expected profit.', 'Being able to bear a bad result can matter more.'),
];

const LIMITS: Fact[] = [
  fact('Scenarios show how several estimates may go wrong together.', 'Scenarios change one estimate at a time and leave the others.', 'Changing one at a time is a sensitivity test.'),
  fact('An expected profit fits best if the same kind of choice comes up many times.', 'An expected profit fits best if a choice comes up only once.', 'Over many cases good and bad results balance.'),
  fact('Probabilities from judgement should be tested by changing them.', 'Probabilities from judgement are exact once they add up to 1.', 'Adding up to 1 says nothing about their truth.'),
  fact('A simulation draws the uncertain figures many times and counts the results.', 'A simulation takes the most likely figure of each doubt once.', 'The count shows how often a loss or a target comes up.'),
  fact('The best estimate of each single doubt need not give the best estimate of the profit.', 'The best estimate of each single doubt always gives the average profit.', 'A penalty or a full plant cuts off one side and moves the average.'),
  fact('If demand can exceed capacity, average demand overstates average sales.', 'If demand can exceed capacity, average demand understates average sales.', 'Demand above capacity is lost.'),
  fact('A worst case that would end the firm needs attention even if it is unlikely.', 'A worst case may be left out if it is unlikely.', 'After ruin there is no next time in which things balance.'),
  fact('Insurance can be sensible although it costs more than the average loss.', 'Insurance is sensible only if it costs less than the average loss.', 'It takes away a loss that the firm could not bear.'),
  fact('Many small independent ventures carry less risk together than one large venture of the same total size.', 'Many small independent ventures carry more risk together than one large venture of the same total size.', 'It is unlikely that all fail at once.'),
  fact('Experts tend to give ranges that are too narrow.', 'Experts tend to give ranges that are too wide.', 'People are often surer than their record allows.'),
  fact('A decision can be good and still end badly.', 'A decision that ends badly was a bad one.', 'It has to be judged by what could be known at the time.'),
  fact('A joint probability of independent events is found by multiplying.', 'A joint probability of independent events is found by adding.', 'Adding would make both together likelier than each alone.'),
];

type K = 'joint' | 'revise' | 'spread' | 'curve';
const TOOLS: Record<K, Category> = {
  joint: { label: 'Table of joint probabilities', means: 'It lists all combinations of several doubts and how likely each one is.' },
  revise: { label: 'Revised probabilities', means: 'They bring a first estimate and a new report together.' },
  spread: { label: 'Coefficient of variation', means: 'It sets the spread of a plan against its expected profit.' },
  curve: { label: 'Normal curve', means: 'It gives the chance of passing a limit from a mean and a standard deviation.' },
};
const TASKS: Item<K>[] = [
  item('Price of cotton and demand for shirts are both uncertain. How likely is a profit above ₹ 5 lakh?', 'joint', 'curve', 'Each price goes with each demand, and the cases above ₹ 5 lakh are added up.'),
  item('Wages may take two values and rent three. How likely is it that both are high?', 'joint', 'revise', 'The two chances are multiplied in the table.'),
  item('Exchange rate, volume and freight have a few possible values each. What are all possible profits?', 'joint', 'spread', 'All combinations have to be listed.'),
  item('Three machines may fail during a night. How likely is it that at least two of them do?', 'joint', 'curve', 'The cases with two or three failures are listed and added up.'),
  item('A survey was good. In the past it had often been wrong. How likely is success now?', 'revise', 'joint', 'The first estimate has to be changed by the news.'),
  item('Two of five parts from a lot are faulty. How likely is it that the whole lot is bad?', 'revise', 'curve', 'The sample changes the first belief about the lot.'),
  item('A soil test was poor. Such tests miss one good field in ten. How likely is a good harvest now?', 'revise', 'joint', 'The test revises the first estimate.'),
  item('A bank’s alarm rings for a payment. Few payments are false, and the alarm often errs. Is this one false?', 'revise', 'spread', 'The share of false payments among those with an alarm is asked for.'),
  item('A stall and a hotel are for sale. Which one carries more risk for each rupee of profit?', 'spread', 'curve', 'The two differ much in size, so the spread is set against the profit.'),
  item('Plan 1 earns ₹ 80 lakh, give or take 20, plan 2 ₹ 12 lakh, give or take 6. Which one is riskier for its size?', 'spread', 'joint', 'The spread of each is divided by its profit.'),
  item('A board accepts only plans whose spread is at most 40% of the expected profit. Which plans pass?', 'spread', 'curve', 'This is a limit on the coefficient of variation.'),
  item('Weekly demand swings evenly around 900 with a known spread. How likely is it to pass 1,000?', 'curve', 'spread', 'The distance from the mean is measured in standard deviations.'),
  item('Cost overruns of past jobs form a bell. Which price is safe in nine of ten cases?', 'curve', 'joint', 'The curve gives the number of standard deviations to add.'),
  item('The filling weight of a sack follows a bell shape. How many sacks will be under 49 kg?', 'curve', 'revise', 'The share below a limit is read off from the curve.'),
];

const HIDDEN: Scene[] = [
  {
    stem: 'A hall can seat 500. On half of the evenings 300 people come, on the other half 700 would like to. The manager plans with average sales of 500 tickets. What is wrong?',
    correct: 'Only 500 can enter, so average sales are 400',
    wrong: [
      err('Nothing is wrong, since 500 is the average of 300 and 700', 'Averaged demand and not sales.', 'On the strong evenings 200 people are sent away.', true),
      err('Only 300 are certain, so average sales are 300', 'Took the weak evening for all.', 'On half of the evenings the hall is full.'),
      err('Demand above 500 counts double, so average sales are 600', 'Turned the effect round.', 'Demand that cannot be served brings nothing.'),
    ],
    why: '0.5 × 300 + 0.5 × 500 = 400. A limit cuts off one side, and the average falls.',
  },
  {
    stem: 'A machine alarm rings when a part is faulty in 95% of the cases. It also rings for 5% of the good parts. Only 1% of all parts are faulty. The alarm rings. The foreman says: “This part is faulty with a chance of 95%.” What do you say?',
    correct: 'It is only about 16%, since most alarms come from the many good parts',
    wrong: [
      err('This is right, since the alarm finds 95% of the faulty parts', 'Turned the question round.', 'This is the share of alarms among faulty parts, not of faulty parts among alarms.', true),
      err('It is only 1%, since an alarm says nothing about a single part', 'Left out the news.', 'The alarm raises the chance from 1% to about 16%.'),
      err('It is 90%, since false alarms of 5% have to be taken off', 'Subtracted two rates.', 'They belong to different groups of parts.'),
    ],
    why: 'Of 10,000 parts 100 are faulty: 95 alarms. Of 9,900 good parts, 495 give an alarm. 95 ÷ 590 = 16%.',
  },
  {
    stem: 'For a new ferry line, the planner multiplies the most likely number of passengers, the most likely fare and the most likely cost and calls the result “the expected profit”. What is wrong with the word?',
    correct: 'It is the profit of one case; an average needs all cases with their chances',
    wrong: [
      err('It is the highest profit, since most likely means the best case', 'Mixed up likely and best.', 'The most likely case can lie anywhere between best and worst.', true),
      err('It is the lowest profit, since each figure was taken with care', 'Mixed up likely and careful.', 'Nothing in the case says that the figures are low.'),
      err('It is an average, but it should have been called the usual profit', 'Took one case for an average.', 'No weights were used at all.'),
    ],
    why: 'If things can go much worse but only a little better, the average lies below the most likely case.',
  },
  {
    stem: 'Two shops in one street each make a profit with a chance of 80%. The owner of both says: “Both do well with a chance of 0.8 × 0.8 = 64%.” When the street was closed for repairs last year, both made a loss. What is wrong?',
    correct: 'The shops share a street, so their results hang together',
    wrong: [
      err('The two chances have to be added, which gives 160%', 'Added chances.', 'No chance can be above 100%.', true),
      err('The two chances have to be averaged, which gives 80%', 'Averaged chances.', 'Both together cannot be as likely as one alone, unless they always go the same way.'),
      err('Nothing is wrong, since each shop has its own accounts', 'Took separate books for separate risks.', 'A closed street hits both.'),
    ],
    why: 'Multiplying is right only if one event does not influence the other. Here both doing well is likelier than 64%, and so is both doing badly.',
  },
  {
    stem: 'Plan A earns ₹ 10 lakh on average with a coefficient of variation of 30%. Plan B earns ₹ 1,000 on average with a coefficient of 9,000%. The analyst says that plan B is “300 times as risky”. What is the better reading?',
    correct: 'Near a profit of nil the coefficient says little; compare the spreads in rupees',
    wrong: [
      err('Plan B has a spread 300 times as wide, so it must be refused', 'Read the coefficient as a spread in rupees.', 'The spreads are ₹ 3 lakh for A and ₹ 90,000 for B.', true),
      err('Plan B is less risky, since a coefficient can never be above 100%', 'Made up a limit.', 'It can take any size when the profit is small.'),
      err('Both plans carry the same risk, since the profit has no part in risk', 'Threw away the measure.', 'A small profit does make a spread weigh more, but not in this extreme way.'),
    ],
    why: '30% of ₹ 10 lakh is ₹ 3 lakh; 9,000% of ₹ 1,000 is ₹ 90,000. Plan B is poor because it earns almost nothing, not because it swings widely.',
  },
  {
    stem: 'A trader asks an expert how likely a good harvest is. The expert says 70%. Then the trader asks the expert’s brother, who has read the expert’s notes, and gets 70% again. “Two reports, so now I am at 90%.” What do you say?',
    correct: 'The second report rests on the same notes and adds almost nothing',
    wrong: [
      err('Two reports of 70% make 140%, which is as good as certain', 'Added chances.', 'Chances of the same event cannot be added.', true),
      err('Two reports of 70% make 49%, so the trader should be less sure', 'Multiplied chances of the same event.', 'Multiplying gives the chance of two different events.'),
      err('Two reports that agree are always worth more than one, so 90% is fair', 'Left out where the reports come from.', 'This would need two people who judge independently.'),
    ],
    why: 'News counts only as far as it is new. The brother has repeated it.',
  },
  {
    stem: 'After a bad year, the board says: “Our decision to open the shop was wrong. We lost money.” At the time, the chance of success had been 75%, with a profit four times as large as the possible loss. What do you reply?',
    correct: 'The decision was sound; a bad end was possible and has come',
    wrong: [
      err('The decision was wrong, since a loss shows that the 75% was false', 'Judged a chance by one case.', 'With 75%, one case in four ends badly.', true),
      err('The decision was wrong, since a chance below 100% is never enough', 'Asked for certainty.', 'Then nobody could ever open a shop.'),
      err('The decision was sound, since the profit will surely come next year', 'Promised what nobody knows.', 'The next year needs its own judgement.'),
    ],
    why: 'A choice is judged by what could be known when it was made. The board should still ask whether the 75% had been well founded.',
  },
  {
    stem: 'For the profit of a farm, an accountant finds: rain good (0.6) or poor (0.4), price high (0.5) or low (0.5). The sheet lists four cases of 0.3, 0.3, 0.2 and 0.2. A farmer says that prices are high when rain is poor, since all farms harvest little. What follows?',
    correct: 'The four chances are wrong; price needs its own chances for each kind of rain',
    wrong: [
      err('The four chances are right, since they add up to 1', 'Took the sum for a proof.', 'Wrong chances can add up to 1 as well.', true),
      err('The four chances are right, but the profits have to be changed', 'Looked in the wrong place.', 'The profit of each case is not in doubt. How often it comes is.'),
      err('Two cases are enough, since a high price always makes up for poor rain', 'Went too far.', 'The farmer names a tendency, not a law.'),
    ],
    why: 'Doubts that hang together cannot be multiplied. The chance of a high price must be given for good rain and for poor rain.',
  },
  {
    stem: 'A caterer wants to be sure in 9 of 10 cases that the food lasts. The plan: the mean number of guests, and 10% on top. What is missing?',
    correct: 'The spread of the number of guests, which decides how much to add',
    wrong: [
      err('Another 80%, since 9 of 10 means 90% above the mean', 'Took the chance for a size.', 'The chance is counted in cases, not in guests.', true),
      err('Nothing, since 10% more food fits the one case in ten', 'Mixed up two kinds of 10%.', 'One is a share of cases, the other a share of food.'),
      err('The price of the food, which decides how much to add', 'Named a point for another question.', 'It matters for what is best to buy, but not for how often the food lasts.'),
    ],
    why: 'With a small spread 3% may be enough, with a wide one 40% may be too little.',
  },
  {
    stem: 'A board asks for “the” probability that a new drink succeeds. The sales head says 0.7, the plant head 0.4. The report shows an average of 0.55 and nothing else. The launch pays from 0.5 on. What would be better?',
    correct: 'Show that the two views lead to different choices, and find out why they differ',
    wrong: [
      err('Show 0.7, since the sales head knows the customers best', 'Dropped one view.', 'The plant head may know a reason that others overlook.', true),
      err('Show 0.55, since an average is always nearer to the truth', 'Hid the disagreement.', 'The board would not learn that the choice hangs on it.'),
      err('Show 0.4, since a careful figure can never do harm', 'Picked the lower figure by habit.', 'It can: a good launch would be dropped.'),
    ],
    why: 'The choice turns at 0.5, right between the two views. That is what the board needs to know.',
  },
  {
    stem: 'A plan has five steps. Each succeeds with a chance of 90%. The project head says: “We are 90% sure to succeed.” What do you say?',
    correct: 'If all five steps are needed, the chance is only about 59%',
    wrong: [
      err('If all five steps are needed, the chance is only 50%', 'Took off 10% for each step.', 'The chances are multiplied: 0.9 five times gives 0.59.', true),
      err('If all five steps are needed, the chance is still 90%', 'Looked at one step only.', 'One failure in any of them stops the plan.'),
      err('If all five steps are needed, the chance rises to 99.999%', 'Worked out the chance that at least one step succeeds.', 'This is another question.'),
    ],
    why: '0.9 × 0.9 × 0.9 × 0.9 × 0.9 = 0.59. Many small doubts make a large one.',
  },
  {
    stem: 'A firm tests its budget: sales 10% lower, then cost 10% higher, then prices 10% lower, always one at a time. Each time a small profit is left. “So we are safe.” What was not tested?',
    correct: 'What happens if several of these come at the same time',
    wrong: [
      err('What happens if sales, cost and prices all improve', 'Looked at the good side.', 'Safety is a question of bad cases.', true),
      err('What happens if each of them changes by 1% only', 'Made the test weaker.', 'If the firm stands 10%, it stands 1%.'),
      err('What happens if the budget is printed with fewer lines', 'Named a point of form.', 'This has no effect on the profit.'),
    ],
    why: 'In a weak market, sales and prices fall together. A scenario tests such a case.',
  },
];

const ADVICE: Scene[] = [
  {
    stem: 'A dam costs ₹ 60,000 a year to insure against a flood that would do ₹ 80 lakh of damage. The chance of a flood is 0.5% a year. The firm’s own money is ₹ 90 lakh. What do you advise?',
    correct: 'Insure: ₹ 20,000 a year above the average damage is a fair price for survival',
    wrong: [
      err('Do not insure: the average damage is only ₹ 40,000 a year', 'Looked at the average alone.', 'One flood would take nearly all the money of the firm.', true),
      err('Insure: the average damage of ₹ 80 lakh is far above ₹ 60,000', 'Took the damage of one flood for the average.', '0.5% of ₹ 80 lakh is ₹ 40,000.'),
      err('Do not insure: with 0.5%, a flood comes only once in 200 years', 'Took a chance for a timetable.', 'It can come next year.'),
    ],
    why: '₹ 40,000 is the average damage. A firm with ₹ 90 lakh cannot wait 200 years for good and bad years to balance.',
  },
  {
    stem: 'A film firm with 30 small films a year can insure each against bad weather for ₹ 50,000. The average damage is ₹ 30,000 a film, and the largest ₹ 4 lakh. Its yearly profit is ₹ 3 crore. What do you advise?',
    correct: 'Do not insure: the firm can bear each damage, and they balance over 30 films',
    wrong: [
      err('Insure: a damage of ₹ 4 lakh is eight times the premium of one film', 'Set the largest damage against one premium.', 'All premiums cost ₹ 15 lakh, the average damage ₹ 9 lakh.', true),
      err('Insure: nobody should carry a risk that can be passed on', 'Made up a rule.', 'Passing a risk on costs ₹ 20,000 a film here.'),
      err('Do not insure: bad weather is no business risk', 'Gave a false reason.', 'It costs money, so it is one. The firm can simply carry it.'),
    ],
    why: 'It saves about 30 × ₹ 20,000 = ₹ 6 lakh a year. Insurance is for losses that hurt too much, not for all losses.',
  },
  {
    stem: 'A new clinic will earn ₹ 40 lakh with a chance of 0.6 and lose ₹ 30 lakh with 0.4. A partner offers to take half of every result. The founders have savings of ₹ 20 lakh. What do you advise?',
    correct: 'Take the partner: the average halves to ₹ 6 lakh, but the loss can then be borne',
    wrong: [
      err('Refuse the partner: the average would fall from ₹ 12 lakh to ₹ 6 lakh', 'Looked at the average alone.', 'A loss of ₹ 30 lakh is more than the founders own.', true),
      err('Take the partner: the average stays at ₹ 12 lakh, and the risk halves', 'Halved the risk only.', 'The partner takes half of the good results too.'),
      err('Refuse the partner: with a chance of 0.6, a loss need not be expected', 'Took a likely success for a sure one.', 'In four of ten cases the founders would be ruined.'),
    ],
    why: 'With half of the clinic, the worst case is a loss of ₹ 15 lakh. The founders can live with it and try again.',
  },
  {
    stem: 'A spice firm can test a new mix in one town for ₹ 3 lakh before it spends ₹ 60 lakh on a launch. The managers are sure that they would launch “whatever the test says”. What do you advise?',
    correct: 'Skip the test, or agree beforehand which result would stop the launch',
    wrong: [
      err('Do the test, since ₹ 3 lakh is little beside ₹ 60 lakh', 'Compared the price with the outlay.', 'A test is worth something only if it can change the choice.', true),
      err('Do the test, since it will confirm that the managers are right', 'Took a test for an applause.', 'Being confirmed changes nothing and costs ₹ 3 lakh.'),
      err('Skip the launch, since managers should never be so sure', 'Punished the manner and not the plan.', 'The plan may be good. Only the test is pointless as things stand.'),
    ],
    why: 'If every result leads to the launch, the test has no value. A stopping point fixed beforehand gives it one.',
  },
  {
    stem: 'A juice maker finds a chance of 88% that a price of ₹ 40 covers all cost, and 71% for ₹ 46. On average, ₹ 46 earns ₹ 2 lakh more. The bank will end its loan after a year with a loss. What do you advise?',
    correct: '₹ 40: a loss would cost far more than the ₹ 2 lakh',
    wrong: [
      err('₹ 46: the highest expected profit is always the right guide', 'Left out what a loss would bring about.', 'The end of the loan is not in the figures.', true),
      err('₹ 46: 71% is above one half, so a loss is not to be expected', 'Took more than half for safe.', 'Nearly three years in ten would bring a loss.'),
      err('₹ 40: it has the higher expected profit as well as the better chance', 'Read the case wrongly.', '₹ 46 earns more on average. This is the price of safety.'),
    ],
    why: 'The chance of losing the loan falls from 29% to 12%. This is worth more than ₹ 2 lakh to a firm that lives on it.',
  },
  {
    stem: 'A geologist finds oil in 80% of the fields that hold some. The same geologist reports oil in 20% of the empty ones. In this region, one field in ten holds oil. The report on this field says oil. Drilling costs ₹ 1 crore, and oil is worth ₹ 4 crore. What do you advise?',
    correct: 'Drill: the chance is about 31%, and more than 25% is enough',
    wrong: [
      err('Drill: the chance is 80%, and more than 25% is enough', 'Turned the question round.', '80% is how often a good field gets this report. The advice is right by luck.', true),
      err('Do not drill: the chance is about 31%, which is below one half', 'Used one half as a hurdle.', 'The prize is four times the outlay, so a quarter is enough.'),
      err('Do not drill: the chance is still one in ten', 'Left out the report.', 'It raises the chance from 10% to about 31%.'),
    ],
    why: '0.1 × 0.8 = 0.08 and 0.9 × 0.2 = 0.18, so 0.08 ÷ 0.26 = 31%. On average, 0.31 × 4 − 1 = ₹ 0.23 crore is gained. A firm that could not bear the loss of ₹ 1 crore would look for a partner.',
  },
  {
    stem: 'A company compares two plans of the same size. Plan M: average ₹ 30 lakh, spread ₹ 9 lakh. Plan N: average ₹ 34 lakh, spread ₹ 10 lakh. N does well when the firm’s main business does badly. What do you advise?',
    correct: 'Plan N: more on average, and it makes the whole firm steadier',
    wrong: [
      err('Plan M: its spread of ₹ 9 lakh is the smaller one', 'Compared spreads alone.', 'For each rupee of profit both carry about 30%, and N balances the main business.', true),
      err('Plan M: a firm should stay with plans that follow its main business', 'Praised the wrong thing.', 'Then all would go wrong at the same time.'),
      err('Either plan: both have about the same coefficient of variation', 'Stopped at the single plan.', 'What counts is the risk of the whole firm with the plan.'),
    ],
    why: 'The risk of a plan depends on what the firm already does. A plan that rises when others fall takes risk away.',
  },
  {
    stem: 'A start-up can choose a price that earns ₹ 5 lakh for certain, or one that earns ₹ 30 lakh with a chance of 0.4 and nothing with 0.6. It needs ₹ 12 lakh by March to pay a loan, or it must close. What do you advise?',
    correct: 'The risky price: only with it can the loan be paid',
    wrong: [
      err('The sure price: ₹ 5 lakh in hand is better than a hope', 'Left out the loan.', 'With ₹ 5 lakh the start-up must close as well.', true),
      err('The sure price: a firm in danger should take no risk', 'Applied a rule of thumb.', 'Here the sure way leads surely to the end.'),
      err('Either price: neither one brings ₹ 12 lakh for certain', 'Asked for certainty.', 'A chance of 0.4 is better than none.'),
    ],
    why: 'The measure must fit the aim. Here it is the chance to have ₹ 12 lakh by March: 0.4 against nil. A talk with the lender should come first.',
  },
  {
    stem: 'For a factory in a new country, the team gives the worst case a chance of 5%. In five earlier projects abroad, the worst case came twice. With 5% the plan earns ₹ 2 crore on average, and it breaks even at 28%. What do you advise?',
    correct: 'Do not rely on the 5%; the firm’s own record points to more than 28%',
    wrong: [
      err('Go ahead: 5% is far below 28%, so there is much room', 'Trusted the estimate against the record.', 'Two of five are 40%, above the point at which the plan breaks even.', true),
      err('Go ahead: five projects are too few to say anything', 'Threw away the only facts there are.', 'They are few, but the 5% rests on nothing at all.'),
      err('Stop: with two of five, the worst case is certain to come', 'Made too much of the record.', '40% is not certain. It is enough to ask hard questions.'),
    ],
    why: 'An estimate should be compared with what happened before. The team should say what is different this time.',
  },
  {
    stem: 'A grain dealer can sell the crop now for ₹ 50 lakh, or wait a month: ₹ 62 lakh with a chance of 0.5, ₹ 40 lakh with 0.5. An option for ₹ 2 lakh would give the right to sell at ₹ 50 lakh in a month. What do you advise to a dealer who can bear small losses only?',
    correct: 'Wait with the option: on average ₹ 54 lakh, and never below ₹ 48 lakh',
    wrong: [
      err('Wait without the option: on average ₹ 51 lakh, and no fee', 'Saw only the fee.', 'With the option the bad case brings ₹ 48 lakh and not ₹ 40 lakh.', true),
      err('Sell now: ₹ 50 lakh is certain, and waiting brings no more on average', 'Worked out the average wrongly.', 'Waiting brings ₹ 51 lakh without and ₹ 54 lakh with the option.'),
      err('Wait with the option: on average ₹ 56 lakh, and never below ₹ 50 lakh', 'Forgot the fee.', 'The ₹ 2 lakh are paid in each case.'),
    ],
    why: 'With the option: 0.5 × 62 + 0.5 × 50 − 2 = ₹ 54 lakh. The right to sell cuts off the bad side and keeps the good one.',
  },
  {
    stem: 'A bakery has a chance of 0.9 to win a contract for ₹ 6 lakh a year if it buys a van first. The van costs ₹ 4 lakh, and could be sold for ₹ 3 lakh if the contract is lost. The buyer would accept a hired van for the first month, for ₹ 40,000. What do you advise?',
    correct: 'Buy the van: the average loss without a contract is only ₹ 10,000',
    wrong: [
      err('Hire the van: ₹ 40,000 is less than the ₹ 1 lakh that a sale would cost', 'Left out the chance.', 'The ₹ 1 lakh is lost only in one case of ten.', true),
      err('Hire the van: buying before a contract is signed is always a mistake', 'Made up a rule.', 'The loss is small and unlikely.'),
      err('Buy the van: with a chance of 0.9, the contract is as good as won', 'Reached the right end by a wrong way.', 'One case in ten is not nothing. It is the small loss that makes the purchase right.'),
    ],
    why: '0.1 × ₹ 1 lakh = ₹ 10,000 against ₹ 40,000 for certain. Waiting for better news costs more than it saves.',
  },
  {
    stem: 'A shipyard must quote for a boat. Its mean cost is ₹ 80 lakh with a standard deviation of ₹ 6 lakh. The sales head wants to quote ₹ 80 lakh “to get the order”. What do you tell the board?',
    correct: 'At ₹ 80 lakh, half of all such boats would be built at a loss',
    wrong: [
      err('At ₹ 80 lakh, the yard earns nothing but also never loses', 'Took the mean for a sure cost.', 'The cost swings around the mean.', true),
      err('At ₹ 80 lakh, a loss is as unlikely as a cost above ₹ 86 lakh', 'Mixed up two limits.', 'Above the mean lies one half of the cases, above ₹ 86 lakh about 16%.'),
      err('At ₹ 80 lakh, the yard loses ₹ 6 lakh on every boat', 'Took the spread for a loss.', 'The spread works both ways.'),
    ],
    why: 'The board can still want the order, for example to keep its people. But it should know the odds, and that ₹ 86 lakh would be safe in about 84% of the cases.',
  },
];

const match = matchTemplate({
  id: 'K19.match-doubt-terms',
  conceptId: 'c7',
  difficulty: 'easy',
  intro: 'Match each term with its meaning.',
  heads: ['Term', 'Meaning'],
  pairs: [
    ['Joint probability', 'Chance that two events both happen'],
    ['Conditional probability', 'Chance of an event if another one has happened'],
    ['Prior probability', 'Chance before a report is known'],
    ['Posterior probability', 'Chance after a report has been taken in'],
    ['Coefficient of variation', 'Standard deviation as a share of the expected value'],
    ['Scenario', 'Set of estimates that could come true together'],
    ['Simulation', 'Drawing uncertain figures many times and counting the results'],
    ['Risk-averse person', 'Someone who gives up some average profit for a smaller spread'],
    ['Independent events', 'Events of which one does not change the chance of the other'],
    ['Break-even probability', 'Chance at which two choices are equally good'],
  ],
  hints: ['Begin with the pair you are sure of.'],
});

export const wordTemplates: Template[] = [
  classifyTemplate({ id: 'K19.tool-that-answers-the-question', conceptId: 'c7', difficulty: 'easy', cats: TOOLS, items: TASKS, ask: 'Which tool answers this question best?', hints: ['Is it about several doubts, a piece of news, a comparison of risks, or a limit on a bell-shaped curve?'] }),
  match,
  factTemplate({ id: 'K19.true-of-a-spread', conceptId: 'c5', difficulty: 'easy', about: 'measuring risk', ask: 'either', facts: SPREADS, hints: ['Think of two small examples with figures.'] }),
  tfTemplate({ id: 'K19.tf-scenarios-and-averages', conceptId: 'c7', difficulty: 'medium', facts: LIMITS, hints: ['Try the statement on a simple case.'] }),
  statementsTemplate({ id: 'K19.three-statements-on-reports', conceptId: 'c3', difficulty: 'medium', about: 'reports that may be wrong', facts: REPORTS, hints: ['Think of 100 plans and count.'] }),
  sceneTemplate({ id: 'K19.what-the-average-hides', conceptId: 'c1', difficulty: 'medium', scenes: HIDDEN, hints: ['Work the case out with small numbers.'] }),
  sceneTemplate({ id: 'K19.advice-under-doubt', conceptId: 'c7', difficulty: 'complex', scenes: ADVICE, hints: ['Work out the average. Then ask what the worst case would do to this owner.'] }),
].map((t) => twoMarks(t as Template));
