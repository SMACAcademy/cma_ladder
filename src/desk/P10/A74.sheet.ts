/** A74.d1: a whole Balance Sheet from balances and adjustments, with its notes. General Reserve makes the balances agree, so the statement does as well. */
import { balanceSheet, closingSurplus, loanSplit } from '@/engine/accounting/scheduleThree';
import { nos } from '@/generators/A/company.shared';
import type { Rng } from '@/generators/rng';
import { wholeQuestion } from '../desk';
import type { DeskSheet } from '../types';
import { given, grab, money, note, pickCompany, statement } from './company.kit';
import { agrees, clean, figure, inr, num, step, unitsFor } from './kit';

function build(rng: Rng): DeskSheet | null {
  const shares = rng.step(3_00_000, 5_00_000, 20_000);
  const capital = shares * 10;
  const unpaid = rng.step(20_000, 60_000, 5000);
  const premium = rng.step(3_00_000, 6_00_000, 50_000);
  const surplus0 = rng.step(3_00_000, 6_00_000, 20_000);
  const rate = rng.pick([8, 9, 10, 12]);
  const debentures = rng.step(10_00_000, 18_00_000, 1_00_000);
  const interest = (debentures * rate) / 200;
  const instalment = rng.step(60_000, 1_50_000, 10_000);
  const left = rng.int(8, 14);
  const loan = instalment * left;
  const { current: soon, nonCurrent: later } = loanSplit(loan, 4 * instalment);
  const credit = rng.step(2_00_000, 5_00_000, 20_000);
  const [small, others] = [rng.step(60_000, 1_80_000, 10_000), rng.step(3_00_000, 6_00_000, 20_000)];
  const unclaimed = rng.step(10_000, 30_000, 2000);
  const plant = rng.step(60_00_000, 80_00_000, 2_00_000);
  const dep0 = rng.step(10_00_000, 18_00_000, 50_000);
  const dep = plant / 10;
  const shed = rng.step(3_00_000, 8_00_000, 40_000);
  const boiler = rng.step(1_00_000, 3_00_000, 20_000);
  const subsidiary = rng.step(4_00_000, 9_00_000, 50_000);
  const deposit = rng.step(40_000, 1_20_000, 10_000);
  const stock = rng.step(8_00_000, 14_00_000, 20_000);
  const debtors = rng.step(6_00_000, 12_00_000, 20_000);
  const doubtful = rng.step(20_000, 50_000, 5000);
  const bank = rng.step(1_50_000, 4_00_000, 10_000);
  const prepaid = rng.step(20_000, 60_000, 4000);
  const before = rng.step(20_00_000, 30_00_000, 40_000);
  const beforeTax = before - dep - interest;
  const tax = beforeTax / 4;
  const profit = beforeTax - tax;
  const advance = rng.step(1_50_000, 3_50_000, 10_000);
  const interim = shares / 2;
  const transfer = rng.step(1_00_000, 3_00_000, 50_000);
  const guarantee = rng.step(5_00_000, 9_00_000, 50_000);
  const debits = unpaid + plant + shed + boiler + subsidiary + deposit + stock + debtors + bank + prepaid + advance + interim;
  const general = debits - (capital + premium + surplus0 + debentures + loan + credit + small + others + unclaimed + dep0 + doubtful + before);
  if (!clean(interest, tax, profit) || general < 4_00_000 || general > 25_00_000 || tax - advance < 20_000) return null;
  const surplus = closingSurplus({ opening: surplus0, profit, toReserves: transfer, dividends: interim });
  const reserves = premium + general + transfer + surplus;
  const x = balanceSheet({
    equity: [capital - unpaid, reserves],
    nonCurrentLiabilities: [debentures + later],
    currentLiabilities: [credit + soon, small, others, interest + unclaimed, tax - advance],
    nonCurrentAssets: [plant - dep0 - dep, shed, subsidiary, boiler, deposit],
    currentAssets: [stock, debtors - doubtful, bank, prepaid],
  });
  if (x.gap !== 0) throw new Error(`A74.d1: totals differ by ${x.gap}`);
  const who = pickCompany(rng);
  return {
    prompt: {
      text: `These are the balances of ${who} on 31 March 2027. The company follows the Accounting Standards. Make the adjustments given below, and prepare its Balance Sheet in the form of Division I of Schedule III, with notes. The total of the credit balances equals the total of the debit balances.`,
      tables: [
        given([
          ['Plant, at cost', plant], ['Shed under construction', shed], ['Advance to the maker of a boiler', boiler], ['Shares of a subsidiary', subsidiary], ['Security deposit with the electricity board', deposit],
          ['Inventories', stock], ['Trade receivables', debtors], ['Balance with bank', bank], ['Prepaid insurance', prepaid], ['Advance tax for 2026-27', advance], ['Interim dividend paid', interim], ['Calls unpaid', unpaid],
        ], ['Debit balances', '₹']),
        given([
          [`Equity share capital: ${nos(shares)} shares of 10 rupees each`, capital], ['Securities Premium', premium], ['General Reserve on 1 April 2026', general], ['Surplus on 1 April 2026', surplus0], ['Profit for the year, before the adjustments', before],
          [`${rate}% Debentures, secured, to be redeemed in 2032`, debentures], ['Term loan from a bank, secured', loan], ['Cash credit from a bank, secured on stocks', credit],
          ['Trade payables: micro and small enterprises', small], ['Trade payables: others', others], ['Unclaimed dividend', unclaimed], ['Accumulated depreciation on 1 April 2026', dep0], ['Provision for doubtful debts', doubtful],
        ], ['Credit balances', '₹']),
      ],
    },
    conventions: [
      'The authorised capital is 6,00,000 equity shares of ₹ 10 each.',
      'Depreciate plant at 10% on cost.',
      `Interest on the debentures is unpaid for the last six months: ${inr(interest)}. It is not yet due.`,
      'Provide for tax at 25% of the profit after these two charges. Ignore deferred tax.',
      `The term loan is repaid in quarterly instalments of ${inr(instalment)}. The next one is due on 30 June 2027.`,
      `Transfer ${inr(transfer)} to General Reserve. In May 2027 the board proposed a final dividend of ₹ 1 a share.`,
      `The company has guaranteed a loan of ${inr(guarantee)} taken by its subsidiary. Figures of the year before are not needed.`,
    ],
    checkpoints: [
      money('profit', 'Profit for the year after the adjustments', profit, 'Charge depreciation and the unpaid interest first, and then tax at a quarter of the rest.'),
      money('reserves', 'Reserves and surplus', reserves, 'Premium, General Reserve and Surplus. The interim dividend is deducted, and the proposed one is not.', (o) => premium + general + surplus0 + (o.profit ?? 0) - interim),
      money('short', 'Short-term borrowings', credit + soon, 'The cash credit, and four quarterly instalments of the term loan.'),
      money('current', 'Total current liabilities', x.currentLiabilities, 'Short-term borrowings, both groups of suppliers, other current liabilities, and tax less advance tax.', (o) => (o.short ?? 0) + small + others + interest + unclaimed + (o.profit ?? 0) / 3 - advance),
      money('ppe', 'Property, plant and equipment', plant - dep0 - dep, 'Cost less the depreciation of all years, this one included.'),
      money('total', 'Total of the Balance Sheet', x.assets, 'Add up both sides separately. They must agree.', (o) => (o.ppe ?? 0) + shed + boiler + subsidiary + deposit + x.currentAssets),
    ],
    answer: [
      {
        text: `**1. Profit after the adjustments**\n${inr(before)} − depreciation ${inr(dep)} − interest ${inr(interest)} = ${inr(beforeTax)}. Tax at 25% is ${inr(tax)}, and the profit for the year is ${inr(profit)}.`,
      },
      {
        text: '**2. The Balance Sheet**',
        tables: [
          statement(`Balance Sheet of ${who} as at 31 March 2027`, [
            ['**I. EQUITY AND LIABILITIES**', '', null],
            ['(1) Shareholders’ funds', '', null],
            ['Share capital', '1', capital - unpaid],
            ['Reserves and surplus', '2', reserves],
            ['(2) Share application money pending allotment', '', 0],
            ['(3) Non-current liabilities', '', null],
            ['Long-term borrowings', '3', debentures + later],
            ['(4) Current liabilities', '', null],
            ['Short-term borrowings', '4', credit + soon],
            ['Trade payables: (A) micro and small enterprises', '', small],
            ['Trade payables: (B) others', '', others],
            ['Other current liabilities', '5', interest + unclaimed],
            ['Short-term provisions', '6', tax - advance],
            ['**Total**', '', x.liabilities],
            ['**II. ASSETS**', '', null],
            ['(1) Non-current assets', '', null],
            ['Property, plant and equipment', '7', plant - dep0 - dep],
            ['Capital work-in-progress', '', shed],
            ['Non-current investments', '8', subsidiary],
            ['Long-term loans and advances', '9', boiler],
            ['Other non-current assets', '10', deposit],
            ['(2) Current assets', '', null],
            ['Inventories', '', stock],
            ['Trade receivables', '11', debtors - doubtful],
            ['Cash and cash equivalents', '12', bank],
            ['Short-term loans and advances', '13', prepaid],
            ['**Total**', '', x.assets],
          ], ['Note', '₹']),
        ],
      },
      { text: `Total current liabilities: ${num(credit + soon)} + ${num(small)} + ${num(others)} + ${num(interest + unclaimed)} + ${num(tax - advance)} = ${inr(x.currentLiabilities)}.` },
      {
        text: '**3. Notes to the Balance Sheet**',
        tables: [
          note(1, 'Share capital', [['Authorised: 6,00,000 equity shares of ₹ 10 each', 60_00_000], [`Issued and subscribed: ${nos(shares)} equity shares of ₹ 10 each, fully called`, capital], ['Less: Calls unpaid', -unpaid], ['**Total**', capital - unpaid]]),
          note(2, 'Reserves and surplus', [
            ['Securities Premium', premium],
            [`General Reserve: ${num(general)} + ${num(transfer)}`, general + transfer],
            ['Surplus: opening balance', surplus0], ['Add: Profit for the year', profit], ['Less: Interim dividend', -interim], ['Less: Transfer to General Reserve', -transfer], [`Surplus carried forward: ${num(surplus)}`, null],
            ['**Total**', reserves],
          ]),
          note(3, 'Long-term borrowings', [[`${rate}% Debentures, secured`, debentures], [`Term loan, secured: ${num(loan)} less current maturities ${num(soon)}`, later], ['**Total**', debentures + later]]),
          note(4, 'Short-term borrowings', [['Cash credit from a bank, secured', credit], [`Current maturities of the term loan: 4 × ${num(instalment)}`, soon], ['**Total**', credit + soon]]),
          note(5, 'Other current liabilities', [['Interest accrued but not due on borrowings', interest], ['Unpaid dividends', unclaimed], ['**Total**', interest + unclaimed]]),
          note(6, 'Short-term provisions', [['Provision for tax', tax], ['Less: Advance tax', -advance], ['**Total**', tax - advance]]),
          note(7, 'Property, plant and equipment', [['Plant: gross block', plant], ['Less: Accumulated depreciation on 1 April 2026', -dep0], ['Less: Depreciation for the year', -dep], ['**Net carrying amount**', plant - dep0 - dep]]),
          note(8, 'Non-current investments', [['Equity shares of a subsidiary', subsidiary]]),
          note(9, 'Long-term loans and advances', [['Capital advance for a boiler', boiler]]),
          note(10, 'Other non-current assets', [['Security deposit', deposit]]),
          note(11, 'Trade receivables', [['Total due', debtors], ['Less: Provision for doubtful debts', -doubtful], ['**Total**', debtors - doubtful]]),
          note(12, 'Cash and cash equivalents', [['Balance with bank', bank]]),
          note(13, 'Short-term loans and advances', [['Prepaid insurance', prepaid]]),
        ],
      },
      {
        text: `**4. Outside the totals**\n- Contingent liability: guarantee of ${inr(guarantee)} for a loan of the subsidiary.\n- Dividend proposed: ₹ 1 a share on ${nos(shares)} shares, ${inr(shares)}.\n\n**Check.** Nothing was put in to make the two sides agree. The figure found from the adjustments is the Surplus of ${inr(surplus)}, and with it both totals come to ${inr(x.assets)}.`,
      },
    ],
    guide: [
      step(1, `Depreciation, interest and tax of ${inr(tax)}, giving a profit of ${inr(profit)}`),
      step(0.5, `Share capital of ${inr(capital - unpaid)}, after calls unpaid`),
      step(1, `Reserves and surplus of ${inr(reserves)}, with the interim dividend and the transfer shown in the note`),
      step(1, `The term loan split into ${inr(soon)} under short-term and ${inr(later)} under long-term borrowings`),
      step(0.5, 'Trade payables on two lines, with micro and small enterprises first'),
      step(0.5, `Other current liabilities of ${inr(interest + unclaimed)}, and a provision for tax of ${inr(tax - advance)} after advance tax`),
      step(0.5, `Plant at ${inr(plant - dep0 - dep)}, with capital work-in-progress on a line of its own`),
      step(0.5, 'The advance for the boiler and the security deposit as non-current assets, under two different heads'),
      step(0.5, `Current assets under their heads, and both totals at ${inr(x.assets)}`),
      step(0.5, 'The guarantee and the proposed dividend given outside the totals'),
      step(0.5, 'The order of the prescribed form, with note numbers beside the lines'),
    ],
    watch: [
      'Each adjustment touches two places. Unpaid interest cuts the profit and adds a current liability.',
      'Current maturities of a term loan go under short-term borrowings, and not under other current liabilities.',
      'Do not provide for the final dividend. It was proposed after the year-end.',
      'The transfer to General Reserve moves profit inside Reserves and Surplus. The total stays the same.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const v = (l: string) => figure(s, l);
  const starts = (l: string) => {
    const r = (s.prompt.tables ?? []).flatMap((t) => t.rows).find((x) => (x[0] ?? '').includes(l));
    return Number((r?.[1] ?? 'NaN').replace(/,/g, ''));
  };
  const [debit, credit] = (s.prompt.tables ?? []).map((t) => t.rows.reduce((a, r) => a + Number((r[1] ?? '').replace(/,/g, '')), 0));
  if (debit !== credit) return false;
  const interest = (starts('% Debentures') * grab({ ...s, prompt: { text: (s.prompt.tables ?? []).flatMap((t) => t.rows.map((r) => r[0])).join('\n') } }, /(\d+)% Debentures/)) / 200;
  if (interest !== grab(s, /six months: ₹ ([\d,]+)/)) return false;
  const beforeTax = v('Profit for the year, before the adjustments') - v('Plant, at cost') * 0.1 - interest;
  const profit = beforeTax * 0.75;
  const reserves = v('Securities Premium') + v('General Reserve on 1 April 2026') + v('Surplus on 1 April 2026') + profit - v('Interim dividend paid');
  const short = v('Cash credit from a bank, secured on stocks') + 4 * grab(s, /instalments of ₹ ([\d,]+)/);
  const current = short + v('Trade payables: micro and small enterprises') + v('Trade payables: others') + v('Unclaimed dividend') + interest + beforeTax / 4 - v('Advance tax for 2026-27');
  const ppe = v('Plant, at cost') * 0.9 - v('Accumulated depreciation on 1 April 2026');
  // The total is found from the liabilities here, and from the assets in the answer.
  const total = starts('Equity share capital') - v('Calls unpaid') + reserves + starts('% Debentures') + v('Term loan from a bank, secured') - 4 * grab(s, /instalments of ₹ ([\d,]+)/) + current;
  return agrees(s, { profit, reserves, short, current, ppe, total });
}

export const sheetUnit = wholeQuestion(unitsFor('A74')(1, 'A company’s Balance Sheet', 'The statement in the form of Division I, with its notes', { build, verify }));
