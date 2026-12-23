/**
 * L20 Negotiable instruments: the topic pack (concepts, lesson, cards, hand-written questions, ladder and
 * glossary). What makes an instrument negotiable; notes, bills and cheques; kinds of instruments; the parties
 * and their capacity; negotiation and endorsement; holder and holder in due course; maturity; payment in due
 * course. Crossing of cheques is L24 and Section 138 is L25.
 */
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Card, CommonError, Concept, LessonBlock, McqQuestion, OptionId, Question, TfQuestion } from '../types';

const T = 'L20';
const ACT = 'Answer under the Negotiable Instruments Act, 1881.';
const TF_ASK = 'State whether the statement is true or false, and give a reason.';

// ---------------------------------------------------------------- concepts

const concepts: Concept[] = [
  { id: 'c1', title: 'Meaning and features of negotiable instruments', oneLiner: 'A note, bill or cheque payable to order or bearer passes freely, carries presumptions, and can give a holder in due course a better title.', links: ['c2', 'c5'] },
  { id: 'c2', title: 'Promissory note, bill of exchange and cheque', oneLiner: 'A note is a promise, a bill is an order, and a cheque is a bill on a banker payable on demand; each is written, signed, unconditional and for a certain sum of money.', links: ['c1', 'c3', 'c9'] },
  { id: 'c3', title: 'Kinds of instruments', oneLiner: 'Bearer or order, inland or foreign, demand or time; also accommodation, fictitious, documentary, ambiguous and inchoate instruments.', links: ['c2', 'c4'] },
  { id: 'c9', title: 'Parties and their capacity', oneLiner: 'Drawer, drawee, acceptor, payee and endorser; a minor is never bound, and an agent or legal representative must limit the liability in the signature.', links: ['c2', 'c4'] },
  { id: 'c4', title: 'Negotiation and endorsement', oneLiner: 'Bearer instruments pass by delivery, order instruments by endorsement and delivery; an endorsement may be in blank, in full, restrictive or without recourse.', links: ['c3', 'c5'] },
  { id: 'c5', title: 'Holder and holder in due course', oneLiner: 'A holder is entitled in that person’s own name; a holder in due course also took for value, before the amount was payable and with no cause to doubt the title.', links: ['c1', 'c4'] },
  { id: 'c6', title: 'Due date and days of grace', oneLiner: 'An instrument with a term matures three days after the term ends, and a public holiday moves the date back.', links: ['c3', 'c10'] },
  { id: 'c10', title: 'Payment in due course', oneLiner: 'Payment as the instrument says, in good faith and with care, to the person in possession, with no ground for doubt: it discharges the payer.', links: ['c5', 'c6'] },
];

// ---------------------------------------------------------------- question helpers

type Opt = [text: string, mistake?: string, why?: string, key?: true];

/** A hand-written multiple-choice question; the first option is the answer, shown in the given order. */
function mcq(n: number, conceptId: string, difficulty: McqQuestion['difficulty'], text: string, opts: Opt[], order: OptionId[], extra: { conventions?: string[]; hints: string[]; working: string; explanation: string }, idPrefix = 'hw'): McqQuestion {
  const ids: OptionId[] = ['a', 'b', 'c', 'd'];
  const options = order.map((at, i) => ({ id: ids[i] as OptionId, text: opts[ids.indexOf(at)]?.[0] ?? '' }));
  const idOf = (k: number) => ids[order.indexOf(ids[k] as OptionId)] as OptionId;
  const errors: CommonError<OptionId>[] = opts.slice(1).map((o, i) => {
    const e: CommonError<OptionId> = { value: idOf(i + 1), mistake: o[1] ?? '', why: o[2] ?? '' };
    return o[3] ? { ...e, key: true } : e;
  });
  return {
    id: `${idPrefix}:${T}:${String(n).padStart(2, '0')}`,
    templateId: idPrefix === 'hw' ? 'handwritten' : 'lesson',
    topicId: T,
    conceptId,
    kind: 'mcq',
    difficulty,
    marks: 1,
    prompt: { text },
    conventions: [ACT, ...(extra.conventions ?? [])],
    hints: extra.hints,
    working: [{ title: 'Apply the rule', text: extra.working }],
    explanation: extra.explanation,
    options,
    answer: idOf(0),
    errors,
  };
}

function tf(n: number, conceptId: string, difficulty: TfQuestion['difficulty'], statement: string, answer: boolean, reason: string, mistake: string, why: string, hints: string[], conventions: string[] = [], idPrefix = 'hw'): TfQuestion {
  return {
    id: `${idPrefix}:${T}:${String(n).padStart(2, '0')}`,
    templateId: idPrefix === 'hw' ? 'handwritten' : 'lesson',
    topicId: T,
    conceptId,
    kind: 'tf',
    difficulty,
    marks: 2,
    prompt: { text: `${TF_ASK}\n\n${statement}` },
    conventions: [ACT, ...conventions],
    hints,
    working: [{ title: 'The rule', text: reason }],
    explanation: `${answer ? 'True' : 'False'}. ${reason}`,
    answer,
    reason,
    errors: [{ value: !answer, mistake, why, key: true }],
  };
}

/** A short multiple-choice question; `opts[0]` is right and `opts[1]` is the key mistake. */
const ask = (n: number, conceptId: string, difficulty: McqQuestion['difficulty'], text: string, opts: [Opt, Opt, Opt, Opt], order: OptionId[], hint: string, working: string, idPrefix = 'hw') =>
  mcq(n, conceptId, difficulty, text, opts.map((o, i): Opt => (i === 1 ? [o[0], o[1] ?? '', o[2] ?? '', true] : o)), order, { hints: [hint], working, explanation: `${opts[0][0]}. ${working}` }, idPrefix);

// ---------------------------------------------------------------- lesson

const lessonChecks: Question[] = [
  mcq(
    1,
    'c4',
    'easy',
    'A cheque is payable to Farhan Qureshi or order. Farhan signs on the back, writes nothing else, and hands it to Lakshmi Iyer. How can Lakshmi pass the cheque on?',
    [
      ['By delivery alone, because a blank endorsement makes it payable to bearer'],
      ['Only by endorsing it, because it was drawn payable to order', 'Looked only at the face of the cheque.', 'The last endorsement is in blank, so it is now payable to bearer.', true],
      ['Only with the drawer’s consent', 'Thought the drawer must agree.', 'Negotiation needs no consent from the drawer.'],
      ['It cannot be passed on, because a cheque is negotiated only once', 'Thought negotiation happens only once.', 'An instrument can be negotiated until it is paid or satisfied.'],
    ],
    ['c', 'a', 'd', 'b'],
    { hints: ['What does a blank endorsement do?'], working: 'Sections 13 and 54: an instrument whose last endorsement is in blank is payable to bearer, and Section 47 passes it by delivery.', explanation: 'By delivery alone: the blank endorsement made the cheque payable to bearer.' },
    'lesson',
  ),
  ask(
    3,
    'c6',
    'easy',
    'A bill dated 10 March 2026 is payable two months after date. No public holiday matters. When does it mature?',
    [
      ['13 May 2026'],
      ['10 May 2026', 'Left out the three days of grace.', 'A bill with a term gets three days of grace.'],
      ['12 May 2026', 'Counted the last day of the term as a day of grace.', 'The three days follow the end of the term.'],
      ['12 June 2026', 'Counted three months.', 'The term is two months.'],
    ],
    ['b', 'c', 'a', 'd'],
    'Find the end of the term first.',
    'Two months from 10 March end on 10 May. Three days of grace give 13 May 2026 (Section 22).',
    'lesson',
  ),
];

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: 'Anil Mehta sells cloth to Ritu Sharma on three months’ credit. Anil cannot wait, so Ritu signs a paper promising to pay, and Anil hands that paper to a supplier to settle a bill. The supplier need not know Ritu, need not tell Ritu, and can sue Ritu if the paper is not paid.\n\nThat is a **negotiable instrument**: a written promise or order to pay money that passes from hand to hand like cash. Section 13 names three: the **promissory note**, the **bill of exchange** and the **cheque**, each payable to order or to bearer. Some others, such as dividend warrants and bearer debentures, are negotiable by custom. A share certificate, a deposit receipt and a mate’s receipt are not negotiable instruments, even if they can be transferred.\n\nThe law also starts by believing the paper. Until somebody proves otherwise, Section 118 presumes that value was given, that the date is right, that each transfer was made before maturity and that the holder is a holder in due course.',
  },
  { type: 'why', md: 'Trade runs on credit, and credit runs on paper that strangers will accept. A buyer of a note will pay for it only if defects in the seller’s title cannot hurt the buyer, so the Act gives the honest taker a better title than the seller had.' },
  {
    type: 'table',
    table: {
      caption: 'The three instruments compared',
      head: ['Point', 'Promissory note (Section 4)', 'Bill of exchange (Section 5)', 'Cheque (Section 6)'],
      rows: [
        ['Nature', 'A promise to pay', 'An order to pay', 'An order to a bank to pay'],
        ['Parties at the start', 'Maker and payee', 'Drawer, drawee and payee', 'Drawer, bank and payee'],
        ['Acceptance', 'Not needed', 'Needed to bind the drawee', 'Never accepted'],
        ['When payable', 'On demand or after a term', 'On demand or after a term', 'Only on demand'],
        ['Days of grace', 'Three, if it has a term', 'Three, if it has a term', 'None'],
        ['Who must pay first', 'The maker', 'The acceptor', 'The bank, out of the drawer’s account'],
      ],
    },
  },
  {
    type: 'text',
    md: '**Kinds.** **Bearer** (or last endorsed in blank) or **order**. **Inland** (drawn in India, and either payable in India or drawn on someone who is resident there) or **foreign**. **Demand** or **time**. An **accommodation bill** is signed without consideration to help someone raise money. A **fictitious bill** has a made-up drawer or payee. A **documentary bill** comes with papers about goods. An **ambiguous** instrument can be read as a note or as a bill, and the holder chooses (Section 17). An **inchoate** one is a signed, stamped paper that the holder may fill in, up to the amount the stamp covers (Section 20).\n\n**Who can be a party?** Anyone who can make a contract. A **minor** can draw, endorse and pass on an instrument, and all the others are bound, but never the minor (Section 26). A **company** needs a power to issue bills from its own law. An **agent** must show in the signature that it is made for a principal, or may be liable in person (Section 28). A **legal representative** who signs is liable in person unless the paper limits the liability to the assets received (Section 29).',
  },
  {
    type: 'text',
    md: '**Negotiation** makes the person who takes the paper its holder: by delivery for a bearer instrument, by endorsement and delivery for an order instrument. An endorsement is **in blank** (a bare signature), **in full** (“Pay Sneha Kulkarni or order”), **restrictive** (“Pay Sneha Kulkarni only”) or **without recourse** (the endorser refuses personal liability). Without delivery nothing passes.\n\n**A holder** is entitled in that person’s own name to the instrument and its amount (Section 8). **A holder in due course** (Section 9) also gave value, took it before the amount was payable, and had no good cause to doubt the title of the giver. Such a holder takes free of fraud and theft. A forged endorsement is different: it passes nothing to anyone.\n\n**Payment in due course** (Section 10) discharges the person who pays. It must follow what the instrument says, so not before the due date; be made in money; go to the person in possession; and be honest and careful, with nothing to suggest that this person is not entitled. A bank that overlooks a clumsy forgery, or pays a stranger after a warning, does not pay in due course.\n\n**Dishonour, noting and protest.** When a bill or note is dishonoured, a notary public can note the fact on it (Section 99) and give a formal certificate of it, called a protest (Section 100). For an inland bill this is optional. A foreign bill must be protested if the country in which it was drawn requires this by law (Section 104).\n\nCrossing of cheques and the offence of a dishonoured cheque under Section 138 each have a topic of their own later in this module.',
  },
  { type: 'check', question: lessonChecks[0] as Question },
  {
    type: 'steps',
    title: 'Finding the due date',
    steps: [
      { title: 'Is there a term at all?', md: 'A cheque, an instrument payable on demand or at sight, and one that names no time get no days of grace.' },
      { title: 'Find the end of the term', md: 'Months run by the calendar, to the same date. If the month has no such date, the term ends on its last day (Section 23). For a term in days, leave out the first day (Section 24).' },
      { title: 'Add three days', md: 'These are the days of grace (Section 22). Each instalment gets them too.' },
      { title: 'Check for a public holiday', md: 'If the date is a public holiday, and every Sunday is one, the instrument is due on the business day before (Section 25).' },
    ],
  },
  {
    type: 'example',
    title: 'A short month and a Sunday',
    md: 'A bill dated 31 December 2025 is payable two months after date. February 2026 has no 31st, so the term ends on 28 February 2026. Three days of grace give 3 March 2026, a Tuesday, and that is the due date. A bill dated 26 January 2026 at one month ends its term on 26 February. Grace gives 1 March 2026, a Sunday, so it is due on Saturday, 28 February 2026.',
  },
  { type: 'check', question: lessonChecks[1] as Question },
];

// ---------------------------------------------------------------- cards

const card = (id: string, conceptId: string, front: string, back: string, example: string, usualMistake: string): Card => ({ id, conceptId, front, back, example, usualMistake });

const cards: Card[] = [
  card('L20.k01', 'c1', 'Negotiable instrument (Section 13)', 'A promissory note, a bill of exchange or a cheque that is payable to order or to bearer.', 'A cheque payable to Zoya Khan or order is a negotiable instrument.', 'Thinking any money document is negotiable.'),
  card('L20.k02', 'c1', 'Presumptions (Section 118)', 'Until the contrary is proved: consideration, date, time of acceptance, transfer before maturity, order of endorsements, due stamping of a lost instrument, and that the holder is a holder in due course.', 'A holder need not first prove that value was given for a note.', 'Treating a presumption as conclusive.'),
  card('L20.k03', 'c2', 'Promissory note (Section 4)', 'A signed writing, not a bank note or currency note, in which the maker promises, without any condition, to pay a fixed sum of money to a named person or to that person’s order. Only the Reserve Bank or the Central Government may issue one payable to bearer.', '“I promise to pay Kunal Bose or order ₹ 50,000” is a note; “I O U ₹ 50,000” is not.', 'Accepting a promise tied to an event that may never happen.'),
  card('L20.k04', 'c2', 'Bill of exchange (Section 5)', 'A signed writing that orders a named person, without any condition, to pay a fixed sum of money to someone, to that person’s order or to bearer.', 'Three months after date pay Deepa Menon or order ₹ 75,000, addressed to a named drawee.', 'Thinking the drawee is liable before accepting.'),
  card('L20.k05', 'c2', 'Cheque (Section 6)', 'A bill of exchange drawn on a named bank and payable only on demand. An electronic cheque counts, and so does the image of a truncated cheque.', 'An order on a shop payable on demand is a bill, not a cheque.', 'Thinking any demand order is a cheque.'),
  card('L20.k06', 'c3', 'Bearer and order instruments (Section 13)', 'Bearer: expressed to be payable to bearer, or the last endorsement is in blank; a cheque with the payee’s name left blank is also treated as bearer. Order: payable to order, or to a particular person with no words barring transfer.', '“Pay Vikram Joshi” with nothing barring transfer is payable to order.', 'Thinking “or order” must be written.'),
  card('L20.k07', 'c3', 'Inland and foreign instruments (Sections 11 and 12)', 'Inland: drawn or made in India, and either payable in India or drawn on someone who is resident there. Every other instrument is foreign.', 'A bill drawn in Kochi on a resident of Jaipur, payable in Dubai, is inland.', 'Treating payment abroad as enough to make it foreign.'),
  card('L20.k08', 'c3', 'Demand and time instruments (Sections 19 and 21)', 'Payable on demand: no time stated, at sight, on presentment, and all cheques. A time instrument is payable after a stated period.', 'A bill payable at sight is a demand instrument and has no days of grace.', 'Mixing up at sight with after sight.'),
  card('L20.k09', 'c3', 'Ambiguous and inchoate instruments (Sections 17 and 20)', 'Ambiguous: may be treated as a note or a bill, as the holder elects, and is so treated afterwards. Inchoate: a signed, stamped paper left blank may be completed up to the amount the stamp covers.', 'A holder in due course recovers the full amount filled in, within the stamp, even beyond the signer’s authority.', 'Ignoring the limit set by the stamp.'),
  card('L20.k10', 'c4', 'Negotiation (Sections 14, 47, 48)', 'A transfer that makes the transferee the holder: delivery for a bearer instrument, endorsement and delivery for an order instrument.', 'An order bill handed over without a signature is not negotiated.', 'Thinking delivery alone passes an order instrument.'),
  card('L20.k11', 'c4', 'Blank and full endorsement (Section 16)', 'Blank: the bare signature of the endorser. Full: the signature with a direction to pay a specified person or order.', 'A blank endorsement makes an order cheque payable to bearer.', 'Calling “Pay Ritu Sharma” restrictive.'),
  card('L20.k12', 'c4', 'Restrictive and without-recourse endorsements (Sections 50 and 52)', 'Restrictive: words limit or exclude further negotiation, or make the endorsee only an agent. Without recourse: the endorser excludes personal liability, and the instrument stays negotiable.', '“Pay Arjun Nair only” restricts; “Pay Arjun Nair or order, sans recourse” does not.', 'Thinking sans recourse stops negotiation.'),
  card('L20.k13', 'c5', 'Holder (Section 8)', 'A person entitled in that person’s own name to the possession of the instrument and to recover the amount from the parties liable.', 'A finder or a thief holds the paper but is not a holder.', 'Treating possession as entitlement.'),
  card('L20.k14', 'c5', 'Holder in due course (Section 9)', 'A person who, for consideration, became the holder before the amount was payable, with no sufficient cause to believe the transferor’s title was defective.', 'A buyer at full value a month before maturity, with no suspicion, qualifies.', 'Forgetting that a donee or a taker after maturity cannot qualify.'),
  card('L20.k15', 'c5', 'Title through a holder in due course (Sections 53, 58, 59)', 'A person deriving title from a holder in due course has those rights; fraud cannot be set up against a holder in due course; a taker after maturity gets only the transferor’s rights.', 'A donee from a holder in due course can recover from the maker.', 'Thinking forgery is a defect a holder in due course takes free of.'),
  card('L20.k16', 'c6', 'Maturity (Sections 22 to 24)', 'The third day after the term ends, for an instrument not payable on demand. Months run by the calendar, to the same date or the last day of the month; days exclude the first day.', 'A note of 31 January 2026 at one month: 28 February + 3 days = 3 March 2026.', 'Leaving out the days of grace or counting a month as 30 days.'),
  card('L20.k17', 'c6', 'Public holiday (Section 25)', 'If maturity falls on a public holiday, including a Sunday, the instrument is due on the next preceding business day.', 'A bill maturing on a Sunday is due on the Saturday before.', 'Moving the date forward.'),
  card('L20.k25', 'c4', 'Delivery (Sections 46 and 57)', 'Delivery is essential to make an instrument and to negotiate it, and must be voluntary. It may be actual or constructive: to the endorsee’s agent, clerk or servant, or where the endorser holds as the endorsee’s agent. A legal representative cannot negotiate by delivery an order instrument the deceased endorsed but did not deliver.', 'A bill endorsed to Kunal Bose and left in the endorser’s own drawer has not passed to Kunal.', 'Treating the signature as the whole transfer.'),
  card('L20.k26', 'c2', 'Section 31 of the Reserve Bank of India Act, 1934', 'Only the Reserve Bank or the Central Government may issue a promissory note payable to bearer, or a bill payable to bearer on demand. Cheques payable to bearer are allowed.', '“On demand pay Deepa Menon or order” is a valid bill; “On demand pay the bearer” is not.', 'Reading the words of Section 4 or 5 alone.'),
  card('L20.k27', 'c1', 'Reach of the Act', 'Section 13 names notes, bills and cheques. The Act also applies to hundis unless a local usage is contrary, and dividend warrants, bearer debentures and similar papers are negotiable by custom. Share certificates, deposit receipts and mate’s receipts are not. The Act came into force on 1 March 1882.', 'A hundi is governed by the Act where no contrary local usage applies.', 'Thinking the three named instruments are the only negotiable ones.'),
  card('L20.k34', 'c9', 'Drawer, drawee and payee', 'The drawer signs the order, the drawee is told to pay, and the payee is to be paid. One person may be both drawer and payee.', 'On a cheque the drawee is always a bank.', 'Mixing up the drawer and the drawee.'),
  card('L20.k35', 'c9', 'Acceptor (Section 7)', 'A drawee who signs an assent on the bill and delivers it, or gives notice of the signing. Only then is the drawee bound, and from then on is the principal debtor.', 'A drawee who writes “Accepted”, signs and returns the bill is the acceptor.', 'Holding a drawee liable before acceptance.'),
  card('L20.k36', 'c9', 'Drawee in case of need (Sections 7, 115 and 116)', 'A second person named on the bill, to be turned to if the drawee fails. The bill is not dishonoured until this person has refused as well, and this person may accept and pay without a protest.', '“In case of need, apply to Kaveri Traders.”', 'Treating the first refusal as dishonour.'),
  card('L20.k37', 'c9', 'Acceptor for honour (Section 108)', 'A person who, after a bill has been noted or protested, accepts it to protect the good name of the drawer or an endorser. If no name is given, it is taken to be for the drawer.', 'A trader accepts a refused bill to save the name of an endorser.', 'Mixing this up with a drawee in case of need, who is named on the bill beforehand.'),
  card('L20.k38', 'c9', 'A minor as a party (Section 26)', 'A minor may draw, endorse, deliver and pass on an instrument. Everybody else is bound, and the minor is not.', 'A note signed by two adults and a minor binds the two adults.', 'Treating the whole instrument as void.'),
  card('L20.k39', 'c9', 'Agent or legal representative who signs (Sections 27 to 29)', 'An agent must show in the signature that it is made for a principal. A legal representative must write in a limit to the assets received. Without such words the signer may be liable in person.', '“For Kaveri Mills Ltd, Anil Mehta, manager” binds only the company.', 'Thinking the bare word “manager” is enough.'),
  card('L20.k40', 'c3', 'Accommodation bill', 'A bill signed without consideration, to help another person raise money.', 'A friend who owes nothing accepts a bill so that the drawer can discount it at a bank.', 'Thinking a later holder for value cannot recover on it.'),
  card('L20.k41', 'c3', 'Fictitious bill (Section 42)', 'A bill with a made-up drawer or payee. An acceptor must still pay a holder in due course who shows that the drawer’s signature and the first endorsement are in the same hand.', 'A clerk draws a bill in an invented name, payable to that name.', 'Thinking the acceptor always escapes.'),
  card('L20.k42', 'c3', 'Clean and documentary bills', 'A documentary bill has papers about goods attached, such as a bill of lading or a railway receipt. A clean bill has none.', 'A bank hands over the bill of lading only when the buyer accepts the bill.', 'Thinking the papers change who is liable on the bill.'),
  card('L20.k43', 'c4', 'Delivery in escrow (Section 46)', 'An instrument handed over on a condition, or for a special purpose only. Between those two parties there is no duty to pay until the condition is met.', 'A cheque given on the footing that it takes effect only when goods arrive.', 'Thinking the condition binds a holder in due course too.'),
  card('L20.k44', 'c10', 'Payment in due course (Section 10)', 'Payment that follows the apparent terms of the instrument, honestly and with care, to the person in possession, when nothing gives reason to doubt that this person is entitled.', 'The acceptor pays the holder on the due date under regular endorsements.', 'Thinking honesty is enough without care.'),
  card('L20.k45', 'c10', 'What payment in due course does', 'It discharges the person who had to pay, even if the money went to someone with no right to it. The true owner must look to the person who was paid.', 'The maker of a note need not pay a second time.', 'Making a careful payer pay twice.'),
  card('L20.k46', 'c10', 'Payment before the due date', 'It is not payment in due course, because it does not follow the apparent terms. The payer takes the risk that the person paid is not entitled.', 'A bill due on 10 July and paid to a thief on 1 June must be paid again to the true owner.', 'Going by the amount and not by the time.'),
  card('L20.k48', 'c3', 'Noting and protest (Sections 99, 100 and 104)', 'Noting: a notary public records the dishonour on the bill or note. Protest: the notary’s formal certificate of the dishonour. A protest is optional for an inland bill, but a foreign bill needs one if the country in which it was drawn requires this by law. Once a protest is proved, the court presumes the dishonour (Section 119).', 'A bill drawn in a country whose law requires a protest is refused in Mumbai: the holder has it protested.', 'Thinking every dishonoured bill must be protested.'),
  card('L20.k47', 'c6', 'No days of grace', 'Cheques, instruments payable on demand, at sight or on presentment, and those that name no time.', 'A note that says only “I promise to pay Zoya Khan ₹ 20,000” is payable on demand.', 'Adding three days to every instrument.'),
];

// ---------------------------------------------------------------- hand-written questions

const handwritten: Question[] = [
  tf(1, 'c2', 'easy', 'Every cheque is a bill of exchange, but not every bill of exchange is a cheque.', true, 'Section 6 makes a cheque a bill of exchange that is drawn on a named bank and payable only on demand.', 'Thought a cheque is a separate species.', 'A cheque is a kind of bill.', ['How does Section 6 define a cheque?']),
  tf(2, 'c4', 'medium', 'An endorsement that passes only part of the amount due on a bill is invalid for negotiation.', true, 'Section 56 makes an endorsement of part of the amount due invalid for the purpose of negotiation.', 'Treated a bill as divisible.', 'The instrument is negotiated for the whole amount due.', ['Can a bill be split?']),
  tf(3, 'c6', 'medium', 'A bill payable two months after date falling due on a Sunday is payable on the following Monday.', false, 'Section 25 makes it due on the next preceding business day, which here is the Saturday.', 'Moved the date forward.', 'The Act moves it back.', ['Forward or back?'], ['Sundays are public holidays. Every other day is a business day unless the question says otherwise.']),
  mcq(
    4,
    'c3',
    'medium',
    'A bill is drawn in Surat by Nirmala Das on Harish Patel, a resident of Toronto, and is payable in Toronto. Which is correct?',
    [
      ['It is a foreign instrument'],
      ['It is an inland instrument, because it is drawn in India', 'Stopped at the place of drawing.', 'It must also be payable in India or drawn on someone resident there.', true],
      ['It is an ambiguous instrument', 'Called it ambiguous.', 'Its form is clear; the question concerns its place.'],
      ['It is not a negotiable instrument', 'Thought a bill across borders is not an instrument.', 'A foreign bill is still a negotiable instrument.'],
    ],
    ['b', 'd', 'a', 'c'],
    { hints: ['Apply both limbs of Section 11.'], working: 'Drawn in India, but neither payable in India nor drawn on a resident of India, so it is not inland.', explanation: 'A foreign instrument: Section 12 covers every instrument that is not inland.' },
  ),
  mcq(
    5,
    'c6',
    'medium',
    'A promissory note dated 30 November 2025 is payable three months after date. No public holiday affects it. On what date does it mature?',
    [
      ['3 March 2026'],
      ['28 February 2026', 'Left out the three days of grace.', 'Section 22 adds three days to the end of the term.', true],
      ['2 March 2026', 'Counted the last day of the term as a day of grace.', 'The three days follow the end of the term.'],
      ['5 March 2026', 'Carried the missing days into March.', 'Section 23 stops at the last day of February.'],
    ],
    ['d', 'b', 'a', 'c'],
    { conventions: ['No public holiday affects the due date in this question.'], hints: ['February 2026 has no 30th.', 'Then add the days of grace.'], working: 'Term ends on the last day of February, 28 February 2026; + 3 days = 3 March 2026.', explanation: 'Under Section 23 the term ends on 28 February 2026, and three days of grace give 3 March 2026.' },
  ),
  ask(12, 'c9', 'medium', 'Esha, the manager of Kaveri Mills Ltd, accepts a bill by signing “Esha, manager”. The signature names no company. The bill is not paid. Can an ordinary holder claim from Esha?', [
    ['Yes, as the signature does not say that it is for the company'],
    ['No, as the word “manager” shows an agent', 'Took a job title for words of agency.', 'The signature must show that it is made for a principal.'],
    ['No, as the debt is that of the company', 'Mixed up the debt and the signature.', 'Whoever signs a bill is liable on it.'],
    ['Yes, as a manager always answers for the bills of a company', 'Reached the result by a wrong rule.', 'With the words “for Kaveri Mills Ltd” there would be no liability in person.'],
  ], ['c', 'a', 'b', 'd'], 'What does the signature itself say?', 'Section 28: an agent who signs without showing the agency is liable in person.'),
  ask(13, 'c5', 'complex', 'A cheque payable to bearer is stolen from Deepa. The thief buys goods with it from Harish, who takes it the same day for its full value and suspects nothing. Can Harish recover from the drawer?', [
    ['Yes, as Harish is a holder in due course'],
    ['No, as a thief can pass no title', 'Used the rule for goods.', 'A bearer instrument passes by delivery, and an honest taker for value is protected.'],
    ['No, as Deepa never endorsed the cheque', 'Asked for an endorsement.', 'A bearer cheque needs none.'],
    ['Yes, as whoever has a bearer cheque can always recover', 'Reached the result by a wrong rule.', 'The thief could not.'],
  ], ['b', 'd', 'c', 'a'], 'How does a bearer cheque pass?', 'Sections 9 and 58: value, before maturity and no cause for doubt. The theft cannot be set up against Harish.'),
  ask(14, 'c4', 'complex', 'Now the cheque was payable to Deepa or order. The thief forged Deepa’s endorsement and passed it to Harish, who is honest and gave full value. Can Harish recover from the drawer?', [
    ['No, as a forged endorsement passes nothing'],
    ['Yes, as Harish is a holder in due course', 'Stopped at the tests of Section 9.', 'One must first be a holder, and a forged endorsement does not make one.'],
    ['Yes, as forgery is only a defect in title', 'Treated forgery like fraud.', 'With fraud there is a real signature.'],
    ['No, as Harish should have asked the bank first', 'Reached the result by a wrong rule.', 'An inquiry would not turn a forged signature into a real one.'],
  ], ['d', 'b', 'a', 'c'], 'Was the cheque ever endorsed by Deepa?', 'An order cheque needs the endorsement of the payee. A forged one is no endorsement at all.'),
  ask(15, 'c10', 'complex', 'A note falls due on 20 August. The maker pays the full amount on 5 August to a person who has the note in hand but had stolen it. The maker acted honestly. Must the maker pay the true owner?', [
    ['Yes, as a payment before the due date is not in due course'],
    ['No, as the maker paid the person in possession', 'Stopped at possession.', 'The payment must also follow the terms of the note.'],
    ['No, as the maker acted honestly', 'Took honesty for the whole test.', 'Section 10 asks for more.'],
    ['Yes, as payment to a thief never discharges the maker', 'Reached the result by a wrong rule.', 'A careful payment on the due date would have.'],
  ], ['b', 'c', 'a', 'd'], 'Did the payment follow what the note says?', 'Section 10: payment must follow the apparent terms of the instrument. This one was made too early.'),
  ask(16, 'c6', 'complex', 'A bill dated 30 December 2025 is payable two months after date. Assume that 3 March 2026, a Tuesday, is a public holiday. When is the bill due?', [
    ['2 March 2026'],
    ['4 March 2026', 'Moved the date forward.', 'Section 25 moves it back.'],
    ['3 March 2026', 'Left out the public holiday.', 'The date moves to the business day before.'],
    ['27 February 2026', 'Moved the end of the term back too.', 'Only the final due date moves.'],
  ], ['c', 'a', 'd', 'b'], 'February 2026 has no 30th.', 'The term ends on 28 February 2026. Three days of grace give 3 March, a holiday, so the bill is due on 2 March 2026, a Monday.'),
  ask(17, 'c1', 'easy', 'Which of these papers is negotiable by custom, though Section 13 does not name it?', [
    ['A dividend warrant'],
    ['A share certificate', 'Took a transferable paper for a negotiable one.', 'It shows who owns shares; handing it over does not give a better title.'],
    ['A deposit receipt', 'Took a paper about money for a promise that passes like cash.', 'It only records a deposit with a bank.'],
    ['A mate’s receipt', 'Mixed it up with papers used in trade by sea.', 'It only shows that goods were received on board a ship.'],
  ], ['b', 'a', 'd', 'c'], 'Which one is an order to pay money that passes from hand to hand?', 'Dividend warrants and bearer debentures are negotiable by custom. The other three papers are not negotiable instruments.'),
];

// ---------------------------------------------------------------- ladder

const hw = (...ns: number[]) => ns.map((n) => `hw:${T}:${String(n).padStart(2, '0')}`);

const ladder = [
  lessonLevel(T, 1, 'Lesson: paper that passes like cash'),
  cardsLevel(T, 2, 'Cards: instruments, parties and holders'),
  questionLevel(T, 3, 'recognition', 'The three instruments', 10, 0.8, { kinds: ['tf', 'mcq'], difficulty: ['easy'], conceptIds: ['c1', 'c2', 'c3'], handwrittenIds: hw(1, 17) }),
  questionLevel(T, 4, 'practice', 'Parties and endorsements', 8, 0.7, { templateIds: ['L20.mcq-name-the-party', 'L20.mcq-endorsement-type', 'L20.tf-negotiation', 'L20.mcq-delivery'], handwrittenIds: hw(2) }),
  questionLevel(T, 5, 'guided', 'Due dates', 8, 0.7, { templateIds: ['L20.mcq-maturity-months', 'L20.mcq-maturity-term', 'L20.mcq-maturity-holiday'], handwrittenIds: hw(3, 5) }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Valid, inland or foreign?', 8, 0.7, { templateIds: ['L20.mcq-valid-note', 'L20.mcq-compare-instruments', 'L20.mcq-inland-foreign', 'L20.mcq-classify-instrument'], handwrittenIds: hw(4) }),
  questionLevel(T, 7, 'medium', 'Who is liable, who is protected?', 8, 0.7, { templateIds: ['L20.mcq-capacity', 'L20.mcq-holder-in-due-course', 'L20.mcq-due-course'], handwrittenIds: hw(12) }),
  questionLevel(T, 8, 'complex', 'Harder cases', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hw(13, 14, 15, 16) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['tf', 'mcq'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: exam pace', 12, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 72 }),
];

// ---------------------------------------------------------------- glossary

const glossary = [
  { term: 'Negotiable instrument', definition: 'A promissory note, a bill of exchange or a cheque that is payable to order or to bearer.' },
  { term: 'Maker', definition: 'The person who signs a promissory note and promises to pay.' },
  { term: 'Drawer', definition: 'The person who signs a bill or cheque ordering payment.' },
  { term: 'Drawee', definition: 'The person directed to pay a bill or cheque.' },
  { term: 'Acceptor', definition: 'The drawee of a bill who has signed an assent to the order.' },
  { term: 'Payee', definition: 'The person to whom, or to whose order, the money is to be paid.' },
  { term: 'Holder', definition: 'A person entitled in that person’s own name to possess the instrument and recover its amount.' },
  { term: 'Holder in due course', definition: 'A holder who took for consideration, before the amount became payable, with no sufficient cause to doubt the transferor’s title.' },
  { term: 'Negotiation', definition: 'A transfer of an instrument that makes the transferee its holder.' },
  { term: 'Endorsement', definition: 'A signature on the instrument, or on a paper attached to it, made for the purpose of negotiation.' },
  { term: 'Ambiguous instrument', definition: 'An instrument that may be treated either as a note or as a bill, as the holder elects.' },
  { term: 'Inchoate instrument', definition: 'A signed and delivered stamped paper left blank or incomplete, which the holder may complete up to the amount of the stamp.' },
  { term: 'Days of grace', definition: 'The three days added to the term of an instrument not payable on demand, at sight or on presentment.' },
  { term: 'Maturity', definition: 'The date on which an instrument falls due.' },
  { term: 'Dishonour', definition: 'Refusal or failure to accept or to pay an instrument duly presented.' },
  { term: 'Constructive delivery', definition: 'Delivery with no change of hands to the endorsee: to the endorsee’s agent, clerk or servant, or where the endorser holds as the endorsee’s agent.' },
  { term: 'Drawee in case of need', definition: 'A person named in a bill or an endorsement, besides the drawee, to be resorted to in case of need.' },
  { term: 'Banker', definition: 'Under Section 3, a person who acts as a banker, and a post office savings bank.' },
  { term: 'Hundi', definition: 'An indigenous instrument in an oriental language, governed by the Act unless a local usage is contrary.' },
  { term: 'Accommodation bill', definition: 'A bill signed without consideration, to help another person raise money.' },
  { term: 'Documentary bill', definition: 'A bill sent together with papers about goods, such as a bill of lading.' },
  { term: 'Escrow', definition: 'Delivery of an instrument on a condition or for a special purpose only.' },
  { term: 'Payment in due course', definition: 'An honest and careful payment, as the instrument provides, to a person in possession who seems entitled.' },
  { term: 'Sans recourse', definition: 'Words by which an endorser refuses personal liability on the instrument.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P01',
    unitId: 'P01-M4',
    unitTitle: 'Negotiable Instruments Act, 1881',
    title: 'Negotiable instruments: notes, bills and cheques',
    summary: 'Promissory notes, bills of exchange and cheques; bearer, order, inland, foreign, demand, time and other kinds of instruments; the parties and who can be one; negotiation and endorsement; holder and holder in due course; due dates and days of grace; payment in due course.',
    theory: true,
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
