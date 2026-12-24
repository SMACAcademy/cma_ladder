/** A56 word templates: the cover, the kinds of cost, the indemnity period, the tests of extra running cost, savings, and cases to judge. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, type Fact, type Scene } from '../C/costing.shared';
import { twoMarks } from './A55.shared';

const COVER_FACTS: Fact[] = [
  fact('A loss of profit policy covers the profit that sales would have earned but for the fire.', 'A loss of profit policy covers the cost of the building and the goods that were burnt.', 'Goods and buildings are covered by a fire policy. The loss of earnings that follows needs a cover of its own.'),
  fact('Under a loss of profit policy, gross profit means net profit plus insured standing charges.', 'Under a loss of profit policy, gross profit means sales less the cost of goods sold.', 'The policy has its own meaning of the term, so that only what is insured is counted.'),
  fact('Standing charges are costs that go on although sales fall.', 'Standing charges are costs that fall in step with sales.', 'Rent and permanent salaries have to be met whether or not goods are sold. That is why they are insured.'),
  fact('Extra cost of running the business after a fire can be claimed within limits.', 'Extra cost of running the business after a fire can never be claimed.', 'Such spending keeps sales going and so lowers the loss that the insurer has to bear.'),
  fact('The owner of a business chooses which standing charges to insure.', 'All standing charges are insured without being named in the policy.', 'The premium depends on the sum insured, and the charges covered are listed in the policy.'),
  fact('A fire can cause a loss of profit even when all the goods burnt are paid for by the insurer.', 'A fire causes no loss of profit once all the goods burnt are paid for by the insurer.', 'While the shop is shut, no goods are sold, and rent and salaries still have to be paid.'),
  fact('The rate of gross profit for the claim is taken on turnover.', 'The rate of gross profit for the claim is taken on the cost of goods sold.', 'The loss is measured through the fall in turnover, so the rate must rest on turnover too.'),
];

const coverFacts = factTemplate({ id: 'A56.true-what-is-covered', conceptId: 'c1', difficulty: 'easy', about: 'a loss of profit policy', facts: COVER_FACTS, hints: ['What goes on being paid, and what stops being earned, while a shop is shut?'] });

const termMatch = matchTemplate({
  id: 'A56.match-term-and-meaning',
  conceptId: 'c1',
  difficulty: 'easy',
  intro: 'Match each term of a loss of profit claim with its meaning.',
  heads: ['Term', 'Meaning'],
  pairs: [
    ['Standing charges', 'Costs that go on although sales fall'],
    ['Indemnity period', 'The time after the fire for which the insurer pays, up to a limit'],
    ['Standard turnover', 'Sales of the same months of the year before the fire'],
    ['Annual turnover', 'Sales of the twelve months just before the fire'],
    ['Short sales', 'Adjusted standard turnover less sales after the fire'],
    ['Increased cost of working', 'Extra spending to keep sales going after the fire'],
    ['Trend', 'The rate at which sales were rising or falling before the fire'],
    ['Saving', 'An insured charge that stopped or fell because of the fire'],
  ],
  hints: ['Two of the terms are about sales of an earlier period. How long is each period?'],
});

type Kind = 'standing' | 'moves' | 'extra' | 'saving';
const kinds = classifyTemplate<Kind>({
  id: 'A56.what-kind-of-cost',
  conceptId: 'c1',
  difficulty: 'easy',
  cats: {
    standing: { label: 'A standing charge, which the policy can cover', chosen: 'Chose a standing charge.', means: 'A standing charge is a usual cost that stays the same though sales fall.' },
    moves: { label: 'A cost that moves with sales, so not covered', chosen: 'Chose a cost that moves with sales.', means: 'A cost that moves with sales falls by itself when less is sold.' },
    extra: { label: 'An increased cost of working', chosen: 'Chose an increased cost of working.', means: 'An increased cost of working arises only after the fire, to keep sales going.' },
    saving: { label: 'A saving, to be deducted from the claim', chosen: 'Chose a saving.', means: 'A saving is an insured charge that the business no longer has to pay.' },
  },
  ask: 'What is this in a claim for loss of profit?',
  hints: ['Was the cost there before the fire? Does it go on after it?'],
  items: [
    item('The salary of the shop manager, who is kept on while the shop is shut.', 'standing', 'moves', 'The salary is due although nothing is sold.'),
    item('Interest on a five-year loan, due every quarter.', 'standing', 'extra', 'The lender has to be paid whatever the sales are.'),
    item('Yearly rent of the showroom, payable in full under the lease even after the fire.', 'standing', 'saving', 'The lease gives no relief, so the rent goes on.'),
    item('The yearly fee for keeping the accounts, which did not change after the fire.', 'standing', 'moves', 'The fee is the same for a good year and a bad one.'),
    item('Commission of 3% paid to salespersons on what they sell.', 'moves', 'standing', 'If nothing is sold, no commission is due.'),
    item('Boxes and paper in which goods are packed for customers.', 'moves', 'standing', 'Fewer goods sold need fewer boxes.'),
    item('Carriage paid on each parcel delivered to a customer.', 'moves', 'extra', 'It is an old kind of cost, and it falls with the number of parcels.'),
    item('Hire of a tent and lights, so that selling could go on in the yard after the fire.', 'extra', 'standing', 'There was no such cost before the fire. It was met to keep sales going.'),
    item('Rent of a second shop taken for four months until the burnt one was repaired.', 'extra', 'standing', 'The second shop was needed only because of the fire.'),
    item('Overtime paid after the fire to serve customers at night from the undamaged half of the shop.', 'extra', 'moves', 'It was paid only to win back sales that the fire would have cost.'),
    item('Lighting of the shop, an insured charge, which cost less while it was shut.', 'saving', 'moves', 'The insurer would otherwise pay for a charge that was not incurred.'),
    item('Rent, an insured charge, which the landlord waived for the months of repair.', 'saving', 'standing', 'The rent was not paid for those months, so it was not lost.'),
  ],
});

const PERIOD_FACTS: Fact[] = [
  fact('The indemnity period begins on the date of the fire.', 'The indemnity period begins when the claim is sent to the insurer.', 'Sales start to suffer from the day of the damage.'),
  fact('Losses after the end of the indemnity period are borne by the business.', 'Losses after the end of the indemnity period are borne by the insurer if sales are still low.', 'The policy fixes the longest time for which the insurer pays, and the premium is worked out on it.'),
  fact('If sales are back to normal before the indemnity period ends, the claim stops at that point.', 'If sales are back to normal before the indemnity period ends, the claim runs on to its last day.', 'The claim makes good a loss. Once the effect of the fire has passed, there is no loss to measure.'),
  fact('Standard turnover is that of the same months of the year before the fire.', 'Standard turnover is that of the months just before the fire.', 'Sales often change with the season, so like months are compared.'),
  fact('The period of insurance and the indemnity period are two different things.', 'The period of insurance and the indemnity period are two names for one thing.', 'A fire must fall within the period of insurance. The indemnity period then starts, and may run past the end of the policy year.'),
  fact('A business that needs ten months to rebuild is poorly covered by an indemnity period of six months.', 'A business that needs ten months to rebuild is fully covered by an indemnity period of six months.', 'The loss of the last four months would not be paid.'),
  fact('With an upward trend, standard turnover is raised before short sales are found.', 'With an upward trend, sales after the fire are raised before short sales are found.', 'Sales after the fire are a fact. What has to be estimated is how much would have been sold without it.'),
];

const periodFacts = factTemplate({ id: 'A56.true-indemnity-period', conceptId: 'c4', difficulty: 'medium', about: 'the periods used in a loss of profit claim', facts: PERIOD_FACTS, hints: ['When does the effect of the fire begin, and when does the cover for it stop?'] });

const COST_FACTS: Fact[] = [
  fact('Extra running cost is allowed up to the least of three figures.', 'Extra running cost is allowed up to the average of three figures.', 'Each test is a limit, so the claim must pass all three.'),
  fact('Extra running cost above the gross profit on the sales it saved is not allowed.', 'Extra running cost above the gross profit on the sales it saved is allowed if it was really paid.', 'It does not pay the insurer to spend more than the loss that is avoided.'),
  fact('When some standing charges are not insured, only a share of the extra running cost can be allowed.', 'When some standing charges are not insured, no extra running cost can be allowed.', 'The spending also helps to earn the uninsured charges, so the insurer meets a part of it.'),
  fact('When all standing charges are insured, the insured share of the extra running cost is the whole of it.', 'When all standing charges are insured, the insured share of the extra running cost is nil.', 'The top and the bottom of the fraction are then equal.'),
  fact('In the test of the insured share, net profit stands above and below the line.', 'In the test of the insured share, net profit stands below the line only.', 'Net profit is insured, so it belongs to the insured sum as well as to the whole.'),
  fact('Sales made possible by the extra spending are already part of the sales after the fire.', 'Sales made possible by the extra spending have to be added to the short sales.', 'They were not lost, so they do not enter the short sales.'),
  fact('Extra running cost is claimed in addition to the gross profit lost on short sales.', 'Extra running cost is claimed in place of the gross profit lost on short sales.', 'The business suffers both: it sells less, and it spends more to sell what it does.'),
];

const costStatements = statementsTemplate({ id: 'A56.statements-on-extra-cost', conceptId: 'c5', difficulty: 'medium', about: 'the increased cost of working in a loss of profit claim', facts: COST_FACTS, hints: ['Why should an insurer pay for spending that is not a loss of profit?'] });

const SAVING_FACTS: Fact[] = [
  fact('A saving in an insured standing charge is deducted from the claim.', 'A saving in an insured standing charge is added to the claim.', 'The insurer need not pay for a cost that was not incurred.'),
  fact('A saving in a charge that is not insured leaves the claim as it is.', 'A saving in a charge that is not insured is deducted from the claim.', 'The charge was never part of the cover, so a change in it does not concern the insurer.'),
  fact('The average clause is applied after savings have been deducted.', 'The average clause is applied before savings have been deducted.', 'Average works on the claim that is left when the loss, the extra cost and the savings have been brought together.'),
  fact('The sum insured is compared with a full year of gross profit.', 'The sum insured is compared with the gross profit of the indemnity period only.', 'The cover should be enough for a year, and the comparison is made on the adjusted turnover of twelve months.'),
  fact('Annual turnover for the average clause is that of the twelve months just before the fire.', 'Annual turnover for the average clause is that of the last completed accounting year.', 'The latest twelve months show best how large the business was when the fire took place.'),
];
const savingTf = tfTemplate({ id: 'A56.tf-savings-and-average', conceptId: 'c6', difficulty: 'medium', facts: SAVING_FACTS, hints: ['Take the claim step by step: loss, extra cost, saving, average.'] });

const SCENES: Scene[] = [
  {
    stem: 'A business sells most of its goods from October to December. A fire shuts it from 1 October to 31 December 2026. The accountant takes the sales of July to September 2026 as the standard. What is wrong?',
    correct: 'The loss is understated, as the busy season is not reflected',
    wrong: [
      err('The loss is overstated, as sales had grown since last year', 'Looked at the trend and not at the season.', 'Growth raises the loss, and the slack months before the fire make it look too small.', true),
      err('Nothing, as the months just before the fire are the latest', 'Took the latest months as the best guide.', 'Sales are not even over the year, so like months have to be compared.'),
      err('The loss is understated, as a whole year should be taken', 'Mixed up standard turnover with annual turnover.', 'A year is used for the average clause. The loss is measured for the months affected.'),
    ],
    why: 'Standard turnover should be that of October to December 2025, adjusted for the trend. The slack months are too low a measure.',
  },
  {
    stem: 'After a fire a shop spends ₹ 40,000 on a hired hall. Sales in the hall earn gross profit of ₹ 28,000 that would have been lost. All standing charges are insured. How should the claim treat the hall?',
    correct: '₹ 28,000 is added, and ₹ 12,000 is borne by the shop',
    wrong: [
      err('₹ 40,000 is added, as the whole sum was really spent', 'Stopped at the first test.', 'The insurer does not pay more than the profit that the spending saved.', true),
      err('Nothing is added, as the hall cost more than it earned', 'Took the second test as all or nothing.', 'The test sets a limit. The cost is allowed up to it.'),
      err('₹ 12,000 is added, as only the excess is a loss', 'Turned the test round.', 'The excess is just the part that cannot be claimed.'),
    ],
    why: 'The least of the three tests is the gross profit on sales saved, ₹ 28,000. With all charges insured, the third test gives the full ₹ 40,000.',
  },
  {
    stem: 'A growing business renews its loss of profit policy every year for the same sum. A fire then takes place. What does this do to a claim under the average clause?',
    correct: 'The claim is cut, as a year’s gross profit has outgrown the policy',
    wrong: [
      err('The claim is paid in full, as every premium was paid on time', 'Took regular premiums as full cover.', 'The clause looks at the size of the policy, not at the date of payment.', true),
      err('The claim is cut only if it is larger than the sum insured', 'Compared the claim with the policy.', 'The policy is compared with the gross profit of a year.'),
      err('The claim is refused, as the policy should have been raised', 'Took too small a policy as no cover.', 'Average cuts the claim in proportion and leaves the rest.'),
    ],
    why: 'The gross profit on the adjusted annual turnover rises as the business grows. The policy was enough at first and has fallen behind.',
  },
  {
    stem: 'Two like businesses have the same net profit and the same standing charges. One insures all the charges, the other leaves out a half. After the same fire, with no extra cost and enough cover, how do their claims differ?',
    correct: 'The second gets less, as its insured rate of gross profit is lower',
    wrong: [
      err('They are the same, as the short sales are the same', 'Looked at one half of the calculation.', 'The short sales are multiplied by a rate, and the rates differ.', true),
      err('The second gets less, as the average clause cuts its claim', 'Brought in average where the cover is enough.', 'The case says that the sum insured is enough.'),
      err('The second gets just half, as half of the charges are insured', 'Left the net profit out of account.', 'Net profit is insured in full by both, so the rate falls by less than half.'),
    ],
    why: 'The insured gross profit is net profit plus insured charges. Leaving out some charges lowers the rate, and with it the claim.',
  },
  {
    stem: 'A burnt shop is repaired in five months, but some customers have gone elsewhere, and sales stay low for three months more. The policy has an indemnity period of twelve months. For how long can short sales be claimed?',
    correct: 'For eight months, until sales are back to normal',
    wrong: [
      err('For five months, until the repairs are finished', 'Tied the period to the building.', 'The policy covers the effect on sales, which lasted longer than the repairs.', true),
      err('For twelve months, as the policy has been paid for', 'Took the longest period as the actual one.', 'After eight months there are no short sales to claim for.'),
      err('For three months, after the building claim is settled', 'Mixed up two policies.', 'The indemnity period starts with the fire, whatever is claimed for the building.'),
    ],
    why: 'The claim runs as long as the results of the business suffer from the fire, up to the limit of the policy.',
  },
  {
    stem: 'A business made a net loss last year, though it earned a part of its standing charges. All the charges are insured. Can it claim for loss of profit after a fire?',
    correct: 'Yes, for the part of the charges that sales were earning',
    wrong: [
      err('No, as there was no net profit that could be lost', 'Looked at the net result only.', 'Sales were paying a part of the standing charges, and that is lost when sales stop.', true),
      err('Yes, for the standing charges in full', 'Ignored the net loss.', 'Sales did not cover all the charges, so the full sum was not being earned.'),
      err('Yes, for the standing charges and the net loss together', 'Added the loss to the charges.', 'The net loss shows how far sales fell short of the charges, so it is deducted.'),
    ],
    why: 'With all charges insured, the insured gross profit is the standing charges less the net loss. It is positive here, so short sales do cause a loss.',
  },
  {
    stem: 'Sales from April to July were 10% above those of the year before. A fire takes place on 1 August. The accountant raises the standard turnover by 10% and leaves the annual turnover as it is. Too little is insured. What is the effect on the claim?',
    correct: 'It is too high, as the sum that should be insured is too low',
    wrong: [
      err('It is too low, as less turnover means less gross profit', 'Took annual turnover to measure the loss.', 'Annual turnover is used for the average clause. A lower figure makes the cut smaller.', true),
      err('It is right, as the trend belongs to standard turnover alone', 'Applied the trend to one figure only.', 'The year’s gross profit is measured on the adjusted figure as well.'),
      err('It is too low, as the average clause now cuts the claim more', 'Turned the effect of average round.', 'With a lower yearly gross profit, the policy seems to cover a larger share.'),
    ],
    why: 'Claim = gross claim × sum insured ÷ gross profit on adjusted annual turnover. A figure that is too low below the line gives a claim that is too high.',
  },
  {
    stem: 'After a fire a trader rents another shop, pays ₹ 60,000 for it, and keeps all the usual sales. There are no short sales. What does the loss of profit policy pay for?',
    correct: 'The extra rent, as far as it passes the three tests',
    wrong: [
      err('Nothing, as no sales and no profit were lost', 'Tied the cover to short sales alone.', 'The usual sales were kept only by spending more, and that spending is covered.', true),
      err('The profit that would have been lost without the shop', 'Claimed a loss that did not take place.', 'That profit was earned. It only limits the rent that is allowed.'),
      err('The extra rent and the profit that the rent has saved', 'Claimed for the cost and its result.', 'The profit saved is not a loss, so only the cost can be claimed.'),
    ],
    why: 'Extra running cost can be claimed even when it prevents the whole fall in sales. The profit saved is one of its limits.',
  },
];

const scenes = sceneTemplate({ id: 'A56.judge-the-claim', conceptId: 'c3', difficulty: 'complex', scenes: SCENES, hints: ['Take the claim in order: short sales, rate, extra cost, savings, average.'] });

export const wordTemplates: Template[] = [coverFacts, termMatch, kinds, periodFacts, costStatements, scenes].map(twoMarks);
export const tfTemplates: Template[] = [twoMarks(savingTf)];
