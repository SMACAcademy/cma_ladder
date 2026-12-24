import { describe, expect, it } from 'vitest';
import type { McqQuestion } from '@/content/types';
import { pack } from '@/content/U/U13.pack';
import { templates } from '@/generators/U/U13';
import { answerOf, build, theorySuite } from './U01.suite';

const num = (re: RegExp, s: string) => Number(re.exec(s)?.[1] ?? 'x');
const DAY = 86_400_000;
const date = (s: string) => Date.parse(`${/\d+ [A-Z][a-z]+ \d{4}/.exec(s)![0]} UTC`);

describe('U13 secretarial audit: templates', () => {
  theorySuite(templates, pack, {
    'U13.sum-of-the-penalties': (q) => 200_000 * (1 + num(/itself\D+(\d) officer/, q.prompt.text) + (/nor has the company secretary/.test(q.prompt.text) ? 0 : 1)),
  });

  it('grounds: capital and turnover for public companies, bank loans for all', () => {
    const seen = new Set<string>();
    for (let seed = 1; seed <= 200; seed++) {
      const q = build<McqQuestion>(templates, 'U13.which-ground-applies', seed);
      const t = q.prompt.text;
      const open = /is an unlisted public/.test(t);
      const hits = [open && num(/capital ₹ (\d+)/, t) >= 50 && 'capital', open && num(/turnover ₹ (\d+)/, t) >= 250 && 'turnover', num(/from banks ₹ (\d+)/, t) >= 100 && 'bank loans'].filter(Boolean);
      expect(hits.length, t).toBeLessThanOrEqual(1);
      expect(answerOf(q), t).toMatch(hits.length ? new RegExp(`^Yes.*${hits[0]}$`) : /^No/);
      seen.add(`${answerOf(q)}${open}`);
    }
    expect(seen.size).toBeGreaterThanOrEqual(6);
  });

  it('terms and dates of a listed company', () => {
    const seen = new Set<string>();
    for (let seed = 1; seed <= 200; seed++) {
      const a = build<McqQuestion>(templates, 'U13.how-long-in-office', seed);
      const t = a.prompt.text;
      const [firm, back] = [/a firm of/.test(t), /appointed again/.test(t)];
      expect(num(/of (\d{4})$/, answerOf(a)), t).toBe(num(/general meeting of (\d{4})/, t) + (firm ? 10 : 5) + (back ? 5 : 0));
      seen.add(`${firm}${back}`);
      const b = build<McqQuestion>(templates, 'U13.last-day-in-a-listed-company', seed);
      const [from, to] = [new Date(date(b.prompt.text)), new Date(date(answerOf(b)))];
      if (/compliance report/.test(b.prompt.text)) expect((+to - +from) / DAY).toBe(60);
      else expect([to.getUTCDate(), (to.getUTCFullYear() - from.getUTCFullYear()) * 12 + to.getUTCMonth() - from.getUTCMonth()]).toEqual([from.getUTCDate(), 3]);
    }
    expect(seen.size).toBe(4);
  });

  it('keys agree with words of the case, read apart from the bank', () => {
    const want: [string, RegExp, RegExp][] = [
      ['U13.which-rules', /Japan|London/, /foreign exchange$/],
      ['U13.which-rules', /stock in the balance|depreciation/i, /^None/],
      ['U13.which-rules', /a listed company|the listed company/, /SEBI$/],
      ['U13.which-rules', /annual general meeting|unlisted|charge/, /^The Companies Act/],
      ['U13.which-company-needs-it', /^The equity shares/, /^Yes, as a listed/],
      ['U13.which-company-needs-it', /₹ 80 crore|own directors|₹ 60 crore/, /^No/],
      ['U13.may-this-person-audit', /employs|chartered accountant|lawyer/, /^No, being no/],
      ['U13.may-this-person-audit', /not yet applied|ran out/, /^No, as the peer/],
      ['U13.may-this-person-audit', /spouse|owes|internal auditor/, /^No, as a tie/],
      ['U13.who-acts', /^Approves/, /^The members/],
      ['U13.who-acts', /^Receives/, /^The stock exchange/],
      ['U13.audit-report-or-compliance-report', /stock exchanges|only compliance/, /compliance report only$/],
      ['U13.audit-report-or-compliance-report', /MR-3|section 204|unlisted/, /audit report only$/],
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
    for (const id of ['U13.what-goes-into-the-report', 'U13.after-the-report', 'U13.listed-company-cases', 'U13.bars-at-work']) {
      const seen = new Set<string>();
      for (let seed = 1; seed <= 400; seed++) seen.add(build<McqQuestion>(templates, id, seed).prompt.text);
      expect(seen.size, id).toBeGreaterThanOrEqual(12);
    }
  });
});
