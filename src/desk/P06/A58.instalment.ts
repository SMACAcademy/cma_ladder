/** A58.d5: an instalment sale in the seller's books, with half-yearly payments and interest held in suspense. */
import type { Rng } from '@/generators/rng';
import { hireSchedule } from '@/engine/accounting/hirePurchase';
import type { DeskSheet } from '../types';
import { grab, inText, money } from './A60.kit';
import { YEARS, extract, pickBuyer, pickGoods, pickSeller, the, yearly } from './A57.kit';
import { agrees, clean, inr, num, step, unitsFor } from './kit';

const unitOf = unitsFor('A58');
const TWO = YEARS.slice(0, 2);
const DATES = ['30 September 2023', '31 March 2024', '30 September 2024', '31 March 2025'] as const;

function build(rng: Rng): DeskSheet | null {
  const r = rng.pick([8, 10, 12, 16]);
  const part = rng.step(30_000, 90_000, 5000);
  const owed = 4 * part;
  const down = rng.step(40_000, 1_20_000, 10_000);
  const cash = owed + down;
  const cost = 5000 * Math.round((cash * (0.68 + 0.14 * rng.next())) / 5000);
  const pays = [4, 3, 2, 1].map((k) => part + (k * part * r) / 200);
  const lines = hireSchedule(owed, r / 2, pays);
  const [a, b, c, d] = lines as [(typeof lines)[0], (typeof lines)[0], (typeof lines)[0], (typeof lines)[0]];
  const [w, x, y, z] = pays as [number, number, number, number];
  const total = down + w + x + y + z;
  const interest = total - cash;
  const first = a.interest + b.interest;
  const later = c.interest + d.interest;
  if (!clean(...pays, ...lines.map((l) => l.interest))) return null;
  const [buyer, seller, goods] = [pickBuyer(rng), pickSeller(rng), pickGoods(rng)];

  return {
    prompt: {
      text: `On 1 April 2023 ${seller} sold ${goods} to ${buyer} on the instalment system. It had cost ${inr(cost)}, and the cash price was ${inr(cash)}. ${inr(down)} was received on delivery. The rest came in four half-yearly instalments of ${inr(w)}, ${inr(x)}, ${inr(y)} and ${inr(z)}, on 30 September and 31 March, beginning on 30 September 2023. Interest is ${r}% a year, charged at each instalment on the cash price still owed.\n\nIn the books of ${seller}, prepare the account of ${buyer} and the Interest Suspense Account for the two years ended 31 March 2025. Show what the sale adds to profit in the first year, and how it stands in the Balance Sheet on 31 March 2024. Then state whether ${seller} could take back ${the(goods)} if ${buyer} had stopped paying.`,
    },
    conventions: ['The buyer is debited with the total price on delivery, and all the interest is held in suspense.', `Interest for half a year is ${r / 2}%.`],
    checkpoints: [
      money('interest', 'Total interest', interest, 'All receipts, less the cash price.'),
      money('first', 'Interest earned in the year ended 31 March 2024', first, 'Two half-years, and the debt is smaller in the second.'),
      money('later', 'Interest Suspense on 31 March 2024', later, 'What has not been earned yet.', (own) => (own.interest ?? 0) - (own.first ?? 0)),
      money('net', 'Net asset on 31 March 2024', b.close, 'Instalments still to come, without the interest in them.', (own) => y + z - (own.later ?? 0)),
      money('profit', 'Added to profit in the first year', cash - cost + first, 'The goods have been sold outright. Interest is earned with time.', (own) => cash - cost + (own.first ?? 0)),
    ],
    answer: [
      {
        text: `**Interest.** Total price: ${[down, ...pays].map(num).join(' + ')} = ${inr(total)}. Total interest: ${num(total)} − ${num(cash)} = ${inr(interest)}.`,
        tables: [extract('Interest in each instalment', lines.map((l, i) => [DATES[i] ?? '', l.open, l.interest, l.instalment, l.principal]), ['Owed before ₹', `Interest at ${r / 2}% ₹`, 'Instalment ₹', 'Cash price ₹'])],
      },
      {
        text: `**Ledger of ${seller}**`,
        tables: [
          yearly(`${buyer} Account`, TWO, [['To Balance b/d, 1 April', null, y + z], ['To Sales A/c, 1 April', cash, null], ['To Interest Suspense A/c, 1 April', interest, null]], [['By Bank A/c, 1 April', down, null], ['By Bank A/c, 30 September', w, y], ['By Bank A/c, 31 March', x, z], ['By Balance c/d, 31 March', y + z, null]]),
          yearly('Interest Suspense Account', TWO, [['To Interest A/c, 30 September', a.interest, c.interest], ['To Interest A/c, 31 March', b.interest, d.interest], ['To Balance c/d, 31 March', later, null]], [['By Balance b/d, 1 April', null, later], [`By ${buyer} A/c, 1 April`, interest, null]]),
        ],
      },
      {
        text: '**Profit and Balance Sheet**',
        tables: [
          extract('Added to profit, year ended 31 March 2024', [['Sale at cash price', cash], ['Less: Cost', -cost], ['Profit on the goods', cash - cost], ['Add: Interest earned', first], ['**Total**', cash - cost + first]]),
          extract('Balance Sheet on 31 March 2024 (extract)', [[`Due from ${buyer}: two instalments`, y + z], ['Less: Interest Suspense', -later], ['**Net asset**', b.close]]),
        ],
      },
      { text: `**If payments had stopped.** ${seller} could not take back ${the(goods)}. In an instalment sale the ownership passes on delivery, so the seller can only claim the unpaid money. Under hire purchase the goods could have been taken back.` },
    ],
    guide: [
      step(1, `Total interest of ${inr(interest)}`),
      step(1, `Interest of the four half-years: ${[a, b, c, d].map((l) => inr(l.interest)).join(', ')}`),
      step(1, 'Buyer’s account opened with the cash price and all the interest, and closed with nil after the last receipt'),
      step(1, 'Interest Suspense credited with all the interest and debited as it is earned'),
      step(1, `Profit of the first year: ${inr(cash - cost)} on the goods, and interest of ${inr(first)}`),
      step(1, `Net asset of ${inr(b.close)} after the suspense balance is deducted`),
      step(1, 'Answer that the goods cannot be taken back, with the reason'),
    ],
    watch: [
      `Use ${r / 2}% for each half-year, not ${r}%.`,
      'In the seller’s books the suspense account has a credit balance: it is income of later years.',
      'Do not spread the profit on the goods. The sale is complete on delivery.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [cost, cash, down, w, x, y, z] = inText(s) as [number, number, number, number, number, number, number];
  const k = 1 + grab(s, /Interest is (\d+)% a year/) / 200;
  const end = ((cash - down) * k - w) * k - x;
  const interest = down + w + x + y + z - cash;
  const first = end - (cash - down - w - x);
  return Math.abs((end * k - y) * k - z) < 1e-6 && agrees(s, { interest, first, later: interest - first, net: end, profit: cash - cost + first });
}

export const instalmentUnit = unitOf(5, 'Instalment sale in the seller’s books', 'Half-yearly instalments, interest in suspense, profit and Balance Sheet', { build, verify });
