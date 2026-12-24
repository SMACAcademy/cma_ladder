/**
 * A60 figure templates: cost of a bought and of a self-made machine, deferred payment, exchange, parts,
 * replacement, revaluation of land and machines, dismantling cost, and assets held for disposal.
 * Each `check` works the figure again from the printed question.
 */
import { table } from '@/content/rich';
import type { McqQuestion } from '@/content/types';
import type { Template } from '../api';
import { RUPEES, amounts, computedTextTemplate, err, figureTemplate, grab, percents, rupees as r, val } from '../C/costing.shared';
import { YEAR_END, pickCompany, signedErrors, twoMarks, whole } from './A60.shared';

const rows = (head: string, xs: readonly (readonly [string, number])[]) => [table([head, 'Amount'], xs.map(([l, n]) => [l, r(n)]))];
/** The amount after a phrase of the question. */
const after = (q: McqQuestion, phrase: string) => grab(q, new RegExp(`${phrase} ₹ ([\\d,]+)`));

// ---------------------------------------------------------------- c2: cost

const boughtMachine = figureTemplate({
  id: 'A60.cost-of-a-bought-machine',
  conceptId: 'c2',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const price = rng.step(8_00_000, 30_00_000, 1_00_000);
    const disc = rng.pick([5, 8, 10]);
    const [carriage, fitting] = [rng.step(12_000, 45_000, 1000), rng.step(20_000, 80_000, 1000)];
    const [training, office] = [rng.step(10_000, 40_000, 1000), rng.step(12_000, 45_000, 1000)];
    const net = price * (1 - disc / 100);
    const gst = net * 0.18;
    const answer = net + carriage + fitting;
    if (!whole(net, gst) || training === office) return null;
    return {
      text: `${pickCompany(rng)} bought a machine. The list price was ${r(price)}, and the seller allowed a trade discount of ${disc}%. Other costs are given below. At what amount is the machine recorded?`,
      tables: rows('Paid for', [['GST, with input tax credit available', gst], ['Carriage to the factory', carriage], ['Installation', fitting], ['Training of operators', training], ['Share of head office expenses', office]]),
      hints: ['Take the price after discount, and add only what was needed to make the machine ready.'],
      working: [
        { title: 'Price after discount', text: `${r(price)} - ${disc}% = ${r(net)}` },
        { title: 'Directly attributable costs', text: `${r(carriage)} + ${r(fitting)} = ${r(carriage + fitting)}` },
        { title: 'Cost', text: `${r(net)} + ${r(carriage + fitting)} = ${r(answer)}` },
      ],
      explanation: 'GST that can be recovered is a receivable. Training and head office expenses are charged to profit and loss.',
      answer,
      errors: [
        err(answer + training, 'Added the training of operators.', 'Staff training is not a cost of the asset.', true),
        err(answer + gst, 'Added GST that will be recovered.', 'Only taxes that cannot be recovered are part of cost.'),
        err(price + carriage + fitting, 'Left the trade discount in the price.', 'The purchase price is taken after trade discounts.'),
        err(net, 'Took the price alone.', 'Carriage and installation bring the machine to its place and condition.'),
        err(answer - carriage, 'Left out the carriage.', 'Delivery is a directly attributable cost.'),
      ],
    };
  },
  check: (q) => (after(q, 'list price was') * (100 - (percents(q)[0] as number))) / 100 + val(q, 'Carriage to the factory') + val(q, 'Installation'),
});

const ownMade = figureTemplate({
  id: 'A60.cost-of-a-self-made-machine',
  conceptId: 'c2',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const material = rng.step(6_00_000, 14_00_000, 20_000);
    const waste = rng.step(20_000, 60_000, 2000);
    const wages = rng.step(2_00_000, 5_00_000, 10_000);
    const overhead = rng.step(80_000, 2_00_000, 5000);
    const admin = rng.step(30_000, 90_000, 3000);
    const profit = rng.step(70_000, 1_50_000, 4000);
    const test = rng.step(40_000, 80_000, 2000);
    const samples = rng.step(6000, 28_000, 2000);
    const answer = material - waste + wages + overhead + test - samples;
    if (new Set([waste, admin, profit, samples]).size < 4 || admin === samples + waste) return null;
    return {
      text: `${pickCompany(rng)} built a packing machine in its own workshop for its own use. What is the cost of the machine under AS 10?`,
      tables: rows('Particulars', [
        ['Material used, abnormal waste included', material],
        ['Abnormal waste of material', waste],
        ['Wages of the workshop staff who built it', wages],
        ['Workshop overheads directly due to the work', overhead],
        ['Share of general administration', admin],
        ['Profit the workshop adds on outside jobs', profit],
        ['Cost of trial runs', test],
        ['Sale of samples made in the trial runs', samples],
      ]),
      hints: ['Leave out waste that should not have happened and profit made on oneself.', 'Take trial runs net of what the samples brought in.'],
      working: [
        { title: 'Material', text: `${r(material)} - ${r(waste)} = ${r(material - waste)}` },
        { title: 'Wages and direct overheads', text: `${r(wages)} + ${r(overhead)} = ${r(wages + overhead)}` },
        { title: 'Trial runs, net', text: `${r(test)} - ${r(samples)} = ${r(test - samples)}` },
        { title: 'Cost', text: `${r(material - waste)} + ${r(wages + overhead)} + ${r(test - samples)} = ${r(answer)}` },
      ],
      explanation: 'Abnormal waste, general administration and internal profit are not part of the cost of an asset that a company builds for itself.',
      answer,
      errors: [
        err(answer + waste, 'Left the abnormal waste in the cost.', 'Abnormal waste of material is charged to profit and loss.', true),
        err(answer + admin, 'Added general administration.', 'General overheads are not directly attributable.'),
        err(answer + profit, 'Added a profit on the company’s own work.', 'Internal profit is eliminated.'),
        err(answer + samples, 'Ignored the sale of samples.', 'The net proceeds of samples are deducted from the cost of testing.'),
        err(answer - test + samples, 'Left out the trial runs.', 'Testing whether the machine works is a directly attributable cost.'),
        err(answer - overhead, 'Left out the workshop overheads.', 'Overheads that are directly due to the work are part of cost.'),
      ],
    };
  },
  check: (q) =>
    val(q, 'Material used, abnormal waste included') - val(q, 'Abnormal waste of material') + val(q, 'Wages of the workshop staff who built it') + val(q, 'Workshop overheads directly due to the work') + val(q, 'Cost of trial runs') - val(q, 'Sale of samples made in the trial runs'),
});

// ---------------------------------------------------------------- c3: deferred payment, exchange

const instalments = figureTemplate({
  id: 'A60.cost-on-deferred-payment',
  conceptId: 'c3',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const n = rng.pick([3, 4, 5]);
    const each = rng.step(2_00_000, 5_00_000, 20_000);
    const down = rng.step(1_00_000, 4_00_000, 20_000);
    const total = down + n * each;
    const interest = rng.step(80_000, 2_40_000, 10_000);
    const fitting = rng.step(20_000, 60_000, 2000);
    const cash = total - interest;
    const answer = cash + fitting;
    if (interest === fitting || interest > 0.2 * total) return null;
    return {
      text: `${pickCompany(rng)} bought a machine by paying ${r(down)} at once and agreeing to pay ${n} yearly instalments of ${r(each)}. The cash price on the day of purchase was ${r(cash)}. Installation cost ${r(fitting)}, and the machine was ready within a week. What is the cost of the machine?`,
      hints: ['What would a buyer have paid who paid at once?'],
      working: [
        { title: 'Total payments', text: `${r(down)} + ${n} × ${r(each)} = ${r(total)}` },
        { title: 'Interest', text: `${r(total)} - ${r(cash)} = ${r(interest)}, spread over the period of credit` },
        { title: 'Cost', text: `${r(cash)} + ${r(fitting)} = ${r(answer)}` },
      ],
      explanation: `The cost is the cash price equivalent, with installation. The extra ${r(interest)} is interest, and a machine that is ready within a week is not a qualifying asset under AS 16.`,
      answer,
      errors: [
        err(total + fitting, 'Took all the payments as cost.', 'The excess over the cash price is interest.', true),
        err(total, 'Took the payments to the seller as cost.', 'The excess over the cash price is interest, and installation was left out.'),
        err(cash, 'Left out installation.', 'It is needed to make the machine ready.'),
        err(down + fitting, 'Took only what has been paid so far.', 'The whole cash price is recorded at once, with a liability for what is unpaid.'),
        err(cash - down + fitting, 'Took off the first payment.', 'The first payment is part of the price.'),
      ],
    };
  },
  check: (q) => after(q, 'day of purchase was') + after(q, 'Installation cost'),
});

const exchange = figureTemplate({
  id: 'A60.cost-of-an-asset-taken-in-exchange',
  conceptId: 'c3',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const cost = rng.step(8_00_000, 20_00_000, 50_000);
    const dep = Math.round((cost * rng.pick([0.4, 0.5, 0.6])) / 10_000) * 10_000;
    const book = cost - dep;
    const gap = rng.step(40_000, 2_00_000, 10_000) * (rng.bool() ? 1 : -1);
    const value = book + gap;
    const cash = rng.step(1_00_000, 4_00_000, 10_000);
    const real = rng.int(1, 3) > 1;
    const answer = (real ? value : book) + cash;
    if (value < 1_50_000 || cash === Math.abs(gap)) return null;
    return {
      text: `${pickCompany(rng)} gave an old machine and ${r(cash)} in cash for another machine. The old machine cost ${r(cost)}, and depreciation to date is ${r(dep)}. Its fair value is ${r(value)}, which is clearer than that of the machine received. ${real ? 'The cash flows of the company change significantly through the exchange.' : 'The two machines do the same work, and the cash flows of the company hardly change, so the exchange lacks commercial substance.'} What is the cost of the machine received?`,
      hints: ['First decide whether the exchange has commercial substance.', 'Then add the cash paid.'],
      working: [
        { title: 'Book amount of the old machine', text: `${r(cost)} - ${r(dep)} = ${r(book)}` },
        { title: 'Measure', text: real ? `The exchange has commercial substance: fair value given up, ${r(value)}` : `No commercial substance: carrying amount given up, ${r(book)}` },
        { title: 'Cost', text: `${r(real ? value : book)} + ${r(cash)} = ${r(answer)}` },
      ],
      explanation: real ? `The ${gap > 0 ? 'gain' : 'loss'} of ${r(Math.abs(gap))} on the old machine goes to profit and loss.` : 'No gain or loss is shown on an exchange that lacks commercial substance.',
      answer,
      errors: [
        err((real ? book : value) + cash, real ? 'Used the carrying amount of the old machine.' : 'Used the fair value of the old machine.', real ? 'Fair value is used when an exchange has commercial substance.' : 'Without commercial substance the carrying amount is carried over.', true),
        err(real ? value : book, 'Left out the cash paid.', 'Both the old machine and the cash were given for the new one.'),
        err((real ? value : book) - cash, 'Deducted the cash paid.', 'Cash paid adds to what was given up.'),
        err(cost + cash, 'Used the original cost of the old machine.', 'Depreciation to date has to come off.'),
        err(cash, 'Took only the cash as cost.', 'The old machine was a part of the price.'),
      ],
    };
  },
  check: (q) => {
    const cash = after(q, 'old machine and');
    return /lacks commercial/.test(q.prompt.text) ? after(q, 'old machine cost') - after(q, 'depreciation to date is') + cash : after(q, 'fair value is') + cash;
  },
});

// ---------------------------------------------------------------- c4: parts

const parts = figureTemplate({
  id: 'A60.depreciation-by-parts',
  conceptId: 'c4',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [short, long] = [rng.pick([4, 5]), rng.pick([10, 15, 20])];
    const part = short * 60_000 * rng.int(2, 6);
    const rest = long * 60_000 * rng.int(2, 6);
    const months = rng.pick([12, 9, 6, 6]);
    const start = { 12: '1 April 2026', 9: '1 July 2026', 6: '1 October 2026' }[months] as string;
    const year = part / short + rest / long;
    const answer = (year * months) / 12;
    if (part > rest) return null;
    const thing = rng.pick(['furnace', 'kiln', 'cold store', 'printing press']);
    const bit = { furnace: 'lining', kiln: 'lining', 'cold store': 'cooling unit', 'printing press': 'set of rollers' }[thing] as string;
    return {
      text: `${pickCompany(rng)} has a ${thing} that cost ${r(part + rest)} in all and was available for use from ${start}. Its ${bit} cost ${r(part)} of this and will last ${short} years. The rest will last ${long} years. What is the depreciation for the year ended 31 March 2027?`,
      conventions: ['Straight-line method, by months, with no residual value.'],
      hints: [`The ${bit} is a significant part. Give it a life of its own.`],
      working: [
        { title: `The ${bit}`, text: `${r(part)} ÷ ${short} = ${r(part / short)} a year` },
        { title: 'The rest', text: `${r(rest)} ÷ ${long} = ${r(rest / long)} a year` },
        { title: 'For the year', text: `(${r(part / short)} + ${r(rest / long)}) × ${months}/12 = ${r(answer)}` },
      ],
      explanation: 'A part whose cost is significant is depreciated separately over its own life, and so is the remainder.',
      answer,
      errors: [
        err((((part + rest) / long) * months) / 12, `Used ${long} years for the whole.`, `The ${bit} will be used up in ${short} years.`, true),
        err((((part + rest) / ((short + long) / 2)) * months) / 12, 'Used the average of the two lives.', 'A plain average ignores how much each part cost.'),
        err((((part + rest) / short + rest / long) * months) / 12, `Counted the rest in the cost of the ${bit} as well.`, 'The total cost has to be split between the two.'),
        months === 12 ? err(rest / long, `Left out the ${bit}.`, 'Both parts are being used up.') : err(year, 'Charged a full year.', `The asset was available for only ${months} months.`),
        err(((part / short) * months) / 12, 'Left out the rest of the asset.', 'Both parts are being used up.'),
      ],
    };
  },
  check: (q) => {
    const [all = NaN, part = NaN] = amounts(q);
    const m = /from 1 (\w+) 2026/.exec(q.prompt.text)?.[1];
    return ((part / grab(q, /last (\d+) years\. The rest/) + (all - part) / grab(q, /rest will last (\d+) years/)) * (m === 'April' ? 12 : m === 'July' ? 9 : 6)) / 12;
  },
});

const replaced = figureTemplate({
  id: 'A60.carrying-amount-after-a-new-part',
  conceptId: 'c4',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const life = rng.pick([8, 10, 12]);
    const used = rng.int(3, life - 3);
    const all = life * 20_000 * rng.int(8, 20);
    const old = life * 20_000 * rng.int(2, 5);
    const fresh = Math.round((old * (1.2 + 0.4 * rng.next())) / 10_000) * 10_000;
    const left = (life - used) / life;
    const answer = (all - old) * left + fresh;
    if (old > 0.4 * all || fresh === old) return null;
    return {
      text: `${pickCompany(rng)} bought a machine for ${r(all)} exactly ${used} years ago. It is written off over ${life} years by the straight-line method, with no residual value. The motor has now burnt out and is replaced at a cost of ${r(fresh)}. The old motor was never recorded separately, but it is reckoned to have cost ${r(old)} when the machine was bought. It has no scrap value. What is the carrying amount of the machine just after the change?`,
      hints: ['Take out what is left of the old motor, not its full cost.', 'Then put in the new one.'],
      working: [
        { title: 'Carrying amount before', text: `${r(all)} × ${life - used}/${life} = ${r(all * left)}` },
        { title: 'Old motor, amount left', text: `${r(old)} × ${life - used}/${life} = ${r(old * left)}` },
        { title: 'After the change', text: `${r(all * left)} - ${r(old * left)} + ${r(fresh)} = ${r(answer)}` },
      ],
      explanation: `The new motor is capitalised, and the ${r(old * left)} left of the old one is charged to profit and loss.`,
      answer,
      errors: [
        err(all * left + fresh, 'Left the old motor in the books.', 'The replaced part is taken out, whether or not it was depreciated separately.', true),
        err(all * left - old + fresh, 'Took out the full cost of the old motor.', `Only ${life - used}/${life} of it is still in the books.`),
        err(all * left - old * (1 - left) + fresh, 'Took out the depreciation of the old motor.', 'What comes out is its carrying amount, not the part already written off.'),
        err(all - old + fresh, 'Left out the depreciation of the machine.', `The machine has been in use for ${used} years.`),
        err(all * left + old * left + fresh, 'Added what was left of the old motor.', 'It leaves the books, so it is deducted.'),
        err((all + fresh) * left, 'Wrote down the new motor as if it were as old as the machine.', 'The new motor has just been fitted, so it stands at full cost.'),
        err(all * left, 'Charged the new motor to expense and left the old one in.', 'The new part meets the tests for an asset, and the old one is gone.'),
      ],
    };
  },
  check: (q) => {
    const [all = NaN, fresh = NaN, old = NaN] = amounts(q);
    return ((all - old) * (grab(q, /over (\d+) years/) - grab(q, /exactly (\d+) years/))) / grab(q, /over (\d+) years/) + fresh;
  },
});

// ---------------------------------------------------------------- c5: revaluation

const landTwice = figureTemplate({
  id: 'A60.second-revaluation-of-land',
  conceptId: 'c5',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const cost = rng.step(20_00_000, 60_00_000, 1_00_000);
    const firstUp = rng.bool();
    const first = rng.step(2_00_000, 8_00_000, 50_000);
    // Now and then the second change is the smaller one, and all of it goes to the place of the first.
    const whole = rng.int(1, 4) === 1;
    const second = whole ? rng.step(1_00_000, 7_00_000, 50_000) : first + rng.step(1_00_000, 7_00_000, 50_000);
    const middle = cost + (firstUp ? first : -first);
    const last = middle + (firstUp ? -second : second);
    const over = second - first;
    if (Math.abs(over) === first || over === 0 || last < 5_00_000 || (whole && (second > first || second * 2 === first))) return null;
    // After a rise the fall uses up the surplus, then hits profit. After a fall the rise first restores profit.
    const toPl = whole ? !firstUp : rng.bool();
    const value = whole ? second : toPl === firstUp ? over : first;
    const ask = `${firstUp ? (toPl ? 'charged' : 'debited') : 'credited'} to ${toPl ? 'the statement of profit and loss' : 'revaluation surplus'}`;
    const why = firstUp ? 'A fall is set against the surplus of the same asset, and only the excess is charged to profit and loss.' : 'A rise is credited to profit and loss so far as it reverses the earlier fall, and only the excess goes to surplus.';
    return {
      text: `${pickCompany(rng)} carries its freehold land at revalued amounts. The land cost ${r(cost)}. It was revalued at ${r(middle)} in March 2024 and at ${r(last)} in March 2027. How much of the change of 2027 is ${ask}?`,
      hints: ['First see where the change of 2024 went.', 'The second change begins by undoing the first.'],
      working: [
        { title: 'Change of 2024', text: `${r(Math.max(cost, middle))} - ${r(Math.min(cost, middle))} = ${r(first)}, a ${firstUp ? 'rise credited to surplus' : 'fall charged to profit and loss'}` },
        { title: 'Change of 2027', text: `${r(Math.max(last, middle))} - ${r(Math.min(last, middle))} = ${r(second)}, a ${firstUp ? 'fall' : 'rise'}` },
        { title: whole ? 'Place' : 'Split', text: whole ? `The change of 2027 is smaller than the first change. So all of it goes through ${firstUp ? 'surplus' : 'profit and loss'}, and ${r(-over)} of the first change is still not undone.` : `${r(first)} undoes the first change, through ${firstUp ? 'surplus' : 'profit and loss'}. The other ${r(over)} goes to ${firstUp ? 'profit and loss' : 'surplus'}.` },
      ],
      explanation: why,
      answer: value,
      errors: whole ? [
        err(first, 'Undid the whole of the first change.', 'Only the change of 2027 is recorded in 2027, and it is the smaller one.', true),
        err(-over, 'Took what is left of the first change.', 'That part stays where it is. The question asks what moved in 2027.'),
        err(first + second, 'Added the two changes.', 'They run in opposite directions, and only the second is asked about.'),
      ] : [
        err(second, 'Took the whole change of 2027 to one place.', why, true),
        err(value === over ? first : over, 'Exchanged the two parts.', why),
        err(first + second, 'Added the two changes.', 'They run in opposite directions, and only the second is asked about.'),
      ],
    };
  },
  check: (q) => {
    const [cost = NaN, middle = NaN, last = NaN] = amounts(q);
    const net = Math.abs(last - cost);
    // The land has not come back to its cost, so the whole change has gone one way.
    if ((last - cost) * (middle - cost) > 0) return Math.abs(last - middle);
    return /profit and loss/.test(q.prompt.text) === middle > cost ? net : Math.abs(middle - cost);
  },
});

const machineUp = figureTemplate({
  id: 'A60.surplus-on-revaluing-a-machine',
  conceptId: 'c5',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const life = rng.pick([8, 10, 12]);
    const used = rng.int(2, life - 4);
    const cost = life * 10_000 * rng.int(10, 30);
    const book = (cost * (life - used)) / life;
    const rise = rng.step(80_000, 5_00_000, 10_000);
    const value = book + rise;
    if (value === cost || rise === Math.abs(cost - value)) return null;
    return {
      text: `${pickCompany(rng)} bought a machine ${used} years ago for ${r(cost)}. It has a life of ${life} years and no residual value, and depreciation is by the straight-line method. The class of machines is now revalued for the first time, and the fair value of this machine is ${r(value)}. How much is credited to revaluation surplus?`,
      hints: ['Compare the fair value with what stands in the books today.'],
      working: [
        { title: 'Depreciation to date', text: `${r(cost)} × ${used}/${life} = ${r(cost - book)}` },
        { title: 'Carrying amount', text: `${r(cost)} - ${r(cost - book)} = ${r(book)}` },
        { title: 'Surplus', text: `${r(value)} - ${r(book)} = ${r(rise)}` },
      ],
      explanation: 'The surplus is the fair value less the carrying amount. The first rise is credited direct to owners’ interests.',
      answer: rise,
      errors: [
        value > cost ? err(value - cost, 'Compared the fair value with the original cost.', 'Depreciation to date has already been written off.', true) : err(cost - book, 'Took the depreciation to date as the surplus.', 'The surplus is the rise over the carrying amount.', true),
        err(cost - value, 'Compared the original cost with the fair value.', 'The asset stands at its cost less depreciation.'),
        err(rise + cost / life, 'Charged a year of depreciation too many.', `The machine is ${used} years old.`),
        err(rise - cost / life, 'Charged a year of depreciation too few.', `The machine is ${used} years old.`),
        err(cost - book, 'Took the depreciation to date as the surplus.', 'The surplus is the rise over the carrying amount.'),
        err((rise * (life - used)) / life, 'Wrote the surplus down for the years gone by.', 'The surplus arises today, so nothing of it has been used up yet.'),
        err(value, 'Credited the whole fair value.', 'Most of it was in the books already.'),
      ],
    };
  },
  check: (q) => {
    const [cost = NaN, value = NaN] = amounts(q);
    return value - cost + (cost * grab(q, /machine (\d+) years ago/)) / grab(q, /life of (\d+) years/);
  },
});

const extraDepreciation = figureTemplate({
  id: 'A60.yearly-transfer-from-surplus',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const life = rng.pick([10, 12, 15]);
    const used = rng.int(3, life - 5);
    const left = life - used;
    const cost = life * 10_000 * rng.int(8, 25);
    const book = (cost * left) / life;
    const extra = 1000 * rng.int(20, 80);
    const value = book + extra * left;
    if (!whole((extra * left) / life, (extra * left) / (left + 1))) return null;
    return {
      text: `A machine of ${pickCompany(rng)} cost ${r(cost)} with a life of ${life} years. After ${used} years it was revalued at ${r(value)}, and its total life was still put at ${life} years. The company moves to revenue reserves each year the part of the surplus that AS 10 allows as the asset is used. How much is moved each year?`,
      conventions: ['Straight-line method. There is no residual value.'],
      hints: ['Compare the new yearly depreciation with the depreciation on original cost.'],
      working: [
        { title: 'Depreciation on the revalued amount', text: `${r(value)} ÷ ${left} = ${r(value / left)}` },
        { title: 'Depreciation on original cost', text: `${r(cost)} ÷ ${life} = ${r(cost / life)}` },
        { title: 'Transfer', text: `${r(value / left)} - ${r(cost / life)} = ${r(extra)}` },
      ],
      explanation: `The transfer is the extra depreciation caused by the revaluation. It goes from surplus direct to revenue reserves. Over ${left} years it uses up the surplus of ${r(value - book)}.`,
      answer: extra,
      errors: [
        err((value - book) / life, `Spread the surplus over ${life} years.`, `Only ${left} years of use are left.`, true),
        err((value - book) / (left + 1), `Spread the surplus over ${left + 1} years.`, `After ${used} of ${life} years, ${left} are left.`),
        err(value / left, 'Took the whole new depreciation.', 'Only the extra over the depreciation on cost comes from the surplus.'),
        err(cost / life, 'Took the old depreciation.', 'The transfer is the difference that revaluation made.'),
        err(value / left - book / life, `Spread the old carrying amount over ${life} years.`, `Depreciation on cost is ${r(cost / life)} a year.`),
        err(value > cost ? (value - cost) / left : (value - book) / used, value > cost ? 'Measured the surplus from original cost.' : `Spread the surplus over the ${used} years gone by.`, 'The surplus is the excess over the carrying amount, and it is used up over the years left.'),
      ],
    };
  },
  check: (q) => {
    const [cost = NaN, value = NaN] = amounts(q);
    const [life, used] = [grab(q, /life of (\d+) years/), grab(q, /After (\d+) years/)];
    return (value - cost + (cost * used) / life) / (life - used);
  },
});

// ---------------------------------------------------------------- c6: dismantling

/** Present value of ₹ 1, by rate and years, to three places. */
const FACTORS: Record<number, Record<number, number>> = { 8: { 8: 0.54, 10: 0.463, 12: 0.397 }, 10: { 8: 0.467, 10: 0.386, 12: 0.319 }, 12: { 8: 0.404, 10: 0.322, 12: 0.257 } };

const firstYear = figureTemplate({
  id: 'A60.first-year-charge-with-dismantling',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [rate, life] = [rng.pick([8, 10, 12]), rng.pick([8, 10, 12])];
    const f = FACTORS[rate]?.[life] as number;
    const sum = life * 1_00_000 * rng.int(1, 4);
    const pv = Math.round(sum * f);
    const price = life * 1_00_000 * rng.int(4, 12);
    const dep = (price + pv) / life;
    const unwind = (pv * rate) / 100;
    const answer = dep + unwind;
    if (!whole(dep, unwind)) return null;
    return {
      text: `${pickCompany(rng)} put up a plant on leased land for ${r(price)}, ready for use on 1 April 2026. Under the lease the plant must be taken down after ${life} years, and this is expected to cost ${r(sum)} then. The discount rate is ${rate}%, at which ₹ 1 due after ${life} years is worth ₹ ${f} now. What is the total charge to profit and loss for this plant in the year ended 31 March 2027?`,
      conventions: ['Straight-line method. There is no residual value.'],
      hints: ['The present value of the duty is part of the cost.', 'Two charges arise: depreciation, and a year of interest on the provision.'],
      working: [
        { title: 'Provision on 1 April 2026', text: `${r(sum)} × ${f} = ${r(pv)}` },
        { title: 'Depreciation', text: `(${r(price)} + ${r(pv)}) ÷ ${life} = ${r(dep)}` },
        { title: 'Unwinding of the discount', text: `${rate}% of ${r(pv)} = ${r(unwind)}` },
        { title: 'Total', text: `${r(dep)} + ${r(unwind)} = ${r(answer)}` },
      ],
      explanation: 'The provision goes into the cost of the plant at its present value. It then grows each year by the unwinding of the discount, which is charged to profit and loss.',
      answer,
      errors: [
        err(dep, 'Left out the unwinding of the discount.', 'The provision is a year nearer to payment, and the increase is an expense.', true),
        err(price / life, 'Left the dismantling cost out altogether.', 'The duty arises when the plant is put up.'),
        err((price + sum) / life, 'Took the future sum without discounting it.', 'A provision for dismantling is measured at present value.'),
        err(price / life + unwind, 'Left the provision out of the cost of the plant.', 'Its present value is depreciated along with the price.'),
        err((price + sum) / life + unwind, 'Depreciated the future sum.', 'The cost of the plant takes in the present value only.'),
        err(price / life + pv, 'Charged the whole provision in the first year.', 'It is part of cost and is spread over the life of the plant.'),
      ],
    };
  },
  check: (q) => {
    const [price = NaN, sum = NaN] = amounts(q);
    const pv = sum * grab(q, /worth ₹ ([\d.]+) now/);
    return (price + pv) / grab(q, /after (\d+) years, and/) + (pv * (percents(q)[0] as number)) / 100;
  },
});

const newEstimate = figureTemplate({
  id: 'A60.depreciation-after-a-new-estimate',
  conceptId: 'c6',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const left = rng.pick([5, 6, 8, 10]);
    const book = left * 10_000 * rng.int(20, 60);
    const change = left * 1000 * rng.int(6, 30) * (rng.bool() ? 1 : -1);
    const liability = Math.abs(change) + rng.step(1_00_000, 4_00_000, 10_000);
    const answer = (book + change) / left;
    return {
      text: `${pickCompany(rng)} carries a plant at cost less depreciation. On 1 April 2026 the plant stood at ${r(book)} with ${left} years of life left, and the provision for taking it down stood at ${r(liability)}. On that day the present value of the duty was estimated afresh at ${r(liability + change)}. What is the depreciation for 2026-27?`,
      conventions: ['Straight-line method, no residual value. The plant is not impaired.'],
      hints: ['Under the cost model, where does a change in the provision go?'],
      working: [
        { title: 'Change in the provision', text: `${r(liability + change)} against ${r(liability)}: a ${change > 0 ? 'rise' : 'fall'} of ${r(Math.abs(change))}` },
        { title: 'Plant after the change', text: `${r(book)} ${change > 0 ? '+' : '-'} ${r(Math.abs(change))} = ${r(book + change)}` },
        { title: 'Depreciation', text: `${r(book + change)} ÷ ${left} = ${r(answer)}` },
      ],
      explanation: `Under the cost model a change in the liability is ${change > 0 ? 'added to' : 'taken from'} the cost of the asset, and the new amount is spread over the years left.`,
      answer,
      errors: [
        err(book / left, 'Left the plant as it was.', 'A new estimate of the liability changes the cost of the asset.', true),
        err((book - change) / left, 'Moved the asset the wrong way.', 'The asset rises and falls with the liability.'),
        err((book + liability + change) / left, 'Added the whole provision to the plant.', 'The earlier provision is already in its cost.'),
        err((book - liability) / left, 'Took the old provision out and did not put the new one in.', 'Only the difference between the two is adjusted.'),
        err((book + change) / (left - 1), 'Counted one year of life too few.', `At the start of the year ${left} years are left.`),
        err(book / left + change, 'Took the whole change to this year.', 'It is spread over the remaining life through the asset.'),
      ],
    };
  },
  check: (q) => {
    const [book = NaN, old = NaN, now = NaN] = amounts(q);
    return (book - old + now) / grab(q, /with (\d+) years of life/);
  },
});

const liabilityAtStart = figureTemplate({
  id: 'A60.cost-with-dismantling',
  conceptId: 'c6',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const [rate, life] = [rng.pick([8, 10, 12]), rng.pick([8, 10, 12])];
    const f = FACTORS[rate]?.[life] as number;
    const sum = 1_00_000 * rng.int(4, 15);
    const price = 1_00_000 * rng.int(12, 40);
    const site = rng.step(40_000, 1_50_000, 10_000);
    const pv = Math.round(sum * f);
    const answer = price + site + pv;
    return {
      text: `${pickCompany(rng)} set up a fuel depot at a price of ${r(price)} and paid ${r(site)} for site preparation. The law requires the site to be cleared after ${life} years, which will then cost about ${r(sum)}. At the discount rate of ${rate}%, ₹ 1 due after ${life} years is worth ₹ ${f} today. What is the cost of the depot under AS 10?`,
      hints: ['The duty to clear the site exists from the first day. What is it worth today?'],
      working: [
        { title: 'Present value of the duty', text: `${r(sum)} × ${f} = ${r(pv)}` },
        { title: 'Cost', text: `${r(price)} + ${r(site)} + ${r(pv)} = ${r(answer)}` },
      ],
      explanation: 'The first estimate of dismantling and restoring the site is part of cost, at its present value.',
      answer,
      errors: [
        err(price + site + sum, 'Added the future sum without discounting it.', 'A provision for restoring a site is measured at present value.', true),
        err(price + site, 'Left out the duty to clear the site.', 'It arises when the depot is set up.'),
        err(price + pv, 'Left out site preparation.', 'It is needed before the depot can work.'),
        err(price + site - pv, 'Deducted the present value of the duty.', 'It is a further cost, not a reduction of the price.'),
        err(price + site + sum - pv, 'Added the discount and not the present value.', 'The discount is charged over the years as it unwinds.'),
      ],
    };
  },
  check: (q) => {
    const [price = NaN, site = NaN, sum = NaN] = amounts(q);
    return price + site + sum * grab(q, /worth ₹ ([\d.]+) today/);
  },
});

// ---------------------------------------------------------------- c7: disposal

const gainOrLoss = computedTextTemplate({
  id: 'A60.gain-or-loss-on-disposal',
  conceptId: 'c7',
  difficulty: 'medium',
  build(rng) {
    const life = rng.pick([5, 8, 10]);
    const residual = rng.step(20_000, 1_00_000, 10_000);
    const cost = residual + life * 12_000 * rng.int(8, 20);
    const yearly = (cost - residual) / life;
    const used = rng.int(2, life - 2);
    const months = rng.pick([3, 6, 9]);
    const book = cost - yearly * used - (yearly * months) / 12;
    const fee = rng.step(4000, 20_000, 2000);
    const answer = rng.step(12_000, 90_000, 2000) * (rng.bool() ? 1 : -1);
    const price = book + answer + fee;
    if (price < 40_000) return null;
    const say = (n: number) => `A ${n > 0 ? 'gain' : 'loss'} of ${r(Math.abs(n))}`;
    const errors = signedErrors(rng, answer, [
      err(answer - (yearly * months) / 12, 'Left out depreciation for the months of the year of sale.', 'Depreciation runs until the asset is held for disposal or derecognised.', true),
      err(answer + fee, 'Left out the cost of selling.', 'The gain or loss is measured on net proceeds.'),
      err(answer + ((residual / life) * (used * 12 + months)) / 12, 'Ignored the residual value in depreciation.', 'Only cost less residual value is written off.'),
      err(answer + (yearly * (12 - months)) / 12, 'Charged a full year in the year of sale.', `The machine was used for only ${months} months of that year.`),
      err(price - fee - cost, 'Compared the proceeds with original cost.', 'The carrying amount is cost less depreciation to date.'),
    ], say, { mistake: 'Took a gain for a loss, or a loss for a gain.', why: 'Net proceeds above the carrying amount are a gain, and below it a loss.' });
    if (errors === null) return null;
    const sold = { 3: '1 July 2026', 6: '1 October 2026', 9: '1 January 2027' }[months] as string;
    return {
      text: `${pickCompany(rng)} bought a machine for ${r(cost)} on 1 April ${2026 - used}. Its life was put at ${life} years and its residual value at ${r(residual)}. It was in use until ${sold}, when it was sold for ${r(price)}. The dealer’s charge was ${r(fee)}. What goes to the statement of profit and loss on the sale?`,
      conventions: [`Straight-line method, by months. ${YEAR_END}`],
      hints: ['Bring depreciation up to the date of sale first.', 'Then compare the carrying amount with net proceeds.'],
      working: [
        { title: 'Yearly depreciation', text: `(${r(cost)} - ${r(residual)}) ÷ ${life} = ${r(yearly)}` },
        { title: 'Carrying amount on sale', text: `${r(cost)} - ${r(yearly)} × ${used} - ${r((yearly * months) / 12)} for ${months} months = ${r(book)}` },
        { title: 'Net proceeds', text: `${r(price)} - ${r(fee)} = ${r(price - fee)}` },
        { title: 'Result', text: `${r(price - fee)} against ${r(book)}: ${say(answer).toLowerCase()}` },
      ],
      explanation: `${say(answer)} goes to profit and loss.${price - fee > book ? ' A gain of this kind is not revenue.' : ''}`,
      correct: say(answer),
      errors,
    };
  },
  check: (q) => {
    const [cost = NaN, residual = NaN, price = NaN, fee = NaN] = amounts(q);
    const start = grab(q, /on 1 April (\d+)/);
    const sold = /until 1 (\w+)/.exec(q.prompt.text)?.[1];
    const years = 2026 - start + (sold === 'July' ? 0.25 : sold === 'October' ? 0.5 : 0.75);
    const x = price - fee - cost + ((cost - residual) * years) / grab(q, /put at (\d+) years/);
    return `A ${x > 0 ? 'gain' : 'loss'} of ${r(Math.abs(x))}`;
  },
});

export const figureTemplates: Template[] = [boughtMachine, ownMade, instalments, exchange, parts, replaced, landTwice, machineUp, extraDepreciation, firstYear, newEstimate, liabilityAtStart, gainOrLoss].map((t) => twoMarks(t as Template));
