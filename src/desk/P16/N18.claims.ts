/** N18.d4: a case with small figures. Four proud claims from clean data and what is wrong with each, then a fair test or a better set of figures for the board. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { unitsFor } from './kit';
import { guidePart, listPart, sevenPoints, type Part } from './N17.kit';

interface Claim { said: string; fault: string; why: string; guide: string }
interface Case {
  firm: string;
  story: string;
  writer: string;
  claims: readonly [Claim, Claim, Claim, Claim];
  /** The plan that the claims should support. */
  plan: string;
  /** The claim to be tested, and how. */
  claim: string;
  groups: string;
  measure: string;
  /** Rewarded figure and what may be done to it. */
  target: string;
  trick: string;
  beside: string;
}
const CASES: Case[] = [
  {
    firm: 'Madhuri Gyms', story: 'runs gyms in several towns', writer: 'the marketing head',
    claims: [
      { said: 'Members who have been with us for five years say that they love our gyms. So our gyms are loved.', fault: 'Those who left are missing', why: 'Whoever did not like the gym has gone long before the fifth year. The survey hears only those who stayed. The firm should ask people who have left.', guide: 'five-year members: those who left were not asked' },
      { said: 'Our yoga course has grown by 200%, our weight room only by 5%. Yoga is our future.', fault: 'A large per cent of a small base', why: 'Yoga went from 10 to 30 members, the weight room from 2,000 to 2,100. That is 20 more against 100 more. The weight room still brings far more people. The firm should compare numbers of people and not only per cents.', guide: 'growth of 200%: 20 people against 100' },
      { said: 'Members with a personal trainer come twice as often. Give everybody a trainer, and visits will double.', fault: 'The keen ones chose a trainer', why: 'People who like to train a lot are the ones who pay for a trainer. The trainer need not have made them so. A group that gets a trainer by lot would show the effect.', guide: 'trainer: keen members chose it themselves' },
      { said: 'In January, we won 60% more new members than in December. The new posters work.', fault: 'An unfair comparison', why: 'Each January, people start the year with good plans. The figure must be set against January of the years before, when there were no such posters.', guide: 'posters: January has its own season' },
    ],
    plan: 'a free trainer for all members', claim: 'A trainer makes members come more often', groups: 'two hundred members without a trainer are drawn by lot, and half of them, again by lot, get one', measure: 'the visits of both halves over three months',
    target: 'the number of new members', trick: 'staff can win people with free weeks who never come back', beside: 'how many of the new members are still there after six months',
  },
  {
    firm: 'Saroj Bakeries', story: 'has forty shops', writer: 'the head of sales',
    claims: [
      { said: 'The three shops with the best growth are all small. We should open only small shops.', fault: 'Small numbers swing widely', why: 'In a small shop, a few buyers more change the per cent a lot. The three shops with the worst figures are small as well. So size alone does not explain the growth. The firm should compare all small shops with all large ones, over several years.', guide: 'small shops: the worst ones are small as well' },
      { said: 'The average bill has risen from ₹ 180 to ₹ 240. Our customers spend more.', fault: 'The small bills have gone', why: 'Since March, tea is no longer sold, and people who came for a cup stay away. The average rises because the small bills are missing. Total sales have in fact fallen. The firm should look at them and at the number of customers.', guide: 'average bill: small bills left when tea was stopped' },
      { said: 'Buyers who use our app spend 40% more. If all had the app, sales would rise by 40%.', fault: 'Good customers took the app', why: 'Whoever buys bread every day has a reason to load the app. The app need not have changed anybody. A trial with a group drawn by lot would show it.', guide: 'app: regular buyers chose it' },
      { said: 'Complaints fell from 300 to 200 this year. Our quality is better.', fault: 'The way of counting has changed', why: 'From this year on, complaints made at the counter are no longer written down. Only letters are counted. The two years cannot be compared before both are counted alike.', guide: 'complaints: counter no longer counted' },
    ],
    plan: 'a gift for everybody who loads the app', claim: 'The app makes people buy more', groups: 'the gift is offered in ten shops drawn by lot, and ten like shops go on as before', measure: 'total sales of both groups over three months',
    target: 'the average bill', trick: 'shops can send small customers away', beside: 'total sales and the number of customers',
  },
  {
    firm: 'Mridula Couriers', story: 'delivers parcels in one state', writer: 'the head of operations',
    claims: [
      { said: 'Our average delivery takes 3 days. Customers can count on 3 days.', fault: 'An average of two groups', why: 'Half of the parcels take 1 day and the other half 5 days. Nobody gets the parcel after 3 days. The two groups must be shown apart.', guide: 'average of 3 days: 1 day in towns, 5 in villages' },
      { said: '95% of those who answered our survey are pleased. So 95% of our customers are pleased.', fault: 'Few have answered', why: 'Only one customer in fifty sent the form back. Nobody knows what the others think. The firm should ring up a small sample drawn by lot and ask until nearly all of them have answered.', guide: 'survey: one in fifty answered' },
      { said: 'The new vans have had 2 breakdowns, the old ones 40. New vans are twenty times as good.', fault: 'An unfair comparison', why: 'There are 5 new vans that have run for two months, and 60 old ones that have run all year. Breakdowns must be counted for each van and month: 2 ÷ (5 × 2) = 0.2 for the new vans and 40 ÷ (60 × 12) = 0.06 for the old ones. So far, the new ones are even worse, but two months are a short time.', guide: 'breakdowns: number of vans and time differ' },
      { said: 'Drivers who took our course have fewer accidents. The course works.', fault: 'Careful drivers chose the course', why: 'The course was open to those who wished to go. Careful people may be the ones who wished. Drivers who are sent by lot would show what the course itself does.', guide: 'course: careful drivers went by themselves' },
    ],
    plan: 'the course for all drivers', claim: 'The course lowers the number of accidents', groups: 'half of the drivers, drawn by lot, take the course now and the others next year', measure: 'accidents for each 1,000 km in both halves over the year',
    target: 'the average time of delivery', trick: 'drivers can take the near parcels first and leave the far ones for weeks', beside: 'the share of parcels that are later than promised',
  },
  {
    firm: 'Kaumudi Schools', story: 'offers evening courses for adults', writer: 'the head of the online courses',
    claims: [
      { said: 'Of those who took the final test, 92% passed. Our online course is a success.', fault: 'Those who gave up are missing', why: 'Of 500 who began, only 100 reached the test. So 92 of 500 have passed, which is about 18%. The figure must start from all who began.', guide: 'pass rate: 400 of 500 never took the test' },
      { said: 'Online courses grew by 150%, evening classes only by 3%. We can close the classrooms.', fault: 'A large per cent of a small base', why: 'Online went from 200 to 500 people, the classes from 12,000 to 12,360. That is 300 more against 360 more, and nearly all learners still sit in the classrooms.', guide: 'growth of 150%: 300 people against 360' },
      { said: 'Learners who watch all videos have better marks. Everybody should be made to watch all videos.', fault: 'Eager learners do both', why: 'Whoever is eager watches the videos and also works more. The videos need not be the cause of the marks. Two groups drawn by lot would show their part.', guide: 'videos: eager learners do both' },
      { said: 'Our site had 40,000 visits in May and only 25,000 in April. More people are interested.', fault: 'The way of counting has changed', why: 'Since May, each page that is opened counts as a visit. Before, a person was counted once a day. The April figure must be counted anew before the two are compared.', guide: 'visits: a new way of counting since May' },
    ],
    plan: 'a rule that all videos must be watched', claim: 'Watching all videos leads to better marks', groups: 'in the next course, half of the learners, drawn by lot, must watch all videos and the others are free', measure: 'the marks of all who began, in both halves',
    target: 'the pass rate of those who take the test', trick: 'teachers can advise weak learners not to take it', beside: 'the share of all beginners who pass',
  },
];
/** What the case tells about each claim: the facts that the answers use. */
const FACTS: Record<string, readonly [string, string, string, string]> = {
  'Madhuri Gyms': ['Only members of the fifth year were asked', 'Yoga had 10 members and now has 30. The weight room had 2,000 and now has 2,100', 'Trainers cost extra, and members book them if they wish', 'The posters have been up since 1 January'],
  'Saroj Bakeries': ['The three shops with the worst growth are small as well', 'Since March, the shops no longer sell tea, and people who came for a cup stay away. Total sales have fallen', 'Everybody may load the app, and nobody is asked to', 'From this year on, only complaints by letter are counted, no longer those at the counter'],
  'Mridula Couriers': ['Half of the parcels go to towns and take 1 day. The other half go to villages and take 5 days', 'One customer in fifty has answered', 'The firm has had 5 new vans for two months. The 60 old ones have run all twelve months', 'The course was open to drivers who wished to go'],
  'Kaumudi Schools': ['500 people began the course, and 100 took the test', 'Online courses went from 200 to 500 people, evening classes from 12,000 to 12,360', 'Nobody has to watch the videos', 'Since May, each opened page counts as a visit. Before, a person was counted once a day'],
};

const judge = (x: Case, order: readonly number[]): Part => ({
  ask: `(a) The data are clean and all sums are right. Say for each of the four claims what is wrong with the conclusion, and what the firm should look at instead. (4 marks)`,
  title: '(a) Four claims',
  points: order.map((i) => `**${(x.claims[i] as Claim).fault}.** ${(x.claims[i] as Claim).why}`),
  guide: order.map((i) => `Claim on the ${(x.claims[i] as Claim).guide}`),
});
const SECOND: Record<'test' | 'board', (x: Case) => Part> = {
  test: (x) => ({
    ask: `(b) The board likes ${x.plan}. Describe in three points how the firm can find out beforehand whether it helps, and recommend how to go on. (3 marks)`,
    title: '(b) A fair test',
    points: [
      `**State the claim first.** “${x.claim}.” Until now, the firm has looked through old data and found an idea. This is exploratory work. A test needs one clear sentence, written down before the data come in. That makes it confirmatory.`,
      `**Two groups that differ in one thing only.** A fair way is this: ${x.groups}. As chance decides, both groups are alike in all else on average.`,
      `**Fix figure and time, then decide.** The firm compares ${x.measure}. Length and size are fixed beforehand, so that nobody stops at a lucky moment. I recommend that the plan for all follows only if the difference is clear and worth its cost.`,
    ],
    guide: ['One claim, stated before the test: confirmatory', `Two groups by lot: ${x.groups}`, `Comparison of ${x.measure}, and a decision by its cost`],
  }),
  board: (x) => ({
    ask: `(b) The board wants to pay a bonus for ${x.target}. Give one danger of this, name a figure that should stand beside it, and recommend what the monthly dashboard should show with each figure. (3 marks)`,
    title: '(b) Bonus and dashboard',
    points: [
      `**The danger.** A figure that brings money will be made to look good. Here, ${x.trick}. The figure gets better and the firm does not.`,
      `**A second figure beside it.** I would add ${x.beside}. Whoever plays with the first figure spoils the second one. The bonus should depend on both.`,
      '**The dashboard.** I recommend that each figure carries the number of cases behind it, the exact way of counting, the date of the data and the same month of last year. A change in the way of counting gets a mark in the chart. With that, some of the four mistakes would have been seen at once.',
    ],
    guide: [`Danger: ${x.trick}`, `Second figure: ${x.beside}`, 'Cases, way of counting, date and last year shown with each figure'],
  }),
};

function build(rng: Rng): DeskSheet {
  const x = rng.pick(CASES);
  const order = rng.shuffle([0, 1, 2, 3]);
  const [a, b] = [judge(x, order), SECOND[rng.pick(['test', 'board'] as const)](x)];
  const facts = rng.shuffle([...(FACTS[x.firm] ?? [])]);
  return {
    prompt: { text: `${x.firm} ${x.story}. In a report for the board, ${x.writer} makes four claims:\n${order.map((i, n) => `${n + 1}. “${(x.claims[i] as Claim).said}”`).join('\n')}\n\nYou ask around and learn:\n${facts.map((f) => `- ${f}.`).join('\n')}\n\n${a.ask}\n\n${b.ask}` },
    conventions: ['Give each point two to four sentences and tie it to the facts of the case. Use the few figures of the case where they help.'],
    checkpoints: [],
    answer: [listPart(a), listPart(b)],
    guide: [...guidePart(a, 'a'), ...guidePart(b, 'b')],
    watch: [
      'The faults are not in the arithmetic. Ask who is missing, what is compared, and who chose what.',
      'Name the fact that shows the fault, not only the name of the fault.',
      'Part (b) asks for a recommendation that fits this firm.',
    ],
  };
}
export const claimsUnit = unitsFor('N18')(4, 'Clean data and four proud claims', 'What is wrong with four conclusions in a report to the board, and a fair test or a better dashboard', { build, verify: sevenPoints });
