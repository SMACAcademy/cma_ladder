/**
 * M05 banks: communication as a tool of managers, its direction and channels, barriers and remedies,
 * the nature and principles of coordination, and the conditions and modes of collaboration.
 */
import { claim, kase, scene, type Case, type Claim, type Contrast, type Ideas, type Scene } from './M01.shared';

// ---------------------------------------------------------------- c1: communication in management

const ENCODING = 'Encoding';
const MEDIUM = 'Medium';
const DECODING = 'Decoding';
const FEEDBACK = 'Feedback';
const NOISE = 'Noise';

export const ELEMENTS: Ideas = {
  [ENCODING]: 'the sender puts an idea into words or signs',
  [MEDIUM]: 'the carrier through which the message travels',
  [DECODING]: 'the receiver works out what the message means',
  [FEEDBACK]: 'the reply that shows whether the message was understood',
  [NOISE]: 'a disturbance that makes the message less clear',
};

export const ELEMENT_SCENES: Scene[] = [
  scene('{p} has an idea for {co} and searches for simple words that the drivers will follow.', ENCODING, MEDIUM, 'An idea is being turned into words.'),
  scene('{p} turns a new safety idea for {co} into a simple sketch and a few short words.', ENCODING, DECODING, 'The idea is being given a form in signs and words.', MEDIUM),
  scene('To send the same news to its staff, {co} may choose a notice, a phone call or a meeting.', MEDIUM, ENCODING, 'The choice is about the carrier of the message.'),
  scene('{p} sends the stock report of {co} by email, because the reader sits in another town.', MEDIUM, FEEDBACK, 'Email is the carrier of the message.'),
  scene('{q} reads the note from {p} at {co} and works out what is wanted, using past experience.', DECODING, FEEDBACK, 'The receiver is interpreting the message.'),
  scene('A new clerk at {co} reads “close the books” and tries to work out what the words mean.', DECODING, ENCODING, 'A meaning is being drawn from the message by the receiver.'),
  scene('After hearing the plan, {q} repeats it to {p} at {co}, and {p} sees that it was understood.', FEEDBACK, DECODING, 'The reply shows the sender that the message was understood.'),
  scene('{p} asks the workers of {co} to say in their own words what they will do next, to check that they followed the order.', FEEDBACK, MEDIUM, 'The sender is checking understanding through a reply.'),
  scene('The line crackles so badly that {q} hears only half of what {p} says about the order of {co}.', NOISE, MEDIUM, 'A disturbance is spoiling the message.'),
  scene('Machines roar while {p} briefs the workers of {co}, and many miss the main point.', NOISE, DECODING, 'The roar disturbs the flow of the message.'),
];

const PLAN = 'Planning';
const ORGANISE = 'Organising';
const STAFF = 'Staffing';
const LEAD = 'Leading';
const CONTROL = 'Controlling';

export const SERVES: Ideas = {
  [PLAN]: 'the message tells of goals and the way to reach them',
  [ORGANISE]: 'the message tells who does what and who reports to whom',
  [STAFF]: 'the message helps to find, choose or train people',
  [LEAD]: 'the message guides people and lifts their spirits',
  [CONTROL]: 'the message compares results with standards so that gaps can be closed',
};

export const SERVES_SCENES: Scene[] = [
  scene('{p} writes to the heads of {co}: “Our goal for next year is 200 new shops. Send me your proposals.”', PLAN, CONTROL, 'The message is about a goal and ways to reach it.'),
  scene('{p} calls a meeting at {co} to explain where the firm wants to be in three years and by which route.', PLAN, LEAD, 'Goals and the route are being shared.'),
  scene('A circular of {co} says that the stores section will now report to the purchase head.', ORGANISE, STAFF, 'The message changes a reporting line.'),
  scene('{p} sends a chart to all at {co} showing the duties and powers of each post.', ORGANISE, PLAN, 'The message explains duties and powers.'),
  scene('{p} writes a notice for {co} inviting applications for the post of cashier.', STAFF, ORGANISE, 'The message helps to find people.'),
  scene('{p} tells {q} about the course at {co} that new machine operators must attend.', STAFF, LEAD, 'The message is about training people.'),
  scene('{p} speaks to a tired team at {co}, thanks each member and lifts their spirits.', LEAD, STAFF, 'The message motivates people.'),
  scene('{p} listens to the worries of workers at {co} and wins their willing effort with an honest answer.', LEAD, CONTROL, 'The talk builds willingness to work.'),
  scene('A daily report tells {p} that {co} made 460 units against a target of 500, so that action can be taken.', CONTROL, PLAN, 'Actual results are compared with a target.'),
  scene('{q} informs {p} that costs at {co} have gone above the limit set, and asks what should be corrected.', CONTROL, ORGANISE, 'A deviation is being reported for correction.'),
];

// ---------------------------------------------------------------- c2: direction and channel

const DOWN = 'Downward';
const UP = 'Upward';
const ACROSS = 'Horizontal';
const GRAPE = 'Informal (grapevine)';

export const DIRECTIONS: Ideas = {
  [DOWN]: 'official news or orders pass from a superior to subordinates',
  [UP]: 'official reports or ideas pass from subordinates to a superior',
  [ACROSS]: 'official messages pass between people of the same level',
  [GRAPE]: 'news spreads through personal ties outside official lines',
};

export const DIRECTION_SCENES: Scene[] = [
  scene('The director of {co} sends new working rules to the managers, who pass them on to the workers.', DOWN, ACROSS, 'The rules travel from the top to the bottom.'),
  scene('{p}, a supervisor at {co}, explains the day’s tasks to the workers.', DOWN, UP, 'A superior is telling subordinates.'),
  scene('A foreman of {co} sends the works manager a report on the week’s breakdowns.', UP, DOWN, 'The report goes from a lower level to a higher one.'),
  scene('{co} keeps a suggestion box, and the notes from workers go to the chief executive.', UP, GRAPE, 'Ideas travel from the workers to the top through an official box.'),
  scene('The purchase head of {co} writes to the sales head, who holds the same rank, about delivery dates.', ACROSS, UP, 'Both are at the same level.'),
  scene('Two branch managers of {co}, equal in rank, exchange official notes on stock.', ACROSS, GRAPE, 'It is an official exchange between equals.'),
  scene('News of a merger spreads at {co} over lunch, from friend to friend, before any notice is issued.', GRAPE, ACROSS, 'The news follows friendship and not the chain of command.'),
  scene('{q} hears from a neighbour who works in another section of {co} that a transfer list may be coming.', GRAPE, ACROSS, 'The news comes through a personal tie.'),
  scene('The head office of {co} sends a policy note to its branch heads for their teams to follow.', DOWN, ACROSS, 'The note comes from a higher level to a lower one.'),
  scene('A clerk of {co} writes to the section head to propose a better way of filing bills.', UP, DOWN, 'A subordinate is writing to a superior.'),
  scene('The foremen of two shifts at {co} pass official notes to each other when the shift changes.', ACROSS, GRAPE, 'The two foremen are of the same level, and the notes are official.'),
  scene('On the bus home, a driver of {co} tells a packer what a cousin in the accounts office let slip.', GRAPE, UP, 'The news travels by personal ties and not by official lines.'),
];

const FORMAL = 'formal';
const INFORMAL = 'informal';
export const CHANNEL_ROWS: Contrast[] = [
  ['{co} issues a signed circular on leave. Two friends guess at the tea stall what it may mean. What kind of communication is each?', FORMAL, INFORMAL, 'A signed circular is official; tea-stall talk follows personal ties.'],
  ['A rumour about a bonus runs through {co}. The next day the personnel head posts a notice. What kind of communication is each?', INFORMAL, FORMAL, 'A rumour has no official source; the notice comes from a post in the structure.'],
  ['One kind is slow but leaves a clear record of who said what. Another is quick but can twist the facts. What kind of communication is each?', FORMAL, INFORMAL, 'Official lines are slower and can be traced; the grapevine is fast and may distort.'],
  ['One kind grows by itself from social ties. Another follows the lines on the organisation chart. What kind of communication is each?', INFORMAL, FORMAL, 'The chart gives the official lines.'],
  ['{p} sends the monthly sales report of {co} to the director. {p} also hears gossip in the lift. What kind of communication is each?', FORMAL, INFORMAL, 'The report is part of the job; gossip is not.'],
  ['In one case it is hard to say who started the message. In another the sender is named by rank. What kind of communication is each?', INFORMAL, FORMAL, 'The source of the grapevine is hard to trace; an official message carries the rank of the sender.'],
  ['A supervisor of {co} gives a written warning. Later, workers discuss it with cousins in another unit. What kind of communication is each?', FORMAL, INFORMAL, 'The warning is given by virtue of a post; the talk among cousins is personal.'],
  ['Members of a cricket group at {co} pass on news of a new branch. The board then announces the branch. What kind of communication is each?', INFORMAL, FORMAL, 'The group is a personal network; the board speaks officially.'],
];

export const CHANNEL_CASES: Case[] = [
  kase('Wrong rumours about job cuts are running through {co}. What should {p}, the manager, do first?', 'Give the facts openly through official channels', [
    ['Punish everyone who talks at lunch', 'Attacked the talk, not the lack of facts.', 'Fear drives rumours underground but does not end them.'],
    ['Wait quietly until the talk dies down', 'Left the gap in information open.', 'Rumours grow where facts are missing.'],
    ['Start a different rumour to distract people', 'Added more false news.', 'This destroys trust in the manager.'],
  ], 'Rumours fill a gap in information, so prompt and honest facts are the best answer.'),
  kase('A gas leak is found at {co}, and people must leave at once. Which medium should {p} use?', 'A siren and a loud announcement', [
    ['A detailed written report', 'Chose record over speed.', 'A report takes time to write and read.'],
    ['A notice in the monthly magazine', 'Chose a slow medium.', 'The news would reach people weeks late.'],
    ['A letter through each head of department', 'Followed the chain when seconds count.', 'Passing through many hands wastes time.'],
  ], 'The urgency of the message decides the medium: speed comes first here.'),
  kase('{p} must tell 300 workers of {co} the exact new rules on overtime, which may be checked later in a dispute. Which medium suits best?', 'A written circular', [
    ['A chat in the canteen', 'Chose an informal medium.', 'A chat reaches few people and leaves no record.'],
    ['A message passed from worker to worker', 'Relied on memory.', 'The rules may change a little at each step.'],
    ['A gesture at the gate', 'Chose signs for exact rules.', 'Signs cannot carry exact details.'],
  ], 'Exact rules that may be questioned later need a written record.'),
  kase('The purchase and production heads of {co} have equal rank. All their notes go up to the director and down again, and work is delayed. What would help most?', 'Direct horizontal communication', [
    ['More levels between them and the director', 'Made the route longer.', 'Extra levels would add delay.'],
    ['Only downward communication', 'Shut out contact between equals.', 'The two heads need to talk to each other.'],
    ['No communication between departments', 'Removed the link.', 'Their work depends on each other.'],
  ], 'Heads of equal rank can settle daily matters directly and keep the director informed.'),
  kase('{p} announces a plan at {co} and leaves without asking for questions. A week later each section has done something different. What was missing?', 'Feedback', [
    ['A sender', 'Missed the speaker.', 'The manager was the sender.'],
    ['A message', 'Missed the plan.', 'The plan was the message.'],
    ['A receiver', 'Missed the audience.', 'The sections received the message, but in different ways.'],
  ], 'Questions and replies would have shown at once that the plan was understood in different ways.'),
  kase('The workers of {co} have good ideas to cut waste, but orders only come down and nothing goes up. What should {p} set up?', 'A channel for upward communication', [
    ['A longer list of orders', 'Added to the downward flow.', 'Orders do not bring ideas from the workers.'],
    ['A stricter chain of command', 'Tightened the same flow.', 'A strict chain does not by itself carry ideas upward.'],
    ['A newsletter from the director', 'Added another downward channel.', 'A newsletter speaks to workers, not for them.'],
  ], 'Suggestion schemes and open meetings carry ideas from the workers to the top.'),
  kase('{p} says to the team at {co}, “I am always happy to be interrupted,” while frowning at the clock. The team stops coming. What went wrong?', 'The body language did not match the words', [
    ['The words were too technical', 'Looked at vocabulary.', 'The words were plain.'],
    ['Too much information was given', 'Looked at quantity.', 'One short sentence was spoken.'],
    ['The message was never sent', 'Missed both messages.', 'Two messages were sent, and they clashed.'],
  ], 'People often believe the face and gestures more than the words, so the two should agree.'),
  kase('A manager of {co} says, “I sent the order in English. If the workers did not understand it, that is their fault.” What is the best reply?', 'The sender must use a language the receiver knows', [
    ['The receiver must learn the language of the sender first', 'Put the burden on the receiver.', 'Good communication is planned around the receiver.'],
    ['An order is complete as soon as it is sent', 'Took sending for communicating.', 'Without understanding, communication has not taken place.'],
    ['Orders should never be given in words', 'Went too far.', 'Words are fine if they are understood.'],
  ], 'Communication is complete only when the receiver understands, so the sender must fit the message to the receiver.'),
];

// ---------------------------------------------------------------- c3: barriers and remedies

const FILTER = 'Filtering';
const SELECTIVE = 'Selective perception';
const SEMANTIC = 'Semantic barrier (words)';
const EMOTION = 'Emotions';
const OVERLOAD = 'Information overload';
const CUES = 'Mismatched non-verbal cues';
const HASTE = 'Time pressure';

export const BARRIERS: Ideas = {
  [FILTER]: 'the sender hides or colours facts to please or mislead the receiver',
  [SELECTIVE]: 'the receiver notices only what is of interest',
  [SEMANTIC]: 'the words or symbols are read in different ways',
  [EMOTION]: 'strong feelings colour what is said or heard',
  [OVERLOAD]: 'so much is sent that the important points are lost',
  [CUES]: 'face, tone or gesture says something different from the words',
  [HASTE]: 'a deadline leads to messages that are cut short or skip people',
};

export const BARRIER_SCENES: Scene[] = [
  scene('{q} tells {p}, the head of {co}, only the good news about the project and hides the delay.', FILTER, SELECTIVE, 'The sender holds back facts on purpose.'),
  scene('Knowing that the director of {co} hates bad news, {p} rewrites the loss as “a small adjustment”.', FILTER, SEMANTIC, 'The sender colours the message to please the receiver.'),
  scene('Out of a long talk on costs and leave at {co}, {q} takes in only the part on leave, the one thing {q} cares about.', SELECTIVE, FILTER, 'The receiver picks out what is of interest.'),
  scene('The sales head of {co} reads a full report and notices nothing but the lines about sales.', SELECTIVE, OVERLOAD, 'The receiver sees only what is of interest.'),
  scene('{p} asks for the file “soon”. {q} at {co} takes this to mean next week, while {p} meant within the hour.', SEMANTIC, HASTE, 'One word is given two meanings.'),
  scene('At {co}, {p} writes “dust the machine”. One worker wipes it and another sprinkles powder on it.', SEMANTIC, SELECTIVE, 'The same words are read in two ways.'),
  scene('{q} is so angry about a refused leave that a friendly remark from {p} at {co} sounds like an insult.', EMOTION, SEMANTIC, 'Anger colours the meaning.'),
  scene('Overjoyed by an award, {p} promises the staff of {co} things without thinking, and they misread the promises.', EMOTION, HASTE, 'Strong joy affects what is said.'),
  scene('{p} sends the clerks of {co} ninety emails a day, and they miss the one that matters.', OVERLOAD, SELECTIVE, 'The number of messages hides the important one.'),
  scene('A new officer at {co} gets a 600-page manual on the first day and cannot tell what is important.', OVERLOAD, SEMANTIC, 'Too much is given at once.'),
  scene('{p} says, “Well done, {q},” in a flat voice, without looking up from a phone. {q} leaves the office of {co} confused.', CUES, EMOTION, 'Tone and gesture do not agree with the words.', SEMANTIC),
  scene('“I am listening to you,” says {p} to a worker of {co}, turning away to open a file. The worker stops talking.', CUES, EMOTION, 'The body does not agree with the words.', SELECTIVE),
  scene('Rushing to meet a deadline at {co}, {p} gives half the instructions and skips two people who needed them.', HASTE, OVERLOAD, 'The hurry leads to a message that is cut short.', SEMANTIC),
  scene('With ten minutes left, {p} at {co} drops the usual channel and shouts a partial order.', HASTE, EMOTION, 'Lack of time shortens the message.'),
];

const R_PLAIN = 'Use simpler words';
const R_LESS = 'Send only what is needed';
const R_TRUST = 'Build trust';
const R_CALM = 'Wait until feelings cool';
const R_MATCH = 'Match gestures with words';
const R_LISTEN = 'Listen fully';

export const REMEDIES: Ideas = {
  [R_PLAIN]: 'cures messages that are misread because of their wording',
  [R_LESS]: 'cures an overload of information',
  [R_TRUST]: 'cures the fear that makes people hide facts',
  [R_CALM]: 'cures messages coloured by anger or joy',
  [R_MATCH]: 'cures a clash between body language and speech',
  [R_LISTEN]: 'cures the habit of hearing only a part of what is said',
};

export const REMEDY_SCENES: Scene[] = [
  scene('Drivers at {co} misread a notice full of legal terms.', R_PLAIN, R_LESS, 'The wording is the trouble.'),
  scene('Workers at {co} do not follow the technical terms that {p} uses in every talk.', R_PLAIN, R_LISTEN, 'The words are too hard for the receivers.'),
  scene('Clerks at {co} receive forty reports a day, and most of them are of no use in their work.', R_LESS, R_PLAIN, 'The flow of information must be cut down.'),
  scene('Every email at {co} is copied to all 200 employees, and nobody can find the ones that matter.', R_LESS, R_LISTEN, 'Messages should go only to those who need them.'),
  scene('Officers at {co} hide bad news because {p} has always punished the one who brings it.', R_TRUST, R_CALM, 'Fear of the reaction makes people filter facts.'),
  scene('Staff of {co} colour their reports, as they believe that {p} will use the truth against them.', R_TRUST, R_PLAIN, 'People will report honestly only if they trust the superior.'),
  scene('{p}, furious over a spoilt batch, is about to call the team of {co} to explain a new method.', R_CALM, R_MATCH, 'Anger would cloud the message.'),
  scene('{q} of {co} is in tears over a refused transfer, just as {p} is about to explain a complex new job.', R_CALM, R_PLAIN, 'The receiver cannot take in the message in this state.'),
  scene('{p} says “I am open to ideas” at {co} with folded arms and a scowl, and nobody speaks.', R_MATCH, R_LISTEN, 'The gestures send the opposite message.', R_CALM, R_TRUST),
  scene('{p} praises the staff of {co} in kind words but keeps looking at a phone, and they doubt the praise.', R_MATCH, R_PLAIN, 'The gestures weaken the words.', R_TRUST),
  scene('{p} cuts in after the first sentence of every worker of {co} and so misses the real complaint.', R_LISTEN, R_MATCH, 'The receiver is not hearing the whole message.'),
  scene('In meetings at {co}, {q} plans a reply while others speak and hears only half of what they say.', R_LISTEN, R_LESS, 'Full attention to the speaker is missing.'),
];

// ---------------------------------------------------------------- c4: nature of coordination

const CO = 'coordination';
const COOP = 'cooperation';
export const COOP_ROWS: Contrast[] = [
  ['Porters willingly help one another. A manager fixes the timing so that their loads arrive in the right order. What does each show?', COOP, CO, 'Willing help is cooperation; planned timing by a manager is coordination.'],
  ['One is a deliberate effort by management to join up work. Another is a voluntary wish to help. What is each?', CO, COOP, 'Coordination is planned by managers; cooperation comes from goodwill.'],
  ['Clerks at {co} offer to share a colleague’s load. {p} arranges the work of three sections to end on one date. What does each show?', COOP, CO, 'The offer is goodwill; the arrangement joins up group effort.'],
  ['{p} brings the dates of buying, making and selling at {co} into line. The packers cheerfully help the loaders. What does each show?', CO, COOP, 'Bringing dates into line is a task of management; cheerful help is voluntary.'],
  ['Seven friends agree to push a stuck van. Someone counts “one, two, three” so that all push together. What does each show?', COOP, CO, 'Willingness brings them together; the count puts their efforts in step.'],
  ['One depends on the attitude of people. Another depends on conscious arrangement by a manager. What is each?', COOP, CO, 'Attitude gives cooperation; arrangement gives coordination.'],
  ['One balances the amount, timing and quality of group effort. Another is the readiness of people to work together. What is each?', CO, COOP, 'Balancing efforts is coordination; readiness is cooperation.'],
  ['{p} draws up a timetable so that no two teams of {co} need the crane at once. A team lends its tools gladly to another. What does each show?', CO, COOP, 'The timetable joins up the teams; the loan of tools is goodwill.'],
];

export const COORDINATION_CLAIMS: Claim[] = [
  claim('Coordination runs through every function of management.', 'Coordination belongs only to the function of controlling.', 'Tied it to one function.', 'It is needed in planning, organising, staffing, leading and controlling, so it is called the essence of management.'),
  claim('Coordination is the result of conscious effort by managers.', 'Coordination arises by itself when people are busy.', 'Left it to chance.', 'Busy people may pull in different directions unless their work is joined up.'),
  claim('Coordination is needed for group effort.', 'Coordination is needed most when one person works alone.', 'Missed the group.', 'A person working alone has nobody else’s work to fit in with.'),
  claim('Coordination goes on all the time.', 'Coordination is done once, when a firm is set up.', 'Took it for a single event.', 'Work changes every day, so it must be joined up every day.'),
  claim('Unity of purpose lies at the heart of coordination.', 'Rivalry among departments lies at the heart of coordination.', 'Reversed the aim.', 'All efforts are to serve one common purpose.'),
  claim('Every manager is responsible for coordination.', 'Only the chief executive is responsible for coordination.', 'Left it to the top.', 'Each manager must join up the work of the people below and fit it with that of others.'),
  claim('Coordination needs more than goodwill among people.', 'Goodwill among people is enough to give coordination.', 'Took cooperation for coordination.', 'Willing people may still work at the wrong time or in the wrong amount.'),
  claim('Growing size and specialisation make coordination more necessary.', 'Growing size and specialisation make coordination unnecessary.', 'Missed the effect of division of work.', 'The more parts there are, the more they must be fitted together.'),
  claim('Coordination fits together the amount, timing and quality of work.', 'Coordination fixes only the pay scales of the workers.', 'Missed what is being joined.', 'Efforts must be right in amount, time and quality to serve one purpose.'),
  claim('Coordination joins up different departments as well as people in one department.', 'Coordination stops at the door of each department.', 'Took a department for the whole.', 'Departments depend on one another, so their work must be joined too.'),
];

// ---------------------------------------------------------------- c5: principles of coordination

const EARLY = 'Early stage';
const CONTINUITY = 'Continuity';
const DIRECT = 'Direct contact';
const RECIPROCAL = 'Reciprocal relations';
const COMMUNICATE = 'Effective communication';
const CLEAR = 'Clear objectives';

export const PRINCIPLES: Ideas = {
  [EARLY]: 'begin to coordinate while plans are still being made',
  [CONTINUITY]: 'keep coordinating as long as the organisation lives',
  [DIRECT]: 'managers should deal with their people face to face',
  [RECIPROCAL]: 'each decision affects others, so weigh its effect on them first',
  [COMMUNICATE]: 'information must flow well among all departments and levels',
  [CLEAR]: 'everyone should know the goals without any doubt',
};

export const PRINCIPLE_SCENES: Scene[] = [
  scene('While the plan for a new product is still on paper, {p} brings the buying, making and selling heads of {co} together.', EARLY, CONTINUITY, 'The joining up begins at the planning stage.', DIRECT),
  scene('{p} tells the heads of {co}: “Settle how your plans will fit together before they are final, not after work begins.”', EARLY, RECIPROCAL, 'The stress is on starting during planning.'),
  scene('{p} holds a short joint meeting at {co} every week, year after year, and not only when trouble comes.', CONTINUITY, EARLY, 'The effort never stops.'),
  scene('Although the launch went well, {p} goes on fitting together the work of the sections of {co}, as this task never ends.', CONTINUITY, CLEAR, 'It is treated as a lasting process.'),
  scene('{p} walks over and talks to the shift heads of {co} in person, and misunderstandings vanish.', DIRECT, RECIPROCAL, 'Personal, face-to-face contact is the key.', COMMUNICATE),
  scene('In place of long notes, {p} meets the subordinates at {co} face to face to settle small quarrels.', DIRECT, CONTINUITY, 'Meeting in person removes misunderstanding.', COMMUNICATE),
  scene('Before stopping a machine at {co}, {p} asks how this will affect packing, sales and transport.', RECIPROCAL, EARLY, 'The effect on others is weighed first.'),
  scene('The sales head of {co} checks with production before promising a date, since each one’s decision touches the other.', RECIPROCAL, CLEAR, 'Decisions of the two are linked.', COMMUNICATE),
  scene('At {co}, every section gets the same facts on time, upward, downward and across, and so the work fits together.', COMMUNICATE, DIRECT, 'Good flow of information is the key.'),
  scene('Two units of {co} made different parts for the same order, as news of a change never reached one of them. {p} repairs the flow of information.', COMMUNICATE, CLEAR, 'The cause was information that did not arrive.'),
  scene('Each section of {co} was chasing a different goal. {p} states one goal in plain words, and all begin to pull together.', CLEAR, CONTINUITY, 'Everyone now knows the same goal.', COMMUNICATE),
  scene('{p} makes sure that every worker of {co} can say what the firm is trying to achieve this year.', CLEAR, DIRECT, 'The goals are known to all without doubt.', COMMUNICATE),
];

export const COORDINATION_CASES: Case[] = [
  kase('The sales team of {co} promised 900 lamps for Friday. The factory can make only 500 by then, and was never asked. Which lack caused the problem?', 'Lack of coordination between sales and production', [
    ['Lack of effort by the sales team', 'Blamed a lack of zeal.', 'The team sold a great deal.'],
    ['Lack of skill in the factory', 'Blamed ability.', 'Nothing suggests that the workers lack skill.'],
    ['Lack of demand for lamps', 'Missed the order.', 'The order was larger than the output.'],
  ], 'Both units worked well alone, but their work was not fitted together.'),
  kase('All departments of {co} are willing to help, yet material arrives after the workers have gone home. What is present and what is missing?', 'Cooperation is present; coordination is missing', [
    ['Coordination is present; cooperation is missing', 'Swapped the two.', 'Willingness is cooperation; the bad timing shows a lack of coordination.'],
    ['Both are present', 'Missed the bad timing.', 'If both were present, the material would arrive when workers are there.'],
    ['Both are missing', 'Missed the willingness.', 'The departments are willing to help.'],
  ], 'Goodwill alone does not put work in the right order and at the right time.'),
  kase('{p} of {co} calls the heads together only after the machines are bought, and learns that they do not fit the building. Which principle was ignored?', 'Early stage', [
    ['Continuity', 'Looked at how long it went on.', 'The fault is a late start, not an early end.'],
    ['Clear objectives', 'Looked at the goal.', 'Nothing suggests that the goal was unclear.'],
    ['Direct contact', 'Looked at the way they met.', 'They did meet in person, but too late.'],
  ], 'The fit should have been checked while the plan was being made.'),
  kase('{p} shifts the lunch hour of one section of {co} without telling the next section, which then sits idle for an hour each day. Which principle was ignored?', 'Reciprocal relations', [
    ['Continuity', 'Looked at how long it went on.', 'The fault lies in the decision itself.'],
    ['Clear objectives', 'Looked at the goal.', 'The goal of the firm is not in doubt.'],
    ['Early stage', 'Looked at when plans were made.', 'It is a daily decision, not a stage of planning.'],
  ], 'The work of the two sections is linked, so the effect on the other should have been weighed first.'),
  kase('A one-person repair stall and a hospital with 300 staff are compared. Which needs coordination more, and why?', 'The hospital, as many people’s work must fit together', [
    ['The stall, as one person must do everything', 'Took a heavy load for a need to coordinate.', 'One person’s work need not be fitted with that of others.'],
    ['Both equally, as both serve customers', 'Looked at customers, not at the group.', 'The need arises from many people doing linked work.'],
    ['Neither, as skilled people need none', 'Thought skill replaces it.', 'Skilled people must still act at the right time and in the right order.'],
  ], 'Coordination is about group effort. The more people and parts there are, the greater the need.'),
  kase('{p} says: “I finished planning, organising and staffing at {co}. Now I shall start coordinating.” What is wrong with this?', 'Coordination runs through all these functions', [
    ['Coordination should come after controlling', 'Gave it another place in the queue.', 'It is not a separate step with a place in the queue.'],
    ['Coordination is the job of workers alone', 'Passed it to the workers.', 'Managers are responsible for it.'],
    ['Coordination is needed only in planning', 'Tied it to one function.', 'It is needed in each function.'],
  ], 'It is the essence of management, present while planning, organising, staffing, leading and controlling.'),
  kase('Two units of {co} do excellent work on different designs of the same product, because each was told a different goal. What should {p} do first?', 'State one clear goal to both units', [
    ['Praise both units and change nothing', 'Looked at effort only.', 'Good work in two directions still wastes effort.'],
    ['Punish the slower unit', 'Looked for someone to blame.', 'The cause is the conflicting goals they were given.'],
    ['Hire more designers', 'Added people.', 'More people would add to the confusion.'],
  ], 'Clear and common objectives come first; without them, good effort is spent in different directions.'),
  kase('{co} coordinated its sections very well for the launch and then stopped. Within three months, stock piled up in one section and ran short in another. Which principle was ignored?', 'Continuity', [
    ['Early stage', 'Looked at the start.', 'The start was good; the effort was then dropped.'],
    ['Reciprocal relations', 'Looked at one decision.', 'The trouble is that the whole effort stopped.'],
    ['Direct contact', 'Looked at the way of meeting.', 'Nothing is said about how the managers met.'],
  ], 'Coordination has to go on as long as the organisation works.'),
];

// ---------------------------------------------------------------- c6: what makes collaboration work

const SIGNATURE = 'Signature relationship practices';
const MODELS = 'Executives as role models';
const GIFT = 'Gift culture';
const SKILLS = 'Training in relationship skills';
const COMMUNITY = 'A sense of community';
const AMBI = 'Ambidextrous leaders';
const HERITAGE = 'Heritage relationships';
const ROLES = 'Clear roles with freedom in the task';

export const FACTORS: Ideas = {
  [SIGNATURE]: 'the firm invests in a special practice of its own that brings people together',
  [MODELS]: 'the top people are seen to work together',
  [GIFT]: 'seniors freely give time and guidance to others',
  [SKILLS]: 'people are taught how to talk, listen and settle quarrels',
  [COMMUNITY]: 'people feel that they belong to one group',
  [AMBI]: 'leaders are good both at tasks and at relations',
  [HERITAGE]: 'some members already know and trust one another',
  [ROLES]: 'each member knows the part to play but may decide how to do it',
};

export const FACTOR_SCENES: Scene[] = [
  scene('{co} is known for one costly custom of its own: an open central hall, built so that people of all teams meet and talk.', SIGNATURE, COMMUNITY, 'The firm has invested in a practice of its own that builds relations.'),
  scene('The workers of {co} see the two top directors share work and fill in for each other every day.', MODELS, GIFT, 'The top people show how to work together.'),
  scene('At {co}, the chief executive and the finance head openly help each other, and the staff copy them.', MODELS, AMBI, 'The example comes from the top.'),
  scene('Senior engineers of {co} give free hours each week to guide juniors and expect nothing in return.', GIFT, SKILLS, 'Help and guidance are given freely.'),
  scene('At {co}, any manager gladly mentors a newcomer and opens doors for the newcomer, without keeping count.', GIFT, HERITAGE, 'Mentoring is offered as a gift.'),
  scene('{co} runs classes in which its teams learn to hold hard talks and settle conflicts.', SKILLS, GIFT, 'People are being taught how to deal with one another.'),
  scene('{p} arranges a workshop on listening and networking for the project team of {co}.', SKILLS, ROLES, 'The skills of relating to others are being taught.'),
  scene('Shared meals and sports days make the staff of {co} feel that they are all one family.', COMMUNITY, GIFT, 'The feeling of belonging is the key.', SIGNATURE),
  scene('{p} sets firm targets for the team at {co} in the first month and then turns to building trust, doing both well.', AMBI, MODELS, 'The leader is good at both task and people.'),
  scene('At {co}, {p} is as strong at planning the work as at caring for relations in the team.', AMBI, SKILLS, 'Both sides of leadership are present in one person.'),
  scene('For a new team, {p} includes five people of {co} who worked together happily before.', HERITAGE, COMMUNITY, 'Trust that already exists is brought into the team.'),
  scene('In forming a group of twenty at {co}, {p} makes sure that some already know one another well.', HERITAGE, GIFT, 'Existing ties give the team a head start.'),
  scene('In the team of {co}, everyone knows who does what, but each may find a personal way to do it.', ROLES, AMBI, 'The parts are clear and the method is left open.'),
  scene('{p} fixes the role of each specialist at {co} sharply but leaves the path to the goal open.', ROLES, HERITAGE, 'Roles are clear while the task leaves room for thought.'),
  scene('At great expense, {co} sends every new manager to spend a week with ten distant colleagues, a custom that no rival has.', SIGNATURE, HERITAGE, 'The firm pays for a special practice of its own that builds ties.'),
  scene('The staff of {co} keep festivals together and speak of “our house”. Nobody feels an outsider.', COMMUNITY, HERITAGE, 'Everyone feels part of one group.', SIGNATURE),
];

export const FACTOR_CLAIMS: Claim[] = [
  claim('Collaboration usually gets harder as a team grows larger.', 'Collaboration gets easier the larger a team becomes.', 'Reversed the effect of size.', 'People in a large team know fewer of the others, so trust is harder to build.'),
  claim('A team works together better when some members already know one another.', 'A team works together better when all members are strangers.', 'Missed the value of old ties.', 'Existing trust gives the team a base to build on.'),
  claim('Clear roles help members to work together.', 'Vague roles help members to work together.', 'Took freedom in roles for freedom in method.', 'If roles are vague, members spend energy on guarding their ground.'),
  claim('Leaders of such teams need both task skills and people skills.', 'Leaders of such teams need task skills alone.', 'Left out relations.', 'Goals need task skills; trust needs people skills.'),
  claim('Collaboration at the top encourages it lower down.', 'Collaboration at the top has no influence lower down.', 'Missed the power of example.', 'People copy what they see their leaders do.'),
  claim('Relationship skills can be taught.', 'Relationship skills can never be taught.', 'Took them for inborn gifts.', 'Training can improve listening, talking and settling conflict.'),
  claim('Mentoring given freely builds the habit of helping.', 'Mentoring works best when every favour is billed.', 'Turned a gift into a trade.', 'In a gift culture help is given without keeping count.'),
  claim('Experts do not collaborate well merely because they are experts.', 'Experts always collaborate well because they are experts.', 'Took knowledge for teamwork.', 'Highly expert members may even find it harder to share, so managers must work at it.'),
  claim('Money spent on bringing people together can lead to better teamwork.', 'Money spent on bringing people together always weakens teamwork.', 'Missed the value of such practices.', 'Shared spaces and visits build the ties on which teamwork rests.'),
];

// ---------------------------------------------------------------- c7: modes of collaboration

const MALL = 'Innovation mall';
const ICOMM = 'Innovation community';
const ELITE = 'Elite circle';
const CONSORTIUM = 'Consortium';

export const MODES: Ideas = {
  [MALL]: 'open to anyone, but one firm sets the problem and picks the answer',
  [ICOMM]: 'open to anyone, and members share the decisions',
  [ELITE]: 'a chosen few take part, and one firm decides',
  [CONSORTIUM]: 'a chosen few take part, and they decide together',
};

export const MODE_SCENES: Scene[] = [
  scene('{co} posts a dye problem on a public site. Anyone may send an answer, and {co} alone picks the one it will use.', MALL, ICOMM, 'It is open to all, but one firm decides.'),
  scene('{co} runs an open contest for a bottle design. The whole world may enter. {co} sets the task and chooses the winner.', MALL, ELITE, 'Anyone may enter and one firm decides.'),
  scene('Anyone may suggest changes to a free software used by {co}, and the users together decide what goes in.', ICOMM, MALL, 'It is open to all, and members share the decisions.'),
  scene('An online group open to all writes a farming guide. Members raise the problems, offer answers and agree on what to print.', ICOMM, CONSORTIUM, 'Membership is open and decisions are shared.'),
  scene('{co} picks twelve designers by hand, tells them what it needs and chooses among their ideas.', ELITE, CONSORTIUM, 'Entry is by choice of the firm, and the firm decides.'),
  scene('{p} invites six known experts to solve a problem set by {co}. {co} keeps the last word.', ELITE, MALL, 'A chosen few take part and one firm decides.'),
  scene('{co} and three selected firms choose a research problem together and share all decisions about it.', CONSORTIUM, ELITE, 'A closed group decides as equals.'),
  scene('Five invited makers, {co} among them, jointly develop a battery. No outsider may join, and each has an equal say.', CONSORTIUM, ICOMM, 'Entry is closed and power is shared.'),
  scene('Anyone in the country may send a recipe to {co}. The firm names the theme and picks the one that it will sell.', MALL, ELITE, 'Entry is open, and the firm alone decides.'),
  scene('Any teacher may join a network that writes free lessons, and the members settle by vote what goes in.', ICOMM, MALL, 'Entry is open, and the members decide together.'),
  scene('{co} asks five engineers of its own choice for ideas on a new pump. It sets the question and picks the answer.', ELITE, CONSORTIUM, 'Entry is closed, and the firm alone decides.'),
  scene('{co} and two invited firms set up a joint test centre and choose its projects together.', CONSORTIUM, ELITE, 'Entry is closed, and the partners decide together.'),
];

const AXIS_ROWS: Contrast[] = [
  ['{co} lets the public send ideas and decides alone which to use.', 'open', 'hierarchical', 'Anyone may join, and one firm holds the power to decide.'],
  ['{co} invites four firms, and all five decide together.', 'closed', 'flat', 'Entry is by invitation, and all have an equal say.'],
  ['{co} picks ten experts, sets the problem and selects the answer.', 'closed', 'hierarchical', 'Entry is by choice, and one firm decides.'],
  ['Anyone can join a software group, and its members decide jointly.', 'open', 'flat', 'Nobody is kept out, and the members share the power.'],
  ['{co} runs a contest for all students of the country and names the winner itself.', 'open', 'hierarchical', 'The contest is open, and the firm alone decides.'],
  ['Three selected banks work as equal partners with {co} on a payment system.', 'closed', 'flat', 'Only selected banks take part, and they are equals.'],
  ['{p} calls eight chosen chefs to {co}, gives them a theme and keeps the right to choose the dish.', 'closed', 'hierarchical', 'The chefs are chosen, and the firm decides.'],
  ['A public forum lets every farmer raise problems, and the farmers settle the solutions by joint vote.', 'open', 'flat', 'All may take part, and decisions are shared.'],
];

/** The same rows as cases: the answer and the three other pairs of an entry rule and a decision rule. */
export const AXIS_CASES: Case[] = AXIS_ROWS.map(([text, entry, power, why]) => {
  const pair = (e: string, g: string) => `${e === 'open' ? 'Open' : 'Closed'} and ${g}`;
  const otherEntry = entry === 'open' ? 'closed' : 'open';
  const otherPower = power === 'flat' ? 'hierarchical' : 'flat';
  return kase(`${text} How is this network classed?`, pair(entry, power), [
    [pair(entry, otherPower), 'Mistook who decides.', why],
    [pair(otherEntry, power), 'Mistook who may join.', why],
    [pair(otherEntry, otherPower), 'Mistook both who may join and who decides.', why],
  ], why);
});

export const MODE_CASES: Case[] = [
  kase('{co} does not know which field may hold the answer to its problem. It can test ideas cheaply and wants to make the final choice itself. Which mode suits it?', MALL, [
    [ELITE, 'Closed the door too early.', 'A small chosen group needs the firm to know where the experts are.'],
    [CONSORTIUM, 'Gave away the final choice.', 'In a consortium the partners decide together.'],
    [ICOMM, 'Gave away the final choice.', 'In a community the members share the decision.'],
  ], 'An open call brings ideas from unknown fields, and the firm keeps the power to choose.'),
  kase('{co} knows exactly who the six best experts are and wants to control the direction of the work. Which mode suits it?', ELITE, [
    [MALL, 'Opened the door to all.', 'An open call would bring many ideas that must be sifted, with no need.'],
    [CONSORTIUM, 'Shared the control.', 'The firm wants to direct the work itself.'],
    [ICOMM, 'Opened the door and shared control.', 'Neither fits the wish of the firm.'],
  ], 'A small known group with decisions kept by the firm is an elite circle.'),
  kase('A project is too costly and risky for {co} alone. Four trusted firms could share the cost, but each wants an equal say. Which mode suits it?', CONSORTIUM, [
    [ELITE, 'Kept control in one firm.', 'Each partner wants an equal say.'],
    [MALL, 'Opened the door to all.', 'Only trusted firms are to take part.'],
    [ICOMM, 'Opened the door to all.', 'Decisions are shared, but entry is meant for four firms only.'],
  ], 'A closed group that shares both burden and power is a consortium.'),
  kase('{co} wants many users to build and improve a free tool. It does not mind who joins or who decides. Which mode suits it?', ICOMM, [
    [MALL, 'Kept control in one firm.', 'The firm does not wish to decide alone.'],
    [ELITE, 'Closed the door and kept control.', 'Anyone is welcome and power is to be shared.'],
    [CONSORTIUM, 'Closed the door.', 'A consortium admits only selected partners.'],
  ], 'Open entry and shared decisions make an innovation community.'),
  kase('{co} opens a problem to the whole world and gets 9,000 answers. Which difficulty is most likely to follow?', 'Sorting out the few useful ideas', [
    ['Finding enough people to take part', 'Missed the size of the response.', 'There are thousands of answers.'],
    ['Losing the right to choose the answer', 'Mixed up openness and governance.', 'An open call can still leave the choice with the firm.'],
    ['Hearing only from known experts', 'Gave a weakness of a closed group.', 'An open call brings in unknown people.'],
  ], 'Openness brings many ideas, and the price is the work of screening them.'),
  kase('In a flat network of equals, {co} finds that the partners cannot agree on one solution. What is the main lesson about flat governance?', 'It shares the burden but makes agreement harder', [
    ['It gives one firm control but costs more', 'Described hierarchical governance.', 'No single firm is in control here.'],
    ['It brings in the public but lowers quality', 'Mixed up openness and governance.', 'Flat governance is about who decides, not about who may join.'],
    ['It removes the need for any rules', 'Missed the need for rules.', 'Equals need rules and processes to reach a decision.'],
  ], 'Equal partners share cost and work, but someone must bring them to one answer.'),
  kase('{p} says: “In a hierarchical network, {co} controls the direction.” What is the matching difficulty?', 'It must choose the right direction itself', [
    ['It must get all partners to agree', 'Gave the difficulty of a flat network.', 'In a hierarchical network the leading firm decides.'],
    ['It must accept every idea it receives', 'Took openness for a duty.', 'The leading firm may choose or refuse.'],
    ['It must share the result equally', 'Gave a feature of equal partners.', 'The leading firm can keep the value of the result.'],
  ], 'With the power to direct comes the burden of knowing where to go.'),
  kase('Two questions settle the mode of collaboration for {co}. Which pair is right?', 'Who may join? Who decides?', [
    ['What does it cost? When will it end?', 'Chose questions about a budget.', 'These matter for a project but do not name the mode.'],
    ['Who may join? What does it cost?', 'Got only the first right.', 'The second question is about power to decide.'],
    ['Who decides? Where is the office?', 'Got only the second right.', 'The other question is about openness.'],
  ], 'Openness (who may join) and governance (who decides) give the four modes.'),
];
