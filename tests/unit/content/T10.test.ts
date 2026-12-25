import { describe, expect, it } from 'vitest';
import { pack } from '@/content/T/T10.pack';
import type { McqQuestion, Question } from '@/content/types';
import { templates } from '@/generators/T/T10';
import { answerOf, build, cap, n, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const rows = (q: Question) => q.prompt.tables![0]!.rows;
const many = (id: string, count = 300) => Array.from({ length: count }, (_, i) => build<McqQuestion>(templates, id, i + 1));

describe('T10 production planning and control: templates', () => {
  templateSuite(templates, {
    atLeast: 24,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'],
    figures: {
      'T10.load-of-a-work-centre': (q) => {
        const hours = rows(q).map((r) => (n(r[1]!) * n(r[2]!)) / 60 + n(r[3]!) / 60);
        return (hours.reduce((a, b) => a + b, 0) / cap(q, /works (\d+) hours/)) * 100;
      },
      'T10.like-jobs-together': (q) => {
        // Try all orders of the jobs: none is quicker.
        const jobs = rows(q).map((r) => ({ tool: r[1]!, t: n(r[2]!) }));
        const setup = cap(q, /set-up of (\d+) minutes/);
        const time = (left: typeof jobs, tool: string): number =>
          left.length === 0 ? 0 : Math.min(...left.map((j, i) => j.t + (j.tool === tool ? 0 : setup) + time(left.filter((_, k) => k !== i), j.tool)));
        return time(jobs, '');
      },
      'T10.days-behind-the-plan': (q) => {
        const daily = cap(q, /make ([\d,]+)/) / cap(q, /in (\d+) working/);
        return (daily * cap(q, /After (\d+) days/) - cap(q, /days, ([\d,]+) are ready/)) / daily;
      },
      'T10.rate-to-catch-up': (q) => {
        const [total, days, gone, made] = [cap(q, /for ([\d,]+) /), cap(q, /over (\d+) working/), cap(q, /After (\d+) days/), cap(q, /only ([\d,]+) are/)];
        const daily = total / days;
        return daily + (daily * gone - made) / (days - gone);
      },
      'T10.total-of-twelve-months': (q) => cap(q, /months was ([\d,]+)/) + rows(q).reduce((a, r) => a + n(r[2]!) - n(r[1]!), 0),
      'T10.largest-gap': (q) => {
        let [gap, worst] = [0, 0];
        for (const r of rows(q)) { gap += n(r[1]!) - n(r[2]!); worst = Math.max(worst, gap); }
        return worst;
      },
      'T10.cost-of-catching-up': (q) => {
        const hourly = cap(q, /makes (\d+) /);
        const missing = cap(q, /After (\d+) days/) * 8 * hourly - cap(q, /left only ([\d,]+) ready/);
        return (missing / hourly) * cap(q, /crew costs ₹ ([\d,]+)/) * (1 + cap(q, /costs (\d+)% more/) / 100);
      },
    },
  });
  intermediateChecks(templates, pack);

  it('word banks are wide enough', () => {
    for (const id of ['whose-task', 'name-the-horizon', 'function-of-control', 'which-paper', 'kind-of-control', 'principle-of-scheduling', 'step-of-a-study', 'advice-on-a-system', 'advice-on-late-orders']) {
      expect(new Set(many(`T10.${id}`).map((q) => `${q.prompt.text}${answerOf(q)}`)).size, id).toBeGreaterThanOrEqual(12);
    }
  });
});
