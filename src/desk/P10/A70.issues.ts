/** A70.d1: four issues of debentures on different terms: the journal, and the balances they leave. */
import type { Rng } from '@/generators/rng';
import { debentureIssue } from '@/engine/accounting/debentures';
import { USES_AS } from '@/generators/A/A60.shared';
import type { DeskSheet } from '../types';
import { journal, money, pickCompany, statement } from './company.kit';
import { agrees, inr, num, step, unitsFor } from './kit';

const says = (issue: number) => (issue === 0 ? 'par' : issue < 0 ? `a discount of ${-issue}%` : `a premium of ${issue}%`);
const add = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);

function build(rng: Rng): DeskSheet {
  const low = () => rng.pick([2, 3, 4, 5, 6]);
  const high = () => rng.pick([5, 8, 10, 12]);
  // Percentages on issue (− for a discount) and the premium on redemption: one of each kind that has a lesson in it.
  const kinds = rng.shuffle([[-low(), 0], [0, low()], [-low(), low()], [high(), low()]] as [number, number][]);
  const rates = rng.shuffle([8, 9, 10, 11, 12]);
  const who = pickCompany(rng);
  const all = kinds.map(([issue, back], i) => {
    const n = rng.step(2000, 9000, 500);
    return { n, issue, back, name: `${rates[i]}% Debentures`, nominal: n * 100, ...debentureIssue({ nominal: n * 100, discount: Math.max(0, -issue), premium: Math.max(0, issue), onRedemption: back }) };
  });
  const [bank, lost, premium, owed] = [add(all.map((x) => x.cash)), add(all.map((x) => x.loss)), add(all.map((x) => x.premium)), add(all.map((x) => x.onRedemption))];
  const sorted = [...all].sort((a, b) => a.issue - b.issue);
  const both = all.find((x) => x.issue < 0 && x.back > 0)!;
  const top = sorted[3]!;
  return {
    prompt: {
      text: `During the year, ${who} made four issues of debentures of ₹ 100 each. All were taken up, and the money came in full on application.\n\n${all.map((x, i) => `(${'abcd'[i]}) ${num(x.n)} ${x.name} at ${says(x.issue)}, redeemable at ${says(x.back)}.`).join('\n')}\n\nGive the journal entry for each issue, with narration, and list the balances that the four issues leave in the books on the day of issue.`,
    },
    conventions: [
      USES_AS,
      'One entry is given for each issue: money received and debentures allotted together.',
      'A discount, a premium payable on redemption, or both together, are debited to Loss on Issue of Debentures.',
    ],
    checkpoints: [
      money('both', `Loss on issue of the ${both.name}`, both.loss, 'Two costs come together in this issue.'),
      money('bank', 'Money received on the four issues', bank, 'Take the issue price of each one. Redemption does not matter here.'),
      money('lost', 'Balance of Loss on Issue of Debentures', lost, 'Every discount, and every premium that is payable later.', (o) => (o.both ?? 0) + lost - both.loss),
      money('premium', 'Balance of Securities Premium', premium, 'Only money received above the face value.'),
      money('owed', 'Balance of Premium on Redemption of Debentures', owed, 'The books balance: debits less the other credits.', (o) => (o.bank ?? 0) + (o.lost ?? 0) - (o.premium ?? 0) - add(all.map((x) => x.nominal))),
    ],
    answer: [
      {
        text: '**Entries**',
        tables: [
          journal(`Journal of ${who}`, all.map((x) => ({
            dr: [['Bank', x.cash], ['Loss on Issue of Debentures', x.loss]] as const,
            cr: [[x.name, x.nominal], ['Securities Premium', x.premium], ['Premium on Redemption of Debentures', x.onRedemption]] as const,
            being: `${num(x.n)} debentures issued at ${says(x.issue)}, redeemable at ${says(x.back)}`,
          }))),
        ],
      },
      {
        text: '**Balances**',
        tables: [
          statement('Balances left by the four issues', [
            ...all.map((x, i): [string, ...number[]] => [`(${'abcd'[i]}) ${x.name}`, x.cash, x.loss, x.nominal, x.premium, x.onRedemption]),
            ['**Total**', bank, lost, add(all.map((x) => x.nominal)), premium, owed],
          ], ['Bank (Dr.)', 'Loss on issue (Dr.)', 'Debentures (Cr.)', 'Securities Premium (Cr.)', 'Premium on redemption (Cr.)'], 'Issue'),
        ],
      },
      { text: `Check: debits ${inr(bank)} + ${inr(lost)} = ${inr(bank + lost)}, and credits come to the same sum.` },
    ],
    guide: [
      ...all.map((x, i) => step(1, `Entry (${'abcd'[i]}): Bank ${inr(x.cash)}${x.loss ? `, loss ${inr(x.loss)}` : ''}, debentures at face value${x.premium ? ', Securities Premium' : ''}${x.onRedemption ? ', premium on redemption' : ''}`)),
      step(1, 'A narration under each entry that names the terms of issue and redemption'),
      step(0.5, `Loss on Issue of Debentures of ${inr(lost)} in all`),
      step(0.5, `Securities Premium of ${inr(premium)}`),
      step(1, `Premium on Redemption of ${inr(owed)}, and total debits equal to total credits`),
    ],
    watch: [
      `Do not set the premium on the ${top.name} against the premium payable on their redemption.`,
      'The Debentures Account shows the face value in all four cases.',
      'A premium on redemption is recorded now, although it is paid years later.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const lines = [...s.prompt.text.matchAll(/\([a-d]\) ([\d,]+) (\d+% Debentures) at (par|a (?:discount|premium) of (\d+)%), redeemable at (?:par|a premium of (\d+)%)\./g)].map((m) => {
    const p = Number(m[4] ?? 0);
    return { n: Number((m[1] as string).replace(/,/g, '')), now: m[3]!.includes('discount') ? -p : p, end: Number(m[5] ?? 0) };
  });
  const loss = (x: (typeof lines)[number]) => x.n * (Math.max(0, -x.now) + x.end);
  const two = lines.find((x) => x.now < 0 && x.end > 0);
  return (
    lines.length === 4 && two !== undefined &&
    agrees(s, { both: loss(two), bank: add(lines.map((x) => x.n * (100 + x.now))), lost: add(lines.map(loss)), premium: add(lines.map((x) => x.n * Math.max(0, x.now))), owed: add(lines.map((x) => x.n * x.end)) })
  );
}

export const issuesUnit = unitsFor('A70')(1, 'Four issues on different terms', 'Journal entries for four issues, and the balances they leave', { build, verify });
