/** A59.d2: net worth, turnover and borrowings of an unlisted company: AS or Ind AS, an SMC or not, and what the next year brings. */
import type { Checkpoint, DeskSheet } from '../types';
import type { Rng } from '@/generators/rng';
import { given, pickCompany, statement } from './A60.kit';
import { agrees, step, unitsFor } from './kit';

const L = {
  capital: 'Paid-up share capital, 31 March 2026',
  premium: 'Securities premium, 31 March 2026',
  general: 'General reserve, made out of profits, 31 March 2026',
  pl: 'Balance of profit and loss (credit), 31 March 2026',
  reval: 'Revaluation reserve, 31 March 2026',
  deferred: 'Deferred expenditure not written off, 31 March 2026',
  turnover: 'Turnover, 2025-26',
  other: 'Other income, 2025-26',
  high: 'Borrowings: highest amount in 2025-26',
  last: 'Borrowings on 31 March 2026',
  profit: 'Profit after tax for 2026-27, no dividend being paid',
  issue: 'Shares issued in 2026-27, with the premium',
} as const;
const cr = (n: number) => `₹ ${n} crore`;
const point = (id: string, label: string, value: number, look: string, fromOwn?: Checkpoint['fromOwn']): Checkpoint => ({ id, label: `${label} (₹ crore)`, unit: 'plain', value, tolerance: 0.01, look, ...(fromOwn ? { fromOwn } : {}) });

function build(rng: Rng): DeskSheet | null {
  // Net worth is chosen first, below the limit; the revaluation reserve would carry it over.
  const net = rng.int(196, 236);
  const [premium, general, pl, deferred] = [rng.int(15, 40), rng.int(25, 55), rng.int(15, 40), rng.int(3, 9)];
  const capital = net + deferred - premium - general - pl;
  const reval = 250 - net + rng.int(3, 14);
  const turnover = rng.int(232, 249);
  const other = rng.int(252 - turnover, 30);
  const small = rng.bool();
  const high = small ? rng.int(38, 49) : rng.int(54, 85);
  const last = rng.int(18, 34);
  const profit = rng.int(12, 30);
  const issue = 250 - net - profit + rng.int(20, 45);
  // The deferred expenditure stays as it is in the next year.
  const next = net + profit + issue;
  if (issue === profit || issue === reval || 250 - net === Math.abs(50 - high)) return null;
  const who = pickCompany(rng);
  const room = Math.abs(50 - high);
  return {
    prompt: {
      text: `${who} is a manufacturing company. It is not listed, belongs to no group, and has never applied Ind AS. The managing director asks four things. (1) Must the company apply Ind AS for 2026-27? The director counts the revaluation reserve in the net worth. (2) Is the company a small and medium-sized company (SMC) for 2026-27, and what follows from this? (3) How will things stand after the profit and the issue of shares expected for 2026-27? (4) Can the company go back to AS if its net worth falls later? Answer with figures and reasons.`,
      tables: [given([[L.capital, capital], [L.premium, premium], [L.general, general], [L.pl, pl], [L.reval, reval], [L.deferred, deferred], [L.turnover, turnover], [L.other, other], [L.high, high], [L.last, last], [L.profit, profit], [L.issue, issue]], ['Item', '₹ crore'])],
    },
    conventions: ['Net worth is taken as defined in section 2(57) of the Companies Act, 2013. Take the limits in force in December 2026. The deferred expenditure stays the same in 2026-27. If the company meets the limits of an SMC, take it that it met them in earlier years too.'],
    checkpoints: [
      point('net', 'Net worth on 31 March 2026', net, 'Leave out the reserve that came from revaluing assets, and take off what has not been written off.'),
      point('short', 'Net worth below the limit for Ind AS by', 250 - net, 'Compare it with ₹ 250 crore.', (o) => 250 - (o.net ?? 0)),
      point('turnover', 'Turnover that counts for the SMC test', turnover, 'One of the two income figures is not part of it.'),
      point('high', 'Borrowings that count for the SMC test', high, 'The limit holds at any time in the year.'),
      point('next', 'Expected net worth on 31 March 2027', next, 'Add the profit kept in the business and the money from new shares.', (o) => (o.net ?? 0) + profit + issue),
    ],
    answer: [
      {
        text: '**1. Ind AS for 2026-27**',
        tables: [
          statement('Net worth', [
            ['Paid-up share capital', capital, capital],
            ['Securities premium', premium, premium],
            ['General reserve', general, general],
            ['Balance of profit and loss', pl, pl],
            ['Shares issued in 2026-27, with the premium', null, issue],
            ['Profit of 2026-27, kept in the business', null, profit],
            ['Less: Deferred expenditure not written off', -deferred, -deferred],
            ['**Net worth**', net, next],
          ], ['31 March 2026, ₹ crore', '31 March 2027, ₹ crore']),
        ],
      },
      {
        text: [
          `The definition leaves out a reserve made by revaluing assets. So the ${cr(reval)} does not count, and the director’s figure of ${cr(net + reval)} is too high. The net worth is ${cr(net)}, which is ${cr(250 - net)} below the limit of ₹ 250 crore for a company that is not listed. The company does **not** have to apply Ind AS for 2026-27. It follows AS, though it may choose Ind AS freely.`,
          '**2. Is it an SMC?**',
          `- **Kind of company:** it is not listed, not a bank, financial institution or insurer, and in no group. This test is met.`,
          `- **Turnover:** ${cr(turnover)}, without the other income of ${cr(other)}. It is within ₹ 250 crore.`,
          `- **Borrowings:** ${cr(high)} at their highest, which is ${cr(room)} ${small ? 'below' : 'above'} the limit of ₹ 50 crore. The figure of ${cr(last)} on the last day does not decide.`,
          small
            ? 'The company **is** an SMC. It may use the relief given in the standards, such as leaving out some disclosures. A note has to say that it is an SMC and has followed the standards as they apply to one.'
            : 'The company is **not** an SMC. It follows AS in full, without the relief. If it comes within the limits later, it has to stay there for two consecutive years before it can use the relief.',
          '**3. After 2026-27**',
          `The expected net worth on 31 March 2027 is ${cr(next)}, at or above ₹ 250 crore. The company would then have to apply Ind AS from the year that begins on 1 April 2027, with figures of 2026-27 for comparison. It should prepare in good time, as those figures are needed on the new basis.`,
          '**4. A return to AS**',
          'There is none. A company that has applied Ind AS once, by duty or by choice, applies them in all later years, even if its net worth falls below the limit.',
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Net worth of ${cr(net)}, without the revaluation reserve and after deferred expenditure`),
      step(1, 'Conclusion on Ind AS for 2026-27, with the limit of ₹ 250 crore'),
      step(1, `Turnover of ${cr(turnover)}, tested without other income`),
      step(1, `Borrowings tested at the highest amount, ${cr(high)}`),
      step(1, `Conclusion that the company is ${small ? '' : 'not '}an SMC, and what follows`),
      step(1, `Expected net worth of ${cr(next)}, and Ind AS from 2027-28 with comparatives`),
      step(1, 'No return to AS, with the reason'),
    ],
    watch: [
      'A revaluation reserve can make a company look larger than it is for this test.',
      'Net worth decides on Ind AS. Turnover and borrowings decide on the relief for an SMC. Do not mix the two tests.',
      'The limit is met on 31 March 2027, but Ind AS begin with the next year.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const x = Object.fromEntries((s.prompt.tables?.[0]?.rows ?? []).map(([l, v]) => [l, Number((v ?? '').replace(/,/g, ''))])) as Record<string, number>;
  const of = (l: string) => x[l] ?? NaN;
  const net = [L.capital, L.premium, L.general, L.pl].reduce((t, l) => t + of(l), 0) - of(L.deferred);
  const next = net + of(L.profit) + of(L.issue);
  const shown = s.answer.map((b) => b.text).join('\n');
  const small = of(L.turnover) <= 250 && Math.max(of(L.high), of(L.last)) <= 50;
  return net < 250 && next >= 250 && shown.includes(small ? 'The company **is** an SMC' : 'The company is **not** an SMC') && agrees(s, { net, short: 250 - net, turnover: of(L.turnover), high: of(L.high), next });
}

export const standardsUnit = unitsFor('A59')(2, 'AS or Ind AS, and an SMC or not?', 'Net worth, turnover and borrowings tested, with reasons', { build, verify });
