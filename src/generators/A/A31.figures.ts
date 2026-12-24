/** A31 figure templates: cash and bank columns, petty cash, the amended cash book, reconciliation with overdrafts, bills, and errors. */
import { amendedBalance, cashBookBalance, passBookBalance, unpresented } from '@/engine/accounting/bankReconciliation';
import { table } from '@/content/rich';
import type { McqQuestion, Table } from '@/content/types';
import type { Template } from '../api';
import type { Rng } from '../rng';
import { amounts, computedTextTemplate, err, figureTemplate, grab, percents, rupees as r, RUPEES, sum, val } from '../C/costing.shared';
import { list, pickPeople, pickTrader, signedErrors, twoMarks, whole } from './A29.shared';
import { BANK_HIGH, BANK_LOW, drawItems, OWN_DOWN, OWN_UP, readItem, type Item } from './A31.items';

const signed = (x: number) => `${x < 0 ? '−' : '+'} ${r(Math.abs(x))}`;
const chain = (from: number, xs: readonly number[], to: number) => `${from < 0 ? `(${r(-from)})` : r(from)} ${xs.map(signed).join(' ')} = ${to < 0 ? `(${r(-to)})` : r(to)}`;
const LETTERS = ['(a)', '(b)', '(c)', '(d)', '(e)', '(f)'];
const facts = (items: readonly Item[]): Table[] => [table(['Fact', 'What was found'], items.map((i, k) => [LETTERS[k] as string, i.text]))];
const readFacts = (q: McqQuestion) => (q.prompt.tables?.[0]?.rows ?? []).map((x) => readItem(x[1] ?? '') ?? { own: NaN, bank: NaN });
/** Signed amounts that cannot be mistaken for each other. */
const distinct = (items: readonly Item[]) => new Set(items.map((i) => Math.abs(i.own + i.bank))).size === items.length;
const fav = (x: number) => (x > 0 ? `${r(x)} in the firm’s favour` : `Overdraft of ${r(-x)}`);
const OVER = 'an overdraft stands on the credit side of the cash book';
const onlyWhole = <E extends { value: number }>(xs: E[]) => xs.filter((e) => whole(e.value));

// ---------------------------------------------------------------- c1: cash and bank columns

const cashColumn = figureTemplate({
  id: 'A31.cash-column-at-the-end',
  conceptId: 'c1',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const [open, sales, drawn, rent, cheque] = [rng.step(6000, 18_000, 500), rng.step(20_000, 52_000, 500), rng.step(5000, 15_000, 500), rng.step(4000, 12_000, 500), rng.step(6000, 18_000, 500)];
    const left = rng.step(4000, 12_000, 500);
    const deposit = open + sales + drawn - rent - left;
    if (deposit < 10_000 || new Set([drawn, rent, cheque, left]).size < 4) return null;
    const [customer] = pickPeople(rng, 1) as [string];
    return {
      text: `${pickTrader(rng)} keeps a cash book with cash and bank columns. The facts of a week are below. What is the balance of the **cash** column at the end of the week?`,
      tables: list('Fact', [['Cash in hand at the start', open], ['Cash sales', sales], ['Cash drawn from the bank for the office', drawn], ['Rent paid in cash', rent], [`Cheque from ${customer}, paid into the bank the same day`, cheque], ['Cash paid into the bank', deposit]]),
      hints: ['Two of the facts move money between the columns. One does not touch cash at all.'],
      working: [
        { title: 'Cash in', text: `${r(open)} + ${r(sales)} + ${r(drawn)} = ${r(open + sales + drawn)}` },
        { title: 'Cash out', text: `${r(rent)} + ${r(deposit)} = ${r(rent + deposit)}` },
        { title: 'Balance', text: r(left) },
      ],
      explanation: 'A cheque paid in at once goes to the bank column. Cash drawn and cash paid in appear in both columns.',
      answer: left,
      errors: onlyWhole([
        err(left + cheque, 'Entered the cheque in the cash column.', 'It went to the bank on the same day.', true),
        err(Math.abs(left - drawn), 'Left out the cash drawn from the bank.', 'It is a receipt in the cash column and a payment in the bank column.'),
        err(left + rent, 'Left out the rent.', 'It was paid in cash.'),
        err(Math.abs(left - 2 * drawn), 'Took the cash drawn for a payment.', 'The cash came to the office.'),
        err(Math.abs(left - rent), 'Deducted the rent twice.', 'It was paid once.'),
      ]),
    };
  },
  check: (q) => {
    const xs = (q.prompt.tables?.[0]?.rows ?? []).map((x) => ({ label: x[0] ?? '', n: val(q, x[0] ?? '') }));
    const of = (re: RegExp) => xs.find((x) => re.test(x.label))?.n ?? NaN;
    return of(/start/) + of(/sales/) + of(/drawn/) - of(/Rent/) - of(/^Cash paid into/);
  },
});

const bankColumn = figureTemplate({
  id: 'A31.bank-column-with-a-returned-cheque',
  conceptId: 'c1',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [customer, supplier, other] = pickPeople(rng, 3) as [string, string, string];
    const open = rng.step(18_000, 60_000, 500);
    const [cheque, disc] = [rng.step(9000, 24_000, 100), rng.step(200, 900, 50)];
    const [due, got] = [rng.step(10_000, 26_000, 500), rng.step(200, 800, 50)];
    const [back, draw, box] = [rng.step(4000, 12_000, 100), rng.step(3000, 9000, 500), rng.step(5000, 15_000, 100)];
    const answer = open + cheque - (due - got) - back - draw;
    if (answer < 8000 || new Set([cheque, due - got, back, draw, box]).size < 5) return null;
    return {
      text: `A firm had ${r(open)} in the bank on 1 March 2026. In March, ${customer} paid by a cheque of ${r(cheque)}, after a discount of ${r(disc)}, and it was paid in. ${supplier}, who was owed ${r(due)}, was paid by cheque after a discount of ${r(got)}. A cheque of ${r(back)}, received and paid in during February, was returned unpaid. ${r(draw)} was drawn by cheque for the office. On 31 March a cheque of ${r(box)} came from ${other} and was kept in the cash box. What is the balance of the bank column on 31 March?`,
      hints: ['Enter only what has reached or left the bank account.'],
      working: [
        { title: 'Receipts', text: `${r(cheque)} from ${customer}` },
        { title: 'Payments', text: `${r(due - got)} to ${supplier}, ${r(back)} returned, ${r(draw)} drawn` },
        { title: 'Balance', text: chain(open, [cheque, -(due - got), -back, -draw], answer) },
      ],
      explanation: `Discounts have a column of their own. The cheque of ${other} enters the bank column on the day it is paid in.`,
      answer,
      errors: [
        err(answer + box, 'Entered the cheque that is still in the cash box.', 'It is a cheque in hand until it is paid in.', true),
        err(answer + 2 * back, 'Took the returned cheque for a receipt.', 'The bank has taken the amount back.'),
        err(answer + back, 'Left out the returned cheque.', 'It was entered as a receipt in February, so it is a payment now.'),
        err(answer - got, `Deducted the full debt to ${supplier}.`, 'The cheque was drawn for the amount after discount.'),
        err(answer - draw, 'Deducted the office cash twice.', 'One cheque was drawn.'),
      ],
    };
  },
  check(q) {
    const [open, cheque, , due, got, back, draw] = amounts(q) as [number, number, number, number, number, number, number];
    return open + cheque + got - due - back - draw;
  },
});

const mixedUp = figureTemplate({
  id: 'A31.columns-mixed-up',
  conceptId: 'c1',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [a, b] = pickPeople(rng, 2) as [string, string];
    const shown = rng.step(30_000, 70_000, 500);
    const [cheque, deposit, drawn, disc] = [rng.step(6000, 16_000, 100), rng.step(8000, 20_000, 500), rng.step(2000, 9000, 500), rng.step(200, 900, 50)];
    // What the clerk did, against what was right, in the bank column.
    const answer = shown + cheque + 2 * deposit - drawn - disc;
    if (new Set([cheque, deposit, drawn, 2 * drawn]).size < 4) return null;
    return {
      text: `A new clerk kept the cash book of ${pickTrader(rng)}. Its bank column shows a debit balance of ${r(shown)}. Four mistakes are found. (a) A cheque of ${r(cheque)} from ${a}, paid in at once, was entered in the cash column. (b) Cash of ${r(deposit)} paid into the bank was entered as a payment in the bank column and a receipt in the cash column. (c) ${r(drawn)} drawn for the office was entered in the cash column only. (d) In the entry for a cheque received from ${b}, the bank column was debited with the discount of ${r(disc)} as well as the cheque. What is the correct balance of the bank column?`,
      hints: ['For each mistake compare what the bank column shows with what it should show.'],
      working: [
        { title: '(a) and (b)', text: `${signed(cheque)}; ${r(deposit)} moves from payment to receipt: ${signed(2 * deposit)}` },
        { title: '(c) and (d)', text: `${signed(-drawn)}; ${signed(-disc)}` },
        { title: 'Correct balance', text: chain(shown, [cheque, 2 * deposit, -drawn, -disc], answer) },
      ],
      explanation: 'An amount on the wrong side is corrected twice over. An amount left out is corrected once.',
      answer,
      errors: [
        err(answer - deposit, 'Corrected the deposit once only.', 'It was entered as a payment, so the payment is cancelled and the receipt is made.', true),
        err(answer + 2 * drawn, 'Added the cash drawn for the office.', 'The money left the bank.'),
        err(answer + drawn, 'Left out the cash drawn for the office.', 'The bank column does not show this payment yet.'),
        err(answer - cheque, 'Left out the cheque in the wrong column.', 'It was paid into the bank.'),
        err(answer + disc, 'Left the discount in the bank column.', 'A discount is no money received.'),
      ],
    };
  },
  check(q) {
    const [shown, cheque, deposit, drawn, disc] = amounts(q) as [number, number, number, number, number];
    return shown + cheque + deposit + deposit - drawn - disc;
  },
});

// ---------------------------------------------------------------- c2: petty cash

const pettyRefund = figureTemplate({
  id: 'A31.petty-cash-with-an-advance',
  conceptId: 'c2',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const float = rng.step(5000, 12_000, 1000);
    const [travel, post, stat, tea] = [rng.step(450, 1600, 50), rng.step(250, 900, 50), rng.step(300, 1100, 50), rng.step(200, 800, 50)];
    const slip = rng.step(300, 1000, 100);
    const spent = travel + post + stat + tea;
    const answer = float - spent - slip;
    if (answer < 600) return null;
    return {
      text: `A petty cashier works with a float of ${r(float)}. The vouchers of the week are listed below. ${r(slip)} was also given to a worker as an advance for a journey, against a signed slip, and is not settled yet. How much cash should be in the petty cash box?`,
      tables: list('Voucher', [['Travelling', travel], ['Postage', post], ['Stationery', stat], ['Refreshments', tea]]),
      hints: ['Cash, vouchers and slips together make up the float.'],
      working: [
        { title: 'Vouchers', text: `${r(travel)} + ${r(post)} + ${r(stat)} + ${r(tea)} = ${r(spent)}` },
        { title: 'Cash in the box', text: `${r(float)} − ${r(spent)} − ${r(slip)} = ${r(answer)}` },
      ],
      explanation: 'The advance is no expense yet, but the cash has left the box.',
      answer,
      errors: onlyWhole([
        err(answer + slip, 'Left out the advance.', 'The cash is with the worker and not in the box.', true),
        err(spent, 'Took the amount spent.', 'That is the amount refunded for the vouchers.'),
        err(spent + slip, 'Took all that has left the box.', 'The question asks for what is still there.'),
        err(Math.abs(answer - slip), 'Deducted the advance twice.', 'It left the box once.'),
        err(answer + tea, 'Left out one voucher.', 'All four vouchers were paid in cash.'),
      ]),
    };
  },
  check: (q) => (amounts(q)[0] as number) - (amounts(q)[1] as number) - sum((q.prompt.tables?.[0]?.rows ?? []).map((x) => val(q, x[0] ?? ''))),
});

const behindCheque = figureTemplate({
  id: 'A31.payments-behind-the-cheque',
  conceptId: 'c2',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const float = rng.step(4000, 9000, 500);
    const next = float + rng.step(1000, 4000, 500);
    const put = rng.step(150, 600, 50);
    const answer = rng.step(1800, float - 700, 50);
    const left = float + put - answer;
    const cheque = next - left;
    if (cheque < 1000 || left < 500) return null;
    return {
      text: `Petty cash had a float of ${r(float)} in March 2026. During the month a worker put ${r(put)} into the box for private telephone calls. On 31 March the chief cashier cashed a cheque of ${r(cheque)}, which brought the money in the box to a new and higher float of ${r(next)}. How much had the petty cashier paid out in March?`,
      conventions: ['No advances were open, and the box agreed with the petty cash book.'],
      hints: ['How much was in the box just before the cheque?'],
      working: [
        { title: 'In the box before the cheque', text: `${r(next)} − ${r(cheque)} = ${r(left)}` },
        { title: 'Money that was there to spend', text: `${r(float)} + ${r(put)} = ${r(float + put)}` },
        { title: 'Paid out', text: `${r(float + put)} − ${r(left)} = ${r(answer)}` },
      ],
      explanation: `The cheque covers the payments and the rise of ${r(next - float)}, less the ${r(put)} that the worker put in.`,
      answer,
      errors: onlyWhole([
        err(cheque - (next - float), 'Left out the money of the worker.', 'It went into the box and was spent like the rest.', true),
        err(cheque, 'Took the cheque for the payments.', 'A part of the cheque raises the float.'),
        err(cheque - (next - float) - put, 'Deducted the money of the worker.', 'More money in the box means that more was paid out for the same balance.'),
        err(cheque + put, 'Overlooked the rise of the float.', `The cheque includes ${r(next - float)} for the higher float.`),
      ]),
    };
  },
  check(q) {
    const [float, put, cheque, next] = amounts(q) as [number, number, number, number];
    return cheque - next + float + put;
  },
});

// ---------------------------------------------------------------- c3: the amended cash book

function itemsFor(rng: Rng, down: number, up: number, high: number, low: number): Item[] | null {
  const items = rng.shuffle([...drawItems(rng, OWN_DOWN, down), ...drawItems(rng, OWN_UP, up), ...drawItems(rng, BANK_HIGH, high), ...drawItems(rng, BANK_LOW, low)]);
  return distinct(items) ? items : null;
}
const ownOf = (items: readonly Item[]) => items.filter((i) => i.own !== 0);
const bankOf = (items: readonly Item[]) => items.filter((i) => i.bank !== 0);

const amended = figureTemplate({
  id: 'A31.amended-cash-book-balance',
  conceptId: 'c3',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const start = rng.step(40_000, 1_20_000, 500);
    const items = itemsFor(rng, rng.int(1, 2), rng.int(1, 2), 1, 1);
    if (items === null) return null;
    const answer = amendedBalance(start, items);
    const [mine, theirs] = [ownOf(items), bankOf(items)];
    const [first] = theirs as [Item];
    const down = mine.find((i) => i.own < 0) as Item;
    const up = mine.find((i) => i.own > 0) as Item;
    if (answer < 15_000) return null;
    return {
      text: `The bank column of the cash book of ${pickTrader(rng)} shows a debit balance of ${r(start)} on 31 March 2026. The facts below come from a comparison with the pass book. What is the balance of the **amended** cash book?`,
      tables: facts(items),
      hints: ['Enter only what the firm has left out or got wrong. What the bank has still to do stays out.'],
      working: [
        { title: 'To be entered in the cash book', text: mine.map((i) => `${i.short} ${signed(i.own)}`).join('; ') },
        { title: 'Left for the reconciliation', text: theirs.map((i) => i.short).join('; ') },
        { title: 'Amended balance', text: chain(start, mine.map((i) => i.own), answer) },
      ],
      explanation: 'The amended cash book holds the omissions and mistakes of the firm. Cheques on their way, and mistakes of the bank, are not entered in it.',
      answer,
      errors: [
        err(answer - first.bank, `Entered the item “${first.short}” in the cash book.`, 'This difference will be cleared by the bank.', true),
        err(answer - 2 * down.own, `Added the item “${down.short}”.`, 'It lowers the balance.'),
        err(answer - 2 * up.own, `Deducted the item “${up.short}”.`, 'It raises the balance.'),
        err(start - (answer - start), 'Moved every correction the wrong way.', 'Money that has left the bank lowers the balance.'),
      ].filter((e) => e.value > 0),
    };
  },
  check: (q) => (amounts(q)[0] as number) + sum(readFacts(q).map((f) => f.own)),
});

const overdrawn = computedTextTemplate({
  id: 'A31.amended-overdraft',
  conceptId: 'c3',
  difficulty: 'medium',
  build(rng) {
    const start = -rng.step(4000, 30_000, 500);
    const items = itemsFor(rng, rng.int(1, 2), rng.int(1, 2), 1, 0) ?? null;
    if (items === null) return null;
    const answer = amendedBalance(start, items);
    if (Math.abs(answer) < 2000) return null;
    const mine = ownOf(items);
    const [other] = bankOf(items) as [Item];
    const [one] = rng.shuffle(mine) as [Item];
    const errors = signedErrors(rng, answer, [
      err(answer - other.bank, `Entered the item “${other.short}” in the cash book.`, 'This difference will be cleared by the bank.'),
      err(-start + answer - start, 'Started from a balance in the firm’s favour.', `The cash book shows an overdraft, and ${OVER}.`, true),
      err(start - (answer - start), 'Moved every correction the wrong way.', 'A payment makes an overdraft larger, and a receipt makes it smaller.'),
      err(answer - one.own, `Left out the item “${one.short}”.`, 'The cash book does not show it correctly yet.'),
    ], fav, { mistake: 'Took an overdraft for money in the bank, or the reverse.', why: 'Follow the sign of the balance through each correction.' });
    if (errors === null) return null;
    return {
      text: `The cash book of ${pickTrader(rng)} shows a bank **overdraft** of ${r(-start)} on 31 March 2026. The facts below come from a comparison with the pass book. What does the **amended** cash book show?`,
      tables: facts(items),
      hints: ['Write the overdraft with a minus sign, and let every receipt and payment work on it.'],
      working: [
        { title: 'To be entered in the cash book', text: mine.map((i) => `${i.short} ${signed(i.own)}`).join('; ') },
        { title: 'Left for the reconciliation', text: other.short },
        { title: 'Amended balance', text: `${chain(start, mine.map((i) => i.own), answer)}. An amount in brackets is an overdraft` },
      ],
      explanation: `The amended cash book shows ${answer > 0 ? `a balance of ${r(answer)} in the firm’s favour` : `an overdraft of ${r(-answer)}`}.`,
      correct: fav(answer),
      errors,
    };
  },
  check: (q) => fav(-(amounts(q)[0] as number) + sum(readFacts(q).map((f) => f.own))),
});

// ---------------------------------------------------------------- c4: the reconciliation

const roomLeft = figureTemplate({
  id: 'A31.room-under-the-overdraft-limit',
  conceptId: 'c4',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const limit = rng.step(80_000, 1_50_000, 10_000);
    const used = rng.step(20_000, 45_000, 500);
    const [out, wait] = [rng.step(6000, 18_000, 500), rng.step(5000, 20_000, 500)];
    if (out === wait || Math.abs(out - wait) < 1000) return null;
    const answer = limit - used - out;
    return {
      text: `A bank lets a firm overdraw its account up to ${r(limit)}. On 31 March 2026 the pass book shows an overdraft of ${r(used)}. Cheques of ${r(out)} that the firm has issued are not yet presented. Cheques of ${r(wait)} that it has paid in are not yet credited. For what amount can the firm still issue cheques, if none of its cheques may come back unpaid?`,
      conventions: ['The bank counts a cheque paid in only when it is credited. All cheques issued may be presented before that.'],
      hints: ['What will the bank have to pay soon, and what can the firm not count on yet?'],
      working: [
        { title: 'Overdraft once the cheques issued are paid', text: `${r(used)} + ${r(out)} = ${r(used + out)}` },
        { title: 'Room left', text: `${r(limit)} − ${r(used + out)} = ${r(answer)}` },
      ],
      explanation: `The cheques not presented will use up a part of the limit. The ${r(wait)} not credited is no help until the bank has collected it.`,
      answer,
      errors: onlyWhole([
        err(limit - used, 'Read the room from the pass book alone.', 'The cheques already issued will still be charged to the account.', true),
        err(limit - used - out + wait, 'Counted on the cheques not yet credited.', 'The bank does not count them until it has collected the money.'),
        err(limit - used + out, 'Added the cheques issued.', 'They make the overdraft larger when they are presented.'),
        err(limit - used - out - wait, 'Deducted the cheques paid in as well.', 'They will make the overdraft smaller. Until then they change nothing.'),
        err(limit - used - 2 * out, 'Deducted the cheques issued twice.', 'The pass book does not include them yet, so they count once.'),
      ]),
    };
  },
  check(q) {
    const [limit, used, out] = amounts(q) as [number, number, number];
    return limit - (used + out);
  },
});

const fullRoute = computedTextTemplate({
  id: 'A31.pass-book-from-an-overdraft',
  conceptId: 'c4',
  difficulty: 'complex',
  build(rng) {
    const start = -rng.step(8000, 40_000, 500);
    const items = itemsFor(rng, 1, rng.int(1, 2), 1, rng.int(1, 2));
    if (items === null) return null;
    const answer = passBookBalance(start, items);
    if (Math.abs(answer) < 2000) return null;
    const mid = amendedBalance(start, items);
    const errors = signedErrors(rng, answer, [
      err(mid + sum(items.map((i) => i.bank)), 'Moved the bank’s items the wrong way.', 'Cheques not presented improve the balance in the pass book, and cheques not credited lower it.', true),
      err(-start + answer - start, 'Started from a balance in the firm’s favour.', `The cash book shows an overdraft, and ${OVER}.`),
      err(mid, 'Stopped at the amended cash book.', 'The bank’s items still separate it from the pass book.'),
      err(answer - 2 * sum(items.map((i) => i.own)), 'Moved the corrections of the cash book the wrong way.', 'The pass book already includes them as they are.'),
    ], fav, { mistake: 'Took an overdraft for money in the bank, or the reverse.', why: 'Follow the sign of the balance through every step.' });
    if (errors === null) return null;
    return {
      text: `The cash book of ${pickTrader(rng)} shows a bank **overdraft** of ${r(-start)} on 31 March 2026. The facts below explain why the pass book differs. What does the pass book show?`,
      tables: facts(items),
      hints: ['First correct the cash book. Then ask what the bank has not entered yet, or has got wrong.'],
      working: [
        { title: 'Amended cash book', text: chain(start, ownOf(items).map((i) => i.own), mid) },
        { title: 'Items of the bank', text: bankOf(items).map((i) => `${i.short} ${signed(-i.bank)}`).join('; ') },
        { title: 'Pass book', text: `${chain(mid, bankOf(items).map((i) => -i.bank), answer)}. An amount in brackets is an overdraft` },
      ],
      explanation: `The pass book shows ${answer > 0 ? `a balance of ${r(answer)} in the firm’s favour` : `an overdraft of ${r(-answer)}`}.`,
      correct: fav(answer),
      errors,
    };
  },
  check: (q) => fav(-(amounts(q)[0] as number) + sum(readFacts(q).map((f) => f.own - f.bank))),
});

const backwards = figureTemplate({
  id: 'A31.cash-book-from-the-pass-book',
  conceptId: 'c4',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const pass = rng.step(40_000, 1_10_000, 500);
    const items = itemsFor(rng, 1, 1, 1, rng.int(1, 2));
    if (items === null) return null;
    const answer = cashBookBalance(pass, items);
    if (answer < 15_000) return null;
    const mine = ownOf(items);
    const theirs = bankOf(items);
    const [b, o] = [sum(theirs.map((i) => i.bank)), sum(mine.map((i) => i.own))];
    return {
      text: `The pass book of ${pickTrader(rng)} shows a credit balance of ${r(pass)} on 31 March 2026. The facts below are found. What balance does the cash book show **before** any correction?`,
      tables: facts(items),
      hints: ['Undo each fact: start from the bank and take out what the cash book does not know.'],
      working: [
        { title: 'Put the bank’s items right', text: `${theirs.map((i) => `${i.short} ${signed(i.bank)}`).join('; ')}: amended balance ${r(pass + b)}` },
        { title: 'Take back the corrections of the cash book', text: mine.map((i) => `${i.short} ${signed(-i.own)}`).join('; ') },
        { title: 'Cash book before correction', text: chain(pass + b, mine.map((i) => -i.own), answer) },
      ],
      explanation: 'On the way back every sign is turned round. What the firm has left out is taken out of the balance again.',
      answer,
      errors: onlyWhole([
        err(pass - b + o, 'Moved every item the wrong way.', 'This is the route from the cash book to the pass book.', true),
        err(pass + b, 'Stopped at the amended cash book.', 'The question asks for the balance before correction.'),
        err(pass + b + o, 'Entered the corrections once more.', 'The amended balance includes them, so they are taken back.'),
        err(pass - b - o, 'Moved the bank’s items the wrong way.', 'Cheques not presented are to be deducted from the balance of the pass book.'),
      ]),
    };
  },
  check: (q) => (amounts(q)[0] as number) + sum(readFacts(q).map((f) => f.bank - f.own)),
});

const carried = figureTemplate({
  id: 'A31.unpresented-cheques-next-month',
  conceptId: 'c4',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const before = rng.step(8000, 24_000, 500);
    const drawn = rng.step(1_20_000, 2_40_000, 1000);
    const answer = rng.step(9000, 32_000, 500);
    const stop = rng.step(3000, 9000, 500);
    const charges = rng.step(500, 1900, 100);
    const paid = before + drawn - stop - answer + charges;
    if (Math.abs(answer - before) < 1000) return null;
    return {
      text: `On 28 February 2026, cheques of ${r(before)} had been issued but not presented. In March the cash book shows cheques issued of ${r(drawn)}. One old cheque of ${r(stop)} was stopped and cancelled in both sets of records. The payments side of the pass book for March adds up to ${r(paid)}, of which ${r(charges)} is bank charges. What amount of cheques is still unpresented on 31 March?`,
      conventions: ['Apart from the charges, all payments in the pass book are cheques of the firm.'],
      hints: ['Everything that was outstanding or issued has been paid, cancelled, or is still outstanding.'],
      working: [
        { title: 'Cheques that could be presented', text: `${r(before)} + ${r(drawn)} − ${r(stop)} = ${r(before + drawn - stop)}` },
        { title: 'Cheques paid by the bank', text: `${r(paid)} − ${r(charges)} = ${r(paid - charges)}` },
        { title: 'Still unpresented', text: r(answer) },
      ],
      explanation: 'Cheques of one month may be paid in the next, so the opening list is as important as the cheques of the month.',
      answer: unpresented(before, drawn - stop, paid - charges),
      errors: onlyWhole([
        err(Math.abs(answer - before), 'Left out the cheques of February.', 'They were presented in March or are still outstanding.', true),
        err(Math.abs(answer - charges), 'Took the bank charges for cheques.', 'They are payments of the pass book, but no cheques.'),
        err(answer + stop, 'Left out the cancelled cheque.', 'It will never be presented.'),
        err(Math.abs(answer - 2 * before), 'Deducted the cheques of February.', 'They add to the cheques that could be presented.'),
        err(answer + stop - charges, 'Left out the cancelled cheque and the charges.', 'Both change the amount.'),
      ]),
    };
  },
  check(q) {
    const [before, drawn, stop, paid, charges] = amounts(q) as [number, number, number, number, number];
    return before + drawn - stop - (paid - charges);
  },
});

// ---------------------------------------------------------------- c5: errors

const twoAccounts = figureTemplate({
  id: 'A31.current-and-savings-account',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const shown = rng.step(40_000, 90_000, 500);
    const [cheque, deposit] = [rng.step(4000, 14_000, 100), rng.step(5000, 18_000, 100)];
    const right = rng.step(3200, 8800, 100);
    const wrong = right + 100 * rng.pick([9, 18, 27, -9, -18]);
    const answer = shown + cheque - deposit + wrong - right;
    if (Math.abs(cheque - deposit) < 1000 || wrong < 1000) return null;
    return {
      text: `A firm has a current account and a savings account. The cash book shows a debit balance of ${r(shown)} for the **current** account. A cheque of ${r(cheque)} drawn on the savings account was entered as a payment from the current account. A deposit of ${r(deposit)} in the savings account was entered as a receipt of the current account. A cheque of ${r(right)} drawn on the current account was entered as ${r(wrong)}. What is the correct balance of the current account in the cash book?`,
      hints: ['Take each wrong entry out of the current account.'],
      working: [
        { title: 'Cheque on the savings account', text: `Cancel the payment: ${signed(cheque)}` },
        { title: 'Deposit in the savings account', text: `Cancel the receipt: ${signed(-deposit)}` },
        { title: 'Wrong amount', text: `${r(wrong)} in place of ${r(right)}: ${signed(wrong - right)}` },
        { title: 'Correct balance', text: chain(shown, [cheque, -deposit, wrong - right], answer) },
      ],
      explanation: 'Each account has a balance of its own. What belongs to the other account is taken out.',
      answer,
      errors: onlyWhole([
        err(shown - cheque + deposit + wrong - right, 'Moved the savings items the wrong way.', 'A payment that does not belong here is added back.', true),
        err(answer - 2 * (wrong - right), 'Moved the wrong amount the wrong way.', `The cash book shows ${wrong > right ? 'more' : 'less'} paid than the cheque says.`),
        err(answer - cheque, 'Left out the cheque on the savings account.', 'It never left the current account.'),
        err(answer + deposit, 'Left out the deposit in the savings account.', 'It never reached the current account.'),
      ]),
    };
  },
  check(q) {
    const [shown, cheque, deposit, right, wrong] = amounts(q) as [number, number, number, number, number];
    return shown + cheque - deposit - right + wrong;
  },
});

const unexplained = computedTextTemplate({
  id: 'A31.mistake-that-explains-the-gap',
  conceptId: 'c5',
  difficulty: 'complex',
  build(rng) {
    const start = rng.step(40_000, 90_000, 500);
    const [out, wait] = [rng.step(6000, 24_000, 500), rng.step(5000, 20_000, 500)];
    const half = rng.step(1200, 6200, 100);
    const more = rng.bool();
    const gap = 2 * half * (more ? 1 : -1);
    const pass = start + out - wait + gap;
    if (Math.abs(out - wait) < 500) return null;
    const cheque = (x: number) => `It added a cheque of ${r(x)} issued by the firm`;
    const deposit = (x: number) => `It deducted a deposit of ${r(x)} made by the firm`;
    const [right, flip] = more ? [cheque, deposit] : [deposit, cheque];
    return {
      text: `The amended cash book shows a debit balance of ${r(start)}. Cheques of ${r(out)} have not been presented, and cheques of ${r(wait)} have not been credited. The pass book shows a credit balance of ${r(pass)}. The rest of the difference comes from one mistake of the bank. Which mistake explains it?`,
      hints: ['Work out what the pass book should show. An entry on the wrong side counts twice.'],
      working: [
        { title: 'Expected in the pass book', text: chain(start, [out, -wait], start + out - wait) },
        { title: 'Unexplained', text: `${r(pass)} is ${r(2 * half)} too ${more ? 'high' : 'low'}` },
        { title: 'An entry on the wrong side', text: `${r(2 * half)} ÷ 2 = ${r(half)}` },
      ],
      explanation: `${more ? 'A cheque that is added and not deducted makes the balance too high' : 'A deposit that is deducted and not added makes the balance too low'} by twice its amount.`,
      correct: right(half),
      errors: [
        err(right(2 * half), 'Took the whole gap for the amount.', 'An entry on the wrong side makes a gap of twice its amount.', true),
        err(flip(half), 'Found the amount, but not the direction.', `The pass book is too ${more ? 'high' : 'low'}, and this mistake would make it too ${more ? 'low' : 'high'}.`),
        err(flip(2 * half), 'Missed both the amount and the direction.', 'Halve the gap, and ask whether the balance is too high or too low.'),
      ],
    };
  },
  check(q) {
    const [start, out, wait, pass] = amounts(q) as [number, number, number, number];
    const gap = pass - (start + out - wait);
    return `It ${gap > 0 ? 'added a cheque' : 'deducted a deposit'} of ${r(Math.abs(gap) / 2)} ${gap > 0 ? 'issued' : 'made'} by the firm`;
  },
});

// ---------------------------------------------------------------- c6: bills and standing orders

const discountedBill = figureTemplate({
  id: 'A31.discounted-bill-dishonoured',
  conceptId: 'c6',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const face = rng.step(12_000, 48_000, 1000);
    const disc = rng.step(150, 900, 50);
    const noting = rng.step(100, 600, 50);
    if (disc === noting || Math.abs(disc - noting) < face * 0.006) return null;
    return {
      text: `A firm discounted a bill of ${r(face)} with its bank and received ${r(face - disc)}. On the due date the acceptor did not pay. The bank charged the account with the bill and with noting charges of ${r(noting)}. What amount is entered on the credit side of the bank column?`,
      hints: ['What did the bank lose when the bill was not paid?'],
      working: [{ title: 'Charged by the bank', text: `${r(face)} + ${r(noting)} = ${r(face + noting)}` }],
      explanation: 'The bank expected the full amount of the bill on the due date, so it claims the full amount and its costs. The discount is not given back.',
      answer: face + noting,
      errors: onlyWhole([
        err(face - disc + noting, 'Used the amount received when the bill was discounted.', 'The discount paid for the time up to the due date. It is not returned.', true),
        err(face, 'Left out the noting charges.', 'The bank paid them and recovers them.'),
        err(face - disc, 'Took back only the money received.', 'The bank claims the bill in full, and the noting charges.'),
        err(face - noting, 'Deducted the noting charges.', 'They are one more cost for the firm.'),
        err(face + noting + disc, 'Added the discount once more.', 'It was deducted when the bill was discounted.'),
      ]),
    };
  },
  check(q) {
    const [face, , noting] = amounts(q) as [number, number, number];
    return face + noting;
  },
});

const retired = figureTemplate({
  id: 'A31.rebate-on-a-bill-paid-early',
  conceptId: 'c6',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const rate = rng.pick([6, 8, 9, 12, 15]);
    const months = rng.pick([1, 2, 3]);
    const face = rng.step(20_000, 80_000, 2000);
    const rebate = (face * rate * months) / 1200;
    const shown = rng.step(30_000, 70_000, 500);
    if (!whole(rebate) || rebate < 200) return null;
    const answer = shown + rebate;
    const interest = rng.step(300, 1500, 50);
    return {
      text: `The bank column of a cash book shows a debit balance of ${r(shown)}. A bill payable of ${r(face)} was paid through the bank ${months} ${months === 1 ? 'month' : 'months'} before it was due, under a rebate at ${rate}% a year. The cash book was credited with the full amount of the bill. Interest of ${r(interest)} credited by the bank was not entered. What is the amended balance?`,
      hints: ['What did the bank really pay for the bill?'],
      working: [
        { title: 'Rebate', text: `${r(face)} × ${rate}% × ${months}/12 = ${r(rebate)}` },
        { title: 'Amended balance', text: `${r(shown)} + ${r(rebate)} + ${r(interest)} = ${r(answer + interest)}` },
      ],
      explanation: `The bank paid only ${r(face - rebate)}, so the cash book has ${r(rebate)} too much on its credit side.`,
      answer: answer + interest,
      errors: onlyWhole([
        err(shown + interest, 'Overlooked the rebate.', 'The payment was smaller than the amount entered.', true),
        err(shown - rebate + interest, 'Deducted the rebate.', 'A payment that was too high is reduced, so the balance rises.'),
        err(shown + (face * rate) / 100 + interest, 'Took the rebate for a whole year.', `The bill was paid ${months} ${months === 1 ? 'month' : 'months'} early.`),
        err(shown + rebate - interest, 'Deducted the interest.', 'Interest credited by the bank is a receipt.'),
        err(shown + rebate, 'Left out the interest.', 'The bank has added it to the account.'),
      ]),
    };
  },
  check(q) {
    const [shown, face, interest] = amounts(q) as [number, number, number];
    return shown + interest + (face * (percents(q)[0] as number) * grab(q, /bank (\d) months?/)) / 1200;
  },
});

const CHANGE = (x: number) => `It ${x > 0 ? 'rises' : 'falls'} by ${r(Math.abs(x))}`;
const together = computedTextTemplate({
  id: 'A31.net-change-of-the-cash-book',
  conceptId: 'c6',
  difficulty: 'complex',
  build(rng) {
    const [face, disc, noting] = [rng.step(12_000, 30_000, 1000), rng.step(200, 700, 50), rng.step(100, 400, 50)];
    const premium = rng.step(3000, 9000, 500);
    const share = rng.step(14_000, 60_000, 500);
    const fee = rng.step(150, 600, 50);
    const [own, rebate] = [rng.step(24_000, 60_000, 2000), rng.step(300, 900, 50)];
    const answer = share - fee - premium - (face + noting) + rebate;
    if (Math.abs(answer) < 3000) return null;
    const errors = signedErrors(rng, answer, [
      err(answer + disc, 'Took the bill at the amount received for it.', 'The bank claims the bill in full.'),
      err(answer - 2 * rebate, 'Took the rebate for a payment.', 'It reduces a payment that was entered too high.'),
      err(answer + face + noting, 'Left out the dishonoured bill.', 'The bank has charged it to the account.', true),
      err(answer + premium, 'Left out the standing order.', 'The bank has paid the premium.'),
      err(answer - share + fee, 'Left out the dividend.', 'The bank has added it to the account.'),
    ], CHANGE, { mistake: 'Read the total change the wrong way round.', why: 'Set the receipts against the payments. The larger side gives the direction.' });
    if (errors === null) return null;
    return {
      text: 'None of the facts below is entered correctly in the cash book of a firm. How does the balance of the bank column change when the cash book is amended?',
      tables: [
        table(['Fact', 'What was found'], [
          ['(a)', `The bank collected dividends of ${r(share)} and kept ${r(fee)} for its service.`],
          ['(b)', `It paid a premium of ${r(premium)} under a standing order.`],
          ['(c)', `A bill of ${r(face)}, discounted earlier for ${r(face - disc)}, was dishonoured. Noting charges were ${r(noting)}.`],
          ['(d)', `The firm’s own bill of ${r(own)} was paid early for ${r(own - rebate)}. The cash book shows ${r(own)}.`],
        ]),
      ],
      conventions: ['The cash book has a debit balance. Facts (a) to (c) have not been entered at all.'],
      hints: ['Find the entry for each fact, and then add up the two sides.'],
      working: [
        { title: 'Receipts', text: `Dividends ${r(share)}; rebate ${r(rebate)}` },
        { title: 'Payments', text: `Service ${r(fee)}; premium ${r(premium)}; bill with noting ${r(face + noting)}` },
        { title: 'Change', text: `${r(share + rebate)} against ${r(fee + premium + face + noting)}: ${signed(answer)}` },
      ],
      explanation: `The balance ${answer > 0 ? 'rises' : 'falls'} by ${r(Math.abs(answer))}.`,
      correct: CHANGE(answer),
      errors,
    };
  },
  check(q) {
    const xs = (q.prompt.tables?.[0]?.rows ?? []).flatMap((x) => [...(x[1] ?? '').matchAll(/₹ ([\d,]*\d)/g)].map((m) => Number((m[1] ?? '').replace(/,/g, ''))));
    const [share, fee, premium, face, , noting, own, paid] = xs as [number, number, number, number, number, number, number, number];
    return CHANGE(share - fee - premium - face - noting + own - paid);
  },
});

export const figureTemplates: Template[] = [
  cashColumn, bankColumn, mixedUp, pettyRefund, behindCheque, amended, overdrawn, roomLeft, fullRoute, backwards, carried, twoAccounts, unexplained, discountedBill, retired, together,
].map((t) => twoMarks(t as Template));
