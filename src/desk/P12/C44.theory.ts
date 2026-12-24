/** C44.d2: theory. Forecast against budget in the words of the case, what went wrong in a budget process, and one shorter question. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { step, unitsFor } from './kit';

const FIRMS = ['Vaigai Footwear', 'Malwa Bakers', 'Sahyadri Printers', 'Teesta Garments', 'Kesari Furniture', 'Narmada Toys', 'Kaveri Ceramics', 'Ganga Bicycles'] as const;

interface Fault { text: string; name: string; cure: string; guide: string }
const FAULTS: readonly Fault[] = [
  { text: 'The accounts office wrote the budgets of all departments and sent them out on the first day of the year.', name: '**No part in the plan.** The heads had no say, so they do not feel bound, and what they know about the work was not used.', cure: 'Each head should draft the budget of the department, with help from the budget officer.', guide: 'No part in the plan; heads should draft their own budgets' },
  { text: 'Reports that compare results with the budget are ready three months after the end of each month.', name: '**Late reports.** After three months nothing can be put right, and the reasons have been forgotten.', cure: 'A short report with the large gaps should be ready within days.', guide: 'Late reports; short ones within days' },
  { text: 'The works plan to make a third less than the sales side plans to sell, and nobody has noticed.', name: '**Plans not fitted together.** The firm will promise goods that it cannot deliver.', cure: 'A committee of the heads of departments should compare the drafts and start from the key factor.', guide: 'Plans not fitted together; a committee that compares the drafts' },
  { text: 'The managing director says openly that budgets are “paper for the bank” and spends without looking at them.', name: '**No support from the top.** Nobody takes a budget seriously if the head of the firm does not.', cure: 'The managing director should lead the budget committee, keep to the budget and ask about gaps.', guide: 'No support from the top; the head of the firm leads and keeps to the plan' },
  { text: 'Every department was told to raise its output by half with the same people and machines.', name: '**Targets out of reach.** People give up on what they cannot meet, and the plans built on it are wrong.', cure: 'Targets should ask for effort, but the heads should agree that they can be reached.', guide: 'Targets out of reach; targets that ask for effort but can be met' },
  { text: 'Money that is not spent by March is lost to the department, and its next budget is cut by the same sum.', name: '**A reward for waste.** Departments spend the rest in March, whether they need it or not.', cure: 'Savings should be explained and not punished, and part of them may be carried forward.', guide: 'A rule that rewards waste; savings carried forward or not punished' },
  { text: 'Nobody knows who has to answer for the cost of carriage, which is a tenth above the plan.', name: '**Unclear duties.** If no one answers for a cost, no one acts on the gap.', cure: 'An organisation chart and a budget manual should name one person for every budget.', guide: 'Unclear duties; one named person for every budget' },
];

interface End { ask: string; title: string; points: readonly [string, string]; guide: readonly [string, string] }
const ENDS: readonly End[] = [
  {
    ask: '(c) State two factors that decide how long a budget period should be, each with an example. (2 marks)',
    title: '(c) Length of the budget period',
    points: ['**Kind of budget.** New plant is planned over the years that it takes to build and use it, and cash over weeks or months.', '**Pattern of demand.** Where demand changes quickly, as in fashion, a short period is safer. With steady demand a year is suitable.'],
    guide: ['One factor with an example, such as the kind of budget', 'A second factor with an example, such as demand, trade cycle, finance or the accounting year'],
  },
  {
    ask: '(c) A manager expects to sell 10,000 units and puts 8,000 in the budget. What is this called, why does it happen, and how can the firm deal with it? (2 marks)',
    title: '(c) A target set too low',
    points: ['This is **budget slack**. The manager is judged by the budget, so an easy target is safe and may bring a bonus.', 'The firm can compare the figure with past sales, the trend or a survey, and can reward good forecasts as well as high sales.'],
    guide: ['Budget slack, sought because the manager is judged by the target', 'A second source for the figure, or a reward for good forecasts'],
  },
  {
    ask: '(c) Name two ways of forecasting the sales of a product that has never been sold before, and one weak point of each. (2 marks)',
    title: '(c) Forecasting a new product',
    points: ['**A survey of buyers.** People may say that they will buy and then not do so.', '**A trial in one town.** It takes time, shows the product to rivals, and the town may differ from the rest of the country.'],
    guide: ['A survey, or another sound way, with its weak point', 'A trial in one town, or another sound way, with its weak point'],
  },
];

function build(rng: Rng): DeskSheet {
  const faults = rng.shuffle([...FAULTS]).slice(0, 3);
  const end = rng.pick(ENDS);
  return {
    prompt: {
      text: `${rng.pick(FIRMS)} has worked with budgets for two years, and its directors are not happy with them. An adviser notes:\n${faults.map((f, i) => `${i + 1}. ${f.text}`).join('\n')}\n\n(a) One director says: “We have a good sales forecast, so we do not need a budget.” Explain two differences between the two that show why this is wrong. (2 marks)\n(b) For each of the three notes, say what is wrong and suggest a remedy. (3 marks)\n${end.ask}`,
    },
    conventions: ['Give each point one to three sentences. No figures are needed.'],
    checkpoints: [],
    answer: [
      {
        text: [
          '**(a) Forecast and budget**',
          '1. **Aim.** A forecast says what is likely to happen. A budget says what the firm means to achieve, and with what people, material and money.',
          '2. **Duty and control.** A forecast binds nobody. A budget is approved, names the person who answers for it, and is compared with the results. The forecast is only the ground on which the budget is built.',
        ].join('\n'),
      },
      { text: ['**(b) The three notes**', ...faults.map((f, i) => `${i + 1}. ${f.name} ${f.cure}`)].join('\n') },
      { text: [`**${end.title}**`, ...end.points.map((p, i) => `${i + 1}. ${p}`)].join('\n') },
    ],
    guide: [
      step(1, 'Part (a): what is likely against what is to be achieved'),
      step(1, 'Part (a): a budget names who answers for it and serves control, or another sound difference'),
      ...faults.map((f, i) => step(1, `Part (b), note ${i + 1}: ${f.guide.charAt(0).toLowerCase()}${f.guide.slice(1)}`)),
      ...end.guide.map((g) => step(1, `Part (c): ${g.charAt(0).toLowerCase()}${g.slice(1)}`)),
    ],
    watch: [
      'In (a), write about both the forecast and the budget in each point.',
      'In (b), give half of your words to the remedy. A fault without a remedy earns half the mark.',
      'Use the facts of the case and not a list learnt by heart.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const all = s.answer.map((a) => a.text ?? '').join('\n');
  const faults = FAULTS.filter((f) => s.prompt.text.includes(f.text));
  const end = ENDS.find((e) => s.prompt.text.includes(e.ask));
  return s.checkpoints.length === 0 && faults.length === 3 && end !== undefined && faults.every((f) => all.includes(f.name) && all.includes(f.cure)) && end.points.every((p) => all.includes(p));
}

export const theoryUnit = unitsFor('C44')(2, 'A budget process that does not work', 'Forecast against budget, three faults with their remedies, and one shorter question', { build, verify });
