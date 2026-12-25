/** R10 word templates: terms, which tool fits, what holds for caps and floors and for collars, and cases for advice. */
import type { Template } from '../api';
import { CHOICES, PREMIUMS } from './R10.scenes';
import { classifyTemplate, fact, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, twoMarks, type Category, type Fact, type Item } from './R08.shared';

const TERMS: [string, string][] = [
  ['Cap', 'Row of rights that pay when the reference rate is above a ceiling'],
  ['Floor', 'Row of rights that pay when the reference rate is below a lower limit'],
  ['Caplet', 'The part of a cap that belongs to a single period'],
  ['Collar of a borrower', 'Ceiling bought and lower limit sold on the same loan'],
  ['Zero-cost collar', 'Pair of rights whose premiums cancel each other out'],
  ['Setting day', 'Day on which the reference rate for the coming period is taken'],
  ['Premium', 'Price that the buyer pays for the right'],
  ['Strike rate', 'Rate with which the reference rate is compared'],
  ['Annuity factor', 'Figure that spreads a sum of today over equal later payments'],
  ['Swaption', 'Right to enter into a swap at a rate agreed today'],
  ['Net premium', 'What is paid for the ceiling less what is received for the lower limit'],
];

type K = 'cap' | 'floor' | 'swap' | 'collar';
const FITS: Record<K, Category> = {
  cap: { label: 'Buy a cap', means: 'This fits a floating rate borrower who fears a rise, wants to gain from a fall and can pay a premium.', chosen: 'Took the need for that of a borrower who pays for a one-sided shelter.' },
  floor: { label: 'Buy a floor', means: 'This fits an investor with floating income who fears a fall and wants to gain from a rise.', chosen: 'Took the need for that of an investor.' },
  swap: { label: 'Pay fixed in a swap', means: 'This fits a floating rate borrower who wants a fixed cost and no premium.', chosen: 'Took a limit for a fixed cost, or overlooked the wish to gain.' },
  collar: { label: 'Buy a cap and sell a floor', means: 'This fits a floating rate borrower who wants a ceiling, but will give up a part of the gain from a fall to save premium.', chosen: 'Overlooked what the case says about the premium or about low rates.' },
};
const CASES: Item<K>[] = [
  item('A ferry line has a floating rate loan. It fears a rise, hopes for a fall and has set money aside to pay for this choice at once.', 'cap', 'swap', 'One-sided shelter, paid for with a premium.'),
  item('A seed trader borrows at a floating rate. It wants a limit for its interest, with every gain from lower rates left to it. The price is no matter.', 'cap', 'collar', 'All gains are to be kept, so no floor may be sold.'),
  item('A printing house can bear today’s floating rate, but not 2% more. It expects lower rates and is ready to pay for a shelter it may never use.', 'cap', 'swap', 'Shelter against a rise, together with hope for a fall.'),
  item('A trust lives on floating rate notes. A deep fall in rates would cut its grants. It would like to keep the gain if rates go up.', 'floor', 'cap', 'Income is at risk from below, and gains from above are to stay.'),
  item('A pension fund lends at a floating rate and has promised its members a yield of at least 5%. It can pay a premium.', 'floor', 'swap', 'A lower limit for the income is what the promise needs.'),
  item('A leasing house gets rents that float with the reference rate. It wants a least income, but no upper limit to it.', 'floor', 'collar', 'Rents fall with the rate, so shelter from below is needed.'),
  item('A school foundation has placed its money at a floating rate. Its costs are fixed, and rates may fall. It will pay a premium to be safe.', 'floor', 'cap', 'The foundation is a lender. Low rates hurt it.'),
  item('A dairy has a floating rate loan and fixed prices for its milk for four years. It wants the same interest each half-year and will pay no premium.', 'swap', 'cap', 'A fixed cost without a premium means a swap.'),
  item('A toll road earns a fixed fee and pays a floating rate. Its owners do not want to think about rates any more, whichever way they go.', 'swap', 'collar', 'No band and no choice is asked for, but a fixed cost.'),
  item('A tile maker expects rates to go up for sure. It wants to swap its floating cost for a known one, and sees no use in paying for a chance of lower rates.', 'swap', 'cap', 'Whoever expects no fall need not pay for the right to gain from it.'),
  item('A tyre dealer with a floating rate loan wants a ceiling. The premium is too high for it. It would accept that its cost never falls below 7%.', 'collar', 'cap', 'The premium of a sold floor at 7% helps to pay for the ceiling.'),
  item('A hotel wants its floating interest to stay in a band that it can plan with. It would like to pay little or nothing for this today.', 'collar', 'swap', 'A band with a ceiling and a lower limit is a collar.'),
  item('A borrower asks for a ceiling at 8.5% on its floating rate loan, at no cost today. In return, it will do without the gain from rates below 6.5%.', 'collar', 'cap', 'Two rights with equal premiums cancel out: a zero-cost collar.'),
];

const ABOUT_CAPS: Fact[] = [
  fact('A cap is a row of calls on a reference rate, one for each period.', 'A cap is a row of puts on a reference rate, one for each period.', 'Each part pays if the rate is above the strike, as a call does.'),
  fact('A floor is a row of puts on a reference rate, one for each period.', 'A floor is a row of calls on a reference rate, one for each period.', 'Each part pays if the rate is below the strike, as a put does.'),
  fact('The payment for a period usually follows the rate that was set at its start.', 'The payment for a period usually follows the rate on the day when the period ends.', 'The interest on the loan is set in the same way, so cap and loan fit together.'),
  fact('The payment under a cap is usually made at the end of the period.', 'The payment under a cap is usually made at the start of the period.', 'It comes when the interest on the loan is due, and so it is not discounted.'),
  fact('The buyer of a cap cannot lose more than the premium, as long as only the cap is looked at.', 'The buyer of a cap can lose more than the premium, even if only the cap is looked at.', 'The cap is a right. If the rate stays low, the buyer simply gets nothing.'),
  fact('With the same term and sum, a cap with a higher strike rate costs less.', 'With the same term and sum, a cap with a higher strike rate costs more.', 'It pays less often, and pays less when it does.'),
  fact('With the same term and sum, a floor with a higher strike rate costs more.', 'With the same term and sum, a floor with a higher strike rate costs less.', 'It starts to pay earlier when rates fall.'),
  fact('A cap limits the reference rate, and the margin of the lender comes on top.', 'A cap limits the reference rate and the margin of the lender together.', 'The seller of the cap knows nothing of the loan. It compares the reference rate with the strike.'),
  fact('If rates are expected to swing more, caps and floors both become dearer.', 'If rates are expected to swing more, caps become dearer and floors become cheaper.', 'Wider swings make large payments more likely, and losses of the buyer are limited to the premium.'),
  fact('An investor with floating rate notes buys a floor to be safe from low income.', 'An investor with floating rate notes buys a cap to be safe from low income.', 'The floor pays when the notes bring little.'),
  fact('The premium of a cap paid at once is spread over the periods with an annuity factor.', 'The premium of a cap paid at once is spread over the periods by dividing it by their number, if the time value of money is to count.', 'The factor is smaller than the number of periods, as interest on the premium is lost as well.'),
  fact('A cap can be bought from another bank than the one that gave the loan.', 'A cap can be bought only from the bank that gave the loan.', 'It is a contract of its own on a notional amount.'),
];
const ABOUT_COLLARS: Fact[] = [
  fact('A borrower makes a collar by buying a cap and selling a floor.', 'A borrower makes a collar by selling a cap and buying a floor.', 'The cap gives the shelter, and the floor helps to pay for it.'),
  fact('An investor makes a collar by buying a floor and selling a cap.', 'An investor makes a collar by buying a cap and selling a floor.', 'The investor fears low rates. So it is the mirror image of the collar of a borrower.'),
  fact('With a collar, the cost of a floating rate loan can move only inside a band.', 'With a collar, the cost of a floating rate loan is fixed at one rate.', 'Above the cap and below the floor, payments bring it back to the edge of the band.'),
  fact('In a zero-cost collar, the premium received for the floor equals the premium paid for the cap.', 'In a zero-cost collar, the seller of the cap asks for no premium, as a favour.', 'Nothing is a gift: the borrower gives up the gain below the floor.'),
  fact('Raising the strike of the sold floor makes a collar of a borrower cheaper at the start.', 'Raising the strike of the sold floor makes a collar of a borrower dearer at the start.', 'A higher floor brings a higher premium, but also leaves less room for falling rates.'),
  fact('A cap bought and a floor sold at the same rate work like a swap in which the fixed rate is paid.', 'A cap bought and a floor sold at the same rate work like a swap in which the fixed rate is received.', 'Above the rate money comes in, and below it money goes out: the position of the payer of the fixed rate.'),
  fact('Cap and floor at the swap rate of today have the same worth, if term, dates and sum are the same.', 'Cap and floor at the swap rate of today can never have the same worth, as rates rise more easily than they fall.', 'Cap less floor is a swap, and a new swap at the market rate is worth nothing.'),
  fact('If the reference rate lies between floor and cap, nothing is paid under a collar for this period.', 'If the reference rate lies between floor and cap, the borrower pays the difference to the floor.', 'Both rights stay unused, and the loan floats.'),
  fact('A borrower with a collar has to pay if the reference rate falls below the floor.', 'A borrower with a collar is paid if the reference rate falls below the floor.', 'It has sold the floor. Its loan is cheaper by as much, so the cost stays at the lower edge.'),
  fact('A swap is cheaper than a cap if rates turn out high.', 'A cap is cheaper than a swap if rates turn out high.', 'With a cap the premium comes on top of the ceiling, and the ceiling is mostly above the swap rate.'),
  fact('A cap is the better choice if the borrower wants to gain from a fall in rates.', 'A swap is the better choice if the borrower wants to gain from a fall in rates.', 'A swap binds both sides, a cap only its seller.'),
  fact('A single caplet and a forward rate agreement look at the same rate, but only the caplet leaves a choice.', 'A single caplet and a forward rate agreement look at the same rate, but only the agreement leaves a choice.', 'The buyer of the agreement has to pay after a fall. The buyer of the caplet has paid a premium for not having to.'),
];

const words: Template[] = [
  matchTemplate({ id: 'R10.match-terms-of-caps-and-floors', conceptId: 'c1', difficulty: 'easy', intro: 'Match each term with its meaning.', heads: ['Term', 'Meaning'], pairs: TERMS, hints: ['Which terms are rights, and which are days, sums or figures?'] }) as Template,
  classifyTemplate({ id: 'R10.which-tool-fits-the-need', conceptId: 'c7', difficulty: 'easy', cats: FITS, items: CASES, ask: 'Which step fits this need?', hints: ['Borrower or investor? Is there a wish to gain, and money for a premium?'] }) as Template,
  statementsTemplate({ id: 'R10.three-statements-on-caps-and-floors', conceptId: 'c3', difficulty: 'medium', about: 'caps and floors', facts: ABOUT_CAPS, hints: ['Put a rate above and a rate below the strike into each statement.'] }) as Template,
  statementsTemplate({ id: 'R10.three-statements-on-collars', conceptId: 'c5', difficulty: 'medium', about: 'collars and the choice of a tool', facts: ABOUT_COLLARS, hints: ['Say first which right is bought and which one is sold.'] }) as Template,
  tfTemplate({ id: 'R10.tf-collars-and-swaps', conceptId: 'c6', difficulty: 'medium', facts: ABOUT_COLLARS, hints: ['What happens above the higher rate, and what below the lower one?'] }) as Template,
  sceneTemplate({ id: 'R10.advice-on-premiums-and-payments', conceptId: 'c4', difficulty: 'complex', scenes: PREMIUMS, hints: ['Separate three things: the loan, the payment under the contract, and the premium.'] }) as Template,
  sceneTemplate({ id: 'R10.advice-on-the-choice-of-a-tool', conceptId: 'c7', difficulty: 'complex', scenes: CHOICES, hints: ['What must not happen, what may be given up, and is there money for a premium?'] }) as Template,
];
export const wordTemplates: Template[] = words.map(twoMarks);
