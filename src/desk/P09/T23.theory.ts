/** T23.d1: theory. The phases of a project described for one firm, then one of four shorter questions in three points. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { step, unitsFor } from './kit';

interface Scene {
  firm: string;
  /** What is to be done: 'open a planetarium'. */
  aim: string;
  feasible: string;
  parts: string;
  make: string;
  check: string;
  close: string;
  risk: string;
  /** Two activities that follow each other in the chart. */
  pair: [string, string];
  standard: string;
  test: string;
  sound: string;
  fault: string;
}

const SCENES: Scene[] = [
  { firm: 'Chandrika Sky House', aim: 'open a planetarium', feasible: 'whether enough schools would come', parts: 'dome, projector, seats and shows', make: 'builders raise the dome and technicians install the projector', check: 'the dome is two weeks late, so a second crew is hired', close: 'the building is handed over to the team that will run the shows', risk: 'the projector is held up at the port', pair: ['raise the dome', 'print the tickets'], standard: 'how sharp a star must look on the dome', test: 'measuring the picture of 50 stars on the finished dome', sound: 'an expert confirms the method of joining the panels', fault: 'after three leaking joints, the way of sealing is changed' },
  { firm: 'Barak Valley Hospital', aim: 'set up an eye clinic', feasible: 'whether patients and doctors can be found for it', parts: 'rooms, instruments, staff and licences', make: 'rooms are fitted out and nurses are trained', check: 'the instruments are late, so the training is moved forward', close: 'the clinic is handed over to its head doctor', risk: 'the licence comes a month later than hoped', pair: ['paint the rooms', 'train the nurses'], standard: 'how clean the air of the operating room must be', test: 'measuring the dust in the finished operating room', sound: 'an outside expert confirms the cleaning procedure', fault: 'after two bad readings, the order of the cleaning steps is changed' },
  { firm: 'Meghna Folk Museum', aim: 'put its collection on the internet', feasible: 'whether the benefit to schools is worth the cost', parts: 'photographs, texts, website and rights', make: 'photographers take pictures of 4,000 objects and writers describe them', check: 'only 200 pictures a week are taken instead of 300, so a second camera is hired', close: 'the website is handed over to the team of the museum', risk: 'the rights to some pictures cannot be cleared', pair: ['take the pictures', 'write the texts'], standard: 'how true the colours of a picture must be', test: 'comparing 100 finished pictures with the objects', sound: 'a specialist confirms the way in which the lamps are set', fault: 'after many yellow pictures, the lamps are set anew each morning' },
  { firm: 'Sundar Island Ferries', aim: 'change its boats over to electric engines', feasible: 'whether the saving of diesel pays for the batteries', parts: 'engines, batteries, charging points and training', make: 'the engines are built in and the charging points are set up', check: 'the power line is a month late, so the first boat gets a generator', close: 'the boats and their manuals are handed over to the crews', risk: 'the maker of the batteries fails to deliver', pair: ['build in the engines', 'train the crews'], standard: 'how long a boat must run on one charge', test: 'timing each finished boat on a full run', sound: 'an inspector confirms the way in which the batteries are fixed', fault: 'after two loose cables, a new kind of plug is used' },
  { firm: 'Himgiri Trekking School', aim: 'build a mountain hut for 40 guests', feasible: 'whether water can be found and guests would climb so high', parts: 'ground, walls, roof, water and power', make: 'mules carry up the timber and carpenters raise the walls', check: 'snow has cost ten days, so the carpenters work in two shifts', close: 'the hut is handed over to the family that will run it', risk: 'the path is blocked by a landslide', pair: ['raise the walls', 'lay the water pipe'], standard: 'how much snow the roof must bear', test: 'loading the finished roof with sacks of sand', sound: 'an engineer confirms the way of joining the beams', fault: 'after a cracked beam, the timber is dried for two weeks longer' },
  { firm: 'Kaveri Seed Trust', aim: 'open a seed bank for old kinds of rice', feasible: 'whether farmers would bring seeds and take them out again', parts: 'cold rooms, jars, records and farmers’ meetings', make: 'the cold rooms are built and the first 500 kinds are collected', check: 'the collecting is behind, so three more villages are visited', close: 'the bank and its records are handed over to the farmers', risk: 'a power cut spoils the first seeds', pair: ['build the cold rooms', 'hold the meetings'], standard: 'how many of 100 seeds must still sprout after a year', test: 'letting 100 seeds from each jar sprout', sound: 'a scientist confirms the way of drying the seeds', fault: 'after mouldy jars, the seeds are dried for two more days' },
  { firm: 'Dhruva Community Radio', aim: 'hold a music festival of three days', feasible: 'whether sponsors and visitors can be won', parts: 'stage, artists, tickets and safety', make: 'the stage is built and the artists rehearse', check: 'ticket sales lag behind, so more posters are put up', close: 'the field is given back clean and all bills are settled', risk: 'heavy rain floods the field', pair: ['build the stage', 'sell the tickets'], standard: 'how well the last row must hear', test: 'measuring the sound in the last row before the first concert', sound: 'a sound engineer confirms the way of placing the loudspeakers', fault: 'after an echo in two rehearsals, the loudspeakers are placed in a new order' },
  { firm: 'Aravind Toy Works', aim: 'bring a wooden building set to the market', feasible: 'whether parents would pay its price', parts: 'design, tools, packing and advertising', make: 'the tools are built and the first 1,000 sets are cut', check: 'the boxes are dearer than planned, so a simpler print is chosen', close: 'the set is handed over to normal production and sales', risk: 'a rival brings out a cheaper set first', pair: ['build the tools', 'print the boxes'], standard: 'how smooth each piece must be for small hands', test: 'checking 200 finished pieces for splinters', sound: 'a testing house confirms the way of sanding the pieces', fault: 'after rough edges in one lot, the sanding belt is changed twice as often' },
];

interface Part { ask: string; title: string; points: string[]; guide: string[] }

const phases = (x: Scene): Part => ({
  ask: '(a) Describe the phases of this project from the first idea to its end. Say for each what is done in it, with an example from the project, and name the main documents. (4 marks)',
  title: '(a) The phases',
  points: [
    `**Initiation.** It is studied whether the project is feasible and worth its money, here ${x.feasible}. If so, the project charter is signed, with goals, scope, stakeholders, main risks and an outline budget.`,
    `**Planning.** The statement of work describes what will be delivered. The work breakdown structure splits it into parts: ${x.parts}. Tasks get times, costs and people, and plans for risks, changes and communication are made. The agreed plan is the baseline.`,
    `**Execution, with monitoring and control beside it.** The team makes what was promised: ${x.make}. All the time, progress is compared with the baseline and gaps are corrected. Example: ${x.check}.`,
    `**Closure.** The result is accepted: ${x.close}. Documents are filed, accounts are closed, and lessons are written down for the next project.`,
  ],
  guide: ['Initiation: feasibility and the charter, with an example', 'Planning: statement of work, breakdown, timeline and further plans, with an example', 'Execution, and monitoring and control at the same time, with an example', 'Closure: handover, documents and lessons, with an example'],
});

const ENDS: Record<'limits' | 'gantt' | 'quality' | 'software', (x: Scene) => Part> = {
  limits: (x) => ({
    ask: '(b) Halfway through, a sponsor asks for more to be delivered, with the same date and the same budget. Explain in three points what this means and how the manager should deal with it. (3 marks)',
    title: '(b) A wish for more',
    points: [
      '**The limits hang together.** Time, cost, scope and quality are the constraints of a project. If the scope grows while time and cost stay fixed, quality is likely to suffer.',
      `**Work out the effect first.** The manager finds out what the wish costs in days and rupees, and what it does to the standard, here ${x.standard}.`,
      '**Decide in an orderly way.** The wish goes through the change management plan. The people who are named there agree to it, with more time or money, or refuse it. If they agree, plan and baseline are revised.',
    ],
    guide: ['Four constraints that depend on each other', 'Effect on time, cost and quality worked out before any promise', 'Decision by the right people through the change plan, and a revised plan'],
  }),
  gantt: (x) => ({
    ask: '(b) The team wants to use a Gantt chart. Explain in three points how it is read, what it is good at and what it does not show. (3 marks)',
    title: '(b) The Gantt chart',
    points: [
      '**Reading.** Time runs from left to right, and the activities are listed from top to bottom. The position and the length of a bar show when an activity starts and how long it takes. A filled part shows the work done.',
      '**Strengths.** It is quickly drawn, and everybody can read it. Plan and progress stand in one picture. Drawn by work centres, it shows who has too much to do.',
      `**Limits.** It does not show clearly what depends on what: if “${x.pair[1]}” follows “${x.pair[0]}”, this may be need or chance. It does not show how uncertain the times are, and it has to be updated after each change.`,
    ],
    guide: ['Axes, position and length of the bars', 'Two strengths, such as easy reading and progress in the same picture', 'Two limits, such as missing links and no sign of uncertainty'],
  }),
  quality: (x) => ({
    ask: '(b) Distinguish quality assurance, quality control and quality improvement, with an example of each from this project. (3 marks)',
    title: '(b) Three processes of quality',
    points: [
      `**Quality assurance** gives evidence that the way of working is fit to reach the quality promised. It looks at the process. Example: ${x.sound}.`,
      `**Quality control** compares actual results with the goal and acts on a shortfall. Example: ${x.test}.`,
      `**Quality improvement** changes the way of working, so that a gap does not come back. Example: ${x.fault}.`,
    ],
    guide: ['Assurance: evidence on the process, with an example', 'Control: results compared with the goal, with an example', 'Improvement: process changed to close a gap, with an example'],
  }),
  software: (x) => ({
    ask: '(b) A director says: “We have bought project software, so we need no plan of our own.” Answer in three points. (3 marks)',
    title: '(b) Software and plan',
    points: [
      '**What the software does.** From tasks, times, links and calendars it works out dates and the critical tasks. From hours and rates it works out costs, and it compares progress with the baseline.',
      `**What has to come from the team.** Which tasks are needed for ${x.parts}, how long they take and what depends on what: the software knows none of this. If a task is forgotten, no bar shows it.`,
      `**A schedule is only a part of the plan.** A plan also says why the project is done, how good the result must be, who is told what, and what to do if ${x.risk}.`,
    ],
    guide: ['Dates, critical tasks, costs and comparison worked out by the software', 'Tasks, times and links have to be given by people', 'Schedule as one part of the plan, beside scope, quality, risk and communication'],
  }),
};

const lower = (g: string) => `${g.charAt(0).toLowerCase()}${g.slice(1)}`;

function build(rng: Rng): DeskSheet {
  const x = rng.pick(SCENES);
  const a = phases(x);
  const b = ENDS[rng.pick(['limits', 'gantt', 'quality', 'software'] as const)](x);
  const list = (p: Part) => ({ text: [`**${p.title}**`, ...p.points.map((t, i) => `${i + 1}. ${t}`)].join('\n') });
  return {
    prompt: { text: `${x.firm} wants to ${x.aim}. The work has never been done there before.\n\n${a.ask}\n${b.ask}` },
    conventions: ['Give each point two to four sentences. No figures are needed. Other fitting examples are as good as those in the answer.'],
    checkpoints: [],
    answer: [list(a), list(b)],
    guide: [...a.guide.map((g) => step(1, `Part (a): ${g}`)), ...b.guide.map((g) => step(1, `Part (b): ${lower(g)}`))],
    watch: [
      'Do not place monitoring and control after the execution. The two go on side by side.',
      'Keep the documents apart: the charter allows the project, the statement of work describes the result, the breakdown lists the work.',
      'Use examples from this project. A list of terms alone does not show that you can apply them.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const x = SCENES.find((v) => s.prompt.text.startsWith(`${v.firm} wants to ${v.aim}.`));
  const points = s.answer.flatMap((p) => p.text.split('\n')).filter((l) => /^\d\. /.test(l));
  return x !== undefined && s.checkpoints.length === 0 && points.length === 7 && new Set(points).size === 7 && s.guide.length === 7 && s.guide.every((g) => g.marks === 1) && points.some((p) => p.includes(x.feasible));
}

export const theoryUnit = unitsFor('T23')(1, 'Theory: a project from idea to handover', 'The phases with their documents, then three points on limits, charts, quality or software', { build, verify });
