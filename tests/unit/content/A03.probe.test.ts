/**
 * Examiner probe for A03. Every answer is recomputed here from the printed question alone, with plain
 * arithmetic, for seeds 1000 to 1300 of every template (not through the topic's own reader). Each test
 * also records which branch each seed took and fails if a branch the template can take never appears.
 */
import { describe, expect, it } from 'vitest';
import type { EntryLine, EntryQuestion, McqQuestion, NumericQuestion, Question, TfQuestion } from '@/content/types';
import { buildQuestion } from '@/generators/api';
import { visibleStrings } from '@/generators/harness';
import { own, templates } from '@/generators/A/A03';

const SEEDS = Array.from({ length: 301 }, (_, i) => 1000 + i);

const build = <Q extends Question>(id: string, seed: number): Q => {
  const t = [...own, ...templates].find((x) => x.id === id);
  if (t === undefined) throw new Error(id);
  return buildQuestion(t, seed).question as Q;
};

const amt = (s: string | undefined) => Number((s ?? '').replace(/[^\d.]/g, ''));
const money = (s: string) => [...s.matchAll(/₹ ([\d,]+)/g)].map((m) => amt(m[1]));
const answerText = (q: McqQuestion) => q.options.find((o) => o.id === q.answer)?.text ?? '';
const total = (ls: EntryLine[], side: 'dr' | 'cr') => ls.filter((l) => l.side === side).reduce((a, l) => a + l.amount, 0);
const amountOf = (ls: EntryLine[], account: string, side: 'dr' | 'cr') => ls.filter((l) => l.account === account && l.side === side).reduce((a, l) => a + l.amount, 0);

/** Reworks one transaction from its words; returns a branch name. */
function rework(text: string, a: EntryLine[]): string {
  const m = money(text);
  const [x = 0, y = 0] = m;
  expect(total(a, 'dr')).toBeCloseTo(total(a, 'cr'), 6);
  const check = (dr: string, cr: string, v: number) => { expect(amountOf(a, dr, 'dr')).toBe(v); expect(amountOf(a, cr, 'cr')).toBe(v); };
  const name = (re: RegExp) => `${re.exec(text)?.[1] ?? '?'} A/c`;
  if (/started the business/.test(text)) { check('Bank A/c', 'Capital A/c', x); return 'capital'; }
  if (/^Withdrew/.test(text)) { check('Cash A/c', 'Bank A/c', x); return 'cash-from-bank'; }
  if (/^Took a loan/.test(text)) { check('Bank A/c', `Loan from ${name(/from (.+?) by cheque/).replace(' A/c', '')} A/c`, x); return 'loan'; }
  if (/resale for ₹ [\d,]+ in cash/.test(text)) { check('Purchases A/c', 'Cash A/c', x); return 'buy-cash'; }
  if (/^Bought goods for resale on credit/.test(text)) { check('Purchases A/c', name(/from (.+?) for ₹/), x); return 'buy-credit'; }
  if (/received a cheque\.$/.test(text)) { check('Bank A/c', 'Sales A/c', x); return 'sell-cheque'; }
  if (/^Sold goods on credit to .+ for ₹/.test(text)) { check(name(/to (.+?) for ₹/), 'Sales A/c', x); return 'sell-credit'; }
  if (/^Paid (rent|salaries|wages|advertisement charges|repair charges) of/.test(text)) {
    const acct = /rent/.test(text) ? 'Rent A/c' : /salaries/.test(text) ? 'Salaries A/c' : /wages/.test(text) && !/installing/.test(text) ? 'Wages A/c' : /advertisement/.test(text) ? 'Advertisement A/c' : /repair/.test(text) ? 'Repairs A/c' : '';
    if (/ and salaries of /.test(text)) { expect(amountOf(a, 'Bank A/c', 'cr')).toBe(x + y); return 'rent-and-salaries'; }
    if (/installing/.test(text)) { check('Machinery A/c', 'Bank A/c', x); return 'erection'; }
    check(acct, /cheque/.test(text) ? 'Bank A/c' : 'Cash A/c', x);
    return 'expense';
  }
  if (/^Received (interest|commission)/.test(text)) { check(/cheque/.test(text) ? 'Bank A/c' : 'Cash A/c', /interest/.test(text) ? 'Interest Received A/c' : 'Commission Received A/c', x); return 'income'; }
  if (/a credit customer/.test(text)) { check('Bank A/c', name(/from (.+?), a credit/), x); return 'from-customer'; }
  if (/, a supplier\.$/.test(text)) { check(name(/to (.+?), a supplier/), 'Bank A/c', x); return 'to-supplier'; }
  if (/^Bought furniture/.test(text)) { check('Furniture A/c', 'Bank A/c', x); return 'furniture'; }
  if (/income tax/.test(text)) { check('Drawings A/c', 'Bank A/c', x); return 'owner-tax'; }
  if (/routine repairs/.test(text)) { check('Repairs A/c', 'Bank A/c', x); return 'repairs'; }
  if (/computer/.test(text)) { check('Office Equipment A/c', 'Bank A/c', x); return 'computer'; }
  if (/tables for resale/.test(text)) { check('Purchases A/c', 'Bank A/c', x); return 'tables'; }
  if (/Salaries for the month/.test(text)) {
    expect(amountOf(a, 'Salaries A/c', 'dr')).toBe(x); expect(amountOf(a, 'Bank A/c', 'cr')).toBe(y); expect(amountOf(a, 'Outstanding Salary A/c', 'cr')).toBe(x - y);
    return 'part-paid';
  }
  if (/in full settlement\.$/.test(text)) { expect(amountOf(a, 'Discount Allowed A/c', 'dr')).toBe(x - y); expect(amountOf(a, 'Bank A/c', 'dr')).toBe(y); return 'customer-settles'; }
  if (/in full settlement of/.test(text)) { expect(amountOf(a, 'Discount Received A/c', 'cr')).toBe(y - x); expect(amountOf(a, 'Bank A/c', 'cr')).toBe(x); return 'supplier-settled'; }
  if (/further cash discount/.test(text)) {
    const pct = Number(/less ([\d.]+)%/.exec(text)?.[1]);
    const net = x * (1 - pct / 100);
    expect(amountOf(a, 'Purchases A/c', 'dr')).toBeCloseTo(net, 6); expect(amountOf(a, 'Discount Received A/c', 'cr')).toBe(y); expect(amountOf(a, 'Bank A/c', 'cr')).toBeCloseTo(net - y, 6);
    return 'both-discounts';
  }
  if (/% trade discount\.$/.test(text)) {
    const pct = Number(/less ([\d.]+)%/.exec(text)?.[1]);
    const net = x * (1 - pct / 100);
    expect(amountOf(a, /^Bought/.test(text) ? 'Purchases A/c' : 'Sales A/c', /^Bought/.test(text) ? 'dr' : 'cr')).toBeCloseTo(net, 6);
    return /^Bought/.test(text) ? 'trade-buy' : 'trade-sell';
  }
  if (/owner took goods/.test(text)) { check('Drawings A/c', 'Purchases A/c', x); return 'goods-drawn'; }
  if (/free samples/.test(text)) { check('Advertisement A/c', 'Purchases A/c', x); return 'samples'; }
  if (/owner withdrew/.test(text)) { check('Drawings A/c', 'Cash A/c', x); return 'cash-drawn'; }
  if (/nothing can be recovered/.test(text)) { check('Bad Debts A/c', name(/^(.+?), who owed/), x); return 'debt-lost'; }
  if (/final payment/.test(text)) { expect(amountOf(a, 'Bad Debts A/c', 'dr')).toBe(x - y); expect(amountOf(a, 'Bank A/c', 'dr')).toBe(y); return 'debt-part'; }
  if (/written off last year/.test(text)) { check('Bank A/c', 'Bad Debts Recovered A/c', y); return 'recovered'; }
  throw new Error(`no branch for: ${text}`);
}

const firstLine = (t: string) => (t.split('\n')[0] ?? '').replace(/^\([a-z]\) \d+ [A-Z][a-z]+: /, '');

function coverage(id: string, want: string[]) {
  const seen = new Set<string>();
  for (const seed of SEEDS) {
    const q = build<EntryQuestion>(id, seed);
    seen.add(rework(firstLine(q.prompt.text), q.answer));
  }
  for (const w of want) expect([...seen], id).toContain(w);
}

describe('A03 probe: entries reworked from the sentence', () => {
  const cases: [string, string[]][] = [
    ['A03.entry-start-and-bank', ['capital', 'cash-from-bank', 'loan']],
    ['A03.entry-goods', ['buy-cash', 'buy-credit', 'sell-cheque', 'sell-credit']],
    ['A03.entry-expense-income', ['expense', 'income', 'from-customer', 'to-supplier']],
    ['A03.entry-which-account', ['erection', 'owner-tax', 'repairs', 'computer', 'tables', 'furniture']],
    ['A03.entry-compound', ['rent-and-salaries', 'part-paid']],
    ['A03.entry-settlement', ['customer-settles', 'supplier-settled']],
    ['A03.entry-trade-discount', ['trade-buy', 'trade-sell', 'both-discounts']],
    ['A03.entry-goods-not-sold', ['goods-drawn', 'samples', 'cash-drawn']],
    ['A03.entry-bad-debts', ['debt-lost', 'debt-part', 'recovered']],
  ];
  it.each(cases)('%s', (id, want) => coverage(id, want));
});

describe('A03 probe: wrong entries', () => {
  it('every slip balances, offers its accounts and differs from the answer', () => {
    for (const t of own) {
      for (const seed of SEEDS.slice(0, 80)) {
        const q = buildQuestion(t, seed).question;
        if (q.kind !== 'entry') continue;
        for (const e of q.errors) {
          expect(total(e.value, 'dr'), `${t.id}: ${e.mistake}`).toBeCloseTo(total(e.value, 'cr'), 6);
          for (const l of e.value) expect(q.accounts, `${t.id}: ${e.mistake}`).toContain(l.account);
        }
      }
    }
  });
});

describe('A03 probe: numbers from the printed tables', () => {
  it('numeric-t-account', () => {
    for (const seed of SEEDS) {
      const q = build<NumericQuestion>('A03.numeric-t-account', seed);
      const rows = q.prompt.tables?.[0]?.rows ?? [];
      expect(q.answer).toBe(rows.reduce((a, r) => a + amt(r[1]) - amt(r[3]), 0));
    }
  });

  it('numeric-equation-missing, all three unknowns', () => {
    const seen = new Set<number>();
    for (const seed of SEEDS) {
      const q = build<NumericQuestion>('A03.numeric-equation-missing', seed);
      const c = q.prompt.tables?.[0]?.rows[0] ?? [];
      const at = c.indexOf('?');
      seen.add(at);
      expect(q.answer).toBe(at === 0 ? amt(c[1]) + amt(c[2]) : at === 1 ? amt(c[0]) - amt(c[2]) : amt(c[0]) - amt(c[1]));
      expect(q.explanation).not.toMatch(/missing liabilities is|Capital are/);
    }
    expect(seen.size).toBe(3);
  });

  it('numeric-equation-after, both questions', () => {
    const seen = new Set<string>();
    for (const seed of SEEDS) {
      const q = build<NumericQuestion>('A03.numeric-equation-after', seed);
      const o = (q.prompt.tables?.[0]?.rows ?? []).map((r) => amt(r[1]));
      const e = (q.prompt.tables?.[1]?.rows ?? []).map((r) => amt(r[1]));
      const [cash = 0, stock = 0, , cap = 0] = o;
      const [bought = 0, sp = 0, cost = 0, rent = 0, drawn = 0, paid = 0] = e;
      expect(o[0]! + o[1]!).toBe(o[2]! + o[3]!);
      const assets = cash + sp - rent - drawn - paid + (stock + bought - cost);
      const capital = cap + sp - cost - rent - drawn;
      const want = /closing capital/.test(q.prompt.text) ? capital : assets;
      seen.add(/closing capital/.test(q.prompt.text) ? 'capital' : 'assets');
      expect(q.answer).toBe(want);
    }
    expect(seen.size).toBe(2);
  });

  it('mcq-profit-or-loss: both results, and the swapped slip is the same amount with the other word', () => {
    const seen = new Set<string>();
    for (const seed of SEEDS) {
      const q = build<McqQuestion>('A03.mcq-profit-or-loss', seed);
      const v = (q.prompt.tables?.[0]?.rows ?? []).map((r) => amt(r[1]));
      const [a0 = 0, l0 = 0, a1 = 0, l1 = 0, add = 0, draw = 0] = v;
      const result = a1 - l1 - (a0 - l0) + draw - add;
      const text = answerText(q);
      seen.add(text.slice(0, 4));
      expect(amt(text)).toBe(Math.abs(result));
      expect(text.startsWith('Profit')).toBe(result > 0);
    }
    expect(seen.size).toBe(2);
  });

  it('numeric-opening-assets', () => {
    for (const seed of SEEDS) {
      const q = build<NumericQuestion>('A03.numeric-opening-assets', seed);
      const v = (q.prompt.tables?.[0]?.rows ?? []).map((r) => amt(r[1]));
      expect(q.answer).toBe(v[0]! - v[2]! + v[3]! - v[4]! + v[5]!);
    }
  });
});

describe('A03 probe: theory and house rulings', () => {
  it('modern classification: Capital is never offered Liability as a wrong option', () => {
    let capital = 0;
    for (const seed of SEEDS) {
      const q = build<McqQuestion>('A03.mcq-classify-modern', seed);
      if (/does Capital A\/c/.test(q.prompt.text)) {
        capital++;
        expect(q.options.map((o) => o.text)).not.toContain('Liability');
      }
    }
    expect(capital).toBeGreaterThan(10);
  });

  it('Bank A/c is never classified and no rule question asks about it', () => {
    for (const seed of SEEDS) {
      for (const id of ['A03.mcq-classify-traditional', 'A03.mcq-classify-modern', 'A03.mcq-golden-rule']) {
        expect(build<McqQuestion>(id, seed).prompt.text).not.toMatch(/Bank A\/c/);
      }
    }
  });

  it('true/false pools come out both ways', () => {
    for (const id of ['A03.tf-double-entry', 'A03.tf-classification']) {
      expect(new Set(SEEDS.map((s) => build<TfQuestion>(id, s).answer)).size, id).toBe(2);
    }
  });

  it('mentions GST nowhere, and no source shows', () => {
    for (const t of templates) {
      for (const seed of SEEDS.slice(0, 40)) {
        for (const s of visibleStrings(buildQuestion(t, seed).question)) expect(s, t.id).not.toMatch(/GST|study material|the book\b|ICAI/);
      }
    }
  });

  it('the cycle and code questions take every branch', () => {
    const seen = (id: string, re: RegExp) => new Set(SEEDS.map((s) => re.exec(build<McqQuestion>(id, s).prompt.text)?.[0])).size;
    expect(seen('A03.mcq-next-step', /“.+”/)).toBe(5);
    expect(seen('A03.mcq-event-or-transaction', /an event that|a transaction to/)).toBe(2);
    expect(seen('A03.mcq-expanded-equation', /capital at the start|total of its assets/)).toBe(2);
    expect(seen('A03.mcq-code-for-account', /called .+\?/)).toBeGreaterThan(10);
  });
});
