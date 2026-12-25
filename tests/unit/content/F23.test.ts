import { describe } from 'vitest';
import { pack } from '@/content/F/F23.pack';
import type { Question } from '@/content/types';
import { templates } from '@/generators/F/F23';
import { at, cap, cellOf, n, pc, rs, templateSuite } from './C01.suite';
import { financeChecks } from './finance.kit';

const notes = (q: Question) => ('conventions' in q ? q.conventions.join(' ') : '');
const year = (q: Question) => (notes(q).includes('52') ? 52 : 12);
/** '3 months' as 3, 'half a month' as 0.5. */
const time = (s: string | undefined) => (/half a/.test(s ?? '') ? 0.5 : n(s));
const said = (q: Question, re: RegExp) => time(re.exec(q.prompt.text)?.[1]);

describe('F23 estimating the working capital needed: templates', () => {
  templateSuite(templates, {
    atLeast: 22,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'F23.stock-of-material': (q) => (cap(q, /sell ([\d,]+) /) / year(q)) * at(q, 'Raw material') * cap(q, /store for (\d+)/),
      'F23.stock-of-two-materials': (q) => {
        const month = cap(q, /makes ([\d,]+) /) / 12;
        const own = (l: string) => month * at(q, l) * n(cellOf(q, l, 2)) - month * at(q, l) * n(cellOf(q, l, 3));
        return own('Material A') + own('Material B');
      },
      'F23.work-in-progress-half-done': (q) => {
        const units = (cap(q, /makes ([\d,]+) /) / year(q)) * said(q, /spends (half a|\d+)/);
        return units * at(q, 'Raw material') + (units / 2) * at(q, 'Wages') + (units / 2) * at(q, 'Overheads');
      },
      'F23.work-in-progress-with-later-material': (q) => {
        const units = (cap(q, /makes ([\d,]+) /) / 12) * said(q, /process for (half a|\d+)/);
        const start = pc(q)[0]! / 100;
        // Average of a unit just begun and one just finished.
        const [first, last] = [at(q, 'Main material') + start * at(q, 'Second material'), at(q, 'Main material') + at(q, 'Second material') + at(q, 'Wages and overheads, without depreciation')];
        return (units * (first + last)) / 2;
      },
      'F23.stock-of-finished-goods': (q) => (cap(q, /sells ([\d,]+) /) / year(q)) * cap(q, /warehouse for (\d+)/) * (at(q, 'Raw material') + at(q, 'Wages') + at(q, 'Works and office overheads')),
      'F23.debtors-at-cost': (q) => {
        const units = (cap(q, /sell ([\d,]+) /) / year(q)) * cap(q, /pay after (\d+)/);
        const each = /selling price of the goods/.test(notes(q)) ? at(q, 'Total cost') + at(q, 'Profit') : at(q, 'Total cost');
        return units * each - (units * each * pc(q)[0]!) / 100;
      },
      'F23.debtors-at-home-and-abroad': (q) => {
        const [gp, less] = pc(q) as [number, number];
        // A unit priced 100 at home: cost 100 − gp, export price 100 − less.
        const cost = (sales: number, p: number) => (sales / p) * (100 - gp);
        return (cost(at(q, 'Home'), 100) / 12) * n(cellOf(q, 'Home', 2)) + (cost(at(q, 'Export'), 100 - less) / 12) * n(cellOf(q, 'Export', 2));
      },
      'F23.profit-inside-debtors': (q) => {
        const owed = ((rs(q)[0]! / 12) * cap(q, /credit of (\d+)/) * pc(q)[0]!) / 100;
        return owed - (owed * (100 - pc(q)[1]!)) / 100;
      },
      'F23.wages-and-overheads-outstanding': (q) => {
        const month = cap(q, /makes ([\d,]+) /) / 12;
        const row = q.prompt.tables![0]!.rows[1]!;
        const cash = n(row[1]) - n(row[0]);
        return month * at(q, 'Wages') * said(q, /paid (half a|\d+) month/) + month * cash * said(q, /overheads (half a|\d+) month/);
      },
      'F23.creditors-when-stock-changes': (q) => {
        const bought = rs(q)[0]! - at(q, 'At the start of the year') + at(q, 'At the end of the year');
        return ((bought - (bought * (pc(q)[0] ?? 0)) / 100) / 12) * cap(q, /wait (\d+)/);
      },
      'F23.net-working-capital-with-margin': (q) => {
        const net = q.prompt.tables![0]!.rows.reduce((s, r) => s + (/Creditors|outstanding/.test(r[0]!) ? -1 : 1) * n(r[1]), 0);
        return net + (net * pc(q)[0]!) / 100;
      },
      'F23.margin-as-a-share-of-the-total': (q) => {
        // The answer satisfies the condition: margin = p% of (rest + margin).
        const rest = rs(q)[0]! - rs(q)[1]!;
        const margin = (rest * pc(q)[0]!) / (100 - pc(q)[0]!);
        return /in all/.test(q.prompt.text) ? rest + margin : margin;
      },
      'F23.net-need-from-unit-costs': (q) => {
        const m = cap(q, /sells ([\d,]+) /) / 12;
        const t = (l: string) => time(cellOf(q, l));
        const [a, b] = [at(q, 'Raw material'), at(q, 'Wages and overheads')];
        return m * t('Material in store') * a + m * t('In production') * (a + b / 2) + m * (a + b) + m * t('Credit to customers') * (a + b) + rs(q)[0]! - m * t('Credit from suppliers') * a;
      },
      'F23.debtors-on-cash-cost': (q) => {
        const rows = q.prompt.tables![0]!.rows;
        const paid = rows.slice(0, 4).reduce((s, r) => s + n(r[1]), 0) - n(rows[2]![0]);
        return (paid / 12) * cap(q, /credit of (\d+) month/);
      },
      'F23.total-cost-against-cash-cost': (q) => {
        const [s, d] = [n(/held for ([\d.]+)/.exec(notes(q))![1]), n(/pay after ([\d.]+)/.exec(notes(q))![1])];
        const [cash, dep, sales] = [at(q, 'Cash cost of goods made and sold'), at(q, 'Depreciation'), at(q, 'Sales, all on credit')];
        return ((cash + dep) / 12) * s + (sales / 12) * d - (cash / 12) * s - (cash / 12) * d;
      },
      'F23.finished-goods-on-two-shifts': (q) => {
        const units = 2 * cap(q, /makes ([\d,]+) /);
        const month = units * (at(q, 'Raw material') + at(q, 'Wages') + at(q, 'Variable overheads')) + (units / 2) * at(q, 'Fixed overheads');
        return month * cap(q, /kept for (\d+)/);
      },
      'F23.extra-capital-for-a-second-shift': (q) => {
        const m = cap(q, /sells ([\d,]+) /);
        const [a, b] = [at(q, 'Raw material per unit'), at(q, 'Wages and overheads per unit')];
        const need = (units: number, stock: number) => stock + units * at(q, 'Credit to customers') * (a + b) - units * at(q, 'Credit from suppliers') * a;
        const stock = m * at(q, 'Material in store') * a;
        return need(2 * m, stock * (1 + pc(q)[0]! / 100)) - need(m, stock);
      },
    },
  });
  financeChecks(templates, pack);
});
