/**
 * Examiner probe for A26: every calculation, entry and account is worked again from the printed question by following the
 * money through the accounts, not by the topic's own solver, for seeds 1000 to 1300.
 */
import { describe, expect, it } from 'vitest';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/A/A26';
import { cells, given, lines, numbers, right, sweeper, unswept, type Reader } from './A25.probekit';

const { seen, sweep } = sweeper(templates);
const DEBTORS = 'Sundry debtors';
const FURTHER = 'Further bad debts to be written off';
const OPEN = 'Provision for doubtful debts (opening)';
const KEEP = 'Provision for doubtful debts to be kept';
const KEEP_D = 'Provision for discount on debtors to be kept';
const RUPEE = /^[\d]+$/;

/** Debtors left after `less`, and the provision on them. */
const after = (r: Reader, less = 0) => {
  const left = r.n(DEBTORS) - less;
  return { left, need: (left * r.n(KEEP)) / 100 };
};
/** What profit must put into the provision when it opens at `open`, pays `paid` and closes at `close`. */
const topUp = (open: number, paid: number, close: number) => close - (open - paid);

describe('A26 probe', () => {
  it('bad debts and the first provision', () => {
    sweep('A26.insolvent-customer', (q) => {
      const [owed = 0, back = 0, paise = 0] = numbers(q.prompt.text);
      expect(given(q)).toBeCloseTo((owed - back) * (1 - paise / 100), 6);
      return paise > 50 ? 'mostly paid' : 'mostly lost';
    }, ['mostly paid', 'mostly lost']);
    sweep('A26.first-provision', (q, r) => void expect(given(q)).toBe(after(r, r.n(FURTHER)).need));
    sweep('A26.provision-rate', (q, r) => {
      const left = r.n(DEBTORS) - r.n(FURTHER);
      expect((given(q) * left) / 100).toBeCloseTo(r.n('Provision for doubtful debts needed'), 6);
      expect(right(q)).toMatch(/^\d\.\d\d%$/);
      return undefined;
    });
  });

  it('the provision rises and falls', () => {
    sweep('A26.provision-increase', (q, r) => {
      const change = topUp(r.n(OPEN), 0, after(r).need);
      expect(change).toBeGreaterThan(0);
      expect(given(q)).toBe(change);
      return undefined;
    });
    sweep('A26.provision-decrease', (q, r) => {
      const change = topUp(r.n(OPEN), 0, after(r, r.n(FURTHER)).need);
      expect(change).toBeLessThan(0);
      expect(given(q)).toBe(-change);
      return undefined;
    });
    for (const id of ['A26.net-charge', 'A26.net-charge-mcq']) {
      sweep(id, (q, r) => {
        const bad = r.n('Bad debts') + r.n(FURTHER);
        expect(given(q)).toBe(topUp(r.n(OPEN), bad, after(r, r.n(FURTHER)).need));
        return after(r, r.n(FURTHER)).need >= r.n(OPEN) ? 'up' : 'down';
      }, ['up', 'down']);
    }
    sweep('A26.opening-provision', (q, r) => {
      const bad = r.n('Bad debts') + r.n(FURTHER);
      expect(topUp(given(q), bad, after(r, r.n(FURTHER)).need)).toBe(r.n('Net charge to the Profit and Loss Account'));
      return undefined;
    });
    sweep('A26.second-year-charge', (q, r) => {
      const rate = r.n(KEEP) / 100;
      const [one, two] = [r.n('Debtors at the end of the first year') * rate, r.n('Debtors at the end of the second year') * rate];
      expect(two).toBeGreaterThan(one);
      expect(given(q)).toBeCloseTo(topUp(one, r.n('Bad debts of the second year'), two), 6);
      return undefined;
    });
  });

  it('discount is worked after the doubtful debts are off', () => {
    for (const id of ['A26.discount-provision', 'A26.discount-provision-mcq']) {
      sweep(id, (q, r) => {
        const a = after(r, r.n(FURTHER));
        expect(given(q)).toBeCloseTo(((a.left - a.need) * r.n(KEEP_D)) / 100, 6);
        return undefined;
      });
    }
    sweep('A26.both-provisions', (q, r) => {
      const a = after(r, r.n(FURTHER));
      expect(given(q)).toBeCloseTo(a.need + ((a.left - a.need) * r.n(KEEP_D)) / 100, 6);
      return undefined;
    });
  });

  it('discount from suppliers lowers creditors, whatever is doubtful among the debtors', () => {
    sweep('A26.creditors-after-discount', (q, r) => {
      const [owed, rate] = [r.n('Sundry creditors'), r.n('Provision for discount on creditors to be kept')];
      // What is shown and the discount expected make up what is owed.
      expect(given(q) + (owed / 100) * rate).toBeCloseTo(owed, 6);
      expect(given(q)).toBeLessThan(owed);
      return undefined;
    });
    sweep('A26.creditors-discount-points', (q) => {
      expect(right(q)).toMatch(/gain, credited|^It is deducted from sundry creditors|debit balance|suppliers are expected|still unpaid|^No provision for doubtful debts/);
      for (const o of (q as McqQuestion).options) if (o.id !== (q as McqQuestion).answer) expect(o.text).not.toMatch(/gain, credited|^It is deducted from|debit balance|suppliers are expected|still unpaid|^No provision/);
      return undefined;
    });
  });

  it('recoveries and the final accounts', () => {
    sweep('A26.recovery-net-effect', (q, r) => void expect(given(q)).toBe(topUp(r.n(OPEN), r.n('Bad debts'), after(r).need) - r.n('Received from a customer')));
    sweep('A26.net-debtors', (q, r) => {
      expect(given(q)).toBe(after(r).left - after(r).need);
      return after(r).need > r.n(OPEN) ? 'up' : 'down';
    }, ['up', 'down']);
    sweep('A26.profit-after-adjustments', (q, r) => {
      const charge = topUp(r.n(OPEN), r.n(FURTHER), after(r, r.n(FURTHER)).need);
      expect(given(q)).toBe(r.n('Net profit before these adjustments') - charge + r.n('Bad debts recovered'));
      return undefined;
    });
  });

  it('entries balance and take the right side', () => {
    sweep('A26.entry-final-payment', (q) => {
      const [owed = 0, paise = 0] = numbers(q.prompt.text);
      const who = /^(\w+), who owes/.exec(q.prompt.text)?.[1];
      const got = (owed * paise) / 100;
      expect(lines(q)).toEqual([`cr ${who} A/c ${owed}`, `dr Bad Debts A/c ${owed - got}`, `dr Bank A/c ${got}`].sort());
      expect(String(got)).toMatch(RUPEE);
      return undefined;
    });
    sweep('A26.entry-recovery', (q) => {
      const [sum = 0] = numbers(q.prompt.text);
      expect(lines(q)).toEqual([`cr Bad Debts Recovered A/c ${sum}`, `dr Bank A/c ${sum}`]);
      return undefined;
    });
    sweep('A26.entry-provision-change', (q, r) => {
      const change = topUp(r.n(OPEN), 0, after(r).need);
      const [PL, PDD] = ['Profit and Loss A/c', 'Provision for Doubtful Debts A/c'];
      const [dr, cr] = change > 0 ? [PL, PDD] : [PDD, PL];
      expect(lines(q)).toEqual([`cr ${cr} ${Math.abs(change)}`, `dr ${dr} ${Math.abs(change)}`]);
      return change > 0 ? 'up' : 'down';
    }, ['up', 'down']);
  });

  it('provision accounts close at the level needed', () => {
    sweep('A26.format-provision-account', (q, r) => {
      const [open, close] = [r.n(OPEN), after(r).need];
      const up = close > open;
      const total = Math.max(open, close);
      expect(cells(q)).toEqual([
        `To Balance c/d: ${close}/-`, `By Balance b/d: -/${open}`, `Total: ${total}/${total}`,
        up ? `By Profit and Loss A/c: -/${close - open}` : `To Profit and Loss A/c: ${open - close}/-`,
      ].sort());
      return up ? 'up' : 'down';
    }, ['up', 'down']);
    sweep('A26.format-provision-with-bad-debts', (q, r) => {
      const bad = r.n('Bad debts') + r.n(FURTHER);
      const [open, close] = [r.n(OPEN), after(r, r.n(FURTHER)).need];
      expect(cells(q)).toEqual([
        `To Bad Debts A/c: ${bad}/-`, `To Balance c/d: ${close}/-`, `By Balance b/d: -/${open}`,
        `By Profit and Loss A/c: -/${topUp(open, bad, close)}`, `Total: ${bad + close}/${bad + close}`,
      ].sort());
      return undefined;
    });
  });

  it('left no worked template out', () => {
    expect(unswept(templates, seen)).toEqual([]);
  });
});
