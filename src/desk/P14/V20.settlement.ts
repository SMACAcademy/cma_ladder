/** V20.d5: one owner leaves a family company. Net asset value of a share at current values, yield value, the average of both, why the two differ, and what an adviser should say. */
import { averageOfTwoValues, netAssetValue, yieldValue } from '@/engine/investment/firmValue';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { amount, cellNumber, cr, dec, grab, patient, plainCheck, sum, tidy } from './V17.kit';
import { agrees, inr, step, unitsFor } from './kit';

const CASTS = [
  { firm: 'Mangalam Sweets Ltd', does: 'makes sweets and savouries' },
  { firm: 'Vishwakarma Tools Ltd', does: 'makes hand tools' },
  { firm: 'Rangoli Prints Ltd', does: 'prints cloth' },
  { firm: 'Annapurna Vessels Ltd', does: 'makes cooking pots' },
  { firm: 'Shilpkar Doors Ltd', does: 'makes wooden doors' },
] as const;
const lakh = (x: number): string => `₹ ${cr(x)} lakh`;

function build(rng: Rng): DeskSheet | null {
  const c = rng.pick(CASTS);
  const n = rng.pick([4, 5, 8, 10]);
  const land = rng.step(200, 900, 20);
  const landBook = Math.round((land * rng.pick([0.35, 0.45, 0.55])) / 10) * 10;
  const plant = rng.step(200, 700, 20);
  const plantBook = plant + rng.step(20, 80, 20);
  const stock = rng.step(100, 400, 10);
  const bad = rng.step(5, 25, 5);
  const debtorsBook = rng.step(120, 400, 10);
  const bank = rng.step(20, 90, 10);
  const [now, books] = [[land, plant, stock, debtorsBook - bad, bank], [landBook, plantBook, stock, debtorsBook, bank]];
  const creditors = rng.step(60, 250, 10);
  const preference = rng.pick([50, 100, 150, 200]);
  const rate = rng.pick([8, 9, 10]);
  const nav = rng.step(80, 400, 5);
  const net = nav * n;
  const loan = sum(now) - creditors - preference - net;
  const fixed = tidy((preference * rate) / 100);
  const eps = rng.int(10, 60);
  const profit = tidy(eps * n + fixed);
  const normal = rng.pick([12, 12.5, 15, 16, 20]);
  const byYield = tidy(yieldValue(eps, normal));
  const fair = averageOfTwoValues(nav, byYield);
  const bookValue = netAssetValue({ assets: sum(books), owed: loan + creditors, preference }, n);
  if (loan < 40 || loan > 0.45 * sum(now) || byYield % 1 !== 0 || fair % 1 !== 0 || Math.abs(byYield - nav) < 14 || byYield / nav < 0.55 || byYield / nav > 1.8 || bookValue < 25 || bookValue >= nav || fixed % 1 !== 0) return null;
  const more = byYield > nav;
  const back = (eps / nav) * 100;
  return {
    prompt: {
      text: `${c.firm} ${c.does}. Its shares are not listed, and they belong to three branches of one family. One branch wants to leave and to sell its shares to the other two. The table shows the assets.\n\nThe company owes ${lakh(loan)} to its bank and ${lakh(creditors)} to suppliers. It has ${rate}% preference shares of ${lakh(preference)} and ${n} lakh equity shares of ₹ 10, all fully paid. For next year, a profit after tax of ${lakh(profit)} is expected, before the preference dividend. Shares of such companies normally bring earnings of ${dec(normal, normal % 1 === 0 ? 0 : 1)}% on their price.\n\n(a) Work out the net asset value of an equity share at current values.\n(b) Work out its yield value, based on earnings.\n(c) What is the fair value of a share, as the average of both?\n(d) Why do the two values differ? Which of them counts more if the business goes on, and which if it is closed?\n(e) The branch that leaves asks for the higher of the two values, and the others offer the lower one. What would you tell them?`,
      tables: [{
        head: ['Assets (₹ lakh)', 'In the books', 'Current value'],
        rows: ['Land and buildings', 'Machines', 'Stocks', 'Debtors', 'Bank balance'].map((x, i) => [x, cr(books[i] as number), cr(now[i] as number)]),
      }],
    },
    conventions: ['Preference holders get their capital and their fixed dividend, and no part of any surplus.', 'Yield value = earnings for each share ÷ normal rate of earnings.', 'Leave tax on changes in value aside.'],
    checkpoints: [
      plainCheck('net', '(a) Net assets for the equity holders (₹ lakh)', net, 'Use the current values. Who comes before the equity holders?'),
      amount('nav', '(a) Net asset value of a share', nav, 'Divide by the number of equity shares.', (o) => (o.net ?? 0) / n),
      amount('eps', '(b) Earnings for each equity share', eps, 'The preference dividend comes off first.'),
      amount('byYield', '(b) Yield value of a share', byYield, 'At which price do these earnings bring just the normal rate?', (o) => (o.eps ?? 0) / (normal / 100)),
      amount('fair', '(c) Fair value of a share', fair, 'Add the two values and halve the sum.', (o) => ((o.nav ?? 0) + (o.byYield ?? 0)) / 2),
    ],
    answer: [
      {
        text: '**(a) Net asset value**',
        tables: [{
          head: ['Line', '₹ lakh'],
          rows: [
            ['Assets at current value', cr(sum(now))],
            ['Less: Bank loan', cr(loan)],
            ['Less: Suppliers', cr(creditors)],
            ['Less: Preference share capital', cr(preference)],
            ['**Net assets for equity holders**', `**${cr(net)}**`],
          ],
        }],
      },
      { text: `For each share: ${lakh(net)} ÷ ${n} lakh = **${inr(nav)}**. At book values, it would be only ₹ ${dec(bookValue, 2)}, as the land stands in the books at an old price.` },
      { text: `**(b) Yield value**\nPreference dividend: ${rate}% of ${lakh(preference)} = ${lakh(fixed)}. Left for equity holders: ${cr(profit)} − ${cr(fixed)} = ${lakh(profit - fixed)}, or **${inr(eps)}** a share.\nYield value: ${inr(eps)} ÷ ${dec(normal / 100, 3)} = **${inr(byYield)}**.` },
      { text: `**(c) Average**\n(${inr(nav)} + ${inr(byYield)}) ÷ 2 = **${inr(fair)}**.` },
      {
        text: [
          '**(d) Why they differ**',
          `On net assets of ${inr(nav)}, a share earns ${inr(eps)}, or ${dec(back, 1)}%. This is **${more ? 'more' : 'less'}** than the normal ${dec(normal, normal % 1 === 0 ? 0 : 1)}%. ${more ? 'The company has something that is not among its assets, such as a good name, skill or loyal customers. So the yield value is the higher one.' : 'The assets bring less here than they could elsewhere. The land, above all, may be worth more to others than to this business. So the net asset value is the higher one.'}`,
          'If the business goes on, buyers live on what it earns, and the **yield value** counts more. If it is closed and its assets are sold, holders receive the **net asset value**, less the costs of the sale.',
        ].join('\n'),
      },
      { text: `**(e) To the family**\nBoth figures rest on one side of the matter only, so neither side can call its own figure the right one. ${inr(fair)} is a usual meeting point, but it is a convention and no proof. The two sides should first agree on the inputs: the value of the land by an independent valuer, the profit that can last, and the normal rate. ${more ? 'It also matters whether the good earnings depend on the branch that leaves.' : 'It also matters whether the land could really be sold without closing the business.'} The articles of the company or a contract between the owners may lay down a method, and this would come first.` },
    ],
    guide: [
      step(1, `Net assets of ${lakh(net)} at current values, after all who come first`),
      step(1, `Net asset value of ${inr(nav)} a share`),
      step(1, `Preference dividend taken off: earnings of ${inr(eps)} a share`),
      step(1, `Yield value of ${inr(byYield)}`),
      step(1, `Average of ${inr(fair)}, called a convention or used with care`),
      step(1, `Gap explained: the assets earn ${more ? 'more' : 'less'} than the normal rate; yield value for a going business, net assets for a closure`),
      step(1, 'Sensible advice to both sides, such as an independent value of the land or a look at the articles'),
    ],
    watch: [
      'Use the current values of the assets, but take the debts as they stand.',
      'Preference holders come off twice: their capital in (a), their dividend in (b).',
      'The normal rate belongs to earnings here. Do not use it on the dividend.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const now = sum((s.prompt.tables?.[0]?.rows ?? []).map((r) => cellNumber(r[2] ?? '')));
  const [loan, creditors, rate, preference, n, profit] = [grab(s, /owes ₹ ([\d,]+) lakh/), grab(s, /bank and ₹ ([\d,]+) lakh/), grab(s, /has (\d+)% preference/), grab(s, /shares of ₹ ([\d,]+) lakh/), grab(s, /and (\d+) lakh equity/), grab(s, /after tax of ₹ ([\d,]+) lakh/)];
  const normal = Number(/earnings of ([\d.]+)% on/.exec(s.prompt.text)?.[1]);
  const net = now - loan - creditors - preference;
  const eps = tidy((profit - (preference * rate) / 100) / n);
  const byYield = tidy((eps * 100) / normal);
  return (s.answer[4]?.text ?? '').includes(`This is **${byYield > net / n ? 'more' : 'less'}** than`) && s.guide.length === 7
    && agrees(s, { net, nav: net / n, eps, byYield, fair: (net / n + byYield) / 2 });
}

export const settlementUnit = unitsFor('V20')(5, 'One branch of a family sells its shares', 'Net asset value at current values, yield value, their average, why the two differ, and advice to both sides', { build: patient(build, 5000), verify });
