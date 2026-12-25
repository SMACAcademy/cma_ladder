/** R18.d4: a case of words. Four firms ask a treasurer; for each the exposure, the way to deal with it, and the ground. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { step, unitsFor } from './kit';

const TOWNS = ['Coimbatore', 'Ludhiana', 'Rajkot', 'Indore', 'Kochi'] as const;

interface Case {
  tell: string;
  exposure: string;
  way: string;
  ground: string;
  /** For the guide. */
  look: string;
  why: string;
}
const CASES: Case[] = [
  { tell: '“In January we agreed on a fixed price in euros for a printing line. It will be shipped in May and billed in June. Our cashier says that there is nothing to cover until the bill comes.”', exposure: 'The firm has been **open since January**, on the side of payments. A dearer euro raises its cost.', way: 'Buy the euros **forward now** for the date on which they are due.', ground: 'The price was fixed with the order. Waiting for the bill leaves five months to chance, and the bill changes nothing about the sum.', look: 'payment open since the order, not since the bill', why: 'forward purchase now, as the price has been fixed' },
  { tell: '“We have bid for a bridge in Kenya, with a price in US dollars. Four other firms have done so as well. To be safe, we want to sell all these dollars forward today.”', exposure: 'There is **no agreed sum yet**, only a chance of one. The bid still binds the firm to its price.', way: 'Buy a **put option** on dollars, or leave a clause for the rate in the bid, and wait with a forward contract until the bid is won.', ground: 'If the bid fails, a forward sale must still be fulfilled, with dollars bought at an unknown rate. An option can be left to lapse, and the loss ends with the premium.', look: 'only a chance of a receipt', why: 'right without a duty, as the bid may fail' },
  { tell: '“Each month we get about US $ 4 lakh from buyers and pay about US $ 3.5 lakh for cotton. We cover both with forward contracts. The bank is very friendly to us.”', exposure: 'Only the **difference** of about US $ 50,000 a month is open, on the side of receipts.', way: '**Match** the two: pay the cotton out of the dollars received, and sell only the rest forward.', ground: 'Whoever sells and buys the same dollars pays the spread between bid and ask for nothing. The bank earns this spread.', look: 'net receipt as the open sum', why: 'matching first, since double cover only pays the spread' },
  { tell: '“We owe our Japanese parent company yen for parts, and it owes us yen for castings. Both sums are paid in full each quarter, through two banks.”', exposure: 'Each side is open only for the **net sum**, though both send the full one.', way: '**Net** the two debts, with the consent of the bank, and cover what is left.', ground: 'Netting cuts transfer costs and the sum to be covered. Since 1 October 2026 a bank in India may allow exports to be set off against imports with the same partner or its group, within the time for export money to come home. Tax papers must still show both sales.', look: 'net sum between two related companies', why: 'netting before cover, within the law' },
  { tell: '“A buyer in Oman owes us dollars in six months. We need cash for wages now, and our bank asks 13% for a rupee loan. Dollar loans cost 6%.”', exposure: 'A **receipt in dollars** is open for six months, and the firm is short of rupees.', way: 'Cover it in the **money market**: borrow dollars against the receipt and change them today.', ground: 'One step solves both needs. The dollars of the buyer repay the loan, and the rate is fixed at the spot rate of today. The buyer must be sound, since the loan has to be repaid in any case.', look: 'open receipt together with a need for cash', why: 'dollar loan that brings rupees today and is repaid by the receipt' },
  { tell: '“We sell brass lamps to Europe in rupees, so we have no currency risk at all. But our buyers now order less each time the rupee rises.”', exposure: 'There is **no transaction exposure**, as the buyers bear it. But the sales of the firm depend on the rate: this is **operating exposure**.', way: 'Think about **billing in euros** and selling these forward, or about sharing moves of the rate by a clause.', ground: 'The risk did not vanish; it went to the buyers, and they answer with smaller orders. The firm can perhaps cover it at a lower cost than they can.', look: 'risk moved to the buyers, with operating exposure left', why: 'euro bills with cover, or a clause that shares the move' },
  { tell: '“Our importer friends say the dollar must rise. So we want to pay all dollar bills of the next half-year today, with a bank loan.”', exposure: 'The bills are **open payments**, and a rise of the dollar would hurt.', way: '**Compare first:** spot rate with loan interest, less any discount from the sellers, against the forward rate.', ground: 'Leading costs the interest of the loan and gives the credit away. A forward contract also ends the risk, and is often cheaper. The view of friends is not a reason: the forward rate already holds what the market expects from interest rates.', look: 'open payments and a wish to lead', why: 'interest on the loan against the forward rate' },
  { tell: '“For three quarters our forward sales of dollars brought less than the spot rate on the due date. The owner says: ‘No more contracts!’ Our margin is 6%.”', exposure: 'The **receipts in dollars stay open** without contracts, and a fall by 6% would eat up the whole margin.', way: '**Go on with cover**, perhaps for a part of the sum, or with options for the rest.', ground: 'Cover is judged by the risk that it takes away and not by hindsight. In three quarters the dollar rose; in the fourth one it may fall.', look: 'open receipts with a thin margin', why: 'no judgement by hindsight, as cover buys certainty' },
];

function build(rng: Rng): DeskSheet {
  const town = rng.pick(TOWNS);
  const four = rng.shuffle([...CASES]).slice(0, 4);
  const letter = (i: number) => 'abcd'.charAt(i);
  return {
    prompt: {
      text: `At a meeting of traders in ${town}, four owners of firms put questions to you about foreign money:\n${four.map((x, i) => `(${letter(i)}) ${x.tell}`).join('\n')}\n\nFor each firm, say in two or three sentences what is exposed, what you suggest, and why.\n\nThen explain in a few sentences in which order a firm should look at ways inside and outside the firm, and why.`,
    },
    conventions: ['No figures have to be worked out.', 'Law and customs are those of India in December 2026, as far as they matter.'],
    checkpoints: [],
    answer: [
      ...four.map((x, i) => ({ text: `**(${letter(i)})**\n- **Exposure:** ${x.exposure}\n- **Suggestion:** ${x.way}\n- **Ground:** ${x.ground}` })),
      { text: '**Order of the ways**\nFirst find the open sum in each currency: receipts and firm orders less payments. Then use what the firm can do on its own: matching, netting, and the terms of the next contract. These ways cost little, and they make the open sum smaller. Only what is left goes to the bank, with a forward contract or the money market if the sum is certain, and with an option if it is not. The other order pays spreads and premiums on sums that would have offset each other. At the end stands the question whether the firm can bear the rest: a small open sum with a good margin may stay open, if the board has set a limit for it.' },
    ],
    guide: [
      ...four.flatMap((x, i) => [step(0.5, `Firm (${letter(i)}): ${x.look}`), step(1, `Firm (${letter(i)}): ${x.why}`)]),
      step(1, 'Order: open sum, ways inside the firm, cover from outside for the rest'),
    ],
    watch: [
      'Say which side is open: money to come or money to be paid.',
      'A contract with a bank needs a sum that is certain.',
      'Give the ground in terms of the firm, not of a forecast.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const used = CASES.filter((x) => s.prompt.text.includes(x.tell));
  return used.length === 4 && s.checkpoints.length === 0 && s.answer.length === 5 && s.guide.length === 9
    && used.every((x) => s.answer.some((a) => a.text.includes(x.exposure) && a.text.includes(x.way) && a.text.includes(x.ground)) && s.guide.some((g) => g.text.endsWith(x.look)) && s.guide.some((g) => g.text.endsWith(x.why)));
}

export const theoryUnit = unitsFor('R18')(4, 'Four owners ask about foreign money', 'Exposure, a suggestion and its ground for four firms, and the order in which ways of cover are looked at', { build, verify });
