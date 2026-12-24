/** K16.d3: a manager's sum on a machine that is to close a cost gap has three errors. Put it right and advise. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { grab, statement } from '../P08/C22.kit';
import { agrees, clean, inr, num, step, unitsFor } from './kit';
import { amount, patient } from './K16.kit';

const CASTS = [
  { firm: 'Mayur Tiles', many: 'boxes of tiles', one: 'box', machine: 'kiln' },
  { firm: 'Shalimar Hosiery', many: 'packs of socks', one: 'pack', machine: 'knitting machine' },
  { firm: 'Nandi Candles', many: 'boxes of candles', one: 'box', machine: 'moulding machine' },
  { firm: 'Chitra Pencils', many: 'cartons of pencils', one: 'carton', machine: 'coating line' },
  { firm: 'Kalpataru Baskets', many: 'fruit baskets', one: 'basket', machine: 'weaving machine' },
  { firm: 'Surabhi Soaps', many: 'cases of soap', one: 'case', machine: 'cutting line' },
] as const;

function build(rng: Rng): DeskSheet | null {
  const c = rng.pick(CASTS);
  const units = rng.pick([40000, 50000, 80000, 1_00_000]);
  const price = rng.pick([150, 200, 240, 250, 300]);
  const cut = rng.pick([2, 3, 4, 5]);
  const sales = units * price;
  const need = (sales * cut) / 100;
  const up = rng.pick([20, 25, 50]);
  const wages = Math.round((sales * rng.pick([0.15, 0.2, 0.25, 0.3])) / 60000) * 60000;
  const saved = (wages * up) / (100 + up);
  const wrongSaved = (wages * up) / 100;
  const power = Math.round((saved * rng.pick([0.1, 0.15, 0.2])) / 10000) * 10000;
  const life = rng.pick([4, 5]);
  const cost = Math.round((saved * rng.pick([1.5, 2, 2.5])) / 1_00_000) * 1_00_000;
  const scrap = rng.pick([1, 2, 3]) * 1_00_000;
  const book = scrap + rng.pick([3, 4, 5, 6]) * 1_00_000;
  const r = 10;
  const net = cost - scrap;
  const dep = net / life;
  const interest = (net * r) / 100;
  const gain = saved - power - dep - interest;
  const mgr = wrongSaved - power - cost / life - (cost * r) / 100 - (book - scrap);
  const met = gain >= need;
  const diff = Math.abs(gain - need);
  if (cost <= 2 * scrap || !clean(saved, wrongSaved, dep, cost / life, interest, gain, need, mgr) || gain <= 0 || mgr >= gain - 50000 || diff < 0.05 * need || !clean(gain / units, diff / units) || (!met && gain < 0.3 * need)) return null;
  const verdict = mgr <= 0 ? 'It loses money, so we should not buy it.' : `It saves only ${inr(mgr)}, so we should not buy it.`;
  return {
    prompt: {
      text: `${c.firm} sells ${num(units)} ${c.many} a year at ${inr(price)}. Buyers will pay ${cut}% less from next year on. The firm wants to keep its volume and its yearly profit, so its yearly cost must fall by as much as its sales. A new ${c.machine} costs ${inr(cost)}, lasts ${life} years and has no value at the end. It raises the output of each hour of labour by ${up}% and needs ${inr(power)} a year more for power. Wages are ${inr(wages)} a year and are paid by the hour. The old ${c.machine} stands in the books at ${inr(book)}. It could work for another ${life} years, or be sold today for ${inr(scrap)}.\n\nThe production manager hands in the sum below and writes: “${verdict}”\n\n(a) Name three errors in the sum.\n(b) Find the yearly saving again, and compare it with the saving that the price cut calls for.\n(c) Advise the firm.`,
      tables: [statement('Sum of the manager for the first year (₹)', ['Amount'], [
        [`Wages saved: ${up}% of wages`, wrongSaved],
        ['Less: More power', power],
        [`Less: Depreciation of the new ${c.machine}`, cost / life],
        [`Less: Interest at ${r}% on its price`, (cost * r) / 100],
        [`Less: Loss on the old ${c.machine}, book value less sale value`, book - scrap],
        ['**Saving**', mgr],
      ])],
    },
    conventions: [`Charge straight-line depreciation, and interest of ${r}% a year, on the extra money that the firm must put in.`, 'The old machine will have no value at the end either. Without a sale it would work on at no other cost. Ignore tax.'],
    checkpoints: [
      amount('need', 'Yearly saving that the price cut calls for', need, 'The sales value that is lost each year.'),
      amount('wages', 'Wages saved in a year', saved, 'More output in an hour means fewer hours for the same output. Fewer by how much?'),
      amount('charge', 'Depreciation and interest for a year', dep + interest, 'Work on the price of the new machine less what the old one brings today.'),
      amount('gain', 'Yearly saving through the new machine', gain, 'Wages saved less power, depreciation and interest.', (own) => (own.wages ?? 0) - power - (own.charge ?? 0)),
      amount('diff', 'Difference between the saving found and the saving needed', diff, 'Compare the two yearly figures.', (own) => Math.abs((own.gain ?? 0) - (own.need ?? 0))),
    ],
    answer: [
      {
        text: [
          '**(a) Three errors**',
          `1. **Loss on the old ${c.machine}.** Its book value of ${inr(book)} is what is left of money spent long ago. It is lost with the new machine or without it, so it plays no part. And a loss that comes once would not belong in a yearly sum anyway.`,
          `2. **Sale value left out.** If the firm buys, it gets ${inr(scrap)} for the old machine. So it puts in only ${num(cost)} − ${num(scrap)} = ${inr(net)}.`,
          `3. **Wages saved.** Output for each hour rises by ${up}%. The same output then needs 100 ÷ ${100 + up} of the hours. The saving is ${num(wages)} × ${up} ÷ ${100 + up} = ${inr(saved)}, not ${up}% of the wages.`,
        ].join('\n'),
      },
      {
        text: '**(b) The sum put right**',
        tables: [statement('Yearly saving (₹)', ['Amount'], [
          ['Wages saved', saved],
          ['Less: More power', power],
          [`Less: Depreciation, ${num(net)} ÷ ${life}`, dep],
          [`Less: Interest, ${r}% of ${num(net)}`, interest],
          ['**Yearly saving**', gain],
        ])],
      },
      { text: `Depreciation and interest together: ${num(dep)} + ${num(interest)} = ${inr(dep + interest)}.\nSaving needed: ${num(units)} × ${num(price)} × ${cut}% = **${inr(need)}** a year, or ${inr(need / units)} on each ${c.one}. The machine saves ${inr(gain / units)} on each. It ${met ? 'saves more than is needed, by' : 'falls short by'} **${inr(diff)}** a year.` },
      {
        text: [
          '**(c) Advice**',
          met
            ? `**Buy the ${c.machine}.** It closes the whole gap and leaves ${inr(diff)} a year to spare, which can help when the price falls again. Before it signs, the firm should make sure that the shorter hours really lower the wages, that the quality buyers expect is kept, and that the volume of ${num(units)} holds: the saving in wages falls with the output, but depreciation and interest do not.`
            : `**Buy the ${c.machine}, and look for more.** It saves ${inr(gain)} a year after all its costs, so the firm is better off with it than without. But ${inr(diff)} a year, or ${inr(diff / units)} on each ${c.one}, stays open. The firm should look for it in design, bought parts and overhead, for example by value engineering and with its suppliers. It should also make sure that the shorter hours really lower the wages.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(0.5, 'The book loss is a past cost and does not count'),
      step(0.5, `Only ${inr(net)} is put in, after the sale of the old machine`),
      step(1, `Wages saved ${inr(saved)}, found from the hours still needed`),
      step(0.5, `Depreciation and interest on the money really put in, ${inr(dep + interest)}`),
      step(1, `Yearly saving through the machine ${inr(gain)}`),
      step(1, `Saving needed ${inr(need)} from the price cut`),
      step(0.5, `The machine ${met ? 'saves more than needed by' : 'falls short by'} ${inr(diff)}`),
      step(1, 'Clear advice to buy, since the machine saves more than it costs'),
      step(1, met ? 'Two points that must hold, such as shorter paid hours and a steady volume' : 'Ways to find what is still missing, such as design and suppliers'),
    ],
    watch: [
      'Two questions are asked here: does the machine pay, and does it close the gap? Answer both.',
      `${up}% more output in an hour is not ${up}% fewer hours.`,
      'Money that comes in for the old machine lowers the sum put in. Its book value does nothing.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [units, price, cut, cost, life, up, power, wages, scrap] = [/sells ([\d,]+)/, /year at ₹ ([\d,]+)/, /pay (\d+)% less/, /costs ₹ ([\d,]+), lasts/, /lasts (\d) years/, /labour by (\d+)%/, /needs ₹ ([\d,]+)/, /Wages are ₹ ([\d,]+)/, /today for ₹ ([\d,]+)/].map((x) => grab(s, x)) as [number, number, number, number, number, number, number, number, number];
  // Compare the money of the whole life with and without the machine.
  const hours = wages * (1 - 1 / (1 + up / 100));
  const whole = life * (hours - power) - (cost - scrap) - life * 0.1 * (cost - scrap);
  const need = units * price * (cut / 100);
  const gain = whole / life;
  return (s.answer[3]?.text ?? '').includes('look for more') === gain < need && agrees(s, { need, wages: hours, charge: (cost - scrap) * (1 / life + 0.1), gain, diff: Math.abs(gain - need) });
}

export const machineUnit = unitsFor('K16')(3, 'A machine that is to close the gap', 'Three errors in a manager’s sum, the saving put right, and advice', { build: patient(build), verify });
