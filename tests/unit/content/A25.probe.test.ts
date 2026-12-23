/**
 * Examiner probe for A25, a theory topic: the answers are judged again from the printed words, with rules written here and
 * not taken from the topic's banks, for seeds 1000 to 1300. Each sweep must meet every answer the template can give.
 */
import { describe, expect, it } from 'vitest';
import { pack } from '@/content/A/A25.pack';
import { fact } from '@/content/facts';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/A/A25';
import { numbers, right, sweeper } from './A25.probekit';

const { sweep } = sweeper(templates);
const LOAN = `${fact('partnerLoanInterestPct', '2026-12-23')}%`;

type Rule = [words: RegExp, answer: string];
const judge = (rules: Rule[], s: string) => rules.filter(([w]) => w.test(s)).map(([, a]) => a);

const ACTS: Rule[] = [
  [/ordinary firm/, 'Indian Partnership Act, 1932'],
  [/LLP/, 'Limited Liability Partnership Act, 2008'],
  [/furniture|cement|manufacturing/, 'Companies Act, 2013'],
  [/licensed to carry on banking/, 'Banking Regulation Act, 1949'],
  [/life cover/, 'Insurance Act, 1938'],
];
const SETTERS: Rule[] = [
  [/depreciation in its financial|closing stock shown in the balance sheet|recognise revenue|disclosing the accounting policies/, 'Institute of Chartered Accountants of India'],
  [/cost statement|for costing|cost records/, 'Institute of Cost Accountants of India'],
];
const REGULATORS: Rule[] = [
  [/overdue loan|loans that have gone bad/, 'RBI'],
  [/stock exchange|to the public for the first time|mutual fund/, 'SEBI'],
  [/health cover|life insurer/, 'IRDAI'],
  [/National Pension System/, 'PFRDA'],
  [/tariff/, 'CERC'],
];
const FRAMES: Rule[] = [
  [/^(Definition|Qualities|Aim)/, 'Conceptual framework'],
  [/Act, \d{4}/, 'Legal framework'],
  [/[Ss]tandard/, 'Institutional framework'],
  [/^(RBI|SEBI|IRDAI)/, 'Regulatory framework'],
];
const FORMS: Rule[] = [
  [/One Capital|one owner|single owner/, 'Sole proprietorship'],
  [/Partners’ capitals|Act of 1932/, 'Partnership firm'],
  [/contribution|Solvency/, 'Limited liability partnership'],
  [/Share capital|Schedule III|Companies Act/, 'Company'],
];

const names = (rules: Rule[]) => rules.map(([, a]) => a);

describe('A25 probe', () => {
  it('classifications have one answer, by the words of the case', () => {
    for (const [id, rules] of [['A25.governing-act', ACTS], ['A25.standard-setter', SETTERS], ['A25.which-regulator', REGULATORS]] as const) {
      sweep(id, (q) => {
        expect(judge(rules, q.prompt.text), q.prompt.text).toEqual([right(q)]);
        return right(q);
      }, names(rules));
    }
  });

  it('just one pair is matched rightly', () => {
    for (const [id, rules] of [['A25.framework-match', FRAMES], ['A25.form-match', FORMS]] as const) {
      sweep(id, (q) => {
        const m = q as McqQuestion;
        for (const o of m.options) {
          const cut = o.text.lastIndexOf(': ');
          const truth = judge(rules, o.text.slice(0, cut));
          expect(truth, o.text).toHaveLength(1);
          expect(truth[0] === o.text.slice(cut + 2), o.text).toBe(o.id === m.answer);
        }
        return right(q).split(': ').pop();
      }, names(rules));
    }
  });

  it('a silent deed follows the Act, and a deed that speaks is followed', () => {
    const cases: [RegExp, string][] = [
      [/does not say how profit/, 'Equally'],
      [/does not mention interest on such loans/, `${LOAN} a year on the loan`],
      [/silent on pay/, 'No, a salary needs an agreement'],
      [/nothing about interest on capital/, 'No interest on capital is allowed'],
      [/at 9% a year/, '9%, because the deed decides'],
      [/nothing about losses/, 'In the ratio 3:2, like a profit'],
      [/agreed salary/, 'In the Profit and Loss Appropriation Account'],
      [/in place of the single Capital Account/, 'A Capital Account for each partner'],
    ];
    sweep('A25.silent-deed', (q) => {
      expect(judge(cases, q.prompt.text)).toEqual([right(q)]);
      return right(q);
    }, cases.map(([, a]) => a));
  });

  it('no yearly statement that an LLP too may have is taken as the mark of a company', () => {
    for (const id of ['A25.name-the-form', 'A25.statements-by-form']) {
      sweep(id, (q) => {
        const s = q.prompt.text;
        if (right(q) === 'Company') expect(s).toMatch(/Schedule III|[Ss]hare capital|shares/);
        if (/Appropriation/.test(s)) expect(s).toMatch(/unlimited|without limit/);
        return right(q);
      }, ['Sole proprietorship', 'Partnership firm', 'Limited liability partnership', 'Company']);
    }
  });

  it('the hand-written question on a silent deed, worked again', () => {
    const q = pack.handwritten[2] as McqQuestion;
    const [loan = 0, profit = 0] = numbers(typeof q.prompt === 'string' ? q.prompt : q.prompt.text);
    const interest = (loan * 6) / 100;
    expect(numbers(right(q))).toEqual([interest + (profit - interest) / 2]);
  });
});
