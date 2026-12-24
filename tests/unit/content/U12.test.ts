import { describe, expect, it } from 'vitest';
import type { McqQuestion } from '@/content/types';
import { pack } from '@/content/U/U12.pack';
import { templates } from '@/generators/U/U12';
import { answerOf, build, theorySuite } from './U01.suite';

const num = (re: RegExp, s: string) => Number(re.exec(s)?.[1] ?? 'x');
const DAY = 86_400_000;
const dates = (s: string) => [...s.matchAll(/\d+ [A-Z][a-z]+ \d{4}/g)].map((m) => Date.parse(`${m[0]} UTC`));

describe('U12 cost audit: templates', () => {
  theorySuite(templates, pack, {});

  it('records or audit: two lists with two limits each', () => {
    const seen = new Set<string>();
    for (let seed = 1; seed <= 200; seed++) {
      const q = build<McqQuestion>(templates, 'U12.records-or-audit', seed);
      const t = q.prompt.text;
      const [all, own] = [num(/overall turnover was ₹ (\d+)/, t), num(/of which ₹ (\d+)/, t)];
      expect(own).toBeLessThanOrEqual(all);
      const [a, b] = /makes (medicines|sugar|fertilisers|petroleum)/.test(t) ? [50, 25] : [100, 35];
      expect(answerOf(q), t).toMatch(all < 35 ? /^Neither/ : all >= a && own >= b ? /and a cost audit$/ : /^Cost records, but/);
      seen.add(answerOf(q));
    }
    expect(seen.size).toBe(3);
  });

  it('exports: only those in foreign exchange count, and 75% is not enough', () => {
    const seen = new Set<string>();
    for (let seed = 1; seed <= 200; seed++) {
      const q = build<McqQuestion>(templates, 'U12.share-of-exports', seed);
      const pct = (100 * num(/exchange were ₹ (\d+)/, q.prompt.text)) / num(/revenue was ₹ (\d+)/, q.prompt.text);
      expect(answerOf(q)).toBe(pct > 75 ? `No audit is due, as the share is ${pct}%` : `The audit is due, as the share is ${pct}%`);
      seen.add(answerOf(q).slice(0, 5));
    }
    expect(seen.size).toBe(2);
  });

  it('dates: notice, single steps, and both limits together', () => {
    const seen = new Set<string>();
    for (let seed = 1; seed <= 200; seed++) {
      const a = build<McqQuestion>(templates, 'U12.last-day-for-the-notice', seed);
      const [met, due] = [dates(a.prompt.text)[0]!, dates(answerOf(a))[0]!];
      const start = Date.UTC(num(/financial year (\d{4})/, a.prompt.text), 3, 1);
      expect(due).toBe(Math.min(met + 30 * DAY, start + 180 * DAY));
      expect(met).toBeLessThanOrEqual(start + 180 * DAY);
      seen.add(due === start + 180 * DAY ? 'start' : 'meeting');
      const b = build<McqQuestion>(templates, 'U12.last-day-of-the-step', seed);
      const days = (dates(answerOf(b))[0]! - dates(b.prompt.text)[0]!) / DAY;
      expect(days).toBe(/^The financial year/.test(b.prompt.text) ? 180 : 30);
      const c = build<McqQuestion>(templates, 'U12.were-the-dates-kept', seed);
      const [end, given, filed] = dates(c.prompt.text);
      const [late1, late2] = [given! - end! > 180 * DAY, filed! - given! > 30 * DAY];
      expect(answerOf(c)).toMatch(late1 ? (late2 ? /too late$/ : /^Only the report/) : late2 ? /^Only the filing/ : /in time$/);
      seen.add(answerOf(c));
    }
    expect(seen.size).toBe(6);
  });

  it('keys agree with words of the case, read apart from the bank', () => {
    const want: [string, RegExp, RegExp][] = [
      ['U12.which-list', /^A large (maker of (medicines|urea)|sugar|mobile|refinery)/, /of regulated sectors$/],
      ['U12.which-list', /cement|tyres|hospitals|roads|steel/, /non-regulated/],
      ['U12.which-list', /hotels|films|travel/, /^Neither/],
      ['U12.which-list', /^A (small|micro)/, /^None/],
      ['U12.may-this-person-be-cost-auditor', /auditor of the accounts|under section 139/, /auditor of the accounts$/],
      ['U12.may-this-person-be-cost-auditor', /internal auditor|spouse|owns shares|owes/, /tie/],
      ['U12.may-this-person-be-cost-auditor', /engineer|works in a bank|no cost accountant/, /qualification is missing$/],
      ['U12.who-does-what', /^(Ratifies)/, /^The members/],
      ['U12.who-does-what', /^(Recommends)/, /^The audit committee/],
      ['U12.which-form', /Central Government has to be told|successor/, /^CRA-2/],
      ['U12.which-form', /electronic language|own explanations/, /^CRA-4/],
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
    for (const id of ['U12.uses-of-a-cost-audit', 'U12.cost-record-cases', 'U12.choosing-a-cost-auditor', 'U12.vacancy-fee-and-removal', 'U12.rights-and-duties-at-work']) {
      const seen = new Set<string>();
      for (let seed = 1; seed <= 400; seed++) seen.add(build<McqQuestion>(templates, id, seed).prompt.text);
      expect(seen.size, id).toBeGreaterThanOrEqual(12);
    }
  });
});
