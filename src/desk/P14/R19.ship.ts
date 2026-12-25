/** R19.d2: an importer whose goods are late. Extension of the contract against payment on the old date with a loan, compared on the new date. */
import { extended } from '@/engine/markets/forwardContracts';
import { grown } from '@/engine/markets/exposure';
import { NO_CHARGES, SAYS, SIMPLE, WORDS, ahead, base, dec, drawDeal, drift, fc, monthsText, neat, plain, r4, rateTable, rs4, s4, the } from '@/generators/R/R19.shared';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { printedQuote } from './R18.kit';
import { amount, grab, near, patient } from './V01.kit';
import { agrees, inr, step, unitsFor } from './kit';

function build(rng: Rng): DeskSheet | null {
  const d = { ...drawDeal(rng, 1, 5), sells: false };
  const { c, contract: k, n } = d;
  const [m, loan] = [rng.int(2, 4), rng.int(8, 13)];
  if (!neat(loan, m)) return null;
  const next = ahead(d.spot, drift(rng, 20, 110), m);
  const x = extended({ sells: false, contract: k, spot: d.spot, next });
  const cash = near(n * x.difference);
  const gain = cash > 0;
  const g = grown(loan, m);
  const carried = near(Math.abs(cash) * g);
  const bill = near(n * x.rate);
  const roll = bill + (gain ? -carried : carried);
  const pay = near(near(n * k) * g);
  const gap = pay - roll;
  if (Math.abs(x.difference) < 0.3 || Math.abs(gap) < 0.002 * pay) return null;
  const better = gap > 0;
  const f = dec(g, 4);
  return {
    prompt: {
      text: `${d.h.firm} bought ${fc(c, n)} forward from its bank at ${rs4(k)} per ${base(c)}, to pay for ${the(d.h.buys)}. Today is the due date, but the goods will arrive only in ${monthsText(m)}. The seller leaves the firm a choice: it may pay today as planned, or when the goods arrive. Whenever the firm needs rupees, it borrows them at ${loan}% a year. Rupees that it gets pay back a part of its loans at the same rate.\n\n(a) What happens today if the firm extends the contract by ${monthsText(m)}? At which rate does it deal in the end?\n(b) What does the bill cost with an extension, in rupees of the new date?\n(c) What does it cost, in rupees of the same date, if the firm uses the contract and pays today?\n(d) What do you advise? Name one more point that counts besides the figures.`,
      tables: [rateTable(c, [['Spot, today', d.spot], [`${m} months forward, today`, next]])],
    },
    conventions: [
      SAYS(c),
      'An extension closes the old contract at the spot rate of today and makes a new one at the forward rate of today. This is the rollover on the due date that the rules allow (as at December 2026). The purchase is agreed, so a gain as well as a loss is settled today.',
      SIMPLE,
      `Round each sum to the nearest rupee. ${NO_CHARGES}`,
    ],
    checkpoints: [
      amount('cash', `Rupees that the firm ${gain ? 'gets' : 'pays'} today with an extension`, Math.abs(cash), 'The firm had bought. How does it close, and on which side of the bank?'),
      amount('bill', 'Rupees for the foreign money on the new date', bill, 'The new contract is a purchase again.'),
      amount('roll', 'Cost with an extension, on the new date', roll, 'Carry the cash of today to the new date first.', (own) => (own.bill ?? 0) + (gain ? -1 : 1) * near((own.cash ?? 0) * g), 0.0001),
      amount('pay', 'Cost with payment today, on the new date', pay, 'The rupees of today are borrowed until then.'),
      amount('gap', 'Difference between the two ways', Math.abs(gap), 'Both sums must belong to the same day.', (own) => Math.abs((own.pay ?? 0) - (own.roll ?? 0)), 0.002),
    ],
    answer: [
      {
        text: [
          '**(a) Extension**',
          `Old contract: the firm had bought at ${r4(k)} and sells back at the spot bid of ${r4(d.spot.bid)}. For each ${c.one}: ${r4(d.spot.bid)} − ${r4(k)} = ${s4(x.difference)}. The firm ${gain ? 'gets' : 'pays'} ${plain(n)} × ${r4(Math.abs(x.difference))} = **${inr(Math.abs(cash))}** today.`,
          `New contract: the firm buys at the forward ask of **${rs4(x.rate)}**.`,
        ].join('\n'),
      },
      {
        text: [
          '**(b) Cost with an extension, on the new date**',
          `For the foreign money: ${plain(n)} × ${r4(x.rate)} = **${inr(bill)}**`,
          `Cash of today with interest: ${inr(Math.abs(cash))} × ${f} = ${inr(carried)}, ${gain ? 'to be taken off' : 'to be added'}`,
          `Together: **${inr(roll)}**`,
        ].join('\n'),
      },
      { text: `**(c) Cost with payment today, on the new date**\n${plain(n)} × ${r4(k)} = ${inr(near(n * k))}, borrowed for ${monthsText(m)}: × ${f} = **${inr(pay)}**` },
      {
        text: [
          `**(d) Advice: ${better ? 'extend the contract' : 'use the contract and pay today'}.** ${better ? 'An extension' : 'Payment today'} is cheaper by **${inr(Math.abs(gap))}** on the new date.`,
          better
            ? `The seller’s credit saves the interest on the whole bill, and this is worth more than ${x.rate > d.spot.bid ? 'the forward premium and the spread' : 'the spread'}.`
            : 'The forward premium and the spread cost more than the interest that the credit saves.',
          `**Besides the figures:** ${better ? 'payment on arrival also keeps the firm safe if the goods never come or are faulty.' : 'whoever pays today carries the risk that the goods never come. The firm should ask for a guarantee, or give the saving up if it doubts the seller.'} ${gain ? '' : `An extension also needs ${inr(Math.abs(cash))} in cash today.`}`.trim(),
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Old contract closed at the spot bid: ${inr(Math.abs(cash))} ${gain ? 'got' : 'paid'} today`),
      step(1, `New rate: forward ask of ${rs4(x.rate)}, and ${inr(bill)} on the new date`),
      step(1, `Cash of today carried on with interest: ${inr(carried)}`),
      step(1, `Cost with an extension: ${inr(roll)}`),
      step(1, `Cost with payment today: ${inr(pay)}, with interest`),
      step(1, `Advice to ${better ? 'extend' : 'pay today'}, with a difference of ${inr(Math.abs(gap))}`),
      step(1, 'One more point, such as the risk that the goods never come'),
    ],
    watch: [
      'An extension leads to cash today. Do not just change the date.',
      'The importer sells back at the bid and buys anew at the ask.',
      'Compare both ways on the same day, with interest on the rupees of today.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const m = WORDS.indexOf((/arrive only in (\w+) months/.exec(s.prompt.text)?.[1] ?? '') as (typeof WORDS)[number]);
  const [n, k, loan] = [/bought \D*([\d,]*\d) forward/, /its bank at ₹ ([\d.]+\d) per/, /borrows them at (\d+)%/].map((re) => grab(s, re)) as [number, number, number];
  const [now, later] = [printedQuote(s, 'Spot, today'), printedQuote(s, `${m} months forward, today`)];
  const g = 1 + (loan * m) / 1200;
  const cash = near(n * (now.bid - k));
  const bill = near(n * later.ask);
  const roll = bill - Math.sign(cash) * near(Math.abs(cash) * g);
  const pay = near(near(n * k) * g);
  return (s.answer[3]?.text ?? '').startsWith(`**(d) Advice: ${roll < pay ? 'extend the contract' : 'use the contract and pay today'}.**`)
    && agrees(s, { cash: Math.abs(cash), bill, roll, pay, gap: Math.abs(pay - roll) });
}

export const shipUnit = unitsFor('R19')(2, 'The ship is late', 'Extension of a forward purchase against payment on the old date with a loan: cash today, new rate, cost on the new date, and advice', { build: patient(build, 800), verify });
