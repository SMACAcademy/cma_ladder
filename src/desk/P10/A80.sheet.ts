/** A80.d4: the Balance Sheet of a supplier in the form of Schedule III, after four adjustments that only this business has. */
import { pickSupplier } from '@/generators/A/A80.shared';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { count, given, grab } from './company.kit';
import { lakh, lines } from './A78.kit';
import { agrees, clean, figure, num, step, unitsFor } from './kit';

const unitOf = unitsFor('A80');
const C = { cap: 'Equity share capital', gen: 'General Reserve', con: 'Contributions of consumers for service lines, on 1 April 2025', profit: 'Profit of the year before the adjustments', loan: 'Term loan', dep: 'Security deposits of consumers', cred: 'Trade payables' } as const;
const D = { ppe: 'Lines, transformers and meters, after depreciation up to 31 March 2025', stores: 'Stores and spares', debt: 'Due from consumers for electricity', bank: 'Cash and bank' } as const;
type CK = keyof typeof C;
type DK = keyof typeof D;
const CKS = Object.keys(C) as CK[];
const DKS = Object.keys(D) as DK[];

function build(rng: Rng): DeskSheet | null {
  const t = (a: number, b: number) => 20 * rng.int(a, b);
  const c: Record<CK, number> = { cap: t(50, 120), gen: t(10, 50), con: t(6, 25), profit: t(20, 45), loan: t(30, 90), dep: t(10, 40), cred: t(6, 25) };
  const all = CKS.reduce((s, k) => s + c[k], 0);
  const d: Record<DK, number> = { ppe: 0, stores: t(3, 12), debt: t(12, 40), bank: t(4, 20) };
  d.ppe = all - d.stores - d.debt - d.bank;
  const [due, wear, out, rate, bad] = [t(2, 8), t(8, 16), 2 * rng.int(4, 12), rng.pick([5, 6, 7, 8]), rng.pick([5, 10])];
  const interest = (c.dep * rate) / 100;
  const doubt = (d.debt * bad) / 100;
  const profit = c.profit - wear + out - interest - doubt;
  const reserves = c.gen + (c.con - out) + profit;
  const ncl = c.loan - due + c.dep;
  const cl = c.cred + due + interest;
  const total = c.cap + reserves + ncl + cl;
  const ca = d.stores + d.debt - doubt + d.bank;
  if (!clean(interest, doubt, profit, total) || total !== d.ppe - wear + ca || due > c.loan / 3 || out > c.con / 4 || profit < 60 || out === interest) return null;
  const name = pickSupplier(rng);
  return {
    prompt: {
      text: `These balances stand in the books of ${name} on 31 March 2026. The figures are in ₹ lakh. The following has not been entered yet:\n\n1. Depreciation of the year of ${lakh(wear)}.\n2. Of the contributions ${lakh(out)} is to be released to income.\n3. Interest on the security deposits for the year at ${rate}%. It will be credited to the bills of June 2026.\n4. A provision of ${bad}% is needed on the sums due from consumers.\n\nOf the term loan ${lakh(due)} is to be repaid in 2026-27. Prepare the Balance Sheet on 31 March 2026 in the form of Schedule III of the Companies Act, 2013, with workings for profit and reserves.`,
      tables: [given(CKS.map((k) => [C[k], c[k]] as const), ['Credit balances', '₹ lakh']), given(DKS.map((k) => [D[k], d[k]] as const), ['Debit balances', '₹ lakh'])],
    },
    conventions: ['Security deposits belong to consumers who go on taking supply. Leave out tax. Figures of the previous year are not asked for.'],
    checkpoints: [
      count('profit', 'Profit after the adjustments, in ₹ lakh', profit, 'Three of the four adjustments lower it.'),
      count('reserves', 'Reserves and Surplus, in ₹ lakh', reserves, 'With what is left of the contributions.', (own) => c.gen + c.con - out + (own.profit ?? 0)),
      count('ncl', 'Non-current liabilities, in ₹ lakh', ncl, 'A part of the loan does not belong here.'),
      count('cl', 'Current liabilities, in ₹ lakh', cl, 'The instalment and the interest are due soon.'),
      count('total', 'Total of the Balance Sheet, in ₹ lakh', total, 'Capital, reserves and both kinds of liabilities.', (own) => c.cap + (own.reserves ?? 0) + (own.ncl ?? 0) + (own.cl ?? 0)),
    ],
    answer: [
      {
        text: '**Workings**',
        tables: [
          lines('Profit after the adjustments', [[C.profit, c.profit], ['Less: depreciation', -wear], ['Add: released from contributions', out], [`Less: interest on deposits, ${rate}% of ${num(c.dep)}`, -interest], [`Less: provision, ${bad}% of ${num(d.debt)}`, -doubt], ['**Profit**', profit]]),
          lines('Reserves and Surplus', [['General Reserve', c.gen], [`Contributions of consumers: ${num(c.con)} − ${num(out)}`, c.con - out], ['Profit of the year', profit], ['**Total**', reserves]]),
        ],
      },
      {
        text: `**Balance Sheet of ${name} as at 31 March 2026**`,
        tables: [
          lines('Balance Sheet', [
            ['I. Equity and liabilities', null], ['Share capital', c.cap], ['Reserves and Surplus', reserves],
            [`Long-term borrowings: ${num(c.loan)} − ${num(due)}`, c.loan - due], ['Other long-term liabilities: security deposits', c.dep], ['Non-current liabilities together', ncl],
            ['Short-term borrowings: instalment of the term loan', due], ['Trade payables', c.cred], ['Other current liabilities: interest on deposits', interest], ['Current liabilities together', cl], ['**Total**', total],
            ['II. Assets', null], [`Property, plant and equipment: ${num(d.ppe)} − ${num(wear)}`, d.ppe - wear], ['Inventories: stores and spares', d.stores], [`Trade receivables: ${num(d.debt)} − ${num(doubt)}`, d.debt - doubt], ['Cash and cash equivalents', d.bank], ['**Total**', total],
          ]),
        ],
      },
    ],
    guide: [
      step(1, `Interest of ${lakh(interest)} on the deposits as expense and liability`),
      step(1, `Release of ${lakh(out)} from the contributions to income`),
      step(1, `Profit of ${lakh(profit)}`),
      step(1, `Reserves and Surplus of ${lakh(reserves)} with the rest of the contributions`),
      step(0.5, 'Security deposits under non-current liabilities'),
      step(0.5, `Instalment of ${lakh(due)} under current liabilities`),
      step(0.5, 'Receivables after the provision'),
      step(0.5, 'Assets after depreciation'),
      step(1, `Balance Sheet that agrees at ${lakh(total)}`),
    ],
    watch: ['The release moves money from one line of Reserves and Surplus to another. The total of both does not change by it.', 'The interest on deposits is due within a year, while the deposits themselves are not.', 'There is no special form for electricity companies today.'],
  };
}

export const sheetUnit = unitOf(4, 'Balance Sheet of an electricity supplier', 'Schedule III after depreciation, release of contributions, interest and a provision', {
  build,
  verify(s) {
    const v = (l: string) => figure(s, l);
    const [wear, out, due] = [...s.prompt.text.matchAll(/₹ ([\d,]+) lakh/g)].map((m) => Number((m[1] ?? '').replace(/,/g, ''))) as [number, number, number];
    const interest = v(C.dep) * (grab(s, /year at (\d+)%/) / 100);
    const doubt = v(D.debt) * (grab(s, /provision of (\d+)%/) / 100);
    const ncl = v(C.loan) - due + v(C.dep);
    const cl = v(C.cred) + due + interest;
    // From the asset side.
    const total = v(D.ppe) - wear + v(D.stores) + v(D.debt) - doubt + v(D.bank);
    const reserves = total - ncl - cl - v(C.cap);
    return agrees(s, { profit: reserves - v(C.gen) - v(C.con) + out, reserves, ncl, cl, total });
  },
});
