/**
 * L02 templates on the rules of acceptance (c7): absolute and unqualified acceptance, silence, who may
 * accept, communication, acceptance by performing the conditions of a general offer, and the
 * prescribed manner of acceptance. The case set and the case answer re-classify the printed facts by
 * marker phrases and check each verdict against that classification.
 */
import type { Template } from '../api';
import type { Rng } from '../rng';
import {
  byRules,
  caseMcqTemplate,
  dayText,
  err,
  onDay,
  pickMonth,
  poss,
  rupees,
  tf,
  tfTemplate,
  type Cast,
  type McqCase,
} from './L02.shared';

const ASK_ACCEPTED = 'Has the offer been validly accepted?';
const rewardOf = (rng: Rng) => rng.step(2000, 25000, 1000);
const deadline = (rng: Rng) => dayText(onDay(pickMonth(rng), rng.int(5, 25)));

// ---------------------------------------------------------------- mcq: is it a valid acceptance (c7)

const acceptanceCases = [
  (c: Cast, rng: Rng): McqCase => {
    const by = deadline(rng);
    return {
      text: `${c.p} writes to ${c.a}: "I offer you ${c.goods.a} for ${rupees(c.price)}. If I do not hear from you by ${by}, I shall take it that you accept." ${c.a} does not reply. ${ASK_ACCEPTED}`,
      correct: 'No: silence does not amount to acceptance, and the proposer cannot make it so.',
      errors: [
        err(`Yes: by staying silent past ${by}, ${c.a} accepted on the proposer’s terms.`, 'Treated silence as acceptance because the proposer said so.', 'Acceptance must be expressed; a proposer cannot impose on the offeree a duty to reply.', true),
        err('Yes: the offer named a date, so it became binding on that date.', 'Thought a deadline makes an offer accept itself.', 'A date limits how long the offer stays open; it cannot replace the acceptance.'),
        err(`Yes: ${c.a} received the letter and kept it, which shows acceptance.`, 'Thought keeping the letter is acceptance.', 'Receiving and keeping an offer is not an acceptance; the acceptance must be expressed.'),
      ],
      working: 'A proposal becomes a promise only when it is accepted (Section 2(b)), and the acceptance must be expressed (Section 7). Silence is not acceptance.',
      explanation: `${c.a} never accepted. A proposer cannot turn the offeree’s silence into an acceptance.`,
    };
  },
  (c: Cast): McqCase => ({
    text: `${c.p} offers to sell ${c.goods.a} to ${c.a} for ${rupees(c.price)}, saying nothing about delivery charges. ${c.a} replies: "I accept, but delivery must be free at my godown." ${ASK_ACCEPTED}`,
    correct: 'No: the reply adds a new term, so it is a counter-offer, not an acceptance.',
    errors: [
      err(`Yes: ${c.a} used the word "accept", so the offer was accepted.`, 'Went by the word "accept" instead of the terms.', 'Section 7 requires acceptance to be absolute and unqualified; any change of terms makes the reply a counter-offer.', true),
      err('Yes: a term about delivery is too small to matter.', 'Thought small changes of terms are allowed.', 'Even a small new term makes the reply a counter-offer.'),
      err('Yes: the delivery term can be settled later, so the rest of the offer is accepted.', 'Thought part of an offer can be accepted.', 'An acceptance must take the offer as it stands; adding a term rejects it.'),
    ],
    working: 'Section 7: acceptance must be absolute and unqualified. Free delivery is a new term, so the reply is a counter-offer.',
    explanation: 'A reply that adds a term is a counter-offer, which rejects the original offer.',
  }),
  (c: Cast): McqCase => ({
    text: `${c.p} offers to sell ${c.goods.a} to ${c.a} for ${rupees(c.price)}. ${c.c}, a neighbour of ${c.a}, hears of the offer and writes to ${c.p} accepting it. ${ASK_ACCEPTED}`,
    correct: 'No: only the person to whom an offer is made can accept it.',
    errors: [
      err('Yes: anyone who learns of an offer may accept it.', 'Treated a specific offer as a general offer.', `The offer was made to ${c.a} alone, so only ${c.a} can accept it.`, true),
      err(`Yes: ${c.c} accepted in writing, which is a valid manner of acceptance.`, 'Looked only at the manner of acceptance.', 'The manner does not matter when the person has no right to accept.'),
      err(`Yes: ${c.p} cannot refuse an acceptance once it is made in writing.`, 'Thought a written acceptance always binds the proposer.', 'Only the offeree can accept; a written reply from anyone else is at most a fresh offer.'),
    ],
    working: `The offer was a specific offer to ${c.a}. A specific offer can be accepted only by the person to whom it is made.`,
    explanation: `${c.c} was not the offeree, so ${c.c}’s letter is at most a fresh offer to ${c.p}.`,
  }),
  (c: Cast): McqCase => ({
    text: `${c.p} offers to sell ${c.goods.a} to ${c.a} for ${rupees(c.price)}. ${c.a} decides to accept and writes a letter of acceptance, but leaves it on the desk and never sends it. ${ASK_ACCEPTED}`,
    correct: 'No: a decision to accept that is never communicated is not an acceptance.',
    errors: [
      err(`Yes: ${c.a} accepted when the letter was written.`, 'Treated a written but unsent letter as communicated.', 'Acceptance must be communicated; a letter never put in the course of transmission does nothing (Section 4).', true),
      err(`Yes: ${c.a}’s intention to accept is enough.`, 'Thought a private decision is acceptance.', 'A mental decision that the proposer never learns of is not an acceptance.'),
      err(`Yes: ${c.p} cannot withdraw the offer once ${c.a} has decided to accept.`, 'Thought the offeree’s private decision binds the proposer.', 'Until the acceptance is put in the course of transmission, the proposer is not bound and may still revoke (Sections 4 and 5).'),
    ],
    working: 'Section 4: acceptance is complete against the proposer only when it is put in the course of transmission. The letter never left the desk.',
    explanation: 'An acceptance that is never communicated has no effect, so there is no contract.',
  }),
  (c: Cast, rng: Rng): McqCase => ({
    text: `${c.firm} announces a reward of ${rupees(rewardOf(rng))} for anyone who returns its missing laptop bag. ${c.a}, who has not heard of the reward, finds the bag and returns it. ${c.a} later learns of the reward and claims it. ${ASK_ACCEPTED}`,
    correct: `No: ${c.a} could not accept an offer that ${c.a} did not know of when doing the act.`,
    errors: [
      err('Yes: performing the conditions of a general offer is acceptance, whether or not the person knew of it.', 'Ignored the need to know of the offer.', 'Acceptance by performance (Section 8) needs the act to be done in response to the offer, which requires knowing of it.', true),
      err(`Yes: ${c.a} accepted when ${c.a} later learned of the reward.`, 'Thought later knowledge completes an earlier act.', 'The act must be done in response to the offer; learning of it afterwards does not turn the act into an acceptance.'),
      err(`Yes: the reward was announced publicly, so ${c.a} is presumed to have known of it.`, 'Presumed knowledge of a public announcement.', `The facts say ${c.a} had not heard of the reward; acceptance needs actual knowledge of the offer.`),
    ],
    working: 'A general offer is accepted by performing its conditions (Section 8), but only by someone who acts knowing of the offer.',
    explanation: `${c.a} did not know of the reward when returning the bag, so the return was not an acceptance.`,
  }),
  (c: Cast, rng: Rng): McqCase => ({
    text: `${c.firm} announces in a newspaper a reward of ${rupees(rewardOf(rng))} for anyone who returns its missing laptop bag. ${c.a} reads the notice, finds the bag and returns it. ${ASK_ACCEPTED}`,
    correct: 'Yes: performing the conditions of a general offer, knowing of it, is acceptance (Section 8).',
    errors: [
      err(`No: ${c.a} never told ${c.firm} of an acceptance before returning the bag.`, 'Expected a separate notice of acceptance.', 'Under Section 8, performing the conditions is the acceptance; no separate notice is needed.', true),
      err('No: a member of the public who was not named in the notice cannot accept it.', 'Treated a general offer as a specific one.', 'A general offer is made to the public at large, so anyone may accept it.'),
      err('No: a reward is only a gift, not a contract.', 'Thought a reward promise is a gift.', 'The reward is a promise made in return for an act; doing the act accepts it.'),
    ],
    working: `${c.a} knew of the general offer and performed its condition, which is acceptance under Section 8.`,
    explanation: `${c.a} accepted the general offer by returning the bag with knowledge of the reward, so ${c.firm} must pay.`,
  }),
  (c: Cast): McqCase => ({
    text: `${c.p} offers to sell ${c.goods.a} to ${c.a} for ${rupees(c.price)} and asks that any acceptance be sent by registered post. ${c.a} accepts in time by a note delivered by hand. ${c.p} receives the note, says nothing for three weeks, and then claims there is no contract. ${ASK_ACCEPTED}`,
    correct: `Yes: ${c.p} did not insist on the prescribed manner within a reasonable time, so ${c.p} has accepted the acceptance (Section 7).`,
    errors: [
      err('No: an acceptance not made in the prescribed manner is always void.', 'Thought a different manner always defeats the acceptance.', 'Section 7 lets the proposer insist on the prescribed manner within a reasonable time; if the proposer does not, the acceptance stands.', true),
      err(`No: ${c.p} may reject it at any time because it was not sent by registered post.`, 'Thought the proposer may object at any time.', 'The right to insist must be used within a reasonable time after the acceptance is communicated.'),
      err(`No: the note reached ${c.p} too late.`, 'Saw a delay the facts do not show.', 'The note was delivered within the time allowed.'),
    ],
    working: 'Section 7: if the proposer does not insist on the prescribed manner within a reasonable time after the acceptance is communicated, the proposer accepts the acceptance.',
    explanation: `By keeping silent for three weeks, ${c.p} lost the right to insist on registered post, so the acceptance is valid.`,
  }),
];

const judgeAcceptance = byRules<RegExp>([
  [/If I do not hear from you by/, /^No: silence does not amount/],
  [/delivery must be free/, /counter-offer, not an acceptance\.$/],
  [/hears of the offer and writes/, /^No: only the person to whom/],
  [/never sends it/, /never communicated is not an acceptance\.$/],
  [/who has not heard of the reward/, /did not know of when doing the act\.$/],
  [/reads the notice, finds the bag/, /^Yes: performing the conditions of a general offer, knowing of it/],
  [/sent by registered post/, /did not insist on the prescribed manner/],
]);

export const mcqAcceptanceValidTemplate = caseMcqTemplate({
  id: 'L02.mcq-acceptance-valid',
  conceptId: 'c7',
  difficulty: 'medium',
  cases: acceptanceCases,
  hints: ['Acceptance must be absolute, unqualified, communicated and made by the offeree.', 'A general offer is accepted by doing the act, knowing of the offer.'],
  judge: judgeAcceptance,
});

// ---------------------------------------------------------------- tf: rules of acceptance (c7)

const acceptanceItems = [
  (c: Cast) =>
    tf(
      `${c.p} writes to ${c.a}: "If I do not hear from you within a week, I shall take it that you accept." ${c.a}’s silence for a week is an acceptance.`,
      false,
      'Silence does not amount to acceptance, and a proposer cannot impose on the offeree a duty to reply.',
      'Treated silence as acceptance because the proposer said so.',
      'An acceptance must be expressed in some usual and reasonable manner.',
    ),
  (c: Cast) =>
    tf(
      `${c.p} asks for acceptance by registered post, and ${c.a} accepts by a note delivered by hand. If ${c.p} does not insist on registered post within a reasonable time after receiving the note, ${c.p} is bound.`,
      true,
      'Under Section 7, a proposer who does not insist on the prescribed manner within a reasonable time after the acceptance is communicated accepts the acceptance.',
      'Thought any departure from the prescribed manner defeats the acceptance.',
      'The proposer must object in time; otherwise the acceptance stands.',
    ),
  (c: Cast) =>
    tf(
      `A reply accepting ${c.p}’s offer "if the price is cut to ${rupees(c.lower)}" is not an acceptance, because an acceptance must be absolute and unqualified.`,
      true,
      'Section 7 requires acceptance to be absolute and unqualified; a reply that changes the price is a counter-offer.',
      'Read a conditional reply as an acceptance.',
      'Any change of terms turns the reply into a counter-offer.',
    ),
  (c: Cast) =>
    tf(
      `${c.c} overheard ${c.p} offering ${c.goods.a} to ${c.a}. ${c.c} can accept the offer and hold ${c.p} to it.`,
      false,
      `A specific offer can be accepted only by the person to whom it is made, here ${c.a}.`,
      'Treated a specific offer as open to anyone who hears of it.',
      'Only the offeree can accept a specific offer.',
    ),
  (c: Cast) =>
    tf(
      `${c.a} reads ${poss(c.firm)} notice of a reward for returning its lost parcel and then returns the parcel. ${c.a} has accepted the offer without any separate notice of acceptance.`,
      true,
      'Under Section 8, performing the conditions of a proposal is acceptance; a general offer needs no separate notice of acceptance.',
      'Expected a separate notice of acceptance.',
      'Doing the act asked for, knowing of the offer, is itself the acceptance.',
    ),
  (c: Cast) =>
    tf(
      `${c.a} wrote a letter accepting ${c.p}’s offer but never sent it. A contract arose when ${c.a} signed the letter.`,
      false,
      'An acceptance must be communicated; a letter never put in the course of transmission is not an acceptance (Section 4).',
      'Treated a written but unsent letter as communicated.',
      'Until the acceptance leaves the acceptor’s hands, the proposer is not bound.',
    ),
  (c: Cast) =>
    tf(
      `${c.a} can accept ${c.p}’s offer after the time fixed for acceptance has passed, so long as ${c.p} has not sold the goods to anyone else.`,
      false,
      'Under Section 6(2) the offer lapses when the time fixed for acceptance passes; a later reply has nothing to accept and is at most a fresh offer.',
      'Thought an offer stays open until the goods are sold elsewhere.',
      'Once the stated time passes, the offer is gone whatever happens to the goods.',
    ),
  (c: Cast) =>
    tf(
      `Once ${c.p}’s notice revoking the offer reaches ${c.a}, ${c.a} can no longer accept it.`,
      true,
      'An offer can be accepted only while it is open; a notice of revocation that reaches the offeree before acceptance ends it (Sections 5 and 6(1)).',
      'Thought an offer can be accepted after it is revoked.',
      'There must be a live offer for an acceptance to work on.',
    ),
];

const judgeAcceptanceTf = byRules<boolean>([
  [/silence for a week is an acceptance/, false],
  [/does not insist on registered post within a reasonable time/, true],
  [/is not an acceptance, because an acceptance must be absolute and unqualified/, true],
  [/can accept the offer and hold/, false],
  [/without any separate notice of acceptance/, true],
  [/A contract arose when .+ signed the letter/, false],
  [/after the time fixed for acceptance has passed/, false],
  [/can no longer accept it/, true],
]);

export const tfAcceptanceTemplate = tfTemplate({
  id: 'L02.tf-acceptance',
  conceptId: 'c7',
  difficulty: 'medium',
  items: acceptanceItems,
  hints: ['Acceptance must be absolute, unqualified and communicated, by the offeree, while the offer is open.', 'Silence is not acceptance.'],
  judge: judgeAcceptanceTf,
  version: 2,
});

export const acceptanceTemplates: Template[] = [
  mcqAcceptanceValidTemplate,
  tfAcceptanceTemplate,
] as Template[];
