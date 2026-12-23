import { describe, expect, it } from 'vitest';
import type { McqQuestion, TfQuestion } from '@/content/types';
import { templates } from '@/generators/C/C19';
import { answerOf, at, build, cap, has, n, pc, rs, templateSuite } from './C01.suite';

const conv = (q: McqQuestion, re: RegExp) => n(re.exec(q.conventions.join(' '))?.[1]);
/** Months a thing stood at the site in the year to 31 March 2026, counted from April as month 0. */
const APRIL_FIRST = ['April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December', 'January', 'February', 'March'];
/** The convention, written as a table of fractions. */
const fraction = (share: number) => [0, 1 / 3, 2 / 3, 2 / 3][Math.min(3, Math.floor(share * 4 + 1e-9))] as number;

describe('C19 contract costing: templates', () => {
  templateSuite(templates, {
    atLeast: 24,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'],
    figures: {
      'C19.cost-of-work-to-date': (q) => {
        const gone = has(q, 'Materials stolen from the site') ? at(q, 'Materials stolen from the site') : at(q, 'Materials returned to the store');
        const used = at(q, 'Materials sent to the site') - gone - at(q, 'Materials at the site on 31 March 2026');
        return used + at(q, 'Wages paid') + at(q, 'Wages outstanding') + at(q, 'Direct expenses') + at(q, 'Depreciation of plant used');
      },
      'C19.plant-charge-for-months': (q) => ((rs(q)[0] ?? NaN) - (rs(q)[1] ?? NaN)) * (cap(q, /for (\d+) months/) / (12 * cap(q, /last (\d+) years/))),
      'C19.plant-at-site-credit': (q) => {
        const start = APRIL_FIRST.indexOf(/on 1 (\w+) 2025/.exec(q.prompt.text)?.[1] ?? '');
        expect(start).toBeGreaterThan(0);
        const cost = rs(q)[0] ?? NaN;
        return cost - (cost * conv(q, /at (\d+)% a year/) * (12 - start)) / 1200;
      },
      'C19.plant-net-charge-after-return': (q) => {
        const [all = NaN, back = NaN] = rs(q);
        const months = APRIL_FIRST.indexOf(/store on \d+ (\w+) 2025/.exec(q.prompt.text)?.[1] ?? '') + 1;
        const rate = conv(q, /at (\d+)% a year/) / 100;
        // Cost debited, less the value returned, less the value still there.
        return all - back * (1 - (rate * months) / 12) - (all - back) * (1 - rate);
      },
      'C19.work-certified-from-cash': (q) => {
        const certified = n(answerOf(q));
        expect((certified * (pc(q)[0] ?? NaN)) / 100).toBeCloseTo(rs(q)[0] ?? NaN, 6);
        return certified;
      },
      'C19.retention-money': (q) => ((rs(q)[0] ?? NaN) * (pc(q)[0] ?? NaN) * (100 - (pc(q)[1] ?? NaN))) / 10_000,
      'C19.cost-of-work-uncertified': (q) => {
        const [done = NaN, seen = NaN] = pc(q);
        const whole = (rs(q)[1] ?? NaN) / done;
        return whole * done - whole * seen;
      },
      'C19.escalation-amount': (q) => {
        const free = cap(q, /by more than (\d+)%/);
        const share = cap(q, /goes up by (\d+)%/);
        const rise = [cap(q, /prices have risen by (\d+)%/), cap(q, /wage rates by (\d+)%/)];
        const spent = [cap(q, /₹ ([\d,]+) was spent on materials/), cap(q, /and ₹ ([\d,]+) on wages/)];
        return spent.reduce((t, s, i) => {
          const old = s / (1 + (rise[i] as number) / 100);
          return t + ((s - old - (old * free) / 100) * share) / 100;
        }, 0);
      },
      'C19.cost-plus-price': (q) => {
        const [m = NaN, w = NaN, d = NaN] = rs(q);
        const cost = m + w + d + (w * cap(q, /overheads at (\d+)%/)) / 100;
        return cost + (cost * cap(q, /profit of (\d+)%/)) / 100;
      },
      'C19.notional-profit': (q) => {
        const cost = at(q, 'Total cost charged to the contract') - at(q, 'Materials at the site, included in that cost');
        return at(q, 'Work certified') - (cost - at(q, 'Cost of work not yet certified'));
      },
      'C19.which-share-of-profit': (q) => {
        const [price = NaN, certified = NaN] = rs(q);
        if (/notional loss/.test(q.prompt.text)) return 'The whole amount is taken at once';
        const f = fraction(certified / price);
        return f === 0 ? 'Nothing is taken; all of it is held back' : `${f < 0.5 ? 'One-third' : 'Two-thirds'}, reduced for cash not received`;
      },
      'C19.profit-taken-from-notional': (q) => {
        const [price = NaN, certified = NaN, cash = NaN, profit = NaN] = rs(q);
        return profit * fraction(certified / price) * (cash / certified);
      },
      'C19.profit-taken-from-records': (q) => {
        const certified = at(q, 'Cash received') / ((pc(q)[0] ?? NaN) / 100);
        const profit = certified + at(q, 'Cost of work not yet certified') - at(q, 'Cost of work done to date');
        return (profit * fraction(certified / at(q, 'Contract price')) * (pc(q)[0] ?? NaN)) / 100;
      },
      'C19.estimated-total-profit': (q) => {
        const [price = NaN, a = NaN, b = NaN, c = NaN] = rs(q);
        return price - (a + b + c);
      },
      'C19.estimated-profit-by-work': (q) =>
        ((at(q, 'Contract price') - at(q, 'Estimated total cost of the contract')) * at(q, 'Work certified')) / at(q, 'Contract price'),
      'C19.estimated-profit-by-cost-and-cash': (q) => {
        const total = at(q, 'Cost to date') + at(q, 'Further cost to finish');
        return (at(q, 'Contract price') - total) * (at(q, 'Cost to date') / total) * (at(q, 'Cash received') / at(q, 'Work certified'));
      },
      'C19.profit-held-back': (q) => {
        const profit = rs(q)[0] ?? NaN;
        return profit - (profit * fraction((pc(q)[0] ?? NaN) / 100) * (pc(q)[1] ?? NaN)) / 100;
      },
      'C19.work-in-progress-in-balance-sheet': (q) => {
        const held = at(q, 'Notional profit') - at(q, 'Profit taken to the Costing Profit and Loss Account');
        return at(q, 'Work certified') + at(q, 'Cost of work not yet certified') - held - at(q, 'Cash received from the contractee');
      },
      'C19.profit-in-final-year': (q) => {
        // Profit of the whole contract, less what was taken last year. Notional profit last year = held back + taken.
        const [held, taken] = [at(q, 'Profit held back last year'), at(q, 'Profit taken last year')];
        const firstYear = at(q, 'Brought forward: work certified') + at(q, 'Brought forward: cost of work not certified') - held - taken;
        const whole = at(q, 'Contract price') - firstYear - at(q, 'Materials, wages and other costs of this year') - at(q, 'Depreciation of plant this year');
        return whole - taken;
      },
      'C19.standard-profit-by-stage': (q) => {
        const total = at(q, 'Cost to date') + at(q, 'Estimated further cost');
        // Revenue by stage less cost to date.
        return (at(q, 'Contract price') * at(q, 'Cost to date')) / total - at(q, 'Cost to date');
      },
      'C19.standard-expected-loss': (q) => at(q, 'Cost to date') + at(q, 'Estimated further cost') - at(q, 'Contract price'),
    },
  });

  it('the place of the right figure among the sorted options does not give it away', () => {
    for (const t of templates.filter((x) => x.kind === 'mcq')) {
      const places = [0, 0, 0, 0];
      let figures = true;
      for (let seed = 1; seed <= 200 && figures; seed++) {
        const q = build<McqQuestion>(templates, t.id, seed);
        const values = q.options.map((o) => (/^(₹ )?[\d,]+$/.test(o.text) ? n(o.text) : NaN));
        figures = values.every(Number.isFinite);
        const place = values.filter((v) => v < n(answerOf(q))).length;
        places[place] = (places[place] ?? 0) + 1;
      }
      if (figures) expect(Math.max(...places) / 200, `${t.id}: ${places.join(' ')}`).toBeLessThanOrEqual(0.7);
    }
  });

  it('is mostly multiple choice, and true/false questions give both verdicts', () => {
    expect(templates.filter((t) => t.kind === 'mcq').length / templates.length).toBeGreaterThanOrEqual(0.9);
    const yes = Array.from({ length: 100 }, (_, i) => build<TfQuestion>(templates, 'C19.tf-contracts', i + 1).answer).filter(Boolean).length;
    expect(yes).toBeGreaterThan(30);
    expect(yes).toBeLessThan(70);
  });

  it('every figure question on a share of profit states the convention or the standard it follows', () => {
    for (const id of ['C19.profit-taken-from-notional', 'C19.profit-taken-from-records', 'C19.profit-held-back']) {
      for (let seed = 1; seed <= 50; seed++) expect(build<McqQuestion>(templates, id, seed).conventions.join(' '), id).toMatch(/one-third.*two-thirds.*cash received ÷ work certified/);
    }
    for (const id of ['C19.standard-profit-by-stage', 'C19.standard-expected-loss']) {
      for (let seed = 1; seed <= 50; seed++) expect(build<McqQuestion>(templates, id, seed).conventions.join(' '), id).toMatch(/accounting standard/);
    }
  });

  it('keyed answers of the word banks follow simple rules', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const place = build<McqQuestion>(templates, 'C19.place-in-contract-account', seed);
      const text = place.prompt.text;
      const want = /customer/.test(text)
        ? 'No entry; a note is enough'
        : /stolen|destroyed|less than they had cost/.test(text)
          ? 'Credit the Contract Account and charge the loss to profit and loss'
          : /sent back|moved from this|unused/.test(text)
            ? 'Credit the Contract Account, no loss or profit'
            : 'Debit the Contract Account';
      expect(answerOf(place), text).toBe(want);
    }
  });
});
