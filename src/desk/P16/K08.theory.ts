/** K08.d3: a case without figures. A trouble taken through DMAIC, then one of three shorter questions on the same case. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { step, unitsFor } from './kit';

interface Case {
  firm: string;
  what: string;
  trouble: string;
  /** What customers have said that they need. */
  need: string;
  /** What the owner believes and wants to buy at once. */
  belief: string;
  /** Records on the spot from which a real cause can be tested. */
  trace: string;
  goal: string;
  count: string;
  test: string;
  change: string;
  /** What must not get worse, and why it could. */
  harm: string;
  keeper: string;
  /** What one defect does. */
  defect: string;
  /** Something new that the firm plans. */
  fresh: string;
  freshNeed: string;
  options: string;
  pilot: string;
}
const CASES: Case[] = [
  { firm: 'Alakananda Opticians', what: 'grinds lenses for spectacles', trouble: 'many lenses have fine scratches', need: 'Shops say that a lens with a scratch in the middle is useless to them.', belief: 'one of the two polishing machines is worn out', trace: 'The book of the workshop shows for each lens the hour, the machine and the batch of cloth. The cloths are washed on Mondays only.', goal: 'fewer lenses with a scratch in the middle', count: 'lenses with a scratch in the middle, by hour, machine and batch of cloth', test: 'whether scratches rise from Monday to Saturday, as the cloths get dirty, or follow one machine', change: 'cloths washed each day, first at one machine', harm: 'the time for a lens, as cloths must be changed more often', keeper: 'the head of the workshop', defect: 'A scratched lens is ground again. Nobody is hurt.', fresh: 'lenses for divers, which it has never made', freshNeed: 'what divers must be able to see and what pressure the lens must bear', options: 'two or three kinds of glass and frame', pilot: 'a trial with some divers' },
  { firm: 'Brindavan Couriers', what: 'carries parcels in one city', trouble: 'many parcels come after the promised hour', need: 'Shops say that they can plan with a late hour, but not with a broken promise.', belief: 'the riders are too slow and need faster scooters', trace: 'Each parcel is scanned when it reaches the yard, when it leaves it and at the door. Parcels wait at the yard until a whole bag is full.', goal: 'fewer parcels after the promised hour', count: 'the time at the yard and the time on the road for each parcel', test: 'whether late parcels lost their time at the yard or on the road', change: 'bags that leave at a fixed hour, full or not, first in one district', harm: 'the number of trips, as half-full bags may leave the yard', keeper: 'the head of the yard', defect: 'A late parcel means a call and a refund of the fee.', fresh: 'a service for medicines that must be kept cool, which it has never offered', freshNeed: 'how cool, how fast and with what proof the medicines must arrive', options: 'cool boxes, cool vans or small stores in each district', pilot: 'a trial with one chemist' },
  { firm: 'Chandrika Payroll', what: 'works out the pay for forty small firms', trouble: 'many pay slips are wrong', need: 'The client firms say that a wrong amount upsets their staff more than a slip that comes a day later.', belief: 'the clerks are careless and need a stricter supervisor', trace: 'Corrections are kept in a file with the names of clerk and client and the reason. Clients send their hours by letter, by phone and by mail.', goal: 'fewer slips with a wrong amount', count: 'wrong slips by clerk, by client, by reason and by the way in which the hours were sent', test: 'whether errors follow the clerk or the way in which the hours are sent', change: 'one form for the hours, first with five clients', harm: 'the work of the clients, who have to fill in the form', keeper: 'the head of the pay desk', defect: 'A wrong slip is corrected and paid a day later.', fresh: 'pay slips on the phone, which it has never offered', freshNeed: 'what staff want to see, and how their data are kept safe', options: 'an own app, a rented one or a protected page', pilot: 'a trial with the staff of one client' },
  { firm: 'Dhanashree Dairy', what: 'fills curd into cups', trouble: 'many cups hold too little or too much', need: 'Buyers say that they notice a cup that is not full, and shops fear the inspector of weights.', belief: 'the filling head is too old', trace: 'Every hour, one cup is weighed and noted with the temperature of the curd. The cold room is often opened at noon.', goal: 'cups whose weight lies between the limits', count: 'the weight of the cups, with hour and temperature', test: 'whether the weight moves with the temperature of the curd, or is off at all hours, as it would be with a worn filling head', change: 'curd kept at a steady temperature, first on one line', harm: 'the use of power in the cold room', keeper: 'the head of the filling line', defect: 'A cup that is found outside the limits is filled again before it is sold.', fresh: 'curd with fruit in glass jars, which it has never made', freshNeed: 'which taste, size and shelf life buyers want', options: 'fruit below, fruit on top or fruit stirred in', pilot: 'a trial in three shops' },
  { firm: 'Ekaparna Laboratory', what: 'tests water for villages', trouble: 'many reports come late', need: 'Villages say that they need the result within three days, as they drink the water meanwhile.', belief: 'the laboratory needs a second testing machine', trace: 'Each sample carries the time at which it arrived, was tested and was signed. Reports are signed by one person, who is in the office on two days a week.', goal: 'fewer reports that take more than three days', count: 'the hours before the test, in the test and before the signature', test: 'whether the days are lost before the machine or before the signature', change: 'a second person who may sign, first for one group of villages', harm: 'the care with which reports are read before they are signed', keeper: 'the head of the laboratory', defect: 'If a report is late, a village may drink bad water for days.', fresh: 'tests of soil for farmers, which it has never done', freshNeed: 'which questions farmers want to have answered, and by when', options: 'a mobile unit, bags sent by post or collecting points', pilot: 'a trial with the farmers of one village' },
  { firm: 'Gajanan Printers', what: 'prints labels for medicine bottles', trouble: 'many labels are printed out of place', need: 'The makers of medicines say that a dose that cannot be read is a danger.', belief: 'the paper is bad and must be bought elsewhere', trace: 'The operators of both presses note the kind of paper, each new roll and each label out of place. After a new roll, the speed is raised at once.', goal: 'fewer labels on which the dose cannot be read', count: 'labels out of place, by kind of paper and by the time since the last new roll', test: 'whether faults follow the kind of paper or the first minutes after a new roll', change: 'a slow start after each new roll, first on one press', harm: 'the number of labels in an hour', keeper: 'the head of the press room', defect: 'A label that nobody can read can lead to a wrong dose.', fresh: 'labels that change their colour when a medicine gets too warm, which it has never made', freshNeed: 'at which warmth the colour must change, and who must see it', options: 'an ink, a film or a small strip', pilot: 'a trial with one maker of medicines' },
];

interface Part { ask: string; title: string; points: string[]; guide: [string, string, string] }
const SECOND: Record<'roles' | 'level' | 'fresh', (x: Case) => Part> = {
  roles: (x) => ({
    ask: '(b) Which roles of a Six Sigma programme are empty here? Name three, each with a sign from the case, and say what this person would do. (3 marks)',
    title: '(b) Three empty roles',
    points: [
      '**Champion.** No director feels responsible for the project. An upper manager should answer for it, release people and settle quarrels between departments.',
      `**Black belt.** An employee is to lead the project in the evenings. This is the way a green belt works, who helps beside the normal job. A leader with full time is needed until ${x.keeper} takes over the new way.`,
      '**Master black belt.** Nobody in the firm has learned how to work with data. A full-time coach on method would help the leader with counts and tests. A small firm can hire such a person for some days.',
    ],
    guide: ['Champion: no director feels responsible; releases people and clears the way', 'Black belt: led in the evenings only; needs a leader with full time', 'Master black belt: nobody has learned to work with data; coaches on method'],
  }),
  level: (x) => ({
    ask: '(b) The owner writes: “I have read that good firms have 3.4 defects per million. I want this for each of our processes by the end of the year, whatever it costs.” Answer the owner. (3 marks)',
    title: '(b) Answer to the owner',
    points: [
      '**What the figure means.** 3.4 per million stands for level 6. It rests on a rule of thumb: that the mean of a process drifts by 1.5 standard deviations. It is an aim, not a law, and it says nothing without a fixed list of opportunities.',
      `**Not for each process.** The step to the next level must be worth its cost, unless people can come to harm. Here: ${x.defect} ${/dose|bad water/.test(x.defect) ? 'So for this process a very high aim is right, even if it costs more than it saves. For others in the firm, cost and use must be compared.' : 'So the firm should go on as long as a further step saves more than it costs, and then stop.'}`,
      `**Not by the end of the year.** The firm has not even counted its defects per million yet. First comes the rate of today, then a project with a goal that can be reached: ${x.goal}. Later projects can go on from there.`,
    ],
    guide: ['3.4 per million as level 6, with the drift of 1.5 standard deviations or as an aim', 'Cost against use, with what a defect does in this case', 'First the rate of today, then a goal that can be reached, project by project'],
  }),
  fresh: (x) => ({
    ask: `(b) The firm also plans ${x.fresh}. Should it use the same five steps for this? Explain what changes. (3 marks)`,
    title: '(b) Something new',
    points: [
      '**Another way: DMADV.** DMAIC improves a process that exists. Here there is none, so there are no defects to be counted and no causes to be found. The steps are define, measure, analyse, design, verify.',
      `**Measure and analyse mean something else.** To measure is to find out what is critical for the users: ${x.freshNeed}. To analyse is to compare designs: ${x.options}.`,
      `**Design and verify in place of improve and control.** The best idea is worked out in detail. Then ${x.pilot} shows whether it does what it should, before it is handed over to those who will run it.`,
    ],
    guide: ['DMADV, as there is no process yet that could be improved', 'Measure: needs of the users; analyse: several designs compared', 'Design in detail, then verify by a trial and hand over'],
  }),
};

function build(rng: Rng): DeskSheet {
  const x = rng.pick(CASES);
  const kind = rng.pick(['roles', 'level', 'fresh'] as const);
  const b = SECOND[kind](x);
  return {
    prompt: {
      text: `${x.firm} ${x.what}. In its work, ${x.trouble}. ${x.need} ${x.defect} The owner is sure that ${x.belief}, and wants to act at once.\n\n${x.trace} Nobody has looked at these notes yet.\n\nAn employee is to lead a project on the matter in the evenings, beside the normal job. No director feels responsible for it. Nobody in the firm has learned how to work with data.\n\n(a) Take the trouble through the five steps of DMAIC. Say for each step what should be done **here**, and why the owner should not act at once. (4 marks)\n${b.ask}`,
    },
    conventions: ['No figures are needed.'],
    checkpoints: [],
    answer: [
      {
        text: [
          '**(a) The five steps**',
          `1. **Define.** Goal: ${x.goal}. It starts from the customer: ${x.need} One sheet names goal, limits of the project, team and date.`,
          `2. **Measure.** Count ${x.count}. First test whether two people who count get the same result. The rate of today is the starting value.`,
          `3. **Analyse.** The owner’s view is an idea, not a proof. The notes allow a test: ${x.test}. If money is spent before this is known, it may cure nothing.`,
          `4. **Improve.** If the notes confirm it, try ${x.change}. Compare with the rate before. If they do not, the test of other causes goes on.`,
          `5. **Control.** Write down the new way, keep counting and name an owner: ${x.keeper}. Watch also ${x.harm}.`,
        ].join('\n'),
      },
      { text: [`**${b.title}**`, ...b.points.map((p, i) => `${i + 1}. ${p}`)].join('\n') },
    ],
    guide: [
      step(1, `Define: goal taken from the customer (${x.goal}), limits, team, date`),
      step(0.5, 'Measure: what is counted, and the rate of today'),
      step(1, `Analyse: test ${x.test}`),
      step(0.5, 'The owner’s view is not proved, so money could be spent in vain'),
      step(0.5, `Improve on a small scale: ${x.change}`),
      step(0.5, 'Control: standard, further counts and an owner'),
      ...b.guide.map((g) => step(1, g)),
    ],
    watch: [
      'Do not begin with the cure. In DMAIC, causes are proved before anything is bought.',
      'General sentences on quality earn little. Use the notes, the people and the trouble of the case.',
      ...(kind === 'roles' ? ['Another empty role earns the marks too, if a sign from the case fits it.'] : []),
    ],
  };
}

const verify = (s: DeskSheet): boolean => s.checkpoints.length === 0 && s.answer.length === 2 && CASES.some((x) => s.prompt.text.startsWith(x.firm) && s.prompt.text.includes(x.trace) && s.prompt.text.includes(x.defect) && (s.answer[0]?.text ?? '').includes(x.test));

export const dmaicUnit = unitsFor('K08')(3, 'Before money is spent', 'A trouble taken through the five steps of DMAIC, and a second question on roles, on the aim or on something new', { build, verify });
