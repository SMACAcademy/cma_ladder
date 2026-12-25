/**
 * V37 Efficient market hypothesis: the topic pack. What efficiency means, random walk and fair game, the three forms,
 * tests on past prices, event studies, findings against it, and what follows for investors, firms and analysts.
 */
import { abnormal, expectedRuns, priceAfterNews, runsDeviation } from '@/engine/investment/efficiency';
import { cardMaker, handWritten, hwIds, lessonChecks, type WrittenQuestion } from '../C/costing.helpers';
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock, Question } from '../types';
import { answersToNews } from './V37.drawing';

const T = 'V37';
const twoMarks = (q: Question): Question => ({ ...q, marks: 2 });

const concepts: Concept[] = [
  { id: 'c1', title: 'What an efficient market is', oneLiner: 'Prices take in information quickly and lean to no side that is known beforehand.', links: ['c2', 'c3'] },
  { id: 'c2', title: 'Random walk and fair game', oneLiner: 'Only news moves prices, and news comes as a surprise.', links: ['c1', 'c4'] },
  { id: 'c3', title: 'Weak, semi-strong and strong form', oneLiner: 'Past prices; all public information; all information, secret facts included.', links: ['c1', 'c6'] },
  { id: 'c4', title: 'Tests on past prices', oneLiner: 'Runs, serial correlation and filter rules ask whether old prices foretell new ones.', links: ['c2', 'c3'] },
  { id: 'c5', title: 'Event studies', oneLiner: 'Actual return less the return to be expected, added up over the days around the news.', links: ['c3', 'c6'] },
  { id: 'c6', title: 'Findings for and against', oneLiner: 'Odd patterns exist. But each test also tests the model of expected returns.', links: ['c5', 'c7'] },
  { id: 'c7', title: 'What follows from it', oneLiner: 'Spread, keep costs low, and do not expect the market to be fooled by looks.', links: ['c6', 'c1'] },
];

// ---------------------------------------------------------------- the worked figures

export const HOPE = { price: 240, worth: 45, chance: 60 } as const;
export const AFTER = { yes: priceAfterNews(HOPE.price, HOPE.worth, HOPE.chance, true), no: priceAfterNews(HOPE.price, HOPE.worth, HOPE.chance, false) };
export const LINE = { a: 0.1, b: 1.2 } as const;
export const DAYS = { market: [0.5, -1, 1, 0.5, -0.5], share: [0.9, -0.2, 5.4, 1, -0.7] } as const;
export const GAPS = DAYS.share.map((r, i) => abnormal(r, LINE.a, LINE.b, DAYS.market[i] as number));
export const RUNS = { up: 55, down: 45, seen: 47 } as const;
export const CHANCE = { expected: expectedRuns(RUNS.up, RUNS.down), deviation: runsDeviation(RUNS.up, RUNS.down) };

const checks: WrittenQuestion[] = [
  {
    conceptId: 'c3',
    difficulty: 'easy',
    text: 'A fund manager beats the market steadily by reading published accounts with great care. Costs and risk are allowed for. Which form of efficiency can still hold in this market?',
    hints: ['Which information does the manager use?'],
    working: 'Published accounts are public. So the semi-strong form fails, and with it the strong form. Nothing is said about past prices.',
    explanation: 'The weak form only. It says that past prices are used up, and the manager did not need them.',
    choices: [
      ['The semi-strong form', 'Took “public” for the wrong side of the line.', 'This form says that public facts bring no steady extra gain.', 'key'],
      'The weak form only',
      ['The strong form', 'Let the largest claim stand while a smaller one falls.', 'The strong form includes all public facts.'],
      ['None of the three', 'Let one form pull down a weaker one.', 'The gain did not come from past prices.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'A study follows shares after surprisingly good profits. The cumulative average abnormal return is +3 points on Day 0, +4 points on Day 10 and +5 points on Day 40. What does this suggest?',
    hints: ['What should the line do after Day 0?'],
    working: 'After Day 0 the line should be flat. Here it climbs by 2 more points while everybody knows the news.',
    explanation: 'Prices were slow. A buyer on Day 1 would have gained 2 points more than the risk called for, before costs.',
    choices: [
      ['An efficient market, as the price moved on the day of the news', 'Looked at Day 0 only.', 'The moves after it are the test.', 'key'],
      ['A leak, as the price moved before the news', 'Read the days the wrong way round.', 'No day before Day 0 is given.'],
      'A slow market, as the drift goes on after the news is public',
      ['Nothing, as such returns say nothing about information', 'Threw the tool away.', 'The abnormal return is measured just for this purpose.'],
    ],
  },
];
const lessonQs = lessonChecks(T, checks).map(twoMarks);

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**The idea**',
      'Thousands of traders look for shares that are too cheap or too dear. As soon as one is found, they buy or sell it, and the bargain is gone. In an **efficient market**, prices therefore take in information **quickly**, and their errors lean to **no side that anyone knows beforehand**. The price need not be right. It must only be no easy target.',
      '',
      '**When would it hold for sure?** If information were free for all, dealing cost nothing, and all read the news in the same way. No market is like that. It is enough that many careful traders compete, that costs are low and that shares can be sold fast.',
      '',
      '**Random walk.** If all that is known is in the price, only **news** moves it, and news is a surprise. So the changes look like chance. A random walk has independent steps. It may still have a drift, as investors require a return.',
      '**Fair game.** This asks for less: on average, nobody gets more than the return that the risk calls for. The spread of returns may change from week to week.',
      '',
      '**Only the surprise counts.** A share stands at ₹ 240. A new licence would add ₹ 45 to its value, and investors give it a chance of 60%. So 60% × 45 = ₹ 27 are in the price. If the licence is granted, the price jumps by ₹ 18 to **₹ 258**. If not, it drops by ₹ 27 to **₹ 213**.',
    ].join('\n'),
  },
  { type: 'diagram', svg: answersToNews, alt: 'Price of a share before and after good news on Day 0. In an efficient market it jumps at once from ₹ 240 to ₹ 258 and stays there. In a slow market it climbs to ₹ 258 over many days. In a market that goes too far, it jumps higher and comes back to ₹ 258 later.' },
  {
    type: 'table',
    table: {
      caption: 'Three forms, from the smallest claim to the largest',
      head: ['Form', 'The price holds', 'Brings no steady extra gain'],
      rows: [
        ['Weak', 'All past prices and volumes', 'Charts and trading rules'],
        ['Semi-strong', 'All public information, past prices included', 'Also: study of accounts, news and ratios'],
        ['Strong', 'All information, public or not', 'Also: secret facts of insiders'],
      ],
    },
  },
  { type: 'check', question: lessonQs[0] as Question },
  {
    type: 'steps',
    title: 'Tests of the weak form: do old prices foretell new ones?',
    steps: [
      { title: 'Runs test', md: 'A **run** is an unbroken series of rises, or of falls. Say 100 days have 55 rises and 45 falls. Chance gives 2 × 55 × 45 ÷ 100 + 1 = **50.5** runs, with a standard deviation of 4.9. Seen are 47. z = (47 − 50.5) ÷ 4.9 = **−0.71**. This lies within ±1.96, so chance explains it. Too **few** runs would mean that moves go on, too **many** that they turn round.' },
      { title: 'Serial correlation', md: 'The correlation of each return with an earlier one of the same share. With n days, figures within ±2 ÷ √n count as chance. For 900 days that is ±0.067, so 0.04 proves nothing.' },
      { title: 'Filter rule', md: 'Buy when the price has climbed by, say, 5% from its last low. Sell when it has dropped by 5% from its last high. The rule must beat **holding the share**, after costs and at equal risk.' },
      { title: 'What has been found', md: 'Day by day, the links are small. Small filters gain a little before costs and lose after them. Over some months, winners have gone on winning on average, as you know from “Technical analysis”.' },
    ],
  },
  {
    type: 'example',
    title: 'Worked example: an event study',
    md: [
      'It tests the semi-strong form: how fast does public news get into the price? In quiet times a share follows the **market model**: return = 0.1 + 1.2 × market. On Day 0 the company announces a large order.',
      '',
      '**1. Expected return** of Day 0: 0.1 + 1.2 × 1 = 1.3%.',
      '**2. Abnormal return** = actual − expected = 5.4 − 1.3 = **+4.1 points**.',
      '**3. Cumulative abnormal return** = all days added up = **+5.3 points**.',
      '**4. Reading it.** Most of the gain came on Day 0. After it, the two days add up to +0.1, so there is no drift: the price was quick. The +0.9 on the day before may be chance or a leak.',
      '**5. Many companies.** One share proves little. A study takes many companies, sets the day of each announcement to Day 0 and averages. The average is compared with its standard error, that is the standard deviation ÷ √(number of companies). More than about 2 standard errors is hard to explain by chance.',
    ].join('\n'),
    table: {
      caption: 'Returns around the news, in percent',
      head: ['Day', 'Share', 'Market', 'Expected', 'Abnormal', 'Added up'],
      rows: [
        ['−2', '0.9', '0.5', '0.7', '+0.2', '+0.2'],
        ['−1', '−0.2', '−1.0', '−1.1', '+0.9', '+1.1'],
        ['**0**', '**5.4**', '**1.0**', '**1.3**', '**+4.1**', '**+5.2**'],
        ['+1', '1.0', '0.5', '0.7', '+0.3', '+5.5'],
        ['+2', '−0.7', '−0.5', '−0.5', '−0.2', '+5.3'],
      ],
    },
  },
  { type: 'check', question: lessonQs[1] as Question },
  {
    type: 'text',
    md: [
      '**Findings that do not fit well**',
      '- **Drift after profit news:** prices went on moving in the same direction for weeks.',
      '- **Size, value and low price–earnings ratio:** small companies, and shares that are cheap beside book value or earnings, gave more than beta explains.',
      '- **January effect:** small companies did unusually well in January.',
      '- **Insiders** gain from what they know. So the strong form does not hold in full, and this is why the law bars such trades.',
      'Many of these patterns shrank once they were known. And most share funds lag behind their index after costs, which fits an efficient market.',
      '',
      '**What follows from it**',
      '- **Investors:** spread widely, choose the level of market risk, keep costs low. An index fund does this. Portfolio work remains: risk, tax and need for cash differ from person to person.',
      '- **Firms:** a change of accounts without a change in cash fools nobody. Waiting for “a better price” is no plan. A premium in a takeover has to be earned by real savings. News should be given early and clearly.',
      '- **Analysts:** the best chance is where few others look, such as small companies. Research must bring more than it costs.',
    ].join('\n'),
  },
  {
    type: 'why',
    md: [
      '**Why can nobody settle the question for good?**',
      'To call a return “abnormal”, you need a model of the normal one. If small companies earn more than their beta calls for, either the market priced them wrongly, or beta misses a risk. The test looks at both together. This is called the **joint hypothesis**.',
      'There is a second knot. If prices held every fact at every moment, nobody would be paid for finding facts, and nobody would look. So a market can only be **nearly** efficient: just so far that the search brings back its cost.',
      'The useful question is therefore not “efficient or not?” but “how far, for which information, and after which costs?”.',
    ].join('\n'),
  },
];

const card = cardMaker(T);
const cards = [
  card('c1', 'Efficient market', 'Prices take in the available information quickly, and their errors lean to no side known beforehand.', 'A surprising order: the price jumps within minutes and shows no drift.', '“Every price is exactly right.”'),
  card('c1', 'Three conditions that would be enough for efficiency', 'Free information for all, no costs of dealing, and the same reading of news by all.', 'Real markets miss all three and can still come close.', 'Calling them necessary.'),
  card('c1', 'Good news had a chance of 60% and is worth ₹ 45 a share. By how much does the price rise if it comes?', 'By the surprise only: 40% × ₹ 45 = ₹ 18.', '₹ 240 becomes ₹ 258.', 'Adding the full ₹ 45.'),
  card('c2', 'Random walk', 'Changes of a price are independent of one another. A drift from the required return is allowed.', 'After five rises, a sixth is no more and no less likely.', '“The price must come back to its average.”'),
  card('c2', 'Fair game', 'The expected return equals the return required for the risk. Nobody gets more on average.', 'Price ₹ 500, required 12%, no dividend: forecast ₹ 560.', 'Letting the last rise go on.'),
  card('c2', 'Why do prices look like chance in an efficient market?', 'Known facts are in the price. Only news moves it, and news cannot be foreseen.', 'Tomorrow’s price change comes from tomorrow’s news.', 'Reading chance as a lack of reason.'),
  card('c3', 'Weak form', 'Prices hold all information from past prices and volumes. Charts bring no steady extra gain.', 'Study of accounts may still pay.', 'Thinking that it also covers accounts.'),
  card('c3', 'Semi-strong form', 'Prices hold all public information. Neither charts nor published accounts bring a steady extra gain.', 'Secret facts may still pay, but using them is barred by law.', 'Leaving past prices out of public information.'),
  card('c3', 'Strong form', 'Prices hold all information, also what is not public. Even insiders gain nothing.', 'Gains of insiders speak against it.', 'Taking it for the usual case.'),
  card('c3', 'How do the three forms hang together?', 'The strong form includes the semi-strong one, which includes the weak one. If the weak form fails, all fail.', 'A chart rule that really pays refutes all three.', 'Turning the order round.'),
  card('c4', 'Runs expected by chance', '2 × rises × falls ÷ (rises + falls) + 1.', '55 rises, 45 falls: 50.5.', 'Forgetting the + 1.'),
  card('c4', 'Too few runs, or too many: what do they mean?', 'Too few: moves tend to go on. Too many: moves tend to turn round.', 'z = −2.8: long runs, signs of trends.', 'Reading few runs as many turns.'),
  card('c4', 'Serial correlation of returns', 'Link between a return and earlier returns of the same share. Within ±2 ÷ √n it counts as chance.', 'n = 900: ±0.067.', 'Taking any figure above nil for a pattern.'),
  card('c4', 'Filter rule', 'Buy after a set rise from the last low, sell after a set fall from the last high.', 'Filter 5%, low ₹ 200: buy at ₹ 210 or more.', 'Showing the gain without costs and without the yardstick of holding.'),
  card('c5', 'Abnormal return by the market model', 'Actual return − (fixed part + slope × market return).', '5.4 − (0.1 + 1.2 × 1) = +4.1 points.', 'Taking only the market return off.'),
  card('c5', 'Cumulative abnormal return', 'Abnormal returns added up over the days around an event.', '0.2 + 0.9 + 4.1 + 0.3 − 0.2 = 5.3.', 'Stopping at Day 0 and missing a drift.'),
  card('c5', 'How to read the days before and after Day 0', 'Rise before: a leak or good guesses. Jump on Day 0: a quick price. Drift after: a slow price.', 'Half the gain before a takeover offer: insiders are likely.', 'Calling a jump on Day 0 a fault.'),
  card('c5', 'Is an average abnormal return more than chance?', 'Average ÷ (standard deviation ÷ √number of companies). Beyond about 2 it is hard to put down to chance.', '0.9 ÷ (3 ÷ √25) = 1.5: may be chance.', 'Dividing by the standard deviation itself.'),
  card('c6', 'Anomaly', 'A pattern in returns that the accepted model does not explain.', 'Size, value, January, drift after profit news.', 'Taking each one for a sure gain.'),
  card('c6', 'Joint hypothesis', 'Each test looks at the market and at the model of expected returns together.', 'An extra return may be a wrong price or a risk that beta misses.', '“An abnormal return proves that the market is wrong.”'),
  card('c6', 'Why do fund results fit an efficient market?', 'Before costs the average fund earns about the return of its risk. After costs it lags behind.', 'Index 12%, costs 1.5%: about 10.5% is left.', 'Pointing to one star manager.'),
  card('c7', 'Investor in a semi-strong market', 'Spread widely, choose the risk, keep costs and tax low, trade seldom.', 'An index fund with some treasury bills.', '“If prices are fair, one share is as good as many.”'),
  card('c7', 'Firm in a semi-strong market', 'Changes in the books alone do not lift the price. Better projects and clear news do.', 'A new depreciation method in the published accounts: no change in cash, no change in price.', 'Timing an issue by the old price.'),
  card('c7', 'Why does an efficient market still need analysts?', 'Their search puts news into prices. Without it, prices would get worse and search would pay again.', 'Few analysts follow small firms, so errors last longer there.', 'Taking efficiency for a law of nature.'),
];

const written: WrittenQuestion[] = [
  {
    conceptId: 'c2',
    difficulty: 'easy',
    text: 'A share has risen on nine days in a row. A friend says: “In a random walk, a fall is now overdue.” What is right?',
    hints: ['Does a coin remember its last nine tosses?'],
    working: 'In a random walk, the steps are independent. The chance of a rise tomorrow is what it was before the nine rises.',
    explanation: 'Nothing is overdue. The price has no memory in a random walk.',
    choices: [
      ['The friend, as chance evens out in the end', 'Let chance make up for the past.', 'It evens out by large numbers, and not by a correction.', 'key'],
      ['A rise is more likely, as the share has shown its strength', 'Let the run go on.', 'That would be a pattern in the changes.'],
      'Neither: the chances for tomorrow are what they always were',
      ['The nine rises prove that this is no random walk', 'Took one run for a proof.', 'In years of trading, such runs come up by chance.'],
    ],
  },
  {
    conceptId: 'c4',
    difficulty: 'medium',
    text: 'For 400 days, the serial correlation of a share from one day to the next is +0.08. By the usual rule of thumb, is this more than chance?',
    conventions: ['Rule of thumb: figures within ±2 ÷ √(number of days) count as chance.'],
    hints: ['√400 = 20.'],
    working: '2 ÷ 20 = 0.10. The figure of 0.08 lies within ±0.10.',
    explanation: 'No. A figure of this size comes up by chance too often.',
    choices: [
      'No, as it lies within ±0.10',
      ['Yes, as it lies above nil', 'Took any figure above nil for a pattern.', 'Chance hardly ever gives exactly nil.', 'key'],
      ['Yes, as it lies beyond ±0.005', 'Divided by the number of days.', 'The root of 400 is 20.'],
      ['No, as only figures above 0.50 count', 'Used a limit for a strong link.', 'With many days, small figures can be more than chance.'],
    ],
  },
  {
    conceptId: 'c5',
    difficulty: 'medium',
    text: 'On the day of its results, a share fell by 1% while the market fell by 4%. The share has a beta of 1.25 and no fixed part in its market model. How did investors take the results?',
    hints: ['What fall was to be expected from the market alone?'],
    working: 'Expected: 1.25 × −4% = −5%. Abnormal: −1 − (−5) = +4 points.',
    explanation: 'As good news. Without it, the share would have fallen by about 5%.',
    choices: [
      ['As bad news, as the price fell by 1%', 'Left out the market.', 'The market pulled the share down by 5 points.', 'key'],
      'As good news worth about 4 points',
      ['As good news worth about 3 points', 'Took the return of the market off as it stands.', 'This share moves 1.25 times as far as the market.'],
      ['As no news, as share and market fell on the same day', 'Looked at the direction only.', 'The size of the two falls differs from what beta calls for.'],
    ],
  },
  {
    conceptId: 'c6',
    difficulty: 'complex',
    text: 'In a town, 2,048 people forecast each month whether the index will rise or fall. After ten months, two of them have been right every time, and a newspaper praises “their system”. What should one think?',
    conventions: ['Suppose that rise and fall are equally likely each month.'],
    hints: ['How many would be right ten times by guessing?'],
    working: 'Chance of ten right guesses: 1 ÷ 2¹⁰ = 1 ÷ 1,024. Expected number: 2,048 ÷ 1,024 = 2.',
    explanation: 'Two perfect records are just what guessing gives. The next ten months would be the real test.',
    choices: [
      ['Their system works, as ten hits in a row cannot be luck', 'Looked at the winners only.', 'One has to ask how many tried.', 'key'],
      ['The index is not a random walk, as it was foretold', 'Drew a rule from two of 2,048 people.', 'The other 2,046 did not foretell it.'],
      ['They must have had inside information', 'Looked for a secret behind chance.', 'Nothing here calls for one.'],
      'Nothing, as guessing alone would give about two such records',
    ],
  },
  {
    conceptId: 'c7',
    difficulty: 'complex',
    text: 'A listed company wants to split each share into five. The chairman says: “The price falls to a fifth, so small investors will rush in and the company will be worth 20% more.” The market is semi-strong efficient. What is the best comment?',
    hints: ['Does the split change cash or risk?'],
    working: 'Five times as many shares share the same business. Only easier trading, or a hint at good prospects, could add anything.',
    explanation: 'By itself, the split creates no value. A small rise is possible if trading gets easier or if investors read it as a sign of confidence.',
    choices: [
      ['It is right, as a lower price is a cheaper share', 'Took a low price for a bargain.', 'Each new share is a fifth of the old one.', 'key'],
      ['The company will be worth less, as five times the shares dilute it', 'Mixed up a split and an issue at a low price.', 'Each holder has five times as many shares, so nobody loses.'],
      'The split adds no cash, so nearly no change in total value is due',
      ['The price must stay as it is, as the business has not changed', 'Mixed up price and total value.', 'The price of one share falls to about a fifth.'],
    ],
  },
];
const handwritten = handWritten(T, written).map(twoMarks);

const ladder = [
  lessonLevel(T, 1, 'Lesson: can prices be beaten?'),
  cardsLevel(T, 2, 'Cards: forms, tests and findings'),
  questionLevel(T, 3, 'recognition', 'Meaning, forms and tests', 10, 0.8, { templateIds: ['V37.true-of-an-efficient-market', 'V37.match-the-term', 'V37.where-could-the-gain-come-from', 'V37.which-test-is-this'] }),
  questionLevel(T, 4, 'practice', 'News, forecasts and first figures', 10, 0.7, { templateIds: ['V37.how-does-the-price-answer', 'V37.best-forecast-after-a-rise', 'V37.abnormal-return-of-a-day', 'V37.count-the-runs'], handwrittenIds: hwIds(T, 1) }),
  questionLevel(T, 5, 'guided', 'Surprises, sums and serial correlation', 8, 0.7, { templateIds: ['V37.price-after-half-expected-news', 'V37.cumulative-abnormal-return', 'V37.serial-correlation-of-six-days'], handwrittenIds: hwIds(T, 2) }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Which form does it touch?', 10, 0.7, { templateIds: ['V37.against-which-form', 'V37.tf-three-forms', 'V37.three-statements-on-the-walk', 'V37.true-of-the-odd-findings'] }),
  questionLevel(T, 7, 'medium', 'Event studies', 8, 0.7, { templateIds: ['V37.cumulative-abnormal-return', 'V37.part-of-the-move-before-the-news', 'V37.price-after-half-expected-news'], handwrittenIds: hwIds(T, 3) }),
  questionLevel(T, 8, 'complex', 'Verdicts and decisions', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(T, 4, 5) }),
  questionLevel(T, 9, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq', 'tf'], difficulty: ['easy', 'medium', 'complex'] }),
  questionLevel(T, 10, 'challenge', 'Challenge: fifteen at exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 230 }),
];

const glossary = [
  { term: 'Efficient market', definition: 'A market whose prices take in the available information quickly, with errors that lean to no side known beforehand.' },
  { term: 'Random walk', definition: 'A path whose steps are independent of one another. For shares it may have a drift equal to the required return.' },
  { term: 'Fair game', definition: 'An investment whose expected return is just the return required for its risk.' },
  { term: 'Weak form', definition: 'The claim that prices hold all information from past prices and volumes.' },
  { term: 'Semi-strong form', definition: 'The claim that prices hold all public information.' },
  { term: 'Strong form', definition: 'The claim that prices hold all information, public or not.' },
  { term: 'Run', definition: 'An unbroken series of price rises, or of price falls.' },
  { term: 'Serial correlation (autocorrelation)', definition: 'The correlation of a return with earlier returns of the same security.' },
  { term: 'Filter rule', definition: 'A trading rule: buy after a set rise from the last low, sell after a set fall from the last high.' },
  { term: 'Market model', definition: 'The line that gives the usual return of a share for each return of the market: fixed part + slope × market return.' },
  { term: 'Abnormal return', definition: 'The actual return less the return to be expected for the day or period.' },
  { term: 'Cumulative abnormal return (CAR)', definition: 'The sum of abnormal returns over the days around an event. Averaged over many companies it is written CAAR.' },
  { term: 'Event study', definition: 'A study of abnormal returns around the day of some news, set to Day 0 for each company.' },
  { term: 'Anomaly', definition: 'A pattern in returns that the accepted model does not explain.' },
  { term: 'Joint hypothesis', definition: 'The point that a test of efficiency also tests the model of expected returns that it uses.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P14',
    unitId: 'P14-M11',
    unitTitle: 'Efficient market hypothesis',
    title: 'Efficient market hypothesis',
    summary: 'What an efficient market is, random walk and fair game, the weak, semi-strong and strong form, runs, serial correlation and filter rules, event studies with abnormal returns, findings against the idea, and what follows for investors, firms and analysts.',
    theory: true,
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
