/** R01.d3: a case without figures. Four events in one firm: kind of risk, response, and what the board should change. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { step, unitsFor } from './kit';

interface Event { text: string; kind: string; reply: string; guide: string }
const EVENTS: Event[] = [
  { text: 'Machines worth 4 lakh euros are ordered from abroad, payable in five months. Nobody has fixed the rate', kind: 'Market risk (currency)', reply: 'If the euro climbs, the machines cost more rupees. **Transfer** the risk: buy the euros forward from a bank today, so that the price in rupees is known.', guide: 'currency risk, transferred by a forward purchase of the euros' },
  { text: 'All surplus cash lies in long bonds. It is needed for a new hall in eight months', kind: 'Market risk (interest rate)', reply: 'If yields rise, the bonds fall just when they have to be sold. **Avoid** the risk: hold paper that falls due in eight months.', guide: 'interest rate risk, avoided by paper that falls due when the money is needed' },
  { text: 'One dealer in the north owes 45% of all trade debts and has started to pay late', kind: 'Credit risk (default and concentration)', reply: 'Late payment is a warning sign, and one failure would hit nearly half of the debts. **Reduce** the risk: set a credit limit for each customer, ask for part payment, and stop further deliveries above the limit. A credit insurance or a factor could take over a part.', guide: 'credit and concentration risk, reduced by a limit for each customer' },
  { text: 'The firm has bought unlisted bonds of a friend’s company, as they pay two points more than others', kind: 'Credit risk and market liquidity risk', reply: 'The higher rate is the pay for a higher chance of default, and there may be no buyer if cash is needed. **Avoid** or cap such paper: allow only rated and traded paper for the reserve of cash.', guide: 'credit and market liquidity risk, avoided by rules for the reserve of cash' },
  { text: 'Long-term machines were paid for with a bank loan that has to be renewed every three months', kind: 'Funding liquidity risk', reply: 'If the bank does not renew, the firm must repay at once although the machines earn their cost over years. **Reduce** the risk: replace the loan by one whose repayment follows the earnings, and keep an unused credit line.', guide: 'funding liquidity risk, reduced by a loan that runs as long as the machines earn' },
  { text: 'In March, wages, tax and the bonus fall due in the same week, while customers pay only in April', kind: 'Funding liquidity risk', reply: 'The firm may be profitable and still miss its payments. **Reduce** the risk: plan cash day by day, agree a credit line in time, and move those dates that can be moved.', guide: 'funding liquidity risk, reduced by a daily cash plan and a credit line' },
  { text: 'The cashier writes the cheques, keeps the cash book and also compares it with the bank statement', kind: 'Operational risk (fraud and error)', reply: 'All three duties are in one hand, so nobody would see a slip or a theft. **Reduce** the risk: a second person signs, and a third compares the books with the bank.', guide: 'operational risk, reduced by splitting the three duties' },
  { text: 'All data of customers are on one computer, and copies were last made a year ago', kind: 'Operational risk (systems)', reply: 'One fault would stop the billing. **Reduce** the risk: daily copies kept at another place, and a test of how to bring them back. The rest can be **transferred** by an insurance.', guide: 'operational risk of systems, reduced by daily copies in another place' },
  { text: 'The treasurer has sold copper futures in the hope of falling prices, although the firm neither owns nor makes copper', kind: 'Market risk, taken on purpose', reply: 'This is a bet and no hedge. If copper climbs, the loss has no upper limit, and margin calls eat up cash. **Avoid** it: close the position, and allow futures only against goods that the firm has or needs.', guide: 'market risk from a bet, avoided by closing it and allowing hedges only' },
  { text: 'A large supply contract abroad was signed by a manager whose power to sign had run out', kind: 'Legal risk', reply: 'The other side, or the firm itself, may dispute the contract. **Reduce** the risk: have it confirmed by a person with power to sign, and keep a list of all who may sign and up to which sum.', guide: 'legal risk, reduced by a confirmed contract and a list of powers to sign' },
];
const FIRMS = [
  ['Uttarayan Foods', 'a family firm that has grown fast'], ['Dakshin Castings', 'a maker of parts for pumps'], ['Brahmi Papers', 'a paper mill'],
  ['Vasudha Garments', 'an exporter of clothes'], ['Garuda Cycles', 'a maker of bicycles'], ['Tarang Glass', 'a maker of bottles'],
] as const;

function build(rng: Rng): DeskSheet {
  const [firm, what] = rng.pick(FIRMS);
  const used = rng.shuffle(EVENTS).slice(0, 4);
  return {
    prompt: {
      text: `${firm} is ${what}. A new finance head goes through the books and notes:\n\n${used.map((e, i) => `${i + 1}. ${e.text}.`).join('\n')}\n\nThe board has never spoken about risk. The chairman says: “We have been lucky so far, and we want no risk at all.”\n\n(a) For each note, name the kind of risk and propose a response. Say whether you avoid, reduce, transfer or accept. (4 marks)\n(b) Set out how the board should manage risk from now on, step by step. (2 marks)\n(c) Comment on the chairman’s remark. (1 mark)`,
    },
    conventions: ['Name the main risk of each note, and give a measure that a firm of this kind can carry out. No figures are needed.'],
    checkpoints: [],
    answer: [
      { text: ['**(a) Risks and responses**', ...used.map((e, i) => `${i + 1}. **${e.kind}.** ${e.reply}`)].join('\n') },
      { text: '**(b) Steps for the board**\n- **Aim:** decide how large a loss the firm can and will bear, given its profit, cash and capital.\n- **Find** all risks, and **measure** them by chance and size. Those that could end the firm come first.\n- **Choose** a response for each, name a person in charge, and set limits.\n- **Watch:** a person who does not trade or pay reports to the board at fixed dates. New business starts the round again.' },
      { text: '**(c) The chairman’s remark**\nA firm without any risk would have no business and no profit. The aim is to take only risks that the firm understands, can bear and is paid for. Luck is no control: that nothing has happened so far does not show that nothing can.' },
    ],
    guide: [
      ...used.map((e, i) => step(1, `Note ${i + 1}: ${e.guide}`)),
      step(1, 'Steps: aim of the board, finding the risks and ranking them by chance and size'),
      step(1, 'Steps: responses with limits and a person in charge, reports, and a new round'),
      step(1, 'Remark: no business without risk, so the aim is a level that the firm can bear'),
    ],
    watch: [
      'Name the kind of risk by its cause: a price, a partner, the cash of the day, or the work itself.',
      'Insurance transfers a loss. It does not make it less likely.',
      'Each response has a cost. “Avoid” also gives up the chance of a gain.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const used = EVENTS.filter((e) => s.prompt.text.includes(e.text));
  const text = s.answer.map((p) => p.text).join('\n');
  return used.length === 4 && used.every((e) => text.includes(e.reply) && text.includes(e.kind) && s.guide.some((g) => g.text.endsWith(e.guide))) && s.checkpoints.length === 0 && s.guide.length === 7;
}

export const theoryUnit = unitsFor('R01')(3, 'Case: four notes of a new finance head', 'Kinds of risk, a response to each, the steps of risk management, and a remark of the chairman', { build, verify });
