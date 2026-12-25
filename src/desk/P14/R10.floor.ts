/** R10.d3: a trust that needs a least income. A floor bought as such, or made of a cap and a swap: worth, proof by cases, choice, and a check against the need. */
import { annuity } from '@/engine/markets/capsFloors';
import { roundTo } from '@/engine/math/round';
import type { Rng } from '@/generators/rng';
import type { Checkpoint, DeskSheet } from '../types';
import { BANKS, CRORE, bps, crores, f4, firm } from './R08.kit';
import { amount, grab, near, patient } from './V01.kit';
import { agrees, inr, step, unitsFor } from './kit';

const TRUSTS = [['Aranya School Trust', 'grants for pupils'], ['Sindhuja Hospital Trust', 'free treatment of poor patients'], ['Kalpavriksha Foundation', 'its village libraries'], ['Malati Hostel Trust', 'running its hostels'], ['Udaya Sports Foundation', 'its coaching centres']] as const;

function build(rng: Rng): DeskSheet | null {
  const [who, use] = rng.pick(TRUSTS);
  const [one, two] = rng.shuffle([...BANKS]) as [string, string];
  const sum = rng.int(3, 16) * 5 * CRORE;
  const years = rng.int(2, 5);
  const factor = roundTo(annuity(rng.pick([6, 6.5, 7, 7.5]), years), 4);
  const swap = rng.int(132, 152) * 5;
  const k = swap + rng.pick([-1, -1, -1, 1]) * rng.int(4, 14) * 5;
  const less = rng.int(1, 5) * 5;
  const worth = ((sum * (swap - k)) / 10_000) * factor;
  const base = Math.round((sum * years * rng.int(14, 34)) / 1e4 / 1e4) * 1e4;
  const cap = Math.round((base + worth) / 1e4) * 1e4;
  const made = near(cap - worth);
  const quote = Math.round((made * (1 + (rng.pick([-1, 1]) * rng.int(6, 22)) / 100)) / 1e4) * 1e4;
  const gap = Math.abs(quote - made);
  if (cap < sum * 0.002 || made < sum * 0.002 || !firm(worth) || !firm(cap - worth) || gap < 40_000) return null;
  const self = made < quote;
  const price = Math.min(made, quote);
  const spread = near(price / factor);
  const least = (sum * (k - less)) / 10_000 - spread;
  const need = Math.round((least + rng.pick([-1, 1]) * (sum * rng.int(6, 22)) / 1e4) / 1e5) * 1e5;
  if (Math.abs(need - least) < sum / 4000 || !firm(price / factor)) return null;
  const ok = least >= need;
  const below = swap > k;
  const [low, high] = [k - 100, k + 100];
  const checkpoints: Checkpoint[] = [
    amount('worth', `Worth today of the swap rate of ${two} against the strike of the floor`, near(Math.abs(worth)), 'How much is the yearly difference, and what is it worth today?', undefined, 0.0002),
    amount('made', 'Cost of the floor that the trust makes itself', made, 'Is the sum of (a) received or paid today?', (own) => cap - (below ? 1 : -1) * (own.worth ?? 0), 0.0005),
    amount('gap', 'Difference to the floor that is offered', gap, 'Compare the two prices of today.', (own) => Math.abs(quote - (own.made ?? 0)), 0.002),
    amount('least', 'Least income of the trust in a year', least, 'Three items: the floor, what the deposit brings below the reference rate, and the premium.', self ? (own) => (sum * (k - less)) / 10_000 - (own.made ?? 0) / factor : undefined, 0.0005),
  ];
  const cell = (x: number) => (x === 0 ? '—' : `${x < 0 ? '−' : ''}${bps(Math.abs(x))}`);
  const path = (r: number) => [Math.max(0, r - k), k - r];
  const lines = (r: number) => [cell(path(r)[0] as number), cell(path(r)[1] as number), cell((path(r)[0] as number) + (path(r)[1] as number))];
  const [atLow, atHigh] = [lines(low), lines(high)];
  return {
    prompt: {
      text: `${who} has placed ${crores(sum)} for ${years} years at the reference rate − ${bps(less)}, with yearly interest. It uses the income for ${use} and needs at least ${inr(need)} a year. It wants shelter from low rates, but also to gain if rates rise.\n\n${one} offers a floor at ${bps(k)} for ${inr(quote)}, paid at once. ${two} offers a cap at ${bps(k)} for ${inr(cap)}, paid at once, and also new swaps at ${bps(swap)} fixed. In place of a swap at this rate, it will make one in which the trust receives ${bps(k)} fixed and pays the reference rate; the difference is then settled in one sum today. The annuity factor for the ${years} years is ${f4(factor)}.\n\n(a) What is the difference between the two fixed rates worth today, and who pays it?\n(b) Show that the cap together with the swap at ${bps(k)} works like a floor. Use reference rates of ${bps(low)} and ${bps(high)}.\n(c) What does this floor of its own cost ${who}? Should it rather take the offer of ${one}?\n(d) Take the cheaper way and spread its cost over the ${years} years with the annuity factor. Is the need of the trust safe in every year? If so, how much is left at the least? If not, what could it do?`,
    },
    conventions: ['All contracts have the sum, the dates and the reference rate of the deposit, and all periods are covered.', 'Payments of interest are made once a year. Round sums to the nearest rupee. Leave out tax and the risk that a bank fails.'],
    checkpoints,
    answer: [
      { text: `**(a) Swap at the strike**\nThe trust receives ${bps(k)} in place of ${bps(swap)}, so ${bps(Math.abs(swap - k))} a year ${below ? 'too little' : 'more than the market gives'}. ${crores(sum)} × ${bps(Math.abs(swap - k))} = ${inr((sum * Math.abs(swap - k)) / 10_000)} a year. ${inr((sum * Math.abs(swap - k)) / 10_000)} × ${f4(factor)} = **${inr(near(Math.abs(worth)))}**.\n${below ? `**${two} pays** this sum to the trust today.` : `**The trust pays** this sum to ${two} today.`}` },
      {
        text: '**(b) A floor made of two contracts**',
        tables: [{
          caption: 'Received by the trust, in per cent of the sum',
          head: ['Contract', `Rate ${bps(low)}`, `Rate ${bps(high)}`],
          rows: [
            ['Cap bought', atLow[0] as string, atHigh[0] as string],
            [`Swap: ${bps(k)} less the reference rate`, atLow[1] as string, atHigh[1] as string],
            ['**Together**', `**${atLow[2]}**`, `**${atHigh[2]}**`],
          ],
        }],
      },
      { text: `Below ${bps(k)} the trust gets just what is missing. Above it, the cap pays what the swap costs, and nothing is left. This is a floor at ${bps(k)}.` },
      {
        text: `**(c) Which floor?**\nOwn floor: ${inr(cap)} ${below ? '−' : '+'} ${inr(near(Math.abs(worth)))} = **${inr(made)}**. Offer of ${one}: ${inr(quote)}.\n**${who} should ${self ? 'make the floor itself' : `buy the floor of ${one}`}.** This is cheaper by **${inr(gap)}**. ${self ? 'It has to watch two contracts in place of one, but both are with the same bank.' : 'It also has one contract to watch and not two.'}`,
      },
      {
        text: [
          '**(d) Is the need safe?**',
          `Cost spread: ${inr(price)} ÷ ${f4(factor)} = ${inr(spread)} a year.`,
          `Least income: ${crores(sum)} × (${bps(k)} − ${bps(less)}) = ${inr((sum * (k - less)) / 10_000)}. Less ${inr(spread)}, this makes **${inr(least)}**.`,
          ok
            ? `**The need is safe.** ${inr(need)} are covered in every year, with ${inr(least - need)} to spare at the least. In years with high rates the trust has more.`
            : `**The need is not safe.** In a bad year ${inr(need - least)} of the ${inr(need)} would be missing. The trust could take a floor with a higher strike, which costs more. It could sell a cap at a high rate to pay for this, and give up a part of the gain. Or it could receive the fixed rate of ${bps(swap)} in a swap: this makes ${inr((sum * (swap - less)) / 10_000)} a year without a premium, ${(sum * (swap - less)) / 10_000 >= need ? 'enough for the need, but without a gain from rising rates' : 'which is not enough either, so the need itself has to be looked at'}.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Difference of the fixed rates worth ${inr(near(Math.abs(worth)))} today`),
      step(0.5, `Sum is ${below ? 'received' : 'paid'} by the trust`),
      step(1, 'Both cases shown: what is missing below the strike, nothing above it'),
      step(1, `Own floor costs ${inr(made)}`),
      step(1, `Clear choice, with ${inr(gap)} of difference`),
      step(0.5, `Cost spread: ${inr(spread)} a year`),
      step(1, `Least income of ${inr(least)}`),
      step(1, ok ? `Need of ${inr(need)} safe, with what is left` : `Need of ${inr(need)} not safe, with a way out that fits the trust`),
    ],
    watch: [
      'An investor fears low rates. Do not advise a cap alone.',
      below ? 'A swap in which too little is received has to be made good by a payment to the trust. It lowers the cost.' : 'A swap in which more than the market rate is received has to be paid for. It raises the cost.',
      'The deposit brings less than the reference rate. Take this off from the least income.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const at = (re: RegExp) => grab(s, re);
  const N = at(/placed ₹ (\d+) crore/) * CRORE;
  const [less, need, k, quote, cap, sw, A] = [at(/rate − ([\d.]+)%/), at(/at least ₹ ([\d,]+\d) a year/), at(/a floor at ([\d.]+)%/), at(/a floor at [\d.]+% for ₹ ([\d,]+\d),/), at(/a cap at [\d.]+% for ₹ ([\d,]+\d),/), at(/swaps at ([\d.]+)%/), at(/years is ([\d.]+\d)\./)];
  const worth = ((N * (sw - k)) / 100) * A;
  const made = near(cap - worth);
  const least = near((N * (k - less)) / 100) - near(Math.min(made, quote) / A);
  return (s.answer[3]?.text ?? '').includes(made < quote ? 'should make the floor itself' : 'should buy the floor of') && (s.answer[4]?.text ?? '').includes(least >= need ? 'The need is safe' : 'The need is not safe')
    && agrees(s, { worth: near(Math.abs(worth)), made, gap: Math.abs(quote - made), least });
}

export const floorUnit = unitsFor('R10')(3, 'A least income for a trust', 'A floor bought or made of a cap and a swap, a proof by cases, and a check against what the trust needs', { build: patient(build, 600), verify });
