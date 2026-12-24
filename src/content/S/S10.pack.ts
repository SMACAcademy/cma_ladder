/**
 * S10 Stages and alternatives in strategic planning: the topic pack. The five steps and the feedback loop, planned and
 * unplanned strategies, scenario planning, ways to find alternatives, critical success factors, biases, and better decisions.
 */
import { definePack } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { cardMaker, checksOf, theoryLadder, writtenOf, type WrittenQuestion } from './S01.kit';
import { STEPS_ALT, stepsPicture } from './S10.drawing';

const T = 'S10';

const concepts: Concept[] = [
  { id: 'c1', title: 'Five steps and a feedback loop', oneLiner: 'Mission and goals, look outside, look inside, choose, act, and back to the beginning.', links: ['c2', 'c4'] },
  { id: 'c2', title: 'Plans, surprises and ideas from below', oneLiner: 'The world cannot be foretold, people below the top have ideas, and luck plays a part.', links: ['c1', 'c3'] },
  { id: 'c3', title: 'Scenario planning', oneLiner: '“What if?”: a strategy for each future, and signposts that show which one is coming.', links: ['c2', 'c4'] },
  { id: 'c4', title: 'Finding strategic alternatives', oneLiner: 'The owner alone, brainstorming, meetings away from work, consultants, or a mixture.', links: ['c1', 'c5'] },
  { id: 'c5', title: 'Critical success factors', oneLiner: 'The few points that buyers prize and in which a firm must excel; they have four sources.', links: ['c4', 'c6'] },
  { id: 'c6', title: 'Biases in decisions', oneLiner: 'Old beliefs, money already spent, loose comparisons, tiny samples, overrated power.', links: ['c7', 'c5'] },
  { id: 'c7', title: 'Better decisions, and groupthink', oneLiner: 'Bring in doubt and experience: devil’s advocacy, dialectic inquiry, outside view.', links: ['c6', 'c4'] },
];

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c1',
    difficulty: 'easy',
    text: 'Padma Coolers has settled its mission and studied rivals and laws. The managers now want to choose a strategy at once. Which step would they leave out?',
    hints: ['They have looked outside. What about the other side?'],
    working: 'Mission: done. External analysis: done. Internal analysis: missing.',
    explanation: 'Internal analysis: without it nobody knows which strategy the firm is able to carry out.',
    choices: [
      ['Implementation of the strategy', 'Went on to what comes last.', 'It follows the choice, so it has not been left out yet.', 'key'],
      'Internal analysis of the firm',
      ['The feedback on the results', 'Went on to what comes after the last step.', 'There are no results before a strategy has been carried out.'],
      ['The choice of the major goals', 'Overlooked what has been done.', 'Major goals are settled together with the mission.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'medium',
    text: 'Padma has spent ₹ 30 lakh on a water-saving fan. It needs ₹ 12 lakh more and will then bring in ₹ 9 lakh. “We must finish it, or the ₹ 30 lakh are lost”, says the inventor. What is right?',
    hints: ['Which of the three figures can still be changed?'],
    working: 'Still to come: 9 − 12 = −3. The ₹ 30 lakh are gone in either case.',
    explanation: 'Stop. Finishing would lose another ₹ 3 lakh. To go on because of past spending is escalating commitment.',
    choices: [
      ['Finish it, as ₹ 30 lakh are more than ₹ 12 lakh', 'Let past spending decide.', 'The ₹ 30 lakh cannot be won back, whatever is decided.', 'key'],
      ['Finish it, as ₹ 9 lakh are better than nothing', 'Forgot what the income costs.', 'To get ₹ 9 lakh, the firm would have to spend ₹ 12 lakh.'],
      ['Stop it, as ₹ 9 lakh are less than ₹ 30 lakh', 'Reached the right step for a wrong reason.', 'If only ₹ 5 lakh were still needed, finishing would pay, although ₹ 30 lakh had been spent.'],
      'Stop it, as ₹ 9 lakh are less than ₹ 12 lakh',
    ],
  },
];
const lessonQs = checksOf(T, checks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**From aim to action, and back**',
      'Padma Coolers in Bikaner makes desert coolers and wants to know where it should stand in ten years. **Formal strategic planning** takes five steps:',
      '- **Mission and major goals**: why the firm exists, what it wants to become, which values it holds, and its main goals.',
      '- **External analysis**: opportunities and threats in the industry, the country and the wider world.',
      '- **Internal analysis**: strengths and weaknesses in resources, skills and abilities.',
      '- **Choice of strategies**: compare several, and choose a set that uses strengths, corrects weaknesses, fits the mission and fits together.',
      '- **Implementation**: act. This may mean a new product, other prices, the purchase or sale of a unit, and also a structure and controls that suit the strategy.',
      '',
      'Then results are measured and **fed back** to the top, which confirms the course or changes it. So planning never ends.',
    ].join('\n'),
  },
  { type: 'diagram', svg: stepsPicture(), alt: STEPS_ALT },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'why',
    md: [
      '**Why do critics distrust the neat picture?**',
      '- **The world is full of surprises.** A flood or a new law can void the best plan.',
      '- **Good strategies also come from below.** A clerk or an engineer may start something that nobody at the top had thought of.',
      '- **Luck plays a part.** Some firms live on something that they found by accident. This is called **serendipity**.',
      '',
      'So plans should leave room. Two answers have proved useful: **scenario planning**, and **decentralised planning**. In an **ivory tower**, the top plans far from the facts. It is better if units and functions do much of the planning, while the top sets broad goals, gives means and helps.',
    ].join('\n'),
  },
  {
    type: 'text',
    md: [
      '**What if? Planning with scenarios**',
      'Padma’s managers do not try to foretell the future. They write down several, some bright and some dark: “Summers grow hotter, and power stays dear”; “Cheap air conditioners win every home”. For **each** future a team works out a strategy. Then they choose **signposts**, that is, figures that show early which future is on its way. For the second one, the price of the cheapest air conditioner would do.',
      '',
      'A strategy that does fairly well in every scenario is often better than one that shines in a single one.',
    ].join('\n'),
  },
  {
    type: 'steps',
    title: 'From many alternatives to a few',
    steps: [
      { title: 'Collect alternatives', md: 'In a small firm the **owner** does this alone. Larger ones use **brainstorming** (collect first, judge later), **special meetings** away from work, an **outside consultant** with fresh eyes, or **joint meetings** of consultant and own people, which mix new ideas with knowledge of what works.' },
      { title: 'Ask for the critical success factors', md: 'These are the few points that buyers prize and in which a firm must excel to beat its rivals. They come from four sources: the **structure of the industry** (tractors need workshops nearby), the firm’s own **strategy, position and place**, the **general environment** (a trade is opened to private firms), and **passing situations** (the founder has died, and a new head is needed).' },
      { title: 'Drop what does not help', md: 'Options that do nothing for these factors go first. The rest are studied, each with a forecast of its outcome.' },
    ],
  },
  {
    type: 'example',
    title: 'Worked example: three plans of Padma Coolers',
    md: 'Buyers of coolers look at low use of water (weight 60%), quick repair (30%) and looks (10%). Each plan gets marks from 1 to 10 for what it does for these factors. A plain sum would favour plan B. With weights, plan A wins: 60% × 9 + 30% × 5 + 10% × 3 = 5.4 + 1.5 + 0.3 = **7.2**. Weights and marks are only a help for the eye. In a written answer, say which plans serve the success factors, drop the others, and ask for a forecast of what is left.',
    table: {
      caption: 'Marks and scores',
      head: ['Success factor', 'Weight', 'A: new water pad', 'B: new design', 'C: more mechanics'],
      rows: [
        ['Low use of water', '60%', '9', '4', '3'],
        ['Quick repair', '30%', '5', '6', '9'],
        ['Looks', '10%', '3', '9', '3'],
        ['Plain sum', '–', '17', '19', '15'],
        ['Weighted score', '100%', '7.2', '5.1', '4.8'],
      ],
    },
  },
  {
    type: 'text',
    md: [
      '**Traps for the mind, and ways round them**',
      'Nobody can weigh all facts, so people use rules of thumb. These lead to errors of a certain kind, called **biases**:',
      '- **Prior hypothesis**: an old belief is kept against the evidence.',
      '- **Escalating commitment**: more money follows money that is already lost.',
      '- **Reasoning by analogy**: “a firm is like a family”, and the matter is settled.',
      '- **Representativeness**: one vivid case is taken for the rule.',
      '- **Illusion of control**: “with me it will be different”. This often leads to prices that are too high in takeovers.',
      '',
      'Three techniques bring in doubt and experience. In **devil’s advocacy** one member must attack the plan. In **dialectic inquiry** a plan and a counter-plan are debated until a better one grows out of both. The **outside view** asks what became of similar projects before.',
      '',
      'All this helps against **groupthink**, a term of the psychologist Irving Janis: a close group gathers round a person or a policy, questions nothing, shuts out warnings and later finds reasons why it was right.',
    ].join('\n'),
  },
  { type: 'check', question: lessonQs[1] as Question },
];

const card = cardMaker(T);
const cards = [
  card('c1', 'Five steps of strategic planning', 'Mission and major goals; external analysis; internal analysis; choice of strategies; implementation.', 'Aim, outside, inside, choose, act.', 'Choosing a strategy before looking at the firm itself.'),
  card('c1', 'Feedback loop', 'Results are reported back and become the starting point of the next round of planning.', 'Sales fall short, so the goal or the way is changed.', 'Taking implementation for the end.'),
  card('c1', 'Implementation', 'Putting the strategy into action, with a structure, controls and people that suit it.', 'New branches, other prices, sale of a unit.', 'Printing the plan and calling it done.'),
  card('c2', 'Three objections to formal planning', 'The world is unpredictable; people below the top have ideas; many successes come from luck.', 'A night shift sells leftover dough and starts a business.', 'Concluding that a firm needs no plan.'),
  card('c2', 'Serendipity', 'Finding something useful for which nobody was looking.', 'A weak glue becomes a note that can be taken off again.', 'Calling every good result luck.'),
  card('c2', 'Ivory tower', 'Planning by the top alone, far from daily work and without its knowledge.', 'Prices for villages that no planner has seen.', 'Believing that the top knows the facts best.'),
  card('c2', 'Decentralised planning', 'Units and functions do much of the planning. The top sets broad goals, gives means and helps.', 'Each region plans its own way to the goal.', 'Thinking that the top then has nothing to do.'),
  card('c3', 'Scenario planning', 'Strategies are worked out for several “what if” futures, bright and dark ones.', '“What if cheap air conditioners win every home?”', 'Writing one forecast and calling it a scenario.'),
  card('c3', 'Signpost', 'A figure or event that shows early which scenario is on its way.', 'Permits for new flats, for a furniture maker.', 'Watching the firm’s own sales, which move too late.'),
  card('c4', 'Strategic alternatives', 'Different feasible courses of action by which a firm can reach its aim.', 'Buy a rival, open shops, or sell by phone.', 'Deciding on the first plan that comes up.'),
  card('c4', 'Four ways to alternatives in larger firms', 'Brainstorming, special meetings away from work, outside consultants, joint meetings.', 'Three days in a guest house without phones.', 'Judging ideas while they are being collected.'),
  card('c4', 'Joint meetings', 'A consultant and people of the firm look for options together: fresh ideas that can also be carried out.', 'An adviser and five managers in one team.', 'Mixing it up with a consultant who works alone.'),
  card('c5', 'Critical success factors', 'The few points that buyers prize and in which a firm must excel to beat its rivals.', 'Cold storage for fresh fish.', 'Listing everything that the firm does well.'),
  card('c5', 'Four sources of critical success factors', 'Structure of the industry; strategy, position and place of the firm; general environment; passing situations.', 'A new head after the founder’s death: passing.', 'Forgetting that some factors last only for a time.'),
  card('c6', 'Escalating commitment', 'Putting more into a failing project because so much has been spent on it.', '₹ 80 crore more for a tunnel without traffic.', 'Counting money that is gone as a reason to go on.'),
  card('c6', 'Representativeness', 'Drawing a general rule from a small sample or one vivid case.', 'One happy neighbour, and the firm buys land.', 'Mixing it up with reasoning by analogy, which compares different things.'),
  card('c6', 'Illusion of control', 'Overrating one’s own power to steer events.', '“I can turn round any firm.”', 'Taking confidence for ability.'),
  card('c7', 'Devil’s advocacy and dialectic inquiry', 'Devil’s advocacy: one plan and its critic. Dialectic inquiry: plan and counter-plan in a debate.', 'One critic, or two teams.', 'Calling every quarrel a dialectic inquiry.'),
  card('c7', 'Outside view', 'Judging a project by what became of a class of similar past ones.', 'Thirty other metros: how late, how dear?', 'Asking any outsider for an opinion.'),
  card('c7', 'Groupthink', 'A close group no longer questions its assumptions, shuts out warnings and excuses its decisions later.', 'Every plan is passed in five minutes.', 'Taking quick agreement for a good sign.'),
];

const written: WrittenQuestion[] = [
  {
    conceptId: 'c3',
    difficulty: 'medium',
    text: 'Tara Travels has written three scenarios on the future of holidays. It gives them to a drawer and goes on with the plan that it had before. What has it missed?',
    hints: ['What should be worked out for each scenario, and what should be watched?'],
    working: 'Scenarios are the start. Each needs a strategy, and signposts show which one is coming.',
    explanation: 'For each scenario it should have worked out what to do, and chosen signposts to watch.',
    choices: [
      ['To pick the most likely one and forget the others', 'Turned scenarios back into a forecast.', 'The use of scenarios lies in being ready for more than one future.', 'key'],
      ['To let the state confirm which of them is right', 'Looked for certainty.', 'Nobody can confirm a future beforehand.'],
      'To plan for each of them and choose signposts',
      ['To write thirty scenarios in place of three', 'Took number for quality.', 'A few well-made scenarios are enough. They must be used.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'Every maker of lifts must be able to send a mechanic within the hour, or nobody will buy its lifts. From which source does this critical success factor come?',
    hints: ['For whom does it hold?'],
    working: 'It holds for all makers of lifts, because of the nature of the trade.',
    explanation: 'The structure of the industry: it holds for every firm in the trade.',
    choices: [
      ['The position of one firm among its rivals', 'Took a demand on all for a demand on one.', 'It holds for every maker, large or small.', 'key'],
      'The structure of the industry itself',
      ['The general state of the economy', 'Looked too far outside.', 'It holds in good and bad times, but only in this trade.'],
      ['A passing situation in the firm', 'Took a lasting factor for a passing one.', 'As long as lifts are built, they will need quick help.'],
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'The board of Vetri Mills loves its plan for a shop in every city. It has no counter-plan. The chair wants (1) a list of the plan’s weak points and (2) an idea of how often such plans succeed. Which two techniques serve these wishes?',
    hints: ['One plan and a critic is one thing. What brings in the experience of others?'],
    working: 'Wish 1: one member attacks the plan. Wish 2: look at a class of similar past projects.',
    explanation: 'Devil’s advocacy for the first, the outside view for the second.',
    choices: [
      ['Dialectic inquiry, then the outside view', 'Took a critic for a counter-plan.', 'Dialectic inquiry needs a second full plan, and there is none.', 'key'],
      ['Devil’s advocacy, then dialectic inquiry', 'Took a debate for experience.', 'A counter-plan does not show how often such plans have succeeded.'],
      ['Brainstorming, then a special meeting', 'Took ways to collect ideas for ways to test them.', 'These help to find alternatives. The plan exists already.'],
      'Devil’s advocacy, then the outside view',
    ],
  },
  {
    conceptId: 'c2',
    difficulty: 'complex',
    text: 'Head office of Ganga Tiles writes a plan in a closed room. It calls for a costly polished tile in villages. The works know that village buyers slip on it. What would have prevented the mistake best?',
    hints: ['Who had the knowledge that was missing?'],
    working: 'The facts were known below the top. Nobody asked.',
    explanation: 'Decentralised planning: those who are close to buyers and works take part.',
    choices: [
      'Letting works and sales take part in the planning',
      ['Giving head office another month in the closed room', 'Gave more time to those who lacked the facts.', 'Behind closed doors they would still not have heard of slipping buyers.', 'key'],
      ['Doing without a plan and trusting to lucky finds', 'Went from one extreme to the other.', 'A plan is useful. It lacked the knowledge of the works.'],
      ['Writing the plan for ten years in place of five', 'Changed the length.', 'The mistake lies in the facts and not in the period.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'easy',
    text: 'In a brainstorming session a manager says: “We could rent out our lorries at night.” The finance head replies: “Nonsense, far too risky.” What should the chair say?',
    hints: ['What is the rule for the first part of the session?'],
    working: 'First collect, then judge.',
    explanation: 'Ideas are only collected now. Their merits are weighed later.',
    choices: [
      ['“Then we strike it out and look for the next idea”', 'Judged while ideas are being collected.', 'After such a reply many people keep their next idea to themselves.', 'key'],
      ['“Then the two of you must settle it at once”', 'Opened the discussion too early.', 'A debate on the first idea would stop the flow.'],
      '“We write it down now and weigh it later”',
      ['“Only ideas that finance likes may be named”', 'Let one person sift beforehand.', 'The session lives on ideas from all sides.'],
    ],
  },
];
const handwritten = writtenOf(T, written);

const ladder = theoryLadder(T, {
  lesson: 'from aim to action, and back',
  cards: 'steps, scenarios, success factors and biases',
  know: { title: 'Know the steps and the terms', from: ['which-step', 'true-of-the-steps', 'pick-who-plans', 'true-of-alternatives', 'match-decision-words'] },
  easy: [5],
  guided: { title: 'Steps, sources and biases, step by step', from: ['missing-step', 'source-of-the-success-factor', 'which-bias', 'technique-or-trap'], hw: [2] },
  first: { title: 'Planning and its alternatives', from: ['missing-step', 'how-the-strategy-arose', 'true-of-planning-and-its-critics', 'signpost', 'which-way-to-alternatives'], hw: [1] },
  second: { title: 'Success factors and decisions', from: ['true-of-success-factors', 'source-of-the-success-factor', 'which-bias', 'technique-or-trap', 'tf-decisions'] },
  hard: [3, 4],
});

const glossary = [
  { term: 'Formal strategic planning', definition: 'Planning in ordered steps from mission through analysis and choice to action.' },
  { term: 'Feedback loop', definition: 'The way in which results are reported back and shape the next plan.' },
  { term: 'Serendipity', definition: 'A useful find that nobody was looking for.' },
  { term: 'Ivory tower', definition: 'Planning at the top without contact with daily work.' },
  { term: 'Decentralised planning', definition: 'Planning in which units and functions take part, within broad goals set by the top.' },
  { term: 'Scenario planning', definition: 'Working out strategies for several possible futures.' },
  { term: 'Signpost', definition: 'A sign chosen beforehand that shows which scenario is coming.' },
  { term: 'Strategic alternatives', definition: 'Different courses of action open to a firm for reaching its aims.' },
  { term: 'Critical success factor', definition: 'A point that buyers prize and in which a firm must excel to beat its rivals.' },
  { term: 'Heuristic', definition: 'A rule of thumb that makes decisions easier and can mislead.' },
  { term: 'Bias', definition: 'A tendency of the mind to go wrong in a certain direction.' },
  { term: 'Dialectic inquiry', definition: 'A debate between a plan and a counter-plan that leads to a better plan.' },
  { term: 'Groupthink', definition: 'The state of a close group that no longer questions its own course.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P09',
    unitId: 'P09-M9',
    unitTitle: 'Strategic analysis and strategic planning',
    title: 'Stages and alternatives in strategic planning',
    summary:
      'Five steps of formal strategic planning with the feedback loop; objections to the formal model; decentralised planning and scenarios with signposts; ways to find strategic alternatives; critical success factors and their sources; biases in decisions; and devil’s advocacy, dialectic inquiry and the outside view against groupthink.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
