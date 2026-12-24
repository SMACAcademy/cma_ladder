/**
 * T06 figure templates: parts through the levels of a product tree, gross to net requirement, orders set back by the
 * lead time, stock over weeks, lot sizes, and the load on a machine. Each `check` takes another route than the build.
 */
import { table } from '@/content/rich';
import { lotCost, planItem, requirements, totalLead } from '@/engine/operations/mrp';
import type { Template } from '../api';
import { amounts, computedTextTemplate, count, err, figureTemplate, grab, rupees, sum } from '../C/costing.shared';
import { UNITS, cap1, column, distinct, drawUntil, one, pickMakerOf, twoMarks, weekTable, weeks, whole } from './T06.shared';

const at = <T>(xs: readonly T[], i: number): T => xs.at(i) as T;
const LOT_FOR_LOT = 'Orders are made lot for lot: just the units that are missing.';
const START = 'Units are needed, ordered and received at the start of a week.';

// ---------------------------------------------------------------- c3: through the levels

const parts = figureTemplate({
  id: 'T06.parts-for-an-order',
  conceptId: 'c3',
  difficulty: 'easy',
  format: UNITS,
  build(rng) {
    const w = pickMakerOf(rng);
    const [n, a, b, c] = [10 * rng.int(6, 45), rng.int(2, 4), rng.int(3, 8), rng.int(2, 6)];
    if (a === b) return null;
    const answer = n * (a * b + c);
    return {
      text: `${w.firm} has an order for ${count(n)} ${w.goods}. Each ${one(w.goods)} needs ${a} ${w.sub} and ${c} loose ${w.part}. Each ${one(w.sub)} needs ${b} ${w.part}. How many **${w.part}** does the order need in all?`,
      conventions: ['Nothing is in stock.'],
      hints: [`How many ${w.part} are there in one ${one(w.goods)}?`],
      working: [
        { title: `In one ${one(w.goods)}`, text: `${a} × ${b} + ${c} = ${a * b + c}` },
        { title: 'In the order', text: `${count(n)} × ${a * b + c} = ${count(answer)}` },
      ],
      explanation: `The quantities multiply along the branches of the tree, and branches are added: ${a} × ${b} in the ${w.sub}, and ${c} loose ones.`,
      answer,
      errors: [
        err(n * (b + c), `Counted one ${one(w.sub)} in each ${one(w.goods)}.`, `There are ${a} of them, with ${b} ${w.part} each.`, true),
        err(n * a * b, `Left out the loose ${w.part}.`, `${c} more go straight into each ${one(w.goods)}.`),
        err(n * (a + b + c), 'Added the quantities along the branch.', `${a} ${w.sub} with ${b} each make ${a * b}, not ${a + b}.`),
        err(n * a * (b + c), `Put the loose ${w.part} into each ${one(w.sub)}.`, `They are needed once for each ${one(w.goods)}.`),
        err(n * c, `Counted the loose ${w.part} only.`, `The ${w.sub} need ${w.part} as well.`),
      ],
    };
  },
  check: (q) => {
    const n = grab(q, /order for ([\d,]+)/);
    const m = /needs (\d+) \D+ and (\d+) loose .+? needs (\d+) /.exec(q.prompt.text);
    // First all sub-assemblies, then the parts in them, then the loose ones.
    return n * Number(m?.[1]) * Number(m?.[3]) + n * Number(m?.[2]);
  },
});

const enoughFor = figureTemplate({
  id: 'T06.products-from-the-stock',
  conceptId: 'c3',
  difficulty: 'easy',
  format: UNITS,
  build(rng) {
    const w = pickMakerOf(rng);
    const got = drawUntil(() => {
      const per = [rng.int(1, 3), rng.int(4, 9), rng.int(10, 16)];
      const stock = per.map((p) => p * rng.int(30, 160));
      const can = stock.map((s, i) => s / at(per, i));
      const least = Math.min(...can);
      const second = Math.min(...can.filter((x) => x !== least));
      return distinct(can) && second > least * 1.08 && stock.indexOf(Math.min(...stock)) !== can.indexOf(least) ? { per, stock, can, least } : null;
    });
    if (!got) return null;
    const { per, stock, can, least } = got;
    const names = [w.sub, w.part, w.small];
    const k = can.indexOf(least);
    const low = stock.indexOf(Math.min(...stock));
    return {
      text: `${w.firm} puts ${w.goods} together from the parts in the table. How many ${w.goods} can be finished **at once from the stock**, without any new order?`,
      tables: [table(['Part', `For one ${one(w.goods)}`, 'In stock'], names.map((x, i) => [cap1(x), String(at(per, i)), count(at(stock, i))]))],
      hints: [`For how many ${w.goods} does each part suffice?`],
      working: names.map((x, i) => ({ title: cap1(x), text: `${count(at(stock, i))} ÷ ${at(per, i)} = ${count(at(can, i))}` })),
      explanation: `No unit can be finished without all its parts. The ${at(names, k)} run out first, after ${count(least)} units.`,
      answer: least,
      errors: [
        err(at(can, low), `Went by the ${at(names, low)}, of which the fewest are in stock.`, 'What counts is the stock over the number for one unit.', true),
        err(Math.max(...can), 'Took the part that lasts longest.', `The ${at(names, k)} run out long before.`),
        err(sum(can) / 3, 'Took the average of the three figures.', 'Work stops as soon as one part is missing.'),
        err(sum(stock) / sum(per), 'Divided all parts by the parts of one unit.', `Spare ${at(names, low)} cannot stand in for missing ${at(names, k)}.`),
        err(least - at(per, k), 'Took off the parts of one unit once more.', 'The division has done this already.'),
      ],
    };
  },
  check: (q) => {
    const [per, stock] = [column(q, 1), column(q, 2)];
    let n = 0;
    while (per.every((p, i) => p * (n + 1) <= at(stock, i))) n++;
    return n;
  },
});

const throughLevels = figureTemplate({
  id: 'T06.net-through-the-levels',
  conceptId: 'c4',
  difficulty: 'medium',
  format: UNITS,
  build(rng) {
    const w = pickMakerOf(rng);
    const [n, a, b] = [10 * rng.int(20, 60), rng.int(2, 3), rng.int(2, 6)];
    const [s0, s1, s2] = [10 * rng.int(2, 9), 10 * rng.int(3, 18), 10 * rng.int(4, 40)];
    if (!distinct([s0, s1, s2])) return null;
    const r = requirements({ top: [{ part: 'sub', per: a }], sub: [{ part: 'part', per: b }] }, 'top', n, { top: s0, sub: s1, part: s2 });
    const answer = r.part?.net as number;
    if (answer < 200) return null;
    const [n1, n2] = [r.top?.net as number, r.sub?.net as number];
    return {
      text: `${w.firm} needs ${count(n)} ${w.goods}. Each ${one(w.goods)} takes ${a} ${w.sub}, and each ${one(w.sub)} takes ${b} ${w.part}. In stock are ${count(s0)} ${w.goods}, ${count(s1)} ${w.sub} and ${count(s2)} ${w.part}. How many **${w.part}** have to be ordered?`,
      conventions: [LOT_FOR_LOT],
      hints: ['Take off the stock at each level before you go down to the next one.'],
      working: [
        { title: cap1(w.goods), text: `${count(n)} − ${count(s0)} = ${count(n1)} to be made` },
        { title: cap1(w.sub), text: `${count(n1)} × ${a} − ${count(s1)} = ${count(n2)} to be made` },
        { title: cap1(w.part), text: `${count(n2)} × ${b} − ${count(s2)} = ${count(answer)} to be ordered` },
      ],
      explanation: `Each finished ${one(w.goods)} in stock already holds ${a * b} ${w.part}, and each ${one(w.sub)} ${b}. So stock at an upper level saves more than one piece below.`,
      answer,
      errors: [
        err(n * a * b - s0 - s1 - s2, 'Took off all stocks piece by piece at the end.', `One ${one(w.goods)} in stock saves ${a * b} ${w.part}, not 1.`, true),
        err(n * a * b - s2, `Took off the stock of ${w.part} only.`, `Finished ${w.goods} and ${w.sub} in stock need no more ${w.part}.`),
        err(n2 * b, `Forgot the stock of ${w.part}.`, `${count(s2)} of them are there already.`),
        err(n1 * a * b - s2, `Left out the ${w.sub} in stock.`, `${count(s1)} of them need not be made.`),
        err((n * a - s1) * b - s2, `Left out the ${w.goods} in stock.`, `Only ${count(n1)} have to be made.`),
        err((n1 * a - s1 * a) * b - s2, `Took each ${one(w.sub)} in stock for a whole ${one(w.goods)}.`, `One ${one(w.sub)} saves ${b} ${w.part}, not ${a * b}.`),
        err((n1 - s1) * b - s2, `Counted one ${one(w.sub)} in each ${one(w.goods)}.`, `There are ${a} of them.`),
      ].filter((e) => (e.value as number) > 0),
    };
  },
  check: (q) => {
    const n = grab(q, /needs ([\d,]+)/);
    const m = /takes (\d+) .+? takes (\d+) /.exec(q.prompt.text);
    const [a, b] = [Number(m?.[1]), Number(m?.[2])];
    // Everything counted in parts: the need, less the parts that sit in the three stocks.
    const s = /stock are ([\d,]+) .+?, ([\d,]+) .+? and ([\d,]+) /.exec(q.prompt.text)?.slice(1).map((x) => Number(x.replace(/,/g, ''))) as [number, number, number];
    return n * a * b - (s[0] * a * b + s[1] * b + s[2]);
  },
});

const usedTwice = figureTemplate({
  id: 'T06.part-used-at-two-levels',
  conceptId: 'c3',
  difficulty: 'complex',
  format: UNITS,
  build(rng) {
    const w = pickMakerOf(rng);
    const [n, a, c, d] = [10 * rng.int(15, 50), rng.int(2, 3), rng.int(4, 10), rng.int(2, 6)];
    const [s1, s2] = [10 * rng.int(4, 20), 50 * rng.int(4, 16)];
    const r = requirements({ top: [{ part: 'sub', per: a }, { part: 'small', per: c }], sub: [{ part: 'small', per: d }] }, 'top', n, { sub: s1, small: s2 });
    const [need, answer] = [r.sub?.net as number, r.small?.net as number];
    if (c === d || need < 50) return null;
    return {
      text: `${w.firm} plans ${count(n)} ${w.goods}. Each ${one(w.goods)} is put together from ${a} ${w.sub} and other parts, and this takes ${c} ${w.small}. Each ${one(w.sub)} itself holds ${d} ${w.small}. In stock are ${count(s1)} finished ${w.sub} and ${count(s2)} ${w.small}. How many **${w.small}** have to be ordered?`,
      conventions: [LOT_FOR_LOT],
      hints: [`Find out first how many ${w.sub} are still to be made.`, `The ${w.small} are needed at two levels. Add up both before you take off the stock.`],
      working: [
        { title: `${cap1(w.sub)} to be made`, text: `${count(n)} × ${a} − ${count(s1)} = ${count(need)}` },
        { title: `${cap1(w.small)} needed`, text: `${count(n)} × ${c} + ${count(need)} × ${d} = ${count(n * c + need * d)}` },
        { title: 'To be ordered', text: `${count(n * c + need * d)} − ${count(s2)} = ${count(answer)}` },
      ],
      explanation: `The planning of the ${w.small} has to wait until both levels above are worked out. Otherwise the stock might be counted twice.`,
      answer,
      errors: [
        err(n * c + n * a * d - s2, `Left out the ${w.sub} in stock.`, `Only ${count(need)} of them have to be made.`, true),
        err(n * c + need * d - 2 * s2, 'Took off the stock at both levels.', `The ${count(s2)} ${w.small} can be used only once.`),
        err(need * d - s2, `Left out the ${w.small} for the final assembly.`, `${c} more go into each ${one(w.goods)}.`),
        err(n * c - s2, `Left out the ${w.small} in the ${w.sub}.`, `Each ${one(w.sub)} holds ${d}.`),
        err(n * c + need * d, `Forgot the stock of ${w.small}.`, `${count(s2)} of them are there already.`),
      ].filter((e) => (e.value as number) > 0),
    };
  },
  check: (q) => {
    const n = grab(q, /plans ([\d,]+)/);
    const m = /together from (\d+) .+? takes (\d+) .+? holds (\d+) /.exec(q.prompt.text);
    const [a, c, d] = [Number(m?.[1]), Number(m?.[2]), Number(m?.[3])];
    // All small parts as if nothing were in stock, less those that sit in finished sub-assemblies and in the bin.
    return n * (c + a * d) - grab(q, /stock are ([\d,]+) finished/) * d - grab(q, /finished .+? and ([\d,]+) /);
  },
});

// ---------------------------------------------------------------- c4: net requirement

const bothDemands = figureTemplate({
  id: 'T06.dependent-and-independent-need',
  conceptId: 'c1',
  difficulty: 'medium',
  format: UNITS,
  build(rng) {
    const w = pickMakerOf(rng);
    const [a, b, x, y] = [rng.int(2, 5), rng.int(3, 8), 10 * rng.int(8, 40), 10 * rng.int(6, 30)];
    const sold = [0, 1, 2].map(() => 5 * rng.int(8, 60));
    const spare = sum(sold) / 3;
    if (a === b || !distinct(sold) || !whole(spare) || spare < 60) return null;
    const answer = x * a + y * b + spare;
    return {
      text: `${w.firm} fits the same ${w.part} into two models of its ${w.goods}. Model A takes ${a} of them and model B ${b}. For June, ${count(x)} units of model A and ${count(y)} of model B are planned. Shops also buy single ${w.part}: ${sold.map(count).join(', ')} in the last three months. How many ${w.part} will be **needed in June**?`,
      conventions: ['The need of shops is forecast by the average of the last three months. Stock is left out here.'],
      hints: ['Which part of the need can be worked out, and which must be forecast?'],
      working: [
        { title: 'Dependent demand', text: `${count(x)} × ${a} + ${count(y)} × ${b} = ${count(x * a + y * b)}` },
        { title: 'Independent demand', text: `(${sold.map(count).join(' + ')}) ÷ 3 = ${count(spare)}` },
        { title: 'Together', text: `${count(x * a + y * b)} + ${count(spare)} = ${count(answer)}` },
      ],
      explanation: `The plan for the two models gives ${count(x * a + y * b)} exactly. Only the ${count(spare)} for shops rest on a forecast.`,
      answer,
      errors: [
        err(x * a + y * b, 'Left out the independent demand.', `Shops buy ${w.part} as well.`, true),
        err(x * a + y * b + sum(sold), 'Added the sales of all three months.', 'June is one month, so the average is taken.'),
        err(x * b + y * a + spare, 'Exchanged the numbers of the two models.', `Model A takes ${a}, and model B ${b}.`),
        err(((x + y) * (a + b)) / 2 + spare, 'Worked with the average of both models.', 'The models are not made in equal numbers.'),
        err(x * a + y * b + at(sold, 2), 'Took the last month for the forecast.', 'The average of three months is asked for.'),
        err(x + y + spare, 'Took one for each unit.', `Model A takes ${a} and model B ${b}.`),
      ],
    };
  },
  check: (q) => {
    const m = /takes (\d+) of them and model B (\d+)\. For June, ([\d,]+) .+? and ([\d,]+) of/.exec(q.prompt.text)?.slice(1).map((v) => Number(v.replace(/,/g, ''))) as number[];
    const s = /single .+?: ([\d,]+), ([\d,]+), ([\d,]+) in/.exec(q.prompt.text)?.slice(1).map((v) => Number(v.replace(/,/g, ''))) as number[];
    return at(m, 0) * at(m, 2) + at(m, 1) * at(m, 3) + s.reduce((t, v) => t + v / 3, 0);
  },
});

const net = figureTemplate({
  id: 'T06.net-requirement',
  conceptId: 'c4',
  difficulty: 'easy',
  format: UNITS,
  build(rng) {
    const w = pickMakerOf(rng);
    const [need, stock, due, safe] = [10 * rng.int(50, 120), 10 * rng.int(8, 24), 10 * rng.int(6, 20), 10 * rng.int(2, 7)];
    if (!distinct([stock, due, safe]) || stock <= safe) return null;
    const answer = need - (stock - safe) - due;
    return {
      text: `${w.firm} needs ${count(need)} ${w.part} for week 8. There are ${count(stock)} in stock, and ${count(due)} from an earlier order will come in week 7. A safety stock of ${count(safe)} shall stay untouched. What is the **net requirement** of week 8?`,
      hints: ['How many of the units in stock may be used?'],
      working: [
        { title: 'Stock that may be used', text: `${count(stock)} − ${count(safe)} = ${count(stock - safe)}` },
        { title: 'Net requirement', text: `${count(need)} − ${count(stock - safe)} − ${count(due)} = ${count(answer)}` },
      ],
      explanation: `What is there and what is on its way is taken off, except for the safety stock: ${count(answer)} ${w.part} are missing.`,
      answer,
      errors: [
        err(need - stock - due, 'Used up the safety stock as well.', `${count(safe)} units shall stay in the store.`, true),
        err(need - (stock - safe), 'Left out the units on order.', `${count(due)} units come in before week 8.`),
        err(need - stock - due - safe, 'Took off the safety stock too.', 'The safety stock may not be used, so it raises the need.'),
        err(need - stock + due + safe, 'Added the units on order.', 'They will be there in time, so they lower the need.'),
        err(need - stock, 'Used the stock only, and all of it.', `${count(due)} units are on their way, and ${count(safe)} have to stay.`),
      ],
    };
  },
  check: (q) => grab(q, /needs ([\d,]+)/) + grab(q, /safety stock of ([\d,]+)/) - (grab(q, /There are ([\d,]+) in stock/) + grab(q, /and ([\d,]+) from an earlier/)),
});

const fromParent = figureTemplate({
  id: 'T06.gross-from-the-level-above',
  conceptId: 'c4',
  difficulty: 'medium',
  format: UNITS,
  build(rng) {
    const w = pickMakerOf(rng);
    const [b, lead, spare] = [rng.int(2, 6), rng.int(1, 2), 5 * rng.int(4, 16)];
    const ws = weeks(6, 3);
    const need = ws.map(() => 10 * rng.int(4, 20));
    const k = rng.int(1, 5 - lead);
    if (!distinct(need)) return null;
    const made = at(need, k + lead);
    const answer = made * b + spare;
    return {
      text: `The final assembly of ${w.firm} needs ${w.sub} as shown in the table. Making a lot of ${w.sub} takes ${lead === 1 ? 'one week' : 'two weeks'}. Each ${one(w.sub)} takes ${b} ${w.part}, which must be there when the lot is started. The service shop needs ${spare} ${w.part} more in each week. What is the **gross requirement of ${w.part} in week ${ws[k]}**?`,
      tables: [weekTable(ws, [[`${cap1(w.sub)} needed`, need]])],
      conventions: [`No ${w.sub} are in stock. Lots are made lot for lot.`, START],
      hints: [`Which lot of ${w.sub} is started in week ${ws[k]}?`],
      working: [
        { title: `Lot started in week ${ws[k]}`, text: `for week ${(ws[k] as number) + lead}: ${count(made)} ${w.sub}` },
        { title: `${cap1(w.part)} for this lot`, text: `${count(made)} × ${b} = ${count(made * b)}` },
        { title: 'With the service shop', text: `${count(made * b)} + ${spare} = ${count(answer)}` },
      ],
      explanation: `The parts are needed when the lot is started, and not when it is finished. The needs of the service shop come from customers and are added.`,
      answer,
      errors: [
        err(at(need, k) * b + spare, `Took the ${w.sub} needed in week ${ws[k]} itself.`, `This lot was started ${lead === 1 ? 'a week' : 'two weeks'} earlier.`, true),
        err(made * b, 'Left out the service shop.', `It needs ${spare} ${w.part} in each week.`),
        err(made + spare, `Took one of the ${w.part} for each ${one(w.sub)}.`, `Each ${one(w.sub)} takes ${b}.`),
        err((made + spare) * b, `Multiplied the needs of the service shop by ${b} as well.`, `The shop needs ${spare} single ${w.part}.`),
        err(at(need, k - 1) * b + spare, 'Moved in the wrong direction.', `The lot started now is for a later week.`),
      ],
    };
  },
  check: (q) => {
    const lead = q.prompt.text.includes('takes one week') ? 1 : 2;
    const target = grab(q, /in week (\d+)\*\*/) + lead;
    const row = q.prompt.tables?.[0]?.rows.find((r) => Number(r[0]) === target);
    return Number(row?.[1]?.replace(/,/g, '')) * grab(q, /takes (\d+) [a-z]/) + grab(q, /shop needs (\d+)/);
  },
});

// ---------------------------------------------------------------- c5: lead times

const releaseWeek = computedTextTemplate({
  id: 'T06.week-of-the-order',
  conceptId: 'c5',
  difficulty: 'easy',
  build(rng) {
    const w = pickMakerOf(rng);
    const [need, lead, check] = [rng.int(12, 40), rng.int(3, 7), rng.int(1, 2)];
    const right = need - lead - check;
    const say = (k: number) => `At the start of week ${k}`;
    return {
      text: `${w.firm} needs ${w.part} at the start of week ${need}. The supplier takes ${lead} weeks to deliver. After that, checking and sorting them takes ${check === 1 ? 'one week' : 'two weeks'} more. When must the order go out **at the latest**?`,
      hints: ['Count back from the week in which the parts are needed.'],
      working: [
        { title: 'Time from order to use', text: `${lead} + ${check} = ${lead + check} weeks` },
        { title: 'Latest week', text: `${need} − ${lead + check} = ${right}` },
      ],
      explanation: `The whole time until the parts can be used counts, and not only the time of the supplier. So the order goes out at the start of week ${right}.`,
      correct: say(right),
      errors: [
        err(say(need - lead), 'Left out the time for checking.', `Parts that wait to be checked cannot be used yet.`, true),
        err(say(need - lead + check), 'Added the time for checking instead of taking it off.', 'It makes the way longer, so the order goes out earlier.'),
        err(say(right - 1), 'Went back one week too far.', `From the start of week ${right} to the start of week ${need}, there are ${lead + check} weeks.`),
      ],
    };
  },
  check: (q) => {
    const wait = grab(q, /takes (\d+) weeks to deliver/) + (q.prompt.text.includes('takes one week more') ? 1 : 2);
    let k = grab(q, /start of week (\d+)/);
    for (let i = 0; i < wait; i++) k--;
    return `At the start of week ${k}`;
  },
});

const released = figureTemplate({
  id: 'T06.first-order',
  conceptId: 'c5',
  difficulty: 'medium',
  format: UNITS,
  build(rng) {
    const w = pickMakerOf(rng);
    const got = drawUntil(() => {
      const gross = weeks(6).map(() => 10 * rng.int(6, 24));
      const [onHand, lead] = [10 * rng.int(20, 50), rng.int(1, 2)];
      const p = planItem({ gross, onHand, lead });
      // The first net requirement: part of the need of that week comes out of stock.
      const f = p.net.findIndex((x) => x > 0);
      return f >= 2 && f <= 4 && at(p.net, f) >= 30 && at(p.net, f) !== at(gross, f) && f - lead >= 0 && distinct(gross) ? { gross, onHand, lead, p, f } : null;
    });
    if (!got) return null;
    const { gross, onHand, lead, p, f } = got;
    const answer = at(p.net, f);
    const before = f === 0 ? onHand : at(p.stock, f - 1);
    return {
      text: `${w.firm} needs ${w.part} as shown in the table. ${count(onHand)} are in stock, and none are on order. Delivery takes ${lead === 1 ? 'one week' : 'two weeks'}. How many units does the **first order** have to be for?`,
      tables: [weekTable(weeks(6), [[`${cap1(w.part)} needed`, gross]])],
      conventions: [LOT_FOR_LOT, START],
      hints: ['Use up the stock week by week. In which week does it not suffice?'],
      working: [
        ...gross.slice(0, f).map((g, i) => ({ title: `Week ${i + 1}`, text: `${count(i === 0 ? onHand : at(p.stock, i - 1))} − ${count(g)} = ${count(at(p.stock, i))} left` })),
        { title: `Week ${f + 1}`, text: `${count(at(gross, f))} − ${count(before)} = ${count(answer)} missing` },
      ],
      explanation: `The stock lasts until week ${f + 1}, where ${count(answer)} units are missing. They are ordered at the start of week ${f + 1 - lead}.`,
      answer,
      errors: [
        err(at(gross, f), `Ordered the whole need of week ${f + 1}.`, `${count(before)} units are still in stock then.`, true),
        err(before, `Took what is left before week ${f + 1}.`, 'This is the part of the need that is covered.'),
        err(sum(gross) - onHand, 'Ordered for all six weeks at once.', 'Lot for lot, each week gets an order of its own.'),
        err(at(gross, f + 1), 'Went one week too far.', `The first shortage is in week ${f + 1}.`),
        err(at(p.net, f) + at(gross, f + 1), 'Put two weeks into the first order.', 'Lot for lot, each week gets an order of its own.'),
      ],
    };
  },
  check: (q) => {
    // The first running total that goes beyond the stock.
    const stock = grab(q, /\. ([\d,]+) are in stock/);
    let t = 0;
    for (const g of column(q)) {
      t += g;
      if (t > stock) return t - stock;
    }
    return NaN;
  },
});

const longest = computedTextTemplate({
  id: 'T06.time-to-the-finished-product',
  conceptId: 'c5',
  difficulty: 'complex',
  build(rng) {
    const w = pickMakerOf(rng);
    const [top, sub, other, part, metal] = [rng.int(1, 2), rng.int(1, 3), rng.int(2, 7), rng.int(2, 6), rng.int(2, 5)];
    const tree = { top: [{ part: 'sub', per: 1 }, { part: 'other', per: 1 }], sub: [{ part: 'part', per: 1 }, { part: 'metal', per: 1 }] };
    const lead = { top, sub, other, part, metal };
    const right = totalLead(tree, lead, 'top');
    const say = (n: number) => `${n} weeks`;
    const paths = [top + sub + part, top + sub + metal, top + other];
    const slips = [top + sub + other + part + metal, top + Math.max(sub, other), Math.max(...Object.values(lead)), Math.min(...paths), top + sub + Math.max(sub, other)];
    const wrong = slips.filter((x, i) => x !== right && slips.indexOf(x) === i);
    if (wrong.length < 3 || at(wrong, 0) !== slips[0] || paths.filter((p) => p === right).length !== 1 || part === metal) return null;
    const why: Record<number, readonly [string, string]> = {
      [at(slips, 4)]: ['Followed the tree only down to the second level.', `The ${w.sub} cannot be started before their parts are there.`],
      [at(slips, 3)]: ['Took the shortest way.', 'Assembly has to wait for the part that comes last.'],
      [at(slips, 2)]: ['Took the longest single time.', 'Steps that follow each other add up.'],
      [at(slips, 1)]: [`Left out the parts of the ${w.sub}.`, 'They must be there before the work on the next level can start.'],
      [at(slips, 0)]: ['Added up all times.', 'Parts on different branches are ordered at the same time.'],
    };
    return {
      text: `${w.firm} has nothing in stock. ${cap1(w.goods)} are put together from ${w.sub} and covers. The ${w.sub} are made from ${w.part} and sheet metal. The table shows the time that each item takes, once its parts are there. How long does it take **from the first order to finished ${w.goods}**?`,
      tables: [table(['Item', 'Weeks'], [[`${cap1(w.goods)} (assembly)`, String(top)], [cap1(w.sub), String(sub)], ['Covers (bought)', String(other)], [`${cap1(w.part)} (bought)`, String(part)], ['Sheet metal (bought)', String(metal)]])],
      hints: ['Add up the times along each branch of the tree.'],
      working: [
        { title: `Over the ${w.part}`, text: `${top} + ${sub} + ${part} = ${paths[0]}` },
        { title: 'Over the sheet metal', text: `${top} + ${sub} + ${metal} = ${paths[1]}` },
        { title: 'Over the covers', text: `${top} + ${other} = ${paths[2]}` },
      ],
      explanation: `The longest branch decides: ${right} weeks. All other orders can go out later.`,
      correct: say(right),
      errors: wrong.slice(0, 3).map((x, i) => err(say(x), why[x]?.[0] as string, why[x]?.[1] as string, i === 0 ? true : undefined)),
    };
  },
  check: (q) => {
    const [top, sub, other, part, metal] = column(q) as [number, number, number, number, number];
    const subReady = Math.max(part, metal) + sub;
    return `${Math.max(subReady, other) + top} weeks`;
  },
});

// ---------------------------------------------------------------- c6: over the weeks

const firstShort = computedTextTemplate({
  id: 'T06.first-week-without-cover',
  conceptId: 'c6',
  difficulty: 'medium',
  build(rng) {
    const w = pickMakerOf(rng);
    const got = drawUntil(() => {
      const gross = weeks(6).map(() => 10 * rng.int(6, 20));
      const onHand = 10 * rng.int(12, 34);
      const k = rng.int(1, 3);
      const due = 10 * rng.int(8, 24);
      const scheduled = weeks(6).map((_, i) => (i === k ? due : 0));
      const [p, bare] = [planItem({ gross, scheduled, onHand, lead: 0 }), planItem({ gross, onHand, lead: 0 })];
      const [f, g] = [p.net.findIndex((x) => x > 0), bare.net.findIndex((x) => x > 0)];
      return f > k && f <= 4 && g >= k && g !== f && at(p.net, f) !== at(gross, f) ? { gross, scheduled, onHand, k, due, p, bare, f, g } : null;
    });
    if (!got) return null;
    const { gross, scheduled, onHand, k, due, p, bare, f, g } = got;
    const say = (week: number, n: number) => `Week ${week + 1}, with ${count(n)} missing`;
    const stock = (i: number) => (i === 0 ? onHand : at(p.stock, i - 1));
    return {
      text: `The table shows how many ${w.part} ${w.firm} needs, and what is on order already. ${count(onHand)} are in stock now. No other orders are placed. In which week do the ${w.part} **fail to suffice for the first time**, and how many are missing then?`,
      tables: [weekTable(weeks(6), [['Needed', gross], ['On order, due', scheduled]])],
      conventions: ['Units on order come in at the start of the week shown and can be used at once.'],
      hints: ['Stock of last week + receipts − need. Go on until it falls below nil.'],
      working: gross.slice(0, f + 1).map((x, i) => ({ title: `Week ${i + 1}`, text: `${count(stock(i))}${i === k ? ` + ${count(due)}` : ''} − ${count(x)} = ${i === f ? `−${count(at(p.net, f))}` : count(at(p.stock, i))}` })),
      explanation: `The units on order carry the works on for some time. In week ${f + 1}, the stock no longer covers the need, and ${count(at(p.net, f))} are missing.`,
      correct: say(f, at(p.net, f)),
      errors: [
        err(say(g, at(bare.net, g)), 'Left out the units on order.', `${count(due)} units come in at the start of week ${k + 1}.`, true),
        err(say(f, at(gross, f)), `Took the whole need of week ${f + 1}.`, `${count(stock(f))} units are still there.`),
        err(say(f + 1, at(gross, f + 1)), 'Went one week too far.', `Week ${f + 1} already has too few.`),
      ],
    };
  },
  check: (q) => {
    const [need, due] = [column(q, 1), column(q, 2)];
    const stock = grab(q, /already\. ([\d,]+) are/);
    for (let i = 0; i < need.length; i++) {
      const missing = sum(need.slice(0, i + 1)) - sum(due.slice(0, i + 1)) - stock;
      if (missing > 0) return `Week ${i + 1}, with ${count(missing)} missing`;
    }
    return '';
  },
});

const fixedLots = figureTemplate({
  id: 'T06.stock-with-fixed-lots',
  conceptId: 'c6',
  difficulty: 'complex',
  format: UNITS,
  build(rng) {
    const w = pickMakerOf(rng);
    const got = drawUntil(() => {
      const gross = weeks(6).map(() => 10 * rng.int(5, 18));
      const [onHand, lot] = [10 * rng.int(8, 26), 50 * rng.int(4, 6)];
      const p = planItem({ gross, onHand, lead: 1, lot });
      const n = p.receipts.filter((r) => r > 0).length;
      return n >= 2 && p.receipts.every((r) => r <= lot) && at(p.receipts, 0) === 0 && at(p.stock, 5) >= 20 && distinct([at(p.stock, 5), at(p.stock, 4), onHand]) ? { gross, onHand, lot, p, n } : null;
    });
    if (!got) return null;
    const { gross, onHand, lot, p, n } = got;
    const answer = at(p.stock, 5);
    return {
      text: `${w.firm} buys ${w.part} only in lots of ${count(lot)}. A lot comes in at the start of each week in which the stock would not cover the need. ${count(onHand)} are in stock now. How many are in stock at the **end of week 6**?`,
      tables: [weekTable(weeks(6), [[`${cap1(w.part)} needed`, gross]])],
      hints: ['Go week by week. Does the stock of last week cover the need?'],
      working: gross.map((g, i) => ({ title: `Week ${i + 1}`, text: `${count(i === 0 ? onHand : at(p.stock, i - 1))}${at(p.receipts, i) > 0 ? ` + ${count(lot)}` : ''} − ${count(g)} = ${count(at(p.stock, i))}` })),
      explanation: `${n === 2 ? 'Two' : n === 3 ? 'Three' : count(n)} lots come in. Whole lots leave some stock at the end: ${count(answer)} units.`,
      answer,
      errors: [
        err(answer + lot, 'Let one lot too many come in.', 'A lot comes only when the stock would fall short.', true),
        err(at(p.stock, 4), 'Stopped at the end of week 5.', 'Week 6 changes the stock once more.'),
        err(n * lot - (sum(gross) - onHand) + onHand, 'Counted the opening stock twice.', 'It is there once, at the start.'),
        err(n * lot - answer, 'Took the stock from the units bought.', 'Stock at the end = opening stock + lots − all needs.'),
        err(lot - at(gross, 5), 'Looked at week 6 only.', 'The stock from the weeks before belongs to it.'),
        err(lot - answer, 'Took what is missing for a full lot.', 'The question asks for the units that are there.'),
      ],
    };
  },
  check: (q) => {
    // The whole need, less the stock, rounded up to full lots.
    const lot = grab(q, /in lots of ([\d,]+)/);
    const short = sum(column(q)) - grab(q, /\. ([\d,]+) are in stock/);
    return Math.ceil(short / lot) * lot - short;
  },
});

const lots = computedTextTemplate({
  id: 'T06.lot-for-lot-or-one-lot',
  conceptId: 'c6',
  difficulty: 'complex',
  build(rng) {
    const w = pickMakerOf(rng);
    const gross = weeks(4).map(() => 10 * rng.int(5, 20));
    const [setUp, hold] = [100 * rng.int(6, 30), rng.int(2, 9)];
    const all = sum(gross);
    const [each, single] = [lotCost(gross, gross, setUp, hold), lotCost(gross, [all, 0, 0, 0], setUp, hold)];
    const say = (l: number, s: number) => (l < s ? `Lot for lot, by ${rupees(s - l)}` : `One lot, by ${rupees(l - s)}`);
    if (Math.abs(each.total - single.total) < 300) return null;
    const right = say(each.total, single.total);
    const slips = [say(each.total, setUp + (all - at(gross, 0)) * hold), say(single.total, each.total), say(each.total, single.held * hold), say(each.total, setUp + (all * 4 * hold) / 2)];
    const texts = slips.filter((x, i) => x !== right && slips.indexOf(x) === i);
    if (texts.length < 3 || at(texts, 0) !== slips[0]) return null;
    const why: Record<string, readonly [string, string]> = {
      [at(slips, 3)]: ['Took half the lot as the average stock.', 'The stock at the end of each week is asked for, and it depends on the needs.'],
      [at(slips, 2)]: ['Left out the set-up of the single lot.', 'Even one lot has to be set up.'],
      [at(slips, 1)]: ['Mixed up the two totals.', 'The way with the lower total is the better one.'],
      [at(slips, 0)]: ['Charged each unit for one week only.', 'Units for week 4 wait for three weeks.'],
    };
    const stocks = [1, 2, 3].map((i) => sum(gross.slice(i)));
    return {
      text: `${w.firm} makes ${w.part} itself. Each lot costs ${rupees(setUp)} to set up. Holding a unit costs ${rupees(hold)} a week. The needs of four weeks can be met lot for lot, with a lot in each week, or with **one lot** in week 1. Which way is cheaper, and by how much?`,
      tables: [weekTable(weeks(4), [[`${cap1(w.part)} needed`, gross]])],
      conventions: ['Holding cost is reckoned on the stock at the end of each week. A lot can be used at the start of the week in which it comes in.'],
      hints: ['How much stock is there at the end of each week, if all is made at once?'],
      working: [
        { title: 'Lot for lot', text: `4 × ${rupees(setUp)} = ${rupees(each.total)}` },
        { title: 'One lot: stock', text: `${stocks.map(count).join(' + ')} + 0 = ${count(single.held)}` },
        { title: 'One lot: cost', text: `${rupees(setUp)} + ${count(single.held)} × ${rupees(hold)} = ${rupees(single.total)}` },
      ],
      explanation: `One lot saves three set-ups, or ${rupees(3 * setUp)}, but costs ${rupees(single.held * hold)} for holding stock.`,
      correct: right,
      errors: texts.slice(0, 3).map((t, i) => err(t, why[t]?.[0] as string, why[t]?.[1] as string, i === 0 ? true : undefined)),
    };
  },
  check: (q) => {
    const [setUp, hold] = amounts(q) as [number, number];
    // Three set-ups saved, against one, two and three weeks of waiting.
    const d = 3 * setUp - column(q).reduce((t, g, i) => t + g * i, 0) * hold;
    return d > 0 ? `One lot, by ${rupees(d)}` : `Lot for lot, by ${rupees(-d)}`;
  },
});

// ---------------------------------------------------------------- c7: is there room for the plan?

const load = figureTemplate({
  id: 'T06.load-on-a-machine',
  conceptId: 'c7',
  difficulty: 'medium',
  format: UNITS,
  build(rng) {
    const w = pickMakerOf(rng);
    const got = drawUntil(() => {
      const units = [0, 1, 2].map(() => 20 * rng.int(6, 30));
      const minutes = [0, 1, 2].map(() => 3 * rng.int(1, 5));
      const setUps = [0, 1, 2].map(() => rng.int(2, 6));
      const hours = units.map((u, i) => (u * at(minutes, i)) / 60);
      const room = 8 * rng.int(6, 14);
      const answer = sum(hours) + sum(setUps) - room;
      return hours.every((h) => whole(h)) && distinct(units) && distinct(minutes) && answer >= 10 && answer <= room * 0.7 ? { units, minutes, setUps, hours, room, answer } : null;
    });
    if (!got) return null;
    const { units, minutes, setUps, hours, room, answer } = got;
    return {
      text: `The material plan of ${w.firm} releases three orders for week 12, all to be worked on the same press. The press has ${room} hours in the week. How many **hours are missing**?`,
      tables: [table(['Order', 'Units', 'Minutes a unit', 'Set-up (hours)'], [w.sub, w.part, w.small].map((x, i) => [cap1(x), count(at(units, i)), String(at(minutes, i)), String(at(setUps, i))]))],
      hints: ['Turn units and minutes into hours, and do not forget the set-ups.'],
      working: [
        { title: 'Work', text: `${units.map((u, i) => `${count(u)} × ${at(minutes, i)}`).join(' + ')} = ${count(sum(hours) * 60)} minutes = ${count(sum(hours))} hours` },
        { title: 'Set-ups', text: `${setUps.join(' + ')} = ${sum(setUps)} hours` },
        { title: 'Missing', text: `${count(sum(hours))} + ${sum(setUps)} − ${room} = ${count(answer)} hours` },
      ],
      explanation: `The material plan alone does not see that the press is overloaded. Checking capacity shows it: ${count(answer)} hours have to be moved, worked in overtime or given away.`,
      answer,
      errors: [
        err(sum(hours) - room, 'Left out the set-ups.', `They take ${sum(setUps)} hours of the same press.`, true),
        err(sum(hours) + sum(setUps), 'Gave the whole load.', `The press has ${room} hours of its own.`),
        err(sum(setUps), 'Gave the set-ups only.', 'Work and set-ups count together.'),
        err(Math.abs(sum(hours) - sum(setUps) - room), 'Took the set-ups off.', 'They need the press as well.'),
        err(sum(hours), 'Gave the hours of work.', `Set-ups are added, and the ${room} hours of the press taken off.`),
      ].filter((e) => (e.value as number) > 0),
    };
  },
  check: (q) => {
    const [u, m, s] = [column(q, 1), column(q, 2), column(q, 3)];
    return u.reduce((t, x, i) => t + x / (60 / at(m, i)) + at(s, i), 0) - grab(q, /has (\d+) hours/);
  },
});

export const figureTemplates: Template[] = [parts, enoughFor, net, releaseWeek, bothDemands, throughLevels, fromParent, released, firstShort, load, usedTwice, longest, fixedLots, lots].map(twoMarks);
