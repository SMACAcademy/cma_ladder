/**
 * L14 auction sales (concept c6, Section 64): lots, completion and withdrawal of bids, bidding by or
 * for the seller, a reserved price and pretended bidding.
 */
import type { Template } from '../api';
import { bankTf, type TfEntry } from './L14.shared';

export const AUCTION_ENTRIES: TfEntry[] = [
  {
    id: 'retract-t',
    text: 'A bidder at an auction by {C} may withdraw a bid at any time before the auctioneer announces completion of the sale.',
    answer: true,
    reason: 'Under Section 64(2), until the auctioneer announces completion of the sale, any bidder may retract the bid.',
    mistake: 'Treated a bid as binding at once.',
    why: 'A bid is an offer, which may be withdrawn until it is accepted by the fall of the hammer.',
  },
  {
    id: 'pay-f',
    text: 'A sale by auction is complete only when the buyer has paid the price and taken the goods.',
    answer: false,
    reason: 'Under Section 64(2), the sale is complete when the auctioneer announces its completion by the fall of the hammer or in other customary manner.',
    mistake: 'Tied completion to payment or delivery.',
    why: 'The announcement completes the sale.',
  },
  {
    id: 'lots-t',
    text: 'Where goods are put up for sale by {C} in lots, each lot is prima facie the subject of a separate contract of sale.',
    answer: true,
    reason: 'Section 64(1) deems each lot prima facie to be the subject of a separate contract of sale.',
    mistake: 'Treated the lots as one sale.',
    why: 'The Act starts from a separate contract for each lot.',
  },
  {
    id: 'two-f',
    text: 'Where a right to bid is expressly reserved, {C}, the seller, may employ as many persons as it wishes to bid on its behalf.',
    answer: false,
    reason: 'Under Section 64(3), where the right to bid is expressly reserved, the seller or any one person on behalf of the seller may bid.',
    mistake: 'Allowed several bidders for the seller.',
    why: 'The Act allows the seller or any one person, not several.',
  },
  {
    id: 'silent-f',
    text: '{C}, the seller, may bid at its own auction even though no right to bid has been notified, as long as it bids only once.',
    answer: false,
    reason: 'Under Section 64(4), where no right to bid for the seller has been notified, it is not lawful for the seller to bid or to employ anyone to bid.',
    mistake: 'Allowed a bid without a notified right.',
    why: 'The right must be notified; the number of bids does not matter.',
  },
  {
    id: 'pretended-t',
    text: 'If {C}, the seller, uses pretended bidding to raise the price at an auction, the sale is voidable at the option of the buyer.',
    answer: true,
    reason: 'Section 64(6) makes the sale voidable at the option of the buyer if the seller uses pretended bidding to push up the price.',
    mistake: 'Thought the fall of the hammer closes the matter.',
    why: 'A complete sale may still be voidable.',
  },
  {
    id: 'reserve-t',
    text: 'An auction by {C} may be notified to be subject to a reserved or upset price.',
    answer: true,
    reason: 'Section 64(5) says that the sale may be notified to be subject to a reserved or upset price.',
    mistake: 'Thought a seller cannot fix a minimum price.',
    why: 'The Act expressly allows a reserved or upset price.',
  },
  {
    id: 'void-f',
    text: 'A sale at which {C}, the seller, used pretended bidding to raise the price is void, whatever the buyer may wish.',
    answer: false,
    reason: 'Section 64(6) makes such a sale voidable at the option of the buyer, not void.',
    mistake: 'Took the choice away from the buyer.',
    why: 'The buyer may keep the bargain or avoid it.',
  },
];

export const tfAuctionTemplate = bankTf({
  id: 'L14.tf-auction',
  version: 2,
  conceptId: 'c6',
  difficulty: 'medium',
  entries: AUCTION_ENTRIES,
  hints: ['Recall the six rules of Section 64: lots, completion, reserved right to bid, no notified right, reserved price and pretended bidding.'],
});

// ---------------------------------------------------------------- c6: long case

export const auctionTemplates: Template[] = [ tfAuctionTemplate,] as Template[];
