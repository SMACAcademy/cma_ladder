/**
 * L14 who is an unpaid seller (concept c1, Sections 45 and 46) and the lien of the unpaid seller
 * (concept c2, Sections 47 to 49, with Section 53 on sub-sales).
 */
import type { Template } from '../api';
import { bankMcq, bankTf, err, type McqScenario, type TfEntry } from './L14.shared';

// ---------------------------------------------------------------- c1: who is an unpaid seller

export const WHO_ASK = 'Who is an unpaid seller on these facts?';

export const WHO_KEY: Record<string, string> = {
  part: '{S}, because the whole price has not been paid or tendered',
  cheque: '{S}, because the cheque taken as conditional payment has been dishonoured',
  tender: 'No one, because {B} has tendered the whole of the price',
  agent: '{C}, because an agent of the seller who has paid the price and holds the endorsed bill of lading is in the position of a seller',
  absolute: 'No one, because the promissory note was taken as absolute payment of the price',
};

export const WHO_SCENARIOS: McqScenario[] = [
  {
    id: 'part',
    text: '{B} bought {G} from {S} for {P} and has paid all of it except {D}. The goods are still with {S}.',
    rule: 'Under Section 45(1), a seller is unpaid when the whole price has not been paid or tendered, so a balance of any size is enough.',
    wrong: [
      err('No one, because {B} has paid most of the price', 'Thought a large part payment is enough.', 'Section 45(1) looks at the whole of the price: even a small balance leaves the seller unpaid.', true),
      err('No one, because {S} still holds the goods and so has lost nothing', 'Confused being unpaid with having security.', 'Holding the goods is what gives the seller a remedy; it does not mean the seller has been paid.'),
      err('{B}, because {B} has paid for goods not yet received', 'Treated the buyer as the unpaid party.', 'An unpaid seller is a seller; a buyer who has paid in advance has other remedies.'),
    ],
  },
  {
    id: 'cheque',
    text: '{S} sold {G} to {B} for {P} and took a cheque from {B} as conditional payment. The bank dishonoured the cheque when it was presented.',
    rule: 'Under Section 45(1), a seller is unpaid when a bill or cheque was taken as conditional payment and the condition has failed because the instrument was dishonoured.',
    wrong: [
      err('No one, because {S} accepted a negotiable instrument for the price', 'Treated a conditional payment as final.', 'A cheque taken as conditional payment pays the price only if it is honoured.', true),
      err('No one, because a cheque is as good as cash once it has been handed over', 'Thought handing over a cheque ends the matter.', 'The condition on which the cheque was taken was that it would be honoured, and it was not.'),
      err('The bank, because it refused to pay on the cheque', 'Looked to the bank instead of the seller.', 'The bank sold nothing; the unpaid seller is the party who sold the goods.'),
    ],
  },
  {
    id: 'tender',
    text: '{B} bought {G} from {S} for {P}. On the due date {B} offered the full price in cash, in the proper way, but {S} refused to take it.',
    rule: 'Under Section 45(1), a seller is unpaid only when the whole of the price has been neither paid nor tendered; a proper tender of the whole price takes the seller out of the definition.',
    wrong: [
      err('{S}, because {S} has not actually received the money', 'Overlooked tender.', 'The definition says paid or tendered, so a proper tender that the seller refuses is enough.', true),
      err('{S}, because the refusal of the money cancels the tender', 'Thought a tender needs acceptance.', 'A tender is complete when properly made, whether or not the seller takes the money.'),
      err('{B}, because {B} still holds the money', 'Treated the buyer as the unpaid party.', 'The buyer owes the price; the buyer is not a seller of anything.'),
    ],
  },
  {
    id: 'agent',
    text: '{S} shipped {G} to {B} at a price of {P}. {C}, the agent of {S} for the shipment, paid {S} the price out of its own funds, and {S} endorsed the bill of lading to {C}. {B} has paid nothing.',
    rule: 'Under Section 45(2), a seller includes any person in the position of a seller, such as an agent of the seller to whom the bill of lading has been endorsed, or one who has paid the price.',
    wrong: [
      err('No one, because {S} has received the price in full', 'Looked only at the original seller.', 'Section 45(2) extends the term to a person in the position of a seller, and that person is still owed the price.', true),
      err('{S}, because only the party who made the contract can be a seller', 'Limited the term to the contracting party.', 'The original seller has been paid; the agent now stands in the position of a seller.'),
      err('{S} and {C} together, because each has played a part in the sale', 'Made two parties share the position.', 'The original seller has been paid and has nothing left to claim.'),
    ],
  },
  {
    id: 'absolute',
    text: '{S} sold {G} to {B} for {P} and took a promissory note of {B} for the whole amount, agreeing in writing to take it as absolute payment of the price. When the note fell due, {B} failed to pay it.',
    rule: 'Section 45(1) covers an instrument received as conditional payment. A note taken as absolute payment discharges the price, so the seller is left with a claim on the note, not the rights of an unpaid seller.',
    wrong: [
      err('{S}, because the note was not honoured', 'Applied the rule for conditional payment.', 'The rule on dishonour applies to an instrument taken as conditional payment; here the note was taken as absolute payment.', true),
      err('{S}, because a seller who holds only a note has not been paid', 'Ignored the agreement on the note.', 'The parties agreed that the note itself paid the price.'),
      err('{S}, because a negotiable instrument can never discharge a price', 'Ruled out payment by an instrument.', 'The parties may agree that an instrument is itself absolute payment.'),
    ],
  },
];

export const mcqUnpaidSellerTemplate = bankMcq({
  id: 'L14.mcq-unpaid-seller',
  version: 2,
  conceptId: 'c1',
  difficulty: 'easy',
  ask: WHO_ASK,
  scenarios: WHO_SCENARIOS,
  key: WHO_KEY,
  hints: ['Has the whole of the price been paid or tendered?', 'If an instrument was given, was it taken as conditional or as absolute payment?'],
});

export const UNPAID_ENTRIES: TfEntry[] = [
  {
    id: 'part-t',
    text: '{S}, who has received part of the price of goods sold to {B} but not the whole of it, is an unpaid seller.',
    answer: true,
    reason: 'Under Section 45(1), a seller is unpaid when the whole price has not been paid or tendered.',
    mistake: 'Thought a part payment takes the seller out of the definition.',
    why: 'The definition speaks of the whole of the price.',
  },
  {
    id: 'part-f',
    text: '{S}, who has received most of the price of goods sold to {B}, is not an unpaid seller, because only a seller who has received nothing is unpaid.',
    answer: false,
    reason: 'Under Section 45(1), a seller is unpaid when the whole price has not been paid or tendered, so an unpaid balance of any size is enough.',
    mistake: 'Thought only a seller who has received nothing is unpaid.',
    why: 'Any balance of the price leaves the seller unpaid.',
  },
  {
    id: 'cheque-t',
    text: '{S}, who took a cheque from {B} as conditional payment of the price, is an unpaid seller once that cheque has been dishonoured.',
    answer: true,
    reason: 'Under Section 45(1), a seller is unpaid when a negotiable instrument received as conditional payment is dishonoured, so that the condition is not fulfilled.',
    mistake: 'Treated a conditional payment as final.',
    why: 'A cheque taken as conditional payment pays the price only if it is honoured.',
  },
  {
    id: 'cheque-f',
    text: 'Once {S} has taken a cheque from {B} as conditional payment of the price, {S} stops being an unpaid seller, even if the cheque is later dishonoured.',
    answer: false,
    reason: 'Under Section 45(1), a seller is unpaid when a negotiable instrument received as conditional payment is dishonoured, so that the condition is not fulfilled.',
    mistake: 'Treated a conditional payment as final.',
    why: 'The condition was that the cheque would be honoured.',
  },
  {
    id: 'property-t',
    text: '{S} can have the rights of an unpaid seller against the goods even though the property in them has passed to {B}.',
    answer: true,
    reason: 'Section 46(1) gives the unpaid seller these rights notwithstanding that the property in the goods may have passed to the buyer.',
    mistake: 'Tied the rights of the unpaid seller to ownership.',
    why: 'These rights exist by implication of law precisely because the seller may no longer be the owner.',
  },
  {
    id: 'property-f',
    text: 'Once the property in the goods has passed to {B}, {S} has no rights against the goods, even if the price has not been paid.',
    answer: false,
    reason: 'Section 46(1) gives the unpaid seller a lien, a right of stoppage in transit and a right of resale notwithstanding that the property in the goods may have passed to the buyer.',
    mistake: 'Tied the rights of the unpaid seller to ownership.',
    why: 'These rights exist by implication of law even after the property has passed.',
  },
  {
    id: 'withhold-t',
    text: 'Where ownership of the goods has not passed to {B}, {S} as an unpaid seller has a right of withholding delivery similar to the rights of lien and stoppage in transit.',
    answer: true,
    reason: 'Under Section 46(2), where the property has not passed, the unpaid seller has, in addition to other remedies, a right of withholding delivery similar to and co-extensive with the rights of lien and stoppage in transit.',
    mistake: 'Thought the seller has these protections only after the property has passed.',
    why: 'A seller who still owns the goods is given a matching right to withhold delivery.',
  },
  {
    id: 'tender-f',
    text: '{S} remains an unpaid seller even after {B} has properly tendered the whole of the price and {S} has refused to take it.',
    answer: false,
    reason: 'Under Section 45(1), a seller is unpaid only when the whole price has not been paid or tendered, so a proper tender of the whole price is enough.',
    mistake: 'Overlooked tender.',
    why: 'The definition says paid or tendered.',
  },
];

export const tfUnpaidSellerTemplate = bankTf({
  id: 'L14.tf-unpaid-seller',
  version: 2,
  conceptId: 'c1',
  difficulty: 'easy',
  entries: UNPAID_ENTRIES,
  hints: ['Recall Section 45 on who is unpaid, and Section 46 on when the rights arise.'],
});

// ---------------------------------------------------------------- c2: lien

export const LIEN_ENTRIES: TfEntry[] = [
  {
    id: 'possession-t',
    text: 'The lien of {S} as an unpaid seller depends on {S} being in possession of the goods.',
    answer: true,
    reason: 'Under Section 47(1), the lien belongs to the unpaid seller who is in possession of the goods, and it is a right to retain that possession.',
    mistake: 'Thought a lien can reach goods already handed over.',
    why: 'A lien is a right to keep possession, not to recover it.',
  },
  {
    id: 'price-f',
    text: 'The lien of {S} as an unpaid seller lets {S} keep the goods until {B} pays both the price and the charges of {S} for storing them under the lien.',
    answer: false,
    reason: 'Under Section 47(1), the lien is to retain possession until payment or tender of the price, so it does not secure a charge for keeping the goods.',
    mistake: 'Extended the lien beyond the price.',
    why: 'The words of Section 47(1) are payment or tender of the price.',
  },
  {
    id: 'bailee-t',
    text: '{S} may exercise a lien on goods that {S} is holding as bailee for {B}.',
    answer: true,
    reason: 'Under Section 47(2), the seller may exercise the lien even though in possession of the goods as agent or bailee for the buyer.',
    mistake: 'Thought holding as bailee ends the lien.',
    why: 'Section 47(2) expressly keeps the lien.',
  },
  {
    id: 'credit-f',
    text: 'Having sold goods to {B} on credit, {S} can never have a lien on them, even after the term of credit has expired.',
    answer: false,
    reason: 'Under Section 47(1), goods sold on credit carry a lien once the term of credit has expired or the buyer has become insolvent.',
    mistake: 'Thought credit gives up the lien for good.',
    why: 'Credit only postpones the lien.',
  },
  {
    id: 'decree-f',
    text: '{S} loses the lien as soon as {S} obtains a decree against {B} for the price.',
    answer: false,
    reason: 'Under Section 49(2), the unpaid seller does not lose the lien by reason only of having obtained a decree for the price.',
    mistake: 'Thought a decree replaces the lien.',
    why: 'The decree and the lien can stand together until the price is paid.',
  },
  {
    id: 'part-t',
    text: 'Where {S} has delivered a part of the goods to {B}, {S} may still exercise a lien on the remainder, unless the part delivery shows an agreement to waive the lien.',
    answer: true,
    reason: 'Section 48 keeps the lien on the remainder after a part delivery, unless the part delivery was made in circumstances showing an agreement to waive it.',
    mistake: 'Thought part delivery ends the whole lien.',
    why: 'Part delivery ends the lien only on the goods delivered.',
  },
  {
    id: 'carrier-f',
    text: '{S} keeps the lien after handing the goods to a carrier for {B} without reserving the right of disposal, because the goods have not yet reached {B}.',
    answer: false,
    reason: 'Under Section 49(1), the lien is lost on delivery to a carrier for transmission to the buyer without reserving the right of disposal.',
    mistake: 'Tied the end of the lien to receipt by the buyer.',
    why: 'The lien ends when the seller gives up possession.',
  },
  {
    id: 'subsale-t',
    text: 'A resale of the goods by {B} to {C}, made without the assent of {S} and with no document of title, does not affect the lien of {S}.',
    answer: true,
    reason: 'Under Section 53(1), the lien is not affected by any sale or other disposition by the buyer unless the seller has assented to it.',
    mistake: 'Let a sub-sale defeat the lien.',
    why: 'The seller is not bound by a resale to which the seller has not assented.',
  },
];

export const tfLienTemplate = bankTf({
  id: 'L14.tf-lien',
  conceptId: 'c2',
  difficulty: 'easy',
  entries: LIEN_ENTRIES,
  hints: ['A lien is a right to keep possession until the price is paid or tendered.', 'Sections 47 to 49 say when it arises and how it ends.'],
});

// ---------------------------------------------------------------- c2: what ends the lien, in rupees

export const sellerTemplates: Template[] = [mcqUnpaidSellerTemplate, tfUnpaidSellerTemplate, tfLienTemplate,] as Template[];
