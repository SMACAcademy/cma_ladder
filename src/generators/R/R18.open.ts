/** R18 figure templates on the open position and the ways inside the firm: gain or loss, margins, price clauses, leading and lagging, netting and matching (c1 to c5). */
import { evenDiscount, grown, netting, openResult, sharedRate } from '@/engine/markets/exposure';
import { roundTo } from '@/engine/math/round';
import { table } from '@/content/rich';
import type { McqQuestion } from '@/content/types';
import type { Template } from '../api';
import type { Rng } from '../rng';
import {
  EUR, GBP, PERCENT, an, RATE4, RUPEE, RUPEES, SAYS, SIMPLE, USD, WORDS, computedTextTemplate, dec, drawQuote, err, evenly, fc, figureTemplate, fineTemplate, grab, inr, keyed, monthsText, near, neat, outcome, patiently, percents, pickCcy, pickHouse, placeOf, plain, r4,
  rateIn, rateTable, rowsOf, rs4, spread, stepOf, moved, tied, twoMarks, type Ccy, type House,
} from './R18.shared';

const money = '(?:US \\$|A \\$|S \\$|€|£|CHF)';
/** The first sum in foreign money after these words. */
const fcAfter = (q: McqQuestion, words: string): number => grab(q, new RegExp(`${words} ${money} ([\\d,]*\\d)`));
/** A sum of which quarters of a per cent are whole. */
const amountOf = (rng: Rng, from = 20, to = 120): number => rng.int(from, to) * 4000;
const mids = (rng: Rng, c: Ccy): number => roundTo(rng.int(c.mid[0] * 4, c.mid[1] * 4) / 4, 2);

// ---------------------------------------------------------------- c1

const openSum = figureTemplate({
  id: 'R18.open-sum-of-a-firm',
  conceptId: 'c1',
  difficulty: 'medium',
  format: { dp: 0, text: (n) => `US $ ${plain(n)}`, roundingNote: 'Sums are rounded to the nearest dollar.' },
  build: patiently((rng) => {
    const h = pickHouse(rng);
    const k = (a: number, b: number) => rng.int(a, b) * 5000;
    const [bill, order, rupee, sold, owed] = [k(30, 80), k(10, 30), k(8, 28), k(6, 24), k(6, 24)];
    const answer = bill + order - sold - owed;
    if (answer < 50_000 || new Set([order, rupee, sold, owed]).size < 4 || rupee === sold + owed) return null;
    return {
      text: `${h.firm}, which exports ${h.sells}, looks at the dealings that will be paid for in June. How large is its open position in US dollars?`,
      tables: [table(['Dealing', 'Sum'], [
        ['Goods delivered to buyers in Dallas, billed in dollars', fc(USD, bill)],
        ['Firm order from Chicago at a fixed price in dollars, to be delivered in May', fc(USD, order)],
        ['Goods delivered to Boston, billed in rupees at a fixed sum', `rupees worth ${fc(USD, rupee)} today`],
        ['Dollars sold forward to the bank for June', fc(USD, sold)],
        ['Bill of a supplier in dollars, due in June', fc(USD, owed)],
      ])],
      conventions: ['A firm order counts from the day on which its price in foreign money is fixed.'],
      hints: ['Which of the lines bring or take dollars at a rate that is not known yet?'],
      working: [
        { title: 'Dollars to come', text: `${plain(bill)} + ${plain(order)} = ${plain(bill + order)}` },
        { title: 'Already closed', text: `Sold forward ${plain(sold)}, needed for the supplier ${plain(owed)}` },
        { title: 'Open', text: `${plain(bill + order)} − ${plain(sold)} − ${plain(owed)} = ${fc(USD, answer)}` },
      ],
      explanation: 'The order is exposed since the price was fixed, long before there is a bill. The bill in rupees brings a known sum of rupees, so the doubt lies with the buyer.',
      answer,
      errors: keyed(rng, [
        err(answer - order, 'Left the firm order out.', 'Its price in dollars is fixed, so its worth in rupees already moves with the rate.'),
        err(answer + rupee, 'Counted the bill in rupees.', 'The firm gets a fixed sum of rupees, whatever the dollar does.'),
        err(answer + owed, 'Overlooked the supplier’s bill.', 'Dollars that come in can pay it, so this part needs no exchange.'),
        err(answer + sold, 'Overlooked the forward sale.', 'The rate for these dollars is fixed already.'),
        err(answer + 2 * owed, 'Added the bill to be paid.', 'Money to come and money to be paid in the same currency offset each other.'),
      ], 4),
    };
  }),
  check(q) { const [a, b, , d, e] = rowsOf(q).map((r) => Number(/([\d,]+)(?!.*\d)/.exec(r[1] as string)?.[1]?.replace(/,/g, ''))) as [number, number, number, number, number]; return a + b - d - e; },
});

// ---------------------------------------------------------------- c2

const openPosition = computedTextTemplate({
  id: 'R18.gain-or-loss-of-an-open-bill',
  conceptId: 'c2',
  difficulty: 'easy',
  build: patiently((rng) => {
    const [h, c, sells] = [pickHouse(rng), pickCcy(rng), rng.bool()];
    const n = amountOf(rng, 10, 90);
    const old = mids(rng, c);
    const now = roundTo(old + rng.pick([-1, 1]) * rng.int(3, 16) * 0.25, 2);
    const forward = roundTo(old + (now - old) * rng.pick([0.4, -0.4]), 2);
    const x = openResult(sells ? n : -n, old, now);
    const wrong = (now - forward) * n;
    if (near(Math.abs(wrong)) === near(Math.abs(x)) || Math.abs(wrong) < 1) return null;
    const m = rng.pick([2, 3, 4]);
    return {
      text: sells
        ? `${h.firm} billed ${h.sells} at ${fc(c, n)} to a buyer in ${placeOf(rng, c)}, with ${monthsText(m)} of credit. On the day of the bill ${an(c)} cost ₹ ${dec(old)}. The bank then offered ₹ ${dec(forward)} for delivery in ${monthsText(m)}, but the firm did nothing. When the money came, ${an(c)} cost ₹ ${dec(now)}. What did the wait bring, measured against the day of the bill?`
        : `${h.firm} bought ${h.buys} for ${fc(c, n)} from a seller in ${placeOf(rng, c)}, with ${monthsText(m)} of credit. On the day of the bill ${an(c)} cost ₹ ${dec(old)}. The bank then offered ₹ ${dec(forward)} for delivery in ${monthsText(m)}, but the firm did nothing. When it paid, ${an(c)} cost ₹ ${dec(now)}. What did the wait bring, measured against the day of the bill?`,
      conventions: ['Buying and selling rates are taken as equal here. Leave interest out.'],
      hints: [`Is a dearer ${c.one} good or bad for a firm that ${sells ? 'gets' : 'has to pay'} ${c.many}?`],
      working: [
        { title: 'Move of the rate', text: `${dec(now)} − ${dec(old)} = ${now > old ? '' : '−'}${dec(Math.abs(now - old))} for each ${c.one}` },
        { title: 'On the whole sum', text: `${plain(n)} × ${dec(Math.abs(now - old))} = ${inr(Math.abs(x))}` },
        { title: 'For whom', text: `The firm ${sells ? 'gets' : 'pays'} ${c.many}, and each is worth ${now > old ? 'more' : 'less'} now: ${outcome(x).toLowerCase()}` },
      ],
      explanation: `${sells ? 'Whoever is to receive foreign money gains when it rises' : 'Whoever has to pay foreign money loses when it rises'}, and the other way round. The forward rate that was not taken plays no part when the bill day is the measure.`,
      correct: outcome(x),
      errors: keyedText(rng, [
        err(outcome(-x), 'Turned the direction round.', `The ${c.one} has ${now > old ? 'risen' : 'fallen'}, and the firm has to ${sells ? 'sell' : 'buy'} it.`),
        err(outcome(sells ? wrong : -wrong), 'Measured against the forward rate.', 'The question compares with the day of the bill.'),
        err(outcome(sells ? -wrong : wrong), 'Measured against the forward rate, and turned the direction round.', 'The question compares with the day of the bill.'),
      ]),
    };
  }),
  check(q) {
    const t = q.prompt.text;
    const [n, old, now] = [fcAfter(q, '(?:at|for)'), grab(q, /day of the bill an? [\w ]+? cost ₹ ([\d.]+\d)/), grab(q, /(?:money came|it paid), an? [\w ]+? cost ₹ ([\d.]+\d)/)];
    return outcome((t.includes(' billed ') ? 1 : -1) * n * (now - old));
  },
});
/** The first of the slips is the main one, or the second one. */
function keyedText<T extends { value: string; mistake: string; why: string }>(rng: Rng, es: readonly T[]) {
  const k = rng.int(0, 1);
  return es.map((e, i) => ({ value: e.value, mistake: e.mistake, why: e.why, ...(i === k ? { key: true as const } : {}) }));
}

const marginRate = fineTemplate({
  id: 'R18.rate-that-halves-the-profit',
  conceptId: 'c2',
  difficulty: 'complex',
  apart: 0.25,
  format: RATE4('US $'),
  build: patiently((rng) => {
    const h = pickHouse(rng);
    const n = rng.int(10, 60) * 10_000;
    const rate = mids(rng, USD);
    const margin = rng.pick([8, 10, 12, 15, 20]);
    const part = rng.pick([20, 25, 30]);
    const fcCost = (n * part) / 100;
    // Profit is `margin` % of the sales; dollars that stay are n - fcCost.
    const profit = (n * rate * margin) / 100;
    const answer = rate - profit / 2 / (n - fcCost);
    if (tied(answer, 4)) return null;
    const cost = near(n * rate - profit - fcCost * rate);
    return {
      text: `${h.firm} has sold ${h.sells} for ${fc(USD, n)}, to be paid in three months. It must pay ${fc(USD, fcCost)} for materials on the same day, and ${inr(cost)} for all other costs. At today’s rate of ${rs4(rate)} per US $ the order would bring a profit of ${inr(near(profit))}. At which rate in three months would only half of this profit be left?`,
      conventions: ['Buying and selling rates are taken as equal here.'],
      hints: ['How many dollars are open after the materials are paid?', 'What may each of these dollars lose?'],
      working: [
        { title: 'Open dollars', text: `${plain(n)} − ${plain(fcCost)} = ${plain(n - fcCost)}` },
        { title: 'Loss for each of them', text: `${inr(near(profit / 2))} ÷ ${plain(n - fcCost)} = ₹ ${dec(profit / 2 / (n - fcCost), 4)}` },
        { title: 'Rate', text: `${r4(rate)} − ${dec(profit / 2 / (n - fcCost), 4)} = ${r4(answer)}` },
      ],
      explanation: `A fall of the dollar by ${dec((1 - answer / rate) * 100, 1)}% takes half of the profit. The thinner the margin, the smaller the move that is enough for this.`,
      answer,
      errors: keyed(rng, [
        err(rate - profit / 2 / n, 'Spread the loss over all dollars of the sale.', 'A part of them pays for materials. A lower rate makes these cheaper too.'),
        err(rate - profit / (n - fcCost), 'Took the whole profit away.', 'This is the rate at which nothing is left.'),
        err(rate * (1 - margin / 200), 'Lowered the rate by half of the margin in per cent.', 'This would hold if no cost were in dollars.'),
        err(rate + profit / 2 / (n - fcCost), 'Moved the rate the wrong way.', 'The firm receives more dollars than it pays, so a dearer dollar helps it.'),
        err(rate - profit / n, 'Took the whole profit away, over all dollars.', 'Half of the profit shall be left, and only the open dollars count.'),
      ], 2),
    };
  }),
  check(q) {
    const [n, m, cost, profit] = [fcAfter(q, 'for'), fcAfter(q, 'must pay'), grab(q, /and ₹ ([\d,]+\d) for all/), grab(q, /profit of ₹ ([\d,]+\d)/)];
    return (profit / 2 + cost) / (n - m);
  },
});

// ---------------------------------------------------------------- c3

const splitBill = figureTemplate({
  id: 'R18.bill-in-two-currencies',
  conceptId: 'c3',
  difficulty: 'easy',
  format: RUPEES,
  build: patiently((rng) => {
    const [h, c] = [pickHouse(rng), rng.pick([USD, EUR, GBP])];
    const n = amountOf(rng, 20, 90);
    const part = rng.pick([40, 50, 60, 70]);
    const old = mids(rng, c);
    const now = roundTo(old + rng.pick([-1, 1]) * rng.int(8, 24) * 0.25, 2);
    const fixed = (n * part * old) / 100;
    const answer = fixed + (n * (100 - part) * now) / 100;
    return {
      text: `${h.firm} sells ${h.sells} worth ${fc(c, n)} to a buyer in ${placeOf(rng, c)}. They agree to share the risk: ${part}% of the price is billed in rupees at the rate of the day of the deal, ₹ ${dec(old)} per ${c.sign}, and the rest in ${c.many}. On the day of payment the rate is ₹ ${dec(now)}. How many rupees does the firm get in all?`,
      conventions: ['Buying and selling rates are taken as equal here.'],
      hints: ['One part no longer moves with the rate.'],
      working: [
        { title: 'Part in rupees', text: `${plain((n * part) / 100)} × ${dec(old)} = ${inr(fixed)}` },
        { title: `Part in ${c.many}`, text: `${plain((n * (100 - part)) / 100)} × ${dec(now)} = ${inr(answer - fixed)}` },
        { title: 'Together', text: inr(answer) },
      ],
      explanation: `The firm carries the risk of ${100 - part}% of the price, and the buyer that of ${part}%. Neither side has got rid of all of it.`,
      answer,
      errors: keyed(rng, [
        err((n * part * now) / 100 + (n * (100 - part) * old) / 100, 'Exchanged the two parts.', `The ${part}% in rupees were fixed at the old rate.`),
        err(n * now, 'Took the new rate for the whole price.', 'The part in rupees was fixed on the day of the deal.'),
        err(n * old, 'Took the old rate for the whole price.', `The part in ${c.many} is changed at the rate of the day of payment.`),
        err((n * (old + now)) / 2, 'Took the average of both rates.', `The parts are ${part}% and ${100 - part}%.`),
      ], 2),
    };
  }),
  check: (q) => { const [part] = percents(q) as [number]; return (fcAfter(q, 'worth') * (part * grab(q, /deal, ₹ ([\d.]+\d)/) + (100 - part) * grab(q, /the rate is ₹ ([\d.]+\d)/))) / 100; },
});

const clause = figureTemplate({
  id: 'R18.price-clause-with-a-band',
  conceptId: 'c3',
  difficulty: 'complex',
  format: RUPEES,
  build: patiently((rng) => {
    const h = pickHouse(rng);
    const n = rng.int(10, 60) * 10_000;
    const baseRate = rng.int(88, 97);
    const band = rng.pick([2, 3, 4]);
    const share = rng.pick([40, 50, 60]);
    const up = rng.bool();
    const far = band + rng.pick([2, 3, 4, 5]);
    const now = roundTo(baseRate * (1 + (up ? far : -far) / 100), 2);
    const edge = roundTo(baseRate * (1 + (up ? band : -band) / 100), 4);
    const rate = sharedRate({ base: baseRate, now, bandPct: band, sellerPct: share });
    const answer = near(n * rate);
    const change = up ? 'above' : 'below';
    return {
      text: `${h.firm} sells ${h.sells} for ${fc(USD, n)} and will bring the dollars home at the rate of the day. The contract names a basic rate of ₹ ${dec(baseRate)} per US $ and has a clause: “Moves of up to ${band}% from the basic rate are borne by the seller. Of any gain or loss in rupees beyond this, the seller bears ${share}% and the buyer the rest. The settlement is made in rupees.” On the day of payment the rate is ₹ ${dec(now)}. How many rupees does the seller have after the settlement?`,
      conventions: [RUPEE],
      hints: [`Where does the band end ${change} the basic rate?`],
      working: [
        { title: 'End of the band', text: `${dec(baseRate)} × ${dec(1 + (up ? band : -band) / 100)} = ₹ ${dec(edge, 4)}` },
        { title: 'Beyond it', text: `₹ ${dec(now)} lies ₹ ${dec(Math.abs(now - edge), 4)} ${change} it. The seller bears ${share}%: ₹ ${dec((Math.abs(now - edge) * share) / 100, 4)}` },
        { title: 'Rate for the seller', text: `${dec(edge, 4)} ${up ? '+' : '−'} ${dec((Math.abs(now - edge) * share) / 100, 4)} = ₹ ${dec(rate, 4)}` },
        { title: 'Rupees', text: `${plain(n)} × ${dec(rate, 4)} = ${inr(answer)}` },
      ],
      explanation: up
        ? `The dollars alone bring ${inr(near(n * now))}. The seller hands ${inr(near(n * now) - answer)} of this to the buyer.`
        : `The dollars alone bring ${inr(near(n * now))}. The buyer adds ${inr(answer - near(n * now))}.`,
      answer,
      errors: keyed(rng, [
        err(n * (baseRate + ((now - baseRate) * share) / 100), 'Shared the whole move.', `The first ${band}% belong to the seller alone.`),
        err(n * now, 'Left the clause out.', `The rate has left the band of ${band}%, so the buyer takes a part.`),
        err(n * (edge + ((now - edge) * (100 - share)) / 100), 'Exchanged the shares of seller and buyer.', `The seller bears ${share}% of the part beyond the band.`),
        err(n * edge, 'Gave the buyer all of the move beyond the band.', `The seller bears ${share}% of it.`),
        err(n * baseRate, 'Took the basic rate.', 'It is only the measure from which the band is reckoned.'),
      ], 3),
    };
  }),
  check(q) {
    const [band, share] = [grab(q, /up to (\d+)%/), grab(q, /bears (\d+)%/)];
    const [n, b, now] = [fcAfter(q, 'for'), grab(q, /basic rate of ₹ ([\d.]+\d)/), grab(q, /the rate is ₹ ([\d.]+\d)/)];
    const edge = (b * (100 + (now > b ? band : -band))) / 100;
    return near((n * (100 * edge + share * (now - edge))) / 100);
  },
});

// ---------------------------------------------------------------- c4

const TERMS = [2, 3, 4, 6] as const;
const payNow = fineTemplate({
  id: 'R18.cost-of-paying-early',
  conceptId: 'c4',
  difficulty: 'easy',
  format: RUPEES,
  apart: 400,
  build: patiently((rng) => {
    const [h, c, m] = [pickHouse(rng), pickCcy(rng), rng.pick(TERMS)];
    const [q, n, r] = [drawQuote(rng, c), amountOf(rng, 20, 90), rng.pick([8, 9, 10, 11, 12])];
    const answer = near(n * q.ask * grown(r, m));
    return {
      text: `${h.firm} owes ${fc(c, n)} for ${h.buys}, payable in ${monthsText(m)}. It fears that the ${c.one} will rise and leads the payment: it buys the ${c.many} today and pays at once, with rupees borrowed at ${r}% a year. What does the bill cost in rupees of the due date?`,
      tables: [rateTable(c, [['Spot', q]])],
      conventions: [SAYS(c), SIMPLE, 'The seller gives no discount. ' + RUPEE],
      hints: ['Which of the two rates does the bank ask for?', 'How long are the rupees borrowed?'],
      working: [
        { title: 'Rupees today', text: `${plain(n)} × ${r4(q.ask)} = ${inr(n * q.ask)}` },
        { title: `Interest for ${monthsText(m)}`, text: `${inr(n * q.ask)} × ${r}% × ${m}/12 = ${inr(near((n * q.ask * r * m) / 1200))}` },
        { title: 'Cost on the due date', text: inr(answer) },
      ],
      explanation: `Leading takes the doubt away, but it is not free: the firm gives up ${monthsText(m)} of credit. Compare with the forward rate before you lead.`,
      answer,
      errors: keyed(rng, [
        err(n * q.ask, 'Left the interest out.', 'The rupees are borrowed until the due date.'),
        err(n * q.bid * grown(r, m), 'Took the bid.', `The bank sells ${c.many} at its ask.`),
        err(n * q.ask * (1 + r / 100), 'Took the interest of a whole year.', `The rupees are borrowed for ${monthsText(m)}.`),
        err(n * q.ask * (2 - grown(r, m)), 'Took the interest off.', 'Borrowed money costs interest.'),
      ], 2),
    };
  }),
  check: (q) => near(fcAfter(q, 'owes') * rateIn(q, 'Spot').ask * (1 + (percents(q)[0] as number) * monthsOf(q, /payable in (\w+) month/) / 1200)),
});
const monthsOf = (q: McqQuestion, re: RegExp): number => WORDS.indexOf(re.exec(q.prompt.text)?.[1] as (typeof WORDS)[number]);

const leadOrLag = computedTextTemplate({
  id: 'R18.lead-or-lag',
  conceptId: 'c4',
  difficulty: 'medium',
  build: patiently((rng) => {
    const [h, c, sells, up] = [pickHouse(rng), pickCcy(rng), rng.bool(), rng.bool()];
    // Whoever receives a rising currency waits; whoever pays it hurries.
    const wait = sells === up;
    const act = (w: boolean, pays: boolean) => (pays ? (w ? 'Lag: pay as late as the seller allows' : 'Lead: pay before the due date') : (w ? 'Lag: let the buyer pay later' : 'Lead: ask the buyer to pay sooner'));
    return {
      text: `${h.firm} ${sells ? `has sold ${h.sells} to ${placeOf(rng, c)} and will get ${fc(c, amountOf(rng, 10, 90))}` : `has bought ${h.buys} in ${placeOf(rng, c)} and must pay ${fc(c, amountOf(rng, 10, 90))}`}. It has no forward contract. Its treasurer is sure that the ${up ? c.one : 'rupee'} will rise against the ${up ? 'rupee' : c.one} by more than interest and the forward rate make up for. What fits this view, and what is it called?`,
      conventions: ['The other side agrees to a change of the date, and the law allows it.'],
      hints: [`If the ${up ? c.one : 'rupee'} rises, is ${an(c)} worth more or fewer rupees later?`],
      working: [
        { title: 'The view', text: `One ${c.one} will be worth ${up ? 'more' : 'fewer'} rupees later.` },
        { title: 'The firm', text: `It ${sells ? 'gets' : 'pays'} ${c.many}, so ${wait ? 'a later' : 'an earlier'} date is better.` },
      ],
      explanation: `Leading means settling sooner, lagging means settling later. What helps one side costs the other one, so inside a group nothing is gained by it as a whole, unless tax or interest differ. And if the view is wrong, the ${wait ? 'wait' : 'hurry'} costs money.`,
      correct: act(wait, !sells),
      errors: [
        err(act(!wait, !sells), 'Turned the view round.', `The ${c.one} will ${up ? 'rise' : 'fall'}, and the firm ${sells ? 'gets' : 'pays'} it.`, true),
        err(act(!wait, !sells).replace(/^\w+/, wait ? 'Lag' : 'Lead'), 'Gave the wrong act its right name.', 'Leading is sooner, lagging is later.'),
        err(act(wait, !sells).replace(/^\w+/, wait ? 'Lead' : 'Lag'), 'Exchanged the two names.', 'Leading is sooner, lagging is later.'),
      ],
    };
  }),
  check(q) {
    const t = q.prompt.text;
    const sells = t.includes('has sold');
    const wait = sells === !t.includes('that the rupee will rise');
    return sells ? (wait ? 'Lag: let the buyer pay later' : 'Lead: ask the buyer to pay sooner') : wait ? 'Lag: pay as late as the seller allows' : 'Lead: pay before the due date';
  },
});

const discountOrCredit = computedTextTemplate({
  id: 'R18.discount-now-or-credit-with-a-forward',
  conceptId: 'c4',
  difficulty: 'complex',
  build: evenly((rng, now: boolean) => {
    const [h, c, m] = [pickHouse(rng), rng.pick([USD, EUR, GBP]), rng.pick([2, 3, 4, 6])];
    const n = rng.int(10, 60) * 20_000;
    const [r, d] = [rng.pick([9, 10, 12]), rng.pick([1, 1.5, 2, 2.5])];
    const spot = drawQuote(rng, c, [0.1, 0.2]);
    const fwd = moved(spot, stepOf(spot.bid, (rng.int(8, 40) / 10 / 12) * m), 0.01);
    const plainNow = near(n * (1 - d / 100) * spot.ask);
    const early = near(plainNow * grown(r, m));
    if (!neat(r, m) || early !== near(n * (1 - d / 100) * spot.ask * grown(r, m))) return null;
    const late = near(n * fwd.ask);
    const gap = Math.abs(early - late);
    if (early < late !== now || gap < late * 0.0015) return null;
    const naive = Math.abs(plainNow - late);
    const say = (a: boolean, x: number) => `${a ? 'Pay now' : 'Pay later'}, which saves ${inr(near(x))}`;
    const noDiscount = near(n * spot.ask * grown(r, m)) - late;
    return {
      text: `${h.firm} owes ${fc(c, n)} for ${h.buys}. The seller offers a choice: pay today and take off ${d}%, or pay the full sum in ${monthsText(m)}. The firm would borrow rupees at ${r}% a year to pay today. If it waits, it buys the ${c.many} forward today. What is cheaper, and by how much on the due date?`,
      tables: [rateTable(c, [['Spot', spot], [`${m} months forward`, fwd]])],
      conventions: [SAYS(c), SIMPLE, 'Round each sum of rupees to the nearest rupee.'],
      hints: ['Bring both ways to the due date.'],
      working: [
        { title: 'Pay today', text: `${plain(n)} × ${1 - d / 100} × ${r4(spot.ask)} = ${inr(plainNow)}` },
        { title: 'With interest', text: `${inr(plainNow)} × ${dec(grown(r, m), 4)} = ${inr(early)}` },
        { title: 'Pay later', text: `${plain(n)} × ${r4(fwd.ask)} = ${inr(late)}` },
        { title: 'Difference', text: inr(gap) },
      ],
      explanation: `Both sums are certain today, so they can be compared. A discount of ${d}% has to pay for the interest of ${monthsText(m)}, less the forward premium that is saved.`,
      correct: say(now, gap),
      errors: [
        err(say(!now, gap), 'Turned the comparison round.', `Paying today costs ${inr(early)}, paying later ${inr(late)}.`, true),
        err(say(plainNow < late, naive), 'Left the interest on the borrowed rupees out.', `The sum paid today has to be carried for ${monthsText(m)}.`),
        err(say(noDiscount < 0, Math.abs(noDiscount)), 'Forgot the discount.', `Only ${100 - d}% of the bill is paid today.`),
        err(say(near(n * (1 - d / 100) * spot.bid * grown(r, m)) < near(n * fwd.bid), Math.abs(near(n * (1 - d / 100) * spot.bid * grown(r, m)) - near(n * fwd.bid))), 'Took the bid for both ways.', `The firm buys ${c.many}, so the ask counts.`),
      ],
    };
  }),
  check(q) {
    const [d, r] = percents(q) as [number, number];
    const [n, m] = [fcAfter(q, 'owes'), monthsOf(q, /full sum in (\w+) month/)];
    const now = near((n * (100 - d) * rateIn(q, 'Spot').ask * (1200 + r * m)) / 120_000);
    const late = near(n * rateIn(q, `${m} months forward`).ask);
    return `${now < late ? 'Pay now' : 'Pay later'}, which saves ${inr(Math.abs(now - late))}`;
  },
});

const largestDiscount = figureTemplate({
  id: 'R18.largest-discount-for-early-money',
  conceptId: 'c4',
  difficulty: 'complex',
  format: PERCENT,
  build: patiently((rng) => {
    const [h, c, m] = [pickHouse(rng), rng.pick([USD, EUR, GBP]), rng.pick([3, 4, 6])];
    const r = rng.pick([9, 10, 11, 12, 13]);
    if (!neat(r, m)) return null;
    const spot = drawQuote(rng, c, [0.1, 0.2]);
    const fwd = moved(spot, stepOf(spot.bid, ((rng.pick([-1, 1]) * rng.int(8, 30)) / 10 / 12) * m), 0.01);
    const answer = evenDiscount(spot.bid, fwd.bid, r, m);
    if (answer < 0.4) return null;
    const premium = (fwd.bid / spot.bid - 1) * 100;
    return {
      text: `${h.firm} has sold ${h.sells} in ${c.many} with ${monthsText(m)} of credit and has not covered the bill yet. It could sell the ${c.many} forward. Instead, it thinks of offering the buyer a discount for payment today. The rupees would then pay off a loan that costs ${r}% a year. Up to which discount is this at least as good as waiting?`,
      tables: [rateTable(c, [['Spot', spot], [`${m} months forward`, fwd]])],
      conventions: [SAYS(c), SIMPLE, 'The discount is a percentage of the bill. Give two decimals.'],
      hints: [`How many rupees does one ${c.one} bring on the due date in each of the two ways?`],
      working: [
        { title: 'Wait', text: `One ${c.one} brings ₹ ${r4(fwd.bid)} on the due date` },
        { title: 'Money today', text: `${r4(spot.bid)} × ${dec(grown(r, m), 4)} = ₹ ${dec(spot.bid * grown(r, m), 4)} on the due date, without a discount` },
        { title: 'Even point', text: `1 − ${r4(fwd.bid)} ÷ ${dec(spot.bid * grown(r, m), 4)} = ${dec(answer, 2)}%` },
      ],
      explanation: premium > 0
        ? `Early money saves interest of ${dec((r * m) / 12, 2)}%, but the firm loses the forward premium of about ${dec(premium, 2)}%.`
        : `Early money saves interest of ${dec((r * m) / 12, 2)}%, and the firm escapes the forward discount of about ${dec(-premium, 2)}%.`,
      answer,
      errors: keyed(rng, [
        err((r * m) / 12, 'Took the interest saved as the discount.', 'The rate also differs: today the spot bid counts, and later the forward bid.'),
        err((r * m) / 12 + premium, premium > 0 ? 'Added the forward premium.' : 'Took the forward discount off.', premium > 0 ? 'Whoever sells spot gives the premium up.' : 'Whoever sells spot escapes the forward discount.'),
        err(r - premium, 'Took the interest of a whole year.', `The money comes ${monthsText(m)} earlier.`),
        err(Math.abs(premium), 'Left the interest out.', 'With the rupees of today a loan is paid off.'),
      ], 2),
    };
  }),
  check(q) {
    const m = monthsOf(q, /with (\w+) months of credit/);
    const [s, f] = [rateIn(q, 'Spot').bid, rateIn(q, `${m} months forward`).bid];
    return 100 - (100 * f) / (s + (s * (percents(q)[0] as number) * m) / 1200);
  },
});

// ---------------------------------------------------------------- c5

const GROUPS = [
  { name: 'the Surabhi Foods group', who: ['Chennai', 'Dubai', 'Leeds', 'Perth'] },
  { name: 'the Vajra Tools group', who: ['Pune', 'Nairobi', 'Milan', 'Dallas'] },
  { name: 'the Nakshatra Watches group', who: ['Hosur', 'Basel', 'Singapore', 'Lyon'] },
  { name: 'the Dhanush Tyres group', who: ['Kochi', 'Colombo', 'Hamburg', 'Durban'] },
  { name: 'the Amrita Medicines group', who: ['Vizag', 'Hanoi', 'Boston', 'Cairo'] },
] as const;
/** A matrix in thousands of dollars: rows pay, columns get. */
function matrix(rng: Rng, n: number): number[][] {
  return Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_v, j) => (i === j ? 0 : rng.int(4, 36) * 10)));
}
const matrixTable = (who: readonly string[], owes: readonly (readonly number[])[]) =>
  table(['Pays ↓ to →', ...who], owes.map((r, i) => [who[i] as string, ...r.map((x, j) => (i === j ? '—' : String(x)))]), 'Sums due on 30 June, US $ thousand');
const matrixIn = (q: McqQuestion): number[][] => rowsOf(q).map((r) => r.slice(1).map((x) => (x === '—' ? 0 : Number(x))));

const netOfOne = computedTextTemplate({
  id: 'R18.net-sum-of-one-company',
  conceptId: 'c5',
  difficulty: 'medium',
  build: patiently((rng) => {
    const g = rng.pick(GROUPS);
    const who = g.who.slice(0, 3);
    const owes = matrix(rng, 3);
    const t = netting(owes);
    const k = rng.int(0, 2);
    const x = t.net[k] as number;
    const [gets, pays] = [t.gets[k] as number, t.pays[k] as number];
    const say = (v: number) => `${v > 0 ? 'It receives' : 'It pays'} US $ ${Math.abs(v)} thousand`;
    const other = [0, 1, 2].find((i) => i !== k) as number;
    const one = (owes[other]?.[k] ?? 0) - (owes[k]?.[other] ?? 0);
    const set = [x, -x, gets, -pays, one].map(say);
    if (x === 0 || one === 0 || new Set(set).size < 5) return null;
    return {
      text: `Three companies of ${g.name} sell parts to one another. The treasury at the head office nets all sums once a month, so that each company makes or gets one payment only. What happens at the company in ${who[k]}?`,
      tables: [matrixTable(who, owes)],
      conventions: ['A row shows what a company has to pay, a column what it has to get.'],
      hints: [`Add the column of ${who[k]}, and then its row.`],
      working: [
        { title: 'To get', text: `Column of ${who[k]}: ${gets}` },
        { title: 'To pay', text: `Row of ${who[k]}: ${pays}` },
        { title: 'Net', text: `${gets} − ${pays} = ${x < 0 ? '−' : ''}${Math.abs(x)}: ${say(x).replace('It', 'it')}` },
      ],
      explanation: `The net sums of all companies add to nil: ${t.net.map((v, i) => `${who[i]} ${v < 0 ? '−' : '+'}${Math.abs(v)}`).join(', ')}. This is a good check.`,
      correct: say(x),
      errors: [
        err(say(-x), 'Exchanged rows and columns.', 'A row shows payments, a column shows receipts.', true),
        err(say(x > 0 ? gets : -pays), 'Took one direction only.', 'Netting sets receipts against payments.'),
        err(say(one), `Netted with ${who[other]} only.`, 'Netting between all companies counts every partner.'),
      ],
    };
  }),
  check(q) {
    const who = /company in (.+)\?/.exec(q.prompt.text)?.[1];
    const k = rowsOf(q).findIndex((r) => r[0] === who);
    const m = matrixIn(q);
    const x = m.reduce((s, r) => s + (r[k] as number), 0) - (m[k] as number[]).reduce((a, b) => a + b, 0);
    return `${x > 0 ? 'It receives' : 'It pays'} US $ ${Math.abs(x)} thousand`;
  },
});

const nettingSaves = figureTemplate({
  id: 'R18.cost-saved-by-netting',
  conceptId: 'c5',
  difficulty: 'complex',
  format: { dp: 0, text: (n) => `US $ ${plain(n)}`, roundingNote: 'Sums are rounded to the nearest dollar.' },
  build: patiently((rng) => {
    const g = rng.pick(GROUPS);
    const size = rng.pick([3, 4]);
    const who = g.who.slice(0, size);
    const owes = matrix(rng, size);
    const t = netting(owes);
    const cost = rng.pick([0.4, 0.5, 0.6, 0.8]);
    const by = (x: number) => near(x * 10 * cost);
    if (t.after < 80 || t.after > t.before * 0.4 || t.net.includes(0)) return null;
    const answer = by(t.before - t.after);
    return {
      text: `The companies of ${g.name} pay one another in US dollars. Each transfer costs the group ${cost}% of the sum for changing and sending the money. The treasury wants to net all sums among all companies, so that each one only pays or gets its net sum. How much does the group save on 30 June?`,
      tables: [matrixTable(who, owes)],
      conventions: ['A row shows what a company has to pay, a column what it has to get.', `After netting, the ${cost}% is borne once on each net payment.`],
      hints: ['Which sum is sent without netting?', 'After netting, only the companies with a net payment send money.'],
      working: [
        { title: 'Sent without netting', text: `All sums together: US $ ${plain(t.before)} thousand` },
        { title: 'Net sums', text: t.net.map((v, i) => `${who[i]} ${v < 0 ? '−' : '+'}${Math.abs(v)}`).join(', ') },
        { title: 'Sent after netting', text: `The net payers send US $ ${t.after} thousand` },
        { title: 'Saving', text: `(${plain(t.before)} − ${plain(t.after)}) thousand × ${cost}% = US $ ${plain(answer)}` },
      ],
      explanation: `Netting cuts the money on the way by ${Math.round((1 - t.after / t.before) * 100)}%. It saves cost and leaves fewer sums to be covered. The net sums that remain are still open.`,
      answer,
      errors: keyed(rng, [
        err(by(t.before - t.pairs), 'Netted between two companies at a time.', 'With all companies in one pool, sums of three or more partners offset each other.'),
        err(by(t.before - 2 * t.after), 'Counted net payments and net receipts.', 'Each net sum is sent once: what one company pays, another one gets.'),
        err(by(t.after), 'Gave the cost that is left.', 'The saving is the cost before less the cost after.'),
        err(by(t.before), 'Gave the whole cost without netting.', 'The net sums still have to be sent.'),
      ], 2),
    };
  }),
  check(q) {
    const m = matrixIn(q);
    const nets = m.map((r, i) => m.reduce((s, x) => s + (x[i] as number), 0) - r.reduce((a, b) => a + b, 0));
    const all = m.flat().reduce((a, b) => a + b, 0);
    return near((all - nets.reduce((s, x) => s + Math.abs(x), 0) / 2) * 10 * (percents(q)[0] as number));
  },
});

const matching = fineTemplate({
  id: 'R18.what-matching-leaves-open',
  conceptId: 'c5',
  difficulty: 'easy',
  format: RUPEES,
  apart: 200,
  build: patiently((rng) => {
    const h: House = pickHouse(rng);
    const c = pickCcy(rng);
    const q = drawQuote(rng, c);
    const [n, m] = [amountOf(rng, 40, 110), amountOf(rng, 10, 60)];
    if (n - m < 80_000) return null;
    return {
      text: `${h.firm} gets ${fc(c, n)} for ${h.sells} on 15 May. On the same day it must pay ${fc(c, m)} for ${h.buys}. It pays this bill out of the ${c.many} that come in. How much more does this bring than selling all the ${c.many} to the bank and buying back what it needs?`,
      tables: [rateTable(c, [['Rates of 15 May', q]])],
      conventions: [SAYS(c), 'There are no other charges.'],
      hints: [`On which sum does the firm escape the spread between bid and ask?`],
      working: [
        { title: 'Spread', text: `${r4(q.ask)} − ${r4(q.bid)} = ₹ ${r4(spread(q))}` },
        { title: 'On the matched sum', text: `${plain(m)} × ${r4(spread(q))} = ${inr(m * spread(q))}` },
      ],
      explanation: `The matched ${fc(c, m)} never passes through the bank. Matching also takes their risk away: only ${fc(c, n - m)} still depends on the rate of the day.`,
      answer: m * spread(q),
      errors: keyed(rng, [
        err(n * spread(q), 'Took the spread on the whole receipt.', `The rest of the ${c.many} is sold to the bank in both ways.`),
        err((n - m) * spread(q), 'Took the spread on the sum that is left.', 'This part is sold once in both ways, so it makes no difference.'),
        err((n + m) * spread(q), 'Took the spread on both sums.', 'The spread is lost only on money that is sold and bought back.'),
        err((m * spread(q)) / 2, 'Took half of the spread.', 'Selling at the bid and buying at the ask costs all of it.'),
      ], 2),
    };
  }),
  check: (q) => fcAfter(q, 'must pay') * spread(rateIn(q, 'Rates of 15 May')),
});

export const openTemplates: Template[] = [openSum, openPosition, marginRate, splitBill, clause, payNow, leadOrLag, discountOrCredit, largestDiscount, netOfOne, nettingSaves, matching].map((t) => twoMarks(t as Template));
