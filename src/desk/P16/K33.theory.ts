/** K33.d3: a case without calculations. Doubts of the members of a new scheme are answered, and three rules of its manual are drafted. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { step, unitsFor } from './kit';

interface Case {
  group: string;
  story: string;
  doubts: readonly (readonly [says: string, answer: string])[];
  /** Three points on which the books differ, and the rule for each. */
  rules: readonly (readonly [string, string])[];
  facts: readonly string[];
  watch: string;
}

const CASES: readonly Case[] = [
  {
    group: 'The association of silk weavers in Champa Valley',
    story: 'It has 40 members: two large mills and 38 small units run by families. It wants to bring in uniform costing and then compare its members. Most of the families work in a part of their own house. The mills charge depreciation, and the small units enter a loom as a cost in the year in which it is bought. One mill works out its overheads on the looms that it has, and the other on the looms in use.',
    doubts: [
      ['A small unit: “My rivals will see what a saree costs me.”', 'Nobody need see it. A neutral office of the association collects the figures and shows them under code numbers. With only two mills, even “large mill” would give the name away, so their figures should be shown as one average.'],
      ['Another small unit: “I have nobody who can keep such books.”', 'The rules for small units must be few and simple, with a ready form for yarn, hours and output. The office can visit and help. The cost of this is shared by all, and the mills can bear a larger part.'],
      ['A large mill: “What can we learn from families with four looms?”', 'Not much from their overheads, but perhaps from their use of yarn and their faults for each metre. The mill can be set beside the other mill for the rest. A wider group also gives the trade a stronger voice before the government.'],
      ['A member of the board: “When all have the same rules, we can all charge the same price.”', 'No. The scheme makes the rules of costing the same, and not the prices. Rivals who agree on a price break the Competition Act, 2002 (section 3, as it stands in December 2026). Prices must stay out of the scheme.'],
    ],
    rules: [
      ['Rent of the own house.', 'Each unit charges a notional rent for the part of the house in which it works, at the rent usual in the village. If not, families look cheaper than the mills.'],
      ['Looms.', 'All members write a loom off by the straight line over the same number of years. If not, a unit looks very dear in the year of purchase and too cheap in all later ones.'],
      ['Base for overheads.', 'Overheads are worked out on normal capacity, and idle looms are shown in a line of their own. If not, the idle looms of one mill hide in the cost of its cloth.'],
    ],
    facts: ['two mills', 'yarn', 'house', 'loom', 'code numbers'],
    watch: 'With only two large mills, a code number alone does not keep their figures secret. This point shows that you have read the case.',
  },
  {
    group: 'A company with twelve bakeries in twelve towns',
    story: 'It wants to compare them by uniform costing. Each bakery has kept its own books so far. Some stand in buildings of the company, and others pay rent. Unsold bread is a cost in some of them, and in others it is taken off the sales. Flour is bought by head office for all, and charged at the price of the day. The managers get a bonus on profit.',
    doubts: [
      ['A manager: “My town is poor. I can never match a bakery in the capital.”', 'The comparison should not stop at profit. Flour for each loaf, unsold bread and hours a batch do not depend on how rich a town is. For sales, bakeries can be placed in classes by the size of the town.'],
      ['Another manager: “You only want a reason to cut my bonus.”', 'The first year should serve learning only, without any effect on the bonus. If people fear for their pay, they will make the figures look good. Later the bonus can follow what a manager can control.'],
      ['The oldest manager: “I have baked for thirty years. What can a table tell me?”', 'It cannot tell how to bake. It shows where others need less flour or fewer hours for the same loaf. If this bakery is the best in some line, its manager can teach the others.'],
      ['The sales head: “Let us leave out the weak bakeries, or the average looks bad.”', 'Then the average would show less than the truth. The weak ones gain most from the comparison. The best figure can be shown beside the average, so that the target is not set too low.'],
    ],
    rules: [
      ['Buildings.', 'Bakeries in buildings of the company are charged the rent that is usual in their town. If not, they look better than those that pay rent.'],
      ['Unsold bread.', 'It is shown as a cost in a line of its own in all bakeries, at the cost of flour, wages and power. If it is taken off the sales, nobody sees how much is lost.'],
      ['Price of flour.', 'Head office charges one standard price to all for the whole period. If not, a bakery that ordered on a dear day looks wasteful, although the buying is not in its hands.'],
    ],
    facts: ['bonus', 'flour', 'unsold bread', 'rent', 'town'],
    watch: 'The bakeries belong to one owner, so secrecy between them is not the problem. Fear for the bonus is.',
  },
  {
    group: 'The union of transport firms in a hill district',
    story: 'Its 15 members own between 3 and 60 lorries. The state is going to fix the rates for carrying food grain, and has asked for “the cost of a kilometre”. Each firm has sent another figure, from ₹ 31 to ₹ 58. Some count the driver’s food and night pay, and others do not. Some divide by all kilometres, and others only by those run with a load. Owners who drive themselves count no wage.',
    doubts: [
      ['A member: “The state will take the lowest figure and ruin us.”', 'As long as each firm counts in its own way, the state can doubt every figure. With common rules, the union can show an average that counts each firm with its kilometres, and prove each part of it.'],
      ['The largest firm: “My cost is the lowest. Why should I help the others?”', 'A rate based on the average leaves the firm with the lowest cost the largest gain. It also sees where a smaller firm is better, for example in tyres or repairs.'],
      ['A firm with three lorries: “We cannot be compared with a firm that has sixty.”', 'Diesel for each kilometre can be compared at once. Office cost cannot, and should be shown by classes of size. The kind of road must be noted too, as hill roads take more diesel.'],
      ['Several members: “Once we have a common cost, let us agree on rates for private customers as well.”', 'This is forbidden. The state may fix a rate, if it has the power. Rivals who agree on rates break the Competition Act, 2002 (section 3, as it stands in December 2026), even if the rate is fair.'],
    ],
    rules: [
      ['The cost unit.', 'All costs are shown for a tonne-kilometre, and the share of empty kilometres is reported beside it. If one firm divides by all kilometres and another by loaded ones, the figures say nothing.'],
      ['What belongs to the driver’s cost.', 'Wage, food and night pay are counted by all. If not, a firm that leaves out food and night pay looks cheaper for the same trip.'],
      ['Owners who drive.', 'They are charged at the wage of a hired driver. The work is done and has a value, although no wage is paid.'],
    ],
    facts: ['state', 'diesel', 'tonne-kilometre', 'night pay', 'hill roads'],
    watch: 'Do not mix up the rate that the state may fix with a rate that members agree on. The first is allowed, and the second is not.',
  },
];

function build(rng: Rng): DeskSheet {
  const x = rng.pick(CASES);
  const doubts = rng.shuffle([0, 1, 2, 3]).map((i) => x.doubts[i]!);
  const roman = ['i', 'ii', 'iii', 'iv'] as const;
  return {
    prompt: {
      text: `${x.group} asks you for help. ${x.story}\n\nAt the first meeting you hear:\n${doubts.map(([says], i) => `- (${roman[i as 0]}) ${says}`).join('\n')}\n\n(a) Answer each of the four. (4 marks)\n(b) Draft three rules for the uniform cost manual on points in which the books differ now. Say for each what would go wrong without it. (3 marks)`,
    },
    conventions: ['Give each point two or three sentences. No calculation is expected. Another sound point, tied to a fact of the case, earns the mark as well.'],
    checkpoints: [],
    answer: [
      { text: ['**(a) Answers at the meeting**', ...doubts.map(([, answer], i) => `(${roman[i as 0]}) ${answer}`)].join('\n') },
      { text: ['**(b) Three rules for the manual**', ...x.rules.map(([h, t], i) => `${i + 1}. **${h}** ${t}`)].join('\n') },
    ],
    guide: [
      ...doubts.map((_, i) => step(1, `Part (a), point (${roman[i as 0]}): an answer that meets the doubt and uses the case`)),
      ...x.rules.map(([h]) => step(1, `Part (b): ${h} A clear rule, and the harm without it`)),
    ],
    watch: ['Meet each doubt with a step that can be taken, and not only with praise of the scheme.', 'In part (b), write rules and not wishes: what is charged, at which value, by whom.', x.watch],
  };
}

function verify(s: DeskSheet): boolean {
  const x = CASES.find((v) => s.prompt.text.startsWith(`${v.group} asks`));
  if (!x || s.checkpoints.length > 0) return false;
  const text = s.answer.map((p) => p.text).join('\n');
  const asked = [...s.prompt.text.matchAll(/\n- \(([iv]+)\) (.+)/g)].map((m) => [m[1]!, m[2]!] as const);
  const met = asked.every(([n, says]) => {
    const d = x.doubts.find(([v]) => v === says);
    return d !== undefined && text.includes(`(${n}) ${d[1]}`);
  });
  return asked.length === 4 && met && s.guide.length === 7 && s.guide.every((g) => g.marks === 1) && x.facts.every((w) => (s.prompt.text + text).toLowerCase().includes(w.toLowerCase()));
}

export const theoryUnit = unitsFor('K33')(3, 'Case: a scheme and its doubters', 'Four doubts of members answered, and three rules drafted for a uniform cost manual', { build, verify });
