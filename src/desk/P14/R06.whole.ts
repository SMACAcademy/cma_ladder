/** R06.d1: two pairs of quotes, one of them off parity, the other one ending before a dividend. The test, the trade with its cash flows, a dividend, and a decision after costs. */
import type { Rng } from '@/generators/rng';
import { modelValue } from '@/engine/markets/optionModels';
import { round2, round4 } from '@/generators/R/R06.shared';
import { f4, pickSpot } from '@/generators/R/R04.shared';
import { wholeQuestion } from '../desk';
import type { DeskSheet } from '../types';
import { agrees, inr, num, step, unitsFor } from './kit';
import { amount, cell, grab, patient, pickPerson, pickShare, plainNumber, rowsIn, rs } from './R04.kit';

const QUOTES = 'European options';
interface Quote { k: number; m: number; factor: number; put: number; call: number }
const span = (m: number): string => `${m} ${m === 1 ? 'month' : 'months'}`;
const paise = (x: number): string => rs(round2(x)).replace('₹ ', '');

function build(rng: Rng): DeskSheet | null {
  const s = pickSpot(rng, 400, 900);
  const lot = rng.pick([200, 250, 400, 500]);
  const [r, months] = [rng.pick([6, 8, 9, 10]), rng.pick([3, 6])];
  const t = months / 12;
  const f = round4(Math.exp((-r / 100) * t));
  const g = round4(Math.exp((r / 100) * t));
  const vol = rng.pick([24, 28, 32]);
  const off = rng.pick([0, 1] as const);
  // The pair that fits ends before the dividend of part (d) is paid, so that the news does not break its parity.
  const [soon, early] = months === 3 ? [1, 2] : [3, 4];
  const [fSoon, fd] = [soon, early].map((m) => round4(Math.exp((-r / 100) * (m / 12)))) as [number, number];
  const fair = [s - 20, s + 20].map((k, i): Quote => {
    const [m, factor] = i === off ? [months, f] : [soon, fSoon];
    const put = Math.round(modelValue('put', { spot: s, strike: k, years: m / 12, ratePct: r, volatilityPct: vol }));
    return { k, m, factor, put, call: Math.round(put + s - k * factor) };
  });
  const dear = rng.bool();
  const shift = rng.int(7, 13);
  const quotes = fair.map((x, i) => (i === off ? (dear ? { ...x, call: x.call + shift } : { ...x, put: x.put + shift }) : x));
  const gaps = quotes.map((x) => x.call + x.k * x.factor - x.put - s) as [number, number];
  const b = quotes[off] as Quote;
  const calm = quotes[1 - off] as Quote;
  // The other pair fits to within half a rupee; the costs decide between the two.
  if (Math.abs(gaps[1 - off] as number) > 0.5 || Math.sign(gaps[off] as number) !== (dear ? 1 : -1) || quotes.some((x) => x.put < 6 || x.call < 6)) return null;
  const outlay = s + b.put - b.call;
  const due = outlay * g;
  const each = dear ? b.k - due : due - b.k;
  const total = each * lot;
  const cost = rng.pick([1.5, 2, 2.5]);
  const net = round2((each - cost * g) * lot);
  if (Math.abs((net % 1) - 0.5) < 0.02) return null;
  const sum = outlay * lot;
  if (each < 5 || !Number.isInteger(round4(total)) || net < 500) return null;
  const ends = [b.k - 80, b.k + 60];
  const sign = dear ? 1 : -1;
  const line = (name: string, today: number, later: (e: number) => number) => [name, cell(round2(sign * today * lot)), ...ends.map((e) => cell(round2(sign * later(e) * lot)))];
  const table = [
    line(dear ? 'Buy shares' : 'Sell shares short, buy them back', -s, (e) => e),
    line(dear ? 'Buy puts' : 'Write puts', -b.put, (e) => Math.max(0, b.k - e)),
    line(dear ? 'Write calls' : 'Buy calls', b.call, (e) => -Math.max(0, e - b.k)),
    line(dear ? 'Borrow and repay' : 'Lend and get back', outlay, () => -due),
    ['Together', 'nil', ...ends.map(() => cell(round4(total)))],
  ];
  const [firm, who] = [pickShare(rng), pickPerson(rng)];
  const gap = Math.abs(gaps[off] as number);
  // A dividend that would explain the gap when the put side is dear.
  const d = dear ? rng.int(6, 12) : Math.round(gap / fd);
  const after = (gaps[off] as number) + d * fd;
  if (!dear && Math.abs(after) > 0.6) return null;
  return {
    prompt: {
      text: `The share of ${firm} costs ${inr(s)}. The table shows two pairs of European options on it; the pairs end on different days. One contract is for ${lot} shares. The risk-free rate is ${r}% a year, compounded continuously: ₹ 1 due in ${span(soon)} is worth ₹ ${f4(fSoon)} today, ₹ 1 due in ${span(months)} is worth ₹ ${f4(f)}, and ₹ 1 of today grows to ₹ ${f4(g)} in ${span(months)}. ${who} trades for a bank.\n\n(a) State put-call parity. Test both pairs of options without a dividend.\n(b) One pair is off by more than ₹ 1. Which trade uses this without risk? Show the cash flows for one contract today and on the last day of this pair, at share prices of ${inr(ends[0] as number)} and ${inr(ends[1] as number)}.\n(c) All dealing costs together come to ${rs(cost)} a share, paid today with borrowed money. What is left on the last day?\n(d) ${who} now learns that the share will pay a dividend of ${inr(d)} in ${span(early)}. ₹ 1 due then is worth ₹ ${f4(fd)} today. Test the pair of (b) again, say whether the other pair is touched, and what ${who} should do.`,
      tables: [{ caption: `${QUOTES} (₹ per share)`, head: ['Exercise price', 'Ends in', 'Call', 'Put'], rows: quotes.map((x) => [num(x.k), span(x.m), num(x.call), num(x.put)]) }],
    },
    conventions: ['The bank lends and borrows at the risk-free rate. Shares can be sold short, and their price is received at once.', 'Ignore margin and tax. Use the factors as given. Show rupees with two decimal places where needed.'],
    checkpoints: [
      amount('sum', dear ? 'Sum borrowed today for one contract' : 'Sum lent today for one contract', sum, 'Shares and puts less calls, for all shares of the contract.'),
      amount('gain', 'Sure gain on the last day before costs', round4(total), 'Compare the exercise price with the loan and its interest.', (own) => Math.abs(b.k * lot - (own.sum ?? 0) * g), 0.004),
      amount('left', 'Gain on the last day after costs', Math.round(net), 'The costs are borrowed today and repaid with interest.', (own) => (own.gain ?? 0) - cost * g * lot, 0.004),
    ],
    answer: [
      { text: `**(a) Test**\nCall + present value of the exercise price = put + share. Each pair needs the factor of its own last day.\n${quotes.map((x, i) => `Exercise price ${inr(x.k)}: ${x.call} + ${x.k} × ${f4(x.factor)} = ${rs(round2(x.call + x.k * x.factor))} against ${x.put} + ${s} = ${rs(x.put + s)}. ${i === off ? `**The ${dear ? 'call' : 'put'} side is ${rs(round2(gap))} too dear.**` : 'The pair fits, but for rounding.'}`).join('\n')}` },
      {
        text: `**(b) Trade for one contract at ${inr(b.k)}**\n${dear ? 'Write the calls and borrow; buy the shares and the puts.' : 'Write the puts and sell the shares short; buy the calls and lend.'} ${dear ? 'Borrowed' : 'Lent'}: (${s} + ${b.put} − ${b.call}) × ${lot} = **${inr(sum)}**.`,
        tables: [{ caption: 'Cash flows (₹)', head: ['Step', 'Today', ...ends.map((e) => `Share at ${num(e)}`)], rows: table }],
      },
      { text: `${dear ? 'The loan grows' : 'The deposit grows'} to ${num(sum)} × ${f4(g)} = ${rs(round2(due * lot))}. The exercise price of ${num(b.k)} × ${lot} = ${inr(b.k * lot)} is ${dear ? 'received' : 'paid'} at any share price: below it through the puts, above it through the calls. **Gain: ${inr(round4(total))}.**` },
      { text: `**(c) After costs**\nCosts: ${rs(cost)} × ${lot} = ${rs(cost * lot)}, with interest ${rs(cost * lot)} × ${f4(g)} = ${rs(round2(cost * lot * g))}.\nLeft: ${paise(total)} − ${paise(cost * lot * g)} = ${Number.isInteger(net) ? '' : `${rs(net)}, or `}**${inr(Math.round(net))}**.` },
      { text: `**(d) With the dividend**\nPresent value: ${d} × ${f4(fd)} = ${rs(round2(d * fd))}. It is taken off the share: ${b.put} + ${s} − ${paise(d * fd)} = ${rs(round2(b.put + s - d * fd))} against ${rs(round2(b.call + b.k * f))}.\n${dear ? `The call side is now ${rs(round2(after))} too dear. **The trade is better than before:** the bank holds the shares and receives the dividend. It should go ahead, and check that the dividend is certain.` : `The two sides now fit, but for rounding. **There is no sure gain, and ${who} should not trade.** The bank would have sold the shares short and would have to pay the dividend to their owner. This takes the whole gain away, and the costs would remain as a loss.`}\n**The other pair is not touched:** it ends in ${span(soon)}, before the dividend is paid, so the share price of today still belongs in its test, and it still fits.\nBefore a gap is called a gain, ask three things: is a dividend due, what do the trades cost, and can the shares really be ${dear ? 'bought at this price at the same moment' : 'borrowed for the whole time'}?` },
    ],
    guide: [
      step(1, 'Put-call parity stated, each exercise price discounted for its own time'),
      step(1, `Both pairs tested; the one at ${inr(b.k)} is off by ${rs(round2(gap))}`),
      step(1, `Right trade: ${dear ? 'calls written, puts and shares bought, money borrowed' : 'puts written, shares sold short, calls bought, money lent'}`),
      step(1, `Sum of ${inr(sum)} and the flows of today, together nil`),
      step(1, `Flows of the last day at both prices, gain ${inr(round4(total))}`),
      step(0.5, 'Costs with interest taken off'),
      step(1, 'Present value of the dividend taken off the share for this pair only, as the other one ends before it is paid'),
      step(0.5, `Decision: ${dear ? 'go ahead, the dividend adds to the gain' : 'no trade, the dividend explains the gap'}`),
    ],
    watch: [
      `Calm pair: a gap of ${paise(Math.abs(gaps[1 - off] as number))} is rounding, not a gain.`.replace('Calm pair', `Pair at ${inr(calm.k)}`),
      'The flows of today must add up to nil. If not, a loan or deposit is missing.',
      'Whoever sells a share short has to pay its dividend.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const spot = grab(s, /costs ₹ ([\d,]+)\. The table/);
  const lot = grab(s, /contract is for (\d+) shares/);
  const factors = new Map([...s.prompt.text.matchAll(/₹ 1 due in (\d+) months? is worth ₹ (0\.\d+)/g)].map((m) => [Number(m[1]), Number(m[2])]));
  const g = grab(s, /grows to ₹ (1\.\d+) in/);
  const cost = grab(s, /come to ₹ ([\d.]+) a share/);
  const tested = rowsIn(s, QUOTES).map((r) => r.map(plainNumber) as [number, number, number, number]).map(([k, m, c, p]) => ({ k, m, c, p, f: factors.get(m) ?? NaN }));
  const gapOf = (x: (typeof tested)[number], dividend = 0) => x.c + x.k * x.f - x.p - (spot - dividend);
  const [{ k, m, c, p, f }, calm] = [...tested].sort((a, b) => Math.abs(gapOf(b)) - Math.abs(gapOf(a))) as [(typeof tested)[number], (typeof tested)[number]];
  const outlay = (spot + p - c) * lot;
  const gain = Math.abs(k * lot - outlay * g);
  const flows = s.answer[1]?.tables?.[0]?.rows ?? [];
  const value = (x: string) => (x === 'nil' ? 0 : (x.startsWith('−') ? -1 : 1) * plainNumber(x));
  const adds = [1, 2, 3].every((col) => Math.abs(flows.slice(0, 4).reduce((t, row) => t + value(row[col] as string), 0) - value(flows[4]?.[col] as string)) < 0.02);
  const div = grab(s, /pay a dividend of ₹ ([\d,]+) in/) * grab(s, /due then is worth ₹ (0\.\d+) today/);
  const paidIn = grab(s, /pay a dividend of ₹ [\d,]+ in (\d+) month/);
  const after = gapOf({ k, m, c, p, f }, div);
  // The pair that fits must still fit once the dividend is known: it ends before the dividend is paid.
  const calmFits = calm.m < paidIn && paidIn < m && Math.abs(gapOf(calm)) <= 0.5 && Math.abs(gapOf(calm)) < cost;
  const go = (s.answer[4]?.text ?? '').includes('better than before');
  return adds && calmFits && Math.abs(value(flows[4]?.[2] as string) - gain) < 0.01 && (go ? after > 4 : Math.abs(after) < 0.7) && agrees(s, { sum: outlay, gain, left: Math.round(gain - cost * g * lot) });
}

export const wholeUnit = wholeQuestion(unitsFor('R06')(1, 'A pair of options off parity', 'Test of two pairs, arbitrage with its cash flows, dealing costs, and a dividend that changes the picture', { build: patient(build, 3000), verify }));
