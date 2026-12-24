import { describe, expect, it } from 'vitest';
import { pack } from '@/content/F/F13.pack';
import type { McqQuestion, Question } from '@/content/types';
import { templates } from '@/generators/F/F13';
import { answerOf, at, build, n, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const rows = (q: Question) => (q.prompt.tables?.[0]?.rows ?? []) as string[][];
const add = (q: Question, ...parts: (readonly [RegExp, number])[]) => rows(q).reduce((s, r) => s + parts.filter(([re]) => re.test(r[0]!)).reduce((x, [, sign]) => x + sign * n(r[1]!), 0), 0);
/** This year less last year, for the lines that fit. */
const change = (q: Question, re: RegExp) => rows(q).filter((r) => re.test(r[0]!)).reduce((s, r) => s + n(r[2]!) - n(r[1]!), 0);
const words = (x: number) => (x === 0 ? 'Working capital does not change' : `Working capital ${x > 0 ? 'rises' : 'falls'} by ₹ ${Math.abs(x).toLocaleString('en-IN')}`);
const basis = (q: Question) => q.conventions.join(' ');

describe('F13 fund flow statement: templates', () => {
  templateSuite(templates, {
    atLeast: 20,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      'F13.what-one-deal-does-to-funds': (q) => {
        const t = q.prompt.text;
        const [x, y] = rs(q) as [number, number];
        const [big, small] = [Math.max(x, y), Math.min(x, y)];
        if (/book value|stock worth/.test(t)) return words(small);
        if (/stood in its books/.test(t)) return words(big);
        if (/had cost/.test(t)) return words(big - small);
        return words(-small);
      },
      'F13.change-in-working-capital': (q) => words(change(q, /Stock|Debtors|Bank/) - change(q, /Creditors/)),
      'F13.funds-from-operations-simple': (q) => add(q, [/^Net|^Dep|^Good|^Loss/, 1], [/^Profit on/, -1]),
      'F13.funds-from-the-rise-in-surplus': (q) => add(q, [/this year|^Moved|^Provision|^Dep/, 1], [/last year|^Profit on/, -1]),
      'F13.funds-when-provisions-are-current': (q) => add(q, [/^Rise|^Moved|^Dep/, 1], [/^Profit on/, -1]) + (/dividend is not/.test(basis(q)) ? at(q, 'Provision for dividend made') : 0),
      'F13.working-capital-with-provisions': (q) => {
        const c = basis(q);
        const owed = c.includes('**not**') ? 0 : at(q, 'Provision for tax') + (c.includes('both') ? at(q, 'Provision for dividend') : 0);
        return at(q, 'Current assets') - at(q, 'Creditors') - owed;
      },
      'F13.tax-and-dividend-applied': (q) => {
        const [charge, interim] = [...basis(q).matchAll(/₹ ([\d,]+)/g)].map((m) => n(m[1]!)) as [number, number];
        const last = n(rows(q)[1]![1]!);
        return charge - change(q, /tax/) + last + interim;
      },
      'F13.machinery-bought-at-cost': (q) => change(q, /cost/) + rs(q)[1]!,
      'F13.depreciation-of-the-year': (q) => {
        const [d0, d1, cost, price, diff] = rs(q) as [number, number, number, number, number];
        const book = /at a loss/.test(q.prompt.text) ? price + diff : price - diff;
        return d1 - d0 + (cost - book);
      },
      'F13.rise-in-funds-from-the-statement': (q) => add(q, [/^Funds|issued for cash|^Premium|^Price/, 1], [/^Plant bought|^Debentures|^Dividend/, -1]),
      'F13.missing-long-term-loan': (q) => add(q, [/^Building|^Dividend/, 1], [/^Funds|^Price|^Fall/, -1]),
      'F13.from-funds-to-cash-from-operations': (q) => rs(q)[0]! + add(q, [/^Fall in (stock|debtors)|^Rise in creditors/, 1], [/^Rise in (stock|debtors)|^Fall in creditors/, -1]),
    },
  });
  intermediateChecks(templates, pack);

  it('both provisions are asked on each basis', () => {
    const seen = new Set<string>();
    for (let s = 1; s <= 60; s++) {
      const q = build<McqQuestion>(templates, 'F13.working-capital-with-provisions', s);
      seen.add(basis(q));
      expect(n(answerOf(q))).toBeGreaterThan(0);
    }
    expect(seen.size).toBe(3);
  });

  it('never asks for the one place of an item that has two: taken off the profit and shown as a source', () => {
    for (let s = 1; s <= 200; s++) {
      const q = build<McqQuestion>(templates, 'F13.place-of-the-item', s);
      expect(q.prompt.text).not.toMatch(/dividend received|interest received/i);
    }
  });
});
