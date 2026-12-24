/** C31.d3: theory. Four activities judged by value with a way to cut each, then activity management or budgeting in three points. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { step, unitsFor } from './kit';

interface Work { does: string; adds: boolean; why: string; cut: string }
interface Works { firm: string; makes: string; driver: string; work: [Work, Work, Work, Work] }

const WORKS: Works[] = [
  {
    firm: 'Kesari Cycles', makes: 'bicycles', driver: 'number of runs',
    work: [
      { does: 'painting the frames', adds: true, why: 'buyers want a good finish and pay for it', cut: 'Reduce: a quicker drying paint' },
      { does: 'carrying frames between two sheds', adds: false, why: 'the frames are no better for the trip', cut: 'Reduce or end the trips by a better layout' },
      { does: 'repainting scratched frames', adds: false, why: 'it puts right a fault made in the works', cut: 'Eliminate: racks that prevent scratches' },
      { does: 'fitting the brakes', adds: true, why: 'the bicycle could not be used without them', cut: 'Share: one kind of brake for all models' },
    ],
  },
  {
    firm: 'Malwa Bakers', makes: 'bread and biscuits', driver: 'number of batches',
    work: [
      { does: 'baking the loaves', adds: true, why: 'it turns dough into what people buy', cut: 'Reduce: full ovens, so that less fuel is used' },
      { does: 'storing flour for six weeks', adds: false, why: 'waiting does nothing for the buyer', cut: 'Reduce: smaller and more regular supplies' },
      { does: 'throwing away burnt trays', adds: false, why: 'buyers get nothing from it', cut: 'Eliminate: timers on the ovens' },
      { does: 'wrapping the bread', adds: true, why: 'buyers want clean bread that keeps', cut: 'Share: one size of wrapper for several kinds' },
    ],
  },
  {
    firm: 'Sahyadri Prints', makes: 'books and posters', driver: 'number of jobs',
    work: [
      { does: 'printing the sheets', adds: true, why: 'this is what the customer has ordered', cut: 'Reduce: less spoiled paper at the start of a run' },
      { does: 'typing each order again into a second computer', adds: false, why: 'the second entry gives the customer nothing', cut: 'Eliminate: link the two computers' },
      { does: 'searching for missing plates', adds: false, why: 'it only delays the job', cut: 'Eliminate: a marked place for every plate' },
      { does: 'binding the books', adds: true, why: 'readers need the pages held together', cut: 'Select: the binding that needs the fewest steps' },
    ],
  },
  {
    firm: 'Teesta Clinics', makes: 'health checks', driver: 'number of patients',
    work: [
      { does: 'examining the patient', adds: true, why: 'it is the service for which patients come', cut: 'Reduce: have the reports ready beforehand' },
      { does: 'asking patients for the same details at three desks', adds: false, why: 'patients gain nothing from the second and third time', cut: 'Eliminate: one record used by all desks' },
      { does: 'repeating tests because samples were mixed up', adds: false, why: 'it corrects a mistake of the clinic', cut: 'Eliminate: labels printed when the sample is taken' },
      { does: 'explaining the results', adds: true, why: 'patients want to understand and would miss it', cut: 'Share: one printed guide for common questions' },
    ],
  },
  {
    firm: 'Narmada Pumps', makes: 'water pumps', driver: 'number of set-ups',
    work: [
      { does: 'putting the pump together', adds: true, why: 'the parts are of no use until they are joined', cut: 'Select: a design with fewer parts' },
      { does: 'checking castings that suppliers send', adds: false, why: 'sound castings would need no check', cut: 'Eliminate: approved suppliers who check at the source' },
      { does: 'keeping finished pumps in a hired store', adds: false, why: 'the pumps do not improve by waiting', cut: 'Reduce: make smaller runs closer to the date of sale' },
      { does: 'packing the pump for transport', adds: true, why: 'buyers want it to arrive unbroken', cut: 'Share: one box for several models' },
    ],
  },
];

const PARTS = {
  manage: (x: Works) => ({
    ask: '(b) “We already have activity based costing, so we already have activity based management.” Comment in three points. (3 marks)',
    title: '**(b) Costing and managing**',
    points: [
      `**Different aims.** Activity based costing finds what activities and products cost. Activity based management uses the figures to change the work. Here it would ask why ${x.firm} should pay for ${x.work[2].does} at all.`,
      '**Two directions.** Doing the same work with fewer resources is an operating step. Choosing other products, prices or customers, so that less costly work is needed, is a strategic one.',
      '**No saving without action.** Costing divides the same total in another way. Money is saved only when activities are cut and the people and space set free are used elsewhere or given up.',
    ],
    guide: ['Costing measures and management acts', 'Doing work better against choosing better work', 'Saving only when freed resources are used or given up'],
  }),
  budget: (x: Works) => ({
    ask: '(b) Next year’s budget of each section is to be last year’s amount plus 5%. Explain in three points what an activity based budget would do in its place. (3 marks)',
    title: '**(b) A budget built from activities**',
    points: [
      `**It starts from the plan.** Planned output of ${x.makes} gives the driver quantities, such as the ${x.driver}. These give the staff, machines and materials needed, and so the money.`,
      `**It questions the work.** Last year plus 5% also pays for ${x.work[1].does}. An activity based budget shows what each activity costs, so managers can ask whether it is needed.`,
      '**It shows spare or missing capacity.** Setting the work planned against what the staff can do tells early where there are too many people or too few.',
    ],
    guide: ['From output to drivers, then to resources and money', 'Shows the cost of work that adds no value, which last year plus 5% would hide', 'Compares work planned with capacity'],
  }),
};

const cap = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
const low = (t: string) => t.charAt(0).toLowerCase() + t.slice(1);

function buildTheory(rng: Rng): DeskSheet {
  const x = rng.pick(WORKS);
  const work = rng.shuffle(x.work);
  const b = PARTS[rng.pick(['manage', 'budget'] as const)](x);
  return {
    prompt: {
      text: `${x.firm} is known for its ${x.makes}. A study of its activities lists: ${work.slice(0, 3).map((w) => w.does).join('; ')}; and ${(work[3] as Work).does}.\n\n(a) Say of each activity whether it adds value for the customer, with a reason, and suggest one way to cut its cost. (4 marks)\n${b.ask}`,
    },
    conventions: ['Name the way of cutting cost: eliminate, select, reduce or share. No figures are needed.'],
    checkpoints: [],
    answer: [
      {
        text: '**(a) Value of the activities**',
        tables: [{ caption: 'Four activities', head: ['Activity', 'Adds value?', 'Reason', 'Way to cut its cost'], rows: work.map((w) => [cap(w.does), w.adds ? 'Yes' : 'No', cap(w.why), w.cut]) }],
      },
      { text: [b.title, ...b.points.map((p, i) => `${i + 1}. ${p}`)].join('\n') },
    ],
    guide: [
      ...work.map((w) => step(1, `Part (a): ${w.does} ${w.adds ? 'adds value' : 'adds no value'}, with a reason, and a sensible way to cut its cost`)),
      ...b.guide.map((g) => step(1, `Part (b): ${low(g)}`)),
    ],
    watch: [
      'Ask whether the **customer** would pay for the work or miss it. What it costs the firm does not matter here.',
      'Work that adds value can be done more cheaply too. It does not have to be stopped.',
      'Other ways of cutting the cost earn the mark if they fit the activity.',
    ],
  };
}

function verifyTheory(s: DeskSheet): boolean {
  const x = WORKS.find((w) => s.prompt.text.startsWith(w.firm));
  const rows = s.answer[0]?.tables?.[0]?.rows ?? [];
  const points = (s.answer[1]?.text ?? '').split('\n').filter((l) => /^\d\. /.test(l));
  return (
    x !== undefined && s.checkpoints.length === 0 && rows.length === 4 && points.length === 3 && s.guide.length === 7 &&
    x.work.every((w) => s.prompt.text.includes(w.does) && rows.some((r) => low(r[0] ?? '') === w.does && r[1] === (w.adds ? 'Yes' : 'No')))
  );
}

export const valueUnit = unitsFor('C31')(3, 'Theory: value added, management and budgets', 'Four activities judged by value, then three points on using activity costs', { build: buildTheory, verify: verifyTheory });
