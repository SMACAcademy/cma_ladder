/**
 * A09 applied templates (part 2): journal entries, ledger accounts, a journal set and long answers.
 * Answers come from the depreciation engine; each `verify` rebuilds them from the prompt's figures with
 * an independent month-by-month walk and checks that entries and accounts balance.
 */
import type {
  CommonError,
  Difficulty,
  EntryLine,
  EntryQuestion,
  FormatQuestion,
  FormatRow,
  QuestionKind,
} from '@/content/types';
import { rich, table } from '@/content/rich';
import { disposal, schedule, wdvAnnual, type DepMethod } from '@/engine/accounting/depreciation';
import { isWhole } from '@/engine/math/money';
import type { Template } from '../api';
import type { Rng } from '../rng';
import {
  ALL_ASSETS,
  FY_END,
  MONTHS_IN_USE,
  PUT_TO_USE,
  TOPIC,
  assetScenario,
  capital,
  costFor,
  costGrain,
  endOf,
  err,
  firstOf,
  fyOf,
  ledgerOf,
  monthIndexIn,
  months,
  range,
  readAmount,
  rupees,
  slmRateConvention,
  wdvConvention,
  yearEnd,
  yearStart,
  type AssetName,
} from './A09.shared';

// ---------------------------------------------------------------- conventions and shared pieces

const DIRECT = 'Depreciation is credited directly to the asset account; no provision for depreciation account is kept.';
const PROVISION = 'Depreciation is credited to a Provision for Depreciation Account; the asset account stays at original cost.';
const VIA_DEP = 'Depreciation is first debited to a Depreciation Account, which is closed to the Profit and Loss Account at the year end.';
const BY_CHEQUE = 'All payments and receipts are made by cheque.';
const WHOLE = 'Amounts are in whole rupees.';
const SALE_TO_DATE = 'In the year of sale, depreciation on the asset sold is charged up to the date of sale.';
const ONE_ROW = 'Show each year’s depreciation as a single row.';
const COMBINED = 'Record the sale in one combined journal entry, without an asset disposal account.';

const BANK = 'Bank A/c';
const DEP = 'Depreciation A/c';
const PROV = 'Provision for Depreciation A/c';
const PL = 'Profit and Loss A/c';
const LOSS = 'Loss on Sale of Asset A/c';
const PROFIT = 'Profit on Sale of Asset A/c';

function meta<K extends QuestionKind>(id: string, conceptId: string, kind: K, difficulty: Difficulty, marks: number, version = 1) {
  return { id, topicId: TOPIC, conceptId, kind, difficulty, version, marks } as const;
}

const near = (a: number, b: number) => Math.abs(a - b) < 1e-6;

/** Months counted from a fixed origin, so that 1 April of year y is month y x 12. */
const monthNo = (date: string) => fyOf(date) * 12 + monthIndexIn(date);

/** Method and rate stated in the conventions. */
function methodIn(conventions: string[]): { method: DepMethod; rate: number } | null {
  for (const c of conventions) {
    const m = /at (\d+)% (?:of original cost )?a year on the (straight-line|written-down value) method/.exec(c);
    if (m) return { method: m[2] === 'straight-line' ? 'slm' : 'wdv', rate: Number(m[1]) };
  }
  return null;
}

const methodConvention = (method: DepMethod, rate: number) =>
  method === 'slm' ? slmRateConvention(rate) : wdvConvention(rate);

/**
 * Depreciation by financial year for one asset held from month `from` up to month `to` (exclusive),
 * built month by month: straight-line on cost, written-down value on the book value at the start of
 * each financial year. Independent of the engine, for `verify`.
 */
function chargesByYear(method: DepMethod, cost: number, rate: number, from: number, to: number): Map<number, number> {
  const out = new Map<number, number>();
  let book = cost;
  for (let fy = Math.floor(from / 12); fy * 12 < to; fy++) {
    const opening = book;
    let charge = 0;
    for (let m = Math.max(from, fy * 12); m < Math.min(to, fy * 12 + 12); m++) {
      charge += ((method === 'slm' ? cost : opening) * rate) / 1200;
    }
    book -= charge;
    out.set(fy, charge);
  }
  return out;
}

const sumOf = (xs: Iterable<number>) => [...xs].reduce((a, b) => a + b, 0);

/** Account for the asset the prompt names in its text or tables (longest name first, so names never clash). */
function accountIn(prompt: { text: string; tables?: { rows: string[][] }[] }): string | undefined {
  const text = [prompt.text, ...(prompt.tables ?? []).flatMap((t) => t.rows.flat())].join(' | ');
  const name = [...ALL_ASSETS].sort((a, b) => b.length - a.length).find((n) => text.includes(n));
  return name === undefined ? undefined : ledgerOf({ a: name, the: name }).account;
}

/** A day of the month other than the 1st: '14 July 2021'. */
const dayOf = (y: number, i: number, day: number) => firstOf(y, i).replace(/^1 /, `${day} `);

/**
 * Sale proceeds in thousands, drawn between `lo` and `hi` times the book value but never at or above
 * 90% of original cost (a used asset does not sell for more than it cost). Null when the draw lands on
 * the book value or outside that range, so the seed is rejected.
 */
function proceedsFor(rng: Rng, book: number, cost: number, lo: number, hi: number): number | null {
  const top = Math.min(book * hi, cost * 0.89);
  const proceeds = Math.round((book * lo + ((top - book * lo) * rng.int(0, 100)) / 100) / 1000) * 1000;
  return proceeds > 0 && proceeds !== book && proceeds < cost * 0.9 ? proceeds : null;
}

// ---------------------------------------------------------------- entries

type EntryBody = Omit<EntryQuestion, 'id' | 'templateId' | 'topicId' | 'conceptId' | 'kind' | 'difficulty' | 'marks'>;

const line = (account: string, side: 'dr' | 'cr', amount: number): EntryLine => ({ account, side, amount });
const sideTotal = (lines: EntryLine[], side: 'dr' | 'cr') => sumOf(lines.filter((l) => l.side === side).map((l) => l.amount));
const lineKey = (l: EntryLine) => `${l.account}|${l.side}|${Math.round(l.amount)}`;
const sameLines = (a: EntryLine[], b: EntryLine[]) =>
  a.length === b.length && a.map(lineKey).sort().join() === b.map(lineKey).sort().join();

/** Drop errors that equal the answer or an earlier error, or carry an amount that is not a positive whole rupee. */
function entryErrors(answer: EntryLine[], errors: CommonError<EntryLine[]>[]): CommonError<EntryLine[]>[] | null {
  const out: CommonError<EntryLine[]>[] = [];
  for (const e of errors) {
    if (e.value.some((l) => !(l.amount > 0) || !isWhole(l.amount))) continue;
    if (sameLines(e.value, answer) || out.some((x) => sameLines(x.value, e.value))) continue;
    out.push(e);
  }
  return out.some((e) => e.key === true) ? out : null;
}

/** Assemble an entry body; the accounts offered are the answer's plus the distractors, shuffled. */
function entryBody(rng: Rng, p: Omit<EntryBody, 'accounts' | 'errors'> & { distractors: string[]; errors: CommonError<EntryLine[]>[] }): EntryBody | null {
  if (p.answer.some((l) => !(l.amount > 0) || !isWhole(l.amount))) return null;
  if (!near(sideTotal(p.answer, 'dr'), sideTotal(p.answer, 'cr'))) return null;
  const errors = entryErrors(p.answer, p.errors);
  if (errors === null) return null;
  const { distractors, ...rest } = p;
  const accounts = rng.shuffle([...new Set([...p.answer.map((l) => l.account), ...distractors])]);
  return { ...rest, accounts, errors };
}

/** The entry equals `expected`, balances, offers its accounts and keeps a key mistake that differs from it. */
function entryOk(q: EntryQuestion, expected: EntryLine[]): boolean {
  return (
    expected.every((l) => isWhole(l.amount) && l.amount > 0) &&
    sameLines(q.answer, expected) &&
    near(sideTotal(q.answer, 'dr'), sideTotal(q.answer, 'cr')) &&
    expected.every((l) => q.accounts.includes(l.account)) &&
    q.errors.some((e) => e.key === true) &&
    q.errors.every((e) => !sameLines(e.value, q.answer))
  );
}

/** Lines for a sale under the direct method: proceeds and any loss debited, the book value credited. */
function directSale(account: string, proceeds: number, book: number): EntryLine[] {
  const result = proceeds - book;
  return [
    line(BANK, 'dr', proceeds),
    ...(result < 0 ? [line(LOSS, 'dr', -result)] : []),
    line(account, 'cr', book),
    ...(result > 0 ? [line(PROFIT, 'cr', result)] : []),
  ];
}

/** Lines for a sale under the provision method, in one combined entry. */
function provisionSale(account: string, cost: number, provision: number, proceeds: number): EntryLine[] {
  const result = proceeds - (cost - provision);
  return [
    line(PROV, 'dr', provision),
    line(BANK, 'dr', proceeds),
    ...(result < 0 ? [line(LOSS, 'dr', -result)] : []),
    line(account, 'cr', cost),
    ...(result > 0 ? [line(PROFIT, 'cr', result)] : []),
  ];
}

const tableRow = (q: { prompt: { tables?: { rows: string[][] }[] } }, r: number, t = 0) => q.prompt.tables?.[t]?.rows[r] ?? [];

// ---------------------------------------------------------------- c1: buying an asset

export const entryPurchaseTemplate: Template<EntryQuestion> = {
  ...meta('A09.entry-purchase-with-installation', 'c1', 'entry', 'easy', 2),
  generate(rng) {
    const s = assetScenario(rng);
    const { account, charge, expense } = ledgerOf(s.asset);
    const price = rng.step(50000, 1850000, 10000); // with at most 8% extra, the cost stays within ₹ 20,00,000
    const lo = Math.max(1000, Math.round((price * 0.02) / 1000) * 1000);
    const extra = rng.step(lo, Math.max(lo + 1000, Math.round((price * 0.08) / 1000) * 1000), 1000);
    const cost = price + extra;
    const date = dayOf(s.startYear, rng.int(0, 11), rng.int(2, 28));
    const cash = rng.bool();
    const text = rng.pick([
      `On ${date}, ${s.owner} bought ${s.asset.a} for use in the business and paid the amounts below by cheque. Pass the journal entry for the purchase.`,
      `${s.owner} paid the following amounts by cheque on ${date} to buy ${s.asset.a} and bring it into use. Journalise the transaction.`,
      `The payments below were made by cheque on ${date}, when ${s.owner} acquired ${s.asset.a} for its own use. Record the journal entry.`,
    ]);
    const answer = [line(account, 'dr', cost), line(BANK, 'cr', cost)];
    return entryBody(rng, {
      prompt: rich(text, [table(['Payment', 'Amount'], [[`Price of the ${s.asset.the}`, rupees(price)], [capital(charge), rupees(extra)]])]),
      conventions: [BY_CHEQUE, WHOLE],
      hints: ['Ask what each payment is for: making the asset ready for use, or running the business.', 'The asset account carries everything it cost to bring the asset into use.'],
      working: [
        { title: 'Cost to record', text: `${rupees(price)} + ${rupees(extra)} = ${rupees(cost)}` },
        { title: 'Entry', text: `Debit ${account} and credit ${BANK} with ${rupees(cost)}.` },
      ],
      explanation: `The ${charge} are part of the cost of the ${s.asset.the}, so ${account} is debited with ${rupees(cost)} and the ${BANK} is credited.`,
      answer,
      narration: `Being ${s.asset.a} bought and its ${charge} paid by cheque.`,
      distractors: [expense, 'Purchases A/c', cash ? 'Cash A/c' : 'Repairs A/c'],
      errors: [
        err([line(account, 'dr', price), line(expense, 'dr', extra), line(BANK, 'cr', cost)], `Debited the ${charge} to ${expense}.`, `The ${charge} are paid to bring the ${s.asset.the} into working condition, so they are part of its cost and are debited to ${account}.`, true),
        err([line('Purchases A/c', 'dr', cost), line(BANK, 'cr', cost)], 'Debited Purchases A/c.', 'Purchases A/c is for goods bought for resale. An asset bought for use in the business is debited to its own account.'),
        err([line(account, 'dr', price), line(BANK, 'cr', price)], `Left out the ${charge}.`, `The ${charge} were paid as well, and they form part of the cost of the asset.`),
        ...(cash ? [err([line(account, 'dr', cost), line('Cash A/c', 'cr', cost)], 'Credited Cash A/c.', 'Both amounts were paid by cheque, so the Bank A/c is credited.')] : []),
      ],
    });
  },
  verify(q) {
    const paid = (q.prompt.tables?.[0]?.rows ?? []).map((r) => readAmount(r[1]));
    const account = accountIn(q.prompt);
    if (paid.length !== 2 || paid.some((n) => !(n > 0)) || account === undefined) return false;
    const total = sumOf(paid);
    return entryOk(q, [line(account, 'dr', total), line(BANK, 'cr', total)]);
  },
};

// ---------------------------------------------------------------- c7: recording the yearly charge

export const entryAnnualDirectTemplate: Template<EntryQuestion> = {
  ...meta('A09.entry-annual-charge-direct', 'c7', 'entry', 'easy', 2),
  generate(rng) {
    const s = assetScenario(rng);
    const { account } = ledgerOf(s.asset);
    const method: DepMethod = rng.bool() ? 'slm' : 'wdv';
    const rate = rng.pick(method === 'slm' ? [10, 15, 20] : [10, 15, 20, 25]);
    const k = method === 'slm' ? rng.int(1, 3) : 1;
    const base = costFor(rng, [rate / 100]);
    if (base === null) return null;
    const lines = schedule({ cost: base, residual: 0, ratePct: rate, purchasedMonth: 12 }, method, k);
    const charge = lines.at(-1)?.depreciation ?? NaN;
    const ended = yearEnd(s.startYear + k - 1);
    const text =
      method === 'slm'
        ? rng.pick([
            `${s.owner} bought ${s.asset.a} on ${yearStart(s.startYear)} for the cost shown below. Pass the journal entry for depreciation for the year ended ${ended}.`,
            `The ${s.asset.the} of ${s.owner} was bought on ${yearStart(s.startYear)}. Journalise the depreciation for the year ended ${ended}.`,
          ])
        : rng.pick([
            `On ${yearStart(s.startYear)}, the ${account} of ${s.owner} showed the book value of its ${s.asset.the}, given below. Pass the journal entry for depreciation for the year ended ${ended}.`,
            `The book value of the ${s.asset.the} of ${s.owner} on ${yearStart(s.startYear)} is shown below. Journalise the depreciation for the year ended ${ended}.`,
          ]);
    const answer = [line(DEP, 'dr', charge), line(account, 'cr', charge)];
    const onBook = (lines.at(-1)?.opening ?? NaN) * (rate / 100);
    return entryBody(rng, {
      prompt: rich(text, [table(['Date', method === 'slm' ? 'Cost' : 'Book value'], [[yearStart(s.startYear), rupees(base)]])]),
      conventions: [methodConvention(method, rate), DIRECT, ...(method === 'slm' ? [PUT_TO_USE] : []), VIA_DEP, FY_END],
      hints:
        method === 'slm'
          ? ['On the straight-line method the charge is the same every year.', 'Debit the expense; credit the account that loses value.']
          : ['Apply the rate to the book value at the start of the year.', 'Debit the expense; credit the account that loses value.'],
      working: [
        { title: 'Charge for the year', text: `${rupees(base)} × ${rate}% = ${rupees(charge)}` },
        { title: 'Entry', text: `Debit ${DEP} and credit ${account} with ${rupees(charge)}.` },
      ],
      explanation: `The year’s depreciation of ${rupees(charge)} is an expense debited to the ${DEP}; under the direct method the ${account} is credited, which lowers the book value of the asset.`,
      answer,
      narration: `Being depreciation on the ${s.asset.the} charged for the year.`,
      distractors: [PROV, PL],
      errors: [
        err([line(DEP, 'dr', charge), line(PROV, 'cr', charge)], `Credited ${PROV}.`, 'No provision account is kept here, so the depreciation is credited directly to the asset account.', true),
        err([line(account, 'dr', charge), line(DEP, 'cr', charge)], 'Reversed the debit and the credit.', 'Depreciation is an expense, so it is debited; the asset loses value, so its account is credited.'),
        err([line(PL, 'dr', charge), line(account, 'cr', charge)], `Debited the ${PL} straight away.`, `The charge is first recorded in the ${DEP}; it reaches the ${PL} when that account is closed at the year end.`),
        ...(k > 1 ? [err([line(DEP, 'dr', onBook), line(account, 'cr', onBook)], 'Applied the rate to the book value.', 'On the straight-line method the rate is applied to the original cost every year.')] : []),
      ],
    });
  },
  verify(q) {
    const mr = methodIn(q.conventions);
    const [date, amount] = tableRow(q, 0);
    const ended = /year ended (\d+ March \d{4})/.exec(q.prompt.text)?.[1];
    const account = accountIn(q.prompt);
    if (mr === null || date === undefined || ended === undefined || account === undefined) return false;
    const charge = chargesByYear(mr.method, readAmount(amount), mr.rate, monthNo(date), monthNo(ended) + 1).get(fyOf(ended)) ?? NaN;
    return entryOk(q, [line(DEP, 'dr', charge), line(account, 'cr', charge)]);
  },
};

export const entryAnnualProvisionTemplate: Template<EntryQuestion> = {
  ...meta('A09.entry-annual-charge-provision', 'c7', 'entry', 'medium', 3),
  generate(rng) {
    const s = assetScenario(rng);
    const { account } = ledgerOf(s.asset);
    const ended = yearEnd(s.startYear);
    const conventionsFor = (method: DepMethod, rate: number) => [methodConvention(method, rate), PROVISION, VIA_DEP, PUT_TO_USE, MONTHS_IN_USE, FY_END];
    const shared = {
      hints: ['Under the provision method the asset account is never credited with depreciation.', 'Work out the charge for this year only.'],
      narration: `Being depreciation on the ${s.asset.the} for the year credited to the provision account.`,
      distractors: [account, PL],
    };
    const credits = (n: number) => [line(DEP, 'dr', n), line(PROV, 'cr', n)];
    const toAsset = (n: number) => err([line(DEP, 'dr', n), line(account, 'cr', n)], `Credited the ${account}.`, `Under the provision method the asset account stays at cost; the charge is credited to the ${PROV}.`);
    const reversed = (n: number) => err([line(PROV, 'dr', n), line(DEP, 'cr', n)], 'Reversed the debit and the credit.', 'Depreciation is an expense and is debited; the provision grows, so it is credited.');

    if (rng.bool()) {
      // First year, straight-line, bought part-way through the year.
      const rate = rng.pick([10, 15, 20]);
      const i = rng.int(1, 11);
      const m = 12 - i;
      const cost = costFor(rng, [(rate * m) / 1200, rate / 100]);
      if (cost === null) return null;
      const charge = schedule({ cost, residual: 0, ratePct: rate, purchasedMonth: m }, 'slm', 1)[0]?.depreciation ?? NaN;
      const full = (cost * rate) / 100;
      const bought = firstOf(s.startYear, i);
      return entryBody(rng, {
        ...shared,
        prompt: rich(
          rng.pick([
            `${s.owner} bought ${s.asset.a} on ${bought} and put it to use the same day. Pass the journal entry for depreciation for the year ended ${ended}.`,
            `On ${bought}, ${s.owner} bought and began using ${s.asset.a}. Journalise the depreciation for the year ended ${ended}.`,
          ]),
          [table(['Bought on', 'Cost'], [[bought, rupees(cost)]])],
        ),
        conventions: conventionsFor('slm', rate),
        working: [
          { title: 'Months in use', text: `${bought} to ${ended} is ${months(m)}.` },
          { title: 'Charge for the year', text: `${rupees(cost)} × ${rate}% × ${m}/12 = ${rupees(charge)}` },
        ],
        explanation: `The ${s.asset.the} was used for ${months(m)}, so the charge is ${rupees(charge)}. It is debited to the ${DEP} and credited to the ${PROV}, leaving the asset at cost.`,
        answer: credits(charge),
        errors: [
          err(credits(full), 'Charged a full year’s depreciation.', `The ${s.asset.the} was in use for only ${months(m)} of the year.`, true),
          toAsset(charge),
          reversed(charge),
        ],
      });
    }

    // A later year on the written-down value method, with the provision so far given.
    const rate = rng.pick([10, 15, 20, 25]);
    const k = rng.int(1, 2);
    const f = 1 - rate / 100;
    const cost = costFor(rng, [f ** k, (f ** k * rate) / 100, rate / 100], 100000);
    if (cost === null) return null;
    const lines = schedule({ cost, residual: 0, ratePct: rate, purchasedMonth: 12 }, 'wdv', k + 1);
    const provision = cost - (lines[k - 1]?.closing ?? NaN);
    const charge = lines[k]?.depreciation ?? NaN;
    const onCost = (cost * rate) / 100;
    return entryBody(rng, {
      ...shared,
      prompt: rich(
        rng.pick([
          `${s.owner} bought ${s.asset.a} on ${yearStart(s.startYear - k)}. The balances below relate to it on ${yearStart(s.startYear)}. Pass the journal entry for depreciation for the year ended ${ended}.`,
          `The ${s.asset.the} of ${s.owner} was bought on ${yearStart(s.startYear - k)}. Using the balances below on ${yearStart(s.startYear)}, journalise the depreciation for the year ended ${ended}.`,
        ]),
        [table(['Account', 'Balance'], [[account, rupees(cost)], [PROV, rupees(provision)]])],
      ),
      conventions: conventionsFor('wdv', rate),
      working: [
        { title: 'Book value at the start of the year', text: `${rupees(cost)} - ${rupees(provision)} = ${rupees(cost - provision)}` },
        { title: 'Charge for the year', text: `${rupees(cost - provision)} × ${rate}% = ${rupees(charge)}` },
      ],
      explanation: `On the written-down value method the rate applies to cost less the provision so far: ${rupees(charge)}, debited to the ${DEP} and credited to the ${PROV}.`,
      answer: credits(charge),
      errors: [
        err(credits(onCost), 'Applied the rate to the original cost.', 'On the written-down value method the rate is applied to the book value, which is cost less the provision so far.', true),
        err(credits((provision * rate) / 100), 'Applied the rate to the provision balance.', 'The provision is depreciation already charged; the rate applies to cost less that provision.'),
        toAsset(charge),
        reversed(charge),
      ],
    });
  },
  verify(q) {
    const mr = methodIn(q.conventions);
    const ended = /year ended (\d+ March \d{4})/.exec(q.prompt.text)?.[1];
    if (mr === null || ended === undefined) return false;
    const head = q.prompt.tables?.[0]?.head[0];
    let charge: number;
    if (head === 'Bought on') {
      const [bought, cost] = tableRow(q, 0);
      if (bought === undefined) return false;
      charge = chargesByYear(mr.method, readAmount(cost), mr.rate, monthNo(bought), monthNo(ended) + 1).get(fyOf(ended)) ?? NaN;
    } else {
      // Book value at the start of the year, less its value a year later.
      const book = readAmount(tableRow(q, 0)[1]) - readAmount(tableRow(q, 1)[1]);
      charge = book - book * (1 - mr.rate / 100);
    }
    return entryOk(q, [line(DEP, 'dr', Math.round(charge)), line(PROV, 'cr', Math.round(charge))]) && isWhole(charge);
  },
};

export const entryTransferTemplate: Template<EntryQuestion> = {
  ...meta('A09.entry-transfer-to-pl', 'c7', 'entry', 'easy', 2),
  generate(rng) {
    const s = assetScenario(rng);
    const assets: AssetName[] = rng.bool() ? [s.asset, s.other, s.third] : [s.asset, s.other];
    const amounts = assets.map(() => rng.step(3000, 180000, 10));
    const total = sumOf(amounts);
    const first = amounts[0] ?? NaN;
    const ended = yearEnd(s.startYear);
    const account = ledgerOf(s.asset).account;
    const text = rng.pick([
      `At the close of the year ended ${ended}, the ${DEP} of ${s.owner} holds the charges below. Pass the journal entry to transfer the depreciation to the ${PL}.`,
      `${s.owner} has recorded the depreciation below for the year ended ${ended}. Journalise the closing transfer of the ${DEP}.`,
      `The year’s depreciation of ${s.owner}, for the year ended ${ended}, is shown below. Record the entry that closes the ${DEP} at the year end.`,
    ]);
    return entryBody(rng, {
      prompt: rich(text, [table(['Asset', 'Depreciation for the year'], assets.map((a, i) => [capital(a.the), rupees(amounts[i] ?? NaN)]))]),
      conventions: ['The depreciation for the year has already been recorded in the Depreciation Account.', VIA_DEP, FY_END],
      hints: ['The Depreciation A/c is a nominal account, closed to the Profit and Loss A/c at the year end.', 'Transfer the whole balance, not one asset at a time.'],
      working: [
        { title: 'Balance of the Depreciation A/c', text: `${amounts.map(rupees).join(' + ')} = ${rupees(total)}` },
        { title: 'Entry', text: `Debit ${PL} and credit ${DEP} with ${rupees(total)}.` },
      ],
      explanation: `Depreciation is an expense of the year, so its total of ${rupees(total)} is debited to the ${PL} and the ${DEP} is credited, which closes it.`,
      answer: [line(PL, 'dr', total), line(DEP, 'cr', total)],
      narration: 'Being depreciation for the year transferred to the Profit and Loss A/c.',
      distractors: [PROV, account],
      errors: [
        err([line(DEP, 'dr', total), line(PL, 'cr', total)], 'Reversed the transfer.', 'Depreciation is an expense, so closing it debits the Profit and Loss A/c and credits the Depreciation A/c.', true),
        err([line(PL, 'dr', total), line(PROV, 'cr', total)], `Credited ${PROV}.`, 'Any provision was credited when the charge was recorded. This entry closes the Depreciation A/c, so that account is credited.'),
        err([line(PL, 'dr', first), line(DEP, 'cr', first)], 'Transferred only one asset’s depreciation.', 'The Depreciation A/c holds the charge on every asset, and its whole balance is transferred.'),
        err([line(PL, 'dr', total), line(account, 'cr', total)], 'Credited an asset account.', 'The assets were dealt with when depreciation was recorded; this entry only closes the Depreciation A/c.'),
      ],
    });
  },
  verify(q) {
    const total = sumOf((q.prompt.tables?.[0]?.rows ?? []).map((r) => readAmount(r[1])));
    return total > 0 && entryOk(q, [line(PL, 'dr', total), line(DEP, 'cr', total)]);
  },
};

// ---------------------------------------------------------------- c4: selling an asset

const SALE_HEAD = ['Bought on', 'Cost', 'Sold on', 'Sale proceeds'];

/** Bought-on, cost, sold-on and proceeds read back from a sale table. */
function saleFacts(q: EntryQuestion) {
  const [bought, cost, sold, proceeds] = tableRow(q, 0);
  if (bought === undefined || sold === undefined) return null;
  return { bought, sold, cost: readAmount(cost), proceeds: readAmount(proceeds) };
}

export const entryDisposalLossTemplate: Template<EntryQuestion> = {
  ...meta('A09.entry-disposal-loss', 'c4', 'entry', 'medium', 3),
  generate(rng) {
    const s = assetScenario(rng);
    const { account } = ledgerOf(s.asset);
    const rate = rng.pick([10, 15, 20]);
    const i0 = rng.pick([0, 3, 6, 9]);
    const m1 = 12 - i0;
    const k = rng.int(1, 3);
    const js = rng.int(0, 10);
    const ms = js + 1;
    s.startYear = Math.min(s.startYear, 2025 - k);
    const held = m1 + 12 * (k - 1) + ms;
    const cost = costFor(rng, [(rate * held) / 1200, (rate * (held - ms)) / 1200], 100000);
    if (cost === null) return null;
    const asset = { cost, residual: 0, ratePct: rate, purchasedMonth: m1 };
    const atSale = disposal(asset, 'slm', k, ms, 0, true);
    const book = atSale.bookValueAtSale;
    const bookStart = book + atSale.depreciationToSale;
    const proceeds = proceedsFor(rng, book, cost, 0.55, 0.95);
    if (proceeds === null || proceeds >= book) return null;
    const bought = firstOf(s.startYear, i0);
    const sold = endOf(s.startYear + k, js);
    const text = rng.pick([
      `${s.owner} bought ${s.asset.a} on ${bought} and sold it on ${sold}, receiving the proceeds by cheque. Depreciation up to the date of sale has already been charged and credited to the ${account}. Pass the journal entry for the sale.`,
      `On ${sold}, ${s.owner} sold the ${s.asset.the} it had bought on ${bought}; the buyer paid by cheque. The ${account} has already been credited with depreciation up to the date of sale. Journalise the sale.`,
    ]);
    const full = bookStart - (cost * rate) / 100;
    return entryBody(rng, {
      prompt: rich(text, [table(SALE_HEAD, [[bought, rupees(cost), sold, rupees(proceeds)]])]),
      conventions: [slmRateConvention(rate), DIRECT, PUT_TO_USE, MONTHS_IN_USE, SALE_TO_DATE, FY_END],
      hints: ['Find the book value on the date of sale: cost less all depreciation to that date.', 'The asset account is cleared of its book value; the shortfall is a loss.'],
      working: [
        { title: 'Depreciation to the date of sale', text: `${rupees(cost)} × ${rate}% × ${held}/12 = ${rupees(cost - book)}` },
        { title: 'Book value on the date of sale', text: `${rupees(cost)} - ${rupees(cost - book)} = ${rupees(book)}` },
        { title: 'Loss on sale', text: `${rupees(book)} - ${rupees(proceeds)} = ${rupees(book - proceeds)}` },
      ],
      explanation: `The ${account} holds the book value of ${rupees(book)}. The bank receives ${rupees(proceeds)}, and the shortfall of ${rupees(book - proceeds)} is debited as a loss on sale.`,
      answer: directSale(account, proceeds, book),
      narration: `Being the ${s.asset.the} sold and the loss on sale recorded.`,
      distractors: [PROFIT, DEP, PROV],
      errors: [
        err(directSale(account, proceeds, cost), `Credited the ${account} with the original cost.`, `Depreciation to the date of sale has already been credited to the ${account}, so only the book value of ${rupees(book)} is left to remove.`, true),
        err(directSale(account, proceeds, bookStart), 'Left out the depreciation for the year of sale.', `The ${s.asset.the} was used for ${months(ms)} of the year of sale, and that charge was credited to the asset before the sale.`),
        ...(full > proceeds ? [err(directSale(account, proceeds, full), 'Charged a full year in the year of sale.', `Only the ${months(ms)} up to ${sold} are charged.`)] : []),
        err([line(BANK, 'dr', proceeds), line(account, 'cr', proceeds)], `Credited the ${account} with the sale proceeds only.`, 'The whole book value leaves the asset account; the part not recovered is the loss on sale.'),
      ],
    });
  },
  verify(q) {
    const f = saleFacts(q);
    const mr = methodIn(q.conventions);
    const account = accountIn(q.prompt);
    if (f === null || mr === null || account === undefined) return false;
    const book = f.cost - sumOf(chargesByYear(mr.method, f.cost, mr.rate, monthNo(f.bought), monthNo(f.sold) + 1).values());
    return book > f.proceeds && entryOk(q, directSale(account, f.proceeds, Math.round(book))) && near(book, Math.round(book));
  },
};

/** A workable combination for a sale under either method: every charge whole for some cost in range. */
function saleCombo(rng: Rng, method: DepMethod) {
  const rates = method === 'slm' ? [10, 15, 20] : [10, 15, 20, 25];
  const saleMonths = method === 'slm' ? range(0, 10) : [2, 5, 8];
  const combos = rng.shuffle(rates.flatMap((rate) => [0, 3, 6, 9].flatMap((i0) => [1, 2, 3].flatMap((k) => saleMonths.map((js) => ({ rate, i0, k, js }))))));
  const factorsOf = ({ rate, i0, k, js }: { rate: number; i0: number; k: number; js: number }) => {
    const r = rate / 100;
    const m1 = 12 - i0;
    if (method === 'slm') return [(r * (m1 + 12 * (k - 1))) / 12, (r * (js + 1)) / 12];
    const start = (1 - (r * m1) / 12) * (1 - r) ** (k - 1);
    return [start, start * (1 - (r * (js + 1)) / 12)];
  };
  const pick = combos.find((c) => costGrain(factorsOf(c), 1000000) !== null);
  return pick === undefined ? null : { ...pick, factors: factorsOf(pick) };
}

export const entryDisposalProvisionTemplate: Template<EntryQuestion> = {
  ...meta('A09.entry-disposal-provision-method', 'c4', 'entry', 'complex', 4),
  generate(rng) {
    const s = assetScenario(rng);
    const { account } = ledgerOf(s.asset);
    const method: DepMethod = rng.bool() ? 'slm' : 'wdv';
    const combo = saleCombo(rng, method);
    if (combo === null) return null;
    const { rate, i0, k, js } = combo;
    const m1 = 12 - i0;
    const ms = js + 1;
    s.startYear = Math.min(s.startYear, 2025 - k);
    const cost = costFor(rng, combo.factors, 100000);
    if (cost === null) return null;
    const asset = { cost, residual: 0, ratePct: rate, purchasedMonth: m1 };
    const atSale = disposal(asset, method, k, ms, 0, true);
    const book = atSale.bookValueAtSale;
    const bookStart = book + atSale.depreciationToSale;
    const fullYear = ((method === 'slm' ? cost : bookStart) * rate) / 100;
    const provision = cost - book;
    const proceeds = proceedsFor(rng, book, cost, 0.7, 1.25);
    if (proceeds === null) return null;
    const result = proceeds - book;
    const newPrice = Math.round((cost * (1.1 + rng.int(0, 30) / 100)) / 1000) * 1000;
    const bought = firstOf(s.startYear, i0);
    const sold = endOf(s.startYear + k, js);
    const text = rng.pick([
      `${s.owner} keeps its ${account} at cost and credits depreciation to a Provision for Depreciation Account. It bought ${s.asset.a} on ${bought} and sold it on ${sold}, receiving the proceeds by cheque. Depreciation up to the date of sale has been credited to the provision account. A new ${s.asset.the} of the same model now costs ${rupees(newPrice)}. Pass the journal entry for the sale.`,
      `The ${s.asset.the} of ${s.owner}, bought on ${bought}, was sold on ${sold} and the buyer paid by cheque. The asset account is kept at cost, and depreciation up to the date of sale has been credited to a Provision for Depreciation Account. The dealer’s price for a new one is now ${rupees(newPrice)}. Journalise the sale.`,
    ]);
    const outcome = result > 0 ? 'profit' : 'loss';
    return entryBody(rng, {
      prompt: rich(text, [table(SALE_HEAD, [[bought, rupees(cost), sold, rupees(proceeds)]])]),
      conventions: [methodConvention(method, rate), PROVISION, PUT_TO_USE, MONTHS_IN_USE, SALE_TO_DATE, COMBINED, FY_END],
      hints: [
        'Add up all the depreciation from the date of purchase to the date of sale: that is the provision on this asset.',
        'The asset account is credited with cost; the provision on it is debited.',
        'The price of a new asset has nothing to do with this entry.',
      ],
      working: [
        { title: 'Provision on the asset sold', text: `Depreciation from ${bought} to ${sold} = ${rupees(provision)}` },
        { title: 'Book value on the date of sale', text: `${rupees(cost)} - ${rupees(provision)} = ${rupees(book)}` },
        { title: capital(`${outcome} on sale`), text: `${rupees(proceeds)} - ${rupees(book)} = ${rupees(Math.abs(result))} ${outcome}` },
      ],
      explanation: `The ${account} is credited with the cost of ${rupees(cost)} and the ${PROV} is debited with the ${rupees(provision)} on this asset. With ${rupees(proceeds)} received, the ${outcome} on sale is ${rupees(Math.abs(result))}.`,
      answer: provisionSale(account, cost, provision, proceeds),
      narration: `Being the ${s.asset.the} sold, its accumulated depreciation transferred and the ${outcome} on sale recorded.`,
      distractors: [result > 0 ? LOSS : PROFIT, DEP],
      errors: [
        err(directSale(account, proceeds, cost), 'Did not transfer the accumulated depreciation.', `Under the provision method the depreciation to date sits in the ${PROV}. It is debited to close it against the asset sold; leaving it out ${result > 0 ? 'turns the profit into a loss' : 'overstates the loss'}.`, true),
        err(provisionSale(account, cost, cost - bookStart, proceeds), 'Left out the depreciation for the year of sale.', `The ${s.asset.the} was used for ${months(ms)} of the year of sale, and that charge was credited to the provision before the sale.`),
        ...(ms < 12 && fullYear < bookStart ? [err(provisionSale(account, cost, cost - bookStart + fullYear, proceeds), 'Charged depreciation for the whole of the year of sale.', `The ${s.asset.the} was used for only ${months(ms)} of that year.`)] : []),
        err(directSale(account, proceeds, book), `Credited the ${account} with the book value.`, `Under the provision method the asset account carries the original cost, so it is credited with cost and the ${PROV} is debited.`),
      ],
    });
  },
  verify(q) {
    const f = saleFacts(q);
    const mr = methodIn(q.conventions);
    const account = accountIn(q.prompt);
    if (f === null || mr === null || account === undefined) return false;
    const provision = sumOf(chargesByYear(mr.method, f.cost, mr.rate, monthNo(f.bought), monthNo(f.sold) + 1).values());
    return near(provision, Math.round(provision)) && entryOk(q, provisionSale(account, f.cost, Math.round(provision), f.proceeds));
  },
};

// ---------------------------------------------------------------- ledger accounts

const dr = (label: string, n: number): FormatRow => ({ label, cells: [n, null] });
const cr = (label: string, n: number): FormatRow => ({ label, cells: [null, n] });
const totalRow = (n: number): FormatRow => ({ label: 'Total', cells: [n, n], subtotal: true });
const givenRow = (row: FormatRow): FormatRow => ({ ...row, given: true });

const L = {
  bank: 'To Bank A/c',
  bd: 'To Balance b/d',
  dep: 'By Depreciation A/c',
  cd: 'By Balance c/d',
  sale: 'By Bank A/c',
  profit: 'To Profit on Sale A/c',
  loss: 'By Loss on Sale A/c',
  total: 'Total',
  provBd: 'By Balance b/d',
  provCd: 'To Balance c/d',
} as const;

const SYNONYMS: Record<string, string[]> = {
  [L.bank]: ['To Bank', 'To Bank Account'],
  [L.bd]: ['To Balance brought down', 'To Opening Balance b/d'],
  [L.dep]: ['By Depreciation', 'By Depreciation Account'],
  [L.cd]: ['By Balance carried down', 'By Closing Balance c/d'],
  [L.sale]: ['By Bank', 'By Bank Account'],
  [L.profit]: ['To Profit on Sale', 'To Profit and Loss A/c', 'To Profit on Sale of Asset A/c'],
  [L.loss]: ['By Loss on Sale', 'By Profit and Loss A/c', 'By Loss on Sale of Asset A/c'],
  [L.total]: ['Totals'],
  [L.provBd]: ['By Balance brought down', 'By Opening Balance b/d'],
  [L.provCd]: ['To Balance carried down', 'To Closing Balance c/d'],
};

/** Synonyms for the labels the answer uses, plus any extra pairs. */
function alternativesFor(rows: FormatRow[], extra: Record<string, string[]> = {}): Record<string, string[]> {
  const out: Record<string, string[]> = {};
  for (const label of new Set(rows.map((r) => r.label))) {
    const alts = SYNONYMS[label] ?? extra[label];
    if (alts) out[label] = alts;
  }
  return out;
}

/** Each year (closed by a 'Balance c/d' row) has equal debits and credits, and any total row shows them. */
function balancesEachYear(rows: FormatRow[]): boolean {
  let drSum = 0;
  let crSum = 0;
  let closed = false;
  let years = 0;
  for (const row of rows) {
    if (row.subtotal) {
      if (!closed || !near(row.cells[0] ?? NaN, drSum) || !near(row.cells[1] ?? NaN, crSum)) return false;
      [drSum, crSum, closed] = [0, 0, false];
      continue;
    }
    if (closed) [drSum, crSum, closed] = [0, 0, false];
    drSum += row.cells[0] ?? 0;
    crSum += row.cells[1] ?? 0;
    if (/Balance c\/d$/.test(row.label)) {
      years += 1;
      if (!near(drSum, crSum)) return false;
      closed = true;
    }
  }
  return years > 0;
}

/** The answer equals the rows rebuilt from the prompt, every scored label is offered, and each year balances. */
function formatOk(q: FormatQuestion, expected: FormatRow[]): boolean {
  const same =
    q.answer.length === expected.length &&
    q.answer.every((row, i) => {
      const want = expected[i];
      return (
        want !== undefined &&
        row.label === want.label &&
        row.given === want.given &&
        row.subtotal === want.subtotal &&
        row.cells.length === 2 &&
        row.cells.every((c, j) => (c === null ? want.cells[j] === null : near(c, want.cells[j] ?? NaN)))
      );
    });
  return same && balancesEachYear(q.answer) && q.answer.every((r) => r.given === true || q.labels.includes(r.label));
}

const roundRows = (rows: FormatRow[]) => rows.map((r) => ({ ...r, cells: r.cells.map((c) => (c === null ? null : Math.round(c))) }));
const wholeRows = (rows: FormatRow[]) => rows.every((r) => r.cells.every((c) => c === null || near(c, Math.round(c))));

type FormatBody = Omit<FormatQuestion, 'id' | 'templateId' | 'topicId' | 'conceptId' | 'kind' | 'difficulty' | 'marks'>;

/** Assemble a format body; null unless every cell is a whole rupee and each year balances. */
function formatBody(rng: Rng, p: Omit<FormatBody, 'labels' | 'columns'> & { needed: string[]; distractors: string[] }): FormatBody | null {
  if (!wholeRows(p.answer)) return null;
  const answer = roundRows(p.answer);
  if (!balancesEachYear(answer)) return null;
  const { needed, distractors, ...rest } = p;
  return { ...rest, answer, columns: ['Dr ₹', 'Cr ₹'], labels: rng.shuffle([...new Set([...needed, ...distractors])]) };
}

// ---------------------------------------------------------------- c7: asset account for one year

export const formatOneYearTemplate: Template<FormatQuestion> = {
  ...meta('A09.format-asset-account-one-year', 'c7', 'format', 'medium', 4, 2),
  generate(rng) {
    const s = assetScenario(rng);
    const { account } = ledgerOf(s.asset);
    const method: DepMethod = rng.bool() ? 'slm' : 'wdv';
    const rate = rng.pick(method === 'slm' ? [10, 15, 20] : [10, 15, 20, 25]);
    const i = rng.int(1, 11);
    const m = 12 - i;
    const added = costFor(rng, [(rate * m) / 1200], 50000, 1000000);
    if (added === null) return null;
    const k = rng.int(1, 3);
    const base = costFor(rng, [rate / 100], method === 'slm' ? 100000 : 50000, 2000000);
    if (base === null) return null;
    // Straight-line: `base` is the original cost of the asset already held; written-down value: its book value.
    const old = method === 'slm' ? schedule({ cost: base, residual: 0, ratePct: rate, purchasedMonth: 12 }, 'slm', k + 1) : [];
    const opening = method === 'slm' ? (old[k - 1]?.closing ?? NaN) : base;
    const depOld = method === 'slm' ? (old[k]?.depreciation ?? NaN) : wdvAnnual(base, rate);
    const depNew = schedule({ cost: added, residual: 0, ratePct: rate, purchasedMonth: m }, method, 1)[0]?.depreciation ?? NaN;
    const dep = depOld + depNew;
    const closing = opening + added - dep;
    const start = yearStart(s.startYear);
    const ended = yearEnd(s.startYear);
    const bought = firstOf(s.startYear, i);
    // In date order: the original purchase (straight-line only), the opening balance, then the new purchase.
    const rows = [
      ...(method === 'slm' ? [[yearStart(s.startYear - k), `Original cost of the ${s.asset.the} held on ${start}`, rupees(base)]] : []),
      [start, `Balance of the ${account}`, rupees(opening)],
      [bought, `Another ${s.asset.the} bought, paid by cheque`, rupees(added)],
    ];
    const text = rng.pick([
      `${s.owner} credits depreciation directly to its ${account}. The details below relate to the year from ${start}. Prepare the ${account} for the year ended ${ended}.`,
      `The ${account} of ${s.owner} had a debit balance on ${start}, being the book value of the ${s.asset.the} then held. Another one was bought during the year. Prepare the ${account} for the year ended ${ended}.`,
      `Using the details below, prepare the ${account} of ${s.owner} for the year ended ${ended}. Depreciation is written off directly in the asset account.`,
    ]);
    const answer = [
      givenRow(dr(L.bd, opening)),
      dr(L.bank, added),
      cr(L.dep, dep),
      cr(L.cd, closing),
      totalRow(opening + added),
      dr(L.bd, closing),
    ];
    return formatBody(rng, {
      prompt: rich(text, [table(['Date', 'Particulars', 'Amount'], rows)]),
      conventions: [methodConvention(method, rate), DIRECT, PUT_TO_USE, MONTHS_IN_USE, ONE_ROW, BY_CHEQUE, FY_END],
      hints: [
        'The opening balance is printed for you. Work out the year’s depreciation on each asset.',
        'Charge the new asset only for the months it was in use.',
        'The balance carried down is brought down on the first day of the next year.',
      ],
      working: [
        {
          title: `Depreciation on the ${s.asset.the} already held`,
          text: method === 'slm' ? `${rupees(base)} × ${rate}% = ${rupees(depOld)}` : `${rupees(opening)} × ${rate}% = ${rupees(depOld)}`,
        },
        { title: `Depreciation on the ${s.asset.the} bought on ${bought}`, text: `${rupees(added)} × ${rate}% × ${m}/12 = ${rupees(depNew)}` },
        { title: 'Balance carried down', text: `${rupees(opening)} + ${rupees(added)} - ${rupees(dep)} = ${rupees(closing)}` },
      ],
      explanation: `The account starts with the book value of ${rupees(opening)}, is debited with the purchase of ${rupees(added)} and credited with the year’s depreciation of ${rupees(dep)}, leaving ${rupees(closing)} to carry down to ${yearStart(s.startYear + 1)}.`,
      title: account,
      answer,
      alternatives: alternativesFor(answer),
      needed: [L.bd, L.bank, L.dep, L.cd, L.total],
      distractors: ['To Depreciation A/c', 'By Bank A/c', 'By Provision for Depreciation A/c', 'By Balance b/d'],
      errors: [
        err(L.dep, `Charged a full year’s depreciation on the ${s.asset.the} bought on ${bought}.`, `It was in use for only ${months(m)} of the year.`, true),
        method === 'slm'
          ? err(L.dep, 'Applied the rate to the opening book value.', 'On the straight-line method the rate applies to the original cost of each asset.')
          : err(L.dep, 'Charged depreciation on the opening balance only.', 'The asset bought during the year is depreciated too, for the months it was in use.'),
        err(L.cd, 'Carried down the balance before taking off depreciation.', 'Depreciation is credited first; the balance carried down is what is left.'),
      ],
    });
  },
  verify(q) {
    const mr = methodIn(q.conventions);
    const rowOf = (re: RegExp) => (q.prompt.tables?.[0]?.rows ?? []).find((r) => re.test(r[1] ?? '')) ?? [];
    const [start, , openingCell] = rowOf(/^Balance of the /);
    const [bought, , addedCell] = rowOf(/^Another /);
    if (mr === null || start === undefined || bought === undefined) return false;
    const fy = fyOf(start);
    const end = fy * 12 + 12;
    const opening = readAmount(openingCell);
    const added = readAmount(addedCell);
    let depOld: number;
    if (mr.method === 'slm') {
      const [origin, , baseCell] = rowOf(/^Original cost of the /);
      if (origin === undefined) return false;
      const byYear = chargesByYear('slm', readAmount(baseCell), mr.rate, monthNo(origin), end);
      if (!near(readAmount(baseCell) - sumOf([...byYear.entries()].filter(([y]) => y < fy).map(([, c]) => c)), opening)) return false;
      depOld = byYear.get(fy) ?? NaN;
    } else {
      depOld = chargesByYear('wdv', opening, mr.rate, fy * 12, end).get(fy) ?? NaN;
    }
    const dep = depOld + (chargesByYear(mr.method, added, mr.rate, monthNo(bought), end).get(fy) ?? NaN);
    const closing = opening + added - dep;
    return formatOk(q, [givenRow(dr(L.bd, opening)), dr(L.bank, added), cr(L.dep, dep), cr(L.cd, closing), totalRow(opening + added), dr(L.bd, closing)]);
  },
};

// ---------------------------------------------------------------- c4: asset account over three years with a sale

// ---------------------------------------------------------------- c7: journalising a year

// ---------------------------------------------------------------- long answers

// ---------------------------------------------------------------- export

export const appliedTemplates: Template[] = [
  entryPurchaseTemplate,
  entryAnnualDirectTemplate,
  entryAnnualProvisionTemplate,
  entryTransferTemplate,
  entryDisposalLossTemplate,
  entryDisposalProvisionTemplate,
  formatOneYearTemplate,
];
