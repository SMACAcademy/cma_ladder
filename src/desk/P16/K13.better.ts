/** K13.d4: product differentiation in figures. What a longer-lasting version is worth to buyers, and which of three rises in price pays best. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { best, grab, pick, rupeeCheck, statement, unitCheck } from './K14.kit';
import { agrees, clean, inr, num, pickFirm, step, unitsFor } from './kit';

const THINGS = [
  { one: 'water pump', many: 'water pumps', user: 'farmers', saves: 'power and repairs' },
  { one: 'sewing machine', many: 'sewing machines', user: 'tailors', saves: 'needles and repairs' },
  { one: 'cooking stove', many: 'cooking stoves', user: 'canteens', saves: 'gas' },
  { one: 'cart tyre', many: 'cart tyres', user: 'carriers', saves: 'punctures and lost trips' },
  { one: 'cooling fan', many: 'cooling fans', user: 'poultry farms', saves: 'power' },
  { one: 'hand loom', many: 'hand looms', user: 'weavers', saves: 'broken thread and repairs' },
] as const;

function build(rng: Rng): DeskSheet | null {
  const [firm, t] = [pickFirm(rng), rng.pick(THINGS)];
  const units = 1000 * rng.int(4, 15);
  const c = rng.step(300, 900, 20);
  const v = rng.step(800, 2400, 50);
  const extra = rng.step(60, 260, 20);
  const advert = 50_000 * rng.int(6, 40);
  const [years, save] = [rng.int(3, 6), rng.step(100, 260, 10)];
  const most = years * save;
  const rises = rng.pick([[0.35, 0.6, 0.9], [0.4, 0.65, 0.85], [0.3, 0.55, 0.8]]).map((x) => 10 * Math.round((most * x) / 10)) as [number, number, number];
  const leave = rng.pick([[2, 10, 30], [5, 12, 35], [0, 8, 40], [4, 15, 25], [0, 5, 15], [5, 20, 45], [2, 20, 30], [0, 25, 45], [0, 30, 50], [2, 28, 48], [0, 3, 9]]);
  const stay = leave.map((x) => (units * (100 - x)) / 100);
  const each = rises.map((x) => c + x - extra);
  const now = units * c;
  const net = stay.map((q, i) => q * pick(each, i) - advert);
  const top = best(net);
  const [n1, n2] = [...net].sort((x, y) => y - x) as [number, number];
  const gain = n1 - now;
  const need = Math.ceil((now + advert) / pick(each, top) - 1e-9);
  if (most <= extra + 60 || Math.min(...each) < 60 || Math.min(...net) <= 0 || !clean(...stay, now, ...net) || n1 - n2 < 0.03 * now || gain < 0.04 * now || need >= pick(stay, top)) return null;
  const rise = pick(rises, top);
  const lost = 100 * (1 - need / units);

  return {
    prompt: {
      text: `${firm} sells ${num(units)} ${t.many} a year to ${t.user} at ${inr(c + v)}, with a variable cost of ${inr(v)} each. Rivals sell much the same thing at the same price. The firm can replace its ${t.one} with a version that costs ${inr(extra)} more to make. The new version saves the user ${inr(save)} a year on ${t.saves}, and lasts ${years} years as the old one does. To make this known, the firm would spend ${inr(advert)} a year.\n\nA survey shows how many of the present buyers would leave at three higher prices.\n\n(a) What is the largest rise in price that a careful buyer could accept?\n(b) What does the firm earn now, before other fixed cost, and at each of the three prices?\n(c) At the best of the three, how many buyers are needed to do as well as now?\n(d) Recommend a price. How can the firm make sure that buyers believe in the saving, and that rivals do not copy it at once?`,
      tables: [{ caption: 'Survey', head: ['Rise in price', 'Buyers who would leave'], rows: rises.map((x, i) => [inr(x), leave[i] === 0 ? 'None' : `${leave[i]}%`]) }],
    },
    conventions: ['Leave interest on money out. Other fixed cost does not change.', 'New buyers who may come from rivals are left out of the figures.'],
    checkpoints: [
      rupeeCheck('most', 'Largest rise that a careful buyer could accept', most, 'What does the user save over the whole life?', undefined, 0),
      rupeeCheck('now', 'Contribution of a year at present', now, 'Units × (price − variable cost).'),
      rupeeCheck('top', 'Highest yearly result among the three prices', n1, 'For each price: buyers who stay × new contribution per unit, less the cost of making it known.'),
      rupeeCheck('gain', 'Yearly gain at the best price', gain, 'Compare the best of the three with the present result.', (o) => (o.top ?? 0) - (o.now ?? 0), 1),
      unitCheck('need', 'Buyers needed to do as well as now', need, 'Which contribution must the buyers bring at that price?', (o) => Math.ceil(((o.now ?? 0) + advert) / pick(each, top) - 1e-9)),
    ],
    answer: [
      {
        text: `**(a) Worth to the buyer**\n${years} years × ${inr(save)} = **${inr(most)}**. At a larger rise the usual ${t.one} of a rival would be the better choice.\n**(b) Yearly results**\nNow: ${num(units)} × ${inr(c)} = **${inr(now)}**.`,
        tables: [
          statement('Yearly result at three prices (₹)', rises.map((x) => `Rise of ${num(x)}`), [
            ['Buyers who stay', ...stay.map(num)],
            ['Contribution per unit', ...each],
            ['Contribution', ...stay.map((q, i) => q * pick(each, i))],
            ['Making it known', -advert, -advert, -advert],
            ['**Result**', ...net],
            ['More or less than now', ...net.map((x) => x - now)],
          ]),
        ],
      },
      {
        text: `The best is a rise of ${inr(rise)}, with **${inr(n1)}**. That is **${inr(gain)}** more than now.\n**(c) Buyers needed**\n(${inr(now)} + ${inr(advert)}) ÷ ${inr(pick(each, top))} = **${num(need)}**. So up to ${Math.floor(lost * 10) / 10}% of the present buyers may leave before the change does harm. The survey expects ${leave[top] === 0 ? 'none' : `${leave[top]}%`}.`,
      },
      {
        text: `**(d) Recommendation**\nBring in the new version at ${inr(c + v + rise)}. The rise is above the extra cost of ${inr(extra)} and below the ${inr(most)} that it is worth, so both sides gain. The buyer keeps ${inr(most - rise)} of the saving as a reason to pay more at the start.\n**Belief.** ${t.user[0]?.toUpperCase()}${t.user.slice(1)} see the higher price at once and the saving only later. Trials with known users, a written promise of the saving, or a longer warranty would help.\n**Copying.** A patent or a design that is hard to copy protects the price for a time. When rivals offer the same, the extra price will melt away. So the firm should watch their work, and have the next improvement ready.\nThe survey is the weakest figure. People often say that they will pay more and then do not. A trial in one district would show it.`,
      },
    ],
    guide: [
      step(1, `Largest rise of ${inr(most)}, from the saving over the whole life`),
      step(1, `Present contribution of ${inr(now)}`),
      step(1, 'New contribution per unit, with the extra cost taken off'),
      step(1, `Results at the three prices, the highest being ${inr(n1)}`),
      step(1, `Gain of ${inr(gain)}, and ${num(need)} buyers needed`),
      step(1, 'Recommends a price between extra cost and worth to the buyer'),
      step(1, 'Says how to make the saving believed and how to hold off rivals'),
    ],
    watch: [
      'The highest rise earns the most on each unit, but not always in total.',
      'Take the extra cost off every unit, and the cost of making it known once a year.',
      'Leave the buyer a part of the saving. At the largest rise there is no reason to change.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const q = (re: RegExp) => grab(s, re);
  const [units, price, v, extra, save, years, advert] = [q(/sells ([\d,]+)/), q(/ at ₹ ([\d,]+), with/), q(/variable cost of ₹ ([\d,]+)/), q(/costs ₹ ([\d,]+) more to make/), q(/saves the user ₹ ([\d,]+)/), q(/lasts (\d+) years/), q(/spend ₹ ([\d,]+)/)];
  const rows = (s.prompt.tables?.[0]?.rows ?? []).map((r) => ({ rise: Number((r[0] ?? '').replace(/[₹,\s]/g, '')), gone: r[1] === 'None' ? 0 : Number((r[1] ?? '').replace('%', '')) }));
  const now = units * price - units * v;
  const plans = rows.map((x) => {
    const left = units - (units * x.gone) / 100;
    return { each: price + x.rise - v - extra, result: left * (price + x.rise) - left * (v + extra) - advert };
  });
  const top = plans.reduce((a, b) => (b.result > a.result ? b : a));
  let need = 0;
  while (need * top.each - advert < now - 1e-6) need += 1;
  return agrees(s, { most: save * years, now, top: top.result, gain: top.result - now, need });
}

export const betterUnit = unitsFor('K13')(4, 'A better version at a higher price', 'Worth to the buyer, results at three prices, buyers needed, and a recommendation that rivals and buyers will test', { build, verify });
