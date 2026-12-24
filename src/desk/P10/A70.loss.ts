/** A70.d4: the loss on issue of debentures that are redeemed by drawings: table, yearly accounts, and the Balance Sheet. */
import type { Rng } from '@/generators/rng';
import { debentureIssue, outstandingEachYear, writeOff } from '@/engine/accounting/debentures';
import { USES_AS } from '@/generators/A/A60.shared';
import type { DeskSheet } from '../types';
import { simple } from '../P06/A55.kit';
import { grab, journal, money, pickCompany, working } from './company.kit';
import { agrees, clean, inr, step, unitsFor } from './kit';

const ORDER = ['first', 'second', 'third', 'fourth', 'fifth'] as const;
const add = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);

function build(rng: Rng): DeskSheet | null {
  const [years, from] = rng.pick([[4, 1], [4, 2], [5, 2], [5, 3], [4, 3]] as const);
  const parts = years - from + 1;
  const each = 1_00_000 * rng.int(2, 9);
  const nominal = parts * each;
  const [d, back] = [rng.pick([3, 4, 5, 6]), rng.pick([2, 3, 4, 5])];
  const issue = debentureIssue({ nominal, discount: d, onRedemption: back });
  const during = outstandingEachYear(nominal, Array.from({ length: years }, (_, i) => (i + 1 >= from ? each : 0)));
  const off = writeOff(issue.loss, during);
  const left = off.map((_, i) => issue.loss - add(off.slice(0, i + 1)));
  if (!clean(...off) || off[0] === issue.discount || d === back) return null;
  const units = during.map((x) => x / each);
  const all = add(units);
  const who = pickCompany(rng);
  const r = rng.pick([8, 9, 10, 11]);
  const year = (i: number) => `31 March ${2027 + i}`;
  return {
    prompt: {
      text: `On 1 April 2026, ${who} issued ${r}% Debentures of ${inr(nominal)} at a discount of ${d}%, and received the money on that day. They are redeemable at a premium of ${back}% by ${parts} equal drawings, at the end of the ${ORDER[from - 1]} year and of each year after it up to the ${ORDER[years - 1]}.\n\nGive the journal entry for the issue. Show in a table how the loss on issue is written off, prepare Loss on Issue of Debentures Account for all ${years} years, and state how its balance is shown in the Balance Sheet at ${year(1)}.`,
    },
    conventions: [USES_AS, 'The loss is spread over the years in the ratio of the debentures outstanding during each of them. Years end on 31 March.'],
    checkpoints: [
      money('loss', 'Loss on issue', issue.loss, 'What does the company receive less, and what will it pay more?'),
      money('one', 'Written off in the first year', off[0]!, 'Find the ratio of all years first.', (o) => ((o.loss ?? 0) * units[0]!) / all),
      money('last', 'Written off in the last year', off[years - 1]!, 'One lot is outstanding in that year.', (o) => (o.loss ?? 0) / all),
      money('left', 'Balance at the end of the second year', left[1]!, 'The part of the years still to come.', (o) => (o.loss ?? 0) - (o.one ?? 0) * (1 + units[1]! / units[0]!)),
      money('current', 'Shown as a current asset at the end of the second year', off[2]!, 'What will be written off in the next twelve months?', (o) => ((o.loss ?? 0) * units[2]!) / all),
    ],
    answer: [
      {
        text: '**Entry for the issue**',
        tables: [
          journal(`Journal of ${who}`, [
            {
              on: '1 April 2026',
              dr: [['Bank', issue.cash], ['Loss on Issue of Debentures', issue.loss]],
              cr: [[`${r}% Debentures`, nominal], ['Premium on Redemption of Debentures', issue.onRedemption]],
              being: `debentures issued at a discount of ${d}%, redeemable at a premium of ${back}%`,
            },
          ]),
        ],
      },
      {
        text: `**Loss written off**\nLoss: ${inr(issue.discount)} of discount + ${inr(issue.onRedemption)} of premium payable = ${inr(issue.loss)}. Ratio: ${units.join(' : ')}, in all ${all}.`,
        tables: [working('Ratio of the debentures outstanding', ['Year ended', 'Outstanding during the year, ₹', 'Part', 'Written off, ₹', 'Balance, ₹'], during.map((x, i) => [year(i), x, `${units[i]}/${all}`, off[i]!, left[i]!]))],
      },
      {
        text: '**Ledger**',
        tables: off.map((x, i) =>
          simple(`Loss on Issue of Debentures Account: year ended ${year(i)}`,
            i === 0 ? [['To Debentures A/c', issue.discount], ['To Premium on Redemption of Debentures A/c', issue.onRedemption]] : [['To Balance b/d', left[i - 1]!]],
            [['By Statement of Profit and Loss', x], ['By Balance c/d', left[i]!]])),
      },
      { text: `**Statement of Profit and Loss and Balance Sheet, ${year(1)}**\nThe ${inr(off[1]!)} written off in the year is a part of Finance Costs, with the interest. Of the balance of ${inr(left[1]!)}, the ${inr(off[2]!)} of the next year is another current asset.${years > 3 ? ` The other ${inr(left[2]!)} is another non-current asset.` : ''}` },
    ],
    guide: [
      step(1, `Entry for the issue, with a loss of ${inr(issue.loss)}`),
      step(0.5, 'Premium on redemption credited as a liability'),
      step(1, `Debentures outstanding during each year: ${units.join(' : ')}`),
      step(1, `Loss divided in this ratio: ${inr(off[0]!)} in the first year`),
      step(1, 'Loss on Issue Account of the first year, with both parts of the loss'),
      step(1, 'Accounts of the later years, each with its opening balance'),
      step(0.5, 'Account closed at the end of the last year'),
      step(1, `Balance of ${inr(left[1]!)} split between the next twelve months and later years`),
    ],
    watch: [
      `A drawing at the end of a year does not change the ratio of that year. The full ${inr(nominal)} is outstanding ${from === 1 ? 'during the first year' : `during the first ${ORDER[from - 1] === 'second' ? 'two' : 'three'} years`}.`,
      'Take the premium on redemption into the loss, not only the discount.',
      'Count each year of the life once, also those without a drawing.',
      'The amount written off is a finance cost. It does not belong under Depreciation and Amortisation.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [nominal, d, back, parts] = [/Debentures of ₹ ([\d,]+)/, /discount of (\d+)%/, /premium of (\d+)%/, /by (\d) equal/].map((re) => grab(s, re)) as [number, number, number, number];
  const last = ORDER.findIndex((w) => s.prompt.text.includes(`up to the ${w}.`)) + 1;
  const w = Array.from({ length: last }, (_, i) => Math.min(parts, last - i));
  const loss = (nominal * (d + back)) / 100;
  const share = (i: number) => (loss * w[i]!) / add(w);
  return agrees(s, { loss, one: share(0), last: share(last - 1), left: loss - share(0) - share(1), current: share(2) });
}

export const lossUnit = unitsFor('A70')(4, 'Loss on issue with redemption by drawings', 'The entry, a table, the account of each year, and the Balance Sheet', { build, verify });
