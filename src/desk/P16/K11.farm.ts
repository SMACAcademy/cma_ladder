/** K11.d4: four crops on two kinds of land, with promised acres. A manager's plan improved, the cost of a promise, and a pump. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { grab, moves, plainCheck, rupeeCheck, total } from './K09.kit';
import { agrees, figure, inr, num, step, unitsFor } from './kit';

const NAMES = ['Rice', 'Sugarcane', 'Millet', 'Groundnut'] as const;

function build(rng: Rng): DeskSheet | null {
  const farm = rng.pick(['Sahyog Farm', 'Harit Sankalp Farm', 'Bhumiputra Farm', 'Annadata Farm']);
  const [wet, dry] = [rng.step(90, 160, 10), rng.step(100, 180, 10)];
  const top = rng.int(0, 1);
  const wetTwo = [500 * rng.int(13, 17), 500 * rng.int(20, 26)] as const;
  const c = [top === 0 ? wetTwo[1] : wetTwo[0], top === 0 ? wetTwo[0] : wetTwo[1], 500 * rng.int(7, 11), 500 * rng.int(7, 11)] as const;
  const least = [10 * rng.int(1, 3), 10 * rng.int(1, 3), 10 * rng.int(2, 3), 10 * rng.int(2, 3)] as const;
  if (c[2] === c[3]) return null;
  const bestDry = c[2] > c[3] ? 2 : 3;
  const weak = top === 0 ? 1 : 0;
  // The manager puts the promised millet and groundnut on wet land, and shares out the rest evenly on each kind.
  const wetFree = wet - total(least);
  const manager = [least[0] + wetFree / 2, least[1] + wetFree / 2, least[2] + dry / 2, least[3] + dry / 2] as const;
  const best = [...least] as [number, number, number, number];
  best[top as 0] += wet - least[0] - least[1];
  best[bestDry] += dry - least[2] - least[3];
  const sum = (acres: readonly number[]) => acres.reduce((t, x, i) => t + x * c[i as 0], 0);
  const [now, max] = [sum(manager), sum(best)];
  const promise = least[weak] * (c[top as 0] - c[weak]);
  const pumped = 10 * rng.int(2, 5);
  const lift = c[top as 0] - c[bestDry];
  const net = 1000 * rng.pick([-1, 1]) * rng.int(5, 30);
  const pump = pumped * lift - net;
  if (wetFree < 20 || dry - pumped < least[2] + least[3] || pump < 40_000 || max - now < 40_000) return null;
  const l = (i: number) => (NAMES[i as 0]).toLowerCase();

  return {
    prompt: {
      text: [
        `${farm} has ${num(wet)} acres of wet land and ${num(dry)} acres of dry land. Rice and sugarcane grow on wet land only. Millet and groundnut grow on both, with the same yield. The farm has signed contracts for the harvest of some acres of each crop. The rest can be sold in the market without limit.`,
        '',
        'The farm manager has made the plan in the last two columns. The manager explains: “I put the promised millet and groundnut on our best land, to be safe. The other land I share out evenly.”',
        '',
        '(a) What contribution does the manager’s plan bring?',
        '(b) Draw up the best plan. By how much is it better?',
        `(c) What does the contract for ${l(weak)} cost the farm?`,
        `(d) A pump could be hired for ${inr(pump)} a season. It would turn ${pumped} acres of dry land into wet land. Should the farm hire it?`,
        '(e) Name one reason, not in the figures, for not following the best plan to the letter.',
      ].join('\n'),
      tables: [{
        head: ['Crop', 'Contribution an acre', 'Acres under contract', 'Manager: wet acres', 'Manager: dry acres'],
        rows: NAMES.map((x, i) => [x, inr(c[i as 0]), String(least[i as 0]), i < 2 ? num(manager[i as 0]) : num(least[i as 0]), i < 2 ? '0' : num(dry / 2)]),
      }],
    },
    conventions: ['Fixed cost is the same under every plan, except for the hire of the pump.'],
    checkpoints: [
      rupeeCheck('now', 'Contribution of the manager’s plan', now, 'Add wet and dry acres of each crop, and multiply by its contribution.'),
      plainCheck('acres', 'Best plan: acres of the crop that earns most', best[top as 0], 'Which crops need no wet land? Keep only the contracts for the weaker wet crop.'),
      rupeeCheck('max', 'Contribution of the best plan', max, 'Contracts first, then the best crop on each kind of land.', (v) => max + ((v.acres ?? 0) - best[top as 0]) * c[top as 0]),
      rupeeCheck('better', 'Best plan: better by', max - now, 'Compare the two contributions.', (v) => (v.max ?? 0) - (v.now ?? 0)),
      rupeeCheck('promise', `Cost of the contract for ${l(weak)}`, promise, 'What would these acres earn without the contract?'),
      rupeeCheck('pump', 'Pump, rise or fall in profit: the amount, without a sign', Math.abs(net), 'Each acre moves from the best dry crop to the best wet crop.'),
    ],
    answer: [
      { text: `**(a) The manager’s plan**\n${NAMES.map((x, i) => `${x}: ${num(manager[i as 0])} × ${inr(c[i as 0])} = ${inr(manager[i as 0] * c[i as 0])}`).join('\n')}\nTotal **${inr(now)}**.` },
      {
        text: '**(b) The best plan**\nMillet and groundnut do not need wet land, so all of it goes to rice and sugarcane.',
        tables: [{
          caption: 'Best plan',
          head: ['Crop', 'Wet acres', 'Dry acres', 'Contribution (₹)'],
          rows: [...NAMES.map((x, i) => [x, i < 2 ? num(best[i as 0]) : '0', i < 2 ? '0' : num(best[i as 0]), num(best[i as 0] * c[i as 0])]), ['**Total**', num(wet), num(dry), `**${num(max)}**`]],
        }],
      },
      { text: `Contracts come first: ${least[weak]} acres of ${l(weak)} and ${least[bestDry === 2 ? 3 : 2]} acres of ${l(bestDry === 2 ? 3 : 2)}. All other wet land goes to ${l(top)}, and all other dry land to ${l(bestDry)}. The plan is better by ${inr(max)} − ${inr(now)} = **${inr(max - now)}**.` },
      { text: `**(c) The contract for ${l(weak)}**\nWithout it, the ${least[weak]} acres would bear ${l(top)}: ${least[weak]} × (${inr(c[top as 0])} − ${inr(c[weak])}) = **${inr(promise)}**. This is the least that the farm should gain from the contract in other ways, such as a safe price.` },
      { text: `**(d) The pump**\nEach acre turned wet moves from ${l(bestDry)} to ${l(top)} and gains ${inr(c[top as 0])} − ${inr(c[bestDry])} = ${inr(lift)}. For ${pumped} acres: ${inr(pumped * lift)}. Less the hire of ${inr(pump)}, profit **${moves(net)}**. ${net > 0 ? 'Hire the pump.' : `Do not hire it at this price. It is worth up to ${inr(pumped * lift)}.`}` },
      { text: `**(e) Beyond the figures**\nThe best plan puts most of the wet land under one crop. One disease or a fall in the price of ${l(top)} would hit the whole farm. The soil may also need a change of crop from season to season.` },
    ],
    guide: [
      step(1, `Manager’s plan: ${inr(now)}`),
      step(1, 'Millet and groundnut moved to dry land, contracts kept'),
      step(1, `Best plan: ${inr(max)}, better by ${inr(max - now)}`),
      step(1, `Contract for ${l(weak)} costs ${inr(promise)}`),
      step(1, `Pump: gain of ${inr(lift)} an acre`),
      step(1, `Pump: profit ${moves(net)}, with the answer`),
      step(1, 'One reason that fits a farm, such as the risk of a single crop'),
    ],
    watch: [
      'A crop that grows anywhere should not take the land that others need.',
      'The cost of a contract is the difference between two crops, not the whole contribution of one.',
      'With the pump, count what the acre earns now as well.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const g = (re: RegExp) => grab(s, re);
  const f = (row: string, col: number) => figure(s, row, col);
  const [wet, dry, pumped] = [g(/has ([\d,]+) acres of wet/), g(/and ([\d,]+) acres of dry/), g(/turn (\d+) acres/)];
  const c = NAMES.map((x) => f(x, 1)) as [number, number, number, number];
  const least = NAMES.map((x) => f(x, 2)) as [number, number, number, number];
  // The best plan by trying every ten acres of each crop.
  const best = (w: number, d: number, low: readonly [number, number, number, number]) => {
    let top = 0;
    for (let a = low[0]; a <= w; a += 10) for (let b = low[1]; a + b <= w; b += 10) for (let m = low[2]; m <= w + d - a - b - low[3]; m += 10) top = Math.max(top, a * c[0] + b * c[1] + m * c[2] + (w + d - a - b - m) * c[3]);
    return top;
  };
  const max = best(wet, dry, least);
  const now = NAMES.reduce((t, x, i) => t + (f(x, 3) + f(x, 4)) * c[i as 0], 0);
  const free = [...least] as [number, number, number, number];
  free[c[0] > c[1] ? 1 : 0] = 0;
  const pump = best(wet + pumped, dry - pumped, least) - max - g(/hired for ₹ ([\d,]+)/);
  return NAMES.reduce((t, x) => t + f(x, 3), 0) === wet && agrees(s, { now, acres: wet - (c[0] > c[1] ? least[1] : least[0]), max, better: max - now, promise: best(wet, dry, free) - max, pump: Math.abs(pump) });
}

export const farmUnit = unitsFor('K11')(4, 'Four crops, two kinds of land', 'A manager’s plan, the best plan with contracts, the cost of a contract, and a pump', { build, verify });
