/**
 * M04 banks: the staffing process, sources of recruits, selection, training, leadership styles and
 * models, and theories of motivation.
 */
import { claim, kase, scene, type Case, type Claim, type Contrast, type Ideas, type Scene } from './M01.shared';

// ---------------------------------------------------------------- c1: the staffing process

const MANPOWER = 'Manpower planning';
const RECRUIT = 'Recruitment';
const SELECT = 'Selection';
const TRAIN = 'Training';
const INDUCT = 'Induction';
const PLACE = 'Placement';

export const STAFFING: Ideas = {
  [MANPOWER]: 'working out how many people of which skills will be needed',
  [RECRUIT]: 'finding people and drawing them to apply',
  [SELECT]: 'choosing the suitable and turning away the rest',
  [TRAIN]: 'raising the knowledge and skill needed for a job',
  [INDUCT]: 'introducing a new person to the job, the people and the firm',
  [PLACE]: 'putting the chosen person on the right job',
};

export const STAFFING_SCENES: Scene[] = [
  scene('{p} works out that {co} will need twelve more welders next year, after counting those who will retire.', MANPOWER, RECRUIT, 'Future needs for people are being estimated.'),
  scene('Before any post is advertised, {p} compares the skills {co} has today with the skills its goals will demand.', MANPOWER, SELECT, 'The need for people is being worked out in advance.'),
  scene('{p} puts up notices and visits colleges so that many people apply for jobs at {co}.', RECRUIT, SELECT, 'The aim is to attract a pool of applicants.'),
  scene('{co} asks its staff to tell friends about ten open posts, so that more people will apply.', RECRUIT, MANPOWER, 'Possible candidates are being drawn to apply.'),
  scene('Out of 90 applicants, {p} picks four who suit the job at {co} and rejects the others.', SELECT, RECRUIT, 'The suitable are chosen and the rest rejected.'),
  scene('{p} tests and interviews the applicants of {co} to decide who will be offered the job.', SELECT, TRAIN, 'It is a choice among those who have applied.'),
  scene('{co} teaches its billing clerks to use a new software.', TRAIN, INDUCT, 'Skill for a particular job is being raised.'),
  scene('{p} arranges a course so that the drivers of {co} learn to handle the new electric vans.', TRAIN, PLACE, 'New knowledge and skill are being given for the job.'),
  scene('On the first day, {p} shows a newcomer around {co}, explains its customs and introduces the team.', INDUCT, TRAIN, 'The newcomer is being made to feel at home.'),
  scene('{co} holds a welcome morning at which new employees meet their teams and learn about the history of the firm.', INDUCT, PLACE, 'New people are being introduced to the organisation.'),
  scene('{q} has been hired by {co}. {p} studies the abilities of {q} and assigns {q} to the design desk, not the sales counter.', PLACE, SELECT, 'A chosen person is being matched with a job.'),
  scene('A newly hired clerk struggles at the enquiry counter of {co}. {p} moves the clerk to the records desk, which suits the clerk better.', PLACE, INDUCT, 'The person is being put on the job that fits.', TRAIN),
];

export const STAFFING_CLAIMS: Claim[] = [
  claim('Recruitment is called positive because it draws people to apply.', 'Recruitment is called negative because it turns people away.', 'Swapped recruitment and selection.', 'Recruitment widens the pool; selection narrows it.'),
  claim('Selection is called negative because most applicants are rejected.', 'Selection is called positive because it invites more people to apply.', 'Swapped selection and recruitment.', 'Selection separates the few who are chosen from the many who are not.'),
  claim('Recruitment comes before selection.', 'Selection comes before recruitment.', 'Turned the order around.', 'People must apply before anyone can be chosen.'),
  claim('Manpower planning looks at both the number and the skills of people needed.', 'Manpower planning looks only at the number of people needed.', 'Left out skills.', 'Ten people with the wrong skills do not fill ten posts.'),
  claim('Staffing goes on throughout the life of an organisation.', 'Staffing ends once every post is filled for the first time.', 'Treated it as a single event.', 'People retire, leave and move up, so posts keep falling vacant.'),
  claim('Wrong placement can raise absence and turnover.', 'Wrong placement has no effect on absence or turnover.', 'Missed the cost of a poor fit.', 'A person in an unsuitable job is less satisfied and more likely to leave.'),
  claim('Induction helps a new person to settle in.', 'Induction decides which applicant gets the job.', 'Took induction for selection.', 'By then the choice has been made; the person is being introduced to the firm.'),
  claim('Training aims at a change in what people can do and how they behave at work.', 'Training aims at finding new applicants.', 'Took training for recruitment.', 'It is for people already on the staff.'),
  claim('Every manager has a part in staffing.', 'Only the personnel department has a part in staffing.', 'Left it all to one department.', 'Managers judge, train and guide their own teams.'),
];

// ---------------------------------------------------------------- c2: sources of recruits and selection

const IN = 'internal';
const EX = 'external';
export const SOURCE_ROWS: Contrast[] = [
  ['{co} promotes a senior clerk to office head. It finds a chemist through a newspaper advertisement. Which source of recruitment is each?', IN, EX, 'The clerk was already on the staff; the chemist came from outside.'],
  ['{co} hires three graduates from a college campus. It fills a post in Pune by moving an officer from its Nashik branch. Which source of recruitment is each?', EX, IN, 'Campus hiring brings in outsiders; a transfer uses present staff.'],
  ['{co} hires workers at its factory gate. It then raises one of its own fitters to supervisor. Which source of recruitment is each?', EX, IN, 'Gate hiring brings in outsiders; promotion uses present staff.'],
  ['{co} studies its staff records to find a person for a higher post. It asks a government employment exchange for ten helpers. Which source of recruitment is each?', IN, EX, 'Staff records show present employees; an exchange sends outsiders.'],
  ['One source brings in fresh ideas and new blood. Another rewards loyal staff with better posts. Which source of recruitment is each?', EX, IN, 'New blood comes from outside; present staff gain from promotion.'],
  ['One source uses people whose record at work is known to the firm. Another gives a much wider choice of applicants. Which source of recruitment is each?', IN, EX, 'The firm knows its own staff; the outside market is larger.'],
  ['One source may cause heartburn among present staff who hoped to rise. Another may keep new talent out. Which source of recruitment is each?', EX, IN, 'Staff resent outsiders placed above them; filling every post from within keeps new talent out.'],
  ['One source is cheaper and needs less training. Another calls for spending on advertisements. Which source of recruitment is each?', IN, EX, 'Present staff already know the work; outsiders must be reached through advertisements.'],
  ['{co} looks at job letters sent by strangers who admire the firm. It also offers a transfer to its own cashier. Which source of recruitment is each?', EX, IN, 'Letters from strangers come from outside; the cashier is already on the staff.'],
];

const APPLICATION = 'Application blank';
const PRELIM = 'Preliminary interview';
const TEST = 'Employment test';
const FINAL = 'Final interview';
const BACKGROUND = 'Background check';
const MEDICAL = 'Medical examination';

export const SELECTION: Ideas = {
  [APPLICATION]: 'a form that records qualifications and personal history',
  [PRELIM]: 'a short early meeting to weed out those who are plainly unsuitable',
  [TEST]: 'a measure of ability, skill or personality',
  [FINAL]: 'a detailed face-to-face talk to judge fitness for the post',
  [BACKGROUND]: 'a check with referees and past employers',
  [MEDICAL]: 'a check of physical fitness for the job',
};

export const SELECTION_SCENES: Scene[] = [
  scene('Every candidate at {co} fills in a printed form with schooling, past jobs and personal details.', APPLICATION, BACKGROUND, 'It is a written record supplied by the candidate.'),
  scene('{p} sends each applicant of {co} a sheet of questions about education and work history, to be filled in and returned.', APPLICATION, TEST, 'The sheet is a personal history form.'),
  scene('{p} spends five minutes with each of 200 applicants to {co}, at the very start, to drop those who plainly do not fit.', PRELIM, FINAL, 'A brief early meeting removes the unsuitable.'),
  scene('To save the cost of processing everyone, {co} first holds a quick talk that removes applicants who lack the basic needs of the job.', PRELIM, TEST, 'Early removal by a short talk is the purpose.'),
  scene('Applicants for the post of typist at {co} are given a page to type, and their speed and mistakes are measured.', TEST, FINAL, 'A skill is being measured.'),
  scene('{p} gives candidates of {co} a set of puzzles that measure reasoning power.', TEST, PRELIM, 'Mental ability is being measured.'),
  scene('For an hour, a panel of {co} talks in depth with each of the last three candidates about their strengths and the terms of the job.', FINAL, PRELIM, 'It is a detailed talk with those who remain.'),
  scene('Near the end of the process, the director of {co} meets the best two candidates face to face to judge who suits the post.', FINAL, BACKGROUND, 'It is an in-depth personal assessment.'),
  scene('{p} calls the past employer named by a candidate to ask whether the candidate was honest.', BACKGROUND, APPLICATION, 'Information is sought from a referee.'),
  scene('{co} writes to the two referees named by the candidate and asks about reliability.', BACKGROUND, FINAL, 'Referees are being consulted about the past of the candidate.'),
  scene('A doctor checks whether the chosen crane driver of {co} has good eyesight and heart health.', MEDICAL, TEST, 'Physical fitness is being checked.'),
  scene('{co} asks a clinic to confirm that the selected diver is physically fit for deep water.', MEDICAL, BACKGROUND, 'Bodily fitness for the job is being checked.'),
];

export const RECRUIT_CASES: Case[] = [
  kase('{q} was a brilliant salesperson at {co} and was promoted to sales manager, but cannot manage a team. {q} now stays in a post beyond {q}’s ability. What does this show?', 'The Peter Principle', [
    ['Unity of command', 'Named a principle of structure.', 'Nothing is said about the number of bosses.'],
    ['Management by exception', 'Named a control idea.', 'No large deviation is being reported.'],
    ['Servant leadership', 'Named a leadership idea.', 'The point is a promotion beyond ability.'],
  ], 'People may be promoted until they reach a post in which they cannot do well.'),
  kase('{co} needs new ideas because its staff have used the same methods for twenty years. Which source of recruitment suits this need best?', 'Outside the organisation', [
    ['Promotion of senior staff', 'Chose people with the same habits.', 'Present staff bring the same methods to a higher post.'],
    ['Transfer between branches', 'Moved the same people around.', 'A transfer adds no new talent to the firm.'],
    ['Staff records of past performance', 'Looked only inside.', 'Records show the present staff, not newcomers.'],
  ], 'New blood and fresh ideas come from external sources.'),
  kase('Morale at {co} is low, as staff feel that hard work never leads to a higher post. Which way of filling the next vacancy helps most?', 'Promoting from within', [
    ['Advertising in newspapers', 'Brought in an outsider.', 'An outsider in the higher post would lower morale further.'],
    ['Hiring at the factory gate', 'Brought in an outsider.', 'Gate hiring gives present staff no chance to rise.'],
    ['Campus recruitment', 'Brought in an outsider.', 'Fresh graduates would take the post that staff hoped for.'],
  ], 'Promotion from within shows staff that good work is rewarded.'),
  kase('Students call selection a negative process. What does the word “negative” mean here?', 'More people are rejected than chosen', [
    ['It harms the organisation', 'Read the word as “bad”.', 'Careful selection helps the organisation.'],
    ['It reduces the number of posts', 'Mixed up people and posts.', 'The posts stay the same; the number of candidates falls.'],
    ['It is done against the law', 'Read the word as “wrong”.', 'Selection is a normal and lawful step.'],
  ], 'At each stage some candidates are dropped until only the suitable remain.'),
  kase('{co} filled a post after a warm chat and a good test. Later it learnt that the new cashier had been dismissed for theft elsewhere. Which step would have warned it?', 'Background check', [
    ['Preliminary interview', 'Relied on a short early talk.', 'A brief talk is meant to drop plainly unsuitable people.'],
    ['Medical examination', 'Looked at health.', 'Physical fitness says nothing about honesty.'],
    ['Induction', 'Went past the choice.', 'Induction comes after the person has joined.'],
  ], 'Contacting past employers and referees brings out such facts.'),
  kase('{co} fills every higher post from within for thirty years. Which risk grows most?', 'No fresh talent enters', [
    ['Staff never hope for promotion', 'Reversed the effect.', 'Staff see that higher posts go to them.'],
    ['The firm knows nothing of the candidates', 'Reversed a merit.', 'The work record of its own staff is known.'],
    ['Advertising costs become very high', 'Gave a cost of the external source.', 'Posts filled from within need no public advertisement.'],
  ], 'Relying only on present staff shuts out new ideas and skills.'),
  kase('Out of 300 people who applied to {co}, 5 were given jobs. Which part was recruitment and which was selection?', 'Drawing 300 was recruitment; picking 5 was selection', [
    ['Picking 5 was recruitment; drawing 300 was selection', 'Swapped the two.', 'Recruitment attracts; selection chooses.'],
    ['Both were recruitment', 'Missed the choice.', 'Choosing five and rejecting the rest is selection.'],
    ['Both were selection', 'Missed the search.', 'Getting 300 people to apply is recruitment.'],
  ], 'Recruitment makes the pool of applicants; selection picks from the pool.'),
  kase('{p} fills a post at {co} by asking a friend among the staff to suggest a neighbour who has never worked for the firm. The neighbour is hired. Which source is this?', 'External, through an employee referral', [
    ['Internal, through a promotion', 'Took the friend for the person hired.', 'The person hired was not on the staff.'],
    ['Internal, through a transfer', 'Took the suggestion for a move of staff.', 'No employee has been moved.'],
    ['External, through campus hiring', 'Named the wrong outside source.', 'No college was involved.'],
  ], 'The person hired was new to the firm, so the source is external; the suggestion by an employee makes it a referral.'),
];

// ---------------------------------------------------------------- c3: training

const COACHING = 'Coaching';
const APPRENTICE = 'Apprenticeship';
const ROTATION = 'Job rotation';
const LECTURE = 'Lecture';
const ROLE = 'Role play';
const CASE = 'Case study';
const TGROUP = 'Sensitivity (T-group) training';

export const TRAINING: Ideas = {
  [COACHING]: 'a superior guides the learner during daily work',
  [APPRENTICE]: 'a learner works under a skilled worker for a fixed term to learn a trade',
  [ROTATION]: 'the learner moves from one job to another to gain wide experience',
  [LECTURE]: 'an expert speaks to a class of learners',
  [ROLE]: 'learners act out a situation',
  [CASE]: 'learners study a written business problem and suggest answers',
  [TGROUP]: 'a small group talks openly to understand its own behaviour and that of others',
};

export const TRAINING_SCENES: Scene[] = [
  scene('Each day, the superior of {q} at {co} watches {q} work, points out mistakes and suggests a better way.', COACHING, APPRENTICE, 'The superior guides the learner in daily work.'),
  scene('{p} sits beside a new officer of {co} during real sales calls and gives advice after each one.', COACHING, ROLE, 'Guidance is given on the actual job by a senior.'),
  scene('{q} works for two years under a master carpenter at {co}, earning a small stipend and learning the craft.', APPRENTICE, COACHING, 'A trade is learnt under a skilled worker over a fixed term.'),
  scene('{co} takes on young people who learn plumbing by working with an expert plumber for a fixed term.', APPRENTICE, ROTATION, 'A craft is learnt over a set term by working with an expert.'),
  scene('{q} spends three months in stores, three in accounts and three in sales at {co} to learn how the firm works.', ROTATION, APPRENTICE, 'The learner moves from job to job.'),
  scene('To give a future manager broad experience, {p} shifts {q} among four departments of {co} in a year.', ROTATION, COACHING, 'Movement across departments is the method.'),
  scene('A tax expert speaks for two hours to sixty employees of {co} seated in a hall.', LECTURE, CASE, 'One expert speaks to a class.'),
  scene('In a training hall, one employee of {co} acts as an angry buyer and another as the shop assistant.', ROLE, TGROUP, 'The learners act out a situation.'),
  scene('Trainees of {co} pretend to be a manager and a union leader and act out a wage talk.', ROLE, CASE, 'The learners play parts.'),
  scene('Trainees of {co} read four pages about a firm that lost its customers and discuss what it should have done.', CASE, LECTURE, 'A written business problem is being analysed.'),
  scene('{p} hands out the written story of a failed merger and asks the trainees of {co} to suggest a solution.', CASE, ROLE, 'Learners work on a described business problem.'),
  scene('Twelve managers of {co} sit in a circle for three days with no agenda and tell one another how their behaviour affects the group.', TGROUP, ROLE, 'The aim is to understand oneself and others through open talk.'),
  scene('In a classroom, a doctor explains first aid to all the guards of {co}, who take notes.', LECTURE, CASE, 'One expert speaks while a class listens.'),
  scene('Ten officers of {co} meet in a closed room and speak frankly about how they feel about one another, with a trainer who sets no topic.', TGROUP, ROLE, 'The members learn about themselves and others through open talk.'),
];

const ON = 'on the job';
const OFF = 'off the job';
export const TRAINING_ROWS: Contrast[] = [
  ['{q} is moved through four departments of {co} to learn. Later {q} attends a lecture in a hotel hall. What kind of training is each?', ON, OFF, 'Rotation happens in real work; the lecture is away from it.'],
  ['Trainees of {co} discuss a written case. Later a senior guides each of them at the real counter. What kind of training is each?', OFF, ON, 'Case discussion is away from the work; guidance at the counter is part of it.'],
  ['{co} trains by letting learners produce real goods under a superior. It also sends them to a two-day conference. What kind of training is each?', ON, OFF, 'Real goods are made at the place of work; a conference is held away from it.'],
  ['One kind of training may spoil real output while people learn. Another needs a separate place and trainer. What kind of training is each?', ON, OFF, 'Learners at real machines may make mistakes that cost output.'],
  ['One kind of training lets a learner practise without harm to real work. Another teaches in the actual surroundings of the job. What kind of training is each?', OFF, ON, 'Away from the work, mistakes cost nothing; on the job, everything is real.'],
  ['{q} acts out a complaint in a training room. {p} learns a trade as an apprentice in the workshop of {co}. What kind of training is each?', OFF, ON, 'Role play is away from work; an apprentice learns while working.'],
  ['A superior coaches {q} during the shift. A college runs an evening course for the staff of {co}. What kind of training is each?', ON, OFF, 'Coaching is part of daily work; the course is held elsewhere.'],
  ['{co} sends its officers to a sensitivity training camp in the hills. It rotates its clerks among three desks. What kind of training is each?', OFF, ON, 'The camp is away from work; rotation takes place in real jobs.'],
  ['{p} learns billing by working at the till of {co} beside a senior. {q} learns it in a week-long class at an institute. What kind of training is each?', ON, OFF, 'The till is the real place of work; the institute is away from it.'],
  ['Officers of {co} hold a training discussion at a resort. New cooks learn in the running kitchen under the head cook. What kind of training is each?', OFF, ON, 'The resort is away from the work; the running kitchen is the work itself.'],
];

// ---------------------------------------------------------------- c4: leadership styles and views

const AUTOCRATIC = 'Autocratic';
const DEMOCRATIC = 'Democratic (participative)';
const FREE = 'Free-rein';
const SERVANT = 'Servant leadership';

export const STYLES: Ideas = {
  [AUTOCRATIC]: 'the leader decides alone and expects obedience',
  [DEMOCRATIC]: 'the leader decides after consulting the group',
  [FREE]: 'the leader leaves decisions to the group and hardly steps in',
  [SERVANT]: 'the leader puts the growth and needs of others first',
};

export const STYLE_SCENES: Scene[] = [
  scene('{p} gives orders at {co}, explains nothing and warns that anyone who questions them will be punished.', AUTOCRATIC, FREE, 'Orders, fear and one-sided decisions mark this style.'),
  scene('All decisions in the unit of {co} are taken by {p} alone. The team only hears them and obeys.', AUTOCRATIC, DEMOCRATIC, 'Power is kept in the hands of the leader.'),
  scene('{p} never asks the workers of {co} for a view and never passes on any authority.', AUTOCRATIC, FREE, 'The leader keeps all authority and does not consult.'),
  scene('Before fixing the shift plan of {co}, {p} asks the team for ideas, and the plan follows the view of most members.', DEMOCRATIC, FREE, 'The team takes part in the decision along with the leader.'),
  scene('{p} shares facts with the staff of {co}, listens to their suggestions and then decides with them.', DEMOCRATIC, SERVANT, 'Decisions are made after consultation.'),
  scene('{p} calls the group together at {co}, hears complaints and opinions, and settles targets jointly.', DEMOCRATIC, AUTOCRATIC, 'Targets are settled jointly.'),
  scene('{p} gives research staff at {co} the material they ask for and leaves all goals and methods to them.', FREE, DEMOCRATIC, 'The group decides for itself; the leader only supplies what is needed.'),
  scene('The designers of {co} set their own aims and hours. {p}, their head, avoids using power and rarely steps in.', FREE, SERVANT, 'The leader leaves the group to itself.'),
  scene('{p} says: “I am here first to serve my people. When they grow, {co} grows.” Power matters little to {p}.', SERVANT, DEMOCRATIC, 'Serving comes first and leading follows from it.'),
  scene('{p} spends most of the day at {co} removing hurdles for the team, helping each member to grow and putting their needs first.', SERVANT, FREE, 'The needs and growth of others come first.'),
  scene('{p} tells the writers of {co}: “Choose your own topics and methods. Come to me only if you want something.”', FREE, DEMOCRATIC, 'Decisions are left to the group, and the leader stays in the background.'),
  scene('Each week {p} asks every member of the team at {co}, “How can I help you to grow?” and puts that ahead of personal rank.', SERVANT, DEMOCRATIC, 'The leader sees helping others as the first duty.'),
];

const TRAIT = 'Trait view';
const BEHAVIOUR = 'Behavioural view';
const CONTINGENCY = 'Contingency (situational) view';
const CONTINUUM = 'Leadership continuum';

export const VIEWS: Ideas = {
  [TRAIT]: 'leaders do well because of their personal qualities',
  [BEHAVIOUR]: 'leaders do well because of what they do and how they act',
  [CONTINGENCY]: 'the best style depends on the leader, the followers and the situation',
  [CONTINUUM]: 'styles run along a line from boss-centred to subordinate-centred',
  [SERVANT]: 'a leader is there first of all to serve others',
};

export const VIEW_SCENES: Scene[] = [
  scene('{p} believes that {co} should simply look for people born with energy, courage and intelligence to lead.', TRAIT, BEHAVIOUR, 'The stress is on personal qualities.'),
  scene('A speaker at {co} says that leaders succeed because of who they are: confident, bright and full of drive.', TRAIT, CONTINGENCY, 'Success is explained by qualities of the person.'),
  scene('A study at {co} ignores the personality of its heads and records only how much they act for output and for people.', BEHAVIOUR, TRAIT, 'What leaders do is being studied, not who they are.'),
  scene('{p} says: “Do not ask what a leader is. Watch what a leader does with the team each day.”', BEHAVIOUR, CONTINUUM, 'The stress is on the actions of the leader.'),
  scene('{p} is strict with raw recruits in an emergency and easy with experts on a calm day, and says that no single style is best.', CONTINGENCY, TRAIT, 'The style is fitted to the followers and the situation.', CONTINUUM),
  scene('A trainer tells {co} that the right style depends on the task, the team and the power of the leader’s post.', CONTINGENCY, BEHAVIOUR, 'The answer changes with the situation.', CONTINUUM),
  scene('{p} draws a line. At one end the boss announces decisions; at the other the team decides within limits. Many styles lie between.', CONTINUUM, CONTINGENCY, 'The range of styles from one end to the other is the key idea.'),
  scene('A chart at {co} shows the area of freedom of subordinates growing step by step as the boss uses less authority.', CONTINUUM, BEHAVIOUR, 'Styles are placed along a scale of authority and freedom.'),
  scene('A guest tells the heads of {co}: “Begin with the wish to serve. The wish to lead should come only after it.”', SERVANT, TRAIT, 'Serving comes before leading in this view.'),
  scene('{p} picks heads for {co} by looking only for self-confidence, honesty and drive.', TRAIT, BEHAVIOUR, 'Personal qualities are taken as the source of success.'),
  scene('To produce good leaders, {co} studies how successful heads set tasks, listen and praise, and has others copy those acts.', BEHAVIOUR, TRAIT, 'The stress is on what leaders do.'),
  scene('{p} gave close orders to a new team at {co} and loosened them as the team grew skilled, saying that each stage needs its own style.', CONTINGENCY, BEHAVIOUR, 'The style is changed to fit the followers.', CONTINUUM),
  scene('Speakers at {co} agree that a leader should seek no personal power and should exist to help others grow.', SERVANT, TRAIT, 'Service to others is the heart of this view.'),
];

export const LEADER_CASES: Case[] = [
  kase('A fire breaks out in the store of {co}, and the workers are new and frightened. Which style is most suitable for {p} at that moment?', 'Autocratic', [
    ['Democratic', 'Called for a discussion.', 'There is no time to consult when lives are at risk.'],
    ['Free-rein', 'Left it to the group.', 'New and frightened workers need clear orders.'],
    ['No leadership at all', 'Left out the leader.', 'An emergency needs someone in charge.'],
  ], 'When speed matters and followers lack experience, quick orders from one person work best.'),
  kase('{p} leads twelve senior scientists at {co} who know their work better than {p} does and love to work on their own. Which style is most suitable?', 'Free-rein', [
    ['Autocratic', 'Chose close command.', 'Skilled and self-driven people resent orders on matters they know better.'],
    ['Rule by threats of penalty', 'Chose fear.', 'Fear would drive out ideas and people.'],
    ['Close supervision of each step', 'Chose tight control.', 'The team knows the steps better than the leader.'],
  ], 'Able and willing people can be left to set their own methods.'),
  kase('In a unit of {co}, output is good while {p} is in the room and falls when {p} leaves. The staff fear {p} and offer no ideas. Which style has {p} most likely used?', 'Autocratic', [
    ['Democratic', 'Missed the fear and silence.', 'Staff who share in decisions offer ideas and keep working.'],
    ['Free-rein', 'Missed the close watch.', 'A free-rein leader hardly watches at all.'],
    ['Servant leadership', 'Missed the fear.', 'A servant leader builds trust and growth.'],
  ], 'Command and fear bring work only under watch, and they kill initiative.'),
  kase('{p} says: “I lead, but nobody at {co} follows me.” What is wrong with the claim?', 'Without followers there is no leadership', [
    ['A leader needs a formal post, not followers', 'Mixed up leader and manager.', 'A person may lead without any official post.'],
    ['Leadership works only in large firms', 'Tied leadership to size.', 'A group of any size can have a leader.'],
    ['Leadership needs only a good salary', 'Tied leadership to pay.', 'Pay does not create influence.'],
  ], 'Leadership is influence over people who follow willingly.'),
  kase('{p}, a union member with no official post at {co}, is trusted by all and can calm any dispute. What is {p}?', 'A leader but not a manager', [
    ['A manager but not a leader', 'Reversed the two.', 'There is no official post, but there is influence.'],
    ['Both a manager and a leader', 'Added an official post.', 'The scene says that no post is held.'],
    ['Neither a manager nor a leader', 'Missed the influence.', 'People follow this person willingly.'],
  ], 'A leader draws power from followers; a manager draws it from the post.'),
  kase('{p} would like to consult the team at {co}, but the team dislikes taking responsibility. In the continuum model, which kind of force is holding {p} back?', 'A force in the subordinates', [
    ['A force in the manager', 'Looked at the values of the leader.', 'The leader is willing to consult.'],
    ['A force in the situation', 'Looked at the task or the time.', 'Nothing is said about the problem or time pressure.'],
    ['A force in the competitors', 'Added a force outside the model.', 'The model names the manager, the subordinates and the situation.'],
  ], 'Unwillingness of the team to take responsibility lies in the subordinates.'),
  kase('{p} believes in sharing decisions and trusts the team at {co}, but the order must leave in one hour. Which force pushes {p} to decide alone?', 'A force in the situation', [
    ['A force in the manager', 'Looked at beliefs.', 'The belief of the leader points towards sharing.'],
    ['A force in the subordinates', 'Looked at the team.', 'The team is trusted.'],
    ['A force in the government', 'Added a force outside the model.', 'Time pressure is the reason given.'],
  ], 'Time pressure is one of the forces in the situation.'),
  kase('A decision at {co} is made by the group, and members accept it warmly, but it took three weeks. Which style shows this merit and this weakness?', 'Democratic', [
    ['Autocratic', 'Chose the quick style.', 'One person deciding alone would be fast but less accepted.'],
    ['Exploitative', 'Chose a harsh style.', 'A harsh leader would not let the group decide.'],
    ['Produce or perish', 'Chose a task-only style.', 'That style pays little attention to people.'],
  ], 'Consultation wins acceptance and commitment but uses time.'),
];

// ---------------------------------------------------------------- c5: Managerial Grid and Likert

const G11 = 'Impoverished (1,1)';
const G19 = 'Country club (1,9)';
const G91 = 'Produce or perish (9,1)';
const G99 = 'Team (9,9)';
const G55 = 'Middle of the road (5,5)';

export const GRID: Ideas = {
  [G11]: 'low concern for both production and people',
  [G19]: 'low concern for production and high concern for people',
  [G91]: 'high concern for production and low concern for people',
  [G99]: 'high concern for both production and people',
  [G55]: 'medium concern for both production and people',
};

export const GRID_SCENES: Scene[] = [
  scene('{p} at {co} shows no interest in output or in the staff, and does just enough to keep the job.', G11, G55, 'Concern is low on both sides.'),
  scene('{p} hands over the work at {co} and vanishes. Neither targets nor workers matter to {p}.', G11, G19, 'Both concerns are missing.'),
  scene('{p} makes sure that everyone at {co} is happy and comfortable, but does not mind if targets are missed.', G19, G99, 'People come first and output is ignored.'),
  scene('The unit of {p} at {co} is friendly and relaxed, and hardly any work gets done.', G19, G11, 'There is high concern for people and low concern for production.'),
  scene('{p} drives the staff of {co} to hit targets through fear and brushes aside their personal needs.', G91, G99, 'Output is everything and people are ignored.'),
  scene('{p} tells the workers of {co}: “I want 500 units. Your problems are not my concern.”', G91, G55, 'There is high concern for production and low concern for people.'),
  scene('{p} wins high output at {co} from a committed team whose members trust and support one another.', G99, G19, 'Both concerns are high.'),
  scene('{p} sets tough goals at {co} and cares just as deeply for the growth and self-respect of the staff.', G99, G91, 'Production and people both get full attention.'),
  scene('{p} aims for fair output at {co} without upsetting people, and settles for a balance in which neither side gets full attention.', G55, G99, 'Both concerns are at a middle level.'),
  scene('{p} at {co} is content with average results and average morale, giving a little to each.', G55, G11, 'It is a compromise at the middle of both scales.'),
];

const SYS1 = 'System 1: exploitative autocratic';
const SYS2 = 'System 2: benevolent autocratic';
const SYS3 = 'System 3: consultative';
const SYS4 = 'System 4: democratic';

export const LIKERT: Ideas = {
  [SYS1]: 'the manager decides alone and rules by threats',
  [SYS2]: 'the manager decides but acts like a kind parent, with rewards and some freedom',
  [SYS3]: 'the manager discusses first, takes the major decisions and leaves routine ones to the staff',
  [SYS4]: 'the staff set goals and decide, with a supportive manager',
};

export const LIKERT_SCENES: Scene[] = [
  scene('At {co}, orders only come down. The staff have no say at all, and threats keep them working.', SYS1, SYS2, 'There is no say for the staff, and fear is the tool.'),
  scene('{p} fixes every method at {co}, distrusts the staff and punishes mistakes. No one dares to speak.', SYS1, SYS3, 'Total command joined with punishment marks this system.'),
  scene('{p} decides everything important at {co} like a caring parent, rewards the loyal and allows a little freedom within limits.', SYS2, SYS1, 'The manager is still an autocrat, but a kindly one.'),
  scene('{p} treats obedient staff of {co} kindly and gives them gifts, but is harsh with those who fall short. {p} alone sets the targets.', SYS2, SYS4, 'It is a parent-like approach with rewards and penalties.'),
  scene('{p} talks over goals with the staff of {co} and then takes the major decisions, leaving routine ones to them.', SYS3, SYS4, 'The staff are consulted, but the manager keeps the major decisions.'),
  scene('At {co}, there is two-way talk about work. The head still settles the big questions; the staff settle daily ones.', SYS3, SYS2, 'Discussion comes first, and major decisions stay with the head.'),
  scene('At {co}, the teams set their own goals, take the decisions about their work and judge their own progress. {p} supports them as a friend.', SYS4, SYS3, 'The staff themselves set goals and decide.'),
  scene('Communication at {co} is fully open, groups control their own work, and work decisions rest with the staff.', SYS4, SYS3, 'Full participation of the staff marks this system.'),
  scene('Workers at {co} get detailed orders and strict watch. A slip means a fine, and nobody is asked for an opinion.', SYS1, SYS2, 'Orders and penalties leave the staff no say.'),
  scene('{p} calls the staff of {co} “my children”, gives bonuses to the obedient and alone makes every decision of weight.', SYS2, SYS3, 'The manner is kind, but the decisions are not shared.'),
  scene('{p} hears what the staff of {co} think, then sets the main goals and lets them settle small matters.', SYS3, SYS4, 'The staff are heard, and the major decisions stay with the manager.'),
  scene('Work groups at {co} choose their own goals and decide how to reach them. {p} helps when asked and trusts them fully.', SYS4, SYS3, 'Goals and decisions rest with the staff.'),
];

// ---------------------------------------------------------------- c6: needs

const PHYS = 'Physiological needs';
const SAFETY = 'Safety needs';
const SOCIAL = 'Social needs';
const ESTEEM = 'Esteem needs';
const SELF = 'Self-actualisation needs';

export const MASLOW: Ideas = {
  [PHYS]: 'food, water, shelter and rest',
  [SAFETY]: 'protection from danger and loss of livelihood',
  [SOCIAL]: 'friendship, love and belonging to a group',
  [ESTEEM]: 'respect, status and recognition',
  [SELF]: 'becoming all that one is able to be',
};

export const MASLOW_SCENES: Scene[] = [
  scene('{q} takes a job at {co} only to be able to buy food and pay for a room.', PHYS, SAFETY, 'Food and shelter are basic needs of the body.'),
  scene('Workers at {co} ask for drinking water and a short rest during the night shift.', PHYS, SOCIAL, 'Water and rest are needs of the body.'),
  scene('{q} prefers {co} because the job is permanent and comes with accident insurance.', SAFETY, PHYS, 'A secure job and insurance protect against loss.'),
  scene('The staff of {co} want guards on the machines and a pension for old age.', SAFETY, ESTEEM, 'Protection from injury and future want is being sought.'),
  scene('{q} is well paid at {co} but eats alone every day and longs to be part of the group.', SOCIAL, ESTEEM, 'The wish is to belong and have friends.'),
  scene('{q} turns down better pay elsewhere because close friends work at {co}.', SOCIAL, SAFETY, 'Friendship keeps this person in the job.'),
  scene('{q} works hard at {co} to win the “Best Engineer” title and the respect of colleagues.', ESTEEM, SELF, 'Recognition and respect are the goal.'),
  scene('{q} asks for a better designation and a name plate at {co}. More pay is not the point.', ESTEEM, SOCIAL, 'Status is being sought.'),
  scene('{q} has money, friends and fame, but takes up a hard problem at {co} just to reach the limit of what {q} can do.', SELF, ESTEEM, 'The drive is to use one’s full ability.'),
  scene('{q} asks {co} for creative work, only to become the best designer that {q} is able to be.', SELF, SOCIAL, 'The aim is to realise one’s full potential.'),
  scene('{q} needs this week’s wages from {co} to buy rice and pay for a bed.', PHYS, SAFETY, 'Food and a place to sleep are needs of the body.'),
  scene('{q} stays at {co} because the firm has never dismissed anyone in a bad year.', SAFETY, SOCIAL, 'A steady living is being protected.'),
  scene('A newcomer at {co} wants most of all to be accepted by the team and asked to join its lunch table.', SOCIAL, ESTEEM, 'The wish is to belong.'),
  scene('What {q} wants most from {co} is praise before the whole office for a job well done.', ESTEEM, SOCIAL, 'Recognition is being sought.'),
  scene('{q}, already secure and honoured at {co}, takes up research only to find out how much {q} can still become.', SELF, ESTEEM, 'The aim is to use one’s full potential.'),
];

const HY = 'hygiene factor';
const MO = 'motivator';
export const HERZBERG_ROWS: Contrast[] = [
  ['{co} repairs its noisy fans. It also gives {q} public recognition for a good design. In the two-factor theory, what is each?', HY, MO, 'Working conditions only prevent dissatisfaction; recognition motivates.'],
  ['{co} gives {q} more challenging work. It also makes its leave policy fairer. In the two-factor theory, what is each?', MO, HY, 'The work itself motivates; company policy is a hygiene factor.'],
  ['{co} raises the basic salary to the market level. It also gives {q} full responsibility for a project. In the two-factor theory, what is each?', HY, MO, 'Salary is classed as a hygiene factor; responsibility motivates.'],
  ['{q} feels the joy of finishing a hard task. {q} is also glad that the supervisor at {co} is no longer rude. In the two-factor theory, what is each?', MO, HY, 'Achievement motivates; quality of supervision is a hygiene factor.'],
  ['{co} makes jobs more secure. It also opens a path for the growth of its officers. In the two-factor theory, what is each?', HY, MO, 'Job security prevents dissatisfaction; growth motivates.'],
  ['One factor, when poor, makes people unhappy, but when good, only removes unhappiness. Another gives real satisfaction. In the two-factor theory, what is each?', HY, MO, 'Hygiene factors prevent dissatisfaction; motivators create satisfaction.'],
  ['One factor belongs to the content of the job. Another belongs to its surroundings. In the two-factor theory, what is each?', MO, HY, 'Motivators lie in the work itself; hygiene factors lie around it.'],
  ['{q} earns advancement to a higher grade at {co}. {q} also gets on better with co-workers. In the two-factor theory, what is each?', MO, HY, 'Advancement motivates; relations with others are a hygiene factor.'],
  ['{co} rewrites its unfair rules. It also lets {q} take charge of a whole job. In the two-factor theory, what is each?', HY, MO, 'Company policy is a hygiene factor; responsibility motivates.'],
  ['{q} is promoted at {co}. The old washrooms of {co} are also repaired. In the two-factor theory, what is each?', MO, HY, 'Advancement motivates; working conditions are a hygiene factor.'],
];

const NACH = 'Need for achievement';
const NPOW = 'Need for power';
const NAFF = 'Need for affiliation';
const NSEC = 'Need for security';

export const MCCLELLAND: Ideas = {
  [NACH]: 'the drive to do a hard task well and see how one has done',
  [NPOW]: 'the drive to influence and direct others',
  [NAFF]: 'the drive for warm and friendly relations',
  [NSEC]: 'the wish to be safe from loss, which belongs to another theory',
};

export const MCCLELLAND_SCENES: Scene[] = [
  scene('{q} picks tasks at {co} that are hard but possible and wants quick feedback on the result.', NACH, NPOW, 'Moderate risk and feedback mark this need.'),
  scene('{q} at {co} is thrilled by beating last month’s own record, more than by the bonus for it.', NACH, NAFF, 'Doing better for its own sake is the drive.'),
  scene('{q} likes to solve problems alone at {co} and takes personal responsibility for the outcome.', NACH, NSEC, 'Personal responsibility for a result marks this need.'),
  scene('{q} enjoys being in charge at {co} and loves to sway the opinions of others in meetings.', NPOW, NACH, 'Influence over others is the drive.'),
  scene('{q} seeks a post at {co} in which many people will act on {q}’s orders.', NPOW, NSEC, 'The wish is to direct others.'),
  scene('{q} avoids any quarrel at {co} and works best where everyone is warm and friendly.', NAFF, NSEC, 'Friendly relations are the drive.'),
  scene('{q} gives up a chance to lead at {co}, because giving orders might spoil good friendships.', NAFF, NPOW, 'Close ties matter more than control.'),
  scene('{q} wants nothing from {co} but a permanent job and a pension.', NSEC, NAFF, 'Safety is a level in Maslow’s scheme, not one of the three acquired needs.'),
  scene('{q} keeps a private chart at {co} to see whether each week’s work was better than the last.', NACH, NPOW, 'The wish is to do better and to see how one has done.'),
  scene('{q} is happiest at {co} when leading a group and winning others over to a plan.', NPOW, NAFF, 'Influence over others gives the pleasure.'),
  scene('What {q} enjoys most at {co} is being liked and working in a close team.', NAFF, NPOW, 'Warm relations give the pleasure.'),
  scene('{q} refuses every new role at {co} for fear of losing a safe post.', NSEC, NACH, 'The wish is to avoid loss, which is not one of the three acquired needs.'),
];

export const NEED_CLAIMS: Claim[] = [
  claim('In Maslow’s theory, a satisfied need no longer motivates.', 'In Maslow’s theory, only a satisfied need motivates.', 'Reversed the rule.', 'Once a need is met, the next level begins to drive behaviour.'),
  claim('Maslow placed physiological needs at the base.', 'Maslow placed esteem needs at the base.', 'Mixed up the order of levels.', 'The needs of the body come first.'),
  claim('In the two-factor theory, better hygiene factors remove dissatisfaction.', 'In the two-factor theory, better hygiene factors create high motivation.', 'Gave hygiene factors the work of motivators.', 'Hygiene factors prevent unhappiness; motivators bring satisfaction.'),
  claim('In Herzberg’s view, the opposite of satisfaction is no satisfaction.', 'In Herzberg’s view, the opposite of satisfaction is dissatisfaction.', 'Used one scale where there are two.', 'Satisfaction and dissatisfaction come from different factors, so they lie on two scales.'),
  claim('ERG theory groups needs as existence, relatedness and growth.', 'ERG theory groups needs as earnings, rewards and grades.', 'Guessed the letters.', 'Alderfer grouped needs into existence, relatedness and growth.'),
  claim('ERG theory lets several needs work at the same time.', 'ERG theory says that needs work only one at a time.', 'Gave it the strict order of Maslow.', 'In this theory a person may pursue more than one group of needs together.'),
  claim('In ERG theory, a person blocked at a higher need may turn back to a lower one.', 'In ERG theory, a person never returns to a lower need.', 'Missed the idea of frustration and return.', 'Someone denied growth may look for closer ties or better pay.'),
  claim('McClelland dealt with the needs for achievement, power and affiliation.', 'McClelland dealt with the needs for food, safety and respect.', 'Gave Maslow’s needs to another thinker.', 'Those three acquired needs are the core of the theory.'),
  claim('Herzberg treated salary as a hygiene factor.', 'Herzberg treated salary as the main motivator.', 'Took pay for a motivator.', 'In the theory, low pay causes unhappiness but high pay alone does not bring lasting satisfaction.'),
];

// ---------------------------------------------------------------- c7: Theory X and Y, and process theories

const X = 'Theory X';
const Y = 'Theory Y';
export const XY_ROWS: Contrast[] = [
  ['One manager believes that people dislike work. Another believes that work is as natural as play. Which theory does each hold?', X, Y, 'Dislike of work is the starting point of Theory X.'],
  ['One manager lets people control their own work. Another watches every step. Which theory does each hold?', Y, X, 'Trust in self-control goes with Theory Y; close watch goes with Theory X.'],
  ['One manager says, “People must be pushed and threatened.” Another says, “People will push themselves for a goal they accept.” Which theory does each hold?', X, Y, 'Force goes with Theory X; self-direction goes with Theory Y.'],
  ['One manager says that ordinary people seek responsibility. Another says that they avoid it. Which theory does each hold?', Y, X, 'Theory Y sees people as ready for responsibility.'],
  ['One manager thinks that only a few people are creative. Another thinks that creativity is widespread. Which theory does each hold?', X, Y, 'Theory Y sees talent for new ideas in many people.'],
  ['{p} at {co} delegates widely and trusts the staff. {q} fixes strict rules and penalties. Which theory does each seem to hold?', Y, X, 'Delegation shows trust; strict penalties show doubt about people.'],
  ['{p} at {co} says that workers care only for safety and pay. {q} says that they also want to grow. Which theory does each seem to hold?', X, Y, 'Theory X sees only lower needs; Theory Y sees higher ones as well.'],
  ['One manager blames low output on poor use of people’s ability. Another blames it on natural laziness. Which theory does each hold?', Y, X, 'Theory Y puts the duty on management to bring out ability.'],
  ['One manager says, “Left alone, staff will do nothing.” Another says, “Given a worthy aim, staff will guide themselves.” Which theory does each hold?', X, Y, 'Doubt about people goes with Theory X; trust in self-direction goes with Theory Y.'],
  ['One manager offers the staff a share in decisions. Another relies on fines and close checks. Which theory does each seem to hold?', Y, X, 'Sharing decisions shows trust; fines and close checks show doubt.'],
];

const T_MASLOW = 'Maslow’s hierarchy of needs';
const T_HERZ = 'Herzberg’s two-factor theory';
const T_XY = 'McGregor’s Theory X and Theory Y';
const T_EQUITY = 'Adams’s equity theory';
const T_VROOM = 'Vroom’s expectancy theory';
const T_MCC = 'McClelland’s theory of acquired needs';

export const THEORIES: Ideas = {
  [T_MASLOW]: 'needs are met level by level from the body upward',
  [T_HERZ]: 'some factors only prevent unhappiness and others motivate',
  [T_XY]: 'managers act on two opposite sets of beliefs about people',
  [T_EQUITY]: 'people compare their own ratio of reward to effort with that of others',
  [T_VROOM]: 'effort depends on the value of the reward and the belief that effort will bring it',
  [T_MCC]: 'people are driven by achievement, power or affiliation',
};

export const THEORY_SCENES: Scene[] = [
  scene('{q} is upset at {co}, not because pay is low, but because a colleague gets the same pay for half the work.', T_EQUITY, T_VROOM, 'The reward and effort of one person are compared with those of another.'),
  scene('{q} cuts down effort at {co} after learning that others with less skill are rewarded just as well.', T_EQUITY, T_HERZ, 'A feeling of unfairness comes from comparison.'),
  scene('{q} does not try for the bonus at {co}, being sure that no amount of effort will reach the target.', T_VROOM, T_EQUITY, 'The link between effort and performance is missing.'),
  scene('The prize at {co} is a gym pass. {q} hates gyms and makes no extra effort.', T_VROOM, T_MASLOW, 'The reward has no value for this person, so there is no pull.'),
  scene('{q} believes that good work at {co} will not lead to the promised reward, and so does only the minimum.', T_VROOM, T_XY, 'The link between performance and reward is doubted.'),
  scene('{p} finds that better canteens and fans stopped complaints at {co} but did not raise effort. Challenging work did.', T_HERZ, T_MASLOW, 'One set of factors removed unhappiness; another gave drive.'),
  scene('{p} explains why workers of {co} who are hungry will not be moved by a grand title.', T_MASLOW, T_HERZ, 'Lower needs must be met before higher ones motivate.'),
  scene('{p} finds that once jobs at {co} became secure, the staff began to care about friendship, and later about status.', T_MASLOW, T_MCC, 'Needs rise level by level.'),
  scene('A trainer asks the heads of {co}: “Do you think that people are lazy, or that they enjoy responsibility?”', T_XY, T_MCC, 'Two opposite beliefs about people are being contrasted.'),
  scene('{p} at {co} gives tough goals to those who love a challenge, teams to those who love company and posts of command to those who love influence.', T_MCC, T_MASLOW, 'People are matched with achievement, affiliation and power.'),
  scene('Bigger rest rooms ended the grumbling at {co}, yet drive rose only when staff were given whole projects to run.', T_HERZ, T_VROOM, 'One change removed unhappiness; the other motivated.'),
  scene('{p} says of two heads at {co}: “One sees shirkers everywhere; the other sees willing people.”', T_XY, T_HERZ, 'Two opposite beliefs about people are described.'),
  scene('{p} notes that {q} at {co} lives for influence over others, while a colleague lives for close friendships.', T_MCC, T_MASLOW, 'People differ in the need that drives them: power for one, affiliation for the other.'),
];
