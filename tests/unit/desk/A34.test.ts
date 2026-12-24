import { describe, expect, it } from 'vitest';
import { deskSheet } from '@/desk/desk';
import { units } from '@/desk/P06/A34';
import { deskSuite } from './desk.suite';

const unit = (k: number) => units.find((u) => u.id === `A34.d${k}`)!;
const at = (k: number, seed: number) => {
  const s = deskSheet(unit(k), seed);
  const text = [s.prompt.text, ...(s.prompt.tables ?? []).flatMap((t) => t.rows.map((r) => r.join(' | '))), ...s.conventions].join('\n');
  const get = (re: RegExp) => Number((re.exec(text)?.[1] ?? 'NaN').replace(/,/g, ''));
  const value = (id: string) => s.checkpoints.find((c) => c.id === id)!.value;
  return { s, get, value };
};

describe('the written questions of A34', () => {
  it('are numbered in order', () => expect(units.map((u) => u.id)).toEqual(['A34.d1', 'A34.d2', 'A34.d3']));
  deskSuite(units);

  it('d1: the charges of both years make up the losses and the growth of the provision', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const { s, get, value } = at(1, seed);
      const [lost, given] = [0, 1].map((i) => (s.prompt.tables?.[0]?.rows[i] ?? []).slice(1).map((x) => Number(x.replace(/,/g, '')))) as [number[], number[]];
      const debtors = Number((s.prompt.tables?.[0]?.rows[2]?.[2] ?? '').replace(/,/g, ''));
      const tables = s.answer.flatMap((p) => p.tables ?? []);
      const charge = (name: string) => tables.filter((t) => t.caption?.startsWith(name)).map((t) => Number((t.rows[1]?.[3] ?? '').replace(/,/g, '')));
      const [a, b] = [charge('Provision for Doubtful'), charge('Provision for Discount')];
      const sum = (xs: number[]) => xs.reduce((x, y) => x + y, 0);
      const [open, openDisc] = [get(/balances were ₹ ([\d,]+)/), get(/balances were ₹ [\d,]+ and ₹ ([\d,]+)/)];
      // Debtors less both closing provisions, found from the four charges.
      const closing = sum(a) - sum(lost) + open + sum(b) - sum(given) + openDisc;
      expect(debtors - closing).toBe(value('net'));
    }
  });

  it('d2: the change in net debtors and the charge agree', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const { get, value } = at(2, seed);
      const before = get(/Debtors \| ([\d,]+)/) - get(/1 April 2025 \| ([\d,]+)/) + get(/Bad debts \| ([\d,]+)/);
      const moved = get(/cheque of ₹ ([\d,]+)/) - get(/owes the firm ₹ ([\d,]+)/);
      expect(before + moved - value('charge')).toBe(value('net'));
    }
  });

  it('d3: opening net debtors, trading and charge lead to closing net debtors', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const { get, value } = at(3, seed);
      const g = (l: string) => get(new RegExp(`${l} \\| ([\\d,]+)`));
      const net = g('Debtors, 1 April 2025') - g('Provision for doubtful debts, 1 April 2025') + g('Credit sales') + g('Cheques returned unpaid, included in the receipts') - g('Received from customers') - g('Discount allowed') - g('Returns from customers');
      expect(net - value('charge')).toBe(g('Debtors, 31 March 2026') - value('need'));
      expect(value('effect')).toBe(value('charge') - get(/does not include ₹ ([\d,]+)/));
    }
  });
});
