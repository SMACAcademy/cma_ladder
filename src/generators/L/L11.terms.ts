/**
 * L11 terms the Act defines (c8): the forms of delivery (Section 2(2)), documents of title (Section 2(4)),
 * property (Section 2(11)), mercantile agent (Section 2(9)), insolvent (Section 2(8)), deliverable state
 * (Section 2(3)), quality (Section 2(12)) and the date the Act came into force.
 */
import type { Template } from '../api';
import { bankMcq, err, type McqScenario } from './L11.shared';

export const DELIVERY = {
  actual: 'Actual delivery: the goods themselves are handed over',
  constructive: 'Constructive delivery: the person holding the goods acknowledges holding them for the buyer',
  symbolic: 'Symbolic delivery: something that stands for the goods is handed over',
  none: 'No delivery: possession has not passed',
} as const;

const D = DELIVERY;

export const DELIVERY_SCENARIOS: McqScenario[] = [
  {
    id: 'actual',
    text: '{s} brought the {art} sold to {b} to the premises of {b} and handed it over to {b}.',
    answer: D.actual,
    wrong: [
      err(D.symbolic, 'Took a physical handing over for a token.', 'The {art} itself reached {b}; nothing stood in for it.', true),
      err(D.constructive, 'Looked for a third person holding the goods.', 'No third person held the {art} here.'),
      err(D.none, 'Looked for payment as well.', 'Possession of the {art} has passed to {b}.'),
    ],
    rule: 'Actual delivery takes place when the physical possession of the goods is transferred to the buyer, or to a person authorised to hold them for the buyer.',
  },
  {
    id: 'constructive',
    text: 'The {art} sold by {s} to {b} was lying with {p}, a warehouse keeper. At the request of {s}, {p} told {b} that the {art} was now held for {b}. The {art} did not move.',
    answer: D.constructive,
    wrong: [
      err(D.none, 'Thought goods must move for delivery to happen.', 'The custody stays put, but {p} now holds the {art} for {b}.', true),
      err(D.actual, 'Took the acknowledgement for a handing over.', 'The {art} was not handed to {b}.'),
      err(D.symbolic, 'Looked for a token.', 'Nothing was handed over in place of the {art}.'),
    ],
    rule: 'Constructive delivery takes place when a person holding goods of the seller acknowledges to the buyer that the goods are held on the buyer’s behalf, with no change in actual custody.',
  },
  {
    id: 'keys',
    text: '{s} sold {b} {n} {units} of {g} lying in a locked godown of {s}, and handed the keys of the godown to {b}.',
    answer: D.symbolic,
    wrong: [
      err(D.actual, 'Took the keys for the goods.', 'The {g} did not move; the keys only stand for it.', true),
      err(D.constructive, 'Looked for a third person holding the goods.', 'No third person acknowledged anything.'),
      err(D.none, 'Thought goods must move for delivery to happen.', 'Handing over the means of getting the {g} is a delivery.'),
    ],
    rule: 'Symbolic delivery takes place when something is handed over in token of a transfer of something else, such as the keys of a warehouse holding the goods.',
  },
  {
    id: 'receipt',
    text: 'While {n} {units} of {g} were in transit by rail, {s} endorsed the railway receipt for them and handed it to {b}, the buyer.',
    answer: D.symbolic,
    wrong: [
      err(D.none, 'Thought goods in transit cannot be delivered.', 'Handing over a document of title gives {b} the means of getting the {g}.', true),
      err(D.actual, 'Took the document for the goods.', 'The {g} is still in transit.'),
      err(D.constructive, 'Looked for an acknowledgement.', 'The railway has acknowledged nothing to {b}.'),
    ],
    rule: 'Goods in transit may be delivered symbolically by handing over a document of title, such as a railway receipt or bill of lading.',
  },
];

export const DELIVERY_KEY: Record<string, string> = {
  actual: D.actual,
  constructive: D.constructive,
  keys: D.symbolic,
  receipt: D.symbolic,
};

export const mcqDeliveryTemplate = bankMcq({
  id: 'L11.mcq-delivery',
  conceptId: 'c8',
  difficulty: 'easy',
  ask: 'Which form of delivery, if any, is this?',
  scenarios: DELIVERY_SCENARIOS,
  key: DELIVERY_KEY,
  hints: ['Ask what was handed over: the goods, something that stands for them, or only an acknowledgement by the person holding them.'],
});

export const termsTemplates: Template[] = [mcqDeliveryTemplate,] as Template[];
