/** L07: short facts on whether a contingent promise can be enforced and whether a quasi-contract claim succeeds, and the topic's statements as one-answer questions. */
import type { Template } from '../api';
import { F, T, lawKit, type Scene, type Stmt } from './L21.kit';
import { ACT } from './L07.shared';

const { scenes, which, judge3 } = lawKit('L07', ACT);

const LUCKY = 'Reached the right verdict by a wrong rule.';

// ---------------------------------------------------------------- c2: can the promise be enforced today?

export const EVENT_SCENES: Scene[] = [
  { id: 'posted', text: '{p} agreed to buy the van of {q} for {amt} if {q} was posted abroad. {q} has now been posted abroad, and {p} no longer wants the van.', answer: 'Yes: the event has happened', mark: 'has happened', wrong: [['No: {p} may withdraw before paying', 'Treated the contract as a mere offer.', 'The contract was binding from the start; only its enforcement had to wait.'], ['No: a sale cannot depend on a future event', 'Thought a future event spoils a contract.', 'Section 31 allows exactly such contracts.'], ['Yes: such a promise is binding whatever happens', LUCKY, 'Without the posting it could not have been enforced.']], rule: 'Under Section 32 the promise can be enforced once the uncertain event has happened.' },
  { id: 'reserved', text: '{p} agreed to pay {q} {amt} if the court allows the appeal of {p}. The appeal has been heard, but the court has not yet given its judgment.', answer: 'No: the event has not happened yet', mark: 'not happened yet', wrong: [['Yes: the contract is valid from the start', 'Took valid to mean enforceable now.', 'A valid contingent contract still waits for the event.'], ['Yes: the hearing is over, so nothing remains', 'Confused the hearing with the result.', 'The promise depends on the appeal being allowed.'], ['No: the promise is void until the judgment', LUCKY, 'It is valid; it only cannot be enforced yet.']], rule: 'Under Section 32 the promise cannot be enforced unless and until the event has happened.' },
  { id: 'sunk', text: '{p} agreed to pay {q} {amt} if a certain ferry never returns to port. No time was fixed. The ferry has now sunk in deep water.', answer: 'Yes: its return has become impossible', mark: 'has become impossible', wrong: [['No: the contract is void, as the event is impossible', 'Used the rule for an event that must happen.', 'Here {p} pays if the event does not happen, so the impossibility meets the condition.'], ['No: {q} must wait for a reasonable time', 'Added a waiting period.', 'Section 33 lets {q} claim as soon as the return is impossible.'], ['Yes: {q} could claim on the first day it was away', LUCKY, 'Until the return became impossible, nothing could be claimed.']], rule: 'Under Section 33 a promise that depends on an event not happening can be enforced once that event becomes impossible.' },
  { id: 'closed', text: '{p} agreed to pay {q} {amt} if the {co} cinema does not reopen. It has been closed for repairs for six months, and no time was fixed.', answer: 'No: the cinema may still reopen', mark: 'may still reopen', wrong: [['Yes: it has not reopened so far', 'Took “not yet” for “never”.', 'Section 33 asks that the reopening be impossible.'], ['Yes: six months is a reasonable time to wait', 'Read a time limit into the contract.', 'No time was fixed, so the test is impossibility.'], ['No: a promise on an event not happening is void', LUCKY, 'Section 33 provides for such promises.']], rule: 'Under Section 33 the promise can be enforced only when the event becomes impossible, and not before.' },
  { id: 'late', text: '{p} agreed to pay {q} {amt} if a bridge opened by 30 June. It opened on 10 July, and {q} claims the money.', answer: 'No: the time fixed ran out before the event', mark: 'ran out before', wrong: [['Yes: the bridge did open in the end', 'Allowed the event to happen late.', 'The fixed time is part of the condition.'], ['Yes: ten days is too short a delay to matter', 'Treated the date as a rough guide.', 'Section 35 makes the promise void when the time runs out.'], ['No: the promise was void from the start', LUCKY, 'It was good until 30 June passed.']], rule: 'Under Section 35 a promise that depends on an event within a fixed time becomes void when the time runs out without it.' },
  { id: 'early', text: '{p} agreed to pay {q} {amt} if no licence is given to {co} Quarry before 31 December. In August the State ends all such licences for good. {q} claims in September.', answer: 'Yes: it is certain that none will be given', mark: 'it is certain', wrong: [['No: {q} must wait till 31 December', 'Waited for the date.', 'Section 35 allows a claim earlier if it becomes certain that the event will not happen.'], ['No: the new law makes the promise void', 'Used the rule for an event that must happen.', 'The promise depends on no licence being given.'], ['Yes: such a claim can be made at any time', LUCKY, 'Before August a licence was still possible.']], rule: 'Under Section 35 a promise that depends on an event not happening in a fixed time can be enforced early if it becomes certain that it will not happen.' },
  { id: 'marries', text: '{p} agreed to pay {q} {amt} if {q} marries {r}. No time was fixed. {r} has married someone else, and {q} says that {r} may be free again one day.', answer: 'No: the marriage is now treated as impossible', mark: 'treated as impossible', wrong: [['Yes: {r} may one day be free to marry', 'Relied on a later chance.', 'Section 34 leaves such further contingencies out.'], ['Yes: {q} is not to blame for what {r} did', 'Looked for fault.', 'The event has failed, whoever caused it.'], ['No: a promise to pay on a marriage is void', LUCKY, 'It is agreements in restraint of marriage that are void.']], rule: 'Under Section 34 the event is treated as impossible once the person has acted so that it could happen only after some further event.' },
  { id: 'dead', text: '{p} agreed to pay {q} {amt} if {r} signed a deed. {r} had died the day before they agreed, but neither {p} nor {q} knew it.', answer: 'No: the event was impossible from the start', mark: 'from the start', wrong: [['Yes: both parties acted in good faith', 'Made the result depend on knowledge.', 'Section 36 applies whether or not the parties knew.'], ['Yes: the heirs of {r} can sign the deed', 'Changed the event that was agreed on.', 'The promise depends on the signature of {r}.'], ['No: {q} must first prove the death', LUCKY, 'Proof is not the point; the agreement is void.']], rule: 'Under Section 36 an agreement that depends on an impossible event is void, known or not.' },
  { id: 'burnt', text: '{p} agreed to pay {q} {amt} if a museum bought a painting owned by {r}. The museum had agreed to look at it, but the painting has been burnt.', answer: 'No: the purchase has become impossible', mark: 'the purchase has become', wrong: [['Yes: the museum was about to buy it', 'Counted a hope as the event.', 'The promise depends on a purchase, and there was none.'], ['Yes: {q} was not at fault for the fire', 'Looked for fault.', 'The event has failed, whoever caused it.'], ['No: the promise could be withdrawn at will', LUCKY, 'It was binding until the painting was burnt.']], rule: 'Under Section 32 a promise that depends on an event happening becomes void if the event becomes impossible.' },
];

// ---------------------------------------------------------------- c4: does the claim succeed without a contract?

export const QUASI_SCENES: Scene[] = [
  { id: 'minor', text: '{q} supplies food and school books, fairly priced at {amt}, to {p}, a minor who owns some property. {q} claims the {amt} out of that property.', answer: 'Yes: the property of {p} is liable for necessaries', mark: 'liable for necessaries', wrong: [['No: an agreement with a minor is void', 'Stopped at the rule on minors.', 'The claim does not rest on the agreement but on Section 68.'], ['No: only the parents of {p} can be asked to pay', 'Looked for someone else to pay.', 'Section 68 gives the claim against the property of the minor.'], ['Yes: {p} is personally bound to pay', LUCKY, 'Only the property is liable, not the minor.']], rule: 'Under Section 68 a person who supplies necessaries to someone who cannot contract is paid out of that person’s property.' },
  { id: 'luxury', text: '{q} sells a costly racing bicycle to {p}, a minor who already has a good one, and claims the price out of the property of {p}.', answer: 'No: the bicycle was not a necessary for {p}', mark: 'not a necessary', wrong: [['Yes: {p} has property that can pay for it', 'Forgot the word necessaries.', 'Section 68 does not cover every supply.'], ['Yes: a bicycle is a useful thing for anyone', 'Took useful to mean necessary.', '{p} already had enough of such goods.'], ['No: the property of a minor can never be touched', LUCKY, 'It can, for necessaries.']], rule: 'Section 68 covers only goods suited to the needs and the condition in life of the person supplied.' },
  { id: 'rent', text: '{q} holds a shop on lease from {p}. {p} does not pay the land tax, and the shop is about to be sold for it. {q} pays the tax and claims it from {p}.', answer: 'Yes: {q} had an interest in the payment', mark: 'an interest in', wrong: [['No: {p} never asked {q} to pay', 'Looked for a request.', 'Section 69 imposes the duty without one.'], ['No: {q} paid a debt that was not owed by {q}', 'Turned the reason for the claim against it.', 'It is because {p} owed the tax that {p} must repay it.'], ['Yes: a person who pays the debt of another can always recover', LUCKY, 'A stranger with no interest cannot.']], rule: 'Under Section 69 a person who has an interest in a payment that another must make by law, and makes it, can recover it.' },
  { id: 'stranger', text: '{q} admires {p} and, without being asked, pays the overdue house tax of {p}. {q} has no interest in the house. Later they quarrel, and {q} claims the sum.', answer: 'No: {q} paid as a volunteer', mark: 'volunteer', wrong: [['Yes: {p} was bound by law to pay the tax', 'Dropped one condition of Section 69.', 'The payer must also have an interest in the payment.'], ['Yes: {p} has saved the money at the cost of {q}', 'Counted the benefit alone.', 'A payment made as a favour gives no claim.'], ['No: tax can be recovered only by the State', LUCKY, 'A payer with an interest could have recovered it.']], rule: 'Section 69 protects a payer with an interest in the payment, not one who pays as a favour.' },
  { id: 'boxes', text: '{co} Foods leaves ten boxes of fruit at the shop of {p} by mistake. {p} knows that they were not ordered and sells them. {co} Foods claims their value.', answer: 'Yes: {p} enjoyed the benefit of the goods', mark: 'enjoyed the benefit', wrong: [['No: {p} never agreed to buy the fruit', 'Looked for a contract.', 'Section 70 needs no agreement.'], ['No: {co} Foods must bear its own mistake', 'Let the receiver keep a windfall.', 'The fruit was not meant as a gift.'], ['Yes: anyone who receives goods must pay for them', LUCKY, '{p} could have returned them and paid nothing.']], rule: 'Under Section 70 a person who enjoys the benefit of goods delivered, but not as a gift, must pay for them or give them back.' },
  { id: 'favour', text: '{q} helps {p} to save goods from a flood and says that neighbours do not charge for such help. After a quarrel {q} claims {amt} for the work.', answer: 'No: {q} meant the help to be free', mark: 'to be free', wrong: [['Yes: {p} enjoyed the benefit of the help', 'Saw only one condition of Section 70.', 'The act must also not be meant as a free one.'], ['Yes: {q} may change a kind offer before payment', 'Let a later wish change the act.', 'What counts is the intention at the time of the help.'], ['No: help given in a flood is never paid for', LUCKY, 'It could be, if it was not meant to be free.']], rule: 'Section 70 gives no claim for an act that was meant to be gratuitous.' },
  { id: 'joint', text: '{p} and {q} together owe {r} {amt}. {p} pays it all. {q}, not knowing this, pays {r} the {amt} again, and then claims it back from {r}.', answer: 'Yes: {q} paid {r} by mistake', mark: 'by mistake', wrong: [['No: {q} too owed the debt', 'Forgot that the debt was already paid.', 'When {q} paid, nothing was due.'], ['No: {q} should have asked {p} first', 'Made care a condition.', 'Section 72 orders repayment even if the payer was careless.'], ['Yes: a payment can be taken back until it is spent', LUCKY, 'It is the mistake that gives the claim.']], rule: 'Under Section 72 money paid by mistake must be repaid.' },
  { id: 'regret', text: '{p} pays {q} the full rent that is due. A week later {p} learns that a neighbour pays less, and claims a part of the rent back.', answer: 'No: the whole sum was due', mark: 'whole sum was due', wrong: [['Yes: {p} was mistaken about the usual rent', 'Took any error for a mistake under Section 72.', 'The mistake must be about what is owed, and the rent was owed.'], ['Yes: {q} must not gain more than is fair', 'Turned Section 72 into a rule on fair prices.', '{q} received what the lease gave.'], ['No: money once paid can never be recovered', LUCKY, 'It can, if it was paid by mistake or under coercion.']], rule: 'Section 72 returns money that was not due; a payment of a real debt stays with the receiver.' },
  { id: 'held', text: '{co} Carriers refuses to release the goods of {p} unless {p} pays ₹ 5,000 more than the lawful charge. {p} pays, knowing that it is not due, and claims the ₹ 5,000.', answer: 'Yes: the money was paid under coercion', mark: 'under coercion', wrong: [['No: {p} knew that the money was not due', 'Treated a forced payment as a free one.', 'Knowledge defeats a claim of mistake, not one of coercion.'], ['No: {p} agreed to the charge by paying it', 'Read consent into a forced payment.', 'The goods were held back to force the payment.'], ['Yes: any charge above the usual rate comes back', LUCKY, 'A higher charge that is freely agreed does not.']], rule: 'Under Section 72 money paid under coercion must be repaid, even if the payer knew that it was not due.' },
];

export const L07_SCENES = { EVENT_SCENES, QUASI_SCENES };

// ---------------------------------------------------------------- statements

const CONTINGENTS: Stmt[] = [
  T('fire', 'A fire insurance policy is a contingent contract.', 'The insurer pays only if the fire happens.', 'Took insurance for an unconditional contract.'),
  T('outside', 'The event must be collateral to the contract.', 'It must stand apart from the promises that the parties exchange.', 'Dropped the need for a collateral event.'),
  T('non', 'The contract may depend on an event not happening.', 'Section 31 covers an event that does or does not happen.', 'Limited the event to one that happens.'),
  T('valid', 'A contingent contract is valid from the day it is made.', 'Only its enforcement waits for the event.', 'Confused waiting with being void.'),
  F('certain', 'The event must be one that is sure to happen.', 'The event must be uncertain.', 'Reversed the need for uncertainty.'),
  F('will', 'The event may rest on the mere wish of the promisor.', 'A promise to pay if one feels like it binds no one.', 'Treated a wish as an uncertain event.'),
  F('void', 'A contingent contract is void until the event happens.', 'It is valid, but cannot be enforced yet.', 'Confused waiting with being void.'),
  F('writing', 'A contingent contract must be in writing and registered.', 'The Act lays down no such form.', 'Added a matter of form.'),
  F('date', 'A loan to be repaid on a fixed date is a contingent contract.', 'The date is certain to come.', 'Treated a date as an uncertain event.'),
];

const QUASIS: Stmt[] = [
  T('law', 'A quasi-contract is imposed by law and not by agreement.', 'The parties have promised nothing.', 'Looked for an agreement.'),
  T('persons', 'The right under a quasi-contract lies against particular persons only.', 'It is not a right against the whole world.', 'Treated the right as good against everyone.'),
  T('suit', 'A suit can be filed on a quasi-contract as on a contract.', 'Section 73 gives the same compensation when such a duty is broken.', 'Thought that a duty without a promise has no remedy.'),
  T('money', 'The right under a quasi-contract is generally a right to money.', 'It is generally, though not always, a fixed sum.', 'Looked for some other kind of right.'),
  T('gain', 'Quasi-contracts prevent one person from gaining unfairly at the cost of another.', 'This is the principle of unjust enrichment.', 'Looked for a promise as the basis.'),
  F('consent', 'A quasi-contract needs the free consent of both parties.', 'The duty is imposed by law, without consent.', 'Applied the essentials of a contract.'),
  F('offer', 'A quasi-contract begins with an offer and its acceptance.', 'There is no offer and no acceptance.', 'Applied the essentials of a contract.'),
  F('persons', 'A quasi-contract gives a right against the whole world.', 'The right lies only against particular persons.', 'Treated the right as good against everyone.'),
  F('promise', 'The promise of a party is the basis of a quasi-contract.', 'Its basis is a duty and not a promise.', 'Looked for a promise as the basis.'),
];

const FINDERS: Stmt[] = [
  T('bailee', 'A finder who takes goods into custody must care for them as a bailee.', 'This is the rule in Section 71.', 'Thought a finder owes nothing.'),
  T('reward', 'A finder can sue for a reward that the owner has offered.', 'Section 168 gives this right for a specific reward.', 'Gave the finder no right to sue at all.'),
  T('hold', 'A finder may hold the goods until the owner pays the expenses.', 'Section 168 gives a right to keep the goods, not a right to sue.', 'Thought that no suit means no remedy.'),
  T('others', 'A finder may keep the goods against everyone but the true owner.', 'Only the true owner has a better right.', 'Thought a finder has no right at all.'),
  F('owner', 'A finder becomes the owner if no one claims the goods in a month.', 'Keeping the goods gives no ownership against the true owner.', 'Thought that finding gives ownership.'),
  F('sell', 'A finder can sell the goods whenever the finder likes.', 'Section 169 allows a sale only on certain conditions.', 'Ignored the conditions for a sale.'),
  F('sue', 'A finder can sue the owner for the expenses of keeping the goods.', 'The finder may only hold the goods until paid.', 'Gave the finder a suit for expenses.'),
  F('use', 'A finder may use the goods while the owner is being traced.', 'A finder must take care of the goods and not use them.', 'Treated finding as giving a right to use.'),
];

const REPAID: Stmt[] = [
  T('goods', 'Goods delivered by mistake must be returned.', 'Section 72 covers things delivered as well as money.', 'Limited the section to money.'),
  T('mistake-law', 'Money paid under a mistake of law can be recovered.', 'Section 72 covers mistakes of law and of fact.', 'Limited the section to mistakes of fact.'),
  T('force', 'Money paid under coercion must be repaid.', 'Section 72 names coercion along with mistake.', 'Limited the section to mistakes.'),
  T('twice', 'A bill paid twice by oversight gives a right to one payment back.', 'The second payment was made by mistake.', 'Treated the second payment as a gift.'),
  F('gift', 'A sum given as a gift can be recovered if the giver regrets it.', 'A gift is neither a mistake nor coercion.', 'Treated regret as a mistake.'),
  F('whole', 'If a charge was too high, the lawful part comes back as well.', 'Only the part that was not due comes back.', 'Claimed the lawful part too.'),
  F('agree', 'Money paid by mistake comes back only if the receiver agrees.', 'Section 72 imposes the duty by law.', 'Looked for a promise.'),
  F('knew', 'A person who knew that the charge was unlawful can never recover it.', 'Money paid under coercion comes back even so.', 'Treated a forced payment as a free one.'),
];

const BETS: Stmt[] = [
  T('void', 'A wagering agreement is void.', 'This is Section 30.', 'Thought that a bet can be enforced.'),
  T('kind', 'Every wager depends on an uncertain event, but not every contingent contract is a wager.', 'A contingent contract may serve a real interest.', 'Treated the two as the same thing.'),
  T('lose', 'In a wager each side stands to win or lose on the event.', 'If one side can neither win nor lose, it is not a wager.', 'Missed the mark of a wager.'),
  T('interest', 'The parties to a wager have no interest in the event beyond the stake.', 'A real interest takes the agreement out of the class of wagers.', 'Missed the mark of a wager.'),
  T('main', 'In a wager the uncertain event is the main thing; in a contingent contract it is collateral.', 'A contingent contract has a real bargain behind it.', 'Missed the place of the event.'),
  F('insurance', 'Insurance of one’s own house is a wager.', 'The owner has a real interest in the house.', 'Treated insurance as a bet.'),
  F('suit', 'The winner of a bet can sue for the amount won.', 'Section 30 allows no such suit.', 'Thought that a bet can be enforced.'),
  F('both-void', 'Contingent contracts and wagers are both void.', 'A contingent contract is valid.', 'Treated the two as the same thing.'),
  F('one-side', 'A bonus that a buyer promises a builder if a wall survives the monsoon is a wager.', 'The buyer has a real interest in the wall, and the builder stakes nothing.', 'Took every uncertain event for a bet.'),
];

const CLAIMS: Stmt[] = [
  T('property', 'For necessaries supplied to a minor, the claim lies against the minor’s property.', 'This is the rule in Section 68.', 'Thought that nothing can be claimed.'),
  F('personal', 'A minor is personally liable for necessaries.', 'Under Section 68 only the property is liable.', 'Made the minor personally liable.'),
  F('agreed', 'A supplier of necessaries can claim whatever price the minor agreed to.', 'Only a reasonable price can be claimed.', 'Enforced a void agreement.'),
  T('interest', 'Section 69 protects a person who has an interest in the payment.', 'A stranger who pays as a favour has no claim.', 'Dropped the need for an interest.'),
  F('moral', 'Section 69 covers a sum that the other person owes only as a matter of honour.', 'The other person must be bound by law to pay.', 'Stretched Section 69 to a moral duty.'),
  T('three', 'Section 70 asks for a lawful act that was not meant to be free and a benefit enjoyed.', 'All three conditions must be met.', 'Dropped a condition of Section 70.'),
  F('request', 'Section 70 applies only if the person benefited had asked for the act.', 'No request is needed.', 'Added a request.'),
  T('restore', 'A person who has goods delivered by mistake may give them back instead of paying.', 'Section 70 allows either.', 'Forgot that goods can be given back.'),
  F('unlawful', 'Work done against the law can be claimed for under Section 70.', 'The act must be done lawfully.', 'Ignored the word lawfully.'),
];

export const L07_STATEMENTS = { CONTINGENTS, QUASIS, FINDERS, REPAID, BETS, CLAIMS };

export const caseTemplates: Template[] = [
  which('mcq-contingent-right', 'c1', 'easy', 'a contingent contract', CONTINGENTS, true, ['The event must be uncertain, in the future and outside the promises of the parties.']),
  which('mcq-quasi-wrong', 'c4', 'easy', 'a quasi-contract', QUASIS, false, ['Ask where the duty comes from: from the parties or from the law?']),
  which('mcq-finder-right', 'c6', 'easy', 'a finder of goods', FINDERS, true, ['A finder has the duties of a bailee and a few rights.']),
  which('mcq-repay-wrong', 'c7', 'easy', 'Section 72', REPAID, false, ['Section 72 returns what was not due and was paid by mistake or under coercion.']),
  judge3('mcq-wager-three', 'c3', 'complex', 'wagers and contingent contracts', BETS, ['Judge each statement on its own before you look at the options.']),
  judge3('mcq-claims-three', 'c5', 'complex', 'Sections 68 to 70', CLAIMS, ['Judge each statement on its own before you look at the options.']),
  scenes('mcq-event-cases', 'c2', 'complex', 'Can the promise be enforced?', EVENT_SCENES, ['Does the promise depend on the event happening or on its not happening?', 'Is a time fixed, and has the event become impossible?']),
  scenes('mcq-quasi-cases', 'c4', 'complex', 'Does the claim succeed?', QUASI_SCENES, ['Find the section, from 68 to 72, and test each of its conditions.']),
];
