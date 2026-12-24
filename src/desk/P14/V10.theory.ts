/** V10.d4: a case without figures. Four rights hidden in a plan, then one of three shorter questions. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { step, unitsFor } from './kit';

interface Right { fact: string; name: 'expand' | 'contract' | 'abandon' | 'wait' | 'switch'; because: string; price: string }
interface Case { firm: string; plan: string; rights: readonly [Right, Right, Right, Right]; rival: string; spread: string }

const CASES: Case[] = [
  {
    firm: 'Dronagiri Ropes', plan: 'a mill for climbing ropes',
    rights: [
      { fact: 'The land is reserved for the firm until March of next year at no cost.', name: 'wait', because: 'nothing has been built, and the start can be put off until March', price: 'the outlay for the mill' },
      { fact: 'The hall will be built with room for a second row of machines, which could be ordered later at a price fixed now.', name: 'expand', because: 'the running mill could be made larger', price: 'the fixed price of the second row' },
      { fact: 'The machines can make either climbing ropes or ropes for ships. A change takes a week.', name: 'switch', because: 'the mill can move to the kind of rope that pays more', price: 'the cost of the week’s stop' },
      { fact: 'A shipyard has agreed to buy the whole mill for a fixed sum in year 3 if the firm wants to leave.', name: 'abandon', because: 'the plan can be ended for good', price: 'the sum promised by the shipyard' },
    ],
    rival: 'two rivals have asked for land in the same estate', spread: 'orders for climbing ropes swing with the tourist season',
  },
  {
    firm: 'Netravati Ferries', plan: 'a line of electric boats',
    rights: [
      { fact: 'The permit lets the firm begin in any of the next three years.', name: 'wait', because: 'the firm may choose the year in which it starts', price: 'the outlay for the boats' },
      { fact: 'The boat builder will deliver four more boats at today’s price if they are ordered within two years.', name: 'expand', because: 'the line could run more boats', price: 'today’s price of the four boats' },
      { fact: 'Two of the first six boats are hired and may be handed back after a year.', name: 'contract', because: 'a part of the fleet could go while the rest runs on', price: 'the hire that is saved' },
      { fact: 'The builder will take back all boats for half their price at any time in the first four years.', name: 'abandon', because: 'the firm could give up the line and recover money', price: 'half the price of the boats' },
    ],
    rival: 'the state may give a second permit to another line', spread: 'nobody knows how many commuters will leave the bridge for the boats',
  },
  {
    firm: 'Panchavati Foods', plan: 'a plant for fruit pulp',
    rights: [
      { fact: 'The bank and the builder have agreed that the start may be put off by up to twelve months.', name: 'wait', because: 'the outlay need not be made today', price: 'the outlay for the plant' },
      { fact: 'The plant can pack mango, guava or tomato, whichever can be bought cheaply.', name: 'switch', because: 'the plant can move between inputs', price: 'the cost of cleaning and resetting the line' },
      { fact: 'One of the three cold rooms could be let to a flower trader at a rent already agreed.', name: 'contract', because: 'a part of the plant could be given up while the rest runs on', price: 'the worth of the agreed rent' },
      { fact: 'A cooperative has offered to take over the plant for a fixed sum after year 2.', name: 'abandon', because: 'the plan can be ended for good', price: 'the sum offered by the cooperative' },
    ],
    rival: 'a large juice maker is looking for a site in the same district', spread: 'fruit harvests and their prices differ widely from year to year',
  },
  {
    firm: 'Kalinga Stadiums', plan: 'an indoor sports hall',
    rights: [
      { fact: 'The city keeps the site free for the firm until the end of next year.', name: 'wait', because: 'the firm may watch demand before it builds', price: 'the outlay for the hall' },
      { fact: 'The foundation is strong enough for a second floor, and the city has already allowed it.', name: 'expand', because: 'the hall could get a second floor later', price: 'the cost of the second floor' },
      { fact: 'The floor can be changed in a night from courts to a stage for concerts.', name: 'switch', because: 'the hall can move between two uses', price: 'the cost of each change' },
      { fact: 'Half of the seats are rented and may be returned each June.', name: 'contract', because: 'the firm could cut its size and go on', price: 'the rent that is saved' },
    ],
    rival: 'a school trust thinks of opening its own hall to the public', spread: 'the number of visitors depends on which teams will play there',
  },
  {
    firm: 'Aruna Satellites', plan: 'a ground station for weather pictures',
    rights: [
      { fact: 'The radio band is reserved for the firm for two years, whether or not it builds.', name: 'wait', because: 'the firm can put off the start for two years', price: 'the outlay for the station' },
      { fact: 'A neighbour has given the firm the right to buy the next plot at a fixed price for three more dishes.', name: 'expand', because: 'the running station could get more dishes', price: 'the price of the plot and the dishes' },
      { fact: 'The dishes can serve weather services or shipping firms, after new software is loaded.', name: 'switch', because: 'the station can change its customers', price: 'the cost of the new software' },
      { fact: 'A telecom firm has promised in writing to buy the station for a fixed sum in any of the next five years.', name: 'abandon', because: 'the firm could end the plan and be paid', price: 'the promised sum' },
    ],
    rival: 'a foreign firm may offer such pictures at a lower price', spread: 'it is not known how many services will pay for the pictures',
  },
];
const TWIN: Record<Right['name'], string> = { wait: 'a call on the whole plan', expand: 'a call on the added part', switch: 'a mix of calls and puts, as the firm gives up one use to get another', contract: 'a put on the part that is given up', abandon: 'a put on the whole plan' };
const LABEL: Record<Right['name'], string> = { wait: 'Option to wait', expand: 'Option to expand', switch: 'Option to switch', contract: 'Option to contract', abandon: 'Option to abandon' };

interface Part { ask: string; title: string; points: string[]; guide: string[] }
const SECOND: Record<'worth' | 'method' | 'keep', (x: Case) => Part> = {
  worth: (x) => ({
    ask: '(b) A director says: “The NPV is a little below nil, so all this is of no interest.” Answer with three points. (3 marks)',
    title: '(b) Answer to the director',
    points: [
      '**The NPV shows a plan that nobody can change.** It leaves out what the firm may still decide. The worth of the rights has to be added, less anything that is paid for them.',
      `**Doubt works in favour of these rights.** Here ${x.spread}. The firm gains in good cases and can cut its loss in bad ones. So the rights may be worth a good deal.`,
      '**Near nil, the rights decide.** If the NPV were far below nil, they could hardly save the plan. A small loss may be a fair price for them. They should be valued before the plan is refused.',
    ],
    guide: ['The static NPV leaves out later choices; their worth is added', `Doubt raises the worth of rights: ${x.spread}`, 'With an NPV near nil, the rights can turn the decision'],
  }),
  method: (x) => ({
    ask: '(b) The rights are to be valued by the Black-Scholes formula. Give three reasons why the result needs care here. (3 marks)',
    title: '(b) Care with the formula',
    points: [
      `**The volatility is not known.** The worth of the plan can swing widely: ${x.spread}. But the plan is not traded, so the standard deviation has to be estimated, and the result hangs on it.`,
      '**The rights can be used on many days.** The basic formula is for a right on its last day only. Where early use may pay, as with a put or when waiting costs receipts, a tree is the better tool.',
      '**The rights touch each other.** If one of them ends or cuts the plan, the others lose their object. Values found one by one must not simply be added.',
    ],
    guide: ['The volatility of a plan can only be estimated', 'The basic formula holds for use on the last day only', 'Rights over one plan influence each other'],
  }),
  keep: (x) => ({
    ask: `(b) It is also known that ${x.rival}. What does this mean for the right to wait, and what should the firm do about it? Give three points. (3 marks)`,
    title: '(b) Waiting beside a rival',
    points: [
      `**The right is no longer the firm’s alone.** As ${x.rival}, part of the market may be gone when the firm starts. The later cash flows are worth less than the tree shows.`,
      '**Lost receipts work like dividends.** Whoever waits does not get them. They have to be taken off the worth of the cash flows before the right to wait is valued.',
      '**Compare again and act.** The firm should set the NPV of an early start against the lower worth of waiting. It may also secure its place, for example by contracts with customers, so that the right keeps more of its worth.',
    ],
    guide: [`The right is shared: ${x.rival}`, 'Receipts lost by waiting lower the worth of the right', 'Compare the early start again, or secure the place in the market'],
  }),
};

function build(rng: Rng): DeskSheet {
  const x = rng.pick(CASES);
  const second = SECOND[rng.pick(['worth', 'method', 'keep'] as const)](x);
  const rights = rng.shuffle(x.rights);
  const lower = (g: string) => `${g.charAt(0).toLowerCase()}${g.slice(1)}`;
  return {
    prompt: {
      text: `${x.firm} plans ${x.plan}. The finance team has worked out an NPV that is slightly below nil. The file also contains these notes:\n${rights.map((r) => `- ${r.fact}`).join('\n')}\n\n(a) Each note gives the firm a real option. Name it, say why, and say which option on a share it works like and what plays the part of the exercise price. (4 marks)\n${second.ask}`,
    },
    conventions: ['Answer in full sentences and link each point to the case. No figures are needed.'],
    checkpoints: [],
    answer: [
      { text: ['**(a) Four rights**', ...rights.map((r, i) => `${i + 1}. **${LABEL[r.name]}**, since ${r.because}. It works like ${TWIN[r.name]}. The part of the exercise price is played by ${r.price}.`)].join('\n') },
      { text: [`**${second.title}**`, ...second.points.map((p, i) => `${i + 1}. ${p}`)].join('\n') },
    ],
    guide: [...rights.map((r) => step(1, `Part (a): ${lower(LABEL[r.name])}, ${r.name === 'switch' ? 'a mix of calls and puts' : TWIN[r.name].replace(/ on .*/, '')}, with ${r.price} as exercise price`)), ...second.guide.map((g) => step(1, `Part (b): ${lower(g)}`))],
    watch: [
      'Ask of each note: has the plan begun, and would the step start, enlarge, cut, end or change it?',
      'Paying a fixed sum to receive something is a call. Giving something up for a fixed sum is a put.',
      'Contracting leaves a part of the plan alive. Abandoning ends it.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const x = CASES.find((c) => s.prompt.text.startsWith(c.firm));
  const points = s.answer.flatMap((p) => p.text.split('\n')).filter((l) => /^\d\. /.test(l));
  return x !== undefined && s.checkpoints.length === 0 && points.length === 7 && new Set(points).size === 7 && s.guide.length === 7 && s.guide.every((g) => g.marks === 1) && x.rights.every((r) => s.prompt.text.includes(r.fact) && points.some((p) => p.includes(LABEL[r.name]) && p.includes(r.because)));
}

export const theoryUnit = unitsFor('V10')(4, 'Case: four rights in a file', 'Naming real options in a case and their twins among calls and puts, then their worth, the formula, or a rival', { build, verify });
