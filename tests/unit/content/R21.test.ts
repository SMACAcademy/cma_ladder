import { describe, expect, it } from 'vitest';
import { pack } from '@/content/R/R21.pack';
import type { McqQuestion } from '@/content/types';
import { templates } from '@/generators/R/R21';
import { answerOf, build, cap, n, pc, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

const rs = (q: McqQuestion) => [...q.prompt.text.matchAll(/₹ ([\d,]+(?:\.\d+)?)/g)].map((m) => n(m[1]));

describe('R21 digital finance: templates', () => {
  templateSuite(templates, {
    atLeast: 24,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'],
    figures: {
      'R21.payments-at-which-the-app-pays': (q) => rs(q)[2]! / (rs(q)[0]! * (pc(q)[0]! / 100) - rs(q)[1]!),
      'R21.fee-with-a-highest-sum': (q) => {
        const [free = NaN, most = NaN] = rs(q);
        let total = 0;
        for (const row of q.prompt.tables![0]!.rows) {
          const size = n(row[0]!.replace('₹ ', ''));
          for (let i = 0; i < n(row[1]!); i++) if (size > free) total += Math.min(most, size * (pc(q)[0]! / 100));
        }
        return total;
      },
      'R21.worth-of-earlier-money': (q) => {
        const gone = cap(q, /account (\d) days later/) - (q.prompt.text.includes('after one day') ? 1 : 0);
        return gone * rs(q)[0]! * (pc(q)[0]! / 100) - rs(q)[1]!;
      },
      'R21.how-much-more-may-be-loaded': (q) => {
        const x = rs(q);
        const month = q.prompt.text.includes('Nothing was loaded') ? 0 : x[4]!;
        return Math.min(10_000 - x[3]!, 10_000 - month, 1_20_000 - x.at(-1)!);
      },
      'R21.yearly-rate-of-a-small-app-loan': (q) => {
        const [loan = NaN, fee = NaN, back = NaN] = rs(q);
        const got = loan - fee;
        return ((100 * (back - got)) / got / cap(q, /for (\d+) days/)) * 365;
      },
      'R21.loss-that-stays-with-the-lender': (q) => {
        const [g = NaN, bad = NaN, back = NaN] = pc(q);
        const lent = cap(q, /loans of ₹ (\d+) crore/);
        return lent * (bad / 100) * (1 - back / 100) - lent * (g / 100);
      },
      'R21.return-of-lending-to-many': (q) => {
        const [each, many] = [rs(q)[0]!, cap(q, /to (\d+) persons/)];
        const lost = q.prompt.text.includes('One borrower') ? 1 : cap(q, /(\d+) borrowers pay/);
        const back = (many - lost) * each * (1 + pc(q)[0]! / 100);
        return ((back - many * each * (1 + pc(q)[1]! / 100)) / (many * each)) * 100;
      },
      'R21.compensation-for-a-late-reversal': (q) => 100 * (cap(q, /back on (\d+) March/) - cap(q, /On (\d+) March/) - (q.prompt.text.includes('to a shop') ? 5 : 1)),
      'R21.compensation-for-a-small-fraud': (q) => {
        const net = rs(q)[0]! - (q.prompt.text.includes('Nothing can') ? 0 : rs(q)[1]!);
        return net * 0.85 > 25_000 ? 25_000 : net * 0.85;
      },
      'R21.does-a-stronger-check-pay': (q) => {
        const many = n(/has ([\d,]+) payments/.exec(q.prompt.text)![1]);
        const [avg = NaN, cost = NaN] = rs(q);
        const [stop = NaN, lost = NaN, margin = NaN] = pc(q);
        const frauds = (many / 1e5) * cap(q, /(\d+) of every/);
        return frauds * (stop / 100) * avg * 10 - many * (lost / 100) * avg * (margin / 100) - cost;
      },
    },
  });
  intermediateChecks(templates, pack);

  it('each of the three wallet limits is the narrowest one at times, and the highest sum of the fraud scheme bites', () => {
    const seen = new Set<string>();
    for (let i = 1; i <= 80; i++) {
      const q = build<McqQuestion>(templates, 'R21.how-much-more-may-be-loaded', i);
      const x = rs(q);
      const month = q.prompt.text.includes('Nothing was loaded') ? 0 : x[4]!;
      const rooms = [10_000 - x[3]!, 10_000 - month, 1_20_000 - x.at(-1)!];
      seen.add(`limit ${rooms.indexOf(n(answerOf(q).replace('₹ ', '')))}`);
      seen.add(answerOf(build<McqQuestion>(templates, 'R21.compensation-for-a-small-fraud', i)) === '₹ 25,000' ? 'most' : 'share');
    }
    expect([...seen].sort()).toEqual(['limit 0', 'limit 1', 'limit 2', 'most', 'share']);
  });
});
