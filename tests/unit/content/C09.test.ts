import { describe, expect, it } from 'vitest';
import type { McqQuestion, TfQuestion } from '@/content/types';
import { templates } from '@/generators/C/C09';
import { answerOf, at, build, cap, n, pc, rs, templateSuite } from './C01.suite';

const r0 = (q: McqQuestion) => rs(q)[0] ?? NaN;
const p0 = (q: McqQuestion) => pc(q)[0] ?? NaN;
/** Pay under the premium plans for a rupee an hour, worked from the saving. */
const halsey1 = (a: number, t: number) => t + (a - t) / 2;
const rowan1 = (a: number, t: number) => t + ((a - t) * t) / a;

describe('C09 time, wages, incentives and turnover: templates', () => {
  templateSuite(templates, {
    atLeast: 30,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'],
    figures: {
      'C09.total-employee-cost': (q) => at(q, 'Basic pay') + at(q, 'Festival bonus') + at(q, 'Employer’s contribution to the provident fund') + at(q, 'Rent paid by the firm for housing the team') - at(q, 'Part of the rent recovered from the team'),
      'C09.time-not-booked': (q) => {
        const booked = cap(q, /show (\d+) hours on Job 21/) + cap(q, /(\d+) on Job 22/) + cap(q, /(\d+) on Job 23/) + cap(q, /(\d+) hours were booked/);
        return 48 * r0(q) - booked * r0(q);
      },
      'C09.piece-rate-with-guarantee': (q) => {
        // Hours that the output stands for, never fewer than the eight worked.
        const earned = (cap(q, /made ([\d,]+)/) * cap(q, /time of (\d+)/)) / 60;
        return r0(q) * (earned > 8 ? earned : 8);
      },
      'C09.unit-cost-after-a-raise': (q) => (r0(q) * (1 + p0(q) / 100)) / (cap(q, /make (\d+)/) * (1 + (pc(q)[1] ?? NaN) / 100)),
      'C09.week-with-overtime': (q) => {
        const hours = cap(q, /worked (\d+)/);
        return r0(q) * (hours + (hours - 48) * (q.prompt.text.includes('double') ? 1 : 0.5));
      },
      'C09.overtime-charged-to-a-job': (q) => {
        const late = cap(q, /Of these, (\d+)/);
        return (cap(q, /Another (\d+)/) + late) * r0(q) + late * r0(q);
      },
      'C09.abnormal-idle-time': (q) => {
        const paid = cap(q, /(\d+) workers/) * 48;
        return (paid * (1 - p0(q) / 100) - cap(q, /add up to ([\d,]+)/)) * r0(q);
      },
      'C09.cost-of-an-effective-hour': (q) => (r0(q) * (1 + p0(q) / 100) + (rs(q)[1] ?? NaN)) / (cap(q, /for (\d+) days/) * 8 - cap(q, /idle time is (\d+)/)),
      'C09.labour-ratios': (q) => {
        const hours = cap(q, /(\d+) workers/) * cap(q, /for (\d+) days/) * 8;
        if (q.prompt.text.includes('capacity')) return 100 - (cap(q, /time ([\d,]+) hours were idle/) / hours) * 100;
        const base = q.prompt.text.includes('volume ratio') ? hours : hours - cap(q, /time ([\d,]+) hours were idle/);
        return (cap(q, /made ([\d,]+)/) * cap(q, /which (\d+) minutes/)) / 0.6 / base;
      },
      'C09.turnover-rate': (q) => {
        const t = q.prompt.text;
        const [open, left, joined] = [cap(q, /had ([\d,]+)/), cap(q, /([\d,]+) left/), cap(q, /([\d,]+) joined/)];
        // The printed closing number follows from the movements.
        expect(cap(q, /and ([\d,]+) at the end/)).toBe(open - left + joined);
        const count = t.includes('flux') ? (left + joined) / 2 : t.includes('separation') ? left : t.includes('additions') ? joined : cap(q, /([\d,]+) filled vacant/);
        return (count / (open + (joined - left) / 2)) * 100;
      },
      'C09.joined-for-new-posts': (q) => cap(q, /In all, ([\d,]+)/) - ((pc(q)[1] ?? NaN) / 100) * cap(q, /had ([\d,]+)/),
      'C09.profit-forgone-through-turnover': (q) => {
        const made = cap(q, /paid for ([\d,]+)/) - cap(q, /of which ([\d,]+)/);
        return ((r0(q) * p0(q)) / 100) * (cap(q, /Another ([\d,]+)/) / made) + (rs(q)[1] ?? NaN);
      },
      'C09.halsey-earnings': (q) => halsey1(cap(q, /allowed was (\d+)/), cap(q, /in (\d+) hours/)) * r0(q),
      'C09.rowan-earnings': (q) => rowan1(cap(q, /is (\d+) hours/), cap(q, /took (\d+)/)) * r0(q),
      'C09.halsey-or-rowan': (q) => {
        const [a, t] = [cap(q, /should take (\d+)/), cap(q, /only (\d+)/)];
        const [h, w] = [halsey1(a, t) * r0(q), rowan1(a, t) * r0(q)];
        const more = Math.round(Math.abs(h - w)).toLocaleString('en-IN');
        return Math.abs(h - w) < 0.5 ? 'Both plans pay the same' : `${h > w ? 'Halsey' : 'Rowan'} pays ₹ ${more} more`;
      },
      'C09.time-allowed-behind-rowan-pay': (q) => {
        const [pay = NaN, rate = NaN] = rs(q);
        const t = cap(q, /took (\d+)/);
        const fits = Array.from({ length: 100 }, (_, k) => k + t).filter((a) => Math.abs(rowan1(a, t) * rate - pay) < 1e-6);
        expect(fits).toHaveLength(1);
        return fits[0] ?? NaN;
      },
      'C09.wage-rate-from-two-job-costs': (q) => {
        const [load = NaN, c1 = NaN, c2 = NaN] = rs(q);
        const a = cap(q, /allowed was (\d+)/);
        const [t1, t2] = [cap(q, /Rowan plan and took (\d+)/), cap(q, /50%, and took (\d+)/)];
        const fits = Array.from({ length: 300 }, (_, k) => k + 1).filter((w) => Math.abs(c1 - rowan1(a, t1) * w - t1 * load - (c2 - halsey1(a, t2) * w - t2 * load)) < 1e-6);
        expect(fits).toHaveLength(1);
        return fits[0] ?? NaN;
      },
      'C09.taylor-earnings': (q) => {
        const [std, out] = [cap(q, /is (\d+) an hour/) * 8, cap(q, /made (\d+)/)];
        return out * r0(q) * (out >= std ? 1.2 : 0.8);
      },
      'C09.merrick-earnings': (q) => {
        const [std, out] = [cap(q, /shift is (\d+)/), cap(q, /made (\d+)/)];
        const level = (out / std) * 100;
        return out * r0(q) * (level > 100 ? 1.2 : level > 83.34 ? 1.1 : 1);
      },
      'C09.gantt-two-workers': (q) => {
        const high = n(/rate of ₹ ([\d.]+)/.exec((q.conventions ?? []).join(' '))?.[1]);
        const std = cap(q, /output is (\d+)/);
        const [x, y] = [cap(q, /made (\d+) pieces/), cap(q, /made (\d+)\. What/)];
        expect(x < std && y > std).toBe(true);
        return 40 * r0(q) + y * high;
      },
      'C09.emerson-earnings': (q) => {
        const over = (cap(q, /output was (\d+)/) / cap(q, /standard is (\d+)/) - 1) * 100;
        return r0(q) + (r0(q) * (20 + over)) / 100;
      },
      'C09.bedaux-earnings': (q) => {
        const saved = cap(q, /made (\d+)/) * cap(q, /counts (\d+)/) - 480;
        return 8 * r0(q) + (saved / 60) * 0.75 * r0(q);
      },
      'C09.share-of-a-labour-saving': (q) => {
        const [std = NaN, paid = NaN, own = NaN] = rs(q);
        // The saving for each rupee of wages, half of it to the worker.
        return own * ((std * cap(q, /June ([\d,]+)/)) / paid - 1) * 0.5;
      },
      'C09.share-of-a-group-job': (q) => {
        const rows = q.prompt.tables?.[0]?.rows ?? [];
        const total = rows.reduce((s, r) => s + n(r[1]) * n(r[2]), 0);
        const own = rows.find((r) => q.prompt.text.includes(`does ${r[0]} receive`));
        return n(own?.[1]) * n(own?.[2]) * (r0(q) / total);
      },
    },
  });

  it('the place of the right figure among the sorted options does not give it away', () => {
    for (const t of templates.filter((x) => x.kind === 'mcq')) {
      const places = [0, 0, 0, 0];
      let figures = true;
      for (let seed = 1; seed <= 200 && figures; seed++) {
        const q = build<McqQuestion>(templates, t.id, seed);
        const values = q.options.map((o) => (/^(₹ )?[\d,.]+(%| hours)?$/.test(o.text) ? n(o.text) : NaN));
        figures = values.every(Number.isFinite);
        const place = values.filter((v) => v < n(answerOf(q))).length;
        places[place] = (places[place] ?? 0) + 1;
      }
      if (figures) expect(Math.max(...places) / 200, `${t.id}: ${places.join(' ')}`).toBeLessThanOrEqual(0.7);
    }
  });

  it('every question carries 2 marks and most are multiple choice', () => {
    expect(templates.every((t) => t.marks === 2)).toBe(true);
    expect(templates.filter((t) => t.kind === 'mcq').length / templates.length).toBeGreaterThanOrEqual(0.9);
  });

  it('true/false questions give both verdicts', () => {
    for (const t of templates.filter((x) => x.kind === 'tf')) {
      const yes = Array.from({ length: 100 }, (_, i) => build<TfQuestion>(templates, t.id, i + 1).answer).filter(Boolean).length;
      expect(yes, t.id).toBeGreaterThan(30);
      expect(yes, t.id).toBeLessThan(70);
    }
  });

  it('all four turnover rates and all three labour ratios are asked', () => {
    const asked = (id: string, re: RegExp) => new Set(Array.from({ length: 100 }, (_, i) => re.exec(build<McqQuestion>(templates, id, i + 1).prompt.text)?.[1])).size;
    expect(asked('C09.turnover-rate', /by the (\w+) method/)).toBe(4);
    expect(asked('C09.labour-ratios', /the (\w+) [\w ]*ratio\?/)).toBe(3);
  });

  it('comparing the two plans gives all three results', () => {
    const seen = new Set(Array.from({ length: 200 }, (_, i) => answerOf(build<McqQuestion>(templates, 'C09.halsey-or-rowan', i + 1)).split(' ')[0]));
    expect([...seen].sort()).toEqual(['Both', 'Halsey', 'Rowan']);
  });

  it('keyed schemes and treatments follow simple rules', () => {
    const rules: Record<string, [RegExp, string][]> = {
      'C09.which-incentive-scheme': [
        [/80%|two rates per piece/, 'Taylor’s differential piece rate'], [/110%|Three piece rates/, 'Merrick’s multiple piece rate'],
        [/high piece rate|just reaches the task/, 'Gantt task and bonus plan'], [/two thirds|Beginners/, 'Emerson’s efficiency plan'],
        [/points|75%/, 'Bedaux points plan'], [/shared|all workers/, 'Group bonus plan'],
      ],
      'C09.which-plan-for-many': [
        [/output/, 'Priestman’s production bonus'], [/sales value|added value/, 'Scanlon plan'], [/[Ll]abour cost/, 'Towne plan'],
        [/earned|surplus/, 'Profit sharing'], [/dividends|capital/, 'Co-partnership'],
      ],
      'C09.treatment-of-overtime-premium': [
        [/hotel|hospital|client/, 'Charge it to the job'], [/summer|six hours|Demand/, 'Treat it as production overheads'],
        [/started late|forgot/, 'Charge it to the department at fault'], [/cyclone|fire/, 'Charge the Costing Profit and Loss Account'],
      ],
    };
    for (const [id, list] of Object.entries(rules))
      for (let seed = 1; seed <= 200; seed++) {
        const q = build<McqQuestion>(templates, id, seed);
        expect(list.filter(([re]) => re.test(q.prompt.text)).map(([, a]) => a), q.prompt.text).toEqual([answerOf(q)]);
      }
  });
});
