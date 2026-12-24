/** N18.d2: late parcels of two carriers, as a whole and by area, what each parcel really costs, and who should carry what next year. */
import { toDecimals } from '@/engine/math/round';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { agrees, inr, num, step, unitsFor } from './kit';
import { at, drawUntil, grab, plainCheck, rupeeCheck, total } from './N17.kit';

const SENDERS = [
  { firm: 'Devyani Sarees', goods: 'saris', one: 'Swift', two: 'Steady', near: 'City', far: 'Villages', to: ['the city', 'the villages'], why: 'roads are poor and houses hard to find' },
  { firm: 'Paromita Teas', goods: 'tea', one: 'Arrow', two: 'Bridge', near: 'Plains', far: 'Hills', to: ['the plains', 'the hills'], why: 'the roads are steep and often closed' },
  { firm: 'Renuka Seeds', goods: 'seeds', one: 'Comet', two: 'Anchor', near: 'Mainland', far: 'Islands', to: ['the mainland', 'the islands'], why: 'boats leave only when the sea is calm' },
  { firm: 'Geetanjali Books', goods: 'books', one: 'Lark', two: 'Heron', near: 'Offices', far: 'Homes', to: ['offices', 'homes'], why: 'often nobody is there to open' },
] as const;

function build(rng: Rng): DeskSheet | null {
  const k = rng.pick(SENDERS);
  const names = rng.bool() ? ([k.one, k.two] as const) : ([k.two, k.one] as const);
  // The first carrier is more often in time in each area, but gets most of the hard parcels.
  const rate = [[rng.int(2, 6), rng.int(14, 26)], [0, 0]] as [[number, number], [number, number]];
  rate[1] = [rate[0][0] + rng.int(1, 4), rate[0][1] + rng.int(3, 8)];
  const sent = [[rng.step(100, 300, 50), rng.step(500, 900, 50)], [rng.step(500, 900, 50), rng.step(100, 300, 50)]] as const;
  const late = ([0, 1] as const).map((c) => [(sent[c][0] * rate[c][0]) / 100, (sent[c][1] * rate[c][1]) / 100] as const) as [readonly [number, number], readonly [number, number]];
  const all = ([0, 1] as const).map((c) => (100 * (late[c][0] + late[c][1])) / (sent[c][0] + sent[c][1])) as [number, number];
  if (!late.flat().every(Number.isInteger) || all[0] < all[1] + 1.5) return null;
  const harm = rng.step(60, 240, 20);
  const fee = [0, rng.step(30, 60, 1)] as [number, number];
  fee[0] = fee[1] + rng.int(1, 9);
  const cost = ([0, 1] as const).map((c) => ([0, 1] as const).map((a) => fee[c] + (rate[c][a] * harm) / 100)) as [[number, number], [number, number]];
  const next = [rng.step(500, 1500, 100), rng.step(500, 1500, 100)] as const;
  const bill = ([0, 1] as const).map((c) => next[0] * cost[c][0] + next[1] * cost[c][1]) as [number, number];
  const who = ([0, 1] as const).map((a) => (cost[0][a] < cost[1][a] ? 0 : 1)) as [0 | 1, 0 | 1];
  if ([0, 1].some((a) => Math.abs(cost[0][a as 0] - cost[1][a as 0]) < 0.8)) return null;
  const best = next[0] * cost[who[0]][0] + next[1] * cost[who[1]][1];
  if (![...bill, best].every(Number.isInteger)) return null;
  const split = who[0] !== who[1];
  // Yearly cost in the hard area with the learner's own share of late parcels.
  const farCost = (c: 0 | 1, o: Readonly<Record<string, number>>) => next[1] * (fee[c] + ((o[c === 0 ? 'pf' : 'qf'] ?? 0) * harm) / 100);
  // Three kinds of advice should come up about equally often.
  if (!split && who[0] === 0 && rng.bool(0.4)) return null;
  const [P, Q] = names;
  const areas = [k.near, k.far] as const;
  const rows = ([0, 1] as const).map((a) => [at(areas, a), num(sent[0][a]), num(late[0][a]), num(sent[1][a]), num(late[1][a])]);
  const easyShare = ([0, 1] as const).map((c) => (100 * sent[c][1]) / (sent[c][0] + sent[c][1])) as [number, number];
  return {
    prompt: {
      text: `${k.firm} sends ${k.goods} by two carriers, ${P} and ${Q}. The table shows the parcels of last year. Parcels to ${k.to[1]} are the harder part, as ${k.why}.\n\nThe manager looks at the dashboard and says: “${P} is late with ${toDecimals(all[0], 1)}% of its parcels, ${Q} only with ${toDecimals(all[1], 1)}%. So we give everything to ${Q}.”\n\n- ${P} takes ${inr(fee[0])} for a parcel, ${Q} takes ${inr(fee[1])}, wherever it goes.\n- Each late parcel costs the firm ${inr(harm)} in calls and discounts.\n- Next year, ${num(next[0])} parcels go to ${k.to[0]} and ${num(next[1])} to ${k.to[1]}.\n\nEach carrier can take all parcels, or only those of one area. No other carrier is at hand.\n\n(a) Find the share of late parcels of each carrier in each area. What do you notice?\n(b) Explain how the figures of the dashboard and those of (a) can both be right.\n(c) Find the cost of one parcel for each carrier and area, with the expected cost of delay. Assume that the shares of last year hold.\n(d) What would next year cost with ${P} alone, with ${Q} alone, and with the best choice for each area?\n(e) Advise the manager. Name one thing that should be checked first.`,
      tables: [{ head: ['Area', `${P}: sent`, `${P}: late`, `${Q}: sent`, `${Q}: late`], rows }],
    },
    conventions: ['Shares of single areas are whole per cent. Costs of a parcel: two decimal places. Yearly costs are whole rupees.'],
    checkpoints: [
      plainCheck('pf', `${P}: late parcels in per cent, ${k.to[1]}`, rate[0][1], 'Late ÷ sent, in this area only.'),
      plainCheck('qf', `${Q}: late parcels in per cent, ${k.to[1]}`, rate[1][1], 'Late ÷ sent, in this area only.'),
      rupeeCheck('p', `Next year with ${P} alone`, bill[0], 'Parcels × (charge + share of late ones × cost of a delay), for both areas.', (o) => next[0] * cost[0][0] + farCost(0, o)),
      rupeeCheck('q', `Next year with ${Q} alone`, bill[1], 'The same with the figures of the other carrier.', (o) => next[0] * cost[1][0] + farCost(1, o)),
      rupeeCheck('best', 'Next year with the best choice for each area', best, 'Take the cheaper carrier for each area by itself.', (o) => next[0] * cost[who[0]][0] + farCost(who[1], o)),
    ],
    answer: [
      {
        text: '**(a) Late parcels by area**',
        tables: [{ head: ['Area', P, Q], rows: ([0, 1] as const).map((a) => [at(areas, a), `${num(late[0][a])} ÷ ${num(sent[0][a])} = **${rate[0][a]}%**`, `${num(late[1][a])} ÷ ${num(sent[1][a])} = **${rate[1][a]}%**`]) }],
      },
      { text: `${P} is late less often in **both** areas, although it looks worse as a whole.` },
      { text: `**(b) Both are right**\nOn the whole, ${P} has ${num(total(late[0]))} late parcels of ${num(total(sent[0]))}, and ${Q} has ${num(total(late[1]))} of ${num(total(sent[1]))}. But ${toDecimals(easyShare[0], 0)}% of the parcels of ${P} go to ${k.to[1]}, the hard area, and only ${toDecimals(easyShare[1], 0)}% of those of ${Q}. The dashboard mixes the skill of the carrier with the difficulty of its parcels. The two total figures do not compare like with like.` },
      {
        text: '**(c) Cost of one parcel**',
        tables: [{ head: ['Area', P, Q], rows: ([0, 1] as const).map((a) => [at(areas, a), ...([0, 1] as const).map((c) => `${fee[c]} + ${rate[c][a]}% × ${harm} = ₹ ${toDecimals(cost[c][a], 2)}`)]) }],
      },
      {
        text: `**(d) Next year**\nFor each area, the cheaper one is: ${k.near} – ${at(names, who[0])}, ${k.far} – ${at(names, who[1])}.`,
        tables: [{ head: ['₹', `${P} alone`, `${Q} alone`, 'Best for each area'], rows: [[`${k.near}: ${num(next[0])} parcels`, ...[cost[0][0], cost[1][0], cost[who[0]][0]].map((c) => num(Math.round(next[0] * c)))], [`${k.far}: ${num(next[1])} parcels`, ...[cost[0][1], cost[1][1], cost[who[1]][1]].map((c) => num(Math.round(next[1] * c)))], ['**Total**', `**${num(bill[0])}**`, `**${num(bill[1])}**`, `**${num(best)}**`]] }],
      },
      {
        text: `**(e) Advice**\n${split
          ? `**Share the parcels by area:** ${at(names, who[0])} for ${k.to[0]}, ${at(names, who[1])} for ${k.to[1]}. This costs ${inr(bill[1] - best)} less than the plan of the manager${bill[0] < bill[1] ? `, and ${inr(bill[0] - best)} less than ${P} alone` : ''}.`
          : who[0] === 0
            ? `**Give all parcels to ${P}.** It costs ${inr(bill[1] - bill[0])} less than ${Q}, although its charge is higher. The plan of the manager would be the dearer one.`
            : `**Give all parcels to ${Q}.** The manager is right about the choice, but for a wrong reason. ${Q} is not better at being in time. It is cheaper by so much that its additional delays do not matter: ${inr(bill[0] - bill[1])} a year in all.`} ${who[0] === 1 && who[1] === 1 ? 'If the cost of a delay is really higher, for example because customers are lost, the answer may change.' : `The gain rests on the higher punctuality of ${P}.`}\nThe firm should first check whether both carriers got the same kind of parcels **within** each area, for example the same weights and the same months. If ${P} had the easier ones there, its lead would shrink. The dashboard should show late parcels by area from now on.`,
      },
    ],
    guide: [
      step(1, `Four shares, with ${P} ahead in both areas`),
      step(1, 'The different mix of parcels as the reason'),
      step(1, 'Four costs of a parcel, with charge and expected delay'),
      step(1, `Yearly cost with one carrier: ${inr(bill[0])} and ${inr(bill[1])}`),
      step(1, `Best choice for each area: ${inr(best)}`),
      step(1, `Advice: ${split ? 'share by area' : `all to ${at(names, who[0])}`}, against the plan or the reason of the manager`),
      step(1, 'What else may differ within an area, and a better dashboard'),
    ],
    watch: [
      'A total rate compares two carriers only if their parcels are alike.',
      'The more punctual carrier need not be the cheaper one.',
      'Decide for each area by itself. Nothing in the case forces you to use one carrier for all.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const x = (s.prompt.tables?.[0]?.rows ?? []).map((r) => r.slice(1).map((c) => Number(c.replace(/,/g, '')))) as [[number, number, number, number], [number, number, number, number]];
  const [f1, f2, harm] = [grab(s, /takes ₹ ([\d,]+) for a parcel/), grab(s, /parcel, \w+ takes ₹ ([\d,]+)/), grab(s, /late parcel costs the firm ₹ ([\d,]+)/)];
  const next = [grab(s, /Next year, ([\d,]+) parcels/), grab(s, /parcels go to .+ and ([\d,]+) to/)];
  // Yearly cost of each carrier in each area.
  const c = x.map((r, a) => [at(next, a) * (f1 + (harm * r[1]) / r[0]), at(next, a) * (f2 + (harm * r[3]) / r[2])]) as [[number, number], [number, number]];
  const round = (n: number) => Math.round(n * 1e6) / 1e6;
  return agrees(s, { pf: (100 * x[1][1]) / x[1][0], qf: (100 * x[1][3]) / x[1][2], p: round(c[0][0] + c[1][0]), q: round(c[0][1] + c[1][1]), best: round(Math.min(...c[0]) + Math.min(...c[1])) });
}
export const carriersUnit = unitsFor('N18')(2, 'Better in each area, worse as a whole', 'Late parcels of two carriers by area, the mix behind a total rate, the full cost of a parcel, and who should carry what', { build: drawUntil(build, 20000), verify });
