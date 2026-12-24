/** A33.d4: sinking fund over three years, sale of the investments and of the old machine. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { sinkingFund, type FundYear } from '@/engine/accounting/assetMethods';
import { grab, money, pickTrader } from './A29.kit';
import { account, agrees, clean, inr, step, unitsFor } from './kit';

function build(rng: Rng): DeskSheet | null {
  const [rate, unit] = rng.pick([[5, 400], [10, 100]] as const);
  const charge = unit * rng.int(Math.ceil(30_000 / unit), Math.floor(80_000 / unit));
  const [y1, y2, y3] = sinkingFund(charge, rate, 3) as [FundYear, FundYear, FundYear];
  const residual = rng.step(4000, 12_000, 500);
  const cost = y3.fund + residual;
  const gain = rng.pick([-1, 1]) * rng.step(1000, 5000, 100);
  const sale = y2.fund + gain;
  const scrap = residual + rng.pick([1, 2, 3]) * 1000 + rng.step(3000, 7000, 500);
  const reserve = y3.fund + gain - (cost - scrap);
  if (!clean(y2.interest, y3.interest, y2.fund, y3.fund, cost, reserve) || reserve < 800 || reserve === Math.abs(gain)) return null;
  const firm = pickTrader(rng);
  const [d1, d2, d3] = ['31 March 2024', '31 March 2025', '31 March 2026'];
  return {
    prompt: {
      text: `${firm} bought a machine on 1 April 2023 for ${inr(cost)}. It is to be replaced after three years through a sinking fund. A yearly charge of ${inr(charge)} was found from tables, so that the fund reaches the cost less the expected residual value of ${inr(residual)}. The charge and the interest are invested on 31 March of each year at ${rate}% a year. On 31 March 2026 nothing more is invested, the investments are sold for ${inr(sale)}, and the old machine is sold for ${inr(scrap)}.\n\nPrepare for the three years the Sinking Fund Account and the Sinking Fund Investments Account, and close the Machinery Account on 31 March 2026.`,
    },
    conventions: ['Interest is received on 31 March, on the investments held since the start of the year. The results of both sales are taken to the fund, and its last balance to the General Reserve. The Machinery Account is kept at cost.'],
    checkpoints: [
      money('second', 'Amount invested on 31 March 2025', charge + y2.interest, 'The charge of the year, with the interest of the year.'),
      money('held', 'Investments before the sale', y2.fund, 'Two amounts were invested.', (o) => charge + (o.second ?? 0)),
      money('fund', 'Fund on 31 March 2026, before the sales are recorded', y3.fund, 'Balance of the year before, interest on it, and the third charge.', (o) => (o.held ?? 0) * (1 + rate / 100) + charge),
      money('reserve', 'Balance taken to the General Reserve', reserve, 'The result of the investments, and the cost of the machine that was not recovered.', (o) => (o.fund ?? 0) + sale - (o.held ?? 0) - (cost - scrap)),
    ],
    answer: [
      {
        text: '**1. Sinking Fund Account**',
        tables: [
          account('Sinking Fund Account, 2023-24', ['₹'], [[`${d1} To Balance c/d`, y1.fund]], [[`${d1} By Profit and Loss A/c`, charge]]),
          account('Sinking Fund Account, 2024-25', ['₹'], [[`${d2} To Balance c/d`, y2.fund]], [['1 April 2024 By Balance b/d', y1.fund], [`${d2} By Interest A/c`, y2.interest], [`${d2} By Profit and Loss A/c`, charge]]),
          account(
            'Sinking Fund Account, 2025-26',
            ['₹'],
            [...(gain < 0 ? [[`${d3} To Sinking Fund Investments A/c (loss)`, -gain] as const] : []), [`${d3} To Machinery A/c`, cost - scrap], [`${d3} To General Reserve A/c`, reserve]],
            [['1 April 2025 By Balance b/d', y2.fund], [`${d3} By Interest A/c`, y3.interest], [`${d3} By Profit and Loss A/c`, charge], ...(gain > 0 ? [[`${d3} By Sinking Fund Investments A/c (profit)`, gain] as const] : [])],
          ),
        ],
      },
      {
        text: '**2. Sinking Fund Investments Account**',
        tables: [
          account('Sinking Fund Investments Account, 2023-24', ['₹'], [[`${d1} To Bank A/c`, charge]], [[`${d1} By Balance c/d`, charge]]),
          account('Sinking Fund Investments Account, 2024-25', ['₹'], [['1 April 2024 To Balance b/d', charge], [`${d2} To Bank A/c`, charge + y2.interest]], [[`${d2} By Balance c/d`, y2.fund]]),
          account('Sinking Fund Investments Account, 2025-26', ['₹'], [['1 April 2025 To Balance b/d', y2.fund], ...(gain > 0 ? [[`${d3} To Sinking Fund A/c (profit)`, gain] as const] : [])], [[`${d3} By Bank A/c (sale)`, sale], ...(gain < 0 ? [[`${d3} By Sinking Fund A/c (loss)`, -gain] as const] : [])]),
        ],
      },
      {
        text: '**3. Machinery Account**',
        tables: [account('Machinery Account, 2025-26', ['₹'], [['1 April 2025 To Balance b/d', cost]], [[`${d3} By Bank A/c (sale)`, scrap], [`${d3} By Sinking Fund A/c`, cost - scrap]])],
      },
      { text: `**4. Workings**\n- Interest of the second year: ${inr(charge)} × ${rate}% = ${inr(y2.interest)}.\n- Interest of the third year: ${inr(y2.fund)} × ${rate}% = ${inr(y3.interest)}.\n- Fund before the sales: ${inr(y2.fund)} + ${inr(y3.interest)} + ${inr(charge)} = ${inr(y3.fund)}.` },
    ],
    guide: [
      step(1, `Equal charge of ${inr(charge)} credited to the fund in each year`),
      step(1, `Interest of ${inr(y2.interest)} in the second year and ${inr(y3.interest)} in the third`),
      step(1, `Investments of ${inr(charge)} and then ${inr(charge + y2.interest)}, with none in the last year`),
      step(1, `Fund of ${inr(y3.fund)} before the sales`),
      step(1, `${gain > 0 ? 'Profit' : 'Loss'} of ${inr(Math.abs(gain))} on the investments, taken to the fund`),
      step(1, `Cost of ${inr(cost - scrap)} that was not recovered, charged to the fund`),
      step(1, `Balance of ${inr(reserve)} moved to the General Reserve`),
    ],
    watch: [
      'In the first year there is no interest, because the first amount is invested at the end of the year.',
      'The charge and interest of the last year stay in the bank, as the money is needed at once.',
      'Keep the fund and its investments apart: one has a credit balance, the other a debit balance.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [cost, charge, sale, scrap] = [/2023 for ₹ ([\d,]+)/, /charge of ₹ ([\d,]+)/, /investments are sold for ₹ ([\d,]+)/, /machine is sold for ₹ ([\d,]+)/].map((re) => grab(s, re)) as [number, number, number, number];
  const i = grab(s, /year at (\d+)% a year/);
  const second = charge + (charge * i) / 100;
  const held = charge + second;
  const fund = held + (held * i) / 100 + charge;
  return fund + grab(s, /residual value of ₹ ([\d,]+)/) === cost && agrees(s, { second, held, fund, reserve: fund + (sale - held) - cost + scrap });
}

export const sinkingFundUnit = unitsFor('A33')(4, 'Replacing a machine through a sinking fund', 'Sinking Fund, Investments and Machinery Accounts over three years', { build, verify });
