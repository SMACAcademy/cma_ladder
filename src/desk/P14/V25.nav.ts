/** V25.d2: a wrong statement of net assets put right, and what units sold at the wrong NAV cost the old holders. */
import { roundTo } from '@/engine/math/round';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { agrees, amount, cellOf, cents, grab, inr, near, num, paise, patient, plainCheck, step, unitsFor } from './V25.kit';

const FUNDS = ['Kaveri Balanced Fund', 'Trishul Balanced Fund', 'Mandara Hybrid Fund', 'Lohit Balanced Fund', 'Sarayu Hybrid Fund'] as const;
const lakh = (x: number) => roundTo(x, 2).toLocaleString('en-IN', { maximumFractionDigits: 2 });

function build(rng: Rng): DeskSheet | null {
  const fund = rng.pick(FUNDS);
  const units = rng.int(20, 60);
  const cost = rng.int(40, 90) * 10;
  const shares = near(cost * rng.pick([0.86, 0.9, 1.12, 1.18, 1.25, 1.3]));
  const face = rng.int(15, 45) * 10;
  const bonds = near(face * rng.pick([0.95, 0.97, 1.02, 1.04]));
  const c = rng.pick([7, 8, 9, 10]);
  const days = rng.pick([73, 146, 219]);
  const cash = rng.int(20, 70);
  const declared = rng.int(3, 15);
  const fee = rng.int(2, 9);
  const unpaid = rng.int(10, 40);
  const fresh = rng.int(4, 15);
  const interest = cents((face * c * days) / 36_500);
  const draft = cost + bonds + cash - unpaid;
  const net = cents(shares + bonds + interest + declared + cash - unpaid - fee);
  const wrong = cents(draft / units);
  const right = cents(net / units);
  const gap = cents(right - wrong);
  if (Math.abs(gap) < 0.25 || Math.abs(gap) > 0.25 * right || !Number.isInteger(roundTo((draft / units) * 100, 6)) || !Number.isInteger(roundTo((net / units) * 100, 6))) return null;
  const low = gap > 0;
  const shift = near(fresh * 100_000 * Math.abs(gap));
  const after = cents((net + fresh * wrong) / (units + fresh));
  const loss = Math.abs(right - (net + fresh * wrong) / (units + fresh)) * 100;
  const each = near(loss);
  if (each < 4 || Math.abs(loss - each) > 0.45 || Math.abs(roundTo(Math.abs(right - after) * 100, 0) - each) > 0) return null;
  return {
    prompt: {
      text: `A new clerk has drawn up the net assets of ${fund} and published a NAV of ${paise(wrong)}. At this NAV ${fresh} lakh new units were sold on the same evening. There were ${units} lakh units before.\n\n(a) Put the statement right and find the NAV that should have been published.\n(b) Who has gained from the mistake and who has lost, and how much in all?\n(c) By how many paise has each old unit changed in worth, if nobody makes the mistake good? What should the trustees ask for?`,
      tables: [{
        caption: 'Statement of the clerk (₹ lakh)',
        head: ['Item', 'Amount', 'What the auditor found'],
        rows: [
          ['Shares', num(cost), `This is the cost. At closing prices they are worth ${num(shares)}`],
          ['Bonds', num(bonds), `Market price without interest. Face value ${num(face)}, coupon ${c}% a year, last paid ${days} days ago`],
          ['Cash', num(cash), 'Correct'],
          ['Payable for shares bought', `−${num(unpaid)}`, 'Correct'],
          ['Net assets', num(draft), `Not listed: dividends of ${declared} that are due, and fees of ${fee} that are due`],
        ],
      }],
    },
    conventions: ['A year has 365 days. Round the NAV to paise. ₹ 1 lakh is ₹ 1,00,000.', 'The new units have been paid for in full.'],
    checkpoints: [
      amount('net', 'Right net assets, in rupees', near(net * 100_000), 'Closing prices, all income that is due and all fees that are due.', undefined, 0.0005),
      plainCheck('nav', 'Right NAV, in paise (₹ 12.50 is 1,250)', near(right * 100), 'Net assets by the units there were before the sale.', (own) => (own.net ?? 0) / (units * 1000), 1),
      amount('shift', 'Worth that moved between old and new holders if each new unit is taken at the right NAV', shift, 'New units × the gap between the two NAVs.', (own) => fresh * 1000 * Math.abs((own.nav ?? 0) - wrong * 100), 0.009),
      plainCheck('each', `${low ? 'Loss' : 'Gain'} on each old unit, in paise`, each, 'Share all net assets, with the new money, among all units.', undefined, 0.4),
    ],
    answer: [
      {
        text: '**(a) The right NAV**',
        tables: [{
          caption: 'Net assets (₹ lakh)',
          head: ['Item', 'Working', 'Amount'],
          rows: [
            ['Shares', 'closing prices', lakh(shares)],
            ['Bonds', 'market price', lakh(bonds)],
            ['Interest due', `${face} × ${c}% × ${days}/365`, lakh(interest)],
            ['Dividends due', '', lakh(declared)],
            ['Cash', '', lakh(cash)],
            ['Payable for shares', '', `−${lakh(unpaid)}`],
            ['Fees due', '', `−${lakh(fee)}`],
            ['**Net assets**', '', `**${lakh(net)}**`],
          ],
        }],
      },
      { text: `Net assets are **${inr(near(net * 100_000))}**. NAV: ${lakh(net)} ÷ ${units} = ${paise(right)}, or **${num(near(right * 100))}** paise. The clerk’s ${paise(wrong)} was too ${low ? 'low' : 'high'} by ${paise(Math.abs(gap))}.` },
      {
        text: `**(b) Who gains, who loses**\nThe new holders paid ${paise(wrong)} for units that should have cost ${paise(right)}. They ${low ? 'paid too little' : 'paid too much'}: ${fresh} lakh × ${paise(Math.abs(gap))} = **${inr(shift)}**. The ${low ? 'new holders gain at the cost of the old ones' : 'old holders gain at the cost of the new ones'}. Once all units are mixed, a part of this falls back on the new units themselves, so the lasting shift is a little smaller.`,
      },
      {
        text: `**(c) After the sale**\n(${lakh(net)} + ${fresh} × ${paise(wrong).replace('₹ ', '')}) ÷ ${units + fresh} = ${paise(after)}. Each old unit is worth **${each}** paise ${low ? 'less' : 'more'} than it should be.\nThe trustees should ask that the mistake be made good by those who made it, and not by the holders: ${low ? `the scheme needs ${inr(shift)}, so that every unit is worth ${paise(right)} again` : `the new holders should get ${inr(shift)} back, or units for it, so that every unit is worth ${paise(right)} again`}. They should also ask for a second person to check closing prices, income and fees every evening before the NAV goes out.`,
      },
    ],
    guide: [
      step(1, 'Shares at closing prices, not at cost'),
      step(1, `Interest of ₹ ${lakh(interest)} lakh for ${days} days, and the dividends that are due`),
      step(1, `Fees due taken off: net assets of ${inr(near(net * 100_000))}`),
      step(1, `NAV of ${paise(right)} on the units before the sale`),
      step(1, `The ${low ? 'old' : 'new'} holders lose: ${inr(shift)} on the new units`),
      step(1, `NAV after the sale: ${paise(after)}, a change of ${each} paise for each old unit`),
      step(1, 'Who should make it good, and one check for the future'),
    ],
    watch: ['Income counts from the day it is earned, and fees from the day they are owed.', 'Units sold at the right NAV would have left the NAV as it was.', 'Divide by the old units first. The new ones come in only afterwards.'],
  };
}

function verify(s: DeskSheet): boolean {
  const units = grab(s, /There were (\d+) lakh units/);
  const fresh = grab(s, /NAV (\d+) lakh new units/);
  const wrong = grab(s, /published a NAV of ₹ ([\d.]+\d)\./);
  const note = (label: string, re: RegExp) => Number(re.exec(s.prompt.tables?.[0]?.rows.find((r) => r[0] === label)?.[2] ?? '')?.[1]?.replace(/,/g, ''));
  // From the draft: every correction on its own.
  const interest = cents((note('Bonds', /value ([\d,]+)/) * note('Bonds', /coupon (\d+)%/) * note('Bonds', /paid (\d+) days/)) / 36_500);
  const net = cents(cellOf(s, 'Net assets') + note('Shares', /worth ([\d,]+)$/) - cellOf(s, 'Shares') + interest + note('Net assets', /dividends of (\d+)/) - note('Net assets', /fees of (\d+)/));
  const right = cents(net / units);
  const each = Math.abs(((wrong - right) * fresh) / (units + fresh)) * 100;
  return cents(cellOf(s, 'Net assets') / units) === wrong && s.answer[2]?.text.includes(wrong < right ? 'paid too little' : 'paid too much') === true
    && agrees(s, { net: near(net * 100_000), nav: near(right * 100), shift: near(fresh * 100_000 * Math.abs(cents(right - wrong))), each: near(each) });
}

export const navUnit = unitsFor('V25')(2, 'A clerk’s first NAV', 'A statement of net assets put right, the gain and loss from units sold at a wrong NAV, and what the trustees should ask for', { build: patient(build, 600), verify });
