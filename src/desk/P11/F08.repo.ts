/** F08.d3: a bank short of cash: repo with a haircut, the saving against call money, and a margin call. */
import { toDecimals } from '@/engine/math/round';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { grab, rupeeCheck } from './F02.kit';
import { agrees, inr, step, unitsFor } from './kit';

const CR = 10_000_000;
const BANKS = ['Sharada Bank', 'Konkan Bank', 'Banyan Bank', 'Pennar Bank', 'Saffron Bank'] as const;
const REASONS = ['Customers have drawn out more cash than was expected.', 'Many companies have paid their advance tax on the same day.', 'A large loan was paid out before expected deposits came in.', 'It is short of the balance that it has to keep with the Reserve Bank.'] as const;
const interest = (sum: number, rate: number, days: number) => Math.round((sum * rate * days) / 36_500);

function build(rng: Rng): DeskSheet | null {
  const bank = rng.pick(BANKS);
  const face = rng.int(5, 60) * 5 * CR;
  const price = rng.int(192, 212) / 2;
  const cut = rng.pick([2, 3, 4, 5]);
  const days = rng.int(5, 14);
  const repo = rng.int(104, 124) / 20;
  const call = Number(toDecimals(repo + rng.int(5, 18) / 20, 2));
  const drop = rng.int(2, 8) / 2;
  const later = price - drop;
  const worth = (face * price) / 100;
  const cash = (worth * (100 - cut)) / 100;
  const cost = interest(cash, repo, days);
  const back = cash + cost;
  const saving = interest(cash, call, days) - cost;
  const extra = worth - (face * later) / 100;
  if (price === 100 || later === 100 || !Number.isInteger(cash) || !Number.isInteger(extra)) return null;
  return {
    prompt: {
      text: `${bank} needs cash for ${days} days. ${rng.pick(REASONS)} It holds Government bonds with a face value of ${inr(face)}, quoted at ₹ ${price} for each ₹ 100, and uses all of them in a repo. The lender keeps a haircut of ${cut}% of the market value, and the repo rate is ${repo}% a year. Call money would cost ${call}% a year.\nOn the next day the price of the bonds falls to ₹ ${later}. Under the agreement the bank must then give more bonds, so that the market value of all bonds given is again what it was on the first day.\n\n(a) How much cash does the bank receive?\n(b) At which price does it buy the bonds back at the end?\n(c) How much interest does it save against borrowing the same sum as call money?\n(d) What must be the market value of the bonds that it gives in addition?\n(e) Why is the repo rate below the rate for call money, and what is the haircut for?`,
    },
    conventions: ['Use the actual number of days and a year of 365 days. Prices include any interest that has built up on the bonds.', 'Round interest to the nearest rupee.'],
    checkpoints: [
      rupeeCheck('worth', 'Market value of the bonds on the first day', worth, 'Work on the price and not on the face value.'),
      rupeeCheck('cash', 'Cash received', cash, 'Take the haircut off the market value.', (o) => ((o.worth ?? 0) * (100 - cut)) / 100),
      rupeeCheck('back', 'Price for buying back', back, `Add interest at the repo rate for ${days} days.`, (o) => (o.cash ?? 0) * (1 + (repo * days) / 36_500)),
      rupeeCheck('saving', 'Interest saved against call money', saving, 'Use the difference between the two rates on the cash received.', (o) => ((o.cash ?? 0) * (call - repo) * days) / 36_500),
      rupeeCheck('extra', 'Market value of the further bonds', extra, 'Set the value after the fall against that of the first day.'),
    ],
    answer: [
      { text: `**(a) Cash received**\nMarket value: ${inr(face)} × ${price} ÷ 100 = **${inr(worth)}**\nLess the haircut of ${cut}%: ${inr(worth)} × ${100 - cut}% = **${inr(cash)}**` },
      { text: `**(b) Price for buying back**\nInterest: ${inr(cash)} × ${repo}% × ${days} ÷ 365 = ${inr(cost)}\n${inr(cash)} + ${inr(cost)} = **${inr(back)}**` },
      { text: `**(c) Saving against call money**\nInterest on call money: ${inr(cash)} × ${call}% × ${days} ÷ 365 = ${inr(cost + saving)}\n${inr(cost + saving)} − ${inr(cost)} = **${inr(saving)}**` },
      { text: `**(d) Further bonds**\nValue after the fall: ${inr(face)} × ${later} ÷ 100 = ${inr(worth - extra)}\n${inr(worth)} − ${inr(worth - extra)} = **${inr(extra)}**` },
      { text: '**(e) Rate and haircut**\nA lender of call money holds no security and wants to be paid for this risk. The lender in a repo holds Government bonds and can accept less.\nIf the bank failed, the lender would sell the bonds. The haircut leaves room in case their price has fallen by then.' },
    ],
    guide: [
      step(1, `Market value: ${inr(worth)}`),
      step(1, `Cash received: ${inr(cash)}`),
      step(1, `Price for buying back: ${inr(back)}`),
      step(1, `Interest saved: ${inr(saving)}`),
      step(1, `Further bonds: ${inr(extra)}`),
      step(1, 'Repo is secured, call money is not'),
      step(1, 'Haircut covers a fall in the price of the bonds'),
    ],
    watch: [
      'The haircut comes off the **market value**, and interest runs on the **cash** alone.',
      'Any coupon on the bonds has no place in the repo rate.',
      'A fall in price does not change what was borrowed. It calls for more security.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const g = (re: RegExp) => grab(s, re);
  const [face, price, later, cut] = [g(/face value of ₹ ([\d,]+\d)/), g(/quoted at ₹ ([\d.]+) for/), g(/falls to ₹ ([\d.]*\d)/), g(/haircut of (\d+)%/)];
  const [repo, call, days] = [g(/repo rate is ([\d.]+)%/), g(/would cost ([\d.]+)%/), g(/cash for (\d+) days/)];
  const worth = (face * price) / 100;
  const cash = Math.round(worth * (1 - cut / 100));
  const cost = interest(cash, repo, days);
  return agrees(s, { worth, cash, back: cash + cost, saving: interest(cash, call, days) - cost, extra: (face * (price - later)) / 100 });
}

export const repoUnit = unitsFor('F08')(3, 'A bank short of cash: repo or call money', 'Haircut, price for buying back, saving against call money, and a margin call', { build, verify });
