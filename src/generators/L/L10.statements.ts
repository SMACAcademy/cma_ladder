/**
 * L10 true/false templates over statement banks, one bank per concept. The ids of the true statements
 * are listed apart from each bank, so verify does not simply echo it.
 */
import type { Template } from '../api';
import { bankTf, no, yes, type TfEntry } from './L10.shared';

// ---------------------------------------------------------------- c1: agent, principal and capacity

export const BASICS_BANK: TfEntry[] = [
  yes('b1', 'An agent is a person who is employed to act for another, or who represents another towards outsiders.', 'Section 182 defines an agent in this way, and calls the person represented the principal.', 'Thought an agent must be an employee on a salary.', 'The definition looks at the task and not at how the person is paid.'),
  yes('b2', 'No consideration is necessary to create an agency.', 'Section 185 says no consideration is necessary to create an agency.', 'Applied the general rule that an agreement without consideration is void.', 'Section 185 is a special rule for agency.'),
  yes('b3', 'Only a person who has reached the age of majority and is of sound mind may employ an agent.', 'Section 183 lets any person who is of the age of majority under the applicable law and of sound mind employ an agent.', 'Thought anyone may appoint an agent because the agent does the contracting.', 'Section 183 tests the capacity of the person who employs the agent.'),
  yes('b4', 'A minor may act as an agent so as to bind the principal to third persons, though the minor is not responsible to the principal.', 'Under Section 184 any person may become an agent as between the principal and third persons, but a person who is not of full age and sound mind is not responsible to the principal.', 'Thought a minor can never be an agent.', 'Section 184 limits only the minor’s responsibility to the principal.'),
  yes('b5', 'An agent authorised to carry on a business may do every lawful thing necessary for it, or usually done in conducting it.', 'Section 188 gives this authority to an agent authorised to carry on a business.', 'Thought every act of a business agent must be separately authorised.', 'Section 188 reads the usual acts of the business into the authority.'),
  no('b6', 'An agency cannot be created unless the agent is paid or promised payment.', 'Section 185 says no consideration is necessary to create an agency, so an unpaid agent is still an agent.', 'Applied the general rule on consideration to agency.', 'Agency is an exception: an unpaid agent can bind the principal.'),
  no('b7', 'A minor may validly appoint an adult agent, because the adult is the one who makes the contract.', 'Section 183 requires the person who employs the agent to be of the age of majority and of sound mind.', 'Tested the capacity of the agent and not of the principal.', 'A principal needs capacity because the agent’s act counts as the principal’s own.'),
  no('b8', 'A minor agent is answerable to the principal for negligence in the same way as an adult agent.', 'Under Section 184 a person who is not of the age of majority and of sound mind does not become an agent so as to be responsible to the principal.', 'Overlooked the protection Section 184 gives a minor agent.', 'A minor can bind the principal but does not answer to the principal.'),
  no('b9', 'An agent’s authority must always be given in express words.', 'Section 186 says an agent’s authority may be expressed or implied.', 'Forgot that authority may be implied.', 'Authority may also be inferred from the circumstances.'),
  no('b10', 'The person for whom an agent acts is called the third person.', 'Under Section 182 the person for whom the agent acts, or who is so represented, is the principal.', 'Mixed up the names of the parties.', 'The third person is the outsider the agent deals with.'),
];

export const tfBasicsTemplate = bankTf({
  id: 'L10.tf-basics',
  conceptId: 'c1',
  difficulty: 'easy',
  entries: BASICS_BANK,
  trueIds: ['b1', 'b2', 'b3', 'b4', 'b5'],
  version: 2,
  hints: ['Sections 182 to 188 hold these rules.', 'A principal needs capacity; an agent need not have it to bind the principal.'],
});

// ---------------------------------------------------------------- c2: creating an agency

export const CREATION_BANK: TfEntry[] = [
  yes('k1', 'Express authority may be given in spoken as well as in written words.', 'Section 187 counts both as express authority.', 'Thought only a written authority is express.', 'Spoken words are enough.'),
  yes('k2', 'Implied authority is worked out from the circumstances and from the usual course of dealing.', 'Section 187 calls authority implied when the circumstances show it.', 'Thought conduct can never give authority.', 'The circumstances of the case can show the authority.'),
  yes('k3', 'A principal is bound by an agent’s unauthorised act if the principal’s words or conduct led the third person to believe the act was within the agent’s authority.', 'Section 237 binds the principal in such a case: this is agency by estoppel.', 'Thought a principal can always point to the lack of real authority.', 'Having induced the belief, the principal cannot deny it.'),
  yes('k4', 'In an emergency an agent may do all acts to protect the principal from loss that a person of ordinary prudence would do in that person’s own case in similar circumstances.', 'Section 189 gives an agent this authority: it is the basis of agency by necessity.', 'Thought an agent can never go beyond instructions.', 'Section 189 widens the authority in an emergency, measured by ordinary prudence.'),
  yes('k5', 'An agency may arise after the act is done, when the person on whose behalf it was done ratifies it.', 'Under Section 196 a person may ratify acts done on that person’s behalf without knowledge or authority, with the same effects as if they had been authorised.', 'Thought an agency must exist before the act is done.', 'Ratification supplies the authority afterwards.'),
  yes('k10', 'A partner is an agent of the firm for the purposes of the firm’s business, because the law itself treats a partner so.', 'This is agency by operation of law: the law, and not any appointment, treats one person as the agent of another.', 'Thought an agency always needs an act of the principal.', 'Agency by operation of law arises from the law itself.'),
  yes('k11', 'A wife living with the husband in a home of their own has implied authority to pledge the husband’s credit for necessaries.', 'This is a special case of implied authority, which the husband can answer only in limited cases, such as having expressly forbidden it or the goods not being necessaries.', 'Thought a spouse can never bind the other without an appointment.', 'The authority is implied from the domestic relationship, within limits.'),
  no('k6', 'An agency must always be created in writing.', 'Under Section 187 an express authority may be given by spoken words, and an authority may also be implied, so no writing is needed.', 'Assumed an agency needs a written document.', 'Spoken words and even circumstances can create the authority.'),
  no('k7', 'An agent may act beyond instructions whenever doing so looks more profitable for the principal.', 'Section 189 widens an agent’s authority only in an emergency and only to protect the principal from loss.', 'Treated a chance of profit as an emergency.', 'Agency by necessity protects from loss; it is not a licence to chase a better deal.'),
  no('k8', 'A principal can always escape a contract by showing that the agent was never given the authority the third person believed in.', 'Under Section 237 the principal is bound if the principal’s words or conduct induced the third person’s belief.', 'Overlooked agency by estoppel.', 'Section 237 stops the principal denying what the principal led the third person to believe.'),
  no('k9', 'Authority can never be inferred from the way a person has been allowed to carry on the principal’s business.', 'Section 187 lets authority be worked out from the circumstances, and the ordinary course of dealing is one of them.', 'Thought only words can give authority.', 'Section 187 recognises implied authority.'),
  no('k12', 'An agent may claim authority in an emergency even though the principal could easily have been reached in the time available.', 'Authority in an emergency under Section 189 needs, among other things, that the agent could not communicate with the principal in the time available.', 'Forgot that the agent must be unable to reach the principal.', 'Where the principal can be asked, the agent must ask.'),
];

export const tfCreationTemplate = bankTf({
  id: 'L10.tf-creation',
  conceptId: 'c2',
  difficulty: 'easy',
  entries: CREATION_BANK,
  trueIds: ['k1', 'k2', 'k3', 'k4', 'k5', 'k10', 'k11'],
  hints: ['Agency may be express, implied (including estoppel and necessity), by operation of law or by ratification.', 'Sections 187, 189, 196 and 237 are the ones to recall.'],
  version: 3,
});

// ---------------------------------------------------------------- c7: principal's liability

export const PRINCIPAL_BANK: TfEntry[] = [
  yes('p1', 'Contracts made through an agent have the same legal consequences as if the principal had made them in person.', 'Section 226 says so.', 'Thought the agent is the contracting party.', 'The agent is the channel; the contract is the principal’s.'),
  yes('p2', 'Where the part of what an agent does within authority can be separated from the part beyond it, only the part within authority binds, as between agent and principal.', 'Section 227 lays down this rule.', 'Thought the whole falls or stands together.', 'Section 227 saves the separable part.'),
  yes('p3', 'Where the excess of an agent’s authority cannot be separated from what is within it, the principal need not recognise the transaction.', 'Section 228 says so.', 'Applied the separable rule to an inseparable deal.', 'With no way to split it, the principal may refuse the whole.'),
  yes('p4', 'Notice given to an agent in the course of the business transacted for the principal has the same legal consequences, as between the principal and third parties, as notice to the principal.', 'Section 229 says so.', 'Thought the principal must actually be told.', 'Section 229 treats the agent’s knowledge in the business as the principal’s.'),
  yes('p5', 'A fraud committed by an agent acting in the course of business for the principal affects the agreement as if the principal had committed it.', 'Section 238 gives the misrepresentation or fraud that effect.', 'Thought only the agent answers for the fraud.', 'In the course of the business, the agent’s fraud counts as the principal’s.'),
  no('p6', 'An agent is personally bound by every contract made on behalf of a principal.', 'Under Section 230, unless a contract says so, an agent cannot personally enforce contracts made for the principal and is not personally bound by them.', 'Thought the signer is always bound.', 'The default rule keeps the agent out of the contract.'),
  no('p7', 'If an agent exceeds authority in a separable way, the principal is bound by the whole deal.', 'Section 227 binds the principal only for the part within authority when the parts can be separated.', 'Ignored the separation rule.', 'The excess stays with the agent.'),
  no('p8', 'A fraud by an agent on a matter outside the agent’s authority affects the principal in the same way as a fraud within it.', 'Section 238 says misrepresentations or frauds by agents in matters outside their authority do not affect their principals.', 'Dropped the second half of Section 238.', 'The rule stops at the agent’s authority.'),
  no('p9', 'A person who falsely claims to be another’s agent has no liability if that other person refuses to ratify.', 'Section 235 makes such a person liable to compensate the third person for loss caused by so dealing, if the alleged employer does not ratify.', 'Thought the pretender walks away.', 'Section 235 places the loss on the pretender.'),
  no('p10', 'Information obtained by an agent in the course of the principal’s business never affects the principal until passed on.', 'Section 229 gives such information the same legal consequences, as between the principal and third parties, as if the principal had obtained it.', 'Required actual knowledge.', 'Section 229 needs only knowledge gained in the course of the business.'),
];

export const tfPrincipalTemplate = bankTf({
  id: 'L10.tf-principal',
  conceptId: 'c7',
  difficulty: 'medium',
  entries: PRINCIPAL_BANK,
  trueIds: ['p1', 'p2', 'p3', 'p4', 'p5'],
  version: 2,
  hints: ['Sections 226 to 230 and Sections 235 to 238 are the ones to recall.', 'Was the act within authority, and can the excess be separated?'],
});

// ---------------------------------------------------------------- c8: undisclosed principal

export const UNDISCLOSED_BANK: TfEntry[] = [
  yes('n1', 'A contract making the agent personally liable is presumed where the agent keeps back the principal’s name.', 'Section 230 presumes such a contract in this case.', 'Thought the agent is never personally liable.', 'Section 230 lists this case as an exception to the default rule.'),
  yes('n2', 'A contract making the agent personally liable is presumed where the agent buys or sells goods for a merchant resident abroad.', 'Section 230 presumes such a contract in this case.', 'Thought a foreign principal changes nothing.', 'Section 230 lists this case as an exception.'),
  yes('n3', 'A contract making the agent personally liable is presumed where the principal, though disclosed, cannot be sued.', 'Section 230 presumes such a contract in this case.', 'Thought disclosure always frees the agent.', 'If the disclosed principal cannot be sued, the third person looks to the agent.'),
  yes('n4', 'Where an agent is personally liable, the person dealing with the agent may hold the agent, or the principal, or both of them liable.', 'Section 233 gives that person this choice.', 'Thought the agent’s liability frees the principal.', 'Section 233 adds the agent’s liability; it does not remove the principal’s.'),
  yes('n5', 'A person who induces a principal to act on the belief that only the agent will be held liable cannot afterwards hold the principal liable.', 'Section 234 says so.', 'Thought the choice in Section 233 is always open.', 'Section 234 stops a person going back on that inducement.'),
  yes('n6', 'A principal who was not known to the other party may require performance of the contract, but only subject to the rights and obligations between the agent and the other party.', 'Sections 231 and 232 say so.', 'Thought an unknown principal takes the contract free of the other party’s rights.', 'The other party keeps the rights it would have had against the agent.'),
  no('n7', 'An agent who does not disclose the name of the principal can never be held personally liable.', 'Section 230 presumes a contract making the agent personally liable in this case.', 'Applied the default rule to an exception.', 'Withholding the name is one of the three listed cases.'),
  no('n8', 'Where an agent is personally liable, the third person can sue only the agent.', 'Section 233 lets the third person hold the agent, or the principal, or both liable.', 'Thought the two liabilities exclude each other.', 'The principal stays liable alongside the agent.'),
  no('n9', 'A principal whose existence was unknown to the other party can never enforce the contract.', 'Section 231 allows the principal to require performance of the contract.', 'Thought only a known principal can enforce.', 'The other party is protected instead by keeping its rights against the agent.'),
  no('n10', 'If the principal reveals itself before the contract is completed, the other party must always go on with the contract.', 'Under Section 231 the other party may refuse to fulfil it on showing that it would not have contracted had it known who the principal was, or that the agent was not a principal.', 'Forgot the other party’s right to refuse.', 'Section 231 gives a way out on that showing.'),
  no('n11', 'A person who induced an agent to act on the belief that only the principal would be held liable may still hold the agent liable.', 'Section 234 says such a person cannot afterwards hold the agent liable.', 'Ignored the inducement.', 'Section 234 binds the person to the belief induced.'),
  no('n12', 'An agent who exceeds authority and misleads the third person into believing the authority exists can never be personally liable.', 'Such an agent can be made personally liable for breach of warranty of authority.', 'Thought the default rule in Section 230 covers every agent.', 'The agent misled the third person about the authority.'),
];

export const tfUndisclosedTemplate = bankTf({
  id: 'L10.tf-undisclosed',
  conceptId: 'c8',
  difficulty: 'medium',
  entries: UNDISCLOSED_BANK,
  trueIds: ['n1', 'n2', 'n3', 'n4', 'n5', 'n6'],
  hints: ['Section 230 lists three presumptions.', 'Sections 231 to 234 settle what follows when the principal is unknown or the agent is liable.'],
  version: 3,
});

// ---------------------------------------------------------------- c9: termination

export const TF_BANKS = [BASICS_BANK, CREATION_BANK, PRINCIPAL_BANK, UNDISCLOSED_BANK,];

export const statementTemplates: Template[] = [
  tfBasicsTemplate,
  tfCreationTemplate,
  tfPrincipalTemplate,
  tfUndisclosedTemplate,
];
