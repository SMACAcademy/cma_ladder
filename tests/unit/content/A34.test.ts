import { describe } from 'vitest';
import { pack } from '@/content/A/A34.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/A/A34';
import { n, pc, rs, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const rows = (q: McqQuestion) => q.prompt.tables?.[0]?.rows ?? [];
const col = (q: McqQuestion, k = 1) => rows(q).map((r) => n((r[k] ?? '').replace(/[₹%\s]/g, '')));
const paise = (q: McqQuestion) => [...q.prompt.text.matchAll(/(\d+) paise/g)].map((m) => Number(m[1]));
type N3 = [number, number, number];

describe('A34 bad debts, provisions and discounts: templates', () => {
  templateSuite(templates, {
    atLeast: 22,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6'],
    figures: {
      'A34.provision-by-age': (q) => {
        const [d, p] = [col(q, 1), col(q, 2)];
        return d.reduce((a, x, i) => a + (x / 100) * (p[i] as number), 0) - (rs(q)[0] as number);
      },
      // What the firm cannot expect to collect, less what was put aside before.
      'A34.one-customer-and-the-rest': (q) => {
        const [all, open, bad] = col(q) as N3;
        const x = rs(q)[0] as number;
        const good = (x * (paise(q)[0] as number)) / 100 + (all - x) * (1 - (pc(q)[0] as number) / 100);
        return all - good + bad - open;
      },
      'A34.charge-of-two-years-together': (q) => {
        const [a, b] = [col(q, 1), col(q, 2)] as [N3, N3];
        return a[0] + b[0] + (b[1] * b[2]) / 100 - (rs(q)[0] as number);
      },
      'A34.balance-before-the-new-provision': (q) => {
        const x = (rs(q)[0] as number) - (rs(q)[1] as number);
        return `${x > 0 ? 'Credit' : 'Debit'} balance of ₹ ${Math.abs(x).toLocaleString('en-IN')}`;
      },
      'A34.transfer-to-the-discount-provision': (q) => {
        const [open, given, debtors] = col(q) as N3;
        const [a, d] = pc(q) as [number, number];
        return (debtors / 10_000) * (100 - a) * d - open + given;
      },
      'A34.debts-past-the-discount-date': (q) => {
        const [all, late, bad] = rs(q) as N3;
        const [a, d] = pc(q) as [number, number];
        return all - bad - ((late - bad) * a + (all - late) * d) / 100;
      },
      'A34.final-payment-after-the-write-off': (q) => ((rs(q)[0] as number) * (paise(q)[1] as number)) / 100,
      'A34.recovery-credited-to-the-provision': (q) => {
        const [open, bad, back, debtors] = col(q) as [number, number, number, number];
        return bad + (debtors * (pc(q)[0] as number)) / 100 - (open + back);
      },
      'A34.recovery-credited-to-the-customer': (q) => {
        const [shown, back, open] = rs(q) as N3;
        // Profit before and after: the income, and the growth of the provision.
        return -(back - (((shown + back) * (pc(q)[0] as number)) / 100 - open));
      },
      'A34.creditors-who-give-no-discount': (q) => {
        const [all, none] = rs(q) as [number, number];
        return all - ((all - none) * (pc(q)[0] as number)) / 100;
      },
      'A34.credit-from-the-creditors-provision': (q) => {
        const [open, got, creditors] = col(q) as N3;
        return got - open + (creditors * (pc(q)[0] as number)) / 100;
      },
      'A34.creditors-with-debit-balances': (q) => {
        const [net, advance, goods, none] = rs(q) as [number, number, number, number];
        const owed = net + goods + advance;
        return owed - ((owed - none) * (pc(q)[0] as number)) / 100;
      },
      'A34.same-percentage-as-last-year': (q) => {
        const [before, old, now, lost] = rs(q) as [number, number, number, number];
        return (old / before) * (now - lost);
      },
      'A34.debtors-behind-the-transfer': (q) => {
        const [open, bad, charge] = rs(q) as N3;
        return ((open + charge - bad) * 100) / (pc(q)[0] as number);
      },
      'A34.bad-debts-from-the-debtors-account': (q) => {
        const [start, sales, paid, disc, back, end, open] = col(q) as [number, number, number, number, number, number, number];
        const bad = start + sales - (paid + disc + back + end);
        return bad - open + (end * (pc(q)[0] as number)) / 100;
      },
      'A34.set-off-before-the-provision': (q) => (((rs(q)[0] as number) - (rs(q)[2] as number)) * (pc(q)[0] as number)) / 100,
      'A34.net-debtors-after-late-facts': (q) => {
        const [back, cheque, bad] = rows(q).map((r) => n(/₹ ([\d,]*\d)/.exec(r[1] ?? '')?.[1])) as N3;
        const right = (rs(q)[0] as number) - back - bad + cheque;
        return right - (right * (pc(q)[0] as number)) / 100;
      },
      'A34.profit-after-three-provisions': (q) => {
        const [draft, lost] = rs(q) as [number, number];
        const [debtors, creditors, o1, o2, o3] = col(q) as [number, number, number, number, number];
        const [a, b, c] = (pc(q) as N3).map((x) => x / 100) as N3;
        const good = (debtors - lost) * (1 - a);
        // Net assets with the new provisions against net assets with the old ones.
        return draft + (good * (1 - b) + creditors * c) - (debtors - o1 - o2 + o3);
      },
    },
  });
  intermediateChecks(templates, pack);
});
