/** A37.d1 and A37.d3: a contract with separate books, and a venture sold through an agent in the books of one party. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { agents, grab, ledger, money, rowsOf, sum, whole } from './A36.kit';
import { agrees, figure, inr, step, unitsFor } from './kit';

const unitOf = unitsFor('A37');
export const RATIOS = [[3, 2], [2, 1], [5, 3], [3, 1], [1, 1]] as const;
/** The first share, read from “in the ratio 3:2” or “equally”. */
export const firstShare = (s: DeskSheet): number => {
  const m = /ratio (\d+):(\d+)/.exec([s.prompt.text, ...s.conventions].join('\n'));
  return m ? Number(m[1]) / (Number(m[1]) + Number(m[2])) : 0.5;
};
export const sharing = (r: readonly [number, number]) => (r[0] === r[1] ? 'equally' : `in the ratio ${r[0]}:${r[1]}`);

// ---------------------------------------------------------------- d1: separate books

const L = {
  cashA: 'Paid into the joint account by the first party', cashB: 'Paid into the joint account by the second party', supplied: 'Steel supplied by the first party from own stock', fees: 'Drawing and permit fees paid privately by the second party', material: 'Material bought through the joint account', wages: 'Wages and hire paid through the joint account', plant: 'Concrete mixer bought through the joint account', owing: 'Sand and bricks bought on credit, still unpaid at the end', price: 'Contract price', shares: 'Part of the contract price received in shares of the customer’s company', soldAt: 'Value at which the first party takes over all these shares', mixer: 'Value at which the second party takes over the mixer',
} as const;

function buildContract(rng: Rng): DeskSheet | null {
  const [A, B] = agents(rng, 2) as [string, string];
  const ratio = rng.pick(RATIOS);
  const work = rng.pick(['a community hall', 'a row of shops', 'a warehouse', 'a school block']);
  const s = (a: number, b: number) => rng.step(a, b, 5000);
  const v = { cashA: s(1_50_000, 2_50_000), cashB: s(1_00_000, 2_00_000), supplied: s(20_000, 60_000), fees: rng.step(8000, 20_000, 1000), material: s(1_60_000, 2_40_000), wages: s(90_000, 1_50_000), plant: s(30_000, 50_000), owing: s(10_000, 25_000), price: 0, shares: s(50_000, 90_000), soldAt: 0, mixer: 0 };
  v.soldAt = v.shares - rng.step(3000, 9000, 1000);
  v.mixer = Math.round((v.plant * rng.pick([0.4, 0.5, 0.6])) / 1000) * 1000;
  const fall = v.shares - v.soldAt;
  const joint = v.material + v.wages + v.plant;
  if (joint > v.cashA + v.cashB - 5000) return null;
  const costs = v.supplied + v.fees + joint + v.owing + fall;
  const profit = sum(ratio) * rng.step(12_000, 30_000, 1000);
  v.price = costs + profit - v.mixer;
  const [pA, pB] = [(profit * ratio[0]) / sum(ratio), (profit * ratio[1]) / sum(ratio)];
  const dueA = v.cashA + v.supplied + pA - v.soldAt;
  const dueB = v.cashB + v.fees + v.owing + pB - v.mixer;
  const cash = v.price - v.shares;
  const bank = v.cashA + v.cashB + cash;
  if (dueA < 40_000 || dueB < 40_000 || bank - joint !== dueA + dueB || cash < 1_00_000) return null;

  return {
    prompt: {
      text: `${A} and ${B}, who share profit ${sharing(ratio)}, built ${work} as a joint venture and kept a separate set of books with a joint bank account. ${A} is the first party. Prepare:\n(a) the Joint Venture Account,\n(b) the Joint Bank Account, and\n(c) the accounts of ${A} and ${B}.`,
      tables: [{ head: ['Particulars', '₹'], rows: rowsOf(L, v) }],
    },
    conventions: [
      'The rest of the contract price was received by cheque. Shares are first entered at their part of the price, and a fall in their value is a loss of the venture.',
      `${B} takes over the unpaid bill for sand and bricks and will pay it privately.`,
      'The cost of the mixer is charged to the venture, and its value at the end is credited. Balances are paid from the joint account.',
    ],
    checkpoints: [
      money('fall', 'Loss on the shares', fall, 'Compare the part of the price settled in shares with the value at which they were taken over.'),
      money('profit', 'Profit on the venture', profit, 'All costs, whoever paid them, with the unpaid bill and the loss on shares, against the price and the mixer.', (o) => v.price + v.mixer - (costs - fall) - (o.fall ?? 0)),
      money('dueA', `Paid to ${A} at the end`, dueA, 'Money and steel provided, with the share of profit, less the shares taken over.', (o) => v.cashA + v.supplied + ((o.profit ?? 0) * ratio[0]) / sum(ratio) - v.soldAt),
      money('dueB', `Paid to ${B} at the end`, dueB, 'Money and fees provided, the bill taken over and the share of profit, less the mixer.', (o) => v.cashB + v.fees + v.owing + ((o.profit ?? 0) * ratio[1]) / sum(ratio) - v.mixer),
      money('bank', 'Total of the Joint Bank Account', bank, 'What came in: from the two parties, and by cheque from the customer.'),
    ],
    answer: [
      {
        text: [
          '**Working notes**',
          `1. Contract price by cheque: ${inr(v.price)} − ${inr(v.shares)} = ${inr(cash)}.`,
          `2. Loss on shares: ${inr(v.shares)} − ${inr(v.soldAt)} = ${inr(fall)}.`,
          `3. Profit ${inr(profit)}: ${A} ${inr(pA)}, ${B} ${inr(pB)}.`,
        ].join('\n'),
      },
      {
        text: '**(a)**',
        tables: [
          ledger(
            'Joint Venture Account',
            [[`To ${A} A/c (steel)`, v.supplied], [`To ${B} A/c (fees)`, v.fees], ['To Joint Bank A/c (material)', v.material], ['To Joint Bank A/c (wages and hire)', v.wages], ['To Joint Bank A/c (mixer)', v.plant], ['To Creditors A/c (sand and bricks)', v.owing], ['To Shares A/c (loss)', fall], [`To ${A} A/c (profit)`, pA], [`To ${B} A/c (profit)`, pB]],
            [['By Joint Bank A/c (contract price)', cash], ['By Shares A/c (contract price)', v.shares], [`By ${B} A/c (mixer)`, v.mixer]],
          ),
        ],
      },
      { text: '**(b)**', tables: [ledger('Joint Bank Account', [[`To ${A} A/c`, v.cashA], [`To ${B} A/c`, v.cashB], ['To Joint Venture A/c (contract price)', cash]], [['By Joint Venture A/c (material, wages, mixer)', joint], [`By ${A} A/c`, dueA], [`By ${B} A/c`, dueB]])] },
      {
        text: '**(c)**',
        tables: [
          ledger(`${A}’s Account`, [['To Shares A/c', v.soldAt], ['To Joint Bank A/c', dueA]], [['By Joint Bank A/c', v.cashA], ['By Joint Venture A/c (steel)', v.supplied], ['By Joint Venture A/c (profit)', pA]]),
          ledger(`${B}’s Account`, [['To Joint Venture A/c (mixer)', v.mixer], ['To Joint Bank A/c', dueB]], [['By Joint Bank A/c', v.cashB], ['By Joint Venture A/c (fees)', v.fees], ['By Creditors A/c (bill taken over)', v.owing], ['By Joint Venture A/c (profit)', pB]]),
        ],
      },
      { text: `The Joint Bank Account closes: ${inr(bank)} came in, ${inr(joint)} was spent, and ${inr(dueA)} and ${inr(dueB)} are paid out.` },
    ],
    guide: [
      step(1, 'Costs paid from the joint account, with the mixer'),
      step(1, `Steel credited to ${A} and fees to ${B}, both debited to the venture`),
      step(0.5, 'Unpaid sand and bricks charged to the venture'),
      step(0.5, `Loss of ${inr(fall)} on the shares`),
      step(1, `Contract price in two parts, the mixer, and a profit of ${inr(profit)}`),
      step(1, 'Joint Bank Account with only what passed through the bank'),
      step(1, `${A}: shares debited, ${inr(dueA)} paid`),
      step(1, `${B}: unpaid bill credited, mixer debited, ${inr(dueB)} paid`),
    ],
    watch: [
      'Steel from own stock and fees paid privately never touch the Joint Bank Account.',
      `${B} has not paid the supplier yet, but has taken over the debt. That is credited like a payment.`,
      'If the Joint Bank Account does not close after both payments, look for an item that was entered on one side only.',
    ],
  };
}

function verifyContract(s: DeskSheet): boolean {
  const f = (k: keyof typeof L) => figure(s, L[k]);
  const share = firstShare(s);
  const spent = f('material') + f('wages') + f('plant');
  const fall = f('shares') - f('soldAt');
  const profit = f('price') + f('mixer') - f('supplied') - f('fees') - spent - f('owing') - fall;
  const bank = f('cashA') + f('cashB') + f('price') - f('shares');
  const dueB = f('cashB') + f('fees') + f('owing') + profit * (1 - share) - f('mixer');
  // Whatever the joint account still holds after paying the second party belongs to the first.
  return agrees(s, { fall, profit, bank, dueB, dueA: bank - spent - dueB });
}

export const contractUnit = unitOf(1, 'A building contract with a separate set of books', 'Joint Venture, Joint Bank and both co-venturers’ accounts', { build: buildContract, verify: verifyContract });

// ---------------------------------------------------------------- d3: every dealing, with an agent

const E = {
  goodsA: 'Rice bought by the first party', carA: 'Freight and insurance paid by the first party', goodsB: 'Rice supplied by the second party', carB: 'Freight and insurance paid by the second party', advance: 'Advance paid by the first party to the second', sales: 'Sales by the agent', spent: 'Expenses paid by the agent', cheque: 'Cheque sent by the agent to the first party',
} as const;

function buildAgent(rng: Rng): DeskSheet | null {
  const [A, B, C] = agents(rng, 3) as [string, string, string];
  const ratio = rng.pick(RATIOS);
  const pct = rng.pick([3, 4, 5]);
  const v = { goodsA: rng.step(1_60_000, 2_80_000, 5000), carA: rng.step(4000, 10_000, 500), goodsB: rng.step(1_40_000, 2_60_000, 5000), carB: rng.step(3000, 9000, 500), advance: rng.step(30_000, 60_000, 5000), sales: 0, spent: rng.step(8000, 18_000, 500), cheque: 0 };
  const own = v.goodsA + v.carA + v.goodsB + v.carB;
  v.sales = Math.round((own * (1.2 + 0.15 * rng.next())) / 10_000) * 10_000;
  v.cheque = Math.round((v.sales * rng.pick([0.5, 0.55, 0.6])) / 10_000) * 10_000;
  const fee = (v.sales * pct) / 100;
  const profit = v.sales - own - v.spent - fee;
  const [pA, pB] = [(profit * ratio[0]) / sum(ratio), (profit * ratio[1]) / sum(ratio)];
  const bill = v.sales - v.spent - fee - v.cheque;
  const dueB = v.goodsB + v.carB + pB - v.advance - bill;
  if (!whole(fee, pA, pB) || profit < 15_000 || bill < 30_000 || Math.abs(dueB) < 3000) return null;
  const pays = dueB > 0;

  return {
    prompt: {
      text: `${A} and ${B} traded in rice as a joint venture, sharing profit ${sharing(ratio)}. ${A} is the first party. ${C} sold the whole stock as their agent. Each co-venturer records every dealing in their own books. Prepare in the books of ${A}:\n(a) the Joint Venture Account,\n(b) the account of ${C}, and\n(c) the account of ${B}.`,
      tables: [{ head: ['Particulars', '₹'], rows: rowsOf(E, v) }],
    },
    conventions: [
      `${C} takes out expenses and a commission of ${pct}% on sales. After the cheque to ${A}, all the rest was sent to ${B} by a bill payable to ${B}.`,
      `${A} and ${B} settle by cheque at the end.`,
    ],
    checkpoints: [
      money('fee', 'Commission of the agent', fee, 'The rate applies to all sales, before expenses.'),
      money('profit', 'Profit on the venture', profit, 'Sales less all rice, the costs of both parties, and the expenses and commission of the agent.', (o) => v.sales - own - v.spent - (o.fee ?? 0)),
      money('bill', `Bill sent by the agent to ${B}`, bill, 'Balance of the agent’s account.', (o) => v.sales - v.spent - (o.fee ?? 0) - v.cheque),
      money('due', 'Final cheque between the co-venturers', Math.abs(dueB), 'What the second party provided and earned, against the advance and the bill. Enter the amount without a sign.', (o) => Math.abs(v.goodsB + v.carB + ((o.profit ?? 0) * ratio[1]) / sum(ratio) - v.advance - (o.bill ?? 0))),
    ],
    answer: [
      {
        text: ['**Working notes**', `1. Commission: ${inr(v.sales)} × ${pct}% = ${inr(fee)}.`, `2. Profit ${inr(profit)}: ${A} ${inr(pA)}, ${B} ${inr(pB)}.`, `3. ${pays ? `${A} owes ${B} ${inr(dueB)}` : `${B} owes ${A} ${inr(-dueB)}`}, as the account of ${B} shows.`].join('\n'),
      },
      {
        text: '**(a)**',
        tables: [
          ledger(
            'Joint Venture Account',
            [['To Bank A/c (rice)', v.goodsA], ['To Bank A/c (freight and insurance)', v.carA], [`To ${B} A/c (rice)`, v.goodsB], [`To ${B} A/c (freight and insurance)`, v.carB], [`To ${C} A/c (expenses)`, v.spent], [`To ${C} A/c (commission)`, fee], ['To Profit and Loss A/c (own share)', pA], [`To ${B} A/c (share of profit)`, pB]],
            [[`By ${C} A/c (sales)`, v.sales]],
          ),
        ],
      },
      { text: '**(b)**', tables: [ledger(`${C}’s Account`, [['To Joint Venture A/c (sales)', v.sales]], [['By Joint Venture A/c (expenses)', v.spent], ['By Joint Venture A/c (commission)', fee], ['By Bank A/c (cheque received)', v.cheque], [`By ${B} A/c (bill)`, bill]])] },
      {
        text: '**(c)**',
        tables: [
          ledger(
            `${B}’s Account`,
            [['To Bank A/c (advance)', v.advance], [`To ${C} A/c (bill)`, bill], ['To Bank A/c (settlement)', pays ? dueB : 0]],
            [['By Joint Venture A/c (rice)', v.goodsB], ['By Joint Venture A/c (freight and insurance)', v.carB], ['By Joint Venture A/c (share of profit)', pB], ['By Bank A/c (settlement)', pays ? 0 : -dueB]],
          ),
        ],
      },
    ],
    guide: [
      step(1, `Own rice and costs credited to Bank, those of ${B} credited to ${B}`),
      step(1, `Sales debited to ${C}; expenses and commission of ${inr(fee)} credited`),
      step(1, `Profit of ${inr(profit)}`),
      step(0.5, `Own share to Profit and Loss, the other share to ${B}`),
      step(1, `Account of ${C}: the cheque of ${inr(v.cheque)} and a bill of ${inr(bill)}`),
      step(1, `Account of ${B}: the advance and the bill on the debit side`),
      step(0.5, `Rice, costs and profit of ${B} on the credit side`),
      step(1, `Settlement of ${inr(Math.abs(dueB))}, paid by ${pays ? A : B}`),
    ],
    watch: [
      `The bill goes from ${C} to ${B}. In the books of ${A} it moves one personal account against another, without touching Bank or Bills Receivable.`,
      'The advance is not a cost of the venture.',
      'The agent earns a commission and has no share in the profit.',
    ],
  };
}

function verifyAgent(s: DeskSheet): boolean {
  const f = (k: keyof typeof E) => figure(s, E[k]);
  const fee = (f('sales') * grab(s, /commission of (\d+)% on/)) / 100;
  const profit = f('sales') - fee - f('spent') - f('goodsA') - f('carA') - f('goodsB') - f('carB');
  const bill = f('sales') - fee - f('spent') - f('cheque');
  // From the side of the first party: what it holds, less what it put in and earned.
  const over = f('cheque') - f('goodsA') - f('carA') - f('advance') - profit * firstShare(s);
  return agrees(s, { fee, profit, bill, due: Math.abs(over) });
}

export const agentUnit = unitOf(3, 'Rice sold through an agent, in the books of one co-venturer', 'Joint Venture, the agent’s account and the co-venturer’s account', { build: buildAgent, verify: verifyAgent });
