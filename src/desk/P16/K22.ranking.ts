/** K22.d2: five customers ranked after the cost to serve, and two weak ones served by the same visitor: leave, phone, or go on. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { add, agrees, allText, grab, inr, num, nums, patient, pickFirm, rupeeCheck, statement, step, unitsFor } from './K21.kit';

const NAMES = [['Akash Stores', 'Basant Mart', 'Chitra Shops', 'Deepak Traders', 'Ekta Homes'], ['Amrit Cafes', 'Bhoomi Foods', 'Chaya Hotels', 'Devi Sweets', 'Eshan Caterers'], ['Anand Schools', 'Bodhi Books', 'Charu Papers', 'Disha Classes', 'Eklavya Stationers']] as const;

function build(rng: Rng): DeskSheet | null {
  const names = rng.pick(NAMES);
  const each = rng.pick([200, 240, 250]);
  const [pay, travel] = [rng.step(240_000, 360_000, 20_000), rng.step(200, 500, 50)];
  const perVisit = pay / each;
  const order = rng.step(200, 600, 50);
  const visitors = 3;
  // The two weak customers together take up a little more than one visitor.
  const [vd, over] = [rng.step(90, 150, 10), rng.step(20, 70, 10)];
  const visits = [0, 0, 0, vd, each + over - vd];
  const both = each + over;
  const left = visitors * each - both;
  visits[0] = rng.step(100, left - 160, 10);
  visits[1] = rng.step(60, left - visits[0]! - 60, 10);
  visits[2] = left - visits[0]! - visits[1]!;
  const orders = [rng.step(100, 300, 20), rng.step(100, 300, 20), rng.step(60, 200, 20), rng.step(150, 400, 25), rng.step(150, 400, 25)];
  const serve = visits.map((v, i) => v * (perVisit + travel) + orders[i]! * order);
  const profit = [rng.step(180, 420, 10), rng.step(90, 260, 10), rng.step(20, 80, 5), -rng.step(10, 70, 5), -rng.step(30, 130, 5)].map((x) => x * 1000);
  const margin = serve.map((s, i) => s + profit[i]!);
  if (!Number.isInteger(perVisit) || visits.some((v) => v < 60) || visits[4]! >= each - 20 || margin.some((m) => m < 40_000) || new Set(profit).size < 5) return null;
  const sorted = profit.every((p, i) => i === 0 || p < profit[i - 1]!);
  if (!sorted) return null;
  const total = add(profit);
  const peak = profit[0]! + profit[1]! + profit[2]!;
  const phone = travel + rng.step(100, 400, 50);
  // Contribution of a weak customer once orders are paid.
  const net = (i: number) => margin[i]! - orders[i]! * order;
  type Way = 'visit' | 'phone' | 'leave';
  const change = (d: Way, e: Way) => {
    const one = (i: number, w: Way) => (w === 'visit' ? 0 : w === 'phone' ? visits[i]! * (travel - phone) : visits[i]! * travel - net(i));
    return one(3, d) + one(4, e) + (d !== 'visit' && e !== 'visit' ? pay : 0);
  };
  const ways: Way[] = ['visit', 'phone', 'leave'];
  const all = ways.flatMap((d) => ways.map((e) => ({ d, e, x: change(d, e) })));
  const [go, call, one] = [change('leave', 'leave'), change('phone', 'phone'), change('visit', 'leave')];
  if (all.some((a) => !(a.d === 'phone' && a.e === 'phone') && a.x > call - 10_000) || call < 20_000 || Math.abs(go) < 10_000 || one > -10_000) return null;
  const rank = rng.shuffle([0, 1, 2, 3, 4]);
  const firm = pickFirm(rng);
  const [D, E] = [names[3], names[4]];
  return {
    prompt: {
      text: `${firm} sells to five customers. ${visitors} visitors call on them. Each visitor is paid ${inr(pay)} a year and can make ${each} visits, and all of them are fully booked. A visit also costs ${inr(travel)} for travel. To handle an order costs ${inr(order)}, paid to an outside office for each order. One year is shown in the table.\n\nThe sales head wants to give up every customer who brings a loss. A visitor who is no longer needed would move to a vacant post, so that this pay is saved.\n\n(a) Work out the profit from each customer, with visits at their full cost. Rank the customers, and find the highest point of the added-up profits.\n(b) What would happen to the yearly profit if ${E} alone left, and if both ${D} and ${E} left?\n(c) Both of them would also accept calls in place of visits. A call costs ${inr(phone)}, paid to a call service, and orders would stay the same. Advise the firm on the two customers.`,
      tables: [{ head: ['Customer', 'Contribution before serving', 'Visits', 'Orders'], rows: rank.map((i) => [names[i]!, inr(margin[i]!), num(visits[i]!), num(orders[i]!)]) }],
    },
    conventions: ['Each customer is served in one way for the whole year. Visits that become free have no other use. A post is given up only as a whole. The other three customers want visits and stay as they are.'],
    checkpoints: [
      rupeeCheck('worst', `Loss from ${E}`, -profit[4]!, 'A visit costs a share of the pay and the travel. Then add the orders.'),
      rupeeCheck('peak', 'Highest point of the added-up profits', peak, 'Add up from the best customer on, as long as the next one brings a profit.'),
      rupeeCheck('total', 'Profit from all five customers', total, 'Go on adding, with the losses.', (own) => (own.peak ?? 0) + profit[3]! - (own.worst ?? 0)),
      rupeeCheck('one', `What the firm loses if ${E} alone leaves`, -one, 'Which cost ends? Are enough visits free for a post?'),
      rupeeCheck('two', `What the profit ${go > 0 ? 'gains' : 'loses'} if both leave`, Math.abs(go), 'Now a whole visitor is free.', (own) => Math.abs(pay + visits[3]! * travel - net(3) - (own.one ?? 0))),
      rupeeCheck('call', 'What the profit gains if both are served by phone', call, 'The pay of one visitor, less what calls cost more than travel.'),
    ],
    answer: [
      {
        text: `**(a) Profit from each customer**\nA visit costs ${inr(pay)} ÷ ${each} + ${inr(travel)} = ${inr(perVisit + travel)}.`,
        tables: [
          statement('Customers from best to worst (₹)', ['Contribution', 'Visits', 'Orders', 'Profit', 'Added up'], names.map((x, i) => [x, margin[i]!, -visits[i]! * (perVisit + travel), -orders[i]! * order, profit[i]!, add(profit.slice(0, i + 1))])),
        ],
      },
      { text: `The highest point is ${inr(peak)}, after ${names[2]}. The total is ${inr(total)}. ${D} takes ${inr(-profit[3]!)} away, and ${E} ${inr(-profit[4]!)}.` },
      {
        text: `**(b) If customers leave**\n${E} alone: the firm loses the contribution after orders of ${inr(net(4))} and saves travel of ${num(visits[4]!)} × ${inr(travel)} = ${inr(visits[4]! * travel)}. ${num(visits[4]!)} free visits are no whole post. The profit falls by ${inr(-one)}.\nBoth: ${num(visits[3]!)} + ${num(visits[4]!)} = ${both} visits. A visitor makes ${each}, so one post is free.\nSaved: pay ${inr(pay)} and travel ${inr(both * travel)}. Lost: ${inr(net(3))} + ${inr(net(4))} = ${inr(net(3) + net(4))}. The profit ${go > 0 ? 'rises' : 'falls'} by ${inr(Math.abs(go))}.`,
      },
      {
        text: [
          '**(c) Advice**',
          `1. **Serve both by phone.** One visitor is free, which saves ${inr(pay)}. Calls cost ${inr(phone)} − ${inr(travel)} = ${inr(phone - travel)} more than travel, or ${inr(both * (phone - travel))} for ${both} calls. The profit rises by ${inr(call)}, and both customers stay.`,
          `2. **Do it for both or for neither.** If only one of them changed to calls, no post would be free, and each call would cost ${inr(phone - travel)} more than the travel.`,
          `3. **To the sales head:** the two losses add up to ${inr(-profit[3]! - profit[4]!)}, but they hold the pay for ${both} visits, and only the pay for ${each} would end. ${go > 0 ? `Giving up both would bring ${inr(go)}, which is ${inr(call - go)} less than the calls.` : `Giving up both would cost the firm ${inr(-go)} a year.`}`,
          '4. The firm should ask the two customers after some months whether they are content with the calls. If their orders fall, the advice has to be looked at again.',
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Full cost of a visit: ${inr(perVisit + travel)}`),
      step(1, `Profit from each of the five customers, in order`),
      step(1, `Highest point ${inr(peak)} and total ${inr(total)}`),
      step(1, `${E} alone leaves: no post is free, ${inr(-one)} less profit`),
      step(1, `Both leave: one post is free, ${inr(Math.abs(go))} ${go > 0 ? 'more' : 'less'} profit`),
      step(1, `Both by phone: ${inr(call)} more profit`),
      step(1, 'Advice: phone for both, never for one alone, with a word to the sales head'),
    ],
    watch: [
      'The full rate of a visit is right for the ranking and wrong for the question who should leave.',
      'Look at the two weak customers alone and together.',
      'Travel ends with the visits. Do not forget it when calls take their place.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [pay, each] = [grab(s, /is paid ₹ ([\d,]+) a year/), grab(s, /can make (\d+) visits/)];
  const [travel, order, phone] = [grab(s, /also costs ₹ (\d+) for travel/), grab(s, /an order costs ₹ (\d+),/), grab(s, /A call costs ₹ (\d+),/)];
  const rows = s.prompt.tables![0]!.rows.map((_, r) => { const [m = NaN, v = NaN, o = NaN] = [1, 2, 3].map((c) => nums(s, 0, r, c)[0]!); return { v, net: m - o * order, p: m - o * order - v * (pay / each + travel) }; }).sort((a, b) => b.p - a.p);
  const [d, e] = [rows[3]!, rows[4]!];
  // Profit of the firm for each of the nine ways to serve the two weak customers.
  const firm = (ways: readonly [string, string]) => {
    let [money, visits] = [0, rows.slice(0, 3).reduce((t, x) => t + x.v, 0)];
    [d, e].forEach((x, i) => {
      if (ways[i] !== 'leave') money += x.net;
      if (ways[i] === 'visit') { visits += x.v; money -= x.v * travel; }
      if (ways[i] === 'phone') money -= x.v * phone;
    });
    return money - Math.ceil(visits / each) * pay;
  };
  const kinds = ['visit', 'phone', 'leave'];
  const all = kinds.flatMap((a) => kinds.map((b) => ({ key: `${a} ${b}`, x: firm([a, b]) }))).sort((a, b) => b.x - a.x);
  const now = firm(['visit', 'visit']);
  const peak = rows.filter((x) => x.p > 0).reduce((t, x) => t + x.p, 0);
  return all[0]!.key === 'phone phone' && all[0]!.x > all[1]!.x && allText(s).includes('**Serve both by phone.**')
    && agrees(s, { worst: -e.p, peak, total: rows.reduce((t, x) => t + x.p, 0), one: now - firm(['visit', 'leave']), two: Math.abs(firm(['leave', 'leave']) - now), call: all[0]!.x - now });
}

export const rankingUnit = unitsFor('K22')(2, 'Should the weak customers go?', 'Five customers ranked after the cost to serve, what a farewell really changes, and a better way to serve two of them', { build: patient(build, 6000), verify });
