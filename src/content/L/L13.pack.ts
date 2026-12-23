/**
 * L13 Transfer of ownership and delivery: the topic pack (concepts, lesson, cards, hand-written
 * questions, ladder and glossary). When the property passes in specific and unascertained goods and in
 * goods on approval (Sections 18 to 25), risk following the property (Section 26), title by a non-owner
 * (Sections 27 to 30), and delivery, wrong quantities, instalments and acceptance (Sections 31 to 44).
 */
import { formatRupees as r } from '@/engine/math/money';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Card, Concept, LessonBlock, McqQuestion, OptionId, Question } from '../types';

const T = 'L13';

const TF_ASK = 'State whether the statement is true or false, and give a reason.';
const SGA = 'Answer under the Sale of Goods Act, 1930.';

// ---------------------------------------------------------------- concepts

const concepts: Concept[] = [
  {
    id: 'c1',
    title: 'Property in specific goods',
    oneLiner: 'Specific goods in a deliverable state pass when the contract is made; if the seller must still put them into a deliverable state or weigh them to find the price, they pass only when that is done and the buyer has notice.',
    links: ['c2', 'c4'],
  },
  {
    id: 'c2',
    title: 'Unascertained goods and appropriation',
    oneLiner: 'No property passes in unascertained goods until they are ascertained; it passes when goods of the description are unconditionally appropriated to the contract with the assent of the other party, unless the seller reserves the right of disposal.',
    links: ['c1', 'c4', 'c6'],
  },
  {
    id: 'c3',
    title: 'Goods on approval or sale or return',
    oneLiner: 'The property passes when the buyer approves or does an act adopting the transaction, or keeps the goods beyond the time for return without rejecting them.',
    links: ['c1', 'c5'],
  },
  {
    id: 'c4',
    title: 'Risk follows property',
    oneLiner: 'Unless otherwise agreed, the goods are at the risk of the owner, whether delivered or not; a party whose fault delays delivery bears any loss caused by that delay.',
    links: ['c1', 'c2', 'c6'],
  },
  {
    id: 'c5',
    title: 'Title by a non-owner',
    oneLiner: 'No one can give a better title than the seller has, except where the owner is estopped, or the seller is a mercantile agent, a joint owner, a holder under a voidable contract, or a seller or buyer in possession, or where the law gives a power to sell.',
    links: ['c3'],
  },
  {
    id: 'c6',
    title: 'Delivery and its rules',
    oneLiner: 'Delivery is the voluntary transfer of possession, actual, symbolic or by acknowledgement; the Act fills the gaps on place, time, hour, cost, carriers and goods held by third persons.',
    links: ['c2', 'c4', 'c7'],
  },
  {
    id: 'c7',
    title: 'Wrong quantity, instalments and acceptance',
    oneLiner: 'A buyer may reject a short, excess or mixed delivery or keep goods at the contract rate, need not take instalments unless agreed, is deemed to accept by words, conduct or delay, and pays for neglecting to take delivery.',
    links: ['c6'],
  },
];

// ---------------------------------------------------------------- the worked example

/** Sahyadri Bakers: the figures quoted in the lesson, checked by the pack test. */
export const EXAMPLE = {
  ovenPrice: 240000,
  bagsOrdered: 50,
  bagsSent: 60,
  rate: 1800,
  market: 2000,
  keepAll: 108000,
  keepContract: 90000,
  excessAtMarket: 110000,
} as const;

const X = EXAMPLE;

// ---------------------------------------------------------------- lesson

const lessonChecks: Question[] = [
  {
    id: 'lesson:L13:01',
    templateId: 'lesson',
    topicId: T,
    conceptId: 'c7',
    kind: 'mcq',
    difficulty: 'easy',
    marks: 1,
    prompt: { text: `In the worked example, Sahyadri Bakers ordered ${X.bagsOrdered} bags of flour at ${r(X.rate)} a bag and received ${X.bagsSent}. The market price on that day was ${r(X.market)} a bag. If it keeps all ${X.bagsSent} bags, how much must it pay?` },
    conventions: [SGA],
    hints: ['A buyer who keeps a larger quantity pays for all of it at one rate. Which one?'],
    working: [{ title: 'Apply the rule', text: `${X.bagsSent} × ${r(X.rate)} = ${r(X.keepAll)}. Section 37(2) applies the contract rate to the whole quantity kept.` }],
    explanation: `${X.bagsSent} × ${r(X.rate)} = ${r(X.keepAll)}. Section 37(2) applies the contract rate to the whole quantity kept.`,
    options: [
      { id: 'a', text: `${r(X.excessAtMarket)}` },
      { id: 'b', text: `${r(X.keepAll)}` },
      { id: 'c', text: `${r(X.keepContract)}` },
      { id: 'd', text: `${r(120000)}` },
    ],
    answer: 'b',
    errors: [
      { value: 'c', mistake: 'Paid only for the quantity ordered.', why: 'A buyer who keeps the excess pays for it too.', key: true },
      { value: 'a', mistake: 'Priced the excess at the market rate.', why: 'The whole is paid for at the contract rate.' },
      { value: 'd', mistake: 'Priced all the bags at the market rate.', why: 'The contract rate applies to every bag kept.' },
    ],
  },
  {
    id: 'lesson:L13:02',
    templateId: 'lesson',
    topicId: T,
    conceptId: 'c4',
    kind: 'mcq',
    difficulty: 'easy',
    marks: 1,
    prompt: { text: 'The oven was still in the showroom of Deccan Kitchen Equipment when the fire came. Who bears the loss, and why?' },
    conventions: [SGA],
    hints: ['When did ownership pass, and does risk follow possession or ownership?'],
    working: [{ title: 'Apply the rule', text: 'The oven was specific, ready and sold without conditions, so ownership passed with the contract (Section 20), and the risk with it (Section 26).' }],
    explanation: 'The oven was specific, ready and sold without conditions, so ownership passed with the contract (Section 20), and the risk with it (Section 26).',
    options: [
      { id: 'a', text: 'Deccan Kitchen Equipment, as the oven was in its showroom' },
      { id: 'b', text: 'Deccan Kitchen Equipment, as the oven was not paid for' },
      { id: 'c', text: 'Sahyadri Bakers, as it already owned the oven' },
      { id: 'd', text: 'Both equally, as no one was at fault' },
    ],
    answer: 'c',
    errors: [
      { value: 'a', mistake: 'Tied the risk to possession.', why: 'Risk follows ownership.', key: true },
      { value: 'b', mistake: 'Tied the risk to payment.', why: 'Ownership passed when the contract was made.' },
      { value: 'd', mistake: 'Split an accidental loss.', why: 'The Act puts it on the owner.' },
    ],
  },
];

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**The oven and the flour**',
      'Meena Kulkarni runs Sahyadri Bakers in Pune. On a Monday it buys a particular deck oven standing ready in the showroom of Deccan Kitchen Equipment, to be paid for and collected on Saturday. On the same day it orders fifty bags of flour from the stock of Krishna Flour Mills, to be sent by rail.',
      '',
      'On Thursday a fire guts the showroom, oven and all. The next week sixty bags of flour arrive instead of fifty. A neighbour, meanwhile, wants to sell Meena a mixer that, it turns out, the neighbour had only borrowed.',
      '',
      'Who loses the oven? Must Meena keep, or pay for, the extra flour? Can Meena own a mixer bought from someone who did not own it? This topic answers each question.',
    ].join('\n'),
  },
  {
    type: 'why',
    md: [
      '**Why ownership matters more than possession**',
      'Goods are often paid for in one place, kept in another and used in a third. The Act needs one clear answer to who owns them at each moment, because the owner normally carries the risk of fire and theft, can resell them, and is the one whose creditors can reach them.',
      'So the Act fixes the moment the property passes by the intention of the parties, with rules to find that intention when they have not said it.',
    ].join('\n'),
  },
  {
    type: 'text',
    md: [
      '**From the story to the rules**',
      '• **Specific goods (Sections 19 to 22).** Ready goods sold unconditionally pass when the contract is made, even if payment or delivery is later. If the seller must first put them into a deliverable state, or weigh or measure them to find the price, they pass only when that is done and the buyer has notice.',
      '• **Unascertained goods (Sections 18, 23 and 25).** Nothing passes until the goods are ascertained. The property passes on an unconditional appropriation of goods of the description, in a deliverable state, by one party with the assent of the other; handing them to a carrier for the buyer, without reserving the right of disposal, is such an appropriation.',
      '• **Approval or sale or return (Section 24).** The property passes on approval, on an act adopting the transaction, or when the buyer keeps the goods beyond the time for return without rejecting them.',
      '• **Risk (Section 26).** Unless otherwise agreed, risk follows the property, whether or not the goods have been delivered; a party whose fault delays delivery bears a loss that the delay caused.',
      '• **Title (Sections 27 to 30).** A buyer gets no better title than the seller had, except in a few cases that protect a buyer in good faith. A resale by an unpaid seller under Section 54(3) is one more, met later with the rights of an unpaid seller. A finder of lost goods may also sell them if the owner cannot be found, or refuses to pay the lawful charges, and the goods may perish or those charges reach two-thirds of their value.',
      '• **Delivery (Sections 31 to 44).** Delivery may be actual, symbolic or by acknowledgement. The Act settles place, time, cost and wrong quantities, and what counts as acceptance.',
      '• **Goods sent by sea.** Under a CIF contract the price covers cost, insurance and freight. The seller ships and insures the goods and then delivers the documents, and the buyer pays against them, so it is often called a sale of documents. Under an FOB (free on board) contract the seller puts the goods on board at its own cost, and the risk then passes to the buyer. Under an ex-ship contract the seller must deliver from the ship at the port of arrival and bears the risk until then.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'When does the property pass?',
      head: ['Kind of goods or sale', 'The property passes', 'Where in the Act'],
      rows: [
        ['Specific goods, ready, unconditional contract', 'When the contract is made', 'Section 20'],
        ['Specific goods the seller must put into a deliverable state', 'When that is done and the buyer has notice', 'Section 21'],
        ['Specific goods the seller must weigh or measure to find the price', 'When that is done and the buyer has notice', 'Section 22'],
        ['Unascertained or future goods sold by description', 'On unconditional appropriation with the assent of the other party', 'Sections 18 and 23'],
        ['Goods on approval or sale or return', 'On approval, adoption, or keeping them too long', 'Section 24'],
        ['Seller reserves the right of disposal', 'When the conditions imposed are fulfilled', 'Section 25'],
      ],
    },
  },
  {
    type: 'steps',
    title: 'Working out who bears a loss',
    steps: [
      { title: 'Identify the goods', md: 'Specific (identified when the contract was made) or unascertained (to be taken from a stock or still to be made)?' },
      { title: 'Find when the property passed', md: 'Apply Sections 20 to 24, and check for a reserved right of disposal under Section 25.' },
      { title: 'Risk follows property', md: 'Under Section 26 the owner at the time of the loss bears it, whether or not the goods were delivered, unless the parties agreed otherwise.' },
      { title: 'Check for fault', md: 'If delivery was delayed through the fault of a party, that party bears any loss that would not have happened but for the delay.' },
    ],
  },
  {
    type: 'example',
    title: 'Sahyadri Bakers',
    md: [
      `The oven, priced at ${r(X.ovenPrice)}, was a particular oven, ready for use and sold unconditionally, so the property passed on Monday. The fire on Thursday is the loss of Sahyadri Bakers, which must still pay ${r(X.ovenPrice)}.`,
      `The flour came from a stock, so nothing passed until bags matching the contract were appropriated to it. Sending ${X.bagsSent} bags against an order for ${X.bagsOrdered} was not such an appropriation, so Section 37(2) gives Sahyadri Bakers a choice. The contract rate was ${r(X.rate)} a bag; the market price on arrival was ${r(X.market)}.`,
      `• Keep ${X.bagsOrdered} bags and reject the rest: pay ${r(X.keepContract)}.`,
      `• Keep all ${X.bagsSent} bags: pay ${X.bagsSent} × ${r(X.rate)} = ${r(X.keepAll)}, at the contract rate, not ${r(X.excessAtMarket)}.`,
      '• Or reject the whole delivery.',
      'The mixer: the neighbour had only borrowed it, so Meena would get no title unless an exception applied; none does.',
    ].join('\n'),
    table: {
      head: ['Choice under Section 37(2)', 'Bags kept', 'Amount payable'],
      rows: [
        ['Keep the contract quantity, reject the rest', String(X.bagsOrdered), r(X.keepContract)],
        ['Keep the whole delivery', String(X.bagsSent), r(X.keepAll)],
        ['Reject the whole delivery', '0', '—'],
      ],
    },
  },
  { type: 'check', question: lessonChecks[0] as Question },
  {
    type: 'why',
    md: [
      '**Why some buyers from a non-owner are protected**',
      'The general rule protects the owner. But where the owner has trusted someone with the goods, such as a dealer, a co-owner, or a buyer allowed to take them home, an innocent buyer who pays in good faith is protected instead. Between two innocent people, the one who made the deception possible bears the loss.',
    ].join('\n'),
  },
  { type: 'check', question: lessonChecks[1] as Question },
];

// ---------------------------------------------------------------- cards

const cards: Card[] = [
  {
    id: 'L13-k01',
    conceptId: 'c1',
    front: 'When does the property pass in specific goods in a deliverable state?',
    back: 'When an unconditional contract is made, even if payment or delivery is postponed (Section 20).',
    example: `A particular tractor sold on 3 June for ${r(650000)}, paid for and collected on 20 June: the buyer owned it from 3 June.`,
    usualMistake: 'Thinking the property waits for payment or delivery.',
  },
  {
    id: 'L13-k02',
    conceptId: 'c1',
    front: 'Specific goods that the seller must repair, or weigh to fix the price: when does the property pass?',
    back: 'Only when the seller has done that thing and the buyer has notice that it has been done (Sections 21 and 22).',
    example: `A used van at ${r(420000)} to be repainted first: repainted on 10 July, buyer told on 12 July; the property passes on 12 July.`,
    usualMistake: 'Forgetting that the buyer must have notice.',
  },
  {
    id: 'L13-k03',
    conceptId: 'c2',
    front: 'Can property pass in goods that have not been identified?',
    back: 'No. Under Section 18 no property passes in unascertained goods until they are ascertained.',
    example: `Paying ${r(150000)} in advance for 60 quintals out of a stock of 500 does not make any quintal the buyer’s.`,
    usualMistake: 'Thinking payment in advance passes the property.',
  },
  {
    id: 'L13-k04',
    conceptId: 'c2',
    front: 'What is an unconditional appropriation?',
    back: 'Goods of the contract description, in a deliverable state, irrevocably attached to the contract by one party with the assent, express or implied, of the other (Section 23(1)). Delivery to a carrier for the buyer without reserving the right of disposal is one (Section 23(2)).',
    example: `Sugar worth ${r(280000)} handed to the railway consigned to the buyer passes to the buyer on handing over.`,
    usualMistake: 'Treating the seller merely setting goods aside as appropriation.',
  },
  {
    id: 'L13-k05',
    conceptId: 'c2',
    front: 'What is the effect of reserving the right of disposal?',
    back: 'The property does not pass until the conditions the seller imposed, usually payment, are fulfilled (Section 25), even if the goods are with a carrier.',
    example: `Goods worth ${r(500000)} shipped with the bill of lading to the seller’s own order stay the seller’s until the buyer pays.`,
    usualMistake: 'Thinking delivery to a carrier always passes the property.',
  },
  {
    id: 'L13-k06',
    conceptId: 'c3',
    front: 'Goods on approval: three ways the property passes',
    back: 'The buyer signifies approval; the buyer does an act adopting the transaction (such as reselling or pledging); or the buyer keeps the goods beyond the time fixed, or a reasonable time, without rejecting them (Section 24).',
    example: `A carpet worth ${r(85000)} taken on approval and pledged on the third day belongs to the buyer from the pledge.`,
    usualMistake: 'Looking only for approval in words.',
  },
  {
    id: 'L13-k07',
    conceptId: 'c3',
    front: 'What stops the property in goods on approval from passing?',
    back: 'Notice of rejection given within the time fixed, or within a reasonable time where none is fixed.',
    example: `A camera worth ${r(120000)} rejected in writing on day 6 of a 10-day approval never belongs to the buyer.`,
    usualMistake: 'Thinking that keeping the goods after rejecting them passes the property.',
  },
  {
    id: 'L13-k08',
    conceptId: 'c4',
    front: 'Who bears the risk of accidental loss?',
    back: 'Unless otherwise agreed, the owner: risk passes with the property, whether delivery has been made or not (Section 26).',
    example: `A sold sofa set worth ${r(95000)}, still at the shop when it burns, is the buyer’s loss if the property had passed.`,
    usualMistake: 'Tying the risk to possession.',
  },
  {
    id: 'L13-k09',
    conceptId: 'c4',
    front: 'How does fault change the risk?',
    back: 'Where delivery is delayed through the fault of either party, the goods are at the risk of that party for any loss that would not have happened but for the fault.',
    example: `A seller who wrongly holds back goods worth ${r(300000)} past the delivery date bears the flood damage they then suffer.`,
    usualMistake: 'Applying the general rule even where one party caused the delay.',
  },
  {
    id: 'L13-k10',
    conceptId: 'c5',
    front: 'What is the general rule on title by a non-owner?',
    back: 'Under Section 27, the buyer gets no better title than the seller had, unless the owner is by conduct precluded from denying the authority of the seller.',
    example: `A laptop worth ${r(70000)} bought in good faith from a thief can be recovered by the owner.`,
    usualMistake: 'Thinking good faith and full price cure a defect in title.',
  },
  {
    id: 'L13-k11',
    conceptId: 'c5',
    front: 'Mercantile agent and joint owner exceptions',
    back: 'A mercantile agent in possession with the owner’s consent, selling in the ordinary course of business (proviso to Section 27), or a joint owner in sole possession with the co-owners’ permission (Section 28), passes a good title to a buyer in good faith without notice.',
    example: `A car left with a dealer to sell for at least ${r(500000)} and sold for ${r(460000)} to an innocent buyer: the buyer keeps it.`,
    usualMistake: 'Forgetting that the agent must have possession with the owner’s consent.',
  },
  {
    id: 'L13-k12',
    conceptId: 'c5',
    front: 'Voidable contract, seller in possession, buyer in possession',
    back: 'A holder under a voidable contract not yet rescinded (Section 29), a seller who stays in possession after selling (Section 30(1)), and a buyer who got possession with the seller’s consent (Section 30(2)) can pass a good title to a buyer in good faith without notice.',
    example: `A ring worth ${r(250000)} obtained by fraud and resold before the owner rescinds passes to the innocent buyer.`,
    usualMistake: 'Thinking fraud always prevents any title from passing.',
  },
  {
    id: 'L13-k13',
    conceptId: 'c6',
    front: 'Three modes of delivery',
    back: 'Actual (the goods are handed over), symbolic (something giving control, such as keys or a document of title, is handed over), and by acknowledgement (the person holding the goods agrees to hold them for the buyer).',
    example: `Handing over the godown keys for stock worth ${r(400000)} is symbolic delivery.`,
    usualMistake: 'Thinking only a physical handing over counts.',
  },
  {
    id: 'L13-k14',
    conceptId: 'c6',
    front: 'Rules of delivery when the contract is silent',
    back: 'Delivery and payment are concurrent; the seller need not deliver until the buyer applies; goods are delivered where they are at the time of sale; a seller who must send them does so within a reasonable time; tender at a reasonable hour; the seller pays to make the goods deliverable; delivery to a carrier is prima facie delivery to the buyer.',
    example: `Cleaning and bagging chillies worth ${r(60000)} before delivery is at the seller’s cost unless agreed otherwise.`,
    usualMistake: 'Assuming the seller must always send the goods to the buyer.',
  },
  {
    id: 'L13-k15',
    conceptId: 'c7',
    front: 'Delivery of the wrong quantity (Section 37)',
    back: 'Less: reject, or accept at the contract rate. More: keep the contract quantity and reject the rest, reject the whole, or keep the whole at the contract rate. Mixed with other goods: keep the contract goods and reject the rest, or reject the whole.',
    example: `Ordered 100 bags at ${r(400)}, 120 delivered, all kept: pay ${r(48000)}.`,
    usualMistake: 'Pricing the excess at the market rate.',
  },
  {
    id: 'L13-k16',
    conceptId: 'c7',
    front: 'Instalments, acceptance and neglect to take delivery',
    back: 'A buyer need not accept instalments unless agreed (Section 38); is deemed to accept by saying so, by an act inconsistent with the seller’s ownership, or by keeping the goods beyond a reasonable time (Section 42); need not return rejected goods (Section 43); and pays for loss and custody if it neglects to take delivery (Section 44).',
    example: `A buyer who delays collection by 3 weeks pays custody of ${r(5000)} a week plus any loss caused.`,
    usualMistake: 'Thinking a buyer who rejects goods must carry them back.',
  },
  {
    id: 'L13-k17',
    conceptId: 'c5',
    front: 'Sales under a power given by law',
    back: 'Some people may sell goods that they do not own because the law lets them: a finder of lost goods, a pawnee after notice, and an officer who sells under the order of a court, such as an official receiver. A finder may sell goods commonly sold if the owner cannot be found, or refuses to pay the lawful charges, and either the goods may perish or lose most of their value, or the charges reach two-thirds of their value (Section 169 of the Indian Contract Act, 1872).',
    example: 'A finder whose lawful charges come to two-thirds of the value of a ring sells it: the buyer gets a good title.',
    usualMistake: 'Thinking that only an owner can ever pass a good title.',
  },
  {
    id: 'L13-k18',
    conceptId: 'c6',
    front: 'CIF, FOB and ex-ship contracts',
    back: 'CIF (cost, insurance, freight): the seller ships and insures the goods and tenders the documents, and the buyer pays against them; it is often called a sale of documents. FOB (free on board): the seller puts the goods on board at its own cost, and the risk then passes. Ex-ship: the seller delivers from the ship at the port of arrival and bears the risk until then.',
    example: 'Rice sold CIF is lost at sea after shipment. The buyer must still pay against proper documents, and claims on the insurance.',
    usualMistake: 'Thinking that a CIF buyer pays only when the goods arrive.',
  },
];

// ---------------------------------------------------------------- hand-written questions

type Opt = [text: string, mistake?: string, why?: string];

/** A four-option question; `opts[0]` is right, `opts[1]` is the key mistake and `order` says which stands at a, b, c, d. */
function ask(n: number, conceptId: string, difficulty: McqQuestion['difficulty'], text: string, opts: Opt[], order: string, hint: string, working: string): McqQuestion {
  const ids: OptionId[] = ['a', 'b', 'c', 'd'];
  const at = [...order].map(Number);
  return {
    id: `hw:${T}:${String(n).padStart(2, '0')}`,
    templateId: 'hw',
    topicId: T,
    conceptId,
    kind: 'mcq',
    difficulty,
    marks: 1,
    prompt: { text },
    conventions: [SGA],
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
    id: 'hw:L13:01',
    templateId: 'hw',
    topicId: T,
    conceptId: 'c1',
    kind: 'tf',
    difficulty: 'easy',
    marks: 2,
    prompt: { text: `${TF_ASK}\n\nIn a sale of specific goods in a deliverable state by an unconditional contract, the property passes only when the price is paid.` },
    conventions: [SGA],
    hints: ['Look at Section 20 and what it says about postponed payment.'],
    working: [{ title: 'Check the statement', text: 'Section 20 passes the property when the contract is made; postponing payment makes no difference.' }],
    explanation: 'False. The property passes when the contract is made, even if the time of payment or delivery is postponed.',
    answer: false,
    reason: 'Under Section 20, in an unconditional contract for specific goods in a deliverable state, the property passes when the contract is made, and a later date for payment or delivery makes no difference.',
    errors: [{ value: true, mistake: 'Thought ownership passes only on payment.', why: 'Payment is not the test for specific goods in a deliverable state.', key: true }],
  },
  {
    id: 'hw:L13:02',
    templateId: 'hw',
    topicId: T,
    conceptId: 'c5',
    kind: 'tf',
    difficulty: 'medium',
    marks: 2,
    prompt: {
      text: `${TF_ASK}\n\nPrakash Hegde obtained a scooter from its owner, Komal Arora, by fraud. Before Komal Arora rescinded the contract, Prakash Hegde sold the scooter to Nasreen Khan, who bought it in good faith without notice of the fraud. Nasreen Khan gets a good title to the scooter.`,
    },
    conventions: [SGA],
    hints: ['Fraud makes a contract voidable, not void. Had it been rescinded at the time of the sale?'],
    working: [{ title: 'Check the statement', text: 'The voidable contract had not been rescinded when Prakash Hegde sold, and the buyer acted in good faith without notice.' }],
    explanation: 'True. A seller holding goods under a voidable contract that has not been rescinded passes a good title to a buyer in good faith without notice.',
    answer: true,
    reason: 'Under Section 29, where the seller obtained possession under a voidable contract that had not been rescinded when the goods were sold, the buyer gets a good title if the buyer acts in good faith and does not know of the defect in the seller’s title.',
    errors: [{ value: false, mistake: 'Thought fraud means no title can pass.', why: 'Until the owner rescinds, the fraudster has a voidable title that can pass to an innocent buyer.', key: true }],
  },
  {
    id: 'hw:L13:03',
    templateId: 'hw',
    topicId: T,
    conceptId: 'c6',
    kind: 'mcq',
    difficulty: 'easy',
    marks: 1,
    prompt: { text: 'Which one of these is symbolic delivery of goods sold?' },
    conventions: [SGA],
    hints: ['Symbolic delivery hands over something that gives control of the goods.'],
    working: [{ title: 'The mode', text: 'Handing over the keys of the godown in which the goods lie gives the buyer control of them.' }],
    explanation: 'Symbolic delivery hands over the means of getting the goods, such as keys or a document of title.',
    options: [
      { id: 'a', text: 'The warehouse keeper holding the goods writes to the buyer that it now holds them for the buyer' },
      { id: 'b', text: 'The seller hands the buyer the keys of the godown in which the goods are stored' },
      { id: 'c', text: 'The seller loads the goods onto the buyer’s own lorry' },
      { id: 'd', text: 'The seller tells the buyer on the telephone that the goods are ready' },
    ],
    answer: 'b',
    errors: [
      { value: 'a', mistake: 'Confused delivery by acknowledgement with symbolic delivery.', why: 'An acknowledgement by the person holding the goods is delivery by acknowledgement, not symbolic delivery.', key: true },
      { value: 'c', mistake: 'Chose actual delivery.', why: 'Loading the goods onto the buyer’s lorry hands over the goods themselves.' },
      { value: 'd', mistake: 'Treated a message as delivery.', why: 'Telling the buyer the goods are ready transfers no possession at all.' },
    ],
  },
  {
    id: 'hw:L13:04',
    templateId: 'hw',
    topicId: T,
    conceptId: 'c3',
    kind: 'mcq',
    difficulty: 'medium',
    marks: 1,
    prompt: {
      text: 'Jaswant Gill took a sewing machine from Ruby Hardware Mart on approval, to be returned within 7 days if not wanted. On the second day, Jaswant Gill gave the machine to a cousin as a wedding gift, without telling Ruby Hardware Mart. When did the property in the machine pass to Jaswant Gill?',
    },
    conventions: [SGA],
    hints: ['Section 24(a): approval, or any other act adopting the transaction.'],
    working: [{ title: 'Apply Section 24', text: 'Giving the machine away is an act adopting the transaction, so the property passed then.' }],
    explanation: 'Dealing with the goods as owner, by giving them away, adopts the transaction and passes the property at once.',
    options: [
      { id: 'a', text: 'When the machine was delivered to Jaswant Gill' },
      { id: 'b', text: 'When the 7 days ran out' },
      { id: 'c', text: 'When Jaswant Gill gave the machine to the cousin' },
      { id: 'd', text: 'It has not passed, because Jaswant Gill never told Ruby Hardware Mart of approval' },
    ],
    answer: 'c',
    errors: [
      { value: 'd', mistake: 'Looked for approval in words.', why: 'An act adopting the transaction passes the property without any words of approval.', key: true },
      { value: 'a', mistake: 'Treated delivery on approval as a sale.', why: 'Goods on approval stay the seller’s until approval, adoption or keeping them too long.' },
      { value: 'b', mistake: 'Waited for the return period to run out.', why: 'The act of adoption came first and passed the property at once.' },
    ],
  },
  {
    id: 'hw:L13:05',
    templateId: 'hw',
    topicId: T,
    conceptId: 'c4',
    kind: 'mcq',
    difficulty: 'medium',
    marks: 1,
    prompt: {
      text: `Annapurna Foods agreed to buy 80 quintals of turmeric from the stock of 600 quintals held by Malwa Supply Corporation, and paid ${r(880000)} in advance. Before any turmeric was set aside for Annapurna Foods, a flood that was nobody’s fault destroyed the whole stock. Who bears the loss?`,
    },
    conventions: [SGA, 'The contract says nothing about risk.'],
    hints: ['Had any turmeric become the property of the buyer before the flood?'],
    working: [{ title: 'Apply Sections 18 and 26', text: 'The goods were unascertained, so no property and no risk had passed; the seller bears the loss and must refund the advance.' }],
    explanation: 'Payment does not pass the property in unascertained goods, so the risk stayed with the seller.',
    options: [
      { id: 'a', text: 'Malwa Supply Corporation, because no goods had been ascertained, so the property and the risk were still with it' },
      { id: 'b', text: 'Annapurna Foods, because it had already paid the price' },
      { id: 'c', text: 'Annapurna Foods, because the contract had been made' },
      { id: 'd', text: 'The two of them equally, as neither was at fault' },
    ],
    answer: 'a',
    errors: [
      { value: 'b', mistake: 'Tied the risk to payment.', why: 'Under Section 18 no property passes in unascertained goods, whatever has been paid.', key: true },
      { value: 'c', mistake: 'Applied the rule for specific goods.', why: 'The turmeric was to come from a bulk; nothing was ascertained.' },
      { value: 'd', mistake: 'Split an accidental loss.', why: 'The Act places the whole risk on the owner; it does not divide it.' },
    ],
  },
  ask(9, 'c7', 'easy', 'A shop orders 100 bags of salt at ₹ 380 a bag. The seller sends 72 bags, and the shop keeps them. The market price is now ₹ 400 a bag. How much must the shop pay?', [
    ['₹ 27,360'],
    ['₹ 38,000', 'Paid the full contract price.', 'Only the 72 bags kept are paid for.'],
    ['₹ 28,800', 'Used the market price.', 'Goods kept are paid for at the contract rate.'],
    ['Nothing until all 100 bags come', 'Put off a payment that is due.', 'The shop has accepted the 72 bags.'],
  ], '2103', 'How many bags, and at which rate?', '72 × ₹ 380 = ₹ 27,360 (Section 37(1)).'),
  ask(10, 'c3', 'complex', 'Esther has a necklace from Vasant Trading Company on sale or return for 15 days. On day 7 Esther pledges it with Mohan, who lends on it honestly. Can Vasant Trading Company take the necklace from Mohan?', [
    ['No, as the pledge made Esther the owner'],
    ['Yes, as the 15 days had not run out', 'Waited for the time to end.', 'An act adopting the transaction passes ownership at once.'],
    ['Yes, as Esther had never approved in words', 'Looked only for words.', 'Pledging the goods is an act that adopts the transaction.'],
    ['No, as a pawnbroker always gets a good title', 'Reached the result by a wrong rule.', 'A pawnbroker who takes stolen goods does not.'],
  ], '3012', 'What does pledging the goods show?', 'Section 24: the pledge adopts the transaction, so ownership passed to Esther. Vasant Trading Company can claim the price from Esther.'),
  ask(11, 'c2', 'complex', 'Malwa Supply Corporation ships sugar that Komal ordered, and takes the bill of lading to its own order until Komal pays. The ship sinks before payment, and the contract does not mention risk. Who bears the loss?', [
    ['Malwa Supply Corporation, as it was still the owner'],
    ['Komal, as goods with a carrier belong to the buyer', 'Stopped at the carrier rule.', 'The seller had kept the right of disposal.'],
    ['Komal, as the goods were sent for Komal', 'Tied the risk to the purpose.', 'Risk follows ownership.'],
    ['Malwa Supply Corporation, as a seller bears all loss before arrival', 'Reached the result by a wrong rule.', 'Without the reserved right the loss would be the buyer’s.'],
  ], '1230', 'What does a bill of lading to the seller’s own order show?', 'Section 25: the seller kept the right of disposal, so ownership waited for payment. Section 26: the risk stayed with the owner.'),
  ask(12, 'c5', 'complex', 'Dev gets a watch from Komal by fraud. Komal finds out and cancels the contract at once. A day later Dev sells the watch to Nasreen, who is honest. Can Komal take it from Nasreen?', [
    ['Yes, as the contract was cancelled before the sale'],
    ['No, as Nasreen bought in good faith', 'Took good faith as enough by itself.', 'Section 29 also needs a contract that has not been rescinded.'],
    ['No, as Dev had possession with the consent of Komal', 'Stopped at possession.', 'The voidable title had ended before the sale.'],
    ['Yes, as goods got by fraud can never be passed on', 'Reached the result by a wrong rule.', 'Before the cancellation Dev could have passed a good title.'],
  ], '0312', 'What had happened to the contract by the time of the sale?', 'Section 29 protects the buyer only if the voidable contract has not been rescinded when the goods are sold.'),
  ask(13, 'c6', 'medium', 'Malwa Supply Corporation sells rice to Tenzin on CIF terms. It ships and insures the rice and tenders the proper documents. By then the ship has sunk with the rice. Must Tenzin pay?', [
    ['Yes, as payment is due against the documents'],
    ['No, as the rice never reached the port of arrival', 'Took a CIF contract for an ex-ship contract.', 'Only an ex-ship seller must deliver at the port of arrival.'],
    ['No, as a seller who insures the goods keeps the risk', 'Tied the risk to the person who buys the insurance.', 'The insurance is taken for the buyer, who gets the policy with the documents.'],
    ['Yes, as a buyer bears every loss at sea', 'Reached the result by a wrong rule.', 'Under an ex-ship contract the seller bears the loss at sea.'],
  ], '1203', 'In a CIF contract, what does the seller deliver?', 'A CIF seller performs by shipping the goods and tendering the documents. The buyer pays against them and may claim on the insurance.'),
];

// ---------------------------------------------------------------- ladder

const hw = (...ns: number[]) => ns.map((n) => `hw:${T}:${String(n).padStart(2, '0')}`);

const ladder = [
  lessonLevel(T, 1, 'Lesson: who owns the goods, and when'),
  cardsLevel(T, 2, 'Cards: ownership and delivery'),
  questionLevel(T, 3, 'recognition', 'Spot the rule', 8, 0.8, { kinds: ['tf', 'mcq'], difficulty: ['easy'], handwrittenIds: hw(1, 3) }),
  questionLevel(T, 4, 'practice', 'When does ownership pass?', 8, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium'], conceptIds: ['c1', 'c2', 'c3'], handwrittenIds: hw(4) }),
  questionLevel(T, 5, 'guided', 'Delivery and wrong quantities', 8, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium'], conceptIds: ['c6', 'c7'], handwrittenIds: hw(9, 13) }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Title from a non-owner', 6, 0.7, { templateIds: ['L13.mcq-title-exception', 'L13.tf-title', 'L13.mcq-good-title'], handwrittenIds: hw(2) }),
  questionLevel(T, 7, 'medium', 'Appropriation, approval and risk', 8, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['medium'], conceptIds: ['c1', 'c2', 'c3', 'c4'], handwrittenIds: hw(5) }),
  questionLevel(T, 8, 'complex', 'Harder cases', 8, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hw(10, 11, 12) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['tf', 'mcq'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: exam pace', 12, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 72 }),
];

// ---------------------------------------------------------------- glossary

const glossary = [
  { term: 'Property in goods', definition: 'Ownership of the goods, as distinct from possession of them.' },
  { term: 'Specific goods', definition: 'Goods identified and agreed upon at the time the contract of sale is made.' },
  { term: 'Unascertained goods', definition: 'Goods described only by kind or quantity, not identified when the contract is made, such as so many bags out of a larger stock.' },
  { term: 'Deliverable state', definition: 'The state in which the buyer would, under the contract, be bound to take delivery of the goods.' },
  { term: 'Appropriation', definition: 'Irrevocably attaching particular goods of the contract description to the contract, by one party with the assent of the other.' },
  { term: 'Right of disposal', definition: 'A right the seller may reserve, for example by taking a bill of lading to its own order, so that the property does not pass until its conditions are met.' },
  { term: 'Sale on approval or sale or return', definition: 'Delivery of goods to a buyer who may approve and keep them or return them within the time fixed or a reasonable time.' },
  { term: 'Risk', definition: 'Who bears accidental loss of or damage to the goods; under Section 26 it normally follows the property.' },
  { term: 'Mercantile agent', definition: 'An agent whose business is to sell goods, or to buy goods, or to raise money on the security of goods, for others.' },
  { term: 'Document of title', definition: 'A document, such as a bill of lading or railway receipt, used as proof of the right to possess and dispose of the goods it covers.' },
  { term: 'Delivery', definition: 'The voluntary handing over of possession by one person to another.' },
  { term: 'Symbolic delivery', definition: 'Delivery by handing over the means of control of the goods, such as keys or a document of title.' },
  { term: 'Delivery by acknowledgement', definition: 'Delivery where the person holding the goods acknowledges that it now holds them on behalf of the buyer; also called constructive delivery.' },
  { term: 'Acceptance', definition: 'The buyer’s taking of the goods as performance of the contract: by saying so, by an act inconsistent with the seller’s ownership, or by keeping them beyond a reasonable time without rejecting them.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P01',
    unitId: 'P01-M3',
    unitTitle: 'Sale of Goods Act, 1930',
    title: 'Transfer of ownership and delivery',
    summary:
      'When the property passes in specific goods, in unascertained goods by appropriation and in goods on approval; risk following the property and the effect of delay; when a buyer from a non-owner gets a good title; and the rules of delivery, wrong quantities, instalments, acceptance and a buyer’s neglect to take delivery.',
    theory: true,
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
