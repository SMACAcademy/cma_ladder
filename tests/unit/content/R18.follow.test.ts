/** R18 to R20: whoever goes on with the printed figures lands on the printed results, and sums take a verb in the singular. */
import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import type { DeskUnit } from '@/desk/types';
import { units as r18 } from '@/desk/P14/R18';
import { units as r19 } from '@/desk/P14/R19';
import { units as r20 } from '@/desk/P14/R20';
import { buildQuestion, type Template } from '@/generators/api';
import { templates as t18 } from '@/generators/R/R18';
import { templates as t19 } from '@/generators/R/R19';
import { templates as t20 } from '@/generators/R/R20';

const NUM = String.raw`[−-]?\s*\d+(?:\.\d+)?%?`;
const CHAIN = new RegExp(String.raw`((?:\(|\s)*${NUM}(?:\s*\))*(?:\s*[×÷+−/]\s*(?:\(|\s)*${NUM}(?:\s*\))*)+)\s*=\s*(?:a (?:loss|gain) of\s*)?([−-]?\s*\d+(?:\.\d+)?)(%?)`, 'g');
/** Interest on the sum that stands before it: 'an outlay of 2,51,460. × 12% × 2/12 = 5,029'. */
const INTEREST = /(\d+)(?:\.|\. Interest:|,) × (\d+)% × (\d+)\/12 = (\d+)/g;
/** Sums that do not follow from the figures printed before them. */
function slips(text: string): string[] {
  const out: string[] = [];
  for (const line of text.split('\n')) {
    let t = line.replace(/\*\*/g, '').replace(/US \$|A \$|S \$|€|£|CHF|₹/g, '').replace(/(\d),(?=\d)/g, '$1').replace(/\s+/g, ' ');
    for (const m of t.matchAll(INTEREST)) if (Math.abs((Number(m[1]) * Number(m[2]) * Number(m[3])) / 1200 - Number(m[4])) > 0.5 + 1e-7) out.push(`${line} (interest)`);
    // Interest whose sum stands on another line is left out.
    t = t.replace(/(?:^|[.:,]) ?× \d+% × \d+\/12 = \d+/g, ' ').replace(/ thousand ×/g, ' × 1000 ×');
    for (const m of t.matchAll(CHAIN)) {
      const e = (m[1] as string).replace(/−/g, '-').replace(/×/g, '*').replace(/÷/g, '/').replace(/(\d+(?:\.\d+)?)%/g, '($1/100)');
      if ((e.match(/\(/g) ?? []).length !== (e.match(/\)/g) ?? []).length) continue;
      const shown = (m[2] as string).replace(/\s/g, '').replace('−', '-');
      const v = (new Function(`return (${e})`) as () => number)() * (m[3] === '%' ? 100 : 1);
      if (Math.abs(Math.abs(v) - Math.abs(Number(shown))) > 0.5 * 10 ** -(shown.split('.')[1] ?? '').length + 1e-7) out.push(`${line} (${v})`);
    }
  }
  return out;
}
const PLURAL = /(?<!gains of )(?:₹|US \$|A \$|S \$|€|£|CHF) [\d,.]*\d(?: (?:lakh|crore|thousand))? (?:are|were|have|come|stay|remain|lie)\b|\d% (?:are|were|have)\b|(?<![\d,.])1 (?:months|days|years|units)\b/;
const FLOAT = /\d\.\d{7,}/;

const topics: [string, readonly Template[], readonly DeskUnit[]][] = [['R18', t18, r18], ['R19', t19, r19], ['R20', t20, r20]];

describe.each(topics)('%s: the printed steps', (_id, templates, units) => {
  it('lead to the printed results in every template', () => {
    const [bad, words]: [string[], string[]] = [[], []];
    for (const t of templates) for (let seed = 1; seed <= 300; seed++) {
      const { question: q } = buildQuestion(t, seed);
      const at = `${t.id} s${seed}: `;
      for (const w of q.working) bad.push(...slips(w.text).map((x) => at + x));
      const all = [q.prompt.text, ...q.conventions, ...q.hints, ...q.working.map((w) => w.text), q.explanation, JSON.stringify(q)];
      words.push(...all.filter((x) => PLURAL.test(x) || FLOAT.test(x)).map((x) => at + x.slice(0, 200)));
    }
    expect(bad.slice(0, 5)).toEqual([]);
    expect(words.slice(0, 5)).toEqual([]);
  }, 60_000);

  it('lead to the printed results in every written question', () => {
    const [bad, words]: [string[], string[]] = [[], []];
    for (const u of units) for (let seed = 1; seed <= 150; seed++) {
      const s = deskSheet(u, seed);
      const at = `${u.id} s${seed}: `;
      for (const a of s.answer) bad.push(...slips(a.text).map((x) => at + x));
      const all = [s.prompt.text, ...s.conventions, ...s.answer.map((a) => a.text), ...s.guide.map((g) => g.text), ...s.watch, ...s.checkpoints.map((c) => String(c.tolerance))];
      words.push(...all.filter((x) => PLURAL.test(x) || FLOAT.test(x)).map((x) => at + x.slice(0, 200)));
    }
    expect(bad.slice(0, 5)).toEqual([]);
    expect(words.slice(0, 5)).toEqual([]);
  }, 60_000);
});

it('the probe itself finds a rounded middle figure', () => {
  expect(slips('1,540 × 40,000 − 35,00,000 = **₹ 5,80,80,000**')).toHaveLength(1);
  expect(slips('(52 − 13) × 100.50 − 2,380 = ₹ 1,539.50 for each unit. 1,539.50 × 40,000 − 35,00,000 = **₹ 5,80,80,000**')).toEqual([]);
  expect(slips('3.4925, an outlay of ₹ 2,51,460. × 12% × 2/12 = ₹ 5,129')).toHaveLength(1);
  expect(slips('₹ 1,000 × 1.0167 = ₹ 1,017')).toEqual([]);
});
