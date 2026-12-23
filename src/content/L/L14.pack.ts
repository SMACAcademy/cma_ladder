/**
 * L14 Unpaid seller and auction sale: the topic pack (concepts, lesson, cards, hand-written questions,
 * ladder and glossary). Who is an unpaid seller (Sections 45 and 46), the lien (Sections 47 to 49),
 * stoppage in transit (Sections 50 to 52), resale and sub-sales (Sections 53 and 54), remedies against
 * the buyer (Sections 55, 56, 60 and 61) and auction sales (Section 64).
 */
import { formatRupees as r } from '@/engine/math/money';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Card, Concept, LessonBlock, McqQuestion, OptionId, Question } from '../types';

const T = 'L14';

const TF_ASK = 'State whether the statement is true or false, and give a reason.';
const SGA = 'Answer under the Sale of Goods Act, 1930.';

// ---------------------------------------------------------------- concepts

const concepts: Concept[] = [
  {
    id: 'c1',
    title: 'Who is an unpaid seller',
    oneLiner: 'A seller is unpaid while the whole price has not been paid or tendered, or when an instrument taken as conditional payment is dishonoured; the rights arise even after the property has passed.',
    links: ['c2', 'c3'],
  },
  {
    id: 'c2',
    title: 'The lien of the unpaid seller',
    oneLiner: 'An unpaid seller in possession may keep the goods until the price is paid or tendered where there is no credit, the credit has expired or the buyer is insolvent; the lien ends on delivery to a carrier, lawful possession by the buyer or waiver.',
    links: ['c1', 'c3', 'c4'],
  },
  {
    id: 'c3',
    title: 'Stoppage in transit',
    oneLiner: 'When the buyer is insolvent, an unpaid seller who has parted with possession may take back the goods while they are in the course of transit, by actual possession or by notice to the carrier.',
    links: ['c1', 'c2', 'c4'],
  },
  {
    id: 'c4',
    title: 'Resale by the unpaid seller',
    oneLiner: 'A lien or stoppage does not rescind the sale. The unpaid seller may resell perishable goods, or other goods after notice, and recover the loss; where notice was needed and not given, there are no damages and the buyer takes any profit.',
    links: ['c2', 'c3', 'c5'],
  },
  {
    id: 'c5',
    title: 'Remedies against the buyer',
    oneLiner: 'The seller may sue for the price where the property has passed or the price is payable on a day certain, for damages for non-acceptance, for damages on repudiation before the delivery date, and for interest.',
    links: ['c4'],
  },
  {
    id: 'c6',
    title: 'Auction sales',
    oneLiner: 'Each lot is prima facie a separate contract, the sale is complete on the fall of the hammer, a bid may be retracted until then, and the seller may bid only under a right expressly reserved.',
    links: ['c4'],
  },
];

// ---------------------------------------------------------------- the worked example

/** Malnad Pepper Traders: the figures quoted in the lesson, checked by the pack test. */
export const EXAMPLE = {
  bags: 200,
  rate: 9000,
  price: 1800000,
  bagsSent: 60,
  bagsHeld: 140,
  resale: 1600000,
  resaleCost: 20000,
  shortfall: 200000,
  damages: 220000,
} as const;

const X = EXAMPLE;

// ---------------------------------------------------------------- lesson

const lessonChecks: Question[] = [
  {
    id: 'lesson:L14:01',
    templateId: 'lesson',
    topicId: T,
    conceptId: 'c4',
    kind: 'mcq',
    difficulty: 'easy',
    marks: 1,
    prompt: { text: `In the worked example, Malnad Pepper Traders resold all ${X.bags} bags for ${r(X.resale)} after notice, against a contract price of ${r(X.price)}, and spent ${r(X.resaleCost)} on the resale. Nothing had been paid. How much can it claim from Coromandel Foods?` },
    conventions: [SGA],
    hints: ['The loss is the fall in price and the cost of the resale.'],
    working: [{ title: 'Apply the rule', text: `${r(X.price)} − ${r(X.resale)} + ${r(X.resaleCost)} = ${r(X.damages)} (Section 54(2)).` }],
    explanation: `${r(X.price)} − ${r(X.resale)} + ${r(X.resaleCost)} = ${r(X.damages)} (Section 54(2)).`,
    options: [
      { id: 'a', text: `${r(X.shortfall)}` },
      { id: 'b', text: `${r(X.price)}` },
      { id: 'c', text: `${r(X.damages)}` },
      { id: 'd', text: `${r(180000)}` },
    ],
    answer: 'c',
    errors: [
      { value: 'a', mistake: 'Left out the cost of the resale.', why: 'The cost is part of the loss.', key: true },
      { value: 'b', mistake: 'Claimed the whole price and kept the money from the resale too.', why: 'The claim is for the loss.' },
      { value: 'd', mistake: 'Took the cost off the loss.', why: 'The cost adds to the loss.' },
    ],
  },
  {
    id: 'lesson:L14:02',
    templateId: 'lesson',
    topicId: T,
    conceptId: 'c2',
    kind: 'mcq',
    difficulty: 'easy',
    marks: 1,
    prompt: { text: `Malnad Pepper Traders sent ${X.bagsSent} bags to Coromandel Foods and still has ${X.bagsHeld} in its godown. Nothing shows that it gave up its lien. On which bags does it have a lien?` },
    conventions: [SGA],
    hints: ['What does a lien need?'],
    working: [{ title: 'Apply the rule', text: 'Section 48: after part delivery the lien goes on over the remainder.' }],
    explanation: 'Section 48: after part delivery the lien goes on over the remainder.',
    options: [
      { id: 'a', text: `On all ${X.bags} bags` },
      { id: 'b', text: `On the ${X.bagsHeld} bags in the godown` },
      { id: 'c', text: 'On none, as part delivery ends the lien' },
      { id: 'd', text: `On the ${X.bagsSent} bags on the road` },
    ],
    answer: 'b',
    errors: [
      { value: 'c', mistake: 'Let a part delivery end the whole lien.', why: 'It ends the lien only on the goods delivered.', key: true },
      { value: 'a', mistake: 'Stretched the lien to goods on the road.', why: 'A lien needs possession.' },
      { value: 'd', mistake: 'Mixed up lien and stoppage.', why: 'Goods on the road can only be stopped in transit.' },
    ],
  },
];

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**The pepper that was never paid for**',
      `Rekha Iyer runs Malnad Pepper Traders in Kochi. It sells ${X.bags} bags of pepper to Coromandel Foods at ${r(X.rate)} a bag, ${r(X.price)} in all, nothing being said about credit. It takes a cheque for the price as conditional payment.`,
      '',
      `Rekha sends ${X.bagsSent} bags by road and keeps ${X.bagsHeld} in the godown until the rest of the trucks are ready. Then the cheque is dishonoured, and word comes that Coromandel Foods has become insolvent. The ${X.bagsSent} bags are still on the road.`,
      '',
      'Must Rekha hand over the bags in the godown? Can the truck be turned back? If Rekha sells the pepper to someone else at a mandi auction and gets less, who bears the shortfall? This topic answers each question.',
    ].join('\n'),
  },
  {
    type: 'why',
    md: [
      '**Why the law gives a seller rights against the goods**',
      'A suit for the price is only a promise of money, and it is worth little against a buyer who has become insolvent. Other creditors would share whatever is left.',
      'So the Act lets an unpaid seller use the goods themselves as security, even after the buyer has become their owner. The seller may hold on to them, call them back, and sometimes sell them again.',
    ].join('\n'),
  },
  {
    type: 'text',
    md: [
      '**From the story to the rules**',
      '• **Unpaid seller (Sections 45 and 46).** The whole price has not been paid or tendered, or an instrument taken as conditional payment was dishonoured. The rights arise even though the property has passed; where it has not, the seller has a matching right to withhold delivery.',
      '• **Lien (Sections 47 to 49).** The seller in possession may retain the goods until the price is paid or tendered. It ends on delivery to a carrier with no right of disposal reserved, on lawful possession by the buyer, by waiver, or by estoppel where the seller leads others to believe there is no lien.',
      '• **Stoppage in transit (Sections 50 to 52).** Where the buyer is insolvent, the seller may resume possession while the goods are in transit, by taking them or by notice to the carrier.',
      '• **Resale and sub-sales (Sections 53 and 54).** A lien or stoppage does not rescind the sale. If the goods are perishable, or after notice, the seller may resell and claim the loss. A sub-sale by the buyer does not defeat these rights unless the seller assents, or a document of title passes to a person who takes it in good faith for consideration.',
      '• **Against the buyer (Sections 55, 56, 60 and 61).** A suit for the price, damages for non-acceptance, damages on repudiation before the delivery date, and interest.',
      '• **Auctions (Section 64).** The hammer completes the sale; a bid may be retracted before it falls. The seller may bid only under an express reservation, and pretended bidding makes the sale voidable. People who bid for the seller only to push up the price are called puffers. A knock-out is an agreement of bidders to keep the price down; damping is an act that puts others off bidding.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'Which right against the goods?',
      head: ['Where the goods are', 'What the seller needs', 'The right', 'Where in the Act'],
      rows: [
        ['With the seller', 'Unpaid; no credit, credit expired, or buyer insolvent', 'Lien', 'Section 47'],
        ['With a carrier, on the way to the buyer', 'Unpaid; buyer insolvent', 'Stoppage in transit', 'Section 50'],
        ['Held under a lien or stopped', 'Perishable goods, or notice of resale, and no payment within a reasonable time', 'Resale', 'Section 54'],
        ['With the buyer', 'Property passed, or price due on a day certain', 'No right against the goods; suit for the price', 'Section 55'],
      ],
    },
  },
  {
    type: 'table',
    table: {
      caption: 'Lien and stoppage in transit compared',
      head: ['Point', 'Lien', 'Stoppage in transit'],
      rows: [
        ['Essence', 'Retains possession', 'Regains possession'],
        ['Possession', 'Seller must hold the goods', 'Seller has parted with them; a carrier holds them'],
        ['Buyer', 'May be solvent or insolvent', 'Must be insolvent'],
        ['Begins and ends', 'Ends when the goods leave the seller', 'Begins where the lien ends; ends on delivery to the buyer'],
      ],
    },
  },
  {
    type: 'steps',
    title: 'Working out what an unpaid seller can do',
    steps: [
      { title: 'Is the seller unpaid?', md: 'Has the whole price been paid or tendered? Was any instrument taken as conditional payment, and was it dishonoured?' },
      { title: 'Where are the goods?', md: 'With the seller, with a carrier, or with the buyer or the agent of the buyer? Part delivery splits the goods into two groups.' },
      { title: 'Test the right', md: 'For a lien, check the credit and possession. For stoppage, check that the buyer is insolvent and that the transit has not ended.' },
      { title: 'Look at any sub-sale', md: 'It matters only if the seller assented, or a document of title passed to a person taking it in good faith for consideration.' },
      { title: 'Then the money', md: 'Decide on resale after notice, and on the claim against the buyer for the price, for damages and for interest.' },
    ],
  },
  {
    type: 'example',
    title: 'Malnad Pepper Traders',
    md: [
      'The cheque was conditional payment and it was dishonoured, so Malnad Pepper Traders is an unpaid seller.',
      `• The ${X.bagsHeld} bags in the godown: no credit was given, so it has a lien, and the part delivery did not waive it.`,
      `• The ${X.bagsSent} bags on the road: the lien on them ended when they went to the carrier, but the buyer is insolvent and the goods are in transit, so a notice to the carrier in time stops them. It pays for the re-delivery.`,
      `• The resale: holding the goods has not ended the sale. It gives notice of resale, nothing is paid within a reasonable time, and all ${X.bags} bags go at a mandi auction for ${r(X.resale)}, with expenses of ${r(X.resaleCost)}.`,
      '• The auction: each lot is prima facie a separate contract. A bidder who calls out a withdrawal before the hammer falls is free; one who waits too long is bound.',
    ].join('\n'),
    table: {
      head: ['Item', 'Working', 'Amount'],
      rows: [
        ['Contract price', `${X.bags} × ${r(X.rate)}`, r(X.price)],
        ['Shortfall on resale', `${r(X.price)} − ${r(X.resale)}`, r(X.shortfall)],
        ['Damages with expenses', `${r(X.shortfall)} + ${r(X.resaleCost)}`, r(X.damages)],
      ],
    },
  },
  { type: 'check', question: lessonChecks[0] as Question },
  {
    type: 'why',
    md: [
      '**Why a notice of resale matters**',
      'A lien only keeps the goods. Selling them is a much bigger step, because the buyer may still want to pay and take them. Notice gives the buyer a last chance, so the Act makes it the price of claiming any loss. Perishable goods cannot wait for that, so they need no notice.',
      'A new buyer is not put at risk by this: under Section 54(3), the person who buys on the resale gets a good title even if no notice was given.',
    ].join('\n'),
  },
  { type: 'check', question: lessonChecks[1] as Question },
];

// ---------------------------------------------------------------- cards

const cards: Card[] = [
  {
    id: 'L14-k01',
    conceptId: 'c1',
    front: 'Who is an unpaid seller?',
    back: 'A seller when the whole price has not been paid or tendered, or when a bill or cheque taken as conditional payment has been dishonoured (Section 45(1)). An agent or other person in the position of a seller is included (Section 45(2)).',
    example: `A seller of goods priced at ${r(500000)} who has received ${r(495000)} is still an unpaid seller.`,
    usualMistake: 'Thinking a large part payment takes the seller out of the definition.',
  },
  {
    id: 'L14-k02',
    conceptId: 'c1',
    front: 'What rights does an unpaid seller have against the goods?',
    back: 'A lien, stoppage in transit on the insolvency of the buyer, and resale as limited by the Act, even though the property has passed (Section 46(1)). Where it has not passed, a matching right to withhold delivery (Section 46(2)), sometimes called a quasi-lien.',
    example: `A seller of a machine worth ${r(300000)} can keep it for the price though the buyer already owns it.`,
    usualMistake: 'Thinking these rights end when the property passes to the buyer.',
  },
  {
    id: 'L14-k03',
    conceptId: 'c2',
    front: 'When does the unpaid seller have a lien?',
    back: 'When in possession of the goods and (1) they were sold with no stipulation as to credit, (2) the term of credit has expired, or (3) the buyer has become insolvent (Section 47(1)). It holds even if the seller has possession as agent or bailee for the buyer (Section 47(2)).',
    example: `Goods worth ${r(250000)} on 60 days of credit carry no lien on day 20 unless the buyer is insolvent.`,
    usualMistake: 'Claiming a lien while credit is running and the buyer is solvent.',
  },
  {
    id: 'L14-k04',
    conceptId: 'c2',
    front: 'What does the lien secure?',
    back: 'The price only: the seller may retain possession until payment or tender of the price (Section 47(1)). Any claim for keeping the goods stands apart from the lien. On part delivery, the lien continues on the remainder unless the delivery shows an agreement to waive it (Section 48).',
    example: `With ${r(180000)} of the price unpaid and ${r(9000)} spent on storage, a tender of ${r(180000)} ends the lien.`,
    usualMistake: 'Adding storage charges to the sum the lien secures.',
  },
  {
    id: 'L14-k05',
    conceptId: 'c2',
    front: 'How is the lien lost?',
    back: 'By delivery to a carrier for the buyer without reserving the right of disposal, by the buyer or the agent of the buyer lawfully obtaining possession, or by waiver (Section 49(1)); also by estoppel, where the conduct of the seller leads others to believe there is no lien. Payment or tender of the price ends it too. A decree for the price does not by itself end it (Section 49(2)).',
    example: `A seller who gets a decree for ${r(600000)} and still holds the goods keeps the lien.`,
    usualMistake: 'Thinking that going to court gives up the lien.',
  },
  {
    id: 'L14-k06',
    conceptId: 'c3',
    front: 'When can goods be stopped in transit?',
    back: 'When the buyer has become insolvent and the unpaid seller has parted with possession, as long as the goods are in the course of transit (Section 50). The seller may then retain them until the price is paid or tendered.',
    example: `Goods worth ${r(400000)} on a truck may be stopped once the buyer is insolvent, not merely because the buyer is late in paying.`,
    usualMistake: 'Thinking non-payment alone gives the right of stoppage.',
  },
  {
    id: 'L14-k07',
    conceptId: 'c3',
    front: 'When does the transit end?',
    back: 'When the buyer or the agent of the buyer takes delivery, even before the destination; when after arrival the carrier acknowledges holding for the buyer; or when the carrier wrongfully refuses delivery. It does not end if the buyer rejects the goods and the carrier keeps them. After part delivery the rest may be stopped, unless the delivery shows an agreement to give up the whole. Delivery to a ship chartered by the buyer depends on whether the master holds as carrier or as agent of the buyer (Section 51).',
    example: `Goods worth ${r(350000)} rejected on arrival and left with the carrier can still be stopped.`,
    usualMistake: 'Thinking the transit always ends on arrival at the destination.',
  },
  {
    id: 'L14-k08',
    conceptId: 'c3',
    front: 'How is stoppage in transit carried out?',
    back: 'By taking actual possession, or by notice to the carrier in possession or to its principal; notice to a principal must come in time to be passed on before delivery. The carrier re-delivers as the seller directs, at the expense of the seller (Section 52).',
    example: `A seller who stops goods by notice pays the re-delivery charge of ${r(7500)}.`,
    usualMistake: 'Putting the cost of re-delivery on the carrier.',
  },
  {
    id: 'L14-k09',
    conceptId: 'c4',
    front: 'Does a sub-sale by the buyer defeat the lien or stoppage?',
    back: 'No, unless the seller assented, or a document of title issued to the buyer is transferred to a person who takes it in good faith for consideration. A transfer by way of sale defeats the right; a pledge leaves it subject to the rights of the pledgee, who may be required to look first to other goods or securities of the buyer (Section 53).',
    example: `A resale of goods worth ${r(450000)} with no document of title leaves the lien untouched.`,
    usualMistake: 'Forgetting the proviso on documents of title.',
  },
  {
    id: 'L14-k10',
    conceptId: 'c4',
    front: 'When may the unpaid seller resell, and with what result?',
    back: 'A lien or stoppage does not rescind the sale. If the goods are perishable, or after notice of resale, and the buyer does not pay within a reasonable time, the seller may resell and recover the loss, keeping any profit. Perishable goods need no notice. For other goods, with no notice there are no damages and the buyer takes any profit (Section 54(2)). The new buyer gets a good title (Section 54(3)).',
    example: `Sold at ${r(800000)}, resold after notice at ${r(740000)}: the claim is ${r(60000)}.`,
    usualMistake: 'Thinking the original buyer is liable for a shortfall on a resale without notice.',
  },
  {
    id: 'L14-k11',
    conceptId: 'c4',
    front: 'What is the effect of an express right of resale?',
    back: 'Where the seller expressly reserves a right of resale on default and resells on default, the original contract is rescinded, without prejudice to any claim for damages (Section 54(4)).',
    example: `A contract reserving resale, a default, and a resale ${r(50000)} below the price: the seller can still claim that sum as damages.`,
    usualMistake: 'Thinking rescission on resale ends the claim for damages.',
  },
  {
    id: 'L14-k12',
    conceptId: 'c5',
    front: 'When can the seller sue for the price?',
    back: 'Where the property has passed and the buyer wrongly fails or refuses to pay, or where the price is payable on a day certain irrespective of delivery, even if the property has not passed and the goods have not been appropriated (Section 55).',
    example: `A price of ${r(200000)} payable on 1 March whatever the delivery date can be sued for after that day.`,
    usualMistake: 'Thinking a suit for the price always needs the property to have passed.',
  },
  {
    id: 'L14-k13',
    conceptId: 'c5',
    front: 'Damages, repudiation and interest',
    back: 'For a wrongful refusal to accept and pay, damages for non-acceptance (Section 56), measured under Section 73 of the Contract Act. On repudiation before the delivery date, wait for that date or treat the contract as rescinded and sue (Section 60). Interest agreed may be recovered; with no agreement, the seller may charge it from a day notified to the buyer, and the court may award it on the price from the tender of the goods or the due date (Section 61(2)).',
    example: `On a price of ${r(500000)} the court may award interest from the date it fell due, though the contract is silent.`,
    usualMistake: 'Thinking the seller must wait for the delivery date after a repudiation.',
  },
  {
    id: 'L14-k14',
    conceptId: 'c6',
    front: 'Auction: lots, completion and retraction',
    back: 'The auctioneer is the agent of the seller. Each lot is prima facie a separate contract of sale (Section 64(1)). The sale is complete when the auctioneer announces it by the fall of the hammer or in other customary manner, and until then any bidder may retract (Section 64(2)).',
    example: `A bid of ${r(150000)} withdrawn before the hammer falls binds no one.`,
    usualMistake: 'Thinking the highest bid binds the bidder at once.',
  },
  {
    id: 'L14-k15',
    conceptId: 'c6',
    front: 'Auction: when may the seller bid?',
    back: 'Only where a right to bid is expressly reserved, and then the seller or any one person for the seller (Section 64(3)). Otherwise the seller may not bid or employ anyone to bid, and the buyer may treat the sale as fraudulent (Section 64(4)). A person employed to bid only to push up the price is called a puffer.',
    example: `A bid of ${r(90000)} by the friend of the seller, with no right notified, lets the buyer treat the sale as fraudulent.`,
    usualMistake: 'Letting more than one person bid for the seller.',
  },
  {
    id: 'L14-k16',
    conceptId: 'c6',
    front: 'Auction: reserved price and pretended bidding',
    back: 'A sale may be notified to be subject to a reserved or upset price (Section 64(5)); a knock-down below it by mistake does not bind the seller. If the seller pushes the price up by pretended bidding, the sale is voidable at the option of the buyer (Section 64(6)).',
    example: `With a notified reserve of ${r(300000)}, a top bid of ${r(280000)} need not be accepted.`,
    usualMistake: 'Calling a sale with pretended bidding void rather than voidable.',
  },
  {
    id: 'L14-k19',
    conceptId: 'c3',
    front: 'How do a lien and stoppage in transit differ?',
    back: 'A lien retains possession; stoppage regains it. A lien needs the seller to hold the goods and is open against a solvent buyer; stoppage needs the seller to have parted with them, a carrier to hold them and the buyer to be insolvent. Stoppage begins where the lien ends, and lasts until delivery to the buyer.',
    example: `A solvent buyer owes ${r(350000)}: the seller may keep goods in the godown but may not stop goods on the road.`,
    usualMistake: 'Requiring insolvency for a lien, or possession for stoppage.',
  },
  {
    id: 'L14-k23',
    conceptId: 'c6',
    front: 'Knock-out and damping',
    back: 'In a knock-out, bidders agree not to bid against each other, so as to keep the price down. Damping is an unlawful act that puts other people off bidding, such as a false remark about the goods; the auctioneer may then withdraw the goods.',
    example: 'A dealer who tells the crowd, falsely, that a machine is broken is damping the sale.',
    usualMistake: 'Mixing these up with pretended bidding, which pushes the price up for the seller.',
  },
  {
    id: 'L14-k24',
    conceptId: 'c6',
    front: 'What does an auctioneer promise?',
    back: 'That there is authority to sell, that the auctioneer knows of no defect in the title of the seller, and that the buyer will get possession on payment.',
    example: 'An auctioneer who sells without any authority from the owner answers to the buyer for it.',
    usualMistake: 'Thinking that an auctioneer promises nothing because the goods belong to someone else.',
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
    id: 'hw:L14:01',
    templateId: 'hw',
    topicId: T,
    conceptId: 'c1',
    kind: 'tf',
    difficulty: 'easy',
    marks: 2,
    prompt: { text: `${TF_ASK}\n\nLata Naidu sold a sofa set to Hemant Rawat for ${r(45000)} and has received ${r(40000)} of it. Lata Naidu is an unpaid seller.` },
    conventions: [SGA],
    hints: ['Has the whole of the price been paid or tendered?'],
    working: [{ title: 'Check the statement', text: `A balance of ${r(5000)} remains unpaid, so the whole price has not been paid.` }],
    explanation: 'True. A seller is unpaid until the whole of the price has been paid or tendered.',
    answer: true,
    reason: 'Under Section 45(1), a seller is unpaid when the whole price has not been paid or tendered.',
    errors: [{ value: false, mistake: 'Thought a large part payment is enough.', why: 'Any balance of the price leaves the seller unpaid.', key: true }],
  },
  {
    id: 'hw:L14:02',
    templateId: 'hw',
    topicId: T,
    conceptId: 'c3',
    kind: 'tf',
    difficulty: 'medium',
    marks: 2,
    prompt: {
      text: `${TF_ASK}\n\nA seller who sends a notice of stoppage to the head office of a carrier can never lose by delay, because a notice to the principal of the carrier takes effect the moment it is received, even if the driver has no chance of hearing of it before delivery.`,
    },
    conventions: [SGA],
    hints: ['Section 52(1): when is a notice to the principal effective?'],
    working: [{ title: 'Check the statement', text: 'Notice to a principal must come in time for it to be passed on before delivery to the buyer.' }],
    explanation: 'False. A notice to the principal works only if the principal, using reasonable diligence, can pass it on in time to prevent delivery.',
    answer: false,
    reason: 'Under Section 52(1), notice to the principal must be given at such a time and in such circumstances that the principal, by the exercise of reasonable diligence, may communicate it in time to prevent a delivery to the buyer.',
    errors: [{ value: true, mistake: 'Forgot the timing condition.', why: 'A notice that cannot reach the person holding the goods before delivery has no effect.', key: true }],
  },
  {
    id: 'hw:L14:03',
    templateId: 'hw',
    topicId: T,
    conceptId: 'c2',
    kind: 'mcq',
    difficulty: 'easy',
    marks: 1,
    prompt: { text: 'Which one of these does NOT by itself end the lien of an unpaid seller?' },
    conventions: [SGA],
    hints: ['Section 49(1) lists three ways of losing the lien; Section 49(2) adds a warning.'],
    working: [{ title: 'The rule', text: 'Section 49(2): the seller does not lose the lien by reason only of having obtained a decree for the price.' }],
    explanation: 'Delivery to a carrier with no right of disposal reserved, lawful possession by the buyer and waiver all end the lien. A decree for the price does not.',
    options: [
      { id: 'a', text: 'The seller obtains a decree for the price' },
      { id: 'b', text: 'The seller delivers the goods to a carrier for the buyer, reserving no right of disposal' },
      { id: 'c', text: 'The buyer lawfully obtains possession of the goods' },
      { id: 'd', text: 'The seller waives the lien' },
    ],
    answer: 'a',
    errors: [
      { value: 'b', mistake: 'Thought the lien lasts until the goods reach the buyer.', why: 'Section 49(1) ends the lien on delivery to a carrier with no right of disposal reserved.', key: true },
      { value: 'c', mistake: 'Thought the lien survives possession by the buyer.', why: 'A lien is a right to keep possession, so it ends when the buyer lawfully obtains the goods.' },
      { value: 'd', mistake: 'Thought a lien cannot be given up.', why: 'Section 49(1) lists waiver as a way of losing the lien.' },
    ],
  },
  {
    id: 'hw:L14:04',
    templateId: 'hw',
    topicId: T,
    conceptId: 'c6',
    kind: 'mcq',
    difficulty: 'medium',
    marks: 1,
    prompt: {
      text: `The notice of an auction of a used bus expressly reserved a right to bid for the seller, Sona Rice Mills. At the auction, Jyoti Mishra and Chirag Mehta both bid on behalf of Sona Rice Mills. Faisal Sheikh bought the bus for ${r(780000)}. What is the position?`,
    },
    conventions: [SGA],
    hints: ['Section 64(3): who may bid under an express reservation?'],
    working: [{ title: 'Apply Section 64', text: 'The reservation allows the seller or any one person to bid. Two persons bid, so the bidding went beyond the right reserved and broke the rule.' }],
    explanation: 'An express reservation permits the seller or any one person on behalf of the seller. A sale with two such bidders is outside the reservation, so it is voidable at the option of the buyer, who may treat it as fraudulent.',
    options: [
      { id: 'a', text: 'Faisal Sheikh is bound, because the right to bid was reserved' },
      { id: 'b', text: 'Faisal Sheikh may avoid the sale as fraudulent, because the reservation covers only one person bidding for the seller' },
      { id: 'c', text: 'The sale is void from the start, whatever Faisal Sheikh wishes' },
      { id: 'd', text: 'Faisal Sheikh is bound, but pays only the last bid made before the bidders for the seller joined in' },
    ],
    answer: 'b',
    errors: [
      { value: 'a', mistake: 'Stopped at the fact of a reservation.', why: 'The reservation allows the seller or any one person, not two.', key: true },
      { value: 'c', mistake: 'Took the choice away from the buyer.', why: 'The sale is voidable at the option of the buyer; it is not void of itself.' },
      { value: 'd', mistake: 'Invented a price cut.', why: 'The Act gives no right to reprice the sale.' },
    ],
  },
  {
    id: 'hw:L14:05',
    templateId: 'hw',
    topicId: T,
    conceptId: 'c5',
    kind: 'mcq',
    difficulty: 'medium',
    marks: 1,
    prompt: {
      text: `Meghna Tea Company agreed to sell 40 chests of tea to Yamuna Provision Stores for ${r(320000)}, delivery on 30 April 2026. On 2 April 2026, Yamuna Provision Stores wrote that it would not take the tea. What may Meghna Tea Company do?`,
    },
    conventions: [SGA],
    hints: ['Section 60 deals with repudiation before the date of delivery.'],
    working: [{ title: 'Apply Section 60', text: 'The other party may treat the contract as subsisting and wait for the delivery date, or treat it as rescinded and sue for damages.' }],
    explanation: 'Repudiation before the delivery date gives the other party a choice under Section 60.',
    options: [
      { id: 'a', text: `Sue for the price of ${r(320000)} at once` },
      { id: 'b', text: 'Do nothing until 30 April 2026, as no breach can happen before then' },
      { id: 'c', text: 'Either wait until 30 April 2026, or treat the contract as rescinded and sue for damages now' },
      { id: 'd', text: 'Stop the tea in transit' },
    ],
    answer: 'c',
    errors: [
      { value: 'b', mistake: 'Overlooked repudiation before the due date.', why: 'Section 60 lets the seller treat the contract as rescinded at once and sue.', key: true },
      { value: 'a', mistake: 'Sued for the price on a repudiation.', why: 'The property has not passed and no price is yet due, so the remedy is damages.' },
      { value: 'd', mistake: 'Used stoppage with no goods in transit.', why: 'Nothing has been sent, and the buyer is not said to be insolvent.' },
    ],
  },
  {
    id: 'hw:L14:10',
    templateId: 'hw',
    topicId: T,
    conceptId: 'c3',
    kind: 'mcq',
    difficulty: 'easy',
    marks: 1,
    prompt: { text: 'Which statement correctly compares the lien of an unpaid seller with the right of stoppage in transit?' },
    conventions: [SGA],
    hints: ['Ask of each right: who has the goods, and must the buyer be insolvent?'],
    working: [{ title: 'Compare the two', text: 'A lien retains possession and can be used against a solvent buyer. Stoppage regains possession and needs an insolvent buyer.' }],
    explanation: 'A lien keeps possession the seller still has; stoppage takes back possession the seller has given up, and only when the buyer is insolvent.',
    options: [
      { id: 'a', text: 'A lien retains possession and may be used against a solvent buyer; stoppage regains possession and needs an insolvent buyer' },
      { id: 'b', text: 'Both rights need an insolvent buyer' },
      { id: 'c', text: 'Both rights need the seller to be in possession of the goods' },
      { id: 'd', text: 'A lien regains possession and stoppage retains it' },
    ],
    answer: 'a',
    errors: [
      { value: 'b', mistake: 'Carried the condition for stoppage across to the lien.', why: 'A lien arises in three cases, and insolvency is only one of them.', key: true },
      { value: 'c', mistake: 'Required possession for stoppage.', why: 'Stoppage is for a seller who has parted with possession.' },
      { value: 'd', mistake: 'Swapped the two rights.', why: 'A lien keeps possession, and stoppage takes it back.' },
    ],
  },
  ask(11, 'c4', 'medium', 'A shop resells unpaid goods after proper notice. The contract price was ₹ 12,00,000, the resale brought ₹ 9,50,000, and the resale cost ₹ 10,000. The shop keeps an advance of ₹ 1,00,000. How much more can it claim?', [
    ['₹ 1,60,000'],
    ['₹ 2,60,000', 'Left out the advance.', 'The shop already holds that part of the price.'],
    ['₹ 1,50,000', 'Left out the cost of the resale.', 'The cost is part of the loss.'],
    ['₹ 1,40,000', 'Took the cost off the loss.', 'The cost adds to the loss.'],
  ], '1023', 'Loss first, then what is already held.', '₹ 12,00,000 − ₹ 9,50,000 + ₹ 10,000 = ₹ 2,60,000. Less the advance of ₹ 1,00,000, it is ₹ 1,60,000 (Section 54(2)).'),
  ask(12, 'c3', 'complex', 'Paper sold on 30 days’ credit is on a lorry when the buyer becomes insolvent. The unpaid seller gives notice to the carrier at once. The buyer already owns the paper. Is the stoppage good?', [
    ['Yes, as the buyer is insolvent and the paper is in transit'],
    ['No, as the paper already belongs to the buyer', 'Tied the right to ownership.', 'Section 46(1) gives the right even after ownership has passed.'],
    ['No, as the 30 days of credit are not over', 'Applied a rule about credit to stoppage.', 'Insolvency opens the right at once.'],
    ['Yes, as goods can be stopped whenever the price is unpaid', 'Left out insolvency.', 'An unpaid price alone does not allow a stoppage.'],
  ], '3102', 'Unpaid seller, insolvent buyer, goods in transit?', 'Sections 46 and 50: all three conditions are met, and neither ownership nor the credit stands in the way.'),
  ask(13, 'c5', 'complex', 'A contract for 200 bags of cement makes the price payable on 5 May, whatever the date of delivery. The buyer does not pay on 5 May. No bags have been set apart. What can the seller claim?', [
    ['The price, as it was due on a fixed day'],
    ['Damages only, as ownership has not passed', 'Stopped at the first ground in Section 55.', 'A fixed day for payment is a separate ground.'],
    ['Nothing, until the bags are delivered', 'Tied payment to delivery.', 'The contract cuts the two apart.'],
    ['The price, as it can always be claimed on a contract', 'Reached the result by a wrong rule.', 'Without the fixed day the claim would be for damages.'],
  ], '2301', 'What does the contract say about the day of payment?', 'Section 55(2): a price payable on a day certain, irrespective of delivery, may be sued for though ownership has not passed.'),
];

// ---------------------------------------------------------------- ladder

const hw = (...ns: number[]) => ns.map((n) => `hw:${T}:${String(n).padStart(2, '0')}`);

const ladder = [
  lessonLevel(T, 1, 'Lesson: when the buyer does not pay'),
  cardsLevel(T, 2, 'Cards: unpaid seller and auctions'),
  questionLevel(T, 3, 'recognition', 'Spot the right', 8, 0.8, { kinds: ['tf', 'mcq'], difficulty: ['easy'], conceptIds: ['c1', 'c2', 'c3'], handwrittenIds: hw(1, 3) }),
  questionLevel(T, 4, 'practice', 'First practice', 8, 0.7, { kinds: ['tf', 'mcq'], difficulty: ['easy'], handwrittenIds: hw(10) }),
  questionLevel(T, 5, 'guided', 'Lien and stoppage', 8, 0.7, { templateIds: ['L14.mcq-lien-right', 'L14.mcq-end-of-transit', 'L14.tf-stoppage', 'L14.mcq-tender-amount'], handwrittenIds: hw(2) }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Resale and claims against the buyer', 8, 0.7, { templateIds: ['L14.mcq-resale', 'L14.mcq-resale-amount', 'L14.mcq-remedy'], handwrittenIds: hw(5, 11) }),
  questionLevel(T, 7, 'medium', 'Auctions', 6, 0.7, { templateIds: ['L14.mcq-auction', 'L14.tf-auction', 'L14.mcq-auction-three'], handwrittenIds: hw(4) }),
  questionLevel(T, 8, 'complex', 'Harder cases', 8, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hw(12, 13) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['tf', 'mcq'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: exam pace', 12, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 72 }),
];

// ---------------------------------------------------------------- glossary

const glossary = [
  { term: 'Unpaid seller', definition: 'A seller who has not received or been tendered the whole of the price, or whose instrument taken as conditional payment has been dishonoured.' },
  { term: 'Tender', definition: 'A proper offer of payment of the price, which counts under the definition whether or not the seller takes the money.' },
  { term: 'Conditional payment', definition: 'A cheque, bill or note taken on the footing that the price is paid only if the instrument is honoured.' },
  { term: 'Lien', definition: 'The right of an unpaid seller in possession of the goods to retain them until the price is paid or tendered.' },
  { term: 'Waiver', definition: 'Giving up a right, by words or conduct, so that it can no longer be used.' },
  { term: 'Stoppage in transit', definition: 'The right of an unpaid seller, on the insolvency of the buyer, to resume possession of goods while they are in the course of transit.' },
  { term: 'Course of transit', definition: 'The period from delivery to a carrier for transmission to the buyer until the buyer or the agent of the buyer takes delivery from the carrier.' },
  { term: 'Insolvent', definition: 'Having ceased to pay debts in the ordinary course of business, or being unable to pay debts as they become due; the insolvency of the buyer is the condition for stoppage in transit.' },
  { term: 'Sub-sale', definition: 'A resale of the goods by the buyer to another person.' },
  { term: 'Suit for the price', definition: 'A claim for the agreed price itself, open where the property has passed or the price is payable on a day certain.' },
  { term: 'Damages for non-acceptance', definition: 'Compensation claimed by the seller when the buyer wrongly refuses to accept and pay for the goods.' },
  { term: 'Reserved or upset price', definition: 'A minimum price, notified for an auction, below which the seller need not sell.' },
  { term: 'Pretended bidding (puffing)', definition: 'Bids made for the seller, with no intention of buying, simply to push up the price. The person who makes them is a puffer.' },
  { term: 'Knock-out', definition: 'An agreement among bidders not to bid against each other, so as to keep the price down.' },
  { term: 'Damping', definition: 'An unlawful act that puts other people off bidding at an auction.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P01',
    unitId: 'P01-M3',
    unitTitle: 'Sale of Goods Act, 1930',
    title: 'Unpaid seller and auction sale',
    summary:
      'Who is an unpaid seller; the lien, stoppage in transit and resale; the effect of a sub-sale; the suit for the price, damages for non-acceptance, repudiation and interest; and the rules of an auction sale.',
    theory: true,
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
