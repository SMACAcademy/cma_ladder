/**
 * L09 bailment templates: the true/false bank on the essentials of bailment.
 * The multiple-choice scenes are in L09.scenes.ts; pledge is in L09.pledge.ts.
 */
import type { Template } from '../api';
import { bankTf, type TfEntry } from './L09.shared';

export const tf = (id: string, answer: boolean, text: string, reason: string, mistake: string, why: string): TfEntry => ({ id, text, answer, reason, mistake, why });
export const keyOf = (entries: TfEntry[], yes: string[]) => Object.fromEntries(entries.map((e) => [e.id, yes.includes(e.id)]));

// ---------------------------------------------------------------- c1: essentials

export const ESSENTIALS: TfEntry[] = [
  tf('three-parts', true, 'A bailment needs delivery of goods for some purpose, on a contract that the goods will be returned or otherwise disposed of as directed when the purpose is over.', 'Section 148 defines a bailment by these elements: delivery of goods, for a purpose, on a contract for their return or disposal as directed.', 'Thought handing goods over is enough, whatever the arrangement for their return.', 'Section 148 also needs a purpose and a contract for return or disposal.'),
  tf('deemed-delivery', true, 'Goods can be delivered to a bailee by any act that puts them in the possession of the intended bailee or of a person authorised to hold them for the bailee.', 'Section 149 treats anything having that effect as delivery, so handing over the keys of a locked store can be enough.', 'Thought the goods must pass physically from hand to hand.', 'Section 149 looks to the effect on possession, not to the manner of handing over.'),
  tf('already-held', true, 'A person who already holds another’s goods and then contracts to hold them as bailee becomes a bailee, though no fresh delivery takes place.', 'The Explanation to Section 148 says the holder becomes the bailee and the owner the bailor, though the goods were not delivered by way of bailment.', 'Thought a fresh delivery is always needed.', 'The Explanation to Section 148 covers a person already in possession.'),
  tf('altered-form', true, 'Goods handed to a tailor as cloth and returned as a suit are the subject of a bailment, though they come back in a changed form.', 'Section 148 lets the goods be dealt with as the bailor directs, so they may come back in an altered form.', 'Thought the very same goods must come back unchanged.', 'Section 148 covers return or disposal as directed.'),
  tf('no-payment', true, 'A bailment can exist though the bailee receives nothing for keeping the goods.', 'A bailment may be gratuitous: Section 158 deals with a bailee who is to receive no remuneration, and Section 159 with goods lent free.', 'Thought a bailment always needs payment.', 'The Act expressly deals with bailments without reward.'),
  tf('benefit-kinds', true, 'A bailment may be for the exclusive benefit of the bailor, for the exclusive benefit of the bailee, or for the mutual benefit of both.', 'Keeping a neighbour’s valuables free benefits the bailor, borrowing a bicycle free benefits the bailee, and a paid repair benefits both.', 'Thought a bailment must benefit both parties.', 'A bailment may be gratuitous and benefit one party only.'),
  tf('locker', false, 'Ornaments kept in a bank locker whose key stays with the customer are bailed to the bank.', 'Section 148 needs a delivery of possession, and ornaments in a locker whose key stays with the customer remain in the customer’s possession.', 'Treated the place of keeping as delivery.', 'Possession of the ornaments never passes to the bank.'),
  tf('ownership', false, 'A bailment transfers the ownership of the goods to the bailee.', 'Under Section 148 only possession passes to the bailee; ownership stays with the bailor, who gets the goods back or has them disposed of as directed.', 'Confused a bailment with a sale.', 'A bailee holds the goods for a purpose and must return them.'),
  tf('land', false, 'A flat let out on rent is bailed to the tenant.', 'Section 148 speaks of the delivery of goods, so immovable property such as a flat cannot be the subject of a bailment.', 'Treated land and buildings as goods.', 'A bailment concerns movable goods only.'),
  tf('money', false, 'A customer who pays currency notes into a savings bank account is a bailor of those notes.', 'The bank need not return the same notes; it only owes an equal sum, so the relation is one of debtor and creditor and not a bailment under Section 148.', 'Treated any handing over of money as a bailment.', 'A bailee must return the same goods or dispose of them as directed.'),
  tf('custody', false, 'An employee who uses the employer’s tools at the workplace becomes a bailee of those tools.', 'Section 148 needs a delivery of possession; the employee has mere custody while the employer keeps possession, so there is no bailment.', 'Treated custody as possession.', 'Holding goods for the owner under the owner’s control is not possession.'),
  tf('hand-to-hand', false, 'No bailment arises unless the bailor personally hands the goods to the bailee.', 'Section 149 accepts any act that gives possession to the bailee or to someone who holds for the bailee.', 'Required a physical handing over by the bailor.', 'Delivery may be through an agent or by any act having that effect.'),
];

export const tfEssentialsTemplate = bankTf({
  id: 'L09.tf-essentials',
  conceptId: 'c1',
  difficulty: 'easy',
  entries: ESSENTIALS,
  key: keyOf(ESSENTIALS, ['three-parts', 'deemed-delivery', 'already-held', 'altered-form', 'no-payment', 'benefit-kinds']),
  version: 3,
  hints: ['Section 148 defines bailment: delivery, purpose, contract for return or disposal.', 'Ask what passes: possession or ownership?'],
});

// ---------------------------------------------------------------- c6: lien

export const bailmentTemplates: Template[] = [
  tfEssentialsTemplate,
];
