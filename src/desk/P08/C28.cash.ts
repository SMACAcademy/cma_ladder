/** C28.d3 and C28.d4: a cash budget for three months with delays, and one with discount, bad debts and an overdraft. */
import { cashBalances, spread } from '@/engine/costing/budget';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { agrees, clean, figure, inr, num, pickFirm, step, unitsFor } from './kit';
import { grab, rupeeCheck, statement } from './C22.kit';

const unitOf = unitsFor('C28');
const sum = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);
const pc = (x: number, p: number) => (x * p) / 100;
type Three = [number, number, number];
/** Two months before the budget, then its three months. */
const YEARS = [['February', 'March', 'April', 'May', 'June'], ['May', 'June', 'July', 'August', 'September'], ['August', 'September', 'October', 'November', 'December']] as const;
const plan = (rng: Rng, from: number, to: number, unit: number) => [0, 1, 2, 3, 4].map(() => unit * rng.int(from, to));

// ---------------------------------------------------------------- d3

const LATE = [['One quarter', 25], ['One fifth', 20], ['Half', 50]] as const;

function buildCash(rng: Rng): DeskSheet | null {
  const five = rng.pick(YEARS);
  const three = five.slice(2) as unknown as [string, string, string];
  const sales = plan(rng, 20, 45, 10_000);
  const buys = plan(rng, 10, 22, 10_000);
  const wages = plan(rng, 40, 80, 1000);
  const over = plan(rng, 40, 70, 1000);
  const depreciation = 1000 * rng.int(5, 12);
  const cash = rng.pick([10, 20, 25, 40, 50]);
  const [word, late] = rng.pick(LATE);
  const open = 5000 * rng.int(6, 20);
  const machine = 20_000 * rng.int(4, 10);
  const old = 5000 * rng.int(2, 7);
  const tax = 5000 * rng.int(3, 9);
  // Credit sales come in two months later, suppliers are paid after one month.
  const now = sales.slice(2).map((x) => pc(x, cash)) as Three;
  const credit = sales.slice(0, 3).map((x) => pc(x, 100 - cash)) as Three;
  const steel = buys.slice(1, 4) as Three;
  const pay = spread(wages, [100 - late, late]).slice(2) as Three;
  const costs = over.slice(2).map((x) => x - depreciation) as Three;
  const [sold, press, taxes]: [Three, Three, Three] = [[0, old, 0], [0, machine, 0], [0, 0, tax]];
  const receipts = now.map((x, i) => x + (credit[i] as number) + (sold[i] as number)) as Three;
  const payments = steel.map((x, i) => x + (pay[i] as number) + (costs[i] as number) + (press[i] as number) + (taxes[i] as number)) as Three;
  const close = cashBalances(open, receipts.map((r, i) => ({ receipts: r, payments: payments[i] as number }))) as Three;
  if (!clean(...now, ...credit, ...pay) || close.some((x) => x < 8000 || x > 4_00_000) || new Set(sales).size < 5 || new Set(buys.slice(1)).size < 4 || new Set(close).size < 3) return null;
  const opens = [open, close[0], close[1]];
  return {
    prompt: {
      text: `Prepare a cash budget for ${pickFirm(rng)} for ${three[0]} to ${three[2]} from these plans.\n\n1. ${cash}% of the sales are for cash. Credit customers pay two months after the sale.\n2. Suppliers are paid one month after the purchase.\n3. ${word} of each month’s wages is paid in the next month, and the rest at once.\n4. The overheads include depreciation of ${inr(depreciation)} a month. The rest is paid in the same month.\n5. A new machine costing ${inr(machine)} is bought and paid for in ${three[1]}. The old one, which stands in the books at ${inr(old + 10_000)}, is sold for ${inr(old)} cash in the same month.\n6. Income tax of ${inr(tax)} is paid in ${three[2]}.\n7. The cash balance on 1 ${three[0]} is ${inr(open)}.`,
      tables: [{ caption: 'Plans (₹)', head: ['Month', 'Sales', 'Purchases', 'Wages', 'Overheads'], rows: five.map((m, i) => [m, ...[sales, buys, wages, over].map((x) => num(x[i] as number))]) }],
    },
    conventions: ['All customers pay in full.', 'All purchases are on credit.'],
    checkpoints: [
      rupeeCheck('receipts', `Total receipts of ${three[0]}`, receipts[0], `Cash sales of the month, and the credit sales of ${five[0]}.`),
      rupeeCheck('wages', `Wages paid in ${three[1]}`, pay[1], `A part for ${three[1]} and a part for ${three[0]}.`),
      rupeeCheck('payments', `Total payments of ${three[1]}`, payments[1], 'Suppliers, wages, overheads without depreciation, and the machine.', (own) => steel[1] + (own.wages ?? 0) + costs[1] + machine),
      rupeeCheck('close1', `Closing balance of ${three[0]}`, close[0], 'Opening balance + receipts − payments.', (own) => open + (own.receipts ?? 0) - payments[0]),
      rupeeCheck('close2', `Closing balance of ${three[1]}`, close[1], `Start from the closing balance of ${three[0]}.`, (own) => (own.close1 ?? 0) + receipts[1] - (own.payments ?? 0)),
      rupeeCheck('close3', `Closing balance of ${three[2]}`, close[2], `Start from the closing balance of ${three[1]}.`, (own) => (own.close2 ?? 0) + receipts[2] - payments[2]),
    ],
    answer: [
      {
        text: [
          '**Working notes**',
          `1. Cash sales: ${cash}% of ${sales.slice(2).map((x) => inr(x)).join(', ')} = ${now.map((x) => inr(x)).join(', ')}.`,
          `2. Credit sales collected after two months: ${100 - cash}% of the sales of ${five.slice(0, 3).join(', ')} = ${credit.map((x) => inr(x)).join(', ')}.`,
          `3. Wages: ${100 - late}% of the month and ${late}% of the month before. For ${three[0]}: ${inr(pc(wages[2] as number, 100 - late))} + ${inr(pc(wages[1] as number, late))} = ${inr(pay[0])}. For ${three[1]}: ${inr(pc(wages[3] as number, 100 - late))} + ${inr(pc(wages[2] as number, late))} = ${inr(pay[1])}. For ${three[2]}: ${inr(pc(wages[4] as number, 100 - late))} + ${inr(pc(wages[3] as number, late))} = ${inr(pay[2])}.`,
          `4. Overheads are shown without the depreciation of ${inr(depreciation)}. The loss of ${inr(10_000)} on the old machine is left out too, because no money moves.`,
        ].join('\n'),
      },
      {
        text: '**Cash budget**',
        tables: [statement(`Cash budget for ${three[0]} to ${three[2]} (₹)`, three, [
          ['**Opening balance**', ...opens],
          ['Cash sales', ...now],
          ['Collected from credit customers', ...credit],
          ['Sale of the old machine', ...sold],
          ['**Total receipts**', ...receipts],
          ['Paid to suppliers', ...steel],
          ['Wages', ...pay],
          ['Overheads without depreciation', ...costs],
          ['New machine', ...press],
          ['Income tax', ...taxes],
          ['**Total payments**', ...payments],
          ['**Closing balance**', ...close],
        ])],
      },
    ],
    guide: [
      step(1, `Cash sales of the three months: ${now.map((x) => inr(x)).join(', ')}`),
      step(1, `Credit sales collected two months late, from ${five[0]} on`),
      step(0.5, 'Suppliers paid for the purchases of the month before'),
      step(1, `Wages of ${pay.map((x) => inr(x)).join(', ')}`),
      step(1, 'Overheads without depreciation'),
      step(1, `New machine, sale of the old one at ${inr(old)}, and tax, each in the right month`),
      step(1, `Closing balances of ${close.map((x) => inr(x)).join(', ')}, each carried into the next month`),
      step(0.5, 'Proper form: a heading, a column for each month, and totals of receipts and payments'),
    ],
    watch: [
      'Read every credit period with care. Here customers take two months, but suppliers are paid after one.',
      `The old machine brings in ${inr(old)}. Its value in the books and the loss do not belong here.`,
      'Do not add up the opening balances of the three months. Only the first one is new money.',
    ],
  };
}

const column = (s: DeskSheet, c: number): number[] => (s.prompt.tables?.[0]?.rows ?? []).map((r) => Number((r[c] ?? '').replace(/,/g, '')));

function verifyCash(s: DeskSheet): boolean {
  const [sales, buys, wages, over] = [1, 2, 3, 4].map((c) => column(s, c)) as [number[], number[], number[], number[]];
  const c = grab(s, /(\d+)% of the sales are/) / 100;
  const late = /One quarter/.test(s.prompt.text) ? 0.25 : /One fifth/.test(s.prompt.text) ? 0.2 : 0.5;
  const paid = (i: number) => (wages[i] as number) + late * ((wages[i - 1] as number) - (wages[i] as number));
  const dep = grab(s, /depreciation of ₹ ([\d,]+)/);
  const [machine, old, tax] = [grab(s, /costing ₹ ([\d,]+)/), grab(s, /sold for ₹ ([\d,]+)/), grab(s, /tax of ₹ ([\d,]+)/)];
  // Balances from totals to date, not month by month.
  const upTo = (k: number) => {
    let t = grab(s, /is ₹ ([\d,]+)\.$/);
    for (let i = 2; i < 2 + k; i++) t += c * (sales[i] as number) + (1 - c) * (sales[i - 2] as number) - (buys[i - 1] as number) - paid(i) - (over[i] as number) + dep;
    return t - (k > 1 ? machine - old : 0) - (k > 2 ? tax : 0);
  };
  return agrees(s, {
    receipts: c * (sales[2] as number) + (1 - c) * (sales[0] as number), wages: paid(3), payments: (buys[2] as number) + paid(3) + (over[3] as number) - dep + machine,
    close1: upTo(1), close2: upTo(2), close3: upTo(3),
  });
}

export const cashUnit = unitOf(3, 'Cash budget for three months', 'A cash budget with credit periods, late wages and items without cash', { build: buildCash, verify: verifyCash });

// ---------------------------------------------------------------- d4

function buildOverdraft(rng: Rng): DeskSheet | null {
  const five = rng.pick(YEARS);
  const three = five.slice(2) as unknown as [string, string, string];
  const sales = plan(rng, 20, 60, 10_000);
  const [same, next, last] = rng.pick([[40, 50, 8], [50, 40, 8], [30, 60, 5], [60, 30, 6], [50, 35, 12], [40, 45, 12]] as const);
  const bad = 100 - same - next - last;
  const off = rng.pick([2, 4, 5]);
  const from = (i: number): Three => [pc(pc(sales[i] as number, same), 100 - off), pc(sales[i - 1] as number, next), pc(sales[i - 2] as number, last)];
  const parts = [from(2), from(3), from(4)] as [Three, Three, Three];
  const receipts = parts.map(sum) as Three;
  const least = 5000 * rng.int(4, 12);
  const open = least + 5000 * rng.int(0, 6);
  // Payments that bring the balance, before any borrowing, near the figures wanted for each month's end.
  const wanted = [open, least - 1000 * rng.int(15, 80), 0, 0];
  wanted[2] = wanted[1]! - 1000 * rng.int(15, 90);
  wanted[3] = least + 1000 * rng.int(8, 70);
  const paid = receipts.map((r, i) => 1000 * Math.round((r + wanted[i]! - wanted[i + 1]!) / 1000)) as Three;
  if (paid.some((x) => x < 60_000)) return null;
  const flow = receipts.map((r, i) => r - paid[i]!) as Three;
  // The balance if nothing were borrowed; the overdraft tops it up to the least balance.
  const bare = cashBalances(open, receipts.map((r, i) => ({ receipts: r, payments: paid[i]! }))) as Three;
  const owed = bare.map((b) => Math.max(0, least - b)) as Three;
  const close = bare.map((b, i) => b + owed[i]!) as Three;
  if (!clean(...parts.flat(), ...receipts, ...paid) || new Set(sales).size < 5) return null;
  if (owed[0] < 10_000 || owed[1] < owed[0] + 10_000 || owed[2] !== 0 || close[2] < least + 5000) return null;
  const change = [owed[0], owed[1] - owed[0], -owed[1]] as Three;
  const opens = [open, close[0], close[1]];
  return {
    prompt: {
      text: `All sales of ${pickFirm(rng)} are on credit. Customers pay for ${same}% of a month’s sales in the same month, less a cash discount of ${off}%. They pay for ${next}% in the next month and for ${last}% in the second month after the sale, both in full. The remaining ${bad}% is lost as bad debts. The firm has ${inr(open)} on 1 ${three[0]} and must hold at least ${inr(least)} at the end of every month. If cash falls below this, it draws on an overdraft, just as much as it needs. It pays the overdraft back as soon as it can.\n\n(a) Work out the receipts from customers for ${three[0]} to ${three[2]}.\n(b) Prepare a cash budget for the three months that shows the overdraft drawn and repaid.\n(c) State the overdraft limit that the firm should arrange, and one step that would lower it.`,
      tables: [{
        caption: 'Plans (₹)',
        head: ['Month', 'Sales', 'Payments'],
        rows: five.map((m, i) => [m, num(sales[i] as number), i < 2 ? 'Not needed' : num(paid[i - 2]!)]),
      }],
    },
    conventions: ['Interest on the overdraft is ignored.', 'The overdraft is drawn and repaid at the end of a month.'],
    checkpoints: [
      rupeeCheck('first', `Receipts from customers in ${three[0]}`, receipts[0], 'Three months feed it. Only payment in the month of sale carries the discount.'),
      rupeeCheck('second', `Receipts from customers in ${three[1]}`, receipts[1], 'Use the same pattern, one month on.'),
      rupeeCheck('owed1', `Overdraft at the end of ${three[0]}`, owed[0], 'What must be added to the balance to reach the least amount?', (own) => Math.max(0, least - (open + (own.first ?? 0) - paid[0]))),
      rupeeCheck('owed2', `Overdraft at the end of ${three[1]}`, owed[1], 'The amount still owed, and what the month adds to it.', (own) => Math.max(0, (own.owed1 ?? 0) - (own.second ?? 0) + paid[1])),
      rupeeCheck('close', `Closing balance of ${three[2]}`, close[2], 'Receipts first meet the payments and then the overdraft. The rest stays in hand.', (own) => least + flow[2] - (own.owed2 ?? 0)),
    ],
    answer: [
      {
        text: `**(a) Receipts from customers**\nOf the ${same}% paid in the month of sale, the discount leaves ${100 - off}%.`,
        tables: [statement('Receipts from customers (₹)', three, [
          [`From the sales of the month: ${same}% × ${100 - off}%`, ...parts.map((p) => p[0])],
          [`From the month before: ${next}%`, ...parts.map((p) => p[1])],
          [`From two months before: ${last}%`, ...parts.map((p) => p[2])],
          ['**Receipts**', ...receipts],
        ])],
      },
      {
        text: '**(b) Cash budget**',
        tables: [statement(`Cash budget for ${three[0]} to ${three[2]} (₹)`, three, [
          ['Opening balance', ...opens],
          ['Add: Receipts from customers', ...receipts],
          ['Less: Payments', ...paid],
          ['**Balance before the overdraft**', ...flow.map((f, i) => opens[i]! + f)],
          ['Overdraft drawn, or (repaid)', ...change],
          ['**Closing balance**', ...close],
          ['Overdraft owed at the end', ...owed],
        ])],
      },
      { text: `Brackets show an amount below nil, or money repaid.\n\n**(c) The limit**\nThe firm owes most at the end of ${three[1]}: it should arrange a limit of at least ${inr(owed[1])}, and before ${three[0]} begins. To need less, it could collect faster, use longer credit from its suppliers, or put off a payment that can wait until ${three[2]}.` },
    ],
    guide: [
      step(1, `The ${same}% paid at once, less the discount, for all three months`),
      step(1, `The ${next}% and ${last}% shares, each taken from the right month, with bad debts left out`),
      step(0.5, `Receipts of ${receipts.map((x) => inr(x)).join(', ')}`),
      step(1, `Balance before the overdraft for each month, starting from ${inr(open)}`),
      step(1, `Overdraft of ${inr(owed[0])} drawn in ${three[0]}, to leave ${inr(least)}`),
      step(1, `Overdraft of ${inr(owed[1])} owed at the end of ${three[1]}`),
      step(1, `Overdraft repaid in ${three[2]}, with a closing balance of ${inr(close[2])}`),
      step(0.5, 'States the limit, and one step that would lower it'),
    ],
    watch: [
      'Do not list bad debts or discount among the payments. That money never comes in.',
      'The overdraft must fill the gap **and** leave the least balance in hand.',
      'The limit is the largest amount owed at any time, not the sum of what is owed at each month’s end.',
    ],
  };
}

function verifyOverdraft(s: DeskSheet): boolean {
  const [sales, paid] = [column(s, 1), column(s, 2).slice(2)];
  const [same, next, last, off] = [/for (\d+)% of a month/, /for (\d+)% in the next/, /for (\d+)% in the second/, /discount of (\d+)%/].map((re) => grab(s, re) / 100) as [number, number, number, number];
  const got = [2, 3, 4].map((i) => (sales[i] as number) * same * (1 - off) + (sales[i - 1] as number) * next + (sales[i - 2] as number) * last);
  const least = grab(s, /at least ₹ ([\d,]+)/);
  let [cash, owed] = [grab(s, /has ₹ ([\d,]+)/), 0];
  const debts: number[] = [];
  got.forEach((g, i) => {
    cash += g - (paid[i] as number);
    const move = cash < least ? least - cash : -Math.min(owed, cash - least);
    [cash, owed] = [cash + move, owed + move];
    debts.push(owed);
  });
  return debts[2] === 0 && figure(s, s.prompt.tables?.[0]?.rows[2]?.[0] ?? '', 2) === paid[0] && agrees(s, { first: got[0] as number, second: got[1] as number, owed1: debts[0] as number, owed2: debts[1] as number, close: cash });
}

export const overdraftUnit = unitOf(4, 'Cash budget with an overdraft', 'Receipts with discount and bad debts, and the overdraft that keeps a least balance', { build: buildOverdraft, verify: verifyOverdraft });
