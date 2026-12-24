/**
 * A85 figure templates: provisions, debts and stock seen again after the year-end, dividends, events before and after approval,
 * the corrected profit, and the current part of a loan whose covenant was broken. Each `check` works from the printed question.
 */
import type { Template } from '../api';
import { RUPEES, amounts, err, figureTemplate, money, percents, rupees, val } from '../C/costing.shared';
import { IND_AS, pickCompany, twoMarks, whole } from './A84.shared';

const APPROVED = 'The board approved the accounts for 2026-27 on 28 May 2027.';
const BOTH = 'Ind AS 10 and AS 4 give the same answer here.';
const NO_TAX = 'Leave out tax.';

// ---------------------------------------------------------------- c2: adjusting events, one at a time

const claim = figureTemplate({
  id: 'A85.claim-settled-before-approval',
  conceptId: 'c2',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const more = rng.bool();
    const provided = 20_000 * rng.int(15, 60);
    const gap = 10_000 * rng.int(5, 24);
    const fixed = more ? provided + gap : provided - gap;
    const fees = 5000 * rng.int(4, 12);
    if (gap > provided * 0.6) return null;
    return {
      text: `In January 2027 a machine of ${pickCompany(rng)} hurt a visitor. In its draft accounts of 31 March 2027 the company provided ${rupees(provided)} for damages. On 22 April 2027 a court fixed them at ${rupees(fixed)}. For work done in April the lawyers charged ${rupees(fees)}. ${APPROVED} By what sum does the profit of 2026-27 ${more ? 'fall' : 'rise'} against the draft?`,
      conventions: [NO_TAX, BOTH],
      hints: ['What does the ruling tell about 31 March 2027?', 'Compare the damages with what has been provided.'],
      working: [{ title: 'Change in the provision', text: more ? `${rupees(fixed)} − ${rupees(provided)} = ${rupees(gap)}` : `${rupees(provided)} − ${rupees(fixed)} = ${rupees(gap)}` }],
      explanation: 'The accident happened before the year-end, so the duty existed on 31 March. The ruling shows how large it was, and the provision is brought to that sum. The lawyers’ work of April is a cost of the next year.',
      answer: gap,
      errors: [
        err(fixed, 'Took the whole of the damages.', 'A part of them is in the draft already.', true),
        err(provided, 'Took the provision.', 'It is only brought to the sum that the court fixed.'),
        err(more ? gap + fees : Math.abs(gap - fees), 'Counted the lawyers’ fee for April.', 'That work was done in the next year.'),
        err(provided + fixed, 'Added the damages and the provision.', 'The provision is a part of the same cost.'),
      ],
    };
  },
  check(q) {
    const [provided, fixed] = amounts(q) as [number, number];
    return Math.abs(fixed - provided);
  },
});

const customer = figureTemplate({
  id: 'A85.customer-who-went-bankrupt',
  conceptId: 'c2',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const debt = 20_000 * rng.int(25, 100);
    const pays = rng.pick([20, 25, 30, 40]);
    const had = 10_000 * rng.int(4, 30);
    const lost = (debt * (100 - pays)) / 100;
    const answer = lost - had;
    if (answer < 30_000 || !whole(answer)) return null;
    return {
      text: `On 31 March 2027 a customer owed ${pickCompany(rng)} ${rupees(debt)}. The draft accounts hold an allowance of ${rupees(had)} against this debt. On 6 May 2027 the customer was declared bankrupt after a year of trouble, and it is now expected to pay ${pays}% of the debt. ${APPROVED} What further loss is charged in 2026-27?`,
      conventions: [NO_TAX, BOTH],
      hints: ['How much of the debt will not come in?', 'A part of the loss is in the draft already.'],
      working: [
        { title: 'Expected loss', text: `${rupees(debt)} × ${100 - pays}% = ${rupees(lost)}` },
        { title: 'Further loss', text: `${rupees(lost)} − ${rupees(had)} = ${rupees(answer)}` },
      ],
      explanation: 'The bankruptcy confirms that the customer was in trouble on 31 March. So the loss belongs to 2026-27, as far as it is not provided for.',
      answer,
      errors: [
        err(lost, 'Left out the allowance.', 'That part of the loss has been charged in the draft.', true),
        err(debt - had, 'Took the whole debt as lost.', `The customer is expected to pay ${pays}% of it.`),
        err((debt * pays) / 100, 'Took the part that will be paid.', 'The loss is the part that will not be paid.'),
        err(((debt - had) * (100 - pays)) / 100, 'Took the allowance off the debt first.', 'The loss is worked on the whole debt, and the allowance is a part of that loss.'),
      ],
    };
  },
  check(q) {
    const [debt, had] = amounts(q) as [number, number];
    return debt - had - (debt * percents(q)[0]!) / 100;
  },
});

const prices = figureTemplate({
  id: 'A85.price-that-moved-in-april',
  conceptId: 'c3',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const debt = rng.bool();
    const n = 100 * rng.int(20, 90);
    const at = debt ? rng.int(86, 96) : 10 * rng.int(12, 60);
    const later = debt ? at + rng.int(4, 9) : at - 10 * rng.int(2, Math.max(2, Math.floor(at / 40)));
    const first = debt ? at - rng.int(2, 7) : at + 10 * rng.pick([-4, -3, -2, 2, 3, 4]);
    if (first <= 0 || first === later || later <= 0) return null;
    const who = pickCompany(rng);
    return {
      text: debt
        ? `${who} bought parts abroad for US$ ${rupees(n).slice(2)} on 10 February 2027, when a dollar cost ${rupees(first)}. The sum is still owed. A dollar cost ${rupees(at)} on 31 March 2027 and ${rupees(later)} on 28 May 2027, when the board approved the accounts. At what amount is the debt shown on 31 March 2027?`
        : `${who} bought ${rupees(n).slice(2)} shares of a listed company on 10 February 2027 at ${rupees(first)} each, and shows them at fair value. The price was ${rupees(at)} on 31 March 2027 and ${rupees(later)} on 28 May 2027, when the board approved the accounts. At what amount are they shown on 31 March 2027?`,
      conventions: [IND_AS],
      hints: ['When did the price move?'],
      working: [{ title: 'At the price of 31 March', text: `${rupees(n).slice(2)} × ${rupees(at)} = ${rupees(n * at)}` }],
      explanation: 'A price that moves after the year-end says nothing about the last day of the year. So this is a non-adjusting event. A material change is disclosed.',
      answer: n * at,
      errors: [
        err(n * later, 'Took the price on the day of approval.', 'The price moved after the year-end.', true),
        err(n * first, 'Took the price on the day of purchase.', 'The price on 31 March counts.'),
        err((n * (at + later)) / 2, 'Took the middle of two prices.', 'The price on 31 March counts.'),
        err((n * (at + first)) / 2, 'Took the middle of the first two prices.', 'The price on 31 March counts.'),
      ],
    };
  },
  check(q) {
    const units = Number((/(?:US\$ |bought )([\d,]+)/.exec(q.prompt.text)?.[1] ?? '').replace(/,/g, ''));
    return units * amounts(q)[1]!;
  },
});

const stock = figureTemplate({
  id: 'A85.stock-sold-and-stock-lost',
  conceptId: 'c2',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const a = 20_000 * rng.int(10, 40);
    const price = a - 10_000 * rng.int(4, Math.floor(a / 40_000) + 3);
    const sell = 2000 * rng.int(3, 12);
    const b = 20_000 * rng.int(6, 30);
    const rest = 50_000 * rng.int(20, 60);
    const all = a + b + rest;
    if (price - sell < a * 0.3) return null;
    return {
      text: `The closing stock of ${pickCompany(rng)} on 31 March 2027 cost ${rupees(all)}. Lot A, which cost ${rupees(a)}, was sold in April 2027 for ${rupees(price)}, and the sale cost ${rupees(sell)}. Its price had been low since February. Lot B, which cost ${rupees(b)}, was destroyed by a flood on 3 May 2027 and was not insured. The rest will sell above cost. ${APPROVED} At what value is the closing stock shown?`,
      conventions: [BOTH],
      hints: ['Which of the two events tells something about 31 March?', 'Lot A is worth its price less the cost of selling.'],
      working: [
        { title: 'Lot A at net realisable value', text: `${rupees(price)} − ${rupees(sell)} = ${rupees(price - sell)}` },
        { title: 'Write-down', text: `${rupees(a)} − ${rupees(price - sell)} = ${rupees(a - price + sell)}` },
        { title: 'Closing stock', text: `${rupees(all)} − ${rupees(a - price + sell)} = ${rupees(all - a + price - sell)}` },
      ],
      explanation: 'The sale in April shows what lot A could bring on 31 March, so its value is adjusted. The flood came after the year-end. Lot B was there on 31 March and stays at cost. A material loss is disclosed.',
      answer: all - a + price - sell,
      errors: [
        err(all - a + price - sell - b, 'Took off lot B as well.', 'The flood came after the year-end, so it is a non-adjusting event.', true),
        err(all, 'Left lot A at cost.', 'The sale shows that it was worth less on 31 March.'),
        err(all - a + price, 'Left out the cost of the sale.', 'Net realisable value is the price less the cost of selling.'),
        err(all - b, 'Took off lot B, and left lot A at cost.', 'It is the other way round: the sale adjusts, and the flood does not.'),
      ],
    };
  },
  check(q) {
    const [all, a, price, sell] = amounts(q) as [number, number, number, number];
    return all - (a - (price - sell));
  },
});

const machine = figureTemplate({
  id: 'A85.price-of-a-machine-agreed-later',
  conceptId: 'c2',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [day, months] = rng.pick([['1 July 2026', 9], ['1 October 2026', 6], ['1 January 2027', 3]] as const);
    const life = rng.pick([5, 8, 10]);
    const first = 40_000 * rng.int(20, 90);
    const final = first + 40_000 * rng.int(2, 9) * (rng.bool() ? 1 : -1);
    const dep = (x: number) => (x * months) / (12 * life);
    const answer = final - dep(final);
    if (!whole(answer, dep(final), dep(first)) || final < first * 0.6) return null;
    return {
      text: `${pickCompany(rng)} got a machine and put it to use on ${day}. The price was still being discussed, and the draft accounts take it at ${rupees(first)}. On 12 May 2027 both sides agreed on ${rupees(final)}. The machine is depreciated on the straight line over ${life} years, with no residual value. ${APPROVED} What is its carrying amount on 31 March 2027?`,
      conventions: ['Depreciation is worked by the month.', BOTH],
      hints: ['Does the agreement of May say something about a purchase of the year?', `Depreciate for ${months} months.`],
      working: [
        { title: 'Cost', text: `${rupees(final)}, as agreed in May` },
        { title: 'Depreciation', text: `${rupees(final)} ÷ ${life} × ${months}/12 = ${rupees(dep(final))}` },
        { title: 'Carrying amount', text: `${rupees(final)} − ${rupees(dep(final))} = ${rupees(answer)}` },
      ],
      explanation: 'The machine was bought in the year. A price that is settled before the accounts are approved is an adjusting event, for the cost and for the depreciation on it.',
      answer,
      errors: [
        err(first - dep(first), 'Left the price of the draft.', 'The price agreed in May belongs to a purchase of the year.', true),
        err(final - dep(first), 'Corrected the cost, and not the depreciation.', 'Depreciation is worked on the corrected cost.'),
        err(final - final / life, 'Charged depreciation for a whole year.', `The machine was in use for ${months} months.`),
        err(final, 'Left out depreciation.', 'The machine has been in use since the day stated.'),
      ],
    };
  },
  check(q) {
    const final = amounts(q)[1]!;
    const months = q.prompt.text.includes('1 July 2026') ? 9 : q.prompt.text.includes('1 October 2026') ? 6 : 3;
    const years = Number(/over (\d+) years/.exec(q.prompt.text)?.[1]);
    return final * (1 - months / 12 / years);
  },
});

const invented = figureTemplate({
  id: 'A85.invented-sales-found-in-may',
  conceptId: 'c2',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const sales = 50_000 * rng.int(8, 40);
    const margin = rng.pick([20, 25, 30, 40]);
    const other = 10_000 * rng.int(6, 25);
    const cost = (sales * (100 - margin)) / 100;
    if (!whole(cost)) return null;
    return {
      text: `On 14 May 2027 the auditor found that a manager of ${pickCompany(rng)} had entered sales of ${rupees(sales)} on 30 March 2027 that never took place. The goods had been in the store all the time, but were left out of the closing stock. The company earns a gross profit of ${margin}% on sales. The manager also stole ${rupees(other)} from the cash box on 9 April 2027. ${APPROVED} By how much does the profit of 2026-27 fall against the draft?`,
      conventions: [NO_TAX, BOTH],
      hints: ['Take back the sales. Then ask what happens to the closing stock.', 'When was the cash stolen?'],
      working: [
        { title: 'Sales taken back', text: rupees(sales) },
        { title: 'Goods added to the closing stock', text: `${rupees(sales)} × ${100 - margin}% = ${rupees(cost)}` },
        { title: 'Fall in profit', text: `${rupees(sales)} − ${rupees(cost)} = ${rupees(sales - cost)}` },
      ],
      explanation: 'A fraud of the year that is found before the approval shows that the draft is wrong, so the draft is corrected. The theft of April is an event of the next year.',
      answer: sales - cost,
      errors: [
        err(sales, 'Took back the sales, and did not add the goods to the stock.', 'The goods are still there, at their cost.', true),
        err(sales - cost + other, 'Added the theft of April.', 'It took place after the year-end.'),
        err(cost, 'Took the cost of the goods.', 'The fall in profit is the gross profit on the invented sales.'),
        err((sales * margin) / (100 + margin), 'Took the rate of profit as a rate on cost.', `The ${margin}% is worked on sales.`),
      ],
    };
  },
  check(q) {
    return (amounts(q)[0]! * percents(q)[0]!) / 100;
  },
});

// ---------------------------------------------------------------- c4: dividends

const R = { open: 'Retained earnings on 1 April 2026', profit: 'Profit after tax for 2026-27', old: 'Final dividend for 2025-26, declared by the shareholders in August 2026', now: 'Final dividend for 2026-27, recommended by the board on 28 May 2027' } as const;
const retained = figureTemplate({
  id: 'A85.retained-earnings-and-dividends',
  conceptId: 'c4',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const open = 50_000 * rng.int(30, 120);
    const profit = 50_000 * rng.int(20, 90);
    const old = 25_000 * rng.int(8, 24);
    const now = 25_000 * rng.int(8, 30);
    if (old === now || now > profit || Math.abs(old - now) < 50_000) return null;
    const answer = open + profit - old;
    return {
      text: `${pickCompany(rng)} has the figures below. What are its retained earnings in the balance sheet of 31 March 2027?`,
      tables: [money([[R.open, open], [R.profit, profit], [R.old, old], [R.now, now]])],
      conventions: ['The board approved the accounts on 28 May 2027.', BOTH],
      hints: ['On which day did each dividend become a duty of the company?'],
      working: [{ title: 'Retained earnings', text: `${rupees(open)} + ${rupees(profit)} − ${rupees(old)} = ${rupees(answer)}` }],
      explanation: 'A dividend is a liability once it has been declared. On 31 March 2027 nobody had declared the dividend for 2026-27, so it is only disclosed in the notes. It will lower the retained earnings of the next year.',
      answer,
      errors: [
        err(answer - now, 'Deducted the dividend recommended in May.', 'It was not owed on 31 March, so it is only disclosed.', true),
        err(open + profit - now, 'Deducted the new dividend in place of the old one.', 'The dividend declared in August 2026 left the company in this year.'),
        err(open + profit, 'Deducted no dividend.', 'The dividend declared in August 2026 belongs to this year.'),
        err(profit - old, 'Left out the opening balance.', 'Retained earnings of earlier years are still there.'),
      ],
    };
  },
  check(q) {
    return val(q, R.open) - val(q, R.old) + val(q, R.profit);
  },
});

// ---------------------------------------------------------------- c1: which side of the approval

const D = {
  a: 'Goods sold in 2026. Customer bankrupt on 16 April 2027',
  b: 'Goods sold in March 2027. Customer bankrupt on 24 May 2027',
  c: 'Goods sold in February 2027. Customer bankrupt on 20 June 2027',
  d: 'Goods sold in April 2027. Customer bankrupt on 18 May 2027',
} as const;
const dates = figureTemplate({
  id: 'A85.before-or-after-approval',
  conceptId: 'c1',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [a, b, c, d] = rng.shuffle([1, 2, 3, 4]).map((k) => 5000 * (k * rng.int(5, 9) + rng.int(1, 4))) as [number, number, number, number];
    const answer = a + b;
    if (new Set([a, b, c, d]).size < 4 || c === d) return null;
    return {
      text: `${pickCompany(rng)} lost the sums below because customers went bankrupt. The board approved the accounts for the year ended 31 March 2027 on 28 May 2027, and the shareholders adopted them on 12 August 2027. What loss is charged in the accounts for 2026-27?`,
      tables: [money(rng.shuffle([[D.a, a], [D.b, b], [D.c, c], [D.d, d]] as [string, number][]))],
      conventions: ['No allowance has been made for these debts. None was known to be at risk before the customer went bankrupt.', NO_TAX],
      hints: ['Up to which day does a company look for events?', 'Was the debt there on 31 March?'],
      working: [
        { title: 'Counted', text: `Debts of 31 March 2027, with news before 28 May 2027: ${rupees(a)} + ${rupees(b)} = ${rupees(answer)}` },
        { title: 'Left out', text: `${rupees(c)}: the news came after the approval. ${rupees(d)}: there was no such debt on 31 March.` },
      ],
      explanation: 'The time to look at ends when the board approves the accounts, and not when the shareholders adopt them. An event in that time adjusts the accounts only if it tells something about 31 March.',
      answer,
      errors: [
        err(answer + c, 'Looked for events up to the meeting of the shareholders.', 'The time ends when the board approves the accounts.', true),
        err(answer + d, 'Counted a debt that arose in April.', 'It did not exist on 31 March.'),
        err(answer + c + d, 'Took all four losses.', 'One came to light after the approval, and one debt arose in April.'),
        err(a, 'Counted the news of April only.', 'News up to 28 May counts.'),
      ],
    };
  },
  check(q) {
    return val(q, D.a) + val(q, D.b);
  },
});

// ---------------------------------------------------------------- c7 and c3: several events at once

const ADJUST = [
  ['Damages for an accident of 2026 above the provision, fixed by a court', 'court'],
  ['Loss on a debt of 31 March from a customer who went bankrupt in April', 'debt'],
  ['Stolen money of the year 2026-27, found in May', 'fraud'],
  ['Stock of 31 March that had to be sold below cost in April', 'stock'],
] as const;
const DISCLOSE = [
  ['Plant destroyed by a fire on 9 April', 'fire'],
  ['Fall in the price of listed shares since 31 March', 'shares'],
  ['Rise in a dollar debt since 31 March, as the rupee fell', 'dollar'],
  ['Claim for an accident of 20 April', 'claim'],
] as const;

const disclosed = figureTemplate({
  id: 'A85.effects-that-are-only-disclosed',
  conceptId: 'c7',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const no = rng.shuffle([...DISCLOSE]).slice(0, 2 + (rng.bool() ? 1 : 0));
    const yes = rng.shuffle([...ADJUST]).slice(0, 4 - no.length + (rng.bool() ? 1 : 0));
    const x = () => 10_000 * rng.int(12, 90);
    const [xs, ys] = [no.map(x), yes.map(x)];
    const sum = (v: number[]) => v.reduce((s, y) => s + y, 0);
    const answer = sum(xs);
    if (new Set([...xs, ...ys]).size < xs.length + ys.length || answer === sum(ys)) return null;
    return {
      text: `Before the board of ${pickCompany(rng)} approved the accounts for the year ended 31 March 2027 on 28 May 2027, the matters below became known. Each is material. What total of losses is disclosed in the notes without being charged in 2026-27?`,
      tables: [money(rng.shuffle([...no.map(([l], i): [string, number] => [l, xs[i]!]), ...yes.map(([l], i): [string, number] => [l, ys[i]!])]))],
      conventions: [IND_AS],
      hints: ['For each matter ask: did its cause exist on 31 March?'],
      working: [
        { title: 'Causes that arose after 31 March', text: `${xs.map((v) => rupees(v)).join(' + ')} = ${rupees(answer)}` },
        { title: 'Charged in 2026-27', text: ys.map((v) => rupees(v)).join(', ') },
      ],
      explanation: 'An event whose cause arose after the year-end does not change the figures. If it is material, its nature and an estimate of its effect are disclosed.',
      answer,
      errors: [
        err(answer + sum(ys), 'Took all of them.', 'Matters whose cause existed on 31 March are charged, and not only disclosed.', true),
        err(sum(ys), 'Took the losses that are charged.', 'The question asks for those that are only disclosed.'),
        err(answer - xs[0]!, `Left out this line: ${no[0]![0]}.`, 'Its cause arose after 31 March.'),
        err(answer + ys[0]!, `Counted this line as well: ${yes[0]![0]}.`, 'Its cause existed on 31 March, so it is charged.'),
      ],
    };
  },
  check(q) {
    return DISCLOSE.reduce((s, [l]) => s + (val(q, l) || 0), 0);
  },
});

const GAIN = 'Refund that a supplier agreed in April on goods bought in 2026 and sold in that year';
const corrected = figureTemplate({
  id: 'A85.profit-after-all-events',
  conceptId: 'c3',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const draft = 50_000 * rng.int(60, 160);
    const yes = rng.shuffle([...ADJUST]).slice(0, 2);
    const no = rng.shuffle([...DISCLOSE]).slice(0, 2);
    const x = () => 10_000 * rng.int(12, 80);
    const [a, b, c, d, g] = [x(), x(), x(), x(), 10_000 * rng.int(5, 30)];
    const answer = draft - a - b + g;
    if (new Set([a, b, c, d, g]).size < 5 || Math.abs(c + d - a - b) < 20_000) return null;
    return {
      text: `The draft accounts of ${pickCompany(rng)} for the year ended 31 March 2027 show a profit before tax of ${rupees(draft)}. Before the board approved them on 28 May 2027, the matters below became known. None is in the draft. What is the correct profit before tax?`,
      tables: [money([...rng.shuffle([[yes[0]![0], a], [yes[1]![0], b], [no[0]![0], c], [no[1]![0], d]] as [string, number][]), [GAIN, g]])],
      conventions: [IND_AS, 'All of them are losses but the last, which is income.'],
      hints: ['Which causes existed on 31 March?', 'A gain can be an adjusting event too.'],
      working: [
        { title: 'Losses of the year', text: `${rupees(a)} + ${rupees(b)} = ${rupees(a + b)}` },
        { title: 'Income of the year', text: rupees(g) },
        { title: 'Correct profit', text: `${rupees(draft)} − ${rupees(a + b)} + ${rupees(g)} = ${rupees(answer)}` },
      ],
      explanation: 'Events that tell something about the year change its profit, whether they are good or bad. The two others arose after the year-end and are disclosed.',
      answer,
      errors: [
        err(draft - a - b - c - d + g, 'Charged all four losses.', 'Two of them arose after 31 March.', true),
        err(draft - a - b, 'Left out the refund.', 'Good news about the year counts as well.'),
        err(draft - c - d + g, 'Charged the losses that arose after the year-end, and left out the others.', 'It is the other way round.'),
        err(draft - a - b - g, 'Deducted the refund.', 'A refund from a supplier is income.'),
        err(draft + g, 'Charged none of the losses.', 'Two of them have their cause in the year.'),
      ],
    };
  },
  check(q) {
    return amounts(q)[0]! - ADJUST.reduce((s, [l]) => s + (val(q, l) || 0), 0) + val(q, GAIN);
  },
});

// ---------------------------------------------------------------- c6: the current part of a loan

const BREACH = 'In February 2027 it broke a covenant, and since then the bank may ask for the whole loan at any time.';
const CASES = [
  { all: true, text: `${BREACH} On 20 April 2027 the bank agreed not to ask for it.`, why: 'On 31 March the company had no right to put off payment. What the bank agreed in April comes too late.' },
  { all: true, text: `${BREACH} On 25 March 2027 the bank gave it six months to put things right, and will not ask for the loan in that time.`, why: 'The bank gave less than twelve months from the year-end. So the whole loan could fall due within twelve months.' },
  { all: true, text: `${BREACH} On 2 May 2027 another bank agreed to lend it the money for ten years.`, why: 'On 31 March the company had no right to put off payment. A new loan that is agreed later does not change this.' },
  { all: false, text: `${BREACH} On 25 March 2027 the bank gave it until 30 June 2028 to put things right, and will not ask for the loan in that time.`, why: 'The bank gave more than twelve months from the year-end, and did so by that day. So only the instalment falls due within twelve months.' },
  { all: false, text: 'A covenant will be tested for the first time on the figures of 30 September 2027, and the company expects to fail the test.', why: 'A covenant that has to be met only after the year-end does not change the class of the loan on 31 March. The risk is disclosed.' },
  { all: false, text: 'All covenants were met on 31 March 2027. On 15 April 2027 the company broke one, and the bank may now ask for the whole loan at any time.', why: 'The covenant was broken after the year-end. On 31 March the company still had the right to put off payment. The breach is disclosed if it is material.' },
] as const;
const loan = figureTemplate({
  id: 'A85.loan-with-a-broken-covenant',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const all = rng.bool();
    const c = rng.pick(CASES.filter((x) => x.all === all));
    const part = 100_000 * rng.int(4, 15);
    const total = part * rng.int(4, 8);
    const other = 50_000 * rng.int(10, 50);
    const answer = other + (all ? total : part);
    return {
      text: `${pickCompany(rng)} follows Ind AS. On 31 March 2027 it owes a bank ${rupees(total)}, of which ${rupees(part)} has to be paid by 31 March 2028 and the rest in later years. ${c.text} Its other current liabilities are ${rupees(other)}. The board approves the accounts on 28 May 2027. What are the total current liabilities on 31 March 2027?`,
      hints: ['On 31 March 2027, did the company have the right to put off payment for at least twelve months?'],
      working: [
        { title: 'Current part of the loan', text: all ? `The whole loan: ${rupees(total)}` : `The instalment: ${rupees(part)}` },
        { title: 'Current liabilities', text: `${rupees(all ? total : part)} + ${rupees(other)} = ${rupees(answer)}` },
      ],
      explanation: c.why,
      answer,
      errors: [
        err(other + (all ? part : total), all ? 'Took only the instalment as current.' : 'Took the whole loan as current.', c.why, true),
        err(other, 'Left out the loan.', 'The instalment falls due within twelve months in any case.'),
        err(all ? total : part, 'Left out the other current liabilities.', 'The question asks for the total.'),
        err(other + total + part, 'Counted the instalment twice.', 'It is a part of the loan.'),
        err(other + total - part, 'Took the later instalments.', 'The first instalment falls due within twelve months, so it is current.'),
      ],
    };
  },
  check(q) {
    const t = q.prompt.text;
    const [total, part, other] = amounts(q) as [number, number, number];
    const saved = t.includes('until 30 June 2028') || t.includes('tested for the first time') || t.includes('All covenants were met');
    return other + (saved ? part : total);
  },
});

export const figureTemplates: Template[] = [claim, customer, prices, stock, machine, invented, retained, dates, disclosed, corrected, loan].map(twoMarks);
