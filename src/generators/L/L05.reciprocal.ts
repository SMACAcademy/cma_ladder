/**
 * L05 reciprocal promises (c3): the order of performance (Section 52), the effect of default and
 * prevention (Sections 51, 53 and 54), mixed legal and illegal promises (Sections 57 and 58), and
 * a seven-mark case.
 */
import type { McqQuestion } from '@/content/types';
import type { Template } from '../api';
import {
  ICA,
  ROMAN,
  bankMcq,
  bankTf,
  err,
  fill,
  mcqBody,
  mcqOk,
  meta,
  pickVars,
  readBack,
  readLabelled,
  sequenceText,
  type Body,
  type McqScenario,
  type TfEntry,
} from './L05.shared';

// ---------------------------------------------------------------- c3: the order of performance

interface OrderCase {
  id: string;
  facts: string;
  /** Three steps, in the order the generator serves them (scrambled before showing). */
  steps: [string, string, string];
  rule: string;
}

const ORDER_CASES: OrderCase[] = [
  {
    id: 'press',
    facts: '{f} agreed to sell a printing press to {g} on credit, the price being payable three months after the handover. {g} promised to lodge a bank guarantee for the price.',
    steps: ['{g} lodges the bank guarantee', '{f} hands over the printing press', '{g} pays the price'],
    rule: 'The nature of the transaction requires that the seller should hold the guarantee before parting with the press, and the price falls due three months after that.',
  },
  {
    id: 'house',
    facts: '{f} agreed to build a house for {p} on a plot owned by {p}, at a fixed price payable when the house is finished.',
    steps: ['{p} hands over the plot', '{f} builds the house', '{p} pays the fixed price'],
    rule: 'The builder cannot start without the plot, and the price falls due only when the house is finished.',
  },
  {
    id: 'load',
    facts: '{f} agreed to carry by road from Nashik to Indore a load of onions to be packed and provided by {g}, with freight payable after the load is delivered.',
    steps: ['{g} provides the load', '{f} carries the load', '{g} pays the freight'],
    rule: 'Nothing can be carried until the load is provided, and freight falls due after delivery.',
  },
  {
    id: 'print',
    facts: '{p} agreed to print 5,000 copies of a trade directory for {f} from text that {f} is to supply, with the price payable on delivery of the copies.',
    steps: ['{f} supplies the text', '{p} prints the copies', '{f} pays the price'],
    rule: 'Printing cannot begin without the text, and the price falls due on delivery of the copies.',
  },
  {
    id: 'uniform',
    facts: '{p} agreed to stitch 300 school uniforms for {f} from cloth that {f} is to supply, with the price payable on delivery of the uniforms.',
    steps: ['{f} supplies the cloth', '{p} stitches the uniforms', '{f} pays the price'],
    rule: 'Stitching cannot begin without the cloth, and the price falls due on delivery of the uniforms.',
  },
  {
    id: 'express',
    facts: 'The contract between {f} and {g} says in terms that {f} will first pay an advance, {g} will then deliver a packing machine, and {f} will pay the balance after delivery.',
    steps: ['{f} pays the advance', '{g} delivers the packing machine', '{f} pays the balance'],
    rule: 'The contract fixes the order expressly, so the promises must be performed in that order.',
  },
];

/** What identifies each step, in the right order, written apart from the bank. */
export const ORDER_KEY: Record<string, [RegExp, RegExp, RegExp]> = {
  press: [/lodges the bank guarantee/, /hands over/, /pays the price/],
  house: [/hands over the plot/, /builds/, /pays the fixed price/],
  load: [/provides the load/, /carries/, /pays the freight/],
  print: [/supplies the text/, /prints/, /pays the price/],
  uniform: [/supplies the cloth/, /stitches/, /pays the price/],
  express: [/pays the advance/, /delivers/, /pays the balance/],
};

const ORDER_ASK = 'Arrange these steps in the order in which they must be performed:';

export const mcqReciprocalOrderTemplate: Template<McqQuestion> = {
  ...meta('L05.mcq-reciprocal-order', 'c3', 'mcq', 'easy', 1, 2),
  generate(rng): Body<McqQuestion> | null {
    const c = rng.pick(ORDER_CASES);
    const v = pickVars(rng);
    const [a, b, z] = c.steps.map((s) => fill(s, v)) as [string, string, string];
    const order = [a, b, z];
    const shown = rng.shuffle(order);
    if (shown.every((s, i) => s === order[i])) return null;
    const list = shown.map((s, i) => `${ROMAN[i]} ${s}`).join('\n');
    return mcqBody(rng, {
      prompt: { text: `${fill(c.facts, v)}\n\n${ORDER_ASK}\n${list}` },
      conventions: [ICA],
      hints: ['If the contract fixes the order, follow it; if not, ask what the nature of the transaction requires.', 'Ask which step cannot happen until another has happened.'],
      working: [{ title: 'The order', text: `${order.map((s) => `${ROMAN[shown.indexOf(s)]} ${s}`).join(', then ')}.` }],
      explanation: `${sequenceText(shown, order)}. Under Section 52 reciprocal promises are performed in the order the contract fixes, or else in the order the nature of the transaction requires. ${c.rule}`,
      correct: sequenceText(shown, order),
      errors: [
        err(sequenceText(shown, [z, a, b]), 'Put the last step first.', `“${z}” comes last on these facts; it cannot be claimed before the other two.`, true),
        err(sequenceText(shown, [b, a, z]), 'Swapped the first two steps.', `“${b}” depends on “${a}” having happened.`),
        err(sequenceText(shown, [a, z, b]), 'Swapped the last two steps.', `“${z}” falls due only after “${b}”.`),
      ],
    });
  },
  verify(q) {
    if (q.conventions[0] !== ICA) return false;
    const shown = readLabelled(q.prompt.text);
    const facts = q.prompt.text.split('\n\n')[0] ?? '';
    const hit = ORDER_CASES.find((c) => readBack(c.facts, facts) !== null);
    const key = hit === undefined ? undefined : ORDER_KEY[hit.id];
    if (shown.length !== 3 || key === undefined) return false;
    const sorted = key.map((re) => shown.find((s) => re.test(s)) ?? '');
    return new Set(sorted).size === 3 && !sorted.includes('') && mcqOk(q, sequenceText(shown, sorted));
  },
};

// ---------------------------------------------------------------- c3: default and prevention

export const RECIPROCAL = {
  notReady: '{f} need not deliver until {p} is ready to pay',
  mustDeliver: '{f} must deliver now and may sue for the price afterwards',
  voidable: '{p} may end the contract and claim compensation',
  payLater: '{p} may take the goods now and pay for them later',
  absorb: '{p} is in breach for not finishing the work on time',
  noClaim: '{f} cannot claim the carriage and must compensate {g}',
  sue: '{f} can still compel {g} to keep the lorries waiting for the goods',
  partValid: 'The sale is valid; only the promise of the extra sum is void',
  allVoid: 'The whole contract is void, and nothing in it can be enforced',
  deadVoid: 'The contract is void, and neither party has any claim on the other',
  waitOn: 'The contract stands, and {p} must wait until the gates are opened',
  noEffect: 'The contract stands, and neither party owes the other anything',
  allValid: 'Both promises are valid, and {p} can enforce each of them',
  saleOnly: 'The sale is void, but {q} must still pay the further sum',
  lawfulBranch: '{p} can claim the wheat; the promise of the watches is void',
  buyerPicks: '{p} may claim either of the two, whichever {p} prefers',
  eitherBranch: '{f} may choose, and can perform by handing over the watches',
} as const;

const DEFAULT_SCENARIOS: McqScenario[] = [
  {
    id: 's51',
    text: '{f} and {p} agreed that {f} would deliver 40 cartons of crockery to {p} at the shop of {f} and that {p} would pay {s} at the same moment. On the day, {p} arrived without the money and could not pay.',
    answer: RECIPROCAL.notReady,
    wrong: [
      err(RECIPROCAL.mustDeliver, 'Made one side perform first though the promises were simultaneous.', 'Under Section 51, no promisor need perform unless the other side is ready and willing to perform too.', true),
      err(RECIPROCAL.allVoid, 'Treated the default as making the contract void.', 'Nothing about the contract is illegal; the default only excuses delivery.'),
      err(RECIPROCAL.payLater, 'Gave credit the contract does not give.', 'The contract made delivery and payment simultaneous, so {p} has no right to the goods without paying.'),
    ],
    rule: 'Under Section 51, where reciprocal promises are to be performed at the same time, no promisor need perform unless the other side is ready and willing to perform too.',
  },
  {
    id: 's53',
    text: '{p} agreed to paint the factory of {f} for {s}. Halfway through, {f} locked the gates and refused to let {p} in.',
    answer: RECIPROCAL.voidable,
    wrong: [
      err(RECIPROCAL.absorb, 'Blamed the party who was prevented.', 'Section 53 protects the party prevented from performing.', true),
      err(RECIPROCAL.deadVoid, 'Treated prevention as making the contract void.', 'The contract becomes voidable, and the party prevented has the choice.'),
      err(RECIPROCAL.waitOn, 'Left the party prevented without any choice.', 'Section 53 gives {p} the option to end the contract and to claim compensation.'),
    ],
    rule: 'Under Section 53, when one party prevents the other from performing, the party prevented may avoid the contract and claim compensation for any loss.',
  },
  {
    id: 's54',
    text: '{f} hired lorries from {g} to carry goods that {f} was to load at its depot, and {g} kept the lorries ready. {f} never provided the goods.',
    answer: RECIPROCAL.noClaim,
    wrong: [
      err(RECIPROCAL.sue, 'Let the defaulter claim the other side’s performance.', 'Under Section 54, the party who fails in the earlier promise cannot claim the reciprocal promise.', true),
      err(RECIPROCAL.deadVoid, 'Treated the default as making the contract void.', 'Nothing about the contract is illegal; the defaulter is simply liable.'),
      err(RECIPROCAL.noEffect, 'Saw no consequence of the default.', '{f} is liable to compensate {g} for the loss.'),
    ],
    rule: 'Under Section 54, where one promise cannot be performed or claimed until the other has been performed, a promisor who fails in the first cannot claim the second, and must compensate the other party.',
  },
  {
    id: 's57',
    text: '{p} agreed to sell a godown to {q} for {s}. {q} further agreed to pay {p} an extra sum if the godown was ever used to store smuggled goods.',
    answer: RECIPROCAL.partValid,
    wrong: [
      err(RECIPROCAL.allVoid, 'Let the illegal part spoil the legal part.', 'Under Section 57 the legal set of promises stands, and only the illegal set is void.', true),
      err(RECIPROCAL.allValid, 'Enforced the promise tied to an illegal act.', 'A promise tied to storing smuggled goods is void.'),
      err(RECIPROCAL.saleOnly, 'Turned the rule round.', 'It is the promise about smuggled goods that is illegal; the sale is lawful.'),
    ],
    rule: 'Under Section 57, where persons reciprocally promise to do things that are legal and also other things that are illegal, the first set is a contract and the second is a void agreement.',
  },
  {
    id: 's58',
    text: '{p} pays {f} {s}. In return {f} promises to deliver to {p} either 40 bags of wheat or a box of smuggled watches. {f} delivers neither.',
    answer: RECIPROCAL.lawfulBranch,
    wrong: [
      err(RECIPROCAL.allVoid, 'Let the unlawful choice spoil the lawful one.', 'Under Section 58 the lawful branch of an alternative promise can be enforced on its own.', true),
      err(RECIPROCAL.eitherBranch, 'Treated the unlawful choice as open.', 'Goods that are smuggled cannot be a lawful way to perform a promise.'),
      err(RECIPROCAL.buyerPicks, 'Gave the buyer a choice that takes in the unlawful promise.', 'Only the wheat can be claimed; the promise of the watches is void.'),
    ],
    rule: 'Under Section 58, where a promise can be performed in one of two ways, one lawful and the other unlawful, only the lawful one can be enforced.',
  },
];

export const DEFAULT_KEY: Record<string, string> = {
  s51: RECIPROCAL.notReady,
  s53: RECIPROCAL.voidable,
  s54: RECIPROCAL.noClaim,
  s57: RECIPROCAL.partValid,
  s58: RECIPROCAL.lawfulBranch,
};

export const mcqReciprocalDefaultTemplate = bankMcq({
  id: 'L05.mcq-reciprocal-default',
  conceptId: 'c3',
  difficulty: 'medium',
  ask: 'What is the legal position?',
  version: 5,
  scenarios: DEFAULT_SCENARIOS,
  key: DEFAULT_KEY,
  hints: ['Ask who failed first, and whether that failure stopped the other side.', 'If something illegal is promised, ask whether it can be cut away from the rest.'],
});

const RECIPROCAL_TF: TfEntry[] = [
  {
    id: 'simultaneous',
    text: 'Where {f} and {g} promise to deliver goods and to pay the price at the same moment, {f} need not deliver unless {g} is ready and willing to pay.',
    answer: true,
    reason: 'Under Section 51, where reciprocal promises are to be performed at the same time, no promisor need perform unless the other side is ready and willing to perform too.',
    mistake: 'Thought the seller must always go first.',
    why: 'With simultaneous promises, neither side has to go first alone.',
  },
  {
    id: 'nature',
    text: 'Where a contract does not fix the order of reciprocal promises, they are performed in the order that the nature of the transaction requires.',
    answer: true,
    reason: 'Under Section 52, reciprocal promises are performed in the order fixed by the contract, or else in the order the nature of the transaction requires.',
    mistake: 'Thought silence leaves the order open to either party.',
    why: 'Section 52 fills the gap from the nature of the transaction.',
  },
  {
    id: 'prevention',
    text: 'If {f} prevents {p} from performing a promise under their contract, the contract becomes voidable at the option of {p}, who may also claim compensation for the loss.',
    answer: true,
    reason: 'Under Section 53, the party prevented may avoid the contract, and is entitled to compensation for the loss.',
    mistake: 'Thought the party prevented must choose between ending the contract and compensation.',
    why: 'Section 53 gives both to the party prevented.',
  },
  {
    id: 'fixed-order',
    text: '{f} and {g} fixed in their contract that {g} would pay first. {f} need not deliver until {g} has paid, even if goods are usually delivered first in that trade.',
    answer: true,
    reason: 'Under Section 52, an order fixed by the contract comes before the order that the nature of the transaction suggests.',
    mistake: 'Put custom before the terms of the contract.',
    why: 'The nature of the transaction matters only when the contract fixes no order.',
  },
  {
    id: 'defaulter-claims',
    text: '{f} was to provide the goods before {g} could carry them. Though {f} never provided the goods, {f} can still claim performance of the promise of {g} to carry them.',
    answer: false,
    reason: 'Under Section 54, a party who fails in a promise that must be performed first cannot claim the reciprocal promise, and must compensate the other party for the loss.',
    mistake: 'Let the party in default claim the other side’s performance.',
    why: 'The promise that had to come first was never performed.',
  },
  {
    id: 'illegal-spoils',
    text: 'When a contract has one set of legal reciprocal promises and another set of illegal ones, the whole of it is void.',
    answer: false,
    reason: 'Under Section 57, the set of legal promises is a contract, and only the set of illegal promises is a void agreement.',
    mistake: 'Let the illegal set spoil the legal set.',
    why: 'The Act separates the two sets where they are distinct.',
  },
  {
    id: 'pay-first',
    text: 'If goods are to be delivered and paid for at the same moment, {f} must deliver first and may ask for the price only afterwards.',
    answer: false,
    reason: 'Under Section 51, neither side need perform a simultaneous promise unless the other is ready and willing to perform.',
    mistake: 'Made one side of a simultaneous exchange go first.',
    why: 'Delivery and payment were to happen together.',
  },
  {
    id: 'prevented-void',
    text: 'When {f} prevents {p} from performing a promise under their contract, the contract is void from that moment, and {p} has no claim.',
    answer: false,
    reason: 'Under Section 53, the party prevented may avoid the contract, and is entitled to compensation for the loss.',
    mistake: 'Treated voidable as void.',
    why: 'The party prevented chooses whether to end the contract, and has a claim for the loss.',
  },
];

export const RECIPROCAL_TF_KEY: Record<string, boolean> = {
  simultaneous: true,
  nature: true,
  prevention: true,
  'fixed-order': true,
  'defaulter-claims': false,
  'illegal-spoils': false,
  'pay-first': false,
  'prevented-void': false,
};

export const tfReciprocalTemplate = bankTf({
  id: 'L05.tf-reciprocal',
  conceptId: 'c3',
  difficulty: 'medium',
  entries: RECIPROCAL_TF,
  key: RECIPROCAL_TF_KEY,
  version: 4,
  hints: ['Sections 51 to 54 settle the order and the effect of default; Sections 57 and 58 deal with an illegal part.'],
});

export const reciprocalTemplates: Template[] = [mcqReciprocalOrderTemplate, mcqReciprocalDefaultTemplate, tfReciprocalTemplate];
