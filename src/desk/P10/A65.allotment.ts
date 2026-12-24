/** A65.d1: an issue taken up by three groups of applicants. A65.d4: interest on calls in arrears and in advance. */
import { interestOnCalls, splitApplicationMoney } from '@/engine/accounting/shareCapital';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { grab, inText, journal, money, pickCompany, pickTwoPeople, sharesInText, working } from './company.kit';
import { agrees, clean, figure, inr, num, step, unitsFor } from './kit';

const unitOf = unitsFor('A65');
const GROUPS = ['First', 'Second', 'Third'] as const;

// ---------------------------------------------------------------- A65.d1

function buildGroups(rng: Rng): DeskSheet | null {
  const k = rng.pick([1, 10]);
  const [a, b, premium] = [rng.int(2, 3), rng.int(1, 3), rng.int(1, 4)];
  const unit = (1000 * rng.int(1, 5)) / (k === 10 ? 5 : 1);
  const rows = [
    { applied: unit * rng.int(3, 9), allotted: 0 },
    { applied: 2 * unit * rng.int(5, 12), allotted: 0 },
    { applied: 40 * unit, allotted: (40 * unit) / rng.pick([5, 8, 10]) },
  ] as [G, G, G];
  rows[0].allotted = rows[0].applied;
  rows[1].allotted = rows[1].applied / 2;
  const [application, allotment, call] = [a * k, (b + premium) * k, (10 - a - b) * k];
  const uses = rows.map((g) => splitApplicationMoney(g, { application, allotment, calls: [call] }, true)) as [U, U, U];
  const sum = (f: (u: U) => number) => uses.reduce((x, u) => x + f(u), 0);
  const [applied, shares] = [rows.reduce((x, g) => x + g.applied, 0), rows.reduce((x, g) => x + g.allotted, 0)];
  const [received, used, toAllotment, toCalls, refund] = [sum((u) => u.received), sum((u) => u.onApplication), sum((u) => u.toAllotment), sum((u) => u.toCalls), sum((u) => u.refund)];
  if (uses[1].toCalls > 0 || uses[1].refund > 0 || toCalls <= 0 || refund <= 0) return null;
  const [due, callDue] = [shares * allotment, shares * call];
  const [cashAllot, cashCall] = [due - toAllotment, callDue - toCalls];
  if (!clean(cashAllot, cashCall)) return null;
  const company = pickCompany(rng);
  return {
    prompt: {
      text: `${company} offered ${num(shares)} equity shares of ${inr(10 * k)} each at a premium of ${inr(premium * k)}. ${inr(application)} a share was payable on application, ${inr(allotment)} on allotment with the premium, and ${inr(call)} on the first and final call. Applications came in for ${num(applied)} shares, and the Board allotted the shares as shown.\n\nAll money due was received on time. Prepare a statement that shows how the application money of each group was used, and pass the journal entries, bank entries included.`,
      tables: [working('Applications and allotment', ['Group', 'Shares applied for', 'Shares allotted'], GROUPS.map((g, i) => [g, (rows[i] as G).applied, (rows[i] as G).allotted]))],
    },
    conventions: ['Excess application money is kept for allotment and then for the call. What is left after both is returned.', 'Money kept for the call is held in a Calls in Advance Account. No interest is paid on it.'],
    checkpoints: [
      money('toAllotment', 'Excess application money used on allotment', toAllotment, 'Work group by group. No group can use more than its own allotment money.'),
      money('toCalls', 'Calls in advance', toCalls, 'Only a group with more excess than its allotment money has something left for the call.'),
      money('refund', 'Money returned to applicants', refund, 'Application money received, less what the shares allotted needed, less the two sums kept.', (own) => received - used - (own.toAllotment ?? 0) - (own.toCalls ?? 0)),
      money('cashAllot', 'Cash received on allotment', cashAllot, 'Allotment money on all the shares, less what was kept for it.', (own) => due - (own.toAllotment ?? 0)),
      money('cashCall', 'Cash received on the call', cashCall, 'The call on all the shares, less calls in advance.', (own) => callDue - (own.toCalls ?? 0)),
    ],
    answer: [
      {
        text: '**Use of application money, in rupees**',
        tables: [
          working('Statement by group', ['Particulars', ...GROUPS, 'Total'], [
            ['Received', ...uses.map((u) => u.received), received],
            [`Application money on shares allotted, at ${inr(application)}`, ...uses.map((u) => u.onApplication), used],
            ['Excess', ...uses.map((u) => u.excess), sum((u) => u.excess)],
            [`Allotment money due, at ${inr(allotment)}`, ...uses.map((u) => u.allotmentDue), due],
            ['Excess used on allotment', ...uses.map((u) => u.toAllotment), toAllotment],
            ['Calls in advance', ...uses.map((u) => u.toCalls), toCalls],
            ['**Returned**', ...uses.map((u) => u.refund), refund],
            ['**Cash to come on allotment**', ...uses.map((u) => u.allotmentLeft), cashAllot],
          ]),
        ],
      },
      {
        text: `**Journal**`,
        tables: [
          journal(`Journal of ${company}`, [
            { dr: [['Bank', received]], cr: [['Share Application', received]], being: `application money on ${num(applied)} shares received` },
            { dr: [['Share Application', received]], cr: [['Equity Share Capital', used], ['Share Allotment', toAllotment], ['Calls in Advance', toCalls], ['Bank', refund]], being: 'application money taken to capital, kept for later dues, and the rest returned' },
            { dr: [['Share Allotment', due]], cr: [['Equity Share Capital', shares * b * k], ['Securities Premium', shares * premium * k]], being: `allotment money due on ${num(shares)} shares` },
            { dr: [['Bank', cashAllot]], cr: [['Share Allotment', cashAllot]], being: 'balance of the allotment money received' },
            { dr: [['Share First and Final Call', callDue]], cr: [['Equity Share Capital', callDue]], being: `call due on ${num(shares)} shares` },
            { dr: [['Bank', cashCall], ['Calls in Advance', toCalls]], cr: [['Share First and Final Call', callDue]], being: 'call money received, and calls in advance adjusted' },
          ]),
        ],
      },
    ],
    guide: [
      step(1, 'Statement with a column for each group, and the application money split between shares allotted and excess'),
      step(1, `Excess used on allotment: ${inr(uses[1].toAllotment)} for the second group and ${inr(uses[2].toAllotment)} for the third`),
      step(1, `Third group: ${inr(toCalls)} kept for the call and ${inr(refund)} returned`),
      step(1, 'Entry that closes the Share Application Account, with four credits'),
      step(1, `Allotment entry with the premium of ${inr(shares * premium * k)} credited apart`),
      step(1, `Cash of ${inr(cashAllot)} received on allotment`),
      step(1, `Call entry, and its receipt: ${inr(cashCall)} in cash and the rest from calls in advance`),
    ],
    watch: [
      'Do not set the excess of one group against the dues of another.',
      'The premium is part of the allotment money, so it takes a part of the excess.',
      'Calls in advance are not capital until the call is made.',
    ],
  };
}
interface G { applied: number; allotted: number }
type U = ReturnType<typeof splitApplicationMoney>;

export const groupsUnit = unitOf(1, 'Three groups of applicants', 'Statement of the use of application money, and the journal', {
  build: buildGroups,
  verify(s) {
    const [, , app = NaN, all = NaN, call = NaN] = inText(s);
    const g = GROUPS.map((x) => [figure(s, x), figure(s, x, 2)] as [number, number]);
    const over = g.map(([p, q]) => (p - q) * app);
    const toAllotment = g.reduce((x, [, q], i) => x + Math.min(over[i] as number, q * all), 0);
    const toCalls = g.reduce((x, [, q], i) => x + Math.min(Math.max(0, (over[i] as number) - q * all), q * call), 0);
    const shares = g.reduce((x, [, q]) => x + q, 0);
    return agrees(s, {
      toAllotment, toCalls,
      refund: g.reduce((x, [, q], i) => x + Math.max(0, (over[i] as number) - q * (all + call)), 0),
      cashAllot: shares * all - toAllotment,
      cashCall: shares * call - toCalls,
    });
  },
});

// ---------------------------------------------------------------- A65.d4

const DATES = ['1 May 2026', '1 June 2026', '1 July 2026', '1 August 2026', '1 September 2026', '1 October 2026', '1 November 2026', '1 December 2026', '1 January 2027'] as const;

function buildInterest(rng: Rng): DeskSheet | null {
  const shares = 1000 * rng.int(10, 40);
  const [first, last] = [rng.pick([20, 25, 30]), rng.pick([20, 30, 40])];
  if (first === last) return null;
  const [late, early] = [100 * rng.int(4, 18), 100 * rng.int(4, 18)];
  const start = rng.int(0, 2);
  const gap = rng.int(3, 5);
  const wait = rng.int(1, gap - 1);
  const [arrears, advance] = [late * first, early * last];
  const own = rng.bool();
  const r = own ? rng.pick([[8, 6], [9, 8], [6, 5]] as const) : ([10, 12] as const);
  const [earned, owed] = [interestOnCalls(arrears, r[0], wait), interestOnCalls(advance, r[1], gap)];
  if (!clean(earned, owed) || Math.min(earned, owed) < 150 || late === early || earned === owed) return null;
  const [d1, d2, d3] = [DATES[start], DATES[start + wait], DATES[start + gap]] as [string, string, string];
  const company = pickCompany(rng);
  const [a, b] = pickTwoPeople(rng);
  const net = owed - earned;
  const [due1, due2] = [shares * first, shares * last];
  const cash1 = due1 - arrears + advance;
  const cash2 = due2 - advance;
  return {
    prompt: {
      text: `${company} has ${num(shares)} equity shares of ${inr(100)} each. A first call of ${inr(first)} a share fell due on ${d1}, and a second and final call of ${inr(last)} a share on ${d3}.\n\n${a}, who holds ${num(late)} shares, did not pay the first call on ${d1}, but paid it with interest on ${d2}. ${b}, who holds ${num(early)} shares, paid the second call along with the first on ${d1}. Interest on it was paid to ${b} in cash on ${d3}. All other money was received when due.\n\n${own ? `The articles fix interest at ${r[0]}% a year on calls in arrears and at ${r[1]}% a year on calls in advance.` : 'The company has adopted Table F of the Companies Act. The Board charges and pays the highest rates that Table F allows without a decision of a general meeting.'} Pass the journal entries for both calls and for the interest, bank entries included.`,
    },
    conventions: ['Interest is simple and is worked by the month.', 'Calls in Arrears and Calls in Advance have accounts of their own.'],
    checkpoints: [
      money('cash1', `Cash received on ${d1}`, cash1, `The first call on all shares, less what ${a} did not pay, plus what ${b} paid early.`),
      money('earned', 'Interest on calls in arrears', earned, own ? 'The articles have two rates. Take the one for late calls, for the months of delay.' : 'Table F has two rates. Take the one for late calls, for the months of delay.'),
      money('late', `Cash received from ${a} on ${d2}`, arrears + earned, 'The call and the interest on it.', (x) => arrears + (x.earned ?? 0)),
      money('owed', 'Interest on calls in advance', owed, 'From the day the money came in to the day the second call fell due.'),
      money('cash2', `Cash received on ${d3}`, cash2, 'One holder had paid this call already. The interest is a payment, not a smaller receipt.', (x) => due2 - Math.max(0, (x.cash1 ?? 0) - due1 + arrears)),
    ],
    answer: [
      {
        text: [
          '**Working**',
          `Unpaid by ${a}: ${num(late)} × ${inr(first)} = ${inr(arrears)}. Interest for ${wait} ${wait === 1 ? 'month' : 'months'} at ${r[0]}%: ${inr(earned)}.`,
          `Paid early by ${b}: ${num(early)} × ${inr(last)} = ${inr(advance)}. Interest for ${gap} months at ${r[1]}%: ${inr(owed)}.`,
          `Cash on ${d1}: ${num(due1)} − ${num(arrears)} + ${num(advance)} = ${inr(cash1)}.`,
          `Cash on ${d3}: ${num(due2)} − ${num(advance)} = ${inr(cash2)}.`,
        ].join('\n'),
      },
      {
        text: '**Journal**',
        tables: [
          journal(`Journal of ${company}`, [
            { on: d1, dr: [['Share First Call', due1]], cr: [['Equity Share Capital', due1]], being: `first call due on ${num(shares)} shares` },
            { on: d1, dr: [['Bank', cash1], ['Calls in Arrears', arrears]], cr: [['Share First Call', due1], ['Calls in Advance', advance]], being: 'first call received but for one holder, and the second call received early from another' },
            { on: d2, dr: [[a, earned]], cr: [['Interest on Calls in Arrears', earned]], being: `interest charged at ${r[0]}% for ${wait} ${wait === 1 ? 'month' : 'months'}` },
            { on: d2, dr: [['Bank', arrears + earned]], cr: [['Calls in Arrears', arrears], [a, earned]], being: 'first call received late, with interest' },
            { on: d3, dr: [['Share Second and Final Call', due2]], cr: [['Equity Share Capital', due2]], being: `second call due on ${num(shares)} shares` },
            { on: d3, dr: [['Bank', cash2], ['Calls in Advance', advance]], cr: [['Share Second and Final Call', due2]], being: 'second call received, and the early payment adjusted' },
            { on: d3, dr: [['Interest on Calls in Advance', owed]], cr: [[b, owed]], being: `interest allowed at ${r[1]}% for ${gap} months` },
            { on: d3, dr: [[b, owed]], cr: [['Bank', owed]], being: 'interest paid' },
          ]),
        ],
      },
      { text: `**Effect on profit.** ${inr(owed)} is an expense and ${inr(earned)} is income: ${net > 0 ? `a net cost of ${inr(net)}` : `a net gain of ${inr(-net)}`}. Both go to the Statement of Profit and Loss.` },
    ],
    guide: [
      step(1, `First call of ${inr(due1)} made on all shares`),
      step(1, `Receipt on ${d1} with calls in arrears of ${inr(arrears)} and calls in advance of ${inr(advance)}`),
      step(1, `Interest on arrears of ${inr(earned)}, at ${r[0]}% for ${wait} ${wait === 1 ? 'month' : 'months'}`),
      step(1, `Receipt of ${inr(arrears + earned)} that clears the arrears`),
      step(1, `Second call made, and received with the early payment adjusted`),
      step(1, `Interest on the advance of ${inr(owed)}, at ${r[1]}% for ${gap} months`),
      step(1, 'Payment of that interest, and a narration under each entry'),
    ],
    watch: [
      own ? 'The articles come first. Table F is only for a company whose articles do not say otherwise.' : 'Table F has 10% for calls in arrears and 12% for calls in advance. Do not exchange them.',
      'Interest on an advance runs to the due date of the call, not to the end of the year.',
      'Interest is not part of the call. It never goes to Share Capital.',
    ],
  };
}

export const interestUnit = unitOf(4, 'One call paid late, one paid early', 'Journal for two calls, with interest on arrears and on an advance', {
  build: buildInterest,
  verify(s) {
    const [shares = NaN, late = NaN, early = NaN] = sharesInText(s);
    const [, first = NaN, last = NaN] = inText(s);
    const at = (re: RegExp) => (DATES as readonly string[]).indexOf(re.exec(s.prompt.text)?.[1] ?? '');
    const d1 = at(/a share fell due on (1 \w+ \d{4})/);
    const d2 = at(/with interest on (1 \w+ \d{4})/);
    const d3 = at(/in cash on (1 \w+ \d{4})/);
    const table = /Table F/.test(s.prompt.text);
    const [r1, r2] = table ? [10, 12] : [grab(s, /at (\d+)% a year on calls in arrears/), grab(s, /at (\d+)% a year on calls in advance/)];
    const [x, y] = [late * first, early * last];
    const earned = (x * r1 * (d2 - d1)) / 1200;
    return agrees(s, { cash1: shares * first - x + y, earned, late: x + earned, owed: (y * r2 * (d3 - d1)) / 1200, cash2: shares * last - y });
  },
});
