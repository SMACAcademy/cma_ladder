/** K25 word templates: choices of trigger points (c2), what speaks against the method (c1), terms (c3), conversion cost (c4), what the books no longer show (c6), and cases (c7). */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, type Fact, type Scene } from '../C/costing.shared';
import { twoMarks } from './K22.shared';

type Points = 'both' | 'late' | 'finish' | 'sale';
const points = classifyTemplate<Points>({
  id: 'K25.which-trigger-points',
  conceptId: 'c2',
  difficulty: 'easy',
  cats: {
    both: { label: 'Purchase of material, and completion', means: 'With these points material is booked on arrival, and conversion cost joins it when units are finished.' },
    late: { label: 'Purchase of material, and sale', means: 'With these points material is booked on arrival, and nothing more happens until units are sold.' },
    finish: { label: 'Completion alone', means: 'With this point nothing is booked on arrival. Finished units enter the books at full standard cost.' },
    sale: { label: 'Sale alone', means: 'With this point the books keep no stock account of any kind.' },
  },
  ask: 'At which trigger points does this firm book its costs?',
  hints: ['Is material booked when it arrives? At which event does conversion cost join the goods?'],
  items: [
    item('The books show two stock accounts: one for raw and in process material, and one for finished goods.', 'both', 'late', 'Material enters at the purchase. Finished goods have an account of their own, so completion is booked too.'),
    item('Suppliers are credited on the day of delivery. Labour and overhead are charged to goods as they leave the line.', 'both', 'finish', 'The delivery is the first point, and the end of the line the second.'),
    item('Parts in the store stand in the books at cost, and goods in the warehouse at full standard cost.', 'both', 'late', 'Parts are booked on arrival. Full cost in the warehouse means that conversion cost joined at completion.'),
    item('At completion, raw and in process is credited, and finished goods are debited with material and conversion cost.', 'both', 'finish', 'The credit shows that the material was booked before, at its purchase.'),
    item('One stock account holds the material of parts, of units on the line and of goods in the warehouse.', 'late', 'both', 'Goods in the warehouse still stand at material cost, so only their sale brings the conversion cost.'),
    item('Deliveries are booked. When units come off the line, no entry is made, although many of them wait for a buyer.', 'late', 'both', 'After the purchase, the next event in the books is the sale.'),
    item('Goods in the warehouse are carried at the cost of their material only.', 'late', 'sale', 'The material was booked on arrival, and conversion cost waits for the sale.'),
    item('A sale debits cost of goods sold at full standard cost. The credits go to material stock and to conversion cost.', 'late', 'sale', 'Material stock can be credited only if the purchase was booked.'),
    item('The only stock account is finished goods. It carries units at full standard cost.', 'finish', 'both', 'Parts in the store are not in the books, so purchases are no trigger point.'),
    item('When units are finished, one entry debits finished goods and credits suppliers and conversion cost.', 'finish', 'both', 'Suppliers are credited only now, so nothing was booked on delivery.'),
    item('A bolt enters the books on the day when the machine that holds it is finished.', 'finish', 'sale', 'Nothing happens at the purchase, and the sale is not awaited.'),
    item('The month ends with 900 finished units in the books. The parts in the store are on a list of the storekeeper only.', 'finish', 'late', 'Finished units are booked and parts are not.'),
    item('The books hold no stock account at all.', 'sale', 'finish', 'All cost goes straight to cost of goods sold.'),
    item('One entry debits cost of goods sold and credits suppliers and conversion cost.', 'sale', 'late', 'Suppliers are credited when the goods are sold, so nothing was booked before.'),
    item('Finished goods in the warehouse leave no trace in the books, not even at material cost.', 'sale', 'late', 'If purchases were booked, the material at least would show.'),
    item('A part enters the books when a customer takes the product that holds it.', 'sale', 'finish', 'Neither its arrival nor the end of the line is booked.'),
  ],
});

type Against = 'slow' | 'bill' | 'order' | 'fits';
const against = classifyTemplate<Against>({
  id: 'K25.does-it-fit-this-firm',
  conceptId: 'c1',
  difficulty: 'easy',
  cats: {
    fits: { label: 'Nothing: the method fits well', means: 'It fits where like goods pass quickly, little stock is kept and the standard can be trusted.' },
    slow: { label: 'Goods stay in process for a long time', means: 'Then much cost lies in unfinished goods for months, and the books do not show it.' },
    bill: { label: 'The bill of materials cannot be trusted', means: 'Then the output says little about the material that was really used.' },
    order: { label: 'Each order needs its own record of cost', means: 'Then no standard cost of a unit exists from which one could work back.' },
  },
  ask: 'What speaks most against backflush accounting in this firm?',
  hints: ['Ask three things. How long is a unit in the works? Is the recipe right and kept? Are the units alike?'],
  items: [
    item('A bakery turns flour into bread in five hours and sells it on the same day. The recipe is fixed, and the flour is weighed by a machine.', 'fits', 'bill', 'Short time, no stock and a recipe that is kept.'),
    item('A works puts table fans together in three hours. Parts come each morning, and the parts list is compared with real use every week.', 'fits', 'slow', 'Short time, little stock and a list that is checked.'),
    item('A plant fills water into bottles of one size. The bottles leave on the same evening, and hardly one is damaged.', 'fits', 'order', 'All units are alike, and what goes in is known.'),
    item('Two lines make plugs and sockets all day. Shops take them away each evening, and the use of brass agrees with the standard month after month.', 'fits', 'bill', 'The goods flow, and the standard has proved itself.'),
    item('A yard builds one type of ferry by a fixed parts list. Each ferry takes fourteen months.', 'slow', 'order', 'The list is sound, but work of many months would not be in the books.'),
    item('A dairy makes one kind of hard cheese by a strict recipe. It ripens for ten months before it can be sold as finished.', 'slow', 'bill', 'The recipe is kept. The cheese on the shelves is ten months of output.'),
    item('A firm makes pianos of a single model. The wood is glued, dried and tuned over a year, always with the same material.', 'slow', 'order', 'All pianos are alike, but a year of work is always in process.'),
    item('A maker of brandy fills the same mixture each week. It stays in casks for four years.', 'slow', 'bill', 'Four years of output would lie in casks and not in the books.'),
    item('A foundry finishes its standard rings within a day. Between 5% and 20% of them are thrown away, and nobody writes it down.', 'bill', 'slow', 'The number of good rings does not show how much metal was melted.'),
    item('A firm puts radios together in an hour. Its engineers change parts every week, and the parts list follows a month later.', 'bill', 'order', 'For a month the books take out parts that are no longer used.'),
    item('A sewing shop makes one shirt in one size, in 40 minutes. The width of the cloth changes from roll to roll, and so does the cloth for a shirt.', 'bill', 'order', 'The shirts are alike, but the standard for cloth is seldom right.'),
    item('A kitchen fills sweets into like boxes each day. The cooks add nuts and butter as they think best.', 'bill', 'slow', 'The recipe exists on paper only.'),
    item('A joiner builds each kitchen to the drawing of its buyer, in two or three days. Wood and hours differ from one to the next.', 'order', 'slow', 'The work is quick, but no two kitchens cost the same.'),
    item('A workshop repairs pumps within a day. Each pump needs other parts and other hours, and the customer pays for them.', 'order', 'bill', 'The parts of each job must be known for its invoice.'),
    item('A tailor sews costumes for theatres, each one after a sketch and within a week.', 'order', 'bill', 'There is no standard costume.'),
    item('A printer makes banners for single events, each one in its own size and cloth, on the day of the order.', 'order', 'slow', 'Quick work, but cost and price belong to the single banner.'),
  ],
});

const terms = matchTemplate({
  id: 'K25.match-the-term',
  conceptId: 'c3',
  difficulty: 'easy',
  intro: 'Match each term with its meaning.',
  heads: ['Term', 'Meaning'],
  pairs: [
    ['Backflush accounting', 'Cost is booked late, and worked back from the output'],
    ['Trigger point', 'An event at which the books make an entry'],
    ['Raw and in process account', 'Material that is not yet in a finished unit'],
    ['Conversion cost', 'Labour and overhead together'],
    ['Under-allocated conversion cost', 'More was spent than was charged to goods'],
    ['Over-allocated conversion cost', 'Less was spent than was charged to goods'],
    ['Bill of materials', 'The list of parts and quantities for one unit'],
    ['Yield', 'Good output as a share of what was started'],
    ['Sequential tracking', 'Entries follow the goods from store to process to warehouse'],
    ['Count of the stock', 'Shows what is really there, against the books'],
    ['Standard cost', 'What a unit should cost, set in advance'],
    ['Lead time in the works', 'How long a unit is in process'],
  ],
  hints: ['Begin with the pair that you are sure of.'],
});

const POINTS: Fact[] = [
  fact('Backflush accounting keeps no work in progress account.', 'Backflush accounting keeps a work in progress account for each department.', 'Units on the line are not followed. Their material stays in the material account or is not booked at all.'),
  fact('Of all choices, the sale as the only trigger point needs the fewest accounts.', 'Of all choices, the sale as the only trigger point needs the most accounts.', 'With the sale as the only point, no stock account is left.'),
  fact('With the sale as the only trigger point, finished goods in the warehouse do not appear in the books.', 'With the sale as the only trigger point, finished goods in the warehouse appear at material cost.', 'Not even their material has been booked.'),
  fact('With purchase and sale as trigger points, unsold finished units stand at material cost.', 'With purchase and sale as trigger points, unsold finished units stand at full standard cost.', 'Conversion cost joins the goods only when they are sold.'),
  fact('With purchase and completion as trigger points, finished units stand at full standard cost.', 'With purchase and completion as trigger points, finished units stand at material cost.', 'Labour and overhead are charged to them when they are finished.'),
  fact('If completion is the only trigger point, a delivery of parts makes no entry in the cost books.', 'If completion is the only trigger point, a delivery of parts is debited to a material account.', 'Suppliers are credited when the units that hold the parts are finished.'),
  fact('If there is no stock at the start and none at the end, all choices of trigger points give the same cost of goods sold.', 'Even if there is no stock at the start and none at the end, each choice of trigger points gives another cost of goods sold.', 'The choices differ only in what they keep in stock.'),
  fact('With the sale as the point for conversion cost, making more units for the warehouse does not raise the profit.', 'With the sale as the point for conversion cost, making more units for the warehouse raises the profit.', 'No labour or overhead can be parked in unsold units.'),
  fact('With completion as a trigger point, making more units for the warehouse can still raise the profit.', 'With completion as a trigger point, making more units for the warehouse can never raise the profit.', 'Finished units take a share of the overhead with them into the stock.'),
  fact('Actual labour and overhead are booked as they arise, in every choice of trigger points.', 'Actual labour and overhead are booked only at the last trigger point.', 'Wages and bills are paid through the month. What waits is the charge to the goods.'),
  fact('The entry at a trigger point rests on standard cost.', 'The entry at a trigger point rests on the actual cost of each unit.', 'The books know the number of units, and the standard tells what each should have cost.'),
  fact('Entries for the use of material are made after the material has been used.', 'Entries for the use of material are made before it leaves the store.', 'This is where the name comes from: cost is flushed back from the end of the line.'),
];
const pointTf = tfTemplate({ id: 'K25.tf-trigger-points', conceptId: 'c2', difficulty: 'medium', facts: POINTS, hints: ['Think of the accounts that these books have.'] });
const pointThree = statementsTemplate({ id: 'K25.three-statements-trigger-points', conceptId: 'c2', difficulty: 'complex', about: 'backflush accounting and its trigger points', facts: POINTS, hints: ['Which cost sits in an unsold unit in each choice?'] });

const HIDDEN: Fact[] = [
  fact('Backflush books do not tell at which stage of the work a unit is.', 'Backflush books tell at which stage of the work each unit is.', 'No entry is made between the store and the end of the line.'),
  fact('If parts are stolen and nobody reports it, the material account shows too much stock.', 'If parts are stolen and nobody reports it, the material account still shows the right stock.', 'The books take out only what the good output calls for.'),
  fact('Scrap that nobody reports leaves the balance of the material account too high.', 'Scrap that nobody reports leaves the balance of the material account too low.', 'The material was used up, but no finished unit called for it.'),
  fact('A wrong bill of materials puts an error into every unit that is finished.', 'A wrong bill of materials evens out as more units are finished.', 'The same wrong quantity is taken out again and again.'),
  fact('A wrong count of finished units makes the use of material wrong as well.', 'A wrong count of finished units leaves the use of material right.', 'The use is worked out as units × quantity in the bill.'),
  fact('With backflush accounting, regular counts of the stock become more important.', 'With backflush accounting, counts of the stock are no longer needed.', 'They are the only sight of real use that is left.'),
  fact('The books show conversion cost of the month in total, but not what each step of the work cost.', 'The books show what each step of the work cost.', 'Labour and overhead are gathered in one account.'),
  fact('An auditor finds fewer traces of single steps than with entries at each stage.', 'An auditor finds more traces of single steps than with entries at each stage.', 'Fewer entries are cheaper, but they also tell less.'),
  fact('The price paid for parts in the store can go unnoticed if completion is the only trigger point.', 'The price paid for parts in the store is always seen, whatever the trigger point.', 'If purchases are not booked, a price above standard shows only when the units are finished.'),
  fact('In a plant with little stock, a glance at the line can take the place of many entries.', 'In a plant with much stock, a glance at the line can take the place of many entries.', 'Where only a few hours of work are in process, people see what is missing.'),
  fact('Published accounts need conversion cost in the stock if the amount matters.', 'Published accounts may leave conversion cost out of the stock, whatever the amount.', 'Accounting standards ask for the cost of bringing goods to their present state. One entry at the year’s end can repair it.'),
  fact('A design change has to reach the bill of materials on the day when it starts.', 'A design change can wait in the bill of materials until the year ends.', 'Until then the books take out the old parts and leave the new ones in stock.'),
];
const hidden = factTemplate({ id: 'K25.true-what-the-books-hide', conceptId: 'c6', difficulty: 'medium', about: 'what backflush books show and what they hide', facts: HIDDEN, hints: ['The books see only good units that reach a trigger point.'] });

const SCENES: Scene[] = [
  {
    stem: 'A maker of heaters changed to backflush accounting with the sale as its only trigger point. All year it sold what it made in the same week. Now it builds heaters for the winter, and 30,000 of them wait in the warehouse. The bank asks for a list of the stock. What should the accountant do?',
    correct: 'Count the heaters, value them at full cost for the bank, and make completion a trigger point',
    wrong: [
      err('Tell the bank that there is no stock, since the books have no account for it', 'Took the books for the warehouse.', 'The heaters are there. Only the entry is missing.', true),
      err('Send the bank a list at selling price, since these heaters will be sold in winter', 'Showed profit that is not yet earned.', 'Stock is valued at cost, unless it would bring less.'),
      err('Keep the books as they are, and value the heaters at the cost of their material only', 'Took over a shortcut for another choice of points.', 'Labour and overhead have gone into them, and the books would stay blind until winter.'),
    ],
    why: 'The method was right while nothing was kept. It rests on small stocks, and these are gone. So the figure has to be repaired now, and the trigger point has to fit the new season.',
  },
  {
    stem: 'A works finishes toys within an hour and takes plastic out of its books by the number of good toys. In each of the last six months the count showed that about 3% more plastic had been used than the books took out. The machines always leave a small rest in the mould. What is the right answer to this?',
    correct: 'Put the 3% into the bill of materials, and go on counting',
    wrong: [
      err('Write off the gap each month as a loss, and leave the bill of materials as it is', 'Treated a steady use as an accident.', 'The rest in the mould belongs to each toy. The cost of a toy is shown too low.', true),
      err('Give up backflush accounting, since its stock is never right', 'Threw out the method for a wrong figure in it.', 'A steady loss can be built into the standard.'),
      err('Look for a thief in the store, since plastic is missing every month', 'Suspected people before the process.', 'The reason is known and is the same each month.'),
    ],
    why: 'A loss that comes with each unit is part of what a unit needs. The books work back from the bill, so the bill has to tell the truth.',
  },
  {
    stem: 'A maker of locks found no gap between books and count for a year. In May 900 brass bodies are missing, worth ₹ 1,80,000. Output, scrap and the parts list are as before. What comes first?',
    correct: 'Find out what happened in May, and take the 900 bodies out of the books as a loss',
    wrong: [
      err('Raise the brass in the parts list, so that the books agree with the count again', 'Built a single event into the standard.', 'Each lock would then be charged for brass that it does not hold.', true),
      err('Leave the books, as such gaps even out over a year', 'Waited for luck.', 'Backflush accounting has nothing that would bring the bodies back.'),
      err('Charge the bodies to the locks finished in May', 'Hid a loss in the cost of goods.', 'The locks did not need more brass than before.'),
    ],
    why: 'The list was right for twelve months. A sudden gap has a cause of its own: a theft, an entry that is missing, a broken lot. The question needs an answer while people still remember.',
  },
  {
    stem: 'A firm has two trigger points, purchase and completion. The works manager gets a bonus on the monthly profit. In March output rose by half, sales did not, and the profit rose sharply. The owner wants to keep the simple books. Which change ends this effect?',
    correct: 'Charge conversion cost to goods at the sale and no longer at completion',
    wrong: [
      err('Drop the purchase as a trigger point, and keep completion', 'Changed the entry that does no harm.', 'Unsold units would still carry overhead into the stock.', true),
      err('Raise the standard cost of a unit, so that the profit is lower', 'Bent the standard to hide the effect.', 'Then still more overhead would be parked in unsold units.'),
      err('Pay the bonus on output, so that the profit no longer matters', 'Rewarded the very thing that did the harm.', 'The warehouse would fill even faster.'),
    ],
    why: 'With completion as a point, each unsold unit takes overhead out of the month. If conversion cost waits for the sale, only sales can raise the profit.',
  },
  {
    stem: 'A cycle works makes 300 entries a day to follow each lot from saw to paint shop. A frame passes all steps in six hours, and stock is small. The works head reads the reports of the departments once a year. A consultant proposes backflush accounting. What is the best argument for it?',
    correct: 'Hardly anyone uses the detail, and there is little work in process that could be valued wrongly',
    wrong: [
      err('The actual cost of each frame will be known more exactly than today', 'Promised what the method cannot do.', 'It charges standard cost. Detail is given up.', true),
      err('The firm will need no count of its parts any more', 'Turned a duty into a saving.', 'Counts become more important, since use is only worked back.'),
      err('Frames will pass the works faster, as the entries hold them up', 'Expected books to move goods.', 'Six hours is the time of the work. The books only follow it.'),
    ],
    why: 'Entries cost money and should serve somebody. With six hours in process, the sum that the books leave out is small. That is what makes the simple way safe.',
  },
  {
    stem: 'A maker of sewing machines changed to just in time. At the same time it brought in backflush accounting. After a year the stock of parts is as large as before, since suppliers deliver only once a month. Purchases are not booked until machines are finished. What is wrong here?',
    correct: 'The simple books came before the small stocks on which they rest',
    wrong: [
      err('Nothing, as the books show no stock of parts any more', 'Mistook an empty account for an empty store.', 'The parts and the debts to suppliers are there and are not shown.', true),
      err('The standard cost must be out of date, since the stock of parts did not fall', 'Looked for the fault in a figure that nobody questioned.', 'A better standard would not bring the parts into the books.'),
      err('The firm should have made the sale its trigger point from the start', 'Went still further in the wrong direction.', 'Then even less of the stock would be seen.'),
    ],
    why: 'Backflush accounting is a result of quick flow, not a way to it. Until deliveries are frequent, the purchase should be a trigger point.',
  },
  {
    stem: 'A plant for paints uses the purchase and the completion as trigger points. Actual conversion cost was ₹ 40,00,000 in April, and ₹ 34,00,000 were charged to finished paint. Output was a quarter below normal because of a strike. How should the ₹ 6,00,000 be seen?',
    correct: 'As cost of the strike in April, charged at once and named as such',
    wrong: [
      err('As a sign that the standard is too low, so it should be raised for May', 'Corrected a standard that was not at fault.', 'The fixed cost was spread over fewer units because of the strike.', true),
      err('As a part of the stock, since the paint was dearer to make in April', 'Carried the cost of idle time into the stock.', 'Only normal cost belongs to the paint. Idle capacity is a cost of the month.'),
      err('As a mistake of the method, since with entries at each stage it would not arise', 'Blamed the books.', 'The plant would have stood still in any case, and the overhead too would have been under-absorbed.'),
    ],
    why: 'What is left on the conversion cost account asks a question: did cost rise, or did output fall? Here output fell. The answer belongs in the report of the month.',
  },
  {
    stem: 'A maker of pressure cookers has trusted its parts list for years. In June a cheaper valve replaces the old one, and a rubber ring falls away. The buyer knows it, the line knows it. The accountant hears of it in September. What was missing?',
    correct: 'A rule that no change on the line starts before the parts list has been changed',
    wrong: [
      err('A second clerk in the store who writes down each valve that is given out', 'Brought back the entries that the method saves.', 'One change in the list would have done.', true),
      err('A higher standard cost, so that such changes are covered', 'Put a cushion in place of the truth.', 'The stock of old valves would still be wrong.'),
      err('A yearly count of the store in March', 'Relied on a count that comes too late.', 'By then nine months of output would carry the old valve.'),
    ],
    why: 'The books see the works only through the list. If the list is late, every unit is wrong in the same way.',
  },
  {
    stem: 'A foundry and a machine shop belong to one firm. In the foundry castings cool and age for eight weeks. The machine shop turns them into pump bodies within a day and keeps no stock. The board wants one way of booking for the whole firm. What do you advise?',
    correct: 'Backflush in the machine shop, and entries for work in process in the foundry',
    wrong: [
      err('Backflush in both, as the board wants one way for all', 'Put order in the books above truth.', 'Eight weeks of castings would be missing from the stock.', true),
      err('Entries at each stage in both, as this is always the safer way', 'Paid for detail that nobody needs.', 'In the machine shop there is hardly anything to follow.'),
      err('Backflush in the foundry, and entries at each stage in the machine shop', 'Turned the two round.', 'The long process is the one that must be followed.'),
    ],
    why: 'The time in process decides. The two parts of a firm may differ in it, and then their books may differ too.',
  },
  {
    stem: 'A firm charges conversion cost at the sale. In April it sold 5,000 units and made 5,000. In May it sold 3,000 and made 5,000, at the same cost. The owner is shocked at the fall in profit, and asks whether labour was wasted. What is the best answer?',
    correct: 'No: the labour of 2,000 unsold units is in the cost of May, and May also sold less',
    wrong: [
      err('Yes: the under-allocated cost of May proves that labour was wasted', 'Took a result of the trigger point for waste.', 'As much was spent as in April, for the same output.', true),
      err('No: the books are wrong, as the cost of May cannot differ from that of April', 'Took the rule for a mistake.', 'The books follow their trigger point. The units are unsold.'),
      err('Yes: the same number of people should have sold 5,000 units', 'Judged the line by the sales.', 'The line made what it was asked to make. Too few buyers came.'),
    ],
    why: 'Conversion cost of the month goes to cost of goods sold in full, however many units are sold. The owner should ask why 2,000 units were made for which there was no order.',
  },
  {
    stem: 'A maker of kites sells its whole output within a day in every month but January. For January it builds a stock in December, and by the end of January all is sold. The books have only the sale as trigger point. The year ends on 31 March. Which report needs care?',
    correct: 'The report of December, as its stock is missing and its cost is charged too early',
    wrong: [
      err('The report of March, as the year ends there', 'Looked at the date and not at the stock.', 'In March the output is sold within a day.', true),
      err('The report of the year, as the kites of December are never booked', 'Overlooked the sale in January.', 'By 31 March every kite has passed the trigger point.'),
      err('None, as the kites are sold in the end', 'Looked at the year only.', 'December would show a loss that is none, and January too high a profit.'),
    ],
    why: 'Books with a late trigger point go wrong whenever stock is on hand at the end of a period. Here this happens once, and it turns round a month later.',
  },
  {
    stem: 'A maker of ceiling lamps checks its glass shades by a count every evening, since they break easily. All other parts are screws and plates of little value. It uses backflush accounting. The auditor asks why screws are counted only twice a year. What is right?',
    correct: 'This is sound, as the count follows value and risk',
    wrong: [
      err('This is wrong, as the books rest on the count of every part', 'Asked for the same care everywhere.', 'A gap in screws would hardly change a figure.', true),
      err('This is wrong the other way round, as the shades are watched already', 'Took the count for a doubling of work.', 'The daily count is what makes the figure for shades right.'),
      err('This is sound, as screws cannot be missing in a works with backflush accounting', 'Trusted the books too much.', 'They can be missing. It matters little, and a count twice a year finds it.'),
    ],
    why: 'A count costs time as well. It belongs where much can be lost, and where parts break or disappear.',
  },
];
const scenes = sceneTemplate({ id: 'K25.advice-on-the-books', conceptId: 'c7', difficulty: 'complex', scenes: SCENES, hints: ['How much stock is there, and what do the books say about it?'] });

const all: Template[] = [points, against, terms, pointTf, hidden, pointThree, scenes];
export const wordTemplates: Template[] = all.map(twoMarks);
