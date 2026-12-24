/** S05.d1 and S05.d2: EVA of two centres that share a store, of the firm and of a head; and the change of EVA in three effects. */
import { eva } from '@/engine/costing/divisions';
import { evaChange, shareByUse } from '@/engine/operations/valuecentres';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { agrees, clean, figure, inr, num, pickFirm, step, unitsFor } from './kit';
import { grab, rupeeCheck, statement } from './T16.kit';

const unitOf = unitsFor('S05');
const LAKH = 1_00_000;
const pct = (s: DeskSheet, label: string, col: number) => parseFloat((s.prompt.tables?.[0]?.rows ?? []).find((r) => r[0] === label)?.[col] ?? 'NaN');

// ---------------------------------------------------------------- d1

const PAIRS = [['Ice cream', 'Butter', 'cold store'], ['Roses', 'Orchids', 'glasshouse'], ['Shirts', 'Curtains', 'dye house'], ['Chairs', 'Cupboards', 'drying kiln'], ['Juice', 'Pickles', 'bottling hall'], ['Maps', 'Calendars', 'print hall']] as const;

function buildShared(rng: Rng): DeskSheet | null {
  const [a, b, place] = rng.pick(PAIRS);
  const [k, t] = [rng.pick([10, 12, 15]), rng.pick([20, 25, 30])];
  const [ua, ub] = rng.pick([[1, 3], [1, 4], [2, 3]] as const);
  const metre = rng.pick([200, 300, 400]);
  const store = rng.step(60 * LAKH, 1_20 * LAKH, 20 * LAKH);
  const own = [rng.step(80 * LAKH, 1_60 * LAKH, 10 * LAKH), rng.step(80 * LAKH, 1_60 * LAKH, 10 * LAKH)] as const;
  const [headCost, headCapital] = [rng.step(1 * LAKH, 3 * LAKH, LAKH), rng.step(10 * LAKH, 20 * LAKH, 5 * LAKH)];
  const share = shareByUse(store, [ua, ub]) as [number, number];
  // The first centre adds value; the second does so only without its part of the shared place.
  const chargeB = (share[1] * k) / 100;
  if (chargeB < 3 * LAKH) return null;
  const surplus = [(share[0] * k) / 100 + rng.step(6 * LAKH, 16 * LAKH, LAKH), rng.step(LAKH, chargeB - 1.5 * LAKH, 0.5 * LAKH)] as const;
  const profit = own.map((c, i) => Math.round(((c * k) / 100 + (surplus[i] as number)) / (1 - t / 100) / 50_000) * 50_000) as [number, number];
  const after = profit.map((p) => (p * (100 - t)) / 100) as [number, number];
  const capital = [own[0] + share[0], own[1] + share[1]] as const;
  const [ea, eb, headB] = [eva(after[0], capital[0], k), eva(after[1], capital[1], k), eva(after[1], own[1], k)];
  const [headAfter, headCharge] = [(headCost * (100 - t)) / 100, (headCapital * k) / 100];
  const firm = ea + eb - headAfter - headCharge;
  if (!clean(...share, ...after, ea, -eb, headB, headAfter, headCharge, firm)) return null;
  if (ea < 4 * LAKH || eb > -LAKH || eb < -10 * LAKH || headB < 0.5 * LAKH || firm < 0.5 * LAKH || new Set([ea, -eb, firm, headB]).size < 4) return null;
  const name = pickFirm(rng);
  return {
    prompt: {
      text: `${name} has two centres, ${a} and ${b}. Both use the same ${place}, in which ${inr(store)} of capital is tied up. ${a} uses ${num(ua * metre)} square metres of it and ${b} ${num(ub * metre)}. The head office costs ${inr(headCost)} a year before tax and uses capital of ${inr(headCapital)}. Neither has been charged to the centres. Capital costs ${k}% a year, and the rate of income tax is ${t}%.\n\n(a) Find the economic value added (EVA) of each centre.\n(b) Find the EVA of the whole firm.\n(c) The board alone decided to build the ${place}. By which EVA should the head of ${b} be judged? What does the figure from (a) tell the board?`,
      tables: [{ head: ['Particulars', a, b], rows: [['Operating profit before tax', ...profit.map(inr)], ['Capital used by the centre alone', ...own.map(inr)]] }],
    },
    conventions: [`Charge the capital of the ${place} by the area used. Its yearly costs are already in the profits given.`, 'Tax is taken at the full rate on each centre’s profit, and the cost of the head office saves tax at the same rate.', 'Where an EVA is negative, enter it as a shortfall without a sign.'],
    checkpoints: [
      rupeeCheck('capA', `Capital employed by ${a}`, capital[0], `Add the share of the ${place} by area.`, undefined, 0),
      rupeeCheck('evaA', `EVA of ${a}`, ea, 'Take tax off the profit first, and then the charge for all capital employed.', (own2) => after[0] - ((own2.capA ?? 0) * k) / 100),
      rupeeCheck('short', `Shortfall of ${b} (negative EVA)`, -eb, `The charge is larger than the profit after tax. Did you add the larger part of the ${place}?`, undefined, 0),
      rupeeCheck('firm', 'EVA of the whole firm', firm, 'Take off the head office: its cost after tax and the charge for its capital.', (own2) => (own2.evaA ?? 0) - (own2.short ?? 0) - headAfter - headCharge),
      rupeeCheck('headB', `EVA by which the head of ${b} is judged`, headB, `Leave out what the head could not decide on.`, (own2) => (share[1] * k) / 100 - (own2.short ?? 0)),
    ],
    answer: [
      {
        text: `**(a) EVA of the centres**\nShare of the ${place}: ${a} ${inr(store)} × ${ua}/${ua + ub} = ${inr(share[0])}, ${b} ${inr(store)} × ${ub}/${ua + ub} = ${inr(share[1])}.`,
        tables: [statement('Economic value added of the centres (₹)', [a, b], [
          ['Operating profit before tax', ...profit],
          [`Less: income tax at ${t}%`, profit[0] - after[0], profit[1] - after[1]],
          ['Operating profit after tax', ...after],
          ['Capital used by the centre alone', ...own],
          [`Share of the ${place}`, ...share],
          ['Capital employed', ...capital],
          [`Less: capital charge at ${k}%`, (capital[0] * k) / 100, (capital[1] * k) / 100],
          ['**Economic value added**', ea, eb],
        ])],
      },
      {
        text: '**(b) EVA of the firm**',
        tables: [statement('Economic value added of the firm (₹)', ['Amount'], [
          [`EVA of ${a}`, ea],
          [`EVA of ${b}`, eb],
          [`Less: cost of the head office after tax, ${100 - t}% of ${num(headCost)}`, headAfter],
          [`Less: charge for its capital, ${k}% of ${num(headCapital)}`, headCharge],
          ['**EVA of the firm**', firm],
        ])],
      },
      {
        text: [
          `**(c) The head of ${b} and the centre**`,
          `The head did not decide on the ${place}, so it stays out: ${inr(after[1])} − ${k}% of ${inr(own[1])} = **${inr(headB)}**. The head has added value with the means that were given.`,
          `The figure from (a) is for the board. ${b} makes a profit, but this is ${inr(-eb)} less than the capital that it ties up costs. The board should ask whether ${b} can do with less space, whether better prices are possible, or whether the space is worth more in another use. It should not blame the head for a decision that it took itself.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Shares of the ${place}: ${inr(share[0])} and ${inr(share[1])}`),
      step(1, `Operating profits after tax: ${inr(after[0])} and ${inr(after[1])}`),
      step(1, `EVA of ${a}: ${inr(ea)}`),
      step(1, `Shortfall of ${b}: ${inr(-eb)}`),
      step(1, `Head office taken off, and EVA of the firm: ${inr(firm)}`),
      step(1, `Head of ${b} judged without the ${place}: ${inr(headB)}`),
      step(1, `The figure from (a) judges the centre, with one thing that the board can do`),
    ],
    watch: [
      'The cost of the head office is given before tax. It lowers the tax of the firm, so take it after tax.',
      `The capital of the ${place} is split by area, not in halves.`,
      'A centre with a profit can still have a negative EVA. Say in words what this means.',
    ],
  };
}

function verifyShared(s: DeskSheet): boolean {
  const [a = '', b = ''] = s.prompt.tables?.[0]?.head.slice(1) ?? [];
  const store = grab(s, /in which ₹ ([\d,]+)/);
  const [ma, mb] = [grab(s, /uses ([\d,]+) square/), grab(s, new RegExp(`${b} ([\\d,]+)\\. The head`))];
  const [cost, cap, k, t] = [grab(s, /office costs ₹ ([\d,]+)/), grab(s, /uses capital of ₹ ([\d,]+)/), grab(s, /costs (\d+)% a year/) / 100, grab(s, /tax is (\d+)%/) / 100];
  const get = (label: string, col: number) => figure(s, label, col);
  const value = (col: number, metres: number) => get('Operating profit before tax', col) * (1 - t) - k * get('Capital used by the centre alone', col) - (k * store * metres) / (ma + mb);
  const all = get('Operating profit before tax', 1) + get('Operating profit before tax', 2) - cost;
  const capital = get('Capital used by the centre alone', 1) + get('Capital used by the centre alone', 2) + store + cap;
  return a !== '' && agrees(s, {
    capA: get('Capital used by the centre alone', 1) + (store * ma) / (ma + mb),
    evaA: value(1, ma),
    short: -value(2, mb),
    firm: all * (1 - t) - capital * k,
    headB: value(2, 0),
  });
}

export const sharedUnit = unitOf(1, 'Two centres, a shared store and the whole firm', 'EVA of each centre, of the firm and of the head of one centre, with a comment', { build: buildShared, verify: verifyShared });

// ---------------------------------------------------------------- d2

const CENTRES = ['the hotel at the lake', 'the pump works', 'the paint division', 'the northern shops', 'the ferry service', 'the seed farm'] as const;

function buildChange(rng: Rng): DeskSheet | null {
  const t = rng.pick([20, 25, 30]);
  const k0 = rng.int(9, 13);
  const k1 = k0 + rng.pick([1, 2]);
  const c0 = rng.step(100 * LAKH, 2_40 * LAKH, 10 * LAKH);
  const c1 = c0 + rng.step(20 * LAKH, 60 * LAKH, 10 * LAKH);
  const p0 = rng.step(20 * LAKH, 60 * LAKH, LAKH);
  const p1 = p0 + rng.step(3 * LAKH, 16 * LAKH, LAKH);
  const [n0, n1] = [p0, p1].map((p) => (p * (100 - t)) / 100) as [number, number];
  const [e0, e1] = [eva(n0, c0, k0), eva(n1, c1, k1)];
  const change = evaChange({ nopat: n0, capital: c0, rate: k0 }, { nopat: n1, capital: c1, rate: k1 });
  const [up, byCapital, byRate] = [change.profit, -change.capital, -change.rate];
  const own = up - byCapital;
  if (!clean(n0, n1, e0, e1, up, byCapital, byRate, Math.abs(own)) || e1 < 2 * LAKH || e0 < 2 * LAKH || change.total >= -0.3 * LAKH || Math.abs(own) < 0.4 * LAKH) return null;
  if (new Set([e0, e1, up, byCapital, byRate, Math.abs(own)]).size < 6) return null;
  const [name, centre] = [pickFirm(rng), rng.pick(CENTRES)];
  const good = own > 0;
  return {
    prompt: {
      text: `The head of ${centre} of ${name} decides on prices, costs and capital. The cost of capital is settled by the market and by the finance department. The rate of income tax is ${t}% in both years.\n\n(a) Find the economic value added (EVA) of both years.\n(b) Split the change into the effects of profit, of the amount of capital and of the rate.\n(c) The head writes: “My profit has grown, so I have added value.” Do you agree? Judge the head by the effects within the head’s control.`,
      tables: [{ head: ['Particulars', 'Last year', 'This year'], rows: [['Operating profit before tax', inr(p0), inr(p1)], ['Capital employed', inr(c0), inr(c1)], ['Cost of capital', `${k0}%`, `${k1}%`]] }],
    },
    conventions: ['Charge the additional capital at last year’s rate, and apply the rise of the rate to the capital of this year.', 'Enter all effects without a sign, and say in words whether they raise or lower EVA.'],
    checkpoints: [
      rupeeCheck('old', 'EVA of last year', e0, 'Profit after tax less the charge at last year’s rate.', undefined, 0),
      rupeeCheck('new', 'EVA of this year', e1, 'Profit, capital and rate have all changed.', undefined, 0),
      rupeeCheck('profit', 'Rise of EVA through profit', up, 'Compare the profits after tax, not before.', undefined, 0),
      rupeeCheck('capital', 'Fall of EVA through additional capital', byCapital, 'Take only the capital that was added, at the old rate.', undefined, 0),
      rupeeCheck('rate', 'Fall of EVA through the higher rate', byRate, 'The three effects together must give the change from last year to this year.', (x) => (x.old ?? 0) + (x.profit ?? 0) - (x.capital ?? 0) - (x.new ?? 0)),
      rupeeCheck('head', 'Size of the change that the head answers for', Math.abs(own), 'Which of the three effects does the head not decide on?', (x) => (good ? 1 : -1) * ((x.profit ?? 0) - (x.capital ?? 0))),
    ],
    answer: [
      {
        text: '**(a) EVA of both years**',
        tables: [statement('Economic value added (₹)', ['Last year', 'This year'], [
          ['Operating profit before tax', p0, p1],
          [`Less: income tax at ${t}%`, p0 - n0, p1 - n1],
          ['Operating profit after tax', n0, n1],
          [`Less: capital charge at ${k0}% and ${k1}%`, (c0 * k0) / 100, (c1 * k1) / 100],
          ['**Economic value added**', e0, e1],
        ])],
      },
      {
        text: [
          '**(b) Why EVA has changed**',
          `- Profit: ${inr(n1)} − ${inr(n0)} = ${inr(up)}, which raises EVA.`,
          `- Additional capital: ${k0}% of ${inr(c1 - c0)} = ${inr(byCapital)}, which lowers it.`,
          `- Higher rate: ${k1 - k0}% of ${inr(c1)} = ${inr(byRate)}, which lowers it.`,
          `- Check: ${inr(e0)} + ${inr(up)} − ${inr(byCapital)} − ${inr(byRate)} = ${inr(e1)}. EVA has fallen by ${inr(-change.total)}.`,
        ].join('\n'),
      },
      {
        text: [
          '**(c) Is the head right?**',
          'A higher profit alone does not prove it, as more capital was used. The head answers for profit and for the amount of capital, but not for the rate.',
          good
            ? `The two effects within control give ${inr(up)} − ${inr(byCapital)} = **${inr(own)}**. So the head is right in the end: the additional capital has earned more than it cost at the rate that was known. EVA fell only because the rate rose.`
            : `The two effects within control give ${inr(byCapital)} − ${inr(up)} = **${inr(-own)}**, and this lowers EVA. So the head is not right: the additional capital cost more than it brought, even at the old rate. The higher rate made the fall larger, but the head is not to blame for that part.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `EVA of last year: ${inr(e0)}`),
      step(1, `EVA of this year: ${inr(e1)}`),
      step(1, `Effect of the profit: ${inr(up)}`),
      step(1, `Effect of the additional capital: ${inr(byCapital)}`),
      step(1, `Effect of the rate: ${inr(byRate)}, with a check of the total`),
      step(1, `Effects within the head’s control: ${inr(Math.abs(own))}`),
      step(1, good ? 'The head has added value, and the fall comes from the rate' : 'The head has not added value, and is not to blame for the rate'),
    ],
    watch: [
      'Compare the profits after tax. The rise before tax is too large.',
      `Use the rate of last year for the additional capital and the capital of this year for the rise of the rate. Otherwise the three effects do not add up.`,
      'A rise of profit says nothing on its own. Ask what the capital behind it costs.',
    ],
  };
}

function verifyChange(s: DeskSheet): boolean {
  const t = grab(s, /tax is (\d+)%/) / 100;
  const at = (label: string, col: number) => figure(s, label, col);
  const [n0, n1] = [1, 2].map((c) => at('Operating profit before tax', c) * (1 - t)) as [number, number];
  const [c0, c1] = [at('Capital employed', 1), at('Capital employed', 2)];
  const [k0, k1] = [pct(s, 'Cost of capital', 1) / 100, pct(s, 'Cost of capital', 2) / 100];
  const own = n1 - n0 - k0 * (c1 - c0);
  const right = s.answer[2]?.text.includes('So the head is right in the end') === own > 0;
  return right && agrees(s, { old: n0 - k0 * c0, new: n1 - k1 * c1, profit: n1 - n0, capital: k0 * (c1 - c0), rate: (k1 - k0) * c1, head: Math.abs(own) });
}

export const changeUnit = unitOf(2, 'Why the EVA of a centre has changed', 'EVA of two years, the change in three effects, and what the head answers for', { build: buildChange, verify: verifyChange });
