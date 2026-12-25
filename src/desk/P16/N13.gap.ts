/** N13.d3: a gap between two orders. Keep the team together, let it go and begin further up the curve, or decline the second order. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { agrees, allText, at, grab, inr, num, patient, pickFirm, plainCheck, rupeeCheck, step, unitsFor } from './K21.kit';
import { BUILT, MODEL, factor, factorTable, f3, hoursFor, isClean, months, readHours, word } from './N13.kit';

function build(rng: Rng): DeskSheet | null {
  const [one, many] = rng.pick(BUILT);
  const rate = rng.pick([70, 75, 80, 85] as const);
  const first = rng.step(1000, 4000, 500);
  const made = rng.int(5, 12);
  const level = rng.int(1, 3);
  const order = rng.int(3, 8);
  const T = (n: number) => hoursFor(first, n, rate);
  if (!isClean(T(level), T(level + order), T(made), T(made + order))) return null;
  const [kept, again] = [T(made + order) - T(made), T(level + order) - T(level)];
  const gap = rng.int(2, 8);
  const hour = rng.step(180, 400, 20);
  const hiring = rng.step(20_000, 200_000, 10_000);
  const most = ((again - kept) * hour + hiring) / gap;
  if (!Number.isInteger(most)) return null;
  const idle = Math.round((most * rng.pick([0.5, 0.65, 0.8, 1.2, 1.4, 1.7])) / 5000) * 5000;
  const material = rng.step(150_000, 900_000, 10_000);
  const price = Math.round((material + (Math.min(kept * hour + gap * idle, again * hour + hiring) / order) * rng.pick([0.85, 0.93, 1.06, 1.1, 1.15, 1.25])) / 1000) * 1000;
  const [stay, leave] = [order * (price - material) - kept * hour - gap * idle, order * (price - material) - again * hour - hiring];
  const best = Math.max(0, stay, leave);
  if (idle === 0 || Math.min(Math.abs(stay), Math.abs(leave), Math.abs(stay - leave)) < 20_000) return null;
  const way = best === 0 ? 'none' : best === stay ? 'stay' : 'leave';
  const amount = (x: number) => (x < 0 ? `(${num(-x)})` : num(x));
  const least = Math.ceil(material + Math.min(kept * hour + gap * idle, again * hour + hiring) / order);

  return {
    prompt: {
      text: `${pickFirm(rng)} has just finished ${made} ${many}. The first one took ${num(first)} hours, and the records confirm a learning curve of ${rate}%. A new customer offers ${inr(price)} each for **${order} more**. But the work can begin only in ${gap} months, and until then there is nothing to build.\n\nThe firm can answer in three ways:\n- **Keep the team.** It stays together and practises on old parts. This costs ${inr(idle)} for each of the ${gap} months, after what small repairs bring in. The team then goes on where it stopped.\n- **Let the team go.** In ${gap} months only a few of the old hands can be won back, and the rest will be new. To find them costs ${inr(hiring)} once. The firm expects such a team to work as if it had built only **${level}** so far.\n- **Decline the order.** Then the team is not kept.\n\n(a) Work out the hours for the ${order}, with the old team and with the mixed one.\n(b) What is the most that it may cost a month to keep the team, if this is to be as good as letting it go?\n(c) What does each way bring? Advise the firm.`,
      tables: [
        {
          head: ['Cost of the new order', 'Amount'],
          rows: [
            [`Material for each ${one}`, inr(material)],
            ['Wages and variable overhead of an hour', inr(hour)],
          ],
        },
        factorTable([level, level + order, made, made + order], [rate]),
      ],
    },
    conventions: [MODEL, 'Use the factors of the table. Both teams learn at the same rate. Hours of the order are paid as they are worked. The price and the date are fixed, and no other order is in sight.'],
    checkpoints: [
      plainCheck('kept', `Hours of the old team for the ${order}`, kept, `It goes from number ${made + 1} to number ${made + order}.`),
      plainCheck('again', `Hours of the mixed team for the ${order}`, again, `It goes on from number ${level}, and not from ${made}.`),
      rupeeCheck('most', 'Most that keeping the team may cost a month', most, `Cost of the extra hours, and the cost of finding people, spread over ${gap} months.`, (o) => (((o.again ?? 0) - (o.kept ?? 0)) * hour + hiring) / gap),
      rupeeCheck('stay', `Team kept: ${word(stay)}`, Math.abs(stay), 'Price less material, hours and the cost of the months without work.', (o) => (order * (price - material) - (o.kept ?? 0) * hour - gap * idle) * Math.sign(stay)),
      rupeeCheck('leave', `Team let go: ${word(leave)}`, Math.abs(leave), 'Price less material, the larger number of hours, and the cost of finding people.', (o) => (order * (price - material) - (o.again ?? 0) * hour - hiring) * Math.sign(leave)),
    ],
    answer: [
      {
        text: '**(a) Hours for the new order**',
        tables: [
          {
            caption: `Hours on the ${rate}% curve`,
            head: ['Particulars', 'Old team', 'Mixed team'],
            rows: [
              ['Total up to the last new one', `${num(first)} × ${f3(factor(made + order, rate))} × ${made + order} = ${num(T(made + order))}`, `${num(first)} × ${f3(factor(level + order, rate))} × ${level + order} = ${num(T(level + order))}`],
              ['Less: what counts as made', `${num(first)} × ${f3(factor(made, rate))} × ${made} = ${num(T(made))}`, level === 1 ? num(T(1)) : `${num(first)} × ${f3(factor(level, rate))} × ${level} = ${num(T(level))}`],
              ['**Hours for the order**', `**${num(kept)}**`, `**${num(again)}**`],
            ],
          },
        ],
      },
      {
        text: `**(b) What the skill of the team is worth**\nThe mixed team needs ${num(again - kept)} hours more: × ${inr(hour)} = ${inr((again - kept) * hour)}. To find people costs ${inr(hiring)}. Together ${inr((again - kept) * hour + hiring)}, or **${inr(most)}** for each of the ${gap} months. The firm would have to pay ${inr(idle)}, which is ${idle < most ? 'less' : 'more'}.`,
      },
      {
        text: '**(c) What each way brings, and advice**',
        tables: [
          {
            caption: `Result of the ${order} (₹)`,
            head: ['Particulars', 'Keep the team', 'Let it go'],
            rows: [
              [`Price less material, ${order} × ${num(price - material)}`, num(order * (price - material)), num(order * (price - material))],
              [`Hours × ${hour}`, `(${num(kept * hour)})`, `(${num(again * hour)})`],
              [`Months without work, ${gap} × ${num(idle)}`, `(${num(gap * idle)})`, '—'],
              ['Finding people', '—', `(${num(hiring)})`],
              ['**Surplus or (loss)**', `**${amount(stay)}**`, `**${amount(leave)}**`],
            ],
          },
        ],
      },
      {
        text: [
          way === 'stay'
            ? `1. **Accept the order and keep the team.** This brings ${inr(stay)}. ${leave > 0 ? `Letting it go would bring only ${inr(leave)}` : `Letting it go would end in a loss of ${inr(-leave)}`}. The skill of the team is worth more than ${months(gap)} without work cost.`
            : way === 'leave'
              ? `1. **Accept the order and let the team go.** This brings ${inr(leave)}. ${stay > 0 ? `To keep the team would bring only ${inr(stay)}` : `To keep the team would end in a loss of ${inr(-stay)}`}. ${gap} months without work are too dear for the hours that the old team would save.`
              : `1. **Decline at this price.** Both ways end in a loss: ${inr(-stay)} with the old team, and ${inr(-leave)} with the mixed one. The least price is ${inr(least)}, reached if the firm ${stay > leave ? 'keeps the team' : 'lets the team go'}.`,
          way === 'none'
            ? '2. **Before the answer is sent:** ask whether the work could begin earlier. A shorter gap makes it cheaper to keep the team.'
            : way === 'stay'
              ? '2. **Before the months begin:** get the order signed. A team that is kept for an order that does not come is money lost.'
              : '2. **Before the team breaks up:** let it write down each step, with drawings and photographs. What is on paper need not be found out again, and the mixed team may then start further along.',
          `3. **What is not certain:** that the mixed team works like one that has built ${level}. The first ones built will show it. ${way === 'stay' ? 'This risk is another reason to keep the team.' : way === 'leave' ? 'If it falls back further, the surplus shrinks.' : 'A new bid with such a team should leave room for this.'}`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Old team: ${num(kept)} hours`),
      step(1, `Mixed team: ${num(again)} hours, from number ${level} on`),
      step(1, `Most for a month: ${inr(most)}`),
      step(1, `Team kept: ${word(stay)} of ${inr(Math.abs(stay))}`),
      step(1, `Team let go: ${word(leave)} of ${inr(Math.abs(leave))}`),
      step(1, `Advice: ${way === 'stay' ? 'accept and keep the team' : way === 'leave' ? 'accept and let the team go' : 'decline at this price'}`),
      step(1, 'What to do first, and what is not certain'),
    ],
    watch: [
      `The mixed team starts from number ${level}. It neither goes on where the old one stopped nor begins from nothing.`,
      'To find people again is a cost of letting the team go.',
      'Compare both ways with declining, and not only with each other.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const first = grab(s, /first one took ([\d,]+) hours/);
  const made = grab(s, /finished (\d+) /);
  const order = grab(s, /for \*\*(\d+) more/);
  const price = grab(s, /offers ₹ ([\d,]+) each/);
  const gap = grab(s, /only in (\d+) months/);
  const idle = grab(s, /costs ₹ ([\d,]+) for each of/);
  const hiring = grab(s, /find them costs ₹ ([\d,]+) once/);
  const level = grab(s, /built only \*\*(\d+)\*\*/);
  const [material, hour] = [at(s, 0, 0, 1), at(s, 0, 1, 1)];
  const H = readHours(s, 1, 1, first);
  const [kept, again] = [H(made + order) - H(made), H(level + order) - H(level)];
  const net = order * price - order * material;
  const [stay, leave] = [net - kept * hour - gap * idle, net - again * hour - hiring];
  // The most for a month is the cost at which both ways bring the same.
  const most = (net - kept * hour - leave) / gap;
  const said = /1\. \*\*(Accept the order and keep|Accept the order and let|Decline)/.exec(allText(s))?.[1];
  const best = Math.max(0, stay, leave);
  if (said !== (best === 0 ? 'Decline' : best === stay ? 'Accept the order and keep' : 'Accept the order and let')) return false;
  return agrees(s, { kept, again, most, stay: Math.abs(stay), leave: Math.abs(leave) });
}

export const gapUnit = unitsFor('N13')(3, 'Months without work', 'Hours of a team that is kept and of one that falls back, what a trained team is worth for a month, and advice on an order', { build: patient(build, 4000), verify });
