/**
 * L12 templates on the terms the Act implies: the condition as to title and the condition of
 * correspondence with description (c3: Sections 14(a) and 15), the conditions in a sale by sample
 * (c4: Section 17), the conditions of fitness for purpose, merchantable quality and wholesomeness
 * (c5: Section 16) and the implied warranties (c6: Sections 14(b), 14(c) and 16(3)). Every scenario
 * carries a marker phrase, and the judges re-classify the printed facts by those phrases.
 */
import type { Template } from '../api';
import type { Rng } from '../rng';
import {
  byRules, tf, tfTemplate, type Cast, type TfItem
} from './L12.shared';

export const BRANDS = ['Vajra', 'Garuda', 'Prabal', 'Surya', 'Kesari', 'Nilam'] as const;
const brandOf = (rng: Rng) => `${rng.pick(BRANDS)} ${rng.pick(['X', 'Z', 'M'])}-${rng.pick([100, 200, 300, 450])}`;

// ---------------------------------------------------------------- tf: title and description (c3)

const tfC3Truths = [
  (c: Cast): TfItem => tf(`${c.firm} agrees to sell goods to ${c.b} next month. The implied condition as to title requires only that ${c.firm} will have the right to sell when the property is to pass.`, true, 'Section 14(a): in an agreement to sell, the implied condition is that the seller will have a right to sell the goods at the time when the property is to pass.', 'Applied the rule for a sale to an agreement to sell.', 'The seller need not own the goods on the date of the agreement.'),
  (c: Cast): TfItem => tf(`${c.b} buys goods from ${c.firm} by sample as well as by description. It is not enough that the bulk corresponds with the sample if the goods do not also correspond with the description.`, true, 'Section 15: in a sale by sample as well as by description, the goods must correspond with both.', 'Thought a match with the sample is enough.', 'The description must be met as well.'),
  (c: Cast): TfItem => tf(`${c.s}, who does not deal in such goods, sells goods to ${c.b} by description. The goods must still correspond with the description.`, true, 'Section 15 implies the condition of correspondence with description in every sale by description, whether or not the seller deals in such goods.', 'Mixed up Section 15 with the dealer requirement of Section 16(2).', 'Only the condition of merchantable quality needs a dealer.'),
];

const tfC3Falsehoods = [
  (c: Cast): TfItem => tf(`${c.s} sold stolen goods to ${c.b}, who later lost them to the true owner. Because the right to sell is only an implied warranty, ${c.b} can claim damages but not the return of the price.`, false, 'Section 14(a) makes the seller’s right to sell an implied condition; a buyer who loses the goods to the true owner may recover the price paid.', 'Treated the right to sell as a warranty.', 'Title is the first implied condition of a contract of sale.'),
  (c: Cast): TfItem => tf(`${c.b} buys goods from ${c.firm} by sample as well as by description. If the bulk corresponds with the sample, ${c.firm} has performed even though the goods do not correspond with the description.`, false, 'Section 15: in a sale by sample as well as by description, it is not sufficient that the bulk corresponds with the sample if the goods do not also correspond with the description.', 'Thought a match with the sample is enough.', 'The description must be met as well.'),
  (c: Cast): TfItem => tf(`${c.s}, who does not deal in such goods, sells goods to ${c.b} by description. Because ${c.s} is not a dealer, the goods need not correspond with the description.`, false, 'Section 15 implies the condition of correspondence with description in every sale by description, whether or not the seller deals in such goods.', 'Mixed up Section 15 with the dealer requirement of Section 16(2).', 'Only the condition of merchantable quality needs a dealer.'),
];

const judgeTfC3 = byRules<boolean>([
  [/requires only that .+ will have the right to sell when the property is to pass\./, true],
  [/It is not enough that the bulk corresponds with the sample/, true],
  [/has performed even though the goods do not correspond/, false],
  [/The goods must still correspond with the description\./, true],
  [/need not correspond with the description\./, false],
  [/the right to sell is only an implied warranty/, false],
]);

export const tfTitleDescriptionTemplate = tfTemplate({
  id: 'L12.tf-title-description',
  conceptId: 'c3',
  difficulty: 'medium',
  truths: tfC3Truths,
  falsehoods: tfC3Falsehoods,
  hints: ['Recall Section 14(a) on title and Section 15 on description.', 'Which of these conditions depends on the seller being a dealer? Neither does.'],
  judge: judgeTfC3,
});

// ---------------------------------------------------------------- tf: sale by sample (c4)

const tfC4Truths = [
  (c: Cast): TfItem => tf(`${c.b} buys goods from ${c.firm} by sample. There is an implied condition that the bulk shall correspond with the sample in quality.`, true, 'Section 17(2)(a) implies that the bulk shall correspond with the sample in quality.', 'Thought a sale by sample carries no implied condition.', 'A sale by sample is an exception to caveat emptor.'),
  (c: Cast): TfItem => tf(`${c.b} buys goods from ${c.firm} by sample. ${c.b} is entitled to a reasonable opportunity to compare the bulk with the sample.`, true, 'Section 17(2)(b) implies that the buyer shall have a reasonable opportunity to compare the bulk with the sample.', 'Thought the buyer must take the goods unseen.', 'The buyer has a right to compare.'),
  (c: Cast): TfItem => tf(`${c.b} buys goods from ${c.firm} by sample. ${c.firm} is liable for a hidden defect making the goods unmerchantable that a reasonable examination of the sample would not have revealed.`, true, 'Section 17(2)(c) implies that the goods are free from any defect, rendering them unmerchantable, which would not be apparent on reasonable examination of the sample.', 'Thought a match with the sample ends the seller’s duty.', 'Hidden defects are covered by the third condition.'),
];

const tfC4Falsehoods = [
  (c: Cast): TfItem => tf(`${c.b} buys goods from ${c.firm} by sample. ${c.firm} is liable even for a defect that a reasonable examination of the sample would have revealed.`, false, 'Section 17(2)(c) covers only defects that would not be apparent on reasonable examination of the sample.', 'Thought the seller answers for every defect.', 'A defect the buyer could see in the sample is the buyer’s risk.'),
  (c: Cast): TfItem => tf(`${c.b} buys goods from ${c.firm} by sample. Once the bulk corresponds with the sample, ${c.b} has no claim even if a hidden defect makes the goods unmerchantable.`, false, 'Section 17(2)(c) implies that the goods are free from any defect, rendering them unmerchantable, which would not be apparent on reasonable examination of the sample.', 'Thought a match with the sample ends the seller’s duty.', 'Hidden defects are covered by the third condition.'),
  (c: Cast): TfItem => tf(`${c.b} buys goods from ${c.firm} by sample. ${c.firm} may require ${c.b} to accept the goods without any chance of comparing the bulk with the sample.`, false, 'Section 17(2)(b) implies that the buyer shall have a reasonable opportunity to compare the bulk with the sample.', 'Thought the buyer must take the goods unseen.', 'The buyer has a right to compare.'),
];

const judgeTfC4 = byRules<boolean>([
  [/implied condition that the bulk shall correspond with the sample in quality\./, true],
  [/is entitled to a reasonable opportunity to compare/, true],
  [/without any chance of comparing/, false],
  [/would not have revealed\./, true],
  [/would have revealed\./, false],
  [/has no claim even if a hidden defect/, false],
]);

export const tfSampleTemplate = tfTemplate({
  id: 'L12.tf-sample',
  version: 2,
  conceptId: 'c4',
  difficulty: 'medium',
  truths: tfC4Truths,
  falsehoods: tfC4Falsehoods,
  hints: ['Recall the three conditions Section 17 implies in a sale by sample.'],
  judge: judgeTfC4,
});

// ---------------------------------------------------------------- tf: quality and fitness (c5)

const tfC5Truths = [
  (c: Cast): TfItem => tf(`${c.b} examined the goods before buying them from ${c.firm}, a dealer. There is no implied condition of merchantable quality as regards defects that the examination ought to have revealed.`, true, 'The proviso to Section 16(2) removes the condition only as regards defects which such examination ought to have revealed.', 'Thought the condition always protects a buyer from a dealer.', 'A buyer who examines takes the risk of the defects that examination would show.'),
  (c: Cast, rng: Rng): TfItem => tf(`${c.b} buys "the ${brandOf(rng)}" by its trade name from ${c.firm}. There is no implied condition as to its fitness for any particular purpose.`, true, 'The proviso to Section 16(1): in a sale of a specified article under its patent or other trade name, there is no implied condition as to its fitness for any particular purpose.', 'Thought a named purpose always brings in the fitness condition.', 'A buyer who chooses by trade name relies on the brand, not the seller.'),
  (c: Cast): TfItem => tf(`The contract between ${c.b} and ${c.firm} contains an express warranty about the goods. That express warranty does not take away a condition implied by the Act unless it is inconsistent with it.`, true, 'Section 16(4): an express warranty or condition does not negative a warranty or condition implied by the Act unless inconsistent with it.', 'Thought express terms always replace implied ones.', 'Implied terms stand beside consistent express terms.'),
  (c: Cast): TfItem => tf(`${c.firm} deals in the goods but does not make them. If ${c.b} makes a particular purpose known and relies on the skill or judgment of ${c.firm}, the goods must be reasonably fit for that purpose.`, true, 'Section 16(1) applies whether or not the seller is the manufacturer or producer, so long as the goods are of a description the seller supplies in the course of business.', 'Thought only a manufacturer is bound.', 'A dealer who supplies such goods is bound too.'),
];

const tfC5Falsehoods = [
  (c: Cast): TfItem => tf(`${c.s}, who does not deal in such goods, sells goods to ${c.b} by description. The goods must therefore be of merchantable quality.`, false, 'Section 16(2) implies merchantable quality only where the goods are bought by description from a seller who deals in goods of that description.', 'Ignored the dealer requirement.', 'Without a dealer, caveat emptor applies to quality.'),
  (c: Cast): TfItem => tf(`${c.b} never makes known to ${c.firm}, expressly or by implication, the purpose for which the goods are wanted. There is still an implied condition that the goods are fit for that purpose.`, false, 'Section 16(1) implies fitness only where the buyer makes the particular purpose known, expressly or by implication, so as to show reliance on the seller.', 'Thought the seller must guess the purpose.', 'A purpose never made known cannot be relied on.'),
  (c: Cast): TfItem => tf(`The contract between ${c.b} and ${c.firm} contains an express warranty about the goods. That express warranty always takes away every condition implied by the Act.`, false, 'Section 16(4): an express warranty or condition does not negative a warranty or condition implied by the Act unless inconsistent with it.', 'Thought express terms always replace implied ones.', 'Implied terms stand beside consistent express terms.'),
  (c: Cast): TfItem => tf(`${c.b} examined the goods before buying them from ${c.firm}, a dealer. ${c.firm} is therefore free of the condition of merchantable quality even for a hidden defect that no examination could reveal.`, false, 'The proviso to Section 16(2) removes the condition only as regards defects which such examination ought to have revealed; hidden defects remain covered.', 'Read the examination proviso too widely.', 'The proviso is limited to defects the examination ought to have shown.'),
];

const judgeTfC5 = byRules<boolean>([
  [/as regards defects that the examination ought to have revealed\./, true],
  [/even for a hidden defect that no examination could reveal\./, false],
  [/by its trade name from .+ There is no implied condition as to its fitness/, true],
  [/does not take away a condition implied by the Act unless it is inconsistent/, true],
  [/always takes away every condition implied by the Act\./, false],
  [/deals in the goods but does not make them/, true],
  [/who does not deal in such goods, sells goods to .+ The goods must therefore be/, false],
  [/never makes known .+ There is still an implied condition/, false],
]);

export const tfQualityFitnessTemplate = tfTemplate({
  id: 'L12.tf-quality-fitness',
  version: 2,
  conceptId: 'c5',
  difficulty: 'complex',
  truths: tfC5Truths,
  falsehoods: tfC5Falsehoods,
  hints: ['Recall what each of Section 16(1) and 16(2) needs, and the proviso to each.', 'Section 16(4) deals with express terms.'],
  judge: judgeTfC5,
});

// ---------------------------------------------------------------- tf: implied warranties (c6)

const tfC6Truths = [
  (c: Cast): TfItem => tf(`In a contract of sale between ${c.firm} and ${c.b}, there is an implied warranty that ${c.b} is to enjoy quiet possession of the goods.`, true, 'Section 14(b) implies a warranty that the buyer is to enjoy quiet possession of the goods.', 'Took quiet possession as a condition or as no term at all.', 'It is one of the two warranties in Section 14.'),
  (c: Cast): TfItem => tf(`In a contract of sale between ${c.firm} and ${c.b}, there is an implied warranty that the goods are free from any charge in favour of a third party not declared or known to ${c.b} before or at the time of the contract.`, true, 'Section 14(c) implies a warranty that the goods must be free from any charge in favour of a third party not declared or known to the buyer before or at the time the contract is made.', 'Took freedom from charges as a condition or as no term at all.', 'It is one of the two warranties in Section 14.'),
  (c: Cast): TfItem => tf(`A warranty as to the quality of goods sold by ${c.firm} to ${c.b} may be annexed to the contract by the usage of trade.`, true, 'Section 16(3): usage of trade may add an implied condition or warranty as to quality or fitness.', 'Thought only the parties or the Act can add terms.', 'An established usage of trade can annex such a term.'),
];

const tfC6Falsehoods = [
  (c: Cast): TfItem => tf(`In a contract of sale between ${c.firm} and ${c.b}, the right of ${c.b} to quiet possession of the goods is an implied condition, so any disturbance allows ${c.b} to reject the goods.`, false, 'Section 14(b) makes quiet possession an implied warranty, whose breach gives a claim for damages.', 'Took quiet possession as a condition.', 'It is one of the two warranties in Section 14.'),
  (c: Cast): TfItem => tf(`${c.firm} sold goods to ${c.b}, who knew when contracting that the goods were pledged to a bank. ${c.firm} is liable under the implied warranty against encumbrances for that pledge.`, false, 'Section 14(c) covers only a charge not declared or known to the buyer before or at the time the contract is made.', 'Forgot the limit to charges unknown to the buyer.', 'A buyer who knew of the charge took the goods subject to it.'),
  (c: Cast): TfItem => tf(`No warranty as to the quality of goods sold by ${c.firm} to ${c.b} can be annexed to the contract by the usage of trade.`, false, 'Section 16(3): usage of trade may add an implied condition or warranty as to quality or fitness.', 'Thought only the parties or the Act can add terms.', 'An established usage of trade can annex such a term.'),
];

const judgeTfC6 = byRules<boolean>([
  [/is an implied condition, so any disturbance/, false],
  [/implied warranty that \S+ is to enjoy quiet possession/, true],
  [/who knew when contracting that the goods were pledged/, false],
  [/implied warranty that the goods are free from any charge/, true],
  [/^No warranty as to the quality/m, false],
  [/may be annexed to the contract by the usage of trade\./, true],
]);

export const tfImpliedWarrantiesTemplate = tfTemplate({
  id: 'L12.tf-implied-warranties',
  version: 2,
  conceptId: 'c6',
  difficulty: 'easy',
  truths: tfC6Truths,
  falsehoods: tfC6Falsehoods,
  hints: ['Section 14(b) and (c) imply two warranties; Section 16(3) lets usage of trade add terms.'],
  judge: judgeTfC6,
});

export const impliedTemplates: Template[] = [
  tfTitleDescriptionTemplate,
  tfSampleTemplate,
  tfQualityFitnessTemplate,
  tfImpliedWarrantiesTemplate,
] as Template[];
