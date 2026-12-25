/** V36.d3: three proposals to revise a portfolio. Which switch earns its fees and its tax? */
import { toDecimals } from '@/engine/math/round';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { agrees, amount, grab, inr, near, patient, step, unitsFor } from './V25.kit';

const HOLDERS = ['Yamini', 'Tashi', 'Rehana', 'Prakash', 'Leela', 'Edwin'] as const;
const SHARES = [['Anmol Foods', 'Satluj Paints'], ['Neem Textiles', 'Mahanadi Pumps'], ['Kaner Cement', 'Teesta Medicines'], ['Shisham Paper', 'Beas Software'], ['Gulmohar Cars', 'Rapti Power'], ['Tamal Hotels', 'Subansiri Cables']] as const;
const d1 = (x: number) => toDecimals(x, 1);
const at = <X>(xs: readonly X[], i: number): X => xs[i] as X;

function build(rng: Rng): DeskSheet | null {
  const who = rng.pick(HOLDERS);
  const pairs = rng.shuffle([...SHARES]).slice(0, 2);
  const tax = rng.pick([10, 12.5, 15]);
  const fee = rng.pick([0.5, 0.6, 0.8, 1]);
  const rows = pairs.map((names) => {
    const worth = rng.int(6, 30) * 25_000;
    const loss = rng.bool(0.35);
    const paid = near((worth * (loss ? rng.int(115, 150) : rng.int(35, 80))) / 100 / 5000) * 5000;
    return { names, worth, paid, old: rng.int(70, 110) / 10, fresh: rng.int(115, 160) / 10, years: rng.int(1, 4) };
  });
  const work = rows.map((r) => {
    const fees = (r.worth * 2 * fee) / 100;
    const due = (Math.max(0, r.worth - r.paid) * tax) / 100;
    const more = (r.worth * (r.fresh - r.old) * r.years) / 100;
    return { fees, due, cost: fees + due, more, net: more - fees - due };
  });
  const [x, y] = [at(work, 0), at(work, 1)];
  const goes = work.map((v) => v.net > 0);
  if (work.some((v) => Math.abs(v.net) < 0.15 * v.cost || Math.abs(v.net) < 1500) || rows.every((r) => r.worth < r.paid) || goes.every(Boolean) && rng.bool(0.6)) return null;
  const third = rng.int(24, 38);
  const whole = near((rows.reduce((s, r) => s + r.worth, 0) * rng.int(25, 40)) / 10 / 50_000) * 50_000;
  const cap = 20;
  const heavy = near((whole * third) / 100);
  const sell = near((whole * (third - cap)) / 100);
  const say = (i: number) => { const r = at(rows, i); const v = at(work, i); return `${v.net > 0 ? '**Switch**' : '**Do not switch**'} from ${r.names[0]} to ${r.names[1]}: ${inr(near(v.more))} more stand against costs of ${inr(near(v.cost))}.`; };
  return {
    prompt: {
      text: `${who} has shares worth ${inr(whole)} in all. An adviser makes three proposals.\n- **First:** sell ${at(rows, 0).names[0]} and buy ${at(rows, 0).names[1]}.\n- **Second:** sell ${at(rows, 1).names[0]} and buy ${at(rows, 1).names[1]}.\n- **Third:** a holding in Himgiri Bank has grown to ${inr(heavy)}, or ${third}% of all shares. By the written plan of ${who} no firm may exceed ${cap}%. The adviser says: “Let the winner run. It is the best share you have.”\nEach sale and each purchase costs ${d1(fee)}% of the worth of the shares. Gains are taxed at ${d1(tax)}% on the day of the sale.\n\n(a) Work out fees and tax of the first two proposals.\n(b) How much more would the new shares bring over the time for which the adviser trusts the forecast? Which of the two switches pays?\n(c) How much of Himgiri Bank has to be sold to follow the plan? Should ${who} follow the adviser or the plan?\n(d) Name three further points that belong in a revision, beside these figures.`,
      tables: [{ head: ['Holding', 'Worth now (₹)', 'Price once paid (₹)', 'Expected a year', 'New share a year', 'Forecast holds for'], rows: rows.map((r) => [r.names[0], r.worth.toLocaleString('en-IN'), r.paid.toLocaleString('en-IN'), `${d1(r.old)}%`, `${d1(r.fresh)}%`, `${r.years} year${r.years > 1 ? 's' : ''}`]) }],
    },
    conventions: ['Reckon fees of both deals and the better return on the worth now, without interest on interest. The gain is worth now less the price once paid.', 'A loss brings no tax and, here, no saving of tax either. Sell just enough of the bank that the plan is met, with the rest of the money staying in other shares.'],
    checkpoints: [
      amount('costA', 'Fees and tax of the first proposal', near(x.cost), 'Two deals, and tax on a gain if there is one.', undefined, 0.0005),
      amount('costB', 'Fees and tax of the second proposal', near(y.cost), 'Two deals, and tax on a gain if there is one.', undefined, 0.0005),
      amount('netA', `First proposal: what is ${x.net > 0 ? 'gained' : 'lost'} after costs`, near(Math.abs(x.net)), 'Better return × years, less the costs.', (o) => Math.abs(near(x.more) - (o.costA ?? 0)), 0.002),
      amount('netB', `Second proposal: what is ${y.net > 0 ? 'gained' : 'lost'} after costs`, near(Math.abs(y.net)), 'Better return × years, less the costs.', (o) => Math.abs(near(y.more) - (o.costB ?? 0)), 0.002),
      amount('sell', 'Shares of the bank to be sold', sell, 'What lies above the limit, in per cent of all shares.', undefined, 0.0005),
    ],
    answer: [
      {
        text: '**(a) and (b) Two switches (₹)**',
        tables: [{
          head: ['Step', at(rows, 0).names[0], at(rows, 1).names[0]],
          rows: [
            [`Fees: 2 × ${d1(fee)}% of the worth`, ...work.map((v) => near(v.fees).toLocaleString('en-IN'))],
            [`Tax: ${d1(tax)}% of the gain`, ...work.map((v) => near(v.due).toLocaleString('en-IN'))],
            ['**Costs**', ...work.map((v) => `**${near(v.cost).toLocaleString('en-IN')}**`)],
            ['Better return a year', ...rows.map((r) => `${d1(r.fresh - r.old)}%`)],
            ['More over the time of the forecast', ...work.map((v) => near(v.more).toLocaleString('en-IN'))],
            ['**Left after costs**', ...work.map((v) => `**${v.net < 0 ? '−' : ''}${near(Math.abs(v.net)).toLocaleString('en-IN')}**`)],
          ],
        }],
      },
      { text: `${rows.map((r) => `Gain on ${r.names[0]}: ${inr(r.worth)} − ${inr(r.paid)} = ${r.worth < r.paid ? `a loss of ${inr(r.paid - r.worth)}, so no tax` : inr(r.worth - r.paid)}.`).join('\n')}\n${say(0)}\n${say(1)}\nThe costs are certain. The better return is a guess, so a small plus would not be enough.` },
      { text: `**(c) Himgiri Bank**\n${inr(heavy)} are ${third}%. Allowed are ${cap}% of ${inr(whole)}, or ${inr(near((whole * cap) / 100))}. **${inr(sell)}** have to be sold.\n**${who} should follow the plan.** The limit was set on a calm day and guards against the ruin of one firm. “The best share you have” describes the past. The sale costs fees and tax as well, but here the gain is less risk, and not a higher return. It can be done in steps, or by putting new money into other shares.` },
      { text: '**(d) Further points**\n- **Goal and time:** does the holder need money soon? Then neither switch may have time to pay.\n- **Risk:** the new shares may have a higher beta, and the better return is then only pay for risk.\n- **Spread over trades:** does a new share belong to a trade that is already large in the portfolio?\n- **Tax and timing:** a loss may be set off against a gain, and a few weeks can change the rate of tax.\n- **Push on the price:** in small firms a large order moves the price.' },
    ],
    guide: [
      step(1, `Costs of the first switch: ${inr(near(x.cost))}`),
      step(1, `Costs of the second switch: ${inr(near(y.cost))}`),
      step(1, `First: ${x.net > 0 ? 'pays' : 'does not pay'}, by ${inr(near(Math.abs(x.net)))}`),
      step(1, `Second: ${y.net > 0 ? 'pays' : 'does not pay'}, by ${inr(near(Math.abs(y.net)))}`),
      step(1, `Bank: ${inr(sell)} above the limit`),
      step(1, 'The plan before the feeling: a limit guards against the ruin of one firm'),
      step(1, 'Three further points, such as time, risk, spread, tax, push on the price'),
    ],
    watch: ['A switch is two deals.', 'The better return works only for as long as the forecast holds.', 'The price once paid matters for tax only. It says nothing about the years to come.'],
  };
}

function verify(s: DeskSheet): boolean {
  const n = (x: string | undefined) => Number((x ?? '').replace(/[^\d.]/g, ''));
  const [fee, tax] = [grab(s, /purchase costs ([\d.]+)%/), grab(s, /taxed at ([\d.]+)%/)];
  const v = (s.prompt.tables?.[0]?.rows ?? []).map((r) => {
    const [worth, paid, old, fresh, years] = r.slice(1).map(n) as [number, number, number, number, number];
    const cost = (2 * fee * worth + tax * (worth > paid ? worth - paid : 0)) / 100;
    return { cost, net: (years * (fresh - old) * worth) / 100 - cost };
  }) as [{ cost: number; net: number }, { cost: number; net: number }];
  const [whole, part, cap] = [grab(s, /shares worth ₹ ([\d,]+) in all/), grab(s, /or (\d+)% of all shares/), grab(s, /may exceed (\d+)%/)];
  const lines = (s.answer[1]?.text ?? '').split('\n').filter((l) => l.includes('witch** from'));
  return lines.length === 2 && v.every((x, i) => (lines[i] ?? '').startsWith(x.net > 0 ? '**Switch**' : '**Do not switch**'))
    && agrees(s, { costA: near(v[0].cost), costB: near(v[1].cost), netA: near(Math.abs(v[0].net)), netB: near(Math.abs(v[1].net)), sell: near((whole * (part - cap)) / 100) });
}

export const switchUnit = unitsFor('V36')(3, 'Three proposals to revise', 'Fees and tax of two switches against a better return for a limited time, a holding above its limit, and the points beside the figures', { build: patient(build, 800), verify });
