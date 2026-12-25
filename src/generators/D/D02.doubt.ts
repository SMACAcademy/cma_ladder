/** D02 templates, first half: professional scepticism (c1), how data mislead (c2), false alarms (c3) and the price of doubt (c4). */
import { toDecimals } from '@/engine/math/round';
import { table } from '@/content/rich';
import type { Template } from '../api';
import {
  COUNT, PERCENT_1, RUPEES, classifyTemplate, count, err, exact, fact, factTemplate, figureTemplate, item, rupees, sceneTemplate, statementsTemplate, tfTemplate, twoMarks, val,
  type Fact, type Scene,
} from './D01.shared';

// ---------------------------------------------------------------- c1

const DOUBT: Fact[] = [
  fact('Professional scepticism means a questioning mind: evidence is looked for before a figure is accepted.', 'Professional scepticism means taking every figure to be false.', 'The sceptic neither trusts nor distrusts at the start. The evidence decides.'),
  fact('A result produced by a computer has to be questioned like any other.', 'A result produced by a computer needs no question, since a computer makes no slips in arithmetic.', 'The sums may be right while the data or the method behind them are wrong.'),
  fact('A sceptic also asks questions about a result that is welcome.', 'Only results that are unwelcome need to be questioned.', 'People check bad news with care and let good news pass. Mistakes hide there.'),
  fact('An odd figure is a reason to ask, not a proof of fraud.', 'An odd figure is enough to prove that somebody has cheated.', 'There may be an honest reason, such as a large order before a festival.'),
  fact('A sceptic asks where the data came from and who gathered them.', 'The source of the data does not matter once they are in the system.', 'A file may have been drawn up by somebody with an interest in the result.'),
  fact('Doubt has to end in work: a check, a second source or a question to the right person.', 'Doubt is enough by itself, and nothing more need be done about it.', 'A doubt that nobody follows up protects nobody.'),
  fact('More data bring more chances to learn and also more odd cases to look into.', 'With enough data there is nothing left to question.', 'The number of unusual entries grows with the number of entries.'),
  fact('Managers should look at what lies behind a chart before they act on it.', 'A clear chart can be acted upon without a look at what lies behind it.', 'A chart shows the result of choices about data, period and scale. It does not show whether the choices were sound.'),
  fact('An explanation by a manager should be compared with other evidence.', 'An explanation by a senior manager settles the matter.', 'The manager may be mistaken, or may have a reason to hide something. Rank is not evidence.'),
];
const doubt = factTemplate({ id: 'D02.true-of-scepticism', conceptId: 'c1', difficulty: 'easy', about: 'professional scepticism', facts: DOUBT, hints: ['A sceptic lets the evidence decide.'] });
const doubtTf = tfTemplate({ id: 'D02.tf-scepticism', conceptId: 'c1', difficulty: 'easy', facts: DOUBT, hints: ['Is the statement about asking for evidence, or about making up one’s mind before?'] });

const ACT: Scene[] = [
  {
    stem: 'A program marks one supplier as suspicious: its bills doubled in March. What should the internal auditor do first?',
    correct: 'Look at the orders and receipts of goods behind the bills',
    wrong: [
      err('Report the supplier to the police for fraud', 'Took a signal for a proof.', 'The firm may simply have bought twice as much.', true),
      err('Ignore the signal, as programs often go wrong', 'Threw the signal away without a look.', 'A false alarm is possible, but only a check can tell.'),
      err('Ask the program to run once more on the same bills', 'Repeated the same test.', 'The same data and rule give the same answer.'),
    ],
    why: 'A red flag is the start of a question. Other evidence, such as orders and receipts, answers it.',
  },
  {
    stem: 'A model says that a new shop will earn ₹ 40 lakh in its first year. The head of sales is delighted. What should the management accountant ask first?',
    correct: 'On which shops and which years does the model rest?',
    wrong: [
      err('How soon can the good news be sent to the board?', 'Let a welcome result pass.', 'Good news needs the same care as bad news.', true),
      err('Can the model be made to show ₹ 45 lakh?', 'Bent the model towards a wish.', 'A forecast is of use only if nobody pushes it.'),
      err('Is the figure printed to two decimal places?', 'Took exact print for exact knowledge.', 'Decimals do not make a forecast more certain.'),
    ],
    why: 'A forecast is only as good as the cases on which it was built. If they were large shops in cities, it may not fit.',
  },
  {
    stem: 'A stock report shows no loss at all in a glass warehouse for a whole year. What does a sceptical mind say?',
    correct: '“Some breakage is normal. How was it recorded?”',
    wrong: [
      err('“Excellent. No check is needed there this year.”', 'Took a perfect result for a good one.', 'A result that is too good may show that losses are not being reported.', true),
      err('“Somebody must have stolen glass.”', 'Jumped to an accusation.', 'Nothing points to theft. Losses may only have gone unrecorded.'),
      err('“The report is false. Delete it.”', 'Decided before looking.', 'The report has to be checked, not thrown away.'),
    ],
    why: 'A figure that is too perfect is as unusual as one that is too bad. Both call for a question.',
  },
  {
    stem: 'Two files give the wages of April as ₹ 18.2 lakh and ₹ 18.9 lakh. The payroll head says, “Use the second, trust me.” What is the best course?',
    correct: 'Trace the ₹ 0.7 lakh to the records that explain it',
    wrong: [
      err('Use the second, as the payroll head must know', 'Took rank for evidence.', 'The payroll head may be right, but the records have to show it.', true),
      err('Use the average, ₹ 18.55 lakh', 'Hid the difference.', 'The average agrees with neither file and explains nothing.'),
      err('Use the first, as it is lower and so safer', 'Chose by size.', 'A lower figure is not nearer to the truth for being lower.'),
    ],
    why: 'A difference between two records has a cause, and finding it shows which record is right.',
  },
  {
    stem: 'Complaints of customers fell by 80% in a month. In the same month the complaint form was moved to a page that is hard to find. What follows?',
    correct: 'The fall may come from the form and not from better service',
    wrong: [
      err('Service has become much better', 'Took the count at its face value.', 'Fewer complaints were recorded. That is not the same as fewer unhappy customers.', true),
      err('Customers have stopped buying from the firm', 'Named a cause without evidence.', 'Nothing is said about sales.'),
      err('Complaints should no longer be counted', 'Gave up a useful measure.', 'The way of counting has to be put right.'),
    ],
    why: 'When the way of recording changes, a change in the figure may say nothing about the facts.',
  },
  {
    stem: 'An analyst has checked a file of 2 lakh payments and found 900 odd ones. There is time to look into 100. What is the sensible plan?',
    correct: 'Rank them by risk and amount, and begin with the highest',
    wrong: [
      err('Take the first 100 in the file', 'Went by the place in the file.', 'The worst cases may stand at the end.', true),
      err('Look into none, as all 900 cannot be done', 'Gave up because perfection is out of reach.', 'One hundred well-chosen checks find most of the danger.'),
      err('Accuse all 900 payees and wait for replies', 'Took odd for guilty.', 'Most odd payments have an honest reason.'),
    ],
    why: 'Time for checks is limited, so it goes where a wrong payment would hurt most.',
  },
  {
    stem: 'A report says that 92% of customers are satisfied. A sceptical director wants to know more. Which question is the most useful?',
    correct: 'How many were asked, and who chose to reply?',
    wrong: [
      err('Could the figure be shown in a larger type?', 'Asked about the look.', 'Type size has no bearing on the truth of the figure.', true),
      err('Which rival firm has the largest share of the market?', 'Asked about something else.', 'It does not show whether the 92% can be trusted.'),
      err('Is 92% more than half?', 'Asked what is plain already.', 'The size of the figure is not in doubt. Its basis is.'),
    ],
    why: 'If only 25 friendly customers replied, the 92% says little about the other thousands.',
  },
  {
    stem: 'A team has used the same cost model for six years without a look inside. It has “always worked”. What does scepticism suggest?',
    correct: 'Compare its past estimates with the costs that came about',
    wrong: [
      err('Go on, since nobody has complained so far', 'Took silence for proof.', 'Perhaps nobody has compared the estimates with the results.', true),
      err('Drop it at once, since every old model is wrong', 'Condemned it by its age.', 'It may still be sound. A comparison will show it.'),
      err('Buy a newer computer to run it on', 'Changed the machine and not the model.', 'A faster machine gives the same estimates sooner.'),
    ],
    why: 'The test of a model is how near its estimates came to the facts.',
  },
];
const act = sceneTemplate({ id: 'D02.what-a-sceptic-does', conceptId: 'c1', difficulty: 'medium', scenes: ACT, hints: ['What evidence would settle the matter?'] });

// ---------------------------------------------------------------- c2

const trap = classifyTemplate({
  id: 'D02.how-the-figures-mislead',
  conceptId: 'c2',
  difficulty: 'medium',
  cats: {
    sample: { label: 'The cases studied do not stand for the whole', means: 'This trap lies in who or what was studied, for example only the easy cases or only those who stayed.' },
    cause: { label: 'Things that move together are taken for cause and effect', means: 'In this trap one thing is said to cause another only because both rise or fall together.' },
    average: { label: 'An average hides large differences', means: 'In this trap one figure covers up groups that are far apart.' },
    few: { label: 'Too few cases to draw any conclusion', means: 'In this trap a handful of cases, which may be chance, is taken for a pattern.' },
    measure: { label: 'The way of measuring has changed', means: 'In this trap two figures are compared that do not count the same thing.' },
  },
  ask: 'What is the main trap here?',
  hints: ['Look at who was counted, how many, what was counted and what is claimed.'],
  items: [
    item('A bank judges its loan rules by the loans it granted. It knows nothing of the thousands of people whom it turned away.', 'sample', 'few', 'Those turned away might have paid back well. The loans granted cannot tell.'),
    item('A study of what makes firms last looks at 300 firms that are 50 years old. The firms that failed are not in it.', 'sample', 'cause', 'Failed firms may have done just the same things.'),
    item('An online survey of 20,000 people asks how many homes have internet at home.', 'sample', 'few', 'People without internet cannot reply to it, however many replies come in.'),
    item('Ice cream sales and electricity bills rise in the same months, so a manager thinks that ice cream uses up power.', 'cause', 'sample', 'Hot weather raises both.'),
    item('For 60 towns, those with more bank branches have more thefts. A clerk proposes to close branches to reduce theft.', 'cause', 'sample', 'Large towns have more of both. The branches do not cause the thefts.'),
    item('Staff who went to a voluntary course sell more, so the course is said to have made them better. Nobody looked at their sales before the course.', 'cause', 'few', 'The keenest sellers may be the ones who chose to go.'),
    item('The average delivery takes 3 days. Cities get goods in 1 day and hill towns wait 11.', 'average', 'sample', 'No customer in a hill town would agree with “3 days”.'),
    item('Average profit of the 40 shops is good. Ten shops lose money every month, and nobody mentions it.', 'average', 'few', 'The gains of thirty shops cover the losses of ten.'),
    item('Two customers praise a new pack. The firm decides that the whole market likes it.', 'few', 'sample', 'Two voices may be chance.'),
    item('A machine had no fault in its first three days, so it is called the most reliable one in the works.', 'few', 'average', 'Three days are too short to show how often it fails.'),
    item('“Active users” meant people who bought something. Since January it means people who opened the app, and the number has trebled.', 'measure', 'cause', 'The two figures count different things.'),
    item('Accidents doubled in the year in which small cuts began to be recorded as accidents.', 'measure', 'cause', 'More is being written down. The work may be as safe as before.'),
  ],
});

const TEST: Scene[] = [
  {
    stem: 'Branches with a coffee machine have higher sales than those without. The sales head wants a machine in every branch. Which fact would weaken the argument most?',
    correct: 'Only the largest branches were given machines',
    wrong: [
      err('Coffee costs ₹ 15 a cup to make', 'Looked at the cost and not at the link.', 'It matters for the profit, not for the question whether machines raise sales.', true),
      err('Some customers of these branches prefer tea to coffee', 'Raised a point on taste.', 'The branches with machines still sell more, whatever some prefer.'),
      err('Sales are recorded every day', 'Named a fact that has no bearing.', 'Daily records do not explain the difference.'),
    ],
    why: 'If large branches got the machines, size explains the sales, and the machine need not do anything.',
  },
  {
    stem: 'A hospital has a higher death rate than a small clinic. A newspaper calls it dangerous. What is the first thing to ask?',
    correct: 'How ill were the patients when they came in?',
    wrong: [
      err('How many beds does the small clinic have?', 'Asked about size.', 'A rate already allows for the number of patients.', true),
      err('How old is the building of the hospital?', 'Asked about something remote.', 'The age of the walls hardly explains deaths.'),
      err('How many people read the newspaper?', 'Asked about the readers.', 'It has no bearing on the care.'),
    ],
    why: 'The hospital may take the gravest cases. Rates can be compared only between groups that are alike.',
  },
  {
    stem: 'The five branches with the worst sales last month got a visit from the head office. Four of them sold more this month. What is the soundest reading?',
    correct: 'Very bad months are often followed by better ones without any visit',
    wrong: [
      err('The visits worked in four cases out of five, so they should go on', 'Gave the visit credit for what chance may do.', 'Branches picked at their worst are likely to look better next time in any case.', true),
      err('Visits should go to the best branches as well', 'Built a plan on an unproved effect.', 'It is not yet known that visits do anything.'),
      err('The fifth branch should be closed at once', 'Judged a branch by two months.', 'Two months are too few for that.'),
    ],
    why: 'An extreme result is partly chance, and the next one is likely to be nearer to the usual. Compare with bad branches that had no visit.',
  },
  {
    stem: 'A company tested 20 kinds of advertisement. One of them seemed to raise sales, with a chance of 1 in 20 that such a rise is mere luck. What should it do?',
    correct: 'Test that one again before spending on it',
    wrong: [
      err('Use it everywhere, since 19 in 20 is nearly certain', 'Forgot how many tests were made.', 'Among 20 tests, one lucky result is just what chance would give.', true),
      err('Use all 20, as one of them works', 'Spread money over tests that showed nothing.', 'Nineteen showed no gain.'),
      err('Give up advertising, as one in 20 is few', 'Drew a wide conclusion from the test.', 'The test speaks of 20 kinds, not of all advertising.'),
    ],
    why: 'When many things are tried, some will look good by luck. A second test tells luck from effect.',
  },
  {
    stem: 'Average pay in a firm rose by 6%. The staff say that nobody got a rise. Can both be true?',
    correct: 'Yes, if some of the lower-paid staff have left',
    wrong: [
      err('No, one side must be lying', 'Took the average for the pay of each person.', 'An average also moves when the group changes.', true),
      err('Yes, since averages have no meaning', 'Threw the average away.', 'It has a meaning, but for a group whose members have changed.'),
      err('No, unless prices rose by 6%', 'Brought in prices.', 'Average pay in rupees does not depend on the prices in the shops.'),
    ],
    why: 'When low salaries drop out of a group, its average rises although no one’s pay has changed.',
  },
  {
    stem: 'A lender’s model was built on loans made in years of growth. The economy now slows down. What is the main danger?',
    correct: 'The model has never seen borrowers in hard times',
    wrong: [
      err('The model will take longer to give its answers', 'Took the economy for the computer.', 'Its speed has nothing to do with the state of trade.', true),
      err('The old loans were recorded wrongly', 'Doubted the records without a reason.', 'They may be exact and still speak only of good years.'),
      err('The model has too much data', 'Blamed the quantity.', 'The fault lies in what the data leave out.'),
    ],
    why: 'A model learns from the past that it is shown. It cannot foresee what was not in it.',
  },
  {
    stem: 'A chart shows profit rising steeply from 2024 to 2026. A director asks to see the figures from 2018. Why is this a good request?',
    correct: 'The start of the period may have been chosen to flatter',
    wrong: [
      err('Older figures are more accurate than new ones', 'Gave a reason that does not hold.', 'Age does not make a figure more exact.', true),
      err('A chart must always show nine years', 'Made up a rule.', 'The right period depends on the question.'),
      err('The profit of 2026 is certain to fall', 'Foretold a result.', 'The request is about seeing the whole, not about a forecast.'),
    ],
    why: 'If 2024 was the worst year in ten, any later year looks good beside it.',
  },
  {
    stem: 'In every one of its three regions a firm’s share of late deliveries fell this year. Yet its overall share of late deliveries rose. What can explain this?',
    correct: 'More of the deliveries now go to the region that is slowest',
    wrong: [
      err('Nothing can: one of the four figures must have been worked out wrongly', 'Took the total to follow its parts.', 'The total also depends on how much weight each part has.', true),
      err('Fuel became dearer in all three regions', 'Named a cost.', 'It does not explain why the total and the parts disagree.'),
      err('Customers complained less than last year', 'Turned to complaints.', 'The figures are about late deliveries, not about complaints.'),
    ],
    why: 'An overall rate is a weighted average. If the weight moves to the worst part, the whole can get worse while each part improves.',
  },
];
const test = sceneTemplate({ id: 'D02.test-the-conclusion', conceptId: 'c2', difficulty: 'complex', scenes: TEST, hints: ['What else could produce the same figures?'] });

// ---------------------------------------------------------------- c3

const outcome = classifyTemplate({
  id: 'D02.right-or-wrong-alarm',
  conceptId: 'c3',
  difficulty: 'easy',
  cats: {
    hit: { label: 'True positive: flagged, and rightly so', means: 'Here the system gives an alarm and there is something wrong.' },
    alarm: { label: 'False positive: flagged, but nothing is wrong', means: 'Here the system gives an alarm although the case is in order.' },
    miss: { label: 'False negative: something is wrong, but not flagged', means: 'Here the system stays silent although there is something wrong.' },
    pass: { label: 'True negative: in order, and not flagged', means: 'Here the case is in order and the system stays silent.' },
  },
  conventions: ['“Positive” means that the system gave an alarm.'],
  ask: 'What is this result called?',
  hints: ['First ask whether there was an alarm. Then ask whether the alarm, or the silence, was right.'],
  items: [
    item('A card payment is stopped as a likely fraud. The owner of the card had made it on a holiday.', 'alarm', 'hit', 'There was an alarm, and the payment was honest.'),
    item('A test marks a sound casting as cracked.', 'alarm', 'miss', 'There was an alarm, and the casting was sound.'),
    item('A bill is flagged as a duplicate. In fact the firm had bought the same goods twice.', 'alarm', 'hit', 'There was an alarm, but both bills were due.'),
    item('A program lets a forged bill through. It comes to light a year later.', 'miss', 'pass', 'There was no alarm, although the bill was forged.'),
    item('A borrower is rated safe and gets a loan. Three months later the borrower stops paying.', 'miss', 'alarm', 'The system was silent, and the loan went bad.'),
    item('A virus scanner finds nothing in a file that later harms the network.', 'miss', 'pass', 'The scanner was silent, and the file was harmful.'),
    item('A flagged claim is looked into. The accident had never happened.', 'hit', 'alarm', 'There was an alarm, and the claim was false.'),
    item('A sensor warns that a boiler is too hot, and it is.', 'hit', 'alarm', 'The warning agrees with the facts.'),
    item('An expense claim passes the check without a remark, and it is genuine.', 'pass', 'miss', 'There was no alarm and none was needed.'),
    item('The system does not question a supplier, and an audit finds all its bills in order.', 'pass', 'miss', 'The silence was right.'),
  ],
});

const alarms = figureTemplate({
  id: 'D02.honest-cases-flagged',
  conceptId: 'c3',
  difficulty: 'easy',
  format: COUNT,
  build(rng) {
    const all = rng.step(12_000, 60_000, 1000);
    const bad = rng.step(300, 900, 100);
    const rate = rng.pick([1, 2, 3, 4, 5]);
    const good = all - bad;
    const wrong = (good * rate) / 100;
    if (!exact(wrong)) return null;
    return {
      text: `An insurer runs a program over ${count(all)} claims. ${count(bad)} of the claims are false and the rest are honest. The program flags ${rate}% of the honest claims by mistake. How many false positives does it give?`,
      hints: ['A false positive is an honest claim that gets flagged.', 'How many claims are honest?'],
      working: [
        { title: 'Honest claims', text: `${count(all)} - ${count(bad)} = ${count(good)}` },
        { title: 'Flagged by mistake', text: `${count(good)} × ${rate}% = ${count(wrong)}` },
      ],
      explanation: `${rate}% of the ${count(good)} honest claims are flagged by mistake: ${count(wrong)}.`,
      answer: wrong,
      errors: [
        err((all * rate) / 100, 'Took the percentage of all claims.', 'It applies to the honest claims only.', true),
        err(bad, 'Gave the number of false claims.', 'A false positive is an honest claim that is flagged, not a false claim.'),
        err((all * rate) / 100 + bad, 'Added the false claims to the flags.', 'The question is about honest claims flagged by mistake.'),
        err(((good - bad) * rate) / 100, 'Took the false claims off twice.', 'They are left out once, when the honest claims are found.'),
        err((good * rate) / 100 - bad, 'Took the false claims off the flags.', 'They have been left out already.'),
      ],
    };
  },
  check: (q) => {
    const [all, bad] = [...q.prompt.text.matchAll(/[\d,]*\d(?= (?:claims|of the claims))/g)].map((m) => Number(m[0].replace(/,/g, ''))) as [number, number];
    const rate = Number(/flags (\d+)%/.exec(q.prompt.text)?.[1]);
    return ((all - bad) * rate) / 100;
  },
});

const genuine = figureTemplate({
  id: 'D02.share-of-flags-that-are-right',
  conceptId: 'c3',
  difficulty: 'complex',
  format: PERCENT_1,
  build(rng) {
    const all = rng.pick([10_000, 20_000, 40_000, 50_000]);
    const bad = rng.step(100, 800, 50);
    const caught = rng.pick([80, 85, 90, 95]);
    const rate = rng.pick([1, 2, 3, 4, 5]);
    const hits = (bad * caught) / 100;
    const false_ = ((all - bad) * rate) / 100;
    if (!exact(hits) || !exact(false_)) return null;
    const flags = hits + false_;
    const share = (hits / flags) * 100;
    if (share < 12 || share > 88) return null;
    return {
      text: `A bank’s program checks ${count(all)} payments, of which ${count(bad)} are fraudulent. What percentage of the payments that it flags are really fraudulent?`,
      tables: [table(['Behaviour of the program', 'Rate'], [['Fraudulent payments that it flags', `${caught}%`], ['Honest payments that it flags by mistake', `${rate}%`]])],
      hints: ['Work with numbers of payments, not with the rates.', 'All flags are the frauds caught and the honest payments flagged by mistake.'],
      working: [
        { title: 'Frauds flagged', text: `${count(bad)} × ${caught}% = ${count(hits)}` },
        { title: 'Honest payments flagged', text: `(${count(all)} - ${count(bad)}) × ${rate}% = ${count(false_)}` },
        { title: 'Share of flags that are right', text: `${count(hits)} ÷ (${count(hits)} + ${count(false_)}) = ${toDecimals(share, 1)}%` },
      ],
      explanation: `The program gives ${count(flags)} flags, and ${count(hits)} of them are frauds. Honest payments are so many that even ${rate}% of them make a long list.`,
      answer: share,
      errors: [
        err(caught, 'Gave the share of frauds that are caught.', 'That is measured on all frauds. The question is measured on all flags.', true),
        err((hits / false_) * 100, 'Divided by the false alarms alone.', 'The flags include the frauds that were caught.'),
        err((bad / flags) * 100, 'Counted all the frauds as flagged.', `The program flags only ${caught}% of them.`),
        err(100 - share, 'Gave the share of flags that are wrong.', 'The question asks for the flags that are right.'),
        err(100 - rate, 'Took off the rate of false alarms from 100%.', 'This is the share of honest payments that pass, not a share of the flags.'),
        err((hits / (bad + false_)) * 100, 'Put all the frauds among the flags in the lower half of the fraction.', `Only ${count(hits)} of them were flagged.`),
        err(caught - rate, 'Took one rate from the other.', 'The two rates are measured on different groups, so their difference says nothing.'),
      ],
    };
  },
  check: (q) => {
    const [all, bad] = [...q.prompt.text.matchAll(/\d[\d,]*/g)].map((m) => Number(m[0].replace(/,/g, ''))) as [number, number];
    const right = bad * val(q, 'Fraudulent payments that it flags');
    return (100 * right) / (right + (all - bad) * val(q, 'Honest payments that it flags by mistake'));
  },
});

const worth = figureTemplate({
  id: 'D02.gain-from-following-up',
  conceptId: 'c4',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const flags = rng.step(200, 900, 50);
    const right = rng.pick([4, 5, 6, 8, 10, 12]);
    const saved = rng.step(8000, 30_000, 1000);
    const cost = rng.step(300, 900, 50);
    const lost = rng.step(200, 600, 50);
    const hits = (flags * right) / 100;
    const false_ = flags - hits;
    if (!exact(hits)) return null;
    const gain = hits * saved - flags * cost - false_ * lost;
    if (gain < 30_000) return null;
    return {
      text: 'A credit card company looks into every payment that its program flags. What is the net gain from following up the flags of one month?',
      tables: [table(['Particulars', 'Figure'], [['Payments flagged', count(flags)], ['Flags that turn out to be fraud', `${right}%`], ['Loss avoided for each fraud found', rupees(saved)], ['Cost of looking into each flag', rupees(cost)], ['Goodwill lost for each honest customer flagged', rupees(lost)]])],
      conventions: ['Goodwill lost is the company’s own estimate in rupees, and it counts as a cost.'],
      hints: ['Which cost falls on every flag, and which only on the false alarms?'],
      working: [
        { title: 'Frauds and false alarms', text: `${count(flags)} × ${right}% = ${count(hits)} frauds; ${count(flags)} - ${count(hits)} = ${count(false_)} false alarms` },
        { title: 'Loss avoided', text: `${count(hits)} × ${rupees(saved)} = ${rupees(hits * saved)}` },
        { title: 'Cost of the checks', text: `${count(flags)} × ${rupees(cost)} = ${rupees(flags * cost)}` },
        { title: 'Goodwill lost', text: `${count(false_)} × ${rupees(lost)} = ${rupees(false_ * lost)}` },
        { title: 'Net gain', text: `${rupees(hits * saved)} - ${rupees(flags * cost)} - ${rupees(false_ * lost)} = ${rupees(gain)}` },
      ],
      explanation: `Finding ${count(hits)} frauds saves ${rupees(hits * saved)}, and the doubt itself costs ${rupees(flags * cost + false_ * lost)}.`,
      answer: gain,
      errors: [
        err(hits * saved - flags * cost, 'Left out the goodwill lost.', 'Honest customers who are troubled are a cost of the check.', true),
        err(hits * saved - hits * cost - false_ * lost, 'Charged the check to the frauds only.', 'Every flag has to be looked into, also those that turn out to be honest.'),
        err(hits * saved - flags * cost - flags * lost, 'Charged lost goodwill for every flag.', 'It is lost only with honest customers.'),
        err(hits * saved - false_ * cost - false_ * lost, 'Left out the cost of looking into the real frauds.', 'They have to be looked into as well.'),
        err(hits * saved - flags * cost - 2 * false_ * lost, 'Took off the goodwill twice.', 'It is lost once for each honest customer.'),
      ],
    };
  },
  check: (q) => {
    const n = val(q, 'Payments flagged');
    const p = val(q, 'Flags that turn out to be fraud') / 100;
    return n * (p * val(q, 'Loss avoided for each fraud found') - val(q, 'Cost of looking into each flag') - (1 - p) * val(q, 'Goodwill lost for each honest customer flagged'));
  },
});

// ---------------------------------------------------------------- c3 and c4 in words

const PRICE: Fact[] = [
  fact('When frauds are rare, even a good program may give more false alarms than true ones.', 'If a program finds 95% of frauds, 95% of its flags must be frauds.', 'The honest cases are so many that a small share of them outnumbers the frauds.'),
  fact('A stricter rule catches more frauds and also troubles more honest customers.', 'A stricter rule catches more frauds and troubles fewer honest customers.', 'When the net is made finer, more of everything stays in it.'),
  fact('A looser rule gives fewer false alarms and lets more frauds through.', 'A looser rule gives fewer false alarms and lets fewer frauds through.', 'Fewer flags of every kind are raised.'),
  fact('Doubt has a cost: time, fees and sometimes the goodwill of an honest client.', 'Doubt costs nothing, so everything should be checked.', 'Each check uses somebody’s hours, and people do not like to be suspected.'),
  fact('Fear of false alarms should not lead a firm to stop using data analytics.', 'As data analytics gives false alarms, a careful firm does without it.', 'Without it the frauds would pass unseen. The rule can be tuned instead.'),
  fact('The more a missed case would cost, the more false alarms are worth bearing.', 'The number of false alarms worth bearing does not depend on what a missed case would cost.', 'A cracked aircraft part is a far graver miss than a wrong bus fare.'),
  fact('Looking at what became of earlier flags helps to set a better rule.', 'What became of earlier flags is of no use once each case is closed.', 'It shows which signals were real and which led nowhere.'),
  fact('An analyst who meets many false alarms may begin to ignore real ones.', 'The more false alarms analysts meet, the more carefully they look at each new one.', 'A bell that rings all day is no longer heard.'),
  fact('Checks should be deeper where the risk is higher.', 'Every entry should get the same depth of check, to be fair.', 'Time is limited, and it does most good where a mistake is likely or costly.'),
];
const price = factTemplate({ id: 'D02.true-of-the-price-of-doubt', conceptId: 'c4', difficulty: 'medium', about: 'red flags and the cost of doubt', facts: PRICE, hints: ['Set the cost of a needless check against the cost of a case that is missed.'] });
const doubtMix = statementsTemplate({ id: 'D02.statements-on-doubt', conceptId: 'c4', difficulty: 'complex', about: 'scepticism and red flags', facts: [...PRICE.slice(0, 7), ...DOUBT.slice(2, 7)], hints: ['For each, think of 10,000 honest payments and 10 frauds.'] });

export const doubtTemplates: Template[] = [doubt, doubtTf, act, trap, test, outcome, alarms, genuine, worth, price, doubtMix].map((t) => twoMarks(t as Template) as Template);
