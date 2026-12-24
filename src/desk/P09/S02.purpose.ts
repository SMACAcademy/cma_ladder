/** S02.d3: what a good vision does for a firm; then goals and objectives in both usages, points to watch, what objectives are for, or values and governance. */
import { OWN_FIGURES, sceneUnit, type Part } from './S01.kit';

interface Firm {
  name: string;
  opening: string;
  vision: string;
  /** What the vision does, in four clauses. */
  inspires: string;
  joins: string;
  far: string;
  brave: string;
  /** A broad aim, and a precise one that serves it. */
  broad: string;
  exact: string;
  /** What is wrong with the present list of aims: number, periods, proof; each with a remedy. */
  many: string;
  few: string;
  periods: string;
  spans: string;
  vague: string;
  proof: string;
  /** What the aims settle: towards the world outside, in a choice, in the yearly talk. */
  world: string;
  choice: string;
  judge: string;
  /** A value, and a check at the top. */
  value: string;
  check: string;
}

const FIRMS: Firm[] = [
  {
    name: 'Udaya Hearing',
    opening: 'Udaya Hearing makes hearing aids. Its vision is: “A grandmother in any village will hear the first word of her grandchild.” The staff know it by heart. The list of objectives, however, has 38 lines. Most run to the end of the month, and one of them reads “improve our spirit”.',
    vision: 'a village in which old people hear their families', inspires: 'a worker at the bench sees a face behind each small part', joins: 'the laboratory and the sellers in the villages can see that they work for the same end', far: 'the firm will train hearing helpers, although this pays only after years', brave: 'engineers may try an aid that is charged by the sun, even if the first ones fail',
    broad: 'help many more old people in villages to hear', exact: 'fit 9,000 aids in villages by 31 March 2029',
    many: '38 objectives are too many, as nobody can keep them in mind', few: 'choose about six, spread over buyers, quality, staff and money', periods: 'nearly all aims end with the month', spans: 'add aims for one year and for five years and see that they fit together', vague: '“improve our spirit” does not say how one will know', proof: 'ask the staff the same ten questions twice a year',
    world: 'doctors and families see that the firm wants to serve villages and not only cities', choice: 'the firm can prefer a cheap and sturdy aid to a tiny one for rich buyers', judge: 'the sellers can be judged by aids that are still worn after a year',
    value: 'never sell an aid to someone whom it cannot help', check: 'outside directors ask why aids come back',
  },
  {
    name: 'Prithvi Pumps',
    opening: 'Prithvi Pumps makes pumps for farms. Its vision is: “No field in our dry districts will lie bare for want of water.” Farmers quote it with respect. The yearly plan has only one objective, sales. It covers twelve months and nothing beyond, and a second line says “be a good neighbour”.',
    vision: 'dry districts in which every field is green', inspires: 'fitters drive out on a holiday when a pump has stopped', joins: 'the foundry, the fitters and the office all ask whether the water runs', far: 'the firm works on pumps that save water, although wasteful ones sell better today', brave: 'a team may test a pump driven by wind, although nobody in the trade does so',
    broad: 'bring water to more dry fields', exact: 'install 4,000 pumps in the three driest districts by 30 June 2029',
    many: 'one objective, sales, is too few, as all else is neglected', few: 'add objectives for repair, for saving water and for the skill of the fitters', periods: 'the plan covers only one year', spans: 'add an aim for the next five years, from which the aim of each year is taken', vague: '“be a good neighbour” does not say how one will know', proof: 'let the village councils give a mark each year',
    world: 'farmers, lenders and the state see which districts the firm wants to serve', choice: 'the firm can prefer a repair shop in a dry district to a sales hall in the city', judge: 'the service head can be judged by the days on which pumps stand still',
    value: 'tell a farmer when a smaller pump is enough', check: 'the board has the advice of the sellers tested by outsiders',
  },
  {
    name: 'Tara School Buses',
    opening: 'Tara School Buses drives 6,000 children a day. Its vision is: “Every child arrives safe, on time and in a good mood.” Parents like it. The managers have written 52 objectives, all for this term. One of them says “drive with more feeling”.',
    vision: 'children who arrive safe, on time and cheerful', inspires: 'drivers are proud of a quiet and careful tour', joins: 'the workshop, the drivers and the planners know that a late or unsafe bus is a fault of all', far: 'the firm renews its buses early, although old ones would run for some more years', brave: 'planners may try tours with a helper on board, although no rival has one',
    broad: 'make the way to school safer', exact: 'have no more than two accidents for a million kilometres in the year that ends in March 2028',
    many: '52 objectives are too many, as no driver can keep them in mind', few: 'choose about five, for safety, time, children, staff and cost', periods: 'all aims are for this term', spans: 'add aims for the year and for the renewal of the buses over ten years', vague: '“drive with more feeling” does not say how one will know', proof: 'count hard stops, or let the helper on board give a mark',
    world: 'schools and parents see what the firm promises them and what it does not', choice: 'the planners can prefer a longer way without a dangerous crossing', judge: 'the head of the workshop can be judged by buses that break down on tour',
    value: 'no bus leaves the yard with a known fault', check: 'an outside engineer reports to the board on the state of the buses',
  },
  {
    name: 'Indravati Honey',
    opening: 'Indravati Honey buys from 700 forest families. Its vision is: “The forest feeds its people, and nobody has to cut it down.” It stands on each jar. The firm has set itself one objective only, the litres sold this year. In a speech the head added: “We must become more honest.”',
    vision: 'a forest that stands and feeds its people', inspires: 'collectors guard the trees and not only the honey', joins: 'families in the forest and packers in the town see that they depend on each other', far: 'the firm plants flowering trees that will give honey only after eight years', brave: 'the firm may try to sell wax and herbs, although it has no experience with them',
    broad: 'give more forest families a living', exact: 'buy from 1,000 families at a fixed price by December 2028',
    many: 'one objective, litres, is too few, as it could be reached by harming the forest', few: 'add objectives for trees, for the income of families and for purity', periods: 'the only aim ends with this year', spans: 'add an aim for ten years, as trees need time to grow', vague: '“become more honest” does not say how one will know', proof: 'publish the price paid to families and let outsiders test the jars',
    world: 'families, shops and the forest office see what the firm wants to stand for', choice: 'the buyers can refuse cheap honey from cleared land', judge: 'the head of buying can be judged by families who stay for years',
    value: 'write on the jar exactly what is in it', check: 'a member of the families sits on the board and sees the accounts',
  },
  {
    name: 'Ujjwal Labs',
    opening: 'Ujjwal Labs tests blood for small clinics. Its vision is: “No one waits in fear for a result.” Nurses say that it moved them to apply. The firm works with 41 objectives, and each has a date within the next two months. One of them is “be friendlier on the phone”.',
    vision: 'patients who no longer wait in fear', inspires: 'staff on the night shift hurry for a person and not for a number', joins: 'drivers, testers and the phone desk see one chain from the clinic to the patient', far: 'the firm sets up small laboratories in the hills, although they earn little at first', brave: 'testers may try a method that needs one drop of blood, although it may fail',
    broad: 'let patients know their results sooner', exact: 'send 95% of all results within six hours by 30 September 2028',
    many: '41 objectives are too many, and the important ones are lost among them', few: 'choose about six, for speed, correct results, staff and cost', periods: 'every aim ends within two months', spans: 'add aims for the year and for the new laboratories over five years', vague: '“be friendlier on the phone” does not say how one will know', proof: 'ask 100 callers each month for a mark',
    world: 'clinics and patients see that speed matters here more than the lowest price', choice: 'the firm can prefer a second driver to a finer reception hall', judge: 'the head of the night shift can be judged by results sent within six hours',
    value: 'admit a wrong result at once', check: 'the board receives a list of all errors from someone outside the laboratory',
  },
  {
    name: 'Nandini Toys',
    opening: 'Nandini Toys makes wooden toys. Its vision is: “Children will play with our toys and later give them to their own children.” Carpenters apply from far away. The only objective in the plan is profit for the current year. The sales head would like to add “more beauty”.',
    vision: 'toys that pass from parents to children', inspires: 'carpenters sand an edge once more, although nobody would notice', joins: 'designers, carpenters and sellers all ask whether a toy will last', far: 'the firm buys land for its own trees, although they can be cut only after twenty years', brave: 'designers may try a toy that can be repaired at home, although it may sell less',
    broad: 'make toys that last longer', exact: 'bring toys returned as broken down from 30 to 10 in 1,000 by March 2029',
    many: 'one objective, profit, is too few, as wood and care could be saved to reach it', few: 'add objectives for life of the toys, for safety and for young carpenters', periods: 'the plan ends with the current year', spans: 'add aims for five years and for the wood of the next twenty', vague: '“more beauty” does not say how one will know', proof: 'let a jury of parents and designers judge each new toy',
    world: 'parents and shops see that the firm does not make throw-away goods', choice: 'the buyers can prefer hard wood to a cheaper soft one', judge: 'the head of the works can be judged by toys that come back broken',
    value: 'no paint that could harm a child', check: 'outside directors read each complaint about safety',
  },
];

const up = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

const benefits = (f: Firm): Part => ({
  ask: `(a) What are the benefits of a good vision? Explain four of them and show each at ${f.name}. (4 marks)`,
  title: '(a) Four benefits of a good vision',
  points: [
    `**It inspires.** People give more for a picture that moves them than for a figure. This firm wants ${f.vision}. As a result, ${f.inspires}.`,
    `**It gives a common purpose.** Departments with different tasks feel that they belong together. Here ${f.joins}.`,
    `**It encourages long-term thinking.** A distant picture gives a reason to forgo a gain today. Here ${f.far}.`,
    `**It encourages new ways and some risk.** Whoever knows the aim dares to leave the usual path. Here ${f.brave}.`,
  ],
  guide: ['Inspiration and motivation, with the case', 'Common identity and purpose, with the case', 'Long-term thinking, with the case', 'Trials and readiness to take risks, with the case'],
});

const twoWords = (f: Firm): Part => ({
  ask: `(b) “Goals and objectives are the same.” Discuss, with an example of each for ${f.name}. State which usage of the two words you follow. (3 marks)`,
  title: '(b) Goals and objectives',
  points: [
    '**What all agree on.** Both words name results that a firm wants to reach. They follow from the vision and the mission, and objectives put them into practice and serve as a yardstick for judging performance. So the two are related, but not the same.',
    `**The usage followed here.** A goal is broad: “${up(f.broad)}.” An objective is concrete and shows how the goal will be reached: “${up(f.exact)}.”`,
    '**The other usage.** Some texts call goals close-ended, as they are precise and one can say when they are reached. They call objectives open-ended, as they describe a future state for which the firm keeps working. An answer should therefore say what it means by each word.',
  ],
  guide: ['What the two have in common, and that they differ', 'One usage stated clearly, with a goal and an objective for the firm', 'The other usage named: close-ended goals and open-ended objectives, or the reverse of the usage chosen'],
});

const watchPoints = (f: Firm): Part => ({
  ask: `(b) Judge the present objectives of ${f.name} by multiplicity, periodicity and verifiability, and suggest a remedy for each fault. (3 marks)`,
  title: '(b) Three points to watch',
  points: [
    `**Multiplicity** asks how many objectives there are and which areas they cover. Here ${f.many}. The firm should ${f.few}.`,
    `**Periodicity** asks for which periods objectives are set and whether these fit together. Here ${f.periods}. The firm should ${f.spans}.`,
    `**Verifiability** asks how one can tell that an objective has been met. Here ${f.vague}. Where no plain figure fits, a judgement can serve. The firm could ${f.proof}.`,
  ],
  guide: ['Multiplicity explained, with the fault and a remedy', 'Periodicity explained, with the fault and a remedy', 'Verifiability explained, with the fault and a remedy'],
});

const uses = (f: Firm): Part => ({
  ask: `(b) What are objectives good for in strategic management? Explain three uses, with reference to ${f.name}. (3 marks)`,
  title: '(b) Three uses of objectives',
  points: [
    `**They define how the firm relates to its surroundings.** Outsiders learn what the firm stands for and whom it serves. With clear objectives, ${f.world}.`,
    `**They guide decisions.** They turn vision and mission into results, and so show which of two ways to take. With clear objectives, ${f.choice}.`,
    `**They are the standard for judging performance.** Results can be held against what was wanted, for the firm and for each person. Here ${f.judge}.`,
  ],
  guide: ['Relation of the firm with its environment, with the case', 'Basis for decisions that serve vision and mission, with the case', 'Standard for appraising performance, with the case'],
});

const governance = (f: Firm): Part => ({
  ask: `(b) What do values and corporate governance add to a vision? Explain three points, with reference to ${f.name}. (3 marks)`,
  title: '(b) Values and governance',
  points: [
    `**Values set the limits.** A vision says where to go, and values say how people may behave on the way. A fitting value here would be: ${f.value}.`,
    `**Corporate governance directs and controls the company.** Checks and balances see to it that managers act for the owners and within the law. An example here: ${f.check}.`,
    '**They need each other.** Rules without values are kept only while somebody is watching. Values without checks may give way when a bonus is at stake. Together they protect the trust on which a lasting advantage rests.',
  ],
  guide: ['Values as limits of conduct, with an example', 'Corporate governance: meaning and purpose, with an example', 'Why values and checks are both needed'],
});

export const purposeUnit = sceneUnit<Firm>('S02', 3, {
  title: 'What a vision and objectives are good for',
  asks: 'Four benefits of a good vision, then three points on goals and objectives, on points to watch, on the uses of objectives or on values and governance',
  convention: OWN_FIGURES,
  scenes: FIRMS,
  opening: (f) => f.opening,
  first: benefits,
  seconds: [twoWords, watchPoints, uses, governance],
  own: (f) => [f.vision, f.inspires, f.joins, f.far, f.brave],
  watch: [
    'A benefit is what the vision brings about. That it is vivid or credible is a quality and not a benefit.',
    'On goals and objectives, both usages earn full marks if the words are defined first and the examples fit the definition.',
    'Name the term, explain it in one sentence, and then take a fact from the case.',
  ],
});
