/** R12.d3: a convertible bond in dollars beside a straight one: interest saved, shares promised, and two ends of the story. Amounts in ₹ lakh. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { grab, plainCheck, rupeeCheck, tidy } from '../P11/finance.kit';
import { patient } from '../P16/K16.kit';
import { FIRMS, hundredths, lakh, rateCheck, two, typed } from './R12.kit';
import { agrees, inr, num, step, unitsFor } from './kit';

function build(rng: Rng): DeskSheet | null {
  const firm = rng.pick(FIRMS);
  const size = rng.step(20, 80, 10); // $ million
  const low = rng.pick([1, 1.5, 2]);
  const full = tidy(low + rng.pick([3, 3.5, 4]));
  const spot = rng.pick([80, 84, 85, 88, 90]);
  const conv = rng.step(300, 900, 50);
  const market = rng.pick([1.2, 1.25]);
  const now = tidy(conv / market);
  const fresh = tidy((size * 10 * spot) / conv); // lakh shares
  const old = rng.step(400, 1400, 50);
  const later = spot + rng.int(6, 14);
  const good = tidy(conv * rng.pick([1.3, 1.4, 1.5, 1.6]));
  const bad = tidy(conv * rng.pick([0.6, 0.7, 0.8]));
  const saved = tidy((size * (full - low) * spot) / 10);
  const part = (fresh / (old + fresh)) * 100;
  if (![now, fresh, good, bad, saved].every(Number.isInteger) || Math.abs(((part * 100) % 1) - 0.5) < 0.05 || part < 3) return null;
  const given = tidy(fresh * (good - conv)); // ₹ lakh
  const extra = tidy(size * (later - spot) * 10);
  const debt = size * later * 10;
  const all = saved * 5;
  return {
    prompt: {
      text: `${firm.name} earns only rupees. It needs $ ${size} million for ${firm.plan} for five years and compares two bonds in dollars. A straight bond would cost ${full}% a year. A foreign currency convertible bond costs ${low}%. Its holders may change it into shares at the end, at ${inr(conv)} a share and at a fixed rate of ₹ ${spot} for a dollar. The share stands at ${inr(now)} today. The company has ${num(old)} lakh shares.\n\n(a) How much interest does the convertible bond save in a year at ₹ ${spot} for a dollar?\n(b) How many shares are promised, and which part of the company would the holders have after the exchange?\n(c) End 1: after five years the share stands at ${inr(good)}. What do the old shareholders give away?\n(d) End 2: the share stands at ${inr(bad)} and a dollar costs ₹ ${later}. What will the holders do, and what does this cost the company in rupees beyond the sum that it once received?\n(e) Is the convertible bond “cheap money”? Advise the board.`,
    },
    conventions: ['Both bonds are sold and repaid at face value. Fees, taxes and the time value of money are left out. $ 1 million at ₹ 90 is ₹ 900 lakh.'],
    checkpoints: [
      rupeeCheck('saved', 'Interest saved in a year (₹ lakh)', saved, 'The gap between the two rates, on the whole sum, in rupees.', undefined, 0),
      plainCheck('fresh', 'Shares promised (lakh)', fresh, 'Dollars times the fixed rate, divided by the conversion price.'),
      rateCheck('part', 'Part of the holders after the exchange', part, 'The new shares count in the total as well.', 2, (o) => hundredths(((o.fresh ?? 0) / (old + (o.fresh ?? 0))) * 100)),
      rupeeCheck('given', 'Given away in the good end (₹ lakh)', given, 'For each share, the market price less the conversion price.', (o) => tidy((o.fresh ?? 0) * (good - conv)), 0),
      rupeeCheck('extra', 'Loss by the dearer dollar in the bad end (₹ lakh)', extra, 'The same dollars are paid back at the rate of that day.', undefined, 0),
    ],
    answer: [
      { text: `**(a) Interest saved**\n\n$ ${size} million × (${full}% − ${low}%) = $ ${tidy((size * (full - low)) / 100)} million, at ₹ ${spot}: **${lakh(saved)}** a year. In five years this makes ${lakh(all)}.` },
      { text: `**(b) Shares promised**\n- $ ${size} million × ${spot} ÷ ${num(conv)} = **${num(fresh)} lakh shares**\n- Part after the exchange: ${num(fresh)} ÷ (${num(old)} + ${num(fresh)}) = ${typed(part)}` },
      { text: `**(c) End 1: the share does well**\n\nThe holders exchange. They get for ${inr(conv)} what costs ${inr(good)}: ${num(fresh)} lakh × ${num(good - conv)} = **${lakh(given)}**. This is what the company would have got in addition by selling the same shares in the market. No dollars have to be repaid.` },
      { text: `**(d) End 2: the share does badly**\n\nNobody pays ${inr(conv)} for a share that costs ${inr(bad)}. The holders ask for their money: $ ${size} million × ${later} = ${lakh(debt)}. The company once received ${lakh(size * spot * 10)}, so the dearer dollar costs **${lakh(extra)}**. A straight bond would have cost the same here, but nobody would have counted on an exchange.` },
      { text: `**(e) Advice**\n\nIt is not cheap money. The saving of ${lakh(all)} is the price that the holders pay for their right. In the good end the company gives them ${lakh(given)}, ${given > all ? 'more than it saved' : 'which is less than it saved, but only at this share price'}. In the bad end it saves interest but has to find ${lakh(debt)} at once, out of an income in rupees.\n\nThe bond fits if the board is glad to have new shareholders at ${inr(conv)} and could repay the dollars if they do not come. For this it should put money aside or cover a part of the debt. If it can do neither, a loan in rupees or an issue of shares is the better way.` },
    ],
    guide: [
      step(1, `Interest saved: ${lakh(saved)} a year`),
      step(1, `${num(fresh)} lakh shares at the fixed price and the fixed rate`),
      step(1, `Part of ${two(part)}% with the new shares in the total`),
      step(1, `Good end: exchange, and ${lakh(given)} given away`),
      step(1, 'Bad end: no exchange, and why'),
      step(1, `Bad end: ${lakh(extra)} through the dearer dollar`),
      step(1, 'Advice: the low rate is paid for by a right, and the dollars may have to be found'),
    ],
    watch: [
      'The exchange uses the rate fixed in the terms. The repayment uses the rate of the day.',
      'A low share price does not end the debt. It keeps it alive.',
      'The part of the holders is measured on the shares after the exchange.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [size, full, low, conv, spot, old, good, later] = [/needs \$ (\d+) million/, /bond would cost ([\d.]+)%/, /bond costs ([\d.]+)%/, /at the end, at ₹ ([\d,]+) a share/, /fixed rate of ₹ (\d+)/, /company has ([\d,]+) lakh/, /years the share stands at ₹ ([\d,]+)/, /a dollar costs ₹ (\d+)\. What/].map((re) => grab(s, re)) as [number, number, number, number, number, number, number, number];
  const crore = (size * spot) / 10;
  const shares = (crore * 100) / conv; // lakh
  return s.guide.length === 7 && agrees(s, { saved: tidy(crore * (full - low)), fresh: tidy(shares), part: hundredths(100 - (old / (old + shares)) * 100), given: tidy(crore * 100 * (good / conv - 1)), extra: tidy(crore * 100 * (later / spot - 1)) });
}

export const convertibleUnit = unitsFor('R12')(3, 'Cheap money? A convertible bond in dollars', 'Interest saved, shares promised and the part of the new holders, then a good and a bad end, and advice to the board', { build: patient(build, 4000), verify });
