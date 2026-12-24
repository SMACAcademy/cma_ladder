/** K03.d3, theory: a value study that went wrong. Parts sorted by their function, four mistakes named with their phase, and the better way, from old product to new. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { step, unitsFor } from './K27.kit';

type Phase = 'Origination' | 'Information' | 'Functional analysis' | 'Innovation' | 'Evaluation' | 'Choice' | 'Implementation and follow-up';
type Slip = readonly [phase: Phase, says: string, wrong: string, better: string];
interface Case {
  start: string;
  story: string;
  /** What the thing is for, a part that helps, a part for pride, and a part for nothing. */
  parts: readonly [Sorted, Sorted, Sorted, Sorted];
  slips: readonly Slip[];
  next: string;
  facts: readonly string[];
}
type Sorted = readonly [part: string, says: string];
const SORTS = ['primary function', 'supporting function', 'esteem value', 'no function'] as const;

export const CASES: readonly Case[] = [
  {
    start: 'A firm makes a wall clock for railway stations.',
    story: 'Stations choose it because passengers can read it from the far end of the platform. It costs ₹ 4,200 to make. It has large black hands on a white dial, a steel case that keeps out rain and dust, a brass crest of the firm, which station masters like to show to visitors and gladly pay for, and a hook for a pendulum that has not been fitted since the clock runs on electricity.',
    parts: [
      ['Hands and dial', 'They show the time so that it can be read from afar. For this the clock is bought.'],
      ['Steel case', 'It shows no time, but keeps rain and dust from the works.'],
      ['Brass crest', 'Station masters are proud of it, and pay for it.'],
      ['Hook for the pendulum', 'There is no pendulum any more. The hook can go at once.'],
    ],
    slips: [
      ['Origination', 'The team was made up of three cost clerks.', 'Nobody in it knows the works, the suppliers or the stations.', 'Take one person each from design, works, buying, sales and costing.'],
      ['Information', 'Nobody asked the stations what they complain about.', 'The team works in the dark. Perhaps passengers have trouble at night.', 'Collect complaints, costs, drawings and quantities first.'],
      ['Functional analysis', 'The minutes speak of “the 14 cm steel case” and never say what it is for.', 'Whoever thinks of steel finds only cheaper steel.', 'Write “keeps rain out”. Then other materials and shapes come to mind.'],
      ['Innovation', 'The first proposal, a case of plastic, was laughed at. After that nobody spoke.', 'Ideas die if they are judged at once.', 'Collect all ideas first, and judge them on another day.'],
      ['Evaluation', 'A cheaper dial was accepted without a test. From the far end of the platform it cannot be read.', 'The clock is bought for just this. The saving destroys its value.', 'Test each idea against the function, from the full distance.'],
      ['Implementation and follow-up', 'The saving was reported to the head in May. In December the works still made the old case.', 'A saving on paper is no saving.', 'Name a person and a date for each change, and compare the real cost with the promise.'],
    ],
    next: 'The firm plans a clock with a lighted dial for next year.',
    facts: ['stations', 'platform', 'crest', 'pendulum'],
  },
  {
    start: 'A firm makes a trolley for hospital meals.',
    story: 'Hospitals choose it because the food is still hot in the last room. It costs ₹ 38,000 to make. It has a box with thick walls that keeps the heat, wheels that turn without noise, a panel of polished wood, which private hospitals want for their guests and pay for, and a second drawer that nurses never open, as cutlery now comes with the tray.',
    parts: [
      ['Box with thick walls', 'It keeps the food hot. For this the trolley is bought.'],
      ['Quiet wheels', 'They do not keep the food hot, but bring it to the rooms without waking anybody.'],
      ['Wooden panel', 'It pleases the guests of private hospitals, which pay for it.'],
      ['Second drawer', 'Cutlery now comes with the tray, so nobody opens it. It can go.'],
    ],
    slips: [
      ['Origination', 'The team chose the bell of the trolley for its study. The bell costs ₹ 60.', 'Even without any bell, hardly anything would be saved on ₹ 38,000.', 'Begin where most of the cost lies, such as the box.'],
      ['Information', 'No nurse was asked how the trolley is used.', 'The team did not hear that the second drawer stays shut.', 'Go along on a round, and collect what users say.'],
      ['Functional analysis', 'The team listed 64 parts by weight, and no function.', 'A weight does not tell what a part is needed for.', 'Write two words for each part, such as “keeps heat”, and put its cost beside it.'],
      ['Innovation', 'The chair allowed one idea for each person, “to save time”.', 'The second and the tenth idea are often the good ones.', 'Let ideas run freely, and count them only at the end.'],
      ['Evaluation', 'Thinner walls were accepted, as they save ₹ 2,100. In a test, the food was cold after six rooms.', 'The trolley fails at the work for which it is bought.', 'Keep only ideas that pass the test in the last room.'],
      ['Implementation and follow-up', 'New wheels were ordered while 900 old ones lay in the store. They were sold as scrap.', 'The loss on the old wheels ate up the saving of the first months.', 'Plan the date of the change so that old stock is used up, if waiting costs less.'],
    ],
    next: 'The firm plans a smaller trolley for homes for old people.',
    facts: ['hot', 'nurses', 'drawer', 'hospitals'],
  },
  {
    start: 'A firm makes a harness for painters who work on high buildings.',
    story: 'Painters choose it because it holds in a fall. It costs ₹ 2,600 to make. It has a belt and ropes tested for a fall, soft pads at the shoulders, a stitched name of the painter, which costs ₹ 90 and for which painters pay ₹ 200, and a loop for a lamp that no lamp on the market fits any more.',
    parts: [
      ['Belt and ropes', 'They hold the painter in a fall. For this the harness is bought.'],
      ['Shoulder pads', 'They hold nobody, but make it possible to wear the harness for a whole day.'],
      ['Stitched name', 'It holds nothing, but painters are proud of it, and it brings more than it costs.'],
      ['Loop for the lamp', 'No lamp fits it any more. It can go.'],
    ],
    slips: [
      ['Origination', 'The head set no aim and gave the team no time for the work.', 'Without an aim and hours of its own, a team does what is easy, or nothing.', 'Set an aim, such as 15% less cost for the same function, and free the team for it.'],
      ['Information', 'The team did not look at the 40 harnesses that came back last year.', 'They would have shown which parts wear out first.', 'Lay returned pieces, costs and letters on the table before any idea is sought.'],
      ['Functional analysis', 'The stitched name was struck off as “useless”, since it holds nobody.', 'It has esteem value: it costs ₹ 90 and brings ₹ 200.', 'Ask of each part what it does **and** whether buyers pay for it.'],
      ['Innovation', 'The team asked only: “Who sells the same rope for less?”', 'This looks for a lower price and not for another way.', 'Ask: “How else can one hold a falling person?”'],
      ['Choice', 'Two ways to fix the belt had passed all tests. The dearer one was taken, as the head liked its look.', 'Both serve the function in full, and nobody pays for the look of a fastening.', 'Take the one that costs less among those that serve the full function.'],
      ['Implementation and follow-up', 'The sewers were not told why a seam had changed, and went on as before.', 'The change stayed on the drawing.', 'Explain and train first, and look after a month at what is really sewn.'],
    ],
    next: 'The firm plans a harness for people who clean windows.',
    facts: ['fall', 'painters', 'name', 'lamp'],
  },
];
const ROMAN = ['i', 'ii', 'iii', 'iv'] as const;

function build(rng: Rng): DeskSheet {
  const x = rng.pick(CASES);
  const parts = rng.shuffle(x.parts.map((p, i) => ({ p, sort: SORTS[i]! })));
  const chosen = rng.shuffle([0, 1, 2, 3, 4, 5]).slice(0, 4).sort((a, b) => a - b).map((i) => x.slips[i]!);
  return {
    prompt: {
      text: `${x.start} ${x.story}\n\nA value analysis has brought nothing. From its papers you learn:\n${chosen.map((c, i) => `- (${ROMAN[i]}) ${c[1]}`).join('\n')}\n\n(a) Sort these four parts into primary function, supporting function, esteem value and no function: ${parts.map(({ p }) => p[0].charAt(0).toLowerCase() + p[0].slice(1)).join('; ')}. Give a reason for each. (2 marks)\n(b) Say for each of the four points in which phase of a value analysis the mistake was made, what is wrong, and what should have been done. (4 marks)\n(c) ${x.next} How does value engineering differ from what the team has done, and why can it save more? (1 mark)`,
    },
    conventions: ['No calculation is expected. In part (b), other sound remedies earn the marks as well.'],
    checkpoints: [],
    answer: [
      { text: ['**(a) What the parts are for**', ...parts.map(({ p, sort }) => `- **${p[0]}: ${sort}.** ${p[1]}`)].join('\n') },
      { text: ['**(b) Four mistakes**', ...chosen.map((c, i) => `(${ROMAN[i]}) **${c[0]}.** ${c[2]} **Better:** ${c[3]}`)].join('\n') },
      {
        text: [
          '**(c) Value engineering**',
          `Value analysis studies a product that is already made. It cures. Value engineering puts the same questions while the product is still on paper, and so prevents needless cost. ${x.next} So this is the moment for it.`,
          'It can save more, as no tools have been bought, no parts lie in store and nobody has to learn anew. On a drawing, a change costs a line.',
        ].join('\n'),
      },
    ],
    guide: [
      ...parts.map(({ p, sort }) => step(0.5, `${p[0]}: ${sort}, with the reason`)),
      ...chosen.flatMap((c, i) => [step(0.5, `Point (${ROMAN[i]}): the phase is ${c[0].toLowerCase()}, and what is wrong`), step(0.5, `Point (${ROMAN[i]}): a remedy that fits the case`)]),
      step(1, 'Cure and prevention told apart, and why a change on paper costs least'),
    ],
    watch: [
      'What makes owners proud is not useless if they pay for it.',
      'Name the phase in which the mistake was made, and not the one in which it was noticed.',
      'A remedy must use the case: who should be asked, and what should be tested here?',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const x = CASES.find((v) => s.prompt.text.startsWith(v.start));
  if (!x || s.checkpoints.length > 0) return false;
  const text = s.answer.map((p) => p.text).join('\n');
  const asked = [...s.prompt.text.matchAll(/\n- \(([iv]+)\) (.+)/g)];
  const found = asked.map(([, n, says]) => {
    const slip = x.slips.find((c) => c[1] === says);
    return slip && text.includes(`(${n}) **${slip[0]}.** ${slip[2]}`) ? slip[0] : '';
  });
  const sorted = x.parts.every((p, i) => text.includes(`**${p[0]}: ${SORTS[i]}.** ${p[1]}`));
  return new Set(found).size === 4 && !found.includes('') && sorted && s.guide.reduce((t, g) => t + g.marks, 0) === 7 && x.facts.every((w) => (s.prompt.text + text).toLowerCase().includes(w));
}
export const studyUnit = unitsFor('K03')(3, 'Case: a value study that brought nothing', 'Four parts sorted by what they are for, four mistakes each traced to its phase, and the difference between cure and prevention', { build, verify });
