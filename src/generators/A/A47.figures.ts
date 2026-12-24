/**
 * A47 figure templates: money that can be paid out, claims of equal rank, the surplus capital method, and the maximum loss
 * method with and without a deficiency.
 */
import { capitalLayers, maximumLoss, paidByLayers, payRateably } from '@/engine/accounting/dissolution';
import type { Rng } from '../rng';
import type { Template } from '../api';
import type { McqQuestion } from '@/content/types';
import { amounts, at, err, figure, firmLine, grab, part, partnerRows, people, pick3, r, ratioText, ratiosIn, rows, sum, val, wording } from './A46.shared';

const SURPLUS = 'Cash is distributed by the surplus capital method (highest relative capital). All partners are solvent.';
const MAXIMUM = 'Cash is distributed by the maximum loss method.';
const PAID = 'All outside debts and partners’ loans have been paid.';
/** The figures of column `c` of the table of partners. */
const col = (q: McqQuestion, c = 1): number[] => (q.prompt.tables?.[0]?.rows ?? []).map((x) => Number((x[c] ?? '').replace(/[^\d]/g, '')));
const ratioOf = (q: McqQuestion): number[] => ratiosIn(q)[0] ?? [];
const namesOf = (q: McqQuestion): string[] => (q.prompt.tables?.[0]?.rows ?? []).map((x) => x[0] ?? '');

// ---------------------------------------------------------------- c6: what may be paid out

const L1 = { open: 'Bank balance on the day of dissolution', got: 'Received for assets in the first month', later: 'Expected from other assets in later months', cost: 'Expenses still to come, estimated', bill: 'Customers’ bill discounted with the bank, not yet due' } as const;
const available = figure(['A47.cash-that-can-be-paid-out', 'c6', 'easy'], (rng) => {
  const [open, got] = [rng.step(6000, 20_000, 1000), rng.step(60_000, 1_40_000, 5000)];
  const [later, cost, bill] = [rng.step(50_000, 1_20_000, 5000), rng.step(4000, 12_000, 1000), rng.step(5000, 20_000, 1000)];
  const right = open + got - cost - bill;
  if (cost === bill) return null;
  return {
    text: 'A firm is dissolved and pays out its cash step by step, as safely as possible. How much can be paid out at the end of the first month?',
    tables: [rows([[L1.open, open], [L1.got, got], [L1.later, later], [L1.cost, cost], [L1.bill, bill]])],
    conventions: ['The partners set money aside for expenses, and for the bill in full until it is met.'],
    hints: ['Money that is not yet here cannot be paid out.', 'What may still have to be paid by the firm?'],
    working: [['Money in hand', `${r(open)} + ${r(got)} = ${r(open + got)}`], ['Set aside', `${r(cost)} + ${r(bill)} = ${r(cost + bill)}`], ['To be paid out', r(right)]],
    explanation: `${r(right)}. If the customer does not pay the bill, the bank will ask the firm for the money.`,
    answer: right,
    errors: [
      err(right + bill, 'Set nothing aside for the bill.', 'The firm has to pay the bank if the customer does not.', true),
      err(right + cost, 'Set nothing aside for expenses.', 'They come before every other payment.'),
      err(right - open, 'Left out the opening balance.', 'It is money of the firm and can be paid out too.'),
      err(right + later, 'Counted money that is only expected.', 'Only money that has come in can be paid out.'),
      err(right - bill, 'Set the bill aside twice.', 'It is needed once at most.'),
    ],
  };
}, (q) => val(q, L1.open) + val(q, L1.got) - val(q, L1.cost) - val(q, L1.bill));

const freed = figure(['A47.last-payment-with-provisions-set-free', 'c6', 'medium'], (rng) => {
  const [got, planned] = [rng.step(20_000, 60_000, 1000), rng.step(5000, 12_000, 500)];
  const spent = planned - rng.step(1000, 4000, 500);
  const bill = rng.step(6000, 15_000, 1000);
  const met = rng.bool();
  const right = got + planned - spent + (met ? bill : 0);
  return {
    text: `A firm in dissolution had set aside ${r(planned)} for expenses and ${r(bill)} for a customer’s bill that it had discounted. In the last month the remaining assets bring ${r(got)}. The expenses of the whole dissolution come to ${r(spent)}, and none of them had been paid before. The customer ${met ? 'pays the bill on the due date' : 'becomes insolvent and pays nothing, so the firm pays the bank'}. How much is paid out to the partners in this month?`,
    hints: ['What was set aside and is not needed becomes free.'],
    working: [
      ['New money', r(got)],
      ['Expenses not needed', `${r(planned)} − ${r(spent)} = ${r(planned - spent)}`],
      ['Bill', met ? `${r(bill)} is free` : 'The whole amount goes to the bank'],
      ['Paid out', r(right)],
    ],
    explanation: `${r(right)}: the new money${met ? ', the amount kept for the bill' : ''} and what is left of the amount for expenses.`,
    answer: right,
    errors: [
      err(met ? right - bill : right + bill, met ? 'Forgot that the bill is met.' : 'Set the amount for the bill free.', met ? 'The customer has paid, so the firm no longer needs the money.' : 'The firm has to pay the bank, so this money is used up.', true),
      err(right - (planned - spent), 'Forgot the rest of the money for expenses.', 'Less was spent than was set aside.'),
      err(right - planned, 'Deducted the expenses from the new money.', 'They are paid out of the money that had been set aside.'),
      err(right + spent, 'Set the whole amount for expenses free.', `${r(spent)} of it is spent.`),
    ],
  };
}, (q) => {
  const [planned = NaN, bill = NaN, got = NaN, spent = NaN] = amounts(q);
  return got + planned - spent + (q.prompt.text.includes('on the due date') ? bill : 0);
});

const kind = figure(['A47.partner-takes-an-asset-in-part-payment', 'c6', 'complex'], (rng) => {
  const names = people(rng, 3);
  const ratio = pick3(rng);
  const who = rng.int(0, 2);
  const unit = rng.step(12_000, 30_000, 1000);
  const capitals = ratio.map((x) => x * unit);
  const pool = sum(ratio) * rng.step(4000, 11_000, 500);
  const mine = part(pool, ratio, who);
  const value = Math.round((mine * rng.pick([0.3, 0.4, 0.5, 0.6])) / 1000) * 1000;
  const cash = pool - value;
  const right = mine - value;
  if (value < 2000 || right < 2000) return null;
  return {
    text: `${firmLine(names, ratio)} Their firm is in dissolution, and the capitals still due are in the table. This month ${r(cash)} is ready for the partners. ${names[who]} also takes a machine at an agreed value of ${r(value)} in part payment. How much cash does ${names[who]} receive this month?`,
    tables: [partnerRows(names, ['Capital still due'], [capitals])],
    conventions: [SURPLUS, PAID],
    hints: ['Compare the capitals with the ratio. Is there any surplus capital?', 'The machine is a payment too. What is the whole amount shared this month?'],
    working: [
      ['Capitals', `Already in the ratio ${ratioText(ratio)}, so there is no surplus`],
      ['Shared this month', `${r(cash)} + ${r(value)} = ${r(pool)}`],
      [`Part of ${names[who]}`, `${r(pool)} × ${at(ratio, who)}/${sum(ratio)} = ${r(mine)}`],
      ['Cash', `${r(mine)} − ${r(value)} = ${r(right)}`],
    ],
    explanation: `${names[who]} receives ${r(right)} in cash and the machine, together ${r(mine)}.`,
    answer: right,
    errors: [
      err(part(cash, ratio, who), 'Shared the cash alone.', 'The partner with the machine would get more than the others for the same share.', true),
      err(mine, 'Paid the whole part in cash.', 'The machine is a payment on account.'),
      err(part(cash, ratio, who) - value, 'Shared the cash alone and then deducted the machine.', 'The value has to be added to the cash before it is shared.'),
      err(pool / 3, 'Divided the amount equally.', `The ratio is ${ratioText(ratio)}.`),
      err(cash / 3, 'Divided the cash equally.', `The ratio is ${ratioText(ratio)}, and the machine counts too.`),
    ],
  };
}, (q) => {
  const [cash = NaN, value = NaN] = amounts(q);
  return part(cash + value, ratioOf(q), namesOf(q).indexOf(/does (\w+) receive/.exec(q.prompt.text)?.[1] ?? '')) - value;
});

// ---------------------------------------------------------------- c1: claims of equal rank

const L2 = { first: 'Preferential debts', secured: 'Creditor with a charge on the machinery', plant: 'Received for the machinery', other: 'Received for other assets, and bank balance', open: 'Unsecured creditors' } as const;
const secured = figure(['A47.payment-to-unsecured-creditors', 'c1', 'medium'], (rng) => {
  const pct = rng.pick([40, 50, 60, 70, 75]);
  const [plant, lack, open] = [rng.step(40_000, 80_000, 5000), rng.step(10_000, 30_000, 2000), rng.step(60_000, 1_20_000, 2000)];
  const first = rng.step(5000, 20_000, 1000);
  const free = ((lack + open) * pct) / 100;
  const other = free + first;
  const right = payRateably(free, [open, lack])[0] ?? NaN;
  return {
    text: 'A firm is dissolved. The first money comes in as shown, and it is paid out at once. How much do the unsecured creditors receive now?',
    tables: [rows([[L2.first, first], [L2.secured, plant + lack], [L2.open, open], [L2.plant, plant], [L2.other, other]])],
    conventions: ['The charge covers the machinery only. For any balance the secured creditor ranks with the unsecured ones. Nothing is set aside for expenses.'],
    hints: ['Who has the first right to the money for the machinery?', 'With what amount does the secured creditor join the others?'],
    working: [
      ['Secured creditor', `${r(plant)} from the machinery, and ${r(lack)} is still owed`],
      ['Free for unsecured debts', `${r(other)} − ${r(first)} = ${r(free)}`],
      ['Debts of equal rank', `${r(open)} + ${r(lack)} = ${r(open + lack)}`],
      ['Unsecured creditors', `${r(free)} × ${r(open)}/${r(open + lack)} = ${r(right)}`],
    ],
    explanation: `They receive ${r(right)}, which is ${pct}% of their claim. The secured creditor gets the same ${pct}% on the balance of ${r(lack)}.`,
    answer: right,
    errors: [
      err(Math.min(free, open), 'Left out the balance of the secured creditor.', 'What the machinery does not cover ranks with the other unsecured debts.', true),
      err(((other + plant - first) * open) / (open + lack + plant), 'Gave the secured creditor no right to the machinery.', 'The money for the machinery goes to this creditor first.'),
      err((other * open) / (open + lack), 'Forgot the preferential debts.', 'They are paid before the unsecured creditors.'),
      err((free * open) / (open + lack + plant), 'Let the secured creditor join with the whole debt.', `${r(plant)} of it has been paid out of the machinery.`),
      err(open, 'Paid them in full.', 'The money does not reach for that yet.'),
    ],
  };
}, (q) => {
  const lack = val(q, L2.secured) - val(q, L2.plant);
  return ((val(q, L2.other) - val(q, L2.first)) * val(q, L2.open)) / (val(q, L2.open) + lack);
});

const loans = figure(['A47.partners-loans-paid-in-part', 'c1', 'easy'], (rng) => {
  const names = people(rng, 3) as [string, string, string];
  const ratio = pick3(rng);
  const pair = rng.pick([[3, 2], [2, 1], [5, 3], [4, 3], [3, 1], [1, 2], [2, 3]] as const);
  const unit = rng.step(8000, 16_000, 1000);
  const debts = [pair[0] * unit, pair[1] * unit];
  const free = sum(pair) * rng.step(2000, unit - 2000, 500);
  const owed = rng.step(20_000, 60_000, 5000);
  const right = part(free, pair, 0);
  if (at(ratio, 0) * pair[1] === at(ratio, 1) * pair[0]) return null;
  return {
    text: `${firmLine(names, ratio)} Their firm is in dissolution. It still owes ${r(owed)} to suppliers, ${r(at(debts, 0))} to ${names[0]} for a loan and ${r(at(debts, 1))} to ${names[1]} for a loan. Now ${r(owed + free)} is ready to be paid out. How much does ${names[0]} receive?`,
    hints: ['Who comes before the partners?', 'The two loans have equal rank.'],
    working: [
      ['Left after the suppliers', `${r(owed + free)} − ${r(owed)} = ${r(free)}`],
      ['Loans', `${r(at(debts, 0))} : ${r(at(debts, 1))} = ${ratioText(pair)}`],
      [names[0], `${r(free)} × ${pair[0]}/${sum(pair)} = ${r(right)}`],
    ],
    explanation: `${names[0]} receives ${r(right)}. Loans of partners share what is left in proportion to the loans, whatever the profit shares are.`,
    answer: right,
    errors: [
      err((free * at(ratio, 0)) / (at(ratio, 0) + at(ratio, 1)), 'Used the profit-sharing ratio.', 'These are loans, so the amounts lent decide.', true),
      err((free + owed) * (pair[0] * unit) / (owed + sum(debts)), 'Ranked the suppliers with the loans.', 'Outside debts are paid in full first.'),
      err(free / 2, 'Divided it equally.', 'The loans are not equal.'),
      err(free - right, `Took the part of ${names[1]}.`, `The loans stand in the ratio ${ratioText(pair)}, and ${names[0]} is the first of the two.`),
      err(Math.min(free, at(debts, 0)), `Paid ${names[0]} before ${names[1]}.`, 'Neither loan comes first.'),
    ],
  };
}, (q) => {
  const [owed = NaN, x = NaN, y = NaN, now = NaN] = amounts(q);
  return ((now - owed) * x) / (x + y);
});

// ---------------------------------------------------------------- c2: surplus capitals

/** Capitals whose amounts for each unit of profit share are all different: the highest, the middle and the lowest. */
function spread(rng: Rng): { names: string[]; ratio: number[]; units: number[]; capitals: number[]; order: number[] } {
  const ratio = pick3(rng);
  const low = rng.step(12_000, 24_000, 1000);
  const mid = low + rng.step(2000, 8000, 1000);
  const units = rng.shuffle([low, mid, mid + rng.step(2000, 8000, 1000)]);
  return { names: people(rng, 3), ratio, units, capitals: units.map((u, i) => u * at(ratio, i)), order: [0, 1, 2].sort((a, b) => at(units, b) - at(units, a)) };
}
const table = (names: readonly string[], capitals: readonly number[]) => partnerRows(names, ['Capital, after all other entries'], [capitals]);
const unitsOf = (q: McqQuestion): number[] => col(q).map((x, i) => x / at(ratioOf(q), i));

const first = wording(['A47.who-is-paid-first', 'c2', 'easy'], (rng) => {
  const s = spread(rng);
  const [top, mid, low] = s.order as [number, number, number];
  const big = s.capitals.indexOf(Math.max(...s.capitals));
  if (big === top || s.capitals.filter((x) => x === at(s.capitals, big)).length > 1) return null;
  const name = (i: number) => s.names[i] as string;
  const other = big === mid ? low : mid;
  const unit = (i: number) => `${name(i)}: ${r(at(s.capitals, i))} ÷ ${at(s.ratio, i)} = ${r(at(s.units, i))}`;
  return {
    text: `${firmLine(s.names, s.ratio)} Their firm is in dissolution. Who receives the first cash that is ready for the capitals?`,
    tables: [table(s.names, s.capitals)],
    conventions: [SURPLUS, PAID],
    hints: ['Divide each capital by the partner’s number in the ratio.'],
    working: [['Capital for one unit of profit share', [0, 1, 2].map(unit).join('; ')], ['Highest', name(top)]],
    explanation: `${name(top)} has the highest capital for each unit of profit share, and is paid alone until the next partner is level.`,
    correct: `${name(top)} alone`,
    errors: [
      err(`${name(big)} alone`, 'Looked at the size of the capital only.', 'A large capital may be right for a large share of profits. Compare the capitals for one unit.', true),
      err(`${name(other)} alone`, 'Misread the figures for one unit.', `${name(other)} has ${r(at(s.units, other))} for one unit, and ${name(top)} has ${r(at(s.units, top))}.`),
      err(`All three, ${ratioText(s.ratio)}`, 'Shared the first cash in the profit ratio.', 'That is right only when the capitals are in the profit ratio.'),
    ],
  };
}, (q) => {
  const u = unitsOf(q);
  return `${namesOf(q)[u.indexOf(Math.max(...u))]} alone`;
});

const surplus = figure(['A47.surplus-capital-of-a-partner', 'c2', 'medium'], (rng) => {
  const s = spread(rng);
  const [top, mid, low] = s.order as [number, number, number];
  const who = rng.pick([top, mid]);
  const base = at(s.units, low);
  const right = at(s.capitals, who) - base * at(s.ratio, who);
  const big = Math.min(...s.capitals);
  return {
    text: `${firmLine(s.names, s.ratio)} The firm is in dissolution. The capital of ${s.names[low]} is taken as the base, as it is the lowest for each unit of profit share. What is the surplus capital of ${s.names[who]} over this base?`,
    tables: [table(s.names, s.capitals)],
    conventions: [SURPLUS],
    hints: [`What capital would ${s.names[who]} have if it stood in the profit ratio to that of ${s.names[low]}?`],
    working: [
      ['Base for one unit', `${r(at(s.capitals, low))} ÷ ${at(s.ratio, low)} = ${r(base)}`],
      ['Proportionate capital', `${r(base)} × ${at(s.ratio, who)} = ${r(base * at(s.ratio, who))}`],
      ['Surplus', `${r(at(s.capitals, who))} − ${r(base * at(s.ratio, who))} = ${r(right)}`],
    ],
    explanation: `The surplus of ${s.names[who]} is ${r(right)}. It is paid back before the capitals that stand in the ratio.`,
    answer: right,
    errors: [
      err(Math.abs(at(s.capitals, who) - at(s.capitals, low)), 'Took the plain difference of the two capitals.', 'The base has to be brought to the profit share of the partner first.', true),
      err(at(s.units, who) - base, 'Stopped at the difference for one unit.', `${s.names[who]} has ${at(s.ratio, who)} units.`),
      err(base * at(s.ratio, who), 'Took the proportionate capital itself.', 'The surplus is what goes beyond it.'),
      err(at(s.capitals, who) - big, 'Took the smallest capital as the base for everyone.', 'The base is the lowest capital for one unit, times the units of the partner.'),
      err(Math.abs(at(s.units, who) - at(s.units, who === top ? mid : top)) * at(s.ratio, who), 'Compared with the wrong partner.', `The base is ${s.names[low]}.`),
      err(right * 2, 'Doubled the surplus.', 'The base is deducted once.'),
    ],
  };
}, (q) => {
  const [c, o, names] = [col(q), ratioOf(q), namesOf(q)];
  const [low, who] = [names.indexOf(/capital of (\w+) is taken/.exec(q.prompt.text)?.[1] ?? ''), names.indexOf(/capital of (\w+) over/.exec(q.prompt.text)?.[1] ?? '')];
  return at(c, who) - (at(c, low) * at(o, who)) / at(o, low);
});

const alone = figure(['A47.amount-paid-to-one-partner-alone', 'c2', 'complex'], (rng) => {
  const s = spread(rng);
  const [top, mid, low] = s.order as [number, number, number];
  const right = capitalLayers(s.capitals, s.ratio)[0]?.[top] ?? NaN;
  const whole = (at(s.units, top) - at(s.units, low)) * at(s.ratio, top);
  return {
    text: `${firmLine(s.names, s.ratio)} Their firm is in dissolution. How much is paid to one partner alone before a second partner receives anything?`,
    tables: [table(s.names, s.capitals)],
    conventions: [SURPLUS, PAID],
    hints: ['Find the capital for one unit of profit share for each partner.', 'The first partner is paid until the second one is level.'],
    working: [
      ['For one unit', s.names.map((n, i) => `${n} ${r(at(s.units, i))}`).join(', ')],
      ['Highest less second', `${r(at(s.units, top))} − ${r(at(s.units, mid))} = ${r(at(s.units, top) - at(s.units, mid))}`],
      [`For ${s.names[top]}`, `${r(at(s.units, top) - at(s.units, mid))} × ${at(s.ratio, top)} = ${r(right)}`],
    ],
    explanation: `${s.names[top]} receives the first ${r(right)} alone. After that ${s.names[top]} and ${s.names[mid]} share, until ${s.names[low]} is level too.`,
    answer: right,
    errors: [
      err(whole, 'Stopped after the first comparison.', `This is the surplus over ${s.names[low]}. A part of it is shared with ${s.names[mid]}.`, true),
      err(at(s.units, top) - at(s.units, mid), 'Stopped at the difference for one unit.', `${s.names[top]} has ${at(s.ratio, top)} units of profit share.`),
      err((at(s.units, mid) - at(s.units, low)) * at(s.ratio, mid), 'Took the surplus of the second partner.', `${s.names[mid]} is paid only after ${s.names[top]}.`),
      err(Math.abs(at(s.capitals, top) - at(s.capitals, mid)), 'Took the plain difference of two capitals.', 'Capitals can be compared only for equal profit shares.'),
      err((at(s.units, top) - at(s.units, mid)) * at(s.ratio, mid), 'Used the units of the second partner.', `The payment goes to ${s.names[top]}.`),
    ],
  };
}, (q) => {
  const u = unitsOf(q);
  const [a = NaN, b = NaN] = [...u].sort((x, y) => y - x);
  return (a - b) * at(ratioOf(q), u.indexOf(a));
});

// ---------------------------------------------------------------- c3: paying out by surplus capitals

const instalment = figure(['A47.share-of-an-instalment', 'c3', 'complex'], (rng) => {
  const s = spread(rng);
  const [top, mid, low] = s.order as [number, number, number];
  const layers = capitalLayers(s.capitals, s.ratio);
  const [one, two] = [sum(layers[0] ?? []), sum(layers[1] ?? [])];
  const last = sum(s.ratio) * rng.step(1000, 6000, 500);
  const cash = one + two + last;
  const who = rng.pick([top, mid]);
  const paid = paidByLayers(s.capitals, s.ratio, cash);
  const right = at(paid, who);
  const [x, y, z] = [at(layers[0] ?? [], who), at(layers[1] ?? [], who), part(last, s.ratio, who)];
  return {
    text: `${firmLine(s.names, s.ratio)} Their firm is in dissolution. ${r(cash)} is ready for the capitals, and it is the first payment on them. How much of it does ${s.names[who]} receive?`,
    tables: [table(s.names, s.capitals)],
    conventions: [SURPLUS, PAID],
    hints: ['First payment to one partner alone, then to two, then to all three.', `The base partner is ${s.names[low]}.`],
    working: [
      [`To ${s.names[top]} alone`, r(one)],
      [`To ${s.names[top]} and ${s.names[mid]}, ${at(s.ratio, top)}:${at(s.ratio, mid)}`, r(two)],
      [`To all, ${ratioText(s.ratio)}`, `${r(cash)} − ${r(one)} − ${r(two)} = ${r(last)}`],
      [s.names[who] as string, `${[x, y, z].filter((v) => v > 0).map(r).join(' + ')} = ${r(right)}`],
    ],
    explanation: `${s.names[who]} receives ${r(right)}. What is still due then stands in the profit ratio.`,
    answer: right,
    errors: [
      err(part(cash, s.ratio, who), 'Shared the whole amount in the profit ratio.', 'The surplus capitals have to be paid back first.', true),
      err((cash * at(s.capitals, who)) / sum(s.capitals), 'Shared the amount in the ratio of the capitals.', 'The later loss is borne in the profit ratio, so this leaves wrong balances.'),
      err(x + y, 'Left out the last part of the money.', `After the surplus capitals ${r(last)} is shared by all.`),
      err(at(paid, who === top ? mid : top), 'Took the amount of another partner.', `The question asks for ${s.names[who]}.`),
      err(y + part(one + last, s.ratio, who), 'Shared the first part among all partners.', `It belongs to ${s.names[top]} alone.`),
    ],
  };
}, (q) => {
  // The capitals left unpaid stand in the profit ratio once every surplus is covered.
  const [c, o] = [col(q), ratioOf(q)];
  const who = namesOf(q).indexOf(/does (\w+) receive/.exec(q.prompt.text)?.[1] ?? '');
  return at(c, who) - part(sum(c) - (amounts(q)[0] ?? NaN), o, who);
});

const atTheEnd = figure(['A47.received-in-the-whole-dissolution', 'c3', 'medium'], (rng) => {
  const s = spread(rng);
  const who = rng.int(0, 2);
  const loss = sum(s.ratio) * rng.step(2000, Math.min(...s.units) - 4000, 500);
  const cash = sum(s.capitals) - loss;
  const right = at(s.capitals, who) - part(loss, s.ratio, who);
  return {
    text: `${firmLine(s.names, s.ratio)} During the dissolution of their firm ${r(cash)} was paid out in all on the capitals, in several instalments. How much of this did ${s.names[who]} receive in all?`,
    tables: [table(s.names, s.capitals)],
    conventions: [SURPLUS, 'Everything has been realised.'],
    hints: ['How large is the loss that remains, and how is a loss shared?'],
    working: [
      ['Capitals', r(sum(s.capitals))],
      ['Loss', `${r(sum(s.capitals))} − ${r(cash)} = ${r(loss)}`],
      [`Part of ${s.names[who]}`, `${r(loss)} × ${at(s.ratio, who)}/${sum(s.ratio)} = ${r(part(loss, s.ratio, who))}`],
      ['Received', `${r(at(s.capitals, who))} − ${r(part(loss, s.ratio, who))} = ${r(right)}`],
    ],
    explanation: `${s.names[who]} received ${r(right)}. The order of the payments does not change the end: each partner bears a share of the loss in the profit ratio.`,
    answer: right,
    errors: [
      err(part(cash, s.ratio, who), 'Shared the cash in the profit ratio.', 'The loss is shared in this ratio, and not the money paid out.', true),
      err((cash * at(s.capitals, who)) / sum(s.capitals), 'Shared the cash in the ratio of the capitals.', 'Then the loss would follow the capitals, and not the profit shares.'),
      err(at(s.capitals, who) - loss / 3, 'Divided the loss equally.', `The ratio is ${ratioText(s.ratio)}.`),
      err(at(s.capitals, who), 'Forgot the loss.', 'Less was paid out than the capitals.'),
      err(part(loss, s.ratio, who), 'Gave the share of the loss.', 'This is the part of the capital that is lost.'),
    ],
  };
}, (q) => {
  const [c, o] = [col(q), ratioOf(q)];
  const who = namesOf(q).indexOf(/did (\w+) receive/.exec(q.prompt.text)?.[1] ?? '');
  return at(c, who) - part(sum(c) - (amounts(q)[0] ?? NaN), o, who);
});

// ---------------------------------------------------------------- c4 and c5: the maximum loss method

const biggest = figure(['A47.amount-of-the-maximum-loss', 'c4', 'easy'], (rng) => {
  const s = spread(rng);
  const reserve = sum(s.ratio) * rng.step(1000, 4000, 500);
  const debts = rng.step(20_000, 50_000, 1000);
  const now = rng.step(8000, 40_000, 1000);
  const right = sum(s.capitals) + reserve - now;
  return {
    text: `${firmLine(s.names, s.ratio)} Their firm is in dissolution. A general reserve of ${r(reserve)} has not been divided yet. The first ${r(debts + now)} that comes in pays the last outside debts of ${r(debts)}, and the rest is ready for the partners. What is the maximum loss that the partners have to reckon with now?`,
    tables: [partnerRows(s.names, ['Capital in the balance sheet'], [s.capitals])],
    conventions: [MAXIMUM, 'There are no loans of partners.'],
    hints: ['Suppose that no more money ever comes in.', 'What are the partners owed in all?'],
    working: [
      ['Owed to the partners', `${r(sum(s.capitals))} + ${r(reserve)} = ${r(sum(s.capitals) + reserve)}`],
      ['Ready for them', `${r(debts + now)} − ${r(debts)} = ${r(now)}`],
      ['Maximum loss', r(right)],
    ],
    explanation: `The maximum loss is ${r(right)}: all that the partners are owed, less the money they can receive today.`,
    answer: right,
    errors: [
      err(right - debts, 'Counted the money for the outside debts too.', 'It does not reach the partners.', true),
      err(right - reserve, 'Left out the reserve.', 'It belongs to the partners like their capitals.'),
      err(right + now, 'Deducted no cash.', 'What is paid today cannot be lost any more.'),
      err(right + debts, 'Added the outside debts.', 'They have been paid and are no claim of the partners.'),
      err(right - 2 * reserve, 'Deducted the reserve.', 'A reserve adds to the claims of the partners.'),
    ],
  };
}, (q) => {
  const [reserve = NaN, all = NaN, debts = NaN] = amounts(q);
  return sum(col(q)) + reserve - (all - debts);
});

const byLoss = figure(['A47.payment-by-maximum-loss', 'c4', 'medium'], (rng) => {
  const s = spread(rng);
  const who = rng.int(0, 2);
  const low = Math.min(...s.units);
  const loss = sum(s.ratio) * rng.step(low - 8000, low - 1000, 500);
  const cash = sum(s.capitals) - loss;
  const right = maximumLoss(s.capitals, s.ratio, cash, s.capitals).payments[who] ?? NaN;
  return {
    text: `${firmLine(s.names, s.ratio)} Their firm is in dissolution, and ${r(cash)} is ready for the first payment on the capitals. How much does ${s.names[who]} receive now?`,
    tables: [table(s.names, s.capitals)],
    conventions: [MAXIMUM, PAID],
    hints: ['Assume that nothing more comes in. How much is lost then?', 'Deduct the share of this loss from the capital.'],
    working: [
      ['Maximum loss', `${r(sum(s.capitals))} − ${r(cash)} = ${r(loss)}`],
      [`Part of ${s.names[who]}`, `${r(loss)} × ${at(s.ratio, who)}/${sum(s.ratio)} = ${r(part(loss, s.ratio, who))}`],
      ['Payment', `${r(at(s.capitals, who))} − ${r(part(loss, s.ratio, who))} = ${r(right)}`],
    ],
    explanation: `${s.names[who]} receives ${r(right)}. No capital falls below nothing, so no deficiency has to be shared.`,
    answer: right,
    errors: [
      err(part(cash, s.ratio, who), 'Shared the cash in the profit ratio.', 'The method shares the possible loss in this ratio, and not the cash.', true),
      err((cash * at(s.capitals, who)) / sum(s.capitals), 'Shared the cash in the ratio of the capitals.', 'Possible losses are borne in the profit ratio.'),
      err(cash / 3, 'Divided the cash equally.', 'Neither the capitals nor the profit shares are equal.'),
      err(at(s.capitals, who) - loss / 3, 'Divided the loss equally.', `The ratio is ${ratioText(s.ratio)}.`),
      err(part(loss, s.ratio, who), 'Gave the share of the loss.', 'This part of the capital stays unpaid for now.'),
    ],
  };
}, (q) => {
  const [c, o] = [col(q), ratioOf(q)];
  const who = namesOf(q).indexOf(/does (\w+) receive/.exec(q.prompt.text)?.[1] ?? '');
  return at(c, who) - part(sum(c) - (amounts(q)[0] ?? NaN), o, who);
});

const short = figure(['A47.payment-with-a-possible-deficiency', 'c5', 'complex'], (rng) => {
  const names = people(rng, 3);
  const ratio = pick3(rng);
  const pair = rng.pick([[3, 2], [2, 1], [5, 3], [4, 3], [5, 4]] as const);
  const unit = rng.step(16_000, 30_000, 2000);
  const capitals = [pair[0] * unit, pair[1] * unit, rng.step(4000, 14_000, 1000)];
  const loss = sum(ratio) * rng.step(8000, 24_000, 500);
  const cash = sum(capitals) - loss;
  const lack = part(loss, ratio, 2) - at(capitals, 2);
  if (cash < 8000 || lack < 2000 || lack % sum(pair) !== 0) return null;
  const x = maximumLoss(capitals, ratio, cash, capitals);
  if (x.rounds.length !== 1 || Math.min(at(x.payments, 0), at(x.payments, 1)) < 2000 || at(ratio, 0) * pair[1] === at(ratio, 1) * pair[0]) return null;
  const right = at(x.payments, 0);
  const before = at(x.after, 0);
  return {
    text: `${firmLine(names, ratio)} Their firm is in dissolution, and ${r(cash)} is ready for the first payment on the capitals. How much does ${names[0]} receive now?`,
    tables: [table(names, capitals)],
    conventions: [MAXIMUM, PAID, 'A debit balance that would arise is shared by the other partners in the ratio of the capitals in the table (Garner v Murray).'],
    hints: ['Find the maximum loss and take each share off the capital.', 'One capital is too small for its share. Who bears what is missing?'],
    working: [
      ['Maximum loss', `${r(sum(capitals))} − ${r(cash)} = ${r(loss)}`],
      ['After the loss', `${names[0]} ${r(before)}, ${names[1]} ${r(at(x.after, 1))}, ${names[2]} −${r(lack)}`],
      ['Debit balance shared', `${ratioText(pair)}: ${names[0]} bears ${r(part(lack, pair, 0))}`],
      ['Payment', `${r(before)} − ${r(part(lack, pair, 0))} = ${r(right)}`],
    ],
    explanation: `${names[0]} receives ${r(right)}, ${names[1]} ${r(at(x.payments, 1))}, and ${names[2]} nothing yet.`,
    answer: right,
    errors: [
      err(before, 'Stopped before the debit balance was shared.', `The payments would then come to more than ${r(cash)}.`, true),
      err(before - (lack * at(ratio, 0)) / (at(ratio, 0) + at(ratio, 1)), 'Shared the debit balance in the profit ratio.', 'The question says that the capitals decide.'),
      err(before - lack / 2, 'Divided the debit balance equally.', 'The capitals are not equal.'),
      err(part(cash, ratio, 0), 'Shared the cash in the profit ratio.', 'The method shares the possible loss, and not the cash.'),
      err(before - lack, `Charged ${names[0]} with the whole debit balance.`, `${names[1]} bears a part of it.`),
    ],
  };
}, (q) => {
  const [c, o] = [col(q), ratioOf(q)];
  const loss = sum(c) - (amounts(q)[0] ?? NaN);
  return at(c, 0) - part(loss, o, 0) - ((part(loss, o, 2) - at(c, 2)) * at(c, 0)) / (at(c, 0) + at(c, 1));
});

const next = figure(['A47.later-instalment-by-maximum-loss', 'c5', 'medium'], (rng) => {
  const s = spread(rng);
  const who = rng.int(0, 2);
  const o = s.ratio;
  const was = sum(o) * rng.step(Math.min(...s.units) - 5000, Math.min(...s.units) - 1000, 500);
  const paid = maximumLoss(s.capitals, o, sum(s.capitals) - was, s.capitals).payments;
  const cash = sum(o) * rng.step(2000, 6000, 500);
  const still = s.capitals.map((c, i) => c - at(paid, i));
  const loss = sum(still) - cash;
  const right = maximumLoss(still, o, cash, s.capitals).payments[who] ?? NaN;
  if (loss <= 0) return null;
  return {
    text: `${firmLine(s.names, o)} In the dissolution of their firm a first instalment has been paid on the capitals. Now a second one of ${r(cash)} is ready. How much of it does ${s.names[who]} receive?`,
    tables: [partnerRows(s.names, ['Capital at first', 'Paid in the first instalment'], [s.capitals, paid])],
    conventions: [MAXIMUM, PAID],
    hints: ['Begin with what is still due to each partner.', 'Then find the maximum loss once more.'],
    working: [
      ['Still due', s.names.map((n, i) => `${n} ${r(at(still, i))}`).join(', ')],
      ['Maximum loss', `${r(sum(still))} − ${r(cash)} = ${r(loss)}`],
      [s.names[who] as string, `${r(at(still, who))} − ${r(part(loss, o, who))} = ${r(right)}`],
    ],
    explanation: `${s.names[who]} receives ${r(right)}. After the first instalment the balances stood in the profit ratio, so the second one is simply shared ${ratioText(o)}.`,
    answer: right,
    errors: [
      err((cash * at(s.capitals, who)) / sum(s.capitals), 'Shared the cash in the ratio of the first capitals.', 'The balances have changed, and possible losses follow the profit ratio.', true),
      err(cash / 3, 'Divided the cash equally.', `The ratio is ${ratioText(o)}.`),
      err(right + at(paid, who), 'Added the first instalment.', 'The question asks for the second instalment only.'),
      err(Math.abs(at(s.capitals, who) - part(sum(s.capitals) - cash, o, who)), 'Started from the first capitals again.', 'What has been paid is no longer due.'),
      err(part(cash, o, (who + 1) % 3), 'Took the share of another partner.', `${at(o, who)}/${sum(o)} belongs to ${s.names[who]}.`),
      err(part(cash, o, (who + 2) % 3), 'Took the share of another partner.', `${at(o, who)}/${sum(o)} belongs to ${s.names[who]}.`),
    ],
  };
}, (q) => {
  const still = col(q, 1).map((c, i) => c - at(col(q, 2), i));
  const who = namesOf(q).indexOf(/does (\w+) receive/.exec(q.prompt.text)?.[1] ?? '');
  return at(still, who) - part(sum(still) - grab(q, /second one of ₹ ([\d,]+)/), ratioOf(q), who);
});

export const figureTemplates: Template[] = [available, freed, kind, secured, loans, first, surplus, alone, instalment, atTheEnd, biggest, byLoss, short, next];
