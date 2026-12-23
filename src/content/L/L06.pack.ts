/**
 * L06 Breach and remedies: the topic pack (concepts, lesson, cards, hand-written questions, ladder and
 * glossary). Actual and anticipatory breach (Section 39), damages under Section 73, kinds of damages,
 * a sum named for breach under Section 74, quantum meruit, specific performance and injunction, and
 * rescission with compensation under Section 75.
 */
import { formatRupees as r } from '@/engine/math/money';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Card, Concept, LessonBlock, Question } from '../types';

const T = 'L06';

const TF_ASK = 'State whether the statement is true or false, and give a reason.';
const ICA = 'Answer under the Indian Contract Act, 1872.';

// ---------------------------------------------------------------- concepts

const concepts: Concept[] = [
  {
    id: 'c1',
    title: 'Actual and anticipatory breach',
    oneLiner: 'A failure when performance is due is an actual breach; a refusal or a disabling act before that date is an anticipatory breach, and Section 39 lets the promisee end the contract at once.',
    links: ['c2', 'c7'],
  },
  {
    id: 'c2',
    title: 'Damages under Section 73',
    oneLiner: 'Compensation covers loss arising naturally from the breach and loss both parties foresaw when contracting, never remote loss, and allows for the means of keeping the loss down.',
    links: ['c1', 'c3', 'c4'],
  },
  {
    id: 'c3',
    title: 'Kinds of damages',
    oneLiner: 'Ordinary, special, exemplary and nominal damages differ in what they make good and when the court gives them.',
    links: ['c2', 'c4'],
  },
  {
    id: 'c4',
    title: 'Sum named for breach: Section 74',
    oneLiner: 'Where a contract names a sum payable on breach, the court allows reasonable compensation up to that sum, whether it is called liquidated damages or a penalty.',
    links: ['c2', 'c3'],
  },
  {
    id: 'c5',
    title: 'Quantum meruit',
    oneLiner: 'A party not in default may claim a reasonable sum for work done when the contract is cut short by the other party or turns out to be void.',
    links: ['c6', 'c7'],
  },
  {
    id: 'c6',
    title: 'Specific performance and injunction',
    oneLiner: 'The court may order a party to carry out its promise, as for land or a unique article, or restrain it from breaking a negative promise.',
    links: ['c5', 'c7'],
  },
  {
    id: 'c7',
    title: 'Rescission and the choice of remedy',
    oneLiner: 'The injured party may put an end to the contract and still claim compensation under Section 75, choosing the remedy that fits the facts.',
    links: ['c1', 'c2', 'c5', 'c6'],
  },
];

// ---------------------------------------------------------------- the worked example

/** Deccan Fabrics against Sutlej Spinners: the figures quoted in the lesson, checked by the pack test. */
export const EXAMPLE = {
  bales: 100,
  contractPrice: 14000,
  marketOnDueDate: 14600,
  specialLoss: 40000,
  remoteLoss: 15000,
  namedSum: 75000,
  ordinary: 60000,
  total: 100000,
  capped: 75000,
} as const;

const X = EXAMPLE;

// ---------------------------------------------------------------- lesson

const lessonChecks: Question[] = [
  {
    id: 'lesson:L06:01',
    templateId: 'lesson',
    topicId: T,
    conceptId: 'c2',
    kind: 'mcq',
    difficulty: 'easy',
    marks: 1,
    prompt: {
      text: `In the worked example, Sutlej Spinners failed to deliver ${X.bales} bales of cotton yarn to Deccan Fabrics at ${r(X.contractPrice)} a bale. On the due date the market price was ${r(X.marketOnDueDate)} a bale. What are the ordinary damages?`,
    },
    conventions: [ICA, 'The buyer had paid nothing in advance.'],
    hints: ['Ordinary damages: the rise in price on the date of breach, times the quantity.'],
    working: [{ title: 'Ordinary damages', text: `(${r(X.marketOnDueDate)} - ${r(X.contractPrice)}) × ${X.bales} = ${r(X.ordinary)}` }],
    explanation: `The loss that arises naturally from non-delivery is the extra cost of buying in the market on the due date: ${r(X.ordinary)}.`,
    options: [
      { id: 'a', text: r(600) },
      { id: 'b', text: r(X.ordinary) },
      { id: 'c', text: r(X.contractPrice * X.bales) },
      { id: 'd', text: r(X.marketOnDueDate * X.bales) },
    ],
    answer: 'b',
    errors: [
      { value: 'a', mistake: 'Gave the loss on one bale.', why: `The seller failed to deliver ${X.bales} bales.` },
      { value: 'c', mistake: 'Claimed the contract price.', why: 'The buyer paid nothing and saved that price.' },
      { value: 'd', mistake: 'Claimed the whole cost of the substitute yarn.', why: 'The buyer would have paid the contract price anyway; only the extra is a loss.', key: true },
    ],
  },
  {
    id: 'lesson:L06:02',
    templateId: 'lesson',
    topicId: T,
    conceptId: 'c2',
    kind: 'tf',
    difficulty: 'easy',
    marks: 2,
    prompt: {
      text: `${TF_ASK}\n\nHad Sutlej Spinners never been told of the export order, Deccan Fabrics could still recover the ${r(X.specialLoss)} late-delivery charge.`,
    },
    conventions: [ICA],
    hints: ['Was the charge a natural loss, or one that came from special circumstances?'],
    working: [{ title: 'Check the statement', text: 'The charge came from the export order, a special circumstance; Section 73 compensates it only if both parties knew of it when they contracted.' }],
    explanation: 'False. A loss from special circumstances is recoverable only when both parties knew of those circumstances when the contract was made.',
    answer: false,
    reason: 'Under Section 73 a special loss is compensated only if the parties knew, when they made the contract, that it was likely to result from the breach.',
    errors: [{ value: true, mistake: 'Treated every loss caused by the breach as recoverable.', why: 'Without knowledge at the time of contracting, the export charge is not within Section 73.', key: true }],
  },
];

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**The yarn that never came**',
      'Lalitha Iyer runs Deccan Fabrics, a garment unit in Coimbatore. In April it orders a hundred bales of cotton yarn from Sutlej Spinners for delivery at the end of June, and tells the spinners plainly that the yarn is for an export order with a stiff late-delivery charge.',
      '',
      'The end of June comes and no yarn arrives. Deccan Fabrics buys the yarn in the open market that very day, at a higher price, and still misses the export date, so the export house deducts its late-delivery charge. Lalitha is also annoyed at having to cancel a stall at a trade fair over the worry.',
      '',
      'Which of these losses will the law make good? Could Deccan Fabrics have ended the contract earlier if the spinners had refused in May? And what if the contract had fixed a sum payable on breach? This topic answers each question.',
    ].join('\n'),
  },
  {
    type: 'why',
    md: [
      '**Why the law compensates rather than punishes**',
      'A commercial contract is about money and goods. The fair answer to a breach is to put the injured party where performance would have put it: no worse off, and no better.',
      'So the law pays for the loss that flows naturally from the breach, and for a special loss only when the party in breach knew of it when contracting and so accepted the risk. A remote loss, or one the injured party could easily have avoided, stays where it falls.',
    ].join('\n'),
  },
  {
    type: 'text',
    md: [
      '**From the story to the rules**',
      '• **Actual or anticipatory breach.** A failure when performance is due, or during performance, is an **actual** breach. A refusal, or an act that makes performance impossible, before the due date is an **anticipatory** breach. Under **Section 39** the promisee may then put an end to the contract at once, unless it has signified acquiescence in the contract going on. If it keeps the contract alive instead, the contract stays alive for both sides, and a later event that makes it void (Section 56) discharges both.',
      '• **Damages, Section 73.** Compensation for loss that arose naturally in the usual course of things, or that both parties knew, when contracting, to be likely. No compensation for remote and indirect loss; the means of remedying the loss are taken into account.',
      '• **Kinds of damages.** **Ordinary** (natural loss), **special** (from circumstances known when contracting), **exemplary** (only for a broken promise to marry or a bank’s wrongful dishonour of a cheque) and **nominal** (a token sum where a breach caused no loss).',
      '• **Section 74.** Where the contract names a sum for breach, the court gives reasonable compensation not exceeding that sum, whatever the clause is called. A rate of interest that rises on default can be treated as a penalty; a bond for a public duty makes the whole sum payable.',
      '• **Other remedies.** **Rescission** with compensation (Section 75), **quantum meruit** for work done, and the court orders of **specific performance** and **injunction** (Specific Relief Act, 1963). An actual breach discharges the contract; an anticipatory breach does so only when the other party accepts it.',
      '• **Substituted performance.** Since 1 October 2018, Section 20 of the Specific Relief Act, 1963 lets the injured party have the work done by a third party or by its own agency and recover the cost from the party in breach, unless the contract says otherwise. It must first give at least 30 days’ written notice to perform. Afterwards it cannot ask for specific performance, but it can still claim compensation.',
      '• **When rescission is refused.** A court may refuse it if the injured party has affirmed the contract, if the parties can no longer be put back where they were, if a third party has gained rights in good faith, for value and without notice, or if only a part that cannot be separated is to be rescinded (Section 27 of the same Act).',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'Remedies for breach of contract',
      head: ['Remedy', 'What the injured party gets', 'Typical case', 'Where in the law'],
      rows: [
        ['Rescission', 'Freedom from its own promises, plus compensation', 'A supplier refuses to perform at all', 'Sections 39 and 75'],
        ['Damages', 'Money for loss arising naturally or foreseen when contracting', 'Goods not delivered; price has risen', 'Section 73'],
        ['Sum named for breach', 'Reasonable compensation, up to the sum named', 'A building contract with a delay clause', 'Section 74'],
        ['Quantum meruit', 'A reasonable sum for work done', 'An owner stops a contractor halfway', 'General principle of restitution'],
        ['Specific performance', 'An order to perform the promise itself', 'Sale of a particular plot of land', 'Specific Relief Act, 1963'],
        ['Substituted performance', 'The cost of having the promise performed by someone else', 'A contractor who will not finish the job after 30 days’ notice', 'Specific Relief Act, 1963, Section 20'],
        ['Injunction', 'An order restraining a breach', 'A promise not to perform for a rival', 'Specific Relief Act, 1963'],
      ],
    },
  },
  {
    type: 'steps',
    title: 'Working out damages under Section 73',
    steps: [
      { title: 'Date of breach', md: 'Find the date fixed for performance. If the contract was kept alive after an early refusal, that date still governs.' },
      { title: 'Natural loss', md: 'For goods not delivered: (market price on the date of breach − contract price) × quantity, when the market price is higher.' },
      { title: 'Special loss', md: 'Add a loss from special circumstances only if both parties knew of those circumstances when the contract was made.' },
      { title: 'Cut out the rest', md: 'Leave out remote and indirect loss, and any loss the injured party could reasonably have avoided. If the contract names a sum for the breach, the total cannot exceed it (Section 74).' },
    ],
  },
  {
    type: 'example',
    title: 'Deccan Fabrics against Sutlej Spinners',
    md: [
      `Sutlej Spinners failed to deliver ${X.bales} bales at ${r(X.contractPrice)} a bale; on the due date yarn cost ${r(X.marketOnDueDate)} a bale.`,
      `• Natural loss: (${r(X.marketOnDueDate)} − ${r(X.contractPrice)}) × ${X.bales} = ${r(X.ordinary)}.`,
      `• Special loss: the export charge of ${r(X.specialLoss)} is recoverable, because the spinners were told of the export order when the contract was made.`,
      `• Remote loss: the cancelled trade fair stall, ${r(X.remoteLoss)}, is not recoverable.`,
      `Deccan Fabrics recovers ${r(X.total)}. Had the contract named ${r(X.namedSum)} as the sum payable for non-delivery, Section 74 would cap the award at ${r(X.capped)}.`,
    ].join('\n'),
    table: {
      head: ['Item', 'Amount', 'Recoverable?'],
      rows: [
        ['Rise in price on the due date', r(X.ordinary), 'Yes: natural loss'],
        ['Export late-delivery charge', r(X.specialLoss), 'Yes: known when contracting'],
        ['Cancelled trade fair stall', r(X.remoteLoss), 'No: remote'],
        ['Total recoverable', r(X.total), '—'],
      ],
    },
  },
  { type: 'check', question: lessonChecks[0] as Question },
  {
    type: 'why',
    md: [
      '**Why keeping a contract alive is a gamble**',
      'When the other side refuses early, ending the contract at once fixes the claim. Keeping it alive keeps hope of performance, but the contract then stays open for both: if a later event makes performance impossible or unlawful before the due date, the contract becomes void and the claim is gone.',
    ].join('\n'),
  },
  { type: 'check', question: lessonChecks[1] as Question },
];

// ---------------------------------------------------------------- cards

const cards: Card[] = [
  {
    id: 'L06-k01',
    conceptId: 'c1',
    front: 'Actual breach or anticipatory breach?',
    back: 'Actual: failure when performance is due, or during performance. Anticipatory: a refusal, or an act that makes performance impossible, before the due date.',
    example: `Goods worth ${r(250000)} due on 30 September: a letter on 10 August saying they will not come is anticipatory; silence on 30 September is actual.`,
    usualMistake: 'Thinking no breach can happen until the due date arrives.',
  },
  {
    id: 'L06-k02',
    conceptId: 'c1',
    front: 'What may the promisee do on an anticipatory breach (Section 39)?',
    back: 'Put an end to the contract at once and claim compensation, or keep it alive until the due date. Once it has signified acquiescence in the contract going on, it cannot end the contract for that refusal.',
    example: `A buyer told in May that ${r(180000)} of steel will not come in July may treat the contract as ended in May and sue.`,
    usualMistake: 'Believing the promisee must wait for the due date before suing.',
  },
  {
    id: 'L06-k03',
    conceptId: 'c1',
    front: 'What is the risk of keeping a contract alive after an early refusal?',
    back: 'The contract stays alive for both parties. If a later event makes performance impossible or unlawful before the due date, it becomes void (Section 56) and no damages are due.',
    example: `A buyer who ignored a refusal on a ${r(400000)} sugar contract lost the claim when a ban on sales came before the due date.`,
    usualMistake: 'Assuming the early refusal is a breach that survives whatever happens later.',
  },
  {
    id: 'L06-k04',
    conceptId: 'c2',
    front: 'Which losses does Section 73 compensate?',
    back: 'Loss arising naturally in the usual course of things from the breach, and loss both parties knew, when contracting, to be likely to result.',
    example: `Rice at ${r(7000)} a quintal not delivered; market ${r(7400)} on the due date: ${r(400)} a quintal is the natural loss.`,
    usualMistake: 'Claiming the whole cost of the substitute goods instead of the extra over the contract price.',
  },
  {
    id: 'L06-k05',
    conceptId: 'c2',
    front: 'When is a special loss recoverable?',
    back: 'Only when both parties knew, at the time of making the contract, of the special circumstances likely to cause it.',
    example: `A resale penalty of ${r(50000)} is recoverable if the seller was told of the resale when contracting, not if told a week later.`,
    usualMistake: 'Counting knowledge gained after the contract was made.',
  },
  {
    id: 'L06-k06',
    conceptId: 'c2',
    front: 'Remote loss and mitigation',
    back: 'No compensation for remote and indirect loss. The means of remedying the loss are taken into account, so a loss the injured party could reasonably have avoided is not recoverable.',
    example: `A buyer who waits a month while prices climb from ${r(5000)} to ${r(5600)} a unit recovers only the rise up to the due date.`,
    usualMistake: 'Claiming the price on the day the buyer finally chose to buy.',
  },
  {
    id: 'L06-k07',
    conceptId: 'c3',
    front: 'Ordinary, special, exemplary, nominal: which is which?',
    back: 'Ordinary: natural loss. Special: from circumstances known when contracting. Exemplary: beyond the money loss, for a broken promise to marry or a bank’s wrongful dishonour of a cheque. Nominal: a token sum where a breach caused no loss.',
    example: `A bank returns a cheque for ${r(30000)} unpaid though the account holds ${r(90000)}: exemplary damages may be given.`,
    usualMistake: 'Expecting exemplary damages for any deliberate commercial breach.',
  },
  {
    id: 'L06-k08',
    conceptId: 'c3',
    front: 'When are nominal damages awarded?',
    back: 'When a breach is proved but the injured party suffered no real loss; a token sum marks that the right was infringed.',
    example: `Contract price ${r(4000)} a quintal, market ${r(3800)} on the due date: the buyer lost nothing and may get only nominal damages.`,
    usualMistake: 'Thinking a breach without loss must be dismissed outright.',
  },
  {
    id: 'L06-k09',
    conceptId: 'c4',
    front: 'What does Section 74 allow when a contract names a sum for breach?',
    back: 'Reasonable compensation not exceeding the sum named, whether the clause calls it liquidated damages or a penalty.',
    example: `Sum named ${r(300000)}; reasonable compensation ${r(220000)}: award ${r(220000)}. Reasonable compensation ${r(360000)}: award ${r(300000)}.`,
    usualMistake: 'Awarding the named sum automatically, or ignoring it as a cap.',
  },
  {
    id: 'L06-k10',
    conceptId: 'c4',
    front: 'Two special rules in Section 74',
    back: 'Explanation: a rate of interest that rises on default can be treated as a penalty. Exception: a bond for the performance of a public duty makes the whole sum named payable.',
    example: `A public-duty bond of ${r(500000)} is payable in full on breach; a jump from 12% to 36% interest on default may be cut down.`,
    usualMistake: 'Applying the reasonable-compensation rule to a public-duty bond.',
  },
  {
    id: 'L06-k11',
    conceptId: 'c5',
    front: 'What is quantum meruit?',
    back: '“As much as is earned”: a reasonable sum for work done, claimed by a party not in default.',
    example: `A lump sum of ${r(1200000)} for 12 cottages; the owner stops the work after 5: claim ${r(500000)}.`,
    usualMistake: 'Claiming the whole contract price for work never done.',
  },
  {
    id: 'L06-k12',
    conceptId: 'c5',
    front: 'When does quantum meruit apply, and when not?',
    back: 'It applies when the other party prevents completion, when an agreement is found void, when work is done at request with no price fixed, or for parts of a divisible contract enjoyed by the other. It does not help a party who abandons an indivisible contract.',
    example: `A painter who walks off a ${r(80000)} lump-sum job halfway, with no fault of the owner, cannot claim for the half done.`,
    usualMistake: 'Letting the party in default of an entire contract recover.',
  },
  {
    id: 'L06-k13',
    conceptId: 'c6',
    front: 'When will a court order specific performance?',
    back: 'The usual cases are land and unique articles. The Specific Relief Act, 1963 bars it for contracts that depend on personal skill or need constant supervision by the court. Since 1 October 2018 the court must give it unless the Act makes an exception.',
    example: `A seller refusing to convey a particular plot after taking ${r(500000)} as part payment can be ordered to sign the sale deed.`,
    usualMistake: 'Thinking a court can order a singer or painter to perform personally.',
  },
  {
    id: 'L06-k14',
    conceptId: 'c6',
    front: 'What is an injunction?',
    back: 'A court order that stops a party from doing an act, typically one it promised not to do. It may be temporary or permanent.',
    example: `A singer paid ${r(200000)} to sing only at one hall in the season can be restrained from singing at a rival hall.`,
    usualMistake: 'Confusing an injunction, which stops an act, with damages, which pay money.',
  },
  {
    id: 'L06-k15',
    conceptId: 'c7',
    front: 'Does rescinding a contract give up the claim to compensation?',
    back: 'No. Under Section 75, a person who rightly rescinds a contract is entitled to compensation for damage sustained through its non-fulfilment.',
    example: `A buyer who paid ${r(100000)} in advance and rescinds gets the advance back and the rise in price as compensation.`,
    usualMistake: 'Thinking the injured party must choose between rescission and damages.',
  },
  {
    id: 'L06-k16',
    conceptId: 'c7',
    front: 'How is the right remedy chosen?',
    back: 'By the facts: damages for a money loss, the named sum where the contract fixes one, rescission to be free of the contract, quantum meruit for work done, specific performance or an injunction where the promise itself is to be kept or a breach restrained.',
    example: `A builder stopped after ${r(900000)} of work claims quantum meruit; a buyer of a unique flat seeks specific performance.`,
    usualMistake: 'Reaching for damages in every case.',
  },
  {
    id: 'L06-k17',
    conceptId: 'c1',
    front: 'Does a breach end the contract by itself?',
    back: 'An actual breach discharges the contract and gives a right to damages. An anticipatory breach does so only when the other party accepts the refusal; until then the contract goes on, and the promisor may still perform.',
    example: `A seller of ${r(90000)} of cloth refuses in May, is not taken at the word, and delivers on the due date in July: there is no claim.`,
    usualMistake: 'Thinking an early refusal ends the contract whatever the other party does.',
  },
  {
    id: 'L06-k18',
    conceptId: 'c6',
    front: 'What is substituted performance (Section 20 of the Specific Relief Act, 1963)?',
    back: 'After a breach, the injured party may have the contract performed by a third party or its own agency and recover the cost actually spent. It must first give at least 30 days’ written notice to perform. It then loses specific performance but keeps the claim to compensation.',
    example: `A contractor abandons a roof. After notice the owner pays another ${r(150000)} to finish it and claims that sum.`,
    usualMistake: 'Forgetting the notice, or claiming the cost without having the work done.',
  },
  {
    id: 'L06-k19',
    conceptId: 'c7',
    front: 'When may a court refuse to rescind a contract?',
    back: 'When the party has affirmed it; when the parties cannot be put back where they were; when a third party has gained rights in good faith, for value and without notice; or when only a part that cannot be separated is to be rescinded (Section 27 of the Specific Relief Act, 1963).',
    example: `A shop bought by a misstatement is mortgaged to a bank for ${r(800000)}; the bank knew nothing, so the sale is not undone.`,
    usualMistake: 'Thinking that a voidable contract can be rescinded at any time.',
  },
];

// ---------------------------------------------------------------- hand-written questions

const handwritten: Question[] = [
  {
    id: 'hw:L06:01',
    templateId: 'hw',
    topicId: T,
    conceptId: 'c1',
    kind: 'tf',
    difficulty: 'easy',
    marks: 2,
    prompt: { text: `${TF_ASK}\n\nA contract can be broken only on or after the date fixed for its performance.` },
    conventions: [ICA],
    hints: ['Think of a party who announces, weeks ahead, that it will not perform.'],
    working: [{ title: 'Check the statement', text: 'A refusal, or a disabling act, before the due date is an anticipatory breach.' }],
    explanation: 'False. A breach can happen before the due date: an anticipatory breach, by express refusal or by conduct.',
    answer: false,
    reason: 'Under Section 39 a refusal to perform, or disabling oneself from performing, before the due date is a breach that lets the promisee end the contract at once.',
    errors: [{ value: true, mistake: 'Recognised only actual breach.', why: 'An anticipatory breach occurs before the time fixed for performance.', key: true }],
  },
  {
    id: 'hw:L06:02',
    templateId: 'hw',
    topicId: T,
    conceptId: 'c6',
    kind: 'tf',
    difficulty: 'medium',
    marks: 2,
    prompt: {
      text: `${TF_ASK}\n\nRitu Saxena, a dancer, promised to dance only at the theatre of Joseph Mathew during the season and nowhere else. The court may restrain Ritu Saxena from dancing at a rival theatre, though it will not order Ritu Saxena to dance at the theatre of Joseph Mathew.`,
    },
    conventions: [ICA, 'The Specific Relief Act, 1963 governs specific performance and injunctions.'],
    hints: ['Separate the positive promise (to dance here) from the negative one (not to dance elsewhere).'],
    working: [{ title: 'Check the statement', text: 'The positive promise depends on personal skill and is not specifically enforced; the negative promise can be enforced by injunction.' }],
    explanation: 'True. A court will not compel personal performance, but it can restrain breach of a negative promise by an injunction.',
    answer: true,
    reason: 'A contract depending on personal skill is not specifically enforced, but a negative promise within it can be enforced by an injunction restraining its breach.',
    errors: [{ value: false, mistake: 'Thought the court can do nothing once it refuses specific performance.', why: 'An injunction against breaking the negative promise is still available.', key: true }],
  },
  {
    id: 'hw:L06:03',
    templateId: 'hw',
    topicId: T,
    conceptId: 'c3',
    kind: 'mcq',
    difficulty: 'easy',
    marks: 1,
    prompt: { text: 'In which one of these cases may a court award exemplary damages for breach of contract?' },
    conventions: [ICA],
    hints: ['Exemplary damages are given in two cases only.'],
    working: [{ title: 'The case', text: 'Wrongful dishonour of a cheque by a bank holding enough funds is one of the two cases.' }],
    explanation: 'Exemplary damages are given only for a broken promise to marry and for a bank’s wrongful dishonour of a cheque when the account has enough funds.',
    options: [
      { id: 'a', text: 'A seller deliberately fails to deliver goods on the due date' },
      { id: 'b', text: 'A bank wrongfully dishonours a customer’s cheque though the account has enough funds' },
      { id: 'c', text: 'A buyer refuses to pay the price of goods received' },
      { id: 'd', text: 'A contractor finishes a building a month late, causing no loss' },
    ],
    answer: 'b',
    errors: [
      { value: 'a', mistake: 'Thought a deliberate commercial breach attracts exemplary damages.', why: 'A commercial breach is met with compensation for the loss, however deliberate.', key: true },
      { value: 'c', mistake: 'Chose a claim for the price.', why: 'The seller recovers the price and any loss, not exemplary damages.' },
      { value: 'd', mistake: 'Chose a breach without loss.', why: 'A breach that causes no loss earns only nominal damages.' },
    ],
  },
  {
    id: 'hw:L06:04',
    templateId: 'hw',
    topicId: T,
    conceptId: 'c4',
    kind: 'mcq',
    difficulty: 'medium',
    marks: 1,
    prompt: {
      text: `Pushpak Builders agreed to finish a godown for Ganga Rice Mills by 31 October 2026, and to pay ${r(200000)} if it did not. The godown was finished late. Ganga Rice Mills proves a loss of ${r(130000)}, which the court accepts as reasonable compensation. How much can Ganga Rice Mills recover?`,
    },
    conventions: [ICA, 'The contract is an ordinary commercial contract, not a bond for the performance of a public duty.'],
    hints: ['Section 74: reasonable compensation, never more than the sum named.'],
    working: [{ title: 'Apply Section 74', text: `Lower of ${r(130000)} and ${r(200000)} = ${r(130000)}` }],
    explanation: `The named sum of ${r(200000)} is only a ceiling; the reasonable compensation of ${r(130000)} is within it.`,
    options: [
      { id: 'a', text: r(200000) },
      { id: 'b', text: r(130000) },
      { id: 'c', text: r(330000) },
      { id: 'd', text: r(70000) },
    ],
    answer: 'b',
    errors: [
      { value: 'a', mistake: 'Awarded the whole sum named.', why: 'Section 74 gives reasonable compensation not exceeding the sum named, not the sum as of right.', key: true },
      { value: 'c', mistake: 'Added the named sum to the loss.', why: 'The named sum is the ceiling of compensation, not an extra penalty.' },
      { value: 'd', mistake: 'Took the gap between the named sum and the loss.', why: 'Nothing in Section 74 measures compensation by that gap.' },
    ],
  },
  {
    id: 'hw:L06:05',
    templateId: 'hw',
    topicId: T,
    conceptId: 'c5',
    kind: 'mcq',
    difficulty: 'medium',
    marks: 1,
    prompt: {
      text: 'Manoj Tiwari agreed to build a compound wall for Farida Begum for a lump sum. When the wall was about two-thirds built, Farida Begum wrongfully refused to let the work go on. What can Manoj Tiwari claim for the work done?',
    },
    conventions: [ICA],
    hints: ['Who is in default here?'],
    working: [{ title: 'Apply the rule', text: 'The owner prevented completion, so the builder, not in default, may claim a reasonable sum for the work done.' }],
    explanation: 'Quantum meruit: where one party prevents completion, the other may claim the reasonable value of what it has done.',
    options: [
      { id: 'a', text: 'A reasonable sum for the work done, on a quantum meruit' },
      { id: 'b', text: 'Nothing, because the wall was never completed' },
      { id: 'c', text: 'The whole lump sum, as if the wall were finished' },
      { id: 'd', text: 'Only nominal damages, as a token' },
    ],
    answer: 'a',
    errors: [
      { value: 'b', mistake: 'Required completion even though the owner prevented it.', why: 'The party who prevented completion cannot rely on it to avoid paying for work done.', key: true },
      { value: 'c', mistake: 'Claimed the whole price.', why: 'Quantum meruit pays for what was earned, not for work never done.' },
      { value: 'd', mistake: 'Treated the breach as causing no loss.', why: 'Real work was done and has a real value.' },
    ],
  },
  {
    id: 'hw:L06:09',
    templateId: 'hw',
    topicId: T,
    conceptId: 'c2',
    kind: 'mcq',
    difficulty: 'easy',
    marks: 1,
    prompt: {
      text: `Arvind Menon agreed to sell 250 quintals of sugar to Kaveri Foods at ${r(4100)} a quintal, delivery on 15 July 2026, and failed to deliver. That day Kaveri Foods bought the sugar in the market at ${r(4380)} a quintal. How much can it recover as damages?`,
    },
    conventions: [ICA, 'The buyer had paid nothing in advance.', 'The buyer suffered no other loss.'],
    hints: ['Compare the contract price with the market price on the date of breach.'],
    working: [{ title: 'Ordinary damages', text: `(${r(4380)} - ${r(4100)}) × 250 = ${r(70000)}` }],
    explanation: `The natural loss is the extra cost of buying at the market price on the due date: ${r(70000)}.`,
    options: [
      { id: 'a', text: 'Nothing' },
      { id: 'b', text: r(70000) },
      { id: 'c', text: r(1025000) },
      { id: 'd', text: r(1095000) },
    ],
    answer: 'b',
    errors: [
      { value: 'a', mistake: 'Thought a buyer who found other sugar lost nothing.', why: 'The sugar cost more than the contract price.' },
      { value: 'c', mistake: 'Claimed the contract price.', why: 'The buyer paid nothing and saved the contract price.' },
      { value: 'd', mistake: 'Claimed the whole cost of the substitute sugar.', why: 'Only the extra over the contract price is a loss.', key: true },
    ],
  },
  {
    id: 'hw:L06:10',
    templateId: 'hw',
    topicId: T,
    conceptId: 'c7',
    kind: 'mcq',
    difficulty: 'complex',
    marks: 1,
    prompt: {
      text: `Indus Hardware agreed to buy 80 tonnes of steel rods from Vardhan Steel Traders at ${r(52000)} a tonne and paid ${r(600000)} in advance. The rods were not delivered. Indus Hardware rightly rescinded the contract on the due date and bought the rods in the market that day at ${r(54500)} a tonne. How much can it recover in all?`,
    },
    conventions: [ICA, 'No other loss arose.'],
    hints: ['The advance comes back on rescission.', 'Section 75 adds compensation for the damage.'],
    working: [
      { title: 'Compensation', text: `(${r(54500)} - ${r(52000)}) × 80 = ${r(200000)}` },
      { title: 'Add the advance', text: `${r(600000)} + ${r(200000)} = ${r(800000)}` },
    ],
    explanation: `The advance of ${r(600000)} comes back, and Section 75 adds compensation of ${r(200000)}.`,
    options: [
      { id: 'a', text: r(200000) },
      { id: 'b', text: r(400000) },
      { id: 'c', text: r(600000) },
      { id: 'd', text: r(800000) },
    ],
    answer: 'd',
    errors: [
      { value: 'a', mistake: 'Left out the advance.', why: 'Money paid for rods never delivered must be returned.' },
      { value: 'b', mistake: 'Set the loss off against the advance.', why: 'Both sums are owed to the buyer, so they are added.' },
      { value: 'c', mistake: 'Thought rescinding gives up compensation.', why: 'Section 75 gives compensation to a party who rightly rescinds.', key: true },
    ],
  },
  {
    id: 'hw:L06:11',
    templateId: 'hw',
    topicId: T,
    conceptId: 'c1',
    kind: 'mcq',
    difficulty: 'complex',
    marks: 1,
    prompt: {
      text: 'Sona Electricals is to supply 400 fans to Thar Minerals Ltd. on 30 September. On 10 August it writes that it will not supply them. Thar Minerals Ltd. replies that it still expects delivery on the due date. On 20 September a new law bans the sale of such fans. What is the position?',
    },
    conventions: [ICA],
    hints: ['Did Thar Minerals Ltd. accept the refusal of 10 August?', 'Was the contract still alive on 20 September?'],
    working: [
      { title: 'After the reply', text: 'The refusal was not accepted, so the contract went on for both parties.' },
      { title: 'On 20 September', text: 'The sale became unlawful, so the contract became void under Section 56.' },
    ],
    explanation: 'A promisee who keeps the contract alive after an early refusal takes the risk of later events. The ban discharged both parties, so no damages are due.',
    options: [
      { id: 'a', text: 'Damages are due, as the refusal of 10 August was a breach' },
      { id: 'b', text: 'Damages are due, as no fans came on 30 September' },
      { id: 'c', text: 'No damages are due, as the ban made the contract void' },
      { id: 'd', text: 'No damages are due, as a refusal in advance is not a breach' },
    ],
    answer: 'c',
    errors: [
      { value: 'a', mistake: 'Treated an unaccepted refusal as a completed breach.', why: 'The contract went on until the ban ended it.', key: true },
      { value: 'b', mistake: 'Ignored the ban.', why: 'By 30 September there was no contract left to break.' },
      { value: 'd', mistake: 'Reached the right verdict by a wrong rule.', why: 'It is a breach once the other party accepts it as ending the contract.' },
    ],
  },
  {
    id: 'hw:L06:12',
    templateId: 'hw',
    topicId: T,
    conceptId: 'c2',
    kind: 'mcq',
    difficulty: 'medium',
    marks: 1,
    prompt: { text: 'A machine part ordered by a mill arrives a week late, and the mill earns nothing that week. When can the mill recover the profit it lost?' },
    conventions: [ICA],
    hints: ['Lost profit of this kind comes from special circumstances. What does Section 73 ask for?'],
    working: [{ title: 'Apply Section 73', text: 'The loss is recoverable only if both parties knew, when contracting, that a delay would stop the mill.' }],
    explanation: 'A late part does not usually stop a mill, for many mills keep a spare. The seller must have known of the special position when the contract was made.',
    options: [
      { id: 'a', text: 'Always, as the delay caused the loss' },
      { id: 'b', text: 'If the seller was told before the part was sent' },
      { id: 'c', text: 'If the seller knew of the risk when contracting' },
      { id: 'd', text: 'Never, as lost profit is too remote' },
    ],
    answer: 'c',
    errors: [
      { value: 'a', mistake: 'Treated every loss caused by the breach as recoverable.', why: 'A special loss needs knowledge at the time of the contract.', key: true },
      { value: 'b', mistake: 'Counted knowledge gained after the contract was made.', why: 'By then the seller had already fixed the price and the risk.' },
      { value: 'd', mistake: 'Ruled out lost profit in every case.', why: 'A loss that both parties foresaw is not remote.' },
    ],
  },
];

// ---------------------------------------------------------------- ladder

const hw = (...ns: number[]) => ns.map((n) => `hw:${T}:${String(n).padStart(2, '0')}`);

const ladder = [
  lessonLevel(T, 1, 'Lesson: when a contract is broken'),
  cardsLevel(T, 2, 'Cards: breach and remedies'),
  questionLevel(T, 3, 'recognition', 'Spot the breach and the damages', 8, 0.8, {
    kinds: ['tf', 'mcq'],
    difficulty: ['easy'],
    handwrittenIds: hw(1, 3),
  }),
  questionLevel(T, 4, 'practice', 'Damages in figures', 6, 0.7, {
    templateIds: ['L06.num-ordinary-damages-mcq', 'L06.num-special-damages-mcq', 'L06.num-stipulated-sum-mcq', 'L06.num-quantum-meruit-mcq'],
    handwrittenIds: hw(9),
  }),
  questionLevel(T, 5, 'guided', 'Section 73 and Section 74', 6, 0.7, {
    kinds: ['mcq', 'tf'],
    difficulty: ['easy', 'medium'],
    conceptIds: ['c2', 'c3', 'c4'],
    handwrittenIds: hw(4),
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Quantum meruit and court orders', 6, 0.7, {
    templateIds: [
      'L06.mcq-quantum-meruit',
      'L06.num-quantum-meruit-mcq',
      'L06.tf-quantum-meruit',
      'L06.mcq-equitable-remedy',
      'L06.tf-equitable-remedies',
      'L06.tf-rescission',
      'L06.mcq-anticipatory-election',
    ],
    handwrittenIds: hw(2, 5),
  }),
  questionLevel(T, 7, 'complex', 'Harder cases', 6, 0.7, {
    kinds: ['mcq'],
    difficulty: ['complex'],
    handwrittenIds: hw(10, 11),
  }),
  questionLevel(T, 8, 'mixed', 'Mixed review', 10, 0.7, {
    kinds: ['tf', 'mcq'],
    difficulty: ['easy', 'medium', 'complex'],
    handwrittenIds: hw(12),
  }),
  questionLevel(T, 9, 'challenge', 'Challenge', 10, 0.6, {
    kinds: ['tf', 'mcq'],
    difficulty: ['medium', 'complex'],
    handwrittenIds: hw(10, 11, 12),
  }),
];

// ---------------------------------------------------------------- glossary

const glossary = [
  { term: 'Breach of contract', definition: 'Failure, without lawful excuse, to perform a promise under a contract, or a refusal or disabling act that shows it will not be performed.' },
  { term: 'Actual breach', definition: 'A breach on the date fixed for performance or during performance.' },
  { term: 'Anticipatory breach', definition: 'A refusal to perform, or an act that makes performance impossible, before the date fixed for performance.' },
  { term: 'Acquiescence', definition: 'Agreeing, by words or conduct, to the contract going on after the other party’s refusal; under Section 39 it bars ending the contract for that refusal.' },
  { term: 'Ordinary damages', definition: 'Compensation for loss that arises naturally in the usual course of things from the breach.' },
  { term: 'Special damages', definition: 'Compensation for loss from special circumstances that both parties knew of when they made the contract.' },
  { term: 'Remote loss', definition: 'Loss too indirect to be linked to the breach in the usual course of things; Section 73 gives nothing for it.' },
  { term: 'Mitigation', definition: 'Keeping the loss down by reasonable steps; the means of remedying the loss are taken into account in fixing damages.' },
  { term: 'Exemplary damages', definition: 'Damages beyond the money loss, given in contract only for a broken promise to marry or a bank’s wrongful dishonour of a cheque.' },
  { term: 'Nominal damages', definition: 'A token sum awarded where a breach is proved but no real loss was suffered.' },
  { term: 'Liquidated damages and penalty', definition: 'A sum named in the contract as payable on breach; under Section 74 either way the court allows reasonable compensation not exceeding it.' },
  { term: 'Quantum meruit', definition: '“As much as is earned”: a reasonable sum for work done, claimed by a party not in default.' },
  { term: 'Specific performance', definition: 'A court order directing the party in breach to carry out the promise itself.' },
  { term: 'Substituted performance', definition: 'Having a broken promise performed by someone else and recovering the cost from the party in breach, after written notice.' },
  { term: 'Injunction', definition: 'A court order restraining a party from doing an act, often one it promised not to do.' },
  { term: 'Rescission', definition: 'Putting an end to the contract; under Section 75 the party who rightly rescinds may also claim compensation.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P01',
    unitId: 'P01-M2',
    unitTitle: 'Indian Contract Act, 1872',
    title: 'Breach and remedies',
    summary:
      'Telling actual from anticipatory breach and using Section 39; measuring damages under Section 73 with remoteness, special knowledge and mitigation; the kinds of damages; a sum named for breach under Section 74; quantum meruit; specific performance and injunction; and rescission with compensation under Section 75.',
    theory: true,
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
