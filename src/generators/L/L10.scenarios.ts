/**
 * L10 multiple choice over scenario banks. Each wrong option reaches a different conclusion from the
 * right one and is a named slip. The `*_KEY` tables give the conclusion that opens the right option.
 */
import type { Template } from '../api';
import { bankMcq, err, type McqScenario } from './L10.shared';

// ---------------------------------------------------------------- c2: agency type

export const EXPRESS = 'Express agency';
export const IMPLIED = 'Implied agency';
export const ESTOPPEL = 'Agency by estoppel';
export const NECESSITY = 'Agency by necessity';
export const OPERATION = 'Agency by operation of law';
export const RATIFICATION = 'Agency by ratification';

const notExpress = err(EXPRESS, 'Looked for an appointment that the facts do not show.', 'No words of appointment were spoken or written for this act.');
const notImplied = err(IMPLIED, 'Inferred an authority the principal had never given.', 'Implied authority comes from the real relationship of the parties, which does not cover this act.');
const notEstoppel = err(ESTOPPEL, 'Thought a third person’s belief is the point here.', 'Estoppel needs the principal’s words or conduct to induce a third person’s belief.');
const notNecessity = err(NECESSITY, 'Saw an emergency where there is none.', 'Section 189 needs an emergency and a need to protect from loss.');
const notRatification = err(RATIFICATION, 'Looked for an adoption after the event.', 'Nothing was done without authority and adopted later.');

export const TYPE_BANK: McqScenario[] = [
  {
    id: 'written',
    text: '{p} signed a letter appointing {a} to sell {p}’s flat in Nashik and to sign the sale papers. {a} then sold the flat to {t}.',
    answer: EXPRESS,
    wrong: [{ ...notImplied, why: 'The authority here is stated in words, so nothing need be inferred.' }, { ...notRatification, key: true }, notNecessity],
    rule: 'Section 187: an authority given by words spoken or written is express, and {p} appointed {a} by a signed letter.',
  },
  {
    id: 'spoken',
    text: 'At a family meal {p} told {a}, “Please buy me twenty sacks of wheat from {t} tomorrow.” {a} did so the next day, and nothing was put in writing.',
    answer: EXPRESS,
    wrong: [{ ...notImplied, key: true, mistake: 'Thought an authority not in writing must be implied.', why: 'Section 187 treats spoken words as express.' }, notEstoppel, notRatification],
    rule: 'Section 187: spoken words are enough for an express authority, so the agency of {a} is express though nothing was written.',
  },
  {
    id: 'shop',
    text: '{p} left {a} in charge of {p}’s shop for a year while away in Dubai. Nothing was said or written about what {a} might do. {a} sold stock to {t} and other customers in the ordinary way.',
    answer: IMPLIED,
    wrong: [{ ...notExpress, key: true }, notEstoppel, notRatification],
    rule: 'Section 187: an authority inferred from the circumstances is implied, and putting {a} in charge of the shop carries the ordinary business of selling.',
  },
  {
    id: 'held-out',
    text: 'In the presence of {a}, {p} told {t}, “All my purchases go through {a}.” In fact {a} had no such authority. Relying on this, {t} sold goods on credit to {a} for {p}.',
    answer: ESTOPPEL,
    wrong: [{ ...notExpress, mistake: 'Took a statement to the third person as an appointment of the agent.', why: 'The statement gave {a} no authority; it only created a belief in {t}.' }, notNecessity, { ...notRatification, key: true }],
    rule: 'Section 237: {p} by words induced {t} to believe the purchase was within the authority of {a}, so {p} cannot deny the agency.',
  },
  {
    id: 'landslide',
    text: '{a}, the agent of {p}, was taking a truckload of mangoes to market when a landslide closed the road for a week. The fruit was ripening fast and {p} could not be reached. {a} sold it to {t} at the best price available nearby, though {p} had given no authority to sell there.',
    answer: NECESSITY,
    wrong: [notExpress, { ...notEstoppel, key: true, mistake: 'Treated the buyer’s belief as the source of the agency.', why: 'Nothing {p} said or did led {t} to any belief; the emergency is what gave the authority.' }, notRatification],
    rule: 'Section 189: in an emergency an agent may do what a person of ordinary prudence would do to protect the principal from loss, and {a} sold to save the fruit.',
  },
  {
    id: 'partner',
    text: '{a} and {s} are partners in a firm. In the ordinary course of the firm’s business, {a} bought stock from {t} for the firm. No one had separately appointed {a} to act for the firm.',
    answer: OPERATION,
    wrong: [err(IMPLIED, 'Looked for the authority in the circumstances of the case.', 'The law itself makes a partner the firm’s agent, whatever the parties said or did.', true), notExpress, notRatification],
    rule: 'Where the law itself treats one person as the agent of another, the agency arises by operation of law, and a partner is the agent of the firm for the purposes of its business.',
  },
  {
    id: 'adopted',
    text: 'With no authority, {a} agreed in the name of {p} to buy a generator from {t}. When {p} heard of it, {p} wrote to {t} adopting the purchase, knowing all the facts.',
    answer: RATIFICATION,
    wrong: [{ ...notExpress, key: true, mistake: 'Took the later letter as an appointment made in advance.', why: 'The letter came after the act and adopted it.' }, notEstoppel, notNecessity],
    rule: 'Sections 196 and 197: {p} elected to adopt an act done on {p}’s behalf without authority, with the same effects as if it had been authorised.',
  },
];

export const TYPE_KEY: Record<string, string> = {
  written: 'Express agency',
  spoken: 'Express agency',
  shop: 'Implied agency',
  'held-out': 'Agency by estoppel',
  landslide: 'Agency by necessity',
  partner: 'Agency by operation of law',
  adopted: 'Agency by ratification',
};

export const mcqAgencyTypeTemplate = bankMcq({
  id: 'L10.mcq-agency-type',
  conceptId: 'c2',
  difficulty: 'easy',
  ask: 'How did the agency arise?',
  scenarios: TYPE_BANK,
  key: TYPE_KEY,
  hints: ['Were words of appointment used, or must the authority be inferred?', 'Was the authority given before the act, supplied by an emergency, a false impression or later approval, or given by the law itself?'],
  version: 2,
});

// ---------------------------------------------------------------- c4: status of the person brought in

export const SUB_PROPER = 'A sub-agent properly appointed';
export const SUB_IMPROPER = 'A sub-agent appointed without authority';
export const SUBSTITUTED = 'A substituted agent';
export const CO_AGENT = 'A co-agent appointed by the principal';

const asCoAgent = err(CO_AGENT, 'Thought anyone helping in the agency is appointed by the principal.', 'The principal took no part in appointing this person.');

export const STATUS_BANK: McqScenario[] = [
  {
    id: 'port',
    text: '{p} engaged {a} to clear a consignment through a distant port. By the custom of the trade a clearing agent uses a local firm at such a port, so {a} engaged {s}, who took instructions from {a} and was paid by {a}.',
    answer: SUB_PROPER,
    wrong: [err(SUBSTITUTED, 'Took the person brought in as the principal’s own agent.', '{s} is under the control of {a}, which marks a sub-agent.', true), err(SUB_IMPROPER, 'Overlooked the custom of the trade.', 'Section 190 allows a sub-agent where the custom of the trade allows it.'), asCoAgent],
    rule: 'Sections 190 and 191: {s} is employed by and under the control of {a}, and the custom of the trade allows the appointment.',
  },
  {
    id: 'named-broker',
    text: '{p} told {a} to name a local property broker to sell {p}’s warehouse. {a} named {s}, who then dealt directly with {p} and took instructions from {p}.',
    answer: SUBSTITUTED,
    wrong: [err(SUB_PROPER, 'Called everyone an agent brings in a sub-agent.', '{a} named {s} under authority from {p}, and {s} is not under the control of {a}.', true), err(SUB_IMPROPER, 'Missed the authority to name a broker.', '{p} told {a} to name one.'), asCoAgent],
    rule: 'Section 194: a person named under the principal’s authority to act for the principal is an agent of the principal, not a sub-agent.',
  },
  {
    id: 'personal-skill',
    text: '{p} chose {a}, a well-known art dealer, to value a collection, and {a} promised to do the work personally. Without telling {p}, {a} passed the work to {s}. There is no trade custom allowing this and the work did not call for anyone else.',
    answer: SUB_IMPROPER,
    wrong: [err(SUB_PROPER, 'Ignored the promise to do the work personally.', 'Section 190 bars delegation here: no custom allows it and the work does not need it.', true), err(SUBSTITUTED, 'Treated the handover as a substitution.', '{p} gave no authority to name anyone.'), asCoAgent],
    rule: 'Sections 190 and 193: {a} undertook personal performance and neither exception applies, so {s} is employed without authority.',
  },
  {
    id: 'branch',
    text: '{p} appointed {a} to collect debts in many towns, knowing that {a} could not visit each one. In one distant town {a} engaged {s} to collect on the instructions of {a}, and paid {s} out of {a}’s own commission.',
    answer: SUB_PROPER,
    wrong: [err(SUB_IMPROPER, 'Overlooked what the nature of the agency needs.', 'Section 190 allows a sub-agent where the nature of the agency requires one.', true), err(SUBSTITUTED, 'Treated help on the ground as a substitution.', '{s} works under the control of {a}.'), asCoAgent],
    rule: 'Sections 190 and 191: the nature of the agency requires help, and {s} acts under the control of {a}.',
  },
];

export const STATUS_KEY: Record<string, string> = {
  port: 'A sub-agent properly appointed',
  'named-broker': 'A substituted agent',
  'personal-skill': 'A sub-agent appointed without authority',
  branch: 'A sub-agent properly appointed',
};

export const mcqStatusTemplate = bankMcq({
  id: 'L10.mcq-sub-or-substituted',
  conceptId: 'c4',
  difficulty: 'easy',
  ask: 'What is the status of the person the agent brought in?',
  scenarios: STATUS_BANK,
  key: STATUS_KEY,
  hints: ['Whose control is that person under?', 'Did the principal, the custom of the trade or the nature of the agency allow the step?'],
});

// ---------------------------------------------------------------- c4: who answers to the principal

const AGENT_ONLY = 'Only from {a}';
const HELPER_ONLY = 'Only from {s}';
const EITHER = 'From either {a} or {s}';
const NEITHER = 'From neither of them';

export const LIABILITY_BANK: McqScenario[] = [
  {
    id: 'proper-negligent',
    text: 'With the authority of {p}, {a} appointed {s} as a sub-agent to sell goods of {p}. {s} negligently sold on credit to a buyer who could not pay, and {p} lost money.',
    answer: AGENT_ONLY,
    wrong: [
      err(HELPER_ONLY, 'Sent the principal after the person at fault.', 'A properly appointed sub-agent does not answer to the principal for negligence.', true),
      err(EITHER, 'Thought the fraud rule covers negligence.', 'Section 192 makes the sub-agent answer to the principal only for fraud or wilful wrong.'),
      err(NEITHER, 'Thought a proper appointment frees the agent.', 'Section 192 keeps the agent responsible for the sub-agent’s acts.'),
    ],
    rule: 'Section 192: the agent answers to the principal for what the sub-agent does; the sub-agent answers to the principal only in cases of fraud or wilful wrong.',
  },
  {
    id: 'proper-fraud',
    text: 'With the authority of {p}, {a} appointed {s} as a sub-agent to collect rent for {p}. {s} collected the rent, forged a receipt and kept the money.',
    answer: EITHER,
    wrong: [
      err(AGENT_ONLY, 'Applied the negligence rule to a fraud.', 'Section 192 makes the sub-agent answer to the principal for fraud or wilful wrong.', true),
      err(HELPER_ONLY, 'Thought the sub-agent’s fraud frees the agent.', 'The agent remains responsible to the principal for the sub-agent’s acts.'),
      err(NEITHER, 'Thought a fraud falls outside the agency altogether.', 'Both are answerable under Section 192.'),
    ],
    rule: 'Section 192: the agent answers to the principal for what the sub-agent does, and the sub-agent also answers to the principal in cases of fraud or wilful wrong.',
  },
  {
    id: 'improper',
    text: 'Although {a} had promised to do the work personally, {a} handed it to {s} without any authority from {p}, and no trade custom allowed this. {s} carelessly lost goods of {p}.',
    answer: AGENT_ONLY,
    wrong: [
      err(EITHER, 'Thought the person at fault must also answer to the principal.', 'Section 193 says that person is not responsible to the principal.', true),
      err(HELPER_ONLY, 'Treated {s} as the principal’s agent.', '{p} never appointed {s} or authorised anyone to do so.'),
      err(NEITHER, 'Thought an unauthorised handover leaves no one answerable.', 'Section 193 makes the agent responsible to the principal.'),
    ],
    rule: 'Section 193: the agent stands as principal towards a person employed without authority and is responsible to the principal; that person is not responsible to the principal.',
  },
  {
    id: 'substituted-careful',
    text: '{p} authorised {a} to name a valuer to act for {p}. After careful enquiry {a} named {s}, who had a good name in the trade. {s} later valued the property carelessly, and {p} lost money.',
    answer: HELPER_ONLY,
    wrong: [
      err(AGENT_ONLY, 'Applied the sub-agent rule to a substituted agent.', 'Section 195 relieves an agent who chose with ordinary prudence.', true),
      err(EITHER, 'Thought the agent always answers for the person named.', 'The agent’s duty is care in choosing, and {a} took that care.'),
      err(NEITHER, 'Thought no one answers once the agent is relieved.', '{s} is the principal’s own agent and answers for negligence.'),
    ],
    rule: 'Sections 194 and 195: {s} is an agent of {p}, and {a}, having used ordinary prudence in choosing, is not responsible for the negligence of {s}.',
  },
  {
    id: 'substituted-careless',
    text: '{p} authorised {a} to name a valuer to act for {p}. Without any enquiry {a} named {s}, whose poor record any prudent person would have found. {s} valued the property carelessly, and {p} lost money.',
    answer: EITHER,
    wrong: [
      err(HELPER_ONLY, 'Forgot the agent’s duty of care in choosing.', 'Section 195 relieves the agent only if ordinary prudence was used.', true),
      err(AGENT_ONLY, 'Thought a substituted agent does not answer to the principal.', '{s} is the principal’s own agent under Section 194.'),
      err(NEITHER, 'Thought the authority to name someone ends all liability.', 'The authority did not excuse a careless choice or careless work.'),
    ],
    rule: 'Section 194 makes {s} the agent of {p}, answerable for negligence; Section 195 relieves {a} only if ordinary prudence was used in choosing, which it was not.',
  },
];

export const LIABILITY_KEY: Record<string, string> = {
  'proper-negligent': 'Only from {a}',
  'proper-fraud': 'From either {a} or {s}',
  improper: 'Only from {a}',
  'substituted-careful': 'Only from {s}',
  'substituted-careless': 'From either {a} or {s}',
};

export const mcqLiabilityTemplate = bankMcq({
  id: 'L10.mcq-delegate-liability',
  conceptId: 'c4',
  difficulty: 'complex',
  ask: 'From whom can the principal recover the loss?',
  scenarios: LIABILITY_BANK,
  key: LIABILITY_KEY,
  hints: ['First decide: proper sub-agent, sub-agent without authority, or substituted agent.', 'Then ask whether the wrong was negligence or fraud, and how carefully the person was chosen.'],
  version: 2,
});

// ---------------------------------------------------------------- c7: how far the principal is bound

const WHOLLY = 'Wholly bound';
const IN_PART = 'Bound only for the part within authority';
const NOT_AT_ALL = 'Not bound at all';
const IF_UNPAID = 'Bound only if the agent cannot pay';

export const BOUND_BANK: McqScenario[] = [
  {
    id: 'within',
    text: '{p} authorised {a} to buy up to 500 bags of cement. {a} bought 400 bags from {t} in the name of {p}.',
    answer: WHOLLY,
    wrong: [
      err(IF_UNPAID, 'Thought the agent is liable first.', 'Under Section 226 the contract is the principal’s own.', true),
      err(IN_PART, 'Saw an excess that is not there.', '400 bags is within the limit.'),
      err(NOT_AT_ALL, 'Thought the principal must sign personally.', 'A contract through an agent binds as if the principal made it.'),
    ],
    rule: 'Section 226: a contract made through an agent within authority has the same legal consequences as if the principal had made it in person.',
  },
  {
    id: 'separable',
    text: '{p} authorised {a} to buy 200 chairs. From {t}, {a} bought the 200 chairs and also 50 tables, each at its own stated price.',
    answer: IN_PART,
    wrong: [
      err(WHOLLY, 'Thought an agent’s whole deal binds the principal.', 'Section 227 cuts off the separable excess.', true),
      err(NOT_AT_ALL, 'Applied the rule for an inseparable excess.', 'The chairs and tables are priced apart and can be separated.'),
      err(IF_UNPAID, 'Made the principal’s liability depend on the agent.', 'The Act has no such condition.'),
    ],
    rule: 'Section 227: when the part within authority can be separated from the part beyond it, only the part within authority binds, as between agent and principal.',
  },
  {
    id: 'inseparable',
    text: '{p} authorised {a} to buy 200 chairs. From {t}, {a} bought 200 chairs and 50 tables together for one lump sum, with no separate prices.',
    answer: NOT_AT_ALL,
    wrong: [
      err(IN_PART, 'Applied the separable rule.', 'With one lump sum the excess cannot be separated.', true),
      err(WHOLLY, 'Thought an agent’s whole deal binds the principal.', 'Section 228 lets the principal refuse an inseparable excess.'),
      err(IF_UNPAID, 'Made the principal’s liability depend on the agent.', 'The Act has no such condition.'),
    ],
    rule: 'Section 228: where what is beyond the authority cannot be separated from what is within it, the principal is not bound to recognise the transaction.',
  },
  {
    id: 'pretender',
    text: '{a} told {t} that {a} was the agent of {p}, which was untrue. {p} had never met {a} and had said and done nothing about it. {a} bought goods from {t} in the name of {p}, and {p} refuses to ratify.',
    answer: NOT_AT_ALL,
    wrong: [
      err(WHOLLY, 'Thought a claim of agency is enough.', 'Authority comes from the principal, not from the agent’s claim.', true),
      err(IN_PART, 'Tried to split a deal with no authority at all.', 'No part of it was within any authority.'),
      err(IF_UNPAID, 'Made the principal stand behind the pretender.', 'Section 235 makes the pretender liable to the third person.'),
    ],
    rule: 'No authority, no conduct by {p} and no ratification mean {p} is not bound; Section 235 makes {a} liable to compensate {t}.',
  },
];

export const BOUND_KEY: Record<string, string> = {
  within: 'Wholly bound',
  separable: 'Bound only for the part within authority',
  inseparable: 'Not bound at all',
  pretender: 'Not bound at all',
};

export const mcqBoundTemplate = bankMcq({
  id: 'L10.mcq-principal-bound',
  conceptId: 'c7',
  difficulty: 'medium',
  ask: 'How far is the principal bound?',
  scenarios: BOUND_BANK,
  key: BOUND_KEY,
  hints: ['Compare what was done with what was authorised.', 'If there is an excess, can it be separated?'],
});

// ---------------------------------------------------------------- c8: undisclosed principal and agent's personal liability

const ONLY_PRINCIPAL = 'Only {p}';
const ONLY_AGENT = 'Only {a}';
const EITHER_OR_BOTH = 'Either {a} or {p}, or both';
const NEITHER_LIABLE = 'Neither of them';

export const UNNAMED_BANK: McqScenario[] = [
  {
    id: 'named',
    text: '{a} told {t}, “I am buying this timber as agent for {p}”, and bought on credit within authority. Nothing in the contract makes {a} personally liable. The price is unpaid.',
    answer: ONLY_PRINCIPAL,
    wrong: [
      err(EITHER_OR_BOTH, 'Applied Section 233 where the agent is not personally liable.', 'The agent named the principal and no exception in Section 230 applies.', true),
      err(ONLY_AGENT, 'Thought the person who signs must pay.', 'Section 230 says an agent is not personally bound by default.'),
      err(NEITHER_LIABLE, 'Thought the use of an agent leaves no one bound.', 'The contract is the principal’s under Section 226.'),
    ],
    rule: 'Section 230: unless a contract says so, an agent is not personally bound by contracts made for the principal, and Section 226 binds {p}.',
  },
  {
    id: 'unnamed',
    text: '{a} told {t}, “I am buying for a client whose name I cannot give”, and bought timber on credit within authority from {p}. {t} later learned that {p} was the client. The price is unpaid.',
    answer: EITHER_OR_BOTH,
    wrong: [
      err(ONLY_PRINCIPAL, 'Applied the default rule to an exception.', 'Withholding the name makes {a} personally liable under Section 230.', true),
      err(ONLY_AGENT, 'Thought the principal escapes by staying unnamed.', 'Section 233 keeps the principal liable.'),
      err(NEITHER_LIABLE, 'Thought secrecy spoils the contract.', 'The contract stands.'),
    ],
    rule: 'Section 230 presumes personal liability where the agent keeps back the principal’s name, and Section 233 lets {t} hold either of them, or both, liable.',
  },
  {
    id: 'abroad',
    text: '{a}, acting within authority, bought spices on credit from {t} in India for {p}, a merchant resident in Dubai, and named {p} to {t}. Nothing was said about personal liability. The price is unpaid.',
    answer: EITHER_OR_BOTH,
    wrong: [
      err(ONLY_PRINCIPAL, 'Thought naming the principal always frees the agent.', 'Section 230 presumes personal liability for goods bought for a merchant resident abroad.', true),
      err(ONLY_AGENT, 'Thought a principal abroad cannot be liable.', 'Section 233 allows {t} to hold the principal too.'),
      err(NEITHER_LIABLE, 'Thought a foreign element defeats the contract.', 'The contract stands.'),
    ],
    rule: 'Section 230 presumes personal liability where an agent buys goods for a merchant resident abroad, and Section 233 lets {t} hold either of them, or both, liable.',
  },
  {
    id: 'cannot-sue',
    text: '{a} bought furniture on credit from {t} for {p}, and named {p} to {t}. By law {p} cannot be sued in any court in India. Nothing was said about personal liability. The price is unpaid.',
    answer: ONLY_AGENT,
    wrong: [
      err(ONLY_PRINCIPAL, 'Thought disclosure always frees the agent.', 'A disclosed principal who cannot be sued is a listed exception in Section 230.', true),
      err(EITHER_OR_BOTH, 'Overlooked that {p} cannot be sued.', 'Section 233 gives a choice, but a principal who cannot be sued is no real choice.'),
      err(NEITHER_LIABLE, 'Thought {t} is left without a remedy.', 'Section 230 gives {t} the agent.'),
    ],
    rule: 'Section 230 presumes personal liability where the principal, though disclosed, cannot be sued, so the only person {t} can sue is {a}.',
  },
  {
    id: 'looked-to-agent',
    text: '{a} bought cloth on credit from {t} without naming {p}. Later {t}, knowing the truth, told {p}, “I will look only to {a} for the price.” Relying on this, {p} paid {a} in full and {a} kept the money.',
    answer: ONLY_AGENT,
    wrong: [
      err(EITHER_OR_BOTH, 'Applied Section 233 and ignored the inducement.', 'Section 234 stops {t} holding {p} liable after inducing that belief.', true),
      err(ONLY_PRINCIPAL, 'Thought payment to the agent changes who owes the seller.', '{a} is personally liable and {t} chose to look to {a}.'),
      err(NEITHER_LIABLE, 'Thought payment by {p} ended the debt.', 'The money never reached {t}.'),
    ],
    rule: 'Section 234: a person who induces the principal to act on the belief that the agent only will be held liable cannot afterwards hold the principal liable.',
  },
];

export const UNNAMED_KEY: Record<string, string> = {
  named: 'Only {p}',
  unnamed: 'Either {a} or {p}, or both',
  abroad: 'Either {a} or {p}, or both',
  'cannot-sue': 'Only {a}',
  'looked-to-agent': 'Only {a}',
};

export const mcqUnnamedTemplate = bankMcq({
  id: 'L10.mcq-who-pays-seller',
  conceptId: 'c8',
  difficulty: 'medium',
  ask: 'Whom can the seller sue for the price?',
  scenarios: UNNAMED_BANK,
  key: UNNAMED_KEY,
  hints: ['Start with the default rule in Section 230, then test the three exceptions.', 'If the agent is personally liable, go to Sections 233 and 234.'],
  version: 3,
});

// ---------------------------------------------------------------- c9: effect of ending the agency

export const scenarioTemplates: Template[] = [
  mcqAgencyTypeTemplate,
  mcqStatusTemplate,
  mcqLiabilityTemplate,
  mcqBoundTemplate,
  mcqUnnamedTemplate,
];
