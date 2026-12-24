import { describe } from 'vitest';
import { pack } from '@/content/A/A76.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/A/A76';
import { at, cap, n, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const up = (q: McqQuestion, label: string) => at(q, label, 2) - at(q, label, 1);
const usd = (q: McqQuestion) => [...q.prompt.text.matchAll(/US \$ ([\d,]+)/g)].map((m) => n(m[1]));

describe('A76 what goes where: templates', () => {
  templateSuite(templates, {
    atLeast: 24,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'A76.payments-that-are-investing': (q) => (q.prompt.tables?.[0]?.rows ?? []).filter((r) => /packs|cold store|Advance|Loan|Patent/.test(r[0] ?? '')).reduce((s, r) => s + n(r[1]), 0),
      'A76.total-interest-paid': (q) => (rs(q)[0] ?? 0) + (rs(q)[1] ?? 0) - up(q, 'Interest accrued on all loans'),
      'A76.operating-cash-when-tax-is-split': (q) => (rs(q)[0] ?? 0) - (rs(q)[1] ?? 0) + (rs(q)[2] ?? 0),
      'A76.net-receipt-from-land-sold': (q) => {
        const [price, , due, broker, tax] = rs(q) as [number, number, number, number, number];
        return price - due - broker - tax;
      },
      'A76.insurance-claims-after-a-flood': (q) => at(q, 'Shed') + at(q, 'Machines'),
      'A76.lease-liability-repaid': (q) => (rs(q)[1] ?? 0) - ((rs(q)[0] ?? 0) * cap(q, /at (\d+)% interest/)) / 100,
      'A76.building-paid-in-three-ways': (q) => (rs(q)[0] ?? 0) - (rs(q)[1] ?? 0) - cap(q, /issued ([\d,]+) equity/) * (rs(q)[3] ?? 0),
      'A76.subsidiary-bought-net-of-its-cash': (q) => {
        const [total, shares, later, bank] = rs(q) as [number, number, number, number];
        return total - shares - later - bank;
      },
      'A76.export-money-received': (q) => (usd(q)[1] ?? 0) * (rs(q)[1] ?? 0),
      'A76.effect-of-rates-on-a-dollar-account': (q) => {
        const [open, came, went] = usd(q) as [number, number, number];
        const [r0, r1, r2, r3] = rs(q) as [number, number, number, number];
        return Math.abs((open + came - went) * r3 - open * r0 - came * r1 + went * r2);
      },
      'A76.profit-cleared-of-exchange-differences': (q) => {
        const [profit, dep, loan, cash] = rs(q) as [number, number, number, number];
        return profit + dep + loan - cash;
      },
      'A76.borrowings-explained': (q) => (rs(q)[0] ?? 0) - (rs(q)[1] ?? 0) + (rs(q)[2] ?? 0) - up(q, 'Borrowings'),
      'A76.rise-in-cash-with-an-overdraft': (q) => up(q, 'Balance with bank') + up(q, 'Treasury bills bought with 60 days to run') - up(q, 'Overdraft with another bank'),
    },
  });
  intermediateChecks(templates, pack);
});
