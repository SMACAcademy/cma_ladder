/** A38.d2: Manufacturing, Trading and Profit and Loss Accounts, with goods transferred above cost. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { check, listOf, notePercents, pickPerson, read } from './A38.kit';
import { account, agrees, clean, inr, num, step, unitsFor, type Entry } from './kit';

const L = {
  raw0: 'Raw materials, 1 April 2025', raw1: 'Raw materials, 31 March 2026', bought: 'Raw materials purchased', wip0: 'Work in progress, 1 April 2025', wip1: 'Work in progress, 31 March 2026',
  wages: 'Factory wages', factory: 'Factory rent and power', plant: 'Depreciation of plant', scrap: 'Sale of factory scrap',
  fin0: 'Finished goods, 1 April 2025, at the transfer price', fin1: 'Finished goods, 31 March 2026, at the transfer price', sales: 'Sales', office: 'Office and selling expenses',
} as const;
type Key = keyof typeof L;

function build(rng: Rng): DeskSheet | null {
  const k = (a: number, b: number, by = 1000) => rng.step(a, b, by);
  const p = rng.pick([10, 20, 25]);
  const stock = () => (k(20_000, 60_000, 2000) * (100 + p)) / 100;
  const v: Record<Key, number> = {
    raw0: k(16_000, 40_000), raw1: k(16_000, 40_000), bought: k(1_40_000, 2_40_000), wip0: k(10_000, 30_000), wip1: k(10_000, 30_000),
    wages: k(60_000, 1_10_000), factory: k(24_000, 50_000), plant: k(10_000, 24_000), scrap: k(2000, 7000), fin0: stock(), fin1: stock(), sales: 0, office: k(30_000, 60_000),
  };
  const used = v.raw0 + v.bought - v.raw1;
  const spent = used + v.wages + v.factory + v.plant + v.wip0;
  const cost = spent - v.wip1 - v.scrap;
  const loaded = (cost * p) / 100;
  const into = cost + loaded;
  v.sales = Math.round(((into + v.fin0 - v.fin1) * rng.pick([120, 125, 130])) / 100_000) * 1000;
  const gross = v.sales + v.fin1 - v.fin0 - into;
  const [was, now] = [v.fin0, v.fin1].map((x) => (x * p) / (100 + p)) as [number, number];
  const change = Math.abs(now - was);
  const up = now > was;
  const profit = loaded + gross - v.office - now + was;
  if (!clean(loaded, into, was, now, gross, v.fin0, v.fin1) || change < 1000 || Math.abs(v.wip0 - v.wip1) < 2000 || profit < 20_000) return null;
  const who = pickPerson(rng);

  const profits: Entry[] = [['By Profit of the Manufacturing Account', loaded], ['By Gross profit b/d', gross]];
  const charges: Entry[] = [['To Office and selling expenses', v.office]];
  const reserve = `Provision for unrealised profit, ${num(Math.max(now, was))} − ${num(Math.min(now, was))}`;
  if (up) charges.push([`To ${reserve}`, change]);
  else profits.push([`By ${reserve}`, change]);
  charges.push(['To Net profit', profit]);

  return {
    prompt: {
      text: `${who} makes goods in a factory and sells them in an adjoining shop. From the figures below, for the year ended 31 March 2026, prepare the Manufacturing Account, the Trading Account and the Profit and Loss Account.`,
      tables: [listOf('Figures of the year (₹)', (Object.keys(L) as Key[]).map((x): [string, number] => [L[x], v[x]]))],
    },
    conventions: [
      `Finished goods are transferred to the shop at factory cost plus ${p}%.`,
      'Work in progress is valued at factory cost, and scrap is credited to the Manufacturing Account.',
      'A provision for the unrealised profit in the opening stock of finished goods was brought forward.',
    ],
    checkpoints: [
      check('used', 'Raw materials consumed', used, 'Opening stock and purchases, less closing stock.'),
      check('cost', 'Factory cost of the goods finished', cost, 'Materials, wages, factory expenses and depreciation, with opening work in progress in and closing work in progress and scrap out.', (o) => (o.used ?? 0) + v.wages + v.factory + v.plant + v.wip0 - v.wip1 - v.scrap),
      check('loaded', 'Profit of the Manufacturing Account', loaded, `${p}% of the factory cost.`, (o) => ((o.cost ?? 0) * p) / 100),
      check('gross', 'Gross profit of the shop', gross, 'The shop is charged with the transfer price, and both its stocks are at the transfer price.', (o) => v.sales + v.fin1 - v.fin0 - (o.cost ?? 0) - (o.loaded ?? 0)),
      check('profit', 'Net profit', profit, 'Both profits, less the expenses, and only the change in the provision.', (o) => (o.loaded ?? 0) + (o.gross ?? 0) - v.office - now + was),
    ],
    answer: [
      {
        text: `**Accounts of ${who} for the year ended 31 March 2026**`,
        tables: [
          account('Manufacturing Account', ['₹'],
            [['To Work in progress, opening', v.wip0], [`To Raw materials consumed, ${num(v.raw0)} + ${num(v.bought)} − ${num(v.raw1)}`, used], ['To Wages', v.wages], ['To Rent and power', v.factory], ['To Depreciation of plant', v.plant], ['To Manufacturing profit', loaded]],
            [['By Work in progress, closing', v.wip1], ['By Sale of scrap', v.scrap], [`By Trading Account: ${num(cost)} + ${num(loaded)}`, into]]),
          account('Trading Account', ['₹'],
            [['To Finished goods, opening', v.fin0], ['To Manufacturing Account', into], ['To Gross profit c/d', gross]],
            [['By Sales', v.sales], ['By Finished goods, closing', v.fin1]]),
          account('Profit and Loss Account', ['₹'], charges, profits),
        ],
      },
      {
        text: [
          '**Working notes**',
          `1. Factory cost: ${inr(spent)} − ${inr(v.wip1)} − ${inr(v.scrap)} = ${inr(cost)}. Profit added: ${inr(cost)} × ${p}% = ${inr(loaded)}.`,
          `2. Unrealised profit is ${p} ÷ ${100 + p} of the transfer price. Opening stock: ${inr(was)}. Closing stock: ${inr(now)}. The provision ${up ? 'rises' : 'falls'} by ${inr(change)}.`,
          `3. In the balance sheet finished goods stand at ${inr(v.fin1)} − ${inr(now)} = ${inr(v.fin1 - now)}.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Raw materials consumed of ${inr(used)}`),
      step(1, 'Both figures of work in progress on the right sides, and scrap credited'),
      step(1, `Factory cost of ${inr(cost)}`),
      step(1, `Manufacturing profit of ${inr(loaded)}, and goods transferred at ${inr(into)}`),
      step(1, `Gross profit of ${inr(gross)}, with both stocks at the transfer price`),
      step(1, `Provision ${up ? 'raised' : 'lowered'} by ${inr(change)}`),
      step(1, `Net profit of ${inr(profit)}, with both profits credited`),
    ],
    watch: [
      `The profit inside a stock is ${p} ÷ ${100 + p} of the transfer price, and not ${p}% of it.`,
      'Only the change in the provision passes through the Profit and Loss Account.',
      'Work in progress belongs to the Manufacturing Account, finished goods to the Trading Account.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const v = (k: Key) => read(s, L[k]);
  const p = notePercents(s)[0] ?? NaN;
  const used = v('raw0') - v('raw1') + v('bought');
  const cost = used + v('wages') + v('factory') + v('plant') - v('scrap') + (v('wip0') - v('wip1'));
  const loaded = (cost * p) / 100;
  // By another route: the profit of the firm with both stocks of finished goods brought back to cost.
  const atCost = (x: number) => (x * 100) / (100 + p);
  const profit = v('sales') - (atCost(v('fin0')) + cost - atCost(v('fin1'))) - v('office');
  const gross = v('sales') - (v('fin0') + cost + loaded - v('fin1'));
  return Math.abs(profit - Math.round(profit)) < 1e-6 && agrees(s, { used, cost, loaded, gross, profit });
}

export const makerUnit = unitsFor('A38')(2, 'Accounts of a manufacturer, transfer above cost', 'A Manufacturing, a Trading and a Profit and Loss Account', { build, verify });
