/** A33 figure templates: usage methods, part years, disposal, exchange and loss, changes of estimate, funds, revaluation and intangibles. */
import { annuitySchedule, digitsCharge, sinkingFund, usageCharge } from '@/engine/accounting/assetMethods';
import { revisedLifeCharge } from '@/engine/accounting/depreciation';
import type { Template } from '../api';
import { amounts, computedTextTemplate, err, figureTemplate, grab, percents, rupees as r, RUPEES } from '../C/costing.shared';
import { firstDay, lastDay, monthsBetween, pickTrader, signedErrors, twoMarks, whole } from './A29.shared';

const nf = (x: number) => x.toLocaleString('en-IN');
const YEAR_END = '31 March 2026';
const ORDINAL = ['first', 'second', 'third', 'fourth', 'fifth'] as const;
/** The dates printed in a question, in order. */
const dates = (q: { prompt: { text: string } }) => [...q.prompt.text.matchAll(/\d+ [A-Z][a-z]+ 20\d\d/g)].map((m) => m[0]);
const toEnd = (d: string) => monthsBetween(d, '1 April 2026');
const fromStart = (d: string) => monthsBetween('1 April 2025', d);
const onlyWhole = <E extends { value: number }>(xs: E[]) => xs.filter((e) => whole(e.value));

// ---------------------------------------------------------------- c1: the pattern of use

const digits = figureTemplate({
  id: 'A33.sum-of-digits-charge',
  conceptId: 'c1',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const [life, year] = rng.pick([[4, 1], [4, 2], [4, 3], [5, 1], [5, 2], [5, 4]] as const);
    const parts = (life * (life + 1)) / 2;
    const base = parts * rng.step(2400, 12_000, 600);
    const residual = rng.step(3, 9, 1) * 1000;
    const weight = life - year + 1;
    const answer = digitsCharge(base, life, year);
    return {
      text: `${pickTrader(rng)} buys a machine for ${r(base + residual)}. It is expected to last ${life} years and to fetch ${r(residual)} at the end. Depreciation is charged by the sum of the years’ digits method. What is the charge of the ${ORDINAL[year - 1]} year?`,
      hints: ['Add the digits of all the years. The first year gets the largest digit.'],
      working: [
        { title: 'Sum of the digits', text: `${Array.from({ length: life }, (_, i) => i + 1).join(' + ')} = ${parts}` },
        { title: 'Amount to write off', text: `${r(base + residual)} − ${r(residual)} = ${r(base)}` },
        { title: `Charge of the ${ORDINAL[year - 1]} year`, text: `${r(base)} × ${weight}/${parts} = ${r(answer)}` },
      ],
      explanation: `The ${ORDINAL[year - 1]} year carries ${weight} of the ${parts} parts, as ${weight} ${weight === 1 ? 'year' : 'years'} of life remained at its start.`,
      answer,
      errors: onlyWhole([
        err(digitsCharge(base, life, life - year + 1), 'Counted the digits upwards.', 'The digits run backwards, so the charge falls from year to year.', true),
        err(((base + residual) * weight) / parts, 'Did not deduct the residual value.', 'Only the amount that will be lost is written off.'),
        err(base / life, 'Spread the amount evenly.', 'That is the straight-line method.'),
        err((base * (weight - 1)) / parts, 'Used the digit of the next year.', 'The digit is the number of years of life left at the start of the year.'),
        err((base * (weight + 1)) / parts, 'Used the digit of the year before.', 'The digit is the number of years of life left at the start of the year.'),
      ]),
    };
  },
  check(q) {
    const [cost, residual] = amounts(q) as [number, number];
    const life = grab(q, /last (\d) years/);
    const year = ORDINAL.findIndex((o) => q.prompt.text.includes(`the ${o} year?`)) + 1;
    let total = 0;
    for (let i = 1; i <= life; i++) total += i;
    return ((cost - residual) / total) * (life + 1 - year);
  },
});

const hours = figureTemplate({
  id: 'A33.machine-hour-charge',
  conceptId: 'c1',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const perHour = rng.int(8, 30);
    const total = rng.step(12_000, 30_000, 2000);
    const used = rng.step(1800, 3600, 200);
    const residual = rng.step(10_000, 40_000, 2000);
    const install = rng.step(8000, 24_000, 2000);
    const cost = perHour * total + residual - install;
    return {
      text: `A press costs ${r(cost)}, and ${r(install)} is spent to install it. It should run for ${nf(total)} hours in all and then fetch ${r(residual)}. It ran for ${nf(used)} hours in the first year. What is the depreciation of the year by the machine-hour method?`,
      hints: ['Find the depreciation for one hour first.'],
      working: [
        { title: 'Amount to write off', text: `${r(cost)} + ${r(install)} − ${r(residual)} = ${r(perHour * total)}` },
        { title: 'Rate for an hour', text: `${r(perHour * total)} ÷ ${nf(total)} = ${r(perHour)}` },
        { title: 'Charge of the year', text: `${nf(used)} × ${r(perHour)} = ${r(perHour * used)}` },
      ],
      explanation: 'The charge follows the hours run, so an idle year would carry little or none.',
      answer: usageCharge(cost + install - residual, total, used),
      errors: onlyWhole([
        err(Math.round(((cost + install) * used) / total), 'Did not deduct the amount it will fetch.', 'Only the amount that will be lost is spread over the hours.', true),
        err(Math.round(((cost - residual) * used) / total), 'Left out the cost of installing.', 'Installing the press is part of its cost.'),
        err(Math.round((cost * used) / total), 'Took the price only.', 'Installation is added and the residual value is deducted.'),
        err(Math.round((perHour * total * used) / (total - used)), 'Divided by the hours that are left.', 'The rate is based on the total hours expected at the start.'),
      ]),
    };
  },
  check(q) {
    const [price, install, scrap] = amounts(q) as [number, number, number];
    return ((price + install - scrap) / grab(q, /run for ([\d,]+) hours in all/)) * grab(q, /ran for ([\d,]+) hours/);
  },
});

const depletion = figureTemplate({
  id: 'A33.depletion-of-a-quarry',
  conceptId: 'c1',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const share = rng.pick([75, 80, 90]);
    const deposit = rng.step(2_00_000, 5_00_000, 20_000);
    const usable = (deposit * share) / 100;
    const perTonne = rng.int(4, 15);
    const roads = rng.step(80_000, 3_00_000, 20_000);
    const right = perTonne * usable - roads;
    const taken = rng.step(16_000, 40_000, 2000);
    if (right < 2 * roads || taken * 3 > usable) return null;
    return {
      text: `A company pays ${r(right)} for the right to work a stone quarry and ${r(roads)} to open it up. The quarry holds ${nf(deposit)} tonnes, but only ${share}% of this can be taken out. In the first year ${nf(taken)} tonnes are taken out. The quarry will have no value when the stone is used up. What is the depletion of the year?`,
      hints: ['Spread the whole cost over the stone that can be taken out.'],
      working: [
        { title: 'Cost', text: `${r(right)} + ${r(roads)} = ${r(right + roads)}` },
        { title: 'Stone that can be taken out', text: `${nf(deposit)} × ${share}% = ${nf(usable)} tonnes` },
        { title: 'Depletion', text: `${r(right + roads)} ÷ ${nf(usable)} = ${r(perTonne)} a tonne; × ${nf(taken)} = ${r(perTonne * taken)}` },
      ],
      explanation: 'Stone that stays in the ground for ever earns nothing, so the cost is borne by the stone that can be taken out.',
      answer: usageCharge(right + roads, usable, taken),
      errors: onlyWhole([
        err(Math.round(((right + roads) * taken) / deposit), 'Spread the cost over the whole deposit.', `Only ${share}% can be taken out, so only that stone can bear the cost.`, true),
        err(Math.round((right * taken) / usable), 'Left out the cost of opening the quarry.', 'It serves all the stone, so it is part of the cost.'),
        err(Math.round((right * taken) / deposit), 'Took the price of the right and the whole deposit.', 'Both the cost and the tonnes are then wrong.'),
        err(Math.round(((right + roads) * taken) / (usable - taken)), 'Divided by the stone that is left.', 'The rate is based on the stone available at the start of the year.'),
      ]),
    };
  },
  check(q) {
    const [right, roads] = amounts(q) as [number, number];
    return ((right + roads) * grab(q, /first year ([\d,]+) tonnes/)) / ((grab(q, /holds ([\d,]+) tonnes/) * (percents(q)[0] as number)) / 100);
  },
});

// ---------------------------------------------------------------- c2: part years

const mixedYear = figureTemplate({
  id: 'A33.charge-with-purchase-and-sale',
  conceptId: 'c2',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const rate = rng.pick([10, 15, 20]);
    const [m1, m2] = [rng.pick([3, 6, 9]), rng.pick([3, 6, 9])];
    const old = rng.step(24_000, 80_000, 4000);
    const all = old + rng.step(1_20_000, 4_00_000, 20_000);
    const bought = rng.step(40_000, 1_20_000, 8000);
    const f = rate / 100;
    const [stay, gone, fresh] = [(all - old) * f, (old * f * m1) / 12, (bought * f * m2) / 12];
    if (!whole(stay, gone, fresh)) return null;
    const forgot = rng.bool();
    return {
      text: `Machinery stood in the books of ${pickTrader(rng)} at a written down value of ${r(all)} on 1 April 2025. A machine included in it at ${r(old)} was sold on ${lastDay(m1, 2025)}. A new machine was bought for ${r(bought)} on ${firstDay(m2, 2025)}. What is the total depreciation of the year ended ${YEAR_END}?`,
      conventions: [`Depreciation is ${rate}% a year on the written down value, for the months in use.`],
      hints: ['Make three groups: machines held all year, the machine sold, and the machine bought.'],
      working: [
        { title: 'Held all year', text: `(${r(all)} − ${r(old)}) × ${rate}% = ${r(stay)}` },
        { title: `Sold after ${m1} months`, text: `${r(old)} × ${rate}% × ${m1}/12 = ${r(gone)}` },
        { title: `Bought, ${m2} months in use`, text: `${r(bought)} × ${rate}% × ${m2}/12 = ${r(fresh)}` },
        { title: 'Total', text: `${r(stay)} + ${r(gone)} + ${r(fresh)} = ${r(stay + gone + fresh)}` },
      ],
      explanation: 'Each machine is charged for the months it was in use, and the machine sold is no exception.',
      answer: stay + gone + fresh,
      errors: onlyWhole([
        err(stay + fresh, 'Charged nothing on the machine that was sold.', 'It was in use until the day of the sale.', forgot || undefined),
        err(stay + gone, 'Charged nothing on the new machine.', 'A machine bought during the year is charged from the day of purchase.'),
        err(all * f + fresh, 'Charged a full year on the machine sold.', 'It left the business during the year.', !forgot || undefined),
        err(stay + gone + bought * f, 'Charged a full year on the new machine.', 'It was in use only from the day of purchase.'),
        err(stay + (old * f * (12 - m1)) / 12 + (bought * f * (12 - m2)) / 12, 'Counted the months without use.', 'Count from the start of the year to the sale, and from the purchase to the end of the year.'),
      ]),
    };
  },
  check(q) {
    const [all, old, fresh] = amounts(q) as [number, number, number];
    const [, sold, bought] = dates(q) as [string, string, string];
    const rate = grab({ prompt: { text: q.conventions[0] ?? '' } }, /(\d+)%/) / 1200;
    return rate * (12 * (all - old) + fromStart(sold) * old + toEnd(bought) * fresh);
  },
});

const twoYears = figureTemplate({
  id: 'A33.book-value-of-three-machines',
  conceptId: 'c2',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const rate = rng.pick([10, 20]);
    const f = rate / 100;
    const [m1, m2] = [rng.pick([3, 6, 9]), rng.pick([3, 6, 9])];
    const [a, b, c] = [rng.step(1_00_000, 3_00_000, 20_000), rng.step(40_000, 1_60_000, 8000), rng.step(40_000, 1_20_000, 8000)];
    const [a1, b1] = [a * (1 - f), b * (1 - (f * m1) / 12)];
    const [a2, b2, c2] = [a1 * (1 - f), b1 * (1 - f), c * (1 - (f * m2) / 12)];
    if (!whole(a1, b1, a2, b2, c2)) return null;
    const answer = a2 + b2 + c2;
    return {
      text: `${pickTrader(rng)} began on 1 April 2024 with machinery of ${r(a)}. More was bought on ${firstDay(m1, 2024)} for ${r(b)} and on ${firstDay(m2, 2025)} for ${r(c)}. What is the book value of all the machinery on ${YEAR_END}?`,
      conventions: [`Depreciation is ${rate}% a year on the written down value, for the months in use. The accounting year ends on 31 March.`],
      hints: ['Take each purchase by itself, year by year.'],
      working: [
        { title: 'First machinery', text: `${r(a)} → ${r(a1)} → ${r(a2)}` },
        { title: 'Second purchase', text: `${r(b)} − ${m1} months = ${r(b1)}, less ${rate}% = ${r(b2)}` },
        { title: 'Third purchase', text: `${r(c)} − ${m2} months = ${r(c2)}` },
        { title: 'Book value', text: `${r(a2)} + ${r(b2)} + ${r(c2)} = ${r(answer)}` },
      ],
      explanation: 'Only the year of purchase is a part year. In the next year the charge is a full one on the lower value.',
      answer,
      errors: onlyWhole([
        err(a * (1 - 2 * f) + b * (1 - (f * m1) / 12 - f) + c2, 'Charged on cost in the second year.', 'The rate applies to the written down value at the start of each year.', true),
        err(a2 + b * (1 - f) * (1 - f) + c * (1 - f), 'Charged a full year in the year of purchase.', 'The charge is for the months in use.'),
        err(a2 + b1 * (1 - (f * m1) / 12) + c2, 'Took a part year again in the second year.', `The second purchase was in use for the whole of the year ended ${YEAR_END}.`),
        err(a1 + b1 + c2, 'Stopped one year too early.', `The charge of the year ended ${YEAR_END} is missing on the first two.`),
      ]),
    };
  },
  check(q) {
    const [a, b, c] = amounts(q) as [number, number, number];
    const [, second, third] = dates(q) as [string, string, string];
    const rate = Number(/(\d+)%/.exec(q.conventions[0] ?? '')?.[1]) / 100;
    const first = b - (b * rate * monthsBetween(second, '1 April 2025')) / 12;
    const at2025 = a - a * rate + first;
    return at2025 - at2025 * rate + c - (c * rate * toEnd(third)) / 12;
  },
});

// ---------------------------------------------------------------- c3: disposals

const outcome = (n: number) => `${n > 0 ? 'Profit' : 'Loss'} of ${r(Math.abs(n))}`;
const FLIP = { mistake: 'Took a profit for a loss, or the reverse.', why: 'There is a profit if the machine brings in more than its book value, and a loss if it brings in less.' };

const partOfBlock = figureTemplate({
  id: 'A33.balance-after-a-sale',
  conceptId: 'c3',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const rate = rng.pick([10, 20]);
    const f = rate / 100;
    const months = rng.pick([3, 6, 9]);
    const install = rng.step(4000, 10_000, 1000);
    const cost = rng.step(50_000, 1_50_000, 5000) - install;
    const total = cost + install;
    const wdv = total * (1 - f) ** 2;
    const book = wdv - (wdv * f * months) / 12;
    const rest = rng.step(1_00_000, 3_00_000, 10_000);
    const answer = rest * (1 - f);
    const price = Math.round(book / 500) * 500 + rng.pick([-1, 1]) * rng.step(3000, 12_000, 500);
    if (!whole(wdv, book, answer) || price < 8000) return null;
    const block = rest + wdv;
    return {
      text: `The Machinery Account of ${pickTrader(rng)} has a balance of ${r(block)} on 1 April 2025. Depreciation is credited to this account. The balance includes a machine bought on 1 April 2023 for ${r(cost)}, plus ${r(install)} to install it. This machine is sold on ${lastDay(months, 2025)} for ${r(price)}. No machine is bought in the year. What is the balance of the account on ${YEAR_END}?`,
      conventions: [`Depreciation is ${rate}% a year on the written down value, for the months in use.`],
      hints: ['At what amount did the machine sold stand in the opening balance?'],
      working: [
        { title: 'Machine sold, value on 1 April 2025', text: `${r(total)} → ${r(total * (1 - f))} → ${r(wdv)}` },
        { title: 'Machines kept, value on 1 April 2025', text: `${r(block)} − ${r(wdv)} = ${r(rest)}` },
        { title: 'Balance at the year end', text: `${r(rest)} − ${rate}% = ${r(answer)}` },
      ],
      explanation: `The price, the depreciation until the sale and the profit or loss together take out exactly ${r(wdv)}. Only the machines kept are left.`,
      answer,
      errors: onlyWhole([
        err((block - total) * (1 - f), 'Took the machine out at its cost.', 'Two years of depreciation have left the account already.', true),
        err((block - price) * (1 - f), 'Took the machine out at its price.', 'The profit or loss and the depreciation until the sale also pass through the account.'),
        err((block - book) * (1 - f), 'Took the machine out at its value on the day of the sale.', 'The depreciation until the sale leaves the account too.'),
        err(rest - block * f, 'Charged a full year on the machine sold as well.', 'It is not there at the year end. Its depreciation until the sale is a part of what leaves the account.'),
        err(rest, 'Charged no depreciation on the machines kept.', 'They were used for the whole year.'),
        err((block - cost * (1 - f) ** 2) * (1 - f), 'Left out the cost of installing.', 'It was part of the cost of the machine.'),
      ]),
    };
  },
  check(q) {
    const [block, cost, install] = amounts(q) as [number, number, number];
    const rate = Number(/(\d+)%/.exec(q.conventions[0] ?? '')?.[1]) / 100;
    let gone = cost + install;
    for (let i = 0; i < 2; i++) gone -= gone * rate;
    return (block - gone) * (1 - rate);
  },
});

const exchange = computedTextTemplate({
  id: 'A33.old-machine-in-exchange',
  conceptId: 'c3',
  difficulty: 'complex',
  build(rng) {
    const rate = rng.pick([10, 15, 20]);
    const months = rng.pick([3, 6, 9]);
    const cost = rng.step(60_000, 1_60_000, 4000);
    const years = rng.pick([2, 3, 4]);
    const yearly = (cost * rate) / 100;
    const gone = yearly * years;
    const dep = (yearly * months) / 12;
    const book = cost - gone - dep;
    const answer = rng.pick([-1, 1]) * rng.step(2000, 12_000, 500);
    const allowed = book + answer;
    const price = rng.step(1_80_000, 3_20_000, 10_000);
    const cheque = price - allowed;
    if (!whole(yearly, dep, book) || allowed < 8000 || cheque < 60_000) return null;
    const errors = signedErrors(rng, answer, [
      err(allowed - (cost - gone), 'Charged no depreciation for the year of the exchange.', `The old machine was used for ${months} months of the year.`, true),
      err(allowed - (cost - gone - yearly), 'Charged the whole year of the exchange.', `The old machine left after ${months} months.`),
      err(allowed - (cost - yearly * (years - 1) - dep), 'Missed a year of depreciation.', `The accumulated depreciation is ${r(gone)}, plus the charge of this year.`),
      err(allowed - (cost - gone + dep), 'Added the depreciation of the year to the book value.', 'Depreciation lowers the book value.'),
    ], outcome, FLIP);
    if (errors === null) return null;
    return {
      text: `On ${lastDay(months, 2025)} a company gives an old machine and a cheque of ${r(cheque)} for a new machine with a cash price of ${r(price)}. The old machine cost ${r(cost)}, and the depreciation on it up to 31 March 2025 was ${r(gone)}. What is the result of parting with the old machine?`,
      conventions: [`Depreciation is ${rate}% a year on cost, for the months in use. The allowance for the old machine is its fair value.`],
      hints: ['The part of the price that is not paid by cheque is what the old machine brought in.'],
      working: [
        { title: 'Allowance for the old machine', text: `${r(price)} − ${r(cheque)} = ${r(allowed)}` },
        { title: 'Its book value', text: `${r(cost)} − ${r(gone)} − ${r(dep)} for ${months} months = ${r(book)}` },
        { title: 'Result', text: `${r(allowed)} − ${r(book)}: ${outcome(answer).toLowerCase()}` },
      ],
      explanation: `The new machine is recorded at ${r(price)}. The ${answer > 0 ? 'profit' : 'loss'} on the old one goes to the Profit and Loss Account.`,
      correct: outcome(answer),
      errors,
    };
  },
  check(q) {
    const [cheque, price, cost, gone] = amounts(q) as [number, number, number, number];
    const rate = Number(/(\d+)%/.exec(q.conventions[0] ?? '')?.[1]);
    return outcome(price - cheque - (cost - gone - (cost * rate * fromStart(dates(q)[0] as string)) / 1200));
  },
});

const accident = figureTemplate({
  id: 'A33.truck-lost-in-an-accident',
  conceptId: 'c3',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const rate = rng.pick([10, 15, 20]);
    const months = rng.pick([3, 6, 9]);
    const cost = rng.step(4_00_000, 9_00_000, 40_000);
    const years = rng.pick([1, 2, 3]);
    const yearly = (cost * rate) / 100;
    const dep = (yearly * months) / 12;
    const gone = yearly * years;
    const book = cost - gone - dep;
    const scrap = rng.step(10_000, 40_000, 2000);
    const answer = rng.step(20_000, 1_40_000, 2000);
    const claim = book - scrap - answer;
    if (!whole(yearly, dep) || claim < 60_000) return null;
    const allYear = answer - (yearly - dep);
    const second = allYear > answer / 10 && rng.bool();
    return {
      text: `A truck that cost ${r(cost)} was destroyed in an accident on ${lastDay(months, 2025)}. The provision for depreciation on it was ${r(gone)} on 31 March 2025. The insurance company admitted a claim of ${r(claim)}, and the wreck was sold for ${r(scrap)}. What loss goes to the Profit and Loss Account?`,
      conventions: [`Depreciation is ${rate}% a year on cost, for the months in use. The loss does not include the depreciation of the year.`],
      hints: ['Compare the book value on the day of the accident with all that the firm receives.'],
      working: [
        { title: 'Depreciation of the year', text: `${r(cost)} × ${rate}% × ${months}/12 = ${r(dep)}` },
        { title: 'Book value on that day', text: `${r(cost)} − ${r(gone)} − ${r(dep)} = ${r(book)}` },
        { title: 'Loss', text: `${r(book)} − ${r(claim)} − ${r(scrap)} = ${r(answer)}` },
      ],
      explanation: 'The claim and the price of the wreck cover a part of the book value. The rest is lost.',
      answer,
      errors: onlyWhole([
        err(answer + dep, 'Charged no depreciation up to the accident.', `The truck ran for ${months} months of the year.`, !second || undefined),
        err(answer + scrap, 'Left out the sale of the wreck.', 'It is received in addition to the claim.'),
        err(allYear, 'Charged the whole year.', 'Depreciation stops on the day the truck was lost.', second || undefined),
        err(answer + dep + scrap, 'Left out both the depreciation of the year and the wreck.', 'Both reduce the loss.'),
      ]),
    };
  },
  check(q) {
    const [cost, gone, claim, scrap] = amounts(q) as [number, number, number, number];
    const rate = Number(/(\d+)%/.exec(q.conventions[0] ?? '')?.[1]);
    return cost - gone - (cost * rate * fromStart(dates(q)[0] as string)) / 1200 - claim - scrap;
  },
});

const provision = figureTemplate({
  id: 'A33.provision-after-a-sale',
  conceptId: 'c3',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const rate = rng.pick([10, 15, 20]);
    const sold = rng.step(40_000, 1_00_000, 4000);
    const all = sold + rng.step(1_60_000, 4_00_000, 20_000);
    const years = rng.pick([2, 3]);
    const f = rate / 100;
    const opening = sold * f * years + rng.step(40_000, 1_20_000, 5000);
    const [out, charge, half] = [sold * f * years, (all - sold) * f, (sold * f) / 2];
    if (!whole(out, charge, half)) return null;
    const answer = opening - out + charge;
    return {
      text: `On 1 April 2025 machinery is shown at a cost of ${r(all)}, with a provision for depreciation of ${r(opening)}. A machine bought on 1 April ${2025 - years} for ${r(sold)} is sold on 30 September 2025. No machine is bought in the year. What is the balance of the provision on ${YEAR_END}?`,
      conventions: [`Depreciation is ${rate}% a year on cost, for the months in use. All depreciation, also on the machine sold, passes through the provision.`],
      hints: ['The provision at the end belongs only to the machines that remain.'],
      working: [
        { title: 'Moved to Machinery Disposal', text: `${r(sold)} × ${rate}% × ${years} years = ${r(out)}, and ${r(half)} for this year` },
        { title: 'Charge of the year', text: `${r(charge)} on the machines kept, and ${r(half)} on the machine sold` },
        { title: 'Closing balance', text: `${r(opening)} + ${r(charge + half)} − ${r(out + half)} = ${r(answer)}` },
      ],
      explanation: 'The half year on the machine sold enters the provision and leaves it again.',
      answer,
      errors: onlyWhole([
        err(opening + charge + half, 'Left the provision of the machine sold in the account.', 'All its depreciation is moved to Machinery Disposal.', true),
        err(answer + half, 'Moved out the earlier years only.', 'The half year charged on the machine sold leaves the account as well.'),
        err(opening - out + all * f, 'Charged a full year on the machine sold.', 'It was sold after six months.'),
        err(opening - out, 'Left out the charge of the year.', 'The machines that remain are depreciated for the whole year.'),
      ]),
    };
  },
  check(q) {
    const [all, opening, sold] = amounts(q) as [number, number, number];
    const years = 2025 - grab(q, /bought on 1 April (\d{4})/);
    const rate = Number(/(\d+)%/.exec(q.conventions[0] ?? '')?.[1]) / 100;
    return opening + rate * (all - sold - years * sold);
  },
});

// ---------------------------------------------------------------- c4: changes

const newMethod = figureTemplate({
  id: 'A33.change-of-method',
  conceptId: 'c4',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [r1, r2, years] = rng.pick([[10, 20, 3], [10, 20, 2], [10, 15, 2], [15, 20, 2], [5, 10, 3], [5, 15, 2], [10, 30, 2]] as const);
    const cost = rng.step(1_00_000, 5_00_000, 20_000);
    const f = r2 / 100;
    const book = cost * (1 - (r1 * years) / 100);
    const back = cost * (1 - f) ** years;
    const answer = book * f;
    return {
      text: `A company bought a machine on 1 April ${2025 - years} for ${r(cost)} and charged depreciation at ${r1}% a year on cost. The pattern of use has changed. From 1 April 2025 it charges ${r2}% a year on the written down value. The company follows AS 10. What is the depreciation of the year ended ${YEAR_END}?`,
      hints: ['Is a change of method carried back to the day of purchase?'],
      working: [
        { title: 'Book value on 1 April 2025', text: `${r(cost)} − ${years} × ${r((cost * r1) / 100)} = ${r(book)}` },
        { title: 'New method from now on', text: `${r(book)} × ${r2}% = ${r(answer)}` },
      ],
      explanation: 'AS 10 treats a new method as a change of an accounting estimate. The past charges stand, and the new rate is applied to the present book value.',
      answer,
      errors: onlyWhole([
        err(back * f + book - back, 'Worked out the past years again and charged the difference.', 'An older rule did so. A change of estimate looks forward only.', true),
        err(back * f, 'Applied the new method from the day of purchase.', 'The book value is the one that the past charges left.'),
        err(cost * f, 'Applied the new rate to the cost.', 'It is a rate on the written down value.'),
        err((cost * r1) / 100, 'Kept the old method.', 'The new method applies from the start of this year.'),
      ]),
    };
  },
  check(q) {
    const cost = amounts(q)[0] as number;
    const [a, b] = percents(q) as [number, number];
    const years = 2025 - grab(q, /machine on 1 April (\d{4})/);
    return ((cost - (years * cost * a) / 100) * b) / 100;
  },
});

const EFFECT = (n: number) => `It ${n > 0 ? 'rises' : 'falls'} by ${r(Math.abs(n))}`;
const effectOfChange = computedTextTemplate({
  id: 'A33.effect-of-a-new-method',
  conceptId: 'c4',
  difficulty: 'complex',
  build(rng) {
    const rate = rng.pick([10, 20, 25]);
    const f = rate / 100;
    const cost = rng.step(1_20_000, 4_80_000, 40_000);
    const book = cost * (1 - f) ** 2;
    const life = rng.pick([3, 4, 5, 6]);
    const residual = rng.step(0, 12_000, 4000);
    const [before, now] = [book * f, (book - residual) / life];
    if (!whole(book, before, now)) return null;
    const answer = now - before;
    const errors = signedErrors(rng, answer, [
      err(Math.round((cost - residual) / life - before), 'Spread the cost over the years that remain.', 'Two years of depreciation have been charged, so the present book value is spread.', true),
      err(Math.round((book - residual) / (life + 2) - before), 'Divided by the whole life from the purchase.', 'Only the years that remain can bear the book value.'),
      err(Math.round(book / life - before), 'Did not deduct the residual value.', 'The amount that the machine will fetch is not written off.'),
      err(Math.round(now - cost * f), 'Took the old charge of the first year.', 'On the written down value, the charge falls each year.'),
    ], EFFECT, { mistake: 'Moved the charge the wrong way.', why: `Compare the new charge of ${r(now)} with the ${r(before)} that the old method would give.` });
    if (errors === null) return null;
    return {
      text: `A company bought a machine for ${r(cost)} on 1 April 2023 and charged ${rate}% a year on the written down value. On 1 April 2025 it changes to the straight-line method, as this now fits the use of the machine better. The machine will last ${life} more years and then fetch ${residual === 0 ? 'nothing' : r(residual)}. How does the change affect the depreciation of the year ended ${YEAR_END}?`,
      conventions: ['The change is treated as a change of estimate under AS 10.'],
      hints: ['Find the book value today. Then compare the charge under each method for this one year.'],
      working: [
        { title: 'Book value on 1 April 2025', text: `${r(cost)} → ${r(cost * (1 - f))} → ${r(book)}` },
        { title: 'Old method', text: `${r(book)} × ${rate}% = ${r(before)}` },
        { title: 'New method', text: `(${r(book)} − ${r(residual)}) ÷ ${life} = ${r(now)}` },
        { title: 'Effect', text: `${r(now)} against ${r(before)}` },
      ],
      explanation: `The charge is ${r(Math.abs(answer))} ${answer > 0 ? 'higher' : 'lower'}. AS 5 asks for the effect of a change of estimate to be disclosed, if it is material.`,
      correct: EFFECT(answer),
      errors,
    };
  },
  check(q) {
    const [cost, residual = 0] = amounts(q) as [number, number?];
    const f = (percents(q)[0] as number) / 100;
    const book = (cost - cost * f) * (1 - f);
    return EFFECT(revisedLifeCharge(book, residual, grab(q, /last (\d) more years/)) - book * f);
  },
});

const newLife = figureTemplate({
  id: 'A33.new-life-and-residual',
  conceptId: 'c4',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const life = rng.pick([8, 10, 12]);
    const gone = rng.pick([2, 3, 4]);
    const left = rng.pick([3, 4, 5].filter((x) => x !== life - gone));
    const yearly = rng.step(12_000, 40_000, 1000);
    const residual = rng.step(10_000, 40_000, 2000);
    const cost = yearly * life + residual;
    const book = cost - yearly * gone;
    const later = residual - rng.step(2000, 8000, 1000);
    const answer = (book - later) / left;
    if (!whole(answer) || later < 2000) return null;
    return {
      text: `A machine was bought on 1 April ${2025 - gone} for ${r(cost)}. It was to last ${life} years and then fetch ${r(residual)}. A review on 1 April 2025 shows that it will last only ${left} more years and then fetch ${r(later)}. What is the depreciation of the year ended ${YEAR_END} by the straight-line method?`,
      hints: ['Start from the book value on the day of the review.'],
      working: [
        { title: 'Charge until now', text: `(${r(cost)} − ${r(residual)}) ÷ ${life} = ${r(yearly)} a year` },
        { title: 'Book value on 1 April 2025', text: `${r(cost)} − ${gone} × ${r(yearly)} = ${r(book)}` },
        { title: 'Charge from now on', text: `(${r(book)} − ${r(later)}) ÷ ${left} = ${r(answer)}` },
      ],
      explanation: 'A new estimate of life or residual value spreads the present book value over the years that remain.',
      answer,
      errors: [
        err(Math.round((cost - later) / (gone + left)), 'Worked as if the new life had been known from the start.', 'The past charges are not changed.', true),
        err(Math.round((book - residual) / left), 'Kept the old residual value.', 'The review changed it as well.'),
        err(Math.round((cost - later) / left), 'Spread the cost and not the book value.', `Depreciation of ${gone} years has been charged.`),
        err(Math.round((book - later) / life), 'Divided by the old life.', `Only ${left} years remain.`),
      ],
    };
  },
  check(q) {
    const [cost, first, later] = amounts(q) as [number, number, number];
    const life = grab(q, /to last (\d+) years/);
    const gone = 2025 - grab(q, /bought on 1 April (\d{4})/);
    return (cost - ((cost - first) * gone) / life - later) / grab(q, /only (\d) more years/);
  },
});

// ---------------------------------------------------------------- c5: funds for replacement

const invested = figureTemplate({
  id: 'A33.amount-invested-from-the-fund',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [rate, step] = rng.pick([[5, 400], [10, 100]] as const);
    const charge = step * rng.int(Math.ceil(12_000 / step), Math.floor(48_000 / step));
    const f = rate / 100;
    const fund = sinkingFund(charge, rate, 3);
    const answer = (fund[2]?.interest ?? 0) + charge;
    return {
      text: `A company uses the sinking fund method for a machine. At the end of each year ${r(charge)} is charged to profit and credited to the fund. The charge and the interest received are invested at once at ${rate}% a year. What amount is invested at the end of the **third** year?`,
      conventions: ['The machine is not replaced at the end of the third year. Interest is received once a year, at the end.'],
      hints: ['How much was invested at the end of the second year in all? It earns interest in the third year.'],
      working: [
        { title: 'End of year 1', text: `Invested ${r(charge)}` },
        { title: 'End of year 2', text: `${r(charge)} + interest ${r(charge * f)}; total investments ${r(fund[1]?.fund ?? 0)}` },
        { title: 'End of year 3', text: `Interest ${r(fund[1]?.fund ?? 0)} × ${rate}% = ${r(fund[2]?.interest ?? 0)}; invested ${r(charge)} + ${r(fund[2]?.interest ?? 0)} = ${r(answer)}` },
      ],
      explanation: 'Each year the equal charge and the interest on all earlier investments are invested together.',
      answer,
      errors: [
        err(charge * (1 + 2 * f), 'Took interest on the two charges only.', 'The interest received in the second year was invested too, so it earns interest.', true),
        err(charge * (1 + f), 'Took the amount of the second year.', 'In the third year, interest is earned on two investments.'),
        err(charge * (1 + f) ** 3, 'Added one year of interest too many.', 'The charge of the third year is made at its end and earns nothing yet.'),
        err(fund[2]?.interest ?? 0, 'Invested the interest only.', 'The charge of the year is invested with it.'),
        err(fund[2]?.fund ?? 0, 'Took the balance of the fund.', 'That includes the amounts invested in earlier years.'),
      ],
    };
  },
  check(q) {
    const a = amounts(q)[0] as number;
    const f = 1 + (percents(q)[0] as number) / 100;
    return a * f * f;
  },
});

const fundLeft = figureTemplate({
  id: 'A33.fund-after-the-replacement',
  conceptId: 'c5',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const cost = rng.step(2_00_000, 5_00_000, 10_000);
    const fund = cost - rng.step(10_000, 30_000, 2000);
    const book = fund - rng.step(30_000, 70_000, 5000);
    const gain = rng.pick([-1, 1]) * rng.step(4000, 16_000, 1000);
    const scrap = cost - fund + rng.step(6000, 24_000, 1000);
    const answer = fund + gain - (cost - scrap);
    if (answer < 3000) return null;
    return {
      text: `At the end of the life of a machine that cost ${r(cost)}, the Sinking Fund has a credit balance of ${r(fund)}. The investments of the fund stand at ${r(book)} and are sold for ${r(book + gain)}. The old machine is sold for ${r(scrap)}. What balance of the fund is left for the General Reserve?`,
      conventions: ['The machine stands in the books at cost. The results of both sales are taken to the fund. Expenses of selling are nil.'],
      hints: ['The fund bears the cost of the machine that is not recovered. What else changes the fund?'],
      working: [
        { title: 'Sale of the investments', text: `${r(book + gain)} − ${r(book)}: a ${gain > 0 ? 'profit' : 'loss'} of ${r(Math.abs(gain))}` },
        { title: 'Cost not recovered', text: `${r(cost)} − ${r(scrap)} = ${r(cost - scrap)}` },
        { title: 'Balance left', text: `${r(fund)} ${gain > 0 ? '+' : '−'} ${r(Math.abs(gain))} − ${r(cost - scrap)} = ${r(answer)}` },
      ],
      explanation: 'The fund writes off the old machine. What remains is profit kept in the business.',
      answer,
      errors: onlyWhole([
        err(answer - gain, `Left out the ${gain > 0 ? 'profit' : 'loss'} on the investments.`, 'It belongs to the fund.', true),
        err(answer - 2 * gain, 'Took the result of the investments the wrong way round.', `They were sold for ${gain > 0 ? 'more' : 'less'} than their book value.`),
        err(fund + gain - (cost - fund), 'Used the residual value expected at first.', `The machine brought in ${r(scrap)}.`),
        err(scrap, 'Took the sale of the machine for the balance.', 'The unrecovered cost of the machine is charged to the fund.'),
        err(Math.abs(gain) + scrap, 'Added the two sales.', 'The cost of the machine has to be written off from the fund.'),
      ]),
    };
  },
  check(q) {
    const [cost, fund, book, sale, scrap] = amounts(q) as [number, number, number, number, number];
    return fund - book + sale - cost + scrap;
  },
});

/** Cost and equal charge that clear the asset exactly: [rate, years, cost, charge] for one unit. */
const ANNUITY = [[10, 3, 3310, 1331], [10, 4, 46_410, 14_641], [5, 3, 25_220, 9261], [20, 3, 455, 216], [10, 2, 2100, 1210]] as const;

const annuity = figureTemplate({
  id: 'A33.net-charge-by-annuity',
  conceptId: 'c5',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [rate, years, c, d] = rng.pick(ANNUITY);
    const k = rng.int(Math.ceil(60_000 / c), Math.floor(3_60_000 / c));
    const [cost, charge] = [c * k, d * k];
    const [one, two] = annuitySchedule(cost, charge, rate, years);
    if (one === undefined || two === undefined || !whole(one.interest, two.interest)) return null;
    const answer = charge - two.interest;
    return {
      text: `A lease for ${years} years costs ${r(cost)}. By the annuity method, with interest at ${rate}% a year, the depreciation is ${r(charge)} each year. By how much do the entries for depreciation and interest lower the profit of the **second** year?`,
      conventions: ['Interest is debited to the lease on its opening book value, and credited to profit.'],
      hints: ['The interest credited to profit falls with the book value.'],
      working: [
        { title: 'Year 1', text: `${r(cost)} + interest ${r(one.interest)} − ${r(charge)} = ${r(one.closing)}` },
        { title: 'Interest of year 2', text: `${r(one.closing)} × ${rate}% = ${r(two.interest)}` },
        { title: 'Net effect of year 2', text: `${r(charge)} − ${r(two.interest)} = ${r(answer)}` },
      ],
      explanation: 'The depreciation is equal each year, but the interest credited falls. So the net charge rises from year to year.',
      answer,
      errors: onlyWhole([
        err(charge - one.interest, 'Took the interest of the first year.', 'The book value is lower in the second year, so the interest is lower too.', true),
        err(charge, 'Left out the interest.', 'The interest is credited to profit and offsets a part of the depreciation.'),
        err(charge - one.interest - two.interest, 'Deducted the interest of both years.', 'Each year takes the interest of that year alone.'),
        err(charge + two.interest, 'Added the interest.', 'Interest on the money locked up in the lease is credited to profit.'),
        err(cost / years, 'Spread the cost evenly.', 'That is the straight-line method.'),
        err(Math.round(charge - ((cost - charge) * rate) / 100), 'Did not add the interest of the first year to the lease.', 'Interest is debited to the lease before the depreciation is taken off.'),
      ]),
    };
  },
  check(q) {
    const [cost, charge] = amounts(q) as [number, number];
    const i = (percents(q)[0] as number) / 100;
    return charge - i * (cost * (1 + i) - charge);
  },
});

const policy = figureTemplate({
  id: 'A33.gain-on-an-insurance-policy',
  conceptId: 'c5',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const years = rng.pick([4, 5, 6]);
    const premium = rng.step(18_000, 46_000, 500);
    const gain = Math.round((premium * years * rng.int(8, 24)) / 100 / 500) * 500;
    const sum = premium * years + gain;
    return {
      text: `To replace a machine after ${years} years, a firm takes an insurance policy for ${r(sum)}. A premium of ${r(premium)} is paid at the start of each of the ${years} years. The policy is kept in the books at the premiums paid. What gain is taken to the Depreciation Fund when the policy matures?`,
      hints: ['Compare what the firm receives with all that it has paid.'],
      working: [
        { title: 'Premiums paid', text: `${years} × ${r(premium)} = ${r(premium * years)}` },
        { title: 'Gain', text: `${r(sum)} − ${r(premium * years)} = ${r(gain)}` },
      ],
      explanation: 'The insurer has invested the premiums, and the gain is the interest that they earned.',
      answer: gain,
      errors: onlyWhole([
        err(gain + premium, 'Counted one premium too few.', `Premiums are paid at the start of all ${years} years.`, true),
        err(Math.abs(premium - gain), 'Counted one premium too many.', `The policy matures at the end of year ${years}, and no further premium is due.`),
        err(premium, 'Took one premium for the gain.', 'The gain is the amount received above all the premiums.'),
        err(gain / years, 'Spread the gain over the years.', 'The whole gain is recorded when the policy matures.'),
        err(gain + 2 * premium, 'Counted two premiums too few.', `There are ${years} premiums.`),
      ]),
    };
  },
  check: (q) => (amounts(q)[0] as number) - (amounts(q)[1] as number) * grab(q, /each of the (\d) years/),
});

// ---------------------------------------------------------------- c6: revaluation

const tools = figureTemplate({
  id: 'A33.loose-tools-revalued',
  conceptId: 'c6',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const opening = rng.step(18_000, 60_000, 500);
    const bought = rng.step(12_000, 40_000, 500);
    const made = rng.step(3000, 12_000, 500);
    const sold = rng.step(1000, 5000, 250);
    const answer = rng.step(9000, 28_000, 250);
    const closing = opening + bought + made - sold - answer;
    if (closing < 10_000) return null;
    return {
      text: `${pickTrader(rng)} values its loose tools at each year end. They were worth ${r(opening)} on 1 April 2025 and ${r(closing)} on ${YEAR_END}. In the year, tools of ${r(bought)} were bought, tools costing ${r(made)} were made in the firm’s own workshop, and worn tools were sold for ${r(sold)}. What is the depreciation of the year by the revaluation method?`,
      hints: ['Add everything that came in. What has gone, and what is left?'],
      working: [
        { title: 'Tools to account for', text: `${r(opening)} + ${r(bought)} + ${r(made)} = ${r(opening + bought + made)}` },
        { title: 'Depreciation', text: `${r(opening + bought + made)} − ${r(sold)} − ${r(closing)} = ${r(answer)}` },
      ],
      explanation: 'The method suits many small items for which no separate records are kept.',
      answer,
      errors: onlyWhole([
        err(answer - made, 'Left out the tools made in the workshop.', 'They came into use like the tools bought.', true),
        err(answer + sold, 'Left out the tools sold.', 'The amount received for them is not lost.'),
        err(answer + 2 * sold, 'Added the sale of the worn tools.', 'What was received reduces the loss in value.'),
        err(answer - made + sold, 'Left out both the tools made and the tools sold.', 'Both change the amount to account for.'),
        err(Math.abs(opening - closing), 'Compared the two values only.', 'Tools came in and went out during the year.'),
      ]),
    };
  },
  check(q) {
    const [opening, closing, bought, made, sold] = amounts(q) as [number, number, number, number, number];
    return opening - closing + bought + made - sold;
  },
});

const yearlyTransfer = figureTemplate({
  id: 'A33.surplus-moved-each-year',
  conceptId: 'c6',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const left = rng.pick([4, 5, 8, 10]);
    const gone = rng.pick([2, 3, 4]);
    const yearly = rng.step(20_000, 60_000, 2000);
    const book = yearly * left;
    const cost = yearly * (left + gone);
    const rise = left * rng.step(3000, 14_000, 500);
    if (rise > book) return null;
    return {
      text: `A machine that cost ${r(cost)} had accumulated depreciation of ${r(cost - book)} on 1 April 2025, when it was revalued to ${r(book + rise)}. It will last ${left} more years and fetch nothing. The company moves a part of the revaluation surplus to its revenue reserves each year, as the machine is used. What amount is moved in the year ended ${YEAR_END}?`,
      conventions: ['The company follows AS 10 and the straight-line method.'],
      hints: ['Compare depreciation on the new amount with depreciation on the old one.'],
      working: [
        { title: 'Book value before', text: `${r(cost)} − ${r(cost - book)} = ${r(book)}` },
        { title: 'Surplus', text: `${r(book + rise)} − ${r(book)} = ${r(rise)}` },
        { title: 'Moved each year', text: `${r((book + rise) / left)} − ${r(yearly)} = ${r(rise / left)}` },
      ],
      explanation: 'The machine now carries more depreciation, and the extra amount is the surplus that has been used up. It is moved directly between reserves and not through profit.',
      answer: rise / left,
      errors: onlyWhole([
        err((book + rise) / left, 'Took the whole depreciation of the year.', 'Only the part that is due to the revaluation is moved.', true),
        err(rise, 'Moved the whole surplus at once.', 'It is used up over the years that remain.'),
        err(Math.round(rise / (left + gone)), 'Divided by the whole life.', `Only ${left} years remain.`),
        err(yearly, 'Took the depreciation on the old amount.', 'The surplus is used up by the extra depreciation.'),
      ]),
    };
  },
  check(q) {
    const [cost, gone, value] = amounts(q) as [number, number, number];
    return (value - (cost - gone)) / grab(q, /last (\d+) more years/);
  },
});

const downward = figureTemplate({
  id: 'A33.fall-after-a-revaluation',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const left = rng.pick([5, 8, 10]);
    const value = left * rng.step(40_000, 90_000, 5000);
    const surplus = rng.step(30_000, 90_000, 5000);
    const book = value - surplus;
    const now = value - (value * 2) / left;
    const answer = rng.step(20_000, 1_60_000, 2000);
    const fair = now - surplus - answer;
    if (fair < 60_000) return null;
    const three = answer - value / left;
    const counted = three > answer / 10 && rng.bool();
    return {
      text: `On 1 April 2023 a company revalued a machine from a book value of ${r(book)} to ${r(value)}. It then had ${left} years to run and no residual value. On ${lastDay(12, 2024)} it is revalued again, to ${r(fair)}. What amount of the fall is charged to the statement of profit and loss?`,
      conventions: ['The company follows AS 10 and the straight-line method. It has moved nothing out of the revaluation surplus since 2023. The depreciation of both years has been charged.'],
      hints: ['How much of the fall can the surplus of 2023 absorb?'],
      working: [
        { title: 'Book value now', text: `${r(value)} − 2 × ${r(value / left)} = ${r(now)}` },
        { title: 'Fall in value', text: `${r(now)} − ${r(fair)} = ${r(now - fair)}` },
        { title: 'Taken from the surplus', text: `${r(value)} − ${r(book)} = ${r(surplus)}` },
        { title: 'Charged to profit', text: `${r(now - fair)} − ${r(surplus)} = ${r(answer)}` },
      ],
      explanation: 'A fall is first set against the surplus of the same asset. Only what is left over is an expense.',
      answer,
      errors: onlyWhole([
        err(answer + surplus, 'Charged the whole fall to profit.', `The surplus of ${r(surplus)} on this machine absorbs the first part.`, !counted || undefined),
        err(three, 'Counted three years of depreciation.', 'From 1 April 2023 to 31 March 2025 there are two years.', counted || undefined),
        err(surplus, 'Took the part that the surplus absorbs.', 'The question asks for the rest.'),
        err(value - fair - surplus, 'Left out two years of depreciation.', 'The fall is measured from the present book value.'),
        err(answer + value / left, 'Charged one year of depreciation only.', 'Two years have passed since the first revaluation.'),
      ]),
    };
  },
  check(q) {
    const [book, value, fair] = amounts(q) as [number, number, number];
    return value - (2 * value) / grab(q, /had (\d+) years/) - fair - (value - book);
  },
});

// ---------------------------------------------------------------- c7: intangible assets

const patent = figureTemplate({
  id: 'A33.first-charge-on-a-patent',
  conceptId: 'c7',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const use = rng.pick([4, 5, 6, 8]);
    const legal = use + rng.pick([4, 6, 7]);
    const months = rng.pick([3, 6, 9]);
    const yearly = rng.step(24_000, 72_000, 4000);
    const fee = rng.step(4000, 16_000, 2000);
    const price = yearly * use - fee;
    return {
      text: `A company bought a patent for ${r(price)} and paid ${r(fee)} to register it in its own name. It has used the patent since ${firstDay(months, 2025)}. The legal right lasts ${legal} more years from that day, but the product is expected to sell for only ${use} years. What is the amortisation of the year ended ${YEAR_END}?`,
      conventions: ['The straight-line method is used, for the months of use. The patent will have no residual value.'],
      hints: ['Which of the two periods limits the benefit?'],
      working: [
        { title: 'Cost', text: `${r(price)} + ${r(fee)} = ${r(yearly * use)}` },
        { title: 'For a year', text: `${r(yearly * use)} ÷ ${use} = ${r(yearly)}` },
        { title: `For ${months} months`, text: `${r(yearly)} × ${months}/12 = ${r((yearly * months) / 12)}` },
      ],
      explanation: 'A right is written off over the time in which it brings benefits, which can be shorter than its legal life.',
      answer: (yearly * months) / 12,
      errors: onlyWhole([
        err(Math.round((yearly * use * months) / legal / 12), 'Used the legal life.', `The product will sell for only ${use} years.`, true),
        err(yearly, 'Charged a full year.', `The patent was in use for ${months} months.`),
        err(Math.round((price * months) / use / 12), 'Left out the fee for registering.', 'It is part of the cost of the patent.'),
        err(Math.round((yearly * use) / legal), 'Used the legal life and a full year.', 'Both the period and the months are then wrong.'),
      ]),
    };
  },
  check(q) {
    const [price, fee] = amounts(q) as [number, number];
    return (((price + fee) / grab(q, /only (\d) years/)) * toEnd(dates(q)[0] as string)) / 12;
  },
});

const software = figureTemplate({
  id: 'A33.software-made-in-the-company',
  conceptId: 'c7',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const life = rng.pick([4, 5]);
    const months = rng.pick([3, 6]);
    const research = rng.step(80_000, 2_40_000, 10_000);
    const early = rng.step(40_000, 1_60_000, 10_000);
    const late = life * rng.step(60_000, 1_80_000, 20_000);
    const f = months / 12 / life;
    const amort = late * f;
    if (!whole(amort)) return null;
    const answer = research + early + amort;
    return {
      text: `In the year ended ${YEAR_END} a company made software for its own use. It spent ${r(research)} on research. In the development phase it spent ${r(early)} before all the conditions of AS 26 for an asset were met, and ${r(late)} after that. The software has been ready for use since ${firstDay(months, 2025)} and will last ${life} years. What total amount is charged to the statement of profit and loss for the year?`,
      conventions: ['The straight-line method is used, for the months since the software was ready. It has no residual value.'],
      hints: ['Which part of the spending is an asset, and from which day is it written off?'],
      working: [
        { title: 'Expense at once', text: `Research ${r(research)} and early development ${r(early)}` },
        { title: 'Amortisation', text: `${r(late)} ÷ ${life} × ${months}/12 = ${r(amort)}` },
        { title: 'Total charge', text: `${r(research)} + ${r(early)} + ${r(amort)} = ${r(answer)}` },
      ],
      explanation: 'Only spending after the conditions are met becomes an asset. Earlier spending is an expense and is not brought back.',
      answer,
      errors: onlyWhole([
        err(Math.round(research + (early + late) * f), 'Treated all development as an asset.', 'Spending before the conditions were met stays an expense.', true),
        err(research + early, 'Left out the amortisation.', `The software was ready for use for ${months} months of the year.`),
        err(research + early + late / life, 'Amortised a full year.', `Amortisation starts when the software is ready, ${months} months before the year end.`),
        err(research + early + late, 'Charged all the spending.', 'The last part of the development is an asset.'),
        err(Math.round((research + early + late) * f), 'Treated all the spending as an asset.', 'Research is always an expense under AS 26.'),
      ]),
    };
  },
  check(q) {
    const [research, early, late] = amounts(q) as [number, number, number];
    return research + early + (late * toEnd(dates(q)[1] as string)) / (12 * grab(q, /last (\d) years/));
  },
});

export const figureTemplates: Template[] = [
  digits, hours, depletion, mixedYear, twoYears, partOfBlock, exchange, accident, provision, newMethod, effectOfChange, newLife,
  invested, fundLeft, annuity, policy, tools, yearlyTransfer, downward, patent, software,
].map((t) => twoMarks(t as Template));
