/**
 * E26 figure templates: the gain on a treasury bill, a sale before maturity, discounting a trade bill, clearing
 * between banks, and the shortfall of reserves after a withdrawal. Every wrong option is the exact
 * result of a named slip; each verify reworks the answer from the printed figures by another route.
 */
import { toDecimals } from '@/engine/math/round';
import type { Difficulty, McqQuestion } from '@/content/types';
import { formatRupees, roundTo } from '@/engine/math/money';
import { rich, table } from '@/content/rich';
import type { Template } from '../api';
import type { Rng } from '../rng';
import { answerText, cellsOf, err, numericMcq, readNumber, RUPEES, rupeesIn, shows, textMcq, withRetries, type McqBody, type OptionFormat } from '../shared/objective';
import { builders } from './E24.builders';

const { meta } = builders('E26');
const rs = formatRupees;
const whole = (x: number) => Math.abs(x - Math.round(x)) < 1e-7;
const near = (a: number, b: number) => Math.abs(a - b) < 1e-6;

const figure = (name: string, conceptId: string, difficulty: Difficulty, build: (rng: Rng) => McqBody | null, verify: (q: McqQuestion) => boolean): Template<McqQuestion> => ({
  ...meta(name, conceptId, difficulty),
  generate: withRetries(build, 40),
  verify,
});

const HOLDERS = ['A temple trust', 'A school', 'An insurance firm', 'A housing society', 'A charity', 'A sports club'] as const;
const price = (p: number) => `₹ ${toDecimals(p, 2)}`;
const PAPER_RULE = 'A treasury bill pays no interest. It is sold below face value and repaid at face value. The prices are examples.';

// ---------------------------------------------------------------- c6: treasury bills

export const gainTemplate = figure(
  'tbill-gain',
  'c6',
  'easy',
  (rng) => {
    const face = rng.step(200000, 2000000, 100000);
    const p = 100 - rng.int(4, 26) / 4;
    const paid = (face * p) / 100;
    const gain = face - paid;
    if (!whole(paid)) return null;
    const say = (pays: number, gains: number) => `Pays ${rs(pays)} and gains ${rs(gains)}`;
    return textMcq(rng, {
      prompt: rich(`${rng.pick(HOLDERS)} buys treasury bills with a face value of ${rs(face)} at ${price(p)} for each ₹ 100 and holds them until they are repaid. How much does it pay, and how much does it gain?`),
      conventions: [PAPER_RULE],
      hints: ['It pays the price now and receives the face value later. The gain is the difference.'],
      working: [
        { title: 'Paid', text: `${rs(face)} × ${toDecimals(p, 2)} ÷ 100 = ${rs(paid)}` },
        { title: 'Gain', text: `${rs(face)} − ${rs(paid)} = ${rs(gain)}` },
      ],
      explanation: `The bills cost ${rs(paid)} and bring in ${rs(face)}, a gain of ${rs(gain)}.`,
      correct: say(paid, gain),
      errors: [
        err(say(face, gain), 'Thought that face value is paid now and interest is added later.', 'A treasury bill pays no interest; the buyer pays less than face value and gets face value back.', true),
        err(say(paid, face), 'Took the whole sum repaid as gain.', 'The buyer first gets back what was paid; only the rest is gain.'),
        err(say(face + gain, gain), 'Added the discount to the price.', 'A discount lowers the price below face value.'),
      ],
    });
  },
  (q) => {
    const [face = NaN, p = NaN] = [rupeesIn(q.prompt.text)[0], rupeesIn(q.prompt.text)[1]];
    const [pays = NaN, gains = NaN] = rupeesIn(answerText(q));
    return near(gains, (face / 100) * (100 - p)) && near(pays + gains, face);
  },
);

export const resaleTemplate = figure(
  'tbill-resale',
  'c6',
  'medium',
  (rng) => {
    const face = rng.step(200000, 2000000, 100000);
    const first = 100 - rng.int(12, 28) / 4;
    const second = first + rng.int(3, 12) / 4;
    if (second >= 99.5) return null;
    const v = (p: number) => (face * p) / 100;
    if (![first, second].every((p) => whole(v(p)))) return null;
    const [a, b] = rng.pick([['Lalit', 'Mumtaz'], ['Preeti', 'Gopal'], ['Yusuf', 'Anjali'], ['Devika', 'Sahil']] as const);
    return numericMcq(rng, {
      prompt: rich(`${a} buys treasury bills of face value ${rs(face)} at ${price(first)} for each ₹ 100 and later sells them to ${b} at ${price(second)} for each ₹ 100. ${b} holds them until they are repaid. How much does ${b} gain?`),
      conventions: [PAPER_RULE, 'Ignore charges.'],
      hints: [`What did ${b} pay, and what does ${b} receive?`],
      working: [
        { title: `${b} pays`, text: `${rs(face)} × ${toDecimals(second, 2)} ÷ 100 = ${rs(v(second))}` },
        { title: `${b} receives`, text: rs(face) },
        { title: 'Gain', text: `${rs(face)} − ${rs(v(second))} = ${rs(face - v(second))}` },
      ],
      explanation: `The total discount of ${rs(face - v(first))} is shared: ${a} earns ${rs(v(second) - v(first))} and ${b} earns ${rs(face - v(second))}.`,
      answer: face - v(second),
      errors: [
        err(face - v(first), 'Gave the whole discount from first sale to repayment.', `${b} bought at the higher price, so earns only the part that was left.`, true),
        err(v(second) - v(first), `Gave the gain of ${a}.`, `The question asks for the gain of ${b}.`),
        err((face - v(first)) / 2, 'Shared the discount equally.', 'Each holder’s share depends on the price at the sale between them.'),
        err(face - v(second) + (face - v(first)), 'Added the two discounts together.', 'Each discount is measured from face value; they overlap.'),
      ],
      format: RUPEES,
    });
  },
  (q) => {
    const [face = NaN, , , second = NaN] = rupeesIn(q.prompt.text);
    return shows(q, face - (face / 100) * second);
  },
);

export const discountTemplate = figure(
  'bill-discount',
  'c6',
  'medium',
  (rng) => {
    const face = rng.step(100000, 900000, 20000);
    const rate = rng.pick([6, 8, 9, 10, 12]);
    const months = rng.pick([2, 3, 4, 6]);
    const d = (face * rate * months) / 1200;
    if (!whole(d)) return null;
    return numericMcq(rng, {
      prompt: rich(`${rng.pick(['A yarn seller', 'A tool maker', 'A leather trader', 'A paper merchant'])} holds an accepted bill for ${rs(face)} due in ${months} months. A bank discounts it at ${rate}% a year. How much does the seller receive today?`),
      conventions: ['Discount = face value × yearly rate × months ÷ 12. There are no other charges.'],
      hints: ['Find the discount for the months left, then take it from the face value.'],
      working: [
        { title: 'Discount', text: `${rs(face)} × ${rate}% × ${months}/12 = ${rs(d)}` },
        { title: 'Received', text: `${rs(face)} − ${rs(d)} = ${rs(face - d)}` },
      ],
      explanation: `The bank keeps ${rs(d)} for waiting ${months} months and pays ${rs(face - d)} today.`,
      answer: face - d,
      errors: [
        err(face * (1 - rate / 100), 'Took a full year’s discount.', `The bill has only ${months} months to run.`, true),
        err(face + d, 'Added the discount.', 'A discount is taken off; the seller gets less than face value for early payment.'),
        err(face, 'Ignored the discount.', 'The bank is paid for giving the money early.'),
        err(face - d / months, 'Took one month’s discount.', `The bank waits ${months} months for its money.`),
      ],
      format: RUPEES,
    });
  },
  (q) => {
    const face = rupeesIn(q.prompt.text)[0] ?? NaN;
    const months = Number(/due in (\d+) months/.exec(q.prompt.text)?.[1]);
    const rate = Number(/at (\d+)% a year/.exec(q.prompt.text)?.[1]);
    // Interest on the amount paid out plus that amount must come back to the face value: check through the discount.
    const got = readNumber(answerText(q));
    return near(((face - got) * 1200) / (rate * months), face);
  },
);

// ---------------------------------------------------------------- c3: clearing through the central bank

export const clearingTemplate = figure(
  'clearing',
  'c3',
  'medium',
  (rng) => {
    const [a, b, c] = rng.shuffle(['Ganga Bank', 'Mandovi Bank', 'Periyar Bank', 'Betwa Bank', 'Teesta Bank']) as [string, string, string];
    const x = [0, 0, 0, 0].map(() => rng.step(20, 90, 5)) as [number, number, number, number];
    const gets = x[0] + x[1];
    const pays = x[2] + x[3];
    const net = gets - pays;
    if (Math.abs(net) < 10 || Math.abs(net) === gets || Math.abs(net) === pays) return null;
    const say = (n: number) => `${n > 0 ? 'Rises' : 'Falls'} by ${rs(Math.abs(n))} crore`;
    const only = x[0] - x[2];
    const list = [
      err(say(-net), 'Turned the direction round.', `Cheques ${a} has received are paid **to** it by the other banks; cheques drawn on it are paid **by** it.`.replace(/\*\*/g, ''), true),
      err(say(gets), 'Counted only what is due to the bank.', 'Cheques drawn on it have to be paid as well.'),
      err(say(-pays), 'Counted only what the bank has to pay.', 'It is also owed money on the cheques it has received.'),
      ...(only !== 0 && only !== net ? [err(say(only), `Settled with ${b} alone.`, `Cheques between ${a} and ${c} are cleared as well.`)] : []),
    ];
    return textMcq(rng, {
      prompt: rich(`At the end of a day these cheques are cleared through the banks’ accounts with the central bank. What happens to the balance of **${a}** with the central bank?`, [
        table(['Cheques received by', 'Drawn on', '₹ crore'], [
          [a, b, String(x[0])],
          [a, c, String(x[1])],
          [b, a, String(x[2])],
          [c, a, String(x[3])],
        ]),
      ]),
      conventions: ['The bank on which a cheque is drawn pays the bank that has received it. Only the net amount moves.'],
      hints: [`Add what others owe ${a}, add what ${a} owes them, and take the difference.`],
      working: [
        { title: `Due to ${a}`, text: `${x[0]} + ${x[1]} = ${rs(gets)} crore` },
        { title: `Due from ${a}`, text: `${x[2]} + ${x[3]} = ${rs(pays)} crore` },
        { title: 'Net', text: say(net) },
      ],
      explanation: `${a} is to receive ${rs(gets)} crore and pay ${rs(pays)} crore, so its balance ${say(net).toLowerCase()}. No cash changes hands: the central bank only adjusts the accounts.`,
      correct: say(net),
      errors: list,
    });
  },
  (q) => {
    const bank = /balance of \*\*(.+?)\*\*/.exec(q.prompt.text)?.[1];
    let net = 0;
    for (let r = 0; r < 4; r++) {
      const [to, from, v] = cellsOf(q, r);
      if (to === bank) net += Number(v);
      if (from === bank) net -= Number(v);
    }
    const text = answerText(q);
    return readNumber(text) === Math.abs(net) && text.startsWith(net > 0 ? 'Rises' : 'Falls');
  },
);

// ---------------------------------------------------------------- c6: why banks need call money

const CR: OptionFormat = { dp: 0, text: (n) => `${rs(n)} crore`, roundingNote: 'Amounts in the options are rounded to the nearest whole ₹ crore.' };

export const shortfallTemplate = figure(
  'call-need',
  'c6',
  'complex',
  (rng) => {
    const deposits = rng.step(2000, 9000, 500);
    const r = rng.pick([0.1, 0.12, 0.15, 0.2]);
    const out = rng.step(100, 600, 50);
    const held = deposits * r;
    const need = (deposits - out) * r;
    const answer = need - (held - out);
    if (out >= held || !whole(answer) || !whole(need)) return null;
    return numericMcq(rng, {
      prompt: rich(`A bank has deposits of ${CR.text(deposits)} and holds exactly the required reserve of ${roundTo(r * 100, 0)}% of deposits. Customers then draw out ${CR.text(out)} in cash. How much must the bank borrow overnight in the call money market to meet the requirement again?`),
      conventions: ['The cash is paid out of the reserve. The required percentage applies to deposits after the withdrawal, and is an example, not the current one.'],
      hints: ['Both the reserve held and the reserve required have fallen, but not by the same amount.'],
      working: [
        { title: 'Reserve left', text: `${CR.text(held)} − ${CR.text(out)} = ${CR.text(held - out)}` },
        { title: 'Reserve required now', text: `${roundTo(r * 100, 0)}% × ${CR.text(deposits - out)} = ${CR.text(need)}` },
        { title: 'Shortfall', text: `${CR.text(need)} − ${CR.text(held - out)} = ${CR.text(answer)}` },
      ],
      explanation: `The withdrawal takes ${CR.text(out)} out of the reserve but lowers the requirement by only ${CR.text(out * r)}, so ${CR.text(answer)} must be borrowed.`,
      answer,
      errors: [
        err(out, 'Borrowed the whole amount drawn out.', 'Deposits have fallen, so the reserve required has fallen too.', true),
        err(out * r, 'Gave the fall in the reserve required.', 'That fall reduces the need; the need itself is the rest of the withdrawal.'),
        err(need, 'Gave the whole reserve required now.', 'The bank still holds part of it.'),
        err(held - out, 'Gave the reserve that is left.', 'The question asks for what is missing.'),
        err(out * (1 + r), 'Added the fall in the requirement to the withdrawal.', 'A lower requirement makes the shortfall smaller.'),
      ],
      format: CR,
    });
  },
  (q) => {
    const [deposits = NaN, out = NaN] = rupeesIn(q.prompt.text);
    const r = Number(/reserve of (\d+)%/.exec(q.prompt.text)?.[1]) / 100;
    // Each rupee drawn out leaves the bank short by the part of it that was not held as reserve.
    return deposits > out && shows(q, out - out * r);
  },
);
