/** V24.d2: a bond loses worth, many holders leave: fair value, a loan within its limit, a holding over its limit, and what a late write-down would have done. */
import type { Rng } from '@/generators/rng';
import { RULES } from '@/content/V/V24.rules';
import { toDecimals } from '@/engine/math/round';
import { wholeQuestion } from '../desk';
import type { DeskSheet } from '../types';
import { grab, rupeeCheck, tidy } from '../P11/finance.kit';
import { near, patient } from '../P16/K16.kit';
import { agrees, inr, num, step, unitsFor } from './kit';

const FUNDS = ['Sampige Mutual Fund', 'Rohini Mutual Fund', 'Anjali Mutual Fund', 'Madhavi Mutual Fund', 'Dhanishta Mutual Fund'] as const;
const FIRMS = [
  { name: 'Kaveri Tiles', news: 'has lost its largest customer' }, { name: 'Malwa Spinning', news: 'has paid its suppliers late' }, { name: 'Nilgiri Cold Stores', news: 'has lost a costly lawsuit' },
  { name: 'Orchha Steel Pipes', news: 'has reported a heavy loss' }, { name: 'Palani Buses', news: 'has lost its licence for two routes' },
] as const;
const cr = (x: number) => `${inr(x)} crore`;
const int = (...xs: number[]) => xs.every((x) => Math.abs(x - Math.round(x)) < 1e-9);

function build(rng: Rng): DeskSheet | null {
  const fund = rng.pick(FUNDS);
  const firm = rng.pick(FIRMS);
  const units = rng.step(20, 80, 5);
  const nav = rng.int(20, 60);
  const net = units * nav;
  const fall = rng.pick([1, 2]);
  const held = near(net * rng.pick([0.075, 0.08, 0.078]));
  const down = units * fall;
  const gone = rng.pick([20, 25, 30, 35, 40]);
  const nav1 = nav - fall;
  const net1 = net - down;
  const out = (units * gone * nav1) / 100;
  const cash = rng.int(Math.ceil(net * 0.03), Math.floor(net * 0.07));
  const loan = (net1 * RULES.borrow) / 100;
  const sale = out - cash - loan;
  const after = net1 - out;
  const held1 = held - down;
  const cap = tidy((after * RULES.debt.A) / 100);
  const over = held1 - cap;
  const shift = (units * gone * fall) / 100;
  const low = nav1 - (fall * gone) / (100 - gone);
  const mine = rng.step(20_000, 90_000, 5000);
  const days = rng.int(6, 24);
  const late = (mine * nav1 * RULES.lateInterest * days) / 36_500;
  if (down > 0.6 * held || down < 0.15 * held || held > 0.08 * net || !int(out, loan, sale, over, shift, cap) || sale < 0.01 * net || over < 3 || Math.abs(late - Math.floor(late) - 0.5) < 0.05) return null;
  const pct = (x: number) => `${toDecimals(x, 2)}%`;
  return {
    prompt: {
      text: `A debt scheme of ${fund} has net assets of ${cr(net)} and ${units} crore units. Of this, ${cr(cash)} is cash, and ${cr(held)} are bonds of ${firm.name}, rated AA. On Monday morning it becomes known that ${firm.name} ${firm.news}. Its bonds are now rated A. A fair estimate says that they would bring ${cr(down)} less than their value in the books. Nothing else changes.\n\n(a) Find the NAV before and after the bonds are written down.\n(b) On the same day, holders of ${gone}% of the units redeem at the new NAV. The scheme uses all its cash first, then borrows as much as the rules allow, and sells other securities for the rest. For how much must it sell?\n(c) How do the bonds of ${firm.name} stand to the limit for one borrower once this is done? By how much are they above it?\n(d) One of these holders had ${num(mine)} units. The money came ${days} days after the last day allowed. What interest is due, and who bears it?\n(e) The fund manager had proposed to wait with the write-down until the next day, “to avoid unrest”. How much would have passed from those who stayed to those who left? What NAV would have remained?\n(f) Judge the proposal of (e). Say what the trustees have to look into, and why the scheme may borrow in (b), but not to buy cheap bonds.`,
    },
    conventions: [
      'Go by the SEBI rules in force in December 2026: a scheme may borrow up to 20% of its net assets to pay redemptions. An actively managed scheme may lend to one borrower at most 8% of its NAV on AA paper and 6% on paper rated A or below. The trustees have not allowed anything beyond this.',
      'Take the 20% on the net assets after the write-down and before the redemptions. A loan is a debt of the scheme, so it does not raise its net assets. There is no exit load. Interest for a delay: 15% a year, 365 days, in the nearest rupee.',
    ],
    checkpoints: [
      rupeeCheck('out', 'Money for the holders who leave (₹ crore)', out, 'They get the NAV after the write-down.', undefined, 0),
      rupeeCheck('sale', 'Securities to be sold (₹ crore)', sale, 'Take off the cash and the highest loan.', (o) => (o.out ?? 0) - cash - loan, 0),
      rupeeCheck('over', `Bonds of ${firm.name} above the limit (₹ crore)`, over, 'Both have changed: the worth of the bonds and the size of the scheme. The rating has changed too.', (o) => held1 - (RULES.debt.A * (net1 - (o.out ?? 0))) / 100, 0),
      rupeeCheck('late', 'Interest for the late payment (₹)', near(late), 'Units × new NAV, then the days of the delay only.', undefined, 0),
      rupeeCheck('shift', 'Sum that would have passed to those who left (₹ crore)', shift, 'How much too much would each leaving unit have been paid?', (o) => tidy((o.out ?? 0) * (fall / nav1)), 0),
    ],
    answer: [
      { text: `**(a) NAV**\n- Before: ${num(net)} ÷ ${units} = **₹ ${nav}**\n- After: (${num(net)} − ${num(down)}) ÷ ${units} = ${num(net1)} ÷ ${units} = **₹ ${nav1}**` },
      {
        text: '**(b) Paying those who leave**',
        tables: [{ head: ['Particulars', '₹ crore'], rows: [[`Units redeemed: ${gone}% of ${units} crore = ${tidy((units * gone) / 100)} crore, at ₹ ${nav1}`, num(out)], ['Less: cash', num(cash)], [`Less: loan, 20% of ${num(net1)}`, num(loan)], ['**Securities to be sold**', `**${num(sale)}**`]] }],
      },
      { text: `**(c) The limit for one borrower**\n- Net assets after the redemptions: ${num(net1)} − ${num(out)} = ${cr(after)}\n- Bonds of ${firm.name}: ${num(held)} − ${num(down)} = ${cr(held1)}, or ${pct((100 * held1) / after)} of the net assets\n- Limit for paper rated A: 6% of ${num(after)} = ${cr(cap)}\n- Above the limit: **${cr(over)}**\n\nIn the morning they made up ${pct((100 * held) / net)} against a limit of 8%, which was in order. The scheme has not bought anything. A lower rating and a smaller scheme have carried it over the limit. It has to come back within the time that the rules set, and may not add to these bonds meanwhile.` },
      { text: `**(d) Late payment**\nMoney due: ${num(mine)} × ₹ ${nav1} = ${inr(mine * nav1)}. Interest: ${num(mine * nav1)} × 15% × ${days} ÷ 365 = **${inr(near(late))}**. The asset management company bears it, and not the scheme.` },
      { text: `**(e) Waiting until the next day**\nThe leaving holders would have been paid ₹ ${nav} instead of ₹ ${nav1}: ${tidy((units * gone) / 100)} crore units × ₹ ${fall} = **${cr(shift)}** too much. For those who stayed: (${num(net1)} − ${num(out + shift)}) ÷ ${tidy((units * (100 - gone)) / 100)} crore units = **₹ ${toDecimals(low, 2)}** instead of ₹ ${nav1}.` },
      {
        text: [
          '**(f) Judgement**',
          `1. **The proposal is wrong.** The rules ask for the realisable value on each day, in good faith. The manager knew of the fall and would have paid out ${cr(shift)} that belonged to those who stayed. Waiting does not avoid unrest. It rewards those who run first.`,
          '2. **The trustees** have to ask whether any such delay happened before, whether people of the manager or firms of the group redeemed on that day, how the estimate for the bonds was found, and how the holding will be brought back under its limit.',
          '3. **Borrowing** is allowed here because it wins time: without it, more securities would go at any price, to the harm of those who stay. A loan to buy bonds is another matter. It would make the holders bear more risk than the assets of the scheme carry, and any loss would come on top of the interest.',
        ].join('\n'),
      },
    ],
    guide: [
      step(0.5, `NAV of ₹ ${nav} before and ₹ ${nav1} after the write-down`),
      step(1, `Redemptions of ${cr(out)} at the new NAV`),
      step(1, `Loan of ${cr(loan)} at the most, sale of ${cr(sale)}`),
      step(1, `Limit of 6% on the smaller net assets: ${cr(over)} above it`),
      step(1, `Interest of ${inr(near(late))}, borne by the asset management company`),
      step(1, `Waiting: ${cr(shift)} would pass to those who leave, NAV ₹ ${toDecimals(low, 2)}`),
      step(1, 'Judgement of the proposal: fair value on each day, and who would lose'),
      step(0.5, 'Points for the trustees, and why a loan is allowed for one purpose only'),
    ],
    watch: [
      'The holders who leave get the NAV after the write-down.',
      'A loan does not raise the net assets, as the debt stands against the cash.',
      'Use the limit for the new rating, and take it on the net assets that are left.',
      'Interest runs only for the days after the last day allowed.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const t = s.prompt.text;
  const [net, units, cash, held, down, gone, mine, days] = [grab(s, /net assets of ₹ ([\d,]+) crore/), grab(s, /and (\d+) crore units/), grab(s, /this, ₹ ([\d,]+) crore is cash/), grab(s, /cash, and ₹ ([\d,]+) crore are/), grab(s, /bring ₹ ([\d,]+) crore less/), grab(s, /holders of (\d+)% of/), grab(s, /had ([\d,]+) units/), grab(s, /came (\d+) days/)];
  const part = gone / 100;
  // Per unit: what a unit gets now, and what it would have got.
  const [then, now] = [net / units, (net - down) / units];
  const out = units * part * now;
  const sale = out - cash - 0.2 * units * now;
  const over = held - down - 0.06 * units * (1 - part) * now;
  const shift = units * part * (then - now);
  return t.includes('A fair estimate') && s.guide.length === 8 && held / net <= 0.08 && s.answer.some((a) => a.text.includes(`**₹ ${toDecimals((units * now - units * part * then) / (units * (1 - part)), 2)}**`)) && agrees(s, { out, sale, over, late: near((mine * now * 0.15 * days) / 365), shift });
}

export const runUnit = wholeQuestion(unitsFor('V24')(2, 'A bond falls and holders leave', 'Write-down and NAV, redemptions out of cash, loan and sales, the limit for one borrower, interest for a late payment, and what a delay in valuation would have done', { build: patient(build, 20_000), verify }));
