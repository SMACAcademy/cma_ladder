/** V10 word templates: kinds of real options, their twins among calls and puts, the inputs, what a value rests on, and cases to judge. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, type Category, type Fact, type Item, type Scene } from '../C/costing.shared';
import { twoMarks } from './V10.shared';

type Kind = 'grow' | 'shrink' | 'leave' | 'wait' | 'change';
const KINDS: Record<Kind, Category> = {
  grow: { label: 'Option to expand', means: 'The firm may put in more money later and make a running plan larger.' },
  shrink: { label: 'Option to contract', means: 'The firm may give up a part of a running plan and go on with the rest.' },
  leave: { label: 'Option to abandon', means: 'The firm may end the plan for good and take what it can still get.' },
  wait: { label: 'Option to wait', means: 'Nothing has been built yet, and the firm may put off the outlay.' },
  change: { label: 'Option to switch', means: 'The firm may move between two ways of running, or stop and start again.' },
};
const DEEDS: Item<Kind>[] = [
  item('A tea packer has built its hall long enough for a third line and holds the permit for it.', 'grow', 'wait', 'The plant already runs. The space and the permit let it become larger.'),
  item('A chain of diagnostic centres has opened in one city. Its contract with a hospital group lets it open in six more at a fixed fee.', 'grow', 'wait', 'The first centre is running, and the contract gives access to more.'),
  item('A toll road has land on both sides, bought for two more lanes.', 'grow', 'change', 'Traffic can be watched first. If it is heavy, the road gets wider.'),
  item('A coaching firm rents five floors and may hand back two of them each March.', 'shrink', 'leave', 'It gives up a part and goes on with the other floors.'),
  item('An airline has leased nine aircraft and may return three of them early.', 'shrink', 'leave', 'Six aircraft go on flying, so the plan is cut and not ended.'),
  item('A steel maker can let out one of its two furnaces if orders are weak.', 'shrink', 'change', 'The other furnace stays in use. Output is lower and some cost is saved.'),
  item('A shipping firm may hand a ferry back to its builder within four years for a price fixed today.', 'leave', 'shrink', 'It would end the ferry plan and receive the fixed price.'),
  item('A film studio may stop a series after the first season and sell the sets.', 'leave', 'change', 'The plan ends for good, and something is saved.'),
  item('A mine can be closed and its machines sold at any time in a large market for used machines.', 'leave', 'change', 'The sale is final. It limits the loss if the ore turns out poor.'),
  item('A firm holds a patent for eight years and has not decided yet when to build the plant.', 'wait', 'grow', 'No plant exists. The firm can choose the time of the outlay.'),
  item('A builder has paid for the right to buy a plot at a fixed price until next December.', 'wait', 'grow', 'The builder can watch the market before any building begins.'),
  item('An oil company has a licence for an area and may begin to drill in any of the next five years.', 'wait', 'change', 'The start can be put off until the oil price is known better.'),
  item('A power station has burners for both gas and coal.', 'change', 'grow', 'It can use whichever fuel is cheaper at the time.'),
  item('A copper mine can be shut when the price is low and opened again when the price is high.', 'change', 'leave', 'The stop is not final. The mine moves between two states.'),
  item('A car maker buys welding robots that can be set up for any of its models.', 'change', 'grow', 'The line can move to the model that sells.'),
  item('A sugar mill can make either sugar or ethanol from the same cane.', 'change', 'shrink', 'It picks the product that pays more in each season.'),
];

type Twin = 'call' | 'put' | 'callGiven' | 'putGiven';
const TWINS: Record<Twin, Category> = {
  call: { label: 'It holds a call', means: 'The firm may pay a fixed sum to get something, and need not do so.' },
  put: { label: 'It holds a put', means: 'The firm may give something up for a fixed sum, and need not do so.' },
  callGiven: { label: 'It has given a call', means: 'Somebody else may take something from the firm for a fixed sum. The firm must then accept.' },
  putGiven: { label: 'It has given a put', means: 'Somebody else may make the firm take something for a fixed sum. The firm must then pay.' },
};
const CONTRACTS: Item<Twin>[] = [
  item('A hotel firm may buy the building it rents for ₹ 6 crore at any time in the next three years.', 'call', 'put', 'It may pay the fixed price and own the building. If the building is worth less, it does not.'),
  item('A drug maker may take over a small laboratory for ₹ 9 crore once the trials are over.', 'call', 'putGiven', 'The right lies with the drug maker, and it pays if it uses it.'),
  item('A dairy may add a second chilling hall next year for an outlay fixed in the contract with the builder.', 'call', 'put', 'It pays the outlay and gets the cash flows of the hall, if these are worth more.'),
  item('A bus operator may return its buses to the maker for 60% of the price after two years.', 'put', 'callGiven', 'It may hand over the buses and receive the money.'),
  item('A spinning mill may cancel half of its lease next year and get back a fixed part of its deposit.', 'put', 'call', 'It gives up part of the plan for a fixed sum. This is a put on that part.'),
  item('A road builder may hand a finished toll road over to the state for a guaranteed sum.', 'put', 'putGiven', 'It will do so only if the tolls are worth less than the sum.'),
  item('A city lets a private firm run a car park. The city may buy it back for ₹ 4 crore in year 5. Look at it from the side of the **private firm**.', 'callGiven', 'put', 'The city has the right to buy. The firm loses the car park just when it has become valuable.'),
  item('A founder agrees that an investor may buy the founder’s remaining shares at a price fixed today. Look at it from the side of the **founder**.', 'callGiven', 'putGiven', 'The investor may take the shares for the fixed price, and the founder must sell.'),
  item('A landowner lets a solar firm choose, within a year, whether to buy the land for ₹ 80 lakh. Look at it from the side of the **landowner**.', 'callGiven', 'call', 'The solar firm has the right to buy. The landowner must keep the offer open.'),
  item('A machine maker promises its customer to take the machine back at a fixed price. Look at it from the side of the **maker**.', 'putGiven', 'put', 'The customer may sell. The maker must pay, and will have to do so when the machine is worth little.'),
  item('A state guarantees a metro company that it will take over the line for ₹ 900 crore if the company asks for it. Look at it from the side of the **state**.', 'putGiven', 'callGiven', 'The company may hand over the line, and the state must pay.'),
  item('A parent company agrees to buy a minority owner’s shares in its subsidiary at a fixed price whenever the owner asks. Look at it from the side of the **parent**.', 'putGiven', 'call', 'The minority owner has the right to sell. The parent has to buy.'),
];

type Input = 'share' | 'strike' | 'time' | 'spread' | 'dividend';
const INPUTS: Record<Input, Category> = {
  share: { label: 'The share price today', means: 'It is the present value of the cash flows that the right gives access to.' },
  strike: { label: 'The exercise price', means: 'It is the money paid or received when the right is used.' },
  time: { label: 'The time to expiry', means: 'It is how long the firm can still decide.' },
  spread: { label: 'The volatility', means: 'It is the standard deviation of the yearly return on the project’s worth.' },
  dividend: { label: 'The dividends', means: 'They are cash flows that go to others while the holder of the right waits.' },
};
const FACTS_OF_RIGHTS: Item<Input>[] = [
  item('A firm may open 40 more shops in two years. The cash flows expected from them have a present value of ₹ 7 crore.', 'share', 'strike', 'The present value of the cash flows is what the firm would get by using the right.'),
  item('A firm holds the right to abandon a quarry. The later cash flows of the quarry are worth ₹ 3 crore today.', 'share', 'strike', 'These cash flows are the thing that would be given up.'),
  item('A plant for a patented glue would bring cash flows that are worth ₹ 12 crore in money of today. It has not been built yet.', 'share', 'dividend', 'The right gives access to these cash flows.'),
  item('Building the plant for a patented drug would cost ₹ 15 crore, whenever it is done.', 'strike', 'share', 'The outlay is paid when the firm uses its right to build.'),
  item('A buyer has promised ₹ 2 crore for the machines if the firm gives the plan up.', 'strike', 'share', 'It is the fixed sum received when the right to sell is used.'),
  item('The enlargement of a port may be ordered at a price of ₹ 30 crore that the builder has fixed.', 'strike', 'share', 'The fixed sum is paid when the port is enlarged.'),
  item('The licence to look for gas lapses after four years.', 'time', 'spread', 'After that the firm can no longer decide.'),
  item('A rival’s plant will be ready in 18 months. After that nobody could enter this market any more.', 'time', 'dividend', 'The right to enter is of use for 18 months only.'),
  item('The maker will take the machines back at any time until the end of year 3.', 'time', 'strike', 'The right to sell ends with year 3.'),
  item('The worth of similar wind parks has moved by about 35% a year around its trend.', 'spread', 'share', 'It shows how far the project’s worth may move while the firm can still decide.'),
  item('In a simulation, the yearly return on the project’s worth has a standard deviation of 28%.', 'spread', 'dividend', 'This is how the volatility of a project is often estimated.'),
  item('Each year of delay costs the holder of a mining licence the receipts of that year.', 'dividend', 'time', 'The holder of a call on a share does not get its dividends either.'),
  item('While a firm waits with its new cooler, rivals take a slice of the market, worth ₹ 40 lakh a year.', 'dividend', 'spread', 'The cash is lost by waiting, like a dividend for the holder of a call.'),
];

const VALUE: Fact[] = [
  fact('A real option is a right to act later. The firm need not use it.', 'A real option is a promise to act later. The firm has to keep it.', 'It is used only when this pays, so its worth never falls below nil.'),
  fact('With all else equal, a more uncertain project makes a right over it worth more.', 'With all else equal, a more uncertain project makes a right over it worth less.', 'The holder gains from good cases and leaves the bad ones alone.'),
  fact('With all else equal, a larger later outlay makes the right to expand worth less.', 'With all else equal, a larger later outlay makes the right to expand worth more.', 'The outlay is the exercise price of a call.'),
  fact('With all else equal, a higher promised sale price makes the right to abandon worth more.', 'With all else equal, a higher promised sale price makes the right to abandon worth less.', 'The sale price is the exercise price of a put.'),
  fact('If only the risk-free rate rises, a call on a project is worth more.', 'If only the risk-free rate rises, a call on a project is worth less.', 'The later outlay then weighs less in money of today.'),
  fact('If only the risk-free rate rises, a put on a project is worth less.', 'If only the risk-free rate rises, a put on a project is worth more.', 'The later sale price is then worth less in money of today.'),
  fact('Receipts that are lost while a firm waits lower the worth of its right to wait.', 'Receipts that are lost while a firm waits raise the worth of its right to wait.', 'They are like dividends that go to others.'),
  fact('A right that lets the firm start at any time is worth at least as much as one for the last day only.', 'A right that lets the firm start at any time is worth less than one for the last day only.', 'The firm can always choose to act as if it held the narrower right.'),
  fact('The freedom to choose later adds little if one choice is best in nearly every case.', 'The freedom to choose later adds most if one choice is best in nearly every case.', 'Then there is hardly anything to decide later.'),
  fact('If several rivals hold the same right to enter a market, waiting is worth less to each of them.', 'If several rivals hold the same right to enter a market, waiting is worth more to each of them.', 'The first one to enter may leave little for the others.'),
  fact('Two rights over one project are often worth less together than the sum of both.', 'Two rights over one project are always worth the sum of both.', 'Using one of them can end or shrink the other. A sold plant can no longer grow.'),
  fact('When a financial call can be used only on its last day, a longer time makes it worth at least as much if no dividend is paid.', 'When a financial call can be used only on its last day, a longer time makes it worth less if no dividend is paid.', 'More can happen in a longer time, and the price is paid later.'),
];

const STATIC: Fact[] = [
  fact('A project with an NPV below nil can be worth doing because of the rights that come with it.', 'A project with an NPV below nil can never be worth doing, whatever rights come with it.', 'The worth of the rights is added to the static NPV.'),
  fact('A project with an NPV above nil may still be better started later.', 'A project with an NPV above nil must be started at once.', 'Starting now uses up the right to wait, which may be worth more.'),
  fact('The static NPV treats the plan as fixed from the first day.', 'The static NPV already contains the worth of all later choices.', 'It takes one path of average cash flows and lets nobody react.'),
  fact('The price paid for a right belongs in the sum, just like the outlay.', 'The price paid for a right does not belong in the sum, since a right is no asset that can be touched.', 'It is cash paid today because of the decision.'),
  fact('The expanded NPV is the static NPV plus the worth of the rights.', 'The expanded NPV is the static NPV at a lower discount rate.', 'Each right is valued by itself or on one tree, and then added.'),
  fact('A small first stage with a loss can be the price of a call on a large second stage.', 'A small first stage with a loss should be refused, however good the second stage may turn out.', 'The loss of the first stage is then set against the worth of the right.'),
  fact('If a firm cannot act on what it learns, it holds no real option.', 'If a project is uncertain, the firm holds a real option.', 'Doubt alone is worth nothing. The freedom to react is what counts.'),
  fact('A right to abandon adds nothing if the plant can never be worth less than its sale price.', 'A right to abandon adds something to every project.', 'A right that is never used has a worth of nil.'),
  fact('A project with rights is worth at least as much as the same project without them, before any price is paid for them.', 'A project with rights may be worth less than the same project without them, before any price is paid for them.', 'The firm can leave each right unused.'),
  fact('Rights matter most when the static NPV is close to nil.', 'Rights matter most when the static NPV is far above nil.', 'A very good or very bad project gets the same answer with and without them.'),
  fact('What the firm has already paid for a study is left out, even if the study showed a right.', 'What the firm has already paid for a study is taken off the worth of the right that it showed.', 'The money is gone whether or not the right is used.'),
  fact('A rival with the same right makes the right to wait worth less.', 'A rival with the same right makes the right to wait worth more.', 'Part of the later cash flows may be lost to the rival while the firm waits.'),
];

const MODEL: Fact[] = [
  fact('Risk-neutral chances go with the risk-free rate.', 'Risk-neutral chances go with the firm’s cost of capital.', 'They are set so that the project itself earns the risk-free rate.'),
  fact('A risk-neutral chance is a tool for pricing. It is no forecast.', 'A risk-neutral chance is the best forecast of the good case.', 'It follows from today’s worth, the two later worths and the risk-free rate.'),
  fact('The risk-free growth must lie between the bad and the good case of the tree.', 'The risk-free growth may lie above the good case of the tree.', 'Otherwise the chance would fall outside the range from 0 to 1.'),
  fact('In the formula, the “share price” of a real option is a present value of cash flows without the later outlay.', 'In the formula, the “share price” of a real option is the NPV after the later outlay.', 'The outlay enters as the exercise price. Else it would be counted twice.'),
  fact('The basic Black-Scholes formula values rights that are used on the last day only.', 'The basic Black-Scholes formula values rights that may be used on any day.', 'For a right with earlier days, a tree shows whether using it early is better.'),
  fact('The volatility in the formula is that of the project’s worth, not that of its costs alone.', 'The volatility in the formula is that of the project’s outlay alone.', 'The right depends on how far the worth of the cash flows may move.'),
  fact('A project is not traded each day, so its volatility has to be estimated.', 'A project’s volatility can be read from the exchange like that of a listed share.', 'Similar listed firms or a simulation serve as a guide. The result is therefore less exact.'),
  fact('N(d2) is the risk-neutral chance that a call will be used on its last day.', 'N(d2) is the board’s forecast that a call will be used on its last day.', 'The later outlay is weighed with it, since it is paid only then.'),
  fact('d2 is smaller than d1 as long as there is time and doubt.', 'd2 is larger than d1 as long as there is time and doubt.', 'd2 = d1 − σ × √t, and both σ and t are above nil.'),
  fact('An outlay that may still change by the last day does not fit the basic formula well.', 'An outlay that may still change by the last day makes no difference to the basic formula.', 'The formula takes a fixed exercise price.'),
  fact('More and shorter steps bring a tree near to the Black-Scholes value.', 'More and shorter steps take a tree further away from the Black-Scholes value.', 'For the same right, the formula is the limit of many small steps.'),
  fact('Using the board’s forecast with the risk-free rate gives a wrong value for a right.', 'Using the board’s forecast with the risk-free rate gives the correct value for a right.', 'A forecast needs a rate that pays for risk, and this rate changes with each step of a tree.'),
];

const ADVICE: Scene[] = [
  {
    stem: 'A firm values the right to build a dam in three years. The outlay is ₹ 90 crore. The cash flows are worth ₹ 80 crore today. The analyst puts S = 80 − 90 = −10 and X = 90 into the formula and reports that it does not work. What is the error?',
    correct: 'S must be 80, since the outlay already enters as X',
    wrong: [
      err('X must be 10, since only the gap is still missing', 'Turned the gap into a price.', 'The whole outlay of ₹ 90 crore is paid when the dam is built.', true),
      err('S must be 90, since this is what the dam costs', 'Exchanged the two inputs.', 'The cost is the exercise price X.'),
      err('Nothing, since a project with a loss has no option value', 'Took a loss today for a loss for ever.', 'The worth may rise above ₹ 90 crore within three years.'),
    ],
    why: 'S is the present value of the cash flows before the outlay. The outlay stands in X. Taking it off S as well counts it twice.',
  },
  {
    stem: 'A plan has an NPV of ₹ 6 crore if it is started today. Valued as a call, the plan that can start now or later is worth ₹ 8 crore. The analyst reports a total of ₹ 14 crore. What do you say?',
    correct: 'The plan is worth ₹ 8 crore, and ₹ 2 crore of this comes from waiting',
    wrong: [
      err('The plan is worth ₹ 14 crore, since NPV and option are always added', 'Added two ways of doing the same plan.', 'The firm can build only once. The call contains the start today as well.', true),
      err('The plan is worth ₹ 6 crore, since a positive NPV must be taken at once', 'Left out the freedom to wait.', 'Waiting is worth ₹ 2 crore more.'),
      err('The plan is worth ₹ 2 crore, since only the option adds value', 'Gave only what waiting adds.', 'The ₹ 6 crore are there as well.'),
    ],
    why: 'The right to wait is not a second project. Its call replaces the NPV of starting now. What it adds is the difference.',
  },
  {
    stem: 'A telecom firm refuses a trial network with an NPV of −₹ 5 crore. The trial would have given it a claim on a national network for ₹ 60 crore in two years. Nobody valued this claim. Which figure was missing for a sound decision?',
    correct: 'The worth of the call on the second stage, to be set against the ₹ 5 crore',
    wrong: [
      err('The profit of the national network in its best year', 'Asked for the best case only.', 'A right is worth an average over good cases and nil in the others.', true),
      err('The cost of the studies made before the trial was planned', 'Named money already spent.', 'It is gone in either case.'),
      err('The NPV of the trial at the risk-free rate', 'Lowered the rate instead of valuing the right.', 'A lower rate does not show what the firm could still decide.'),
    ],
    why: 'The trial costs ₹ 5 crore net and buys a call. If the call is worth more than ₹ 5 crore, the trial should go ahead.',
  },
  {
    stem: 'For a sawmill, one analyst adds a right to expand worth ₹ 3 crore and a right to sell the whole mill worth ₹ 2 crore. Both could be used at the end of every year. The report adds ₹ 5 crore to the NPV. What should the board ask?',
    correct: 'Whether both were valued on one tree, since a mill that is sold cannot expand',
    wrong: [
      err('Whether the higher of the two rights was used, since only one may ever be counted', 'Went too far.', 'Both can count. They often serve different cases.', true),
      err('Whether the rights were taken off the NPV, since they are risks', 'Took a right for a risk.', 'A right adds worth, since it need not be used.'),
      err('Whether the bank agrees with the sum, since options are loans', 'Mixed up two things.', 'Real options are choices of the firm, not loans.'),
    ],
    why: 'Rights over one project can get in each other’s way. One tree with the best choice at each point values them together.',
  },
  {
    stem: 'An analyst values the right to abandon a mine. For the good case the report uses the geologist’s forecast of 70%, and it discounts at the risk-free rate. What is wrong?',
    correct: 'A forecast does not fit with the risk-free rate; risk-neutral chances are needed',
    wrong: [
      err('A forecast by a geologist is no use; the chances must be 50% each', 'Made up a rule.', 'The chances follow from the worths and the risk-free rate, not from a coin.', true),
      err('The risk-free rate is right only for the good case', 'Split the rate between the cases.', 'With risk-neutral chances one rate serves both.'),
      err('Nothing: the mine will be sold in the bad case anyway', 'Looked at the choice and not at the price of the right.', 'The choice is right, but the average is not.'),
    ],
    why: 'The forecast holds a reward for risk. Discounting it at the risk-free rate prices the right as if risk cost nothing.',
  },
  {
    stem: 'A cement firm holds land and a permit that never lapses. The NPV of building now is ₹ 4 crore. No rival can come, and no receipts are lost by waiting. The board wants to build at once “before the chance is gone”. What is the best reply?',
    correct: 'The chance does not go away, so the plan that waits may be worth more',
    wrong: [
      err('A positive NPV always means build now, so the board is right', 'Compared with nil only.', 'Building now also gives up the right to wait.', true),
      err('The permit has no price, so it has no worth either', 'Took price for worth.', 'A right can be worth much, even if it was free.'),
      err('Waiting is never of use when a plan has a positive NPV', 'Made a rule out of one case.', 'It is of use if the worth can still fall below the outlay.'),
    ],
    why: 'The NPV of now must beat the worth of the right that is given up. With nothing lost by waiting, haste has no reward.',
  },
  {
    stem: 'A firm raises the volatility in its model from 30% to 60%. The worth of its right to expand doubles, and a weak project is now accepted. The new figure rests on “a feeling that times are wild”. What should the finance head do?',
    correct: 'Ask for evidence, and show at which volatility the decision turns',
    wrong: [
      err('Accept it, since a higher volatility is always the careful choice', 'Took a high figure for a careful one.', 'Here it makes the project look better.', true),
      err('Set the volatility to nil, so that nobody can dress up the figures', 'Threw out the doubt.', 'Then the right would lose the very thing that makes it worth something.'),
      err('Drop real options and always go by the static NPV', 'Gave up a tool because of one bad input.', 'The rights are still there and still count.'),
    ],
    why: 'The volatility of a project cannot be read from a screen. A model can be bent through it, so its source and its effect must be shown.',
  },
  {
    stem: 'A maker of trams offers to take back its trams for 70% of the price at any time in five years. The city’s transport firm sees no use in it, “since we plan to keep them”. What is the better view?',
    correct: 'The promise is a put, and its worth belongs in the comparison of offers',
    wrong: [
      err('The promise is worth 70% of the price, and this sum belongs in the comparison', 'Took the price for the gain.', 'By returning a tram, the firm also gives up what the tram is worth.', true),
      err('The promise is a call, since the maker may take the trams back', 'Gave the right to the wrong side.', 'The transport firm decides whether they go back.'),
      err('The promise is worth nothing, since nobody plans to use it', 'Went by today’s plan.', 'It is worth something as long as bad cases are possible.'),
    ],
    why: 'A right counts even if nobody hopes to use it, like an insurance. It pays when trams are worth less than 70% of the price.',
  },
  {
    stem: 'A hotel group may buy the plot next to its hotel for ₹ 7 crore within two years. A valuer says today: “The plot and a new wing would bring ₹ 6 crore, so the right is worth nothing.” What is the best reply?',
    correct: 'It would be worth nothing only if the wing could never come to exceed ₹ 7 crore',
    wrong: [
      err('It is worth −₹ 1 crore, the NPV of the wing today', 'Took a right for a duty.', 'Nobody has to buy the plot. A right is never worth less than nil.', true),
      err('It is worth ₹ 6 crore, since this is what the wing would bring', 'Left out the price of the plot.', 'The ₹ 7 crore have to be paid when the right is used.'),
      err('It is worth ₹ 1 crore, the distance between the two sums', 'Dropped the sign.', 'Buying today would lose ₹ 1 crore. The worth lies in what may change.'),
    ],
    why: 'There are two years in which the worth of the wing can rise above ₹ 7 crore. If it does not, the firm pays nothing.',
  },
  {
    stem: 'A shipping line can use its right to sell an old ship for ₹ 30 crore today or in a year. The ship is worth ₹ 12 crore. A tree gives the right a worth of ₹ 17 crore if it is kept for a year. What should the line do?',
    correct: 'Sell today, since this brings a gain of ₹ 18 crore',
    wrong: [
      err('Keep the right, since a right should never be used before its last day', 'Took a rule for some calls and used it for a put.', 'The price is fixed. Having it a year earlier may be worth more than waiting.', true),
      err('Keep the right, since ₹ 17 crore is more than the ₹ 12 crore of the ship', 'Compared the right with the ship.', 'Compare the right with the gain from using it now.'),
      err('Sell today, since this brings a gain of ₹ 30 crore', 'Left out the ship that is given away.', 'The gain is the price less the ₹ 12 crore of the ship.'),
    ],
    why: 'Selling now gives ₹ 30 crore for a ship worth ₹ 12 crore, a gain of ₹ 18 crore. Keeping the right is worth ₹ 17 crore.',
  },
  {
    stem: 'Two machines make the same goods. The special one costs ₹ 2 crore less. The flexible one could also make a second product, after a week of changes. The buyer takes the special one, “since today we need only one product”. What was left out?',
    correct: 'The worth of the option to switch, to be set against the ₹ 2 crore',
    wrong: [
      err('The worth of the option to wait, since the second product comes later', 'Named the wrong right.', 'Either machine starts now. What differs is what it can make later.', true),
      err('The ₹ 2 crore, which must be added to the cost of the special machine', 'Turned the saving round.', 'The special machine is the cheaper one.'),
      err('Nothing, since a use that is not planned has no worth', 'Went by today’s plan.', 'If the second product may one day pay better, the choice is worth something.'),
    ],
    why: 'The flexible machine carries a right to change over. The extra ₹ 2 crore is the price of this right. The two have to be compared.',
  },
  {
    stem: 'A firm has the right to double a solar park in year 3. In year 3 the second half would bring ₹ 20 crore and cost ₹ 26 crore. The manager wants to build it, “since we valued this right at ₹ 4 crore when we began”. What is right?',
    correct: 'Leave the right unused, since building now loses ₹ 6 crore',
    wrong: [
      err('Build, since the loss is only ₹ 2 crore after the ₹ 4 crore', 'Counted an old value as money in hand.', 'The ₹ 4 crore was the worth of a chance. The chance did not come true.', true),
      err('Build, since a right that was counted in the NPV has to be used', 'Turned a right into a duty.', 'The value already allowed for cases in which the right is left alone.'),
      err('Leave it unused, and correct the first NPV by ₹ 6 crore', 'Took a loss that nobody makes.', 'The firm does not build, so no loss arises.'),
    ],
    why: 'On the last day only one comparison counts: what the step brings against what it costs then. ₹ 20 crore is less than ₹ 26 crore.',
  },
];

const match = matchTemplate({
  id: 'V10.match-project-and-option',
  conceptId: 'c2',
  difficulty: 'medium',
  intro: 'Match each fact of a project with its twin in an option on a share.',
  heads: ['Fact of the project', 'Twin'],
  pairs: [
    ['Present value of the cash flows that the right opens', 'Price of the share today'],
    ['Outlay of a later stage', 'Exercise price of a call'],
    ['Sum promised if the plant is given up', 'Exercise price of a put'],
    ['Years until the licence lapses', 'Time to expiry'],
    ['Standard deviation of the yearly return on the project’s worth', 'Volatility of the share'],
    ['Receipts lost by each year of delay', 'Dividends of the share'],
    ['Promise of a maker to take a machine back, seen by the maker', 'A put that was sold'],
    ['Loss of a pilot plant that opens the way to a large one', 'Premium paid for a call'],
  ],
  hints: ['Begin with the pair you are sure of.'],
});

export const wordTemplates: Template[] = [
  classifyTemplate({ id: 'V10.kind-of-real-option', conceptId: 'c2', difficulty: 'easy', cats: KINDS, items: DEEDS, ask: 'Which real option does the firm hold?', hints: ['Has the plan begun? Would the step end it, cut it, enlarge it or change it?'] }),
  classifyTemplate({ id: 'V10.which-input-is-it', conceptId: 'c2', difficulty: 'easy', cats: INPUTS, items: FACTS_OF_RIGHTS, ask: 'When this right is valued like an option on a share, which input does this fact give?', hints: ['Is it a sum received or paid at the time of use, a present value, a time, a spread, or cash that is lost?'] }),
  classifyTemplate({ id: 'V10.who-holds-which-right', conceptId: 'c2', difficulty: 'medium', cats: TWINS, items: CONTRACTS, ask: 'Which position does this give?', hints: ['Who may decide? And does that side pay the fixed sum or receive it?'] }),
  match,
  factTemplate({ id: 'V10.what-moves-the-worth-of-a-right', conceptId: 'c7', difficulty: 'easy', about: 'the worth of real options', ask: 'either', facts: VALUE, hints: ['Think of a call or a put. Which input moves?'] }),
  tfTemplate({ id: 'V10.tf-static-and-expanded-npv', conceptId: 'c1', difficulty: 'medium', facts: STATIC, hints: ['What could the firm still decide later?'] }),
  statementsTemplate({ id: 'V10.three-statements-on-the-models', conceptId: 'c7', difficulty: 'complex', about: 'valuing real options with a tree or a formula', facts: MODEL, hints: ['Which chance goes with which rate? What stands in for the share?'] }),
  sceneTemplate({ id: 'V10.advice-on-a-right', conceptId: 'c7', difficulty: 'complex', scenes: ADVICE, hints: ['What can still be decided later, by whom, and what does it cost?'] }),
].map((t) => twoMarks(t as Template));
