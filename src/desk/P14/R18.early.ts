/** R18.d2: a receipt in foreign money. A discount for payment today, a forward sale and cover in the money market, all in rupees of the due date, and the largest discount that is still fair. */
import { coverOfReceipt, grown } from '@/engine/markets/exposure';
import { roundTo } from '@/engine/math/round';
import { SIMPLE, WORDS, dec, drawQuote, fc, monthsText, moved, neat, pickCcy, pickHouse, plain, r4, rateTable, stepOf } from '@/generators/R/R18.shared';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { printedQuote } from './R18.kit';
import { amount, grab, near, patient, plainCheck } from './V01.kit';
import { agrees, inr, step, unitsFor } from './kit';

type Way = 'early' | 'forward' | 'money';
const NAMES: Record<Way, string> = { early: 'payment today with the discount', forward: 'the forward sale', money: 'the money market' };

function build(rng: Rng): DeskSheet | null {
  const [h, c, m] = [pickHouse(rng), pickCcy(rng), rng.pick([3, 4, 6])];
  const loan = rng.int(9, 13);
  const abroad = rng.int(4, 7);
  const d = rng.pick([1, 1.5, 2, 2.5, 3]);
  if (!neat(loan, m) || !neat(abroad, m)) return null;
  const spot = drawQuote(rng, c);
  const fwd = moved(spot, stepOf(spot.bid, ((loan - abroad + rng.int(-22, 22) / 10) * m) / 12), 0.0125);
  const n = near(rng.int(15, 80) * 6000 * grown(abroad, m));
  const sum = {
    early: near(near(n * (1 - d / 100) * spot.bid) * grown(loan, m)),
    forward: near(n * fwd.bid),
    money: near(near(near(n / grown(abroad, m)) * spot.bid) * grown(loan, m)),
  };
  const order = (Object.keys(sum) as Way[]).sort((a, b) => sum[b] - sum[a]) as [Way, Way, Way];
  const [a, b, z] = order.map((k) => sum[k]) as [number, number, number];
  if (a - b < a * 0.0015 || b - z < a * 0.0015) return null;
  const other = Math.max(sum.forward, sum.money);
  const most = roundTo((1 - other / (n * spot.bid * grown(loan, m))) * 100, 2);
  if (most <= 0.3 || Math.abs(most - d) < 0.12 || !Number.isInteger(roundTo(n * (1 - d / 100), 6))) return null;
  const [best, second] = order;
  const g = (r: number) => dec(grown(r, m), 4);
  const loanFx = near(n / grown(abroad, m));
  const cashEarly = near(n * (1 - d / 100) * spot.bid);
  const cashMoney = near(loanFx * spot.bid);
  return {
    prompt: {
      text: `${h.firm} has sold ${h.sells} abroad. The buyer owes ${fc(c, n)} and has ${monthsText(m)} to pay. The firm has a rupee loan at ${loan}% a year, which it can pay back in part at any time. It looks at three ways:\n- The buyer pays today and takes off a discount of ${d}%.\n- The buyer uses the credit, and the firm sells the ${c.many} forward today.\n- The buyer uses the credit, and the firm borrows ${c.many} at ${abroad}% a year today, so that the money of the buyer just pays this loan back.\n\n(a) What does each way bring, in rupees of the due date?\n(b) Which way is best? What is the largest discount, in per cent, that the firm can give without doing worse than with the better one of the other two ways?\n(c) Name two points outside these figures that may change the choice.`,
      tables: [rateTable(c, [['Spot', spot], [`${m} months forward`, fwd]])],
    },
    conventions: [
      `The quotation gives the rupees for one ${c.one}. Bid and ask are the rates of the bank.`,
      SIMPLE,
      'Whenever the firm gets rupees today, it pays back a part of its rupee loan.',
      'Round sums to the nearest unit of money and the discount to two decimal places. In the box below, a discount of 1.25% is 125 hundredths.',
    ],
    checkpoints: [
      amount('cash', 'Rupees today with the discount', cashEarly, 'The bank buys, so its bid counts.'),
      amount('early', 'Worth of this on the due date', sum.early, 'What does the firm save by paying back a part of its loan?', (own) => near((own.cash ?? 0) * grown(loan, m)), 0.0002),
      amount('forward', 'Rupees from the forward sale', sum.forward, 'Which side of the forward row applies to a firm that sells?'),
      amount('money', 'Worth of the money market way on the due date', sum.money, 'Borrow just as much as grows to the bill.', undefined, 0.0002),
      plainCheck('most', 'Largest discount, in hundredths of a per cent', near(most * 100), 'Set the worth of early money equal to the better one of the other two.', (own) => near((1 - Math.max(own.forward ?? 0, own.money ?? 0) / (n * spot.bid * grown(loan, m))) * 10000), 1),
    ].map((x) => (x.id === 'most' ? { ...x, tolerance: x.value > 101 ? 1 : 0 } : x)),
    answer: [
      {
        text: [
          '**(a) Three ways in rupees of the due date**',
          `**Payment today:** ${plain(n)} less ${d}% = ${fc(c, n * (1 - d / 100))}. At the bid: × ${r4(spot.bid)} = **${inr(cashEarly)}** today. This money pays back a part of the loan and saves ${loan}% a year: × ${g(loan)} = **${inr(sum.early)}**.`,
          `**Forward sale:** ${plain(n)} × ${r4(fwd.bid)} = **${inr(sum.forward)}**.`,
          `**Money market:** borrow ${plain(n)} ÷ ${g(abroad)} = ${fc(c, loanFx)}. Sold at the bid: ${inr(cashMoney)} today. With the interest saved: × ${g(loan)} = **${inr(sum.money)}**.`,
        ].join('\n'),
      },
      {
        text: [
          `**(b) Best is ${NAMES[best]}**, with ${inr(sum[best])}. It beats ${NAMES[second]} by ${inr(sum[best] - sum[second])}.`,
          `**Largest discount:** without a discount, payment today would be worth ${plain(n)} × ${r4(spot.bid)} × ${g(loan)} = ${inr(near(n * spot.bid * grown(loan, m)))}. The better one of the other two ways brings ${inr(other)}. So the discount may be 1 − ${plain(other)} ÷ ${plain(near(n * spot.bid * grown(loan, m)))} = **${dec(most, 2)}%** at most (${plain(near(most * 100))} hundredths). The buyer takes ${d}%, which is ${d < most ? 'less' : 'more'}.`,
        ].join('\n'),
      },
      {
        text: [
          '**(c) Outside the figures**',
          '- **Will the buyer pay?** Payment today ends this risk. After a forward sale or a loan in foreign money, a buyer who does not pay leaves the firm with a duty to deliver or to repay foreign money.',
          `- **Room for loans.** ${best === 'money' ? 'The loan in foreign money' : 'A loan in foreign money'} takes up a part of the credit line, while the discount and the forward sale free it or hardly touch it.`,
          '- **The next sale.** A discount that has been given once is asked for again.',
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Payment today: ${inr(cashEarly)} at the spot bid after the discount`),
      step(1, `Interest saved added: ${inr(sum.early)} on the due date`),
      step(1, `Forward sale at the bid: ${inr(sum.forward)}`),
      step(1, `Loan in foreign money of ${fc(c, loanFx)}, changed at the spot bid`),
      step(0.5, `Worth of the money market way: ${inr(sum.money)}`),
      step(0.5, `Choice of ${NAMES[best]}`),
      step(1, `Largest discount of ${dec(most, 2)}%`),
      step(1, 'Two points outside the figures, such as the risk that the buyer does not pay'),
    ],
    watch: [
      'Rupees of today earn or save interest until the due date. Add it before you compare.',
      'The firm sells foreign money in all three ways, so the bid counts each time.',
      'Interest saved is not the whole of the largest discount. The forward rate and the foreign loan rate have a say, too.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const t = s.prompt.text;
  const m = WORDS.indexOf((/has (\w+) months to pay/.exec(t)?.[1] ?? '') as (typeof WORDS)[number]);
  const [n, loan, d, abroad] = [/buyer owes \D*([\d,]*\d)/, /rupee loan at (\d+)%/, /discount of ([\d.]+)%/, /borrows [A-Za-z ]+ at (\d+)%/].map((re) => grab(s, re)) as [number, number, number, number];
  const [spot, fwd] = [printedQuote(s, 'Spot').bid, printedQuote(s, `${m} months forward`).bid];
  const keep = 1 + (loan * m) / 1200;
  const cash = near((n * (100 - d) * spot) / 100);
  const w: Record<Way, number> = { early: near(cash * keep), forward: near(n * fwd), money: near(coverOfReceipt({ amount: n, bid: spot, borrowAt: abroad, placeAt: loan, months: m }).proceeds) };
  const top = (Object.keys(w) as Way[]).reduce((a, b) => (w[b] > w[a] ? b : a));
  return (s.answer[1]?.text ?? '').startsWith(`**(b) Best is ${NAMES[top]}**`)
    && agrees(s, { cash, early: w.early, forward: w.forward, money: w.money, most: near((1 - Math.max(w.forward, w.money) / (n * spot * keep)) * 10000) });
}

export const earlyUnit = unitsFor('R18')(2, 'Money today with a discount, or cover until the due date?', 'Discount for early payment, forward sale and money market cover of a receipt, compared in rupees of the due date, and the largest fair discount', { build: patient(build, 800), verify });
