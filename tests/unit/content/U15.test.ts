import { describe } from 'vitest';
import type { McqQuestion } from '@/content/types';
import { pack } from '@/content/U/U15.pack';
import { templates } from '@/generators/U/U15';
import { n, theorySuite } from './U01.suite';

const rows = (q: McqQuestion) => q.prompt.tables![0]!.rows;
const of = (q: McqQuestion, part: string) => n(rows(q).find((r) => r[0]!.includes(part))![1]);
const add = (q: McqQuestion, sign: (name: string) => number) => rows(q).reduce((s, r) => s + sign(r[0]!) * n(r[1]), 0);

describe('U15 inventory and property, plant and equipment: templates', () => {
  theorySuite(templates, pack, {
    'U15.stock-worked-back': (q) => of(q, 'counted on') - of(q, 'received') + ((of(q, 'sent to') - of(q, 'returned')) * (100 - of(q, 'Gross profit'))) / 100,
    // Too high: a purchase left out, goods already sold, a sale of April. Too low: own goods left out, a sale left out.
    'U15.profit-after-cut-off-errors': (q) => add(q, (name) => (/purchase recorded in April|kept at the customer’s request|March sale, not counted/.test(name) ? -1 : 1)),
    'U15.lower-of-cost-and-nrv': (q) => rows(q).reduce((s, r) => { const [units, cost, price, sell] = r.slice(1).map((x) => n(x)); return s + units! * Math.min(cost!, price! - sell!); }, 0),
    'U15.cost-of-a-machine': (q) => add(q, (name) => (/^Price|Freight|installation|testing/.test(name) ? 1 : 0)),
    'U15.depreciation-tested': (q) => {
      const ready = new Date(`${rows(q).find((r) => r[0]!.startsWith('Installed'))![1]} UTC`);
      const months = (2026 - ready.getUTCFullYear()) * 12 + 3 - ready.getUTCMonth();
      return Math.round((of(q, 'Cost') * 0.95 * months) / (12 * of(q, 'Useful')));
    },
    'U15.result-of-a-disposal': (q) => Math.abs(of(q, 'Sale price') - of(q, 'Costs of') - of(q, 'Cost') + of(q, 'Accumulated')),
  });
});
