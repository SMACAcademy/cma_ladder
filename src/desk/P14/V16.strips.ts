/** V16.d2: interest-only and principal-only certificates before and after a fall in rates that makes borrowers repay early. */
import { poolFlows } from '@/engine/investment/securitisation';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { agrees, at, f4, factors4, grab, near, num, onEdge, patient, step, unitsFor } from './V13.kit';
import { lakh, lakhs } from './V16.whole';

const CASTS = ['Nandini Home Finance', 'Suvarna Housing Credit', 'Girnar Home Loans', 'Alaknanda Housing Finance', 'Kapila Home Credit'] as const;
const YEARS = [0, 1, 2] as const;

function sums(pool: number, old: number, now: number, early: number) {
  const [plan, fast] = [poolFlows(pool, old, 3), poolFlows(pool, old, 3, [early / 100])];
  const worth = (xs: readonly number[], rate: number) => xs.map((x, i) => x * at(factors4(rate, 3), i));
  const whole = (xs: readonly number[]) => xs.map(near).reduce((a, b) => a + b, 0);
  const principal = (rows: typeof plan) => rows.map((y) => y.planned + y.prepaid);
  const interest = (rows: typeof plan) => rows.map((y) => y.interest);
  const parts = { io0: worth(interest(plan), old), po0: worth(principal(plan), old), io1: worth(interest(fast), now), po1: worth(principal(fast), now), ioHold: worth(interest(plan), now), poHold: worth(principal(plan), now) };
  const [io0, po0, io1, po1] = [parts.io0, parts.po0, parts.io1, parts.po1].map(whole) as [number, number, number, number];
  return { plan: { interest: interest(plan), principal: principal(plan) }, fast: { interest: interest(fast), principal: principal(fast) }, parts, io0, po0, io1, po1, hold: whole(parts.ioHold) + whole(parts.poHold) };
}

function build(rng: Rng): DeskSheet | null {
  const firm = rng.pick(CASTS);
  const pool = rng.step(15_000, 60_000, 3_000);
  const old = rng.pick([9, 10, 11, 12]);
  const now = old - rng.pick([2, 3]);
  const early = rng.pick([30, 40, 50, 60, 70]);
  const s = sums(pool, old, now, early);
  if (onEdge(...Object.values(s.parts).flat()) || [...s.fast.interest, ...s.fast.principal].some((x) => Math.abs(x - near(x)) > 1e-6)) return null;
  const [up, down] = [s.po1 - s.po0, s.io0 - s.io1];
  const both = s.io1 + s.po1;
  const cost = s.hold - both;
  if (up < 500 || down <= 0 || cost < 20) return null;
  const line = (xs: readonly number[]) => YEARS.map((y) => num(at(xs, y)));
  const work = (xs: readonly number[], rate: number) => YEARS.map((y) => `${num(at(xs, y))} × ${f4(at(factors4(rate, 3), y))}`).join(' + ');
  return {
    prompt: {
      text: `A trust holds home loans of ${lakh(pool)}, sold to it by ${firm}. The loans bear ${old}% a year and are to be paid back in three equal parts at the ends of years 1, 2 and 3. All interest goes to interest-only certificates (IO) and all principal to principal-only certificates (PO).\nToday investors ask ${old}% for both. Then market rates fall to ${now}%. Now borrowers are expected to repay ${early}% of what is still owed after the first instalment, at the end of year 1. The rest would be paid in two equal parts.\n\n(a) Show interest and principal of each year, as planned and after the fall in rates.\n(b) Value both kinds of certificates before and after the fall.\n(c) Who gains, who loses, and why?\n(d) What would both together be worth at ${now}% if nobody repaid early? What does the difference tell a holder of plain pass-through certificates?`,
      tables: [{ head: ['Factor', 'Year 1', 'Year 2', 'Year 3'], rows: [now, old].map((r) => [`${r}%`, ...factors4(r, 3).map(f4)]) }],
    },
    conventions: ['Leave out fees and losses. Work in lakhs of rupees, and round each present value to the nearest lakh.'],
    checkpoints: [
      lakhs('io0', 'IO before the fall', s.io0, 'Interest falls each year, as the loans are paid back.', undefined, 2),
      lakhs('po0', 'PO before the fall', s.po0, 'Three equal parts.', undefined, 2),
      lakhs('io1', 'IO after the fall', s.io1, 'Interest of years 2 and 3 is due only on what is still owed.', undefined, 2),
      lakhs('po1', 'PO after the fall', s.po1, 'Year 1 brings the first part and the early repayment.', undefined, 2),
      lakhs('up', 'Gain of PO', up, 'PO after the fall less PO before it.', (o) => (o.po1 ?? 0) - (o.po0 ?? 0), 3),
      lakhs('both', 'IO and PO together after the fall', both, 'Add the two values after the fall.', (o) => (o.io1 ?? 0) + (o.po1 ?? 0), 3),
    ],
    answer: [
      {
        text: `**(a) Payments of the pool**\nOwed after the first part: ${lakh((pool * 2) / 3)}. Repaid early: ${early}% of it, ${lakh((pool * 2 * early) / 300)}.`,
        tables: [{ head: ['₹ lakh', 'Year 1', 'Year 2', 'Year 3'], rows: [['Interest, planned', ...line(s.plan.interest)], ['Principal, planned', ...line(s.plan.principal)], ['Interest, after the fall', ...line(s.fast.interest)], ['Principal, after the fall', ...line(s.fast.principal)]] }],
      },
      { text: `**(b) Values**\nIO before: ${work(s.plan.interest, old)} = **${lakh(s.io0)}**.\nPO before: ${work(s.plan.principal, old)} = **${lakh(s.po0)}**.\nIO after: ${work(s.fast.interest, now)} = **${lakh(s.io1)}**.\nPO after: ${work(s.fast.principal, now)} = **${lakh(s.po1)}**.` },
      { text: `**(c) Who gains and who loses**\n**PO gains** ${lakh(up)}: its sum is fixed, it comes earlier, and it is discounted at a lower rate.\n**IO loses** ${lakh(down)}: interest stops on loans that have been repaid. The lower rate makes up only for a small part of this.` },
      { text: `**(d) Without early repayment**\nPlanned payments at ${now}%: **${lakh(s.hold)}**. With early repayment, both together are worth ${num(s.io1)} + ${num(s.po1)} = ${lakh(both)}. The difference is ${lakh(cost)}.\nA holder of pass-through certificates gets both streams. When rates fall, these certificates gain less than a bond with fixed dates, because the borrowers take a part of the gain by repaying early. The money that comes back can only be placed at ${now}%.` },
    ],
    guide: [
      step(1, `Early repayment of ${lakh((pool * 2 * early) / 300)} in year 1, and the rest in two equal parts`),
      step(1, 'Interest reckoned each year on what is still owed'),
      step(1, `Values before: IO ${lakh(s.io0)}, PO ${lakh(s.po0)}`),
      step(1, `Values after, at the new rate: IO ${lakh(s.io1)}, PO ${lakh(s.po1)}`),
      step(1, 'PO gains and IO loses, each with its reason'),
      step(1, `Both together ${lakh(s.hold)} without early repayment`),
      step(1, 'Pass-through certificates gain less than a bond, as money comes back when rates are low'),
    ],
    watch: ['Early repayment changes the interest of the next years, not that of year 1.', 'Use the new rate for all payments after the fall.', `Before the fall, IO and PO together must give the ${lakh(pool)} of the pool, apart from rounding.`],
  };
}

function verify(s: DeskSheet): boolean {
  const [pool, old, now, early] = [/home loans of ₹ ([\d,]+)/, /loans bear (\d+)%/, /rates fall to (\d+)%/, /repay (\d+)% of what/].map((r) => grab(s, r)) as [number, number, number, number];
  const x = sums(pool, old, now, early);
  return Math.abs(x.io0 + x.po0 - pool) <= 8 && x.po1 > x.po0 && x.io1 < x.io0 && x.hold > x.io1 + x.po1 && agrees(s, { io0: x.io0, po0: x.po0, io1: x.io1, po1: x.po1, up: x.po1 - x.po0, both: x.io1 + x.po1 });
}

export const stripsUnit = unitsFor('V16')(2, 'Interest only, principal only, and a fall in rates', 'Payments of a pool with and without early repayment, values of both strips before and after a fall in rates, and what this means for pass-through certificates', { build: patient(build, 500), verify });
