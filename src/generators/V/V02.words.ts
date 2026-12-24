/** V02 word templates: why a rate misleads, terms, reinvestment, several rates, and advice to a board that loves rates. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, twoMarks, type Category, type Fact, type Item, type Scene } from './V02.shared';

type K = 'scale' | 'timing' | 'life' | 'signs';
const CAUSES: Record<K, Category> = {
  scale: { label: 'Scale: the outlays differ, and a rate does not show the size', means: 'This fits only plans of unlike size.', chosen: 'Took it for a matter of size.' },
  timing: { label: 'Timing: one plan pays early, the other late', means: 'This fits only plans of like size and life whose cash comes at different times.', chosen: 'Took it for a matter of early and late cash.' },
  life: { label: 'Life: the plans run for different numbers of years', means: 'This fits only plans that end in different years.', chosen: 'Took it for a matter of different lives.' },
  signs: { label: 'Signs: the flows turn from plus to minus more than once', means: 'This fits only a plan with a payment after its first receipts.', chosen: 'Took it for flows with several changes of sign.' },
};
const CASES: Item<K>[] = [
  item('A kiosk for ₹ 2 lakh earns 45%. A shop for ₹ 60 lakh earns 22%. Both run for five years with level cash.', 'scale', 'life', 'The two differ in size only. 45% of a small sum can be less than 22% of a large one.'),
  item('A bus company can buy two buses at 30% or twelve buses at 21%, all for the same six years and with level cash.', 'scale', 'timing', 'More buses mean more money at work, though at a lower rate.'),
  item('A small print of a book needs ₹ 1 lakh, a large one ₹ 9 lakh. Each is sold out after one year.', 'scale', 'life', 'Both end after a year, so only the size differs.'),
  item('Two mills cost ₹ 50 lakh and ₹ 1.5 crore. Both bring level cash for eight years. The small one has the higher IRR.', 'scale', 'timing', 'Life and pattern are the same. The outlay is three times as large.'),
  item('Two orchards cost the same and are cut down after twelve years. Papaya brings its best crops in years 2 to 4, and walnut in years 9 to 12.', 'timing', 'life', 'Outlay and life are the same. Only the years of the good crops differ.'),
  item('Two mines cost ₹ 80 lakh each and run for five years. The ore of the first is rich at the top, that of the second deep down.', 'timing', 'scale', 'The first mine pays early and the second late, with the same money and the same life.'),
  item('Two games cost the same to make and are sold for three years. One sells at once, while the other grows by word of mouth.', 'timing', 'scale', 'Same outlay, same years. The cash comes sooner from the first.'),
  item('Two bonds cost ₹ 1,000 each and end after ten years. One pays interest every year, the other pays everything at the end.', 'timing', 'life', 'Both end on the same day. The cash comes in a different order.'),
  item('A tent for ₹ 10 lakh lasts two seasons at 34%. A hall for ₹ 10 lakh lasts fifteen years at 19%. The rent of each is level.', 'life', 'scale', 'The money is the same. One plan ends long before the other.'),
  item('A one-year loan to a dealer earns 25%. A seven-year loan of the same size earns 17%.', 'life', 'scale', 'The size is the same. The first loan ends after one year, and nobody knows what the money earns after that.'),
  item('Leasing out a crane for one year brings 28% on its price, for nine years 18%, with level rent.', 'life', 'timing', 'The rent is level in both cases. The number of years differs.'),
  item('A pit is dug for ₹ 40 lakh, earns well for six years, and must then be filled at a cost of ₹ 25 lakh.', 'signs', 'life', 'A payment follows the receipts, so there can be two rates.'),
  item('A power station pays for itself, but its reactor has to be taken apart at high cost in the last year.', 'signs', 'timing', 'The flows run minus, plus, minus.'),
  item('A ship earns for eight years, needs a large rebuilding, and then earns for eight more.', 'signs', 'life', 'The rebuilding turns the flow of one year to minus, between two spells of plus.'),
  item('An oil firm buys a second pump. It gets the same oil out sooner, so it has more now and less later.', 'signs', 'timing', 'Beside the old pump, the flows are first minus, then plus, then minus again.'),
];

const AFTER: Fact[] = [
  fact('To earn the IRR over the whole life, the owner must put early cash to work at the IRR.', 'To earn the IRR over the whole life, the owner may let early cash lie idle.', 'The IRR is earned only on money that is still in the project.'),
  fact('A project that pays only once, at the end, earns its IRR without any new use for cash.', 'A project that pays only once, at the end, earns its IRR only if cash is put to work again.', 'No cash comes early, so there is nothing to put to work.'),
  fact('NPV fits a firm that can put free cash to work at the cost of capital.', 'NPV fits a firm that can put free cash to work at the IRR of each project.', 'Discounting at the cost of capital values early cash at that rate.'),
  fact('If early cash earns less than the IRR, the owner earns less than the IRR over the whole life.', 'If early cash earns less than the IRR, the owner still earns the IRR over the whole life.', 'A part of the money works at a lower rate for a part of the time.'),
  fact('The modified IRR states openly at which rate free cash is put to work.', 'The modified IRR leaves open at which rate free cash is put to work.', 'The rate has to be chosen before the final sum can be found.'),
  fact('If cash is put to work at a rate below the IRR, the modified IRR of a plain project with early cash lies below its IRR.', 'If cash is put to work at a rate below the IRR, the modified IRR of a plain project with early cash lies above its IRR.', 'The final sum is smaller than it would be at the IRR.'),
  fact('The IRR of a project does not depend on the cost of capital.', 'The IRR of a project rises with the cost of capital.', 'It follows from the cash flows alone.'),
  fact('The modified IRR changes if the rate for free cash changes.', 'The modified IRR stays the same if the rate for free cash changes.', 'Another rate gives another final sum.'),
  fact('The longer a project pays early cash, the more the rate for free cash matters.', 'The longer a project pays early cash, the less the rate for free cash matters.', 'More cash is at work outside the project, and for a longer time.'),
  fact('Two projects with the same IRR can leave their owners with different final sums.', 'Two projects with the same outlay and the same IRR always leave their owners with the same final sum.', 'One may pay early and the other late, and early cash earns another rate.'),
  fact('With one change of sign, a project has at most one IRR.', 'With one change of sign, a project can have two IRRs.', 'The number of rates is never higher than the number of changes of sign.'),
  fact('For one plain project, NPV and IRR lead to the same yes or no.', 'For one plain project, NPV and IRR often lead to different answers.', 'If the outlay comes first, NPV is above nil exactly when the IRR is above the cost of capital.'),
];

const SEVERAL: Fact[] = [
  fact('A project can have positive and negative flows and still have no IRR at all.', 'Every project with positive and negative flows has an IRR.', 'Its NPV may stay above nil, or below it, at every rate.'),
  fact('Two changes of sign allow two IRRs, but do not make them certain.', 'Two changes of sign always lead to two IRRs.', 'The changes set the highest possible number and no more.'),
  fact('With two IRRs, the average of the two has no meaning.', 'With two IRRs, the average of the two is the true return.', 'At the average, NPV is not nil. No sum of money earns this rate.'),
  fact('The modified IRR is a single figure, however often the flows change sign.', 'The modified IRR has as many values as the flows have changes of sign.', 'It joins one sum today and one sum at the end.'),
  fact('If a project brings money first and costs later, a low IRR is a good sign.', 'If a project brings money first and costs later, a high IRR is a good sign.', 'The IRR is then the price of the money received.'),
  fact('With two IRRs, NPV at the cost of capital still gives a clear answer.', 'With two IRRs, NPV at the cost of capital gives no answer either.', 'One rate goes in, and one figure comes out.'),
  fact('For an outlay, receipts and a closing cost, NPV can be negative at a cost of capital of nil.', 'For an outlay, receipts and a closing cost, NPV is always positive at a cost of capital of nil.', 'At nil the flows are simply added up, and a large closing cost can outweigh the gain.'),
  fact('The extra flows between two plain rivals may change sign twice.', 'The extra flows between two plain rivals change sign once only.', 'The difference of two plain projects need not be plain itself.'),
  fact('A trial search for the IRR stops at one rate, even if there is a second one.', 'A trial search for the IRR always shows whether there is a second rate.', 'It ends where NPV is nil. Counting the changes of sign gives the warning.'),
  fact('A closing cost lowers NPV more if the cost of capital is low.', 'A closing cost lowers NPV more if the cost of capital is high.', 'A late payment weighs more in money of today if the rate is low.'),
  fact('Two payments in a row before the first receipt make no second change of sign.', 'Two payments in a row before the first receipt make a second change of sign.', 'The sign changes once, when the receipts begin.'),
  fact('A year without any flow does not count as a change of sign.', 'A year without any flow counts as a change of sign.', 'Nil is neither plus nor minus.'),
];

const CROSS: Fact[] = [
  fact('At the crossover rate, two projects have the same net present value.', 'At the crossover rate, two projects have the same internal rate of return.', 'The IRR of each project is one fixed figure. The NPVs move with the rate, and here they meet.'),
  fact('The crossover rate is the IRR of the difference between the flows of two projects.', 'The crossover rate is the difference between the IRRs of two projects.', 'Where the difference has an NPV of nil, both projects are worth the same.'),
  fact('If two plain profiles cross once, with both NPVs above nil, NPV and IRR agree on the rivals at higher rates.', 'If two plain profiles cross once, with both NPVs above nil, NPV and IRR agree on the rivals at lower rates.', 'Above the crossover, the plan with the higher IRR also has the higher NPV.'),
  fact('Two projects need not have a crossover rate.', 'Two projects always have a crossover rate.', 'One may be worth more than the other at every rate.'),
  fact('A later pattern of cash makes NPV fall faster as the rate rises.', 'A later pattern of cash makes NPV fall more slowly as the rate rises.', 'Distant sums lose more value when the rate goes up.'),
  fact('The crossover rate does not depend on the firm’s cost of capital.', 'The crossover rate rises with the firm’s cost of capital.', 'It follows from the flows of the two projects alone.'),
  fact('At a rate of nil, NPV is the plain sum of all flows.', 'At a rate of nil, NPV is nil for every project.', 'Every factor is then 1.'),
  fact('If the extra outlay for the larger plan earns more than the cost of capital, the larger plan has the higher NPV.', 'If the extra outlay for the larger plan earns more than the cost of capital, the smaller plan has the higher NPV.', 'The extra outlay is itself an investment with an NPV above nil.'),
  fact('If the cost of capital is far from the crossover rate, a small mistake in it does not change the choice.', 'If the cost of capital is far from the crossover rate, a small mistake in it changes the choice.', 'The order of two rivals turns only at the crossover.'),
  fact('The extra outlay can be tested by its IRR even if the two projects have different lives.', 'The extra outlay can be tested by its IRR only if both projects have the same life.', 'The flows are subtracted year by year, with nil after the end of the shorter project. Whether the work goes on is another question.'),
];

const PAIRS: [string, string][] = [
  ['Incremental IRR', 'Return on the extra outlay for the larger of two rivals'],
  ['Crossover rate', 'Rate at which two rivals have the same net present value'],
  ['Modified IRR', 'Rate at which the outlay grows into the final sum'],
  ['Final sum (terminal value)', 'Receipts together with what they earn until the last year'],
  ['Modified NPV', 'Final sum in money of today, less the outlay'],
  ['NPV profile', 'Curve of net present value at different discount rates'],
  ['Change of sign', 'A flow of plus followed by one of minus, or the reverse'],
  ['Conflict of scale', 'A high rate on a small sum against a lower rate on a large one'],
  ['Conflict of timing', 'Early cash in one plan, late cash in the other, at the same outlay'],
  ['Reinvestment rate', 'What free cash earns between its receipt and the end'],
];

const ADVICE: Scene[] = [
  {
    stem: 'A firm has ₹ 1 crore of its own and no other use for it than a deposit at 8%, its cost of capital. Plan A takes ₹ 10 lakh at 40%, plan B takes the whole crore at 20%. They exclude each other, and each lasts one year. The owner wants plan A for its 40%. What do you say?',
    correct: 'Take plan B: it leaves ₹ 8.8 lakh more at the end of the year',
    wrong: [
      err('Take plan A: each rupee in it earns twice as much', 'Looked at each rupee and not at all of them.', 'With plan A, ₹ 90 lakh lie in the deposit at 8%.', true),
      err('Take plan A: the deposit on the other ₹ 90 lakh makes up for the rest', 'Did not work out the deposit.', 'It brings ₹ 7.2 lakh, so plan A comes to ₹ 11.2 lakh of gain in all, against ₹ 20 lakh.'),
      err('Take plan B: a larger plan is worth more if both earn above 8%', 'Gave the right plan for a wrong reason.', 'Size alone decides nothing. ₹ 10 lakh at 40% would beat ₹ 20 lakh at 10%.'),
    ],
    why: 'Plan A brings 4 + 7.2 = ₹ 11.2 lakh of gain, plan B brings ₹ 20 lakh.',
  },
  {
    stem: 'A quarry shows IRRs of 6% and 34%. Its flows are an outlay, receipts and a high cost of restoring the land. The cost of capital is 12%. The manager says: “The lower rate is below 12%, so reject.” What is right?',
    correct: 'Accept, if NPV at 12% is above nil, as it is between the two rates here',
    wrong: [
      err('Reject, as a project must beat the cost of capital with both rates', 'Made up a rule for two rates.', 'Neither rate is the return of the quarry. NPV has to be tested at 12%.', true),
      err('Reject, as a project with two rates cannot be judged', 'Gave up too soon.', 'NPV judges it without trouble.'),
      err('Accept, as the average of the two rates is 20%', 'Used an average without meaning.', 'NPV is not nil at the average rate, so it is no rate of return.'),
    ],
    why: 'With an outlay first and a cost at the end, NPV is negative at very low and very high rates and positive between 6% and 34%.',
  },
  {
    stem: 'A sales page praises a machine with an IRR of 38% over ten years. The buyer can put the yearly receipts only into deposits at 7%. The buyer expects that ₹ 1 lakh will grow at 38% a year for ten years. What is wrong?',
    correct: '38% is earned only on money that is still in the machine',
    wrong: [
      err('38% is the return for all ten years together and not for one', 'Mistook a yearly rate for a total.', 'The IRR is a rate a year. The question is on how much money it is earned.', true),
      err('38% leaves out that the machine wears out', 'Pointed to another matter.', 'The outlay is in the IRR, so the wear is covered.'),
      err('38% is right, but only if the receipts are spent at once', 'Took the direction the wrong way round.', 'If they are spent, they earn nothing until year ten.'),
    ],
    why: 'Most of the money comes back early and then earns 7%. Over ten years the wealth of the buyer grows at a much lower rate than 38%.',
  },
  {
    stem: 'Two rivals of the same outlay cross at 11%. Below that rate plan Late is ahead, above it plan Early. The finance head puts the cost of capital “somewhere between 9% and 13%”. What should the board do first?',
    correct: 'Work on a better estimate of the cost of capital, since the choice turns on it',
    wrong: [
      err('Take plan Early, since it has the higher IRR at any cost of capital', 'Fell back on the IRR.', 'At a cost of capital of 9% or 10%, plan Late is worth more.', true),
      err('Take plan Late, since it brings more cash in total', 'Added up cash without its date.', 'At a cost of capital of 12% or 13%, plan Early is worth more.'),
      err('Take the middle of 9% and 13%, since mistakes cancel', 'Hoped for luck.', 'The middle is 11%, where both are worth the same. It decides nothing.'),
    ],
    why: 'If the range lay wholly below or wholly above 11%, the estimate would be good enough. Here it is not.',
  },
  {
    stem: 'A project pays ₹ 50 lakh of advance to the firm today. The firm must build a road for it and pay ₹ 58 lakh in one year. The IRR is 16%, and the cost of capital is 13%. The project head says: “16% beats 13%.” What do you advise?',
    correct: 'Reject: the advance costs 16%, and other money costs only 13%',
    wrong: [
      err('Accept: the IRR lies above the cost of capital', 'Used the rule for projects that pay out first.', 'Here the firm receives first. The rate is a cost.', true),
      err('Accept: ₹ 50 lakh today is worth more than ₹ 58 lakh in a year', 'Did not test this.', 'At 13%, ₹ 58 lakh in a year is worth ₹ 51.3 lakh today.'),
      err('Reject: a project without an outlay has no IRR', 'Denied a rate that exists.', '58 ÷ 50 = 1.16, so the rate is 16%.'),
    ],
    why: 'NPV is 50 − 58 ÷ 1.13 = −₹ 1.3 lakh.',
  },
  {
    stem: 'A board wants one figure for each project and likes rates. It now ranks rivals by the modified IRR. Two rivals run for the same years. One costs ₹ 5 lakh, the other ₹ 80 lakh. What should the accountant add?',
    correct: 'The modified IRR is still a rate, so rivals of unlike size need their NPV',
    wrong: [
      err('Nothing: the modified IRR and NPV always rank rivals alike', 'Believed that the modified rate cures everything.', 'They agree for the same outlay and life, if free cash earns the cost of capital.', true),
      err('Nothing: the modified IRR already uses the cost of capital', 'Pointed to something true that does not help.', 'It settles the rate for free cash, but not the size.'),
      err('The plain IRR, as the mean of both rates is fair to both', 'Made up a remedy.', 'A mean of two rates measures nothing.'),
    ],
    why: 'For yes or no on one project, the modified IRR is safe if it is worked out at the cost of capital. Between ₹ 5 lakh and ₹ 80 lakh, wealth decides.',
  },
  {
    stem: 'A trader compares a two-year deal at 30% with a six-year deal at 21%. The outlays are the same. The trader says: “After two years I will find another deal at 30%.” For which case is the higher rate of the short deal a good guide?',
    correct: 'Only if such deals can really be found again and again',
    wrong: [
      err('In every case, as a higher rate means faster growth of wealth', 'Took the hope for a fact.', 'After two years the money may earn no more than the cost of capital.', true),
      err('In no case, as deals of unlike life can never be compared', 'Went too far.', 'With an assumption on what follows, they can.'),
      err('Only if the six-year deal has an NPV below nil', 'Asked for something else.', 'Even if both have an NPV above nil, the short one may be the better one, if it can be repeated.'),
    ],
    why: 'NPV assumes that the money earns the cost of capital after year two. The rate assumes a new deal of the same kind. The facts of the market decide which is nearer.',
  },
  {
    stem: 'An analyst reports that a project “has no IRR, so the sheet must hold a mistake”. The flows are + ₹ 10 lakh, − ₹ 20 lakh and + ₹ 15 lakh. At 0%, 10%, 50% and 100% the NPV is above nil. What is the case?',
    correct: 'There is no mistake: NPV is above nil at every rate, so the project pays',
    wrong: [
      err('There is a mistake: flows that change sign twice have two IRRs', 'Took the highest number for the true one.', 'Two is the most they can have. None is possible as well.', true),
      err('There is no mistake, but a project without an IRR must be rejected', 'Blamed the project for a gap of the measure.', 'Its NPV is above nil, whatever money costs.'),
      err('There is a mistake: NPV must turn negative at some high rate', 'Used what holds for an outlay today.', 'This project starts with a receipt. At a very high rate only that ₹ 10 lakh is left.'),
    ],
    why: 'NPV has its lowest value near 50%, and even there it is above nil. So no rate brings it to nil.',
  },
  {
    stem: 'For two sizes of a cold store, the larger one has the lower IRR. The step from small to large costs ₹ 30 lakh and earns 15%. Money costs 11%. The accountant proposes the large one. The director asks: “Why accept a lower return?” Which answer is right?',
    correct: 'The first part of the money earns the same as before, and the step adds 4% above its cost',
    wrong: [
      err('The larger store will in time earn the higher return as well', 'Promised what the figures do not say.', 'The IRR of the larger store stays lower.', true),
      err('The return on the whole does not matter as long as sales grow', 'Used sales as a goal.', 'Growth that earns less than money costs would make the owners poorer.'),
      err('The lower IRR is a mistake of the method, and both earn the same', 'Denied the figures.', 'The rates do differ. They answer another question.'),
    ],
    why: 'The large store is the small one with one more investment at 15%. To give it up means to forgo a gain.',
  },
  {
    stem: 'A project has a level cash flow for six years and an IRR of 18%. The cost of capital is 12%. The modified IRR at 12% is about 15%. The chair asks which figure is “the true return”. What is the best answer?',
    correct: '18% on the money while it is tied up, 15% on the outlay over six years if free cash earns 12%',
    wrong: [
      err('18%, as the modified figure rests on an assumption and the plain one does not', 'Overlooked what the use of the plain rate assumes.', 'For growth over six years, the 18% rests on an assumption as well: that free cash earns 18%.', true),
      err('15%, as the plain figure contains a mistake in the sums', 'Called a correct figure wrong.', 'The 18% is worked out rightly. It answers another question.'),
      err('Neither, as only the cost of capital of 12% is a real rate', 'Mixed up cost and return.', '12% is what the money costs, not what the project earns.'),
    ],
    why: 'Both figures lie above 12%, so both say yes. They differ in what happens to the cash after it has come back.',
  },
  {
    stem: 'Two plans exclude each other. Plan X has the higher IRR, plan Y the higher NPV at the cost of capital of 10%. The profiles cross at 14%. A bank offers a loan at 9%, and the owner now wants to discount at 9%. Does this change the choice between the plans?',
    correct: 'No: at 9% as at 10%, plan Y is ahead, since both lie below 14%',
    wrong: [
      err('Yes: at 9% the plan with the higher IRR moves ahead', 'Took the direction the wrong way round.', 'Plan X moves ahead only above 14%.', true),
      err('Yes: a lower rate always changes the order of two plans', 'Saw a rule where there is none.', 'The order turns only at 14%.'),
      err('No: the choice between two plans never depends on the rate', 'Gave the right answer for a wrong reason.', 'It does depend on the rate, at 14%.'),
    ],
    why: 'Below the crossover rate plan Y stays ahead. One more point: a loan at 9% is not the cost of capital of the project, so 9% would be the wrong rate anyway.',
  },
  {
    stem: 'A mine needs a payment of ₹ 40 lakh at its end. To “get rid of the second IRR”, the analyst leaves this payment out and finds a single IRR of 24%. The cost of capital is 15%. What do you think of this step?',
    correct: 'It hides a real cost. Keep the payment, and use NPV or the modified IRR',
    wrong: [
      err('It is fine, as a payment in the last year hardly matters at 15%', 'Guessed instead of reckoning.', 'Its present value may be larger than the whole NPV.', true),
      err('It is fine, as long as the single IRR lies above 15%', 'Tested a project that does not exist.', 'The 24% belongs to a mine that need not be closed.'),
      err('It is wrong. The payment should be moved to the first year', 'Changed the date of a flow.', 'Then its present value would be too high.'),
    ],
    why: 'A measure that fails is no reason to change the facts. NPV takes all flows as they are.',
  },
];

const words: Template[] = [
  classifyTemplate({ id: 'V02.why-the-rate-misleads', conceptId: 'c1', difficulty: 'easy', cats: CAUSES, items: CASES, ask: 'What makes the IRR a poor guide here?', hints: ['Compare the plans in outlay, in years, and in the order of their cash.'] }) as Template,
  factTemplate({ id: 'V02.true-of-cash-that-comes-back', conceptId: 'c5', difficulty: 'easy', about: 'rates of return and cash that comes back early', facts: AFTER, hints: ['On which money is the rate earned, and for how long?'] }) as Template,
  matchTemplate({ id: 'V02.match-rate-terms', conceptId: 'c6', difficulty: 'easy', intro: 'Match each term with its meaning.', heads: ['Term', 'Meaning'], pairs: PAIRS, hints: ['Start with the one you are sure of.'] }) as Template,
  statementsTemplate({ id: 'V02.three-statements-on-several-rates', conceptId: 'c4', difficulty: 'medium', about: 'projects with several rates of return, or none', facts: SEVERAL, hints: ['Think of an outlay, receipts and a closing cost.'] }) as Template,
  sceneTemplate({ id: 'V02.advice-to-a-board-that-loves-rates', conceptId: 'c1', difficulty: 'complex', scenes: ADVICE, hints: ['What would the owners hold in the end?'] }) as Template,
  tfTemplate({ id: 'V02.tf-crossover', conceptId: 'c3', difficulty: 'medium', facts: CROSS, hints: ['Picture two curves of NPV that fall as the rate rises.'] }) as Template,
];
export const wordTemplates: Template[] = words.map(twoMarks);
