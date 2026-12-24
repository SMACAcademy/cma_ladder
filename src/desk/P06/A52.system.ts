/** A52.d2 and A52.d3: the stock and debtors system, with losses and a claim, and with dearer credit sales and a count of stock. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { simple } from './A55.kit';
import { given, grab, money } from './A60.kit';
import { costIn, drawPrice, loadIn, loadNote, pickCostPlus, pickOffice, pickTerms, pickTown, share } from './A52.kit';
import { agrees, clean, figure, inr, num, step, unitsFor } from './kit';

const unitOf = unitsFor('A52');
const L = {
  s0: 'Branch stock on 1 April 2026, at invoice price', d0: 'Branch debtors on 1 April 2026', sent: 'Goods sent to the branch, at invoice price', back: 'Goods returned by the branch, at invoice price',
  cash: 'Cash sales', credit: 'Credit sales', returns: 'Goods returned by customers to the branch', got: 'Cash received from debtors', bad: 'Bad debts written off', paid: 'Branch expenses paid', count: 'Branch stock counted on 31 March 2027, at invoice price',
} as const;

// ---------------------------------------------------------------- d2: normal loss, fire and claim

function buildLosses(rng: Rng): DeskSheet | null {
  const t = pickTerms(rng);
  const [s0, sent, back, returns] = [drawPrice(rng, 30_000, 60_000, t), drawPrice(rng, 2_20_000, 3_40_000, t), drawPrice(rng, 4000, 11_000, t), drawPrice(rng, 3000, 9000, t)];
  const [s1, normal, fire] = [drawPrice(rng, 26_000, 56_000, t), drawPrice(rng, 1500, 5000, t), drawPrice(rng, 14_000, 34_000, t)];
  const net = s0 + sent - back - s1 - normal - fire;
  const cash = 1000 * Math.round((net * (0.3 + 0.2 * rng.next())) / 1000);
  const credit = net + returns - cash;
  const [d0, d1] = [rng.step(16_000, 36_000, 500), rng.step(18_000, 40_000, 500)];
  const bad = rng.step(700, 2800, 100);
  const got = d0 + credit - returns - bad - d1;
  const load = (x: number) => loadIn(x, t);
  const cost = costIn(fire, t);
  const claim = 500 * Math.round((cost * (0.45 + 0.3 * rng.next())) / 500);
  const loss = cost - claim;
  const [r0, r1, lNet] = [load(s0), load(s1), load(sent - back)];
  const gross = r0 + lNet - r1 - normal - load(fire);
  const paid = 500 * Math.round((gross * (0.3 + 0.2 * rng.next())) / 500);
  const profit = gross - loss - paid - bad;
  if (!clean(r0, r1, lNet, gross, loss, profit, got) || profit < 8000 || s0 === s1 || normal === returns) return null;
  const [office, town] = [pickOffice(rng), pickTown(rng)];

  return {
    prompt: {
      text: `${office} keeps the accounts of its ${town} branch by the stock and debtors system. The branch sells at the invoice price. In the year ended 31 March 2027 goods invoiced at ${inr(normal)} were lost by usual breakage, and goods invoiced at ${inr(fire)} were burnt in a fire. The insurer admitted a claim for ${inr(claim)}. The other figures of the year are given below.\n\nPrepare the Branch Stock, Goods Sent to Branch, Branch Debtors, Branch Adjustment, and Branch Profit and Loss Accounts in the books of ${office}.`,
      tables: [given([[L.s0, s0], [L.d0, d0], [L.sent, sent], [L.back, back], [L.cash, cash], [L.credit, credit], [L.returns, returns], [L.got, got], [L.bad, bad], [L.paid, paid]])],
    },
    conventions: [`Goods are invoiced to the branch at ${t.words}.`, 'Usual breakage is charged in full to the Branch Adjustment Account.', 'There was no other shortage or surplus.'],
    checkpoints: [
      money('stock', 'Closing branch stock, at invoice price', s1, 'Balance the Branch Stock Account. Goods leave it in five ways.'),
      money('debtors', 'Closing branch debtors', d1, 'Balance the Branch Debtors Account.'),
      money('gross', 'Gross profit, from the Branch Adjustment Account', gross, 'The breakage is charged at its whole figure, the fire only with its load.', (own) => r0 + lNet - load(own.stock ?? 0) - normal - load(fire)),
      money('fire', 'Loss by fire charged to Branch Profit and Loss', loss, 'Begin from the cost of the goods, and not from their invoice price.'),
      money('profit', 'Net profit of the branch', profit, 'Charge the fire, the expenses and the bad debts against the gross profit.', (own) => (own.gross ?? 0) - (own.fire ?? 0) - paid - bad),
    ],
    answer: [
      {
        text: `**Working notes.** ${loadNote(t)}\nGoods burnt: load ${inr(load(fire))}, cost ${inr(cost)}. Net loss: ${num(cost)} − ${num(claim)} = ${inr(loss)}.`,
      },
      {
        text: `**Ledger of ${office}**`,
        tables: [
          simple('Branch Stock Account, at invoice price', [['To Balance b/d', s0], ['To Goods Sent to Branch A/c', sent], ['To Branch Debtors A/c, returns', returns]], [['By Bank A/c, cash sales', cash], ['By Branch Debtors A/c, credit sales', credit], ['By Goods Sent to Branch A/c, returned', back], ['By Branch Adjustment A/c, usual breakage', normal], ['By Loss by Fire A/c', fire], ['By Balance c/d', s1]]),
          simple('Goods Sent to Branch Account', [['To Branch Stock A/c, returned', back], ['To Branch Adjustment A/c, load', lNet], ['To Purchases A/c', sent - back - lNet]], [['By Branch Stock A/c', sent]]),
          simple('Branch Debtors Account', [['To Balance b/d', d0], ['To Branch Stock A/c, credit sales', credit]], [['By Bank A/c', got], ['By Branch Stock A/c, returns', returns], ['By Branch Profit and Loss A/c, bad debts', bad], ['By Balance c/d', d1]]),
          simple('Loss by Fire Account', [['To Branch Stock A/c', fire]], [['By Branch Adjustment A/c, load', load(fire)], ['By Insurance Company, claim', claim], ['By Branch Profit and Loss A/c', loss]]),
          simple('Branch Adjustment Account', [['To Branch Stock A/c, usual breakage', normal], ['To Loss by Fire A/c, load', load(fire)], ['To Stock Reserve A/c, closing', r1], ['To Branch Profit and Loss A/c, gross profit', gross]], [['By Stock Reserve A/c, opening', r0], ['By Goods Sent to Branch A/c, load', lNet]]),
          simple('Branch Profit and Loss Account', [['To Loss by Fire A/c', loss], ['To Branch Expenses A/c', paid], ['To Branch Debtors A/c, bad debts', bad], ['To General Profit and Loss A/c, net profit', profit]], [['By Branch Adjustment A/c, gross profit', gross]]),
        ],
      },
    ],
    guide: [
      step(1, `Branch Stock at invoice price, with a closing balance of ${inr(s1)}`),
      step(1, `Goods Sent to Branch split into load of ${inr(lNet)} and cost of ${inr(sent - back - lNet)}`),
      step(1, `Branch Debtors with a closing balance of ${inr(d1)}`),
      step(1, `Goods burnt split into load of ${inr(load(fire))}, claim and net loss of ${inr(loss)}`),
      step(1, 'Breakage charged in full to Branch Adjustment, with both stock reserves on the right sides'),
      step(1, `Gross profit of ${inr(gross)}`),
      step(1, `Loss by fire, expenses and bad debts charged: net profit of ${inr(profit)}`),
    ],
    watch: [
      'Set the claim against the cost of the goods burnt, and not against their invoice price.',
      'Bad debts belong to Branch Profit and Loss. There is no load in them.',
      'Goods that customers bring back are a debit to Branch Stock.',
    ],
  };
}

function verifyLosses(s: DeskSheet): boolean {
  const v = (k: keyof typeof L) => figure(s, L[k]);
  const m = share(s);
  const [normal, fire, claim] = [grab(s, /goods invoiced at ₹ ([\d,]+) were lost/), grab(s, /goods invoiced at ₹ ([\d,]+) were burnt/), grab(s, /claim for ₹ ([\d,]+)/)];
  const sales = v('cash') + v('credit') - v('returns');
  const stock = v('s0') + v('sent') - v('back') - sales - normal - fire;
  // Sales less the cost of what was sold and of the breakage.
  const gross = sales - (sales + normal) * (1 - m);
  const loss = fire * (1 - m) - claim;
  return agrees(s, { stock, debtors: v('d0') + v('credit') - v('returns') - v('bad') - v('got'), gross, fire: loss, profit: gross - loss - v('paid') - v('bad') });
}

export const lossesUnit = unitOf(2, 'Stock and debtors system with losses', 'Branch ledger with usual breakage, a fire and an insurance claim', { build: buildLosses, verify: verifyLosses });

// ---------------------------------------------------------------- d3: dearer credit sales, a direct return, and a count

function buildCount(rng: Rng): DeskSheet | null {
  const t = pickCostPlus(rng);
  const p = rng.pick([10, 20, 25]);
  const [s0, sent, s1] = [drawPrice(rng, 30_000, 60_000, t), drawPrice(rng, 2_20_000, 3_40_000, t), drawPrice(rng, 26_000, 56_000, t)];
  const short = rng.bool(0.7);
  const gap = drawPrice(rng, 1500, 6000, t);
  const direct = drawPrice(rng, 4000, 12_000, t);
  const out = s0 + sent - s1 + (short ? -gap : gap);
  const cash = 1000 * Math.round((out * (0.3 + 0.2 * rng.next())) / 1000);
  const goods = out - cash;
  const credit = (goods * (100 + p)) / 100;
  const back = (direct * (100 + p)) / 100;
  const [extra, extraBack] = [credit - goods, back - direct];
  const load = (x: number) => loadIn(x, t);
  const [r0, r1, lNet] = [load(s0), load(s1), load(sent - direct)];
  const sign = short ? 1 : -1;
  const gross = r0 + lNet + extra - extraBack - r1 - sign * load(gap);
  const paid = 500 * Math.round((gross * (0.35 + 0.2 * rng.next())) / 500);
  const profit = gross - sign * costIn(gap, t) - paid;
  if (!clean(r0, r1, lNet, extra, extraBack, gross, profit, credit, back) || credit % 100 !== 0 || profit < 8000 || s0 === s1) return null;
  const [office, town] = [pickOffice(rng), pickTown(rng)];
  const word = short ? 'shortage' : 'surplus';

  return {
    prompt: {
      text: `${office} invoices goods to its ${town} branch and keeps the accounts by the stock and debtors system. Cash customers pay the invoice price. Credit customers are charged ${p}% above the invoice price. One credit customer, who had been charged ${inr(back)}, sent these goods straight to the head office. The figures of the year ended 31 March 2027 are given below.\n\nPrepare the Branch Stock Account, the Branch Adjustment Account and the Branch Profit and Loss Account. Say whether goods are short or in excess, and by how much at invoice price.`,
      tables: [given([[L.s0, s0], [L.sent, sent], [L.cash, cash], [L.credit, credit], [L.paid, paid], [L.count, s1]])],
    },
    conventions: [`Goods are invoiced to the branch at ${t.words}.`, 'Credit sales are given at the prices charged, before the goods returned.', 'A shortage or surplus is not normal: its load goes to Branch Adjustment and its cost to Branch Profit and Loss.'],
    checkpoints: [
      money('extra', 'Extra charged on all credit sales, above the invoice price', extra, `The price charged is ${100 + p} parts, of which ${p} are extra.`),
      money('gap', 'Shortage or surplus of goods, at invoice price', gap, 'Enter the extra price in Branch Stock first. Then compare with the count.', (own) => sign * (s0 + sent + (own.extra ?? 0) - cash - credit - s1)),
      money('gross', 'Gross profit, from the Branch Adjustment Account', gross, 'Two loads and an extra are credited. What is taken back for the goods returned?', (own) => r0 + lNet + (own.extra ?? 0) - extraBack - r1 - sign * load(own.gap ?? 0)),
      money('profit', 'Net profit of the branch', profit, 'Enter the shortage or surplus at cost, and the expenses.', (own) => (own.gross ?? 0) - sign * costIn(own.gap ?? 0, t) - paid),
    ],
    answer: [
      {
        text: [
          `**Working notes.** ${loadNote(t)}`,
          `Extra on credit sales: ${num(credit)} × ${p} ÷ ${100 + p} = ${inr(extra)}.`,
          `Goods returned straight to the head office: charged ${num(back)}, invoice price ${num(back)} × 100 ÷ ${100 + p} = ${inr(direct)}, extra ${inr(extraBack)}.`,
          `Load on net goods sent: on ${num(sent)} − ${num(direct)} = ${inr(lNet)}.`,
        ].join('\n'),
      },
      {
        text: `**Ledger of ${office}**`,
        tables: [
          simple('Branch Stock Account, at invoice price', [['To Balance b/d', s0], ['To Goods Sent to Branch A/c', sent], ['To Branch Adjustment A/c, extra price', extra], ['To Stock Surplus A/c', short ? 0 : gap]], [['By Bank A/c, cash sales', cash], ['By Branch Debtors A/c, credit sales', credit], ['By Stock Shortage A/c', short ? gap : 0], ['By Balance c/d, by count', s1]]),
          simple('Branch Adjustment Account', [['To Branch Debtors A/c, extra on goods returned', extraBack], ['To Stock Shortage A/c, load', short ? load(gap) : 0], ['To Stock Reserve A/c, closing', r1], ['To Branch Profit and Loss A/c, gross profit', gross]], [['By Stock Reserve A/c, opening', r0], ['By Goods Sent to Branch A/c, load', lNet], ['By Branch Stock A/c, extra price', extra], ['By Stock Surplus A/c, load', short ? 0 : load(gap)]]),
          simple('Branch Profit and Loss Account', [['To Stock Shortage A/c, cost', short ? costIn(gap, t) : 0], ['To Branch Expenses A/c', paid], ['To General Profit and Loss A/c, net profit', profit]], [['By Branch Adjustment A/c, gross profit', gross], ['By Stock Surplus A/c, cost', short ? 0 : costIn(gap, t)]]),
        ],
      },
      { text: `**Result.** There is a ${word} of goods of ${inr(gap)} at invoice price, or ${inr(costIn(gap, t))} at cost.\nThe goods returned were debited to Goods Sent to Branch with ${inr(direct)} and to Branch Adjustment with ${inr(extraBack)}, and credited to Branch Debtors with ${inr(back)}. Branch Stock is not touched, as the goods did not come back to the branch.` },
    ],
    guide: [
      step(1, `Extra of ${inr(extra)} on credit sales, debited to Branch Stock`),
      step(1, 'Goods, sales and the stock counted on the right sides of Branch Stock, at one price'),
      step(1, `A ${word} of ${inr(gap)} found as the balancing figure`),
      step(1, `Goods returned to the head office: ${inr(direct)} at invoice price, and extra of ${inr(extraBack)} taken back`),
      step(1, `Load on net goods sent of ${inr(lNet)}, and both stock reserves`),
      step(1, `The load of the ${word} in Branch Adjustment: gross profit of ${inr(gross)}`),
      step(1, `The cost of the ${word} and the expenses: net profit of ${inr(profit)}`),
    ],
    watch: [
      'If the extra on credit sales is not entered first, a false balancing figure appears in Branch Stock.',
      `The extra is ${p} parts in ${100 + p} of the price charged, not ${p}% of it.`,
      'Goods returned to the head office leave Goods Sent to Branch at invoice price, whatever the customer was charged.',
    ],
  };
}

function verifyCount(s: DeskSheet): boolean {
  const v = (k: keyof typeof L) => figure(s, L[k]);
  const m = share(s);
  const p = grab(s, /charged (\d+)% above/) / 100;
  const back = grab(s, /had been charged ₹ ([\d,]+)/);
  const credit = v('credit') / (1 + p);
  const missing = v('s0') + v('sent') - v('cash') - credit - v('count');
  // Sales kept, less the cost of the goods sold and kept.
  const gross = v('cash') + v('credit') - back - (v('cash') + credit - back / (1 + p)) * (1 - m);
  return agrees(s, { extra: v('credit') - credit, gap: Math.abs(missing), gross, profit: gross - missing * (1 - m) - v('paid') });
}

export const countUnit = unitOf(3, 'Dearer credit sales, and a count of stock', 'Branch Stock, Branch Adjustment, and Branch Profit and Loss', { build: buildCount, verify: verifyCount });
