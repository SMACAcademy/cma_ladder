/**
 * Examiner's probe for A05. Every answer is reworked from the printed question alone, on seeds beyond
 * the report (seeds 4 to 500), and each branch a generator can take is counted, so a branch that never
 * fires fails. The house rules are also checked: every wrong entry balances, every account in a slip
 * is offered, multiple-choice options are distinct, the cash column never runs short, and the format
 * marking cannot accept a wrong side.
 */
import { describe, expect, it } from 'vitest';
import type { EntryLine, EntryQuestion, FormatQuestion, McqQuestion, NumericQuestion, Question, TfQuestion } from '@/content/types';
import { buildQuestion, type Template } from '@/generators/api';
import { own, templates } from '@/generators/A/A05';
import { mark } from '@/play/marking';

const SEEDS = Array.from({ length: 497 }, (_, i) => i + 4);

function byId(id: string): Template {
  const t = [...own, ...templates].find((x) => x.id === id);
  if (!t) throw new Error(`no template ${id}`);
  return t;
}
const build = <Q extends Question>(id: string, seed: number) => buildQuestion(byId(id), seed).question as Q;
const money = (s: string | undefined) => Number((/[\d,]+/.exec((s ?? '').replace(/₹ /, ''))?.[0] ?? '').replace(/,/g, ''));
const rows = (q: Question) => q.prompt.tables?.[0]?.rows ?? [];
const pctIn = (t: string, re: RegExp) => Number(re.exec(t)?.[1]);
const total = (ls: EntryLine[], side: 'dr' | 'cr') => ls.filter((l) => l.side === side).reduce((s, l) => s + l.amount, 0);
const answerText = (q: McqQuestion) => q.options.find((o) => o.id === q.answer)?.text;

function netOf(r: string[]): number {
  const rate = r[3] === 'Nil' ? 0 : pctIn(r[3] ?? '', /(\d+)%/);
  return (money(r[2]) * (100 - rate)) / 100;
}

describe('A05 house rules over every template', () => {
  it('every concept has at least two templates', () => {
    const perConcept = new Map<string, number>();
    for (const t of templates) perConcept.set(t.conceptId, (perConcept.get(t.conceptId) ?? 0) + 1);
    for (const n of perConcept.values()) expect(n).toBeGreaterThanOrEqual(2);
  });

  it('every wrong entry balances and names only offered accounts; MCQ options are four and distinct', () => {
    for (const t of templates) {
      for (const seed of SEEDS) {
        const q = buildQuestion(t, seed).question;
        const items: Question[] = q.kind === 'set' ? q.items : [q];
        for (const item of items) {
          if (item.kind === 'entry') {
            expect(total(item.answer, 'dr'), item.id).toBe(total(item.answer, 'cr'));
            for (const l of item.answer) expect(item.accounts, item.id).toContain(l.account);
            for (const e of item.errors) {
              expect(total(e.value, 'dr'), `${item.id} ${e.mistake}`).toBe(total(e.value, 'cr'));
              for (const l of e.value) expect(item.accounts, `${item.id} ${e.mistake}`).toContain(l.account);
            }
          }
          if (item.kind === 'mcq') {
            expect(new Set(item.options.map((o) => o.text)).size, item.id).toBe(4);
            expect(item.errors, item.id).toHaveLength(3);
            expect(item.errors.some((e) => e.key === true), item.id).toBe(true);
          }
          if (item.kind === 'numeric' && item.errors.length > 0) {
            const vals = item.errors.map((e) => e.value);
            expect(new Set(vals).size, item.id).toBe(vals.length);
            expect(vals, item.id).not.toContain(item.answer);
          }
        }
      }
    }
  });

  it('every response equal to the answer marks full', () => {
    for (const t of templates.filter((x) => x.kind === 'format')) {
      for (const seed of SEEDS) {
        const q = buildQuestion(t, seed).question as FormatQuestion;
        const r = mark(q, { kind: 'format', rows: q.answer.map((a) => ({ label: a.label, cells: a.cells })) });
        expect(r.correct, q.id).toBe(true);
      }
    }
  });
});

describe('A05 subsidiary books reworked from the print', () => {
  it('reaches every which-book scene and journal-proper item', () => {
    const books = new Set<string>();
    for (const seed of SEEDS) books.add(answerText(build<McqQuestion>('A05.mcq-which-book', seed)) ?? '');
    expect(books).toEqual(new Set(['Purchases Book', 'Sales Book', 'Sales Returns Book', 'Purchases Returns Book', 'Bills Receivable Book', 'Bills Payable Book', 'Cash Book', 'Journal proper']));
    const items = new Set<string>();
    for (const seed of SEEDS) {
      const a = answerText(build<McqQuestion>('A05.mcq-journal-proper', seed)) ?? '';
      items.add(a.replace(/from .*| .*insolvent/, '').slice(0, 12));
    }
    expect(items.size).toBeGreaterThanOrEqual(6);
  });

  it('posts each book total and each discount total to the right side', () => {
    const want: [RegExp, string][] = [
      [/the Purchases Book/, 'Debit Purchases A/c'],
      [/the Sales Book/, 'Credit Sales A/c'],
      [/the Sales Returns Book/, 'Debit Sales Returns A/c'],
      [/the Purchases Returns Book/, 'Credit Purchases Returns A/c'],
    ];
    const seen = new Set<string>();
    for (const seed of SEEDS) {
      const q = build<McqQuestion>('A05.mcq-post-book-total', seed);
      const hit = want.find(([re]) => re.test(q.prompt.text));
      expect(answerText(q)).toBe(hit?.[1]);
      seen.add(hit?.[1] ?? '');
      for (const o of q.options) expect(o.text).toMatch(/^(Debit|Credit) (Sales|Purchases)( Returns)? A\/c$/);
      const d = build<McqQuestion>('A05.mcq-post-discount-total', seed);
      expect(answerText(d)).toBe(/debit side/.test(d.prompt.text) ? 'Debit Discount Allowed A/c' : 'Credit Discount Received A/c');
    }
    expect(seen.size).toBe(4);
  });

  it('purchases-book-net takes trade discount off both items', () => {
    for (const seed of SEEDS) {
      const p = build<NumericQuestion>('A05.purchases-book-net', seed);
      const m = /(\d+) .*? at ₹ ([\d,]+) each and (\d+) .*? at ₹ ([\d,]+) each/.exec(p.prompt.text) as RegExpExecArray;
      const gross = Number(m[1]) * money(m[2]) + Number(m[3]) * money(m[4]);
      expect(p.answer).toBe((gross * (100 - pctIn(p.prompt.text, /less (\d+)%/))) / 100);
    }
  });

  it('sales and returns totals leave out cash and assets', () => {
    for (const seed of SEEDS) {
      const s = build<NumericQuestion>('A05.sales-book-total', seed);
      const keep = rows(s).filter((r) => /on credit to/.test(r[1] ?? '') && !/printer/.test(r[1] ?? ''));
      expect(s.answer).toBe(keep.reduce((a, r) => a + netOf(r), 0));
      const q = build<NumericQuestion>('A05.returns-book-total', seed);
      const back = rows(q).filter((r) => /bought on credit/.test(r[1] ?? '') && !/photocopier/.test(r[1] ?? ''));
      expect(back).toHaveLength(2);
      expect(q.answer).toBe(back.reduce((a, r) => a + netOf(r), 0));
      const f = build<FormatQuestion>('A05.format-purchases-book', seed);
      const buy = rows(f).filter((r) => /^Bought (?!a photocopier).* on credit/.test(r[1] ?? ''));
      expect(f.answer.find((r) => r.label === 'Total')?.cells[2]).toBe(buy.reduce((a, r) => a + netOf(r), 0));
    }
  });

  it('entry-post-returns takes both directions', () => {
    let inward = 0;
    let outward = 0;
    for (const seed of SEEDS) {
      const q = build<EntryQuestion>('A05.entry-post-returns', seed);
      if (/Sales Returns Book/.test(q.prompt.text)) {
        inward += 1;
        expect(q.answer.find((l) => l.side === 'dr')?.account).toBe('Sales Returns A/c');
      } else {
        outward += 1;
        expect(q.answer.find((l) => l.side === 'cr')?.account).toBe('Purchases Returns A/c');
      }
    }
    expect(inward).toBeGreaterThan(50);
    expect(outward).toBeGreaterThan(50);
  });

  it('entry-opening: assets less liabilities', () => {
    for (const seed of SEEDS) {
      const q = build<EntryQuestion>('A05.entry-opening', seed);
      const t = rows(q).map((r) => money(r[1]));
      const cap = (t[0] ?? 0) + (t[1] ?? 0) + (t[2] ?? 0) + (t[3] ?? 0) + (t[4] ?? 0) - (t[5] ?? 0) - (t[6] ?? 0);
      expect(q.answer.find((l) => l.account === 'Capital A/c')?.amount).toBe(cap);
      expect(q.accounts).toEqual(expect.arrayContaining(['Sundry Creditors A/c', 'Sundry Debtors A/c', 'Stock A/c']));
    }
  });
});

describe('A05 cash book reworked from the print', () => {
  const simpleMove = (t: string, n: number) => (/^Cash in hand|^Received cash|^Cash sales/.test(t) ? n : /^Paid|^Bought/.test(t) ? -n : 0);

  it('the simple Cash Book balances and cash never runs short', () => {
    for (const seed of SEEDS) {
      for (const id of ['A05.simple-cash-balance', 'A05.format-simple-cash-book']) {
        const q = build<NumericQuestion | FormatQuestion>(id, seed);
        let run = 0;
        for (const r of rows(q)) {
          run += simpleMove(r[1] ?? '', money(r[2]));
          expect(run, q.id).toBeGreaterThan(0);
        }
        const close = q.kind === 'numeric' ? q.answer : q.answer.find((r) => r.label === 'By Balance c/d')?.cells[1];
        expect(close).toBe(run);
      }
    }
  });

  it('the bank column, with no overdraft at any date', () => {
    for (const seed of SEEDS) {
      const q = build<NumericQuestion>('A05.bank-column-balance', seed);
      let bal = 0;
      for (const r of rows(q)) {
        const t = r[1] ?? '';
        bal += /^Balance at|^Received|^Deposited|^Sales paid/.test(t) ? money(r[2]) : -money(r[2]);
        expect(bal, q.id).toBeGreaterThan(0);
      }
      expect(q.answer).toBe(bal);
    }
  });

  it('every contra scene and closing overdraft option', () => {
    const scenes = new Set<string>();
    for (const seed of SEEDS) {
      const q = build<McqQuestion>('A05.mcq-contra-entry', seed);
      const want = /personal use/.test(q.prompt.text)
        ? 'Bank column on the credit side only, against Drawings A/c'
        : /deposited/.test(q.prompt.text)
          ? 'Bank column on the debit side and cash column on the credit side, marked C'
          : 'Cash column on the debit side and bank column on the credit side, marked C';
      scenes.add(want);
      expect(answerText(q)).toBe(want);

      const o = build<McqQuestion>('A05.mcq-closing-overdraft', seed);
      const [od, dep, rec, pay] = rows(o).map((r) => money(r[1])) as [number, number, number, number];
      const close = od + pay - dep - rec;
      expect(close).toBeGreaterThan(0);
      expect(answerText(o)).toContain(`To Balance c/d on the debit side`);
      expect(money(/₹ [\d,]+/.exec(answerText(o) ?? '')?.[0])).toBe(close);
      // No other option may reach the same closing position by the same wording.
      expect(o.options.filter((x) => x.text.includes('To Balance c/d') && money(/₹ [\d,]+/.exec(x.text)?.[0]) === close)).toHaveLength(1);
    }
    expect(scenes.size).toBe(3);
  });

  it('discount settlement, both directions', () => {
    let customer = 0;
    let supplier = 0;
    for (const seed of SEEDS) {
      const e = build<EntryQuestion>('A05.entry-settle-with-discount', seed);
      const due = money(/₹ [\d,]+/.exec(e.prompt.text)?.[0]);
      const y = (due * pctIn(e.prompt.text, /a (\d+)% cash/)) / 100;
      if (/in cash/.test(e.prompt.text)) {
        customer += 1;
        expect(e.answer.find((l) => l.account === 'Discount Allowed A/c')).toEqual({ account: 'Discount Allowed A/c', side: 'dr', amount: y });
      } else {
        supplier += 1;
        expect(e.answer.find((l) => l.account === 'Discount Received A/c')).toEqual({ account: 'Discount Received A/c', side: 'cr', amount: y });
      }
    }
    expect(customer).toBeGreaterThan(50);
    expect(supplier).toBeGreaterThan(50);
  });
});

describe('A05 petty cash reworked from the print', () => {
  it('reimbursement, format and analysis', () => {
    for (const seed of SEEDS) {
      const r = build<NumericQuestion>('A05.petty-reimbursement', seed);
      expect(r.answer).toBe(rows(r).reduce((a, x) => a + money(x[2]), 0));

      const f = build<FormatQuestion>('A05.format-petty-cash-book', seed);
      const spent = rows(f).reduce((a, x) => a + money(x[2]), 0);
      const imprest = money(/₹ [\d,]+/.exec(f.prompt.text)?.[0]);
      expect(f.answer.filter((x) => x.label === 'To Cash A/c').map((x) => x.cells[0])).toEqual([imprest, spent]);
      expect(f.answer.find((x) => x.label === 'By Balance c/d')?.cells[1]).toBe(imprest - spent);

      const e = build<EntryQuestion>('A05.entry-petty-analysis', seed);
      expect(e.answer.find((l) => l.account === 'Petty Cash A/c')).toEqual({ account: 'Petty Cash A/c', side: 'cr', amount: rows(e).reduce((a, x) => a + money(x[1]), 0) });
    }
  });
});

describe('A05 true or false statements', () => {
  it('reaches every statement of every template, both verdicts', () => {
    const want: Record<string, number> = { 'A05.tf-subsidiary-books': 9, 'A05.tf-returns-and-bills': 8, 'A05.tf-cash-book': 7, 'A05.tf-cheques': 9, 'A05.tf-petty-cash': 7, 'A05.tf-bank-book': 6 };
    for (const [id, n] of Object.entries(want)) {
      const seen = new Map<string, boolean>();
      for (let seed = 1; seed <= 1500; seed += 1) {
        const q = build<TfQuestion>(id, seed);
        const text = q.prompt.text.split('\n\n')[1] ?? '';
        seen.set(text.replace(/of [A-Z][a-z]+ [A-Z][a-z ]+|[A-Z][a-z]+ [A-Z][a-z]+( [A-Z][a-z]+)?/g, '#'), q.answer);
      }
      expect(seen.size, id).toBeGreaterThanOrEqual(n);
      expect(new Set(seen.values()).size, id).toBe(2);
    }
  });
});
