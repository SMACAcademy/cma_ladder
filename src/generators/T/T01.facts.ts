/** T01 facts: true and false statements on the functions of a business, the operating system, goods and services, scope, and trends. */
import type { Template } from '../api';
import { fact, factTemplate, statementsTemplate, tfTemplate, type Fact } from '../C/costing.shared';

const CORE: Fact[] = [
  fact('Operations, marketing and finance are the three basic functions of a business.', 'Operations, law and advertising are the three basic functions of a business.', 'One makes, one sells and one provides the money.'),
  fact('Operations is the function that makes goods or carries out services.', 'Operations is the function that raises money for the business.', 'Raising money is the task of finance.'),
  fact('Operations stands on the side of supply, and marketing on the side of demand.', 'Operations stands on the side of demand, and marketing on the side of supply.', 'Marketing knows what is wanted, and operations provides it.'),
  fact('A hospital has an operations function.', 'Only a factory has an operations function.', 'Treating patients turns inputs into a result, just as a machine shop does.'),
  fact('Too much capacity costs money, and too little costs customers.', 'Too much capacity is harmless, as only a lack of it costs money.', 'Idle machines and staff have to be paid for as well.'),
  fact('The plans of marketing and operations have to fit together.', 'Marketing and operations should plan without knowing of each other.', 'A campaign for goods that cannot be delivered drives customers away.'),
  fact('Most of the people and of the money of a works are tied up in operations.', 'Operations needs hardly any of the people and money of a works.', 'Machines, material and the staff on the lines belong to it.'),
  fact('Operations management plans, organises and controls the making of goods and services.', 'Operations management is limited to repairing machines.', 'Repair is one of many tasks in it.'),
  fact('Production management looks at the making of goods, and operations management at services as well.', 'Production management looks at services, and operations management only at goods.', 'The newer name came up as services grew and used the same methods.'),
  fact('An operations manager has to work with finance on the purchase of machines.', 'An operations manager can buy machines without a word to finance.', 'The money has to be found, and the purchase has to pay.'),
  fact('An operations manager also leads people, and not only machines.', 'An operations manager deals only with machines and material.', 'Output depends on skill and good will as much as on machines.'),
  fact('How well a strategy works depends on operations too.', 'Strategy has nothing to do with operations.', 'A promise of low cost or quick delivery must be kept by the works.'),
];

const SYSTEM: Fact[] = [
  fact('An operating system turns inputs into outputs that are worth more to the customer.', 'An operating system turns outputs into inputs that are worth less to the customer.', 'The added value is the reason for its existence.'),
  fact('Information is an input too.', 'Only things that can be touched are inputs.', 'Without orders, drawings and forecasts, nobody would know what to do.'),
  fact('Feedback compares results with the plan.', 'Feedback is the last step of the conversion of material.', 'If the two differ, something is put right.'),
  fact('Control can act on inputs, on the conversion and on outputs.', 'Control can act on outputs only.', 'It is cheaper to find poor material at the gate than a faulty product at the end.'),
  fact('The output of one system may be the input of another.', 'The output of one system can never be used by another.', 'Flour is an output of the mill and an input of the bakery.'),
  fact('In a school, the conversion happens in the knowledge of the pupils.', 'In a school, there is no conversion, as nothing is made.', 'A change of knowledge, health or place is a conversion as well.'),
  fact('Transport adds value by a change of place.', 'Transport adds no value, as the goods stay the same.', 'Coal at the power station is worth more than coal at the mine.'),
  fact('Storing can add value when customers want goods at another time.', 'Storing can add value only if the form of the goods changes.', 'Apples in spring are worth more than apples in the week of the harvest.'),
  fact('Waste and smoke are outputs as well, though nobody wants them.', 'Waste and smoke are not outputs, as nobody wants them.', 'They leave the system and have to be dealt with.'),
  fact('Changes from outside, such as a power cut, disturb the system and call for control.', 'A well-planned system needs no control once it runs.', 'Suppliers, staff and machines do not do the same each day.'),
  fact('Buildings and machines are inputs that wear out slowly.', 'Buildings and machines are outputs of the system that uses them.', 'They serve the conversion for years, while material is used up at once.'),
  fact('Customers themselves can be an input of a service.', 'Customers appear in a service only as buyers at the end.', 'A patient or a passenger is what the work is done on.'),
];

const SERVICES: Fact[] = [
  fact('A service cannot be kept in stock.', 'A service can be made in advance and kept in stock.', 'It comes about while the customer receives it.'),
  fact('Many offers are a mixture of goods and services.', 'Each offer is either purely a good or purely a service.', 'A restaurant sells food, and also cooking, a table and attention.'),
  fact('A service firm has to plan capacity for its peak hours with special care.', 'A service firm can meet its peak hours from stock.', 'What is not provided at that hour is lost.'),
  fact('The quality of a service is harder to measure than that of goods.', 'The quality of a service is easier to measure than that of goods.', 'Politeness and trust have no scale in millimetres.'),
  fact('Services usually need more contact with customers than goods do.', 'Making goods usually needs more contact with customers than services do.', 'The guest sits in the restaurant, while the buyer of a pot never sees the works.'),
  fact('Service outlets are mostly small and spread out.', 'Service outlets are mostly large and far from customers.', 'They have to be near the people whom they serve.'),
  fact('Output per hour is harder to state for services than for goods.', 'Output per hour is easier to state for services than for goods.', 'Two consultations of a doctor are seldom alike.'),
  fact('Booking systems help a service firm to spread its demand.', 'Booking systems are useful for goods only.', 'They move customers from the rush to quieter hours.'),
  fact('Methods of the works, such as short ways and clear steps, help in services too.', 'Methods of the works are of no use in services.', 'A canteen with a good layout serves more guests with the same staff.'),
  fact('Training of staff shapes the quality of a service.', 'Training of staff matters for goods, but not for services.', 'In a service, the customer meets the person who does the work.'),
  fact('In transport, the customer pays for a change of place.', 'In transport, the customer pays for a change of form.', 'The parcel should arrive just as it was sent.'),
  fact('In supply, goods change hands without a change of form.', 'In supply, goods are turned into other goods.', 'A dealer passes on what others have made.'),
];

const SCOPE: Fact[] = [
  fact('Choosing the site of a works belongs to operations management.', 'Choosing the site of a works belongs to marketing alone.', 'The site settles cost and delivery for many years.'),
  fact('Layout settles where machines and departments stand inside the works.', 'Layout settles in which town the works stands.', 'The town is a question of location.'),
  fact('Process design settles how a product is made.', 'Process design settles how much of a product is made each week.', 'Quantities and dates are the task of planning and control.'),
  fact('Good maintenance keeps breakdowns rare.', 'Maintenance begins when a machine has broken down.', 'Regular care before a breakdown is a part of it as well.'),
  fact('Materials management covers buying, storing and moving material.', 'Materials management covers only the payment of suppliers.', 'Paying the bills is a task of finance.'),
  fact('Customer service and good use of resources are the two basic aims.', 'High prices and large stocks are the two basic aims.', 'Customers should be satisfied, and nothing should be wasted on the way.'),
  fact('The two basic aims often pull in opposite directions.', 'The two basic aims can both be driven to their highest point at once.', 'A shorter queue needs more staff, who are then idle more often.'),
  fact('Customer service means the right thing at the right cost and the right time.', 'Customer service means a friendly voice on the telephone, and no more.', 'What is delivered, for how much and when are its three sides.'),
  fact('The use of a machine can be stated as the share of its time that is used.', 'The use of a machine can be stated only in rupees.', 'Hours run against hours available show it directly.'),
  fact('How far each aim is followed depends on the market and on rivals.', 'How far each aim is followed is the same for all firms.', 'An ambulance and a cheap coach line draw the line at different points.'),
  fact('Location and choice of process bind a firm for years.', 'Location and choice of process are settled afresh each week.', 'Buildings and large machines cannot be changed quickly.'),
  fact('Scheduling settles when each job runs.', 'Scheduling settles what the product looks like.', 'The look of a product is a question of design.'),
];

const TRENDS: Fact[] = [
  fact('Operations can win customers by itself, through speed, quality or low cost.', 'Operations can only spend money. Customers are won by advertising alone.', 'Many firms beat their rivals by the way they work.'),
  fact('Flexible machines make small batches cheaper.', 'Flexible machines make small batches impossible.', 'Quick changes of tools take away the reason for long runs.'),
  fact('Re-engineering starts from a blank sheet.', 'Re-engineering keeps each step and makes it a little faster.', 'It aims at a jump, and not at small steps.'),
  fact('Total quality management involves everybody in the firm.', 'Total quality management is the task of the inspectors.', 'Quality comes about where the work is done, and not at the final test.'),
  fact('Lean production sees stock as a kind of waste.', 'Lean production needs large stocks as a cushion.', 'Stock ties up money and hides faults.'),
  fact('Agile firms can change products and numbers quickly.', 'Agile firms keep one product for as long as possible.', 'They live in markets where wishes change from month to month.'),
  fact('Supply chain management looks beyond the own firm.', 'Supply chain management ends at the gate of the own works.', 'Suppliers and dealers are planned for as well.'),
  fact('Time has become a means to beat rivals.', 'Time plays no part in competition, as only price counts.', 'Who brings a new product out first, or delivers first, wins orders.'),
  fact('Involving workers brings out ideas from those who do the work.', 'Involving workers means that nobody is responsible any longer.', 'Those who do a job each day know its troubles best.'),
  fact('Care for the environment begins with the design of the product.', 'Care for the environment begins when the product is thrown away.', 'The choice of material settles later what can be used again.'),
  fact('Downsizing cuts staff and levels, and may cost a firm knowledge.', 'Downsizing means that a firm makes smaller products.', 'People who leave take their knowledge with them.'),
  fact('Services around a product have become a large part of its value.', 'Services around a product no longer matter to buyers.', 'Help, spare parts and repairs often decide between two similar machines.'),
];

export const systemFacts = factTemplate({ id: 'T01.true-operating-system', conceptId: 'c2', difficulty: 'medium', about: 'the operating system', facts: SYSTEM, hints: ['Take a bakery and a bus line, and test each statement on both.'] }) as unknown as Template;
export const serviceFacts = factTemplate({ id: 'T01.true-services', conceptId: 'c6', difficulty: 'medium', about: 'services, transport and supply', facts: SERVICES, hints: ['Compare a barber, a courier and a shop with a works.'] }) as unknown as Template;
export const scopeStatements = statementsTemplate({ id: 'T01.three-statements-scope', conceptId: 'c5', difficulty: 'complex', about: 'the scope and the aims of operations management', facts: SCOPE, hints: ['Ask for each task: where, what and how, how much and when, or how to stay free of faults?'] }) as unknown as Template;
export const trendStatements = statementsTemplate({ id: 'T01.three-statements-trends', conceptId: 'c7', difficulty: 'complex', about: 'modern operations', facts: TRENDS, hints: ['Put the main idea of each approach into one word: quality, waste, change, jump, chain.'] }) as unknown as Template;
export const coreTf = tfTemplate({ id: 'T01.tf-core-of-the-business', conceptId: 'c1', difficulty: 'medium', facts: CORE, hints: ['Who makes, who sells, and who finds the money?'] }) as unknown as Template;
