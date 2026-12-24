/** K23.d4: a case without figures. What to measure in a firm that has turned to just in time, then risks, people, or a measure that misleads. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { step, unitsFor } from './K21.kit';

interface Case {
  firm: string;
  story: string;
  part: string;
  supplier: string;
  /** A service the firm pays for without knowing whether it is wanted. */
  service: string;
  ask: string;
  missed: string;
  short: string;
  long: string;
  risk: string;
  shield: string;
  people: string;
  bad: string;
  effect: string;
  better: string;
}
const CASES: Case[] = [
  { firm: 'Aravalli Cycles', story: 'builds bicycles and sells them through 300 dealers.', part: 'saddles', supplier: 'a saddle maker in the next town', service: 'sends each order on the day it comes in', ask: 'which dealers need a bicycle on the next day, and which would be content with a fixed day each week', missed: '3% of the loads of saddles were missed', short: 'came some minutes late', long: 'came two days late and stopped the line', risk: 'the only road to the saddle maker is closed after heavy rain', shield: 'saddles for two days in the rainy months', people: 'four storekeepers', bad: 'the price paid for each saddle', effect: 'it has gone back to large monthly loads for a lower price', better: 'price, faults, late loads and stock of saddles together' },
  { firm: 'Meera Kitchens', story: 'builds kitchens to measure for private homes.', part: 'hinges and slides', supplier: 'a trader with one van', service: 'promises to fit a kitchen within ten days of the order', ask: 'whether buyers want ten days, or rather an agreed day that is kept', missed: '4% of the loads were missed', short: 'came an hour late', long: 'came with half of the slides missing', risk: 'the trader has only one van and one driver', shield: 'a second trader for a part of the need', people: 'two clerks who counted the stock', bad: 'the number of kitchens started each week', effect: 'half-built kitchens fill the works while other orders wait', better: 'the number of kitchens finished on the agreed day' },
  { firm: 'Tarang Audio', story: 'makes loudspeakers for shops and web traders.', part: 'magnets', supplier: 'an importer at the port', service: 'packs each loudspeaker in a printed box within the hour', ask: 'whether web traders need the printed box at all, as they send the goods in boxes of their own', missed: '2% of the loads of magnets were missed', short: 'came in the afternoon and not in the morning', long: 'were held for a week at the port', risk: 'ships may be held for a week at the port', shield: 'magnets for one week, as they are small and cheap to keep', people: 'three people who moved pallets', bad: 'the busy hours of the winding machines', effect: 'coils are wound that nobody has ordered', better: 'the hours from order to finished loudspeaker, and orders sent complete' },
  { firm: 'Kaveri Uniforms', story: 'sews uniforms for schools and hospitals.', part: 'cloth', supplier: 'a mill that dyes to order', service: 'sends all sizes of an order in one parcel by express', ask: 'which schools need all sizes at once, and which would take the usual sizes first', missed: '5% of the loads of cloth were missed', short: 'came before noon and not at eight', long: 'came in the wrong shade and had to go back', risk: 'the mill has a single dye bath, and it breaks down once or twice a year', shield: 'undyed cloth at a second dye house', people: 'five people who cut in advance', bad: 'metres of cloth cut each day', effect: 'sizes are cut that nobody has ordered yet', better: 'orders sent complete on the agreed day, and hours from cutting to parcel' },
  { firm: 'Himgiri Ice Cream', story: 'makes ice cream for shops and hotels.', part: 'milk and cream', supplier: 'two dairies outside the town', service: 'fills up every shop on each day of the year', ask: 'whether small shops want a visit each day in winter, when they sell little', missed: '3% of the milk loads were missed', short: 'came twenty minutes late', long: 'arrived too warm and were thrown away', risk: 'power cuts at the dairies in the hot months', shield: 'a contract by which each dairy steps in for the other', people: 'three men from the cold store', bad: 'litres made each shift', effect: 'the cold store is full of flavours that hardly sell', better: 'litres sold fresh, and litres thrown away' },
  { firm: 'Sahyadri Instruments', story: 'makes scales for shops and laboratories.', part: 'sensors', supplier: 'a young firm with one test bench', service: 'repairs every scale within a day of its arrival', ask: 'which owners need the scale back in a day, and which have a second one', missed: '4% of the loads of sensors were missed', short: 'came at noon and not in the morning', long: 'failed the test and had to be made again', risk: 'the young firm may be sold or may run out of money', shield: 'a few weeks of sensors until a second maker is approved', people: 'two inspectors', bad: 'the number of inspections made each day', effect: 'good sensors are tested twice while late orders wait', better: 'faults found by customers, and days from order to delivery' },
];

interface Part { ask: string; title: string; points: string[]; guide: string[] }

const measures = (x: Case): Part => ({
  ask: '(a) The board wants four measures that show whether just in time works, from the supplier to the customer. Propose and explain them. (4 marks)',
  title: '(a) Four measures',
  points: [
    '**Time.** The hours or days from taking an order to handing over the goods, and the share of this time in which somebody works on the order. A shorter time shows that less waits between the steps.',
    `**What the customer wants.** The firm ${x.service}. Before it measures how well it does this, it should ask ${x.ask}. A service that nobody needs only costs money.`,
    `**Missed deliveries, and by how much.** The report says that ${x.missed}. Some ${x.short}, and others ${x.long}. These should stand in separate lines, with their cost. The share that came on time and in full is set against the level agreed with the supplier.`,
    '**The answer to a failure.** How soon is the works or the customer warned? How many causes were found and removed? If both firms share their data by computer, they see trends before the next failure. It also pays to ask why good deliveries went well.',
  ],
  guide: ['Time from order to delivery', `What customers want, here ${x.ask}`, 'Missed deliveries with the length and cost of the delay', 'Response to a failure, with shared data'],
});

const SECOND: Record<'risk' | 'people' | 'bad', (x: Case) => Part> = {
  risk: (x) => ({
    ask: `(b) Name the main risk of just in time in this case, and advise how to deal with it. Give three points. (3 marks)`,
    title: '(b) The risk and how to meet it',
    points: [
      `**The risk.** The works holds hardly any ${x.part}. The case names what can go wrong: ${x.risk}. Without a load the line stops, and there is nothing to live on.`,
      `**A shield that fits.** The firm could arrange ${x.shield}. This costs little against a stop of the line, and it does not bring back the full store.`,
      '**Rupees on both sides.** The expected stops in a year, times the cost of each, belong beside the saving on stock. If the shield costs less than the stops that it prevents, it is worth having. Once the cause is gone, it can be made smaller.',
    ],
    guide: [`Risk: ${x.risk}`, `Shield: ${x.shield}`, 'Expected cost of stops set against the cost of the shield'],
  }),
  people: (x) => ({
    ask: '(b) What does the change mean for the staff named in the case, and how should the firm deal with them? Give three points. (3 marks)',
    title: '(b) The staff',
    points: [
      `**Their work goes.** For ${x.people} there is less to do. This is a saving for the firm only if their pay ends or if they do other useful work.`,
      '**A fair offer first.** The firm should look for posts that are or will soon be vacant, train people for them and keep their pay at first. The cost of this is known and small. The cost of staff who have lost trust is neither.',
      '**The change needs the staff.** Without stock, each fault has to be seen and solved at once by those who do the work. People do this only if an idea does not cost them or a colleague the post. So the promise has to come before the change.',
    ],
    guide: [`Less work for ${x.people}: a saving only if pay ends or other work is found`, 'Vacant posts, training and pay', 'Ideas and care of the staff are needed for just in time'],
  }),
  bad: (x) => ({
    ask: '(b) Discuss the measure that is criticised in the case. Why does it work against just in time, and what should take its place? Give three points. (3 marks)',
    title: '(b) A measure that misleads',
    points: [
      `**What it rewards.** The office is judged by ${x.bad}. The result can be seen: ${x.effect}.`,
      '**Why this harms the flow.** People did what they were measured by, so there is no reason to blame them. The measure looks at one step. The cost arises at another, in stock, waiting and orders that are late.',
      `**What should take its place.** Better are ${x.better}. The whole chain should share this goal, and it should be followed as a trend.`,
    ],
    guide: [`Effect of judging by ${x.bad}`, 'One step looks good and the whole flow suffers', `In its place: ${x.better}`],
  }),
};

function build(rng: Rng): DeskSheet {
  const x = rng.pick(CASES);
  const [a, b] = [measures(x), SECOND[rng.pick(['risk', 'people', 'bad'] as const)](x)];
  const list = (p: Part) => ({ text: [`**${p.title}**`, ...p.points.map((t, i) => `${i + 1}. ${t}`)].join('\n') });
  const lower = (g: string) => `${g.charAt(0).toLowerCase()}${g.slice(1)}`;
  return {
    prompt: {
      text: `${x.firm} ${x.story} A year ago it turned to just in time. Each day a load of ${x.part} now comes from ${x.supplier}, and there is hardly any stock. The firm ${x.service}.\n\nIn the first year ${x.missed}. Some ${x.short}, and others ${x.long}. The works head also points out that ${x.risk}. Since the change there is little work left for ${x.people}.\n\nOne office is still judged by ${x.bad}. Since then ${x.effect}.\n\n${a.ask}\n${b.ask}`,
    },
    conventions: ['Give each point two or three sentences and link it to the case. No figures are needed.'],
    checkpoints: [],
    answer: [list(a), list(b)],
    guide: [...a.guide.map((g) => step(1, `Part (a): ${lower(g)}`)), ...b.guide.map((g) => step(1, `Part (b): ${lower(g)}`))],
    watch: [
      'A measure needs a reason: what will the firm do when it moves?',
      'Do not only count missed deliveries. Say by how much they were missed.',
      'Take the facts of the case for each point.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const x = CASES.find((v) => s.prompt.text.startsWith(v.firm));
  const text = s.answer.map((p) => p.text).join('\n');
  const points = text.split('\n').filter((l) => /^\d\. /.test(l));
  return x !== undefined && s.checkpoints.length === 0 && points.length === 7 && new Set(points).size === 7 && s.guide.length === 7 && s.guide.every((g) => g.marks === 1) && [x.ask, x.missed, x.long].every((y) => text.includes(y));
}

export const theoryUnit = unitsFor('K23')(4, 'Case: is just in time working?', 'Four measures from the supplier to the customer, then the main risk, the staff, or a measure that misleads', { build, verify });
