/** A45.d2 and A45.d3: the Joint Life Policy Account until a death, and the balance sheet of a firm after a death. */
import { policyAtSurrenderValue, policyOnDeath, ratioText, revaluationProfit, shareOut } from '@/engine/accounting/partnership';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { asked, balanceSheet, grab, listed, money, partnersAccount, people, ratioIn, row, sum } from './A42.kit';
import { others, pickRatios, r2 } from './A44.retirement';
import { DAYS } from './A45.estate';
import { account, agrees, clean, figure, inr, num, pickFirm, step, unitsFor } from './kit';

const unitOf = unitsFor('A45');
const at = (xs: readonly number[], i: number) => xs[i] ?? 0;
const namesIn = (s: DeskSheet): string[] => /^(\w+), (\w+) and (\w+)/.exec(s.prompt.text)?.slice(1) ?? [];
const deadIn = (s: DeskSheet) => namesIn(s).indexOf(/(\w+) dies on/.exec(s.prompt.text)?.[1] ?? '');
const only = (who: number, x: number): number[] => [0, 1, 2].map((i) => (i === who ? x : 0));

// ---------------------------------------------------------------- d2

const END = ['31 March 2024', '31 March 2025', '31 March 2026'] as const;

function buildYears(rng: Rng): DeskSheet | null {
  const names = people(rng, 3) as [string, string, string];
  const old = rng.pick([[5, 3, 2], [3, 2, 1], [2, 2, 1], [4, 3, 1], [2, 1, 1]] as const) as readonly number[];
  const s = sum(old);
  const who = rng.int(0, 2);
  const dead = names[who] as string;
  const premium = 100 * s * Math.round(rng.step(16_000, 40_000, 1000) / (100 * s));
  const part = (x: number) => 100 * s * Math.round((premium * x) / (100 * s));
  const v1 = rng.pick([0, part(0.1), part(0.15)]);
  const v2 = v1 + part(rng.pick([0.3, 0.35, 0.4]));
  const v3 = v2 + part(rng.pick([0.45, 0.5, 0.6]));
  const policy = 50_000 * rng.int(4, 12);
  const plan = policyAtSurrenderValue(premium, [v1, v2, v3]);
  const shared = policyOnDeath({ money: policy, bookValue: v3, premium });
  const shares = shareOut(shared, old);
  const withReserve = policyOnDeath({ money: policy, bookValue: v3, premium, reserve: v3 });
  const of = (x: number) => (x * at(old, who)) / s;
  const off = plan.map((p) => p.writtenOff);
  if (!clean(...shares, of(withReserve), of(policy), ...off.filter((x) => x > 0)) || Math.min(...off) < 1000 || at(off, 1) === at(off, 2)) return null;
  const day = DAYS[rng.pick([3, 4, 5, 6])] as string;

  return {
    prompt: {
      text: `${listed(names)} share profits ${ratioText(old)} in ${pickFirm(rng)}. On 1 April 2023 the firm took out a joint life policy for ${inr(policy)}. The premium of ${inr(premium)} is paid on 1 April of every year. The table shows the surrender value at the end of each year. ${dead} dies on ${day} 2026, after the premium of April 2026 has been paid, and the insurer pays the policy money on the same day.\n\n(a) Prepare the Joint Life Policy Account from 1 April 2023 to the death. The account is kept at surrender value, and there is no reserve.\n(b) Suppose that the firm had also kept a Joint Life Policy Reserve, equal to the surrender value at each year end, and had set nothing aside yet for the premium of April 2026. How much would be credited to ${dead} on the death?\n(c) How much would be credited to ${dead} if all premiums, that of April 2026 too, had been charged to profit? Say why the amount is larger than in (a).`,
      tables: [{ caption: 'Surrender value of the policy (₹)', head: ['Date', 'Amount'], rows: END.map((d, i) => [d, i === 0 && v1 === 0 ? 'Nil' : num([v1, v2, v3][i] as number)]) }],
    },
    conventions: ['The books are closed on 31 March. The policy money belongs to all partners in their profit-sharing ratio.'],
    checkpoints: [
      money('second', 'Charged to profit for 2024–25', at(off, 1), 'Opening value and premium, less the value at the end.'),
      money('third', 'Charged to profit for 2025–26', at(off, 2), 'The same step one year later.'),
      money('shared', 'Balance of the policy account shared on the death', shared, 'The money less all that stands on the debit side.'),
      money('mine', `Part of it credited to ${dead}`, of(shared), 'The profit-sharing ratio applies.', (o) => of(o.shared ?? 0)),
      money('reserve', `Credited to ${dead} in case (b)`, of(withReserve), 'The reserve is moved to the policy account and cancels the opening value.', (o) => of((o.shared ?? 0) + v3)),
    ],
    answer: [
      {
        text: '**(a)**',
        tables: [
          ...plan.map((p, i) =>
            account(`Joint Life Policy Account, year to ${END[i]}`, ['₹'], [...(p.opening > 0 ? [['To Balance b/d', p.opening] as const] : []), ['To Bank, premium', p.premium]], [
              ['By Profit and Loss A/c', p.writtenOff], ...(p.closing > 0 ? [['By Balance c/d', p.closing] as const] : []),
            ]),
          ),
          account(`Joint Life Policy Account, 1 April to ${day} 2026`, ['₹'], [['To Balance b/d', v3], ['To Bank, premium', premium], ...names.map((x, i): [string, number] => [`To Capital: ${x}`, at(shares, i)])], [['By Bank, policy money', policy]]),
        ],
      },
      {
        text: [
          `**(b)** The reserve of ${inr(v3)} is moved to the policy account. The balance is then ${inr(policy)} + ${inr(v3)} − ${inr(v3)} − ${inr(premium)} = ${inr(withReserve)}, and ${dead} is credited with **${inr(of(withReserve))}**.`,
          '',
          `**(c)** ${inr(policy)} × ${at(old, who)}/${s} = **${inr(of(policy))}**. No asset stands in the books in this case, so the whole money is new to the partners. In return the earlier profits were smaller, as the whole premiums were charged to them.`,
          '',
          '**Working notes**',
          `1. Charged to profit: ${plan.map((p) => `${inr(p.opening)} + ${inr(p.premium)} − ${inr(p.closing)} = ${inr(p.writtenOff)}`).join('; ')}.`,
          `2. Shared on the death: ${inr(policy)} − ${inr(v3)} − ${inr(premium)} = ${inr(shared)}, divided ${ratioText(old)}. ${dead}: ${inr(of(shared))}.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, 'Policy Account of the first year, with the premium and the charge to profit'),
      step(1, `Charge of ${inr(at(off, 1))} for 2024–25, with the balances carried down`),
      step(1, `Charge of ${inr(at(off, 2))} for 2025–26, with the balances carried down`),
      step(1, `Year of the death: opening value, premium and policy money entered`),
      step(1, `Balance of ${inr(shared)} divided ${ratioText(old)}`),
      step(1, `Part (b): ${inr(of(withReserve))}, with the reserve moved to the policy account`),
      step(1, `Part (c): ${inr(of(policy))}, and the reason`),
    ],
    watch: [
      'The premium of April 2026 is on the debit side of the account when the money comes in.',
      'The survivors share the policy money too. It is not for the estate alone.',
      'The surrender value stops counting on the death. From then on it is the sum assured that is due.',
    ],
  };
}

function verifyYears(s: DeskSheet): boolean {
  const g = (re: RegExp) => grab(s, re);
  const [policy, premium] = [g(/policy for ₹ ([\d,]+)/), g(/premium of ₹ ([\d,]+) is paid/)];
  const [v1, v2, v3] = END.map((d) => (s.prompt.tables?.[0]?.rows.some((r) => r[0] === d && r[1] === 'Nil') ? 0 : figure(s, d, 1))) as [number, number, number];
  const o = ratioIn(s);
  const part = at(o, deadIn(s)) / sum(o);
  return agrees(s, r2({ second: premium - (v2 - v1), third: premium - (v3 - v2), shared: policy - v3 - premium, mine: (policy - v3 - premium) * part, reserve: (policy - premium) * part }));
}

export const policyUnit = unitOf(2, 'A joint life policy until a death', 'The Joint Life Policy Account of four years, and two other records compared', { build: buildYears, verify: verifyYears });

// ---------------------------------------------------------------- d3

const L = { reserve: 'General reserve', policyReserve: 'Joint Life Policy Reserve', policy: 'Joint Life Policy' } as const;

function onSheet(s: DeskSheet, label: string): number {
  for (const r of s.prompt.tables?.[0]?.rows ?? []) for (const c of [0, 2]) if (r[c] === label) return Number((r[c + 1] ?? '').replace(/[^\d]/g, ''));
  return 0;
}

function buildSheet(rng: Rng): DeskSheet | null {
  const p = pickRatios(rng);
  if (!p) return null;
  const { old, who, pair, now, pay } = p;
  const [i, j] = others(who);
  const names = people(rng, 3) as [string, string, string];
  const dead = names[who] as string;
  const so = sum(old);
  const capital = [rng.step(1_80_000, 3_00_000, 10_000), rng.step(1_40_000, 2_40_000, 10_000), rng.step(1_00_000, 2_00_000, 10_000)];
  const reserve = so * rng.step(4000, 10_000, 1000);
  const value = so * rng.step(2000, 6000, 500);
  const kept = rng.pick([true, false]);
  const policy = 50_000 * rng.pick([4, 5, 6, 7, 8, 9].filter((x) => (50_000 * x) % so === 0));
  const creditors = rng.step(50_000, 1_10_000, 5000);
  const [bank, debtors, stock] = [rng.step(40_000, 90_000, 5000), rng.step(60_000, 1_20_000, 5000), rng.step(70_000, 1_30_000, 5000)];
  const building = sum(capital) + reserve + (kept ? value : 0) + creditors - bank - debtors - stock - value;
  const slow = rng.step(3000, 9000, 500);
  const up = slow + 100 * so * rng.int(20, 80);
  const gain = revaluationProfit({ assets: [up, -slow], liabilities: [] });
  const goodwill = 10 * so * sum(pair) * rng.step(100, 1200, 50);
  const share = (goodwill * at(old, who)) / so;
  const debit = shareOut(share, pay);
  const shared = policyOnDeath({ money: policy, bookValue: value, reserve: kept ? value : 0 });
  const [res, rev, pol] = [shareOut(reserve, old), shareOut(gain, old), shareOut(shared, old)];
  const after = [0, 1, 2].map((x) => at(capital, x) + at(res, x) + at(rev, x) + at(pol, x) + (x === who ? share : -at(debit, x)));
  const due = at(after, who);
  const cash = 50_000 * Math.floor((due * 0.65) / 50_000);
  const loan = due - cash;
  if (building < 1_00_000 || goodwill < 80_000 || goodwill > 3_00_000 || cash > bank + policy - 20_000 || !clean(...after, ...res, ...rev, ...pol, share, at(debit, i), at(debit, j), loan, building)) return null;
  const total = at(after, i) + at(after, j) + loan + creditors;
  const base = (x: number) => at(capital, x) + at(res, x) + at(rev, x);

  return {
    prompt: {
      text: `${listed(names)} are partners in ${pickFirm(rng)} and share profits ${ratioText(old)}. Their balance sheet is given below. ${dead} dies on the same day, 31 March 2026. ${names[i]} and ${names[j]} go on and will share profits ${ratioText(pair)}. The following is agreed or happens on this day:\n- The building is worth ${inr(up)} more than in the books, and the stock ${inr(slow)} less.\n- The goodwill of the firm is valued at ${inr(goodwill)}.\n- The insurer pays ${inr(policy)} on the joint life policy.\n- The executor of ${dead} is paid ${inr(cash)}. The rest becomes a loan.\n\nPrepare (a) the Joint Life Policy Account, (b) the partners’ capital accounts and (c) the balance sheet after these entries.`,
      tables: [asked(balanceSheet('Balance sheet on 31 March 2026, before the death', [['Creditors', creditors], [L.reserve, reserve], ...(kept ? [[L.policyReserve, value] as const] : []), ...names.map((n, x): [string, number] => [`Capital: ${n}`, at(capital, x)])], [['Bank', bank], ['Debtors', debtors], ['Stock', stock], [L.policy, value], ['Building', building]]))],
    },
    conventions: ['Capitals fluctuate. The policy is in the books at its surrender value, and all premiums have been dealt with.', 'The general reserve is credited to all partners. Goodwill is adjusted between the partners and not shown in the books.'],
    checkpoints: [
      money('policy', 'Balance of the policy account shared by the partners', shared, kept ? 'Move the reserve to this account before closing it.' : 'A part of the money replaces the asset in the books.'),
      money('due', `Total amount due to the executor of ${dead}`, due, 'Capital, reserve, revaluation, policy and goodwill.', (o) => base(who) + share + ((o.policy ?? 0) * at(old, who)) / so),
      money('first', `Closing capital of ${names[i]}`, at(after, i), 'The survivors share the policy money as well, and they pay for the goodwill in the gaining ratio.', (o) => base(i) - at(debit, i) + ((o.policy ?? 0) * at(old, i)) / so),
      money('second', `Closing capital of ${names[j]}`, at(after, j), 'The same steps for the other survivor.', (o) => base(j) - at(debit, j) + ((o.policy ?? 0) * at(old, j)) / so),
      money('total', 'Total of the new balance sheet', total, 'Two capitals, the loan and the creditors on one side.', (o) => (o.first ?? 0) + (o.second ?? 0) + (o.due ?? 0) - cash + creditors),
    ],
    answer: [
      {
        text: '**(a)**',
        tables: [account('Joint Life Policy Account', ['₹'], [['To Balance b/d', value], ...names.map((n, x): [string, number] => [`To Capital: ${n}`, at(pol, x)])], [['By Bank, policy money', policy], ...(kept ? [['By Joint Life Policy Reserve', value] as const] : [])])],
      },
      {
        text: '**(b)**',
        tables: [
          partnersAccount('Partners’ Capital Accounts (₹)', names, [
            row(`To ${dead}’s Capital A/c, goodwill`, debit), row('To Bank', only(who, cash)), row('To Executor’s Loan A/c', only(who, loan)),
          ], [
            row('By Balance b/d', capital), row('By General reserve', res), row('By Revaluation A/c, profit', rev), row('By Joint Life Policy A/c', pol), row('By Other partners’ Capital A/c, goodwill', only(who, share)),
          ]),
        ],
      },
      {
        text: '**(c)**',
        tables: [
          balanceSheet('Balance sheet on 31 March 2026, after the death', [['Creditors', creditors], [`Loan from the executor of ${dead}`, loan], [`Capital: ${names[i]}`, at(after, i)], [`Capital: ${names[j]}`, at(after, j)]], [
            ['Bank', bank + policy - cash], ['Debtors', debtors], ['Stock', stock - slow], ['Building', building + up],
          ]),
        ],
      },
      {
        text: [
          '**Working notes**',
          `1. Policy account: ${inr(policy)}${kept ? ` + ${inr(value)}` : ''} − ${inr(value)} = ${inr(shared)}, divided ${ratioText(old)}.`,
          `2. Profit on revaluation: ${inr(up)} − ${inr(slow)} = ${inr(gain)}, divided ${ratioText(old)}.`,
          `3. Gained: ${names[i]} ${at(now, i)}/${sum(pair)} − ${at(old, i)}/${so}, ${names[j]} ${at(now, j)}/${sum(pair)} − ${at(old, j)}/${so}. Gaining ratio ${ratioText([at(pay, i), at(pay, j)])}.`,
          `4. Goodwill of ${dead}: ${inr(goodwill)} × ${at(old, who)}/${so} = ${inr(share)}, debited ${inr(at(debit, i))} and ${inr(at(debit, j))}.`,
          `5. Due to the executor: ${inr(due)}. Paid: ${inr(cash)}. Loan: ${inr(loan)}. Bank: ${inr(bank)} + ${inr(policy)} − ${inr(cash)} = ${inr(bank + policy - cash)}.`,
          `6. Total of the new balance sheet: ${inr(total)}.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Policy account closed with ${inr(shared)} for the partners`),
      step(1, `Policy balance and general reserve shared ${ratioText(old)} among all three partners`),
      step(1, `Profit on revaluation of ${inr(gain)}, shared in the same ratio`),
      step(1, `Goodwill of ${inr(share)} credited to ${dead} and debited in the gaining ratio`),
      step(1, `Account of ${dead} closed: ${inr(cash)} paid and ${inr(loan)} moved to the loan`),
      step(1, 'New balance sheet with the new values, and without the policy'),
      step(1, `Bank balance worked out, and both sides agree at ${inr(total)}`),
    ],
    watch: [
      'The survivors have a share in the policy money. It is not for the estate alone.',
      'After the payment the policy is no longer an asset. Leave it out of the new balance sheet.',
      'Old ratio for everything up to the death, gaining ratio for the goodwill.',
    ],
  };
}

function verifySheet(s: DeskSheet): boolean {
  const g = (re: RegExp) => grab(s, re);
  const f = (l: string) => onSheet(s, l);
  const names = namesIn(s);
  const who = deadIn(s);
  const [o, w] = [ratioIn(s, 0), ratioIn(s, 1)];
  const [policy, value, cash] = [g(/insurer pays ₹ ([\d,]+)/), g(/valued at ₹ ([\d,]+)/), g(/is paid ₹ ([\d,]+)/)];
  const shared = policy + f(L.policyReserve) - f(L.policy);
  const gain = g(/worth ₹ ([\d,]+) more/) - g(/stock ₹ ([\d,]+) less/);
  const [i, j] = others(who);
  // Each share in the goodwill before and after: the difference is the entry.
  const after = (x: number, share: number) => f(`Capital: ${names[x]}`) + ((f(L.reserve) + gain + shared + value) * at(o, x)) / sum(o) - value * share;
  const assets = f('Bank') + f('Debtors') + f('Stock') + f('Building') + gain + policy - cash;
  return agrees(s, r2({ policy: shared, due: after(who, 0), first: after(i, at(w, 0) / sum(w)), second: after(j, at(w, 1) / sum(w)), total: assets }));
}

export const sheetUnit = unitOf(3, 'The balance sheet after a death', 'A policy account, capital accounts and a balance sheet', { build: buildSheet, verify: verifySheet });
