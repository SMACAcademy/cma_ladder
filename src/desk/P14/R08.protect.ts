/** R08.d3: bonds with and without protection, or Government bonds: premium, payment, the chance behind the spread, averages and a limit. */
import { chanceBehind, protectionPayment, protectionPremium } from '@/engine/markets/swaps';
import { roundTo } from '@/engine/math/round';
import type { Rng } from '@/generators/rng';
import type { Checkpoint, DeskSheet } from '../types';
import { CRORE, FIRMS, bps, crores, firm } from './R08.kit';
import { amount, grab, near, patient, plainCheck } from './V01.kit';
import { agrees, inr, num, step, unitsFor } from './kit';

const FUNDS = ['Udaan Pension Fund', 'Neelgiri Staff Fund', 'Sagarika Gratuity Fund', 'Himadri Provident Fund', 'Coromandel Welfare Fund', 'Aravalli Insurance Trust'] as const;
const WAYS = ['Keep the bonds, no protection', 'Keep the bonds, with protection', 'Government bonds'] as const;

function build(rng: Rng): DeskSheet | null {
  const [fund, issuer] = [rng.pick(FUNDS), rng.pick(FIRMS)];
  const face = rng.int(4, 16) * 5 * CRORE;
  const gov = rng.int(130, 144) * 5;
  const spread = rng.int(16, 48) * 5;
  const coupon = gov + spread + rng.int(2, 16) * 5;
  const rec = rng.pick([25, 30, 35, 40, 45, 50]);
  const p = rng.int(2, 14) * 50;
  const days = rng.pick([90, 91, 92]);
  const limit = (face * rng.pick([5, 10, 20, 75, 80])) / 100;
  const quarter = protectionPremium(face, spread, days);
  const paid = near(protectionPayment(face, rec));
  const behind = chanceBehind(spread / 100, rec) * 100;
  const q = p / 10_000;
  const year = (bp: number) => (face * bp) / 10_000;
  const [bare, cover, safe] = [(1 - q) * year(coupon) - q * paid, (1 - q) * year(coupon) - year(spread), year(gov)];
  const far = (x: number, y: number) => Math.abs(x - y) > face * 0.0004;
  if (![quarter, behind].every(firm) || !Number.isInteger(roundTo(bare, 6)) || !Number.isInteger(roundTo(cover, 6)) || bare < face * 0.005 || cover < face * 0.005) return null;
  if (!far(bare, cover) || !far(bare, safe) || !far(cover, safe) || Math.abs(behind - p) < 25) return null;
  const allowed = [paid <= limit, year(spread) <= limit, true];
  if (!allowed[1]) return null;
  const means = [bare, cover, safe].map((x) => near(x));
  const best = [0, 1, 2].filter((i) => allowed[i]).reduce((a, b) => ((means[b] as number) > (means[a] as number) ? b : a));
  const top = means.indexOf(Math.max(...means));
  const [b0, b1, b2] = means as [number, number, number];
  const checkpoints: Checkpoint[] = [
    amount('quarter', `Premium for a quarter of ${days} days`, near(quarter), 'The spread is for a year.'),
    amount('paid', 'Payment of the seller after a default', paid, 'Which part of the face value is lost?'),
    plainCheck('behind', 'Chance of default behind the spread, in basis points (1.25% is 125)', near(behind), 'At which chance is the expected payment as large as the premium?', (own) => spread / ((own.paid ?? 1) / face), 1),
    amount('bare', 'Average result in a year without protection', b0, 'Weigh the year with interest and the year with a default by their chances.', (own) => (1 - q) * year(coupon) - q * (own.paid ?? 0), 0.0005),
    amount('cover', 'Average result in a year with protection', b1, 'The premium is due in both cases, and the coupon only in one of them.', undefined, 0.0005),
  ];
  const sg = (x: number) => (x < 0 ? `−${num(-x)}` : num(x));
  const names = ['keep the bonds without protection', 'keep the bonds and buy protection', 'sell the bonds and buy Government bonds'];
  return {
    prompt: {
      text: `The ${fund} holds bonds of ${issuer} with a face value of ${crores(face)}. They pay ${bps(coupon)} once a year and trade at face value. A strong bank sells protection on them at ${num(spread)} basis points a year. Government bonds of the same life, also at face value, pay ${bps(gov)}. Sellers of protection reckon with a recovery of ${rec}% after a default.\n\n(a) Which premium is due for a quarter of ${days} days? What does the bank pay after a default if the contract is settled in cash?\n(b) Which yearly chance of a default lies behind the spread?\n(c) The analysts of the fund put this chance at ${bps(p)} a year. Compare three ways for the coming year: keep the bonds without protection, keep them with protection on the full face value, or sell them and buy Government bonds. What does each bring on average?\n(d) By its rules, the fund may lose at most ${crores(limit)} of face value in a year through the default of one issuer. Lost interest and premiums do not count. What should it do?\n(e) Why is the bond with protection still not as safe as a Government bond? Give two reasons.`,
    },
    conventions: [
      'Interest and premium are simple. In (a), use the exact days and a year of 365 days, and round to the nearest rupee. In (c), use a full year of coupon and premium.',
      'A default, if there is one, comes at the end of the year. The coupon of that year is then lost, the premium is still due, and the recovery is received at once. The bank and the Government pay in full.',
      'In (b), take the spread as chance of default × part of the face value that is lost. Prices do not change if there is no default.',
    ],
    checkpoints,
    answer: [
      { text: `**(a) Premium and payment**\n${crores(face)} × ${bps(spread)} × ${days} ÷ 365 = **${inr(near(quarter))}** for the quarter.\nAfter a default: ${crores(face)} × (100% − ${rec}%) = **${inr(paid)}**. The fund keeps its bonds, which are then worth ${rec}% of face value.` },
      { text: `**(b) Chance behind the spread**\n${bps(spread)} ÷ ${100 - rec}% = ${bps(near(behind))} a year, or **${num(near(behind))}** basis points. If defaults are rarer than this, sellers gain on average.` },
      {
        text: '**(c) Three ways for one year**',
        tables: [{
          caption: 'Results in rupees',
          head: ['Case', 'Chance', ...WAYS],
          rows: [
            ['No default', bps(10_000 - p), num(year(coupon)), num(year(coupon - spread)), num(safe)],
            ['Default', bps(p), sg(-paid), sg(-year(spread)), num(safe)],
            ['**Average**', '—', `**${num(b0)}**`, `**${num(b1)}**`, `**${num(b2)}**`],
          ],
        }],
      },
      {
        text: `Without protection, a default costs the coupon and ${100 - rec}% of face value. With protection, the bank makes good the face value, but not the coupon, and the premium is due in any case.\nThe analysts see ${p < near(behind) ? 'a smaller' : 'a larger'} chance than the spread does. So ${p < near(behind) ? 'protection looks dear to them, and it lowers the average result' : 'protection looks cheap to them, and it raises the average result'}.`,
      },
      {
        text: [
          '**(d) Advice**',
          `Without protection, one default would cost ${inr(paid)} of face value. The rules allow ${inr(limit)}. ${allowed[0] ? 'So all three ways are open.' : 'So this way is **closed**, whatever its average is.'}`,
          `**The fund should ${names[best] as string}.** ${top === best ? `This has the best average, ${inr(means[best] as number)}, ${best === 2 ? 'and carries no risk of default' : 'and stays within the limit'}.` : `This has the best average among the ways that are allowed, ${inr(means[best] as number)}. The higher ${inr(means[top] as number)} without protection is paid for with a risk that the fund may not take.`}`,
          'The averages rest on one guess about the chance of default. The fund should see how the order changes if this guess is wrong.',
        ].join('\n'),
      },
      { text: '**(e) Not quite a Government bond**\n- **The seller may fail,** and most likely in bad times, when the issuer fails too.\n- **The terms may leave gaps:** an event that the contract does not name, a coupon that is not covered, or a contract that ends before the bonds do. Bonds of a company are also harder to sell in bad times.' },
    ],
    guide: [
      step(0.5, `Premium of ${inr(near(quarter))} for the quarter`),
      step(1, `Payment of ${inr(paid)} for the part that is lost`),
      step(1, `Chance of ${bps(near(behind))} behind the spread`),
      step(1, `Average without protection: ${inr(b0)}`),
      step(1, `Average with protection: ${inr(b1)}, with the premium in both cases`),
      step(1, 'Loss in a default checked against the limit for each way'),
      step(0.5, `Clear advice: ${names[best] as string}`),
      step(1, 'Two reasons why protection leaves a risk, each explained'),
    ],
    watch: [
      'The seller pays for what is lost, and not for what is recovered.',
      'An average hides the bad case. Check the limit with the loss itself.',
      'Protection covers the face value. It does not bring back a lost coupon.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const at = (re: RegExp) => grab(s, re);
  const [face, coupon, spread, gov, rec, days, p, limit] = [at(/value of ₹ (\d+) crore/) * CRORE, at(/They pay ([\d.]+)%/), at(/them at (\d+) basis/) / 100, at(/value, pay ([\d.]+)%/), at(/recovery of (\d+)%/), at(/quarter of (\d+) days/), at(/this chance at ([\d.]+)%/), at(/lose at most ₹ ([\d.]+) crore/) * CRORE];
  const lost = near((face * (100 - rec)) / 100);
  // Per hundred years: how many bring interest, how many a default.
  const bare = near((face * (coupon / 100) * (100 - p) - lost * p) / 100);
  const cover = near((face * (coupon / 100) * (100 - p) - face * spread) / 100);
  const safe = near((face * gov) / 100);
  const open: [number, string][] = [[cover, 'keep the bonds and buy protection'], [safe, 'sell the bonds and buy Government bonds']];
  if (lost <= limit) open.push([bare, 'keep the bonds without protection']);
  const best = open.reduce((x, y) => (y[0] > x[0] ? y : x))[1];
  return (s.answer[4]?.text ?? '').includes(`The fund should ${best}.`) && agrees(s, { quarter: near((face * spread * days) / 36_500), paid: lost, behind: near((spread / (100 - rec)) * 10_000), bare, cover });
}

export const protectUnit = unitsFor('R08')(3, 'Bonds with protection, or none', 'Premium and payment of a credit default swap, the chance behind its spread, and a choice between three ways under a limit', { build: patient(build, 600), verify });
