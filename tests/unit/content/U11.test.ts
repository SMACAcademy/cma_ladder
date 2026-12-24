import { describe, expect, it } from 'vitest';
import type { McqQuestion } from '@/content/types';
import { pack } from '@/content/U/U11.pack';
import { templates } from '@/generators/U/U11';
import { answerOf, build, theorySuite } from './U01.suite';

const num = (re: RegExp, s: string) => Number(re.exec(s)?.[1] ?? 'x');
const sceneOf = (q: McqQuestion) => q.prompt.text.split('\n')[0]!;

describe('U11 branch audit, joint audit and the audit committee: templates', () => {
  theorySuite(templates, pack, {});

  it('quorum: a third rounded up, never below two, with two independent directors', () => {
    for (let seed = 1; seed <= 100; seed++) {
      const q = build<McqQuestion>(templates, 'U11.quorum-of-a-listed-company', seed);
      const n = num(/has (\d+) members/, q.prompt.text);
      expect(answerOf(q)).toBe(`${n <= 6 ? 2 : Math.ceil(n / 3)} members, among them two independent directors`);
    }
  });

  it('audit committee: exactly one limit decides, and borrowings are added up', () => {
    const seen = new Set<string>();
    for (let seed = 1; seed <= 200; seed++) {
      const q = build<McqQuestion>(templates, 'U11.which-limit-is-reached', seed);
      const t = q.prompt.text;
      const hits = [num(/capital ₹ ([\d.]+)/, t) >= 10 && 'capital', num(/turnover ₹ ([\d.]+)/, t) >= 100 && 'turnover', num(/loans ₹ ([\d.]+)/, t) + num(/debentures ₹ ([\d.]+)/, t) + num(/deposits ₹ ([\d.]+)/, t) > 50 && 'borrowings'].filter(Boolean);
      expect(hits.length, t).toBeLessThanOrEqual(1);
      expect(answerOf(q)).toMatch(hits.length ? new RegExp(`^Yes.*${hits[0]}$`) : /^No/);
      seen.add(answerOf(q));
    }
    expect(seen.size).toBe(4);
  });

  it('members of a committee: number, majority and chairperson, read from the text', () => {
    const seen = new Set<string>();
    for (let seed = 1; seed <= 200; seed++) {
      const q = build<McqQuestion>(templates, 'U11.is-this-committee-in-order', seed);
      const t = q.prompt.text;
      const n = num(/chooses (\d+) directors/, t);
      const ind = /all of them are independent/.test(t) ? n : /one of them is/.test(t) ? 1 : num(/and (\d+) of them are independent/, t);
      expect(answerOf(q), t).toMatch(n < 3 ? /few members/ : ind <= n / 2 ? /few independent/ : /except the chairperson/.test(t) ? /chairperson/ : /meets the rules/);
      seen.add(answerOf(q));
    }
    expect(seen.size).toBe(4);
  });

  it('ratification: three calendar months after the deal', () => {
    for (let seed = 1; seed <= 60; seed++) {
      const q = build<McqQuestion>(templates, 'U11.last-day-to-ratify', seed);
      const [a, b] = [new Date(`${/On (\d+ \w+ \d{4})/.exec(q.prompt.text)![1]!} UTC`), new Date(`${answerOf(q)} UTC`)];
      expect([b.getUTCDate(), (b.getUTCFullYear() - a.getUTCFullYear()) * 12 + b.getUTCMonth() - a.getUTCMonth()]).toEqual([a.getUTCDate(), 3]);
    }
  });

  it('keys agree with words of the case, read apart from the bank', () => {
    const want: [string, RegExp, RegExp][] = [
      ['U11.may-this-person-audit-the-branch', /Singapore\. An|Nairobi/, /^Yes, being qualified under the law of that/],
      ['U11.may-this-person-audit-the-branch', /director of the company|owns shares/, /^No, being barred/],
      ['U11.may-this-person-audit-the-branch', /Kochi|bank manager|shop owner/, /^No, being unqualified/],
      ['U11.why-a-committee', /traded on|shares listed/, /^Yes, as a listed/],
      ['U11.why-a-committee', /private company|joint venture of|wholly owned/, /left out$/],
      ['U11.who-answers', /nobody|perfect forgery/, /^Neither/],
      ['U11.who-answers', /agreed|nor|neither firm said|leaves out a statement/, /^Both/],
      ['U11.who-answers', /sales were done|Private costs|wages/, /^Firm A/],
      ['U11.who-answers', /wrote to the bank|loan from a supplier|stock count/, /^Firm B/],
      ['U11.whose-task', /opinion on whether|samples/, /auditor$/],
      ['U11.whose-task', /resolution/, /^The members/],
    ];
    const seen = new Set<string>();
    for (const [id, scene, key] of want) {
      for (let seed = 1; seed <= 200; seed++) {
        const q = build<McqQuestion>(templates, id, seed);
        if (scene.test(sceneOf(q))) { expect(answerOf(q), q.prompt.text).toMatch(key); seen.add(`${id}${key}`); }
      }
    }
    expect(seen.size).toBe(want.length);
  });

  it('a scene comes back only after at least twelve cases', () => {
    for (const id of ['U11.committee-at-work', 'U11.branch-cases', 'U11.planning-together', 'U11.joint-report-cases']) {
      const seen = new Set<string>();
      for (let seed = 1; seed <= 400; seed++) seen.add(build<McqQuestion>(templates, id, seed).prompt.text);
      expect(seen.size, id).toBeGreaterThanOrEqual(12);
    }
  });
});
