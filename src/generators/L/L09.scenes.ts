/** L09 scene and statement banks: bailment or not, the duties of bailor and bailee, pledge, pledge by non-owners, and the pawnee's rights. */
import { rich, table } from '@/content/rich';
import { formatRupees } from '@/engine/math/money';
import { F, T, classScene, err, lawKit, numbersIn, pickVars, type Scene, type Stmt } from './L21.kit';
import { ACT, TOPIC, WHOLE } from './L09.shared';

const { scenes, which, judge3, custom } = lawKit(TOPIC, ACT);
const ONE_BY_ONE = 'Judge each statement on its own before you look at the options.';

// ---------------------------------------------------------------- c1: is it a bailment?

export const BAILED: Scene[] = [
  { id: 'watch', text: '{p} leaves a watch with {q}, a repairer, to be collected on Friday.', answer: 'Yes, as goods are to come back when the purpose is over', mark: 'to come back', rule: 'Section 148 needs delivery of goods, a purpose, and a contract for return or disposal as directed. All three are here.', wrong: [['No, as {p} still owns the watch', 'Thought ownership must pass.', 'Only possession passes in a bailment.'], ['No, as the watch is given for work and not for keeping', 'Limited bailment to storage.', 'Any purpose will do, repair included.'], ['Yes, as {q} becomes the owner until Friday', 'Reached the result for a wrong reason.', 'A bailee never becomes the owner.']] },
  { id: 'locker', text: '{p} keeps jewels in a locker at {co} Bank. {p} alone keeps the key and tells the bank nothing about the contents.', answer: 'No, as possession stays with {p}', mark: 'possession stays', rule: 'The bank guards the room. It is never given possession of the jewels.', wrong: [['Yes, as the jewels are in the bank', 'Took the place of keeping for delivery.', 'Possession must pass to the bailee.'], ['Yes, as rent is paid for the locker', 'Took rent for a bailee’s reward.', 'Payment does not make up for the missing delivery.'], ['No, as a bank can never be a bailee', 'Went too far.', 'A bank that takes a sealed box into its own keeping is a bailee.']] },
  { id: 'deposit', text: '{p} pays {amt} in notes into a savings account at {co} Bank.', answer: 'No, as the bank owes an equal sum and not the same notes', mark: 'an equal sum', rule: 'The relation is that of debtor and creditor.', wrong: [['Yes, as the money must be returned', 'Took repayment of a sum for the return of goods.', 'The very same notes never come back.'], ['Yes, as the bank keeps the notes safe', 'Looked at safe keeping.', 'The bank may use the notes as its own.'], ['No, as interest is paid on the account', 'Tied the result to the interest.', 'An account without interest would be no bailment either.']] },
  { id: 'shop', text: '{p} lets a shop to {q} for three years at a monthly rent.', answer: 'No, as a shop is not goods', mark: 'not goods', rule: 'Section 148 is about goods, that is, movable things.', wrong: [['Yes, as the shop will be given back', 'Stopped at the return of the property.', 'Land and buildings cannot be bailed.'], ['Yes, as {q} pays for its use', 'Reasoned from the hire of goods.', 'Rent for a shop is not hire of goods.'], ['No, as three years is too long', 'Looked at the length of time.', 'Goods may be bailed for any time.']] },
  { id: 'tailor', text: '{p} gives cloth to {q}, a tailor, to be made into a suit.', answer: 'Yes, though the cloth comes back as a suit', mark: 'comes back as a suit', rule: 'The goods may be returned in a changed form if that is what the bailor directed.', wrong: [['No, as the same cloth is not returned', 'Thought goods must come back unchanged.', 'Disposal as directed is enough.'], ['No, as {q} is paid for the work', 'Thought a paid job cannot be a bailment.', 'A bailment may be for reward.'], ['Yes, as {p} has sold the cloth to {q}', 'Mixed up bailment with sale.', 'A sale passes ownership and nothing is returned.']] },
  { id: 'sale', text: '{p} sells a bicycle to {q} for cash and hands it over.', answer: 'No, as nothing is to be returned', mark: 'nothing is to be returned', rule: 'In a sale ownership passes and the goods do not come back.', wrong: [['Yes, as goods were delivered', 'Stopped at delivery.', 'A contract for return or disposal is also needed.'], ['Yes, as both sides gained', 'Took mutual benefit for the test.', 'The test is delivery for a purpose with return.'], ['No, as cash was paid at once', 'Tied the result to the time of payment.', 'A sale on credit is no bailment either.']] },
  { id: 'neighbour', text: '{p} asks {q}, a neighbour, to keep a motorcycle for a week. {q} agrees and charges nothing.', answer: 'Yes, as a bailment needs no reward', mark: 'needs no reward', rule: 'Goods were delivered for safe keeping and must be returned. A bailment may be free.', wrong: [['No, as {q} is paid nothing', 'Thought a bailment needs payment.', 'A bailment may be gratuitous.'], ['No, as nothing was signed', 'Thought writing is needed.', 'The contract may be oral or implied.'], ['Yes, as {q} may ride it freely', 'Read a right of use into safe keeping.', 'The goods may be used only as agreed.']] },
  { id: 'employee', text: '{p}, who works in the shop of {q}, uses the shop’s weighing machine all day under the eye of {q}.', answer: 'No, as {p} has custody and not possession', mark: 'custody and not possession', rule: 'An employee holds the employer’s goods under the employer’s control.', wrong: [['Yes, as the machine is in the hands of {p}', 'Took custody for possession.', 'The employer never gives up possession.'], ['Yes, as {p} must leave it there at night', 'Took leaving the goods for return by a bailee.', 'There was no delivery to begin with.'], ['No, as {p} receives a salary', 'Tied the result to pay.', 'A paid person can be a bailee if possession is given.']] },
];

export const MEANING: Stmt[] = [
  T('possession', 'A bailment passes possession of the goods but not ownership.', 'The bailor stays the owner.', 'Thought ownership passes to the bailee.'),
  F('possession', 'A bailment makes the bailee the owner until the goods are returned.', 'Only possession passes.', 'Thought ownership passes to the bailee.'),
  T('goods', 'Only movable goods can be bailed.', 'Section 148 speaks of the delivery of goods.', 'Thought land can be bailed.'),
  F('goods', 'A house let to a tenant is bailed to the tenant.', 'A house is not goods.', 'Thought land can be bailed.'),
  T('keys', 'Handing over the keys of a store can be delivery of the goods in it.', 'Section 149 accepts any act that puts the goods in the bailee’s possession.', 'Asked for delivery from hand to hand.'),
  F('keys', 'Goods can be delivered to a bailee only from hand to hand.', 'Section 149 accepts any act that gives possession.', 'Asked for delivery from hand to hand.'),
  T('free', 'A bailment may be free of charge.', 'No reward is needed on either side.', 'Thought a bailment must be paid for.'),
  F('free', 'A bailment is void unless the bailee is paid.', 'A gratuitous bailment is valid.', 'Thought a bailment must be paid for.'),
  T('names', 'The person who delivers the goods is the bailor.', 'The person who receives them is the bailee.', 'Swapped the two names.'),
  F('names', 'The person who delivers the goods is the bailee.', 'That person is the bailor.', 'Swapped the two names.'),
  F('purpose', 'A bailment ends in a sale when its purpose is over.', 'The goods are then returned or disposed of as the bailor directs.', 'Forgot that the goods come back.'),
];

// ---------------------------------------------------------------- c2: the bailor

export const FAULTS: Scene[] = [
  { id: 'free-known', text: '{p} lends a ladder to {q} free of charge. {p} knows that a rung is cracked and says nothing. {q} falls and is hurt.', answer: 'Liable, as a known fault was not disclosed', mark: 'known fault was not disclosed', rule: 'Section 150: a bailor must disclose known faults that expose the bailee to extraordinary risk.', wrong: [['Not liable, as the ladder was lent free', 'Thought a free loan carries no duty.', 'A free lender must still disclose known faults.'], ['Not liable, as {q} should have looked', 'Put the duty on the bailee.', 'The person who knew of the crack had to speak.'], ['Liable, as every lender answers for every fault', 'Stretched the rule for hire to a free loan.', 'A free lender answers only for known faults.']] },
  { id: 'free-unknown', text: '{p} lends a ladder to {q} free of charge. A rung has a hidden crack that {p} does not know of. {q} falls and is hurt.', answer: 'Not liable, as {p} did not know of the fault', mark: 'did not know', rule: 'In a free loan the bailor answers only for faults known to the bailor.', wrong: [['Liable, as the ladder was faulty', 'Applied the rule for goods let for hire.', 'Knowledge matters in a free loan.'], ['Liable, as {q} was hurt', 'Looked at the harm alone.', 'The harm must come from a breach of duty.'], ['Not liable, as a lender never answers for faults', 'Went too far.', 'A known fault must be disclosed.']] },
  { id: 'hire-unknown', text: '{co} Hire lets out a ladder to {q} for a daily charge. Neither knows that a rung has a hidden crack. {q} falls and is hurt.', answer: 'Liable, as the ladder was let for hire', mark: 'let for hire', rule: 'Section 150: a bailor for hire answers for faults whether or not aware of them.', wrong: [['Not liable, as the firm did not know', 'Applied the rule for free loans.', 'Knowledge does not matter in a hire.'], ['Not liable, as the fault was hidden', 'Treated a hidden fault as nobody’s concern.', 'The Act places this risk on the bailor for hire.'], ['Liable, as the firm must have known', 'Invented a fact.', 'The firm did not know, and is liable all the same.']] },
  { id: 'free-told', text: '{p} lends a car to {q} free of charge and says, “The brakes are weak; get them checked first.” {q} drives off at once and crashes.', answer: 'Not liable, as the fault was disclosed', mark: 'was disclosed', rule: 'The bailor did what Section 150 asks: the known fault was made known.', wrong: [['Liable, as {p} knew of the fault', 'Stopped at knowledge.', 'The duty is to disclose, and {p} did.'], ['Liable, as the car was not safe', 'Asked for safe goods in a free loan.', 'The bailor had only to disclose the fault.'], ['Not liable, as a free lender owes no duty', 'Gave a wrong reason.', 'Silence would have made {p} liable.']] },
  { id: 'dangerous', text: '{p} hands a box to {q} for safe keeping and does not say that it holds chemicals that catch fire. The box burns the goods of {q}.', answer: 'Liable, as a hidden danger was not disclosed', mark: 'hidden danger', rule: 'Section 150: the bailor must disclose what exposes the bailee to extraordinary risk.', wrong: [['Not liable, as {q} agreed to keep the box', 'Took agreement to keep for acceptance of the danger.', '{q} was not told of the risk.'], ['Not liable, as {q} did not ask', 'Put the duty on the bailee.', 'The bailor knew and had to speak.'], ['Liable, as a bailor answers for all fires', 'Went too far.', 'The liability comes from not disclosing the danger.']] },
  { id: 'hire-known', text: '{co} Hire knows that a pump leaks but lets it out for a weekly charge without a word. The leak spoils the grain of {q}.', answer: 'Liable, as a hire firm answers for faults', mark: 'answers for faults', rule: 'A bailor for hire answers for faults, known or not.', wrong: [['Not liable, as pumps often leak', 'Excused a common fault.', 'A common fault is still a fault.'], ['Not liable, as {q} used the pump', 'Blamed the person who used the goods as agreed.', 'Proper use by the bailee is no defence.'], ['Liable, as {q} did not inspect it', 'Turned a point against {q} into a reason for the result.', 'It is the fault in hired goods that makes the bailor liable.']] },
  { id: 'title', text: '{p} hands {q} a camera for repair. The camera belongs to {r}, who takes it from {q} and claims damages. {q} suffers a loss.', answer: 'Liable, as {p} had no right to bail the camera', mark: 'no right to bail', rule: 'Section 164: the bailor answers for loss caused because the bailor was not entitled to bail the goods.', wrong: [['Not liable, as {r} is the true owner', 'Looked at the owner and not at the bailor.', 'The loss of {q} comes from the act of {p}.'], ['Not liable, as {q} should ask for proof', 'Put the duty on the bailee.', 'A bailee may take the bailor at the bailor’s word.'], ['Liable, as every repair is at the bailor’s risk', 'Gave a wrong reason.', 'The reason is the want of a right to bail.']] },
  { id: 'hire-warned', text: '{co} Hire lets out a sound drill to {q} for a daily charge. {q} drops it from a roof and is hurt when it breaks.', answer: 'Not liable, as there was no fault in the drill', mark: 'no fault in the drill', rule: 'A bailor for hire answers for faults in the goods, not for how the bailee handles them.', wrong: [['Liable, as the drill was let for hire', 'Made the bailor an insurer.', 'There must be a fault in the goods.'], ['Liable, as {q} was hurt while using it', 'Looked at the harm alone.', 'The harm came from dropping the drill.'], ['Not liable, as the firm did not know', 'Gave a wrong reason.', 'Knowledge does not matter in a hire; here there was no fault.']] },
];

export const BAILOR_DUTY: Stmt[] = [
  T('known', 'A bailor must tell the bailee of known faults that make the goods dangerous to use.', 'Section 150 places this duty on every bailor.', 'Thought a lender may keep silent.'),
  F('known', 'A person who lends goods free need not mention a known fault.', 'The duty to disclose known faults covers free loans too.', 'Thought a lender may keep silent.'),
  T('hire', 'A bailor for hire answers for faults even if they were not known.', 'Section 150 makes knowledge irrelevant in a hire.', 'Asked for knowledge in a hire.'),
  F('hire', 'A bailor for hire is liable only for faults that were known.', 'Knowledge does not matter when goods are let for hire.', 'Asked for knowledge in a hire.'),
  T('increase', 'A calf born to a cow while it is bailed belongs to the bailor.', 'Section 163: the increase goes to the bailor unless otherwise agreed.', 'Gave the increase to the bailee.'),
  F('increase', 'A calf born to a cow while it is bailed belongs to the bailee.', 'It goes to the bailor unless otherwise agreed.', 'Gave the increase to the bailee.'),
  T('title', 'A bailor answers for loss caused by having no right to bail the goods.', 'Section 164 says so.', 'Left the bailee to bear a defect in title.'),
  F('title', 'A bailee must bear the loss when the bailor had no right to bail the goods.', 'The bailor answers for it under Section 164.', 'Left the bailee to bear a defect in title.'),
  T('expense', 'A bailor must repay the necessary expenses of a person who keeps goods free of charge.', 'Section 158 says so.', 'Made a free bailee pay for the favour.'),
  F('expense', 'A person who keeps a cow free of charge must also bear the cost of its feed.', 'The bailor repays necessary expenses.', 'Made a free bailee pay for the favour.'),
];

// ---------------------------------------------------------------- c3: the bailee

const CARE = 'Taking reasonable care';
const USE = 'Keeping to the agreed use';
const MIX = 'Keeping the goods separate';
const BACK = 'Returning the goods on time';
const TELL = 'Disclosing known faults';
const duty = classScene({
  [CARE]: 'This duty is to look after the goods as a person of ordinary prudence would.',
  [USE]: 'This duty is broken by a use the bailor did not allow.',
  [MIX]: 'This duty is broken by putting the goods together with the bailee’s own.',
  [BACK]: 'This duty is broken by holding the goods after the time agreed.',
  [TELL]: 'This is a duty of the bailor.',
});

export const DUTIES: Scene[] = [
  duty('rain', '{q} stores the sofa of {p} in an open shed. Rain ruins it.', CARE, 'A person of ordinary prudence would have covered the sofa.', [USE, 'Took bad storage for a wrong use.'], [BACK, 'Thought of the return and not of the storage.'], [TELL, 'Gave the bailee a duty of the bailor.']),
  duty('trip', '{p} lends {q} a car for a drive to the next town. {q} takes it to a hill station.', USE, 'The car was lent for one drive and used for another.', [CARE, 'Looked for carelessness where there may be none.'], [BACK, 'Took a longer drive for a late return.'], [MIX, 'Picked a duty that the facts do not touch.']),
  duty('wheat', '{p} leaves 20 bags of wheat with {q}, who empties them into a bin holding {q}’s own wheat.', MIX, 'The wheat of the two can no longer be told apart.', [USE, 'Took mixing for a use of the goods.'], [CARE, 'Named the general duty although a special one fits.'], [BACK, 'Thought of the return.']),
  duty('june', '{q} hires a pump until 31 May and still has it on 20 June.', BACK, 'Section 160 asks for return when the time is over, without a demand.', [USE, 'Took keeping too long for a wrong use.'], [CARE, 'Looked for damage.'], [TELL, 'Gave the bailee a duty of the bailor.']),
  duty('necklace', '{p} leaves a necklace with {q} for safe keeping. {q} wears it to a wedding.', USE, 'It was left to be kept and not to be worn.', [CARE, 'Thought of the risk of loss.'], [MIX, 'Picked a duty that the facts do not touch.'], [BACK, 'Took wearing it for keeping it too long.']),
  duty('unlocked', '{q}, a garage owner, leaves the motorcycle of {p} on the road at night with the key in it. It is stolen.', CARE, 'No prudent person would leave a motorcycle like that.', [USE, 'Took carelessness for a wrong use.'], [BACK, 'Looked at the result and not at the cause.'], [MIX, 'Picked a duty that the facts do not touch.']),
  duty('cotton', '{p} leaves cotton bales with {q}, who stacks them among {q}’s own unmarked bales of the same kind.', MIX, 'The bales of {p} must be kept apart.', [CARE, 'Named the general duty although a special one fits.'], [BACK, 'Thought of the return.'], [TELL, 'Gave the bailee a duty of the bailor.']),
  duty('repair-done', 'The repair is over and the agreed date has passed, but {q} keeps the scooter of {p}, who has offered to pay, to show it to customers.', BACK, 'The purpose is over and the charge is offered, so the scooter must go back.', [CARE, 'Looked for damage.'], [TELL, 'Gave the bailee a duty of the bailor.'], [MIX, 'Picked a duty that the facts do not touch.']),
];

export const LOSSES: Scene[] = [
  { id: 'careful', text: '{q} stores the goods of {p} in a sound, guarded godown. Lightning destroys the godown.', answer: '{p}, as {q} took due care', mark: 'took due care', rule: 'Section 152: a bailee who took the care that Section 151 asks for is not responsible for the loss.', wrong: [['{q}, as the goods were in the godown of {q}', 'Made the bailee an insurer.', 'A careful bailee does not answer for an accident.'], ['{q}, as a bailee must return the goods', 'Forgot the rule on loss without fault.', 'Return is excused when careful keeping could not save the goods.'], ['{p}, as a bailee never pays for loss', 'Went too far.', 'A careless bailee does pay.']] },
  { id: 'careless', text: '{q} leaves the cloth of {p} under a leaking roof, as {q} does with {q}’s own cloth. The cloth rots.', answer: '{q}, as a prudent person would have moved it', mark: 'a prudent person', rule: 'Section 151: the test is the care of a person of ordinary prudence and not the habits of this bailee.', wrong: [['{p}, as {q} treated all cloth alike', 'Took the bailee’s own habits as the test.', 'The standard is that of a prudent person.'], ['{p}, as rain is an act of nature', 'Blamed nature.', 'The leak was known and could be avoided.'], ['{q}, as a bailee answers for every loss', 'Went too far.', 'A careful bailee does not answer for an accident.']] },
  { id: 'other-use', text: '{p} lends {q} a car for use in the city. {q} drives it to another state, where a lorry hits it while it is properly parked.', answer: '{q}, as the car was put to a use not allowed', mark: 'a use not allowed', rule: 'Section 154: the bailee must make good damage arising during an unauthorised use, even without carelessness.', wrong: [['{p}, as {q} was not careless', 'Looked for carelessness.', 'None is needed after an unauthorised use.'], ['{p}, as the lorry driver was at fault', 'Looked only at who caused the damage.', 'Between bailor and bailee, the wrong use decides.'], ['{q}, as a borrower always bears damage', 'Went too far.', 'With the agreed use and due care {q} would not have been liable.']] },
  { id: 'late', text: '{q} hires a pump from {p} until 31 May and keeps it. On 12 June a flood carries it away, though {q} stored it well.', answer: '{q}, as the time for return had passed', mark: 'time for return', rule: 'Section 161: after a default in returning them, the goods are at the bailee’s risk.', wrong: [['{p}, as {q} stored it well', 'Applied the rule on care after the time was over.', 'Care does not help a bailee who is late.'], ['{p}, as {p} did not ask for it', 'Thought return is due only on demand.', 'Section 160 asks for return without demand.'], ['{q}, as a hirer bears all risks', 'Went too far.', 'Before 31 May a careful hirer would not have been liable.']] },
  { id: 'flood-in-time', text: '{q} hires a pump from {p} until 30 June and stores it well. On 12 June a flood carries it away.', answer: '{p}, as {q} was careful and not late', mark: 'careful and not late', rule: 'The time had not run out and due care was taken, so Section 152 applies.', wrong: [['{q}, as the pump was with {q}', 'Tied the risk to possession.', 'Risk stays with the owner unless the bailee is at fault.'], ['{q}, as a hirer has paid for its use', 'Drew the wrong lesson from the payment.', 'Payment for use does not make the hirer an insurer.'], ['{p}, as floods are always the owner’s risk', 'Went too far.', 'A late or careless hirer would bear the loss.']] },
  { id: 'agreed', text: '{q} agrees in writing to make good any loss of the goods of {p}, however caused. A careful {q} loses them in an earthquake.', answer: '{q}, as there was a special contract', mark: 'special contract', rule: 'Section 152 opens with the words “in the absence of any special contract”.', wrong: [['{p}, as {q} took due care', 'Forgot the special contract.', 'The parties may agree on a stricter duty.'], ['{p}, as nobody can promise that', 'Thought the duty of care cannot be raised by contract.', 'Section 152 allows a special contract.'], ['{q}, as an earthquake shows want of care', 'Gave a wrong reason.', '{q} was careful; the promise is what binds {q}.']] },
  { id: 'rode', text: '{p} leaves a horse with {q} to be fed and stabled. {q} rides it to a fair. The horse slips on the road without any fault of {q}.', answer: '{q}, as riding was not allowed', mark: 'riding was not allowed', rule: 'Section 154 makes the bailee answer for damage during a use that was not allowed.', wrong: [['{p}, as {q} rode with care', 'Looked for carelessness.', 'The use itself was wrong.'], ['{p}, as a horse may slip anywhere', 'Blamed chance.', 'The slip came during the wrong use.'], ['{q}, as the fair was too far', 'Tied the result to the distance.', 'Any ride was outside the agreement.']] },
  { id: 'theft-guard', text: 'Thieves break the strong locks of the guarded godown of {q} and take the goods of {p} with those of {q}.', answer: '{p}, as the theft was not due to want of care', mark: 'want of care', rule: 'Strong locks and a guard are what a prudent person would provide.', wrong: [['{q}, as goods must be kept safe', 'Asked for a result and not for care.', 'The duty is to take reasonable care.'], ['{q}, as a thief may be caught', 'Mixed up the claim against the thief with that against the bailee.', 'The question is between {p} and {q}.'], ['{p}, as {q} lost goods too', 'Gave a wrong reason.', 'The loss of {q}’s own goods does not prove care.']] },
];

export const BAILEE_DUTY: Stmt[] = [
  T('care', 'A bailee must take the care that a person of ordinary prudence takes of similar goods.', 'Section 151 sets this standard for every bailee.', 'Set a higher or a lower standard.'),
  F('care', 'A bailee who is not paid need take no care of the goods.', 'Section 151 sets one standard for all bailments.', 'Set a higher or a lower standard.'),
  T('accident', 'A careful bailee is not liable for loss by accident unless otherwise agreed.', 'Section 152 says so.', 'Made the bailee an insurer.'),
  F('accident', 'A bailee always makes good the loss of the goods, however careful.', 'Without a special contract a careful bailee is not liable.', 'Made the bailee an insurer.'),
  T('use', 'A bailee pays for damage during a use that was not allowed, even without carelessness.', 'Section 154 does not ask for carelessness.', 'Looked for carelessness in a wrong use.'),
  F('use', 'A bailee who uses the goods in a way not allowed pays only if careless.', 'Section 154 does not ask for carelessness.', 'Looked for carelessness in a wrong use.'),
  T('return', 'Goods must be returned when the agreed time is over, without waiting for a demand.', 'Section 160 says so.', 'Waited for a demand.'),
  F('return', 'A bailee may keep the goods after the agreed time until the bailor demands them.', 'Section 160 asks for return without demand.', 'Waited for a demand.'),
  T('mix', 'A bailee who mixes goods without consent so that they cannot be separated must pay for them.', 'Section 157 says so.', 'Let the bailee keep the mixture.'),
  F('mix', 'A bailee who mixes the goods with the bailee’s own becomes the owner of the whole.', 'Without consent the bailee must separate them or pay.', 'Let the bailee keep the mixture.'),
];

// ---------------------------------------------------------------- c7: pledge

const deal = classScene({
  Pledge: 'A pledge is goods delivered as security for a debt or promise.',
  'Bailment, but not a pledge': 'Goods are delivered for a purpose other than security and come back.',
  Sale: 'In a sale ownership passes for a price.',
  Guarantee: 'A guarantee is a promise to answer for another person’s default.',
});

export const DEALS: Scene[] = [
  deal('bangles', '{p} borrows {amt} from {q} and hands over gold bangles until the loan is repaid.', 'Pledge', 'The bangles are security for the loan.', ['Bailment, but not a pledge', 'Missed the purpose of the delivery.'], ['Sale', 'Took the loan for a price.'], ['Guarantee', 'Took security in goods for the promise of a person.']),
  deal('repair', '{p} leaves a sewing machine with {q} to be repaired.', 'Bailment, but not a pledge', 'The purpose is repair and not security.', ['Pledge', 'Took every delivery of goods for a pledge.'], ['Sale', 'Thought ownership passes.'], ['Guarantee', 'Picked a contract that has three parties.']),
  deal('cash', '{p} hands a printer to {q} for {amt}, and it is now for {q} to keep.', 'Sale', 'Ownership passes for a price.', ['Pledge', 'Took the price for a loan.'], ['Bailment, but not a pledge', 'Overlooked that nothing comes back.'], ['Guarantee', 'Picked a contract that has three parties.']),
  deal('stands', '{p} promises {co} Bank to repay a loan of {q} if {q} does not.', 'Guarantee', '{p} answers for the default of {q}, and no goods are delivered.', ['Pledge', 'Took a promise for goods given as security.'], ['Bailment, but not a pledge', 'Looked for goods where there are none.'], ['Sale', 'Took the loan for a price.']),
  deal('godown', '{p} gives {co} Bank the keys of a godown full of cotton as security for a loan.', 'Pledge', 'The keys put the cotton in the possession of the bank as security.', ['Bailment, but not a pledge', 'Missed the purpose of the delivery.'], ['Guarantee', 'Took security in goods for the promise of a person.'], ['Sale', 'Thought the bank now owns the cotton.']),
  deal('store', '{p} stores 200 bags of rice with a warehouse for a monthly charge.', 'Bailment, but not a pledge', 'The purpose is storage. The warehouse has lent nothing.', ['Pledge', 'Took a store for a lender.'], ['Sale', 'Thought ownership passes.'], ['Guarantee', 'Picked a contract that has three parties.']),
  deal('promise', '{p} hands {q} a painting as security that {p} will finish a job by May.', 'Pledge', 'Goods may be pledged for the performance of a promise as well as for a debt.', ['Bailment, but not a pledge', 'Thought a pledge can secure only a loan.'], ['Guarantee', 'Took the word “security” for a surety.'], ['Sale', 'Thought {q} may keep the painting.']),
  deal('borrow', '{p} lets {q} use a camera free of charge for a week.', 'Bailment, but not a pledge', 'The camera is lent for use and will come back.', ['Pledge', 'Took a loan of goods for goods given for a loan.'], ['Sale', 'Thought ownership passes.'], ['Guarantee', 'Picked a contract that has three parties.']),
];

export const PLEDGE_NOTES: Stmt[] = [
  T('kind', 'Every pledge is a bailment.', 'Section 172 defines a pledge as a bailment of goods as security.', 'Kept the two apart.'),
  F('kind', 'Every bailment is a pledge.', 'A bailment is a pledge only if the goods are security.', 'Treated the two words as one.'),
  T('owner', 'The pawnor stays the owner of the goods pledged.', 'The pawnee holds them only as security.', 'Gave the goods to the lender.'),
  F('owner', 'The pawnee becomes the owner of the goods as soon as they are pledged.', 'Ownership stays with the pawnor.', 'Gave the goods to the lender.'),
  T('delivery', 'A pledge needs delivery of the goods to the pawnee.', 'A pledge is a bailment, so possession must pass.', 'Thought a signed paper is enough.'),
  F('delivery', 'A pledge is complete when a paper is signed, though the goods stay with the pawnor.', 'Without delivery there is no pledge.', 'Thought a signed paper is enough.'),
  T('names', 'The person who gives goods as security is the pawnor.', 'The person who takes them is the pawnee.', 'Swapped the two names.'),
  F('names', 'The person who gives goods as security is the pawnee.', 'That person is the pawnor.', 'Swapped the two names.'),
  T('promise', 'Goods may be pledged to secure the performance of a promise.', 'Section 172 covers a debt or a promise.', 'Thought only loans can be secured.'),
  F('land', 'A plot of land can be the subject of a pledge.', 'Only goods can be pledged.', 'Treated land as goods.'),
];

// ---------------------------------------------------------------- c8: pledge by non-owners

export const NONOWNER: Scene[] = [
  { id: 'voidable', text: '{q} buys a ring from {p} by a false story and pledges it to {co} Finance, which is honest and knows nothing of this. Only then does {p} find out and cancel the sale.', answer: 'Valid, as the sale was not yet cancelled', mark: 'not yet cancelled', rule: 'Section 178A protects an honest pawnee without notice if the voidable contract had not been rescinded when the pledge was made.', wrong: [['Not valid, as {q} lied to get the ring', 'Treated a voidable sale as no sale at all.', 'Until it is rescinded, a voidable contract stands.'], ['Not valid, as {p} cancelled the sale later', 'Let a later rescission undo the pledge.', 'What counts is the position when the pledge was made.'], ['Valid, as an honest lender is always safe', 'Went too far.', 'An honest lender is not safe against a thief’s victim.']] },
  { id: 'agent', text: '{p} gives silk to {q}, a mercantile agent, for sale. In the ordinary course of business {q} pledges it to {co} Bank, which is honest and suspects nothing.', answer: 'Valid, as Section 178 protects the bank', mark: 'Section 178 protects', rule: 'The agent had the goods with the owner’s consent, acted in the ordinary course of business, and the pawnee was in good faith without notice.', wrong: [['Not valid, as {q} was told only to sell', 'Looked at the instructions given to the agent.', 'The bank did not know of them.'], ['Not valid, as {q} is not the owner', 'Applied the general rule and missed the exception.', 'Section 178 is made for this case.'], ['Valid, as anyone holding goods may pledge them', 'Went too far.', 'Possession alone gives no power to pledge.']] },
  { id: 'thief', text: '{q} steals a gold chain from {p} and pledges it to {co} Finance, which is honest and pays a fair sum.', answer: 'Not valid, as a thief has no power to pledge', mark: 'a thief', rule: 'The thief never held the chain with the owner’s consent, so no exception applies.', wrong: [['Valid, as the lender was honest', 'Thought good faith cures every defect.', 'Good faith helps only within the exceptions.'], ['Valid, as a fair sum was paid', 'Thought value cures every defect.', 'Value does not supply a right to pledge.'], ['Not valid, as gold cannot be pledged', 'Invented a rule.', 'Gold is goods and can be pledged by its owner.']] },
  { id: 'notice', text: '{q}, a mercantile agent, holds rice of {p} for sale and pledges it to {co} Bank. The bank has read a letter from {p} forbidding any pledge.', answer: 'Not valid, as the bank had notice', mark: 'had notice', rule: 'Section 178 does not protect a pawnee who knows that the agent has no authority to pledge.', wrong: [['Valid, as {q} is a mercantile agent', 'Stopped at the first condition.', 'The pawnee must also be without notice.'], ['Valid, as the bank paid the money', 'Thought value is enough.', 'A pawnee with notice is not protected.'], ['Not valid, as an agent can never pledge', 'Went too far.', 'An agent’s pledge is good when Section 178 is met.']] },
  { id: 'hirer', text: '{q} hires a van from {p} and pledges it to {co} Finance, pretending to own it. {q} is not a mercantile agent.', answer: 'Not valid, as a hirer is not a mercantile agent', mark: 'a hirer is not', rule: 'Section 178 protects only a pledge made by a mercantile agent.', wrong: [['Valid, as {p} had given the van to {q}', 'Took consent to use for consent to pledge.', 'Section 178 needs a mercantile agent, not just any person in possession.'], ['Valid, as {co} Finance believed {q}', 'Thought honest belief is enough.', 'Good faith helps only within the exceptions, and a hirer is in none.'], ['Not valid, as a van is not goods', 'Got the meaning of goods wrong.', 'A van is movable and can be pledged by its owner.']] },
  { id: 'document', text: '{q}, a mercantile agent, holds with the consent of {p} the railway receipt for goods and pledges it in the ordinary course of business. The lender is honest and has no notice.', answer: 'Valid, as documents of title are covered', mark: 'documents of title', rule: 'Section 178 speaks of goods and of documents of title to goods, such as a railway receipt.', wrong: [['Not valid, as the goods were not handed over', 'Asked for the goods themselves.', 'The document stands for the goods.'], ['Not valid, as a receipt is only paper', 'Took a document of title for a scrap of paper.', 'It gives control of the goods.'], ['Valid, as every receipt can be pledged', 'Went too far.', 'A receipt for money paid is no document of title.']] },
  { id: 'no-consent', text: '{q}, a mercantile agent, takes goods from the store of {p} without the knowledge of {p} and pledges them to {co} Bank.', answer: 'Not valid, as {p} did not consent to {q} having them', mark: 'did not consent', rule: 'Under Section 178 the agent must have possession with the consent of the owner.', wrong: [['Valid, as {q} is a mercantile agent', 'Stopped at the first condition.', 'The owner’s consent to possession is also needed.'], ['Valid, as the bank could not know', 'Thought honest belief is enough.', 'Good faith does not replace the owner’s consent.'], ['Not valid, as an agent must own the goods', 'Turned the exception upside down.', 'Section 178 is about agents who are not owners.']] },
  { id: 'servant', text: '{q}, a servant left in charge of the house of {p}, pledges a clock from it to {co} Finance, which is honest.', answer: 'Not valid, as {q} is only a servant', mark: 'only a servant', rule: 'A servant has custody for the owner and is not a mercantile agent.', wrong: [['Valid, as {q} was in charge of the house', 'Took charge of a house for a power to pledge.', 'Being in charge gives no power over ownership.'], ['Valid, as the lender was honest', 'Thought good faith cures every defect.', 'Good faith helps only within the exceptions.'], ['Not valid, as a clock is of little value', 'Tied the result to the value.', 'Goods of any value can be pledged by their owner.']] },
  { id: 'midnight', text: '{q}, a mercantile agent for cloth, pledges the cloth of {p} at midnight in a gambling house to {r}, for a tenth of its value.', answer: 'Not valid, as this is not the ordinary course of business', mark: 'ordinary course', rule: 'Section 178 asks that the agent act in the ordinary course of a mercantile agent’s business.', wrong: [['Valid, as {q} held the cloth with consent', 'Stopped at consent.', 'The way in which the agent acted also counts.'], ['Valid, as {q} was a mercantile agent for cloth', 'Stopped at the agent’s trade.', 'The pledge was not made as such an agent makes one.'], ['Not valid, as cloth can only be sold', 'Invented a rule.', 'Cloth can be pledged like other goods.']] },
];

export const AGENT: Stmt[] = [
  T('general', 'As a rule only the owner, or a person the owner has authorised, can pledge goods.', 'A person cannot give rights that the person does not have.', 'Gave the power to anyone in possession.'),
  F('general', 'Any person in possession of goods can make a valid pledge of them.', 'Possession alone gives no power to pledge.', 'Gave the power to anyone in possession.'),
  T('agent', 'A mercantile agent can bind the owner by a pledge made beyond the agent’s instructions.', 'Section 178 protects a pawnee in good faith without notice.', 'Held the pawnee bound by secret instructions.'),
  F('agent', 'A pledge by a mercantile agent never binds the owner unless the owner agreed to it.', 'Section 178 can bind the owner without such agreement.', 'Held the pawnee bound by secret instructions.'),
  T('consent', 'The mercantile agent must hold the goods with the consent of the owner.', 'Section 178 asks for this consent.', 'Forgot the owner’s consent to possession.'),
  F('consent', 'Section 178 covers goods that the mercantile agent has stolen from the owner.', 'The agent must have them with the owner’s consent.', 'Forgot the owner’s consent to possession.'),
  T('notice', 'A pawnee who knows that the agent has no authority to pledge is not protected.', 'Section 178 asks for good faith and absence of notice.', 'Protected a pawnee who knew.'),
  F('notice', 'A pawnee is protected even after being told that the agent may not pledge.', 'Notice takes the protection away.', 'Protected a pawnee who knew.'),
  T('voidable', 'A buyer who got goods by fraud can make a good pledge of them before the seller cancels the sale, if the pawnee is honest and has no notice.', 'Section 178A covers goods held under a voidable contract not yet rescinded.', 'Treated a voidable contract as void.'),
  T('papers', 'Section 178 covers documents of title as well as goods.', 'A railway receipt or a dock warrant is enough.', 'Asked for the goods themselves.'),
  F('thief', 'A pledge by a thief is valid if the pawnee is honest.', 'A thief has no title and is within no exception.', 'Thought good faith cures theft.'),
];

// ---------------------------------------------------------------- c9: the pawnee and the pawnor

export const PAWNEE_CASES: Scene[] = [
  { id: 'older', text: '{p} pledged a ring to {q} for a loan and has repaid that loan. {q} refuses to return the ring until an older, unsecured loan is also repaid. There is no agreement on this.', answer: 'No, as the ring secured only the first loan', mark: 'secured only', rule: 'Section 174: without a contract the goods cannot be kept for a debt other than the one for which they were pledged.', wrong: [['Yes, as both loans are owed to {q}', 'Gave the pawnee a hold for every debt.', 'The older loan was never secured by the ring.'], ['Yes, as {q} still has the ring', 'Took possession for a right.', 'Once the secured loan is paid the ring must go back.'], ['No, as an older loan lapses after a pledge', 'Thought the older loan had ended.', '{q} can still sue for it.']] },
  { id: 'later', text: '{p} pledged a ring to {q} for a loan. A month later {q} lent {p} more money, and nothing was said about security. {p} repays only the first loan. May {q} keep the ring?', answer: 'Yes, as a contract to that effect is presumed', mark: 'is presumed', rule: 'Section 174: for a later advance by the pawnee such a contract is presumed unless something shows the contrary.', wrong: [['No, as the first loan is repaid', 'Applied the rule for older debts to a later advance.', 'A later advance is presumed to be covered.'], ['No, as nothing was said about security', 'Asked for express words.', 'The law presumes the agreement.'], ['Yes, as a pawnee may hold for any debt', 'Went too far.', 'An older debt would not be covered.']] },
  { id: 'extra', text: '{q} holds a painting pledged by {p} and spends an extraordinary sum to save it after a burst pipe. {p} pays the loan, interest and usual costs. May {q} keep the painting for the extraordinary sum?', answer: 'No, but {q} may recover the sum from {p}', mark: 'may recover the sum', rule: 'Section 175 gives a right to receive extraordinary expenses but no right to keep the goods for them.', wrong: [['Yes, until {p} pays the sum', 'Treated extraordinary costs like necessary ones.', 'Section 173 does not cover extraordinary expenses.'], ['No, and {q} must bear the sum', 'Took away the claim as well.', 'Section 175 lets the pawnee recover it.'], ['Yes, as the painting was saved', 'Rested a right to keep on gratitude.', 'The Act gives a claim for money only.']] },
  { id: 'no-notice', text: '{p} pledged goods to {q} for a loan and misses the date for repaying it. The next morning {q} sells the goods without a word to {p}. Was the sale proper?', answer: 'No, as reasonable notice was not given', mark: 'reasonable notice', rule: 'Section 176 allows a sale only after reasonable notice to the pawnor.', wrong: [['Yes, as {p} was in default', 'Stopped at the default.', 'Notice of the sale is also needed.'], ['Yes, as {q} owned the goods after the date', 'Thought default passes ownership.', 'The pawnor stays the owner.'], ['No, as only a court can order the sale', 'Added a condition.', 'After notice the pawnee may sell without a court order.']] },
  { id: 'surplus', text: '{p} pledged goods to {q} for a loan and defaults. After proper notice {q} sells the goods for more than all that is due. Who gets the difference?', answer: '{p}, as the surplus must be paid over', mark: 'must be paid over', rule: 'Section 176: the pawnee pays the surplus to the pawnor.', wrong: [['{q}, as {p} was in default', 'Let default punish the pawnor.', 'The pawnee may take only what is due.'], ['{q}, as {q} arranged a good sale', 'Rewarded the seller.', 'The goods belonged to {p}.'], ['{p} and {q} equally', 'Split the difference.', 'The whole surplus goes to the pawnor.']] },
  { id: 'redeem', text: '{p} pledged goods to {q} for a loan and defaults. {q} gives notice of a sale on Friday. On Thursday {p} offers all that is due, with the costs of the default. Must {q} take it?', answer: 'Yes, as the goods have not yet been sold', mark: 'not yet been sold', rule: 'Section 177: the pawnor may redeem at any time before the actual sale.', wrong: [['No, as the date for payment has passed', 'Thought default ends the right to redeem.', 'The right lasts until the actual sale.'], ['No, as notice of sale was given', 'Took the notice for the sale.', 'Notice does not end the right to redeem.'], ['Yes, as a pawnor may redeem even after a sale', 'Went too far.', 'After the sale there is nothing to redeem.']] },
  { id: 'sue-keep', text: '{p} pledged goods to {q} for a loan and defaults. {q} sues {p} for the debt and goes on holding the goods. May {q} do both?', answer: 'Yes, as the goods stay as security during the suit', mark: 'during the suit', rule: 'Section 176 lets the pawnee sue and retain the goods as a collateral security.', wrong: [['No, as {q} must choose one of the two', 'Made the two rights alternatives.', 'The choice is between suing while keeping the goods and selling them.'], ['No, as a suit ends the pledge', 'Thought a suit releases the security.', 'The pledge lasts until the debt is paid.'], ['Yes, as {q} now owns the goods', 'Gave a wrong reason.', 'Default does not pass ownership.']] },
  { id: 'interest', text: '{p} pledged goods to {q} for a loan. {p} now offers the exact sum borrowed but not the interest agreed, and asks for the goods. Must {q} return them?', answer: 'No, as they are held for the interest too', mark: 'for the interest too', rule: 'Section 173: the goods may be kept for the debt, the interest and necessary expenses.', wrong: [['Yes, as the loan itself is repaid', 'Limited the security to the sum lent.', 'Interest is secured as well.'], ['Yes, but {q} may sue for the interest', 'Gave the pawnee a claim without the security.', 'The goods may be kept until the interest is paid.'], ['No, as {q} may keep goods for any claim', 'Went too far.', 'Only the debt, interest and necessary expenses are covered.']] },
];

export const RIGHTS: Stmt[] = [
  T('hold', 'A pawnee may keep the goods for the debt, the interest and necessary expenses.', 'Section 173 lists all three.', 'Limited the security to the sum lent.'),
  F('hold', 'A pawnee may keep the goods for the sum lent but not for interest.', 'Section 173 covers interest too.', 'Limited the security to the sum lent.'),
  T('extra', 'A pawnee may claim extraordinary expenses but not keep the goods for them.', 'Section 175 gives the claim; Section 173 does not mention them.', 'Treated extraordinary costs like necessary ones.'),
  F('extra', 'A pawnee must bear extraordinary expenses of preserving the goods.', 'Section 175 lets the pawnee recover them.', 'Took away the claim for extraordinary costs.'),
  T('notice', 'A pawnee may sell the goods on default after reasonable notice.', 'Section 176 gives this right.', 'Asked for a court order.'),
  F('notice', 'A pawnee may sell the goods the day after a default without telling the pawnor.', 'Reasonable notice is needed.', 'Left out the notice.'),
  T('short', 'If a sale brings less than what is due, the pawnor owes the balance.', 'Section 176 keeps the pawnor liable.', 'Thought the sale ends the debt.'),
  F('surplus', 'If a sale after default brings more than what is due, the pawnee keeps the surplus.', 'It goes to the pawnor.', 'Gave the surplus to the lender.'),
  T('redeem', 'A pawnor in default may redeem the goods until they are actually sold.', 'Section 177 says so.', 'Thought default ends the right to redeem.'),
  F('redeem', 'A pawnor who misses the due date can no longer redeem the goods, even before a sale.', 'The right lasts until the actual sale.', 'Thought default ends the right to redeem.'),
];

// ---------------------------------------------------------------- c9: for how much may the goods be kept?

const HEAD = ['Loan', 'Interest due', 'Necessary cost of storage', 'Extraordinary cost after a flood', 'Older loan, not secured'];
const KEEP_ASK = 'For how much may the goods be kept?';

const retainAmount = custom(
  'mcq-retain-amount',
  'c9',
  'complex',
  (rng) => {
    const v = pickVars(rng);
    const loan = rng.step(100000, 400000, 10000);
    const interest = rng.step(6000, 24000, 2000);
    const storage = rng.step(3000, 9000, 1000);
    const flood = rng.step(11000, 19000, 1000);
    const older = rng.step(30000, 80000, 5000);
    const due = loan + interest + storage;
    const say = (n: number) => formatRupees(n);
    return {
      prompt: rich(`${v.p} pledged machinery to ${v.q}, a moneylender, for a loan. The loan is now due. There is no agreement about any other debt.\n\n${KEEP_ASK}`, [table(HEAD, [[loan, interest, storage, flood, older].map(say)])]),
      conventions: [WHOLE],
      hints: ['Section 173 covers three items.', 'Section 175 gives a claim but no right to keep the goods.'],
      working: [
        { title: 'Covered by Section 173', text: `${say(loan)} + ${say(interest)} + ${say(storage)} = ${say(due)}` },
        { title: 'Not covered', text: 'The extraordinary cost can be claimed under Section 175, but the goods cannot be kept for it. The older loan was never secured (Section 174).' },
      ],
      explanation: `${say(due)}: the loan, the interest and the necessary cost of storage.`,
      correct: say(due),
      errors: [
        err(say(due + flood), 'Kept the goods for the extraordinary cost as well.', 'Section 175 gives a right to receive it, not to keep the goods.', true),
        err(say(due + older), 'Kept the goods for the older loan as well.', 'Section 174 bars this unless it was agreed.'),
        err(say(loan), 'Counted only the sum lent.', 'Interest and necessary expenses are covered too.'),
        err(say(loan + interest), 'Left out the cost of storage.', 'Necessary expenses are covered by Section 173.'),
      ],
    };
  },
  (q) => {
    const [loan, interest, storage] = (q.prompt.tables?.[0]?.rows[0] ?? []).flatMap(numbersIn);
    return q.prompt.text.endsWith(KEEP_ASK) && loan !== undefined && interest !== undefined && storage !== undefined ? formatRupees(loan + interest + storage) : undefined;
  },
);

export const sceneTemplates = [
  // Easy
  which('mcq-bailment-right', 'c1', 'easy', 'bailment', MEANING, true, ['What passes to the bailee, and what comes back?']),
  scenes('mcq-duty-broken', 'c3', 'easy', 'Which duty of a party to a bailment has been broken?', DUTIES, ['What did the person holding the goods do wrong?']),
  scenes('mcq-name-the-deal', 'c7', 'easy', 'What is this transaction?', DEALS, ['Were goods delivered, and were they given as security?']),
  which('mcq-pledge-right', 'c7', 'easy', 'a pledge', PLEDGE_NOTES, true, ['A pledge is a bailment with one special purpose.']),
  which('mcq-pawnee-right', 'c9', 'easy', 'the rights of a pawnee and a pawnor', RIGHTS, true, ['The goods are security and nothing more.']),
  // Medium
  { ...scenes('mcq-is-bailment', 'c1', 'medium', 'Is this a bailment?', BAILED, ['Look for goods, possession, a purpose and a return.']), version: 3 },
  { ...scenes('mcq-bailor-liable', 'c2', 'medium', 'Is the bailor liable to the bailee?', FAULTS, ['Was the thing lent free or let for hire, and was the fault known?']), version: 3 },
  { ...scenes('mcq-who-bears-loss', 'c3', 'medium', 'As between these two, who bears the loss?', LOSSES, ['Look for a special contract, a wrong use, a late return, and then for care.']), version: 2 },
  { ...scenes('mcq-pledge-valid', 'c8', 'medium', 'Is the pledge valid against the owner?', NONOWNER, ['Who made the pledge, how did that person come to hold the goods, and what did the lender know?']), version: 3 },
  scenes('mcq-pawnee-may', 'c9', 'medium', 'Choose the right answer.', PAWNEE_CASES, ['Sections 173 to 177 deal with keeping, selling and redeeming.']),
  // Complex
  judge3('mcq-bailor-three', 'c2', 'complex', 'the duties of a bailor', BAILOR_DUTY, ['Separate a free loan from a hire.', ONE_BY_ONE]),
  judge3('mcq-bailee-three', 'c3', 'complex', 'the duties of a bailee', BAILEE_DUTY, ['Care, use, return and mixing: each has its own rule.', ONE_BY_ONE]),
  { ...judge3('mcq-agent-three', 'c8', 'complex', 'a pledge by a person who is not the owner', AGENT, ['Section 178 has several conditions.', ONE_BY_ONE]), version: 2 },
  retainAmount,
];
