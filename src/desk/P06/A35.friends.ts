/** A35.d2 and A35.d4: accommodation bills that end in insolvency, and an acceptor who fails, in the books of both parties. */
import { secondBill } from '@/engine/accounting/bills';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { agents, grab, journal, journalGap, ledger, money, pickPair, rowsOf, whole } from './A36.kit';
import { agrees, figure, inr, step, unitsFor } from './kit';

const unitOf = unitsFor('A35');
const near = (x: number) => Math.round(x * 1e6) / 1e6;

// ---------------------------------------------------------------- d2: two accommodation bills

const L = { one: 'First bill, drawn by the first party on the second', got1: 'Received by the first party on discounting it', two: 'Second bill, drawn by the second party on the first', got2: 'Received by the second party on discounting it' } as const;
const SHARES = [[2, 1], [3, 2], [3, 1], [1, 1]] as const;

function buildFriends(rng: Rng): DeskSheet | null {
  const [A, B] = agents(rng, 2) as [string, string];
  const ratio = rng.pick(SHARES);
  const share = ratio[0] / (ratio[0] + ratio[1]);
  const paise = rng.pick([25, 30, 40, 45, 60]);
  const [x, d1] = [rng.step(36_000, 84_000, 12_000), rng.step(480, 2400, 120)];
  const [y, d2] = [x + rng.step(12_000, 48_000, 12_000), rng.step(600, 3000, 120)];
  const s = secondBill(x, y, d2, share);
  const [sent1, off1, sent2, off2, owed, own] = [(x - d1) * (1 - share), d1 * (1 - share), s.remitted, d2 * share, s.owed, s.ownPartOfFirst].map(near) as [number, number, number, number, number, number];
  const paid = near((owed * paise) / 100);
  if (!whole(sent1, off1, sent2, off2, owed, paid) || sent2 < 3000) return null;
  const lost = owed - paid;
  const part = near(x * (1 - share));

  return {
    prompt: {
      text: `${A} and ${B} draw bills on each other to raise money. They share all proceeds and all discount in the ratio ${ratio[0]}:${ratio[1]}. ${A} is the first party. ${A} discounted the first bill and sent ${B} the agreed share. On its due date ${A} had no money. ${A} therefore accepted a second bill, which ${B} discounted. ${B} met the first bill and sent ${A} what was due out of the second. Before the second bill fell due ${A} became insolvent, and the estate paid ${paise} paise in the rupee. Prepare:\n(a) the account of ${B} in the books of ${A}, and\n(b) the account of ${A} in the books of ${B}.\n(c) Why must ${B} pay the full second bill to the bank? (1 mark)`,
      tables: [{ head: ['Particulars', '₹'], rows: rowsOf(L, { one: x, got1: x - d1, two: y, got2: y - d2 }) }],
    },
    conventions: [
      `The share of ${A} in the second proceeds first covers the part that ${A} owes on the first bill. The rest is sent to ${A}.`,
      `The other party is debited or credited with money and with a share of the discount. ${B} pays the second bill when ${A} fails.`,
    ],
    checkpoints: [
      money('sent1', `Sent to ${B} out of the first bill`, sent1, 'Share of the second party in the money received from the bank.'),
      money('sent2', `Sent to ${A} out of the second bill`, sent2, 'Share of the first party in the second proceeds, less that party’s part of the first bill.'),
      money('owed', `Owed by ${A} at the time of insolvency`, owed, 'Part of the first bill, money received from the second, and a share of its discount.', (o) => own + (o.sent2 ?? 0) + off2),
      money('paid', 'Paid by the estate', paid, 'Paise in the rupee on the whole claim.', (o) => ((o.owed ?? 0) * paise) / 100),
      money('lost', `Bad debt of ${B}`, lost, 'The part of the claim that is not paid.', (o) => (o.owed ?? 0) - (o.paid ?? 0)),
    ],
    answer: [
      {
        text: [
          '**Working notes**',
          `1. First bill: proceeds ${inr(x - d1)}, discount ${inr(d1)}. For ${B}: ${inr(sent1)} of money and ${inr(off1)} of discount, together ${inr(part)}.`,
          `2. Second bill: proceeds ${inr(y - d2)}, discount ${inr(d2)}. Share of ${A}: ${inr(near((y - d2) * share))} of money and ${inr(off2)} of discount.`,
          `3. Part of ${A} in the first bill: ${inr(x)} × ${ratio[0]} ÷ ${ratio[0] + ratio[1]} = ${inr(own)}. Sent to ${A}: ${inr(near((y - d2) * share))} − ${inr(own)} = ${inr(sent2)}.`,
          `4. Owed by ${A}: ${inr(own)} + ${inr(sent2)} + ${inr(off2)} = ${inr(owed)}. Check: ${inr(y)} × ${ratio[0]} ÷ ${ratio[0] + ratio[1]}.`,
          `5. Paid: ${inr(owed)} × ${paise}% = ${inr(paid)}. Not paid: ${inr(lost)}.`,
        ].join('\n'),
      },
      {
        text: `**(a)** In the books of ${A}`,
        tables: [ledger(`${B}’s Account`, [['To Bank A/c (share of first proceeds)', sent1], ['To Discount A/c', off1], ['To Bills Payable A/c (second bill)', y], ['To Bank A/c (paid by the estate)', paid], ['To Deficiency A/c', lost]], [['By Bills Receivable A/c (first bill)', x], ['By Bank A/c (share of second proceeds)', sent2], ['By Discount A/c', off2], ['By Bills Payable A/c (second bill dishonoured)', y]])],
      },
      {
        text: `**(b)** In the books of ${B}`,
        tables: [ledger(`${A}’s Account`, [['To Bills Payable A/c (first bill)', x], ['To Bank A/c (share of second proceeds)', sent2], ['To Discount A/c', off2], ['To Bank A/c (second bill dishonoured)', y]], [['By Bank A/c (share of first proceeds)', sent1], ['By Discount A/c', off1], ['By Bills Receivable A/c (second bill)', y], ['By Bank A/c (paid by the estate)', paid], ['By Bad Debts A/c', lost]])],
      },
      { text: `**(c)** ${B} drew the second bill and discounted it. The drawer answers to the bank if the acceptor fails, whatever the two had agreed between themselves.` },
    ],
    guide: [
      step(1, `First proceeds shared: ${inr(sent1)} and discount of ${inr(off1)} for ${B}`),
      step(1, `Second proceeds: ${inr(sent2)} sent to ${A}, after covering the first bill`),
      step(1, `Discount of ${inr(off2)} on the second bill charged to ${A}`),
      step(1, `Both bills in the account of ${B}, with the second one dishonoured`),
      step(1, `Both bills in the account of ${A}`),
      step(0.5, `Claim of ${inr(owed)}`),
      step(0.5, `Deficiency and bad debt, both ${inr(lost)}`),
      step(1, `Part (c): the drawer is liable to the bank`),
    ],
    watch: [
      'The bank wants the full bill. So each party owes a share of the bill, and not only of the money received.',
      `The claim is not the whole second bill. ${B} had the use of a part of it.`,
      'Bad Debts belongs to the books of the one who loses. In the books of the insolvent the same sum is a deficiency.',
    ],
  };
}

function verifyFriends(s: DeskSheet): boolean {
  const f = (k: keyof typeof L) => figure(s, L[k]);
  const [a, b] = [grab(s, /ratio (\d+):/), grab(s, /ratio \d+:(\d+)/)];
  const mine = (x: number) => (x * a) / (a + b);
  const owed = mine(f('two'));
  const paid = (owed * grab(s, /paid (\d+) paise/)) / 100;
  return agrees(s, { sent1: f('got1') - mine(f('got1')), sent2: mine(f('got2') - f('one')), owed, paid, lost: owed - paid });
}

export const friendsUnit = unitOf(2, 'Two accommodation bills and an insolvency', 'The account of each party in the books of the other', { build: buildFriends, verify: verifyFriends });

// ---------------------------------------------------------------- d4: an acceptor fails

const C = { open: 'Owed on open account', dis: 'First bill, discounted by the drawer, due today', end: 'Second bill, endorsed by the drawer to a supplier, due today', held: 'Third bill, in the hands of the drawer, due in two months', n1: 'Noting charges on the first bill, paid by the bank', n2: 'Noting charges on the second bill, paid by the supplier', back: 'Goods returned by the acceptor today, at invoice price' } as const;

function buildFails(rng: Rng): DeskSheet | null {
  const { F, A } = pickPair(rng);
  const C1 = agents(rng, 4).find((x) => x !== A) as string;
  const paise = rng.pick([25, 30, 35, 40, 45, 55]);
  const v = { open: rng.step(8000, 24_000, 500), dis: rng.step(24_000, 60_000, 1000), end: rng.step(15_000, 40_000, 1000), held: rng.step(12_000, 36_000, 1000), n1: rng.step(100, 300, 20), n2: rng.step(100, 300, 20), back: rng.step(2000, 7000, 500) };
  if (new Set([v.dis, v.end, v.held]).size < 3 || v.n1 === v.n2) return null;
  const claim = v.open + v.dis + v.end + v.held + v.n1 + v.n2 - v.back;
  const paid = (claim * paise) / 100;
  if (!whole(paid) || v.dis + v.n1 + v.end + v.n2 - paid < 5000) return null;
  const lost = claim - paid;
  const cash = v.dis + v.n1 + v.end + v.n2 - paid;

  return {
    prompt: {
      text: `${A} owes money to ${F} on open account and on three accepted bills. The second bill was endorsed to ${C1}. Today ${A} becomes insolvent, and the estate pays a first and final dividend of ${paise} paise in the rupee. Prepare:\n(a) the journal entries of ${F} from the dishonour to the dividend,\n(b) the account of ${A} in the books of ${F}, and\n(c) the account of ${F} in the books of ${A}.`,
      tables: [{ head: ['Particulars', '₹'], rows: rowsOf(C, v) }],
    },
    conventions: [
      'All three bills are treated as dishonoured. No interest is deducted for the bill that is not yet due.',
      `${F} pays the bank and ${C1} in full. The goods returned are of full value.`,
    ],
    checkpoints: [
      money('claim', `Total claim of ${F}`, claim, 'Open account, all three bills and both noting charges, less the goods returned.'),
      money('paid', 'Dividend received', paid, 'Paise in the rupee on the total claim.', (o) => ((o.claim ?? 0) * paise) / 100),
      money('lost', 'Bad debts', lost, 'What the estate does not pay.', (o) => (o.claim ?? 0) - (o.paid ?? 0)),
      money('cash', `Net payment by ${F}, after the dividend`, cash, 'Payments to the bank and to the supplier, less the dividend.', (o) => v.dis + v.n1 + v.end + v.n2 - (o.paid ?? 0)),
    ],
    answer: [
      {
        text: '**(a)**',
        tables: [
          journal(`Journal of ${F}`, [
            { dr: [[A, v.dis + v.n1]], cr: [['Bank', v.dis + v.n1]], why: 'Discounted bill dishonoured, with noting charges' },
            { dr: [[A, v.end + v.n2]], cr: [[C1, v.end + v.n2]], why: 'Endorsed bill dishonoured, with noting charges' },
            { dr: [[A, v.held]], cr: [['Bills Receivable', v.held]], why: 'Bill in hand treated as dishonoured' },
            { dr: [['Sales Returns', v.back]], cr: [[A, v.back]], why: 'Goods returned' },
            { dr: [[C1, v.end + v.n2]], cr: [['Bank', v.end + v.n2]], why: 'Endorsed bill and noting charges paid' },
            { dr: [['Bank', paid], ['Bad Debts', lost]], cr: [[A, claim]], why: `First and final dividend of ${paise} paise in the rupee` },
          ]),
        ],
      },
      { text: `**(b)** In the books of ${F}`, tables: [ledger(`${A}’s Account`, [['To Balance b/d', v.open], ['To Bank A/c (first bill, noting)', v.dis + v.n1], [`To ${C1} A/c (second bill, noting)`, v.end + v.n2], ['To Bills Receivable A/c (third bill)', v.held]], [['By Sales Returns A/c', v.back], ['By Bank A/c (dividend)', paid], ['By Bad Debts A/c', lost]])] },
      { text: `**(c)** In the books of ${A}`, tables: [ledger(`${F} Account`, [['To Purchases Returns A/c', v.back], ['To Bank A/c (dividend)', paid], ['To Deficiency A/c', lost]], [['By Balance b/d', v.open], ['By Bills Payable A/c (three bills)', v.dis + v.end + v.held], ['By Noting Charges A/c', v.n1 + v.n2]])] },
      { text: `Working: claim ${inr(claim)}; dividend ${inr(claim)} × ${paise}% = ${inr(paid)}; bad debts ${inr(lost)}. ${F} pays ${inr(v.dis + v.n1)} + ${inr(v.end + v.n2)} and receives ${inr(paid)}, so the net payment is ${inr(cash)}.` },
    ],
    guide: [
      step(1, 'Discounted bill and its noting charges credited to Bank'),
      step(1, `Endorsed bill and its noting charges credited to ${C1}`),
      step(1, 'Bill in hand brought back, although it is not yet due'),
      step(0.5, 'Goods returned deducted'),
      step(0.5, `Claim of ${inr(claim)}`),
      step(1, `Dividend of ${inr(paid)} and bad debts of ${inr(lost)}`),
      step(1, `Account of ${F} in the books of ${A}: bills payable and noting charges credited`),
      step(1, `Deficiency of ${inr(lost)} in the books of ${A}`),
    ],
    watch: [
      'A bill that falls due later is claimed now. An insolvent acceptor will not pay it in full.',
      `The noting charges were paid by others, but ${F} has to refund them and claims them from ${A}.`,
      `${A} records a deficiency, not a bad debt.`,
    ],
  };
}

function verifyFails(s: DeskSheet): boolean {
  const f = (k: keyof typeof C) => figure(s, C[k]);
  const outside = f('dis') + f('n1') + f('end') + f('n2');
  const claim = outside + f('held') + f('open') - f('back');
  const lost = claim * (1 - grab(s, /dividend of (\d+) paise/) / 100);
  const book = s.answer.flatMap((b) => b.tables ?? [])[0];
  return agrees(s, { claim, paid: claim - lost, lost, cash: outside - claim + lost }) && book !== undefined && journalGap(book) === 0;
}

export const failsUnit = unitOf(4, 'An acceptor becomes insolvent with three bills outstanding', 'Journal of the drawer, and the account of each party', { build: buildFails, verify: verifyFails });
