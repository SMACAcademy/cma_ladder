/** A44.d1 and A44.d3: the accounts of a firm on the retirement of a partner, with a loan, and with cash brought in to pay in full. */
import { capitalsInRatio, changeInShares, gainingRatio, ratioText, revaluationProfit, shareOut } from '@/engine/accounting/partnership';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { asked, balanceSheet, grab, listed, money, partnersAccount, partnersTable, people, ratioIn, row, rowIf, sum } from './A42.kit';
import { account, agrees, clean, figure, inr, num, pickFirm, step, unitsFor } from './kit';

const unitOf = unitsFor('A44');
const at = (xs: readonly number[], i: number) => xs[i] ?? 0;
export const r2 = (o: Record<string, number>) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, Math.round(v * 100) / 100]));
/** The other two places of three. */
export const others = (who: number): [number, number] => (who === 0 ? [1, 2] : who === 1 ? [0, 2] : [0, 1]);
const only = (who: number, x: number): number[] => [0, 1, 2].map((i) => (i === who ? x : 0));

const OLD = [[5, 3, 2], [3, 2, 1], [4, 3, 1], [2, 2, 1], [4, 3, 2], [2, 1, 1]] as const;
const NEW = [[3, 2], [1, 1], [2, 1], [4, 3], [5, 3]] as const;

/** Ratios for a retirement in which both of the others gain. */
export function pickRatios(rng: Rng): { old: number[]; who: number; pair: number[]; now: number[]; pay: number[] } | null {
  const old = [...rng.pick(OLD)] as number[];
  const pair = [...rng.pick(NEW)] as number[];
  const who = rng.int(0, 2);
  const [i, j] = others(who);
  const now = [0, 0, 0];
  now[i] = at(pair, 0);
  now[j] = at(pair, 1);
  const cut = changeInShares(old, now);
  if ([i, j].some((x) => (cut[x]?.numerator ?? 0) >= 0)) return null;
  return { old, who, pair, now, pay: gainingRatio(old, now) };
}
/** The place of the partner who retires, read from the question. */
const goneIn = (s: DeskSheet, names: readonly string[]) => names.indexOf(/\n?On 31 March 2026 (\w+) retires/.exec(s.prompt.text)?.[1] ?? '');
const namesIn = (s: DeskSheet): string[] => /^(\w+), (\w+) and (\w+)/.exec(s.prompt.text)?.slice(1) ?? [];

// ---------------------------------------------------------------- d1

function sheetFigure(s: DeskSheet, label: string): number {
  for (const r of s.prompt.tables?.[0]?.rows ?? []) for (const c of [0, 2]) if (r[c] === label) return Number((r[c + 1] ?? '').replace(/[^\d]/g, ''));
  return NaN;
}

function buildLoan(rng: Rng): DeskSheet | null {
  const p = pickRatios(rng);
  if (!p) return null;
  const { old, who, pair, now, pay } = p;
  const [i, j] = others(who);
  const names = people(rng, 3) as [string, string, string];
  const leaver = names[who] as string;
  const so = sum(old);
  const capital = [rng.step(2_00_000, 3_20_000, 10_000), rng.step(1_40_000, 2_60_000, 10_000), rng.step(1_00_000, 2_00_000, 10_000)];
  const reserve = so * rng.step(5000, 12_000, 1000);
  const creditors = rng.step(50_000, 1_10_000, 5000);
  const [bank, machinery, stock, debtors] = [rng.step(80_000, 1_40_000, 5000), rng.step(80_000, 1_40_000, 5000), rng.step(70_000, 1_20_000, 5000), rng.step(60_000, 1_20_000, 5000)];
  const building = sum(capital) + reserve + creditors - bank - machinery - stock - debtors;
  const [wear, slow, doubtful] = [(machinery * 10) / 100, rng.step(3000, 9000, 500), (debtors * 5) / 100];
  const less = rng.step(1000, 5000, 500);
  const up = wear + slow + doubtful - less + 100 * so * rng.int(30, 90);
  const gain = revaluationProfit({ assets: [up, -wear, -slow, -doubtful], liabilities: [-less] });
  const goodwill = 10 * so * sum(pair) * rng.step(100, 1200, 50);
  const share = (goodwill * at(old, who)) / so;
  const debit = shareOut(share, pay);
  const [res, rev] = [shareOut(reserve, old), shareOut(gain, old)];
  const before = [0, 1, 2].map((x) => at(capital, x) + at(res, x) + at(rev, x) + (x === who ? share : -at(debit, x)));
  const due = at(before, who);
  const cash = rng.step(40_000, 70_000, 5000);
  const loan = due - cash;
  if (building < 1_00_000 || goodwill < 80_000 || goodwill > 3_60_000 || !clean(...before, ...res, ...rev, share, at(debit, i), at(debit, j), loan, wear, doubtful, up)) return null;
  const total = at(before, i) + at(before, j) + loan + creditors - less;
  const newDebit = (o: Record<string, number>, x: number) => at(capital, x) + at(res, x) + ((o.gain ?? 0) * at(old, x)) / so;

  return {
    prompt: {
      text: `${listed(names)} are partners in ${pickFirm(rng)} and share profits ${ratioText(old)}. Their balance sheet is given below. On 31 March 2026 ${leaver} retires. ${names[i]} and ${names[j]} go on and will share profits ${ratioText(pair)}. The terms are:\n- The building is worth ${inr(building + up)}. Machinery is reduced by 10%, and stock by ${inr(slow)}.\n- A provision of 5% is made for doubtful debts. Creditors for ${inr(less)} will never claim their money, and this amount is written back.\n- The goodwill of the firm is valued at ${inr(goodwill)}.\n- ${leaver} is paid ${inr(cash)} at once from the bank. The rest becomes a loan.\n\nPrepare (a) the Revaluation Account, (b) the partners’ capital accounts and (c) the balance sheet after the retirement.`,
      tables: [asked(balanceSheet('Balance sheet on 31 March 2026, before the retirement', [['Creditors', creditors], ['General reserve', reserve], ...names.map((n, x): [string, number] => [`Capital: ${n}`, at(capital, x)])], [['Bank', bank], ['Debtors', debtors], ['Stock', stock], ['Machinery', machinery], ['Building', building]]))],
    },
    conventions: ['Capitals fluctuate. The reserve is credited to all partners.', 'Goodwill is not shown in the books. It is adjusted between the partners.'],
    checkpoints: [
      money('gain', 'Profit on revaluation', gain, 'Two gains and three losses. A debt that need not be paid is a gain.'),
      money('due', `Total amount due to ${leaver}`, due, 'Capital, reserve, revaluation and the share in the goodwill.', (o) => newDebit(o, who) + share),
      money('first', `Closing capital of ${names[i]}`, at(before, i), 'The goodwill is debited in the gaining ratio, new share less old share.', (o) => newDebit(o, i) - at(debit, i)),
      money('second', `Closing capital of ${names[j]}`, at(before, j), 'The same steps for the other partner who stays.', (o) => newDebit(o, j) - at(debit, j)),
      money('total', 'Total of the new balance sheet', total, 'Two capitals, the loan and the creditors on one side.', (o) => (o.first ?? 0) + (o.second ?? 0) + (o.due ?? 0) - cash + creditors - less),
    ],
    answer: [
      {
        text: '**(a)**',
        tables: [account('Revaluation Account', ['₹'], [['To Machinery', wear], ['To Stock', slow], ['To Provision for doubtful debts', doubtful], ...names.map((n, x): [string, number] => [`To Capital: ${n}`, at(rev, x)])], [['By Building', up], ['By Creditors', less]])],
      },
      {
        text: '**(b)**',
        tables: [
          partnersAccount('Partners’ Capital Accounts (₹)', names, [
            row(`To ${leaver}’s Capital A/c, goodwill`, debit), row('To Bank', only(who, cash)), row(`To ${leaver}’s Loan A/c`, only(who, loan)),
          ], [
            row('By Balance b/d', capital), row('By General reserve', res), row('By Revaluation A/c, profit', rev), row('By Other partners’ Capital A/c, goodwill', only(who, share)),
          ]),
        ],
      },
      {
        text: '**(c)**',
        tables: [
          balanceSheet('Balance sheet on 31 March 2026, after the retirement', [['Creditors', creditors - less], [`Loan from ${leaver}`, loan], [`Capital: ${names[i]}`, at(before, i)], [`Capital: ${names[j]}`, at(before, j)]], [
            ['Bank', bank - cash], [`Debtors ${num(debtors)} less provision ${num(doubtful)}`, debtors - doubtful], ['Stock', stock - slow], ['Machinery', machinery - wear], ['Building', building + up],
          ]),
        ],
      },
      {
        text: [
          '**Working notes**',
          `1. Profit on revaluation: ${inr(up)} + ${inr(less)} − ${inr(wear)} − ${inr(slow)} − ${inr(doubtful)} = ${inr(gain)}.`,
          `2. Gained: ${names[i]} ${at(now, i)}/${sum(pair)} − ${at(old, i)}/${so}, ${names[j]} ${at(now, j)}/${sum(pair)} − ${at(old, j)}/${so}. Gaining ratio ${ratioText([at(pay, i), at(pay, j)])}.`,
          `3. Goodwill of ${leaver}: ${inr(goodwill)} × ${at(old, who)}/${so} = ${inr(share)}, debited ${inr(at(debit, i))} and ${inr(at(debit, j))}.`,
          `4. Due to ${leaver}: ${inr(due)}. Paid: ${inr(cash)}. Loan: ${inr(loan)}.`,
          `5. Total of the new balance sheet: ${inr(total)}.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, 'Revaluation Account with two gains and three losses on the right sides'),
      step(0.5, `Profit of ${inr(gain)} shared ${ratioText(old)} among all three partners`),
      step(1, 'Gaining ratio worked out from the old and the new shares'),
      step(1, `Goodwill of ${inr(share)} credited to ${leaver} and debited to those who gain`),
      step(1, 'Capital accounts: reserve and opening balances of all three'),
      step(1, `Account of ${leaver} closed: ${inr(cash)} paid and ${inr(loan)} moved to the loan`),
      step(1, 'New balance sheet with the assets and debts at their new values'),
      step(0.5, `Both sides agree at ${inr(total)}`),
    ],
    watch: [
      `${leaver} has a share in the revaluation and the reserve. Neither is divided in the new ratio.`,
      'The goodwill is paid by those who gain, in the gaining ratio, and it does not appear among the assets.',
      'The loan of a retired partner is shown apart from the capitals.',
    ],
  };
}

function verifyLoan(s: DeskSheet): boolean {
  const g = (re: RegExp) => grab(s, re);
  const f = (l: string) => sheetFigure(s, l);
  const names = namesIn(s);
  const who = goneIn(s, names);
  const [o, w] = [ratioIn(s, 0), ratioIn(s, 1)];
  const written = g(/Creditors for ₹ ([\d,]+)/);
  const gain = g(/building is worth ₹ ([\d,]+)/) - f('Building') + written - f('Machinery') / 10 - g(/stock by ₹ ([\d,]+)/) - f('Debtors') / 20;
  const value = g(/valued at ₹ ([\d,]+)/);
  const base = names.map((n, x) => f(`Capital: ${n}`) + ((f('General reserve') + gain) * at(o, x)) / sum(o));
  // Each share in the goodwill before and after: the difference is the entry.
  const [i, j] = others(who);
  const after = (x: number, k: number) => at(base, x) + value * (at(o, x) / sum(o) - at(w, k) / sum(w));
  const due = at(base, who) + (value * at(o, who)) / sum(o);
  const assets = f('Bank') + f('Debtors') + f('Stock') + f('Machinery') + f('Building') + gain - written - g(/is paid ₹ ([\d,]+)/);
  return agrees(s, r2({ gain, due, first: after(i, 0), second: after(j, 1), total: assets }));
}

export const loanUnit = unitOf(1, 'A partner retires and is owed a loan', 'A Revaluation Account, capital accounts and a balance sheet', { build: buildLoan, verify: verifyLoan });

// ---------------------------------------------------------------- d3

const L = { capital: 'Capital, all other entries made' } as const;

function buildCash(rng: Rng): DeskSheet | null {
  const p = pickRatios(rng);
  if (!p) return null;
  const { old, who, pair, pay } = p;
  const [i, j] = others(who);
  const names = people(rng, 3) as [string, string, string];
  const leaver = names[who] as string;
  const so = sum(old);
  const total = sum(pair) * rng.step(60_000, 1_40_000, 1000);
  const wanted = shareOut(total, pair);
  const bring = [rng.step(20_000, 80_000, 1000), rng.step(15_000, 70_000, 1000)];
  const reserve = so * rng.step(4000, 10_000, 1000);
  const goodwill = 10 * so * sum(pair) * rng.step(100, 1200, 50);
  const share = (goodwill * at(old, who)) / so;
  const debit = shareOut(share, pay);
  const res = shareOut(reserve, old);
  const capital = [0, 0, 0];
  capital[who] = rng.step(80_000, 1_80_000, 5000);
  capital[i] = at(wanted, 0) - at(bring, 0) - at(res, i) + at(debit, i);
  capital[j] = at(wanted, 1) - at(bring, 1) - at(res, j) + at(debit, j);
  const due = at(capital, who) + at(res, who) + share;
  const least = rng.step(15_000, 40_000, 5000);
  const bank = due + least - sum(bring);
  if (!clean(...capital, ...res, at(debit, i), at(debit, j), share, due, bank) || bank < 20_000 || goodwill < 80_000 || goodwill > 3_60_000 || Math.min(...capital) < 50_000 || bring[0] === bring[1]) return null;
  const have = [at(wanted, 0) - at(bring, 0), at(wanted, 1) - at(bring, 1)];
  const { change } = capitalsInRatio(sum(have) + sum(bring), pair, have);
  if (at(change, 0) !== at(bring, 0)) return null;
  const cashIn = [0, 0, 0];
  cashIn[i] = at(bring, 0);
  cashIn[j] = at(bring, 1);

  return {
    prompt: {
      text: `${listed(names)} are partners in ${pickFirm(rng)} and share profits ${ratioText(old)}. On 31 March 2026 ${leaver} retires. ${names[i]} and ${names[j]} go on and will share profits ${ratioText(pair)}. The capitals below are after the revaluation of assets and all other entries, except these two:\n- There is a general reserve of ${inr(reserve)}, which is now divided.\n- The goodwill of the firm is valued at ${inr(goodwill)}. It is adjusted between the partners and not shown in the books.\n\nThe bank balance is ${inr(bank)}. ${leaver} is to be paid in full on the same day, and ${inr(least)} has to remain in the bank. ${names[i]} and ${names[j]} bring in the cash that is missing, in such a way that their capitals are then in their new profit-sharing ratio.\n\nPrepare (a) the partners’ capital accounts and (b) the Bank Account.`,
      tables: [partnersTable(names, [[L.capital, ...capital]], 'Amounts in ₹')],
    },
    conventions: ['Capitals fluctuate. All cash passes through the bank.'],
    checkpoints: [
      money('share', `Goodwill credited to ${leaver}`, share, 'Only the share of the partner who leaves.'),
      money('due', `Amount paid to ${leaver}`, due, 'Capital, reserve and goodwill.', (o) => at(capital, who) + at(res, who) + (o.share ?? 0)),
      money('missing', 'Cash that has to be brought in', sum(bring), 'The payment and the balance to be kept, less what is in the bank.', (o) => (o.due ?? 0) + least - bank),
      money('first', `Cash brought in by ${names[i]}`, at(bring, 0), 'Add the missing cash to the two capitals, divide in the new ratio, and compare.', (o) => ((at(capital, i) + at(capital, j) + at(res, i) + at(res, j) - (o.share ?? 0) + (o.missing ?? 0)) * at(pair, 0)) / sum(pair) - (at(capital, i) + at(res, i) - ((o.share ?? 0) * at(pay, i)) / sum(pay))),
      money('second', `Cash brought in by ${names[j]}`, at(bring, 1), 'What is left of the missing cash.', (o) => (o.missing ?? 0) - (o.first ?? 0)),
    ],
    answer: [
      {
        text: '**(a)**',
        tables: [
          partnersAccount('Partners’ Capital Accounts (₹)', names, [row(`To ${leaver}’s Capital A/c, goodwill`, debit), row('To Bank', only(who, due))], [
            row('By Balance b/d', capital), row('By General reserve', res), row('By Other partners’ Capital A/c, goodwill', only(who, share)), ...rowIf('By Bank', cashIn),
          ]),
        ],
      },
      {
        text: '**(b)**',
        tables: [account('Bank Account', ['₹'], [['To Balance b/d', bank], [`To ${names[i]}’s Capital A/c`, at(bring, 0)], [`To ${names[j]}’s Capital A/c`, at(bring, 1)]], [[`By ${leaver}’s Capital A/c`, due], ['By Balance c/d', least]])],
      },
      {
        text: [
          '**Working notes**',
          `1. Goodwill of ${leaver}: ${inr(goodwill)} × ${at(old, who)}/${so} = ${inr(share)}. Gaining ratio ${ratioText([at(pay, i), at(pay, j)])}: ${names[i]} ${inr(at(debit, i))}, ${names[j]} ${inr(at(debit, j))}.`,
          `2. Due to ${leaver}: ${inr(at(capital, who))} + ${inr(at(res, who))} + ${inr(share)} = ${inr(due)}.`,
          `3. Cash missing: ${inr(due)} + ${inr(least)} − ${inr(bank)} = ${inr(sum(bring))}.`,
          `4. Capitals before the cash: ${names[i]} ${inr(at(have, 0))}, ${names[j]} ${inr(at(have, 1))}. New total: ${inr(sum(have))} + ${inr(sum(bring))} = ${inr(total)}.`,
          `5. Divided ${ratioText(pair)}: ${inr(at(wanted, 0))} and ${inr(at(wanted, 1))}. To be brought in: ${inr(at(bring, 0))} and ${inr(at(bring, 1))}.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Goodwill of ${inr(share)} credited to ${leaver}`),
      step(1, 'Goodwill debited to the other two in the gaining ratio, and the reserve credited in the old ratio'),
      step(1, `Amount due of ${inr(due)}`),
      step(1, `Missing cash of ${inr(sum(bring))}, with the balance that has to remain`),
      step(1, `New total capital of ${inr(total)}, divided ${ratioText(pair)}`),
      step(1, `Cash of ${inr(at(bring, 0))} and ${inr(at(bring, 1))} entered in the capital accounts`),
      step(1, `Bank Account closed with ${inr(least)}`),
    ],
    watch: [
      'The capitals must be in the new ratio. The cash that is brought in need not be.',
      'Do not forget the balance that has to remain in the bank.',
      'Goodwill moves in the gaining ratio, and the reserve in the old ratio.',
    ],
  };
}

function verifyCash(s: DeskSheet): boolean {
  const g = (re: RegExp) => grab(s, re);
  const names = namesIn(s);
  const who = goneIn(s, names);
  const [o, w] = [ratioIn(s, 0), ratioIn(s, 1)];
  const [value, reserve, bank, least] = [g(/valued at ₹ ([\d,]+)/), g(/reserve of ₹ ([\d,]+)/), g(/balance is ₹ ([\d,]+)/), g(/and ₹ ([\d,]+) has to remain/)];
  const cap = [1, 2, 3].map((c) => figure(s, L.capital, c));
  const part = at(o, who) / sum(o);
  const due = at(cap, who) + reserve * part + value * part;
  const missing = due + least - bank;
  // The capitals after the payment: all that the partners own, less what was paid, plus what came in.
  const all = sum(cap) + reserve - due + missing;
  const cash = others(who).map((x, k) => (all * at(w, k)) / sum(w) - at(cap, x) - (reserve * at(o, x)) / sum(o) + value * (at(w, k) / sum(w) - at(o, x) / sum(o)));
  return agrees(s, r2({ share: value * part, due, missing, first: at(cash, 0), second: at(cash, 1) }));
}

export const cashUnit = unitOf(3, 'A retiring partner is paid in full', 'Capital accounts fitted to the new ratio, and the Bank Account', { build: buildCash, verify: verifyCash });
