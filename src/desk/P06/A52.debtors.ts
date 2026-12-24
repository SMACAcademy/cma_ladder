/** A52.d1: a Branch Account by the debtors system, with goods at invoice price, returns by two roads, furniture and an imprest. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { simple } from './A55.kit';
import { given, money } from './A60.kit';
import { costIn, drawPrice, loadIn, loadNote, pickOffice, pickTerms, pickTown, share } from './A52.kit';
import { agrees, clean, figure, inr, num, step, unitsFor } from './kit';

const L = {
  s0: 'Branch stock on 1 April 2026, at invoice price', d0: 'Branch debtors on 1 April 2026', p0: 'Petty cash at the branch on 1 April 2026', f0: 'Branch furniture on 1 April 2026',
  sent: 'Goods sent to the branch, at invoice price', back: 'Goods returned by the branch, at invoice price', direct: 'Goods returned by branch customers straight to the head office, at invoice price',
  cash: 'Cash sales', credit: 'Credit sales', got: 'Cash received from debtors', discount: 'Discount allowed to debtors', bad: 'Bad debts written off', paid: 'Rent and salaries of the branch paid by the head office', petty: 'Petty expenses paid by the branch',
} as const;

function build(rng: Rng): DeskSheet | null {
  const t = pickTerms(rng);
  const [s0, sent, back, direct] = [drawPrice(rng, 30_000, 60_000, t), drawPrice(rng, 2_20_000, 3_40_000, t), drawPrice(rng, 5000, 12_000, t), drawPrice(rng, 3000, 9000, t)];
  const s1 = drawPrice(rng, 28_000, 62_000, t);
  const out = s0 + sent - back - s1;
  const cash = 1000 * Math.round((out * (0.3 + 0.2 * rng.next())) / 1000);
  const credit = out - cash;
  const [d0, d1] = [rng.step(18_000, 36_000, 500), rng.step(18_000, 40_000, 500)];
  const [discount, bad] = [rng.step(800, 2500, 100), rng.step(600, 2400, 100)];
  const got = d0 + credit - direct - discount - bad - d1;
  const fixed = rng.step(3000, 6000, 500);
  const petty = rng.step(1200, fixed - 500, 100);
  const f0 = rng.step(20_000, 50_000, 2000);
  const wear = f0 / 10;
  const load = (x: number) => loadIn(x, t);
  const [r0, r1, lSent, lBack] = [load(s0), load(s1), load(sent), load(back + direct)];
  const gross = load(out - direct);
  const paid = 500 * Math.round((gross * (0.3 + 0.25 * rng.next())) / 500);
  const profit = gross - paid - petty - discount - bad - wear;
  const net = costIn(sent - back - direct, t);
  if (!clean(r0, r1, lSent, lBack, profit, net, wear, got) || profit < 10_000 || s0 === s1 || d0 === d1 || back === direct) return null;
  const [office, town] = [pickOffice(rng), pickTown(rng)];

  return {
    prompt: {
      text: `${office} sends goods to its ${town} branch and keeps the accounts of the branch by the debtors system. The branch sells at the invoice price. It has petty cash on imprest: on 31 March 2027 the head office sent what had been spent in the year. The figures of the year ended 31 March 2027 are given below.\n\nFind the closing stock and the closing debtors with memorandum accounts. Then prepare the ${town} Branch Account and the Goods Sent to Branch Account in the books of ${office}.`,
      tables: [given([[L.s0, s0], [L.d0, d0], [L.p0, fixed], [L.f0, f0], [L.sent, sent], [L.back, back], [L.direct, direct], [L.cash, cash], [L.credit, credit], [L.got, got], [L.discount, discount], [L.bad, bad], [L.paid, paid], [L.petty, petty]])],
    },
    conventions: [`Goods are invoiced to the branch at ${t.words}.`, 'There was no shortage, surplus or loss of goods.', 'Furniture is depreciated at 10% a year.', 'All takings are sent to the head office. Goods returned by customers are included in the credit sales.'],
    checkpoints: [
      money('stock', 'Closing branch stock, at invoice price', s1, 'Goods that customers sent to the head office never came back to the branch.'),
      money('debtors', 'Closing branch debtors', d1, 'Five sums change what customers owe. One of them is a return.'),
      money('reserve', 'Stock reserve on 31 March 2027', r1, 'Take the load out of the closing stock.', (own) => load(own.stock ?? 0)),
      money('net', 'Goods sent, at cost, transferred to Purchases', net, 'Use net goods sent, after both kinds of return.'),
      money('profit', 'Profit of the branch', profit, 'Balance the Branch Account. Check that four loads are in it.', (own) => r0 + cash + got + back + direct + lSent + (own.stock ?? 0) + (own.debtors ?? 0) + fixed + f0 - wear - (s0 + d0 + fixed + f0 + sent + paid + petty + lBack + (own.reserve ?? 0))),
    ],
    answer: [
      {
        text: `**Memorandum accounts**`,
        tables: [
          simple('Memorandum Branch Stock Account, at invoice price', [['To Balance b/d', s0], ['To Goods sent', sent]], [['By Cash sales', cash], ['By Credit sales', credit], ['By Goods returned by the branch', back], ['By Balance c/d', s1]]),
          simple('Memorandum Branch Debtors Account', [['To Balance b/d', d0], ['To Credit sales', credit]], [['By Cash received', got], ['By Discount allowed', discount], ['By Bad debts', bad], ['By Goods returned to the head office', direct], ['By Balance c/d', d1]]),
        ],
      },
      {
        text: `**Books of ${office}**\n${loadNote(t)}`,
        tables: [
          simple(`${town} Branch Account`, [
            ['To Balance b/d, Stock', s0], ['To Balance b/d, Debtors', d0], ['To Balance b/d, Petty cash', fixed], ['To Balance b/d, Furniture', f0], ['To Goods Sent to Branch A/c', sent], ['To Bank A/c, rent and salaries', paid], ['To Bank A/c, imprest made good', petty], ['To Goods Sent to Branch A/c, load on returns', lBack], ['To Stock Reserve A/c, closing', r1], ['To General Profit and Loss A/c, profit', profit],
          ], [
            ['By Stock Reserve A/c, opening', r0], ['By Bank A/c, cash sales', cash], ['By Bank A/c, from debtors', got], ['By Goods Sent to Branch A/c, returned by the branch', back], ['By Goods Sent to Branch A/c, returned by customers', direct], ['By Goods Sent to Branch A/c, load', lSent], ['By Balance c/d, Stock', s1], ['By Balance c/d, Debtors', d1], ['By Balance c/d, Petty cash', fixed], ['By Balance c/d, Furniture', f0 - wear],
          ]),
          simple('Goods Sent to Branch Account', [[`To ${town} Branch A/c, returned by the branch`, back], [`To ${town} Branch A/c, returned by customers`, direct], [`To ${town} Branch A/c, load`, lSent], ['To Purchases A/c', net]], [[`By ${town} Branch A/c`, sent], [`By ${town} Branch A/c, load on returns`, lBack]]),
        ],
      },
      { text: `**Proof.** Load in goods sold: ${inr(gross)}. Less rent and salaries ${num(paid)}, petty expenses ${num(petty)}, discount ${num(discount)}, bad debts ${num(bad)} and depreciation ${num(wear)} = ${inr(profit)}.` },
    ],
    guide: [
      step(1, `Closing stock of ${inr(s1)} at invoice price`),
      step(1, `Closing debtors of ${inr(d1)}, after the goods sent straight to the head office`),
      step(1, 'Opening assets, goods sent and the two payments by the head office on the debit side'),
      step(1, 'Receipts, both kinds of return and the closing assets on the credit side'),
      step(1, `Loads of ${inr(r0)} and ${inr(lSent)} credited, ${inr(lBack)} and ${inr(r1)} debited`),
      step(0.5, `Furniture carried down at ${inr(f0 - wear)}, with no entry for depreciation, discount or bad debts`),
      step(0.5, `Profit of ${inr(profit)}`),
      step(1, `Goods Sent to Branch Account closed with ${inr(net)} to Purchases`),
    ],
    watch: [
      'Do not enter discount, bad debts, petty expenses or depreciation in the Branch Account. The closing balances have taken them in.',
      'Goods that customers sent to the head office make the debtors smaller, and leave the branch stock as it is.',
      'The sum sent for the imprest is debited, although petty cash is the same at both ends of the year.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const v = (k: keyof typeof L) => figure(s, L[k]);
  const m = share(s);
  const stock = v('s0') + v('sent') - v('back') - v('cash') - v('credit');
  const debtors = v('d0') + v('credit') - v('got') - v('discount') - v('bad') - v('direct');
  const sales = v('cash') + v('credit') - v('direct');
  return agrees(s, { stock, debtors, reserve: stock * m, net: (v('sent') - v('back') - v('direct')) * (1 - m), profit: sales * m - v('paid') - v('petty') - v('discount') - v('bad') - v('f0') * 0.1 });
}

export const debtorsUnit = unitsFor('A52')(1, 'Branch Account by the debtors system', 'Two memorandum accounts, the Branch Account and Goods Sent to Branch', { build, verify });
