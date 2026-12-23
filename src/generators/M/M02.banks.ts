/**
 * M02 banks: the nature and limits of planning, its steps and approaches, kinds of plans, planning
 * premises, types of decisions, the decision process, and the conditions and techniques of deciding.
 */
import { claim, kase, scene, type Case, type Claim, type Contrast, type Ideas, type Scene } from './M01.shared';

// ---------------------------------------------------------------- c1: nature and limits of planning

const PRIMARY = 'Primary function';
const GOALS = 'Goal-oriented';
const MENTAL = 'Intellectual process';
const PERVASIVE = 'Pervasive';
const CHOICE = 'Choice among alternatives';
const FLEXIBLE = 'Flexible';

export const PLAN_FEATURES: Ideas = {
  [PRIMARY]: 'it comes before the other functions and gives them their base',
  [GOALS]: 'it fixes the results wanted and the way to reach them',
  [MENTAL]: 'it calls for thinking with facts before acting',
  [PERVASIVE]: 'it is done at every level and in every department',
  [CHOICE]: 'it picks one course out of several',
  [FLEXIBLE]: 'it can be altered when conditions change',
};

export const PLAN_FEATURE_SCENES: Scene[] = [
  scene('{p} cannot design the posts, hire people or set standards for {co} until it is settled what the firm is going to do.', PRIMARY, GOALS, 'The other functions have to wait for the plan.', MENTAL),
  scene('At {co}, organising, staffing, leading and controlling all begin only after the plan is ready.', PRIMARY, PERVASIVE, 'The plan comes first and the rest follow.'),
  scene('{p} refuses to guess. Facts are studied and thought through before {p} writes a single line of the plan.', MENTAL, CHOICE, 'Thinking on the basis of facts comes before action.'),
  scene('{p} tells the team: “Think first and act later. A plan is made with the mind, not with the hands.”', MENTAL, PRIMARY, 'The remark is about careful thought.'),
  scene('The board of {co} plans for five years, the sales head for a quarter and the shift supervisor for tomorrow.', PERVASIVE, GOALS, 'All levels are planning.'),
  scene('Purchase, sales, accounts and stores at {co} each draw up a plan of their own.', PERVASIVE, CHOICE, 'Planning is found in every department.'),
  scene('{co} could rent, buy or share a warehouse. {p} compares the three and settles on one.', CHOICE, MENTAL, 'One course is being picked from three.', GOALS),
  scene('Only one road leads to the site of {co}, so {p} says that there is no route to plan.', CHOICE, FLEXIBLE, 'Without a second course there is nothing to choose, and so nothing to plan.'),
  scene('When heavy rain shut the port, {p} changed the shipping plan of {co} to use the railway.', FLEXIBLE, CHOICE, 'The plan was altered to suit a new condition.'),
  scene('{co} revises its yearly plan in October because prices have moved away from the forecast.', FLEXIBLE, PERVASIVE, 'The plan bends when its assumptions change.'),
  scene('Every page of the plan of {co} is tied to one aim: a 10% share of the market in two years.', GOALS, PRIMARY, 'The plan is built around a result.'),
  scene('{p} strikes out an activity from the plan of {co} because it adds nothing to the result wanted.', GOALS, MENTAL, 'Activities are kept only if they serve the aim.', CHOICE),
  scene('{p}, who heads a team of four cleaners at {co}, plans their week just as the directors plan the year.', PERVASIVE, FLEXIBLE, 'Planning is found at the lowest level as well as at the top.'),
  scene('{p} will not accept a plan for {co} built on hunches and asks for facts, reasons and careful judgment.', MENTAL, GOALS, 'The stress is on thought and facts.'),
  scene('The plan of {co} is written so that its dates and routes can be reset if the first supplier fails.', FLEXIBLE, PERVASIVE, 'Room for change has been built into the plan.', CHOICE),
];

const WRONG_FORECAST = 'Inaccurate forecasts';
const COSTLY = 'High cost';
const SLOW = 'Takes time';
const RIGID = 'Rigidity';
const NO_SHARE = 'Lack of participation';
const NO_SKILL = 'Planner lacks skill';

export const LIMITS: Ideas = {
  [WRONG_FORECAST]: 'the plan rests on estimates of the future that turn out wrong',
  [COSTLY]: 'much money goes into making the plan',
  [SLOW]: 'the plan takes so long to make that the chance passes',
  [RIGID]: 'people stick to the plan even when a better way appears',
  [NO_SHARE]: 'those who must carry out the plan had no say in it and resist it',
  [NO_SKILL]: 'the person who plans does not know how to',
};

export const LIMIT_SCENES: Scene[] = [
  scene('{co} planned for a sale of 10,000 umbrellas on an estimate of heavy rain. The rains failed.', WRONG_FORECAST, NO_SKILL, 'The estimate of the future was wrong, so the plan failed.'),
  scene('The plan of {co} assumed that sugar would stay cheap. Its price doubled and the plan broke down.', WRONG_FORECAST, RIGID, 'The plan rested on an estimate that did not hold.'),
  scene('{co} pays ₹ 8,00,000 to surveyors and experts for a plan that a small shop could never afford.', COSTLY, SLOW, 'The problem named is the money spent on planning.'),
  scene('{p} gives up a detailed plan for a small stall because the fees of the planner would exceed the profit.', COSTLY, NO_SKILL, 'The plan is not worth its price.'),
  scene('By the time {co} finished six months of planning, a rival had already opened in the town.', SLOW, WRONG_FORECAST, 'The time spent on the plan lost the chance.'),
  scene('A fire breaks out at {co}. {p} acts at once, as there is no time to draw up a plan.', SLOW, RIGID, 'An emergency cannot wait for the time a plan takes.'),
  scene('A worker at {co} finds a quicker method, but {p} says: “It is not in the plan, so we shall not use it.”', RIGID, NO_SHARE, 'Sticking to the plan blocks a new idea.'),
  scene('Although the demand of customers has changed, managers at {co} go on making the old model because the plan says so.', RIGID, WRONG_FORECAST, 'The plan is followed even though conditions have changed.'),
  scene('The plan of {co} was handed down with no word from the workshop. The workers resent it and drag their feet.', NO_SHARE, RIGID, 'People resist a plan in which they had no part.'),
  scene('Supervisors at {co} say: “Nobody asked us. Let those who made the plan carry it out.”', NO_SHARE, NO_SKILL, 'The complaint is that they were left out.'),
  scene('{p}, who has never learnt to forecast or set goals, is told to write the plan of {co} and produces a muddle.', NO_SKILL, WRONG_FORECAST, 'The weakness lies in the ability of the planner.'),
  scene('The plan of {co} fails because {p}, who made it, did not know how to break a goal into steps.', NO_SKILL, NO_SHARE, 'The planner did not have the needed ability.'),
];

export const PLAN_CLAIMS: Claim[] = [
  claim('Planning looks ahead, while controlling looks at whether plans are being met.', 'Planning looks back at results, while controlling sets the goals.', 'Swapped planning and controlling.', 'Goals and courses of action are fixed in planning; control checks them.'),
  claim('Planning is needed at every level of management.', 'Planning is needed only at the top level of management.', 'Limited planning to the top.', 'Supervisors plan daily work just as directors plan for years.'),
  claim('Planning lowers the risk of the future but cannot remove it.', 'Planning removes all risk from the future.', 'Expected certainty from a plan.', 'A plan rests on estimates, and estimates can be wrong.'),
  claim('If only one course is open, there is no need to plan.', 'If only one course is open, planning matters most.', 'Forgot that planning is choosing.', 'Planning is a choice among alternatives; with one course there is no choice.'),
  claim('A good plan leaves room for change.', 'A good plan can never be changed once made.', 'Took a plan for a fixed rule.', 'Assumptions can fail, so a plan must be flexible.'),
  claim('Planning goes on as long as the organisation lives.', 'Planning is done once, when the organisation is set up.', 'Treated planning as a single event.', 'New plans follow old ones, so planning is continuous.'),
  claim('Planning is mainly mental work.', 'Planning is mainly physical work.', 'Mixed up thinking and doing.', 'It needs judgment, foresight and the study of facts.'),
  claim('A plan should be easy to understand for those who carry it out.', 'A plan works best when few people can understand it.', 'Took complexity for quality.', 'A complicated plan is easily misunderstood and badly carried out.'),
  claim('Asking subordinates for ideas makes them more willing to accept a plan.', 'Asking subordinates for ideas makes them reject a plan.', 'Reversed the effect of participation.', 'People support what they have helped to build.'),
  claim('The other functions of management rest on planning.', 'Planning rests on controlling and comes after it.', 'Turned the order around.', 'Planning is the primary function; the others carry out what it decides.'),
];

// ---------------------------------------------------------------- c2: steps and approaches

export const PLAN_STEPS = [
  'Study the opportunities',
  'Set the objectives',
  'Fix the planning premises',
  'List the alternatives',
  'Evaluate the alternatives',
  'Choose the best alternative',
  'Put the plan into action',
  'Review the plan',
] as const;

const TOP_DOWN = 'Top-down approach';
const BOTTOM_UP = 'Bottom-up approach';
const COMPOSITE = 'Composite approach';
const TEAM = 'Team approach';

export const APPROACHES: Ideas = {
  [TOP_DOWN]: 'the top makes the plans and lower levels carry them out',
  [BOTTOM_UP]: 'plans begin at the lower levels and rise to the top for approval',
  [COMPOSITE]: 'the top gives broad limits and lower levels draft plans inside them',
  [TEAM]: 'a chosen group of managers drafts plans for the chief executive',
};

export const APPROACH_SCENES: Scene[] = [
  scene('The directors of {co} write the full plan and send it to the branches, which only carry it out.', TOP_DOWN, COMPOSITE, 'The whole plan is made at the top.'),
  scene('At {co}, supervisors receive finished plans from the head office and have no part in making them.', TOP_DOWN, TEAM, 'Lower levels only carry out what the top has planned.'),
  scene('{p}, the chairperson of {co}, sets goals, strategy and budgets alone and passes them down the line.', TOP_DOWN, BOTTOM_UP, 'The plan flows from the top to the levels below.'),
  scene('Supervisors at {co} draw up plans without any guideline from above and send them up, step by step, for approval.', BOTTOM_UP, COMPOSITE, 'The plans start at the lowest level of management and travel upward.'),
  scene('At {co}, each shop-floor section proposes its own plan. The top gave no hints and only reviews what comes up.', BOTTOM_UP, TEAM, 'Planning begins at the bottom, and the top only approves.'),
  scene('The top of {co} gives no guidance. Plans start with the foremen and reach the directors last.', BOTTOM_UP, TOP_DOWN, 'The direction is from the lower levels to the top.'),
  scene('The top of {co} says, “Growth of about 8%, with no new loans.” Branch heads draft plans inside these limits, and both sides settle them.', COMPOSITE, TOP_DOWN, 'Broad limits come from the top and drafts from below.'),
  scene('At {co}, head office sets broad guidelines, managers below write flexible drafts, and the final plan is agreed in consultation.', COMPOSITE, BOTTOM_UP, 'It mixes direction from the top with ideas from below.'),
  scene('The chief executive of {co} picks five managers from line and staff to study the market and draft proposals for the chief executive.', TEAM, COMPOSITE, 'A chosen group does the planning work.'),
  scene('A small planning group at {co}, led by the chief executive, gathers facts and prepares tentative plans.', TEAM, TOP_DOWN, 'The task is given to a select group.'),
  scene('The directors of {co} name the broad aims and leave room. Each branch fills in a draft, and the directors settle it with the branch.', COMPOSITE, TEAM, 'Broad guidance comes down, drafts go up and the two are joined.'),
  scene('Two line managers and three staff experts at {co} are asked to study the market and hand a draft plan to the chief executive.', TEAM, BOTTOM_UP, 'A small chosen group prepares the draft.'),
];

export const STEP_CASES: Case[] = [
  kase('{co} compared three sites and picked one. Later it learnt that nobody had settled what the new unit was meant to achieve. Which step of planning was missed?', 'Setting objectives', [
    ['Evaluating alternatives', 'Looked at the comparison, which was done.', 'The three sites were compared.'],
    ['Listing alternatives', 'Looked at the options, which existed.', 'Three sites had been listed.'],
    ['Reviewing the plan', 'Went to the last step.', 'The gap lies near the start: nobody had fixed the aim.'],
  ], 'What the unit should achieve is its objective, and it comes before any alternatives are listed.'),
  kase('{p} planned a new shop for {co} without writing down what was being assumed about prices, taxes and rivals. Which step was missed?', 'Fixing the premises', [
    ['Setting objectives', 'Took assumptions for aims.', 'An objective is a result wanted, not an assumption about conditions.'],
    ['Putting the plan into action', 'Went to a later step.', 'Assumptions are settled before action.'],
    ['Studying opportunities', 'Took a search for chances for a statement of assumptions.', 'The opportunity had been found: a new shop.'],
  ], 'Assumptions about the conditions in which a plan will work are its premises.'),
  kase('{p} thought of a single way to cut costs at {co} and adopted it at once. Which step of planning was skipped first?', 'Listing alternatives', [
    ['Reviewing the plan', 'Went to the last step.', 'The first gap comes much earlier, when no other way was sought.'],
    ['Setting objectives', 'Missed the stated aim.', 'The aim was clear: to cut costs.'],
    ['Putting the plan into action', 'Missed that the way was adopted.', 'The idea was put to use at once.'],
  ], 'With an aim in hand, the planner should look for several ways to reach it before choosing.'),
  kase('{co} listed four ways to enter a market and chose the first on the list without weighing any of them. Which step was missed?', 'Evaluating the alternatives', [
    ['Listing the alternatives', 'Missed that four ways were listed.', 'The list was made; it was not weighed.'],
    ['Setting the objectives', 'Missed the stated aim.', 'The aim was to enter the market.'],
    ['Choosing an alternative', 'Missed that a choice was made.', 'One way was chosen, but blindly.'],
  ], 'Weighing each way against the aim and the limits comes between listing and choosing.'),
  kase('A year after its plan was put to work, {co} has never compared progress with what was expected. Which step is missing?', 'Reviewing the plan', [
    ['Putting the plan into action', 'Missed that the plan is at work.', 'The plan has run for a year.'],
    ['Evaluating the alternatives', 'Took a check of results for a check of options.', 'Alternatives are weighed before one is chosen.'],
    ['Fixing the premises', 'Went back to the assumptions.', 'What is missing is a look at progress.'],
  ], 'Checking how the plan is working, so that it can be corrected, is the review.'),
  kase('{co} has a fine plan in a file. No one has been given a task, money or a date under it. Which step is missing?', 'Putting the plan into action', [
    ['Reviewing the plan', 'Tried to check a plan that never began.', 'There is nothing to review until action starts.'],
    ['Choosing an alternative', 'Missed that the plan is complete.', 'The course has already been chosen.'],
    ['Listing the alternatives', 'Went back to an earlier step.', 'The plan is ready; it is not being carried out.'],
  ], 'Tasks, money and dates turn a plan into action.'),
  kase('{p} set a goal of exporting mangoes without checking whether any foreign demand existed. Which first step was skipped?', 'Studying the opportunities', [
    ['Setting the objectives', 'Missed that a goal was set.', 'The goal was fixed, but on no basis.'],
    ['Listing the alternatives', 'Moved on to ways of reaching the goal.', 'The gap lies before the goal, not after it.'],
    ['Choosing the best alternative', 'Moved to the choice.', 'No choice of route has been discussed.'],
  ], 'A realistic goal needs a look at the chances outside and the strengths inside first.'),
  kase('{co} has set its objective, its premises and a list of three ways to reach it. What should {p} do next?', 'Weigh each way against the objective', [
    ['Start work on the first way listed', 'Skipped the weighing and the choice.', 'A way should be chosen only after comparison.'],
    ['Review how the plan has worked', 'Jumped to the end.', 'Nothing has been carried out yet.'],
    ['Set the objective again', 'Went backwards.', 'The objective is already settled.'],
  ], 'After alternatives are listed, they are evaluated; only then is one selected.'),
];

// ---------------------------------------------------------------- c3: kinds of plans

const OBJECTIVE = 'Objective';
const POLICY = 'Policy';
const PROCEDURE = 'Procedure';
const RULE = 'Rule';
const BUDGET = 'Budget';
const PROJECT = 'Project';

export const PLANS: Ideas = {
  [OBJECTIVE]: 'the end result that is to be reached',
  [POLICY]: 'a general guide that leaves some room for judgment',
  [PROCEDURE]: 'a fixed series of steps for doing a repeated task',
  [RULE]: 'an exact order to do or not do something, with no choice',
  [BUDGET]: 'expected results for a period stated in numbers',
  [PROJECT]: 'a one-time piece of work with a clear start and finish',
};

export const PLAN_SCENES: Scene[] = [
  scene('{co} says: “We want to earn a 12% return by March 2028.”', OBJECTIVE, BUDGET, 'It names the end to be reached.', PROJECT),
  scene('“Become the most trusted name in school shoes” is what {co} wants to achieve in the long run.', OBJECTIVE, POLICY, 'It states where the firm wants to arrive.'),
  scene('{co} tells its managers: “As a guide, prefer our own staff for higher posts; judge each case on merit.”', POLICY, RULE, 'It guides decisions but leaves room for judgment.'),
  scene('{co} tells branch heads: “We generally give credit to old customers. Use your judgment on how much.”', POLICY, PROCEDURE, 'It sets a broad line and leaves the details to the manager.'),
  scene('To return goods at {co}, a buyer fills a form, the store checks the item, and accounts then issues a refund, always in that order.', PROCEDURE, RULE, 'It is a set series of steps for a repeated task.'),
  scene('Every purchase at {co} goes through the same five steps, from request to payment.', PROCEDURE, POLICY, 'A fixed sequence is followed each time.'),
  scene('A board at {co} reads: “No mobile phones near the furnace.”', RULE, POLICY, 'It is an exact order with no room for judgment.'),
  scene('At {co}, everyone must wear a helmet on the shop floor. There are no exceptions.', RULE, PROCEDURE, 'It demands one definite act and allows no choice.'),
  scene('{co} expects to spend ₹ 6,00,000 on travel and ₹ 9,00,000 on advertising in the coming year, and sets this out in a statement.', BUDGET, OBJECTIVE, 'Expected spending is stated in figures for a period.'),
  scene('{p} prepares a statement of the cash {co} expects to receive and pay in each of the next six months.', BUDGET, PROJECT, 'It is a plan in numbers for a fixed period.'),
  scene('{co} forms a group to shift its office to a new building by June. The plan will be dropped once the shift is over.', PROJECT, PROCEDURE, 'It is a single task with a start and a finish.'),
  scene('{p} plans the building of one bridge for {co}, to be finished in 18 months.', PROJECT, OBJECTIVE, 'A one-time job with a definite end is a project.'),
  scene('{co} tells its unit heads: “Give small repairs to nearby workshops where possible.”', POLICY, RULE, 'It guides choices and leaves the final judgment to the unit head.'),
  scene('A new customer of {co} is first registered, then checked, then given a credit limit, and only then supplied.', PROCEDURE, POLICY, 'The steps follow a fixed order for every new customer.'),
  scene('No visitor may enter the chemical store of {co} without a pass, whoever the visitor may be.', RULE, PROCEDURE, 'It is an exact order that allows no exception.'),
  scene('A sheet at {co} sets out expected sales of ₹ 40,00,000 and expected costs of ₹ 34,00,000 for the next quarter.', BUDGET, OBJECTIVE, 'Expected sales and costs are stated in figures for a period.'),
];

const S = 'standing';
const U = 'single-use';
export const PLAN_USE_ROWS: Contrast[] = [
  ['{co} has a leave policy and also a budget for this year. What kind of plan is each?', S, U, 'A policy is used again and again; a budget serves one period.'],
  ['{co} has a plan to open one new branch and also a rule against smoking. What kind of plan is each?', U, S, 'Opening one branch is a one-time project; the rule applies every day.'],
  ['{co} has a procedure for paying bills and also a schedule for this month’s stock count. What kind of plan is each?', S, U, 'The procedure is repeated for every bill; the schedule ends with this count.'],
  ['{co} has a project to install a new machine and also a procedure for buying material. What kind of plan is each?', U, S, 'The project ends when the machine runs; the procedure goes on.'],
  ['{co} has a rule on safety shoes and also a project to repaint its factory. What kind of plan is each?', S, U, 'The rule applies every day; the repainting is done once.'],
  ['{co} has a budget for its silver jubilee and also a policy on credit to customers. What kind of plan is each?', U, S, 'The jubilee budget is used up with the event; the policy guides every sale on credit.'],
  ['One plan is used up when its goal is met. Another guides the same kind of case for years. What kind of plan is each?', U, S, 'A plan for one occasion is single-use; a lasting guide is standing.'],
  ['One plan deals with repeated activities. Another deals with an activity that will not be repeated. What kind of plan is each?', S, U, 'Repeated work needs standing plans; one-time work needs single-use plans.'],
  ['{co} has a policy of promoting its own staff and also a project to build a canteen. What kind of plan is each?', S, U, 'The policy is applied to every vacancy; the canteen is built once.'],
  ['{co} has a schedule for one product launch and also a rule on entry passes. What kind of plan is each?', U, S, 'The launch happens once; the rule on passes applies to every visitor.'],
];

// ---------------------------------------------------------------- c4: planning premises

const CONTROLLABLE = 'Controllable premise';
const SEMI = 'Semi-controllable premise';
const UNCONTROLLABLE = 'Uncontrollable premise';
const NOT_PREMISE = 'Not a premise';

export const CONTROL_PREMISES: Ideas = {
  [CONTROLLABLE]: 'an assumption about something the firm decides for itself',
  [SEMI]: 'an assumption about something the firm can influence but not fix',
  [UNCONTROLLABLE]: 'an assumption about something the firm has no power over',
  [NOT_PREMISE]: 'a goal or an action, not an assumption about conditions',
};

export const CONTROL_SCENES: Scene[] = [
  scene('The plan of {co} assumes that its own rule of 30 days’ credit to customers will continue.', CONTROLLABLE, SEMI, 'The firm itself decides its credit terms.'),
  scene('The plan of {co} assumes that the amount the firm sets aside for research will stay at ₹ 5,00,000.', CONTROLLABLE, NOT_PREMISE, 'The firm decides its own research spending.'),
  scene('{p} assumes, while planning, that the internal rules of {co} on overtime will not be changed.', CONTROLLABLE, UNCONTROLLABLE, 'Internal rules are in the hands of the firm.'),
  scene('The plan of {co} assumes that its share of the market will stay near 15%.', SEMI, CONTROLLABLE, 'The firm can push its share up, but rivals and buyers also decide it.'),
  scene('{p} assumes that relations between {co} and its workers’ union will stay friendly.', SEMI, UNCONTROLLABLE, 'The firm can influence the relation, but the union has a say too.'),
  scene('The plan of {co} assumes that about 8% of its workers will leave during the year.', SEMI, CONTROLLABLE, 'Better conditions can lower the figure, but the firm cannot fix it.'),
  scene('The plan of {co} assumes that there will be no earthquake or flood in the region.', UNCONTROLLABLE, SEMI, 'No firm can control a natural event.'),
  scene('{p} assumes that the government will not change the tax on the goods of {co} this year.', UNCONTROLLABLE, SEMI, 'Tax law is outside the power of the firm.'),
  scene('The plan of {co} assumes that there will be no war on the export route.', UNCONTROLLABLE, NOT_PREMISE, 'A single firm has no power over war.'),
  scene('{co} writes in its plan: “We shall open four stores by December.”', NOT_PREMISE, CONTROLLABLE, 'This is a target, not an assumption about conditions.'),
  scene('{p} writes in the plan of {co}: “Buy two new looms in May.”', NOT_PREMISE, CONTROLLABLE, 'This is an action to be taken, not an assumption.'),
  scene('The plan of {co} assumes that the firm will not change its own range of products.', CONTROLLABLE, SEMI, 'The firm alone decides what it will make.'),
  scene('{p} assumes that the monsoon will reach the region of {co} by the middle of June.', UNCONTROLLABLE, NOT_PREMISE, 'No firm has power over the weather.'),
  scene('A line in the plan of {co} reads: “Reach sales of ₹ 2,00,00,000.”', NOT_PREMISE, SEMI, 'It is a goal, not an assumption about conditions.'),
];

const IN_T = 'Internal and tangible';
const IN_I = 'Internal and intangible';
const EX_T = 'External and tangible';
const EX_I = 'External and intangible';

export const NATURE_PREMISES: Ideas = {
  [IN_T]: 'inside the firm and measurable in figures',
  [IN_I]: 'inside the firm and not measurable in figures',
  [EX_T]: 'outside the firm and measurable in figures',
  [EX_I]: 'outside the firm and not measurable in figures',
};

export const NATURE_SCENES: Scene[] = [
  scene('{p} plans on the basis that the machines of {co} can run 4,000 hours a year.', IN_T, EX_T, 'Machine hours belong to the firm and can be counted.'),
  scene('The plan of {co} takes the firm’s cash in hand as ₹ 20,00,000.', IN_T, IN_I, 'Cash belongs to the firm and is a figure.'),
  scene('{p} plans on the basis that the workshop of {co} turns out 900 units a day.', IN_T, EX_T, 'The firm’s own output is counted in units.'),
  scene('The plan of {co} assumes that its workers will stay in high spirits.', IN_I, IN_T, 'Morale lies inside the firm and has no unit of measure.'),
  scene('{p} assumes that the managers of {co} will go on trusting one another.', IN_I, EX_I, 'Trust within the team is internal and cannot be counted.'),
  scene('The plan of {co} assumes that banks will charge 9% interest on loans.', EX_T, IN_T, 'The rate is set outside the firm and is a figure.'),
  scene('{p} assumes that the population of the city will grow by 2 lakh in five years.', EX_T, EX_I, 'Population is outside the firm and can be counted.'),
  scene('The plan of {co} takes the income per person in the country as rising by 6% a year.', EX_T, IN_T, 'National income figures come from outside the firm.'),
  scene('{p} assumes that the political mood of the country will stay calm.', EX_I, EX_T, 'Political mood is outside the firm and has no unit of measure.'),
  scene('The plan of {co} assumes that society will go on respecting handmade goods.', EX_I, IN_I, 'Social attitudes lie outside the firm and cannot be counted.'),
  scene('{p} plans on the basis that the supervisors of {co} are loyal to the firm.', IN_I, IN_T, 'Loyalty is found inside the firm and has no unit of measure.'),
  scene('The plan of {co} assumes that the public will go on trusting online shops.', EX_I, EX_T, 'Public trust lies outside the firm and has no unit of measure.'),
];

// ---------------------------------------------------------------- c5: types of decisions

const PRO = 'programmed';
const NON = 'non-programmed';
export const DECISION_ROWS: Contrast[] = [
  ['{p} approves casual leave under the usual rules. The board of {co} decides how to meet a sudden ban on its main product. How is each decision classed?', PRO, NON, 'Leave follows a set rule; the ban is new and has no ready answer.'],
  ['{co} decides how to respond to a takeover threat. A clerk reorders paper when stock falls to ten packs. How is each decision classed?', NON, PRO, 'A takeover threat is unusual; the reorder follows a fixed level.'],
  ['{p} gives the usual 2% discount for early payment. The board of {co} decides whether to enter a foreign market for the first time. How is each decision classed?', PRO, NON, 'The discount follows a rule; a first entry abroad needs fresh study.'],
  ['The top team of {co} decides whether to change its line of business. A supervisor of {co} allots today’s jobs. How is each decision classed?', 'strategic', 'routine', 'A change of business shapes the whole future; daily allotment repeats.'],
  ['A foreman of {co} plans the tea break. The board of {co} decides to merge with a rival. How is each decision classed?', 'routine', 'strategic', 'A break is a small repeated matter; a merger affects the whole firm.'],
  ['The board of {co} decides that a bonus will be paid. An accounts clerk works out each worker’s bonus. How is each decision classed?', 'policy', 'operating', 'The top settles the principle; the lower level carries it out.'],
  ['A store clerk of {co} picks which van carries an order. The board decides that {co} will sell only for cash. How is each decision classed?', 'operating', 'policy', 'Picking a van carries out the work; selling only for cash binds the whole firm.'],
  ['{p}, as manager of {co}, approves a purchase. The same evening {p} decides to take early retirement. How is each decision classed?', 'organisational', 'personal', 'The purchase is made in an official role; retirement concerns the manager as an individual.'],
  ['{p}, a manager of {co}, decides to join a music class. The next day {p} signs an order for steel for {co}. How is each decision classed?', 'personal', 'organisational', 'The class is a private matter; the order is made in an official role.'],
  ['{p} alone fixes the opening hours of a small shop. A committee at {co} selects a new supplier. How is each decision classed?', 'individual', 'group', 'One person decides the first; several people decide the second.'],
  ['The directors of {co} vote on a new factory. {p}, a branch head, settles the shift list without consulting anyone. How is each decision classed?', 'group', 'individual', 'The directors decide together; the branch head decides alone.'],
];

export const DECISION_CLAIMS: Claim[] = [
  claim('A decision is needed only when there is more than one course of action.', 'A decision is needed even when only one course is possible.', 'Forgot that deciding is choosing.', 'With one course there is nothing to choose.'),
  claim('As managers rise in rank, they meet more non-programmed decisions.', 'As managers rise in rank, they meet more programmed decisions.', 'Reversed the link with level.', 'New and unusual problems rise to the top; routine ones are settled below.'),
  claim('Official decisions can be delegated, but personal decisions cannot.', 'Personal decisions can be delegated, but official decisions cannot.', 'Swapped the two kinds.', 'An official decision belongs to the post; a personal one belongs to the individual.'),
  claim('Programmed decisions rely on set rules and procedures.', 'Programmed decisions are made by a computer program alone.', 'Read “programmed” as computing.', 'The word means that a ready routine exists for the problem.'),
  claim('Operating decisions put policy decisions into effect.', 'Policy decisions put operating decisions into effect.', 'Swapped the two.', 'Policy comes from the top; operating decisions carry it out below.'),
  claim('Non-programmed decisions call for judgment and fresh study.', 'Non-programmed decisions are settled by looking up a rule book.', 'Gave them the method of routine decisions.', 'The problem is new, so no rule fits it.'),
  claim('A group decision can bring in more knowledge but usually takes longer.', 'A group decision is always quicker than one person deciding.', 'Ignored the time taken by discussion.', 'Discussion widens knowledge and uses up time.'),
  claim('A decision commits the resources of the organisation.', 'A decision has no effect on the resources of the organisation.', 'Saw deciding as talk only.', 'Money, people and reputation follow the chosen course.'),
  claim('Decision-making is part of every function of management.', 'Decision-making is part of planning alone.', 'Limited decisions to one function.', 'Managers also decide on structure, people, leadership and correction.'),
];

// ---------------------------------------------------------------- c6: the decision process

export const DECISION_STEPS = [
  'Identify and diagnose the problem',
  'Develop alternatives',
  'Evaluate the alternatives',
  'Select an alternative',
  'Implement it and follow up',
] as const;

const [D1, D2, D3, D4, D5] = DECISION_STEPS;
export const DECISION_STEP_IDEAS: Ideas = {
  [D1]: 'find the real gap and its cause',
  [D2]: 'think of the different ways to solve it',
  [D3]: 'weigh the good and bad points of each way',
  [D4]: 'settle on the way that suits best',
  [D5]: 'carry it out and see whether it works',
};

export const DECISION_STEP_SCENES: Scene[] = [
  scene('Sales at {co} have dropped. {p} finds that the cause is late delivery, not price.', D1, D3, 'The real cause of the gap is being found.'),
  scene('{p} asks why returns at {co} have risen, and traces them to one faulty mould.', D1, D5, 'The problem is being diagnosed.'),
  scene('{p} and the team at {co} jot down every way they can think of to cut waste, without judging any yet.', D2, D3, 'Ways to solve the problem are only being thought up.'),
  scene('To solve a shortage of space, {p} notes that {co} could rent, build or share a store.', D2, D4, 'Possible courses are being listed.'),
  scene('{p} writes the cost, risk and time of each of three options for {co} side by side.', D3, D2, 'The good and bad points are being weighed.'),
  scene('{p} drops one option because {co} does not have the money for it, and goes on comparing the other two.', D3, D4, 'Each option is being tested against limits; no final choice is made yet.'),
  scene('After weighing three offers, {p} settles on the second one for {co}.', D4, D3, 'The final choice is being made.'),
  scene('All the facts are in. {p} tells the board of {co}: “We go with the smaller plant.”', D4, D5, 'One course is picked.'),
  scene('{p} explains the chosen method to the workers of {co} and checks after a month whether waste has fallen.', D5, D4, 'The choice is being put to work and watched.'),
  scene('The new billing method chosen last month is started at {co}, and {p} notes any trouble with it.', D5, D1, 'The decision is being carried out and followed up.'),
];

export const RATIONAL_CASES: Case[] = [
  kase('{p} has one day to find a van for {co}. The first van that meets every basic need is bought, though a better one may exist. What does this show?', 'Bounded rationality', [
    ['Full rationality', 'Assumed a search for the very best.', 'A fully rational buyer would compare every van before choosing.'],
    ['A programmed decision', 'Saw a rule where there is none.', 'No set routine was used; the search stopped at a good-enough answer.'],
    ['Group decision-making', 'Added other people.', 'One person decided.'],
  ], 'Limits of time and information led to a choice that is good enough, not the best possible.'),
  kase('A manager of {co} says, “I cannot know every option or every result, so I choose what is satisfactory.” Which view of decision-making is this?', 'Choosing within limits of knowledge and time', [
    ['Choosing with complete knowledge', 'Took the opposite view.', 'The manager says that full knowledge is not possible.'],
    ['Choosing by pure chance', 'Took limits for luck.', 'There is a test: the option must be satisfactory.'],
    ['Choosing not to decide', 'Missed that a choice is made.', 'A satisfactory option is chosen.'],
  ], 'People decide sensibly, but within limits of knowledge, time and thinking power.'),
  kase('{p} blames low sales at {co} on lazy staff and changes the team. Sales stay low, as the real cause was a poor product. Where did the decision go wrong?', 'In diagnosing the problem', [
    ['In following up the decision', 'Looked at the last step.', 'The follow-up only showed what had gone wrong earlier.'],
    ['In putting the choice to work', 'Looked at the action.', 'The change was carried out; it solved the wrong problem.'],
    ['In weighing the alternatives', 'Looked at the comparison.', 'No comparison could help once the cause was wrongly named.'],
  ], 'The wrong cause was named at the start, so even a well-made choice could not help.'),
  kase('The managers of {co} chose a sound plan, but nobody told the staff who had to use it, and it failed. Which step was handled badly?', 'Implementation', [
    ['Diagnosis of the problem', 'Went to the first step.', 'Nothing suggests that the problem was misread.'],
    ['Development of alternatives', 'Went to the second step.', 'A sound plan was found.'],
    ['Selection of an alternative', 'Blamed the choice.', 'The plan chosen was sound.'],
  ], 'A decision must be explained to those who will carry it out; that belongs to implementation.'),
  kase('Two months after a decision, {p} finds that it is not working at {co} but keeps it to avoid looking weak. What should {p} have done?', 'Changed or dropped the decision', [
    ['Hidden the results from the staff', 'Protected an image.', 'Hiding a failure does not solve the problem.'],
    ['Stopped all follow-up', 'Removed the only check.', 'Follow-up is what showed the failure.'],
    ['Blamed those who carried it out', 'Shifted the fault.', 'The scene shows a decision that does not work.'],
  ], 'Follow-up is useful only if a decision that fails its purpose is corrected.'),
  kase('{p} looks at just two options for {co}, as a study of all twenty would cost more than it could save. Is this sensible?', 'Yes: searching has a cost too', [
    ['No: every option must always be studied', 'Ignored the cost of search.', 'Time and money are limited, so only workable options are studied.'],
    ['No: a decision needs only one option', 'Forgot that deciding is choosing.', 'With one option there is nothing to decide.'],
    ['Yes: the number of options never matters', 'Went too far.', 'Too few options may miss a good one; the point is balance.'],
  ], 'Limits of time and cost restrict how many alternatives can sensibly be studied.'),
  kase('Before choosing a supplier for {co}, {p} notes that one is cheap but risky and another is dear but safe. What is {p} doing?', 'Evaluating alternatives', [
    ['Selecting an alternative', 'Jumped ahead.', 'No supplier has been picked yet.'],
    ['Identifying the problem', 'Went back.', 'The need for a supplier is already known.'],
    ['Following up the decision', 'Went to the end.', 'No decision has been carried out.'],
  ], 'Listing good and bad points of each option is evaluation.'),
  kase('{p} faces a new problem at {co} and asks a group to call out ideas freely, with no criticism allowed. Which step does this help most?', 'Developing alternatives', [
    ['Evaluating alternatives', 'Missed the ban on criticism.', 'Judging ideas comes later; for now they are only collected.'],
    ['Implementing the choice', 'Went to the last step.', 'There is no choice to carry out yet.'],
    ['Following up the results', 'Went past the choice.', 'There are no results yet.'],
  ], 'Free calling out of ideas brings many possible solutions, and these are the alternatives.'),
];

// ---------------------------------------------------------------- c7: conditions and techniques

const CERTAINTY = 'Certainty';
const RISK = 'Risk';
const UNCERTAINTY = 'Uncertainty';
const CONFLICT = 'Conflict (competition)';

export const CONDITIONS: Ideas = {
  [CERTAINTY]: 'the result of each option is known',
  [RISK]: 'the possible results and their chances are known',
  [UNCERTAINTY]: 'the chances of the possible results are not known',
  [CONFLICT]: 'the result depends on what a rival decides to do',
};

export const CONDITION_SCENES: Scene[] = [
  scene('{co} can place money for one year in either of two bank deposits, each with a fixed rate of interest.', CERTAINTY, RISK, 'Each option gives a known result.'),
  scene('Two suppliers quote fixed prices to {co} for the same item, with the same quality and delivery date. {p} must pick one.', CERTAINTY, CONFLICT, 'What each option will cost is known in advance.'),
  scene('{co} must decide how many raincoats to make. Its records show a 70% chance of a wet July, and it knows its profit in either case.', RISK, UNCERTAINTY, 'The results and their chances are known from records.'),
  scene('{co} knows from past data that 3 out of every 100 parts fail, and must decide how many spares to keep.', RISK, CERTAINTY, 'The chance of failure is known, though not which part will fail.'),
  scene('{co} plans a product of a kind never sold before. {p} cannot put a figure on the chance of success.', UNCERTAINTY, RISK, 'There is no basis for working out the chances.'),
  scene('{p} must choose a site in a country with no records at all, and no way to estimate the chance of trouble.', UNCERTAINTY, CONFLICT, 'The chances are unknown.'),
  scene('If {co} cuts its price, its only rival may cut its price too. The profit of {co} hangs on the reply.', CONFLICT, UNCERTAINTY, 'The result depends on the move of an opponent.'),
  scene('{p} is setting a sealed bid for {co}. Winning depends on the bid that one known rival will make.', CONFLICT, RISK, 'A rival’s decision settles the result.'),
  scene('Two printers have each quoted {co} a fixed fee and a fixed date, and both always keep their word. {p} must choose.', CERTAINTY, RISK, 'The cost and date of each option are known.'),
  scene('Records of {co} show that 1 van in 20 breaks down on a long trip. {p} decides whether to hire a spare one.', RISK, UNCERTAINTY, 'Past records give the chance of a breakdown.'),
  scene('A new kind of tax may or may not come. Nobody at {co} can say how likely it is, yet {p} must decide now.', UNCERTAINTY, RISK, 'The chance of the event is not known.'),
  scene('The stall of {co} stands beside the only other stall at a fair. What {p} earns depends on the price that the other one sets.', CONFLICT, UNCERTAINTY, 'The move of a competitor settles the result.'),
];

const LP = 'Linear programming';
const QUEUE = 'Queuing theory';
const GAME = 'Game theory';
const SIM = 'Simulation';
const NET = 'Network techniques (CPM and PERT)';
const TREE = 'Decision tree';
const STORM = 'Brainstorming';

export const TECHNIQUES: Ideas = {
  [LP]: 'finds the best mix when resources are limited',
  [QUEUE]: 'balances waiting time against the cost of service points',
  [GAME]: 'plans moves when a rival’s moves affect the result',
  [SIM]: 'tries out a system on a model before doing it in real life',
  [NET]: 'maps the jobs of a project to plan and control its time',
  [TREE]: 'draws options with the chances and results of each',
  [STORM]: 'lets a group call out ideas freely and judge them later',
};

export const TECHNIQUE_SCENES: Scene[] = [
  scene('{co} makes chairs and tables from limited wood and labour, and wants the mix that gives the highest profit.', LP, SIM, 'The best mix is sought under limited resources.'),
  scene('{p} wants the cheapest mix of grains for cattle feed at {co} that still meets three fixed limits.', LP, TREE, 'A cost is being made as small as possible within fixed limits.'),
  scene('A bank must decide how many counters to open so that customers do not wait too long and staff do not sit idle.', QUEUE, LP, 'Waiting is being balanced against the cost of counters.'),
  scene('{p} studies how many ticket windows a bus station needs at rush hour.', QUEUE, SIM, 'It is a waiting-line problem.'),
  scene('{co} and its one big rival each plan prices by guessing the other’s next move.', GAME, TREE, 'Each side’s result depends on the other’s choice.'),
  scene('{p} plans a bargaining strategy by listing the possible moves of the other side and the best reply to each.', GAME, STORM, 'It studies opponents’ moves and replies.'),
  scene('{co} builds a computer model of its new assembly line and runs it under many conditions before building the line.', SIM, NET, 'The system is tried in an artificial setting.'),
  scene('Pilots practise storms on a machine that copies a real aircraft. {p} uses the same idea to test the emergency plan of {co}.', SIM, GAME, 'A copy of reality is used for the trial.'),
  scene('{p} charts the 40 jobs in building a hospital wing and finds the longest chain of jobs, which must not slip.', NET, LP, 'The longest chain is the critical path of a project.'),
  scene('To launch a satellite on time, {p} maps which jobs must wait for others and estimates the time of each.', NET, QUEUE, 'Jobs of a project are linked in a network with times.'),
  scene('{p} draws branches for “launch” and “do not launch”, with the chance and profit of each result written on them.', TREE, GAME, 'Options, chances and results are drawn as branches.'),
  scene('For a new ad line, the team at {co} calls out thirty wild ideas. Nobody may laugh or criticise.', STORM, SIM, 'Ideas flow freely and judgment is held back.'),
  scene('{p} seats ten people from different departments and says: “Any idea is welcome. We shall judge them tomorrow.”', STORM, GAME, 'The group first collects ideas and judges them later.'),
  scene('{p} sketches each option of {co} as a branch, splits it into good and bad results and writes the chance of each beside it.', TREE, SIM, 'Options and their chances are drawn as branches.'),
];
