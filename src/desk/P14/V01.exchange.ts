/** V01.d2: an old machine, its overhaul and a new one that makes more. The replacement by differences, with the extra units it needs. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { RATES, amount, at, factorText, factorsOf, grab, near, patient, plainCheck, sign, signed, size, sum, tenths, tidy } from './V01.kit';
import { agrees, clean, inr, num, step, unitsFor } from './kit';

const CASTS = [
  { firm: 'Triveni Biscuits', one: 'oven', unit: 'cartons', soft: 'how long baking stops while the new oven is put in' },
  { firm: 'Anmol Buttons', one: 'cutting machine', unit: 'boxes', soft: 'whether tailors will take the extra boxes at the same price' },
  { firm: 'Shivalik Bottling', one: 'capping line', unit: 'crates', soft: 'who can repair the new line if it stops in summer' },
  { firm: 'Mayur Envelopes', one: 'folding machine', unit: 'bundles', soft: 'what becomes of the two workers who run the old machine' },
  { firm: 'Godavari Pipes', one: 'extruder', unit: 'lengths', soft: 'how sure the orders of the state water board are' },
] as const;

function build(rng: Rng): DeskSheet | null {
  const c = rng.pick(CASTS);
  const k = rng.pick(RATES);
  const n = rng.pick([4, 5]);
  const f = factorsOf(k, n);
  const [a, f2, fn] = [sum(f), at(f, 1), at(f, n - 1)];
  const t = rng.pick([25, 30]);
  const price = rng.step(10, 24, 1) * 1_00_000;
  const part = (x: number, unit = 10_000) => Math.round((price * x) / unit) * unit;
  const end = part(rng.pick([0.1, 0.15, 0.2]));
  const now = part(rng.pick([0.15, 0.2, 0.25]));
  const dOld = part(rng.pick([0.04, 0.05]));
  const book = dOld * n;
  const later = part(0.03);
  const big = part(rng.pick([0.08, 0.1, 0.12]));
  const m1 = rng.pick([30, 35, 40]);
  const m2 = m1 + rng.pick([4, 5, 6]);
  const u1 = Math.round(part(rng.pick([0.35, 0.45, 0.55])) / m1 / 500) * 500;
  const more = Math.round(part(rng.pick([0.08, 0.12, 0.16])) / m2 / 100) * 100;
  if (more < 500) return null;
  const dNew = (price - end) / n;
  const x = (y: number) => tidy((y * (100 - t)) / 100);
  const oldSale = tidy(now + ((book - now) * t) / 100);
  const out = tidy(price - oldSale);
  const extra = u1 * (m2 - m1) + more * m2;
  const flow = tidy(x(extra) + ((dNew - dOld) * t) / 100);
  const last = tidy(end - x(later));
  const npv = near(flow * a + x(big) * f2 + last * fn - out);
  const need = Math.ceil(more - npv / (x(m2) * a));
  if (!clean(dNew, oldSale, flow, x(big), x(later)) || dNew <= dOld || Math.abs(npv) < 0.02 * price || Math.abs(npv) > 0.25 * price || need <= 200 || Math.abs(book - now) < 5_000 || Math.abs(need - more) < 100 || Math.abs(((more - npv / (x(m2) * a)) % 1) - 0.5) > 0.4) return null;
  const go = npv > 0;
  return {
    prompt: {
      text: `${c.firm} makes ${num(u1)} ${c.unit} a year on an old ${c.one} and can sell every one. The old ${c.one} earns a contribution of ₹ ${m1} on each. It could run for ${n} more years, but at the end of year 2 it would need an overhaul for ${inr(big)}, a cost that is allowed for tax at once. Its value for tax is ${inr(book)}, written off in equal amounts over the ${n} years. It could be sold for ${inr(now)} today or for ${inr(later)} after ${n} years.\n\nA new ${c.one} costs ${inr(price)}. For tax, it is written off in equal amounts over ${n} years down to ${inr(end)}, for which it will be sold then. It would make ${num(more)} ${c.unit} a year more and earn ₹ ${m2} on **each** one.\n\nTax is ${t}% on profits, gains and losses. The cost of capital is ${k}%. The factors at this rate are ${f.map((y) => factorText(y)).join(', ')} for years 1 to ${n}, with the sum ${factorText(a)}.\n\n(a) What does the change cost today, net of all that the old ${c.one} brings?\n(b) Find the extra cash flow of a year from running the new ${c.one}.\n(c) Find the net present value of the replacement.\n(d) How many extra ${c.unit} a year are needed at least for the change to pay?\n(e) Advise the firm.`,
    },
    conventions: ['Flows of a year come at its end, and tax is paid at the same time. The firm has other profits.', `Work to the nearest rupee, and round the ${c.unit} up to the next whole one.`],
    checkpoints: [
      amount('out', 'Net outlay today', out, 'Think of the tax that the sale of the old asset saves or costs.'),
      amount('flow', 'Extra cash flow of a year', flow, 'Contribution on old and on extra output, after tax, and the tax saved by the extra depreciation.', undefined, 0),
      amount('last', 'Extra cash from sales on the last day', last, 'The new asset is sold at its value for tax. The old one would have been sold as well.'),
      amount('npv', 'Net present value, without its sign', Math.abs(npv), 'Do not forget the overhaul that is no longer needed. It takes the factor of year 2, after tax.', (own) => Math.sign(npv) * near((own.flow ?? 0) * a + x(big) * f2 + (own.last ?? 0) * fn - (own.out ?? 0)), 0.001),
      plainCheck('need', `Extra ${c.unit} a year needed at least`, need, 'See how much net present value one more a year is worth over all years.', (own) => Math.ceil(more - (Math.sign(npv) * (own.npv ?? 0)) / (x(m2) * a)), 2),
    ],
    answer: [
      { text: `**(a) Net outlay today**\nThe old ${c.one} is sold for ${inr(now)} against a value for tax of ${inr(book)}. The ${book >= now ? 'loss' : 'gain'} of ${inr(Math.abs(book - now))} ${book >= now ? 'saves' : 'costs'} tax of ${inr(tidy((Math.abs(book - now) * t) / 100))}, so it brings ${inr(oldSale)}.\nNet outlay: ${num(price)} − ${num(oldSale)} = **${inr(out)}**.` },
      {
        text: '**(b) Extra cash flow of a year**',
        tables: [{
          head: ['Line', 'Working', '₹'],
          rows: [
            [`More earned on the present ${c.unit}`, `${num(u1)} × ₹ ${m2 - m1}`, num(u1 * (m2 - m1))],
            [`Extra ${c.unit}`, `${num(more)} × ₹ ${m2}`, num(more * m2)],
            ['Extra contribution', '', num(extra)],
            [`After tax of ${t}%`, `× ${100 - t}%`, num(x(extra))],
            ['Tax saved by extra depreciation', `(${num(dNew)} − ${num(dOld)}) × ${t}%`, num(tidy(((dNew - dOld) * t) / 100))],
            ['**Extra cash flow**', '', `**${num(flow)}**`],
          ],
        }],
      },
      {
        text: `**(c) Net present value**\nOverhaul saved, after tax: ${num(big)} × ${100 - t}% = ${inr(x(big))}.\nLast day: the new ${c.one} brings ${inr(end)} without a gain. The old one would have brought ${num(later)} less ${t}% = ${inr(x(later))}. Extra: **${inr(last)}**.`,
        tables: [{
          head: ['Line', 'Working', '₹'],
          rows: [
            ['Yearly cash flow', `${num(flow)} × ${factorText(a)}`, num(near(flow * a))],
            ['Overhaul saved', `${num(x(big))} × ${factorText(f2)}`, num(near(x(big) * f2))],
            ['Last day', `${num(last)} × ${factorText(fn)}`, num(near(last * fn))],
            ['Less: Net outlay', '', num(out)],
            ['**Net present value**', '', `**${npv < 0 ? `(${num(-npv)})` : num(npv)}**`],
          ],
        }],
      },
      { text: `**(d) Extra ${c.unit} needed**\nOne more a year brings ₹ ${m2} × ${100 - t}% × ${factorText(a)} = ₹ ${factorText(x(m2) * a, 2)} of present value. The ${go ? 'surplus' : 'gap'} of ${size(npv)} equals ${tenths(Math.abs(npv) / (x(m2) * a))} ${c.unit} a year. So at least ${num(more)} ${go ? '−' : '+'} ${tenths(Math.abs(npv) / (x(m2) * a))}, rounded up, or **${num(need)} ${c.unit}** a year are needed.` },
      {
        text: [
          '**(e) Advice**',
          go
            ? `**Replace the old ${c.one} now.** The net present value is ${inr(npv)}. The plan counts on ${num(more)} extra ${c.unit}, and ${num(need)} would do, so sales of the extra output may fall ${num(more - need)} short.`
            : `**Keep the old ${c.one} for now.** The net present value of the change is ${signed(npv)}. With ${num(need)} extra ${c.unit} a year it would pay, but the plan has only ${num(more)}.`,
          `The overhaul counts for ${inr(near(x(big) * f2))} in this sum. ${go && npv < x(big) * f2 ? 'Without it the firm would keep the old one, so the firm should make sure that the overhaul is really due.' : go ? 'The change would pay even if the overhaul could be avoided.' : 'If the firm keeps the old one, it should look at the question again before it orders the overhaul, since that money is not yet spent.'}`,
          `Not in the figures: ${c.soft}.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Net outlay of ${inr(out)}, with the tax on the sale of the old ${c.one}`),
      step(1, `Extra contribution on present and on new output, after tax`),
      step(0.5, 'Tax saved on the difference in depreciation only'),
      step(0.5, 'Overhaul saved in year 2, after tax'),
      step(1, `Last day: ${inr(last)}, with the later sale of the old ${c.one} given up`),
      step(1, `Net present value of ${size(npv)}, ${sign(npv)}`),
      step(1, `At least ${num(need)} extra ${c.unit}, rounded up`),
      step(1, `Clear advice: ${go ? 'replace' : 'keep the old one'}, with the distance between plan and need, and one point outside the figures`),
    ],
    watch: [
      `The new ${c.one} earns more on the present output too, not only on the extra ${c.unit}.`,
      `The old ${c.one} still has depreciation to come. Its tax saving ends with the sale.`,
      `Whoever sells the old ${c.one} today cannot sell it again after ${n} years.`,
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [u1, m1, big, book, now, later, price, end, more, m2, t, n] = [/makes ([\d,]+) /, /contribution of ₹ (\d+) on each/, /overhaul for ₹ ([\d,]+),/, /value for tax is ₹ ([\d,]+)/, /sold for ₹ ([\d,]+) today/, /or for ₹ ([\d,]+) after/, /costs ₹ ([\d,]+)\./, /down to ₹ ([\d,]+)/, /would make ([\d,]+) /, /earn ₹ (\d+) on/, /Tax is (\d+)%/, /run for (\d) more/].map((r) => grab(s, r)) as [number, number, number, number, number, number, number, number, number, number, number, number];
  const f = (/this rate are ([\d., ]+) for years/.exec(s.prompt.text)?.[1] ?? '').split(', ').map(Number);
  const keepShare = 1 - t / 100;
  // Two futures in full, and only then the difference.
  const old = [0, ...f.map((_, i) => u1 * m1 * keepShare + (book / n) * (1 - keepShare) - (i === 1 ? big * keepShare : 0) + (i === n - 1 ? later * keepShare : 0))];
  const fresh = (units: number) => [now + (book - now) * (1 - keepShare) - price, ...f.map((_, i) => (u1 + units) * m2 * keepShare + ((price - end) / n) * (1 - keepShare) + (i === n - 1 ? end : 0))];
  const gap = (units: number) => fresh(units).map((x, i) => x - at(old, i));
  const worth = (units: number) => gap(units).reduce((v, x, i) => v + x * (i === 0 ? 1 : at(f, i - 1)), 0);
  const need = s.checkpoints.find((c) => c.id === 'need')?.value ?? 0;
  const npv = near(worth(more));
  return worth(need) >= -1 && worth(need - 1) < 1
    && (s.answer[4]?.text ?? '').includes(npv > 0 ? '**Replace the old' : '**Keep the old')
    && agrees(s, { out: near(-at(gap(more), 0)), flow: near(at(gap(more), 1)), last: near(end - later * keepShare), npv: Math.abs(npv), need: Math.ceil(more - npv / (m2 * keepShare * f.reduce((a, b) => a + b, 0))) });
}

export const exchangeUnit = unitsFor('V01')(2, 'An old machine, its overhaul and a new one', 'Net outlay, extra cash flow, net present value, least extra output and advice', { build: patient(build, 300), verify });
