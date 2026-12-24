/** S14.d2: a head of division turns down a good project; then the two agency problems, ways to pay, or key results and indicators. */
import { toDecimals } from '@/engine/math/round';
import { sceneUnit, type Part } from './S01.kit';

interface Division {
  name: string;
  head: string;
  opening: string;
  /** In ₹ lakh; returns in %. */
  capital: number;
  profit: number;
  invest: number;
  gain: number;
  cost: number;
  /** Agency examples here. */
  hidden: string;
  careless: string;
  /** What a profit share could tempt the head to do. */
  tempt: string;
  /** Field, indicator, field, indicator. */
  field: string;
  figure: string;
  field2: string;
  figure2: string;
}

const lakh = (n: number) => `₹ ${n % 1 === 0 ? n : toDecimals(n, 2).replace(/0$/, '')} lakh`;

const DIVISIONS: Division[] = [
  { name: 'Ujjwal Lamps', head: 'Farida', capital: 80, profit: 20, invest: 20, gain: 3.6, cost: 12, opening: 'Farida leads the street lamp division of Ujjwal Lamps. Farida’s bonus depends only on the division’s return on capital.', hidden: 'an applicant for a post as head conceals that the last division closed because of faulty lamps', careless: 'a head insures nothing and stores lamps in a damp hall, as the group pays for any damage', tempt: 'enter January’s sales in December', field: 'reliable lamps', figure: 'the share of lamps that fail within a year', field2: 'content towns', figure2: 'the share of towns that order again' },
  { name: 'Palar Leather', head: 'Imran', capital: 60, profit: 18, invest: 15, gain: 3, cost: 11, opening: 'Imran leads the shoe division of Palar Leather. Imran’s bonus is fixed by the division’s return on capital and by nothing else.', hidden: 'a supplier who wants a long contract keeps silent about unpaid wages and a coming strike', careless: 'a head buys risky hides at low prices, as the group bears the loss if they rot', tempt: 'put off the repair of the drying hall', field: 'shoes without faults', figure: 'returned pairs for each thousand sold', field2: 'safe work', figure2: 'accidents for each lakh of hours' },
  { name: 'Rohini Dairy', head: 'Sunita', capital: 50, profit: 12, invest: 10, gain: 1.7, cost: 10, opening: 'Sunita leads the cheese division of Rohini Dairy. The only measure for Sunita’s bonus is the division’s return on capital.', hidden: 'a manager who applies for the post does not say that the cheese of the last firm was twice recalled', careless: 'a head gives large customers long credit, as the head office bears bad debts', tempt: 'cut the tests in the laboratory', field: 'pure cheese', figure: 'the share of samples that pass the test', field2: 'punctual supply', figure2: 'the share of trips that arrive on the promised day' },
  { name: 'Dhanush Tools', head: 'Joseph', capital: 90, profit: 27, invest: 30, gain: 6, cost: 13, opening: 'Joseph leads the drill division of Dhanush Tools. The higher the division’s return on capital, the higher Joseph’s bonus. No other figure counts.', hidden: 'a firm that wants to be bought does not mention a lawsuit over a patent', careless: 'a head signs risky contracts abroad, as the group stands in for all losses', tempt: 'stop the training of apprentices for a year', field: 'new products', figure: 'the share of sales from tools younger than three years', field2: 'skilled staff', figure2: 'the share of apprentices who pass' },
  { name: 'Asha Pharma', head: 'Rekha', capital: 120, profit: 30, invest: 40, gain: 7.2, cost: 12, opening: 'Rekha leads the ointment division of Asha Pharma. At the end of the year the board looks at the division’s return on capital and fixes Rekha’s bonus by it.', hidden: 'an applicant for the post of head of research passes off the results of others as own work', careless: 'a head runs machines without service, as repairs are paid from the budget of the group', tempt: 'move research costs to the next year', field: 'safe products', figure: 'complaints for each lakh of tubes sold', field2: 'quick approval', figure2: 'days from the last test to the application' },
  { name: 'Vaigai Boats', head: 'Selvam', capital: 40, profit: 11.2, invest: 10, gain: 1.9, cost: 11, opening: 'Selvam leads the fishing boat division of Vaigai Boats. The board pays Selvam a bonus by the division’s return on capital alone.', hidden: 'a yard that wants to be hired as partner conceals that two of its boats have leaked', careless: 'a head promises buyers ten years of free repairs, as a later head will have to pay for them', tempt: 'use up the stock of wood without buying new wood', field: 'boats without leaks', figure: 'repairs under guarantee for each boat', field2: 'content fishers', figure2: 'the share of orders that come by recommendation' },
];

const pct = (n: number) => `${Number(toDecimals(n, 2))}%`;
const now = (d: Division) => (d.profit / d.capital) * 100;
const own = (d: Division) => (d.gain / d.invest) * 100;
const after = (d: Division) => ((d.profit + d.gain) / (d.capital + d.invest)) * 100;
const surplus = (d: Division) => d.gain - (d.invest * d.cost) / 100;
const short = (n: number) => String(Number(toDecimals(n, 2)));

const story = (d: Division) =>
  `${d.opening} The division earns ${lakh(d.profit)} a year on a capital of ${lakh(d.capital)}. Now there is a project that needs ${lakh(d.invest)} and would earn ${lakh(d.gain)} a year. Capital costs the firm ${d.cost}% a year. ${d.head} turns the project down.`;

const conflict = (d: Division): Part => ({
  ask: `(a) Show by calculation why ${d.head} turns the project down and what the firm loses by it. Explain what goal congruence means and how the bonus should be changed. (4 marks)`,
  title: '(a) Two views of one project',
  points: [
    `**The view of ${d.head}.** Return now: ${short(d.profit)} ÷ ${short(d.capital)} = ${pct(now(d))}. With the project: (${short(d.profit)} + ${short(d.gain)}) ÷ (${short(d.capital)} + ${short(d.invest)}) = ${pct(after(d))}. The return falls, and the bonus with it.`,
    `**The view of the firm.** The project earns ${short(d.gain)} ÷ ${short(d.invest)} = ${pct(own(d))}, which is more than the ${d.cost}% that capital costs. Profit ${short(d.gain)} − cost of capital ${short((d.invest * d.cost) / 100)} = ${lakh(Number(toDecimals(surplus(d), 2)))} a year. The firm loses this amount.`,
    '**Goal congruence.** It exists when people who follow their own aims also serve the aims of the firm. Here it is missing: the decision is good for the head and bad for the firm, though nobody has acted against a rule.',
    `**A better bonus.** It could depend on the profit after the cost of capital. The project would then raise the figure of the division by ${lakh(Number(toDecimals(surplus(d), 2)))}, and ${d.head} would accept it. A part tied to several years helps as well.`,
  ],
  guide: ['Return before and with the project, and the effect on the bonus', 'Gain for the firm after the cost of capital', 'Meaning of goal congruence and its absence here', 'Bonus on profit after capital cost or a similar measure, with a reason'],
});

const agency = (d: Division): Part => ({
  ask: `(b) What is an agency problem? Explain adverse selection and moral hazard, each with an example that could occur at ${d.name}. (3 marks)`,
  title: '(b) The agency problem and its two forms',
  points: [
    '**Agency problem.** One party, the agent, decides on behalf of another, the principal, and has interests of its own. The principal cannot see everything the agent knows and does. Owners and managers are the typical case.',
    `**Adverse selection.** Before the contract, one side hides what it knows, so the other side chooses badly. Example: ${d.hidden}. Remedy: enquiries, tests and proof.`,
    `**Moral hazard.** After the contract, someone takes risks or shirks, as others bear the cost and cannot see it. Example: ${d.careless}. Remedy: a share in the loss, reports and audits.`,
  ],
  guide: ['Principal and agent with different interests and knowledge', 'Adverse selection: hidden knowledge before the contract, with an example', 'Moral hazard: hidden conduct after the contract, with an example'],
});

const pay = (d: Division): Part => ({
  ask: `(b) The board of ${d.name} thinks about a profit share, shares or share options for ${d.head}. Explain the three, and name a danger and a remedy. (3 marks)`,
  title: '(b) Pay that joins interests',
  points: [
    '**Profit share.** A part of the pay depends on the profit. The head then gains when the firm gains. The profit chosen should be that of the whole firm, or be measured after the cost of capital.',
    '**Shares and options.** With shares, the manager becomes an owner too. Options give the right to buy shares later at a price that is fixed today. They gain value only if the share price rises above it.',
    `**Danger and remedy.** Whoever is paid by figures is tempted to dress them up. Here ${d.head} could ${d.tempt}. Pay that is tied to several years, clear reports and a management audit work against this.`,
  ],
  guide: ['Profit-related pay explained', 'Shares and share options explained', 'Danger of dressed-up figures with an example, and a remedy'],
});

const keys = (d: Division): Part => ({
  ask: `(b) Define key result area and key performance indicator, give two pairs for the division of ${d.head}, and name two rules for setting them. (3 marks)`,
  title: '(b) Result areas and indicators',
  points: [
    '**Key result area and indicator.** A key result area is one of the few fields in which results are vital. A key performance indicator is a figure that shows how things stand in it.',
    `**Two pairs.** Field: ${d.field}; figure: ${d.figure}. Field: ${d.field2}; figure: ${d.figure2}. Together with the money figures they show more than the return alone.`,
    `**Two rules.** There should be only a handful of areas, as otherwise nothing is key. They should be agreed on with ${d.head}, in writing, and concern only what a head of division can influence.`,
  ],
  guide: ['Both terms defined and set apart', 'Two pairs of field and figure that fit the division', 'Two rules, such as few areas, agreement, writing, own influence'],
});

export const goalsUnit = sceneUnit<Division>('S14', 2, {
  title: 'A good project is turned down',
  asks: 'Return with and without a project, what the firm loses, and goal congruence; then three points on the agency problem, on pay or on key results and indicators',
  scenes: DIVISIONS,
  opening: story,
  first: conflict,
  seconds: [agency, pay, keys],
  convention: 'Return = profit ÷ capital × 100. Give percentages to two decimal places at most and show your working. Give each other point two or three sentences.',
  own: (d) => [pct(now(d)), pct(after(d)), pct(own(d)), lakh(Number(toDecimals(surplus(d), 2)))],
  watch: [
    'For the firm, compare the project with the cost of capital and not with the present return.',
    'Do not blame the head of the division. The measure leads to the decision.',
    'Adverse selection comes before the contract, moral hazard after it.',
  ],
});
