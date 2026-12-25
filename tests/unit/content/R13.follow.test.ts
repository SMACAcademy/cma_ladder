/** R13 to R17: whoever goes on with the printed figures lands on the printed results, sums take a verb in the singular, and slips are what they say. */
import { describe, expect, it } from 'vitest';
import { BAND, FAIR } from '@/content/R/R15.pack';
import { pack as p13 } from '@/content/R/R13.pack';
import { pack as p14 } from '@/content/R/R14.pack';
import { pack as p15 } from '@/content/R/R15.pack';
import { pack as p16 } from '@/content/R/R16.pack';
import { pack as p17 } from '@/content/R/R17.pack';
import type { McqQuestion, TopicPack } from '@/content/types';
import { deskSheet } from '@/desk/desk';
import { units as d13 } from '@/desk/P14/R13';
import { units as d14 } from '@/desk/P14/R14';
import { units as d15 } from '@/desk/P14/R15';
import { units as d16 } from '@/desk/P14/R16';
import { units as d17 } from '@/desk/P14/R17';
import type { DeskUnit } from '@/desk/types';
import { buildQuestion, type Template } from '@/generators/api';
import { templates as t13 } from '@/generators/R/R13';
import { templates as t14 } from '@/generators/R/R14';
import { templates as t15 } from '@/generators/R/R15';
import { templates as t16 } from '@/generators/R/R16';
import { templates as t17 } from '@/generators/R/R17';

const POWER = String.raw`(?:\s*to the power of\s*\d+)?`;
const NUM = String.raw`[−-]?\s*\d+(?:\.\d+)?%?`;
const CHAIN = new RegExp(String.raw`((?:\(|\s)*${NUM}(?:\s*\))*${POWER}(?:\s*[×÷+−/]\s*(?:\(|\s)*${NUM}(?:\s*\))*${POWER})+)\s*=\s*([−-]?\s*\d+(?:\.\d+)?)(%?)(?!\.?\d|%|\s*[×÷+−/]\s*[\d(])`, 'g');
/** Results that do not follow from the figures printed before them. Two workings that are set equal are left out. A line that begins with × or ÷ goes on with the last result. */
function slips(texts: readonly string[]): string[] {
  const out: string[] = [];
  let last = '';
  for (const line of texts.flatMap((x) => x.split('\n'))) {
    let t = line.replace(/\*\*/g, '').replace(/US \$|A \$|S \$|€|£|¥|CHF|₹/g, '').replace(/(\d),(?=\d)/g, '$1').replace(/\s+/g, ' ').trim();
    t = t.replace(/\bthat\b/g, () => last || 'that');
    if (/^[×÷]/.test(t) && last) t = `${last} ${t}`;
    for (const m of t.matchAll(CHAIN)) {
      const e = (m[1] as string).replace(/−/g, '-').replace(/×/g, '*').replace(/÷/g, '/').replace(/to the power of/g, '**').replace(/(\d+(?:\.\d+)?)%/g, '($1/100)');
      if ((e.match(/\(/g) ?? []).length !== (e.match(/\)/g) ?? []).length) continue;
      const shown = (m[2] as string).replace(/\s/g, '').replace('−', '-');
      const v = (new Function(`return (${e})`) as () => number)() * (m[3] === '%' ? 100 : 1);
      if (Math.abs(Math.abs(v) - Math.abs(Number(shown))) > 0.5 * 10 ** -(shown.split('.')[1] ?? '').length + 1e-7) out.push(`${line} (${v})`);
    }
    last = [...t.matchAll(/(?:=|^)\s*(\d+(?:\.\d+)?)(?=$|[.,;) ])/g)].pop()?.[1] ?? last;
  }
  return out;
}
const SUM = String.raw`(?:₹|US \$|A \$|S \$|€|£|¥|CHF) (?:100 of )?[\d,.]*\d(?: (?:lakh|crore|thousand))?`;
/** 'goods for ₹ 100 cost' and '₹ 90 and € 1 are worth the same' are right. */
const PLURAL = new RegExp(String.raw`(?<!(?:gains|goods|for|and|sum|does) (?:of )?)${SUM} (?:are|were|have|come|stay|remain|lie|become|bring|cost|grow)\b|(?<!and (?:\d+ × )?[\d.]*)\d% (?:are|were|have|belong)\b|(?<![\d,.])1 (?:months|days|years|units|contracts|periods)\b`);
/** An unrounded figure, a hyphen for a minus sign, or a value that is missing. */
const RAW = /\d\.\d{7,}|(?<![A-Za-z\d])-\d|\bNaN\b|\bundefined\b/;
const faulty = (x: string) => PLURAL.test(x) || RAW.test(x);

const topics: [string, TopicPack, readonly Template[], readonly DeskUnit[]][] = [['R13', p13, t13, d13], ['R14', p14, t14, d14], ['R15', p15, t15, d15], ['R16', p16, t16, d16], ['R17', p17, t17, d17]];

describe.each(topics)('%s: the printed steps', (_id, pack, templates, units) => {
  it('lead to the printed results in every template', () => {
    const [bad, words]: [string[], string[]] = [[], []];
    for (const t of templates) for (let seed = 1; seed <= 300; seed++) {
      const { question: q } = buildQuestion(t, seed);
      const at = `${t.id} s${seed}: `;
      bad.push(...slips(q.working.map((w) => w.text)).map((x) => at + x), ...slips([q.explanation]).map((x) => at + x));
      const all = [q.prompt.text, ...q.conventions, ...q.hints, ...q.working.map((w) => w.text), q.explanation, JSON.stringify(q)];
      words.push(...all.filter(faulty).map((x) => at + x.slice(0, 200)));
    }
    expect(bad.slice(0, 5)).toEqual([]);
    expect(words.slice(0, 5)).toEqual([]);
  }, 90_000);

  it('lead to the printed results in every written question', () => {
    const [bad, words]: [string[], string[]] = [[], []];
    for (const u of units) for (let seed = 1; seed <= 150; seed++) {
      const s = deskSheet(u, seed);
      const at = `${u.id} s${seed}: `;
      const rows = s.answer.flatMap((a) => (a.tables ?? []).flatMap((t) => t.rows.map((r) => r.join(' = ').replace(/^\d+ = /, ''))));
      bad.push(...slips([...s.answer.map((a) => a.text ?? ''), ...rows]).map((x) => at + x));
      const all = [s.prompt.text, ...s.conventions, ...s.answer.map((a) => a.text ?? ''), ...rows, ...s.guide.map((g) => g.text), ...s.watch];
      words.push(...all.filter(faulty).map((x) => at + x.slice(0, 200)));
    }
    expect(bad.slice(0, 5)).toEqual([]);
    expect(words.slice(0, 5)).toEqual([]);
  }, 90_000);

  it('lead to the printed results in the lesson, the cards and the fixed questions', () => {
    const texts: string[] = [];
    const walk = (x: unknown): void => { if (typeof x === 'string') texts.push(x); else if (x && typeof x === 'object') Object.values(x).forEach(walk); };
    walk([pack.lesson, pack.cards, pack.handwritten, pack.glossary]);
    // In a lesson, a line does not go on with the result of the line before.
    expect(texts.flatMap((x) => x.split('\n')).flatMap((x) => slips([x]))).toEqual([]);
    expect(texts.filter((x) => faulty(x.replace(/<svg.*<\/svg>/s, '')))).toEqual([]);
  });
});

describe('R13 to R17: single points of substance', () => {
  const ask = (list: readonly Template[], id: string, seed: number) => buildQuestion(list.find((t) => t.id === id) as Template, seed).question as McqQuestion;

  it('R15: the gap that the lesson calls harmless lies inside the range on both sides', () => {
    const gap = Number(/A gap of (\d+) paise to the fair rate/.exec(JSON.stringify(p15.lesson))?.[1]) / 100;
    expect(FAIR.year - gap).toBeGreaterThan(BAND.low);
    expect(FAIR.year + gap).toBeLessThan(BAND.high);
  });

  it('R15: what is left of a round is the difference of the two printed sums', () => {
    for (const id of ['R15.gain-from-a-loan-in-rupees', 'R15.gain-from-a-loan-abroad', 'R15.covered-arbitrage-with-both-sides']) for (let seed = 1; seed <= 200; seed++) {
      expect(ask(t15, id, seed).working.at(-1)?.text, `${id} s${seed}`).toMatch(/^[\d,]+ − [\d,]+ = ₹ [\d,]+$/);
    }
  });

  it('R14: a round that starts with foreign money goes both ways and gains in that money', () => {
    const ways = new Set<boolean>();
    for (let seed = 1; seed <= 100; seed++) {
      const q = ask(t14, 'R14.round-that-starts-with-foreign-money', seed);
      ways.add(/ into rupees, these into US dollars/.test(q.working[0]?.text ?? ''));
      expect(q.options.every((o) => !o.text.includes('₹')), `s${seed}`).toBe(true);
    }
    expect(ways.size).toBe(2);
  });

  it('the turnover of the market is the final figure of the survey', () => {
    expect(JSON.stringify(p13)).toContain('about US $ 9.5 trillion');
  });
});

it('the probe itself finds a rounded middle figure and a plural verb', () => {
  expect(slips(['84,000 × 1.0167 = ₹ 85,400'])).toHaveLength(1);
  expect(slips(['84,000 × (1 + 0.1 × 2/12) = ₹ 85,400'])).toEqual([]);
  expect(slips(['90.0000 × (1.0600 ÷ 1.0250) to the power of 2 = ₹ 96.2513'])).toEqual([]);
  expect(slips(['90.0000 × (1.0600 ÷ 1.0250) to the power of 2 = ₹ 96.2527'])).toHaveLength(1);
  expect(faulty('₹ 5,907 are left.')).toBe(true);
  expect(faulty('Only 1.05% are shared.')).toBe(true);
  expect(faulty('What do goods for ₹ 100 cost then?')).toBe(false);
  expect(faulty('a discount of -0.44% a year')).toBe(true);
});
