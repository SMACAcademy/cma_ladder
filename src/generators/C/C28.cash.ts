/**
 * C28 figure templates, cash: debtors in the budgeted balance sheet (c5), overheads in cash and cash from profit (c6), lags in receipts
 * and payments (c7), the closing balance and the overdraft needed (c8). Each `check` works from the printed question.
 */
import { table } from '@/content/rich';
import { cashBalances, spread } from '@/engine/costing/budget';
import { isWhole } from '@/engine/math/money';
import type { Template } from '../api';
import type { Rng } from '../rng';
import { RUPEES, amounts, err, figureTemplate, grab, percents, pickFirm, pickProduct, rupees, sum, val } from './costing.shared';
import { count } from '../shared/objective';
import { twoMarks } from './C22.shared';

const whole = (...xs: number[]) => xs.every((x) => isWhole(x) && x > 0);
const MONTHS = ['April', 'May', 'June'] as const;
/** Three different monthly amounts. */
function three(rng: Rng, from: number, to: number, unit: number): [number, number, number] | null {
  const xs = [0, 1, 2].map(() => unit * rng.int(from, to)) as [number, number, number];
  return new Set(xs).size === 3 ? xs : null;
}
const monthly = (head: string, xs: readonly number[]) => table(['Month', head], MONTHS.map((m, i) => [m, rupees(xs[i] as number)]));
const pc = (x: number, p: number) => (x * p) / 100;

// ---------------------------------------------------------------- c5

const debtors = figureTemplate({
  id: 'C28.debtors-in-the-budgeted-balance-sheet',
  conceptId: 'c5',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const s = three(rng, 20, 60, 10_000);
    if (s === null) return null;
    const [cash, next] = [rng.pick([10, 20, 25, 40]), rng.pick([60, 70, 75, 80])];
    const credit = s.map((x) => pc(x, 100 - cash)) as [number, number, number];
    const answer = credit[2] + pc(credit[1], 100 - next);
    if (!whole(answer)) return null;
    return {
      text: `The turnover planned by ${pickFirm(rng)} for a quarter is shown. ${cash}% of each month’s sales is for cash. Of the credit sales, ${next}% is collected in the month after the sale and the rest in the second month after it. What amount of debtors should the budgeted balance sheet of 30 June show?`,
      tables: [monthly('Turnover', s)],
      conventions: ['There are no bad debts and no discounts.'],
      hints: ['Which sales are still unpaid on 30 June?'],
      working: [
        { title: 'From June', text: `${rupees(s[2])} × ${100 - cash}% = ${rupees(credit[2])}, all unpaid` },
        { title: 'From May', text: `${rupees(credit[1])} credit sales × ${100 - next}% = ${rupees(answer - credit[2])} still unpaid` },
        { title: 'From April', text: 'Nil: the last part was collected in June' },
      ],
      explanation: `June’s credit sales and the last part of May’s are still owed: ${rupees(answer)}.`,
      answer,
      errors: [
        err(credit[2], 'Counted only the credit sales of June.', `${100 - next}% of May’s credit sales is collected in July.`, true),
        err(s[2] + pc(s[1], 100 - next), 'Counted cash sales among the debtors.', 'Cash sales leave no debt.'),
        err(credit[2] + pc(credit[1], next), 'Took the part of May’s sales that was collected in June.', 'That part is paid. The rest is still owed.'),
        err(credit[2] + credit[1], 'Counted all of May’s credit sales.', `${next}% of them was collected in June.`),
        err(pc(credit[2], next) + pc(credit[1], 100 - next), 'Took off a part of June’s credit sales as collected.', 'Nothing from June is collected before July.'),
      ],
    };
  },
  check(q) {
    const [cash = NaN, next = NaN] = percents(q);
    return (1 - cash / 100) * (val(q, 'June') + (1 - next / 100) * val(q, 'May'));
  },
});

// ---------------------------------------------------------------- c6

const overheadCash = figureTemplate({
  id: 'C28.overheads-paid-in-a-month',
  conceptId: 'c6',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const s = three(rng, 30, 80, 1000);
    if (s === null) return null;
    const depreciation = 1000 * rng.int(4, 14);
    const later = rng.pick([20, 25, 40, 50, 60]);
    const own = s.map((x) => x - depreciation);
    const answer = pc(own[2] as number, 100 - later) + pc(own[1] as number, later);
    if (!whole(answer)) return null;
    return {
      text: `The overheads charged in the budget of ${pickFirm(rng)} are shown. They include depreciation of ${rupees(depreciation)} a month. Of the overheads that are paid in cash, ${later}% is paid in the month after they arise and the rest at once. What amount belongs in the cash budget for June?`,
      tables: [monthly('Overheads', s)],
      hints: ['Which part of the overheads is never paid?', 'June pays for a part of its own overheads and a part of another month’s.'],
      working: [
        { title: 'Overheads paid in cash', text: `May ${rupees(s[1])} - ${rupees(depreciation)} = ${rupees(own[1] as number)}; June ${rupees(s[2])} - ${rupees(depreciation)} = ${rupees(own[2] as number)}` },
        { title: 'Paid in June', text: `${rupees(own[2] as number)} × ${100 - later}% + ${rupees(own[1] as number)} × ${later}% = ${rupees(answer)}` },
      ],
      explanation: `Without depreciation, June pays ${rupees(pc(own[2] as number, 100 - later))} for itself and ${rupees(pc(own[1] as number, later))} for May.`,
      answer,
      errors: [
        err(answer + depreciation, 'Left the depreciation in.', 'No money is paid for depreciation.', true),
        err(own[2] as number, 'Took all of June’s overheads as paid in June.', `${later}% is paid a month later, and a part of May’s is paid in June.`),
        err(pc(own[2] as number, later) + pc(own[1] as number, 100 - later), 'Exchanged the shares of the two months.', `${100 - later}% is paid at once and ${later}% a month later.`),
        err(pc(s[2], 100 - later) + pc(s[1], later) - 2 * depreciation, 'Took the depreciation off twice.', 'The two shares together make up one month of depreciation.'),
        err(pc(own[2] as number, 100 - later), 'Forgot what is still owed for May.', 'It is paid in June.'),
      ],
    };
  },
  check(q) {
    const p = (percents(q)[0] ?? NaN) / 100;
    return p * val(q, 'May') + (1 - p) * val(q, 'June') - (amounts(q)[0] ?? NaN);
  },
});

const fromProfit = figureTemplate({
  id: 'C28.cash-from-planned-profit',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const k = (a: number, b: number) => 1000 * rng.int(a, b);
    const [open, profit, depreciation, machine] = [k(20, 70), k(90, 220), k(12, 40), k(50, 120)];
    const [d0, d1, s0, s1, c0, c1] = [k(80, 160), k(80, 160), k(60, 130), k(60, 130), k(40, 90), k(40, 90)];
    const changes = [d1 - d0, s1 - s0, c1 - c0] as [number, number, number];
    const [debt, stock, owed] = changes;
    if (changes.some((x) => Math.abs(x) < 5000)) return null;
    const answer = open + profit + depreciation - debt - stock + owed - machine;
    if (answer < 40_000) return null;
    const move = (x: number) => `${x < 0 ? '-' : '+'} ${rupees(Math.abs(x))}`;
    const word = (x: number) => (x > 0 ? 'rise' : 'fall');
    return {
      text: `${pickFirm(rng)} plans a profit of ${rupees(profit)} for next year, after depreciation of ${rupees(depreciation)}. It will buy a machine for ${rupees(machine)} in cash. Its cash balance is ${rupees(open)} now. The other balances that will change are shown below. What cash balance does this plan lead to at the end of the year?`,
      tables: [table(['Balance', 'Now', 'End of next year'], [['Debtors', rupees(d0), rupees(d1)], ['Stock', rupees(s0), rupees(s1)], ['Creditors', rupees(c0), rupees(c1)]])],
      hints: ['Start from the profit and undo what moves no cash.', 'Does a change in debtors, stock or creditors keep cash in the firm or take it out?'],
      working: [
        { title: 'Profit before depreciation', text: `${rupees(profit)} + ${rupees(depreciation)} = ${rupees(profit + depreciation)}` },
        { title: 'Changes in balances', text: `Debtors ${word(debt)}: ${move(-debt)}; stock ${stock > 0 ? 'rises' : 'falls'}: ${move(-stock)}; creditors ${word(owed)}: ${move(owed)}` },
        { title: 'Closing cash', text: `${rupees(open)} + ${rupees(profit + depreciation)} ${move(-debt)} ${move(-stock)} ${move(owed)} - ${rupees(machine)} = ${rupees(answer)}` },
      ],
      explanation: `The adjusted profit and loss method starts from the profit, puts back what moved no cash and then allows for changes in balances and for capital items: ${rupees(answer)}.`,
      answer,
      errors: [
        err(answer - depreciation, 'Did not add the depreciation back.', 'It lowered the profit, but no money leaves the firm.', true),
        err(answer - 2 * owed, 'Turned the change in creditors round.', 'More creditors mean that less has been paid out, and fewer mean that more has been paid.'),
        err(answer + 2 * debt, 'Turned the change in debtors round.', 'More debtors mean that less has come in, and fewer mean that more has come in.'),
        err(answer + machine, 'Left out the machine because it is not in the profit.', 'It is paid for in cash.'),
        err(answer - open, 'Left out the cash balance held now.', 'The firm starts the year with that money.'),
        err(answer + debt + stock - owed, 'Left out the changes in debtors, stock and creditors.', 'Profit counts sales and costs before the money moves.'),
      ],
    };
  },
  check(q) {
    const [profit = NaN, depreciation = NaN, machine = NaN, open = NaN] = amounts(q);
    // What the firm holds apart from cash and the machine, before and after.
    const net = (c: number) => val(q, 'Debtors', c) + val(q, 'Stock', c) - val(q, 'Creditors', c);
    return open + profit + depreciation - machine + net(1) - net(2);
  },
});

// ---------------------------------------------------------------- c7

const suppliers = figureTemplate({
  id: 'C28.payments-to-suppliers',
  conceptId: 'c7',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const s = three(rng, 20, 70, 4000);
    if (s === null) return null;
    const now = rng.pick([10, 20, 25, 30, 40]);
    const [paid] = [spread(s, [now, 100 - now])[2] ?? NaN];
    return {
      text: `${pickFirm(rng)} plans the purchases shown. ${now}% of each month’s purchases is for cash, and the rest is on one month’s credit. How much will it pay its suppliers in June?`,
      tables: [monthly('Purchases', s)],
      hints: ['In June the firm pays for goods of two months.'],
      working: [
        { title: 'Cash purchases of June', text: `${rupees(s[2])} × ${now}% = ${rupees(pc(s[2], now))}` },
        { title: 'Credit purchases of May', text: `${rupees(s[1])} × ${100 - now}% = ${rupees(pc(s[1], 100 - now))}` },
      ],
      explanation: `June’s cash purchases and May’s credit purchases come to ${rupees(paid)}.`,
      answer: paid,
      errors: [
        err(s[2], 'Took all of June’s purchases as paid in June.', `${100 - now}% of them is paid in July.`, true),
        err(pc(s[1], now) + pc(s[2], 100 - now), 'Exchanged the shares of the two months.', `Of June’s purchases only the ${now}% bought for cash is paid in June.`),
        err(s[1], 'Took all of May’s purchases as paid in June.', `${now}% of them was paid in May.`),
        err(pc(s[2], now) + pc(s[0], 100 - now), 'Went back two months.', 'The credit is for one month, so June pays for May.'),
        err(pc(s[1], 100 - now), 'Left out the cash purchases of June.', 'They are paid at once.'),
      ],
    };
  },
  check: (q) => val(q, 'May') + ((val(q, 'June') - val(q, 'May')) * (percents(q)[0] ?? NaN)) / 100,
});

const collections = figureTemplate({
  id: 'C28.receipts-from-customers',
  conceptId: 'c7',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const s = three(rng, 20, 60, 10_000);
    if (s === null) return null;
    const [cash, next] = [rng.pick([10, 20, 25, 40, 50]), rng.pick([60, 70, 75, 80])];
    const credit = 100 - cash;
    const answer = spread(s, [cash, pc(credit, next), pc(credit, 100 - next)])[2] ?? NaN;
    const from = (a: number, b: number, c: number) => pc(s[2], a) + pc(s[1], b) + pc(s[0], c);
    if (!whole(answer)) return null;
    return {
      text: `The turnover planned by ${pickFirm(rng)} is shown. ${cash}% of the sales of each month is for cash. Of the credit sales, ${next}% is collected in the month after the sale and the rest one month later. How much will be received from sales in June?`,
      tables: [monthly('Turnover', s)],
      conventions: ['All credit customers pay in full.'],
      hints: ['Three months feed the receipts of June.', 'The percentages of collection apply to credit sales only.'],
      working: [
        { title: 'Cash sales of June', text: `${rupees(s[2])} × ${cash}% = ${rupees(pc(s[2], cash))}` },
        { title: 'Credit sales of May', text: `${rupees(s[1])} × ${credit}% × ${next}% = ${rupees(pc(pc(s[1], credit), next))}` },
        { title: 'Credit sales of April', text: `${rupees(s[0])} × ${credit}% × ${100 - next}% = ${rupees(pc(pc(s[0], credit), 100 - next))}` },
      ],
      explanation: `The three amounts come to ${rupees(answer)}.`,
      answer,
      errors: [
        err(from(cash, next, 100 - next), 'Took the collection rates on all sales.', `They apply to the ${credit}% sold on credit.`, true),
        err(from(cash, pc(credit, 100 - next), pc(credit, next)), 'Exchanged the shares of April and May.', `The first ${next}% comes one month after the sale.`),
        err(from(0, pc(credit, next), pc(credit, 100 - next)), 'Left out the cash sales of June.', 'They are received at once.'),
        err(from(cash, pc(credit, next), 0), 'Left out what April’s customers still owe.', 'The last part comes two months after the sale.'),
        err(from(100, 0, 0), 'Gave the turnover of June.', 'Turnover is not the same as money received.'),
      ],
    };
  },
  check(q) {
    const [cash = NaN, next = NaN] = percents(q).map((x) => x / 100);
    const credit = (m: string) => val(q, m) * (1 - cash);
    return val(q, 'June') - credit('June') + credit('May') * next + credit('April') * (1 - next);
  },
});

const wagesLag = figureTemplate({
  id: 'C28.wages-paid-in-a-month',
  conceptId: 'c7',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [f, p] = [pickFirm(rng), pickProduct(rng)];
    const made = three(rng, 20, 60, 80);
    if (made === null) return null;
    const each = rng.int(12, 60);
    const [text, later] = rng.pick([['One quarter', 25], ['One eighth', 12.5], ['Half', 50], ['One fifth', 20]] as const);
    const w = made.map((x) => x * each);
    const answer = spread(w, [100 - later, later])[2] ?? NaN;
    if (!whole(answer)) return null;
    const [may = 0, june = 0] = w.slice(1);
    return {
      text: `${f} pays ${rupees(each)} in wages for each unit made. Its production plan for ${p.many} is shown. ${text} of the wages of each month is paid in the month that follows, and the rest at once. What wages will be paid in June?`,
      tables: [table(['Month', 'Units to be made'], MONTHS.map((m, i) => [m, count(made[i] as number)]))],
      hints: ['Find the wages earned in May and in June.'],
      working: [
        { title: 'Wages earned', text: `May ${count(made[1])} × ${rupees(each)} = ${rupees(may)}; June ${count(made[2])} × ${rupees(each)} = ${rupees(june)}` },
        { title: 'Paid in June', text: `${rupees(pc(june, 100 - later))} for June + ${rupees(pc(may, later))} for May = ${rupees(answer)}` },
      ],
      explanation: `June pays a part of its own wages and what was left over from May: ${rupees(answer)}.`,
      answer,
      errors: [
        err(june, 'Took the wages earned in June as paid in June.', 'A part is paid in July, and a part of May’s is paid in June.', true),
        err(pc(june, later) + pc(may, 100 - later), 'Exchanged the shares of the two months.', `${text} of a month’s wages is the part paid later.`),
        err(pc(june, 100 - later), 'Forgot what is still owed for May.', 'It is paid in June.'),
        err(pc(june, 100 - later) + pc(w[0] as number, later), 'Went back two months.', 'The delay is one month.'),
        err(may, 'Took the wages of May as paid in June.', 'Only a part of them is paid a month late.'),
        err(june + pc(may, later), 'Added May’s part to the whole of June’s wages.', 'A part of June’s wages is paid in July.'),
      ],
    };
  },
  check(q) {
    const part = /quarter/.test(q.prompt.text) ? 1 / 4 : /eighth/.test(q.prompt.text) ? 1 / 8 : /fifth/.test(q.prompt.text) ? 1 / 5 : 1 / 2;
    return (amounts(q)[0] ?? NaN) * (val(q, 'June') + part * (val(q, 'May') - val(q, 'June')));
  },
});

const withDiscount = figureTemplate({
  id: 'C28.receipts-after-discount-and-bad-debts',
  conceptId: 'c7',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const s = three(rng, 20, 60, 10_000);
    if (s === null) return null;
    const [now, next, last] = rng.pick([[50, 40, 8], [60, 30, 7], [40, 50, 6], [50, 35, 12], [60, 25, 12], [30, 60, 5]] as const);
    const bad = 100 - now - next - last;
    const discount = rng.pick([2, 4, 5]);
    const from = (a: number, b: number, c: number) => pc(s[2], a) + pc(s[1], b) + pc(s[0], c);
    const answer = from(pc(now, 100 - discount), next, last);
    if (!whole(answer)) return null;
    return {
      text: `All sales of ${pickFirm(rng)} are on credit. Customers pay for ${now}% of a month’s sales in the same month and take a cash discount of ${discount}%. They pay for ${next}% in the next month and ${last}% in the month after that, without discount. The remaining ${bad}% is never paid. How much will be received in June?`,
      tables: [monthly('Turnover', s)],
      hints: ['Which months do June’s receipts come from?', 'What does a customer pay after the discount?'],
      working: [
        { title: 'From June', text: `${rupees(s[2])} × ${now}% × ${100 - discount}% = ${rupees(from(pc(now, 100 - discount), 0, 0))}` },
        { title: 'From May', text: `${rupees(s[1])} × ${next}% = ${rupees(from(0, next, 0))}` },
        { title: 'From April', text: `${rupees(s[0])} × ${last}% = ${rupees(from(0, 0, last))}` },
      ],
      explanation: `The three amounts come to ${rupees(answer)}. The bad debts never come in, so they are simply left out.`,
      answer,
      errors: [
        err(from(now, next, last), 'Forgot the cash discount.', `Customers who pay at once pay only ${100 - discount}%.`, true),
        err(from(pc(now, 100 - discount), pc(next, 100 - discount), last), 'Allowed the discount to those who pay a month later.', 'It is only for payment in the month of sale.'),
        err(from(pc(now, 100 - discount), next, last + bad), 'Treated the bad debts as collected.', `The last ${bad}% never comes in.`),
        err(from(pc(now, 100 - discount), last, next), 'Exchanged the shares of April and May.', `${next}% comes in the first month after the sale.`),
        err(from(pc(now, 100 - discount), next, last) - pc(s[2], bad), 'Took the bad debts off as if they were paid out.', 'They were never counted among the receipts.'),
        err(from(pc(now, 100 - discount), next, 0), 'Left out the last part of April’s sales.', 'It comes two months after the sale.'),
      ],
    };
  },
  check(q) {
    const [now = NaN, discount = NaN, next = NaN, last = NaN] = percents(q).map((x) => x / 100);
    return val(q, 'June') * (now - now * discount) + val(q, 'May') * next + val(q, 'April') * last;
  },
});

const earlierSales = figureTemplate({
  id: 'C28.earlier-sales-from-unpaid-debts',
  conceptId: 'c7',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [feb, march] = [10_000 * rng.int(20, 60), 10_000 * rng.int(20, 60)];
    const [now, next, last] = rng.pick([[50, 40, 8], [60, 30, 7], [40, 50, 6], [50, 35, 12], [60, 25, 12], [70, 20, 8]] as const);
    const old = 100 - now - next;
    const [dFeb, dMarch] = [pc(feb, old), pc(march, 100 - now)];
    if (feb === march || !whole(dFeb, dMarch)) return null;
    return {
      text: `All sales of ${pickFirm(rng)} are on credit. ${now}% of a month’s sales is collected in the same month, ${next}% in the next month and ${last}% in the month after that. The rest is never paid. Debtors on 1 April are ${rupees(dFeb + dMarch)}, of which ${rupees(dFeb)} is left from the sales of February and all the rest from the sales of March. What were the sales of March?`,
      conventions: ['No bad debt has been written off yet.'],
      hints: ['What share of March’s sales is still unpaid when March ends?'],
      working: [
        { title: 'Unpaid from March', text: `${rupees(dFeb + dMarch)} - ${rupees(dFeb)} = ${rupees(dMarch)}` },
        { title: 'Share still unpaid', text: `100% - ${now}% = ${100 - now}%` },
        { title: 'Sales of March', text: `${rupees(dMarch)} ÷ ${100 - now}% = ${rupees(march)}` },
      ],
      explanation: `By the end of March only ${now}% of March’s sales has been collected, so ${rupees(dMarch)} is ${100 - now}% of them. The sales were ${rupees(march)}.`,
      answer: march,
      errors: [
        err((dMarch * 100) / next, `Took the unpaid amount as the ${next}% due in April.`, 'It also holds the part due in May and the part that will never be paid.', true),
        err(((dFeb + dMarch) * 100) / (100 - now), 'Took all the debtors as March’s.', `${rupees(dFeb)} is left from February.`),
        err((dMarch * 100) / now, `Divided by the ${now}% already collected.`, 'The debtors are the part not collected.'),
        err((dMarch * 100) / (next + last), 'Left the bad debts out of the unpaid share.', 'They have not been written off, so they are still among the debtors.'),
        err(feb, 'Gave the sales of February.', `${rupees(dFeb)} is ${old}% of February’s sales. The question is about March.`),
        // An odd figure among round ones would show itself as wrong.
      ].filter((e) => isWhole(e.value / 1000)),
    };
  },
  check(q) {
    const [all = NaN, old = NaN] = amounts(q);
    return (all - old) / (1 - (percents(q)[0] ?? NaN) / 100);
  },
});

// ---------------------------------------------------------------- c8

const closing = figureTemplate({
  id: 'C28.closing-cash-of-a-month',
  conceptId: 'c8',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const open = 1000 * rng.int(20, 70);
    const receipts = 1000 * rng.int(180, 320);
    const materials = 1000 * rng.int(70, 120);
    const wages = 1000 * rng.int(30, 60);
    const overheads = 1000 * rng.int(20, 45);
    const depreciation = 1000 * rng.int(4, 12);
    const machine = 20_000 * rng.int(2, 6);
    const down = rng.pick([25, 40, 50]);
    const paid = pc(machine, down);
    if (depreciation >= overheads - 8000) return null;
    const answer = cashBalances(open, [{ receipts, payments: materials + wages + overheads - depreciation + paid }])[0] ?? NaN;
    if (!whole(answer) || answer < 25_000) return null;
    return {
      text: `${pickFirm(rng)} has the plans shown for June. Its overheads include depreciation of ${rupees(depreciation)}. A machine costing ${rupees(machine)} will be bought in June, with ${down}% of the price paid on delivery and the rest in September. What will the cash balance be at the end of June?`,
      tables: [table(['Particulars', 'Amount'], [['Cash balance on 1 June', rupees(open)], ['Receipts from customers', rupees(receipts)], ['Payments to suppliers', rupees(materials)], ['Wages paid', rupees(wages)], ['Overheads for June', rupees(overheads)]])],
      conventions: ['Apart from depreciation, the overheads of June are paid in June.'],
      hints: ['Which of these amounts are not paid in June?'],
      working: [
        { title: 'Payments', text: `${rupees(materials)} + ${rupees(wages)} + (${rupees(overheads)} - ${rupees(depreciation)}) + ${rupees(machine)} × ${down}% = ${rupees(open + receipts - answer)}` },
        { title: 'Closing balance', text: `${rupees(open)} + ${rupees(receipts)} - ${rupees(open + receipts - answer)} = ${rupees(answer)}` },
      ],
      explanation: `Depreciation is not paid, and only ${rupees(paid)} of the price of the machine falls in June. The balance is ${rupees(answer)}.`,
      answer,
      errors: [
        err(answer - depreciation, 'Counted the depreciation as a payment.', 'It is an entry in the books. No money leaves the firm.', true),
        err(answer - (machine - paid), 'Took the whole price of the machine as paid in June.', `${100 - down}% is paid in September.`),
        err(answer + paid, 'Left out the machine because it is not an expense.', 'Capital payments belong in a cash budget too.'),
        err(answer - open, 'Left out the balance on 1 June.', 'The month starts with that money in hand.'),
        err(answer + depreciation, 'Took the depreciation off the overheads twice.', 'Leave it out once.'),
      ],
    };
  },
  check(q) {
    const [d = NaN, m = NaN] = amounts(q);
    const out = sum(['Payments to suppliers', 'Wages paid', 'Overheads for June'].map((l) => val(q, l)));
    return val(q, 'Cash balance on 1 June') + val(q, 'Receipts from customers') - out + d - (m * (percents(q)[0] ?? NaN)) / 100;
  },
});

const overdraft = figureTemplate({
  id: 'C28.overdraft-to-arrange',
  conceptId: 'c8',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const open = 1000 * rng.int(20, 60);
    const least = 5000 * rng.int(2, 8);
    const flow = [0, 1, 2].map(() => 1000 * rng.int(120, 260));
    const change = [-1000 * rng.int(20, 60), -1000 * rng.int(20, 70), 1000 * rng.int(15, 60)];
    const pay = flow.map((r, i) => r - (change[i] as number));
    const balances = cashBalances(open, flow.map((r, i) => ({ receipts: r, payments: pay[i] as number })));
    const low = Math.min(...balances);
    const answer = least - low;
    const end = balances[2] as number;
    if (balances[1] !== low || low > 0 || least - end <= 5000) return null;
    return {
      text: `${pickFirm(rng)} wants to keep at least ${rupees(least)} in cash at the end of every month. It will have ${rupees(open)} on 1 April. Its receipts and payments for the quarter, before any borrowing, are planned as shown. What is the largest overdraft it will need in the quarter?`,
      tables: [table(['Particulars', ...MONTHS], [['Receipts', ...flow.map(rupees)], ['Payments', ...pay.map(rupees)]])],
      conventions: ['Interest on the overdraft is ignored.'],
      hints: ['Find the balance at the end of each month as if nothing were borrowed.', 'Look for the lowest one.'],
      working: [
        { title: 'Balances without borrowing', text: MONTHS.map((m, i) => `${m} ${(balances[i] as number) < 0 ? `(${rupees(-(balances[i] as number))})` : rupees(balances[i] as number)}`).join(', ') },
        { title: 'Largest need', text: low < 0 ? `The lowest is a shortfall of ${rupees(-low)} in May: ${rupees(-low)} + ${rupees(least)} = ${rupees(answer)}` : `The lowest balance is nil in May: ${rupees(least)}` },
      ],
      explanation: `In May the overdraft must cover the shortfall and also provide the least balance, ${rupees(answer)} in all. In June a part can be paid back.`,
      answer,
      errors: [
        err(least - end, 'Looked only at the end of the quarter.', 'The need is largest in May, and the bank must agree to it before then.', true),
        err(-low, 'Forgot the least balance to be kept.', 'The overdraft must also leave this amount in hand.'),
        err(least - low + open, 'Left out the balance on 1 April.', 'This money is there to meet payments.'),
        err(sum(balances.map((b) => Math.max(0, least - b))), 'Added up the needs of all the months.', 'What is owed in April is still owed in May. It is not borrowed again.'),
        err(-(change[1] as number), 'Took only the gap between the receipts and payments of May.', 'April’s gap has to be carried too.'),
      ],
    };
  },
  check(q) {
    const rows = q.prompt.tables?.[0]?.rows ?? [];
    const at = (r: number, c: number) => Number((rows[r]?.[c] ?? '').replace(/[₹, ]/g, ''));
    const least = grab(q, /at least ₹ ([\d,]+)/);
    let [cash, need] = [grab(q, /have ₹ ([\d,]+)/), 0];
    for (const c of [1, 2, 3]) {
      cash += at(0, c) - at(1, c);
      need = Math.max(need, least - cash);
    }
    return need;
  },
});

export const cashTemplates: Template[] = [debtors, overheadCash, fromProfit, suppliers, collections, wagesLag, withDiscount, earlierSales, closing, overdraft].map(twoMarks);
