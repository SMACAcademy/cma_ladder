/** C46.d1 to C46.d3: two companies by DuPont analysis, a division with a new project, and missing figures of three divisions. */
import { dupont, residualIncome, roi } from '@/engine/costing/divisions';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { grab, percentCheck as percentBox, rupeeCheck, statement } from '../P08/C22.kit';
import { agrees, clean, figure, inr, num, pickFirm, printed, step, unitsFor } from './kit';

const unitOf = unitsFor('C46');
const near = (x: number, dp: number) => Math.abs(x * 10 ** dp - Math.round(x * 10 ** dp)) < 1e-6;
/** A ratio or a percentage as it is written: no needless noughts. */
const txt = (x: number) => String(Math.round(x * 100) / 100);
/** A whole percentage that is worked from other percentages: a hair of rounding is let pass. */
const percentCheck = (...args: Parameters<typeof percentBox>) => ({ ...percentBox(...args), tolerance: args[4] ? 0.05 : 0 });
const times = (x: number) => (x === 1 ? '1 time' : `${txt(x)} times`);
const PAIRS = [['Anjani Paper', 'Bela Paper'], ['Champa Foods', 'Devika Foods'], ['Eshan Tiles', 'Falguni Tiles'], ['Girnar Pumps', 'Harit Pumps']] as const;
const PLACES = [['North', 'South', 'West'], ['Pune', 'Surat', 'Nashik'], ['Paints', 'Pipes', 'Glass'], ['Tools', 'Toys', 'Lamps']] as const;

// ---------------------------------------------------------------- d1: two companies in three factors

/** Pairs of companies with whole returns: the first lives on its margin, the second on borrowed money. */
const MIXES = [10, 12, 15, 16].flatMap((m) => [1, 1.2, 1.25].flatMap((t) => [1.25, 1.5].map((k) => ({ m, t, k }))))
  .flatMap((f1) => [4, 5, 6, 8].flatMap((m) => [1.5, 1.6, 2, 2.5].flatMap((t) => [2.5, 3, 4].map((k) => ({ f1, f2: { m, t, k } })))))
  .filter(({ f1, f2 }) => {
    const [r1, r2, r3] = [f1.m * f1.t * f1.k, f2.m * f2.t * f2.k, f1.m * f2.t * f1.k];
    return [r1, r2, r3].every((r) => near(r, 0)) && r2 > r1 && r2 <= 48;
  });

function buildTwo(rng: Rng): DeskSheet | null {
  const [a, b] = rng.pick(PAIRS);
  const { f1, f2 } = rng.pick(MIXES);
  const make = (f: typeof f1) => {
    const equity = rng.step(20_00_000, 80_00_000, 4_00_000);
    const assets = equity * f.k;
    const sales = assets * f.t;
    return { sales, netProfit: (sales * f.m) / 100, assets, equity };
  };
  const [x, y] = [make(f1), make(f2)];
  const [d1, d2] = [dupont(x), dupont(y)];
  const faster = f1.m * f2.t * f1.k;
  if (!clean(...[x, y].flatMap((v) => [v.sales, v.netProfit, v.assets, v.equity]))) return null;
  if (![d1.roe, d2.roe, faster].every((v) => near(v, 0)) || d2.roe <= d1.roe || d2.roe > 60) return null;
  const [r1, r2, r3] = [d1.roe, d2.roe, faster].map(Math.round) as [number, number, number];
  const line = (label: string, f: (v: typeof x) => number) => [label, inr(f(x)), inr(f(y))];
  return {
    prompt: {
      text: `The figures of ${a} and ${b}, two companies of the same trade, for the year ended 31 March 2026 are given below.\n\n(a) Work out the net profit margin, the asset turnover, the equity multiplier and the return on equity of each company.\n(b) What would the return on equity of ${a} be if it turned its assets over as fast as ${b}, with its own margin and equity multiplier unchanged?\n(c) An investor means to buy shares in ${b} because of its higher return on equity. Give your advice in two or three sentences.`,
      tables: [{ head: ['Particulars', a, b], rows: [line('Sales', (v) => v.sales), line('Net profit', (v) => v.netProfit), line('Total assets', (v) => v.assets), line('Equity', (v) => v.equity)] }],
    },
    conventions: ['Use total assets and equity as given, at the end of the year.', 'Show turnover and multiplier in times, to two decimal places where needed.'],
    checkpoints: [
      percentCheck('m1', `Net profit margin of ${a}`, f1.m, 'Net profit ÷ sales.'),
      percentCheck('r1', `Return on equity of ${a}`, r1, 'Margin × asset turnover × equity multiplier. Check it with net profit ÷ equity.', (own) => (own.m1 ?? 0) * f1.t * f1.k),
      percentCheck('m2', `Net profit margin of ${b}`, f2.m, 'Net profit ÷ sales.'),
      percentCheck('r2', `Return on equity of ${b}`, r2, 'Margin × asset turnover × equity multiplier. Check it with net profit ÷ equity.', (own) => (own.m2 ?? 0) * f2.t * f2.k),
      percentCheck('r3', `Return on equity of ${a} at the faster turnover`, r3, `Keep margin and multiplier of ${a}, and take only the turnover of ${b}.`, (own) => (own.m1 ?? 0) * f2.t * f1.k),
    ],
    answer: [
      {
        text: '**(a) DuPont analysis**',
        tables: [statement('Factors of return on equity', [a, b], [
          ['Net profit margin (net profit ÷ sales)', `${f1.m}%`, `${f2.m}%`],
          ['Asset turnover (sales ÷ total assets)', times(d1.turnover), times(d2.turnover)],
          ['Equity multiplier (total assets ÷ equity)', times(d1.multiplier), times(d2.multiplier)],
          ['**Return on equity (product of the three)**', `${r1}%`, `${r2}%`],
        ])],
      },
      {
        text: [
          `Working for ${a}: ${num(x.netProfit)} ÷ ${num(x.sales)} = ${f1.m}%; ${num(x.sales)} ÷ ${num(x.assets)} = ${txt(d1.turnover)}; ${num(x.assets)} ÷ ${num(x.equity)} = ${txt(d1.multiplier)}.`,
          `Working for ${b}: ${num(y.netProfit)} ÷ ${num(y.sales)} = ${f2.m}%; ${num(y.sales)} ÷ ${num(y.assets)} = ${txt(d2.turnover)}; ${num(y.assets)} ÷ ${num(y.equity)} = ${txt(d2.multiplier)}.`,
          `Check: ${num(x.netProfit)} ÷ ${num(x.equity)} = ${r1}% and ${num(y.netProfit)} ÷ ${num(y.equity)} = ${r2}%.`,
        ].join('\n'),
      },
      { text: `**(b) Faster turnover for ${a}**\n${f1.m}% × ${txt(f2.t)} × ${txt(f1.k)} = ${r3}%, against ${r1}% now.` },
      {
        text: [
          '**(c) Advice**',
          `The higher return of ${b} does not come from a better margin: it keeps ${f2.m}% of its sales, ${a} keeps ${f1.m}%. It comes from a faster turnover and, above all, from an equity multiplier of ${txt(f2.k)}. Its owners have paid for only ${txt(100 / f2.k)}% of the assets, and the rest is owed to others.`,
          `So ${b} is the riskier company: if sales fall, interest and repayments must still be met. ${a} has a sound margin and little debt, and could reach ${r3}% by using its assets better. The investor should not decide by the return on equity alone.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Both margins: ${f1.m}% and ${f2.m}%`),
      step(1, `Both asset turnovers: ${txt(f1.t)} and ${times(f2.t)}`),
      step(1, `Both equity multipliers: ${txt(f1.k)} and ${times(f2.k)}`),
      step(1, `Both returns on equity, ${r1}% and ${r2}%, as the product of the three`),
      step(1, `${a} at the turnover of ${b}: ${r3}%`),
      step(1, `Says that the return of ${b} rests largely on borrowed money, not on its margin`),
      step(1, 'Advice that weighs the greater risk against the higher return'),
    ],
    watch: [
      'The equity multiplier is total assets ÷ **equity**, not debt ÷ equity.',
      'Check each product with net profit ÷ equity. The two must agree.',
      'Part (c) wants a judgement drawn from the factors. Repeating the two returns earns nothing.',
    ],
  };
}

function verifyTwo(s: DeskSheet): boolean {
  const [x, y] = [1, 2].map((c) => ({ s: figure(s, 'Sales', c), n: figure(s, 'Net profit', c), a: figure(s, 'Total assets', c), e: figure(s, 'Equity', c) })) as [Record<'s' | 'n' | 'a' | 'e', number>, Record<'s' | 'n' | 'a' | 'e', number>];
  const r1 = (100 * x.n) / x.e;
  return agrees(s, { m1: (100 * x.n) / x.s, r1, m2: (100 * y.n) / y.s, r2: (100 * y.n) / y.e, r3: (r1 * (y.s / y.a)) / (x.s / x.a) });
}

export const twoFirmsUnit = unitOf(1, 'DuPont analysis: two companies compared', 'Three factors and the return on equity of two companies, with advice to an investor', { build: buildTwo, verify: verifyTwo });

// ---------------------------------------------------------------- d2: a new project under both measures

function buildProject(rng: Rng): DeskSheet | null {
  const rate = rng.pick([12, 14, 15, 16]);
  // The other assets are `weight` times the machine, so the new rate is a whole one.
  const weight = rng.pick([2, 3, 4]);
  const earns = rate + rng.int(1, 4);
  const now = earns + (weight + 1) * (weight === 2 ? rng.int(1, 3) : rng.int(1, 2));
  const life = rng.pick([4, 5, 8, 10]);
  const cost = rng.step(8_00_000, 20_00_000, 1_00_000);
  const assets = cost * weight;
  const working = rng.pick([2, 3, 4, 5]) * 2_00_000;
  const fixed = assets - working;
  const profit = (assets * now) / 100;
  const gain = (cost * earns) / 100;
  const dep = cost / life;
  const after = roi(profit + gain, assets + cost);
  if (fixed < working || !clean(profit, gain, dep) || !near(after, 0) || Math.round(after) >= now) return null;
  const then = Math.round(after);
  const [ri1, ri2] = [residualIncome(profit, assets, rate), residualIncome(profit + gain, assets + cost, rate)];
  if (!clean(ri1, ri2)) return null;
  const firm = pickFirm(rng);
  const place = rng.pick(rng.pick(PLACES));
  return {
    prompt: {
      text: `The ${place} division of ${firm} may buy a new machine. The company’s cost of capital is ${rate}%. The figures of the division are given below.\n\n(a) Work out the return on investment (ROI) of the division without the machine, and with it in its first year.\n(b) Work out the residual income in both cases.\n(c) What will the head of the division decide if a bonus depends on ROI, and what if it depends on residual income? Which decision is right for the company?`,
      tables: [{
        head: ['Particulars', 'Amount'],
        rows: [
          ['Fixed assets of the division at book value', inr(fixed)],
          ['Net current assets of the division', inr(working)],
          ['Yearly profit of the division', inr(profit)],
          ['Cost of the new machine', inr(cost)],
          ['Yearly earnings from the machine before depreciation', inr(gain + dep)],
          ['Life of the machine', `${life} years, no scrap value`],
        ],
      }],
    },
    conventions: ['Straight-line depreciation. The profit of the division is after depreciation, before interest and tax.', 'Assets are taken at their value at the start of the year.', 'The other assets and their profit stay the same.'],
    checkpoints: [
      percentCheck('roi1', 'ROI without the machine', now, 'Profit ÷ fixed assets and net current assets together.'),
      rupeeCheck('gain', 'Yearly profit from the machine', gain, 'Take a year’s depreciation from its earnings.', undefined, 0),
      percentCheck('roi2', 'ROI with the machine', then, 'Add the profit of the machine to the profit, and its cost to the assets.', (own) => (100 * (profit + (own.gain ?? 0))) / (assets + cost)),
      rupeeCheck('ri1', 'Residual income without the machine', ri1, `Profit less ${rate}% of the assets.`, (own) => ((own.roi1 ?? 0) - rate) * (assets / 100)),
      rupeeCheck('ri2', 'Residual income with the machine', ri2, 'The charge is now on the larger assets.', (own) => profit + (own.gain ?? 0) - ((assets + cost) * rate) / 100),
    ],
    answer: [
      {
        text: [
          '**Working notes**',
          `1. Assets now: ${inr(fixed)} + ${inr(working)} = ${inr(assets)}. With the machine: ${inr(assets + cost)}.`,
          `2. Depreciation of the machine: ${inr(cost)} ÷ ${life} = ${inr(dep)} a year.`,
          `3. Profit from the machine: ${inr(gain + dep)} − ${inr(dep)} = ${inr(gain)}, which is ${earns}% of its cost.`,
        ].join('\n'),
      },
      {
        text: '**(a) and (b) Both measures**',
        tables: [statement('The division without and with the machine (₹)', ['Without', 'With'], [
          ['Profit', profit, profit + gain],
          ['Assets', assets, assets + cost],
          ['**Return on investment**', `${now}%`, `${then}%`],
          [`Charge for the assets at ${rate}%`, (assets * rate) / 100, ((assets + cost) * rate) / 100],
          ['**Residual income (profit less charge)**', ri1, ri2],
        ])],
      },
      {
        text: [
          '**(c) The decision**',
          `- **Bonus on ROI:** the head refuses the machine, because ROI would fall from ${now}% to ${then}%.`,
          `- **Bonus on residual income:** the head buys it, because residual income rises by ${inr(ri2 - ri1)}.`,
          `- **The company** should want the machine. It earns ${earns}%, and capital costs only ${rate}%. Here ROI leads the head away from the interest of the company, while residual income gives goal congruence.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `ROI without the machine: ${now}%`),
      step(1, `Depreciation of ${inr(dep)}, so a profit of ${inr(gain)} from the machine`),
      step(1, `ROI with the machine: ${then}%`),
      step(1, `Residual income without the machine: ${inr(ri1)}`),
      step(1, `Residual income with the machine: ${inr(ri2)}`),
      step(1, 'The two decisions of the head, each with its reason'),
      step(1, `Says that buying is right for the company, as ${earns}% is more than ${rate}%`),
    ],
    watch: [
      'The earnings are given **before** depreciation. ROI and residual income use the profit after it.',
      'With the machine, both the profit and the assets change. Do not divide the old profit by the new assets.',
      'In part (c) compare the machine with the right rate: the present ROI for one bonus, the cost of capital for the other.',
    ],
  };
}

function verifyProject(s: DeskSheet): boolean {
  const rate = grab(s, /capital is (\d+)%/) / 100;
  const v = (l: string) => figure(s, l);
  const assets = v('Fixed assets of the division at book value') + v('Net current assets of the division');
  const [p, c] = [v('Yearly profit of the division'), v('Cost of the new machine')];
  const gain = v('Yearly earnings from the machine before depreciation') - c / v('Life of the machine');
  const ri1 = p - rate * assets;
  return agrees(s, { roi1: (100 * p) / assets, gain, roi2: (100 * (p + gain)) / (assets + c), ri1, ri2: ri1 + gain - rate * c });
}

export const projectUnit = unitOf(2, 'A new machine: ROI against residual income', 'Both measures with and without a project, and what each makes the manager do', { build: buildProject, verify: verifyProject });

// ---------------------------------------------------------------- d3: missing figures of three divisions

function buildMissing(rng: Rng): DeskSheet | null {
  const names = rng.pick(PLACES);
  const rate = rng.pick([10, 12, 14, 15]);
  const a = { m: rng.pick([6, 8, 9, 10]), t: rng.pick([2, 2.5, 3]), assets: rng.step(20_00_000, 50_00_000, 5_00_000) };
  const b = { m: rng.pick([2, 3, 4]), t: rng.pick([5, 6, 7]), assets: rng.step(20_00_000, 60_00_000, 5_00_000) };
  const c = { m: rng.pick([15, 16, 18, 20]), t: rng.pick([1, 1.25, 1.5]), assets: rng.step(40_00_000, 90_00_000, 5_00_000) };
  const of = (d: typeof a) => {
    const sales = d.assets * d.t;
    const profit = (sales * d.m) / 100;
    return { ...d, sales, profit, roi: roi(profit, d.assets), ri: residualIncome(profit, d.assets, rate) };
  };
  const [x, y, z] = [of(a), of(b), of(c)];
  if (![x, y, z].every((d) => clean(d.sales, d.profit, d.ri) && near(d.roi, 0))) return null;
  const [rx, ry, rz] = [x, y, z].map((d) => Math.round(d.roi)) as [number, number, number];
  if (new Set([rx, ry, rz]).size < 3 || new Set([x.ri, y.ri, z.ri]).size < 3) return null;
  const all = [x, y, z].map((d, i) => ({ ...d, name: names[i] as string, roi: Math.round(d.roi) }));
  const best = (f: (d: (typeof all)[number]) => number) => all.reduce((p, d) => (f(d) > f(p) ? d : p));
  const [topRoi, topRi] = [best((d) => d.roi), best((d) => d.ri)];
  const weakest = all.reduce((p, d) => (d.roi < p.roi ? d : p));
  const thin = weakest.name === names[1];
  const firm = pickFirm(rng);
  return {
    prompt: {
      text: `Some figures of the three divisions of ${firm} are missing from a report. The company requires ${rate}% on operating assets.\n\n(a) Find the missing figures.\n(b) Find the residual income of each division.\n(c) Which division is best by return on investment (ROI), and which by residual income? Where should the division with the lowest ROI look for an improvement?`,
      tables: [{
        head: ['Particulars', names[0], names[1], names[2]],
        rows: [
          ['Sales', inr(x.sales), '?', '?'],
          ['Operating profit', inr(x.profit), inr(y.profit), '?'],
          ['Operating assets', inr(x.assets), '?', inr(z.assets)],
          ['Margin on sales', '?', `${b.m}%`, `${c.m}%`],
          ['Asset turnover', '?', '?', times(c.t)],
          ['ROI', '?', `${ry}%`, '?'],
        ],
      }],
    },
    conventions: ['ROI is operating profit ÷ operating assets.', 'The same required rate applies to all three divisions.'],
    checkpoints: [
      percentCheck('roi1', `ROI of ${names[0]}`, rx, 'Operating profit ÷ operating assets.'),
      rupeeCheck('sales2', `Sales of ${names[1]}`, y.sales, 'The profit is the given margin of these sales.', undefined, 0),
      rupeeCheck('assets2', `Operating assets of ${names[1]}`, y.assets, 'The profit is the given ROI of these assets.', undefined, 0),
      rupeeCheck('profit3', `Operating profit of ${names[2]}`, z.profit, 'Find sales from assets and turnover, then apply the margin.', undefined, 0),
      rupeeCheck('ri2', `Residual income of ${names[1]}`, y.ri, `Take ${rate}% of its assets from its profit.`, (own) => y.profit - ((own.assets2 ?? 0) * rate) / 100),
      rupeeCheck('ri3', `Residual income of ${names[2]}`, z.ri, `Take ${rate}% of its assets from its profit.`, (own) => (own.profit3 ?? 0) - (z.assets * rate) / 100),
    ],
    answer: [
      {
        text: [
          '**Working notes**',
          `1. ${names[0]}: margin ${num(x.profit)} ÷ ${num(x.sales)} = ${a.m}%; turnover ${num(x.sales)} ÷ ${num(x.assets)} = ${txt(a.t)}; ROI ${a.m}% × ${txt(a.t)} = ${rx}%.`,
          `2. ${names[1]}: sales ${num(y.profit)} ÷ ${b.m}% = ${num(y.sales)}; assets ${num(y.profit)} ÷ ${ry}% = ${num(y.assets)}; turnover ${ry}% ÷ ${b.m}% = ${txt(b.t)}.`,
          `3. ${names[2]}: sales ${num(z.assets)} × ${txt(c.t)} = ${num(z.sales)}; profit ${c.m}% of it = ${num(z.profit)}; ROI ${c.m}% × ${txt(c.t)} = ${rz}%.`,
        ].join('\n'),
      },
      {
        text: '**(a) and (b) Completed report**',
        tables: [statement('Performance of the divisions (₹)', [...names], [
          ['Sales', x.sales, y.sales, z.sales],
          ['Operating profit', x.profit, y.profit, z.profit],
          ['Operating assets', x.assets, y.assets, z.assets],
          ['Margin on sales', `${a.m}%`, `${b.m}%`, `${c.m}%`],
          ['Asset turnover', times(a.t), times(b.t), times(c.t)],
          ['**ROI**', `${rx}%`, `${ry}%`, `${rz}%`],
          [`Charge at ${rate}% of assets`, ...[x, y, z].map((d) => (d.assets * rate) / 100)],
          ['**Residual income**', x.ri, y.ri, z.ri],
        ])],
      },
      {
        text: [
          '**(c) Comments**',
          `- By ROI, ${topRoi.name} is best with ${topRoi.roi}%. By residual income, ${topRi.name} is best with ${inr(topRi.ri)}.${topRoi.name === topRi.name ? '' : ' The two differ because residual income is an amount and grows with the size of the division.'}`,
          `- ${weakest.name} has the lowest ROI. ${thin ? `Its assets are turned over ${times(weakest.t)}, faster than in the other divisions, but its margin of ${weakest.m}% is thin. It should look at its prices and its costs.` : `Its turnover of ${txt(weakest.t)} is ${weakest.name === names[2] ? 'the slowest of the three' : `well below the ${txt(b.t)} of ${names[1]}`}. It should ask whether stocks, debtors or machines lie idle.${weakest.name === names[2] ? '' : ` Its margin of ${weakest.m}% is also well below the ${c.m}% of ${names[2]}, so prices and costs deserve a look too.`}`}`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `${names[0]}: margin ${a.m}%, turnover ${txt(a.t)}, ROI ${rx}%`),
      step(1, `${names[1]}: sales of ${inr(y.sales)} and assets of ${inr(y.assets)}`),
      step(0.5, `${names[1]}: turnover ${txt(b.t)}`),
      step(1, `${names[2]}: sales of ${inr(z.sales)} and profit of ${inr(z.profit)}`),
      step(0.5, `${names[2]}: ROI ${rz}%`),
      step(1, `Residual incomes of ${inr(x.ri)}, ${inr(y.ri)} and ${inr(z.ri)}`),
      step(1, `Best by ROI: ${topRoi.name}. Best by residual income: ${topRi.name}`),
      step(1, weakest.name === names[0] ? `Names a weak factor of ${weakest.name} with its figure: turnover ${txt(weakest.t)} or margin ${weakest.m}%` : `Points to the ${thin ? 'thin margin' : 'slow turnover'} of ${weakest.name}`),
    ],
    watch: [
      'Two of the three figures margin, turnover and ROI always give the third.',
      'The margin is a percentage of sales, ROI a percentage of assets. Divide the profit by the right one.',
      'Say what lies behind a low ROI: the margin or the turnover. Advice to “work harder” earns nothing.',
    ],
  };
}

function verifyMissing(s: DeskSheet): boolean {
  const rate = grab(s, /requires (\d+)%/);
  const p2 = figure(s, 'Operating profit', 2);
  const assets2 = (100 * p2) / figure(s, 'ROI', 2);
  const assets3 = figure(s, 'Operating assets', 3);
  const profit3 = (assets3 * (printed(s, 'Asset turnover', 3)[0] ?? NaN) * figure(s, 'Margin on sales', 3)) / 100;
  return agrees(s, {
    roi1: (100 * figure(s, 'Operating profit', 1)) / figure(s, 'Operating assets', 1), sales2: (100 * p2) / figure(s, 'Margin on sales', 2), assets2, profit3,
    ri2: p2 - (rate * assets2) / 100, ri3: profit3 - (rate * assets3) / 100,
  });
}

export const missingUnit = unitOf(3, 'Three divisions with missing figures', 'A completed report with margin, turnover, ROI and residual income, and comments', { build: buildMissing, verify: verifyMissing });
