/**
 * K09 figure templates: stock with other uses, hours taken from other work, machines and costs that come in steps,
 * benefits given up, estimates to correct, and the point at which an answer turns. Each `check` works the figure
 * again from the printed question.
 */
import { table } from '@/content/rich';
import type { Template } from '../api';
import { COUNT, RUPEES, amounts, computedTextTemplate, count, err, figureTemplate, grab, percents, rupees, sum, val } from '../C/costing.shared';
import { signedErrors, twoMarks } from '../C/C22.shared';
import { PROFIT_FLIP, mix, pickFirm, profitMoves, word } from './K09.shared';

const nums = (s: string | undefined) => [...(s ?? '').matchAll(/\d[\d,]*/g)].map((m) => Number(m[0].replace(/,/g, '')));

// ---------------------------------------------------------------- c1

const adds = figureTemplate({
  id: 'K09.what-the-job-really-adds',
  conceptId: 'c1',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const f = pickFirm(rng);
    const [buy, casual, hire] = [1000 * rng.int(20, 60), 1000 * rng.int(8, 30), 1000 * rng.int(4, 18)];
    const [idle, rent, old] = [1000 * rng.int(9, 32), 1000 * rng.int(5, 21), 1000 * rng.int(4, 15)];
    const rise = 500 * rng.int(3, 14);
    const answer = buy + casual + hire + rise;
    const errors = mix(rng, answer, [
      err(answer + idle, 'Counted the wages of permanent workers who would be idle.', 'They are paid whether or not the job is taken.'),
      err(answer + old, 'Counted drawings that are paid for.', 'That sum is spent and cannot be had back.'),
      err(answer + rent, 'Counted the share of factory rent.', 'The rent of the factory stays the same.'),
      err(answer - hire, 'Left out the hire of the lathe because it is a fixed sum.', 'The lathe is hired only for this job.'),
      err(answer - rise, 'Left out the power, as overhead.', 'The power bill rises because of the job.'),
      err(answer + idle + rent + old, 'Added up the whole estimate.', 'Three of its lines do not change with the job.'),
    ]);
    if (errors === null) return null;
    return {
      text: `${f} is asked for a price for a special job. Its estimate is below. How much does the job really add to the firm’s costs?`,
      tables: [table(['Line of the estimate', 'Amount'], [
        ['Timber to be bought for the job', rupees(buy)],
        ['Drawings, made and paid for last month', rupees(old)],
        ['Wages of permanent workers, idle without the job', rupees(idle)],
        ['Wages of casual workers called for the job', rupees(casual)],
        ['Hire of a lathe for the job, a fixed sum', rupees(hire)],
        ['Rise in the power bill', rupees(rise)],
        ['Share of factory rent', rupees(rent)],
      ])],
      hints: ['Go down the lines. Which sums would not be paid if the job were refused?'],
      working: [
        { title: 'Lines that hang on the job', text: `${rupees(buy)} + ${rupees(casual)} + ${rupees(hire)} + ${rupees(rise)} = ${rupees(answer)}` },
        { title: 'Lines left out', text: 'The drawings are paid for. The permanent workers and the rent are paid in any case.' },
      ],
      explanation: `The job adds ${rupees(answer)}. The hire is a fixed sum, but it comes only with the job.`,
      answer,
      errors,
    };
  },
  check: (q) => val(q, 'Timber to be bought for the job') + val(q, 'Wages of casual workers called for the job') + val(q, 'Hire of a lathe for the job, a fixed sum') + val(q, 'Rise in the power bill'),
});

// ---------------------------------------------------------------- c2

const FINISH = (x: number) => (x > 0 ? `Finish it: better by ${rupees(x)}` : `Stop now: better by ${rupees(-x)}`);
const finish = computedTextTemplate({
  id: 'K09.finish-or-stop',
  conceptId: 'c2',
  difficulty: 'complex',
  build(rng) {
    const f = pickFirm(rng);
    const spent = 1000 * rng.int(90, 240);
    const [wages, stock, sold] = [1000 * rng.int(20, 60), 1000 * rng.int(10, 40), 1000 * rng.int(15, 60)];
    const cost = stock + 1000 * rng.int(6, 25);
    const penalty = 1000 * rng.int(5, 30);
    const stop = sold + stock - penalty;
    const answer = 1000 * rng.pick([-1, 1]) * rng.int(4, 30);
    const due = stop + wages + answer;
    if (due < 30_000 || due > spent || stop <= 0) return null;
    const errors = signedErrors(rng, answer, [
      err(answer - spent, 'Took off the money already spent.', 'It is spent under both choices.'),
      err(answer + stock, 'Left out what the material in store would fetch.', 'If the job stops, that material can be sold.', true),
      err(answer - (cost - stock), 'Charged the material at the price paid for it.', 'Using it gives up only what a buyer would pay now.'),
      err(answer - 2 * penalty, 'Counted the penalty against finishing.', 'It is due only if the job is stopped.'),
      err(answer - penalty, 'Left out the penalty.', 'Stopping costs the firm this sum, so finishing saves it.'),
      err(answer + sold, 'Left out what the unfinished work would fetch.', 'It can be sold only if the job is stopped.'),
    ], FINISH, { mistake: 'Compared the right sums but picked the wrong choice.', why: 'The choice that leaves the firm with more money is better.' });
    if (errors === null) return null;
    return {
      text: `${f} has spent ${rupees(spent)} on an order that is half done. The buyer will pay ${rupees(due)} when it is finished, and nothing before. To finish, the firm must pay ${rupees(wages)} more in wages and use material that is already in its store. The material cost ${rupees(cost)} and could be sold today for ${rupees(stock)}. If the firm stops now, the unfinished work can be sold for ${rupees(sold)}, and the buyer is owed a penalty of ${rupees(penalty)}. What should the firm do?`,
      hints: ['What money comes in and goes out from today if the firm finishes? And if it stops?'],
      working: [
        { title: 'Finish', text: `${rupees(due)} − ${rupees(wages)} = ${rupees(due - wages)}` },
        { title: 'Stop', text: `${rupees(sold)} + ${rupees(stock)} − ${rupees(penalty)} = ${rupees(stop)}` },
        { title: 'Difference', text: FINISH(answer) },
      ],
      explanation: `${FINISH(answer)}. The ${rupees(spent)} already spent is the same under both choices.`,
      correct: FINISH(answer),
      errors,
    };
  },
  check(q) {
    const [, due, wages, , stock, sold, penalty] = amounts(q) as [number, number, number, number, number, number, number];
    return FINISH(due - wages - (sold + stock - penalty));
  },
});

// ---------------------------------------------------------------- c3

const noUse = figureTemplate({
  id: 'K09.stock-with-no-other-use',
  conceptId: 'c3',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const [f, stuff] = [pickFirm(rng), rng.pick(['bronze strip', 'teak plank', 'nylon cord', 'glass fibre', 'canvas', 'copper tape'])];
    const [need, have] = [rng.step(500, 1200, 50), rng.step(200, 450, 50)];
    const sale = rng.int(18, 60);
    const freight = rng.int(2, 6);
    const [paid, now] = [sale + rng.int(12, 40), sale + rng.int(20, 60)];
    if (paid === now) return null;
    const answer = have * (sale - freight) + (need - have) * now;
    const errors = mix(rng, answer, [
      err(have * sale + (need - have) * now, 'Left out the freight that a sale would cost.', 'The firm would keep only the price less the freight.'),
      err(need * now, 'Took today’s buying price for the stock as well.', 'The stock has no other use, so it would not be bought again.'),
      err(have * paid + (need - have) * now, 'Took the price paid for the stock.', 'That sum is spent.'),
      err((need - have) * now, 'Took the stock as free.', 'It could be sold, and the job gives that up.'),
      err(have * (sale + freight) + (need - have) * now, 'Added the freight to the sale price.', 'The firm would pay the freight out of the sale price.'),
    ]);
    if (errors === null) return null;
    return {
      text: `A job at ${f} needs ${count(need)} kg of ${stuff}. The firm holds ${count(have)} kg, left from a cancelled order, and has no other use for it. The stock cost ${rupees(paid)} a kg. A dealer would pay ${rupees(sale)} a kg for it, but the firm would have to pay freight of ${rupees(freight)} a kg to send it there. To buy more costs ${rupees(now)} a kg today. What is the relevant cost of the ${stuff} for the job?`,
      hints: ['What would happen to the stock without the job? What must be bought?'],
      working: [
        { title: 'From stock', text: `${count(have)} × (${rupees(sale)} − ${rupees(freight)}) = ${rupees(have * (sale - freight))}` },
        { title: 'To be bought', text: `${count(need - have)} × ${rupees(now)} = ${rupees((need - have) * now)}` },
        { title: 'Relevant cost', text: `${rupees(have * (sale - freight))} + ${rupees((need - have) * now)} = ${rupees(answer)}` },
      ],
      explanation: `The relevant cost is ${rupees(answer)}. The stock is charged at what a sale would leave the firm, and the rest at today’s price.`,
      answer,
      errors,
    };
  },
  check(q) {
    const [, sale, freight, now] = amounts(q) as [number, number, number, number];
    const [need, have] = [grab(q, /needs ([\d,]+) kg/), grab(q, /holds ([\d,]+) kg/)];
    return need * now - have * (now - sale + freight);
  },
});

const substitute = figureTemplate({
  id: 'K09.stock-that-replaces-another',
  conceptId: 'c3',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const f = pickFirm(rng);
    const have = rng.step(200, 600, 50);
    const [sale, now] = [rng.int(20, 50), rng.int(70, 110)];
    const units = rng.step(150, 500, 50);
    const price = rng.int(25, 90);
    const adapt = 500 * rng.int(4, 16);
    const [sell, save] = [have * sale, units * price - adapt];
    const answer = Math.max(sell, save);
    const other = Math.min(sell, save);
    if (other < 4000 || answer - other < 1000 || answer > have * now * 0.95) return null;
    const wins = save > sell;
    const errors = mix(rng, answer, [
      err(other, wins ? 'Took the sale value.' : 'Took the saving on the other material.', 'The job gives up the better of the two uses.'),
      err(units * price, 'Left out the cost of adapting the stock.', 'The saving is what the other material costs, less the adapting.'),
      err(have * now, 'Took today’s buying price.', 'The firm would not buy this material again.'),
      err(sell + save, 'Added the two uses.', 'The same stock can serve only one of them.'),
      err(units * price + adapt, 'Added the cost of adapting to the saving.', 'It would be spent to win the saving.'),
    ]);
    if (errors === null) return null;
    return {
      text: `${f} holds ${count(have)} kg of an alloy that it no longer uses in regular work. A special job would use all of it. Without the job, the firm could do one of two things:\n\n- sell the alloy at ${rupees(sale)} a kg;\n- spend ${rupees(adapt)} on adapting it, and use it in place of ${count(units)} castings that are about to be bought at ${rupees(price)} each.\n\nNew alloy costs ${rupees(now)} a kg. What is the relevant cost of the alloy for the job?`,
      hints: ['Work out what the firm gains from each of the two uses. Which one is lost?'],
      working: [
        { title: 'Sell it', text: `${count(have)} × ${rupees(sale)} = ${rupees(sell)}` },
        { title: 'Use it in place of the castings', text: `${count(units)} × ${rupees(price)} − ${rupees(adapt)} = ${rupees(save)}` },
        { title: 'Better use given up', text: rupees(answer) },
      ],
      explanation: `The relevant cost is ${rupees(answer)}. Without the job the firm would ${wins ? 'put the alloy in place of the castings' : 'sell the alloy'}, as that is worth more.`,
      answer,
      errors,
    };
  },
  check(q) {
    const [sale, adapt, price] = amounts(q) as [number, number, number];
    return Math.max(grab(q, /holds ([\d,]+) kg/) * sale, grab(q, /place of ([\d,]+) castings/) * price - adapt);
  },
});

// ---------------------------------------------------------------- c4

const moved = figureTemplate({
  id: 'K09.hours-taken-from-other-work',
  conceptId: 'c4',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const f = pickFirm(rng);
    const [t, wage] = [rng.int(2, 5), 10 * rng.int(8, 20)];
    const [need, idle] = [rng.step(300, 700, 20), rng.step(60, 200, 20)];
    const rest = need - idle;
    // The hours moved are those of whole units of the product.
    if (rest % t !== 0) return null;
    const net = 10 * rng.int(4, 16);
    const before = wage + net;
    const [material, other] = [10 * rng.int(15, 50), 10 * rng.int(3, 12)];
    const price = before * t + material + other;
    const answer = rest * before;
    const errors = mix(rng, answer, [
      err(rest * net, 'Took the contribution after wages.', 'The workers are paid in any case, so the wages are lost as well as the contribution.'),
      err(need * before, 'Took all the hours from the other work.', 'Some of the hours are idle, and nothing is lost by using them.'),
      err(rest * (before + wage), 'Added the wages to a contribution that still holds them.', 'The contribution before wages has not been reduced by them.'),
      err(need * wage, 'Charged the hours at the wage rate.', 'The wage does not change. What changes is the other work.'),
      err(rest * before + idle * wage, 'Charged the idle hours at the wage rate.', 'Those hours are paid for already and have no other use.'),
    ]);
    if (errors === null) return null;
    return {
      text: `A job at ${f} needs ${count(need)} hours of permanent skilled workers. Only ${count(idle)} of these hours are idle. The rest must come from work on a product that sells as fast as it is made. The table shows one unit of that product. What is the relevant cost of the skilled labour for the job?`,
      tables: [table(['One unit of the product', 'Amount'], [
        ['Selling price', rupees(price)],
        ['Material', rupees(material)],
        [`Skilled labour, ${t} hours at ${rupees(wage)}`, rupees(t * wage)],
        ['Other variable cost', rupees(other)],
      ])],
      conventions: ['Permanent workers get the same pay in every case. No other skilled workers can be found.'],
      hints: ['What does an hour bring in from the product, if the wage has to be paid anyway?'],
      working: [
        { title: 'A unit brings, before wages', text: `${rupees(price)} − ${rupees(material)} − ${rupees(other)} = ${rupees(before * t)}` },
        { title: 'For an hour', text: `${rupees(before * t)} ÷ ${t} = ${rupees(before)}` },
        { title: 'Hours moved', text: `${count(need)} − ${count(idle)} = ${count(rest)}` },
        { title: 'Relevant cost', text: `${count(rest)} × ${rupees(before)} = ${rupees(answer)}` },
      ],
      explanation: `The skilled labour costs the firm ${rupees(answer)}: what the hours moved would have earned, with the wages still in it.`,
      answer,
      errors,
    };
  },
  check(q) {
    const labour = (q.prompt.tables?.[0]?.rows ?? []).find((r) => (r[0] ?? '').startsWith('Skilled'));
    const [hours] = nums(labour?.[0]) as [number];
    return ((grab(q, /needs ([\d,]+) hours/) - grab(q, /Only ([\d,]+) of these/)) * (val(q, 'Selling price') - val(q, 'Material') - val(q, 'Other variable cost'))) / hours;
  },
});

const sources = figureTemplate({
  id: 'K09.cheapest-way-to-find-hours',
  conceptId: 'c4',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const f = pickFirm(rng);
    const [wage, extra] = [20 * rng.int(4, 9), rng.pick([50, 75, 100])];
    const over = (wage * (100 + extra)) / 100;
    const [need, idle, most] = [rng.step(400, 800, 20), rng.step(60, 160, 20), rng.step(100, 200, 20)];
    const rest = need - idle;
    const earn = over + rng.pick([-1, 1, 1]) * rng.int(10, 40);
    if (rest <= most + 40 || earn < wage * 0.8) return null;
    const first = over < earn ? most : 0;
    const answer = first * over + (rest - first) * earn;
    const errors = mix(rng, answer, [
      over < earn
        ? err(rest * earn, 'Took all the hours from the usual work.', `An hour of overtime costs ${rupees(over)}, which is less than an hour of the usual work earns.`)
        : err(most * over + (rest - most) * earn, 'Used the overtime first.', `An hour of overtime costs ${rupees(over)}. An hour of the usual work earns less than that.`),
      err(rest * over, 'Put all the hours into overtime.', `No more than ${count(most)} hours of overtime can be worked.`),
      err(answer + idle * wage, 'Charged the idle hours at the usual wage.', 'They are paid for already.'),
      err(first * (over - wage) + (rest - first) * earn, 'Counted only the premium on overtime.', 'Overtime hours are paid in full on top of the monthly pay.'),
      err(first * over + (rest - first) * (earn + wage), 'Added the wage to the hours moved.', 'The wage is paid in any case. Only the earnings are lost.'),
      err(first * over + (need - first) * earn, 'Forgot the idle hours.', 'They can be used first, and they cost nothing.'),
    ]);
    if (errors === null) return null;
    return {
      text: `A job at ${f} needs ${count(need)} hours of its permanent technicians, whose monthly pay works out to ${rupees(wage)} an hour. They have ${count(idle)} idle hours. The other hours can come from overtime, from their usual work, or from both. Overtime is limited to ${count(most)} hours and is paid at the usual rate plus ${extra}%. Each hour of the usual work earns ${rupees(earn)} before their pay. What is the lowest relevant cost of these hours for the job?`,
      conventions: ['Monthly pay is the same in every case. Overtime is paid on top of it.'],
      hints: ['Which hours are free? Of the other two sources, which costs less for an hour?'],
      working: [
        { title: 'Free hours first', text: `${count(need)} − ${count(idle)} = ${count(rest)} hours still to find` },
        { title: 'An hour of overtime', text: `${rupees(wage)} + ${extra}% = ${rupees(over)}, against ${rupees(earn)} lost for an hour of the usual work` },
        { title: 'Cheapest mix', text: first > 0 ? `${count(first)} × ${rupees(over)} + ${count(rest - first)} × ${rupees(earn)} = ${rupees(answer)}` : `Take all from the usual work: ${count(rest)} × ${rupees(earn)} = ${rupees(answer)}` },
      ],
      explanation: `The lowest cost is ${rupees(answer)}. ${first > 0 ? 'Overtime is cheaper than losing the usual work, but there is not enough of it.' : 'Overtime costs more than the usual work earns, so it is not worth using.'}`,
      answer,
      errors,
    };
  },
  check(q) {
    const [wage, earn] = amounts(q) as [number, number];
    const over = wage * (1 + (percents(q)[0] ?? NaN) / 100);
    const rest = grab(q, /needs ([\d,]+) hours/) - grab(q, /have ([\d,]+) idle/);
    const most = grab(q, /limited to ([\d,]+) hours/);
    return Math.min(...[0, most].map((o) => o * over + (rest - o) * earn));
  },
});

// ---------------------------------------------------------------- c5

const machine = figureTemplate({
  id: 'K09.machine-used-on-a-job',
  conceptId: 'c5',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const [f, months] = [pickFirm(rng), rng.int(2, 5)];
    const fall = 500 * rng.int(6, 24);
    const after = 1000 * rng.int(30, 80);
    const now = after + fall;
    const [idle, busy] = [100 * rng.int(4, 12), 100 * rng.int(15, 40)];
    const move = 500 * rng.int(3, 12);
    const dep = 500 * rng.int(4, 9);
    const answer = fall + months * (busy - idle) + move;
    const errors = mix(rng, answer, [
      err(answer + months * idle, 'Counted the whole upkeep of the machine at work.', 'Part of it is paid while the machine stands idle.'),
      err(months * dep + months * (busy - idle) + move, 'Took depreciation in place of the fall in sale value.', 'Depreciation spreads an old price. The fall in sale value is what the job costs.'),
      err(answer + months * dep, 'Added depreciation as well.', 'It is only an entry for a price paid earlier.'),
      err(answer - fall, 'Left out the fall in sale value.', 'The firm could sell the machine for more if the job did not use it.'),
      err(fall + (busy - idle) + move, 'Counted the extra upkeep for one month.', `The machine is on the job for ${word(months)} months.`),
    ]);
    if (errors === null) return null;
    return {
      text: `${f} owns a press that is standing idle. It could be sold today for ${rupees(now)}. A job would use it for ${word(months)} months, after which it could be sold for ${rupees(after)}. Its upkeep is ${rupees(idle)} a month when idle and ${rupees(busy)} a month at work. Moving it to the job’s site costs ${rupees(move)}. The books charge depreciation of ${rupees(dep)} a month. What is the relevant cost of using the press on the job?`,
      conventions: ['Without the job the press would be kept, idle, and its sale value would not change over these months.'],
      hints: ['Which of these sums would be different without the job?'],
      working: [
        { title: 'Fall in sale value', text: `${rupees(now)} − ${rupees(after)} = ${rupees(fall)}` },
        { title: 'Extra upkeep', text: `${months} × (${rupees(busy)} − ${rupees(idle)}) = ${rupees(months * (busy - idle))}` },
        { title: 'With the move', text: `${rupees(fall)} + ${rupees(months * (busy - idle))} + ${rupees(move)} = ${rupees(answer)}` },
      ],
      explanation: `The press costs the job ${rupees(answer)}. Depreciation is left out, as no money is spent or lost through it.`,
      answer,
      errors,
    };
  },
  check(q) {
    const [now, after, idle, busy, move] = amounts(q) as [number, number, number, number, number];
    const months = ['two', 'three', 'four', 'five'].indexOf(/use it for (\w+) months/.exec(q.prompt.text)?.[1] ?? '') + 2;
    return now + months * busy + move - after - months * idle;
  },
});

const steps = figureTemplate({
  id: 'K09.steps-an-order-adds',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const f = pickFirm(rng);
    const [span, foremen] = [rng.pick([12, 15, 20, 25]), rng.int(2, 4)];
    const workers = span * foremen - rng.int(1, 6);
    const more = rng.int(span - 4, 2 * span - 2);
    const newForemen = Math.ceil((workers + more) / span) - foremen;
    const [run, machines] = [rng.pick([400, 500, 600, 800]), rng.int(3, 6)];
    const now = run * machines - rng.step(50, 250, 50);
    const order = rng.step(run - 100, 2 * run, 50);
    const newMachines = Math.ceil((now + order) / run) - machines;
    const [pay, hire] = [1000 * rng.int(18, 34), 1000 * rng.int(6, 15)];
    if (newForemen < 1 || newMachines < 1) return null;
    const answer = newForemen * pay + newMachines * hire;
    const errors = mix(rng, answer, [
      err(Math.ceil(more / span) * pay + Math.ceil(order / run) * hire, 'Forgot the room left in the present steps.', 'The present supervisors and machines can still take on a little more.'),
      err((more * pay) / span + (order * hire) / run, 'Charged only the used part of each step.', 'A supervisor or a machine cannot be taken on in part.'),
      err(newForemen * pay, 'Left out the machines.', 'The present machines cannot make the order as well.'),
      err(newMachines * hire, 'Left out the supervisors.', 'The present supervisors cannot watch all the workers.'),
      err((foremen + newForemen) * pay + (machines + newMachines) * hire, 'Charged all the supervisors and machines.', 'Those already there are paid for without the order.'),
      err((newForemen + 1) * pay + newMachines * hire, 'Took on one supervisor too many.', 'Divide all the workers by the number that one supervisor can watch.'),
    ]);
    if (errors === null) return null;
    return {
      text: `${f} makes ${count(now)} units a month on ${word(machines)} hired machines, with ${workers} workers and ${word(foremen)} supervisors. A machine can make ${count(run)} units a month. A supervisor can watch no more than ${span} workers. An order for next month calls for ${count(order)} more units and ${more} more workers. A machine is hired at ${rupees(hire)} a month, and a supervisor is paid ${rupees(pay)}. How much does the order add to supervision and machine hire?`,
      conventions: ['The usual output goes on. Machines and supervisors are taken for a whole month.'],
      hints: ['How many supervisors do all the workers need? How many are there now?'],
      working: [
        { title: 'Supervisors', text: `${workers} + ${more} = ${workers + more} workers need ${foremen + newForemen}, so ${newForemen} more: ${rupees(newForemen * pay)}` },
        { title: 'Machines', text: `${count(now)} + ${count(order)} = ${count(now + order)} units need ${machines + newMachines}, so ${newMachines} more: ${rupees(newMachines * hire)}` },
        { title: 'Added by the order', text: `${rupees(newForemen * pay)} + ${rupees(newMachines * hire)} = ${rupees(answer)}` },
      ],
      explanation: `The order adds ${rupees(answer)}. These costs do not rise with each unit, but in whole steps.`,
      answer,
      errors,
    };
  },
  check(q) {
    const t = q.prompt.text;
    const names = ['no', 'one', 'two', 'three', 'four', 'five', 'six'];
    const [machines, foremen] = [names.indexOf(/on (\w+) hired/.exec(t)?.[1] ?? ''), names.indexOf(/and (\w+) supervisors/.exec(t)?.[1] ?? '')];
    const [hire, pay] = amounts(q) as [number, number];
    let [m, s] = [machines, foremen];
    while (m * grab(q, /can make ([\d,]+)/) < grab(q, /makes ([\d,]+)/) + grab(q, /calls for ([\d,]+)/)) m += 1;
    while (s * grab(q, /more than (\d+) workers/) < grab(q, /with (\d+) workers/) + grab(q, /and (\d+) more workers/)) s += 1;
    return (m - machines) * hire + (s - foremen) * pay;
  },
});

// ---------------------------------------------------------------- c6

const oldStock = figureTemplate({
  id: 'K09.best-use-of-old-stock',
  conceptId: 'c6',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const f = pickFirm(rng);
    const nets = rng.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]).slice(0, 3).map((x) => 1000 * (x * 3 + rng.int(6, 8)));
    const [scrap, rework, use] = nets as [number, number, number];
    const [cost, adapt] = [1000 * rng.int(6, 30), 1000 * rng.int(3, 15)];
    const paid = Math.max(...nets) + 1000 * rng.int(20, 60);
    const order = [...nets].sort((a, b) => b - a) as [number, number, number];
    const answer = order[1];
    const errors = mix(rng, answer, [
      err(order[0], 'Gave the gain of the best use itself.', 'The opportunity cost is what the firm gives up by choosing it.'),
      err(order[1] + order[2], 'Added the gains of both the other uses.', 'The stock could have served only one of them.'),
      err(order[0] - order[1], 'Gave the difference between the best and the next best use.', 'That is the net advantage of the best use. The opportunity cost is the whole gain given up.'),
      err(order[2], 'Took the poorest use.', 'The next best use is the one given up.'),
      err(paid - order[0], 'Compared with the price paid.', 'The price paid is a sunk cost.'),
    ]);
    if (errors === null) return null;
    return {
      text: `${f} has a lot of old stock that cost ${rupees(paid)}. It can be used in one of three ways. As scrap it fetches ${rupees(scrap)}. Reworked at a cost of ${rupees(cost)}, it sells for ${rupees(rework + cost)}. Adapted at a cost of ${rupees(adapt)}, it saves the firm from buying a material for ${rupees(use + adapt)}. The firm takes the best of the three. What is the opportunity cost of that choice?`,
      hints: ['Find the net gain of each use. Which one is given up?'],
      working: [
        { title: 'Scrap', text: rupees(scrap) },
        { title: 'Rework', text: `${rupees(rework + cost)} − ${rupees(cost)} = ${rupees(rework)}` },
        { title: 'Adapt', text: `${rupees(use + adapt)} − ${rupees(adapt)} = ${rupees(use)}` },
        { title: 'Next best use', text: rupees(answer) },
      ],
      explanation: `The best use brings ${rupees(order[0])}, and the next best would bring ${rupees(answer)}. That second sum is the opportunity cost.`,
      answer,
      errors,
    };
  },
  check(q) {
    const [, scrap, cost, sells, adapt, saves] = amounts(q) as [number, number, number, number, number, number];
    return [scrap, sells - cost, saves - adapt].sort((a, b) => b - a)[1] as number;
  },
});

const givenUp = figureTemplate({
  id: 'K09.given-up-by-the-choice',
  conceptId: 'c6',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [f, hours] = [pickFirm(rng), rng.pick([1200, 1800, 2400])];
    const names = ['A', 'B', 'C', 'D'];
    const rows = names.map((name) => {
      const [t, each] = [rng.pick([1, 2, 3, 4]), 5 * rng.int(6, 40)];
      const can = hours / t;
      const asked = rng.step(Math.max(100, Math.round(can * 0.6 / 50) * 50), Math.round((can * 1.4) / 50) * 50, 50);
      const variable = 10 * rng.int(4, 20);
      return { name, t, each, variable, can, asked, all: Math.min(can, asked) * each, lost: Math.max(0, asked - can) * each };
    });
    const at = rng.int(0, 3);
    const own = rows[at] as (typeof rows)[number];
    const rest = rows.filter((r) => r !== own).sort((a, b) => b.all - a.all) as [typeof own, typeof own, typeof own];
    const answer = rest[0].all;
    const wide = rest.map((r) => r.asked * r.each).sort((a, b) => b - a)[0] as number;
    if (rest[0].all - rest[1].all < answer * 0.05 || Math.abs(own.all - answer) < answer * 0.05 || own.all * 4 < answer || rest[2].all * 6 < answer || new Set(rows.map((r) => r.t)).size < 3) return null;
    const errors = mix(rng, answer, [
      err(own.lost, `Took the sales of ${own.name} that the hours cannot meet.`, 'The opportunity cost is the gain of the next best product, not a shortage of the one chosen.'),
      err(sum(rest.map((r) => r.all)), 'Added the contributions of all three other products.', 'Only one of them could have been made.'),
      err(own.all, `Gave the contribution of ${own.name} itself.`, 'What is given up comes from the products not made.'),
      err(rest[1].all, 'Took the wrong product as the best of the others.', 'Work out units × contribution for each of the other three.'),
      err(wide, 'Took all the units that could be sold.', 'The hours may not be enough to make them all.'),
    ]);
    if (errors === null) return null;
    return {
      text: `${f} has ${count(hours)} machine hours for the season and can make only one of four products in it, because the plant has to be set up for the whole season. It chooses product ${own.name}. What is the opportunity cost of this choice?`,
      tables: [table(['Product', 'Price', 'Variable cost', 'Hours a unit', 'Units that can be sold'], rows.map((r) => [r.name, rupees(r.each + r.variable), rupees(r.variable), String(r.t), count(r.asked)]))],
      conventions: ['Fixed cost is the same whichever product is made.'],
      hints: ['For each other product: the lower of what can be made and what can be sold, times its contribution.'],
      working: rest.map((r) => ({ title: `Product ${r.name}`, text: `${count(Math.min(r.can, r.asked))} units × ${rupees(r.each)} = ${rupees(r.all)}` })),
      explanation: `By choosing ${own.name} the firm gives up product ${rest[0].name}, the best of the others, and its ${rupees(answer)}. ${own.all > answer ? `The choice is right: ${own.name} brings ${rupees(own.all)}.` : `The choice is wrong: ${own.name} brings only ${rupees(own.all)}.`}`,
      answer,
      errors,
    };
  },
  check(q) {
    const own = /chooses product (\w)/.exec(q.prompt.text)?.[1];
    const hours = grab(q, /has ([\d,]+) machine hours/);
    return Math.max(...['A', 'B', 'C', 'D'].filter((x) => x !== own).map((x) => Math.min(hours / val(q, x, 3), val(q, x, 4)) * (val(q, x, 1) - val(q, x, 2))));
  },
});

// ---------------------------------------------------------------- c7

const lowest = figureTemplate({
  id: 'K09.lowest-price-after-correction',
  conceptId: 'c7',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const f = pickFirm(rng);
    const kg = rng.step(200, 600, 50);
    const [paid, now] = [rng.int(60, 110), rng.int(60, 130)];
    const casual = 1000 * rng.int(8, 24);
    const idlePay = 1000 * rng.int(5, 20);
    const skilled = 1000 * rng.int(12, 30);
    const lost = skilled + 1000 * rng.int(4, 18);
    const overhead = 1000 * rng.int(15, 45);
    const more = 1000 * rng.int(3, 11);
    if (Math.abs(paid - now) < 8) return null;
    const answer = kg * now + casual + lost + more;
    const errors = mix(rng, answer, [
      err(kg * paid + casual + lost + more, 'Left the material at the price paid.', 'It is in regular use and must be bought again at today’s price.'),
      err(answer + idlePay, 'Kept the pay of the idle workers.', 'They are paid whether or not the job is taken.'),
      err(kg * now + casual + skilled + more, 'Left skilled labour at its pay.', 'The work it leaves would have brought in more than that.'),
      err(answer + skilled, 'Added the skilled pay to the earnings lost.', 'The earnings lost are before pay, so the pay is in them already.'),
      err(answer - more + overhead, 'Kept the overhead charged by the rate.', 'Only the overhead that the job adds is counted.'),
      err(answer - more, 'Left out all the overhead.', 'A part of it does rise with the job.'),
    ]);
    if (errors === null) return null;
    return {
      text: `The estimate of ${f} for a job is below. An assistant finds these facts:\n\n- the ${count(kg)} kg of material are in regular use and now cost ${rupees(now)} a kg;\n- the skilled workers are permanent and would leave work that earns ${rupees(lost)} before their pay;\n- of the unskilled pay, ${rupees(idlePay)} is for permanent workers who would be idle, and the rest is for casual workers;\n- only ${rupees(more)} of the overhead is added by the job.\n\nWhat is the lowest price that would leave the firm no worse off?`,
      tables: [table(['Estimate', 'Amount'], [
        [`Material, ${count(kg)} kg at the ${rupees(paid)} paid for it`, rupees(kg * paid)],
        ['Skilled labour', rupees(skilled)],
        ['Unskilled labour', rupees(casual + idlePay)],
        ['Overhead', rupees(overhead)],
        ['Total', rupees(kg * paid + skilled + casual + idlePay + overhead)],
      ])],
      hints: ['Correct the four lines one by one, then add.'],
      working: [
        { title: 'Material', text: `${count(kg)} × ${rupees(now)} = ${rupees(kg * now)}` },
        { title: 'Skilled labour', text: `Earnings lost, ${rupees(lost)}` },
        { title: 'Unskilled labour', text: `${rupees(casual + idlePay)} − ${rupees(idlePay)} = ${rupees(casual)}` },
        { title: 'Lowest price', text: `${rupees(kg * now)} + ${rupees(lost)} + ${rupees(casual)} + ${rupees(more)} = ${rupees(answer)}` },
      ],
      explanation: `At ${rupees(answer)} the firm is just as well off with the job as without it. Any price above that adds to profit.`,
      answer,
      errors,
    };
  },
  check(q) {
    const [now, lost, idle, more] = amounts(q) as [number, number, number, number];
    return grab(q, /the ([\d,]+) kg of material/) * now + lost + val(q, 'Unskilled labour') - idle + more;
  },
});

const contract = computedTextTemplate({
  id: 'K09.gain-on-a-contract',
  conceptId: 'c7',
  difficulty: 'complex',
  build(rng) {
    const f = pickFirm(rng);
    const [ordered, resale] = [1000 * rng.int(40, 80), 1000 * rng.int(15, 38)];
    const bought = 1000 * rng.int(20, 60);
    const [skilled, stand] = [1000 * rng.int(40, 80), 1000 * rng.int(22, 39)];
    const [rent, storage] = [1000 * rng.int(6, 20), 1000 * rng.int(8, 26)];
    if (Math.abs(rent - storage) < 2000) return null;
    const space = Math.max(rent, storage);
    const cost = resale + bought + stand + space;
    const answer = 1000 * rng.pick([-1, 1]) * rng.int(5, 24);
    const price = cost + answer;
    const errors = signedErrors(rng, answer, [
      err(answer - (ordered - resale), 'Charged the cloth at the contract price.', 'The mill must be paid in any case. The contract takes away only the sale of the cloth.', true),
      err(answer - (skilled - stand), 'Charged the pay of the tailors.', 'Their pay goes on in any case. What is added is the pay of those who take their place.'),
      err(answer - Math.min(rent, storage), 'Counted both uses of the shed.', 'Without the contract the shed would serve one use only.'),
      err(answer + space - Math.min(rent, storage), 'Took the poorer use of the shed.', 'The better use is the one given up.'),
      err(answer + resale, 'Took the cloth as free.', 'It could be sold.'),
      err(answer + space, 'Took the shed as free.', 'It has another use.'),
    ], profitMoves, PROFIT_FLIP);
    if (errors === null) return null;
    return {
      text: `${f} is offered ${rupees(price)} to make tents for a fair. The contract would use:\n\n- cloth on order from a mill at ${rupees(ordered)}. The order cannot be cancelled. Without the contract the cloth would be sold for ${rupees(resale)};\n- poles and rope to be bought for ${rupees(bought)};\n- its permanent tailors, paid ${rupees(skilled)} for the time. Substitutes at ${rupees(stand)} would do their usual work;\n- its own shed, which could be let for ${rupees(rent)}, or else used to store goods and save ${rupees(storage)} of outside storage.\n\nWhat does the contract do to profit?`,
      hints: ['For each item, ask what the firm pays or loses only because of the contract.'],
      working: [
        { title: 'Relevant cost', text: `${rupees(resale)} + ${rupees(bought)} + ${rupees(stand)} + ${rupees(space)} = ${rupees(cost)}` },
        { title: 'Against the price', text: `${rupees(price)} is ${answer > 0 ? 'more' : 'less'} by ${rupees(Math.abs(answer))}` },
      ],
      explanation: `${profitMoves(answer)}, so the firm should ${answer > 0 ? 'take' : 'refuse'} the contract at this price. The mill and the tailors are paid in any case.`,
      correct: profitMoves(answer),
      errors,
    };
  },
  check(q) {
    const [price, , resale, bought, , stand, rent, storage] = amounts(q) as [number, number, number, number, number, number, number, number];
    return profitMoves(price - resale - bought - stand - Math.max(rent, storage));
  },
});

// ---------------------------------------------------------------- c8

const turning = figureTemplate({
  id: 'K09.stock-price-at-which-the-job-fails',
  conceptId: 'c8',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const f = pickFirm(rng);
    const kg = 10 * rng.int(20, 60);
    const [now, turn] = [rng.int(30, 70), rng.int(75, 130)];
    const paid = rng.int(80, 140);
    const [buy, wages, guard, share] = [1000 * rng.int(15, 40), 1000 * rng.int(10, 30), kg * rng.int(12, 30), kg * rng.int(12, 40)];
    if (guard === share) return null;
    const price = kg * turn + buy + wages + guard;
    const margin = kg * (turn - now);
    const errors = mix(rng, turn, [
      err(turn - now, 'Gave the rise in the price of the stock, not the price.', 'Add it to the price that a dealer pays today.'),
      err((kg * turn - share) / kg, 'Charged the job with its share of rent.', 'The rent does not change with the job.'),
      err((kg * turn + guard) / kg, 'Left out the supervisor.', 'The supervisor is engaged only for the job.'),
      err((kg * turn + kg * now) / kg, 'Added today’s price to the turning price.', 'The sum left for the stock is divided by its weight, and nothing is added.'),
      err((kg * turn - kg * now) / kg + paid, 'Started from the price paid for the stock.', 'That price is a sunk cost.'),
    ]);
    if (errors === null) return null;
    return {
      text: `${f} is offered ${rupees(price)} for a job. The job would use ${count(kg)} kg of nickel wire that has no other use in the firm. The wire cost ${rupees(paid)} a kg, and a dealer would pay ${rupees(now)} a kg today. Other material must be bought for ${rupees(buy)}, casual wages are ${rupees(wages)}, and a supervisor would be engaged for ${rupees(guard)}. The job is also charged with ${rupees(share)} of rent. The dealer’s price is rising. At what price a kg for the wire would the job stop being worth taking?`,
      hints: ['How much of the price is left for the wire, after all other costs that the job brings?'],
      working: [
        { title: 'Other relevant cost', text: `${rupees(buy)} + ${rupees(wages)} + ${rupees(guard)} = ${rupees(buy + wages + guard)}` },
        { title: 'Left for the wire', text: `${rupees(price)} − ${rupees(buy + wages + guard)} = ${rupees(kg * turn)}` },
        { title: 'For a kg', text: `${rupees(kg * turn)} ÷ ${count(kg)} = ${rupees(turn)}` },
      ],
      explanation: `Above ${rupees(turn)} a kg the firm earns more by selling the wire. At today’s price the job adds ${rupees(margin)}.`,
      answer: turn,
      errors,
    };
  },
  check(q) {
    const [price, , , buy, wages, guard] = amounts(q) as [number, number, number, number, number, number];
    return (price - buy - wages - guard) / grab(q, /use ([\d,]+) kg/);
  },
});

const moreHours = figureTemplate({
  id: 'K09.hours-before-the-gain-is-gone',
  conceptId: 'c8',
  difficulty: 'medium',
  format: COUNT,
  build(rng) {
    const f = pickFirm(rng);
    const [hours, spare, wage] = [rng.step(200, 500, 20), rng.step(40, 160, 20), 10 * rng.int(8, 16)];
    const earn = wage + 10 * rng.int(3, 12);
    const taken = hours - spare;
    const more = rng.step(40, 200, 10);
    const other = 1000 * rng.int(20, 70);
    const price = other + (taken + more) * earn;
    const answer = hours + more;
    const errors = mix(rng, answer, [
      err(more, 'Gave the extra hours, not all the hours of the job.', 'The question asks how many hours the job may take in all.'),
      err(taken + more, 'Forgot the idle hours.', 'The first hours of the job are idle ones, and they cost nothing.'),
      err(spare + Math.round((price - other) / wage), 'Valued an hour at the wage.', 'The wage is paid in any case. An hour moved loses what it would earn.'),
      err(spare + Math.round((price - other) / (earn + wage)), 'Added the wage to the earnings lost.', 'The earnings are before wages, so the wage is in them already.'),
      err(taken + more - spare, 'Took the idle hours off twice.', 'They are added to the hours that the gain can pay for.'),
    ]);
    if (errors === null) return null;
    return {
      text: `${f} is offered ${rupees(price)} for a job. Its relevant cost, apart from skilled labour, is ${rupees(other)}. It is expected to take ${count(hours)} hours of permanent skilled workers, who are paid ${rupees(wage)} an hour. They have ${count(spare)} idle hours. All further hours come from other work, which earns ${rupees(earn)} an hour before wages. The estimate of ${count(hours)} hours is only a guess. How many hours may the job take before the firm would be better off without it?`,
      conventions: ['The workers get the same pay in every case.', 'Figures in the options are rounded to the nearest whole number.'],
      hints: ['What is left of the price for skilled labour? How many hours of other work does it pay for?'],
      working: [
        { title: 'Left for skilled labour', text: `${rupees(price)} − ${rupees(other)} = ${rupees(price - other)}` },
        { title: 'Hours of other work it pays for', text: `${rupees(price - other)} ÷ ${rupees(earn)} = ${count(taken + more)}` },
        { title: 'With the idle hours', text: `${count(taken + more)} + ${count(spare)} = ${count(answer)}` },
      ],
      explanation: `The job may take up to ${count(answer)} hours, which is ${count(more)} more than the guess. The report should say how safe that margin is.`,
      answer,
      errors,
    };
  },
  check(q) {
    const [price, other, , earn] = amounts(q) as [number, number, number, number];
    return grab(q, /have ([\d,]+) idle/) + (price - other) / earn;
  },
});

export const figureTemplates: Template[] = [adds, noUse, machine, oldStock, substitute, moved, steps, givenUp, moreHours, finish, sources, lowest, contract, turning].map((t) => twoMarks(t));
