/** A43.d1 and A43.d3: a partner is admitted, with new values in the books, and with the old values kept. */
import { adjustForChange, capitalsInRatio, changeInShares, memorandumRevaluation, ratioAfterAdmission, ratioText, revaluationProfit, sacrificingRatio, shareOut } from '@/engine/accounting/partnership';
import { Fraction } from '@/engine/math/fraction';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { asked, balanceSheet, grab, money, partnersAccount, partnersTable, people, ratioIn, row, rowIf, sum } from './A42.kit';
import { account, agrees, clean, figure, inr, num, pickFirm, step, unitsFor } from './kit';

const unitOf = unitsFor('A43');
const at = (xs: readonly number[], i: number) => xs[i] ?? 0;
const r2 = (o: Record<string, number>) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, Math.round(v * 100) / 100]));

/** A figure of the printed balance sheet, whichever side it is on. */
function sheetFigure(s: DeskSheet, label: string): number {
  for (const r of s.prompt.tables?.[0]?.rows ?? []) for (const c of [0, 2]) if (r[c] === label) return Number((r[c + 1] ?? '').replace(/[^\d]/g, ''));
  return NaN;
}

// ---------------------------------------------------------------- d1: new values

const PAIRS = [[[3, 2], [5, 3, 2]], [[3, 2], [2, 2, 1]], [[2, 1], [4, 3, 3]], [[3, 1], [2, 1, 1]], [[5, 3], [4, 3, 1]], [[3, 2], [4, 3, 3]], [[2, 1], [5, 3, 2]]] as const;

function buildAdmission(rng: Rng): DeskSheet | null {
  const names = people(rng, 3) as [string, string, string];
  const [a, b, c] = names;
  const [old, now] = rng.pick(PAIRS) as unknown as [number[], number[]];
  const cut = changeInShares(old, now);
  const capital = [rng.step(2_00_000, 3_60_000, 10_000), rng.step(1_20_000, 2_40_000, 10_000)];
  const reserve = sum(old) * rng.step(6000, 15_000, 1000);
  const creditors = rng.step(50_000, 1_10_000, 5000);
  const [bank, machinery, stock, debtors] = [rng.step(25_000, 90_000, 5000), rng.step(60_000, 1_20_000, 5000), rng.step(50_000, 90_000, 5000), rng.step(60_000, 1_00_000, 5000)];
  const building = sum(capital) + reserve + creditors - bank - machinery - stock - debtors;
  const [wear, slow] = [(machinery * 10) / 100, rng.step(3000, 9000, 500)];
  const doubtful = (debtors * 5) / 100;
  const bill = rng.step(2000, 6000, 500);
  const up = wear + slow + doubtful + bill + 100 * sum(old) * rng.int(30, 90);
  const gain = revaluationProfit({ assets: [up, -wear, -slow, -doubtful], liabilities: [bill] });
  const goodwill = 20 * sum(old) * sum(now) * rng.step(100, 600, 50);
  const brings = rng.step(1_00_000, 2_00_000, 10_000);
  const premium = (goodwill * at(now, 2)) / sum(now);
  const credit = cut.slice(0, 2).map((f) => (goodwill * f.numerator) / f.denominator);
  const drawn = credit.map((x) => x / 2);
  const [res, rev] = [shareOut(reserve, old), shareOut(gain, old)];
  const close = [0, 1].map((i) => at(capital, i) + at(res, i) + at(rev, i) + at(credit, i) - at(drawn, i));
  if (building < 1_00_000 || gain <= 5000 || !clean(...credit, ...drawn, ...rev, ...res, premium, wear, doubtful) || goodwill < 80_000 || goodwill > 4_00_000) return null;
  if (cut.slice(0, 2).some((f) => f.numerator <= 0)) return null;
  const total = sum(close) + brings + creditors + bill;
  const kept = premium / 2;

  return {
    prompt: {
      text: `${a} and ${b} are partners in ${pickFirm(rng)} and share profits ${ratioText(old)}. Their balance sheet on 31 March 2026 is given below. On 1 April 2026 they admit ${c}. The terms are:\n- The new ratio is ${ratioText(now)}.\n- ${c} brings ${inr(brings)} as capital and the share of goodwill in cash. The goodwill of the firm is valued at ${inr(goodwill)}. The old partners withdraw half of the premium.\n- The building is worth ${inr(building + up)}. Machinery is reduced by 10%, and stock by ${inr(slow)}.\n- A provision of 5% is made for doubtful debts, and a repair bill of ${inr(bill)} that was never recorded is entered.\n\nPrepare (a) the Revaluation Account, (b) the partners’ capital accounts and (c) the balance sheet after the admission.`,
      tables: [asked(balanceSheet('Balance sheet on 31 March 2026', [['Creditors', creditors], ['General reserve', reserve], [`Capital: ${a}`, at(capital, 0)], [`Capital: ${b}`, at(capital, 1)]], [['Bank', bank], ['Debtors', debtors], ['Stock', stock], ['Machinery', machinery], ['Building', building]]))],
    },
    conventions: ['Capitals fluctuate. Goodwill is not shown in the books. The reserve is credited to the old partners.', 'All payments go through the bank.'],
    checkpoints: [
      money('gain', 'Profit on revaluation', gain, 'One gain, and four losses. Do not forget the bill.'),
      money('premium', `Premium credited to ${a}`, at(credit, 0), 'What this partner gives up, old share less new share, taken on the goodwill of the firm.'),
      money('first', `Closing capital of ${a}`, at(close, 0), 'Opening capital, reserve, revaluation and premium, less what was withdrawn.', (o) => at(capital, 0) + at(res, 0) + ((o.gain ?? 0) * at(old, 0)) / sum(old) + (o.premium ?? 0) / 2),
      money('second', `Closing capital of ${b}`, at(close, 1), 'The same steps for the other old partner.', (o) => at(capital, 1) + at(res, 1) + ((o.gain ?? 0) * at(old, 1)) / sum(old) + (premium - (o.premium ?? 0)) / 2),
      money('total', 'Total of the new balance sheet', total, 'Three capitals and two debts to outsiders on one side.', (o) => (o.first ?? 0) + (o.second ?? 0) + brings + creditors + bill),
    ],
    answer: [
      {
        text: '**(a)**',
        tables: [
          account('Revaluation Account', ['₹'], [
            ['To Machinery', wear], ['To Stock', slow], ['To Provision for doubtful debts', doubtful], ['To Repair bill due', bill], [`To Capital: ${a}`, at(rev, 0)], [`To Capital: ${b}`, at(rev, 1)],
          ], [['By Building', up]]),
        ],
      },
      {
        text: '**(b)**',
        tables: [
          partnersAccount('Partners’ Capital Accounts (₹)', names, [row('To Bank, half of the premium', [...drawn, 0])], [
            row('By Balance b/d', [...capital, 0]), row('By General reserve', [...res, 0]), row('By Revaluation A/c, profit', [...rev, 0]), row('By Bank', [0, 0, brings]), row('By Premium for goodwill', [...credit, 0]),
          ]),
        ],
      },
      {
        text: '**(c)**',
        tables: [
          balanceSheet('Balance sheet on 1 April 2026, after the admission', [['Creditors', creditors], ['Repair bill due', bill], [`Capital: ${a}`, at(close, 0)], [`Capital: ${b}`, at(close, 1)], [`Capital: ${c}`, brings]], [
            ['Bank', bank + brings + kept], [`Debtors ${num(debtors)} less provision ${num(doubtful)}`, debtors - doubtful], ['Stock', stock - slow], ['Machinery', machinery - wear], ['Building', building + up],
          ]),
        ],
      },
      {
        text: [
          '**Working notes**',
          `1. Given up: ${a} ${old[0]}/${sum(old)} − ${now[0]}/${sum(now)} = ${cut[0]}; ${b} ${old[1]}/${sum(old)} − ${now[1]}/${sum(now)} = ${cut[1]}. Sacrificing ratio ${ratioText(sacrificingRatio(old, now).slice(0, 2))}.`,
          `2. Premium: ${inr(goodwill)} × ${now[2]}/${sum(now)} = ${inr(premium)}, credited ${inr(at(credit, 0))} and ${inr(at(credit, 1))}. Half of it, ${inr(kept)}, is withdrawn.`,
          `3. Profit on revaluation: ${inr(up)} − ${inr(wear)} − ${inr(slow)} − ${inr(doubtful)} − ${inr(bill)} = ${inr(gain)}.`,
          `4. Total of the new capitals and debts: ${inr(total)}.`,
          `5. Bank: ${inr(bank)} + ${inr(brings)} + ${inr(premium)} − ${inr(kept)} = ${inr(bank + brings + kept)}.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, 'Revaluation Account: the building on the credit side, the four losses on the debit side'),
      step(0.5, `Profit shared ${ratioText(old)}: ${inr(at(rev, 0))} and ${inr(at(rev, 1))}`),
      step(1, 'Shares given up by the old partners, worked out from both ratios'),
      step(1, `Premium of ${inr(premium)} credited in the sacrificing ratio`),
      step(1, `Capital accounts: reserve in the old ratio, capital of ${inr(brings)} for ${c}, half of the premium withdrawn`),
      step(0.5, 'Closing capitals carried down'),
      step(1, `Bank balance of ${inr(bank + brings + kept)} worked out`),
      step(1, `New balance sheet that agrees at ${inr(total)}`),
    ],
    watch: [
      'The old ratio is for the reserve and the revaluation. The premium follows the shares given up.',
      'The premium comes in before a half of it goes out. Show both.',
      'The bill that was not recorded is a loss in the Revaluation Account and a debt in the balance sheet.',
    ],
  };
}

function verifyAdmission(s: DeskSheet): boolean {
  const g = (re: RegExp) => grab(s, re);
  const f = (l: string) => sheetFigure(s, l);
  const [o, w] = [ratioIn(s, 0), ratioIn(s, 1)];
  const [a = '', b = ''] = /^(\w+) and (\w+)/.exec(s.prompt.text)?.slice(1) ?? [];
  const bill = g(/repair bill of ₹ ([\d,]+)/);
  const gain = g(/building is worth ₹ ([\d,]+)/) - f('Building') - f('Machinery') / 10 - g(/stock by ₹ ([\d,]+)/) - f('Debtors') / 20 - bill;
  const given = [0, 1].map((i) => g(/valued at ₹ ([\d,]+)/) * (at(o, i) / sum(o) - at(w, i) / sum(w)));
  const close = [a, b].map((n, i) => f(`Capital: ${n}`) + ((f('General reserve') + gain) * at(o, i)) / sum(o) + at(given, i) / 2);
  const brings = g(/brings ₹ ([\d,]+)/);
  // The total again, from the side of the assets.
  const assets = f('Bank') + brings + sum(given) / 2 + f('Debtors') + f('Stock') + f('Machinery') + f('Building') + gain + bill;
  return Math.abs(assets - (sum(close) + brings + f('Creditors') + bill)) < 1e-6 && agrees(s, r2({ gain, premium: at(given, 0), first: at(close, 0), second: at(close, 1), total: assets }));
}

export const admissionUnit = unitOf(1, 'A partner joins: new values in the books', 'A Revaluation Account, capital accounts and a balance sheet', { build: buildAdmission, verify: verifyAdmission });

// ---------------------------------------------------------------- d3: old values kept

const L = { capital: 'Capital before the admission' } as const;

function buildMemorandum(rng: Rng): DeskSheet | null {
  const names = people(rng, 3) as [string, string, string];
  const [a, b, c] = names;
  const old = rng.pick([[3, 2], [2, 1], [5, 3], [3, 1], [1, 1]] as const) as readonly number[];
  const k = rng.pick([4, 5, 6]);
  const now = ratioAfterAdmission(old, new Fraction(1, k));
  const unit = 100 * k * sum(old);
  const [down, claim] = [rng.step(8000, 24_000, 1000), rng.step(3000, 9000, 1000)];
  const up = down + claim + unit * rng.int(Math.ceil(20_000 / unit), Math.floor(70_000 / unit));
  const gain = revaluationProfit({ assets: [up, -down], liabilities: [claim] });
  const reserve = rng.step(40_000, 1_20_000, 5000);
  const goodwill = unit * rng.int(Math.ceil(1_50_000 / unit), Math.floor(3_00_000 / unit)) - reserve;
  const m = memorandumRevaluation(gain, [...old, 0], now);
  const other = adjustForChange(goodwill + reserve, [...old, 0], now);
  const net = other.map((x, i) => x + at(m.net, i));
  const owed = -at(net, 2);
  const left = 500 * sum(old) * rng.int(Math.ceil(90_000 / (500 * sum(old))), Math.floor(1_60_000 / (500 * sum(old))));
  const brings = left + owed;
  const goal = capitalsInRatio(left * k, now, [0, 0, left]).wanted;
  // The old capitals are near the ones needed, so that the differences are of a likely size.
  const capital = [0, 1].map((i) => 1000 * Math.round((at(goal, i) - at(net, i) + (rng.bool() ? 1 : -1) * rng.step(8000, 60_000, 1000)) / 1000));
  const { wanted, change } = capitalsInRatio(left * k, now, [at(capital, 0) + at(net, 0), at(capital, 1) + at(net, 1), left]);
  if (goodwill < 60_000 || Math.min(...capital) < 50_000 || ![...m.credited, ...m.writtenBack, ...other, ...wanted, ...change].every((x) => Number.isInteger(x)) || Math.abs(at(change, 0)) < 5000 || Math.abs(at(change, 1)) < 2000) return null;
  const way = (i: number) => (at(change, i) > 0 ? 'debit' : 'credit');
  const both = goodwill + reserve;

  return {
    prompt: {
      text: `${a} and ${b} share the profits of ${pickFirm(rng)} ${ratioText(old)}. On 1 April 2026 they admit ${c} for a 1/${k} share and keep their old ratio between themselves. ${c} brings ${inr(brings)} in cash and nothing more.\n\nOn this date the land is worth ${inr(up)} more than its book value, the stock is worth ${inr(down)} less, and a claim of a customer for ${inr(claim)} has not been recorded. The goodwill of the firm is worth ${inr(goodwill)}, and there is a general reserve of ${inr(reserve)}.\n\nThe partners agree that all assets, debts and the reserve stay in the books at their old figures, and that goodwill is not recorded. What ${c} owes for this is taken from the cash that ${c} brought. The capitals of ${a} and ${b} are then brought into line with what remains as the capital of ${c}, according to the new ratio, through current accounts.\n\nPrepare (a) both parts of the Memorandum Revaluation Account and (b) the partners’ capital accounts.`,
      tables: [partnersTable([a, b], [[L.capital, ...capital]], 'Amounts in ₹')],
    },
    conventions: ['Goodwill and the reserve are adjusted together by one entry between the partners.'],
    checkpoints: [
      money('gain', 'Gain in the Memorandum Revaluation Account', gain, 'One gain and two losses.'),
      money('owed', `Total amount debited to ${c}`, owed, `The share of ${c} in the gain, the goodwill and the reserve together.`, (o) => ((o.gain ?? 0) + both) / k),
      money('credit', `Net amount credited to ${a} by these entries`, at(net, 0), `What ${c} owes goes to the old partners in the ratio in which they give up shares.`, (o) => ((o.owed ?? 0) * at(old, 0)) / sum(old)),
      money('want', `Capital that ${a} should have`, at(wanted, 0), `What remains of the cash of ${c} stands for 1/${k} of the whole capital.`, (o) => ((brings - (o.owed ?? 0)) * k * at(now, 0)) / sum(now)),
      money('current', `Amount moved to the Current Account of ${a}`, Math.abs(at(change, 0)), 'The capital needed, compared with the capital after the entries.', (o) => Math.abs((o.want ?? 0) - at(capital, 0) - (o.credit ?? 0))),
    ],
    answer: [
      {
        text: '**(a)**',
        tables: [
          account('Memorandum Revaluation Account, first part', ['₹'], [['To Stock', down], ['To Claim of a customer', claim], [`To Capital: ${a}`, at(m.credited, 0)], [`To Capital: ${b}`, at(m.credited, 1)]], [['By Land', up]]),
          account('Memorandum Revaluation Account, second part', ['₹'], [['To Land, reversed', up]], [['By Stock, reversed', down], ['By Claim of a customer, reversed', claim], ...names.map((n, i): [string, number] => [`By Capital: ${n}`, at(m.writtenBack, i)])]),
        ],
      },
      {
        text: '**(b)**',
        tables: [
          partnersAccount('Partners’ Capital Accounts (₹)', names, [
            row('To Memorandum Revaluation A/c', m.writtenBack), row('To Goodwill and reserve adjusted', [0, 0, -at(other, 2)]), ...rowIf('To Current A/c', change.map((x) => Math.max(0, -x))),
          ], [
            row('By Balance b/d', [...capital, 0]), row('By Bank', [0, 0, brings]), row('By Memorandum Revaluation A/c', m.credited), row('By Goodwill and reserve adjusted', [at(other, 0), at(other, 1), 0]), ...rowIf('By Current A/c', change.map((x) => Math.max(0, x))),
          ]),
        ],
      },
      {
        text: [
          '**Working notes**',
          `1. New ratio: 1 − 1/${k} is shared ${ratioText(old)}, which gives ${ratioText(now)}. The old partners give up shares ${ratioText(old)}.`,
          `2. Gain: ${inr(up)} − ${inr(down)} − ${inr(claim)} = ${inr(gain)}.`,
          `3. Goodwill and reserve: ${inr(both)} × 1/${k} = ${inr(-at(other, 2))}, debited to ${c} and credited ${inr(at(other, 0))} and ${inr(at(other, 1))}.`,
          `4. In all ${c} is debited with ${inr(owed)}. Net credit to ${a}: ${inr(at(net, 0))}, and to ${b}: ${inr(at(net, 1))}.`,
          `5. Capital of ${c}: ${inr(brings)} − ${inr(owed)} = ${inr(left)}. Whole capital: ${inr(left)} × ${k} = ${inr(left * k)}. ${a}: ${inr(at(wanted, 0))}; ${b}: ${inr(at(wanted, 1))}.`,
          `6. Current accounts: ${a} ${way(0)} ${inr(Math.abs(at(change, 0)))}, ${b} ${way(1)} ${inr(Math.abs(at(change, 1)))}.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, 'First part of the Memorandum Revaluation Account, with the gain in the old ratio'),
      step(1, 'Second part, reversed, with the gain written back to all three in the new ratio'),
      step(1, `New ratio of ${ratioText(now)}`),
      step(1, `Goodwill and reserve of ${inr(both)} adjusted between the partners`),
      step(1, `Capital of ${c} after the debits, ${inr(left)}, and the whole capital of ${inr(left * k)}`),
      step(1, `Capitals of ${inr(at(wanted, 0))} and ${inr(at(wanted, 1))} for the old partners`),
      step(1, 'Capital accounts closed, with the differences moved to current accounts'),
    ],
    watch: [
      'Neither the assets nor the reserve change. Only the claims of the partners do.',
      `First find what is left of the cash of ${c}. Only this amount is the base for the other capitals.`,
      'A partner whose capital is too small is debited in the Current Account.',
    ],
  };
}

function verifyMemorandum(s: DeskSheet): boolean {
  const g = (re: RegExp) => grab(s, re);
  const o = ratioIn(s);
  const k = Number(/for a 1\/(\d) share/.exec(s.prompt.text)?.[1]);
  const gain = g(/worth ₹ ([\d,]+) more/) - g(/worth ₹ ([\d,]+) less/) - g(/customer for ₹ ([\d,]+)/);
  const owed = (gain + g(/firm is worth ₹ ([\d,]+)/) + g(/reserve of ₹ ([\d,]+)/)) / k;
  const share = at(o, 0) / sum(o);
  // The old partners hold (k − 1) times the capital that remains to the newcomer.
  const want = (g(/brings ₹ ([\d,]+)/) - owed) * (k - 1) * share;
  return agrees(s, r2({ gain, owed, credit: owed * share, want, current: Math.abs(want - figure(s, L.capital, 1) - owed * share) }));
}

export const memorandumUnit = unitOf(3, 'A partner joins: old values stay in the books', 'A Memorandum Revaluation Account, and capitals fitted to the new ratio', { build: buildMemorandum, verify: verifyMemorandum });
