/** N02 word templates: extra variables, the reading of a table, special cases, slips of students, and what a firm does with a result. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, type Fact, type Scene } from '../C/costing.shared';
import { twoMarks } from './N02.shared';

const START: Fact[] = [
  fact('A limit of the kind ≥ needs a surplus and an artificial variable.', 'A limit of the kind ≥ needs a slack and a surplus.', 'The surplus stands with −1, so an artificial variable with +1 has to start the basis.'),
  fact('An equation needs an artificial variable, but no slack.', 'An equation needs a slack, but no artificial variable.', 'An equation leaves nothing over, and its row still needs a variable to start with.'),
  fact('In a minimum, an artificial variable costs +M.', 'In a minimum, an artificial variable costs −M.', 'The penalty must make the plan worse. In a minimum, that is a very high cost.'),
  fact('A limit with a right side below nil is first multiplied by −1.', 'A limit with a right side below nil is entered as it stands.', 'The quantities of the first table must not fall below nil. The sign ≤ or ≥ turns as well.'),
  fact('A first table with artificial variables above nil does not yet show a feasible plan.', 'The first simplex table always shows a feasible plan.', 'As long as an artificial variable is above nil, some limit is not met.'),
  fact('An artificial variable that has left the basis need not be looked at again.', 'An artificial variable that has left the basis may come back later.', 'With M against it, it would only make the plan worse. Its column can be dropped.'),
  fact('A slack in the best plan stands for unused means.', 'A slack in the best plan stands for means that are still missing.', 'It fills the gap between what the plan uses and what there is.'),
  fact('M stands for a number larger than any other in the problem.', 'M stands for the right side of the limit in question.', 'It needs no value of its own. It is only known to outweigh all other figures.'),
  fact('With m limits, a basic plan has at most m variables above nil.', 'With m limits, a basic plan has at least m products above nil.', 'All variables outside the basis are nil, slacks and products alike.'),
  fact('A minimum can be solved as the maximum of −Z.', 'A minimum can be solved as the maximum of 1 ÷ Z.', 'The plan that makes −Z highest makes Z lowest. The new objective is still a straight line.'),
  fact('A surplus variable has the figure nil in the objective.', 'A surplus variable has the penalty M in the objective.', 'Going beyond a need is allowed. Only a need that is not met is punished.'),
  fact('Each row of the first table needs a variable that has +1 there and nil in all other rows.', 'Each row of the first table needs a product that has +1 there and nil in all other rows.', 'It gives the row its first quantity. A slack or an artificial variable does this.'),
];
const factsStart = factTemplate({ id: 'N02.true-about-the-start', conceptId: 'c1', difficulty: 'easy', about: 'the start of the simplex method', facts: START, hints: ['Think of the first table. Which variable can stand in each row?'] });
const tfStart = tfTemplate({ id: 'N02.tf-start', conceptId: 'c1', difficulty: 'easy', facts: START, hints: ['Think of the first table. Which variable can stand in each row?'] });

const TABLE: Fact[] = [
  fact('The product with the highest contribution per unit may be missing from the last basis.', 'The product with the highest contribution per unit is always in the last basis.', 'It may also take the most of a scarce resource. Zj sets this against its contribution.'),
  fact('For a minimum, the table with Cj − Zj is the last when no figure is negative.', 'For a minimum, the table with Cj − Zj is the last when no figure is positive.', 'A negative figure means that the variable would still lower the cost.'),
  fact('The pivot is the figure where the column that enters meets the row that leaves.', 'The pivot is the highest figure of the row Cj − Zj.', 'The leaving row is divided by the pivot. It is also called the key element.'),
  fact('A row with nil or a negative figure in the entering column sets no limit to the entering variable.', 'A row with a negative figure in the entering column always leaves the basis.', 'The basic variable of this row does not fall as the new one comes in.'),
  fact('If another row than the one with the lowest ratio leaves, a quantity falls below nil.', 'If another row than the one with the lowest ratio leaves, the plan only gets a little worse.', 'The plan would then break a limit. It would not be feasible.'),
  fact('A plan that fits the rows of the last table also fits the equations of the first one.', 'The rows of the last table are other limits than those of the first one.', 'A turn only writes the same equations in another form.'),
  fact('If Cj − Zj of a product is −5 in the last table of a maximum, forcing one unit in lowers Z by 5.', 'If Cj − Zj of a product is −5 in the last table of a maximum, forcing one unit in raises Z by 5.', 'The unit earns its Cj, but the means it takes were worth 5 more elsewhere.'),
  fact('For the same objective, Zj − Cj has the opposite sign of Cj − Zj in each column.', 'For the same objective, Zj − Cj leads to another best plan than Cj − Zj.', 'The rule for entering turns with the signs, so the plan stays the same.'),
  fact('If every figure of the objective is doubled, the best quantities stay the same.', 'If every figure of the objective is doubled, the best quantities double as well.', 'All figures of the last row double, so their signs stay as they were. Only Z doubles.'),
  fact('In a table on the way, a product may be in the basis that the last table leaves out.', 'A product that has once entered the basis stays in it to the end.', 'A later turn may let it leave again, if its row has the lowest ratio.'),
  fact('Z never gets worse from one table to the next if the rules are kept.', 'Z may get worse for one turn before it rises again.', 'A variable enters only if it helps. With a lowest ratio of nil, Z stays as it was.'),
  fact('The column of a slack in the last table shows how the plan changes when an hour is set aside.', 'The column of a slack in the last table shows how many hours were used.', 'An hour set aside is a unit of slack. The column gives the change of each basic variable.'),
];
const factsTable = factTemplate({ id: 'N02.true-about-a-table', conceptId: 'c2', difficulty: 'medium', about: 'a simplex table with the row Cj − Zj', facts: TABLE, hints: ['Take a small table and follow one column.'] });

const signs = matchTemplate({
  id: 'N02.sign-and-meaning',
  conceptId: 'c6',
  difficulty: 'easy',
  intro: 'A maximum is solved with the row Cj − Zj. Match each sign in the table with its meaning.',
  heads: ['Sign in the table', 'Meaning'],
  hints: ['Think of what the next step would be.'],
  pairs: [
    ['A figure of Cj − Zj is positive, and its column has figures above nil', 'One more turn is needed'],
    ['A figure of Cj − Zj is positive, and its column has none above nil', 'Z can rise without end'],
    ['An artificial variable is above nil in the last table', 'No plan keeps all limits'],
    ['A nil in Cj − Zj outside the basis, in the last table', 'Another plan is as good'],
    ['A basic variable has the quantity nil', 'The plan is degenerate'],
    ['A slack is in the basis above nil', 'A resource is not used up'],
    ['A quantity in the table is below nil', 'The wrong row has left'],
    ['A surplus is in the basis above nil', 'More is made than was promised'],
  ],
});

type Extra = 'slack' | 'surplus' | 'artificial' | 'shadow';
const extra = classifyTemplate<Extra>({
  id: 'N02.which-variable-tells-it',
  conceptId: 'c5',
  difficulty: 'easy',
  ask: 'A best plan was found by the big M method. Which figure of the last table tells this?',
  hints: ['Is something left over, given beyond a promise, missing, or worth money?'],
  cats: {
    slack: { label: 'A slack in the basis', means: 'A slack in the basis shows how much of a “no more than” limit is unused.' },
    surplus: { label: 'A surplus in the basis', means: 'A surplus in the basis shows how far a plan goes beyond an “at least” limit.' },
    artificial: { label: 'An artificial variable in the basis', means: 'An artificial variable above nil shows how much of a need is not met.' },
    shadow: { label: 'Cj − Zj of a variable outside the basis', means: 'This figure shows by how much Z changes for one unit of a variable that is now nil.' },
  },
  items: [
    item('The kiln stands idle for 14 of its hours.', 'slack', 'shadow', 'Hours that are there and not used are slack.'),
    item('Of 600 kg of clay, 45 kg remain in the yard.', 'slack', 'surplus', 'The clay is a ceiling, and a part of it is left.'),
    item('Two of the ten trucks are not needed.', 'slack', 'artificial', 'The trucks are a ceiling that is not reached.'),
    item('The feed holds 12 g more protein than it must.', 'surplus', 'slack', 'The need is a floor, and the plan goes beyond it.'),
    item('The dealer was promised 80 fans and gets 95.', 'surplus', 'slack', 'The promise is a floor. The 15 fans above it are surplus.'),
    item('The steel must hold at least 12 kg of chromium a tonne, and it holds 13 kg.', 'surplus', 'slack', 'The need is a floor, and the steel goes 1 kg beyond it.'),
    item('However the hours are used, 30 of the promised lamps cannot be made.', 'artificial', 'surplus', 'The promise is not met. The missing lamps are held by an artificial variable.'),
    item('The contract asks for exactly 50 tonnes, and the plant reaches 42.', 'artificial', 'slack', 'The equation is not met. What is missing stands in the artificial variable.'),
    item('The needs of the diet clash with its ceiling on fat.', 'artificial', 'shadow', 'No diet keeps all limits, so an artificial variable stays above nil.'),
    item('Making one table, which is not in the plan, would cost the firm ₹ 60.', 'shadow', 'slack', 'The table is outside the basis. Its Cj − Zj is the loss from one unit.'),
    item('Setting one hour of the lathe aside would lower Z by ₹ 18.', 'shadow', 'slack', 'The slack of the lathe is nil now. Its Cj − Zj shows the loss for one hour.'),
    item('A gown that the plan leaves out would have to earn ₹ 25 more to come in.', 'shadow', 'surplus', 'Cj − Zj of the gown is −25. It must rise to nil.'),
  ],
});

const CASES: Fact[] = [
  fact('If two ratios tie for the lowest, the next table has a basic variable at nil.', 'If two ratios tie for the lowest, the problem has no best plan.', 'Both quantities run out together. One leaves, and the other stays in the basis at nil.'),
  fact('A degenerate table may need a turn that leaves Z as it is.', 'A degenerate table shows that the limits exclude each other.', 'If the lowest ratio is nil, nothing enters in fact. Only the basis changes.'),
  fact('With two best basic plans, a firm can also carry out any mixture of them.', 'With two best basic plans, a firm must choose one of the two.', 'All plans between them earn the same.'),
  fact('A nil in the last row under a basic variable says nothing about a second best plan.', 'A nil in the last row under a basic variable shows a second best plan.', 'Each basic variable has a nil there. Only a nil outside the basis counts.'),
  fact('An artificial variable that is in the last basis at nil does no harm.', 'An artificial variable that is in the last basis at nil shows that no plan exists.', 'Its need is met. Only a quantity above nil shows a clash.'),
  fact('No end is found when a variable should enter and no figure of its column is above nil.', 'No end is found when a variable should enter and all figures of its column are above nil.', 'Figures above nil give ratios, and these limit the variable.'),
  fact('If two variables tie for entering, either may be taken.', 'If two variables tie for entering, both must be taken in the same turn.', 'Each turn lets one variable in. The end is the same Z, though the way may be longer or shorter.'),
  fact('A clash of limits is seen in a table only once no figure of the last row calls for another turn.', 'A clash of limits is seen as soon as an artificial variable stands in the first table.', 'Every problem with ≥ or = starts with artificial variables. What counts is whether they can leave.'),
  fact('A second best plan is found by letting in the variable whose nil stands outside the basis.', 'A second best plan is found by solving the problem again from the first table.', 'One more turn is enough, and Z stays as it was.'),
  fact('A basic plan is degenerate if fewer variables are above nil than there are limits.', 'A basic plan is degenerate if more variables are above nil than there are limits.', 'Then at least one of the basic variables is nil. Slacks count as variables here.'),
  fact('All best plans of a problem give the same Z.', 'A problem with many best plans has several highest values of Z.', 'The plans differ in their quantities. If one of them gave a higher Z, the others would not be best.'),
  fact('With a single promise, an artificial variable above nil in the last table shows how much of it cannot be met.', 'With a single promise, an artificial variable above nil in the last table shows how far it is exceeded.', 'The method has pushed this variable as low as the other limits allow.'),
];
const statements = statementsTemplate({ id: 'N02.three-statements-on-special-cases', conceptId: 'c7', difficulty: 'medium', about: 'special cases in a simplex table', facts: CASES, hints: ['What would the next turn do in each case?'] });
const tfCases = tfTemplate({ id: 'N02.tf-special-cases', conceptId: 'c6', difficulty: 'medium', facts: CASES, hints: ['What would the next turn do in this case?'] });

const SLIPS: Scene[] = [
  {
    stem: 'A trainee solves a minimum with the row Cj − Zj. The figures of the products are 5 − 3M, 8 − 6M and 2 − 4M. The third product is let in, “because 2 is the lowest cost”. What went wrong?',
    correct: 'The second product should enter, as −6M is the lowest',
    why: 'In a minimum, the most negative figure enters. M is so large that the terms in M decide.',
    wrong: [
      err('The first product should enter, as −3M is nearest to nil', 'Looked for the smallest number of M.', 'The more M a product drives out, the better.', true),
      err('Nothing, as cheap products must always come first', 'Compared the costs only.', 'Its own cost is one part. The needs that it meets count for more here.'),
      err('No product may enter while M is in the table', 'Took M for the sign of a clash.', 'M is there to be driven out, and products entering do this.'),
    ],
  },
  {
    stem: 'In a table of a maximum, the entering column has 4, −2 and 0 beside the quantities 20, 6 and 9. A student works out 5, −3 and “no ratio” and lets the second row leave, as −3 is the lowest. What is right?',
    correct: 'The first row leaves, as only its ratio counts',
    why: 'Ratios are formed only for figures above nil. The second quantity rises as the new variable enters, and the third stays.',
    wrong: [
      err('The third row leaves, as a nil blocks the way', 'Took nil for a limit.', 'With nil in the column, the quantity of this row does not change.', true),
      err('The second row leaves, but with the ratio 3', 'Dropped the minus sign.', 'A figure below nil means that this quantity grows. It cannot run out.'),
      err('No row can leave, so Z has no end', 'Overlooked the figure 4.', 'One figure above nil is enough to stop the variable.'),
    ],
  },
  {
    stem: 'After a turn, a student finds the quantities 12, −4 and 7. All figures of Cj − Zj are now nil or below, and the student reports the best plan of this maximum. What should be done?',
    correct: 'Go back, as the wrong row has left the basis',
    why: 'A quantity below nil cannot be carried out. It appears if the lowest ratio was not used, or by a slip in the row work.',
    wrong: [
      err('Report the plan, but write 0 in place of −4', 'Repaired the figure by hand.', 'The rows would no longer hold. The whole table must be right.', true),
      err('Report the plan, as the last row is what counts', 'Looked at the last row only.', 'A best plan must be feasible first.'),
      err('Add an artificial variable for the row with −4', 'Tried to start again in the middle.', 'Artificial variables belong into the first table. Here the last turn must be done again.'),
    ],
  },
  {
    stem: 'A promise reads 2x₁ + x₂ ≥ 40. A student writes 2x₁ + x₂ − s₃ = 40 and starts the basis with s₃. What is wrong with this start?',
    correct: 's₃ would be −40, so an artificial variable must start',
    why: 'With both products at nil, −s₃ = 40. No quantity may be below nil.',
    wrong: [
      err('The surplus must be added, as 2x₁ + x₂ + s₃ = 40', 'Treated the floor as a ceiling.', 'This line would hold the goods to 40 at most.', true),
      err('Nothing, as the first turn will remove s₃ at once', 'Hoped that a wrong start repairs itself.', 'The ratio rule works only if all quantities are nil or more.'),
      err('The surplus must carry −M in the objective', 'Gave the penalty to the surplus.', 'Going beyond a promise is allowed and has no penalty.'),
    ],
  },
  {
    stem: 'A table of a maximum shows Cj − Zj as 0, 0, −4 and −1. A student says: “There are two nils, so there are two best plans.” The first two variables are in the basis. What is right?',
    correct: 'There is one best plan, as both nils stand in the basis',
    why: 'A basic variable always has nil in this row. A second best plan needs a nil outside the basis.',
    wrong: [
      err('There are two best plans, one for each nil', 'Counted nils without looking at the basis.', 'Every last table has a nil for each basic variable.', true),
      err('There is no best plan, as two figures are negative', 'Turned the rule for a maximum round.', 'Negative figures mean that these variables would lower Z. So the plan is best.'),
      err('One more turn is needed to remove the nils', 'Wanted figures below nil everywhere.', 'The nils belong to the basis and cannot be removed.'),
    ],
  },
  {
    stem: 'A student divides the leaving row by the pivot, 3. The row 6, 3, 1 | 30 becomes 2, 1, 1/3 | 10. For another row, 4, 2, 0 | 28, the student writes 2, 1, −1/3 | 18, which is the old row less the new pivot row. What is right?',
    correct: 'The new row is 0, 0, −2/3 with the quantity 8',
    why: 'The other row has 2 in the entering column, so twice the new pivot row must be taken off: 28 − 2 × 10 = 8.',
    wrong: [
      err('The new row is 4, 2, 0 with the quantity 28', 'Left the other rows as they were.', 'The entering column must become nil in every other row.', true),
      err('The new row is 8, 4, 2/3 with the quantity 48', 'Added the pivot row instead of taking it off.', 'Then the entering column has 4 in this row and not nil.'),
      err('The new row is 2, 1, −1/3 with the quantity 18', 'Took off the pivot row once.', 'The figure in the entering column is 2, so it must be taken off twice.'),
    ],
  },
  {
    stem: 'A minimum has the last row Cj − Zj with 0, 7, 0, 3 and −2. The student stops, “because most figures are positive”. What should happen?',
    correct: 'The variable with −2 enters, as it still lowers the cost',
    why: 'A minimum is finished only when no figure is negative. Each unit of this variable saves 2.',
    wrong: [
      err('The variable with 7 enters, as it is the highest', 'Used the rule of a maximum.', 'Each unit of this variable would raise the cost by 7.', true),
      err('Nothing, as one negative figure may remain', 'Took the rule for a rule of thumb.', 'As long as one figure is negative, a cheaper plan exists or the table is degenerate.'),
      err('The two variables with nil must leave the basis', 'Took nil for a fault.', 'Basic variables have nil in this row.'),
    ],
  },
  {
    stem: 'A student has removed A₁ from the basis and sees that Cj − Zj of A₁ is far below nil in this maximum. Another student wants to keep working out its column in every table. Is this needed?',
    correct: 'No, as A₁ would never be let in again',
    why: 'With −M in the objective, A₁ can only pull Z down. Its column may be useful for reading a price, but the plan does not need it.',
    wrong: [
      err('Yes, as A₁ may enter again near the end', 'Feared the return of an artificial variable.', 'Its figure in the last row keeps the term −M.', true),
      err('Yes, as Z is wrong without this column', 'Thought that Z is added up over the columns.', 'Z comes from the basis and the quantities.'),
      err('No, but then its row must go as well', 'Mixed up the column and the row.', 'The row now belongs to the variable that has entered.'),
    ],
  },
  {
    stem: 'A limit reads x₁ − 2x₂ ≥ −10. A student adds an artificial variable, as the sign is ≥. The teacher says that a slack is enough. Why?',
    correct: 'Times −1, it reads −x₁ + 2x₂ ≤ 10',
    why: 'A right side below nil must be turned first. After that, the limit is of the kind ≤, and its slack can start.',
    wrong: [
      err('A limit with a minus sign never needs an artificial variable', 'Made a rule of the wrong sign.', 'What counts is the direction after the right side has become positive.', true),
      err('The limit can be left out, as −10 is always kept', 'Took the limit for idle.', 'With x₂ = 8 and x₁ = 0, it would be broken.'),
      err('The slack of any limit ≥ has +1 in its row', 'Gave a surplus the wrong sign.', 'The surplus of a limit ≥ has −1.'),
    ],
  },
  {
    stem: 'A maximum has the column of the entering variable with −1, 0 and −3. A student says that the variable cannot enter, so the plan is the best one. What does the table show?',
    correct: 'Z can rise without end, so a limit is missing',
    why: 'The variable should enter, and nothing stops it. This is not a best plan but a fault of the model.',
    wrong: [
      err('The plan is the best one, as no ratio can be formed', 'Took “no ratio” for “no gain”.', 'Each unit of the variable still raises Z.', true),
      err('No plan keeps all the limits of the problem', 'Took “no end” for “no plan”.', 'The table holds a feasible plan already.'),
      err('The third row leaves, as −3 is the lowest figure', 'Used a figure below nil as a pivot.', 'The quantity of the third row rises as the variable enters.'),
    ],
  },
  {
    stem: 'Two rows tie for the lowest ratio with 6 each. A student lets both leave and goes on with a basis of two variables for three limits. What is right?',
    correct: 'One leaves, and the other stays with the quantity nil',
    why: 'The basis needs one variable for each limit. The next plan is degenerate, and the work goes on.',
    wrong: [
      err('Neither leaves, as the tie ends the method', 'Took the tie for a full stop.', 'The entering variable still improves Z.', true),
      err('Both leave, and a slack of nil is added', 'Tried to mend the basis afterwards.', 'The variable that stays at nil is already the third one.'),
      err('The third row leaves, as it does not tie', 'Avoided the tie.', 'Its ratio is higher, so two quantities would fall below nil.'),
    ],
  },
  {
    stem: 'For a lowest cost, a student changes Z = 6x₁ + 9x₂ into “Maximise −6x₁ − 9x₂” and finds −84 as the best value. The student reports: “The firm makes a loss of ₹ 84.” What is right?',
    correct: 'The lowest cost is ₹ 84',
    why: 'The sign was turned only to solve the minimum as a maximum. At the end it is turned back.',
    wrong: [
      err('The highest contribution is ₹ 84', 'Kept the word “maximum” but turned the sign.', 'The problem is about costs. Nothing is sold in it.', true),
      err('There is no answer, as a maximum cannot be negative', 'Thought that Z must be above nil.', 'With costs as negative figures, the best Z is negative.'),
      err('The method was wrong, as a minimum needs +M', 'Mixed up two ways of solving.', 'Both ways are right. With −Z, the artificial variables carry −M.'),
    ],
  },
];
const slips = sceneTemplate({ id: 'N02.slip-in-a-solution', conceptId: 'c3', difficulty: 'complex', scenes: SLIPS, hints: ['Which rule was used, and for which kind of problem does it hold?'] });

const ADVICE: Scene[] = [
  {
    stem: 'The last table of a bottle maker keeps an artificial variable at 25. It belongs to the promise of 100 jars to a hotel. Working hours are used up. What should the planner tell the sales team?',
    correct: 'Only 75 jars can be promised, unless hours are added',
    why: 'The table has pushed the shortfall as low as it can. Either the promise falls by 25 or the hours grow.',
    wrong: [
      err('25 jars are left over after the hotel has its 100', 'Took an artificial variable for a surplus.', 'It holds what is missing, not what is left.', true),
      err('The 100 jars can be made if M is chosen larger', 'Took M for a real quantity.', 'M is only a penalty. It makes no hours.'),
      err('The jars should be dropped, as they earn too little', 'Read a shortfall as a judgement of profit.', 'The table says that the hours do not suffice.'),
    ],
  },
  {
    stem: 'The last table of a print shop has Cj − Zj = 0 for posters, which are not in the plan. The shop would like to keep its poster machine busy. What does the table allow?',
    correct: 'To print posters as well, at no loss of contribution',
    why: 'Posters can enter without changing Z. The lowest ratio says how many, and the other goods fall in step.',
    wrong: [
      err('To print any number of posters on top of the plan', 'Forgot that the hours are used up.', 'Posters take the place of other goods.', true),
      err('Nothing, as posters are worth nil to the shop', 'Took the figure for the contribution of a poster.', 'Nil is the difference to what its hours earn now.'),
      err('To print posters only if their price rises first', 'Read nil as a figure below nil.', 'With nil, no rise is needed.'),
    ],
  },
  {
    stem: 'A weaving mill finds that Z can rise without end when more scarves are made. The model has limits on loom hours and dye, but scarves are knitted and not dyed. What should the planner do?',
    correct: 'Add the limits of the knitting machines and of the market',
    why: 'Scarves use nothing that the model limits. Real limits were left out.',
    wrong: [
      err('Advise the mill to knit scarves only from now on', 'Believed an endless profit.', 'The number of scarves will be stopped by machines, yarn or buyers.', true),
      err('Give the scarves a contribution of nil in the model', 'Hid the problem.', 'The answer would then leave out a product that may be good.'),
      err('Add an artificial variable for the scarves', 'Used the cure for another illness.', 'Artificial variables start limits of the kind ≥ and =.'),
    ],
  },
  {
    stem: 'A chemist must use exactly 200 litres of a solvent this week, by contract with its maker. The best plan of the table earns less than last week’s plan, which used 170 litres. All other limits and prices are the same. How should this be read?',
    correct: 'The contract costs the firm contribution this week',
    why: 'An equation is tighter than a ceiling. If 170 litres would be better, the forced use of 200 lowers Z.',
    wrong: [
      err('The table is wrong, as more solvent must earn more', 'Took each extra litre for a gain.', 'More may be used only by leaving better goods out.', true),
      err('The solvent has a surplus of 30 litres in the table', 'Gave an equation a surplus.', 'An equation leaves nothing over.'),
      err('The artificial variable of the contract is now 30', 'Took the contract for not kept.', 'All 200 litres are used, so it is nil.'),
    ],
  },
  {
    stem: 'A sweet maker has a degenerate best plan: the slack of the cooling room is in the basis at nil. The owner asks whether anything is wrong with the plan. What is the best answer?',
    correct: 'No, the cooling room is just used up as well',
    why: 'One more resource than needed runs out at the same corner. The plan can be carried out as it stands.',
    wrong: [
      err('Yes, a basic variable at nil makes the plan unusable', 'Took a degenerate plan for a wrong one.', 'All limits are kept, and Z is the highest.', true),
      err('Yes, the cooling room has free hours that are lost', 'Read a slack at nil as hours left over.', 'A slack of nil means that nothing is left.'),
      err('No, and the cooling room could be closed for a while', 'Took nil slack for nil use.', 'The room is in full use.'),
    ],
  },
  {
    stem: 'A firm has two best basic plans. Plan 1 makes 30 rugs and 20 mats, plan 2 makes 10 rugs and 50 mats. A buyer asks for 20 rugs and 35 mats. What should the firm answer?',
    correct: 'Yes, as this is halfway between the two best plans',
    why: '(30 + 10) ÷ 2 = 20 and (20 + 50) ÷ 2 = 35. Every mixture of best plans is a best plan.',
    wrong: [
      err('No, as only the two basic plans are best', 'Thought that a table shows all best plans.', 'It shows the corners. The plans between them earn the same.', true),
      err('Yes, but it will earn a little less', 'Expected a price for leaving the corner.', 'Z does not change along the way from one plan to the other.'),
      err('No, as 55 pieces are more than either plan has', 'Compared the number of pieces.', 'Plan 2 has 60 pieces, and pieces are not the limit.'),
    ],
  },
  {
    stem: 'In the last table of a pottery, vases have Cj − Zj = −15. A hotel asks for 10 vases as a favour. The owner would like to please the hotel. Which figure should the planner name?',
    correct: 'About ₹ 150 of lost contribution, if the basis stays',
    why: 'Each vase takes clay and hours that earn ₹ 15 more elsewhere. This holds as long as no other quantity falls below nil.',
    wrong: [
      err('No cost, as the vases bring a contribution too', 'Forgot what the vases displace.', 'Their own contribution is already counted in Cj − Zj.', true),
      err('₹ 15 in all, as the figure is read once', 'Did not multiply by the number of vases.', 'The figure belongs to one vase.'),
      err('A gain of ₹ 150, as the vases are sold', 'Turned the sign round.', 'A figure below nil lowers Z.'),
    ],
  },
  {
    stem: 'A least cost feed has a surplus of 8 g of calcium in its basis. The dealer offers a cheaper lime with less calcium. What does the table say about the need for calcium?',
    correct: 'It does not bind, so a little less does no harm',
    why: 'The feed gives more calcium than it must. Up to 8 g can be lost before the need is touched.',
    wrong: [
      err('It binds, so each gram less breaks the diet', 'Took a surplus for a shortage.', 'A surplus is what lies above the need.', true),
      err('It is not met, so more lime must be bought', 'Mixed up surplus and artificial variable.', 'An artificial variable would show a need that is not met.'),
      err('It costs 8 rupees for each gram of calcium', 'Took a quantity for a price.', 'The price of a need stands in the last row, and it is nil here.'),
    ],
  },
  {
    stem: 'A planner has solved a mix with three limits by hand and wants to be sure before the report goes out. The work has four tables. Which test finds a slip in the rows most quickly?',
    correct: 'Put the plan into the first limits and the objective',
    why: 'If the plan keeps the first limits with the slacks shown, and gives the Z of the table, the row work is most likely right.',
    wrong: [
      err('Add up the figures of the last row', 'Looked for a check sum that does not exist.', 'The last row has no fixed total.', true),
      err('Compare the plan with the plan of last month', 'Compared with another problem.', 'Last month’s limits and prices were different.'),
      err('Count the turns, as each limit needs just one', 'Took the number of turns as fixed.', 'The number of turns depends on the figures.'),
    ],
  },
  {
    stem: 'A bakery promised a school at least 60 loaves. The last table shows Cj − Zj = −3 for the surplus of this promise. The school asks for 10 loaves more at the same price. What should the bakery know?',
    correct: 'The 10 loaves would lower Z by about ₹ 30',
    why: 'Each loaf beyond the promise takes means that earn ₹ 3 more in other goods. The figure holds as long as the basis stays.',
    wrong: [
      err('The 10 loaves would raise Z, as they are sold', 'Overlooked what the loaves displace.', 'If more loaves paid, the plan would already hold more than 60.', true),
      err('The 10 loaves are there already as a surplus', 'Took a variable outside the basis for a stock.', 'The surplus is outside the basis, so it is nil.'),
      err('The promise cannot be kept any more', 'Read a figure below nil as a clash.', 'A clash would show an artificial variable above nil.'),
    ],
  },
  {
    stem: 'The last table of a tile maker shows a quantity of 12.5 crates of border tiles. Only whole crates are sold. What is the soundest next step?',
    correct: 'Test whole plans near it, in all limits and in Z',
    why: 'The simplex method allows fractions. The best whole plan lies often, but not always, near the corner.',
    wrong: [
      err('Go on with one more turn, to remove the fraction', 'Expected a turn to give whole figures.', 'The table is the last. Another turn would lower Z.', true),
      err('Round up to 13, as half a crate is almost nothing', 'Rounded without a test.', 'Binding limits have no room for more.'),
      err('Multiply the whole plan by 2 to get whole crates', 'Doubled the plan.', 'Twice the plan needs twice the means.'),
    ],
  },
  {
    stem: 'A table of a dairy has all figures of Cj − Zj at nil or below. The plan makes butter and curd, and 40 hours of the cold store are left. The manager asks what to do with these hours. What fits the table?',
    correct: 'Rent them out, as the plan has no use for them',
    why: 'The slack of the cold store is in the basis. A further hour there is worth nil to the plan, so any rent is a gain.',
    wrong: [
      err('Make more butter, as hours are free', 'Looked at one resource only.', 'Another limit stops the butter. Else the plan would hold more.', true),
      err('Buy more milk vans, to fill the store', 'Added means without a question of worth.', 'The table does not show what vans would bring.'),
      err('Start again, as a best plan leaves no hours', 'Thought that all means must be used up.', 'A best plan often leaves some means idle.'),
    ],
  },
];
const advice = sceneTemplate({ id: 'N02.advice-from-a-table', conceptId: 'c5', difficulty: 'complex', scenes: ADVICE, hints: ['Which variable stands in the basis, and what does it measure?', 'What does the last row say about one more unit?'] });

export const wordTemplates: Template[] = [...[factsStart, factsTable, signs, extra, statements, slips, advice].map(twoMarks), ...[tfStart, tfCases].map(twoMarks)];
