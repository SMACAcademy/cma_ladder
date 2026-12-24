/** A58.d3 and A58.d4: hire purchase trading in small articles, by the debtors system and by the stock and debtors system. */
import type { Rng } from '@/generators/rng';
import { pickTrade } from '@/generators/A/A58.figures';
import type { DeskSheet } from '../types';
import { pickTrader, simple } from './A55.kit';
import { given, grab, money } from './A60.kit';
import { agrees, clean, figure, inr, num, step, unitsFor } from './kit';

const unitOf = unitsFor('A58');
const ARTICLES = ['ceiling fans', 'mixers', 'bicycles', 'sewing machines', 'water purifiers', 'gas stoves'] as const;
const L = {
  shopOpen: 'Stock in the shop on 1 April 2025, at cost', shopClose: 'Stock in the shop on 31 March 2026, at cost', bought: 'Purchases',
  hireOpen: 'Instalments not yet due on 1 April 2025', dueOpen: 'Instalments due but unpaid on 1 April 2025', dueClose: 'Instalments due but unpaid on 31 March 2026',
  cash: 'Cash received from customers', costs: 'Hire expenses paid', sentCost: 'Goods sent out on hire purchase, at cost',
} as const;

// ---------------------------------------------------------------- d3: debtors system

function buildDebtors(rng: Rng): DeskSheet | null {
  const t = pickTrade(rng);
  const [open, close] = [rng.step(30_000, 90_000, 1000), rng.step(30_000, 90_000, 1000)];
  const bought = t.sentCost - open + close;
  const costs = rng.step(8000, 30_000, 500);
  const share = 100 + t.m;
  const [r1, r2, load] = [t.load(t.openHire), t.load(t.closeHire), t.load(t.sent)];
  const profit = t.profit - costs;
  if (!clean(t.sentCost, r1, r2, load, profit) || open === close || t.openDue === t.closeDue || Math.abs(t.openHire - t.closeHire) < 10_000 || profit < 10_000) return null;
  const trader = pickTrader(rng);

  return {
    prompt: {
      text: `${trader} sells ${rng.pick(ARTICLES)} on hire purchase. There are no other sales, and no goods were taken back in the year ended 31 March 2026. The figures of the year are given below.\n\nPrepare the Hire Purchase Trading Account by the debtors system. Find the missing figures with memorandum accounts for shop stock, hire purchase debtors and hire purchase stock.`,
      tables: [given([[L.shopOpen, open], [L.hireOpen, t.openHire], [L.dueOpen, t.openDue], [L.bought, bought], [L.cash, t.cash], [L.costs, costs], [L.shopClose, close], [L.dueClose, t.closeDue]])],
    },
    conventions: [`The hire purchase price is cost plus ${t.m}%.`, 'Profit is counted as instalments fall due.'],
    checkpoints: [
      money('sent', 'Goods sent out in the year, at hire purchase price', t.sent, 'Find what left the shop at cost, then add the load.'),
      money('due', 'Instalments that fell due in the year', t.matured, 'Use the debtors account.'),
      money('stock', 'Hire purchase stock on 31 March 2026', t.closeHire, 'What was with customers, plus what was sent, less what fell due.', (own) => t.openHire + (own.sent ?? 0) - (own.due ?? 0)),
      money('profit', 'Profit on hire purchase trading', profit, 'Take the loads on opening stock and goods sent, less the load on closing stock and the expenses.', (own) => t.load(t.openHire) + t.load(own.sent ?? 0) - t.load(own.stock ?? 0) - costs),
    ],
    answer: [
      {
        text: '**Memorandum accounts**',
        tables: [
          simple('Shop Stock Account, at cost', [['To Balance b/d', open], ['To Purchases', bought]], [['By Goods Sent on Hire Purchase', t.sentCost], ['By Balance c/d', close]]),
          simple('Hire Purchase Debtors Account', [['To Balance b/d', t.openDue], ['To Hire Purchase Stock, fell due', t.matured]], [['By Bank', t.cash], ['By Balance c/d', t.closeDue]]),
          simple('Hire Purchase Stock Account, at hire purchase price', [['To Balance b/d', t.openHire], ['To Goods Sent on Hire Purchase', t.sent]], [['By Hire Purchase Debtors, fell due', t.matured], ['By Balance c/d', t.closeHire]]),
        ],
      },
      {
        text: `Goods sent at hire purchase price: ${num(t.sentCost)} × ${share} ÷ 100 = ${inr(t.sent)}. The load is ${t.m} parts in ${share} of the price.`,
        tables: [
          simple('Hire Purchase Trading Account, year ended 31 March 2026', [
            ['To Hire Purchase Stock, opening', t.openHire], ['To Hire Purchase Debtors, opening', t.openDue], ['To Goods Sent on Hire Purchase A/c', t.sent], ['To Bank A/c, hire expenses', costs], ['To Stock Reserve A/c, closing', r2], ['To Profit and Loss A/c, profit', profit],
          ], [
            ['By Stock Reserve A/c, opening', r1], ['By Goods Sent on Hire Purchase A/c, load', load], ['By Bank A/c, from customers', t.cash], ['By Hire Purchase Stock, closing', t.closeHire], ['By Hire Purchase Debtors, closing', t.closeDue],
          ]),
        ],
      },
      { text: `**Proof.** Profit in the instalments that fell due: ${num(t.matured)} × ${t.m} ÷ ${share} = ${inr(t.profit)}. Less expenses of ${inr(costs)} = ${inr(profit)}.` },
    ],
    guide: [
      step(1, `Goods sent out at cost, ${inr(t.sentCost)}, from the shop stock`),
      step(1, `Goods sent out at hire purchase price, ${inr(t.sent)}`),
      step(1, `Instalments that fell due, ${inr(t.matured)}, from the debtors`),
      step(1, `Closing hire purchase stock of ${inr(t.closeHire)}`),
      step(1, 'Opening and closing stock and debtors, goods sent and cash on the right sides'),
      step(1, `Reserves of ${inr(r1)} and ${inr(r2)}, and the load of ${inr(load)}`),
      step(0.5, 'Hire expenses debited'),
      step(0.5, `Profit of ${inr(profit)}, and equal totals`),
    ],
    watch: [
      `The load is ${t.m} parts in ${share} of the price, not ${t.m}% of the price.`,
      'Debtors carry no reserve: their instalments have fallen due.',
      'The opening reserve is a credit and the closing reserve a debit.',
    ],
  };
}

function verifyDebtors(s: DeskSheet): boolean {
  const m = grab(s, /cost plus (\d+)%/);
  const at = (l: keyof typeof L) => figure(s, L[l]);
  const sent = ((at('shopOpen') + at('bought') - at('shopClose')) * (100 + m)) / 100;
  const due = at('cash') + at('dueClose') - at('dueOpen');
  return agrees(s, { sent, due, stock: at('hireOpen') + sent - due, profit: due - (due * 100) / (100 + m) - at('costs') });
}

export const debtorsUnit = unitOf(3, 'Hire Purchase Trading Account', 'The debtors system, with three memorandum accounts', { build: buildDebtors, verify: verifyDebtors });

// ---------------------------------------------------------------- d4: stock and debtors system

function buildSystem(rng: Rng): DeskSheet | null {
  const t = pickTrade(rng, { taken: true, due: true });
  const open = rng.step(30_000, 90_000, 1000);
  const close = rng.step(30_000, 90_000, 1000);
  const bought = t.sentCost - open + close;
  const [r1, r2, load] = [t.load(t.openHire), t.load(t.closeHire), t.load(t.sent)];
  if (!clean(t.sentCost, r1, r2, load, t.profit) || t.profit < 10_000 || t.loss < 3000 || open === close) return null;
  const trader = pickTrader(rng);
  const back = t.takenNotDue + t.takenDue;

  return {
    prompt: {
      text: `${trader} sells ${rng.pick(ARTICLES)} only on hire purchase and keeps the accounts by the stock and debtors system. During the year ended 31 March 2026 some customers stopped paying, and their goods were taken back. On these goods ${inr(t.takenDue)} was due but unpaid, and ${inr(t.takenNotDue)} was not yet due. They were valued at ${inr(t.value)} and are still unsold.\n\nPrepare the Shop Stock, Goods Sent on Hire Purchase, Hire Purchase Stock, Hire Purchase Debtors, Goods Repossessed and Hire Purchase Adjustment Accounts.`,
      tables: [given([[L.shopOpen, open], [L.hireOpen, t.openHire], [L.dueOpen, t.openDue], [L.bought, bought], [L.sentCost, t.sentCost], [L.cash, t.cash], [L.dueClose, t.closeDue]])],
    },
    conventions: [
      `The hire purchase price is cost plus ${t.m}%.`,
      'Goods taken back are recorded at all the instalments unpaid on them, and the loss is charged to the Hire Purchase Adjustment Account.',
      `The closing debtors do not include customers whose goods were taken back.`,
    ],
    checkpoints: [
      money('due', 'Instalments that fell due in the year', t.matured, 'Balance the debtors account. Goods taken back clear a part of it.'),
      money('stock', 'Hire purchase stock on 31 March 2026', t.closeHire, 'Goods reach this account at hire purchase price and leave it in two ways.', (own) => t.openHire + t.sent - (own.due ?? 0) - t.takenNotDue),
      money('loss', 'Loss on goods taken back', t.loss, 'All that is unpaid on them, less what they are worth.'),
      money('profit', 'Profit on hire purchase trading', t.profit, 'Balance the Adjustment Account.', (own) => r1 + load - t.load(own.stock ?? 0) - (own.loss ?? 0)),
    ],
    answer: [
      {
        text: `**Working notes.** Goods sent at hire purchase price: ${num(t.sentCost)} + ${t.m}% = ${inr(t.sent)}. Load: ${inr(load)}. Reserves, at ${t.m} parts in ${100 + t.m}: opening ${inr(r1)}, closing ${inr(r2)}.`,
        tables: [
          simple('Shop Stock Account, at cost', [['To Balance b/d', open], ['To Purchases A/c', bought]], [['By Goods Sent on Hire Purchase A/c', t.sentCost], ['By Balance c/d', close]]),
          simple('Goods Sent on Hire Purchase Account', [['To Shop Stock A/c, cost', t.sentCost], ['To Hire Purchase Adjustment A/c, load', load]], [['By Hire Purchase Stock A/c', t.sent]]),
          simple('Hire Purchase Stock Account, at hire purchase price', [['To Balance b/d', t.openHire], ['To Goods Sent on Hire Purchase A/c', t.sent]], [['By Hire Purchase Debtors A/c, fell due', t.matured], ['By Goods Repossessed A/c, not yet due', t.takenNotDue], ['By Balance c/d', t.closeHire]]),
          simple('Hire Purchase Debtors Account', [['To Balance b/d', t.openDue], ['To Hire Purchase Stock A/c, fell due', t.matured]], [['By Bank A/c', t.cash], ['By Goods Repossessed A/c, due but unpaid', t.takenDue], ['By Balance c/d', t.closeDue]]),
          simple('Goods Repossessed Account', [['To Hire Purchase Stock A/c', t.takenNotDue], ['To Hire Purchase Debtors A/c', t.takenDue]], [['By Hire Purchase Adjustment A/c, loss', t.loss], ['By Balance c/d, at value', t.value]]),
          simple('Hire Purchase Adjustment Account', [['To Stock Reserve A/c, closing', r2], ['To Goods Repossessed A/c, loss', t.loss], ['To Profit and Loss A/c, profit', t.profit]], [['By Stock Reserve A/c, opening', r1], ['By Goods Sent on Hire Purchase A/c, load', load]]),
        ],
      },
    ],
    guide: [
      step(1, `Shop Stock at cost, with a closing balance of ${inr(close)}`),
      step(1, `Goods sent at ${inr(t.sent)}, split into cost and load`),
      step(1, `Debtors Account, with ${inr(t.matured)} that fell due`),
      step(1, `Hire Purchase Stock Account with a balance of ${inr(t.closeHire)}`),
      step(1, `Goods Repossessed debited with ${inr(back)} in all`),
      step(1, `Loss of ${inr(t.loss)}, and the goods carried forward at value`),
      step(1, `Adjustment Account with both reserves, the load and the loss: profit of ${inr(t.profit)}`),
    ],
    watch: [
      'The sum that was due on the goods taken back leaves the debtors, not the hire purchase stock.',
      'Do not deduct what these customers had paid. It was income before the goods came back.',
      'Only the Shop Stock Account is at cost. The Hire Purchase Stock Account is at hire purchase price.',
    ],
  };
}

function verifySystem(s: DeskSheet): boolean {
  const m = grab(s, /cost plus (\d+)%/);
  const [gone, notDue, value] = [grab(s, /goods ₹ ([\d,]+) was due/), grab(s, /and ₹ ([\d,]+) was not yet due/), grab(s, /valued at ₹ ([\d,]+)/)];
  const at = (l: keyof typeof L) => figure(s, L[l]);
  const due = at('cash') + at('dueClose') + gone - at('dueOpen');
  const sent = at('sentCost') * (1 + m / 100);
  const stock = at('hireOpen') + sent - due - notDue;
  const cost = (x: number) => (x * 100) / (100 + m);
  // At cost: income that fell due and can still be had, and stocks at both ends.
  return agrees(s, { due, stock, loss: gone + notDue - value, profit: due - gone + cost(stock) + value - cost(at('hireOpen')) - at('sentCost') });
}

export const systemUnit = unitOf(4, 'Stock and debtors system', 'Six accounts for a year in which goods were taken back', { build: buildSystem, verify: verifySystem });
