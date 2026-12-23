/** C14.d2: theory. Four doubtful items under standards 13 to 24, and a short note. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { inr, pickFirm, step, unitsFor } from './kit';

interface Doubt {
  text: (amount: string) => string;
  name: string;
  answer: string;
  guide: string;
}

const DOUBTS: Doubt[] = [
  { name: 'Burial of ash', text: (a) => `The licence obliges the firm to bury the ash of this year after three years, at a cost estimated at ${a}.`, answer: 'It is included in pollution control cost now. The duty is binding, and the ash of this year is its cause (CAS 14). The basis of the estimate is disclosed.', guide: 'Burial of ash: estimated and included now, as it is certain and caused this year (CAS 14)' },
  { name: 'A law under debate', text: (a) => `A bill under debate may force the firm to fit new filters for ${a}.`, answer: 'It is not a cost yet. The law does not exist, so the outlay is neither certain nor measurable (CAS 14).', guide: 'New filters: no cost until certain and measurable (CAS 14)' },
  { name: 'Warranty', text: (a) => `Repairs under warranty on the goods sold this year are expected to cost ${a} next year.`, answer: 'The estimate is included in the selling overheads of this year, because the sales of this year cause it (CAS 15).', guide: 'Warranty: estimated and included in the selling overheads of the year of sale (CAS 15)' },
  { name: 'Revaluation', text: (a) => `The books revalued the plant, and this raised the depreciation of the year by ${a}.`, answer: 'The extra charge is not assigned to products. A revaluation does not change what was paid for the plant (CAS 16).', guide: 'Revaluation: extra depreciation left out of product cost (CAS 16)' },
  { name: 'Interest on a new plant', text: (a) => `${a} was paid as interest on a loan for a plant that is still being built and will take another year.`, answer: 'It is added to the cost of the plant, which is a qualifying asset. It is not charged to the goods sold this year (CAS 17).', guide: 'Interest on the new plant: added to the cost of the qualifying asset (CAS 17)' },
  { name: 'Unrelated research', text: (a) => `${a} was spent on research that has no link with any present product or process.`, answer: 'It is not a part of product cost. It is shown in the reconciliation statement, because no present product gains from it (CAS 18).', guide: 'Unrelated research: shown in the reconciliation statement only (CAS 18)' },
  { name: 'Brand royalty', text: (a) => `${a} was paid, as a percentage of sales, for the use of a famous brand name.`, answer: 'It is a cost of sales and not of production. The name helps to sell the goods, but not to make them (CAS 20).', guide: 'Brand royalty: a cost of sales, not of production (CAS 20)' },
  { name: 'Rework', text: (a) => `The quality department wants to add ${a}, spent on repairing faulty goods, to quality control cost.`, answer: 'It is not quality control cost, which consists of prevention and appraisal (CAS 21). Normal rework is a part of the cost of making the goods.', guide: 'Rework: not quality control cost, which is prevention and appraisal (CAS 21)' },
  { name: 'Sale of old machines', text: (a) => `Old machines were sold at a profit of ${a}.`, answer: 'It is other income and stays out of the profit as per cost accounts, because it does not come from operations (CAS 24).', guide: 'Sale of machines: other income, left out of the costing profit (CAS 24)' },
];

const NOTES = [
  {
    ask: '(b) State the three methods of sharing joint cost under CAS 19, and say when each is suitable. (3 marks)',
    title: '(b) Three methods of sharing joint cost',
    points: [
      '**Physical units.** The cost is shared by weight, volume or number at the split-off point. It suits products that are alike and have similar prices.',
      '**Net realisable value at split-off.** The basis is the sales value less the cost after split-off. It suits products whose prices differ widely, as each bears cost by its power to earn.',
      '**Technical estimates.** An expert fixes the shares from the nature of the process. It suits cases where there is no common unit and no price at split-off.',
    ],
    guide: ['physical units, suitable for similar products', 'net realisable value at split-off, suitable where prices differ', 'technical estimates, suitable where no common unit or price exists'],
  },
  {
    ask: '(b) Explain the standard stripping ratio, the current ratio and advance stripping, and state which ratio is used to charge the ore of a developed mine. (3 marks)',
    title: '(b) Terms of overburden removal',
    points: [
      '**Standard stripping ratio**: total overburden in m³ to be removed over the life of the mine, divided by the total ore in tonnes. The ore of each year is charged at this ratio, so that a tonne bears an even cost.',
      '**Current ratio**: the same for a single year. The rock removed is adjusted for advance stripping at the start and at the end. The gap from the standard is explained in the reconciliation statement.',
      '**Advance stripping**: overburden removed beyond what the ore raised so far needs. It uncovers the ore of later periods.',
    ],
    guide: ['standard stripping ratio, and its use for the charge', 'current ratio, adjusted for advance stripping', 'advance stripping as removal for later ore'],
  },
  {
    ask: '(b) How does the cost of a service centre differ when it serves a unit of the same company, a group company and an outsider? (3 marks)',
    title: '(b) Cost of a service for three kinds of user',
    points: [
      '**A unit of the same company** bears the cost of the centre and the cost of taking the service to it. General management is not added, because the service never leaves the company.',
      '**A group company** bears administrative overheads as well, because it is a separate company that is being served.',
      '**An outsider** bears marketing overheads too, because the service is sold. What outsiders pay is then deducted from the cost of the centre. Finance cost is left out in all three cases.',
    ],
    guide: ['own unit: cost of the centre with distribution', 'group company: administrative overheads added', 'outsider: marketing overheads added, and the recovery deducted from the centre'],
  },
];

function build(rng: Rng): DeskSheet {
  const four = rng.shuffle(DOUBTS).slice(0, 4);
  const note = rng.pick(NOTES);
  const amounts = four.map(() => inr(rng.step(40_000, 6_00_000, 10_000)));
  return {
    prompt: {
      text: `${pickFirm(rng)} is preparing its cost statement for the year ended 31 March 2026. Four points are in doubt:\n\n${four.map((d, i) => `${i + 1}. ${d.text(amounts[i] as string)}`).join('\n')}\n\n(a) State how the Cost Accounting Standards treat each point, with the reason. (4 marks)\n${note.ask}`,
    },
    conventions: ['Name the standard if you remember its number. The treatment and the reason matter more.', 'Two or three sentences for each point are enough.'],
    checkpoints: [],
    answer: [
      { text: ['**(a) Treatment of the four points**', ...four.map((d, i) => `${i + 1}. **${d.name}, ${amounts[i]}.** ${d.answer}`)].join('\n') },
      { text: [`**${note.title}**`, ...note.points.map((p, i) => `${i + 1}. ${p}`)].join('\n') },
    ],
    guide: [...four.map((d) => step(1, `Part (a): ${d.guide}`)), ...note.guide.map((g) => step(1, `Part (b): ${g}`))],
    watch: [
      'State the treatment first, then the reason in one sentence.',
      'Say where an item goes, if it goes somewhere else: to an asset, to the cost of sales or to the reconciliation statement.',
      'In part (b) keep to three separate points. One long paragraph hides what you know.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const lines = s.answer.flatMap((p) => p.text.split('\n')).filter((l) => /^\d\. /.test(l));
  const used = DOUBTS.filter((d) => s.answer[0]?.text.includes(d.answer));
  return s.checkpoints.length === 0 && lines.length === 7 && used.length === 4 && used.every((d) => s.guide.some((g) => g.text.endsWith(d.guide))) && NOTES.some((x) => s.prompt.text.endsWith(x.ask) && s.answer[1]?.text.includes(x.title)) && s.guide.length === 7;
}

export const theoryUnit = unitsFor('C14')(2, 'Theory: four doubtful points and a short note', 'Seven short points, each with a reason', { build, verify });
