/**
 * L09 pledge templates: true/false banks on the essentials of pledge, pledge by non-owners and the
 * rights of the pawnee and pawnor; multiple choice on whether a pledge is valid and on what passes
 * after the pawnee's sale.
 */
import type { CommonError, McqQuestion } from '@/content/types';
import { rich, table } from '@/content/rich';
import type { Template } from '../api';
import { keyOf, tf } from './L09.bailment';
import { ACT, WHOLE, bankTf, err, mcqBody, mcqOk, meta, pickVars, rupees, rupeesIn, type Body, type TfEntry } from './L09.shared';

// ---------------------------------------------------------------- c7: essentials of pledge

export const PLEDGE: TfEntry[] = [
  tf('definition', true, 'A pledge is the bailment of goods as security for the payment of a debt or the performance of a promise.', 'Section 172 defines a pledge in these words.', 'Thought a pledge is separate from a bailment.', 'Section 172 defines a pledge as a kind of bailment.'),
  tf('names', true, 'In a pledge the bailor is called the pawnor and the bailee is called the pawnee.', 'Section 172 gives these names to the two parties.', 'Reversed the names of the parties.', 'The pawnor gives the goods; the pawnee holds them as security.'),
  tf('constructive', true, 'Handing over the keys of a godown holding the goods can be enough delivery for a pledge.', 'A pledge is a bailment, and Section 149 accepts any act that gives the pawnee possession.', 'Thought the goods must physically move.', 'Delivery may be constructive.'),
  tf('every-pledge', true, 'Every pledge is a bailment, but not every bailment is a pledge.', 'Section 172 makes a pledge a bailment for one purpose only: security for a debt or promise.', 'Treated the two words as meaning the same.', 'A bailment may be for any purpose; a pledge is only for security.'),
  tf('owner-stays', true, 'The pawnor remains the owner of the goods during a pledge.', 'Section 172 makes the goods security only; the pawnee gets possession and the rights in Sections 173 to 176, not ownership.', 'Thought ownership passes to the lender.', 'The pawnor keeps ownership and may redeem the goods.'),
  tf('no-delivery', false, 'A trader who signs a paper pledging stock to a bank, but keeps the stock and gives the bank no control over it, has made a valid pledge.', 'A pledge under Section 172 is a bailment, so it needs delivery of the goods to the pawnee.', 'Thought a written promise alone makes a pledge.', 'Without delivery there is no bailment and so no pledge.'),
  tf('pawnee-owner', false, 'A pawnee becomes the owner of the goods as soon as the pawnor defaults.', 'On default Section 176 lets the pawnee sue, or sell on reasonable notice, and any surplus goes back to the pawnor; the pawnee does not become owner.', 'Thought default passes the goods to the lender.', 'The goods are only security.'),
  tf('land', false, 'A house can be pledged by handing its title deeds to the lender.', 'A pledge under Section 172 is a bailment of goods, so immovable property cannot be pledged.', 'Treated a house as goods.', 'A pledge concerns movable goods only.'),
  tf('free-use', false, 'A pawnee may freely use the goods pledged, because the pawnee has lent money on them.', 'The pawnee holds the goods only as security under Section 172, and as a bailee is liable for an unauthorised use under Section 154.', 'Treated security as a right of use.', 'Holding as security gives no right to use the goods.'),
  tf('every-bailment', false, 'Goods left with a repairer are pledged to the repairer.', 'Section 172 needs goods bailed as security for a debt or promise; goods left for repair are bailed for a different purpose.', 'Treated every bailment as a pledge.', 'A pledge is a bailment for security only.'),
];

export const tfPledgeTemplate = bankTf({
  id: 'L09.tf-pledge',
  conceptId: 'c7',
  difficulty: 'easy',
  entries: PLEDGE,
  key: keyOf(PLEDGE, ['definition', 'names', 'constructive', 'every-pledge', 'owner-stays']),
  version: 2,
  hints: ['Section 172 defines a pledge.', 'A pledge is a bailment, so what does a bailment always need?'],
});

// ---------------------------------------------------------------- c9: rights of the pawnee and pawnor

export const PAWNEE: TfEntry[] = [
  tf('retainer', true, 'A pawnee may retain the goods not only for the debt but also for interest on it and necessary expenses of keeping or preserving the goods.', 'Section 173 lets the goods be kept for the debt or promise, the interest, and all necessary expenses of holding or preserving them.', 'Thought retention covers the debt alone.', 'Section 173 lists interest and necessary expenses as well.'),
  tf('extraordinary', true, 'A pawnee may recover from the pawnor extraordinary expenses incurred for preserving the goods pledged.', 'Section 175 gives the pawnee this right.', 'Thought the pawnee bears unusual expenses.', 'Section 175 lets the pawnee recover them.'),
  tf('sue-retain', true, 'On the pawnor’s default the pawnee may sue on the debt and keep the goods as collateral security.', 'Section 176 gives the pawnee this right.', 'Thought suing means giving up the goods.', 'Section 176 lets the pawnee do both.'),
  tf('sale-notice', true, 'On the pawnor’s default the pawnee may sell the goods after giving the pawnor reasonable notice of the sale.', 'Section 176 gives this right on reasonable notice.', 'Thought a pawnee needs a court order to sell.', 'Section 176 gives the right directly.'),
  tf('shortfall', true, 'If the sale of the pledged goods brings in less than the amount due, the pawnor remains liable for the balance.', 'Section 176 keeps the pawnor liable to pay the balance.', 'Thought the sale ends the debt.', 'Section 176 keeps the balance payable.'),
  tf('redeem', true, 'A pawnor who has defaulted may still redeem the goods at any time before their actual sale, on paying the expenses arising from the default as well.', 'Section 177 gives this right.', 'Thought default ends the right to redeem.', 'The right lasts until the actual sale.'),
  tf('pawnee-duties', true, 'A pawnee must take care of the goods pledged, must not use them without authority and must return them when the debt is repaid.', 'A pawnee is a bailee, so the duties of a bailee apply, including Sections 151, 154 and 160.', 'Thought a lender owes no duties for the goods.', 'A pledge is a bailment, and the pawnee has a bailee’s duties.'),
  tf('no-notice', false, 'A pawnee may sell the goods on default without giving the pawnor any notice.', 'Section 176 asks for reasonable notice to the pawnor before a sale.', 'Left out the notice.', 'Reasonable notice is part of the right.'),
  tf('surplus', false, 'If the sale of the pledged goods brings in more than the amount due, the pawnee keeps the surplus.', 'Section 176 requires the pawnee to pay over the surplus to the pawnor.', 'Treated the goods as the pawnee’s own.', 'The goods are only security.'),
  tf('other-debt', false, 'In the absence of a contract, a moneylender who is not a banker may retain goods held in pledge for an earlier debt of the pawnor for which they were not pledged.', 'Section 174 bars retention for any debt or promise other than that for which the goods were pledged, unless there is a contract to that effect; only a banker has a general lien under Section 171.', 'Treated the pawnee as having a general lien.', 'Section 174 limits retention to the debt secured.'),
  tf('retain-extra', false, 'A pawnee may retain the goods until extraordinary expenses are paid.', 'Section 173 allows retention only for the debt, interest and necessary expenses; extraordinary expenses are a claim under Section 175.', 'Treated extraordinary expenses like necessary ones.', 'Section 175 gives a right to receive them, not to retain for them.'),
  tf('default-ends', false, 'A pawnor who misses the agreed date for repayment loses the right to get the goods back.', 'Section 177 lets the defaulting pawnor redeem at any subsequent time before the actual sale.', 'Thought default ends the right to redeem.', 'The right lasts until the actual sale.'),
];

export const tfPawneeTemplate = bankTf({
  id: 'L09.tf-pawnee',
  conceptId: 'c9',
  difficulty: 'medium',
  entries: PAWNEE,
  key: keyOf(PAWNEE, ['retainer', 'extraordinary', 'sue-retain', 'sale-notice', 'shortfall', 'redeem', 'pawnee-duties']),
  version: 3,
  hints: ['Sections 173 to 175 deal with retention and expenses.', 'Sections 176 and 177 deal with default, sale and redemption.'],
});

export const FROM_PAWNOR = 'to be paid by the pawnor to the pawnee';
export const FROM_PAWNEE = 'to be paid by the pawnee to the pawnor';
export const NOTHING = 'Nothing passes either way: the sale settles the matter';

const GOODS = ['gold ornaments', 'a stock of silk sarees', 'bales of cotton', 'shares in a listed company'] as const;
const SALE_MARK = 'gave reasonable notice and sold them.';

export const mcqPawneeSaleTemplate: Template<McqQuestion> = {
  ...meta('L09.mcq-pawnee-sale', 'c9', 'mcq', 'complex', 1),
  generate(rng): Body<McqQuestion> | null {
    const v = pickVars(rng);
    const debt = rng.step(200000, 800000, 20000);
    const interest = rng.step(10000, 40000, 2000);
    const expenses = rng.step(3000, 15000, 1000);
    const due = debt + interest + expenses;
    const surplus = rng.bool();
    const sale = surplus ? due + rng.step(30000, 150000, 10000) : debt - rng.step(30000, 150000, 10000);
    const dir = surplus ? FROM_PAWNEE : FROM_PAWNOR;
    const answer = Math.abs(sale - due);
    const put = (n: number) => `${rupees(n)} ${dir}`;
    const errors: CommonError<string>[] = [
      err(NOTHING, surplus ? 'Let the pawnee keep the surplus.' : 'Thought the sale ends the debt.', surplus ? 'Section 176 requires the pawnee to pay over the surplus.' : 'Section 176 keeps the pawnor liable for the balance.', true),
      err(put(Math.abs(sale - debt)), 'Left out the interest and the expenses.', 'Section 173 lets the pawnee hold the goods for the debt, interest and necessary expenses, so all three are due.'),
      err(put(Math.abs(sale - debt - interest)), 'Left out the necessary expenses.', 'Necessary expenses of preserving the goods are also due under Section 173.'),
    ];
    return mcqBody(rng, {
      prompt: rich(
        `${v.p} pledged ${rng.pick(GOODS)} to ${v.co} Bank as security for a loan. ${v.p} defaulted, and ${v.co} Bank ${SALE_MARK}\n\nWhat is the position after the sale?`,
        [table(['Loan', 'Interest due', 'Necessary expenses of preserving the goods', 'Sale proceeds'], [[rupees(debt), rupees(interest), rupees(expenses), rupees(sale)]])],
      ),
      conventions: [ACT, WHOLE, 'Ignore the costs of the sale.'],
      hints: ['Add up everything due to the pawnee first.', 'Compare it with the sale proceeds: Section 176 deals with both a shortfall and a surplus.'],
      working: [
        { title: 'Amount due', text: `${rupees(debt)} + ${rupees(interest)} + ${rupees(expenses)} = ${rupees(due)}` },
        { title: surplus ? 'Surplus' : 'Shortfall', text: `Difference from the sale proceeds of ${rupees(sale)}: ${rupees(answer)}` },
      ],
      explanation: `Under Section 176 ${surplus ? 'the pawnee must pay over the surplus to the pawnor' : 'the pawnor remains liable for the balance'}: ${rupees(answer)}.`,
      correct: put(answer),
      errors,
    });
  },
  verify(q) {
    const [debt, interest, expenses, sale] = (q.prompt.tables?.[0]?.rows[0] ?? []).map((c) => rupeesIn(c)[0] ?? NaN);
    if (debt === undefined || interest === undefined || expenses === undefined || sale === undefined || !q.prompt.text.includes(SALE_MARK)) return false;
    const balance = sale - (debt + interest + expenses);
    return q.conventions.includes(ACT) && balance !== 0 && mcqOk(q, `${rupees(Math.abs(balance))} ${balance > 0 ? FROM_PAWNEE : FROM_PAWNOR}`);
  },
};

export const pledgeTemplates: Template[] = [tfPledgeTemplate, tfPawneeTemplate, mcqPawneeSaleTemplate];
