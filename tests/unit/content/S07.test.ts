import { describe, expect, it } from 'vitest';
import { pack } from '@/content/S/S07.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/S/S07';
import { CHAIN, HALVES, PRIMARY_ITEMS, STRENGTHS, SUPPORT_ITEMS, VRIO_ITEMS, WIN_ITEMS } from '@/generators/S/S07.chain';
import { BARRIER_ITEMS, CAUSE_ITEMS, ENTRY, FORCE_ITEMS, FRAMEWORK, POWER, RIVALRY, SUBSTITUTES, TALKS, TIE_ITEMS } from '@/generators/S/S07.forces';
import { build, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';
import { bankSuite } from './S01.kit';
import { sortedSuite } from './S06.kit';

const only = (xs: string[]) => (xs.length === 1 ? xs[0]! : `none of ${xs.length}`);
const wrong = (q: McqQuestion, re: RegExp) => q.options.find((o) => o.id === q.errors.find((e) => re.test(e.mistake))!.value)!.text;
const rowsOf = (q: McqQuestion) => q.prompt.tables![0]!.rows;

describe('S07 five forces and the value chain: templates', () => {
  templateSuite(templates, {
    atLeast: 20,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'],
    figures: {
      'S07.most-attractive-industry': (q) => {
        const score = (r: string[]) => r.slice(1, 6).reduce((a, x) => a + { Weak: 1, Medium: 2, Strong: 3 }[x as 'Weak'], 0);
        const least = Math.min(...rowsOf(q).map(score));
        return only(rowsOf(q).filter((r) => score(r) === least).map((r) => r[0]!));
      },
      'S07.strongest-customer': (q) => only(rowsOf(q).filter((r) => Number(r[1]!.replace('%', '')) >= 20 && r[2] === 'Low' && r[3] === 'Yes').map((r) => r[0]!)),
      'S07.where-the-chain-lags': (q) => {
        const gap = (r: string[]) => Number(r[1]!.replace(/\D/g, '')) - Number(r[2]!.replace(/\D/g, ''));
        const most = Math.max(...rowsOf(q).map(gap));
        return only(rowsOf(q).filter((r) => gap(r) === most).map((r) => r[0]!));
      },
    },
  });
  intermediateChecks(templates, pack);
  bankSuite(templates, { facts: { FRAMEWORK, ENTRY, RIVALRY, POWER, SUBSTITUTES, CHAIN, STRENGTHS }, scenes: { TALKS } });
  sortedSuite({
    FORCE_ITEMS: { items: FORCE_ITEMS, names: { entry: /entrant|entry/i, rival: /rival/i, buyer: /buyer/i, supplier: /supplier/i, subst: /substitut/i } },
    BARRIER_ITEMS: { items: BARRIER_ITEMS, names: { scale: /scale/i, brand: /brand|loyal/i, cost: /absolute|cost advantage/i, switch: /switch/i, state: /government|regulat/i } },
    CAUSE_ITEMS: { items: CAUSE_ITEMS, names: { structure: /structure/i, demand: /demand/i, fixed: /fixed cost/i, exit: /exit/i } },
    TIE_ITEMS: { items: TIE_ITEMS, names: { subst: /substitut/i, compl: /complement/i, rival: /rival/i, input: /input/i } },
    PRIMARY_ITEMS: { items: PRIMARY_ITEMS, names: { inbound: /inbound|logistic/i, ops: /operation/i, outbound: /outbound|logistic/i, market: /marketing|\bsales\b/i, service: /service/i } },
    SUPPORT_ITEMS: { items: SUPPORT_ITEMS, names: { buy: /procure/i, tech: /technolog/i, staff: /human|staff/i, infra: /infrastructure/i } },
    HALVES: { items: HALVES, names: { primary: /primary/i, support: /support/i } },
    WIN_ITEMS: { items: WIN_ITEMS, names: { cost: /cost leader/i, special: /differentiat|special/i, narrow: /focus|narrow/i, none: /stuck|middle/i } },
    VRIO_ITEMS: { items: VRIO_ITEMS, names: { V: /value/i, R: /\brare/i, I: /imitat/i, O: /organis/i } },
  });

  it('no pressure of buyers rests on a price fight among sellers of equal goods, and no substitute is the same thing in another material', () => {
    for (const i of FORCE_ITEMS.filter((x) => x.is === 'buyer')) expect(i.text).not.toMatch(/lowest bid|equally well/);
    for (const i of TIE_ITEMS.filter((x) => x.is === 'subst')) {
      const [, trade, other] = /Trade: (.+?)\. The other product: (.+)\./.exec(i.text)!;
      expect(other, i.text).not.toContain(trade!.split(' ').at(-1)!);
    }
  });

  it('ways to win: a narrow group is named as the only one served, and every other firm is said to serve the whole market', () => {
    for (const i of WIN_ITEMS) {
      const only = /\bonly\b|nobody else|a single|nowhere else/.test(i.text);
      const wide = /all over the country|every|anyone|all homes|all ages|all kinds|all parts|students, families and tourists/.test(i.text);
      expect(only, i.text).toBe(i.is === 'narrow');
      if (i.is !== 'narrow') expect(wide, i.text).toBe(true);
    }
    expect(WIN_ITEMS.length).toBeGreaterThanOrEqual(12);
  });

  it('industries: the wrong options are the most points, the fastest growth and the weakest rivalry', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const q = build<McqQuestion>(templates, 'S07.most-attractive-industry', seed);
      const rows = rowsOf(q);
      const fastest = Math.max(...rows.map((r) => Number.parseInt(r[6]!, 10)));
      expect(wrong(q, /grows fastest/)).toBe(only(rows.filter((r) => Number.parseInt(r[6]!, 10) === fastest).map((r) => r[0]!)));
      expect(wrong(q, /rivalry alone/)).toBe(only(rows.filter((r) => r[2] === 'Weak').map((r) => r[0]!)));
    }
  });

  it('cost gap: the wrong options are the dearest step, the largest gap in per cent and the step where the firm leads', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const q = build<McqQuestion>(templates, 'S07.where-the-chain-lags', seed);
      const rows = rowsOf(q).map((r) => ({ name: r[0]!, a: Number(r[1]!.replace(/\D/g, '')), b: Number(r[2]!.replace(/\D/g, '')) }));
      const top = (f: (r: (typeof rows)[number]) => number) => rows.reduce((x, y) => (f(y) > f(x) ? y : x)).name;
      expect(wrong(q, /highest cost/)).toBe(top((r) => r.a));
      expect(wrong(q, /in per cent/)).toBe(top((r) => r.a / r.b));
      expect(wrong(q, /without its direction/)).toBe(top((r) => Math.abs(r.a - r.b)));
    }
  });

  it('customers: the usual mistake is the largest share', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const q = build<McqQuestion>(templates, 'S07.strongest-customer', seed);
      expect(wrong(q, /largest share/)).toBe(rowsOf(q).reduce((x, y) => (Number.parseInt(y[1]!, 10) > Number.parseInt(x[1]!, 10) ? y : x))[0]);
    }
  });
});
