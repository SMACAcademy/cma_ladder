/** K12.d5: a case without calculations. A price proposed on weak grounds: what is wrong, what to find out, and what to do now. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { step, unitsFor } from './kit';

type Points = readonly (readonly [string, string])[];
interface Case {
  firm: string;
  story: string;
  /** Three weaknesses of the reasoning. */
  faults: Points;
  /** Two things to find out. */
  asks: Points;
  /** What to do now: two points. */
  steps: Points;
  facts: readonly string[];
  watch: string;
}

const CASES: Case[] = [
  {
    firm: 'Kewda Bakery',
    story: 'It sells bread in one city and wants to raise the price of a loaf by a tenth. The manager writes: “Flour is up, so our full cost is up, and our percentage on cost must stay as it is. When we last raised the price, in the week of a big festival, we sold as many loaves as before. So nobody will mind. The ovens are full until noon and empty after that, but this has nothing to do with the price.” A chain of shops opened its own bakery in the city last month.',
    faults: [
      ['The price is built on cost alone.', 'Dearer flour is a reason to look at the price again. But the percentage on cost says nothing about how many loaves buyers will take at the new price.'],
      ['The festival hides the effect of the last rise.', 'More bread is sold in such a week in any case. The rise may have driven buyers away without anyone noticing.'],
      ['The new bakery is not mentioned.', 'When the price was last raised, buyers had fewer choices. The chain that opened last month may win those who leave.'],
    ],
    asks: [
      ['What an ordinary week shows.', 'Compare usual weeks before and after the last rise, away from the festival, or test the new price in a few shops.'],
      ['The price and the bread of the chain.', 'What does it ask for a like loaf, and who buys there already? This shows how much room is left above the present price.'],
    ],
    steps: [
      ['Raise the price in a part of the shops first.', 'If few loaves are lost, extend it. A price that has been tested is easier to defend than one taken from a percentage.'],
      ['Use the empty ovens.', 'They are free after noon, so a loaf baked then has to bring only a little more than its flour and other marginal cost. A lower evening price, or orders from hotels, could add contribution.'],
    ],
    facts: ['flour', 'festival', 'last month', 'after noon'],
    watch: 'The manager says that the empty ovens have nothing to do with the price. Show that they do.',
  },
  {
    firm: 'Palmyra Tractors',
    story: 'It has built a small tractor that uses a third less fuel than others of its size. The design took three years and much money. The finance head proposes a price that brings back the whole cost of the design within one year, on a plan to sell 5,000. No small tractor has ever sold more than 2,000 in a year in this region. The sales head says that farmers compare the first price only. Dealers have not yet been told about the fuel.',
    faults: [
      ['Money already spent decides the price.', 'The three years of design are paid for, whatever the price is. It should not push the price above what buyers will pay.'],
      ['The plan to sell 5,000 has no support.', 'No small tractor has passed 2,000 in a year here. With fewer sold, the price will not bring back the cost of the design either.'],
      ['The worth to farmers is left out.', 'A third less fuel is money saved each season. Neither manager uses this, though it is the best reason for a higher price.'],
    ],
    asks: [
      ['The saving of a usual farmer.', 'How many hours a year does such a tractor run, and what does the fuel cost? This gives the most that a careful farmer could pay above the price of others.'],
      ['How many would buy at two or three prices.', 'Talks with farmers and dealers in some villages would give a first idea of the demand line.'],
    ],
    steps: [
      ['Set the price between the usual tractor and the worth of the saving.', 'Leave the farmer a part of the saving, so that there is a reason to change. Look at the marginal cost of a tractor as the floor.'],
      ['Tell buyers about the fuel.', 'Dealers should know it first. Fuel trials at markets, or a bank loan paid from the saving, would help farmers to look past the first price.'],
    ],
    facts: ['three years', '2,000', 'a third less fuel', 'first price'],
    watch: 'The design has cost much money. Say plainly why this must not decide the price.',
  },
  {
    firm: 'Amaltas Hostels',
    story: 'It runs a students’ hostel with 300 beds. All are taken from July to March, and a hundred students are turned away each July. From April to June two thirds of the beds are empty. The rent per month is the same all year: yearly cost, divided by the beds and by twelve months, plus a tenth. A company has asked for 150 beds for its trainees each May, at a rent below this figure. The warden has refused, “since we never sell below cost”.',
    faults: [
      ['One rent for two very different seasons.', 'A hundred students are turned away in July, so the rent is too low then. From April it is too high, as two thirds of the beds are empty.'],
      ['Full cost is taken for the floor.', 'In May the beds stand empty. A trainee has to bring only a little more than the food, water and cleaning that a guest causes.'],
      ['The rent assumes that all beds are let for twelve months.', 'They are not. So the yearly cost is not covered, though the formula seems to add a tenth.'],
    ],
    asks: [
      ['The marginal cost of a guest in May.', 'What do food, power and cleaning cost for one more person? This is the least that the company must pay.'],
      ['How the students would take a higher rent in July.', 'Ask what other hostels charge, and how many of those turned away would have paid more.'],
    ],
    steps: [
      ['Accept the company at a rent above marginal cost.', 'The 150 beds are empty in May, and no student pays less because of it. Write the offer as a rent for groups in summer, so that it is not compared with the usual one.'],
      ['Set two rents.', 'Raise the rent of the full months step by step, and tell present students early. Lower it from April to June to draw exam and summer guests.'],
    ],
    facts: ['turned away', 'two thirds', 'marginal cost', 'twelve months'],
    watch: 'The hostel is full in one season and empty in the other. The floor of the rent is not the same in both.',
  },
];

function build(rng: Rng): DeskSheet {
  const x = rng.pick(CASES);
  const list = (points: Points, from = 0) => points.map(([h, t], i) => `${from + i + 1}. **${h}** ${t}`);
  return {
    prompt: {
      text: `${x.firm} asks for your opinion on a price. ${x.story}\n\n(a) Explain three weaknesses in the present reasoning, each with the fact that shows it. (3 marks)\n(b) Name two things that the firm should find out, and say how each would help. (2 marks)\n(c) Recommend two steps to take now. (2 marks)`,
    },
    conventions: ['Give each point two or three sentences. No calculation is expected. Another sound point, tied to a fact of the case, earns the mark as well.'],
    checkpoints: [],
    answer: [
      { text: ['**(a) Weaknesses**', ...list(x.faults)].join('\n') },
      { text: ['**(b) What to find out**', ...list(x.asks, 3)].join('\n') },
      { text: ['**(c) What to do now**', ...list(x.steps, 5)].join('\n') },
    ],
    guide: [
      ...x.faults.map(([h]) => step(1, `Part (a): ${h} The fact that shows it is named`)),
      ...x.asks.map(([h]) => step(1, `Part (b): ${h} Its use is explained`)),
      ...x.steps.map(([h]) => step(1, `Part (c): ${h} A reason from the case is given`)),
    ],
    watch: ['Look at cost, buyers and rivals in turn. The reasoning in the case leaves at least one of them out.', 'Tie each point to a fact. “Study the market” by itself earns little.', x.watch],
  };
}

function verify(s: DeskSheet): boolean {
  const x = CASES.find((v) => s.prompt.text.startsWith(`${v.firm} asks`));
  const text = s.answer.map((p) => p.text).join('\n');
  const points = text.split('\n').filter((l) => /^\d\. /.test(l));
  return x !== undefined && s.checkpoints.length === 0 && points.length === 7 && points.every((p, i) => p.startsWith(`${i + 1}. `)) && s.guide.length === 7 && s.guide.every((g) => g.marks === 1) && x.facts.every((w) => text.toLowerCase().includes(w));
}

export const theoryUnit = unitsFor('K12')(5, 'Case: a price proposed on weak grounds', 'Three weaknesses in the reasoning behind a price, two things to find out, and two steps to take now', { build, verify });
