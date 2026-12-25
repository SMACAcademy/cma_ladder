/** S06.d1: a PESTEL analysis of a firm from four changes around it, then key drivers and scenarios, or the layers, or the net effect of the dollar in words. */
import { sceneUnit, type Part } from './S01.kit';

type Entry = readonly [factor: string, change: string, meaning: string];
interface Firm {
  name: string;
  opening: string;
  entries: readonly [Entry, Entry, Entry, Entry];
  /** Key driver, whose course is uncertain, with two scenarios and the first sign. */
  driver: string;
  good: string;
  bad: string;
  sign: string;
  /** One fact for the industry layer and one for rivals and buyers. */
  industry: string;
  market: string;
}

const FIRMS: Firm[] = [
  {
    name: 'Malabar Coir', opening: 'Malabar Coir weaves doormats and sells half of them abroad. It has noted four changes: the rupee has become weaker; buyers in rich countries turn away from plastic; a new loom weaves a mat in a quarter of the time; and the coastal state has announced, without any rule so far, that it wants to support village weavers.',
    entries: [
      ['Economic', 'the rupee has become weaker', 'Each dollar earned abroad brings more rupees while wages at home stay the same, so this is an opportunity'],
      ['Social', 'buyers abroad turn away from plastic', 'A changed attitude of people brings demand to mats made of coconut fibre, so this is an opportunity'],
      ['Technological', 'a new loom weaves four times as fast', 'It is a threat if rivals buy it first and an opportunity if Malabar moves early'],
      ['Political', 'the state wants to support village weavers', 'It is an attitude of those who govern and not yet a law. Support could help the firm, or help small rivals against it'],
    ],
    driver: 'the turn of buyers away from plastic', good: 'the wave lasts and spreads, and orders double within five years', bad: 'it was a fashion, and buyers return to cheap plastic mats', sign: 'the share of natural mats in the catalogues of three large shops abroad',
    industry: 'all coir weavers depend on a few traders for their fibre', market: 'hotels want large orders by a fixed day, while private buyers look for fine patterns',
  },
  {
    name: 'Doon Batteries', opening: 'Doon Batteries makes lead batteries for scooters. It has noted four changes: a new type of battery without lead lasts twice as long; an Act that is in force from this year makes each producer take back old batteries; interest on loans for scooters has gone up; and heaps of old lead have been found to poison wells in the region.',
    entries: [
      ['Technological', 'a new battery without lead lasts twice as long', 'It can make the present product worthless, so it is a threat unless the firm learns to build it'],
      ['Legal', 'producers must take back old batteries', 'The duty can be enforced. It costs money, but the firm also gets back lead that it can use again'],
      ['Economic', 'interest on loans for scooters has gone up', 'Fewer people buy a scooter on credit, and so fewer first batteries are needed. This is a threat'],
      ['Environmental', 'old lead poisons wells in the region', 'It is a matter of waste and pollution. It threatens the good name of every maker of lead batteries'],
    ],
    driver: 'the course of the new battery without lead', good: 'the new type stays dear, and lead remains the choice for cheap scooters', bad: 'its price halves within four years, and lead goes out of use', sign: 'the price of the new battery for each unit of power, noted every quarter',
    industry: 'any maker of batteries sells to a few large scooter works, and these press the price', market: 'two rivals sell to workshops for repairs, while others sell to scooter works only',
  },
  {
    name: 'Rewa Tutors', opening: 'Rewa Tutors teaches school leavers in rented halls. It has noted four changes: fewer children are born in its state each year; lessons by phone can now adapt themselves to each learner; incomes in small towns are growing fast; and a court has ruled that fees must be paid back if a learner leaves early.',
    entries: [
      ['Social', 'fewer children are born each year', 'The size and age of the population decide how many learners there will be. In the long run this is a threat'],
      ['Technological', 'lessons by phone adapt to each learner', 'A new method can replace the hall. It is a threat, but also a way to reach learners far away'],
      ['Economic', 'incomes in small towns are growing fast', 'More families can pay for lessons, so new places may be worth opening. This is an opportunity'],
      ['Legal', 'fees must be paid back when a learner leaves early', 'A ruling binds the firm. It has to keep money ready and has a strong reason to keep its learners content'],
    ],
    driver: 'the course of lessons by phone', good: 'learners still want a teacher in the room and use the phone only for practice', bad: 'most learners study by phone alone, and the halls stand empty', sign: 'the number of learners who give up the hall but keep the phone lessons',
    industry: 'anybody with a room and a blackboard can start to teach, so newcomers press on all tutors', market: 'some families look for the lowest fee, while others pay well for small classes',
  },
  {
    name: 'Chilika Boats', opening: 'Chilika Boats takes tourists out on a lake. It has noted four changes: the lake loses water from summer to summer; an election may bring in a party that wants to close the lake to motor boats; quiet electric engines have become reliable; and young city people now prefer short trips in nature to long journeys.',
    entries: [
      ['Environmental', 'the lake loses water from summer to summer', 'It is a change in nature. If the water goes, the season gets shorter and in the end the trade is lost'],
      ['Political', 'an election may bring in a party that is against motor boats', 'Who will govern is open, and no rule exists yet. It is a threat to boats with petrol engines'],
      ['Technological', 'electric engines have become reliable', 'The new engine lets the firm go on even if petrol boats are banned, so it is an opportunity'],
      ['Social', 'young city people prefer short trips in nature', 'A new habit brings guests on weekends, so it is an opportunity for the firm'],
    ],
    driver: 'the future rule on motor boats', good: 'the lake stays open to all boats, and old engines can be used up', bad: 'only silent boats are allowed from the next season on', sign: 'the statements of the two large parties on the lake before the election',
    industry: 'two fuel dealers at the lake supply every boat owner and set the price', market: 'three rivals offer the same one-hour trip, while one sells whole days with meals',
  },
  {
    name: 'Sona Papads', opening: 'Sona Papads has its papads rolled by hand in village homes. It has noted four changes: prices of lentils jump up and down from month to month; a machine now rolls papads as thin as a skilled hand does; more people live alone and cook little; and new food rules in force ask for a printed date on each packet.',
    entries: [
      ['Economic', 'prices of lentils jump from month to month', 'Costs can hardly be planned, and a price printed on the packet may soon be too low. This is a threat'],
      ['Technological', 'a machine rolls papads as thin as a skilled hand', 'Rivals can produce more cheaply. The firm must decide whether handwork is its cost or its selling point'],
      ['Social', 'more people live alone and cook little', 'A new way of life asks for small packets that are ready in a minute, so it is an opportunity'],
      ['Legal', 'a printed date is required on each packet', 'The rule is in force and has to be kept. It costs little, and it can win the trust of buyers'],
    ],
    driver: 'the value that buyers will put on handwork', good: 'buyers pay more for papads rolled by hand, and the village homes are full of work', bad: 'buyers see no difference and take the cheaper one from the machine', sign: 'the sales of hand-rolled packets in ten test shops against those of machine-made ones',
    industry: 'chips and other snacks draw buyers away from every maker of papads', market: 'canteens want large bags at a low price, while single people want five pieces at a time',
  },
];

const scan = (f: Firm): Part => ({
  ask: `(a) Enter each of the four changes under its factor of PESTEL and explain what it means for ${f.name}. (4 marks)`,
  title: '(a) Four entries for the PESTEL analysis',
  points: f.entries.map(([factor, change, meaning]) => `**${factor} factor:** ${change}. ${meaning}.`),
  guide: f.entries.map(([factor, change]) => `${factor} factor: ${change}, with its meaning for the firm`),
});

const future = (f: Firm): Part => ({
  ask: `(b) The managing director calls ${f.driver} a key driver of change. Explain what a key driver is, and use this one for two scenarios and an early sign. (3 marks)`,
  title: '(b) Key driver, scenarios and an early sign',
  points: [
    `**Key driver.** Of the many factors around a firm, only a few have a high impact on the success or failure of its strategy. Here it is ${f.driver}, as the demand for what the firm offers depends on it.`,
    `**Two scenarios.** As the outcome is uncertain, the firm should think through more than one future. First picture: ${f.good}. Second picture: ${f.bad}. Then it asks what its strategy would have to be in each.`,
    `**Early sign.** The firm chooses something that it can observe and that shows early which future is on its way. Here it could watch ${f.sign}.`,
  ],
  guide: ['Key driver: high impact on success or failure, named for the firm', 'Two different scenarios, each with its meaning for the strategy', 'An early sign that can be observed'],
});

const layers = (f: Firm): Part => ({
  ask: `(b) PESTEL covers one layer of the environment only. Name the three layers and the tool for each, with an example for ${f.name}. (3 marks)`,
  title: '(b) Three layers of the environment',
  points: [
    `**Macro-environment.** It is the outermost layer and holds broad forces that reach nearly every trade. PESTEL analysis is its tool. Example: ${f.entries[0][1]}.`,
    `**Industry.** It consists of all firms with the same main product. The five forces show how strongly their profits are pressed. Example: ${f.industry}.`,
    `**Competitors and markets.** It is the layer closest to the firm. Strategic groups sort the rivals and segments sort the buyers. Example: ${f.market}.`,
  ],
  guide: ['Macro-environment, PESTEL, with an example', 'Industry, five forces, with an example', 'Competitors and markets, strategic groups and segments, with an example'],
});

export const scanUnit = sceneUnit<Firm>('S06', 1, {
  title: 'A PESTEL analysis from four changes',
  asks: 'Four changes sorted and weighed for a firm, then a key driver with scenarios, or the layers of the environment',
  scenes: FIRMS,
  opening: (f) => f.opening,
  first: scan,
  seconds: [future, layers],
  own: (f) => f.entries.map((e) => `**${e[0]} factor:** ${e[1]}`),
  watch: [
    'Sort by what has changed first. A plan of a government is political. It becomes legal once a rule is in force.',
    'Do not stop at the heading. The mark is for the heading **and** for what the change means for this firm.',
    'Say whether a change is an opportunity or a threat, and why. Some are both: it depends on what the firm does.',
  ],
});
