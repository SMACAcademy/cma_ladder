/** V35.d3: money moves twice in a year. The manager's return, the client's return, a bonus, and who caused the gap. */
import { roundTo, toDecimals } from '@/engine/math/round';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { BP, agrees, amount, grab, inPoints, inr, near, num, patient, points, rateCheck, signedRate, step, unitsFor } from './V25.kit';

const CLIENTS = ['Meghdoot Pension Trust', 'Saptarshi Provident Trust', 'Kaveri Teachers’ Trust', 'Aranya Workers’ Trust'] as const;
const MANAGERS = ['Ojas Advisers', 'Tulsi Capital', 'Navrang Advisers', 'Parijat Capital'] as const;
const LAKH = 100_000;
const lk = (x: number) => num(near(x));

function build(rng: Rng): DeskSheet | null {
  const [client, manager] = [rng.pick(CLIENTS), rng.pick(MANAGERS)];
  const start = rng.int(20, 60) * 100;
  const early = rng.bool();
  const [g1, g2, g3] = early ? [rng.int(8, 18), rng.int(-14, -4), rng.int(3, 14)] : [rng.int(-14, -4), rng.int(10, 20), rng.int(2, 10)];
  const w1 = near(start * (1 + g1 / 100));
  const f1 = rng.int(10, 40) * 100 * (early ? 1 : -1);
  if (!early && w1 + f1 < 0.35 * start) return null;
  const w2 = near((w1 + f1) * (1 + g2 / 100));
  const f2 = rng.int(4, 15) * 100 * (early ? -1 : 1);
  const w3 = near((w2 + f2) * (1 + g3 / 100));
  const time = ((w1 / start) * (w2 / (w1 + f1)) * (w3 / (w2 + f2)) - 1) * 100;
  const work = start + (f1 * 8) / 12 + (f2 * 4) / 12;
  const gain = w3 - start - f1 - f2;
  const client_ = (gain / work) * 100;
  const index = roundTo(time - rng.pick([-1, 1]) * rng.int(8, 40) / 10, 1);
  const rate = rng.pick([8, 10, 12, 15]);
  const lead = time - index;
  const bonus = lead > 0 ? near(((lead * rate) / 10_000) * work * LAKH) : 0;
  if (time < 2.5 || client_ < 2.2 && client_ > -2.2 || Math.abs(time - client_) < 1.2 || index < 1 || gain === 0 || Math.abs(lead) < 0.79) return null;
  const word = (f: number) => (f > 0 ? `paid in ₹ ${lk(f)} lakh` : `took out ₹ ${lk(-f)} lakh`);
  const lower = client_ < time;
  return {
    prompt: {
      text: `${manager} looks after the shares of ${client}. The trust decides alone when money comes and goes. At the start of the year the portfolio was worth ₹ ${lk(start)} lakh.\n- After four months it was worth ₹ ${lk(w1)} lakh. On this day the trust ${word(f1)}.\n- After eight months it was worth ₹ ${lk(w2)} lakh. On this day the trust ${word(f2)}.\n- At the end of the year it was worth ₹ ${lk(w3)} lakh.\nThe index with dividends made ${toDecimals(index, 1)}% in the year. The manager gets a bonus of ${rate}% of the gain that lies above the index, if there is one: lead in per cent × average money at work.\n\n(a) Find the time weighted return of the year.\n(b) Find the average money at work and the gain on it.\n(c) Is a bonus due, and how much?\n(d) A trustee says: “Our own return is what we live on, so the bonus should hang on it.” Answer, and explain what caused the gap between the two returns.`,
    },
    conventions: ['Weigh each payment by the months left in the year. The values given are those before the payment of the day.', 'Use unrounded rates for the bonus, and round it to the nearest rupee.', BP],
    checkpoints: [
      rateCheck('time', 'Time weighted return', time, 'Three stretches, each from after one payment to before the next. Multiply their factors.'),
      amount('work', 'Average money at work', near(work * LAKH), 'The first payment changed the sum for eight months, the second for four.', undefined, 0.0005),
      rateCheck('client', client_ > 0 ? 'Gain on the average money at work' : 'Loss on the average money at work, without its sign', Math.abs(client_), 'Take out what the trust itself has moved.', (o) => near((Math.abs(gain) * LAKH * 10_000) / (o.work ?? 1))),
      ...(bonus > 0 ? [amount('bonus', 'Bonus of the manager', bonus, 'The lead over the index, on the average money at work, times the rate.', (o) => near(((((o.time ?? 0) / 100 - index) * rate) / 10_000) * (o.work ?? 0)), 0.009)] : [amount('gap', 'Sum by which the year fell short of the index, on the average money at work', near((-lead / 100) * work * LAKH), 'Lead or gap in per cent × average money.', (o) => near(((index - (o.time ?? 0) / 100) / 100) * (o.work ?? 0)), 0.009)]),
    ],
    answer: [
      {
        text: '**(a) Time weighted return**',
        tables: [{
          head: ['Months', 'Worth at the start (₹ lakh)', 'Worth at the end (₹ lakh)', 'Factor'],
          rows: [['1 to 4', lk(start), lk(w1), toDecimals(w1 / start, 4)], ['5 to 8', `${lk(w1)} ${f1 > 0 ? '+' : '−'} ${lk(Math.abs(f1))} = ${lk(w1 + f1)}`, lk(w2), toDecimals(w2 / (w1 + f1), 4)], ['9 to 12', `${lk(w2)} ${f2 > 0 ? '+' : '−'} ${lk(Math.abs(f2))} = ${lk(w2 + f2)}`, lk(w3), toDecimals(w3 / (w2 + f2), 4)]],
        }],
      },
      { text: `${toDecimals(w1 / start, 4)} × ${toDecimals(w2 / (w1 + f1), 4)} × ${toDecimals(w3 / (w2 + f2), 4)} − 1 = ${inPoints(time)}.` },
      { text: `**(b) Average money at work**\n${lk(start)} ${f1 > 0 ? '+' : '−'} ${lk(Math.abs(f1))} × 8 ÷ 12 ${f2 > 0 ? '+' : '−'} ${lk(Math.abs(f2))} × 4 ÷ 12 = ₹ ${roundTo(work, 2).toLocaleString('en-IN')} lakh, or **${inr(near(work * LAKH))}**.\nResult: ${lk(w3)} − ${lk(start)} ${f1 > 0 ? '−' : '+'} ${lk(Math.abs(f1))} ${f2 > 0 ? '−' : '+'} ${lk(Math.abs(f2))} = ${gain < 0 ? 'a loss of ' : ''}₹ ${lk(Math.abs(gain))} lakh. On the average money this is ${client_ > 0 ? inPoints(client_) : `a loss of ${inPoints(-client_)}`}.` },
      {
        text: bonus > 0
          ? `**(c) Yes, a bonus is due.**\nLead: ${toDecimals(time, 2)} − ${toDecimals(index, 1)} = ${toDecimals(lead, 2)} points. On the average money: ${inr(near((lead / 100) * work * LAKH))}. Of this ${rate}%: **${inr(bonus)}**.`
          : `**(c) No bonus is due.**\nThe manager was behind the index: ${toDecimals(time, 2)} − ${toDecimals(index, 1)} = ${signedRate(lead)}. On the average money the year fell short by **${inr(near((-lead / 100) * work * LAKH))}**.`,
      },
      {
        text: [
          '**(d) Answer to the trustee**',
          `**The bonus should hang on the time weighted return.** ${manager} did not choose the days on which money came and went. With the trust’s own return the manager would be ${lower ? 'punished' : 'rewarded'} for decisions of the trust.`,
          `**The gap:** the trust earned ${signedRate(client_)}, the manager ${signedRate(time)}. ${early ? `The trust paid in after a rise of ${g1}%, and more money was at work when prices fell by ${-g2}%.` : `The trust took money out after a fall of ${-g1}%, and less money was at work when prices rose by ${g2}%.`} ${lower ? `This cost it about ${toDecimals(time - client_, 2)} points.` : ''}`.trim(),
          '**What the trustee is right about:** the trust does live on its own return. So it should look at its own plan for paying in and taking out, for example fixed sums on fixed days.',
        ].join('\n'),
      },
    ],
    guide: [
      step(1, 'Three stretches, each starting after a payment'),
      step(1, `Time weighted return of ${toDecimals(time, 2)}%`),
      step(1, `Average money at work of ₹ ${roundTo(work, 2).toLocaleString('en-IN')} lakh`),
      step(1, `Result of ${gain < 0 ? '−' : ''}₹ ${lk(Math.abs(gain))} lakh, or ${signedRate(client_)}`),
      step(1, bonus > 0 ? `Bonus of ${inr(bonus)}` : `No bonus: ${toDecimals(-lead, 2)} points behind the index`),
      step(1, 'Time weighted return as the yardstick for the manager, with the reason'),
      step(1, 'The gap explained by the days of the payments'),
    ],
    watch: ['The worth before a payment ends one stretch. The worth after it starts the next.', 'Payments of the client are neither gain nor loss.', 'Judge the person who decides: the manager by one return, the trust by the other.'],
  };
}

function verify(s: DeskSheet): boolean {
  const lakhs = [...s.prompt.text.matchAll(/₹ ([\d,]+) lakh/g)].map((m) => Number((m[1] ?? '').replace(/,/g, '')));
  const [v0, v1, x1, v2, x2, v3] = lakhs as [number, number, number, number, number, number];
  const signs = [...s.prompt.text.matchAll(/the trust (paid in|took out)/g)].map((m) => (m[1] === 'paid in' ? 1 : -1));
  const [a, b] = [x1 * (signs[0] ?? 0), x2 * (signs[1] ?? 0)];
  const index = grab(s, /dividends made ([\d.]+)%/);
  const rate = grab(s, /bonus of (\d+)% of the gain/);
  const time = 100 * Math.exp(Math.log(v1 / v0) + Math.log(v2 / (v1 + a)) + Math.log(v3 / (v2 + b))) - 100;
  // The money at work, month by month.
  let months = 0;
  for (let m = 1; m <= 12; m++) months += v0 + (m > 4 ? a : 0) + (m > 8 ? b : 0);
  const work = months / 12;
  const own = ((v3 - v0 - a - b) / work) * 100;
  const base = { time: points(time), work: near(work * LAKH), client: points(Math.abs(own)) };
  const over = ((time - index) / 100) * work * LAKH;
  return lakhs.length === 6 && (s.answer[3]?.text ?? '').includes(over > 0 ? 'Yes, a bonus is due' : 'No bonus is due')
    && agrees(s, over > 0 ? { ...base, bonus: near((over * rate) / 100) } : { ...base, gap: near(-over) });
}

export const flowsUnit = unitsFor('V35')(3, 'Whose return earns the bonus?', 'Time weighted return with two payments, the gain on the average money at work, a bonus above the index, and an answer to a trustee', { build: patient(build, 1500), verify });
