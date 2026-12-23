/** C18.d4: theory. Spoilage and rework met in a workshop, and job costing set against batch costing. */
import type { Rng } from '@/generators/rng';
import { pickWorkshop } from '@/generators/C/C18.shared';
import type { DeskSheet } from '../types';
import { unitOf } from './C18.shared';
import { step } from './kit';

interface Event {
  id: string;
  what: string;
  point: string;
  guide: string;
}

/** What happened, kept in groups so that every question holds a normal, a common and an abnormal case. */
const OWN: Event[] = [
  { id: 'design', what: 'A customer’s drawing called for very thin walls, and 6% of the castings cracked, as had been expected. They were sold as scrap.', point: '**Charge this job.** The loss was expected and comes from what this customer asked for. The job bears the cost of the cracked castings less the scrap money, so its good castings each cost a little more.', guide: 'Cracked castings: normal and caused by the job, so the job bears the cost less scrap money' },
  { id: 'finish', what: 'A buyer wanted a mirror finish. As planned in the estimate, every tenth piece had to be polished a second time.', point: '**Charge this job.** The rework was planned and is needed only for this buyer’s finish. The extra polishing is added to the cost sheet of the job.', guide: 'Second polishing: normal rework special to the job, added to its cost sheet' },
];
const COMMON: Event[] = [
  { id: 'wear', what: 'About 1% of pieces are spoiled every month by ordinary tool wear, on whichever job is running.', point: '**Charge works overheads.** The loss is normal, but no job causes it. It would be unfair to load it on the job that was running that day, so all jobs share the net cost through the overhead rate.', guide: 'Tool wear: normal and common to all jobs, so the net cost goes to works overheads' },
  { id: 'touch', what: 'Small scratches are touched up now and then on all kinds of work. This happens in every month.', point: '**Charge works overheads.** This rework is a regular part of running the workshop and may strike any job. All jobs bear it through the overhead rate.', guide: 'Touching up: normal rework common to all jobs, charged to works overheads' },
];
const AVOIDABLE: Event[] = [
  { id: 'drawing', what: 'An operator used an old drawing, and forty pieces had to be scrapped.', point: '**Write it off.** This was a mistake that careful work avoids. The cost of the forty pieces, less any scrap value, goes to the Costing Profit and Loss Account. The customer should not pay for it.', guide: 'Old drawing: abnormal, net cost to the Costing Profit and Loss Account' },
  { id: 'power', what: 'A sudden power failure ruined a full tray of parts in the furnace.', point: '**Write it off.** The loss is an accident and not a cost of making the parts. The cost of the tray, less any scrap value, goes to the Costing Profit and Loss Account.', guide: 'Power failure: abnormal, net cost to the Costing Profit and Loss Account' },
  { id: 'dropped', what: 'A crate was dropped by careless handling, and the pieces in it had to be repaired.', point: '**Write it off.** Rework caused by carelessness is abnormal. The cost of the repair goes to the Costing Profit and Loss Account, and the job shows what it should have cost.', guide: 'Dropped crate: abnormal rework, so its cost goes to the Costing Profit and Loss Account' },
];

const DIFFERENCES = [
  { point: '**The cost unit.** In job costing the cost unit is one customer’s order. In batch costing it is a lot of equal items, and a second step divides the cost of the lot among the good items.', guide: 'Cost unit: one order against a lot of equal items' },
  { point: '**The product.** Jobs differ from one another, because each is made to a customer’s wish. The items of a batch are alike, and are often made for stock or for later use in assembly.', guide: 'Product: made to one customer’s wish against equal items, often for stock' },
  { point: '**The decision on size.** The customer fixes the size of a job. The firm chooses the size of a batch, and so has to weigh set-up cost against carrying cost.', guide: 'Size: fixed by the customer against chosen by the firm, which weighs set-up and carrying cost' },
  { point: '**The use of the cost.** The cost of a job is set against its own price, and helps in later quotations. The cost of an item in a batch is an average, used to value stock and to compare one lot with the next.', guide: 'Use: profit on one order and later quotations against an average cost for stock and comparison' },
];

function build(rng: Rng): DeskSheet {
  const firm = pickWorkshop(rng);
  const avoidable = rng.shuffle(AVOIDABLE).slice(0, 2);
  const events = rng.shuffle([rng.pick(OWN), rng.pick(COMMON), ...avoidable]);
  const chosen = rng.shuffle(DIFFERENCES).slice(0, 3);
  const roman = ['i', 'ii', 'iii', 'iv'];
  return {
    prompt: {
      text: `The cost accountant of ${firm}, a workshop that makes goods to order, meets these four events in one month.\n\n${events.map((e, i) => `(${roman[i]}) ${e.what}`).join('\n')}\n\n(a) State how the cost of each event is treated in the cost books, with the reason. (4 marks)\n(b) The firm plans to make some standard parts in lots, for stock. Explain three ways in which batch costing differs from job costing. (3 marks)`,
    },
    conventions: ['Give each point two or three sentences. No figures are needed.'],
    checkpoints: [],
    answer: [
      { text: ['**(a) Treatment of the four events**', ...events.map((e, i) => `${i + 1}. ${e.point}`)].join('\n') },
      { text: ['**(b) Batch costing against job costing**', ...chosen.map((d, i) => `${i + 1}. ${d.point}`)].join('\n') },
    ],
    guide: [...events.map((e) => step(1, `Part (a): ${e.guide}`)), ...chosen.map((d) => step(1, `Part (b): ${d.guide}`))],
    watch: [
      'Ask two questions of every loss: was it to be expected, and does this one job cause it? The answers decide where it goes.',
      'Name the account or the job **and** give the reason. The treatment alone is only part of the answer.',
      'In part (b) write about both methods in each point. A list of features of batch costing is not a comparison.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const points = s.answer.map((p) => p.text).join('\n').split('\n').filter((l) => /^\d\. /.test(l)).map((l) => l.slice(3));
  const events = [...OWN, ...COMMON, ...AVOIDABLE].filter((e) => s.prompt.text.includes(e.what));
  return (
    s.checkpoints.length === 0 &&
    points.length === 7 &&
    new Set(points).size === 7 &&
    s.guide.length === 7 &&
    s.guide.every((g) => g.marks === 1) &&
    events.length === 4 &&
    events.every((e) => points.includes(e.point)) &&
    /Charge this job/.test(points.join()) && /works overheads/.test(points.join()) && /Write it off/.test(points.join())
  );
}

export const theoryUnit = unitOf(4, 'Theory: spoilage and rework, and batch against job costing', 'Seven separate points in two parts, with reasons', { build, verify });
