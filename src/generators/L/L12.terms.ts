/**
 * L12 templates on stipulations, conditions and warranties (c1: Sections 11 and 12) and on when a
 * condition is treated as a warranty (c2: Section 13), with the remedy each breach gives. Every
 * scenario carries a marker phrase, and the judges re-classify the printed facts by those phrases.
 */
import type { Template } from '../api';
import type { Rng } from '../rng';
import {
  byRules, caseMcqTemplate, err, pickGoods, priceOf, rupees, tf, tfTemplate, type Cast, type Goods, type McqCase, type TfItem
} from './L12.shared';

const EXTRAS = ['dust cover', 'user manual in Marathi', 'branded tool bag', 'wall-mounting bracket'] as const;

/** The facts of an essential stipulation: the goods must serve the purpose the buyer names. */
const essential = (c: Cast, goods: Goods, price: number) =>
  `${c.b} agrees to buy ${goods.a} from ${c.firm} for ${rupees(price)}. The contract states that the ${goods.the} must be able ${goods.purpose}, which is the whole reason ${c.b} is buying it.`;

/** The facts of a collateral stipulation: a free extra item. */
const collateral = (c: Cast, goods: Goods, price: number, extra: string) =>
  `${c.b} agrees to buy ${goods.a} from ${c.firm} for ${rupees(price)}. The contract also states that ${c.firm} will supply a free ${extra} with it.`;

// ---------------------------------------------------------------- mcq: condition or warranty (c1)

const ASK_CLASS = 'How is this stipulation classified?';

const classifyCases = [
  (c: Cast, rng: Rng): McqCase => {
    const goods = pickGoods(rng);
    return {
      text: `${essential(c, goods, priceOf(rng, goods))} ${ASK_CLASS}`,
      correct: 'A condition: it is essential to the main purpose.',
      errors: [
        err('A warranty: it is collateral to the main purpose.', 'Took an essential term as a side term.', `${c.b} buys the ${goods.the} only for this use, so the stipulation goes to the main purpose of the contract (Section 12(2)).`, true),
        err('A warranty: the contract does not call it a condition.', 'Went by the label instead of the substance.', 'Whether a stipulation is a condition depends on the construction of the contract, not on the word used (Section 12(4)).'),
        err('Neither: it is only a statement of what the buyer hopes for.', 'Treated a term of the contract as a mere hope.', 'The contract states it as a term, so it is a stipulation of the contract.'),
      ],
      working: `Section 12(2): a condition is a term essential to the main purpose. The ${goods.the} is useless to ${c.b} without this capacity.`,
      explanation: 'A term on which the whole purpose of the purchase depends is a condition; its breach allows the buyer to treat the contract as repudiated.',
    };
  },
  (c: Cast, rng: Rng): McqCase => {
    const goods = pickGoods(rng);
    const extra = rng.pick(EXTRAS);
    return {
      text: `${collateral(c, goods, priceOf(rng, goods), extra)} How is the promise of the free ${extra} classified?`,
      correct: 'A warranty: it is collateral to the main purpose.',
      errors: [
        err('A condition: every stipulation written into a contract of sale is a condition.', 'Treated every term as essential.', `The ${extra} is a side item; the main purpose is the ${goods.the} itself (Section 12(3)).`, true),
        err('A condition: the buyer would not have bought without it.', 'Assumed a free extra is what the buyer really bought.', `Nothing in the facts makes the ${extra} essential; ${c.b} buys the ${goods.the} for its own use.`),
        err('Neither: a free item cannot be a term of a contract of sale.', 'Thought a free extra lies outside the contract.', 'It is a term of the contract, collateral to its main purpose, so it is a warranty.'),
      ],
      working: `Section 12(3): a warranty is a term collateral to the main purpose. The free ${extra} does not go to the root of the purchase.`,
      explanation: 'A side promise that does not go to the root of the contract is a warranty; its breach gives a claim for damages only.',
    };
  },
  (c: Cast, rng: Rng): McqCase => {
    const goods = pickGoods(rng);
    return {
      text: `${c.b} agrees to buy ${goods.a} from ${c.firm} for ${rupees(priceOf(rng, goods))}. The contract calls it a "warranty" that the ${goods.the} will be able ${goods.purpose}, and both parties know that ${c.b} is buying it only for that use. ${ASK_CLASS}`,
      correct: 'A condition: the parties’ label does not decide, and the term is essential to the main purpose.',
      errors: [
        err('A warranty: the parties themselves called it a warranty.', 'Went by the label the parties used.', 'Section 12(4): a term may be a condition though called a warranty in the contract.', true),
        err('A warranty: a term about the working of the goods is always a warranty.', 'Thought terms about performance are always side terms.', `Here the performance is the very purpose of the purchase, so it is essential.`),
        err('Neither: a term the parties mislabelled has no effect.', 'Thought a wrong label destroys the term.', 'The term stands; the court looks at its substance to decide what it is.'),
      ],
      working: 'Section 12(4): whether a term is a condition or a warranty turns on the construction of the contract; a term may be a condition though called a warranty.',
      explanation: 'The substance of the term, not its label, decides. A term going to the main purpose is a condition.',
    };
  },
];

const judgeClass = byRules<RegExp>([
  [/calls it a "warranty"/, /^A condition: the parties’ label does not decide/],
  [/will supply a free /, /^A warranty: it is collateral/],
  [/which is the whole reason/, /^A condition: it is essential/],
]);

export const mcqConditionOrWarrantyTemplate = caseMcqTemplate({
  id: 'L12.mcq-condition-or-warranty',
  version: 2,
  conceptId: 'c1',
  difficulty: 'easy',
  cases: classifyCases,
  hints: ['Ask whether the term goes to the main purpose of the contract or sits beside it.', 'The name the parties give a term does not decide what it is.'],
  judge: judgeClass,
});

// ---------------------------------------------------------------- tf: conditions and warranties (c1)

const tfClassTruths = [
  (c: Cast): TfItem => tf(`${c.b} and ${c.firm} call one of the terms of their contract of sale a "warranty". That term may still be a condition.`, true, 'Under Section 12(4), whether a term is a condition or a warranty turns on the construction of the contract; a term may be a condition though called a warranty.', 'Went by the label the parties used.', 'The substance of the term decides, not its name.'),
  (c: Cast): TfItem => tf(`If ${c.firm} breaks a warranty in its contract with ${c.b}, ${c.b} may claim damages but may not reject the goods and end the contract.`, true, 'Under Section 12(3), the breach of a warranty gives a claim for damages and no right to reject the goods and end the contract.', 'Thought any breach allows the goods to be rejected.', 'Only the breach of a condition gives a right to treat the contract as repudiated.'),
  (c: Cast): TfItem => tf(`${c.b} buys goods from ${c.firm} on 30 days’ credit, and the contract says nothing more about payment. The time of payment is not of the essence of this contract.`, true, 'Under Section 11, unless a different intention appears from the terms of the contract, stipulations as to time of payment are not deemed to be of the essence of a contract of sale.', 'Thought every time limit in a contract of sale is essential.', 'The Act presumes that time of payment is not of the essence.'),
  (c: Cast): TfItem => tf(`A stipulation in the contract between ${c.b} and ${c.firm} that is essential to its main purpose is a condition.`, true, 'Under Section 12(2), a condition goes to the main purpose of the contract, and its breach gives a right to treat the contract as repudiated.', 'Mixed up the definitions of condition and warranty.', 'Essential to the main purpose is the mark of a condition; collateral is the mark of a warranty.'),
];

const tfClassFalsehoods = [
  (c: Cast): TfItem => tf(`If ${c.firm} breaks a warranty in its contract with ${c.b}, ${c.b} may reject the goods and end the contract.`, false, 'Under Section 12(3), the breach of a warranty gives only a claim for damages, not a right to reject the goods and end the contract.', 'Gave the remedy for a breach of condition to a breach of warranty.', 'Rejection is the remedy for breach of a condition only.'),
  (c: Cast): TfItem => tf(`Whether a term in the contract between ${c.b} and ${c.firm} is a condition or a warranty depends only on the word the contract uses for it.`, false, 'Under Section 12(4), it depends on the construction of the contract as a whole; a term may be a condition though called a warranty.', 'Went by the label the parties used.', 'The court looks at the substance of the term.'),
  (c: Cast): TfItem => tf(`${c.b} buys goods from ${c.firm} on 30 days’ credit, and the contract says nothing more about payment. The time of payment is of the essence of this contract.`, false, 'Under Section 11, unless a different intention appears from the terms of the contract, stipulations as to time of payment are not deemed to be of the essence of a contract of sale.', 'Thought every time limit in a contract of sale is essential.', 'Time of payment is of the essence only if the contract shows that intention.'),
  (c: Cast): TfItem => tf(`A stipulation in the contract between ${c.b} and ${c.firm} that is collateral to its main purpose is a condition.`, false, 'Under Section 12(3), a stipulation that is only collateral to the main purpose is a warranty; a condition is one essential to that purpose.', 'Mixed up the definitions of condition and warranty.', 'Collateral is the mark of a warranty.'),
];

const judgeTfClass = byRules<boolean>([
  [/call one of the terms .* "warranty"\. That term may still be a condition\./, true],
  [/breaks a warranty .* may claim damages but may not reject/, true],
  [/breaks a warranty .* may reject the goods/, false],
  [/The time of payment is not of the essence/, true],
  [/The time of payment is of the essence/, false],
  [/essential to its main purpose is a condition\./, true],
  [/collateral to its main purpose is a condition\./, false],
  [/depends only on the word/, false],
]);

export const tfConditionWarrantyTemplate = tfTemplate({
  id: 'L12.tf-condition-warranty',
  version: 2,
  conceptId: 'c1',
  difficulty: 'easy',
  truths: tfClassTruths,
  falsehoods: tfClassFalsehoods,
  hints: ['Recall the two definitions in Section 12 and the remedy that goes with each.', 'For a time limit, recall the presumption in Section 11.'],
  judge: judgeTfClass,
});

// ---------------------------------------------------------------- mcq: remedy for breach (c1)

const ASK_REMEDY = 'What remedy does the buyer have?';

const remedyCases = [
  (c: Cast, rng: Rng): McqCase => {
    const goods = pickGoods(rng);
    return {
      text: `${essential(c, goods, priceOf(rng, goods))} On delivery, ${c.b} tests it, finds that it ${goods.failsPurpose}, and at once refuses to take it. ${ASK_REMEDY}`,
      correct: `${c.b} may reject the ${goods.the} and treat the contract as repudiated.`,
      errors: [
        err(`${c.b} may claim damages only and must keep the ${goods.the}.`, 'Gave the remedy for a breach of warranty.', 'The broken term is essential to the main purpose, so it is a condition, and its breach allows rejection (Section 12(2)).', true),
        err(`${c.b} has no remedy, because the ${goods.the} is in working order.`, 'Looked only at whether the goods work at all.', 'The goods must meet the stipulation the contract makes essential, not merely work.'),
        err(`${c.b} may only ask ${c.firm} to repair the ${goods.the}, without rejecting it or claiming damages.`, 'Invented a repair-only remedy.', 'The Act gives the buyer the right to treat the contract as repudiated; repair is for the parties to agree.'),
      ],
      working: `The stipulation is essential to the main purpose, so it is a condition (Section 12(2)). ${c.b} rejected the goods at once and has not accepted them, so the right to repudiate is intact.`,
      explanation: 'Breach of a condition gives the buyer the right to reject the goods and end the contract.',
    };
  },
  (c: Cast, rng: Rng): McqCase => {
    const goods = pickGoods(rng);
    const extra = rng.pick(EXTRAS);
    return {
      text: `${collateral(c, goods, priceOf(rng, goods), extra)} The ${goods.the} is delivered and works exactly as agreed, but ${c.firm} fails to supply the free ${extra}. ${ASK_REMEDY}`,
      correct: `${c.b} may claim damages but may not reject the ${goods.the}.`,
      errors: [
        err(`${c.b} may reject the ${goods.the} and treat the contract as repudiated.`, 'Gave the remedy for a breach of condition.', `The free ${extra} is collateral to the main purpose, so the term is a warranty (Section 12(3)).`, true),
        err(`${c.b} has no remedy, because the ${extra} was free.`, 'Thought a free item cannot be enforced.', 'The promise of the free item is a term of the contract; its breach gives a claim for damages.'),
        err(`${c.b} has no remedy, because receiving the main goods waives every other term.`, 'Thought taking delivery waives side terms.', 'Taking the goods does not waive a warranty; damages remain available.'),
      ],
      working: `The free ${extra} is a term collateral to the main purpose, so it is a warranty. Section 12(3): its breach gives a claim for damages, not a right to reject.`,
      explanation: 'Breach of a warranty gives a claim for damages only.',
    };
  },
];

const judgeRemedy = byRules<RegExp>([
  [/at once refuses to take it/, /may reject the .+ and treat the contract as repudiated\.$/],
  [/fails to supply the free/, /may claim damages but may not reject/],
]);

export const mcqRemedyForBreachTemplate = caseMcqTemplate({
  id: 'L12.mcq-remedy-for-breach',
  version: 2,
  conceptId: 'c1',
  difficulty: 'medium',
  cases: remedyCases,
  hints: ['Decide first whether the broken term is a condition or a warranty.', 'Then recall the remedy Section 12 gives for that kind of breach.'],
  judge: judgeRemedy,
});

// ---------------------------------------------------------------- tf: when a condition becomes a warranty (c2)

const tfC2Truths = [
  (c: Cast): TfItem => tf(`Where ${c.firm} breaks a condition it was to fulfil, ${c.b} may waive the condition or elect to treat the breach as a breach of warranty.`, true, 'Section 13(1) allows the buyer to waive a condition to be fulfilled by the seller, or to elect to treat its breach as a breach of warranty and not as a ground for treating the contract as repudiated.', 'Thought a breach of condition must always end the contract.', 'The buyer may choose to keep the goods and claim damages.'),
  (c: Cast): TfItem => tf(`${c.b} has accepted the whole of the goods delivered by ${c.firm} under a contract that is not severable, and the contract says nothing on the point. ${c.b} can treat a breach of condition by ${c.firm} only as a breach of warranty.`, true, 'Under Section 13(2), once the buyer has accepted the goods under a contract that is not severable, the breach of a condition can be treated only as a breach of warranty, unless the contract provides otherwise.', 'Thought a breach of condition always allows rejection.', 'Acceptance of the goods limits the buyer to damages.'),
  (c: Cast): TfItem => tf(`If ${c.b} elects to treat a breach of condition by ${c.firm} as a breach of warranty, ${c.b} may still claim damages.`, true, 'Treating the breach as a breach of warranty gives the remedy for a breach of warranty, which is a claim for damages (Sections 12(3) and 13(1)).', 'Thought the election gives up every remedy.', 'Only the right to reject is given up.'),
];

const tfC2Falsehoods = [
  (c: Cast): TfItem => tf(`${c.b} has accepted the whole of the goods delivered by ${c.firm} under a contract that is not severable, and the contract says nothing on the point. ${c.b} may still reject the goods for a breach of condition.`, false, 'Under Section 13(2), once the buyer has accepted the goods under a contract that is not severable, the breach of a condition can be treated only as a breach of warranty, unless the contract provides otherwise.', 'Thought a breach of condition always allows rejection.', 'Acceptance of the goods limits the buyer to damages.'),
  (c: Cast): TfItem => tf(`If ${c.b} elects to treat a breach of condition by ${c.firm} as a breach of warranty, ${c.b} loses every remedy.`, false, 'Treating the breach as a breach of warranty leaves the buyer the remedy for a breach of warranty, a claim for damages (Sections 12(3) and 13(1)).', 'Thought the election gives up every remedy.', 'Only the right to reject is given up.'),
  (c: Cast): TfItem => tf(`${c.b} cannot waive a condition that ${c.firm} was to fulfil under their contract of sale.`, false, 'Section 13(1) expressly allows the buyer to waive a condition to be fulfilled by the seller.', 'Thought conditions cannot be waived.', 'A condition exists for the buyer’s benefit, and the buyer may give it up.'),
];

const judgeTfC2 = byRules<boolean>([
  [/may waive the condition or elect/, true],
  [/can treat a breach of condition by .+ only as a breach of warranty\./, true],
  [/may still reject the goods for a breach of condition\./, false],
  [/may still claim damages\./, true],
  [/loses every remedy\./, false],
  [/cannot waive a condition/, false],
]);

export const tfConditionAsWarrantyTemplate = tfTemplate({
  id: 'L12.tf-condition-as-warranty',
  conceptId: 'c2',
  difficulty: 'medium',
  truths: tfC2Truths,
  falsehoods: tfC2Falsehoods,
  hints: ['Recall the three ways in Section 13 by which a breach of condition is treated as a breach of warranty.'],
  judge: judgeTfC2,
});

// ---------------------------------------------------------------- long: the remedy case with a variation limb (c2)

export const termsTemplates: Template[] = [
  mcqConditionOrWarrantyTemplate,
  tfConditionWarrantyTemplate,
  mcqRemedyForBreachTemplate,
  tfConditionAsWarrantyTemplate,
] as Template[];
