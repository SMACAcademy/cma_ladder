/** K18 figure templates on choices: keep or replace (c4), an uncertain life (c5), and how far a figure may move (c6). */
import { toDecimals } from '@/engine/math/round';
import { table } from '@/content/rich';
import { costOfKeeping, yearsToKeep } from '@/engine/strategic/assetLife';
import type { Template } from '../api';
import { amounts, computedTextTemplate, count, err, figureTemplate, grab, percents, rupees, sum } from '../C/costing.shared';
import { RUPEES, readNumber, type OptionFormat } from '../shared/objective';
import { PAISE, at, cash, dec, keyed, tidy, twoMarks, whole } from './K16.shared';
import { NO_TAX, YEAR_END, f3, factorSheet, factorsAt, pickAsset, sumAt } from './K18.shared';

type Q = Parameters<typeof amounts>[0];
const rowsOf = (q: Q, t = 0): string[][] => (q.prompt.tables?.[t]?.rows ?? []) as string[][];
const R = 10_000;
const HOURS: OptionFormat = { dp: 0, text: (n) => `${count(Math.round(n))} hours`, roundingNote: 'Hours are rounded to whole hours.' };

// ---------------------------------------------------------------- c4

const oneMore = figureTemplate({
  id: 'K18.cost-of-keeping-it-one-more-year',
  conceptId: 'c4',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const a = pickAsset(rng);
    const base = rng.pick(a.size) * R;
    const r = rng.pick([10, 12, 15, 20]);
    const k = (x: number) => Math.round((base * x) / 1000) * 1000;
    const now = k(rng.pick([0.3, 0.35, 0.4]));
    const later = k(rng.pick([0.18, 0.2, 0.24]));
    const care = k(rng.pick([0.1, 0.12, 0.15, 0.2]));
    const book = k(rng.pick([0.5, 0.55, 0.6]));
    const answer = tidy(costOfKeeping(now, later, care, r));
    if (!whole(answer)) return null;
    return {
      text: `The old ${a.one} of ${a.firm} could be sold today for ${rupees(now)}. If it is kept for one more year, it needs ${rupees(care)} for upkeep, paid at the end of the year, and can then be sold for ${rupees(later)}. It stands in the books at ${rupees(book)}. Money costs ${r}% a year. What does it cost, **measured at the end of that year**, to keep it?`,
      conventions: [NO_TAX],
      hints: ['By keeping it, the firm gives up the money it could have today, and a year of interest on it.', 'What comes back at the end of the year?'],
      working: [
        { title: 'Money given up today, with interest', text: `${rupees(now)} × ${dec(1 + r / 100)} = ${rupees(tidy(now * (1 + r / 100)))}` },
        { title: 'Upkeep', text: `+ ${rupees(care)}` },
        { title: 'Sale at the end of the year', text: `− ${rupees(later)}` },
        { title: 'Cost of the year', text: rupees(answer) },
      ],
      explanation: `Keeping the ${a.one} costs ${rupees(answer)} for the year. This figure can be set against the equal yearly cost of a new one, which is also measured at the end of a year.`,
      answer,
      errors: keyed(rng, [
        err(now - later + care, 'Left out the interest on the sale price given up.', `${rupees(now)} received today could earn ${r}%.`),
        err(book - later + care, 'Used the book value.', 'Only the money that a sale brings today is given up.'),
        err(Math.round(book * (1 + r / 100) + care - later), 'Used the book value with interest.', 'The book value is a figure from the past. Nobody pays it.'),
        err(Math.round(now * (1 + r / 100) + care + later), 'Added the later sale value.', 'It comes in at the end of the year.'),
        err(care, 'Counted the upkeep only.', 'The machine also loses sale value while it is kept.'),
      ], 3),
    };
  },
  check(q) {
    const [now = NaN, care = NaN, later = NaN] = amounts(q);
    return Math.round((now * (100 + at(percents(q), 0))) / 100 + care - later);
  },
});

const whenToReplace = computedTextTemplate({
  id: 'K18.when-to-replace-the-old-machine',
  conceptId: 'c4',
  difficulty: 'complex',
  build(rng) {
    const a = pickAsset(rng);
    const base = rng.pick(a.size) * 1000;
    const r = rng.pick([10, 15, 20]);
    const n = rng.pick([5, 6]);
    const k = (x: number) => Math.round((base * x) / 100) * 100;
    const s0 = rng.pick([3, 3.5, 4]);
    const resale = [s0, s0 - 0.8, s0 - 1.4, s0 - 1.8].map(k);
    const c0 = rng.pick([0.4, 0.6, 0.8, 1, 1.2]);
    const step = rng.pick([0.5, 0.6, 0.7]);
    const care = [c0, c0 + step, c0 + 2.2 * step].map(k);
    const costs = [0, 1, 2].map((i) => costOfKeeping(at(resale, i), at(resale, i + 1), at(care, i), r));
    const price = k(rng.pick([7, 8, 9]));
    const run = k(rng.pick([0.2, 0.3]));
    const s = sumAt(r, n);
    const yearly = Math.round(price / s + run);
    const keep = yearsToKeep(costs, yearly);
    if (costs.some((c) => Math.abs(c - yearly) < 0.03 * yearly) || costs.some((c, i) => i > 0 && c <= at(costs, i - 1)) || !costs.every((c) => whole(tidy(c)))) return null;
    const name = (i: number) => (i === 0 ? 'Replace it now' : `Keep it for ${i} more year${i === 1 ? '' : 's'}`);
    const plain = costs.map((_, i) => at(resale, i) - at(resale, i + 1) + at(care, i));
    const slip1 = yearsToKeep(plain, yearly);
    const slip2 = yearsToKeep(care, yearly);
    const slip3 = yearsToKeep(costs, price / n + run);
    const tell = (i: number) => (i < keep ? `Year ${i + 1} with the old machine costs ${rupees(tidy(at(costs, i)))}, less than the ${rupees(yearly)} of a year with the new one.` : `Year ${i} with the old machine would cost ${rupees(tidy(at(costs, i - 1)))}, more than the ${rupees(yearly)} of a year with the new one.`);
    const why = (i: number) => (i === slip1 ? 'Left out the interest on the sale value given up.' : i === slip2 ? 'Compared only the upkeep with the new machine.' : i === slip3 ? 'Spread the price of the new machine without interest.' : 'Compared the wrong years.');
    const others = [0, 1, 2, 3].filter((i) => i !== keep).sort((i, j) => Math.abs(i - keep) - Math.abs(j - keep));
    return {
      text: `The old ${a.one} of ${a.firm} still works, but its upkeep rises. The table shows what it needs and what it could be sold for. A new one costs ${rupees(price)}, lasts ${n} years, has no value at the end and needs ${rupees(run)} a year. Money costs ${r}%, and the sum of the factors for ${n} years is ${f3(s)}. What should the firm do?`,
      tables: [table(['Time', 'Upkeep of the year, paid at its end', 'Sale value at this time'], resale.map((x, i) => [i === 0 ? 'Today' : `End of year ${i}`, i === 0 ? '—' : rupees(at(care, i - 1)), rupees(x)]))],
      conventions: [YEAR_END, NO_TAX, 'The new machine will cost the same whenever it is bought. The old one cannot run longer than three years.'],
      hints: ['What does a year with the new machine cost?', 'For each year with the old one: sale value given up with interest, plus upkeep, less later sale value.'],
      working: [
        { title: 'New machine, a year', text: `${rupees(price)} ÷ ${f3(s)} + ${rupees(run)} = ${rupees(yearly)}` },
        ...costs.map((c, i) => ({ title: `Old machine, year ${i + 1}`, text: `${rupees(at(resale, i))} × ${dec(1 + r / 100)} + ${rupees(at(care, i))} − ${rupees(at(resale, i + 1))} = ${rupees(tidy(c))}` })),
      ],
      explanation: keep === 0 ? `Even the next year with the old machine costs more than ${rupees(yearly)}. It should go at once.` : keep === 3 ? `In all three years the old machine costs less than ${rupees(yearly)}. It should run as long as it can.` : `Up to year ${keep} the old machine is cheaper than ${rupees(yearly)} a year. Year ${keep + 1} would be dearer. The firm should replace it at the end of year ${keep}.`,
      correct: name(keep),
      errors: others.map((i, j) => err(name(i), why(i), tell(i), j === 0 ? true : undefined)),
    };
  },
  check(q) {
    const [price = NaN, run = NaN] = amounts(q);
    const r = at(percents(q), 0);
    const yearly = price / grab(q, /years is ([\d.]+\d)/) + run;
    const rows = rowsOf(q);
    let keep = 0;
    while (keep < 3) {
      const [open, next] = [at(rows, keep), at(rows, keep + 1)];
      if (readNumber(open[2]) * (1 + r / 100) + readNumber(next[1]) - readNumber(next[2]) > yearly) break;
      keep += 1;
    }
    return keep === 0 ? 'Replace it now' : `Keep it for ${keep} more year${keep === 1 ? '' : 's'}`;
  },
});

// ---------------------------------------------------------------- c5

const uncertain = figureTemplate({
  id: 'K18.value-of-a-machine-with-an-uncertain-life',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const a = pickAsset(rng);
    const price = rng.pick(a.size) * R;
    const r = rng.pick([10, 12, 15]);
    const lives = rng.pick([[3, 4, 5], [4, 5, 6], [3, 5, 6]] as const);
    const seen = rng.pick([[20, 50, 30], [10, 60, 30], [30, 40, 30], [30, 50, 20], [25, 50, 25]] as const);
    const total = rng.pick([40, 80, 100, 200]);
    const found = seen.map((p) => (p * total) / 100);
    const yearly = Math.round((price * rng.pick([0.35, 0.4, 0.45])) / 10000) * 10000;
    const s = lives.map((n) => sumAt(r, n));
    const avgF = tidy(sum(seen.map((p, i) => (p * at(s, i)) / 100)));
    const answer = Math.round(tidy(yearly * avgF - price));
    const avgLife = sum(seen.map((p, i) => (p * at(lives, i)) / 100));
    if (!whole(...found) || answer < 0.04 * price) return null;
    const npv = (i: number) => yearly * at(s, i) - price;
    return {
      text: `${a.firm} may buy ${a.thing} for ${rupees(price)}. It would bring ${rupees(yearly)} a year net of running cost. How long it lasts is uncertain. A survey of ${count(total)} such machines gave the lives in the first table. Money costs ${r}% a year. What is the expected net present value?`,
      tables: [table(['Life', 'Machines in the survey'], lives.map((n, i) => [`${n} years`, count(at(found, i))])), factorSheet(r, at(lives, 2))],
      conventions: ['Money comes in at the end of each year. The machine has no value at the end.', NO_TAX, 'Round to the nearest rupee.'],
      hints: ['Turn the survey into probabilities.', 'Each life has its own sum of factors. Weigh these sums.'],
      working: [
        { title: 'Probabilities', text: found.map((x, i) => `${at(lives, i)} years: ${x} ÷ ${total} = ${dec(x / total)}`).join('; ') },
        { title: 'Expected sum of factors', text: `${seen.map((p, i) => `${dec(p / 100)} × ${f3(at(s, i))}`).join(' + ')} = ${toDecimals(avgF, 4)}` },
        { title: 'Expected net present value', text: `${rupees(yearly)} × ${toDecimals(avgF, 4)} − ${rupees(price)} = ${rupees(answer)}` },
      ],
      explanation: `On average the machine adds ${rupees(answer)}. ${npv(0) < 0 ? `But if it lasts only ${at(lives, 0)} years, ${rupees(Math.round(-npv(0)))} is lost, and the chance of this is ${at(seen, 0)}%.` : 'It pays even if it has the shortest life in the survey.'}`,
      answer,
      errors: keyed(rng, [
        err(Math.round(sum(s.map((x) => x)) / 3 * yearly - price), 'Gave each life the same weight.', 'The survey shows that they are not equally likely.'),
        err(Math.round(yearly * avgLife - price), 'Did not discount.', `The money of later years is worth less at ${r}%.`),
        err(Math.round(npv(1)), 'Took the most common life for certain.', 'Shorter and longer lives do not balance out.'),
        err(Math.round(npv(2)), 'Took the longest life.', 'Few machines last so long.'),
        err(Math.round(yearly * avgF), 'Forgot the price.', 'Net present value is what is left after the price.'),
      ].filter((e) => e.value > 0), 3),
    };
  },
  check(q) {
    const [price = NaN, yearly = NaN] = amounts(q);
    const all = grab(q, /survey of ([\d,]+) /);
    const s = (n: number) => sum(rowsOf(q, 1).slice(0, n).map((r) => Number(r[1])));
    return Math.round(tidy(sum(rowsOf(q).map((r) => (readNumber(r[1]) / all) * (yearly * s(Number((r[0] ?? '').split(' ')[0])) - price)))));
  },
});

const longer = figureTemplate({
  id: 'K18.what-a-longer-life-is-worth',
  conceptId: 'c5',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const a = pickAsset(rng);
    const base = rng.pick(a.size) * R;
    const r = rng.pick([10, 12, 15]);
    const [n, m] = rng.pick([[4, 6], [5, 7], [5, 8], [4, 7]] as const);
    const k = (x: number) => Math.round((base * x) / 1000) * 1000;
    const yearly = k(rng.pick([0.3, 0.35, 0.4]));
    const [e1, e2] = [k(rng.pick([0.1, 0.12])), k(rng.pick([0.04, 0.05]))];
    const f = factorsAt(r, m);
    const [sn, sm] = [sumAt(r, n), sumAt(r, m)];
    const gain = tidy(yearly * (sm - sn) - e1 * at(f, n - 1) + e2 * at(f, m - 1));
    const answer = Math.round(gain / sm);
    return {
      text: `The ${a.one} of ${a.firm} is new and brings ${rupees(yearly)} a year. With ordinary care it lasts ${n} years and can then be sold for ${rupees(e1)}. Under a full service contract it would last ${m} years and could then be sold for ${rupees(e2)}. The contract is paid at the end of each of the ${m} years. In either case, the ${a.one} is not replaced when its life ends. What is the **most** that the firm should pay for the contract a year, on top of its ordinary care?`,
      tables: [factorSheet(r, m)],
      conventions: ['Money comes in at the end of each year.', NO_TAX, 'Round to the nearest rupee.'],
      hints: [`What are the earnings of years ${n + 1} to ${m} worth today?`, 'The sale comes later and brings less. Then spread the gain over all years of the contract.'],
      working: [
        { title: `Earnings of years ${n + 1} to ${m}`, text: `${rupees(yearly)} × (${f3(sm)} − ${f3(sn)}) = ${rupees(Math.round(yearly * (sm - sn)))}` },
        { title: 'Sale given up and sale gained', text: `− ${rupees(e1)} × ${f3(at(f, n - 1))} + ${rupees(e2)} × ${f3(at(f, m - 1))} = ${cash(Math.round(-e1 * at(f, n - 1) + e2 * at(f, m - 1)))}` },
        { title: 'Worth today', text: rupees(Math.round(gain)) },
        { title: `As a yearly sum for ${m} years`, text: `${rupees(Math.round(gain))} ÷ ${f3(sm)} = ${rupees(answer)}` },
      ],
      explanation: `The longer life is worth ${rupees(Math.round(gain))} today, or ${rupees(answer)} in each of the ${m} years. If the contract costs more, the shorter life is the better bargain.`,
      answer,
      errors: keyed(rng, [
        err(Math.round((yearly * (sm - sn)) / sm), 'Left out the sale values.', 'The sale comes later and brings less.'),
        err(Math.round(gain / (sm - sn)), `Spread the gain over the years ${n + 1} to ${m} only.`, `The contract is paid in all ${m} years.`),
        err(Math.round(gain / m), `Divided by ${m} years.`, 'Yearly sums have to be spread with interest: divide by the sum of the factors.'),
        err(Math.round((yearly * (m - n) - e1 + e2) / m), 'Did not discount.', 'The extra earnings come late, but the contract is paid from year 1.'),
        err(Math.round(gain), 'Gave the whole worth and not a yearly sum.', 'The question asks for the payment of one year.'),
      ], 3),
    };
  },
  check(q) {
    const [y = NaN, e1 = NaN, e2 = NaN] = amounts(q);
    const [n, m] = [grab(q, /it lasts (\d) years/), grab(q, /would last (\d) years/)];
    const f = rowsOf(q).map((r) => Number(r[1]));
    const life = (years: number, end: number) => sum(f.slice(0, years)) * y + end * at(f, years - 1);
    return Math.round((life(m, e2) - life(n, e1)) / sum(f.slice(0, m)));
  },
});

// ---------------------------------------------------------------- c6

const equalHours = figureTemplate({
  id: 'K18.hours-at-which-both-cost-the-same',
  conceptId: 'c6',
  difficulty: 'complex',
  format: HOURS,
  build(rng) {
    const a = pickAsset(rng);
    const r = rng.pick([10, 12, 15]);
    const [n1, n2] = rng.pick([[4, 6], [5, 8], [5, 5], [4, 5]] as const);
    const p1 = rng.pick(a.size) * R;
    const p2 = Math.round((p1 * rng.pick([1.5, 1.6, 1.8, 2])) / 10000) * 10000;
    const [s1, s2] = [sumAt(r, n1), sumAt(r, n2)];
    const [y1, y2] = [p1 / s1, p2 / s2];
    const save = Math.round((y2 - y1) / rng.pick([900, 1200, 1500, 1800, 2200]) / 5) * 5;
    if (save < 10) return null;
    const h2 = Math.round((save * rng.pick([1.5, 2, 2.5, 3])) / 5) * 5;
    const h1 = h2 + save;
    const answer = Math.round((y2 - y1) / (h1 - h2));
    if (answer < 300 || answer > 6000) return null;
    return {
      text: `${a.firm} can buy one of two makes of ${a.one}. Make E costs ${rupees(p1)}, lasts ${n1} years and costs ${rupees(h1)} for each hour of work. Make F costs ${rupees(p2)}, lasts ${n2} years and costs ${rupees(h2)} for each hour. Neither has a value at the end, and each can be bought again. Money costs ${r}%. The sum of the factors is ${f3(s1)} for ${n1} years${n1 === n2 ? '' : ` and ${f3(s2)} for ${n2} years`}. At how many hours a year do both cost the same?`,
      conventions: [YEAR_END, NO_TAX],
      hints: ['Turn both prices into equal yearly sums.', 'Make F costs more a year before it runs and less for each hour.'],
      working: [
        { title: 'Make E, price a year', text: `${rupees(p1)} ÷ ${f3(s1)} = ${rupees(Math.round(y1))}` },
        { title: 'Make F, price a year', text: `${rupees(p2)} ÷ ${f3(s2)} = ${rupees(Math.round(y2))}` },
        { title: 'Hours', text: `(${rupees(Math.round(y2))} − ${rupees(Math.round(y1))}) ÷ (${rupees(h1)} − ${rupees(h2)}) = ${count(answer)}` },
      ],
      explanation: `Below about ${count(answer)} hours a year make E is cheaper, above it make F. How sure the firm is of its hours therefore matters as much as the prices.`,
      answer,
      errors: keyed(rng, [
        err((p2 / n2 - p1 / n1) / (h1 - h2), 'Spread the prices without interest.', 'Divide by the sums of the factors, not by the years.'),
        err((p2 - p1) / (h1 - h2), 'Compared the prices, not yearly sums.', 'The hours are those of one year, so the prices must be yearly too.'),
        err((p2 - p1) / s2 / (h1 - h2), `Spread the extra price over ${n2} years.`, `Make E lasts ${n1} years, so its price has its own sum of factors.`),
        err(y2 / (h1 - h2), 'Left out the price of make E.', 'It has a yearly cost as well.'),
        err((p2 - p1) / s1 / (h1 - h2), `Spread the extra price over ${n1} years.`, `Make F lasts ${n2} years.`),
      ].filter((e) => e.value > 0), 3),
    };
  },
  check(q) {
    const [p1 = NaN, h1 = NaN, p2 = NaN, h2 = NaN] = amounts(q);
    const s1 = grab(q, /factors is ([\d.]+\d)/);
    const s2 = /and ([\d.]+\d) for \d years\./.test(q.prompt.text) ? grab(q, /and ([\d.]+\d) for \d years\./) : s1;
    return Math.round((p2 / s2 - p1 / s1) / (h1 - h2));
  },
});

const energy = figureTemplate({
  id: 'K18.power-price-at-which-the-choice-turns',
  conceptId: 'c6',
  difficulty: 'complex',
  format: PAISE,
  build(rng) {
    const a = pickAsset(rng);
    const p1 = rng.pick(a.size) * R;
    const r = rng.pick([10, 12, 15]);
    const n = rng.pick([5, 6, 8]);
    const s = sumAt(r, n);
    const extra = Math.round((p1 * rng.pick([0.15, 0.2, 0.25, 0.3])) / 1000) * 1000;
    const care = Math.round((extra * rng.pick([0.03, 0.05])) / 500) * 500;
    const hours = rng.pick([2000, 2400, 3000, 4000]);
    const target = rng.pick([6, 7, 8, 9, 10]);
    const kw = Math.max(1, Math.round((extra / s + care) / hours / target));
    const u1 = kw * rng.pick([3, 4, 5]);
    const answer = (extra / s + care) / (kw * hours);
    if (answer < 3 || answer > 15) return null;
    return {
      text: `${a.firm} compares two makes of ${a.one} with the same life of ${n} years and no value at the end. The plain make costs ${rupees(p1)} and uses ${u1} units of power an hour. The saving make costs ${rupees(p1 + extra)}, uses ${u1 - kw} units an hour and needs ${rupees(care)} a year more for upkeep. Either would run ${count(hours)} hours a year. Money costs ${r}%, and the sum of the factors for ${n} years is ${f3(s)}. From which price of a unit of power on is the saving make the cheaper one?`,
      conventions: [YEAR_END, NO_TAX, 'The price of power stays the same for all years. The answer is rounded to two decimal places.'],
      hints: ['What does the saving make cost more in a year, apart from power?', 'How many units of power does it save in a year?'],
      working: [
        { title: 'Extra price as a yearly sum', text: `${rupees(extra)} ÷ ${f3(s)} = ₹ ${count(Math.round(extra / s))}` },
        { title: 'With extra upkeep', text: `₹ ${count(Math.round(extra / s))} + ${rupees(care)} = ₹ ${count(Math.round(extra / s + care))}` },
        { title: 'Power saved in a year', text: `${kw} × ${count(hours)} = ${count(kw * hours)} units` },
        { title: 'Price of a unit', text: `₹ ${count(Math.round(extra / s + care))} ÷ ${count(kw * hours)} = ₹ ${dec(answer)}` },
      ],
      explanation: `If a unit costs more than ₹ ${dec(answer)}, the saving make is cheaper over its life. The firm should compare this figure with the price it pays today and with the way prices have moved.`,
      answer,
      errors: keyed(rng, [
        err((extra / n + care) / (kw * hours), 'Spread the extra price without interest.', 'Divide by the sum of the factors.'),
        err(extra / s / (kw * hours), 'Left out the extra upkeep.', 'It has to be earned by the power saved as well.'),
        err((extra / s - care) / (kw * hours), 'Took off the extra upkeep.', 'It is a further cost of the saving make.'),
        err((extra / s + care) / (u1 * hours), 'Divided by the power that the plain make uses.', `Of these ${u1} units an hour, only ${kw} ${kw === 1 ? 'is' : 'are'} saved.`),
        err((extra + care) / (kw * hours), 'Set the extra price of the whole life against the power of one year.', 'Bring it down to one year first.'),
      ], 2),
    };
  },
  check(q) {
    const [p1 = NaN, p2 = NaN, care = NaN] = amounts(q);
    const [u1, u2, h] = [grab(q, /uses (\d+) units of power/), grab(q, /uses (\d+) units an hour/), grab(q, /run ([\d,]+) hours/)];
    const s = grab(q, /years is ([\d.]+\d)/);
    return tidy(((p2 - p1) / s + care) / ((u1 - u2) * h));
  },
});

const rise = figureTemplate({
  id: 'K18.life-cost-if-power-gets-dearer',
  conceptId: 'c6',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const a = pickAsset(rng);
    const price = rng.pick(a.size) * R;
    const [r, n] = [rng.pick([10, 12, 15]), rng.pick([5, 6, 8])];
    const s = sumAt(r, n);
    const power = Math.round((price * rng.pick([0.2, 0.25, 0.3])) / 10000) * 10000;
    const other = Math.round((price * rng.pick([0.08, 0.1, 0.12])) / 10000) * 10000;
    const up = rng.pick([10, 20, 30]);
    const life = price + (power + other) * s;
    const answer = tidy(life + (power * up * s) / 100);
    if (power === 0 || other === 0 || !whole(answer)) return null;
    return {
      text: `${a.firm} has worked out that ${a.thing} costs ${rupees(tidy(life))} over ${n} years in money of today. This holds the price of ${rupees(price)}, power for ${rupees(power)} a year and other running cost of ${rupees(other)} a year. The sum of the factors for ${n} years at ${r}% is ${f3(s)}. What would the life cost be if power were ${up}% dearer in every year?`,
      conventions: [YEAR_END, NO_TAX],
      hints: ['Which part of the life cost changes?'],
      working: [
        { title: 'Dearer power a year', text: `${up}% of ${rupees(power)} = ${rupees((power * up) / 100)}` },
        { title: 'In money of today', text: `${rupees((power * up) / 100)} × ${f3(s)} = ${rupees(tidy((power * up * s) / 100))}` },
        { title: 'New life cost', text: `${rupees(tidy(life))} + ${rupees(tidy((power * up * s) / 100))} = ${rupees(answer)}` },
      ],
      explanation: `The life cost rises by ${dec((100 * (answer - life)) / life)}%, and not by ${up}%, since only the power gets dearer. Such a test shows which estimate the choice hangs on.`,
      answer,
      errors: keyed(rng, [
        err(Math.round(life * (1 + up / 100)), `Raised the whole life cost by ${up}%.`, 'The price and the other running cost stay the same.'),
        err(Math.round(life + (power * up) / 100), 'Added the dearer power of one year.', `Power is dearer in all ${n} years.`),
        err(Math.round(life + ((power + other) * up * s) / 100), 'Raised all running cost.', 'Only power gets dearer.'),
        err(Math.round(life + (power * up * n) / 100), 'Did not discount the dearer power.', 'The extra cost of later years weighs less today.'),
        err(Math.round(life - (power * up * s) / 100), 'Took the extra cost off.', 'Dearer power raises the life cost.'),
      ], 4),
    };
  },
  check(q) {
    const [, price = NaN, power = NaN, other = NaN] = amounts(q);
    const s = grab(q, /% is ([\d.]+\d)/);
    return Math.round(price + s * (power * (1 + at(percents(q), 1) / 100) + other));
  },
});

export const choiceTemplates: Template[] = [oneMore, whenToReplace, uncertain, longer, equalHours, energy, rise].map((t) => twoMarks(t as Template));
