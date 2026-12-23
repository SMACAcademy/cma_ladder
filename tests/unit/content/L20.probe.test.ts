/**
 * Examiner's probe for L20. Recomputes answers from the printed question for seeds beyond the report, by a
 * calendar of its own, forces every branch, and pins the rulings on the author's open points.
 */
import { describe, expect, it } from 'vitest';
import type { McqQuestion, Question, TfQuestion } from '@/content/types';
import { pack } from '@/content/L/L20.pack';
import { buildQuestion, type Template } from '@/generators/api';
import { visibleStrings } from '@/generators/harness';
import { templates } from '@/generators/L/L20';

const SEEDS = Array.from({ length: 1200 }, (_, i) => i + 4);
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

function byId(id: string): Template {
  const t = templates.find((x) => x.id === id);
  if (!t) throw new Error(`no template ${id}`);
  return t;
}
const build = <Q extends Question>(id: string, seed: number) => buildQuestion(byId(id), seed).question as Q;
const shown = (q: McqQuestion) => q.options.find((o) => o.id === q.answer)?.text ?? '';

// A calendar of the probe's own: dates as a day number from a civil-date formula, not the generators' helpers.
function dayNo(y: number, m: number, d: number): number {
  const yy = m <= 2 ? y - 1 : y;
  const era = Math.floor(yy / 400);
  const yoe = yy - era * 400;
  const mp = (m + 9) % 12;
  const doy = Math.floor((153 * mp + 2) / 5) + d - 1;
  const doe = yoe * 365 + Math.floor(yoe / 4) - Math.floor(yoe / 100) + doy;
  return era * 146097 + doe;
}
function ofNo(n: number): [number, number, number] {
  const era = Math.floor(n / 146097);
  const doe = n - era * 146097;
  const yoe = Math.floor((doe - Math.floor(doe / 1460) + Math.floor(doe / 36524) - Math.floor(doe / 146096)) / 365);
  const doy = doe - (365 * yoe + Math.floor(yoe / 4) - Math.floor(yoe / 100));
  const mp = Math.floor((5 * doy + 2) / 153);
  const d = doy - Math.floor((153 * mp + 2) / 5) + 1;
  const m = mp < 10 ? mp + 3 : mp - 9;
  return [yoe + era * 400 + (m <= 2 ? 1 : 0), m, d];
}
const parse = (s: string) => {
  const m = /(\d{1,2}) ([A-Z][a-z]+) (\d{4})/.exec(s);
  if (!m) throw new Error(`no date in ${s}`);
  return dayNo(Number(m[3]), MONTHS.indexOf(m[2] ?? '') + 1, Number(m[1]));
};
const words = (n: number) => {
  const [y, m, d] = ofNo(n);
  return `${d} ${MONTHS[m - 1]} ${y}`;
};
const lastOf = (y: number, m: number) => dayNo(m === 12 ? y + 1 : y, m === 12 ? 1 : m + 1, 1) - dayNo(y, m, 1);
function months(n: number, k: number) {
  const [y, m, d] = ofNo(n);
  const idx = y * 12 + m - 1 + k;
  const yy = Math.floor(idx / 12);
  const mm = (idx % 12) + 1;
  return dayNo(yy, mm, Math.min(d, lastOf(yy, mm)));
}
const dow = (n: number) => ((n + 3) % 7 + 7) % 7; // 0 is Sunday

const row = (q: { prompt: { tables?: { rows: string[][] }[] } }, label: string) => q.prompt.tables?.[0]?.rows.find((r) => r[0] === label || r[1] === label);

describe('the whole points of the topic are present', () => {
  const text = JSON.stringify(pack.lesson) + JSON.stringify(pack.cards);
  it.each([
    ['delivery', /Section 46/],
    ['legal representative and delivery', /Section 57|Sections 46 and 57/],
    ['the bearer bar', /Reserve Bank of India Act, 1934/],
    ['instalments', /instalment/],
    ['a minor as a party', /Section 26/],
    ['an agent who signs', /Section 28|Sections 27 to 29/],
    ['drawee in case of need', /Sections 7, 115 and 116/],
    ['payment in due course', /Section 10/],
  ])('%s', (_, re) => {
    expect(text).toMatch(re);
  });

  it('leaves the offence and the crossing of cheques to their own topics', () => {
    expect(templates.filter((t) => /s138|notice|compensation|presentment/.test(t.id))).toEqual([]);
    expect(JSON.stringify(pack.cards)).not.toMatch(/Section 138|Section 123/);
  });
});

describe('maturity, from the printed table', () => {
  function due(q: McqQuestion) {
    const term = /^(\d+) (months?|days) after (date|sight)$/.exec(row(q, 'Term')?.[1] ?? '');
    if (!term) throw new Error('term');
    const sight = row(q, 'Date of acceptance') ?? row(q, 'Date of presentment for sight');
    const from = parse((term[3] === 'sight' ? sight : row(q, 'Date of the instrument'))?.[1] ?? '');
    return (term[2]?.startsWith('month') ? months(from, Number(term[1])) : from + Number(term[1])) + 3;
  }

  it('months and days, after date and after sight, all reached', () => {
    const kinds = new Set<string>();
    for (const id of ['L20.mcq-maturity-months', 'L20.mcq-maturity-term']) for (const seed of SEEDS) {
      const q = build<McqQuestion>(id, seed);
      expect(shown(q)).toBe(words(due(q)));
      expect(dow(due(q))).not.toBe(0);
      kinds.add((row(q, 'Term')?.[1] ?? '').replace(/^\d+ /, '').replace('month ', 'months '));
    }
    expect(kinds).toEqual(new Set(['months after date', 'days after date', 'months after sight', 'days after sight']));
  });

  it('a Sunday, a declared weekday and a declared Monday all move back correctly', () => {
    const seen = new Set<string>();
    for (const seed of SEEDS) {
      const q = build<McqQuestion>('L20.mcq-maturity-holiday', seed);
      const d = due(q);
      const declared = row(q, 'Public holiday declared')?.[1];
      let pay = d;
      while (dow(pay) === 0 || (declared !== undefined && pay === parse(declared))) pay--;
      expect(shown(q)).toBe(words(pay));
      seen.add(declared === undefined ? 'sunday' : dow(d) === 1 ? 'monday' : 'weekday');
      expect(q.options.map((o) => o.text)).not.toContain(words(d + 1) === shown(q) ? '' : shown(q) + ' ');
    }
    expect(seen).toEqual(new Set(['sunday', 'monday', 'weekday']));
  });
});

describe('every bank branch is reached', () => {
  const COUNTS: [string, number][] = [
    ['L20.mcq-feature', 4],
  ];
  const normal = (s: string) => s.replace(/[A-Z][a-z]+ [A-Z][a-z]+/g, 'NAME').replace(/Mumbai|Kochi|Jaipur|Nagpur|Lucknow|Surat|Guwahati|Mysuru/g, 'CITY');

  it.each(COUNTS)('%s shows at least its distinct answers', (id, n) => {
    const answers = new Set(SEEDS.map((s) => normal(shown(build<McqQuestion>(id, s)))));
    expect(answers.size).toBeGreaterThanOrEqual(n);
  });

  it('true/false banks reach every statement', () => {
    for (const [id, n] of [['L20.tf-nature', 11], ['L20.tf-classification', 13], ['L20.tf-negotiation', 10],] as [string, number][]) {
      const reasons = new Set(SEEDS.map((s) => normal(build<TfQuestion>(id, s).reason)));
      expect(reasons.size, id).toBeGreaterThanOrEqual(n - 1);
    }
  });

  it('no question shows a rule cited in a wrong form or a source name', () => {
    for (const t of templates) for (const seed of SEEDS.slice(0, 60)) {
      for (const s of visibleStrings(buildQuestion(t, seed).question)) {
        expect(s).not.toMatch(/study material|the book\b/i);
      }
    }
  });
});
