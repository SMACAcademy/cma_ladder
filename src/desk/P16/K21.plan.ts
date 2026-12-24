/** K21.d1: a product that looks best under the old rate, the same product on activity costs, and an offer that needs more set-ups than there is room for. */
import { isWhole } from '@/engine/math/money';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { agrees, allText, at, grab, inr, num, patient, pickFirm, plainCheck, rupeeCheck, statement, step, unitsFor } from './K21.kit';

const GOODS = [
  { a: 'plain tiles', b: 'painted tiles', aOne: 'plain tile', bOne: 'painted tile' }, { a: 'stock labels', b: 'name labels', aOne: 'sheet of stock labels', bOne: 'sheet of name labels' },
  { a: 'standard hinges', b: 'brass hinges', aOne: 'standard hinge', bOne: 'brass hinge' }, { a: 'school caps', b: 'club caps', aOne: 'school cap', bOne: 'club cap' },
  { a: 'grey cushions', b: 'printed cushions', aOne: 'grey cushion', bOne: 'printed cushion' }, { a: 'office trays', b: 'gift trays', aOne: 'office tray', bOne: 'gift tray' },
] as const;

const big = (s: string) => s.replace(/^./, (c) => c.toUpperCase());

function build(rng: Rng): DeskSheet | null {
  const g = rng.pick(GOODS);
  const [ua, ub] = [rng.step(8000, 14_000, 1000), rng.step(2000, 4000, 500)];
  const [ra, rb] = [1000, 50];
  const [sa, sb] = [ua / ra, ub / rb];
  const machine = rng.step(20, 50, 5);
  const hours = ua + ub + rng.step(1000, 3000, 500);
  const setup = rng.step(2000, 5000, 500);
  const free = rng.int(6, 14);
  const setups = sa + sb + free;
  const [machining, setting] = [machine * hours, setup * setups];
  const old = (machining + setting) / (ua + ub);
  const [va, vb] = [rng.step(60, 140, 10), rng.step(80, 180, 10)];
  const pa = va + Math.round((old + rng.int(4, 14)) / 5) * 5;
  const pb = vb + Math.round((old + rng.int(22, 40)) / 5) * 5;
  const [ca, cb] = [pa - va, pb - vb];
  const [oldA, oldB] = [ca - old, cb - old];
  const [newA, newB] = [ca - machine - setup / ra, cb - machine - setup / rb];
  const order = rng.pick([1000, 1500, 2000]);
  const need = order / rb;
  const over = need - free;
  const team = rng.step(60_000, 200_000, 10_000);
  const now = order * cb - team;
  const longer = 100;
  const cut = rng.step(4, 15, 1);
  // Lots of 100 may still need more set-ups than are free. Then the lower price gains nothing.
  const roomy = order / longer <= free;
  const counter = order * (cb - cut) - (roomy ? 0 : team);
  if (![old, oldA, oldB, newA, newB].every((x) => isWhole(x)) || oldA < 2 || oldB <= oldA + 8 || newA < oldA || newB > -5) return null;
  if (over < 3 || order > hours - ua - ub || Math.abs(now) < 8000 || order * cb - team > 0.5 * order * cb) return null;
  const totalOld = ua * oldA + ub * oldB;
  const [idleM, idleS] = [(hours - ua - ub) * machine, free * setup];
  const [allA, allB] = [ua * newA, ub * newB];
  const pays = now > 0;
  if ((roomy && counter < now + 5000) || Math.abs(counter) < 5000) return null;
  // Lots of 100 that still need the second team come up more often, so most of these are passed over.
  if (!roomy && rng.next() > 0.17) return null;
  const firm = pickFirm(rng);

  return {
    prompt: {
      text: `${firm} makes ${g.a} and ${g.b}. Every unit takes one machine hour. ${num(ra)} ${g.a} are made with one set-up, but only ${rb} ${g.b}, as buyers want small lots. The machine shop costs ${inr(machining)} a year and could run ${num(hours)} hours. The set-up team costs ${inr(setting)} a year and could do ${setups} set-ups. Both sums are fixed. Until now, the books spread them over all machine hours **worked**.\n\nThe sales head points to the profit a unit in the books and wants more of the ${g.b}. A new buyer offers to take ${num(order)} of them a year at the usual price, in lots of ${rb}: all of them or none. The set-up team can only be enlarged by a second team for ${inr(team)} a year. Overtime is not possible.\n\n(a) Prepare the statement of profit for the year as in the books, and again with activity rates on practical capacity.\n(b) What would the offer add to or take from the yearly profit?\n(c) The buyer would also take lots of ${longer}, if the price is ${inr(cut)} a unit lower. What would this bring or cost?\n(d) Advise the firm on the offer, and tell the sales head what to think of the ${g.b}.`,
      tables: [
        {
          head: ['This year', big(g.a), big(g.b)],
          rows: [['Units made and sold', num(ua), num(ub)], ['Selling price a unit', inr(pa), inr(pb)], ['Material, piece wages and power a unit', inr(va), inr(vb)]],
        },
      ],
    },
    conventions: ['No stocks are kept. The new buyer does not affect other sales, and the present set-up team and machine shop stay as they are.', 'The present sales and their lots stay as they are. The new buyer wants all units in lots of one size.'],
    checkpoints: [
      rupeeCheck('old', `Profit in the books on a ${g.bOne}`, oldB, 'All overhead ÷ machine hours worked gives the old rate for a unit.'),
      rupeeCheck('setup', 'Activity rate for one set-up', setup, 'Cost of the team ÷ the set-ups that it could do.'),
      rupeeCheck('newB', `Loss on a ${g.bOne} with activity rates`, -newB, `Take off one machine hour and one set-up shared by ${rb} units.`, (own) => machine + (own.setup ?? 0) / rb - cb),
      plainCheck('need', 'Set-ups that the offer needs', need, 'Units ÷ lot size.'),
      rupeeCheck('offer', `What the offer would ${pays ? 'add to' : 'take from'} the profit`, Math.abs(now), 'Contribution, less the cost that arises because the present team is not enough.'),
      rupeeCheck('counter', `What the offer in lots of ${longer} would ${counter > 0 ? 'add to' : 'take from'} the profit`, Math.abs(counter), 'The contribution falls with the price. Is a second team still needed?', (own) => Math.abs((pays ? 1 : -1) * (own.offer ?? 0) + (roomy ? team : 0) - order * cut)),
    ],
    answer: [
      {
        text: `**(a) The books**\nOverhead ${inr(machining)} + ${inr(setting)} = ${inr(machining + setting)}; ÷ ${num(ua + ub)} hours worked = ${inr(old)} a unit.`,
        tables: [
          statement('Profit in the books (₹)', [big(g.a), big(g.b), 'Total'], [
            ['Contribution a unit', ca, cb, null],
            ['Less: Overhead a unit', old, old, null],
            ['Profit a unit', oldA, oldB, null],
            ['**Profit of the year**', ua * oldA, ub * oldB, totalOld],
          ]),
        ],
      },
      {
        text: `**With activity rates**\nMachine hour: ${inr(machining)} ÷ ${num(hours)} = ${inr(machine)}. Set-up: ${inr(setting)} ÷ ${setups} = ${inr(setup)}. A set-up is shared by ${num(ra)} ${g.a} or by ${rb} ${g.b}.`,
        tables: [
          statement('Profit with activity rates (₹)', [big(g.a), big(g.b), 'Total'], [
            ['Contribution', ua * ca, ub * cb, ua * ca + ub * cb],
            ['Less: Machining', ua * machine, ub * machine, (ua + ub) * machine],
            [`Less: ${sa} and ${sb} set-ups`, sa * setup, sb * setup, (sa + sb) * setup],
            ['**Profit of the products**', allA, allB, allA + allB],
            [`Less: ${num(hours - ua - ub)} machine hours not used`, null, null, idleM],
            [`Less: ${free} set-ups not used`, null, null, idleS],
            ['**Profit of the year**', null, null, totalOld],
          ]),
        ],
      },
      { text: `One unit of the ${g.a} brings ${inr(newA)}, and one of the ${g.b} loses ${inr(-newB)}. The total is the same as in the books.` },
      {
        text: `**(b) The offer**\nMachine hours are free. Set-ups needed: ${num(order)} ÷ ${rb} = ${need}, against ${free} free ones, so a second team must be hired.\nContribution ${num(order)} × ${inr(cb)} = ${inr(order * cb)}, less ${inr(team)} for the team: ${pays ? `a gain of ${inr(now)}` : `a loss of ${inr(-now)}`} a year.\nThe books would have promised ${num(order)} × ${inr(oldB)} = ${inr(order * oldB)}. The activity rates would have shown a loss of ${inr(-order * newB)}. Neither says what changes.`,
      },
      {
        text: `**(c) Lots of ${longer}**\nSet-ups needed: ${num(order)} ÷ ${longer} = ${order / longer}. ${roomy ? `The present team has room for them, so no second team is needed.\n${num(order)} × (${inr(cb)} − ${inr(cut)}) = a gain of ${inr(counter)} a year.` : `Only ${free} are free, so the second team is still needed as a whole.\n${num(order)} × (${inr(cb)} − ${inr(cut)}) = ${inr(order * (cb - cut))}, less ${inr(team)} for the team: ${counter > 0 ? 'a gain' : 'a loss'} of ${inr(Math.abs(counter))} a year.`}`,
      },
      {
        text: [
          '**(d) Advice**',
          roomy
            ? `1. Agree on lots of ${longer} at the lower price. This brings ${inr(counter)} a year, ${inr(counter - now)} more than lots of ${rb} would. Giving up ${inr(cut)} a unit costs ${inr(order * cut)}, and it saves a team for ${inr(team)}.`
            : pays
              ? `1. Take the order in lots of ${rb} at the usual price. This brings ${inr(now)} a year. Lots of ${longer} would need the second team as well, so the lower price would give away ${inr(order * cut)} for nothing.`
              : `1. Refuse the order in both forms. In lots of ${rb} it would cost ${inr(-now)} a year. Lots of ${longer} need the second team as well, and at the lower price the loss is ${inr(-counter)}.`,
          !roomy
            ? `2. For lots of ${longer} the team has ${free} set-ups free and needs ${order / longer}. An order of up to ${num(free * longer)} units in such lots would need no second team, but this buyer takes all units or none.`
            : pays
            ? `2. If the buyer went back to lots of ${rb}, the order would still add ${inr(now)} this year. But the firm would then depend on this one buyer to keep a second team busy.`
            : `2. In lots of ${rb} the order must be refused at this price: it would cost ${inr(-now)} a year.`,
          `3. To the sales head: the ${g.b} look best only because the ${g.a} pay for their set-ups. This year they still earn ${inr(ub * cb)} towards costs that are fixed, so they should not be dropped. ${!roomy && pays ? 'A further team for them is worth its cost only as long as new orders cover it in full, as this one does.' : 'But their price or their lots must change before a further team is ever hired for them.'}`,
          `4. ${free} set-ups and ${num(hours - ua - ub)} machine hours stand empty today and cost ${inr(idleS + idleM)}. Work that fits into them${roomy ? ', like the larger lots,' : ''} is what the firm should look for.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Old rate of ${inr(old)} and profits of ${inr(oldA)} and ${inr(oldB)} a unit`),
      step(1, `Rates on practical capacity: ${inr(machine)} an hour and ${inr(setup)} a set-up`),
      step(1, `Activity statement with ${inr(newA)} profit and ${inr(-newB)} loss a unit`),
      step(1, `Unused capacity of ${inr(idleM)} and ${inr(idleS)} shown apart, and the same total of ${inr(totalOld)}`),
      step(1, `Offer: ${need} set-ups against ${free}, second team, ${pays ? 'gain' : 'loss'} of ${inr(Math.abs(now))}`),
      step(1, `Lots of ${longer}: ${roomy ? 'no second team' : 'the second team is still needed'}, ${counter > 0 ? 'gain' : 'loss'} of ${inr(Math.abs(counter))}`),
      step(0.5, 'Clear advice on the offer that follows from the figures'),
      step(0.5, !roomy && pays ? 'What the sales head should learn: small lots pay only if they cover a new team in full, and no dropping either' : 'What the sales head should learn: no more small lots at this price, yet no dropping either'),
    ],
    watch: [
      'The two statements must end in the same profit. If they do not, the unused capacity is missing.',
      'For the offer, do not use a profit a unit from either statement. Ask what changes.',
      'A second team comes as a whole, even if only a few more set-ups are needed.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const c = (r: number, k: number) => at(s, 0, r, k);
  const [ua, ub, ca, cb] = [c(0, 1), c(0, 2), c(1, 1) - c(2, 1), c(1, 2) - c(2, 2)];
  const [machining, hours] = [grab(s, /shop costs ₹ ([\d,]+)/), grab(s, /could run ([\d,]+) hours/)];
  const [setting, setups] = [grab(s, /team costs ₹ ([\d,]+)/), grab(s, /could do (\d+) set-ups/)];
  const [lot, order, team] = [grab(s, /in lots of (\d+): all/), grab(s, /to take ([\d,]+) of them/), grab(s, /second team for ₹ ([\d,]+)/)];
  const free = setups - ua / 1000 - ub / lot;
  const extra = (size: number) => (order / size > free ? team : 0);
  const now = order * cb - extra(lot);
  const counter = order * (cb - grab(s, /price is ₹ (\d+) a unit lower/)) - extra(grab(s, /take lots of (\d+)/));
  const perB = cb - machining / hours - setting / setups / lot;
  // Both statements end in the same profit: contribution less all fixed cost.
  const total = ua * ca + ub * cb - machining - setting;
  const advice = counter > Math.max(now, 0) ? '1. Agree on lots of 100' : now > 0 ? '1. Take the order in lots of 50' : '1. Refuse the order in both forms';
  return allText(s).includes(advice) && allText(s).includes(`${pay(now)} of ₹ ${Math.abs(now).toLocaleString('en-IN')}`) && JSON.stringify(s.answer).split(`**${total.toLocaleString('en-IN')}**`).length === 3
    && agrees(s, { old: cb - (machining + setting) / (ua + ub), setup: setting / setups, newB: -perB, need: order / lot, offer: Math.abs(now), counter: Math.abs(counter) });
}
const pay = (x: number) => (x > 0 ? 'a gain' : 'a loss');

export const planUnit = unitsFor('K21')(1, 'The product that looks best', 'Two statements of the same year, an offer that needs a second team, larger lots at a lower price, and advice', { build: patient(build, 4000), verify });
