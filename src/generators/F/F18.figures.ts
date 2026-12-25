/**
 * F18 figure templates: cash at the start, yearly cash after tax, cash at the end, depreciation on a block, and the
 * extra flows of a replacement. Each `check` works the figure again from the printed question.
 */
import { annuityFactor, flowAfterTax, pvFactor, saleAfterTax, straightLine } from '@/engine/finance/investment';
import type { Template } from '../api';
import {
  FACTORS_GIVEN, RUPEES, YEAR_END, amounts, computedTextTemplate, err, factorText, figureTemplate, grab, npvVerdict, percents, pickCompany, rupees,
  money, signedErrors, signedRupees, twoMarks, val,
} from './finance.shared';

const TAX = [25, 30, 35, 40] as const;
const RATES = [10, 12, 14, 15, 16] as const;
const pctOf = (x: number, p: number) => (x * p) / 100;
const whole = (...xs: number[]) => xs.every((x) => Math.abs(x - Math.round(x)) < 1e-6);
const PROFIT_ELSEWHERE = 'The company has enough other profit for every tax saving to be used in the same year.';
const ONLY_ASSET = 'For tax, the machine is the only asset in its block. A loss can be set against other gains taxed at the same rate.';
/** For a machine written off by equal amounts: a block that ends would lose the charge of its last year, so the question has to allow it. */
const LAST_CHARGE = 'Tax looks at this machine by itself, and allows the charge for the year of the sale too. A loss can be set against other gains taxed at the same rate.';

// ---------------------------------------------------------------- c4: cash at the start

const outlayAtStart = figureTemplate({
  id: 'F18.outlay-at-the-start',
  conceptId: 'c4',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const price = rng.step(600_000, 1_800_000, 20_000);
    const carriage = rng.step(15_000, 45_000, 5000);
    const fixing = rng.step(50_000, 95_000, 5000);
    const wc = rng.step(100_000, 260_000, 10_000);
    const survey = rng.step(20_000, 48_000, 4000);
    const interest = rng.step(50_000, 120_000, 5000);
    if (new Set([survey, carriage, fixing, interest]).size < 4) return null;
    const answer = price + carriage + fixing + wc;
    return {
      text: `${pickCompany(rng)} is about to decide on a new production line. The table shows what its file says. What is the cash outlay at the start of the project?`,
      tables: [money([['Price of the machinery', price], ['Freight to the factory', carriage], ['Installation', fixing], ['Extra stock and debtors, needed at once', wc], ['Market survey, paid for last month', survey], ['Interest of the first year on a loan for the project', interest]], ['Item', 'Amount (₹)'])],
      conventions: ['Ignore tax.'],
      hints: ['Which of these will be paid only if the project goes ahead?'],
      working: [
        { title: 'Machinery ready for use', text: `${rupees(price)} + ${rupees(carriage)} + ${rupees(fixing)} = ${rupees(price + carriage + fixing)}` },
        { title: 'Working capital', text: `Add ${rupees(wc)}.` },
        { title: 'Outlay', text: `${rupees(answer)}. The survey and the interest are left out.` },
      ],
      explanation: 'The outlay is all the cash that the project needs to get going. The survey is paid for already, so it is a sunk cost. The interest is covered by the discount rate.',
      answer,
      errors: [
        err(answer + survey, 'Added the cost of the survey.', 'It has been paid whether the project goes ahead or not.', true),
        err(answer - wc, 'Left out the working capital.', 'Money tied up in stock and debtors has to be found at the start too.'),
        err(answer - carriage - fixing, 'Left out the freight and the installation.', 'The machinery earns nothing until it is in place.'),
        err(answer + interest, 'Added the interest on the loan.', 'Interest is not a part of the outlay. The discount rate charges for the use of the money.'),
        err(answer + survey - carriage, 'Took the survey for a part of the cost and left out the freight.', 'Freight is still to be paid. The survey is not.'),
      ],
    };
  },
  check: (q) => val(q, 'Price of the machinery') + val(q, 'Freight to the factory') + val(q, 'Installation') + val(q, 'Extra stock and debtors, needed at once'),
});

const replacementOutlay = figureTemplate({
  id: 'F18.outlay-for-a-replacement',
  conceptId: 'c8',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const price = rng.step(900_000, 2_400_000, 50_000);
    const fixing = rng.step(40_000, 120_000, 10_000);
    const sale = rng.step(150_000, 400_000, 10_000);
    const less = rng.pick([1, -1]) * rng.step(40_000, 120_000, 20_000);
    const book = sale + less;
    const tax = rng.pick(TAX);
    const wc = rng.step(30_000, 90_000, 10_000);
    const answer = price + fixing - sale - wc;
    if (!whole(pctOf(less, tax))) return null;
    return {
      text: `${pickCompany(rng)} wants to replace a machine. The new one costs ${rupees(price)}, and ${rupees(fixing)} more to install. The old one can be sold for ${rupees(sale)}. In the books, ${rupees(book)} of its cost is not written off yet. The new machine needs less stock of spares, which frees ${rupees(wc)}. The tax rate is ${tax}%. What is the net outlay at the start?`,
      conventions: ['For tax, both machines belong to one block, which holds other machines as well.'],
      hints: ['Does the sale of one machine empty the block?', 'Is freed working capital a payment or a receipt?'],
      working: [
        { title: 'New machine in place', text: `${rupees(price)} + ${rupees(fixing)} = ${rupees(price + fixing)}` },
        { title: 'Less: sale of the old one', text: `${rupees(sale)}. The block goes on, so there is no gain or loss to tax now.` },
        { title: 'Less: working capital freed', text: rupees(wc) },
        { title: 'Net outlay', text: rupees(answer) },
      ],
      explanation: 'The sale price comes off the value of the block. That lowers later depreciation, but it causes no tax on the day of the sale.',
      answer,
      errors: [
        err(answer - pctOf(less, tax), less > 0 ? 'Counted a tax saving on a loss.' : 'Counted tax on a gain.', 'The block still holds other machines, so no gain or loss arises on the sale.', true),
        err(price + fixing - book - wc, 'Took off the value in the books in place of the sale price.', 'Cash comes from the buyer. The value in the books is not cash.'),
        err(answer + 2 * wc, 'Added the working capital that is freed.', 'Less stock means that cash is set free.'),
        err(answer + wc, 'Left out the working capital that is freed.', 'The cash set free helps to pay for the new machine.'),
        err(answer - fixing, 'Left out the installation.', 'The new machine cannot work until it is installed.'),
      ],
    };
  },
  check: (q) => {
    const [price, fixing, sale, , wc] = amounts(q) as [number, number, number, number, number];
    return price + fixing - (sale + wc);
  },
});

const outlayWithTax = figureTemplate({
  id: 'F18.outlay-when-tax-sees-one-machine',
  conceptId: 'c8',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const life = rng.pick([8, 10]);
    const used = rng.pick([3, 4, 5]);
    const yearly = rng.step(40_000, 90_000, 10_000);
    const book = yearly * (life - used);
    const gap = rng.pick([1, -1]) * rng.step(30_000, 120_000, 10_000);
    const sale = book + gap;
    const price = rng.step(900_000, 2_000_000, 50_000);
    const wc = rng.step(20_000, 80_000, 10_000);
    const tax = rng.pick(TAX);
    const due = pctOf(gap, tax);
    if (sale < 80_000 || sale > 0.5 * price || !whole(due)) return null;
    const answer = price + wc - sale + due;
    return {
      text: `${pickCompany(rng)} bought a machine ${used} years ago for ${rupees(yearly * life)}. For tax, it is written off to nil by equal amounts over ${life} years. It can be sold today for ${rupees(sale)}. A new machine would cost ${rupees(price)} in place, and it needs ${rupees(wc)} more working capital. The tax rate on gains and losses is ${tax}%. What is the net outlay of the replacement?`,
      conventions: ['Tax looks at each machine by itself, and not at a block that goes on. A loss can be set against other gains taxed at the same rate.', 'The tax on the sale counts as cash of today.'],
      hints: ['What is the old machine’s value for tax today?', 'Does its sale cause tax, or save it?'],
      working: [
        { title: 'Value for tax of the old one', text: `${rupees(yearly * life)} × ${life - used}/${life} = ${rupees(book)}` },
        { title: gap > 0 ? 'Tax on the gain' : 'Tax saved by the loss', text: `${tax}% of ${rupees(Math.abs(gap))} = ${rupees(Math.abs(due))}` },
        { title: 'Cash from the old one', text: `${rupees(sale)} ${gap > 0 ? '−' : '+'} ${rupees(Math.abs(due))} = ${rupees(sale - due)}` },
        { title: 'Net outlay', text: `${rupees(price)} + ${rupees(wc)} − ${rupees(sale - due)} = ${rupees(answer)}` },
      ],
      explanation: gap > 0 ? 'The old machine brings in its price less the tax on the gain. In a block that goes on, there would be no such tax today.' : 'The old machine brings in its price and a tax saving on the loss. In a block that goes on, there would be no such saving today.',
      answer,
      errors: [
        err(answer - due, 'Left out the tax on the sale.', `The price differs from the value for tax of ${rupees(book)}, so tax changes.`, true),
        err(answer - 2 * due, gap > 0 ? 'Took the tax on the gain for a saving.' : 'Took the tax saved for a payment.', gap > 0 ? 'A gain costs tax, so the outlay goes up.' : 'A loss saves tax, so the outlay goes down.'),
        err(price + wc - book, 'Took off the value for tax in place of the price.', 'Cash comes from the buyer. The value for tax only decides the tax.'),
        err(answer - wc, 'Left out the working capital.', 'The extra stock has to be paid for at the start as well.'),
        err(price + wc - sale + pctOf(sale, tax), 'Taxed the whole price of the old machine.', 'Only the difference from its value for tax is a gain or a loss.'),
      ],
    };
  },
  check: (q) => {
    const [cost, sale, price, wc] = amounts(q) as [number, number, number, number];
    const [used, life] = [grab(q, /machine (\d+) years ago/), grab(q, /over (\d+) years/)];
    return price + wc - saleAfterTax(sale, cost - used * straightLine(cost, 0, life), percents(q)[0] as number);
  },
});

// ---------------------------------------------------------------- c5: yearly cash after tax

const yearlyFlow = figureTemplate({
  id: 'F18.yearly-cash-after-tax',
  conceptId: 'c5',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const sales = rng.step(700_000, 1_600_000, 20_000);
    const costs = Math.round((sales * rng.pick([0.5, 0.55, 0.6, 0.65])) / 10_000) * 10_000;
    const dep = rng.step(80_000, 200_000, 10_000);
    const tax = rng.pick(TAX);
    const cash = sales - costs;
    if (cash - dep < 60_000) return null;
    const answer = flowAfterTax(cash, dep, tax);
    return {
      text: `A project of ${pickCompany(rng)} will bring in sales of ${rupees(sales)} a year. Its running costs, all paid in cash, are ${rupees(costs)} a year. Depreciation, which tax allows, is ${rupees(dep)} a year. The tax rate is ${tax}%. What is the yearly cash flow after tax?`,
      conventions: ['Sales are for cash. Tax is paid in the same year.'],
      hints: ['Find the profit on which tax is charged.', 'Then ask which of the costs was not a payment.'],
      working: [
        { title: 'Profit before tax', text: `${rupees(sales)} − ${rupees(costs)} − ${rupees(dep)} = ${rupees(cash - dep)}` },
        { title: 'Tax', text: `${tax}% of it = ${rupees(pctOf(cash - dep, tax))}` },
        { title: 'Cash flow', text: `${rupees(sales)} − ${rupees(costs)} − ${rupees(pctOf(cash - dep, tax))} = ${rupees(answer)}` },
      ],
      explanation: 'Depreciation lowers the tax, but it is not a payment. So the cash flow is the profit after tax with the depreciation added back.',
      answer,
      errors: [
        err(cash - dep - pctOf(cash - dep, tax), 'Stopped at the profit after tax.', 'Depreciation was taken off to find the tax, but no cash was paid for it.', true),
        err(cash - pctOf(cash, tax), 'Charged tax on the cash profit.', 'Tax is charged after depreciation has been taken off.'),
        err(cash - pctOf(cash, tax) + dep, 'Left depreciation out of the tax sum, and then added it back.', 'What was never taken off cannot be added back.'),
        err(cash, 'Left out the tax.', 'Tax is a payment that the project causes.'),
        err(pctOf(cash - dep, tax) + dep, 'Added the depreciation to the tax.', 'It is the profit after tax that is kept, and not the tax.'),
      ],
    };
  },
  check: (q) => {
    const [sales, costs, dep] = amounts(q) as [number, number, number];
    return (sales - costs) * (1 - grab(q, /rate is (\d+)%/) / 100) + (dep * grab(q, /rate is (\d+)%/)) / 100;
  },
});

const fromNetProfit = figureTemplate({
  id: 'F18.cash-from-net-profit',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const tax = rng.pick(TAX);
    const interest = rng.step(20_000, 80_000, 4000);
    const dep = rng.step(60_000, 180_000, 10_000);
    const taxable = rng.step(100_000, 400_000, 20_000);
    const net = taxable - pctOf(taxable, tax);
    const back = interest - pctOf(interest, tax);
    const answer = net + dep + back;
    if (!whole(net, back)) return null;
    return {
      text: `The books of ${pickCompany(rng)} show that a project earns a net profit of ${rupees(net)} a year. That is after depreciation of ${rupees(dep)}, interest of ${rupees(interest)} on the project’s loan, and tax at ${tax}%. The project will be judged at the company’s cost of capital. What yearly cash flow should be used?`,
      conventions: ['Depreciation in the books is the same as for tax. All else is in cash.'],
      hints: ['Two costs in the books should not weigh on the project’s cash.', 'How much did the interest really cost after its tax saving?'],
      working: [
        { title: 'Interest after tax', text: `${rupees(interest)} − ${tax}% of it = ${rupees(back)}` },
        { title: 'Cash flow', text: `${rupees(net)} + ${rupees(dep)} + ${rupees(back)} = ${rupees(answer)}` },
      ],
      explanation: 'Depreciation is no payment. Interest is covered by the discount rate, so its cost after tax is added back.',
      answer,
      errors: [
        err(net + dep, 'Did not add the interest back.', 'The cost of capital already charges for the loan.', true),
        err(net + dep + interest, 'Added back the whole of the interest.', 'Interest had saved some tax. Only its cost after tax lowered the profit.'),
        err(net + dep + pctOf(interest, tax), 'Added back the tax saved on the interest.', 'What lowered the profit is the interest less that saving.'),
        err(net + back, 'Did not add the depreciation back.', 'No cash is paid for depreciation.'),
        err(net + dep - back, 'Took the interest off once more.', 'It has already been taken off to reach the net profit.'),
      ],
    };
  },
  check: (q) => {
    const [net, dep, interest] = amounts(q) as [number, number, number];
    const t = (percents(q)[0] as number) / 100;
    // Rebuild the profit before interest and tax, then tax it as if there were no loan.
    const operating = net / (1 - t) + interest;
    return operating * (1 - t) + dep;
  },
});

const shieldToday = figureTemplate({
  id: 'F18.tax-saved-in-todays-money',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const years = rng.int(4, 6);
    const dep = rng.step(80_000, 240_000, 5000);
    const scrap = rng.step(50_000, 150_000, 10_000);
    const cost = dep * years + scrap;
    const tax = rng.pick(TAX);
    const rate = rng.pick(RATES);
    const [a, f] = [annuityFactor(rate, years, 3), pvFactor(rate, years, 3)];
    const saved = pctOf(dep, tax);
    const answer = saved * a;
    if (!whole(answer)) return null;
    return {
      text: `${pickCompany(rng)} buys a machine for ${rupees(cost)}. For tax, it is written off by equal amounts over ${years} years, down to ${rupees(scrap)}. The tax rate is ${tax}% and the discount rate is ${rate}%. At ${rate}%, the annuity factor for ${years} years is ${factorText(a)}, and the factor for year ${years} alone is ${factorText(f)}. What is the tax saved by the depreciation worth today?`,
      conventions: [YEAR_END, FACTORS_GIVEN, PROFIT_ELSEWHERE],
      hints: ['Find one year’s depreciation first.', 'The saving is the tax on that amount, and it comes every year.'],
      working: [
        { title: 'Depreciation', text: `(${rupees(cost)} − ${rupees(scrap)}) ÷ ${years} = ${rupees(dep)} a year` },
        { title: 'Tax saved', text: `${tax}% of ${rupees(dep)} = ${rupees(saved)} a year` },
        { title: 'Value today', text: `${rupees(saved)} × ${factorText(a)} = ${rupees(answer)}` },
      ],
      explanation: 'Depreciation is not a payment, but each rupee of it keeps some tax in the company. This is the tax shield.',
      answer,
      errors: [
        err(Math.round(pctOf(cost / years, tax) * a), 'Wrote off the whole cost.', `Only the cost less ${rupees(scrap)} is written off.`, true),
        err(Math.round((dep - saved) * a), 'Took what is left after tax.', 'The gain from depreciation is the tax itself, which is not paid.'),
        err(Math.round(saved * years * f), 'Used the factor of the last year for all the savings.', 'A saving comes in every year, and most of them come sooner.'),
        err(saved * years, 'Did not discount the savings.', 'The savings come over several years, so they are worth less today.'),
        err(Math.round(pctOf(dep - scrap / years, tax) * a), 'Took the end value off twice.', 'It is taken off the cost once.'),
      ],
    };
  },
  check: (q) => {
    const [cost, scrap] = amounts(q) as [number, number];
    const n = grab(q, /over (\d+) years/);
    return (((cost - scrap) / n) * grab(q, /tax rate is (\d+)%/) * grab(q, /years is (\d\.\d+)/)) / 100;
  },
});

const sideEffects = figureTemplate({
  id: 'F18.yearly-cash-with-side-effects',
  conceptId: 'c3',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const units = rng.step(4000, 9000, 500);
    const each = rng.step(60, 140, 5);
    const lostUnits = rng.step(500, 1500, 100);
    const lostEach = rng.step(40, 90, 5);
    const rent = rng.step(40_000, 90_000, 5000);
    const share = rng.step(50_000, 95_000, 5000);
    const dep = rng.step(60_000, 140_000, 10_000);
    const tax = rng.pick(TAX);
    const [gain, lost] = [units * each, lostUnits * lostEach];
    const cash = gain - lost - rent;
    const answer = flowAfterTax(cash, dep, tax);
    if (rent === share || cash - share - dep < 40_000 || !whole(answer, pctOf(lost, tax), pctOf(share, tax))) return null;
    const kept = (x: number) => x - pctOf(x, tax);
    return {
      text: `A new drink of ${pickCompany(rng)} should sell ${units.toLocaleString('en-IN')} cases a year, with a contribution of ${rupees(each)} a case. It would cost the company sales of ${lostUnits.toLocaleString('en-IN')} cases of an older drink, with a contribution of ${rupees(lostEach)} a case. It would use a hall that now earns rent of ${rupees(rent)} a year. The accounts would charge it with ${rupees(share)} a year of existing head-office costs. Depreciation for tax is ${rupees(dep)} a year, and the tax rate is ${tax}%. What yearly cash flow after tax belongs to the project?`,
      conventions: ['Rent is taxed at the same rate. Tax is paid in the same year.'],
      hints: ['Compare the company with the new drink and without it.', 'Depreciation counts only in the tax sum.'],
      working: [
        { title: 'Contribution, net of lost sales', text: `${rupees(gain)} − ${rupees(lost)} = ${rupees(gain - lost)}` },
        { title: 'Less: rent given up', text: `${rupees(gain - lost)} − ${rupees(rent)} = ${rupees(cash)}. Head-office costs do not change, so they are left out.` },
        { title: 'Tax', text: `${tax}% of (${rupees(cash)} − ${rupees(dep)}) = ${rupees(pctOf(cash - dep, tax))}` },
        { title: 'Cash flow', text: `${rupees(cash)} − ${rupees(pctOf(cash - dep, tax))} = ${rupees(answer)}` },
      ],
      explanation: 'Lost sales and lost rent are caused by the project. The share of head-office costs is not.',
      answer,
      errors: [
        err(answer - kept(share), 'Charged the project with a share of head-office costs.', 'Those costs are the same with or without the new drink.', true),
        err(answer + kept(lost), 'Left out the lost sales of the older drink.', 'The new drink causes that loss, so it has to bear it.'),
        err(answer + kept(rent), 'Left out the rent of the hall.', 'The company gives up the rent when it uses the hall itself.'),
        err(answer - dep, 'Did not add the depreciation back.', 'It is taken off only to find the tax.'),
        err(answer + kept(rent) + kept(lost), 'Looked at the new drink alone.', 'The flows of a project are the changes in the cash of the whole company.'),
      ],
    };
  },
  check: (q) => {
    const [each, lostEach, rent, , dep] = amounts(q) as [number, number, number, number, number];
    const t = (percents(q)[0] as number) / 100;
    const before = grab(q, /sell ([\d,]+) cases/) * each - grab(q, /sales of ([\d,]+) cases/) * lostEach - rent;
    return (before - dep) * (1 - t) + dep;
  },
});

// ---------------------------------------------------------------- c6: cash at the end

const saleOfOne = figureTemplate({
  id: 'F18.sale-after-tax',
  conceptId: 'c6',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const price = rng.step(100_000, 400_000, 10_000);
    const gap = rng.pick([1, -1]) * rng.step(20_000, 80_000, 4000);
    const book = price - gap;
    const tax = rng.pick(TAX);
    const answer = saleAfterTax(price, book, tax);
    return {
      text: `At the end of a project, ${pickCompany(rng)} sells the machine for ${rupees(price)}. Its value for tax is ${rupees(book)} on that day. The tax rate on gains and losses is ${tax}%. How much cash does the sale leave after tax?`,
      conventions: [ONLY_ASSET],
      hints: ['Compare the price with the value for tax.', 'A gain costs tax, and a loss saves tax.'],
      working: [
        { title: gap > 0 ? 'Gain' : 'Loss', text: `${rupees(Math.max(price, book))} − ${rupees(Math.min(price, book))} = ${rupees(Math.abs(gap))}` },
        { title: gap > 0 ? 'Tax on it' : 'Tax saved by it', text: `${tax}% of ${rupees(Math.abs(gap))} = ${rupees(pctOf(Math.abs(gap), tax))}` },
        { title: 'Cash kept', text: `${rupees(price)} ${gap > 0 ? '−' : '+'} ${rupees(pctOf(Math.abs(gap), tax))} = ${rupees(answer)}` },
      ],
      explanation: gap > 0 ? 'Only the gain over the value for tax is taxed, and not the whole price.' : 'The loss lowers the company’s tax, so the sale is worth more than its price.',
      answer,
      errors: [
        err(price + pctOf(gap, tax), gap > 0 ? 'Added the tax on the gain.' : 'Took off the tax saved by the loss.', gap > 0 ? 'Tax on a gain has to be paid.' : 'A loss lowers the tax bill, so the saving is added.', true),
        err(price - pctOf(price, tax), 'Taxed the whole price.', gap > 0 ? `Of the price, ${rupees(book)} only gives back value that has not been written off yet.` : 'The price does not even give back the value that is not written off yet, so no part of it is a gain.'),
        err(price, 'Left out the tax.', 'The price differs from the value for tax, so tax changes.'),
        err(book, 'Took the value for tax as the cash.', 'Cash comes from the buyer, at the price agreed.'),
        err(book + pctOf(gap, tax), gap > 0 ? 'Added the tax to the value for tax.' : 'Took the tax saved off the value for tax.', 'Start from the price that the buyer pays.'),
      ],
    };
  },
  check: (q) => {
    const [price, book] = amounts(q) as [number, number];
    const t = (percents(q)[0] as number) / 100;
    return price * (1 - t) + book * t;
  },
});

const endFlow = figureTemplate({
  id: 'F18.cash-of-the-last-day',
  conceptId: 'c6',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const life = rng.pick([8, 10]);
    const used = rng.pick([5, 6]);
    const yearly = rng.step(60_000, 150_000, 10_000);
    const cost = yearly * life;
    const book = cost - yearly * used;
    const gap = rng.pick([1, -1]) * rng.step(20_000, 100_000, 10_000);
    const price = book + gap;
    const tax = rng.pick(TAX);
    const wc = rng.step(50_000, 200_000, 10_000);
    const fixed = pctOf(gap, tax);
    const answer = price - fixed + wc;
    if (price < 60_000 || price === wc || !whole(fixed)) return null;
    return {
      text: `${pickCompany(rng)} bought a machine for ${rupees(cost)} and put ${rupees(wc)} into working capital. For tax, the machine is written off to nil by equal amounts over ${life} years. The project is stopped at the end of year ${used}, and the machine is sold for ${rupees(price)}. The working capital is recovered in full. The tax rate is ${tax}%. How much cash do the sale and the release bring in, after tax?`,
      conventions: [LAST_CHARGE, 'Leave out the ordinary flows of that year.'],
      hints: [`How much of the cost is left after ${used} of ${life} years?`, 'Working capital that comes back is not income.'],
      working: [
        { title: 'Value for tax', text: `${rupees(cost)} × ${life - used}/${life} = ${rupees(book)}` },
        { title: gap > 0 ? 'Tax on the gain' : 'Tax saved by the loss', text: `${tax}% of ${rupees(Math.abs(gap))} = ${rupees(Math.abs(fixed))}` },
        { title: 'Cash at the end', text: `${rupees(price)} ${gap > 0 ? '−' : '+'} ${rupees(Math.abs(fixed))} + ${rupees(wc)} = ${rupees(answer)}` },
      ],
      explanation: `The sale brings ${rupees(price - fixed)} after tax, and the working capital comes back untaxed.`,
      answer,
      errors: [
        err(answer + 2 * fixed, gap > 0 ? 'Added the tax on the gain.' : 'Took off the tax saved by the loss.', gap > 0 ? 'The price is above the value for tax, so tax has to be paid.' : 'The price is below the value for tax, so tax is saved.', true),
        err(price - pctOf(price, tax) + wc, 'Taxed the whole price.', `Tax takes the value of ${rupees(book)} off the price first.`),
        err(price - fixed + wc - pctOf(wc, tax), 'Taxed the working capital as well.', 'It is the company’s own money coming back.'),
        err(price - fixed, 'Left out the working capital.', 'Stock and debtors turn back into cash when the project ends.'),
        err(answer + fixed, 'Left out the tax on the sale.', 'The price differs from the value for tax.'),
      ],
    };
  },
  check: (q) => {
    const [cost, wc, price] = amounts(q) as [number, number, number];
    const left = (cost * (grab(q, /over (\d+) years/) - grab(q, /end of year (\d+)/))) / grab(q, /over (\d+) years/);
    return saleAfterTax(price, left, percents(q)[0] as number) + wc;
  },
});

const costOfWorkingCapital = figureTemplate({
  id: 'F18.cost-of-working-capital',
  conceptId: 'c4',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const rate = rng.pick(RATES);
    const years = rng.pick([4, 5, 6]);
    const [f1, fb, fn] = [pvFactor(rate, 1, 3), pvFactor(rate, years - 1, 3), pvFactor(rate, years, 3)];
    const start = rng.step(200_000, 500_000, 20_000);
    const more = rng.step(50_000, 150_000, 10_000);
    const answer = start + more * f1 - (start + more) * fn;
    return {
      text: `A project of ${pickCompany(rng)} needs working capital of ${rupees(start)} at the start and ${rupees(more)} more at the end of year 1. All of it is recovered at the end of year ${years}. At ${rate}%, the factor is ${factorText(f1)} for year 1, ${factorText(fb)} for year ${years - 1} and ${factorText(fn)} for year ${years}. By how much does the working capital lower the net present value of the project?`,
      conventions: [FACTORS_GIVEN, 'Ignore tax.'],
      hints: ['Two sums go out and one comes back. Bring each to today.'],
      working: [
        { title: 'Paid in', text: `${rupees(start)} + ${rupees(more)} × ${factorText(f1)} = ${rupees(start + more * f1)}` },
        { title: 'Recovered', text: `${rupees(start + more)} × ${factorText(fn)} = ${rupees((start + more) * fn)}` },
        { title: 'Cost to the project', text: `${rupees(start + more * f1)} − ${rupees((start + more) * fn)} = ${rupees(answer)}` },
      ],
      explanation: 'Every rupee comes back, but years later. The cost of working capital is the time for which the money is tied up.',
      answer,
      errors: [
        err(start * (1 - fn) + more * f1, 'Released only the first sum.', `By the end, ${rupees(start + more)} is tied up, and all of it comes back.`, true),
        err(start + more * f1 - (start + more) * fb, 'Released it one year early.', `The money stays in the project until the end of year ${years}.`),
        err(start * (1 - fn), 'Left out the second sum.', 'That money, too, is tied up until the end.'),
        err((start + more) * (1 - fn), 'Took both sums as paid at the start.', 'The second sum is paid a year later, so it is worth less today.'),
        err(start + more * f1, 'Left out the recovery.', 'The money comes back when the project ends.'),
      ].map((e) => ({ ...e, value: Math.round(e.value) })),
    };
  },
  check: (q) => {
    const [start, more] = amounts(q) as [number, number];
    const last = grab(q, /and (0\.\d+) for year/);
    return start * (1 - last) + more * (grab(q, /factor is (0\.\d+)/) - last);
  },
});

// ---------------------------------------------------------------- c7: a block of assets

const shieldOfYear = figureTemplate({
  id: 'F18.tax-saved-on-falling-value',
  conceptId: 'c7',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const cost = rng.step(500_000, 2_000_000, 50_000);
    const rate = rng.pick([15, 20, 25, 30, 40]);
    const tax = rng.pick(TAX);
    const year = rng.pick([2, 3]);
    const charge = (k: number) => pctOf(cost * (1 - rate / 100) ** (k - 1), rate);
    const answer = pctOf(charge(year), tax);
    if (!whole(answer, charge(year), charge(year + 1))) return null;
    const lines = Array.from({ length: year - 1 }, (_, i) => ({ title: `Year ${i + 1}`, text: `${rate}% of ${rupees(cost * (1 - rate / 100) ** i)} = ${rupees(charge(i + 1))}, which leaves ${rupees(cost * (1 - rate / 100) ** (i + 1))}` }));
    return {
      text: `${pickCompany(rng)} buys a machine for ${rupees(cost)} at the start of a tax year and uses it from then on. For tax, depreciation is ${rate}% a year on the written-down value. The tax rate is ${tax}%. How much tax does this machine’s depreciation save in year ${year}?`,
      conventions: [PROFIT_ELSEWHERE],
      hints: ['Each year’s charge is worked out on what the earlier years have left.'],
      working: [
        ...lines,
        { title: `Year ${year}`, text: `${rate}% of ${rupees(cost * (1 - rate / 100) ** (year - 1))} = ${rupees(charge(year))}` },
        { title: 'Tax saved', text: `${tax}% of ${rupees(charge(year))} = ${rupees(answer)}` },
      ],
      explanation: 'On this method the charge falls each year, and the tax saved falls with it.',
      answer,
      errors: [
        err(pctOf(charge(1), tax), 'Took the rate on the full cost.', `By year ${year}, part of the cost has been written off.`, true),
        err(pctOf(charge(year + 1), tax), 'Went one year too far.', `Year ${year} is worked out on the value at its start.`),
        err(charge(year), 'Stopped at the depreciation.', 'What the company saves is the tax on that amount.'),
        err(pctOf(pctOf(cost * (1 - (rate * year) / 100), rate), tax), 'Took off the same charge every year.', 'The charge itself falls, as it is worked out on a falling value.'),
        err(pctOf(charge(year), 100 - tax), 'Took the part that is left after tax.', 'The saving is the tax that is not paid.'),
      ].filter((e) => e.value > 0 && whole(e.value)),
    };
  },
  check: (q) => {
    const [d, t] = percents(q) as [number, number];
    let value = amounts(q)[0] as number;
    let charge = 0;
    for (let i = 0; i < grab(q, /save in year (\d)/); i += 1) {
      charge = (value * d) / 100;
      value -= charge;
    }
    return (charge * t) / 100;
  },
});

const blockOfYear = figureTemplate({
  id: 'F18.depreciation-on-a-block',
  conceptId: 'c7',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const open = rng.step(1_500_000, 4_000_000, 100_000);
    const sale = rng.step(200_000, 600_000, 20_000);
    const bought = rng.step(400_000, 1_200_000, 40_000);
    const rate = rng.pick([15, 20, 30, 40]);
    const days = rng.int(60, 160);
    const answer = pctOf(open - sale, rate) + pctOf(bought, rate / 2);
    if (sale === bought) return null;
    return {
      text: `A block of machines of ${pickCompany(rng)} has a written-down value of ${rupees(open)} at the start of the tax year. One of the machines is sold in the year for ${rupees(sale)}. A new machine is bought for ${rupees(bought)} and is used for ${days} days of the year. The rate of depreciation for the block is ${rate}%. How much depreciation does tax allow for the year?`,
      conventions: ['Income tax rules of India, as in December 2026. Many machines remain in the block. Ignore additional depreciation.'],
      hints: ['The sale price leaves the block.', 'An asset used for less than 180 days in its first year gets half the rate.'],
      working: [
        { title: 'Older machines', text: `${rate}% of (${rupees(open)} − ${rupees(sale)}) = ${rupees(pctOf(open - sale, rate))}` },
        { title: 'New machine', text: `Half the rate, ${rate / 2}%, on ${rupees(bought)} = ${rupees(pctOf(bought, rate / 2))}` },
        { title: 'Depreciation', text: rupees(answer) },
      ],
      explanation: 'The block is treated as one asset: purchases go in, sale prices come out. Only the new machine gets half the rate.',
      answer,
      errors: [
        err(pctOf(open - sale + bought, rate), 'Gave the new machine the full rate.', `It was used for ${days} days, which is less than 180.`, true),
        err(answer + pctOf(sale, rate), 'Did not take the sale out of the block.', 'The sale price lowers the value on which depreciation is worked out.'),
        err(pctOf(open - sale + bought, rate / 2), 'Used half the rate for the whole block.', 'Only the machine bought late in the year is held to half.'),
        err(pctOf(open - sale, rate), 'Gave the new machine no depreciation.', 'It gets half the normal rate for the first year.'),
        err(pctOf(open, rate) + pctOf(bought - sale, rate / 2), 'Took the sale off the new machine.', 'The machine sold was one of the older ones, which carry the full rate.'),
      ],
    };
  },
  check: (q) => {
    const [open, sale, bought] = amounts(q) as [number, number, number];
    const d = (percents(q)[0] as number) / 100;
    const all = (open - sale + bought) * d;
    return grab(q, /for (\d+) days/) < 180 ? all - (bought * d) / 2 : all;
  },
});

const emptyBlock = figureTemplate({
  id: 'F18.sale-that-empties-the-block',
  conceptId: 'c7',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const cost = rng.step(600_000, 2_000_000, 50_000);
    const rate = rng.pick([15, 20, 25, 30, 40]);
    const tax = rng.pick(TAX);
    const value = (k: number) => cost * (1 - rate / 100) ** k;
    const [book, early] = [value(2), value(3)];
    const price = Math.round((book * rng.pick([0.35, 0.45, 0.55, 1.15, 1.25])) / 10_000) * 10_000;
    const answer = saleAfterTax(price, book, tax);
    if (!whole(book, early, answer, saleAfterTax(price, early, tax)) || Math.abs(price - book) < 20_000 || Math.abs(price - early) < 10_000) return null;
    const gain = price > book;
    return {
      text: `${pickCompany(rng)} buys a machine for ${rupees(cost)} at the start of year 1. For tax, it is the only asset in its block, and depreciation is ${rate}% a year on the written-down value. At the end of year 3 the machine is sold for ${rupees(price)}, and nothing else is bought. The tax rate, on profit and on gains, is ${tax}%. How much cash does the company have from the sale, after the tax that it causes?`,
      conventions: ['Income tax rules of India, as in December 2026. A loss can be set against other gains of the same year.'],
      hints: ['Is depreciation allowed for the year in which the block becomes empty?'],
      working: [
        { title: 'Value of the block', text: `After two years of depreciation: ${rupees(cost)} → ${rupees(value(1))} → ${rupees(book)}. For year 3 none is allowed, as the block is empty at its end.` },
        { title: gain ? 'Gain' : 'Loss', text: `${rupees(Math.max(price, book))} − ${rupees(Math.min(price, book))} = ${rupees(Math.abs(price - book))}` },
        { title: gain ? 'Tax on the gain' : 'Tax saved by the loss', text: `${tax}% of it = ${rupees(pctOf(Math.abs(price - book), tax))}` },
        { title: 'Cash', text: `${rupees(price)} ${gain ? '−' : '+'} ${rupees(pctOf(Math.abs(price - book), tax))} = ${rupees(answer)}` },
      ],
      explanation: `The block ends in year 3 with ${rupees(book)} not yet written off. The sale is measured against that value.`,
      answer,
      errors: [
        err(saleAfterTax(price, early, tax), 'Charged depreciation for the year of the sale.', 'No asset is left in the block at the end of year 3, so that year has no depreciation.', true),
        err(price + pctOf(price - book, tax), gain ? 'Added the tax on the gain.' : 'Took off the tax saved by the loss.', gain ? 'A gain costs tax.' : 'A loss saves tax.'),
        err(price, 'Took the price off the block and stopped there.', 'That is right only while other assets stay in the block.'),
        err(saleAfterTax(price, cost, tax), 'Measured the sale against the cost.', 'Two years of depreciation have already been allowed.'),
        err(price - pctOf(price, tax), 'Taxed the whole price.', 'The value not yet written off is taken from the price first.'),
      ].filter((e) => whole(e.value)),
    };
  },
  check: (q) => {
    const [cost, price] = amounts(q) as [number, number];
    const [d, t] = percents(q) as [number, number];
    const left = (((cost * (100 - d)) / 100) * (100 - d)) / 100;
    return price + ((left - price) * t) / 100;
  },
});

// ---------------------------------------------------------------- c8 and the whole project

const replacementYear = figureTemplate({
  id: 'F18.extra-cash-of-a-replacement',
  conceptId: 'c8',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const price = rng.step(1_000_000, 2_400_000, 50_000);
    const sale = rng.step(200_000, 500_000, 50_000);
    const rate = rng.pick([15, 20, 25]);
    const tax = rng.pick(TAX);
    const oldCost = rng.step(700_000, 1_100_000, 20_000);
    const saving = rng.step(200_000, 420_000, 20_000);
    const base = price - sale;
    const first = pctOf(base, rate);
    const second = pctOf(base - first, rate);
    const kept = saving - pctOf(saving, tax);
    const answer = kept + pctOf(second, tax);
    const full = pctOf(price - pctOf(price, rate), rate);
    if (!whole(first, second, answer, pctOf(full, tax), pctOf(first, tax))) return null;
    return {
      text: `${pickCompany(rng)} may replace an old machine at the start of a tax year. The new one costs ${rupees(price)}, and the old one can be sold for ${rupees(sale)}. Yearly running costs, in cash, would fall from ${rupees(oldCost)} to ${rupees(oldCost - saving)}. Both machines belong to a tax block with other machines, on which depreciation is ${rate}% a year on the written-down value. The tax rate is ${tax}%. What extra cash flow, after tax, does the replacement bring in year 2?`,
      conventions: [PROFIT_ELSEWHERE],
      hints: ['By how much does the block grow when the machines are exchanged?', 'Work out the extra depreciation of year 1 before that of year 2.'],
      working: [
        { title: 'Growth of the block', text: `${rupees(price)} − ${rupees(sale)} = ${rupees(base)}` },
        { title: 'Extra depreciation', text: `Year 1: ${rupees(first)}. Year 2: ${rate}% of ${rupees(base - first)} = ${rupees(second)}` },
        { title: 'Saving after tax', text: `${rupees(saving)} − ${tax}% of it = ${rupees(kept)}` },
        { title: 'Extra cash', text: `${rupees(kept)} + ${tax}% of ${rupees(second)} = ${rupees(answer)}` },
      ],
      explanation: 'Only what changes is counted: lower running costs, and the tax saved by the extra depreciation.',
      answer,
      errors: [
        err(kept + pctOf(full, tax), 'Took depreciation on the full cost of the new machine.', 'The sale price of the old machine has left the block, so only the increase counts.', true),
        err(kept + pctOf(first, tax), 'Used the extra depreciation of year 1.', 'By year 2, a part of the increase has been written off.'),
        err(kept, 'Left out the extra depreciation.', 'More depreciation means less tax.'),
        err(kept - pctOf(second, tax), 'Took off the tax on the extra depreciation.', 'Depreciation lowers tax, so the saving is added.'),
        err(saving, 'Took the saving before tax.', 'Lower costs mean a higher profit, and that is taxed.'),
        err(kept + second, 'Added the extra depreciation itself.', 'Only the tax on it is saved. The saving in costs is taxed in full here.'),
      ],
    };
  },
  check: (q) => {
    const [price, sale, was, now] = amounts(q) as [number, number, number, number];
    const [d, t] = (percents(q) as [number, number]).map((x) => x / 100) as [number, number];
    const extra = (price - sale) * (1 - d) * d;
    const profit = was - now - extra;
    return profit * (1 - t) + extra;
  },
});

const wholeProject = computedTextTemplate({
  id: 'F18.npv-of-a-whole-project',
  conceptId: 'c5',
  difficulty: 'complex',
  build(rng) {
    const years = rng.int(4, 6);
    const rate = rng.pick(RATES);
    const tax = rng.pick(TAX);
    const dep = rng.step(100_000, 240_000, 20_000);
    const scrap = rng.step(50_000, 150_000, 10_000);
    const cost = dep * years + scrap;
    const wc = rng.step(60_000, 160_000, 10_000);
    const [a, f] = [annuityFactor(rate, years, 3), pvFactor(rate, years, 3)];
    const target = rng.pick([1, -1]) * rng.step(15_000, 60_000, 5000);
    const needed = (cost + wc + target - (scrap + wc) * f) / a;
    const cash = Math.round((needed - pctOf(dep, tax)) / (1 - tax / 100) / 10_000) * 10_000;
    const yearly = flowAfterTax(cash, dep, tax);
    const npv = (y: number, end: number, out: number) => Math.round(y * a + end * f - out);
    const answer = npv(yearly, scrap + wc, cost + wc);
    if (cash - dep < 40_000 || Math.abs(answer) < 8000) return null;
    const errors = signedErrors(rng, answer, [
      err(npv(yearly, scrap, cost + wc), 'Did not release the working capital at the end.', 'The money tied up in stock and debtors comes back in the last year.', true),
      err(npv(yearly - dep, scrap + wc, cost + wc), 'Took profit after tax as the cash flow.', 'Depreciation is no payment, so it is added back.'),
      err(npv(cash - pctOf(cash, tax), scrap + wc, cost + wc), 'Charged tax without taking off depreciation.', 'Tax is charged on what is left after depreciation.'),
      err(npv(yearly, scrap + wc, cost), 'Left the working capital out of the outlay.', 'It has to be found at the start, along with the price of the machine.'),
      err(npv(yearly, wc, cost + wc), 'Left out the sale of the machine.', 'Its price is an inflow of the last year.'),
      err(npv(cash, scrap + wc, cost + wc), 'Left out the tax.', 'Tax is a payment caused by the project.'),
    ], npvVerdict, { mistake: 'Took the outlay and the inflows the wrong way round.', why: 'NPV is the present value of the inflows less the outlay.' });
    if (errors === null) return null;
    return {
      text: `${pickCompany(rng)} can buy a machine for ${rupees(cost)}. It also needs ${rupees(wc)} of working capital, which is recovered at the end. For ${years} years the machine brings in ${rupees(cash)} a year in cash, before tax. For tax, it is written off by equal amounts over that time to ${rupees(scrap)}, and it is sold for that sum. The tax rate is ${tax}% and the cost of capital is ${rate}%. At ${rate}%, the annuity factor for ${years} years is ${factorText(a)}, and the factor for year ${years} alone is ${factorText(f)}. What should the company do?`,
      conventions: [YEAR_END, 'Tax is paid in the same year. Work to the nearest rupee.'],
      hints: ['Find the yearly cash after tax first.', 'Two sums come in at the end, besides the cash of that year.'],
      working: [
        { title: 'Depreciation', text: `(${rupees(cost)} − ${rupees(scrap)}) ÷ ${years} = ${rupees(dep)}` },
        { title: 'Yearly cash after tax', text: `${rupees(cash)} − ${tax}% of ${rupees(cash - dep)} = ${rupees(yearly)}` },
        { title: 'Value today', text: `${rupees(yearly)} × ${factorText(a)} + ${rupees(scrap + wc)} × ${factorText(f)} = ${rupees(yearly * a + (scrap + wc) * f)}` },
        { title: 'Net present value', text: `Take off ${rupees(cost + wc)}: ${signedRupees(answer)}` },
      ],
      explanation: `The outlay is ${rupees(cost + wc)}. At the end, ${rupees(scrap + wc)} comes back. NPV is ${signedRupees(answer)}.`,
      correct: npvVerdict(answer),
      errors,
    };
  },
  check: (q) => {
    const [cost, wc, cash, scrap] = amounts(q) as [number, number, number, number];
    const n = grab(q, /For (\d+) years/);
    const t = grab(q, /tax rate is (\d+)%/) / 100;
    const yearly = cash * (1 - t) + t * straightLine(cost, scrap, n);
    return npvVerdict(Math.round(yearly * grab(q, /years is (\d\.\d+)/) + (scrap + wc) * grab(q, /alone is (\d\.\d+)/) - cost - wc));
  },
});

export const figureTemplates: Template[] = [
  outlayAtStart, yearlyFlow, saleOfOne, replacementOutlay, outlayWithTax, fromNetProfit, shieldToday, endFlow, costOfWorkingCapital, shieldOfYear, blockOfYear, sideEffects, emptyBlock, replacementYear, wholeProject,
].map((t) => twoMarks(t));
