/** T04.d5: theory. Four kinds of layout matched to the parts of a works, and three location factors in a firm's case. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { step, unitsFor } from './kit';

interface Case {
  firm: string;
  /** Four parts of the works: many kinds of jobs, one product in mass, one product too large to move, a family of parts. */
  process: string;
  product: string;
  fixed: string;
  cell: string;
  /** Three facts about a new site, each with the factor behind it and what follows. */
  facts: readonly (readonly [fact: string, factor: string, so: string])[];
}
const CASES: Case[] = [
  {
    firm: 'Tapti Engineering',
    process: 'a repair shop, where each job is different', product: '4,00,000 door locks a year, all of one model', fixed: 'boilers of 60 tonnes, built for power stations', cell: 'thirty sizes of flanges that need the same five machines',
    facts: [['the steel for the boilers comes by rail in heavy plates', 'Materials and transport', 'A site beside a railway siding saves loading twice.'], ['good welders are found only around two old shipyards', 'Labour', 'The firm should look there, or plan time and money for training.'], ['one state asks for costly filters that others do not require', 'Law and environment', 'The cost of the filters belongs in the comparison. But rules may get stricter elsewhere as well.']],
  },
  {
    firm: 'Sabarmati Medical',
    process: 'a test laboratory, where every sample takes a way of its own', product: 'the filling of 90,000 like syringes a day', fixed: 'a scanner of 12 tonnes, too heavy to be moved before it is finished', cell: 'twenty kinds of clamps that are cut, bent and polished alike',
    facts: [['hospitals want spare parts within four hours', 'Nearness to customers', 'A place close to the airport or to the large hospitals is needed.'], ['the filling of syringes must not stop for a power cut', 'Power and water', 'A safe supply counts more than a cheap one.'], ['three engineering colleges lie in one of the towns', 'Labour', 'Young engineers are easier to find there year after year.']],
  },
  {
    firm: 'Betwa Woodcraft',
    process: 'a workshop for furniture made to order', product: 'one model of school desk, 2,000 a week', fixed: 'wooden houseboats, finished on the slipway where they are begun', cell: 'a family of forty chair legs that need turning, sanding and drilling',
    facts: [['timber loses half its weight when it is sawn and dried', 'Materials and transport', 'Sawing should be done near the forest, as only half of the weight then travels on.'], ['buyers like to compare furniture and go to streets with many shops', 'Customers and rivals', 'The showroom should be among its rivals, although the works need not be.'], ['the people of one village have protested against the noise of saws', 'Support of the community', 'Another place, or good walls against noise, avoids years of quarrel.']],
  },
  {
    firm: 'Kosi Food Machines',
    process: 'a tool room that makes single moulds and gauges', product: 'one model of kitchen mixer, 700 a day', fixed: 'ovens of 40 m for biscuit works, put together and tested on one spot', cell: 'a family of gear wheels with like shapes in many sizes',
    facts: [['mixers are bulky, while their parts are small and light', 'Nearness to customers', 'Final assembly should be near the large cities, as boxes full of air are dear to carry.'], ['one state gives back a part of the wages for five years', 'Support by the government', 'This lowers the cost for a time. The site must still make sense when the support ends.'], ['floods have closed the roads to one site in two of the last ten years', 'Nature and climate', 'The loss of these weeks belongs in the comparison, and so does the cost of insurance.']],
  },
  {
    firm: 'Yamuna Aerospace',
    process: 'a workshop for trial parts, no two of them alike', product: 'rivets of one size, made by the million', fixed: 'the body of a cargo plane, which stays in its hangar for a year', cell: 'a family of brackets that all need milling, drilling and coating',
    facts: [['finished wings can be moved only on very wide roads or by water', 'Transport', 'A site at a river port or beside a runway is almost a must.'], ['much of the design is secret, and experts have to be checked', 'Labour', 'A town where such experts already live saves years.'], ['test flights need free sky and few neighbours', 'Law and environment', 'Places near large cities are ruled out from the start.']],
  },
  {
    firm: 'Palar Printing',
    process: 'a studio for posters, menus and invitations, each to order', product: 'one weekly magazine with 6,00,000 copies', fixed: 'stage curtains of 30 m that are painted where they hang', cell: 'a family of folding boxes that are all cut, creased and glued',
    facts: [['the magazine must reach the shops on the morning after it is printed', 'Nearness to customers', 'The presses should be near the centre of the area that they serve.'], ['paper comes by ship from abroad', 'Materials and transport', 'A place near a port saves carriage on heavy rolls.'], ['the inks give off fumes that the city no longer allows', 'Law and environment', 'The works needs an estate where such firms are allowed, or other inks.']],
  },
];

function build(rng: Rng): DeskSheet {
  const x = rng.pick(CASES);
  const parts = rng.shuffle([x.process, x.product, x.fixed, x.cell]);
  const kinds: Record<string, string> = {
    [x.process]: '**Process layout.** Like machines stand together, and each job takes the way it needs. It can handle great variety. The price is much carrying, waiting between the steps, and harder control.',
    [x.product]: '**Product layout.** Machines stand in the order of the work. There is little carrying, and a unit costs little. It needs large and steady demand, and one stop halts the whole line.',
    [x.fixed]: '**Fixed-position layout.** The product stays, and people, tools and materials come to it, as it is too large to be moved. The work of many trades at one place has to be planned with care.',
    [x.cell]: '**Cellular layout.** Unlike machines stand close together and make the whole family, as group technology suggests. Ways and set-ups are short. The family must be large enough to keep the cell busy.',
  };
  const names: Record<string, string> = { [x.process]: 'process layout', [x.product]: 'product layout', [x.fixed]: 'fixed-position layout', [x.cell]: 'cellular layout' };
  return {
    prompt: {
      text: `${x.firm} plans to put all its work on one new site. The work has four parts: ${parts.join('; ')}.\n\n(a) Which layout fits each of the four parts? Describe each layout, with a strong and a weak point. (4 marks)\n(b) In the search for the site, three facts have come up: ${x.facts.map((f) => f[0]).join('; ')}. For each fact, name the location factor behind it, and say what follows for the choice. (3 marks)`,
    },
    conventions: ['Give each point two or three sentences. No figures are needed.'],
    checkpoints: [],
    answer: [
      { text: ['**(a) Four layouts**', ...parts.map((p, i) => `${i + 1}. For ${p}: ${kinds[p]}`)].join('\n') },
      { text: ['**(b) Location factors**', ...x.facts.map(([f, k, so], i) => `${i + 1}. **${k}.** Fact: ${f}. ${so}`)].join('\n') },
    ],
    guide: [
      ...parts.map((p) => step(1, `Part (a): ${names[p]} for ${p}, with a strong and a weak point`)),
      ...x.facts.map(([, k], i) => step(1, `Part (b), fact ${i + 1}: ${k.toLowerCase()}, with what follows`)),
    ],
    watch: [
      'A process layout is named after the kind of work done in each room. It does not show the order of the process.',
      'A combination is allowed: one site may hold several layouts side by side.',
      'Name the factor and the consequence. Repeating the fact earns nothing.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const x = CASES.find((c) => s.prompt.text.startsWith(`${c.firm} `));
  if (!x) return false;
  const answer = s.answer.map((p) => p.text).join('\n');
  const points = answer.split('\n').filter((l) => /^\d\. /.test(l));
  const fits = ([[x.process, 'Process'], [x.product, 'Product'], [x.fixed, 'Fixed-position'], [x.cell, 'Cellular']] as const).every(([p, k]) => s.prompt.text.includes(p) && points.some((l) => l.includes(`For ${p}: **${k} layout.**`)));
  return fits && x.facts.every(([f]) => s.prompt.text.includes(f) && answer.includes(f)) && points.length === 7 && new Set(points).size === 7 && s.checkpoints.length === 0 && s.guide.length === 7 && s.guide.every((g) => g.marks === 1);
}

export const theoryUnit = unitsFor('T04')(5, 'Theory: four layouts and three location factors', 'The fitting layout for each part of a works, then the factors behind three facts about sites', { build, verify });
