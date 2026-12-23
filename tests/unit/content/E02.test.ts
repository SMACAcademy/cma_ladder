import { describe, expect, it } from 'vitest';
import { pack } from '@/content/E/E02.pack';
import { templates } from '@/generators/E/E02';
import { CAPITALIST, SOCIALIST, SYSTEM_FEATURES } from '@/generators/E/E02.market';
import { PPC_EVENTS, PPC_TERMS } from '@/generators/E/E02.ppc';
import { FACTOR_SCENES, INVEST_SCENES, STOCK_ITEMS } from '@/generators/E/E02.words';
import { answerText, builderFor, checkFigures, keyText, num, nums, rowsOf, topicSuite } from './E24.suite';

describe('E02 basic problems, wealth and production', () => {
  topicSuite(pack, templates, true);
});

describe('E02 figures reworked from the printed question', () => {
  const build = builderFor(templates);

  it('opportunity-cost: the sacrifice over the gain in the step asked, and the key is the undivided total', () => {
    for (let seed = 1; seed <= 300; seed++) {
      const q = build('E02.opportunity-cost', seed);
      const [, from, to] = /from ([A-E]) to ([A-E])\?$/.exec(q.prompt.text) ?? [];
      const rows = rowsOf(q);
      const a = rows.find((r) => r[0] === from);
      const b = rows.find((r) => r[0] === to);
      const lost = num(a?.[2]) - num(b?.[2]);
      expect(num(answerText(q))).toBe(lost / (num(b?.[1]) - num(a?.[1])));
      expect(num(keyText(q))).toBe(lost);
      // The curve bows outward: the sacrifice per unit rises at every step.
      const rates = rows.slice(1).map((r, i) => (num(rows[i]?.[2]) - num(r[2])) / (num(r[1]) - num(rows[i]?.[1])));
      for (let i = 1; i < rates.length; i++) expect(rates[i]).toBeGreaterThan(rates[i - 1] as number);
    }
  });

  it('least-cost-technique: hand-worked costs, and both techniques win on some seeds', () => {
    const winners = new Set<string>();
    for (let seed = 1; seed <= 300; seed++) {
      const q = build('E02.least-cost-technique', seed);
      const [wage, rate] = [...q.prompt.text.matchAll(/₹ ([\d,]+)/g)].map((m) => num(m[1])) as [number, number];
      const [a, b] = rowsOf(q).map((r) => num(r[1]) * wage + num(r[2]) * rate) as [number, number];
      winners.add(a < b ? 'labour' : 'capital');
      expect(num(answerText(q))).toBe(Math.min(a, b));
      expect(num(keyText(q))).toBe(Math.max(a, b));
    }
    expect(winners.size).toBe(2);
  });

  it('net investment and the capital stock', () => {
    checkFigures(templates, 'E02.net-investment', (q) => {
      const [fixed, stocks, wear] = rowsOf(q).map((r) => num(r[1])) as [number, number, number];
      return { answer: fixed + stocks - wear, key: fixed + stocks };
    });
    checkFigures(templates, 'E02.capital-stock-next-year', (q) => {
      const [open, bought, worn, each] = nums(q.prompt.text) as [number, number, number, number];
      return { answer: (open + bought - worn) * each, key: (open + bought) * each };
    });
  });

  it('word banks are keyed as planned', () => {
    for (let seed = 1; seed <= 100; seed++) {
      const q = build('E02.ppc-events', seed);
      const owner = PPC_EVENTS.find((c) => c.scenes.includes(q.prompt.text.split('\n\n')[0] ?? ''));
      expect([owner?.name, owner?.confused]).toEqual([answerText(q), keyText(q)]);
      const s = build('E02.capitalist-or-socialist', seed);
      const side = s.prompt.text.endsWith('capitalist economy?') ? CAPITALIST : SOCIALIST;
      expect(s.options.filter((o) => SYSTEM_FEATURES.find((f) => f.text === o.text)?.side === side).map((o) => o.id)).toEqual([s.answer]);
    }
    expect(PPC_TERMS).toHaveLength(6);
    for (const i of STOCK_ITEMS) if (/week|month|during the year|2025-26/.test(i.text)) expect(i.in, i.text).toBe(false);
    for (const s of INVEST_SCENES) if (/another shareholder|swap/.test(s.text)) expect(s.is, s.text).toBe('none');
    expect(FACTOR_SCENES.find((s) => s.text.includes('salaried manager'))?.is).toBe('labour');
  });
});
