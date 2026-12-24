/**
 * K15 figure templates: making room for a transfer by overtime, a new shift or lost sales, hours taken from
 * more than one product, outside offers with conditions, the output that a transfer price leads to, several
 * sellers or buyers, and a second set of figures for the bonus. Each `check` works from the printed question.
 */
import { table } from '@/content/rich';
import type { McqQuestion } from '@/content/types';
import type { Template } from '../api';
import { COUNT, RUPEES, amounts, computedTextTemplate, count, err, figureTemplate, grab, pickFirm, rupees, val } from '../C/costing.shared';
import { pickPair, setting, signedErrors, twoMarks, whole } from './K14.shared';

const num = (s: string | undefined) => Number((s ?? '').replace(/[₹,\s]/g, ''));
const rowsOf = (q: McqQuestion) => q.prompt.tables?.[0]?.rows ?? [];

// ---------------------------------------------------------------- c1: capacity that is free only in part

const overtime = figureTemplate({
  id: 'K15.least-price-with-overtime',
  conceptId: 'c1',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const [f, p] = [pickFirm(rng), pickPair(rng)];
    const wanted = rng.step(1000, 4000, 500);
    const spare = wanted * rng.pick([0.4, 0.5, 0.6, 0.7, 0.8]);
    const extra = wanted - spare;
    const [v, x, fixed] = [rng.step(120, 420, 10), rng.step(20, 90, 10), rng.step(20, 60, 10)];
    const guard = wanted * rng.int(3, 20);
    const answer = v + (extra * x + guard) / wanted;
    if (!whole(spare, answer)) return null;
    return {
      text: `${setting(f, p)} The ${p.user} needs ${count(wanted)} more next year. The ${p.maker} has normal hours free for ${count(spare)} of them. It would make the rest in overtime, which costs ${rupees(x)} a unit in extra wages and ${rupees(guard)} for the year in supervision. What is the least transfer price it can accept for the order?`,
      tables: [table([p.maker, 'Per unit'], [['Marginal cost in normal hours', rupees(v)], ['Share of present fixed cost', rupees(fixed)]])],
      conventions: ['One price is charged for the whole order. No outside sale is lost.'],
      hints: ['Which costs arise only because of this order?', 'Spread them over all the units of the order.'],
      working: [
        { title: 'Extra wages', text: `(${count(wanted)} − ${count(spare)}) × ${rupees(x)} = ${rupees(extra * x)}` },
        { title: 'Extra cost for each unit', text: `(${rupees(extra * x)} + ${rupees(guard)}) ÷ ${count(wanted)} = ${rupees(answer - v)}` },
        { title: 'Least price', text: `${rupees(v)} + ${rupees(answer - v)} = ${rupees(answer)}` },
      ],
      explanation: 'The supervision is a fixed cost, but it arises only because of this order. So it belongs in the least price, and the present fixed cost does not.',
      answer,
      errors: [
        err(v + x + guard / wanted, 'Charged overtime on every unit.', `Normal hours are free for ${count(spare)} units.`, true),
        err(v + (extra * x) / wanted, 'Left out the supervision.', 'It is a new cost of this order, though it is fixed for the year.'),
        err(answer + fixed, 'Added the share of present fixed cost.', 'That cost goes on with or without the order.'),
        err(v, 'Took marginal cost in normal hours alone.', 'A part of the order has to be made in overtime.'),
        err(v + (extra * x + guard) / extra, 'Spread the extra cost over the overtime units only.', 'One price is charged for the whole order.'),
      ],
    };
  },
  check(q) {
    const [wanted, spare] = [grab(q, /needs ([\d,]+) more/), grab(q, /free for ([\d,]+) of/)];
    const [x, guard] = amounts(q) as [number, number];
    return (wanted * val(q, 'Marginal cost in normal hours') + (wanted - spare) * x + guard) / wanted;
  },
});

const makingRoom = figureTemplate({
  id: 'K15.cheaper-way-to-make-room',
  conceptId: 'c1',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [f, p] = [pickFirm(rng), pickPair(rng)];
    const wanted = rng.step(2000, 6000, 1000);
    const spare = wanted * rng.pick([0.2, 0.25, 0.4, 0.5]);
    const short = wanted - spare;
    const [v, c, x] = [rng.step(160, 480, 10), rng.step(50, 160, 10), rng.step(10, 40, 5)];
    const shift = 5000 * rng.int(6, 70);
    const [sales, night] = [short * c, shift + short * x];
    const low = Math.min(sales, night);
    const answer = v + low / wanted;
    if (!whole(spare, answer, Math.max(sales, night) / wanted) || Math.abs(sales - night) < 0.1 * low) return null;
    return {
      text: `${setting(f, p)} The ${p.user} wants ${count(wanted)} more a year, all or none. The ${p.maker} has idle capacity for ${count(spare)}. For the rest it can give up outside sales, or it can start a night shift. The shift costs ${rupees(shift)} a year, and ${rupees(x)} more for each unit made in it. What is the least transfer price?`,
      tables: [table([p.maker, 'Per unit'], [['Marginal cost by day', rupees(v)], ['Contribution on an outside sale', rupees(c)]])],
      conventions: ['The shift would be used for this order only. One price is charged for the whole order.'],
      hints: ['Cost both ways of making room.', 'The division will choose the cheaper one.'],
      working: [
        { title: 'Units beyond idle capacity', text: `${count(wanted)} − ${count(spare)} = ${count(short)}` },
        { title: 'Give up outside sales', text: `${count(short)} × ${rupees(c)} = ${rupees(sales)}` },
        { title: 'Night shift', text: `${rupees(shift)} + ${count(short)} × ${rupees(x)} = ${rupees(night)}` },
        { title: 'Least price', text: `${rupees(v)} + ${rupees(low)} ÷ ${count(wanted)} = ${rupees(answer)}` },
      ],
      explanation: `The cheaper way is ${sales < night ? 'to give up outside sales' : 'the night shift, with all outside sales kept'}. The least price rests on the best the seller can do, not on the first way that comes to mind.`,
      answer,
      errors: [
        err(v + Math.max(sales, night) / wanted, sales < night ? 'Took the night shift.' : 'Took the lost outside sales.', 'The other way of making room costs less.', true),
        err(v, 'Took marginal cost alone.', `Idle capacity covers only ${count(spare)} units.`),
        err(sales < night ? v + c : v + shift / wanted, sales < night ? 'Charged a lost sale on every unit.' : 'Left out the extra cost of each unit made at night.', sales < night ? 'Idle capacity covers a part of the order.' : 'The shift costs more for each unit as well as a yearly sum.'),
        err(v + (sales + night) / wanted, 'Counted both ways of making room.', 'If the shift runs, no outside sale is lost.'),
        err(v + low / short, 'Spread the sacrifice over the units beyond idle capacity.', 'One price is charged for the whole order.'),
      ],
    };
  },
  check(q) {
    const short = grab(q, /wants ([\d,]+) more/) - grab(q, /capacity for ([\d,]+)\./);
    const [shift, x] = amounts(q) as [number, number];
    return val(q, 'Marginal cost by day') + Math.min(short * val(q, 'Contribution on an outside sale'), shift + short * x) / grab(q, /wants ([\d,]+) more/);
  },
});

// ---------------------------------------------------------------- c2: hours taken from more than one product

const MODELS = [
  ['Standard', 'Deluxe'],
  ['Junior', 'Senior'],
  ['Basic', 'Premier'],
  ['Compact', 'Grand'],
] as const;

const twoGiveWay = figureTemplate({
  id: 'K15.least-price-when-two-products-give-way',
  conceptId: 'c2',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [f, p, [A, B]] = [pickFirm(rng), pickPair(rng), rng.pick(MODELS)];
    // The second model earns more on a unit and less in an hour.
    const [ha, hb, h] = [rng.pick([1, 2]), rng.pick([3, 4, 5]), rng.pick([2, 3, 4])];
    const [ca, cb] = [rng.step(50, 100, 10), rng.step(20, 60, 10)];
    if (ca <= cb || ca * ha >= cb * hb) return null;
    const ub = rng.step(200, 900, 100);
    const wanted = rng.step(500, 2000, 100);
    const [need, hoursB] = [wanted * h, ub * hb];
    const fromA = need - hoursB;
    const ua = Math.ceil(fromA / ha / 1000) * 1000 + rng.pick([0, 1000]);
    if (fromA < 0.15 * need || fromA > 0.8 * need || ua * ha < fromA) return null;
    const v = rng.step(200, 500, 20);
    const lost = hoursB * cb + fromA * ca;
    const answer = v + lost / wanted;
    const wrongWay = Math.min(need, ua * ha) * ca + Math.max(0, need - ua * ha) * cb;
    if (!whole(answer, fromA / ha)) return null;
    return {
      text: `The ${p.maker} of ${f} uses all its machine hours for two models that it sells outside. The ${p.user} of the same company now wants ${count(wanted)} special ${p.parts}. Each needs ${h} machine hours and has a marginal cost of ${rupees(v)}. What is the least transfer price?`,
      tables: [table(['Model', 'Units made now', 'Hours per unit', 'Contribution per unit'], [
        [A, count(ua), String(ha), rupees(ca * ha)],
        [B, count(ub), String(hb), rupees(cb * hb)],
      ])],
      conventions: ['No more machine hours can be had. Outsiders take any mix of the two models up to the units made now.'],
      hints: ['Which model earns less in an hour?', 'Does giving up that model free enough hours?'],
      working: [
        { title: 'Contribution per hour', text: `${A} ${rupees(ca)}, ${B} ${rupees(cb)}` },
        { title: 'Hours needed', text: `${count(wanted)} × ${h} = ${count(need)}` },
        { title: 'Given up', text: `All ${count(hoursB)} hours of ${B} at ${rupees(cb)}, and ${count(fromA)} hours of ${A} at ${rupees(ca)}: ${rupees(lost)}` },
        { title: 'Least price', text: `${rupees(v)} + ${rupees(lost)} ÷ ${count(wanted)} = ${rupees(answer)}` },
      ],
      explanation: `${B} earns less in an hour, so it gives way first. Its hours are not enough, so ${count(fromA / ha)} units of ${A} go as well.`,
      answer,
      errors: [
        err(v + h * cb, `Took every hour from ${B}.`, `${B} uses only ${count(hoursB)} hours, and the order needs ${count(need)}.`, true),
        err(v + h * ca, `Took every hour from ${A}.`, `${B} earns less in an hour, so its hours should go first.`),
        err(v + wrongWay / wanted, 'Ranked the models by contribution per unit.', 'Hours are short, so rank them by contribution per hour.'),
        err(v, 'Took marginal cost alone.', 'All hours are in use, so the order pushes out other work.'),
        err(v + (h * (ca + cb)) / 2, 'Used the plain average of the two rates.', 'The two models do not give up the same number of hours.'),
      ],
    };
  },
  check(q) {
    const models = rowsOf(q).map((r) => ({ hours: num(r[1]) * num(r[2]), rate: num(r[3]) / num(r[2]) })).sort((x, y) => x.rate - y.rate);
    const wanted = grab(q, /wants ([\d,]+) special/);
    let need = wanted * grab(q, /needs (\d+) machine hours/);
    let lost = 0;
    for (const m of models) {
      const take = Math.min(need, m.hours);
      lost += take * m.rate;
      need -= take;
    }
    return (amounts(q)[0] ?? NaN) + lost / wanted;
  },
});

const hoursShared = figureTemplate({
  id: 'K15.gain-when-only-some-units-should-move',
  conceptId: 'c2',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [f, p, [A, B]] = [pickFirm(rng), pickPair(rng), rng.pick(MODELS)];
    const [ha, hb, h] = [rng.pick([2, 3, 4]), rng.pick([2, 3, 4]), rng.pick([2, 3])];
    const cb = rng.step(30, 80, 5);
    const saved = cb + rng.step(10, 40, 5);
    const ca = saved + rng.step(5, 25, 5);
    const send = rng.step(400, 1500, 100);
    const ub = (send * h) / hb;
    const wanted = send + rng.step(200, 800, 100);
    const ua = Math.ceil(((wanted - send) * h) / ha / 1000) * 1000 + 1000;
    const v = rng.step(150, 400, 10);
    const outside = v + saved * h;
    const answer = send * h * (saved - cb);
    const all = answer - (wanted - send) * h * (ca - saved);
    if (!whole(ub) || ub < 100 || all <= 0) return null;
    return {
      text: `The ${p.maker} of ${f} uses all its machine hours for two models that it sells outside. The ${p.user} of the same company needs ${count(wanted)} ${p.parts} a year, and buys them outside at ${rupees(outside)}. The ${p.maker} could make any number of them, at ${h} machine hours and a marginal cost of ${rupees(v)} each. By how much can the company’s yearly profit rise at most?`,
      tables: [table(['Model', 'Units made now', 'Hours per unit', 'Contribution per unit'], [
        [A, count(ua), String(ha), rupees(ca * ha)],
        [B, count(ub), String(hb), rupees(cb * hb)],
      ])],
      conventions: [`No more machine hours can be had. The outside firm sells any number of ${p.parts}, at the same price and quality.`],
      hints: ['What does the company save in an hour spent on a part?', 'Compare that with what each model earns in an hour.'],
      working: [
        { title: 'Saved in an hour', text: `(${rupees(outside)} − ${rupees(v)}) ÷ ${h} = ${rupees(saved)}` },
        { title: 'Earned in an hour', text: `${A} ${rupees(ca)}, ${B} ${rupees(cb)}` },
        { title: 'Hours to move', text: `Only those of ${B}: ${count(ub)} × ${hb} = ${count(send * h)}, enough for ${count(send)} units` },
        { title: 'Rise in profit', text: `${count(send * h)} × (${rupees(saved)} − ${rupees(cb)}) = ${rupees(answer)}` },
      ],
      explanation: `An hour is worth more on a part than on ${B}, but less than on ${A}. So the company should make ${count(send)} inside and go on buying the other ${count(wanted - send)}.`,
      answer,
      errors: [
        err(all, `Moved all ${count(wanted)} units inside.`, `The last ${count(wanted - send)} would take hours from ${A}, which earns more in an hour than they save.`, true),
        err(send * h * saved, 'Left out the contribution given up.', `The hours came from ${B}, and its contribution is lost.`),
        err(wanted * h * (saved - cb), `Took the hours of ${B} as enough for the whole need.`, `They cover only ${count(send)} units.`),
        err(send * (saved - cb), 'Counted one hour for each unit.', `Each unit takes ${h} hours.`),
        err(send * h * (ca - saved), `Compared the saving with ${A}.`, `${B} earns less in an hour, so its hours are the ones to use.`),
      ],
    };
  },
  check(q) {
    const [outside, v] = amounts(q) as [number, number];
    const h = grab(q, /at (\d+) machine hours/);
    let left = grab(q, /needs ([\d,]+)/) * h;
    let gain = 0;
    for (const r of rowsOf(q)) {
      const worth = (outside - v) / h - num(r[3]) / num(r[2]);
      if (worth <= 0) continue;
      const take = Math.min(left, num(r[1]) * num(r[2]));
      gain += take * worth;
      left -= take;
    }
    return gain;
  },
});

// ---------------------------------------------------------------- c3: outside offers with conditions

const rentForgone = figureTemplate({
  id: 'K15.least-price-with-rent-forgone',
  conceptId: 'c3',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const [f, p] = [pickFirm(rng), pickPair(rng)];
    const units = rng.step(1000, 6000, 500);
    const v = rng.step(90, 360, 10);
    const watch = 500 * rng.int(4, 20);
    const rent = watch + 500 * Math.round((units * rng.step(20, 120, 5)) / 12 / 500);
    const answer = v + ((rent - watch) * 12) / units;
    const fixed = rng.step(20, 60, 10);
    if (!whole(answer, (rent * 12) / units) || rent <= 2 * watch || answer > 2 * v) return null;
    return {
      text: `${setting(f, p)} The ${p.user} asks for ${count(units)} a year. The ${p.maker} would make them on a bay that now stands idle. A neighbour offers to rent the bay for ${rupees(rent)} a month. If it is let, the company must pay a watchman ${rupees(watch)} a month. What is the least transfer price?`,
      tables: [table([p.maker, 'Per unit'], [['Marginal cost', rupees(v)], ['Share of present fixed cost', rupees(fixed)]])],
      conventions: ['The bay can be let or used for the order, but not both.'],
      hints: ['What would the bay leave the company if it were let?', 'Work for a whole year.'],
      working: [
        { title: 'Given up in a year', text: `(${rupees(rent)} − ${rupees(watch)}) × 12 = ${rupees((rent - watch) * 12)}` },
        { title: 'For each unit', text: `${rupees((rent - watch) * 12)} ÷ ${count(units)} = ${rupees(answer - v)}` },
        { title: 'Least price', text: `${rupees(v)} + ${rupees(answer - v)} = ${rupees(answer)}` },
      ],
      explanation: 'The bay is idle, but it is not without another use. Rent forgone, net of the watchman, is given up because of the order.',
      answer,
      errors: [
        err(v + (rent * 12) / units, 'Left the watchman out.', 'This pay arises only if the bay is let, so only the net rent is given up.', true),
        err(v, 'Took idle space as free.', 'The bay could be let, and that income is lost.'),
        err(answer + fixed, 'Added the share of present fixed cost.', 'It is the same whether the bay is let or used.'),
        err(v + ((rent + watch) * 12) / units, 'Added the watchman to the rent.', 'That pay is saved when the bay is used for the order.'),
        err(v + fixed, 'Charged full cost.', 'Present fixed cost is not caused by the order, and the net rent is.'),
      ],
    };
  },
  check(q) {
    const [rent, watch] = amounts(q) as [number, number];
    return val(q, 'Marginal cost') + ((rent - watch) * 12) / grab(q, /asks for ([\d,]+)/);
  },
});

const partOfNeed = figureTemplate({
  id: 'K15.most-for-a-part-of-the-need',
  conceptId: 'c3',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [f, p] = [pickFirm(rng), pickPair(rng)];
    const need = rng.step(5000, 12_000, 1000);
    const inside = rng.step(1000, 4000, 500);
    const least = rng.step(need - inside + 500, need, 500);
    const [price, more] = [rng.step(200, 600, 10), rng.pick([5, 6, 8, 10, 12, 15])];
    const answer = price - (more * (need - inside)) / inside;
    if (!whole(answer) || answer < 0.4 * price || inside >= need / 2 + 1 || (least - need + inside) * price <= (need - inside) * more) return null;
    return {
      text: `The ${p.user} of ${f} buys ${count(need)} ${p.parts} a year outside at ${rupees(price)}. The outside firm gives this price only on orders of ${count(least)} or more a year. Below that it charges ${rupees(price + more)}. The ${p.maker} of the same company offers ${count(inside)} a year, all or none. What is the most that the ${p.user} can pay for each of these?`,
      conventions: ['Parts from both sources are alike. The rest of the need, and no more, would still be bought outside.'],
      hints: ['What does the whole need cost now?', 'What will the rest cost once the outside order is smaller?'],
      working: [
        { title: 'Bill now', text: `${count(need)} × ${rupees(price)} = ${rupees(need * price)}` },
        { title: 'Outside bill for the rest', text: `${count(need - inside)} × ${rupees(price + more)} = ${rupees((need - inside) * (price + more))}` },
        { title: 'Left for the inside units', text: `${rupees(need * price)} − ${rupees((need - inside) * (price + more))} = ${rupees(inside * answer)}` },
        { title: 'Most for each', text: `${rupees(inside * answer)} ÷ ${count(inside)} = ${rupees(answer)}` },
      ],
      explanation: `Taking ${count(inside)} inside makes the other ${count(need - inside)} dearer by ${rupees(more)} each. The inside price has to make good for that.`,
      answer,
      errors: [
        err(price, 'Took the outside price as the limit.', 'The rest of the need becomes dearer, and the inside units cause that.', true),
        err(price + more, 'Took the higher outside price as the limit.', 'The buyer pays the higher price only if it splits its order.'),
        err(price - more, `Took off ${rupees(more)} once.`, 'The higher price falls on every unit still bought outside, and there are more of those.'),
        err(price - (more * need) / inside, 'Charged the higher price on the whole need.', 'The inside units do not carry it.'),
        err(price - (more * (least - need + inside)) / inside, 'Counted only the units below the limit.', 'Once the order is too small, all its units cost more.'),
      ],
    };
  },
  check(q) {
    const [low, high] = amounts(q) as [number, number];
    const [need, inside] = [grab(q, /buys ([\d,]+)/), grab(q, /offers ([\d,]+)/)];
    return (need * low - (need - inside) * high) / inside;
  },
});

const companyChange = (n: number) => `It ${n > 0 ? 'gains' : 'loses'} ${rupees(Math.abs(n))} a year`;
const goesOutside = computedTextTemplate({
  id: 'K15.company-result-if-the-buyer-leaves',
  conceptId: 'c3',
  difficulty: 'medium',
  build(rng) {
    const [f, p] = [pickFirm(rng), pickPair(rng)];
    const units = rng.step(2000, 8000, 500);
    const v = rng.step(100, 400, 10);
    const transfer = v + rng.step(40, 120, 10);
    const outside = transfer - rng.step(10, 30, 5);
    const freight = 5000 * rng.int(2, 12);
    const other = 5000 * rng.int(20, 180);
    const change = other - units * (outside - v) - freight;
    if (outside - v < 15 || Math.abs(change) < 15_000 || Math.abs(change) < 0.08 * other) return null;
    const errors = signedErrors(
      rng,
      change,
      [
        err(units * (transfer - outside) - freight, 'Gave the saving of the buying division.', 'The transfer price is only paid inside. The company compares marginal cost with the outside price.', true),
        err(-units * (outside - v) - freight, 'Left out the new work.', `The ${p.maker} takes it only if the ${p.user} leaves.`),
        err(other - units * (outside - v), 'Left out the lorry hire.', 'It is paid only if the parts come from outside.'),
        err(other - units * (transfer - v) - freight, 'Used the transfer price as the outside price.', 'The company pays the outside firm its own price.'),
        err(other + units * (outside - v) - freight, 'Added the dearer purchase as if it were a saving.', 'The outside price is above marginal cost.'),
      ],
      companyChange,
      { mistake: 'Turned the result round.', why: 'Set what the freed capacity earns against what the outside parts cost beyond marginal cost.' },
    );
    if (errors === null) return null;
    return {
      text: `The ${p.user} of ${f} buys ${count(units)} ${p.parts} a year from the ${p.maker} at ${rupees(transfer)}. An outside firm now offers them at ${rupees(outside)}, but the ${p.user} would have to hire a lorry for ${rupees(freight)} a year. If the ${p.user} leaves, the ${p.maker} can use the capacity for new work with a contribution of ${rupees(other)} a year. What does the company as a whole gain or lose if the ${p.user} leaves?`,
      tables: [table([p.maker, 'Per unit'], [['Marginal cost', rupees(v)]])],
      conventions: ['The new work and the transfers cannot both be done. Fixed cost does not change.'],
      hints: ['Leave out money that only moves between the divisions.', 'What does the company pay outside, and what does it save and earn?'],
      working: [
        { title: 'Dearer parts', text: `${count(units)} × (${rupees(outside)} − ${rupees(v)}) = ${rupees(units * (outside - v))}` },
        { title: 'With the lorry', text: `${rupees(units * (outside - v))} + ${rupees(freight)} = ${rupees(units * (outside - v) + freight)}` },
        { title: 'Against the new work', text: `${rupees(other)} against ${rupees(units * (outside - v) + freight)}: ${change > 0 ? 'a gain' : 'a loss'} of ${rupees(Math.abs(change))}` },
      ],
      explanation: change > 0 ? 'The capacity earns more on the new work than the transfers save. The buyer should be allowed to leave.' : 'The transfers save the company more than the new work earns. A transfer price below the outside offer would keep the buyer.',
      correct: companyChange(change),
      errors,
    };
  },
  check(q) {
    const [, outside, freight, other] = amounts(q) as [number, number, number, number];
    const units = grab(q, /buys ([\d,]+)/);
    return companyChange(units * val(q, 'Marginal cost') + other - (units * outside + freight));
  },
});

// ---------------------------------------------------------------- c4: the output that a transfer price leads to

const bestAt = (rows: readonly (readonly [number, number])[], cost: number) => rows.reduce((x, y) => (y[0] * (y[1] - cost) > x[0] * (x[1] - cost) ? y : x))[0];

const chosenOutput = figureTemplate({
  id: 'K15.output-the-buyer-chooses',
  conceptId: 'c4',
  difficulty: 'easy',
  format: COUNT,
  build(rng) {
    const [f, p] = [pickFirm(rng), pickPair(rng)];
    const start = rng.pick([1000, 1500, 2000]);
    const stepBy = rng.pick([500, 1000]);
    const [v, own] = [rng.step(100, 300, 20), rng.step(80, 240, 20)];
    const t = v + rng.step(40, 140, 20);
    const first = own + t + rng.step(120, 260, 10);
    const fall = rng.pick([20, 25, 30, 40]);
    const rows = Array.from({ length: 5 }, (_, i) => [start + i * stepBy, first - i * fall] as const);
    const profits = rows.map(([u, s]) => u * (s - own - t));
    const answer = bestAt(rows, own + t);
    const at = rows.findIndex(([u]) => u === answer);
    const forCompany = bestAt(rows, own + v);
    const forSales = bestAt(rows, 0);
    if (new Set(profits).size < 5 || at === 0 || forCompany === answer || profits.some((x) => x <= 0)) return null;
    const label = (i: number) => rows[i]?.[0] as number;
    return {
      text: `${setting(f, p)} The table shows how many ${p.products} the ${p.user} can sell in a year at each price. It pays a transfer price of ${rupees(t)} for each ${p.part} and has further marginal cost of ${rupees(own)} for each ${p.product}. The marginal cost of the ${p.maker} is ${rupees(v)}. How many will the ${p.user} choose to make, if its manager looks only at the profit of the division?`,
      tables: [table([`${p.products[0]?.toUpperCase()}${p.products.slice(1)} a year`, 'Selling price'], rows.map(([u, s]) => [count(u), rupees(s)]))],
      conventions: ['Fixed cost does not change with output.'],
      hints: ['What does one more unit cost this manager?', 'Work out units × (selling price − that cost) for each line.'],
      working: [
        { title: 'Cost of a unit to the manager', text: `${rupees(t)} + ${rupees(own)} = ${rupees(t + own)}` },
        ...rows.map(([u, s], i) => ({ title: `${count(u)} units`, text: `${count(u)} × (${rupees(s)} − ${rupees(t + own)}) = ${rupees(profits[i] as number)}` })),
      ],
      explanation: `The manager counts ${rupees(t)} for each ${p.part}, though it costs the company only ${rupees(v)}. With ${rupees(v)} in its place, ${count(forCompany)} units would be best.`,
      answer,
      errors: [
        err(forCompany, 'Found the output that suits the company.', `This manager pays ${rupees(t)} for each ${p.part}, not ${rupees(v)}.`, true),
        err(forSales === answer ? label(4) : forSales, 'Took the output with the highest sales value.', 'Cost matters as well as sales.'),
        err(label(0), 'Took the output with the highest price.', 'A high price on few units need not give the highest profit.'),
        err(label(at - 1), 'Stopped one line too early.', 'The next line still adds to the profit of the division.'),
        err(at < 4 ? label(at + 1) : label(1), at < 4 ? 'Went one line too far.' : 'Stopped too early.', 'Work out the profit of the division on every line.'),
      ].filter((e, i, all) => e.value !== answer && all.findIndex((x) => x.value === e.value) === i),
    };
  },
  check: (q) => bestAt(rowsOf(q).map((r) => [num(r[0]), num(r[1])] as const), (amounts(q)[0] ?? NaN) + (amounts(q)[1] ?? NaN)),
});

/** 'If it sells Q units, the price it can get is ₹ 900 less ₹ 1 for every 10 units.' */
const demandLine = (a: number, b: number, thing: string) => `If it sells Q ${thing} a year, the price it can get is ${rupees(a)} less ₹ 1 for every ${b} of them (P = ${count(a)} − Q ÷ ${b}).`;

const functionOutput = figureTemplate({
  id: 'K15.output-from-a-demand-function',
  conceptId: 'c4',
  difficulty: 'medium',
  format: COUNT,
  build(rng) {
    const [f, p] = [pickFirm(rng), pickPair(rng)];
    const b = rng.pick([5, 10, 20]);
    const [v, own, over, fixed] = [rng.step(100, 300, 20), rng.step(60, 240, 20), rng.step(20, 100, 10), rng.step(20, 60, 10)];
    const t = v + over;
    const room = rng.step(160, 480, 20);
    const a = t + own + room;
    const q = (b * room) / 2;
    if (fixed >= room / 2) return null;
    return {
      text: `${setting(f, p)} The ${p.user} buys each ${p.part} at the transfer price. ${demandLine(a, b, p.products)} How many ${p.products} will its manager choose to sell, looking only at the profit of the division?`,
      tables: [table(['Per unit', 'Amount'], [
        [`Marginal cost of the ${p.maker}`, rupees(v)],
        ['Transfer price', rupees(t)],
        [`Further marginal cost of the ${p.user}`, rupees(own)],
        [`Share of present fixed cost of the ${p.user}`, rupees(fixed)],
      ])],
      conventions: ['Fixed cost does not change with output.'],
      hints: [`One more unit brings in ${rupees(a)} less ₹ 2 for every ${b} units (marginal revenue).`, 'Set that equal to what one more unit costs the manager.'],
      working: [
        { title: 'Cost of one more unit', text: `${rupees(t)} + ${rupees(own)} = ${rupees(t + own)}` },
        { title: 'Marginal revenue', text: `${count(a)} − 2Q ÷ ${b}` },
        { title: 'Best output', text: `2Q ÷ ${b} = ${count(a)} − ${count(t + own)} = ${count(room)}, so Q = ${count(q)}` },
      ],
      explanation: `At ${count(q)} units, one more would bring in just what it costs the division. The company would like more, since the ${p.part} costs it only ${rupees(v)}.`,
      answer: q,
      errors: [
        err(b * room, 'Set the selling price equal to the cost.', 'A lower price applies to every unit sold, so marginal revenue falls twice as fast as the price.', true),
        err((b * (room + over)) / 2, 'Used the marginal cost of the seller.', 'That gives the output that suits the company. This manager pays the transfer price.'),
        err((b * (room - fixed)) / 2, 'Counted a share of fixed cost for each unit.', 'It does not change with output.'),
        err((b * (room + own)) / 2, 'Left out the further cost of the buying division.', 'Each unit also needs work in that division.'),
        err((b * (room - over)) / 2, 'Charged the margin of the seller twice.', 'The transfer price already holds it.'),
      ],
    };
  },
  check(q) {
    const a = grab(q, /can get is ₹ ([\d,]+)/);
    const b = grab(q, /for every (\d+) of them/);
    const cost = num(rowsOf(q)[1]?.[1]) + num(rowsOf(q)[2]?.[1]);
    return (b * (a - cost)) / 2;
  },
});

const feeForMarginal = figureTemplate({
  id: 'K15.most-fee-for-buying-at-marginal-cost',
  conceptId: 'c4',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [f, p] = [pickFirm(rng), pickPair(rng)];
    const b = rng.pick([10, 20, 40]);
    const [v, own, over] = [rng.step(100, 300, 20), rng.step(60, 240, 20), rng.step(40, 160, 20)];
    const t = v + over;
    const room = rng.step(160, 480, 20);
    const a = t + own + room;
    const [now, then] = [(b * room) / 2, (b * (room + over)) / 2];
    const profit = (q: number) => (q * q) / b;
    const answer = profit(then) - profit(now);
    return {
      text: `${setting(f, p)} The transfer price is ${rupees(t)}, and the marginal cost of the ${p.maker} is ${rupees(v)}. The ${p.user} has further marginal cost of ${rupees(own)} a unit. ${demandLine(a, b, p.products)} It is now offered each ${p.part} at marginal cost, in return for a fixed yearly fee. What is the most it would pay as a fee?`,
      conventions: [`The ${p.user} always chooses the output that gives it the most profit. Fixed cost does not change.`],
      hints: ['Find the output of the division at each price for the part.', 'Compare its profit before and after, leaving the fee out.'],
      working: [
        { title: 'Output now', text: `Marginal revenue ${count(a)} − 2Q ÷ ${b} = ${rupees(t + own)}, so Q = ${count(now)} and the price is ${rupees(a - now / b)}` },
        { title: 'Contribution now', text: `${count(now)} × (${rupees(a - now / b)} − ${rupees(t + own)}) = ${rupees(profit(now))}` },
        { title: 'Output at marginal cost', text: `${count(a)} − 2Q ÷ ${b} = ${rupees(v + own)}, so Q = ${count(then)} and the price is ${rupees(a - then / b)}` },
        { title: 'Contribution then', text: `${count(then)} × (${rupees(a - then / b)} − ${rupees(v + own)}) = ${rupees(profit(then))}` },
        { title: 'Most fee', text: `${rupees(profit(then))} − ${rupees(profit(now))} = ${rupees(answer)}` },
      ],
      explanation: `The ${p.maker} loses ${rupees(now * over)} of margin. A fee between ${rupees(now * over)} and ${rupees(answer)} leaves both divisions better off, as the company gains ${rupees(answer - now * over)}.`,
      answer,
      errors: [
        err(now * over, 'Counted the saving on the units bought now.', 'The division will also sell more units, and gain on them.', true),
        err(then * over, 'Counted the full saving on all the new units.', 'The further units are sold at a lower price, so they gain less than that.'),
        err(profit(then), 'Took the whole contribution as the fee.', 'The division earns a part of it already today.'),
        err(answer - now * over, 'Gave the gain of the company.', 'The buying division also gains what the seller loses.'),
      ],
    };
  },
  check(q) {
    const [t, v, own, a] = amounts(q) as [number, number, number, number];
    const b = grab(q, /for every (\d+) of them/);
    const most = (cost: number) => (b * (a - cost) ** 2) / 4;
    return most(v + own) - most(t + own);
  },
});

// ---------------------------------------------------------------- c5: several sellers or several buyers

const wrongSource = figureTemplate({
  id: 'K15.cost-of-the-wrong-supplier',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [f, p] = [pickFirm(rng), pickPair(rng)];
    const need = rng.step(4000, 9000, 1000);
    const caps = [need * rng.pick([0.5, 0.6, 0.75]), need * rng.pick([0.5, 0.6, 0.75])] as const;
    const base = rng.step(150, 400, 10);
    const [north, south] = [base, base + rng.step(10, 40, 5)];
    const [chargeNorth, chargeSouth] = [north + rng.step(70, 120, 5), south + rng.step(20, 60, 5)];
    const outside = rng.step(south + 10, chargeNorth - 5, 5);
    // The manager buys where the bill is lowest: outside in full if that is cheaper than both, else South first.
    const plan = (order: ('n' | 's' | 'o')[]) => {
      let left = need;
      let [cost, bill] = [0, 0];
      for (const s of order) {
        const take = s === 'o' ? left : Math.min(left, s === 'n' ? caps[0] : caps[1]);
        cost += take * (s === 'n' ? north : s === 's' ? south : outside);
        bill += take * (s === 'n' ? chargeNorth : s === 's' ? chargeSouth : outside);
        left -= take;
      }
      return { cost, bill };
    };
    if (!whole(...caps) || chargeSouth === outside || chargeSouth >= chargeNorth || outside >= chargeNorth || caps[0] + caps[1] < need) return null;
    const mine = plan(chargeSouth < outside ? ['s', 'o'] : ['o']);
    const best = plan(['n', 's', 'o']);
    const answer = mine.cost - best.cost;
    const fromSouth = chargeSouth < outside ? caps[1] : 0;
    if (answer <= 0) return null;
    return {
      text: `The ${p.user} of ${f} needs ${count(need)} ${p.parts} a year. It may buy them from two sister divisions, North and South, or from an outside firm. Its manager buys where the charge to the division is lowest. What does this choice cost the company in a year, compared with the best plan for the company?`,
      tables: [table(['Supplier', 'Marginal cost', 'Charge per unit', 'Most units a year'], [
        ['North', rupees(north), rupees(chargeNorth), count(caps[0])],
        ['South', rupees(south), rupees(chargeSouth), count(caps[1])],
        ['Outside firm', 'Not known', rupees(outside), 'No limit'],
      ])],
      conventions: ['Capacity in North and South has no other use, and their fixed cost does not change.'],
      hints: ['What does a unit from each source cost the company?', 'Find the total cost to the company under both plans.'],
      working: [
        { title: 'The manager buys', text: fromSouth > 0 ? `${count(fromSouth)} from South and ${count(need - fromSouth)} outside` : `All ${count(need)} outside, as ${rupees(outside)} is the lowest charge` },
        { title: 'Cost to the company', text: `${fromSouth > 0 ? `${count(fromSouth)} × ${rupees(south)} + ` : ''}${count(need - fromSouth)} × ${rupees(outside)} = ${rupees(mine.cost)}` },
        { title: 'Best plan', text: `${count(caps[0])} from North and ${count(need - caps[0])} from South: ${count(caps[0])} × ${rupees(north)} + ${count(need - caps[0])} × ${rupees(south)} = ${rupees(best.cost)}` },
        { title: 'Extra cost', text: `${rupees(mine.cost)} − ${rupees(best.cost)} = ${rupees(answer)}` },
      ],
      explanation: 'A sister division costs the company only its marginal cost. The outside firm costs the whole price. The charges hide this from the manager.',
      answer,
      errors: [
        err(best.bill - mine.bill, 'Compared the bills of the buying division.', 'What it pays to a sister division stays in the company.', true),
        err(need * (outside - north), 'Took North as able to supply everything.', `North can make only ${count(caps[0])}.`),
        err(need * (outside - south), 'Compared the outside price with South alone.', 'North makes a part of the need for less.'),
        err((need - fromSouth) * (outside - south), 'Left out that North is cheaper than South.', 'The best plan fills North first.'),
        err(caps[0] * (outside - north), 'Counted the units of North only.', 'South should make the rest of the need.'),
      ],
    };
  },
  check(q) {
    const need = grab(q, /needs ([\d,]+)/);
    const rows = rowsOf(q);
    const price = num(rows[2]?.[2]);
    const all = rows.map((r, i) => ({ cost: i === 2 ? price : num(r[1]), charge: num(r[2]), most: i === 2 ? Infinity : num(r[3]) }));
    const spend = (by: 'cost' | 'charge') => {
      let left = need;
      return [...all].sort((x, y) => x[by] - y[by]).reduce((total, s) => {
        const take = Math.min(left, s.most);
        left -= take;
        return total + take * s.cost;
      }, 0);
    };
    return spend('charge') - spend('cost');
  },
});

const clearing = figureTemplate({
  id: 'K15.price-that-shares-out-the-output',
  conceptId: 'c5',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const f = pickFirm(rng);
    const what = rng.pick(['yarn', 'resin', 'steel strip', 'paper pulp', 'glass sheet', 'copper rod']);
    const lots = rng.pick([4, 5]);
    const values = () => {
      const top = rng.step(300, 420, 10);
      const xs = [top];
      for (let i = 0; i < 3; i++) xs.push((xs[i] as number) - rng.step(10, 60, 10));
      return xs;
    };
    const [east, west] = [values(), values()];
    const all = [...east, ...west].sort((x, y) => y - x);
    if (new Set(all).size < 8) return null;
    const v = (all[7] as number) - rng.step(20, 60, 10);
    if (v < 60) return null;
    const answer = all[lots - 1] as number;
    const eastTakes = east.filter((x) => x >= answer).length;
    const mean = all.slice(0, lots).reduce((x, y) => x + y, 0) / lots;
    if (eastTakes === lots || eastTakes === 0) return null;
    return {
      text: `One division of ${f} makes ${what}. It can make ${lots} lots of 1,000 kg a month, at a marginal cost of ${rupees(v)} a kg. Two sister divisions, East and West, use it. The table shows the most each can pay for its first lot, its second, and so on. The company wants one transfer price for both, and no lot left over. What is the highest price that does this?`,
      tables: [table(['Lot', 'East, per kg', 'West, per kg'], [0, 1, 2, 3].map((i) => [['First', 'Second', 'Third', 'Fourth'][i] as string, rupees(east[i] as number), rupees(west[i] as number)]))],
      conventions: [`Each division takes a lot if the price is not above the figure shown. The ${what} is not sold outside.`],
      hints: ['Put all eight figures in order.', `Which lots should have the ${lots} that can be made?`],
      working: [
        { title: 'In order', text: all.map((x) => rupees(x)).join(', ') },
        { title: `Lot number ${lots}`, text: `The first ${lots} figures end at ${rupees(answer)}` },
        { title: 'Who takes what', text: `At ${rupees(answer)}, East takes ${eastTakes} and West takes ${lots - eastTakes}` },
      ],
      explanation: `At a higher price a lot is left over. At ${rupees(answer)} the ${lots} lots go where they are worth most. Marginal cost of ${rupees(v)} would make both divisions ask for all four lots.`,
      answer,
      errors: [
        err(all[lots] as number, 'Went one lot too far down the list.', `At this price ${lots + 1} lots are asked for, and only ${lots} can be made. A higher price still clears the output.`, true),
        err(all[lots - 2] as number, 'Stopped one lot too early.', 'At this price one lot is left over.'),
        err(v, 'Took marginal cost, as for idle capacity.', 'Both divisions would ask for more than can be made.'),
        err(Math.round(mean), 'Took the average of what the lots are worth.', 'The buyer of the last lot decides by the worth of that lot, not by an average.'),
        err(all[0] as number, 'Took the most that anyone would pay.', 'At this price only one lot is taken.'),
      ],
    };
  },
  check(q) {
    const lots = grab(q, /can make (\d) lots/);
    const all = rowsOf(q).flatMap((r) => [num(r[1]), num(r[2])]);
    // The highest listed price at which enough lots are asked for.
    return Math.max(...all.filter((price) => all.filter((x) => x >= price).length >= lots));
  },
});

// ---------------------------------------------------------------- c7: a second set of figures

const bonusProfit = figureTemplate({
  id: 'K15.profit-for-the-bonus',
  conceptId: 'c7',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const [f, p, sells] = [pickFirm(rng), pickPair(rng), rng.bool()];
    const units = rng.step(2000, 9000, 500);
    const formal = rng.step(200, 600, 10);
    const inside = formal + (rng.bool() ? 1 : -1) * rng.step(10, 60, 5);
    const profit = 10_000 * rng.int(30, 140);
    const change = units * (sells ? inside - formal : formal - inside);
    const answer = profit + change;
    const [home, abroad] = sells ? [p.maker, p.user] : [p.user, p.maker];
    if (answer < 0.35 * profit || Math.abs(change) < 0.05 * profit) return null;
    return {
      text: `A group with ${f} at its head has its ${p.maker} in one country and its ${p.user} in another. The formal transfer price of a ${p.part}, used in the accounts and for tax, is ${rupees(formal)}. For the bonus of its managers, the group works out profit again at an inside price of ${rupees(inside)}. Last year ${count(units)} were transferred, and the ${home} reported a profit of ${rupees(profit)} in its accounts. What is its profit for the bonus?`,
      conventions: ['Units and other costs are the same in both sets of figures. Leave tax out.'],
      hints: [`Does the ${home} receive the transfer price or pay it?`, 'Find the difference between the two prices on all units.'],
      working: [
        { title: 'Difference on all units', text: `${count(units)} × (${rupees(Math.max(formal, inside))} − ${rupees(Math.min(formal, inside))}) = ${rupees(Math.abs(change))}` },
        { title: 'Direction', text: `The ${home} ${sells ? 'receives' : 'pays'} the price, and the inside price is ${inside > formal ? 'higher' : 'lower'}, so its profit is ${change > 0 ? 'higher' : 'lower'}` },
        { title: 'Profit for the bonus', text: `${rupees(profit)} ${change > 0 ? '+' : '−'} ${rupees(Math.abs(change))} = ${rupees(answer)}` },
      ],
      explanation: `The ${abroad} has the opposite change. The second set of figures measures managers and changes nothing in the accounts or the tax of the group.`,
      answer,
      errors: [
        err(profit - change, 'Moved the profit the wrong way.', `The ${home} ${sells ? 'receives' : 'pays'} the transfer price, so ${sells ? 'a higher price helps it' : 'a higher price hurts it'}.`, true),
        err(profit, 'Kept the reported profit.', 'The bonus rests on the inside price, and the two prices differ.'),
        err(Math.abs(change), 'Gave the difference alone.', 'It has to be put on or taken off the reported profit.'),
        err(profit + change / 2, 'Split the difference between the two divisions.', 'Each division’s figures change by the whole of it.'),
        err(profit + 2 * change, 'Counted the difference twice.', 'It changes this division’s profit once.'),
      ],
    };
  },
  check(q) {
    const [formal, inside, profit] = amounts(q) as [number, number, number];
    const seller = (/has its (.+? Division) in one/.exec(q.prompt.text)?.[1] ?? '') === (/and the (.+? Division) reported/.exec(q.prompt.text)?.[1] ?? '?');
    return profit + grab(q, /Last year ([\d,]+)/) * (inside - formal) * (seller ? 1 : -1);
  },
});

export const figureTemplates: Template[] = [overtime, rentForgone, chosenOutput, bonusProfit, twoGiveWay, partOfNeed, functionOutput, wrongSource, goesOutside, makingRoom, hoursShared, feeForMarginal, clearing].map((t) => twoMarks(t));
