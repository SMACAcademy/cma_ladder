/** R17 figure templates on currency swaps: payments of a year and of the last year, saving from relative cost, rate after the swap, rupees saved, worth of a running swap (c7, c8). */
import { swapSaving, swapWorth } from '@/engine/markets/currencyHedge';
import { roundTo, toDecimals } from '@/engine/math/round';
import type { Template } from '../api';
import type { Rng } from '../rng';
import type { McqQuestion } from '@/content/types';
import {
  EUR, GBP, HALF_PER_CENT, PERCENT, RUPEES, USD, aOne, cap1, err, evenly, fc, fineTemplate, grab, inr, keyed, p2, patiently, pct, pickBank, plain, rs4, twoMarks, whole, type Ccy,
} from './R17.shared';

const HOMES = new Map<Ccy, readonly string[]>([[USD, ['Lakewood Tools', 'Bluestone Foods', 'Harbor Pumps']], [EUR, ['Linden Glas', 'Moulin Papier', 'Rheintal Motoren']], [GBP, ['Ashford Paints', 'Oakham Cycles', 'Thornbury China']]]);
const INDIAN = ['Kaveri Silks', 'Ajeya Castings', 'Udaya Pharma', 'Himgiri Tea', 'Vanaja Furniture', 'Chitrakoot Crafts'] as const;

interface Pair { c: Ccy; a: string; b: string; ah: number; af: number; bh: number; bf: number; saving: number }
/** A is Indian and wants foreign money, B is foreign and wants rupees. Rates in quarters or tenths of a per cent. */
function drawPair(rng: Rng, both: boolean): Pair {
  const c = rng.pick([USD, EUR, GBP]);
  const q = (x: number) => roundTo(x, 2);
  const [ah, bf] = [q(rng.int(32, 38) / 4), q(rng.int(14, 24) / 4)];
  // `both`: A is cheaper in both currencies, but by more in rupees.
  const f = both ? -rng.int(1, 4) / 4 : rng.int(1, 5) / 4;
  const h = both ? rng.int(5, 10) / 4 : rng.int(1, 6) / 4;
  return { c, a: rng.pick(INDIAN), b: rng.pick(HOMES.get(c) as readonly string[]), ah, bh: q(ah + h), bf, af: q(bf + f), saving: q(h + f) };
}
const SPLIT = 'All loans have a fixed rate. A per cent on rupees and a per cent on foreign money are counted alike.';
const ratesText = (p: Pair) => `${p.a} can borrow rupees at ${pct(p.ah)} and ${p.c.many} at ${pct(p.af)}. ${p.b} can borrow rupees at ${pct(p.bh)} and ${p.c.many} at ${pct(p.bf)}. ${p.a} needs ${p.c.many}, and ${p.b} needs rupees.`;
const readPair = (q: McqQuestion) => {
  const m = /rupees at ([\d.]+)% and [A-Za-z ]+ at ([\d.]+)%\. .*? rupees at ([\d.]+)% and [A-Za-z ]+ at ([\d.]+)%/.exec(q.prompt.text) as RegExpExecArray;
  return { ah: Number(m[1]), af: Number(m[2]), bh: Number(m[3]), bf: Number(m[4]) };
};

// ---------------------------------------------------------------- c7

const yearly = fineTemplate({
  id: 'R17.payments-of-a-currency-swap',
  conceptId: 'c7',
  difficulty: 'medium',
  format: RUPEES,
  apart: HALF_PER_CENT,
  build: patiently((rng) => {
    const last = rng.bool();
    const [c, years] = [rng.pick([USD, EUR, GBP]), rng.pick([3, 4, 5])];
    const s0 = rng.int(c.mid[0], c.mid[1]);
    const n = rng.int(2, 20) * 5_00_000;
    const [home, foreign] = [rng.int(16, 20) / 2, rng.int(6, 12) / 2];
    const s1 = roundTo(s0 * (1 + rng.int(20, 120) / 1000), 1);
    const [paid, got] = [(n * s0 * home) / 100, (n * foreign) / 100];
    const cap = last ? n * s0 : 0;
    const answer = paid + cap;
    if (!whole(paid) || !whole(got)) return null;
    const [bank, firm] = [pickBank(rng), rng.pick(INDIAN)];
    return {
      text: `${firm} has a loan of ${fc(c, n)} at ${pct(foreign)} a year for ${years} years. By a currency swap with ${bank} over the same time, it gives the ${c.many} to the bank at the start and gets rupees at the spot rate of ${rs4(s0)}. Each year, the bank pays the interest of the loan in ${c.many}, and the firm pays ${pct(home)} on the rupees. At the end, the two sums of capital are handed back. Spot at the end of year ${last ? years : 2} is ${rs4(s1)}. How many rupees does the firm pay to the bank at the end of ${last ? `the last year` : 'year 2'}?`,
      conventions: ['Interest is paid at the end of each year. Capital goes back at the rate of the start. There are no other charges.'],
      hints: ['Which sum in rupees did the firm get at the start?', last ? 'In the last year, capital goes back as well.' : 'What does the later spot rate change for the firm?'],
      working: [
        { title: 'Rupees at the start', text: `${plain(n)} × ${toDecimals(s0, 4)} = ${inr(n * s0)}` },
        { title: 'Interest', text: `× ${pct(home)} = ${inr(paid)}` },
        ...(last ? [{ title: 'With the capital', text: `${plain(paid)} + ${plain(n * s0)} = ${inr(answer)}` }] : []),
      ],
      explanation: `The bank pays ${fc(c, last ? got + n : got)} on this day, just what the firm owes its lender. So the later rate of ${rs4(s1)} does not touch the firm: its loan has become a debt in rupees at ${pct(home)}.`,
      answer,
      errors: keyed(rng, [
        err((n * s1 * home) / 100 + (last ? n * s1 : 0), 'Used the later spot rate.', 'All sums in rupees were fixed at the start.'),
        err(last ? paid : paid + n * s0, last ? 'Left out the capital.' : 'Handed the capital back too early.', last ? 'Both sums of capital go back at the end of the last year.' : `This happens at the end of year ${years}.`),
        err((n * s0 * foreign) / 100 + cap, `Used the rate on ${c.many}.`, 'The firm pays the rate on rupees.'),
        err((n * s0 * (home - foreign)) / 100 + cap, 'Set the two rates off.', 'Interest is paid in two currencies. Each side pays its own sum in full.'),
        err((n * s1 * foreign) / 100 + (last ? n * s1 : 0), 'Reckoned the loan without a swap.', 'This is what the bank’s payment is worth. The firm pays rupees.'),
      ], 3),
    };
  }, 80),
  check(q) {
    const sum = grab(q, /loan of \D+([\d,]+\d) at/) * grab(q, /spot rate of ₹ ([\d.]+\d)/);
    return Math.round((sum * grab(q, /firm pays ([\d.]+)%/)) / 100 + (/the last year\?/.test(q.prompt.text) ? sum : 0));
  },
});

const worth = fineTemplate({
  id: 'R17.worth-of-a-running-currency-swap',
  conceptId: 'c7',
  difficulty: 'complex',
  format: RUPEES,
  apart: HALF_PER_CENT,
  build: evenly((rng, gain) => {
    const c = rng.pick([USD, EUR, GBP]);
    const s0 = rng.int(c.mid[0] - 6, c.mid[1] - 6);
    const n = rng.int(2, 10) * 1_00_000;
    const [home, foreign] = [rng.int(16, 20) / 2, rng.int(6, 11) / 2];
    const [hy, fy] = [roundTo(home + rng.pick([-1, -0.5, 0.5, 1]), 1), roundTo(foreign + rng.pick([-1, -0.5, 0.5, 1]), 1)];
    const s1 = s0 + (gain ? rng.int(5, 10) : -rng.int(5, 10));
    const v = swapWorth({ foreign: n, home: n * s0, spot: s1, foreignCoupon: foreign, homeCoupon: home, foreignYield: fy, homeYield: hy, years: 1 });
    const answer = Math.abs(v.worth);
    if (v.worth > 0 !== gain || answer < 2_00_000 || Math.abs(answer - Math.floor(answer) - 0.5) < 0.02) return null;
    const [inF, outR] = [n * (1 + foreign / 100), n * s0 * (1 + home / 100)];
    return {
      text: `A currency swap has one year left. At its end, ${rng.pick(INDIAN)} will get ${fc(c, n)} with ${pct(foreign)} interest, and pay ${inr(n * s0)} with ${pct(home)} interest. Today, interest for one year is ${pct(fy)} on ${c.many} and ${pct(hy)} on rupees, and spot is ${rs4(s1)}. What is the ${gain ? 'worth of the swap for the firm' : 'loss that the swap means for the firm today'}?`,
      conventions: ['Discount each payment at the interest of its own currency, and change the foreign one at the spot rate of today. Round the result to the nearest rupee.'],
      hints: ['Look at two bonds: the firm owns one in foreign money and owes one in rupees.'],
      working: [
        { title: `Worth of the ${c.many}`, text: `${plain(inF)} ÷ ${toDecimals(1 + fy / 100, 3)} × ${toDecimals(s1, 4)} = ${inr(Math.round(v.foreignLeg))}` },
        { title: 'Worth of the rupees', text: `${plain(outR)} ÷ ${toDecimals(1 + hy / 100, 3)} = ${inr(Math.round(v.homeLeg))}` },
        { title: gain ? 'Worth' : 'Loss', text: inr(Math.round(answer)) },
      ],
      explanation: `The ${c.one} has ${gain ? 'risen' : 'fallen'} from ₹ ${s0} to ₹ ${s1} since the start, and the firm will get ${c.many}. For the ${gain ? 'firm, the partner’s credit now matters: this sum would be lost if the partner failed' : 'partner, the swap is worth just as much'}.`,
      answer,
      errors: keyed(rng, [
        err(Math.abs(inF * s1 - outR), 'Left out the discounting.', 'The payments are due in one year.'),
        err(Math.abs((inF * s0) / (1 + fy / 100) - v.homeLeg), 'Used the rate of the start.', `Today ${aOne(c)} is worth ${rs4(s1)}.`),
        err(n * Math.abs(s1 - s0), 'Counted the capital only.', 'Interest and discounting are missing.'),
        err(Math.abs((inF * s1) / (1 + hy / 100) - outR / (1 + fy / 100)), 'Exchanged the two discount rates.', 'Each currency has its own rate.'),
        err(Math.abs((inF * s1 - outR) / (1 + hy / 100)), 'Discounted both at the rupee rate.', `${cap1(c.many)} are discounted at the rate on ${c.many}.`),
      ], 4),
    };
  }, 120),
  check(q) {
    const n = grab(q, /will get \D+([\d,]+\d) with/);
    const inF = n * (1 + grab(q, /with ([\d.]+)% interest, and pay/) / 100);
    const out = grab(q, /pay ₹ ([\d,]+\d) with/) * (1 + grab(q, /pay ₹ [\d,]+ with ([\d.]+)%/) / 100);
    return Math.round(Math.abs((inF / (1 + grab(q, /one year is ([\d.]+)%/) / 100)) * grab(q, /spot is ₹ ([\d.]+\d)/) - out / (1 + grab(q, /and ([\d.]+)% on rupees/) / 100)));
  },
});

// ---------------------------------------------------------------- c8

const saving = fineTemplate({
  id: 'R17.saving-of-two-borrowers',
  conceptId: 'c8',
  difficulty: 'medium',
  format: PERCENT,
  apart: 0.05,
  build: evenly((rng, both) => {
    const p = drawPair(rng, both);
    const [gh, gf] = [p.bh - p.ah, p.bf - p.af];
    const answer = swapSaving({ home: p.ah, foreign: p.af }, { home: p.bh, foreign: p.bf });
    if (answer < 0.5) return null;
    return {
      text: `${ratesText(p)} Each of them borrows where it has the relative advantage, and they swap. How much do they save together, in per cent a year?`,
      conventions: [SPLIT],
      hints: ['Add up what both would pay without a swap, and then with it.'],
      working: [
        { title: 'Without a swap', text: `${pct(p.af)} + ${pct(p.bh)} = ${pct(p.af + p.bh)}` },
        { title: 'With a swap', text: `${p.a} borrows rupees, ${p.b} ${p.c.many}: ${pct(p.ah)} + ${pct(p.bf)} = ${pct(p.ah + p.bf)}` },
        { title: 'Saving', text: p2(answer) },
      ],
      explanation: `${both ? `${p.a} is cheaper in both currencies, by ${pct(gh)} in rupees and by ${pct(gf)} in ${p.c.many}. The difference of the gaps counts.` : `Each is cheaper in its own currency, by ${pct(gh)} and by ${pct(-gf)}. The two gaps add up.`} How it is shared depends on their contract.`,
      answer,
      errors: keyed(rng, [
        err(Math.abs(gh) + Math.abs(gf) === answer ? Math.abs(Math.abs(gh) - Math.abs(gf)) : Math.abs(gh) + Math.abs(gf), both ? 'Added the gaps.' : 'Took one gap off the other.', both ? 'Both gaps are in favour of the same firm, so their difference counts.' : 'Each firm is ahead in another currency, so the gaps add up.'),
        err(Math.abs(gh), 'Took the gap in rupees only.', `The gap in ${p.c.many} matters as well.`),
        err(Math.abs(gf), `Took the gap in ${p.c.many} only.`, 'The gap in rupees matters as well.'),
        err(answer / 2, 'Gave the share of one of them.', 'The saving of both together is asked for.'),
        err(answer + Math.abs(gh), 'Counted the gap in rupees twice.', 'Each gap counts once.'),
      ], 4),
    };
  }, 80),
  check(q) { const r = readPair(q); return r.af + r.bh - r.ah - r.bf; },
});

const after = fineTemplate({
  id: 'R17.rate-after-the-swap',
  conceptId: 'c8',
  difficulty: 'complex',
  format: PERCENT,
  apart: 0.04,
  build: evenly((rng, both) => {
    const p = drawPair(rng, both);
    const fee = rng.pick([0.1, 0.15, 0.2, 0.25]);
    const rest = p.saving - fee;
    const [x, y] = rng.pick([[1, 1], [2, 1], [3, 2], [1, 2]] as const);
    const share = (rest * x) / (x + y);
    const first = rng.bool();
    if (rest < 0.4 || Math.abs(share * 1000 - Math.round(share * 1000)) > 1e-6 || Math.abs((share * 100) % 1) > 1e-6) return null;
    const mine = first ? share : rest - share;
    const direct = first ? p.af : p.bh;
    const answer = roundTo(direct - mine, 4);
    const who = first ? p.a : p.b;
    const cur = first ? p.c.many : 'rupees';
    if (Math.abs(answer * 100 - Math.round(answer * 100)) > 1e-6) return null;
    return {
      text: `${ratesText(p)} They swap through a bank, which keeps ${pct(fee)} a year. ${x === y ? 'The rest of the saving is shared equally.' : `The rest of the saving is shared between ${p.a} and ${p.b} in the ratio ${x} : ${y}.`} Which rate on ${cur} does ${who} pay in the end?`,
      conventions: [SPLIT],
      hints: ['Find the saving of both together first.', `Then start from the rate on ${cur} that ${who} would pay without a swap.`],
      working: [
        { title: 'Saving', text: `${pct(p.af)} + ${pct(p.bh)} − ${pct(p.ah)} − ${pct(p.bf)} = ${pct(p.saving)}` },
        { title: 'After the bank', text: `${pct(p.saving)} − ${pct(fee)} = ${pct(rest)}` },
        { title: `Share of ${who}`, text: `${pct(rest)} × ${first ? x : y}/${x + y} = ${pct(mine)}` },
        { title: 'Rate', text: `${pct(direct)} − ${pct(mine)} = ${p2(answer)}` },
      ],
      explanation: `${who} borrows ${first ? 'rupees' : p.c.many} from its own lender, and the swap turns this into a debt in ${cur}. The bank earns its part for finding the partner and bearing the risk that one of them fails.`,
      answer,
      errors: keyed(rng, [
        err(direct - (p.saving * (first ? x : y)) / (x + y), 'Left out the part of the bank.', `Only ${pct(rest)} are shared.`),
        err(direct - rest, 'Gave the whole saving to one firm.', 'It is shared.'),
        err(direct - (rest - mine), 'Took the share of the other firm.', `The ratio is given for ${p.a} first.`),
        err(direct + fee, 'Added the fee to the direct rate.', 'The fee comes out of the saving.'),
        err((first ? p.ah : p.bf) - mine, `Started from the rate on ${first ? 'rupees' : p.c.many}.`, `${who} needs ${cur}. This is the rate to compare with.`),
        err(direct, 'Gave the rate without a swap.', 'The saving has to be taken off.'),
      ], 4),
    };
  }, 200),
  check(q) {
    const r = readPair(q);
    const t = q.prompt.text;
    const rest = r.af + r.bh - r.ah - r.bf - grab(q, /keeps ([\d.]+)%/);
    const ratio = /ratio (\d) : (\d)/.exec(t);
    const [x, y] = ratio === null ? [1, 1] : [Number(ratio[1]), Number(ratio[2])];
    return /rate on rupees/.test(t) ? r.bh - (rest * y) / (x + y) : r.af - (rest * x) / (x + y);
  },
});

const saved = fineTemplate({
  id: 'R17.rupees-saved-by-a-swap',
  conceptId: 'c8',
  difficulty: 'medium',
  format: RUPEES,
  apart: HALF_PER_CENT,
  build: evenly((rng, both) => {
    const p = drawPair(rng, both);
    const s = rng.int(p.c.mid[0], p.c.mid[1]);
    const n = rng.int(2, 20) * 5_00_000;
    const sum = n * s;
    const answer = (sum * p.saving) / 200;
    if (p.saving < 0.5 || !whole(answer)) return null;
    return {
      text: `${ratesText(p)} The sum is ${fc(p.c, n)}, or its worth in rupees at ${rs4(s)}. They swap and share the saving equally. How many rupees does ${p.b} save each year?`,
      conventions: [SPLIT],
      hints: ['Find the saving of both together in per cent.', `${p.b} has a debt in rupees after the swap.`],
      working: [
        { title: 'Saving', text: `${pct(p.af)} + ${pct(p.bh)} − ${pct(p.ah)} − ${pct(p.bf)} = ${pct(p.saving)}` },
        { title: `Share of ${p.b}`, text: pct(p.saving / 2) },
        { title: 'In rupees', text: `${plain(n)} × ${toDecimals(s, 4)} = ${inr(sum)}, × ${pct(p.saving / 2)} = ${inr(answer)}` },
      ],
      explanation: `${p.b} pays ${pct(p.bh - p.saving / 2)} on rupees instead of ${pct(p.bh)}. ${p.a} saves the same share, but in ${p.c.many}: ${fc(p.c, (n * p.saving) / 200)} a year.`,
      answer,
      errors: keyed(rng, [
        err(answer * 2, 'Took the saving of both.', 'It is shared equally.'),
        err((sum * Math.abs(p.bh - p.ah)) / 100, 'Took the gap in rupees.', `${p.b} saves its share of the common saving, and not the whole gap to the other firm.`),
        err((n * p.saving) / 200, `Gave the figure in ${p.c.many}.`, `${p.b} owes rupees after the swap.`),
        err((sum * (p.bh - p.bf)) / 100, `Compared interest on rupees with that on ${p.c.many}.`, `${p.b} needs rupees and pays interest on them in the end.`),
        err((sum * Math.abs(p.af - p.bf)) / 200, `Took half of the gap in ${p.c.many}.`, 'The gap in rupees belongs to the saving too.'),
      ], 4),
    };
  }, 80),
  check(q) {
    const r = readPair(q);
    return Math.round((grab(q, /sum is \D+([\d,]+\d), or/) * grab(q, /rupees at ₹ ([\d.]+\d)/) * (r.af + r.bh - r.ah - r.bf)) / 200);
  },
});

export const swapTemplates: Template[] = [yearly, worth, saving, after, saved].map(twoMarks);
