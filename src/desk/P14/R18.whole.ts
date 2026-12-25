/** R18.d1: a whole question. One bill in foreign money: no cover, forward contract, money market and call option in rupees of the due date, and advice under a loan limit and a budget. */
import { coverOfPayment, grown, withOption } from '@/engine/markets/exposure';
import { roundTo } from '@/engine/math/round';
import { SIMPLE, an, base, dec, drawQuote, fc, monthsText, moved, pickCcy, pickHouse, plain, r4, rateTable, stepOf, WORDS } from '@/generators/R/R18.shared';
import type { Rng } from '@/generators/rng';
import { wholeQuestion } from '../desk';
import type { DeskSheet } from '../types';
import { evenTo, printedQuote, printedRow } from './R18.kit';
import { amount, grab, near, patient } from './V01.kit';
import { agrees, inr, step, unitsFor } from './kit';

function build(rng: Rng): DeskSheet | null {
  const [h, c, m] = [pickHouse(rng), pickCcy(rng), rng.pick([3, 6])];
  const [homeIn, homeOut] = [rng.int(5, 7), rng.int(9, 12)];
  const abroadIn = rng.int(2, 4);
  const abroadOut = abroadIn + rng.int(2, 3);
  const spot = drawQuote(rng, c);
  const n = near(rng.int(20, 75) * 8000 * grown(abroadIn, m));
  const parity = spot.ask * (grown(homeOut, m) / grown(abroadIn, m)) * (1 + rng.int(-9, 5) / 1000);
  const fwd = moved(spot, stepOf(1, (parity - spot.ask) * 100), 0.01);
  const forward = near(n * fwd.ask);
  const place = near(n / grown(abroadIn, m));
  const rupees = near(place * spot.ask);
  const money = near(rupees * grown(homeOut, m));
  const strike = Math.round(fwd.ask) + rng.pick([-1, 0, 0]);
  const premium = roundTo((spot.ask * rng.int(11, 19)) / 1000, 1);
  const carried = near(n * premium * grown(homeOut, m));
  const cap = near(n * strike) + carried;
  const [low, high] = [spot.ask * (1 - rng.int(4, 7) / 100), spot.ask * (1 + rng.int(6, 9) / 100)].map((x) => roundTo(Math.round(x * 2) / 2, 2)) as [number, number];
  const cheap = near(n * low) + carried;
  const even = roundTo(fwd.ask - premium * grown(homeOut, m), 4);
  const limit = evenTo(rupees * (rng.bool(0.45) ? 0.8 : 1.25), 1_00_000);
  const budget = evenTo(rng.bool(0.45) ? cap * 1.006 : (cap + Math.max(forward, money)) / 2, 10_000);
  const gap = Math.abs(forward - money);
  if (gap < forward * 0.0015 || Math.max(forward, money) > budget - 20_000 || Math.abs(cap - budget) < forward * 0.002 || near(n * high) <= budget || low >= even - 0.3 || cap <= Math.max(forward, money) || strike >= high) return null;
  const room = limit >= rupees;
  const byMoney = money < forward && room;
  const [best, bestName] = byMoney ? [money, 'money market'] : [forward, 'forward contract'];
  const optionOk = cap <= budget;
  const term = monthsText(m);
  const g = (r: number) => dec(grown(r, m), 4);
  return {
    prompt: {
      text: `${h.firm} has bought ${h.buys} from a seller in foreign money. The bill of ${fc(c, n)} has to be paid in ${term}. The firm sells its own goods at prices that are fixed for the whole year. It has rupee loans and can raise at most ${inr(limit)} more from its bank. The board has set a budget: in rupees of the due date, the bill may cost no more than ${inr(budget)}. A call option for the due date at ₹ ${strike} per ${base(c)} costs a premium of ₹ ${dec(premium, 2)} per ${base(c)}, to be paid today with borrowed rupees. The bank does not count this small loan against the limit.\n\n(a) What will the bill cost on the due date with a forward contract, and what with cover in the money market?\n(b) What is the most that it can cost with the option? What does it cost with the option if ${an(c)} is then worth ₹ ${dec(low, 2)}?\n(c) Compare all ways, and also no cover at all, for a spot rate of ₹ ${dec(low, 2)} and of ₹ ${dec(high, 2)} on the due date. Below which spot rate does the option turn out better than the forward contract?\n(d) Advise the board. Keep the loan limit, the budget and the fixed selling prices in mind.`,
      tables: [
        rateTable(c, [['Spot', spot], [`${m} months forward`, fwd]]),
        { head: ['Interest a year', 'Deposit', 'Loan'], rows: [['Rupees', `${homeIn}%`, `${homeOut}%`], [c.many.charAt(0).toUpperCase() + c.many.slice(1), `${abroadIn}%`, `${abroadOut}%`]] },
      ],
    },
    conventions: [
      `The quotation gives the rupees for one ${c.one}. Bid and ask are the rates of the bank.`,
      SIMPLE,
      'On the due date, buying and selling rates are taken as equal.',
      'Round sums to the nearest rupee and the spot rate in part (c) to four decimal places. There are no other charges.',
    ],
    checkpoints: [
      amount('forward', 'Cost with the forward contract', forward, 'The bank sells, so its ask counts.'),
      amount('today', 'Rupees to be borrowed today for the money market', rupees, 'Buy only as much foreign money as will grow to the bill.', undefined, 0.0002),
      amount('money', 'Cost with the money market, on the due date', money, 'Add the interest on the rupee loan for these months.', (own) => near((own.today ?? 0) * grown(homeOut, m)), 0.0002),
      amount('premium', 'Premium with its interest, on the due date', carried, 'The premium was borrowed, too.', undefined, 0.0002),
      amount('cap', 'Highest cost with the option', cap, 'It is used if the foreign money is dearer than the exercise price.', (own) => near(n * strike) + (own.premium ?? 0), 0.0001),
      amount('cheap', `Cost with the option at a spot rate of ₹ ${dec(low, 2)}`, cheap, 'Would you use the option then?', (own) => near(n * low) + (own.premium ?? 0), 0.0001),
    ],
    answer: [
      {
        text: [
          '**(a) Two ways that fix the cost today**',
          `**Forward contract:** the bank sells ${c.many} at its ask. ${plain(n)} × ${r4(fwd.ask)} = **${inr(forward)}**.`,
          `**Money market:** borrow rupees, buy ${c.many} now, place them at ${abroadIn}% a year.`,
          `- To be placed today: ${plain(n)} ÷ ${g(abroadIn)} = ${fc(c, place)}`,
          `- Rupees to be borrowed: ${plain(place)} × ${r4(spot.ask)} = **${inr(rupees)}**`,
          `- To be paid back: ${inr(rupees)} × ${g(homeOut)} = **${inr(money)}**`,
          `The ${money < forward ? 'money market' : 'forward contract'} is cheaper by ${inr(gap)}.`,
        ].join('\n'),
      },
      {
        text: [
          '**(b) Option**',
          `Premium: ${plain(n)} × ${dec(premium, 2)} × ${g(homeOut)} = **${inr(carried)}** on the due date. It is paid in any case.`,
          `Highest cost, if the option is used: ${plain(n)} × ${strike} = ${inr(near(n * strike))}, with the premium **${inr(cap)}**.`,
          `At ₹ ${dec(low, 2)} the option is left to lapse: ${plain(n)} × ${dec(low, 2)} = ${inr(near(n * low))}, with the premium **${inr(cheap)}**.`,
        ].join('\n'),
      },
      {
        text: '**(c) Comparison**',
        tables: [{
          caption: 'Cost on the due date (₹)',
          head: ['Way', `Spot ₹ ${dec(low, 2)}`, `Spot ₹ ${dec(high, 2)}`, 'Known today?'],
          rows: [
            ['No cover', plain(near(n * low)), plain(near(n * high)), 'No'],
            ['Forward contract', plain(forward), plain(forward), 'Yes'],
            ['Money market', plain(money), plain(money), 'Yes'],
            ['Call option', plain(cheap), plain(cap), 'Only the highest sum'],
          ],
        }],
      },
      { text: `**Even point:** spot rate + premium with interest = forward rate. ${r4(fwd.ask)} − ${dec(premium, 2)} × ${g(homeOut)} = **₹ ${r4(even)}**. Below this rate the option does better than the forward contract.` },
      {
        text: [
          `**(d) Advice: take the ${bestName}.**`,
          byMoney
            ? `It is the cheapest way with a certain cost of ${inr(best)}, and the loan of ${inr(rupees)} fits into the limit of ${inr(limit)}. The firm should bear in mind that this uses up most of its room for loans, while a forward contract would leave it free.`
            : money < forward
              ? `The money market would be cheaper by ${inr(gap)}, but it needs a loan of ${inr(rupees)} today, and the bank gives no more than ${inr(limit)}. The forward contract costs ${inr(best)}, needs no such loan, and stays within the budget.`
              : `It is the cheapest way with a certain cost of ${inr(best)}. ${room ? 'It also leaves the room for loans untouched.' : `The money market is dearer and needs a loan of ${inr(rupees)}, which is more than the limit of ${inr(limit)}.`}`,
          optionOk
            ? `**The option is possible, too.** Its highest cost of ${inr(cap)} stays within the budget of ${inr(budget)}. It would cost up to ${inr(cap - best)} more than the advice above, and it pays only after a clear fall of the ${c.one}. It fits a board that is ready to pay for this chance.`
            : `**The option is ruled out.** It could cost ${inr(cap)}, more than the budget of ${inr(budget)}.`,
          `**No cover is ruled out.** At ₹ ${dec(high, 2)} the bill would cost ${inr(near(n * high))}. The selling prices are fixed, so the firm could not pass this on.`,
          `If the ${c.one} falls later, the firm will have paid more than the market asks. This does not make the advice wrong: the rate of that day is not known today, and the firm lives from its trade, not from the rate.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Forward contract at the ask: ${inr(forward)}`),
      step(1, `Money market: ${fc(c, place)} bought today for ${inr(rupees)} of borrowed money`),
      step(1, `Money market on the due date: ${inr(money)}, and the comparison of the two`),
      step(1, `Option: premium with interest of ${inr(carried)} and a highest cost of ${inr(cap)}`),
      step(1, `Option left to lapse at the lower rate: ${inr(cheap)}, and the table of all four ways`),
      step(1, `Even point of the option at a spot rate of ₹ ${r4(even)}`),
      step(1, `Clear advice for the ${bestName}, which weighs loan limit, budget and fixed prices`),
    ],
    watch: [
      'Bring every way to the same day before you compare. The loan of the money market runs until the due date.',
      'The premium counts even if the option is not used.',
      'The cheapest way on paper has to pass the limits that the case sets.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const t = s.prompt.text;
  const m = WORDS.indexOf((/be paid in (\w+) months/.exec(t)?.[1] ?? '') as (typeof WORDS)[number]);
  const [n, limit, budget, strike, premium, low] = [/The bill of \D*([\d,]*\d)/, /at most ₹ ([\d,]+\d)/, /no more than ₹ ([\d,]+\d)/, /due date at ₹ (\d+) per/, /premium of ₹ ([\d.]+\d) per/, /is then worth ₹ ([\d.]+\d)/].map((re) => grab(s, re)) as [number, number, number, number, number, number];
  const [spot, fwd] = [printedQuote(s, 'Spot'), printedQuote(s, `${m} months forward`)];
  const [homeOut] = [printedRow(s, 'Rupees')[1] as number];
  const abroadIn = Number((s.prompt.tables?.[1]?.rows[1]?.[1] ?? '').replace('%', ''));
  const x = coverOfPayment({ amount: n, ask: spot.ask, placeAt: abroadIn, borrowAt: homeOut, months: m });
  const o = (rate: number) => withOption({ kind: 'call', amount: n, strike, premium, rate: homeOut, months: m, spot: rate });
  const forward = near(n * fwd.ask);
  const wise = near(x.cost) < forward && x.rupees <= limit ? 'money market' : 'forward contract';
  const last = s.answer[4]?.text ?? '';
  return last.startsWith(`**(d) Advice: take the ${wise}.**`) && last.includes('The option is possible, too') === o(9999).total <= budget
    && agrees(s, { forward, today: near(x.rupees), money: near(x.cost), premium: near(o(low).premium), cap: near(o(9999).total), cheap: near(o(low).total) });
}

export const wholeUnit = wholeQuestion(unitsFor('R18')(1, 'One bill, four ways to pay it', 'Forward contract, money market and call option for a payment in foreign money, compared on the due date, with advice under a loan limit and a budget', { build: patient(build, 800), verify }));
