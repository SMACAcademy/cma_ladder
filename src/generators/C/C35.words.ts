/** C35 word templates: how each cost behaves when a part is bought (c1), forms of outside supply (c7), and facts on ancillary units and subcontracting (c7) and on what the figures leave out (c8). */
import type { Template } from '../api';
import { classifyTemplate, fact, factTemplate, item, statementsTemplate, tfTemplate, type Fact } from './costing.shared';
import { twoMarks } from './C22.shared';

type Move = 'stops' | 'stays' | 'comes' | 'earns';
const costMove = classifyTemplate<Move>({
  id: 'C35.what-happens-to-the-cost',
  conceptId: 'c1',
  difficulty: 'easy',
  cats: {
    stops: { label: 'A cost that stops', means: 'It is paid now and would not be paid after the change.' },
    stays: { label: 'A cost that goes on', means: 'It is the same whether the part is made or bought.' },
    comes: { label: 'A cost that begins', means: 'It is not paid now and would be paid only for bought parts.' },
    earns: { label: 'An income that begins', means: 'It is money that the free space, machines or people would bring in.' },
  },
  ask: 'A firm that makes a part thinks of buying it. What is this item in the choice?',
  hints: ['Is it paid or received now? Would it be paid or received after the change?'],
  items: [
    item('Steel used in the part.', 'stops', 'stays', 'No steel is needed once the part is no longer made.'),
    item('Pay of piece workers who make the part and would leave.', 'stops', 'stays', 'They are paid for each part they make, and they would make none.'),
    item('Rent of a machine hired only for this part, on a lease that can be ended at any time.', 'stops', 'stays', 'It is a fixed cost, but the firm would send the machine back.'),
    item('Salary of a supervisor who looks after this part alone and whose contract ends this month.', 'stops', 'stays', 'The contract would not be renewed.'),
    item('Depreciation, by years of use, on a machine that the firm would keep for other work.', 'stays', 'stops', 'The machine stays, and it loses value with the years either way.'),
    item('A share of the managing director’s salary that is charged to the part.', 'stays', 'stops', 'The share would be charged to something else. The salary is still paid.'),
    item('Insurance of the factory building.', 'stays', 'stops', 'The building is insured whatever is made in it.'),
    item('Wages of permanent workers who could not be moved to other work this year.', 'stays', 'stops', 'They would be paid without having work to do.'),
    item('Carriage of the part from the supplier’s works.', 'comes', 'stays', 'There is nothing to carry while the firm makes the part itself.'),
    item('Pay of a new inspector who would check each lot on arrival.', 'comes', 'stays', 'The inspector is needed only for bought parts.'),
    item('Interest on a deposit that the supplier asks for.', 'comes', 'stays', 'The deposit is paid only if the firm buys.'),
    item('Rent from a neighbour who would use the empty floor.', 'earns', 'stops', 'The floor is empty only if the part is bought.'),
    item('Contribution from a new product to be made on the free machines.', 'earns', 'comes', 'The machines are free only if the part is bought.'),
    item('Fees for training other firms’ workers in the free workshop.', 'earns', 'comes', 'The workshop is free only if the part is bought.'),
  ],
});

type Form = 'own' | 'ready' | 'sub' | 'ancillary';
const formOf = classifyTemplate<Form>({
  id: 'C35.form-of-supply',
  conceptId: 'c7',
  difficulty: 'easy',
  cats: {
    own: { label: 'Making in the firm’s own works', means: 'The firm’s own people do the work under its own roof.' },
    ready: { label: 'Buying ready-made goods', means: 'The supplier’s own standard goods are bought, as anyone could buy them.' },
    sub: { label: 'Subcontracting a job', means: 'An outside firm does a stated job to order, with no lasting tie.' },
    ancillary: { label: 'Supply by an ancillary unit', means: 'A small separate unit lives mainly on work for one large firm, which helps it over the years.' },
  },
  ask: 'Which form of supply is this?',
  hints: ['Who does the work, to whose design, and how lasting is the tie between the two?'],
  items: [
    item('Workers of the firm bend and weld the frames in its own second shed.', 'own', 'sub', 'The shed and the workers belong to the firm.'),
    item('The firm opens a new shop floor for gears and hires operators for it.', 'own', 'ancillary', 'The new floor is a part of the firm, not a separate unit.'),
    item('The firm hires a machine and has its own people run it for a rush order.', 'own', 'sub', 'The machine is hired, but the work is done inside.'),
    item('Bolts of a standard size are ordered from a maker’s printed list.', 'ready', 'sub', 'They are not made specially for the firm.'),
    item('Common batteries are bought from whichever dealer is cheapest that month.', 'ready', 'ancillary', 'Anyone could buy the same goods, and there is no lasting tie.'),
    item('The firm fits a well-known brand of motor that is sold in every shop.', 'ready', 'sub', 'The motor is the supplier’s own standard product.'),
    item('Cloth is sent to a tailoring shop, which stitches 3,000 shirts to the firm’s pattern for a charge on each.', 'sub', 'ancillary', 'It is one job, on the firm’s material and to its pattern.'),
    item('A plating shop plates one lot of handles while the firm’s own bath is under repair.', 'sub', 'ancillary', 'The job is done outside for a time and ends with the repair.'),
    item('For the festival season only, an outside works paints a quarter of the fans.', 'sub', 'own', 'The work goes out for one season, and there is no lasting tie.'),
    item('A former foreman runs a small workshop that sells nearly all its castings to the firm, which lent the dies and trains the workers.', 'ancillary', 'sub', 'The workshop is separate, but it lives on the firm’s orders and gets lasting help.'),
    item('Next to a tractor plant, small units owned by others make seats and hoods mainly for that plant, on long agreements.', 'ancillary', 'ready', 'They are separate units, but they live on the lasting orders of one large plant.'),
    item('A women’s cooperative makes wiring sets for one car maker, which has guided it for years and takes most of its output.', 'ancillary', 'sub', 'One large buyer takes most of the output and gives steady help.'),
  ],
});

const LINKS: Fact[] = [
  fact('An ancillary unit is owned and run separately from the large firm that it serves.', 'An ancillary unit is a department of the large firm that it serves.', 'It has its own owner, staff and accounts, though most of its work comes from one buyer.'),
  fact('The large firm often lends tools, supplies material or gives training to its ancillary units.', 'The large firm may not lend tools or give training to its ancillary units.', 'Such help brings quality and keeps the price of the parts low.'),
  fact('An ancillary unit is at risk if its one large buyer cuts its orders.', 'An ancillary unit is safe from a fall in demand, since it has one sure buyer.', 'It has few other buyers to turn to.'),
  fact('Tools lent to an ancillary unit are a cost of the parts that it supplies.', 'Tools lent to an ancillary unit are left out of the cost of its parts, as they belong to the firm.', 'The firm buys them only for these parts.'),
  fact('Work given to ancillary units lets a large firm grow with less capital of its own.', 'Work given to ancillary units needs more capital from the large firm than making the parts itself.', 'The small units put up a large part of the plant and the floor space.'),
  fact('With a subcontractor, the firm may supply the material and pay only for the work.', 'With a subcontractor, the firm may never supply the material itself.', 'Many jobs are done on the buyer’s own material, for a charge on each unit.'),
  fact('Material lost at a subcontractor’s works is a part of the cost of the goods.', 'Material lost at a subcontractor’s works costs the firm nothing.', 'When the firm supplies the material, it has paid for what is lost as well.'),
  fact('Subcontracting suits extra demand that will last only a short time.', 'Extra demand that will last only a short time should be met by buying new machines.', 'The firm avoids fixed cost that would go on after the demand has ended.'),
  fact('Subcontracting can bring in a skill or a machine that the firm does not have.', 'Subcontracting is of use only when the firm has the same skill and machines itself.', 'An outside specialist may do a job that the firm could not do at all.'),
  fact('An ancillary unit near the works can deliver often, so the large firm needs less stock.', 'An ancillary unit makes the large firm hold more stock than if it made the parts itself.', 'Small lots can arrive as they are needed.'),
];

const BEYOND: Fact[] = [
  fact('A firm that stops making a part may lose the skill to make it again.', 'A firm that stops making a part can always start again at no cost.', 'Workers leave, tools are sold and know-how fades.'),
  fact('Buying from one supplier alone leaves the firm open to a later rise in price.', 'Buying from one supplier alone protects the firm from a later rise in price.', 'Once the firm has no plant of its own, the supplier holds the stronger hand.'),
  fact('A very low offer may be meant to win the work, with a higher price to follow.', 'A very low offer shows that the supplier will stay cheap for years.', 'A new supplier with idle machines may price low only until they are busy.'),
  fact('A secret design is a reason to make a part inside even at a higher cost.', 'A secret design has no bearing on a make-or-buy choice.', 'Drawings given to a supplier may reach rivals.'),
  fact('Late delivery of a cheap part can stop the whole assembly line.', 'Late delivery of a part matters only if the part is costly.', 'The loss comes from the idle line, not from the value of the part.'),
  fact('Closing a department can upset workers in the rest of the firm.', 'Closing a department has no effect outside that department.', 'Others may fear for their own jobs, and disputes can follow.'),
  fact('A choice based on idle capacity should be looked at again when the works become busy.', 'A choice based on idle capacity stays right after the works become busy.', 'Once hours are short, making a part gives up other contribution.'),
  fact('For a long-term choice, new plant and its replacement must be counted as well.', 'For a long-term choice, variable cost is still the only cost of making.', 'Over the years the firm must renew its machines or stop using them.'),
  fact('Keeping a second source of supply can be worth a little extra cost.', 'Keeping a second source of supply is a waste if it costs anything extra.', 'It is a price paid for safety when the first source fails.'),
  fact('Making a part may be right in a slump, only to keep skilled workers busy.', 'In a slump, a part should always be bought to save wages.', 'If the workers are paid and kept in any case, making costs little more than material.'),
];

export const wordTemplates: Template[] = [
  ...[
    costMove,
    formOf,
    factTemplate({ id: 'C35.true-ancillary-units', conceptId: 'c7', difficulty: 'easy', about: 'ancillary units and subcontractors', facts: LINKS, hints: ['Who owns the unit, who pays, and who bears the risk?'] }),
    factTemplate({ id: 'C35.true-beyond-the-figures', conceptId: 'c8', difficulty: 'medium', about: 'make-or-buy choices beyond the figures', facts: BEYOND, hints: ['Think of what may happen a year or two after the choice.'] }),
    statementsTemplate({ id: 'C35.three-statements-outside-supply', conceptId: 'c7', difficulty: 'complex', about: 'work done by outside firms', facts: LINKS, hints: ['Take each statement by itself.'] }),
    statementsTemplate({ id: 'C35.three-statements-risks', conceptId: 'c8', difficulty: 'complex', about: 'the risks of buying a part', facts: BEYOND, hints: ['Look past the first year.'] }),
  ].map((t) => twoMarks(t)),
  tfTemplate({ id: 'C35.tf-beyond-the-figures', conceptId: 'c8', difficulty: 'medium', facts: BEYOND, hints: ['Ask what could change after the choice is made.'] }),
];
