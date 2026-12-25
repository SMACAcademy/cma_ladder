/** V04.d2: one project by both routes, in money terms and in real terms, with a rent that is fixed in rupees. */
import type { Rng } from '@/generators/rng';
import { toDecimals } from '@/engine/math/round';
import { pvFactors } from '@/engine/finance/investment';
import { inTodaysPrices, risen, worthToday } from '@/engine/investment/inflation';
import { drawRates, pct } from '@/generators/V/V04.shared';
import type { DeskSheet } from '../types';
import { at, dot, factorText, grab, inColumn } from '../P11/finance.kit';
import { amount, near, patient } from '../P16/K16.kit';
import { agrees, clean, inr, num, step, unitsFor } from './kit';

const CASTS = [
  { firm: 'Krida Sports Halls', thing: 'three badminton halls', site: 'the ground' },
  { firm: 'Sheetal Cold Stores', thing: 'a cold store for potatoes', site: 'the yard' },
  { firm: 'Safar Coaches', thing: 'a workshop for its coaches', site: 'the shed' },
  { firm: 'Nabha Labs', thing: 'a testing laboratory', site: 'the building' },
  { firm: 'Ankur Nurseries', thing: 'glass houses for young plants', site: 'the field' },
  { firm: 'Rasoi Canteens', thing: 'a central kitchen', site: 'the hall' },
] as const;
const I = [0, 1, 2] as const;
const signed = (x: number) => `${x < 0 ? '−' : ''}${inr(Math.abs(x))}`;
const grow = (p: number) => toDecimals(1 + p / 100, 2);

function build(rng: Rng): DeskSheet | null {
  const c = rng.pick(CASTS);
  const { real, inflation, money } = drawRates(rng);
  const today = I.map(() => rng.step(8, 20, 0.5) * 1_00_000);
  if (new Set(today).size < 3) return null;
  const rent = rng.step(2, 5, 0.25) * 1_00_000;
  const [fm, fr] = [pvFactors(money, 3, 4), pvFactors(real, 3, 4)];
  const inMoney = today.map((x, i) => near(risen(x, inflation, i + 1)));
  const net = inMoney.map((x) => x - rent);
  const pv = near(dot(net, fm));
  const outlay = Math.round((pv * rng.pick([0.9, 0.94, 1.05, 1.08])) / 10_000) * 10_000;
  const npv = pv - outlay;
  const rents = inTodaysPrices(I.map(() => rent), I.map(() => inflation)).map(near);
  const netReal = today.map((x, i) => x - at(rents, i));
  const pvReal = near(dot(netReal, fr));
  const naive = near(dot(today.map((x) => x - rent), fr));
  const miss = pvReal - naive;
  if (Math.abs(pvReal - pv) > 200 || Math.abs(npv) < 20_000 || !clean(pv, pvReal, miss, at(net, 2)) || miss < 5_000) return null;
  // At times the short cut would even turn the decision; say so when it does.
  const turns = npv > 0 && naive - outlay < 0;
  return {
    prompt: {
      text: `${c.firm} can build ${c.thing} for ${inr(outlay)}, paid now. The table shows the receipts less running costs at today’s prices. They will rise with general prices, by ${inflation}% a year. For ${c.site} it pays a rent of ${inr(rent)} at the end of each year. The rent is **fixed in rupees** for the three years. The cost of capital is ${pct(money)} in money terms. There is no value left at the end.\n\n(a) Find the net present value with flows in **money terms**, and advise.\n(b) Find the rate for flows in **real terms**, and show that this route leads to the same present value.\n(c) A director says: “Leave out all rises. Take the table less a rent of ${inr(rent)} a year, at the real rate.” By how much would the present value be wrong, and why?`,
      tables: [
        { caption: 'Receipts less running costs, before rent', head: ['Year', 'At today’s prices (₹)'], rows: I.map((i) => [String(i + 1), num(at(today, i))]) },
        { caption: 'Present value of ₹ 1', head: ['End of year', `At ${real}%`, `At ${pct(money)}`], rows: I.map((i) => [String(i + 1), factorText(at(fr, i), 4), factorText(at(fm, i), 4)]) },
      ],
    },
    conventions: ['Amounts at today’s prices have their first rise in year 1, and all flows come at the end of the year. Ignore tax.', 'Work to the nearest rupee with the factors given. The two routes may then differ by up to ₹ 200.'],
    checkpoints: [
      amount('flow', 'Net flow of year 3 in money terms', at(net, 2), 'Three rises for the receipts, none for the rent.'),
      amount('pv', 'Present value in money terms', pv, 'Net flows in money terms × the factors at the money rate.', undefined, 0.0005),
      amount('npv', 'Net present value (its size, without the sign)', Math.abs(npv), 'Present value less the outlay.', (own) => Math.abs((own.pv ?? 0) - outlay), 0.002),
      amount('rent', 'Rent of year 3 at today’s prices', at(rents, 2), 'Divide the fixed rent by the price level of year 3.'),
      amount('real', 'Present value in real terms', pvReal, 'Table less the rent at today’s prices of each year, × the factors at the real rate.', undefined, 0.0005),
      amount('miss', 'Error of the director’s way', miss, 'Compare the present value in real terms with the one that leaves the rent as it is.', (own) => (own.real ?? 0) - naive, 0.005),
    ],
    answer: [
      {
        text: '**(a) Money terms**\nReceipts less running costs are raised for each year. The rent is a fixed sum.',
        tables: [{ caption: 'Flows in money terms (₹)', head: ['Year', 'Before rent', 'Rent', 'Net flow', 'Factor', 'Present value'], rows: I.map((i) => [String(i + 1), num(at(inMoney, i)), `(${num(rent)})`, num(at(net, i)), factorText(at(fm, i), 4), num(near(at(net, i) * at(fm, i)))]) }],
      },
      { text: `Present value: **${inr(pv)}**. Net present value: ${num(pv)} − ${num(outlay)} = **${signed(npv)}**.\n${npv > 0 ? `**Build.** The project earns more than ${pct(money)} a year.` : `**Do not build.** The project earns less than ${pct(money)} a year.`}` },
      {
        text: `**(b) Real terms**\nReal rate: ${toDecimals(1 + money / 100, 4).replace(/0+$/, '')} ÷ ${grow(inflation)} − 1 = **${real}%**.\nThe table is at today’s prices already. The rent is not: it has to be divided by the price level, ${grow(inflation)} for year 1, and so on.`,
        tables: [{ caption: 'Flows in real terms (₹)', head: ['Year', 'Before rent', 'Rent at today’s prices', 'Net flow', 'Factor', 'Present value'], rows: I.map((i) => [String(i + 1), num(at(today, i)), `(${num(at(rents, i))})`, num(at(netReal, i)), factorText(at(fr, i), 4), num(near(at(netReal, i) * at(fr, i)))]) }],
      },
      { text: `Present value: **${inr(pvReal)}**. It differs from (a) by ${pv === pvReal ? 'nothing' : `${inr(Math.abs(pv - pvReal))}, through rounded factors`}. The rate of ${pct(money)} takes off inflation and the real return at once. The other route does it in two steps.` },
      {
        text: `**(c) The director’s way**\nPresent value of the table less ${num(rent)} a year at ${real}%: ${I.map((i) => `${inColumn(at(today, i) - rent)} × ${factorText(at(fr, i), 4)}`).join(' + ')} = ${inr(naive)}.\nThis is ${num(pvReal)} − ${num(naive)} = **${inr(miss)} too low**. The rent stays at ${inr(rent)} in money, so its real burden falls from year to year. In year 3 it is only ${inr(at(rents, 2))} at today’s prices. Leaving out all rises is right for flows that follow general prices, and for no others.${turns ? ' Here the error would even turn the decision, and a sound project would be lost.' : ' Here the error does not change the decision, but in a closer case it would.'}`,
      },
    ],
    guide: [
      step(1, `Flows raised by ${inflation}% a year, rent left as it is; net flow of year 3 ${inr(at(net, 2))}`),
      step(1, `Present value of ${inr(pv)} at the money rate`),
      step(1, `Net present value of ${signed(npv)} and the advice`),
      step(0.5, `Real rate of ${real}%, by division`),
      step(1, `Rent divided by the price level; ${inr(at(rents, 2))} in year 3`),
      step(1, `Present value of ${inr(pvReal)} in real terms, and why both routes agree`),
      step(1, `Error of ${inr(miss)}`),
      step(0.5, 'Reason: a fixed sum gets lighter while prices rise'),
    ],
    watch: [
      'Do not raise the rent. It is fixed in rupees.',
      'In real terms the outlay stays as it is, since it is paid at today’s prices.',
      'Never pair flows in money terms with the real rate. That would count the rise in prices as a gain.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [flows, f] = s.prompt.tables ?? [];
  const today = (flows?.rows ?? []).map((r) => Number((r[1] ?? '').replace(/,/g, '')));
  const col = (k: number) => (f?.rows ?? []).map((r) => Number(r[k]));
  const [outlay, rent, infl] = [grab(s, /for ₹ ([\d,]+), paid now/), grab(s, /rent of ₹ ([\d,]+) at the end/), grab(s, /general prices, by (\d+)% a year/)];
  const level = I.map((i) => (1 + infl / 100) ** (i + 1));
  const net = today.map((x, i) => near(x * at(level, i)) - rent);
  const rents = level.map((l) => near(rent / l));
  const pv = near(worthToday(net, col(2)));
  const real = near(worthToday(today.map((x, i) => x - at(rents, i)), col(1)));
  const naive = near(worthToday(today, col(1)) - rent * worthToday([1, 1, 1], col(1)));
  return (s.answer[1]?.text ?? '').includes(pv > outlay ? '**Build.**' : '**Do not build.**') && agrees(s, { flow: at(net, 2), pv, npv: Math.abs(pv - outlay), rent: at(rents, 2), real, miss: real - naive });
}

export const routesUnit = unitsFor('V04')(2, 'Two routes, one value', 'Net present value in money terms and in real terms with a fixed rent, and the error of a short cut', { build: patient(build, 300), verify });
