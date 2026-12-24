/** A88.d1: warranties by expected value with the provision account, a lawsuit with an insurer, and a claim that is only possible. */
import { chargeOfYear, expectedValue } from '@/engine/accounting/provisions';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { given, grab, money, pickCompany, statement } from './company.kit';
import { account, agrees, clean, figure, inr, num, step, unitsFor } from './kit';

const P = { open: 'Provision for warranties on 1 April 2026', old: 'Claims paid on goods sold before 1 April 2026', now: 'Claims paid on goods sold in 2026-27' } as const;

function build(rng: Rng): DeskSheet | null {
  const who = pickCompany(rng);
  const sold = 1000 * rng.int(6, 20);
  const [a, b] = [rng.pick([4, 5, 6, 8, 10]), rng.pick([1, 2, 3])];
  const small = 50 * rng.int(6, 14);
  const large = 100 * rng.int(20, 45);
  const all = expectedValue([{ chance: a, cost: sold * small }, { chance: b, cost: sold * large }]);
  const open = 10_000 * rng.int(20, 50);
  // The old warranties cost more or less than was provided for them.
  const old = open + 2000 * rng.pick([-1, 1]) * rng.int(3, 12);
  const now = 1000 * Math.round((all * rng.pick([0.2, 0.25, 0.3])) / 1000);
  const closing = all - now;
  const charge = chargeOfYear(open, old + now, closing);
  const damages = 20_000 * rng.int(30, 70);
  const insurer = (damages * rng.pick([40, 50, 60, 75])) / 100;
  const other = 10_000 * rng.int(20, 60);
  if (!clean(all, closing, charge, insurer) || closing < 100_000) return null;
  return {
    prompt: {
      text: `${who} sells heaters with a warranty for one year. In 2026-27 it sold ${num(sold)} heaters. From experience, ${a}% of the heaters have a small defect, which costs ${inr(small)} to repair, and ${b}% have a large one, which costs ${inr(large)}. All warranties on older goods have ended.\n\nIn December 2026 a customer was hurt by a heater. Lawyers think that the company will probably have to pay ${inr(damages)}. Its insurer has confirmed that it will pay ${inr(insurer)} of this as soon as the company settles, which is virtually certain. Another customer claims ${inr(other)} for lost business. Lawyers think that this claim will probably fail, though a loss is not remote.\n\n(a) Prepare the provision for warranties account for 2026-27.\n(b) Find the net expense for the customer who was hurt, and show what appears in the balance sheet on 31 March 2027 and in the notes.`,
      tables: [given([[P.open, open], [P.old, old], [P.now, now]])],
    },
    conventions: ['All claims are paid out of the provision. Leave out discounting.', 'Ind AS 37 and AS 29 lead to the same figures here.'],
    checkpoints: [
      money('all', 'Expected cost of repairs on all heaters sold in 2026-27', all, 'Weigh each kind of defect by its share of the heaters sold.'),
      money('closing', 'Provision for warranties on 31 March 2027', closing, 'What is still owed on the heaters of this year.', (o) => (o.all ?? 0) - now),
      money('charge', 'Charge for warranties in 2026-27', charge, 'What the account needs on its credit side to reach the closing provision.', (o) => (o.closing ?? 0) - open + old + now),
      money('net', 'Net expense for the customer who was hurt', damages - insurer, 'The money from the insurer is virtually certain.'),
      money('total', 'Total of the two provisions in the balance sheet', closing + damages, 'The insurance money is an asset of its own.', (o) => (o.closing ?? 0) + damages),
    ],
    answer: [
      {
        text: `**1. Provision needed for warranties**\nSmall defects: ${num(sold)} × ${a}% × ${num(small)} = ${inr((sold * a * small) / 100)}.\nLarge defects: ${num(sold)} × ${b}% × ${num(large)} = ${inr((sold * b * large) / 100)}.\nExpected cost: ${inr(all)}. Of this ${inr(now)} has been paid, so **${inr(closing)}** is still owed.`,
      },
      {
        text: `**2. The account**\nThe charge is ${num(closing)} + ${num(old + now)} − ${num(open)} = ${inr(charge)}.`,
        tables: [
          account(`Provision for Warranties Account of ${who}`, ['₹'], [['Bank: claims on older goods', old], ['Bank: claims on goods of 2026-27', now], ['Balance c/d', closing]], [['Balance b/d', open], ['Profit and Loss', charge]]),
        ],
      },
      {
        text: `**3. The customer who was hurt**\nA duty exists from a past event, and a payment is probable, so ${inr(damages)} is provided. The insurance money is virtually certain, so ${inr(insurer)} is recorded as an asset. Net expense: **${inr(damages - insurer)}**.`,
      },
      {
        text: '**4. Balance sheet and notes**',
        tables: [
          statement(`Extract of the balance sheet of ${who} on 31 March 2027`, [
            ['Provision for warranties', closing],
            ['Provision for damages', damages],
            ['**Provisions**', closing + damages],
            ['Asset: insurance money to be received', insurer],
          ]),
        ],
      },
      { text: `In the notes: a contingent liability of ${inr(other)} for the claim that will probably fail. It is not recorded, as a payment is possible and not probable.` },
    ],
    guide: [
      step(1, `Expected value of repairs: ${inr(all)}`),
      step(1, `Closing provision for warranties: ${inr(closing)}, after claims already paid`),
      step(1, `Account with both kinds of claims, and a charge of ${inr(charge)}`),
      step(1, 'Damages provided in full, with the reason'),
      step(1, 'Insurance money as a separate asset, as it is virtually certain'),
      step(1, `Net expense of ${inr(damages - insurer)}, and provisions of ${inr(closing + damages)}`),
      step(1, 'Other claim disclosed as a contingent liability and not recorded'),
    ],
    watch: [
      'Older warranties cost a different sum than was provided. The difference goes into the charge of this year, and earlier years are not changed.',
      'Do not deduct the insurance money from the provision in the balance sheet.',
      'Most heaters have no defect. That is no reason to provide nothing, as the heaters are looked at together.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const g = (re: RegExp) => grab(s, re);
  const sold = g(/it sold ([\d,]+) heaters/);
  const all = sold * ((g(/experience, (\d+)%/) / 100) * g(/small defect, which costs ₹ ([\d,]+)/) + (g(/and (\d+)% have a large/) / 100) * g(/large one, which costs ₹ ([\d,]+)/));
  const [open, old, now] = [figure(s, P.open), figure(s, P.old), figure(s, P.now)];
  const [damages, insurer] = [g(/have to pay ₹ ([\d,]+)/), g(/will pay ₹ ([\d,]+) of this/)];
  // Expense of the year: repairs of this year's goods, and what the older goods cost above or below their provision.
  return agrees(s, { all, closing: all - now, charge: all + (old - open), net: damages - insurer, total: all - now + damages });
}

export const warrantyUnit = unitsFor('A88')(1, 'Warranties and two claims', 'The provision account, the balance sheet and the notes', { build, verify });
