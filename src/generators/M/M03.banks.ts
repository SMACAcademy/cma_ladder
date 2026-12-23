/**
 * M03 banks: organising and its principles, formal and informal organisation, forms of organisation,
 * authority, responsibility and accountability, delegation, decentralisation and the span of management.
 */
import { claim, kase, scene, type Case, type Claim, type Contrast, type Ideas, type Scene } from './M01.shared';

// ---------------------------------------------------------------- c1: organising and its principles

const IDENTIFY = 'Identifying the work';
const GROUPING = 'Grouping the work';
const REPORTING = 'Fixing reporting relationships';
const MEASURE = 'Providing for measurement and control';
const DELEGATING = 'Delegating authority';
const COORDINATE = 'Coordinating';

export const ORG_STEPS: Ideas = {
  [IDENTIFY]: 'listing all the activities needed to reach the goals',
  [GROUPING]: 'putting similar activities together in departments',
  [REPORTING]: 'settling who reports to whom',
  [MEASURE]: 'setting checkpoints at which performance can be judged',
  [DELEGATING]: 'giving people the power they need for their duties',
  [COORDINATE]: 'joining up the work of departments so that they do not clash',
};

export const ORG_STEP_SCENES: Scene[] = [
  scene('{p} lists every activity that {co} must carry out to export its goods, from buying to shipping.', IDENTIFY, GROUPING, 'The activities are only being listed at this stage.'),
  scene('Before forming any team at {co}, {p} writes down all the tasks that the new shop will need.', IDENTIFY, REPORTING, 'The work to be done is being found out.'),
  scene('{p} puts hiring, training and pay at {co} together in one personnel department.', GROUPING, IDENTIFY, 'Related activities are being placed in one department.'),
  scene('At {co}, buying, storing and issuing of material are so alike that {p} places them in a single section.', GROUPING, COORDINATE, 'Similar work is being put together.'),
  scene('{p} announces that all five sales officers of {co} will answer to the regional manager.', REPORTING, DELEGATING, 'It is being settled who reports to whom.'),
  scene('{p} draws lines on a chart of {co} so that each person can see who the superior is.', REPORTING, GROUPING, 'The chart fixes the reporting lines.'),
  scene('{p} settles that the output of each section of {co} will be checked every Friday against a set figure.', MEASURE, COORDINATE, 'Checkpoints are being built into the structure.'),
  scene('{p} builds monthly review points into the new structure of {co} so that weak performance shows up early.', MEASURE, REPORTING, 'The structure is being given points at which to judge performance.'),
  scene('{p} gives the store head of {co} the power to buy goods up to ₹ 50,000 without asking.', DELEGATING, REPORTING, 'A right to decide is being passed down.'),
  scene('Having given {q} the duty of running the canteen of {co}, {p} now grants the power to hire two cooks.', DELEGATING, GROUPING, 'Power is being given to match a duty.'),
  scene('Sales at {co} promised goods that production could not make. {p} now has the two heads settle dates together.', COORDINATE, MEASURE, 'The work of two departments is being joined up.'),
  scene('{p} makes sure that the purchase, production and packing sections of {co} work to one common timetable.', COORDINATE, GROUPING, 'Separate sections are being brought into step.'),
];

const COMMAND = 'Unity of command';
const SCALAR = 'Scalar chain (unbroken line of authority)';
const SPECIAL = 'Specialisation';
const PARITY = 'Parity of authority and responsibility';
const SPAN = 'Span of management';
const OBJECTIVE = 'Unity of objective';

export const PRINCIPLES: Ideas = {
  [COMMAND]: 'each person takes orders from only one superior',
  [SCALAR]: 'authority runs step by step from top to bottom without a gap',
  [SPECIAL]: 'each person or group does one kind of work',
  [PARITY]: 'the power given equals the duty given',
  [SPAN]: 'one superior directs only as many people as can be handled',
  [OBJECTIVE]: 'every part of the structure serves the same goal',
};

export const PRINCIPLE_SCENES: Scene[] = [
  scene('At {co}, a fitter gets orders only from the workshop foreman and from nobody else.', COMMAND, SCALAR, 'There is one boss for one worker.', PARITY),
  scene('{p} tells two managers at {co} to stop giving separate orders to the same clerk. One of them will be the clerk’s boss.', COMMAND, SPAN, 'The clerk will now have a single superior.', OBJECTIVE),
  scene('An order from the director of {co} goes to the manager, then the supervisor, then the workers. No level is skipped.', SCALAR, COMMAND, 'Authority moves down link by link.'),
  scene('At {co}, everyone can trace the line of authority from the lowest post up to the chief executive without a break.', SCALAR, SPAN, 'The chain is complete from top to bottom.'),
  scene('One group at {co} only cuts cloth, another only stitches and a third only packs.', SPECIAL, OBJECTIVE, 'Each group does a single kind of work.'),
  scene('{p} divides the accounts work of {co} so that one clerk handles only wages and another only bills.', SPECIAL, PARITY, 'The work is divided so that each person does one kind.'),
  scene('{p} asks {q} to finish a job at {co} by June and gives exactly the powers over people and money that the job needs.', PARITY, COMMAND, 'The power matches the duty.'),
  scene('Whoever answers for quality at {co} also has the right to stop a faulty batch.', PARITY, SPECIAL, 'The duty comes with the power needed for it.'),
  scene('{p} was trying to supervise 40 people directly at {co}. Now four team leaders have ten each.', SPAN, SCALAR, 'The number under one superior has been cut to a workable size.', SPECIAL),
  scene('{p} limits each supervisor of {co} to eight workers, as the work is complex and needs close guidance.', SPAN, COMMAND, 'The limit is on the number directed by one superior.'),
  scene('{p} checks that the aim of every department of {co} supports the aim of the whole firm.', OBJECTIVE, SCALAR, 'All parts are made to serve one goal.'),
  scene('A section of {co} was working for its own fame. {p} redesigns its duties so that it helps the common goal.', OBJECTIVE, SPECIAL, 'The section is brought back to the common goal.'),
];

export const BREACH_SCENES: Scene[] = [
  scene('A typist at {co} gets urgent orders from three managers on the same day and does not know whom to obey.', COMMAND, SPAN, 'One person has three bosses.', SCALAR),
  scene('At {co}, the sales head and the plant head each tell the same driver to be in a different town at noon.', COMMAND, OBJECTIVE, 'One worker has conflicting orders from two superiors.'),
  scene('The managing director of {co} often gives orders straight to workers, leaving out the works manager and the foreman who stand between.', SCALAR, SPAN, 'Links in the chain of authority are being skipped.', COMMAND),
  scene('For six months the post between {p} and the supervisors of {co} has been missing, and nobody knows how orders should reach them.', SCALAR, PARITY, 'There is a gap in the line of authority.'),
  scene('{p} must answer for the output of a workshop at {co} but may not assign jobs or order material.', PARITY, COMMAND, 'The duty is large and the power is nil.'),
  scene('At {co}, {p} may spend lakhs of rupees but is not asked to answer for any result.', PARITY, SCALAR, 'There is power without a matching duty.'),
  scene('{p} directly supervises 60 clerks at {co} on difficult work and cannot give time to any of them.', SPAN, SPECIAL, 'Far too many people report to one superior.'),
  scene('At {co}, 45 engineers on complex jobs all report straight to {p}, and their questions wait for weeks.', SPAN, SCALAR, 'One superior has more people than can be handled.'),
  scene('Each worker at {co} buys material, runs the machine, keeps accounts and drives the van, and does none of these well.', SPECIAL, SPAN, 'Work has not been divided by kind.'),
  scene('The research section of {co} studies toys, although the firm makes only medicines and has no plan to change.', OBJECTIVE, SPECIAL, 'One part is not serving the goal of the whole.'),
  scene('At {co}, the only chemist also answers calls, drives the van and keeps the cash, and the tests are never finished.', SPECIAL, SPAN, 'One person is doing several quite different kinds of work.'),
  scene('The sales section of {co} chases volume at any price, though the firm has decided to sell fewer and better goods.', OBJECTIVE, SCALAR, 'One section is working against the goal of the firm.'),
];

// ---------------------------------------------------------------- c2: formal and informal organisation

const FORMAL = 'formal';
const INFORMAL = 'informal';
export const FORMAL_ROWS: Contrast[] = [
  ['A purchase department of {co} is shown on the organisation chart. A tea group is formed by friends from many departments. What kind of organisation is each?', FORMAL, INFORMAL, 'The department is set up by management; the tea group grows out of friendship.'],
  ['Workers of {co} who speak the same language eat together. A quality section is created by an office order. What kind of organisation is each?', INFORMAL, FORMAL, 'The lunch group arises by itself; the section is created by an order.'],
  ['One set of relations is planned by top management. Another grows from likes and dislikes. What kind of organisation is each?', FORMAL, INFORMAL, 'Planned relations are formal; personal ones are informal.'],
  ['One group has a leader followed only out of respect. Another has a head named by the company. What kind of organisation is each?', INFORMAL, FORMAL, 'Respect alone gives an informal leader; the company appoints a formal head.'],
  ['In one structure, each job has set duties and powers. In another, nobody has a written duty. What kind of organisation is each?', FORMAL, INFORMAL, 'Set duties and powers mark the formal structure.'],
  ['News at {co} travels first through a circle of friends and later through a signed circular. Which organisation carried it each time?', INFORMAL, FORMAL, 'Friends pass news outside official lines; a circular uses the official line.'],
  ['The works committee of {co} is set up under company rules. A cricket group from the same office plays on Sundays. What kind of organisation is each?', FORMAL, INFORMAL, 'Company rules set up the committee; common taste brought the players together.'],
  ['At {co}, a walking group of employees has no chart or rules. The stores section has both. What kind of organisation is each?', INFORMAL, FORMAL, 'A chart and rules belong to the formal organisation.'],
  ['One structure lasts even when all its members change. Another breaks up when two friends quarrel. What kind of organisation is each?', FORMAL, INFORMAL, 'Posts stay when people go; personal ties do not.'],
  ['At {co}, one link comes from rank and another from a shared home town. What kind of organisation does each belong to?', FORMAL, INFORMAL, 'Rank comes from the official structure; a home town is a personal tie.'],
];

export const INFORMAL_CLAIMS: Claim[] = [
  claim('An informal organisation is not shown on the organisation chart.', 'An informal organisation is drawn first on the organisation chart.', 'Took social ties for posts.', 'The chart shows posts and authority, not friendships.'),
  claim('Informal groups arise inside almost every formal organisation.', 'A good formal organisation has no informal groups at all.', 'Expected the chart to stop friendships.', 'People at work form personal ties, whatever the chart says.'),
  claim('A manager can use informal groups to help reach official goals.', 'A manager can only treat informal groups as enemies.', 'Saw only the harm.', 'Informal ties can spread news and build team spirit.'),
  claim('Formal organisation is created on purpose by management.', 'Formal organisation grows by itself out of friendship.', 'Swapped formal and informal.', 'It is planned so that work is divided and authority is clear.'),
  claim('Authority in a formal organisation belongs to the post.', 'Authority in a formal organisation comes from personal charm.', 'Mixed up rank and popularity.', 'Whoever holds the post holds the authority.'),
  claim('An informal leader is followed by choice, not by order.', 'An informal leader is appointed by the board of directors.', 'Took an informal leader for an official.', 'The group accepts the leader; no order is needed.'),
  claim('Formal relations follow rules and procedures.', 'Formal relations follow only likes and dislikes.', 'Gave formal ties an informal base.', 'Likes and dislikes shape informal relations.'),
  claim('Division of labour is one of the pillars of formal organisation.', 'Common hobbies are one of the pillars of formal organisation.', 'Took a social tie for a pillar of structure.', 'Division of labour, chain of authority, structure and span support it.'),
  claim('News in an informal organisation can skip the levels of the chart.', 'News in an informal organisation always travels level by level.', 'Gave it the route of the formal chain.', 'Personal ties do not follow ranks.'),
  claim('Informal groups rest on shared interests and personal ties.', 'Informal groups rest on written duties and powers.', 'Gave them a formal base.', 'Written duties belong to the formal organisation.'),
];

// ---------------------------------------------------------------- c3: forms of organisation

const LINE = 'Line organisation';
const LINE_STAFF = 'Line and staff organisation';
const FUNCTIONAL = 'Functional organisation';
const COMMITTEE = 'Committee organisation';

export const FORMS: Ideas = {
  [LINE]: 'authority runs straight down from superior to subordinate, with no specialists',
  [LINE_STAFF]: 'line managers command, and specialists only advise them',
  [FUNCTIONAL]: 'each specialist gives orders on one function to the same workers',
  [COMMITTEE]: 'a group meets to discuss and decide or advise together',
};

export const FORM_SCENES: Scene[] = [
  scene('At {co}, orders pass from the owner to the manager to the foreman to the workers. There are no advisers.', LINE, LINE_STAFF, 'There is one straight line of command and no specialist.'),
  scene('{co} is run like an army unit: each person has one commander, and no experts are attached.', LINE, FUNCTIONAL, 'A single vertical chain, as in the army, is the mark of this form.'),
  scene('In a small workshop, {p} commands the supervisor, who commands six workers. Nobody else gives advice or orders.', LINE, LINE_STAFF, 'Only a direct vertical relation exists.'),
  scene('At {co}, the works manager gives all the orders, but a legal adviser and a research expert offer advice when asked.', LINE_STAFF, FUNCTIONAL, 'Experts advise, while command stays with the line.'),
  scene('A quality expert at {co} can suggest a new method, but only the production manager can order the workers to use it.', LINE_STAFF, FUNCTIONAL, 'The expert has no power of command.'),
  scene('{co} keeps its chain of command and adds tax and personnel experts to help its managers decide.', LINE_STAFF, LINE, 'Advisers are added to a line structure.'),
  scene('Each worker at {co} takes orders on speed from one boss, on repairs from another and on discipline from a third.', FUNCTIONAL, LINE_STAFF, 'Several specialists command the same worker, each on one function.'),
  scene('At {co}, the repairs expert may order any worker in any department on matters of repair.', FUNCTIONAL, LINE_STAFF, 'The specialist has the right to give orders on the function.'),
  scene('Eight managers of {co} meet each month to settle matters that touch several departments, and they decide together.', COMMITTEE, LINE_STAFF, 'A group decides together in a meeting.'),
  scene('To choose a new site, {co} appoints seven people who discuss it at meetings and give one joint opinion.', COMMITTEE, LINE_STAFF, 'It is a body of persons who consider a matter together.'),
  scene('A fitter at {co} must obey the tool expert on tools, the records expert on records and the safety expert on safety.', FUNCTIONAL, LINE_STAFF, 'Three specialists command one worker, each in one field.'),
  scene('A panel of nine at {co} weighs loan requests at a weekly meeting, and each decision is that of the whole panel.', COMMITTEE, FUNCTIONAL, 'A group discusses and decides as one body.'),
];

const PERSONAL = 'Personal staff';
const SPECIALISED = 'Specialised staff';
const GENERAL = 'General staff';
const LINE_MANAGER = 'Line manager, not staff';

export const STAFF_KINDS: Ideas = {
  [PERSONAL]: 'helps one particular manager',
  [SPECIALISED]: 'gives expert help in one field to all departments that need it',
  [GENERAL]: 'brings experts from different fields together to advise the top',
  [LINE_MANAGER]: 'commands people and answers directly for results',
};

export const STAFF_SCENES: Scene[] = [
  scene('{p} is the assistant to the managing director of {co}, keeping the director’s papers and diary in order.', PERSONAL, GENERAL, 'The help goes to one manager.'),
  scene('{p} works only for the chairperson of {co}: drafting the chairperson’s speeches and screening visitors.', PERSONAL, SPECIALISED, 'The post serves a single superior.'),
  scene('{p} is private secretary to the works head of {co}.', PERSONAL, LINE_MANAGER, 'A private secretary assists one person.'),
  scene('The research and development cell of {co} gives technical help to any department that asks.', SPECIALISED, GENERAL, 'It is expertise in one field, open to all.'),
  scene('The personnel section of {co} advises every department on hiring, but cannot order any of them.', SPECIALISED, LINE_MANAGER, 'It serves the whole firm in one field and has no command.'),
  scene('An accounts expert at {co} explains costing questions to all the department heads.', SPECIALISED, PERSONAL, 'It is one field of expertise shared by all.'),
  scene('A financial adviser, a technical adviser and a legal adviser together guide the top management of {co}.', GENERAL, SPECIALISED, 'Experts from several fields advise the top.'),
  scene('The board of {co} is supported by a panel of experts drawn from finance, engineering and marketing.', GENERAL, PERSONAL, 'It is a set of experts in different areas helping the top.'),
  scene('{p} heads production at {co}, commands 80 workers and answers for the daily output.', LINE_MANAGER, SPECIALISED, 'There is command over people and direct duty for results.'),
  scene('{p} is a sales manager at {co}: twelve officers obey {p}, who must reach the sales target.', LINE_MANAGER, GENERAL, 'The post has command and carries the target.'),
  scene('{co} keeps an economist, an engineer and a lawyer at its head office to counsel the directors.', GENERAL, SPECIALISED, 'Experts from different fields advise the top together.'),
];

const ROUTE = 'Route clerk';
const CARD = 'Instruction card clerk';
const TIME = 'Time and cost clerk';
const DISCIPLINE = 'Shop disciplinarian';
const GANG = 'Gang boss';
const SPEED = 'Speed boss';
const REPAIR = 'Repair boss';
const INSPECTOR = 'Inspector';

export const FOREMEN: Ideas = {
  [ROUTE]: 'fixes the order in which jobs move through the shop',
  [CARD]: 'writes down detailed directions for each job',
  [TIME]: 'keeps records of time taken, pay and cost',
  [DISCIPLINE]: 'deals with absence and breaches of rules',
  [GANG]: 'sets up tools and machines for a group of workers',
  [SPEED]: 'sees that machines run at the best speed',
  [REPAIR]: 'keeps machines clean and in working order',
  [INSPECTOR]: 'checks that the work meets the quality wanted',
};

export const FOREMAN_SCENES: Scene[] = [
  scene('{p} decides that each casting at {co} goes first to the lathe, then to drilling and then to polishing.', ROUTE, CARD, 'The path of the job through the shop is being fixed.'),
  scene('{p} writes a sheet for the workers of {co} on how each job is to be done, with sizes, tools and method.', CARD, ROUTE, 'Written directions for the job are being prepared.'),
  scene('{p} notes the hours each worker of {co} spends on a job and works out pay and cost from them.', TIME, SPEED, 'Records of time and cost are being kept.'),
  scene('{p} looks into cases of absence without leave and quarrels on the shop floor of {co}.', DISCIPLINE, INSPECTOR, 'The matter is order and conduct.'),
  scene('Before work begins, {p} lays out the tools and sets up the machines for a group of workers at {co}.', GANG, REPAIR, 'Tools and machines are being made ready for the group.'),
  scene('{p} sees that no machine at {co} runs slower or faster than its best rate.', SPEED, REPAIR, 'The rate of the machine is the concern.'),
  scene('{p} sees that machines at {co} are oiled, cleaned and mended.', REPAIR, GANG, 'Upkeep of machines is the concern.'),
  scene('{p} measures finished parts at {co} and rejects those that are not of the right size.', INSPECTOR, SPEED, 'The quality of the work is being checked.'),
  scene('{p} draws up the path by which each order at {co} passes from one machine to the next.', ROUTE, CARD, 'The sequence of operations is being laid down.'),
  scene('Workers of {co} collect from {p} a sheet that states the tools, sizes and method for the job.', CARD, GANG, 'The sheet carries detailed directions.'),
  scene('{p} collects the job slips of {co}, adds up the hours and tells each worker what has been earned.', TIME, CARD, 'Hours and pay are being recorded.'),
  scene('A worker of {co} who has broken the rules of conduct twice is called to see {p}.', DISCIPLINE, INSPECTOR, 'A breach of rules is being dealt with.'),
  scene('{p} has the machine fitted up and the material at hand for the team at {co} before the first piece is made.', GANG, SPEED, 'Tools, machine and material are being got ready.'),
  scene('A lathe at {co} is turning too slowly for the metal in use. {p} fixes the rate at which it should run.', SPEED, GANG, 'The rate of the machine is being set right.'),
  scene('{p} goes round {co} making sure that belts are tight, dust is cleared and worn parts are changed.', REPAIR, INSPECTOR, 'The machines are being kept in working order.'),
  scene('{p} tests one finished valve in ten at {co} to see whether the quality is up to the mark.', INSPECTOR, REPAIR, 'Finished work is being checked for quality.'),
];

export const COMMITTEE_ROWS: Contrast[] = [
  ['{co} has a permanent finance committee. It also forms a group to study one fire and end after its report. How is each classed?', 'standing', 'ad hoc', 'The first is permanent; the second ends when its job is over.'],
  ['{co} forms a group to plan its silver jubilee only. It also has a safety committee that meets every month, year after year. How is each classed?', 'ad hoc', 'standing', 'The jubilee group is temporary; the safety committee is permanent.'],
  ['One committee of {co} decides and its decisions are carried out. Another only gives advice. How is each classed?', 'line', 'staff', 'Power to decide marks a line committee; pure advice marks a staff committee.'],
  ['A committee of {co} suggests names for a post but cannot appoint. Another has the power to appoint. How is each classed?', 'staff', 'line', 'The first advises; the second decides.'],
  ['One committee is part of the structure of {co}, with a written field of work. Another is a few managers who meet as needed, outside the structure. How is each classed?', 'formal', 'informal', 'A place in the structure and a clear field of work make a committee formal.'],
  ['A few heads of {co} chat weekly about a tricky matter, with no written charge. The audit committee has a written charge from the board. How is each classed?', 'informal', 'formal', 'A written charge within the structure makes a committee formal.'],
  ['A group of {co} meets once to settle a strike and is then closed. The welfare committee has existed for twenty years. How is each classed?', 'ad hoc', 'standing', 'One was made for a single problem; the other is lasting.'],
  ['The executive committee of {co} runs its affairs with full power. A panel of experts gives it opinions. How is each classed?', 'line', 'staff', 'One has authority to act; the other only counsels.'],
  ['The canteen committee of {co} goes on from year to year. Five managers form a group to choose one new printer and then part. How is each classed?', 'standing', 'ad hoc', 'The first is lasting; the second ends with its single task.'],
  ['A committee of {co} studies costs and sends suggestions to the director. Another fixes prices, and its word is final. How is each classed?', 'staff', 'line', 'Suggestions are advice; a final word is a power to decide.'],
];

export const FORM_CLAIMS: Claim[] = [
  claim('Functional organisation breaks unity of command.', 'Functional organisation keeps strict unity of command.', 'Missed the many bosses.', 'One worker receives orders from several specialists.'),
  claim('Line organisation is simple and fixes responsibility clearly.', 'Line organisation makes it hard to say who is responsible.', 'Gave it the weakness of another form.', 'Each person has one superior and a clear duty.'),
  claim('Line organisation can overload the head of a department.', 'Line organisation gives the head of a department too little to do.', 'Reversed the burden.', 'Without specialists, all the work of deciding falls on one person.'),
  claim('In line and staff organisation, conflict between the two groups is common.', 'In line and staff organisation, conflict between the two groups is impossible.', 'Saw only the ideal case.', 'Line managers may resent advice, and staff may feel ignored.'),
  claim('Staff officers advise but normally do not command the workers.', 'Staff officers command the workers but never advise.', 'Swapped line and staff.', 'Command stays with the line.'),
  claim('In a committee, no single member can be held to blame for a wrong decision.', 'In a committee, each member alone is blamed for the whole decision.', 'Missed shared responsibility.', 'The decision is joint, so blame is spread.'),
  claim('Committees pool knowledge but take more time and money.', 'Committees are the fastest and cheapest way to decide.', 'Forgot the time spent in meetings.', 'Discussion by many people is slow and costly.'),
  claim('The functional form is linked with F. W. Taylor.', 'The functional form is linked with Abraham Maslow.', 'Mixed up two thinkers.', 'Taylor split the work of the foreman among eight specialists; Maslow wrote on needs.'),
  claim('Line and staff organisation joins expert advice with unity of command.', 'Line and staff organisation gives up unity of command for expert advice.', 'Took it for the functional form.', 'Experts only advise, so each worker still has one superior.'),
];

// ---------------------------------------------------------------- c4: authority, responsibility, accountability

const AUTHORITY = 'Authority';
const RESPONSIBILITY = 'Responsibility';
const ACCOUNTABILITY = 'Accountability';
const POWER = 'Personal influence';

export const ARA: Ideas = {
  [AUTHORITY]: 'the official right to decide and give orders',
  [RESPONSIBILITY]: 'the duty to carry out the work assigned',
  [ACCOUNTABILITY]: 'having to answer to a superior for the results',
  [POWER]: 'sway over others that comes from the person, not from the post',
};

export const ARA_SCENES: Scene[] = [
  scene('As store head of {co}, {p} may sign purchase orders and tell the store clerks what to do.', AUTHORITY, RESPONSIBILITY, 'These are official rights to decide and to give orders.'),
  scene('The post of branch manager at {co} carries the right to approve loans up to ₹ 2,00,000.', AUTHORITY, POWER, 'The right belongs to the post and has a limit.'),
  scene('A letter from {co} says that {p} can now sanction leave for the team.', AUTHORITY, ACCOUNTABILITY, 'An official right is being granted.'),
  scene('{p} has been given the job of packing 500 boxes a day at {co} and is bound to do it.', RESPONSIBILITY, ACCOUNTABILITY, 'It is an obligation to perform an assigned task.'),
  scene('On joining {co}, {p} accepts the duty of keeping the cash book up to date.', RESPONSIBILITY, AUTHORITY, 'A duty has been assigned and accepted.'),
  scene('{p} is bound by the job at {co} to inspect every lift once a week.', RESPONSIBILITY, ACCOUNTABILITY, 'It is the task that must be performed.'),
  scene('At the end of the quarter, {p} must explain to the director of {co} why the target was missed.', ACCOUNTABILITY, RESPONSIBILITY, 'Results are being answered for before a superior.'),
  scene('The superior of {p} at {co} reviews what was achieved and asks {p} to justify the shortfall.', ACCOUNTABILITY, AUTHORITY, 'The subordinate is answering for performance.'),
  scene('{p} holds no post of command at {co}, yet colleagues follow {p} because they admire {p}.', POWER, AUTHORITY, 'People follow the person, not the post.'),
  scene('Workers at {co} turn to an old clerk with no official powers for advice and do as the clerk suggests.', POWER, AUTHORITY, 'The sway comes from respect, without any official right.'),
  scene('{p} stands before the board of {co} to answer for the way the money for the new hall was used.', ACCOUNTABILITY, RESPONSIBILITY, 'The use of money is being answered for before superiors.'),
  scene('Nobody at {co} has to obey {p}, a junior designer, yet the whole team copies what {p} does.', POWER, AUTHORITY, 'The team is swayed by the person, without any official right.'),
];

export const ARA_CLAIMS: Claim[] = [
  claim('Authority flows downward, while responsibility flows upward.', 'Authority flows upward, while responsibility flows downward.', 'Reversed both flows.', 'A superior passes authority down; a subordinate is responsible to the superior above.'),
  claim('Authority can be delegated, but responsibility cannot be passed on fully.', 'Responsibility can be passed on fully, but authority cannot be delegated.', 'Swapped authority and responsibility.', 'The one who delegates still answers to the superior above.'),
  claim('Authority belongs to the post, not to the person holding it.', 'Authority belongs to the person and leaves with the person.', 'Tied authority to the individual.', 'The next holder of the post gets the same authority.'),
  claim('Authority has limits set by rules and policies.', 'Authority has no limits once it is granted.', 'Took authority for absolute power.', 'Each post has a defined area of authority.'),
  claim('Responsibility can be given only to people.', 'Responsibility can be given to a machine.', 'Forgot that it is an obligation.', 'Only a human being can owe a duty and answer for it.'),
  claim('Accountability arises when a person accepts authority and duty.', 'Accountability arises only when something goes wrong.', 'Took it for blame.', 'The need to answer begins with the task, whatever the result.'),
  claim('Authority without responsibility may be misused.', 'Authority without responsibility makes a person careful.', 'Missed the reason for parity.', 'With nothing to answer for, power can be used carelessly.'),
  claim('Responsibility without authority leaves a person unable to perform.', 'Responsibility without authority makes the work easier.', 'Missed the need for power to act.', 'A duty needs the right to use people, money and material.'),
  claim('A responsibility chart shows who does, approves, is consulted and is informed.', 'A responsibility chart shows only the pay of each person.', 'Took it for a pay sheet.', 'It links tasks with the part each person plays.'),
];

// ---------------------------------------------------------------- c5: delegation

const RESULTS = 'Settling the results expected';
const DUTIES = 'Assigning duties';
const GRANT = 'Granting authority';
const ANSWER = 'Creating accountability';

export const DELEGATION_STEPS: Ideas = {
  [RESULTS]: 'deciding what the subordinate is to achieve',
  [DUTIES]: 'telling the subordinate which tasks to do',
  [GRANT]: 'giving the right to use resources and take decisions',
  [ANSWER]: 'making the subordinate answer for the performance',
};

export const DELEGATION_SCENES: Scene[] = [
  scene('Before handing anything over, {p} settles what is to be achieved: complaints at {co} should fall by half.', RESULTS, DUTIES, 'The outcome wanted is being fixed first.'),
  scene('{p} first writes down the outcome wanted from {q}: a clean audit of the stores of {co} by March.', RESULTS, ANSWER, 'The end to be achieved is being defined.'),
  scene('{p} tells {q}: “From today you will handle hall booking and guest lists for {co}.”', DUTIES, GRANT, 'Tasks are being given to the subordinate.'),
  scene('{p} looks at the skill and experience of each clerk at {co} and allots a separate task to each.', DUTIES, RESULTS, 'Work is being assigned to suit each person.'),
  scene('{p} tells {q}: “You may spend up to ₹ 30,000 for {co} and choose the vendor yourself.”', GRANT, DUTIES, 'A right to use money and decide is being given.'),
  scene('{p} signs a note that lets {q} use two vans and hire a helper for the work of {co}.', GRANT, ANSWER, 'The right to use resources is being passed down.'),
  scene('{p} tells {q}: “On the 1st you will report to me on how the work at {co} was done, and I shall judge it.”', ANSWER, GRANT, 'The subordinate is being made to answer for the work.'),
  scene('{p} sets up a weekly review at which {q} must explain the progress of the work given at {co}.', ANSWER, RESULTS, 'A means of answering for performance is being set up.'),
  scene('Before any task is discussed, {p} and {q} agree on the aim: the new shop of {co} open by 1 May within ₹ 5,00,000.', RESULTS, DUTIES, 'The end to be reached is being settled.'),
  scene('{p} gives {q} the work of checking and filing the bills of {co}.', DUTIES, RESULTS, 'A task is being handed to the subordinate.'),
  scene('{p} signs an order at {co}: “{q} may now sign receipts without asking me.”', GRANT, DUTIES, 'A right to act is being passed down.'),
  scene('{p} makes it clear that {q} must explain any delay in the work given at {co}.', ANSWER, RESULTS, 'The subordinate is being made answerable.'),
];

const LOVE = 'Love of power';
const NO_TRUST = 'No confidence in subordinates';
const EXPOSED = 'Fear of being outshone';
const NO_CONTROL = 'No means of control';
const SAFE = 'Subordinate wants to play safe';
const LOADED = 'Subordinate is already overloaded';
const NO_REWARD = 'No incentive for the subordinate';

export const BARRIERS: Ideas = {
  [LOVE]: 'the manager enjoys deciding everything and does not want to share it',
  [NO_TRUST]: 'the manager doubts the ability of the team',
  [EXPOSED]: 'the manager fears that a subordinate will look better',
  [NO_CONTROL]: 'the manager has no way to check how the power is used',
  [SAFE]: 'the subordinate fears mistakes and prefers to ask the boss',
  [LOADED]: 'the subordinate has no time for more work',
  [NO_REWARD]: 'the subordinate sees nothing to gain from extra duty',
};

export const BARRIER_SCENES: Scene[] = [
  scene('{p} delegates nothing at {co} because having everyone wait outside for a signature feels good.', LOVE, NO_TRUST, 'The manager enjoys the power itself.', EXPOSED),
  scene('{p} likes to be the only one at {co} who can say yes or no, and keeps all powers for that reason.', LOVE, NO_CONTROL, 'The wish to dominate stops delegation.', EXPOSED),
  scene('{p} says: “My team at {co} is not capable. If I hand over the work, they will spoil it.”', NO_TRUST, LOVE, 'The manager doubts the ability of the team.'),
  scene('{p} redoes every letter drafted by the staff of {co}, sure that none of them can write well.', NO_TRUST, EXPOSED, 'The manager does not rely on the staff.'),
  scene('{p} keeps {q} away from big jobs at {co}, worried that {q} will do them better and get noticed.', EXPOSED, NO_TRUST, 'The manager fears comparison with a subordinate.'),
  scene('{p}, who is weak at the job, hides work from the team at {co} so that nobody will discover it.', EXPOSED, LOVE, 'The manager fears being shown up.'),
  scene('{p} would share powers at {co}, but there are no reports or checks to show how they are being used.', NO_CONTROL, NO_TRUST, 'There is no system for checking.'),
  scene('{p} offers {q} the power to approve bills at {co}. {q} says: “What if I go wrong? You decide.”', SAFE, LOADED, 'The subordinate fears mistakes and leans on the boss.'),
  scene('{q} asks {p} about every small matter at {co}, though {q} has the power to decide, so that no blame can follow.', SAFE, NO_REWARD, 'The subordinate avoids the risk of deciding.'),
  scene('{q} already works twelve hours a day at {co} and turns down new duties for want of time.', LOADED, SAFE, 'The subordinate has no room for more work.'),
  scene('{q} says: “Extra duty at {co} brings no praise, pay or promotion, so why should I take it?”', NO_REWARD, LOADED, 'Nothing is offered for taking on more.'),
  scene('{p} says: “Once I let others sign for {co}, I have no reports to show me what they sign.”', NO_CONTROL, NO_TRUST, 'The manager lacks a means of checking.'),
  scene('{q} at {co} has three projects running and no free hour left, so {p} cannot hand over a fourth.', LOADED, NO_REWARD, 'The subordinate has more than enough to do.'),
  scene('Those who accept more work at {co} get the same pay and no thanks, so {q} politely refuses.', NO_REWARD, SAFE, 'Extra duty brings the subordinate no gain.'),
];

export const DELEGATION_CASES: Case[] = [
  kase('{p}, a manager at {co}, gave {q} the job of dispatch along with full powers. Dispatch failed. The director asks who must answer to the director. What is right?', 'The manager, who still answers to the director', [
    ['Only the subordinate, as the powers were passed on', 'Thought responsibility was handed over with authority.', 'Authority can be delegated; final responsibility stays with the one who delegates.'],
    ['Nobody, as the work had been delegated', 'Let delegation wipe out the duty.', 'Someone always answers for the work.'],
    ['The director, as the most senior person', 'Went up one level too far.', 'The question is who answers to the director.'],
  ], 'Responsibility is absolute: the manager answers upward, and the subordinate answers to the manager.'),
  kase('{p} asks {q} to double the sales of {co} in a district but refuses any power to hire, travel or give discounts. Which principle of delegation is ignored?', 'Parity of authority and responsibility', [
    ['Unity of command', 'Looked for a second boss.', 'Only one superior is mentioned.'],
    ['Absoluteness of responsibility', 'Looked for a manager dodging blame.', 'The fault is the lack of power given.'],
    ['Delegation by results expected', 'Missed that the result was stated.', 'The result wanted is clear: double the sales.'],
  ], 'A heavy duty was given without the power to carry it out.'),
  kase('{q} at {co} has the power to approve bills up to ₹ 10,000 but sends a bill of ₹ 4,000 to {p} for a decision. Which principle is being ignored?', 'Authority level principle', [
    ['Unity of command', 'Looked for a second boss.', 'There is only one superior here.'],
    ['Parity of authority and responsibility', 'Thought the power was too small.', 'The power covers this bill easily.'],
    ['Absoluteness of responsibility', 'Looked for blame being passed on.', 'The issue is a decision sent up needlessly.'],
  ], 'Matters within one’s own authority should be decided at that level and not sent up.'),
  kase('After giving {q} the power to plan tours at {co}, {p} finds the power being misused. What can {p} do?', 'Reduce or take back the power', [
    ['Nothing, as delegated power is gone for ever', 'Thought delegation is a gift for good.', 'The one who delegates keeps overall authority.'],
    ['Ask the workers to vote on it', 'Mixed up delegation and election.', 'The power came from the superior, who can change it.'],
    ['Resign, as the authority now belongs to the other', 'Thought the manager lost the post.', 'Delegation does not reduce the manager’s own authority.'],
  ], 'A manager who delegates can enlarge, reduce or withdraw the authority given.'),
  kase('{p} wants to give away every power and duty of the post at {co} to {q} and do nothing. Why is this not delegation?', 'It amounts to giving up the post itself', [
    ['It gives too little power to the subordinate', 'Read it the wrong way round.', 'Everything is being given, not too little.'],
    ['It breaks the scalar chain by adding a level', 'Looked at the structure.', 'No level is being added.'],
    ['It is correct delegation in its best form', 'Thought more is always better.', 'A manager must keep overall control and policy matters.'],
  ], 'Delegation passes on part of the authority; passing on all of it is abandoning the job.'),
  kase('At {co}, {q} reports to both {p} and the accounts head for the same task, and their orders clash. What should be done?', 'Make one of them the superior for that task', [
    ['Let both give orders on alternate days', 'Kept two bosses.', 'The clash would go on.'],
    ['Let the subordinate choose which order to obey', 'Put the burden on the wrong person.', 'The structure, not the subordinate, must fix the line of command.'],
    ['Give the subordinate more tasks', 'Added load.', 'The trouble lies in double command, not in the number of tasks.'],
  ], 'Unity of command: for one task a person should take orders from one superior.'),
  kase('{p} tells {q}: “Take some of my work at {co}. Do whatever you feel is right.” No task, limit or result is named. What is the main fault?', 'Functions and limits are not defined', [
    ['Too many superiors are involved', 'Looked for double command.', 'Only one superior is speaking.'],
    ['The subordinate is given a reward', 'Added a fact.', 'No reward is mentioned.'],
    ['The manager keeps too much control', 'Read it the wrong way round.', 'The trouble is that nothing is made clear.'],
  ], 'A subordinate needs to know the task, the result wanted and the limits of power.'),
  kase('{p} delegates routine work at {co} but keeps policy decisions and a weekly review. Is this sound?', 'Yes: routine goes down, policy and control stay', [
    ['No: a manager must delegate policy first', 'Reversed what is normally delegated.', 'Policy stays with the manager; routine is passed on.'],
    ['No: a review shows that nothing was delegated', 'Took a check for a refusal to delegate.', 'Checking is part of delegation.'],
    ['Yes: the manager is now free of all responsibility', 'Thought responsibility was passed on.', 'The manager still answers for the work.'],
  ], 'Sound delegation passes on routine decisions and keeps policy and overall control.'),
];

// ---------------------------------------------------------------- c6: centralisation and decentralisation

const CENTRAL = 'Centralisation';
const DECENTRAL = 'Decentralisation';
const DELEGATION = 'Delegation to one person';
const DISPERSION = 'Dispersion of locations only';
const DIVISION = 'Division of work';

export const SPREAD: Ideas = {
  [CENTRAL]: 'the right to decide is kept at the top',
  [DECENTRAL]: 'the right to decide is spread through all levels as a matter of policy',
  [DELEGATION]: 'one superior passes some authority to one subordinate',
  [DISPERSION]: 'work is done in many places, but the right to decide has not moved',
  [DIVISION]: 'tasks are split among people by kind of work',
};

export const SPREAD_SCENES: Scene[] = [
  scene('At {co}, even the colour of envelopes is decided by the managing director.', CENTRAL, DISPERSION, 'All decisions, big and small, stay at the top.'),
  scene('No manager at {co} may spend a rupee or grant a day’s leave without word from the top.', CENTRAL, DELEGATION, 'The lower levels have no right to decide.'),
  scene('{co} is built so that only its chief executive takes decisions, and the rest carry them out.', CENTRAL, DECENTRAL, 'Authority is gathered at one point.'),
  scene('As a policy, {co} lets managers at every level decide most matters, and the top keeps only overall control.', DECENTRAL, DELEGATION, 'Authority is spread through the whole organisation.'),
  scene('Each product division of {co} plans, buys and hires on its own, and so do the units inside each division.', DECENTRAL, DISPERSION, 'Authority has been pushed down to many levels and units.', DIVISION),
  scene('{co} rewrites its rules so that all decisions are made at the lowest level able to make them.', DECENTRAL, CENTRAL, 'The spread of authority is systematic and covers the whole firm.'),
  scene('{p} lets the assistant, {q}, approve small bills. Nothing else changes at {co}.', DELEGATION, DECENTRAL, 'Authority passes from one person to another; it is not a policy for the whole firm.'),
  scene('While on leave, {p} gives {q} the power to sign letters for {co}.', DELEGATION, CENTRAL, 'One superior passes a power to one subordinate.'),
  scene('{co} opens offices in ten cities, but every decision still comes from the head office.', DISPERSION, DECENTRAL, 'The offices have spread; the authority has not.', CENTRAL),
  scene('{co} shifts its machines to three towns. The managers there must ask the top about everything, as before.', DISPERSION, DECENTRAL, 'Only the place of work has changed.', CENTRAL),
  scene('At {co}, one group designs, another prints and a third binds. Who decides what has not changed.', DIVISION, DELEGATION, 'Tasks are split by kind; no right to decide has moved.', DISPERSION),
  scene('{p} splits the work of one clerk of {co} between two, one for letters and one for bills. No powers are given to either.', DIVISION, DELEGATION, 'Only tasks are divided; no authority is passed on.'),
];

export const DELEGATION_ROWS: Contrast[] = [
  ['How far does each one reach?', 'one superior and one subordinate', 'the whole organisation', 'Delegation is between two people; decentralisation spreads through all levels.'],
  ['Is each one necessary for a manager or optional for the firm?', 'necessary', 'optional', 'No manager can work without delegating; the top may or may not choose to decentralise.'],
  ['Who controls the work given in each case?', 'the superior who gave it', 'heads of departments, with overall control at the top', 'In decentralisation the top keeps only overall control.'],
  ['Is each one a process or an end result?', 'a process', 'an end result', 'Repeated delegation down to the lowest level results in decentralisation.'],
  ['Is each one a technique or also a philosophy of management?', 'a technique', 'a technique and a philosophy', 'Delegation is a way to get work done; decentralisation is also a belief about how to run the firm.'],
  ['When is each one complete?', 'when one person passes authority to another', 'when authority is passed down at all levels', 'One act completes delegation; decentralisation needs it everywhere.'],
  ['How much freedom does a subordinate usually get in each?', 'less', 'more', 'In decentralisation, units act largely on their own.'],
  ['Which case shows each one?', 'a manager lets one clerk sign receipts', 'a firm lets every level settle its own matters', 'One pair of people is delegation; a policy for every level is decentralisation.'],
];

export const DECENTRAL_CLAIMS: Claim[] = [
  claim('Decentralisation gives lower managers practice in taking decisions.', 'Decentralisation stops lower managers from learning to decide.', 'Reversed the effect.', 'People learn to decide by deciding.'),
  claim('Decentralisation frees the top for policy matters.', 'Decentralisation loads the top with routine matters.', 'Reversed the effect on the top.', 'Routine decisions move down, so the top has time for policy.'),
  claim('Decentralisation can make uniform practice harder to keep.', 'Decentralisation makes every unit follow identical practice.', 'Missed a drawback.', 'Units that decide for themselves may choose different ways.'),
  claim('In practice no firm is wholly centralised or wholly decentralised.', 'In practice a firm must be wholly centralised or wholly decentralised.', 'Saw two boxes in place of a scale.', 'Every structure has some of each.'),
  claim('Decentralisation may duplicate staff and facilities.', 'Decentralisation always reduces staff and facilities.', 'Saw only savings.', 'Each unit may need its own staff and equipment, which adds cost.'),
  claim('Decisions near the spot can be quicker and better informed.', 'Decisions near the spot are always slower.', 'Missed the gain in speed.', 'Those on the spot know the facts and need not wait for the top.'),
  claim('Coordination is harder when units have much freedom.', 'Coordination is automatic when units have much freedom.', 'Assumed harmony.', 'Units may pull in different directions unless they are joined up.'),
  claim('A shortage of able lower managers limits decentralisation.', 'A shortage of able lower managers helps decentralisation.', 'Missed a precondition.', 'Authority can be spread only where people can use it well.'),
  claim('Opening branches in many cities is not in itself decentralisation.', 'Opening branches in many cities is in itself decentralisation.', 'Took places for powers.', 'What matters is where decisions are made, not where the offices are.'),
];

// ---------------------------------------------------------------- c7: span of management

export const SPAN_CLAIMS: Claim[] = [
  claim('A narrow span leads to more levels in the structure.', 'A narrow span leads to fewer levels in the structure.', 'Reversed the link with levels.', 'If each superior has few subordinates, more superiors and levels are needed.'),
  claim('A wide span may overload the superior.', 'A wide span leaves the superior with nothing to do.', 'Reversed the load.', 'More people mean more relationships to handle.'),
  claim('A wide span suits simple, repeated work done by trained people.', 'A wide span suits complex work done by raw beginners.', 'Missed the need for guidance.', 'Trained people on simple work need little supervision.'),
  claim('Many levels can slow and distort communication.', 'Many levels always speed up communication.', 'Missed the cost of extra levels.', 'A message passes through more hands.'),
  claim('Graicunas counted relationships between a superior and subordinates.', 'Graicunas counted the needs that motivate workers.', 'Mixed up two thinkers.', 'The needs hierarchy is Maslow’s; Graicunas dealt with the span.'),
  claim('As subordinates are added, relationships grow faster than their number.', 'As subordinates are added, relationships grow at the same rate as their number.', 'Counted only direct relationships.', 'Cross and group relationships multiply with each new person.'),
  claim('Span of control is another name for span of management.', 'Span of control means the number of products a firm makes.', 'Read “span” as a range of goods.', 'It is the number of people whom one superior directs.'),
  claim('The best span depends on the work, the people and the manager.', 'The best span is the same number for every manager.', 'Looked for one magic number.', 'A sound span balances levels against the load of supervision.'),
  claim('A flat structure has few levels and wide spans.', 'A flat structure has many levels and narrow spans.', 'Swapped flat and tall.', 'Wide spans need fewer superiors, so there are fewer levels.'),
  claim('Clear plans and able subordinates let one superior direct more people.', 'Clear plans and able subordinates mean that one superior can direct fewer people.', 'Reversed the effect.', 'Less guidance is needed, so a wider span becomes possible.'),
];
