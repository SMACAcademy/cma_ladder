/**
 * L23 E-contracts and electronic signatures: the topic pack. Validity under Section 10A, click-wrap and its relatives,
 * whose message it is, when and where it is sent and received, signatures and keys, and the documents left out of the Act.
 */
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Card, Concept, LessonBlock, McqQuestion, OptionId } from '../types';

const T = 'L23';
const FRAME = 'Answer on the Information Technology Act, 2000 as amended and the Indian Contract Act, 1872, as in force now.';

const concepts: Concept[] = [
  { id: 'c1', title: 'Are electronic contracts valid?', oneLiner: 'Yes: electronic form is no bar (Section 10A), but every ordinary test of a contract still applies.', links: ['c2', 'c6'] },
  { id: 'c2', title: 'Click-wrap, browse-wrap and shrink-wrap', oneLiner: 'Consent by a click, by using a site, or by opening a package; notice and assent decide whether the terms bind.', links: ['c1'] },
  { id: 'c3', title: 'Whose message is it?', oneLiner: 'Section 11 attributes a record to the originator; Section 12 deals with acknowledgment of receipt.', links: ['c4'] },
  { id: 'c4', title: 'When and where is it sent and received?', oneLiner: 'Section 13: dispatch when it leaves the sender’s control, receipt when it enters the named inbox, at the places of business.', links: ['c3'] },
  { id: 'c5', title: 'Electronic and digital signatures', oneLiner: 'A digital signature is one kind of electronic signature: the private key signs and the public key checks.', links: ['c1', 'c6'] },
  { id: 'c6', title: 'Documents outside the Act', oneLiner: 'The First Schedule leaves out wills, trusts and, with exceptions, powers of attorney and negotiable instruments.', links: ['c1', 'c5'] },
];

type Opt = [text: string, mistake?: string, why?: string];

/** A four-option question; `opts[0]` is right, `opts[1]` is the key mistake and `order` says which stands at a, b, c, d. */
function ask(id: string, conceptId: string, difficulty: McqQuestion['difficulty'], text: string, opts: Opt[], order: string, hint: string, working: string, conventions: string[] = []): McqQuestion {
  const ids: OptionId[] = ['a', 'b', 'c', 'd'];
  const at = [...order].map(Number);
  return {
    id,
    templateId: id.startsWith('hw') ? 'handwritten' : 'lesson',
    topicId: T,
    conceptId,
    kind: 'mcq',
    difficulty,
    marks: 1,
    prompt: { text },
    conventions: [FRAME, ...conventions],
    hints: [hint],
    working: [{ title: 'Apply the rule', text: working }],
    explanation: `${opts[0]?.[0]}. ${working}`,
    options: at.map((k, i) => ({ id: ids[i] as OptionId, text: opts[k]?.[0] ?? '' })),
    answer: ids[at.indexOf(0)] as OptionId,
    errors: opts.slice(1).map((o, i) => ({ value: ids[at.indexOf(i + 1)] as OptionId, mistake: o[1] ?? '', why: o[2] ?? '', ...(i === 0 ? { key: true as const } : {}) })),
  };
}

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: 'Omkar in Kochi taps “Place order” for 40 chairs. The shop in Surat replies “Order accepted”. No one has met, no paper exists and no one has signed. Is there a contract? **Yes.**\n\nSection 10A of the Information Technology Act, 2000 says that a contract is not unenforceable merely because offers, acceptances or revocations were sent electronically. The section settles only the question of **form**. All the usual tests of the Indian Contract Act, 1872 remain: offer and acceptance, free consent, capacity, consideration and a lawful object. So a minor’s click makes no contract, and an unlawful deal stays unlawful on a screen.\n\nA **signature** is needed only where a law or the parties ask for one. Most contracts need none.',
  },
  { type: 'why', md: 'The law could have made a separate code for contracts made online. It did something simpler: it said that an electronic message can do whatever a letter can do, and then answered the few questions that paper never raised. Who sent it, when did it arrive, and how do we know that nobody changed it?' },
  {
    type: 'text',
    md: '**Terms on a screen.**\n\n- **Click-wrap:** a click or tick on “I agree”. It ordinarily binds a user who had fair notice, even one who did not read the terms.\n- **Browse-wrap:** the terms sit behind a link and use of the site is treated as consent. It is weak if the user had no reasonable notice.\n- **Shrink-wrap:** the terms come with a packed product and are accepted by opening or using it.\n\n**Goods on a website** are ordinarily an invitation to make an offer, like goods in a shop window. The order is the offer; the seller’s acceptance makes the contract.\n\n**Whose message?** Section 11 attributes a record to the **originator** if it was sent by the originator, by a person with authority, or by a system programmed to act for the originator. A stranger who breaks into an account is none of these.\n\n**Acknowledgment (Section 12).** If no form was agreed, any reply or conduct that shows receipt will do, even an automatic one. If the originator said that the message binds only on acknowledgment, then until one arrives the message is treated as never sent. If an acknowledgment was asked for but not made a condition, the originator must first give notice with a reasonable time. An acknowledgment says “it arrived”, not “I accept”.',
  },
  {
    type: 'table',
    table: {
      caption: 'Time and place under Section 13, unless the parties agree otherwise',
      head: ['Question', 'Answer'],
      rows: [
        ['When is it dispatched?', 'When it enters a computer resource outside the originator’s control'],
        ['When is it received, if an inbox was named and used?', 'When it enters that inbox, read or not'],
        ['When, if it went to a different inbox?', 'When the addressee retrieves it'],
        ['When, if no inbox was named?', 'When it enters the addressee’s computer resource'],
        ['Where?', 'Sent from the originator’s place of business and received at the addressee’s; the principal place if there are several; the usual residence if there is none. The place of the server does not matter'],
      ],
    },
  },
  {
    type: 'example',
    title: 'One email, four times',
    md: 'Kavitha of Mysuru had asked suppliers to write to orders@ only. Dilip typed an offer at 10.05 a.m.; it left the sender’s system at 10.40 a.m. and entered orders@ at 10.52 a.m. Kavitha read it at 4 p.m.\n\n**Dispatched:** 10.40 a.m., when it passed out of the sender’s control. **Received:** 10.52 a.m., when it entered the named inbox. Reading at 4 p.m. changes nothing.\n\nSuppose Dilip had written to accounts@ instead. Then the offer would be received only when Kavitha retrieved it: 4 p.m.\n\n**Place of receipt:** Mysuru, the place of business, even if the server is in another country and Kavitha read the mail on a train.',
  },
  {
    type: 'check',
    question: ask('lesson:L23:01', 'c4', 'easy', 'A buyer named one inbox for orders. A seller’s message entered it at 9 p.m. and was read at 8 a.m. the next day. When was it received?', [
      ['At 9 p.m., when it entered the inbox'],
      ['At 8 a.m., when it was read', 'Waited for the message to be read.', 'For a named inbox, entry is enough.'],
      ['When the seller finished typing it', 'Took writing for receipt.', 'A draft has not been sent.'],
      ['When the buyer replied', 'Took the reply for receipt.', 'A reply may show receipt, but receipt happened earlier.'],
    ], '1203', 'Was the inbox the one that was named?', 'The message went to the inbox that was named, so it was received on entering it.'),
  },
  {
    type: 'steps',
    title: 'How a digital signature works',
    steps: [
      { title: 'A fingerprint of the file', md: 'A hash function turns the record into a short fixed result. Change one letter and the result changes.' },
      { title: 'Sign with the private key', md: 'The signer’s **private key**, kept secret, locks that result. This makes the signature.' },
      { title: 'Check with the public key', md: 'Anyone can use the signer’s **public key** to check that the signature came from that key and that the record has not changed.' },
      { title: 'Know whose key it is', md: 'A **Certifying Authority**, licensed by the **Controller**, issues a certificate that links the public key to its holder. A holder whose private key is exposed must tell the Certifying Authority without delay.' },
    ],
  },
  {
    type: 'text',
    md: '**Electronic signature** is the wider term. It covers digital signatures and other techniques listed in the Second Schedule, such as signing online through Aadhaar e-KYC. Where a law asks for a signature, Section 5 accepts an electronic signature of the prescribed kind.\n\n**Proof in court.** The Bharatiya Sakshya Adhiniyam, 2023 helps the person who relies on such a signature. A court presumes that an electronic agreement bearing the electronic signatures of the parties was made by them (Section 85), and that the details in an accepted signature certificate are correct (Section 87). A **presumption** is only a starting point: the other side may prove the contrary.\n\n**Outside the Act: the First Schedule** (as changed in 2022).\n\n- A **negotiable instrument**, other than a cheque, and other than a demand promissory note or bill of exchange in favour of, or endorsed by, a body regulated by the Reserve Bank, SEBI or certain other regulators.\n- A **power of attorney**, other than one that lets such a regulated body act for the person who gives it.\n- A **trust**.\n- A **will** or other testamentary disposition.\n\nA contract for the sale of land is not on the list. The laws on stamp duty and registration still have to be met.',
  },
  {
    type: 'check',
    question: ask('lesson:L23:02', 'c6', 'easy', 'Which of these cannot be made as an electronic record under the Information Technology Act?', [
      ['A will'],
      ['A contract to supply rice', 'Thought trade contracts need paper.', 'An ordinary trade contract is not on the excluded list.'],
      ['A cheque', 'Overlooked the exception for cheques.', 'The entry on negotiable instruments leaves out cheques.'],
      ['A contract for software support', 'Thought service contracts need paper.', 'It is not on the excluded list.'],
    ], '2310', 'Which one is named in the First Schedule?', 'Wills are listed in the First Schedule, so the Act does not apply to them.'),
  },
];

const card = (n: number, conceptId: string, front: string, back: string, example: string, usualMistake: string): Card => ({ id: `${T}.k${String(n).padStart(2, '0')}`, conceptId, front, back, example, usualMistake });

const cards: Card[] = [
  card(1, 'c1', 'Section 10A in one line', 'A contract is not unenforceable solely because it was formed by electronic means.', 'An email offer accepted by email makes a contract.', 'Thinking a paper copy must follow.'),
  card(2, 'c1', 'What Section 10A does not do', 'It does not remove the tests of the Indian Contract Act: consent, capacity, consideration and a lawful object.', 'A click by a person aged 16 makes no contract.', 'Reading it as “all online deals are valid”.'),
  card(3, 'c1', 'Is a signature needed?', 'Only where a law or the parties ask for one. Consent may be shown by words or conduct.', 'An order accepted on a website without any signature is good.', 'Saying every e-contract must be digitally signed.'),
  card(4, 'c2', 'Click-wrap', 'Terms are shown and the user must click or tick to accept.', '“I accept the terms” on a payment app.', 'Thinking unread terms never bind.'),
  card(5, 'c2', 'Browse-wrap', 'Terms are behind a link; using the site is treated as consent. It is weak without reasonable notice.', '“Terms of use” in small print at the foot of a page.', 'Treating it as equal to a click.'),
  card(6, 'c2', 'Shrink-wrap', 'Terms come with a packed product; opening or using it is treated as acceptance.', 'A licence under the plastic cover of boxed software.', 'Mixing it up with click-wrap.'),
  card(7, 'c2', 'Is a website display an offer?', 'Ordinarily no. It is an invitation; the order is the offer, and the seller may accept or refuse.', 'A site cancels an order it has not accepted and refunds the money.', 'Thinking the shop is bound once an item is in the cart.'),
  card(8, 'c3', 'Originator, addressee, intermediary', 'Originator: sends the record or has it sent. Addressee: the person meant to receive it. Intermediary: carries, stores or receives it for another.', 'An email company is an intermediary.', 'Calling the email company the originator.'),
  card(9, 'c3', 'Attribution (Section 11)', 'A record is the originator’s if sent by the originator, by an authorised person, or by a system programmed to act for the originator.', 'A stock system that orders paper at night.', 'Thinking a machine’s message belongs to nobody.'),
  card(10, 'c3', 'Acknowledgment (Section 12)', 'If no form is agreed, any communication or conduct that shows receipt is enough.', 'Sending the goods acknowledges the order.', 'Taking “we got your message” as acceptance.'),
  card(11, 'c3', '“Binding only on acknowledgment”', 'If the originator says so, the record is treated as never sent until the acknowledgment is received.', 'An offer sent with this condition and never acknowledged binds nobody.', 'Skipping the notice in the other case, where acknowledgment was asked for but not made a condition.'),
  card(12, 'c4', 'Time of dispatch', 'When the record enters a computer resource outside the originator’s control.', 'When it leaves for an outside mail server.', 'Taking the time the draft was saved.'),
  card(13, 'c4', 'Time of receipt', 'Named inbox: on entry. A different inbox: when retrieved. No inbox named: on entering the addressee’s computer resource.', 'Entered at 9 p.m., read at 8 a.m.: received at 9 p.m.', 'Waiting for the message to be read in every case.'),
  card(14, 'c4', 'Place of sending and receiving', 'The places of business of the two parties; the principal one if there are several; the usual residence if there is none.', 'A trader of Mysuru reads mail in a train: received at Mysuru.', 'Looking at the place of the server.'),
  card(15, 'c5', 'Electronic and digital signature', 'Electronic signature is the wider term. A digital signature is the kind made with a key pair and a hash function.', 'Aadhaar e-KYC signing is an electronic signature.', 'Reversing the two.'),
  card(16, 'c5', 'Private key and public key', 'The private key signs and is kept secret. The public key checks and is shared.', 'A buyer checks a seller’s signature with the seller’s public key.', 'Swapping the two.'),
  card(17, 'c5', 'Controller and Certifying Authority', 'The Controller licenses and supervises. Certifying Authorities issue certificates to users.', 'A director gets a certificate from a licensed Certifying Authority.', 'Thinking the Controller issues certificates to the public.'),
  card(18, 'c6', 'First Schedule: what is outside the Act', 'Negotiable instruments, powers of attorney, trusts and wills. Cheques, and certain papers in favour of regulated lenders, are let in.', 'A family trust deed cannot be made electronically under the Act.', 'Forgetting the exceptions.'),
  card(19, 'c6', 'Exceptions for regulated bodies', 'Demand promissory notes and bills in favour of, or endorsed by, bodies regulated by the Reserve Bank and certain other regulators may be electronic. So may a power of attorney given to such a body.', 'A demand note given to a bank.', 'Stretching the exception to a note given to a friend.'),
  card(20, 'c6', 'Contract for the sale of land', 'Not on the excluded list, so electronic form is allowed; stamp and registration laws still apply.', 'A sale deed must still be registered.', 'Thinking electronic form replaces registration.'),
  card(21, 'c5', 'What does a court presume about electronic signatures?', 'That an electronic agreement bearing the electronic signatures of the parties was made by them, and that the details in an accepted signature certificate are correct (Sections 85 and 87 of the Bharatiya Sakshya Adhiniyam, 2023). The contrary can be proved.', 'A buyer who denies signing has to bring proof, such as a stolen key.', 'Taking a presumption for final proof, or quoting the old Evidence Act.'),
];

const handwritten: McqQuestion[] = [
  ask('hw:L23:01', 'c5', 'easy', 'Hemant signs a contract digitally and emails it to Ila. Which pair of keys is used, first to sign and then to check?', [
    ['Hemant’s private key, then Hemant’s public key'],
    ['Hemant’s public key, then Hemant’s private key', 'Swapped the two keys.', 'The private key signs; if the public key signed, anyone could do it.'],
    ['Hemant’s private key, then Ila’s private key', 'Used the checker’s own key.', 'The two keys must belong to one pair.'],
    ['Ila’s public key, then Ila’s private key', 'Took the steps for sending a secret message.', 'That hides a message; it does not sign it.'],
  ], '1032', 'One key is secret and one is shared. Which can only the signer use?', 'The signer alone holds the private key; anyone can check with the matching public key.'),
  ask('hw:L23:02', 'c3', 'medium', 'A mill’s system is set to email an order for yarn whenever stock is low. One Sunday, with nobody at work, it orders 200 bales. The mill says that no person decided to buy. Is the order the mill’s?', [
    ['Yes, as the mill had the system programmed to act for it'],
    ['No, as only a person can make an offer', 'Thought a machine’s message belongs to nobody.', 'Section 11 covers a system programmed to operate for the originator.'],
    ['No, as it was sent on a holiday', 'Looked at the day.', 'The day makes no difference to who sent it.'],
    ['Yes, but only if the seller proves that a manager saw it', 'Added a condition.', 'Section 11 asks for no human check.'],
  ], '2103', 'Who set the system up, and for whom?', 'Section 11 attributes to the originator a record sent by an information system programmed by or for the originator to operate automatically.'),
  ask('hw:L23:03', 'c2', 'medium', 'A travel site puts its terms behind a pale link at the foot of the page. Nothing draws attention to it. One term says that no refund is ever given. Gauri booked without seeing the link. What is the strongest argument for Gauri?', [
    ['There was no reasonable notice of the terms'],
    ['Online terms are void unless signed', 'Made a signature a condition.', 'Terms can bind without a signature.'],
    ['Online terms bind only companies', 'Limited the rule to companies.', 'They can bind any person competent to contract.'],
    ['A contract to travel cannot be made online', 'Added to the excluded list.', 'Travel contracts are not excluded.'],
  ], '3012', 'What makes browse-wrap weaker than click-wrap?', 'In a browse-wrap arrangement the terms bind only a user who had reasonable notice of them.'),
  ask('hw:L23:04', 'c4', 'complex', 'Naina asked all bidders to write to bids@ by 3 p.m. on Friday, and said that a bid counts only if received by then. Lobsang’s bid entered another inbox of Naina, info@, at 2.10 p.m. on Friday. Naina opened it at 5.30 p.m. When was the bid received, and was it in time?', [
    ['At 5.30 p.m., so it was late'],
    ['At 2.10 p.m., so it was in time', 'Applied the rule for the named inbox.', 'The bid did not go to bids@, so entry alone is not enough.'],
    ['At 3 p.m., so it was in time', 'Took the deadline for the time of receipt.', 'The deadline does not fix when a message arrives.'],
    ['It was never received', 'Thought a wrong route defeats the message for good.', 'It was received when it was retrieved.'],
  ], '1203', 'Did the bid go to the inbox that was named?', 'A record sent to an inbox other than the named one is received when the addressee retrieves it, which was 5.30 p.m.', ['The parties have not agreed on any other rule of time.']),
  ask('hw:L23:05', 'c6', 'complex', 'Four papers are to be made only in electronic form: (1) a demand promissory note in favour of a bank regulated by the Reserve Bank; (2) a promissory note in favour of a neighbour; (3) a contract to supply cement; (4) a trust deed. Which does the Information Technology Act allow?', [
    ['1 and 3 only'],
    ['1, 2 and 3 only', 'Stretched the exception for regulated lenders to everyone.', 'A note in favour of a neighbour stays excluded.'],
    ['3 only', 'Overlooked the exception for regulated lenders.', 'A demand note in favour of a regulated bank is let in.'],
    ['1, 3 and 4 only', 'Forgot that trusts are listed.', 'Trusts are in the First Schedule.'],
  ], '2031', 'Check each paper against the First Schedule and its exceptions.', 'The note to the regulated bank falls within the exception and the supply contract is not on the list. The other two are excluded.'),
];

const hw = (...ns: number[]) => ns.map((n) => `hw:${T}:${String(n).padStart(2, '0')}`);

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P01',
    unitId: 'P01-M2',
    unitTitle: 'Indian Contract Act, 1872',
    title: 'E-contracts and electronic signatures',
    summary: 'Why a contract made online is valid, click-wrap and similar terms, whose message it is and when and where it is received, how electronic and digital signatures work, and the documents that the Information Technology Act leaves out.',
    theory: true,
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder: [
    lessonLevel(T, 1, 'Lesson: a contract without paper'),
    cardsLevel(T, 2, 'Cards: clicks, inboxes and keys'),
    questionLevel(T, 3, 'recognition', 'Name it: wraps, keys and excluded papers', 8, 0.8, { kinds: ['mcq', 'tf'], difficulty: ['easy'], conceptIds: ['c2', 'c5', 'c6'], handwrittenIds: hw(1) }),
    questionLevel(T, 4, 'practice', 'First practice', 8, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy'] }),
    questionLevel(T, 5, 'guided', 'When and where', 8, 0.7, { templateIds: ['L23.mcq-clock-right', 'L23.mcq-dispatch-time', 'L23.mcq-receipt-time', 'L23.mcq-place-of-record'], handwrittenIds: hw(4) }, { hintsOpen: true }),
    questionLevel(T, 6, 'medium', 'Is there a contract?', 8, 0.7, { templateIds: ['L23.mcq-is-it-a-contract', 'L23.mcq-wrap-wrong', 'L23.mcq-whose-message'], handwrittenIds: hw(2, 3) }),
    questionLevel(T, 7, 'medium', 'Signatures and excluded papers', 8, 0.7, { templateIds: ['L23.mcq-sign-wrong', 'L23.mcq-excluded-wrong', 'L23.tf-excluded', 'L23.tf-sender'] }),
    questionLevel(T, 8, 'complex', 'Harder questions', 8, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hw(5) }),
    questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
    questionLevel(T, 10, 'challenge', 'Challenge: exam pace', 12, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 72 }),
  ],
  glossary: [
    { term: 'Electronic record', definition: 'Data, text, images or sound stored, received or sent in electronic form.' },
    { term: 'Originator', definition: 'The person who sends an electronic record or on whose behalf it is sent.' },
    { term: 'Addressee', definition: 'The person whom the originator means to receive the record.' },
    { term: 'Intermediary', definition: 'A person who receives, stores or carries an electronic record for someone else.' },
    { term: 'Click-wrap agreement', definition: 'Online terms accepted by a click or a tick.' },
    { term: 'Browse-wrap agreement', definition: 'Online terms behind a link, said to be accepted by using the site.' },
    { term: 'Shrink-wrap agreement', definition: 'Terms packed with a product, accepted by opening or using it.' },
    { term: 'Electronic signature', definition: 'A signature on an electronic record made by a technique that the Act recognises; it includes a digital signature.' },
    { term: 'Digital signature', definition: 'An electronic signature made with a pair of keys and a hash function.' },
    { term: 'Private key', definition: 'The secret key of a pair, used to make a digital signature.' },
    { term: 'Public key', definition: 'The shared key of a pair, used to check a digital signature.' },
    { term: 'Hash result', definition: 'A short fixed string worked out from a record, which changes if the record changes.' },
    { term: 'Certifying Authority', definition: 'A body licensed to issue electronic or digital signature certificates.' },
  ],
});
