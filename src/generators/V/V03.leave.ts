/** V03 templates: the old machine (c5), selling a project before its end (c6), and the best year for it (c7). */
import { bestExit, keepThenReplace, stillToCome, valueWithExit } from '@/engine/investment/lives';
import type { Template } from '../api';
import {
  NEAREST, OTHER_PROFIT, PAY, RATES, RUPEES, amounts, at, computedTextTemplate, dec, err, factorText, factorsOf, figureTemplate, grab, keyed, near,
  percents, pickPlant, pickVenture, rupees, share, signedErrors, sum, twoMarks, yearColumn, yearsTable,
} from './V03.shared';

// ---------------------------------------------------------------- c5

const nextYear = figureTemplate({
  id: 'V03.next-year-of-the-old-machine-after-tax',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const p = pickPlant(rng);
    const k = rng.pick([10, 12, 15]);
    const t = rng.pick([25, 30]);
    const now = rng.step(2, 12, 1) * 1_00_000;
    const next = share(now, rng.pick([50, 60, 65, 70]), 20_000);
    const run = share(now, rng.pick([40, 50, 60, 75, 90]), 20_000);
    const net = (x: number) => (x * (100 - t)) / 100;
    const answer = near(net(now) * (1 + k / 100) + net(run) - net(next));
    return {
      text: `${p.firm} has an old ${p.one} that is fully written off for tax. It can be sold for ${rupees(now)} today or for ${rupees(next)} in one year. If it stays, running it next year costs ${rupees(run)} before tax. Tax on profits, and on gains from the sale of machines, is ${t}%. The cost of capital is ${k}%. What does it cost to keep the ${p.one} for one more year, in money of the **end** of that year?`,
      conventions: [PAY, 'Tax on a sale is paid on the day of the sale.', OTHER_PROFIT, NEAREST],
      hints: ['By staying, the firm gives up the money from a sale today.', 'How much of each sale price is left after tax?'],
      working: [
        { title: 'Sale today, after tax', text: `${rupees(now)} × ${100 - t}% = ${rupees(net(now))}` },
        { title: 'With interest for the year', text: `${rupees(net(now))} × ${dec(1 + k / 100, 2)} = ${rupees(near(net(now) * (1 + k / 100)))}` },
        { title: 'Running cost after tax', text: `${rupees(run)} × ${100 - t}% = ${rupees(net(run))}` },
        { title: 'Sale in a year, after tax', text: `${rupees(next)} × ${100 - t}% = ${rupees(net(next))}` },
        { title: 'Cost of the year', text: `${rupees(near(net(now) * (1 + k / 100)))} + ${rupees(net(run))} − ${rupees(net(next))} = ${rupees(answer)}` },
      ],
      explanation: `Compare this sum with the equivalent annual cost of a new ${p.one}, after tax. Both are sums at the end of a year. If the new one costs less, replace now, provided that the later years of the old one are not cheaper.`,
      answer,
      errors: keyed(rng, [
        err(near(net(now) + net(run) - net(next)), 'Left out interest on the sale price of today.', `The firm waits a year for its money, at ${k}%.`),
        err(near(now * (1 + k / 100) + run - next), 'Left tax out.', 'Both sales are taxed in full, and the running cost saves tax.'),
        err(near(net(run) + net(now - next)  + (net(next) * k) / 100), 'Took interest on the later price.', 'The firm gives up the money of today.'),
        err(near(net(now) * (1 + k / 100) + run - net(next)), 'Took the running cost before tax.', `It lowers the taxable profit, so the firm bears ${100 - t}% of it.`),
        err(near(net(run) + net(now) * (1 + k / 100)), 'Left out the sale in a year.', 'The old machine is still worth something then.'),
      ], 3),
    };
  },
  check(q) {
    const [now = NaN, next = NaN, run = NaN] = amounts(q);
    const [t = NaN, k = NaN] = percents(q);
    return near(((100 - t) / 100) * (now * (1 + k / 100) + run - next));
  },
});

const YEARS = ['Today', 'After 1 year', 'After 2 years', 'After 3 years'];
const lookOn = computedTextTemplate({
  id: 'V03.look-beyond-the-next-year',
  conceptId: 'c5',
  difficulty: 'complex',
  build(rng) {
    const p = pickPlant(rng);
    const k = rng.pick([10, 12]);
    const f = factorsOf(k, 3);
    const want = rng.int(0, 3);
    for (let tries = 0; tries < 80; tries++) {
      const e = rng.step(30, 90, 5) * 10_000;
      const s0 = share(e, rng.pick([30, 40, 50, 60]), 10_000);
      const sale = [s0, ...[70, 45, 20].map((x) => share(s0, x + rng.pick([-5, 0, 5]), 5_000))];
      const run = [0, 1, 2].map((i) => share(e, rng.pick(i === 0 ? [55, 70, 80, 90, 105] : [45, 60, 75, 85, 95, 110]), 10_000));
      const cost = [0, 1, 2, 3].map((n) => near(keepThenReplace(sale, run, e, f, n, 3)));
      const best = cost.indexOf(Math.min(...cost));
      // Going on for as long as the next year alone is cheaper than a new machine.
      const alone = [0, 1, 2].map((i) => at(sale, i) * (1 + k / 100) + at(run, i) - at(sale, i + 1));
      const until = (xs: readonly number[]) => { const i = xs.findIndex((x) => x >= e); return i < 0 ? 3 : i; };
      const [short, bare] = [until(alone), until(run)];
      const sorted = [...cost].sort((a, b) => a - b);
      if (best === want && (best !== short || bare !== best) && at(sorted, 1) - at(sorted, 0) >= 0.02 * e && alone.every((x) => Math.abs(x - e) >= 0.02 * e)) return sheet({ firm: p.firm, one: p.one, k, f, e, s0, sale, run, cost, best, alone: at(alone, 0), short, bare });
    }
    return null;
  },
  check(q) {
    const [s0 = NaN, e = NaN] = amounts(q);
    const [r, s, f] = [yearColumn(q, 'Running'), [s0, ...yearColumn(q, 'Sale')], yearColumn(q, 'Factor')];
    let [best, low] = [0, Infinity];
    for (let n = 0; n <= 3; n++) {
      let c = -at(s, n) * (n === 0 ? 1 : at(f, n - 1));
      for (let y = 0; y < 3; y++) c += at(f, y) * (y < n ? at(r, y) : e);
      if (c < low) [best, low] = [n, c];
    }
    return YEARS[best] as string;
  },
});

interface Look { firm: string; one: string; k: number; f: number[]; e: number; s0: number; sale: number[]; run: number[]; cost: number[]; best: number; alone: number; short: number; bare: number }
/** The printed case; `short` is the choice of a test year by year, `bare` that of running costs alone. */
function sheet({ firm, one, k, f, e, s0, sale, run, cost, best, alone, short, bare }: Look) {
    const lines = [0, 1, 2, 3].map((n) => ({
      title: YEARS[n] as string,
      text: n === 0
        ? `${rupees(e)} × ${factorText(sum(f))} − ${rupees(s0)} = ${rupees(at(cost, 0))}`
        : `running ${rupees(near(sum(run.slice(0, n).map((x, i) => x * at(f, i)))))} + new one ${rupees(near(e * sum(f.slice(n))))} − sale ${rupees(near(at(sale, n) * at(f, n - 1)))} = ${rupees(at(cost, n))}`,
    }));
    return {
      text: `${firm} may replace its old ${one} today or after 1, 2 or 3 years. Today it can be sold for ${rupees(s0)}. The table shows what it costs to run, repairs included, and what it can be sold for later. After 3 years it is no longer safe. A new ${one} has an equivalent annual cost of ${rupees(e)}, whenever it is bought, and will be needed for ever. When should the firm replace?`,
      tables: [yearsTable([['Running cost', run], ['Sale price at the end', sale.slice(1)], [`Factor at ${k}%`, f.map((x) => factorText(x))]])],
      conventions: [`${PAY} The yearly cost of the new one is counted in the same way.`, 'Ignore tax.', 'From year 4 on, all four choices cost the same.'],
      hints: ['Compare the same three years for each choice.', 'A dear year can be followed by cheap ones, or the other way round.'],
      working: lines,
      explanation: `The next year alone costs ${rupees(near(alone))}, against ${rupees(e)} for a new one. ${best > short ? `A test year by year would stop too early, because a dear year is followed by a cheap one.` : `Running costs alone look lower for longer, but the old machine also loses value and ties up money.`}`,
      correct: YEARS[best] as string,
      errors: [0, 1, 2, 3].filter((n) => n !== best).map((n) => err(
        YEARS[n] as string,
        n === short ? 'Tested one year at a time and stopped at the first dear one.' : n === bare ? 'Compared running costs alone and forgot the sale prices.' : n === 0 ? 'Gave up the old machine too soon.' : 'Kept the old machine for the wrong time.',
        `Over three years this costs ${rupees(at(cost, n))} in money of today, against ${rupees(at(cost, best))}.`,
        n === (best === short ? bare : short) || undefined,
      )),
    };
}

// ---------------------------------------------------------------- c6

const say = (x: number): string => (x > 0 ? `Run on: this is worth ${rupees(x)} more` : `Sell today: this is worth ${rupees(-x)} more`);
const oneMore = computedTextTemplate({
  id: 'V03.sell-today-or-run-one-more-year',
  conceptId: 'c6',
  difficulty: 'easy',
  build(rng) {
    const v = pickVenture(rng);
    const k = rng.pick([10, 12, 20, 25]);
    const now = rng.step(6, 30, 1) * 1_00_000;
    const next = share(now, rng.pick([55, 65, 70, 80]), 10_000);
    const flow = share(now, rng.pick([25, 35, 45, 50, 60]), 10_000);
    const answer = near((flow + next) / (1 + k / 100) - now);
    if (Math.abs(answer) < 0.02 * now) return null;
    const errors = signedErrors(rng, answer, [
      err(flow + next - now, 'Did not discount the sums of next year.', `They come a year later, and money costs ${k}%.`, true),
      err(near(flow / (1 + k / 100) - now), 'Left out the sale in a year.', 'The project can still be sold then.'),
      err(near(flow / (1 + k / 100) + next - now), 'Discounted the cash flow, but not the later sale.', 'Both come at the end of the year.'),
      err(near(flow + next / (1 + k / 100) - now), 'Discounted the later sale, but not the cash flow.', 'Both come at the end of the year.'),
    ], say, { mistake: 'Took the direction the wrong way round.', why: 'Compare what waiting brings, in money of today, with the offer of today.' });
    if (errors === null) return null;
    return {
      text: `${v.firm} runs ${v.what}. Today ${v.buyer} offers ${rupees(now)} for it. If the firm runs on for one more year, it earns ${rupees(flow)} in cash and can then sell for ${rupees(next)}. Both sums come at the end of the year. After that nothing more is to be had. The cost of capital is ${k}%. Which way is better, and by how much in money of today?`,
      conventions: ['Ignore tax.', NEAREST],
      hints: ['What are both sums of next year worth today?'],
      working: [
        { title: 'Next year in all', text: `${rupees(flow)} + ${rupees(next)} = ${rupees(flow + next)}` },
        { title: 'Worth today', text: `${rupees(flow + next)} ÷ ${dec(1 + k / 100, 2)} = ${rupees(near((flow + next) / (1 + k / 100)))}` },
        { title: 'Against the offer', text: `${rupees(near((flow + next) / (1 + k / 100)))} − ${rupees(now)} = ${answer < 0 ? '−' : ''}${rupees(Math.abs(answer))}` },
      ],
      explanation: `The money already spent on the project plays no part. ${answer > 0 ? 'The year brings more than the fall in the price and the interest take away.' : 'The year brings cash, but the price falls by more, once interest is counted.'}`,
      correct: say(answer),
      errors,
    };
  },
  check(q) {
    const [now = NaN, flow = NaN, next = NaN] = amounts(q);
    return say(near(((flow + next) * 100) / (100 + at(percents(q), 0)) - now));
  },
});

const offer = figureTemplate({
  id: 'V03.lowest-offer-to-accept',
  conceptId: 'c6',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const v = pickVenture(rng);
    const k = rng.pick(RATES);
    const f = factorsOf(k, 3);
    const t = rng.pick([20, 25, 30]);
    const base = rng.step(4, 16, 1) * 1_00_000;
    const flows = [100, rng.pick([75, 80, 90]), rng.pick([40, 50, 60])].map((x) => share(base, x, 10_000));
    const value = sum(flows.map((x, i) => x * at(f, i)));
    const answer = near((value * 100) / (100 - t));
    return {
      text: `${v.firm} has run ${v.what} for some years. It would bring the cash flows in the table for three more years, after tax, and nothing after that. Now ${v.buyer} wants to buy it. The project has no value left in the tax books, so the whole price would be a gain taxed at ${t}%. From which price on, **before tax**, is a sale today better than running on?`,
      tables: [yearsTable([['Cash flow after tax', flows], [`Factor at ${k}%`, f.map((x) => factorText(x))]])],
      conventions: [PAY, 'Tax on the sale is paid at once.', 'Do not round before the last step. Round the answer to the nearest rupee.'],
      hints: ['What are the three years worth today?', 'The price less its tax has to reach this value.'],
      working: [
        { title: 'Value of running on', text: `${flows.map((x, i) => `${rupees(x)} × ${factorText(at(f, i))}`).join(' + ')} = ${rupees(near(value))}` },
        { title: 'Price before tax', text: `${rupees(near(value))} ÷ ${dec(1 - t / 100, 2)} = ${rupees(answer)}` },
      ],
      explanation: `Of a price of ${rupees(answer)}, tax takes ${rupees(near((answer * t) / 100))}. The rest is as much as the three years are worth. The first outlay is spent and does not matter.`,
      answer,
      errors: keyed(rng, [
        err(near(value), 'Left out the tax on the sale.', 'Only the price after tax can be compared with flows after tax.'),
        err(near(value * (1 - t / 100)), 'Took the tax off instead of adding it.', `The price must be high enough to leave ${rupees(near(value))} after tax.`),
        err(near(value * (1 + t / 100)), `Added ${t}% to the value.`, `The tax is ${t}% of the price, and not of what is left.`),
        err(near((sum(flows) * 100) / (100 - t)), 'Did not discount the flows.', 'The price is paid today, the flows come later.'),
      ], 3),
    };
  },
  check(q) {
    const [x, f] = [yearColumn(q, 'Cash flow'), yearColumn(q, 'Factor')];
    return near(x.reduce((s, a, i) => s + a * at(f, i), 0) / (1 - grab(q, /taxed at (\d+)%/) / 100));
  },
});

// ---------------------------------------------------------------- c7

const after = (y: number): string => `At the end of year ${y}`;
const bestYear = computedTextTemplate({
  id: 'V03.best-year-to-give-up',
  conceptId: 'c7',
  difficulty: 'medium',
  build(rng) {
    const v = pickVenture(rng);
    const k = rng.pick(RATES);
    const f = factorsOf(k, 4);
    const outlay = rng.step(8, 40, 2) * 1_00_000;
    const flows = [40, 36, 30, 22].map((x) => share(outlay, x + rng.pick([-6, -3, 0, 3, 6]), 10_000));
    const exits = [...[78, 60, 32].map((x) => share(outlay, x + rng.pick([-14, -6, 0, 6]), 10_000)), 0];
    const npv = [1, 2, 3, 4].map((y) => near(valueWithExit(outlay, flows, exits, f, y)));
    const best = bestExit(outlay, flows, exits, f);
    const order = [...npv].sort((a, b) => b - a);
    if (at(order, 0) - at(order, 1) < 0.01 * outlay || at(npv, best - 1) <= 0 || at(exits, 0) <= at(exits, 1)) return null;
    const plain = [1, 2, 3, 4].map((y) => sum(flows.slice(0, y)) + at(exits, y - 1));
    const most = plain.indexOf(Math.max(...plain)) + 1;
    const main = most !== best ? most : best === 1 ? 4 : 1;
    return {
      text: `${v.firm} puts ${rupees(outlay)} into ${v.what}. It can run for four years. At the end of each year the firm may also sell it, after it has taken the cash flow of that year. The table shows the flows and the sale prices. When should it sell?`,
      tables: [yearsTable([['Cash flow', flows], ['Sale price at the end', exits], [`Factor at ${k}%`, f.map((x) => factorText(x))]])],
      conventions: [PAY, 'Ignore tax.', NEAREST],
      hints: ['Work out one net present value for each year of sale.', 'A sale ends all later flows.'],
      working: npv.map((x, i) => ({ title: after(i + 1), text: `${flows.slice(0, i + 1).map((c, j) => rupees(near(c * at(f, j)))).join(' + ')}${i < 3 ? ` + sale ${rupees(near(at(exits, i) * at(f, i)))}` : ''} − ${rupees(outlay)} = ${x < 0 ? '−' : ''}${rupees(Math.abs(x))}` })),
      explanation: `The net present value is highest with a sale at the end of year ${best}: ${rupees(at(npv, best - 1))}. ${best < 4 ? 'After that, the flows no longer make up for the fall in the price and for the interest.' : 'Each earlier sale would give up more than it brings.'}`,
      correct: after(best),
      errors: [1, 2, 3, 4].filter((y) => y !== best).map((y) => err(
        after(y),
        y === main ? (y === most ? 'Added up flows and price without discounting.' : y === 4 ? 'Let the project run because each year still brings cash.' : 'Went for the highest sale price.') : 'Chose a year without comparing the net present values.',
        `A sale then has a net present value of ${at(npv, y - 1) < 0 ? '−' : ''}${rupees(Math.abs(at(npv, y - 1)))}, which is less.`,
        y === main || undefined,
      )),
    };
  },
  check(q) {
    const [x, s, f] = [yearColumn(q, 'Cash flow'), yearColumn(q, 'Sale'), yearColumn(q, 'Factor')];
    // From the end backwards: is it worth more to go on, or to sell?
    let [on, year] = [0, 4];
    for (let y = 3; y >= 1; y--) {
      on += at(x, y) * at(f, y);
      const sell = at(s, y - 1) * at(f, y - 1);
      if (sell > on) [on, year] = [sell, y];
    }
    return after(year);
  },
});

const early = figureTemplate({
  id: 'V03.what-leaving-in-time-is-worth',
  conceptId: 'c7',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const v = pickVenture(rng);
    const k = rng.pick([10, 12, 15]);
    const f = factorsOf(k, 5);
    const outlay = rng.step(10, 40, 2) * 1_00_000;
    const flows = [38, 34, 26, 16, 10].map((x) => share(outlay, x + rng.pick([-4, -2, 0, 2, 4]), 10_000));
    const exits = [70, 58, 40, 14, 0].map((x) => (x === 0 ? 0 : share(outlay, x + rng.pick([-6, -3, 0, 3, 6]), 10_000)));
    const npv = [1, 2, 3, 4, 5].map((y) => valueWithExit(outlay, flows, exits, f, y));
    const best = bestExit(outlay, flows, exits, f);
    const answer = near(at(npv, best - 1)) - near(at(npv, 4));
    const others = npv.filter((_, i) => i !== best - 1);
    if (best === 5 || at(exits, 0) <= at(exits, 1) || at(npv, best - 1) - Math.max(...others) < 0.01 * outlay) return null;
    const lost = flows.slice(best).reduce((s, x, i) => s + x * at(f, best + i), 0);
    const price = at(exits, best - 1) * at(f, best - 1);
    return {
      text: `${v.firm} has just opened ${v.what}. The plan was to run it for five years. But at the end of each year the firm could also sell it to ${v.buyer}, for the price in the table, after it has taken the cash flow of that year. By how much, in money of today, is the project worth more if it is sold in the **best** year than if it runs for all five?`,
      tables: [yearsTable([['Cash flow', flows], ['Sale price at the end', exits], [`Factor at ${k}%`, f.map((x) => factorText(x))]])],
      conventions: [PAY, 'Ignore tax.', NEAREST],
      hints: ['For each year: does the price beat the worth of all that is still to come?', 'The years up to the sale are the same in both plans.'],
      working: [
        ...[1, 2, 3, 4].map((y) => {
          const rest = near(flows.slice(y).reduce((s, x, i) => s + x * at(f, y + i), 0));
          const sold = near(at(exits, y - 1) * at(f, y - 1));
          return { title: `Sale at the end of year ${y}, in money of today`, text: `price ${rupees(sold)}, later flows given up ${rupees(rest)}: ${sold >= rest ? 'gain' : 'loss'} of ${rupees(Math.abs(sold - rest))}` };
        }),
        { title: 'Best year', text: `year ${best}, with ${rupees(answer)}` },
      ],
      explanation: `The outlay and the flows up to year ${best} are the same either way. So only the sale price and the later flows matter.`,
      answer,
      errors: keyed(rng, [
        err(near(price), 'Forgot the flows that the sale gives up.', `They are worth ${rupees(near(lost))} today.`),
        err(at(exits, best - 1) - sum(flows.slice(best)), 'Did not discount.', 'Price and flows come in different years.'),
        err(near((price - lost) / at(f, best - 1)), `Gave the gain in money of year ${best}.`, 'The question asks for money of today.'),
        err(near(at(exits, 0) * at(f, 0) - (at(npv, 4) + outlay - at(flows, 0) * at(f, 0))), 'Sold in year 1, when the price is highest.', 'A sale in that year gives up the best flows as well.'),
        err(near(at(npv, best - 1)), 'Gave the net present value with the sale.', 'Take off the net present value of running for all five years.'),
      ].filter((e) => e.value > 0), 3),
    };
  },
  check(q) {
    const [x, s, f] = [yearColumn(q, 'Cash flow'), yearColumn(q, 'Sale'), yearColumn(q, 'Factor')];
    const all = (y: number) => x.slice(0, y).reduce((v, c, i) => v + c * at(f, i), at(s, y - 1) * at(f, y - 1));
    const each = [1, 2, 3, 4, 5].map(all);
    return near(Math.max(...each)) - near(at(each, 4));
  },
});

const states = figureTemplate({
  id: 'V03.worth-of-the-right-to-sell',
  conceptId: 'c7',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const v = pickVenture(rng);
    const k = rng.pick([10, 12, 20, 25]);
    const bad = rng.pick([30, 40, 60]);
    const base = rng.step(6, 24, 1) * 1_00_000;
    const good = [share(base, 100, 10_000), share(base, rng.pick([90, 100, 110]), 10_000)];
    const poor = [share(base, rng.pick([35, 40, 45]), 10_000), share(base, rng.pick([20, 25, 30]), 10_000)];
    const price = share(base, rng.pick([75, 80, 90, 100]), 10_000);
    const g = 1 + k / 100;
    const later = (xs: readonly number[]) => stillToCome(xs, k, 0);
    const [rg, rp] = [later(good), later(poor)];
    if (price >= 0.9 * rg || price < 1.15 * rp) return null;
    const answer = near(((price - rp) * bad) / 100 / g);
    const line = (xs: readonly number[]) => `${rupees(at(xs, 0))} ÷ ${dec(g, 2)} + ${rupees(at(xs, 1))} ÷ ${dec(g * g, 4)} = ${rupees(near(later(xs)))}`;
    return {
      text: `${v.firm} opens ${v.what}. After one year it will know whether customers come. With a chance of ${100 - bad}% they do, and years 2 and 3 bring ${rupees(at(good, 0))} and ${rupees(at(good, 1))}. Otherwise these years bring only ${rupees(at(poor, 0))} and ${rupees(at(poor, 1))}. Now ${v.buyer} promises to take the project over at the end of year 1 for ${rupees(price)}, if ${v.firm} then wants to sell. The cost of capital is ${k}%. What is this promise worth today?`,
      conventions: [PAY, 'Ignore tax.', 'Do not round before the last step. Round the answer to the nearest rupee.'],
      hints: ['In which of the two cases would the firm sell?', 'How much better off is it then, and with what chance?'],
      working: [
        { title: 'If customers come: years 2 and 3, at the end of year 1', text: `${line(good)}. This is more than ${rupees(price)}, so the firm runs on.` },
        { title: 'If they do not', text: `${line(poor)}. This is less than ${rupees(price)}, so it sells.` },
        { title: 'Gain in this case', text: `${rupees(price)} − ${rupees(near(rp))} = ${rupees(near(price - rp))}` },
        { title: 'Worth today', text: `${rupees(near(price - rp))} × ${bad}% ÷ ${dec(g, 2)} = ${rupees(answer)}` },
      ],
      explanation: 'The firm need not use the promise. So it helps in the poor case and does no harm in the good one.',
      answer,
      errors: keyed(rng, [
        err(near((price * bad) / 100 / g), 'Counted the whole price as gain.', `By selling, the firm gives up flows that are worth ${rupees(near(rp))} at that time.`),
        err(near((price - rp) / g), `Left out the chance of ${bad}%.`, 'The promise is used only if customers stay away.'),
        err(near(((price - rp) * bad) / 100), 'Did not bring the gain to today.', 'It arises at the end of year 1.'),
        err(near(((price - sum(poor)) * bad) / 100 / g), 'Added up the poor years without discounting them.', `At the end of year 1 they are worth ${rupees(near(rp))}.`),
        err(near(((price - rp) * bad) / 100 / g / g), 'Discounted for two years.', 'The sale takes place at the end of year 1.'),
        err(near(((price - rp) * (100 - bad)) / 100 / g), 'Used the chance of the good case.', 'In the good case the firm does not sell.'),
      ].filter((e) => e.value > 0), 2),
    };
  },
  check(q) {
    const [g1 = NaN, g2 = NaN, p1 = NaN, p2 = NaN, price = NaN] = amounts(q);
    const [win = NaN] = percents(q);
    const d = 1 + grab(q, /capital is (\d+)%/) / 100;
    const worth = (sell: (x: number) => number) => (win / 100) * sell((g1 + g2 / d) / d) + (1 - win / 100) * sell((p1 + p2 / d) / d);
    return near((worth((x) => Math.max(x, price)) - worth((x) => x)) / d);
  },
});

export const leaveTemplates: Template[] = [oneMore, nextYear, lookOn, offer, bestYear, early, states].map((t) => twoMarks(t as Template));
