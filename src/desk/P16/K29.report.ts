/** K29.d2: one cost report of a works, sorted by who can control what, with a revision variance on a basic standard. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { AMOUNT_ONLY, agrees, apart, at, eitherWay, grab, inr, num, nums, pickFirm, pickMonth, rupeeCheck, statement, step, tag, towards, unitsFor, way } from './K27.kit';

const unitOf = unitsFor('K29');

const GOODS = [
  { goods: 'floor mats', one: 'mat', material: 'jute' }, { goods: 'steam cookers', one: 'cooker', material: 'steel' }, { goods: 'tool chests', one: 'chest', material: 'sheet metal' },
  { goods: 'window frames', one: 'frame', material: 'aluminium' }, { goods: 'school bells', one: 'bell', material: 'bronze' },
] as const;

function build(rng: Rng): DeskSheet | null {
  const g = rng.pick(GOODS);
  const made = rng.step(2000, 6000, 500);
  const [kg, hours] = [rng.int(2, 4), rng.int(1, 3)];
  const [price, wage] = [rng.step(40, 90, 5), rng.step(60, 110, 5)];
  const [newPrice, newWage] = [price + eitherWay(rng, [2, 3, 4]), wage + rng.int(2, 6)];
  const paid = newPrice + eitherWay(rng, [1, 2, 3]);
  const used = made * kg + eitherWay(rng, [100, 150, 200, 250, 300]);
  const worked = made * hours + eitherWay(rng, [80, 120, 160, 200, 240]);
  const repairs = rng.step(20_000, 60_000, 5000);
  const spent = repairs + eitherWay(rng, [2000, 3000, 4000, 6000]);
  const rent = rng.step(60_000, 150_000, 10_000);
  const lease = rent + eitherWay(rng, [5000, 8000, 10_000, 12_000]);
  const revision = made * (kg * (price - newPrice) + hours * (wage - newWage));
  const buyer = used * (newPrice - paid);
  const [use, pace, fix] = [(made * kg - used) * newPrice, (made * hours - worked) * newWage, repairs - spent];
  const works = use + pace + fix;
  const top = rent - lease;
  const total = revision + buyer + works + top;
  const basic = made * (kg * price + hours * wage) + repairs + rent;
  const actual = used * paid + worked * newWage + spent + lease;
  if (!apart(revision, buyer, works, total, top, total - works) || Math.abs(works) < 2000 || Math.abs(total) < 2000) return null;
  const turned = Math.sign(works) !== Math.sign(total);

  return {
    prompt: {
      text: `The works manager of ${pickFirm(rng)} is judged by one figure: actual cost against a basic standard that has not been changed for four years. In ${pickMonth(rng)} the works made ${num(made)} ${g.goods}. The report came seven weeks later and gave only this one figure: ${way(total)}.\n\nThe controller has since set a current standard, for the market price of ${g.material} and the wage agreement of the trade. Materials are bought by the buying office. The works manager decides on the use of material and hours and on repairs. Head office signs the lease for the hall.\n\n(a) Work out the revision variance.\n(b) Sort the rest by the person who can control it.\n(c) Is the works manager judged fairly by the one figure? Name three changes that would make the report useful.`,
      tables: [
        {
          head: ['Cost', 'Basic standard', 'Current standard', 'Actual'],
          rows: [
            [g.material.charAt(0).toUpperCase() + g.material.slice(1), `${kg} kg at ${inr(price)} for a ${g.one}`, `${kg} kg at ${inr(newPrice)}`, `${num(used)} kg at ${inr(paid)}`],
            ['Labour', `${hours} hour${hours > 1 ? 's' : ''} at ${inr(wage)} for a ${g.one}`, `${hours} hour${hours > 1 ? 's' : ''} at ${inr(newWage)}`, `${num(worked)} hours at ${inr(newWage)}`],
            ['Repairs, a month', inr(repairs), inr(repairs), inr(spent)],
            ['Rent of the hall, a month', inr(rent), inr(rent), inr(lease)],
          ],
        },
      ],
    },
    conventions: ['Once the revision variance has been taken out, value usage and efficiency at the current price and rate. Material was used as bought. Repairs and rent are fixed.', AMOUNT_ONLY],
    checkpoints: [
      rupeeCheck('revision', towards('Revision variance, material and labour together', revision), Math.abs(revision), 'Basic less current standard cost of the output made.'),
      rupeeCheck('buyer', towards('Controllable by the buying office', buyer), Math.abs(buyer), 'Current price less price paid, on the kilograms bought.'),
      rupeeCheck('use', towards('Material usage variance at the current price', use), Math.abs(use), 'Current standard quantity for the output less the kilograms used, at the current price.'),
      rupeeCheck('works', towards('Controllable by the works manager, in all', works), Math.abs(works), 'Usage, efficiency and repairs, each with its direction.', (own) => Math.abs(pace + fix + Math.sign(use) * (own.use ?? 0))),
      rupeeCheck('total', towards('All the variances together', total), Math.abs(total), 'It must agree with the one figure of the report. Do not forget the rent.', (own) => Math.abs(top + Math.sign(revision) * (own.revision ?? 0) + Math.sign(buyer) * (own.buyer ?? 0) + Math.sign(works) * (own.works ?? 0))),
    ],
    answer: [
      {
        text: `**(a) Revision variance**\nMaterial: ${num(made * kg)} kg × (${inr(price)} − ${inr(newPrice)}) = ${way(made * kg * (price - newPrice))}.\nLabour: ${num(made * hours)} hours × (${inr(wage)} − ${inr(newWage)}) = ${way(made * hours * (wage - newWage))}.\nTogether ${way(revision)}. Nobody in the works can control it.`,
      },
      {
        text: '**(b) Who can control the rest**',
        tables: [
          statement('Cost variance of the month by person (₹)', ['Working', 'Amount'], [
            ['Revision: nobody', 'see (a)', tag(revision)],
            ['Buying office: material price', `(${newPrice} − ${paid}) × ${num(used)}`, tag(buyer)],
            ['Works: material usage', `(${num(made * kg)} − ${num(used)}) × ${newPrice}`, tag(use)],
            ['Works: labour efficiency', `(${num(made * hours)} − ${num(worked)}) × ${newWage}`, tag(pace)],
            ['Works: repairs', `${num(repairs)} − ${num(spent)}`, tag(fix)],
            ['**Works manager in all**', '', tag(works)],
            ['Head office: rent', `${num(rent)} − ${num(lease)}`, tag(top)],
            ['**All together**', `${num(basic)} − ${num(actual)}`, tag(total)],
          ]),
        ],
      },
      {
        text: [
          '**(c) Is it fair, and what should change?**',
          `**No.** The one figure is ${way(total)}, but the works manager’s own part is ${way(works)}. ${turned ? 'The direction is the opposite one.' : 'The direction is the same, but the rest was brought about by others or by nobody.'}`,
          `- **By person.** Give the works manager usage, efficiency and repairs, and show the other ${way(total - works)} apart: revision, buying and rent.`,
          '- **In time.** Seven weeks are too long. Report kilograms and hours each week, when people still remember the cause.',
          '- **By a current standard.** Keep the basic standard of four years ago to compare the years, and judge people by the current one.',
          fix > 0
            ? '- **Look at repairs with care.** Less money spent on them is good only if the machines do not stop more often later.'
            : '- **Look at repairs with care.** More money spent on them may be right, if the machines stop less often later.',
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Revision variance on the output made: ${way(revision)}`),
      step(1, `Buying office: ${way(buyer)}`),
      step(0.5, `Material usage at the current price: ${way(use)}`),
      step(0.5, `Labour efficiency at the current rate: ${way(pace)}`),
      step(0.5, `Repairs: ${way(fix)}`),
      step(1, `Works manager in all ${way(works)}, with the rent kept apart`),
      step(0.5, 'The parts agree with the one figure of the report'),
      step(0.5, 'A clear answer on fairness, with both figures'),
      step(0.5, 'Report by person, with a reason'),
      step(0.5, 'Report sooner than after seven weeks, with a reason'),
      step(0.5, 'Judge by the current standard, and keep the basic one to compare the years'),
    ],
    watch: [
      'Take the revision out first. After that the old price and the old rate play no part any more.',
      'Hours are paid at the new rate exactly, so there is no rate variance left for anybody.',
      'In part (c), tie each change to a fact of the case, such as the seven weeks.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const made = grab(s, /works made ([\d,]+) /);
  const [[k = NaN, p0 = NaN], [, p1 = NaN], [q = NaN, p = NaN]] = [nums(s, 0, 0, 1), nums(s, 0, 0, 2), nums(s, 0, 0, 3)];
  const [[h = NaN, w0 = NaN], [, w1 = NaN], [t = NaN, w = NaN]] = [nums(s, 0, 1, 1), nums(s, 0, 1, 2), nums(s, 0, 1, 3)];
  const [r0, r1, f0, f1] = [at(s, 0, 2, 1), at(s, 0, 2, 3), at(s, 0, 3, 1), at(s, 0, 3, 3)];
  const total = made * (k * p0 + h * w0) + r0 + f0 - (q * p + t * w + r1 + f1);
  const revision = made * (k * p0 + h * w0) - made * (k * p1 + h * w1);
  const buyer = q * p1 - q * p;
  return agrees(s, { revision: Math.abs(revision), buyer: Math.abs(buyer), use: Math.abs((made * k - q) * p1), works: Math.abs(total - revision - buyer - (f0 - f1)), total: Math.abs(total) }) && grab(s, /this one figure: ₹ ([\d,]+)/) === Math.abs(total);
}
export const reportUnit = unitOf(2, 'One figure for a works manager', 'A cost report sorted by who can control what, with a revision variance on a basic standard', { build, verify });
