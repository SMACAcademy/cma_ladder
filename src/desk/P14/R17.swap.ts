/** R17.d3: a currency swap through a bank. Gain to share, rates after the swap, flows on all dates, what the bank earns and risks, and whether to swap when the partner is weak. */
import { swapSaving } from '@/engine/markets/currencyHedge';
import { roundTo } from '@/engine/math/round';
import { pct } from '@/generators/R/R17.shared';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { EUR, GBP, USD, agrees, amount, fc, foreign, grab, inr, near, patient, pickBank, plain, rateCheck, step, typed, unitsFor } from './R13.kit';

const INDIAN = ['Kaveri Silks', 'Ajeya Castings', 'Udaya Pharma', 'Himgiri Tea', 'Vanaja Furniture'] as const;
const ABROAD = new Map([[USD, ['Lakewood Tools', 'Bluestone Foods']], [EUR, ['Linden Glas', 'Moulin Papier']], [GBP, ['Ashford Paints', 'Oakham Cycles']]]);

function build(rng: Rng): DeskSheet | null {
  const c = rng.pick([USD, EUR, GBP]);
  const [a, b, bank] = [rng.pick(INDIAN), rng.pick(ABROAD.get(c) as string[]), pickBank(rng)];
  const both = rng.bool();
  const q = (x: number) => roundTo(x, 2);
  const [ah, bf] = [q(rng.int(17, 19) / 2), q(rng.int(9, 12) / 2)];
  const af = q(bf + (both ? -rng.int(1, 2) / 4 : rng.int(1, 3) / 4));
  const bh = q(ah + (both ? rng.int(6, 10) / 4 : rng.int(3, 7) / 4));
  const total = swapSaving({ home: ah, foreign: af }, { home: bh, foreign: bf });
  const fee = rng.pick([0.25, 0.5]);
  const share = (total - fee) / 2;
  if (share < 0.4 || Math.abs(share * 100 - Math.round(share * 100)) > 1e-9) return null;
  const [ra, rb] = [q(af - share), q(bh - share)];
  const years = rng.pick([3, 4, 5]);
  const s0 = rng.int(c.mid[0], c.mid[1]);
  const n = rng.int(4, 24) * 5_00_000;
  const home = n * s0;
  const [aPays, bPays] = [(n * ra) / 100, (home * rb) / 100];
  const [aGets, bGets] = [(home * ah) / 100, (n * bf) / 100];
  const [plus, minus] = [bPays - aGets, bGets - aPays];
  const s1 = s0 + rng.int(6, 14);
  const [left0, left1] = [plus - minus * s0, plus - minus * s1];
  const saved = (home * share) / 100;
  const direct = (home * bh) / 100;
  if (![aPays, bPays, aGets, bGets, plus, minus, left0, left1, saved].every((x) => Math.abs(x - Math.round(x)) < 1e-6) || minus <= 0 || left1 === left0) return null;
  const loss = n * s1 - home;
  return {
    prompt: {
      text: `**${a}** needs ${c.many} for a branch abroad, and **${b}** needs rupees for a plant in India, both for **${years} years**. The sum is **${fc(c, n)}**, or its worth in rupees at the spot rate of **₹ ${s0}** for one ${c.one}. The table shows the fixed rates that lenders offer to each firm.\n\n**${bank}** offers to stand between them in a currency swap. It wants **${pct(fee)}** a year, and the rest of the gain is shared equally. The bank passes to each firm the exact interest that this firm owes its own lender.\n\n(a) In which currency should each firm borrow? How large is the common gain in per cent a year?\n(b) Which rate does each firm pay in the end, and in which currency?\n(c) Set out the payments of ${a} at the start, each year and at the end. How many rupees does ${b} save each year?\n(d) What is left for the bank each year in rupees at the first spot rate? What is left if a ${c.one} costs ₹ ${s1}? Explain the difference.\n(e) A friend of ${a} says: “Swap with ${b} directly and save the ${pct(fee)}.” Advise.`,
      tables: [{ caption: 'Fixed rates a year', head: ['Borrower', 'Rupees', c.many.replace(/^./, (x) => x.toUpperCase())], rows: [[a, pct(ah), pct(af)], [b, pct(bh), pct(bf)]] }],
    },
    conventions: ['A per cent on rupees and a per cent on foreign money are counted alike. Interest is paid at the end of each year. Capital goes back at the rate of the start.', 'Tax and other charges are left out.'],
    checkpoints: [
      rateCheck('gain', 'Common gain a year', total, 'Sum of the rates without a swap less sum with it.'),
      rateCheck('own', `Rate that ${a} pays in the end`, ra, 'Rate without a swap less its share of the gain.', (o) => af * 100 - ((o.gain ?? 0) - fee * 100) / 2),
      foreign('pays', `Yearly payment of ${a} to the bank`, c.sign, near(aPays), 'Its rate on the sum in foreign money.', (o) => (n * (o.own ?? 0)) / 10_000),
      amount('saved', `Rupees that ${b} saves each year`, near(saved), 'Its share of the gain on the sum in rupees.', (o) => (home * ((o.gain ?? 0) / 100 - fee)) / 200, 0.00001),
      amount('left', `Left for the bank each year at ₹ ${s0}`, near(left0), 'What it gets less what it pays, in both currencies.', undefined, 0.00001),
      amount('later', `${left1 < 0 ? 'Loss of the bank' : 'Left for the bank'} in a year at ₹ ${s1}`, near(Math.abs(left1)), 'Only the part in foreign money changes its worth.', (o) => Math.abs((o.left ?? 0) - minus * (s1 - s0)), 0.00001),
    ],
    answer: [
      { text: `**(a) Who borrows what?**\n${a} is ${pct(q(bh - ah))} cheaper in rupees and ${af < bf ? `only ${pct(q(bf - af))} cheaper` : `${pct(q(af - bf))} dearer`} in ${c.many}. So **${a} borrows rupees and ${b} ${c.many}**.\nWithout a swap: ${pct(af)} + ${pct(bh)} = ${pct(q(af + bh))}\nWith a swap: ${pct(ah)} + ${pct(bf)} = ${pct(q(ah + bf))}\nCommon gain: **${pct(total)}** ${typed(near(total * 100))}` },
      { text: `**(b) Rates in the end**\n${pct(total)} − ${pct(fee)} = ${pct(q(total - fee))}, so each firm saves ${pct(q(share))}.\n- ${a}: ${pct(af)} − ${pct(q(share))} = **${pct(ra)} on ${c.many}** ${typed(near(ra * 100))}\n- ${b}: ${pct(bh)} − ${pct(q(share))} = **${pct(rb)} on rupees**` },
      {
        text: `**(c) Payments of ${a}**`,
        tables: [{
          head: ['When', 'Gets', 'Pays'],
          rows: [
            ['Start', `${inr(home)} from its lender, ${fc(c, n)} from the bank`, `${inr(home)} to the bank`],
            ['Each year', `${inr(near(aGets))} from the bank`, `${inr(near(aGets))} to its lender, **${fc(c, near(aPays))}** to the bank`],
            ['End', `${inr(home)} from the bank`, `${inr(home)} to its lender, ${fc(c, n)} to the bank`],
          ],
        }],
      },
      { text: `${b} pays ${pct(rb)} on ${inr(home)} = ${inr(near(bPays))} instead of ${inr(near(direct))}. It saves **${inr(near(saved))}** a year.` },
      { text: `**(d) What is left for the bank?**\nRupees: ${plain(near(bPays))} − ${plain(near(aGets))} = ${inr(near(plus))} more than it pays\n${c.many.replace(/^./, (x) => x.toUpperCase())}: ${plain(near(bGets))} − ${plain(near(aPays))} = ${fc(c, near(minus))} less than it needs\n- At ₹ ${s0}: ${plain(near(plus))} − ${plain(near(minus))} × ${s0} = **${inr(near(left0))}**, just ${pct(fee)} of the sum\n- At ₹ ${s1}: ${plain(near(plus))} − ${plain(near(minus))} × ${s1} = **${left1 < 0 ? `−${inr(near(-left1))}` : inr(near(left1))}**\nThe bank earns in rupees and is short of ${c.many}. **A dearer ${c.one} eats up its gain.** It can buy the yearly ${fc(c, near(minus))} forward on the first day.` },
      { text: `**(e) Advice**\n**${a} should not swap directly unless it knows ${b} well and gets security.** The bank’s ${pct(fee)} pays for three things: it finds the partner, it writes a contract that fits both, and above all it stands in if one firm fails.\nWithout the bank, ${a} bears this risk alone. If ${b} failed when a ${c.one} costs ₹ ${s1}, ${a} would still owe its lender ${inr(home)}. It could keep the ${c.many}, which are then worth ${inr(n * s1)} and so ${inr(loss)} more. But at a rate below ₹ ${s0}, it would lose instead: a fall of ₹ 10 would cost ${inr(n * 10)}. A saving of ${inr(near((home * fee) / 100))} a year to be shared by both does not pay for such a risk.\nA direct swap can make sense between companies of one group, or with a parent’s guarantee.` },
    ],
    guide: [
      step(1, `${a} borrows rupees, ${b} ${c.many}; common gain ${pct(total)}`),
      step(1, `Rates in the end: ${pct(ra)} on ${c.many} and ${pct(rb)} on rupees`),
      step(1, `Payments of ${a} at the start and each year`),
      step(0.5, 'Capital back at the first rate'),
      step(0.5, `${b} saves ${inr(near(saved))} a year`),
      step(1, `Left for the bank: ${inr(near(left0))} at ₹ ${s0}`),
      step(0.5, `At ₹ ${s1}: ${left1 < 0 ? `loss of ${inr(near(-left1))}` : inr(near(left1))}, as the bank is short of ${c.many}`),
      step(1, 'Advice: risk that the partner fails weighed against the fee'),
      step(0.5, 'A case in which a direct swap fits'),
    ],
    watch: [
      'A firm that is cheaper in both currencies can still gain. Compare the gaps.',
      'Interest in two currencies is not set off. Each sum is paid in full.',
      'The capital goes back at the first rate, whatever the spot rate is.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const rows = (s.prompt.tables?.[0]?.rows ?? []).map((r) => [parseFloat(String(r[1])), parseFloat(String(r[2]))] as const);
  const [x, y] = rows;
  if (!x || !y) return false;
  const [n, s0, fee, s1] = [grab(s, /The sum is \*\*\D+([\d,]+\d)\*\*/), grab(s, /spot rate of \*\*₹ (\d+)/), grab(s, /It wants \*\*([\d.]+)%/), grab(s, /costs ₹ (\d+)\?/)];
  const gain = x[1] + y[0] - x[0] - y[1];
  const each = (gain - fee) / 2;
  // The bank: rupees and foreign money apart, both in per cent of the sum.
  const [inRupees, short] = [y[0] - each - x[0], y[1] - (x[1] - each)];
  const left = (rate: number) => (n * (inRupees * s0 - short * rate)) / 100;
  return agrees(s, { gain: near(gain * 100), own: near((x[1] - each) * 100), pays: near((n * (x[1] - each)) / 100), saved: near((n * s0 * each) / 100), left: near(left(s0)), later: near(Math.abs(left(s1))) });
}

export const swapUnit = unitsFor('R17')(3, 'Two loans in two currencies', 'Relative cost in two currencies, the rates after a swap through a bank, all payments of one firm, the gain and the risk of the bank, and advice on a direct swap', { build: patient(build, 4000), verify });
