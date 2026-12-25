/** F22.d1: the operating and cash cycles from the accounts of a manufacturer, and the working capital they call for. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { agrees, clean, figure, inr, pickCompany, plainCheck, rupeeCheck, statement, step, unitsFor } from './F23.kit';

function build(rng: Rng): DeskSheet | null {
  const firm = pickCompany(rng);
  // Flows of a day.
  const use = rng.step(2000, 5000, 500);
  const make = use + rng.step(1500, 3500, 500);
  const [dm, dp, df] = [rng.pick([100, 200, -100]), rng.pick([50, 100, -50]), rng.pick([100, 200, -100])];
  const sold = make - df;
  const sales = sold + rng.step(1000, 3000, 500);
  const buy = use + dm;
  const [r, w, g, c, s] = [rng.int(25, 45), rng.int(8, 16), rng.int(18, 32), rng.int(30, 55), rng.int(24, 45)];
  const ends = (days: number, daily: number, rise: number) => [days * daily - 180 * rise, days * daily + 180 * rise] as const;
  const mat = ends(r, use, dm);
  const wip = ends(w, make, dp);
  const fin = ends(g, sold, df);
  const debt = ends(c, sales, rng.pick([100, 200]));
  const cred = ends(s, buy, rng.pick([50, 100]));
  const dep = 360 * rng.step(200, 600, 100);
  const spent = 360 * (make + dp - use);
  const cycle = r + w + g + c;
  const net = cycle - s;
  const cost = 360 * sold;
  const need = ((cost - dep) / 360) * net;
  if (!clean(...mat, ...wip, ...fin, ...debt, ...cred, need) || [mat, wip, fin].some(([a, b]) => Math.min(a, b) < 0.25 * Math.max(a, b))) return null;

  const pair = (l: string, x: readonly [number, number]) => [l, inr(x[0]), inr(x[1])];
  return {
    prompt: {
      text: `The accounts of ${firm} for the year are summed up below. All purchases and sales are on credit.\n\n(a) Find the material used, the cost of production and the cost of goods sold.\n(b) Work out the operating cycle and the cash cycle in days.\n(c) Estimate the working capital needed, from the cash cost of a day and the cash cycle.`,
      tables: [
        { head: ['Balance', 'Start of the year', 'End of the year'], rows: [pair('Raw material', mat), pair('Work in progress', wip), pair('Finished goods', fin), pair('Debtors', debt), pair('Creditors', cred)] },
        { head: ['For the year', 'Amount'], rows: [['Purchases of material', inr(buy * 360)], ['Wages and works expenses', inr(spent)], ['Depreciation included in works expenses', inr(dep)], ['Sales', inr(sales * 360)]] },
      ],
    },
    conventions: ['Take a year of 360 days and the average of the two balances.', 'Compare raw material with material used, work in progress with cost of production, finished goods with cost of goods sold, debtors with sales, and creditors with purchases.', 'For part (c), the cash cost of a day is the cost of goods sold without depreciation, divided by 360.'],
    checkpoints: [
      rupeeCheck('used', 'Material used', use * 360, 'Stock at the start, plus purchases, less stock at the end.'),
      rupeeCheck('sold', 'Cost of goods sold', cost, 'Add wages and works expenses, and then adjust for work in progress and finished goods.', (x) => (x.used ?? 0) + spent + wip[0] - wip[1] + fin[0] - fin[1]),
      plainCheck('cycle', 'Operating cycle, in days', cycle, 'Four periods, each balance over one day of its own flow.'),
      plainCheck('net', 'Cash cycle, in days', net, 'Take off the days for which suppliers wait.', (x) => (x.cycle ?? 0) - s),
      rupeeCheck('need', 'Working capital needed', need, 'Leave depreciation out of the cost of a day.', (x) => (((x.sold ?? 0) - dep) / 360) * (x.net ?? 0)),
    ],
    answer: [
      {
        text: '**(a) Costs of the year**',
        tables: [
          statement(`Cost statement of ${firm}`, ['₹', '₹'], [
            ['Raw material at the start', mat[0], ''], ['Add: Purchases', buy * 360, ''], ['Less: Raw material at the end', mat[1], ''], ['**Material used**', '', use * 360],
            ['Wages and works expenses', '', spent], ['Add: Work in progress at the start', '', wip[0]], ['Less: Work in progress at the end', '', wip[1]], ['**Cost of production**', '', make * 360],
            ['Add: Finished goods at the start', '', fin[0]], ['Less: Finished goods at the end', '', fin[1]], ['**Cost of goods sold**', '', cost],
          ]),
        ],
      },
      {
        text: '**(b) The cycles**',
        tables: [
          {
            caption: 'Periods in days',
            head: ['Stage', 'Average balance (₹)', 'Flow of a day (₹)', 'Days'],
            rows: [
              ['Raw material', inr(r * use), inr(use), String(r)], ['Work in progress', inr(w * make), inr(make), String(w)], ['Finished goods', inr(g * sold), inr(sold), String(g)], ['Debtors', inr(c * sales), inr(sales), String(c)],
              ['**Operating cycle**', '—', '—', `**${cycle}**`], ['Less: Creditors', inr(s * buy), inr(buy), String(s)], ['**Cash cycle**', '—', '—', `**${net}**`],
            ].map((x) => x.map((y) => y.replace('₹ ', ''))),
          },
        ],
      },
      { text: `**(c) Working capital**\nCash cost of a day: (${inr(cost)} − ${inr(dep)}) ÷ 360 = ${inr((cost - dep) / 360)}.\nWorking capital: ${inr((cost - dep) / 360)} × ${net} = ${inr(need)}.\nThis is a quick estimate. It takes every stage at full cash cost, so it is a little higher than a statement drawn up stage by stage.` },
    ],
    guide: [
      step(1, `Material used of ${inr(use * 360)}`),
      step(1, `Cost of production of ${inr(make * 360)} and cost of goods sold of ${inr(cost)}`),
      step(1, `Raw material and work in progress periods, ${r} and ${w} days, on average balances`),
      step(1, `Finished goods period of ${g} days, on the cost of goods sold`),
      step(1, `Collection period of ${c} days and an operating cycle of ${cycle} days`),
      step(1, `Creditors’ period of ${s} days on purchases, and a cash cycle of ${net} days`),
      step(1, `Depreciation left out, and working capital of ${inr(need)}`),
    ],
    watch: [
      'Each balance has its own base. Dividing everything by sales is the most common slip.',
      'Creditors are compared with purchases, not with material used.',
      'Use the average of the two balances, as the note says.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [f, z] = [(l: string) => figure(s, l), (l: string) => figure(s, l, 2)];
  const mean = (l: string) => (f(l) + z(l)) / 2;
  const used = f('Raw material') + f('Purchases of material') - z('Raw material');
  const made = used + f('Wages and works expenses') + f('Work in progress') - z('Work in progress');
  const sold = made + f('Finished goods') - z('Finished goods');
  const cycle = 360 * (mean('Raw material') / used + mean('Work in progress') / made + mean('Finished goods') / sold + mean('Debtors') / f('Sales'));
  const net = cycle - (360 * mean('Creditors')) / f('Purchases of material');
  return agrees(s, { used, sold, cycle: Math.round(cycle), net: Math.round(net), need: ((sold - f('Depreciation included in works expenses')) / 360) * Math.round(net) });
}

export const cycles = unitsFor('F22')(1, 'Operating cycle and cash cycle from the accounts', 'Costs, five periods on their own bases, and the working capital that follows', { build, verify });
