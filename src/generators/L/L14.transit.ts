/**
 * L14 stoppage in transit (concept c3): the right under Section 50, the duration of transit under
 * Section 51, how it is exercised under Section 52, and the effect of a sub-sale under Section 53.
 */
import type { Template } from '../api';
import { bankTf, type TfEntry } from './L14.shared';

export const STOP_ENTRIES: TfEntry[] = [
  {
    id: 'insolvent-t',
    text: '{S} can stop goods in transit to {B} only if {B} has become insolvent.',
    answer: true,
    reason: 'Section 50 gives the unpaid seller the right of stoppage when the buyer of the goods becomes insolvent.',
    mistake: 'Thought non-payment alone is enough.',
    why: 'Insolvency of the buyer is a condition of the right.',
  },
  {
    id: 'unpaid-f',
    text: 'If {B} has not paid when the credit expires, {S} can stop the goods in transit, even though {B} is solvent.',
    answer: false,
    reason: 'Section 50 gives the unpaid seller the right of stoppage only when the buyer of the goods becomes insolvent.',
    mistake: 'Thought non-payment alone is enough.',
    why: 'Insolvency of the buyer is a condition of the right.',
  },
  {
    id: 'notice-t',
    text: '{S} may stop goods in transit either by taking actual possession of them or by giving notice of its claim to {T}, the carrier holding them.',
    answer: true,
    reason: 'Under Section 52(1), the right is exercised by taking actual possession of the goods or by giving notice of the claim to the carrier or other bailee in possession.',
    mistake: 'Thought actual possession is the only way.',
    why: 'Notice to the carrier is an alternative.',
  },
  {
    id: 'cost-f',
    text: 'When {S} stops goods in transit by notice, {T}, the carrier, must re-deliver them to {S} at the expense of {T}.',
    answer: false,
    reason: 'Under Section 52(2), the carrier must re-deliver the goods to, or according to the directions of, the seller, and the expenses of re-delivery are borne by the seller.',
    mistake: 'Put the cost of re-delivery on the carrier.',
    why: 'The seller, who gave the notice, pays for the re-delivery.',
  },
  {
    id: 'acquired-f',
    text: 'A resale of the goods by {B} to {C} while they are in transit always defeats the right of stoppage of {S}.',
    answer: false,
    reason: 'Under Section 53(1), the right is not affected by a sale or other disposition by the buyer unless the seller has assented, or a document of title has been transferred by way of sale to a person taking it in good faith for consideration.',
    mistake: 'Let a sub-sale defeat the right.',
    why: 'A sub-sale defeats the right only in the two cases the section names.',
  },
  {
    id: 'rejected-t',
    text: 'If {B} rejects the goods and {T}, the carrier, stays in possession of them, the transit is not at an end, even if {S} has refused to take them back.',
    answer: true,
    reason: 'Under Section 51(4), if the goods are rejected by the buyer and the carrier continues in possession, the transit is not deemed to be at an end, even if the seller has refused to receive them back.',
    mistake: 'Thought arrival or rejection ends the transit.',
    why: 'The goods have not come into the hands of the buyer.',
  },
  {
    id: 'arrival-f',
    text: 'The transit always ends the moment the goods arrive at the town of {B}, whoever then holds them.',
    answer: false,
    reason: 'Under Section 51(1), the goods are in transit until the buyer or the agent of the buyer takes delivery of them from the carrier.',
    mistake: 'Thought arrival always ends the transit.',
    why: 'The test is delivery to the buyer or the agent of the buyer, or an acknowledgement by the carrier.',
  },
  {
    id: 'early-t',
    text: 'If {B} obtains delivery from {T}, the carrier, before the goods reach the agreed destination, the transit is at an end.',
    answer: true,
    reason: 'Under Section 51(2), if the buyer or the agent of the buyer obtains delivery before the goods arrive at the appointed destination, the transit is at an end.',
    mistake: 'Thought transit runs to the destination in every case.',
    why: 'Delivery to the buyer ends the transit wherever it happens.',
  },
];

export const tfStoppageTemplate = bankTf({
  id: 'L14.tf-stoppage',
  conceptId: 'c3',
  difficulty: 'medium',
  entries: STOP_ENTRIES,
  hints: ['Section 50 gives the right; Section 51 fixes the duration of transit; Section 52 says how the right is exercised.'],
});

// ---------------------------------------------------------------- c3: lien and stoppage compared

export const COMPARE_ENTRIES: TfEntry[] = [
  {
    id: 'essence-t',
    text: 'The essence of the lien of {S} is to retain possession of the goods, while the essence of stoppage in transit is to regain it.',
    answer: true,
    reason: 'Under Section 47(1), a lien is a right to retain possession; under Section 50, stoppage is a right to resume possession that has been given up.',
    mistake: 'Treated the two rights as the same.',
    why: 'A lien keeps possession; stoppage takes it back.',
  },
  {
    id: 'solvent-t',
    text: '{S} may exercise a lien though {B} is solvent, but may stop goods in transit only if {B} is insolvent.',
    answer: true,
    reason: 'Section 47(1) gives a lien where no credit was agreed or the credit has expired, whether or not the buyer is insolvent; Section 50 requires the insolvency of the buyer.',
    mistake: 'Required insolvency for both rights, or for neither.',
    why: 'Insolvency is one case of a lien, but the only case of stoppage.',
  },
  {
    id: 'begins-t',
    text: 'The right of {S} to stop goods in transit can begin only when the lien of {S} has ended by the handing over of the goods to {T}, the carrier.',
    answer: true,
    reason: 'The lien ends on delivery to a carrier with no right of disposal reserved (Section 49(1)), and stoppage is open to a seller who has parted with possession (Section 50).',
    mistake: 'Thought both rights can run together.',
    why: 'One needs possession, and the other needs possession to have been given up.',
  },
  {
    id: 'possession-f',
    text: 'Both the lien of {S} and the right of {S} to stop goods in transit require {S} to be in possession of the goods.',
    answer: false,
    reason: 'A lien needs possession (Section 47(1)), but stoppage is for a seller who has parted with possession (Section 50).',
    mistake: 'Required possession for stoppage.',
    why: 'Stoppage exists for the seller who has given up possession.',
  },
  {
    id: 'insolvent-f',
    text: '{S} has a lien on goods sold to {B} without credit only if {B} has become insolvent.',
    answer: false,
    reason: 'Under Section 47(1), insolvency is only one of three cases; goods sold without any stipulation as to credit carry a lien whether or not the buyer is insolvent.',
    mistake: 'Carried the condition for stoppage across to the lien.',
    why: 'Insolvency is a condition of stoppage, not of every lien.',
  },
  {
    id: 'ends-f',
    text: 'The right of {S} to stop goods in transit ends as soon as the goods leave the possession of {S}.',
    answer: false,
    reason: 'That is when the lien ends. Under Section 51(1), the right of stoppage lasts until the buyer or the agent of the buyer takes delivery from the carrier.',
    mistake: 'Gave stoppage the end point of the lien.',
    why: 'Stoppage starts where the lien stops, and runs until delivery to the buyer.',
  },
];

export const tfLienStoppageTemplate = bankTf({
  id: 'L14.tf-lien-stoppage',
  conceptId: 'c3',
  difficulty: 'easy',
  entries: COMPARE_ENTRIES,
  hints: ['Ask of each right: must the seller have possession, and must the buyer be insolvent?'],
});

export const transitTemplates: Template[] = [ tfStoppageTemplate, tfLienStoppageTemplate] as Template[];
