/** R19 figure templates: early delivery, the swap behind it, interest on the outlay, and the choice of a firm (c6 to c8). */
import type { McqQuestion } from '@/content/types';
import { earlyDelivery, outlay, swapLoss } from '@/engine/markets/forwardContracts';
import type { Template } from '../api';
import type { Rng } from '../rng';
import {
  NO_CHARGES, RUPEE, RUPEES, SIMPLE, ahead, base, computedTextTemplate, dec, did, drawDeal, drift, err, evenly, fc, fcAfter, fineTemplate, grab, inr, keyed, later, monthsOf, monthsText, near, patiently, percents, plain, r4, rateIn, rateTable, rs4, s4,
  tied, twoMarks, type Deal, type Quote,
} from './R19.shared';

const isSale = (q: McqQuestion): boolean => q.prompt.text.includes('sold');
const sumOf = (q: McqQuestion): number => fcAfter(q, isSale(q) ? 'sold' : 'bought');
const contractOf = (q: McqQuestion): number => grab(q, /forward (?:to|from) its bank at ₹ ([\d.]+\d)/);
const starts = (d: Deal): string => `${d.h.firm} ${did(d, fc(d.c, d.n))} at ${rs4(d.contract)} per ${base(d.c)}`;
const ago = (d: Deal, m: number): string => `${starts(d)}. ${d.sells ? `The buyer has paid ${monthsText(m)} before the due date, and the firm wants to deliver the ${d.c.many} today` : `The seller wants the money ${monthsText(m)} before the due date, and the firm asks for the ${d.c.many} today`}.`;
const RULE = 'The bank agrees to early delivery at the contract rate. The firm bears the swap of the bank, or gets its gain, and interest on the outlay or inflow.';
const leftOf = (q: McqQuestion): number => monthsOf(q, /(\w+) months? before the due date/);

function drawEarly(rng: Rng) {
  const d = drawDeal(rng, 1, 4);
  const [m, yearly, rate] = [rng.int(1, 3), drift(rng, 24, 66), rng.pick([8, 9, 10, 12])];
  const rest = ahead(d.spot, yearly, m);
  return { d, m, rest, rate, x: earlyDelivery({ sells: d.sells, contract: d.contract, spot: d.spot, rest, ratePct: rate, months: m }) };
}

// ---------------------------------------------------------------- c6

const say = (x: number): string => (x > 0 ? `The firm is charged ${inr(x)}` : `The firm is paid ${inr(-x)}`);
const swapSum = computedTextTemplate({
  id: 'R19.swap-behind-early-delivery',
  conceptId: 'c6',
  difficulty: 'medium',
  build: evenly((rng, charged: boolean) => {
    const { d, m, rest } = drawEarly(rng);
    const x = d.n * swapLoss(d.sells, d.spot, rest);
    const swapped = d.n * (d.sells ? rest.bid - d.spot.ask : d.spot.bid - rest.ask);
    const toContract = d.n * outlay(d.sells, d.contract, d.spot);
    const all = [x, swapped, toContract];
    if (x > 0 !== charged || all.some((v, i) => Math.abs(v) < 2500 || all.slice(i + 1).some((w) => Math.abs(v - w) < 2500))) return null;
    const [first, second] = d.sells ? ['sells them spot at the market’s bid', 'buys them back forward at the ask'] : ['buys them spot at the ask', 'sells them again forward at the bid'];
    return {
      text: `${ago(d, m)} What does the swap of the bank mean for the firm?`,
      tables: [rateTable(d.c, [['Spot, today', d.spot], [`${later(m)}, today`, rest]])],
      conventions: ['The quotation gives the rupees for one ' + d.c.one + '. The bank deals in the market at these rates: it sells at the bid and buys at the ask.', 'The bank had covered the contract in the market for the old due date. The firm bears the loss of the swap, or gets its gain.', `${RUPEE} Leave interest on the outlay out.`],
      hints: [`The bank ${d.sells ? 'gets' : 'gives'} ${d.c.many} too early for its own cover. What does it do today, and what for the due date?`],
      working: [
        { title: 'Two legs of the swap', text: `The bank ${first}, ${rs4(d.sells ? d.spot.bid : d.spot.ask)}, and ${second}, ${rs4(d.sells ? rest.ask : rest.bid)}` },
        { title: `For each ${d.c.one}`, text: `Bought at ${r4(d.sells ? rest.ask : d.spot.ask)}, sold at ${r4(d.sells ? d.spot.bid : rest.bid)}: a ${charged ? 'loss' : 'gain'} of ${rs4(Math.abs(x / d.n))}` },
        { title: 'Whole sum', text: `${plain(d.n)} × ${r4(Math.abs(x / d.n))} = ${inr(Math.abs(near(x)))}` },
      ],
      explanation: `The contract rate plays no part in the swap. ${charged ? 'The bank passes its loss on to the firm.' : 'Here the swap brings a gain, and it goes to the firm.'} After the swap the bank is covered again for the old due date.`,
      correct: say(near(x)),
      errors: [
        err(say(-near(x)), 'Turned the direction round.', `The bank ${charged ? 'buys dearer than it sells' : 'sells dearer than it buys'}.`, true),
        err(say(near(swapped)), 'Exchanged bid and ask.', 'In the market the bank is the customer: it sells at the bid and buys at the ask.'),
        err(say(near(toContract)), 'Compared the contract rate with the spot rate.', 'This gives the outlay of the bank, on which interest is reckoned. The swap runs from spot to forward.'),
      ],
    };
  }, 400),
  check(q) {
    const [s, f] = [rateIn(q, 'Spot, today'), rateIn(q, `${later(leftOf(q))}, today`)];
    return say(near(sumOf(q) * (isSale(q) ? f.ask - s.bid : s.ask - f.bid)));
  },
});

const netRupees = fineTemplate({
  id: 'R19.rupees-after-early-delivery',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  apart: (a) => a * 0.0022,
  build: patiently((rng) => {
    const { d, m, rest, rate, x } = drawEarly(rng);
    const s = d.sells ? -1 : 1;
    const sum = (v: number) => near(d.n * v);
    // An interest of half a rupee would be rounded one way on its own and the other way in the total.
    if (tied(d.n * x.interest, 0)) return null;
    return {
      text: `${ago(d, m)} The bank reckons interest at ${rate}% a year. How many rupees does the firm ${d.sells ? 'get' : 'pay'} today in all?`,
      tables: [rateTable(d.c, [['Spot, today', d.spot], [`${later(m)}, today`, rest]])],
      conventions: [`The quotation gives the rupees for one ${d.c.one}. The bank deals in the market at these rates: it sells at the bid and buys at the ask.`, RULE, `${SIMPLE} ${RUPEE} ${NO_CHARGES}`],
      hints: ['Begin with the contract rate, and then add or take off two things.', `Outlay: ${d.sells ? 'what the bank pays to the firm less what it gets in the market today' : 'what the bank pays in the market today less what it gets from the firm'}.`],
      working: [
        { title: 'Contract', text: `${plain(d.n)} × ${r4(d.contract)} = ${inr(sum(d.contract))}` },
        { title: 'Swap', text: `${d.sells ? `${r4(rest.ask)} − ${r4(d.spot.bid)}` : `${r4(d.spot.ask)} − ${r4(rest.bid)}`} = ${s4(x.swap)}: a ${x.swap > 0 ? 'loss' : 'gain'} of ${inr(sum(Math.abs(x.swap)))}` },
        { title: 'Interest', text: `${d.sells ? `${r4(d.contract)} − ${r4(d.spot.bid)}` : `${r4(d.spot.ask)} − ${r4(d.contract)}`} = ${s4(x.outlay)}, an ${x.outlay > 0 ? 'outlay' : 'inflow'} of ${inr(sum(Math.abs(x.outlay)))}. × ${rate}% × ${m}/12 = ${inr(sum(Math.abs(x.interest)))}` },
        { title: 'Today', text: `${inr(sum(d.contract))} ${s * x.swap > 0 ? '+' : '−'} ${inr(sum(Math.abs(x.swap)))} ${s * x.interest > 0 ? '+' : '−'} ${inr(sum(Math.abs(x.interest)))} = ${inr(sum(x.net))}` },
      ],
      explanation: `Early delivery comes close to a spot deal today with a cancellation of the contract. The interest makes up for the rupees that the bank ${x.outlay > 0 ? 'lays out' : 'has in hand'} until the old due date.`,
      answer: sum(x.net),
      errors: keyed(rng, [
        err(sum(d.contract), 'Took the contract rate as it stands.', 'It was made for a later day. The bank has to change its own cover.'),
        err(sum(d.contract - s * (x.swap + x.interest)), 'Turned swap and interest round.', `The swap brings a ${x.swap > 0 ? 'loss, which the firm bears' : 'gain, which the firm gets'}.`),
        err(sum(d.sells ? d.spot.bid : d.spot.ask), 'Took the spot rate of today.', 'The contract still holds. The bank only allows another day.'),
        err(sum(d.contract + s * (x.swap + (x.outlay * rate) / 100)), 'Took the interest of a whole year.', `The outlay lasts for ${monthsText(m)}.`),
        err(sum(d.contract + s * (x.swap + x.outlay)), 'Charged the whole outlay.', 'The outlay flows back on the old due date. Only its interest is lost.'),
        err(sum(d.sells ? rest.bid : rest.ask), 'Took the forward rate of today.', 'No new contract is made.'),
      ], 3),
    };
  }, 400),
  check(q) {
    const [sells, n, k, m, r] = [isSale(q), sumOf(q), contractOf(q), leftOf(q), percents(q)[0] as number];
    const [s, f] = [rateIn(q, 'Spot, today'), rateIn(q, `${later(m)}, today`)];
    // Spot deal and cancellation, and interest on what the bank lays out.
    const plainWay = sells ? s.bid + (k - f.ask) : s.ask - (f.bid - k);
    const laid = sells ? k - s.bid : s.ask - k;
    return near(n * (plainWay + ((sells ? -1 : 1) * laid * r * m) / 1200));
  },
});

// ---------------------------------------------------------------- c7

const lays = (laid: boolean, x: number): string => (laid ? `The bank lays out ₹ ${dec(x, 4)} per unit until the due date` : `The bank has ₹ ${dec(x, 4)} per unit in hand until the due date`);
const whoLays = computedTextTemplate({
  id: 'R19.outlay-or-inflow',
  conceptId: 'c7',
  difficulty: 'easy',
  build: evenly((rng, laid: boolean) => {
    const { d, m, rest } = drawEarly(rng);
    const x = outlay(d.sells, d.contract, d.spot);
    const wrong = Math.abs(d.sells ? d.contract - d.spot.ask : d.spot.bid - d.contract);
    const swap = Math.abs(swapLoss(d.sells, d.spot, rest));
    const sizes = [Math.abs(x), wrong, swap].map((v) => dec(v, 4));
    if (x > 0 !== laid || new Set(sizes).size < 3 || Math.min(Math.abs(x), wrong, swap) < 0.05) return null;
    return {
      text: `${ago(d, m)} Today the bank deals with the firm and with the market. Until the old due date, does it lay out more rupees than it gets, or has it money in hand? How much is it for one unit of the foreign money?`,
      tables: [rateTable(d.c, [['Spot, today', d.spot], [`${later(m)}, today`, rest]])],
      conventions: [`The quotation gives the rupees for one ${d.c.one}. The bank deals in the market at these rates: it sells at the bid and buys at the ask.`, 'Compare what the bank pays and gets today.'],
      hints: [`The bank ${d.sells ? 'pays the firm for the ' + d.c.many + ' and sells them in the market' : 'buys the ' + d.c.many + ' in the market and gives them to the firm'}, both today.`],
      working: [
        { title: 'Paid today', text: d.sells ? `To the firm: ${rs4(d.contract)}` : `In the market: ${rs4(d.spot.ask)}` },
        { title: 'Got today', text: d.sells ? `In the market: ${rs4(d.spot.bid)}` : `From the firm: ${rs4(d.contract)}` },
        { title: 'Difference', text: `${rs4(Math.abs(x))} ${laid ? 'more is paid than got: an outlay' : 'more is got than paid: an inflow'}` },
      ],
      explanation: laid ? 'The bank charges interest on this sum until the due date.' : 'The bank allows interest on this sum until the due date.',
      correct: lays(laid, Math.abs(x)),
      errors: [
        err(lays(!laid, Math.abs(x)), 'Turned the direction round.', `Today the bank pays ${laid ? 'more' : 'less'} than it gets.`, true),
        err(lays(laid, wrong), 'Took the wrong side of the spot rate.', d.sells ? 'The bank sells in the market, and gets the bid.' : 'The bank buys in the market, and pays the ask.'),
        err(lays(swapLoss(d.sells, d.spot, rest) > 0, swap), 'Took the swap for the outlay.', 'The swap compares spot and forward. The outlay compares the contract rate with the spot rate.'),
      ],
    };
  }, 400),
  check(q) {
    const [sells, k, s] = [isSale(q), contractOf(q), rateIn(q, 'Spot, today')];
    const x = sells ? k - s.bid : s.ask - k;
    return lays(x > 0, Math.abs(x));
  },
});

const pay = (x: number): string => (x > 0 ? `The firm pays interest of ${inr(x)}` : `The firm gets interest of ${inr(-x)}`);
const interestSum = computedTextTemplate({
  id: 'R19.interest-on-the-outlay',
  conceptId: 'c7',
  difficulty: 'medium',
  build: evenly((rng, charged: boolean) => {
    const { d, m, rest, rate, x } = drawEarly(rng);
    const right = near(d.n * x.interest);
    const [year, onAll, onSwap] = [near((d.n * x.outlay * rate) / 100), near((d.n * d.contract * rate * m) / 1200), near((d.n * x.swap * rate * m) / 1200)];
    if (right > 0 !== charged || new Set([right, -right, year, onAll, onSwap]).size < 5 || Math.min(Math.abs(right), Math.abs(onSwap)) < 60) return null;
    return {
      text: `${ago(d, m)} The bank reckons interest at ${rate}% a year on its outlay or inflow until the due date. Which interest is settled with the firm?`,
      tables: [rateTable(d.c, [['Spot, today', d.spot], [`${later(m)}, today`, rest]])],
      conventions: [`The quotation gives the rupees for one ${d.c.one}. The bank deals in the market at these rates: it sells at the bid and buys at the ask.`, `${SIMPLE} ${RUPEE}`],
      hints: ['What does the bank pay today, and what does it get today?', `For how long does the difference last?`],
      working: [
        { title: d.sells ? 'Bank pays the firm, sells in the market' : 'Bank buys in the market, is paid by the firm', text: `${d.sells ? `${r4(d.contract)} − ${r4(d.spot.bid)}` : `${r4(d.spot.ask)} − ${r4(d.contract)}`} = ${s4(x.outlay)} for each ${d.c.one}` },
        { title: charged ? 'Outlay' : 'Inflow', text: `${plain(d.n)} × ${r4(Math.abs(x.outlay))} = ${inr(near(d.n * Math.abs(x.outlay)))}` },
        { title: 'Interest', text: `× ${rate}% × ${m}/12 = ${inr(Math.abs(right))}, ${charged ? 'charged to the firm' : 'allowed to the firm'}` },
      ],
      explanation: 'The interest is reckoned on the difference only, not on the whole sum. The swap is settled on its own.',
      correct: pay(right),
      errors: [
        err(pay(-right), 'Turned the direction round.', charged ? 'The bank pays out more than it gets today, so it charges interest.' : 'The bank gets more than it pays today, so it allows interest.', true),
        err(pay(rng.bool() ? year : onAll), 'x', 'x'),
        err(pay(onSwap), 'Reckoned interest on the swap.', 'The outlay is the gap between the contract rate and the spot rate.'),
      ].map((e) => (e.mistake !== 'x' ? e : e.value === pay(year)
        ? { ...e, mistake: 'Took the interest of a whole year.', why: `The difference lasts for ${monthsText(m)}.` }
        : { ...e, mistake: 'Reckoned interest on the whole sum.', why: 'Most of what the bank pays comes back on the same day. Only the difference is laid out.' })),
    };
  }, 400),
  check(q) {
    const [sells, n, k, m, r, s] = [isSale(q), sumOf(q), contractOf(q), leftOf(q), percents(q)[0] as number, rateIn(q, 'Spot, today')];
    return pay(near((n * (sells ? k - s.bid : s.ask - k) * r * m) / 1200));
  },
});

// ---------------------------------------------------------------- c8

const EARLY = 'Deliver today';
const WAIT = 'Wait until the due date';
const orWait = computedTextTemplate({
  id: 'R19.deliver-early-or-wait',
  conceptId: 'c8',
  difficulty: 'complex',
  build: evenly((rng, early: boolean) => {
    const d = { ...drawDeal(rng, 1, 4), sells: true };
    const [m, yearly, loan] = [rng.int(1, 3), rng.int(20, 95) / 10, rng.int(6, 13)];
    const rest = ahead(d.spot, yearly, m);
    const charge = d.n * swapLoss(true, d.spot, rest);
    const now = near(d.n * d.contract - charge);
    const saved = near((now * loan * m) / 1200);
    const gap = near(now + saved - d.n * d.contract);
    const year = near((now * loan) / 100);
    const slips = [near(charge), near(Math.abs(year - charge))];
    if (gap > 0 !== early || Math.abs(gap) < 5000 || !Number.isInteger(d.n * d.contract) || slips.some((v) => Math.abs(v - Math.abs(gap)) < 2000)) return null;
    const text = (e: boolean, v: number) => `${e ? EARLY : WAIT}: ${inr(Math.abs(v))} better`;
    return {
      text: `${starts(d)}. The buyer has paid ${monthsText(m)} before the due date. The firm can deliver the ${d.c.many} to the bank today, or keep them on its foreign currency account until the due date. The account bears no interest. With rupees of today the firm would pay back a loan that costs ${loan}% a year. For early delivery the bank charges the loss of its swap and nothing else. Which way is better, in rupees of the due date?`,
      tables: [rateTable(d.c, [['Spot, today', d.spot], [`${later(m)}, today`, rest]])],
      conventions: [`The quotation gives the rupees for one ${d.c.one}. The bank deals in the market at these rates: it sells at the bid and buys at the ask.`, SIMPLE, 'Round sums to the nearest rupee.'],
      hints: ['What does the firm get today after the charge for the swap?', 'What is this money worth on the due date?'],
      working: [
        { title: 'Swap', text: `${r4(rest.ask)} − ${r4(d.spot.bid)} = ${s4(charge / d.n)} for each ${d.c.one}, together ${inr(near(charge))}` },
        { title: 'Today', text: `${inr(d.n * d.contract)} − ${inr(near(charge))} = ${inr(now)}` },
        { title: 'On the due date', text: `Interest saved: ${inr(now)} × ${loan}% × ${m}/12 = ${inr(saved)}. Together ${inr(now + saved)}` },
        { title: 'If the firm waits', text: `${inr(d.n * d.contract)}, so the difference is ${inr(Math.abs(gap))}` },
      ],
      explanation: early ? 'The interest saved is worth more than the charge of the bank.' : 'The charge of the bank is higher than the interest saved. Rupees of today can cost too much.',
      correct: text(early, gap),
      errors: [
        err(text(!early, gap), 'Turned the comparison round.', `Early delivery brings ${inr(now + saved)} on the due date, and waiting ${inr(d.n * d.contract)}.`, true),
        err(text(false, slips[0] as number), 'Left the interest out.', 'Rupees that come earlier pay back a loan earlier.'),
        err(text(year > charge, slips[1] as number), 'Took the interest of a whole year.', `The money comes ${monthsText(m)} earlier.`),
      ],
    };
  }, 400),
  check(q) {
    const [n, k, m, r] = [sumOf(q), contractOf(q), leftOf(q), percents(q)[0] as number];
    const [s, f] = [rateIn(q, 'Spot, today'), rateIn(q, `${later(m)}, today`)] as [Quote, Quote];
    const now = near(n * k - n * (f.ask - s.bid));
    const gap = near(now + near((now * r * m) / 1200) - n * k);
    return `${gap > 0 ? EARLY : WAIT}: ${inr(Math.abs(gap))} better`;
  },
});

export const earlyTemplates: Template[] = [swapSum, netRupees, whoLays, interestSum, orWait].map((t) => twoMarks(t as Template));
