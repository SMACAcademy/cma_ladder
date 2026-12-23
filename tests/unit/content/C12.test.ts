import { describe, expect, it } from 'vitest';
import type { McqQuestion } from '@/content/types';
import { pack } from '@/content/C/C12.pack';
import { templates } from '@/generators/C/C12';
import { answerOf, at, build, cap, n, pc, rs, templateSuite } from './C01.suite';
import { levelSuite } from './C11.suite';

const rows = (q: McqQuestion) => (q.prompt.tables?.[0]?.rows ?? []).map((r) => r.slice(1).map(n));
const signed = (x: number, plus: string, less: string) => `₹ ${Math.abs(x).toLocaleString('en-IN')} ${x > 0 ? plus : less}`;

describe('C12 absorbing overheads: templates', () => {
  templateSuite(templates, {
    atLeast: 24,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'],
    figures: {
      'C12.fixed-overhead-rate-on-normal-capacity': (q) => (rs(q)[0] ?? NaN) / (cap(q, /at most ([\d,]+)/) - cap(q, /have taken ([\d,]+)/)),
      'C12.cost-of-abnormal-idle-capacity': (q) => {
        const normal = cap(q, /is ([\d,]+) machine hours a year/) * ((pc(q)[0] ?? NaN) / 100);
        const cost = rs(q)[0] ?? NaN;
        return cost - (cost * cap(q, /held the plant to ([\d,]+)/)) / normal;
      },
      'C12.practical-capacity-of-a-plant': (q) => {
        const [perHour = NaN, shifts = NaN, length = NaN, year = NaN, offs = NaN, holidays = NaN, lost = NaN] = [...q.prompt.text.matchAll(/\d+/g)].map((m) => Number(m[0]));
        return (year - offs - holidays) * shifts * (length - lost) * perHour;
      },
      'C12.normal-capacity-from-past-years': (q) => {
        const all = (q.prompt.tables?.[0]?.rows ?? []).map((r) => [n(r[1]), r[2]] as const);
        expect(all.filter((r) => /Lock-out|Extra plant/.test(r[1] ?? ''))).toHaveLength(1);
        const usual = all.filter((r) => !/Lock-out|Extra plant/.test(r[1] ?? '')).map((r) => r[0]);
        return usual.reduce((a, b) => a + b, 0) / 3 - cap(q, /it made ([\d,]+)/);
      },
      'C12.difference-shared-on-values': (q) => {
        const [[sales = NaN] = [], [finished = NaN] = [], [wip = NaN] = []] = rows(q);
        const [spent = NaN, charged = NaN] = rs(q);
        return (spent - charged) * (1 - sales / (sales + finished + wip));
      },
      'C12.job-charge-on-two-bases': (q) => {
        const [, [wages = NaN, jobWages = NaN] = [], [hours = NaN, jobHours = NaN] = []] = rows(q);
        return Math.abs((rs(q)[0] ?? NaN) * (jobWages / wages - jobHours / hours));
      },
      'C12.machine-rate-from-two-jobs': (q) => {
        const [[m1 = NaN, m2 = NaN] = [], [l1 = NaN, l2 = NaN] = [], [o1 = NaN, o2 = NaN] = []] = rows(q);
        // Try every whole rate for the labour hour until both jobs give the same machine rate.
        for (let h = 1; h < 200; h++) if (Math.abs((o1 - l1 * h) / m1 - (o2 - l2 * h) / m2) < 1e-9) return (o1 - l1 * h) / m1;
        return NaN;
      },
      'C12.machine-hour-rate': (q) => {
        const [cost = NaN, scrap = NaN, life = NaN, hours = NaN, rent = NaN, sup = NaN, repairs = NaN, units = NaN, tariff = NaN] = rows(q).map((r) => r[0] as number);
        const year = (cost - scrap) / life + repairs / life + rent + sup + units * tariff * hours;
        return year / hours;
      },
      'C12.effective-machine-hours': (q) => {
        const [weeks = NaN, days = NaN, hours = NaN, holidays = NaN, upkeep = NaN, setup = NaN] = [...q.prompt.text.matchAll(/\d+/g)].map((m) => Number(m[0]));
        return weeks * days * hours - holidays * hours - (upkeep + setup);
      },
      'C12.job-with-set-up-time': (q) => {
        const [running, setup] = [cap(q, /runs ([\d,]+)/), cap(q, /another ([\d,]+)/)];
        const [js, jr] = [cap(q, /needs (\d+)/), cap(q, /and (\d+) hours of running/)];
        const each = (at(q, 'Standing charges') + at(q, 'Wages of the operator')) / (running + setup);
        return js * each + jr * (each + at(q, 'Power') / running);
      },
      'C12.operator-minding-machines': (q) => {
        const [pay = NaN, own = NaN] = rs(q);
        return own + (pay * (100 + (pc(q)[0] ?? NaN))) / (100 * cap(q, /for (\d+) hours/) * cap(q, /minds (\d+)/));
      },
      'C12.job-at-departmental-rates': (q) => {
        const [o = [], h = [], w = []] = rows(q);
        return ((o[0] ?? NaN) * cap(q, /took (\d+)/)) / (h[0] ?? NaN) + ((rs(q)[0] ?? NaN) * (o[1] ?? NaN)) / (w[1] ?? NaN);
      },
      'C12.blanket-against-departmental-rates': (q) => {
        const [[oa = NaN, ob = NaN] = [], [ha = NaN, hb = NaN] = [], [ja = NaN, jb = NaN] = []] = rows(q);
        const blanket = (oa + ob) / (ha + hb);
        return signed(Math.round(ja * (blanket - oa / ha) + jb * (blanket - ob / hb)), 'more', 'less');
      },
      'C12.how-much-under-or-over': (q) => {
        const [budget = NaN, spent = NaN] = rs(q);
        return signed(Math.round((budget * cap(q, /worked were ([\d,]+)/)) / cap(q, /for ([\d,]+) machine/) - spent), 'over-absorbed', 'under-absorbed');
      },
      'C12.hours-worked-from-the-difference': (q) => {
        const [budget = NaN, spent = NaN, gap = NaN] = rs(q);
        return ((spent + (q.prompt.text.includes('over-absorbed') ? gap : -gap)) * cap(q, /and ([\d,]+) machine hours/)) / budget;
      },
      'C12.supplementary-rate-on-stock': (q) => {
        const [[sold = NaN] = [], [finished = NaN] = [], [wip = NaN] = []] = rows(q);
        return (rs(q)[0] ?? NaN) * ((q.prompt.text.endsWith('cost of sales?') ? sold : finished) / (sold + finished + wip * 0.5));
      },
      'C12.profit-after-splitting-the-difference': (q) => {
        const [profit = NaN, gap = NaN] = rs(q);
        const [bad = NaN, sold = NaN] = pc(q);
        const toStock = gap * (1 - bad / 100) * (1 - sold / 100);
        return profit - (gap - toStock);
      },
      'C12.selling-overheads-of-an-order': (q) => {
        const [price = NaN, works = NaN] = rs(q);
        const [[selling = NaN, , sales = NaN] = [], [carriage = NaN, , tonnes = NaN] = []] = rows(q);
        return works + (works * (pc(q)[0] ?? NaN)) / 100 + (price * selling) / sales + (cap(q, /weighs (\d+)/) * carriage) / tonnes;
      },
    },
  });
  levelSuite(templates, pack);

  it('keyed answers of the word banks follow simple rules', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const cap2 = build<McqQuestion>(templates, 'C12.name-the-capacity', seed);
      if (/strike|storm|a shortage of orders kept/.test(cap2.prompt.text)) expect(answerOf(cap2), cap2.prompt.text).toBe('Abnormal idle capacity');
      // CAS 2 (Revised 2024): unavoidable stoppages inside the plant lead to practical, not normal, capacity.
      if (/holidays|weekly offs|300 working days/.test(cap2.prompt.text)) expect(answerOf(cap2), cap2.prompt.text).toBe('Practical capacity');
      const mhr = build<McqQuestion>(templates, 'C12.place-in-machine-hour-rate', seed);
      if (/Interest|fire/.test(mhr.prompt.text)) expect(answerOf(mhr), mhr.prompt.text).toBe('Left out of the rate');
      const t = build<McqQuestion>(templates, 'C12.treatment-of-the-difference', seed);
      if (/lock-out|flood|bad planning/.test(t.prompt.text)) expect(answerOf(t), t.prompt.text).toBe('Costing Profit and Loss Account');
    }
  });
});
