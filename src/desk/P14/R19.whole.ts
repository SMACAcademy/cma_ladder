/** R19.d1: a whole question. An exporter’s forward sale in three parts: one delivered early, one cancelled, one extended, with the cash of each date and advice on the early money. */
import { cancelled, earlyDelivery, extended } from '@/engine/markets/forwardContracts';
import { NO_CHARGES, SIMPLE, ahead, base, dec, drift, drawDeal, fc, plain, r4, rateTable, rs4, s4, stepOf, type Quote } from '@/generators/R/R19.shared';
import { roundTo } from '@/engine/math/round';
import type { Rng } from '@/generators/rng';
import { wholeQuestion } from '../desk';
import type { DeskSheet } from '../types';
import { printedQuote } from './R18.kit';
import { amount, grab, near, patient } from './V01.kit';
import { agrees, inr, step, unitsFor } from './kit';

const LEFT = 2;
const plus = (x: number) => `${x < 0 ? '−' : '+'}${plain(Math.abs(near(x)))}`;

function build(rng: Rng): DeskSheet | null {
  const d = { ...drawDeal(rng, 1, 4), sells: true };
  const { c, contract: k } = d;
  const [a, b, e] = [rng.int(5, 20) * 10_000, rng.int(2, 8) * 10_000, rng.int(3, 12) * 10_000];
  const n = a + b + e;
  const [rate, loan] = [rng.pick([8, 9, 10]), rng.int(6, 14)];
  const rest = ahead(d.spot, rng.int(20, 80) / 10, LEFT);
  const by = stepOf(d.spot.bid, (rng.pick([-1, 1]) * rng.int(8, 30)) / 10);
  const june: Quote = { bid: roundTo(d.spot.bid + by, 4), ask: roundTo(d.spot.ask + by, 4) };
  const august = ahead(june, drift(rng, 20, 60), LEFT);
  const x = earlyDelivery({ sells: true, contract: k, spot: d.spot, rest, ratePct: rate, months: LEFT });
  const [swap, laid] = [near(a * x.swap), near(a * x.outlay)];
  const interest = near((laid * rate * LEFT) / 1200);
  const early = near(a * k) - swap - interest;
  const closed = near(b * cancelled(true, k, june));
  const roll = extended({ sells: true, contract: k, spot: june, next: august });
  const moved = near(e * roll.difference);
  const later = near(e * roll.rate);
  const all = early + closed + moved + later;
  // Advice on 30 April: rupees today against the contract rate on 30 June.
  const saved = near((early * loan * LEFT) / 1200);
  const gap = early + saved - near(a * k);
  if (x.swap < 0.05 || Math.abs(interest) < 1000 || Math.abs(roll.difference) < 0.25 || Math.abs(gap) < 0.0015 * a * k) return null;
  const good = gap > 0;
  const gain = roll.difference > 0;
  const word = (v: number) => (v > 0 ? 'gets' : 'pays');
  return {
    prompt: {
      text: `In January, ${d.h.firm} sold ${fc(c, n)} forward to its bank for 30 June, at ${rs4(k)} per ${base(c)}. The money was to come from three buyers of its ${d.h.sells}.\n- Buyer A pays ${fc(c, a)} on 30 April already.\n- Buyer B, who owed ${fc(c, b)}, fails in June and will pay nothing.\n- Buyer C, who owes ${fc(c, e)}, says in June that the money will come on 31 August.\n\nOn 30 April the firm delivers the money of A under the contract. On 30 June it cancels the part of B and extends the part of C to 31 August.\n\n(a) How many rupees does the firm get on 30 April? Show the swap of the bank and the interest on its outlay or inflow.\n(b) What is settled on 30 June for B and for C, and what does the firm get on 31 August?\n(c) Draw up the cash of the firm for the three dates. How many rupees does it get in all?\n(d) Look back at 30 April. The firm could have kept the money of A on its foreign currency account, without interest, and delivered it on 30 June. With rupees it pays back a loan at ${loan}% a year. Was early delivery wise? Which general rule follows?`,
      tables: [rateTable(c, [['30 April: spot', d.spot], ['30 April: 2 months forward', rest], ['30 June: spot', june], ['30 June: 2 months forward', august]])],
    },
    conventions: [
      `The quotation gives the rupees for one ${c.one}. The bank deals with the firm at these rates, and makes its own swap at them as well: it sells at the bid and buys at the ask.`,
      `For early delivery the firm bears the loss of the swap and interest at ${rate}% a year on the outlay of the bank. If the bank has money in hand instead, the interest goes to the firm.`,
      `${SIMPLE} From 30 April to 30 June, and from 30 June to 31 August, count two months.`,
      `All three sales were agreed before the contract was made, so gains as well as losses are settled on the day of the order. The extension on the due date is the rollover that the rules allow (as at December 2026). ${NO_CHARGES} Round each sum to the nearest rupee.`,
    ],
    checkpoints: [
      amount('swap', 'Loss of the bank’s swap for part A', swap, 'What does the bank do with the money today, and what does it need for 30 June?'),
      amount('early', 'Rupees that the firm gets on 30 April', early, 'Begin with the contract rate. Which two items change it?', (own) => near(a * k) - (own.swap ?? 0) - interest, 0.0001),
      amount('closed', `Part B: rupees ${closed > 0 ? 'got' : 'paid'} on 30 June`, Math.abs(closed), 'The firm had sold. At which side does it close?'),
      amount('moved', `Part C: rupees ${moved > 0 ? 'got' : 'paid'} on 30 June`, Math.abs(moved), 'An extension begins with a cancellation.', (own) => near(((own.closed ?? 0) / b) * e), 0.0005),
      amount('later', 'Part C: rupees got on 31 August', later, 'In the new contract the firm sells again.'),
      amount('all', 'Rupees got in all', all, 'Add up the three dates, with the right signs.', (own) => (own.early ?? 0) + (closed > 0 ? 1 : -1) * ((own.closed ?? 0) + (own.moved ?? 0)) + (own.later ?? 0), 0.0001),
    ],
    answer: [
      {
        text: [
          '**(a) 30 April: early delivery of part A**',
          `Contract: ${plain(a)} × ${r4(k)} = ${inr(near(a * k))}`,
          `Swap: the bank sells the ${c.many} today at ${r4(d.spot.bid)} and buys them back for 30 June at ${r4(rest.ask)}. Loss: ${plain(a)} × ${r4(x.swap)} = **${inr(swap)}**`,
          `${laid > 0 ? 'Outlay' : 'Inflow'}: ${plain(a)} × (${r4(k)} − ${r4(d.spot.bid)}) = ${laid < 0 ? '−' : ''}${inr(Math.abs(laid))}. Interest: × ${rate}% × 2/12 = ${inr(Math.abs(interest))}, ${interest > 0 ? 'charged to the firm' : 'in favour of the firm'}`,
          `The firm gets ${inr(near(a * k))} − ${inr(swap)} ${interest > 0 ? '−' : '+'} ${inr(Math.abs(interest))} = **${inr(early)}**.`,
        ].join('\n'),
      },
      {
        text: [
          '**(b) 30 June and 31 August**',
          `The firm had sold, so it buys back at the spot ask of ${r4(june.ask)}. For each ${c.one}: ${r4(k)} − ${r4(june.ask)} = ${s4(roll.difference)}, a ${gain ? 'gain' : 'loss'}.`,
          `**Part B, cancelled:** ${plain(b)} × ${r4(Math.abs(roll.difference))}: the firm ${word(closed)} **${inr(Math.abs(closed))}**.`,
          `**Part C, extended:** the old contract is closed in the same way. ${plain(e)} × ${r4(Math.abs(roll.difference))}: the firm ${word(moved)} **${inr(Math.abs(moved))}**. A new contract is made at the forward bid of ${r4(august.bid)}. On 31 August it brings ${plain(e)} × ${r4(august.bid)} = **${inr(later)}**.`,
        ].join('\n'),
      },
      {
        text: '**(c) Cash of the firm**',
        tables: [{
          caption: '₹, + got, − paid',
          head: ['Date', 'Part A', 'Part B', 'Part C', 'Together'],
          rows: [
            ['30 April', plus(early), '—', '—', plus(early)],
            ['30 June', '—', plus(closed), plus(moved), plus(closed + moved)],
            ['31 August', '—', '—', plus(later), plus(later)],
            ['**In all**', `**${plus(early)}**`, `**${plus(closed)}**`, `**${plus(moved + later)}**`, `**${plain(all)}**`],
          ],
        }],
      },
      { text: `Part C brings ${plain(e)} × ${dec(roll.all, 4)} in both steps together. This lies near the old rate of ${r4(k)}: the extension has kept the cover alive.` },
      {
        text: [
          `**(d) Early delivery was ${good ? 'wise' : 'not wise'}.**`,
          `With early delivery: ${inr(early)} on 30 April. The loan paid back saves ${inr(early)} × ${loan}% × 2/12 = ${inr(saved)} until 30 June. Together ${inr(early + saved)}.`,
          `With delivery on 30 June: ${inr(near(a * k))}. So early delivery was ${good ? 'better' : 'worse'} by ${inr(Math.abs(gap))}.`,
          `**Rule:** early delivery pays if the interest that rupees save is higher than what the swap costs. The swap costs the forward premium and the spread. Here it took ${dec((x.swap / d.spot.bid) * 600, 2)}% a year, against a loan at ${loan}%.`,
          'Before it decides, the firm should also ask whether its bank agrees at all, since the bank need not accept an earlier day, and which charges come on top.',
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Swap from spot bid to forward ask, with a loss of ${inr(swap)}`),
      step(1, `Interest of ${inr(Math.abs(interest))} on the ${laid > 0 ? 'outlay' : 'inflow'}, and ${inr(early)} on 30 April`),
      step(1, `Part B closed at the spot ask: ${inr(Math.abs(closed))} ${closed > 0 ? 'got' : 'paid'}`),
      step(1, `Part C closed in the same way: ${inr(Math.abs(moved))} ${moved > 0 ? 'got' : 'paid'}`),
      step(1, `New contract for part C at the forward bid: ${inr(later)}`),
      step(1, `Cash by date, ${inr(all)} in all`),
      step(1, `Early delivery judged ${good ? 'wise' : 'not wise'} by a comparison on 30 June, and the rule behind it`),
    ],
    watch: [
      'Give each part of the contract its own order, and its own line in the table.',
      'Whoever has sold closes at the ask and makes the new contract at the bid.',
      'The outlay itself comes back to the bank. Only its interest is charged.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [k, a, b, e, loan] = [/30 June, at ₹ ([\d.]+\d) per/, /Buyer A pays \D*([\d,]*\d)/, /Buyer B, who owed \D*([\d,]*\d)/, /Buyer C, who owes \D*([\d,]*\d)/, /loan at (\d+)% a year/].map((re) => grab(s, re)) as [number, number, number, number, number];
  const rate = Number(/interest at (\d+)% a year on the outlay/.exec(s.conventions[1] ?? '')?.[1]);
  const [s1, f1, s2, f2] = ['30 April: spot', '30 April: 2 months forward', '30 June: spot', '30 June: 2 months forward'].map((l) => printedQuote(s, l)) as [Quote, Quote, Quote, Quote];
  // Part A as a spot deal with a cancellation, less interest on what the bank lays out for two months.
  const swap = near(a * (f1.ask - s1.bid));
  const early = near(a * k) - swap - near((near(a * (k - s1.bid)) * rate * 2) / 1200);
  const [closed, moved, later] = [near(b * (k - s2.ask)), near(e * (k - s2.ask)), near(e * f2.bid)];
  const good = early + near((early * loan * 2) / 1200) > near(a * k);
  return (s.answer[4]?.text ?? '').startsWith(`**(d) Early delivery was ${good ? 'wise' : 'not wise'}.**`)
    && agrees(s, { swap, early, closed: Math.abs(closed), moved: Math.abs(moved), later, all: early + closed + moved + later });
}

export const wholeUnit = wholeQuestion(unitsFor('R19')(1, 'Three buyers, one forward contract', 'Early delivery with swap and interest, cancellation, and extension of the parts of one contract, with the cash of each date and a judgement on the early money', { build: patient(build, 800), verify }));
