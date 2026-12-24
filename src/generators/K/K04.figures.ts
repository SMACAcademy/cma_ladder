/**
 * K04 figure templates: a process in time and cost, with cases that come back (c2), freed hours and automation in cash (c3),
 * goods that skip the store (c5), stock against lost sales (c6), and freight against stock along the chain (c7).
 */
import type { McqQuestion } from '@/content/types';
import { table } from '@/content/rich';
import { flowTime, onTheRoad, passes, peopleNeeded } from '@/engine/strategic/flow';
import type { Template } from '../api';
import { COUNT, RUPEES, amounts, computedTextTemplate, count, err, figureTemplate, grab, percents, rupees, sum } from '../C/costing.shared';
import { anyKey, at, often, pickGoods, pickMaker, twoMarks, whole } from './K01.shared';

// ---------------------------------------------------------------- c2: a process in time and cost

const PROCESSES = [
  { from: 'order', steps: ['Enter the order', 'Check the stock', 'Check the credit', 'Plan the tour', 'Pack the goods', 'Get a second signature'] },
  { from: 'repair', steps: ['Take the call', 'Look up the contract', 'Find the spare part', 'Find a free fitter', 'Do the repair', 'Have the report typed'] },
  { from: 'loan', steps: ['Take the form', 'Ask the employer', 'Value the house', 'Look up old loans', 'Write the contract', 'Send the file to the head'] },
  { from: 'claim', steps: ['Take the claim', 'Check the policy', 'Ask the garage', 'Look at the pictures', 'Pay the claim', 'Copy the file'] },
] as const;
const sideBySide = figureTemplate({
  id: 'K04.hours-saved-by-steps-side-by-side',
  conceptId: 'c2',
  difficulty: 'easy',
  format: COUNT,
  build: often((rng) => {
    const p = rng.pick(PROCESSES);
    const h = p.steps.map(() => rng.int(2, 24));
    const [a, b, c, d, e, f] = h as [number, number, number, number, number, number];
    const old = sum(h);
    const now = flowTime([[a], [b, c, d], [e]]);
    const answer = old - now;
    if (new Set([b, c, d]).size < 3 || now < 0.3 * old) return null;
    return {
      text: `Today, the six steps of a ${p.from} at ${pickMaker(rng)} follow one another. The table shows how many hours each takes, with the waiting. In the redrawn process, step 6 is dropped, as nobody needs it. Steps 2, 3 and 4 start together as soon as step 1 is done. Step 5 needs all three results. By how many hours does the time from start to end fall?`,
      tables: [table(['Step', 'What is done', 'Hours'], p.steps.map((x, i) => [String(i + 1), x, String(at(h, i))]))],
      hints: ['If three steps run side by side, which of them sets the time?'],
      working: [
        { title: 'Today', text: `${h.join(' + ')} = ${old} hours` },
        { title: 'Redrawn', text: `${a} + ${Math.max(b, c, d)} + ${e} = ${now} hours` },
        { title: 'Fall', text: `${old} − ${now} = ${answer} hours` },
      ],
      explanation: `The time falls from ${old} to ${now} hours. Of the three steps side by side, only the longest counts. To gain more time, the firm must shorten this one.`,
      answer,
      errors: anyKey(rng, [
        err(f, 'Left the three steps in a row.', 'They run side by side now.'),
        err(answer - f, 'Kept the dropped step.', 'Step 6 falls away.'),
        err(now, 'Gave the new time.', 'The question asks for the fall.'),
        err(old - (a + Math.min(b, c, d) + e), 'Took the shortest of the three steps.', 'Step 5 has to wait for the last of them.'),
        err(old - (a + e), 'Left the three steps out.', 'They still take time, as long as the longest of them.'),
      ]),
    };
  }),
  check: (q) => {
    const h = (q.prompt.tables?.[0]?.rows ?? []).map((r) => Number(r[2]));
    return sum(h.slice(1, 4)) - Math.max(...h.slice(1, 4)) + (h[5] ?? NaN);
  },
});

const rework = figureTemplate({
  id: 'K04.saving-when-fewer-cases-come-back',
  conceptId: 'c2',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const cases = rng.step(6000, 36_000, 6000);
    const [r0, r1] = rng.pick([[20, 0], [25, 0], [40, 20], [50, 20], [50, 25], [40, 25], [20, 4], [36, 20]] as const);
    const [minutes, rate] = [rng.pick([10, 12, 15, 20, 30]), rng.step(180, 480, 60)];
    const each = (minutes * rate) / 60;
    const cost = (r: number) => Math.round(cases * passes(r) * each * 100) / 100;
    const once = rng.step(20_000, 2_00_000, 20_000);
    const answer = cost(r0) - cost(r1) - once;
    if (!whole(cost(r0)) || !whole(cost(r1)) || answer < 0.2 * (cost(r0) - cost(r1))) return null;
    const plain = cases * each;
    return {
      text: `${pickMaker(rng)} settles ${count(cases)} cases a year. Work on a case takes ${minutes} minutes, and an hour costs ${rupees(rate)}. Of all cases worked on, ${r0}% are not right and come back. They are worked on again in full, and of these, too, ${r0}% come back, and so on. A redrawn process ${r1 === 0 ? 'settles each case at the first go' : `lowers the share that comes back to ${r1}%`}. It takes the same time for a case and costs ${rupees(once)} a year for a new system. What is the net saving in a year?`,
      hints: ['On the average, how many times is a case worked on? It is 1 ÷ (1 − share that comes back).'],
      working: [
        { title: 'Work on a case, once', text: `${minutes} ÷ 60 × ${rupees(rate)} = ${rupees(each)}` },
        { title: 'Cost today', text: `${count(cases)} ÷ ${(100 - r0) / 100} × ${rupees(each)} = ${rupees(cost(r0))}` },
        { title: 'Cost then', text: r1 === 0 ? `${count(cases)} × ${rupees(each)} = ${rupees(cost(r1))}` : `${count(cases)} ÷ ${(100 - r1) / 100} × ${rupees(each)} = ${rupees(cost(r1))}` },
        { title: 'Net saving', text: `${rupees(cost(r0))} − ${rupees(cost(r1))} − ${rupees(once)} = ${rupees(answer)}` },
      ],
      explanation: `If ${r0}% come back each time, 100 cases cause ${Math.round(10_000 / (100 - r0))} rounds of work, and not ${100 + r0}. Faults cost more than their share, as the second round has faults as well.`,
      answer,
      errors: anyKey(rng, [
        err((plain * (r0 - r1)) / 100 - once, 'Counted one return for each case that comes back.', 'Of the cases worked on again, a part comes back once more.'),
        err(cost(r0) - cost(r1), 'Left out the new system.', 'It has to be paid each year.'),
        err(cost(r0) - plain - (r1 === 0 ? 2 * once : once), r1 === 0 ? 'Took off the system twice.' : 'Took it that no case comes back any more.', r1 === 0 ? 'It is paid once a year.' : `${r1}% still come back.`),
        err(plain - once, 'Took the cost of all cases as saved.', 'The first round of work stays.'),
        err(cost(r0) - cost(r1) + once, 'Added the cost of the system.', 'It lowers the saving.'),
      ]),
    };
  },
  check: (q) => {
    const [rate = NaN, once = NaN] = amounts(q);
    const n = grab(q, /settles ([\d,]+) cases/);
    const r0 = grab(q, /worked on, (\d+)% are/) / 100;
    const r1 = q.prompt.text.includes('at the first go') ? 0 : grab(q, /back to (\d+)%/) / 100;
    const one = (grab(q, /takes (\d+) minutes/) * rate) / 60;
    return (n * one) / (1 - r0) - (n * one) / (1 - r1) - once;
  },
});

const people = figureTemplate({
  id: 'K04.people-who-become-free',
  conceptId: 'c2',
  difficulty: 'complex',
  format: COUNT,
  build: often((rng) => {
    const cases = rng.step(120, 480, 20);
    const [m0, m1] = [rng.step(20, 40, 2), rng.step(8, 24, 2)];
    const [r0, r1] = rng.pick([[20, 0], [25, 0], [20, 4], [25, 4], [40, 20], [50, 20]] as const);
    const day = rng.pick([400, 420, 450]);
    const old = peopleNeeded({ cases, minutes: m0, backPct: r0, minutesADay: day });
    const now = peopleNeeded({ cases, minutes: m1, backPct: r1, minutesADay: day });
    const [w0, w1] = [cases * m0 * passes(r0), cases * m1 * passes(r1)];
    const answer = old - now;
    if (now < 3 || answer < 4 || !whole(w0) || !whole(w1) || w0 / day === old || w1 / day === now) return null;
    const simple = (m: number, r: number) => Math.ceil((cases * m * (100 + r)) / 100 / day - 1e-9);
    return {
      text: `An office of ${pickMaker(rng)} settles ${cases} cases a day. Work on a case takes ${m0} minutes. Of all cases worked on, ${r0}% come back with a fault and need the same work again, and of these, too, ${r0}% come back. A redrawn process takes ${m1} minutes, and ${r1 === 0 ? 'no case comes back' : `only ${r1}% come back in the same way`}. A person works ${day} minutes a day on cases. How many people fewer does the office need?`,
      conventions: ['Only whole people can be employed. The cases of a day must be settled on that day.'],
      hints: ['How often is a case worked on, on the average? 1 ÷ (1 − share that comes back).', 'Round up to whole people, before and after.'],
      working: [
        { title: 'Today', text: `${cases} × ${m0} ÷ ${(100 - r0) / 100} = ${count(w0)} minutes. ÷ ${day}, rounded up: ${old} people` },
        { title: 'Redrawn', text: `${cases} × ${m1}${r1 === 0 ? '' : ` ÷ ${(100 - r1) / 100}`} = ${count(w1)} minutes. ÷ ${day}, rounded up: ${now} people` },
        { title: 'Fewer', text: `${old} − ${now} = ${answer}` },
      ],
      explanation: `${answer} people become free. Whether this saves money depends on what they do next: their wages go on until a post falls vacant or other work is found.`,
      answer,
      errors: anyKey(rng, [
        err(Math.ceil((cases * m0) / day) - Math.ceil((cases * m1) / day), 'Left out the cases that come back.', 'They need the same work again.'),
        err(simple(m0, r0) - simple(m1, r1), 'Counted one return only.', 'Of the cases worked on again, a part comes back once more.'),
        err(now, 'Gave the people needed afterwards.', 'The question asks how many fewer.'),
        err(old, 'Gave the people needed today.', 'The question asks how many fewer.'),
        err(old - Math.ceil((cases * m1 * passes(r0)) / day - 1e-9), 'Kept the old share of faults.', 'The redrawn process has fewer faults as well.'),
        err(Math.ceil((cases * m0 * passes(r0)) / day - (cases * m0 * passes(r1)) / day), 'Kept the old minutes.', 'The work on a case takes less time as well.'),
      ]),
    };
  }, 100),
  check: (q) => {
    const n = grab(q, /settles ([\d,]+) cases/);
    const day = grab(q, /works (\d+) minutes a day/);
    const r0 = grab(q, /worked on, (\d+)% come/) / 100;
    const r1 = q.prompt.text.includes('no case comes back') ? 0 : grab(q, /only (\d+)% come/) / 100;
    const need = (m: number, r: number) => Math.ceil((n * m) / (1 - r) / day - 1e-9);
    return need(grab(q, /on a case takes (\d+) minutes/), r0) - need(grab(q, /process takes (\d+) minutes/), r1);
  },
});

// ---------------------------------------------------------------- c3: freed hours and automation in cash

const cash = figureTemplate({
  id: 'K04.cash-saved-when-people-are-freed',
  conceptId: 'c3',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [agency, vacant, stay] = [rng.int(2, 6), rng.int(2, 6), rng.int(2, 6)];
    const [payAgency, pay] = [rng.step(18_000, 30_000, 1000), rng.step(20_000, 40_000, 1000)];
    const system = rng.step(3, 12, 1) * 60_000;
    const all = agency + vacant + stay;
    const gross = 12 * (agency * payAgency + vacant * pay);
    const answer = gross - system;
    if (payAgency === pay || answer < 0.25 * gross) return null;
    return {
      text: `A redrawn process at ${pickMaker(rng)} frees ${all} people. ${agency} of them came from an agency at ${rupees(payAgency)} a month each, and their contracts end. The others are the firm’s own staff at ${rupees(pay)} a month. ${vacant} of these fill posts for which the firm would have had to hire people at the same pay. For the other ${stay} there is no work yet, and they stay on the payroll. The new system costs ${rupees(system)} a year. How much cash does the firm save in the year?`,
      hints: ['For which of the people does a payment really stop, or never begin?'],
      working: [
        { title: 'Agency', text: `${agency} × ${rupees(payAgency)} × 12 = ${rupees(12 * agency * payAgency)}` },
        { title: 'Posts that need no new hands', text: `${vacant} × ${rupees(pay)} × 12 = ${rupees(12 * vacant * pay)}` },
        { title: 'Still paid', text: `${stay} people: no saving` },
        { title: 'Net', text: `${rupees(gross)} − ${rupees(system)} = ${rupees(answer)}` },
      ],
      explanation: `${rupees(answer)}. The hours of ${stay} people are free, but their wages go on. They become a saving only when these people find work that the firm needs.`,
      answer,
      errors: anyKey(rng, [
        err(answer + 12 * stay * pay, 'Counted all people who are freed.', `${stay} of them are still paid.`),
        err(12 * agency * payAgency - system, 'Counted the agency people only.', 'The firm also saves the wages of those whom it need not hire.'),
        err(gross, 'Left out the new system.', 'It costs money each year.'),
        err(12 * (agency + vacant) * pay - system, 'Used the pay of the own staff for all.', 'The agency people cost a different amount.'),
        err(answer - 12 * stay * pay, 'Took off the pay of those who stay.', 'It is paid now as before, so nothing changes.'),
      ]),
    };
  },
  check: (q) => {
    const [a = NaN, p = NaN, s = NaN] = amounts(q);
    return 12 * (grab(q, /(\d+) of them came/) * a + grab(q, /(\d+) of these fill/) * p) - s;
  },
});

const automate = figureTemplate({
  id: 'K04.cases-from-which-the-new-process-pays',
  conceptId: 'c3',
  difficulty: 'complex',
  format: COUNT,
  build: often((rng) => {
    const [hand, screen, hard] = [rng.step(60, 240, 10), rng.step(5, 40, 5), rng.pick([10, 15, 20, 25, 30])];
    const [machine, years, care] = [rng.step(6, 40, 1) * 1_00_000, rng.pick([4, 5]), rng.step(50_000, 4_00_000, 50_000)];
    const fixed = machine / years + care;
    const saved = hand - screen - (hand * hard) / 100;
    const answer = fixed / saved;
    if (saved < 15 || !whole(saved) || !whole(answer) || answer < 2000) return null;
    return {
      text: `At ${pickMaker(rng)}, a case costs ${rupees(hand)} if it is settled by hand. In a redrawn process, each case first goes through a computer, which costs ${rupees(screen)} a case. ${hard}% of the cases are too difficult for it. After the computer, these are settled by hand as before. The system costs ${rupees(machine)} once and serves for ${years} years. Its care costs ${rupees(care)} a year. From how many cases a year on is the redrawn process no dearer than the old one?`,
      conventions: ['The price of the system is spread evenly over its years. Interest is left out.', 'The cost of work by hand falls and rises with the number of cases.'],
      hints: ['What does a case cost on the average in the new process?', 'Which costs of the new process do not depend on the cases?'],
      working: [
        { title: 'Cost of a case, new process', text: `${rupees(screen)} + ${hard}% × ${rupees(hand)} = ${rupees(screen + (hand * hard) / 100)}` },
        { title: 'Saved on a case', text: `${rupees(hand)} − ${rupees(screen + (hand * hard) / 100)} = ${rupees(saved)}` },
        { title: 'Fixed cost of a year', text: `${rupees(machine)} ÷ ${years} + ${rupees(care)} = ${rupees(fixed)}` },
        { title: 'Cases', text: `${rupees(fixed)} ÷ ${rupees(saved)} = ${count(answer)}` },
      ],
      explanation: `At ${count(answer)} cases a year both ways cost the same. Below this number, the firm should stay with the work by hand, or look for a cheaper system.`,
      answer,
      errors: anyKey(rng, [
        err(fixed / (hand - screen), 'Left out the difficult cases.', 'They cost the computer and the work by hand.'),
        err(fixed / (hand - screen - ((hand - screen) * hard) / 100), 'Let the difficult cases go past the computer.', 'Each case goes through it first.'),
        err(machine / years / saved, 'Left out the care of the system.', 'It has to be paid each year.'),
        err((machine + care) / saved, 'Charged the whole system to one year.', `It serves for ${years} years.`),
        err(fixed / hand, 'Took the whole cost of work by hand as saved.', 'The new process costs something for each case as well.'),
      ]),
    };
  }, 200),
  check: (q) => {
    const [hand = NaN, screen = NaN, machine = NaN, care = NaN] = amounts(q);
    return (machine / grab(q, /for (\d) years/) + care) / (hand - screen - (hand * (percents(q)[0] ?? NaN)) / 100);
  },
});

// ---------------------------------------------------------------- c5: goods that skip the store

const dock = figureTemplate({
  id: 'K04.net-saving-from-cross-docking',
  conceptId: 'c5',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const boxes = rng.step(1_00_000, 5_00_000, 20_000);
    const share = rng.pick([40, 50, 60, 70, 80]);
    const moved = (boxes * share) / 100;
    const [store, through] = [rng.int(12, 24), rng.int(3, 9)];
    const [value, days, rate] = [rng.step(300, 1500, 100), rng.pick([12, 15, 18, 20, 24, 30]), rng.pick([9, 12, 15])];
    const interest = (onTheRoad(moved * value, days) * rate) / 100;
    const fixed = rng.step(2, 16, 1) * 50_000;
    const answer = moved * (store - through) + interest - fixed;
    if (!whole(interest) || fixed > 0.5 * (moved * (store - through)) || interest < 0.05 * answer) return null;
    return {
      text: `${pickMaker(rng)} sends ${count(boxes)} boxes a year through its hall. To put a box on a shelf and take it down again costs ${rupees(store)}. ${share}% of the boxes could go straight from lorry to lorry at ${rupees(through)} a box. These boxes, worth ${rupees(value)} each, lie in the hall for ${days} days today. Then they would leave on the day of arrival. Money costs ${rate}% a year. New gates and labels cost ${rupees(fixed)} a year. What does the firm save in a year, net?`,
      conventions: ['Take 360 days to a year. The rent of the hall does not change.'],
      hints: ['Three things change: the handling, the money tied up in stock, and the gates.'],
      working: [
        { title: 'Handling', text: `${count(moved)} × (${rupees(store)} − ${rupees(through)}) = ${rupees(moved * (store - through))}` },
        { title: 'Interest', text: `${count(moved)} × ${rupees(value)} × ${days} ÷ 360 × ${rate}% = ${rupees(interest)}` },
        { title: 'Net', text: `${rupees(moved * (store - through))} + ${rupees(interest)} − ${rupees(fixed)} = ${rupees(answer)}` },
      ],
      explanation: `${rupees(answer)} a year. This works only if lorries come and go on time. A late lorry brings the shelf back.`,
      answer,
      errors: anyKey(rng, [
        err(moved * (store - through) - fixed, 'Left out the interest on the stock.', 'The goods leave the hall days sooner, and this frees money.'),
        err(boxes * (store - through) + (interest * 100) / share - fixed, 'Took all boxes.', `Only ${share}% can go from lorry to lorry.`),
        err(moved * store + interest - fixed, 'Left out what the new way costs a box.', 'The boxes still have to be moved from lorry to lorry.'),
        err(answer + fixed, 'Left out the gates and labels.', 'They cost money each year.'),
        err(moved * (store - through) + (moved * value * rate) / 100 - fixed, 'Took the interest of a whole year.', `The boxes lie for ${days} days and not for 360.`),
        err(moved * (store - through) - interest - fixed, 'Took off the interest.', 'It is saved and not paid.'),
      ]),
    };
  },
  check: (q) => {
    const [store = NaN, through = NaN, value = NaN, fixed = NaN] = amounts(q);
    const [share = NaN, rate = NaN] = percents(q);
    const n = (grab(q, /sends ([\d,]+) boxes/) * share) / 100;
    return n * (store - through + (value * grab(q, /for (\d+) days today/) * rate) / 36_000) - fixed;
  },
});

// ---------------------------------------------------------------- c6: stock against lost sales

const lost = figureTemplate({
  id: 'K04.contribution-lost-at-the-empty-shelf',
  conceptId: 'c6',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const g = pickGoods(rng);
    const demand = rng.step(10_000, 60_000, 5000);
    const [fill, wait] = [rng.pick([88, 90, 92, 94, 95, 96]), rng.pick([20, 25, 30, 40, 60, 75])];
    const c = rng.step(100, 600, 50);
    const missed = (demand * (100 - fill)) / 100;
    const gone = (missed * (100 - wait)) / 100;
    const answer = gone * c;
    if (!whole(gone)) return null;
    return {
      text: `Buyers ask ${pickMaker(rng)} for ${count(demand)} ${g.many} a year. In ${fill}% of the cases one is in store. Of the buyers who find the shelf empty, ${wait}% wait for the next delivery, and the others buy elsewhere. The contribution is ${rupees(c)} a unit. What does the empty shelf cost in a year?`,
      conventions: ['Each buyer asks for one unit. Waiting costs the firm nothing.'],
      hints: ['How many buyers find no goods? How many of them are lost?'],
      working: [
        { title: 'Empty shelf', text: `${100 - fill}% of ${count(demand)} = ${count(missed)}` },
        { title: 'Lost', text: `${100 - wait}% of ${count(missed)} = ${count(gone)}` },
        { title: 'Contribution', text: `${count(gone)} × ${rupees(c)} = ${rupees(answer)}` },
      ],
      explanation: `${rupees(answer)} a year, which no account shows. The firm can spend up to this on more stock or faster deliveries that would end the empty shelf.`,
      answer,
      errors: anyKey(rng, [
        err(missed * c, 'Took it that nobody waits.', `${wait}% of these buyers come back.`),
        err((missed * wait * c) / 100, 'Counted those who wait.', 'Their sale is only late. The others are lost.'),
        err((demand * fill * (100 - wait) * c) / 10_000, 'Took the buyers who found their goods.', 'Only those before an empty shelf can be lost.'),
        err((demand * (100 - wait) * c) / 100, 'Left out how rarely the shelf is empty.', `One is in store in ${fill}% of the cases.`),
      ]),
    };
  },
  check: (q) => {
    const [fill = NaN, wait = NaN] = percents(q);
    return (grab(q, /for ([\d,]+) /) * (100 - fill) * (100 - wait) * (amounts(q)[0] ?? NaN)) / 10_000;
  },
});

const pool = figureTemplate({
  id: 'K04.saving-from-one-common-stock',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const root = rng.pick([2, 3, 4, 5]);
    const shops = root * root;
    const [stock, hold] = [rng.step(60, 300, 20), rng.step(120, 600, 20)];
    const [trips, trip] = [rng.step(100, 600, 50), rng.step(80, 300, 20)];
    const [all, one] = [shops * stock, root * stock];
    const saved = (all - one) * hold;
    const answer = saved - trips * trip;
    if (answer < 0.2 * saved || trips * trip < 0.08 * saved) return null;
    return {
      text: `${pickMaker(rng)} has ${shops} shops. Each holds a safety stock of ${stock} ${pickGoods(rng).many}. The demand of a shop swings by itself, and all shops swing by as much. One common safety stock for them all would give the same safety if it were ${root} times the stock of a shop, as √${shops} = ${root}. To hold a unit for a year costs ${rupees(hold)}. From the common stock, ${trips} hurried deliveries a year would go to shops, at ${rupees(trip)} each. What does the common stock save in a year, net?`,
      hints: ['How many units lie in all shops together, and how many in the common stock?'],
      working: [
        { title: 'Today', text: `${shops} × ${stock} = ${count(all)} units` },
        { title: 'Common stock', text: `${root} × ${stock} = ${count(one)} units` },
        { title: 'Holding saved', text: `(${count(all)} − ${count(one)}) × ${rupees(hold)} = ${rupees(saved)}` },
        { title: 'Net', text: `${rupees(saved)} − ${trips} × ${rupees(trip)} = ${rupees(answer)}` },
      ],
      explanation: `High demand in one shop meets low demand in another, so ${count(one)} units guard as well as ${count(all)}. If all shops had their high demand on the same day, such as before a festival, this would no longer hold.`,
      answer,
      errors: anyKey(rng, [
        err(saved, 'Left out the hurried deliveries.', 'They are the price of the common stock.'),
        err((all - stock) * hold - trips * trip, 'Took the stock of one shop for all.', `The common stock must be ${root} times as large.`),
        err(all * hold - trips * trip, 'Took it that no stock is needed any more.', 'The common stock costs money as well.'),
        err(one * hold - trips * trip, 'Used the common stock in place of the units saved.', 'What is saved is the difference.'),
        err(answer - trips * trip, 'Took off the deliveries twice.', 'They are paid once.'),
      ]),
    };
  },
  check: (q) => {
    const [hold = NaN, trip = NaN] = amounts(q);
    const n = grab(q, /has (\d+) shops/);
    return grab(q, /stock of ([\d,]+) /) * (n - Math.sqrt(n)) * hold - grab(q, /stock, ([\d,]+) hurried/) * trip;
  },
});

// ---------------------------------------------------------------- c7: the cost of the whole chain

const HEADS = ['Freight to buyers (₹)', 'Rent and wages (₹)', 'Holding stock (₹)', 'Contribution lost (₹)'] as const;
const stores = computedTextTemplate({
  id: 'K04.number-of-stores-with-the-lowest-total',
  conceptId: 'c7',
  difficulty: 'medium',
  build: often((rng) => {
    const n = [1, 2, 3, 4];
    const [f, r, h, l] = [rng.int(60, 120), rng.int(8, 20), rng.int(8, 24), rng.int(30, 90)];
    const rows = n.map((k) => [f / k ** 0.6, r * k, h * Math.sqrt(k), l / k].map((x) => Math.round(x + rng.int(-2, 2)) * 1_00_000));
    const total = rows.map(sum);
    const pick = (xs: readonly number[]) => xs.indexOf(Math.min(...xs));
    const best = pick(total);
    const sorted = [...total].sort((a, b) => a - b);
    const noLoss = pick(rows.map((x) => sum(x.slice(0, 3))));
    if ((sorted[1] ?? 0) - (sorted[0] ?? 0) < 2_00_000 || noLoss === best || rows.flat().some((x) => x <= 0)) return null;
    if (![1, 2, 3].every((i) => at(at(rows, i), 0) < at(at(rows, i - 1), 0) && at(at(rows, i), 3) < at(at(rows, i - 1), 3) && at(at(rows, i), 2) > at(at(rows, i - 1), 2))) return null;
    const name = (i: number) => (i === 0 ? '1 store' : `${i + 1} stores`);
    const others = [0, 1, 2, 3].filter((i) => i !== best && i !== noLoss);
    return {
      text: `${pickMaker(rng)} wants to settle how many stores it should run for the whole country. The table shows what it expects for a year. The last column is the contribution of buyers who turn away because delivery takes too long. How many stores give the lowest cost **of the whole chain**?`,
      tables: [table(['Stores', ...HEADS], rows.map((x, i) => [String(i + 1), ...x.map((v) => count(v))]))],
      hints: ['Add up all four columns. A contribution that is lost is a cost as well.'],
      working: rows.map((x, i) => ({ title: name(i), text: `${x.map((v) => count(v)).join(' + ')} = ${rupees(at(total, i))}` })),
      explanation: `${name(best).charAt(0).toUpperCase()}${name(best).slice(1)} cost ${rupees(at(total, best))}. More stores bring goods nearer to buyers, and so save freight and sales. But each store has its rent, and more stock lies in more places.`.replace('1 store cost ', '1 store costs '),
      correct: name(best),
      errors: [
        err(name(noLoss), 'Left out the lost contribution.', `With it, the total is ${rupees(at(total, noLoss))}.`, true),
        ...others.map((i) => (i === 3
          ? err(name(i), 'Looked at freight and lost sales only.', `Rent and stock bring the total to ${rupees(at(total, i))}.`)
          : i === 0 ? err(name(i), 'Looked at rent and stock only.', `Freight and lost sales bring the total to ${rupees(at(total, i))}.`)
          : err(name(i), 'Did not add up all four columns.', `Its total is ${rupees(at(total, i))}.`))),
      ],
    };
  }, 300),
  check: (q) => {
    const totals = (q.prompt.tables?.[0]?.rows ?? []).map((r) => sum(r.slice(1).map((x) => Number(x.replace(/,/g, '')))));
    const i = totals.indexOf(Math.min(...totals));
    return i === 0 ? '1 store' : `${i + 1} stores`;
  },
});

const freight = figureTemplate({
  id: 'K04.fast-or-cheap-transport',
  conceptId: 'c7',
  difficulty: 'medium',
  format: RUPEES,
  build: often((rng) => {
    const units = rng.step(6000, 48_000, 2000);
    const value = rng.step(1500, 6000, 500);
    const [slow, fast] = [rng.pick([24, 30, 36, 40, 45]), rng.pick([3, 4, 5, 6])];
    const rate = rng.pick([9, 10, 12, 15, 18]);
    const cheap = rng.step(20, 60, 5);
    const dear = cheap + rng.step(20, 90, 5);
    const [n0, each] = [rng.step(1, 5, 0.5), rng.step(300, 1500, 100)];
    const interest = (onTheRoad(units * value, slow - fast) * rate) / 100;
    const harm = (units * n0 * each) / 100;
    const more = units * (dear - cheap);
    const answer = interest + harm - more;
    if (!whole(interest) || !whole(harm) || answer < 0.12 * more || more <= 0) return null;
    return {
      text: `${pickMaker(rng)} sends ${count(units)} ${pickGoods(rng).many} a year to a far market. By ship, a unit takes ${slow} days and ${rupees(cheap)} of freight. By train, it takes ${fast} days and ${rupees(dear)}. A unit has cost ${rupees(value)} when it leaves the works, and money costs ${rate}% a year. On the ship, ${n0}% of the units are damaged, which costs ${rupees(each)} each. On the train, nothing is damaged. What does the train save in a year, net?`,
      conventions: ['Take 360 days to a year. The buyer pays on arrival.'],
      hints: ['How many days sooner does the money come back?', 'Which costs fall, and which one rises?'],
      working: [
        { title: 'Interest', text: `${count(units)} × ${rupees(value)} × ${slow - fast} ÷ 360 × ${rate}% = ${rupees(interest)}` },
        { title: 'Damage', text: `${n0}% × ${count(units)} × ${rupees(each)} = ${rupees(harm)}` },
        { title: 'More freight', text: `${count(units)} × (${rupees(dear)} − ${rupees(cheap)}) = ${rupees(more)}` },
        { title: 'Net', text: `${rupees(interest)} + ${rupees(harm)} − ${rupees(more)} = ${rupees(answer)}` },
      ],
      explanation: `The train costs ${rupees(more)} more in freight, and yet the whole way costs ${rupees(answer)} less. The freight bill alone is a poor guide. Goods at sea are stock as well.`,
      answer,
      errors: anyKey(rng, [
        err(Math.abs(interest - more), 'Left out the damage.', 'It falls away with the train.'),
        err(interest + harm, 'Left out the higher freight.', 'It has to be paid for each unit.'),
        err((onTheRoad(units * value, slow) * rate) / 100 + harm - more, 'Took the interest of all days at sea.', `The train takes ${fast} days as well.`),
        err(interest + harm - units * dear, 'Took the whole freight of the train.', 'The freight of the ship is saved.'),
        err(more, 'Gave the higher freight.', 'Interest and damage have to be set against it.'),
      ]),
    };
  }),
  check: (q) => {
    const [cheap = NaN, dear = NaN, value = NaN, each = NaN] = amounts(q);
    const n = grab(q, /sends ([\d,]+) /);
    const days = grab(q, /takes (\d+) days and ₹ [\d,]+ of/) - grab(q, /train, it takes (\d+) days/);
    const bad = Number(/ship, ([\d.]+)% of the units/.exec(q.prompt.text)?.[1]);
    const rate = Number(/money costs (\d+)%/.exec(q.prompt.text)?.[1]);
    return n * ((value * days * rate) / 36_000 + (bad * each) / 100 - (dear - cheap));
  },
});

export const figureTemplates: Template<McqQuestion>[] = [sideBySide, lost, rework, cash, stores, freight, people, automate, dock, pool].map(twoMarks);
