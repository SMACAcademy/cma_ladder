/** S09 templates in words: portfolio analysis (c1), share and growth (c2), the four cells (c4), strategies (c5), limits (c6), the business screen (c7). */
import type { Template } from '../api';
import { atTwoMarks, classifyTemplate, fact, factTemplate, item, matchTemplate, pickTemplate, scene, sceneTemplate, statementsTemplate, tfTemplate, type Fact, type Scene } from './S06.kit';
import { CELL_NAME, type Cell } from './S09.figures';

// ---------------------------------------------------------------- c1

export const PORTFOLIO: Fact[] = [
  fact('Portfolio analysis looks at the units of a group as a set of investments.', 'Portfolio analysis looks at each unit of a group as if the others did not exist.', 'The question is what the units bring together, and where the next rupee should go.'),
  fact('In portfolio analysis head office acts like a banker inside the group.', 'In portfolio analysis head office acts like a salesperson of each unit.', 'It collects cash from some units and hands it to others that promise a good return.'),
  fact('Portfolio analysis suits a group with several units or products.', 'Portfolio analysis suits only a firm with a single product.', 'With one product there is nothing to compare or to balance.'),
  fact('Portfolio analysis helps to decide which units to keep and which to give up.', 'Portfolio analysis helps to decide which clerk should be promoted.', 'It also helps to decide where to invest and which new units to add.'),
  fact('Portfolio analysis asks top management to look at each unit singly and to set aims for it.', 'Portfolio analysis asks top management to give each unit the same aim.', 'A unit in a growing market needs other aims and other funds than one in a quiet market.'),
  fact('Portfolio analysis uses figures from the market to support the judgement of managers.', 'Portfolio analysis uses only the opinions of managers.', 'Market share and market growth are measured outside the group.'),
  fact('Portfolio analysis raises the question where the cash for growth will come from.', 'Portfolio analysis leaves the question of cash to each unit.', 'The surplus of one unit can pay for the growth of another.'),
  fact('A picture of all units on one chart makes it easier to talk about them.', 'A picture of all units on one chart must be kept from the managers.', 'Everybody can see at a glance where a unit stands.'),
  fact('The growth-share matrix and the business screen are two tools of portfolio analysis.', 'PESTEL and the value chain are two tools of portfolio analysis.', 'Both place the units of a group on one chart. The other two look at surroundings and at activities.'),
  fact('A balanced portfolio has units that give cash as well as units that need it.', 'A balanced portfolio has only units in fast-growing markets.', 'Growth costs money. Without a source of cash a group of growing units can run dry.'),
  fact('Portfolio analysis can also be used to judge alliances with other firms.', 'Portfolio analysis cannot be used where other firms have a part.', 'An alliance ties up money and people as well, and should serve the aims of the group.'),
  fact('New units can be added to a portfolio so that the group grows.', 'The set of units in a portfolio is fixed when the group is founded.', 'To buy and to sell units is a normal part of managing a portfolio.'),
];
const portfolio = factTemplate({ id: 'S09.true-of-portfolio-analysis', conceptId: 'c1', difficulty: 'easy', about: 'portfolio analysis', facts: PORTFOLIO, hints: ['Think of head office as a banker with several clients.'] });

const words = matchTemplate({
  id: 'S09.match-portfolio-words', conceptId: 'c1', difficulty: 'easy',
  intro: 'Match each term of portfolio analysis with its meaning.',
  heads: ['Term', 'Meaning'],
  pairs: [
    ['Portfolio', 'All units or products of a group taken together'],
    ['Star', 'Leader in a market that grows fast'],
    ['Cash cow', 'Leader in a market that hardly grows'],
    ['Question mark', 'Small in a market that grows fast'],
    ['Dog', 'Small in a market that hardly grows'],
    ['Relative market share', 'Own share compared with that of the largest rival'],
    ['Market growth', 'Rise in the sales of all sellers together'],
    ['Divestment', 'Sale or closure of a unit'],
    ['Harvesting', 'Taking cash out of a unit and spending little on it'],
    ['Business screen', 'Chart with nine cells for the attraction of the industry and the strength of the unit'],
  ],
  hints: ['High or low share, fast or slow growth: this settles four of the terms.'],
});

// ---------------------------------------------------------------- c2

export const AXES: Fact[] = [
  fact('Relative market share compares a unit with its largest rival.', 'Relative market share compares a unit with the average of all sellers.', 'It shows whether the unit leads its market, and by how much.'),
  fact('A relative market share above 1 means that the unit is the largest in its market.', 'A relative market share above 1 means that the unit has the whole market.', 'The unit then sells more than its largest rival, whatever the plain share may be.'),
  fact('Only one seller in a market can have a relative market share above 1.', 'Every seller in a market can have a relative market share above 1.', 'There can be only one that is larger than all the others.'),
  fact('A unit with 15% of a market can be the market leader.', 'A unit with 15% of a market cannot be the market leader.', 'If the largest rival has 10%, the relative share is 1.5.'),
  fact('A unit with 30% of a market can have a low relative share.', 'A unit with 30% of a market always has a high relative share.', 'If the largest rival has 60%, the relative share is only 0.5.'),
  fact('The growth axis of the BCG matrix shows the growth of the market.', 'The growth axis of the BCG matrix shows the growth of the unit’s profit.', 'It stands for how attractive the market is and how much money it takes to keep up.'),
  fact('High growth calls for much investment.', 'High growth sets money free.', 'More buildings, machines, stock and advertising are needed to keep pace with the market.'),
  fact('A high relative share is taken as a sign of low unit cost and good earnings.', 'A high relative share is taken as a sign of high unit cost and losses.', 'The largest seller makes the most units, gains the most practice and can spread its costs most widely.'),
  fact('The lines between high and low have to be chosen by those who draw the matrix.', 'The lines between high and low are fixed by law.', 'A line at 10% growth is common, but another one may suit the trade better.'),
  fact('A unit can lose relative share although its own sales rise.', 'A unit cannot lose relative share while its own sales rise.', 'It loses if the sales of the largest rival rise faster.'),
  fact('The size of a circle in the matrix often shows the sales of the unit.', 'The size of a circle in the matrix often shows the age of the unit.', 'So one can see which units matter most to the group.'),
  fact('Relative market share can be worked out from sales as well as from market shares.', 'Relative market share can be worked out only if the size of the market is known.', 'Both shares have the same market below the line, so it cancels out.'),
];
const axes = factTemplate({ id: 'S09.true-of-share-and-growth', conceptId: 'c2', difficulty: 'medium', about: 'the two axes of the BCG matrix', facts: AXES, hints: ['Relative share: compared with whom? Growth: of what?'] });

// ---------------------------------------------------------------- c4

export const CELL_ITEMS = [
  item<Cell>('A group’s phone unit sells more than any rival. The market for such phones grows by a third a year, and the unit spends nearly all it earns on new plants.', 'star', 'cow', 'It leads, and its market grows fast.'),
  item<Cell>('Nobody sells more solar pumps than this unit, and demand rises so fast that it must keep adding machines.', 'star', 'question', 'It is first in a fast-growing market.'),
  item<Cell>('The unit is number one in online lessons, a market that doubles every few years. It earns well but has little left after paying for its growth.', 'star', 'cow', 'It leads a fast-growing market and needs what it earns.'),
  item<Cell>('The unit leads in electric scooters. The whole trade is booming, and rivals are building plants to catch up.', 'star', 'question', 'High share and high growth come together.'),
  item<Cell>('A group has entered the booming market for sports drinks. The unit is still tiny beside the market leader and asks for more money each quarter.', 'question', 'star', 'The market grows fast, but the share is low.'),
  item<Cell>('Demand for home nursing climbs quickly. The unit has few clients so far, and the board cannot agree whether to put in more or to leave.', 'question', 'dog', 'It is small in a fast-growing market, and its future is open.'),
  item<Cell>('The market for lentil snacks grows by a quarter a year. The unit ranks sixth and would need a large campaign to move up.', 'question', 'star', 'A low share in a fast-growing market.'),
  item<Cell>('The unit makes batteries for scooters. Everyone wants them, but five rivals sell far more than it does.', 'question', 'dog', 'The market is lively, and the unit is weak in it.'),
  item<Cell>('For thirty years most people have bought this unit’s table salt. The market stands still, little needs to be spent, and money flows to head office.', 'cow', 'star', 'It leads a market that no longer grows.'),
  item<Cell>('The unit is by far the largest maker of school chalk. Sales of chalk hardly change, the machines are paid for, and profits are high.', 'cow', 'dog', 'It has a high share in a quiet market.'),
  item<Cell>('Head office pays for its new ventures out of the profits of its soap unit, the first in a market that has been full for years.', 'cow', 'star', 'It leads a mature market and gives cash.'),
  item<Cell>('The unit sells more matches than all its rivals. Hardly any new buyers come, but it needs no new plant either.', 'cow', 'dog', 'The leader of a market without growth.'),
  item<Cell>('Fewer people buy typewriter ribbons each year, and this unit is only the fourth largest seller. It just covers its cost.', 'dog', 'question', 'The share is low, and the market is shrinking.'),
  item<Cell>('The unit makes film for old cameras. Its market has been falling for years, and two rivals are much larger.', 'dog', 'cow', 'It is weak in a market without growth.'),
  item<Cell>('The market for iron trunks stands still. The unit is one of the smallest makers and takes up much of the directors’ time.', 'dog', 'question', 'Low share, no growth, and a burden on managers.'),
  item<Cell>('Year after year the same few people buy this unit’s wall clocks. A rival sells ten times as many in the same quiet market.', 'dog', 'cow', 'A low share in a market that does not grow.'),
];
/** Said in every question that sorts units without giving a line of its own. */
export const LINES = 'Share is high if the unit is larger than its largest rival. Growth of the market is high above 10% a year.';
const cell = {
  star: { label: CELL_NAME.star, means: 'A star leads a market that grows fast.' },
  question: { label: CELL_NAME.question, means: 'A question mark is small in a market that grows fast.' },
  cow: { label: CELL_NAME.cow, means: 'A cash cow leads a market that hardly grows.' },
  dog: { label: CELL_NAME.dog, means: 'A dog is small in a market that hardly grows.' },
};
const which = classifyTemplate<Cell>({
  id: 'S09.which-cell', conceptId: 'c4', difficulty: 'easy', items: CELL_ITEMS, cats: cell,
  ask: 'In which cell of the BCG matrix does the unit stand?', conventions: [LINES],
  hints: ['Does it lead its market? Does the market grow fast?'],
});

export const CELLS: Fact[] = [
  fact('A star earns well but may need all that it earns for its growth.', 'A star earns well and needs hardly any money.', 'Its market grows fast, and it must grow with it to stay first.'),
  fact('A star usually becomes a cash cow when the growth of its market slows down.', 'A star usually becomes a question mark when the growth of its market slows down.', 'It keeps its high share, and only the growth falls.'),
  fact('A question mark needs more cash than it earns.', 'A question mark earns more cash than it needs.', 'It is still small, so it earns little, but its fast-growing market demands much.'),
  fact('A question mark becomes a star if it wins the lead while its market still grows fast.', 'A question mark becomes a star if its market stops growing.', 'The missing thing is share, and winning it takes heavy investment.'),
  fact('Many question marks never become stars.', 'Every question mark becomes a star in the end.', 'For this reason a group should nurse several of them at a time.'),
  fact('A cash cow earns more cash than it needs.', 'A cash cow needs more cash than it earns.', 'It leads its market and, as growth is low, needs little new investment.'),
  fact('The surplus of cash cows can pay for question marks.', 'The surplus of question marks can pay for cash cows.', 'Money flows from the quiet market to the growing one.'),
  fact('A dog has a low share in a market with little or no growth.', 'A dog has a high share in a market with little or no growth.', 'It has neither the lead nor a growing market to hope for.'),
  fact('A dog can take up more time and money than it is worth.', 'A dog is the main source of cash of a group.', 'The usual advice is therefore to sell or close it, after checking its ties to other units.'),
  fact('A cash cow can turn into a dog if it loses its lead.', 'A cash cow can turn into a dog only if its market grows faster.', 'Its market is quiet already. Without a high share it has the marks of a dog.'),
  fact('A question mark whose market stops growing becomes a dog if it has not gained share.', 'A question mark whose market stops growing becomes a cash cow even if it has not gained share.', 'A low share in a quiet market is just what marks a dog.'),
  fact('A group needs new question marks from time to time.', 'A group with several cash cows never needs a question mark.', 'Stars and cows of today will fade. Those of tomorrow must be raised in good time.'),
];
const cells = factTemplate({ id: 'S09.true-of-the-cells', conceptId: 'c4', difficulty: 'medium', about: 'the cells of the BCG matrix', facts: CELLS, hints: ['Share brings cash, growth takes it.'] });
const cellStatements = statementsTemplate({ id: 'S09.statements-on-the-cells', conceptId: 'c4', difficulty: 'complex', about: 'the cells of the BCG matrix', facts: CELLS, hints: ['Share brings cash, growth takes it. What changes when the market calms down?'] });

// ---------------------------------------------------------------- c5

type Way = 'build' | 'hold' | 'harvest' | 'divest';
export const WAY_ITEMS = [
  item<Way>('Head office puts ₹ 80 crore into a small unit for battery packs. Profits do not matter for now; it is to overtake the market leader.', 'build', 'hold', 'Money goes in so that the share rises.'),
  item<Way>('The home-nursing unit doubles its branches and cuts prices to win clients from larger rivals, although it will lose money for two years.', 'build', 'harvest', 'Short-term profit is given up for a larger share.'),
  item<Way>('Out of its three small units in growing markets the group picks one and gives it all the money, so that it can become the first in its trade.', 'build', 'divest', 'The chosen unit is to gain share.'),
  item<Way>('The solar unit gets a second plant and a large campaign, so that it can move from the third place to the first.', 'build', 'hold', 'The aim is a larger share.'),
  item<Way>('The salt unit gets just enough for advertising and repairs to stay as far ahead as it is.', 'hold', 'harvest', 'The share is to stay as it is.'),
  item<Way>('The leading soap unit renews its packing and answers each campaign of its rivals, so that nobody takes customers from it.', 'hold', 'build', 'Its strong place is defended and not enlarged.'),
  item<Way>('The chalk unit replaces its worn-out machines one by one. The board wants its lead to last, since it feeds the group.', 'hold', 'harvest', 'It spends what is needed to keep its place.'),
  item<Way>('The scooter unit leads its market. The board tells it to grow just as fast as the market, no faster and no slower.', 'hold', 'build', 'Growth at the pace of the market keeps the share unchanged.'),
  item<Way>('The group stops all advertising and research for its hair oil and collects the profits for as long as loyal buyers remain.', 'harvest', 'divest', 'Cash is taken out, and a slow loss of share is accepted.'),
  item<Way>('No machine will be replaced in the trunk unit. It goes on working and sends all its cash to head office until the machines give up.', 'harvest', 'hold', 'The unit runs down while it gives cash.'),
  item<Way>('The unit for wall clocks raises its prices and drops its sales team. It knows that it will lose buyers, but it earns more this year.', 'harvest', 'divest', 'Money today is preferred to share tomorrow, and the unit is kept.'),
  item<Way>('The weak cable unit gets no more funds. Its costs are cut to the bone, and whatever it still earns goes to other units.', 'harvest', 'hold', 'The group draws cash and lets the unit shrink.'),
  item<Way>('The ribbon unit is sold to its largest rival, and the price goes into batteries.', 'divest', 'harvest', 'The group gives the unit up and uses the money elsewhere.'),
  item<Way>('Nobody wants to buy the loss-making camera film unit, so the group closes it and sells the building.', 'divest', 'harvest', 'The unit leaves the portfolio.'),
  item<Way>('Two of three small units in growing markets are sold to firms that can do more for them.', 'divest', 'build', 'The group parts with what it cannot bring to the top.'),
  item<Way>('The managers of the toy unit buy it from the group and carry it on as a firm of their own.', 'divest', 'hold', 'The unit no longer belongs to the group.'),
];
const way = classifyTemplate<Way>({
  id: 'S09.which-strategy', conceptId: 'c5', difficulty: 'medium', items: WAY_ITEMS,
  cats: {
    build: { label: 'Build', means: 'To build means to invest so that the share rises, even at the cost of present profit.' },
    hold: { label: 'Hold', means: 'To hold means to spend just enough to keep the share as it is.' },
    harvest: { label: 'Harvest', means: 'To harvest means to take out cash and spend little, even if the share falls.' },
    divest: { label: 'Divest', means: 'To divest means to sell or close the unit.' },
  },
  ask: 'Which strategy for the unit is this?',
  hints: ['Should the share rise, stay, or slowly fall, or does the unit leave the group?'],
});

export const ADVICE: Scene[] = [
  scene('A group has two cash cows, no star and no question mark. It is rich in cash. What should worry the board most?',
    'Nothing is growing up to follow the two cows', 'Cows fade in time. Part of their cash should go into new units in growing markets.',
    ['Cash cows cost more than they bring in', 'Took a cow for a question mark.', 'The two cows are the reason why the group is rich in cash.'],
    ['Both cows must be sold before they grow old', 'Took cows for dogs.', 'They still lead their markets and pay for what is new.'],
    ['Without a dog the portfolio is not complete', 'Wanted one unit in each cell.', 'Balance means cash and growth, not a unit in every cell.']),
  scene('A group has five units, and all are question marks. Each asks for ₹ 50 crore. There is ₹ 100 crore in all. What is the best advice?',
    'Back the one or two with the best chances', 'Share is won only with enough money. A little for each would bring none of them to the top.',
    ['Give each unit ₹ 20 crore, so that all are treated alike', 'Took fairness for strategy.', 'No unit gets what it needs, and all five are likely to stay small.'],
    ['Give nothing until one of them becomes a star', 'Waited for the result before the effort.', 'Without money no question mark can win share.'],
    ['Milk all five for cash, as they stand in growing markets', 'Took question marks for cows.', 'They earn little and need much.']),
  scene('A unit has a low share in a shrinking market and makes a small loss. But its bearings go into the pumps of the group’s star, and no one else makes them. What is the best advice?',
    'Keep it, or secure the bearings before it is sold', 'The unit has a tie to the star. To close it at once could stop the star.',
    ['Close it at once, as dogs have no place in a group', 'Followed the usual advice without a look at ties.', 'The star would have no bearings the next day.'],
    ['Build it up until it leads the shrinking market', 'Invested where nothing is to be won.', 'The lead in a shrinking market is worth little, and the group needs only the bearings.'],
    ['Call it a star too, as it works for one', 'Gave the unit another name.', 'Its own share and market decide the cell.']),
  scene('The leading unit in a quiet market asks for ₹ 200 crore to double its plant. Demand has not grown for six years. What is the best advice?',
    'Refuse, and use the cash where markets grow', 'In a market without growth a second plant would stand idle. The unit should be held, not built up.',
    ['Agree, as the unit has earned the money itself', 'Let each unit keep what it earns.', 'Its surplus belongs to the group, which should put it where it does most.'],
    ['Agree, as a leader must always grow', 'Forgot the market.', 'Growth would have to come from rivals, at a high price and for little gain.'],
    ['Sell the unit, as it asks for far too much', 'Punished the unit for its request.', 'It leads its market and feeds the group.']),
  scene('A star has been first in its market for ten years. This year growth has dropped from 25% to 3%, and its lead is as large as before. What should head office expect?',
    'It will need less money and give more', 'With high share and low growth the star has become a cash cow.',
    ['It will need more money to win back the growth', 'Took the growth of the market for the work of the unit.', 'The whole market has calmed down. One seller cannot bring its growth back.'],
    ['It has become a dog and should be sold soon', 'Looked at growth alone.', 'It still leads, and this is what separates a cow from a dog.'],
    ['It has turned into a question mark again', 'Mixed up the two axes.', 'A question mark has a low share in a fast-growing market. Here both are the other way round.']),
  scene('A group owns three stars and nothing else. Each earns ₹ 40 crore and needs ₹ 70 crore. Its bank lends no more. What is the main danger?',
    'The stars may run short of cash and fall back', 'Together they need ₹ 90 crore more than they earn, and no unit gives a surplus.',
    ['Stars leave so much cash that it lies idle', 'Took stars for cows.', 'Here each star needs more than it earns.'],
    ['Three leading units will compete with one another', 'Assumed that they share one market.', 'Nothing says so. The figures point to a lack of cash.'],
    ['None, as a set of stars is the best portfolio', 'Looked at growth and forgot the cash.', 'A set of growing units looks splendid, but someone has to pay for it.']),
  scene('Head office takes every rupee from its cash cow. The unit has had no new machine and no advertising for four years, and its lead is melting. What is going wrong?',
    'The cow is starved and will soon be a dog', 'To keep its lead, a cow also needs some money. Then it can give for many years.',
    ['Nothing, as a cow needs no money at all', 'Took “little” for “none”.', 'It needs little, but this little protects the lead.'],
    ['The unit should be built up like a question mark', 'Went from too little to too much.', 'Its market is quiet. It is enough to hold the share.'],
    ['The market has begun to grow too fast for it', 'Looked for the reason outside.', 'The unit loses because it gets nothing, not because the market grows.']),
  scene('A question mark has had large sums for eight years. It is still seventh, and the market is calming down. What is the best advice?',
    'Stop the funds and look for a buyer', 'The time in which share could be won cheaply is ending. If it stays small, it will be a dog.',
    ['Double the sums, as so much has already been spent', 'Let past spending decide.', 'What has been spent is gone. What counts is what more money could still achieve.'],
    ['Wait, as each question mark becomes a star in time', 'Took hope for a rule.', 'Many never do. Eight years have not moved this one.'],
    ['Take its large surplus and give it to the cows', 'Turned the flow of cash round.', 'It has no surplus. It has needed large sums.']),
  scene('Two units want ₹ 60 crore each, and only ₹ 60 crore is there. Unit A is a close second in a market that grows by 30%. Unit B is ninth in a market that grows by 2%. Who should get the money?',
    'A, as it could soon lead a growing market', 'A question mark close to the lead can become a star. In B’s market even success would bring little.',
    ['B, as the weaker unit needs the help more', 'Took need for promise.', 'Money should go where it brings a return for the group.'],
    ['Both, with ₹ 30 crore each to keep the peace', 'Split the money.', 'A may then miss the lead, and B still has nothing to win.'],
    ['B, as slow markets carry less risk', 'Looked at the risk alone.', 'The ninth seller in a quiet market has little to gain.']),
  scene('The manager of a cash cow keeps ₹ 90 crore in the unit’s own bank account “for bad times”. The group has a promising unit that lacks funds. What should head office do?',
    'Collect what the cow does not need, and pass it on', 'The surplus belongs to the group as a whole, and head office decides where it does most.',
    ['Leave it there, as the unit has earned it alone', 'Saw the unit as a firm of its own.', 'The units form a portfolio. The surplus of one is meant for the growth of another.'],
    ['Let the promising unit fail, as it cannot pay', 'Judged a young unit by its cash.', 'It is normal for such a unit to need more than it earns.'],
    ['Make the cow spend the money on a second plant', 'Preferred any use to a transfer.', 'A quiet market needs no second plant.']),
  scene('A dog earns ₹ 6 crore a year and needs ₹ 1 crore. A buyer offers ₹ 8 crore for it. It could go on like this for ten years. What is the best advice?',
    'Keep it for now, as it gives more than the price', 'Two years bring ₹ 10 crore, more than the offer. Not every dog has to go at once.',
    ['Sell it today, as every dog must be sold', 'Applied the rule without the figures.', 'The rule is only a starting point. Here the unit is worth more than the offer.'],
    ['Put ₹ 40 crore into it, as it still earns', 'Took a small surplus for a sign of growth.', 'Its market has no growth, so the money would hardly come back.'],
    ['Close it, so that the directors save time', 'Gave up a surplus for nothing.', 'If it is to go at all, the price of ₹ 8 crore is better than nothing.']),
  scene('A group’s chart shows one cow, two stars, three question marks and one dog. The cow gives ₹ 120 crore. The stars pay for themselves. Each question mark needs ₹ 60 crore. What fits the picture?',
    'Fund two question marks and give up the third', 'Two times ₹ 60 crore is just what the cow gives. The third would leave all three short.',
    ['Fund all three and take the rest from the stars', 'Drew cash from units that need it.', 'The stars just cover their own growth. To take from them would cost them the lead.'],
    ['Fund none of them, so that the cow keeps its cash', 'Saved where the future should be built.', 'Without new stars the group will fade together with its cow.'],
    ['Fund the dog, since it is weakest of all', 'Took need for promise.', 'The dog has no growing market to win.']),
];
const advice = sceneTemplate({ id: 'S09.advice-to-the-group', conceptId: 'c5', difficulty: 'complex', scenes: ADVICE, conventions: [LINES], hints: ['Who gives cash, who needs it, and who will lead tomorrow?'] });

// ---------------------------------------------------------------- c6

type Limit = 'market' | 'capital' | 'spirit' | 'ties';
export const LIMIT_ITEMS = [
  item<Limit>('A unit head calls the unit a leader. The market meant is “soap with rose scent in two districts”.', 'market', 'spirit', 'The market has been cut so small that the unit comes out on top.'),
  item<Limit>('One director counts only cinemas as rivals, another also counts phones and television. The same unit lands in two different cells.', 'market', 'ties', 'It is not clear what the market is.'),
  item<Limit>('Is growth of 7% high or low? In this trade nobody can say, but the unit’s cell depends on it.', 'market', 'capital', 'The words “high” and “low” leave room for argument.'),
  item<Limit>('A maker of shoes for India leaves out the cheap shoes from abroad and so reaches a “high” share.', 'market', 'spirit', 'A part of the market has been left out on purpose.'),
  item<Limit>('A group turns down a star’s wish for a plant, because its only cow gives too little this year. It does not even ask the banks, who would gladly lend.', 'capital', 'spirit', 'The group acts as if all money had to come from its own units.'),
  item<Limit>('“We need a cow before we can afford a question mark”, says the chair. Investors would buy new shares at once.', 'capital', 'market', 'The surplus of a cow is not the only source of money.'),
  item<Limit>('A group in a country with lively stock markets keeps a dull unit for its cash alone, although shares could be issued cheaply.', 'capital', 'ties', 'The idea of balance matters less where money can be raised outside.'),
  item<Limit>('A promising unit is given up, since “none of our other units can pay for it”. A week later its new owner gets a loan for it.', 'capital', 'market', 'A loan could have paid for the unit all along.'),
  item<Limit>('The people of the salt unit see all their profit go to others. “Why should we try hard?”, they ask.', 'spirit', 'capital', 'The unit is milked, and its people lose the will to work.'),
  item<Limit>('Since the unit was called a dog, good people leave it, and nobody brings new ideas. Now it really is hopeless.', 'spirit', 'market', 'The name has helped to bring about what it says.'),
  item<Limit>('A cow gets no money because “cows need none”. After three years it has lost its lead, just as the chart had foretold for some later day.', 'spirit', 'capital', 'The label led to a treatment that made the unit fade early.'),
  item<Limit>('Managers of a dog hide its new product from head office, as they expect no hearing anyway.', 'spirit', 'ties', 'The label has taken away their trust.'),
  item<Limit>('A group closes its small dairy, a dog. Afterwards its leading sweet unit has to buy milk at a much higher price.', 'ties', 'spirit', 'Another unit depended on the one that was closed.'),
  item<Limit>('The weak repair unit is sold. Buyers of the group’s leading pumps now wait weeks for a mechanic and turn to rivals.', 'ties', 'market', 'The two units served the same buyers together.'),
  item<Limit>('Two units share a warehouse and lorries. When one of them is sold as a dog, the cost of the other jumps.', 'ties', 'capital', 'The chart shows units side by side, but not what they share.'),
  item<Limit>('Shops took the group’s well-known tea because its slow-moving coffee came with it. Without the coffee they change the supplier.', 'ties', 'market', 'The sales of one unit hung on the other.'),
];
const limit = classifyTemplate<Limit>({
  id: 'S09.which-problem', conceptId: 'c6', difficulty: 'medium', items: LIMIT_ITEMS,
  cats: {
    market: { label: 'Market or limits are vague', means: 'This problem lies in where the market and the lines between high and low are drawn.' },
    capital: { label: 'Outside money is forgotten', means: 'This problem lies in the belief that growth can be paid for only by other units.' },
    spirit: { label: 'Labels harm the people and the unit', means: 'This problem lies in what the names “cow” and “dog” and the treatment that follows do to a unit.' },
    ties: { label: 'Links between units are overlooked', means: 'This problem lies in the loss that one unit suffers when another one goes.' },
  },
  ask: 'Which problem of the BCG matrix does this show most clearly?',
  hints: ['Is it about the market, the money, the people, or the other units?'],
});

export const LIMITS: Fact[] = [
  fact('The result of the matrix depends on how the market is defined.', 'The result of the matrix is the same however the market is defined.', 'A unit can be a leader in one district and tiny in the country.'),
  fact('A manager may be tempted to define the market narrowly.', 'A manager gains nothing from defining the market narrowly.', 'In a small market the unit looks large, and so it gets a better cell.'),
  fact('Growth can also be paid for with loans or new shares.', 'Growth can be paid for only with the surplus of cash cows.', 'The matrix pays little attention to money from outside the group.'),
  fact('The label “dog” can help to bring about the decline that it describes.', 'The label “dog” has no effect on the people of a unit.', 'People leave, money is withheld, and the unit fades faster than it had to.'),
  fact('Standard advice for a cell may not fit a particular unit.', 'Standard advice for a cell fits every unit in it.', 'A dog that gives cash, or one that serves a star, may be worth keeping.'),
  fact('The closing of one unit can harm another.', 'The closing of one unit never touches another.', 'Units may share buyers, parts, lorries or a name.'),
  fact('The matrix is easier to apply to units that have nothing to do with one another.', 'The matrix is easier to apply to units that live off one another.', 'Where there are no ties, a unit can be sold without harm to the rest.'),
  fact('Portfolio charts can look more exact than they are.', 'Portfolio charts are exact because they are drawn with figures.', 'Behind the figures stand choices: which market, which rival, which line.'),
  fact('Market share is only one sign of how strong a unit is.', 'Market share tells everything about how strong a unit is.', 'A small unit with a loyal group of buyers can earn more than a large one.'),
  fact('A cash cow that gets no money at all may lose its lead early.', 'A cash cow that gets no money at all keeps its lead for ever.', 'It needs little, but this little protects its share.'),
  fact('The stage of its life in which a market stands may be hard to tell.', 'The stage of its life in which a market stands is always clear.', 'A pause in growth can be the end of it, or only a bad year.'),
  fact('People can be moved between units as well as money.', 'Only money can be moved between the units of a group.', 'A good manager from a quiet unit may do more in a growing one.'),
];
const limitTf = tfTemplate({ id: 'S09.tf-limits', conceptId: 'c6', difficulty: 'medium', facts: LIMITS, hints: ['What does the chart leave out?'] });
const limitStatements = statementsTemplate({ id: 'S09.statements-on-limits', conceptId: 'c6', difficulty: 'complex', about: 'the limits of the BCG matrix', facts: LIMITS, hints: ['Think of the market, the money, the people and the ties between units.'] });

// ---------------------------------------------------------------- c7

type Side = 'industry' | 'unit';
export const SCREEN_ITEMS = [
  item<Side>('How large the whole market is', 'industry', 'unit', 'It is the same for every seller.'),
  item<Side>('How fast demand for the product grows', 'industry', 'unit', 'It describes the market and not one seller.'),
  item<Side>('How hard the firms of the trade fight', 'industry', 'unit', 'Rivalry touches all firms of the trade.'),
  item<Side>('How much profit is usual in the trade', 'industry', 'unit', 'The usual profit attracts or repels every firm.'),
  item<Side>('How strictly the law treats the trade', 'industry', 'unit', 'The law holds for all of its firms.'),
  item<Side>('How much money a new plant takes in this trade', 'industry', 'unit', 'Whoever wants to take part needs this money.'),
  item<Side>('How strongly sales in the trade swing with the seasons', 'industry', 'unit', 'The seasons touch every seller.'),
  item<Side>('How well known our brand is', 'unit', 'industry', 'The brand belongs to the unit.'),
  item<Side>('How large our share of the market is', 'unit', 'industry', 'The share shows how the unit stands against others.'),
  item<Side>('How low our cost per piece is beside that of rivals', 'unit', 'industry', 'It compares the unit with its rivals.'),
  item<Side>('How skilled our engineers are', 'unit', 'industry', 'The engineers work for the unit.'),
  item<Side>('How many shops carry our goods', 'unit', 'industry', 'The unit has built up this reach itself.'),
  item<Side>('How good our own product is', 'unit', 'industry', 'It is a strength or weakness of the unit.'),
  item<Side>('How modern our machines are', 'unit', 'industry', 'They belong to the unit.'),
];
const side = pickTemplate<Side>({
  id: 'S09.pick-the-axis', conceptId: 'c7', difficulty: 'medium', items: SCREEN_ITEMS,
  cats: {
    industry: { label: 'Industry attractiveness', means: 'It holds for every seller in the industry.', chosen: 'Took a point of the industry for one of the unit.' },
    unit: { label: 'Business strength', means: 'It shows how the unit stands against its rivals.', chosen: 'Took a point of the unit for one of the industry.' },
  },
  asks: { industry: 'Which of these helps to judge the **attractiveness of the industry** in the GE business screen?', unit: 'Which of these helps to judge the **strength of the unit** in the GE business screen?' },
  hints: ['Would the answer be the same for every firm of the trade?'],
});

export const SCREEN: Fact[] = [
  fact('The GE business screen has nine cells.', 'The GE business screen has four cells.', 'Each of its two axes has three steps: high, medium and low.'),
  fact('One axis of the GE business screen shows how attractive the industry is.', 'One axis of the GE business screen shows how old the unit is.', 'The other axis shows how strong the unit is in that industry.'),
  fact('The GE business screen uses several factors for each axis.', 'The GE business screen uses a single figure for each axis.', 'Market growth, for example, is only one of the points that make an industry attractive.'),
  fact('Factors of the GE business screen can be given different weights.', 'Factors of the GE business screen must all have the same weight.', 'What matters most in the trade should count for more in the score.'),
  fact('The GE business screen has a middle step on each axis.', 'The GE business screen knows only high and low.', 'Units of medium strength need not be pressed into an extreme cell.'),
  fact('A strong unit in an attractive industry should get funds for growth.', 'A strong unit in an attractive industry should be sold first.', 'Here money is most likely to earn a good return.'),
  fact('A weak unit in an unattractive industry is a case for harvesting or sale.', 'A weak unit in an unattractive industry is the first to get new funds.', 'Neither the industry nor the unit promises much.'),
  fact('A unit in the middle of the GE business screen calls for a choice from case to case.', 'A unit in the middle of the GE business screen must always be closed.', 'It may be worth funds for one good purpose, such as a single product.'),
  fact('The ratings in the GE business screen depend on judgement.', 'The ratings in the GE business screen are measured by a machine.', 'Two managers may give the same brand a 3 and a 5.'),
  fact('The GE business screen is more detailed than the BCG matrix but takes more work.', 'The GE business screen is less detailed than the BCG matrix and takes less work.', 'Many factors have to be chosen, weighted and rated.'),
  fact('Market share is one of several signs of strength in the GE business screen.', 'Market share plays no part in the GE business screen.', 'Brand, costs, skills and other points are looked at beside it.'),
  fact('Both the BCG matrix and the GE business screen join a look outside with a look inside.', 'Neither the BCG matrix nor the GE business screen looks at the market.', 'Growth and attractiveness lie outside, share and strength lie with the unit.'),
];
const screenFacts = factTemplate({ id: 'S09.true-of-the-screen', conceptId: 'c7', difficulty: 'medium', about: 'the GE business screen', facts: SCREEN, hints: ['Two axes, three steps on each, several factors behind every axis.'] });

export const wordTemplates: Template[] = atTwoMarks([portfolio, words, axes, which, cells, cellStatements, way, advice, limit, limitTf, limitStatements, side, screenFacts]);
