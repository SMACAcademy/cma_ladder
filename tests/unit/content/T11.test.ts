import { describe, expect, it } from 'vitest';
import { pack } from '@/content/T/T11.pack';
import type { McqQuestion, Question } from '@/content/types';
import { templates } from '@/generators/T/T11';
import { answerOf, at, build, cap, n, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const rows = (q: Question) => q.prompt.tables![0]!.rows;
const many = (id: string, count = 300) => Array.from({ length: count }, (_, i) => build<McqQuestion>(templates, id, i + 1));

describe('T11 work study: templates', () => {
  templateSuite(templates, {
    atLeast: 24,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'T11.normal-time': (q) => cap(q, /in (\d+) seconds, on/) * (cap(q, /worker at (\d+)%/) / 100),
      'T11.normal-time-of-a-cycle': (q) => {
        // The time of 1,000 units, divided by 1,000.
        let all = 0;
        for (const r of rows(q)) all += (r[3]!.includes('each') ? 1000 : 1000 / n(r[3]!.replace('Once for ', ''))) * n(r[1]!) * (n(r[2]!) / 100);
        return all / 1000;
      },
      'T11.standard-time': (q) => {
        const normal = cap(q, /time of (\d+) seconds/) * (cap(q, /rated at (\d+)%/) / 100);
        return normal + normal * (cap(q, /allows (\d+)%/) / 100);
      },
      'T11.output-of-a-shift': (q) => {
        const normal = cap(q, /time of (\d+) seconds/) * (cap(q, /rating of (\d+)%/) / 100);
        const one = normal + normal * (cap(q, /allowance is (\d+)%/) / 100);
        let [t, k] = [cap(q, /shift of (\d+) hours/) * 3600, 0];
        while (t >= one - 1e-6) { t -= one; k += 1; }
        expect(t).toBeLessThan(1e-4);
        return k;
      },
      'T11.allowance-from-the-shift': (q) => {
        const work = 480 - cap(q, /holds (\d+) minutes/) - cap(q, /and (\d+) minutes for rest/);
        const units = (work * 60) / cap(q, /of (\d+) seconds/);
        return (480 * 60) / units;
      },
      'T11.standard-time-from-readings': (q) => {
        const bad = cap(q, /In cycle (\d)/) - 1;
        const good = rows(q).map((r) => Number(r[1])).filter((_, i) => i !== bad);
        expect(Math.max(...good)).toBeLessThan(Number(rows(q)[bad]![1]));
        const normal = (good.reduce((a, b) => a + b, 0) / 4) * (cap(q, /rated at (\d+)%/) / 100);
        return normal * (1 + cap(q, /and (\d+)% of normal/) / 100);
      },
      'T11.workers-for-an-output': (q) => {
        const hours = (cap(q, /make ([\d,]+)/) * cap(q, /one is ([\d.]+) minutes/) * (1 + cap(q, /allowance is (\d+)%/) / 100)) / 60;
        return Math.ceil(hours / (cap(q, /month has (\d+)/) * 8 * (1 - cap(q, /absent for (\d+)%/) / 100)));
      },
      'T11.size-of-a-work-sample': (q) => {
        const [p, e] = [cap(q, /guess is (\d+)%/) / 100, cap(q, /±([\d.]+) percentage/) / 100];
        return (4 * p * (1 - p)) / (e * e);
      },
      'T11.further-readings-needed': (q) => (40 * (cap(q, /deviation of (\d+)/) / cap(q, /average of (\d+)/))) ** 2 - cap(q, /study of (\d+)/),
      'T11.error-of-a-work-sample': (q) => {
        const [size, k] = [cap(q, /In ([\d,]+) random/), cap(q, /idle ([\d,]+) times/)];
        expect(cap(q, /for “(\d+)%/)).toBeCloseTo((100 * k) / size, 9);
        // The variance of a count is n × p × q.
        return (100 * 2 * Math.sqrt((k * (size - k)) / size)) / size;
      },
      'T11.hours-from-a-sample': (q) => {
        const wait = /spend \*\*(.+?)\*\*/.exec(q.prompt.text)![1]!;
        const all = rows(q).reduce((a, r) => a + Number(r[1]), 0);
        const own = Number(rows(q).find((r) => r[0]!.toLowerCase() === wait)![1]);
        return (cap(q, /, (\d+) \w+ work/) * cap(q, /work (\d+) hours/) * own) / all;
      },
      'T11.standard-time-by-sampling': (q) => {
        const [a, b] = /(\d):(\d)/.exec(rows(q)[2]![1]!)!.slice(1).map(Number) as [number, number];
        const one = (cap(q, /over (\d+) hours/) * 60 * (at(q, 'Observations') - at(q, 'Of these, without any work going on'))) / at(q, 'Observations') / at(q, 'Articles made in the period');
        const hand = (one * a) / (a + b);
        const normal = hand * (at(q, 'Average rating of the work by hand') / 100);
        return normal + (normal * cap(q, /allowance is (\d+)%/)) / 100 + (one - hand);
      },
      'T11.saving-between-two-charts': (q) => {
        const [now, then] = [1, 2].map((i) => rows(q).reduce((a, r) => a + Number(r[i]), 0)) as [number, number];
        const monthly = (minutes: number) => ((minutes * cap(q, /study\. ([\d,]+) units/)) / 60) * cap(q, /costs ₹ ([\d,]+) an hour/);
        return monthly(now) - monthly(then) - cap(q, /tool that costs ₹ ([\d,]+)/);
      },
      'T11.machines-for-one-worker': (q) => {
        const [load, run, walk] = [cap(q, /takes (\d+) seconds, in/), cap(q, /for (\d+) seconds, and/), cap(q, /next one in (\d+) seconds/)];
        // Go round by the clock: with k machines, is the first one still busy when the worker is back?
        const waits = (k: number) => {
          let clock = 0;
          const ready = Array.from({ length: k }, () => 0);
          let idle = 0;
          for (let i = 0; i < 12 * k; i += 1) {
            const m = i % k;
            const from = Math.max(clock, ready[m]!);
            if (i >= 2 * k && clock > ready[m]!) idle += clock - ready[m]!;
            ready[m] = from + load + run;
            clock = from + load + walk;
          }
          return idle > 0;
        };
        let k = 1;
        while (!waits(k + 1)) k += 1;
        return k;
      },
    },
  });
  intermediateChecks(templates, pack);

  it('each question with an allowance says of what it is a share', () => {
    for (const t of templates) for (let seed = 1; seed <= 40; seed++) {
      const q = build<McqQuestion>(templates, t.id, seed);
      if (/allowance of \d+%|allowance is \d+%/.test(q.prompt.text)) expect(q.prompt.text, `${t.id} ${seed}`).toMatch(/\d+% of (the )?normal time/);
    }
  });

  it('word banks are wide enough', () => {
    for (const id of ['name-the-study', 'stage-of-method-study', 'way-of-improving', 'symbol-of-a-step', 'name-the-chart', 'which-technique', 'advice-on-method-study', 'advice-on-a-time-study']) {
      expect(new Set(many(`T11.${id}`).map((q) => `${q.prompt.text}${answerOf(q)}`)).size, id).toBeGreaterThanOrEqual(12);
    }
  });
});
