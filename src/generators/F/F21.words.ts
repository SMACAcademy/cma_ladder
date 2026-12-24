/** F21 word templates: why rankings differ, which tool fits a choice, hurdle rates by risk, and advice on whole cases. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, twoMarks, type Fact, type Scene } from './finance.shared';

const wrong = (value: string, mistake: string, why: string, key?: true) => err(value, mistake, why, key);

type Cause = 'size' | 'timing' | 'life' | 'none';
const cause = classifyTemplate<Cause>({
  id: 'F21.why-the-rankings-differ',
  conceptId: 'c1',
  difficulty: 'easy',
  cats: {
    size: { label: 'Different size of outlay', means: 'Size is the cause when one project needs a much larger outlay than the other.' },
    timing: { label: 'Different timing of the inflows', means: 'Timing is the cause when equal outlays bring early cash in one project and late cash in the other.' },
    life: { label: 'Different length of life', means: 'Life is the cause when one project goes on for much longer than the other.' },
    none: { label: 'No conflict can arise here', means: 'This fits projects that are not rivals, or that are alike in all but one figure.' },
  },
  ask: 'NPV and IRR may rank two projects differently. Which difference could cause that here?',
  hints: ['Compare the outlays, then the lives, then the pattern of the inflows.'],
  conventions: ['Each project has one outlay now and inflows later. Whatever is not mentioned is the same in both.'],
  items: [
    item('Of two rivals, one costs ₹ 2,00,000 and the other ₹ 20,00,000. Both last 5 years, with equal yearly inflows.', 'size', 'timing', 'A high rate on a small sum may add less than a fair rate on a large one.'),
    item('A shop can take a stall for ₹ 1,00,000 or a hall for ₹ 15,00,000. Either would be used for 4 years, with equal yearly inflows.', 'size', 'life', 'The lives are the same. The outlays are far apart.'),
    item('A small press and one five times its price are rivals. Both bring in equal yearly sums for 8 years.', 'size', 'none', 'They are rivals, and the outlays differ widely.'),
    item('Two rivals cost ₹ 8,00,000 each and last 5 years. One pays mostly in years 1 and 2, the other mostly in years 4 and 5.', 'timing', 'size', 'A high discount rate hurts late cash more, so the order can change with the rate.'),
    item('Two orchards cost the same and last 10 years. The first bears fruit at once, the second only from year 6, but then much more.', 'timing', 'life', 'The lives and the outlays are equal. Only the pattern of cash differs.'),
    item('Two rival films cost the same and earn for 6 years. One earns nearly all its money in the first year.', 'timing', 'none', 'They are rivals with the same outlay and life, but one pays far sooner.'),
    item('Two rival machines cost the same and bring in equal yearly sums. One lasts 3 years and the other 9.', 'life', 'size', 'The outlays are equal. The short project may earn a high rate for a few years only.'),
    item('A tin roof lasts 5 years and a tiled one 25. They cost about the same, and either would save the same rent each year.', 'life', 'timing', 'The savings of one roof stop 20 years before those of the other.'),
    item('Two projects do not affect each other, and there is money for both. One is large and the other is small.', 'none', 'size', 'Neither shuts out the other, so no ranking is needed. Each is judged alone, and there NPV and IRR agree.'),
    item('Two rivals cost the same and last 6 years. In every year, one brings in more cash than the other.', 'none', 'timing', 'The one with more cash in every year has both the higher NPV and the higher IRR.'),
    item('Two suppliers offer the same machine with the same inflows and life. One asks a lower price.', 'none', 'size', 'The cheaper offer has both the higher NPV and the higher IRR.'),
  ],
});

type Tool = 'index' | 'sets' | 'annual' | 'npv';
const tool = classifyTemplate<Tool>({
  id: 'F21.which-tool-fits',
  conceptId: 'c3',
  difficulty: 'easy',
  cats: {
    index: { label: 'Rank by profitability index', means: 'Ranking by index fits a single short budget when projects can be taken in part.' },
    sets: { label: 'Compare the total NPV of whole sets', means: 'Comparing sets fits a short budget when each project is taken whole or not at all.' },
    annual: { label: 'Compare equivalent annual values', means: 'Equivalent annual values fit rivals of different lives that will be replaced again and again.' },
    npv: { label: 'Take the highest NPV', means: 'The highest NPV decides between rivals when money is not short and lives need no adjustment.' },
  },
  ask: 'Which tool fits this choice best?',
  hints: ['Is money short? Can a project be taken in part? Do the lives differ, and will the asset be replaced?'],
  conventions: ['All projects have a positive NPV or do work that is needed.'],
  items: [
    item('A company can buy shares in any part of five sound ventures. Its budget covers only half of them.', 'index', 'sets', 'Money is short and the ventures can be split, so each rupee should go where it adds the most.'),
    item('A farmer has six plots to irrigate and money for three. Any part of a plot can be done, at a cost in proportion.', 'index', 'sets', 'The work can be split, so the best value for each rupee comes first.'),
    item('This year’s money is limited. Each project may be taken up to any fraction, with NPV in the same fraction.', 'index', 'npv', 'With a limit on money and divisible projects, value per rupee decides.'),
    item('A town has ₹ 5 crore for bridges. A bridge is built whole or not at all, and the sound proposals cost ₹ 9 crore.', 'sets', 'index', 'Half a bridge is of no use. The combinations that fit the budget have to be compared.'),
    item('A chain can open some of seven shops this year. Money is short, and a shop cannot be opened in part.', 'sets', 'index', 'Taking shops in order of index might leave money idle. The best set has to be searched for.'),
    item('A press can choose among four machines, each bought whole. The budget covers two or three of them, depending on which.', 'sets', 'annual', 'The budget is short and the machines cannot be split.'),
    item('A pump lasts 4 years and another 7. The well will be used for ever, and worn-out pumps are replaced by the same kind.', 'annual', 'npv', 'The need goes on, so the cost for one year of service is what counts.'),
    item('A school compares two makes of school bus, with lives of 6 and 10 years. It will always need a bus.', 'annual', 'npv', 'The totals cover different spans. A yearly figure makes them comparable.'),
    item('Two floor coverings, with lives of 5 and 8 years, would be laid again and again in the same hall.', 'annual', 'sets', 'Each covering is one link in an endless chain, so yearly cost decides.'),
    item('A plot can take a hotel or an office block. Both would stand for 30 years, and money is easy to raise.', 'npv', 'index', 'They are rivals with the same life. The one that adds more value wins.'),
    item('A film studio can make one of two films with its star. Neither will be repeated, and money is not short.', 'npv', 'annual', 'Nothing is repeated, so no adjustment for life is needed.'),
    item('A firm can build a small, a middling or a large depot on its land. Funds are ample, and each would last 20 years.', 'npv', 'index', 'Only one can be built. The index would favour a small one that adds less in total.'),
  ],
});

const HURDLE: Fact[] = [
  fact('In a group with unlike businesses, each division should have a hurdle rate that fits its own risk.', 'In a group with unlike businesses, one hurdle rate should be used for every division.', 'A single rate is too high for safe divisions and too low for risky ones.'),
  fact('If one average rate is used for all, risky projects are accepted too easily.', 'If one average rate is used for all, safe projects are accepted too easily.', 'The average is below what a risky project ought to earn, and above what a safe one needs.'),
  fact('The hurdle rate is the least return that a project must earn to be accepted.', 'The hurdle rate is the highest return that a project is expected to earn.', 'It is also called the cut-off rate or the required rate of return.'),
  fact('The weighted average cost of capital suits projects that are as risky as the company as a whole.', 'The weighted average cost of capital suits every project of a company, whatever its risk.', 'It is an average of the present business. A project with another risk needs another rate.'),
  fact('A division’s hurdle rate can be based on listed companies in the same line of business.', 'A division’s hurdle rate should be based on the profit that the division made last year.', 'Such companies show what investors ask for that kind of risk.'),
  fact('The hurdle rate depends on the use of the money and its risk.', 'The hurdle rate depends on whether the division pays for the project with its own cash or with a loan.', 'Investors look at the risk of what is done with the money.'),
  fact('A division with surplus cash still has to earn the required return on it.', 'A division with surplus cash may take projects with a lower return, as the cash is free.', 'The owners could put the same cash to use elsewhere at that risk. The return given up is a cost.'),
  fact('Raising a project’s discount rate lowers the present value of its later inflows most.', 'Raising a project’s discount rate lowers the present value of its earlier inflows most.', 'Late cash passes through more years of discounting.'),
  fact('Over time, one average rate for all divisions can make a group riskier.', 'Over time, one average rate for all divisions makes a group safer.', 'Safe projects are turned down and risky ones are taken, so the mix shifts.'),
];

const CONFLICT: Fact[] = [
  fact('When NPV and IRR disagree on two rivals, NPV should decide.', 'When NPV and IRR disagree on two rivals, IRR should decide.', 'NPV shows how much richer the owners become. A rate does not show the size of the gain.'),
  fact('NPV treats inflows as reinvested at the cost of capital.', 'NPV treats inflows as reinvested at the project’s own IRR.', 'This is closer to what a company can really earn on the next rupee.'),
  fact('Below the crossover rate, the NPVs of two rivals rank them one way, and above it the other way.', 'The NPVs of two rivals rank them in the same way at every discount rate, even if the rate passes the crossover rate.', 'The crossover rate is where the two NPVs are equal.'),
  fact('If the extra outlay of the larger rival earns more than the cost of capital, the larger rival should be chosen.', 'If the larger rival has the lower IRR, it should be turned down in every case.', 'The extra outlay is a project of its own, and it has to earn its cost.'),
  fact('A higher profitability index does not always go with a higher NPV.', 'A higher profitability index always goes with a higher NPV.', 'The index is value per rupee. A small project can have a high index and a low NPV.'),
  fact('Two independent projects do not have to be ranked if there is money for both.', 'Two independent projects have to be ranked, even if there is money for both.', 'Each is accepted or rejected on its own figures.'),
  fact('At the crossover rate, the two rivals have the same NPV.', 'At the crossover rate, both rivals have an NPV of nil.', 'The two lines meet there, which may be well above nil.'),
  fact('A change in the cost of capital can change which of two rivals has the higher NPV.', 'A change in the cost of capital leaves the order of two rivals by NPV as it was.', 'Late cash loses more value than early cash when the rate goes up.'),
  fact('The IRR of the difference between two rivals’ cash flows is their crossover rate.', 'The average of two rivals’ IRRs is their crossover rate.', 'At that rate the difference between them is worth nil. This holds for flows whose difference changes sign once.'),
];

const RATION: Fact[] = [
  fact('A limit set by the company’s own management is called soft capital rationing.', 'A limit set by the company’s own management is called hard capital rationing.', 'Management could lift such a limit if it wished.'),
  fact('Hard capital rationing arises when the market will not supply more money.', 'Hard capital rationing arises when the board sets a ceiling on spending.', 'The limit comes from outside the company.'),
  fact('With divisible projects and one short budget, taking them in order of profitability index gives the highest total NPV.', 'With divisible projects and one short budget, taking them in order of NPV gives the highest total NPV.', 'The index shows the value added by each rupee, and rupees are what is short.'),
  fact('With indivisible projects, the order of the index may fail to give the best set.', 'With indivisible projects, the order of the index always gives the best set.', 'Some money may be left idle. Another set may use the budget better.'),
  fact('The aim under capital rationing is the highest total NPV within the budget.', 'The aim under capital rationing is to accept as many projects as possible.', 'A few large projects may add more than many small ones.'),
  fact('A project with a negative NPV should not be taken up just to use the rest of a budget.', 'A project with a negative NPV should be taken up if money is left in the budget.', 'It would lower the total value. Idle money can be kept or returned.'),
  fact('Under capital rationing, a project with a positive NPV may have to be turned down.', 'Under capital rationing, every project with a positive NPV is still taken up.', 'There is not enough money for all the sound projects.'),
  fact('If two projects are rivals, a set that holds both has to be struck out.', 'If two projects are rivals, a set that holds both may be kept if the budget allows it.', 'Only one of them can be carried out, however much money there is.'),
];

const CHOOSING: Scene[] = [
  {
    stem: 'Two rivals last the same time. The small one costs ₹ 1,00,000 and has an NPV of ₹ 30,000 and an IRR of 28%. The large one costs ₹ 10,00,000 and has an NPV of ₹ 1,20,000 and an IRR of 17%. The cost of capital is 12%, and money is not short. Which should be chosen?',
    correct: 'The large one, as it adds ₹ 90,000 more',
    wrong: [wrong('The small one, as it earns 11 points more', 'Ranked rivals of different size by a rate.', 'A high rate on a small sum adds only ₹ 30,000.', true), wrong('The small one, as it puts less money at risk', 'Took a small outlay as a merit.', 'The cost of capital already pays for the risk.'), wrong('Both, as each one earns more than 12%', 'Treated rivals as independent projects.', 'Only one of them can be carried out.')],
    why: 'The extra ₹ 9,00,000 adds ₹ 90,000 of NPV, so it earns more than its cost.',
  },
  {
    stem: 'The IRR of rival P is 22% and that of rival Q is 19%. Their crossover rate is 14%. Above 14%, P has the higher NPV. The cost of capital is 11%. Which should be chosen?',
    correct: 'Q, as its NPV is higher at 11%',
    wrong: [wrong('P, as its IRR is higher than that of Q', 'Went by the IRR.', 'Below the crossover rate, the NPV of Q is higher.', true), wrong('P, as the crossover rate is above 11%', 'Turned the crossover round.', 'P leads only at rates above 14%.'), wrong('Neither, as 11% is below the crossover rate', 'Took the crossover for a hurdle.', 'Both have an IRR above 11%, so both have a positive NPV.')],
    why: 'P leads above 14%, so Q leads below it. The cost of capital, 11%, lies below.',
  },
  {
    stem: 'Rivals R and S cost the same and last 5 years. R pays early, and S pays more in all but late. At present S has the slightly higher NPV. The cost of capital then goes up by 5 points. What is the likely effect?',
    correct: 'R may overtake S, as late cash loses more',
    wrong: [wrong('S stays ahead, as it still pays more in all', 'Looked at totals that are not discounted.', 'The total is the same, but its value today falls.', true), wrong('S draws further ahead, as rates favour late cash', 'Turned the effect of the rate round.', 'A higher rate hurts late cash most.'), wrong('Nothing changes, as both cost the same', 'Looked at the outlay alone.', 'The outlay does not change, but the value of the inflows does.')],
    why: 'Late inflows pass through more years of discounting. A small lead can be lost when the rate goes up.',
  },
  {
    stem: 'A larger rival costs ₹ 4,00,000 more than a smaller one. The extra outlay has an IRR of 9%. Both rivals have an IRR above the cost of capital, which is 12%. Which should be chosen?',
    correct: 'The smaller, as the extra sum earns too little',
    wrong: [wrong('The larger, as its own IRR is above 12%', 'Judged the larger rival as a whole.', 'The part that sets it apart earns only 9%.', true), wrong('The larger, as it brings in more cash', 'Looked at the inflows without their cost.', 'The extra inflows do not cover the cost of the extra money.'), wrong('Neither, as 9% is below the cost of 12%', 'Applied the rate on the difference to both.', 'The smaller one is sound by itself.')],
    why: 'The first part of the money earns its cost. The extra ₹ 4,00,000 earns 9% and costs 12%, so its NPV is negative.',
  },
  {
    stem: 'Machine M lasts 3 years and has an NPV of ₹ 90,000. Machine N lasts 6 years and has an NPV of ₹ 1,20,000. The work goes on for many years, and either machine would be bought again. What is wrong with choosing N by its NPV?',
    correct: 'M could be repeated within the life of N',
    wrong: [wrong('M has the higher NPV for each year, ₹ 30,000', 'Divided NPV by the years.', 'The result may point the right way, but an average without discounting is not a proof.', true), wrong('N should be judged by its IRR in such a case', 'Changed the measure and not the span.', 'An IRR does not correct for a different life.'), wrong('Nothing, as the higher NPV always decides', 'Used the rule for equal spans.', 'The two NPVs cover 3 years and 6 years.')],
    why: 'Over 6 years M can be bought twice. Its second NPV, discounted for 3 years, has to be added before the two are compared.',
  },
  {
    stem: 'A rice mill will be closed in 5 years, and nothing will replace it. It can buy a machine that lasts 5 years or one that would last 9. How should the two be compared?',
    correct: 'Over 5 years, with a sale price for the second',
    wrong: [wrong('By equal yearly cost, over 5 and over 9 years', 'Used the tool for a need that never ends.', 'After 5 years the service is not wanted, so later years are worth nothing here.', true), wrong('Over 45 years, by repeating both machines', 'Repeated what will not be repeated.', 'The mill closes in 5 years.'), wrong('By price alone, as both do the same work', 'Left out running costs and the sale at the end.', 'These may differ and are part of the comparison.')],
    why: 'The need ends in year 5. The longer-lived machine is then sold, and its price at that date belongs in the flows.',
  },
  {
    stem: 'A budget of ₹ 10,00,000 is available. Project A costs ₹ 6,00,000 with an index of 1.4. B and C cost ₹ 5,00,000 each, with an index of 1.3. None can be split, and there are no others. What should be chosen?',
    correct: 'B and C, with a total NPV of ₹ 3,00,000',
    wrong: [wrong('A alone, with the highest index of 1.4', 'Followed the order of the index.', 'A adds only ₹ 2,40,000 and leaves ₹ 4,00,000 idle.', true), wrong('A and B, with a total NPV of ₹ 3,90,000', 'Went over the budget.', 'Together they cost ₹ 11,00,000.'), wrong('A and four-fifths of B, for ₹ 3,60,000', 'Split a project.', 'The projects have to be taken whole.')],
    why: 'NPVs: A ₹ 2,40,000, B and C ₹ 1,50,000 each. B and C use the whole budget and add ₹ 3,00,000.',
  },
  {
    stem: 'A project has an NPV of −₹ 40,000 if it is paid for with share capital only. A loan at the market rate would bring tax savings worth ₹ 1,10,000 today. Issuing the shares costs ₹ 25,000. What does the adjusted present value say?',
    correct: 'Accept, as ₹ 45,000 is left after all effects',
    wrong: [wrong('Accept, as ₹ 70,000 is left after all effects', 'Left out the cost of issuing shares.', 'It is paid only because of the project, so it counts.', true), wrong('Reject, as the project itself loses ₹ 40,000', 'Stopped at the base case.', 'The tax savings on the loan come with the project here.'), wrong('Reject, as ₹ 1,75,000 is lost in all', 'Took the tax savings for a cost.', 'They add to value.')],
    why: '−₹ 40,000 − ₹ 25,000 + ₹ 1,10,000 = ₹ 45,000.',
  },
];

const ADVICE: Scene[] = [
  {
    stem: 'A group runs a power supply business, with steady income, and a game studio, with very uncertain income. Its average cost of capital is 13%. The power division offers a project with an IRR of 11%. The studio offers one with 15%. What is the best advice?',
    correct: 'Test each against a rate that fits its own risk',
    wrong: [wrong('Take the studio’s project and reject the other', 'Used the average for both.', '13% may be too high for steady income and too low for games.', true), wrong('Take both, as they earn 13% on average', 'Averaged two projects.', 'Each project has to earn a return that fits its risk.'), wrong('Reject both, as neither risk is well known', 'Gave up too soon.', 'Listed companies in each trade can show what investors ask for.')],
    why: 'A steady project may add value at 11%, and a risky one may destroy it at 15%. The average rate hides both.',
  },
  {
    stem: 'A division says: “We shall pay for this risky project with a bank loan at 9%. So its hurdle rate should be 9%.” What is the best reply?',
    correct: 'The rate follows the risk of the project, not the loan',
    wrong: [wrong('That is right, as 9% is what the money costs', 'Took the interest on one loan for the cost of capital.', 'The bank lends at 9% because the whole company stands behind the loan.', true), wrong('The rate should be 9% less the tax saved', 'Went further in the wrong direction.', 'The tax saving on interest is real, but it does not make the project safe.'), wrong('No rate is needed, as the loan covers the outlay', 'Took borrowed money as free of cost.', 'Lenders and owners both have to be paid from the project.')],
    why: 'The loan uses up borrowing power that belongs to the whole company. The owners bear the risk, and they want a return for it.',
  },
  {
    stem: 'A company ranks its divisible projects by index, for a budget that is short this year only. Next year money will be plentiful. One sound project can wait a year without much loss. Another must be taken now or never. How should this change the choice?',
    correct: 'Weigh what is lost by waiting against each outlay',
    wrong: [wrong('Not at all, as the index already decides', 'Used a rule for one budget as if nothing could wait.', 'A project that is put off is not lost.', true), wrong('Take only the projects that cannot wait', 'Turned one point into a rule.', 'One of them may add little, while a delay elsewhere may cost much.'), wrong('Put all projects off until next year', 'Went too far.', 'The money of this year would lie idle, and one project would be lost.')],
    why: 'The scarce money of this year should go where a delay costs most for each rupee of outlay.',
  },
  {
    stem: 'A report compares two rivals. X has an NPV of ₹ 3,00,000 over 4 years. Y has an NPV of ₹ 4,20,000 over 8 years. It advises Y. The factory needs this service without end. The cost of capital is 12%. The annuity factors are 3.037 for 4 years and 4.968 for 8. What is the best comment?',
    correct: 'X is better, as it adds ₹ 98,782 a year against ₹ 84,541',
    wrong: [wrong('Y is better, as ₹ 4,20,000 is more than ₹ 3,00,000', 'Compared totals over different spans.', 'X can be repeated after 4 years.', true), wrong('X is better, as ₹ 75,000 a year is more than ₹ 52,500', 'Divided the NPVs by the years.', 'The choice is the same, but the yearly figures leave out the time value of money.'), wrong('Y is better, as it is worth ₹ 20,86,560 in the long run', 'Multiplied by the annuity factor.', 'To spread a present value over the years, divide by the factor.')],
    why: '₹ 3,00,000 ÷ 3.037 = ₹ 98,782, and ₹ 4,20,000 ÷ 4.968 = ₹ 84,541. With endless service, the higher yearly value wins.',
  },
  {
    stem: 'A board uses equal yearly costs to choose between a printer that lasts 2 years and one that lasts 6. The technology changes fast, and prices of better printers are falling. What should it keep in mind?',
    correct: 'The method assumes the same machine and price each time',
    wrong: [wrong('The method fails whenever two lives are not equal', 'Rejected the tool for the case it was made for.', 'Unequal lives are the reason to use it.', true), wrong('The method favours the long life in every case', 'Turned a possible result into a rule.', 'The yearly figure can favour either life.'), wrong('The method leaves out the running costs', 'Misread what goes into the figure.', 'Running costs are part of the present value that is spread.')],
    why: 'If better and cheaper printers are coming, the short life has an extra merit: the choice can be made again in 2 years.',
  },
  {
    stem: 'A company sets a budget of ₹ 5 crore, though banks would lend it more at a fair rate. Projects with a total NPV of ₹ 2 crore are turned down each year. What should the board ask itself?',
    correct: 'Is the reason for the limit worth ₹ 2 crore a year?',
    wrong: [wrong('Which projects have the highest accounting return?', 'Asked for another ranking.', 'No ranking can recover what the limit itself shuts out.', true), wrong('How can the outside lenders be made to agree?', 'Took a soft limit for a hard one.', 'The banks are willing. The limit is the company’s own.'), wrong('Could a lower hurdle rate free more money?', 'Mixed up the rate and the budget.', 'A lower rate would only lengthen the list of accepted projects.')],
    why: 'This is soft rationing. It may be wise if managers are too few or debt would grow too fast, but its price should be known.',
  },
  {
    stem: 'A project is judged twice. At a weighted average cost of capital that includes cheap debt after tax, its NPV is ₹ 6,00,000. An analyst then adds ₹ 1,50,000 for the tax saved on the project’s loan. What is wrong?',
    correct: 'The tax saving is already in the average rate',
    wrong: [wrong('Nothing, as tax saved on a loan has real value', 'Counted a real saving twice.', 'The debt is in the average at its cost after tax.', true), wrong('The saving should be taken off, not added', 'Changed the sign of a saving.', 'A saving is never a cost. Here it is simply there already.'), wrong('The saving should be discounted at a higher rate', 'Looked for a fault in the rate.', 'No rate would mend a double count.')],
    why: 'There are two ways: discount at the average rate, or value the project as if it had only share capital and add the effects of financing. They must not be mixed.',
  },
  {
    stem: 'A group uses 14% for all divisions. Over ten years its safe divisions have shrunk and its risky ones have grown. Investors now ask for a higher return on its shares. What is the most likely link?',
    correct: 'One rate let risky projects in and kept safe ones out',
    wrong: [wrong('The rate of 14% was too high for all the projects', 'Looked for one mistake in one direction.', 'A rate too high for all would have held back the risky divisions as well.', true), wrong('Safe divisions always shrink in a large group', 'Turned one case into a rule.', 'They grow if their sound projects are accepted.'), wrong('Investors judge a group by its size, not its risk', 'Brought in another cause without evidence.', 'The question speaks of a higher return, which goes with higher risk.')],
    why: 'Projects of low risk could not reach 14%, while risky ones passed at a rate too low for them. The mix of the group changed.',
  },
];

export const wordTemplates: Template[] = [
  ...[
    cause,
    tool,
    matchTemplate({
      id: 'F21.match-terms',
      conceptId: 'c7',
      difficulty: 'easy',
      intro: 'Match each term with its meaning.',
      heads: ['Term', 'Meaning'],
      hints: ['Some terms are about rivals, some about short money, and some about rates.'],
      pairs: [
        ['Crossover rate', 'The discount rate at which two projects have the same NPV'],
        ['Hurdle rate', 'The least return that a project must earn'],
        ['Soft capital rationing', 'A spending limit that the company sets for itself'],
        ['Hard capital rationing', 'A shortage of money because the market will not supply more'],
        ['Divisible project', 'A project that can be taken up in part'],
        ['Equivalent annual value', 'An NPV spread as an equal sum over the years of a project'],
        ['Common life', 'A span in which projects of different lives each repeat a whole number of times'],
        ['Adjusted present value', 'NPV as if there were only share capital, with the effects of financing added'],
        ['Conglomerate', 'A group of companies in unlike lines of business'],
      ],
    }),
    factTemplate({ id: 'F21.true-hurdle-rates', conceptId: 'c7', difficulty: 'easy', about: 'hurdle rates', facts: HURDLE, hints: ['Whose risk should the rate reflect?'] }),
    statementsTemplate({ id: 'F21.three-statements-rivals', conceptId: 'c1', difficulty: 'medium', about: 'ranking two rival projects', facts: CONFLICT, hints: ['NPV is a sum and IRR is a rate. Which one shows what the owners gain?'] }),
    sceneTemplate({ id: 'F21.which-rival', conceptId: 'c2', difficulty: 'medium', scenes: CHOOSING, hints: ['What does each choice add in today’s money, over the same span?'] }),
    sceneTemplate({ id: 'F21.advice-to-a-board', conceptId: 'c7', difficulty: 'complex', scenes: ADVICE, hints: ['What does the usual rule take for granted, and does it hold here?'] }),
  ].map((t) => twoMarks(t)),
  tfTemplate({ id: 'F21.tf-capital-rationing', conceptId: 'c4', difficulty: 'easy', facts: RATION, hints: ['Money is short. What should each rupee do?'] }),
];
