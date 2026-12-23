/**
 * L04 free consent templates: coercion and undue influence (c3), fraud and misrepresentation (c4),
 * mistake (c5) and the void-or-voidable effect of each flaw (c8).
 */
import type { McqQuestion } from '@/content/types';
import type { Template } from '../api';
import {
  FACTOR_ASK,
  SCENARIOS,
  STATUS_ASK,
  factorCase,
  statusCase,
} from './L04.scenarios';
import {
  ACT,
  MINOR_AGE,
  caseMcqTemplate,
  err,
  fill,
  findOne,
  mcqBody,
  mcqOk,
  meta,
  optionText,
  pickVars,
  tfTemplate,
  wrong,
  type Body,
  type McqCase,
} from './L04.shared';

const withKeys = (prefix: string) => SCENARIOS.filter((s) => s.key.startsWith(prefix));

// ---------------------------------------------------------------- c3: coercion or undue influence

export const mcqCoercionUndueTemplate = caseMcqTemplate({
  id: 'L04.mcq-coercion-or-undue-influence',
  version: 2,
  conceptId: 'c3',
  difficulty: 'easy',
  ask: FACTOR_ASK,
  cases: [...withKeys('co-'), ...withKeys('ui-')].map(factorCase),
  hints: ['Was a crime threatened, or property held back? That points to coercion.', 'Did one party use a position of trust or authority, or the weakness of the other, for an unfair bargain? That points to undue influence.'],
});

interface Relation {
  text: string;
  presumed: boolean;
  mistake: string;
  why: string;
}

const RELATIONS: Relation[] = [
  { text: '{B} is the spiritual guide of {A}.', presumed: true, mistake: '', why: '' },
  { text: '{B} is the doctor treating {A} for an illness.', presumed: true, mistake: '', why: '' },
  { text: '{B} is the lawyer of {A} in a property dispute.', presumed: true, mistake: '', why: '' },
  { text: '{B} is a trustee and {A} is the beneficiary.', presumed: true, mistake: '', why: '' },
  { text: '{B} is the guardian of {A}.', presumed: true, mistake: '', why: '' },
  {
    text: '{B} has been the spouse of {A} for ten years.',
    presumed: false,
    mistake: 'Presumed domination between spouses.',
    why: 'The law raises no presumption that one spouse dominates the will of the other; domination must be proved on the facts.',
  },
  {
    text: '{B} is the landlord of the house in which {A} lives.',
    presumed: false,
    mistake: 'Presumed domination between landlord and tenant.',
    why: 'A landlord holds no authority or trust over a tenant that the law presumes; domination must be proved.',
  },
  {
    text: '{B} is a creditor to whom {A} has long owed money.',
    presumed: false,
    mistake: 'Presumed domination between creditor and debtor.',
    why: 'Owing money does not by itself give the creditor the power to dominate the debtor.',
  },
  {
    text: '{B} is the shopkeeper from whom {A} buys groceries.',
    presumed: false,
    mistake: 'Presumed domination in an ordinary sale.',
    why: 'Buyer and seller deal at arm’s length; no relation of trust or authority arises.',
  },
];

const PRESUMED_ASK = 'In which of these cases does the law presume that {B} can dominate the will of {A}?';

export const mcqPresumedTemplate: Template<McqQuestion> = {
  ...meta('L04.mcq-presumed-domination', 'c3', 'mcq', 'medium', 1, 2),
  generate(rng): Body<McqQuestion> | null {
    const v = pickVars(rng);
    const right = rng.pick(RELATIONS.filter((r) => r.presumed));
    const spouse = RELATIONS.find((r) => r.text.includes('spouse'));
    const others = rng.shuffle(RELATIONS.filter((r) => !r.presumed && r !== spouse)).slice(0, 2);
    if (spouse === undefined) return null;
    return mcqBody(rng, {
      prompt: { text: fill(PRESUMED_ASK, v) },
      conventions: [ACT],
      hints: ['Section 16(2) deems a person able to dominate another who holds real or apparent authority over the other, stands in a fiduciary relation, or deals with someone weakened by age, illness or distress.', 'A fiduciary relation is one of trust and confidence, such as doctor and patient.'],
      working: [{ title: 'Apply Section 16(2)', text: `${fill(right.text, v)} That is a relation of authority or trust, so domination is presumed.` }],
      explanation: `${fill(right.text, v)} This is a relation of trust or authority covered by Section 16(2); in the other cases domination must be proved on the facts.`,
      correct: fill(right.text, v),
      errors: [spouse, ...others].map((r, i) => err(fill(r.text, v), r.mistake, r.why, i === 0 ? true : undefined)),
    });
  },
  verify(q) {
    const names = /^In which of these cases does the law presume that (.+?) can dominate the will of (.+?)\?$/.exec(q.prompt.text);
    if (names === null) return false;
    const read = q.options.map((o) => findOne(RELATIONS, (r) => r.text, o.text));
    if (read.some((h) => h === null || h.vars.A !== names[2] || h.vars.B !== names[1])) return false;
    const presumed = q.options.filter((_, i) => read[i]?.item.presumed === true);
    const key = q.errors.find((e) => e.key === true);
    return presumed.length === 1 && presumed[0]?.id === q.answer && mcqOk(q, optionText(q, q.answer)) && key !== undefined && optionText(q, key.value).includes('spouse');
  },
};

export const tfCoercionUndueTemplate = tfTemplate({
  id: 'L04.tf-coercion-undue-influence',
  version: 2,
  conceptId: 'c3',
  difficulty: 'easy',
  hints: ['Coercion: a threat of a crime or unlawful detaining of property (Section 15).', 'Undue influence: a dominant position used for an unfair advantage (Section 16).'],
  items: [
    {
      statement: 'An outsider to the contract may use coercion, and the threat may be aimed at an outsider too.',
      answer: true,
      reason: 'Section 15 makes it immaterial who uses the coercion and against whom, so a threat by or against an outsider is still coercion.',
      mistake: 'Thought coercion must come from the other party.',
      why: 'Coercion may be employed by any person against any person.',
    },
    {
      statement: 'If {B} refuses to return goods belonging to {A} unless {A} signs a new agreement, the consent of {A} is caused by coercion.',
      answer: true,
      reason: 'Unlawfully detaining, or threatening to detain, any property to make a person enter into an agreement is coercion under Section 15.',
      mistake: 'Thought coercion needs a threat of physical harm.',
      why: 'Unlawful detaining of property is also coercion under Section 15.',
    },
    {
      statement: 'A contract induced by undue influence is voidable, and the court may set it aside absolutely or on terms it thinks just.',
      answer: true,
      reason: 'Under Section 19A such a contract is voidable at the option of the party influenced, and the court may set it aside absolutely or on just terms where that party received a benefit.',
      mistake: 'Thought the court can only cancel the contract outright.',
      why: 'Section 19A lets the court set the contract aside on just terms, for example requiring a benefit received to be returned.',
    },
    {
      statement: 'Where {B} can dominate the will of {A} and their contract appears unconscionable, {B} must prove that undue influence was not used.',
      answer: true,
      reason: 'Under Section 16(3) the burden of proving that the contract was not induced by undue influence lies on the dominant party.',
      mistake: 'Put the burden of proof on the weaker party.',
      why: 'Section 16(3) shifts the burden to the dominant party when the bargain appears unconscionable.',
    },
    {
      statement: 'Coercion is committed only when the threat comes from the other party to the contract.',
      answer: false,
      reason: 'Section 15 makes it immaterial who uses the coercion, so a threat by a stranger to the contract is also coercion.',
      mistake: 'Thought coercion must come from the other party.',
      why: 'Coercion may be employed by any person, even one who is not a party.',
    },
    {
      statement: 'An agreement that {A} signs because {B} threatened to burn down the shop of {A} is void.',
      answer: false,
      reason: 'Consent caused by coercion makes the agreement voidable at the option of {A} under Section 19, not void.',
      mistake: 'Treated coercion as making the agreement void.',
      why: 'A contract caused by coercion is voidable at the option of the party coerced; it stands until that party avoids it.',
    },
    {
      statement: 'The law presumes that one spouse dominates the will of the other.',
      answer: false,
      reason: 'No presumption of undue influence arises between spouses; domination must be proved on the facts.',
      mistake: 'Presumed domination between spouses.',
      why: 'The relations in which domination is presumed are those of authority or trust, such as doctor and patient; marriage is not one of them.',
    },
    {
      statement: 'Undue influence requires a threat to commit an act forbidden by the criminal law.',
      answer: false,
      reason: 'A threat of a crime is coercion; undue influence is the use of a dominant position, such as authority or trust, to gain an unfair advantage (Section 16).',
      mistake: 'Mixed up undue influence with coercion.',
      why: 'Undue influence works through a relationship, not a threat.',
    },
  ],
});

// ---------------------------------------------------------------- c4: fraud or misrepresentation

export const mcqFraudMisrepTemplate = caseMcqTemplate({
  id: 'L04.mcq-fraud-or-misrepresentation',
  version: 2,
  conceptId: 'c4',
  difficulty: 'medium',
  ask: FACTOR_ASK,
  cases: [...withKeys('fr-'), ...withKeys('mr-'), ...withKeys('no-')].map(factorCase),
  hints: ['Did the person know the statement was false, or actively hide something? That is fraud.', 'A false statement believed to be true is misrepresentation; mere silence or an honest opinion is neither.'],
});

export const tfFraudMisrepTemplate = tfTemplate({
  id: 'L04.tf-fraud-misrepresentation',
  version: 2,
  conceptId: 'c4',
  difficulty: 'medium',
  hints: ['Fraud needs an intention to deceive; misrepresentation is innocent.', 'Mere silence is not fraud unless there is a duty to speak or the silence is equivalent to speech.'],
  items: [
    {
      statement: 'Mere silence about facts likely to affect the decision of the other party is not fraud, unless there is a duty to speak or the silence is itself equivalent to speech.',
      answer: true,
      reason: 'This is the Explanation to Section 17: silence is fraud only where there is a duty to speak or the silence is, in the circumstances, equivalent to speech.',
      mistake: 'Treated every silence about a defect as fraud.',
      why: 'The Explanation to Section 17 makes mere silence not fraud.',
    },
    {
      statement: 'If {B} buys goods from {A} on credit, never intending to pay, {B} commits fraud.',
      answer: true,
      reason: 'A promise made with no intention of keeping it is fraud under Section 17.',
      mistake: 'Thought fraud needs a false statement about an existing fact.',
      why: 'Section 17 expressly includes a promise made with no intention of keeping it.',
    },
    {
      statement: 'Misrepresentation differs from fraud because the person making the false statement believes it to be true.',
      answer: true,
      reason: 'Under Section 18 misrepresentation is innocent, made in the belief that it is true, while fraud under Section 17 is made with intent to deceive.',
      mistake: 'Treated fraud and misrepresentation as the same.',
      why: 'The difference is the intention to deceive, which only fraud has.',
    },
    {
      statement: 'A party whose consent was caused by fraud may rescind the contract and may also claim damages.',
      answer: true,
      reason: 'A contract caused by fraud is voidable under Section 19, and the deceived party may also claim damages for the fraud.',
      mistake: 'Gave the deceived party rescission only.',
      why: 'Damages are available for fraud in addition to rescission.',
    },
    {
      statement: 'Every statement of opinion that later proves wrong is a misrepresentation.',
      answer: false,
      reason: 'An honest statement of opinion is not a statement of fact, so it is not a misrepresentation even if it proves wrong.',
      mistake: 'Treated an opinion as a statement of fact.',
      why: 'Misrepresentation under Section 18 needs a false assertion of fact.',
    },
    {
      statement: 'A contract caused by misrepresentation is void from the start.',
      answer: false,
      reason: 'Under Section 19 a contract caused by misrepresentation is voidable at the option of the party misled, not void.',
      mistake: 'Treated misrepresentation as making the contract void.',
      why: 'A defect of consent makes a contract voidable; it stands until the misled party avoids it.',
    },
    {
      statement: '{B} commits fraud only by saying something false in words; hiding a defect in goods sold to {A} is not fraud.',
      answer: false,
      reason: 'Active concealment of a fact by one who knows it is fraud under Section 17, even without any false words.',
      mistake: 'Thought fraud needs a spoken or written lie.',
      why: 'Section 17 includes active concealment of a fact.',
    },
    {
      statement: 'A seller who knows of a defect in the goods and says nothing about it always commits fraud.',
      answer: false,
      reason: 'Mere silence is not fraud unless there is a duty to speak or the silence is equivalent to speech (Explanation to Section 17).',
      mistake: 'Treated mere silence as fraud.',
      why: 'Silence becomes fraud only where there is a duty to speak or it amounts to speech.',
    },
  ],
});

const REMEDY_CASES: McqCase[] = [
  {
    facts: '{B} sells a used car to {A} for {X}, stating that the car has never been in an accident, though {B} knows it was badly damaged in one last year.',
    correct: 'Rescind the contract, and claim damages for the fraud as well.',
    wrongs: [
      wrong('Rescind the contract, but without any claim for damages.', 'Gave only the remedy for an innocent misrepresentation.', 'Because {B} knew the statement was false, {A} may claim damages for fraud as well as rescind.', true),
      wrong('None is needed: a contract caused by fraud is void from the start.', 'Treated fraud as making the contract void.', 'Fraud makes the contract voidable at the option of {A}; it stands until {A} avoids it.'),
      wrong('Claim damages only, as a contract once performed cannot be rescinded.', 'Denied rescission after the sale.', 'Section 19 lets {A} rescind a contract whose consent was caused by fraud.'),
    ],
    explain: '{B} knowingly made a false statement of fact, which is fraud: under Section 19 {A} may rescind, or affirm and be put in the position as if the statement were true, and may also claim damages for the fraud.',
  },
  {
    facts: '{B} tells {A} that a packing machine turns out 500 packets an hour, honestly relying on an old brochure. It actually turns out 350. {A} buys the machine for {X}.',
    correct: 'Rescind the contract, but without any claim for fraud.',
    wrongs: [
      wrong('Rescind the contract, and claim damages for fraud as well.', 'Treated an honest false statement as fraud.', '{B} believed the statement, so there was no fraud and no damages for deceit.', true),
      wrong('None: a statement made honestly never gives a remedy.', 'Thought an honest mistake by the seller gives the buyer nothing.', 'A false statement made innocently is misrepresentation, and the contract is voidable at the option of {A}.'),
      wrong('None is needed: the contract was void from the very start.', 'Treated misrepresentation as making the contract void.', 'Misrepresentation makes the contract voidable, not void.'),
    ],
    explain: '{B} made a false statement believing it true, which is misrepresentation: under Section 19 {A} may rescind, or affirm and be put in the position as if the statement were true; damages for fraud are not available because there was no intention to deceive.',
  },
  {
    facts: '{B}, selling a flat to {A} for {X}, honestly says that its carpet area is 900 square feet. The sale agreement, which {A} read before signing, gives the carpet area as 750 square feet.',
    correct: 'None: {A} could have found the truth with ordinary care.',
    wrongs: [
      wrong('Rescind the contract, as {B} made a misrepresentation.', 'Missed the exception to Section 19.', 'A contract is not voidable for misrepresentation if the party misled could have found the truth with ordinary care; the agreement {A} read gave the true area.', true),
      wrong('Rescind the contract, and claim damages for fraud as well.', 'Treated an honest statement as fraud.', '{B} believed the statement, and in any case {A} could have found the truth by reading the agreement.'),
      wrong('None is needed: the contract is void for a mistake of fact.', 'Called it a shared mistake.', 'The true area was written in the agreement; there was no shared mistake about an essential fact.'),
    ],
    explain: 'Under the Exception to Section 19, a contract caused by misrepresentation stands if the party misled could have found the truth with ordinary care; {A} read an agreement that stated the true area.',
  },
  {
    facts: '{A}, aged 84 and weak after a long illness, depends on {B}, a relative, for daily care. {B} gets {A} to sign an agreement selling a farm to {B} for {X}, about half its value.',
    correct: 'Have the agreement set aside, on just terms if the court so orders.',
    wrongs: [
      wrong('None is needed: such an agreement is void from the very start.', 'Treated undue influence as making the agreement void.', 'Undue influence makes the agreement voidable at the option of {A} under Section 19A, not void.', true),
      wrong('None: {A} was an adult, signed the agreement and is bound by it.', 'Took a signature as proof of free consent.', 'A signature obtained by undue influence does not show free consent; the agreement is voidable.'),
      wrong('Claim damages from {B} for fraud, but leave the agreement standing.', 'Treated undue influence as fraud.', '{B} made no false statement; the remedy for undue influence is to have the agreement set aside under Section 19A.'),
    ],
    explain: 'The consent of {A} was caused by undue influence, so {A} may avoid the agreement under Section 19A. The court may set it aside outright or, if {A} received a benefit, on just terms.',
  },
];

export const mcqRemedyTemplate = caseMcqTemplate({
  id: 'L04.mcq-consent-remedy',
  conceptId: 'c4',
  difficulty: 'complex',
  ask: 'What remedy does {A} have?',
  cases: REMEDY_CASES,
  hints: ['First name the factor that affected the consent, if any.', 'Fraud and misrepresentation both let the party misled rescind, or affirm and be put in the position as if the statement were true; only fraud adds damages, and a party who could have found the truth with ordinary care cannot avoid for misrepresentation.'],
  version: 3,
});

// ---------------------------------------------------------------- c5: mistake

export const mcqMistakeTemplate = caseMcqTemplate({
  id: 'L04.mcq-mistake-effect',
  version: 2,
  conceptId: 'c5',
  difficulty: 'medium',
  ask: STATUS_ASK,
  cases: withKeys('mi-').map(statusCase),
  hints: ['Were both parties mistaken, or only one?', 'Was the mistake about a fact essential to the agreement, about Indian law, about foreign law, or only about value?'],
});

export const tfMistakeTemplate = tfTemplate({
  id: 'L04.tf-mistake',
  version: 2,
  conceptId: 'c5',
  difficulty: 'medium',
  hints: ['Section 20: both parties mistaken about an essential fact makes the agreement void.', 'Section 21: a mistake of Indian law does not make a contract voidable; a mistake of foreign law counts as a mistake of fact.'],
  items: [
    {
      statement: 'An agreement is void where both parties are wrong about an essential fact.',
      answer: true,
      reason: 'This is Section 20: an agreement is void when both parties are mistaken about an essential fact.',
      mistake: 'Thought a mistake never affects a contract.',
      why: 'Section 20 makes an agreement void for a shared mistake about an essential fact.',
    },
    {
      statement: 'A contract is not voidable merely because {A} alone was mistaken about a fact.',
      answer: true,
      reason: 'Under Section 22 a mistake of fact made by one party alone does not make a contract voidable.',
      mistake: 'Thought a mistake by one party lets that party avoid the contract.',
      why: 'Section 22 protects the other party from a mistake that party did not share.',
    },
    {
      statement: 'A mistake about the law of a foreign country is treated like a mistake of fact.',
      answer: true,
      reason: 'Section 21 puts a mistake about a foreign law on the footing of a mistake of fact.',
      mistake: 'Treated foreign law like Indian law.',
      why: 'Only a mistake of Indian law leaves the contract standing; foreign law is treated as fact.',
    },
    {
      statement: 'An erroneous opinion of both parties about the value of the thing sold is not a mistake as to a matter of fact.',
      answer: true,
      reason: 'The Explanation to Section 20 says that a wrong opinion about the value of the subject matter is not a mistake of fact.',
      mistake: 'Treated a wrong valuation as a mistake of fact.',
      why: 'A wrong opinion about value does not make the agreement void.',
    },
    {
      statement: 'A contract is voidable at the option of {A} where {A} alone was mistaken about a matter of fact.',
      answer: false,
      reason: 'Under Section 22 a mistake of fact made by one party alone does not make a contract voidable.',
      mistake: 'Let a party avoid a contract for a mistake only that party made.',
      why: 'Section 22 says a one-sided mistake of fact does not make the contract voidable.',
    },
    {
      statement: 'A mistake of both parties about an essential fact makes the agreement voidable.',
      answer: false,
      reason: 'Under Section 20 such an agreement is void, not voidable, because there was never a real meeting of minds on an essential fact.',
      mistake: 'Called a bilateral mistake voidable.',
      why: 'A shared mistake about an essential fact makes the agreement void.',
    },
    {
      statement: 'A contract made under a mistake as to a law in force in India is void.',
      answer: false,
      reason: 'Under Section 21 a mistake about Indian law does not make a contract voidable.',
      mistake: 'Treated a mistake of Indian law like a mistake of fact.',
      why: 'Everyone is taken to know the law of the land, so the contract stands.',
    },
    {
      statement: 'If {A} and {B} both believe a painting is worth {X} and it is later found to be worth far less, the sale is void for mistake.',
      answer: false,
      reason: 'A wrong opinion about the value of the subject matter is not a mistake of fact (Explanation to Section 20), so the sale stands.',
      mistake: 'Treated a wrong valuation as a mistake of fact.',
      why: 'The Explanation to Section 20 excludes opinions of value.',
    },
  ],
});

// ---------------------------------------------------------------- c8: void or voidable

export const mcqVoidOrVoidableTemplate = caseMcqTemplate({
  id: 'L04.mcq-void-or-voidable',
  version: 2,
  conceptId: 'c8',
  difficulty: 'medium',
  ask: STATUS_ASK,
  cases: SCENARIOS.map(statusCase),
  hints: ['Lack of capacity, a shared mistake of fact, an unlawful object or a wager makes the agreement void.', 'Coercion, undue influence, fraud and misrepresentation give the party whose consent was not free a choice to avoid it.'],
  conventions: [ACT, MINOR_AGE],
});

export const tfVoidOrVoidableTemplate = tfTemplate({
  id: 'L04.tf-void-or-voidable',
  version: 2,
  conceptId: 'c8',
  difficulty: 'easy',
  hints: ['A void agreement has no legal effect at all.', 'A voidable contract stands until the party with the option chooses to avoid it.'],
  conventions: [ACT, MINOR_AGE],
  items: [
    {
      statement: 'An agreement made with a minor is void, while a contract caused by coercion is voidable.',
      answer: true,
      reason: 'A minor is not competent to contract (Section 11), so the agreement is void; coercion only takes away free consent, which makes the contract voidable (Section 19).',
      mistake: 'Treated both flaws alike.',
      why: 'Lack of capacity makes an agreement void; lack of free consent makes it voidable.',
    },
    {
      statement: 'A contract that {A} entered into because of fraud by {B} remains valid until {A} chooses to avoid it.',
      answer: true,
      reason: 'A contract caused by fraud is voidable at the option of the party deceived (Section 19), so it binds until that party avoids it.',
      mistake: 'Treated a voidable contract as void.',
      why: 'A voidable contract is enforceable until the party with the option avoids it.',
    },
    {
      statement: 'A contract induced by undue influence is voidable at the option of the party who was influenced.',
      answer: true,
      reason: 'Section 19A makes a contract induced by undue influence voidable at the option of the party who was influenced.',
      mistake: 'Treated undue influence as making the contract void.',
      why: 'Undue influence is a defect of consent, which makes the contract voidable.',
    },
    {
      statement: 'An agreement by way of wager between {A} and {B} is void.',
      answer: true,
      reason: 'Section 30 declares agreements by way of wager void.',
      mistake: 'Thought a freely made bet is binding.',
      why: 'However freely made, a wager is void under Section 30.',
    },
    {
      statement: 'A contract caused by misrepresentation is void from the start.',
      answer: false,
      reason: 'Misrepresentation lets the party misled avoid the contract (Section 19); it does not make the contract void.',
      mistake: 'Called a voidable contract void.',
      why: 'Misrepresentation affects free consent, which makes the contract voidable.',
    },
    {
      statement: 'An agreement made by a person of unsound mind is voidable at the option of that person.',
      answer: false,
      reason: 'A person of unsound mind is not competent to contract (Sections 11 and 12), so the agreement is void, not voidable.',
      mistake: 'Treated unsoundness of mind as a defect of consent.',
      why: 'Lack of capacity makes the agreement void.',
    },
    {
      statement: 'A contract that {A} signed because {B} threatened {A} can be avoided by {B}.',
      answer: false,
      reason: 'Only the party whose consent was caused by coercion, here {A}, has the option to avoid the contract (Section 19).',
      mistake: 'Gave the option to the wrongdoer.',
      why: 'The choice to avoid belongs to the party whose consent was not free.',
    },
    {
      statement: 'An agreement whose object is unlawful is voidable at the option of either party.',
      answer: false,
      reason: 'Under Section 23 an agreement with an unlawful object is void; neither party can enforce it.',
      mistake: 'Treated an unlawful object as a defect of consent.',
      why: 'An unlawful object makes the agreement void, not voidable.',
    },
  ],
});

export const consentTemplates: Template[] = [
  mcqCoercionUndueTemplate,
  mcqPresumedTemplate,
  tfCoercionUndueTemplate,
  mcqFraudMisrepTemplate,
  tfFraudMisrepTemplate,
  mcqRemedyTemplate,
  mcqMistakeTemplate,
  tfMistakeTemplate,
  mcqVoidOrVoidableTemplate,
  tfVoidOrVoidableTemplate,
] as Template[];
