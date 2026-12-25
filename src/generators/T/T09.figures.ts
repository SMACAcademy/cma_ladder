/** T09 figure templates: the cost of a unit at a volume, crossing points between processes, make or buy, how far demand may fall, uncertain demand, and time lost by changes. */
import type { McqQuestion } from '@/content/types';
import { table } from '@/content/rich';
import { sameCost, siteCost } from '@/engine/operations/location';
import { averageCost, cheapestAt, roomToFall, unitCost } from '@/engine/operations/process';
import type { Template } from '../api';
import { COUNT, PERCENT, RUPEES, count, err, figureTemplate, grab, pickFirm, rupees } from '../C/costing.shared';
import { plain, twoMarks, whole } from './T11.shared';

const rows = (q: McqQuestion) => q.prompt.tables?.[0]?.rows ?? [];
const num = (s: string | undefined) => Number((s ?? '').replace(/[^\d.]/g, ''));
export const PRODUCTS = ['steel cups', 'toy cars', 'wall hooks', 'pen stands', 'door bells', 'lunch boxes', 'hair clips', 'photo frames'] as const;
const YEARLY = 'The fixed costs are for a year.';

const oneUnit = figureTemplate({
  id: 'T09.cost-of-a-unit',
  conceptId: 'c5',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const volume = rng.step(8000, 40_000, 1000);
    const [each, variable] = [rng.int(8, 40), rng.int(12, 60)];
    const share = rng.pick([40, 50, 60, 80]);
    const capacity = (volume * 100) / share;
    const way = { fixed: volume * each, variable };
    if (!whole(capacity)) return null;
    return {
      text: `A process for ${rng.pick(PRODUCTS)} at ${pickFirm(rng)} has fixed costs of ${rupees(way.fixed)} a year and costs ${rupees(variable)} for each unit on top. It could make ${count(capacity)} units a year, but only ${count(volume)} will be needed. What does **one unit** cost next year?`,
      hints: ['How many units share the fixed cost?'],
      working: [
        { title: 'Fixed cost of a unit', text: `${rupees(way.fixed)} ÷ ${count(volume)} = ${rupees(each)}` },
        { title: 'One unit', text: `${rupees(each)} + ${rupees(variable)} = ${rupees(each + variable)}` },
      ],
      explanation: `Only the ${count(volume)} units that are made can bear the fixed cost: ${rupees(each)} each. With ${rupees(variable)} on top, a unit costs ${rupees(each + variable)}.`,
      answer: unitCost(way, volume),
      errors: [
        err(unitCost(way, capacity), 'Shared the fixed cost over the full capacity.', `Units that are not made cannot bear any cost. Only ${count(volume)} are made.`, true),
        err(variable, 'Left out the fixed cost.', 'The process has to be paid for by the units that it makes.'),
        err(each, 'Took the fixed cost only.', `Each unit causes ${rupees(variable)} on top.`),
        err(each + (variable * share) / 100, 'Took only a part of the cost for each unit.', `Each unit that is made costs the full ${rupees(variable)} on top.`),
        err((each * 100) / share + variable, 'Shared the fixed cost over too few units.', `All ${count(volume)} units that are needed share it.`),
      ],
    };
  },
  check: (q) => (grab(q, /fixed costs of ₹ ([\d,]+)/) + grab(q, /only ([\d,]+) will/) * grab(q, /costs ₹ ([\d,]+) for each/)) / grab(q, /only ([\d,]+) will/),
});

const equal = figureTemplate({
  id: 'T09.volume-of-equal-cost',
  conceptId: 'c5',
  difficulty: 'medium',
  format: COUNT,
  build(rng) {
    const rate = rng.pick([120, 150, 180, 240]);
    const [slow, fast] = [rng.pick([6, 8, 9, 10, 12]), rng.pick([1, 2, 3, 4])];
    const [m1, m2] = [rng.int(20, 60), 0];
    const extra = rng.int(m2, 4);
    const hand = { fixed: rng.step(40_000, 200_000, 10_000), variable: m1 + (slow * rate) / 60 };
    const line = { fixed: 0, variable: m1 + extra + (fast * rate) / 60 };
    const volume = rng.step(10_000, 60_000, 1000);
    line.fixed = hand.fixed + volume * (hand.variable - line.variable);
    const gain = hand.variable - line.variable;
    if (![hand.variable, line.variable].every(whole) || gain < 5 || line.fixed > 2_500_000) return null;
    return {
      text: `${pickFirm(rng)} can make ${rng.pick(PRODUCTS)} by hand or on an automatic line. The table shows both ways. Labour costs ${rupees(rate)} an hour. At how many units a year do both ways **cost the same**?`,
      tables: [table(['Item', 'By hand', 'Automatic line'], [['Fixed cost a year', rupees(hand.fixed), rupees(line.fixed)], ['Material a unit', rupees(m1), rupees(m1 + extra)], ['Labour a unit (minutes)', String(slow), String(fast)]])],
      hints: ['What does a unit cost on top of the fixed cost, by each way?'],
      working: [
        { title: 'Each unit by hand', text: `${rupees(m1)} + ${slow} ÷ 60 × ${rupees(rate)} = ${rupees(hand.variable)}` },
        { title: 'Each unit on the line', text: `${rupees(m1 + extra)} + ${fast} ÷ 60 × ${rupees(rate)} = ${rupees(line.variable)}` },
        { title: 'Equal cost', text: `(${rupees(line.fixed)} − ${rupees(hand.fixed)}) ÷ (${rupees(hand.variable)} − ${rupees(line.variable)}) = ${count(volume)}` },
      ],
      explanation: `The line costs ${rupees(line.fixed - hand.fixed)} more a year and saves ${rupees(gain)} a unit. At ${count(volume)} units, the saving has paid for it. Above this volume the line is cheaper.`,
      answer: sameCost(hand, line),
      errors: [
        err(line.fixed / gain, 'Divided the whole fixed cost of the line.', `Work by hand has a fixed cost of ${rupees(hand.fixed)} too. Only the difference counts.`, true),
        err((line.fixed - hand.fixed) / line.variable, 'Divided by the cost of a unit on the line.', `What pays for the line is the saving of ${rupees(gain)} a unit.`),
        err((line.fixed + hand.fixed) / gain, 'Added the fixed costs.', 'The firm chooses one of the two ways. The extra fixed cost is the difference.'),
        err((line.fixed - hand.fixed) / (((slow - fast) * rate) / 60 + 2 * extra), 'Put the dearer material on the wrong side.', 'It makes the saving of the line smaller, not larger.'),
        err((line.fixed - hand.fixed) / ((slow * rate) / 60), 'Took all the labour by hand as saved.', `The line needs ${fast} ${fast === 1 ? 'minute' : 'minutes'} of labour as well.`),
      ],
    };
  },
  check: (q) => {
    const rate = grab(q, /Labour costs ₹ ([\d,]+)/);
    const [f, m, t] = rows(q).map((r) => [num(r[1]), num(r[2])]) as [number[], number[], number[]];
    const each = (i: number) => (m[i] ?? 0) + ((t[i] ?? 0) * rate) / 60;
    return ((f[1] ?? 0) - (f[0] ?? 0)) / (each(0) - each(1));
  },
});

const cheapest = figureTemplate({
  id: 'T09.lowest-cost-of-three',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const v = [rng.int(24, 40), rng.int(14, 22), rng.int(5, 11)] as [number, number, number];
    const f0 = rng.step(20_000, 60_000, 5000);
    const [x1, x2] = [rng.step(6000, 14_000, 500), rng.step(20_000, 36_000, 500)];
    const f1 = f0 + x1 * (v[0] - v[1]);
    const f2 = f1 + x2 * (v[1] - v[2]);
    const ways = [{ fixed: f0, variable: v[0] }, { fixed: f1, variable: v[1] }, { fixed: f2, variable: v[2] }];
    const zone = rng.int(0, 2);
    const volume = zone === 0 ? rng.step(3000, x1 - 1500, 500) : zone === 1 ? rng.step(x1 + 1500, x2 - 3000, 500) : rng.step(x2 + 3000, x2 + 16_000, 500);
    const best = cheapestAt(ways, volume);
    const costs = ways.map((w) => siteCost(w, volume));
    const names = ['Job shop', 'Batches', 'Line'] as const;
    if (volume < 3000) return null;
    const answer = costs[best] as number;
    const others = [0, 1, 2].filter((i) => i !== best);
    const lowestUnit = 2;
    return {
      text: `${pickFirm(rng)} expects to sell ${count(volume)} ${rng.pick(PRODUCTS)} next year. The table shows three ways of making them. What is the **lowest total cost** of the year?`,
      tables: [table(['Way', 'Fixed cost a year', 'Cost for each unit'], names.map((n, i) => [n, rupees(ways[i]?.fixed ?? 0), rupees(ways[i]?.variable ?? 0)]))],
      hints: ['Work out the total cost of all three at this volume.'],
      working: names.map((n, i) => ({ title: n, text: `${rupees(ways[i]?.fixed ?? 0)} + ${count(volume)} × ${rupees(ways[i]?.variable ?? 0)} = ${rupees(costs[i] as number)}` })),
      explanation: `At ${count(volume)} units, “${names[best]}” costs least: ${rupees(answer)}. ${best === 2 ? 'The volume is large enough to bear the high fixed cost.' : best === 0 ? 'The volume is too small for the higher fixed costs.' : 'The volume lies between the two crossing points.'}`,
      answer,
      errors: [
        ...others.map((i) => err(costs[i] as number, `Chose “${names[i]}”.`, i === lowestUnit ? 'Its cost for each unit is the lowest, but the fixed cost is spread over too few units here.' : i === 0 ? 'Its fixed cost is the lowest, but at this volume the units cost too much.' : 'Another way costs less at this volume.', i === (best === 2 ? 0 : 2) ? true : undefined)),
        err(volume * (ways[best]?.variable ?? 0), 'Left out the fixed cost.', 'It is a cost of the year as well.'),
        err((ways[best]?.fixed ?? 0) + volume * (ways[best === 0 ? 1 : best - 1]?.variable ?? 0), 'Mixed the figures of two ways.', 'Fixed cost and cost for each unit must come from the same line of the table.'),
        err(costs.reduce((a, b) => a + b, 0) / 3, 'Took the average of the three.', 'The firm uses one way, and chooses the cheapest.'),
      ],
    };
  },
  check: (q) => Math.min(...rows(q).map((r) => num(r[1]) + grab(q, /sell ([\d,]+) /) * num(r[2]))),
});

const makeOrBuy = figureTemplate({
  id: 'T09.when-making-pays',
  conceptId: 'c6',
  difficulty: 'complex',
  format: COUNT,
  build(rng) {
    const [price, material, labour] = [rng.int(30, 70), rng.int(8, 20), rng.int(5, 15)];
    const gain = price - material - labour;
    const volume = rng.step(8000, 30_000, 1000);
    const machine = gain * volume;
    const shared = rng.step(60_000, 240_000, 10_000);
    if (gain < 5 || !whole(shared / gain)) return null;
    return {
      text: `${pickFirm(rng)} buys the clasps for its ${rng.pick(PRODUCTS)} at ${rupees(price)} each. It could make them itself. Material would cost ${rupees(material)} and labour ${rupees(labour)} a clasp. A machine would be rented for ${rupees(machine)} a year. ${rupees(shared)} of the rent of the building, which is paid anyway, would be charged to the clasps. Above how many clasps a year does making **pay**?`,
      conventions: ['The space would otherwise stand empty.'],
      hints: ['Which costs change if the firm makes the clasps?'],
      working: [
        { title: 'Saved by each clasp', text: `${rupees(price)} − ${rupees(material)} − ${rupees(labour)} = ${rupees(gain)}` },
        { title: 'Extra cost of a year', text: `${rupees(machine)} for the machine. The rent of the building stays the same.` },
        { title: 'Clasps', text: `${rupees(machine)} ÷ ${rupees(gain)} = ${count(volume)}` },
      ],
      explanation: `Each own clasp saves ${rupees(gain)}. The machine costs ${rupees(machine)} more a year, so making pays above ${count(volume)} clasps. At exactly this number, both ways cost the same. The rent of the building is paid in both cases.`,
      answer: volume,
      errors: [
        err((machine + shared) / gain, 'Counted the rent of the building as an extra cost.', 'It is paid anyway. Charging it to the clasps does not change what the firm pays.', true),
        err(machine / price, 'Divided by the price of a bought clasp.', `An own clasp still costs ${rupees(material + labour)} for material and labour.`),
        err(machine / (price - material), 'Left out the labour.', `Each own clasp needs labour for ${rupees(labour)}.`),
        err((machine - shared) / gain, 'Took the rent of the building off.', 'The firm does not save it by making the clasps.'),
        err(machine / labour, 'Divided by the labour of a clasp.', `A clasp saves its price of ${rupees(price)}, less material and labour.`),
        err((machine + shared) / (gain - Math.min(3, gain - 2)), 'Counted the rent of the building twice.', 'It is paid anyway, so it belongs neither to the year nor to a clasp.'),
        err(machine / (material + labour), 'Divided by the cost of an own clasp.', 'What pays for the machine is the saving against the price of a bought one.'),
      ],
    };
  },
  check: (q) => grab(q, /rented for ₹ ([\d,]+)/) / (grab(q, /at ₹ ([\d,]+) each/) - grab(q, /Material would cost ₹ ([\d,]+)/) - grab(q, /labour ₹ ([\d,]+) a clasp/)),
});

const room = figureTemplate({
  id: 'T09.how-far-may-demand-fall',
  conceptId: 'c6',
  difficulty: 'complex',
  format: PERCENT,
  build(rng) {
    const volume = rng.step(20_000, 60_000, 5000);
    const fall = rng.pick([10, 15, 20, 24, 25, 30, 36, 40]);
    const [slow, fast] = [rng.int(18, 40), rng.int(6, 14)];
    const cross = volume * (1 - fall / 100);
    const base = rng.int(2, Math.max(3, Math.floor((0.7 * (volume - cross) * (slow - fast)) / 10_000))) * 10_000;
    const [simple, dear] = [{ fixed: base, variable: slow }, { fixed: base + cross * (slow - fast), variable: fast }];
    if (!whole(cross) || base >= 0.8 * (volume - cross) * (slow - fast)) return null;
    return {
      text: `${pickFirm(rng)} wants to change from batches to a line. In batches, fixed costs are ${rupees(simple.fixed)} a year, and each unit costs ${rupees(slow)} on top. On the line, these figures are ${rupees(dear.fixed)} and ${rupees(fast)}. A demand of ${count(volume)} units a year is expected. By what percentage may demand **fall below** this figure before the line loses its advantage?`,
      conventions: [YEARLY],
      hints: ['At what volume do both ways cost the same?', 'How far is this from the expected demand?'],
      working: [
        { title: 'Equal cost', text: `(${rupees(dear.fixed)} − ${rupees(simple.fixed)}) ÷ (${rupees(slow)} − ${rupees(fast)}) = ${count(cross)} units` },
        { title: 'Distance', text: `${count(volume)} − ${count(cross)} = ${count(volume - cross)} units` },
        { title: 'In per cent', text: `${count(volume - cross)} ÷ ${count(volume)} = ${plain(fall)}%` },
      ],
      explanation: `Both ways cost the same at ${count(cross)} units. That is ${plain(fall)}% below the expected demand. ${fall <= 15 ? 'The room is small, so the forecast should be looked at closely.' : 'Demand would have to fall quite far before the change was a mistake.'}`,
      answer: roomToFall(dear, simple, volume),
      errors: [
        err((100 * (volume - cross)) / cross, 'Divided by the volume of equal cost.', 'The fall is measured from the expected demand.', true),
        err((100 * cross) / volume, 'Found what is left, not the fall.', `At ${plain((100 * cross) / volume)}% of the expected demand, both ways cost the same.`),
        err((100 * (volume - dear.fixed / (slow - fast))) / volume, 'Divided the whole fixed cost of the line.', `Batches have fixed costs of ${rupees(simple.fixed)} as well. Only the difference counts.`),
        err((100 * (volume - cross)) / (volume + cross), 'Divided by the sum of both volumes.', `The fall is measured from the ${count(volume)} units that are expected.`),
      ],
    };
  },
  check: (q) => {
    const volume = grab(q, /demand of ([\d,]+) units/);
    const [f1, v1, f2, v2] = [grab(q, /fixed costs are ₹ ([\d,]+)/), grab(q, /each unit costs ₹ ([\d,]+)/), grab(q, /figures are ₹ ([\d,]+)/), grab(q, /figures are ₹ [\d,]+ and ₹ ([\d,]+)/)];
    // The advantage at the expected demand, eaten up by each unit that is missing.
    const advantage = f1 + v1 * volume - f2 - v2 * volume;
    return (100 * advantage) / (v1 - v2) / volume;
  },
});

const uncertain = figureTemplate({
  id: 'T09.two-possible-demands',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [low, high] = [rng.step(5000, 14_000, 1000), rng.step(26_000, 50_000, 2000)];
    const chance = rng.pick([30, 40, 50, 60, 70]);
    const [slow, fast] = [rng.int(20, 45), rng.int(6, 15)];
    const base = rng.step(50_000, 150_000, 10_000);
    const gap = rng.step(200_000, 700_000, 10_000);
    const [simple, dear] = [{ fixed: base, variable: slow }, { fixed: base + gap, variable: fast }];
    const demands = [{ volume: low, chance }, { volume: high, chance: 100 - chance }];
    const [a, b] = [averageCost(simple, demands), averageCost(dear, demands)];
    const diff = Math.abs(a - b);
    const line = b < a;
    const at = (v: number) => siteCost(simple, v) - siteCost(dear, v);
    if (diff < 20_000 || !whole(diff) || at(low) >= 0 || at(high) <= 0) return null;
    const name = line ? 'the line' : 'the job shop';
    const mean = (low * chance + high * (100 - chance)) / 100;
    return {
      text: `For a new product, ${pickFirm(rng)} expects ${count(low)} units a year with a chance of ${chance}%, and ${count(high)} with a chance of ${100 - chance}%. A job shop has fixed costs of ${rupees(simple.fixed)} and costs ${rupees(slow)} for each unit. A line has ${rupees(dear.fixed)} and ${rupees(fast)}. The choice has to be made now. By how much is the **expected cost** of the better way lower?`,
      conventions: [YEARLY, 'Expected cost: each cost × its chance, added up.'],
      hints: ['Find the cost of both ways for both demands, or work with the expected demand.'],
      working: [
        { title: 'Expected demand', text: `${count(low)} × ${chance}% + ${count(high)} × ${100 - chance}% = ${count(mean)} units` },
        { title: 'Job shop', text: `${rupees(simple.fixed)} + ${count(mean)} × ${rupees(slow)} = ${rupees(a)}` },
        { title: 'Line', text: `${rupees(dear.fixed)} + ${count(mean)} × ${rupees(fast)} = ${rupees(b)}` },
        { title: 'Difference', text: `${rupees(Math.max(a, b))} − ${rupees(Math.min(a, b))} = ${rupees(diff)}` },
      ],
      explanation: `The expected cost of ${name} is lower by ${rupees(diff)}. But ${line ? `with only ${count(low)} units, the line would cost ${rupees(-at(low))} more` : `with ${count(high)} units, the line would have cost ${rupees(at(high))} less`}. The manager should know this too.`,
      answer: diff,
      errors: [
        err(Math.abs(at((low + high) / 2)), 'Gave both demands the same weight.', `The chances are ${chance}% and ${100 - chance}%.`, chance !== 50 ? true : undefined),
        err(Math.abs(at(chance >= 50 ? low : high)), 'Looked at the more likely demand only.', 'The other one may come too, and its cost counts with its chance.', chance === 50 ? true : undefined),
        err(Math.abs(at((high * chance + low * (100 - chance)) / 100)), 'Exchanged the chances.', `${count(low)} units have the chance of ${chance}%.`),
        err(Math.abs(at(low)) + Math.abs(at(high)), 'Added the two differences.', 'Only one of the demands will come, and in one case the line is dearer.'),
        err(Math.abs(mean * (slow - fast)), 'Left out the fixed costs.', `The line costs ${rupees(gap)} more a year before the first unit is made.`),
      ],
    };
  },
  check: (q) => {
    const [low, p, high] = [grab(q, /expects ([\d,]+) units/), grab(q, /chance of (\d+)%, and/) / 100, grab(q, /, and ([\d,]+) with/)];
    const [f1, v1, f2, v2] = [grab(q, /job shop has fixed costs of ₹ ([\d,]+)/), grab(q, /and costs ₹ ([\d,]+) for/), grab(q, /line has ₹ ([\d,]+)/), grab(q, /line has ₹ [\d,]+ and ₹ ([\d,]+)/)];
    const cost = (f: number, v: number) => p * (f + v * low) + (1 - p) * (f + v * high);
    return Math.round(Math.abs(cost(f1, v1) - cost(f2, v2)) * 100) / 100;
  },
});

const changes = figureTemplate({
  id: 'T09.time-lost-by-changes',
  conceptId: 'c7',
  difficulty: 'medium',
  format: PERCENT,
  build(rng) {
    const [hours, change] = [rng.pick([160, 200, 240, 400]), rng.pick([1, 1.5, 2, 2.5, 3, 4])];
    const [kinds, lots] = [rng.int(4, 12), rng.pick([2, 3, 4])];
    const before = rng.int(1, 3);
    const lost = kinds * lots * change;
    const share = (100 * lost) / hours;
    if (share < 6 || share > 48 || !whole(share * 100)) return null;
    return {
      text: `A line of ${pickFirm(rng)} was built for ${before === 1 ? 'one kind' : `${before} kinds`} of ${rng.pick(PRODUCTS)}. Now it makes ${kinds} kinds, each in ${lots} lots a month. Before each lot, the line stands still for ${plain(change)} ${change === 1 ? 'hour' : 'hours'} to be changed over. It has ${hours} hours a month. What percentage of them is **lost by changes**?`,
      hints: ['How many lots are there in a month?'],
      working: [
        { title: 'Lots', text: `${kinds} × ${lots} = ${kinds * lots}` },
        { title: 'Hours lost', text: `${kinds * lots} × ${plain(change)} = ${plain(lost)}` },
        { title: 'Share', text: `${plain(lost)} ÷ ${hours} = ${plain(share)}%` },
      ],
      explanation: `${plain(share)}% of the time goes into changes. More variety does not suit a line, unless changes become much shorter or kinds share a set-up.`,
      answer: share,
      errors: [
        err((100 * kinds * change) / hours, 'Counted one change for each kind.', `Each kind is made in ${lots} lots, and each lot needs a change.`, true),
        err((100 * lost) / (hours - lost), 'Divided by the hours that are left.', 'The share is taken of all hours of the month.'),
        err((100 * (kinds * lots * change + kinds * change)) / hours, 'Counted one change too many for each kind.', `There are ${kinds * lots} lots, and one change before each.`),
        err((100 * (hours - lost)) / hours, 'Found the time that is left for making goods.', 'The question asks for the time that is lost.'),
        err((100 * (kinds + lots) * change) / hours, 'Added kinds and lots.', `${kinds} kinds in ${lots} lots each are ${kinds * lots} lots.`),
      ],
    };
  },
  check: (q) => (grab(q, /makes (\d+) kinds/) * grab(q, /in (\d+) lots/) * grab(q, /still for ([\d.]+)/)) / (grab(q, /has (\d+) hours/) / 100),
});

export const figureTemplates: Template[] = [oneUnit, equal, cheapest, makeOrBuy, room, uncertain, changes].map((t) => twoMarks(t));
