import { describe, expect, it } from 'vitest';
import { pack } from '@/content/K/K26.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/K/K26';
import { answerOf, at, build, cap, pc, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const yearly = (q: McqQuestion) => cap(q, /, ([\d,]+) a year/);

describe('K26 benchmarking: templates', () => {
  templateSuite(templates, {
    atLeast: 21,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'K26.gap-with-its-sign': (q) => {
        const own = cap(q, /The firm has (?:₹ )?([\d,.]+),/);
        const partner = cap(q, /the partner (?:₹ )?([\d,.]+)\./);
        const lowIsGood = /minutes|complaints|days|cost|waste/.test(/\*\*(.+?)\*\*/.exec(q.prompt.text)![1]!);
        return `${lowIsGood === own < partner ? 'Positive' : 'Negative'} gap of ${Math.round((1000 * Math.abs(partner - own)) / partner) / 10}%`;
      },
      'K26.what-the-gap-is-worth': (q) => {
        const [a = NaN, b = NaN] = rs(q);
        // Today's cost less the cost at the target.
        const target = a - ((a - b) * pc(q)[0]!) / 100;
        return yearly(q) * a - yearly(q) * target;
      },
      'K26.cost-with-its-errors': (q) => {
        const thousand = (c: number) => 1000 * at(q, 'Cost of handling one', c) + at(q, 'Errors in 1,000', c) * rs(q)[0]!;
        const d = (thousand(1) - thousand(2)) / 1000;
        const text = Number.isInteger(d) ? String(Math.abs(d)) : (Math.round(Math.abs(d) * 100) / 100).toString().replace(/\.(\d)$/, '.$10');
        const one = /handling of an? (\w+)/.exec(q.prompt.text)![1]!;
        return `${d > 0 ? 'Dearer' : 'Cheaper'} by ₹ ${text} for ${/^[aeiou]/.test(one) ? 'an' : 'a'} ${one}`;
      },
      'K26.which-depot-is-the-yardstick': (q) => {
        const need = cap(q, /at least (\d+)%/);
        let best = { name: '', unit: Infinity };
        for (const [name = '', n = '', cost = '', ok = ''] of q.prompt.tables![0]!.rows) {
          const unit = Number(cost.replace(/\D/g, '')) / Number(n.replace(/\D/g, ''));
          if (Number(ok.replace('%', '')) >= need && unit < best.unit) best = { name, unit };
        }
        return best.name;
      },
      'K26.gap-that-comes-from-time': (q) => {
        const [own = NaN, theirs = NaN] = rs(q);
        const [t1, t2] = [cap(q, /takes (\d+) minutes, and/), cap(q, /firm it takes (\d+) minutes at/)];
        // The whole gap less what the pay explains.
        return yearly(q) * (t1 * own - t2 * theirs - t2 * (own - theirs));
      },
      'K26.averages-with-the-same-mix': (q) => {
        const hard = cap({ ...q, prompt: { ...q.prompt, text: q.prompt.tables![0]!.rows[2]![1]! } }, /(\d+)%/);
        let tenths = 0;
        for (let i = 0; i < 100; i++) { const row = i < hard ? 'Minutes for a hard case' : 'Minutes for a simple case'; tenths += (at(q, row, 1) - at(q, row, 2)) / 10; }
        const d = Math.round(tenths) / 10;
        return `${Math.abs(d)} ${Math.abs(d) === 1 ? 'minute' : 'minutes'} ${d > 0 ? 'slower' : 'quicker'}`;
      },
      'K26.years-until-the-partner-is-reached': (q) => {
        let [own, theirs, years] = [cap(q, /takes (\d+) minutes/), cap(q, /needs (\d+) minutes/), 0];
        while (own > theirs) { own -= cap(q, /its time by (\d+)/); theirs -= cap(q, /improving, by (\d+)/); years += 1; }
        expect(theirs).toBeGreaterThan(0);
        return years;
      },
      'K26.saving-when-the-partner-moves-on': (q) => {
        let [, theirs = NaN] = rs(q);
        for (let i = 0; i < 2; i++) theirs -= (theirs * pc(q)[0]!) / 100;
        return yearly(q) * rs(q)[0]! - yearly(q) * theirs;
      },
      'K26.gain-in-the-first-year': (q) => {
        const [save = NaN, once = NaN, run = NaN] = rs(q);
        let money = -once;
        for (let month = 1; month <= 12; month++) if (month > cap(q, /after (\d+) months/)) money += ((yearly(q) / 12) * pc(q)[0]! * save) / 100 - run;
        return money;
      },
      'K26.least-part-of-the-gap': (q) => {
        const [a = NaN, b = NaN, once = NaN, run = NaN] = rs(q);
        const y = cap(q, /within (\d+) years/);
        let part = 0;
        while (y * ((yearly(q) * (a - b) * part) / 100 - run) < once - 1e-6) part += 1;
        return part;
      },
    },
  });
  intermediateChecks(templates, pack);

  const share = (id: string, re: RegExp) => Array.from({ length: 200 }, (_, i) => answerOf(build<McqQuestion>(templates, id, i + 1))).filter((a) => re.test(a)).length / 200;
  it('directions come out both ways', () => {
    for (const [id, re] of [['K26.gap-with-its-sign', /Positive/], ['K26.cost-with-its-errors', /Dearer/], ['K26.averages-with-the-same-mix', /slower/]] as const) {
      expect(share(id, re), id).toBeGreaterThan(0.3);
      expect(share(id, re), id).toBeLessThan(0.7);
    }
  });

  it('the size of a directed figure does not give it away', () => {
    for (const id of ['K26.gap-with-its-sign', 'K26.cost-with-its-errors', 'K26.averages-with-the-same-mix']) {
      let largest = 0;
      for (let seed = 1; seed <= 200; seed++) {
        const q = build<McqQuestion>(templates, id, seed);
        const size = (s: string) => Number(/[\d.]+/.exec(s.replace(/,/g, ''))![0]);
        if (q.options.every((o) => size(o.text) <= size(answerOf(q)))) largest += 1;
      }
      expect(largest / 200, id).toBeGreaterThan(0.2);
      expect(largest / 200, id).toBeLessThan(0.75);
    }
  });
});
