/**
 * E04 word templates on what the law of diminishing marginal utility is used for and where it is said to
 * fail, and on what decides how much a household consumes. Each draws from a bank of scenes or statements.
 */
import { builders, type Label, type Scene, type SortItem, type StatementBank } from './E24.builders';

const { classify, pair, sort, twoStatements } = builders('E04');

// ---------------------------------------------------------------- c3: exceptions and uses of the law

export const EXCEPTION_ITEMS: SortItem[] = [
  { text: 'A collector hunting for rare coins', in: true, because: 'Each rare piece can please a collector more than the last, so rare collections are listed as an exception.' },
  { text: 'A person adding to an album of old stamps', in: true, because: 'The wish for the next stamp grows as the album fills, as with other rare collections.' },
  { text: 'A miser counting a growing pile of cash', in: true, because: 'A miser wants more money the more there is, so misers are listed as an exception.' },
  { text: 'A reader whose interest in poetry grows with every volume read', in: true, because: 'Reading is listed as an exception, since each volume can sharpen the wish for more.' },
  { text: 'A person whose hobby is painting, and who enjoys each new canvas more', in: true, because: 'Hobbies are listed as an exception: practice adds to the pleasure.' },
  { text: 'A family that wants more gold however much it holds', in: true, because: 'Money and gold are listed as an exception, since the wish to hold them is said not to weaken.' },
  { text: 'A runner drinking glass after glass of water', in: false, because: 'Thirst is met step by step, so each glass adds less: the law holds.' },
  { text: 'A child eating one banana after another', in: false, because: 'Hunger weakens with each banana, so the law holds.' },
  { text: 'A clerk taking a third cup of tea straight after the second', in: false, because: 'The third cup adds less than the second: the law holds.' },
  { text: 'A guest being served a fourth helping of rice', in: false, because: 'Appetite fades as it is met: the law holds.' },
  { text: 'A passenger buying a second copy of today’s newspaper', in: false, because: 'The second copy adds almost nothing: the law holds strongly.' },
  { text: 'A student adding a sixth identical pen to the pencil box', in: false, because: 'A sixth pen meets hardly any want: the law holds.' },
];
export const lawExceptionsTemplate = sort('exceptions-to-the-law', 'c3', 'medium', {
  ask: 'Which of these are usually listed as **exceptions** to the law of diminishing marginal utility?',
  items: EXCEPTION_ITEMS,
  hint: 'Look for cases where having more makes the person want still more.',
});

type Use = 'paradox' | 'tax' | 'share' | 'demand';
const USE: Record<Use, Label> = {
  paradox: { name: 'The paradox of value', why: 'The paradox of value is that a vital good can be cheap and a trinket dear, because price follows marginal and not total utility.' },
  tax: { name: 'Progressive taxation', why: 'Progressive taxation takes a larger share from larger incomes, because a rupee matters less to the rich.' },
  share: { name: 'Redistribution of wealth', why: 'Redistribution moves income to those for whom an extra rupee has a higher marginal utility.' },
  demand: { name: 'The downward slope of demand', why: 'Demand slopes down because a further unit is worth less to the buyer and is bought only at a lower price.' },
};
const u = (is: Use, near: Use, text: string, because: string): Scene<Use> => ({ text, is, near, because });
export const USE_SCENES: Scene<Use>[] = [
  u('paradox', 'demand', 'Water is vital and yet cheap, while pearls are of little use and yet dear.', 'Water is plentiful, so its marginal utility is low; pearls are scarce, so theirs is high. Price follows marginal utility.'),
  u('paradox', 'share', 'A litre of water costs far more in a desert camp than beside a river.', 'Where water is scarce its marginal utility, and so its price, is high.'),
  u('paradox', 'demand', 'Salt keeps us alive, but nobody pays much for one more packet of it.', 'Total utility is great, but the marginal utility of one more packet is small, and that is what sets the price.'),
  u('tax', 'share', 'Income tax takes a small part of a modest income and a much larger part of the top slice of a very high one.', 'The marginal utility of money falls as income rises, so a higher rate on high incomes is a fairer sacrifice.'),
  u('tax', 'paradox', 'A finance minister defends a rate of tax that climbs with income by saying that the last rupee means little to the very rich.', 'The argument rests on the falling marginal utility of money and supports a progressive tax.'),
  u('share', 'tax', 'A State gives cash to its poorest families, arguing that ₹ 1,000 adds more satisfaction there than in a rich home.', 'Money moved to those with a higher marginal utility of money raises total satisfaction.'),
  u('share', 'tax', 'Free school meals for poor children are paid for from general revenue, since a meal means most to those who have least.', 'The benefit is moved to those for whom its marginal utility is highest.'),
  u('demand', 'paradox', 'A shop sells a second shirt to the same buyer only by offering it at half price.', 'The second shirt has a lower marginal utility, so the buyer takes it only at a lower price.'),
  u('demand', 'share', 'Buyers of mangoes take more of them only when the price per dozen drops.', 'Extra units add less utility, so they are bought only if they cost less.'),
  u('demand', 'paradox', 'A household uses a third fan only after electricity becomes cheaper.', 'The third fan is worth less than the first two, so it is used only at a lower price.'),
];
export const lawUseTemplate = classify('use-of-the-law', 'c3', 'easy', {
  ask: 'Which idea, resting on the law of diminishing marginal utility, does this show?',
  labels: USE,
  scenes: USE_SCENES,
  hint: 'Is it about why a price is high or low, who should pay tax, who should receive, or how much buyers take?',
});
export const lawUsePairTemplate = pair('two-uses-of-the-law', 'c3', 'complex', {
  ask: 'Each case rests on the law of diminishing marginal utility. Name the idea it shows.',
  labels: USE,
  scenes: USE_SCENES,
  hint: 'Take each case alone. What is being explained or defended?',
});

export const LAW_FACTS: StatementBank = {
  trues: [
    ['Total utility can rise while marginal utility is falling', 'A smaller addition is still an addition.'],
    ['When marginal utility is zero, total utility is at its highest', 'Nothing more is being added and nothing is yet being taken away.'],
    ['A negative marginal utility means that total utility is falling', 'The last unit has taken satisfaction away.'],
    ['Marginal utility can rise over the first few units before it starts to fall', 'The first drops of water may only sharpen thirst; the law sets in after a point.'],
    ['Total utility is the sum of the marginal utilities of the units consumed', 'Adding up every unit’s addition gives the total.'],
    ['For the first unit, total utility and marginal utility are equal', 'With one unit there is nothing else to add.'],
  ],
  falses: [
    ['Total utility starts to fall as soon as marginal utility starts to fall', 'Read a falling addition as a falling total.', 'The total falls only when marginal utility is negative.'],
    ['When total utility is at its highest, marginal utility is also at its highest', 'Expected both to peak together.', 'At the peak of total utility, marginal utility is zero.'],
    ['The law of diminishing marginal utility holds even if each unit is of a different quality', 'Forgot that the units must be alike.', 'The units must be identical, or their utilities cannot be compared.'],
    ['Marginal utility is total utility divided by the number of units', 'Took the average for the marginal.', 'That quotient is average utility; marginal utility is the change in the total.'],
    ['The law of diminishing marginal utility assumes a long gap between one unit and the next', 'Reversed an assumption.', 'Units must follow one another; after a long gap the want returns in full.'],
    ['The law of diminishing marginal utility says that a consumer’s wants in general can all be satisfied', 'Moved from one want to all wants.', 'Only a single want can be satisfied; wants as a whole are unlimited.'],
  ],
};
export const lawTwoTemplate = twoStatements('law-two-statements', 'c2', 'complex', 'total and marginal utility', 'Keep the total and the addition to the total apart.', LAW_FACTS);

// ---------------------------------------------------------------- c10: what decides consumption

type Decides = 'present' | 'future' | 'wealth' | 'taste';
const DECIDES: Record<Decides, Label> = {
  present: { name: 'Present income', why: 'Present income is what the household is earning now.' },
  future: { name: 'Expected future income', why: 'Expected future income is what the household believes it will earn later.' },
  wealth: { name: 'Wealth', why: 'Wealth is the stock of assets the household already owns, apart from what it earns.' },
  taste: { name: 'Taste', why: 'A change of taste alters which goods are liked, with income and assets the same.' },
};
const d = (is: Decides, near: Decides, text: string, because: string): Scene<Decides> => ({ text, is, near, because });
export const DECIDES_SCENES: Scene<Decides>[] = [
  d('present', 'future', 'Overtime pay reaches Meena’s bank account this month, and the family eats out more.', 'The money has been earned now, so present income has risen.'),
  d('present', 'wealth', 'A driver’s daily earnings drop this week, and the household buys less milk and fruit.', 'What is earned now has fallen.'),
  d('present', 'future', 'From this month a clerk is paid ₹ 4,000 more, and spends part of it on better food.', 'The higher pay is already being received.'),
  d('future', 'present', 'Imran has a job letter that starts in June. In March, still without pay, Imran spends more on clothes.', 'Spending rises on income that is still to come.'),
  d('future', 'present', 'Workers hear that the plant may close next year. Their wages are unchanged, yet they cut their spending now.', 'They expect to earn less later.'),
  d('future', 'wealth', 'A medical student spends more freely than others on the same allowance, sure of high pay after the course.', 'The spending rests on income expected later.'),
  d('wealth', 'present', 'The value of Lata’s house and shares doubles. With the same salary, Lata spends more on travel.', 'Assets have grown while income has not.'),
  d('wealth', 'future', 'Two teachers earn the same pay and expect the same rise. The one who has inherited land spends more.', 'The only difference is the stock of assets owned.'),
  d('wealth', 'present', 'A flood destroys a family’s store of grain and jewellery. Earnings are unchanged, but the family now spends less.', 'What it owns has shrunk, not what it earns.'),
  d('taste', 'present', 'With the same pay and savings, Joseph gives up coffee for green tea after a health talk.', 'Neither income nor assets changed; the liking did.'),
  d('taste', 'wealth', 'Millet dishes come into fashion, and families on unchanged means buy more millet than before.', 'What changed is what people like.'),
];
export const consumptionTemplate = classify('what-decides-consumption', 'c10', 'easy', {
  ask: 'Which influence on consumption is at work?',
  labels: DECIDES,
  scenes: DECIDES_SCENES,
  hint: 'Income is earned over a period, now or later; wealth is what is already owned.',
});
export const consumptionPairTemplate = pair('two-influences-on-consumption', 'c10', 'medium', {
  ask: 'Name the influence on consumption in each case.',
  labels: DECIDES,
  scenes: DECIDES_SCENES,
  hint: 'Ask what changed: pay now, pay expected later, assets owned, or liking.',
});
