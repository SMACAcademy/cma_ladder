/** K28.d4: a manager asks for three revisions of the standard. Which are fair, and what has been left out? */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { AMOUNT_ONLY, agrees, apart, eitherWay, grab, inr, num, pickFirm, pickMonth, rupeeCheck, statement, step, tag, towards, unitsFor, way } from './K27.kit';

const unitOf = unitsFor('K28');

const CASES = [
  {
    goods: 'helmets', one: 'helmet', material: 'plastic', measure: 'kg',
    event: 'A new safety rule asks for a thicker shell', plan: 'The standard leaves out the plastic that is cut off at the rim. It has always been lost, and the test sheets show it', spoil: 'The press was not cleaned for weeks, and spoiled', short: 'the press that was not cleaned',
  },
  {
    goods: 'school bags', one: 'bag', material: 'cloth', measure: 'metres',
    event: 'A new rule of the school board asks for a padded back', plan: 'The standard leaves out the seams. They have always been needed, and the drawings show them', spoil: 'Rolls lay in the yard in the rain, since the gate of the shed was left open. That spoiled', short: 'the rolls that were left in the rain',
  },
  {
    goods: 'table lamps', one: 'lamp', material: 'brass', measure: 'kg',
    event: 'A new electrical rule asks for a heavier foot', plan: 'The standard leaves out the brass that is lost in turning. It has always been lost, and the old job cards show it', spoil: 'A drawing of last year was used for two days, and that spoiled', short: 'the wrong drawing',
  },
  {
    goods: 'cooking pots', one: 'pot', material: 'sheet steel', measure: 'kg',
    event: 'A new health rule asks for a thicker base', plan: 'The standard leaves out the corners that are cut off each sheet. They have always been lost, and the cutting plan shows them', spoil: 'The furnace was run too hot by the night shift, and that spoiled', short: 'the furnace that was too hot',
  },
] as const;

function build(rng: Rng): DeskSheet | null {
  const c = rng.pick(CASES);
  const made = rng.step(1000, 5000, 500);
  const price = rng.step(60, 180, 10);
  const [law, seam] = rng.shuffle([1, 2, 3, 4]).slice(0, 2) as [number, number];
  const spoiled = rng.step(50, 300, 10);
  const fall = rng.int(2, 6);
  const per = rng.int(2, 5);
  const allowed = made * per;
  const fair = allowed + (made * (law + seam)) / 10;
  const other = eitherWay(rng, [30, 60, 90, 120, 160]);
  const used = fair + spoiled + other;
  const paid = price - fall + eitherWay(rng, [1, 2]);
  const [event, plan, market] = [-(made * law * price) / 10, -(made * seam * price) / 10, fall * used];
  const planning = event + plan + market;
  const total = allowed * price - used * paid;
  const operating = total - planning;
  const waste = -spoiled * price;
  if (!apart(event, plan, market, planning, total, operating, operating - waste) || total > -2000 || paid === price || used <= fair) return null;
  const asked = event + plan + waste;
  const claims = rng.shuffle(['event', 'plan', 'spoil'] as const);
  const text = {
    event: `${c.event}. Each ${c.one} needs 0.${law} ${c.measure} more.`,
    plan: `${c.plan}: 0.${seam} ${c.measure} for each ${c.one}.`,
    spoil: `${c.spoil} ${num(spoiled)} ${c.measure}.`,
  };
  const nr = (k: (typeof claims)[number]) => claims.indexOf(k) + 1;

  return {
    prompt: {
      text: `${pickFirm(rng)} made ${num(made)} ${c.goods} in ${pickMonth(rng)}. The standard is ${per} ${c.measure} of ${c.material} for a ${c.one}, at ${inr(price)}. In the month ${num(used)} ${c.measure} were bought and used at ${inr(paid)}. The material cost variance is ${way(total)}.\n\nThe works manager wants a revised standard and gives three reasons:\n${claims.map((k, i) => `${i + 1}. ${text[k]}`).join('\n')}\n\nThe controller also finds that the market price of ${c.material} had fallen by ${inr(fall)} for every buyer. The manager did not mention it.\n\n(a) Which of the reasons call for a revised standard, and which do not? Give your grounds.\n(b) Work out the planning variance and the operating variance that you would report.\n(c) Who answers for what, and how should such requests be handled in future?`,
      tables: [],
    },
    conventions: ['Value changes in quantity at the original standard price, and the change of the market price on the quantity used.', AMOUNT_ONLY],
    checkpoints: [
      rupeeCheck('event', towards('Effect of the new rule', event), Math.abs(event), 'More material for each piece × pieces made × original price.'),
      rupeeCheck('plan', towards('Effect of what the standard had left out', plan), Math.abs(plan), 'Forgotten material for each piece × pieces made × original price.'),
      rupeeCheck('market', towards('Effect of the market price', market), Math.abs(market), 'Fall of the price × quantity used.'),
      rupeeCheck('planning', towards('Planning variance', planning), Math.abs(planning), 'Every effect for which the standard is revised, also the one that helps the firm.', (own) => Math.abs((own.market ?? 0) - (own.event ?? 0) - (own.plan ?? 0))),
      rupeeCheck('operating', towards('Operating variance', operating), Math.abs(operating), 'Material cost variance less planning variance, with directions.', (own) => Math.abs(total - Math.sign(planning) * (own.planning ?? 0))),
    ],
    answer: [
      {
        text: [
          '**(a) Which reasons count**',
          `- **Reason ${nr('event')}, the new rule: yes.** It came from outside, binds every maker and will last.`,
          `- **Reason ${nr('plan')}, the material that was left out: yes.** The standard was wrong from the start. But the facts were on paper, so the planners could have avoided it.`,
          `- **Reason ${nr('spoil')}, ${c.short}: no.** The works could have avoided it. It cost ${num(spoiled)} × ${inr(price)} = ${inr(-waste)} and has to stay in the operating variance.`,
          `- **The market price: yes, although nobody asked for it.** A standard is revised in both directions. If not, the firm’s luck would pass for good work.`,
        ].join('\n'),
      },
      {
        text: `**(b) The two variances**\nBy the revised standard ${num(made)} ${c.goods} need ${num(fair)} ${c.measure}.`,
        tables: [
          statement('Material cost variance in two parts', ['Working', '₹'], [
            ['New rule', `${num(made)} × 0.${law} × ${inr(price)}`, tag(event)],
            ['Left out of the standard', `${num(made)} × 0.${seam} × ${inr(price)}`, tag(plan)],
            ['Market price', `${num(used)} × ${inr(fall)}`, tag(market)],
            ['**Planning variance**', '', tag(planning)],
            ['**Operating variance**', 'The rest', tag(operating)],
            ['**Material cost variance**', `${num(allowed)} × ${inr(price)} − ${num(used)} × ${inr(paid)}`, tag(total)],
          ]),
        ],
      },
      {
        text: `**Check of the operating variance**\nUsage: (${num(fair)} − ${num(used)}) × ${inr(price)} = ${way((fair - used) * price)}. Price: (${inr(price - fall)} − ${inr(paid)}) × ${num(used)} = ${way((price - fall - paid) * used)}.\n\n**(c) Who answers, and how to go on**\n- The works manager answers for the usage part, above all for ${c.short}. The buyer answers for the price part, against a market price of ${inr(price - fall)}.\n- The planners explain the ${inr(-plan)} that a look at the papers would have saved from the report.\n- With all three requests granted and no word on the price, the planning variance would have been ${way(asked)}. The works would have looked better by ${inr(-waste)} for their own mistake.\n- In future the controller decides, on proof, each month and in both directions. The manager may ask, but does not decide.`,
      },
    ],
    guide: [
      step(1, 'The new rule accepted, because it comes from outside and will last'),
      step(0.5, 'The error in the plan accepted, with the planners named'),
      step(1, `${c.short.charAt(0).toUpperCase()}${c.short.slice(1)}: rejected, as the works could have avoided it`),
      step(0.5, 'The fall of the market price taken in, although nobody had asked for it'),
      step(1, `Effects of ${way(event)} and ${way(plan)}`),
      step(0.5, `Effect of the market price: ${way(market)}`),
      step(1, `Planning variance ${way(planning)}, operating variance ${way(operating)}`),
      step(0.5, 'Each part given to the person who can explain it'),
      step(1, 'A fair procedure: proof, a neutral decision, both directions'),
    ],
    watch: [
      'Ask of each reason: could the department have avoided it?',
      'Something that helps the firm belongs in the revision as well.',
      'The operating variance is what is left. Check it by working usage and price against the revised standard.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const made = grab(s, / made ([\d,]+) /);
  const [per, price] = [grab(s, /standard is (\d+) /), grab(s, /, at ₹ (\d+)\. In/)];
  const [used, paid, fall] = [grab(s, /In the month ([\d,]+) /), grab(s, /used at ₹ (\d+)\./), grab(s, /fallen by ₹ (\d+) /)];
  const [law, seam] = [grab(s, /needs (0\.\d) /), grab(s, /: (0\.\d) [a-z]+ for each/)];
  const r = (x: number) => Math.round(Math.abs(x));
  const revised = made * (per + law + seam);
  const operating = (revised - used) * price + (price - fall - paid) * used;
  const planning = -made * (law + seam) * price + fall * used;
  const total = made * per * price - used * paid;
  return r(planning + operating - total) === 0 && agrees(s, { event: r(made * law * price), plan: r(made * seam * price), market: r(fall * used), planning: r(planning), operating: r(operating) });
}
export const requestsUnit = unitOf(4, 'Three requests for a new standard', 'Which revisions are fair, which one is not, and what the manager did not mention', { build, verify });
