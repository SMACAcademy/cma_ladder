/** K30.d3: a price cut in one region, a commission in another and a third without an offer. Which offer should go to the whole country? */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { AMOUNT_ONLY, agrees, apart, at, grab, inr, num, pickFirm, pickMonth, rupeeCheck, statement, step, tag, towards, unitsFor, way } from './K27.kit';

const unitOf = unitsFor('K30');

const GOODS = [['mixers', 'mixer'], ['suitcases', 'suitcase'], ['heaters', 'heater'], ['office chairs', 'chair'], ['bedside lamps', 'lamp']] as const;

function build(rng: Rng): DeskSheet | null {
  const [goods, one] = rng.pick(GOODS);
  const [fixed, profit] = [rng.step(50, 200, 10), rng.step(40, 120, 10)];
  const contribution = fixed + profit;
  const variable = rng.step(300, 900, 50);
  const price = variable + contribution;
  const planned = rng.step(1000, 3000, 100);
  const rest = planned + rng.pick([-1, 1]) * rng.step(40, 160, 20);
  const north = Math.max(rest, planned) + rng.step(100, 600, 20);
  const south = Math.max(rest, planned) + rng.step(100, 400, 20);
  const cut = rng.step(10, 50, 5);
  const fee = rng.step(10, 40, 5);
  const [volNorth, volSouth, own] = [north - planned, south - planned, rest - planned].map((x) => x * contribution) as [number, number, number];
  const [lost, paid] = [-north * cut, -south * fee];
  const [effNorth, effSouth] = [volNorth - own + lost, volSouth - own + paid];
  if (cut === fee || fee >= contribution / 2 || cut >= contribution / 2 || !apart(volNorth, volSouth, effNorth, effSouth, own)) return null;
  if (Math.abs(effNorth) < 2000 || Math.abs(effSouth) < 2000 || Math.abs(effNorth - effSouth) < 3000) return null;
  // Exactly nil against the plan leaves nothing to compare.
  if (volNorth + lost === 0 || volSouth + paid === 0) return null;
  const [win, eff] = effNorth > effSouth ? ['price cut', effNorth] : ['commission', effSouth];
  const none = eff < 0;
  const accountant = (sold: number, cost: number) => (sold - planned) * profit + cost;

  if (accountant(north, lost) === 0 || accountant(south, paid) === 0) return null;

  return {
    prompt: {
      text: `${pickFirm(rng)} sells ${goods} at ${inr(price)}. The variable cost is ${inr(variable)}, and fixed overheads are absorbed at ${inr(fixed)} a unit. In ${pickMonth(rng)} two offers were tried. The three regions are alike, and each had the same plan of ${num(planned)} units.\n\n- **North:** the price was cut by ${inr(cut)}.\n- **South:** dealers got a commission of ${inr(fee)} for every ${one} sold, at the old price.\n- **West:** no offer.\n\nThe works have free capacity. The accountant works at profit a unit and says that the plan shows how good each offer was.\n\n(a) Work out the sales volume variance and the cost of the offer for North and South, at contribution.\n(b) What did each offer really bring, when you look at West?\n(c) What is wrong with the accountant’s view? Which offer, if any, should go to the whole country, and what would you check first?`,
      tables: [{ head: ['Region', 'Planned units', 'Units sold'], rows: [['North', num(planned), num(north)], ['South', num(planned), num(south)], ['West', num(planned), num(rest)]] }],
    },
    conventions: ['Apart from the commission, costs were as planned. Without an offer, North and South would have sold as many units as West.', AMOUNT_ONLY],
    checkpoints: [
      rupeeCheck('volNorth', 'North: sales volume variance at contribution, favourable', volNorth, 'Units above the plan × contribution a unit.'),
      rupeeCheck('cut', 'North: sales price variance, adverse', -lost, 'The cut is given on every unit sold.'),
      rupeeCheck('volSouth', 'South: sales volume variance at contribution, favourable', volSouth, 'Units above the plan × contribution a unit.'),
      rupeeCheck('paid', 'South: commission, adverse', -paid, 'It is paid on every unit sold.'),
      rupeeCheck('effNorth', towards('North: what the offer really brought', effNorth), Math.abs(effNorth), 'Take out what would have happened without an offer. West shows it.', (o) => Math.abs((o.volNorth ?? 0) - own - (o.cut ?? 0))),
      rupeeCheck('effSouth', towards('South: what the offer really brought', effSouth), Math.abs(effSouth), 'Take out what would have happened without an offer. West shows it.', (o) => Math.abs((o.volSouth ?? 0) - own - (o.paid ?? 0))),
    ],
    answer: [
      {
        text: `**(a) and (b) What the offers brought**\nContribution a unit: ${inr(price)} − ${inr(variable)} = ${inr(contribution)}. West sold ${num(Math.abs(rest - planned))} units ${rest > planned ? 'more' : 'fewer'} than planned without any offer: ${way(own)}.`,
        tables: [
          statement('Two offers at contribution (₹)', ['North: price cut', 'South: commission'], [
            ['Units above the plan', num(north - planned), num(south - planned)],
            [`Sales volume variance, × ${inr(contribution)}`, tag(volNorth), tag(volSouth)],
            ['Sales price variance', tag(lost), 'Nil'],
            ['Commission', 'Nil', tag(paid)],
            ['Against the plan', tag(volNorth + lost), tag(volSouth + paid)],
            ['Less: change without an offer (West)', tag(own), tag(own)],
            ['**Brought by the offer**', tag(effNorth), tag(effSouth)],
          ]),
        ],
      },
      { text: `**Proof**\nNorth: ${num(north - rest)} units more than West × ${inr(contribution)} − ${num(north)} × ${inr(cut)} = ${way(effNorth)}. South: ${num(south - rest)} × ${inr(contribution)} − ${num(south)} × ${inr(fee)} = ${way(effSouth)}.` },
      {
        text: [
          '**(c) The accountant’s view, and the choice**',
          `- **Wrong margin.** At ${inr(profit)} profit a unit, North would show ${way(accountant(north, lost))} and South ${way(accountant(south, paid))} against the plan. But the ${inr(fixed)} of fixed overheads do not rise with a further ${one} while there is free capacity.`,
          `- **Wrong basis.** The plan is not what would have happened. West shows that the month was ${rest > planned ? 'better' : 'weaker'} than planned everywhere.`,
          none
            ? `- **Choice: neither offer.** Both cost more than they brought. The ${win} did less harm, with ${inr(-eff)} lost, but a smaller loss is no reason to extend it.`
            : `- **Choice: the ${win}.** It brought ${inr(eff)} in a region, ${inr(Math.abs(effNorth - effSouth))} more than the other offer.`,
          '- **Check first.** Do dealers and customers only buy earlier, so that next month falls short? Will rivals answer? Can the works make the units for the whole country with the capacity that is free?',
          win === 'price cut' || none ? '- A price that has been cut is hard to raise again. A commission can be ended more easily.' : '- Set an end date for the commission, and pay it only on units that are not sent back.',
        ].join('\n'),
      },
    ],
    guide: [
      step(0.5, `Contribution of ${inr(contribution)} a unit`),
      step(1, `North: volume ${way(volNorth)} and price ${way(lost)}`),
      step(1, `South: volume ${way(volSouth)} and commission ${way(paid)}`),
      step(1, `West used as the basis: ${way(own)} came without an offer`),
      step(1, `What the offers brought: North ${way(effNorth)}, South ${way(effSouth)}`),
      step(0.5, 'The accountant’s margin rejected, as fixed overheads do not rise'),
      step(0.5, 'The plan rejected as the basis'),
      step(1, none ? 'A clear choice: neither offer' : `A clear choice: the ${win}`),
      step(0.5, 'Points to check before the whole country is included'),
    ],
    watch: [
      'The cut and the commission are given on every unit, also on those that would have been sold in any case.',
      'Compare with West, not with the plan, when you ask what an offer has brought.',
      '“Neither” can be the right choice. Look at the sign before you look for the larger figure.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const c = grab(s, /at ₹ ([\d,]+)\. The variable/) - grab(s, /variable cost is ₹ ([\d,]+)/);
  const [cut, fee] = [grab(s, /cut by ₹ ([\d,]+)/), grab(s, /commission of ₹ ([\d,]+)/)];
  const [plan, north, south, west] = [at(s, 0, 0, 1), at(s, 0, 0, 2), at(s, 0, 1, 2), at(s, 0, 2, 2)];
  // Total contribution of a region against West.
  return agrees(s, {
    volNorth: north * c - plan * c, cut: north * cut, volSouth: south * c - plan * c, paid: south * fee,
    effNorth: Math.abs(north * (c - cut) - west * c), effSouth: Math.abs(south * (c - fee) - west * c),
  });
}
export const offersUnit = unitOf(3, 'Two offers and a region without one', 'A price cut and a commission judged at contribution, against a region without an offer', { build, verify });
