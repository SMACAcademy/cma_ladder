/**
 * K03 figure templates: value as function for its cost (c5), stages of a trade and a buyer's gain in figures (c2), what a
 * strip-down tells (c3), one idea in a whole family (c6), what a function costs (c7), and ideas judged over their life (c8).
 */
import type { McqQuestion } from '@/content/types';
import { table } from '@/content/rich';
import { cheapestThatServes, equalPrice, functionCosts, valueRise, yearlyOwning } from '@/engine/strategic/functionValue';
import type { Template } from '../api';
import { COUNT, PERCENT, RUPEES, amounts, computedTextTemplate, count, err, figureTemplate, grab, percents, rupees, sum, val } from '../C/costing.shared';
import { anyKey, at, dec, isTie, often, pickGoods, pickMaker, twoMarks, whole } from './K01.shared';

// ---------------------------------------------------------------- c5: value in figures

const rise = figureTemplate({
  id: 'K03.rise-in-value-at-the-same-function',
  conceptId: 'c5',
  difficulty: 'easy',
  format: PERCENT,
  build(rng) {
    const now = rng.step(40, 400, 5);
    const cut = rng.int(5, 40);
    const old = now + cut;
    const pctOff = (100 * cut) / old;
    if (pctOff < 8 || pctOff > 32 || isTie((100 * cut) / now, 2) || isTie(pctOff, 2)) return null;
    const units = rng.step(20_000, 90_000, 10_000);
    return {
      text: `A value analysis lowers the cost of a part from ${rupees(old)} to ${rupees(now)}. The part does exactly what it did before. ${pickMaker(rng)} uses ${count(units)} of them a year. By what percentage has the **value** of the part risen?`,
      conventions: ['Value = function ÷ cost.'],
      hints: ['The function has not changed. Compare 1 ÷ new cost with 1 ÷ old cost.'],
      working: [
        { title: 'Value before and after', text: `Function ÷ ${old}, and function ÷ ${now}` },
        { title: 'New value against the old one', text: `${old} ÷ ${now} = ${dec(old / now, 4)}` },
        { title: 'Rise', text: `(${old} − ${now}) ÷ ${now} = ${dec((100 * cut) / now)}%` },
      ],
      explanation: `The cost has fallen by ${dec(pctOff)}%, but the value has risen by ${dec((100 * cut) / now)}%. The saving is measured against the new cost, as value turns the cost upside down.`,
      answer: valueRise(0, -pctOff),
      errors: anyKey(rng, [
        err(pctOff, 'Gave the fall in cost.', 'Value has cost below the line, so it rises by more than cost falls.'),
        err((100 * now) / old, 'Gave the new cost as a percentage of the old.', 'The question asks for the rise in value.'),
        err((100 * old) / now, 'Gave the new value as a percentage of the old.', 'The rise is what goes beyond 100%.'),
        err((200 * cut) / (old + now), 'Took the average of both costs as the base.', 'The rise is measured from the old value.'),
        err((200 * cut) / now, 'Doubled the saving.', 'It counts once.'),
      ], 2),
    };
  },
  check: (q) => {
    const [a = NaN, b = NaN] = amounts(q);
    return (a / b - 1) * 100;
  },
});

const both = figureTemplate({
  id: 'K03.change-in-value-when-both-move',
  conceptId: 'c5',
  difficulty: 'medium',
  format: PERCENT,
  build: often((rng) => {
    const [f0, f1] = [rng.step(50, 80, 5), rng.step(60, 98, 2)];
    const [c0, c1] = [rng.step(100, 400, 20), rng.step(100, 480, 10)];
    const [df, dc] = [(100 * (f1 - f0)) / f0, (100 * (c1 - c0)) / c0];
    const answer = valueRise(df, dc);
    if (df < 10 || dc < 4 || dc > df - 4 || answer < 3 || Math.abs(df - dc - answer) < 0.4 || [df, dc, answer].some((x) => isTie(x, 2))) return null;
    return {
      text: `A panel of users gives the ${pickGoods(rng).one} of ${pickMaker(rng)} ${f0} points of 100 for what it does. A new design gets ${f1} points. The unit cost rises from ${rupees(c0)} to ${rupees(c1)}. By what percentage does the **value** rise?`,
      conventions: ['Value = function ÷ cost. The points measure the function.'],
      hints: ['How many points does a rupee buy before and after?'],
      working: [
        { title: 'Function', text: `${f1} ÷ ${f0} = ${dec(f1 / f0, 4)}` },
        { title: 'Cost', text: `${c1} ÷ ${c0} = ${dec(c1 / c0, 4)}` },
        { title: 'Value', text: `(${f1} ÷ ${f0}) ÷ (${c1} ÷ ${c0}) = ${dec(1 + answer / 100, 4)}, a rise of ${dec(answer)}%` },
      ],
      explanation: `The function gains ${dec(df)}% and the cost ${dec(dc)}%. Value is one divided by the other, so it rises by ${dec(answer)}%. A dearer product can be the better value.`,
      answer,
      errors: anyKey(rng, [
        err(df - dc, 'Took one percentage from the other.', 'Function is divided by cost, not reduced by it.'),
        err(df, 'Left out the higher cost.', 'It takes a part of the gain away.'),
        err(dc, 'Gave the rise in cost.', 'The question asks for value.'),
        err(100 * (((100 + df) / 100) * ((100 + dc) / 100) - 1), 'Multiplied by the rise in cost.', 'A higher cost lowers the value.'),
        err(Math.abs(answer - (100 * dc) / (100 + dc)), 'Took off the higher cost twice.', 'It is in the ratio once.'),
      ], 2),
    };
  }),
  check: (q) => {
    const [c0 = NaN, c1 = NaN] = amounts(q);
    return 100 * (grab(q, /gets (\d+) points/) / c1 / (grab(q, /(\d+) points of 100/) / c0) - 1);
  },
});

const WAYS = ['Four screws', 'A steel clip', 'Glue', 'A thread in the cover', 'A plastic hook', 'Two rivets'] as const;
const cheapest = computedTextTemplate({
  id: 'K03.cheapest-way-that-does-the-work',
  conceptId: 'c5',
  difficulty: 'medium',
  build: often((rng) => {
    const names = rng.shuffle([...WAYS]).slice(0, 4);
    const [force, life] = [rng.step(40, 80, 10), rng.int(5, 8)];
    const rate = rng.pick([2, 3, 4]);
    const rows = names.map(() => ({ price: rng.int(2, 20), minutes: rng.int(1, 6), force: rng.step(force - 30, force + 60, 5), life: rng.int(life - 3, life + 6) }));
    const cost = rows.map((x) => x.price + x.minutes * rate);
    const right = cheapestThatServes(rows.map((x, i) => ({ cost: at(cost, i), results: [x.force, x.life] })), [force, life]);
    if (right < 0 || new Set(cost).size < 4 || new Set(rows.map((x) => x.price)).size < 4 || rows.some((x) => x.force === force || x.life === life)) return null;
    const pass = rows.map((x) => x.force >= force && x.life >= life);
    const low = cost.indexOf(Math.min(...cost));
    // One cheaper way fails a test, and another way that passes looks cheaper before the work is added.
    const lure = rows.findIndex((x, i) => i !== right && pass[i] && x.price < (rows[right]?.price ?? 0));
    if (low === right || lure < 0) return null;
    const last = [0, 1, 2, 3].find((i) => ![right, low, lure].includes(i)) ?? 0;
    const failed = (i: number) => ((rows[i]?.force ?? 0) < force ? `It holds only ${rows[i]?.force} kg.` : `It lasts only ${rows[i]?.life} years.`);
    return {
      text: `The function of a part is “holds cover”. The cover must bear a pull of at least ${force} kg and last at least ${life} years. A value analysis finds four ways. Fitting costs ${rupees(rate)} a minute. Which way should be chosen?`,
      tables: [table(['Way', 'Price (₹)', 'Minutes to fit', 'Holds (kg)', 'Lasts (years)'], names.map((n, i) => [n, String(rows[i]?.price), String(rows[i]?.minutes), String(rows[i]?.force), String(rows[i]?.life)]))],
      hints: ['First strike out the ways that fail a test.', 'Then add the fitting to the price.'],
      working: names.map((n, i) => ({ title: n, text: `${rows[i]?.price} + ${rows[i]?.minutes} × ${rate} = ${rupees(at(cost, i))}. ${pass[i] ? 'Passes both tests.' : `Fails. ${failed(i)}`}` })),
      explanation: `“${names[right]}” costs ${rupees(at(cost, right))} with the fitting and passes both tests. Function comes first, and cost second.`,
      correct: at(names, right),
      errors: [
        err(at(names, low), 'Took the lowest cost without a look at the tests.', failed(low), true),
        err(at(names, lure), 'Compared the prices alone.', `With the fitting it costs ${rupees(at(cost, lure))}.`),
        err(at(names, last), pass[last] ? 'Overlooked a cheaper way.' : 'Overlooked a failed test.', pass[last] ? `It costs ${rupees(at(cost, last))} with the fitting.` : failed(last)),
      ],
    };
  }, 400),
  check: (q) => {
    const [force, life, rate] = [grab(q, /at least (\d+) kg/), grab(q, /at least (\d+) years/), amounts(q)[0] ?? NaN];
    const rows = q.prompt.tables?.[0]?.rows ?? [];
    const good = rows.filter((r) => Number(r[3]) >= force && Number(r[4]) >= life).map((r) => [r[0] ?? '', Number(r[1]) + Number(r[2]) * rate] as const);
    return [...good].sort((a, b) => a[1] - b[1])[0]?.[0] ?? '';
  },
});

// ---------------------------------------------------------------- c2: stages of a trade, and a buyer's gain

const TRADES = [
  ['a litre of groundnut oil', ['Farmer', 'Mill', 'Bottler', 'Dealer']],
  ['a cotton shirt', ['Spinner', 'Weaver', 'Tailor', 'Shop']],
  ['a wooden chair', ['Sawmill', 'Carpenter', 'Painter', 'Dealer']],
  ['a jar of honey', ['Beekeeper', 'Collector', 'Bottler', 'Dealer']],
] as const;
const stage = computedTextTemplate({
  id: 'K03.stage-that-earns-best-on-its-capital',
  conceptId: 'c2',
  difficulty: 'medium',
  build: often((rng) => {
    const [good, stages] = rng.pick(TRADES);
    const rows = stages.map(() => {
      const [profit, turns] = [rng.int(4, 40), rng.pick([10, 12, 15, 20, 25, 30, 40])];
      return { cost: rng.step(20, 160, 5), profit, capital: Math.round((profit * 100) / turns) };
    });
    const back = rows.map((x) => (100 * x.profit) / x.capital);
    const pick = (xs: readonly number[]) => xs.indexOf(Math.max(...xs));
    const [right, most, margin] = [pick(back), pick(rows.map((x) => x.profit)), pick(rows.map((x) => x.profit / (x.cost + x.profit)))];
    const sorted = [...back].sort((a, b) => b - a);
    if (new Set([right, most, margin]).size < 3 || (sorted[0] ?? 0) - (sorted[1] ?? 0) < 3 || new Set(rows.map((x) => x.profit)).size < 4) return null;
    const last = [0, 1, 2, 3].find((i) => ![right, most, margin].includes(i)) ?? 0;
    const r = (i: number) => `Its return is ${dec(at(back, i), 1)}%, against ${dec(at(back, right), 1)}% of the best stage.`;
    return {
      text: `${pickMaker(rng)} studies the chain behind ${good}. The table shows the four stages. Each buys from the one before it. In which stage does capital earn the **highest return**?`,
      tables: [table(['Stage', 'Own cost (₹)', 'Profit (₹)', 'Capital tied up (₹)'], stages.map((s, i) => [s, String(rows[i]?.cost), String(rows[i]?.profit), String(rows[i]?.capital)]))],
      conventions: ['All figures are for one unit sold in a year. Own cost leaves out what is paid to the stage before.'],
      hints: ['Divide the profit of each stage by the capital that it ties up.'],
      working: stages.map((s, i) => ({ title: s, text: `${rows[i]?.profit} ÷ ${rows[i]?.capital} = ${dec(at(back, i), 1)}%` })),
      explanation: `${stages[right]}: ${dec(at(back, right), 1)}% a year. The largest profit a unit need not be the best business. What counts is the capital behind it.`,
      correct: at(stages, right),
      errors: [
        err(at(stages, most), 'Took the largest profit a unit.', r(most), true),
        err(at(stages, margin), 'Divided the profit by cost and profit.', `The question asks for the return on capital. ${r(margin)}`),
        err(at(stages, last), 'Did not work out all four returns.', r(last)),
      ],
    };
  }, 400),
  check: (q) => {
    const rows = q.prompt.tables?.[0]?.rows ?? [];
    return [...rows].sort((a, b) => Number(b[2]) / Number(b[3]) - Number(a[2]) / Number(a[3]))[0]?.[0] ?? '';
  },
});

const takeOver = figureTemplate({
  id: 'K03.gain-from-taking-over-a-stage',
  conceptId: 'c2',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const g = pickGoods(rng);
    const units = rng.step(5000, 30_000, 1000);
    const [price, dealer] = [rng.step(500, 2000, 100), rng.pick([15, 20, 25])];
    const margin = (price * dealer) / 100;
    const own = Math.round((margin * rng.pick([0.2, 0.25, 0.3, 0.35])) / 5) * 5;
    const fixed = rng.step(3, 20, 1) * 50_000;
    const capital = rng.step(10, 60, 5) * 1_00_000;
    const rate = rng.pick([8, 10, 12, 15]);
    const answer = units * (margin - own) - fixed - (capital * rate) / 100;
    if (!whole(margin) || answer < 0.12 * units * margin) return null;
    return {
      text: `${pickMaker(rng)} sells ${count(units)} ${g.many} a year through dealers. The user pays ${rupees(price)}, and the dealer keeps ${dealer}% of this. The firm thinks of selling through shops of its own at the same price and in the same number. Packing and delivery would then cost it ${rupees(own)} more a unit, and the shops ${rupees(fixed)} a year. They would tie up ${rupees(capital)}, on which the firm could earn ${rate}% a year elsewhere. What would the firm gain in a year, **after this return on the capital**?`,
      hints: ['How much of the user’s money would come to the firm in addition?', 'Which costs would the firm take over from the dealers?'],
      working: [
        { title: 'Margin taken over', text: `${count(units)} × ${dealer}% of ${rupees(price)} = ${rupees(units * margin)}` },
        { title: 'Costs taken over', text: `${count(units)} × ${rupees(own)} + ${rupees(fixed)} = ${rupees(units * own + fixed)}` },
        { title: 'Return given up', text: `${rate}% of ${rupees(capital)} = ${rupees((capital * rate) / 100)}` },
        { title: 'Gain', text: `${rupees(units * margin)} − ${rupees(units * own + fixed)} − ${rupees((capital * rate) / 100)} = ${rupees(answer)}` },
      ],
      explanation: `The dealers’ margin of ${rupees(units * margin)} is not profit. The dealers pay for shops, staff and capital out of it. After these, ${rupees(answer)} is left, as long as the users come to the new shops.`,
      answer,
      errors: anyKey(rng, [
        err(units * (margin - own) - fixed, 'Left out the return on the capital.', 'The money could earn something elsewhere.'),
        err(units * margin - fixed - (capital * rate) / 100, 'Left out packing and delivery.', 'The dealers have borne these costs until now.'),
        err(units * (margin - own) - (capital * rate) / 100, 'Left out the cost of the shops.', 'They have to be paid each year.'),
        err(units * ((price * dealer) / (100 + dealer) - own) - fixed - (capital * rate) / 100, 'Took the margin as a percentage of the dealer’s cost.', 'The dealer keeps the percentage of what the user pays.'),
        err(answer - (capital * rate) / 100, 'Took off the return twice.', 'It is given up once a year.'),
      ]),
    };
  },
  check: (q) => {
    const [price = NaN, own = NaN, fixed = NaN, capital = NaN] = amounts(q);
    const [d = NaN, rate = NaN] = percents(q);
    return (grab(q, /sells ([\d,]+) /) * (price * d - 100 * own) - capital * rate) / 100 - fixed;
  },
});

const MACHINES = ['pump', 'compressor', 'oven', 'loom', 'press'] as const;
const mostPaid = figureTemplate({
  id: 'K03.price-at-which-the-buyer-is-as-well-off',
  conceptId: 'c2',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const m = rng.pick(MACHINES);
    const rival = rng.step(80_000, 3_00_000, 10_000);
    const years = rng.pick([4, 5, 6, 8]);
    const [power, tariff] = [rng.step(800, 3000, 100), rng.pick([7, 8, 9, 10])];
    const repairs = rng.step(2000, 9000, 500);
    const training = rng.step(4000, 20_000, 2000);
    const saved = power * tariff + repairs;
    const answer = equalPrice({ rival, savedAYear: saved, years, extraOnce: training });
    return {
      text: `Factories can buy a rival’s ${m} for ${rupees(rival)}. The new ${m} of ${pickMaker(rng)} does the same work, but uses ${count(power)} units of power a year less at ${rupees(tariff)} a unit, and needs ${rupees(repairs)} a year less for repairs. The buyer would have to train its staff once for ${rupees(training)}. Both machines serve for ${years} years. Up to which price is the buyer no worse off with the new ${m}?`,
      conventions: ['Interest is left out.'],
      hints: ['What does the buyer save over the whole life?', 'What does the change cost the buyer?'],
      working: [
        { title: 'Saved in a year', text: `${count(power)} × ${rupees(tariff)} + ${rupees(repairs)} = ${rupees(saved)}` },
        { title: 'Saved over the life', text: `${years} × ${rupees(saved)} = ${rupees(years * saved)}` },
        { title: 'Price', text: `${rupees(rival)} + ${rupees(years * saved)} − ${rupees(training)} = ${rupees(answer)}` },
      ],
      explanation: `At ${rupees(answer)} both machines cost the buyer the same over ${years} years. The firm should ask for less than this, as nobody changes for nothing. It should decide on a price from what the buyer gains, and not only from its own cost.`,
      answer,
      errors: anyKey(rng, [
        err(answer + training, 'Left out the training.', 'It is a cost of the change for the buyer.'),
        err(rival + saved - training, 'Counted the savings of one year.', `The machine serves for ${years} years.`),
        err(rival + years * power * tariff - training, 'Left out the repairs.', 'They are saved each year as well.'),
        err(years * saved - training, 'Left out the price of the rival.', 'The buyer would have to pay it in any case.'),
        err(answer + 2 * training, 'Added the training.', 'It is paid by the buyer, so it lowers what the machine is worth.'),
        err(rival + years * (saved - training), 'Charged the training in each year.', 'It is paid once.'),
      ]),
    };
  },
  check: (q) => {
    const [rival = NaN, tariff = NaN, repairs = NaN, training = NaN] = amounts(q);
    return rival - training + (grab(q, /uses ([\d,]+) units/) * tariff + repairs) * grab(q, /for (\d) years/);
  },
});

// ---------------------------------------------------------------- c3: a rival's product on the table

const MOTORS = ['table fan', 'mixer', 'hair dryer', 'water pump', 'grinder'] as const;
const PARTS = ['Casing', 'Motor', 'Switch', 'Cable', 'Stand', 'Cover'] as const;
const strip = figureTemplate({
  id: 'K03.saving-that-a-strip-down-shows',
  conceptId: 'c3',
  difficulty: 'medium',
  format: RUPEES,
  build: often((rng) => {
    const names = rng.shuffle([...PARTS]).slice(0, 5);
    const verdicts = rng.shuffle(['as good', 'as good', 'as good', 'worse', rng.pick(['worse', 'as good'])]);
    const own = names.map(() => rng.step(20, 160, 5));
    const theirs = own.map((x) => x + rng.pick([-30, -25, -20, -15, -10, -5, 5, 10, 15]));
    const less = own.map((x, i) => x - at(theirs, i));
    const take = less.map((d, i) => d > 0 && verdicts[i] === 'as good');
    const answer = sum(less.filter((_, i) => take[i]));
    const worse = sum(less.filter((d, i) => d > 0 && verdicts[i] === 'worse'));
    const dearer = -sum(less.filter((d, i) => d < 0 && verdicts[i] === 'as good'));
    if (take.filter(Boolean).length < 2 || worse === 0 || dearer === 0 || theirs.some((x) => x < 10)) return null;
    return {
      text: `${pickMaker(rng)} takes the best-selling ${rng.pick(MOTORS)} of a rival apart. The table shows for each part what it costs the firm, what it would cost if made in the way of the rival, and what users say about the rival’s part. How much can the firm save on a unit **without giving the user less**?`,
      tables: [table(['Part', 'Way of the firm (₹)', 'Way of the rival (₹)', 'Rival’s part is'], names.map((x, i) => [x, String(at(own, i)), String(at(theirs, i)), at(verdicts, i)]))],
      conventions: ['Each part can be changed without the others.'],
      hints: ['For which parts is the rival’s way both cheaper and as good?'],
      working: [...names.map((x, i) => ({ title: x, text: take[i] ? `${at(own, i)} − ${at(theirs, i)} = ${rupees(at(less, i))}` : at(less, i) > 0 ? 'Cheaper, but worse: keep the own way' : 'The own way is cheaper' })), { title: 'Saving', text: rupees(answer) }],
      explanation: `${rupees(answer)} a unit. A strip-down is no order to copy. The firm takes over what is cheaper and as good, and keeps what it does better or for less. It must also check that no patent stands in the way.`,
      answer,
      errors: anyKey(rng, [
        err(answer + worse, 'Took over the worse parts as well.', 'The user would get less for them.'),
        err(Math.abs(answer - dearer), 'Took over dearer parts as well.', 'Where the own way is cheaper, it stays.'),
        err(Math.abs(sum(less)), 'Compared the two totals.', 'The firm can choose part by part.'),
        err(worse, 'Took only the parts that are worse.', 'These are the ones to leave alone.'),
        err(Math.max(...less.filter((_, i) => take[i])), 'Took over the best part only.', 'Each part can be changed without the others.'),
      ]),
    };
  }),
  check: (q) => sum((q.prompt.tables?.[0]?.rows ?? []).map((r) => (r[3] === 'as good' ? Math.max(0, Number(r[1]) - Number(r[2])) : 0))),
});

// ---------------------------------------------------------------- c6: one idea in a family

const family = figureTemplate({
  id: 'K03.saving-from-one-idea-in-a-family',
  conceptId: 'c6',
  difficulty: 'medium',
  format: RUPEES,
  build: often((rng) => {
    const names = ['Small', 'Middle', 'Large', 'Extra large'] as const;
    const units = names.map(() => rng.step(2000, 24_000, 1000));
    const saving = names.map(() => rng.int(3, 15));
    const adapt = names.map(() => rng.step(20_000, 1_20_000, 10_000));
    const net = names.map((_, i) => at(units, i) * at(saving, i) - at(adapt, i));
    const good = net.filter((x) => x > 0);
    const bad = net.filter((x) => x < 0);
    if (good.length !== 3 || bad.length !== 1 || net.some((x) => Math.abs(x) < 6000)) return null;
    const answer = sum(good);
    return {
      text: `${pickMaker(rng)} has found a clip that replaces the screws of its ${pickGoods(rng).many}. The clip would serve four models. For each model the drawing and the tools must be changed once. The models will be sold for one more year. What is the largest net saving that the firm can reach?`,
      tables: [table(['Model', 'Units in the year', 'Saving a unit (₹)', 'Change of drawing and tools (₹)'], names.map((n, i) => [n, count(at(units, i)), String(at(saving, i)), count(at(adapt, i))]))],
      hints: ['Work out each model by itself. The firm need not use the clip in all of them.'],
      working: [...names.map((n, i) => ({ title: n, text: `${count(at(units, i))} × ${rupees(at(saving, i))} − ${rupees(at(adapt, i))} = ${at(net, i) < 0 ? '−' : ''}${rupees(Math.abs(at(net, i)))}` })), { title: 'Net saving', text: rupees(answer) }],
      explanation: `The clip pays in three of the four models: ${rupees(answer)}. One idea should be tried in the whole family, but it need not pay everywhere.`,
      answer,
      errors: anyKey(rng, [
        err(answer + sum(bad), 'Used the clip in all four models.', 'One of them costs more to change than it saves.'),
        err(sum(names.map((_, i) => at(units, i) * at(saving, i))), 'Left out the changes of drawings and tools.', 'They have to be paid for each model.'),
        err(Math.max(...net), 'Took the best model only.', 'Two more models pay as well.'),
        err(sum(names.map((_, i) => at(units, i) * at(saving, i))) - Math.max(...adapt), 'Paid for one change of tools only.', 'Each model needs its own.'),
        err(answer - Math.min(...good), 'Overlooked a model that pays.', 'Each model with a net saving should be changed.'),
      ]),
    };
  }),
  check: (q) => sum(['Small', 'Middle', 'Large', 'Extra large'].map((n) => Math.max(0, val(q, n) * val(q, n, 2) - val(q, n, 3)))),
});

// ---------------------------------------------------------------- c7: what a function costs

/** Each part with the function that it serves first and the one that it may serve besides. */
const PRODUCTS = [
  ['desk lamp', ['Gives light', 'Stands firm', 'Looks good'], [['Bulb holder', 0, 1], ['Foot', 1, 2], ['Arm', 1, 0], ['Shade', 2, 0]]],
  ['wall clock', ['Shows time', 'Keeps dust out', 'Looks good'], [['Works', 0, 1], ['Glass', 1, 2], ['Dial', 0, 2], ['Frame', 2, 1]]],
  ['tea flask', ['Keeps hot', 'Pours clean', 'Looks good'], [['Inner bottle', 0, 1], ['Outer shell', 2, 0], ['Stopper', 1, 0], ['Handle', 1, 2]]],
  ['school desk', ['Holds books', 'Stands firm', 'Looks good'], [['Top', 0, 2], ['Frame', 1, 2], ['Drawer', 0, 2], ['Feet', 1, 2]]],
] as const;
const matrix = figureTemplate({
  id: 'K03.cost-of-a-function-above-its-worth',
  conceptId: 'c7',
  difficulty: 'complex',
  format: RUPEES,
  build: often((rng) => {
    const [good, functions, parts] = rng.pick(PRODUCTS);
    const costs = parts.map(() => rng.step(40, 300, 20));
    const shares = parts.map(([, first, second]) => {
      const main = rng.pick([50, 60, 70, 80, 90, 100]);
      return functions.map((_, i) => (i === first ? main : i === second ? 100 - main : 0));
    });
    const cost = functionCosts(costs, shares);
    const total = sum(costs);
    const f = rng.int(0, 2);
    const worthPct = rng.step(10, 60, 5);
    const worth = (total * worthPct) / 100;
    const answer = at(cost, f) - worth;
    if (cost.some((x) => !whole(x) || x < 40) || !whole(worth) || answer < 15 || answer > 0.4 * total) return null;
    const col = (i: number) => sum(shares.map((r) => at(r, i)));
    return {
      text: `A ${good} costs ${rupees(total)} to make. A team has noted what each part does. Buyers were asked how much of the price they pay for each function. They give “${functions[f]}” a share of ${worthPct}%. By how many rupees does this function **cost more** than ${worthPct}% of the total cost?`,
      tables: [table(['Part', 'Cost (₹)', ...functions], parts.map(([p], i) => [p, String(at(costs, i)), ...at(shares, i).map((x) => `${x}%`)]))],
      hints: ['Add up what each part spends on this function.', 'Compare it with the share that buyers give it.'],
      working: [
        { title: `Cost of “${functions[f]}”`, text: `${parts.map((_, i) => `${at(costs, i)} × ${at(at(shares, i), f)}%`).join(' + ')} = ${rupees(at(cost, f))}` },
        { title: 'Worth to buyers', text: `${worthPct}% of ${rupees(total)} = ${rupees(worth)}` },
        { title: 'Too much', text: `${rupees(at(cost, f))} − ${rupees(worth)} = ${rupees(answer)}` },
      ],
      explanation: `The function takes ${rupees(at(cost, f))} and is worth ${rupees(worth)} to buyers. So the team looks here for ideas first, and in the parts that spend the most on this function.`,
      answer,
      errors: anyKey(rng, [
        err(at(cost, f), 'Gave the whole cost of the function.', 'The question asks how far it lies above its worth.'),
        err(Math.abs((total * col(f)) / 400 - worth), 'Took the plain average of the four shares.', 'The parts have different costs, so the shares must be weighted.'),
        err(Math.abs(at(cost, (f + 1) % 3) - worth), 'Used another column.', `The function asked for is “${functions[f]}”.`),
        err(worth, 'Gave the worth of the function.', 'It has to be taken from its cost.'),
        err(Math.abs(Math.max(...costs.map((c, i) => (c * at(at(shares, i), f)) / 100)) - worth), 'Counted the largest part only.', 'All parts that serve the function count.'),
      ]),
    };
  }, 200),
  check: (q) => {
    const t = q.prompt.tables?.[0];
    const name = /give “([^”]+)”/.exec(q.prompt.text)?.[1] ?? '';
    const col = t?.head.indexOf(name) ?? -1;
    const rows = t?.rows ?? [];
    const num = (x: string | undefined) => Number((x ?? '').replace('%', ''));
    const total = sum(rows.map((r) => num(r[1])));
    return sum(rows.map((r) => (num(r[1]) * num(r[col])) / 100)) - (total * (percents(q)[0] ?? NaN)) / 100;
  },
});

// ---------------------------------------------------------------- c8: is the idea worth it?

const enough = figureTemplate({
  id: 'K03.units-until-the-change-has-paid',
  conceptId: 'c8',
  difficulty: 'easy',
  format: COUNT,
  build(rng) {
    const [before, after] = [rng.int(14, 60), rng.int(5, 40)];
    const fit = rng.int(1, 6);
    const saving = before - after - fit;
    const tools = rng.step(20_000, 1_50_000, 5000);
    const [stock, scrap] = [rng.step(500, 3000, 500), rng.int(1, 4)];
    const lost = stock * (before - scrap);
    const answer = (tools + lost) / saving;
    if (saving < 3 || !whole(answer) || answer > 90_000) return null;
    return {
      text: `A cover is held by screws that cost ${rupees(before)} a unit. ${pickMaker(rng)} could use a clip for ${rupees(after)}, which costs ${rupees(fit)} more to fit. New tools cost ${rupees(tools)}. If the change is made now, the screws in store for ${count(stock)} units, which were bought at the price above, can only be sold as scrap for ${rupees(scrap)} a unit. After how many units has the change earned back what it costs?`,
      conventions: ['Take the loss on the screws in store as a cost of the change.'],
      hints: ['What is saved on each unit, with the fitting?', 'What does the change cost once?'],
      working: [
        { title: 'Saved on a unit', text: `${rupees(before)} − ${rupees(after)} − ${rupees(fit)} = ${rupees(saving)}` },
        { title: 'Paid once', text: `${rupees(tools)} + ${count(stock)} × (${rupees(before)} − ${rupees(scrap)}) = ${rupees(tools + lost)}` },
        { title: 'Units', text: `${rupees(tools + lost)} ÷ ${rupees(saving)} = ${count(answer)}` },
      ],
      explanation: `After ${count(answer)} units the change has paid for itself. If the screws were used up first, only the tools would have to be earned back.`,
      answer,
      errors: anyKey(rng, [
        err(tools / saving, 'Left out the screws in store.', 'They lose most of their price if the change is made now.'),
        err((tools + lost) / (before - after), 'Left out the work of fitting.', 'It takes a part of the saving.'),
        err((tools + stock * before) / saving, 'Left out what the scrap brings.', 'It lowers the loss.'),
        err((tools - stock * scrap) / saving, 'Counted the scrap as a gain without the loss.', 'The screws have cost more than the scrap brings.'),
        err((tools + lost + stock * scrap * 2) / saving, 'Added what the scrap brings.', 'It is money received, so it lowers the cost.'),
      ]),
    };
  },
  check: (q) => {
    const [b = NaN, a = NaN, f = NaN, tools = NaN, scrap = NaN] = amounts(q);
    return (tools + grab(q, /store for ([\d,]+) units/) * (b - scrap)) / (b - a - f);
  },
});

const owning = figureTemplate({
  id: 'K03.yearly-gain-from-the-dearer-part',
  conceptId: 'c8',
  difficulty: 'complex',
  format: RUPEES,
  build: often((rng) => {
    const hours = rng.pick([2400, 3000, 3600, 4800, 6000]);
    const [l0, l1] = [rng.pick([200, 300, 400, 600]), rng.pick([1200, 1500, 2000, 2400, 3000])];
    const [p0, p1] = [rng.step(200, 900, 50), rng.step(800, 3000, 100)];
    const change = rng.step(100, 400, 50);
    const [stop, lossHour] = [rng.pick([1, 2]), rng.step(300, 900, 100)];
    const cheap = yearlyOwning({ price: p0, change, stop: stop * lossHour, lifeHours: l0, hours });
    const dear = yearlyOwning({ price: p1, change, stop: stop * lossHour, lifeHours: l1, hours });
    const answer = cheap - dear;
    if (hours % l0 !== 0 || hours % l1 !== 0 || p1 < 2 * p0 || answer < 0.1 * cheap || !whole(answer)) return null;
    const [n0, n1] = [hours / l0, hours / l1];
    return {
      text: `A value analysis compares two seals for a machine that runs ${count(hours)} hours a year. The present seal costs ${rupees(p0)} and lasts ${count(l0)} hours. A better one costs ${rupees(p1)} and lasts ${count(l1)} hours. Each change of a seal takes work for ${rupees(change)} and stops the machine for ${stop === 1 ? '1 hour' : '2 hours'}. An hour lost costs ${rupees(lossHour)} of contribution. How much does the better seal save in a year?`,
      conventions: ['Both seals need the same work at a change. Each seal used in the year is paid in the year.'],
      hints: ['How many seals does the machine need in a year?', 'What does one change cost with the seal, the work and the lost time?'],
      working: [
        { title: 'Present seal', text: `${n0} × (${rupees(p0)} + ${rupees(change)} + ${rupees(stop * lossHour)}) = ${rupees(cheap)}` },
        { title: 'Better seal', text: `${n1} × (${rupees(p1)} + ${rupees(change)} + ${rupees(stop * lossHour)}) = ${rupees(dear)}` },
        { title: 'Saved', text: `${rupees(cheap)} − ${rupees(dear)} = ${rupees(answer)}` },
      ],
      explanation: `The better seal costs ${rupees(p1 - p0)} more and saves ${rupees(answer)} a year. Value work looks at the cost of owning a part, and not at its price alone.`,
      answer,
      errors: anyKey(rng, [
        err(Math.abs(n0 * p0 - n1 * p1), 'Compared the prices of the seals only.', 'Each change also costs work and lost time.'),
        err(Math.abs(n0 * (p0 + change) - n1 * (p1 + change)), 'Left out the lost time.', 'The machine stands still at each change.'),
        err(cheap, 'Gave the yearly cost of the present seal.', 'The cost of the better one has to be taken off.'),
        err((n0 - n1) * (change + stop * lossHour), 'Left out the seals themselves.', 'Their prices differ, and so do their numbers.'),
        err(cheap - n1 * p1, 'Left out the changes of the better seal.', 'It has to be changed too, only less often.'),
        err(dear, 'Gave the yearly cost of the better seal.', 'The question asks what it saves.'),
      ]),
    };
  }, 200),
  check: (q) => {
    const [p0 = NaN, p1 = NaN, change = NaN, lost = NaN] = amounts(q);
    const [h, l0] = [grab(q, /runs ([\d,]+) hours/), grab(q, /lasts ([\d,]+) hours\. A better/)];
    const l1 = grab(q, /better one costs ₹ [\d,]+ and lasts ([\d,]+) hours/);
    const x = change + lost * grab(q, /machine for (\d) hour/);
    return (h / l0) * (p0 + x) - (h / l1) * (p1 + x);
  },
});

export const figureTemplates: Template<McqQuestion>[] = [rise, enough, both, cheapest, stage, strip, family, takeOver, mostPaid, matrix, owning].map(twoMarks);
