/** T03 word templates: kinds and measures of capacity, ways to change it, timing strategies, scale, and advice in cases. */
import type { Template } from '../api';
import { twoMarks } from '../C/C10.shared';
import { classifyTemplate, err, fact, factTemplate, item, pickTemplate, sceneTemplate, statementsTemplate, tfTemplate, type Fact, type Scene } from '../C/costing.shared';

type Kind = 'design' | 'effective' | 'actual' | 'licensed';
const kinds = classifyTemplate<Kind>({
  id: 'T03.which-capacity',
  conceptId: 'c1',
  difficulty: 'easy',
  cats: {
    design: { label: 'Design capacity', means: 'Design capacity is the largest output under ideal conditions, without any loss of time.' },
    effective: { label: 'Effective capacity', means: 'Effective capacity is what is left after usual losses, such as set-ups, breaks and maintenance.' },
    actual: { label: 'Actual output', means: 'Actual output is what was really made in a period.' },
    licensed: { label: 'Licensed capacity', means: 'Licensed capacity is the output that an authority permits.' },
  },
  ask: 'What does this figure describe?',
  hints: ['Is it a limit by design, a limit in daily work, a limit by law, or a result?'],
  items: [
    item('The maker’s plate on a press says 1,200 strokes an hour. No stop of any kind is allowed for.', 'design', 'effective', 'The plate gives the best the press can do in ideal conditions.'),
    item('An engineer reckons what a bakery’s oven could bake if it ran day and night with full trays and never stood still.', 'design', 'effective', 'The figure leaves no room for stops of any kind.'),
    item('On paper, a call centre with 40 seats could take 9,600 calls a day, with every seat taken and no pause between calls.', 'design', 'actual', 'Such a day exists on paper only. It is the upper limit.'),
    item('A planner takes the output of a loom at full speed and allows for shift changes, cleaning and planned repairs.', 'effective', 'design', 'The usual losses have been taken off.'),
    item('After tool changes and rest breaks, a workshop can count on 6.5 hours of each shift of 8 hours. The planner states the output that fits into 6.5 hours.', 'effective', 'actual', 'It is a limit under normal working conditions, and not yet a result.'),
    item('A clinic could see 60 patients a day. With time for records and cleaning, its manager plans for no more than 48.', 'effective', 'design', 'The 48 allow for work that cannot be avoided.'),
    item('A mix of products with many set-ups lets a paint works make at best 80 tonnes a day in practice.', 'effective', 'licensed', 'The mix of products and its set-ups limit what can be reached in practice.'),
    item('The counter at the end of a bottling line shows 41,300 bottles for Tuesday.', 'actual', 'effective', 'It counts what has been made.'),
    item('Because two workers were ill and a belt tore, a line finished 730 units last week.', 'actual', 'effective', 'It is the result of one week, with all its troubles.'),
    item('The stock clerk took 2,150 finished chairs into the store in March.', 'actual', 'design', 'These chairs were really made.'),
    item('The pollution board allows a dye works to make up to 600 tonnes a year.', 'licensed', 'design', 'The limit comes from an authority and not from the machines.'),
    item('A distillery’s plant could make more, but its permit stops at 9 lakh litres a year.', 'licensed', 'effective', 'The permit sets the limit.'),
    item('The order that approves an explosives works names the largest quantity it may make in a year.', 'licensed', 'actual', 'An authority has set the figure as a condition.'),
  ],
});

type Measure = 'input' | 'output';
const measures = pickTemplate<Measure>({
  id: 'T03.input-or-output-measure',
  conceptId: 'c1',
  difficulty: 'easy',
  cats: {
    input: { label: 'Input measure', means: 'An input measure counts resources.' },
    output: { label: 'Output measure', means: 'An output measure counts finished work.' },
  },
  asks: {
    input: 'Three of these state capacity by what is **turned out**. Which one states it by the **resources** that are there?',
    output: 'Three of these state capacity by the **resources** that are there. Which one states it by what is **turned out**?',
  },
  hints: ['Does it count work that is finished, or the means to do it?'],
  items: [
    item('A hospital: number of beds', 'input', 'output', 'Beds are a resource. Patients cured would be output.'),
    item('A repair shop: machine hours available in a week', 'input', 'output', 'Hours are there to be used for very different jobs.'),
    item('An airline: seats multiplied by kilometres flown', 'input', 'output', 'It shows the places on offer, and not the passengers carried.'),
    item('A theatre: number of seats', 'input', 'output', 'Seats are there whether or not they are sold.'),
    item('A warehouse: cubic metres of space', 'input', 'output', 'Space is the resource of a warehouse.'),
    item('A consulting firm: hours of its advisers', 'input', 'output', 'Each case differs, so the hours are counted.'),
    item('A farm: hectares under the plough', 'input', 'output', 'Land is what goes in. The harvest is what comes out.'),
    item('A sugar mill: tonnes of sugar a day', 'output', 'input', 'Sugar is the finished product. One main product makes this measure easy.'),
    item('A car works: cars finished in a shift', 'output', 'input', 'Finished cars are counted.'),
    item('A power station: units of electricity sent out in a day', 'output', 'input', 'Electricity is what it turns out.'),
    item('A steel plant: tonnes of steel a year', 'output', 'input', 'The product is counted by its weight.'),
    item('A brewery: litres filled in a week', 'output', 'input', 'The litres filled are the finished product.'),
    item('A cement works: bags packed in an hour', 'output', 'input', 'Packed bags are finished goods.'),
    item('A mint: coins struck in a day', 'output', 'input', 'The coins are the finished product.'),
  ],
});

type Way = 'soon' | 'late';
const ways = pickTemplate<Way>({
  id: 'T03.ways-to-change-capacity',
  conceptId: 'c6',
  difficulty: 'easy',
  cats: {
    soon: { label: 'Short term', means: 'It works within days or weeks.' },
    late: { label: 'Long term', means: 'It takes many months or years.' },
  },
  asks: {
    soon: 'Which of these can bring more capacity within a **few weeks**?',
    late: 'Which of these belongs to **long-term** capacity planning?',
  },
  hints: ['How long does it take until the first extra unit comes out, and how long does the choice bind?'],
  items: [
    item('Working two hours of overtime a day', 'soon', 'late', 'The same people and machines work longer, from tomorrow if need be.'),
    item('Giving some orders to a subcontractor who has free machines', 'soon', 'late', 'The other firm’s capacity stands ready.'),
    item('Hiring trained temporary staff for the evening', 'soon', 'late', 'Trained hands can start within days and leave again after the peak.'),
    item('Renting two more fork-lift trucks', 'soon', 'late', 'They can be hired and given back quickly.'),
    item('Moving workers from a quiet department to a busy one', 'soon', 'late', 'People who know both kinds of work can change at once.'),
    item('Putting off planned repairs until the rush is over', 'soon', 'late', 'It frees machine hours at once, though not for long.'),
    item('Drawing on goods made for stock in the quiet months', 'soon', 'late', 'The stock is there. It serves like capacity stored up.'),
    item('Building a second works near a new market', 'late', 'soon', 'Land, building and machines take years.'),
    item('Developing a new process with twice the speed', 'late', 'soon', 'Research and trials take years, and the result is not certain.'),
    item('Ordering a rolling mill that is built to measure', 'late', 'soon', 'Such a mill is designed, built and set up over years.'),
    item('Closing one of three works for good', 'late', 'soon', 'The step cannot be taken back and binds the firm for years.'),
    item('Buying a rival with its factories', 'late', 'soon', 'It takes many months of talks and checks, and it binds the firm for years.'),
    item('Moving the whole production to another state', 'late', 'soon', 'A site has to be found, built and staffed first.'),
  ],
});

type Plan = 'lead' | 'lag' | 'match' | 'level';
const timing = classifyTemplate<Plan>({
  id: 'T03.name-the-strategy',
  conceptId: 'c5',
  difficulty: 'medium',
  cats: {
    lead: { label: 'Lead: capacity before demand', means: 'A lead strategy adds capacity before the demand is there.' },
    lag: { label: 'Lag: capacity after demand', means: 'A lag strategy adds capacity only when demand has already gone beyond it.' },
    match: { label: 'Match: small steps along with demand', means: 'A matching strategy adds small amounts of capacity as demand grows.' },
    level: { label: 'Level: steady capacity, with stock as a buffer', means: 'With level capacity, output stays the same all year. Stock takes up the swings of demand.' },
  },
  ask: 'Which capacity strategy is this?',
  hints: ['What comes first here: the capacity or the demand?'],
  items: [
    item('A chain of gyms opens large halls in new suburbs before many people have moved there, so that no rival will.', 'lead', 'match', 'The halls stand before the customers come.'),
    item('A maker of solar cells builds a works for twice its present sales, as it expects them to double.', 'lead', 'lag', 'The capacity is there first, and demand is expected to follow.'),
    item('A mobile network puts up masts for the traffic of three years ahead, as a lost customer rarely comes back.', 'lead', 'match', 'Spare capacity is held on purpose, ahead of demand.'),
    item('A tile maker orders a new kiln only after it has turned customers away for a whole year.', 'lag', 'lead', 'Demand was above capacity before anything was added.'),
    item('A printer waits until every press runs day and night and orders are being lost. Only then does the printer buy another press.', 'lag', 'match', 'The purchase follows proven demand. It keeps machines busy, at the price of lost orders.'),
    item('A careful board approves a new line only when present demand would fill it at once.', 'lag', 'lead', 'The new line comes after the demand for it.'),
    item('A bus company adds two or three buses in each season, close behind the number of passengers.', 'match', 'lead', 'Capacity grows in small steps with demand.'),
    item('A software firm rents a few more servers each month as new users sign up.', 'match', 'lag', 'Rented servers let capacity follow demand in small steps.'),
    item('A tailoring firm adds one sewing table at a time, sometimes a little early and sometimes a little late.', 'match', 'lag', 'On average, the small steps keep pace with demand.'),
    item('A maker of heaters turns out 500 a day all year. The store fills in summer and empties in winter.', 'level', 'match', 'Output is steady, and stock takes up the season.'),
    item('A maker of umbrellas keeps the same staff all year and builds up stock before the rains.', 'level', 'lead', 'Staff and output stay level. No capacity is added.'),
    item('A maker of firecrackers works at the same pace from January on and sells nearly all of it before Diwali.', 'level', 'match', 'Production does not follow the season. Stock does.'),
  ],
});

const USE_FACTS: Fact[] = [
  fact('Utilisation compares actual output with design capacity.', 'Utilisation compares actual output with effective capacity.', 'It asks how much of the full design is used. The comparison with effective capacity is called efficiency.'),
  fact('Efficiency compares actual output with effective capacity.', 'Efficiency compares effective capacity with design capacity.', 'It asks how well the works did after the usual losses were allowed for.'),
  fact('Utilisation cannot be higher than efficiency for the same output.', 'Utilisation is higher than efficiency for the same output.', 'Both have the same output on top, and design capacity is not smaller than effective capacity.'),
  fact('A works can have a high efficiency and a low utilisation at the same time.', 'A works with a high efficiency has a high utilisation as well.', 'If set-ups and repairs take much time, effective capacity is low, and reaching it does not use much of the design.'),
  fact('To raise efficiency alone does little if effective capacity is low.', 'If effective capacity is low, higher efficiency can bring output up to design capacity.', 'Effective capacity is a limit for normal work. To lift output further, the usual losses themselves must shrink.'),
  fact('Shorter set-ups raise effective capacity.', 'Shorter set-ups raise design capacity.', 'Design capacity knows no set-ups. Hours saved on them become hours for making goods.'),
  fact('A utilisation of 100% is a poor target where demand jumps about.', 'A utilisation of 100% is the best target where demand jumps about.', 'Without spare capacity, each jump leads to queues, delay and lost orders.'),
  fact('Capacity cushion and average utilisation add up to 100%.', 'Capacity cushion and average efficiency add up to 100%.', 'The cushion is the part of the capacity that stays free on average.'),
  fact('A wide mix of products usually lowers effective capacity.', 'A wide mix of products usually raises effective capacity.', 'Each change of product costs set-up time and care.'),
  fact('Better maintenance can raise effective capacity without a new machine.', 'Effective capacity can be raised only by buying machines.', 'Fewer breakdowns and shorter stops give more running hours.'),
  fact('Uneven quality of materials can lower what a works really turns out.', 'Uneven quality of materials has no bearing on what a works turns out.', 'Bad material leads to stops, scrap and work done twice.'),
  fact('Skill and training of the staff belong to the factors that decide effective capacity.', 'Skill and training of the staff belong to the factors that decide design capacity only.', 'People who know their work lose less time and spoil less. Ideal conditions take such skill for granted.'),
];

const SCALE_FACTS: Fact[] = [
  fact('Economies of scale mean that a unit costs less as the plant and its output grow.', 'Economies of scale mean that total cost falls as the plant and its output grow.', 'Total cost still rises, but more slowly than output, so the cost of a unit falls.'),
  fact('The best operating level is the output with the lowest cost of a unit.', 'The best operating level is the largest output that a plant can reach.', 'Beyond the best level, overtime, wear and confusion make each unit dearer.'),
  fact('Diseconomies of scale may come from longer lines of command in a very large works.', 'Diseconomies of scale come from sharing fixed cost among more units.', 'Control and communication get harder with size. Sharing fixed cost lowers the cost of a unit.'),
  fact('Two works of medium size may be cheaper than one that is too large.', 'One large works is cheaper than two of medium size whatever the size.', 'Each of the two can run at its best level, while the giant suffers from diseconomies.'),
  fact('Capacity often comes in large chunks, such as a whole kiln.', 'Capacity can be bought in exactly the amount that demand calls for.', 'Half a kiln cannot be bought. So after each purchase, some capacity is idle for a while.'),
  fact('A focused works with few products can have low costs without being very large.', 'A works can have low costs only if it makes a wide range of products.', 'Fewer set-ups and more practice make up for size.'),
  fact('Buying materials in bulk is one source of economies of scale.', 'Buying materials in bulk is one source of diseconomies of scale.', 'Larger orders bring lower prices and lower cost of ordering for each unit.'),
  fact('In a fall of demand, a large plant with high fixed cost suffers more than a small one.', 'In a fall of demand, a large plant with high fixed cost suffers less than a small one.', 'Fixed cost goes on in full while fewer units carry it.'),
  fact('Flexible machines and staff let a firm shift capacity from one product to another.', 'Flexible machines and staff matter only to a firm with a single product.', 'Where people and machines can do several jobs, a weak product makes room for a strong one.'),
  fact('In the early life of a product, small steps of capacity limit the risk.', 'In the early life of a product, the largest plant limits the risk.', 'Nobody knows yet whether the product will sell. A small step is a small loss.'),
  fact('In the decline of a product, spare capacity may be sold or used for something else.', 'In the decline of a product, more capacity should be added to win demand back.', 'Demand is leaving the product as a whole, so idle machines must find other work.'),
  fact('Subcontracting saves investment, but the firm gives up some control over quality and time.', 'Subcontracting gives the firm more control over quality and time, at the price of investment.', 'The other firm owns the machines and also decides how it runs them.'),
];

const LINE_FACTS: Fact[] = [
  fact('An hour lost at the bottleneck is an hour lost for the whole line.', 'An hour lost at the bottleneck can be made up at the other stages.', 'Nothing gets past the bottleneck faster than it can work, and it has no spare time.'),
  fact('An hour saved at a stage with spare capacity adds nothing to the output of the line.', 'An hour saved at a stage with spare capacity adds an hour of output to the line.', 'Units would only wait longer in front of the bottleneck.'),
  fact('When a bottleneck is widened, another stage may become the bottleneck.', 'When a bottleneck is widened, the output of the line grows by the whole gain of that stage.', 'The line then runs at the pace of the next slowest stage.'),
  fact('Running a stage before the bottleneck flat out builds up stock between the stages.', 'Running a stage before the bottleneck flat out raises the output of the line.', 'What the bottleneck cannot take has to wait in front of it.'),
  fact('System efficiency compares actual output with the capacity of the slowest stage.', 'System efficiency compares actual output with the average capacity of all stages.', 'The slowest stage sets what the line as a whole can do.'),
  fact('A firm that must not turn customers away needs a larger capacity cushion.', 'A firm that must not turn customers away needs a smaller capacity cushion.', 'A hospital or a fire brigade must be able to serve a sudden rush.'),
  fact('A small cushion suits works with very costly machines and steady demand.', 'A small cushion suits works with cheap machines and demand that jumps about.', 'Idle costly machines eat up profit, and steady demand needs little reserve.'),
  fact('A lead strategy fits best where a lost customer costs far more than idle capacity.', 'A lead strategy fits best where idle capacity costs far more than a lost customer.', 'It accepts idle machines so that nobody is sent away.'),
  fact('A lag strategy keeps machines busy but may lose customers to rivals.', 'A lag strategy keeps machines idle but loses no customers to rivals.', 'Capacity comes only after demand has outgrown it, so machines are full and some orders go elsewhere.'),
  fact('With level capacity, a firm needs goods that can be stored.', 'With level capacity, a firm needs goods that go bad quickly.', 'Output of the quiet months is sold in the busy ones, so it must keep.'),
  fact('The number of machines worked out by calculation is rounded up, not to the nearest whole.', 'The number of machines worked out by calculation is rounded to the nearest whole.', 'If 6.2 machines are needed, six would leave part of the work undone.'),
  fact('Smaller batches mean more set-ups and so a need for more machine hours.', 'Smaller batches mean fewer set-ups and so a need for fewer machine hours.', 'Each batch needs its own set-up, and small batches are many.'),
];

const SCENES: Scene[] = [
  {
    stem: 'A line has three stages with capacities of 90, 60 and 100 units an hour. The manager has money to speed up one stage by 20 units an hour. Which stage, and what will the line do then?',
    correct: 'The second stage: the line then does 80 an hour',
    wrong: [
      err('The first stage: the line then does 110 an hour', 'Speeded up a stage that already waits for work.', 'The second stage would still let only 60 units an hour through.', true),
      err('The third stage: the line then does 120 an hour', 'Took the end of the line for its limit.', 'The last stage can only finish what the second one passes on.'),
      err('Any stage: the line then does 90 an hour', 'Averaged the stages.', 'A line runs at the pace of its slowest stage.'),
    ],
    why: 'The second stage is the bottleneck. With 80 units an hour, it is still the slowest stage, so the line gains the full 20.',
  },
  {
    stem: 'A works reaches 95% of its effective capacity, but this is only 55% of its design capacity. Where should the manager look first for more output?',
    correct: 'At the usual losses, such as set-ups and planned stops',
    wrong: [
      err('At the workers, who should come closer to the plan', 'Took low utilisation for poor work.', 'They already reach 95% of what is possible with the present losses.', true),
      err('At the sales staff, who should bring in more orders', 'Took the gap for a lack of demand.', 'The works runs near its practical limit, so it has work enough.'),
      err('At a second works, as this one is full', 'Went for new buildings at once.', 'Almost half of the design capacity is lost each day. It is cheaper to win some of it back.'),
    ],
    why: 'Efficiency is high, so the works does what it can within its limits. The limits are the problem: about 42 of 100 designed units are lost to stops that are taken for granted.',
  },
  {
    stem: 'A maker of cakes gets a rush of orders for ten days before Christmas. It can bake 20% less than is wanted. What fits best?',
    correct: 'Overtime and temporary helpers for these ten days',
    wrong: [
      err('A second bakery, ready by next autumn', 'Answered a short peak with a long-term step.', 'It would come too late for this year and stand idle for most of the next.', true),
      err('Cakes baked for stock in September', 'Used stock as a buffer for goods that do not keep.', 'Fresh cakes cannot wait for three months.'),
      err('No change, as the average of the year is within capacity', 'Looked at the average only.', 'Customers who want a cake at Christmas will not wait until January.'),
    ],
    why: 'The gap lasts for days, so a step that can be ended after days fits it. Overtime and helpers cost more an hour, but only for ten days.',
  },
  {
    stem: 'Demand for a medicine is certain to grow for ten years. A shortage could cost lives, and the plant is cheap compared with the price of the medicine. When should capacity be added?',
    correct: 'Ahead of demand, with a comfortable cushion',
    wrong: [
      err('After demand has filled the present plant', 'Chose to lag behind demand.', 'That means a time of shortage before each step, and here a shortage is the worst case.', true),
      err('Only when a rival adds capacity', 'Followed a rival.', 'What patients need does not depend on what a rival does.'),
      err('Never: overtime can fill the gap for good', 'Used a short-term step for lasting growth.', 'Ten years of growth cannot be met with longer hours.'),
    ],
    why: 'Idle capacity costs little here, and shortage costs much. So the firm should lead demand.',
  },
  {
    stem: 'A shipyard’s cranes and docks cost hundreds of crores. Orders are known two years ahead and vary little. How large a cushion should it keep?',
    correct: 'A small one, as idle docks are dear and orders are known',
    wrong: [
      err('A large one, as every order must be met at once', 'Reasoned as for a fire brigade.', 'Ships are ordered years ahead, so there is no sudden rush.', true),
      err('None at all, as each dock must be in use every day', 'Left no room for repairs and delays.', 'Even steady work brings some surprises. A small reserve pays.'),
      err('Half of the capacity, as is usual for heavy industry', 'Looked for a fixed rule.', 'The right cushion depends on the cost of idleness and on how demand moves.'),
    ],
    why: 'Costly equipment speaks for a small cushion, and so does demand that is steady and known early.',
  },
  {
    stem: 'A firm needs 6.1 machines by calculation, after a cushion of 15%. One machine costs ₹ 90 lakh. The production head wants to avoid the seventh machine. What is worth looking at first?',
    correct: 'Whether shorter set-ups or some overtime can cover the 0.1',
    wrong: [
      err('Nothing: 6.1 has to be rounded up to 7 at any price', 'Followed the rule without looking at the cost.', 'The rule holds for the hours as planned, but hours can be found at far less than ₹ 90 lakh.', true),
      err('Nothing: 6.1 is close to 6, so it can be rounded down', 'Rounded to the nearest whole.', 'Without any other step, the cushion would shrink. Somebody has to decide that knowingly.'),
      err('Whether the demand forecast can be cut to fit six machines', 'Changed the forecast to suit the plan.', 'Demand does not follow the number of machines.'),
    ],
    why: 'A tenth of a machine is a small gap. Shorter set-ups, a slightly smaller cushion or overtime may close it at little cost.',
  },
  {
    stem: 'An extension would let a firm sell 5,000 units more than today. Its report shows the profit on all 45,000 units that would then be sold, and calls this the gain of the extension. What is wrong?',
    correct: 'Only the 5,000 extra units and extra costs belong to it',
    wrong: [
      err('Nothing: all 45,000 units come out of the extended works', 'Credited the extension with present sales.', 'Without it, 40,000 units would be sold as well.', true),
      err('Depreciation on the old works should be added to its cost', 'Added a cost that does not change.', 'The old works is there with or without the extension.'),
      err('The gain should be shown for each unit and not in total', 'Looked at the form of the figure.', 'A figure for each unit would still rest on units that are sold anyway.'),
    ],
    why: 'A step is judged by what it changes. The base case is the firm without the extension, which goes on selling 40,000 units.',
  },
  {
    stem: 'A school-bag maker adds sewing machines, but output does not rise. Heaps of sewn bags lie in front of the one table where handles are riveted on. What explains it?',
    correct: 'Riveting is the bottleneck, not sewing',
    wrong: [
      err('The new sewing machines are too slow', 'Blamed the stage that was speeded up.', 'The heaps show that sewing turns out more than can be used.', true),
      err('The sewing staff work against the new machines', 'Looked for a fault in people.', 'They sew more than the next stage can take.'),
      err('Demand for school bags has fallen', 'Took a jam in the works for a lack of orders.', 'Bags wait for riveting and not for buyers.'),
    ],
    why: 'Work piles up in front of the slowest stage. Until riveting is speeded up, more sewing only makes the heap larger.',
  },
  {
    stem: 'A firm sees demand growing by 3,000 units a year for sure. It can add one large line of 15,000 units, or lines of 5,000 units that cost 10% more for each unit of capacity. Which point speaks for the small lines?',
    correct: 'Less money is tied up in idle machines, and less is at risk',
    wrong: [
      err('Each unit of capacity costs less to buy', 'Turned the figures round.', 'The small lines cost 10% more for each unit of capacity.', true),
      err('The firm needs no forecast of demand any more', 'Expected too much of small steps.', 'Each step still has to be ordered in time.'),
      err('Demand would grow more slowly with small lines', 'Thought that the size of a line drives demand.', 'Demand grows by 3,000 units a year in both cases.'),
    ],
    why: 'The large line would be idle in part for five years. Small steps cost more to buy but follow demand closely and can be stopped if the forecast proves wrong.',
  },
  {
    stem: 'A restaurant is full on Friday and Saturday and nearly empty from Monday to Wednesday. Building a second room would cost a great deal. What should be tried first?',
    correct: 'Moving some demand, with lower prices early in the week',
    wrong: [
      err('Building the room, as guests are turned away on two days', 'Built for the peak alone.', 'The room would stand empty on most days.', true),
      err('Cooking the meals of Friday on Tuesday, for stock', 'Used stock where nothing can be stored.', 'A meal and a free table cannot be kept for three days.'),
      err('Closing on Friday, so that all days are alike', 'Threw away the best day.', 'Guests of Friday would go to another restaurant.'),
    ],
    why: 'Capacity and demand can be brought together from both sides. A service cannot be stored, so it pays to shift demand to the quiet days.',
  },
  {
    stem: 'One machine costs ₹ 4 lakh a month and can make 5,000 units. Each unit leaves a contribution of ₹ 70. The owner says that sales of 5,800 units would cover the cost. What was overlooked?',
    correct: 'One machine stops at 5,000 units, so it cannot break even',
    wrong: [
      err('Nothing: ₹ 4 lakh ÷ ₹ 70 is about 5,715 units', 'Did not ask who makes these units.', 'The machine can make only 5,000. A second one would bring a new fixed cost.', true),
      err('The price should have been used, and not the contribution', 'Divided by the wrong figure.', 'Part of the price goes to variable cost. Only the contribution pays for the machine.'),
      err('Fixed cost of a machine falls as more units are made', 'Mixed up total and unit cost.', 'The total stays at ₹ 4 lakh. Only the share of each unit falls.'),
    ],
    why: 'At 5,000 units, the contribution is ₹ 3.5 lakh, less than ₹ 4 lakh. More units need a second machine, and then the break-even output has to be worked out afresh.',
  },
  {
    stem: 'A phone maker can choose a plant for one model with a low cost of a unit, or a plant that can change between models at 6% more a unit. Models last about a year in the market. Which reasoning is sound?',
    correct: 'The flexible plant may pay, as it can follow the next model',
    wrong: [
      err('The single-model plant pays, as it is cheaper for each unit', 'Looked at the first year only.', 'After a year, it may stand idle or need a costly rebuild.', true),
      err('Both are equal, as they have the same capacity', 'Looked at quantity only.', 'What a plant can make next year matters as much as how much it makes.'),
      err('Neither: capacity should wait until models last longer', 'Waited for a change that may not come.', 'Without a plant, there is nothing to sell in the meantime.'),
    ],
    why: 'Where products change fast, the power to change is worth money. It is paid for with 6% a unit and returned when the next model comes.',
  },
];

export const wordTemplates: Template[] = [
  ...([
    kinds,
    measures,
    ways,
    timing,
    factTemplate({ id: 'T03.true-use-of-capacity', conceptId: 'c2', difficulty: 'medium', about: 'the use of capacity', facts: USE_FACTS, hints: ['Think of a works designed for 100 units that can count on 80 and makes 72.'] }),
    statementsTemplate({ id: 'T03.three-statements-capacity', conceptId: 'c5', difficulty: 'complex', about: 'lines, cushions and strategies', facts: LINE_FACTS, hints: ['Picture the slowest stage, and what waits in front of it.'] }),
    sceneTemplate({ id: 'T03.advice-on-capacity', conceptId: 'c7', difficulty: 'complex', scenes: SCENES, hints: ['What limits the output here, and for how long?'] }),
  ] as Template[]).map(twoMarks as (t: Template) => Template),
  tfTemplate({ id: 'T03.tf-scale', conceptId: 'c6', difficulty: 'medium', facts: SCALE_FACTS, hints: ['What happens to the cost of one unit?'] }) as unknown as Template,
];
