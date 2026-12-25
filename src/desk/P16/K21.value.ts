/** K21.d2: the cost of two activities in three parts, and two proposals of which one looks larger than it is, since people come in whole posts. */
import { isWhole } from '@/engine/math/money';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { agrees, allText, at, inr, nums, num, patient, pickFirm, rupeeCheck, statement, step, unitsFor } from './K21.kit';

const PAIRS = [
  { a: 'Moving parts', aJobs: 'moves', aPeople: 'loaders', aPlan: 'Setting the machines in the order of the work', b: 'Inspecting', bJobs: 'inspections', bPeople: 'inspectors', bPlan: 'Buying only from suppliers who test their own goods' },
  { a: 'Setting up', aJobs: 'set-ups', aPeople: 'setters', aPlan: 'Planning like jobs one after the other', b: 'Ordering material', bJobs: 'orders', bPeople: 'buyers', bPlan: 'Yearly contracts with one call for each week' },
  { a: 'Counting stock', aJobs: 'counts', aPeople: 'store clerks', aPlan: 'Scanning goods at every door', b: 'Answering complaints', bJobs: 'calls', bPeople: 'advisers', bPlan: 'A clearer guide in every box' },
  { a: 'Correcting invoices', aJobs: 'corrections', aPeople: 'clerks', aPlan: 'One price list for sales and accounts', b: 'Booking repairs', bJobs: 'bookings', bPeople: 'planners', bPlan: 'Regular care of the machines' },
] as const;

interface Act { posts: number; pay: number; each: number; done: number; needed: number; later: number; lease: number; rate: number; keep: number; saved: number; net: number; cut: number }

function draw(rng: Rng): Act | null {
  const [posts, each, rate] = [rng.int(4, 7), rng.step(400, 1500, 100), rng.step(150, 600, 50)];
  const pay = each * rate;
  const can = posts * each;
  const done = can - rng.step(50, Math.min(each - 50, 400), 50);
  const needed = Math.round((done * rng.int(30, 60)) / 100 / 50) * 50;
  const later = done - rng.step(200, done - needed, 50);
  const keep = Math.ceil(later / each);
  const saved = (posts - keep) * pay;
  const lease = rng.step(40_000, 260_000, 20_000);
  if (pay < 200_000 || pay > 480_000 || later <= needed) return null;
  return { posts, pay, each, done, needed, later, lease, rate, keep, saved, net: saved - lease, cut: done - later };
}

function build(rng: Rng): DeskSheet | null {
  const p = rng.pick(PAIRS);
  const [x, y] = [draw(rng), draw(rng)];
  if (!x || !y || x.rate === y.rate) return null;
  const waste = (a: Act) => (a.done - a.needed) * a.rate;
  const idle = (a: Act) => (a.posts * a.each - a.done) * a.rate;
  const apparent = (a: Act) => a.cut * a.rate - a.lease;
  // One proposal pays and one does not, although both seem to pay when the jobs saved are valued at the rate.
  if (apparent(x) < 10_000 || apparent(y) < 10_000 || x.net > 0 === y.net > 0 || Math.abs(x.net) < 15_000 || Math.abs(y.net) < 15_000) return null;
  if (![waste(x), waste(y), idle(x), idle(y)].every((v) => isWhole(v)) || waste(x) === waste(y)) return null;
  const good = x.net > 0 ? { a: x, jobs: p.aJobs, people: p.aPeople, plan: p.aPlan, name: p.a } : { a: y, jobs: p.bJobs, people: p.bPeople, plan: p.bPlan, name: p.b };
  const bad = x.net > 0 ? { a: y, jobs: p.bJobs, people: p.bPeople, plan: p.bPlan, name: p.b } : { a: x, jobs: p.aJobs, people: p.aPeople, plan: p.aPlan, name: p.a };
  // How many more jobs would have to go before a further post is free.
  const further = bad.a.later - (bad.a.keep - 1) * bad.a.each;
  if ((bad.a.keep - 1) * bad.a.each < bad.a.needed) return null;
  const col = (a: Act) => [`${a.posts} at ${inr(a.pay)}`, num(a.each), num(a.done), num(a.needed)];
  const [cx, cy] = [col(x), col(y)];

  return {
    prompt: {
      text: `${pickFirm(rng)} has studied two activities. The people who do them are employed for the whole year, and one group cannot do the work of the other. People who are no longer needed would fill posts elsewhere in the firm that are vacant now.\n\nThere are two proposals, and the firm may take one, both or none:\n- **${p.aPlan}** costs ${inr(x.lease)} a year and brings the ${p.aJobs} down to ${num(x.later)}.\n- **${p.bPlan}** costs ${inr(y.lease)} a year and brings the ${p.bJobs} down to ${num(y.later)}.\n\nThe works accountant values each job that falls away at its activity rate and recommends both.\n\n(a) Split the yearly cost of each activity into work that adds value, work that adds no value, and unused capacity.\n(b) What would each proposal really save or cost in a year?\n(c) Advise the firm on both proposals, and explain where the accountant went wrong.`,
      tables: [
        {
          head: ['Per year', p.a, p.b],
          rows: [
            ['People and their pay', cx[0]!, cy[0]!],
            ['Jobs that one person can do', cx[1]!, cy[1]!],
            ['Jobs done', cx[2]!, cy[2]!],
            ['Jobs that the customer needs', cx[3]!, cy[3]!],
          ],
        },
      ],
    },
    conventions: ['Pay is the only cost of the activities. Rates are set on practical capacity: the jobs that all people together can do.'],
    checkpoints: [
      rupeeCheck('wasteA', `${p.a}: cost of work that adds no value`, waste(x), 'Pay of one person ÷ jobs that one person can do gives the rate. Then take the jobs done beyond those needed.'),
      rupeeCheck('wasteB', `${p.b}: cost of work that adds no value`, waste(y), 'Pay of one person ÷ jobs that one person can do gives the rate. Then take the jobs done beyond those needed.'),
      rupeeCheck('idle', 'Cost of unused capacity in both activities together', idle(x) + idle(y), 'Jobs that all people can do, less jobs done, at the rate of each activity.', (own) => (x.posts * x.each - x.needed) * x.rate + (y.posts * y.each - y.needed) * y.rate - (own.wasteA ?? 0) - (own.wasteB ?? 0)),
      rupeeCheck('gross', `Pay saved by the proposal that pays (${good.name})`, good.a.saved, 'How many people are needed for the jobs that remain? Round up.'),
      rupeeCheck('net', 'What this proposal saves in a year after its cost', good.a.net, 'Pay saved, less the yearly cost of the proposal.', (own) => (own.gross ?? 0) - good.a.lease),
      rupeeCheck('loss', `What the other proposal (${bad.name}) costs in a year, all in all`, -bad.a.net, 'Pay saved in whole posts, set against the yearly cost of the proposal.'),
    ],
    answer: [
      {
        text: `**(a) Three parts of the cost**\nRates: ${inr(x.pay)} ÷ ${num(x.each)} = ${inr(x.rate)} for ${p.a.toLowerCase()}, and ${inr(y.pay)} ÷ ${num(y.each)} = ${inr(y.rate)} for ${p.b.toLowerCase()}.`,
        tables: [
          statement('Cost of the two activities (₹)', [p.a, p.b], [
            [`Adds value: ${num(x.needed)} and ${num(y.needed)} jobs`, x.needed * x.rate, y.needed * y.rate],
            [`Adds no value: ${num(x.done - x.needed)} and ${num(y.done - y.needed)} jobs`, waste(x), waste(y)],
            [`Not used: room for ${num(x.posts * x.each - x.done)} and ${num(y.posts * y.each - y.done)} jobs`, idle(x), idle(y)],
            ['**Pay of the year**', x.posts * x.pay, y.posts * y.pay],
          ]),
        ],
      },
      { text: `Unused capacity together: ${inr(idle(x))} + ${inr(idle(y))} = ${inr(idle(x) + idle(y))}.` },
      {
        text: '**(b) What the proposals change**',
        tables: [
          statement('Yearly effect (₹)', [p.a, p.b], [
            ['People needed for the jobs that remain', `${num(x.later)} ÷ ${num(x.each)}: ${x.keep}`, `${num(y.later)} ÷ ${num(y.each)}: ${y.keep}`],
            ['Posts that become free', x.posts - x.keep === 0 ? 'None' : String(x.posts - x.keep), y.posts - y.keep === 0 ? 'None' : String(y.posts - y.keep)],
            ['Pay saved', x.saved, y.saved],
            ['Less: Cost of the proposal', x.lease, y.lease],
            ['**Saving or (cost)**', x.net, y.net],
          ]),
        ],
      },
      {
        text: [
          '**(c) Advice**',
          `1. **Take “${good.plan}”.** ${good.a.posts - good.a.keep === 1 ? 'One post becomes free' : `${good.a.posts - good.a.keep} posts become free`}, and ${inr(good.a.net)} a year remain after its cost. This holds only if the ${good.people} really move to the vacant posts.`,
          `2. **Leave “${bad.plan}” for now.** It takes ${num(bad.a.cut)} ${bad.jobs} away, but ${bad.a.posts === bad.a.keep ? 'every post is still needed' : `only ${bad.a.posts - bad.a.keep === 1 ? 'one post becomes' : `${bad.a.posts - bad.a.keep} posts become`} free`}. It would cost ${inr(-bad.a.net)} more than it saves.`,
          `3. **The slip.** The accountant valued ${num(bad.a.cut)} jobs at ${inr(bad.a.rate)}, or ${inr(bad.a.cut * bad.a.rate)}. But people are paid by the year. Jobs that fall away turn work into unused capacity, and money is saved only when a whole post is free.`,
          `4. **What would change the advice.** If ${num(further)} further ${bad.jobs} could be avoided, one more post would be free, worth ${inr(bad.a.pay)}. ${bad.a.pay + bad.a.net > 0 ? 'Then this proposal would pay as well.' : 'Even then the proposal would not pay at its present cost.'} A use for the free hours would count in its favour too.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Rates of ${inr(x.rate)} and ${inr(y.rate)} on practical capacity`),
      step(1, `Work without value: ${inr(waste(x))} and ${inr(waste(y))}`),
      step(1, 'Work that adds value and unused capacity shown, and each column adding to the pay'),
      step(1, `People needed after each proposal, rounded up: ${x.keep} and ${y.keep}`),
      step(1, `Saving of ${inr(good.a.net)} from one proposal and cost of ${inr(-bad.a.net)} from the other`),
      step(1, 'Advice on each of the two proposals, with the condition that free people get other work'),
      step(1, 'The slip explained: jobs at the rate are not cash, as people come in whole posts'),
    ],
    watch: [
      'Do not add unused capacity to the work without value. The two need different cures.',
      'Round the number of people up, never to the nearest.',
      'The two proposals do not touch each other, so judge each by itself.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const read = (c: number) => {
    const [posts = NaN, pay = NaN] = nums(s, 0, 0, c);
    return { posts, pay, each: at(s, 0, 1, c), done: at(s, 0, 2, c), needed: at(s, 0, 3, c) };
  };
  const lines = [...s.prompt.text.matchAll(/costs ₹ ([\d,]+) a year and brings the .+? down to ([\d,]+)\./g)].map((m) => [m[1], m[2]].map((t) => Number(t!.replace(/,/g, ''))) as [number, number]);
  const acts = [1, 2].map((c, i) => {
    const a = read(c);
    const [lease, later] = lines[i]!;
    let keep = 0;
    while (keep * a.each < later) keep += 1;
    return { ...a, lease, waste: ((a.done - a.needed) * a.pay) / a.each, idle: a.posts * a.pay - (a.done * a.pay) / a.each, saved: (a.posts - keep) * a.pay };
  });
  const [x, y] = acts as [(typeof acts)[0], (typeof acts)[0]];
  const [good, bad] = x.saved > x.lease ? [x, y] : [y, x];
  // No post is free already today, and the plans cannot help each other.
  if (acts.some((a) => (a.posts - 1) * a.each >= a.done) || bad.saved > bad.lease || good.saved < good.lease) return false;
  return allText(s).includes('Take “') && agrees(s, { wasteA: x.waste, wasteB: y.waste, idle: x.idle + y.idle, gross: good.saved, net: good.saved - good.lease, loss: bad.lease - bad.saved });
}

export const valueUnit = unitsFor('K21')(2, 'Two proposals against needless work', 'The cost of two activities in three parts, what two proposals really save, and why jobs saved are not money saved', { build: patient(build, 4000), verify });
