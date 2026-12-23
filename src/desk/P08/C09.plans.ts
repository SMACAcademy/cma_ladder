/** C09.d1: one job done by two workers, one paid by the Halsey plan and one by the Rowan plan: earnings and factory cost. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { RATE_SLACK, agrees, clean, figure, inr, num, pickFirm, step, unitsFor } from './kit';

const unitOf = unitsFor('C09');
const JOBS = ['steel gate', 'pump casing', 'oak table', 'control panel', 'loom frame', 'boiler door'] as const;
const PAIRS = [['Asha', 'Bharat'], ['Charu', 'Dev'], ['Esha', 'Farhan'], ['Gita', 'Harish'], ['Imran', 'Jaya'], ['Kiran', 'Latha']] as const;

const halseyPay = (allowed: number, taken: number, rate: number) => ((allowed + taken) / 2) * rate;
const rowanPay = (allowed: number, taken: number, rate: number) => taken * rate * (2 - taken / allowed);

interface Terms {
  allowed: number;
  rate: number;
  /** Hours at which the Halsey plan, and the Rowan plan, give a whole wage for the job and for an hour. */
  halsey: number[];
  rowan: number[];
}
const TERMS: Terms[] = [];
for (let allowed = 20; allowed <= 80; allowed += 4)
  for (let rate = 60; rate <= 180; rate += 10) {
    const hours = Array.from({ length: allowed }, (_, k) => k + 1).filter((t) => t > allowed * 0.45 && t < allowed * 0.92 && 2 * t !== allowed);
    const halsey = hours.filter((t) => clean(halseyPay(allowed, t, rate), halseyPay(allowed, t, rate) / t));
    const rowan = hours.filter((t) => clean(rowanPay(allowed, t, rate), rowanPay(allowed, t, rate) / t, halseyPay(allowed, t, rate)));
    if (halsey.length > 0 && rowan.length > 0) TERMS.push({ allowed, rate, halsey, rowan });
  }

function build(rng: Rng): DeskSheet | null {
  const { allowed, rate, halsey, rowan } = rng.pick(TERMS);
  const [ta, tb] = [rng.pick(halsey), rng.pick(rowan)];
  if (ta === tb) return null;
  const [firm, job, [a, b]] = [pickFirm(rng), rng.pick(JOBS), rng.pick(PAIRS)];
  const material = rng.step(3000, 12_000, 200);
  const load = rng.step(30, 90, 5);
  const [ea, eb] = [Math.round(halseyPay(allowed, ta, rate)), Math.round(rowanPay(allowed, tb, rate))];
  const [ha, hb] = [Math.round(ea / ta), Math.round(eb / tb)];
  const [ca, cb] = [material + ea + ta * load, material + eb + tb * load];
  const swap = halseyPay(allowed, tb, rate);
  const change = Math.abs(eb - swap);
  if (change < 10) return null;
  const word = swap < eb ? 'lower' : 'higher';
  return {
    prompt: {
      text: `At ${firm}, ${a} and ${b} each made one ${job} of the same kind. ${a} is paid by the Halsey plan with a bonus of 50%, and ${b} by the Rowan plan.\n\nPrepare a statement that shows:\n(a) the total earnings of each worker and the earnings per hour worked,\n(b) the factory cost of each ${job}, and\n(c) what the ${job} made by ${b} would have cost if ${b} had been paid by the Halsey plan. Comment on the result.`,
      tables: [
        {
          head: ['Particulars', 'Details'],
          rows: [
            [`Time allowed for one ${job}`, `${allowed} hours`],
            [`Time taken by ${a}`, `${ta} hours`],
            [`Time taken by ${b}`, `${tb} hours`],
            ['Hourly wage of both workers', inr(rate)],
            [`Material used for one ${job}`, inr(material)],
            ['Factory overheads for each hour worked', inr(load)],
          ],
        },
      ],
    },
    conventions: ['Factory cost is material + wages with bonus + factory overheads.'],
    checkpoints: [
      { id: 'first', label: `Total earnings of ${a}`, unit: 'rupees', value: ea, tolerance: 1, look: 'Time wage + 50% of the hours saved × hourly wage.' },
      { id: 'firstCost', label: `Factory cost of the ${job} made by ${a}`, unit: 'rupees', value: ca, tolerance: 1, look: 'Add material, the full earnings and overheads on the hours taken.', fromOwn: (own) => material + (own.first ?? 0) + ta * load },
      { id: 'second', label: `Total earnings of ${b}`, unit: 'rupees', value: eb, tolerance: 1, look: 'Time wage + hours saved ÷ hours allowed × time wage.' },
      { id: 'secondHour', label: `Earnings of ${b} per hour worked`, unit: 'rupees', value: hb, tolerance: RATE_SLACK, look: 'Divide the total earnings by the hours taken.', fromOwn: (own) => (own.second ?? 0) / tb },
      { id: 'secondCost', label: `Factory cost of the ${job} made by ${b}`, unit: 'rupees', value: cb, tolerance: 1, look: 'Add material, the full earnings and overheads on the hours taken.', fromOwn: (own) => material + (own.second ?? 0) + tb * load },
      { id: 'other', label: `Factory cost of the ${job} made by ${b} under the Halsey plan`, unit: 'rupees', value: cb - eb + swap, tolerance: 1, look: 'Only the wages change. Take the Rowan earnings out and put the Halsey earnings in.', fromOwn: (own) => (own.secondCost ?? 0) - (own.second ?? 0) + swap },
    ],
    answer: [
      {
        text: [
          '**Working notes**',
          `1. ${a}: time wage ${ta} × ${inr(rate)} = ${inr(ta * rate)}. Bonus 50% × (${allowed} − ${ta}) × ${inr(rate)} = ${inr(ea - ta * rate)}.`,
          `2. ${b}: time wage ${tb} × ${inr(rate)} = ${inr(tb * rate)}. Bonus (${allowed} − ${tb}) ÷ ${allowed} × ${inr(tb * rate)} = ${inr(eb - tb * rate)}.`,
        ].join('\n'),
      },
      {
        text: '**(a) and (b) Statement of earnings and factory cost**',
        tables: [
          {
            head: ['Particulars', `${a}, Halsey (₹)`, `${b}, Rowan (₹)`],
            rows: [
              ['Time wage', num(ta * rate), num(tb * rate)],
              ['Bonus', num(ea - ta * rate), num(eb - tb * rate)],
              ['**Total earnings**', `**${num(ea)}**`, `**${num(eb)}**`],
              ['Earnings per hour worked', num(ha), num(hb)],
              ['Material', num(material), num(material)],
              ['Factory overheads', num(ta * load), num(tb * load)],
              ['**Factory cost**', `**${num(ca)}**`, `**${num(cb)}**`],
            ],
          },
        ],
      },
      {
        text: `**(c) ${b} under the Halsey plan**\nEarnings: ${inr(tb * rate)} + 50% × ${allowed - tb} × ${inr(rate)} = ${inr(swap)}. Factory cost: ${inr(material)} + ${inr(swap)} + ${inr(tb * load)} = **${inr(cb - eb + swap)}**.\nThis is ${inr(change)} ${word} than under the Rowan plan. ${b} saved ${2 * tb > allowed ? 'less' : 'more'} than half of the time allowed, and in that range Rowan pays ${2 * tb > allowed ? 'more' : 'less'} than Halsey.`,
      },
    ],
    guide: [
      step(0.5, `Time wage of ${inr(ta * rate)} for ${a} and ${inr(tb * rate)} for ${b}`),
      step(1, `Halsey bonus of ${inr(ea - ta * rate)}`),
      step(1, `Rowan bonus of ${inr(eb - tb * rate)}`),
      step(1, `Earnings per hour worked of ${inr(ha)} and ${inr(hb)}`),
      step(0.5, 'Overheads charged on the hours taken, not on the hours allowed'),
      step(1, `Factory cost of ${inr(ca)} and ${inr(cb)}`),
      step(1, `Factory cost of ${inr(cb - eb + swap)} for ${b} under the Halsey plan`),
      step(1, 'Comment: the plans meet at half of the time allowed, with the case at hand placed on its side of this point'),
    ],
    watch: [
      'The Rowan share is taken on the time **allowed**. Dividing by the time taken gives too large a bonus.',
      'Overheads follow the hours really worked. This is part of what the firm gains when time is saved.',
      'Write the formula of each plan before you put the figures in.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const rows = s.prompt.tables?.[0]?.rows ?? [];
  const row = (k: number) => figure(s, rows[k]?.[0] ?? '');
  const [allowed, ta, tb, rate, material, load] = [0, 1, 2, 3, 4, 5].map(row) as [number, number, number, number, number, number];
  // Hours of wages paid: half way to the time allowed under Halsey; under Rowan the saving counts for t/T of an hour each.
  const paid = { a: (ta + allowed) / 2, b: tb + ((allowed - tb) * tb) / allowed, swap: (tb + allowed) / 2 };
  return agrees(s, {
    first: paid.a * rate,
    firstCost: material + paid.a * rate + ta * load,
    second: paid.b * rate,
    secondHour: (paid.b * rate) / tb,
    secondCost: material + paid.b * rate + tb * load,
    other: material + paid.swap * rate + tb * load,
  });
}

export const plansUnit = unitOf(1, 'Halsey and Rowan plans, with factory cost', 'A statement of earnings and factory cost under two premium plans', { build, verify });
