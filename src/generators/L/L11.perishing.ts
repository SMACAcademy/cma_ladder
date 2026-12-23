/**
 * L11 perishing of goods (c7): specific goods perishing before the contract (Section 7) and after an
 * agreement to sell but before the risk passes (Section 8). Both sections speak of specific goods only.
 */
import type { Template } from '../api';
import {
  RISK_SILENT, bankMcq, bankTf, err, type McqScenario, type TfEntry
} from './L11.shared';

export const EFFECT = {
  void: 'The contract is void under Section 7, and neither party is liable to the other',
  avoided: 'The agreement is avoided under Section 8, and neither party is liable to the other',
  buyerPays: '{b} must pay the price, because the ownership and the risk had passed to {b}',
  sellerLiable: '{s} stays liable to {b}, because neither Section 7 nor Section 8 protects {s}',
  impossible: 'The contract becomes void for supervening impossibility, so {s} is not liable for the shortfall',
} as const;

const E = EFFECT;

export const PERISH_SCENARIOS: McqScenario[] = [
  {
    id: 's7-fire',
    text: '{s} agreed to sell a particular {art}, lying at its depot in another town, to {b}. Unknown to {s}, a fire had destroyed the {art} the night before the contract was made.',
    answer: E.void,
    wrong: [
      err(E.avoided, 'Used the section for later events.', 'Section 8 deals with goods that perish after an agreement to sell; these had perished before the contract.', true),
      err(E.sellerLiable, 'Blamed the seller for a loss unknown to it.', 'Section 7 protects a seller who did not know of the loss.'),
      err(E.buyerPays, 'Put a loss before the contract on the buyer.', 'No ownership could pass in goods that no longer existed.'),
    ],
    rule: 'Under Section 7 a contract for the sale of specific goods is void if, without the knowledge of the seller, they had perished when the contract was made.',
  },
  {
    id: 's7-damage',
    text: '{s} agreed to sell {b} a particular lot of 300 bags of sugar, stored in a named warehouse. Unknown to {s}, floodwater had turned the whole lot into a sticky mass, no longer fit to be sold as sugar, two days before the contract.',
    answer: E.void,
    wrong: [
      err(E.sellerLiable, 'Required total destruction.', 'It is enough that the goods have been damaged so badly that they no longer fit their description.', true),
      err(E.avoided, 'Used the section for later events.', 'The damage came before the contract, so Section 7 applies.'),
      err(E.buyerPays, 'Put a loss before the contract on the buyer.', 'Goods no longer answering to their description could not be sold under this contract.'),
    ],
    rule: 'Section 7 covers goods that have been damaged so badly that they no longer fit their description, as well as goods destroyed.',
  },
  {
    id: 's7-part',
    text: '{s} agreed to sell {b} a particular lot of 1,000 bags of rice lying in a named warehouse, as one lot for one price. Unknown to {s}, thieves had removed 600 of the bags before the contract was made.',
    answer: E.void,
    wrong: [
      err(E.sellerLiable, 'Thought part of a lot surviving saves the contract.', 'The lot was sold as one whole, and that whole no longer existed when the contract was made.', true),
      err(E.avoided, 'Used the section for later events.', 'The loss came before the contract, so Section 7 applies.'),
      err(E.buyerPays, 'Put a loss before the contract on the buyer.', 'No ownership could pass in a whole lot that no longer existed.'),
    ],
    rule: 'Where a specific lot is sold as one indivisible whole and part of it has gone at the time of the contract, the goods contracted for no longer exist, so Section 7 makes the contract void.',
  },
  {
    id: 's7-known',
    text: '{s} agreed to sell a particular {art}, lying at its depot, to {b}. {s} knew when contracting that a fire had destroyed the {art} the night before, but said nothing.',
    answer: E.sellerLiable,
    wrong: [
      err(E.void, 'Overlooked the words “without the knowledge of the seller”.', 'Section 7 protects only a seller who did not know; a seller who knew cannot use it.', true),
      err(E.avoided, 'Used the section for later events.', 'The fire came before the contract.'),
      err(E.buyerPays, 'Put the loss on the buyer.', 'The buyer was the party kept in the dark.'),
    ],
    rule: 'Section 7 applies only where the goods perished without the knowledge of the seller, and under Section 56 of the Indian Contract Act, 1872 a promisor who knew that performance was impossible must compensate the promisee.',
  },
  {
    id: 's8-accident',
    text: '{s} agreed to sell a particular {art} to {b}, the ownership to pass on the first day of next month. Before that day, lightning set fire to the store of {s}, and the {art} was destroyed. Neither party was at fault.',
    answer: E.avoided,
    wrong: [
      err(E.sellerLiable, 'Blamed the seller for an accident.', 'Section 8 applies where neither party is at fault; the seller need not supply a replacement.', true),
      err(E.buyerPays, 'Thought the risk passes when the agreement is made.', 'The ownership, and with it the risk, was still with {s}.'),
      err(E.void, 'Used the section for earlier events.', 'Section 7 covers loss before the contract; this fire came after it.'),
    ],
    rule: 'Under Section 8, where specific goods under an agreement to sell perish without the fault of either party while the risk is still with the seller, the agreement is avoided.',
  },
  {
    id: 's8-fault',
    text: '{s} agreed to sell a particular {art} to {b}, the ownership to pass on the first day of next month. Before that day, the staff of {s} carelessly left a fire burning in the store, and the {art} was destroyed.',
    answer: E.sellerLiable,
    wrong: [
      err(E.avoided, 'Overlooked the fault of the seller.', 'Section 8 applies only where the goods perish without any fault of the seller or buyer.', true),
      err(E.void, 'Used the section for earlier events.', 'Section 7 covers loss before the contract; this fire came after it.'),
      err(E.buyerPays, 'Thought the risk passes when the agreement is made.', 'The ownership, and with it the risk, was still with {s}.'),
    ],
    rule: 'Section 8 needs the goods to perish without any fault of the seller or buyer, so a seller at fault cannot use it and is liable for the breach.',
  },
  {
    id: 'passed',
    text: '{b} bought a particular {art} from {s}, and the contract said that the {art} belonged to {b} from that moment. It was left with {s} for collection the next week. Before then, lightning destroyed the {art} in the store of {s}. Neither party was at fault.',
    answer: E.buyerPays,
    wrong: [
      err(E.avoided, 'Applied Section 8 to a sale.', 'Section 8 deals with an agreement to sell before the risk passes; here the ownership and the risk had already passed.', true),
      err(E.void, 'Used the section for earlier events.', 'Section 7 covers loss before the contract; this fire came after it.'),
      err(E.sellerLiable, 'Tied the risk to possession.', 'The risk goes with the ownership, not with possession.'),
    ],
    rule: 'Section 8 stops applying once the risk has passed: goods at the risk of the buyer are the loss of the buyer, wherever they are.',
  },
  {
    id: 'generic',
    text: '{s} agreed to sell 200 quintals of wheat of a stated grade to {b}, with no particular stock named. Before delivery, a fire that was nobody’s fault destroyed all the wheat in the godown of {s}.',
    answer: E.sellerLiable,
    wrong: [
      err(E.avoided, 'Applied Section 8 to goods that are not specific.', 'Section 8 speaks of specific goods. Wheat of that grade can still be bought elsewhere, so {s} must still deliver.', true),
      err(E.void, 'Applied Section 7 to goods that are not specific.', 'Section 7 speaks of specific goods, and this wheat had not perished at the contract.'),
      err(E.buyerPays, 'Put the loss on the buyer.', 'Nothing had been identified for {b}, so no ownership or risk had passed.'),
    ],
    rule: 'Sections 7 and 8 apply only to specific goods; where any wheat of the grade will do, the loss of the seller’s own stock does not end the contract.',
  },
  {
    id: 'crop-fail',
    text: '{s} agreed to sell {b} 500 quintals of groundnut to be grown on a named field of {s} next season. A plant disease that was nobody’s fault ruined most of the crop, and {s} could deliver only 320 quintals.',
    answer: E.impossible,
    wrong: [
      err(E.sellerLiable, 'Treated a crop from a named field as any goods of the kind.', 'The goods had to come from that field, so {s} cannot buy elsewhere to perform this contract.', true),
      err(E.void, 'Used the section for goods lost at the contract.', 'Section 7 covers goods already lost when the contract was made; this crop failed later.'),
      err(E.buyerPays, 'Put the loss on the buyer.', 'A crop not yet grown belonged to nobody but {s}, so neither ownership nor risk had passed.'),
    ],
    rule: 'Where future goods are specific, as a crop from a named field is, their destruction without fault makes performance impossible, and the contract becomes void under Section 56 of the Indian Contract Act, 1872.',
  },
];

export const PERISH_KEY: Record<string, string> = {
  's7-fire': E.void,
  's7-damage': E.void,
  's7-part': E.void,
  's7-known': E.sellerLiable,
  's8-accident': E.avoided,
  's8-fault': E.sellerLiable,
  passed: E.buyerPays,
  generic: E.sellerLiable,
  'crop-fail': E.impossible,
};

export const mcqPerishingTemplate = bankMcq({
  id: 'L11.mcq-perishing',
  conceptId: 'c7',
  difficulty: 'complex',
  ask: 'What is the effect of the loss?',
  scenarios: PERISH_SCENARIOS,
  key: PERISH_KEY,
  hints: ['Four questions: are the goods specific? Was the loss before or after the contract? Did the seller know, or was anyone at fault? Had the ownership passed?'],
  conventions: [RISK_SILENT],
  version: 3,
});

export const PERISH_TF: TfEntry[] = [
  {
    id: 's7-t',
    text: 'A contract between {s} and {b} for specific goods that had, without the knowledge of {s}, perished when the contract was made is void.',
    answer: true,
    reason: 'Section 7 makes a contract for the sale of specific goods void if, unknown to the seller, the goods had already perished or been damaged so badly that they no longer fit their description when the contract was made.',
    mistake: 'Rejected a correct statement of Section 7.',
    why: 'Goods that no longer exist cannot be sold.',
  },
  {
    id: 'unascertained-f',
    text: 'Sections 7 and 8 apply to every contract between {s} and {b} for the sale of goods, whether or not the goods are specific.',
    answer: false,
    reason: 'Sections 7 and 8 speak only of specific goods.',
    mistake: 'Read the sections as covering all goods.',
    why: 'Where any goods of the description will do, the loss of one stock does not end the contract.',
  },
  {
    id: 'advance-t',
    text: 'Where an agreement to sell between {s} and {b} is avoided under Section 8, {s} must return any advance that {b} paid.',
    answer: true,
    reason: 'Under Section 65 of the Indian Contract Act, 1872, a person who has received an advantage under a contract that becomes void must restore it, so the seller returns the advance.',
    mistake: 'Let the seller keep the advance.',
    why: 'The buyer gets nothing for the money, and the agreement is at an end.',
  },
  {
    id: 'pay-f',
    text: 'Where specific goods under an agreement to sell between {s} and {b} perish by accident before the risk passes, {b} must still pay the price.',
    answer: false,
    reason: 'Under Section 8, where specific goods perish without the fault of either party while the risk is still with the seller, the agreement is avoided.',
    mistake: 'Put the risk on the buyer too early.',
    why: 'Until the risk passes, the loss is not the buyer’s.',
  },
  {
    id: 'damage-f',
    text: 'Goods have perished for the purpose of Sections 7 and 8 only if they are totally destroyed.',
    answer: false,
    reason: 'Both sections also cover goods that have been damaged so badly that they no longer fit their description.',
    mistake: 'Required total destruction.',
    why: 'Goods that can no longer be called what the contract calls them count too.',
  },
  {
    id: 'fault-f',
    text: 'Where specific goods perish after an agreement to sell through the fault of {s}, the agreement is avoided under Section 8 and {s} is not liable.',
    answer: false,
    reason: 'Section 8 applies only where the goods perish without the fault of either party.',
    mistake: 'Overlooked the words about fault.',
    why: 'A party at fault cannot use Section 8.',
  },
  {
    id: 'crop-t',
    text: 'Where {s} agrees to sell {b} a crop to be grown on a named field, and the crop fails without the fault of {s}, {s} is not liable for the goods that could not be delivered.',
    answer: true,
    reason: 'Where future goods are specific, their destruction without fault is a supervening impossibility, and the contract becomes void under Section 56 of the Indian Contract Act, 1872.',
    mistake: 'Held the seller to a crop that could not be grown.',
    why: 'The goods had to come from that field, and it is impossible to supply them.',
  },
];

export const PERISH_TF_KEY: Record<string, boolean> = {
  's7-t': true,
  'unascertained-f': false,
  'advance-t': true,
  'pay-f': false,
  'damage-f': false,
  'fault-f': false,
  'crop-t': true,
};

export const tfPerishingTemplate = bankTf({
  id: 'L11.tf-perishing',
  conceptId: 'c7',
  difficulty: 'medium',
  entries: PERISH_TF,
  key: PERISH_TF_KEY,
  hints: ['Check each limb of the section: specific goods, time of the loss, knowledge or fault, and whether the risk has passed.'],
  conventions: [RISK_SILENT],
  version: 3,
});

// ---------------------------------------------------------------- c7: long case

export const perishingTemplates: Template[] = [mcqPerishingTemplate, tfPerishingTemplate,] as Template[];
