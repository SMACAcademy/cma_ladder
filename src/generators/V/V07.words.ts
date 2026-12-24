/** V07 word templates: what each method does, which rate fits which flows, faults in papers to a board, and advice. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, type Category, type Fact, type Item, type Scene } from '../C/costing.shared';
import { twoMarks } from './V07.shared';

const METHODS: Fact[] = [
  fact('Certainty equivalents put the allowance for risk into the cash flows.', 'Certainty equivalents put the allowance for risk into the discount rate.', 'Each expected flow is cut first. The rate then pays for waiting only.'),
  fact('Certainty equivalents are discounted at the risk-free rate.', 'Certainty equivalents are discounted at the average cost of capital.', 'The cost of capital already holds a premium for risk, and this was taken off the flows.'),
  fact('A riskier inflow gets a lower coefficient.', 'A riskier inflow gets a higher coefficient.', 'The board would give it up for a smaller sure sum.'),
  fact('The coefficient of a sure inflow is 1.', 'The coefficient of a sure inflow is nil.', 'Nothing has to be cut from a sum that is certain.'),
  fact('A risk-adjusted rate leaves the expected flows as they are.', 'A risk-adjusted rate is used on flows that were cut for risk before.', 'The premium in the rate is the whole allowance for risk.'),
  fact('With coefficients, the risk of each year can be judged by itself.', 'With coefficients, every year must be cut by the same share.', 'A board may trust year 1 much more than year 5, or the other way round.'),
  fact('A project with the same risk as the firm can be judged at the average cost of capital.', 'A project with the same risk as the firm needs an extra premium over the average cost of capital.', 'That cost already holds a premium for the normal risk of the firm.'),
  fact('A project that is safer than the firm may deserve a rate below the average cost of capital.', 'A project that is safer than the firm must still earn the average cost of capital.', 'The premium for project risk can be negative.'),
  fact('An NPV of certainty equivalents above nil means that the plan is worth more to the board than it costs.', 'An NPV of certainty equivalents above nil means that the plan can no longer lose money.', 'The coefficients show what the board would accept. They do not make the flows certain.'),
  fact('Coefficients rest on the judgement of the people who decide.', 'Coefficients can be read from the market in the same way as share prices.', 'Two boards may give different coefficients to the same flow.'),
  fact('A single risk-adjusted rate is easier to explain to a board than a list of coefficients.', 'A list of coefficients is easier to explain to a board than a single risk-adjusted rate.', 'Managers are used to rates of return. This is one reason why rates are common in practice.'),
  fact('In a risk-adjusted rate the pay for waiting and the pay for risk are mixed.', 'In a risk-adjusted rate the pay for waiting and the pay for risk are kept apart.', 'One figure does both jobs. Certainty equivalents keep the two apart.'),
];

const RATES: Fact[] = [
  fact('One company-wide rate tends to let in risky projects that earn too little.', 'One company-wide rate tends to shut out risky projects that earn enough.', 'For a risky project the company-wide rate is too low a hurdle.'),
  fact('A rise in the risk-free rate raises the hurdle even if the premiums stay the same.', 'A rise in the risk-free rate leaves the hurdle as it is if the premiums stay the same.', 'The risk-free rate is the first layer of every risk-adjusted rate.'),
  fact('For a project in a new trade, the beta of listed firms of that trade is a better guide than the beta of the company.', 'For a project in a new trade, the beta of the company is a better guide than the beta of listed firms of that trade.', 'Risk comes from what the money is used for.'),
  fact('Classes of risk, each with its own rate, save the work of finding a rate for every small project.', 'Classes of risk, each with its own rate, give every project a rate that fits exactly.', 'They are a practical rule. Projects within a class still differ.'),
  fact('A rate set by the coefficient of variation charges for the total spread of the project.', 'A rate set by the coefficient of variation charges for market risk only.', 'Standard deviation does not ask where the spread comes from. Beta does.'),
  fact('The interest rate of the loan raised for a project does not show the risk of the project.', 'The interest rate of the loan raised for a project is the right rate for its flows.', 'The lender looks at the whole firm and its security.'),
  fact('Expected flows must already allow for bad results as well as good ones.', 'Expected flows show the plan if all goes well, and the premium in the rate allows for bad results.', 'An expected flow is an average over all results. A premium does not correct a hopeful forecast.'),
  fact('A project with much risk of its own but a low beta may need only a low rate.', 'A project with much risk of its own always needs a rate above that of the market.', 'Owners who hold many shares can spread away the risk that belongs to one project.'),
  fact('For a project that is safer than the usual business of the firm, some points are taken off the average cost of capital.', 'For a project that is safer than the usual business of the firm, the average cost of capital is used unchanged.', 'Otherwise a safe project would be asked to earn too much.'),
  fact('If the risk of a firm’s usual business changes, its average cost of capital changes too.', 'If the risk of a firm’s usual business changes, its average cost of capital stays as it was.', 'Those who supply the money ask for a return that fits the risk they now carry.'),
  fact('A premium of 5 points takes a much larger share off a flow of year 10 than off a flow of year 1.', 'A premium of 5 points takes the same share off a flow of year 10 as off a flow of year 1.', 'The premium is compounded over the years of waiting.'),
  fact('A project that is one more branch of the usual trade can be judged at the rate of the firm.', 'A project that is one more branch of the usual trade needs a rate of its own.', 'Its risk is that of the firm.'),
];

const LINKS: Fact[] = [
  fact('One fixed risk-adjusted rate matches coefficients that fall from year to year.', 'One fixed risk-adjusted rate matches coefficients that are the same in every year.', 'Each further year takes off the same share of what is left.'),
  fact('If the same coefficient below 1 is used in every year, the rate hidden in it falls as time goes on.', 'If the same coefficient below 1 is used in every year, the rate hidden in it stays the same.', 'The same total cut is spread over more and more years.'),
  fact('With well matched coefficients and rate, both methods give the same NPV.', 'Even with well matched coefficients and rate, the two methods give different NPVs.', 'The coefficient of year n is then ((1 + risk-free rate) ÷ (1 + risk-adjusted rate)) to the power n.'),
  fact('If a risk is over after the first year, one high rate for all years charges too much for the later flows.', 'If a risk is over after the first year, one high rate for all years charges too little for the later flows.', 'The rate goes on cutting each later year, though nothing new is at risk.'),
  fact('A coefficient equal to factor at the risk-adjusted rate ÷ factor at the risk-free rate gives the same present value.', 'A coefficient equal to factor at the risk-free rate ÷ factor at the risk-adjusted rate gives the same present value.', 'The result must lie below 1, and the factor at the higher rate is the smaller one.'),
  fact('With no premium for risk, the matching coefficient is 1 in every year.', 'With no premium for risk, the matching coefficient falls from year to year.', 'The two rates are then the same, and so are the two factors.'),
  fact('A higher premium for risk goes with lower coefficients.', 'A higher premium for risk goes with higher coefficients.', 'Both say that the expected flow is trusted less.'),
  fact('If a sure cost lies at the end of a project, a high discount rate makes the project look better than it is.', 'If a sure cost lies at the end of a project, a high discount rate makes the project look worse than it is.', 'The high rate shrinks the cost.'),
  fact('For a risky cost that a careful board fears, the coefficient lies above 1.', 'For a risky cost that a careful board fears, the coefficient lies below 1.', 'The board would pay more than the expected cost to be rid of the doubt.'),
  fact('The two methods can give opposite verdicts on the same project.', 'The two methods always give the same verdict on the same project.', 'This can happen if the coefficients of the board do not match the rate that is used.'),
  fact('A coefficient of 0.90 in year 1 cuts more, in terms of a yearly rate, than one of 0.90 in year 3.', 'A coefficient of 0.90 in year 1 cuts less, in terms of a yearly rate, than one of 0.90 in year 3.', 'In year 1 the whole cut falls on a single year of waiting.'),
  fact('To compare two boards’ views of risk, their coefficients can be turned into yearly rates.', 'To compare two boards’ views of risk, their coefficients must be added up.', 'Each coefficient hides a yearly rate that can be worked out for its year.'),
];

type K = 'free' | 'own' | 'above' | 'below';
const RIGHT_RATE: Record<K, Category> = {
  free: { label: 'The risk-free rate', means: 'It fits flows from which the risk has been taken off, or that are certain.' },
  own: { label: 'The firm’s average cost of capital', means: 'It fits expected flows that are as risky as the firm’s usual business.' },
  above: { label: 'A rate above the average cost of capital', means: 'It fits expected flows that are riskier than the firm’s usual business.' },
  below: { label: 'A rate between the risk-free rate and the average cost of capital', means: 'It fits expected flows that carry some risk, but less than the firm’s usual business.' },
};
const FLOWS: Item<K>[] = [
  item('A bakery chain has multiplied the expected flows of a new bakery by coefficients that its board has set for each year.', 'free', 'own', 'The coefficients have taken the risk off. Any premium in the rate would count it again.'),
  item('A mill will receive fixed payments from the central government for land it has given up.', 'free', 'below', 'The payments are certain, so nothing but waiting has to be paid for.'),
  item('A port has asked its board: “Which sure sum would you take in place of each yearly flow?” It now has a list of these sums.', 'free', 'above', 'The sums are certainty equivalents.'),
  item('A film studio has reduced each expected flow to the amount it would accept for certain. The project itself is very risky.', 'free', 'above', 'The project is risky, but the reduced flows are not. The risk has been dealt with.'),
  item('A chain of 40 pharmacies plans the 41st, in a town like the others. Expected flows are given.', 'own', 'above', 'One more shop of the usual kind has the usual risk.'),
  item('A maker of tiles adds a second kiln of the same type for the same buyers. Expected flows are given.', 'own', 'below', 'More of the same goods for the same buyers carries the normal risk of the firm.'),
  item('A dairy plans one more milk route in the district it has served for years. Expected flows are given.', 'own', 'free', 'The route is a part of its usual business. The flows are expected and not sure.'),
  item('A maker of school desks plans to develop a medical robot. Expected flows are given.', 'above', 'own', 'Neither the goods nor the buyers are known to the firm.'),
  item('A company that runs warehouses wants to drill for oil. Expected flows are given.', 'above', 'own', 'The search for oil is far riskier than letting space.'),
  item('A water supplier with fixed tariffs plans an online game. Expected flows are given.', 'above', 'own', 'Income from games is far less steady than that from water.'),
  item('A maker of fashion shoes can put its spare money into a building, let for ten years to a large bank. Expected flows are given.', 'below', 'own', 'Rent from a strong tenant is much steadier than sales of fashion, though not quite certain.'),
  item('A builder of luxury flats can buy a toll road with steady traffic. Expected flows are given.', 'below', 'above', 'The traffic is steady. The usual business of the firm goes up and down with the times.'),
  item('A film studio plans to replace old lamps by lamps that use less power. The saving is expected, and small changes in the price of power matter little.', 'below', 'above', 'A saving on a bill that must be paid anyway is much safer than the income of a film.'),
  item('An airline can take over a firm that supplies meals to hospitals under long contracts. Expected flows are given.', 'below', 'own', 'Hospitals need meals in good and bad times. Air travel swings with the economy.'),
];

const match = matchTemplate({
  id: 'V07.match-terms-of-risk',
  conceptId: 'c1',
  difficulty: 'easy',
  intro: 'Match each term with its meaning.',
  heads: ['Term', 'Meaning'],
  pairs: [
    ['Certainty equivalent', 'Sure sum that is as welcome as a risky flow'],
    ['Certainty equivalent coefficient', 'Sure sum ÷ expected flow'],
    ['Risk-free rate', 'Pay for waiting, without any risk'],
    ['Risk-adjusted discount rate', 'Rate that pays for waiting and for the risk of the project'],
    ['Premium for normal risk', 'What lifts the risk-free rate to the firm’s average cost of capital'],
    ['Premium for abnormal risk', 'Added or taken off for a project unlike the firm'],
    ['Project beta', 'How strongly the flows of a project move with the market'],
    ['Class of risk', 'Group of projects that share one discount rate'],
    ['Coefficient of variation', 'Standard deviation ÷ expected value'],
    ['Counting risk twice', 'Cutting the flows and raising the rate as well'],
  ],
  hints: ['Begin with the pair you are sure of.'],
});

const FAULTS: Scene[] = [
  {
    stem: 'The finance team of a cable maker writes: “To be careful, we have multiplied the expected flows by the board’s coefficients and then used 16%, our rate for risky projects.” What is wrong?',
    correct: 'The risk is taken off twice, once in the flows and once in the rate',
    wrong: [
      err('The risk is still too low, as coefficients need a rate above 16%', 'Took more caution for better work.', 'After the cut, the risk-free rate is the right one.', true),
      err('Nothing, since both steps deal with different risks of the project', 'Split one risk in two.', 'Both the coefficients and the premium stand for the same doubt about the flows.'),
      err('The order is wrong, as flows are discounted before they are cut', 'Looked at the order of the steps.', 'The order of two multiplications changes nothing.'),
    ],
    why: 'One allowance is needed. With the coefficients, the rate should be the risk-free one. Otherwise good plans are turned down.',
  },
  {
    stem: 'A manager lowers all sales forecasts of a plan by a fifth “to allow for the risk”, and then discounts at a rate that holds a premium of 6 points for the same risk. What should be said?',
    correct: 'Use the expected sales with the premium, or a cut agreed as a sure sum without it',
    wrong: [
      err('Lower the forecasts by a fifth and the rate by a fifth, so that both are fair', 'Mended one error with another.', 'The two cuts do not work in the same way over the years.'),
      err('Keep both steps, since a plan that passes such a test must be a good one', 'Forgot the plans that fail.', 'Sound plans are lost as well, and this costs the owners money.', true),
      err('Keep the cut and raise the premium, since the forecasts are now less exact', 'Added a third allowance.', 'The risk is already counted twice.'),
    ],
    why: 'A rate with a premium belongs to expected flows. A cut that nobody can explain hides the risk instead of measuring it.',
  },
  {
    stem: 'A hotel group discounts at its average cost of capital of 12%. For a plan as risky as its usual hotels, a consultant adds 4 points “because hotels are risky”. What is the fault?',
    correct: 'The 12% already pays for the normal risk of hotels',
    wrong: [
      err('The 4 points are too few, as hotels are very risky', 'Judged hotels against other trades.', 'Those who lend to and invest in the group have already asked for a return that fits hotels.', true),
      err('The 4 points should be added to the risk-free rate', 'Mixed up the layers.', 'The premium over the risk-free rate for hotels is the one already inside the 12%.'),
      err('The 12% should be used only for plans without any risk', 'Took the cost of capital for a risk-free rate.', 'It is what investors ask for the normal risk of this group.'),
    ],
    why: 'An extra belongs only to risk above that of the firm. This plan has none.',
  },
  {
    stem: 'An analyst uses the risk-free rate of 6% on the expected flows of a new brand of tea, “because the board does not like high rates”. No coefficients are used. What follows?',
    correct: 'The NPV is too high, because no allowance for risk is made at all',
    wrong: [
      err('The NPV is right, because the risk-free rate goes with expected flows', 'Mixed up expected and sure flows.', 'An expected flow is an average over good and bad results. It is not certain.', true),
      err('The NPV is too low, because the risk-free rate is the lowest one', 'Turned the effect of the rate round.', 'A low rate gives high present values.'),
      err('The NPV is right if the tea sells well and too low if it does not', 'Judged the method by its later result.', 'The rate must fit the risk that is known today.'),
    ],
    why: 'Risk belongs either in the flows or in the rate. Here it is in neither.',
  },
  {
    stem: 'A mine must pay a large, fixed sum to restore the land in year 12. The finance team discounts it at 18%, “since a mine is a risky business”. What does this do?',
    correct: 'It makes the sum look small and the mine better than it is',
    wrong: [
      err('It makes the sum look large, which is the careful way to treat a cost', 'Turned the effect of discounting round.', 'A high rate shrinks what comes late, costs as well as receipts.', true),
      err('It is right, since all flows of one project need the same rate', 'Forgot that rates follow risk.', 'The sales are risky. The payment is certain and needs the risk-free rate.'),
      err('It does no harm, since the payment comes only after twelve years', 'Took late for small.', 'At a risk-free rate a large sum in year 12 still counts for much.'),
    ],
    why: 'The payment is certain. Its rate is the risk-free one, and its present value is far larger than at 18%.',
  },
  {
    stem: 'A board gives the coefficient 0.80 to every year from 1 to 8. “So we use one steady yearly premium for risk,” says the chair. Is this so?',
    correct: 'No, the same cut in each year means a yearly premium that falls',
    wrong: [
      err('Yes, one coefficient for all years is the same as one rate', 'Took equal cuts for an equal rate.', 'One fixed rate goes with coefficients that fall from year to year.', true),
      err('No, the same cut in each year means a yearly premium that rises', 'Turned the link round.', 'In year 1 the whole cut falls on one year. In year 8 it is spread over eight.'),
      err('Yes, provided that the flows of the project are all the same', 'Looked at the flows.', 'The link depends on time and not on the size of the flows.'),
    ],
    why: 'Year 1 is judged very strictly, year 8 mildly. If the board means a steady risk, its coefficients should fall.',
  },
  {
    stem: 'A maker of bricks judges a software plan at 11%, its own average cost of capital. Listed software firms are expected to return 17%. The plan has an IRR of 14%. What should be said?',
    correct: 'The plan should be refused, since its risk calls for about 17%',
    wrong: [
      err('The plan should be accepted, since 14% is above what the firm’s money costs', 'Used the rate of the firm that pays.', 'The owners could earn 17% with software firms at the same risk.', true),
      err('The plan should be accepted, since 14% is the average of 11% and 17%', 'Took the middle of two rates.', 'The plan is a software plan and not half a brick works.'),
      err('The plan cannot be judged, since the two rates do not agree', 'Gave up too early.', 'The two rates belong to two different risks. One of them fits.'),
    ],
    why: 'The hurdle follows the use of the money. At the risk of software, 14% is too little.',
  },
  {
    stem: 'A trainee writes: “Coefficient for year 3 = factor at the risk-free rate ÷ factor at the risk-adjusted rate = 1.18.” How can one see at once that this is wrong for a risky inflow?',
    correct: 'A coefficient above 1 would mean that the board likes the risk',
    wrong: [
      err('A coefficient must lie above 1.5 if the project is risky', 'Took a high coefficient for a high risk.', 'The higher the risk, the lower the coefficient.'),
      err('A coefficient cannot be found from factors at all', 'Threw away the link.', 'It can. The fraction has only been turned round.', true),
      err('A coefficient for year 3 must be three times that of year 1', 'Took risk to add up in a line.', 'Coefficients shrink by a factor from year to year.'),
    ],
    why: 'The factor at the higher rate belongs on top. 1 ÷ 1.18 is about 0.85.',
  },
  {
    stem: 'A plan is tested in one town during year 1. If it fails there, it is stopped at small cost. The team discounts all ten years at 20%, “because launches fail so often”. What is the weakness?',
    correct: 'After year 1 most of the doubt is gone, but the rate goes on charging for it',
    wrong: [
      err('Before year 1 nothing is known, so 20% is too low for the later years', 'Let the doubt grow with time.', 'The doubt is settled by the test. It does not grow.', true),
      err('A launch cannot be discounted, since its flows are only expected', 'Took expected flows for useless ones.', 'Expected flows are just what a risk-adjusted rate is for.'),
      err('A rate of 20% is right for the test, but it should rise after it', 'Turned the change round.', 'What follows a good test is safer, not riskier.'),
    ],
    why: 'One high rate is fair only if risk grows evenly over time. Here it falls after the test. Two rates or a decision tree fit better.',
  },
  {
    stem: 'A board member says: “Our coefficients come from ourselves, but the rate comes from the market. So the rate is free of judgement.” What is the best reply?',
    correct: 'Someone still has to judge which firms or class the project is like',
    wrong: [
      err('That is so, and coefficients should therefore never be used', 'Took the rate for a fact.', 'The market gives returns of firms. It does not say which of them the project resembles.', true),
      err('That is wrong, as the market says nothing about the price of risk', 'Went too far the other way.', 'Betas and returns of listed firms are a real help.'),
      err('That is wrong, as rates are set by law for each kind of project', 'Invented a rule.', 'No law sets the discount rate of a private project.'),
    ],
    why: 'Both methods need judgement. It enters at a different place.',
  },
  {
    stem: 'For a new clinic, the planner takes the most hopeful flows and adds 5 points to the rate “to be on the safe side”. Why is this not a sound allowance for risk?',
    correct: 'The rate expects average flows, and a premium does not mend a hopeful forecast',
    wrong: [
      err('The rate should then be lowered by 5 points, as hopeful flows are more certain', 'Took hope for certainty.', 'The most hopeful result is one of the least likely ones.'),
      err('The premium must be at least twice as large if the flows are hopeful', 'Looked for a rule of thumb.', 'There is no such rule. The flows themselves have to be put right.', true),
      err('The rate has no effect on hopeful flows, only on those of a normal year', 'Misread how discounting works.', 'Every flow is discounted, whatever hope is behind it.'),
    ],
    why: 'First bad and good results are averaged. Then the rate pays for the spread around this average.',
  },
  {
    stem: 'Two boards look at the same plan. One gives 0.75 for year 2, the other 0.90. “One of them has made a mistake,” says a clerk. Is this right?',
    correct: 'No, coefficients show how much each board dislikes the risk',
    wrong: [
      err('Yes, a flow has only one certainty equivalent for everybody', 'Took a judgement for a measurement.', 'A board with little money to lose will ask for a larger cut.', true),
      err('Yes, coefficients for year 2 must always lie above 0.90', 'Invented a limit.', 'They can take any value from nil to 1 for a risky inflow.'),
      err('No, since the two boards must have different risk-free rates', 'Looked for the reason in the wrong place.', 'The risk-free rate is the same for both. It is not in the coefficient.'),
    ],
    why: 'This is a strength and a weakness of the method. It can be fitted to the owners, but it cannot be checked from outside.',
  },
];

const ADVICE: Scene[] = [
  {
    stem: 'A plan has an NPV of ₹ 14 lakh by the board’s coefficients and −₹ 3 lakh at the firm’s rate for risky plans. The coefficients fall slowly, since a contract secures the sales of the later years. What is the best advice?',
    correct: 'Go by the coefficients, since one rate cannot show that the later years are secured',
    wrong: [
      err('Go by the rate, since of two methods the one with the lower figure is safer', 'Took the lower figure for the truer one.', 'The rate charges the later years for a risk that the contract has removed.', true),
      err('Take the average of ₹ 14 lakh and −₹ 3 lakh, which is above nil', 'Averaged two methods.', 'One of them rests on a wrong picture of the risk. An average keeps half of the error.'),
      err('Refuse the plan, since a sound plan passes under every method and every rate', 'Asked for the impossible.', 'Methods that assume different risks may differ. One has to ask which assumption fits.'),
    ],
    why: 'The methods part because they see different risks in the later years. The contract is a fact that supports the coefficients.',
  },
  {
    stem: 'Plan P (steady rents) shows an NPV of ₹ 9 lakh at the company-wide 13%. Plan Q (a new drink) shows ₹ 12 lakh at the same rate. Firms that let buildings are expected to return 9%, makers of new drinks 19%. Only one plan is possible. What should be done first?',
    correct: 'Work out P at about 9% and Q at about 19%, and then compare',
    wrong: [
      err('Choose Q, since both plans were tested at the same rate', 'Took an equal rate for a fair one.', 'The risks differ. An equal rate favours the risky plan.', true),
      err('Work out P at about 19% and Q at about 9%, and then compare', 'Exchanged the rates.', 'The steady rents deserve the low rate.'),
      err('Choose P, since a steady plan is better than a risky one', 'Let the risk alone decide.', 'A risky plan can be the better one if it pays enough for its risk.'),
    ],
    why: 'At rates that fit, P gains and Q loses. The order may turn, and this must be known before the choice.',
  },
  {
    stem: 'A company with a beta of 0.7 buys a chain of night clubs. “We are a safe company, so 10% is enough for the clubs too,” says the owner. Such clubs, without debt, have a beta of 1.7. What will happen if this rule is kept for years?',
    correct: 'The company will take in weak risky plans and slowly become riskier itself',
    wrong: [
      err('The clubs will become safer, since a safe company stands behind them', 'Let the owner change the trade.', 'Guests stay away in bad times, whoever owns the club.', true),
      err('The company will refuse too many risky plans and grow too slowly', 'Turned the effect round.', 'A hurdle that is too low lets plans in.'),
      err('Nothing will change, since the average of all plans is still 10%', 'Trusted that errors cancel out.', 'All risky plans are judged too mildly, and all the errors go one way.'),
    ],
    why: 'A rate below the risk of the plan accepts plans that earn less than owners could get elsewhere at the same risk.',
  },
  {
    stem: 'A plan for a museum shop has a coefficient of variation of 0.9 and a beta near nil: its sales depend on local festivals. The company’s shares are held by large funds that own hundreds of firms. The company sets rates by the coefficient of variation. What is the best comment?',
    correct: 'The rate may be too high for these owners, who have spread this risk away',
    wrong: [
      err('The rate is right, since every risk of a plan must be paid for in full', 'Charged for all risk.', 'A risk that vanishes in a large portfolio earns no premium in the market.', true),
      err('The rate may be too low, since festivals cannot be forecast at all', 'Took doubt for market risk.', 'The doubt is large, but it does not move with the market.'),
      err('The rate does not matter, since a beta near nil means no risk', 'Took a low beta for safety.', 'The shop can still fail. Only its market risk is small.'),
    ],
    why: 'Total spread and market risk are two measures. Which one counts depends on whether the owners are spread over many firms.',
  },
  {
    stem: 'The family that owns a workshop has all its money in it. A plan has a low beta but could wipe out the firm in one case out of ten. A banker says: “At the low rate its NPV is positive. Go ahead.” What is the best reply?',
    correct: 'For owners who hold one firm only, the total risk counts, so a stricter test is fair',
    wrong: [
      err('For any owner, beta alone counts, so the banker’s advice should be followed', 'Used a rule for well spread owners.', 'This family cannot spread the risk of ruin away.', true),
      err('For any owner, a chance of one in ten is small enough to be left out', 'Dropped the bad case.', 'It would end the firm. No later profit can make up for it.'),
      err('For owners of one firm, no plan with any risk should ever be taken up', 'Asked for full safety.', 'Every business has some risk. The question is whether it is paid for and can be borne.'),
    ],
    why: 'Beta measures the risk that is left after spreading. A family with one firm has not spread its money.',
  },
  {
    stem: 'A works must be cleaned up in year 10 at a cost that is not yet fixed: ₹ 2 crore expected, but it may be far more. Which treatment is the careful one?',
    correct: 'Raise the expected cost to a sure sum above ₹ 2 crore and use the risk-free rate',
    wrong: [
      err('Keep ₹ 2 crore and use a high rate, since the cost is very uncertain', 'Used the rule for risky receipts.', 'A high rate would make a frightening cost look small.', true),
      err('Cut the ₹ 2 crore to a sure sum below it and use the risk-free rate', 'Cut a cost as if it were a receipt.', 'To be rid of the doubt, the firm would pay more than the expected cost, not less.'),
      err('Leave the cost out until it is known, and mention it in a note', 'Left out what is not exact.', 'An uncertain cost is still a cost. Leaving it out sets it at nil.'),
    ],
    why: 'For a cost that the firm fears, the coefficient lies above 1. Certainty equivalents can show this openly, a higher rate cannot.',
  },
  {
    stem: 'A company has classes of plans with fixed rates. A manager puts a new line of toys into the class “more of the same goods”, although the firm has only made buckets so far. The rate falls from 17% to 12%, and the NPV turns positive. What should the finance head do?',
    correct: 'Send the plan back to the class that fits its risk and judge it at 17%',
    wrong: [
      err('Accept the plan, since every plan is tested at the rate of its class', 'Followed the label.', 'The label was chosen to reach the result.', true),
      err('Judge the plan at 14.5%, half-way between the two classes', 'Split the difference.', 'Nothing about the toys has changed. They are new goods for new buyers.'),
      err('Give up the classes, since managers can always play with them', 'Threw away a useful rule.', 'Classes save work. They need a person who checks the entries.'),
    ],
    why: 'Classes of risk work only if plans are sorted by their risk and not by the wish to pass.',
  },
  {
    stem: 'By certainty equivalents a plan has an NPV of exactly nil. The chair says: “Then it is not worth the trouble, for it earns nothing.” What is right?',
    correct: 'It earns just enough for the waiting and for the risk as the board sees it',
    wrong: [
      err('It earns nothing at all, as the chair says, and only gives the outlay back', 'Took nil for no return.', 'The outlay is repaid with the risk-free rate, even after the cut for risk.', true),
      err('It earns the risk-free rate only, so the board gets no pay for its risk', 'Forgot what was cut off.', 'On average more comes in than the sure flows. This surplus is the pay for the risk.'),
      err('It earns more than the board asks, since the flows were cut before', 'Took nil for a surplus.', 'The board would be just as happy without the plan.'),
    ],
    why: 'The full expected flows bring more than the risk-free rate. The difference is just what the board asks for bearing the risk.',
  },
  {
    stem: 'Two analysts value the same plan. One uses 15% for all years. The other uses coefficients 0.95, 0.92 and 0.89 with a risk-free rate of 7%. Matching coefficients for 15% would be 0.93, 0.87 and 0.81. Whose NPV is higher, and why?',
    correct: 'The second one’s, since every coefficient lies above the matching one',
    wrong: [
      err('The first one’s, since no flow is cut before it is discounted', 'Looked for the cut in the wrong place.', '15% cuts the flows too, and more strongly than these coefficients.', true),
      err('Neither’s, since two correct methods must give the same NPV', 'Expected agreement without a match.', 'They agree only if the coefficients match the rate.'),
      err('It depends on the outlay, which is not given in the case', 'Asked for a figure that is not needed.', 'The outlay is the same for both and does not change the order.'),
    ],
    why: 'The second analyst trusts each flow more than 15% does. All yearly flows are inflows, so the NPV is higher.',
  },
  {
    stem: 'A firm’s average cost of capital is 12%. It turns down a plan to insulate its cold rooms, whose saving is nearly certain, because the IRR is only 10%. The risk-free rate is 6%. What is the best comment?',
    correct: 'The plan may well be good, since so safe a saving needs less than 12%',
    wrong: [
      err('The refusal is right, since the money for the plan costs 12%', 'Used one rate for all.', '12% is the price of money at the normal risk of the firm. This plan has far less.', true),
      err('The refusal is right, since a saving is not a cash flow of the firm', 'Left savings out.', 'Money that is not spent counts like money that is received.'),
      err('The plan is surely good, since 10% is above the risk-free 6%', 'Took nearly certain for certain.', 'The rate lies a little above 6%. The plan passes only if 10% is above that rate.'),
    ],
    why: 'A premium below normal risk is negative. A safe plan is judged a little above the risk-free rate.',
  },
  {
    stem: 'A chain of gyms wants to use certainty equivalents, but its five directors cannot agree on any coefficient for year 6. What is the most useful next step?',
    correct: 'Work out the coefficient at which the NPV is nil and ask who would go below it',
    wrong: [
      err('Take the lowest coefficient that any director has named, to be safe', 'Let the most fearful voice decide.', 'It may turn down a plan that four of the five would want.', true),
      err('Leave year 6 out of the sum, since nobody can agree about it', 'Set the coefficient at nil.', 'This is the harshest view of all.'),
      err('Use a coefficient of 1 for year 6, since the plan is only expected', 'Left the risk out.', 'This would treat a doubtful flow as sure.'),
    ],
    why: 'If all directors lie on the same side of the turning point, the exact coefficient does not matter.',
  },
  {
    stem: 'A firm sells its shares to the public for the first time. Until now the owner’s own coefficients were used. An adviser suggests a rate from the betas of listed firms in the trade instead. What is the best reason?',
    correct: 'The new owners are many, and the market shows the return they ask for such a risk',
    wrong: [
      err('The law forbids coefficients in a company that has sold its shares to the public', 'Invented a rule.', 'No law sets the method of a firm’s own appraisal.'),
      err('A rate from betas is always lower, so that more plans will pass the test', 'Took a method for a trick.', 'It can be higher or lower. It should fit the risk.', true),
      err('Coefficients are wrong in theory, while a rate from betas is always exact', 'Ranked the methods by a slogan.', 'Coefficients are sound in theory. They are hard to set for owners one does not know.'),
    ],
    why: 'One owner’s taste for risk no longer decides. The price of risk in the market stands for all shareholders.',
  },
];

export const wordTemplates: Template[] = [
  classifyTemplate({ id: 'V07.which-rate-fits-these-flows', conceptId: 'c7', difficulty: 'easy', cats: RIGHT_RATE, items: FLOWS, ask: 'Which discount rate fits these flows?', hints: ['Has the risk been taken off already?', 'If not, compare the risk of the flows with that of the firm’s usual business.'] }),
  match,
  factTemplate({ id: 'V07.true-of-the-two-methods', conceptId: 'c2', difficulty: 'easy', about: 'the two ways to allow for risk', ask: 'either', facts: METHODS, hints: ['Where is the risk taken into account: in the flow or in the rate?'] }),
  tfTemplate({ id: 'V07.tf-risk-adjusted-rates', conceptId: 'c3', difficulty: 'medium', facts: RATES, hints: ['Ask what the rate is meant to pay for.'] }),
  statementsTemplate({ id: 'V07.three-statements-on-the-link', conceptId: 'c5', difficulty: 'medium', about: 'coefficients and risk-adjusted rates', facts: LINKS, hints: ['Think of the coefficient as one factor divided by another.'] }),
  sceneTemplate({ id: 'V07.what-is-wrong-with-this-allowance', conceptId: 'c7', difficulty: 'medium', scenes: FAULTS, hints: ['Ask what the coefficients stand for and what the rate pays for.'] }),
  sceneTemplate({ id: 'V07.advice-when-risk-is-priced', conceptId: 'c6', difficulty: 'complex', scenes: ADVICE, hints: ['Ask what each figure assumes about the risk, and which facts of the case support it.'] }),
].map((t) => twoMarks(t as Template));
