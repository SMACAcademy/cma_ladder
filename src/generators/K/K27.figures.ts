/**
 * K27 figure templates: a mix or a gang that was changed, a report on the wrong budget, a steady variance on a falling
 * output, overheads that follow batches, what a look is worth, and control limits.
 */
import type { McqQuestion } from '@/content/types';
import { table } from '@/content/rich';
import { controlLimits, investigation } from '@/engine/strategic/investigation';
import { isWhole } from '@/engine/math/money';
import type { Template } from '../api';
import type { Rng } from '../rng';
import { COUNT, PERCENT, RUPEES, amounts, computedTextTemplate, count, err, figureTemplate, grab, percents, pickMonth, rupees, sum, val } from '../C/costing.shared';
import { anyKey, pickMaker, signOf, signedIn, signedTemplate, twoMarks, way } from './K27.shared';

const pct = (x: number) => `${Math.round(x * 100) / 100}%`;

// ---------------------------------------------------------------- reports (c3)

const flexed = signedTemplate({
  id: 'K27.month-against-the-wrong-budget',
  conceptId: 'c3',
  difficulty: 'easy',
  build(rng) {
    const [kg, price] = [rng.int(2, 8), rng.step(20, 90, 5)];
    const planned = rng.step(600, 2000, 50);
    const made = planned + signOf(rng) * rng.step(50, 200, 10);
    const used = made * kg + signOf(rng) * rng.step(30, 240, 10);
    const paid = price + signOf(rng) * rng.int(1, 4);
    const [answer, report, output] = [(made * kg - used) * price, (planned * kg - used) * price, (planned - made) * kg * price];
    if (report === 0 || Math.abs(report) < 1000) return null;
    return {
      text: `A unit needs ${kg} kg of material at a standard price of ${rupees(price)} a kg. ${pickMaker(rng)} planned ${count(planned)} units for ${pickMonth(rng)} and made ${count(made)}. They took ${count(used)} kg, bought at ${rupees(paid)} a kg. The works report sets the ${count(used)} kg against the ${count(planned * kg)} kg of the plan and shows a usage variance of ${way(report)}. What is the usage variance?`,
      hints: ['How much should the units that were made have needed?'],
      working: [
        { title: 'Standard quantity for the output', text: `${count(made)} × ${kg} = ${count(made * kg)} kg` },
        { title: 'Usage variance', text: `(${count(made * kg)} − ${count(used)}) × ${rupees(price)} = ${way(answer)}` },
        { title: 'The rest of the report', text: `(${count(planned * kg)} − ${count(made * kg)}) × ${rupees(price)} = ${way(output)} is only the change in output` },
      ],
      explanation: `The variance is ${way(answer)}. The report mixes it with ${rupees(Math.abs(output))} that comes from making ${made > planned ? 'more' : 'fewer'} units, which says nothing about care in the use of material.`,
      answer,
      slips: [
        err(report, 'Kept the plan as the measure.', 'The standard is for the units that were made. A budget has to be moved to the actual output first.', true),
        err(output, 'Gave the effect of the change in output.', 'It is the part of the report that does not belong to usage.'),
        err((made * kg - used) * paid, 'Valued the kilograms at the price paid.', 'Usage is valued at the standard price. The difference in price has its own variance.'),
        err(made * kg * price - used * paid, 'Gave the whole material cost variance.', 'It holds the price variance as well.'),
      ],
    };
  },
  check: (q) => {
    const m = /made ([\d,]+)\. They took ([\d,]+) kg/.exec(q.prompt.text) ?? [];
    const [made = NaN, used = NaN] = [m[1], m[2]].map((x) => Number((x ?? '').replace(/,/g, '')));
    return (made * grab(q, /needs (\d+) kg/) - used) * (amounts(q)[0] ?? NaN);
  },
});

const steady = figureTemplate({
  id: 'K27.overrun-behind-a-steady-variance',
  conceptId: 'c3',
  difficulty: 'easy',
  format: PERCENT,
  build(rng) {
    const [hours, rate] = [rng.int(2, 6), rng.step(60, 120, 5)];
    const first = rng.step(800, 2000, 50);
    const last = first - rng.step(200, 600, 50);
    if (last < 300) return null;
    const lost = rng.step(40, 400, 10);
    const [a, b] = [(100 * lost) / (first * hours), (100 * lost) / (last * hours)];
    if (b < 2 || b > 20 || b - a < 0.6) return null;
    return {
      text: `At ${pickMaker(rng)} the labour efficiency variance was ${way(-lost * rate)} in April and again in September. “Nothing has changed,” says the foreman. But output fell from ${count(first)} units in April to ${count(last)} in September. A unit should take ${hours} hours, at a standard rate of ${rupees(rate)}. By how many per cent did the hours worked exceed the standard hours **in September**?`,
      conventions: ['There was no idle time. Take the percentage on the standard hours for the output, to two decimal places.'],
      hints: ['How many hours stand behind the variance?', 'What should the output of September have taken?'],
      working: [
        { title: 'Extra hours', text: `${rupees(lost * rate)} ÷ ${rupees(rate)} = ${count(lost)}` },
        { title: 'Standard hours in September', text: `${count(last)} × ${hours} = ${count(last * hours)}` },
        { title: 'Overrun', text: `${count(lost)} ÷ ${count(last * hours)} = ${pct(b)}` },
      ],
      explanation: `The same ${count(lost)} hours were lost on fewer units: ${pct(b)} over the standard, against ${pct(a)} in April. A variance that stays the same in rupees while output falls is getting worse.`,
      answer: b,
      errors: anyKey(rng, [
        err(a, 'Used the output of April.', 'September made fewer units, so its standard hours are lower.'),
        err((100 * lost) / (last * hours + lost), 'Took the percentage on the hours worked.', 'The question asks for the overrun on the standard hours.'),
        err(b - a, 'Gave the rise since April.', 'The question asks for the whole overrun of September.'),
        err((100 * lost) / ((first - last) * hours), 'Divided by the hours of the units not made.', 'The overrun belongs to the units that were made in September.'),
        err(a + b, 'Added the two months.', 'Each month is measured against its own output.'),
      ]),
    };
  },
  check: (q) => {
    const [v = NaN, r = NaN] = amounts(q);
    return (100 * v) / (r * grab(q, /to ([\d,]+) in September/) * grab(q, /should take (\d+) hours/));
  },
});

// ---------------------------------------------------------------- mix and yield (c1)

const MIXES = [
  { product: 'floor cleaner', dear: 'pine oil', cheap: 'soda' },
  { product: 'cattle feed', dear: 'oil cake', cheap: 'husk' },
  { product: 'wall putty', dear: 'white cement', cheap: 'chalk' },
  { product: 'fish feed', dear: 'fish meal', cheap: 'soya meal' },
  { product: 'snack mix', dear: 'cashew', cheap: 'peanut' },
  { product: 'incense paste', dear: 'sandal powder', cheap: 'charcoal powder' },
  { product: 'rubber compound', dear: 'natural rubber', cheap: 'filler' },
] as const;

const substitution = signedTemplate({
  id: 'K27.cost-of-a-substitution',
  conceptId: 'c1',
  difficulty: 'medium',
  build(rng) {
    const m = rng.pick(MIXES);
    const loss = rng.pick([10, 20, 25]);
    const cost = rng.step(20, 60, 2);
    const each = (100 * cost) / (100 - loss);
    const cheap = rng.step(10, 30, 5);
    const dear = cheap + rng.step(10, 60, 5);
    const moved = rng.step(100, 600, 20);
    const short = rng.step(20, 300, 10);
    const [mix, yld] = [moved * (dear - cheap), -short * each];
    const answer = mix + yld;
    if (!isWhole(each) || dear < cost + 5 || cheap > cost - 5 || Math.abs(answer) < 400) return null;
    return {
      text: `The standard mix for the ${m.product} of ${pickMaker(rng)} costs ${rupees(cost)} a kg of input, and ${loss}% of the input is normally lost. When ${m.dear} (standard price ${rupees(dear)} a kg) ran short, ${count(moved)} kg of it were replaced, kilogram for kilogram, by ${m.cheap} (${rupees(cheap)}). The output was ${count(short)} kg below what the total input should have given. What did the change of mix do to the **usage variance** as a whole?`,
      conventions: ['The mix was otherwise as in the standard, and the loss of output came from the change. Everything is valued at standard prices.'],
      hints: ['The usage variance has two parts here.', 'What does one kilogram of output cost, with its normal loss?'],
      working: [
        { title: 'Mix variance', text: `${count(moved)} × (${rupees(dear)} − ${rupees(cheap)}) = ${way(mix)}` },
        { title: 'Standard cost of a kg of output', text: `${rupees(cost)} ÷ ${100 - loss}% = ${rupees(each)}` },
        { title: 'Yield variance', text: `${count(short)} × ${rupees(each)} = ${way(yld)}` },
        { title: 'Usage variance', text: way(answer) },
      ],
      explanation: `The cheaper mix saved ${rupees(mix)}, and the output that went missing cost ${rupees(-yld)}. Together that is ${way(answer)}. ${answer > 0 ? 'The change paid, if the goods are as good as before.' : 'The change did not pay.'}`,
      answer,
      slips: [
        err(mix, 'Stopped at the mix variance.', 'The change of mix also lowered the output, and that loss belongs to the same decision.', true),
        err(mix - short * cost, 'Valued the lost output at the cost of input.', `A kilogram of output carries the normal loss, so it costs ${rupees(each)}.`),
        err(yld, 'Stopped at the yield variance.', 'The change also made the input cheaper.'),
        err(mix - short * dear, 'Valued the lost output at the price of one material.', 'Output is made of the whole mix.'),
        err(mix - yld, 'Added the lost output as a gain.', 'Output below the standard is adverse.'),
      ],
    };
  },
  check: (q) => {
    const [cost = NaN, dear = NaN, cheap = NaN] = amounts(q);
    return grab(q, /short, ([\d,]+) kg/) * (dear - cheap) - (grab(q, /output was ([\d,]+) kg/) * cost * 100) / (100 - (percents(q)[0] ?? NaN));
  },
});

const yieldNeeded = figureTemplate({
  id: 'K27.yield-that-a-cheaper-mix-needs',
  conceptId: 'c1',
  difficulty: 'complex',
  format: PERCENT,
  build(rng) {
    const m = rng.pick(MIXES);
    const cheap = rng.step(10, 40, 2);
    const dear = cheap + rng.step(20, 80, 5);
    const [now, then] = [rng.step(40, 70, 5), rng.step(5, 20, 5)];
    const y = rng.pick([80, 85, 90, 95]);
    const next = now - then;
    const [a, b] = [(now * dear + (100 - now) * cheap) / 100, (next * dear + (100 - next) * cheap) / 100];
    const answer = (y * b) / a;
    if (answer < 50 || answer > 0.96 * y) return null;
    return {
      text: `The standard mix for the ${m.product} of ${pickMaker(rng)} is ${now}% ${m.dear} at ${rupees(dear)} a kg and ${100 - now}% ${m.cheap} at ${rupees(cheap)} a kg. It yields ${y} kg of output from 100 kg of input. The works manager suggests ${next}% ${m.dear} and ${100 - next}% ${m.cheap}, which will yield less. How low may the yield fall before a kilogram of output costs more than now?`,
      conventions: ['Give the yield as a percentage of input, to two decimal places. Only the cost of material counts.'],
      hints: ['Work out the cost of 100 kg of input for each mix.', 'At the lowest yield, the cost of a kilogram of output is the same as now.'],
      working: [
        { title: '100 kg of input now', text: `${now} × ${rupees(dear)} + ${100 - now} × ${rupees(cheap)} = ${rupees(100 * a)}` },
        { title: '100 kg of the new mix', text: `${next} × ${rupees(dear)} + ${100 - next} × ${rupees(cheap)} = ${rupees(100 * b)}` },
        { title: 'Lowest yield', text: `${y} × ${rupees(100 * b)} ÷ ${rupees(100 * a)} = ${pct(answer)}` },
      ],
      explanation: `The new input costs ${pct((100 * b) / a)} of the old one, so the output may fall in the same proportion: from ${y}% to ${pct(answer)}. Below that, the adverse yield variance is larger than the favourable mix variance.`,
      answer,
      errors: anyKey(rng, [
        err(100 - ((100 - y) * a) / b, 'Changed the loss in proportion, and not the yield.', 'Cost is spread over the output, so it is the output that moves with the cost.'),
        err((100 * b) / a, 'Forgot that the present mix loses some input too.', `The start is a yield of ${y}%, not of 100%.`),
        err(y - then, 'Took the change in the share of the mix as the change in yield.', 'The two are measured in different things. The cost links them.'),
        err((y * next) / now, 'Used the shares of the dear material alone.', 'The cheap material costs money as well.'),
        err(y - (a - b), 'Took the saving in rupees off the yield.', 'Rupees cannot be taken off kilograms.'),
      ].filter((e) => e.value < 100)),
    };
  },
  check: (q) => {
    const [dear = NaN, cheap = NaN] = amounts(q);
    const [now = NaN, rest = NaN, next = NaN, last = NaN] = percents(q);
    return (grab(q, /yields (\d+) kg/) * (next * dear + last * cheap)) / (now * dear + rest * cheap);
  },
});

const otherInput = figureTemplate({
  id: 'K27.input-of-the-other-material',
  conceptId: 'c1',
  difficulty: 'complex',
  format: COUNT,
  build(rng) {
    const m = rng.pick(MIXES);
    const share = rng.pick([30, 40, 50, 60, 70]);
    const cheap = rng.step(10, 40, 2);
    const dear = cheap + rng.step(10, 60, 5);
    const loss = rng.pick([10, 20]);
    const need = rng.step(500, 3000, 100);
    const gap = signOf(rng) * rng.step(20, 200, 10);
    const total = need - gap;
    const avg = (share * dear + (100 - share) * cheap) / 100;
    const other = Math.round((total * (100 - share)) / 1000) * 10 + signOf(rng) * rng.step(10, 80, 10);
    const answer = total - other;
    if (!isWhole(avg) || answer < 50 || other < 50) return null;
    return {
      text: `${pickMaker(rng)} makes ${m.product} from ${share}% ${m.dear} (standard price ${rupees(dear)} a kg) and ${100 - share}% ${m.cheap} (${rupees(cheap)}), with a normal loss of ${loss}% of the input. The records of ${pickMonth(rng)} are damaged. They still show an output of ${count((need * (100 - loss)) / 100)} kg, ${count(other)} kg of ${m.cheap} used, and a material yield variance of ${way(gap * avg)}. How many kilograms of ${m.dear} were used?`,
      conventions: ['The yield variance compares the standard input for the output with the actual total input, in the standard mix and at standard prices.'],
      hints: ['What does a kilogram of the standard mix cost?', 'The yield variance gives the total input.'],
      working: [
        { title: 'Standard input', text: `${count((need * (100 - loss)) / 100)} ÷ ${100 - loss}% = ${count(need)} kg` },
        { title: 'Cost of a kg of the standard mix', text: rupees(avg) },
        { title: 'Total input', text: `${rupees(Math.abs(gap * avg))} ÷ ${rupees(avg)} = ${count(Math.abs(gap))} kg ${gap > 0 ? 'saved' : 'too many'}: ${count(total)} kg` },
        { title: `${m.dear.charAt(0).toUpperCase()}${m.dear.slice(1)}`, text: `${count(total)} − ${count(other)} = ${count(answer)} kg` },
      ],
      explanation: `The output should have taken ${count(need)} kg. The variance is ${gap > 0 ? 'favourable, so less' : 'adverse, so more'} went in: ${count(total)} kg, of which ${count(answer)} were ${m.dear}.`,
      answer,
      errors: anyKey(rng, [
        err(need + gap - other, 'Read the direction of the yield variance the wrong way round.', 'Adverse means that more went in than the output should have needed.'),
        err(need - other, 'Left the yield variance out.', 'The total input was not the standard one.'),
        err((total * share) / 100, 'Split the total in the standard mix.', `The ${m.cheap} that was used is known, and it differs from the standard share.`),
        err((need * share) / 100, 'Gave the standard quantity.', 'The question asks for what was used.'),
        err((need * (100 - loss)) / 100 - gap - other, 'Started from the output.', 'The loss has to be added back first.'),
      ].filter((e) => e.value > 0)),
    };
  },
  check: (q) => {
    const [dear = NaN, cheap = NaN] = amounts(q);
    const [a = NaN, b = NaN, loss = NaN] = percents(q);
    const need = (100 * grab(q, /output of ([\d,]+) kg/)) / (100 - loss);
    return need - (100 * (signedIn(q)[0] ?? NaN)) / (a * dear + b * cheap) - grab(q, /kg, ([\d,]+) kg of/);
  },
});

// ---------------------------------------------------------------- hours, rates and gangs (c2)

const overtime = figureTemplate({
  id: 'K27.overtime-in-the-rate-variance',
  conceptId: 'c2',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const std = rng.step(80, 160, 10);
    const rate = std + rng.int(2, 9);
    const extra = rng.pick([50, 100]);
    const over = rng.step(60, 400, 20);
    const plain = over * rng.int(3, 7) + rng.step(0, 100, 20);
    const answer = (over * rate * extra) / 100;
    const times = extra === 50 ? 'one and a half times' : 'twice';
    return {
      text: `A department of ${pickMaker(rng)} worked ${count(plain + over)} hours in ${pickMonth(rng)}. For ${count(over)} of them, spent on a rush order that the sales office had promised, workers got ${times} their usual pay of ${rupees(rate)} an hour. The standard rate is ${rupees(std)}. How much of the adverse labour rate variance goes back to **the promise of the sales office**?`,
      conventions: ['The higher usual pay comes from a general agreement on wages. The hours of the rush order would otherwise have been worked at the usual pay.'],
      hints: ['What did an overtime hour cost more than a usual hour?', 'The pay agreement has nothing to do with the sales office.'],
      working: [
        { title: 'Extra pay in an overtime hour', text: `${extra}% of ${rupees(rate)}` },
        { title: 'For the rush order', text: `${count(over)} × ${extra}% × ${rupees(rate)} = ${rupees(answer)}` },
        { title: 'The rest', text: `${count(plain + over)} × ${rupees(rate - std)} = ${rupees((plain + over) * (rate - std))} comes from the pay agreement` },
      ],
      explanation: `${rupees(answer)} was paid only because the work had to be done in overtime. The other ${rupees((plain + over) * (rate - std))} comes from the general agreement, on all the hours. One variance, two people to ask.`,
      answer,
      errors: anyKey(rng, [
        err(over * (rate * (1 + extra / 100) - std), 'Charged the pay agreement on the overtime hours to the sales office.', 'These hours would have cost the new usual pay in any case.'),
        err((over * std * extra) / 100, 'Took the extra pay on the standard rate.', 'Overtime is paid on the usual pay as it is now.'),
        err(answer + (plain + over) * (rate - std), 'Gave the whole rate variance.', 'A part of it comes from the pay agreement.'),
        err((plain + over) * (rate - std), 'Gave the part that comes from the pay agreement.', 'The question asks for the other part.'),
        err(over * rate, 'Took the full pay of an hour.', 'Only the extra pay of an overtime hour was caused by the rush.'),
      ]),
    };
  },
  check: (q) => grab(q, /For ([\d,]+) of them/) * (amounts(q)[0] ?? NaN) * (/one and a half/.test(q.prompt.text) ? 0.5 : 1),
});

const gangHours = figureTemplate({
  id: 'K27.gang-hours-that-use-up-the-saving',
  conceptId: 'c2',
  difficulty: 'complex',
  format: COUNT,
  build(rng) {
    const rates = [rng.step(120, 160, 10), rng.step(80, 110, 10), rng.step(50, 70, 10)] as const;
    const planned = [rng.int(4, 9), rng.int(2, 7), rng.int(1, 5)] as const;
    const moved = rng.int(1, 3);
    const other = rng.int(0, 1);
    const sent = [planned[0] - moved, planned[1] + (other === 1 ? moved : 0), planned[2] + (other === 1 ? 0 : moved)] as const;
    if (sent[0] < 1) return null;
    const cost = (g: readonly number[]) => sum(g.map((n, i) => n * rates[i]!));
    const [a, b] = [cost(planned), cost(sent)];
    // Standard hours for which the money pays for whole hours of the other gang.
    const fits = Array.from({ length: 81 }, (_, i) => i + 20).filter((h) => isWhole((h * a) / b) && (h * a) / b - h >= 3);
    if (fits.length === 0) return null;
    const hours = rng.pick(fits);
    const idle = rng.int(2, 5);
    const paid = Math.round((hours * a) / b);
    const answer = paid - idle;
    if (answer === hours) return null;
    return {
      text: `A job should take the standard gang of ${pickMaker(rng)} ${hours} hours. A cheaper gang is to be sent, as shown below. It will be paid at the standard rates, also for ${idle} hours in which it cannot work, because the site is closed. For how many hours may it work on the job before the labour cost of the job is **above the standard**?`,
      tables: [table(['Grade', 'Standard gang', 'Gang to be sent', 'Rate an hour'], ['Skilled', 'Semi-skilled', 'Helpers'].map((g, i) => [g, String(planned[i]), String(sent[i]), rupees(rates[i]!)]))],
      hints: ['What does an hour of each gang cost?', 'The closed hours have to be paid from the same sum.'],
      working: [
        { title: 'Standard cost of the job', text: `${hours} × ${rupees(a)} = ${rupees(hours * a)}` },
        { title: 'Hours that this pays for', text: `${rupees(hours * a)} ÷ ${rupees(b)} = ${paid}` },
        { title: 'Hours of work', text: `${paid} − ${idle} = ${answer}` },
      ],
      explanation: `An hour of the gang costs ${rupees(b)} in place of ${rupees(a)}, so ${rupees(hours * a)} pays for ${paid} hours, and ${idle} of them are lost. If the job takes more than ${answer} hours of work, idle time and yield have used up the favourable mix.`,
      answer,
      errors: anyKey(rng, [
        err(paid, 'Forgot the hours in which the site is closed.', 'They are paid as well.'),
        err(paid + idle, 'Added the closed hours.', 'They use up a part of the money.'),
        err(hours, 'Gave the standard time.', 'The cheaper gang may take longer and still cost no more.'),
        err(hours - idle, 'Took the closed hours off the standard time.', 'An hour of this gang costs less, so more hours can be paid for.'),
        err(Math.round((hours * b) / a), 'Turned the two costs an hour round.', 'A cheaper gang can be paid for longer, not shorter.'),
      ]),
    };
  },
  check: (q) => {
    const rows = ['Skilled', 'Semi-skilled', 'Helpers'].map((g) => [val(q, g, 1), val(q, g, 2), val(q, g, 3)] as const);
    return (grab(q, / (\d+) hours\. A cheaper/) * sum(rows.map((r) => r[0] * r[2]))) / sum(rows.map((r) => r[1] * r[2])) - grab(q, /also for (\d+) hours/);
  },
});

// ---------------------------------------------------------------- overheads that follow batches (c7)

interface Batches { size: number; planned: number; rate: number; units: number; made: number; spent: number; text: string }
function batchCase(rng: Rng): Batches | null {
  const size = rng.step(200, 1000, 50);
  const planned = rng.int(12, 40);
  const rate = rng.step(1500, 6000, 100);
  const fair = planned + signOf(rng) * rng.int(1, 5);
  const made = fair + signOf(rng) * rng.int(1, 5);
  const spent = made * rate - signOf(rng) * rng.step(500, 6000, 100);
  if (made === planned || spent === planned * rate) return null;
  return {
    size, planned, rate, units: fair * size, made, spent,
    text: `Inspection and machine setting at ${pickMaker(rng)} are charged by the batch. The budget for ${pickMonth(rng)} was ${rupees(planned * rate)} for ${planned} batches of ${count(size)} units. In the month ${count(fair * size)} units were made in ${made} batches, and ${rupees(spent)} was spent.`,
  };
}
const BY_BATCH = 'This cost should rise and fall with the number of batches. The standard number of batches for an output is the output ÷ the standard batch size.';
const readBatches = (q: McqQuestion) => {
  const [budget = NaN, spent = NaN] = amounts(q);
  const [planned, size, units, made] = [grab(q, /for (\d+) batches of/), grab(q, /batches of ([\d,]+) units/), grab(q, /month ([\d,]+) units/), grab(q, /made in (\d+) batches/)];
  return { rate: budget / planned, fair: units / size, made, spent };
};

const batchCost = signedTemplate({
  id: 'K27.cost-variance-by-batches',
  conceptId: 'c7',
  difficulty: 'easy',
  build(rng) {
    const c = batchCase(rng);
    if (c === null) return null;
    const fair = c.units / c.size;
    const answer = fair * c.rate - c.spent;
    if (Math.abs(answer) < 400) return null;
    return {
      text: `${c.text} What is the overhead **cost variance**, on the basis of batches?`,
      conventions: [BY_BATCH],
      hints: ['In how many batches should the units have been made?'],
      working: [
        { title: 'Standard batches', text: `${count(c.units)} ÷ ${count(c.size)} = ${fair}` },
        { title: 'Allowed', text: `${fair} × ${rupees(c.rate)} = ${rupees(fair * c.rate)}` },
        { title: 'Against the amount spent', text: `${rupees(c.spent)}: ${way(answer)}` },
      ],
      explanation: `The output needed ${fair} batches, for which ${rupees(fair * c.rate)} is allowed. ${rupees(c.spent)} was spent: ${way(answer)}.`,
      answer,
      slips: [
        err(c.made * c.rate - c.spent, 'Allowed for the batches that were run.', 'That is the expenditure variance. The cost variance asks what the output should have needed.', true),
        err(c.planned * c.rate - c.spent, 'Compared the budget with the amount spent.', 'The budget is for another output.'),
        err((fair - c.made) * c.rate, 'Gave the effect of the number of batches.', 'It is one part of the cost variance. The other is the cost of each batch.'),
        err((fair - c.planned) * c.rate, 'Gave the effect of the change in output.', 'It says nothing about spending.'),
      ],
    };
  },
  check: (q) => {
    const b = readBatches(q);
    return b.fair * b.rate - b.spent;
  },
});

const batchSize = signedTemplate({
  id: 'K27.effect-of-the-batch-size',
  conceptId: 'c7',
  difficulty: 'medium',
  build(rng) {
    const c = batchCase(rng);
    if (c === null) return null;
    const fair = c.units / c.size;
    const answer = (fair - c.made) * c.rate;
    return {
      text: `${c.text} By how much did the **size of the batches** change this cost?`,
      conventions: [BY_BATCH],
      hints: ['How many batches should the output have taken, and how many were run?'],
      working: [
        { title: 'Standard batches', text: `${count(c.units)} ÷ ${count(c.size)} = ${fair}` },
        { title: 'Standard cost of a batch', text: `${rupees(c.planned * c.rate)} ÷ ${c.planned} = ${rupees(c.rate)}` },
        { title: 'Efficiency in batches', text: `(${fair} − ${c.made}) × ${rupees(c.rate)} = ${way(answer)}` },
      ],
      explanation: `The units were made in ${c.made} batches in place of ${fair}: ${way(answer)}. What each batch cost is another matter, and it shows in the expenditure variance.`,
      answer,
      slips: [
        err((c.planned - c.made) * c.rate, 'Compared with the batches of the budget.', 'The output changed too. Compare with the batches that this output should have taken.', true),
        err(c.made * c.rate - c.spent, 'Gave the expenditure variance.', 'It shows what the batches cost, not how many there were.'),
        err(fair * c.rate - c.spent, 'Gave the whole cost variance.', 'It holds the expenditure variance as well.'),
        err((fair - c.planned) * c.rate, 'Gave the effect of the change in output.', 'More or fewer units are not a matter of batch size.'),
      ],
    };
  },
  check: (q) => {
    const b = readBatches(q);
    return (b.fair - b.made) * b.rate;
  },
});

// ---------------------------------------------------------------- is a look worth it? (c4, c5)

const costOfLooking = figureTemplate({
  id: 'K27.expected-cost-of-looking',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const p = rng.pick([10, 15, 20, 25, 30, 40]);
    const cases = rng.pick([20, 40, 60, 80, 100]);
    const faults = (cases * p) / 100;
    const [look, repair] = [rng.step(1000, 6000, 200), rng.step(2000, 12_000, 500)];
    const loss = repair + rng.step(8000, 50_000, 1000);
    const x = investigation({ chance: p / 100, look, repair, loss });
    if (!isWhole(faults) || !isWhole(x.looking)) return null;
    return {
      text: `In the last years ${pickMaker(rng)} has looked into ${cases} usage variances of a certain size, and in ${faults} of them something was wrong. A look costs ${rupees(look)} and always finds the fault if there is one. To put it right costs ${rupees(repair)}. A fault that is left alone costs ${rupees(loss)} in the end. A new variance of this size has come up. What is the **expected cost of looking into it**?`,
      conventions: ['The chances are taken from the past cases.'],
      hints: ['Which cost is met in every case, and which only in some?'],
      working: [
        { title: 'Chance of a fault', text: `${faults} ÷ ${cases} = ${p}%` },
        { title: 'Expected cost of looking', text: `${rupees(look)} + ${p}% × ${rupees(repair)} = ${rupees(x.looking)}` },
        { title: 'Against leaving it alone', text: `${p}% × ${rupees(loss)} = ${rupees(x.leaving)}` },
      ],
      explanation: `The look is paid for in any case, and the repair in ${p}% of the cases: ${rupees(x.looking)}. To leave the variance alone has an expected cost of ${rupees(x.leaving)}, so ${x.gain > 0 ? 'it is worth a look' : x.gain < 0 ? 'it is better left alone' : 'the two are equal'}.`,
      answer: x.looking,
      errors: anyKey(rng, [
        err((p / 100) * (look + repair), 'Took the look itself as uncertain.', 'It is paid for whether or not something is wrong.'),
        err(look + repair, 'Took the repair as certain.', `Something is wrong in ${p}% of the cases only.`),
        err(look + (p / 100) * (loss - repair), 'Added the saving to the cost.', 'The saving belongs to the other side of the comparison.'),
        err(look + (1 - p / 100) * repair, 'Used the chance that nothing is wrong.', 'A repair is needed only if there is a fault.'),
        err(look + (p / 100) * loss, 'Charged the full loss after a look.', 'A look finds the fault, so it is put right and does not go on.'),
      ]),
    };
  },
  check: (q) => (amounts(q)[0] ?? NaN) + (grab(q, /in (\d+) of them/) / grab(q, /into (\d+) usage/)) * (amounts(q)[1] ?? NaN),
});

const worthOfLooking = figureTemplate({
  id: 'K27.most-worth-paying-for-a-look',
  conceptId: 'c5',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [p, d] = [rng.pick([20, 25, 30, 40, 50, 60]), rng.pick([50, 60, 70, 75, 80, 90])];
    const months = rng.int(3, 8);
    const monthly = rng.step(4000, 16_000, 500);
    const repair = rng.step(2000, 12_000, 500);
    const loss = months * monthly;
    if (loss - repair < 10_000) return null;
    const answer = (p * d * (loss - repair)) / 10_000;
    if (!isWhole(answer)) return null;
    return {
      text: `An adverse variance of ${rupees(monthly)} a month at ${pickMaker(rng)} will go on for ${months} months if nothing is done. The chance that it comes from a fault, and not from mere chance swings, is ${p}%. An outside engineer offers to look for the fault, but would find it only in ${d}% of the cases in which there is one. A fault that is found can be put right for ${rupees(repair)}, and the variance then stops at once. What is the **highest fee** that is worth paying for the engineer’s visit?`,
      conventions: ['If the variance comes from chance swings, or if the fault is not found, the visit changes nothing. The firm goes by expected values.'],
      hints: ['What is it worth to find the fault?', 'Two things have to come together: there is a fault, and the engineer finds it.'],
      working: [
        { title: 'Worth of finding the fault', text: `${months} × ${rupees(monthly)} − ${rupees(repair)} = ${rupees(loss - repair)}` },
        { title: 'Chance of finding it', text: `${p}% × ${d}% = ${pct((p * d) / 100)}` },
        { title: 'Highest fee', text: `${pct((p * d) / 100)} × ${rupees(loss - repair)} = ${rupees(answer)}` },
      ],
      explanation: `A visit brings ${rupees(loss - repair)} with a chance of ${pct((p * d) / 100)}. So it is worth up to ${rupees(answer)}, and a higher fee would cost more than it can be expected to save.`,
      answer,
      errors: anyKey(rng, [
        err((p * (loss - repair)) / 100, 'Took it for certain that the engineer finds the fault.', `The fault is found in ${d}% of the cases only.`),
        err((p * d * loss) / 10_000, 'Left out the cost of putting the fault right.', 'It has to be paid whenever the fault is found.'),
        err((p * d * loss) / 10_000 - repair, 'Took the repair as certain.', 'It is paid only if the fault is found.'),
        err((d * (loss - repair)) / 100, 'Left out the chance that there is no fault.', `There is a fault in ${p}% of the cases only.`),
        err((p * d * (loss - monthly - repair)) / 10_000, 'Left out one month.', 'The variance stops at once.'),
      ].filter((e) => e.value > 0)),
    };
  },
  check: (q) => {
    const [monthly = NaN, repair = NaN] = amounts(q);
    const [p = NaN, d = NaN] = percents(q);
    return (p / 100) * (d / 100) * (monthly * grab(q, /for (\d+) months/) - repair);
  },
});

const VARIANCES = ['Material usage', 'Labour efficiency', 'Power cost', 'Scrap', 'Idle time', 'Packing cost'] as const;
interface Waiting { name: string; amount: number; chance: number; hours: number }
const gainOf = (r: Waiting) => (r.amount * r.chance) / 100;
/** The row that is the only one with the highest value, if there is one. */
const top = (rows: readonly Waiting[], f: (r: Waiting) => number): Waiting | null => {
  const best = rows.filter((r) => f(r) === Math.max(...rows.map(f)));
  return best.length === 1 ? best[0]! : null;
};
const firstHour = computedTextTemplate({
  id: 'K27.where-the-first-hour-pays',
  conceptId: 'c4',
  difficulty: 'complex',
  build(rng) {
    const names = rng.shuffle([...VARIANCES]).slice(0, 4);
    // A large sum with little hope, a likely success on a small sum, a large saving that takes long, and a quick one.
    const kinds = [
      { amount: rng.step(48_000, 60_000, 2000), chance: rng.step(10, 20, 10), hours: rng.int(3, 9) },
      { amount: rng.step(8_000, 14_000, 2000), chance: 90, hours: rng.int(4, 9) },
      { amount: rng.step(36_000, 46_000, 2000), chance: rng.step(50, 80, 10), hours: rng.int(12, 18) },
      { amount: rng.step(18_000, 32_000, 2000), chance: rng.step(40, 70, 10), hours: rng.int(2, 6) },
    ];
    const rows: Waiting[] = rng.shuffle(kinds).map((k, i) => ({ name: names[i]!, ...k }));
    const [right, big, likely, total] = [top(rows, (r) => gainOf(r) / r.hours), top(rows, (r) => r.amount), top(rows, (r) => r.chance), top(rows, gainOf)];
    // Each way of ranking points to another variance, and the best one is clearly ahead.
    if (!right || !big || !likely || !total || new Set([right, big, likely, total]).size < 4) return null;
    const sorted = rows.map((r) => gainOf(r) / r.hours).sort((a, b) => b - a);
    if (sorted[0]! < 1.1 * sorted[1]!) return null;
    const each = (r: Waiting) => rupees(Math.round(gainOf(r) / r.hours));
    return {
      text: `The cost controller of ${pickMaker(rng)} has only a few hours this week and four adverse variances on the desk. The table shows what each will cost if it goes on, the chance that a look finds a cause that can be removed at no cost, and the hours a look takes. Which one should be looked into **first**?`,
      tables: [table(['Variance', 'Cost if it goes on', 'Chance of success', 'Hours needed'], rows.map((r) => [r.name, rupees(r.amount), `${r.chance}%`, String(r.hours)]))],
      conventions: ['The controller’s hours are the scarce thing, and the firm goes by expected values. If a cause is removed, the whole cost is saved.'],
      hints: ['What does a look bring, on average?', 'And what does it bring for each scarce hour?'],
      working: rows.map((r) => ({ title: r.name, text: `${rupees(r.amount)} × ${r.chance}% ÷ ${r.hours} hours = ${each(r)} an hour` })),
      explanation: `${right.name} brings the most for an hour of the controller: about ${each(right)}. Time is the limiting factor here, so size or chance alone does not settle it.`,
      correct: right.name,
      errors: [
        err(total.name, 'Took the largest expected saving, whatever the hours.', `It takes ${total.hours} hours, which could bring more elsewhere.`, true),
        err(big.name, 'Took the largest amount.', 'The chance of doing something about it and the hours count as well.'),
        err(likely.name, 'Took the highest chance.', 'A likely success on a small sum, or after many hours, brings little.'),
      ],
    };
  },
  check: (q) => {
    const rows = (q.prompt.tables?.[0]?.rows ?? []).map(([name = '']) => ({ name, value: (val(q, name) * val(q, name, 2)) / val(q, name, 3) }));
    return rows.reduce((a, b) => (b.value > a.value ? b : a)).name;
  },
});

// ---------------------------------------------------------------- control limits (c6)

const upperLimit = figureTemplate({
  id: 'K27.upper-limit-in-rupees',
  conceptId: 'c6',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const [mean, dev, k] = [rng.step(40, 120, 5), rng.int(2, 6), rng.pick([2, 3])];
    const rate = rng.step(60, 150, 5);
    const at = controlLimits(mean, dev, k);
    return {
      text: `Records of many normal weeks at ${pickMaker(rng)} show that a batch takes ${mean} labour hours on average, with a standard deviation of ${dev} hours. Labour costs ${rupees(rate)} an hour. A batch is looked into only if its hours lie more than ${k === 2 ? 'two' : 'three'} standard deviations from the average. Up to what **labour cost** is a batch left alone?`,
      hints: [`How many hours are ${k} standard deviations?`],
      working: [
        { title: 'Upper limit in hours', text: `${mean} + ${k} × ${dev} = ${at.upper}` },
        { title: 'In rupees', text: `${at.upper} × ${rupees(rate)} = ${rupees(at.upper * rate)}` },
      ],
      explanation: `Between ${at.lower} and ${at.upper} hours, a batch is within its usual swings. The upper limit costs ${rupees(at.upper * rate)}. A batch below ${at.lower} hours is looked into as well: it may have skipped a step.`,
      answer: at.upper * rate,
      errors: anyKey(rng, [
        err((mean + dev) * rate, 'Allowed for one standard deviation only.', `The limit lies ${k} of them from the average.`),
        err(at.lower * rate, 'Gave the lower limit.', 'A batch may also be too dear, and that limit was asked for.'),
        err(mean * rate, 'Gave the average cost.', 'Half of all normal batches lie above it.'),
        err((mean + k) * rate, `Added ${k} hours.`, `The distance is ${k} standard deviations, of ${dev} hours each.`),
        err((mean + k * dev * 2) * rate, 'Took the whole width of the band from the average.', 'The band lies on both sides of the average.'),
      ]),
    };
  },
  check: (q) => (grab(q, /takes (\d+) labour/) + (/more than two/.test(q.prompt.text) ? 2 : 3) * grab(q, /deviation of (\d+) hours/)) * (amounts(q)[0] ?? NaN),
});

const meanLimit = figureTemplate({
  id: 'K27.limit-for-the-mean-of-a-sample',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const n = rng.pick([4, 9, 16, 25]);
    const root = Math.sqrt(n);
    const dev = root * rng.int(8, 24);
    const mean = rng.step(500, 1500, 20);
    const k = rng.pick([2, 3]);
    const at = controlLimits(mean, dev, k, n);
    if (at.lower < 0 || k * dev > 0.6 * mean) return null;
    return {
      text: `The material cost of a normal unit at ${pickMaker(rng)} is ${rupees(mean)} on average, with a standard deviation of ${rupees(dev)}. Each evening the average cost of **${n} units** picked at random is plotted on a control chart, with limits at ${k === 2 ? 'two' : 'three'} standard deviations of such an average. Above which average cost does the chart call for a look?`,
      conventions: ['The standard deviation of the average of n units is the standard deviation of one unit divided by the square root of n.'],
      hints: [`An average of ${n} units swings less than a single unit.`],
      working: [
        { title: 'Standard deviation of the average', text: `${rupees(dev)} ÷ √${n} = ${rupees(dev / root)}` },
        { title: 'Upper limit', text: `${rupees(mean)} + ${k} × ${rupees(dev / root)} = ${rupees(at.upper)}` },
      ],
      explanation: `High and low units partly cancel in an average, so its limits lie closer: ${rupees(at.upper)}. With the wide limit for single units, ${rupees(mean + k * dev)}, a fault would go unseen for long.`,
      answer: at.upper,
      errors: anyKey(rng, [
        err(mean + k * dev, 'Used the limit for a single unit.', `An average of ${n} units swings only 1/${root} as much.`),
        err(mean + (k * dev) / n, `Divided by ${n}.`, `Divide by the square root of ${n}.`),
        err(mean + dev / root, 'Allowed for one standard deviation only.', `The chart uses ${k}.`),
        err(at.lower, 'Gave the lower limit.', 'The question asks for the average cost that is too high.'),
        err(mean + (k * dev) / root / 2, 'Halved the distance.', `The distance is the full ${k} standard deviations on each side.`),
        err(mean - k * dev, 'Gave the lower limit for a single unit.', 'Both the side and the spread are wrong.'),
      ]),
    };
  },
  check: (q) => (amounts(q)[0] ?? NaN) + ((/at two/.test(q.prompt.text) ? 2 : 3) * (amounts(q)[1] ?? NaN)) / Math.sqrt(grab(q, /average cost of \*\*(\d+) units/)),
});

const falseAlarms = figureTemplate({
  id: 'K27.cost-of-false-alarms',
  conceptId: 'c6',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [each, months, look] = [rng.step(200, 1000, 200), rng.int(3, 6), rng.step(400, 1500, 50)];
    const [narrow, wide] = [5, 0.5];
    const saved = (each * months * (narrow - wide)) / 100;
    if (!isWhole(saved)) return null;
    return {
      text: `${pickMaker(rng)} follows ${count(each)} variances a month on control charts. All its processes run normally. With narrow limits about 5% of the results of a normal process fall outside, and with wide limits about 0.5%. To look into one result costs ${rupees(look)}. How much would the firm save in ${months} months by changing **from the narrow to the wide limits**?`,
      conventions: ['The chances apply to each result, and every result outside the limits is looked into.'],
      hints: ['All looks are false alarms here, as nothing is wrong.'],
      working: [
        { title: 'Results in the period', text: `${count(each)} × ${months} = ${count(each * months)}` },
        { title: 'False alarms avoided', text: `${count(each * months)} × (5% − 0.5%) = ${count(saved)}` },
        { title: 'Saved', text: `${count(saved)} × ${rupees(look)} = ${rupees(saved * look)}` },
      ],
      explanation: `Wide limits save ${rupees(saved * look)} of useless looks. The price is that real faults are found later, or not at all, so wide limits suit a dear look and a cheap fault.`,
      answer: saved * look,
      errors: anyKey(rng, [
        err((each * months * narrow * look) / 100, 'Gave the whole cost with narrow limits.', 'Wide limits still bring a few false alarms.'),
        err((each * (narrow - wide) * look) / 100, 'Counted one month only.', `The period has ${months} months.`),
        err((each * months * (narrow - wide) * look) / 200, 'Counted one side of the limits only.', 'The 5% and the 0.5% hold for both sides together, and both sides are looked into.'),
        err((each * months * (narrow + wide) * look) / 100, 'Added the two rates.', 'The saving is the difference.'),
        err((each * (months - 1) * (narrow - wide) * look) / 100, 'Left out one month.', 'The change works from the first month.'),
      ]),
    };
  },
  check: (q) => ((grab(q, /follows ([\d,]+) variances/) * grab(q, /in (\d+) months/) * ((percents(q)[0] ?? NaN) - (percents(q)[1] ?? NaN))) / 100) * (amounts(q)[0] ?? NaN),
});

export const figureTemplates: Template<McqQuestion>[] = [
  flexed, steady, upperLimit, batchCost, substitution, overtime, batchSize, costOfLooking, falseAlarms, yieldNeeded, otherInput, gangHours, worthOfLooking, firstHour, meanLimit,
].map(twoMarks);
