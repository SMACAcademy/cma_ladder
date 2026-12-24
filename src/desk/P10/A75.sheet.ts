/** A75.d1: a whole Balance Sheet in the form of Division II, in which the retained earnings are found as the balance. */
import { balanceSheet, loanSplit } from '@/engine/accounting/scheduleThree';
import { nos } from '@/generators/A/company.shared';
import type { Rng } from '@/generators/rng';
import { wholeQuestion } from '../desk';
import type { DeskSheet } from '../types';
import { given, grab, money, note, pickCompany, statement } from './company.kit';
import { agrees, clean, figure, inr, num, step, unitsFor } from './kit';

function build(rng: Rng): DeskSheet | null {
  const plant = rng.step(70_00_000, 1_10_00_000, 2_00_000);
  const office = rng.step(8_00_000, 14_00_000, 1_00_000);
  const flats = rng.step(15_00_000, 25_00_000, 1_00_000);
  const goodwill = rng.step(4_00_000, 9_00_000, 50_000);
  const held = rng.step(6_00_000, 12_00_000, 50_000);
  const landlord = rng.step(1_00_000, 2_50_000, 10_000);
  const lathe = rng.step(2_00_000, 5_00_000, 20_000);
  const stock = rng.step(12_00_000, 20_00_000, 50_000);
  const debtors = rng.step(9_00_000, 16_00_000, 50_000);
  const allowance = rng.step(20_000, 70_000, 5000);
  const cash = rng.step(1_50_000, 4_00_000, 10_000);
  const fixed = rng.step(3_00_000, 6_00_000, 50_000);
  const accrued = rng.step(12_000, 40_000, 2000);
  const prepaid = rng.step(20_000, 60_000, 4000);
  const credit = rng.step(60_000, 1_80_000, 10_000);

  const shares = rng.step(3_00_000, 5_00_000, 20_000);
  const premium = rng.step(5_00_000, 10_00_000, 50_000);
  const general = rng.step(6_00_000, 12_00_000, 50_000);
  const revaluation = rng.step(3_00_000, 8_00_000, 40_000);
  const rate = rng.pick([8, 9, 10]);
  const preference = rng.step(8_00_000, 15_00_000, 1_00_000);
  const debentures = rng.step(10_00_000, 18_00_000, 1_00_000);
  const loan = rng.step(8_00_000, 16_00_000, 1_00_000);
  const { current: soon, nonCurrent: later } = loanSplit(loan, loan / 4);
  const lease = office - rng.step(50_000, 1_50_000, 10_000);
  const leaseSoon = rng.step(1_20_000, 2_40_000, 10_000);
  const gratuity = rng.step(3_00_000, 7_00_000, 40_000);
  const deferred = rng.step(1_50_000, 4_50_000, 30_000);
  const overdraft = rng.step(2_00_000, 5_00_000, 20_000);
  const [small, others] = [rng.step(80_000, 2_00_000, 10_000), rng.step(4_00_000, 8_00_000, 20_000)];
  const interest = rng.step(40_000, 90_000, 5000);
  const machine = rng.step(1_00_000, 3_00_000, 20_000);
  const customers = rng.step(60_000, 1_60_000, 10_000);
  const statutory = rng.step(50_000, 1_30_000, 8000);
  const leave = rng.step(40_000, 1_20_000, 10_000);
  const tax = rng.step(4_00_000, 7_00_000, 20_000);
  const advance = tax - rng.step(40_000, 1_20_000, 10_000);

  const capital = shares * 10;
  const borrowings = debentures + preference + later;
  const currentFinancial = overdraft + soon + leaseSoon + small + others + interest + machine;
  const known = [premium, general, revaluation];
  const lines = {
    nonCurrentLiabilities: [borrowings, lease - leaseSoon, gratuity, deferred],
    currentLiabilities: [currentFinancial, customers + statutory, leave, tax - advance],
    nonCurrentAssets: [plant, office, flats, goodwill, held + landlord, lathe],
    currentAssets: [stock, debtors - allowance, cash, fixed, accrued, prepaid + credit],
  };
  const retained = balanceSheet({ equity: [capital, ...known], ...lines }).gap;
  const x = balanceSheet({ equity: [capital, ...known, retained], ...lines });
  if (!clean(soon, retained) || retained < 6_00_000 || retained > 45_00_000) return null;
  const otherEquity = premium + general + revaluation + retained;
  const who = pickCompany(rng);
  return {
    prompt: {
      text: `${who} follows Ind AS. These balances are taken from its books on 31 March 2027, after all adjustments. The retained earnings have been left out of the list. Prepare the Balance Sheet in the form of Division II of Schedule III, and find the retained earnings as the balance. Give notes on borrowings, other equity, other financial items and other current items.`,
      tables: [
        given([
          ['Plant and buildings in use, net of depreciation', plant], ['Right to use a leased office', office], ['Flats let to tenants', flats], ['Goodwill', goodwill], ['Shares of other companies, held for many years', held],
          ['Refundable deposit with a landlord, for a lease up to 2033', landlord], ['Advance for a lathe', lathe], ['Inventories', stock], ['Trade receivables', debtors], ['Cash, and bank balance in current account', cash],
          ['Bank deposit made for ten months', fixed], ['Interest accrued on the deposit', accrued], ['Prepaid insurance', prepaid], ['GST input credit', credit], ['Advance tax for 2026-27', advance],
        ], ['Assets', '₹']),
        given([
          [`Equity share capital: ${nos(shares)} shares of 10 rupees each`, capital], ['Securities Premium', premium], ['General Reserve', general], ['Revaluation surplus', revaluation],
          ['Debentures, secured, to be redeemed in 2032', debentures], [`${rate}% Preference shares, to be redeemed in 2031`, preference], ['Term loan, secured', loan], ['Lease liabilities', lease], ['Provision for gratuity', gratuity], ['Deferred tax liability', deferred],
          ['Bank overdraft', overdraft], ['Trade payables: micro and small enterprises', small], ['Trade payables: others', others], ['Interest accrued on borrowings', interest], ['Owed to the seller of a machine', machine],
          ['Advances from customers for goods', customers], ['GST and provident fund to be paid over', statutory], ['Provision for leave to be encashed next year', leave], ['Provision for tax for 2026-27', tax], ['Allowance for expected credit loss on trade receivables', allowance],
        ], ['Equity, liabilities and allowances', '₹']),
      ],
    },
    conventions: [
      `Of the term loan, one-quarter is due in 2027-28. Of the lease liabilities, ${inr(leaseSoon)} is due in 2027-28.`,
      'Show the right to use the office on a line of its own among non-current assets.',
      'The company must redeem the preference shares. The gratuity will be paid after many years.',
      'Figures of the year before and further notes are not needed.',
    ],
    checkpoints: [
      money('assets', 'Total assets', x.assets, 'Advance tax is not among them: it is set off against the provision for tax.'),
      money('borrowings', 'Non-current borrowings', borrowings, 'The preference shares must be redeemed, so they are a borrowing. Leave out what is due within a year.'),
      money('financial', 'Current financial liabilities', currentFinancial, 'Current borrowings, lease liabilities due soon, both groups of suppliers, and other sums payable in cash under contracts.'),
      money('liabilities', 'Total liabilities, without equity', x.nonCurrentLiabilities + x.currentLiabilities, 'Add provisions, deferred tax, other current liabilities and tax less advance tax.', (o) => (o.borrowings ?? 0) + lease - leaseSoon + gratuity + deferred + (o.financial ?? 0) + customers + statutory + leave + tax - advance),
      money('retained', 'Retained earnings, the figure found', retained, 'Total assets less liabilities is total equity. Take off share capital and the known reserves.', (o) => (o.assets ?? 0) - (o.liabilities ?? 0) - capital - premium - general - revaluation),
    ],
    answer: [
      {
        text: '**1. The Balance Sheet**',
        tables: [
          statement(`Balance Sheet of ${who} as at 31 March 2027`, [
            ['**ASSETS**', '', null],
            ['(1) Non-current assets', '', null],
            ['Property, plant and equipment', '', plant],
            ['Right-of-use assets', '', office],
            ['Investment property', '', flats],
            ['Goodwill', '', goodwill],
            ['Financial assets: investments', '', held],
            ['Financial assets: other financial assets', '1', landlord],
            ['Other non-current assets', '2', lathe],
            ['(2) Current assets', '', null],
            ['Inventories', '', stock],
            ['Financial assets: trade receivables', '3', debtors - allowance],
            ['Financial assets: cash and cash equivalents', '', cash],
            ['Financial assets: other bank balances', '', fixed],
            ['Financial assets: other financial assets', '1', accrued],
            ['Other current assets', '4', prepaid + credit],
            ['**Total assets**', '', x.assets],
            ['**EQUITY AND LIABILITIES**', '', null],
            ['Equity share capital', '', capital],
            ['Other equity', '5', otherEquity],
            ['(1) Non-current liabilities', '', null],
            ['Financial liabilities: borrowings', '6', borrowings],
            ['Financial liabilities: lease liabilities', '', lease - leaseSoon],
            ['Provisions: gratuity', '', gratuity],
            ['Deferred tax liabilities', '', deferred],
            ['(2) Current liabilities', '', null],
            ['Financial liabilities: borrowings', '6', overdraft + soon],
            ['Financial liabilities: lease liabilities', '', leaseSoon],
            ['Trade payables: (A) micro and small enterprises', '', small],
            ['Trade payables: (B) others', '', others],
            ['Financial liabilities: other financial liabilities', '7', interest + machine],
            ['Other current liabilities', '8', customers + statutory],
            ['Provisions: leave', '', leave],
            ['Current tax liabilities (net)', '9', tax - advance],
            ['**Total equity and liabilities**', '', x.liabilities],
          ], ['Note', '₹']),
        ],
      },
      {
        text: `**2. The figure found: retained earnings**\nCurrent financial liabilities: ${num(overdraft + soon)} + ${num(leaseSoon)} + ${num(small)} + ${num(others)} + ${num(interest + machine)} = ${inr(currentFinancial)}.\nAll liabilities: ${inr(x.nonCurrentLiabilities)} non-current + ${inr(x.currentLiabilities)} current = ${inr(x.nonCurrentLiabilities + x.currentLiabilities)}.\nTotal equity: ${inr(x.assets)} − ${inr(x.nonCurrentLiabilities + x.currentLiabilities)} = ${inr(x.equity)}.\nRetained earnings: ${inr(x.equity)} − share capital ${inr(capital)} − other reserves ${inr(premium + general + revaluation)} = ${inr(retained)}.`,
      },
      {
        text: '**3. Notes**',
        tables: [
          statement('Note 1. Other financial assets', [['Security deposit with a landlord', landlord, null], ['Interest accrued on a bank deposit', null, accrued]], ['Non-current ₹', 'Current ₹']),
          note(2, 'Other non-current assets', [['Capital advance for a lathe', lathe]]),
          note(3, 'Trade receivables', [['Total due', debtors], ['Less: Allowance for expected credit loss', -allowance], ['**Total**', debtors - allowance]]),
          note(4, 'Other current assets', [['Prepaid insurance', prepaid], ['GST input credit', credit], ['**Total**', prepaid + credit]]),
          note(5, 'Other equity', [['Securities Premium', premium], ['General Reserve', general], ['Revaluation surplus', revaluation], ['Retained earnings (the figure found)', retained], ['**Total**', otherEquity]]),
          statement('Note 6. Borrowings', [['Debentures, secured', debentures, null], [`${rate}% Preference shares, to be redeemed in 2031`, preference, null], ['Term loan, secured', later, null], ['Current maturities of the term loan', null, soon], ['Bank overdraft', null, overdraft], ['**Total**', borrowings, overdraft + soon]], ['Non-current ₹', 'Current ₹']),
          note(7, 'Other financial liabilities', [['Interest accrued on borrowings', interest], ['Payable for a machine', machine], ['**Total**', interest + machine]]),
          note(8, 'Other current liabilities', [['Advances from customers', customers], ['GST and provident fund', statutory], ['**Total**', customers + statutory]]),
          note(9, 'Current tax liabilities', [['Provision for tax', tax], ['Less: Advance tax', -advance], ['**Total**', tax - advance]]),
        ],
      },
    ],
    guide: [
      step(1, 'The order of Division II: assets first, then equity, then liabilities, with the lines in their places'),
      step(1, `Investment property of ${inr(flats)}, goodwill and the right to use the office on lines of their own`),
      step(1, 'Financial assets kept apart from other assets, both non-current and current'),
      step(1, `Preference shares among non-current borrowings of ${inr(borrowings)}, and not in equity`),
      step(1, `Loan and lease liabilities split: ${inr(soon)} and ${inr(leaseSoon)} are current`),
      step(0.5, 'Interest accrued and the sum owed for the machine under other financial liabilities'),
      step(0.5, 'Advances from customers and statutory dues under other current liabilities'),
      step(0.5, `Tax shown net at ${inr(tax - advance)}, on its own line`),
      step(0.5, `Retained earnings of ${inr(retained)} found, and both totals at ${inr(x.assets)}`),
    ],
    watch: [
      'The balancing figure takes in every slip you make. Classify each item first, and find retained earnings last.',
      'Prepaid insurance, GST credit and advances for goods are not financial. No cash will come or go for them under a contract.',
      'A bank deposit made for ten months is not a cash equivalent. It has a line of its own.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const lists = (s.prompt.tables ?? []).map((t) => t.rows.map((r) => [r[0] ?? '', Number((r[1] ?? '').replace(/,/g, ''))] as const));
  const sum = (i: number, keep: RegExp) => (lists[i] ?? []).reduce((a, [l, x]) => (keep.test(l) ? a + x : a), 0);
  const v = (l: string) => figure(s, l);
  const leaseSoon = grab(s, /lease liabilities, ₹ ([\d,]+) is due/);
  const loan = v('Term loan, secured');
  const net = v('Provision for tax for 2026-27') - v('Advance tax for 2026-27');
  const assets = sum(0, /./) - v('Advance tax for 2026-27') - v('Allowance for expected credit loss on trade receivables');
  const borrowings = sum(1, /Debentures|Preference/) + (loan * 3) / 4;
  const financial = loan / 4 + leaseSoon + sum(1, /overdraft|Trade payables|Interest accrued|seller/);
  const liabilities = sum(1, /Debentures|Preference|loan|Lease|gratuity|Deferred|overdraft|payables|Interest|seller|Advances|GST|leave/) + net;
  const retained = assets - liabilities - sum(1, /Equity share|Securities|General|Revaluation/);
  return agrees(s, { assets, borrowings, financial, liabilities, retained });
}

export const sheetUnit = wholeQuestion(unitsFor('A75')(1, 'Balance Sheet of a company on Ind AS', 'The statement in the form of Division II, with retained earnings to be found', { build, verify }));
