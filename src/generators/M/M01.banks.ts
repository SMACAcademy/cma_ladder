/**
 * M01 banks: what management is, its functions and levels, the science, art and profession debate,
 * stewardship theory, and agency theory with its problems, costs and remedies.
 */
import { claim, kase, scene, type Case, type Claim, type Contrast, type Ideas, type Scene } from './M01.shared';

// ---------------------------------------------------------------- c1: nature of management

const GOAL = 'Goal-oriented';
const UNIVERSAL = 'Universal';
const GROUP = 'Group activity';
const DYNAMIC = 'Dynamic';
const MULTI = 'Multidisciplinary';
const INTANGIBLE = 'Intangible';
const PROCESS = 'Continuous process';

export const FEATURES: Ideas = {
  [GOAL]: 'every effort is aimed at results fixed beforehand',
  [UNIVERSAL]: 'it is needed in every kind of organisation, not only in business',
  [GROUP]: 'it works through the joint effort of several people',
  [DYNAMIC]: 'it changes its ways as the surroundings change',
  [MULTI]: 'it borrows ideas from many fields of study',
  [INTANGIBLE]: 'it cannot be seen or touched, only felt through its results',
  [PROCESS]: 'it is a chain of functions that goes on without end',
};

export const FEATURE_SCENES: Scene[] = [
  scene('At {co}, {p} judges every activity by one test: does it bring the target set for this year any closer?', GOAL, PROCESS, 'Every activity is measured against a target set in advance.'),
  scene('{p} asks each team at {co} to drop any task that does not help to reach the sales figure agreed in April.', GOAL, GROUP, 'Work is kept or dropped by its link with a fixed target.'),
  scene('A temple trust, a hospital and a cricket club all need someone to plan, organise and control their work, just as a factory does.', UNIVERSAL, MULTI, 'Very different bodies, many of them not businesses, all need management.'),
  scene('After running a school for years, {p} finds that the same basic skills of managing are needed at {co}, a manufacturer.', UNIVERSAL, DYNAMIC, 'The need for management is the same in a school and in a factory.'),
  scene('{p} can weave cloth alone, but needs to manage only once five others join to fill a large order.', GROUP, GOAL, 'Managing begins when several people must work together.'),
  scene('No single worker at {co} can build a pump alone. {p} gets forty people to pull together to build it.', GROUP, GOAL, 'The result comes from joint effort, which is what management handles.'),
  scene('When customers of {co} moved to online buying, {p} rewrote the old rules for running the sales team.', DYNAMIC, PROCESS, 'The way of managing changed because the surroundings changed.', GOAL),
  scene('Rules that suited {co} ten years ago no longer work with a young workforce, so {p} adopts new ways of managing.', DYNAMIC, UNIVERSAL, 'Management adapts its practice to social change.'),
  scene('To run {co} well, {p} uses statistics for forecasts, psychology for dealing with people and economics for pricing.', MULTI, UNIVERSAL, 'Ideas are drawn from several fields of study.'),
  scene('A course for managers at {co} has lessons from sociology, mathematics and economics.', MULTI, DYNAMIC, 'The subject is built from other subjects.'),
  scene('A visitor to {co} cannot point to “the management” as an object, but sees it in low waste and orders sent on time.', INTANGIBLE, GOAL, 'Management shows only through its effects.'),
  scene('{p} says good management is like good health: nobody can touch it, but everyone notices the results.', INTANGIBLE, UNIVERSAL, 'It has no physical form and is known by its results.'),
  scene('As soon as one round of plans at {co} is carried out and checked, {p} begins planning the next. The cycle never stops.', PROCESS, DYNAMIC, 'The functions follow one another in an endless cycle.', GOAL),
  scene('{p} tells a trainee: “You will never finish managing. Planning, organising, leading and controlling start again every day.”', PROCESS, GOAL, 'The functions are repeated without a final stop.'),
  scene('{co} wants to cut breakage to 2% by March. {p} checks each week’s work plan against that figure alone.', GOAL, PROCESS, 'The work is steered by a result fixed beforehand.'),
  scene('A farmers’ club, a police force and a bank each need someone to set aims, share out work and check results.', UNIVERSAL, MULTI, 'Bodies of quite different kinds all need management.'),
  scene('{p} of {co} says: “I am judged by what my nine people achieve together, not by what I do alone.”', GROUP, INTANGIBLE, 'The stress is on joint effort.', GOAL),
  scene('{co} was once managed by strict command. Now that its staff are better educated, {p} manages by discussion.', DYNAMIC, PROCESS, 'The way of managing has moved with society.'),
  scene('To settle a pay dispute at {co}, {p} draws on law, psychology and economics.', MULTI, GROUP, 'Several subjects are used for one task of management.'),
  scene('An auditor can count the machines of {co} but not its management, which shows only in smooth work and steady profit.', INTANGIBLE, GOAL, 'Management has no body that can be counted; only its results show.'),
  scene('Reaching one goal at {co} only brings the next. {p} goes on planning, organising and controlling year after year.', PROCESS, GOAL, 'The functions go on without an end.', DYNAMIC),
];

export const NATURE_CLAIMS: Claim[] = [
  claim('Managers need not be the owners of the enterprise they run.', 'Only an owner of the enterprise can be its manager.', 'Mixed up owning and managing.', 'In a joint stock company the shareholders own and paid managers run the business, so the two can be different people.'),
  claim('Management is needed in charities and schools as well as in business.', 'Management is needed only where profit is the aim.', 'Tied management to profit.', 'Any group working for a common purpose needs management, whether or not it seeks profit.'),
  claim('Management gets work done with and through people.', 'Management means the manager doing all the work personally.', 'Mixed up managing with doing.', 'A manager directs and joins up the efforts of others.'),
  claim('The principles of management are flexible and respond to change.', 'The principles of management are rigid and never change.', 'Took principles for fixed rules.', 'Management is dynamic; it adapts as society and technology change.'),
  claim('Management cannot be seen, but its results can be observed.', 'Management is a physical asset that can be seen and touched.', 'Treated management like a machine.', 'Management is intangible; it shows in output, profit and order.'),
  claim('Management involves choosing between courses of action.', 'Management carries out decisions but never makes any.', 'Left decision-making out of the job.', 'Decision-making runs through every function a manager performs.'),
  claim('Management deals with group effort.', 'Management deals with one person working in isolation.', 'Missed the need for a group.', 'Management is a group activity; it exists because people work together.'),
  claim('Management continues for as long as the organisation has goals to reach.', 'Management ends once the first plan has been written.', 'Treated managing as a one-time job.', 'Management is a continuing process; its functions are repeated again and again.'),
  claim('Management draws on subjects such as economics and psychology.', 'Management uses no ideas from any other subject.', 'Treated the subject as closed.', 'It is multidisciplinary and borrows from many fields.'),
  claim('Management works through rules and lines of authority.', 'Management leaves every person free of rules and authority.', 'Missed authority as a feature.', 'It sets rules and procedures and sees that they are followed.'),
];

// ---------------------------------------------------------------- c2: science, art, profession

const CAUSE = 'Cause and effect (science)';
const PRINCIPLE = 'Universal principles (science)';
const TESTED = 'Tests and observation (science)';
const SKILL = 'Personal skill (art)';
const CREATE = 'Creativity (art)';
const PRACTICE = 'Mastery through practice (art)';

export const SCIENCE_ART: Ideas = {
  [CAUSE]: 'a rule that links an action with the result it produces',
  [PRINCIPLE]: 'a basic truth that holds in all organisations',
  [TESTED]: 'knowledge built by trying things out and recording what happens',
  [SKILL]: 'each person applies the same knowledge in an individual style',
  [CREATE]: 'producing something new by combining resources with imagination',
  [PRACTICE]: 'getting better at the work by doing it again and again',
};

export const SCIENCE_ART_SCENES: Scene[] = [
  scene('“Give a duty without the power to carry it out, and poor work follows,” says {p}.', CAUSE, TESTED, 'An action, duty without power, is tied to a result, poor work.', PRINCIPLE),
  scene('{p} explains: “When pay is seen as unfair, output falls.”', CAUSE, TESTED, 'It links a cause, unfair pay, with an effect, lower output.', PRINCIPLE),
  scene('The rule “one person, one boss” holds good in an army, a bank and a hospital alike.', PRINCIPLE, CAUSE, 'The same basic rule holds in every kind of organisation.'),
  scene('{p} says: “Dividing work among people helps in firms of every size, trade and country.”', PRINCIPLE, TESTED, 'The rule is accepted as true everywhere.', CAUSE),
  scene('{co} tries two shift timings in similar workshops for a month and records the output of each before framing a rule.', TESTED, CAUSE, 'Knowledge is being built from a trial and recorded facts.'),
  scene('{p} watches 200 workers, notes how long each task takes, and only then suggests a standard method.', TESTED, PRACTICE, 'The method rests on observation, not on opinion.'),
  scene('{p} and {q} studied the same course, yet each handles an upset customer in a different personal way.', SKILL, PRACTICE, 'The knowledge is the same; the individual way of using it differs.', CREATE),
  scene('Two managers at {co} know the same principles, but one wins over staff by humour and the other by quiet patience.', SKILL, CREATE, 'The style belongs to the person, not to the principle.'),
  scene('With an unused shed and three idle machines, {p} imagines and sets up a training centre that nobody had thought of.', CREATE, SKILL, 'Existing resources are combined into something new.'),
  scene('{p} designs a wholly new way to sell unsold cloth: as weekend craft kits for children.', CREATE, PRACTICE, 'An original idea is used to reach the result.', SKILL),
  scene('{p} ran poor meetings at first. After chairing fifty of them, {p} runs them smoothly.', PRACTICE, SKILL, 'Repeated doing has improved the performance.'),
  scene('{p} learnt the theory of interviewing in a week, but became good at it only after three years of taking interviews.', PRACTICE, CREATE, 'The improvement came from years of doing it.', SKILL),
  scene('{p} says: “Give a worker two bosses, and confusion follows.”', CAUSE, SKILL, 'A cause, two bosses, is tied to an effect, confusion.', TESTED, PRINCIPLE),
  scene('{co} pays one group by the hour and a similar group by the piece, and notes the output of both for three months.', TESTED, PRINCIPLE, 'Facts are being collected through a trial.', CAUSE),
  scene('Given the same rules for praising staff, {p} does it with a joke and {q} with a quiet word.', SKILL, PRACTICE, 'The rules are the same; the personal way of using them differs.', CREATE),
  scene('{p} now plans a shift in ten minutes. In the first year, with the same knowledge, it took a whole day.', PRACTICE, SKILL, 'The same knowledge is used better after long practice.'),
];

const BODY = 'Body of knowledge';
const FORMAL = 'Formal education and training';
const ASSOCIATION = 'Professional association';
const CODE = 'Code of conduct';
const SERVICE = 'Readiness to serve society';

export const PROFESSION: Ideas = {
  [BODY]: 'a systematic store of principles used to guide others',
  [FORMAL]: 'a set method of teaching people the knowledge and skill',
  [ASSOCIATION]: 'a body formed by the members of the occupation',
  [CODE]: 'rules of right behaviour that members must follow',
  [SERVICE]: 'a will to answer the needs of people, not only to earn',
};

export const PROFESSION_SCENES: Scene[] = [
  scene('Books and research papers set out tested principles that advisers use when guiding firms.', BODY, FORMAL, 'There is a systematic store of knowledge to draw on.'),
  scene('{p} advises {co} from well-developed concepts and theories, not from guesswork.', BODY, SERVICE, 'The advice rests on organised knowledge.', FORMAL),
  scene('A two-year course with set papers and practical work teaches students how to manage.', FORMAL, BODY, 'The knowledge is passed on through a set method of teaching.'),
  scene('{p} attends a recognised institute with a fixed syllabus and examinations before taking up managing.', FORMAL, ASSOCIATION, 'A set course of study is the point here.', BODY),
  scene('Management consultants in the country form a society of their own and elect its council.', ASSOCIATION, FORMAL, 'The members of the occupation have formed their own body.'),
  scene('{p} pays a yearly fee to belong to a national body set up by practising managers.', ASSOCIATION, CODE, 'It is a body formed by members of the occupation.'),
  scene('A manager who leaks a client’s secrets can be disciplined for breaking written rules of ethics.', CODE, ASSOCIATION, 'There are written rules of right behaviour.', SERVICE),
  scene('Members must sign a list of dos and don’ts on honesty, secrecy and fair dealing.', CODE, SERVICE, 'The list lays down how members must behave.', ASSOCIATION),
  scene('{p} gives free advice to flood-hit shopkeepers because people need it.', SERVICE, CODE, 'The aim is to answer a public need.'),
  scene('Consultants set aside a day each week for village co-operatives that cannot pay a fee.', SERVICE, ASSOCIATION, 'The work answers people’s needs without looking for a fee.'),
  scene('Over a century, ideas on planning, staffing and control have been collected, tested and set in order for advisers to use.', BODY, FORMAL, 'The ideas form an organised store of knowledge.'),
  scene('Would-be managers learn through lectures, fieldwork and a final examination laid down by a university.', FORMAL, BODY, 'The learning follows a set method.'),
  scene('Works managers of a state join together to set up a guild that speaks for all of them.', ASSOCIATION, SERVICE, 'Members of the occupation have formed a body of their own.'),
  scene('An adviser refuses to work for two rival firms at once, as the written norms of the occupation forbid it.', CODE, SERVICE, 'A rule of right behaviour is being followed.', ASSOCIATION),
  scene('When a hospital runs short of beds in an epidemic, {p}, an adviser, helps it to plan without asking for a fee.', SERVICE, BODY, 'The adviser answers a need of the people.'),
];

export const SCIENCE_CLAIMS: Claim[] = [
  claim('Management is treated as both a science and an art.', 'Management is a science alone and has nothing of an art.', 'Counted only the knowledge side.', 'It has organised knowledge, like a science, and needs skill in applying it, like an art.'),
  claim('Science supplies the knowledge, and art is the skill in using it.', 'Art supplies the knowledge, and science is the skill in using it.', 'Swapped science and art.', 'Science is knowing; art is doing.'),
  claim('Management does not yet meet every test of a full profession.', 'Management already meets every test of a full profession.', 'Assumed the debate was settled.', 'It has knowledge and training, but entry and conduct are not strictly regulated for all managers.'),
  claim('A person may manage a business without a management degree.', 'The law lets only management graduates manage a business.', 'Treated management like medicine or law.', 'Entry to management is not restricted by a required qualification.'),
  claim('Learning theory alone does not make a good manager.', 'A manager who has learnt the theory needs no practice.', 'Left out the art side.', 'An art needs practical knowledge and improves with practice.'),
  claim('Management principles deal with people, so results cannot be exact.', 'Management principles give results as exact as physics.', 'Treated management as an exact science.', 'Human behaviour varies, so the same action need not give exactly the same result.'),
  claim('A code of conduct sets out the ethical norms for members.', 'A code of conduct sets out the pay scale of members.', 'Took ethics rules for service terms.', 'The code deals with right behaviour, not pay.'),
  claim('Different managers may use one principle in different styles.', 'One principle must be used in one style by all managers.', 'Missed personal skill.', 'Personal skill is part of every art, so styles differ.'),
  claim('Skill in managing can be improved by practice.', 'Skill in managing is fixed at birth and cannot be improved.', 'Ignored practice.', 'Like other arts, managing improves as it is done.'),
  claim('Management principles come from observation and experience.', 'Management principles come from guesswork alone.', 'Missed the scientific side.', 'They were framed after watching and testing what happens at work.'),
];

// ---------------------------------------------------------------- c3: functions and levels

const PLAN = 'Planning';
const ORGANISE = 'Organising';
const STAFF = 'Staffing';
const LEAD = 'Leading';
const CONTROL = 'Controlling';

export const FUNCTIONS: Ideas = {
  [PLAN]: 'deciding in advance what is to be done and how',
  [ORGANISE]: 'dividing and grouping work and fixing who reports to whom',
  [STAFF]: 'filling posts with suitable people and developing them',
  [LEAD]: 'guiding and inspiring people to work willingly towards goals',
  [CONTROL]: 'comparing results with standards and correcting gaps',
};

export const FUNCTION_SCENES: Scene[] = [
  scene('{p} sets next year’s sales target for {co} and picks the best of three ways to reach it.', PLAN, CONTROL, 'Goals and the way to reach them are being chosen in advance.'),
  scene('Before the festive season, {p} estimates demand and decides how many units {co} should make.', PLAN, ORGANISE, 'The decision is about future action, based on an estimate.'),
  scene('{p} splits the work of {co} into purchase, production and sales departments, each under a head.', ORGANISE, STAFF, 'Work is being grouped and put under named heads.'),
  scene('{p} draws a chart showing who reports to whom at {co}.', ORGANISE, CONTROL, 'Reporting relationships are being fixed.'),
  scene('{p} shortlists applicants for a vacant accounts post at {co} and interviews five of them.', STAFF, ORGANISE, 'A post is being filled with a suitable person.'),
  scene('{p} arranges two weeks of training for the newly selected machine operators of {co}.', STAFF, LEAD, 'New people are being developed for their jobs.'),
  scene('Orders are down and spirits are low, so {p} talks to the team, listens and fires them up to try again.', LEAD, STAFF, 'People are being inspired to put in willing effort.'),
  scene('{p} praises good work in public and guides anyone who struggles, so the team at {co} gives its best.', LEAD, CONTROL, 'Influence and encouragement are used to draw out effort.'),
  scene('{p} compares actual output at {co} with the target, finds a shortfall and has the faulty machine repaired.', CONTROL, PLAN, 'Results are compared with a standard and a gap is corrected.'),
  scene('At month-end {p} checks spending at {co} against the budget and stops the overrun on travel.', CONTROL, PLAN, 'Actual spending is checked against a standard and put right.'),
  scene('{p} lists three ways to enter the export market for {co} and chooses one for the coming year.', PLAN, ORGANISE, 'A course of action is being chosen in advance.'),
  scene('{p} puts all repair work at {co} under one new section and gives its head the power to buy spares.', ORGANISE, STAFF, 'Work is being grouped and authority is being fixed.'),
  scene('{p} tests the clerks of {co} and moves the best at figures to a vacant post in accounts.', STAFF, ORGANISE, 'A post is being filled with a suitable person.'),
  scene('The night shift at {co} is losing heart. {p} sits with the workers, hears them out and wins back their will to work.', LEAD, STAFF, 'Willing effort is being won.'),
  scene('{p} finds that {co} used 12% more diesel than the limit set, traces the cause to a leak and has it mended.', CONTROL, PLAN, 'A gap from the standard is found and corrected.'),
];

const TOP = 'Top level';
const MIDDLE = 'Middle level';
const LOWER = 'Lower (supervisory) level';
const NOT_LEVEL = 'Not a level of management';

export const LEVELS: Ideas = {
  [TOP]: 'sets the overall goals and policies of the whole organisation',
  [MIDDLE]: 'turns the policies of the top into plans for departments',
  [LOWER]: 'directs the daily work of the operating staff',
  [NOT_LEVEL]: 'does the operating work and directs nobody',
};

export const LEVEL_SCENES: Scene[] = [
  scene('{p}, the managing director of {co}, decides with the board that the company will enter a new line of business.', TOP, MIDDLE, 'The overall direction of the whole company is being set.'),
  scene('{p} sits on the board of {co} and approves its long-term policies.', TOP, NOT_LEVEL, 'Policies for the whole company are made at the top.'),
  scene('{p} is the chief executive of {co} and answers to the shareholders for its results.', TOP, MIDDLE, 'The chief executive stands at the head of the whole company.'),
  scene('{p} heads the marketing department of {co} and turns the board’s policy into a sales plan for the regions.', MIDDLE, TOP, 'A policy from above is turned into a plan for one department.'),
  scene('{p}, the regional manager of {co}, carries the policy of the directors to the supervisors and reports back.', MIDDLE, LOWER, 'The post links the top with the supervisors.'),
  scene('{p} is the production department head at {co}. Three foremen report to {p}, and {p} reports to the managing director.', MIDDLE, LOWER, 'The post stands between the top and the first line.'),
  scene('{p} is a foreman at {co}, giving out each morning’s jobs to twelve machine operators.', LOWER, MIDDLE, 'The post directs operating staff day by day.'),
  scene('{p} supervises the packing line at {co} and corrects workers on the spot.', LOWER, NOT_LEVEL, 'Direct charge of workers is the first line of management.'),
  scene('{p} runs a lathe at {co}, follows the supervisor’s instructions and has nobody to direct.', NOT_LEVEL, LOWER, 'An operating worker does not manage the work of others.'),
  scene('{p} packs biscuits at {co}. No one reports to {p}.', NOT_LEVEL, LOWER, 'With nobody to direct, the post is an operating job.'),
  scene('{p} chairs the board of {co}, which sets its goals for the next ten years.', TOP, MIDDLE, 'Long-term goals for the whole company are set at the top.'),
  scene('{p} runs the purchase department of {co} and breaks the yearly policy into monthly plans for its three supervisors.', MIDDLE, LOWER, 'Policy is turned into plans for one department.'),
  scene('{p} is in charge of one shift of ten loaders at {co}, marks their attendance and allots their daily tasks.', LOWER, MIDDLE, 'Operating staff are under direct daily charge.'),
  scene('{p} drives a delivery van for {co}, follows the route given by the supervisor and has nobody to direct.', NOT_LEVEL, LOWER, 'The work is operating work, with nobody to direct.'),
];

export const LEVEL_CLAIMS: Claim[] = [
  claim('Managers at all levels plan, though the span of time they plan for differs.', 'Only top managers plan; other managers never do.', 'Kept planning for the top alone.', 'Planning is found at every level; the top looks further ahead.'),
  claim('Top managers spend more of their time on policy than supervisors do.', 'Supervisors spend more of their time on policy than top managers do.', 'Turned the levels upside down.', 'Policy work grows as one moves up; daily direction grows as one moves down.'),
  claim('Seen as an economic resource, management helps land, labour and capital yield more.', 'Seen as an economic resource, management replaces land, labour and capital.', 'Took “resource” to mean a substitute.', 'It works with the other factors of production and makes them productive.'),
  claim('Seen as a system of authority, management frames rules and sees that they are followed.', 'Seen as a system of authority, management means only the owners of capital.', 'Mixed up authority with ownership.', 'The view is about rules and compliance, whoever owns the firm.'),
  claim('Seen as a class, management is a group of people with its own values.', 'Seen as a class, management is a lecture room for trainees.', 'Read “class” as a classroom.', 'Here the word means a distinct group in society.'),
  claim('Middle managers link top management with supervisors.', 'Middle managers link customers with shareholders.', 'Lost sight of the chain of levels.', 'They carry policy down and reports up.'),
  claim('Controlling compares results with what was planned.', 'Controlling fixes the goals for the coming year.', 'Took planning for controlling.', 'Goals are fixed in planning; control checks progress against them.'),
  claim('Organising settles who does what and who reports to whom.', 'Organising settles whether last year’s target was met.', 'Took controlling for organising.', 'Checking a target is control; organising builds the structure.'),
  claim('The word “management” can mean the activity of managing or the people who manage.', 'The word “management” can mean only the shareholders.', 'Mixed up managers with owners.', 'It is used for the process and for the group of managers.'),
];

// ---------------------------------------------------------------- c4, c7: stewardship theory

export const STEWARD_CLAIMS: Claim[] = [
  claim('A steward gains satisfaction when the organisation succeeds.', 'A steward gains satisfaction only from a cash bonus.', 'Gave the steward the motives of the economic man.', 'A steward is moved from within, by the success of the organisation.'),
  claim('Stewardship theory expects the goals of owners and managers to match.', 'Stewardship theory expects the goals of owners and managers to clash.', 'Used the assumption of agency theory.', 'Goal conflict is the starting point of agency theory; stewardship starts from shared goals.'),
  claim('Stewardship theory favours giving managers wide freedom to act.', 'Stewardship theory favours watching managers as closely as possible.', 'Mixed up trust with control.', 'A trusted steward works best with autonomy.'),
  claim('A steward protects the wealth of the owners through good performance.', 'A steward looks after personal gain first and the owners later.', 'Described a self-serving agent.', 'The steward’s own satisfaction rises as the owners’ wealth rises.'),
  claim('Stewardship theory rests on psychology and sociology.', 'Stewardship theory rests on the idea of the economic man alone.', 'Swapped the roots of the two theories.', 'It draws on needs such as achievement, recognition and responsibility.'),
  claim('Stewardship theory is relaxed about one person being both chairperson and chief executive.', 'Stewardship theory insists that the chairperson and chief executive be different people.', 'Used the monitoring view.', 'If the manager can be trusted, splitting the two roles matters less.'),
  claim('Under stewardship theory the main role of the board is to advise.', 'Under stewardship theory the main role of the board is to police.', 'Swapped the role of the board.', 'Monitoring is the main role of the board in agency theory.'),
  claim('Stewardship theory relies on motives that come from within a person.', 'Stewardship theory relies on fear of punishment.', 'Mixed up inner and outer motives.', 'It is intrinsic motivation, such as pride in the work, that moves a steward.'),
  claim('Owners and managers can choose whether to build a stewardship relationship.', 'The law compels every owner to treat managers as stewards.', 'Took a choice for a legal duty.', 'The relationship depends on how each side sees the other and the situation.'),
  claim('A steward takes a long-term view of the organisation.', 'A steward cares only about this quarter’s results.', 'Gave the steward a short horizon.', 'Stewardship theory looks to the long run.'),
];

const BOTH: Contrast[] = [
  ['What do stewardship theory and agency theory assume about the goals of owners and managers?', 'goals agree', 'goals conflict', 'A steward shares the owners’ goals; an agent may follow personal ones.'],
  ['What moves a manager under stewardship theory and under agency theory?', 'inner satisfaction', 'outside rewards', 'A steward is moved from within; an agent responds to pay and penalties.'],
  ['What is the basic attitude of each theory towards the manager?', 'trust', 'distrust', 'Stewardship trusts the manager; agency theory guards against misuse.'],
  ['What is the main role of the board in stewardship theory and in agency theory?', 'to advise', 'to monitor', 'A trusted manager needs advice; a self-interested one needs watching.'],
  ['What picture of the manager does each theory start from?', 'self-actualising person', 'economic person', 'Stewardship sees a person who wants to grow; agency sees one who maximises personal gain.'],
  ['Whose interest does the manager serve first under each theory?', 'the group’s', 'the manager’s own', 'Stewardship expects collective-serving behaviour; agency expects self-serving behaviour.'],
  ['Which field gives each theory its base?', 'psychology and sociology', 'economics', 'Stewardship draws on the study of people and groups, agency on economics.'],
  ['What time frame goes with each theory?', 'long term', 'short term', 'A steward builds for the long run; an agent is pictured as looking at the near future.'],
  ['Which needs of the manager does each theory stress?', 'growth needs', 'basic and security needs', 'Stewardship stresses higher needs; agency stresses lower ones.'],
  ['How much freedom of decision does each theory leave with managers?', 'wide freedom', 'shared and checked', 'Stewardship gives managers large discretion; agency theory shares decision rights and checks them.'],
  ['Which outlook goes with each theory?', 'collectivism', 'individualism', 'Stewardship puts the group first; agency theory starts from the individual.'],
];
export const THEORY_ROWS: readonly Contrast[] = BOTH;

const STEW = 'Stewardship theory';
const AGEN = 'Agency theory';
const EITHER = 'Both theories alike';
const NONE = 'Neither theory';

export const VIEWS: Ideas = {
  [STEW]: 'the manager shares the owners’ goals and can be trusted',
  [AGEN]: 'the manager may follow personal gain, so must be watched',
  [EITHER]: 'the point is common ground: one side owns and the other manages',
  [NONE]: 'the point is not about owners and those who manage for them',
};

export const VIEW_SCENES: Scene[] = [
  scene('{p}, an owner of {co}, says: “Our manager wants what we want. I would rather help than check.”', STEW, AGEN, 'Shared goals and trust are the marks of this view.'),
  scene('{p} tells the board of {co}: “Give the chief executive room to act. Pride in the company will do the rest.”', STEW, AGEN, 'Freedom and inner motivation are being relied on.'),
  scene('{p} says: “A good manager feels rewarded when the company does well for everyone.”', STEW, EITHER, 'The reward described is the success of the whole group.'),
  scene('{p}, an owner of {co}, says: “A manager spends other people’s money less carefully than personal money. We need checks.”', AGEN, STEW, 'Fear of self-interest leads to monitoring.'),
  scene('{p} says: “Tie the manager’s bonus to our gain, or the manager will chase private gain.”', AGEN, STEW, 'A clash of goals is assumed, so rewards are used to join them.'),
  scene('{p} tells the shareholders of {co}: “The main job of the board is to watch the managers for you.”', AGEN, STEW, 'Monitoring as the main role of the board belongs to this view.'),
  scene('{p} says: “One group owns the company, and another group runs it for the owners.”', EITHER, AGEN, 'Both theories start from owners on one side and managers on the other.'),
  scene('{p} says: “My subject is the relation between the owners of a company and its managers.”', EITHER, STEW, 'Both theories study this relation.'),
  scene('{p} says: “A machine should be serviced every 500 hours to avoid a breakdown.”', NONE, AGEN, 'Care of machines says nothing about owners and managers.'),
  scene('{p} says: “When the price of tea rises, buyers move to coffee.”', NONE, EITHER, 'This is about buyers’ demand, not about managers.'),
  scene('{p} tells the owners of {co}: “Let one trusted person be both chairperson and chief executive. We all want the same thing.”', STEW, AGEN, 'Shared goals make a separate watcher less necessary.'),
  scene('{p} says: “The manager of {co} knows far more than we owners do, and may use that against us.”', AGEN, STEW, 'Fear that a manager will misuse better information belongs to this view.'),
  scene('{p} says: “The person who runs {co} is not the person who owns it.”', EITHER, AGEN, 'The split between owning and managing is where both theories begin.'),
  scene('{p} says: “Tiles crack when they are cooled too fast.”', NONE, STEW, 'This is about making tiles, not about owners and managers.'),
];

export const GOVERNANCE_CASES: Case[] = [
  kase(
    'The owners of {co} believe that {p}, the chief executive, shares their goals and takes pride in the company. What does stewardship theory suggest they do?',
    'Give the chief executive freedom and support',
    [
      ['Add more inspectors to watch the chief executive', 'Used the remedy of agency theory.', 'Close watching suits a manager whose goals differ from the owners’.'],
      ['Tie all pay to penalties for mistakes', 'Relied on outside pressure.', 'A steward is moved from within, so threats add little.'],
      ['Take every decision at the owners’ meeting', 'Removed the manager’s discretion.', 'The theory gives managers wide discretion.'],
    ],
    'A manager who shares the owners’ goals works best with trust and autonomy.',
  ),
  kase(
    'At {co}, {p} turns down a job offer with higher pay because of pride in building the company. Which theory explains this best, and why?',
    'Stewardship theory: the motive is intrinsic',
    [
      ['Agency theory: the motive is extrinsic', 'Took an inner motive for an outer one.', 'Pride in the work comes from within; extra pay was refused.'],
      ['Agency theory: the goals conflict', 'Saw a conflict where there is none.', 'The manager’s wish and the company’s good point the same way.'],
      ['Stewardship theory: the manager is closely watched', 'Mixed up trust with monitoring.', 'Nothing here depends on watching.'],
    ],
    'Pride in the company is an inner motive, and it outweighed money.',
  ),
  kase(
    'The board of {co} sets up strict checks because it expects {p}, a paid manager, to put personal gain first. Which theory is the board following?',
    'Agency theory',
    [
      ['Stewardship theory', 'Took checking for trust.', 'Stewardship theory expects the manager to serve the company without such checks.'],
      ['Both theories equally', 'Missed the assumption behind the checks.', 'The board assumes self-interest, which is the view of only one of them.'],
      ['Neither theory', 'Saw no theory in the board’s fear.', 'Fear of self-interest and use of monitoring is the core of agency theory.'],
    ],
    'Expecting self-interest and answering it with monitoring is agency theory.',
  ),
  kase(
    '{p}, the chief executive of {co}, is trusted completely, so the owners let {p} chair the board too. Which view supports this step?',
    'Stewardship theory, as it is relaxed about joining the two roles',
    [
      ['Agency theory, as it wants one person in full charge', 'Reversed the agency view.', 'Agency theory wants a separate chairperson to watch the chief executive.'],
      ['Agency theory, as it assumes shared goals', 'Gave agency theory the wrong assumption.', 'Shared goals are the assumption of stewardship theory.'],
      ['Stewardship theory, as it distrusts managers', 'Turned the assumption around.', 'It trusts managers; that is why joining the roles is accepted.'],
    ],
    'Trust in the manager makes a separate watchdog less important under stewardship theory.',
  ),
  kase(
    'New owners of {co} treat {p}, a devoted manager, as untrustworthy and check every step. What does stewardship theory expect?',
    'The manager’s inner motivation will weaken',
    [
      ['The manager’s inner motivation will grow', 'Thought more checking always helps.', 'Heavy control tells a steward that there is no trust.'],
      ['Nothing, since stewards do not respond to how they are treated', 'Ignored the relationship.', 'Whether a manager acts as a steward depends on the situation and on trust.'],
      ['The manager will become an owner', 'Mixed up feeling and legal ownership.', 'Being watched does not change who owns the shares.'],
    ],
    'Stewardship depends on trust and autonomy; heavy control removes both.',
  ),
  kase(
    '{p} manages {co} and says, “When the company does well, everyone linked with it gains, and that is my reward.” What does this show?',
    'Behaviour that serves the group',
    [
      ['Behaviour that serves the self', 'Read a shared reward as a private one.', 'The reward named is the gain of everyone linked with the company.'],
      ['A conflict of goals', 'Looked for a clash.', 'The manager and the others want the same thing.'],
      ['An agency cost', 'Took a motive for a cost.', 'Nothing is being spent or lost through a clash of interest.'],
    ],
    'The manager gets satisfaction from the success of the whole group, as a steward does.',
  ),
  kase(
    'A professor says, “If managers were always perfect stewards, most of the money spent on watching them would be wasted.” Is this in line with the two theories?',
    'Yes: monitoring answers a goal conflict, and stewards have none',
    [
      ['No: stewards need more monitoring than agents', 'Swapped the two pictures of a manager.', 'It is the self-interested agent who needs watching.'],
      ['No: monitoring has nothing to do with goals', 'Missed the reason for monitoring.', 'Owners monitor because managers’ goals may differ from theirs.'],
      ['Yes: stewards are the owners of the company', 'Took a steward for an owner.', 'A steward is a manager who protects the owners’ interest.'],
    ],
    'Monitoring is paid for because goals may differ; with shared goals the need falls away.',
  ),
  kase(
    'The owners of {co} are choosing between a bonus tied to profit and a larger, more responsible role for {p}. Which would appeal more to a steward, and why?',
    'The larger role, as it meets a growth need',
    [
      ['The bonus, as it meets a growth need', 'Put money among the growth needs.', 'Money meets lower needs; growth comes from responsibility and achievement.'],
      ['The bonus, as stewards are driven by pay alone', 'Described the economic man.', 'That picture belongs to agency theory.'],
      ['The larger role, as it lowers the manager’s duties', 'Misread the offer.', 'A more responsible role adds to the duties.'],
    ],
    'Stewards are pictured as seeking growth, achievement and responsibility.',
  ),
  kase(
    '{p}, the chief executive of {co}, asks the board about a new market. The directors offer contacts and ideas and do not check on {p}. Which role is the board playing?',
    'Advising, as stewardship theory prefers',
    [
      ['Monitoring, as agency theory prefers', 'Took help for a check.', 'Nobody is checking the chief executive here.'],
      ['Advising, as agency theory prefers', 'Gave the role to the wrong theory.', 'Agency theory puts monitoring first.'],
      ['Monitoring, as stewardship theory prefers', 'Got both parts wrong.', 'The board is helping, and stewardship theory puts advice first.'],
    ],
    'Offering ideas and contacts is advice, the main role of the board when the manager is trusted.',
  ),
  kase(
    'After a loss, the owners of {co} find that {p}, the manager, worked hard and honestly but the market fell. Which reaction fits stewardship theory?',
    'Keep trust and plan the recovery together',
    [
      ['Cut the freedom of the manager at once', 'Reacted as to an agent.', 'An honest effort gives no reason to withdraw trust.'],
      ['Pay for a daily check on the manager', 'Chose monitoring.', 'Close checking answers a clash of goals, and there is none here.'],
      ['Tie all pay to next month’s profit', 'Relied on outside pressure.', 'A steward is moved from within and looks to the long run.'],
    ],
    'The goals still match, so trust and support remain the better answer.',
  ),
];

// ---------------------------------------------------------------- c5: agency relationship and problems

/** [scene, principal, agent, someone else in the scene] */
export const RELATIONS: readonly (readonly [text: string, principal: string, agent: string, other: string])[] = [
  ['The shareholders of {co} appoint a managing director to run the company for them.', 'the shareholders', 'the managing director', 'the customers'],
  ['A landlord hires a caretaker to let out flats and collect rent. The tenants pay the caretaker.', 'the landlord', 'the caretaker', 'the tenants'],
  ['An investor gives money to a fund manager, who buys shares for the investor through a stock exchange.', 'the investor', 'the fund manager', 'the stock exchange'],
  ['A farmer asks a broker to sell a crop at the best price. A mill buys it from the broker.', 'the farmer', 'the broker', 'the mill'],
  ['The owner of a hotel hires a manager to run it. Guests deal with the manager every day.', 'the owner', 'the manager', 'the guests'],
  ['The members of a co-operative elect a committee to run its dairy. A bank lends to the dairy.', 'the members', 'the committee', 'the bank'],
  ['A film star asks a business manager to handle contracts with producers.', 'the film star', 'the business manager', 'the producers'],
  ['A family that owns a shop puts a paid supervisor in charge while it lives abroad. Suppliers deliver weekly.', 'the family', 'the supervisor', 'the suppliers'],
  ['A house owner, posted overseas, pays a site manager to get a house built. The municipality approves the plan.', 'the house owner', 'the site manager', 'the municipality'],
  ['A student abroad asks a cousin to sell a scooter on the student’s behalf. A neighbour buys it.', 'the student', 'the cousin', 'the neighbour'],
  ['The trustees of a school appoint a headteacher to run it for them. Parents pay the fees.', 'the trustees', 'the headteacher', 'the parents'],
];

const TYPE1 = 'Type I agency problem';
const TYPE2 = 'Type II agency problem';
const INFO = 'Information asymmetry';
const RISK = 'Difference in attitude to risk';
const INCOMPLETE = 'Incomplete contract';

export const PROBLEMS: Ideas = {
  [TYPE1]: 'a clash of interest between the owners and the managers',
  [TYPE2]: 'a clash of interest between majority and minority shareholders',
  [INFO]: 'one side knows facts that the other side does not',
  [RISK]: 'the two sides are willing to accept different amounts of risk',
  [INCOMPLETE]: 'no agreement can settle in advance every event that may arise',
};

export const PROBLEM_SCENES: Scene[] = [
  scene('{p}, a hired chief executive with no shares in {co}, orders a costly private lounge that brings the shareholders no benefit.', TYPE1, TYPE2, 'A manager gains at the cost of the owners.'),
  scene('Managers of {co} buy a weak company only because running a bigger group raises their own pay. The shareholders lose.', TYPE1, INFO, 'The managers’ interest is put before that of the owners.'),
  scene('The hired managers of {co} vote themselves large perks while dividends to all shareholders are cut.', TYPE1, TYPE2, 'The clash is between the managers and the owners as a whole.'),
  scene('The family that holds 70% of {co} makes it buy land from the family at double the fair price. Small shareholders lose.', TYPE2, TYPE1, 'The larger owners gain at the cost of the smaller owners.'),
  scene('Holders of 65% of the shares in {co} vote to lend its cash cheaply to their own private firm, against the wish of small holders.', TYPE2, INFO, 'Majority shareholders use their votes against the minority.'),
  scene('A controlling family blocks a fair offer for {co} that the outside shareholders want, to keep its own hold.', TYPE2, TYPE1, 'The clash is between two groups of shareholders.'),
  scene('{p}, a manager at {co}, knows that a big order is about to be cancelled. The shareholders have no means of knowing.', INFO, RISK, 'One side has a fact that the other lacks.', TYPE1),
  scene('The owners of {co} cannot tell whether low profit is due to a bad market or poor effort, but {p}, who runs it, can.', INFO, RISK, 'The person on the spot knows more than the owners.', TYPE1),
  scene('Shareholders with money in many companies want {co} to try a bold new product. {p}, whose only job is at stake, wants to play safe.', RISK, INFO, 'The owners accept more risk than the manager does.', TYPE1),
  scene('The owners of {co} would gladly take a gamble for a high return, but {p}, the manager, always picks the safest project.', RISK, INFO, 'The two sides differ in the risk they will bear.', TYPE1),
  scene('Only {p}, who runs {co}, has seen the test reports on a new engine. The shareholders do not even know that they exist.', INFO, INCOMPLETE, 'One side holds facts that are hidden from the other.', TYPE1),
  scene('The owners of {co} hold shares in forty companies and welcome a risky venture. {p}, whose whole career is tied to {co}, does not.', RISK, INFO, 'The owners can bear a risk that the manager fears.', TYPE1),
  scene('The contract between {co} and its manager, {p}, says nothing about a sudden windfall, as nobody had thought of one.', INCOMPLETE, INFO, 'The agreement could not foresee the event.'),
  scene('The owners of {co} spend weeks listing every duty of {p}, the manager, yet events soon arise that the list does not cover.', INCOMPLETE, RISK, 'However long the list, some events are left out.'),
];

export const AGENCY_CLAIMS: Claim[] = [
  claim('In a company, the shareholders are the principals and the managers are their agents.', 'In a company, the managers are the principals and the shareholders are their agents.', 'Swapped the two roles.', 'The principal is the one for whom the work is done.'),
  claim('The agency problem grows out of the separation of ownership and management.', 'The agency problem grows out of owners managing the firm themselves.', 'Missed the need for separation.', 'If the owner is the manager, there is no second person whose interest can differ.'),
  claim('A Type II problem lies between two groups of shareholders.', 'A Type II problem lies between a company and its customers.', 'Named the wrong parties.', 'It is a clash between majority and minority shareholders.'),
  claim('The agent usually knows more about the work than the principal does.', 'The principal usually knows more about the daily work than the agent does.', 'Reversed the information gap.', 'The agent is close to the work, so the information gap favours the agent.'),
  claim('Agency theory assumes that managers may follow their own interest.', 'Agency theory assumes that managers always put owners first.', 'Used the assumption of stewardship theory.', 'Self-interest is what creates the agency problem.'),
  claim('The idea of agency also fits an employer and an employee.', 'The idea of agency fits only companies listed on an exchange.', 'Narrowed the idea too far.', 'It fits any case where one person acts for another.'),
  claim('No contract can cover every event in advance, so conflicts remain.', 'A well-drawn contract covers every future event and ends all conflict.', 'Assumed a complete contract.', 'People cannot foresee everything, so contracts stay incomplete.'),
  claim('A board with independent directors can help to protect the shareholders.', 'A board with independent directors harms the shareholders by design.', 'Misread the role of outsiders.', 'Independent members add a check on those who run the company.'),
  claim('An owner who runs a business alone has no owner-manager conflict.', 'An owner who runs a business alone has the sharpest owner-manager conflict.', 'Looked for conflict within one person.', 'The same person is owner and manager, so the interests are one.'),
];

// ---------------------------------------------------------------- c6: agency costs and remedies

const MONITOR = 'Monitoring cost';
const BOND = 'Bonding cost';
const RESIDUAL = 'Residual loss';
const NO_COST = 'Not an agency cost';

export const COSTS: Ideas = {
  [MONITOR]: 'spent by the principal to watch and check the agent',
  [BOND]: 'borne by the agent to assure the principal of good conduct',
  [RESIDUAL]: 'the principal’s loss from the gap in decisions that remains',
  [NO_COST]: 'an ordinary cost that has nothing to do with a clash of interest',
};

export const COST_SCENES: Scene[] = [
  scene('The shareholders of {co} pay an independent auditor to check the accounts drawn up by the managers.', MONITOR, BOND, 'The owners pay to check the managers.'),
  scene('{co} pays fees to independent directors so that they can keep a watch on the managers for the shareholders.', MONITOR, RESIDUAL, 'The money is spent on watching the agents.'),
  scene('The owners of {co} spend ₹ 2,00,000 on a system that reports the managers’ large payments to them.', MONITOR, NO_COST, 'The owners are paying for a means of watching.'),
  scene('{p}, a manager at {co}, pays for a personal guarantee bond to assure the owners of honest conduct.', BOND, MONITOR, 'The agent bears a cost to win the principal’s confidence.'),
  scene('At personal expense, {p}, the agent, prepares a detailed monthly report to prove to the owners that all is well.', BOND, MONITOR, 'The cost is borne by the agent as an assurance.'),
  scene('To reassure the owners of {co}, {p}, the manager, gives up the right to take any outside work and loses that income.', BOND, RESIDUAL, 'The agent accepts a sacrifice to assure the principal.'),
  scene('Even after audits and guarantees, {p}, the manager, skips a risky but profitable project, and the owners of {co} earn less than they could have.', RESIDUAL, MONITOR, 'The loss is what remains after watching and bonding.'),
  scene('With every check in place, the managers of {co} still choose a smaller gain than the owners’ best choice. The owners bear the difference.', RESIDUAL, BOND, 'It is the welfare lost through decisions that still differ.'),
  scene('{co} pays ₹ 90,000 for the electricity used to run its machines.', NO_COST, MONITOR, 'Power for machines would be paid for even if there were no clash of interest.'),
  scene('{co} buys wood worth ₹ 4,00,000 to make its products.', NO_COST, RESIDUAL, 'Material is an ordinary cost of production.'),
  scene('The owners of {co} pay an inspector to make surprise visits to the branches run by hired managers.', MONITOR, BOND, 'The owners are paying to watch their agents.'),
  scene('{p}, the manager, places a personal deposit with the owners of {co}, to be lost if any money goes missing.', BOND, MONITOR, 'The agent puts personal money at stake as an assurance.'),
  scene('{p} is checked and has given a guarantee, yet still keeps more staff than needed, and the owners of {co} lose a little each year.', RESIDUAL, BOND, 'A loss remains after both watching and assurance.'),
  scene('{co} pays ₹ 60,000 to send its goods to buyers by rail.', NO_COST, BOND, 'Freight is an ordinary cost of selling.'),
];

const OVERSIGHT = 'Oversight by an active board';
const SHARES = 'Pay tied to the owners’ gain';
const DISCLOSE = 'Open disclosure of information';
const MARKET = 'Pressure from the market';

export const REMEDIES: Ideas = {
  [OVERSIGHT]: 'directors question and review what the managers do',
  [SHARES]: 'managers are rewarded when the value of the company grows',
  [DISCLOSE]: 'owners are told facts that only managers used to know',
  [MARKET]: 'managers who waste value risk a takeover or losing their name',
};

export const REMEDY_SCENES: Scene[] = [
  scene('The board of {co} meets every month and asks the managers to explain each large payment.', OVERSIGHT, DISCLOSE, 'The directors themselves are reviewing the managers.'),
  scene('Three independent directors at {co} form a committee that reviews deals made by the managers.', OVERSIGHT, MARKET, 'A group within the board keeps watch.'),
  scene('A committee of directors at {co} must approve any purchase above ₹ 50,00,000 proposed by the managers.', OVERSIGHT, SHARES, 'The board is checking managers’ decisions.'),
  scene('{p}, a manager at {co}, gets shares that can be sold only after five years, so a fall in value would hurt {p} too.', SHARES, OVERSIGHT, 'The manager’s own gain now moves with the owners’ gain.'),
  scene('{co} replaces part of its managers’ cash pay with shares of the company.', SHARES, MARKET, 'As part-owners, managers gain when owners gain.'),
  scene('The bonus of the top team at {co} rises only when the long-run return to shareholders rises.', SHARES, OVERSIGHT, 'Reward is joined to what the owners want.'),
  scene('{co} now publishes details of managers’ pay and of deals with their relatives for all shareholders to read.', DISCLOSE, OVERSIGHT, 'The gap in information between the two sides is reduced.'),
  scene('Every quarter, {co} sends its owners the facts on orders lost and won that only managers used to see.', DISCLOSE, SHARES, 'Owners now know what only managers knew.'),
  scene('{p} avoids waste at {co}, knowing that a low share price could invite a buyer who would change the managers.', MARKET, OVERSIGHT, 'The fear of a takeover keeps the manager careful.'),
  scene('The managers of {co} know that a record of poor results will make other firms unwilling to hire them.', MARKET, SHARES, 'The market for managers punishes poor performance.'),
  scene('Before its yearly meeting, {co} now sends every shareholder the reasons for each large loan it has given.', DISCLOSE, MARKET, 'Facts that stayed with the managers now reach the owners.'),
  scene('Investors sell the shares of {co} as soon as its managers waste money, and the falling price worries the managers.', MARKET, DISCLOSE, 'The reaction of the share market keeps the managers in check.'),
];

export const COST_CLAIMS: Claim[] = [
  claim('Agency cost is the sum of monitoring cost, bonding cost and residual loss.', 'Agency cost is monitoring cost alone.', 'Left out two parts of the total.', 'All three arise because one person acts for another.'),
  claim('Monitoring cost is borne by the principal.', 'Monitoring cost is spent by the agent to reassure the principal.', 'Took bonding for monitoring.', 'What the agent spends to reassure is bonding cost.'),
  claim('Residual loss can remain even after money is spent on checks.', 'Residual loss is always wiped out once checks are paid for.', 'Assumed perfect control.', 'Checks reduce the gap between decisions but do not close it fully.'),
  claim('More monitoring usually brings down the residual loss.', 'More monitoring usually pushes up the residual loss.', 'Reversed the effect of monitoring.', 'Better checking leaves less room for decisions against the owners.'),
  claim('Linking managers’ pay to share value brings the two interests closer.', 'Paying managers a fixed sum, whatever the result, brings the two interests closer.', 'Missed the link with the owners’ gain.', 'Interests draw together when both sides gain from the same thing.'),
  claim('Bonding cost is borne by the agent as an assurance.', 'Bonding cost is the price of glue and packing material.', 'Read “bonding” in its everyday sense.', 'Here the agent binds personal conduct by a promise or guarantee.'),
  claim('A bonus based only on the number of staff may worsen the agency problem.', 'A bonus based only on the number of staff cures the agency problem.', 'Thought any bonus helps the owners.', 'It rewards size, which may bring the owners no gain.'),
  claim('Buying raw material is not an agency cost.', 'Buying raw material is part of monitoring cost.', 'Counted an ordinary cost.', 'It would be paid even if owners ran the firm themselves.'),
  claim('Time that directors spend checking managers is part of monitoring cost.', 'Time that directors spend checking managers is part of bonding cost.', 'Took watching for assurance.', 'Watching is done for the principal; assurance comes from the agent.'),
  claim('Agency cost arises because one person acts for another.', 'Agency cost arises because prices rise every year.', 'Took it for inflation.', 'Without a principal and an agent there would be no such cost.'),
];
