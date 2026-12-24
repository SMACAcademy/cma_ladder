import { describe, expect, it } from 'vitest';
import { pack } from '@/content/A/A65.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/A/A65';
import { at, build, cap, pc, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

/** The numbers of shares in the text, in order. */
const no = (q: McqQuestion) => [...q.prompt.text.matchAll(/([\d,]+) (?:fully called )?(?:equity )?shares/g)].map((m) => Number(m[1]!.replace(/,/g, '')));
const APP = 'On application';
const ALLOT = 'On allotment, premium included';
const CALL = 'On first and final call';
const MONTHS = ['May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const months = (q: McqQuestion) => [...q.prompt.text.matchAll(/1 (\w+) 2026/g)].map((m) => MONTHS.indexOf(m[1]!));

describe('A65 issue of shares: templates', () => {
  templateSuite(templates, {
    atLeast: 24,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'A65.shares-issued-for-an-asset': (q) => {
        const [cost, face] = rs(q) as [number, number];
        return (cost * 100) / (face * (100 + pc(q)[0]!));
      },
      'A65.premium-in-shares-issued-to-a-seller': (q) => {
        const [assets, creditors, cash, face, issue] = rs(q) as [number, number, number, number, number];
        const shares = (assets - creditors - cash) / issue;
        return shares * issue - shares * face;
      },
      'A65.shares-applied-for': (q) => {
        const [offered, all, refused, got] = no(q) as [number, number, number, number];
        return got / (offered / (all - refused));
      },
      'A65.cash-on-allotment': (q) => {
        const [offered, all, refused] = no(q) as [number, number, number];
        // Everything due up to allotment, less what came with the applications that were kept.
        return offered * (at(q, APP) + at(q, ALLOT)) - (all - refused) * at(q, APP);
      },
      'A65.cash-on-allotment-when-one-holder-fails': (q) => {
        const [offered, kept, hers] = no(q) as [number, number, number];
        const each = at(q, APP) + at(q, ALLOT) - (kept / offered) * at(q, APP);
        return Math.round((offered - hers) * each);
      },
      'A65.refund-with-several-groups': (q) => {
        const [applied, allotted] = [at(q, 'Third'), at(q, 'Third', 2)];
        const perShare = at(q, APP) + at(q, ALLOT) + (q.conventions[0]!.includes('and for the call') ? at(q, CALL) : 0);
        return applied * at(q, APP) - allotted * perShare;
      },
      'A65.interest-on-a-late-call': (q) => {
        const [from, to] = months(q) as [number, number];
        const rate = pc(q)[0] ?? 10;
        return ((no(q)[0]! * rs(q)[0]! * rate) / 100 / 12) * (to - from);
      },
      'A65.interest-on-calls-paid-early': (q) => {
        const paid = months(q)[0]!;
        const due = (l: string) => MONTHS.indexOf(/1 (\w+) 2026/.exec(q.prompt.tables![0]!.rows.find((r) => r[0] === l)![2]!)![1]!);
        const part = (l: string) => no(q)[0]! * at(q, l) * (due(l) - paid);
        return Math.round(((part('First call') + part('Second and final call')) * pc(q)[0]!) / 1200);
      },
      'A65.interest-when-excess-money-was-held': (q) => {
        const [offered, kept, hers] = no(q) as [number, number, number];
        const [a, b, c] = months(q) as [number, number, number];
        const unpaid = hers * (at(q, APP) + at(q, ALLOT)) - (hers / offered) * kept * at(q, APP);
        return Math.round(((unpaid * (c - a) + hers * at(q, CALL) * (c - b)) * pc(q)[0]!) / 1200);
      },
      'A65.sum-forfeited-at-par': (q) => no(q)[0]! * cap(q, /only ₹ (\d+) a share/),
      'A65.sum-forfeited-when-the-premium-was-paid': (q) => no(q)[0]! * (rs(q)[0]! - at(q, CALL)),
      'A65.sum-forfeited-after-a-pro-rata-allotment': (q) => {
        const [offered, all, refused, hers] = no(q) as [number, number, number, number];
        return (hers / offered) * (all - refused) * at(q, APP);
      },
      'A65.lowest-reissue-price': (q) => no(q)[0]! * (rs(q)[0]! - rs(q)[2]!),
      'A65.capital-reserve-when-a-part-is-reissued': (q) => {
        const [face, paid, price] = rs(q) as [number, number, number];
        return no(q)[1]! * paid - no(q)[1]! * (face - price);
      },
      'A65.capital-reserve-from-two-lots': (q) => {
        const [[, n1, p1], [, , p2]] = q.prompt.tables![0]!.rows as [string[], string[]];
        const x = (s: string | undefined) => Number(s!.replace(/[₹, ]/g, ''));
        const [face, price] = rs(q) as [number, number];
        const again = no(q)[0]!;
        return x(n1) * (x(p1) + price - face) + (again - x(n1)) * (x(p2) + price - face);
      },
      'A65.share-capital-in-the-balance-sheet': (q) => {
        const [issued, lost, late] = no(q) as [number, number, number];
        const [, called, paid, call] = rs(q) as [number, number, number, number];
        // Everything called on all the shares, less what never came in.
        return issued * called - lost * (called - paid) - late * call;
      },
      'A65.charges-that-the-premium-can-bear': (q) => {
        const never = /Dividend|sale of a machine|Final call/;
        const wideOnly = /Preliminary|debentures/;
        const narrow = !q.prompt.text.includes('does not belong');
        return q.prompt.tables![0]!.rows.filter((r) => !never.test(r[0]!) && !(narrow && wideOnly.test(r[0]!))).reduce((s, r) => s + Number(r[1]!.replace(/[₹, ]/g, '')), 0);
      },
    },
  });
  intermediateChecks(templates, pack);

  it('names both slips when the narrower list is used with an item that is on neither', () => {
    const x = (t: string | undefined) => Number((t ?? '').replace(/[₹, ]/g, ''));
    let seen = 0;
    for (let seed = 1; seed <= 100; seed++) {
      const q = build<McqQuestion>(templates, 'A65.charges-that-the-premium-can-bear', seed);
      const wide = q.prompt.text.includes('does not belong');
      const barred = q.prompt.tables![0]!.rows.filter((r) => /Dividend|sale of a machine|Final call/.test(r[0]!)).reduce((sum, r) => sum + x(r[1]), 0);
      const figure = (id: string) => x(q.options.find((o) => o.id === id)!.text);
      for (const e of q.errors) {
        if (e.mistake === 'Allowed an item that is on neither list.') expect(figure(e.value)).toBe(figure(q.answer) + barred);
        if (e.mistake.startsWith('Used the narrower list, and')) {
          expect(wide).toBe(true);
          seen += 1;
        }
      }
    }
    expect(seen).toBeGreaterThan(5);
  });
});
