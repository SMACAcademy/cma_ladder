/**
 * C52 Decision trees: the topic pack. Squares, circles and ends; working back from the right; paths and their
 * probabilities; later decisions; what a test is worth; the point at which the choice turns; risk and other limits.
 */
import { circle, chanceOfLoss, evenProbability, square, valueOf } from '@/engine/costing/decisionTree';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from './costing.helpers';

const T = 'C52';
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const concepts: Concept[] = [
  { id: 'c1', title: 'The parts of a tree', oneLiner: 'Squares are decisions, circles are chance, and every path ends with a payoff.', links: ['c2', 'c3'] },
  { id: 'c2', title: 'Working back from the right', oneLiner: 'At a circle take the weighted average, at a square the best branch, and pay costs on the way.', links: ['c1', 'c4'] },
  { id: 'c3', title: 'Paths and their probabilities', oneLiner: 'Multiply the probabilities along a path. Add those of the paths you ask about.', links: ['c1', 'c7'] },
  { id: 'c4', title: 'Trees with a later decision', oneLiner: 'Settle the later square first, for each event that can lead to it.', links: ['c2', 'c5'] },
  { id: 'c5', title: 'What a test or survey is worth', oneLiner: 'Expected value with the free test less the best expected value without it.', links: ['c4', 'c6'] },
  { id: 'c6', title: 'Where the choice turns', oneLiner: 'Find the probability or payoff at which two branches are equal, and see how near the estimate is.', links: ['c2', 'c7'] },
  { id: 'c7', title: 'Risk, time and other limits', oneLiner: 'An average hides the spread, the years and the guesses behind it.', links: ['c3', 'c6'] },
];

// ---------------------------------------------------------------- the worked example, in ₹ lakh

/** Meghna Honey may launch a honey drink. All amounts are in ₹ lakh. */
export const DRINK = { win: 20, lose: 14, test: 1.2, good: 0.5, afterGood: 0.8, afterBad: 0.3 };
const chance = (p: number) => circle([p, DRINK.win], [1 - p, -DRINK.lose]);
const tidy = (x: number) => Math.round(x * 1e6) / 1e6;
export const PRIOR = tidy(DRINK.good * DRINK.afterGood + (1 - DRINK.good) * DRINK.afterBad);
const later = (p: number) => square(['Launch', chance(p)], ['Drop', 0]);
const tested = circle([DRINK.good, later(DRINK.afterGood)], [1 - DRINK.good, later(DRINK.afterBad)]);
export const VALUES = {
  now: valueOf(chance(PRIOR)),
  good: valueOf(chance(DRINK.afterGood)),
  bad: valueOf(chance(DRINK.afterBad)),
  circle: valueOf(tested),
  test: tidy(valueOf(tested) - DRINK.test),
  perfect: tidy(PRIOR * DRINK.win),
};
export const WORTH = { test: tidy(VALUES.circle - VALUES.now), perfect: tidy(VALUES.perfect - VALUES.now) };
export const LOSS = { now: chanceOfLoss(chance(PRIOR)), test: chanceOfLoss(square(['Test', tested, DRINK.test])) };
export const TURN = evenProbability([DRINK.win, -DRINK.lose], [0, 0]);
const n = (x: number) => (x < 0 ? `−${-x}` : String(x));

// ---------------------------------------------------------------- the picture

const picture = (() => {
  const line = (x1: number, y1: number, x2: number, y2: number) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="currentColor" stroke-width="1.5"/>`;
  const box = (x: number, y: number) => `<rect x="${x - 7}" y="${y - 7}" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"/>`;
  const ring = (x: number, y: number) => `<circle cx="${x}" cy="${y}" r="7" fill="none" stroke="currentColor" stroke-width="2"/>`;
  const text = (x: number, y: number, s: string, anchor = 'start', bold = false) => `<text x="${x}" y="${y}" text-anchor="${anchor}"${bold ? ' font-weight="700"' : ''}>${s}</text>`;
  /** Two strokes across a branch that is given up. */
  const cut = (x: number, y: number) => line(x - 4, y + 7, x + 1, y - 7) + line(x + 1, y + 7, x + 6, y - 7);
  const fork = (x: number, y: number, p: number) => [
    line(x + 7, y - 3, x + 66, y - 18), line(x + 7, y + 3, x + 66, y + 18),
    text(x + 34, y - 17, n(p), 'middle'), text(x + 34, y + 27, n(tidy(1 - p)), 'middle'),
    text(x + 71, y - 14, n(DRINK.win)), text(x + 71, y + 23, n(-DRINK.lose)),
  ];
  const second = (y: number, label: string, p: number, value: number, kept: boolean) => [
    line(107, 226, 174, y), box(181, y), text(130, label === 'Good 0.5' ? 172 : 292, label, 'middle'),
    line(188, y - 3, 257, y - 27), ring(264, y - 30), ...fork(264, y - 30, p), text(264, y - 43, n(value), 'middle', true),
    line(188, y + 3, 257, y + 32), text(262, y + 37, 'Drop: 0'),
    kept ? cut(222, y + 18) : cut(222, y - 15), text(181, y + 24, kept ? n(value) : '0', 'middle', true),
  ];
  const body = [
    box(14, 160), text(11, 146, n(VALUES.test), 'middle', true),
    line(20, 153, 113, 62), text(44, 88, 'Launch now', 'middle'), cut(66, 108), ring(120, 58), ...fork(120, 58, PRIOR), text(120, 44, n(VALUES.now), 'middle', true),
    line(21, 163, 94, 222), text(84, 190, `Test: −${DRINK.test}`, 'middle'), ring(100, 226), text(100, 249, n(VALUES.circle), 'middle', true),
    ...second(176, 'Good 0.5', DRINK.afterGood, VALUES.good, true),
    ...second(300, 'Bad 0.5', DRINK.afterBad, VALUES.bad, false),
    line(14, 167, 60, 350), text(66, 355, 'Drop: 0'), cut(48, 300),
  ];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 370 365"><g fill="currentColor" font-size="12">${body.join('')}</g></svg>`;
})();

// ---------------------------------------------------------------- lesson

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'medium',
    text: 'Suppose a failure of the honey drink cost only ₹ 4 lakh and not ₹ 14 lakh. What value would then stand at the square after a **bad** test?',
    conventions: ['Success still brings ₹ 20 lakh and still has a probability of 0.3 after a bad test.'],
    hints: ['Work out the launch again. Is it still worse than dropping the drink?'],
    working: 'Launch: 0.3 × 20 − 0.7 × 4 = ₹ 3.2 lakh. Drop: nil. The square takes the better branch.',
    explanation: '₹ 3.2 lakh. The firm would now launch even after a bad test. The test could then change nothing, and would be a waste of money.',
    choices: [
      ['Nil', 'Kept the old decision.', 'The figures have changed, so the two branches must be compared again.', 'key'],
      ['₹ 1.6 lakh', 'Averaged the two branches.', 'At a square the firm chooses. It does not have to average.'],
      '₹ 3.2 lakh',
      ['₹ 8.0 lakh', 'Took success and failure as equally likely.', 'After a bad test, success has a probability of only 0.3.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'The agency now asks ₹ 2 lakh for the test instead of ₹ 1.2 lakh. All other figures of Meghna Honey stay the same. What should the firm do?',
    conventions: ['The firm goes by expected value.'],
    hints: ['What is the test worth at most?'],
    working: 'Test: 6.6 − 2.0 = ₹ 4.6 lakh. Launch now: ₹ 4.7 lakh.',
    explanation: 'Launch at once. The test raises the expected value by ₹ 1.9 lakh before its fee, so a fee of ₹ 2 lakh is too much.',
    choices: [
      ['Take the test, as ₹ 6.6 lakh is more than ₹ 4.7 lakh', 'Compared before paying the fee.', 'After the fee only ₹ 4.6 lakh is left.', 'key'],
      ['Take the test, as knowing the market is worth ₹ 6.3 lakh', 'Used the value of a perfect forecast.', 'This test can be wrong, so it is worth less.'],
      ['Drop the drink, as the test has become too dear', 'Forgot the third branch.', 'The firm can launch without a test.'],
      'Launch at once, as ₹ 4.7 lakh is more than ₹ 4.6 lakh',
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**One decision leads to the next**',
      'You think of opening a tea stall near a college. You could rent the place for a year now. Or you could try it for a week first, and then decide. A payoff table has no room for “and then decide”. A **decision tree** has.',
      '',
      'It is drawn from left to right, in the order in which things happen:',
      '- A **square** is a decision. The firm picks **one** of its branches.',
      '- A **circle** is chance. One of its events will happen, and their probabilities add up to 1.',
      '- A cost that opens a way is written on its **branch**.',
      '- At the **end** of each path stands its payoff.',
      '',
      '“Do nothing” is a branch too, if it is allowed. A branch whose result is certain needs no circle.',
    ].join('\n'),
  },
  {
    type: 'example',
    title: 'Worked example: a honey drink',
    md: [
      'Meghna Honey may launch a new drink. Success brings a profit of ₹ 20 lakh, failure a loss of ₹ 14 lakh. The firm can launch now, test the drink in one town for ₹ 1.2 lakh and then decide, or drop it.',
      '',
      'The test will be good or bad with equal chances. After a good test, success has a probability of 0.8. After a bad one it has 0.3.',
      '',
      `Without a test the probability of success is 0.5 × 0.8 + 0.5 × 0.3 = **${n(PRIOR)}**.`,
      '',
      'Work from **right to left**:',
    ].join('\n'),
    table: {
      caption: 'Values on the tree (₹ lakh)',
      head: ['Point', 'Working', 'Value'],
      rows: [
        ['Circle “Launch now”', '0.55 × 20 − 0.45 × 14', n(VALUES.now)],
        ['Launch after a good test', '0.8 × 20 − 0.2 × 14', n(VALUES.good)],
        ['Launch after a bad test', '0.3 × 20 − 0.7 × 14', n(VALUES.bad)],
        ['Square after a good test', 'Better of 13.2 and nil', n(VALUES.good)],
        ['Square after a bad test', 'Better of −3.8 and nil', '0'],
        ['Circle “Test”', '0.5 × 13.2 + 0.5 × 0', n(VALUES.circle)],
        ['Branch “Test”', '6.6 − 1.2', n(VALUES.test)],
        ['First square', 'Best of 4.7, 5.4 and nil', `**${n(VALUES.test)}**`],
      ],
    },
  },
  {
    type: 'diagram',
    svg: picture,
    alt: `The decision tree of Meghna Honey, in ₹ lakh, read from left to right. The first square has three branches. “Launch now” leads to a circle worth ${n(VALUES.now)}: 20 with probability ${n(PRIOR)}, or −14 with 0.45. “Test” costs 1.2 and leads to a circle worth ${n(VALUES.circle)}. After a good test, with probability 0.5, a square offers a launch worth ${n(VALUES.good)}, with 20 at 0.8 and −14 at 0.2, or dropping the drink for 0. The launch is kept. After a bad test, with probability 0.5, a square offers a launch worth ${n(VALUES.bad)}, with 20 at 0.3 and −14 at 0.7, or dropping for 0. Dropping is kept. The third branch, “Drop”, brings 0. Branches that are given up carry two short strokes. The first square is worth ${n(VALUES.test)}, by way of the test.`,
  },
  {
    type: 'why',
    md: [
      '**The answer is a plan, not one word:** test the drink; launch it if the test is good; drop it if the test is bad. Expected value: ₹ 5.4 lakh. Two short strokes in the picture mark a branch that is given up. It plays no part further left.',
      '',
      '**Why average at a circle, but choose at a square?**',
      'At a circle the firm has no say. Whatever branch comes, it must go there, so it reckons with all of them by their weights. At a square it does have a say, and will never walk down the worse branch on purpose. Averaging there would pretend that the manager tosses a coin.',
      '',
      'This also shows why we begin on the right. What the firm should do today depends on what it would do tomorrow.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'steps',
    title: 'Two uncertain things in a row',
    steps: [
      { title: 'The case', md: 'A lamp sells at ₹ 500. Sales will be 4,000 lamps (0.4) or 7,000 (0.6). A lamp will cost ₹ 300 (0.7) or ₹ 400 (0.3). Fixed cost is ₹ 7,50,000. Sales and cost do not depend on each other.' },
      { title: 'Multiply along each path', md: '4,000 at ₹ 300: 0.4 × 0.7 = 0.28. 4,000 at ₹ 400: 0.12. 7,000 at ₹ 300: 0.42. 7,000 at ₹ 400: 0.18. Together 1.' },
      { title: 'Find the end of each path', md: '₹ 50,000; −₹ 3,50,000; ₹ 6,50,000; −₹ 50,000, in the same order.' },
      { title: 'Expected profit', md: '0.28 × 50,000 − 0.12 × 3,50,000 + 0.42 × 6,50,000 − 0.18 × 50,000 = **₹ 2,36,000**.' },
      { title: 'Chance of a loss', md: 'Add the paths that lose: 0.12 + 0.18 = **30%**. An expected value alone would not have told us this.' },
    ],
  },
  {
    type: 'text',
    md: [
      '**What is a test worth?** Take the expected value with the test as if it were free, and subtract the best expected value without it:',
      '',
      `₹ ${n(VALUES.circle)} lakh − ₹ ${n(VALUES.now)} lakh = **₹ ${n(WORTH.test)} lakh**. That is the most to pay for it.`,
      '',
      `A forecast that is always right would let the firm launch only when success is sure to come: 0.55 × 20 = ₹ ${n(VALUES.perfect)} lakh. It would be worth 11 − 4.7 = ₹ ${n(WORTH.perfect)} lakh. This is the **expected value of perfect information** (EVPI). No test can be worth more than that. A test that cannot change any decision is worth nothing.`,
      '',
      '**Where does the choice turn?** Launching now and dropping are equal when p × 20 = (1 − p) × 14, that is at p = 14 ÷ 34, or about 41%. The estimate is 55%. If you feared that the true figure might be 40%, you would look again.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'table',
    table: {
      caption: 'What a tree does not tell you',
      head: ['Limit', 'What to do about it'],
      rows: [
        [`The average hides the risk. With the test, Meghna Honey ends with a loss in ${tidy(LOSS.test * 100)}% of cases: 50% lose only the fee, and 10% lose ₹ 15.2 lakh. Launching now, a loss of ₹ 14 lakh has a probability of ${tidy(LOSS.now * 100)}%.`, 'List the ends of the plan with their probabilities. Ask whether the firm could bear the worst one.'],
        ['Money of later years counts like money of today.', 'Turn each payoff into today’s value first.'],
        ['Probabilities are often guesses.', 'Find the point at which the choice turns, and see how near it is.'],
        ['Large trees cannot be read.', 'Group events into two or three levels, and leave out branches that are plainly worse.'],
        ['A good name, safety or the mood of the staff has no figure.', 'Write these beside the tree and weigh them at the end.'],
      ],
    },
  },
  {
    type: 'why',
    md: [
      '**Why draw it at all, if the figures are guesses?**',
      'The drawing makes people say what the choices are, what may happen, in what order, and how likely they think it is. Many bad plans fail at this point, before any sum is done. In the exam, draw the tree neatly from left to right, name each branch, write probability and payoff on it, and put each value above its circle or square. End with one sentence that states the whole plan.',
    ].join('\n'),
  },
];

// ---------------------------------------------------------------- cards

const card = cardMaker(T);
const cards = [
  card('c1', 'Square on a decision tree', 'A decision point: the firm picks one of the branches.', 'Launch, test or drop.', 'Giving its branches probabilities.'),
  card('c1', 'Circle on a decision tree', 'An outcome point: one of several events happens. Their probabilities add up to 1.', 'High demand 0.6, low demand 0.4.', 'Treating it as a choice.'),
  card('c1', 'Order of a decision tree', 'From left to right in time. What is decided first stands first.', 'Insure the site, then see the rain.', 'Drawing the event before a choice that must be made earlier.'),
  card('c1', 'Branch that needs no circle', 'One whose result is certain. It runs straight to its end.', 'Selling the design for ₹ 2 lakh.', 'Leaving out “do nothing” as a branch.'),
  card('c2', 'Rolling back a tree', 'Work from right to left: weighted average at a circle, best branch at a square.', '0.8 × 20 − 0.2 × 14 = 13.2 at the circle.', 'Averaging at a square.'),
  card('c2', 'Cost on a branch', 'Take it off once, when the value is carried back along that branch.', '6.6 − 1.2 = 5.4 for the branch “Test”.', 'Taking it off at one end only.'),
  card('c2', 'Tree of costs', 'The square takes the branch with the lowest expected cost.', 'Repair now ₹ 40,000 + 0.7 × ₹ 4 lakh = ₹ 3.2 lakh.', 'Taking the highest figure, as with profits.'),
  card('c3', 'Probability of a path', 'The product of all probabilities along it.', 'High demand 0.6, then a rival 0.5: 0.30.', 'Using only the last probability.'),
  card('c3', 'Probability of a loss on a tree', 'Add the probabilities of all paths that end below nil.', '0.12 + 0.18 = 30%.', 'Counting paths as if all were equally likely.'),
  card('c3', 'Two independent chances', 'Expected contribution = expected units × expected contribution of a unit.', '5,800 × ₹ 170 = ₹ 9,86,000.', 'Doing this when cost depends on sales.'),
  card('c4', 'Two-stage decision tree', 'A tree with a second square after a circle. The later square is settled first.', 'Test, see the result, then launch or drop.', 'Launching on every path in the sum.'),
  card('c4', 'Answer to a decision tree question', 'A whole plan: what to do now, and what to do after each event.', 'Test; launch if good; drop if bad.', 'Naming the first step only.'),
  card('c4', 'Worth of the right to stop', 'Probability of the bad event × (what stopping brings + the loss it avoids).', '0.4 × (₹ 2 lakh + ₹ 9 lakh) = ₹ 4.4 lakh.', 'Forgetting the probability.'),
  card('c5', 'Most to pay for a test', 'Expected value with the test, if it were free − best expected value without it.', '6.6 − 4.7 = ₹ 1.9 lakh.', 'Paying up to the whole value of the plan.'),
  card('c5', 'Test that is worth nothing', 'One whose every answer leads to the same decision.', 'The firm would launch after a bad test too.', 'Taking all information as useful.'),
  card('c6', 'Probability at which two branches are equal', 'Disadvantage in the bad case ÷ (advantage in the good case + disadvantage in the bad case).', 'Better by 3, or worse by 1: 1 ÷ 4 = 25%.', 'Dividing disadvantage by advantage.'),
  card('c6', 'How far a payoff may fall', 'Lead of the best branch ÷ probability of that payoff.', 'Lead ₹ 2 lakh, probability 0.4: ₹ 5 lakh.', 'Letting it fall by the lead itself.'),
  card('c7', 'Risk behind an expected value', 'The spread of the ends, and the chance of a loss, which the average does not show.', 'Expected ₹ 6 lakh, but a loss in 8 cases out of 10.', 'Taking the expected value as the likely result.'),
  card('c7', 'Limits of decision trees', 'Guessed probabilities, no allowance for time or risk by itself, and too many branches in a large case.', 'Three events of four levels each: 64 ends.', 'Treating the result as a fact.'),
];

// ---------------------------------------------------------------- hand-written questions

const written: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'A concert agency must book the hall today. Next week it learns whether the famous singer will come. Only then does it fix the ticket price. In which order do the points of its decision tree stand, from left to right?',
    hints: ['For each step ask: does the agency decide this, or does it happen to the agency?'],
    working: 'Booking the hall is a decision, the reply of the singer is chance, the ticket price is a decision.',
    explanation: 'Square, circle, square. The price can be chosen to suit the reply of the singer, so its square stands to the right of the circle.',
    choices: [
      ['Square, square, circle', 'Put both decisions before the event.', 'The price is fixed only when the reply is known. Drawing it earlier would throw this knowledge away.', 'key'],
      ['Circle, square, square', 'Began with the event.', 'The hall must be booked before the singer replies.'],
      'Square, circle, square',
      ['Circle, square, circle', 'Took the decisions as chance and the event as a decision.', 'The agency books and sets prices. It cannot decide whether the singer comes.'],
    ],
  },
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'A builder prepares a bid at a cost of ₹ 4 lakh. The bid passes the technical check with a probability of 0.8. If it passes, it is the cheapest with 0.5. If it is the cheapest, a protest by a rival still fails with 0.9, and the contract is won. A contract brings ₹ 30 lakh before the cost of the bid. What is the expected value of bidding?',
    conventions: ['If the contract is not won, nothing is received.'],
    hints: ['Only one path leads to the contract.', 'On which paths is the ₹ 4 lakh paid?'],
    working: 'Probability of the contract: 0.8 × 0.5 × 0.9 = 0.36. Expected value: 0.36 × 30 − 4 = 10.8 − 4 = ₹ 6.8 lakh.',
    explanation: '₹ 6.8 lakh. The bid is paid for on every path, and the contract comes on one only.',
    choices: [
      '₹ 6.8 lakh',
      ['₹ 10.8 lakh', 'Left out the cost of the bid.', 'It is paid whether the contract is won or not.', 'key'],
      ['₹ 9.4 lakh', 'Took the cost off only when the contract is won.', '0.36 × 26 = 9.36. The ₹ 4 lakh is also gone on the other paths.'],
      ['₹ 18.0 lakh', 'Averaged the three probabilities.', 'All three things must happen, so the probabilities are multiplied.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'complex',
    text: 'A press can be bought large now for ₹ 20 lakh, or small for ₹ 10 lakh and extended after a year for ₹ 8 lakh. Demand will be high or low with equal chances, and is known when the year is over. What is the best plan by expected value?',
    tables: [{ head: ['Receipts (₹ lakh)', 'High demand', 'Low demand'], rows: [['Large press', '40', '12'], ['Small press, extended', '36', '18'], ['Small press, not extended', '22', '15']] }],
    conventions: ['Receipts are before the cost of the presses.', 'Ignore the time value of money.'],
    hints: ['Settle the later square first: extend or not, once for high and once for low demand.'],
    working: 'High demand: 36 − 8 = 28 against 22, so extend. Low demand: 18 − 8 = 10 against 15, so do not. Small press: 0.5 × 28 + 0.5 × 15 − 10 = ₹ 11.5 lakh. Large press: 0.5 × 40 + 0.5 × 12 − 20 = ₹ 6 lakh.',
    explanation: 'Buy the small press and extend it only if demand is high: ₹ 11.5 lakh. The small press leaves the firm free to wait and see.',
    choices: [
      ['Buy the large press: ₹ 26 lakh', 'Forgot to pay for the presses.', 'After its cost of ₹ 20 lakh, the large press leaves ₹ 6 lakh.', 'key'],
      ['Buy the small press and extend it in any case: ₹ 9 lakh', 'Fixed the later decision now.', 'After low demand, extending brings ₹ 10 lakh and leaving it as it is ₹ 15 lakh.'],
      ['Buy the small press and never extend it: ₹ 8.5 lakh', 'Left out the second square.', 'After high demand, extending adds ₹ 6 lakh.'],
      'Buy the small press and extend it after high demand: ₹ 11.5 lakh',
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'A launch brings a profit of ₹ 18 lakh if it succeeds and a loss of ₹ 6 lakh if it fails. Not launching brings nothing. The manager puts the probability of success at 0.40 but is not sure. Down to which probability is launching still the better branch?',
    conventions: ['The firm goes by expected value.', 'Round to two decimal places.'],
    hints: ['At which probability is the expected profit nil?'],
    working: 'p × 18 = (1 − p) × 6, so p = 6 ÷ (18 + 6) = 0.25.',
    explanation: 'Down to 0.25. The estimate of 0.40 leaves a fair margin for error.',
    choices: [
      ['0.33', 'Divided the loss by the profit.', 'At 0.33 the launch still earns: 0.33 × 18 − 0.67 × 6 is about ₹ 2 lakh.', 'key'],
      '0.25',
      ['0.15', 'Gave how far the estimate may fall.', 'It may fall by 0.15, from 0.40 to 0.25.'],
      ['0.50', 'Asked for an even chance.', 'The profit is three times the loss, so less than an even chance is enough.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'A small mill can follow plan X, Y or Z. Its bank gives the loan only for a plan whose probability of a loss is 20% or less. Which plan has the highest expected value among those the bank accepts?',
    tables: [{ head: ['Plan', 'Good end (₹ lakh)', 'Bad end (₹ lakh)'], rows: [['X', '10 with 0.70', '−2 with 0.30'], ['Y', '6 with 0.85', '−1 with 0.15'], ['Z', '4.5 for certain', '—']] }],
    hints: ['First strike out what the bank refuses.', 'Then compare the expected values of the rest.'],
    working: 'X: 0.70 × 10 − 0.30 × 2 = ₹ 6.4 lakh, but a loss has a probability of 30%. Y: 0.85 × 6 − 0.15 × 1 = ₹ 4.95 lakh, loss 15%. Z: ₹ 4.5 lakh, no loss.',
    explanation: 'Plan Y. X has a higher average, but it is too risky for the bank. Trees show expected values. Limits on risk have to be checked beside them.',
    choices: [
      ['Plan X, with ₹ 6.4 lakh', 'Went by the average alone.', 'Its probability of a loss is 30%, and the bank stops at 20%.', 'key'],
      ['Plan Z, with ₹ 4.5 lakh', 'Took the plan without any risk.', 'Y also passes the bank’s test and has a higher expected value.'],
      ['Plan Y, with ₹ 5.1 lakh', 'Left out the bad end.', '0.85 × 6 is 5.1. The loss still takes 0.15 × 1 away.'],
      'Plan Y, with ₹ 4.95 lakh',
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

// ---------------------------------------------------------------- ladder

const ladder = [
  lessonLevel(T, 1, 'Lesson: first try, then decide'),
  cardsLevel(T, 2, 'Cards: squares, circles and paths'),
  questionLevel(T, 3, 'recognition', 'Know the tree', 10, 0.8, {
    templateIds: ['C52.true-parts-of-a-tree', 'C52.where-does-it-go-on-the-tree', 'C52.match-words-of-the-tree', 'C52.true-working-back', 'C52.tf-drawing-and-working-back'],
  }),
  questionLevel(T, 4, 'practice', 'First branches', 10, 0.7, { kinds: ['mcq'], difficulty: ['easy'], handwrittenIds: hwIds(T, 1) }),
  questionLevel(T, 5, 'guided', 'Work back, step by step', 8, 0.7, {
    templateIds: ['C52.expected-profit-of-a-branch', 'C52.probability-of-one-path', 'C52.value-of-a-square-with-costs', 'C52.value-at-the-later-square'],
    handwrittenIds: hwIds(T, 2),
  }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Paths, chances and missing figures', 10, 0.7, {
    templateIds: ['C52.payoff-missing-at-a-circle', 'C52.expected-profit-over-two-circles', 'C52.chance-of-a-loss-over-two-circles', 'C52.value-of-a-square-with-costs', 'C52.probability-at-which-the-choice-turns'],
    handwrittenIds: hwIds(T, 4),
  }),
  questionLevel(T, 7, 'medium', 'Tests, second thoughts and limits', 10, 0.7, {
    templateIds: ['C52.value-at-the-later-square', 'C52.what-the-right-to-stop-is-worth', 'C52.most-to-pay-for-a-survey', 'C52.chance-that-the-best-plan-loses', 'C52.true-value-of-a-survey', 'C52.three-statements-on-limits'],
  }),
  questionLevel(T, 8, 'complex', 'Whole trees', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 3, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 180 }),
];

const glossary = [
  { term: 'Decision tree', definition: 'A drawing of choices and uncertain events in the order of time, with a payoff at the end of each path.' },
  { term: 'Decision point', definition: 'A square on the tree, at which the firm chooses one branch.' },
  { term: 'Outcome point', definition: 'A circle on the tree, at which one of several events happens.' },
  { term: 'Path', definition: 'One way through the tree, from the first square to an end.' },
  { term: 'Joint probability', definition: 'The probability that all events on a path happen: the product of their probabilities.' },
  { term: 'Conditional probability', definition: 'The probability of an event when an earlier event is known to have happened.' },
  { term: 'Rolling back', definition: 'Finding the values of a tree from right to left.' },
  { term: 'Pruning', definition: 'Crossing out a branch that is worse than another branch at the same square.' },
  { term: 'Two-stage decision', definition: 'A decision now, followed by another one when an event has shown its result.' },
  { term: 'Value of a survey', definition: 'The rise in expected value that a survey brings before its fee is paid.' },
  { term: 'Turning point', definition: 'The probability or payoff at which two branches are worth the same.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P12',
    unitId: 'P12-M10',
    unitTitle: 'Decision theory',
    title: 'Decision trees',
    summary:
      'Drawing choices and events in the order of time; working back from the payoffs to the first decision; the probability of each path; trees with a second decision after a test; the most to pay for a test; the point at which the choice turns; and what an expected value leaves out.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
