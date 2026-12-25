import { describe, expect, it } from 'vitest';
import { pack } from '@/content/R/R19.pack';
import type { McqQuestion } from '@/content/types';
import { roundTo } from '@/engine/math/round';
import { templates } from '@/generators/R/R19';
import { answerOf, build, cap, n, pc, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const round = (x: number) => roundTo(x, 0);
const inr = (x: number) => `₹ ${Math.round(Math.abs(x)).toLocaleString('en-IN')}`;
const cash = (x: number) => `The firm ${x > 0 ? 'gets' : 'pays'} ${inr(x)}`;
const rowsOf = (q: McqQuestion) => q.prompt.tables![0]!.rows;
const quote = (q: McqQuestion, i: number) => { const r = rowsOf(q)[i]!; expect(n(r[1])).toBeLessThan(n(r[2])); return { bid: n(r[1]), ask: n(r[2]) }; };
const NAMES = ['no', 'one', 'two', 'three', 'four', 'five', 'six'];
const word = (q: McqQuestion, re: RegExp) => NAMES.indexOf(re.exec(q.prompt.text)![1]!.toLowerCase());
const sum = (q: McqQuestion) => cap(q, /(?:sold|bought) (?:US \$|A \$|S \$|€|£|CHF) ([\d,]*\d)/);
const rate = (q: McqQuestion) => cap(q, /its bank at ₹ ([\d.]+\d) per/);
const sold = (q: McqQuestion) => / sold /.test(q.prompt.text);
/** The books of the firm: foreign money and rupees after some deals with the bank. `+` buys foreign money. */
const books = (...deals: [number, number][]) => { const fc = deals.reduce((a, [x]) => a + x, 0); expect(Math.abs(fc)).toBeLessThan(1e-6); return deals.reduce((a, [x, r]) => a - x * r, 0); };
const first = (q: McqQuestion): [number, number] => [sold(q) ? -sum(q) : sum(q), rate(q)];
/** The opposite deal for `part` of the contract at the bank's rates `r`. */
const back = (q: McqQuestion, r: { bid: number; ask: number }, part = sum(q)): [number, number] => (sold(q) ? [part, r.ask] : [-part, r.bid]);

/** Follows the bank through an early delivery: what it pays and gets today and on the due date. */
function early(q: McqQuestion) {
  const [s, f] = [quote(q, 0), quote(q, 1)];
  const m = word(q, /(\w+) months? before the due date/);
  const [N, k] = [sum(q), rate(q)];
  // Dollars balance on both days once the bank has made its swap; its old cover in the market is left out on both sides.
  const swap = sold(q) ? N * (s.bid - f.ask) : N * (f.bid - s.ask);
  const today = sold(q) ? N * s.bid - N * k : N * k - N * s.ask;
  return { m, N, k, swap, today };
}

describe('R19 Forward contracts: templates', () => {
  templateSuite(templates, {
    atLeast: 24,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'],
    figures: {
      'R19.rate-for-a-period-of-choice': (q) => {
        const days = [quote(q, 1), quote(q, 2)];
        const buys = /have to pay/.test(q.prompt.text);
        const x = buys ? Math.max(...days.map((d) => d.ask)) : Math.min(...days.map((d) => d.bid));
        // On no day of the period would the bank have quoted a rate that is worse for the firm.
        for (const d of days) expect(buys ? d.ask <= x : d.bid >= x).toBe(true);
        return x;
      },
      'R19.contract-fulfilled-on-the-due-date': (q) => round(sum(q) * rate(q)),
      'R19.rate-for-this-request': (q) => {
        const text = q.prompt.text;
        const row = /new contract made/.test(text) ? 2 : /falls due in two months/.test(text) ? 1 : 0;
        // A step that closes the contract goes against it; a new contract goes with it.
        const firmBuys = row === 2 ? !sold(q) : sold(q);
        return firmBuys ? quote(q, row).ask : quote(q, row).bid;
      },
      'R19.cancelled-on-the-due-date': (q) => cash(round(books(first(q), back(q, quote(q, 0))))),
      'R19.cancelled-before-the-due-date': (q) => {
        const left = word(q, /So (\w+) months?/);
        expect(rowsOf(q)[1]![0]).toMatch(new RegExp(`^${left} month`));
        expect(word(q, /^(\w+) months? ago/) + left).toBe(word(q, /delivery (\w+) months later/));
        return cash(round(books(first(q), back(q, quote(q, 1)))));
      },
      'R19.contract-used-in-part': (q) => {
        const used = cap(q, /(?:pays only|the bill is) (?:US \$|A \$|S \$|€|£|CHF) ([\d,]*\d)/);
        const all = first(q);
        // The part that is used brings or takes the foreign money itself, at no rate.
        return Math.abs(round(books(all, back(q, quote(q, 0), sum(q) - used), [sold(q) ? used : -used, 0])));
      },
      'R19.overdue-contract-closed-by-the-bank': (q) => {
        const x = books(first(q), back(q, quote(q, 1)));
        return round((x < 0 ? -x : 0) + sum(q) * cap(q, /cost it ₹ ([\d.]+\d) per/));
      },
      'R19.what-silence-has-cost': (q) => {
        const [x, y] = [books(first(q), back(q, quote(q, 0))), books(first(q), back(q, quote(q, 1)))];
        expect(x).toBeGreaterThan(0);
        return round(x - (Math.min(0, y) - sum(q) * cap(q, /cost it ₹ ([\d.]+\d) per/)));
      },
      'R19.money-after-the-contract-was-closed': (q) => {
        const x = books(first(q), back(q, quote(q, 0)));
        const charge = (x < 0 ? -x : 0) + sum(q) * cap(q, /cost it ₹ ([\d.]+\d) per/);
        const late = sold(q) ? sum(q) * quote(q, 1).bid : -sum(q) * quote(q, 1).ask;
        return Math.abs(round(late - charge));
      },
      'R19.new-rate-after-an-extension': (q) => {
        expect(rowsOf(q)[1]![0]).toMatch(new RegExp(`^${word(q, /extension by (\w+) month/)} month`));
        return sold(q) ? quote(q, 1).bid : quote(q, 1).ask;
      },
      'R19.cash-on-the-day-of-an-extension': (q) => cash(round(books(first(q), back(q, quote(q, 0))))),
      'R19.rupees-of-both-days-after-an-extension': (q) => {
        const f = quote(q, 1);
        const next: [number, number] = sold(q) ? [-sum(q), f.bid] : [sum(q), f.ask];
        return Math.abs(round(books(first(q), back(q, quote(q, 0)), next, [sold(q) ? sum(q) : -sum(q), 0])));
      },
      'R19.swap-behind-early-delivery': (q) => { const { swap } = early(q); return `The firm is ${swap < 0 ? 'charged' : 'paid'} ${inr(round(swap))}`; },
      'R19.rupees-after-early-delivery': (q) => {
        const x = early(q);
        const toFirm = x.swap + (x.today * pc(q)[0]! * x.m) / 1200;
        return round(x.N * x.k + (sold(q) ? toFirm : -toFirm));
      },
      'R19.outlay-or-inflow': (q) => { const x = early(q); const u = Math.abs(x.today / x.N); return `The bank ${x.today < 0 ? 'lays out' : 'has'} ₹ ${(Math.round(u * 1e4) / 1e4).toFixed(4)} per unit ${x.today < 0 ? '' : 'in hand '}until the due date`; },
      'R19.interest-on-the-outlay': (q) => { const x = early(q); const i = round((x.today * pc(q)[0]! * x.m) / 1200); return `The firm ${i > 0 ? 'gets' : 'pays'} interest of ${inr(i)}`; },
      'R19.deliver-early-or-wait': (q) => {
        const x = early(q);
        expect(x.swap).toBeLessThan(0);
        const now = round(x.N * x.k + x.swap);
        const gap = now + round((now * pc(q)[0]! * x.m) / 1200) - round(x.N * x.k);
        return `${gap > 0 ? 'Deliver today' : 'Wait until the due date'}: ${inr(gap)} better`;
      },
    },
  });
  intermediateChecks(templates, pack);

  it('each extension is named as the rollover that the rules allow, and says that the deal is agreed where cash is settled', () => {
    for (const id of ['R19.new-rate-after-an-extension', 'R19.cash-on-the-day-of-an-extension', 'R19.rupees-of-both-days-after-an-extension']) {
      for (let seed = 1; seed <= 40; seed++) {
        const said = build<McqQuestion>(templates, id, seed).conventions.join(' ');
        expect(said).toContain('rollover on the due date that the rules allow');
        if (!id.includes('new-rate')) expect(said).toContain('a gain as well as a loss is settled today');
      }
    }
  });

  it('verdicts go both ways', () => {
    const kinds: Record<string, (q: McqQuestion) => string> = {
      'R19.cancelled-on-the-due-date': (q) => answerOf(q).slice(0, 13),
      'R19.cancelled-before-the-due-date': (q) => answerOf(q).slice(0, 13),
      'R19.cash-on-the-day-of-an-extension': (q) => answerOf(q).slice(0, 13),
      'R19.swap-behind-early-delivery': (q) => answerOf(q).slice(0, 14),
      'R19.outlay-or-inflow': (q) => answerOf(q).slice(0, 12),
      'R19.interest-on-the-outlay': (q) => answerOf(q).slice(0, 13),
      'R19.deliver-early-or-wait': (q) => answerOf(q).slice(0, 4),
      'R19.rate-for-a-period-of-choice': (q) => String(rowsOf(q)[1]!.includes(answerOf(q).replace(/₹ ([\d.]+) per.*/, '$1'))),
      'R19.overdue-contract-closed-by-the-bank': (q) => String(q.working[0]!.text.includes('keeps back')),
      'R19.rupees-after-early-delivery': (q) => String(sold(q)),
      'R19.money-after-the-contract-was-closed': (q) => String(q.working[0]!.text.includes('keeps back')),
      'R19.contract-used-in-part': (q) => String(q.working[1]!.text.includes('a gain')),
    };
    for (const [id, of] of Object.entries(kinds)) {
      const seen = Array.from({ length: 240 }, (_, i) => of(build<McqQuestion>(templates, id, i + 1)));
      const counts = [...new Set(seen)].map((v) => seen.filter((x) => x === v).length);
      expect(counts.length, id).toBe(2);
      expect(Math.min(...counts), `${id} ${counts.join(' ')}`).toBeGreaterThan(50);
    }
  });
});
