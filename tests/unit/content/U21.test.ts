import { describe, expect, it } from 'vitest';
import type { McqQuestion } from '@/content/types';
import { pack } from '@/content/U/U21.pack';
import { templates } from '@/generators/U/U21';
import { answerOf, build, n, theorySuite } from './U01.suite';

const rowsOf = (q: McqQuestion) => q.prompt.tables?.[0]?.rows ?? [];
const cellOf = (q: McqQuestion, label: RegExp) => n(rowsOf(q).find((r) => label.test(r[0]!))?.[1]);
const first = (q: McqQuestion, re: RegExp) => n(re.exec(q.prompt.text)?.[1]);

describe('U21 audit of banks: templates', () => {
  theorySuite(templates, pack, {
    'U21.drawing-power-under-audit': (q) => {
      const stock = cellOf(q, /^Stock in/) - cellOf(q, /unsaleable/) - cellOf(q, /^Owed/);
      const debtors = cellOf(q, /^Debtors in/) - cellOf(q, /older than 90/);
      return stock - (stock * cellOf(q, /^Margin on stock/)) / 100 + debtors - (debtors * cellOf(q, /^Margin on debtors/)) / 100;
    },
    'U21.interest-the-accounts-may-show': (q) => {
      let sum = 0;
      for (const [, cls, charged, got] of rowsOf(q)) sum += cls === 'Standard' ? n(charged) : n(got);
      return sum;
    },
    'U21.provision-that-is-missing': (q) => {
      const [bal, sec, months] = [first(q, /an advance of ₹ ([\d,]+)/), first(q, /accepts, gives ₹ ([\d,]+)/), first(q, /doubtful for (\d+) months/)];
      const secured = months > 12 ? 0.4 * sec : 0.25 * sec;
      return bal - sec + secured - 0.15 * bal;
    },
    'U21.provision-on-entries-between-branches': (q) => {
      let sum = 0;
      for (const [, dr, cr] of rowsOf(q)) if (n(dr) > n(cr)) sum += n(dr) - n(cr);
      return sum;
    },
  });

  it('size of the bank and years of rest, counted from the printed years', () => {
    const seen = new Set<string>();
    for (let seed = 1; seed <= 300; seed++) {
      const q = build<McqQuestion>(templates, 'U21.how-many-firms-and-may-this-one-return', seed);
      const joint = first(q, /total assets of ₹ ([\d,]+) crore/) >= 15_000;
      const [now, last] = [/audit of (\d{4})/, /audited was (\d{4})/].map((re) => Number(re.exec(q.prompt.text)![1])) as [number, number];
      const between = Array.from({ length: now - last - 1 }, (_, i) => last + 1 + i).length;
      expect(answerOf(q)).toBe(`${joint ? 'At least two firms' : 'One firm is enough'}; this firm ${between >= 6 ? 'may' : 'may not'} be considered`);
      seen.add(answerOf(q));
    }
    expect(seen.size).toBe(4);
  });

  it('a question with a class or a rate of the old rules names its date', () => {
    for (let seed = 1; seed <= 60; seed++) {
      expect((build<McqQuestion>(templates, 'U21.class-of-the-advance', seed).conventions ?? []).join(' ')).toContain('31 March 2027');
      for (const id of ['U21.provision-that-is-missing', 'U21.statements-on-provisions']) expect(build<McqQuestion>(templates, id, seed).prompt.text).toContain('31 March 2027');
    }
  });

  it('keys agree with words of the case, read apart from the bank', () => {
    const want: [string, RegExp, RegExp][] = [
      ['U21.class-of-the-advance', /overdue for 60 days|all arrears of interest and principal were paid/, /^Standard/],
      ['U21.class-of-the-advance', /overdue for 120 days|for seven months/, /^Sub-standard/],
      ['U21.class-of-the-advance', /for 16 months|three years/, /^Doubtful/],
      ['U21.class-of-the-advance', /4% of the balance|cannot be recovered/, /^Loss/],
      ['U21.which-audit-is-it', /within days of their payment|month after month/, /^Concurrent/],
      ['U21.which-audit-is-it', /supervisor/, /^Inspection/],
      ['U21.where-does-it-stand', /overnight/, /^Balances with banks/],
      ['U21.where-does-it-stand', /guarantee|letter of credit/, /^Contingent/],
      ['U21.is-the-class-right', /selling a car/, /^Yes/],
      ['U21.where-and-how-to-report', /CARO/, /not required/],
      ['U21.is-the-class-right', /31 March 2028/, /^No, the test of 90 days stays/],
      ['U21.balances-and-bills-in-cases', /^Drafts of ₹ 3 crore/, /^They are a liability/],
    ];
    const seen = new Set<string>();
    for (const [id, words, key] of want) {
      for (let seed = 1; seed <= 200; seed++) {
        const q = build<McqQuestion>(templates, id, seed);
        if (words.test(q.prompt.text)) { expect(answerOf(q), q.prompt.text).toMatch(key); seen.add(`${id}${key}`); }
      }
    }
    expect(seen.size).toBe(want.length);
  });
});
