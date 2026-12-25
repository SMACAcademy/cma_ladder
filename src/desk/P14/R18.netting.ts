/** R18.d3: netting among four companies of a group, the cost that it saves, and cover for the net sum of the Indian company. */
import { netting } from '@/engine/markets/exposure';
import { USD, dec, drawQuote, moved, plain, r4, rateTable, stepOf } from '@/generators/R/R18.shared';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { plusMinus, printedQuote, printedRow } from './R18.kit';
import { amount, grab, near, patient, plainCheck } from './V01.kit';
import { agrees, inr, step, unitsFor } from './kit';

const GROUPS = ['Mandakini Foods', 'Trishakti Tools', 'Konkan Cables', 'Bhairavi Chemicals', 'Ashtami Tyres', 'Vindhya Pumps'] as const;
const HOME = ['Nashik', 'Jaipur', 'Madurai', 'Rajkot'] as const;
const ABROAD = ['Dubai', 'Leeds', 'Lyon', 'Perth', 'Nairobi', 'Dallas', 'Colombo', 'Hanoi'] as const;

function build(rng: Rng): DeskSheet | null {
  const towns = [rng.pick(HOME), ...rng.shuffle(ABROAD).slice(0, 3)];
  const owes = towns.map((_, i) => towns.map((__, j) => (i === j ? 0 : rng.int(4, 48) * 10)));
  const x = netting(owes);
  const [home, ...rest] = x.net as [number, number, number, number];
  if (Math.abs(home) < 60 || rest.some((v) => Math.abs(v) < 20) || x.after > 0.45 * x.before || x.after === x.pairs) return null;
  const fee = rng.pick([0.2, 0.25, 0.4, 0.5]);
  const spot = drawQuote(rng, USD);
  const fwd = moved(spot, stepOf(spot.bid, rng.int(4, 12) / 10), 0.0175);
  const [pays, gets] = [x.pays[0] as number, x.gets[0] as number];
  const receives = home > 0;
  const rate = receives ? fwd.bid : fwd.ask;
  const saving = (x.before - x.after) * 10 * fee;
  const open = Math.abs(home) * 1000;
  const sum = near(open * rate);
  const matched = Math.min(pays, gets) * 1000;
  const lost = near(matched * (fwd.ask - fwd.bid));
  if (!Number.isInteger(Math.round(saving * 1e6) / 1e6) || saving < 500) return null;
  const total = near(saving);
  const th = (v: number) => plain(v);
  return {
    prompt: {
      text: `Four companies of the ${GROUPS[rng.int(0, 5)]} group sell parts to one another, all billed in US dollars. The table shows what falls due in three months. A row shows what a company has to pay, a column what it has to get. Each transfer costs ${fee}% of the sum sent. So far, every bill is paid on its own, and the company in ${towns[0]} covers all that it has to get and all that it has to pay with forward contracts.\n\n(a) The treasury wants to net all sums in one pool. Find the net sum of each company, and the dollars that are sent before and after netting.\n(b) How many US dollars does the group save in transfer costs?\n(c) The company in ${towns[0]} is to cover only its net sum. At which rate does it do so, and how many rupees does this fix? How much better off is it than with cover for all receipts and all payments, transfer costs aside?\n(d) Name two things that netting cannot do, or that may stand in its way.`,
      tables: [
        { caption: 'Sums due, US $ thousand', head: ['Pays ↓ to →', ...towns], rows: owes.map((r, i) => [towns[i] as string, ...r.map((v, j) => (i === j ? '—' : th(v)))]) },
        rateTable(USD, [['Spot', spot], ['3 months forward', fwd]]),
      ],
    },
    conventions: [
      'The quotation gives the rupees for one US dollar. Bid and ask are the rates of the bank.',
      'After netting, the transfer cost is borne once on each net payment. Contracts and netting have no other cost.',
      'Round sums in rupees to the nearest rupee.',
    ],
    checkpoints: [
      plainCheck('before', 'Dollars sent without netting, in thousands', x.before, 'Add up the whole table.'),
      plainCheck('after', 'Dollars sent after netting, in thousands', x.after, 'Only companies with a net payment send money.'),
      { ...plainCheck('saving', 'Transfer costs saved, in US dollars', total, 'Take the fee on the dollars that are no longer sent.', (own) => near(((own.before ?? 0) - (own.after ?? 0)) * 10 * fee), 1) },
      plainCheck('open', `Net sum of the company in ${towns[0]}, in thousands of US dollars`, Math.abs(home), 'Take its row from its column, or the other way round.'),
      amount('sum', 'Rupees fixed for the net sum', sum, 'Does the company buy or sell dollars, and which side of the forward row is that?', (own) => near((own.open ?? 0) * 1000 * rate)),
      amount('lost', 'Gain from covering the net sum only', lost, 'On which sum did the old way pay the spread between bid and ask?'),
    ].map((k) => ({ ...k, tolerance: k.value <= 200 ? 0 : Math.min(k.tolerance, 1) })),
    answer: [
      {
        text: '**(a) Net sums**',
        tables: [{
          caption: 'US $ thousand',
          head: ['Company', 'Gets', 'Pays', 'Net'],
          rows: [
            ...towns.map((t, i) => [t, th(x.gets[i] as number), th(x.pays[i] as number), plusMinus(x.net[i] as number)]),
            ['**Total**', `**${th(x.before)}**`, `**${th(x.before)}**`, '**Nil**'],
          ],
        }],
      },
      { text: `Without netting, US $ **${th(x.before)}** thousand is sent. After netting, only the companies with a minus send money: US $ **${th(x.after)}** thousand in all. The net sums add to nil, as they must.` },
      { text: `**(b) Transfer costs saved**\n(${th(x.before)} − ${th(x.after)}) thousand × ${fee}% = **US $ ${plain(total)}**. Netting between pairs only would still leave US $ ${th(x.pairs)} thousand to be sent.` },
      {
        text: [
          `**(c) Cover of the company in ${towns[0]}**`,
          `It ${receives ? 'gets' : 'pays'} US $ ${plain(open)} net, so it ${receives ? 'sells dollars forward at the bid' : 'buys dollars forward at the ask'} of ₹ ${r4(rate)}: ${plain(open)} × ${r4(rate)} = **${inr(sum)}**.`,
          `The old way sold US $ ${plain(gets * 1000)} at the bid and bought US $ ${plain(pays * 1000)} at the ask. The smaller sum, US $ ${plain(matched)}, was sold and bought at once, and lost the spread of ₹ ${dec(fwd.ask - fwd.bid, 4)} on each dollar: **${inr(lost)}**.`,
          'The risk is the same in both ways. The company just no longer pays for cover of dollars that offset each other.',
        ].join('\n'),
      },
      {
        text: [
          '**(d) Limits of netting**',
          '- **It does not fix a rate.** The net sum is as open as before and still needs cover.',
          `- **The law may limit it.** Many countries want payments for imports and exports to be made and reported one by one. In India, since 1 October 2026, a bank may allow export money to be set off against import bills with the same partner abroad or companies of its group, within the time in which export money has to come home. The company in ${towns[0]} has to ask its bank first.`,
          '- **All have to play along.** Bills need the same due date, one currency has to be agreed, and a company with little cash may like the present way better. Tax offices also look at sums that are set off between related companies.',
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Net sum of each company, which add to nil`),
      step(1, `Dollars sent: ${th(x.before)} thousand before and ${th(x.after)} thousand after netting`),
      step(1, `Transfer costs saved: US $ ${plain(total)}`),
      step(1, `Net sum covered at the forward ${receives ? 'bid' : 'ask'} of ₹ ${r4(rate)}`),
      step(1, `Rupees fixed: ${inr(sum)}`),
      step(1, `Spread no longer lost on the sum that offsets itself: ${inr(lost)}`),
      step(1, 'Two limits, such as the open net sum and exchange control law'),
    ],
    watch: [
      'A row shows payments and a column shows receipts. Check that the net sums add to nil.',
      'Count each net payment once. What one company sends, another one gets.',
      'Netting removes payments, not the risk of the sum that is left.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const towns = (s.prompt.tables?.[0]?.head ?? []).slice(1);
  const m = towns.map((t) => printedRow(s, t));
  const f = printedQuote(s, '3 months forward');
  const fee = grab(s, /costs ([\d.]+)% of the sum/);
  const col = (j: number) => m.reduce((a, r) => a + (r[j] as number), 0);
  const row = (i: number) => (m[i] as number[]).reduce((a, b) => a + b, 0);
  const all = towns.reduce((a, _, i) => a + row(i), 0);
  const sent = towns.reduce((a, _, i) => a + Math.max(row(i) - col(i), 0), 0);
  const net = (col(0) - row(0)) * 1000;
  // Old way: all receipts at the bid less all payments at the ask.
  const old = col(0) * 1000 * f.bid - row(0) * 1000 * f.ask;
  const now = net > 0 ? net * f.bid : net * f.ask;
  return towns.length === 4 && agrees(s, { before: all, after: sent, open: Math.abs(col(0) - row(0)), saving: near((all - sent) * 10 * fee), sum: near(Math.abs(now)), lost: near(now - old) });
}

export const nettingUnit = unitsFor('R18')(3, 'One pool for four companies', 'Netting in a group: net sums, transfer costs saved, cover for the net sum alone, and the limits of netting', { build: patient(build, 800), verify });
