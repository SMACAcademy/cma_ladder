/** K27.d1, a whole question: three materials, a gang of three grades with idle time, and the judgement on both changes. */
import { costVariances, revisedStandard } from '@/engine/costing/variances';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { AMOUNT_ONLY, add, agrees, apart, at, eitherWay, grab, inr, num, pickFirm, pickMonth, plainCheck, rate, rupeeCheck, statement, step, tag, towards, unitsFor, way } from './K27.kit';

const unitOf = unitsFor('K27');

const GOODS = [
  { goods: 'detergent powder', materials: ['Washing agent', 'Soda ash', 'Binder'], risk: 'clothes may not come clean', test: 'a washing test' },
  { goods: 'poultry feed', materials: ['Soya meal', 'Maize', 'Fish meal'], risk: 'birds may grow more slowly', test: 'a feeding trial' },
  { goods: 'floor paint', materials: ['Resin', 'Chalk', 'Pigment'], risk: 'the paint may wear off early', test: 'a wear test' },
  { goods: 'biscuit dough', materials: ['Butter', 'Vegetable fat', 'Sugar'], risk: 'the biscuits may lose their taste', test: 'a tasting' },
] as const;
const STOPS = [
  { why: 'the mixer was under repair', who: 'the maintenance manager', act: 'a plan of regular checks for the mixer' },
  { why: 'the packing bags came late', who: 'the stores manager', act: 'a higher re-order level for bags' },
  { why: 'the power failed', who: 'the plant engineer, for the lack of a standby supply', act: 'the price of a generator against these losses' },
] as const;
const GRADES = ['Skilled', 'Semi-skilled', 'Helpers'] as const;

function build(rng: Rng): DeskSheet | null {
  const g = rng.pick(GOODS);
  const stop = rng.pick(STOPS);
  const loss = rng.pick([10, 20]);
  const need = rng.step(3000, 8000, 500);
  const output = (need * (100 - loss)) / 100;
  const paces = [40, 45, 50, 60, 75, 80, 90, 100, 120].filter((x) => output % x === 0 && output / x >= 30 && output / x <= 90);
  if (paces.length === 0) return null;
  const pace = rng.pick(paces);
  const hours = output / pace;
  // Materials: the first ran short, and the second took its place.
  const shares = rng.pick([[50, 30, 20], [60, 30, 10], [40, 40, 20], [50, 40, 10]] as const);
  const prices = [rng.step(60, 100, 5), rng.step(20, 45, 5), rng.step(30, 80, 5)] as const;
  const total = need + rng.pick([-60, -40, 40, 60, 80, 100, 120, 150, 200]);
  const moved = rng.step(60, 240, 20);
  const spare = eitherWay(rng, [10, 20, 30]);
  const usual = shares.map((x) => Math.round((total * x) / 100));
  const used = [usual[0]! - moved, usual[1]! + moved - spare, usual[2]! + spare];
  const paid = [prices[0] + eitherWay(rng, [1, 2, 3]), prices[1] + eitherWay(rng, [1, 2]), prices[2]];
  const m = costVariances(shares.map((x, i) => ({ standard: (need * x) / 100, standardPrice: prices[i]!, actual: used[i]!, actualPrice: paid[i]! })));
  const revised = revisedStandard(shares.map((x, i) => ({ standard: (need * x) / 100, standardPrice: prices[i]!, actual: used[i]!, actualPrice: paid[i]! }))).map(Math.round);
  const avg = add(shares.map((x, i) => (x * prices[i]!) / 100));
  // Labour: a skilled worker and a helper change places, one way or the other.
  const [planned, wages] = [[rng.int(3, 6), rng.int(2, 5), rng.int(3, 5)], [rng.step(100, 150, 10), rng.step(80, 95, 5), rng.step(50, 70, 5)]] as const;
  const swap = eitherWay(rng, [1, 2]);
  const sent = [planned[0]! - swap, planned[1]!, planned[2]! + swap];
  const got = [wages[0]! + eitherWay(rng, [2, 3, 4, 5]), wages[1]!, wages[2]!];
  const [worked, idle] = [hours + eitherWay(rng, [1, 2, 3, 4]), rng.int(2, 5)];
  const clock = worked + idle;
  const l = costVariances(planned.map((n, i) => ({ standard: n * hours, standardPrice: wages[i]!, actual: sent[i]! * clock, actualPrice: got[i]!, idle: sent[i]! * idle })));
  const [gang, crew] = [add(planned.map((n, i) => n * wages[i]!)), add(sent.map((n, i) => n * wages[i]!))];
  const both = l.mix + l.yield;
  if (!apart(m.price, m.mix, m.yield, m.usage, m.cost, l.price, l.idle, l.mix, l.yield, both, l.cost)) return null;
  const [dear, cheap] = [g.materials[0].toLowerCase(), g.materials[1].toLowerCase()];
  const moreSkilled = swap < 0;

  return {
    prompt: {
      text: `${pickFirm(rng)} makes ${g.goods}. Of all the input, ${loss}% is normally lost, and the standard gang turns out ${num(pace)} kg of ${g.goods} in an hour. In ${pickMonth(rng)} the output was ${num(output)} kg. As ${dear} ran short, the production manager put in more ${cheap}, and also changed the gang. The gang was paid for ${clock} hours. For ${idle} of them ${stop.why}, and no work was possible.\n\n(a) Work out the price, mix and yield variances of material.\n(b) Work out the rate, idle time, mix (gang composition) and yield variances of labour.\n(c) Did the two changes of the production manager pay? Who should explain each group of variances, and what should be done next?`,
      tables: [
        { caption: 'Material', head: ['Material', 'Standard share of input', 'Standard price a kg', 'Used (kg)', 'Price paid a kg'], rows: g.materials.map((x, i) => [x, `${shares[i]}%`, inr(prices[i]!), num(used[i]!), inr(paid[i]!)]) },
        { caption: 'Labour', head: ['Grade', 'Standard gang', 'Standard rate an hour', 'Gang sent', 'Rate paid an hour'], rows: GRADES.map((x, i) => [x, String(planned[i]), inr(wages[i]!), String(sent[i]), inr(got[i]!)]) },
      ],
    },
    conventions: ['Material that was bought was used at once.', 'Show idle time apart, at the standard rates of the gang sent, and work labour mix and yield on the hours worked.', AMOUNT_ONLY],
    checkpoints: [
      plainCheck('need', 'Standard input for the output, in kg', need, 'Output ÷ (100% − normal loss).'),
      rupeeCheck('mix', towards('Material mix variance', m.mix), Math.abs(m.mix), 'Total input in the standard mix, less the kilograms used, each at its standard price.'),
      rupeeCheck('yield', towards('Material yield variance', m.yield), Math.abs(m.yield), 'Standard input less total input, at the cost of a kg of the standard mix.', (own) => Math.abs((own.need ?? 0) - total) * avg),
      rupeeCheck('idle', towards('Idle time variance', l.idle), Math.abs(l.idle), 'Lost hours × the standard cost of an hour of the gang sent.'),
      rupeeCheck('gang', towards('Labour mix and yield variances together', both), Math.abs(both), 'Standard gang hours at the cost of the standard gang, against the hours worked at the standard cost of the gang sent.'),
      rupeeCheck('labour', towards('Labour cost variance', l.cost), Math.abs(l.cost), 'Rate, idle time, mix and yield together.', (own) => Math.abs(l.price + Math.sign(l.idle) * (own.idle ?? 0) + Math.sign(both) * (own.gang ?? 0))),
    ],
    answer: [
      {
        text: `**(a) Material**\nStandard input: ${num(output)} ÷ ${100 - loss}% = ${num(need)} kg. Total used: ${num(total)} kg. A kg of the standard mix costs ${rate(avg)}.\nYield: (${num(need)} − ${num(total)}) × ${rate(avg)} = ${way(m.yield)}.`,
        tables: [
          statement('Price and mix, material by material', ['Total input in standard mix (kg)', 'Used (kg)', 'Price (₹)', 'Mix (₹)'], [
            ...g.materials.map((x, i) => [x, num(revised[i]!), num(used[i]!), tag(used[i]! * (prices[i]! - paid[i]!)), tag((revised[i]! - used[i]!) * prices[i]!)] as const),
            ['**Total**', num(total), num(total), tag(m.price), tag(m.mix)],
          ]),
        ],
      },
      {
        text: `**(b) Labour**\nStandard hours of the gang: ${num(output)} ÷ ${num(pace)} = ${hours}. Hours worked: ${clock} − ${idle} = ${worked}. An hour of the standard gang costs ${inr(gang)}, and an hour of the gang sent ${inr(crew)}, both at standard rates.`,
        tables: [
          statement('Labour variances', ['Working', '₹'], [
            ['Rate', `${sent[0]} skilled × ${clock} hours × ${inr(Math.abs(wages[0]! - got[0]!))}`, tag(l.price)],
            ['Idle time', `${idle} × ${inr(crew)}`, tag(l.idle)],
            ['Mix', `${worked} × (${inr(gang)} − ${inr(crew)})`, tag(l.mix)],
            ['Yield', `(${hours} − ${worked}) × ${inr(gang)}`, tag(l.yield)],
            ['**Labour cost variance**', `${num(hours * gang)} − ${num(hours * gang - l.cost)}`, tag(l.cost)],
          ]),
        ],
      },
      {
        text: [
          '**(c) Judgement and next steps**',
          `- **Material.** Mix and yield together give ${way(m.usage)}, so more ${cheap} ${m.usage > 0 ? 'saved money' : 'cost more than it saved'} this month. No variance shows quality: ${g.risk}. ${m.usage > 0 ? `Run ${g.test} before the new mix becomes the standard.` : `Go back to the standard mix as soon as ${dear} can be had.`}`,
          `- **Gang.** With ${moreSkilled ? 'more' : 'fewer'} skilled workers, mix and yield together give ${way(both)}. ${both > 0 ? 'The gang that was sent was the cheaper one for this output, so try it again.' : 'The gang that was sent was the dearer one for this output, so go back to the standard gang.'}`,
          `- **Who explains.** The production manager explains mix and yield of both, as both changes were made there. The buyer explains the material price variance of ${way(m.price)}, and whoever agreed the pay of skilled workers the rate variance of ${way(l.price)}.`,
          `- **Idle time.** ${way(l.idle)}, because ${stop.why}. The gang cannot answer for it. Ask ${stop.who}, and look at ${stop.act}.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(0.5, `Standard input of ${num(need)} kg, and the total input in the standard mix`),
      step(0.5, `Material price variance: ${way(m.price)}`),
      step(0.5, `Material mix variance: ${way(m.mix)}`),
      step(0.5, `Material yield variance: ${way(m.yield)}`),
      step(0.5, `Labour rate variance on the hours paid: ${way(l.price)}`),
      step(0.5, `Idle time variance: ${way(l.idle)}`),
      step(0.5, `Labour mix variance on the hours worked: ${way(l.mix)}`),
      step(0.5, `Labour yield variance: ${way(l.yield)}`),
      step(0.5, 'Proof that the labour variances add up to the labour cost variance'),
      step(0.5, 'The change of material judged on mix and yield together'),
      step(0.5, 'The quality of the product named as a point that no cost variance shows'),
      step(0.5, 'The change of gang judged on its mix and yield together'),
      step(0.5, 'The right person named for each group, with idle time kept away from the gang'),
      step(0.5, 'A next step for the mix, the gang or the lost hours'),
    ],
    watch: [
      'Add the normal loss back to the output before you compare kilograms.',
      'Three sets of hours stand side by side: standard, worked and paid. Write them down first.',
      'In part (c), judge each change on two variances, never on the mix alone.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const need = (100 * grab(s, /output was ([\d,]+) kg/)) / (100 - grab(s, /input, (\d+)% is/));
  const hours = grab(s, /output was ([\d,]+) kg/) / grab(s, /turns out ([\d,]+) kg/);
  const [clock, idle] = [grab(s, /paid for (\d+) hours/), grab(s, /For (\d+) of them/)];
  const col = (t: number, c: number) => [0, 1, 2].map((r) => at(s, t, r, c));
  const [share, sp, used] = [col(0, 1), col(0, 2), col(0, 3)];
  const total = add(used);
  const avg = add(share.map((x, i) => (x * sp[i]!) / 100));
  const [plan, std, sent, got] = [col(1, 1), col(1, 2), col(1, 3), col(1, 4)];
  const crew = add(sent.map((n, i) => n * std[i]!));
  const allowed = hours * add(plan.map((n, i) => n * std[i]!));
  return agrees(s, {
    need,
    mix: Math.abs(total * avg - add(used.map((x, i) => x * sp[i]!))),
    yield: Math.abs(need - total) * avg,
    idle: idle * crew,
    gang: Math.abs(allowed - (clock - idle) * crew),
    labour: Math.abs(allowed - clock * add(sent.map((n, i) => n * got[i]!))),
  });
}

export const mixUnit = unitOf(1, 'A new mix and a new gang', 'Variances of three materials and three grades with idle time, and whether two changes paid', { build, verify });
