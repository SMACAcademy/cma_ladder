/** A84.d4: theory. Two of several short questions on inventories, 3½ marks each. */
import { twoParts, type Part } from './A73.kit';

const BANK: Part[] = [
  {
    ask: 'What is net realisable value? Explain, with an example, why it is compared with cost item by item.',
    answer: { text: 'Net realisable value is what goods will bring in normal trade: the expected selling price, less the costs to finish them and the costs of the sale.\n- **Item by item.** Each item is tested by itself. A loss on one is a fact, and a gain on another is only a hope until the sale.\n- **Example.** Item A cost ₹ 40,000 and will bring ₹ 25,000. Item B cost ₹ 50,000 and will bring ₹ 70,000. The stock is shown at 25,000 + 50,000 = ₹ 75,000, and not at the total cost of ₹ 90,000.\n- **Groups.** Similar goods of one product line that cannot be tested apart may be grouped. A whole class, such as all finished goods, may not.' },
    points: ['Selling price less costs to complete and to sell', 'A gain not yet earned does not cover a loss', 'An example with figures', 'When similar goods may be grouped'],
    watch: 'Net realisable value is not the price at which the goods could be bought.',
  },
  {
    ask: 'How are fixed production overheads treated in the cost of inventories when output is below normal, and when it is far above normal?',
    answer: { text: 'Fixed production overheads are a cost of conversion. They are spread on the basis of normal capacity: the output expected on average over several normal years, with planned stops allowed for.\n- **Low output.** The rate per unit stays at the normal rate. The overheads left over are an expense of the period, as idle capacity adds nothing to the goods.\n- **Very high output.** The rate per unit is lowered to actual output, as stock would otherwise carry more than was spent.\n- **Variable overheads** follow the actual use of the plant in both cases.' },
    points: ['Meaning of normal capacity', 'Low output: normal rate, and the rest an expense', 'High output: a lower rate, so that stock is not above cost', 'Variable overheads by actual use'],
    watch: 'Normal capacity is an average of real years, and not the most that the plant could make.',
  },
  {
    ask: 'State three points on which Ind AS 2 differs from AS 2, and one on which they agree.',
    answer: { text: 'The core of the two standards is the same. They differ on these points:\n- **Reversal.** Ind AS 2 requires an earlier write-down to be reversed when value recovers, up to its own amount. AS 2 has no rule on this.\n- **Cost formula.** Ind AS 2 asks for the same formula for goods of the same nature and use. AS 2 asks for the formula that gives the fairest approximation to cost.\n- **Disclosure.** Ind AS 2 also asks for the inventories charged as an expense, write-downs and reversals, and stock pledged. AS 2 asks for the policies with the cost formula, and the amount by class.\n- **Agreement.** Both show inventories at the lower of cost and net realisable value.' },
    points: ['Reversal of a write-down', 'Same formula for like goods, against fairest approximation', 'More disclosure under Ind AS 2', 'Lower of cost and net realisable value in both'],
    watch: 'Name the standard in every sentence. An answer that says “it” earns little here.',
  },
  {
    ask: 'Name the costs that are kept out of inventories, and explain when storage is an exception.',
    answer: { text: 'These costs are charged in the period in which they arise:\n- **Abnormal waste** of materials, labour or other production costs.\n- **General administration** that does not help to bring the goods to their present place and condition, and all **selling costs**.\n- **Storage** as a rule. The exception is storage that production needs before a further stage, such as the ripening of cheese or the ageing of spirit.\n- **Interest** in most cases. Only goods that take a long time to get ready may include it.' },
    points: ['Abnormal waste', 'General administration and selling costs', 'Storage, except where production needs it, with an example', 'Interest, as a rule'],
    watch: 'Factory administration is a production overhead. Only general administration stays out.',
  },
  {
    ask: 'How are raw materials valued when their market price has fallen below cost? Give an example.',
    answer: { text: 'Materials are held for use and not for sale. So their own market price does not decide.\n- **Finished goods pay.** If the goods to be made will sell at or above cost, the materials stay at cost, however far their price has fallen.\n- **Finished goods do not pay.** If the goods will sell below cost, the materials come down to net realisable value. The replacement cost is often the best measure of it.\n- **Example.** Cotton cost ₹ 80,000 and could now be bought at ₹ 65,000. If the cloth will sell at a profit, the cotton is shown at ₹ 80,000. If the cloth will sell below its cost, it is shown at ₹ 65,000.' },
    points: ['At cost if the finished goods will sell at or above cost', 'Written down if they will sell below cost, often to replacement cost', 'An example with both cases', 'Reason: materials are held for use'],
    watch: 'Do not apply the lower of cost and market price to materials without looking at the finished goods.',
  },
  {
    ask: 'Explain the treatment of joint products, by-products and scrap when closing stock is valued.',
    answer: { text: 'One process may give several products, and their cost has to be told apart.\n- **Joint products.** Costs before separation cannot be traced to one product. They are shared on a rational and consistent basis, for example by sales value at separation or at completion.\n- **By-products and scrap.** If their value is small, they are measured at net realisable value, and the main product’s cost is lowered by this sum.\n- **Effect.** The main product stands close to its cost, and no profit is shown on the by-product before its sale.\n- **Later costs** of one product, after separation, belong to that product alone.' },
    points: ['Joint cost shared on a rational and consistent basis', 'A basis named, such as sales value', 'Small by-products at net realisable value, deducted from the main product', 'Costs after separation go to the product concerned'],
    watch: 'State the basis of sharing that you use in a sum. The answer depends on it.',
  },
];

export const theoryUnit = twoParts('A84', 4, 'Theory: rules on inventories', 'Two short answers with examples', BANK);
