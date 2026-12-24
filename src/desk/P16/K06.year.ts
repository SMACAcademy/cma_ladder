/** K06.d5: costs of quality of one year, the profit of the same year, sales that will be lost next year, and a cure to be judged. */
import type { Rng } from '@/generators/rng';
import { toDecimals } from '@/engine/math/round';
import type { DeskSheet } from '../types';
import { statement } from '../P08/C22.kit';
import { amount, answerText, at, cellsOf, patient, total } from './K06.kit';
import { agrees, clean, inr, num, step, unitsFor } from './kit';

const CASTS = [
  { firm: 'Swarnim Mixers', many: 'mixers', one: 'mixer', prices: [1600, 1800, 2000], cure: 'a jig that holds the blade straight while it is fixed', fault: 'blades that scrape' },
  { firm: 'Tapovan Tents', many: 'tents', one: 'tent', prices: [2400, 2800, 3000], cure: 'a machine that presses each seam with the same heat', fault: 'seams that let water in' },
  { firm: 'Urvara Sprayers', many: 'sprayers', one: 'sprayer', prices: [1200, 1400, 1500], cure: 'a gauge that shows whether the valve sits right', fault: 'valves that drip' },
  { firm: 'Vaibhavi Scales', many: 'kitchen scales', one: 'scale', prices: [800, 900, 1000], cure: 'a closed bench that keeps dust off the sensor', fault: 'sensors that show too much' },
  { firm: 'Yashoda Swings', many: 'garden swings', one: 'swing', prices: [2000, 2200, 2500], cure: 'a drill stand that sets all holes at the same height', fault: 'bolts that work loose' },
] as const;
const L = {
  made: 'Made and sold', price: 'Selling price of one', vary: 'Variable cost of one, without the lines below', test: 'Inspection of one', train: 'Training against faults, for the year',
  re: 'Found in the works and reworked', reCost: 'Rework of one', back: 'Sent back by buyers and repaired', mend: 'Repair of one', freight: 'Freight for one, both ways', fixed: 'Fixed costs, without training',
} as const;

function build(rng: Rng): DeskSheet | null {
  const c = rng.pick(CASTS);
  const price = rng.pick(c.prices);
  const vary = Math.round((price * rng.pick([0.5, 0.55, 0.6])) / 10) * 10;
  const test = rng.step(10, 40, 5);
  const made = rng.step(8_000, 20_000, 1_000);
  const re = (made * rng.pick([3, 4, 5, 6])) / 100;
  const back = (made * rng.pick([1.5, 2, 2.5, 3])) / 100;
  const reCost = Math.round((price * rng.pick([0.1, 0.15, 0.2])) / 10) * 10;
  const mend = Math.round((price * rng.pick([0.15, 0.2, 0.25])) / 10) * 10;
  const freight = rng.step(40, 160, 20);
  const train = rng.step(50_000, 2_00_000, 10_000);
  const gone = (back * rng.pick([40, 50, 60, 80, 100, 120])) / 100;
  const each = price - vary - test;
  const [inside, outside, appraise] = [re * reCost, back * (mend + freight), made * test];
  const booked = train + appraise + inside + outside;
  const lost = gone * each;
  const all = booked + lost;
  const fixed = Math.round((made * (price - vary) * rng.pick([0.45, 0.5, 0.55, 0.6])) / 50_000) * 50_000;
  const profit = made * (price - vary) - fixed - booked;
  const cut = rng.pick([40, 50, 60, 75]);
  const seen = ((inside + outside) * cut) / 100;
  const later = (lost * cut) / 100;
  const cost = Math.round(((seen + later) * rng.pick([0.4, 0.55, 0.7, 0.85, 1.2, 1.4])) / 10_000) * 10_000;
  const [first, net] = [seen - cost, seen + later - cost];
  if (!clean(re, back, gone, inside, outside, booked, lost, profit, seen, later, Math.abs(net)) || ![re, back, gone].every(Number.isInteger)) return null;
  if (profit < 0.05 * made * price || Math.abs(first) < 15_000 || Math.abs(net) < 15_000) return null;
  const sales = made * price;
  const pc = (x: number) => `${toDecimals((100 * x) / sales, 2)}%`;
  const signed = (x: number) => (x < 0 ? `−${inr(-x)}` : inr(x));
  return {
    prompt: {
      text: `${c.firm} makes ${c.many}. Its trouble is ${c.fault}. The table shows the past year.\n\nThe sales office reckons that because of the ${num(back)} ${c.many} sent back, the firm will sell ${num(gone)} fewer in the **next** year than it could have sold.\n\nA director says: “These lost sales are a cost of poor quality. So they must be taken off the profit of the past year.”\n\nThe works manager proposes ${c.cure}. It costs ${inr(cost)} a year in all, and would avoid ${cut}% of the rework and of the returns.\n\n(a) Show the costs of quality of the past year in four groups. List the contribution from lost sales on a line of its own.\n(b) What profit did the firm make in the past year?\n(c) Is the director right?\n(d) Should the proposal be accepted? Judge it by a year like the past one.`,
      tables: [{ caption: 'The past year', head: ['Item', 'Figure'], rows: [
        [L.made, num(made)], [L.price, inr(price)], [L.vary, inr(vary)], [L.test, inr(test)], [L.train, inr(train)], [L.re, num(re)], [L.reCost, inr(reCost)], [L.back, num(back)], [L.mend, inr(mend)], [L.freight, inr(freight)], [L.fixed, inr(fixed)],
      ] }],
    },
    conventions: [
      `A ${c.one} that is not sold is not made and not inspected. Ignore the rework and the repairs that it might have caused.`,
      'All costs of rework, repair and freight are money that is paid out. If returns fall by a percentage, the sales lost in the year after fall by the same percentage.',
      'Ignore tax and the time value of money.',
    ],
    checkpoints: [
      amount('booked', 'Costs of quality of the past year, without lost sales', booked, 'Training, inspection of all pieces, rework, repair and freight.'),
      amount('lost', 'Contribution from sales lost in the next year', lost, 'Price less variable cost less inspection, for each sale that is lost.'),
      amount('all', 'Costs of quality with lost sales', all, 'Add the estimate as a line of its own.', (own) => (own.booked ?? 0) + (own.lost ?? 0)),
      amount('profit', 'Profit of the past year', profit, 'Sales, less variable cost, fixed costs and the costs of quality that were paid. No lost sales.', (own) => made * (price - vary) - fixed - (own.booked ?? 0)),
      amount('worth', 'What the proposal avoids in a year, lost sales included, before its own cost', seen + later, 'Share avoided of rework, repair, freight and lost contribution. Then compare with the yearly cost.', (own) => seen + ((own.lost ?? 0) * cut) / 100),
    ],
    answer: [
      {
        text: '**(a) Costs of quality**',
        tables: [{ caption: 'Costs of quality of the past year', head: ['Group', 'Working', '₹', 'Share of sales'], rows: [
          ['Prevention', 'Training', num(train), pc(train)],
          ['Appraisal', `${num(made)} × ${num(test)}`, num(appraise), pc(appraise)],
          ['Internal failure', `${num(re)} × ${num(reCost)}`, num(inside), pc(inside)],
          ['External failure', `${num(back)} × (${num(mend)} + ${num(freight)})`, num(outside), pc(outside)],
          ['**Paid in the year**', '', `**${num(booked)}**`, `**${pc(booked)}**`],
          ['Lost sales, an estimate', `${num(gone)} × ${num(each)}`, num(lost), pc(lost)],
          ['**With lost sales**', '', `**${num(all)}**`, `**${pc(all)}**`],
        ] }],
      },
      { text: `A lost sale costs its contribution: ${num(price)} − ${num(vary)} − ${num(test)} = ${inr(each)}. It is an external failure too, but an estimate and not a payment.` },
      {
        text: '**(b) Profit of the past year**',
        tables: [statement('Profit of the past year (₹)', ['Amount'], [['Sales', sales], ['Less: variable cost', made * vary], ['Less: fixed costs', fixed], ['Less: costs of quality that were paid', booked], ['**Profit**', profit]])],
      },
      { text: `**(c) The director**\nThe first sentence is right, the second is not. The sales will be missing in the **next** year. Its sales will be lower by themselves, and its profit by ${inr(lost)}. If the sum were taken off now as well, it would be counted twice, and the past year would bear a cost that did not fall in it. The quality report may show the estimate, as it tells what the faults of the past year really cost.` },
      {
        text: [
          '**(d) The proposal**',
          `Rework and returns avoided: (${num(inside)} + ${num(outside)}) × ${cut}% = ${inr(seen)}. Contribution kept: ${num(lost)} × ${cut}% = ${inr(later)}. Together **${inr(seen + later)}**, less ${inr(cost)}: **${signed(net)}** a year.`,
          first > 0
            ? `**Accept it.** Rework and returns alone pay for it, with ${inr(first)} to spare. The estimate of the sales office only adds to the gain, so the advice does not hang on it.`
            : net > 0
              ? `**Accept it, but check the estimate.** Rework and returns alone would leave a loss of ${inr(-first)}. The proposal pays only because buyers are kept. It needs ${inr(-first)} of the ${inr(later)} that the sales office expects. The office should show how it came to its figure.`
              : `**Do not accept it at this cost.** Even with the lost sales it brings a loss of ${inr(-net)} a year. It would be worth it at a cost below ${inr(seen + later)}. The cause, ${c.fault}, stays, so a cheaper cure should be looked for.`,
          first <= 0 && net > 0 ? 'The gain from kept buyers comes only a year later. The first year must be paid for in advance.' : net > 0 ? `The figure of ${cut}% is a forecast. A trial with a part of the ${c.many} would show whether it holds.` : '',
        ].filter(Boolean).join('\n'),
      },
    ],
    guide: [
      step(1, 'Items in the right four groups, with inspection for all pieces made'),
      step(1, `Costs paid in the year: ${inr(booked)}`),
      step(1, `Lost sales at contribution, ${inr(lost)}, on a line of their own`),
      step(1, `Profit of the past year: ${inr(profit)}, without the lost sales`),
      step(1, 'Director answered: a cost of quality, but it falls on the profit of the next year'),
      step(1, `Proposal: ${signed(net)} a year`),
      step(1, first > 0 ? 'Advice to accept, as the costs paid today are enough to carry it' : net > 0 ? 'Advice to accept, with the estimate named as the weak point' : `Advice to refuse, with ${inr(seen + later)} as the highest cost`),
    ],
    watch: [
      'Inspection falls on all pieces, not only on the faulty ones.',
      'A lost sale costs its contribution and not its price.',
      'Keep apart what was paid in the year and what will be missing in the next one.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const v = (label: string) => at(cellsOf(s, label), 0);
  const t = s.prompt.text;
  const g = (re: RegExp) => Number((re.exec(t)?.[1] ?? 'NaN').replace(/,/g, ''));
  const unit = v(L.price) - v(L.vary) - v(L.test);
  const lost = g(/will sell ([\d,]+) fewer/) * unit;
  const fail = [v(L.re) * v(L.reCost), v(L.back) * v(L.mend), v(L.back) * v(L.freight)];
  // Profit built up from the contribution after inspection.
  const profit = v(L.made) * unit - v(L.train) - v(L.fixed) - total(fail);
  const booked = v(L.made) * (v(L.price) - v(L.vary)) - v(L.fixed) - profit;
  const share = g(/avoid (\d+)% of the rework/) / 100;
  const cost = g(/It costs ₹ ([\d,]+) a year/);
  const worth = share * (total(fail) + lost);
  const word = share * total(fail) > cost ? '**Accept it.**' : worth > cost ? '**Accept it, but check the estimate.**' : '**Do not accept it at this cost.**';
  return answerText(s).includes(word) && agrees(s, { booked, lost, all: booked + lost, profit, worth });
}

export const yearUnit = unitsFor('K06')(5, 'Quality costs and profit of one year', 'Costs of quality in four groups, the profit of the same year, sales that will be lost later, and a cure to be judged', { build: patient(build, 400), verify });
