/**
 * C28 figure templates, sales to overheads: the sales budget (c1), units to make (c2), material to use and to buy (c3),
 * workers and machines (c4), production and selling costs (c5). Each `check` works the answer again from the printed question.
 */
import { toDecimals } from '@/engine/math/round';
import { table } from '@/content/rich';
import { inputFor, productionPlan, toSupply } from '@/engine/costing/budget';
import { isWhole } from '@/engine/math/money';
import type { Template } from '../api';
import { COUNT, RUPEES, amounts, count, err, figureTemplate, grab, percents, pickFirm, pickProduct, rupees, sum, val } from './costing.shared';
import { twoMarks } from './C22.shared';

const whole = (...xs: number[]) => xs.every((x) => isWhole(x) && x > 0);
const up = (n: number, p: number) => (n * (100 + p)) / 100;

// ---------------------------------------------------------------- c1

const salesValue = figureTemplate({
  id: 'C28.sales-budget-in-rupees',
  conceptId: 'c1',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const [f, p] = [pickFirm(rng), pickProduct(rng)];
    const [north, south] = [100 * rng.int(20, 80), 100 * rng.int(20, 80)];
    const [gn, gs] = [rng.pick([10, 15, 20, 25]), rng.pick([5, 8, 12, 30])];
    const price = 20 * rng.int(8, 40);
    const rise = 5 * rng.int(1, 5);
    const [n2, s2] = [up(north, gn), up(south, gs)];
    const answer = (n2 + s2) * (price + rise);
    if (!whole(n2, s2)) return null;
    return {
      text: `${f} sells ${p.many} in two regions at ${rupees(price)} each. Next year it will charge ${rupees(rise)} more for each unit, and expects the changes in units shown below. What turnover should the sales budget for next year show?`,
      tables: [table(['Region', 'Units this year', 'Change next year'], [['North', count(north), `${gn}% more`], ['South', count(south), `${gs}% more`]])],
      hints: ['Find next year’s units for each region first.'],
      working: [
        { title: 'Units', text: `North ${count(north)} × ${100 + gn}% = ${count(n2)}; South ${count(south)} × ${100 + gs}% = ${count(s2)}` },
        { title: 'Turnover', text: `(${count(n2)} + ${count(s2)}) × ${rupees(price + rise)} = ${rupees(answer)}` },
      ],
      explanation: `${count(n2 + s2)} units at the new price of ${rupees(price + rise)} give ${rupees(answer)}.`,
      answer,
      errors: [
        err((n2 + s2) * price, 'Kept this year’s price.', 'Every unit of next year is sold at the higher price.', true),
        err((north + south) * (price + rise), 'Kept this year’s units.', 'Each region expects to sell more.'),
        err(up(up(north + south, gn), gs) * (price + rise), 'Put both increases on all the units.', 'Each increase belongs to one region only.'),
        err((up(north, gs) + up(south, gn)) * (price + rise), 'Exchanged the increases of the regions.', 'Read each row across.'),
        err((north + south) * price, 'Gave the turnover of this year.', 'The budget is for next year.'),
      ],
    };
  },
  check(q) {
    const [price = NaN, rise = NaN] = amounts(q);
    return sum(['North', 'South'].map((l) => val(q, l) + (val(q, l) * val(q, l, 2)) / 100)) * (price + rise);
  },
});

const salesTarget = figureTemplate({
  id: 'C28.units-for-a-turnover-target',
  conceptId: 'c1',
  difficulty: 'complex',
  format: COUNT,
  build(rng) {
    const [f, p] = [pickFirm(rng), pickProduct(rng)];
    const cut = rng.pick([4, 5, 10, 20]);
    const more = rng.pick([8, 14, 15, 20, 26]);
    const units = 100 * rng.int(30, 120);
    const price = 100 * rng.int(2, 9);
    const answer = (units * (100 + more)) / (100 - cut);
    if (!whole(answer)) return null;
    const value = units * price;
    return {
      text: `${f} sold ${count(units)} ${p.many} this year for ${rupees(value)}. Next year it will cut the price by ${cut}% and wants its turnover to be ${more}% higher than this year. How many units must the sales budget show?`,
      hints: ['Find the turnover wanted and the new price.'],
      working: [
        { title: 'Turnover wanted', text: `${rupees(value)} × ${100 + more}% = ${rupees(up(value, more))}` },
        { title: 'New price', text: `${rupees(price)} × ${100 - cut}% = ${rupees((price * (100 - cut)) / 100)}` },
        { title: 'Units', text: `${rupees(up(value, more))} ÷ ${rupees((price * (100 - cut)) / 100)} = ${count(answer)}` },
      ],
      explanation: `At the lower price, ${count(answer)} units are needed. The rise in units must make up for the price cut as well.`,
      answer,
      errors: [
        err(up(units, more), 'Raised the units by the rise in turnover.', 'Each unit now brings in less, so more units are needed.', true),
        err(up(units, more + cut), 'Added the two percentages.', 'They apply to different figures. Divide the turnover by the new price.'),
        err((units * 100) / (100 - cut), 'Kept the turnover of this year.', `The firm wants ${more}% more.`),
        err((answer * 100) / (100 - cut), 'Allowed for the price cut twice.', 'Dividing by the new price once already makes up for the cut.'),
        err(up(answer, more), 'Raised the turnover twice.', `The rise of ${more}% is already in the turnover wanted.`),
        err((units * (100 + more) * (100 - cut)) / 10_000, 'Multiplied by the new price level.', 'Units = turnover ÷ price.'),
      ],
    };
  },
  check(q) {
    const [cut = NaN, more = NaN] = percents(q);
    const [value = NaN] = amounts(q);
    const units = grab(q, /sold ([\d,]+)/);
    return (value * (1 + more / 100)) / ((value / units) * (1 - cut / 100));
  },
});

// ---------------------------------------------------------------- c2

const monthsPlan = figureTemplate({
  id: 'C28.units-to-make-in-a-month',
  conceptId: 'c2',
  difficulty: 'easy',
  format: COUNT,
  build(rng) {
    const [f, p] = [pickFirm(rng), pickProduct(rng)];
    const sales = [0, 1, 2, 3].map(() => 200 * rng.int(15, 50));
    const [, may = 0, june = 0] = sales;
    const share = rng.pick([20, 25, 30, 40, 50]);
    const plan = productionPlan(sales, share);
    const answer = plan[1] ?? NaN;
    const [open, close] = [(may * share) / 100, (june * share) / 100];
    if (!whole(answer, open, close) || may === june) return null;
    return {
      text: `${f} plans the sales of ${p.many} shown below. At the end of every month it keeps finished stock equal to ${share}% of the next month’s sales. How many must it make in May?`,
      tables: [table(['Month', 'Units to be sold'], ['April', 'May', 'June', 'July'].map((m, i) => [m, count(sales[i] as number)]))],
      conventions: ['The stock at the start of April also follows this rule.'],
      hints: ['The stock at the end of April is the stock at the start of May.'],
      working: [
        { title: 'Stocks', text: `Start of May: ${share}% × ${count(may)} = ${count(open)}. End of May: ${share}% × ${count(june)} = ${count(close)}` },
        { title: 'Units to make', text: `${count(may)} + ${count(close)} - ${count(open)} = ${count(answer)}` },
      ],
      explanation: `May must meet its own sales and leave ${count(close)} units for June, but starts with ${count(open)}: ${count(answer)}.`,
      answer,
      errors: [
        err(may + open - close, 'Exchanged the opening and the closing stock.', 'Closing stock has to be made. Opening stock is there already.', true),
        err(may + close, 'Forgot the stock at the start of May.', `${count(open)} units were made in April for May.`),
        err(may, 'Made just what is sold in May.', 'The stock has to change from one month to the next.'),
        err(may - open, 'Forgot the stock to be kept for June.', 'It has to be made in May.'),
        err(june, 'Made what is sold in June.', `Only ${share}% of June’s sales is made ahead.`),
      ],
    };
  },
  check: (q) => val(q, 'May') + ((val(q, 'June') - val(q, 'May')) * (percents(q)[0] ?? NaN)) / 100,
});

const withRejects = figureTemplate({
  id: 'C28.units-to-start-with-rejects',
  conceptId: 'c2',
  difficulty: 'complex',
  format: COUNT,
  build(rng) {
    const [f, p] = [pickFirm(rng), pickProduct(rng)];
    const loss = rng.pick([4, 5, 8, 10, 20]);
    const [open, close] = [50 * rng.int(6, 30), 50 * rng.int(6, 30)];
    const answer = 100 * rng.int(30, 120);
    const good = (answer * (100 - loss)) / 100;
    const sales = good + open - close;
    if (!whole(good) || open === close || Math.abs(open - close) < good * 0.03 || Math.abs(inputFor(toSupply(sales, open, close), loss) - answer) > 1e-6) return null;
    return {
      text: `${f} expects to sell ${count(sales)} ${p.many} next quarter. Finished stock will be ${count(open)} at the start and should be ${count(close)} at the end. Of all units made, ${loss}% are rejected at the final check and scrapped. How many units must be put into production?`,
      hints: ['How many good units are needed?', 'What share of the units made is good?'],
      working: [
        { title: 'Good units needed', text: `${count(sales)} + ${count(close)} - ${count(open)} = ${count(good)}` },
        { title: 'Units to start', text: `${count(good)} ÷ ${100 - loss}% = ${count(answer)}` },
      ],
      explanation: `Only ${100 - loss} of every 100 units pass, so ${count(answer)} must be started to have ${count(good)} good ones.`,
      answer,
      errors: [
        err(up(good, loss), `Added ${loss}% to the good units.`, 'The rejects are a share of the units made, not of the good units. Divide by the share that passes.', true),
        err(good, 'Left out the rejects.', 'These are the good units needed.'),
        err(((sales + open - close) * 100) / (100 - loss), 'Exchanged the two stocks.', 'Closing stock has to be made. Opening stock is there already.'),
        err((sales * 100) / (100 - loss), 'Left out the change in finished stock.', 'It changes the good units needed.'),
        err((good * (100 - loss)) / 100, 'Took the rejects off the good units.', 'More units must be started than are needed, not fewer.'),
      ],
    };
  },
  check: (q) => (grab(q, /sell ([\d,]+)/) + grab(q, /should be ([\d,]+)/) - grab(q, /will be ([\d,]+)/)) / (1 - (percents(q)[0] ?? NaN) / 100),
});

// ---------------------------------------------------------------- c3

const STUFF = [['steel', 'chairs'], ['cotton', 'towels'], ['clay', 'water jugs'], ['brass', 'taps'], ['rubber', 'mats'], ['wool', 'blankets'], ['resin', 'trays'], ['wax', 'large candles']] as const;

const usageWithWaste = figureTemplate({
  id: 'C28.material-to-issue-with-waste',
  conceptId: 'c3',
  difficulty: 'easy',
  format: COUNT,
  build(rng) {
    const [stuff, goods] = rng.pick(STUFF);
    const waste = rng.pick([4, 5, 10, 20]);
    const units = 100 * rng.int(15, 90);
    const each = rng.pick([2, 3, 4, 6]);
    const net = units * each;
    const answer = (net * 100) / (100 - waste);
    if (!whole(answer)) return null;
    return {
      text: `${pickFirm(rng)} will make ${count(units)} ${goods} next month. Each holds ${each} kg of ${stuff}, and ${waste}% of the ${stuff} issued is lost in cutting and shaping. How many kilograms must the usage budget show?`,
      hints: ['Of 100 kg issued, how much ends up in the product?'],
      working: [
        { title: `${stuff.charAt(0).toUpperCase()}${stuff.slice(1)} in the product`, text: `${count(units)} × ${each} kg = ${count(net)} kg` },
        { title: 'To be issued', text: `${count(net)} ÷ ${100 - waste}% = ${count(answer)} kg` },
      ],
      explanation: `The ${count(net)} kg in the product is ${100 - waste}% of what is issued, so ${count(answer)} kg is needed.`,
      answer,
      errors: [
        err(up(net, waste), `Added ${waste}% to the weight in the product.`, 'The loss is a share of the material issued, not of what is left.', true),
        err(net, 'Left out the loss.', 'The lost material has to be issued too.'),
        err((net * (100 - waste)) / 100, 'Took the loss off the weight in the product.', 'More must be issued than the product holds, not less.'),
        err(up(net, 2 * waste), 'Counted the loss twice.', 'It arises once on what is issued.'),
        err(net + (units * waste) / 100, `Took ${waste}% of the number of units as the loss in kilograms.`, 'The loss is a share of the weight issued.'),
      ],
    };
  },
  check: (q) => (grab(q, /make ([\d,]+)/) * grab(q, /holds (\d+) kg/)) / (1 - (percents(q)[0] ?? NaN) / 100),
});

const purchaseValue = figureTemplate({
  id: 'C28.purchases-for-two-products',
  conceptId: 'c3',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [ux, uy] = [100 * rng.int(20, 60), 100 * rng.int(15, 50)];
    const [kx, ky] = [rng.int(2, 4), rng.pick([5, 6, 7])];
    const price = rng.int(12, 60);
    const [open, close] = [200 * rng.int(5, 30), 200 * rng.int(5, 30)];
    const use = ux * kx + uy * ky;
    const buy = toSupply(use, open, close);
    if (Math.abs(open - close) < use * 0.02) return null;
    const answer = buy * price;
    return {
      text: `${pickFirm(rng)} makes two products from the same material, which costs ${rupees(price)} a kg. The store holds ${count(open)} kg now and is to hold ${count(close)} kg at the end of the quarter. What amount should the purchase budget for the quarter show?`,
      tables: [table(['Product', 'Units to be made', 'Material for one unit'], [['X', count(ux), `${kx} kg`], ['Y', count(uy), `${ky} kg`]])],
      hints: ['First the kilograms to be used, then the kilograms to be bought, then the money.'],
      working: [
        { title: 'Usage', text: `${count(ux)} × ${kx} + ${count(uy)} × ${ky} = ${count(use)} kg` },
        { title: 'Purchases', text: `${count(use)} + ${count(close)} - ${count(open)} = ${count(buy)} kg` },
        { title: 'Value', text: `${count(buy)} × ${rupees(price)} = ${rupees(answer)}` },
      ],
      explanation: `The firm must buy ${count(buy)} kg, which costs ${rupees(answer)}.`,
      answer,
      errors: [
        err((use + open - close) * price, 'Exchanged the two stocks.', 'Stock wanted at the end has to be bought. Stock now in the store need not be.', true),
        err(use * price, 'Gave the value of the material used.', 'Purchases also cover the change in stock.'),
        err((use + close) * price, 'Forgot the material already in the store.', 'It lowers what has to be bought.'),
        err((use - open) * price, 'Forgot the stock to be held at the end.', 'It has to be bought as well.'),
        err((ux * ky + uy * kx + close - open) * price, 'Exchanged the material needs of the two products.', 'Read each row of the table across.'),
      ],
    };
  },
  check(q) {
    const kg = sum(['X', 'Y'].map((l) => val(q, l) * val(q, l, 2)));
    return (kg - grab(q, /holds ([\d,]+) kg/) + grab(q, /to hold ([\d,]+) kg/)) * (amounts(q)[0] ?? NaN);
  },
});

const onOrder = figureTemplate({
  id: 'C28.material-to-order-with-goods-on-the-way',
  conceptId: 'c3',
  difficulty: 'complex',
  format: COUNT,
  build(rng) {
    const [stuff, goods] = rng.pick(STUFF);
    const sales = 100 * rng.int(40, 120);
    const [fo, fc] = [100 * rng.int(4, 15), 100 * rng.int(4, 15)];
    const each = rng.pick([2, 3, 4, 5]);
    const [so, sc, oo, oc] = [500 * rng.int(4, 14), 500 * rng.int(4, 14), 500 * rng.int(2, 9), 500 * rng.int(2, 9)];
    if (fo === fc || so === sc || oo === oc) return null;
    const made = toSupply(sales, fo, fc);
    const use = made * each;
    const answer = use + sc + oc - so - oo;
    return {
      text: `${pickFirm(rng)} expects to sell ${count(sales)} ${goods} next year. Each needs ${each} kg of ${stuff}. The stocks planned are shown below. How many kilograms of ${stuff} must be ordered during the year?`,
      tables: [table(['Particulars', 'At the start', 'At the end'], [[`Finished ${goods}`, `${count(fo)} units`, `${count(fc)} units`], [`${stuff.charAt(0).toUpperCase()}${stuff.slice(1)} in the store`, `${count(so)} kg`, `${count(sc)} kg`], ['Ordered but not yet received', `${count(oo)} kg`, `${count(oc)} kg`]])],
      hints: ['Units to make come first.', 'Treat goods on order like a second stock.'],
      working: [
        { title: 'Units to make', text: `${count(sales)} + ${count(fc)} - ${count(fo)} = ${count(made)}` },
        { title: 'Material to use', text: `${count(made)} × ${each} = ${count(use)} kg` },
        { title: 'To be received', text: `${count(use)} + ${count(sc)} - ${count(so)} = ${count(use + sc - so)} kg` },
        { title: 'To be ordered', text: `${count(use + sc - so)} + ${count(oc)} - ${count(oo)} = ${count(answer)} kg` },
      ],
      explanation: `Orders of ${count(answer)} kg cover the use of the year and the changes in the store and in the orders on the way.`,
      answer,
      errors: [
        err(use + sc - so, 'Left out the change in goods on order.', 'What was ordered last year arrives this year, and some of this year’s orders arrive next year.', true),
        err(sales * each + sc + oc - so - oo, 'Left out the change in finished stock.', 'Material is needed for the units made, not for the units sold.'),
        err(use + sc - so + oo - oc, 'Exchanged the two amounts on order.', 'Orders still open at the end are placed this year. Those open at the start were placed before.'),
        err(use + so - sc + oc - oo, 'Exchanged the two stocks in the store.', 'Stock wanted at the end has to be bought.'),
        err((sales + fo - fc) * each + sc + oc - so - oo, 'Exchanged the two stocks of finished goods.', 'Closing finished stock has to be made.'),
      ],
    };
  },
  check(q) {
    const rows = q.prompt.tables?.[0]?.rows ?? [];
    const rise = rows.map((r) => Number((r[2] ?? '').replace(/\D/g, '')) - Number((r[1] ?? '').replace(/\D/g, '')));
    return (grab(q, /sell ([\d,]+)/) + (rise[0] ?? NaN)) * grab(q, /needs (\d+) kg/) + (rise[1] ?? NaN) + (rise[2] ?? NaN);
  },
});

// ---------------------------------------------------------------- c4

const workers = figureTemplate({
  id: 'C28.workers-needed',
  conceptId: 'c4',
  difficulty: 'medium',
  format: COUNT,
  build(rng) {
    const [f, p] = [pickFirm(rng), pickProduct(rng)];
    const answer = rng.int(24, 90);
    const [days, away] = rng.pick([[25, 4], [25, 8], [25, 10], [25, 12], [24, 25], [20, 5], [20, 10]] as const);
    const efficiency = rng.pick([80, 90, 95, 110, 120]);
    const own = (days * 8 * (100 - away)) / 100;
    const each = rng.pick([2, 3, 4, 5]);
    const units = (answer * own * efficiency) / (100 * each);
    if (!whole(own, units)) return null;
    const hours = units * each;
    return {
      text: `${f} is to make ${count(units)} ${p.many} next month. The standard time is ${each} hours each, and the workers work at ${efficiency}% of standard efficiency. The month has ${days} working days of 8 hours, and ${away}% of this time is lost through leave and absence. How many workers are needed?`,
      hints: ['At this efficiency, how many hours will the output really take?', 'How many hours will one worker be present?'],
      working: [
        { title: 'Hours the output will take', text: `${count(units)} × ${each} = ${count(hours)} standard hours; ÷ ${efficiency}% = ${count((hours * 100) / efficiency)} hours` },
        { title: 'Hours of one worker', text: `${days} × 8 × ${100 - away}% = ${own}` },
        { title: 'Workers', text: `${count((hours * 100) / efficiency)} ÷ ${own} = ${answer}` },
      ],
      explanation: `The output takes ${count((hours * 100) / efficiency)} hours and each worker gives ${own}, so ${answer} workers are needed.`,
      answer,
      errors: [
        err(hours / own, 'Left out the efficiency of the workers.', `At ${efficiency}% efficiency the work takes ${efficiency < 100 ? 'longer' : 'less time'} than standard.`, true),
        err((hours * efficiency) / (100 * own), 'Multiplied by the efficiency.', 'Hours needed = standard hours ÷ efficiency.'),
        err((hours * 100) / (efficiency * days * 8), 'Left out leave and absence.', `Only ${100 - away}% of the time is worked.`),
        err(hours / (days * 8), 'Left out both the efficiency and the absence.', 'Both change the number of workers.'),
      ],
    };
  },
  check(q) {
    const [efficiency = NaN, away = NaN] = percents(q);
    const available = grab(q, /has (\d+) working/) * 8 * (1 - away / 100) * (efficiency / 100);
    return (grab(q, /make ([\d,]+)/) * grab(q, /is (\d+) hours each/)) / available;
  },
});

const machines = figureTemplate({
  id: 'C28.machines-needed',
  conceptId: 'c4',
  difficulty: 'complex',
  format: COUNT,
  build(rng) {
    const [ux, uy] = [100 * rng.int(20, 70), 100 * rng.int(15, 60)];
    const [hx, hy] = [rng.pick([3, 4, 5]), rng.pick([6, 7, 8])];
    const [gross, lost] = [rng.pick([2000, 2400, 2500]), rng.pick([10, 15, 20])];
    const [open, close] = [100 * rng.int(2, 9), 100 * rng.int(10, 18)];
    const net = (gross * (100 - lost)) / 100;
    const made = toSupply(ux, open, close);
    const hours = made * hx + uy * hy;
    const exact = hours / net;
    const answer = Math.ceil(exact - 1e-9);
    if (answer < 14 || exact % 1 < 0.05) return null;
    const m = (h: number, n: number) => Math.ceil(h / n - 1e-9);
    return {
      text: `${pickFirm(rng)} plans the sales below for next year. Stock of finished X is to rise from ${count(open)} to ${count(close)} units, and stock of Y will not change. A machine can run ${count(gross)} hours a year, but ${lost}% of this is lost in repairs and setting up. How many machines are needed?`,
      tables: [table(['Product', 'Units to be sold', 'Machine hours for one unit'], [['X', count(ux), String(hx)], ['Y', count(uy), String(hy)]])],
      conventions: ['A part of a machine is counted as a whole machine.'],
      hints: ['Hours are needed for the units made, not for the units sold.', 'How many hours can one machine really work?'],
      working: [
        { title: 'Units of X to make', text: `${count(ux)} + ${count(close)} - ${count(open)} = ${count(made)}` },
        { title: 'Hours needed', text: `${count(made)} × ${hx} + ${count(uy)} × ${hy} = ${count(hours)}` },
        { title: 'Machines', text: `${count(hours)} ÷ (${count(gross)} × ${100 - lost}%) = ${toDecimals(exact, 2)}, so ${answer}` },
      ],
      explanation: `One machine gives ${count(net)} useful hours, so ${count(hours)} hours need ${answer} machines.`,
      answer,
      errors: [
        err(m(hours, gross), 'Left out the hours lost.', `A machine gives only ${count(net)} hours of work.`, true),
        err(m(hours * (100 + lost), gross * 100), `Added ${lost}% to the hours needed.`, 'The loss is a share of the time of the machine. Divide by the useful hours.'),
        err(m(ux * hy + uy * hx, net), 'Exchanged the hours of the two products.', 'Read each row of the table across.'),
        err(m((ux + open - close) * hx + uy * hy, net), 'Exchanged the two stocks of X.', 'Stock is to rise, so more must be made than sold.'),
        err(m(hours * (100 - lost), gross * 100), 'Took the lost time off the hours needed.', 'Lost time makes more machines necessary, not fewer.'),
      ],
    };
  },
  check(q) {
    const useful = grab(q, /run ([\d,]+) hours/) * (1 - (percents(q)[0] ?? NaN) / 100);
    const x = val(q, 'X') + grab(q, /to ([\d,]+) units, and/) - grab(q, /from ([\d,]+) to/);
    return Math.ceil((x * val(q, 'X', 2) + val(q, 'Y') * val(q, 'Y', 2)) / useful - 1e-9);
  },
});

// ---------------------------------------------------------------- c5

const productionCost = figureTemplate({
  id: 'C28.production-cost-budget',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [f, p] = [pickFirm(rng), pickProduct(rng)];
    const sales = 100 * rng.int(30, 90);
    const [open, close] = [100 * rng.int(3, 14), 100 * rng.int(3, 14)];
    const [material, wage, variable, selling] = [rng.int(25, 90), rng.int(15, 50), rng.int(5, 20), rng.int(3, 12)];
    const fixed = 10_000 * rng.int(4, 15);
    if (Math.abs(open - close) < sales * 0.04) return null;
    const made = toSupply(sales, open, close);
    const each = material + wage + variable;
    const answer = made * each + fixed;
    return {
      text: `${f} plans to sell ${count(sales)} ${p.many} next quarter. Finished stock is to go from ${count(open)} to ${count(close)} units. The costs planned are shown below. What total should the production cost budget show?`,
      tables: [table(['Cost', 'Amount'], [
        ['Materials', `${rupees(material)} a unit`],
        ['Wages', `${rupees(wage)} a unit`],
        ['Variable factory overheads', `${rupees(variable)} a unit`],
        ['Fixed factory overheads', `${rupees(fixed)} a quarter`],
        ['Packing and carriage to customers', `${rupees(selling)} a unit sold`],
      ])],
      hints: ['How many units will be made?', 'Which of these costs arise in the factory?'],
      working: [
        { title: 'Units to be made', text: `${count(sales)} + ${count(close)} - ${count(open)} = ${count(made)}` },
        { title: 'Variable cost of a unit', text: `${rupees(material)} + ${rupees(wage)} + ${rupees(variable)} = ${rupees(each)}` },
        { title: 'Production cost', text: `${count(made)} × ${rupees(each)} + ${rupees(fixed)} = ${rupees(answer)}` },
      ],
      explanation: `${count(made)} units at ${rupees(each)} and the fixed factory overheads come to ${rupees(answer)}. Carriage to customers belongs in the selling cost budget.`,
      answer,
      errors: [
        err(sales * each + fixed, 'Costed the units to be sold.', 'The factory spends money on the units it makes.', true),
        err((sales + open - close) * each + fixed, 'Exchanged the two stocks.', 'Closing stock has to be made. Opening stock is there already.'),
        err(made * each, 'Left out the fixed factory overheads.', 'They are part of the cost of production.'),
        err(answer + sales * selling, 'Added packing and carriage to customers.', 'These are selling costs and have their own budget.'),
        err(made * (material + wage) + fixed, 'Left out the variable factory overheads.', 'They arise with every unit made.'),
      ],
    };
  },
  check(q) {
    const made = grab(q, /sell ([\d,]+)/) + grab(q, / to ([\d,]+) units\./) - grab(q, /go from ([\d,]+)/);
    return sum(['Materials', 'Wages', 'Variable factory overheads'].map((l) => made * val(q, l))) + val(q, 'Fixed factory overheads');
  },
});

const sellingCosts = figureTemplate({
  id: 'C28.selling-cost-budget',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const sales = 20_000 * rng.int(20, 60);
    const agents = 20_000 * rng.int(4, 12);
    const [own, agent, carriage] = [rng.pick([2, 3]), rng.pick([6, 8, 10]), rng.pick([4, 5])];
    const [adverts, salaries] = [1000 * rng.int(8, 30), 1000 * rng.int(20, 60)];
    const fixed = adverts + salaries;
    const cost = (a: number, b: number, c: number) => fixed + (a * own + b * agent + c * carriage) / 100;
    const answer = cost(sales - agents, agents, sales);
    return {
      text: `${pickFirm(rng)} plans a turnover of ${rupees(sales)} for next month, of which ${rupees(agents)} will come through agents. What total should the selling cost budget show?`,
      tables: [table(['Cost', 'Basis'], [
        ['Advertising', `${rupees(adverts)} a month`],
        ['Salaries of the sales office', `${rupees(salaries)} a month`],
        ['Commission of the firm’s own sales staff', `${own}% of sales not made through agents`],
        ['Commission of agents', `${agent}% of sales through agents`],
        ['Carriage on goods sent out', `${carriage}% of all sales`],
      ])],
      hints: ['Which part of the turnover does each percentage apply to?'],
      working: [
        { title: 'Fixed', text: `${rupees(adverts)} + ${rupees(salaries)} = ${rupees(fixed)}` },
        { title: 'Commission', text: `${rupees(sales - agents)} × ${own}% + ${rupees(agents)} × ${agent}% = ${rupees(((sales - agents) * own + agents * agent) / 100)}` },
        { title: 'Carriage', text: `${rupees(sales)} × ${carriage}% = ${rupees((sales * carriage) / 100)}` },
      ],
      explanation: `Fixed costs, the two commissions and carriage come to ${rupees(answer)}.`,
      answer,
      errors: [
        err(cost(sales, agents, sales), 'Paid the sales staff commission on the agents’ sales too.', 'Their commission is on the other sales only.', true),
        err(cost(sales - agents, sales, sales), 'Paid the agents commission on all sales.', 'Agents earn it on their own sales only.'),
        err(cost(sales - agents, agents, sales - agents), 'Left the agents’ sales out of the carriage.', 'Carriage is paid on all goods sent out.'),
        err(cost(sales - agents, agents, sales) - fixed, 'Left out the fixed costs.', 'Advertising and office salaries are selling costs too.'),
        err(cost(sales - agents, 0, sales), 'Left out the commission of agents.', 'It is a selling cost like the other commission.'),
      ],
    };
  },
  check(q) {
    const [sales = NaN, agents = NaN] = amounts(q);
    const own = val(q, 'Commission of the firm’s own sales staff');
    return val(q, 'Advertising') + val(q, 'Salaries of the sales office') + (sales * (own + val(q, 'Carriage on goods sent out')) + agents * (val(q, 'Commission of agents') - own)) / 100;
  },
});

export const functionalTemplates: Template[] = [salesValue, salesTarget, monthsPlan, withRejects, usageWithWaste, purchaseValue, onOrder, workers, machines, productionCost, sellingCosts].map(twoMarks);
