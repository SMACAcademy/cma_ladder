/** R11.d2: a case without sums. Four needs of one country are matched with institutions; then a programme of the Fund, drawing rights, or the work of development banks. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { step, unitsFor } from './kit';

interface Need { text: string; who: string; why: string; not: string }
const PAY: Need[] = [
  { text: 'The reserves cover five weeks of imports, and suppliers abroad ask for payment in advance.', who: 'International Monetary Fund', why: 'The country is short of foreign exchange. The Fund lends it for the balance of payments, in steps and against measures that bring payments back into order.', not: 'A development bank would finance projects, which bring no dollars for next month.' },
  { text: 'A storm has destroyed the harvest, and dollars for food are needed within weeks.', who: 'International Monetary Fund', why: 'It has quick loans after a shock, paid out at once and without a full programme. They fill the gap in foreign exchange.', not: 'A grant of the IDA can help beside it, but the lack of foreign exchange is the field of the Fund.' },
  { text: 'Investors doubt the country’s policy and have withdrawn their deposits. The central bank has sold half of its reserves.', who: 'International Monetary Fund', why: 'A programme brings foreign exchange, and its reviews tell investors that the policy is being put right.', not: 'The World Bank could support reforms later. It is not made for a run on the reserves.' },
];
const STATE: Need[] = [
  { text: 'The Government wants to build a water network for forty towns and to pay for it over 25 years. The country has middle income and good credit.', who: 'IBRD of the World Bank Group, or a regional development bank', why: 'Both lend to governments for long projects. They borrow cheaply on their own standing and pass this on.', not: 'The IDA is kept for the poorest countries.' },
  { text: 'Villages in the poorest province need schools. The country is among the poorest and can hardly pay interest.', who: 'IDA of the World Bank Group', why: 'It gives grants and very cheap loans with long terms to the poorest countries.', not: 'Loans of the IBRD at near-market terms would be too heavy.' },
  { text: 'The Government plans a railway to the neighbouring country, which both want to use.', who: 'The development bank of the region', why: 'Links between neighbours are a main task of regional development banks, and both countries are members.', not: 'The Fund does not lend for projects.' },
];
const FIRM: Need[] = [
  { text: 'A private maker of solar pumps looks for a partner who takes shares and also lends. The state gives no guarantee.', who: 'IFC of the World Bank Group', why: 'It works with private firms, takes shares in them and lends without a guarantee of the state.', not: 'IBRD and IDA need a government as borrower or guarantor.' },
  { text: 'A foreign company would build a port if it could be sure that no later government seizes it.', who: 'MIGA of the World Bank Group', why: 'Seizure is a political risk. The agency insures investors and lenders against it.', not: 'A loan would not take away the fear, and the risk of too few ships stays with the company.' },
  { text: 'Banks abroad would lend to a private power plant, but fear that the state may block transfers in dollars.', who: 'MIGA of the World Bank Group', why: 'A ban on transfers is a political risk, and lenders can be insured against it as well.', not: 'The IFC could join the loan, but its loan is no insurance for the others.' },
];
const RULE: Need[] = [
  { text: 'A trading partner has raised its duty on the country’s textiles above the agreed rate.', who: 'World Trade Organization', why: 'It keeps the agreements on tariffs and has a procedure for disputes between members.', not: 'The ICSID settles disputes of foreign investors with states, and not disputes on tariffs.' },
  { text: 'The central bank wants to keep a part of its reserves with a safe partner that serves central banks only.', who: 'Bank for International Settlements', why: 'It takes deposits of central banks and invests for them. It belongs to central banks itself.', not: 'The Fund holds quotas, but it does not manage the reserves of its members.' },
  { text: 'A foreign mining company and the state quarrel over a cancelled licence. Both have agreed to arbitration under a convention on investments.', who: 'ICSID of the World Bank Group', why: 'It provides rules, lists of arbitrators and a registrar. The arbitrators chosen for the case decide.', not: 'The MIGA insures against such acts, but it judges nothing.' },
];
interface Part { ask: string; title: string; points: string[]; guide: string[] }
const SECOND: Part[] = [
  {
    ask: '(b) The country gets a programme of the Fund. Explain in three points why the money comes in steps and with conditions, and what critics say. (3 marks)',
    title: '(b) Money in steps',
    points: ['**The pool must get its money back.** The loan comes from the quotas of all members. Reviews before each step show whether the country will be able to repay.', '**The cause must go, not only the pain.** If the budget and the exchange rate stay as they are, new dollars run out like the old ones.', '**What critics say.** Cuts that come too fast can deepen a slump and hit the poor. This is why programmes now protect a part of social spending.'],
    guide: ['Money of all members, repaid only if the policy holds', 'The cause of the gap must be removed', 'Criticism: cuts that hit growth and the poor'],
  },
  {
    ask: '(b) In the same year the Fund allocates new special drawing rights to all members. Explain in three points what the country gets, how it can use it, and what it costs. (3 marks)',
    title: '(b) New drawing rights',
    points: ['**What it gets.** A reserve asset in proportion to its quota. Its value follows from a basket of five currencies. It is no currency, and firms cannot hold it.', '**How it can use it.** It exchanges drawing rights with other members for dollars or euros and pays for imports, or keeps them as reserves.', '**What it costs.** Nothing as long as it holds them all. On the part used it pays interest at the SDR rate, as interest is paid on the allocation and earned on the holding.'],
    guide: ['A reserve asset by quota, with a value from a basket', 'Exchange for usable currencies of other members', 'Interest on the part that has been used'],
  },
  {
    ask: '(b) “Private banks could do all this.” Answer in three points for development banks and the Fund. (3 marks)',
    title: '(b) Why public institutions',
    points: ['**They lend when others leave.** In a crisis private banks call their loans back. The Fund lends just then.', '**They can wait.** A water network pays back over decades, and much of its benefit is health, for which nobody can send a bill. Private lenders ask for more and sooner.', '**They bring others along.** Their examination and their share in the risk give trust to private lenders. Many projects are financed by both together.'],
    guide: ['Loans in a crisis, when private lenders leave', 'Long terms, and benefits that bring no income', 'Trust that draws private money'],
  },
];
const LAND = ['Aruvania', 'Belmora', 'Corvina', 'Daluria', 'Estovia', 'Farunda'] as const;

function build(rng: Rng): DeskSheet {
  const land = rng.pick(LAND);
  const needs = rng.shuffle([rng.pick(PAY), rng.pick(STATE), rng.pick(FIRM), rng.pick(RULE)]);
  const second = rng.pick(SECOND);
  return {
    prompt: { text: `An adviser to the finance ministry of ${land} finds four files on the desk:\n${needs.map((n) => `- ${n.text}`).join('\n')}\n\n(a) For each file, name the international institution that fits best and give the reason. Say also why another one that comes to mind does not fit. (4 marks)\n${second.ask}` },
    conventions: [`${land} is a member of all institutions that you may name.`],
    checkpoints: [],
    answer: [
      { text: ['**(a) Four files**', ...needs.map((n, i) => `${i + 1}. **${n.who}.** ${n.why} ${n.not}`)].join('\n') },
      { text: [`**${second.title}**`, ...second.points.map((p, i) => `${i + 1}. ${p}`)].join('\n') },
    ],
    guide: [...needs.map((n, i) => step(1, `Part (a), file ${i + 1}: ${n.who}, with the reason and the limit of another`)), ...second.guide.map((g) => step(1, `Part (b): ${g}`))],
    watch: [
      'Ask first who needs help: a state, a firm, an investor or a central bank.',
      'Foreign exchange for payments and money for projects are two different needs.',
      'Name the part of the World Bank Group, not only the group.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const points = s.answer.flatMap((p) => p.text.split('\n')).filter((l) => /^\d\. /.test(l));
  const asked = s.prompt.text.split('\n').filter((l) => l.startsWith('- ')).map((l) => l.slice(2));
  const all = [...PAY, ...STATE, ...FIRM, ...RULE];
  const right = asked.every((t, i) => { const n = all.find((x) => x.text === t); return n !== undefined && (points[i] ?? '').includes(n.who) && (points[i] ?? '').includes(n.why); });
  return right && asked.length === 4 && points.length === 7 && s.checkpoints.length === 0 && s.guide.length === 7 && [PAY, STATE, FIRM, RULE].every((g) => g.filter((n) => asked.includes(n.text)).length === 1);
}

export const housesUnit = unitsFor('R11')(2, 'Case: four files and the right institution', 'Matching the needs of a country with the Fund, the World Bank Group, regional banks and others, then a programme, drawing rights or the case for public lenders', { build, verify });
