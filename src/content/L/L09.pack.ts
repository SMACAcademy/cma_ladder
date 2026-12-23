/**
 * L09 Bailment and pledge (Indian Contract Act, 1872, Sections 148 to 164 for bailment and 172 to 178 for pledge): teaching pack.
 */
import type { Card, Concept, LessonBlock, McqQuestion, OptionId, Question } from '../types';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';

const T = 'L09';
const ACT = 'Answer under the Indian Contract Act, 1872.';
const WHOLE = 'Amounts are in whole rupees.';
const TF_ASK = 'State whether the statement is true or false, and give a reason.';

// ---------------------------------------------------------------- concepts

const concepts: Concept[] = [
  { id: 'c1', title: 'Bailment: meaning and essentials', oneLiner: 'Delivery of goods for a purpose, on a contract that they will be returned or disposed of as directed; possession passes, ownership does not.', links: ['c2', 'c3', 'c7'] },
  { id: 'c2', title: 'Duties of the bailor', oneLiner: 'Disclose known faults, answer for every fault in goods let for hire, and answer for having no right to bail the goods.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'Duties of the bailee', oneLiner: 'Take the care of a person of ordinary prudence, keep to the agreed use, keep the goods separate, and return them on time.', links: ['c1', 'c2'] },
  { id: 'c7', title: 'Pledge: meaning and essentials', oneLiner: 'A bailment of goods as security for a debt or promise, which needs delivery and leaves ownership with the pawnor.', links: ['c1', 'c8', 'c9'] },
  { id: 'c8', title: 'Pledge by non-owners', oneLiner: 'As a rule only the owner can pledge goods, but a mercantile agent in possession with the owner’s consent can bind the owner under Section 178, and Sections 178A and 179 add two more exceptions.', links: ['c7', 'c9'] },
  { id: 'c9', title: 'Rights and duties of the pawnee and pawnor', oneLiner: 'The pawnee keeps the goods for debt, interest and necessary expenses, and on default may sue or sell on reasonable notice; the pawnor may redeem until actual sale.', links: ['c3', 'c7', 'c8'] },
];

// ---------------------------------------------------------------- lesson

const lessonChecks: Question[] = [
  {
    id: 'lesson:L09:03',
    templateId: 'lesson',
    topicId: T,
    conceptId: 'c1',
    kind: 'mcq',
    difficulty: 'easy',
    marks: 1,
    prompt: { text: 'In the story, what is Basil Thomas while Rekha Nambiar’s sewing machine is with Basil for repair?' },
    conventions: [ACT],
    hints: ['Who delivered the machine, and for what purpose?'],
    working: [{ title: 'Apply the rule', text: 'Rekha delivered the machine for repair, to be returned. The person who receives goods in a bailment is the bailee.' }],
    explanation: 'Bailee. Rekha delivered the machine to Basil for a purpose, on the footing that it will come back.',
    options: [
      { id: 'a', text: 'Bailor' },
      { id: 'b', text: 'Pawnee' },
      { id: 'c', text: 'Buyer' },
      { id: 'd', text: 'Bailee' },
    ],
    answer: 'd',
    errors: [
      { value: 'a', mistake: 'Swapped the two parties.', why: 'The bailor is the person who delivers the goods: Rekha.', key: true },
      { value: 'b', mistake: 'Took repair for security.', why: 'A pawnee holds goods as security for a debt or promise.' },
      { value: 'c', mistake: 'Thought ownership passed.', why: 'Rekha is still the owner; only possession passed.' },
    ],
  },
  {
    id: 'lesson:L09:02',
    templateId: 'lesson',
    topicId: T,
    conceptId: 'c9',
    kind: 'mcq',
    difficulty: 'medium',
    marks: 1,
    prompt: { text: 'Rekha pledged gold bangles to Konkan Urban Bank for a loan of ₹ 2,00,000. Rekha defaulted, with interest of ₹ 12,000 and necessary expenses of ₹ 3,000 also due. After reasonable notice the bank sold the bangles for ₹ 1,90,000. How much does Rekha still owe the bank?' },
    conventions: [ACT, WHOLE, 'Ignore the costs of the sale.'],
    hints: ['Add up everything due to the bank first.'],
    working: [{ title: 'Amount due', text: '₹ 2,00,000 + ₹ 12,000 + ₹ 3,000 = ₹ 2,15,000; less sale proceeds ₹ 1,90,000 = ₹ 25,000' }],
    explanation: 'Under Section 176 the pawnor remains liable for the balance: ₹ 2,15,000 due less ₹ 1,90,000 received is ₹ 25,000.',
    options: [
      { id: 'a', text: '₹ 25,000' },
      { id: 'b', text: '₹ 10,000' },
      { id: 'c', text: 'Nil' },
      { id: 'd', text: '₹ 22,000' },
    ],
    answer: 'a',
    errors: [
      { value: 'b', mistake: 'Left out the interest and the expenses.', why: 'The pawnee holds the goods for the debt, interest and necessary expenses (Section 173).' },
      { value: 'c', mistake: 'Thought the sale ends the debt.', why: 'Section 176 keeps the pawnor liable for the balance.', key: true },
      { value: 'd', mistake: 'Left out the necessary expenses.', why: 'Necessary expenses are also due under Section 173.' },
    ],
  },
];

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**A busy month for Rekha’s embroidery unit**',
      'Rekha Nambiar runs a small embroidery unit. On Monday Rekha leaves a sewing machine with Basil Thomas for repair, on the understanding that it will be collected when fixed. On Tuesday Rekha stores rolls of silk at Deccan Warehousing for a monthly charge. Each time, goods are delivered for a purpose, on a contract that they will come back or be dealt with as Rekha directs. That is a **bailment** (Section 148): Rekha is the **bailor**, and Basil and the warehouse are **bailees**. Possession passes; ownership does not.',
      '',
      'The contract may be express or implied, and no consideration is needed. Delivery need not be hand to hand: actual delivery is a physical handing over, and constructive delivery is anything else that puts the goods in the bailee’s possession (Section 149), such as handing over the keys of a store. A person who already holds the goods and agrees to hold them as bailee becomes one without any fresh delivery.',
      '',
      'There is no bailment of land or a shop room, because only movable goods can be bailed; none when Rekha banks cash, because money is not bailed and the bank owes an equal sum and not the same notes; none when Rekha’s employee uses a machine at work, because that is custody and not possession; and none for ornaments in a bank locker, or a car parked and locked in a parking lot, while the key stays with the owner, because possession has not passed.',
      '',
      'A bailment may benefit the bailor alone (a neighbour keeps valuables free), the bailee alone (a friend borrows a bicycle free) or both (a paid repair). If no reward is paid it is **gratuitous**.',
      '',
      'Later that month Rekha needs money, and hands gold bangles to Konkan Urban Bank as security for a loan. That too is a bailment, of one special kind: a **pledge** (Section 172). Rekha is the **pawnor** and the bank the **pawnee**. The rest of this topic follows what each person owes the other, who bears a loss, and what happens when the loan is not repaid.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'What bailor and bailee owe each other',
      head: ['Point', 'Bailor', 'Bailee'],
      rows: [
        ['Main duty', 'Disclose known faults; answer for all faults in goods let for hire (Section 150)', 'Take the care of a person of ordinary prudence (Section 151)'],
        ['Expenses', 'Repay the necessary expenses of a person who keeps the goods free of charge (Section 158)', 'Pay for separating goods mixed without consent (Section 156)'],
        ['Title', 'Answer for loss from having no right to bail the goods (Section 164)', 'Give the goods back to the bailor and claim no ownership in them'],
        ['Use and return', 'Takes any increase from the goods, such as a calf (Section 163)', 'Keep to the agreed use (Section 154); return the goods on time without waiting for a demand (Sections 160 and 161)'],
      ],
    },
  },
  {
    type: 'steps',
    title: 'Who bears the loss of goods bailed?',
    steps: [
      { title: '1. Is there a special contract?', md: 'A bailee who agreed to answer for any loss does so, however careful (Section 152).' },
      { title: '2. Did the bailee use the goods without authority?', md: 'Then the bailee answers for damage from or during that use, even without negligence (Section 154).' },
      { title: '3. Was the return late through the bailee’s default?', md: 'From that time the goods are at the bailee’s risk, whatever the care taken (Section 161).' },
      { title: '4. Did the bailee take due care?', md: 'A bailee who took the care of a person of ordinary prudence is not responsible (Sections 151 and 152), so the loss stays on the bailor. A bailee who did not take it answers for the loss.' },
    ],
  },
  {
    type: 'why',
    md: 'Why does a hire firm answer for a hidden fault while a friend who lends free does not? The firm earns from the ladder and can inspect it, so the Act puts the risk of every fault on the firm. A friend gains nothing, so the friend need only speak up about faults already known.',
  },
  { type: 'check', question: lessonChecks[0] as Question },
  {
    type: 'steps',
    title: 'Is the pledge good, and what can the pawnee do?',
    steps: [
      { title: '1. Was the pledge made by the owner?', md: 'As a rule only the owner, or someone the owner has authorised, can pledge goods. The main exception is Section 178. A mercantile agent who has the goods, or documents of title to them, with the owner’s consent binds the owner by a pledge in the ordinary course of business, if the pawnee acts in good faith and does not know that the agent lacks authority. A person who got the goods under a voidable contract, not yet rescinded, can also pledge them to such a pawnee (Section 178A), and a person with a limited interest in the goods can pledge them up to that interest (Section 179).' },
      { title: '2. Were the goods delivered?', md: 'A pledge is a bailment of goods that exist, so a promise without delivery is no pledge. The delivery may be constructive, such as handing over the keys of a godown (Section 149).' },
      { title: '3. What does the pledge secure?', md: 'The debt, interest and necessary expenses (Section 173). It does not secure another debt unless this is agreed, though such an agreement is presumed for money lent later (Section 174). Extraordinary expenses can be claimed, but the goods cannot be kept for them (Section 175).' },
      { title: '4. What if the pawnor defaults?', md: 'The pawnee may sue and keep the goods as collateral security, or sell on reasonable notice. A shortfall stays payable by the pawnor and a surplus goes back to the pawnor (Section 176). The pawnor may redeem until the actual sale (Section 177).' },
      { title: '5. What do they owe each other meanwhile?', md: 'The pawnee has a bailee’s duties: take care of the goods, make no unauthorised use, keep them unmixed, and return them with any accretion once paid. The pawnor must pay the debt or perform the promise, repay extraordinary expenses, disclose faults, make good any loss from a defect in title, and pay any deficit after a sale.' },
    ],
  },
  {
    type: 'why',
    md: 'Why does the law protect a pawnee who took goods from an agent who was not the owner? Trade runs on trust in those who appear to hold goods rightly. An owner who hands goods to a mercantile agent, has chosen that agent and made it possible for an honest lender to be misled, so the loss falls on that owner. A thief’s victim has done no such thing, so a pledge by a thief gives no title, however honest the lender.',
  },
  {
    type: 'example',
    title: 'Konkan Urban Bank sells the bangles',
    md: 'Rekha’s loan of ₹ 2,00,000 falls due and is not repaid. Interest of ₹ 12,000 and necessary expenses of ₹ 3,000 are due as well. The bank gives reasonable notice. If the bangles fetch ₹ 2,40,000, the bank keeps ₹ 2,15,000 and pays Rekha ₹ 25,000. If they fetch ₹ 2,00,000, Rekha still owes ₹ 15,000. Until the actual sale Rekha may pay everything due, with the costs of the default, and take the bangles back.',
    table: {
      head: ['Sale brings', 'Due to the bank', 'Result'],
      rows: [
        ['₹ 2,40,000', '₹ 2,15,000', 'Bank pays Rekha ₹ 25,000'],
        ['₹ 2,00,000', '₹ 2,15,000', 'Rekha owes ₹ 15,000'],
      ],
    },
  },
  { type: 'check', question: lessonChecks[1] as Question },
];

// ---------------------------------------------------------------- cards

const card = (n: number, conceptId: string, front: string, back: string, example: string, usualMistake: string): Card => ({
  id: `L09.card-${String(n).padStart(2, '0')}`,
  conceptId,
  front,
  back,
  example,
  usualMistake,
});

const cards: Card[] = [
  card(1, 'c1', 'Bailment (Section 148)', 'One person delivers goods to another for a purpose, and they agree that the goods will come back, or be dealt with as directed, when the purpose is over.', 'A watch left for repair; a suit length given to a tailor; goods stored in a warehouse.', 'Thinking a bailment transfers ownership.'),
  card(2, 'c1', 'Delivery to the bailee (Section 149)', 'Anything that puts the goods in the possession of the intended bailee, or of a person authorised to hold them for the bailee, is delivery.', 'Handing over the only keys of a locked store.', 'Thinking the goods must physically pass from hand to hand.'),
  card(3, 'c1', 'What is not a bailment', 'Land and buildings (not goods); a bank deposit (an equal sum is owed, not the same notes); an employee’s custody of the employer’s goods (no possession); ornaments in a bank locker, or a parked car, while the owner keeps the key (no possession); a sale (nothing comes back).', 'A driver who drives the employer’s car daily is not a bailee of it.', 'Calling every handing over of property a bailment.'),
  card(4, 'c2', 'Bailor’s duty about faults (Section 150)', 'Every bailor must disclose known faults that materially interfere with use or expose the bailee to extraordinary risks. A bailor for hire answers for faults whether or not aware of them.', 'A free lender of a ladder with a hidden crack, unknown to the lender, is not liable; a hire firm is.', 'Applying the rule for hire to a free loan, or the other way round.'),
  card(5, 'c2', 'Increase and title (Sections 163 and 164)', 'Any increase or profit from the goods belongs to the bailor unless otherwise agreed. A bailor answers for loss caused by having no right to bail the goods.', 'A calf born to a bailed cow belongs to the bailor.', 'Letting the bailee keep what the goods produce.'),
  card(6, 'c3', 'Care required of a bailee (Sections 151 and 152)', 'The care a person of ordinary prudence would take of that person’s own goods of the same bulk, quality and value. With that care, and no special contract, the bailee is not responsible for loss.', 'Goods in a sound, guarded godown destroyed by lightning: the bailor bears the loss.', 'Treating the bailee as an insurer, or testing care by the bailee’s own habits.'),
  card(7, 'c3', 'Unauthorised use and late return (Sections 154, 160 and 161)', 'A bailee answers for damage from or during an unauthorised use, even without negligence. Goods must be returned on time without demand; after a default they are at the bailee’s risk.', 'A car lent for a trip to the next town is driven to a hill station and damaged there without fault: the bailee pays.', 'Looking for negligence in these two cases.'),
  card(8, 'c3', 'Mixture of goods (Sections 155 to 157)', 'With consent, each party has a proportionate interest. Without consent and separable, the bailee bears the expense of separation. Without consent and inseparable, the bailee compensates the bailor.', 'Wheat tipped into the bailee’s bin and no longer separable: the bailee pays for it.', 'Thinking the mixture belongs to the bailee.'),
  card(18, 'c7', 'Pledge (Section 172)', 'The bailment of goods as security for the payment of a debt or the performance of a promise. The bailor is the pawnor and the bailee the pawnee.', 'Gold bangles handed to a bank for a loan.', 'Thinking a signed paper without delivery is a pledge.'),
  card(19, 'c7', 'Bailment and pledge compared', 'Every pledge is a bailment, but not the reverse. A pledge is only for security, and lets the pawnee sell on default after notice. A bailee who holds goods for repair or storage holds them for that purpose.', 'A watch left for repair is bailed; a watch left for a loan is pledged.', 'Using the two words as if they meant the same.'),
  card(20, 'c8', 'Mercantile agent (Section 178)', 'A mercantile agent who has goods or documents of title with the owner’s consent, and pledges them in the ordinary course of business, binds the owner if the pawnee acts in good faith without notice.', 'An agent holding silk for sale pledges it to an unsuspecting bank: valid.', 'Forgetting the conditions of good faith and no notice.'),
  card(21, 'c8', 'Other pledges by non-owners (Sections 178A and 179)', 'A person who got goods under a voidable contract that is not yet rescinded can pledge them to a pawnee in good faith without notice. A person with a limited interest can pledge up to that interest. A co-owner in sole possession with the others’ consent, and a seller or buyer left in possession, can also bind the owner when the pawnee is honest and has no notice.', 'A pawnee who lent ₹ 1,00,000 on bangles pledges them again for ₹ 1,60,000: good only up to ₹ 1,00,000.', 'Treating a thief like a person whose contract is voidable; or forgetting that the contract may already have been rescinded.'),
  card(22, 'c9', 'What a pledge secures (Sections 173 to 175)', 'The debt, interest and necessary expenses. Another debt is not secured unless agreed, though agreement is presumed for later advances. Extraordinary expenses can be claimed but give no right to keep the goods.', 'A loan made before the pledge is not secured; one made after it is presumed to be.', 'Keeping the goods for every debt the pawnor owes.'),
  card(23, 'c9', 'Default by the pawnor (Sections 176 and 177)', 'The pawnee may sue and retain the goods, or sell on reasonable notice. A shortfall stays payable; a surplus goes to the pawnor. The pawnor may redeem until the actual sale, paying the expenses of the default.', 'Due ₹ 2,15,000, sold for ₹ 1,90,000: the pawnor still owes ₹ 25,000.', 'Thinking the sale ends the debt, or that the pawnee keeps a surplus.'),
  card(24, 'c1', 'Bailment with or without reward', 'A bailment may benefit the bailor alone, the bailee alone, or both. It may be express or implied, and needs no payment. One without reward is called gratuitous.', 'A parcel minded free by a neighbour; a ladder borrowed free; a radio left for paid repair.', 'Thinking a bailment always needs payment.'),
  card(27, 'c9', 'Duties of pawnee and pawnor', 'The pawnee has a bailee’s duties: care, no unauthorised use, no mixture, return with any accretion when paid. The pawnor must pay, repay extraordinary expenses, disclose faults, answer for a bad title and pay any deficit.', 'A pawnee who wears the pledged necklace to a wedding breaks the duty on use.', 'Thinking a lender owes no duties for the goods.'),
  card(28, 'c8', 'Who cannot pledge', 'A thief, a servant in charge of the goods, a hirer and a mere borrower cannot bind the owner by a pledge, however honest the pawnee is.', 'A hirer of a van pledges it to a finance company: the owner can take the van back.', 'Thinking that possession, or the lender’s good faith, is enough.'),
];

// ---------------------------------------------------------------- hand-written questions

const base = (n: number, conceptId: string, difficulty: Question['difficulty'], marks: number) => ({
  id: `hw:${T}:${String(n).padStart(2, '0')}`,
  templateId: 'handwritten',
  topicId: T,
  conceptId,
  difficulty,
  marks,
});

type Opt = [text: string, mistake?: string, why?: string];

/** A four-option question; `opts[0]` is right, `opts[1]` is the key mistake and `order` says which stands at a, b, c, d. */
function ask(n: number, conceptId: string, difficulty: McqQuestion['difficulty'], text: string, opts: Opt[], order: string, hint: string, working: string): McqQuestion {
  const ids: OptionId[] = ['a', 'b', 'c', 'd'];
  const at = [...order].map(Number);
  return {
    ...base(n, conceptId, difficulty, 1),
    kind: 'mcq',
    prompt: { text },
    conventions: [ACT],
    hints: [hint],
    working: [{ title: 'Apply the rule', text: working }],
    explanation: `${opts[0]?.[0]}. ${working}`,
    options: at.map((k, i) => ({ id: ids[i] as OptionId, text: opts[k]?.[0] ?? '' })),
    answer: ids[at.indexOf(0)] as OptionId,
    errors: opts.slice(1).map((o, i) => ({ value: ids[at.indexOf(i + 1)] as OptionId, mistake: o[1] ?? '', why: o[2] ?? '', ...(i === 0 ? { key: true as const } : {}) })),
  };
}

const handwritten: Question[] = [
  {
    ...base(1, 'c1', 'easy', 2),
    kind: 'tf',
    prompt: { text: `${TF_ASK}\n\nAlka Sinha handed a car to Yash Dubey to repair. Since Alka is still the owner of the car, there is no bailment.` },
    conventions: [ACT],
    hints: ['What passes in a bailment: ownership or possession?'],
    working: [{ title: 'Check the statement', text: 'Possession passed to Yash for a purpose, and the car is to be returned.' }],
    explanation: 'False. Ownership staying with Alka is what a bailment expects; only possession passes.',
    answer: false,
    reason: 'Section 148 needs delivery of goods for a purpose on a contract for their return, and only possession, not ownership, passes to the bailee.',
    errors: [{ value: true, mistake: 'Thought ownership must pass.', why: 'A bailee holds the goods for a purpose and returns them.', key: true }],
  },
  {
    ...base(2, 'c2', 'easy', 1),
    kind: 'mcq',
    prompt: { text: 'Kaveri Hire Service let out a delivery van to Tanvi Shah for a week’s hire. The brakes had a hidden defect that neither of them knew about. The van crashed, and Tanvi spent money on treatment for injuries. Is Kaveri Hire Service liable to Tanvi?' },
    conventions: [ACT],
    hints: ['Was the van bailed for hire?'],
    working: [{ title: 'Apply the provision', text: 'Section 150: a bailor for hire answers for faults whether or not aware of them.' }],
    explanation: 'Liable: under Section 150, goods bailed for hire make the bailor responsible for damage from faults, known or not.',
    options: [
      { id: 'a', text: 'Liable: a bailor for hire answers for faults whether or not it knew of them' },
      { id: 'b', text: 'Not liable: the hire firm did not know of the defect' },
      { id: 'c', text: 'Liable: every bailor answers for hidden faults, even in a free loan' },
      { id: 'd', text: 'Not liable: the hirer took the van as it stood' },
    ],
    answer: 'a',
    errors: [
      { value: 'b', mistake: 'Applied the rule for free loans to goods let for hire.', why: 'Knowledge matters only where goods are not bailed for hire.', key: true },
      { value: 'c', mistake: 'Stretched the rule for hire to a free loan.', why: 'A free lender answers only for faults known to the lender.' },
      { value: 'd', mistake: 'Assumed the hirer accepts the risk.', why: 'No such term is stated, and Section 150 applies.' },
    ],
  },
  {
    ...base(3, 'c3', 'medium', 2),
    kind: 'tf',
    prompt: { text: `${TF_ASK}\n\nFaisal Mirza kept Roshni Sen’s furniture in an open shed, as Faisal does with Faisal’s own furniture, and rain spoiled it. A prudent person would have covered it. Faisal is not liable, because Faisal treated Roshni’s furniture exactly like Faisal’s own.` },
    conventions: [ACT],
    hints: ['Is the test the bailee’s own habits?'],
    working: [{ title: 'Check the statement', text: 'Section 151 asks what a person of ordinary prudence would do.' }],
    explanation: 'False. Faisal’s own habits are not the test.',
    answer: false,
    reason: 'Section 151 sets the care a person of ordinary prudence would take of that person’s own goods, not the care the particular bailee happens to take.',
    errors: [{ value: true, mistake: 'Took the bailee’s own habits as the test.', why: 'The standard is objective.', key: true }],
  },
  {
    ...base(7, 'c8', 'medium', 1),
    kind: 'mcq',
    prompt: { text: 'Bela Roy held a van on hire from Tushar Lele and, pretending to own it, pledged it to Deccan Finance, which acted in good faith. Bela is not a mercantile agent. Is the pledge valid against Tushar?' },
    conventions: [ACT],
    hints: ['Is Bela a person who falls within Section 178?'],
    working: [{ title: 'Apply the provision', text: 'A hirer may use the van but is not its owner, and Section 178 covers a pledge by a mercantile agent.' }],
    explanation: 'Not valid: Bela is neither the owner nor a mercantile agent, and got the van under a genuine hire, so no other exception lets Bela pledge the ownership.',
    options: [
      { id: 'a', text: 'Valid: the pawnee acted in good faith' },
      { id: 'b', text: 'Not valid: a hirer is not a mercantile agent, so the owner is not bound' },
      { id: 'c', text: 'Valid: Bela had possession of the van with the owner’s consent' },
      { id: 'd', text: 'Not valid: a van cannot be the subject of a pledge' },
    ],
    answer: 'b',
    errors: [
      { value: 'a', mistake: 'Thought good faith alone cures the title.', why: 'Good faith helps only within the exceptions, and Bela is within none of them.', key: true },
      { value: 'c', mistake: 'Applied Section 178 to someone who is not a mercantile agent.', why: 'Section 178 needs a mercantile agent, not just any person in possession with consent.' },
      { value: 'd', mistake: 'Got the meaning of goods wrong.', why: 'A van is movable, so its owner can pledge it.' },
    ],
  },
  {
    ...base(8, 'c9', 'medium', 2),
    kind: 'tf',
    prompt: { text: `${TF_ASK}\n\nIshaan Puri pledged a painting to Nitin Bajaj. Nitin spent an extraordinary sum on restoring it after a burst pipe. Nitin may retain the painting until that sum is paid.` },
    conventions: [ACT],
    hints: ['Compare Sections 173 and 175.'],
    working: [{ title: 'Check the statement', text: 'Section 173 covers necessary expenses; Section 175 only gives a right to receive extraordinary ones.' }],
    explanation: 'False. Nitin may recover the sum from Ishaan under Section 175, but cannot retain the painting for it.',
    answer: false,
    reason: 'Section 173 allows retention for the debt, interest and necessary expenses only; extraordinary expenses are a claim under Section 175.',
    errors: [{ value: true, mistake: 'Treated extraordinary expenses like necessary ones.', why: 'Section 175 gives a right to receive them, not to retain for them.', key: true }],
  },
  ask(11, 'c9', 'complex', 'Harsh pledged a stock of rice to Deccan Bank for a loan. Harsh defaulted when ₹ 5,00,000 was due with interest and costs. The bank gave Harsh reasonable notice of a sale on Monday. On Sunday Harsh offered ₹ 5,00,000 and the extra costs of the default. The bank refused and sold the rice on Monday. Who was right?', [
    ['Harsh, as the goods could be redeemed until the actual sale'],
    ['The bank, as the right to redeem ended on default', 'Thought default ends the right to redeem.', 'Section 177 keeps the right alive until the actual sale.'],
    ['The bank, as proper notice of sale had been given', 'Took the notice for the sale.', 'Notice tells the pawnor of the sale; it does not end the right to redeem.'],
    ['Harsh, as only a court can order the sale of a pledge', 'Reached the result by a rule that does not exist.', 'After reasonable notice the pawnee may sell without a court order.'],
  ], '2013', 'Until what moment can the pawnor redeem?', 'Section 177: a pawnor in default may redeem the goods at any time before their actual sale, on paying the expenses of the default too.'),
  ask(12, 'c3', 'complex', 'Pallavi lends a car to Govind free of charge for a trip to the airport. Govind goes to the airport and then on to a beach. At the beach, parked with care, the car is damaged by a falling tree. Can Pallavi recover the repair cost from Govind?', [
    ['Yes, as the damage came during a use that was not allowed'],
    ['No, as Govind parked the car with care', 'Looked for carelessness.', 'Section 154 does not ask for it once the use is outside the agreement.'],
    ['No, as the car was lent free of charge', 'Thought a free loan carries no duties for the borrower.', 'A borrower must keep to the agreed use.'],
    ['Yes, as a borrower makes good every loss', 'Went too far.', 'On the way to the airport a careful borrower would not have been liable.'],
  ], '1302', 'Was the car still being used as agreed?', 'Section 154: a bailee who uses the goods in a way that was not agreed must make good damage arising during that use.'),
  ask(13, 'c9', 'medium', 'Meher pledged a necklace to Nitin for a loan of ₹ 1,00,000. Meher also owes Nitin ₹ 40,000 on an older loan without security. Meher now repays the ₹ 1,00,000 with interest. What can Nitin do about the ₹ 40,000?', [
    ['Return the necklace and sue Meher for ₹ 40,000'],
    ['Keep the necklace until the ₹ 40,000 is paid', 'Gave the pawnee a hold for every debt.', 'The necklace secured only the later loan, unless they agreed otherwise.'],
    ['Sell the necklace and keep ₹ 40,000 of the price', 'Allowed a sale although the secured debt is paid.', 'There is no default on the loan that the necklace secured.'],
    ['Return the necklace and give up the ₹ 40,000', 'Thought the older loan had ended.', 'It is still owed, only without security.'],
  ], '1023', 'Which debt did the necklace secure?', 'Section 174: without an agreement the goods are held only for the debt for which they were pledged. The older loan is still owed.'),
];

// ---------------------------------------------------------------- ladder

const hw = (...ns: number[]) => ns.map((n) => `hw:${T}:${String(n).padStart(2, '0')}`);

const ladder = [
  lessonLevel(T, 1, 'Lesson: bailment and pledge'),
  cardsLevel(T, 2, 'Cards: bailors, bailees and pawnees'),
  questionLevel(T, 3, 'recognition', 'Bailment, sale or pledge?', 10, 0.8, { kinds: ['tf', 'mcq'], difficulty: ['easy'], conceptIds: ['c1', 'c7'], handwrittenIds: hw(1) }),
  questionLevel(T, 4, 'practice', 'First practice', 8, 0.7, { kinds: ['tf', 'mcq'], difficulty: ['easy'], handwrittenIds: hw(2) }),
  questionLevel(T, 5, 'guided', 'Apply the rule', 6, 0.7, {
    templateIds: ['L09.mcq-is-bailment', 'L09.mcq-bailor-liable', 'L09.mcq-who-bears-loss', 'L09.mcq-pledge-valid'],
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Bailor and bailee', 8, 0.7, { kinds: ['tf', 'mcq'], difficulty: ['medium'], conceptIds: ['c1', 'c2', 'c3'], handwrittenIds: hw(3) }),
  questionLevel(T, 7, 'medium', 'Pledge and the pawnee', 8, 0.7, { kinds: ['tf', 'mcq'], difficulty: ['medium'], conceptIds: ['c7', 'c8', 'c9'], handwrittenIds: hw(7, 8, 13) }),
  questionLevel(T, 8, 'complex', 'Harder questions', 8, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hw(11, 12) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['tf', 'mcq'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: exam pace', 12, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 72 }),
];

// ---------------------------------------------------------------- glossary

const glossary = [
  { term: 'Bailment', definition: 'The delivery of goods for a purpose, on a contract that they will be returned or disposed of as directed (Section 148).' },
  { term: 'Bailor', definition: 'The person who delivers the goods in a bailment.' },
  { term: 'Bailee', definition: 'The person to whom the goods are delivered in a bailment.' },
  { term: 'Gratuitous bailment', definition: 'A bailment in which the bailee receives no reward.' },
  { term: 'Pledge', definition: 'The bailment of goods as security for the payment of a debt or the performance of a promise (Section 172).' },
  { term: 'Pawnor', definition: 'The person who pledges the goods.' },
  { term: 'Pawnee', definition: 'The person to whom the goods are pledged.' },
  { term: 'Mercantile agent', definition: 'An agent whose business gives authority to sell goods, consign them for sale, buy goods or raise money on them for others; a pledge by such an agent can bind the owner (Section 178).' },
  { term: 'Redemption', definition: 'The pawnor’s recovery of the goods by paying what is due, possible until the actual sale (Section 177).' },
  { term: 'Document of title', definition: 'A paper, such as a railway receipt or a dock warrant, that stands for goods and gives control of them.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P01',
    unitId: 'P01-M2',
    unitTitle: 'Indian Contract Act, 1872',
    title: 'Bailment and pledge',
    summary:
      'What makes a bailment; the main duties of bailor and bailee, and who bears a loss; what makes a pledge; when a pledge by a mercantile agent or another non-owner binds the owner; and the rights and duties of the pawnee and the pawnor.',
    theory: true,
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
