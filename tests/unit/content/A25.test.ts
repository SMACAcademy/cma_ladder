import { describe, expect, it } from 'vitest';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/A/A25';
import { answerText } from '@/generators/shared/objective';
import { build, describeTemplates } from './A25.kit';

describeTemplates('A25', templates);

describe('A25 keyed answers', () => {
  const each = (id: string, check: (q: McqQuestion) => void) => {
    for (let seed = 1; seed <= 200; seed++) check(build(templates, id, seed));
  };

  it('put Acts, standards, regulators and ideas in their own frameworks, judged by words in the prompt', () => {
    const judge = (s: string) =>
      /Act, (1932|1938|1949|2008|2013)/.test(s) ? 'Legal' : /[Ss]tandard on|Cost Accounting Standard/.test(s) ? 'Institutional' : /SEBI|Reserve Bank|IRDAI|commission/.test(s) ? 'Regulatory' : 'Conceptual';
    for (const id of ['A25.framework-of-source', 'A25.law-regulation-or-standard']) {
      each(id, (q) => expect(answerText(q), q.prompt.text).toBe(`${judge(q.prompt.text)} framework`));
    }
  });

  it('name the form of organisation, judged by words in the prompt', () => {
    const judge = (s: string) =>
      /limited|separate legal|Solvency/.test(s.replace(/unlimited|without limit/g, '')) ? 'Limited liability partnership'
        : /share capital|dividend|Schedule III|Cash Flow|shares held/.test(s) ? 'Company'
          : /deed|Appropriation|[Pp]artner|keep a separate Capital/.test(s) ? 'Partnership firm' : 'Sole proprietorship';
    for (const id of ['A25.name-the-form', 'A25.statements-by-form']) each(id, (q) => expect(answerText(q), q.prompt.text).toBe(judge(q.prompt.text)));
  });

  it('keep the default rules of a silent deed', () => {
    each('A25.silent-deed', (q) => {
      const s = q.prompt.text;
      const a = answerText(q);
      if (/does not say how profit/.test(s)) expect(a).toBe('Equally');
      if (/does not mention interest on such loans/.test(s)) expect(a).toMatch(/^6%/);
      if (/nothing about interest on capital/.test(s)) expect(a).toMatch(/^No interest/);
    });
  });
});
