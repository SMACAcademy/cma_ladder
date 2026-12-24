import { toDecimals } from '@/engine/math/round';
import { describe } from 'vitest';
import { pack } from '@/content/S/S17.pack';
import { templates } from '@/generators/S/S17';
import { CONTENT, DIRECT, FIT, PARTNERS } from '@/generators/S/S17.channels';
import { LEAK, MEASURE } from '@/generators/S/S17.figures';
import { templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';
import { bankSuite } from './S01.kit';

const num = (s: string) => Number(s.replace(/[^\d.]/g, ''));
const inr = (n: number) => `₹ ${Math.round(n).toLocaleString('en-IN')}`;
const cnt = (n: number) => Math.round(n).toLocaleString('en-IN');
const column = (q: { prompt: { tables?: readonly { rows: readonly (readonly string[])[] }[] } }) => q.prompt.tables![0]!.rows.map((r) => num(r[1]!)) as [number, number, number, number, number];

describe('S17 digital and social marketing: templates', () => {
  templateSuite(templates, {
    atLeast: 20,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'S17.click-through-rate': (q) => {
        const [, shown, clicks] = column(q);
        return `${toDecimals(clicks / (shown / 100), 1)}%`;
      },
      // From 10,000 clicks.
      'S17.highest-price-for-a-click': (q) => {
        const [, margin, , conv, back] = column(q);
        const kept = 100 * conv * (1 - back / 100);
        return inr((kept * margin) / 10_000);
      },
      'S17.commission-or-fixed-price': (q) => {
        const [banner, rate, price] = column(q);
        return cnt((banner / rate) * (100 / price));
      },
      // How many buyers do 10,000 people bring?
      'S17.people-to-be-reached': (q) => {
        const wanted = num(/\*\*([\d,]+) new/.exec(q.prompt.text)![1]!);
        const [ctr, conv, times] = column(q);
        return cnt((wanted / (times * ctr * conv)) * 10_000);
      },
      // Cost for a click including its part of the pictures, times the clicks for one buyer.
      'S17.cost-of-a-new-customer': (q) => {
        const [fixed, clicks, fee, , conv] = column(q);
        return inr((fee + fixed / clicks) * (100 / conv));
      },
      'S17.best-channel-for-the-money': (q) => {
        const rows = q.prompt.tables![0]!.rows;
        const perRupee = rows.map((r) => (num(r[2]!) * num(r[3]!)) / num(r[1]!));
        return rows[perRupee.indexOf(Math.max(...perRupee))]![0]!;
      },
    },
  });
  intermediateChecks(templates, pack);
  bankSuite(templates, { facts: { DIRECT, CONTENT, PARTNERS, MEASURE }, scenes: { FIT, LEAK } });
});
