/**
 * L03 who may sue on a contract: privity and the stranger to consideration (c5) and the exceptions to
 * privity (c6).
 */
import type { McqQuestion, TfQuestion } from '@/content/types';
import type { Template } from '../api';
import { FACTS_COMPLETE, bankMcq, bankTf, err, type McqScenario, type TfEntry } from './L03.shared';

// ---------------------------------------------------------------- c5: can this person sue?

const CANNOT = 'No: {r} is a stranger to the contract and cannot sue on it';
const CAN = 'Yes: the promise was made to {r}, and a stranger to consideration can sue';

const STRANGER_CONTRACT: Omit<McqScenario, 'id' | 'text' | 'rule'> = {
  answer: CANNOT,
  wrong: [
    err('Yes: the contract was made for the benefit of {r}', 'Thought a benefit gives a right to sue.', 'Under the rule of privity only a party to a contract can sue on it, even if the contract was meant to benefit someone else.', true),
    err('Yes: consideration may move from any person, so anyone may sue', 'Mixed up who may give consideration with who may sue.', 'Section 2(d) widens who may give consideration; it does not make a stranger a party.'),
    err('Yes: {r} has suffered a loss from the breach, and a loss gives a right to sue', 'Thought a loss gives a right to sue.', 'The right to sue on a contract belongs to its parties, whoever suffers by the breach.'),
  ],
};

const STRANGER_CONSIDERATION: Omit<McqScenario, 'id' | 'text' | 'rule'> = {
  answer: CAN,
  wrong: [
    err('No: {r} gave no consideration, so {r} cannot sue', 'Applied the English rule that consideration must move from the promisee.', 'Under Section 2(d) consideration may come from another person, so {r} is a party who may sue.', true),
    err('No: only the person who gave the consideration can sue', 'Thought the right to sue follows the consideration.', 'The right to sue belongs to the party to whom the promise was made.'),
    err('No: {r} is a stranger to the contract and cannot sue on it', 'Took a stranger to the consideration for a stranger to the contract.', 'The promise was made to {r}, so {r} is a party, though {r} gave nothing.'),
  ],
};

export const WHO_SCENARIOS: McqScenario[] = [
  { id: 'painter', text: '{q} pays {p} {y} to paint the house of {r} as a surprise gift. {p} takes the money but does not do the work.', ...STRANGER_CONTRACT, rule: 'The contract is between {q} and {p}. {r} is not a party, so under the rule of privity {r} cannot sue; {q} can.' },
  { id: 'subcontract', text: '{q}, a builder, engages {p}, a plumber, to fit the pipes in a house that {q} is building for {r}. The contract is only between {q} and {p}. The pipes leak.', ...STRANGER_CONTRACT, rule: 'The contract to fit the pipes is between {q} and {p}. {r} is a stranger to it and must look to {q}, with whom {r} has a contract.' },
  { id: 'gifted-mixer', text: '{q} buys a mixer from {p}, a dealer, who promises {q} that it will run for two years. {q} gives the mixer to {r} as a present, and it fails within a month.', ...STRANGER_CONTRACT, rule: 'The promise was made to {q} under a contract with {q}. {r} is a stranger to that contract and cannot sue on it.' },
  { id: 'commission', text: '{p} and {q} sign a contract under which {p} is to pay a commission of {y} to {r}, who introduced them. {r} signed nothing and made no contract with either of them.', ...STRANGER_CONTRACT, rule: 'The promise to pay was made to {q}, not to {r}. Being named as the person to be paid does not make {r} a party.' },
  { id: 'annuity', text: '{q} transfers a shop to {p} at a low price, and at the desire of {q}, {p} signs a promise addressed to {r} to pay {r} {y} a year for life. {r} gives nothing to anyone.', ...STRANGER_CONSIDERATION, rule: 'The promise was made to {r}, so {r} is a party. The consideration moved from {q}, which Section 2(d) allows, so {r} is only a stranger to consideration and can sue.' },
  { id: 'loan', text: '{q} deposits {x} with {p}, and {p} signs a written promise to {r}, a relative of {q}, to pay {r} {y} a month out of it. {r} gives nothing.', ...STRANGER_CONSIDERATION, rule: 'The promise was made to {r}, so {r} is a party. Section 2(d) lets the deposit by {q} serve as consideration, so {r} can sue.' },
  { id: 'scholarship', text: 'In return for a payment of {x} by {q}, {p} promises {r} directly, by a signed letter, to meet the college fees of {r}. {r} gives nothing to anyone.', ...STRANGER_CONSIDERATION, rule: 'The promise was made to {r}, so {r} is a party. The consideration moved from {q}, as Section 2(d) allows, so {r} can sue.' },
];

const WHO_KEY: Record<string, string> = { painter: CANNOT, subcontract: CANNOT, 'gifted-mixer': CANNOT, commission: CANNOT, annuity: CAN, loan: CAN, scholarship: CAN };

export const mcqWhoCanSueTemplate: Template<McqQuestion> = bankMcq({
  id: 'L03.mcq-who-can-sue',
  conceptId: 'c5',
  difficulty: 'medium',
  ask: 'Can {r} sue {p} on the promise?',
  scenarios: WHO_SCENARIOS,
  key: WHO_KEY,
  conventions: [FACTS_COMPLETE],
  hints: ['To whom was the promise made? Only a party to the contract can sue on it.', 'A person who gave no consideration may still be a party.'],
  version: 3,
});

export const PRIVITY_STATEMENTS: TfEntry[] = [
  { id: 'rule', text: 'As a general rule, a person who is not a party to a contract cannot sue on it.', answer: true, reason: 'Under the rule of privity of contract, only the parties to a contract can enforce it, subject to recognised exceptions.', mistake: 'Thought anyone interested in a contract can sue on it.', why: 'Rights under a contract belong to its parties.' },
  { id: 'benefit', text: 'A person can sue on a contract merely because it was made for that person’s benefit.', answer: false, reason: 'A benefit alone does not make a person a party, so the rule of privity bars the suit unless an exception applies.', mistake: 'Thought a benefit gives a right to sue.', why: 'The test is being a party, not gaining a benefit.' },
  { id: 'stranger-consideration', text: 'A stranger to the consideration can sue on a contract if the promise was made to that person.', answer: true, reason: 'Section 2(d) allows consideration to move from any other person, so a promisee who gave nothing is still a party and can sue.', mistake: 'Applied the English rule that consideration must move from the promisee.', why: 'Section 2(d) says “the promisee or any other person”.' },
  { id: 'same-thing', text: 'A stranger to a contract and a stranger to the consideration are the same thing.', answer: false, reason: 'A stranger to a contract is not a party and generally cannot sue; a stranger to the consideration may be a party who can sue.', mistake: 'Merged two different ideas.', why: 'One concerns who is a party; the other concerns who gave the consideration.' },
  { id: 'indian-wider', text: 'On who may give consideration, the Indian Contract Act is wider than the English rule.', answer: true, reason: 'English law requires consideration to move from the promisee, but Section 2(d) accepts it from the promisee or any other person.', mistake: 'Thought the two laws are the same here.', why: 'The words “or any other person” make the difference.' },
  { id: 'gives-right', text: 'Because consideration may move from any other person, every person who gives consideration can sue on the contract.', answer: false, reason: 'Section 2(d) only says who may give consideration; the right to sue belongs to the parties to the contract.', mistake: 'Mixed up who may give consideration with who may sue.', why: 'Giving consideration does not by itself make a person a party.' },
  { id: 'promisee-sues', text: 'Where {q} pays {p} to deliver a gift to {r} and {p} fails to deliver it, {q} can sue {p}.', answer: true, reason: '{q} is the party to the contract with {p}, so {q} can sue, though the gift was meant for {r}.', mistake: 'Thought only the person meant to benefit can sue.', why: 'The contracting party holds the right to sue.' },
  { id: 'burden', text: 'A contract between {p} and {q} can, as a general rule, place a duty on {r}, who is not a party to it.', answer: false, reason: 'Under the rule of privity a contract gives rights and places duties only on its parties.', mistake: 'Thought parties can bind an outsider.', why: 'Two people cannot make a contract that binds a third.' },
];

const PRIVITY_VERDICTS: Record<string, boolean> = { rule: true, benefit: false, 'stranger-consideration': true, 'same-thing': false, 'indian-wider': true, 'gives-right': false, 'promisee-sues': true, burden: false };

export const tfPrivityTemplate: Template<TfQuestion> = bankTf({
  id: 'L03.tf-privity',
  conceptId: 'c5',
  difficulty: 'easy',
  entries: PRIVITY_STATEMENTS,
  key: PRIVITY_VERDICTS,
  hints: ['Keep two questions apart: who gave the consideration, and who is a party to the contract.', 'Only a party can sue, and a party need not have given the consideration.'],
});

// ---------------------------------------------------------------- c6: exceptions to privity

const TRUST = 'Beneficiary under a trust';
const FAMILY = 'Family settlement reduced to writing';
const MARRIAGE = 'Marriage contract providing for a person';
const ACK = 'Acknowledgement or estoppel';
const ASSIGNMENT = 'Assignment of the contract';
const AGENT = 'Contract made through an agent';

const EXCEPTION_IS: Record<string, string> = {
  [TRUST]: 'a trust needs property held by a trustee for a beneficiary',
  [FAMILY]: 'this needs written terms of a settlement among family members',
  [MARRIAGE]: 'this needs a marriage contract or arrangement that makes provision for a person',
  [ACK]: 'this needs the promisor to have recognised, by words or conduct, the right of the third person',
  [ASSIGNMENT]: 'this needs a party to have transferred the benefit of a contract, one involving no personal skill, to someone else',
  [AGENT]: 'this needs an agent to have contracted, within authority, in the name of the person suing',
};

const exc = (s: string, mistake: string, key?: true) => err(s, mistake, `Not here: ${EXCEPTION_IS[s] ?? ''}.`, key);

const EXCEPTION_SCENARIOS: McqScenario[] = [
  {
    id: 'trust',
    text: '{q} transfers shares worth {x} to {p}, who agrees with {q} to hold them for the benefit of {r} and to pay the dividends to {r}. {p} keeps the dividends.',
    answer: TRUST,
    wrong: [exc(ASSIGNMENT, 'Took the transfer of shares to the trustee for a transfer of the contract to the claimant.', true), exc(ACK, 'Looked for an admission that the facts do not show.'), exc(AGENT, 'Treated {p} as the agent of {r}.')],
    rule: 'Property is held by {p} for {r}, so {p} is a trustee and {r} a beneficiary, who can enforce the trust though not a party to the agreement.',
  },
  {
    id: 'partition',
    text: 'When a family business is divided, {p} and {q}, who are siblings, put the terms of a family settlement in writing. {p} takes the factory and agrees to pay {y} a year for the maintenance of {r}, their widowed parent.',
    answer: FAMILY,
    wrong: [exc(TRUST, 'Looked for a trustee where the provision is made in a family settlement.', true), exc(ACK, 'Looked for an admission that the facts do not show.'), exc(ASSIGNMENT, 'Treated the settlement as a transfer of the contract.')],
    rule: 'Where the terms of a family settlement are reduced to writing, a member of the family for whom it provides can enforce it, though not a party to it.',
  },
  {
    id: 'marriage',
    text: 'On the engagement of {r}, {p}, from the other family, makes a marriage contract with {q}, a parent of {r}, and agrees to pay {r} {x} on the marriage. The marriage takes place, but {p} does not pay.',
    answer: MARRIAGE,
    wrong: [exc(TRUST, 'Looked for a trustee where the provision is made in a marriage contract.', true), exc(AGENT, 'Treated {q} as the agent of {r}.'), exc(ACK, 'Looked for an admission that the facts do not show.')],
    rule: 'A provision made for a person in a marriage contract or arrangement can be enforced by that person, though not a party to it.',
  },
  {
    id: 'acknowledge',
    text: '{q} hands {p} {y} to be paid to {r}. {p} writes to {r} that {p} is holding that sum for {r}. {p} then refuses to pay {r}.',
    answer: ACK,
    wrong: [exc(AGENT, 'Looked for a contract made by an agent, though {p} made no contract for {r}.', true), exc(TRUST, 'Looked for a formal trust, though what decides this is the statement of {p}.'), exc(ASSIGNMENT, 'Thought {q} had transferred the contract.')],
    rule: 'By telling {r} that the money is held for {r}, {p} has acknowledged an obligation to {r}, in effect as the agent of {r}, and cannot deny it afterwards.',
  },
  {
    id: 'assignment',
    text: '{p} owes {q} {x} under a contract. By a written deed {q} transfers the right to receive that sum to {r} and gives {p} notice of it. {p} refuses to pay {r}.',
    answer: ASSIGNMENT,
    wrong: [exc(AGENT, 'Treated {r} as the agent of {q}.', true), exc(TRUST, 'Looked for a trustee where the right itself was transferred.'), exc(FAMILY, 'Looked for a family arrangement that the facts do not show.')],
    rule: 'The assignee of a contractual right takes the benefit of the contract and can enforce it, though not an original party.',
  },
  {
    id: 'agent',
    text: '{q}, acting with authority as agent for {r} and naming {r} as principal, buys goods from {p} for {y}. {p} does not deliver them, and {r} wishes to sue.',
    answer: AGENT,
    wrong: [exc(ASSIGNMENT, 'Thought {q} had transferred the contract to {r}.', true), exc(TRUST, 'Treated the agent as a trustee.'), exc(ACK, 'Looked for an admission that the facts do not show.')],
    rule: 'A contract made by an agent within authority is enforceable by the principal, though the principal did not personally deal with the other side.',
  },
];

const EXCEPTION_KEY: Record<string, string> = { trust: TRUST, partition: FAMILY, marriage: MARRIAGE, acknowledge: ACK, assignment: ASSIGNMENT, agent: AGENT };

export const mcqPrivityExceptionTemplate: Template<McqQuestion> = bankMcq({
  id: 'L03.mcq-privity-exception',
  conceptId: 'c6',
  difficulty: 'medium',
  ask: 'Which exception to the rule of privity applies here?',
  scenarios: EXCEPTION_SCENARIOS,
  key: EXCEPTION_KEY,
  hints: ['Six exceptions: trust, family settlement, marriage contract, assignment, acknowledgement or estoppel, and agency.', 'Ask what connects the outsider to the contract.'],
  version: 3,
});

export const privityTemplates: Template[] = [mcqWhoCanSueTemplate, tfPrivityTemplate, mcqPrivityExceptionTemplate] as Template[];
