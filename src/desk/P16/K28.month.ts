/** K28.d1, a whole question: material and labour of a month split into planning and operating parts, and what to say to whom. */
import { planningOperating } from '@/engine/strategic/planningOperating';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { AMOUNT_ONLY, agrees, apart, eitherWay, grab, inr, num, nums, pickFirm, pickMonth, rupeeCheck, statement, step, tag, towards, unitsFor, way } from './K27.kit';

const unitOf = unitsFor('K28');

const GOODS = [
  { goods: 'garden benches', one: 'bench', material: 'timber', more: 'a new safety rule asks for wider legs', less: 'a new design does without the lower bar', rule: 'the safety rule', change: 'the new design' },
  { goods: 'market stalls', one: 'stall', material: 'steel tube', more: 'the city now asks for a stronger frame', less: 'the frame was redesigned and is lighter', rule: 'the demand of the city', change: 'the new frame' },
  { goods: 'water tanks', one: 'tank', material: 'plastic', more: 'a new health rule asks for a thicker wall', less: 'the lid was redesigned and is thinner', rule: 'the health rule', change: 'the new lid' },
  { goods: 'shop signs', one: 'sign', material: 'sheet metal', more: 'the city now asks for a stronger back plate', less: 'the new design has a smaller border', rule: 'the demand of the city', change: 'the new design' },
] as const;

function build(rng: Rng): DeskSheet | null {
  const g = rng.pick(GOODS);
  const made = rng.step(400, 1500, 50);
  const [kg, hours] = [rng.int(8, 20), rng.int(3, 7)];
  const fairKg = kg + eitherWay(rng, [1, 2]);
  const [price, wage] = [rng.step(50, 120, 5), rng.step(70, 120, 5)];
  const fairPrice = price + eitherWay(rng, [3, 4, 5, 6, 8]);
  const paid = fairPrice + eitherWay(rng, [2, 3, 4, 5]);
  const fairWage = wage + rng.int(3, 8);
  const got = fairWage + eitherWay(rng, [1, 2, 3]);
  const used = made * fairKg + eitherWay(rng, [120, 180, 240, 300, 360, 450]);
  const worked = made * hours + eitherWay(rng, [60, 90, 120, 150, 200]);
  const m = planningOperating({ quantity: made * kg, price }, { quantity: made * fairKg, price: fairPrice }, { quantity: used, price: paid });
  const l = planningOperating({ quantity: made * hours, price: wage }, { quantity: made * hours, price: fairWage }, { quantity: worked, price: got });
  const work = l.price.operating + l.usage.operating;
  const [planning, operating] = [m.cost.planning + l.cost.planning, m.cost.operating + l.cost.operating];
  const total = planning + operating;
  if (!apart(m.price.total, m.usage.total, m.price.planning, m.price.operating, m.usage.planning, m.usage.operating, l.price.operating, l.price.total, l.usage.operating, work, planning, operating, total)) return null;
  const up = fairPrice > price;
  // What changed the quantity, named as the case names it.
  const cause = fairKg > kg ? g.rule : g.change;
  const usualPrice = m.price.total;

  return {
    prompt: {
      text: `${pickFirm(rng)} makes ${g.goods}. In ${pickMonth(rng)} it made ${num(made)}. After the month the controller found that the standards were out of date. The market price of ${g.material} had ${up ? 'risen' : 'fallen'} for every buyer. As ${fairKg > kg ? g.more : g.less}, a ${g.one} needs another quantity. A wage agreement for the whole trade had raised the hourly rate. The time for a ${g.one} is still right. All three changes are expected to last.\n\n(a) Work out the usual price, usage, rate and efficiency variances against the original standard.\n(b) Split each of them into a planning and an operating part.\n(c) Whom would you ask about which part? Say what the usual variances alone would have made the managers believe, and what should be done next.`,
      tables: [
        {
          head: ['Particulars', `Original standard for a ${g.one}`, `Revised standard for a ${g.one}`, 'Actual for the month'],
          rows: [
            [`Material (${g.material})`, `${kg} kg at ${inr(price)}`, `${fairKg} kg at ${inr(fairPrice)}`, `${num(used)} kg at ${inr(paid)}`],
            ['Labour', `${hours} hours at ${inr(wage)}`, `${hours} hours at ${inr(fairWage)}`, `${num(worked)} hours at ${inr(got)}`],
          ],
        },
      ],
    },
    conventions: ['Value both parts of usage and of efficiency at the original price or rate. Take both parts of price and of rate on the actual quantity or hours. Material was used as bought, and there was no idle time.', AMOUNT_ONLY],
    checkpoints: [
      rupeeCheck('planPrice', towards('Material price variance, planning part', m.price.planning), Math.abs(m.price.planning), 'Original price less revised price, on the kilograms used.'),
      rupeeCheck('workPrice', towards('Material price variance, operating part', m.price.operating), Math.abs(m.price.operating), 'Revised price less the price paid. With the planning part it gives the usual price variance.', (own) => Math.abs(usualPrice - Math.sign(m.price.planning) * (own.planPrice ?? 0))),
      rupeeCheck('planUse', towards('Material usage variance, planning part', m.usage.planning), Math.abs(m.usage.planning), 'Original less revised standard quantity for the output, at the original price.'),
      rupeeCheck('workUse', towards('Material usage variance, operating part', m.usage.operating), Math.abs(m.usage.operating), 'Revised standard quantity for the output less the kilograms used, at the original price.'),
      rupeeCheck('work', towards('Labour rate and efficiency variances, operating parts together', work), Math.abs(work), 'Rate against the new agreement, and the whole efficiency variance, as the time was not revised.'),
      rupeeCheck('operating', towards('All operating parts together', operating), Math.abs(operating), 'Price and usage of material, rate and efficiency, each with its direction.', (own) => Math.abs(Math.sign(m.price.operating) * (own.workPrice ?? 0) + Math.sign(m.usage.operating) * (own.workUse ?? 0) + Math.sign(work) * (own.work ?? 0))),
    ],
    answer: [
      {
        text: `**Workings**\nFor ${num(made)} ${g.goods}: ${num(made * kg)} kg by the original and ${num(made * fairKg)} kg by the revised standard, and ${num(made * hours)} hours by both.\n\n**(a) and (b) The usual variances and their parts**`,
        tables: [
          statement('Variances (₹)', ['Working of the parts', 'Usual', 'Planning', 'Operating'], [
            ['Material price', `(${price} − ${fairPrice}) and (${fairPrice} − ${paid}) × ${num(used)}`, tag(m.price.total), tag(m.price.planning), tag(m.price.operating)],
            ['Material usage', `(${num(made * kg)} − ${num(made * fairKg)}) and (${num(made * fairKg)} − ${num(used)}) × ${price}`, tag(m.usage.total), tag(m.usage.planning), tag(m.usage.operating)],
            ['Labour rate', `(${wage} − ${fairWage}) and (${fairWage} − ${got}) × ${num(worked)}`, tag(l.price.total), tag(l.price.planning), tag(l.price.operating)],
            ['Labour efficiency', `(${num(made * hours)} − ${num(worked)}) × ${wage}`, tag(l.usage.total), 'Nil', tag(l.usage.operating)],
            ['**Total**', null, tag(total), tag(planning), tag(operating)],
          ]),
        ],
      },
      { text: `**Proof**\nStandard cost by the original standard: ${num(made * kg)} × ${inr(price)} + ${num(made * hours)} × ${inr(wage)} = ${inr(made * (kg * price + hours * wage))}. Actual cost: ${num(used)} × ${inr(paid)} + ${num(worked)} × ${inr(got)} = ${inr(used * paid + worked * got)}. The difference is ${way(total)}.\nLabour, operating parts together: ${way(l.price.operating)} and ${way(l.usage.operating)}, that is ${way(work)}.` },
      {
        text: [
          '**(c) Whom to ask, and what to do**',
          `- **Buyer.** The usual price variance is ${way(m.price.total)}. Against the market, the buying was ${m.price.operating > 0 ? 'good' : 'poor'}: ${way(m.price.operating)}. ${Math.sign(m.price.total) !== Math.sign(m.price.operating) ? 'The usual figure would have told the opposite.' : 'The usual figure has the same direction, but not the right size.'}`,
          `- **Works manager.** ${way(m.usage.operating)} for usage and ${way(l.usage.operating)} for efficiency. The part that comes from ${cause} (${way(m.usage.planning)}) is not a matter of care in the works.`,
          `- **Whoever sets the pay.** The agreement explains ${way(l.price.planning)}. The other ${way(l.price.operating)} is the firm’s own doing: it paid ${l.price.operating > 0 ? 'less than the agreed rate on average, for example because lower-paid grades did more of the work' : 'more than the agreed rate on average, for example for overtime or because higher-paid grades did more of the work'}.`,
          `- **Planners.** ${way(planning)} in all. Ask whether ${cause}, the new market price or the wage agreement could be seen coming when the plan was made. If so, that part belonged in the plan from the start.`,
          `- **Next.** All three changes are expected to last, so put ${fairKg} kg, ${inr(fairPrice)} and ${inr(fairWage)} into the standard now. If not, the same planning variances come back every month.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(0.5, 'Standard quantities and hours for the output that was made, by both standards'),
      step(1, `The four usual variances, with a total of ${way(total)}`),
      step(0.5, `Material price, planning: ${way(m.price.planning)}`),
      step(0.5, `Material price, operating: ${way(m.price.operating)}`),
      step(0.5, `Material usage, planning: ${way(m.usage.planning)}`),
      step(0.5, `Material usage, operating: ${way(m.usage.operating)}`),
      step(0.5, `Labour rate: planning ${way(l.price.planning)}, operating ${way(l.price.operating)}`),
      step(0.5, 'Labour efficiency kept whole as an operating variance'),
      step(0.5, 'Proof against the actual cost'),
      step(0.5, 'The buyer judged against the market, and not against the plan'),
      step(0.5, 'The works judged on the operating parts only'),
      step(0.5, 'The question put to the planners: could it have been known?'),
      step(0.5, 'The standard changed for what will last'),
    ],
    watch: [
      'Write the three levels side by side first: original, revised, actual. All for the units that were made.',
      'Say at which price you value usage. The question states it here, and in another one it may not.',
      'In part (c), name one person for each part. “Management should look into it” earns nothing.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const made = grab(s, /it made ([\d,]+)\./);
  const [[k0 = NaN, p0 = NaN], [k1 = NaN, p1 = NaN], [q = NaN, p = NaN]] = [nums(s, 0, 0, 1), nums(s, 0, 0, 2), nums(s, 0, 0, 3)];
  const [[h = NaN, w0 = NaN], [, w1 = NaN], [t = NaN, w = NaN]] = [nums(s, 0, 1, 1), nums(s, 0, 1, 2), nums(s, 0, 1, 3)];
  const work = w1 * t - w * t + (made * h - t) * w0;
  const [workPrice, workUse] = [q * p1 - q * p, (made * k1 - q) * p0];
  return agrees(s, {
    planPrice: Math.abs(q * p0 - q * p1), workPrice: Math.abs(workPrice), planUse: Math.abs(made * p0 * (k0 - k1)), workUse: Math.abs(workUse), work: Math.abs(work), operating: Math.abs(workPrice + workUse + work),
  });
}
export const monthUnit = unitOf(1, 'A month against two standards', 'Price, usage, rate and efficiency split into planning and operating parts, and whom to ask', { build, verify });
