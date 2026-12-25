/** V20 templates on net assets (c5): the net asset value of a share, shares that are only partly paid, and the average of net asset value and yield value. */
import { averageOfTwoValues, netAssetValue, partlyPaidValue, yieldValue } from '@/engine/investment/firmValue';
import type { Template } from '../api';
import { PAISE, amounts, at, cell, column, crore, dec, err, figureTemplate, grab, keyed, paise, percents, pickListed, rupees, twoMarks } from './V20.shared';

/** '₹ 5', or '₹ 7.50' where paise are needed. */
const short = (x: number): string => `₹ ${dec(x, x % 1 === 0 ? 0 : 2)}`;

const netAssets = figureTemplate({
  id: 'V20.net-assets-for-each-share',
  conceptId: 'c5',
  difficulty: 'easy',
  format: PAISE,
  build(rng) {
    const c = pickListed(rng);
    const n = rng.pick([4, 5, 8, 10, 12, 16, 20]);
    const assets = rng.step(900, 4000, 50);
    const gain = rng.step(80, 400, 20);
    const owed = rng.step(200, 1200, 50);
    const preference = rng.step(50, 300, 25);
    const answer = netAssetValue({ assets, gain, owed, preference }, n);
    if (answer < 40 || answer > 600 || owed + preference > 0.6 * assets || gain === owed || gain === preference) return null;
    return {
      text: `The table comes from the latest balance sheet of ${c.firm}. What is the net asset value of one equity share, at the current value of the land?`,
      tables: [{ head: ['Item', 'Amount'], rows: [
        ['All assets, as in the books', crore(assets)],
        ['Rise in the value of the land, not in the books', crore(gain)],
        ['Loans and trade creditors', crore(owed)],
        ['Preference share capital', crore(preference)],
        ['Equity shares', `${n} crore`],
      ] }],
      conventions: ['Preference holders get their capital and no part of any surplus. Leave tax on the rise in value aside.'],
      hints: ['What would be left for the equity holders if all assets were sold at these values?'],
      working: [
        { title: 'Assets at current value', text: `${cell(assets)} + ${cell(gain)} = ${crore(assets + gain)}` },
        { title: 'Net assets for equity', text: `${cell(assets + gain)} − ${cell(owed)} − ${cell(preference)} = ${crore(assets + gain - owed - preference)}` },
        { title: 'For each share', text: `${crore(assets + gain - owed - preference)} ÷ ${n} crore = ${paise(answer)}` },
      ],
      explanation: 'This is what the assets would bring for each share, after all who come first. It says nothing about what the business can earn. A firm with good profits is usually worth more than this.',
      answer,
      errors: keyed(rng, [
        err((assets - owed - preference) / n, 'Left out the rise in the value of the land.', 'The question asks for current values.'),
        err((assets + gain - owed) / n, 'Left the preference capital in.', 'Preference holders come before the equity holders.'),
        err((assets - gain - owed - preference) / n, 'Took off the rise in value.', 'It adds to what the holders own.'),
        err((assets + gain - preference) / n, 'Left out what the company owes.', 'Lenders and suppliers are paid first.'),
      ], 3),
    };
  },
  check(q) {
    const [a = NaN, up = NaN, owed = NaN, pref = NaN, n = NaN] = column(q, 1);
    return (a + up - owed - pref) / n;
  },
});

const partlyPaid = figureTemplate({
  id: 'V20.net-assets-with-shares-partly-paid',
  conceptId: 'c5',
  difficulty: 'complex',
  format: PAISE,
  build(rng) {
    const c = pickListed(rng);
    const [full, part] = [rng.step(10, 60, 5), rng.step(10, 60, 5)];
    const paid = rng.pick([4, 5, 6, 7.5]);
    const worth = rng.step(600, 4000, 20);
    const capital = 10 * full + paid * part;
    const spare = (worth - capital) / (full + part);
    if (spare < 6 || spare > 45 || full === part) return null;
    const answer = partlyPaidValue(worth, [{ count: full, paid: 10 }, { count: part, paid }], paid);
    return {
      text: `${c.firm} has ${full} lakh equity shares of ₹ 10 that are fully paid, and ${part} lakh equity shares of ₹ 10 on which only ${short(paid)} has been paid. After all debts and the preference capital, its net assets are worth ₹ ${cell(worth)} lakh. What is the net asset value of a **partly paid** share?`,
      conventions: ['Each holder first gets back what has been paid on a share. All equity shares then get the same amount from the surplus, whatever has been paid on them.'],
      hints: ['First find the surplus over all paid-up equity capital.'],
      working: [
        { title: 'Paid-up equity capital', text: `${full} × ₹ 10 + ${part} × ${short(paid)} = ₹ ${cell(capital, 2)} lakh` },
        { title: 'Surplus for each share', text: `(${cell(worth)} − ${cell(capital, 2)}) ÷ ${full + part} = ${paise(spare)}` },
        { title: 'Partly paid share', text: `${short(paid)} + ${paise(spare)} = ${paise(answer)}` },
      ],
      explanation: `A fully paid share is worth ${paise(10 + spare)}. The two differ by just the ${short(10 - paid)} that has not been paid yet.`,
      answer,
      errors: keyed(rng, [
        err(worth / (full + part), 'Divided all net assets by all the shares.', 'The holders have paid different amounts, and these come back first.'),
        err(10 + spare, 'Gave the value of a fully paid share.', `Only ${short(paid)} has been paid on this one.`),
        err((paid * worth) / capital, 'Shared the surplus by the amounts paid.', 'Here every share gets the same part of it.'),
        err(spare, 'Gave the part of the surplus alone.', 'What has been paid on the share comes on top.'),
      ].filter((e) => Math.abs(e.value - answer) > 0.05), 3),
    };
  },
  check(q) {
    const [full, part, paid, worth] = [grab(q, /has (\d+) lakh/), grab(q, /and (\d+) lakh/), Number(/only ₹ ([\d.]+) has/.exec(q.prompt.text)?.[1]), grab(q, /worth ₹ ([\d,]+) lakh/)];
    // As if the unpaid amount were called: all shares are then alike.
    return (worth + (10 - paid) * part) / (full + part) - (10 - paid);
  },
});

const middle = figureTemplate({
  id: 'V20.average-of-net-assets-and-yield',
  conceptId: 'c5',
  difficulty: 'medium',
  format: PAISE,
  build(rng) {
    const c = pickListed(rng);
    const normal = rng.pick([10, 12, 12.5, 15, 16, 20]);
    const eps = rng.int(8, 48);
    const payout = rng.pick([25, 50, 75]);
    const dividend = (eps * payout) / 100;
    const own = rng.step(60, 420, 5);
    const byYield = yieldValue(eps, normal);
    const answer = averageOfTwoValues(own, byYield);
    if (dividend % 1 !== 0 || byYield / own < 0.6 || byYield / own > 2.2 || Math.abs(byYield - own) < 12) return null;
    return {
      text: `The net asset value of a share of ${c.firm} is ${rupees(own)}. Next year, the company should earn ${rupees(eps)} a share and pay a dividend of ${rupees(dividend)}. Such shares normally bring earnings of ${dec(normal, normal % 1 === 0 ? 0 : 1)}% on their price. What is the fair value of a share, as the average of net asset value and yield value?`,
      conventions: ['Yield value = earnings for each share ÷ normal rate of earnings.'],
      hints: ['At which price would these earnings bring just the normal rate?'],
      working: [
        { title: 'Yield value', text: `${rupees(eps)} ÷ ${dec(normal / 100, 3)} = ${paise(byYield)}` },
        { title: 'Average', text: `(${paise(own)} + ${paise(byYield)}) ÷ 2 = ${paise(answer)}` },
      ],
      explanation: `The assets give ${paise(own)}, the earnings ${paise(byYield)}. The average is a convention for cases such as a settlement between owners. It does not explain why the two differ, and a report should.`,
      answer,
      errors: keyed(rng, [
        err(byYield, 'Gave the yield value.', 'The average with the net asset value is asked for.'),
        err(averageOfTwoValues(own, yieldValue(dividend, normal)), 'Used the dividend for the yield value.', 'The normal rate given here is one of earnings.'),
        err(own, 'Gave the net asset value.', 'It looks at the assets alone.'),
        err(own + byYield, 'Added the two values.', 'They are two views of the same share.'),
      ], 2),
    };
  },
  check(q) {
    const [own = NaN, eps = NaN] = amounts(q);
    return (own + (eps * 100) / at(percents(q), 0)) / 2;
  },
});

export const assetTemplates: Template[] = [netAssets, partlyPaid, middle].map((t) => twoMarks(t as Template));
