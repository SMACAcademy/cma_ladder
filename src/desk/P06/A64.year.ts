/** A64.d1: taxable income, current tax, deferred tax on three timing differences, the journal and both deferred tax accounts. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { given, grab, journal, money, pickCompany, statement } from './A60.kit';
import { account, agrees, clean, inr, step, unitsFor } from './kit';

const L = {
  profit: 'Profit before tax in the books',
  book: 'Depreciation charged in the books',
  tax: 'Depreciation allowed for tax',
  made: 'Provision for doubtful debts charged this year',
  used: 'Debts written off against the provision, allowed for tax this year',
  fine: 'Penalty charged in the books',
  accrued: 'Interest accrued in the books, to be received and taxed next year',
} as const;

function build(rng: Rng): DeskSheet | null {
  const t = rng.pick([25, 30]);
  const k = (x: number) => (x * t) / 100;
  const profit = 20_000 * rng.int(60, 200);
  const book = 20_000 * rng.int(10, 30);
  const tax = book + 20_000 * rng.int(4, 20);
  const used = 20_000 * rng.int(2, 8);
  const made = used + 20_000 * rng.int(2, 9);
  const fine = 20_000 * rng.int(1, 6);
  const accrued = 20_000 * rng.int(2, 7);
  const [oldL, oldA] = [20_000 * rng.int(15, 50), used + 20_000 * rng.int(1, 6)];
  const income = profit + book - tax + made - used + fine - accrued;
  const [up, down] = [k(tax - book + accrued), k(made - used)];
  const current = k(income);
  const after = profit - current - up + down;
  if (!clean(current, up, down, after, k(oldL), k(oldA)) || up === down || income === profit) return null;
  const who = pickCompany(rng);
  const [dtl, dta] = ['Deferred Tax Liability', 'Deferred Tax Asset'];
  return {
    prompt: {
      text: `The figures of ${who} for the year ended 31 March 2027 are given below. The rate of tax is ${t}%, as in earlier years. On 1 April 2026 the books showed a deferred tax liability of ${inr(k(oldL))} and a deferred tax asset of ${inr(k(oldA))}, for the provision for doubtful debts. Tax law allows a doubtful debt only when it is written off, and it never allows the penalty. Work out the taxable income, the current tax and the deferred tax of the year. Pass the journal entries for tax, prepare the two deferred tax accounts, and show the profit after tax.`,
      tables: [given([[L.profit, profit], [L.book, book], [L.tax, tax], [L.made, made], [L.used, used], [L.fine, fine], [L.accrued, accrued]])],
    },
    conventions: ['Future taxable income is reasonably certain, and no losses are carried forward. Deferred tax liability and asset are kept in separate accounts.'],
    checkpoints: [
      money('income', 'Taxable income', income, 'Add back what tax does not allow this year. Deduct what it allows or leaves for next year.'),
      money('current', 'Current tax', current, 'The rate on the taxable income.', (o) => k(o.income ?? 0)),
      money('up', 'Increase in deferred tax liability', up, 'Two differences put tax off: the depreciation and the accrued interest.'),
      money('down', 'Increase in deferred tax asset', down, 'The new provision adds to the asset, and the debts written off use it up.'),
      money('after', 'Profit after tax', after, 'Profit before tax, less current tax and the liability, plus the asset.', (o) => profit - (o.current ?? 0) - (o.up ?? 0) + (o.down ?? 0)),
    ],
    answer: [
      {
        text: '**1. Taxable income and tax**',
        tables: [
          statement('Year ended 31 March 2027', [
            ['Profit before tax in the books', profit],
            ['Add: Depreciation in the books', book],
            ['Add: Provision for doubtful debts', made],
            ['Add: Penalty, a permanent difference', fine],
            ['Less: Depreciation allowed for tax', -tax],
            ['Less: Debts written off', -used],
            ['Less: Interest accrued, taxed next year', -accrued],
            ['**Taxable income**', income],
            [`**Current tax at ${t}%**`, current],
          ]),
          statement('Deferred tax', [
            ['Depreciation: more allowed for tax', tax - book, k(tax - book), null],
            ['Interest accrued, taxed later', accrued, k(accrued), null],
            ['Provision made, less debts written off', made - used, null, down],
            ['**Total**', null, up, down],
          ], ['Difference ₹', 'Liability ₹', 'Asset ₹']),
        ],
      },
      {
        text: '**2. Journal entries on 31 March 2027**',
        tables: [
          journal('Journal', [
            { on: '31 March 2027', dr: [['Profit and Loss', current]], cr: [['Provision for Current Tax', current]], being: 'current tax of the year provided' },
            { on: '31 March 2027', dr: [['Profit and Loss', up]], cr: [[dtl, up]], being: 'tax put off to later years charged' },
            { on: '31 March 2027', dr: [[dta, down]], cr: [['Profit and Loss', down]], being: 'net asset on the provision for doubtful debts recognised' },
          ]),
        ],
      },
      {
        text: '**3. Deferred tax accounts**',
        tables: [
          account(`${dtl} Account`, ['₹'], [['31 March 2027: To Balance c/d', k(oldL) + up]], [['1 April 2026: By Balance b/d', k(oldL)], ['31 March 2027: By Profit and Loss A/c', up]]),
          account(`${dta} Account`, ['₹'], [['1 April 2026: To Balance b/d', k(oldA)], ['31 March 2027: To Profit and Loss A/c', down]], [['31 March 2027: By Balance c/d', k(oldA) + down]]),
        ],
      },
      {
        text: '**4. Profit after tax**',
        tables: [
          statement('Statement of profit and loss (part)', [
            ['Profit before tax', profit],
            ['Less: Current tax', -current],
            ['Less: Deferred tax liability', -up],
            ['Add: Deferred tax asset', down],
            ['**Profit after tax**', after],
          ]),
        ],
      },
      { text: `**Check**\nTax expense: ${inr(current)} + ${inr(up)} − ${inr(down)} = ${inr(profit - after)}. The quick way gives the same: (${inr(profit)} + ${inr(fine)}) × ${t}% = ${inr(k(profit + fine))}.` },
    ],
    guide: [
      step(1, 'Depreciation, provision, debts written off and penalty adjusted in the right direction'),
      step(0.5, 'Accrued interest deducted from the taxable income'),
      step(1, `Current tax of ${inr(current)}`),
      step(1, `Deferred tax liability of ${inr(up)} on depreciation and accrued interest`),
      step(1, `Deferred tax asset of ${inr(down)} on the provision, net of debts written off`),
      step(1, 'Journal entries with date and narrations'),
      step(1, 'Both deferred tax accounts, with opening and closing balances'),
      step(0.5, `Profit after tax of ${inr(after)}`),
    ],
    watch: [
      'The penalty raises current tax, but it makes no deferred tax.',
      'Debts written off this year use up a part of the asset made in earlier years.',
      'The opening balances do not enter the charge of the year.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const x = Object.fromEntries((s.prompt.tables?.[0]?.rows ?? []).map(([l, v]) => [l, Number((v ?? '').replace(/,/g, ''))])) as Record<string, number>;
  const of = (l: string) => x[l] ?? NaN;
  const t = grab(s, /rate of tax is (\d+)%/) / 100;
  // From the tax expense back to the current tax.
  const expense = (of(L.profit) + of(L.fine)) * t;
  const up = (of(L.tax) - of(L.book) + of(L.accrued)) * t;
  const down = (of(L.made) - of(L.used)) * t;
  const current = expense - up + down;
  return agrees(s, { income: Math.round(current / t), current, up, down, after: of(L.profit) - expense });
}

export const yearUnit = unitsFor('A64')(1, 'Current and deferred tax of one year', 'Taxable income, the journal, both deferred tax accounts and profit after tax', { build, verify });
