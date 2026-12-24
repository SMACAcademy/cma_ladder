/** K18 word templates: what belongs to the life cost of an asset, how lives are compared, data and limits, and cases. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, type Category, type Fact, type Item, type Scene } from '../C/costing.shared';
import { twoMarks } from './K16.shared';

const BELONGS: Fact[] = [
  fact('The life cost of a machine includes what is paid to remove it at the end.', 'The life cost of a machine ends on the day it is switched off.', 'Taking it down and clearing the site are caused by the machine too.'),
  fact('Depreciation is left out of a life cost that already holds the price.', 'Depreciation is added to a life cost that already holds the price.', 'Depreciation is the price once more, spread over the years.'),
  fact('Interest on a loan is not added to payments that have been discounted.', 'Interest on a loan is added to payments that have been discounted.', 'The rate used for discounting already charges for the money.'),
  fact('Training the operators belongs to the cost of getting an asset ready.', 'Training the operators has nothing to do with the cost of an asset.', 'Without trained people the machine cannot be used.'),
  fact('Output lost while a machine stands still can be a part of its life cost.', 'Output lost while a machine stands still can never be a part of its life cost.', 'If a machine that breaks down more often loses sales, this is a cost of choosing it.'),
  fact('The sale value at the end lowers the life cost.', 'The sale value at the end raises the life cost.', 'It is money that comes in.'),
  fact('For machines that run many hours, the price is often the smaller part of the life cost.', 'For machines that run many hours, the price is nearly always the larger part of the life cost.', 'Power, operators and repairs add up over the years.'),
  fact('Asset life cycle costing looks at the owner and user of an asset.', 'Asset life cycle costing looks at the firm that sells the asset.', 'The seller’s view of its product is product life cycle costing.'),
  fact('Costs that are the same for all machines can be left out when machines are compared.', 'Costs that are the same for all machines must be counted when machines are compared.', 'They do not change the difference.'),
  fact('Most of the life cost is settled when the asset is specified and chosen.', 'Most of the life cost is settled by the repair shop in later years.', 'Power use, wear and ease of repair come with the design.'),
  fact('Spare parts kept in stock tie up money and belong to the life cost.', 'Spare parts kept in stock cost nothing until they are fitted.', 'The money in them could be used elsewhere.'),
  fact('The best asset is the one that does the work needed at the lowest life cost.', 'The best asset is the one with the lowest price.', 'A cheap machine can be dear in use.'),
];

const COMPARE: Fact[] = [
  fact('Assets with unequal lives can be compared by their equal yearly cost.', 'Assets with unequal lives can be compared by their total life cost.', 'A total for eight years is naturally larger than one for four.'),
  fact('An equal yearly cost is the life cost divided by the sum of the factors.', 'An equal yearly cost is the life cost divided by the number of years.', 'The sum of the factors spreads the cost together with interest.'),
  fact('Comparing yearly costs assumes that each asset can be replaced by the same kind.', 'Comparing yearly costs assumes that each asset is used once and never replaced.', 'Otherwise the years after the shorter life would have to be filled in another way.'),
  fact('An old machine is judged by what it could be sold for today.', 'An old machine is judged by what it once cost.', 'Keeping it means giving up the sale price of today.'),
  fact('The book value of an old machine plays no part in the choice to replace it.', 'The book value of an old machine must be earned before it may be replaced.', 'It is what is left of money spent in the past.'),
  fact('The cost of one more year has to be measured at the same time of year as the yearly cost of the new machine.', 'The cost of one more year may be measured at the start of the year, and that of the new machine at its end.', 'At a rate of 15%, a sum at the start of a year is worth 15% more at its end.'),
  fact('A higher rate of interest makes a machine with a low price and high running cost look better.', 'A higher rate of interest makes a machine with a high price and low running cost look better.', 'Savings of later years count for less.'),
  fact('A saving for five years is worth less today than five times the saving.', 'A saving for five years is worth five times the saving today.', 'Later money is discounted.'),
  fact('An old machine whose cost rises every year should be replaced when its next year costs more than a year with a new one.', 'An old machine whose cost rises every year should be replaced as soon as its running cost is higher than in the year before.', 'Rising cost alone does not matter as long as the new machine is dearer.'),
  fact('With many hours of use, a dearer machine with a low cost for each hour gains ground.', 'With many hours of use, a cheap machine with a high cost for each hour gains ground.', 'The extra price is spread over more hours.'),
  fact('If two machines cost the same over their lives, points without a figure may decide.', 'If two machines cost the same over their lives, the one with the lower price must be taken.', 'Safety, noise, service nearby and room for growth can matter.'),
  fact('An uncertain life can be dealt with by weighing each life with its probability.', 'An uncertain life can be dealt with by taking the longest life for certain.', 'A survey of similar machines gives the probabilities.'),
];

const DATA: Fact[] = [
  fact('Records of repairs should be kept for each machine.', 'Records of repairs should be kept only for the workshop as a whole.', 'Otherwise nobody knows which make was the dear one.'),
  fact('Life cost figures of the past can be used to specify the next machine better.', 'Life cost figures of the past are of no use once the machine is gone.', 'They show which part failed and what it cost.'),
  fact('Estimates for later years should be tested by changing them.', 'Estimates for later years should be left alone once they are written down.', 'A choice that turns with a small change needs more care.'),
  fact('Preventive care costs money early and can save dearer breakdowns.', 'Preventive care costs money and never saves any.', 'A bearing changed in time is cheaper than a broken shaft.'),
  fact('New techniques can make a machine out of date before it is worn out.', 'A machine is never out of date before it is worn out.', 'The useful life is the shorter of the two.'),
  fact('The purchase budget and the running budget should be looked at together.', 'The purchase budget and the running budget should be looked at by different people who do not talk.', 'A saving in the first can be paid for many times in the second.'),
  fact('A life cost study is worth its effort for assets that cost much to run.', 'A life cost study is worth its effort for each stapler and chair.', 'The work of the study is a cost as well.'),
  fact('A buyer can ask a seller to guarantee the power use of a machine.', 'A buyer has to accept the power use of a machine as a matter of luck.', 'Guaranteed values make the estimate safer.'),
  fact('Money for the removal of an asset can be put aside during its years of use.', 'Money for the removal of an asset can be found only when the bill comes.', 'The years of use should bear it.'),
  fact('Changes in fuel prices can turn the choice between two machines.', 'Changes in fuel prices touch all machines alike, so they never matter.', 'A thirsty machine suffers more than a thrifty one.'),
  fact('Terotechnology brings purchase, care and replacement of assets under one view.', 'Terotechnology deals only with the repair of electronic parts.', 'Its aim is the lowest cost over the whole life.'),
  fact('A check after some years shows whether the estimates were right.', 'A check after some years is useless, as the money is spent.', 'It improves the next estimate, and it can still change the care of the machine.'),
];

type K = 'get' | 'run' | 'care' | 'end';
const BLOCKS: Record<K, Category> = {
  get: { label: 'Acquisition', means: 'This covers what it takes to choose the asset, buy it and make it ready for use.' },
  run: { label: 'Operation', means: 'This covers what the asset uses up while it works.' },
  care: { label: 'Maintenance', means: 'This covers what keeps the asset in working order.' },
  end: { label: 'Disposal', means: 'This covers what is paid when the asset is given up.' },
};
const COSTS: Item<K>[] = [
  item('A firm pays an engineer to compare five makes of a kiln.', 'get', 'run', 'It is paid to choose the asset, before it works.'),
  item('A foundation of concrete is laid for a new hammer.', 'get', 'care', 'Without it the hammer cannot be used.'),
  item('Two nurses are trained on a new scanner before the first patient comes.', 'get', 'run', 'Training before the start makes the asset ready.'),
  item('A ship brings a printing press from abroad, and customs duty is paid.', 'get', 'end', 'Freight and duty are part of getting the asset.'),
  item('A ferry burns 90 litres of fuel an hour.', 'run', 'care', 'Fuel is used up by the work itself.'),
  item('A driver is paid for each shift on a forklift.', 'run', 'care', 'The driver is needed to work with the asset.'),
  item('A cold room uses 200 units of power a day.', 'run', 'care', 'Power is used up while it works.'),
  item('The oil of a compressor is changed every 500 hours.', 'care', 'run', 'It keeps the compressor in order and prevents wear.'),
  item('A fitter comes each spring to check the ropes of a lift.', 'care', 'get', 'Checks prevent breakdowns.'),
  item('A stock of bearings is held for a rolling mill.', 'care', 'get', 'Spares are held to repair it quickly.'),
  item('A broken gear of a crusher is replaced in its sixth year.', 'care', 'end', 'A repair keeps the asset going.'),
  item('A boat yard pays for breaking up an old barge.', 'end', 'care', 'The barge is given up, and this is its last bill.'),
  item('The soil under a closed fuel station is cleaned.', 'end', 'run', 'It follows when the asset is no longer used.'),
  item('A buyer’s lorry takes away an old lathe, and the owner pays for the crane.', 'end', 'get', 'The crane is needed to get rid of the lathe.'),
];

const MISTAKES: Scene[] = [
  {
    stem: 'A school buys the cheaper of two water heaters and saves ₹ 20,000. The heater uses ₹ 9,000 more power each year and lasts as long as the other. After five years the head is surprised by the bills. What had been overlooked?',
    correct: 'Running cost, which outweighs the lower price over the years',
    wrong: [
      err('Depreciation, which is lower for the cheaper of two heaters', 'Named a cost that follows from the price.', 'Lower depreciation is only the lower price seen again.', true),
      err('The budget, since both heaters could have been paid for by a loan', 'Looked at the way of paying.', 'A loan would not lower the power bill.'),
      err('The sale value, which is always higher for the dearer heater', 'Made up a rule.', 'The case says nothing of a sale. The power bill decides.'),
    ],
    why: 'Five years of dearer power cost ₹ 45,000 before interest, more than twice the ₹ 20,000 saved.',
  },
  {
    stem: 'In a life cost sheet for a loader, a clerk lists the price of ₹ 30 lakh, fuel, repairs, depreciation of ₹ 5 lakh a year and interest on the loan. All lines are then discounted at 12%. What is wrong?',
    correct: 'Price and interest are counted twice, once openly and once in disguise',
    wrong: [
      err('Fuel and repairs should be left out, as they depend on the hours', 'Left out real payments.', 'They are the heart of a life cost.', true),
      err('The price should be left out, as depreciation stands in its place', 'Removed the wrong line.', 'One of the two must go. In today’s money it is the depreciation, as no cash is paid for it.'),
      err('Nothing is wrong, as a life cost must hold every cost of the loader', 'Took each line for a cost of its own.', 'Depreciation repeats the price, and the rate of 12% already charges for the money.'),
    ],
    why: 'Discounting works on cash that is paid. Depreciation is no payment, and interest sits in the rate.',
  },
  {
    stem: 'Machine J has a life cost of ₹ 18 lakh for four years, machine K one of ₹ 26 lakh for eight years. The buyer picks J, “since it is ₹ 8 lakh cheaper”. The work will go on for many years. What should the buyer have done?',
    correct: 'Compared the cost for each year of service, with interest',
    wrong: [
      err('Compared the two prices, since later costs are only guesses', 'Went back to the price.', 'This would leave out even more of the bill.', true),
      err('Added ₹ 8 lakh to J, since K has the higher life cost', 'Moved the figure from one side to the other.', 'The lives differ, and no single addition repairs that.'),
      err('Cut the life of K to four years and halved its life cost', 'Shortened a life on paper.', 'Half of a life cost in today’s money is not the cost of half the life.'),
    ],
    why: 'After four years a second J would be needed. An equal yearly cost puts both on the same footing.',
  },
  {
    stem: 'A tractor stands in the books at ₹ 6 lakh and could be sold for ₹ 2 lakh. A new one would save ₹ 3 lakh a year. The owner says: “I must first use up the ₹ 6 lakh.” What do you reply?',
    correct: 'The ₹ 6 lakh is spent; only the ₹ 2 lakh of today counts',
    wrong: [
      err('The ₹ 4 lakh between the two is a cost of buying the new tractor', 'Charged the book loss to the new tractor.', 'The loss of value has already happened, with or without a new tractor.', true),
      err('The ₹ 6 lakh has to be added to the price of the new tractor', 'Loaded the past on the future.', 'Nobody pays it again.'),
      err('The ₹ 6 lakh shows that the old tractor is still worth keeping', 'Took the book value for a market value.', 'Its worth is what someone would pay today, or what it still earns.'),
    ],
    why: 'By keeping the tractor, the owner gives up ₹ 2 lakh. This is the only figure of the old tractor’s value that matters.',
  },
  {
    stem: 'To decide on a replacement, an analyst compares the old machine’s next year, worked out in money of today, with the equal yearly cost of the new one, which is due at the end of each year. The two differ by 6%, and money costs 14%. Why is the result not safe?',
    correct: 'The two sums belong to different dates and must first be brought to one',
    wrong: [
      err('The old machine should have been worked out for all its years', 'Asked for more years.', 'The next year alone can be compared, if both figures belong to the same date.', true),
      err('The new machine should have been charged with the old one’s book value', 'Brought in a past cost.', 'The book value plays no part.'),
      err('The rate of 14% should have been left out of both of the figures', 'Dropped the cost of money.', 'Money tied up in either machine has a cost.'),
    ],
    why: 'A sum of today grows by 14% until the end of the year. That is more than the difference of 6%, so the result may turn round.',
  },
  {
    stem: 'A hospital chooses a scanner by its life cost for 2,000 hours a year. In fact it runs 600 hours. The scanner had been the dearer one with a low cost for each hour. What does this show?',
    correct: 'The hours of use can turn the choice, so they need a careful estimate',
    wrong: [
      err('Life cost studies work only for machines that run day and night', 'Threw out the method.', 'With 600 hours the same method would have pointed to the other scanner.', true),
      err('The scanner has to run 2,000 hours now, so that the study is right', 'Turned aim and means round.', 'Patients decide the hours, not the study.'),
      err('The dearer scanner would have been the wrong one at any number of hours', 'Drew the lesson too widely.', 'At many hours its low cost for each hour pays for the price.'),
    ],
    why: 'A dear machine with cheap hours needs many hours. A study should show the number at which the choice turns.',
  },
  {
    stem: 'The purchasing head of a hotel chain is praised for buying the cheapest lifts. The heads of the hotels complain of repairs and of guests who are stuck. Each side keeps to its own budget. Where does the fault lie?',
    correct: 'Purchase and use are judged apart, so nobody sees the life cost',
    wrong: [
      err('The hotels should pay for lifts, as they are the ones who use them', 'Moved the bill.', 'If each hotel looks at the price alone, nothing changes.', true),
      err('The repair budget is too small for the number of lifts in the chain', 'Asked for more money.', 'More repairs would be paid, but the wrong lifts would still be bought.'),
      err('The purchasing head should buy the dearest lift in every case', 'Turned one rule into its opposite.', 'A high price does not promise a low life cost.'),
    ],
    why: 'What is saved in one budget is paid in the other. A life cost figure at the time of buying brings both together.',
  },
  {
    stem: 'A firm works out the life cost of a dam pump for 20 years and takes today’s prices of power for each year. The board asks how sure the result is. What is the best answer?',
    correct: 'Show how the result changes if power, life or the rate turn out otherwise',
    wrong: [
      err('Say that the result is exact, since it was worked out to the last rupee', 'Took many digits for certainty.', 'A sum is only as sure as the guesses in it.', true),
      err('Say that nothing can be known for 20 years, so the price should decide', 'Gave up.', 'The price is known, but it is the smaller part of the bill.'),
      err('Leave out all years after the tenth, since they are too uncertain', 'Cut the life.', 'The later years are still paid, and they may favour one of the pumps.'),
    ],
    why: 'A test of the main guesses tells the board on which one the choice hangs.',
  },
  {
    stem: 'A bakery compares two ovens of the same size. For both it lists the wages of the baker, the rent of the room and the flour. The sheet has three pages, and the difference between the ovens is lost in it. What would you change?',
    correct: 'Leave out what is equal for both and list only what differs',
    wrong: [
      err('Leave out the wages, but keep the rent, as rent is a fixed cost', 'Used the wrong test.', 'Fixed or not, a cost that is equal for both changes nothing.', true),
      err('List more costs of the bakery, so that the picture becomes complete', 'Added more of the same.', 'What does not differ cannot help to choose.'),
      err('Compare the ovens by the flour each of them can bake in a day', 'Changed the question.', 'They have the same size.'),
    ],
    why: 'For a choice between two, only differences count. For a budget, the full life cost is needed.',
  },
  {
    stem: 'A port plans a new crane and forgets the ₹ 90 lakh for breaking up the old concrete base in year 15. The project head says: “At 10% this is hardly worth a thought.” The factor for year 15 is 0.239. What do you say?',
    correct: 'It is about ₹ 21.5 lakh in today’s money and belongs in the sheet',
    wrong: [
      err('It is ₹ 90 lakh in today’s money and belongs in the sheet', 'Did not discount.', 'The sum is due in 15 years.', true),
      err('It is about ₹ 21.5 lakh in today’s money and can be left out', 'Found the figure and dropped it.', 'The sum may decide between two sites or two cranes.'),
      err('It is a cost of the old crane and does not touch the new plan', 'Read the case wrongly.', 'The base will be broken up at the end of the new crane’s life.'),
    ],
    why: '90 × 0.239 = 21.51. Discounting makes late costs smaller, but they do not disappear.',
  },
  {
    stem: 'A taxi firm keeps its cars for eight years, since “a car that is paid for costs nothing”. Repairs now take ₹ 1.4 lakh a year for each car, and each car stands still for 40 days. What is wrong with the saying?',
    correct: 'An old car still costs repairs, lost days and the sale price given up',
    wrong: [
      err('An old car still costs depreciation, which goes on after it is paid for', 'Named a book entry.', 'After its life in the books there may be no depreciation at all. The real costs are others.', true),
      err('An old car still costs its first price, which must be earned each year', 'Charged the past.', 'The price was paid long ago.'),
      err('An old car costs nothing only as long as the loan has been paid back', 'Mixed up loan and cost.', 'The loan is one way of paying. The repairs come either way.'),
    ],
    why: 'What counts is the cost of the next year with the old car against a year with a new one.',
  },
  {
    stem: 'For a new boiler, a maker offers a price of ₹ 40 lakh and promises “20% less gas”. The buyer puts the 20% into the life cost sheet as certain. What would be wiser?',
    correct: 'Have the gas use guaranteed in the contract, with a payment if it is missed',
    wrong: [
      err('Leave out the gas, since the promise of a seller is worth nothing', 'Left out the largest cost.', 'The use can be measured and guaranteed.', true),
      err('Put 10% into the sheet, since sellers always promise twice the truth', 'Made up a figure.', 'A guess is not made better by halving it.'),
      err('Accept the 20%, since the price of ₹ 40 lakh cannot be changed', 'Linked two things that are not linked.', 'The price says nothing about the gas.'),
    ],
    why: 'Life costing gives the buyer a strong point in the talks: values that decide the choice should stand in the contract.',
  },
];

const ADVICE: Scene[] = [
  {
    stem: 'Pump G costs ₹ 40,000 a year over its life, pump H ₹ 41,000. For pump G, spare parts come from abroad within six weeks. For pump H, a dealer is in the same town. A day without a pump costs the farm ₹ 9,000. What do you advise?',
    correct: 'Pump H: one day of standstill less in nine years pays for its extra cost',
    wrong: [
      err('Pump G: its yearly cost is lower, and spare parts are the dealer’s affair', 'Left out the cost of a standstill.', 'Six weeks without water would cost the farm ₹ 3,78,000.', true),
      err('Pump G: the difference of ₹ 1,000 a year adds up over the whole life', 'Added up the small side only.', 'The cost of waiting for parts is far larger.'),
      err('Pump H: a dearer pump always lasts longer than a cheaper one', 'Gave a reason that is no reason.', 'The case says nothing of this. The dealer nearby is the reason.'),
    ],
    why: '₹ 1,000 a year is ₹ 9,000 in nine years, the cost of a single day. A standstill belongs to the life cost if it can be estimated.',
  },
  {
    stem: 'A firm needs a compressor for a contract of exactly three years. Compressor L costs ₹ 1.9 lakh a year over a life of three years, compressor M ₹ 1.6 lakh a year over a life of eight. After three years M could be sold for very little. What should be done?',
    correct: 'Work out M again for three years with its sale value then, and compare',
    wrong: [
      err('Take M, since its yearly cost is lower by ₹ 30,000', 'Spread the cost over years that are not needed.', 'The ₹ 1.6 lakh holds only if M is used for eight years.', true),
      err('Take L, since a machine must never last longer than its contract', 'Made up a rule.', 'M might still be the better one if it could be sold well.'),
      err('Take M, and count on a second contract of five years to follow', 'Counted on something that is not in the case.', 'The contract is for exactly three years.'),
    ],
    why: 'Equal yearly costs assume that the work goes on. If the need ends, each machine has to be judged over the time of the need.',
  },
  {
    stem: 'An old kiln costs ₹ 7 lakh for the next year, a new one ₹ 6.6 lakh a year. The maker says that a kiln using half the fuel will be on sale in a year, at ₹ 4.5 lakh a year. The old kiln can run one more year. What do you advise?',
    correct: 'Keep the old kiln for a year and then buy the thrifty one',
    wrong: [
      err('Buy the new kiln now, since it is cheaper by ₹ 40,000 for the year', 'Looked one year ahead.', 'The firm would then be tied to ₹ 6.6 lakh a year for its whole life.', true),
      err('Buy the new kiln now, and replace it by the thrifty one in a year', 'Bought twice.', 'A kiln sold after one year loses much of its value.'),
      err('Keep the old kiln as long as it runs, since better ones always follow', 'Waited for ever.', 'From next year on, the old kiln would cost ₹ 2.5 lakh a year more than the thrifty one.'),
    ],
    why: 'Waiting costs ₹ 40,000 once and gains ₹ 2.1 lakh a year afterwards. The risk that the new kiln comes late should be named.',
  },
  {
    stem: 'Lift P has the lower life cost by ₹ 2 lakh. Lift Q has a second brake that the law does not ask for. The building is a home for old people. The board asks for your advice. What do you say?',
    correct: 'Name the ₹ 2 lakh as the price of more safety, and advise lift Q',
    wrong: [
      err('Advise lift P, since the lower life cost must decide in every case', 'Let the figure decide alone.', 'A life cost holds only what has been given a price. Safety has not.', true),
      err('Advise lift P, since the law would ask for the brake if it were needed', 'Hid behind the law.', 'The law sets the least. The people in this house may need more.'),
      err('Advise lift Q, and leave the ₹ 2 lakh out so that nobody objects', 'Kept a figure from the board.', 'The board should know what it pays, and for what.'),
    ],
    why: 'The study makes the price of safety visible. Then the board can decide with open eyes.',
  },
  {
    stem: 'A bus firm has 30 buses. A study says that each should be replaced after six years. The firm can pay for only five new buses a year. What is the best way to use the study?',
    correct: 'Replace first those buses whose next year costs most above that of a new one',
    wrong: [
      err('Replace the oldest buses first, since age decides the cost of a bus', 'Used age for cost.', 'A younger bus on hill roads may cost more than an old one in the plain.', true),
      err('Replace none, since the study asks for more buses than can be paid', 'Threw away the study.', 'It still tells where the money does most good.'),
      err('Replace all after six years, since the study says so, and borrow the rest', 'Took the average for a law.', 'The case says that only five a year can be paid for.'),
    ],
    why: 'With limited money, it should go where it saves most. For this, costs must be kept for each bus.',
  },
  {
    stem: 'A mill can take full service for ₹ 3 lakh a year, or repair on its own. Its own repairs would cost ₹ 1 lakh in most years, and ₹ 12 lakh in a year with a chance of 10%. The mill has little cash. What do you advise?',
    correct: 'Consider the contract: it costs ₹ 90,000 more on average but takes away a bill the mill could not pay',
    wrong: [
      err('Refuse the contract: on average, own repairs cost ₹ 90,000 a year less', 'Looked at the average alone.', 'One bad year of ₹ 12 lakh could end the business.', true),
      err('Refuse the contract: in nine years of ten, own repairs cost ₹ 2 lakh less', 'Left out the tenth year.', 'It is this year that endangers the mill.'),
      err('Take the contract: on average, it costs ₹ 90,000 less than own repairs', 'Turned the average round.', '0.9 × 1 + 0.1 × 12 = ₹ 2.1 lakh is less than ₹ 3 lakh.'),
    ],
    why: 'Own repairs cost ₹ 2.1 lakh on average. The extra ₹ 90,000 is the price of certainty. Whether it is worth paying depends on how much the mill can bear.',
  },
  {
    stem: 'A college can buy 200 plain fans at ₹ 1,500 or thrifty ones at ₹ 2,700. The thrifty fan saves ₹ 400 of power a year for eight years. The college has no money for the extra price. A power firm offers to pay it and to take ₹ 300 a fan each year for five years. What do you advise?',
    correct: 'Accept: the college gains ₹ 100 a fan from the first year, and ₹ 400 after the fifth',
    wrong: [
      err('Refuse: ₹ 1,500 is paid back for an extra price of only ₹ 1,200', 'Looked at one side only.', 'The college pays it out of the ₹ 400 saved, and it has no money of its own.', true),
      err('Refuse: a fan is too small a thing for a study of its life cost', 'Judged by the price of one fan.', '200 fans for eight years are a large sum.'),
      err('Accept: the power firm makes the college a gift of ₹ 1,200 a fan', 'Took a loan for a gift.', 'It is paid back with ₹ 1,500.'),
    ],
    why: 'The saving pays the instalments. Over eight years the college keeps 8 × 400 − 5 × 300 = ₹ 1,700 a fan without paying anything at the start.',
  },
  {
    stem: 'For a cold store, plant V has a lower life cost if a unit of power costs less than ₹ 8.20, plant W if it costs more. Power costs ₹ 7.90 today and has risen by about 3% a year. The plant will run for ten years. What do you advise?',
    correct: 'Plant W, since the price will probably pass ₹ 8.20 within two years',
    wrong: [
      err('Plant V, since power costs ₹ 7.90, which is less than ₹ 8.20', 'Took the price of today for ten years.', 'At 3% a year it is about ₹ 8.38 after two years and ₹ 10.60 after ten.', true),
      err('Plant V, since nobody can know what power will cost in ten years', 'Used doubt as a reason for one side.', 'Doubt speaks for the plant that suffers less from a rise.'),
      err('Either plant, since ₹ 7.90 and ₹ 8.20 are nearly the same', 'Took a near turning point for no difference.', 'Over ten years of rising prices the difference grows.'),
    ],
    why: 'A turning point helps only together with a view of where the price is going.',
  },
  {
    stem: 'A clinic finds that a used scanner costs ₹ 11 lakh a year over its life and a new one ₹ 12 lakh. The used one gives off more radiation, though within the limits. Patients can choose among three clinics. What do you advise?',
    correct: 'The new one: health and the trust of patients are worth more than ₹ 1 lakh a year',
    wrong: [
      err('The used one: it keeps within the limits, and the saving is certain', 'Stopped at what is allowed.', 'Less radiation is better for patients, and they have a choice.', true),
      err('The used one: patients do not know which scanner gives off more', 'Counted on ignorance.', 'They have a right to know, and they will find out.'),
      err('The new one: its life cost is lower as soon as interest is counted', 'Gave a false reason.', 'The figures already hold the interest, and they favour the used one.'),
    ],
    why: 'The figures favour the used scanner by a small sum. What has no figure weighs more here, and the advice should say so openly.',
  },
  {
    stem: 'A cement works must choose between two mills. Mill A is better by ₹ 4 lakh at 10%, mill B by ₹ 3 lakh at 14%. The works can borrow at about 12%. How should the board read this?',
    correct: 'The two are close; the choice hangs on the rate, so other points should decide',
    wrong: [
      err('Mill A is better, since ₹ 4 lakh is more than ₹ 3 lakh', 'Compared two results of different rates.', 'Only one rate can be right for the works, and it lies between them.', true),
      err('Mill B is better, since the higher rate is always the safer one', 'Made up a rule.', 'A rate should be the cost of money, not a safety margin.'),
      err('The study is useless, since it gives two different answers', 'Expected one answer for all cases.', 'It shows clearly what the answer depends on.'),
    ],
    why: 'Between 10% and 14% the lead changes hands. Near 12% both cost about the same, so service, noise or delivery time may decide.',
  },
  {
    stem: 'A farm shares a harvester with four neighbours. It is used for 20 days a year by each. One neighbour wants to buy a smaller one alone, at a life cost of ₹ 2.2 lakh a year. The share in the large one costs ₹ 1.5 lakh a year, but the harvester sometimes comes a week late, and rain then spoils grain worth about ₹ 40,000 a year. What do you advise?',
    correct: 'Stay in the group: even with the loss it costs ₹ 1.9 lakh a year',
    wrong: [
      err('Buy alone: the lost grain makes the share dearer than ₹ 2.2 lakh', 'Added wrongly.', '1.5 + 0.4 = ₹ 1.9 lakh a year.', true),
      err('Buy alone: a machine of one’s own has no cost of waiting', 'Named one side only.', 'This is true, and it is worth ₹ 40,000 a year. It costs ₹ 70,000 more.'),
      err('Stay in the group: lost grain is no part of the cost of a harvester', 'Reached the right end by a wrong way.', 'It is caused by sharing and belongs in the comparison.'),
    ],
    why: 'The share costs ₹ 1.9 lakh with the loss, ₹ 30,000 less than a harvester of one’s own. The group could also agree on fairer turns.',
  },
  {
    stem: 'A dairy asks for bids for a cooler. Bid 1: ₹ 18 lakh. Bid 2: ₹ 23 lakh, with the use of power guaranteed 25% lower. The rules of the dairy say “the lowest price wins”. Power for bid 1 costs ₹ 4 lakh a year, and the cooler runs ten years. The sum of the factors is 6.145. What do you advise?',
    correct: 'Ask both for new bids under a rule of the lowest life cost; as things stand, bid 2 is better by about ₹ 1.1 lakh',
    wrong: [
      err('Keep the rule; bid 1 is better by ₹ 5 lakh, and all bidders know where they stand', 'Kept to the price.', 'Clear rules are good, but a rule for the life cost is just as clear if all know it before they bid.', true),
      err('Ask both for new bids under a rule of the lowest life cost; as things stand, bid 2 is better by ₹ 5 lakh', 'Did not discount.', '10 × ₹ 1 lakh − ₹ 5 lakh leaves out that the savings come later.'),
      err('Ask both for new bids under a rule of the lowest use of power, since power is the largest cost', 'Replaced one single point by another.', 'Then a thrifty cooler could cost any price.'),
    ],
    why: '25% of ₹ 4 lakh = ₹ 1 lakh a year × 6.145 = ₹ 6.145 lakh. Less the extra price of ₹ 5 lakh, about ₹ 1.1 lakh is left. A rule must not be changed for bids that are already in, so both makers bid again.',
  },
];

const match = matchTemplate({
  id: 'K18.match-asset-terms',
  conceptId: 'c7',
  difficulty: 'easy',
  intro: 'Match each term with its meaning.',
  heads: ['Term', 'Meaning'],
  pairs: [
    ['Life cycle cost', 'All payments for an asset from choice to removal, in money of today'],
    ['Equal yearly cost', 'Life cost divided by the sum of the factors'],
    ['Residual value', 'What an asset still brings at the end of its use'],
    ['Overhaul', 'Large repair that comes once in several years'],
    ['Terotechnology', 'One view of buying, caring for and replacing assets'],
    ['Downtime', 'Time in which a machine that is needed stands still'],
    ['Sensitivity test', 'Changing one estimate to see whether the choice changes'],
    ['Discount factor', 'Value today of one rupee that is paid later'],
    ['Commissioning', 'Putting a new plant into working order'],
    ['Preventive maintenance', 'Care given by a plan, before anything breaks'],
  ],
  hints: ['Begin with the pair you are sure of.'],
});

export const wordTemplates: Template[] = [
  classifyTemplate({ id: 'K18.block-of-the-life-cost', conceptId: 'c1', difficulty: 'easy', cats: BLOCKS, items: COSTS, ask: 'To which block of the life cost does this belong?', hints: ['Is it paid before the asset works, for its work, for its care, or when it goes?'] }),
  match,
  factTemplate({ id: 'K18.true-of-life-cost', conceptId: 'c1', difficulty: 'easy', about: 'the life cost of an asset', ask: 'either', facts: BELONGS, hints: ['What does the owner really pay because of this asset, and when?'] }),
  tfTemplate({ id: 'K18.tf-data-and-care', conceptId: 'c7', difficulty: 'medium', facts: DATA, hints: ['Would this help to choose or to use an asset better?'] }),
  statementsTemplate({ id: 'K18.three-statements-on-comparing', conceptId: 'c3', difficulty: 'medium', about: 'comparing and replacing assets', facts: COMPARE, hints: ['Think of time, interest and past cost.'] }),
  sceneTemplate({ id: 'K18.what-the-buyer-overlooked', conceptId: 'c1', difficulty: 'medium', scenes: MISTAKES, hints: ['Which cost was missing, counted twice or taken from the past?'] }),
  sceneTemplate({ id: 'K18.advice-beyond-the-life-cost', conceptId: 'c7', difficulty: 'complex', scenes: ADVICE, hints: ['Check the figure first. Then ask what it leaves out.'] }),
].map((t) => twoMarks(t as Template));
