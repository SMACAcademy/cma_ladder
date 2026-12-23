/** C47.d3: a balanced scorecard for a given firm: two measures in each perspective, the chain of causes, and a caution on pay. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { step, unitsFor } from './kit';

interface Firm {
  name: string;
  what: string;
  aim: string;
  /** Two measures each: learning, process, customer, financial. */
  learn: [string, string];
  process: [string, string];
  customer: [string, string];
  money: [string, string];
  chain: string;
  /** What a bonus on one measure would do. */
  trap: string;
}

const FIRMS: Firm[] = [
  {
    name: 'Meghna Couriers', what: 'delivers parcels in twelve cities', aim: 'to be the most punctual courier',
    learn: ['hours of route training for each driver', 'share of drivers who use the new route software'], process: ['share of parcels sorted by six in the morning', 'vans that break down on the road'],
    customer: ['share of parcels delivered on the promised day', 'customers who send again within three months'], money: ['economic value added', 'income for each van'],
    chain: 'Trained drivers with good software sort and load faster. Parcels then arrive on the promised day, customers send again, and each van earns more.',
    trap: 'If drivers were paid only for the number of parcels, they would drive too fast and leave parcels at the wrong door.',
  },
  {
    name: 'Anandi Hospital', what: 'runs a clinic for eyes with its own operating rooms', aim: 'to give safe treatment without long waiting',
    learn: ['nurses who hold the special diploma in eye care', 'suggestions of the staff that were put to use'], process: ['hours in which the operating rooms stand empty', 'operations that must be repeated'],
    customer: ['days a patient waits for an operation', 'rating by patients after the treatment'], money: ['cost for each operation', 'surplus set aside for new instruments'],
    chain: 'Skilled nurses prepare rooms and patients well, so fewer rooms stand empty. Patients wait less and tell others, and the cost for each operation falls.',
    trap: 'If doctors were paid only for the number of operations, some patients might be operated on in haste or without need.',
  },
  {
    name: 'Tanvi Garments', what: 'sews school uniforms to order', aim: 'to deliver every uniform before the school year begins',
    learn: ['tailors who can work at three or more machines', 'yearly survey of how content the tailors are'], process: ['pieces that pass inspection at the first try', 'days from order to dispatch'],
    customer: ['share of orders delivered by 1 June', 'schools that order again'], money: ['growth of operating profit', 'cash tied up in cloth'],
    chain: 'Tailors who know several machines keep the work flowing. Uniforms leave earlier and with fewer faults, schools order again, and profit grows.',
    trap: 'If tailors were paid only for the number of pieces, faults would rise and the inspectors would send more pieces back.',
  },
  {
    name: 'Kaustubh Tools', what: 'makes drills for small workshops', aim: 'to lead the market with new products',
    learn: ['engineers who have finished a course in electronics', 'ideas from the staff that reached the test bench'], process: ['months from an idea to the first sale', 'faults for each 1,000 drills tested'],
    customer: ['share of the market in cordless drills', 'complaints for each 1,000 drills sold'], money: ['share of sales from products less than three years old', 'return on capital employed'],
    chain: 'Engineers with new skills turn ideas into drills faster. Workshops buy the new models, and a larger part of the sales comes from young products.',
    trap: 'If the engineers were paid only for the number of new models, half-ready drills would reach the shops.',
  },
  {
    name: 'Ishaan Sweets', what: 'sells sweets in thirty shops of its own', aim: 'to be known for freshness',
    learn: ['shop staff who have passed the hygiene course', 'months that a trained cook stays with the firm'], process: ['hours from the kitchen to the shop', 'trays thrown away for each 100 sent out'],
    customer: ['buyers who come back within a month', 'rating of freshness in a monthly survey'], money: ['profit of each shop', 'sales for each square metre'],
    chain: 'Trained people handle the sweets with care and send them out quickly. Buyers taste the difference and come back, and each shop earns more.',
    trap: 'If shop heads were paid only for low waste, they would sell yesterday’s sweets.',
  },
  {
    name: 'Rohini Bank', what: 'serves small traders in rural towns', aim: 'to decide on loans quickly and with care',
    learn: ['officers trained in judging small businesses', 'share of the staff who use the new loan system'], process: ['days from application to decision', 'files sent back because papers are missing'],
    customer: ['traders who take a second loan', 'complaints for each 1,000 accounts'], money: ['share of loans repaid on time', 'economic value added'],
    chain: 'Trained officers ask for the right papers at once. Decisions take fewer days, traders stay with the bank, and sound loans are repaid.',
    trap: 'If officers were paid only for the number of loans granted, they would lend to people who cannot repay.',
  },
  {
    name: 'Vindhya Tours', what: 'takes groups to hill forts and forests', aim: 'to win guests by what other guests tell',
    learn: ['guides who speak two or more languages', 'guides who have passed the first-aid test'], process: ['tours that start on time', 'days needed to answer a request'],
    customer: ['rating by guests after the tour', 'guests who were sent by earlier guests'], money: ['income for each tour day', 'cash flow from operations'],
    chain: 'Guides with languages and first aid run calm and punctual tours. Guests rate them well and send friends, and more seats are sold on each tour.',
    trap: 'If guides were paid only for the size of the group, groups would become too large to enjoy.',
  },
  {
    name: 'Subhadra Pumps', what: 'makes pumps for farmers and repairs them in the field', aim: 'to keep every pump running through the season',
    learn: ['mechanics trained on the solar model', 'repair notes added to the shared list'], process: ['hours until a mechanic arrives', 'repairs that hold at the first try'],
    customer: ['days a farmer is without water', 'farmers who recommend the pump to a neighbour'], money: ['profit from service contracts', 'growth of sales in dry districts'],
    chain: 'Trained mechanics who share their notes mend a pump at the first visit. Farmers lose fewer days and tell their neighbours, and contracts and sales grow.',
    trap: 'If mechanics were paid only for the number of visits, they would mend a pump badly and come twice.',
  },
];

const ENDS = {
  lead: {
    ask: '(b) Explain how the four perspectives are linked in this firm, and tell lead from lag indicators with one example of each.',
    title: '(b) Chain of causes, lead and lag',
    points: (f: Firm) => [
      `**Chain:** ${f.chain}`,
      `**Lead indicator:** a figure that moves early and points to later results, here ${f.learn[0]}.`,
      `**Lag indicator:** a figure that shows the outcome of past work, here ${f.money[0]}.`,
    ],
    guide: ['the links run from learning through process and customer to money', 'lead indicator explained, with an example', 'lag indicator explained, with an example'],
  },
  pay: {
    ask: '(b) The board wants to pay bonuses by the scorecard. State one advantage over a bonus on a single measure, and two precautions.',
    title: '(b) The scorecard and pay',
    points: (f: Firm) => [
      `**Advantage:** several measures make it hard to win by neglecting something. ${f.trap}`,
      '**Precaution on the measures:** let the scorecard run for a year or so before money depends on it. Weak measures and wrong targets come to light first.',
      '**Precaution on the people:** pay each person only for results which that person can influence, and tell everybody the weights in advance.',
    ],
    guide: ['advantage: a loss on one measure lowers the bonus', 'one precaution, such as testing the measures first', 'a second precaution, such as results that the person can influence'],
  },
  faults: {
    ask: '(b) State three mistakes that firms often make with a balanced scorecard, and say how this firm can avoid them.',
    title: '(b) Common mistakes',
    points: (f: Firm) => [
      '**Too many measures:** people lose sight of what matters. Two or three in each perspective are enough.',
      `**No link to the strategy:** measures are chosen because the figures lie at hand. Here every measure must serve the aim ${f.aim}.`,
      '**No support from the top:** the scorecard becomes one more report. The directors should discuss it every month and act on it.',
    ],
    guide: ['first mistake with its remedy', 'second mistake with its remedy', 'third mistake with its remedy'],
  },
} as const;

function build(rng: Rng): DeskSheet {
  const f = rng.pick(FIRMS);
  const end = ENDS[rng.pick(['lead', 'pay', 'faults'] as const)];
  const rows: [string, [string, string]][] = [['Financial', f.money], ['Customer', f.customer], ['Internal process', f.process], ['Learning and growth', f.learn]];
  const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
  return {
    prompt: { text: `${f.name} ${f.what}. Its aim is ${f.aim}. The directors look only at the monthly profit, and you have advised them to use a balanced scorecard.\n\n(a) Draw up a balanced scorecard with the four perspectives and two suitable measures in each. (4 marks)\n${end.ask} (3 marks)` },
    conventions: ['Other sensible measures are as good as those shown, if they fit the aim of the firm and can be counted.'],
    checkpoints: [],
    answer: [
      { text: '**(a) Balanced scorecard**', tables: [{ caption: `Balanced scorecard of ${f.name}`, head: ['Perspective', 'First measure', 'Second measure'], rows: rows.map(([p, m]) => [p, cap(m[0]), cap(m[1])]) }] },
      { text: [`**${end.title}**`, ...end.points(f).map((t, i) => `${i + 1}. ${t}`)].join('\n') },
    ],
    guide: [...rows.map(([p]) => step(1, `Part (a): two measures for the ${p.toLowerCase()} perspective that fit the aim`)), ...end.guide.map((g) => step(1, `Part (b): ${g}`))],
    watch: [
      'Write measures, not wishes. “Good service” is an aim, and “complaints for each 1,000 bills” is a measure.',
      'Choose measures that fit **this** firm. A list that would suit any firm earns less.',
      'Keep the financial perspective. The scorecard adds the other three to it.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const f = FIRMS.find((v) => s.prompt.text.startsWith(v.name));
  const rows = s.answer[0]?.tables?.[0]?.rows ?? [];
  const points = (s.answer[1]?.text ?? '').split('\n').filter((l) => /^\d\. /.test(l));
  return f !== undefined && s.checkpoints.length === 0 && rows.length === 4 && new Set(rows.flatMap((r) => r.slice(1))).size === 8 && points.length === 3 && s.guide.length === 7 && s.guide.every((g) => g.marks === 1);
}

export const scorecardUnit = unitsFor('C47')(3, 'A balanced scorecard for a firm', 'Two measures in each perspective, and a question on its use', { build, verify });
