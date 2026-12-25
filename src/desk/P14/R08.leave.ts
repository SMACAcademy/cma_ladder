/** R08.d2: a running swap whose loan is gone. Its value as two bonds, the fair rate of a new swap, and two ways to get out. */
import { fixedSide, floatingSide, parRate } from '@/engine/markets/swaps';
import { roundTo } from '@/engine/math/round';
import type { Rng } from '@/generators/rng';
import type { Checkpoint, DeskSheet } from '../types';
import { BANKS, CRORE, FIRMS, bps, crores, f4, firm, total } from './R08.kit';
import { amount, grab, near, patient, plainCheck } from './V01.kit';
import { agrees, inr, num, step, unitsFor } from './kit';

const REASONS = ['It has sold a part of its business and repaid the loan in full.', 'A new partner has brought in capital, and the loan has been repaid.', 'It has sold its city office and repaid the loan with the money.'] as const;

function build(rng: Rng): DeskSheet | null {
  const who = rng.pick(FIRMS);
  const [old, second] = rng.shuffle([...BANKS]) as [string, string];
  const n = rng.int(3, 4);
  const sum = rng.int(4, 16) * 5 * CRORE;
  const start = rng.int(56, 76) / 10;
  const slope = rng.pick([-0.1, 0.1, 0.2]);
  const f = Array.from({ length: n }, (_, k) => roundTo((1 + (start + slope * k) / 100) ** -(k + 1), 4));
  const next = Math.round(((1 / (f[0] as number) - 1) * 10_000) / 5) * 5;
  const fair = parRate(f) * 100;
  const c = Math.round(fair / 5) * 5 + rng.pick([-1, 1, 1]) * rng.int(12, 30) * 5;
  const [fix, flo] = [fixedSide(sum, (sum * c) / 10_000, f), floatingSide(sum, (sum * next) / 10_000, f[0] as number)];
  const q = Math.floor(fair / 5) * 5 - rng.int(0, 3) * 5;
  const value = flo - fix;
  const back = ((q - c) * sum * total(f)) / 10_000;
  const quote = roundTo(value - rng.pick([0.0008, 0.0015, 0.003, 0.005]) * sum, -4);
  const gap = Math.abs(back - quote);
  if (![fix, flo, back].every(firm) || !firm(fair) || gap < sum * 0.0004 || Math.sign(quote) !== Math.sign(value) || Math.sign(back) !== Math.sign(value) || Math.abs(value) < sum * 0.01) return null;
  const loss = value < 0;
  const close = quote > back;
  const [vFix, vFlo] = [near(fix), near(flo)];
  const v = Math.abs(vFlo - vFix);
  const w = loss ? 'cost' : 'bring';
  const checkpoints: Checkpoint[] = [
    amount('fix', 'Fixed side, taken as a bond', vFix, 'All fixed payments, and the principal at the end.'),
    amount('flo', 'Floating side, taken as a bond', vFlo, 'What will it be worth right after the next payment?'),
    amount('value', `${loss ? 'Loss' : 'Gain'} of ${who} on the swap today`, v, 'Set one side against the other.', (own) => Math.abs((own.flo ?? 0) - (own.fix ?? 0)), 0.0002),
    plainCheck('fair', 'Fair fixed rate of a new swap, in basis points (1.25% is 125)', near(fair), 'With it, the fixed side is worth its principal.', undefined, 1),
    amount('back', `Present value of what the second swap leaves to be ${loss ? 'paid' : 'received'}`, near(Math.abs(back)), 'The floating sides cancel out. What is left each year?', undefined, 0.0002),
    amount('gap', 'Difference between the two ways out', Math.abs(near(Math.abs(back)) - Math.abs(quote)), 'Compare both in rupees of today.', (own) => Math.abs((own.back ?? 0) - Math.abs(quote)), 0.002),
  ];
  const facts = f.map((x, i) => [`${i + 1} year${i > 0 ? 's' : ''}`, f4(x)]);
  return {
    prompt: {
      text: `${who} pays ${bps(c)} fixed to ${old} in a swap on ${crores(sum)} and receives the one-year reference rate. The swap was made to protect a floating rate loan. ${rng.pick(REASONS)} The swap still has ${n} yearly payments to go. The payment of today has just been made, and the floating rate for the coming year has been set at ${bps(next)}.\n\n(a) What is the swap worth to ${who} today? Take each side as a bond.\n(b) Which fixed rate would be fair for a new swap of ${n} years? Use it to check the sign of your result in (a).\n(c) There are two ways out. ${old} would end the swap today ${loss ? 'against a payment **from**' : 'with a payment **to**'} ${who} of ${inr(Math.abs(quote))}. Or ${who} makes a second swap with ${second}: it receives ${bps(q)} fixed and pays the reference rate, on the same sum and dates. Which way is better for ${who}, and by how much? Name one point that speaks for ending the swap even when the figures are close.\n(d) Why should ${who} not simply keep the swap?`,
      tables: [{ caption: 'Discount factors of today', head: ['Paid after', 'Factor'], rows: facts }],
    },
    conventions: ['Use the factors as given and leave out tax. Round each value to the nearest rupee and go on with the rounded figures.', 'Right after a payment, the floating side is worth its principal.'],
    checkpoints,
    answer: [
      {
        text: [
          '**(a) Two bonds**',
          `Fixed side: ${crores(sum)} × ${bps(c)} = ${inr((sum * c) / 10_000)} a year. ${inr((sum * c) / 10_000)} × ${f4(total(f))} + ${inr(sum)} × ${f4(f[n - 1] as number)} = **${inr(vFix)}**.`,
          `Floating side: the next payment is ${inr((sum * next) / 10_000)}. (${inr(sum)} + ${inr((sum * next) / 10_000)}) × ${f4(f[0] as number)} = **${inr(vFlo)}**.`,
          `${who} holds the floating side and owes the fixed one. So the swap is ${loss ? 'a loss' : 'a gain'} of **${inr(v)}** for it.`,
        ].join('\n'),
      },
      { text: `**(b) Fair rate**\n(1 − ${f4(f[n - 1] as number)}) ÷ ${f4(total(f))} = ${bps(near(fair))}, or **${num(near(fair))}** basis points. ${who} pays ${bps(c)}, which is ${loss ? 'more than a new swap would cost. So the swap must be a loss' : 'less than a new swap would cost. So the swap must be a gain'} for it, as found in (a).` },
      {
        text: '**(c) Two ways out**',
        tables: [{
          caption: 'Per year with both swaps',
          head: ['Item', 'Paid', 'Received'],
          rows: [['First swap', bps(c), 'reference rate'], ['Second swap', 'reference rate', bps(q)], [`**Left to ${loss ? 'pay' : 'receive'}**`, loss ? `**${bps(c - q)}**` : '—', loss ? '—' : `**${bps(q - c)}**`]],
        }],
      },
      {
        text: [
          `${crores(sum)} × ${bps(Math.abs(q - c))} × ${f4(total(f))} = **${inr(near(Math.abs(back)))}** in rupees of today. Ending the swap would ${w} ${inr(Math.abs(quote))}.`,
          close ? `**${who} should end the swap.** This is better by **${inr(checkpoints[5]?.value ?? 0)}**, and nothing is left open.` : `**${who} should make the second swap.** This is better by **${inr(checkpoints[5]?.value ?? 0)}**, as long as both banks are sound.`,
          `For ending the swap speaks that there is **one contract less in place of one more**. With two swaps, ${who} has ${n} more years of payments and work, uses up credit lines with two banks, and suffers if one of them fails.`,
        ].join('\n'),
      },
      { text: `**(d) Keeping the swap**\nThe loan is gone, so the swap no longer protects anything. ${who} would win if rates rise and lose if they fall. This is a bet on rates, and not the trade of the company. What was paid or received so far does not matter for this choice.` },
    ],
    guide: [
      step(1, `Fixed side as a bond: ${inr(vFix)}`),
      step(1, `Floating side as a bond: ${inr(vFlo)}`),
      step(0.5, `${loss ? 'Loss' : 'Gain'} of ${inr(v)}, with the right sign for the payer of the fixed rate`),
      step(1, `Fair rate of ${bps(near(fair))}, used to check the sign`),
      step(1, `Second swap: ${bps(Math.abs(q - c))} a year left, or ${inr(near(Math.abs(back)))} today`),
      step(1, `Clear choice (${close ? 'end the swap' : 'second swap'}) with the difference in rupees`),
      step(0.5, 'A point for ending the swap: one contract less, or the risk of two banks'),
      step(1, 'Without the loan the swap is an open bet on rates'),
    ],
    watch: [
      'Do not leave the principal out. In the two sums it stands at different dates, so it does not cancel out.',
      loss ? 'A payer of a fixed rate above the market has a loss. If your figure is a gain, the two sides are turned round.' : 'A payer of a fixed rate below the market has a gain. If your figure is a loss, the two sides are turned round.',
      'Bring the yearly difference of the two swaps to today before you compare it with a payment of today.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const f = (s.prompt.tables?.[0]?.rows ?? []).map((r) => Number(r[1]));
  const P = grab(s, /swap on ₹ (\d+) crore/) * CRORE;
  const [c, next, q] = [grab(s, /pays ([\d.]+)% fixed/), grab(s, /been set at ([\d.]+)%/), grab(s, /receives ([\d.]+)% fixed/)];
  const pays = s.prompt.text.includes('**from**');
  const quote = grab(s, /of ₹ ([\d,]+\d)\. Or/) * (pays ? -1 : 1);
  const F = total(f);
  const last = f[f.length - 1] as number;
  // The bonds added up date by date.
  const fix = near(f.reduce((v, x, i) => v + x * ((P * c) / 100 + (i === f.length - 1 ? P : 0)), 0));
  const flo = near(P * (f[0] as number) + ((P * next) / 100) * (f[0] as number));
  const back = near((P * Math.abs(q - c) * F) / 100);
  const signed = pays ? -back : back;
  return f.length === grab(s, /has (\d) yearly/) && pays === flo < fix && (s.answer[3]?.text ?? '').includes(quote > signed ? 'should end the swap' : 'should make the second swap')
    && agrees(s, { fix, flo, value: Math.abs(flo - fix), fair: near(((1 - last) / F) * 10_000), back, gap: Math.abs(signed - quote) });
}

export const leaveUnit = unitsFor('R08')(2, 'The loan is gone, the swap is not', 'Value of a running swap as two bonds, the fair rate of a new one, and two ways out with a reasoned choice', { build: patient(build, 400), verify });
