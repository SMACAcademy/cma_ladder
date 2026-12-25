/** A71.d3, a whole question: a sinking fund over three years, the sale of its investments and the redemption. */
import type { Rng } from '@/generators/rng';
import { sinkingFund } from '@/engine/accounting/debentures';
import { wholeQuestion } from '../desk';
import type { DeskSheet } from '../types';
import { simple } from '../P06/A55.kit';
import { grab, journal, money, pickCompany } from './company.kit';
import { agrees, clean, inr, step, unitsFor } from './kit';

const END = ['31 March 2025', '31 March 2026', '31 March 2027'] as const;

function build(rng: Rng): DeskSheet | null {
  const who = pickCompany(rng);
  const c = 10_000 * rng.int(12, 60);
  const i = rng.pick([5, 6, 8, 10]);
  const rows = sinkingFund(c, i, 3);
  const [one, two, three] = rows as [(typeof rows)[number], (typeof rows)[number], (typeof rows)[number]];
  const nominal = 50_000 * Math.round((three.closing * (0.94 + 0.04 * rng.next())) / 50_000);
  const back = rng.pick([2, 3, 4, 5]);
  const premium = (nominal * back) / 100;
  const held = two.closing;
  const gain = 1000 * rng.int(4, 18) * (rng.bool() ? 1 : -1);
  const sold = held + gain;
  const before = three.closing + gain;
  const free = before - premium;
  const r = rng.pick([9, 10, 11]);
  if (!clean(three.closing, two.interest, premium, free) || nominal === held) return null;
  const debs = `${r}% Debentures`;
  const due = nominal + premium;
  return {
    prompt: {
      text: `On 1 April 2024, ${who} had ${debs} of ${inr(nominal)}, to be redeemed on 31 March 2027 at a premium of ${back}%. It decided to build a sinking fund: ${inr(c)} is set aside out of profits on 31 March of each of the three years. The sum is invested at once at ${i}% a year, together with the interest received on that day. Nothing is invested on 31 March 2027. On that day the investments are sold for ${inr(sold)}, and the debentures are redeemed.\n\nPrepare Sinking Fund Account and Sinking Fund Investment Account for the three years, and Debentureholders Account. Give the journal entries for the sale and the redemption on 31 March 2027.`,
    },
    conventions: [
      'The premium on redemption was not recorded at the time of issue. It is charged to the Sinking Fund.',
      'A profit or loss on the sale of the investments goes to the Sinking Fund. Its last balance goes to General Reserve.',
      'Interest on the debentures is left out. Ignore tax.',
    ],
    checkpoints: [
      money('y1', 'Interest received on 31 March 2026', two.interest, 'Only one sum had been invested for a full year.'),
      money('held', 'Investments at cost on 31 March 2026', held, 'Two yearly sums and the interest that was invested again.', (o) => 2 * c + (o.y1 ?? 0)),
      money('y2', 'Interest received on 31 March 2027', three.interest, 'On all that was invested during the last year.', (o) => ((o.held ?? 0) * i) / 100),
      money('gain', gain > 0 ? 'Profit on the sale of the investments' : 'Loss on the sale of the investments', Math.abs(gain), 'Sale against cost.', (o) => (gain > 0 ? sold - (o.held ?? 0) : (o.held ?? 0) - sold)),
      money('free', 'Transferred from Sinking Fund to General Reserve', free, 'The face value is paid from the bank and does not touch the fund.', (o) => (o.held ?? 0) + (o.y2 ?? 0) + c + (sold - (o.held ?? 0)) - premium),
    ],
    answer: [
      {
        text: '**Sinking Fund**',
        tables: [
          simple(`Sinking Fund Account: year ended ${END[0]}`, [['31 March: To Balance c/d', c]], [['31 March: By Surplus in Statement of Profit and Loss', c]]),
          simple(`Sinking Fund Account: year ended ${END[1]}`, [['31 March: To Balance c/d', held]], [['1 April: By Balance b/d', c], ['31 March: By Interest on Sinking Fund Investment A/c', two.interest], ['31 March: By Surplus in Statement of Profit and Loss', c]]),
          simple(`Sinking Fund Account: year ended ${END[2]}`,
            [['31 March: To Sinking Fund Investment A/c (loss on sale)', Math.max(0, -gain)], ['31 March: To Premium on Redemption of Debentures A/c', premium], ['31 March: To General Reserve A/c', free]],
            [['1 April: By Balance b/d', held], ['31 March: By Interest on Sinking Fund Investment A/c', three.interest], ['31 March: By Surplus in Statement of Profit and Loss', c], ['31 March: By Sinking Fund Investment A/c (profit on sale)', Math.max(0, gain)]]),
        ],
      },
      {
        text: '**Sinking Fund Investment**',
        tables: [
          simple(`Sinking Fund Investment Account: year ended ${END[0]}`, [['31 March: To Bank A/c', one.invested]], [['31 March: By Balance c/d', c]]),
          simple(`Sinking Fund Investment Account: year ended ${END[1]}`, [['1 April: To Balance b/d', c], ['31 March: To Bank A/c', two.invested]], [['31 March: By Balance c/d', held]]),
          simple(`Sinking Fund Investment Account: year ended ${END[2]}`,
            [['1 April: To Balance b/d', held], ['31 March: To Sinking Fund A/c (profit on sale)', Math.max(0, gain)]],
            [['31 March: By Bank A/c', sold], ['31 March: By Sinking Fund A/c (loss on sale)', Math.max(0, -gain)]]),
        ],
      },
      {
        text: '**Holders**',
        tables: [simple('Debentureholders Account', [['31 March: To Bank A/c', due]], [[`31 March: By ${debs} A/c`, nominal], ['31 March: By Premium on Redemption of Debentures A/c', premium]])],
      },
      {
        text: '**Entries on 31 March 2027**',
        tables: [
          journal(`Journal of ${who}`, [
            { dr: [['Bank', sold]], cr: [['Sinking Fund Investment', sold]], being: 'investments sold' },
            gain > 0
              ? { dr: [['Sinking Fund Investment', gain]], cr: [['Sinking Fund', gain]], being: 'profit on the sale transferred' }
              : { dr: [['Sinking Fund', -gain]], cr: [['Sinking Fund Investment', -gain]], being: 'loss on the sale transferred' },
            { dr: [[debs, nominal], ['Premium on Redemption of Debentures', premium]], cr: [['Debentureholders', due]], being: 'sum due on redemption' },
            { dr: [['Debentureholders', due]], cr: [['Bank', due]], being: 'holders paid' },
            { dr: [['Sinking Fund', premium]], cr: [['Premium on Redemption of Debentures', premium]], being: 'premium charged to the fund' },
            { dr: [['Sinking Fund', free]], cr: [['General Reserve', free]], being: 'balance of the fund set free' },
          ]),
        ],
      },
    ],
    guide: [
      step(1, `Fund and investments of the first two years, with interest of ${inr(two.interest)} invested again`),
      step(0.5, `Balance of ${inr(held)} on 31 March 2026`),
      step(1, `Interest of ${inr(three.interest)} and the last yearly sum credited, and nothing invested`),
      step(1, `Investments sold for ${inr(sold)}, and the ${gain > 0 ? 'profit' : 'loss'} of ${inr(Math.abs(gain))} taken to the fund`),
      step(0.5, `Premium of ${inr(premium)} charged to the fund`),
      step(1, `Balance of ${inr(free)} transferred to General Reserve`),
      step(1, `Debentureholders Account with ${inr(due)}`),
      step(1, 'Journal entries for the sale and the redemption, with narrations'),
    ],
    watch: [
      'The sum set aside on the last day of the first year earns no interest in that year.',
      'Do not charge the face value of the debentures to the fund. The money comes from the bank.',
      'In the last year the interest stays in the bank and is not invested again.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [n, back, c, i, sold] = [/Debentures of ₹ ([\d,]+)/, /premium of (\d+)%/, /fund: ₹ ([\d,]+)/, /at once at (\d+)%/, /sold for ₹ ([\d,]+)/].map((re) => grab(s, re)) as [number, number, number, number, number];
  const y1 = (c * i) / 100;
  const held = 2 * c + y1;
  const y2 = (held * i) / 100;
  return agrees(s, { y1, held, y2, gain: Math.abs(sold - held), free: sold + y2 + c - (n * back) / 100 });
}

export const fundUnit = wholeQuestion(unitsFor('A71')(3, 'A sinking fund from the first year to the redemption', 'Accounts of three years, and the entries of the last day', { build, verify }));
