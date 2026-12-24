/** T03.d4: theory. Three ways of timing growth, with advice for a firm, then four causes of low effective capacity in its works. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { step, unitsFor } from './kit';

type Way = 'lead' | 'lag' | 'match';
interface Case {
  firm: string;
  does: string;
  fits: Way;
  /** What speaks for this way in the case; printed in the question and used in the answer. */
  fact: string;
  because: string;
  /** Four facts of the works: product mix, people, materials, machines. */
  mix: string;
  people: string;
  materials: string;
  machines: string;
}
const CASES: Case[] = [
  { firm: 'Aravalli Vaccines', does: 'makes vaccines', fits: 'lead', fact: 'a shortage would cost lives, and the plant is cheap compared with what the vaccines bring in', because: 'idle capacity costs little here, and a shortage costs a great deal', mix: 'the line changes between 14 kinds of vaccine and is cleaned for half a day each time', people: 'every second operator is new and has had two days of training', materials: 'glass vials come in with hairline cracks', machines: 'the filling machine breaks down twice a week' },
  { firm: 'Brahmani Alloys', does: 'casts parts for windmills', fits: 'lag', fact: 'a furnace costs crores, and buyers sign contracts two years ahead and are ready to wait', because: 'idle furnaces would be very dear, and hardly any order is lost by waiting', mix: 'each buyer wants a mould of its own, so moulds are changed all day', people: 'the night shift often starts an hour late, as nobody feels responsible', materials: 'scrap metal of uneven quality forces the works to melt some charges twice', machines: 'the cranes are repaired only when they fail' },
  { firm: 'Chenab Cloud', does: 'rents out computer power', fits: 'match', fact: 'servers can be added in small lots within a week, and demand grows a little every month', because: 'small lots come quickly, so neither much idle capacity nor a long shortage is needed', mix: 'every customer asks for a set-up that differs from all others', people: 'only two engineers know how to set up a new customer', materials: 'cheap cables fail and have to be replaced', machines: 'the cooling stops for hours in hot weeks' },
  { firm: 'Deodar Resorts', does: 'runs hotels in the hills', fits: 'lead', fact: 'guests who find no room go to a rival and rarely come back, and good sites are being bought up fast', because: 'a lost guest is lost for good, and a site not bought now goes to a rival', mix: 'rooms are of eleven kinds, and each needs its own linen and care', people: 'cleaning staff change every few weeks', materials: 'linen from the new supplier tears after a few washes', machines: 'the only lift is out of order again and again' },
  { firm: 'Falgu Presses', does: 'prints packaging', fits: 'match', fact: 'used presses of moderate size are easy to buy and to sell, and orders grow slowly', because: 'capacity can follow orders in small steps, up and down', mix: 'short runs with many colours mean twenty changes of ink a day', people: 'operators wait for a foreman to approve each start', materials: 'damp paper jams in the feeder', machines: 'worn rollers force the presses to run at two thirds of their speed' },
  { firm: 'Gomukh Tunnels', does: 'builds tunnel-boring machines', fits: 'lag', fact: 'orders come from governments, vary a lot, and leave three years for delivery', because: 'orders are few and known early, so capacity can wait until they are signed', mix: 'no two machines are alike, and drawings change while work goes on', people: 'welders are lent out to other firms and are missing when they are needed', materials: 'steel plates often arrive with the wrong thickness', machines: 'the large lathe stands still for weeks, as spare parts come from abroad' },
];

const WAY: Record<Way, string> = {
  lead: '**Lead.** Capacity is added before demand has reached it. No customer is sent away, and rivals may be kept out. The price is idle capacity, and a loss if the forecast fails.',
  lag: '**Lag.** Capacity is added only when demand has gone beyond it. Machines are well used and the risk is small. The price is lost orders and long waiting times before each step.',
  match: '**Match.** Capacity is added in small steps along with demand. Shortage and idleness both stay small. The steps must be cheap and quick, and small units often cost more for each unit of capacity.',
};
const NAMES: Record<Way, string> = { lead: 'lead demand', lag: 'lag behind demand', match: 'match demand in small steps' };

function build(rng: Rng): DeskSheet {
  const x = rng.pick(CASES);
  const others = (['lead', 'lag', 'match'] as Way[]).filter((k) => k !== x.fits);
  const causes = [
    `**Product mix.** Fact: ${x.mix}. Every change takes time in which nothing is made. Remedy: fewer variants, like jobs one after the other, and set-ups prepared while the line still runs.`,
    `**People.** Fact: ${x.people}. Skill, order and drive decide how much of a shift is used. Remedy: training, clear duties, and a say for those who do the work.`,
    `**Materials.** Fact: ${x.materials}. Poor inputs lead to stops, waste and work done twice. Remedy: agreed quality, checks at the supplier, and a second source.`,
    `**Machines.** Fact: ${x.machines}. Hours are lost without warning. Remedy: planned maintenance in quiet hours, and spare parts at hand.`,
  ];
  return {
    prompt: {
      text: `${x.firm} ${x.does}. Demand is growing. The board notes that ${x.fact}.\n\n(a) Explain three ways of timing new capacity: before demand, after demand, and along with demand. Say which one fits this firm, and why. (3 marks)\n(b) Before it buys anything, the board asks why the present works stays so far below its design capacity. A visitor notes four facts: ${x.mix}; ${x.people}; ${x.materials}; ${x.machines}. For each fact, name the factor behind it, say how it lowers effective capacity, and suggest a remedy. (4 marks)`,
    },
    conventions: ['Give each point two or three sentences. No figures are needed.'],
    checkpoints: [],
    answer: [
      { text: ['**(a) Timing of capacity**', `1. ${WAY[x.fits]} **This fits the firm:** ${x.because}. The board has noted that ${x.fact}.`, ...others.map((k, i) => `${i + 2}. ${WAY[k]}`)].join('\n') },
      { text: ['**(b) Why effective capacity is low**', ...causes.map((c, i) => `${i + 1}. ${c}`)].join('\n') },
    ],
    guide: [
      step(1, `Part (a): the firm should ${NAMES[x.fits]}, with the reason from the case`),
      step(1, `Part (a): what it means to ${NAMES[others[0] as Way]}, with gain and price`),
      step(1, `Part (a): what it means to ${NAMES[others[1] as Way]}, with gain and price`),
      step(1, 'Part (b): product mix and set-ups, with a remedy'),
      step(1, 'Part (b): people, with a remedy'),
      step(1, 'Part (b): materials, with a remedy'),
      step(1, 'Part (b): machines and maintenance, with a remedy'),
    ],
    watch: [
      'Advice needs the reason from the case. A list of merits alone does not answer the question.',
      'These facts lower effective capacity. Design capacity assumes ideal conditions and does not change.',
      'Remedies at the bottleneck come first. Elsewhere they save cost, but the line gets no faster.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const x = CASES.find((c) => s.prompt.text.startsWith(`${c.firm} `));
  if (!x) return false;
  const answer = s.answer.map((p) => p.text).join('\n');
  const points = answer.split('\n').filter((l) => /^\d\. /.test(l));
  const facts = [x.fact, x.mix, x.people, x.materials, x.machines];
  return facts.every((f) => s.prompt.text.includes(f) && answer.includes(f)) && points.length === 7 && new Set(points).size === 7 && (points[0] ?? '').includes('This fits the firm') && s.checkpoints.length === 0 && s.guide.length === 7 && s.guide.every((g) => g.marks === 1);
}

export const theoryUnit = unitsFor('T03')(4, 'Theory: when to grow, and why a works falls short', 'Lead, lag and match with advice for a firm, then four causes of low effective capacity with remedies', { build, verify });
