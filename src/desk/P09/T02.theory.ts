/** T02.d4: theory. Three ways of asking people, matched to a firm's case, then either the parts of a series or the ranges of forecasting. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { step, unitsFor } from './kit';

interface Case {
  firm: string;
  product: string;
  /** Who the experts, the sales staff and the buyers would be. */
  experts: string;
  staff: string;
  buyers: string;
  trend: string;
  season: string;
  cycle: string;
  chance: string;
  short: string;
  medium: string;
  long: string;
}
const CASES: Case[] = [
  { firm: 'Himalaya Medical Devices', product: 'a home dialysis set', experts: 'kidney doctors, engineers and health insurers', staff: 'the area heads who call on hospitals', buyers: 'hospitals and patients’ groups', trend: 'more patients are treated at home every year', season: 'hospitals place most orders in March, when budgets run out', cycle: 'hospitals delay purchases in every slump of the economy', chance: 'a fire at a rival’s works brings a rush of orders', short: 'how many sets to assemble next week', medium: 'how many testers to hire for the coming year', long: 'whether to build a works of its own for filters' },
  { firm: 'Kuntala Tractors', product: 'a small electric tractor', experts: 'farm scientists, battery makers and bankers', staff: 'the dealers’ representatives in each district', buyers: 'farmers’ co-operatives', trend: 'farm labour gets scarcer year by year', season: 'most tractors are sold before sowing', cycle: 'sales swing over several years with farm incomes and credit', chance: 'a cyclone destroys a harvest in one state', short: 'which orders to finish this week', medium: 'how large a stock to build before the sowing season', long: 'whether to set up a battery plant' },
  { firm: 'Shravani Coolers', product: 'an air cooler that runs on solar power', experts: 'climate researchers, designers and shop owners', staff: 'its salespeople in the towns', buyers: 'families who own a cooler already', trend: 'summers get longer and more homes have power', season: 'nearly all coolers are sold from March to June', cycle: 'families put off such purchases for years when jobs are scarce', chance: 'rain falls for the whole of one May', short: 'how much overtime to work next week', medium: 'how many coolers to make in winter for the summer', long: 'whether to enter the market for heat pumps' },
  { firm: 'Bhargavi Software', product: 'a program that checks invoices', experts: 'auditors, tax advisers and programmers', staff: 'the account managers of each region', buyers: 'the finance heads of its present customers', trend: 'more and more bills are sent as data', season: 'firms buy new programs before the financial year begins', cycle: 'office spending shrinks and grows with the economy', chance: 'a virus alarm frightens buyers for a month', short: 'how many helpers to put on the hotline next week', medium: 'how many programmers to hire in the coming year', long: 'which technology to do research on' },
  { firm: 'Ekta Rail Coaches', product: 'a night coach with small cabins', experts: 'railway planners, tourism experts and safety engineers', staff: 'the managers who deal with each railway zone', buyers: 'the railway zones and tour operators', trend: 'incomes rise and more people travel in comfort', season: 'most repairs and orders come after the holiday rush', cycle: 'public spending on railways moves in waves of several years', chance: 'a bridge collapses and a line is shut', short: 'which coach goes to the paint shop next', medium: 'how many welders are needed over the next year', long: 'whether to build a second assembly hall' },
  { firm: 'Anmol Dairy', product: 'a yoghurt drink without sugar', experts: 'food scientists, doctors and chefs', staff: 'the drivers and salespeople who visit the shops', buyers: 'a panel of 500 families', trend: 'people eat less sugar from year to year', season: 'cold drinks sell best from April to July', cycle: 'cheaper drinks gain when the economy is weak', chance: 'a false report about milk scares buyers for two weeks', short: 'how much milk to collect tomorrow', medium: 'how to share the advertising budget over the year', long: 'whether to build a dairy in the south' },
];

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

function build(rng: Rng): DeskSheet {
  const x = rng.pick(CASES);
  const parts = rng.bool();
  const ask = [
    `**Delphi method.** A coordinator puts the same questions to experts, here ${x.experts}. They do not learn who gave which answer. A summary with the reasons goes back to all of them, and they answer again until their views are close.`,
    '**Its strength and its price.** No famous or loud voice can lead the group, and good reasons spread. But the rounds take weeks, and the result is still an opinion.',
    `**Sales force composite.** The people who sell for the firm, here ${x.staff}, estimate the sales of their own areas, and the figures are added up. They know the customers, but they may shade their figures if targets are set from them.`,
    `**Consumer survey.** The buyers, here ${x.buyers}, are asked what they plan to buy. It goes to the source of demand, but plans may change, and people like to please the one who asks.`,
  ];
  const second = parts
    ? [
        `**Trend.** The movement over many years. Here: ${x.trend}. It is found with a line of least squares through several years.`,
        `**Season and cycle.** A season comes back within each year: ${x.season}. A cycle lasts for years and follows the economy: ${x.cycle}. Seasons are caught by seasonal relatives, while cycles are hard to time.`,
        `**Irregular movement.** A single event that nobody could foresee: ${x.chance}. It cannot be forecast, and such a month should be corrected before averages are taken.`,
      ]
    : [
        `**Short range.** Days to a few weeks or months. It serves the use of what is there. Here: ${x.short}. Moving averages and smoothing do well, and the figures must be close.`,
        `**Medium range.** Some months to a year or so. It serves budgets, staff and stock for a season. Here: ${x.medium}. Trend and season together are needed.`,
        `**Long range.** Several years. It serves plants, research and finance. Here: ${x.long}. Causes and the judgement of experts count more than past figures, and a wide margin of error must be allowed for.`,
      ];
  const facts = [x.trend, x.season, x.cycle, x.chance];
  return {
    prompt: {
      text: `${x.firm} plans to bring out ${x.product}. It has no sales figures for it yet.\n\n(a) Explain the Delphi method, with its strength and its weakness, and describe two other ways of forecasting by asking people. Say who would be asked in this case. (4 marks)\n(b) ${parts ? `The firm’s older products have sales records of twelve years. The planner notes four facts: ${facts.join('; ')}. Name the part of the time series that each fact belongs to, and say how it is treated in a forecast. (3 marks)` : `The planner has to help with three decisions: ${x.short}; ${x.medium}; ${x.long}. Which range of forecast does each of them need, and what follows for the method? (3 marks)`}`,
    },
    conventions: ['Give each point two or three sentences. No figures are needed.'],
    checkpoints: [],
    answer: [
      { text: ['**(a) Asking people**', ...ask.map((t, i) => `${i + 1}. ${t}`)].join('\n') },
      { text: [parts ? '**(b) Parts of the time series**' : '**(b) Ranges of forecasting**', ...second.map((t, i) => `${i + 1}. ${t}`)].join('\n') },
    ],
    guide: [
      step(1, 'Part (a): Delphi, with unnamed experts, a summary and several rounds'),
      step(1, 'Part (a): its strength and its weakness'),
      step(1, 'Part (a): sales force composite, with the staff of this firm'),
      step(1, 'Part (a): consumer survey, with the buyers of this firm'),
      ...(parts
        ? [step(1, 'Part (b): trend named, and found with a line'), step(1, 'Part (b): season and cycle told apart by their length'), step(1, 'Part (b): irregular movement named, which cannot be forecast')]
        : [step(1, 'Part (b): short range, with its decision and a fitting method'), step(1, 'Part (b): medium range, with its decision and a fitting method'), step(1, 'Part (b): long range, with its decision and a fitting method')]),
    ],
    watch: [
      'Use the people and the facts of the case. A bare list earns fewer marks.',
      'Delphi experts do not meet and do not learn names. A panel that debates in one room is something else.',
      parts ? 'A cycle is longer than a year. What returns every year is a season.' : 'Choose the range by the decision, not by the product.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const x = CASES.find((c) => s.prompt.text.startsWith(`${c.firm} `));
  const points = s.answer.flatMap((p) => p.text.split('\n')).filter((l) => /^\d\. /.test(l));
  const used = x === undefined ? [] : s.prompt.text.includes(x.trend) ? [x.trend, x.season, x.cycle, x.chance] : [x.short, x.medium, x.long];
  const answer = s.answer.map((p) => p.text).join('\n');
  return used.length > 2 && used.every((f) => s.prompt.text.includes(f) && answer.includes(f)) && points.length === 7 && new Set(points).size === 7 && s.checkpoints.length === 0 && s.guide.length === 7 && s.guide.every((g) => g.marks === 1) && cap(x?.firm ?? '') !== '';
}

export const theoryUnit = unitsFor('T02')(4, 'Theory: asking people, and reading a series', 'Four points on the Delphi method and other judgement methods, then three on time series or on ranges', { build, verify });
