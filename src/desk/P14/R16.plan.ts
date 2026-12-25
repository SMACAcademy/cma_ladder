/** R16.d1, whole question: a plan over four years. Rates that keep pace with prices, the gain of an exporter with this rate and with the rate of today, the rate at which nothing is left, and which rate belongs in a long contract. */
import { pacePath } from '@/engine/markets/parity';
import { pct, placeOf } from '@/generators/R/R16.shared';
import type { Rng } from '@/generators/rng';
import { wholeQuestion } from '../desk';
import type { DeskSheet } from '../types';
import { EUR, GBP, USD, agrees, amount, fc, grab, inr, near, patient, pickTrader, plain, priceCheck, r4, step, typed, unitsFor } from './R13.kit';

const ten = (x: number) => Math.round(x * 10_000 + 1e-6);
const g = (x: number) => (1 + x / 100).toLocaleString('en-IN', { minimumFractionDigits: 3, maximumFractionDigits: 3 });
const unsure = (x: number) => Math.abs(x - Math.floor(x) - 0.5) < 0.01;
const LETTERS = ['one', 'two', 'three'] as const;

function build(rng: Rng): DeskSheet | null {
  const t = pickTrader(rng);
  const c = rng.pick([USD, EUR, GBP]);
  const s = rng.int(c.mid[0] * 2, c.mid[1] * 2) / 2;
  const h = [rng.int(12, 16) / 2, rng.int(11, 15) / 2, rng.int(9, 14) / 2];
  const f = [rng.int(4, 8) / 2, rng.int(4, 7) / 2, rng.int(3, 6) / 2];
  if (new Set(h).size < 2 || new Set(f).size < 2) return null;
  const path = pacePath(s, h, f) as [number, number, number];
  const up = (x: number[], k: number) => x.slice(0, k).reduce((a, b) => a * (1 + b / 100), 1);
  const price = rng.int(8, 40) * 10_000;
  const cost = near((price * s * rng.int(78, 88)) / 100 / 10_000) * 10_000;
  const [gh, gf] = [up(h, 3), up(f, 3)];
  const [sales3, cost3] = [near(price * gf * path[2]), near(cost * gh)];
  const same = near(price * gf * s);
  const now = near(price * s) - cost;
  const gain3 = sales3 - cost3;
  const flat = same - cost3;
  const even = cost3 / (price * gf);
  if ([price * gf * path[2], cost * gh, price * gf * s].some(unsure) || Math.abs(flat) < 20_000 || gain3 < 50_000) return null;
  const share = ((even / path[2] - 1) * 100);
  return {
    prompt: {
      text: `${t.firm} is offered a contract over three years: each year it would send ${t.sells} to ${placeOf(c)}. At prices of today, a yearly delivery brings **${fc(c, price)}** and costs the firm **${inr(cost)}**. The price rises each year with inflation in ${placeOf(c)}, and the cost with inflation in India. The spot rate is **₹ ${r4(s)}** for one ${c.one}. The delivery of year 3 is made and paid at the end of year 3.\n\n(a) Work out the rates that purchasing power parity gives for the end of years 1, 2 and 3.\n(b) What does the firm gain on the delivery of year 3, if the rate follows (a)? Compare this with the gain at prices and rates of today.\n(c) The sales manager has planned with the rate of today for all years, “to be on the safe side”. What does this plan show for year 3? Which hidden assumption does it make?\n(d) At which rate at the end of year 3 would nothing be left?\n(e) Which rate should the firm use for its plan? Name reasons why the real rate may turn out differently, and say how the firm can guard itself in the contract.`,
      tables: [{ caption: 'Expected inflation in per cent', head: ['Year', 'India', placeOf(c).replace(/^the /, '').replace(/^./, (x) => x.toUpperCase())], rows: [0, 1, 2].map((i) => [String(i + 1), pct(h[i] as number), pct(f[i] as number)]) }],
    },
    conventions: [`Rates give the rupees for one ${c.one}. Round them to four decimal places in the answer, but work on with unrounded figures.`, 'Round rupees to the nearest rupee. There are no other costs, and tax is left out.'],
    checkpoints: [
      priceCheck('first', 'Rate at the end of year 1', path[0], 'Indian prices on top, as the rate is in rupees.'),
      priceCheck('third', 'Rate at the end of year 3', path[2], 'Each year has a factor of its own.', (o) => ((o.first ?? 0) * (1 + (h[1] as number) / 100) * (1 + (h[2] as number) / 100)) / (1 + (f[1] as number) / 100) / (1 + (f[2] as number) / 100)),
      amount('cost', 'Cost of the delivery in year 3', cost3, 'Three years of Indian inflation.', undefined, 0.00001),
      amount('gain', 'Gain in year 3 with the rate of (a)', gain3, 'Price with foreign inflation × rate, less cost.', (o) => (price * gf * (o.third ?? 0)) / 10_000 - (o.cost ?? 0), 0.0009),
      amount('flat', `${flat > 0 ? 'Gain' : 'Loss'} in year 3 with the rate of today`, Math.abs(flat), 'Only the rate is different.', (o) => Math.abs(same - (o.cost ?? 0)), 0.0001),
      priceCheck('even', 'Rate at which nothing is left', even, 'Cost in rupees ÷ price in foreign money.', (o) => ((o.cost ?? 0) / (price * gf)) * 10_000),
    ],
    answer: [
      {
        text: '**(a) Rates that keep pace with prices**',
        tables: [{ head: ['Year', 'Working', 'Rate'], rows: path.map((x, i) => [String(i + 1), `${r4(s)}${h.slice(0, i + 1).map((v, k) => ` × ${g(v)} ÷ ${g(f[k] as number)}`).join('')}`, `**${r4(x)}** ${typed(ten(x))}`]) }],
      },
      { text: `**(b) Year 3 with this rate**\nPrice: ${fc(c, price)} × ${f.map(g).join(' × ')} × the unrounded rate of year 3 = ${inr(sales3)}\nShorter: ${plain(price)} × ${r4(s)} × ${h.map(g).join(' × ')} = ${inr(sales3)}, as inflation abroad raises the price and lowers the rate by the same factor.\nCost: ${plain(cost)} × ${h.map(g).join(' × ')} = ${inr(cost3)}\nGain: **${inr(gain3)}**\nToday: ${plain(price)} × ${r4(s)} − ${plain(cost)} = ${inr(now)}. The gain has grown by just the inflation in India, ${((gh - 1) * 100).toLocaleString('en-IN', { maximumFractionDigits: 2, minimumFractionDigits: 2 })}%. In goods, it has stayed the same. This is what purchasing power parity means for an exporter: the rate makes up for the gap in costs.` },
      { text: `**(c) Year 3 with the rate of today**\nPrice in rupees: ${inr(same)}. Less cost: ${plain(same)} − ${plain(cost3)} = **${flat > 0 ? inr(flat) : `−${inr(-flat)}, a loss`}**.\nThe plan lets **costs rise with Indian inflation, but not the rate**. It assumes that the rupee gains in real terms for three years. This is possible, but it is a forecast like any other, and not a neutral starting point.` },
      { text: `**(d) Rate at which nothing is left**\n${plain(cost3)} ÷ (${plain(price)} × ${f.map(g).join(' × ')}) = **${r4(even)}** ${typed(ten(even))}\nThis is ${Math.abs(share).toLocaleString('en-IN', { maximumFractionDigits: 1, minimumFractionDigits: 1 })}% below the rate of (a), and ${even > s ? 'above' : 'below'} the rate of today.` },
      { text: `**(e) Advice**\n**The firm should plan with the rates of (a)**, as they treat costs and rate alike, and look at the rate of (d) as a warning line. It should not count on any single rate.\nThe rate can differ because:\n- flows of capital and interest move it more than trade does in the short run,\n- the Reserve Bank may buy or sell foreign money,\n- the rate of today may already be out of line,\n- inflation may turn out differently from the forecast.\nIn the contract, the firm can ask for a price in rupees, for a clause that adapts the price if the rate leaves an agreed range, or for the right to agree on prices anew each year. Single deliveries can be covered with forward contracts once their dates are near.` },
    ],
    guide: [
      ...path.map((x, i) => step(0.5, `Rate after year ${LETTERS[i] as string}: ${r4(x)}`)),
      step(1, `Gain in year 3 with this rate: ${inr(gain3)}`),
      step(0.5, 'Gain grows with Indian inflation and stays the same in goods'),
      step(1, `Year 3 with the rate of today: ${flat > 0 ? 'gain' : 'loss'} of ${inr(Math.abs(flat))}`),
      step(0.5, 'Hidden assumption: a rupee that gains in real terms'),
      step(1, `Rate at which nothing is left: ${r4(even)}`),
      step(1, 'Advice: plan with rates that keep pace with prices, and test the plan'),
      step(0.5, 'At least two reasons for another rate, and one clause or cover'),
    ],
    watch: [
      'Three years, three factors. Do not add up the rates of inflation.',
      'The price abroad rises too. Left out, it makes the plan look worse than it is.',
      'A constant rate is not a careful assumption if prices rise at different speeds.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const rows = (s.prompt.tables?.[0]?.rows ?? []).map((r) => [parseFloat(String(r[1])), parseFloat(String(r[2]))] as const);
  const [price, cost, spot] = [grab(s, /brings \*\*\D+([\d,]+\d)\*\*/), grab(s, /costs the firm \*\*₹ ([\d,]+\d)/), grab(s, /rate is \*\*₹ ([\d.]+\d)/)];
  const [first] = rows;
  if (!first || rows.length !== 3) return false;
  const up = rows.reduce((a, r) => (a * (100 + r[0])) / 100, 1);
  const down = rows.reduce((a, r) => (a * (100 + r[1])) / 100, 1);
  const c3 = near(cost * up);
  return agrees(s, {
    first: near(((spot * (100 + first[0])) / (100 + first[1])) * 10_000), third: near(((spot * up) / down) * 10_000), cost: c3, gain: near(price * down * ((spot * up) / down)) - c3, flat: Math.abs(near(price * down * spot) - c3), even: near((c3 / (price * down)) * 10_000),
  });
}

export const planUnit = wholeQuestion(unitsFor('R16')(1, 'Which rate for a plan over three years?', 'Rates that keep pace with prices, the gain of an exporter with them and with the rate of today, the rate at which nothing is left, and how to guard a long contract', { build: patient(build, 1500), verify }));
