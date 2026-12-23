/**
 * C20 word templates: what comes out of a common process (c1), ways of sharing joint cost (c2 to c5),
 * by-products (c6, c7), and sell now or process further (c8). All from our own banks.
 */
import type { Template } from '../api';
import { classifyTemplate, fact, factTemplate, item, statementsTemplate, tfTemplate, type Fact } from './costing.shared';
import { twoMarks } from './C10.shared';

// ---------------------------------------------------------------- c1

const JOINT_FACTS: Fact[] = [
  fact('Joint products come from the same process at the same time.', 'Joint products come from separate processes, one after another.', 'One common process brings them all out together.'),
  fact('Each joint product has a high value of its own.', 'Only one of the joint products has a high value.', 'If the others had little value, they would be by-products.'),
  fact('Before split-off, joint products cannot be told apart.', 'Before split-off, each joint product can be costed by itself.', 'They become separate products only at the split-off point.'),
  fact('Joint cost is the cost up to the split-off point.', 'Joint cost is the cost after the split-off point.', 'What is spent later belongs to one product alone.'),
  fact('Cost after split-off is charged to the product that causes it.', 'Cost after split-off is shared among all the joint products.', 'By then the products are separate, so the cost can be traced.'),
  fact('A by-product has little value beside the main product.', 'A by-product has the highest value of all the output.', 'It comes out by the way, while the firm is making something else.'),
  fact('A firm cannot make one joint product without getting the others.', 'A firm can stop one joint product and still make the others.', 'The common process brings them out together.'),
  fact('A process may have more than one split-off point.', 'A process can have only one split-off point.', 'One product may leave early, while the rest goes on and splits again later.'),
  fact('A by-product may become a joint product if its value rises.', 'A by-product can never become a joint product.', 'The line depends on value, and markets change.'),
];

const trueJoint = factTemplate({
  id: 'C20.true-joint-products', conceptId: 'c1', difficulty: 'easy', about: 'joint products and by-products', facts: JOINT_FACTS,
  hints: ['Think of milk that is split into cream and skimmed milk.'],
});

const kind = classifyTemplate({
  id: 'C20.kind-of-output',
  conceptId: 'c1',
  difficulty: 'easy',
  cats: {
    joint: { label: 'Joint product', means: 'Joint products come from one process, and each has a high value.' },
    by: { label: 'By-product', means: 'A by-product comes from the same process but has a small value beside the main product.' },
    co: { label: 'Co-product', means: 'Co-products are made by the same firm, but not of necessity from the same process, and their quantities can be chosen.' },
    waste: { label: 'Waste', means: 'Waste is output or loss with no value.' },
  },
  ask: 'What is this output called?',
  hints: ['Does it have to come out with the main product? What is it worth?'],
  items: [
    item('A process turns resin into spirit and rosin, and each brings in about half of the sales.', 'joint', 'co', 'Both come out of one process and both are valuable.'),
    item('Milk is separated into cream and skimmed milk, and both sell well.', 'joint', 'by', 'Neither can be got without the other, and neither is of small value.'),
    item('Crushing seed gives oil and a cake for cattle that brings in 45% of the sales.', 'joint', 'by', 'The cake has a high value beside the oil.'),
    item('Sawing logs into planks leaves sawdust that fetches 1% of the sales.', 'by', 'waste', 'It comes out by the way and has some small value.'),
    item('Making sugar leaves a thick syrup that is sold for a little money.', 'by', 'joint', 'It is not what the firm set out to make, and its value is small.'),
    item('Milling rice leaves husk that is sold cheaply as fuel.', 'by', 'waste', 'The husk has a small value, so it is not waste.'),
    item('A farm grows wheat on one field and pulses on another, and decides each year how much of each to grow.', 'co', 'joint', 'The two do not depend on one process, and the firm chooses the quantities.'),
    item('A workshop makes steel tables and steel chairs on separate lines and can change the mix at will.', 'co', 'joint', 'Either can be made without the other.'),
    item('Smoke and dust leave the kiln and are worth nothing.', 'waste', 'by', 'They bring in no money.'),
    item('Dirty water runs off a washing process and has no use.', 'waste', 'by', 'It has no value, and getting rid of it may even cost money.'),
  ],
});

// ---------------------------------------------------------------- c2 to c5

const methods = classifyTemplate({
  id: 'C20.method-of-sharing-joint-cost',
  conceptId: 'c3',
  difficulty: 'medium',
  cats: {
    physical: { label: 'Physical quantity', means: 'The physical quantity method uses weight, volume or number.' },
    sales: { label: 'Sales value at split-off', means: 'The sales value method uses what each product would fetch at split-off, without more work.' },
    nrv: { label: 'Net realisable value', means: 'Net realisable value is the final sales value less costs after split-off.' },
    margin: { label: 'Constant gross margin', means: 'The constant gross margin method gives every product the same margin on sales.' },
  },
  ask: 'Which basis of sharing the joint cost is this?',
  hints: ['Is the base a quantity, a price at split-off, a price less later costs, or an equal margin?'],
  items: [
    item('Every kilogram that leaves the process bears ₹ 14, whichever product it is.', 'physical', 'margin', 'The cost follows weight and takes no notice of value.'),
    item('The joint cost is divided 5 : 3 because 5,000 litres of one product and 3,000 litres of the other came out.', 'physical', 'sales', 'The ratio is that of the volumes.'),
    item('It cannot be used if one product is a gas and another a solid, unless both are put in one common unit.', 'physical', 'nrv', 'Quantities can be added only in the same unit.'),
    item('Both products are sold as they leave the process, and the cost is shared on what buyers pay for them there.', 'sales', 'nrv', 'The base is the market value at split-off.'),
    item('It needs a market price for each product in the state in which it leaves the common process.', 'sales', 'margin', 'Without a price at split-off this base cannot be found.'),
    item('Cream worth ₹ 60,000 and skimmed milk worth ₹ 40,000 leave the separator, and the cost is divided 60 : 40.', 'sales', 'physical', 'The ratio is that of sales values at split-off.'),
    item('One product cannot be sold until it is purified, so its price is reduced by the cost of purifying and selling it.', 'nrv', 'sales', 'It works back from the final price to a value at split-off.'),
    item('The base is final sales value less further processing and selling costs.', 'nrv', 'sales', 'That is the net realisable value at split-off.'),
    item('The overall margin is found first, and each product’s joint cost is whatever leaves it that margin.', 'margin', 'nrv', 'The joint cost is the balance after the equal margin and the later cost.'),
    item('After sharing, every product shows 20% of its sales as gross margin, though their later costs differ.', 'margin', 'nrv', 'Equal rates of margin are the aim of this method.'),
  ],
});

const SHARE_FACTS: Fact[] = [
  fact('The way of sharing joint cost does not change the total profit if all output is sold.', 'The way of sharing joint cost changes the total profit even if all output is sold.', 'The same total cost is set against the same total sales.'),
  fact('The way of sharing joint cost affects the value of closing stock.', 'The way of sharing joint cost has no effect on closing stock.', 'A product that bears more cost carries more cost into its stock.'),
  fact('Sharing on quantity can show a loss on a cheap, heavy product.', 'Sharing on quantity gives every product the same margin.', 'The cheap product bears as much cost a kilogram as the dear one.'),
  fact('Sharing on sales value at split-off gives equal margin rates if there is no later cost.', 'Sharing on sales value at split-off gives equal margin rates whatever the later costs are.', 'Cost is then the same percentage of sales for each product; later costs upset this.'),
  fact('Selling cost after split-off is taken off to find net realisable value.', 'Selling cost after split-off is added to the joint cost.', 'It belongs to one product and lowers what that product can bring in.'),
  fact('A technical estimate may be used where no fair price or measure exists.', 'A technical estimate may never be used to share joint cost.', 'It helps, for example, if a product is used up inside the firm and has no price.'),
  fact('Points can be used to weigh products by size, time or difficulty.', 'Points can be used only if all products are of equal quantity.', 'Output × points gives the base, so quantity is taken in as well.'),
  fact('The cost accounting standard asks the firm to disclose its basis of sharing.', 'The cost accounting standard fixes one basis of sharing for every firm.', 'It allows physical units, net realisable value at split-off or technical estimates.'),
  fact('Shared joint cost is a poor guide to dropping a joint product.', 'Shared joint cost shows which joint product to drop.', 'The products come out together, so dropping one does not save its share.'),
];

const trueShare = factTemplate({
  id: 'C20.true-sharing-joint-cost', conceptId: 'c5', difficulty: 'medium', about: 'sharing joint cost', facts: SHARE_FACTS,
  hints: ['A method of sharing moves cost from one product to another. What does it leave unchanged?'],
});

const threeShare = statementsTemplate({
  id: 'C20.three-statements-sharing',
  conceptId: 'c4',
  difficulty: 'complex',
  about: 'joint cost and how it is shared',
  facts: [...SHARE_FACTS, ...JOINT_FACTS.slice(3, 5)],
  hints: ['Test each statement with two products, one dear and one cheap.'],
});

// ---------------------------------------------------------------- c6 and c7

const byTreatment = classifyTemplate({
  id: 'C20.treatment-of-by-product',
  conceptId: 'c6',
  difficulty: 'medium',
  cats: {
    income: { label: 'Shown as other income', means: 'As other income, the net sales of the by-product stand apart from the main product.' },
    credit: { label: 'Net realisable value taken off the joint cost', means: 'Taking off the net realisable value lowers the cost of the main product.' },
    sales: { label: 'Added to the sales of the main product', means: 'Adding it to sales raises the revenue of the main product and leaves its cost as it is.' },
    reverse: { label: 'Reverse cost method', means: 'The reverse cost method gives the by-product a cost, found by working back from its sales and usual profit.' },
  },
  ask: 'Which treatment of the by-product is this?',
  hints: ['Does the by-product change sales, change cost, stand apart, or get a cost of its own?'],
  items: [
    item('The ₹ 8,000 from bran, after packing, is shown on a line by itself below the profit on rice.', 'income', 'sales', 'It touches neither the sales nor the cost of the main product.'),
    item('Husk money is so small and uncertain that it is credited to the Costing Profit and Loss Account as it comes in.', 'income', 'credit', 'The main product is costed as if there were no husk.'),
    item('The Process Account is credited with the sale value of the whey less its later costs.', 'credit', 'income', 'The main product bears what is left of the process cost.'),
    item('The cost of the main product is lowered by what the by-product can bring in after its own costs.', 'credit', 'sales', 'This is the treatment most often used, and it is like that of scrap from a normal loss.'),
    item('Turnover of the main product is shown as ₹ 9,06,000, of which ₹ 6,000 came from sawdust.', 'sales', 'income', 'The by-product is put into the revenue of the main product.'),
    item('Money from the by-product raises the revenue of the main product, while its cost of production stays the same.', 'sales', 'credit', 'Only the sales figure changes.'),
    item('From the sales of the by-product, its usual profit, its selling expenses and its later costs are deducted, and the balance is its share of the joint cost.', 'reverse', 'credit', 'The by-product is left with a normal profit and bears some joint cost.'),
    item('The by-product shows a net profit of 15% on sales, as is usual in its trade, because its share of joint cost was fixed to leave just that.', 'reverse', 'income', 'Its cost is worked back from its sales.'),
  ],
});

const BY_FACTS: Fact[] = [
  fact('Net realisable value of a by-product is its sales less its later costs.', 'Net realisable value of a by-product is its sales plus its later costs.', 'Later costs lower what the firm gains from it.'),
  fact('Crediting the by-product lowers the cost of the main product.', 'Crediting the by-product raises the cost of the main product.', 'Part of the process cost is won back.'),
  fact('The reverse cost method leaves the by-product its usual profit.', 'The reverse cost method leaves the by-product no profit.', 'Profit is deducted from sales before the share of joint cost is found.'),
  fact('The reverse cost method starts from the sales of the by-product.', 'The reverse cost method starts from the joint cost.', 'It works backwards to the split-off point.'),
  fact('Under the cost accounting standard, the value of a by-product is adjusted against the joint cost.', 'Under the cost accounting standard, a by-product bears the same joint cost a unit as the main product.', 'That value is its net realisable value or, where it cannot be sold as it comes out, a technical estimate.'),
  fact('A by-product used as fuel in the works can be valued at the price of the fuel it saves.', 'A by-product used as fuel in the works has no value.', 'The firm would have had to buy fuel otherwise.'),
];

// ---------------------------------------------------------------- c8

const FURTHER_FACTS: Fact[] = [
  fact('Joint cost does not matter when deciding to process further.', 'Joint cost has to be recovered before a product is processed further.', 'It has been spent by the time the choice is made.'),
  fact('Process further if extra sales are more than extra cost.', 'Process further if final sales are more than joint cost.', 'Only what changes because of the decision counts.'),
  fact('Sales given up at split-off count against further processing.', 'Sales given up at split-off do not matter once a product is processed.', 'The firm could have had that money without more work.'),
  fact('Fixed cost that arises anyway is left out of the choice.', 'Fixed cost that arises anyway must be charged to further processing.', 'It is the same whichever way the product is sold.'),
  fact('Selling cost saved by selling at split-off counts in the choice.', 'Selling cost is left out of the choice in every case.', 'If a cost differs between the two plans, it matters.'),
  fact('A product that shows a loss after sharing may still be worth processing.', 'A product that shows a loss after sharing should never be processed.', 'The loss may come from its share of joint cost, which the choice does not change.'),
  fact('Extra sales are final sales less sales at split-off.', 'Extra sales are final sales less the share of joint cost.', 'Compare the two selling points, not the shared cost.'),
];

const relevant = classifyTemplate({
  id: 'C20.matters-for-further-processing',
  conceptId: 'c8',
  difficulty: 'easy',
  cats: {
    gain: { label: 'It counts in favour of processing further', means: 'Money that comes in only if the product is processed speaks for processing.' },
    cost: { label: 'It counts against processing further', means: 'Money spent or given up only if the product is processed speaks against it.' },
    same: { label: 'It does not matter, as it is the same either way', means: 'What is the same under both plans cannot decide between them.' },
    first: { label: 'It decides whether to run the common process at all', means: 'The whole joint cost is set against all the products only when the choice is to run the common process or not.' },
  },
  ask: 'How does this bear on the choice to sell one product at split-off or to process it further? The common process is already being run.',
  hints: ['Would this figure change if the product were sold at split-off?'],
  items: [
    item('The finished product sells for more than the raw one.', 'gain', 'same', 'The extra sales arise only from processing.'),
    item('A government scheme pays ₹ 5,000 to firms that refine the product.', 'gain', 'same', 'It is received only if the product is refined.'),
    item('Wages of workers hired only for the further process.', 'cost', 'same', 'They are paid only if the product is processed.'),
    item('Packing needed only for the finished product.', 'cost', 'same', 'It is saved if the product is sold at split-off.'),
    item('Money that buyers would pay for the product at split-off.', 'cost', 'gain', 'It is given up if the product is processed.'),
    item('The share of joint cost charged to the product.', 'same', 'cost', 'It has been spent whichever way the product is sold.'),
    item('The salary of the works manager, who is on the staff in any case.', 'same', 'cost', 'It is paid under both plans.'),
    item('Head office rent charged to the further process at a fixed percentage.', 'same', 'cost', 'The rent does not change, whatever share is charged.'),
    item('The sales of all the joint products together are less than the total joint cost and all later costs.', 'first', 'cost', 'It shows that the whole business is losing money, which is another question.'),
    item('The price of the common raw material may rise so far that no plan for the products can cover it.', 'first', 'same', 'It bears on running the common process, not on one product after split-off.'),
  ],
});

const threeFurther = statementsTemplate({
  id: 'C20.three-statements-by-products-and-choices',
  conceptId: 'c8',
  difficulty: 'complex',
  about: 'by-products and further processing',
  facts: [...FURTHER_FACTS, ...BY_FACTS],
  hints: ['For a choice, count only what changes. For a by-product, follow its sales back to split-off.'],
});

const tfJoint = tfTemplate({
  id: 'C20.tf-joint-and-by-products',
  conceptId: 'c1',
  difficulty: 'easy',
  facts: [...JOINT_FACTS, ...BY_FACTS.slice(0, 2), ...FURTHER_FACTS.slice(0, 2)],
  hints: ['One process, several products, and a point at which they part.'],
});

export const wordTemplates: Template[] = [
  ...[trueJoint, kind, methods, trueShare, threeShare, byTreatment, relevant, threeFurther].map((t) => twoMarks(t)),
  tfJoint,
];
