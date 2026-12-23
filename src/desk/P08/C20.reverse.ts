/** C20.d2: a main product and two by-products, with joint cost found by the reverse cost method. */
import { reverseCost } from '@/engine/costing/joint';
import type { Rng } from '@/generators/rng';
import { pickPlant, pickProcess } from '@/generators/C/C20.shared';
import type { Checkpoint, DeskSheet } from '../types';
import { add, bold, line, unitOf } from './C20.shared';
import { agrees, clean, figure, inr, step } from './kit';

function build(rng: Rng): DeskSheet | null {
  const [firm, p] = [pickPlant(rng), pickProcess(rng)];
  const names = [p.joint[0], p.joint[2], p.by] as const;
  const selling = rng.pick([5, 10, 15]);
  const [gainB, gainC] = [rng.pick([10, 15, 20, 25]), rng.pick([10, 15, 20, 25])];
  const sales = [1000 * rng.int(180, 400), 1000 * rng.int(30, 60), 1000 * rng.int(15, 28)] as const;
  const after = [1000 * rng.int(10, 30), 500 * Math.round((sales[1] * 0.3) / 500), 500 * Math.round((sales[2] * 0.25) / 500)] as const;
  const sell = sales.map((x) => (x * selling) / 100) as [number, number, number];
  const [profitB, profitC] = [(sales[1] * gainB) / 100, (sales[2] * gainC) / 100];
  const shareB = reverseCost(sales[1], profitB, sell[1], after[1]);
  const shareC = reverseCost(sales[2], profitC, sell[2], after[2]);
  const joint = 1000 * Math.round((sales[0] * (0.45 + 0.15 * rng.next())) / 1000);
  const shareA = joint - shareB - shareC;
  const profitA = sales[0] - sell[0] - after[0] - shareA;
  // What the smaller by-product brings in after its own costs, against an offer for it at split-off.
  const net = sales[2] - sell[2] - after[2];
  const better = 100 * rng.int(4, 25) * (rng.next() < 0.5 ? 1 : -1);
  const offer = net + better;
  if (gainB === gainC || !clean(...sell, profitB, profitC, shareA, shareB, shareC, profitA, offer) || profitA < sales[0] * 0.05) return null;
  const total = profitA + profitB + profitC;

  const checkpoints: Checkpoint[] = [
    { id: 'shareB', label: `Joint cost borne by ${names[1]}`, unit: 'rupees', value: shareB, tolerance: 1, look: 'Sales less estimated profit, selling expenses and cost after split-off.' },
    { id: 'shareC', label: `Joint cost borne by ${names[2]}`, unit: 'rupees', value: shareC, tolerance: 1, look: 'Sales less estimated profit, selling expenses and cost after split-off.' },
    { id: 'shareA', label: `Joint cost borne by ${names[0]}`, unit: 'rupees', value: shareA, tolerance: 1, look: 'The joint cost that the by-products do not bear.', fromOwn: (own) => joint - (own.shareB ?? 0) - (own.shareC ?? 0) },
    { id: 'profitA', label: `Profit on ${names[0]}`, unit: 'rupees', value: profitA, tolerance: 1, look: 'Sales less selling expenses, cost after split-off and its joint cost.', fromOwn: (own) => sales[0] - sell[0] - after[0] - (own.shareA ?? 0) },
    { id: 'total', label: 'Profit of the firm on all three', unit: 'rupees', value: total, tolerance: 1, look: 'Add the profits of the three products.', fromOwn: (own) => (own.profitA ?? 0) + profitB + profitC },
    { id: 'better', label: 'Amount by which the better choice for the offer wins', unit: 'rupees', value: Math.abs(better), tolerance: 1, look: `Compare the offer with what ${names[2]} brings in after its own selling and later costs. Leave the joint cost out.` },
  ];
  const cost = [shareA + after[0] + sell[0], shareB + after[1] + sell[1], shareC + after[2] + sell[2]] as const;
  const three = (label: string, xs: readonly number[]) => line(label, [...xs, add(xs)]);
  return {
    prompt: {
      text: `${firm} makes ${names[0]} by ${p.work}. Two by-products, ${names[1]} and ${names[2]}, come out of the same process and are finished separately. The joint cost was ${inr(joint)}. Selling expenses are ${selling}% of sales for every product.\n\n(a) Find the joint cost that each by-product bears by the reverse cost method, and what is left for ${names[0]}.\n(b) Prepare a comparative statement of profit.\n(c) A trader offers ${inr(offer)} for the whole output of ${names[2]} at split-off, with no selling expenses for the firm. Should the firm accept?`,
      tables: [
        {
          head: ['Particulars', ...names],
          rows: [
            ['Sales', ...sales.map(inr)],
            ['Cost after split-off', ...after.map(inr)],
            ['Estimated net profit, on sales', 'To be found', `${gainB}%`, `${gainC}%`],
          ],
        },
      ],
    },
    conventions: ['The whole output is sold.', 'Selling expenses and costs after split-off are saved on a product that is sold at split-off.'],
    checkpoints,
    answer: [
      {
        text: '**(a) Joint cost by the reverse cost method**',
        tables: [
          {
            head: ['Particulars ₹', names[1], names[2]],
            rows: [
              line('Sales', [sales[1], sales[2]]),
              line('Less: estimated net profit', [profitB, profitC]),
              line(`Less: selling expenses, ${selling}%`, [sell[1], sell[2]]),
              line('Less: cost after split-off', [after[1], after[2]]),
              bold(line('Joint cost borne', [shareB, shareC])),
            ],
          },
        ],
      },
      { text: `Joint cost of ${names[0]}: ${inr(joint)} − ${inr(shareB)} − ${inr(shareC)} = **${inr(shareA)}**.` },
      {
        text: '**(b) Comparative statement of profit**',
        tables: [
          {
            head: ['Particulars ₹', ...names, 'Total'],
            rows: [
              three('Joint cost', [shareA, shareB, shareC]),
              three('Cost after split-off', after),
              three('Selling expenses', sell),
              bold(three('Total cost', cost)),
              three('Profit', [profitA, profitB, profitC]),
              bold(three('Sales', sales)),
            ],
          },
        ],
      },
      {
        text: `**(c)** Finished and sold, ${names[2]} brings in ${inr(sales[2])} − ${inr(sell[2])} − ${inr(after[2])} = ${inr(net)}. The offer is ${inr(offer)}. The firm should **${better > 0 ? 'accept' : 'refuse'}** it, as ${better > 0 ? 'the offer' : 'finishing the product'} brings in ${inr(Math.abs(better))} more. The joint cost of ${inr(shareC)} does not count, because it is spent in either case.`,
      },
    ],
    guide: [
      step(1, 'Estimated profit and selling expenses of both by-products worked out on sales'),
      step(1, `Joint cost of the by-products, ${inr(shareB)} and ${inr(shareC)}`),
      step(1, `Joint cost of ${inr(shareA)} left for ${names[0]}`),
      step(1, 'Comparative statement with the joint, later and selling cost of each product'),
      step(1, `Profit on ${names[0]} of ${inr(profitA)} and a total of ${inr(total)}`),
      step(1, `Offer set against ${inr(net)}, the money the product brings in after its own costs`),
      step(1, `Advice to ${better > 0 ? 'accept' : 'refuse'}, with the joint cost left out and the reason given`),
    ],
    watch: [
      'The reverse cost method takes the usual profit off as well. Without it you would find the net realisable value.',
      'In part (c) do not compare the offer with the profit on the by-product. The profit is after joint cost, which the firm bears in any case.',
      'The three shares must add up to the joint cost. Check this before you prepare the statement.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const get = (re: RegExp) => Number((re.exec(s.prompt.text)?.[1] ?? '').replace(/,/g, ''));
  const [joint, rate, offer] = [get(/joint cost was ₹ ([\d,]+)/), get(/are (\d+)% of sales/) / 100, get(/offers ₹ ([\d,]+)/)];
  const net = (c: number) => figure(s, 'Sales', c) * (1 - rate) - figure(s, 'Cost after split-off', c);
  const gain = (c: number) => (figure(s, 'Sales', c) * figure(s, 'Estimated net profit, on sales', c)) / 100;
  const [shareB, shareC] = [net(2) - gain(2), net(3) - gain(3)];
  const shareA = joint - shareB - shareC;
  // The total profit does not depend on how the joint cost is shared.
  const total = net(1) + net(2) + net(3) - joint;
  const advice = s.answer.at(-1)?.text.includes(offer > net(3) ? '**accept**' : '**refuse**') ?? false;
  return advice && agrees(s, { shareB, shareC, shareA, profitA: net(1) - shareA, total, better: Math.abs(offer - net(3)) });
}

export const reverseUnit = unitOf(2, 'By-products by the reverse cost method', 'Joint cost of the by-products, a comparative statement and advice on an offer', { build, verify });
