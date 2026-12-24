/** D03.d3: theory. Six uses of processed data in one financial firm, a way of processing for two tasks, and the steps of classification. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { answers, dashed, halves, low, numbered } from './D01.kit';
import { step, unitsFor } from './kit';

const USES = ['Risk analytics', 'Fraud detection', 'Customer segmentation', 'Personalised service', 'Predictive analytics', 'Algorithmic trading'] as const;
type Use = (typeof USES)[number];
const MEANS: Record<Use, string> = {
  'Risk analytics': 'measures how likely a loss is, and how large it may be',
  'Fraud detection': 'picks out entries that do not fit the usual pattern',
  'Customer segmentation': 'divides customers into groups that behave alike',
  'Personalised service': 'fits an offer or a message to one customer',
  'Predictive analytics': 'estimates a figure of the future from past data',
  'Algorithmic trading': 'lets a program place buy and sell orders by fixed rules',
};
interface Case { firm: string; what: string; acts: Record<Use, string>; now: [string, string]; later: [string, string] }
const CASES: Case[] = [
  {
    firm: 'Cauvery Bank', what: 'has 40 lakh customers',
    acts: {
      'Risk analytics': 'Each applicant for a loan gets a score for the chance of not paying back', 'Fraud detection': 'A card used in two far cities within an hour is blocked', 'Customer segmentation': 'Savers are put into five groups by age, balance and habits',
      'Personalised service': 'Leela, who pays school fees every June, is reminded in May to keep enough in the account', 'Predictive analytics': 'The cash that branches will need next week is estimated from the last three years', 'Algorithmic trading': 'A program sells bonds held by the bank as soon as their price falls below a set level',
    },
    now: ['checking card payments', 'a stolen card can be emptied within minutes'], later: ['posting interest on savings accounts', 'interest is worked out for a whole period and paid on a set day'],
  },
  {
    firm: 'Sahyadri Insurance', what: 'insures cars, homes and health',
    acts: {
      'Risk analytics': 'From past storms the firm works out how much it may have to pay in a very bad year', 'Fraud detection': 'Claims with the same photo of a damaged car are listed', 'Customer segmentation': 'Buyers are divided into young drivers, families and pensioners',
      'Personalised service': 'Rohan, who has just bought a house, is shown a cover for that house', 'Predictive analytics': 'The number of claims next quarter is estimated from the season and past years', 'Algorithmic trading': 'A program buys shares for the fund whenever an index rises above its average of 100 days',
    },
    now: ['showing on the website whether a premium has been received', 'a customer may drive off in the belief that the car is insured'], later: ['printing renewal notices', 'all notices of a month can go out together, weeks before they are due'],
  },
  {
    firm: 'Malwa Securities', what: 'is a stockbroker with 3 lakh clients',
    acts: {
      'Risk analytics': 'The firm measures how much clients could owe it if prices fell by 20% in a day', 'Fraud detection': 'Orders placed just before large news, by people who never traded before, are listed', 'Customer segmentation': 'Clients are divided into daily traders, long-term savers and those who hardly log in',
      'Personalised service': 'Farah, who holds only one share, gets a note on what this may mean if its price falls', 'Predictive analytics': 'The number of new accounts next month is estimated from past months', 'Algorithmic trading': 'A large order is cut by a computer into 300 small ones and sent out through the day',
    },
    now: ['showing the money that a client can still use for orders', 'an old balance would let a client buy more than can be paid for'], later: ['sending the monthly statement of holdings', 'the statement shows the position on one fixed day'],
  },
  {
    firm: 'Pushkar Card Company', what: 'has issued 12 lakh credit cards',
    acts: {
      'Risk analytics': 'The company measures what share of its dues may never be paid if many people lose their jobs', 'Fraud detection': 'Ten payments of the same amount within five minutes on one card raise an alarm', 'Customer segmentation': 'Card holders are divided into those who pay in full, those who pay in parts and those who pay late',
      'Personalised service': 'Imran, who flies every month, is offered a card with free entry to airport lounges', 'Predictive analytics': 'Spending in the festival month is estimated from the last five years', 'Algorithmic trading': 'A program invests spare cash by buying bills whenever their rate passes a set figure',
    },
    now: ['approving a payment at a shop', 'the limit left on the card changes with every payment'], later: ['preparing the monthly bills', 'a bill covers the payments of a whole month'],
  },
];
const CLASSIFY = [
  'Find out what data the firm holds, where they lie and which laws apply to them.',
  'Write a policy that sets a few clear levels, such as public, internal and confidential.',
  'Put the data under the levels, by content, context or user, and mark them.',
  'Protect each level as it needs, and see from time to time whether the levels still fit.',
];

function build(rng: Rng): DeskSheet {
  const x = rng.pick(CASES);
  const acts = rng.shuffle(USES.map((u) => x.acts[u]));
  const tasks = rng.shuffle([x.now[0], x.later[0]]);
  return {
    prompt: {
      text: `${x.firm} ${x.what}. Among the uses that it makes of its data are these:\n${dashed(acts.map((a) => `${a}.`))}\n\n(a) Name the use of data in finance that each of these shows, and explain each use in a few words. (3 marks)\n(b) Two tasks are to be done by computer: ${tasks.join('; ')}. Which one needs processing in real time, and which one can be done in a batch? Give reasons. (2 marks)\n(c) State four steps by which the firm can classify its data for safety. (2 marks)`,
    },
    conventions: ['Choose the uses in (a) from: algorithmic trading, customer segmentation, fraud detection, personalised service, predictive analytics, risk analytics. Each fits once.'],
    checkpoints: [],
    answer: [
      { text: '**(a) Uses of data**', tables: [{ caption: `Data at work in ${x.firm}`, head: ['Use', 'What it does', 'Here'], rows: USES.map((u) => [u, MEANS[u], x.acts[u]]) }] },
      { text: `**(b) Real time or batch**\n${dashed([`**Real time**: ${x.now[0]}. Each entry has to be dealt with at once, since ${x.now[1]}.`, `**Batch**: ${x.later[0]}. The entries can wait and be worked through together, since ${x.later[1]}.`])}` },
      { text: `**(c) Classifying data for safety**\n${numbered(CLASSIFY)}` },
    ],
    guide: [
      ...halves(USES.map((u) => `Part (a): ${low(u)} matched and explained`)),
      step(1, `Part (b): real time for ${x.now[0]}, with the reason`),
      step(1, `Part (b): a batch for ${x.later[0]}, with the reason`),
      ...halves(['what is held, and which laws apply', 'a policy with levels', 'data put under the levels', 'protection and review'].map((t) => `Part (c): ${t}`)),
    ],
    watch: [
      'Risk analytics measures a possible loss. Predictive analytics estimates any other figure of the future.',
      'A group of customers is a segment. One customer with a name is personal service.',
      'An important task does not need real time for that reason alone. Ask whether an old figure would do harm.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const x = CASES.find((c) => s.prompt.text.startsWith(c.firm));
  if (x === undefined) return false;
  const rows = s.answer[0]?.tables?.[0]?.rows ?? [];
  const said = s.answer[1]?.text ?? '';
  return rows.length === 6 && rows.every((r) => r[2] === x.acts[r[0] as Use] && s.prompt.text.includes(`- ${r[2]}.`)) && said.includes(`**Real time**: ${x.now[0]}`) && said.includes(`**Batch**: ${x.later[0]}`) && answers(s, CLASSIFY);
}

export const usesUnit = unitsFor('D03')(3, 'Theory: uses of data in a financial firm', 'Six uses named, real time or batch for two tasks, and four steps of classifying data', { build, verify });
