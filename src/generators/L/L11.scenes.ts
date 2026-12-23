/** L11 scene and statement banks: what kind of deal it is, who bears a loss, documents of title, and three-statement questions on goods, price and perishing. */
import { formatRupees } from '@/engine/math/money';
import { asMcq } from '../shared/mcqTwin';
import { F, T, classScene, err, lawKit, numbersIn, pickVars, type Scene, type Stmt } from './L21.kit';
import { numValuationTemplate } from './L11.price';
import { SGA } from './L11.shared';

const { scenes, judge3, custom } = lawKit('L11', SGA);
const ONE_BY_ONE = 'Judge each statement on its own before you look at the options.';

// ---------------------------------------------------------------- c1: is it a contract of sale?

export const IS_SALE_CASES: Scene[] = [
  { id: 'cash', text: '{co} Mills sells {p} a sewing machine for {amt}, to be paid next month.', answer: 'Yes, as ownership passes for a money price', mark: 'for a money price', rule: 'Section 4(1): property in goods is transferred for a price. Payment may be made later.', wrong: [['No, as the price is not yet paid', 'Asked for payment at once.', 'Section 5 lets payment be postponed.'], ['No, as nothing is said to be in writing', 'Asked for writing.', 'A contract of sale may be oral.'], ['Yes, as {p} may return the machine', 'Reached the result by a wrong rule.', 'A right to return has nothing to do with it.']] },
  { id: 'barter', text: '{p} gives {q} 10 bags of rice for a used bicycle. No money is paid or promised.', answer: 'No, as there is no money price', mark: 'no money price', rule: 'Section 2(10): price means money consideration. Goods for goods is a barter.', wrong: [['Yes, as ownership of goods changes hands', 'Stopped at the transfer of ownership.', 'There must also be a price in money.'], ['Yes, as rice has a market price', 'Took the value of goods for a price.', 'No money is paid or promised.'], ['No, as rice is not goods', 'Got the meaning of goods wrong.', 'Rice is movable property and is goods.']] },
  { id: 'part', text: '{p} buys a new television from {co} Stores and gives an old set and {amt} in money for it.', answer: 'Yes, as part of the price is money', mark: 'part of the price is money', rule: 'If the price is paid partly in money and partly in goods, there is still a sale.', wrong: [['No, as an old set is part of the deal', 'Treated a part exchange as a barter.', 'A barter has no money price at all.'], ['No, as the old set has no fixed value', 'Looked for a value for the old set.', 'The money part makes it a sale.'], ['Yes, as every exchange of goods is a sale', 'Went too far.', 'An exchange with no money is a barter.']] },
  { id: 'gift', text: '{p} gives {q} a watch on {q}’s birthday and asks for nothing.', answer: 'No, as there is no price', mark: 'there is no price', rule: 'A gift passes ownership without a price, so it is not a sale.', wrong: [['Yes, as {q} becomes the owner', 'Stopped at the transfer of ownership.', 'A price is needed as well.'], ['Yes, as {p} handed the watch over', 'Took delivery for a sale.', 'Delivery alone does not make a sale.'], ['No, as a watch is not goods', 'Got the meaning of goods wrong.', 'A watch is movable property.']] },
  { id: 'house', text: '{p} agrees to sell a house to {q} for a price in money.', answer: 'No, as a house is not goods', mark: 'not goods', rule: 'The Act covers only movable property.', wrong: [['Yes, as there is a price in money', 'Stopped at the price.', 'The subject must be goods.'], ['Yes, as {p} agrees to pass ownership', 'Stopped at the transfer of ownership.', 'Ownership of land and houses is outside this Act.'], ['No, as ownership is to pass later', 'Thought a sale must take effect at once.', 'An agreement to sell is also a contract of sale.']] },
  { id: 'part-owner', text: '{p} and {q} own a tempo together. {p} buys the share of {q} for {amt}.', answer: 'Yes, as one part-owner may buy from another', mark: 'one part-owner', rule: 'Section 4(1) says there may be a contract of sale between one part-owner and another.', wrong: [['No, as {p} already owns the tempo', 'Took part-ownership for full ownership.', '{p} did not own the share of {q}.'], ['No, as a share in a tempo is not goods', 'Got the meaning of goods wrong.', 'The share passes property in a movable thing.'], ['Yes, as a person may buy from oneself', 'Went too far.', 'There must be two persons, a seller and a buyer.']] },
  { id: 'repair', text: '{p} leaves a watch with {q} for repair and agrees to pay {amt} for the work.', answer: 'No, as ownership is not to pass', mark: 'ownership is not to pass', rule: 'This is a bailment. Money is paid for work and not for ownership of goods.', wrong: [['Yes, as money is paid', 'Stopped at the payment.', 'The money is not a price for goods.'], ['Yes, as the watch is delivered', 'Took delivery for a sale.', 'The watch will come back to {p}.'], ['No, as the work is not yet done', 'Looked at the timing of the work.', 'Even after the work there is no sale of the watch.']] },
  { id: 'future', text: '{p} agrees to sell {q} 100 chairs that {p} will make next month, for a price in money.', answer: 'Yes, as an agreement to sell is a contract of sale', mark: 'an agreement to sell', rule: 'Section 4(3) and Section 6: future goods can be the subject of an agreement to sell.', wrong: [['No, as the chairs do not yet exist', 'Thought goods must exist at the contract.', 'Future goods may be sold by an agreement to sell.'], ['No, as {p} cannot pass ownership today', 'Tied the contract to an immediate transfer.', 'The seller may agree to transfer later.'], ['Yes, as {q} owns the chairs from today', 'Reached the result for a wrong reason.', 'Ownership cannot pass in goods not yet made.']] },
];

// ---------------------------------------------------------------- c5: name the deal

const deal = classScene({
  Sale: 'In a sale ownership passes under the contract, for a price.',
  'Hire purchase': 'In a hire purchase the taker holds as a hirer, with an option to buy.',
  Bailment: 'In a bailment goods are delivered for a purpose and come back.',
  Barter: 'In a barter goods are exchanged for goods.',
  Pledge: 'In a pledge goods are handed over as security.',
});

export const DEALS: Scene[] = [
  deal('credit', '{p} buys a scooter from {co} Motors, becomes its owner at once and will pay in 12 monthly parts.', 'Sale', 'Ownership passed at once. Payment by instalments does not change that.', ['Hire purchase', 'Took every payment by instalments for a hire purchase.'], ['Bailment', 'Thought {p} only holds the scooter.'], ['Pledge', 'Took the unpaid price for a loan on security.']),
  deal('hp', '{p} takes a scooter from {co} Motors, pays hire each month, may return it at any time, and may become its owner on paying the last instalment.', 'Hire purchase', 'There is a hiring with an option to buy.', ['Sale', 'Thought ownership had already passed.'], ['Bailment', 'Missed the option to buy.'], ['Barter', 'Looked for an exchange that is not there.']),
  deal('clean', '{p} leaves a coat with {q} to be cleaned by Monday.', 'Bailment', 'The coat is delivered for a purpose and will come back.', ['Sale', 'Thought ownership passes.'], ['Pledge', 'Took cleaning for security.'], ['Hire purchase', 'Saw an option to buy that is not there.']),
  deal('swap', '{p} gives {q} a goat and gets a plough in return.', 'Barter', 'Goods are given for goods and no money is paid.', ['Sale', 'Overlooked the need for a money price.'], ['Bailment', 'Thought the goat will come back.'], ['Pledge', 'Took the plough for a loan.']),
  deal('loan', '{p} borrows {amt} from {q} and leaves gold ornaments with {q} until the loan is repaid.', 'Pledge', 'The ornaments are security for the loan.', ['Sale', 'Took the loan for a price.'], ['Hire purchase', 'Saw an option to buy that is not there.'], ['Barter', 'Took the loan for goods given in exchange.']),
  deal('fridge', '{p} has a refrigerator from {co} Stores. {p} pays a monthly hire, and it will be {p}’s own only after the twentieth payment, if {p} goes on.', 'Hire purchase', 'Until the last payment {p} is a hirer and may stop.', ['Sale', 'Thought ownership had already passed.'], ['Pledge', 'Took the monthly hire for a loan repayment.'], ['Bailment', 'Missed the option to buy.']),
  deal('counter', '{p} pays {amt} at the counter of {co} Stores and walks out with a laptop.', 'Sale', 'Ownership passes for a price.', ['Bailment', 'Looked only at the change of possession.'], ['Hire purchase', 'Saw a hiring that is not there.'], ['Barter', 'Took money for goods.']),
  deal('parking', '{p} hands luggage to a cloakroom and will collect it in the evening.', 'Bailment', 'The luggage is delivered for safe keeping and will come back.', ['Pledge', 'Took safe keeping for security.'], ['Sale', 'Thought ownership passes.'], ['Barter', 'Looked for an exchange that is not there.']),
];

export const HIRE_CASES: Scene[] = [
  { id: 'owner', text: '{p} takes a pump from {co} Tools on hire purchase and has paid 8 of 12 instalments. Who owns the pump?', answer: '{co} Tools, until the last instalment', mark: 'until the last', rule: 'In a hire purchase ownership passes only when the last instalment is paid.', wrong: [['{p}, as the pump was delivered', 'Treated a hire purchase as a sale.', 'Delivery gives {p} possession only.'], ['Both, in shares of one-third and two-thirds', 'Split ownership by the instalments paid.', 'Ownership does not pass in parts.'], ['{co} Tools, even after the last instalment', 'Forgot the option to buy.', '{p} becomes the owner on paying the last one.']] },
  { id: 'default', text: '{p} has a pump from {co} Tools on hire purchase, pays 5 of 12 instalments and then stops. What can {co} Tools do?', answer: 'Take the pump back and keep the 5 instalments', mark: 'keep the 5 instalments', rule: '{co} Tools is still the owner, and the instalments paid were hire for the use of the pump.', wrong: [['Only sue for the unpaid instalments', 'Applied the rule for a sale on credit.', 'The owner under a hire purchase may take the goods back.'], ['Take the pump back but refund the 5 instalments', 'Treated the hire as part of a failed price.', 'It was paid for the use of the pump.'], ['Keep the 5 instalments but leave the pump', 'Gave the hirer the pump free of further payment.', 'The pump still belongs to {co} Tools.']] },
  { id: 'return', text: '{p} has a pump from {co} Tools on hire purchase, pays 6 of 12 instalments and returns the pump. Must {p} pay the other 6?', answer: 'No, as a hirer may end the hiring', mark: 'end the hiring', rule: 'A hirer has an option to buy and no duty to buy.', wrong: [['Yes, as {p} agreed to 12 instalments', 'Treated the hirer as a buyer.', 'Only a buyer is bound to pay the whole price.'], ['Yes, unless {co} Tools finds another hirer', 'Added a condition.', 'The hiring ends when the goods go back.'], ['No, and the 6 already paid must be refunded', 'Took hire for an advance.', 'Hire for past use is not refunded.']] },
  { id: 'resale', text: '{p} has a pump from {co} Tools on hire purchase. After 7 of 12 instalments {p} sells it to {q}, who is honest. Does {q} become the owner?', answer: 'No, as {p} had no ownership to pass', mark: 'no ownership to pass', rule: 'A hirer is not a person who has bought or agreed to buy, so {q} gets nothing.', wrong: [['Yes, as {q} bought in good faith', 'Thought good faith cures the defect.', 'The hirer had possession but no title.'], ['Yes, as {p} had possession', 'Took possession for ownership.', 'A hirer holds the goods for the owner.'], ['No, as 7 instalments give {q} only a share', 'Split ownership by the instalments paid.', 'No share passes before the last instalment.']] },
  { id: 'credit-default', text: '{co} Tools sells a pump to {p}, who becomes its owner at once and is to pay in 12 parts. {p} stops after 5. What can {co} Tools do?', answer: 'Sue for the money due, but not take the pump back', mark: 'Sue for the money due', rule: 'This is a sale. The pump belongs to {p}, so the claim is for the price.', wrong: [['Take the pump back and keep what was paid', 'Took every payment by instalments for a hire purchase.', 'Ownership passed at once.'], ['Take the pump back and refund what was paid', 'Thought default undoes the sale.', 'A sale is not undone by late payment.'], ['Nothing, as the pump now belongs to {p}', 'Thought ownership ends the debt.', 'The price is still due.']] },
  { id: 'credit-return', text: '{p} buys a pump from {co} Tools on instalments and becomes its owner at once. After 6 of 12 instalments {p} wants to return it and stop paying. May {p} do so?', answer: 'No, as a buyer is bound to pay the price', mark: 'bound to pay the price', rule: 'Only a hirer may end the deal by returning the goods.', wrong: [['Yes, as half the price is paid', 'Invented a rule.', 'No part payment gives a right to return.'], ['Yes, as goods taken on instalments may be returned', 'Gave a buyer the right of a hirer.', 'This was a sale from the start.'], ['No, as {p} is a hirer until the last instalment', 'Reached the result by the rule for hire purchase.', '{p} is already the owner.']] },
  { id: 'last', text: '{p} has a pump from {co} Tools on hire purchase and pays the last instalment as agreed. What happens?', answer: '{p} becomes the owner of the pump', mark: 'becomes the owner', rule: 'The option to buy is used when the last instalment is paid.', wrong: [['{p} stays a hirer until a sale deed is signed', 'Asked for a fresh contract.', 'The agreement itself passes ownership.'], ['{p} must return the pump', 'Took it for a plain hiring.', 'The agreement gave an option to buy.'], ['{p} has been the owner from the first instalment', 'Dated ownership too early.', 'Until the last instalment {co} Tools was the owner.']] },
  { id: 'fire', text: 'A pump that {p} holds from {co} Tools on hire purchase is destroyed by a fire that {p} could not prevent. The agreement is silent on loss. Who bears the loss of the pump?', answer: '{co} Tools, as it is still the owner', mark: 'still the owner', rule: 'Loss by accident falls on the owner if the hirer took proper care.', wrong: [['{p}, as the pump was with {p}', 'Tied the loss to possession.', 'The hirer holds goods that belong to another.'], ['{p}, as {p} would have become the owner', 'Counted ownership before it came.', 'It passes only with the last instalment.'], ['{co} Tools, as an owner bears every loss', 'Went too far.', 'A careless hirer would have to pay.']] },
];

// ---------------------------------------------------------------- c2: what follows from sale or agreement to sell

export const EFFECTS: Scene[] = [
  { id: 'loss-sale', text: '{p} buys a lathe from {co} Tools and becomes its owner on Monday. It stays in the shop, where an accidental fire destroys it on Tuesday. The contract is silent on risk. Who bears the loss?', answer: '{p}, as ownership had passed', mark: 'ownership had passed', rule: 'Unless otherwise agreed the risk goes with ownership and not with possession.', wrong: [['{co} Tools, as the lathe was in its shop', 'Tied the risk to possession.', 'Risk follows ownership.'], ['{co} Tools, as delivery was not yet made', 'Tied the risk to delivery.', 'Ownership had passed before delivery.'], ['{p}, as a buyer always bears a loss', 'Went too far.', 'Before ownership passes, the loss falls on the seller.']] },
  { id: 'loss-agree', text: '{p} agrees on Monday to buy a lathe that is to become {p}’s on Friday. {p} takes it home on Monday to clean it. An accidental fire destroys it on Tuesday. The contract is silent on risk. Who bears the loss?', answer: 'The seller, as ownership had not passed', mark: 'had not passed', rule: 'Unless otherwise agreed the risk stays with the seller until ownership passes.', wrong: [['{p}, as the lathe was with {p}', 'Tied the risk to possession.', 'Risk follows ownership.'], ['{p}, as the contract was made on Monday', 'Tied the risk to the date of the contract.', 'What counts is when ownership passes.'], ['The seller, as a seller bears every fire loss', 'Went too far.', 'After ownership passes, the loss falls on the buyer.']] },
  { id: 'price-sale', text: '{p} became the owner of a tractor on 1 March and has taken it, but does not pay the price that is due. What can the seller claim?', answer: 'The price, as ownership has passed', mark: 'The price, as', rule: 'After a sale the seller’s claim is for the price of the goods.', wrong: [['The tractor, as it is not paid for', 'Let a seller who has parted with the goods take them back.', 'The tractor belongs to {p}.'], ['Only damages, as {p} broke the contract', 'Applied the rule for an agreement to sell.', 'The price itself can be claimed after a sale.'], ['Nothing, as the tractor has been delivered', 'Thought delivery ends the claim.', 'The price is still due.']] },
  { id: 'refuse-agree', text: '{p} agreed to buy a press that was to become {p}’s on 1 August. On 20 July {p} refuses to go on. No date was fixed for payment. What is the seller’s claim?', answer: 'Damages, as {p} does not yet own the press', mark: 'Damages, as', rule: 'Under an agreement to sell the seller still has the goods and claims damages for the breach.', wrong: [['The price, as {p} made a binding contract', 'Applied the rule for a sale.', 'The price is claimed when ownership has passed.'], ['Nothing, as ownership had not passed', 'Thought only a sale can be broken.', 'An agreement to sell also binds.'], ['The price and the press', 'Gave the seller both.', 'The seller keeps the press and claims damages.']] },
  { id: 'resell', text: '{co} Autos agrees to sell a van to {p}, ownership to pass on Friday. On Wednesday it sells and delivers the van to {q}, who is honest. What can {p} do?', answer: 'Claim damages from {co} Autos', mark: 'Claim damages', rule: 'Before ownership passes the buyer has a right only against the seller.', wrong: [['Take the van back from {q}', 'Gave {p} a right in the van itself.', '{p} was not yet the owner.'], ['Claim the price from {q}', 'Made a claim against a person with whom {p} has no contract.', '{q} owes {p} nothing.'], ['Nothing, as ownership had not passed', 'Thought an agreement to sell does not bind.', '{co} Autos broke its promise to {p}.']] },
  { id: 'becomes', text: '{p} agrees to buy a car if a bank approves a loan by June. The bank approves it in May. What happens to the agreement?', answer: 'It becomes a sale without a fresh contract', mark: 'becomes a sale', rule: 'Section 4(4): an agreement to sell becomes a sale when the time elapses or the condition is fulfilled.', wrong: [['It ends, and a sale deed must be signed', 'Asked for a fresh contract.', 'None is needed.'], ['It stays an agreement until the car is delivered', 'Tied the change to delivery.', 'The condition is what mattered.'], ['It stays an agreement until the price is paid', 'Tied the change to payment.', 'Payment was not the condition.']] },
  { id: 'insolvent', text: '{co} Tools sold a drill to {p}, who paid and became its owner but had not yet collected it. {co} Tools then became insolvent. What can {p} claim from the official receiver?', answer: 'The drill, as {p} owns it', mark: 'The drill, as', rule: 'After a sale the goods belong to the buyer and not to the insolvent seller.', wrong: [['Only a share of the money, as other creditors get', 'Applied the rule for an agreement to sell.', '{p} is the owner and not a mere creditor.'], ['Nothing, as the drill was not collected', 'Tied ownership to possession.', 'Ownership had already passed.'], ['Twice the price, as compensation', 'Invented a remedy.', '{p} can claim the drill itself.']] },
  { id: 'insolvent-agree', text: '{p} paid {amt} in advance for a drill that was to become {p}’s next month. The seller, {co} Tools, becomes insolvent today. What can {p} claim?', answer: 'A share of the money with other creditors', mark: 'A share of the money', rule: 'Under an agreement to sell the goods still belong to the seller, so the buyer is only a creditor.', wrong: [['The drill, as {p} has paid for it', 'Took payment for ownership.', 'Ownership was to pass next month.'], ['The whole advance before other creditors', 'Gave {p} a first claim.', '{p} ranks with the other creditors.'], ['Nothing, as the risk was on {p}', 'Mixed up risk and a claim for money.', '{p} may prove for the money paid.']] },
];

export const TWO_FORMS: Stmt[] = [
  T('pass', 'In a sale the property in the goods passes under the contract itself.', 'Section 4(3) says so.', 'Mixed up a sale and an agreement to sell.'),
  F('pass', 'In an agreement to sell the buyer is the owner from the date of the agreement.', 'Ownership passes later, at the time agreed or on the condition.', 'Mixed up a sale and an agreement to sell.'),
  T('risk', 'Unless agreed otherwise, the risk of loss goes with ownership.', 'Section 26 says so, whoever holds the goods.', 'Tied the risk to possession.'),
  F('risk', 'The person who holds the goods bears an accidental loss, whoever the owner is.', 'Unless agreed otherwise the owner bears it.', 'Tied the risk to possession.'),
  T('turn', 'An agreement to sell becomes a sale when its condition is fulfilled.', 'Section 4(4) says so.', 'Asked for a fresh contract.'),
  F('turn', 'An agreement to sell becomes a sale only when a fresh contract is signed.', 'It becomes a sale when the time comes or the condition is met.', 'Asked for a fresh contract.'),
  T('kind', 'A contract of sale covers both a sale and an agreement to sell.', 'Section 4 uses the term for both.', 'Left the agreement to sell outside.'),
  F('kind', 'An agreement to sell is not a contract of sale.', 'It is one of the two forms of a contract of sale.', 'Left the agreement to sell outside.'),
  T('rem', 'After a sale the buyer’s right in the goods is good against everyone.', 'The buyer is now the owner.', 'Limited an owner to a claim against the seller.'),
  F('rem', 'Under an agreement to sell the buyer already has a right in the goods against everyone.', 'Until ownership passes the buyer has a claim against the seller only.', 'Gave the buyer an owner’s right too early.'),
  T('executed', 'A sale is an executed contract, and an agreement to sell is an executory one.', 'In an agreement to sell the transfer of ownership is still to come.', 'Mixed up executed and executory.'),
  T('suit', 'After a sale an unpaid seller can sue for the price.', 'The goods belong to the buyer, so the price is due.', 'Limited the seller to damages after a sale.'),
  F('suit', 'When a buyer breaks an agreement to sell, the seller’s usual claim is for the full price.', 'The usual claim is for damages, as the seller still owns the goods.', 'Allowed the price before ownership passes.'),
];

export const GOODS_FACTS: Stmt[] = [
  T('movable', 'Goods means movable property other than actionable claims and money.', 'Section 2(7) says so.', 'Forgot what the definition leaves out.'),
  F('movable', 'Money in circulation is goods, as it can be moved.', 'Section 2(7) leaves money out.', 'Forgot what the definition leaves out.'),
  T('shares', 'Stock and shares are goods.', 'Section 2(7) names them.', 'Asked for things that can be touched.'),
  F('shares', 'Shares are not goods, as they cannot be touched.', 'Section 2(7) includes stock and shares.', 'Asked for things that can be touched.'),
  T('crops', 'Growing crops agreed to be cut before sale or under the contract are goods.', 'Section 2(7) includes them.', 'Treated crops as land.'),
  F('crops', 'Trees sold to be cut and taken away by the buyer are land and not goods.', 'They are to be severed under the contract, so they are goods.', 'Treated crops as land.'),
  T('specific', 'Goods picked out when the contract is made are specific goods.', 'Section 2(14) says so.', 'Mixed up specific and ascertained goods.'),
  F('specific', 'Goods picked out from the stock after the contract are specific goods.', 'They are ascertained goods.', 'Mixed up specific and ascertained goods.'),
  T('future', 'A seller who claims to sell future goods today makes only an agreement to sell.', 'Section 6(3) says so.', 'Let ownership pass in goods that do not yet exist.'),
  F('future', 'Ownership of future goods passes when the contract is signed.', 'It cannot pass in goods the seller does not yet have.', 'Let ownership pass in goods that do not yet exist.'),
];

export const PRICE_FACTS: Stmt[] = [
  T('silent', 'If nothing fixes the price, the buyer pays a reasonable price.', 'Section 9(2) says so.', 'Let silence on price end the contract.'),
  F('silent', 'A contract of sale that is silent on price is void.', 'The buyer pays a reasonable price.', 'Let silence on price end the contract.'),
  T('course', 'The price may be settled by the course of dealing between the parties.', 'Section 9(1) allows this.', 'Asked for the price in the contract itself.'),
  F('course', 'The price must always be written in the contract.', 'It may be fixed later in an agreed manner or by the course of dealing.', 'Asked for the price in the contract itself.'),
  T('valuer', 'If a third party who is to fix the price does not do so, the agreement is avoided.', 'Section 10(1) says so.', 'Kept the contract alive without its price.'),
  F('valuer', 'If the chosen valuer does not act, the seller may fix the price.', 'The agreement is avoided.', 'Kept the contract alive without its price.'),
  T('used', 'A buyer who has taken and used goods before the valuation failed pays a reasonable price for them.', 'The proviso to Section 10(1) says so.', 'Let the buyer keep goods free.'),
  F('used', 'A buyer who has used part of the goods owes nothing if the valuation fails.', 'A reasonable price is due for the goods taken and used.', 'Let the buyer keep goods free.'),
  T('money', 'Price means consideration in money.', 'Section 2(10) says so.', 'Took goods for a price.'),
  F('fault', 'If the seller stops the valuer from acting, the buyer has no remedy.', 'Section 10(2): the party in fault is liable in damages.', 'Let the party in fault go free.'),
];

export const PERISH_FACTS: Stmt[] = [
  T('before', 'A contract for specific goods is void if they had perished before it was made and the seller did not know.', 'Section 7 says so.', 'Kept a contract for goods that no longer existed.'),
  F('before', 'If specific goods had perished before the contract, an unaware seller must supply others.', 'Section 7 makes the contract void.', 'Kept a contract for goods that no longer existed.'),
  T('after', 'An agreement to sell specific goods is avoided if they perish without fault before the risk passes.', 'Section 8 says so.', 'Kept the seller bound after a blameless loss.'),
  F('after', 'If specific goods perish without fault before the risk passes, the buyer must still pay.', 'Section 8 avoids the agreement.', 'Put the loss on the buyer too early.'),
  T('any', 'Sections 7 and 8 protect a seller of specific goods only.', 'Other goods of the same kind can still be supplied.', 'Stretched the sections to goods of any kind.'),
  F('any', 'A seller of “100 bags of sugar” is excused if the seller’s stock burns down.', 'The goods are unascertained, so the seller must get other sugar.', 'Stretched the sections to goods of any kind.'),
  T('fault', 'A seller whose carelessness destroyed the goods is not excused by Section 8.', 'The section covers loss without fault of either party.', 'Forgot the condition about fault.'),
  F('fault', 'Section 8 excuses a seller even if the seller caused the loss.', 'It covers only a loss without fault.', 'Forgot the condition about fault.'),
  T('risk', 'If the specific goods perish after ownership and risk have passed, the buyer must pay.', 'The buyer already bears the risk.', 'Freed a buyer who already owned the goods.'),
  F('risk', 'A buyer who already owns the goods is freed if they perish before delivery.', 'The risk had passed with ownership.', 'Freed a buyer who already owned the goods.'),
];

// ---------------------------------------------------------------- c8: document of title or not

export const PAPERS: Scene[] = [
  { id: 'rr', text: '{p} holds a railway receipt for 50 bales of cotton sent by train. Is it a document of title?', answer: 'Yes, as its holder can claim the goods', mark: 'can claim the goods', rule: 'Section 2(4) names a railway receipt.', wrong: [['No, as it only shows that freight was paid', 'Took it for a receipt for money.', 'It gives control of the goods.'], ['No, as the cotton is still on the train', 'Asked for possession of the goods.', 'The document stands for goods in transit.'], ['Yes, as every receipt is one', 'Went too far.', 'A receipt for money paid is not one.']] },
  { id: 'bl', text: '{p} holds a bill of lading for goods on a ship. Is it a document of title?', answer: 'Yes, as it gives control of goods on board', mark: 'control of goods on board', rule: 'Section 2(4) names a bill of lading.', wrong: [['No, as it is only a contract with the ship', 'Saw only one use of the paper.', 'It also stands for the goods.'], ['No, as the goods are at sea', 'Asked for possession of the goods.', 'The document stands for the goods.'], ['Yes, as any paper about a ship is one', 'Went too far.', 'A ticket or an insurance policy is not one.']] },
  { id: 'cash-memo', text: '{p} holds a cash memo from {co} Stores for a mixer already taken home. Is it a document of title?', answer: 'No, as it only proves payment', mark: 'only proves payment', rule: 'A document of title is used in business as proof of control of goods held by somebody else.', wrong: [['Yes, as it names the goods', 'Looked at the words and not at the use.', 'Naming goods does not give control of them.'], ['Yes, as {p} is the owner of the mixer', 'Took proof of a purchase for control of goods.', 'Nobody holds goods against this paper.'], ['No, as a mixer is not goods', 'Got the meaning of goods wrong.', 'A mixer is goods.']] },
  { id: 'warehouse', text: 'A warehouse keeper gives {p} a certificate that 200 bags of sugar are held to the order of {p}. Is it a document of title?', answer: 'Yes, as the bags are held to the order of {p}', mark: 'held to the order', rule: 'Section 2(4) names a warehouse keeper’s certificate.', wrong: [['No, as {p} does not have the bags', 'Asked for possession of the goods.', 'The certificate stands for them.'], ['No, as only a carrier can issue one', 'Limited the list to carriers.', 'The section names warehouse keepers and wharfingers too.'], ['Yes, as sugar is sold by weight', 'Reached the result by a wrong rule.', 'The kind of goods does not matter.']] },
  { id: 'share', text: '{p} holds a share certificate of {co} Limited. Is it a document of title to goods?', answer: 'No, as it is proof of title but not a paper used to transfer goods', mark: 'not a paper used to transfer', rule: 'A share certificate shows who owns shares. Handing it over does not pass control of goods.', wrong: [['Yes, as shares are goods', 'Stopped at the meaning of goods.', 'The paper must itself give control of the goods.'], ['Yes, as it names the owner', 'Took proof of ownership for control of goods.', 'A document of title lets its holder deal with goods.'], ['No, as shares are not goods', 'Got the meaning of goods wrong.', 'Section 2(7) includes shares.']] },
  { id: 'dock', text: '{p} holds a dock warrant for goods landed at a port. Is it a document of title?', answer: 'Yes, as the dock gives the goods against it', mark: 'gives the goods against it', rule: 'Section 2(4) names a dock warrant.', wrong: [['No, as the goods have not cleared the port', 'Asked for possession of the goods.', 'The warrant stands for them.'], ['No, as a warrant is an order of a court', 'Mixed up two meanings of the word.', 'A dock warrant is a commercial paper.'], ['Yes, as {p} has paid the dock charges', 'Reached the result by a wrong rule.', 'Payment of charges is not the test.']] },
  { id: 'order', text: '{p} holds a delivery order by which {co} Traders tells its godown to give {p} 40 bags of rice. Is it a document of title?', answer: 'Yes, as it is an order to deliver goods', mark: 'an order to deliver goods', rule: 'Section 2(4) names a warrant or order for the delivery of goods.', wrong: [['No, as the godown may refuse it', 'Thought about a breach and not about the paper.', 'An order for delivery is on the list.'], ['No, as {p} has not signed it', 'Asked for the holder’s signature.', 'The seller gives the order.'], ['Yes, as any order in business is one', 'Went too far.', 'An order placed to buy goods is not one.']] },
  { id: 'quote', text: '{p} holds a quotation from {co} Traders for 40 bags of rice. Is it a document of title?', answer: 'No, as it is only an offer of a price', mark: 'only an offer of a price', rule: 'A quotation gives no control of any goods.', wrong: [['Yes, as it names the goods and the price', 'Looked at the words and not at the use.', 'No goods are held against it.'], ['Yes, as {co} Traders has signed it', 'Took a signature for a title.', 'The paper must give control of goods.'], ['No, as only a government office can issue one', 'Reached the result by a rule that does not exist.', 'Carriers and warehouse keepers issue them.']] },
];

// ---------------------------------------------------------------- c6: working out the price

const PAY_ASK = 'How much is payable?';

const priceAmount = custom(
  'mcq-price-amount',
  'c6',
  'easy',
  (rng) => {
    const v = pickVars(rng);
    const qty = rng.step(20, 90, 10);
    const list = rng.step(2000, 6000, 500);
    const off = rng.pick([100, 200]);
    const early = list - rng.pick([300, 400, 500]);
    const say = (n: number) => formatRupees(n);
    const answer = qty * (list - off);
    return {
      prompt: {
        text: `${v.co} Traders agrees to sell ${v.p} ${qty} quintals of gram at the market rate on the day of delivery, less ${say(off)} a quintal. The rate was ${say(early)} a quintal on the day of the contract and is ${say(list)} on the day of delivery.\n\n${PAY_ASK}`,
      },
      hints: ['Section 9(1): follow the manner that the contract fixes.', 'Which day’s rate does the contract name?'],
      working: [
        { title: 'Rate under the contract', text: `${say(list)} - ${say(off)} = ${say(list - off)}` },
        { title: 'Quantity × rate', text: `${qty} × ${say(list - off)} = ${say(answer)}` },
      ],
      explanation: `The price is fixed in the manner agreed: ${say(answer)}.`,
      correct: say(answer),
      errors: [
        err(say(qty * (early - off)), 'Used the rate on the day of the contract.', 'The contract names the rate on the day of delivery.', true),
        err(say(qty * list), 'Left out the agreed deduction.', 'A fixed sum comes off the rate for each quintal.'),
        err(say(qty * (list + off)), 'Added the deduction.', 'The contract says less, so the sum comes off the rate.'),
      ],
    };
  },
  (q) => {
    const [qty, off, , list] = numbersIn(q.prompt.text);
    return q.prompt.text.endsWith(PAY_ASK) && qty !== undefined && off !== undefined && list !== undefined ? formatRupees(qty * (list - off)) : undefined;
  },
);

export const sceneTemplates = [
  // Easy
  { ...scenes('mcq-contract-of-sale', 'c1', 'easy', 'Is this a contract of sale of goods?', IS_SALE_CASES, ['Look for goods, a transfer of ownership and a price in money.']), version: 3 },
  { ...scenes('mcq-name-the-deal', 'c5', 'easy', 'What is this transaction?', DEALS, ['Does ownership pass, and if so when and for what?']), version: 2 },
  priceAmount,
  // Medium
  { ...scenes('mcq-hire', 'c5', 'medium', 'Choose the right answer.', HIRE_CASES, ['A hirer is not the owner before the last instalment; a buyer may be.']), version: 2 },
  scenes('mcq-sale-effects', 'c2', 'medium', 'Choose the right answer.', EFFECTS, ['First decide whether ownership had passed.']),
  scenes('mcq-document-of-title', 'c8', 'medium', 'Choose the right answer.', PAPERS, ['Can the holder of the paper get or pass on the goods with it?']),
  asMcq(numValuationTemplate, { id: 'L11.mcq-valuation-amount', difficulty: 'medium', version: 1 }),
  // Complex
  { ...judge3('mcq-sale-three', 'c2', 'complex', 'a sale and an agreement to sell', TWO_FORMS, ['Everything turns on when ownership passes.', ONE_BY_ONE]), version: 2 },
  judge3('mcq-goods-three', 'c3', 'complex', 'goods and their kinds', GOODS_FACTS, ['Section 2(7) and Section 6 hold these rules.', ONE_BY_ONE]),
  judge3('mcq-price-three', 'c6', 'complex', 'the price', PRICE_FACTS, ['Sections 9 and 10 hold these rules.', ONE_BY_ONE]),
  judge3('mcq-perish-three', 'c7', 'complex', 'goods that perish', PERISH_FACTS, ['Specific goods? Before or after the contract? Anyone at fault?', ONE_BY_ONE]),
];
