import { describe, expect, it } from 'vitest';
import type { McqQuestion } from '@/content/types';
import { pack } from '@/content/U/U07.pack';
import { codeFits } from '@/generators/U/U07.system';
import { templates } from '@/generators/U/U07';
import { answerOf, build, theorySuite } from './U01.suite';

const num = (t = '') => Number(t.replace(/[^\d]/g, ''));

describe('U07 technology in audit, and the audit trail: templates', () => {
  theorySuite(templates, pack, {
    'U07.numbers-missing-in-the-file': (q) => {
      const [from = 0, to = 0, cancelled = 0, records = 0, twice = 0] = [...q.prompt.text.replace(/^.*?used/, '').matchAll(/\d[\d,]*/g)].map((m) => num(m[0]));
      return to - (from - 1) - cancelled - records + twice;
    },
    'U07.late-changes-in-the-log': (q) => {
      const [, sale = [], freight = []] = q.prompt.tables![0]!.rows;
      expect(q.prompt.tables![0]!.rows.map((r) => /April/.test(r[0]!))).toEqual([false, true, true]);
      return num(sale[3]) - num(sale[2]) + num(freight[2]);
    },
  });

  it('exactly one of the four codes passes the rule, worked out by hand here', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const q = build<McqQuestion>(templates, 'U07.which-code-is-accepted', seed);
      const fit = q.options.filter((o) => { const [a, b, c, d, k] = [...o.text.replace('No. ', '')].map(Number) as [number, number, number, number, number]; return (5 * a + 4 * b + 3 * c + 2 * d + k) % 11 === 0; });
      expect(fit.map((o) => o.text)).toEqual([answerOf(q)]);
    }
    expect(codeFits('73148')).toBe(true);
    expect(codeFits('37148')).toBe(false);
  });

  it('keys agree with words of the case, read apart from the bank', () => {
    const want: [string, RegExp, RegExp][] = [
      ['U07.which-input-check', /above 15%|highest allowed is 72/, /^Range/],
      ['U07.which-input-check', /4,518|as a repeat/, /^Sequence/],
      ['U07.which-input-check', /last figure/, /^Check digit/],
      ['U07.which-kind-of-control', /password|copy of all data|New versions/, /^General/],
      ['U07.which-kind-of-control', /price list|pay rates in the system/, /^Master file/],
      ['U07.which-computer-tool', /invented/i, /^Test data/],
      ['U07.which-computer-tool', /program of the auditor|own run|client’s run/, /^Parallel/],
      ['U07.which-computer-tool', /moment it is made|midnight/, /built into the system/],
      ['U07.does-the-software-comply', /by hand|partnership/, /does not apply/],
      ['U07.does-the-software-comply', /turn it off|IT head stops/, /switched off/],
      ['U07.what-is-reported', /1 September|not for journal/, /did not run all year/],
      ['U07.what-is-reported', /thrown away|to save space/, /not kept/],
      ['U07.which-test-of-control', /again, without help|made afresh/, /^Reperformance/],
    ];
    const seen = new Set<string>();
    for (const [id, scene, key] of want) {
      for (let seed = 1; seed <= 200; seed++) {
        const q = build<McqQuestion>(templates, id, seed);
        if (scene.test(q.prompt.text)) { expect(answerOf(q), q.prompt.text).toMatch(key); seen.add(`${id}${scene}`); }
      }
    }
    expect(seen.size).toBe(want.length);
  });
});
