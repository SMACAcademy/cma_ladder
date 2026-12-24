/**
 * K21 figure templates: resources led into pools, capacity that is paid for but not used, orders that need more work than there is
 * room for, work that adds no value, the cost behind one cause, and a change of mix or batch size.
 */
import { table } from '@/content/rich';
import { isWhole } from '@/engine/math/money';
import type { Template } from '../api';
import { COUNT, PERCENT, RUPEES, amounts, cell, computedTextTemplate, count, err, figureTemplate, grab, percents, readNumber, rupees, sum, val } from '../C/costing.shared';
import { at, changeErrors, keyed, pct, pickFirm, riseFall, twoMarks, whole } from './K21.shared';

const FIXED = 'The cost of the activity is fixed for the year: it is paid for people and equipment, whether they are busy or not.';

// ---------------------------------------------------------------- two stages (c1)

const threeResources = figureTemplate({
  id: 'K21.pool-fed-by-three-resources',
  conceptId: 'c1',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const [a, b] = [rng.step(20, 45, 5), rng.step(20, 40, 5)];
    const pay = rng.step(600_000, 2_400_000, 100_000);
    const metres = [rng.step(100, 500, 50), rng.step(100, 500, 50), rng.step(100, 500, 50)];
    const rentRate = rng.step(400, 900, 50);
    const units = [rng.step(2000, 9000, 500), rng.step(500, 3000, 500), rng.step(500, 3000, 500)];
    const power = rng.int(7, 12);
    const all = [(pay * a) / 100, at(metres, 0) * rentRate, at(units, 0) * power];
    const n = rng.pick([80, 100, 120, 125, 150, 160, 200, 240, 250, 300]);
    const answer = sum(all) / n;
    const total = pay + sum(metres) * rentRate + sum(units) * power;
    if (!isWhole(answer) || 100 - a - b < 15) return null;
    return {
      text: `${pickFirm(rng)} leads three resources into its activities, each by its own driver. What is the cost driver rate for **one set-up**, if there are ${count(n)} set-ups a year?`,
      tables: [
        table(['Resource', 'Cost for the year', 'Set-ups', 'Purchasing', 'Inspection'], [
          ['Pay, by working time', rupees(pay), `${a}%`, `${b}%`, `${100 - a - b}%`],
          ['Rent, by floor space', rupees(sum(metres) * rentRate), ...metres.map((m) => `${count(m)} sq. m`)],
          ['Power, by meter', rupees(sum(units) * power), ...units.map((u) => `${count(u)} kWh`)],
        ]),
      ],
      hints: ['How much of each resource do the set-ups use?', 'Add the three shares before you divide.'],
      working: [
        { title: 'Pay', text: `${a}% of ${rupees(pay)} = ${rupees(at(all, 0))}` },
        { title: 'Rent', text: `${rupees(sum(metres) * rentRate)} × ${count(at(metres, 0))} ÷ ${count(sum(metres))} = ${rupees(at(all, 1))}` },
        { title: 'Power', text: `${rupees(sum(units) * power)} × ${count(at(units, 0))} ÷ ${count(sum(units))} = ${rupees(at(all, 2))}` },
        { title: 'Rate', text: `${rupees(sum(all))} ÷ ${count(n)} = ${rupees(answer)} a set-up` },
      ],
      explanation: `Set-ups take ${rupees(sum(all))} of the three resources, so one of them costs ${rupees(answer)}. Resource drivers fill the pool, and the activity driver, here the number of set-ups, empties it.`,
      answer,
      errors: keyed(rng, [
        err((total * a) / 100 / n, 'Used the share of working time for all three resources.', 'Rent follows floor space and power follows the meter.'),
        err(total / 3 / n, 'Shared all cost equally among the three activities.', 'Each activity takes its own part of each resource.'),
        err((at(all, 0) + at(all, 1)) / n, 'Left out the power.', 'All three resources feed the pool.'),
        err(at(all, 0) / n, 'Took the pay only.', 'Rent and power belong to the pool as well.'),
        err((at(all, 0) + (sum(metres) * rentRate + sum(units) * power) / 3) / n, 'Shared rent and power equally.', 'The table gives a driver for each of them.'),
      ], 3),
    };
  },
  check: (q) => {
    const [pay, rent, power] = ['Pay, by working time', 'Rent, by floor space', 'Power, by meter'].map((l) => [1, 2, 3, 4].map((c) => val(q, l, c)));
    const part = (r: number[] | undefined) => (r![0]! * r![1]!) / (r![1]! + r![2]! + r![3]!);
    return (part(pay) + part(rent) + part(power)) / grab(q, /there are (\d+) set-ups/);
  },
});

// ---------------------------------------------------------------- capacity (c2)

const DESKS = [
  { office: 'the test room', work: 'tests', one: 'test' }, { office: 'the design office', work: 'drawings', one: 'drawing' },
  { office: 'the claims desk', work: 'claims', one: 'claim' }, { office: 'the service van team', work: 'visits', one: 'visit' },
  { office: 'the goods inward section', work: 'receipts', one: 'receipt' }, { office: 'the crane crew', work: 'lifts', one: 'lift' },
] as const;

const hiddenIdle = figureTemplate({
  id: 'K21.idle-cost-hidden-in-a-charge',
  conceptId: 'c2',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const d = rng.pick(DESKS);
    const practical = rng.step(1000, 5000, 200);
    const used = Math.round((practical * rng.pick([50, 60, 64, 75, 80])) / 100);
    const rate = rng.step(120, 900, 20);
    const cost = rate * practical;
    const own = rng.step(60, Math.floor(used / 3), 20);
    const high = cost / used;
    const answer = own * (high - rate);
    if (!whole(high, answer) || own >= used) return null;
    return {
      text: `At ${pickFirm(rng)}, ${d.office} costs ${rupees(cost)} a year and could do ${count(practical)} ${d.work}. This year it does ${count(used)}. The books divide the whole cost by the ${d.work} **done**. The new Model Z causes ${count(own)} of them. How much cost of **unused capacity** is hidden in the charge to Model Z?`,
      conventions: [FIXED, `The figure of ${count(practical)} is the practical capacity.`],
      hints: ['What should one of them cost, if the idle part is kept out?', 'Compare the two rates for the work of Model Z.'],
      working: [
        { title: 'Rate in the books', text: `${rupees(cost)} ÷ ${count(used)} = ${rupees(high)}` },
        { title: 'Rate on practical capacity', text: `${rupees(cost)} ÷ ${count(practical)} = ${rupees(rate)}` },
        { title: 'Hidden idle cost', text: `${count(own)} × (${rupees(high)} − ${rupees(rate)}) = ${rupees(answer)}` },
      ],
      explanation: `Model Z used ${count(own)} ${d.work}, worth ${count(own)} × ${rupees(rate)} = ${rupees(own * rate)}. The books charge it ${rupees(own * high)}. The other ${rupees(answer)} pays for time in which nobody worked, and Model Z did not cause that.`,
      answer,
      errors: keyed(rng, [
        err(own * rate, `Gave the cost of the ${d.work} that Model Z used.`, 'This is the fair charge. The question asks for what was added to it.'),
        err(own * high, 'Gave the whole charge in the books.', 'A part of it pays for work that Model Z really caused.'),
        err((practical - used) * rate, 'Gave the cost of all unused capacity.', 'Only a part of it was loaded on Model Z.'),
        err((own / practical) * (practical - used) * rate, 'Shared out the idle cost over the practical capacity.', `The books spread it over the ${d.work} that were done.`),
      ], 2),
    };
  },
  check: (q) => {
    const cost = amounts(q)[0] ?? NaN;
    return grab(q, /causes ([\d,]+) of them/) * (cost / grab(q, /it does ([\d,]+)\./) - cost / grab(q, /could do ([\d,]+) /));
  },
});

const roomLeft = figureTemplate({
  id: 'K21.orders-the-desk-can-still-take',
  conceptId: 'c2',
  difficulty: 'medium',
  format: COUNT,
  build(rng) {
    const [staff, hours, share] = [rng.int(3, 8), rng.pick([160, 170, 180]), rng.pick([80, 85])];
    const time = (staff * hours * 60 * share) / 100;
    const [base, more] = [rng.step(12, 30, 2), rng.step(10, 45, 5)];
    const [home, abroad] = [rng.step(400, 1600, 20), rng.step(60, 400, 10)];
    const left = time - home * base - abroad * (base + more);
    const answer = Math.floor(left / (base + more));
    if (!isWhole(time) || answer < 30 || answer > 500 || isWhole(left / (base + more))) return null;
    const paid = staff * hours * 60;
    return {
      text: `The order desk of ${pickFirm(rng)} has ${staff} clerks. Each is paid for ${hours} hours a month. After breaks and training, ${share}% of this is time for orders. An order takes ${base} minutes, and an export order ${more} minutes more for its papers. Next month ${count(home)} home orders and ${count(abroad)} export orders are expected. How many **more export orders** can the desk take before it needs help?`,
      conventions: ['Give whole orders only.'],
      hints: ['How many minutes has the desk, and how many are planned?', 'An export order takes both parts of the time.'],
      working: [
        { title: 'Time for orders', text: `${staff} × ${hours} × 60 × ${share}% = ${count(time)} minutes` },
        { title: 'Planned', text: `${count(home)} × ${base} + ${count(abroad)} × ${base + more} = ${count(time - left)} minutes` },
        { title: 'Room left', text: `${count(left)} ÷ ${base + more} = ${answer} and a part of one` },
      ],
      explanation: `${count(left)} minutes are free, which is enough for ${answer} export orders. Up to this point a new export order costs the firm hardly anything at the desk. The next one would need overtime or another clerk.`,
      answer,
      errors: keyed(rng, [
        err(Math.floor((left * share) / 100 / (base + more)), 'Took breaks and training off a second time.', `The ${share}% are already taken into account in the minutes of the desk.`),
        err(Math.floor(left / base), 'Gave a new export order the time of a home order.', `Its papers take ${more} minutes more.`),
        err(Math.floor((paid - time + left) / (base + more)), 'Took all paid time as time for orders.', `Only ${share}% of it is left after breaks and training.`),
        err(Math.floor(left / more), 'Counted only the time for the papers.', 'The order itself has to be handled too.'),
        err(Math.floor((left + abroad * more) / (base + more)), 'Forgot the papers of the export orders that are already planned.', 'They take desk time as well.'),
        err(answer + abroad, 'Added the export orders that are already planned.', 'The question asks for those beyond the plan.'),
      ], 3),
    };
  },
  check: (q) => {
    const t = (grab(q, /has (\d+) clerks/) * grab(q, /paid for (\d+) hours/) * 60 * (percents(q)[0] ?? NaN)) / 100;
    const [base, more] = [grab(q, /order takes (\d+) minutes/), grab(q, /export order (\d+) minutes more/)];
    return Math.floor((t - grab(q, /month ([\d,]+) home/) * base) / (base + more) - grab(q, /and ([\d,]+) export orders/));
  },
});

const heldFor = figureTemplate({
  id: 'K21.charge-for-capacity-asked-for',
  conceptId: 'c2',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const d = rng.pick(DESKS);
    const [askN, askM] = [rng.step(500, 1500, 50), rng.step(800, 2500, 50)];
    const usedN = Math.round((askN * rng.pick([50, 60, 70])) / 100 / 10) * 10;
    const usedM = askM - rng.step(20, 150, 10);
    const spare = rng.step(100, 500, 50);
    const practical = askN + askM + spare;
    const rate = rng.step(150, 900, 10);
    const cost = rate * practical;
    const answer = askN * rate;
    return {
      text: `When ${d.office} of ${pickFirm(rng)} was set up, two divisions told how much work they would send: North ${count(askN)} ${d.work} a year and South ${count(askM)}. To be safe, the board provided for ${count(practical)}. This costs ${rupees(cost)} a year. North now sends ${count(usedN)} and South ${count(usedM)}. The rule is that a division answers for the capacity **it asked for**, and the board for the rest. What sum should be shown in the report of North?`,
      conventions: [FIXED, 'Rates are set on practical capacity.'],
      hints: ['What does room for one of them cost?', 'Does North answer for the work it sends or for the room it asked for?'],
      working: [
        { title: 'Rate', text: `${rupees(cost)} ÷ ${count(practical)} = ${rupees(rate)}` },
        { title: 'Work sent by North', text: `${count(usedN)} × ${rupees(rate)} = ${rupees(usedN * rate)}` },
        { title: 'Room asked for and not used', text: `${count(askN - usedN)} × ${rupees(rate)} = ${rupees((askN - usedN) * rate)}` },
        { title: 'Together', text: rupees(answer) },
      ],
      explanation: `North answers for ${count(askN)} × ${rupees(rate)} = ${rupees(answer)}. Shown in two lines, ${rupees(usedN * rate)} is for work and ${rupees((askN - usedN) * rate)} for room that stands empty at the wish of North. A division that has to answer for its forecast makes a more careful one.`,
      answer,
      errors: keyed(rng, [
        err(usedN * rate, 'Charged only the work that was sent.', 'Then nobody would answer for the room that North asked for and leaves empty.'),
        err((cost * usedN) / (usedN + usedM), 'Shared the whole cost by the work sent.', 'North would then pay for the empty room of South and of the board as well.'),
        err((askN - usedN) * rate, 'Gave the empty room only.', 'The work that North sends belongs in its report too.'),
        err((cost * askN) / (askN + askM), 'Shared the whole cost by what was asked for.', `The board added ${count(spare)} by its own choice, and answers for them.`),
        err(cost / 2, 'Split the cost equally.', 'The two divisions asked for different amounts.'),
      ], 2),
    };
  },
  check: (q) => (amounts(q)[0]! * grab(q, /North ([\d,]+) \w+ a year/)) / grab(q, /provided for ([\d,]+)/),
});

// ---------------------------------------------------------------- charged and changed (c3)

const partlyFree = figureTemplate({
  id: 'K21.least-price-with-activities-partly-free',
  conceptId: 'c3',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const units = rng.pick([200, 250, 400, 500, 800, 1000]);
    const direct = rng.step(180, 900, 10);
    const need = rng.int(12, 30);
    const free = rng.int(4, need - 4);
    const stuff = rng.step(200, 900, 100);
    const over = rng.step(1500, 5000, 100);
    const fixed = rng.step(1200, 4000, 100);
    const extra = need * stuff + (need - free) * over;
    const answer = direct + extra / units;
    if (!isWhole(answer) || extra / units < 0.05 * direct || Math.abs(need * fixed - (need - free) * over) < 0.1 * need * fixed) return null;
    const slip = (x: number) => direct + x / units;
    return {
      text: `${pickFirm(rng)} is offered a single order for ${count(units)} units. Material, piece wages and power are ${rupees(direct)} a unit. The order needs ${need} set-ups. The set-up team, paid by the month, still has time for ${free}. Each further set-up costs ${rupees(over)} in overtime. Every set-up uses up ${rupees(stuff)} of materials. The activity rate in the books is ${rupees(fixed + stuff)} a set-up, of which ${rupees(fixed)} is the monthly pay of the team. What is the **lowest price a unit** at which the order leaves the firm no worse off?`,
      conventions: ['The free time of the team has no other use, and the order does not affect other sales.'],
      hints: ['Which costs would not arise without this order?', 'The set-ups fall into two groups.'],
      working: [
        { title: 'Materials of the set-ups', text: `${need} × ${rupees(stuff)} = ${rupees(need * stuff)}` },
        { title: 'Overtime', text: `(${need} − ${free}) × ${rupees(over)} = ${rupees((need - free) * over)}` },
        { title: 'For a unit', text: `${rupees(extra)} ÷ ${count(units)} = ${rupees(extra / units)}` },
        { title: 'Lowest price', text: `${rupees(direct)} + ${rupees(extra / units)} = ${rupees(answer)}` },
      ],
      explanation: `The order adds ${rupees(extra)} of set-up cost, not ${need} × ${rupees(fixed + stuff)} = ${rupees(need * (fixed + stuff))}. The activity rate shows what an order uses. What it changes depends on the room that is left. For prices that have to hold for years, the full rate is the better guide.`,
      answer,
      errors: keyed(rng, [
        err(slip(need * (fixed + stuff)), 'Charged every set-up at the rate in the books.', 'The pay of the team is met in any case, and the rate leaves out the overtime.'),
        err(slip(need * stuff), 'Took the team as free for all set-ups.', `It has time for ${free} only.`),
        err(slip((need - free) * (over + stuff)), 'Forgot the materials for the set-ups done in normal time.', 'They are used up in every set-up.'),
        err(slip(need * (stuff + over)), 'Charged overtime on every set-up.', `${free} of them fit into time that is paid for.`),
        err(slip(need * stuff + (need - free) * (over + fixed)), 'Added the monthly pay to the overtime.', 'The monthly pay does not rise with the order.'),
      ], 2),
    };
  },
  check: (q) => {
    const [direct = NaN, over = NaN, stuff = NaN] = amounts(q);
    const need = grab(q, /needs (\d+) set-ups/);
    return direct + (need * stuff + (need - grab(q, /time for (\d+)\./)) * over) / grab(q, /order for ([\d,]+) units/);
  },
});

const savedHours = figureTemplate({
  id: 'K21.what-the-saved-hours-are-worth',
  conceptId: 'c3',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const each = rng.pick([1500, 1600, 1800]);
    const [now, was, then] = [rng.int(3, 6), rng.pick([6, 8, 9, 10]), rng.int(3, 7)];
    const sets = (now * each) / was;
    const need = sets * then;
    const posts = Math.ceil(need / each);
    const spare = posts * each - need;
    const pay = rng.step(240_000, 420_000, 20_000);
    const earn = rng.step(60, 180, 10);
    const cap = rng.step(200, 900, 100);
    const lease = rng.step(40_000, 200_000, 10_000);
    const sold = Math.min(spare, cap);
    const [saved, extra] = [(now - posts) * pay, sold * earn];
    const answer = saved + extra - lease;
    if (!isWhole(sets) || then >= was || posts >= now || spare < 100 || spare === cap || answer < 20_000) return null;
    const hour = pay / each;
    return {
      text: `${pickFirm(rng)} makes ${count(sets)} set-ups a year of ${was} hours each. This keeps ${now} setters busy to the last hour. Each works ${count(each)} hours a year and is paid ${rupees(pay)}. New clamps, leased for ${rupees(lease)} a year, cut a set-up to ${then} hours. Setters who are not needed move to vacant posts elsewhere. Hours that the others have left over can be sold to a neighbour at a gain of ${rupees(earn)} an hour, up to ${count(cap)} hours a year. What do the clamps bring in a **year**?`,
      conventions: ['Setters are employed for the whole year only. The vacant posts would otherwise be filled from outside at the same pay.'],
      hints: ['How many setters are needed afterwards?', 'What happens to the hours that they have left?'],
      working: [
        { title: 'Hours needed', text: `${count(sets)} × ${then} = ${count(need)}, so ${posts} ${posts === 1 ? 'setter' : 'setters'} with ${count(posts * each)} hours` },
        { title: 'Pay saved', text: `${now - posts} × ${rupees(pay)} = ${rupees(saved)}` },
        { title: 'Hours sold', text: `${count(spare)} are left over, and ${count(sold)} can be sold: × ${rupees(earn)} = ${rupees(extra)}` },
        { title: 'Net', text: `${rupees(saved)} + ${rupees(extra)} − ${rupees(lease)} = ${rupees(answer)}` },
      ],
      explanation: `The clamps save ${count(now * each - need)} hours. They turn into money in two ways: ${now - posts === 1 ? 'one setter fills a vacant post' : `${now - posts} setters fill vacant posts`}, and ${count(sold)} hours are sold. After the lease ${rupees(answer)} remain. Hours saved are worth nothing until something is done with them.`,
      answer,
      errors: keyed(rng, [
        err((now * each - need) * hour - lease, 'Valued every hour saved at its pay.', 'Pay falls only in whole setters, and the hours left over bring what the neighbour pays.'),
        err(saved - lease, 'Left out the hours that can be sold.', 'The remaining setters are not busy all the time.'),
        err(saved + spare * earn - lease, 'Sold all the hours left over.', `The neighbour takes ${count(cap)} hours at most.`),
        err(saved + extra, 'Forgot the lease of the clamps.', 'It is paid every year.'),
        err((now * each - need) * earn - lease, 'Sold all the hours saved to the neighbour.', `The neighbour takes ${count(cap)} hours at most, and moving a setter saves far more an hour.`),
      ].filter((e) => isWhole(e.value) && e.value > 0), 2),
    };
  },
  check: (q) => {
    const [pay = NaN, lease = NaN, earn = NaN] = amounts(q);
    const [each, now] = [grab(q, /works ([\d,]+) hours a year/), grab(q, /keeps (\d+) setters/)];
    const need = grab(q, /makes ([\d,]+) set-ups/) * grab(q, /set-up to (\d+) hours/);
    const posts = Math.ceil(need / each);
    return (now - posts) * pay + Math.min(posts * each - need, grab(q, /, up to ([\d,]+) hours/)) * earn - lease;
  },
});

// ---------------------------------------------------------------- work that adds no value (c4)

const WASTE = [
  { work: 'moves of material', cure: 'if the machines stood in the order of the work', unit: 'moves' },
  { work: 'inspections', cure: 'if all suppliers sent sound parts', unit: 'inspections' },
  { work: 'set-ups', cure: 'if like jobs always followed each other', unit: 'set-ups' },
  { work: 'purchase orders', cure: 'if small needs were ordered together', unit: 'orders' },
  { work: 'calls to customers', cure: 'if all orders came with full details', unit: 'calls' },
  { work: 'stock counts', cure: 'if the records could be trusted', unit: 'counts' },
] as const;

const noValue = figureTemplate({
  id: 'K21.work-that-adds-no-value',
  conceptId: 'c4',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const w = rng.pick(WASTE);
    const can = rng.step(1200, 6000, 100);
    const done = can - rng.step(100, 600, 50);
    const needed = Math.round((done * rng.int(25, 70)) / 100 / 50) * 50;
    const rate = rng.step(40, 260, 5);
    const answer = (done - needed) * rate;
    return {
      text: `${pickFirm(rng)} pays ${rupees(can * rate)} a year for people and equipment that could do ${count(can)} ${w.work}. This year ${count(done)} are done. A study shows that ${count(needed)} would be enough ${w.cure}. What did the ${w.unit} **that were done but add no value** cost?`,
      conventions: [FIXED, 'The rate is set on practical capacity. Unused capacity is shown apart.'],
      hints: ['What does one of them cost?', `How many of the ${count(done)} would not be needed?`],
      working: [
        { title: 'Rate', text: `${rupees(can * rate)} ÷ ${count(can)} = ${rupees(rate)}` },
        { title: 'Work without value', text: `${count(done)} − ${count(needed)} = ${count(done - needed)}` },
        { title: 'Its cost', text: `${count(done - needed)} × ${rupees(rate)} = ${rupees(answer)}` },
      ],
      explanation: `The ${rupees(can * rate)} fall into three parts: ${rupees(needed * rate)} for work that is needed, ${rupees(answer)} for work that adds no value, and ${rupees((can - done) * rate)} for capacity that was not used. The second part is a target for better methods, and the third for better use of what is paid for.`,
      answer,
      errors: keyed(rng, [
        err((can - needed) * rate, 'Took the unused capacity in as well.', 'It cost money too, but no work was done in it. The question asks for work that was done.'),
        err(needed * rate, 'Gave the cost of the work that is needed.', 'It is the part that adds value.'),
        err(done * rate, 'Gave the cost of all the work done.', `${count(needed)} of them are needed.`),
        err((can - done) * rate, 'Gave the cost of unused capacity.', 'No work was done there at all.'),
      ], 2),
    };
  },
  check: (q) => (amounts(q)[0]! / grab(q, /could do ([\d,]+) /)) * (grab(q, /year ([\d,]+) are done/) - grab(q, /shows that ([\d,]+) would/)),
});

const valueShare = figureTemplate({
  id: 'K21.share-that-adds-value',
  conceptId: 'c4',
  difficulty: 'medium',
  format: PERCENT,
  build(rng) {
    const names = ['Setting up', 'Moving parts', 'Inspecting'];
    const rates = [rng.step(500, 1500, 100), rng.step(50, 200, 10), rng.step(100, 500, 20)];
    const can = [rng.step(200, 600, 20), rng.step(2000, 6000, 200), rng.step(800, 2400, 100)];
    const done = can.map((x) => Math.round((x * rng.int(75, 95)) / 100));
    const needed = done.map((x, i) => (i === 2 && rng.bool() ? 0 : Math.round((x * rng.int(30, 70)) / 100)));
    const cost = can.map((x, i) => x * at(rates, i));
    const good = sum(needed.map((x, i) => x * at(rates, i)));
    const busy = sum(done.map((x, i) => x * at(rates, i)));
    const answer = (100 * good) / sum(cost);
    return {
      text: `${pickFirm(rng)} has studied three activities. What percentage of **all that it spends** on them goes into work that adds value?`,
      tables: [table(['Activity', 'Cost of the year', 'Practical capacity', 'Done', 'Needed for the customer'], names.map((n, i) => [n, rupees(at(cost, i)), count(at(can, i)), count(at(done, i)), at(needed, i) === 0 ? 'None' : count(at(needed, i))]))],
      conventions: ['Rates are set on practical capacity. Only the work needed for the customer adds value. Give the percentage to two decimal places.'],
      hints: ['Work out a rate for each activity first.', 'Unused capacity is money spent too.'],
      working: [
        ...names.map((n, i) => ({ title: n, text: `${rupees(at(cost, i))} ÷ ${count(at(can, i))} = ${rupees(at(rates, i))}; needed ${count(at(needed, i))} × ${rupees(at(rates, i))} = ${rupees(at(needed, i) * at(rates, i))}` })),
        { title: 'Share', text: `${rupees(good)} ÷ ${rupees(sum(cost))} = ${pct(Math.round(answer * 100) / 100)}` },
      ],
      explanation: `Only ${rupees(good)} of ${rupees(sum(cost))} serves the customer. ${rupees(busy - good)} went into work without value, and ${rupees(sum(cost) - busy)} into capacity that stood idle.`,
      answer,
      errors: keyed(rng, [
        err((100 * good) / busy, 'Took the percentage on the work done.', 'The firm also pays for the capacity that it does not use.'),
        err((100 * busy) / sum(cost), 'Took all the work done as useful.', 'More was done than the customer needs.'),
        err((100 * sum(needed)) / sum(can), 'Added numbers of different activities.', 'A set-up costs far more than a move. Only rupees can be added.'),
        err(sum(needed.map((x, i) => (100 * x) / at(can, i))) / 3, 'Took the plain average of the three shares.', 'The activities cost different amounts.'),
      ], 2),
    };
  },
  check: (q) => {
    const rows = ['Setting up', 'Moving parts', 'Inspecting'].map((n) => [1, 2, 4].map((c) => (cell(q, n, c) === 'None' ? 0 : val(q, n, c))));
    return (100 * sum(rows.map((r) => (r[0]! / r[1]!) * r[2]!))) / sum(rows.map((r) => r[0]!));
  },
});

// ---------------------------------------------------------------- the cost behind a cause (c5)

const CAUSES = [
  { cause: 'drawings with an error', one: 'drawing with an error', cure: 'A second look at each drawing' }, { cause: 'orders with missing details', one: 'order with missing details', cure: 'A form that cannot be sent half empty' },
  { cause: 'late changes by customers', one: 'late change', cure: 'A fixed day after which changes cost extra' }, { cause: 'lots of damp material', one: 'damp lot', cure: 'A roof over the unloading bay' },
  { cause: 'wrong labels', one: 'wrong label', cure: 'A scanner at the packing table' }, { cause: 'parts without a number', one: 'part without a number', cure: 'A stamp at goods inward' },
] as const;

const rootCause = figureTemplate({
  id: 'K21.cost-behind-one-cause',
  conceptId: 'c5',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const c = rng.pick(CAUSES);
    const [setup, inspect, minute] = [rng.step(800, 3000, 100), rng.step(150, 600, 50), rng.int(6, 15)];
    const [k, mins] = [rng.int(2, 4), rng.step(20, 90, 10)];
    const events = rng.step(40, 200, 10);
    const cut = rng.pick([40, 50, 60, 70, 75, 80]);
    const each = setup + k * inspect + mins * minute;
    const answer = (events * each * cut) / 100;
    if (!isWhole(answer) || !isWhole((events * cut) / 100)) return null;
    return {
      text: `At ${pickFirm(rng)} the cost of three activities seems too high. The driver analysis leads all of them back to one cause: ${count(events)} ${c.cause} a year. Each brings with it 1 more set-up, ${k} more inspections and ${mins} minutes at the order desk. ${c.cure} would prevent ${cut}% of these cases. What do the **activities that it would prevent** cost in a year?`,
      tables: [table(['Activity', 'Rate'], [['One set-up', rupees(setup)], ['One inspection', rupees(inspect)], ['One minute at the order desk', rupees(minute)]])],
      hints: ['What does one such case set off?', 'How many cases would not happen?'],
      working: [
        { title: 'One case', text: `${rupees(setup)} + ${k} × ${rupees(inspect)} + ${mins} × ${rupees(minute)} = ${rupees(each)}` },
        { title: 'Cases prevented', text: `${cut}% of ${count(events)} = ${count((events * cut) / 100)}` },
        { title: 'Cost of the activities', text: `${count((events * cut) / 100)} × ${rupees(each)} = ${rupees(answer)}` },
      ],
      explanation: `One ${c.one} sets off work for ${rupees(each)} in three departments, and none of them sees the whole. Together it comes to ${rupees(answer)} for the cases that can be prevented. How much of this turns into money depends on the people and hours that can then be used elsewhere.`,
      answer,
      errors: keyed(rng, [
        err(events * each, 'Took all cases as prevented.', `${100 - cut}% of them would still happen.`),
        err((events * (setup + inspect + mins * minute) * cut) / 100, 'Counted one inspection for each case.', `Each case needs ${k}.`),
        err((events * (k * (setup + inspect) + mins * minute) * cut) / 100, 'Counted a set-up with each inspection.', 'One case needs 1 more set-up only.'),
        err((events * each * (100 - cut)) / 100, 'Gave the cost of the cases that remain.', 'The question asks for those that no longer happen.'),
        err((events * (setup + k * inspect) * cut) / 100, 'Left out the order desk.', 'Its minutes cost money as well.'),
      ].filter((e) => isWhole(e.value)), 2),
    };
  },
  check: (q) => {
    const each = val(q, 'One set-up') + grab(q, /set-up, (\d+) more inspections/) * val(q, 'One inspection') + grab(q, /and (\d+) minutes at/) * val(q, 'One minute at the order desk');
    return (grab(q, /cause: ([\d,]+) /) * each * (percents(q)[0] ?? NaN)) / 100;
  },
});

// ---------------------------------------------------------------- mix, batches and the old system (c6)

const bothAgree = figureTemplate({
  id: 'K21.batch-size-at-which-both-agree',
  conceptId: 'c6',
  difficulty: 'complex',
  format: COUNT,
  build(rng) {
    const hours = rng.int(2, 5);
    const machine = rng.step(40, 120, 10);
    const blanket = machine + rng.step(10, 60, 5);
    const answer = rng.step(40, 400, 10);
    const batch = answer * hours * (blanket - machine);
    const setup = Math.round((batch * rng.pick([0.6, 0.7, 0.8])) / 100) * 100;
    const inspect = batch - setup;
    if (inspect < 200 || inspect % 50 !== 0) return null;
    // The only slip that is always too large is left out now and then, so that the place of the right figure varies.
    const far = rng.bool();
    return {
      text: `${pickFirm(rng)} charges all overhead at ${rupees(blanket)} a machine hour. A study with activity costs finds ${rupees(machine)} for a machine hour, ${rupees(setup)} for a set-up and ${rupees(inspect)} for an inspection. A unit of any product takes ${hours} machine hours, and each batch needs one set-up and one inspection. Products in small batches are now charged too little, and those in large batches too much. At **which batch size** are both charges the same?`,
      hints: ['What does a unit bear in the old system?', 'How much of this is left for the cost of the batch?'],
      working: [
        { title: 'Old charge a unit', text: `${hours} × ${rupees(blanket)} = ${rupees(hours * blanket)}` },
        { title: 'Machining a unit', text: `${hours} × ${rupees(machine)} = ${rupees(hours * machine)}, so ${rupees(hours * (blanket - machine))} is left for the batch` },
        { title: 'Batch size', text: `(${rupees(setup)} + ${rupees(inspect)}) ÷ ${rupees(hours * (blanket - machine))} = ${count(answer)} units` },
      ],
      explanation: `In a batch of ${count(answer)} a unit bears ${rupees(hours * (blanket - machine))} of batch cost, just what the old rate adds. Below this size the old system flatters a product, and above it the product carries cost that others cause.`,
      answer,
      errors: keyed(rng, [
        err(batch / (hours * blanket), 'Took the whole old charge for the cost of the batch.', 'Most of it pays for machining, in both systems.'),
        err(batch / (blanket - machine), 'Forgot that a unit takes several machine hours.', `Each unit takes ${hours}, so the old rate adds the difference ${hours} times.`),
        err(setup / (hours * (blanket - machine)), 'Left out the inspection.', 'It comes with every batch too.'),
        err(batch / (hours * machine), 'Divided by the machining cost of a unit.', 'What counts is the part of the old charge that is not machining.'),
      ].map((e) => ({ ...e, value: Math.ceil(e.value - 1e-9) })).filter((_, i) => i !== 1 || far), 2),
    };
  },
  check: (q) => {
    const [blanket = NaN, machine = NaN, setup = NaN, inspect = NaN] = amounts(q);
    return (setup + inspect) / ((blanket - machine) * grab(q, /takes (\d+) machine hours/));
  },
});

const mixChange = computedTextTemplate({
  id: 'K21.profit-after-a-change-of-mix',
  conceptId: 'c6',
  difficulty: 'complex',
  build(rng) {
    const [large, small] = [rng.pick([500, 1000]), rng.pick([50, 100])];
    const units = rng.step(2000, 6000, 1000);
    const ca = rng.step(60, 140, 5);
    const better = ca + rng.step(15, 60, 5);
    const cost = rng.step(500, 1500, 100);
    const [less, more] = [units / large, units / small];
    const extra = more - less;
    const room = rng.int(5, 25);
    const team = rng.step(60_000, 300_000, 20_000);
    if (extra <= room) return null;
    const margin = units * (better - ca);
    const answer = margin - extra * cost - team;
    const errors = changeErrors(rng, answer, [
      err(margin, 'Looked at the contribution only.', 'Small batches bring many more set-ups.'),
      err(margin - extra * cost, 'Left out the second team.', `The present team can take on ${room} more set-ups, and ${count(extra)} are needed.`),
      err(margin - more * cost - team, 'Forgot the set-ups that the first product no longer needs.', `${count(less)} set-ups fall away.`),
      err(margin - team, 'Left out what each set-up uses up.', 'Materials and trial pieces come with every set-up.'),
    ]);
    if (!isWhole(less) || errors === null || Math.abs(answer) < 5000) return null;
    return {
      text: `The sales head of ${pickFirm(rng)} wants to sell ${count(units)} units of Trim in place of ${count(units)} units of Basic. Both take the same machine time. Contribution before set-ups is ${rupees(ca)} a unit for Basic and ${rupees(better)} for Trim. Basic is made in batches of ${count(large)}, but buyers of Trim fetch only ${small} at a time, and it is made as it is fetched. A set-up uses up ${rupees(cost)} of materials and trial pieces. The set-up team can take on ${room} more set-ups a year. Beyond that, a second team is needed for ${rupees(team)} a year. What happens to the **yearly profit**?`,
      conventions: ['Other fixed cost stays the same.'],
      hints: ['How many set-ups go, and how many come?', 'Is the present team enough?'],
      working: [
        { title: 'Contribution', text: `${count(units)} × (${rupees(better)} − ${rupees(ca)}) = ${rupees(margin)} more` },
        { title: 'Set-ups', text: `${count(units)} ÷ ${small} − ${count(units)} ÷ ${count(large)} = ${count(more)} − ${count(less)} = ${count(extra)} more, against room for ${room}` },
        { title: 'Cost of them', text: `${count(extra)} × ${rupees(cost)} + ${rupees(team)} = ${rupees(extra * cost + team)}` },
        { title: 'Profit', text: riseFall(answer) },
      ],
      explanation: `Trim brings ${rupees(margin)} more contribution and ${rupees(extra * cost + team)} more set-up cost. Profit ${riseFall(answer).toLowerCase()}. ${answer > 0 ? `The additional set-ups take about ${Math.round((100 * (extra * cost + team)) / margin)}% of the higher contribution.` : 'A better margin on each unit does not help if the work behind it grows faster.'}`,
      correct: riseFall(answer),
      errors,
    };
  },
  check: (q) => {
    const [ca = NaN, better = NaN, cost = NaN, team = NaN] = amounts(q);
    const units = grab(q, /sell ([\d,]+) units/);
    const extra = units / grab(q, /fetch only (\d+)/) - units / grab(q, /batches of ([\d,]+),/);
    return riseFall(units * (better - ca) - extra * cost - (extra > grab(q, /take on (\d+) more/) ? team : 0));
  },
});

const feeOnCost = figureTemplate({
  id: 'K21.fee-on-the-true-cost',
  conceptId: 'c6',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [ha, hb] = [rng.step(3000, 9000, 500), rng.step(1000, 3000, 250)];
    const [ca, cb] = [rng.step(40, 120, 10), rng.step(60, 200, 10)];
    const [perClient, perHour] = [rng.step(1500, 6000, 500), rng.step(40, 120, 10)];
    const client = perClient * (ca + cb);
    const office = perHour * (ha + hb);
    const pay = rng.step(300, 700, 20);
    const margin = rng.pick([20, 25, 40, 50, 60]);
    const own = perHour + (perClient * cb) / hb;
    const old = (client + office) / (ha + hb);
    const answer = ((pay + own) * (100 + margin)) / 100;
    if (!whole(own, answer) || own < old * 1.1) return null;
    return {
      text: `A firm of advisers does audits (${count(ha)} hours for ${ca} clients) and small projects (${count(hb)} hours for ${cb} clients). Advisers cost ${rupees(pay)} an hour. Opening and keeping client files costs ${rupees(client)} a year and follows the number of clients. The office costs ${rupees(office)} and follows the hours. Until now both were spread over all hours. The firm wants a profit of ${margin}% **on cost**. Which fee an hour does it need for **small projects**, with each cost on its own driver?`,
      hints: ['What does a client cost, and what an hour of office?', 'Bring the cost of the client files to one hour of small projects.'],
      working: [
        { title: 'Client files', text: `${rupees(client)} ÷ ${ca + cb} = ${rupees(perClient)} a client; ${cb} × ${rupees(perClient)} ÷ ${count(hb)} hours = ${rupees((perClient * cb) / hb)} an hour` },
        { title: 'Office', text: `${rupees(office)} ÷ ${count(ha + hb)} = ${rupees(perHour)} an hour` },
        { title: 'Cost of an hour', text: `${rupees(pay)} + ${rupees((perClient * cb) / hb)} + ${rupees(perHour)} = ${rupees(pay + own)}` },
        { title: 'Fee', text: `${rupees(pay + own)} × ${100 + margin}% = ${rupees(answer)}` },
      ],
      explanation: `Small projects have many clients and few hours, so each hour carries more of the client files. The old way would have asked for less than ${rupees(answer)}, and the audits would have paid the difference.`,
      answer,
      errors: keyed(rng, [
        err(((pay + old) * (100 + margin)) / 100, 'Spread both costs over all hours, as before.', 'Client files follow the number of clients.'),
        err((100 * (pay + own)) / (100 - margin), 'Took the profit as a percentage of the fee.', 'The profit is wanted on cost.'),
        err(pay + own, 'Stopped at the cost of an hour.', 'The profit has to be added.'),
        err((pay * (100 + margin)) / 100 + own, 'Added the profit to the pay only.', 'Cost means all cost of the hour.'),
        err(((pay + (perClient * cb) / hb) * (100 + margin)) / 100, 'Left out the office.', 'Each hour uses the office too.'),
      ].filter((e) => isWhole(e.value)), 2),
    };
  },
  check: (q) => {
    const [pay = NaN, client = NaN, office = NaN] = amounts(q);
    const [ha, ca] = [grab(q, /audits \(([\d,]+) hours/), grab(q, /hours for (\d+) clients\) and/)];
    const m = /projects \(([\d,]+) hours for (\d+) clients/.exec(q.prompt.text) ?? [];
    const [hb, cb] = [readNumber(m[1]), readNumber(m[2])];
    return ((pay + (client * cb) / (ca + cb) / hb + office / (ha + hb)) * (100 + (percents(q)[0] ?? NaN))) / 100;
  },
});

export const figureTemplates: Template[] = [
  threeResources, hiddenIdle, noValue, rootCause, roomLeft, heldFor, valueShare, feeOnCost, partlyFree, savedHours, bothAgree, mixChange,
].map(twoMarks);
