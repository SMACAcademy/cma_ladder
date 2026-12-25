/** R10 templates on collars, the tie between caps, floors and swaps, and the choice of a tool (c5 to c7). */
import { annuity, inBand } from '@/engine/markets/capsFloors';
import type { Template } from '../api';
import {
  CRORE, RATE, RUPEES, TO_RUPEE, bps, computedTextTemplate, crores, err, f4, figureTemplate, firm, four, grab, keyed, patiently, pickBank, pickBorrower, rupees, twoMarks,
} from './R08.shared';

const SAME = 'All contracts are for the sum and the dates of the loan.';

// ---------------------------------------------------------------- c5

const collarCost = figureTemplate({
  id: 'R10.cost-of-a-loan-with-a-collar',
  conceptId: 'c5',
  difficulty: 'easy',
  format: RATE,
  build(rng) {
    const floor = rng.int(115, 140) * 5;
    const cap = floor + rng.int(20, 44) * 5;
    const where = rng.int(0, 2);
    const ref = where === 0 ? floor - rng.int(6, 24) * 5 : where === 1 ? floor + rng.int(4, (cap - floor) / 5 - 4) * 5 : cap + rng.int(6, 24) * 5;
    const m = rng.int(8, 32) * 5;
    const p = rng.int(2, 6) * 5 + rng.int(0, 4);
    const left = inBand(ref, floor, cap);
    return {
      text: `${pickBorrower(rng)} pays the reference rate + ${bps(m)}. It has bought a cap at ${bps(cap)} and sold a floor at ${bps(floor)}. The net premium comes to ${bps(p)} a year. The reference rate is ${bps(ref)}. What does the loan cost a year, all in all?`,
      conventions: [SAME],
      hints: ['Is the reference rate above the cap, below the floor, or between them?', 'Margin and net premium come on top.'],
      working: [
        { title: 'Reference rate that is left', text: where === 1 ? `${bps(ref)} lies between the two rates, so nothing is paid` : where === 0 ? `${bps(ref)} + (${bps(floor)} − ${bps(ref)}) = ${bps(floor)}, as the sold floor costs money` : `${bps(ref)} − (${bps(ref)} − ${bps(cap)}) = ${bps(cap)}, as the cap pays` },
        { title: 'Cost', text: `${bps(left)} + ${bps(m)} + ${bps(p)} = ${bps(left + m + p)}` },
      ],
      explanation: `The cost always lies between ${bps(floor + m + p)} and ${bps(cap + m + p)}.`,
      answer: (left + m + p) / 100,
      errors: keyed(rng, [
        ...(where === 1 ? [] : [err((ref + m + p) / 100, `Left out the ${where === 0 ? 'floor' : 'cap'}.`, where === 0 ? 'The borrower has sold it and has to pay when the rate is below.' : 'It pays when the rate is above.')]),
        err((left + m) / 100, 'Forgot the net premium.', `${bps(p)} a year is what the cap cost more than the floor brought.`),
        err((left + p) / 100, 'Forgot the margin of the lender.', `The lender asks for ${bps(m)} above the reference rate.`),
        err((left + m - p) / 100, 'Took the net premium off.', 'The cap cost more than the floor brought, so it is a cost.'),
        err(((where === 0 ? cap : where === 2 ? floor : cap) + m + p) / 100, where === 1 ? 'Took the cap although the rate is below it.' : 'Took the other edge of the band.', where === 1 ? 'Between the two rates the loan floats freely.' : `The rate has left the band ${where === 0 ? 'at the floor' : 'at the cap'}.`),
        ...(where === 1 ? [err((floor + m + p) / 100, 'Took the floor although the rate is above it.', 'Between the two rates the loan floats freely.')] : []),
      ], 2),
    };
  },
  check: (q) => Math.max(grab(q, /floor at ([\d.]+)%/), Math.min(grab(q, /cap at ([\d.]+)%/), grab(q, /rate is ([\d.]+)%/))) + grab(q, /rate \+ ([\d.]+)%/) + grab(q, /comes to ([\d.]+)%/),
});

const netPremium = figureTemplate({
  id: 'R10.net-premium-of-a-collar',
  conceptId: 'c5',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const sum = rng.int(3, 24) * 5 * CRORE;
    const cp = rng.int(60, 180);
    const fp = Math.round((cp * rng.int(25, 80)) / 100);
    const on = (bp: number) => (sum * bp) / 10_000;
    const cap = rng.int(155, 175) * 5;
    const floor = cap - rng.int(16, 36) * 5;
    if (cp - fp < 12 || fp < 10) return null;
    return {
      text: `${pickBorrower(rng)} wants a collar for its floating rate loan of ${crores(sum)}. ${pickBank(rng)} asks a premium of ${bps(cp)} for the cap at ${bps(cap)} and pays ${bps(fp)} for the floor at ${bps(floor)}. Both premiums are due at once, in per cent of the loan. How much does the borrower pay on the first day?`,
      hints: ['Which right does the borrower buy, and which one does it sell?'],
      working: [
        { title: 'Cap bought', text: `${crores(sum)} × ${bps(cp)} = ${rupees(on(cp))}` },
        { title: 'Floor sold', text: `${crores(sum)} × ${bps(fp)} = ${rupees(on(fp))}` },
        { title: 'Net', text: `${rupees(on(cp))} − ${rupees(on(fp))} = ${rupees(on(cp - fp))}` },
      ],
      explanation: 'The floor pays for a part of the cap. The price of this is that the borrower gains nothing from rates below the floor.',
      answer: on(cp - fp),
      errors: keyed(rng, [
        err(on(cp + fp), 'Added both premiums.', 'The floor is sold, so its premium comes in.'),
        err(on(cp), 'Took the premium of the cap only.', 'The premium of the floor is received on the same day.'),
        err(on(fp), 'Took the premium of the floor only.', 'This is what comes in, and not what is paid.'),
        err(on(cp - fp) / 2, 'Halved the difference.', 'The premiums are for the whole time of the loan, and due at once.'),
        err(on((cp - fp) * 2), 'Counted the difference twice.', 'Each premium is counted once.'),
      ], 2),
    };
  },
  check: (q) => (grab(q, /loan of ₹ (\d+) crore/) * CRORE * (grab(q, /premium of ([\d.]+)% for/) - grab(q, /pays ([\d.]+)% for/))) / 100,
});

const zeroCost = computedTextTemplate({
  id: 'R10.zero-cost-collar-from-a-price-list',
  conceptId: 'c5',
  difficulty: 'medium',
  build(rng) {
    const base = rng.int(118, 134) * 5;
    const floors = [0, 1, 2, 3].map((i) => base + 25 * i);
    const caps = [0, 1, 2].map((i) => (floors[3] as number) + 50 + 50 * i);
    // Floor premiums rise with the strike, cap premiums fall with it.
    const fp: number[] = [rng.int(14, 24)];
    for (let i = 1; i < 4; i++) fp.push((fp[i - 1] as number) + rng.int(9, 18));
    const k = rng.int(0, 2);
    const hit = rng.int(1, 2);
    const cp = [0, 0, 0];
    cp[k] = fp[hit] as number;
    for (let i = k + 1; i < 3; i++) cp[i] = (cp[i - 1] as number) - rng.int(4, 7);
    for (let i = k - 1; i >= 0; i--) cp[i] = (cp[i + 1] as number) + rng.int(11, 16);
    if (cp.some((c, i) => i !== k && fp.includes(c)) || cp.some((c) => c < 5)) return null;
    const m = rng.int(8, 30) * 5;
    const cap = caps[k] as number;
    const f = (i: number) => floors[i] as number;
    const say = (lo: number, hi: number, strike: number) => `Floor at ${bps(strike)}; loan between ${bps(lo)} and ${bps(hi)}`;
    return {
      text: `${pickBorrower(rng)} pays the reference rate + ${bps(m)}. It wants a cap at ${bps(cap)}, but no net premium on the first day. Which floor must it sell, and between which limits will its loan cost then lie?`,
      tables: [{ caption: 'Premiums of a bank, in per cent of the loan, paid at once', head: ['Cap at', 'Premium', 'Floor at', 'Premium of the floor'], rows: [0, 1, 2, 3].map((i) => [i < 3 ? bps(caps[i] as number) : '—', i < 3 ? bps(cp[i] as number) : '—', bps(f(i)), bps(fp[i] as number)]) }],
      conventions: [SAME, 'The bank buys and sells at the premiums shown.'],
      hints: ['Which floor brings just as much as the cap costs?', 'The lender still asks for its margin.'],
      working: [
        { title: 'Cap', text: `A cap at ${bps(cap)} costs ${bps(cp[k] as number)}` },
        { title: 'Floor', text: `The floor at ${bps(f(hit))} brings ${bps(fp[hit] as number)}` },
        { title: 'Limits', text: `${bps(f(hit))} + ${bps(m)} = ${bps(f(hit) + m)} and ${bps(cap)} + ${bps(m)} = ${bps(cap + m)}` },
      ],
      explanation: 'No money is paid on the first day, but the gain from rates below the floor is given up.',
      correct: say(f(hit) + m, cap + m, f(hit)),
      errors: [
        err(say(f(hit), cap, f(hit)), 'Forgot the margin of the lender.', `Both limits rise by ${bps(m)}.`, true),
        err(say(f(hit + 1) + m, cap + m, f(hit + 1)), 'Took a floor that brings too much.', `It brings ${bps(fp[hit + 1] as number)}, and the cap costs ${bps(cp[k] as number)}. This gives up more than needed.`),
        err(say(f(hit - 1) + m, cap + m, f(hit - 1)), 'Took a floor that brings too little.', `It brings ${bps(fp[hit - 1] as number)}, and the cap costs ${bps(cp[k] as number)}.`),
        err(say(f(hit) - m, cap - m, f(hit)), 'Took the margin off.', 'The borrower pays it on top of the reference rate.'),
      ],
    };
  },
  check(q) {
    const rows = q.prompt.tables?.[0]?.rows ?? [];
    const cap = grab(q, /cap at ([\d.]+)%/);
    const cost = rows.find((r) => parseFloat(r[0] ?? '') === cap)?.[1];
    const fl = parseFloat(rows.find((r) => r[3] === cost)?.[2] ?? '');
    const m = grab(q, /rate \+ ([\d.]+)%/);
    return `Floor at ${bps(fl * 100)}; loan between ${bps((fl + m) * 100)} and ${bps((cap + m) * 100)}`;
  },
});

const collarFlow = computedTextTemplate({
  id: 'R10.who-pays-under-a-collar',
  conceptId: 'c5',
  difficulty: 'medium',
  build(rng) {
    const sum = rng.int(3, 16) * 10 * CRORE;
    const floor = rng.int(115, 140) * 5;
    const cap = floor + rng.int(24, 44) * 5;
    const where = rng.int(0, 2);
    const ref = where === 0 ? floor - rng.int(4, 20) * 5 : where === 1 ? floor + rng.int(5, (cap - floor) / 5 - 5) * 5 : cap + rng.int(4, 20) * 5;
    const on = (bp: number) => (sum * bp) / 20_000;
    const [who, bank] = [pickBorrower(rng), pickBank(rng)];
    const pay = (own: boolean, x: number) => `${own ? who : bank} pays ${rupees(x)}`;
    const none = 'Nothing is paid';
    const [toFloor, toCap] = [Math.abs(ref - floor), Math.abs(ref - cap)];
    const x = where === 0 ? toFloor : toCap;
    if (toFloor === toCap) return null;
    return {
      text: `${who} has a collar with ${bank} on its floating rate loan of ${crores(sum)}: a cap at ${bps(cap)} bought and a floor at ${bps(floor)} sold. For the coming half-year the reference rate is set at ${bps(ref)}. What is paid under the collar for this half-year, and by whom?`,
      conventions: ['A half-year counts as half of a year. The premiums have been settled.'],
      hints: ['Put the three rates in order.', 'Who has bought which right?'],
      working: where === 1
        ? [{ title: 'Order', text: `${bps(floor)} < ${bps(ref)} < ${bps(cap)}: neither cap nor floor is used` }]
        : [
            { title: 'Outside the band', text: where === 0 ? `${bps(floor)} − ${bps(ref)} = ${bps(x)} below the floor` : `${bps(ref)} − ${bps(cap)} = ${bps(x)} above the cap` },
            { title: 'Payment', text: `${rupees(sum)} × ${bps(x)} ÷ 2 = ${rupees(on(x))}, from ${where === 0 ? 'the seller of the floor' : 'the seller of the cap'}` },
          ],
      explanation: where === 1 ? 'Between floor and cap the loan simply floats.' : where === 0 ? 'The borrower has sold the floor. Its loan is cheaper by as much, so the cost stays at the lower edge of the band.' : 'The bank has sold the cap. The payment brings the cost of the loan back to the upper edge of the band.',
      correct: where === 1 ? none : pay(where === 0, on(x)),
      errors: where === 1
        ? [
            err(pay(false, on(toCap)), 'Let the cap pay below its rate.', `A cap pays only above ${bps(cap)}.`, true),
            err(pay(true, on(toFloor)), 'Let the floor pay above its rate.', `A floor pays only below ${bps(floor)}.`),
            err(pay(false, on(toFloor)), 'Took the distance to the floor for a gain of the borrower.', 'Neither right is used between the two rates.'),
          ]
        : [
            err(pay(where !== 0, on(x)), 'Turned the direction round.', where === 0 ? 'The borrower has sold the floor, so it pays.' : 'The bank has sold the cap, so it pays.', true),
            err(none, 'Overlooked that the rate has left the band.', where === 0 ? `${bps(ref)} is below the floor.` : `${bps(ref)} is above the cap.`),
            err(pay(where === 0, on(2 * x)), 'Took a full year.', 'The period has six months.'),
            err(pay(where !== 0, on(2 * x)), 'Turned the direction round and took a full year.', `The period has six months, and the ${where === 0 ? 'borrower' : 'bank'} pays.`),
          ],
    };
  },
  check(q) {
    const [, who, bank] = /^(.+?) has a collar with (.+?) on its/.exec(q.prompt.text) ?? [];
    const [N, c, f, r] = [grab(q, /loan of ₹ (\d+) crore/) * CRORE, grab(q, /cap at ([\d.]+)%/), grab(q, /floor at ([\d.]+)%/), grab(q, /set at ([\d.]+)%/)];
    if (r >= f && r <= c) return 'Nothing is paid';
    return r > c ? `${bank} pays ${rupees((N * (r - c)) / 200)}` : `${who} pays ${rupees((N * (f - r)) / 200)}`;
  },
});

// ---------------------------------------------------------------- c6

const parity = figureTemplate({
  id: 'R10.floor-premium-out-of-cap-and-swap',
  conceptId: 'c6',
  difficulty: 'medium',
  format: RUPEES,
  build: patiently((rng) => {
    const sum = rng.int(3, 16) * 5 * CRORE;
    const years = rng.int(2, 5);
    const factor = four(annuity(rng.pick([6, 6.5, 7, 7.5, 8]), years));
    const swap = rng.int(140, 165) * 5;
    const k = swap + rng.int(4, 16) * 5 * (rng.bool() ? 1 : -1);
    // Worth of a swap in which k is paid and the market rate is received.
    const worth = ((sum * (swap - k)) / 10_000) * factor;
    const floor0 = Math.round((sum * rng.int(80, 260)) / 1e4 / 1e4) * 1e4;
    const cap = Math.round((floor0 + worth) / 1e4) * 1e4;
    const answer = cap - worth;
    if (cap < sum * 0.003 || !firm(answer)) return null;
    const per = (sum * Math.abs(swap - k)) / 10_000;
    const less = swap < k;
    return {
      text: `A cap at ${bps(k)} on ${crores(sum)} for ${years} years, with yearly periods, costs ${rupees(cap)} today. A new swap for the same time has a fixed rate of ${bps(swap)}. The annuity factor for the ${years} years is ${f4(factor)}. What should a floor at ${bps(k)} cost, if there is to be no riskless profit?`,
      conventions: ['Cap, floor and swap have the same dates and look at the same reference rate, for all periods.', TO_RUPEE],
      hints: [`What does somebody hold who buys the cap and sells the floor at ${bps(k)}?`, `How much is a swap worth in which ${bps(k)} is paid, if new swaps are made at ${bps(swap)}?`],
      working: [
        { title: 'Swap at the strike', text: `Whoever pays ${bps(k)} in place of ${bps(swap)} ${less ? 'loses' : 'gains'} ${bps(Math.abs(swap - k))} a year: ${rupees(per)}` },
        { title: 'Worth of this swap', text: `${rupees(per)} × ${f4(factor)} = ${rupees(Math.abs(worth))}, ${less ? 'below' : 'above'} nil` },
        { title: 'Floor', text: `Cap − floor = swap, so floor = ${rupees(cap)} ${less ? '+' : '−'} ${rupees(Math.abs(worth))} = ${rupees(answer)}` },
      ],
      explanation: `At a strike ${less ? 'above' : 'below'} the swap rate, the ${less ? 'floor' : 'cap'} is the dearer of the two. At the swap rate itself both would cost the same.`,
      answer: Math.round(answer),
      errors: keyed(rng, [
        err(cap + worth, 'Turned the sign of the swap round.', less ? 'The swap at the strike is worth less than nil for the payer, so the floor is worth more than the cap.' : 'The swap at the strike is worth more than nil for the payer, so the floor is worth less than the cap.'),
        err(cap, 'Took both rights as equally dear.', `This holds only if the strike is the swap rate of ${bps(swap)}.`),
        err(cap + (less ? 1 : -1) * per, 'Took one year only.', `The difference counts for ${years} years.`),
        err(cap + (less ? 1 : -1) * per * years, 'Forgot to discount.', 'The yearly differences come later, so use the annuity factor.'),
      ], 2),
    };
  }, 12),
  check: (q) => grab(q, /costs ₹ ([\d,]+\d) today/) - ((grab(q, /on ₹ (\d+) crore/) * CRORE * (grab(q, /fixed rate of ([\d.]+)%/) - grab(q, /cap at ([\d.]+)%/))) / 100) * grab(q, /years is ([\d.]+\d)\./),
});

const madeSwap = computedTextTemplate({
  id: 'R10.swap-made-of-cap-and-floor',
  conceptId: 'c6',
  difficulty: 'complex',
  build(rng) {
    const sum = rng.int(3, 16) * 10 * CRORE;
    const k = rng.int(140, 165) * 5;
    const years = rng.int(2, 5);
    const factor = four(annuity(rng.pick([6, 6.5, 7, 7.5, 8]), years));
    const cp = rng.int(90, 220);
    const fp = cp + rng.int(12, 60) * (rng.bool() ? 1 : -1);
    if (fp < 40) return null;
    // Net premium as a yearly rate on top of the strike.
    const add = ((cp - fp) / factor) as number;
    const swap = Math.round((k + add) / 5) * 5 + rng.int(2, 8) * 5 * (rng.bool() ? 1 : -1);
    const made = Math.round(k + add);
    const gap = Math.abs(swap - made);
    if (!firm(k + add, 0.05) || gap < 6) return null;
    const other = Math.round(k - add);
    const cheap = made < swap;
    const say = (own: boolean, bp: number) => `${own ? 'Cap and floor' : 'Swap'}, at ${bps(bp)} against ${bps(own ? swap : made)}`;
    const vs = (own: boolean, m: number) => `${own ? 'Cap and floor' : 'Swap'}, at ${bps(own ? m : swap)} against ${bps(own ? swap : m)}`;
    if (other === swap || k === swap) return null;
    return {
      text: `${pickBorrower(rng)} wants to fix the reference rate on a loan of ${crores(sum)} for ${years} years, with yearly interest. It can make a swap at ${bps(swap)}. Or it buys a cap at ${bps(k)} for ${bps(cp)} of the loan and sells a floor at ${bps(k)} for ${bps(fp)}, both paid today. The annuity factor for the ${years} years is ${f4(factor)}. Which way fixes the lower yearly rate?`,
      conventions: [SAME, 'Spread the net premium over the years with the annuity factor. Round rates to two decimal places.'],
      hints: ['Which rate do cap and floor fix together, before the premiums?', 'Is there something to be paid or received on the first day?'],
      working: [
        { title: 'Net premium', text: `${bps(cp)} − ${bps(fp)}: ${bps(Math.abs(cp - fp))} ${cp > fp ? 'paid' : 'received'}` },
        { title: 'As a yearly rate', text: `${bps(Math.abs(cp - fp))} ÷ ${f4(factor)} = ${bps(Math.abs(Math.round(add)))}` },
        { title: 'Cap and floor', text: `${bps(k)} ${cp > fp ? '+' : '−'} ${bps(Math.abs(Math.round(add)))} = ${bps(made)}` },
        { title: 'Compare', text: `${bps(made)} against ${bps(swap)} in the swap` },
      ],
      explanation: 'A cap bought and a floor sold at one rate fix this rate, just as a swap does. If the two ways differ in price, traders will use the gap until it is closed.',
      correct: say(cheap, cheap ? made : swap),
      errors: [
        err(vs(!cheap, made), 'Picked the dearer way.', `The rates are right, but ${bps(cheap ? made : swap)} is the lower one.`, true),
        err(vs(k < swap, k), 'Left out the premiums.', `${bps(Math.abs(cp - fp))} is ${cp > fp ? 'paid' : 'received'} on the first day.`),
        err(vs(other < swap, other), 'Turned the net premium round.', cp > fp ? 'The cap costs more than the floor brings, so the rate goes up.' : 'The floor brings more than the cap costs, so the rate goes down.'),
        err(vs(k + (cp - fp) < swap, k + (cp - fp)), 'Put the whole net premium on each year.', 'It is paid once. Spread it with the annuity factor.'),
      ],
    };
  },
  check(q) {
    const [sw, k, c, f, a] = [grab(q, /swap at ([\d.]+)%/), grab(q, /cap at ([\d.]+)%/), grab(q, /% for ([\d.]+)% of the loan/), grab(q, /% for ([\d.]+)%, both/), grab(q, /years is ([\d.]+\d)\./)];
    const made = Math.round((k + (c - f) / a) * 100);
    const s = Math.round(sw * 100);
    return made < s ? `Cap and floor, at ${bps(made)} against ${bps(s)}` : `Swap, at ${bps(s)} against ${bps(made)}`;
  },
});

// ---------------------------------------------------------------- c7

const capOrSwap = figureTemplate({
  id: 'R10.rate-below-which-the-cap-beats-the-swap',
  conceptId: 'c7',
  difficulty: 'medium',
  format: RATE,
  build(rng) {
    const swap = rng.int(140, 165) * 5;
    const cap = swap + rng.int(2, 16) * 5;
    const p = rng.int(6, 16) * 5 + rng.int(0, 4);
    const m = rng.int(8, 32) * 5;
    if (cap - p === swap || cap - swap === p) return null;
    return {
      text: `${pickBorrower(rng)} pays the reference rate + ${bps(m)}. It may fix the rate with a swap at ${bps(swap)}, or buy a cap at ${bps(cap)} that costs ${bps(p)} a year. Below which reference rate is the loan cheaper with the cap?`,
      conventions: [SAME],
      hints: ['What does the loan cost with the swap, whatever the rate is?', 'And with the cap, if the rate is low?'],
      working: [
        { title: 'With the swap', text: `${bps(swap)} + ${bps(m)}` },
        { title: 'With the cap, at a low rate', text: `rate + ${bps(m)} + ${bps(p)}` },
        { title: 'Both equal', text: `rate = ${bps(swap)} − ${bps(p)} = ${bps(swap - p)}` },
      ],
      explanation: `Above this rate the swap is cheaper. At worst, the cap costs ${bps(cap + p - swap)} a year more than the swap.`,
      answer: (swap - p) / 100,
      errors: keyed(rng, [
        err(swap / 100, 'Forgot the premium.', `The rate must be lower than the swap rate by ${bps(p)}, to pay for the cap.`),
        err((swap + p) / 100, 'Added the premium.', 'At this rate the loan with the cap would cost more than the swap.'),
        err((cap - p) / 100, 'Started from the cap in place of the swap.', 'The ceiling plays no part at low rates. Compare with the rate of the swap.'),
        err((swap - p - m) / 100, 'Took off the margin as well.', 'The margin is due in both cases.'),
        err(cap / 100, 'Took the ceiling.', 'At this rate the swap is cheaper already.'),
      ], 2),
    };
  },
  check: (q) => grab(q, /swap at ([\d.]+)%/) - grab(q, /that costs ([\d.]+)%/),
});

interface Tool { name: string; cost: (r: number) => number }
const drawTools = (swap: number, cap: number, p: number, c2: number, f2: number, p2: number): Tool[] => [
  { name: 'No hedge', cost: (r) => r },
  { name: 'Swap', cost: () => swap },
  { name: 'Cap', cost: (r) => Math.min(r, cap) + p },
  { name: 'Collar', cost: (r) => inBand(r, f2, c2) + p2 },
];

const byForecast = computedTextTemplate({
  id: 'R10.cheapest-tool-at-a-given-rate',
  conceptId: 'c7',
  difficulty: 'medium',
  build(rng) {
    const swap = rng.int(148, 164) * 5;
    const cap = swap + rng.int(5, 12) * 5;
    const p = rng.int(6, 13) * 5;
    const [c2, f2] = [cap, swap - rng.int(8, 16) * 5];
    const p2 = rng.int(1, 5) * 5;
    const ref = swap + rng.int(-40, 30) * 5;
    const m = rng.int(8, 32) * 5;
    const tools = drawTools(swap, cap, p, c2, f2, p2);
    const cost = tools.map((t) => t.cost(ref));
    const order = [0, 1, 2, 3].sort((x, y) => (cost[x] as number) - (cost[y] as number)) as [number, number, number, number];
    const at = (i: number) => cost[order[i] as number] as number;
    // Without a hedge the loan always wins at low rates, so ask among the three contracts.
    const three = order.filter((i) => i !== 0) as [number, number, number];
    const c = (i: number) => cost[three[i] as number] as number;
    if (c(1) - c(0) < 5 || c(2) - c(1) < 5 || at(0) < 0) return null;
    const nm = (i: number) => (tools[three[i] as number] as Tool).name;
    const say = (n: string, bp: number) => `${n}, at ${bps(bp + m)} a year`;
    return {
      text: `${pickBorrower(rng)} pays the reference rate + ${bps(m)} and must choose one of the three contracts of the table. If the reference rate stays at ${bps(ref)} all the time, which contract leads to the lowest cost of the loan, and what is this cost?`,
      tables: [{ head: ['Contract', 'Terms', 'Premium a year'], rows: [['Swap', `pays ${bps(swap)} fixed`, '—'], ['Cap', `at ${bps(cap)}`, bps(p)], ['Collar', `cap at ${bps(c2)}, floor at ${bps(f2)}`, `${bps(p2)} net`]] }],
      conventions: [SAME],
      hints: ['Find for each contract what is left of the reference rate.', 'Then add premium and margin.'],
      working: [1, 2, 3].map((i) => {
        const t = tools[i] as Tool;
        const bare = i === 1 ? swap : i === 2 ? Math.min(ref, cap) : inBand(ref, f2, c2);
        return { title: t.name, text: `${bps(bare)} + ${bps(m)}${i === 1 ? '' : ` + ${bps(i === 2 ? p : p2)}`} = ${bps(t.cost(ref) + m)}` };
      }),
      explanation: nm(0) === 'Cap' ? 'The rate is so low that the whole fall is worth more than the premium of the cap.' : nm(0) === 'Swap' ? 'At this rate, what is left of the reference rate with cap or collar, plus the premium, is more than the fixed rate.' : 'The collar follows the rate down to its floor, and its net premium is smaller than that of the cap.',
      correct: say(nm(0), c(0)),
      errors: [
        err(say(nm(1), c(1)), 'Picked the second cheapest.', `The ${nm(0).toLowerCase()} costs ${bps(c(0) + m)}.`, true),
        err(say(nm(2), c(2)), 'Picked the dearest.', `The ${nm(0).toLowerCase()} costs ${bps(c(0) + m)}.`),
        err(say(nm(0), c(0) - m), 'Forgot the margin of the lender.', `The lender asks for ${bps(m)} above the reference rate.`),
      ],
    };
  },
  check(q) {
    const rows = q.prompt.tables?.[0]?.rows ?? [];
    const num = (s: string | undefined, i = 0) => Number([...(s ?? '').matchAll(/([\d.]+)%/g)][i]?.[1]);
    const [m, r] = [grab(q, /rate \+ ([\d.]+)%/), grab(q, /stays at ([\d.]+)%/)];
    const list: [string, number][] = [
      ['Swap', num(rows[0]?.[1])],
      ['Cap', Math.min(r, num(rows[1]?.[1])) + num(rows[1]?.[2])],
      ['Collar', Math.max(num(rows[2]?.[1], 1), Math.min(r, num(rows[2]?.[1]))) + num(rows[2]?.[2])],
    ];
    const best = list.reduce((x, y) => (y[1] < x[1] ? y : x));
    return `${best[0]}, at ${bps((best[1] + m) * 100)} a year`;
  },
});

const alongPath = computedTextTemplate({
  id: 'R10.cap-or-swap-along-a-path',
  conceptId: 'c7',
  difficulty: 'complex',
  build: patiently((rng) => {
    const sum = rng.int(3, 14) * 10 * CRORE;
    const swap = rng.int(148, 164) * 5;
    const cap = swap + rng.int(4, 12) * 5;
    const p = rng.int(6, 14) * 5;
    // Half of the cases have three low years and one high one at an end; the others go up and down around the swap rate.
    const r: number[] = [swap + rng.int(-16, 10) * 5];
    for (let i = 1; i < 4; i++) r.push((r[i - 1] as number) + rng.int(-14, 14) * 5);
    if (rng.bool(0.6)) {
      const lows = [0, 1, 2].map(() => swap - rng.int(16, 40) * 5).sort((x, y) => x - y);
      r.splice(0, 4, ...lows, cap + rng.int(3, 14) * 5);
      if (rng.bool()) r.reverse();
    }
    const left = r.map((x) => Math.min(x, cap));
    const s = (xs: readonly number[]) => xs.reduce((x, y) => x + y, 0);
    const [cCap, cSwap] = [s(left) + 4 * p, 4 * swap];
    const d = cCap - cSwap;
    const bare = s(left) - cSwap;
    const open = s(r) + 4 * p - cSwap;
    const on = (bp: number) => (sum * Math.abs(bp)) / 10_000;
    if (Math.abs(d) < 25 || Math.abs(bare) < 20 || Math.abs(open) < 20 || r.filter((x) => x > cap).length === 0 || Math.abs(open) === Math.abs(d) || Math.abs(bare) === Math.abs(d) || Math.abs(open) === Math.abs(bare) || r.some((x) => x < 450 || x === cap)) return null;
    const say = (x: number) => `${x < 0 ? 'Cap' : 'Swap'}, cheaper by ${rupees(on(x))}`;
    return {
      text: `Four years ago, ${pickBorrower(rng)} took a loan of ${crores(sum)} with yearly interest at the reference rate + margin. It could have bought a cap at ${bps(cap)} for a premium of ${bps(p)} a year, or made a swap at ${bps(swap)}. The table shows the reference rate of each year. Which contract would have been cheaper over the four years, and by how much?`,
      tables: [{ head: ['Year', '1', '2', '3', '4'], rows: [['Reference rate', ...r.map((x) => bps(x))]] }],
      conventions: [SAME, 'Rates are those set at the start of each year. Add up the four years and leave out the time value of money.'],
      hints: ['In which years does the cap pay?', 'The margin is the same with both contracts.'],
      working: [
        { title: 'With the cap', text: `${left.map((x) => bps(x)).join(' + ')} + 4 × ${bps(p)} = ${bps(cCap)}` },
        { title: 'With the swap', text: `4 × ${bps(swap)} = ${bps(cSwap)}` },
        { title: 'Difference', text: `${bps(Math.abs(d))} of ${crores(sum)} = ${rupees(on(d))}` },
      ],
      explanation: `${d < 0 ? 'Low rates in some years have more than paid for the premium.' : 'Rates were not low enough for long enough to pay for the premium.'} On the first day nobody could know this. What was known is the highest cost: ${bps(cap + p)} with the cap, ${bps(swap)} with the swap, both plus margin.`,
      correct: say(d),
      errors: [
        err(say(-d), 'Turned the result round.', `The cap costs ${bps(cCap)} in all, the swap ${bps(cSwap)}.`, true),
        err(say(bare), 'Forgot the premium.', `It costs ${bps(p)} in each of the four years.`),
        err(say(open), 'Let the loan float above the cap.', `In years with a rate above ${bps(cap)}, the cap pays the difference.`),
        err(say(d - 3 * p), 'Counted the premium for one year only.', 'It is given for each year.'),
      ].filter((e) => !/₹ 0$/.test(e.value)),
    };
  }, 14),
  check(q) {
    const r = (q.prompt.tables?.[0]?.rows[0] ?? []).slice(1).map((x) => parseFloat(x));
    const [cap, p, w] = [grab(q, /cap at ([\d.]+)%/), grab(q, /premium of ([\d.]+)%/), grab(q, /swap at ([\d.]+)%/)];
    const d = r.reduce((t, x) => t + Math.min(x, cap) + p - w, 0);
    return `${d < 0 ? 'Cap' : 'Swap'}, cheaper by ${rupees((grab(q, /loan of ₹ (\d+) crore/) * CRORE * Math.abs(d)) / 100)}`;
  },
});

const underLimit = computedTextTemplate({
  id: 'R10.tool-that-keeps-to-a-limit',
  conceptId: 'c7',
  difficulty: 'complex',
  build: patiently((rng) => {
    const m = rng.int(8, 30) * 5;
    const swap = rng.int(148, 164) * 5;
    const [near1, pNear] = [swap + rng.int(3, 7) * 5, rng.int(9, 14) * 5];
    const [far, pFar] = [near1 + rng.int(9, 16) * 5, rng.int(3, 7) * 5];
    const [top3, floor, pCol] = [near1 + rng.int(-1, 2) * 5, swap - rng.int(6, 12) * 5, rng.int(1, 4) * 5];
    const firstNear = rng.bool();
    const [nameNear, nameFar] = firstNear ? ['Cap A', 'Cap B'] : ['Cap B', 'Cap A'];
    const worst = [swap, near1 + pNear, far + pFar, top3 + pCol] as const;
    const top = Math.max(worst[1], worst[3]) + rng.int(1, 3) * 5;
    if (worst[2] <= top + 5) return null;
    const kind = rng.int(0, 2);
    const r = kind === 0 ? floor - rng.int(12, 30) * 5 : kind === 1 ? floor + rng.int(0, 5) * 5 : swap + rng.int(3, 20) * 5;
    const now = [swap, Math.min(r, near1) + pNear, Math.min(r, far) + pFar, inBand(r, floor, top3) + pCol] as const;
    const names = ['Swap', nameNear, nameFar, 'Collar'] as const;
    const ok = [0, 1, 3].sort((x, y) => (now[x] as number) - (now[y] as number)) as [number, number, number];
    const at = (i: number) => now[i] as number;
    if (at(ok[1]) - at(ok[0]) < 5 || at(ok[2]) - at(ok[1]) < 5 || new Set(now).size < 4) return null;
    const limit = top + m;
    const say = (i: number) => `${names[i]}, with an expected cost of ${bps(at(i) + m)}`;
    const best = ok[0];
    const capRow = (i: number, strike: number, p: number) => [names[i] as string, `at ${bps(strike)}`, bps(p)];
    const caps = [capRow(1, near1, pNear), capRow(2, far, pFar)];
    const why =  `It keeps to the limit, but ${best === 1 ? nameNear.replace('C', 'c') : `the ${(names[best] as string).toLowerCase()}`} costs only ${bps(at(best) + m)} at the expected rate.`;
    return {
      text: `${pickBorrower(rng)} pays the reference rate + ${bps(m)}. Its loan must never cost more than ${bps(limit)} a year, all in all. It expects the reference rate to be ${bps(r)}. Among the contracts that keep to the limit for certain, which one has the lowest cost at the expected rate?`,
      tables: [{ head: ['Contract', 'Terms', 'Premium a year'], rows: [['Swap', `pays ${bps(swap)} fixed`, '—'], ...(firstNear ? caps : [...caps].reverse()), ['Collar', `cap at ${bps(top3)}, floor at ${bps(floor)}`, `${bps(pCol)} net`]] }],
      conventions: [SAME],
      hints: ['First work out the highest cost of each contract. Which one drops out?', 'Then take the expected rate for the others.'],
      working: [
        { title: 'Highest cost', text: `${names.map((x, i) => `${x} ${bps((worst[i] as number) + m)}`).join('; ')}. ${nameFar} is above ${bps(limit)}` },
        { title: 'Swap', text: `${bps(swap)} + ${bps(m)} = ${bps(at(0) + m)}` },
        { title: nameNear, text: `${bps(Math.min(r, near1))} + ${bps(m)} + ${bps(pNear)} = ${bps(at(1) + m)}` },
        { title: 'Collar', text: `${bps(inBand(r, floor, top3))} + ${bps(m)} + ${bps(pCol)} = ${bps(at(3) + m)}` },
      ],
      explanation: 'A contract that is cheap in the hoped-for case may break the limit in a bad one. So the limit comes first, and the forecast second.',
      correct: say(best),
      errors: [
        err(say(2), 'Forgot the limit.', `At high rates, ${nameFar.replace('C', 'c')} leads to ${bps(worst[2] + m)}, which is above ${bps(limit)}.`, true),
        err(say(ok[1]), 'Picked the second cheapest of the contracts that are left.', why),
        err(say(ok[2]), 'Picked the dearest of the contracts that are left.', why),
      ],
    };
  }, 12),
  check(q) {
    const rows = q.prompt.tables?.[0]?.rows ?? [];
    const n = (s: string | undefined, i = 0) => Number([...(s ?? '').matchAll(/([\d.]+)%/g)][i]?.[1]);
    const [m, top, r] = [grab(q, /rate \+ ([\d.]+)%/), grab(q, /more than ([\d.]+)%/), grab(q, /rate to be ([\d.]+)%/)];
    const list = rows.map((x) => {
      if (x[0] === 'Swap') return { name: 'Swap', worst: n(x[1]) + m, now: n(x[1]) + m };
      const p = n(x[2]);
      const lo = x[0] === 'Collar' ? n(x[1], 1) : 0;
      return { name: x[0] ?? '', worst: n(x[1]) + m + p, now: Math.max(lo, Math.min(r, n(x[1]))) + m + p };
    }).filter((x) => x.worst <= top + 1e-9).sort((x, y) => x.now - y.now);
    return `${list[0]?.name}, with an expected cost of ${bps((list[0]?.now as number) * 100)}`;
  },
});

export const toolTemplates: Template[] = [collarCost, netPremium, zeroCost, collarFlow, parity, madeSwap, capOrSwap, byForecast, alongPath, underLimit].map((t) => twoMarks(t as Template));
