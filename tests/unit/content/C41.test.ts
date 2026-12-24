import { describe, expect, it } from 'vitest';
import { pack } from '@/content/C/C41.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/C/C41';
import { answerOf, build, cap, n, pc, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const say = (x: number) => `₹ ${Math.round(Math.abs(x)).toLocaleString('en-IN')} ${x > 0 ? 'favourable' : 'adverse'}`;
const directed = (q: McqQuestion) => [...q.prompt.text.matchAll(/₹ ([\d,]+) (adverse|favourable)/g)].map((m) => (m[2] === 'adverse' ? -1 : 1) * n(m[1]));
const rows = (q: McqQuestion) => q.prompt.tables![0]!.rows.map((r) => r.slice(1).map((c) => n(c)));

describe('C41 fixed overhead variances: templates', () => {
  templateSuite(templates, {
    atLeast: 20,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'],
    figures: {
      // Expenditure and volume, added.
      'C41.cost-variance': (q) => {
        const [budget = NaN, spent = NaN] = rs(q);
        const planned = cap(q, /for ([\d,]+) [a-z]/);
        return say(budget - spent + (cap(q, /made ([\d,]+) and/) - planned) * (budget / planned));
      },
      'C41.expenditure-variance': (q) => say(-(rs(q)[1]! - cap(q, /on ([\d,]+) budgeted/) * rs(q)[0]!)),
      'C41.volume-variance': (q) => say(cap(q, /made ([\d,]+), and/) * rs(q)[0]! - cap(q, /output of ([\d,]+) /) * rs(q)[0]!),
      'C41.efficiency-variance': (q) => {
        // Volume less capacity.
        const [bh, sh, ah] = [cap(q, /and ([\d,]+) hours for/), cap(q, /made ([\d,]+) /) * cap(q, /is (\d+) hours/), cap(q, /in ([\d,]+) hours\./)];
        return say(((sh - bh - (ah - bh)) * rs(q)[0]!) / bh);
      },
      'C41.capacity-variance': (q) => say((cap(q, /ran ([\d,]+) hours and/) - cap(q, /run ([\d,]+) hours/)) * rs(q)[0]!),
      'C41.calendar-variance': (q) => say(rs(q)[0]! * (cap(q, /open for (\d+) days/) / cap(q, /for (\d+) working/) - 1)),
      'C41.capacity-apart-from-the-calendar': (q) => {
        // Capacity against the first budget, less the calendar variance.
        const [m, h, d, open] = [cap(q, /has (\d+) machines/), cap(q, /run (\d+) hours a day/), cap(q, /for (\d+) days in/), cap(q, /open on (\d+) days/)];
        const daily = rs(q)[0]! / d;
        return say((cap(q, /ran ([\d,]+) machine/) / (m * h)) * daily - rs(q)[0]! - (open - d) * daily);
      },
      'C41.volume-for-a-part-of-the-year': (q) => {
        const [weeks, part, year] = [cap(q, /has (\d+) working/), cap(q, /period of (\d+) weeks/), cap(q, /output of ([\d,]+) /)];
        return say((rs(q)[0]! / year) * cap(q, /brought ([\d,]+) units/) - (rs(q)[0]! / weeks) * part);
      },
      'C41.efficiency-in-units': (q) => {
        // In hours: the output is worth units / pace hours.
        const [pace, budget] = [cap(q, /make (\d+) /), cap(q, /and ([\d,]+) in [A-Z]/)];
        return say((cap(q, /made ([\d,]+) units/) / pace - cap(q, /ran ([\d,]+) hours/)) * (rs(q)[0]! / (budget / pace)));
      },
      'C41.volume-from-two-ratios': (q) => {
        // Capacity variance and efficiency variance, added.
        const [c = NaN, e = NaN] = pc(q);
        const worked = (rs(q)[0]! * c) / 100;
        return say(worked - rs(q)[0]! + (worked * (e - 100)) / 100);
      },
      'C41.capacity-from-a-log': (q) => {
        const [a = NaN, b = NaN, c = NaN, more = NaN] = rows(q).map((r) => r[0]!);
        const planned = cap(q, /([\d,]+) machine hours were/);
        return say((planned - a - b - c + more) * rs(q)[0]! - planned * rs(q)[0]!);
      },
      'C41.capacity-from-the-other-variances': (q) => {
        const [cost = NaN, spend = NaN, pace = NaN] = directed(q);
        const [d, open] = [cap(q, /for (\d+) working/), cap(q, /worked (\d+) days/)];
        return say(cost - spend - pace - (rs(q)[0]! * open) / d + rs(q)[0]!);
      },
      'C41.output-from-the-variances': (q) => {
        // Budgeted units, moved by the units behind the volume variance.
        const [rate = NaN, spent = NaN] = rs(q);
        const [spend = NaN, cost = NaN] = directed(q);
        return ((spent + spend) / rate + (cost - spend) / rate).toLocaleString('en-IN');
      },
      'C41.budgeted-hours-worked-back': (q) => {
        const [pace = NaN, cap_ = NaN] = directed(q);
        const rate = rs(q)[2]!;
        const worked = cap(q, /made ([\d,]+) /) * cap(q, /of (\d+) hours/) - pace / rate;
        return (worked - cap_ / rate).toLocaleString('en-IN');
      },
      'C41.volume-in-a-combined-rate': (q) => {
        const fixed = rs(q)[0]! - rs(q)[1]!;
        return say(cap(q, /and ([\d,]+) [a-z ]+ were made/) * cap(q, /is (\d+) hours each/) * fixed - cap(q, /budget of ([\d,]+) hours/) * fixed);
      },
      'C41.efficiency-with-two-products': (q) => {
        const [[ha = NaN, pa = NaN, ua = NaN] = [], [hb = NaN, pb = NaN, ub = NaN] = []] = rows(q);
        const rate = rs(q)[0]! / (ha * pa + hb * pb);
        return say(ua * ha * rate + ub * hb * rate - cap(q, /worked ([\d,]+) hours/) * rate);
      },
    },
  });
  intermediateChecks(templates, pack);

  it('answers are whole amounts with a direction, and the machines never run more hours than a day has', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const q = build<McqQuestion>(templates, 'C41.capacity-apart-from-the-calendar', seed);
      expect(answerOf(q)).toMatch(/^₹ [\d,]+ (adverse|favourable)$/);
      expect(cap(q, /ran ([\d,]+) machine/) / (cap(q, /has (\d+) machines/) * cap(q, /open on (\d+) days/))).toBeLessThan(16);
    }
  });

  it('on units, a wrong direction is explained by output and never by cost', () => {
    for (let seed = 1; seed <= 100; seed++) {
      const q = build<McqQuestion>(templates, 'C41.efficiency-in-units', seed);
      expect(JSON.stringify(q.errors)).not.toMatch(/adverse for a cost/);
    }
  });

  it('a log of stoppages says that the budget allowed for none', () => {
    expect(build<McqQuestion>(templates, 'C41.capacity-from-a-log', 1).conventions.join(' ')).toMatch(/budget allowed for no stoppages/);
  });
});
