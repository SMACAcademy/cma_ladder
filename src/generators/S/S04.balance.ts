/** S04 word templates, first half: financial and strategic objectives (c1), why a balanced view (c2), the four perspectives (c3) and the steps of building a scorecard (c4). */
import { table } from '@/content/rich';
import type { McqQuestion } from '@/content/types';
import type { Template } from '../api';
import { pickFirm } from '../C/costing.shared';
import { atTwoMarks, classifyTemplate, computedTextTemplate, err, fact, factTemplate, item, pickTemplate, scene, sceneTemplate, statementsTemplate, tfTemplate, type Fact, type Scene } from './S01.kit';

// ---------------------------------------------------------------- c1

type Kind = 'fin' | 'strat';
const kinds = pickTemplate<Kind>({
  id: 'S04.pick-financial-or-strategic',
  conceptId: 'c1',
  difficulty: 'easy',
  cats: {
    fin: { label: 'Financial', means: 'A financial objective names a result in the accounts.', chosen: 'Took a financial objective for a strategic one.' },
    strat: { label: 'Strategic', means: 'A strategic objective names a stronger place in the market.', chosen: 'Took a strategic objective for a financial one.' },
  },
  asks: {
    fin: 'Which of these is a **financial** objective, one about results in money terms?',
    strat: 'Which of these is a **strategic** objective, one about the firm’s place in its market and its future prospects?',
  },
  hints: ['Would you read it from the accounts, or by comparing the firm with its rivals and its market?'],
  items: [
    item('Raise earnings per share by 8% a year', 'fin', 'strat', 'It can be read from the accounts.'),
    item('Earn a net margin of 12% on sales', 'fin', 'strat', 'Margin is a figure from the accounts.'),
    item('Pay for new machines without new loans', 'fin', 'strat', 'It is about cash and the way funds are raised.'),
    item('Lift return on capital from 11% to 15%', 'fin', 'strat', 'It compares profit with the capital used.'),
    item('Increase yearly revenue by ₹ 40 crore', 'fin', 'strat', 'Revenue is a figure from the accounts.'),
    item('Bring interest cover up to five times', 'fin', 'strat', 'It shows financial strength.'),
    item('Raise the dividend in each of three years', 'fin', 'strat', 'It is a result in money for the owners.'),
    item('Win a quarter of the market for baby food', 'strat', 'fin', 'Market share shows the place among rivals.'),
    item('Bring new goods to market before any rival', 'strat', 'fin', 'Speed ahead of rivals strengthens the position.'),
    item('Build deeper know-how in batteries than others', 'strat', 'fin', 'It is about abilities for the future.'),
    item('Have dealers in more states than any rival', 'strat', 'fin', 'A wider net of dealers strengthens the market position.'),
    item('Reach lower unit costs than all competitors', 'strat', 'fin', 'It is about an advantage over rivals.'),
    item('Become the name that surgeons trust most', 'strat', 'fin', 'A name with key buyers is a market position.'),
    item('Offer the widest choice of spare parts', 'strat', 'fin', 'It sets the firm apart from its rivals.'),
  ],
});

export const TRADE: Scene[] = [
  scene('Profit of Udaan Cycles has risen by 20% this year. In the same year it stopped training, cut repair service and lost a fifth of its share of the market. How should the board read the year?',
    'Money looks good, but the market position is weaker', 'The profit was bought by saving on the future. The strategic signs warn that it may not last.',
    ['A full success, as profit is the only aim that counts', 'Looked at the financial result only.', 'The lost share of the market will show in the profit of later years.'],
    ['A full failure, as the share of the market is all', 'Looked at the strategic result only.', 'Profit counts too. The board needs both views.'],
    ['Nothing can be said before next year’s accounts', 'Waited for the accounts.', 'The strategic signs can be read today. This is their use.']),
  scene('A start-up doubles its customers each year, but its cash will be gone in two months. Its founder says: “Market share is all that matters.” What is overlooked?',
    'Without cash there is no firm to grow', 'Adequate profit and financial strength are needed for survival.',
    ['Market share never matters to a young firm', 'Went to the other extreme.', 'It matters, but the firm must survive to enjoy it.'],
    ['Doubling the customers is a financial aim', 'Mixed up the two kinds.', 'The number of customers shows the market position.'],
    ['The customers should be doubled twice a year', 'Asked for still more growth.', 'More growth would use up the cash even sooner.']),
  scene('A chocolate maker could raise this year’s profit by ₹ 2 crore if it used cheaper cocoa. Tests show that loyal buyers would notice. Its aim is to be the best-loved brand of the country. What speaks against the step?',
    'It gains money now and weakens the position for years', 'A strategic objective protects future results. A short-term gain should not destroy it.',
    ['Nothing, as a profit in hand is worth more than a name', 'Counted only the money of this year.', 'The brand brings profit in every coming year.'],
    ['It breaks the law, as recipes may never be changed', 'Made up a rule.', 'There is no such law. The question is one of strategy.'],
    ['It would raise cost, as cheaper cocoa needs more work', 'Overlooked a fact of the scene.', 'The scene says that profit would rise.']),
  scene('Why can a stronger market position be called an early sign of financial results?',
    'A firm that gains on rivals often earns more', 'Position comes first. Money follows with some delay.',
    ['The accounts show the market share as an asset', 'Looked for it in the accounts.', 'Market share does not stand in the balance sheet.'],
    ['Financial results of last year depend on it', 'Turned time around.', 'Last year is over. The position points to the years to come.'],
    ['Both are measured in rupees and can be added', 'Took both for money.', 'A market share is a percentage and cannot be added to profit.']),
  scene('Two firms each earned ₹ 5 crore. Firm P is losing customers to rivals. Firm Q has won three new regions and has two new products ready. A lender who thinks ten years ahead compares them. What will the lender see in Q?',
    'Prospects that the profit does not show', 'The accounts look back. Strategic results show where a firm is heading.',
    ['No difference, as both have the same profit', 'Trusted in one figure.', 'The same profit can rest on a growing or on a shrinking base.'],
    ['Worse prospects, as new regions cost money', 'Saw only the cost.', 'They cost money at first and bring sales in later years.'],
    ['A smaller risk, but only for the present year', 'Got the time wrong.', 'The strength of Q lies in the years to come.']),
  scene('The head of a bus maker sets three aims: margin of 10%, return of 14%, dividend of ₹ 6. A director says: “These tell us what we want to earn, but not how we shall win.” Which aim should be added?',
    'To lead in electric buses by 2030', 'It is a strategic objective: it names a stronger place in the market.',
    ['To raise earnings per share by 9% a year', 'Added one more financial aim.', 'It says again what the firm wants to earn.'],
    ['To pay the dividend in two parts each year', 'Added a detail of payment.', 'It does nothing for the market position.'],
    ['To close the accounts ten days earlier', 'Added a task of the office.', 'It is useful, but it says nothing about winning.']),
  scene('A mill has the strongest brand of its trade, and the bank threatens to call in its loans because interest is not covered. Which objective should come first for the next months?',
    'Restore cash and interest cover, but spare the brand', 'Survival comes first. The way chosen should spare what brings later profit.',
    ['Raise the fame of the brand, whatever the bank may say', 'Overlooked survival.', 'A famous brand does not help if the mill has to close.'],
    ['Sell the brand at once, as only cash counts from now on', 'Gave up the future.', 'The brand is the source of later profit. Other ways come first.'],
    ['Set no objective, as the bank will decide in any case', 'Gave up the lead.', 'The mill can still act, for example by selling stock or spare land.']),
  scene('Managers of a hospital chain are paid for this quarter’s profit only. They put off repairs and hire nobody. Which addition to their aims would best correct this?',
    'Aims on trust, care and training', 'Such aims bring the future into view and balance the pull of quick profit.',
    ['A higher profit aim for the same quarter', 'Strengthened the pull.', 'It would make them put off even more.'],
    ['A second bonus for profit in the next month', 'Made the time still shorter.', 'A month is an even shorter view than a quarter.'],
    ['A rule that profit must not be mentioned', 'Dropped the financial side.', 'Profit is needed. It only must not stand alone.']),
  scene('“Being first with a new medicine” and “cash flow of ₹ 30 crore from operations”: how are these two aims of one firm related?',
    'The first supports the second in later years', 'A lead over rivals brings sales, and sales bring cash.',
    ['They exclude each other, so one must be given up', 'Saw only a conflict.', 'They can pull apart for a time, but they need each other.'],
    ['They say the same in two different ways', 'Overlooked the difference.', 'One is about rivals and time, the other about money.'],
    ['The second is strategic and the first financial', 'Exchanged the two kinds.', 'Being first is about position. Cash flow is about money.']),
  scene('A seed firm must choose. Plan A brings ₹ 3 crore more profit this year. Plan B brings nothing this year, but a lead in drought-proof seed that rivals need five years to match. The firm is financially sound. What does the idea of balance suggest?',
    'To weigh the lead of B against the quick gain of A', 'As the firm is sound, it can afford to look at more than one year.',
    ['To take A, as a gain today always beats one tomorrow', 'Looked at one year only.', 'Five years of a lead may be worth far more than ₹ 3 crore.'],
    ['To take B, as profit of the present year never counts', 'Dropped the financial side.', 'It counts. But here it has to be held against the lead.'],
    ['To take neither, as the two aims cannot be compared', 'Avoided the choice.', 'Doing nothing is a choice as well, and probably the worst.']),
  scene('Which pair of aims gives the most balanced view of a chain of pharmacies?',
    'Return of 13%, and being the most trusted in town', 'One aim is financial and one is strategic.',
    ['Return of 13%, and a net margin of 5%', 'Chose two financial aims.', 'Both are read from the accounts.'],
    ['Most trusted in town, and widest choice of goods', 'Chose two strategic aims.', 'Neither tells whether the chain earns enough.'],
    ['Net margin of 5%, and cash for three months', 'Chose two financial aims.', 'Both are about money.']),
  scene('A board receives the accounts eight weeks after the end of the quarter. It learns only then that sales have collapsed. Which kind of figure would have warned it earlier?',
    'Figures on lost buyers and late deliveries', 'They move before the sales do, and can be counted each week.',
    ['Figures on the profit of the same quarter', 'Chose a late figure.', 'Profit is known at the same time as sales, or later.'],
    ['Figures on the dividend of the past year', 'Looked back.', 'The past dividend does not warn of anything.'],
    ['Figures on the book value of the buildings', 'Chose a figure without a link.', 'It hardly moves and has no bearing on sales.']),
];
const trade = sceneTemplate({ id: 'S04.money-now-or-strength-later', conceptId: 'c1', difficulty: 'complex', scenes: TRADE, hints: ['Look at both sides: results in money, and the place in the market.'] });

// ---------------------------------------------------------------- c2

export const BALANCE: Fact[] = [
  fact('The balanced scorecard was developed by Robert Kaplan and David Norton.', 'The balanced scorecard was developed by Kurt Lewin and Peter Drucker.', 'The two presented it in 1992 as a view beyond the accounts. Lewin is known for a model of change, and Drucker for management by objectives.'),
  fact('The scorecard was made to counter too much weight on short-term money results.', 'The scorecard was made to give more weight to short-term money results.', 'It adds views of buyers, inner work and learning.'),
  fact('The scorecard joins financial and strategic objectives in one view.', 'The scorecard drops financial objectives and keeps strategic ones.', 'It balances both. Neither is left out.'),
  fact('The scorecard works from the top down: from strategic intent to daily targets.', 'The scorecard works from daily targets up to the strategic intent.', 'The direction comes first, and the targets are derived from it.'),
  fact('With a scorecard, employees can see how their work is linked with the aims of the firm.', 'With a scorecard, the aims of the firm are kept from employees.', 'The link between a job and the aims is one of its main uses.'),
  fact('The scorecard began as a way to measure and grew into a tool of strategic planning.', 'The scorecard began as a tool of strategic planning and shrank to a list of accounts.', 'At first it was about measures. Its use for strategy came later.'),
  fact('Measures on a scorecard should follow from the strategy of the firm.', 'Measures on a scorecard should be copied from the leading firm of the trade.', 'What the leader watches fits the strategy of the leader and not that of others.'),
  fact('“Balance” also means a balance between early signs and final results.', '“Balance” means that each measure must reach the same number of points.', 'The balance is between kinds of measures and not between scores.'),
  fact('Accounts look back, while other measures can point to what is coming.', 'Accounts look ahead, while other measures can only look back.', 'Profit shows the outcome of past decisions. Lost customers point to later losses.'),
  fact('A scorecard is useful for a body that does not work for profit.', 'A scorecard is of no use for a body that does not work for profit.', 'A school or a clinic has a mission, users, inner work and learning too.'),
  fact('A scorecard should be discussed and adjusted when the strategy changes.', 'A scorecard should stay the same when the strategy changes.', 'New aims need new measures.'),
  fact('A few well-chosen measures in each perspective are better than a long list.', 'A long list of measures in each perspective is better than a few.', 'Attention is limited. A long list hides what matters.'),
];
const balance = factTemplate({ id: 'S04.true-of-the-balanced-view', conceptId: 'c2', difficulty: 'easy', about: 'the balanced scorecard and its purpose', facts: BALANCE, hints: ['What is being balanced, and where does the work begin?'] });
const balanceTf = tfTemplate({ id: 'S04.tf-balanced-view', conceptId: 'c2', difficulty: 'medium', facts: BALANCE, hints: ['Think of the purpose: a view that is more complete than the accounts.'] });
const balanceStatements = statementsTemplate({ id: 'S04.statements-on-the-balanced-view', conceptId: 'c2', difficulty: 'complex', about: 'the balanced scorecard and its purpose', facts: BALANCE, hints: ['Ask for each: does it make the view more complete?'] });

// ---------------------------------------------------------------- c3

export type View = 'fin' | 'cus' | 'pro' | 'learn';
export const VIEWS: Record<View, string> = { fin: 'Financial', cus: 'Customer', pro: 'Internal process', learn: 'Learning and growth' };
/** Objectives (not measures) by perspective; each is clear without its context. */
export const AIMS: Record<View, readonly string[]> = {
  fin: ['Earn more on the capital used', 'Raise the yearly profit', 'Make sales grow by a tenth', 'Bring in cash more quickly', 'Lower the cost of borrowed funds'],
  cus: ['Win back buyers who have left', 'Be the first choice of young families', 'Have fewer buyers who complain', 'Keep the promises made to buyers', 'Gain a larger share of the market'],
  pro: ['Cut waste at the machines', 'Shorten the way from order to dispatch', 'Get each piece right the first time', 'Set up the machines in less time', 'Have fewer breakdowns in the works'],
  learn: ['Teach each worker a second skill', 'Keep able people in the firm', 'Give staff better information systems', 'Let staff try out ideas of their own', 'Train the next heads of department'],
};
const viewItems = (Object.keys(AIMS) as View[]).flatMap((v) => AIMS[v].map((t) => item(t, v, v === 'fin' ? 'cus' : v === 'cus' ? 'pro' : v === 'pro' ? 'learn' : 'pro', `It belongs to the perspective “${VIEWS[v].toLowerCase()}”.`)));
const views = pickTemplate<View>({
  id: 'S04.objective-for-a-perspective',
  conceptId: 'c3',
  difficulty: 'easy',
  cats: {
    fin: { label: 'Financial', means: 'It answers how the firm should look to its owners.', chosen: 'Took an objective of the financial perspective.' },
    cus: { label: 'Customer', means: 'It answers how the firm should look to its customers.', chosen: 'Took an objective of the customer perspective.' },
    pro: { label: 'Internal process', means: 'It answers in which work the firm must excel.', chosen: 'Took an objective of the process perspective.' },
    learn: { label: 'Learning and growth', means: 'It answers how the firm keeps its power to change and improve.', chosen: 'Took an objective of the learning perspective.' },
  },
  asks: {
    fin: 'Which of these objectives answers the question of the **financial** perspective: “How should we look to our owners?”',
    cus: 'Which of these objectives answers the question of the **customer** perspective: “How should we look to our customers?”',
    pro: 'Which of these objectives answers the question of the **internal process** perspective: “At which work must we excel?”',
    learn: 'Which of these objectives answers the question of the **learning and growth** perspective: “How shall we keep our power to change and improve?”',
  },
  hints: ['Owners, customers, the work itself, or people and their skills: who or what is the objective about?'],
  items: viewItems,
});

const viewOf = (aim: string): View | undefined => (Object.keys(AIMS) as View[]).find((v) => AIMS[v].includes(aim));
/** Six objectives that cover three of the four perspectives. */
const leftOut = computedTextTemplate({
  id: 'S04.perspective-left-out',
  conceptId: 'c3',
  difficulty: 'medium',
  build(rng) {
    const [out, ...kept] = rng.shuffle(Object.keys(AIMS) as View[]) as [View, View, View, View];
    const shown = kept.flatMap((v) => rng.shuffle(AIMS[v]).slice(0, 2));
    return {
      text: `${pickFirm(rng)} calls the following list its balanced scorecard. One of the four perspectives has been left out. Which one?`,
      tables: [table(['Objective'], rng.shuffle(shown).map((a) => [a]))],
      hints: ['Put each objective under owners, customers, work, or people and skills.'],
      working: kept.map((v) => ({ title: VIEWS[v], text: shown.filter((a) => viewOf(a) === v).join('; ') })),
      explanation: `No objective belongs to the perspective “${VIEWS[out].toLowerCase()}”.`,
      correct: VIEWS[out],
      errors: kept.map((v, i) => err(VIEWS[v], `Overlooked the objectives of the perspective “${VIEWS[v].toLowerCase()}”.`, `It is there: ${shown.filter((a) => viewOf(a) === v).map((a) => `“${a}”`).join(' and ')}.`, i === 0 ? true : undefined)),
    };
  },
  check(q: McqQuestion) {
    const seen = new Set((q.prompt.tables?.[0]?.rows ?? []).map((r) => viewOf(r[0] ?? '')));
    const missing = (Object.keys(VIEWS) as View[]).filter((v) => !seen.has(v));
    return missing.length === 1 ? VIEWS[missing[0] as View] : '';
  },
});

// ---------------------------------------------------------------- c4

type Step = 'intent' | 'design' | 'map' | 'metric';
const steps = classifyTemplate<Step>({
  id: 'S04.which-step-of-building',
  conceptId: 'c4',
  difficulty: 'easy',
  cats: {
    intent: { label: 'Settle vision, mission and intent', means: 'The first step makes clear what the firm wants to be and why it exists.' },
    design: { label: 'Choose strategies and what to watch', means: 'The second step settles the strategies and what is to be watched in each perspective.' },
    map: { label: 'Map the strategy as linked activities', means: 'The third step derives activities from the strategies and links them by cause and effect.' },
    metric: { label: 'Fix exact figures for performance', means: 'The last step sets the metrics and levels by which performance is read.' },
  },
  ask: 'A scorecard is built in four steps. To which step does this belong?',
  hints: ['Who are we, what shall we watch, what leads to what, or how much by when?'],
  items: [
    item('The board of a clinic group asks: “What do we want to be in ten years?”', 'intent', 'design', 'It is about vision, the starting point.'),
    item('Before anyone speaks of measures, a co-operative writes down why it exists.', 'intent', 'map', 'The mission comes first.'),
    item('The founders of a publisher agree that they want to bring science to villages.', 'intent', 'design', 'They state their strategic intent.'),
    item('A trust renews its mission, from which everything else on the card will be derived.', 'intent', 'metric', 'The mission is the root of the scorecard.'),
    item('A hotel decides to win by personal service, and names what it will watch for owners, guests, work and staff.', 'design', 'metric', 'Strategy and areas of measurement are chosen for the four perspectives.'),
    item('A bank picks loyalty, speed, skill and return as the four things that matter for its strategy.', 'design', 'map', 'It chooses what to watch in each perspective.'),
    item('The team settles what to watch in each perspective. How it will be counted is left for a later step.', 'design', 'metric', 'The design of the card is being settled.'),
    item('A courier settles its strategy of “never late” and what this means under each of the four headings.', 'design', 'intent', 'The strategy is laid out over the four perspectives.'),
    item('On a large sheet, the team draws arrows from “train fitters” to “fewer faults” to “loyal buyers”.', 'map', 'design', 'Activities are linked by cause and effect.'),
    item('A dairy lists the activities that follow from its strategy and connects those that support one another.', 'map', 'metric', 'Mapping derives and links activities.'),
    item('The team asks of each box: “Which box above does this one help?”', 'map', 'metric', 'That is the question of a strategy map.'),
    item('A school finds a box without any arrow and strikes it out.', 'map', 'design', 'The map shows that this activity supports nothing.'),
    item('“Punctual” is now defined: within 10 minutes of the promised time, in 96 of 100 cases.', 'metric', 'design', 'An exact metric and a level are fixed.'),
    item('A mill settles how waste is weighed, how often, and that it must fall to 3% by March.', 'metric', 'map', 'The way of measuring and the target are set.'),
    item('For each objective on the finished map, the controller lays down a formula and a target.', 'metric', 'design', 'Quantitative measures come at the end.'),
  ],
});

export const balanceTemplates: Template[] = atTwoMarks([kinds, trade, balance, balanceTf, balanceStatements, views, leftOut, steps]);
