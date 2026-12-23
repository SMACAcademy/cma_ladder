/** C20.d1: joint cost on net realisable value, the profit of each product, and which of them to process further. */
import { apportion } from '@/engine/costing/joint';
import type { Rng } from '@/generators/rng';
import { NRV_IS, pickPlant, pickProcess, units } from '@/generators/C/C20.shared';
import type { Checkpoint, DeskSheet } from '../types';
import { add, bold, line, unitOf } from './C20.shared';
import { agrees, clean, figure, inr, num, step } from './kit';

function build(rng: Rng): DeskSheet | null {
  const [firm, p] = [pickPlant(rng), pickProcess(rng)];
  const bad = rng.int(0, 2);
  const products = p.joint.map((name, i) => {
    const q = 100 * rng.int(15, 80);
    const [now, rise] = [rng.int(18, 60), rng.int(8, 25)];
    const change = rng.int(2, 6) * (i === bad ? -1 : 1);
    return { name, q, now, later: now + rise, further: q * (rise - change), change: q * change };
  });
  const atSplit = products.map((x) => x.q * x.now);
  const sales = products.map((x) => x.q * x.later);
  const further = products.map((x) => x.further);
  const nrv = sales.map((s, i) => s - (further[i] as number));
  const pct = rng.pick([60, 70, 75, 80, 85]);
  const joint = (add(nrv) * pct) / 100;
  const share = apportion(joint, nrv).map((x) => Math.round(x * 1e6) / 1e6) as [number, number, number];
  const lost = -(products[bad] as { change: number }).change;
  const all = add(nrv) - joint;
  const best = all + lost;
  if (!clean(joint, ...share, all, lost)) return null;
  const good = products.filter((_, i) => i !== bad).map((x) => x.name);
  const worse = (products[bad] as { name: string }).name;
  const u = units(p.unit, 2);

  const checkpoints: Checkpoint[] = [
    { id: 'nrv', label: 'Net realisable value of the three products', unit: 'rupees', value: add(nrv), tolerance: 1, look: 'Final sales value less the cost of further processing, for each product, added up.' },
    { id: 'shareA', label: `Joint cost of ${p.joint[0]}`, unit: 'rupees', value: share[0], tolerance: 1, look: 'Joint cost × its net realisable value ÷ the total.', fromOwn: (own) => (joint * (nrv[0] as number)) / (own.nrv ?? 1) },
    { id: 'shareB', label: `Joint cost of ${p.joint[1]}`, unit: 'rupees', value: share[1], tolerance: 1, look: 'Joint cost × its net realisable value ÷ the total.', fromOwn: (own) => (joint * (nrv[1] as number)) / (own.nrv ?? 1) },
    { id: 'all', label: 'Total profit if all three are processed', unit: 'rupees', value: all, tolerance: 1, look: 'Total net realisable value less the joint cost.', fromOwn: (own) => (own.nrv ?? 0) - joint },
    { id: 'lost', label: 'Loss from processing the one product that does not pay', unit: 'rupees', value: lost, tolerance: 1, look: 'For each product compare extra sales with the cost of further processing. In one of them the cost is higher.' },
    { id: 'best', label: 'Highest total profit', unit: 'rupees', value: best, tolerance: 1, look: 'Profit with all processed, plus the loss that is avoided.', fromOwn: (own) => (own.all ?? 0) + (own.lost ?? 0) },
  ];
  return {
    prompt: {
      text: `${firm} gets three joint products from ${p.work}. The joint cost of the year was ${inr(joint)}. At present all three products are processed further before they are sold, but each could be sold at split-off. The whole output is sold. The details are given below.\n\n(a) Share the joint cost on net realisable value, and prepare a statement of the profit of each product.\n(b) Show which products should be processed further.\n(c) What is the highest profit the firm can earn?`,
      tables: [
        {
          head: ['Particulars', ...p.joint],
          rows: [
            [`Output, ${u}`, ...products.map((x) => num(x.q))],
            [`Price at split-off, a ${p.unit}`, ...products.map((x) => inr(x.now))],
            [`Price after further processing, a ${p.unit}`, ...products.map((x) => inr(x.later))],
            ['Cost of further processing', ...further.map(inr)],
          ],
        },
      ],
    },
    conventions: [NRV_IS, 'The cost of further processing arises only if the product is processed.'],
    checkpoints,
    answer: [
      {
        text: '**(a) Statement of profit, joint cost shared on net realisable value**',
        tables: [
          {
            head: ['Particulars ₹', ...p.joint, 'Total'],
            rows: [
              line('Final sales value', [...sales, add(sales)]),
              line('Less: cost of further processing', [...further, add(further)]),
              bold(line('Net realisable value', [...nrv, add(nrv)])),
              line('Less: joint cost', [...share, joint]),
              bold(line('Profit', [...nrv.map((x, i) => x - (share[i] as number)), all])),
            ],
          },
        ],
      },
      { text: `Joint cost is ${num(joint)} ÷ ${num(add(nrv))} = ${pct}% of net realisable value, so ${p.joint[0]} bears ${pct}% of ${inr(nrv[0] as number)} = ${inr(share[0])}, and so on.` },
      {
        text: '**(b) Is further processing worth its cost?**',
        tables: [
          {
            head: ['Particulars ₹', ...p.joint],
            rows: [
              line('Sales after processing', sales),
              line('Less: sales at split-off', atSplit),
              line('Extra sales', sales.map((s, i) => s - (atSplit[i] as number))),
              line('Less: cost of further processing', further),
              bold(line('Gain or (loss)', products.map((x) => x.change))),
              ['Decision', ...products.map((_, i) => (i === bad ? 'Sell at split-off' : 'Process further'))],
            ],
          },
        ],
      },
      {
        text: `Process ${good.join(' and ')}. Sell ${worse} at split-off, because processing it costs ${inr(lost)} more than it adds. The joint cost is left out of the comparison, since it is the same in every plan.\n\n**(c)** Highest profit: ${inr(all)} + loss avoided ${inr(lost)} = **${inr(best)}**.`,
      },
    ],
    guide: [
      step(1, 'Final sales value and later cost of each product set out'),
      step(1, `Net realisable values that add to ${inr(add(nrv))}`),
      step(1, 'Joint cost shared in the ratio of net realisable values'),
      step(0.5, `Profit of each product and the total of ${inr(all)}`),
      step(1, 'Extra sales of each product found from the two prices'),
      step(1, 'Extra sales compared with the cost of further processing'),
      step(0.5, `Decision: sell ${worse} at split-off and process the others`),
      step(1, `Highest profit of ${inr(best)}`),
    ],
    watch: [
      'Keep the joint cost out of part (b). It has been spent before the choice arises.',
      `The statement in part (a) may show ${worse} earning a profit. That does not prove that processing it is right.`,
      'If you share the joint cost again after the decision, the profit of each product changes, but the total does not.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const joint = Number((/joint cost of the year was ₹ ([\d,]+)/.exec(s.prompt.text)?.[1] ?? '').replace(/,/g, ''));
  const rows = s.prompt.tables?.[0]?.rows ?? [];
  const row = (i: number) => [1, 2, 3].map((c) => figure(s, rows[i]?.[0] ?? '', c));
  const [q, now, later, cost] = [row(0), row(1), row(2), row(3)] as [number[], number[], number[], number[]];
  const raw = q.map((x, i) => x * now[i]!);
  const done = q.map((x, i) => x * later[i]! - cost[i]!);
  const best = raw.reduce((t, x, i) => t + Math.max(x, done[i]!), 0) - joint;
  const nrv = add(done);
  return agrees(s, { nrv, shareA: (joint * done[0]!) / nrv, shareB: (joint * done[1]!) / nrv, all: nrv - joint, lost: best - (nrv - joint), best });
}

export const decideUnit = unitOf(1, 'Joint cost on net realisable value, and what to process', 'A statement of profit, a decision for each product and the highest profit', { build, verify });
