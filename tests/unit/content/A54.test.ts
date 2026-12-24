import { describe } from 'vitest';
import { pack } from '@/content/A/A54.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/A/A54';
import { cap, pc, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const num = (x: string | undefined) => Number((x ?? '').replace(/[₹ ,]/g, ''));
const head = (q: McqQuestion) => q.prompt.tables?.[0]?.head ?? [];
const lines = (q: McqQuestion) => (q.prompt.tables?.[0]?.rows ?? []).map((r) => num(r[1]));
/** The column of the department that the question asks for. */
const col = (q: McqQuestion, re: RegExp) => head(q).indexOf(re.exec(q.prompt.text)?.[1] ?? '');
const cell = (q: McqQuestion, r: number, c: number) => num(q.prompt.tables?.[0]?.rows[r]?.[c]);
const across = (q: McqQuestion, r: number) => (cell(q, r, 1) + cell(q, r, 2) + cell(q, r, 3));
/** The common share of cost in selling price, from the units bought. */
const costShare = (q: McqQuestion) => cap(q, /for ₹ ([\d,]+) in all/) / [1, 2, 3].reduce((s, c) => s + cell(q, 1, c) * cell(q, 3, c), 0);

describe('A54 departmental accounts: templates', () => {
  templateSuite(templates, {
    atLeast: 25,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'A54.share-of-a-staff-cost': (q) => (cap(q, /cost of ₹ ([\d,]+)/) / across(q, 1)) * cell(q, 1, col(q, /to the (\w+) department/)),
      'A54.rent-with-a-better-floor': (q) => {
        const w = /twice/.test(q.prompt.text) ? 2 : 3;
        const c = col(q, /to the (\w+) department/);
        const unit = cap(q, /rent of ₹ ([\d,]+)/) / (w * (cell(q, 0, 1) + cell(q, 0, 2)) + cell(q, 0, 3));
        return unit * cell(q, 0, c) * (c === 3 ? 1 : w);
      },
      'A54.power-by-horsepower-hours': (q) => {
        const used = [1, 2, 3].map((c) => cell(q, 0, c) * cell(q, 1, c));
        return (cap(q, /year is ₹ ([\d,]+)/) * (used[col(q, /to the (\w+) department/) - 1] as number)) / used.reduce((s, x) => s + x, 0);
      },
      'A54.gross-profit-of-a-department-with-transfers': (q) => {
        const [open, bought, wages, from, to, sales, close] = lines(q) as [number, number, number, number, number, number, number];
        return sales + to - (open + bought + wages + from - close);
      },
      'A54.net-profit-of-a-department': (q) => {
        const [r, s, d] = rs(q) as [number, number, number];
        const c = col(q, /of the (\w+) department/);
        return cell(q, 0, c) - (r * cell(q, 3, c)) / across(q, 3) - (s * cell(q, 2, c)) / across(q, 2) + (d * cell(q, 1, c)) / across(q, 1);
      },
      'A54.net-profit-of-the-whole-business': (q) => {
        const [a, b, loss, interest, pay, dividend, open, close] = lines(q) as [number, number, number, number, number, number, number, number];
        return a + b + dividend + open - loss - interest - pay - close;
      },
      'A54.cost-of-goods-transferred': (q) => ((rs(q)[0] as number) - (rs(q)[1] as number)) * (100 / (100 + (pc(q)[0] as number))),
      'A54.reserve-on-closing-stock': (q) => {
        const [sales, sent, gross, stock] = rs(q) as [number, number, number, number];
        return (stock * cap(q, /of which (\d+)% is material/) * gross) / (sales + sent) / 100;
      },
      'A54.effect-of-two-reserves-on-profit': (q) => (cap(q, /and ₹ ([\d,]+) on 31 March/) * cap(q, /and (\d+)% in this year/) - cap(q, /were ₹ ([\d,]+) on 1 April/) * cap(q, /was (\d+)% of its selling/)) / 100,
      'A54.unrealised-profit-in-a-chain': (q) => {
        const [p, r] = pc(q) as [number, number];
        const [middle, end] = rs(q) as [number, number];
        const paidByB = (end / (100 + r)) * 100;
        return end - paidByB + ((paidByB + middle) * p) / (100 + p);
      },
      'A54.cost-of-a-unit-at-one-gross-profit-rate': (q) => cell(q, 3, col(q, /unit of the (\w+) department/)) * costShare(q),
      'A54.closing-stock-at-one-gross-profit-rate': (q) => {
        const c = col(q, /stock of the (\w+) department/);
        return (cell(q, 0, c) + cell(q, 1, c) - cell(q, 2, c)) * cell(q, 3, c) * costShare(q);
      },
      'A54.commission-on-profit-after-commission': (q) => {
        const [profit, held] = rs(q) as [number, number];
        const [p, r] = pc(q) as [number, number];
        return ((profit - (held * p) / (100 + p)) * r) / (100 + r);
      },
      'A54.correct-profit-after-commission': (q) => {
        const [shown, held] = rs(q) as [number, number];
        const p = cap(q, /cost plus (\d+)%/);
        return (shown / 0.9 - (held * p) / (100 + p)) * 0.9;
      },
      'A54.share-of-a-partner-in-charge': (q) => {
        const own = (pc(q)[0] as number) / 100;
        const ratio = (/as ([\d:]+)\. What/.exec(q.prompt.text)?.[1] ?? '').split(':').map(Number) as [number, number, number];
        const i = 'PQR'.indexOf(/share of Partner (\w)/.exec(q.prompt.text)?.[1] ?? '');
        const rest = across(q, 0) * (1 - own) - cap(q, /reserve of ₹ ([\d,]+)/);
        return cell(q, 0, i + 1) * own + (rest * (ratio[i] as number)) / (ratio[0] + ratio[1] + ratio[2]);
      },
    },
  });
  intermediateChecks(templates, pack);
});
