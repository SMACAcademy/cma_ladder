/** T01.d1: theory. A firm as an operating system, its two aims, where they pull apart, and a step that serves both. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { step, unitsFor } from './kit';

interface Case {
  firm: string;
  does: string;
  /** Two observations, printed in the question: one from the customers, one from the works. */
  wait: string;
  idle: string;
  inputs: string;
  change: string;
  outputs: string;
  control: string;
  service: string;
  use: string;
  clash: string;
  both: string;
  bothWhy: string;
}
const CASES: Case[] = [
  {
    firm: 'Sanjeevani Clinic', does: 'treats patients of a small town, with four doctors and one X-ray machine', wait: 'patients wait for two hours on Monday mornings', idle: 'the X-ray machine stands still on most afternoons',
    inputs: 'Doctors and nurses, the X-ray machine, medicines, and the patients themselves with what they tell.', change: 'The state of the patients changes: they are examined and treated.', outputs: 'Patients who are better or know what to do, and their records.', control: 'Return visits, waiting times and results of treatment are compared with what was expected.',
    service: 'the right treatment, at a cost that patients can bear, without a long wait', use: 'hours of doctors and of the X-ray machine that are really used for patients',
    clash: 'With more doctors on Monday, nobody would wait. For the rest of the week, some of them would have little to do.', both: 'Fixed times for patients who can plan, on afternoons and later in the week', bothWhy: 'Mondays get quieter for urgent cases, and the machine is used when it now stands still.',
  },
  {
    firm: 'Garuda Coaches', does: 'runs 30 coaches between two large cities', wait: 'on Friday evenings, travellers are turned away', idle: 'on Tuesdays, coaches leave with a third of the seats filled',
    inputs: 'Coaches, drivers, diesel, a depot, bookings, and the travellers.', change: 'The place of the travellers changes.', outputs: 'Travellers at their goal, and also fumes and worn tyres.', control: 'Arrival times, complaints and filled seats are compared with the plan.',
    service: 'a safe and clean journey, at a fair price, with departure and arrival as promised', use: 'seats filled on each journey, and hours in which coaches are on the road',
    clash: 'With ten more coaches, nobody would be turned away on Fridays. On the other days, they would stand in the depot.', both: 'Lower fares on Tuesdays and somewhat higher ones on Fridays', bothWhy: 'Those who are free to choose travel on Tuesday. Seats are filled there, and more room is left on Friday.',
  },
  {
    firm: 'Annalakshmi Canteen', does: 'serves 1,200 lunches a day to the staff of three offices', wait: 'at one o’clock, the queue reaches the staircase', idle: 'at half past two, nine servers stand behind empty counters',
    inputs: 'Vegetables, rice, cooks, servers, stoves, tables, and forecasts of the number of guests.', change: 'Food is cooked, which changes its form, and guests are served.', outputs: 'Lunches and guests who go back to work content, and also peelings and left-overs.', control: 'Plates that come back half full, the length of the queue and the number of lunches are compared with the plan.',
    service: 'tasty and clean food, at a low price, within a short lunch break', use: 'hours of servers and stoves that are used, and food that is not thrown away',
    clash: 'With more counters, the queue at one o’clock would be shorter. The staff behind them would be idle for even longer afterwards.', both: 'Agreed lunch times for the three offices, half an hour apart', bothWhy: 'The same servers are busy for longer, and no queue is as long as today’s.',
  },
  {
    firm: 'Vastra Tailors', does: 'sews suits to measure in a workshop of 25 people', wait: 'before the wedding season, customers wait for six weeks', idle: 'in the rains, half of the sewing machines are covered up',
    inputs: 'Cloth, thread, skilled tailors, sewing machines, and the measures of the customers.', change: 'The form of the cloth changes: it is cut and sewn.', outputs: 'Suits that fit, and also scraps of cloth.', control: 'Fittings, complaints and dates of delivery are compared with what was agreed.',
    service: 'a suit as ordered, at the agreed price, ready before the wedding', use: 'hours of tailors and machines that are used, and cloth that does not end up as scrap',
    clash: 'With 20 more tailors, suits would be ready within two weeks in the season. In the rains, there would be no work for them.', both: 'School uniforms in standard sizes, sewn in the rains for stock', bothWhy: 'They fill the quiet months, and the store of uniforms leaves hands free for suits in the season.',
  },
  {
    firm: 'Akshara Library', does: 'lends 80,000 books in a university town', wait: 'before examinations, students wait for weeks for the main books', idle: 'most of the books on the shelves have not been lent for three years',
    inputs: 'Books, librarians, rooms, computers, and the wishes of the readers.', change: 'Books are brought together with readers. What the readers know changes.', outputs: 'Readers who found what they needed.', control: 'Requests that could not be met, books that come back late and numbers of loans are compared with the plan.',
    service: 'the right book, for a small fee, at the time when it is needed', use: 'books that are really lent, and space and staff that serve many readers',
    clash: 'With 50 copies of each main book, nobody would wait before examinations. For the rest of the year, they would fill the shelves.', both: 'Shorter loans for the main books in the weeks before examinations', bothWhy: 'Each copy serves more readers, and nobody waits as long as today.',
  },
  {
    firm: 'Himgiri Ices', does: 'makes ice cream and delivers it to 400 shops', wait: 'on hot days, shops run out of ice cream by four o’clock', idle: 'vans drive back empty and stand still from noon on',
    inputs: 'Milk, sugar, fruit, freezers, vans, staff, and orders of the shops.', change: 'Milk becomes ice cream, which is a change of form. The vans add a change of place.', outputs: 'Ice cream in the shops, and also waste water and empty cartons.', control: 'Tests of taste, the temperature in the vans and shops that ran out are compared with the plan.',
    service: 'good ice cream, at the usual price, in the shop when the sun is shining', use: 'litres that the freezers make in an hour, and hours in which vans are on the road',
    clash: 'With a full van in reserve for each area, no shop would run out. On cool days, these vans would drive around for nothing.', both: 'A second round in the afternoon for shops that send word by noon', bothWhy: 'The vans are used when they now stand still, and shops get more just when they need it.',
  },
];

function build(rng: Rng): DeskSheet {
  const x = rng.pick(CASES);
  return {
    prompt: {
      text: `${x.firm} ${x.does}. Two things have been noticed: ${x.wait}; and ${x.idle}.\n\n(a) Describe the firm as an operating system, with its inputs, its conversion, its outputs, and its feedback and control. (3 marks)\n(b) What do the two basic aims of operations management mean in this firm? (2 marks)\n(c) Show with an example from this firm how the two aims can pull in opposite directions. (1 mark)\n(d) Suggest one step that serves both aims, and say why it does. (1 mark)`,
    },
    conventions: ['Give each point one to three sentences. No figures are needed.'],
    checkpoints: [],
    answer: [
      { text: `**(a) The operating system**\n1. **Inputs and conversion.** Inputs: ${x.inputs.charAt(0).toLowerCase()}${x.inputs.slice(1)} ${x.change}\n2. **Outputs.** ${x.outputs}\n3. **Feedback and control.** ${x.control} If they differ, the inputs or the work are changed.` },
      { text: `**(b) and (c) Two aims**\n4. **Customer service** means the right thing at the right cost and the right time. Here, this is ${x.service}.\n5. **Good use of resources** means much result from people, machines, material and space, with little waste. Here, this is seen in ${x.use}.\n6. **Conflict.** ${x.clash} One aim would gain, and the other would lose.` },
      { text: `**(d) A step for both**\n7. **${x.both}.** ${x.bothWhy} Steps that shift demand, or that store work done in quiet hours, often help both aims at once.` },
    ],
    guide: [
      step(1, 'Part (a): inputs and the change that takes place'),
      step(1, 'Part (a): outputs, wanted and unwanted'),
      step(1, 'Part (a): what is measured, compared and put right'),
      step(1, 'Part (b): customer service, with the thing, the cost and the time in this firm'),
      step(1, 'Part (b): use of resources, with examples from this firm'),
      step(1, 'Part (c): a step that helps one aim and harms the other'),
      step(1, 'Part (d): a step that helps both, with a reason'),
    ],
    watch: [
      'Customer service is more than a friendly face. Name the thing, the cost and the time.',
      'Feedback without a correction is not control yet.',
      'In a service, the customers themselves belong to the inputs.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const x = CASES.find((c) => s.prompt.text.startsWith(`${c.firm} `));
  if (!x) return false;
  const answer = s.answer.map((p) => p.text).join('\n');
  const points = answer.split('\n').filter((l) => /^\d\. /.test(l));
  return [x.does, x.wait, x.idle].every((t) => s.prompt.text.includes(t)) && [x.change, x.outputs, x.control, x.service, x.use, x.clash, x.both, x.bothWhy].every((t) => answer.includes(t))
    && points.length === 7 && points.every((l, i) => l.startsWith(`${i + 1}. `)) && s.checkpoints.length === 0 && s.guide.length === 7 && s.guide.every((g) => g.marks === 1);
}

export const systemUnit = unitsFor('T01')(1, 'Theory: a firm as an operating system', 'Inputs, conversion, outputs and control, the two aims, their conflict, and a step that serves both', { build, verify });
