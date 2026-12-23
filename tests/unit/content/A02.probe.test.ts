/**
 * Examiner probe for A02: recomputes answers from the printed prompt alone, for seeds beyond the report,
 * and forces every branch (scenario, outcome, variant) the generators can take.
 */
import { describe, expect, it } from 'vitest';
import type { McqQuestion, NumericQuestion, Question, TfQuestion } from '@/content/types';
import { buildQuestion, type Template } from '@/generators/api';
import { own, templates } from '@/generators/A/A02';

const SEEDS = Array.from({ length: 300 }, (_, i) => i + 4);
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

function byId(id: string): Template {
  const t = [...own, ...templates].find((x) => x.id === id);
  if (!t) throw new Error(`no template ${id}`);
  return t;
}
const build = <Q extends Question>(id: string, seed: number) => buildQuestion(byId(id), seed).question as Q;
const ans = (q: McqQuestion) => q.options.find((o) => o.id === q.answer)?.text ?? '';
const rs = (s: string | undefined) => Number((s ?? '').replace(/[^\d]/g, ''));
const rateOf = (q: Question) => Number(/at (\d+)% a year/.exec(q.conventions.join(' '))?.[1]);
/** Months in use from "1 <Month>" to 31 March. */
const monthsTo31March = (month: string) => {
  const m = MONTHS.indexOf(month); // 0 = January
  return m >= 3 ? 12 - (m - 3) : 3 - m;
};
function allText(q: Question): string[] {
  const out: string[] = [q.prompt.text, ...q.conventions, ...q.hints, q.explanation, ...q.working.map((w) => w.text)];
  if (q.kind === 'mcq') out.push(...q.options.map((o) => o.text));
  if ('errors' in q && Array.isArray(q.errors)) for (const e of q.errors) out.push(e.mistake, e.why);
  if (q.kind === 'tf') out.push(q.reason);
  return out;
}

describe('A02 probe: profit effects', () => {
  it('num-capex-charged-to-revenue: cost less depreciation for the months in use, and each slip', () => {
    const monthsSeen = new Set<number>();
    for (const seed of SEEDS) {
      const q = build<NumericQuestion>('A02.num-capex-charged-to-revenue', seed);
      const m = /On 1 (\w+) \d{4}, .* bought a machine for ₹ ([\d,]+)/.exec(q.prompt.text);
      expect(m, q.prompt.text).not.toBeNull();
      const months = monthsTo31March(m?.[1] ?? '');
      monthsSeen.add(months);
      const cost = rs(m?.[2]);
      const dep = (cost * rateOf(q) * months) / 1200;
      expect(q.answer, `seed ${seed}`).toBe(cost - dep);
      const vals = q.errors.map((e) => e.value);
      expect(vals).toContain(cost);
      expect(vals).toContain(dep);
      expect(vals).toContain(cost + dep);
      if (months < 12) expect(vals).toContain(cost - (cost * rateOf(q)) / 100);
    }
    expect(monthsSeen.size).toBeGreaterThan(5);
  });

  it('mcq-net-profit-effect: machine understatement less capitalised repairs', () => {
    for (const seed of SEEDS) {
      const q = build<McqQuestion>('A02.mcq-net-profit-effect', seed);
      const m = /On 1 (\w+) \d{4} a new machine costing ₹ ([\d,]+).* routine repairs of ₹ ([\d,]+)/.exec(q.prompt.text);
      expect(m, q.prompt.text).not.toBeNull();
      const cost = rs(m?.[2]);
      const repairs = rs(m?.[3]);
      const net = cost - (cost * rateOf(q) * monthsTo31March(m?.[1] ?? '')) / 1200 - repairs;
      expect(net).toBeGreaterThan(0);
      expect(ans(q)).toBe(`Profit is understated by ₹ ${net.toLocaleString('en-IN')}`);
      const key = q.errors.find((e) => e.key);
      expect(q.options.find((o) => o.id === key?.value)?.text).toBe(`Profit is understated by ₹ ${(cost - repairs).toLocaleString('en-IN')}`);
    }
  });

  it('num-repair-or-improvement: own upkeep/improvement split, both questions asked', () => {
    const asks = new Set<string>();
    for (const seed of SEEDS) {
      const q = build<NumericQuestion>('A02.num-repair-or-improvement', seed);
      const upkeep = /servicing|Oil and cleaning|worn-out|tuning|Insurance premium|identical|Repainting|Repairing|Pest control/;
      let rev = 0;
      let cap = 0;
      for (const [item, amt] of q.prompt.tables?.[0]?.rows ?? []) {
        if (upkeep.test(item ?? '')) rev += rs(amt);
        else cap += rs(amt);
      }
      const toProfit = /charged to the Profit and Loss Account/.test(q.prompt.text);
      asks.add(toProfit ? 'revenue' : 'capital');
      expect(q.answer, `seed ${seed}: ${q.prompt.text}`).toBe(toProfit ? rev : cap);
    }
    expect(asks.size).toBe(2);
  });

  it('num-revenue-receipts: own revenue classification', () => {
    for (const seed of SEEDS) {
      const q = build<NumericQuestion>('A02.num-revenue-receipts', seed);
      const revenue = /Interest|Rent|Commission|Dividend|Bad debts recovered|stock destroyed|Discount/i;
      let sum = 0;
      for (const [item, amt] of q.prompt.tables?.[0]?.rows ?? []) if (revenue.test(item ?? '')) sum += rs(amt);
      expect(q.answer, `seed ${seed}`).toBe(sum);
    }
  });
});

describe('A02 probe: deferred revenue expenditure', () => {
  it('tf-deferred-revenue: every carry-forward statement is false; every statement reached', () => {
    const seen = new Set<string>();
    for (const seed of SEEDS) {
      const q = build<TfQuestion>('A02.tf-deferred-revenue', seed);
      seen.add(q.prompt.text.replace(/^[\s\S]*\n\n/, '').slice(0, 40));
      if (!/Before the present standards/.test(q.prompt.text) && /written off over|carried forward|shown as an asset/.test(q.prompt.text)) expect(q.answer).toBe(false);
    }
    expect(seen.size).toBeGreaterThanOrEqual(7);
  });

  it('mcq-asset-or-expense: only a bought right or an addition to a building is an asset', () => {
    for (const seed of SEEDS) {
      const q = build<McqQuestion>('A02.mcq-asset-or-expense', seed);
      expect(ans(q)).toMatch(/patent|licence|cold room/);
      expect(q.working[0]?.text).not.toMatch(/aS 26/);
    }
  });
});

describe('A02 probe: wording across every template', () => {
  it('no lower-cased standard names and receipts always take an article', () => {
    for (const t of templates) {
      for (const seed of SEEDS.slice(0, 120)) {
        const q = buildQuestion(t, seed).question as Question;
        for (const s of allText(q)) {
          expect(s, t.id).not.toMatch(/\baS \d/);
          expect(s, t.id).not.toMatch(/\bis (capital|revenue) receipt\b/);
          expect(s, t.id).not.toMatch(/\bnot (capital|revenue) receipt\b/);
        }
      }
    }
  });
});
