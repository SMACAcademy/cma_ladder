/**
 * A50 figure templates: shares without an agreement, contributions, current accounts, filing dates, penalties, the figures of the
 * two statements, and what a former partner receives.
 */
import type { McqQuestion } from '@/content/types';
import type { Template } from '../api';
import { LAW, lastFirstYearEnd, latePenalty } from './A50.shared';
import { amounts, at, err, figure, listed, part, partnerRows, people, percents, pick3, r, ratioText, ratiosIn, rows, sum, whole, wording } from './A46.shared';

const nums = (q: McqQuestion, c = 1): number[] => (q.prompt.tables?.[0]?.rows ?? []).map((x) => Number((x[c] ?? '').replace(/[^\d]/g, '')));
const place = (q: McqQuestion, re: RegExp): number => (q.prompt.tables?.[0]?.rows ?? []).findIndex((x) => x[0] === re.exec(q.prompt.text)?.[1]);
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'] as const;

// ---------------------------------------------------------------- c1 and c2: partners and contributions

const creditors = figure(['A50.what-the-creditors-can-get', 'c1', 'medium'], (rng) => {
  const [a, b] = people(rng, 2) as [string, string];
  const [given, agreed] = [rng.step(2_00_000, 4_00_000, 50_000), rng.step(2_00_000, 4_00_000, 50_000)];
  const open = rng.step(40_000, 1_20_000, 10_000);
  const assets = rng.step(3_00_000, 6_00_000, 10_000);
  const debts = assets + open + rng.step(50_000, 2_00_000, 10_000);
  return {
    text: `A limited liability partnership is wound up. Its assets bring ${r(assets)} after all costs, and its debts are ${r(debts)}. ${a} has paid the agreed contribution of ${r(given)}. ${b} had to contribute ${r(agreed)} but has paid only ${r(agreed - open)}, and is solvent. Nobody has acted wrongly. How much can the creditors get in all?`,
    hints: ['What belongs to the business, counting its claims against the partners?'],
    working: [['Still due', `${r(agreed)} − ${r(agreed - open)} = ${r(open)}`], ['For the creditors', `${r(assets)} + ${r(open)} = ${r(assets + open)}`]],
    explanation: `${r(assets + open)}. The debts are met out of the property of the LLP. The unpaid contribution is a part of it, but private property of the partners is not.`,
    answer: assets + open,
    errors: [
      err(debts, 'Made the partners liable for everything.', 'That is the rule in a firm under the Act of 1932.', true),
      err(assets, 'Forgot the unpaid contribution.', `${b} owes it to the LLP under the agreement.`),
      err(assets + given + agreed, 'Added the contributions once more.', 'What was paid in went into the assets long ago.'),
      err(assets + (debts - assets) / 2, 'Let one partner pay half of the shortfall.', 'Partners do not answer for the debts as such.'),
    ],
  };
}, (q) => at(amounts(q), 0) + at(amounts(q), 3) - at(amounts(q), 4));

const equal = figure(['A50.share-without-an-agreement', 'c2', 'easy'], (rng) => {
  const names = people(rng, 3) as [string, string, string];
  const c = rng.shuffle([rng.step(1_00_000, 1_60_000, 20_000), rng.step(2_00_000, 2_60_000, 20_000), rng.step(3_00_000, 4_00_000, 20_000)]);
  const profit = 3 * rng.step(60_000, 1_40_000, 5000);
  const salary = 12 * rng.step(1000, 3000, 500);
  const k = rng.int(0, 2);
  return {
    text: `${listed(names)} are the partners of an LLP. Their agreement says nothing about profits, interest or pay. The profit of the year is ${r(profit)}. ${names[0]} works full time for the LLP and asks for ${r(salary / 12)} a month. How much of the profit belongs to ${names[k]}?`,
    tables: [partnerRows(names, ['Contribution'], [c])],
    hints: ['The First Schedule to the LLP Act fills the gaps of an agreement.'],
    working: [['Shares', 'No agreement: equal shares, no pay, no interest'], ['Share', `${r(profit)} ÷ 3 = ${r(profit / 3)}`]],
    explanation: `${r(profit / 3)}. Without an agreement the partners share equally, whatever they have contributed.`,
    answer: profit / 3,
    errors: [
      err(part(profit, c, k), 'Used the ratio of the contributions.', 'The Schedule gives equal shares.', true),
      err((profit - salary) / 3 + (k === 0 ? salary : 0), `Allowed a salary to ${names[0]}.`, 'No partner is paid for working in the business unless this is agreed.'),
      err((profit - sum(c) * 0.06) / 3 + at(c, k) * 0.06, 'Allowed interest at 6% on the contributions.', 'The Schedule gives no interest on contributions.'),
      err(profit / 2, 'Shared among two partners only.', 'There are three partners.'),
    ],
  };
}, (q) => at(amounts(q), 0) / 3);

const due = figure(['A50.contribution-still-to-be-paid', 'c2', 'easy'], (rng) => {
  const [a] = people(rng, 1) as [string];
  const cost = rng.step(1_00_000, 2_00_000, 10_000);
  const worth = cost + rng.pick([-1, 1]) * rng.step(10_000, 40_000, 5000);
  const cash = rng.step(50_000, 1_50_000, 10_000);
  const open = rng.step(40_000, 1_20_000, 10_000);
  const all = worth + cash + open;
  return {
    text: `Under the agreement of an LLP, ${a} has to contribute ${r(all)}, partly in kind. ${a} brings in a machine that was bought for ${r(cost)}. For the LLP it is valued at ${r(worth)} by a professional whom the rules allow to value it. ${a} has also paid ${r(cash)} in cash. How much does ${a} still have to contribute?`,
    hints: ['At which value does a contribution in kind count?'],
    working: [['Contributed', `${r(worth)} + ${r(cash)} = ${r(worth + cash)}`], ['Still due', `${r(all)} − ${r(worth + cash)} = ${r(open)}`]],
    explanation: `${r(open)}. A contribution in kind counts at its value for the LLP, and this value is shown in the accounts.`,
    answer: open,
    errors: [
      err(all - cost - cash, 'Counted the machine at its old cost.', 'Its value when it is contributed matters.', true),
      err(all - cash, 'Left out the machine.', 'Property is a contribution as well.'),
      err(all - worth, 'Left out the cash.', 'It has been paid already.'),
    ],
  };
}, (q) => at(amounts(q), 0) - at(amounts(q), 2) - at(amounts(q), 3));

const current = figure(['A50.current-account-at-the-end', 'c2', 'medium'], (rng) => {
  const [a] = people(rng, 1) as [string];
  const given = rng.step(2_00_000, 5_00_000, 50_000);
  const rate = rng.pick([6, 8, 10]);
  const open = rng.step(8000, 40_000, 1000);
  const month = rng.step(4000, 10_000, 1000);
  const share = rng.step(50_000, 1_20_000, 2000);
  const drawn = rng.step(60_000, 1_20_000, 5000);
  const interest = (given * rate) / 100;
  const right = open + interest + 12 * month + share - drawn;
  if (right < 15_000) return null;
  return {
    text: `In an LLP the contributions are fixed, and all other entries go to current accounts. ${a} has contributed ${r(given)}. The current account of ${a} has a credit balance of ${r(open)} at the start of the year. The agreement allows interest of ${rate}% on contributions and a remuneration of ${r(month)} a month to ${a}. The share of ${a} in the remaining profit is ${r(share)}. ${a} has drawn ${r(drawn)}. What is the balance of the current account at the end of the year?`,
    conventions: ['Interest is allowed for the full year. No part of the interest or the remuneration was paid out besides the drawings.'],
    hints: ['Four credits stand against one debit.'],
    working: [
      ['Interest', `${r(given)} × ${rate}% = ${r(interest)}`],
      ['Remuneration', `${r(month)} × 12 = ${r(12 * month)}`],
      ['Balance', `${r(open)} + ${r(interest)} + ${r(12 * month)} + ${r(share)} − ${r(drawn)} = ${r(right)}`],
    ],
    explanation: `A credit balance of ${r(right)}. The contribution stays at ${r(given)} in an account of its own.`,
    answer: right,
    errors: [
      err(right + given, 'Added the contribution.', 'It is fixed and stands in a separate account.', true),
      err(right - 11 * month, 'Credited one month of remuneration.', 'It is due for twelve months.'),
      err(right - open, 'Left out the opening balance.', 'It is still due to the partner.'),
      err(right + 2 * drawn, 'Added the drawings.', 'They are debited.'),
      err(right - interest, 'Left out the interest.', 'The agreement allows it.'),
    ],
  };
}, (q) => {
  const [given = NaN, open = NaN, month = NaN, share = NaN, drawn = NaN] = amounts(q);
  return open + (given * (percents(q)[0] ?? NaN)) / 100 + 12 * month + share - drawn;
});

// ---------------------------------------------------------------- c3: dates

const ASKS = [
  { what: 'the annual return in Form 11 be filed with the Registrar', right: '30 May', why: 'The annual return is due within sixty days from the end of the financial year.' },
  { what: 'the Statement of Account and Solvency be prepared', right: '30 September', why: 'The statement is prepared within six months from the end of the financial year.' },
  { what: 'the Statement of Account and Solvency be filed in Form 8', right: '30 October', why: 'The LLP has six months to prepare it, up to 30 September, and thirty more days to file it.' },
] as const;
const dates = wording(['A50.last-day-for-a-return', 'c3', 'easy'], (rng) => {
  const ask = rng.pick(ASKS);
  const y = rng.int(2023, 2027);
  const other = ASKS.filter((x) => x !== ask);
  return {
    text: `The financial year of an LLP ends on 31 March ${y}. By which day at the latest must ${ask.what}?`,
    conventions: ['The authorities have not extended any date.'],
    hints: ['Sixty days, six months, and thirty days more.'],
    working: [['Rule', ask.why], ['Last day', `${ask.right} ${y}`]],
    explanation: `${ask.right} ${y}. ${ask.why}`,
    correct: `${ask.right} ${y}`,
    errors: [
      ...other.map((x, i) => err(`${x.right} ${y}`, 'Mixed up two duties.', x.why, i === 0 || undefined)),
      err(`30 June ${y}`, 'Counted three months.', 'None of the three duties has a term of three months.'),
      err(`31 December ${y}`, 'Counted nine months.', 'None of the three duties has a term of nine months.'),
    ],
  };
}, (q) => {
  const y = /March (\d{4})/.exec(q.prompt.text)?.[1];
  return `${/Form 11/.test(q.prompt.text) ? '30 May' : /Form 8/.test(q.prompt.text) ? '30 October' : '30 September'} ${y}`;
});

const first = wording(['A50.end-of-the-first-financial-year', 'c3', 'medium'], (rng) => {
  const m = rng.int(4, 12);
  const y = rng.int(2021, 2026);
  const day = rng.int(2, 27);
  const end = lastFirstYearEnd(m, y);
  const [late, next] = [m > 9, y + 1];
  return {
    text: `An LLP is incorporated on ${day} ${MONTHS[m - 1]} ${y}. The partners want the first financial year to be as long as the Act allows. On which day does it end?`,
    hints: ['Every financial year ends on the same day of March. Was the LLP formed after 30 September?'],
    working: [['Rule', 'A financial year ends on 31 March. An LLP formed after 30 September may let the first one run on to 31 March one year later.'], ['Here', `Incorporated ${late ? 'after' : 'by'} 30 September: 31 March ${end}`]],
    explanation: late ? `31 March ${end}. The LLP was formed after 30 September, so the first year need not end already on 31 March ${next}.` : `31 March ${end}. The longer first year is open only to an LLP formed after 30 September.`,
    correct: `31 March ${end}`,
    errors: [
      err(`31 March ${late ? next : end + 1}`, late ? 'Took the next 31 March.' : 'Allowed the longer first year.', late ? 'It would be allowed too, but it is not the longest first year.' : 'It is only for an LLP formed after 30 September.', true),
      err(`31 December ${late ? y + 1 : y}`, 'Used the calendar year.', 'The financial year of an LLP ends on 31 March.'),
      err(`30 September ${y + 1}`, 'Took the day that decides on the longer year.', 'It only separates the two cases.'),
      err(`${day - 1} ${MONTHS[m - 1]} ${y + 1}`, 'Counted twelve months.', 'The year ends on 31 March and not after a fixed time.'),
    ],
  };
}, (q) => {
  const [, m = '', y = ''] = /on \d+ (\w+) (\d{4})/.exec(q.prompt.text) ?? [];
  const d = MONTHS.indexOf(m as (typeof MONTHS)[number]);
  return `31 March ${Number(y) + (d < 9 ? 1 : 2)}`;
});

// ---------------------------------------------------------------- c4: penalties

const lateText = (days: number, k: string): string =>
  `An LLP files its Statement of Account and Solvency ${days} days late. It has ${k} designated partners, and it is neither a small nor a start-up LLP. How much is the penalty under section 34 in all, for the LLP and the designated partners together?`;
const penalty = figure(['A50.penalty-for-a-late-statement', 'c4', 'medium'], (rng) => {
  const days = rng.int(35, 480);
  const k = rng.pick([2, 3]);
  const p = latePenalty(days);
  const day = LAW.penaltyPerDay;
  return {
    text: lateText(days, k === 2 ? 'two' : 'three'),
    conventions: ['The failure was not put right within the time that frees from the penalty. Fees for late filing are not counted.'],
    hints: ['One amount for each day, for the LLP and for each designated partner.', 'Is a maximum reached?'],
    working: [['For the LLP', `${days} × ${r(day)} = ${r(p.llp)}`], ['For each designated partner', r(p.partner)], ['Together', `${r(p.llp)} + ${k} × ${r(p.partner)} = ${r(p.llp + k * p.partner)}`]],
    explanation: `${r(p.llp + k * p.partner)}. No maximum is reached: it is ${r(LAW.penaltyMaxLlp)} for the LLP and ${r(LAW.penaltyMaxPartner)} for each designated partner.`,
    answer: p.llp + k * p.partner,
    errors: [
      err(p.llp, 'Counted the LLP only.', 'Each designated partner is liable as well.', true),
      err(k * p.partner, 'Counted the designated partners only.', 'The LLP is liable as well.'),
      err(2 * p.llp, 'Counted one amount for all designated partners.', 'Each of them is liable.'),
      err(LAW.penaltyMaxLlp + k * LAW.penaltyMaxPartner, 'Took the highest amounts.', 'They are reached only after a much longer delay.'),
      err((k + 2) * p.llp, 'Counted one person too many.', `There are ${k} designated partners and the LLP.`),
    ],
  };
}, (q) => Number(/(\d+) days late/.exec(q.prompt.text)?.[1]) * 100 * (/three/.test(q.prompt.text) ? 4 : 3));

const capped = figure(['A50.penalty-after-a-long-delay', 'c4', 'complex'], (rng) => {
  const days = rng.int(540, 1400);
  const k = rng.pick([2, 3]);
  const p = latePenalty(days);
  const day = days * LAW.penaltyPerDay;
  return {
    text: lateText(days, k === 2 ? 'two' : 'three'),
    conventions: ['The failure was not put right within the time that frees from the penalty. Fees for late filing are not counted.'],
    hints: ['There are two different maximum amounts.'],
    working: [
      ['For the LLP', `${days} × ${r(LAW.penaltyPerDay)} = ${r(day)}${day > LAW.penaltyMaxLlp ? `, but not more than ${r(LAW.penaltyMaxLlp)}` : ''}`],
      ['For each designated partner', `${r(LAW.penaltyMaxPartner)}, the maximum`],
      ['Together', `${r(p.llp)} + ${k} × ${r(p.partner)} = ${r(p.llp + k * p.partner)}`],
    ],
    explanation: `${r(p.llp + k * p.partner)}. The maximum is ${r(LAW.penaltyMaxPartner)} for a designated partner and ${r(LAW.penaltyMaxLlp)} for the LLP.`,
    answer: p.llp + k * p.partner,
    errors: [
      err((k + 1) * day, 'Forgot the maximum amounts.', 'The daily amount stops at a maximum.', true),
      err(p.llp, 'Counted the LLP only.', 'Each designated partner is liable as well.'),
      err(p.llp * (k + 1), 'Used the maximum of the LLP for the partners.', `For a designated partner it is ${r(LAW.penaltyMaxPartner)}.`),
      err(p.llp + p.partner, 'Counted one designated partner.', `There are ${k} of them.`),
      err(p.llp + (k + 1) * p.partner, 'Counted one designated partner too many.', `There are ${k} of them.`),
      err((k + 1) * p.partner, 'Used the maximum of a partner for the LLP.', `For the LLP it is ${r(LAW.penaltyMaxLlp)}.`),
    ],
  };
}, (q) => {
  const d = Number(/(\d+) days late/.exec(q.prompt.text)?.[1]);
  return Math.min(100 * d, 1_00_000) + (/three/.test(q.prompt.text) ? 1_50_000 : 1_00_000);
});

// ---------------------------------------------------------------- c5: the two statements

const after = figure(['A50.profit-after-remuneration-and-tax', 'c5', 'medium'], (rng) => {
  const [a] = people(rng, 1) as [string];
  const given = rng.step(3_00_000, 8_00_000, 50_000);
  const rate = rng.pick([8, 10, 12]);
  const month = rng.step(8000, 20_000, 1000);
  const before = rng.step(2_00_000, 5_00_000, 10_000);
  const interest = (given * rate) / 100;
  const all = before + interest + 12 * month;
  const right = before * 0.7;
  return {
    text: `Before interest on contributions, remuneration and tax, an LLP has a profit of ${r(all)}. The agreement allows ${rate}% interest on contributions of ${r(given)} and a remuneration of ${r(month)} a month to ${a}. Tax is 30% of the profit that remains after both. What is the profit after tax?`,
    hints: ['Interest first, then remuneration, then tax.'],
    working: [
      ['Interest', `${r(given)} × ${rate}% = ${r(interest)}`],
      ['Remuneration', `${r(month)} × 12 = ${r(12 * month)}`],
      ['Profit before tax', `${r(all)} − ${r(interest)} − ${r(12 * month)} = ${r(before)}`],
      ['After tax', `${r(before)} × 70% = ${r(right)}`],
    ],
    explanation: `${r(right)}. This amount can be divided among the partners or kept as a reserve.`,
    answer: right,
    errors: [
      err(all * 0.7 - interest - 12 * month, 'Took tax on the profit before interest and remuneration.', 'Here tax is counted on what remains after both.', true),
      err((before + 11 * month) * 0.7, 'Deducted one month of remuneration.', 'It is due for twelve months.'),
      err(before, 'Stopped before the tax.', 'The question asks for the profit after tax.'),
      err((before + interest) * 0.7, 'Left out the interest on contributions.', 'It is a finance cost of the LLP.'),
      err(before * 0.3, 'Gave the tax.', 'The profit is what remains after it.'),
    ],
  };
}, (q) => {
  const [all = NaN, given = NaN, month = NaN] = amounts(q);
  return (all - (given * (percents(q)[0] ?? NaN)) / 100 - 12 * month) * 0.7;
});

const funds = figure(['A50.partners-funds', 'c5', 'medium'], (rng) => {
  const [a, b] = people(rng, 2) as [string, string];
  const [ca, cb] = [rng.step(2_00_000, 4_00_000, 25_000), rng.step(2_00_000, 4_00_000, 25_000)];
  const [cur, debit] = [rng.step(20_000, 60_000, 2000), rng.step(6000, 18_000, 1000)];
  const [reserve, loan, tax] = [rng.step(30_000, 90_000, 5000), rng.step(50_000, 1_50_000, 10_000), rng.step(10_000, 40_000, 5000)];
  const right = ca + cb + cur - debit + reserve;
  return {
    text: 'These balances stand in the books of an LLP at the end of the year, after the profit has been divided. What is the total of the partners’ funds in its balance sheet?',
    tables: [rows([[`Contribution: ${a}`, ca], [`Contribution: ${b}`, cb], [`Current account: ${a} (credit)`, cur], [`Current account: ${b} (debit)`, debit], ['General reserve', reserve], [`Loan from ${b}`, loan], ['Provision for tax', tax]])],
    conventions: ['A debit balance of a current account is shown as a deduction within the partners’ funds.'],
    hints: ['Which balances are owed to the partners as owners?'],
    working: [['Contributions', `${r(ca)} + ${r(cb)} = ${r(ca + cb)}`], ['Current accounts', `${r(cur)} − ${r(debit)} = ${r(cur - debit)}`], ['Total', `${r(ca + cb)} + ${r(cur - debit)} + ${r(reserve)} = ${r(right)}`]],
    explanation: `${r(right)}. A loan from a partner is a borrowing, and the provision for tax is a liability to an outsider.`,
    answer: right,
    errors: [
      err(right + loan, 'Added the loan.', 'It is a borrowing of the LLP, also when a partner has lent the money.', true),
      err(right + 2 * debit, 'Added the debit balance.', `${b} has drawn more than was due.`),
      err(right - reserve, 'Left out the reserve.', 'It is undivided profit of the partners.'),
      err(right + tax, 'Added the provision for tax.', 'It is owed to the state.'),
      err(ca + cb, 'Took the contributions only.', 'Current accounts and reserves belong to the partners’ funds too.'),
    ],
  };
}, (q) => {
  const [ca = NaN, cb = NaN, cur = NaN, debit = NaN, reserve = NaN] = nums(q);
  return ca + cb + cur + reserve - debit;
});

const corrected = figure(['A50.profit-after-corrections', 'c5', 'complex'], (rng) => {
  const draft = rng.step(1_50_000, 4_00_000, 5000);
  const cost = rng.step(20_000, 50_000, 2000);
  const drop = rng.step(3000, 9000, 1000);
  const contribution = rng.step(40_000, 80_000, 10_000);
  const early = rng.step(2000, 9000, 500);
  const owed = rng.step(4000, 14_000, 500);
  const right = draft - drop - contribution + early - owed;
  if (early === owed || right < 40_000) return null;
  return {
    text: `The draft statement of income and expenditure of an LLP shows a profit of ${r(draft)} before tax. The reviewer finds four points:\n- Goods that cost ${r(cost)} are in the closing inventory at cost. They can be sold for only ${r(cost - drop)}.\n- A contribution of ${r(contribution)} from a partner was credited to other income.\n- Insurance of ${r(early)} was paid for the next year and charged as an expense.\n- Commission of ${r(owed)} is still owed and not recorded.\nWhat is the corrected profit before tax?`,
    hints: ['Take the points one by one. Which of them raises the profit?'],
    working: [['Lower inventory', `− ${r(drop)}`], ['Contribution is no income', `− ${r(contribution)}`], ['Insurance paid in advance', `+ ${r(early)}`], ['Commission owed', `− ${r(owed)}`], ['Profit', `${r(draft)} − ${r(drop)} − ${r(contribution)} + ${r(early)} − ${r(owed)} = ${r(right)}`]],
    explanation: `${r(right)}. The contribution goes to the partners’ funds. Inventory is valued at cost or net realisable value, whichever is lower.`,
    answer: right,
    errors: [
      err(right + contribution, 'Left the contribution in the income.', 'What partners pay in is no income of the LLP.', true),
      err(right - 2 * early, 'Deducted the insurance paid in advance.', 'It belongs to the next year, so the expense falls.'),
      err(right + 2 * owed, 'Added the commission.', 'It is an expense of this year.'),
      err(right + drop, 'Left the inventory at cost.', 'The lower amount counts.'),
      err(right - cost + drop, 'Wrote off the goods in full.', 'They still have a value.'),
    ],
  };
}, (q) => {
  const [draft = NaN, cost = NaN, nrv = NaN, c = NaN, early = NaN, owed = NaN] = amounts(q);
  return draft - (cost - nrv) - c + early - owed;
});

const total = figure(['A50.total-of-the-balance-sheet', 'c5', 'complex'], (rng) => {
  const given = rng.step(4_00_000, 8_00_000, 50_000);
  const [old, profit, drawn] = [rng.step(20_000, 80_000, 5000), rng.step(1_50_000, 3_00_000, 10_000), rng.step(40_000, 1_20_000, 10_000)];
  const [loan, trade] = [rng.step(1_00_000, 2_00_000, 10_000), rng.step(50_000, 1_20_000, 5000)];
  const [rent, dep] = [rng.step(6000, 18_000, 1000), rng.step(20_000, 50_000, 5000)];
  const right = given + old + profit - drawn + loan + trade - dep;
  if (rent === dep) return null;
  return {
    text: `The books of an LLP show the balances below. Two entries are still missing: rent of ${r(rent)} is owed for the last month, and depreciation of ${r(dep)} has to be charged. What is the total of the balance sheet after both entries?`,
    tables: [rows([['Contributions', given], ['Surplus of earlier years', old], ['Profit of the year, before the two entries', profit], ['Drawings of the partners', drawn], ['Bank loan', loan], ['Trade payables', trade]])],
    conventions: ['Drawings are deducted from the partners’ funds. Tax is left out of account.'],
    hints: ['Which of the two entries changes the total of the assets?'],
    working: [
      ['Partners’ funds', `${r(given)} + ${r(old)} + ${r(profit)} − ${r(drawn)} − ${r(rent)} − ${r(dep)} = ${r(given + old + profit - drawn - rent - dep)}`],
      ['Liabilities', `${r(loan)} + ${r(trade)} + ${r(rent)} = ${r(loan + trade + rent)}`],
      ['Total', r(right)],
    ],
    explanation: `${r(right)}. The rent lowers the profit and raises the liabilities by the same amount. The depreciation lowers profit and assets.`,
    answer: right,
    errors: [
      err(right + dep, 'Left out the depreciation.', 'The assets are worth less now.', true),
      err(right - rent, 'Deducted the rent from the profit, but did not show it as a liability.', 'It is still owed.'),
      err(right + rent, 'Showed the rent as a liability, but did not deduct it from the profit.', 'It is an expense of the year.'),
      err(right + drawn, 'Did not deduct the drawings.', 'This money has left the LLP.'),
      err(right - loan, 'Left out the bank loan.', 'It is a source of funds like the others.'),
    ],
  };
}, (q) => {
  const [given = NaN, old = NaN, profit = NaN, drawn = NaN, loan = NaN, trade = NaN] = nums(q);
  return given + old + profit - drawn + loan + trade - at(amounts(q), 1);
});

// ---------------------------------------------------------------- c6: a partner leaves

const leaver = figure(['A50.amount-due-to-a-former-partner', 'c6', 'complex'], (rng) => {
  const names = people(rng, 3);
  const ratio = pick3(rng);
  const so = sum(ratio);
  const k = rng.int(0, 2);
  const x = names[k] ?? '';
  const agreed = names.map(() => rng.step(2_00_000, 4_00_000, 50_000));
  const open = rng.step(30_000, 90_000, 10_000);
  const paid = agreed.map((a, i) => (i === k ? a - open : a));
  const [reserve, year, loss] = [so * rng.step(8000, 20_000, 1000), so * rng.step(6000, 16_000, 1000), so * rng.step(2000, 5000, 1000)];
  const right = at(paid, k) + part(reserve + year - loss, ratio, k);
  if (!whole(right)) return null;
  return {
    text: `${listed(names)} are partners of an LLP and share profits ${ratioText(ratio)}. ${x} leaves on 31 March 2026. On this day the LLP has a general reserve of ${r(reserve)}, an undivided profit of the year of ${r(year)} and a loss of ${r(loss)} brought forward from earlier years. The agreement has no rule on the payment to a partner who leaves. What amount is due to ${x}?`,
    tables: [partnerRows(names, ['Contribution agreed', 'Contribution made'], [agreed, paid])],
    hints: ['Section 24 of the LLP Act names two amounts.'],
    working: [['Accumulated profits', `${r(reserve)} + ${r(year)} − ${r(loss)} = ${r(reserve + year - loss)}`], ['Share', `${r(reserve + year - loss)} × ${at(ratio, k)}/${so} = ${r(part(reserve + year - loss, ratio, k))}`], ['Due', `${r(at(paid, k))} + ${r(part(reserve + year - loss, ratio, k))} = ${r(right)}`]],
    explanation: `${r(right)}: the contribution actually made, and the share in the accumulated profits after the accumulated losses.`,
    answer: right,
    errors: [
      err(right + open, 'Took the agreed contribution.', 'Only what was actually contributed is paid back.', true),
      err(right + 2 * part(loss, ratio, k), 'Added the loss.', 'Accumulated losses are deducted.'),
      err(right + part(loss, ratio, k), 'Forgot the loss.', 'Accumulated losses are deducted first.'),
      err(right - part(year, ratio, k), 'Left out the profit of the year.', 'It was earned before the partner left.'),
      err(at(paid, k), 'Paid back the contribution only.', 'The share in the accumulated profits is due too.'),
    ],
  };
}, (q) => {
  const [a = NaN, b = NaN, c = NaN] = amounts(q);
  const ratio = ratiosIn(q)[0] ?? [];
  const k = place(q, /\. (\w+) leaves/);
  return (nums(q, 2)[k] ?? NaN) + ((a + b - c) * at(ratio, k)) / sum(ratio);
});

export const figureTemplates: Template[] = [equal, due, dates, creditors, current, first, penalty, after, funds, capped, corrected, total, leaver];
