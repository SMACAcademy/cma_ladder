/** K05.d1: Pareto by cost, then the net gain of cures that share one sum of money, and advice to a team that wants to begin with the most frequent fault. */
import type { Rng } from '@/generators/rng';
import { toDecimals } from '@/engine/math/round';
import type { DeskSheet } from '../types';
import { grab } from '../P08/C22.kit';
import { amount, at, patient, rowsOf, total } from './K06.kit';
import { agrees, clean, inr, num, step, unitsFor } from './kit';

interface Fault { name: string; root: string }
const CASTS: { firm: string; many: string; faults: [Fault, Fault, Fault, Fault, Fault] }[] = [
  { firm: 'Padmini Ovens', many: 'ovens', faults: [{ name: 'Doors', root: 'the hinge is fixed before the frame has cooled' }, { name: 'Knobs', root: 'the glue is old when it is used' }, { name: 'Heaters', root: 'the wire is bent too sharply' }, { name: 'Glass', root: 'the panes knock against each other in the cart' }, { name: 'Lamps', root: 'the socket is a little too wide' }] },
  { firm: 'Rohini Prams', many: 'prams', faults: [{ name: 'Wheels', root: 'the axle is not held straight while it is fixed' }, { name: 'Belts', root: 'the needle is changed too late' }, { name: 'Brakes', root: 'the spring comes in two lengths' }, { name: 'Hoods', root: 'the cloth is cut by eye' }, { name: 'Baskets', root: 'the wire is packed while still wet' }] },
  { firm: 'Anamika Radios', many: 'radios', faults: [{ name: 'Speakers', root: 'dust gets in while the case is open' }, { name: 'Dials', root: 'the shaft is cut too short' }, { name: 'Cables', root: 'the sleeve is left off when time is short' }, { name: 'Covers', root: 'the mould is opened too soon' }, { name: 'Aerials', root: 'the screw has the wrong thread' }] },
  { firm: 'Varuna Pumps', many: 'pumps', faults: [{ name: 'Seals', root: 'the groove is not cleaned before the seal goes in' }, { name: 'Shafts', root: 'the lathe has play' }, { name: 'Switches', root: 'they are stored in a damp room' }, { name: 'Fans', root: 'the blades are pressed on by hand' }, { name: 'Paint', root: 'the oil is not wiped off first' }] },
  { firm: 'Ketaki Bags', many: 'school bags', faults: [{ name: 'Straps', root: 'they are sewn once and not twice' }, { name: 'Zips', root: 'the slider comes from a worn tool' }, { name: 'Seams', root: 'the cloth is pulled while it is sewn' }, { name: 'Prints', root: 'the colour gets too little time to dry' }, { name: 'Buckles', root: 'the plastic is too cold in the press' }] },
];
const order = (xs: readonly number[]) => xs.map((_, i) => i).sort((a, b) => at(xs, b) - at(xs, a));
const p1 = (x: number) => `${toDecimals(x, 1)}%`;
const low = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

function build(rng: Rng): DeskSheet | null {
  const c = rng.pick(CASTS);
  const faults = rng.shuffle(c.faults);
  const cases = rng.shuffle([rng.step(800, 1400, 100), rng.step(450, 700, 50), rng.step(250, 400, 50), rng.step(120, 200, 20), rng.step(40, 100, 20)]);
  const each = faults.map(() => rng.pick([50, 80, 100, 150, 200, 250, 400, 600, 800, 1000, 1500]));
  const cost = cases.map((x, i) => x * at(each, i));
  const sum = total(cost);
  const [byCost, byCases] = [order(cost), order(cases)];
  const [one, two, three] = byCost as [number, number, number];
  const often = at(byCases, 0);
  const two2 = (100 * (at(cost, one) + at(cost, two))) / sum;
  // At times the speaker is right after all, though not for the reason given. Such cases pass the filters below far more often, so few are tried.
  const right = rng.int(1, 12) === 1;
  // Where the speaker is wrong, the most frequent fault must not be one of the two dearest.
  if ((!right && (often === one || often === two)) || two2 < 55 || two2 > 85 || new Set(cost).size < 5) return null;
  const ids = [...new Set([one, two, three, often])].sort((a, b) => a - b);
  if (ids.length < 3) return null;
  const cut = ids.map(() => rng.pick([25, 40, 50, 60, 75, 80]));
  const price = ids.map(() => rng.step(20_000, 2_00_000, 10_000));
  const saved = ids.map((f, i) => (at(cost, f) * at(cut, i)) / 100);
  const net = saved.map((x, i) => x - at(price, i));
  const fund = rng.step(1_00_000, 3_00_000, 50_000);
  // Every group of cures that the fund allows.
  const groups: { ids: number[]; gain: number }[] = [];
  for (let mask = 1; mask < 1 << ids.length; mask++) {
    const g = ids.map((_, i) => i).filter((i) => mask & (1 << i));
    if (total(g.map((i) => at(price, i))) <= fund) groups.push({ ids: g, gain: total(g.map((i) => at(net, i))) });
  }
  groups.sort((a, b) => b.gain - a.gain);
  const [best, next] = groups as [{ ids: number[]; gain: number } | undefined, { ids: number[]; gain: number } | undefined];
  if (!best || !next || best.gain - next.gain < 5_000 || best.gain < 40_000 || best.ids.length !== 2 || total(price) <= fund || !clean(...saved, ...net, best.gain)) return null;
  const iOften = ids.indexOf(often);
  if (best.ids.includes(iOften) !== right || (!right && at(net, iOften) > 0.6 * best.gain)) return null;
  // The fund must bind: at least one cure left out would have gained.
  const left = ids.map((_, i) => i).filter((i) => !best.ids.includes(i) && at(net, i) > 0);
  const f = (i: number) => at(faults, at(ids, i)).name;
  const names = (g: readonly number[]) => g.map(f).map((x, k) => (k ? low(x) : x)).join(' and ');
  const top = at(best.ids, 0);
  const spent = total(best.ids.map((i) => at(price, i)));
  const oftenName = low(at(faults, often).name);
  const minus = (x: number) => (x < 0 ? `−${num(-x)}` : num(x));
  return {
    prompt: {
      text: `${c.firm} makes ${c.many}. A quality team has counted the faults of a year and what each case costs for repair, freight and gifts to angry buyers. For ${ids.length} faults it has found the cause and a cure. The board gives at most ${inr(fund)} for cures in the coming year.\n\nThe team’s speaker wants to start with ${oftenName}: “This is the most frequent fault. It will be seen at once that we have done something.”\n\n(a) Rank the faults by their cost in the year. What share of the total do the two largest have?\n(b) What does each cure gain in the year, after its cost?\n(c) Which cures should be carried out with the money of the board, and what do they gain together?\n(d) Answer the speaker, and describe what the team must do after the cures have started.`,
      tables: [
        { caption: 'Faults of a year', head: ['Fault', 'Cases', 'Cost of each case'], rows: faults.map((x, i) => [x.name, num(at(cases, i)), inr(at(each, i))]) },
        { caption: 'Cures for the coming year', head: ['Fault', 'Cause found', 'Removes', 'Cost'], rows: ids.map((x, i) => [at(faults, x).name, at(faults, x).root, `${at(cut, i)}%`, inr(at(price, i))]) },
      ],
    },
    conventions: ['As many faults as last year would occur without cures. A cure works from the start of the year and is carried out in full or not at all.', 'Share of the total to one decimal place.'],
    checkpoints: [
      amount('sum', 'Cost of all faults in the year', sum, 'Cases times cost of each case, for all five faults.'),
      amount('two', 'Cost of the two largest faults', at(cost, one) + at(cost, two), 'Rank by cost of the year, not by cases. Their share of the total follows from this.'),
      amount('top', `Cost of the year for ${low(f(top))}`, at(cost, at(ids, top)), 'Cases times cost of each case.'),
      amount('gain1', `Net gain of the cure for ${low(f(top))}`, at(net, top), 'Cost of the fault × share removed, less the cost of the cure.', (own) => ((own.top ?? 0) * at(cut, top)) / 100 - at(price, top)),
      amount('best', 'Net gain of the best choice', best.gain, 'Try the groups of cures that the money allows, and add up their net gains.', (own) => (own.gain1 ?? 0) + at(net, at(best.ids, 1))),
    ],
    answer: [
      {
        text: '**(a) Ranking by cost**',
        tables: [{
          caption: 'Faults ranked by cost (₹)',
          head: ['Fault', 'Cost', 'Share', 'Added up'],
          rows: byCost.map((i, k) => [at(faults, i).name, num(at(cost, i)), p1((100 * at(cost, i)) / sum), p1((100 * total(byCost.slice(0, k + 1).map((j) => at(cost, j)))) / sum)]),
        }],
      },
      { text: `All faults cost **${inr(sum)}**. ${at(faults, one).name} and ${low(at(faults, two).name)} cost ${inr(at(cost, one) + at(cost, two))}, which is **${p1(two2)}** of it.` },
      {
        text: '**(b) Net gain of each cure**',
        tables: [{ caption: 'Cures (₹)', head: ['Fault', 'Saving', 'Cost of the cure', 'Net gain'], rows: ids.map((_, i) => [f(i), num(at(saved, i)), num(at(price, i)), minus(at(net, i))]) }],
      },
      { text: `**(c) Choice within ${inr(fund)}**\nBest choice: **${names(best.ids)}**. Together they cost ${inr(spent)} and gain **${inr(best.gain)}** net. The next best choice, ${names(next.ids).toLowerCase()}, would gain ${inr(next.gain)}.${left.length ? ` The cure for ${low(f(at(left, 0)))} would also gain, but the money does not reach for it as well. The team should ask the board for more, and show this figure.` : ' The other cures would not earn their cost.'}` },
      {
        text: [
          '**(d) Answer to the speaker, and the next steps**',
          right
            ? `**The cure for ${oftenName} is right, but not for the speaker’s reason.** This fault makes up ${p1((100 * at(cases, often)) / total(cases))} of all cases. But the number of cases does not decide. The cure belongs to the best choice because it gains ${inr(at(net, iOften))}. With ${low(f(at(best.ids.filter((i) => i !== iOften), 0)))} added, the money of the board gains ${inr(best.gain)}, so the team should start with both. The speaker has another point: a first success should be seen.`
            : `**Not ${oftenName} first.** This fault makes up ${p1((100 * at(cases, often)) / total(cases))} of all cases, but only ${p1((100 * at(cost, often)) / sum)} of the cost. The cure for it ${at(net, iOften) > 0 ? `would gain ${inr(at(net, iOften))}` : at(net, iOften) < 0 ? `would lose ${inr(-at(net, iOften))}` : 'would just earn its cost'}, against ${inr(best.gain)} for the best choice. The speaker has a point: a first success should be seen. It will be, if the team shows the board and the works what it has saved.`,
          `**Carry it out properly.** For ${low(f(top))}, the cause is that ${at(faults, at(ids, top)).root}. The cure must be written into the drawing, the order or the instruction, and all who are touched by it must be told and trained. Otherwise the fault will come back.`,
          '**Measure.** The team counts cases each month and compares them with the figures of last year. If fewer faults vanish than planned, it must look for a second cause.',
          '**Start again.** After the cures, the costs of the faults have changed. A new ranking shows what comes next.',
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Cost of the year for five faults, ${inr(sum)} in all`),
      step(1, `Ranking by cost, with ${p1(two2)} for the two largest`),
      step(1, 'Saving of each cure, less its cost'),
      step(1, `Choice of ${names(best.ids).toLowerCase()} within the money of the board`),
      step(1, `Net gain of the choice: ${inr(best.gain)}`),
      step(1, `${right ? `Speaker answered: the cure for ${oftenName} is right, but because of its net gain and not of the number of cases` : `Speaker answered: ${oftenName} first by cases, but not by cost`}`),
      step(1, 'Training and instruction, measuring, and a new ranking'),
    ],
    watch: [
      'The number of cases does not decide. Multiply by what each case costs.',
      'A cure removes only a part of the fault. Do not take its whole cost for a saving.',
      'Choose the group of cures with the largest net gain that the money allows. It need not hold the largest fault.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const names = (t: number) => (s.prompt.tables?.[t]?.rows ?? []).map((r) => r[0] as string);
  const cost = rowsOf(s).map((r) => at(r, 0) * at(r, 1));
  const sum = total(cost);
  const sorted = [...cost].sort((a, b) => b - a);
  const cures = (s.prompt.tables?.[1]?.rows ?? []).map((r) => {
    const x = (k: number) => Number((r[k] as string).replace(/[^\d.]/g, ''));
    return { name: r[0] as string, price: x(3), net: (at(cost, names(0).indexOf(r[0] as string)) * x(2)) / 100 - x(3) };
  });
  const fund = grab(s, /at most ₹ ([\d,]+)/);
  // Take each cure or leave it, going down the list.
  const best = (i: number, money: number): number => i === cures.length ? 0 : Math.max(best(i + 1, money), at(cures, i).price <= money ? at(cures, i).net + best(i + 1, money - at(cures, i).price) : -Infinity);
  const first = /for (\S+)$/.exec(s.checkpoints[3]?.label ?? '')?.[1] ?? '';
  const own = cures.find((c) => c.name.toLowerCase() === first);
  const two = at(sorted, 0) + at(sorted, 1);
  return own !== undefined && s.answer.some((p) => p.text.includes(`${toDecimals((100 * two) / sum, 1)}%`))
    && agrees(s, { sum, two, top: at(cost, names(0).indexOf(own.name)), gain1: own.net, best: best(0, fund) });
}

export const vitalUnit = unitsFor('K05')(1, 'Which faults first?', 'Ranking of faults by cost, net gain of cures, the best use of a limited sum, and an answer to the team', { build: patient(build, 3000), verify });
