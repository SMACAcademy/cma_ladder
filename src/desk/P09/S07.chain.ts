/** S07.d2: the value chain of a firm: four activities found in a case, then support activities, ways to an advantage, or the test of a strength. */
import { sceneUnit, type Part } from './S01.kit';

interface Firm {
  name: string;
  opening: string;
  inbound: string;
  operations: string;
  outbound: string;
  service: string;
  /** Support activities as they could look here. */
  buying: string;
  method: string;
  people: string;
  /** Lower cost, a link that saves work, higher value, and a narrow group to serve: "It could …". */
  cheaper: string;
  better: string;
  link: string;
  niche: string;
  /** The strength to be tested. */
  strength: string;
  value: string;
  rare: string;
  copy: string;
}

const FIRMS: Firm[] = [
  {
    name: 'Kaju House', opening: 'Kaju House sells roasted cashew nuts. Raw nuts come by ship and lie in dry sheds until they are needed. Women with long practice shell and roast them by a family method that nobody outside knows. Vans bring the tins to shops overnight. If a tin is stale, a new one is at the customer’s door the next day.',
    inbound: 'raw nuts arrive by ship and are stored in dry sheds', operations: 'the nuts are shelled, roasted and filled into tins', outbound: 'vans bring the finished tins to the shops overnight', service: 'a stale tin is replaced at the customer’s door within a day',
    buying: 'it buys raw nuts, tins and vans, and compares offers from several countries', method: 'it searches for a way to shell nuts without breaking them', people: 'it trains young shellers beside experienced ones and rewards whole nuts',
    cheaper: 'fill the vans on their way back, so that each delivery costs less', better: 'print the day of roasting on each tin, which buyers of gifts will pay for', link: 'nuts sorted by size on arrival burn less often in the roaster', niche: 'roast nuts without salt for hospitals and sell to nobody else',
    strength: 'the family method of roasting', value: 'customers must taste the difference and come for it', rare: 'no other firm knows the method', copy: 'a rival would need years of trials to find it',
  },
  {
    name: 'Pawan Coolers', opening: 'Pawan Coolers makes air coolers in Jodhpur. Sheets and motors are counted in at the gate and kept in racks. The sheets are cut and bent and the motors are fitted. Finished coolers wait in three depots, so that a shop gets them within a day when the heat comes. Mechanics on motorcycles repair any cooler within four hours, even in the desert.',
    inbound: 'sheets and motors are counted in at the gate and kept in racks', operations: 'sheets are cut and bent, and motors are fitted', outbound: 'finished coolers wait in depots and reach a shop within a day', service: 'mechanics repair any cooler within four hours',
    buying: 'it signs contracts for motors, sheets and motorcycles', method: 'it develops a fan that needs less water', people: 'it finds and trains mechanics in small desert towns',
    cheaper: 'cut the sheets by a new pattern that leaves less waste', better: 'promise the repair in writing, so that buyers pay a little more for peace of mind', link: 'a better test at the end of the line saves many trips of the mechanics', niche: 'make only light coolers that army camps can carry from place to place',
    strength: 'the network of mechanics in the desert', value: 'buyers must prize a quick repair in the heat', rare: 'other makers send a mechanic after three days at best', copy: 'a rival would have to find and train people in a hundred small towns',
  },
  {
    name: 'Akshar Press', opening: 'Akshar Press prints school books. Paper rolls are checked for damp and stored off the ground. The books are set, printed and bound. Before the school year begins, lorries take them to 4,000 schools by a plan that the press has improved for thirty years. If pages are missing, the school gets new copies within the week.',
    inbound: 'paper rolls are checked for damp and stored off the ground', operations: 'the books are set, printed and bound', outbound: 'lorries take the finished books to 4,000 schools by a plan', service: 'schools get new copies within the week if pages are missing',
    buying: 'it buys paper and ink for the whole year when they are cheapest', method: 'it tries out a glue that keeps the pages in place for ten years', people: 'it recruits printers and trains drivers for the busy weeks',
    cheaper: 'print long runs of one title, so that the machines stop less often', better: 'pack the books by class, so that teachers can hand them out at once', link: 'a print plan that follows the routes of the lorries saves a second loading', niche: 'print only books with raised letters for schools for the blind',
    strength: 'the delivery plan for 4,000 schools', value: 'schools must need all books on the first day', rare: 'no other press reaches all schools in time', copy: 'the plan rests on thirty years of notes and contacts with the schools',
  },
  {
    name: 'Chandan Soaps', opening: 'Chandan Soaps makes sandal soap by hand. Oils arrive in drums, are tested and stored in a cool cellar. Soap makers boil, scent and cut the bars and let them rest for six weeks. The bars go to hotels in small boxes twice a week. The firm trains the hotels’ staff in how to show the soap and takes back what is not used.',
    inbound: 'oils arrive in drums, are tested and stored in a cool cellar', operations: 'soap is boiled, scented and cut, and the bars rest for six weeks', outbound: 'the boxes with finished bars go to the hotels twice a week', service: 'hotel staff are trained after the sale and unused soap is taken back',
    buying: 'it buys oils, drums and boxes and looks for a second source of sandal oil', method: 'it works on a bar that lasts longer in water', people: 'it takes on two apprentices a year and lets them learn from the masters',
    cheaper: 'use one size of box for all bars', better: 'press the name of the hotel into each bar, for which hotels gladly pay', link: 'oil that is tested on arrival spoils no batch after six weeks of waiting', niche: 'make only a mild soap for babies and sell it through clinics',
    strength: 'the skill of its soap makers', value: 'the hotels must want a soap that feels different', rare: 'only a handful of people still know the craft', copy: 'an apprentice needs six years to learn it',
  },
  {
    name: 'Drishti Scopes', opening: 'Drishti Scopes builds microscopes for schools. Glass and brass are delivered each Monday and handed out to the benches by a list. The lenses are ground and the microscopes put together. Finished sets are kept in padded crates and sent out by rail. A teacher who has a question can call a trainer, who also visits the school if need be.',
    inbound: 'glass and brass are delivered on Mondays and handed out to the benches by a list', operations: 'lenses are ground and the microscopes are put together', outbound: 'finished sets are kept in padded crates and sent out by rail', service: 'a trainer answers questions of teachers and visits the schools',
    buying: 'it buys glass, brass and rail space for the whole works', method: 'it develops a lens that does not scratch', people: 'it finds trainers among former teachers and pays them well',
    cheaper: 'grind eight lenses at a time in place of one', better: 'send lesson plans with each set, so that schools choose it over a cheaper one', link: 'what teachers tell the trainer helps the works to avoid the same fault', niche: 'build only sets that work by daylight, for village schools without power',
    strength: 'the trust of teachers in its trainers', value: 'schools must choose the set because of the help that comes with it', rare: 'other makers leave the schools alone after the sale', copy: 'trust between people grows only over years',
  },
];

const activities = (f: Firm): Part => ({
  ask: `(a) Name and explain four primary activities of the value chain that can be seen in the case of ${f.name}. (4 marks)`,
  title: '(a) Four primary activities',
  points: [
    `**Inbound logistics** receives, checks, stores and hands out inputs before the work on them begins. In the case, ${f.inbound}.`,
    `**Operations** turn the inputs into the finished product, including tests and packing at the works. In the case, ${f.operations}.`,
    `**Outbound logistics** stores finished goods and brings them to the buyers on time. In the case, ${f.outbound}.`,
    `**Service** keeps up or raises the value of the product after it has been sold. In the case, ${f.service}.`,
  ],
  guide: ['Inbound logistics, explained and found in the case', 'Operations, explained and found in the case', 'Outbound logistics, explained and found in the case', 'Service, explained and found in the case'],
});

const support = (f: Firm): Part => ({
  ask: `(b) Explain three support activities and say what each could do at ${f.name}. (3 marks)`,
  title: '(b) Three support activities',
  points: [
    `**Procurement** acquires the resources that all other activities need, from materials to services. At ${f.name}, ${f.buying}.`,
    `**Technology development** improves products, processes and know-how, with or without a new machine. At ${f.name}, ${f.method}.`,
    `**Human resource management** recruits, trains, develops and rewards the people in every activity. At ${f.name}, ${f.people}.`,
  ],
  guide: ['Procurement, with an example for the firm', 'Technology development, with an example for the firm', 'Human resource management, with an example for the firm'],
});

const ways = (f: Firm): Part => ({
  ask: `(b) Explain cost leadership, differentiation and focus. Show with one example each how ${f.name} could use them. (3 marks)`,
  title: '(b) Three ways to an advantage',
  points: [
    `**Cost leadership.** The firm serves the whole market at the lowest cost of its trade and saves in every activity of the chain. It could ${f.cheaper}. Links between activities save cost too: ${f.link}.`,
    `**Differentiation.** The firm serves the whole market, but does some activity in a special way for which buyers pay more than it costs. It could ${f.better}.`,
    `**Focus.** The firm serves one narrow group of buyers better or more cheaply than firms that sell to everybody. It could ${f.niche}.`,
  ],
  guide: ['Cost leadership: lowest cost in the whole market, with a saving in the chain', 'Differentiation: something special that buyers pay for, with an example', 'Focus: one narrow group of buyers, with an example'],
});

const test = (f: Firm): Part => ({
  ask: `(b) The owner regards ${f.strength} as the greatest strength of the firm. Test it by value, rareness and imitability. (3 marks)`,
  title: '(b) A strength put to the test',
  points: [
    `**Value.** A strength brings an advantage only if it does something for customers. Here, ${f.value}. The firm should ask them and not take it for granted.`,
    `**Rareness.** What all rivals have is needed to stay in the trade, but it sets nobody apart. Here, ${f.rare}, so the strength is rare.`,
    `**Imitability.** The harder a strength is to copy, the longer the lead lasts. Here, ${f.copy}. The firm must also be organised to use it, or it is wasted.`,
  ],
  guide: ['Value for customers, applied to the strength', 'Rareness among rivals, applied to the strength', 'Imitability and how long the lead lasts, applied to the strength'],
});

export const chainUnit = sceneUnit<Firm>('S07', 2, {
  title: 'The value chain of a firm',
  asks: 'Four primary activities found in a case, then support activities, ways to an advantage, or the test of a strength',
  scenes: FIRMS,
  opening: (f) => f.opening,
  first: activities,
  seconds: [support, ways, test],
  own: (f) => [f.inbound, f.operations, f.outbound, f.service],
  watch: [
    'Inbound and outbound logistics both store and move goods. The first deals with inputs, the second with finished goods.',
    'Service after the sale is a **primary** activity. Procurement is a **support** activity.',
    'Explain the activity in general and then point to the words of the case. One without the other earns half.',
  ],
});
