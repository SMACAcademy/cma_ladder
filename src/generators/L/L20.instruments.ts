/**
 * L20 the instruments: what makes an instrument negotiable (c1), the essentials of a promissory note, a
 * bill and a cheque (c2), and classification (c3). Mostly bank-driven; verify checks against key tables
 * kept apart from the banks, and the matching set reads each feature back by its own words.
 */
import type { CommonError, TfQuestion } from '@/content/types';
import type { Template } from '../api';
import {
  bankMcq, bankTf, err, type McqScenario, type TfEntry
} from './L20.shared';

// ---------------------------------------------------------------- c1: features

const FEATURE = {
  transfer: 'Free transfer: title passes by delivery, or by endorsement and delivery',
  title: 'Better title: a holder in due course takes free of defects in the transferor’s title',
  presume: 'Presumption: consideration is presumed until the contrary is proved',
  sue: 'Right to sue: the holder can sue on the instrument in the holder’s own name',
};

type Feature = keyof typeof FEATURE;

const FEATURE_WHY: Record<Feature, string> = {
  transfer: 'Free transfer is about how the instrument passes from hand to hand.',
  title: 'Better title matters only where the transferor’s title was defective.',
  presume: 'The presumption decides what must be proved about the value given for the instrument.',
  sue: 'The right to sue concerns who brings the claim, not how the title passed.',
};

function featureWrong(right: Feature, key: Feature): CommonError<string>[] {
  return (Object.keys(FEATURE) as Feature[])
    .filter((f) => f !== right)
    .map((f) => err(FEATURE[f], `Named the wrong feature: ${f === 'transfer' ? 'free transfer' : f === 'title' ? 'better title' : f === 'presume' ? 'the presumption' : 'the right to sue'}.`, FEATURE_WHY[f], f === key ? true : undefined));
}

const FEATURE_SCENARIOS: McqScenario[] = [
  {
    id: 'delivery',
    text: '{p} holds a cheque payable to bearer and hands it to {q} to settle a debt. No deed of transfer is signed, and the drawer is told nothing.',
    answer: FEATURE.transfer,
    wrong: featureWrong('transfer', 'sue'),
    rule: 'Section 47 lets an instrument payable to bearer pass by delivery alone; no deed and no notice to the party liable is needed.',
  },
  {
    id: 'fraud',
    text: '{p} obtained a bill of {amt} from {q} by fraud and endorsed it to {co} Traders, which paid full value before the due date and knew nothing of the fraud. {co} Traders can recover on the bill despite the fraud.',
    answer: FEATURE.title,
    wrong: featureWrong('title', 'transfer'),
    rule: 'Under Section 58 a defect such as fraud does not defeat a holder in due course, so the transferee can have a better title than the transferor had.',
  },
  {
    id: 'value',
    text: '{p} sues {q} on a promissory note of {amt} signed by {q}. The note does not say what it was given for, and {p} offers no other proof that value was given.',
    answer: FEATURE.presume,
    wrong: featureWrong('presume', 'title'),
    rule: 'Section 118(a) presumes that every negotiable instrument was made for consideration, until the contrary is proved.',
  },
  {
    id: 'own-name',
    text: '{co} Traders, the last endorsee of a bill of {amt}, files a suit against the acceptor in its own name, without joining any of the earlier holders.',
    answer: FEATURE.sue,
    wrong: featureWrong('sue', 'transfer'),
    rule: 'Section 8 makes the holder the person entitled in that person’s own name to recover the amount, so the earlier holders need not join in.',
  },
];

const FEATURE_KEY: Record<string, string> = { delivery: FEATURE.transfer, fraud: FEATURE.title, value: FEATURE.presume, 'own-name': FEATURE.sue };

export const mcqFeatureTemplate = bankMcq({
  id: 'L20.mcq-feature',
  conceptId: 'c1',
  difficulty: 'easy',
  ask: 'Which feature of a negotiable instrument do these facts show?',
  scenarios: FEATURE_SCENARIOS,
  key: FEATURE_KEY,
  hints: ['Ask what the facts turn on: how it passed, a defect in title, proof of value, or who sues.'],
});

const NATURE_STATEMENTS: TfEntry[] = [
  {
    id: 'three',
    text: 'Section 13 names promissory notes, bills of exchange and cheques as negotiable instruments.',
    answer: true,
    reason: 'Section 13 names three: the promissory note, the bill of exchange and the cheque, payable to order or to bearer.',
    mistake: 'Thought the Act names other documents in that definition.',
    why: 'The definition lists exactly these three.',
  },
  {
    id: 'presumption',
    text: 'Until the contrary is proved, a negotiable instrument is presumed to have been made for consideration.',
    answer: true,
    reason: 'Section 118(a) presumes consideration for every negotiable instrument until the contrary is proved.',
    mistake: 'Thought the holder must always prove the value given.',
    why: 'The presumption spares the holder that proof; the other side must rebut it.',
  },
  {
    id: 'order-transfer',
    text: 'A bill payable to the order of {q} is negotiated by endorsement and delivery.',
    answer: true,
    reason: 'Section 48 makes an instrument payable to order negotiable by the holder by endorsement and delivery.',
    mistake: 'Thought delivery alone is enough for an order instrument.',
    why: 'Delivery alone is enough only for a bearer instrument.',
  },
  {
    id: 'dated',
    text: 'Until the contrary is proved, a bill drawn by {p} and bearing a date is presumed to have been drawn on that date.',
    answer: true,
    reason: 'Section 118(b) presumes that the date written on an instrument is the day when it was made or drawn.',
    mistake: 'Thought the date must be proved separately.',
    why: 'The presumption covers the date until it is rebutted.',
  },
  {
    id: 'notice',
    text: 'A person who transfers a cheque payable to bearer must give notice of the transfer to the drawer.',
    answer: false,
    reason: 'A negotiable instrument passes by delivery or by endorsement and delivery; no notice to the party liable is needed.',
    mistake: 'Applied the rule for assigning an ordinary debt.',
    why: 'Doing without notice of transfer is part of what makes the instrument negotiable.',
  },
  {
    id: 'conclusive',
    text: 'The presumptions in Section 118 are conclusive and cannot be rebutted.',
    answer: false,
    reason: 'Section 118 opens with the words until the contrary is proved, so each presumption can be rebutted.',
    mistake: 'Took a rebuttable presumption as conclusive.',
    why: 'The other party may prove the contrary.',
  },
  {
    id: 'no-better',
    text: 'A transferee of a negotiable instrument can never get a better title than the transferor had.',
    answer: false,
    reason: 'A holder in due course takes free of defects in the title of earlier parties, so can have a better title than the transferor.',
    mistake: 'Applied the rule for ordinary goods.',
    why: 'Better title for a holder in due course is the mark of negotiability.',
  },
  {
    id: 'deed',
    text: 'A bill of exchange held by {p} can be negotiated only by a registered deed of transfer.',
    answer: false,
    reason: 'Section 14 negotiation needs only a transfer that makes the transferee the holder: delivery, or endorsement and delivery.',
    mistake: 'Thought a formal deed is needed.',
    why: 'Sections 47 and 48 need no deed and no registration.',
  },
];

NATURE_STATEMENTS.push(
  {
    id: 'hundi',
    text: 'The provisions of the Act apply to hundis unless a local usage says otherwise.',
    answer: true,
    reason: 'Section 1 saves local usage for instruments in an oriental language, so the Act applies to hundis unless there is a local usage to the contrary.',
    mistake: 'Thought the Act stops at the three instruments it names.',
    why: 'Hundis are covered subject to local usage.',
  },
  {
    id: 'custom',
    text: 'Treasury bills and bearer debentures can be negotiable instruments, though Section 13 names only notes, bills and cheques.',
    answer: true,
    reason: 'Section 13 names three instruments, but others, such as treasury bills and bearer debentures, are treated as negotiable by mercantile custom or under other enactments.',
    mistake: 'Thought Section 13 closes the list.',
    why: 'Custom and other enactments add to the three.',
  },
  {
    id: 'once-only',
    text: 'A negotiable instrument can be transferred only once.',
    answer: false,
    reason: 'An instrument can be transferred any number of times until it is paid or satisfied.',
    mistake: 'Thought negotiation happens only once.',
    why: 'Free and repeated transfer is the point of negotiability.',
  },
);

const NATURE_VERDICTS: Record<string, boolean> = { hundi: true, custom: true, 'once-only': false, three: true, presumption: true, 'order-transfer': true, dated: true, notice: false, conclusive: false, 'no-better': false, deed: false };

export const tfNatureTemplate: Template<TfQuestion> = bankTf({
  id: 'L20.tf-nature',
  conceptId: 'c1',
  difficulty: 'easy',
  entries: NATURE_STATEMENTS,
  key: NATURE_VERDICTS,
  version: 3,
  hints: ['Negotiable means freely transferable, with the transferee protected.'],
});

// ---------------------------------------------------------------- c2: identify the document

const NOTE = 'A promissory note';
const BILL = 'A bill of exchange';
const CHEQUE = 'A cheque';
const NOT_NI = 'Not a negotiable instrument';

type Doc = typeof NOTE | typeof BILL | typeof CHEQUE | typeof NOT_NI;

const DOC_WHY: Record<Doc, string> = {
  [NOTE]: 'A promissory note is a signed, unconditional promise of the maker to pay a fixed sum of money to a named person or to that person’s order.',
  [BILL]: 'A bill of exchange is a signed, unconditional order that tells a named person to pay a fixed sum of money.',
  [CHEQUE]: 'A cheque is a bill of exchange that is drawn on a named bank and payable only on demand.',
  [NOT_NI]: 'The paper would have to be an unconditional promise or order to pay a certain sum of money to count as an instrument.',
};

const DOC_MISTAKE: Record<Doc, string> = {
  [NOTE]: 'Called it a promissory note.',
  [BILL]: 'Called it a bill of exchange.',
  [CHEQUE]: 'Called it a cheque.',
  [NOT_NI]: 'Said it is not a negotiable instrument.',
};

function docWrong(right: Doc, key: Doc): CommonError<string>[] {
  return ([NOTE, BILL, CHEQUE, NOT_NI] as Doc[]).filter((d) => d !== right).map((d) => err(d, DOC_MISTAKE[d], DOC_WHY[d], d === key ? true : undefined));
}

const DOC_SCENARIOS: McqScenario[] = [
  { id: 'note', text: '{p} signs a paper that reads: “I promise to pay {q} or order {amt} three months after date.”', answer: NOTE, wrong: docWrong(NOTE, BILL), rule: 'Section 4: it is a signed, unconditional promise to pay a certain sum to a certain person or order.' },
  { id: 'bill', text: '{p} signs a paper addressed to {q} that reads: “Three months after date pay {co} Traders or order {amt} for value received.”', answer: BILL, wrong: docWrong(BILL, NOTE), rule: 'Section 5: it is a signed, unconditional order directing {q} to pay a certain sum to a named payee or order.' },
  { id: 'cheque', text: '{p} signs a leaf of {co} Bank that reads: “Pay {q} or bearer {amt}.”', answer: CHEQUE, wrong: docWrong(CHEQUE, BILL), rule: 'Section 6: it is an order on a specified banker, and as no time is stated it is payable on demand.' },
  { id: 'bill-demand', text: '{p} signs a paper addressed to {co} Traders, a shop, that reads: “Pay {q} or order {amt} on demand.”', answer: BILL, wrong: docWrong(BILL, CHEQUE), rule: 'Section 5: it is an order to pay, but Section 6 makes it a cheque only if drawn on a banker, and {co} Traders is a shop.' },
  { id: 'iou', text: '{p} hands {q} a signed paper that reads: “I O U {amt}.”', answer: NOT_NI, wrong: docWrong(NOT_NI, NOTE), rule: 'A mere acknowledgement of a debt contains no promise to pay, so it is not a promissory note under Section 4.' },
  { id: 'condition', text: '{p} signs a paper that reads: “I promise to pay {q} {amt} if {r} passes the final examination.”', answer: NOT_NI, wrong: docWrong(NOT_NI, NOTE), rule: 'The promise depends on an event that may never happen, so it is not the unconditional undertaking Section 4 requires.' },
  { id: 'goods', text: '{p} signs a paper that reads: “I promise to pay {q} {amt} and to deliver fifty bags of rice.”', answer: NOT_NI, wrong: docWrong(NOT_NI, NOTE), rule: 'An instrument must be a promise to pay money only; a further promise to deliver goods takes it outside Section 4.' },
  { id: 'bill-bearer', text: '{p} signs a paper addressed to {co} Traders, a shop, that reads: “On demand pay the bearer {amt}.”', answer: NOT_NI, wrong: docWrong(NOT_NI, BILL), rule: 'Section 31 of the Reserve Bank of India Act, 1934 lets only the Reserve Bank and the Central Government issue a bill payable to bearer on demand, so this paper is not a valid bill. A cheque payable to bearer is not caught.' },
];

const DOC_KEY: Record<string, string> = { 'bill-bearer': NOT_NI, note: NOTE, bill: BILL, cheque: CHEQUE, 'bill-demand': BILL, iou: NOT_NI, condition: NOT_NI, goods: NOT_NI };

export const mcqIdentifyTemplate = bankMcq({
  id: 'L20.mcq-identify-instrument',
  conceptId: 'c2',
  difficulty: 'easy',
  ask: 'What is this document?',
  version: 3,
  scenarios: DOC_SCENARIOS,
  key: DOC_KEY,
  hints: ['Is it a promise, an order, or neither?', 'An order on a banker payable on demand is a cheque.'],
});

// ---------------------------------------------------------------- c2: is it valid?

const VALID_SCENARIOS: McqScenario[] = [
  {
    id: 'death',
    text: '{p} signs a paper that reads: “I promise to pay {q} or order {amt} fifteen days after the death of {r}.”',
    answer: 'Yes, because the death of {r} is certain to happen, though its time is not',
    wrong: [
      err('No, because the date of payment is not fixed', 'Treated an uncertain date as an uncertain event.', 'Under Section 5 the time of payment may depend on an event certain to happen, even if its date is unknown.', true),
      err('No, because the promise is conditional on a death', 'Called the promise conditional.', 'A condition is an event that may never happen; death is certain.'),
      err('No, because a promise cannot depend on a third person', 'Thought the event must concern the parties.', 'The Act looks at whether the event is certain, not at whom it concerns.'),
    ],
    rule: 'A promise is not conditional because the time of payment depends on a period after an event certain to happen, although the time of its happening is uncertain.',
  },
  {
    id: 'marriage',
    text: '{p} signs a paper that reads: “I promise to pay {q} or order {amt} on {q}’s marriage.”',
    answer: 'No, because the marriage may never take place',
    wrong: [
      err('Yes, because the time of payment is merely uncertain', 'Treated an event that may never happen as a certain one.', 'Marriage is not certain to happen, so the promise is conditional.', true),
      err('Yes, because it names a payee and a sum of money', 'Stopped at the payee and the amount.', 'The promise must also be unconditional.'),
      err('Yes, because it is signed by {p}', 'Stopped at the signature.', 'A signature does not cure a condition.'),
    ],
    rule: 'Section 4 needs an unconditional undertaking; a promise dependent on an event that may never happen is not one.',
  },
  {
    id: 'interest',
    text: '{p} signs a paper that reads: “I promise to pay {q} or order {amt} with interest at 12% a year.”',
    answer: 'Yes, because a sum with interest at a stated rate is still a certain sum',
    wrong: [
      err('No, because interest makes the sum uncertain', 'Thought interest makes the sum uncertain.', 'Section 5 says the sum is certain although it includes future interest at a specified rate.', true),
      err('No, because the promise must state a due date', 'Thought a time of payment is essential.', 'With no time stated, the note is payable on demand under Section 19.'),
      err('No, because a note cannot carry interest', 'Thought a note cannot carry interest.', 'A note may carry interest at a specified rate.'),
    ],
    rule: 'Section 5: a sum payable is certain although it includes future interest at a specified rate.',
  },
  {
    id: 'unsigned',
    text: 'In {p}’s own handwriting, a paper handed to {q} reads: “I promise to pay {q} or order {amt}.” It is not signed by anyone.',
    answer: 'No, because the maker has not signed it',
    wrong: [
      err('Yes, because it is in {p}’s own handwriting', 'Treated handwriting as a signature.', 'Section 4 requires an instrument signed by the maker.', true),
      err('Yes, because it was delivered to {q}', 'Thought delivery is enough.', 'Delivery completes a signed instrument; it does not replace the signature.'),
      err('Yes, because the sum and the payee are certain', 'Stopped at the sum and the payee.', 'Certainty of sum and payee does not replace the signature.'),
    ],
    rule: 'Section 4 requires an instrument in writing signed by the maker.',
  },
  {
    id: 'kind',
    text: '{p} signs a paper that reads: “I promise to deliver to {q} or order one hundred bags of rice.”',
    answer: 'No, because it is not a promise to pay money',
    wrong: [
      err('Yes, because the quantity is certain', 'Accepted a certain quantity of goods.', 'Section 4 requires a certain sum of money.', true),
      err('Yes, because it is payable to order', 'Stopped at the words of order.', 'Words of order do not turn a promise of goods into a note.'),
      err('Yes, because it is signed and in writing', 'Stopped at the form.', 'Form alone is not enough; the promise must be to pay money.'),
    ],
    rule: 'Sections 4 and 5 require payment of a certain sum of money, and money only.',
  },
];

VALID_SCENARIOS.push(
  {
    id: 'bearer',
    text: '{p} signs a paper that reads: “I promise to pay the bearer {amt} three months after date.”',
    answer: 'No, because only the Reserve Bank or the Central Government may issue a note payable to bearer',
    wrong: [
      err('Yes, because Section 4 mentions the bearer of the instrument', 'Stopped at the words of Section 4.', 'Section 31 of the Reserve Bank of India Act, 1934 bars anyone else from issuing such a note.', true),
      err('Yes, because it is payable after a term and not on demand', 'Thought the bar is only for notes on demand.', 'For a note the bar applies whether on demand or after a term.'),
      err('Yes, because a bearer instrument passes by delivery', 'Stopped at how it would pass.', 'The question is whether it may be issued at all.'),
    ],
    rule: 'Section 31 of the Reserve Bank of India Act, 1934: no person other than the Reserve Bank or the Central Government may make or issue a promissory note payable to bearer.',
  },
  {
    id: 'no-payee',
    text: '{p} signs a paper that reads: “I promise to pay {amt} after three months.” No payee is named.',
    answer: 'No, because with no payee named it would be payable to bearer, which a note cannot be',
    wrong: [
      err('Yes, because the sum and the time are certain', 'Stopped at the sum and the time.', 'The payee must be certain too.', true),
      err('Yes, because the person holding it can fill in a name', 'Treated it as an authority to complete.', 'That does not cure the note as it stands.'),
      err('Yes, because the promise is unconditional', 'Stopped at the promise.', 'An unconditional promise still needs a certain payee.'),
    ],
    rule: 'Section 4 needs a certain payee; a note with none would be payable to bearer, and Section 31 of the Reserve Bank of India Act, 1934 bars that.',
  },
  {
    id: 'acknowledge',
    text: '{p} signs a paper that reads: “I acknowledge that I owe {q} {amt}, to be paid on demand, for value received.”',
    answer: 'Yes, because the words to be paid on demand add a promise to pay',
    wrong: [
      err('No, because it only acknowledges a debt', 'Treated it like a bare I O U.', 'A bare acknowledgement is not a note, but these words go on to undertake payment.', true),
      err('No, because the word promise is not used', 'Looked for the word promise.', 'Any words that undertake payment are enough.'),
      err('No, because it states no due date', 'Thought a due date is essential.', 'With on demand there is no term.'),
    ],
    rule: 'Section 4 looks for an undertaking to pay; the words to be paid on demand supply it, so this is more than a mere acknowledgement.',
  },
  {
    id: 'other-sums',
    text: '{p} signs a paper that reads: “I promise to pay {q} or order {amt} and all other sums due to {q}.”',
    answer: 'No, because the sum payable is not certain',
    wrong: [
      err('Yes, because the first sum is stated in figures', 'Stopped at the stated sum.', 'The whole sum must be certain.', true),
      err('Yes, because the other sums can be found by asking {q}', 'Took a later inquiry for certainty.', 'The instrument itself must fix or give a way to work out the sum.'),
      err('Yes, because the promise is unconditional', 'Stopped at the promise.', 'A certain sum is a separate requirement.'),
    ],
    rule: 'Section 4 requires a certain sum of money; all other sums due cannot be worked out from the paper.',
  },
);

// ---------------------------------------------------------------- c2: match the feature to the instrument


// ---------------------------------------------------------------- c3: classify the instrument

const CLASS = {
  bearer: 'A bearer instrument',
  order: 'An order instrument',
  demand: 'A demand instrument',
  time: 'A time instrument',
  ambiguous: 'An ambiguous instrument',
  inchoate: 'An inchoate instrument',
};

const CLASS_SCENARIOS: McqScenario[] = [
  {
    id: 'bearer-words',
    text: 'A cheque drawn by {p} reads: “Pay {q} or bearer {amt}.”',
    answer: CLASS.bearer,
    wrong: [err(CLASS.order, 'Went by the payee’s name.', 'The words “or bearer” make it payable to whoever holds it.', true), err(CLASS.ambiguous, 'Called it ambiguous.', 'It can only be a cheque; nothing is unclear about its form.'), err(CLASS.inchoate, 'Called it inchoate.', 'Nothing is left blank.')],
    rule: 'Section 13: an instrument expressed to be payable to bearer is a bearer instrument, passing by delivery.',
  },
  {
    id: 'blank',
    text: 'A bill is payable to {q} or order. {q} signs on the back, writes nothing else, and hands the bill to {r}.',
    answer: CLASS.bearer,
    wrong: [err(CLASS.order, 'Looked only at the face of the bill.', 'A blank endorsement makes the instrument payable to bearer.', true), err(CLASS.inchoate, 'Took the blank endorsement for a blank instrument.', 'An inchoate instrument lacks a term of its own; the bill is complete.'), err(CLASS.ambiguous, 'Called it ambiguous.', 'The form of the bill is clear.')],
    rule: 'Section 13, with Section 54: an instrument whose last endorsement is in blank is payable to bearer.',
  },
  {
    id: 'order-silent',
    text: 'A bill drawn by {p} reads: “Pay {q} {amt}.” Nothing on it bars transfer.',
    answer: CLASS.order,
    wrong: [err(CLASS.bearer, 'Treated a named payee without “or order” as bearer.', 'A bearer instrument must say so, or carry a blank last endorsement.', true), err(CLASS.ambiguous, 'Called it ambiguous.', 'It is plainly an order to pay.'), err(CLASS.inchoate, 'Called it inchoate.', 'Nothing is left blank.')],
    rule: 'Section 13: an instrument payable to a particular person, with no words barring transfer, is payable to order.',
  },
  {
    id: 'no-time',
    text: 'A promissory note signed by {p} promises to pay {q} or order {amt}. It states no time for payment.',
    answer: CLASS.demand,
    wrong: [err(CLASS.time, 'Assumed a note always has a term.', 'Without a stated time there is no term to run.', true), err(CLASS.inchoate, 'Took the missing date of payment for an incomplete instrument.', 'Section 19 fills the gap, so nothing needs completing.'), err(CLASS.ambiguous, 'Called it ambiguous.', 'It is plainly a promise.')],
    rule: 'Section 19: a note or bill in which no time for payment is specified is payable on demand.',
  },
  {
    id: 'at-sight',
    text: 'A bill drawn by {p} on {q} is payable “at sight”.',
    answer: CLASS.demand,
    wrong: [err(CLASS.time, 'Treated “at sight” as “after sight”.', 'After sight sets a term; at sight sets none.', true), err(CLASS.ambiguous, 'Called it ambiguous.', 'Its form is clear.'), err(CLASS.bearer, 'Called it a bearer instrument.', 'Sight concerns when it is payable, not to whom.')],
    rule: 'Section 21: at sight and on presentment mean on demand.',
  },
  {
    id: 'term',
    text: 'A bill drawn by {p} on {q} is payable “sixty days after date”.',
    answer: CLASS.time,
    wrong: [err(CLASS.demand, 'Overlooked the stated term.', 'The bill states a term, so payment cannot be demanded at once.', true), err(CLASS.bearer, 'Called it a bearer instrument.', 'The term concerns when it is payable, not to whom.'), err(CLASS.ambiguous, 'Called it ambiguous.', 'Its form is clear.')],
    rule: 'A bill payable a stated period after date or sight is a time instrument, with a maturity under Sections 22 to 24.',
  },
  {
    id: 'self-drawn',
    text: '{p} signs a paper ordering {p} to pay {q} or order {amt}.',
    answer: CLASS.ambiguous,
    wrong: [err(CLASS.inchoate, 'Mixed up a doubtful form with an unfinished one.', 'Nothing is left blank; the doubt is about its form.', true), err(CLASS.order, 'Stopped at the words of order.', 'Words of order do not settle whether it is a note or a bill.'), err(CLASS.bearer, 'Called it a bearer instrument.', 'It is not payable to bearer.')],
    rule: 'Section 17: a paper that can be read either as a note or as a bill may be treated as either, and the holder elects which. One who orders that same person to pay is in form a drawer, but in substance promises to pay.',
  },
  {
    id: 'blank-stamp',
    text: '{p} signs a stamped paper in the form of a promissory note, leaves the amount blank, and gives it to {q} to fill in.',
    answer: CLASS.inchoate,
    wrong: [err(CLASS.ambiguous, 'Mixed up an unfinished instrument with a doubtful form.', 'Its form is clear; a term is missing.', true), err(CLASS.demand, 'Called it a demand instrument.', 'No time is the issue; the amount is missing.'), err(CLASS.bearer, 'Called it a bearer instrument.', 'The missing term is the amount, not the payee.')],
    rule: 'Section 20: a signed and delivered stamped paper that is blank or incomplete gives the holder authority to complete it up to the amount the stamp covers.',
  },
];

const CLASS_KEY: Record<string, string> = {
  'bearer-words': CLASS.bearer,
  blank: CLASS.bearer,
  'order-silent': CLASS.order,
  'no-time': CLASS.demand,
  'at-sight': CLASS.demand,
  term: CLASS.time,
  'self-drawn': CLASS.ambiguous,
  'blank-stamp': CLASS.inchoate,
};

export const mcqClassifyTemplate = bankMcq({
  id: 'L20.mcq-classify-instrument',
  conceptId: 'c3',
  difficulty: 'medium',
  ask: 'How is this instrument classified?',
  scenarios: CLASS_SCENARIOS,
  key: CLASS_KEY,
  version: 2,
  hints: ['To whom is it payable? When? Is its form doubtful, or is it unfinished?'],
});

// ---------------------------------------------------------------- c3: true or false

const CLASS_STATEMENTS: TfEntry[] = [
  {
    id: 'cheque-demand',
    text: 'A cheque drawn by {p} in favour of {q} is payable on demand.',
    answer: true,
    reason: 'Section 19 and Section 6 make every cheque payable on demand.',
    mistake: 'Took a post-dated or future date for a term.',
    why: 'A cheque has no term of its own.',
  },
  {
    id: 'words',
    text: 'If the amount in words on a bill differs from the amount in figures, the amount in words is the amount ordered to be paid.',
    answer: true,
    reason: 'Section 18 makes the amount stated in words the amount undertaken or ordered to be paid.',
    mistake: 'Let the figures prevail.',
    why: 'The words govern under Section 18.',
  },
  {
    id: 'election',
    text: 'The holder of an instrument that may be treated either as a note or as a bill can choose which, and it is treated that way afterwards.',
    answer: true,
    reason: 'Section 17 lets the holder elect, and the instrument is treated accordingly from then on.',
    mistake: 'Thought the holder can change the choice later, or has no choice.',
    why: 'The election is the holder’s, and it binds afterwards.',
  },
  {
    id: 'inchoate-authority',
    text: 'A person who signs and delivers a stamped paper with the amount left blank gives the holder prima facie authority to fill it in.',
    answer: true,
    reason: 'Section 20 gives that authority, up to the amount covered by the stamp.',
    mistake: 'Thought a blank paper binds nobody.',
    why: 'Section 20 creates the authority on delivery.',
  },
  {
    id: 'sight-time',
    text: 'A bill payable at sight is a time instrument that gets days of grace.',
    answer: false,
    reason: 'Section 21 treats at sight as on demand, and Section 22 gives no days of grace to such an instrument.',
    mistake: 'Treated at sight as after sight.',
    why: 'A bill at sight has no term, so no grace.',
  },
  {
    id: 'figures',
    text: 'If the amount in figures on a cheque drawn by {p} differs from the amount in words, the higher amount is payable.',
    answer: false,
    reason: 'Section 18 makes the amount in words prevail, whichever is higher.',
    mistake: 'Took the higher of the two amounts.',
    why: 'The test is words over figures, not higher over lower.',
  },
  {
    id: 'no-order-words',
    text: 'A bill reading “Pay {q} {amt}”, with no words barring transfer, cannot be negotiated because it omits “or order”.',
    answer: false,
    reason: 'Section 13 treats an instrument payable to a particular person, with no words prohibiting transfer, as payable to order.',
    mistake: 'Thought “or order” must be written.',
    why: 'Only words barring transfer stop negotiation.',
  },
  {
    id: 'inchoate-any',
    text: 'A person who signs a stamped blank note is liable to a holder in due course for any amount filled in, however far above the stamp.',
    answer: false,
    reason: 'Section 20 limits the authority and the liability to the amount covered by the stamp.',
    mistake: 'Ignored the limit set by the stamp.',
    why: 'The stamp caps the amount.',
  },
];

CLASS_STATEMENTS.push(
  {
    id: 'foreign-law',
    text: 'Unless the parties agree otherwise, the liability of the maker of a foreign promissory note follows the law of the place of making.',
    answer: true,
    reason: 'Section 134 applies the law of the place of making to the maker or drawer, and the law of the place of payment to the acceptor and the endorser.',
    mistake: 'Applied Indian law to every foreign instrument.',
    why: 'Section 134 looks to the foreign place.',
  },
  {
    id: 'endorsed-abroad',
    text: 'An inland bill stays inland even if it is endorsed in a foreign country.',
    answer: true,
    reason: 'Sections 11 and 12 test where the instrument is drawn, where it is payable and where the drawee resides, not where it is endorsed.',
    mistake: 'Thought a foreign endorsement changes its class.',
    why: 'The place of endorsement is not part of the test.',
  },
  {
    id: 'banker',
    text: 'For the Act, a banker includes a post office savings bank.',
    answer: true,
    reason: 'Section 3 says a banker includes a person who acts as a banker, and a post office savings bank.',
    mistake: 'Limited banker to a bank company.',
    why: 'Section 3 is wider than that.',
  },
  {
    id: 'cheque-stamp',
    text: 'A cheque is valid only if it has been stamped and accepted by the bank.',
    answer: false,
    reason: 'A cheque needs neither a stamp nor acceptance.',
    mistake: 'Treated a cheque like a time bill.',
    why: 'A cheque is drawn on a banker and paid on demand, with no acceptance.',
  },
  {
    id: 'bill-bearer-demand',
    text: 'Any trader may draw a bill of exchange, other than a cheque, payable to bearer on demand.',
    answer: false,
    reason: 'Section 31 of the Reserve Bank of India Act, 1934 lets only the Reserve Bank and the Central Government issue such a bill.',
    mistake: 'Stopped at the words of Section 5.',
    why: 'The bar is in the Reserve Bank of India Act, 1934.',
  },
);

const CLASS_VERDICTS: Record<string, boolean> = {
  'foreign-law': true,
  'endorsed-abroad': true,
  banker: true,
  'cheque-stamp': false,
  'bill-bearer-demand': false,
  'cheque-demand': true,
  words: true,
  election: true,
  'inchoate-authority': true,
  'sight-time': false,
  figures: false,
  'no-order-words': false,
  'inchoate-any': false,
};

export const tfClassificationTemplate: Template<TfQuestion> = bankTf({
  id: 'L20.tf-classification',
  conceptId: 'c3',
  difficulty: 'medium',
  entries: CLASS_STATEMENTS,
  key: CLASS_VERDICTS,
  version: 3,
  hints: ['Sections 17 to 21 settle what a doubtful instrument means.'],
});

export const instrumentTemplates: Template[] = [
  mcqFeatureTemplate,
  tfNatureTemplate,
  mcqIdentifyTemplate,
  mcqClassifyTemplate,
  tfClassificationTemplate,
];
