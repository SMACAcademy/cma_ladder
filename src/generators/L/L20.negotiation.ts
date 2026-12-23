/**
 * L20 negotiation and endorsement (c4), and holder and holder in due course (c5). The matching set reads
 * each endorsement back by its own wording; the banks are checked against key tables.
 */
import type { TfQuestion } from '@/content/types';
import type { Template } from '../api';
import { bankTf, type TfEntry } from './L20.shared';

// ---------------------------------------------------------------- c4: match the endorsement


// ---------------------------------------------------------------- c4: true or false

const NEGOTIATION_STATEMENTS: TfEntry[] = [
  {
    id: 'bearer-delivery',
    text: 'A cheque payable to bearer is negotiated by delivery alone.',
    answer: true,
    reason: 'Section 47 makes an instrument payable to bearer negotiable by delivery.',
    mistake: 'Thought every transfer needs an endorsement.',
    why: 'Only an order instrument needs endorsement as well as delivery.',
  },
  {
    id: 'convert',
    text: 'The holder of a bill endorsed in blank may write above the endorser’s signature a direction to pay {q}, without becoming liable as an endorser.',
    answer: true,
    reason: 'Section 49 lets the holder turn a blank endorsement into one in full, without taking on an endorser’s liability.',
    mistake: 'Thought such a holder becomes an endorser.',
    why: 'The holder signs nothing, so no endorser’s liability arises.',
  },
  {
    id: 'after-maturity',
    text: 'An instrument may be negotiated after maturity, until it has been paid or satisfied by the party primarily liable.',
    answer: true,
    reason: 'Section 60 allows negotiation until payment or satisfaction by the maker, drawee or acceptor at or after maturity.',
    mistake: 'Thought negotiation ends at maturity.',
    why: 'Maturity limits the taker’s rights, not the power to negotiate.',
  },
  {
    id: 'endorser-liable',
    text: 'An endorser is liable to later holders unless the endorsement excludes that liability.',
    answer: true,
    reason: 'An endorser undertakes to pay on dishonour, unless Section 52 words exclude or limit that liability.',
    mistake: 'Thought an endorser drops out once the instrument is passed on.',
    why: 'Endorsers stay liable to later holders.',
  },
  {
    id: 'part',
    text: 'The holder of a bill of {amt2} may endorse half of it to {q} and keep the other half.',
    answer: false,
    reason: 'Section 56 makes an endorsement of only part of the amount due invalid for negotiation.',
    mistake: 'Treated an instrument as divisible.',
    why: 'The instrument must be negotiated for the whole amount due.',
  },
  {
    id: 'order-delivery',
    text: 'A bill payable to {q} or order is negotiated when {q} hands it to {r}, without signing it.',
    answer: false,
    reason: 'Section 48 requires endorsement and delivery for an instrument payable to order.',
    mistake: 'Treated an order instrument like a bearer instrument.',
    why: 'Delivery alone passes a bearer instrument only.',
  },
  {
    id: 'sans-stops',
    text: 'An endorsement “without recourse” stops the instrument from being negotiated further.',
    answer: false,
    reason: 'Section 52 words exclude only the endorser’s own liability; the instrument stays negotiable.',
    mistake: 'Took a limit on liability for a limit on transfer.',
    why: 'A restrictive endorsement limits transfer; this one limits liability.',
  },
  {
    id: 'blank-order',
    text: 'After an endorsement in blank, a bill can be passed on only by a further endorsement.',
    answer: false,
    reason: 'Section 54 makes an instrument endorsed in blank payable to bearer, so it passes by delivery.',
    mistake: 'Thought a once-order instrument always needs endorsement.',
    why: 'The last endorsement in blank makes it payable to bearer.',
  },
];

NEGOTIATION_STATEMENTS.push(
  {
    id: 'constructive',
    text: 'Delivery of a bill to the clerk of {q}, to hold on {q}’s behalf, can complete a negotiation to {q}.',
    answer: true,
    reason: 'Section 46 accepts constructive delivery, as where the instrument is delivered to the agent, clerk or servant of the endorsee on the endorsee’s behalf.',
    mistake: 'Thought only physical delivery to the endorsee counts.',
    why: 'Delivery may be actual or constructive.',
  },
  {
    id: 'no-delivery',
    text: 'A signed endorsement in favour of {q} passes the bill to {q} even though the endorser keeps the bill.',
    answer: false,
    reason: 'Section 46 makes delivery essential: until the instrument is delivered, the contract on it is incomplete and revocable, and nothing passes to the endorsee.',
    mistake: 'Treated the signature as the whole transfer.',
    why: 'Endorsement must be followed by delivery.',
  },
);

const NEGOTIATION_VERDICTS: Record<string, boolean> = {
  constructive: true,
  'no-delivery': false,
  'bearer-delivery': true,
  convert: true,
  'after-maturity': true,
  'endorser-liable': true,
  part: false,
  'order-delivery': false,
  'sans-stops': false,
  'blank-order': false,
};

export const tfNegotiationTemplate: Template<TfQuestion> = bankTf({
  id: 'L20.tf-negotiation',
  conceptId: 'c4',
  difficulty: 'easy',
  entries: NEGOTIATION_STATEMENTS,
  key: NEGOTIATION_VERDICTS,
  version: 2,
  hints: ['Bearer: delivery. Order: endorsement and delivery.'],
});

// ---------------------------------------------------------------- c5: holder in due course

export const negotiationTemplates: Template[] = [ tfNegotiationTemplate,];
