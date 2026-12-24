/** K31.d4: a case without calculations. Which tool answers which question of a board, and what is wrong with the way a yearly plan was made. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { step, unitsFor } from './kit';

interface Ask {
  ask: string;
  tool: 'Budgetary control' | 'Standard costing' | 'Control ratios';
  why: string;
}
interface Case {
  firm: string;
  story: string;
  asks: readonly [Ask, Ask, Ask, Ask];
  /** Three weaknesses of the draft plan, each with the step that puts it right. */
  faults: readonly (readonly [string, string])[];
  facts: readonly string[];
  watch: string;
}

const CASES: readonly Case[] = [
  {
    firm: 'Champavati Cycles',
    story: 'It makes one model of bicycle in long runs, and has budgets but no standards. For next year the finance head took this year’s costs, added 6% to each, and then entered the sales that lead to a profit “that looks good”. The sales office heard of the figure of 40,000 bicycles from the printed budget. The paint shop can paint 34,000. Owners have put ₹ 6 crore into the firm, but nobody has asked them what they expect.',
    asks: [
      { ask: 'Why did steel cost more for each bicycle: price or waste?', tool: 'Standard costing', why: 'It needs a standard price and a standard quantity for one bicycle. The gap can then be split into price and usage. The budget shows only that more was spent.' },
      { ask: 'Will there be enough cash in the months before the festival season?', tool: 'Budgetary control', why: 'A cash budget sets receipts against payments month by month. A standard for a bicycle says nothing about dates.' },
      { ask: 'Did we lose output in May because of the days, the hours or the pace?', tool: 'Control ratios', why: 'The calendar, capacity and efficiency ratios separate the three, and multiply to the activity ratio.' },
      { ask: 'Did the advertising department keep to its sum?', tool: 'Budgetary control', why: 'Advertising has a total for the year, and one head who answers for it. It is not a cost of making one bicycle.' },
    ],
    faults: [
      ['The goal was not set first.', 'Ask what return the owners want on their ₹ 6 crore. This gives the profit that the plan has to reach, in place of one that “looks good”.'],
      ['The sales were made to fit.', 'The sales office must estimate what buyers will take, with prices and rivals. It should not learn the figure from the printed budget.'],
      ['The limit of the plant was left out.', 'The paint shop can paint 34,000 bicycles, and the plan needs 40,000. The plan must keep to the limit, or hold the cost of more paint capacity.'],
    ],
    facts: ['steel', '6 crore', '34,000', 'sales office', 'advertising'],
    watch: 'The figure of 40,000 cannot be reached at all. Say so, with the fact that shows it.',
  },
  {
    firm: 'Mrignayani Sarees',
    story: 'Its looms weave a few designs again and again, with a standard of yarn and hours for each. There are no budgets, as the owner says that “standards are enough”. Last year every saree kept to its standard, and yet the firm made a loss: rent, design and showrooms cost far more than anyone had expected. For next year the owner wants to sell as many sarees as last year, but writes down a profit twice that of the best year. The only step named is to stop the training of young weavers. The yarn dealer has already announced higher prices.',
    asks: [
      { ask: 'How much may the showrooms spend in the year?', tool: 'Budgetary control', why: 'A budget gives each showroom a sum for the period. A standard for a saree cannot hold it.' },
      { ask: 'Is more yarn used in a saree than there should be?', tool: 'Standard costing', why: 'The standard gives the yarn for each design. The usage variance shows the gap in rupees.' },
      { ask: 'Which part of the hours planned for the looms was really worked?', tool: 'Control ratios', why: 'The capacity ratio compares the hours worked with the hours budgeted, and it can be compared month by month.' },
      { ask: 'Can the firm pay for two more looms next year?', tool: 'Budgetary control', why: 'Capital spending has to be planned in totals, together with the cash of the year. Cost per saree does not show it.' },
    ],
    faults: [
      ['The profit is a wish without a way.', 'The units are those of last year. The plan must show which prices, volumes or costs lead to twice the profit of the best year.'],
      ['A cost of the future is cut to help one year.', 'Training is spending that can be chosen freely. If young weavers are not trained, the looms will lack hands later. Look at rent and showrooms first, where the loss arose.'],
      ['A known change is left out.', 'The dealer has announced higher prices for yarn. The standards must be brought up to date before the cost of the plan is worked out.'],
    ],
    facts: ['yarn', 'showrooms', 'training', 'units', 'looms'],
    watch: 'Every saree kept to its standard, and still there was a loss. This shows what standards do not cover.',
  },
  {
    firm: 'Dhruva Pumps',
    story: 'It makes pumps for farms. Standards and budgets are in use, but the reports come ten weeks after the end of a month. The plan for next year needs an efficiency ratio of 115% to reach its profit. The ratio has been between 92% and 96% for two years. A further 3,000 pumps are to be sold to dealers who pay after five months. The board approved the plan, as “a hard target brings out the best”. It wants to look at the results again when the year is over.',
    asks: [
      { ask: 'Are the wages of a pump too high because of the rate or because of the hours?', tool: 'Standard costing', why: 'The standard rate and the standard hours of a pump split the gap into rate and efficiency.' },
      { ask: 'Did all shops together use the hours that they had been given for the month?', tool: 'Control ratios', why: 'The capacity ratio of the shops, worked on all their hours, answers this in one figure.' },
      { ask: 'How much may research on a new pump cost next year?', tool: 'Budgetary control', why: 'Research is given a sum for the year. No single pump has a standard for it.' },
      { ask: 'How much steel should 500 pumps have taken?', tool: 'Standard costing', why: 'The standard quantity of one pump × 500 gives the steel allowed. It can then be compared with the steel used.' },
    ],
    faults: [
      ['The pace in the plan has no support.', 'The ratio has never passed 96% in two years, so a profit that rests on 115% will hardly come. Plan with a pace that can be reached, and close the gap by other steps.'],
      ['The money tied up in debtors is forgotten.', '3,000 more pumps on five months’ credit need much cash for steel and wages before anyone pays. The plan needs a cash budget, and the cost of the credit.'],
      ['There is no control during the year.', 'Reports that take ten weeks, and a look at the results after the year, come too late to act. Report each month within some days, and compare with the plan.'],
    ],
    facts: ['115%', 'five months', 'ten weeks', 'research', 'steel'],
    watch: 'A hard target helps only if people think that it can be reached. Use the ratios of the last two years as proof.',
  },
];

function build(rng: Rng): DeskSheet {
  const x = rng.pick(CASES);
  const order = rng.shuffle([0, 1, 2, 3]);
  const asks = order.map((i) => x.asks[i as 0]);
  const roman = ['i', 'ii', 'iii', 'iv'] as const;
  return {
    prompt: {
      text: `${x.firm} is preparing its plan for next year. ${x.story}\n\nMembers of the board ask:\n${asks.map((a, i) => `- (${roman[i as 0]}) ${a.ask}`).join('\n')}\n\n(a) For each question, say whether budgetary control, standard costing or a control ratio gives the answer, and why. (4 marks)\n(b) Explain three weaknesses in the way the plan was made. For each, name the fact that shows it and the step that puts it right. (3 marks)`,
    },
    conventions: ['Give each point two or three sentences. No calculation is expected. Another sound point, tied to a fact of the case, earns the mark as well.'],
    checkpoints: [],
    answer: [
      { text: ['**(a) Which tool answers which question**', ...asks.map((a, i) => `(${roman[i as 0]}) **${a.tool}.** ${a.why}`)].join('\n') },
      { text: ['**(b) Weaknesses of the plan**', ...x.faults.map(([h, t], i) => `${i + 1}. **${h}** ${t}`)].join('\n') },
    ],
    guide: [
      ...asks.map((a, i) => step(1, `Part (a), question (${roman[i as 0]}): ${a.tool.toLowerCase()}, with a reason`)),
      ...x.faults.map(([h]) => step(1, `Part (b): ${h} With the fact and the step`)),
    ],
    watch: ['In part (a), the reason earns more than the name. Say what the tool compares.', 'In part (b), start from the steps of a profit plan: goal, sales, costs, gap, measures, control. Then see which of them went wrong here.', x.watch],
  };
}

function verify(s: DeskSheet): boolean {
  const x = CASES.find((v) => s.prompt.text.startsWith(`${v.firm} is`));
  if (!x || s.checkpoints.length > 0) return false;
  const text = s.answer.map((p) => p.text).join('\n');
  const asked = [...s.prompt.text.matchAll(/\n- \(([iv]+)\) (.+)/g)].map((m) => [m[1]!, m[2]!] as const);
  const told = asked.every(([n, q]) => {
    const a = x.asks.find((v) => v.ask === q);
    return a !== undefined && text.includes(`(${n}) **${a.tool}.** ${a.why}`);
  });
  return asked.length === 4 && told && s.guide.length === 7 && s.guide.every((g) => g.marks === 1) && x.facts.every((w) => (s.prompt.text + text).toLowerCase().includes(w.toLowerCase()));
}

export const theoryUnit = unitsFor('K31')(4, 'Case: which tool, and which plan?', 'Budgets, standards and ratios matched with four questions of a board, and three weaknesses in the making of a plan', { build, verify });
