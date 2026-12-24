/** K16 figure templates on closing the gap (c5), price and volume (c6) and the years after the launch (c7). */
import { table } from '@/content/rich';
import type { Template } from '../api';
import type { Rng } from '../rng';
import { amounts, computedTextTemplate, count, err, figureTemplate, grab, percents, rupees, sum, val } from '../C/costing.shared';
import { RUPEES } from '../shared/objective';
import { MINUTES, PAISE, at, dec, keyed, pickFirm, pickNewcomer, rate, tidy, twoMarks, whole, wholeSlips } from './K16.shared';

// ---------------------------------------------------------------- c5

const NOTICE = 'Buyers would not notice';
const MISS = 'Buyers would miss it';
const IDEAS = {
  good: ['One moulded piece in place of three', 'Standard screws and fittings', 'Bulk contract with one supplier', 'Snap joints in place of glue', 'Thinner packing with the same strength', 'One size of carton for all models'],
  dear: ['Robot for the last assembly step', 'New alloy with special tools', 'Printing the logo in the mould', 'Own press for small metal parts'],
  miss: ['Guarantee cut from two years to one', 'Cheaper switch that feels loose', 'No spare part in the box', 'Thinner coating that wears off sooner'],
} as const;

const ideas = figureTemplate({
  id: 'K16.gap-left-after-the-ideas',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const n = pickNewcomer(rng);
    const u = rng.pick(n.size) / 100;
    const units = rng.pick([10000, 20000, 25000, 40000]);
    const [g1, g2] = [rng.int(4, 8), rng.int(3, 7)];
    const [o1, o2] = [rng.int(1, g1 - 2), rng.int(1, g2 - 2)];
    const d = rng.int(2, 4);
    const od = d + rng.int(1, 3);
    const m = rng.int(3, 8);
    const gap = g1 - o1 + g2 - o2 + rng.int(2, 6);
    const [i1, i2] = rng.shuffle(IDEAS.good);
    const rows = rng.shuffle([
      { name: i1 as string, save: g1, once: o1, note: NOTICE },
      { name: i2 as string, save: g2, once: o2, note: NOTICE },
      { name: rng.pick(IDEAS.dear), save: d, once: od, note: NOTICE },
      { name: rng.pick(IDEAS.miss), save: m, once: 0, note: MISS },
    ]);
    const net = g1 - o1 + g2 - o2;
    const answer = (gap - net) * u;
    if (!whole(answer, u) || u < 1) return null;
    const v = (x: number) => (gap - x) * u;
    const cost = rng.pick([1, 1.1, 1.2]) * 100 * u;
    return {
      text: `The estimated cost of ${n.thing} is ${rupees(cost + gap * u)}, and its target cost is ${rupees(cost)}. ${n.firm} expects to make ${count(units)} ${n.many} over the whole life of the product. The team has four ideas. It takes up only those that pay and that buyers would not miss. How large is the gap that remains for one ${n.one}?`,
      tables: [table(['Idea', 'Saving on a unit', 'Cost paid once', 'Effect'], rows.map((r) => [r.name, rupees(r.save * u), r.once === 0 ? 'Nil' : rupees(r.once * u * units), r.note]))],
      conventions: ['A cost paid once is spread over all units made during the life of the product. Ignore the time value of money.'],
      hints: ['Bring each cost that is paid once down to one unit.', 'Strike out the ideas that cost more than they save, and those that buyers would miss.'],
      working: [
        ...rows.map((r) => ({ title: r.name, text: `${rupees(r.save * u)} − ${rupees(r.once * u)} = ${r.save >= r.once ? rupees((r.save - r.once) * u) : `−${rupees((r.once - r.save) * u)}`}${r.note === MISS ? '. Buyers would miss it, so it is dropped.' : r.save < r.once ? '. It does not pay, so it is dropped.' : ''}` })),
        { title: 'Gap that remains', text: `${rupees(gap * u)} − ${rupees(net * u)} = ${rupees(answer)}` },
      ],
      explanation: `Two ideas pass both tests and save ${rupees(net * u)} net on a unit. Of the gap of ${rupees(gap * u)}, ${rupees(answer)} remains, and the team must go round again.`,
      answer,
      errors: keyed(rng, wholeSlips([
        err(v(g1 + g2), 'Left out the costs that are paid once.', 'Moulds and contracts must be paid for out of the savings.', true),
        err(v(net + d - od), 'Took up the idea that does not pay.', 'Its cost per unit is higher than its saving.'),
        err(v(net + m), 'Took up the idea that buyers would miss.', 'A cheaper product that buyers value less will not fetch the target price.'),
        err(v(g1 - o1), 'Took up only one of the two good ideas.', 'Two ideas pass both tests.'),
        err(v(g2 - o2), 'Took up only one of the two good ideas.', 'Two ideas pass both tests.'),
        err(net * u, 'Gave the saving and not the gap that remains.', 'Take the saving off the gap.'),
        err(gap * u, 'Gave the gap before any idea.', 'Two of the ideas can be used.'),
      ])),
    };
  },
  check(q) {
    const [est = NaN, target = NaN] = amounts(q);
    const life = grab(q, /make ([\d,]+) /);
    const net = (q.prompt.tables?.[0]?.rows ?? []).filter((r) => r[3] === NOTICE).map((r) => val(q, at(r, 0)) - val(q, at(r, 0), 2) / life);
    return Math.round(est - target - sum(net.filter((x) => x > 0)));
  },
});

const labourTime = figureTemplate({
  id: 'K16.minutes-to-be-saved-on-a-unit',
  conceptId: 'c5',
  difficulty: 'complex',
  format: MINUTES,
  build(rng) {
    const n = pickNewcomer(rng);
    const units = rng.pick([6000, 8000, 10000, 12000]);
    const [oldWage, newWage] = rng.pick([[80, 100], [90, 108], [100, 120], [120, 150]] as const);
    const voh = rng.pick([12, 20, 30]);
    const now = rng.pick([120, 150, 180]);
    const cut = rng.step(10, 45, 5);
    const per = (min: number, w: number) => (min * (w + voh)) / 60;
    const conversion = per(now - cut, newWage);
    const material = rng.step(400, 900, 20);
    const fixed = rng.step(10, 30, 1) * 1_00_000;
    const adv = rng.step(1, 6, 0.5) * 1_00_000;
    const profit = rng.step(4, 15, 1) * 1_00_000;
    const share = (fixed + adv + profit) / units;
    const price = material + conversion + share;
    if (!whole(price)) return null;
    // Minutes that a slip would leave for the unit, taken off the present time.
    const saved = (room: number, w: number = newWage, o: number = voh) => now - (60 * room) / (w + o);
    const room = price - material - share;
    return {
      text: `${n.firm} wants a profit of ${rupees(profit)} next year from its ${n.many}. It will spend ${rupees(adv)} more on advertising and expects to sell ${count(units)} at ${rupees(price)}. Material costs ${rupees(material)} a unit, and fixed cost without the extra advertising is ${rupees(fixed)}. One unit now takes ${now} minutes of labour at ${rupees(oldWage)} an hour. The workers will accept a faster pace if the wage rises to ${rupees(newWage)} an hour. Variable overhead stays at ${rupees(voh)} for each labour hour. By how many minutes must the time for one unit fall?`,
      conventions: ['Workers are paid only for the time they work on the units.'],
      hints: ['What is left of the price for labour and variable overhead, after material, fixed cost and profit?', 'How many minutes does that buy at the new rates?'],
      working: [
        { title: 'Contribution needed on a unit', text: `(${rupees(fixed)} + ${rupees(adv)} + ${rupees(profit)}) ÷ ${count(units)} = ${rate(share)}` },
        { title: 'Left for labour and variable overhead', text: `${rupees(price)} − ${rate(share)} − ${rupees(material)} = ${rate(room)}` },
        { title: 'Target time', text: `${rate(room)} ÷ ${rupees(newWage + voh)} an hour × 60 = ${now - cut} minutes` },
        { title: 'Time to be saved', text: `${now} − ${now - cut} = ${cut} minutes` },
      ],
      explanation: `At the new wage the unit may take ${now - cut} minutes. It takes ${now} today, so ${cut} minutes must be saved. The target cost has been turned into a target time, which the shop floor can work with.`,
      answer: cut,
      errors: [
        err(saved(room, oldWage), 'Used the old wage.', `The deal is made only at ${rupees(newWage)} an hour, and a dearer hour leaves room for fewer minutes.`, true),
        err(saved(room, newWage, 0), 'Left out the variable overhead.', 'It also runs with every labour hour.'),
        err(saved(price - material - (fixed + profit) / units), 'Left out the extra advertising.', 'It must be earned as well.'),
        err(saved(price - material - (fixed + adv) / units), 'Left out the profit wanted.', 'The profit comes out of the price first.'),
        err(now - cut, 'Gave the target time.', 'The question asks how much time must be saved.'),
        err(now - (now * oldWage) / newWage, 'Only made up for the higher wage.', 'The unit must also earn the extra advertising and the profit wanted.'),
      ],
    };
  },
  check(q) {
    const [profit = NaN, adv = NaN, price = NaN, material = NaN, fixed = NaN, , wage = NaN, voh = NaN] = amounts(q);
    const units = grab(q, /sell ([\d,]+) at/);
    const pool = units * (price - material) - fixed - adv - profit;
    return Math.round(grab(q, /takes (\d+) minutes/) - (60 * pool) / units / (wage + voh));
  },
});

const PLANTS = [['a cutting line', 'cutting'], ['a filling line', 'filling'], ['a welding cell', 'welding'], ['a packing line', 'packing'], ['a paint shop', 'paint'], ['a moulding press', 'moulding']] as const;
const machineHelp = figureTemplate({
  id: 'K16.still-to-find-after-a-new-machine',
  conceptId: 'c5',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [plant] = rng.pick(PLANTS);
    const L = 1_00_000;
    const units = rng.pick([50000, 80000, 100000, 200000]);
    const price = rng.pick([200, 250, 300, 400]);
    const cutPct = rng.pick([4, 5, 6]);
    const lost = (units * price * cutPct) / 100;
    const [material, wages] = [rng.step(50, 90, 5) * L, rng.step(24, 60, 6) * L];
    const [scrap, up] = [rng.pick([2, 4]), rng.pick([20, 25])];
    const cost = rng.step(10, 25, 5) * L;
    const life = 5;
    const i = 10;
    const book = rng.step(2, 5, 1) * L;
    const savedWages = wages - wages / (1 + up / 100);
    const savedMaterial = (material * scrap) / 100;
    const extra = cost / life + (cost * i) / 100;
    const net = savedWages + savedMaterial - extra;
    const answer = lost - net;
    if (!whole(savedWages, answer) || net <= 0 || answer < 0.5 * L) return null;
    return {
      text: `${pickFirm(rng)} sells ${count(units)} units a year at ${rupees(price)}. Next year rivals force it to cut the price by ${cutPct}%. It wants to sell the same number and to keep its profit. ${plant.charAt(0).toUpperCase()}${plant.slice(1)} for ${rupees(cost)} would raise the output of an hour of labour by ${up}% and cut the use of material by ${scrap}%. It lasts ${life} years and has no value at the end. The old one stands in the books at ${rupees(book)} and cannot be sold. How much yearly cost must the firm still take out elsewhere?`,
      tables: [table(['Cost of this year', 'Amount'], [['Material', rupees(material)], ['Wages', rupees(wages)]])],
      conventions: ['Charge depreciation by the straight-line method and interest of 10% a year on the full price of the new machine.', 'Wages are paid by the hour.'],
      hints: ['The profit falls by the price cut. This is the saving needed.', 'If an hour yields more, the same output needs fewer hours. How many fewer?'],
      working: [
        { title: 'Saving needed', text: `${count(units)} × ${rupees(price)} × ${cutPct}% = ${rupees(lost)}` },
        { title: 'Wages saved', text: `${rupees(wages)} − ${rupees(wages)} ÷ ${dec(1 + up / 100)} = ${rupees(savedWages)}` },
        { title: 'Material saved', text: `${scrap}% of ${rupees(material)} = ${rupees(savedMaterial)}` },
        { title: 'Yearly cost of the machine', text: `${rupees(cost / life)} + ${rupees((cost * i) / 100)} = ${rupees(extra)}` },
        { title: 'Still to find', text: `${rupees(lost)} − (${rupees(savedWages)} + ${rupees(savedMaterial)} − ${rupees(extra)}) = ${rupees(answer)}` },
      ],
      explanation: `The machine saves ${rupees(net)} a year net of its own cost. The other ${rupees(answer)} must come from design, suppliers or overhead. The book value of the old machine is a past cost and plays no part.`,
      answer,
      errors: wholeSlips([
        err(answer + book, 'Charged the book value of the old machine.', 'It was spent years ago, and no choice brings it back.', true),
        err(lost - ((wages * up) / 100 + savedMaterial - extra), `Took ${up}% off the wages.`, `Output for each hour rises by ${up}%, so the hours fall to 1 ÷ ${dec(1 + up / 100)} of what they were.`),
        err(answer - (cost * i) / 100, 'Left out the interest.', 'Money put into the machine must earn its cost.'),
        err(answer - cost / life, 'Left out the depreciation.', 'The price of the machine must be earned back over its life.'),
        err(lost, 'Forgot the machine.', 'Part of the saving comes from it.'),
        err(answer + savedMaterial, 'Left out the material saved.', `The machine also cuts the use of material by ${scrap}%.`),
      ]),
    };
  },
  check(q) {
    const [price = NaN, cost = NaN] = amounts(q);
    const units = grab(q, /sells ([\d,]+) units/);
    const [cut = NaN, up = NaN, scrap = NaN] = percents(q);
    const life = grab(q, /lasts (\d+) years/);
    const now = val(q, 'Material') + val(q, 'Wages');
    const then = val(q, 'Material') * (1 - scrap / 100) + (val(q, 'Wages') * 100) / (100 + up) + cost * (1 / life + 0.1);
    return Math.round((units * price * cut) / 100 - now + then);
  },
});

// ---------------------------------------------------------------- c6

const MARKET = [['cricket gloves', 'pair'], ['school desks', 'desk'], ['water filters', 'filter'], ['garden tools', 'set'], ['kitchen scales', 'scale'], ['bicycle helmets', 'helmet'], ['camping stoves', 'stove'], ['desk fans', 'fan']] as const;

const fullPlant = figureTemplate({
  id: 'K16.variable-cost-that-a-full-plant-allows',
  conceptId: 'c6',
  difficulty: 'complex',
  format: PAISE,
  build(rng) {
    const [many, one] = rng.pick(MARKET);
    const p0 = rng.pick([400, 500, 600, 800]);
    const step = p0 * rng.pick([0.05, 0.1]);
    const u0 = rng.pick([10000, 20000, 25000]);
    const growth = rng.pick([1.5, 2]);
    const rows = [0, 1, 2].map((i) => ({ price: p0 - i * step, units: u0 * growth ** i }));
    const full = at(rows, 2);
    const m = rng.pick([15, 20, 25]);
    const v = p0 * rng.pick([0.55, 0.6, 0.65, 0.7]);
    const f0 = Math.round((u0 * p0 * rng.pick([0.2, 0.25, 0.3])) / 1_00_000) * 1_00_000;
    const jump = Math.round((f0 * rng.pick([0.3, 0.4, 0.5])) / 1_00_000) * 1_00_000;
    const limit = u0 * rng.pick([1, growth]);
    const target = full.price * (1 - m / 100);
    const room = (fixed: number) => target - fixed / full.units;
    const answer = v - room(f0 + jump);
    if (jump === 0 || !whole(full.units, v, target, 100 * answer) || answer < 0.03 * v || answer > 0.5 * v) return null;
    return {
      text: `${pickFirm(rng)} makes ${many}. Its plant can turn out ${count(full.units)} a year, but at ${rupees(p0)} only ${count(u0)} are sold. The table shows what a lower price would do. The firm wants to fill the plant and earn ${m}% of the price on each ${one}. Variable cost is now ${rupees(v)} each. Fixed cost is ${rupees(f0)} a year up to ${count(limit)} units, and ${rupees(jump)} more above that. By how much must the variable cost of one ${one} fall?`,
      tables: [table(['Price', 'Units a year'], rows.map((r) => [rupees(r.price), count(r.units)]))],
      conventions: ['The amount is rounded to two decimal places.'],
      hints: ['Which price fills the plant? Find the target cost at that price.', 'Take off the fixed cost of one unit at full output. The rest is what the variable cost may be.'],
      working: [
        { title: 'Target cost', text: `${rupees(full.price)} − ${m}% = ${rate(target)}` },
        { title: 'Fixed cost of a unit', text: `(${rupees(f0)} + ${rupees(jump)}) ÷ ${count(full.units)} = ${rate((f0 + jump) / full.units)}` },
        { title: 'Variable cost allowed', text: `${rate(target)} − ${rate((f0 + jump) / full.units)} = ${rate(room(f0 + jump))}` },
        { title: 'Cut', text: `${rupees(v)} − ${rate(room(f0 + jump))} = ${rate(answer)}` },
      ],
      explanation: `The larger output spreads the fixed cost, but not enough. The variable cost must still fall by ${rate(answer)} before the full plant earns ${m}% of sales.`,
      answer,
      errors: [
        err(v - room(f0), 'Overlooked the step in the fixed cost.', `Above ${count(limit)} units another ${rupees(jump)} is needed.`, true),
        err(v - (full.price / (1 + m / 100) - (f0 + jump) / full.units), `Took the profit as ${m}% of cost.`, `The firm wants ${m}% of the price.`),
        err(v - (target - f0 / u0), 'Used the fixed cost of a unit at today’s output.', 'At full output the fixed cost is spread over more units.'),
        err(v - (at(rows, 1).price * (1 - m / 100) - (f0 + jump) / full.units), 'Read the price from the wrong line.', `Only ${rupees(full.price)} fills the plant.`),
        err(v - target, 'Left out the fixed cost.', 'The target cost must cover it too.'),
        err(v - (full.price - (f0 + jump) / full.units), 'Left out the profit.', 'The profit comes off the price first.'),
      ].filter((e) => e.value > 0),
    };
  },
  check(q) {
    const rows = (q.prompt.tables?.[0]?.rows ?? []).map((r) => r.map((s) => Number(s.replace(/[₹,\s]/g, ''))));
    const cap = grab(q, /turn out ([\d,]+) a year/);
    const price = rows.find((r) => r[1] === cap)?.[0] ?? NaN;
    const [, v = NaN, f = NaN, jump = NaN] = amounts(q);
    const m = at(percents(q), 0);
    return tidy((cap * v + f + jump - cap * price * (1 - m / 100)) / cap);
  },
});

interface Point { price: number; units: number }
function drawPoints(rng: Rng): { points: Point[]; v: number; fixed: number; profit: number } | null {
  const p0 = rng.pick([500, 600, 800, 1000]);
  const u0 = rng.pick([10000, 12000, 15000, 20000]);
  const cut = p0 * rng.pick([0.05, 0.08, 0.1]);
  const up = [0, rng.pick([0.15, 0.2, 0.25, 0.3]), rng.pick([0.4, 0.5, 0.6]), rng.pick([0.65, 0.75, 0.8, 0.9])];
  const points = up.map((g, i) => ({ price: p0 - i * cut, units: Math.round((u0 * (1 + g)) / 100) * 100 }));
  const v = p0 * rng.pick([0.5, 0.55, 0.6]);
  const fixed = Math.round((u0 * p0 * rng.pick([0.25, 0.3])) / 1_00_000) * 1_00_000;
  const profit = Math.round((u0 * p0 * rng.pick([0.12, 0.15, 0.2])) / 1_00_000) * 1_00_000;
  return whole(v, ...points.map((p) => p.price)) ? { points, v, fixed, profit } : null;
}

const easiestPrice = computedTextTemplate({
  id: 'K16.price-with-the-smallest-gap',
  conceptId: 'c6',
  difficulty: 'complex',
  build(rng) {
    const [many, one] = rng.pick(MARKET);
    const want = rng.int(0, 2);
    for (let tries = 0; tries < 80; tries++) {
      const d = drawPoints(rng);
      if (d === null) continue;
      const { points, v, fixed, profit } = d;
      const gap = points.map((p) => v + fixed / p.units - (p.price - profit / p.units));
      const best = gap.indexOf(Math.min(...gap));
      const next = Math.min(...gap.filter((_, i) => i !== best));
      if (best !== want || next - at(gap, best) < 2 || at(gap, best) < 2) continue;
      const name = (i: number) => rupees(at(points, i).price);
      const revenue = points.map((p) => p.price * p.units);
      const top = revenue.indexOf(Math.max(...revenue));
      const shown = (i: number) => `At ${name(i)} the gap is ${rate(Math.round(at(gap, i) * 100) / 100)}.`;
      return {
        text: `${pickFirm(rng)} can bring out its new ${many} at one of four prices. The variable cost of a ${one} is estimated at ${rupees(v)} and the fixed cost at ${rupees(fixed)} a year. The owners want a profit of ${rupees(profit)} a year at any price. At which price is the gap between estimated cost and target cost of one ${one} the **smallest**?`,
        tables: [table(['Price', 'Units a year'], points.map((p) => [rupees(p.price), count(p.units)]))],
        conventions: ['Estimated cost of a unit = variable cost + fixed cost ÷ units.', 'Amounts are rounded to two decimal places.'],
        hints: ['At each price, find both the target cost and the estimated cost of a unit.', 'A higher volume brings down the fixed cost and the profit that one unit must carry.'],
        working: points.map((p) => ({ title: `Price ${rupees(p.price)}`, text: `Target ${rupees(p.price)} − ${dec(profit / p.units)} = ${dec(p.price - profit / p.units)}; estimate ${count(v)} + ${dec(fixed / p.units)} = ${dec(v + fixed / p.units)}; gap ${dec(v + fixed / p.units - p.price + profit / p.units)}` })),
        explanation: `At ${name(best)} the design team has the least to close, ${rate(Math.round(at(gap, best) * 100) / 100)} a unit. Price and volume move the target cost and the estimated cost at the same time, so each price needs its own sum. The price with the smallest gap for one unit need not be the one with the smallest gap for all units together, so look at the totals too before you choose.`,
        correct: name(best),
        errors: [0, 1, 2, 3].filter((i) => i !== best).map((i) =>
          i === 3 ? err(name(i), 'Went for the largest volume.', `More units spread the fixed cost, but the price has fallen faster. ${shown(i)}`, true)
            : i === 0 ? err(name(i), 'Went for the highest price.', `The highest price leaves the most for a unit, but few units must carry the fixed cost and the profit. ${shown(i)}`)
              : i === top ? err(name(i), 'Went for the highest sales value.', `Sales value takes no notice of the variable cost. ${shown(i)}`)
                : err(name(i), 'Spread the fixed cost or the profit over the wrong number of units.', `Each price has its own volume, and both sums are shared by it. ${shown(i)}`)),
      };
    }
    return null;
  },
  check(q) {
    const [v = NaN, fixed = NaN, profit = NaN] = amounts(q);
    // The smallest gap is where contribution less fixed cost and profit, for one unit, is highest.
    const rows = (q.prompt.tables?.[0]?.rows ?? []).map((r) => ({ name: at(r, 0), p: Number(at(r, 0).replace(/[₹,\s]/g, '')), u: Number(at(r, 1).replace(/,/g, '')) }));
    const spare = (r: { p: number; u: number }) => (r.u * (r.p - v) - fixed - profit) / r.u;
    return rows.reduce((a, b) => (spare(b) > spare(a) ? b : a)).name;
  },
});

const partVolume = figureTemplate({
  id: 'K16.target-cost-at-the-larger-volume',
  conceptId: 'c6',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const [many, one] = rng.pick(MARKET);
    const p0 = rng.pick([400, 500, 600, 800, 1000, 1200]);
    const [cut, up] = [rng.pick([5, 10, 15, 20]), rng.pick([20, 25, 40, 50])];
    const u0 = rng.pick([8000, 10000, 12000, 20000]);
    const each = p0 * rng.pick([0.1, 0.12, 0.15, 0.18, 0.2]);
    const units = (u0 * (100 + up)) / 100;
    const price = (p0 * (100 - cut)) / 100;
    const total = each * u0;
    const answer = price - total / units;
    if (!whole(units, price, each, answer)) return null;
    return {
      text: `${pickFirm(rng)} sells ${count(u0)} ${many} a year at ${rupees(p0)} and earns ${rupees(each)} on each. It will cut the price by ${cut}% and expects to sell ${up}% more. It is content with the same **total** profit as now. What is the target cost of one ${one}?`,
      hints: ['How much profit is wanted in all?', 'Spread it over the larger number of units.'],
      working: [
        { title: 'Profit in all', text: `${count(u0)} × ${rupees(each)} = ${rupees(total)}` },
        { title: 'Profit on a unit', text: `${rupees(total)} ÷ ${count(units)} = ${rate(total / units)}` },
        { title: 'Target cost', text: `${rupees(price)} − ${rate(total / units)} = ${rupees(answer)}` },
      ],
      explanation: `With ${count(units)} units, a profit of ${rate(total / units)} on each gives the same total. The new price of ${rupees(price)} then leaves ${rupees(answer)} for cost.`,
      answer,
      errors: wholeSlips([
        err(price - each, 'Kept the profit on each unit.', 'The firm wants the same total, and more units share it.', true),
        err(price - (price * each) / p0, 'Kept the profit as a percentage of the price.', 'The firm wants the same total in rupees.'),
        err(p0 - total / units, 'Used the old price.', `The price falls to ${rupees(price)}.`),
        err(price - (each * units) / u0, 'Raised the profit on a unit with the volume.', 'More units mean that each has to earn less.'),
        err(p0 - each, 'Gave the present cost.', 'Price and volume both change.'),
        err(price + total / units, 'Added the profit.', 'The profit comes out of the price.'),
      ]),
    };
  },
  check(q) {
    const [p = NaN, each = NaN] = amounts(q);
    const [cut = NaN, up = NaN] = percents(q);
    return Math.round(p * (1 - cut / 100) - each / (1 + up / 100));
  },
});

// ---------------------------------------------------------------- c7

const kaizen = figureTemplate({
  id: 'K16.cost-after-steps-of-kaizen',
  conceptId: 'c7',
  difficulty: 'medium',
  format: PAISE,
  build(rng) {
    const n = pickNewcomer(rng);
    const size = rng.pick(n.size);
    const material = (size * rng.pick([50, 60, 70])) / 100;
    const conversion = size - material;
    const [r, k] = [rng.pick([4, 5, 8, 10]), rng.pick([2, 3])];
    const after = (times: number) => material + conversion * (1 - r / 100) ** times;
    if (!whole(100 * after(k))) return null;
    return {
      text: `${n.firm} launched its ${n.one} at the target cost of ${rupees(size)}: ${rupees(material)} for bought parts and ${rupees(conversion)} for labour and overhead. Prices of parts are fixed by contract. Under kaizen costing, labour and overhead of a unit are to fall by ${r}% in every half-year, each time from the level reached before. What should one ${n.one} cost after ${k === 2 ? 'two' : 'three'} such steps?`,
      conventions: ['The amount is rounded to two decimal places.'],
      hints: ['Which part of the cost falls?', 'Each step starts from the lower level of the step before.'],
      working: [
        { title: 'Labour and overhead', text: `${rupees(conversion)} × ${Array.from({ length: k }, () => dec(1 - r / 100)).join(' × ')} = ${rate(Math.round((after(k) - material) * 100) / 100)}` },
        { title: 'With the bought parts', text: `${rupees(material)} + ${rate(Math.round((after(k) - material) * 100) / 100)} = ${rate(Math.round(after(k) * 100) / 100)}` },
      ],
      explanation: `After ${k === 2 ? 'two' : 'three'} steps the cost should be ${rate(Math.round(after(k) * 100) / 100)}. The steps are small beside what design can save, but they go on for as long as the product is made.`,
      answer: after(k),
      errors: [
        err(size * (1 - r / 100) ** k, 'Let the cost of parts fall as well.', 'Their prices are fixed by contract.', true),
        err(material + conversion * (1 - (r * k) / 100), `Took ${r * k}% off the first level.`, `Each ${r}% is taken from the level reached before.`),
        err(after(k - 1), 'Counted one step too few.', `There are ${k} steps.`),
        err(after(k + 1), 'Counted one step too many.', `There are ${k} steps.`),
        err(material * (1 - r / 100) ** k + conversion, 'Cut the parts and not the conversion.', 'Kaizen works on labour and overhead here.'),
      ],
    };
  },
  check(q) {
    const [, material = NaN, conversion = NaN] = amounts(q);
    let c = conversion;
    for (let i = 0; i < (/after three/.test(q.prompt.text) ? 3 : 2); i++) c -= (c * at(percents(q), 0)) / 100;
    return tidy(material + c);
  },
});

export const closingTemplates: Template[] = [ideas, labourTime, machineHelp, fullPlant, easiestPrice, partVolume, kaizen].map((t) => twoMarks(t as Template));
