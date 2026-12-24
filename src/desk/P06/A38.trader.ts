/** A38.d1: final accounts of a trader from a trial balance, with goods that left the shop without a sale. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { balance, check, noteFigures, notePercents, pickPerson, trialBalance, twoSided } from './A38.kit';
import { account, agrees, clean, inr, num, step, unitsFor, type Entry } from './kit';

const D = {
  stock: 'Stock, 1 April 2025', purchases: 'Purchases', wages: 'Wages and carriage inwards', salaries: 'Salaries', insurance: 'Insurance', bad: 'Bad debts',
  drawings: 'Drawings', furniture: 'Furniture', debtors: 'Debtors', bank: 'Bank',
} as const;
const C = { sales: 'Sales', provision: 'Provision for doubtful debts', creditors: 'Creditors', capital: 'Capital' } as const;
type Key = keyof typeof D | keyof typeof C;

function build(rng: Rng): DeskSheet | null {
  const k = (a: number, b: number, by = 500) => rng.step(a, b, by);
  const pct = rng.pick([5, 10]);
  const dep = rng.pick([10, 15]);
  const [closing, own, burnt, approvalCost] = [k(40_000, 80_000), k(3000, 9000), k(8000, 20_000), k(6000, 14_000)];
  const claim = burnt - k(2000, 6000);
  const approval = approvalCost + k(1500, 5000);
  const [ahead, owing] = [k(1000, 4000), k(2000, 7000)];
  const good = k(50_000, 1_00_000, 2000);
  const v: Record<Key, number> = {
    stock: k(36_000, 70_000), purchases: k(2_40_000, 3_60_000, 1000), wages: k(14_000, 30_000), salaries: k(36_000, 60_000), insurance: k(6000, 14_000), bad: k(1500, 5000),
    drawings: k(30_000, 60_000), furniture: k(60_000, 1_20_000, 2000), debtors: good + approval, bank: k(14_000, 40_000),
    sales: 0, provision: k(1500, 4500), creditors: k(24_000, 50_000), capital: 0,
  };
  const used = v.stock + v.purchases - own + v.wages - closing - approvalCost - burnt;
  v.sales = Math.round((used * rng.pick([135, 140, 145])) / 100_000) * 1000 + approval;
  const debits = (Object.keys(D) as (keyof typeof D)[]).reduce((s, x) => s + v[x], 0);
  v.capital = debits - v.sales - v.provision - v.creditors;

  const gross = v.sales - approval - used;
  const fresh = (good * pct) / 100;
  const charge = v.bad + fresh - v.provision;
  const worn = (v.furniture * dep) / 100;
  const loss = burnt - claim;
  const [salaries, insurance] = [v.salaries + owing, v.insurance - ahead];
  const profit = gross - salaries - insurance - charge - worn - loss;
  const assets = v.furniture - worn + closing + approvalCost + good - fresh + claim + ahead + v.bank;
  if (!clean(charge, fresh, worn, claim, insurance) || profit < 15_000 || v.capital < 60_000) return null;
  const who = pickPerson(rng);

  const trading: [Entry[], Entry[]] = [
    [['To Opening stock', v.stock], [`To Purchases, ${num(v.purchases)} − ${num(own)}`, v.purchases - own], ['To Wages and carriage inwards', v.wages], ['To Gross profit c/d', gross]],
    [[`By Sales, ${num(v.sales)} − ${num(approval)}`, v.sales - approval], ['By Goods destroyed by fire', burnt], [`By Closing stock, ${num(closing)} + ${num(approvalCost)}`, closing + approvalCost]],
  ];
  const second: [Entry[], Entry[]] = [
    [
      [`To Salaries, ${num(v.salaries)} + ${num(owing)}`, salaries],
      [`To Insurance, ${num(v.insurance)} − ${num(ahead)}`, insurance],
      [`To Bad and doubtful debts, ${num(v.bad)} + ${num(fresh)} − ${num(v.provision)}`, charge],
      ['To Depreciation of furniture', worn],
      [`To Loss by fire, ${num(burnt)} − ${num(claim)}`, loss],
      ['To Net profit', profit],
    ],
    [['By Gross profit b/d', gross]],
  ];

  return {
    prompt: {
      text: `The trial balance of ${who}, a trader, at 31 March 2026 is given below. Prepare the Trading Account, the Profit and Loss Account and the balance sheet, with the adjustments listed.`,
      tables: [trialBalance('Trial balance (₹)', (Object.keys(D) as (keyof typeof D)[]).map((x) => [D[x], v[x]]), (Object.keys(C) as (keyof typeof C)[]).map((x) => [C[x], v[x]]))],
    },
    conventions: [
      `Stock in the shop on 31 March 2026 cost ${inr(closing)}.`,
      `Goods costing ${inr(own)} were taken for the household. No entry was made.`,
      `Goods costing ${inr(burnt)} were destroyed by fire. The insurer has admitted a claim of ${inr(claim)}. No entry was made.`,
      `Goods costing ${inr(approvalCost)} are with a customer on approval. They were entered as a sale of ${inr(approval)}, and the customer has not replied. They are not in the stock above.`,
      `Insurance of ${inr(ahead)} is prepaid, and salaries of ${inr(owing)} are outstanding.`,
      `The provision for doubtful debts is to be ${pct}% of debtors. Furniture is depreciated by ${dep}%.`,
    ],
    checkpoints: [
      check('gross', 'Gross profit', gross, 'Purchases without the goods taken home, sales without the goods on approval, and the burnt goods credited at cost.'),
      check('charge', 'Charge for bad and doubtful debts', charge, 'Bad debts, plus the new provision on true debtors, less the old provision.'),
      check('profit', 'Net profit', profit, 'Gross profit less salaries, insurance, bad and doubtful debts, depreciation and the part of the fire loss that is not insured.', (o) => (o.gross ?? 0) - salaries - insurance - (o.charge ?? 0) - worn - loss),
      check('debtors', 'Debtors in the balance sheet, after the provision', good - fresh, 'The customer with goods on approval owes nothing yet.'),
      check('total', 'Total of the balance sheet', assets, 'Capital with the profit and less both kinds of drawings, creditors and outstanding salaries. The assets must give the same total.', (o) => v.capital + (o.profit ?? 0) - v.drawings - own + v.creditors + owing),
    ],
    answer: [
      { text: `**Trading and Profit and Loss Account of ${who} for the year ended 31 March 2026**`, tables: [account('Trading Account', ['₹'], ...trading), account('Profit and Loss Account', ['₹'], ...second)] },
      {
        text: '**Balance sheet**',
        tables: [
          twoSided(
            'Balance sheet at 31 March 2026',
            [['Capital', v.capital], ['Add: Net profit', profit], [`Less: Drawings, ${num(v.drawings)} + ${num(own)}`, v.drawings + own], ['Creditors', v.creditors], ['Outstanding salaries', owing]],
            [[`Furniture, ${num(v.furniture)} − ${num(worn)}`, v.furniture - worn], ['Stock in the shop', closing], ['Stock with a customer on approval', approvalCost], [`Debtors, ${num(good)} − ${num(fresh)}`, good - fresh], ['Claim on the insurer', claim], ['Prepaid insurance', ahead], ['Bank', v.bank]],
          ),
        ],
      },
      {
        text: [
          '**Working notes**',
          `1. True debtors: ${inr(v.debtors)} − ${inr(approval)} = ${inr(good)}. New provision: ${inr(good)} × ${pct}% = ${inr(fresh)}.`,
          `2. Bad and doubtful debts: ${inr(v.bad)} + ${inr(fresh)} − ${inr(v.provision)} = ${inr(charge)}.`,
          `3. Fire: the Trading Account is credited with the cost of ${inr(burnt)}. The insurer owes ${inr(claim)}, and ${inr(loss)} is a loss.`,
          `4. Depreciation: ${inr(v.furniture)} × ${dep}% = ${inr(worn)}.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, 'Goods taken home deducted from purchases, and shown in drawings'),
      step(1, 'Goods on approval taken out of sales and debtors, and put into stock at cost'),
      step(1, `Fire: ${inr(burnt)} credited to Trading, and ${inr(loss)} charged to profit`),
      step(0.5, `Gross profit of ${inr(gross)}`),
      step(1, `Bad and doubtful debts of ${inr(charge)}, with the old provision used`),
      step(0.5, 'Salaries and insurance adjusted'),
      step(0.5, `Net profit of ${inr(profit)}, after depreciation`),
      step(0.5, 'The claim, the prepaid insurance and the outstanding salaries in the balance sheet'),
      step(1, `Both sides agreeing at ${inr(assets)}`),
    ],
    watch: [
      'Goods on approval touch four places: sales, debtors, closing stock and the base of the provision.',
      'The Trading Account is credited with the full cost of the burnt goods, whatever the insurer pays.',
      'Bad debts in the trial balance have been taken off debtors already.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const v = (k: Key) => balance(s, k in D ? D[k as keyof typeof D] : C[k as keyof typeof C]);
  const [closing = NaN, own = NaN, burnt = NaN, claim = NaN, onTrial = NaN, sold = NaN, ahead = NaN, owing = NaN] = noteFigures(s);
  const [pct = NaN, dep = NaN] = notePercents(s);
  if (Object.keys(D).reduce((a, k) => a + v(k as Key), 0) !== Object.keys(C).reduce((a, k) => a + v(k as Key), 0)) return false;
  const net = ((v('debtors') - sold) * (100 - pct)) / 100;
  const charge = v('bad') - v('provision') + (v('debtors') - sold - net);
  const gross = v('sales') - sold + closing + onTrial + burnt - (v('stock') + v('purchases') - own + v('wages'));
  const profit = gross - (v('salaries') + owing) - (v('insurance') - ahead) - charge - (v('furniture') * dep) / 100 - (burnt - claim);
  const total = (v('furniture') * (100 - dep)) / 100 + closing + onTrial + net + claim + ahead + v('bank');
  return total === v('capital') + profit - v('drawings') - own + v('creditors') + owing && agrees(s, { gross, charge, profit, debtors: net, total });
}

export const traderUnit = unitsFor('A38')(1, 'Final accounts with goods on approval, fire and own use', 'A Trading Account, a Profit and Loss Account and a balance sheet', { build, verify });
