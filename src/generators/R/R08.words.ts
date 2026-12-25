/** R08 word templates: parts and kinds of swaps, what holds for swaps and for credit default swaps, and cases for advice. */
import type { Template } from '../api';
import { CREDIT, SWAPS } from './R08.scenes';
import { classifyTemplate, fact, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, twoMarks, type Category, type Fact, type Item } from './R08.shared';

const TERMS: [string, string][] = [
  ['Notional principal', 'Sum on which interest is reckoned, though nobody pays it over'],
  ['Payer of the fixed rate', 'Party that gains from the swap if market rates rise'],
  ['Receiver of the fixed rate', 'Party that gains from the swap if market rates fall'],
  ['Reference rate', 'Published market rate that the floating payments follow'],
  ['Reset date', 'Day on which the floating rate for the next period is set'],
  ['Swap rate', 'Fixed rate that makes a new swap worth nil to both parties'],
  ['Netting', 'Paying over only the difference between two sums due on one day'],
  ['Counterparty risk', 'Danger that the other party to a contract does not pay'],
  ['Reference entity', 'Borrower whose default the parties of a credit contract have in mind'],
  ['Credit event', 'Agreed happening, such as a failure to pay, that sets off the payment'],
  ['Recovery rate', 'Part of the face value that lenders still get after a default'],
  ['Protection buyer', 'Party that pays a regular premium and is paid after a default'],
];

const ABOUT_SWAPS: Fact[] = [
  fact('In an interest rate swap in one currency, the principal is not exchanged.', 'In an interest rate swap in one currency, the principal is exchanged at the start and at the end.', 'Both would pay the same sum in the same money, so it only serves to reckon interest.'),
  fact('A borrower that enters into a swap still owes interest and principal to its own lender.', 'A borrower that enters into a swap hands its loan over to the other party.', 'A swap is a separate contract beside the loan. The lender need not even know of it.'),
  fact('The payer of the fixed rate gains if market rates rise after the swap was made.', 'The payer of the fixed rate gains if market rates fall after the swap was made.', 'The floating payments that come in grow, while the fixed ones that go out stay the same.'),
  fact('If the floating rate of a period equals the fixed rate, neither party pays the other anything.', 'If the floating rate of a period equals the fixed rate, both parties pay a fee to the bank.', 'Only the difference is paid over, and there is none.'),
  fact('A new swap at the market rate is worth about nil to both parties.', 'A new swap at the market rate is worth its notional principal to both parties.', 'At this fixed rate, both rows of payments have the same present value. A small margin of the bank is the only gap.'),
  fact('If the other party fails, a swap in one currency can cost at most its value and the payments due.', 'If the other party fails, a swap in one currency can cost the whole notional principal.', 'The principal was never paid over, so it cannot be lost.'),
  fact('The saving that two borrowers can share depends on the difference between their two gaps in cost.', 'The saving that two borrowers can share depends on which of them has the better rating.', 'If one is dearer by the same margin in both markets, nothing can be saved by a swap.'),
  fact('In a basis swap, both parties pay a floating rate.', 'In a basis swap, both parties pay a fixed rate.', 'Each side follows another reference rate, such as an overnight rate against a three-month rate.'),
  fact('The payer of the fixed rate stands like someone who owes a fixed rate bond and holds a floating rate bond.', 'The payer of the fixed rate stands like someone who holds a fixed rate bond and owes a floating rate bond.', 'Fixed interest goes out and floating interest comes in. The two principals cancel out.'),
  fact('In a swap on a three-month rate, the floating payment is mostly set at the start of the period and paid at its end.', 'In a swap on a three-month rate, the floating payment is mostly set and paid on the same day.', 'So the next floating payment is known in advance. With an overnight rate it is known only at the end.'),
  fact('To close a swap early after rates have fallen, the payer of the fixed rate has to pay.', 'To close a swap early after rates have fallen, the payer of the fixed rate is paid.', 'The other party gives up fixed payments that are higher than those of a new swap.'),
  fact('The buyer of a swaption may enter into a swap, but need not do so.', 'The buyer of a swaption must enter into a swap on the agreed day.', 'It is an option on a swap, and a premium is paid for the choice.'),
  fact('In an amortising swap, the notional principal falls from period to period.', 'In an amortising swap, the fixed rate falls from period to period.', 'It suits a loan that is repaid in parts. The fixed rate stays the same.'),
];

const ABOUT_CREDIT: Fact[] = [
  fact('Whoever buys protection pays a premium until the contract ends or a credit event comes, whichever is first.', 'Whoever buys protection pays a premium until the contract ends, even after a credit event.', 'Once the seller has paid for the loss, the contract is over.'),
  fact('With cash settlement, the seller pays the notional amount less the recovery value.', 'With cash settlement, the seller pays the recovery value.', 'What is still got from the borrower is not lost, so only the rest is made good.'),
  fact('With physical settlement, the buyer hands over the bonds and gets the notional amount.', 'With physical settlement, the buyer keeps the bonds and gets the notional amount.', 'The seller then holds the bonds and collects what can be recovered.'),
  fact('A lower expected recovery makes the premium of a credit default swap higher.', 'A lower expected recovery makes the premium of a credit default swap lower.', 'The seller must expect to pay more after a default.'),
  fact('A credit default swap gives no cover against a fall of the bond that comes only from higher market rates.', 'A credit default swap also covers a fall of the bond that comes from higher market rates.', 'It pays after a credit event of the borrower. For moves of the market rate there are interest rate swaps.'),
  fact('The buyer of protection exchanges the risk of the borrower for the risk of the seller.', 'The buyer of protection gets rid of every risk of default.', 'If the seller cannot pay when the borrower fails, the protection is worth little.'),
  fact('The borrower named in a credit default swap is not a party to the contract.', 'The borrower named in a credit default swap has to sign the contract.', 'The contract runs between buyer and seller of protection. This lets a lender keep its ties with the borrower.'),
  fact('Protection sold by a firm of the same group as the borrower is weak protection.', 'Protection sold by a firm of the same group as the borrower is the best protection.', 'Both may get into trouble at the same time.'),
  fact('When the credit of a borrower gets worse, the premium for new protection on it rises.', 'When the credit of a borrower gets worse, the premium for new protection on it falls.', 'So protection bought earlier at a lower premium gains worth.'),
  fact('The seller of protection takes on credit risk without buying the bond.', 'The seller of protection has to buy the bond on the first day.', 'It earns the premium and bears the loss after a default, much as a holder of the bond would.'),
  fact('A credit default swap pays only for the credit events that its terms name.', 'A credit default swap pays for every fall in the rating of the borrower.', 'The events are agreed in advance, such as bankruptcy or failure to pay.'),
  fact('Protection on a notional amount below the face value of the bonds held leaves a part of the loss with the holder.', 'Protection on a notional amount below the face value of the bonds held still covers the full loss.', 'The seller pays on the notional amount of the contract, and not on what the buyer holds.'),
];

type K = 'plain' | 'basis' | 'later' | 'amort' | 'option';
const KINDS: Record<K, Category> = {
  plain: { label: 'Plain swap, fixed against floating', means: 'This fits only fixed against floating payments that start now, on a principal that stays the same.', chosen: 'Took it for a plain swap.' },
  basis: { label: 'Basis swap, floating against floating', means: 'This fits only if both parties pay a rate that floats.', chosen: 'Took it for a swap of two floating rates.' },
  later: { label: 'Forward swap, with a start on a later day', means: 'This fits only if both are bound today to a swap that begins later.', chosen: 'Took it for a swap with a later start.' },
  amort: { label: 'Amortising swap, with a falling principal', means: 'This fits only if the sum on which interest is reckoned shrinks step by step.', chosen: 'Took it for a swap on a shrinking principal.' },
  option: { label: 'Swaption, a right to enter into a swap', means: 'This fits only if one party has a choice and has paid for it.', chosen: 'Took it for a right without a duty.' },
};
const CASES: Item<K>[] = [
  item('A cold store pays 7.4% a year on ₹ 30 crore for five years and gets the three-month rate on the same sum. Both sides start today.', 'plain', 'basis', 'One side is fixed, the other floats, and nothing else is special.'),
  item('An insurer gets fixed interest from its bonds and would like a rate that follows the market. It pays the fixed rate on to a bank from today and gets the overnight rate on an unchanged sum.', 'plain', 'basis', 'Fixed goes out and floating comes in, from today and on a level sum.'),
  item('A rice mill has a floating rate loan that is repaid in one sum after four years. It wants the same interest for all four years, from now on.', 'plain', 'amort', 'The principal stays level, so a plain swap from floating to fixed fits.'),
  item('A bank lends at a rate tied to the three-month Treasury bill and pays its depositors a rate tied to the overnight market. It wants both to move together.', 'basis', 'plain', 'Two floating rates are to be exchanged.'),
  item('One party pays the overnight rate, compounded, and the other the six-month rate less 0.10%. No fixed rate appears anywhere.', 'basis', 'plain', 'Both sides float.'),
  item('A finance company fears that the gap between two market rates will shift. Whether rates as a whole rise or fall does not trouble it.', 'basis', 'plain', 'The gap between two floating rates is what a basis swap exchanges.'),
  item('A port will draw a floating rate loan in nine months. It agrees today on the fixed rate that it will pay on a swap from that day on, and is bound by it.', 'later', 'option', 'The terms are set now, the interest starts later, and there is no choice left.'),
  item('Two banks fix all terms on 1 April 2026. The first period for which interest is reckoned begins on 1 April 2027.', 'later', 'plain', 'Between agreement and start lies a full year.'),
  item('A builder knows that a bridge loan will be replaced by a long floating rate loan next year. It locks the fixed rate for the later loan now, without paying a premium.', 'later', 'option', 'No premium and no choice: both parties are bound to a later start.'),
  item('A bus company repays its floating rate loan in eight equal parts. It wants a swap that covers just the sum still owed in each half-year.', 'amort', 'plain', 'The sum in the swap has to shrink along with the loan.'),
  item('In the first year, interest is reckoned on ₹ 40 crore, in the second on ₹ 30 crore, in the third on ₹ 20 crore. The fixed rate is 7.6% all along.', 'amort', 'later', 'The principal goes down by a plan, while the rate stays.'),
  item('A swap on a level sum of ₹ 60 crore would leave a dairy with too much cover after its first repayments. Its bank suggests another form.', 'amort', 'plain', 'The other form lets the notional principal fall with the loan.'),
  item('A firm has bid for a road project. If it wins, it will want a swap at 7.8%. If it loses, it wants no swap at all. It pays ₹ 14 lakh for this.', 'option', 'later', 'It has bought a choice, and the loss is limited to the premium.'),
  item('In six months a hotel group may ask its bank for a five-year swap at 8%. It will do so only if new swaps then cost more than 8%.', 'option', 'later', 'It will use its right only if this pays.'),
  item('For a premium, a bank grants a customer the choice to start receiving 7.1% fixed on a day in March. The customer is free to let the day pass.', 'option', 'plain', 'A right without a duty is an option, here on a swap.'),
];

const words: Template[] = [
  matchTemplate({ id: 'R08.match-parts-of-swaps', conceptId: 'c1', difficulty: 'easy', intro: 'Match each term with what it stands for.', heads: ['Term', 'Meaning'], pairs: TERMS, hints: ['Sort the terms first: is it about interest, or about a default?'] }) as Template,
  classifyTemplate({ id: 'R08.which-kind-of-swap', conceptId: 'c6', difficulty: 'easy', cats: KINDS, items: CASES, ask: 'Which contract is described or needed here?', hints: ['Look at four things: the two rates, the start, the principal, and whether there is a choice.'] }) as Template,
  statementsTemplate({ id: 'R08.three-statements-on-swaps', conceptId: 'c1', difficulty: 'medium', about: 'interest rate swaps', facts: ABOUT_SWAPS, hints: ['Think of the swap as a contract beside the loan. Who pays what if rates move?'] }) as Template,
  tfTemplate({ id: 'R08.tf-interest-rate-swaps', conceptId: 'c1', difficulty: 'medium', facts: ABOUT_SWAPS, hints: ['Who pays, who receives, and what happens if market rates move?'] }) as Template,
  statementsTemplate({ id: 'R08.three-statements-on-credit-default-swaps', conceptId: 'c8', difficulty: 'medium', about: 'credit default swaps', facts: ABOUT_CREDIT, hints: ['Who bears the loss before the contract, and who bears it after?'] }) as Template,
  sceneTemplate({ id: 'R08.advice-on-interest-rate-swaps', conceptId: 'c6', difficulty: 'complex', scenes: SWAPS, hints: ['Write down what comes in and what goes out, with and without the swap.'] }) as Template,
  sceneTemplate({ id: 'R08.advice-on-credit-protection', conceptId: 'c8', difficulty: 'complex', scenes: CREDIT, hints: ['Whose failure is covered, by whom, and for which sum?'] }) as Template,
];
export const wordTemplates: Template[] = words.map(twoMarks);
