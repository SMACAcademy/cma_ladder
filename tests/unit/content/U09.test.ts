import { describe, expect, it } from 'vitest';
import type { McqQuestion } from '@/content/types';
import { pack } from '@/content/U/U09.pack';
import { templates } from '@/generators/U/U09';
import { answerOf, build, theorySuite } from './U01.suite';

const dates = (s: string) => [...s.matchAll(/\d+ [A-Z][a-z]+ \d{4}/g)].map((m) => Date.parse(`${m[0]} UTC`));
const gap = (a: number, b: number) => Math.round((b - a) / 86_400_000);
const number = (s: string | undefined) => Number((s ?? '').replace(/,/g, ''));

describe('U09 appointing and removing the auditor: templates', () => {
  theorySuite(templates, pack, {
    'U09.penalty-for-silence': (q) => {
      const t = q.prompt.text;
      return Math.min(50_000, number(/remuneration was ₹ ([\d,]+)/.exec(t)?.[1])) + 500 * (number(/for (\d+) days/.exec(t)?.[1]) - 1);
    },
  });

  it('days: each step has the number of days of the Act', () => {
    const want: [string, RegExp, number][] = [
      ['U09.last-day-for-the-first-auditor', /no government holds/, 30],
      ['U09.last-day-for-the-first-auditor', /for the CAG to appoint/, 60],
      ['U09.last-day-for-the-first-auditor', /State Government .* for the board/, 90],
      ['U09.last-day-to-act', /notice to the Registrar/, 15],
      ['U09.last-day-to-act', /statement of reasons/, 30],
      ['U09.last-day-to-act', /fill the vacancy/, 30],
      ['U09.last-day-to-act', /application to the Central/, 30],
      ['U09.last-day-to-act', /votes on the removal/, 60],
    ];
    const seen = new Set<string>();
    for (const [id, scene, days] of want) {
      for (let seed = 1; seed <= 200; seed++) {
        const q = build<McqQuestion>(templates, id, seed);
        if (!scene.test(q.prompt.text)) continue;
        expect(gap(dates(q.prompt.text)[0]!, dates(answerOf(q))[0]!), q.prompt.text).toBe(days);
        seen.add(`${scene}`);
      }
    }
    expect(seen.size).toBe(want.length);
  });

  it('years: six meetings with the first one counted, and a break of five years', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const a = build<McqQuestion>(templates, 'U09.when-the-term-ends', seed);
      const y = number(/, in (\d{4})/.exec(a.prompt.text)?.[1]);
      expect(answerOf(a)).toContain(`held in ${y + 5}`);
      const b = build<McqQuestion>(templates, 'U09.earliest-return', seed);
      const from = number(/meeting of (\d{4})/.exec(b.prompt.text)?.[1]);
      expect(answerOf(b)).toBe(`The meeting of ${from + (/individual/.test(b.prompt.text) ? 10 : 15)}`);
    }
  });

  it('rotation and the timetable of a removal, worked out afresh', () => {
    const kinds = new Set<string>();
    for (let seed = 1; seed <= 300; seed++) {
      const q = build<McqQuestion>(templates, 'U09.must-it-rotate', seed);
      const [capital, loans] = [number(/capital of ₹ (\d+)/.exec(q.prompt.text)?.[1]), number(/borrowed ₹ (\d+)/.exec(q.prompt.text)?.[1])];
      const limit = /Pvt\./.test(q.prompt.text) ? 50 : 10;
      expect(answerOf(q).startsWith('Yes'), q.prompt.text).toBe(capital >= limit || loans >= 50);
      if (capital >= limit) expect(answerOf(q)).toContain(`paid-up capital reaches the limit of ₹ ${limit} crore`);
      const t = build<McqQuestion>(templates, 'U09.timetable-of-a-removal', seed);
      const [r, a, g, m] = dates(t.prompt.text);
      const [late1, late2] = [gap(r!, a!) > 30, gap(g!, m!) > 60];
      expect(answerOf(t)).toMatch(late1 ? (late2 ? /^Both steps came too late/ : /^Only the application/) : late2 ? /^Only the general/ : /in time$/);
      kinds.add(answerOf(t));
    }
    expect(kinds.size).toBe(4);
  });

  it('keys agree with words of the case, read apart from the bank', () => {
    const want: [string, RegExp, RegExp][] = [
      ['U09.who-appoints', /74%|60%|Government company/, /^The Comptroller/],
      ['U09.who-appoints', /died in November|registered/, /^The board/],
      ['U09.who-appoints', /did not appoint/, /^The members/],
      ['U09.which-form', /leaves the office|resigns/, /ADT-3$/],
      ['U09.which-form', /cheated|fraud/, /ADT-4$/],
      ['U09.what-does-it-take', /two of its five years|eight months/, /^Approval of the Central/],
      ['U09.what-does-it-take', /buys shares|becomes a director/, /^No resolution/],
      ['U09.is-it-for-the-cag', /51%|30% and two|70%/, /^The CAG/],
      ['U09.is-it-for-the-cag', /railways|toll road|loan from a bank/, /^The members/],
    ];
    const seen = new Set<string>();
    for (const [id, scene, key] of want) {
      for (let seed = 1; seed <= 200; seed++) {
        const q = build<McqQuestion>(templates, id, seed);
        if (scene.test(q.prompt.text.split('\n')[0]!)) { expect(answerOf(q), q.prompt.text).toMatch(key); seen.add(`${id}${key}`); }
      }
    }
    expect(seen.size).toBe(want.length);
  });

  it('a scene comes back only after at least twelve cases', () => {
    for (const id of ['U09.appointment-cases', 'U09.who-may-follow', 'U09.vacancy-and-resignation', 'U09.removal-and-special-notice', 'U09.government-company-cases', 'U09.pay-and-the-tribunal']) {
      const seen = new Set<string>();
      for (let seed = 1; seed <= 400; seed++) seen.add(build<McqQuestion>(templates, id, seed).prompt.text);
      expect(seen.size, id).toBeGreaterThanOrEqual(12);
    }
  });
});
