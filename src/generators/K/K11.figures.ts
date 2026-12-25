/**
 * K11 figure templates: what a line really earns, links between products, closing for a season or for good, the
 * shut-down point, further processing with loss of weight and short hours, joint batches, and mixes with duties.
 * Each `check` works the figure again from the printed question.
 */
import { table } from '@/content/rich';
import type { Template } from '../api';
import { COUNT, RUPEES, amounts, computedTextTemplate, count, err, figureTemplate, grab, percents, rupees, sum, val } from '../C/costing.shared';
import { signedErrors, twoMarks } from '../C/C22.shared';
import { PROFIT_FLIP, WHOLE_PERCENT, mix, pickFirm, profitMoves } from './K09.shared';

const digits = (s: string) => Number(s.replace(/[^\d]/g, ''));
const K = 1000;

// ---------------------------------------------------------------- c1

const dropped = computedTextTemplate({
  id: 'K11.effect-of-dropping-a-line',
  conceptId: 'c1',
  difficulty: 'easy',
  build(rng) {
    const [f, line] = [pickFirm(rng), rng.pick(['bucket', 'stool', 'lantern', 'broom', 'tray', 'ladder'])];
    const [variable, own, shared] = [K * rng.int(120, 300), K * rng.int(20, 90), K * rng.int(30, 110)];
    const answer = K * rng.pick([-1, 1]) * rng.int(6, 40);
    const contribution = own - answer;
    const sales = variable + contribution;
    if (contribution < 8 * K || contribution >= own + shared - 3 * K || shared === own) return null;
    const errors = signedErrors(rng, answer, [
      err(answer + shared, 'Took all the fixed cost as saved.', 'The share of general cost goes on and falls on the other lines.', true),
      err(-contribution, 'Took no fixed cost as saved.', 'The cost of the line’s own supervisor and machines ends.'),
      err(shared - contribution, 'Took the shared cost as saved, and the line’s own cost as going on.', 'It is the other way round.'),
      err(own, 'Left out the contribution that is lost.', 'With the line, its sales go as well.'),
    ], profitMoves, PROFIT_FLIP);
    if (errors === null) return null;
    return {
      text: `The ${line} line of ${f} shows a loss of ${rupees(own + shared - contribution)} for the year. The figures are below. The firm thinks of giving the line up. Nothing else would be made in its place. What would this do to the yearly profit of the firm?`,
      tables: [table([`The ${line} line`, 'Amount'], [['Sales', rupees(sales)], ['Variable cost', rupees(variable)], ['Pay and hire for this line alone', rupees(own)], ['Share of general cost', rupees(shared)]])],
      conventions: ['The cost for this line alone would stop. General cost would not change.'],
      hints: ['What does the firm lose without the line? Which cost really stops?'],
      working: [
        { title: 'Contribution lost', text: `${rupees(sales)} − ${rupees(variable)} = ${rupees(contribution)}` },
        { title: 'Cost that stops', text: rupees(own) },
        { title: 'Effect', text: `${rupees(Math.max(own, contribution))} − ${rupees(Math.min(own, contribution))}: ${profitMoves(answer)}` },
      ],
      explanation: `${profitMoves(answer)}. The line ${answer > 0 ? 'does not even cover its own fixed cost' : 'covers its own fixed cost and leaves something for the general cost'}.`,
      correct: profitMoves(answer),
      errors,
    };
  },
  check: (q) => profitMoves(val(q, 'Pay and hire for this line alone') + val(q, 'Variable cost') - val(q, 'Sales')),
});

const successor = figureTemplate({
  id: 'K11.what-a-new-line-must-earn',
  conceptId: 'c1',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const f = pickFirm(rng);
    const [own, share] = [K * rng.int(20, 60), K * rng.int(15, 60)];
    const contribution = own + K * rng.int(8, 50);
    const [newOwn, once, years] = [K * rng.int(20, 80), 5 * K * rng.int(4, 16), rng.int(4, 5)];
    if (once % years !== 0 || own === newOwn) return null;
    const answer = contribution - own + newOwn + once / years;
    const errors = mix(rng, answer, [
      err(newOwn + once / years, 'Asked only that the new line covers its own cost.', 'It must also make good what the old line brings in now.'),
      err(contribution + newOwn + once / years, 'Took the old line’s contribution before its own fixed cost.', 'That cost ends with the old line.'),
      err(contribution - own + newOwn, 'Left out the fitting of the floor.', `It has to be earned back over ${years} years.`),
      err(contribution - own + newOwn + once, 'Charged the whole fitting to one year.', `The new line runs for ${years} years.`),
      err(answer + share, 'Added the share of general cost.', 'General cost is the same with either line.'),
    ]);
    if (errors === null) return null;
    return {
      text: `${f} makes a toy line that brings a contribution of ${rupees(contribution)} a year. Fixed cost of ${rupees(own)} a year is for this line alone, and it also bears ${rupees(share)} of general cost. The firm could give up the toys and use the floor for a line of kites for ${years} years. The kites would have fixed cost of their own of ${rupees(newOwn)} a year, and the floor would have to be fitted out for ${rupees(once)} once. What contribution must the kites bring each year so that the firm is no worse off?`,
      conventions: [`Spread the fitting evenly over the ${years} years. Leave out interest.`],
      hints: ['What does the firm give up with the toys, after the cost that ends with them?'],
      working: [
        { title: 'Given up with the toys', text: `${rupees(contribution)} − ${rupees(own)} = ${rupees(contribution - own)}` },
        { title: 'Cost of the kites', text: `${rupees(newOwn)} + ${rupees(once)} ÷ ${years} = ${rupees(newOwn + once / years)}` },
        { title: 'Contribution needed', text: `${rupees(contribution - own)} + ${rupees(newOwn + once / years)} = ${rupees(answer)}` },
      ],
      explanation: `The kites must bring ${rupees(answer)} a year. General cost plays no part, as it goes on with either line.`,
      answer,
      errors,
    };
  },
  check(q) {
    const [c, own, , newOwn, once] = amounts(q) as [number, number, number, number, number];
    return c - own + newOwn + once / grab(q, /for (\d+) years\. The kites/);
  },
});

// ---------------------------------------------------------------- c2

const linked = computedTextTemplate({
  id: 'K11.dropping-one-of-three-linked-products',
  conceptId: 'c2',
  difficulty: 'complex',
  build(rng) {
    const f = pickFirm(rng);
    const [a, b, c] = [10 * K * rng.int(12, 40), 10 * K * rng.int(10, 30), K * rng.int(20, 90)];
    const [down, up] = [5 * rng.int(1, 5), 5 * rng.int(1, 6)];
    const own = K * rng.int(20, 110);
    const share = K * rng.int(10, 60);
    const rent = K * rng.int(5, 25);
    const answer = own + rent + (b * up) / 100 - c - (a * down) / 100;
    if (Math.abs(answer) < 3000 || Math.abs(answer) > 60 * K || c - own - share >= 0) return null;
    const errors = signedErrors(rng, answer, [
      err(own + rent - c, 'Looked at product R alone.', 'Buyers of P and Q also change what they buy.', true),
      err(answer + share, 'Counted the share of general cost as saved.', 'It goes on.'),
      err(answer - (b * up) / 100, 'Left out the higher sales of Q.', 'Some buyers of R turn to Q.'),
      err(answer + (a * down) / 100, 'Left out the lower sales of P.', 'P is often bought together with R.'),
      err(answer - rent, 'Left out the rent of the shed.', 'It comes in only if R is given up.'),
    ], profitMoves, PROFIT_FLIP);
    if (errors === null) return null;
    return {
      text: `${f} sells three products. Product R shows a loss after a share of ${rupees(share)} of general cost. If R is given up, fixed cost of ${rupees(own)} for R alone would stop, and its shed could be let for ${rupees(rent)} a year. Some customers buy P only together with R, so sales of P would fall by ${down}%. Others would take Q in place of R, so sales of Q would rise by ${up}%. What would giving up R do to yearly profit?`,
      tables: [table(['Product', 'Contribution a year'], [['P', rupees(a)], ['Q', rupees(b)], ['R', rupees(c)]])],
      conventions: ['Prices and variable cost per unit stay the same. Nothing else changes.'],
      hints: ['List what is gained and what is lost, product by product.'],
      working: [
        { title: 'Gained', text: `${rupees(own)} + ${rupees(rent)} + ${up}% of ${rupees(b)} = ${rupees(own + rent + (b * up) / 100)}` },
        { title: 'Lost', text: `${rupees(c)} + ${down}% of ${rupees(a)} = ${rupees(c + (a * down) / 100)}` },
        { title: 'Effect', text: profitMoves(answer) },
      ],
      explanation: `${profitMoves(answer)}. The links with P and Q belong to the decision as much as the figures of R itself.`,
      correct: profitMoves(answer),
      errors,
    };
  },
  check(q) {
    const [, own, rent] = amounts(q) as [number, number, number];
    const [down, up] = percents(q) as [number, number];
    return profitMoves(own + rent + (val(q, 'Q') * up) / 100 - val(q, 'R') - (val(q, 'P') * down) / 100);
  },
});

// ---------------------------------------------------------------- c3

const SEASON = (x: number) => (x > 0 ? `Close for the season: better by ${rupees(x)}` : `Close for good: better by ${rupees(-x)}`);
const season = computedTextTemplate({
  id: 'K11.close-for-the-season-or-for-good',
  conceptId: 'c3',
  difficulty: 'complex',
  build(rng) {
    const [f, what] = [pickFirm(rng), rng.pick(['ice factory', 'cooler works', 'umbrella works', 'kiln', 'fruit cannery'])];
    const [open, years] = [rng.int(6, 8), rng.int(2, 4)];
    const month = K * rng.int(20, 60);
    const goes = K * rng.int(90, 220);
    const again = K * rng.int(10, 40);
    const [leave, sale] = [K * rng.int(40, 120), K * rng.int(100, 400)];
    const end = K * rng.int(40, 90);
    const yearly = open * month - goes - again;
    const answer = years * yearly + end - (sale - leave);
    if (yearly < 5 * K || sale <= end + 20 * K || Math.abs(answer) < 8 * K || Math.abs(answer) > 260 * K) return null;
    const errors = signedErrors(rng, answer, [
      err(yearly + end - (sale - leave), 'Took one year only.', `The works would run for ${years} more years.`, true),
      err(answer + years * again, 'Left out the cost of starting again.', 'It falls due after every closed season.'),
      err(answer - end, 'Left out the sale of the plant at the end.', 'The plant still brings something then.'),
      err(answer - leave, 'Left out the pay on leaving.', 'It is due if the works closes for good now.'),
      err(years * open * month + end - (sale - leave) - goes, 'Counted the fixed cost of one year only.', 'It is paid in every year.'),
    ], SEASON, { mistake: 'Worked out the right difference but picked the worse way.', why: 'The way that leaves the firm with more money is better.' });
    if (errors === null) return null;
    return {
      text: `The ${what} of ${f} can sell its goods in only ${open} months of the year. It earns a contribution of ${rupees(month)} in each of them. Fixed cost comes to ${rupees(goes)} a year if the works closes in the slack season, and it then costs ${rupees(again)} each year to start again. The firm would run it for ${years} more years and then sell the plant for ${rupees(end)}. If it closes the works for good today, all cost ends, the plant brings ${rupees(sale)}, and the workers are paid ${rupees(leave)} for leaving. Over the ${years} years, which is better?`,
      conventions: ['No pay for leaving is due at the end of the last year.', 'Interest is left out.'],
      hints: ['What does one year bring if the works closes only for the slack season?'],
      working: [
        { title: 'One year', text: `${open} × ${rupees(month)} − ${rupees(goes)} − ${rupees(again)} = ${rupees(yearly)}` },
        { title: 'Close for the season', text: `${years} × ${rupees(yearly)} + ${rupees(end)} = ${rupees(years * yearly + end)}` },
        { title: 'Close for good', text: `${rupees(sale)} − ${rupees(leave)} = ${rupees(sale - leave)}` },
      ],
      explanation: `${SEASON(answer)}. Closing for good also gives up the good months of the later years.`,
      correct: SEASON(answer),
      errors,
    };
  },
  check(q) {
    const [month, goes, again, end, sale, leave] = amounts(q) as [number, number, number, number, number, number];
    const years = grab(q, /for (\d+) more years/);
    return SEASON(years * (grab(q, /only (\d+) months/) * month - goes - again) + end - sale + leave);
  },
});

// ---------------------------------------------------------------- c4

const floor = figureTemplate({
  id: 'K11.price-below-which-closing-is-cheaper',
  conceptId: 'c4',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const f = pickFirm(rng);
    const [units, months] = [rng.step(2, 9, 1) * 1000, rng.int(3, 6)];
    const [v, a, b] = [rng.int(30, 90), rng.int(8, 20), rng.int(4, 15)];
    const [c, d] = [rng.int(1, a - 5), rng.int(2, 5)];
    if (a - c - d < 1 || c === d) return null;
    const answer = v + a - c - d;
    const errors = mix(rng, answer, [
      err(v, 'Took the variable cost alone.', 'Working on also costs the fixed sums that closing would save.'),
      err(v + a - d, 'Left out the cost of closing and starting again.', 'It lowers what closing saves.'),
      err(v + a - c, 'Left out the contribution lost after the slump.', 'It is lost only if the works closes, so it lowers what closing saves.'),
      err(v + a + b, 'Took the full cost.', 'Fixed cost that goes on is paid whether the works is open or closed.'),
      err(v + b, 'Counted the fixed cost that goes on.', 'Only the part that closing saves counts.'),
      err(v + a + c - d, 'Added the cost of closing and starting again.', 'It is a cost of closing, so it speaks for working on.'),
    ]);
    if (errors === null) return null;
    return {
      text: `In a slump of ${months} months ${f} can sell ${count(units)} units in all. The variable cost is ${rupees(v)} a unit. Fixed cost for these months is ${rupees(units * (a + b))}, of which ${rupees(units * a)} would be saved by closing. To close and start again would cost ${rupees(units * c)}. Some buyers would not come back after a closure, and a contribution of ${rupees(units * d)} would be lost in later months. Below what price a unit is it cheaper to close?`,
      hints: ['What does closing save, after all that a closure costs, now and later? Spread it over the units.'],
      working: [
        { title: 'Saved by closing, besides variable cost', text: `${rupees(units * a)} − ${rupees(units * c)} − ${rupees(units * d)} = ${rupees(units * (a - c - d))}` },
        { title: 'For a unit', text: `${rupees(units * (a - c - d))} ÷ ${count(units)} = ${rupees(a - c - d)}` },
        { title: 'Shut-down price', text: `${rupees(v)} + ${rupees(a - c - d)} = ${rupees(answer)}` },
      ],
      explanation: `Below ${rupees(answer)} it is cheaper to close. Above it, working on loses less, even if the price does not cover full cost.`,
      answer,
      errors,
    };
  },
  check(q) {
    const [v, , saved, once, later] = amounts(q) as [number, number, number, number, number];
    return v + (saved - once - later) / grab(q, /sell ([\d,]+) units/);
  },
});

const slump = figureTemplate({
  id: 'K11.months-after-which-closing-pays',
  conceptId: 'c4',
  difficulty: 'medium',
  format: COUNT,
  build(rng) {
    const f = pickFirm(rng);
    const answer = rng.int(4, 18);
    const units = 100 * rng.int(4, 20);
    const each = 5 * rng.int(3, 12);
    const net = K * rng.int(4, 20);
    const watch = K * rng.int(2, 9);
    const saved = units * each + net + watch;
    const once = net * answer;
    const [close, open] = [K * Math.round((once * rng.int(3, 6)) / 10 / K), 0];
    const start = once - close - open;
    const all = saved + K * rng.int(10, 50);
    if (start <= 0 || saved % 500 !== 0) return null;
    const errors = mix(rng, answer, [
      err(Math.ceil(once / saved), 'Left out the contribution that is lost.', 'Closing saves fixed cost but gives up the sales as well.'),
      err(Math.ceil(once / (net + watch)), 'Left out the cost of guarding the closed works.', 'It has to be paid in each closed month.'),
      err(Math.ceil(close / net), 'Left out the cost of starting again.', 'It belongs to the choice to close.'),
      err(Math.ceil(start / net), 'Left out the cost of closing.', 'Both single sums have to be earned back.'),
      err(Math.ceil((once + saved) / net), 'Added a month of fixed cost to the single sums.', 'Fixed cost that is saved is in the monthly figure already.'),
      err(answer + Math.ceil(watch / K), 'Counted the guarding twice.', 'It is taken off once in each month.'),
    ]);
    if (errors === null) return null;
    return {
      text: `Sales of ${f} have fallen to ${count(units)} units a month, with a contribution of ${rupees(each)} each. Fixed cost is ${rupees(all)} a month, and closing would save ${rupees(saved)} of it. A closed works needs guards for ${rupees(watch)} a month. It costs ${rupees(close)} to close and ${rupees(start)} to start again. How many months must the slump last for closing to cost just as much as working on?`,
      hints: ['What does a closed month save, after the contribution lost and the guards?'],
      working: [
        { title: 'Saved in a closed month', text: `${rupees(saved)} − ${count(units)} × ${rupees(each)} − ${rupees(watch)} = ${rupees(net)}` },
        { title: 'Single sums', text: `${rupees(close)} + ${rupees(start)} = ${rupees(once)}` },
        { title: 'Months', text: `${rupees(once)} ÷ ${rupees(net)} = ${answer}` },
      ],
      explanation: `At ${answer} months both cost the same. In a longer slump closing is cheaper, and in a shorter one the firm should work on.`,
      answer,
      errors,
    };
  },
  check(q) {
    const [each, , saved, watch, close, start] = amounts(q) as [number, number, number, number, number, number];
    return (close + start) / (saved - watch - grab(q, /to ([\d,]+) units/) * each);
  },
});

/** The best gain over staying open all year, when each closed spell inside the year costs one restart. */
export function bestQuarters(contribution: readonly number[], saved: number, restart: number): { gain: number; closed: number[] } {
  let best = { gain: 0, closed: [] as number[] };
  for (let k = 1; k < 15; k++) {
    const shut = [0, 1, 2, 3].filter((i) => k & (1 << i));
    // The year goes round: the first quarter follows the last.
    const spells = shut.filter((i) => !shut.includes((i + 1) % 4)).length;
    const gain = sum(shut.map((i) => saved - (contribution[i] as number))) - spells * restart;
    if (gain > best.gain) best = { gain, closed: shut };
  }
  return best;
}
const QUARTERS = ['January to March', 'April to June', 'July to September', 'October to December'] as const;
const quarters = figureTemplate({
  id: 'K11.which-quarters-to-close',
  conceptId: 'c4',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const f = pickFirm(rng);
    const saved = K * rng.int(60, 100);
    const restart = K * rng.int(12, 40);
    const c = rng.shuffle([K * rng.int(110, 200), saved - K * rng.int(20, 50), saved - K * rng.int(4, 45), saved + K * rng.pick([-10, -6, -3, 5, 8, 12, 15])]);
    const { gain: answer, closed } = bestQuarters(c, saved, restart);
    if (answer < 5000 || closed.length < 1 || closed.length > 3) return null;
    const below = [0, 1, 2, 3].filter((i) => (c[i] as number) < saved);
    const raw = sum(below.map((i) => saved - (c[i] as number)));
    const spells = (s: readonly number[]) => s.filter((i) => !s.includes((i + 1) % 4)).length;
    const goes = K * rng.int(30, 70);
    const errors = mix(rng, answer, [
      err(raw, 'Left out the cost of starting again.', 'It falls due after each closed spell.'),
      err(raw - below.length * restart, 'Counted a start for every closed quarter.', 'Closed quarters that follow each other need one start.'),
      err(raw - spells(below) * restart, 'Closed every quarter that earns less than closing saves.', 'A short closure can cost more to restart than it saves.'),
      err(answer + restart, 'Left out the cost of one start.', 'After each closed spell the works must be started again.'),
      err(Math.max(...c.map((x) => saved - x)) - restart, 'Closed the worst quarter alone.', 'Look at quarters next to each other as well.'),
      err(sum(closed.map((i) => saved + goes - (c[i] as number))) - spells(closed) * restart, 'Took all the fixed cost as saved.', 'A part of it goes on in a closed quarter.'),
    ]);
    if (errors === null) return null;
    const names = closed.map((i) => QUARTERS[i as 0]);
    const list = names.length === 1 ? names[0] : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
    return {
      text: `The sales of ${f} change with the season, in the same way each year. Fixed cost is ${rupees(saved + goes)} a quarter. In a closed quarter ${rupees(saved)} of it is saved. Each time the works opens after a closed spell, starting again costs ${rupees(restart)}. If the firm closes in the best quarter or quarters, how much better off is it in a year than if it stays open all the time?`,
      tables: [table(['Quarter', 'Contribution if open'], QUARTERS.map((x, i) => [x, rupees(c[i] as number)]))],
      conventions: ['October to December is followed by January to March of the next year. Two or more closed quarters in a row are one spell.'],
      hints: ['For each quarter: what does closing save, after the contribution lost? Then look at the starts.'],
      working: [
        { title: 'Closing against opening', text: QUARTERS.map((x, i) => `${x}: ${(c[i] as number) <= saved ? '' : '−'}${rupees(Math.abs(saved - (c[i] as number)))}`).join('. ') },
        { title: 'Best plan', text: `Close in ${list}` },
        { title: 'Gain in a year', text: `${rupees(answer + spells(closed) * restart)} − ${spells(closed)} × ${rupees(restart)} = ${rupees(answer)}` },
      ],
      explanation: `The firm gains ${rupees(answer)} by closing in ${list}. No other plan does better, once the starts are paid for.`,
      answer,
      errors,
    };
  },
  check(q) {
    const [, saved, restart] = amounts(q) as [number, number, number];
    return bestQuarters(QUARTERS.map((x) => val(q, x)), saved, restart).gain;
  },
});

// ---------------------------------------------------------------- c5

const GOODS = [
  { raw: 'raw oil', done: 'refined oil' },
  { raw: 'green tea leaf', done: 'packed tea' },
  { raw: 'rough paste', done: 'fine paste' },
  { raw: 'wet starch', done: 'dry starch' },
  { raw: 'crude wax', done: 'pure wax' },
] as const;
const weight = computedTextTemplate({
  id: 'K11.further-processing-with-loss-of-weight',
  conceptId: 'c5',
  difficulty: 'easy',
  build(rng) {
    const [f, g] = [pickFirm(rng), rng.pick(GOODS)];
    const kg = rng.step(1000, 6000, 500);
    const [p1, c, lost] = [rng.int(20, 70), rng.int(4, 18), 5 * rng.int(1, 5)];
    const p2 = p1 + c + rng.int(1, 30);
    const [joint] = [rng.int(12, p1 - 3)];
    const out = (kg * (100 - lost)) / 100;
    const answer = out * p2 - kg * p1 - kg * c;
    if (Math.abs(answer) < 1500 || Math.abs(answer) > 90 * K) return null;
    const errors = signedErrors(rng, answer, [
      err(kg * (p2 - p1 - c), 'Left out the loss of weight.', `Only ${count(out)} kg come out of ${count(kg)} kg.`, true),
      err(out * (p2 - p1 - c), 'Took the smaller weight for the raw product as well.', `All ${count(kg)} kg could be sold raw, and all of them are processed.`),
      err(out * p2 - kg * c - kg * joint, 'Compared with the joint cost.', 'The joint cost is the same either way. The raw product could be sold.'),
      err(out * p2 - out * c - kg * p1, 'Charged the further cost on the finished weight.', 'It is given for each kg that goes in.'),
    ], profitMoves, PROFIT_FLIP);
    if (errors === null) return null;
    return {
      text: `${f} gets ${count(kg)} kg of ${g.raw} from a joint process. Its share of the joint cost is ${rupees(joint)} a kg. It can be sold at once at ${rupees(p1)} a kg. Or it can be made into ${g.done}, at a further cost of ${rupees(c)} for each kg that goes in. In this step ${lost}% of the weight is lost. The ${g.done} sells at ${rupees(p2)} a kg. What does the further step do to profit?`,
      hints: ['How many kg can be sold after the step? What is given up by not selling now?'],
      working: [
        { title: 'Finished weight', text: `${count(kg)} × ${100 - lost}% = ${count(out)} kg` },
        { title: 'Sales after the step', text: `${count(out)} × ${rupees(p2)} = ${rupees(out * p2)}` },
        { title: 'Given up and paid', text: `${count(kg)} × (${rupees(p1)} + ${rupees(c)}) = ${rupees(kg * (p1 + c))}` },
        { title: 'Effect', text: profitMoves(answer) },
      ],
      explanation: `${profitMoves(answer)}. The joint cost is paid before the choice, so it is left out.`,
      correct: profitMoves(answer),
      errors,
    };
  },
  check(q) {
    const [, p1, c, p2] = amounts(q) as [number, number, number, number];
    const kg = grab(q, /gets ([\d,]+) kg/);
    return profitMoves((kg * (100 - (percents(q)[0] as number)) * p2) / 100 - kg * (p1 + c));
  },
});

const finished = figureTemplate({
  id: 'K11.lowest-price-for-the-finished-product',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [f, g] = [pickFirm(rng), rng.pick(GOODS)];
    const lost = rng.pick([4, 5, 10, 20, 25]);
    const answer = rng.int(30, 120);
    const both = (answer * (100 - lost)) / 100;
    if (!Number.isInteger(both)) return null;
    const c = rng.int(4, Math.max(5, Math.floor(both / 3)));
    const p1 = both - c;
    const kg = rng.step(2, 8, 1) * 1000;
    const [joint, pack] = [rng.int(5, Math.max(6, p1 - 2)), rng.int(1, 5)];
    const price = answer + pack;
    const errors = mix(rng, price, [
      err(p1 + c + pack, 'Left out the loss of weight.', `One kg of raw product gives only ${(100 - lost) / 100} kg.`),
      err((both * (100 + lost)) / 100 + pack, `Added ${lost}% to the cost of a kg.`, `Divide by ${100 - lost}%, as this is what comes out.`),
      err(answer, 'Left out the packing.', 'It is paid for each finished kg.'),
      err(price + joint, 'Added the joint cost.', 'It is spent before the choice.'),
      err(p1 + pack + Math.round((c * 100) / (100 - lost)), 'Left the price of the raw product as it is for a finished kg.', 'A finished kg uses up more than one raw kg.'),
      err(Math.round(((joint + c) * 100) / (100 - lost)) + pack, 'Took the joint cost in place of the sale value given up.', 'What the firm gives up is the price of the raw product.'),
    ]);
    if (errors === null) return null;
    return {
      text: `${f} gets ${count(kg)} kg of ${g.raw} from a joint process, at a joint cost of ${rupees(joint)} a kg. It sells at ${rupees(p1)} a kg. To make ${g.done} costs ${rupees(c)} for each kg that goes in, and ${lost}% of the weight is lost. Packing costs ${rupees(pack)} for each finished kg. What is the lowest price a kg at which the ${g.done} is worth making?`,
      hints: ['How much raw product does one finished kg use up?'],
      working: [
        { title: 'Given up and paid for a kg that goes in', text: `${rupees(p1)} + ${rupees(c)} = ${rupees(both)}` },
        { title: 'For a finished kg', text: `${rupees(both)} ÷ ${(100 - lost) / 100} = ${rupees(answer)}` },
        { title: 'With packing', text: `${rupees(answer)} + ${rupees(pack)} = ${rupees(price)}` },
      ],
      explanation: `The lowest price is ${rupees(price)} a kg. At that price the firm earns the same by selling the ${g.raw}.`,
      answer: price,
      errors,
    };
  },
  check(q) {
    const [, p1, c, pack] = amounts(q) as [number, number, number, number];
    return ((p1 + c) * 100) / (100 - (percents(q)[0] as number)) + pack;
  },
});

const finishing = figureTemplate({
  id: 'K11.short-finishing-hours',
  conceptId: 'c5',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const f = pickFirm(rng);
    const names = ['X', 'Y', 'Z'];
    const per = rng.shuffle([1, 2, 4]);
    const rates = rng.shuffle([rng.int(4, 7), rng.int(9, 12), rng.int(14, 18)]);
    const kg = names.map(() => rng.step(200, 600, 40));
    const gain = names.map((_, i) => (per[i] as number) * (rates[i] as number));
    const cost = names.map(() => rng.int(8, 30));
    const now = names.map(() => rng.int(30, 90));
    const order = [0, 1, 2].sort((a, b) => (rates[b] as number) - (rates[a] as number)) as [number, number, number];
    const need = (i: number) => (kg[i] as number) * (per[i] as number);
    const part = rng.step(40, 200, 40);
    const hours = need(order[0]) + part * (per[order[1]] as number);
    if (part >= (kg[order[1]] as number)) return null;
    const fill = (rank: readonly number[]) => {
      let [left, total] = [hours, 0];
      for (const i of rank) {
        const units = Math.min(kg[i] as number, left / (per[i] as number));
        total += units * (gain[i] as number);
        left -= units * (per[i] as number);
      }
      return total;
    };
    const answer = fill(order);
    const byUnit = [0, 1, 2].sort((a, b) => (gain[b] as number) - (gain[a] as number));
    const byPrice = [0, 1, 2].sort((a, b) => (now[b] as number) + (cost[b] as number) + (gain[b] as number) - (now[a] as number) - (cost[a] as number) - (gain[a] as number));
    const errors = mix(rng, answer, [
      err(fill(byUnit), 'Ranked the products by the gain on a kg.', 'Finishing hours are short, so rank by the gain for each hour.'),
      err(fill(byPrice), 'Ranked the products by their finished price.', 'The price says nothing about what the step adds for an hour.'),
      err(sum(names.map((_, i) => (kg[i] as number) * (gain[i] as number))), 'Finished all three products.', 'There are not enough hours for that.'),
      err((kg[order[0]] as number) * (gain[order[0]] as number), 'Stopped after the first product.', 'Some hours are left for the second one.'),
      err(fill([...order].reverse()), 'Began with the product that gains least for an hour.', 'The hours should go to the best use first.'),
      err(answer + sum(names.map((_, i) => (i === order[1] ? part * (cost[i] as number) : 0))) + (kg[order[0]] as number) * (cost[order[0]] as number), 'Left out the further cost.', 'Take it off the rise in price.'),
    ]);
    if (errors === null) return null;
    return {
      text: `A joint process of ${f} gives three products. Each can be sold at once, or finished first and sold at a higher price. The finishing shop has only ${count(hours)} hours a month. What is the most that finishing can add to the month’s profit?`,
      tables: [table(['Product', 'Kg a month', 'Price now', 'Price finished', 'Further cost a kg', 'Finishing hours a kg'], names.map((x, i) => [x, count(kg[i] as number), rupees(now[i] as number), rupees((now[i] as number) + (cost[i] as number) + (gain[i] as number)), rupees(cost[i] as number), String(per[i])]))],
      conventions: ['Any part of a product may be finished and the rest sold as it is. All of it can be sold.'],
      hints: ['What does finishing add for a kg? And for an hour?'],
      working: [
        { title: 'Added for a kg', text: names.map((x, i) => `${x}: ${rupees(gain[i] as number)}`).join('. ') },
        { title: 'Added for an hour', text: names.map((x, i) => `${x}: ${rupees(rates[i] as number)}`).join('. ') },
        { title: 'Plan', text: `${names[order[0]]}: all ${count(kg[order[0]] as number)} kg, ${count(need(order[0]))} hours. ${names[order[1]]}: ${count(part)} kg with the other ${count(hours - need(order[0]))} hours` },
        { title: 'Gain', text: `${count(kg[order[0]] as number)} × ${rupees(gain[order[0]] as number)} + ${count(part)} × ${rupees(gain[order[1]] as number)} = ${rupees(answer)}` },
      ],
      explanation: `Finishing can add ${rupees(answer)}. Product ${names[order[0]]} comes first, as it gains most for an hour, and then a part of product ${names[order[1]]}.`,
      answer,
      errors,
    };
  },
  check(q) {
    let left = grab(q, /only ([\d,]+) hours/);
    const rows = (q.prompt.tables?.[0]?.rows ?? []).map((r) => ({ kg: digits(r[1] as string), gain: digits(r[3] as string) - digits(r[2] as string) - digits(r[4] as string), h: Number(r[5]) })).sort((a, b) => b.gain / b.h - a.gain / a.h);
    let total = 0;
    for (const r of rows) {
      const units = Math.min(r.kg, left / r.h);
      total += units * r.gain;
      left -= units * r.h;
    }
    return total;
  },
});

// ---------------------------------------------------------------- c6

const batch = computedTextTemplate({
  id: 'K11.one-more-joint-batch',
  conceptId: 'c6',
  difficulty: 'medium',
  build(rng) {
    const f = pickFirm(rng);
    const [a, b] = [rng.step(200, 600, 50), rng.step(200, 600, 50)];
    const [pa, pb] = [rng.int(40, 90), rng.int(20, 60)];
    const low = rng.int(5, pb - 8);
    const further = rng.int(4, 15);
    const variable = K * rng.int(12, 40);
    const fixed = K * rng.int(4, 15);
    const answer = a * (pa - further) + b * low - variable;
    if (Math.abs(answer) < 1500 || Math.abs(answer) > 20 * K) return null;
    const errors = signedErrors(rng, answer, [
      err(answer + b * (pb - low), 'Took the usual price for the further lot of B.', `The market for B is full, and the further lot brings only ${rupees(low)}.`, true),
      err(answer - fixed, 'Charged the batch with fixed cost.', 'It does not change with one more batch.'),
      err(answer - b * low, 'Left out what B brings.', 'Both products come out of the batch.'),
      err(answer + a * further, 'Left out the further cost of A.', 'A is sold only after this step.'),
    ], profitMoves, PROFIT_FLIP);
    if (errors === null) return null;
    return {
      text: `Each batch in the joint process of ${f} gives ${count(a)} kg of A and ${count(b)} kg of B. A batch costs ${rupees(variable)} in variable cost and is charged with ${rupees(fixed)} of fixed cost. A sells at ${rupees(pa)} a kg after a further cost of ${rupees(further)} a kg. B sells at ${rupees(pb)} a kg, but no more of it can be sold at that price. A dealer would take any further B at ${rupees(low)} a kg. There is time for one more batch, and all of its A can be sold. What would the batch do to profit?`,
      hints: ['A batch brings both products. What does each of them fetch now?'],
      working: [
        { title: 'Product A', text: `${count(a)} × (${rupees(pa)} − ${rupees(further)}) = ${rupees(a * (pa - further))}` },
        { title: 'Product B', text: `${count(b)} × ${rupees(low)} = ${rupees(b * low)}` },
        { title: 'Effect', text: `${rupees(a * (pa - further) + b * low)} − ${rupees(variable)}: ${profitMoves(answer)}` },
      ],
      explanation: `${profitMoves(answer)}. The batch is judged as a whole, with the price that the further lot of B will really bring.`,
      correct: profitMoves(answer),
      errors,
    };
  },
  check(q) {
    const [variable, , pa, further, , low] = amounts(q) as [number, number, number, number, number, number];
    return profitMoves(grab(q, /gives ([\d,]+) kg of A/) * (pa - further) + grab(q, /and ([\d,]+) kg of B/) * low - variable);
  },
});

const oneOnly = figureTemplate({
  id: 'K11.order-for-one-joint-product',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const f = pickFirm(rng);
    const [a, b] = [rng.step(100, 400, 50), rng.step(100, 400, 50)];
    const batches = rng.int(2, 5);
    const [further, dump] = [rng.int(3, 12), rng.int(1, 6)];
    const each = 50 * rng.int(1, b / 50 - 1);
    const room = batches * each;
    const low = rng.int(6, 25);
    const variable = a * rng.int(15, 90) + each * low - (b - each) * dump;
    const extraB = batches * b;
    const kg = batches * a;
    if (variable < 2000) return null;
    const net = room * low - (extraB - room) * dump;
    const answer = (batches * variable - net) / kg + further;
    const usual = low + rng.int(5, 20);
    const fixed = 500 * rng.int(3, 10);
    if (!Number.isInteger(answer) || answer < 15 || answer > 160) return null;
    const errors = mix(rng, answer, [
      err(variable / a + further, 'Left out product B.', 'Each batch also gives B, which brings some money and some cost.'),
      err((batches * variable - extraB * low) / kg + further, 'Sold all the further B to the dealer.', `The dealer takes only ${count(room)} kg. The rest must be removed at a cost.`),
      err((batches * variable - room * low) / kg + further, 'Left out the cost of removing the rest of B.', 'It is caused by the order.'),
      err(answer - further, 'Left out the further cost of A.', 'The buyer wants A after this step.'),
      err(((batches * variable * a) / (a + b)) / kg + further, 'Shared the joint cost by weight.', 'The whole batch must be run for the sake of A.'),
      err((batches * (variable + fixed) - net) / kg + further, 'Added fixed cost.', 'It does not change with the order.'),
      err((batches * variable - extraB * usual) / kg + further, 'Sold the further B at its usual price.', 'The market for B is full.'),
    ]);
    if (errors === null) return null;
    return {
      text: `A batch in the joint process of ${f} gives ${count(a)} kg of A and ${count(b)} kg of B, at a variable cost of ${rupees(variable)} and with ${rupees(fixed)} of fixed cost charged to it. A new buyer wants ${count(kg)} kg of A, once, after a further step that costs ${rupees(further)} a kg. The firm has time for the batches, but no A in stock, and none to spare from its usual output. The usual market for B, at ${rupees(usual)} a kg, is full. A dealer would take up to ${count(room)} kg of B at ${rupees(low)} a kg. Any B beyond that must be carted away for ${rupees(dump)} a kg. What is the lowest price a kg for this order of A?`,
      hints: ['How many batches does the order need? What happens to all the B that comes with them?'],
      working: [
        { title: 'Batches', text: `${count(kg)} ÷ ${count(a)} = ${batches}, at ${rupees(batches * variable)}` },
        { title: 'Product B', text: `${count(extraB)} kg: ${count(room)} × ${rupees(low)} = ${rupees(room * low)} comes in, and ${count(extraB - room)} × ${rupees(dump)} = ${rupees((extraB - room) * dump)} goes out` },
        { title: 'Cost that A must bear', text: `${rupees(batches * variable)} − ${rupees(room * low)} + ${rupees((extraB - room) * dump)} = ${rupees(batches * variable - net)}, or ${rupees((batches * variable - net) / kg)} a kg` },
        { title: 'With the further step', text: `${rupees((batches * variable - net) / kg)} + ${rupees(further)} = ${rupees(answer)}` },
      ],
      explanation: `The lowest price is ${rupees(answer)} a kg. The order must bear the whole cost of its batches, less what the further B really brings.`,
      answer,
      errors,
    };
  },
  check(q) {
    const [variable, , further, , low, dump] = amounts(q) as [number, number, number, number, number, number];
    const [a, b, kg, room] = [grab(q, /gives ([\d,]+) kg of A/), grab(q, /and ([\d,]+) kg of B/), grab(q, /wants ([\d,]+) kg/), grab(q, /up to ([\d,]+) kg/)];
    const more = (kg / a) * b;
    return ((kg / a) * variable + kg * further - room * low + (more - room) * dump) / kg;
  },
});

// ---------------------------------------------------------------- c7

const land = figureTemplate({
  id: 'K11.land-for-four-crops',
  conceptId: 'c7',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const f = rng.pick(['A farm in Betwa village', 'A growers’ society', 'A temple farm', 'A college farm']);
    const [wet, dry] = [rng.step(60, 140, 10), rng.step(60, 140, 10)];
    const names = ['Rice', 'Sugarcane', 'Millet', 'Groundnut'] as const;
    const c = [rng.int(8, 20), rng.int(8, 24), rng.int(4, 14), rng.int(6, 16)].map((x) => x * 500) as [number, number, number, number];
    if (new Set(c).size < 4) return null;
    const top = Math.max(...c);
    const least = [10, 10, 10, 10].map((x) => x * rng.int(1, 2)) as [number, number, number, number];
    // Millet and groundnut grow on both kinds of land, rice and sugarcane on wet land only.
    const bestDry = c[2] > c[3] ? 2 : 3;
    const otherDry = bestDry === 2 ? 3 : 2;
    const acres = [...least] as [number, number, number, number];
    const bestWet = c.indexOf(top) as 0 | 1 | 2 | 3;
    acres[bestDry] += dry - least[2] - least[3];
    acres[bestWet] += wet - least[0] - least[1];
    if (dry < least[2] + least[3] + 10 || wet < least[0] + least[1] + 10 || bestWet === otherDry) return null;
    const answer = sum(acres.map((x, i) => x * (c[i] as number)));
    const all = wet + dry;
    const free = all - sum(least);
    const fixed = K * rng.int(40, 150);
    const errors = mix(rng, answer, [
      err(wet * top + dry * Math.max(c[2], c[3]), 'Forgot the acres that are promised.', 'Each crop must get its least area first.'),
      err(sum(least.map((x, i) => x * (c[i] as number))) + free * top, 'Gave all the free land to the best crop.', 'The best crop may not grow on dry land.'),
      err(answer - fixed, 'Took off the fixed cost.', 'The question asks for contribution.'),
      err(sum(least.map((x, i) => x * (c[i] as number))), 'Left the free land unused.', 'After the promises there is land for the best crops.'),
      err((all / 4) * sum(c), 'Divided the land evenly.', 'Free land should go to the crop that earns most on it.'),
      err(answer - (dry - least[2] - least[3]) * Math.abs(c[2] - c[3]), 'Gave the free dry land to the weaker of its two crops.', 'Of the crops that grow there, take the better one.'),
    ]);
    if (errors === null) return null;
    return {
      text: `${f} has ${count(wet)} acres of wet land and ${count(dry)} acres of dry land. Rice and sugarcane grow on wet land only. Millet and groundnut grow on both. The farm has promised its buyers the harvest of at least the acres shown for each crop. Fixed cost is ${rupees(fixed)} a season. What is the highest contribution it can earn in the season?`,
      tables: [table(['Crop', 'Contribution an acre', 'Least acres'], names.map((x, i) => [x, rupees(c[i] as number), String(least[i])]))],
      conventions: ['All the harvest can be sold. An acre of millet or groundnut yields the same on both kinds of land.'],
      hints: ['Set aside the promised acres. Then look at the two kinds of land one by one.'],
      working: [
        { title: 'Dry land', text: `${names[otherDry]}: ${count(acres[otherDry])} acres. ${names[bestDry]}: the other ${count(dry - acres[otherDry])} acres` },
        { title: 'Wet land', text: `Promised: rice ${least[0]} and sugarcane ${least[1]}. The other ${count(wet - least[0] - least[1])} acres go to ${lower(names[bestWet])}, which earns most` },
        { title: 'Contribution', text: `${names.map((_, i) => `${count(acres[i] as number)} × ${rupees(c[i] as number)}`).join(' + ')} = ${rupees(answer)}` },
      ],
      explanation: `The highest contribution is ${rupees(answer)}. The promised millet and groundnut are grown on dry land, so that the wet land is free for the best crop.`,
      answer,
      errors,
    };
  },
  check(q) {
    const rows = (q.prompt.tables?.[0]?.rows ?? []).map((r) => ({ c: digits(r[1] as string), least: Number(r[2]) })) as [Row, Row, Row, Row];
    const [wet, dry] = [grab(q, /has ([\d,]+) acres/), grab(q, /and ([\d,]+) acres of dry/)];
    const promised = sum(rows.map((r) => r.c * r.least));
    return promised + (wet - rows[0].least - rows[1].least) * Math.max(...rows.map((r) => r.c)) + (dry - rows[2].least - rows[3].least) * Math.max(rows[2].c, rows[3].c);
  },
});
interface Row { c: number; least: number }
function lower(s: string): string {
  return s.charAt(0).toLowerCase() + s.slice(1);
}

const sets = figureTemplate({
  id: 'K11.goods-sold-in-sets',
  conceptId: 'c7',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const f = pickFirm(rng);
    const chairs = rng.pick([4, 6]);
    const [t1, t2, t3] = [rng.int(4, 8), rng.int(1, 3), rng.int(3, 6)];
    const [setRate, deskRate] = [10 * rng.int(6, 12), 5 * rng.int(8, 22)];
    const [h, c2, c3] = [t1 + chairs * t2, 5 * rng.int(6, 20), t3 * deskRate];
    const c = h * setRate;
    const c1 = c - chairs * c2;
    const limit = rng.step(20, 60, 5);
    const hours = limit * h + t3 * rng.step(20, 100, 10);
    if (setRate <= deskRate || c1 < 100) return null;
    const desks = (hours - limit * h) / t3;
    const answer = limit * c + desks * c3;
    // A chair or a table by itself looks better or worse than a desk. The set is what counts.
    if (c1 / t1 > deskRate && c2 / t2 > deskRate) return null;
    const errors = mix(rng, answer, [
      err(hours * deskRate, 'Made desks alone.', 'The set earns more for an hour, although one of its pieces earns less.'),
      err(hours * setRate, 'Made sets with all the hours.', `Only ${limit} sets can be sold.`),
      err(limit * (c1 + c2) + ((hours - limit * (t1 + t2)) / t3) * c3, 'Took one chair for a set.', `A set has ${chairs} chairs.`),
      err(limit * c, 'Stopped after the sets.', 'The other hours can go to desks.'),
      err(limit * c1 + ((hours - limit * t1) / t3) * c3, 'Left out the chairs.', 'Nobody buys the table without them.'),
    ]);
    if (errors === null) return null;
    return {
      text: `${f} makes dining sets and desks. A set is one table with ${chairs} chairs, and tables and chairs are sold only in sets. Up to ${limit} sets a month can be sold, and any number of desks. The joiners give ${count(hours)} hours a month. What is the highest contribution the firm can earn in a month?`,
      tables: [table(['Piece', 'Joiners’ hours', 'Contribution'], [['Table', String(t1), rupees(c1)], ['Chair', String(t2), rupees(c2)], ['Desk', String(t3), rupees(c3)]])],
      hints: ['Work out hours and contribution of a whole set. Then compare an hour of each.'],
      working: [
        { title: 'One set', text: `Hours: ${t1} + ${chairs} × ${t2} = ${h}. Contribution: ${rupees(c1)} + ${chairs} × ${rupees(c2)} = ${rupees(c)}` },
        { title: 'For an hour', text: `Set: ${rupees(setRate)}. Desk: ${rupees(deskRate)}` },
        { title: 'Plan', text: `${limit} sets use ${count(limit * h)} hours. The other ${count(hours - limit * h)} hours make ${count(desks)} desks` },
        { title: 'Contribution', text: `${limit} × ${rupees(c)} + ${count(desks)} × ${rupees(c3)} = ${rupees(answer)}` },
      ],
      explanation: `The highest contribution is ${rupees(answer)}. Table and chairs must be judged as one product, since they are sold as one.`,
      answer,
      errors,
    };
  },
  check(q) {
    const chairs = grab(q, /with (\d+) chairs/);
    const [h, c] = [val(q, 'Table') + chairs * val(q, 'Chair'), val(q, 'Table', 2) + chairs * val(q, 'Chair', 2)];
    const [limit, hours] = [grab(q, /Up to (\d+) sets/), grab(q, /give ([\d,]+) hours/)];
    let best = 0;
    for (let n = 0; n <= limit; n++) best = Math.max(best, n * c + ((hours - n * h) / val(q, 'Desk')) * val(q, 'Desk', 2));
    return best;
  },
});

// ---------------------------------------------------------------- c8

const lostShare = figureTemplate({
  id: 'K11.lost-sales-that-undo-a-closure',
  conceptId: 'c8',
  difficulty: 'medium',
  format: WHOLE_PERCENT,
  build(rng) {
    const f = pickFirm(rng);
    const answer = rng.int(3, 30);
    const other = 50 * K * rng.int(4, 16);
    const gain = (other * answer) / 100;
    const [c, rent, share] = [K * rng.int(20, 90), K * rng.int(5, 30), K * rng.int(10, 60)];
    const own = c + gain - rent;
    if (own < 10 * K) return null;
    const sales = other * rng.pick([2, 3, 4]);
    const errors = mix(rng, answer, [
      err(Math.round((gain * 100) / sales), 'Divided by the sales of the other products.', 'What is lost on each rupee of sales is the contribution.'),
      err(Math.round(((gain - rent) * 100) / other), 'Left out the rent.', 'It is a gain from closing.'),
      err(Math.round(((gain + share) * 100) / other), 'Counted the share of general cost as saved.', 'It goes on.'),
      err(Math.round(((own + rent) * 100) / other), 'Left out the contribution of the counter itself.', 'It is lost with the closure.'),
      err(Math.round(((own + rent + share) * 100) / other), 'Took the whole cost of the counter as gained.', 'Its contribution is lost, and general cost goes on.'),
    ].filter((e) => e.value < 100));
    if (errors === null) return null;
    return {
      text: `A shop of ${f} may close its repair counter. The counter brings a contribution of ${rupees(c)} a year. Its own fixed cost of ${rupees(own)} would stop, and the space could be let for ${rupees(rent)}. The counter also bears ${rupees(share)} of general cost, which goes on. The rest of the shop has sales of ${rupees(sales)} a year and a contribution of ${rupees(other)}. Some customers come only because of the repairs. What share of the other sales could be lost before closing the counter stops paying?`,
      conventions: ['The other products keep the same contribution for each rupee of sales.', WHOLE_PERCENT.roundingNote],
      hints: ['What does the closure gain by itself? Set it against the contribution of the rest of the shop.'],
      working: [
        { title: 'Gain by itself', text: `${rupees(own)} + ${rupees(rent)} − ${rupees(c)} = ${rupees(gain)}` },
        { title: 'Share of the other contribution', text: `${rupees(gain)} ÷ ${rupees(other)} = ${answer}%` },
      ],
      explanation: `If more than ${answer}% of the other sales go, closing the counter loses money.`,
      answer,
      errors,
    };
  },
  check(q) {
    const [c, own, rent, , , other] = amounts(q) as [number, number, number, number, number, number];
    return ((own + rent - c) * 100) / other;
  },
});

export const figureTemplates: Template[] = [
  dropped, floor, weight, successor, slump, finished, batch, sets, lostShare, linked, season, quarters, finishing, oneOnly, land,
].map((t) => twoMarks(t));
