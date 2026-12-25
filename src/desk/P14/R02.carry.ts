/** R02.d1: a whole question. Futures on a share with a dividend: fair price, the arbitrage step by step with its cash flows, costs and margin, two prices at the end, and a decision. */
import { arbitrage } from '@/engine/markets/futures';
import type { Rng } from '@/generators/rng';
import { money, monthsOf, pickShare } from '@/generators/R/R02.shared';
import { wholeQuestion } from '../desk';
import type { DeskSheet } from '../types';
import { amount, dec, patient, tidy } from './V32.kit';
import { agrees, clean, inr, step, unitsFor } from './kit';

const DEALERS = ['Vajra Capital', 'Agastya Securities', 'Kaustubh Investments', 'Dhruva Capital', 'Mandakini Securities', 'Triveni Capital'] as const;

function build(rng: Rng): DeskSheet | null {
  const [dealer, share] = [rng.pick(DEALERS), pickShare(rng)];
  const [lot, lots] = [rng.pick([200, 250, 400, 500]), rng.pick([4, 5, 8, 10])];
  const units = lot * lots;
  const [spot, r, dividend] = [rng.step(400, 1500, 20), rng.pick([6, 8, 9, 10, 12]), rng.step(4, 24, 2)];
  const [m, k] = rng.pick([[6, 2], [6, 3], [6, 4], [4, 1], [4, 2], [3, 1], [3, 2]] as const);
  const up = rng.bool();
  const interest = tidy((spot * units * r * m) / 1200);
  const income = tidy(dividend * units * (1 + (r * (m - k)) / 1200));
  const fair = tidy(spot * units + interest - income);
  const [fee, margin] = [rng.pick([1, 2, 3, 4]), rng.pick([12, 15, 20])];
  // The gap is set against the costs, so that both decisions come up.
  const cost = fee + (spot * margin * r * m) / 120_000;
  const futures = Math.round(fair / units + (up ? 1 : -1) * cost * (rng.bool() ? 1.4 + rng.next() * 1.4 : 0.4 + rng.next() * 0.4));
  const trade = arbitrage(futures * units, fair);
  if (!trade || (trade.way === 'cash and carry') !== up) return null;
  const gain = tidy(trade.gain);
  const locked = tidy((futures * units * margin) / 100);
  const carry = tidy((locked * r * m) / 1200);
  const costs = tidy(fee * units + carry);
  const net = tidy(gain - costs);
  if (!clean(interest, income, fair, gain, carry, costs) || !Number.isInteger(net) || Math.abs(net) < 0.08 * gain || Math.abs(net) < 1000 || futures === spot) return null;
  const pays = net > 0;
  const ends = [Math.round((spot * 0.8) / 10) * 10, Math.round((spot * 1.25) / 10) * 10] as const;
  const at = (p: number) => (up ? [p * units, (futures - p) * units] : [-p * units, (p - futures) * units]) as [number, number];
  const signed = (x: number) => `${x < 0 ? '−' : ''}${inr(Math.abs(x))}`;
  return {
    prompt: {
      text: `A share of ${share} costs ${money(spot)} today. The company will pay a dividend of ${money(dividend)} per share in ${monthsOf(k)}. Futures for delivery in ${monthsOf(m)} stand at ${money(futures)}, and one lot has ${lot} shares. ${dealer} can borrow and lend at ${r}% a year and thinks of a trade with ${lots} lots.\n\n(a) Find the fair value of the ${lots} lots on the day of delivery, and say whether the futures are too dear or too cheap.\n(b) Set out the riskless trade step by step, with the money that flows today, on the day of the dividend, and on the day of delivery. What is left before costs?\n(c) Show that the result is the same if the share stands at ${money(ends[0])} or at ${money(ends[1])} on the day of delivery.\n(d) All deals of the trade together cost ${money(fee)} per share, paid on the day of delivery. The margin is ${margin}% of the futures value. It is left with the exchange until delivery and earns nothing, so ${dealer} has to borrow it. Work out these costs for the ${lots} lots.\n(e) Should ${dealer} make the trade? Name two things that could still go wrong or stand in the way.`,
    },
    conventions: [
      'Interest is simple, and months count as twelfths of a year. A dividend that is received is lent until delivery, and one that has to be paid is borrowed.',
      'Shares can be borrowed for a short sale without a fee. The borrower of a share passes its dividends on to the lender.',
      'The margin stays the same until delivery. Leave out tax, and leave out interest on the daily gains and losses.',
    ],
    checkpoints: [
      amount('interest', 'Interest on the price of the shares until delivery', interest, `${units.toLocaleString('en-IN')} shares, ${monthsOf(m)}.`),
      amount('income', 'Dividends with their interest until delivery', income, `From the day of the dividend, ${monthsOf(m - k)} are left.`),
      amount('fair', 'Fair value of all lots on delivery', fair, 'Price of today, plus interest, less dividends.', (o) => spot * units + (o.interest ?? 0) - (o.income ?? 0)),
      amount('gain', 'Gain of the trade before costs', gain, 'Futures value against fair value.', (o) => Math.abs(futures * units - (o.fair ?? 0))),
      amount('costs', 'Dealing costs and interest on the margin', costs, 'The margin is borrowed for the whole time.'),
    ],
    answer: [
      { text: `**(a) Fair value of ${units.toLocaleString('en-IN')} shares**\nPrice today: ${inr(spot * units)}. Interest: × ${r}% × ${m} ÷ 12 = **${inr(interest)}**.\nDividends: ${inr(dividend * units)}, with interest for ${monthsOf(m - k)}: **${inr(income)}**.\nFair value: ${inr(spot * units)} + ${inr(interest)} − ${inr(income)} = **${inr(fair)}**, or ${money(fair / units)} per share.\nThe futures cost ${money(futures)} per share, or ${inr(futures * units)}. They are too **${up ? 'dear' : 'cheap'}**.` },
      {
        text: `**(b) ${up ? 'Buy the shares, sell the futures' : 'Sell the shares short, buy the futures'}**`,
        tables: [{ head: ['When', 'Step', 'Money (₹)'], rows: up
          ? [
              ['Today', 'Borrow the price of the shares and buy them. Sell the futures', 'Nil'],
              [`In ${monthsOf(k)}`, 'Receive the dividends and lend them', 'Nil'],
              ['On delivery', 'Hand over the shares and take the futures price', inr(futures * units)],
              ['', 'Receive the dividends lent, with interest', inr(income)],
              ['', 'Repay the loan with interest', `−${inr(spot * units + interest)}`],
              ['', '**Left before costs**', `**${inr(gain)}**`],
            ]
          : [
              ['Today', 'Borrow the shares, sell them and lend the money. Buy the futures', 'Nil'],
              [`In ${monthsOf(k)}`, 'Borrow money and pass the dividends on to the lender of the shares', 'Nil'],
              ['On delivery', 'Get back the money lent, with interest', inr(spot * units + interest)],
              ['', 'Repay the loan for the dividends, with interest', `−${inr(income)}`],
              ['', 'Take the shares, pay the futures price, and give the shares back', `−${inr(futures * units)}`],
              ['', '**Left before costs**', `**${inr(gain)}**`],
            ] }],
      },
      {
        text: '**(c) Two prices at the end**',
        tables: [{ head: ['Share on delivery', up ? 'Value of the shares' : 'Buying the shares back', 'Result of the futures', 'Together'], rows: ends.map((p) => [money(p), signed(at(p)[0]), signed(at(p)[1]), `**${signed(at(p)[0] + at(p)[1])}**`]) }],
      },
      { text: `Both rows end with the futures value of ${inr(futures * units)}${up ? '' : ' to be paid'}. All other sums of (b) are fixed from the start. So the price of the share does not matter.` },
      { text: `**(d) Costs**\nDealing: ${money(fee)} × ${units.toLocaleString('en-IN')} = ${inr(fee * units)}.\nMargin: ${inr(futures * units)} × ${margin}% = ${inr(locked)}. Interest: × ${r}% × ${m} ÷ 12 = ${inr(carry)}.\nTogether: **${inr(costs)}**.` },
      { text: `**(e) Decision: ${pays ? 'make the trade' : 'leave it'}.** ${inr(gain)} − ${inr(costs)} = ${pays ? `**${inr(net)}** is left, without a bet on the share.` : `−${inr(-net)}. The gap is real, but **the costs eat it up**. A gap within the costs is no arbitrage.`}\n${pays ? 'What could still go wrong' : 'Even with lower costs, some points could go wrong'}:\n- The daily settlement may ask for much cash ${up ? 'if the share climbs' : 'if the share falls'}, long before the gain comes in.\n- The dividend may be higher or lower than expected. This changes the fair price.\n- ${up ? 'Both deals must be made at the same moment. Within minutes the gap may be gone.' : 'The lender may ask for the shares back early, or nobody may be willing to lend them.'}` },
    ],
    guide: [
      step(1, `Interest of ${inr(interest)}, and dividends with interest of ${inr(income)}`),
      step(1, `Fair value: ${inr(fair)}. The futures are too ${up ? 'dear' : 'cheap'}`),
      step(1, `Trade of today: ${up ? 'loan, purchase of the shares, sale of the futures' : 'short sale of the shares, money lent, purchase of the futures'}`),
      step(1, `Flows on the day of the dividend and on delivery, with ${inr(gain)} left`),
      step(1, 'Both final prices give the same sum of shares and futures'),
      step(1, `Costs: dealing ${inr(fee * units)} and interest on the margin ${inr(carry)}`),
      step(1, `Decision: ${pays ? `trade, as ${inr(net)} is left` : 'no trade, as the costs are larger'}, with two dangers`),
    ],
    watch: [
      'Bring all sums to one day, the day of delivery. The dividend earns or costs interest from its own day only.',
      'The deal in futures itself brings no money today and costs none, apart from the margin. It is a promise to buy or sell later.',
      'Do not compare the futures with the price of today.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const names: Record<string, number> = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6 };
  const t = s.prompt.text;
  const [k, m] = [/per share in (\w+) month/, /delivery in (\w+) month/].map((re) => names[re.exec(t)?.[1] ?? ''] ?? NaN) as [number, number];
  const [spot, d, f, fee] = [/costs ₹ ([\d,]+) today/, /dividend of ₹ ([\d,]+) per/, /stand at ₹ ([\d,]+), and/, /together cost ₹ ([\d,]+) per/].map((re) => dec(s, re)) as [number, number, number, number];
  const n = dec(s, /one lot has (\d+) shares/) * dec(s, /trade with (\d+) lots/);
  const [r, share] = [dec(s, /lend at (\d+)% a year/) / 100, dec(s, /margin is (\d+)%/) / 100];
  const fairEach = spot * (1 + (r * m) / 12) - d * (1 + (r * (m - k)) / 12);
  const costs = n * (fee + (f * share * r * m) / 12);
  const gain = Math.abs(f - fairEach) * n;
  const words = s.answer.map((p) => p.text).join('\n');
  return words.includes(f > fairEach ? 'Buy the shares, sell the futures' : 'Sell the shares short, buy the futures') && words.includes(gain > costs ? 'Decision: make the trade' : 'Decision: leave it')
    && agrees(s, { interest: tidy((n * spot * r * m) / 12), income: tidy(n * d * (1 + (r * (m - k)) / 12)), fair: tidy(n * fairEach), gain: tidy(gain), costs: tidy(costs) });
}

export const carryUnit = wholeQuestion(unitsFor('R02')(1, 'Are the futures too dear?', 'Fair value with a dividend, the riskless trade with all its cash flows, a check at two final prices, costs and margin, and a decision', { build: patient(build, 1500), verify }));
