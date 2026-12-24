/** S03 templates, second half: models of change (c5), people in a change (c6), goals of the individual (c7), and SMART, FAST and management by objectives (c8). */
import { table } from '@/content/rich';
import type { McqQuestion } from '@/content/types';
import type { Template } from '../api';
import { atTwoMarks, classifyTemplate, computedTextTemplate, err, fact, item, matchTemplate, pickTemplate, scene, sceneTemplate, statementsTemplate, tfTemplate, type Fact, type Scene } from './S01.kit';

// ---------------------------------------------------------------- c5

type Lewin = 'un' | 'move' | 're' | 'none';
const lewin = classifyTemplate<Lewin>({
  id: 'S03.which-stage-of-lewin',
  conceptId: 'c5',
  difficulty: 'easy',
  cats: {
    un: { label: 'Unfreeze', means: 'To unfreeze is to loosen the old state, so that people see why it cannot stay.' },
    move: { label: 'Change', means: 'In the change stage people move to the new way: they learn it, try it and use it.' },
    re: { label: 'Refreeze', means: 'To refreeze is to make the new way firm through rules, rewards and habit.' },
    none: { label: 'No stage: change has not begun', means: 'No stage has been entered as long as everything runs as before and nobody questions it.' },
  },
  ask: 'To which stage of Kurt Lewin’s model of change does this belong?',
  hints: ['Is the old state being loosened, the new way being learnt, or the new way being made firm?'],
  items: [
    item('The head shows the staff how many customers have left, so that all see that things cannot go on like this.', 'un', 'move', 'The old state is being loosened.'),
    item('In open talks, a hospital discusses why the paper files have become a danger.', 'un', 'none', 'People come to see why the old way must end.'),
    item('Before anything new starts, a mill lets its foremen visit a modern works and compare.', 'un', 'move', 'The visit shakes the belief that the old way is good enough.'),
    item('A bank tells its clerks early and frankly why the old counters will not survive.', 'un', 're', 'It prepares people to let go of the old.'),
    item('For six weeks, the clerks learn the new program and use it side by side with helpers.', 'move', 're', 'They are learning the new way.'),
    item('The first two lines work by the new method, and mistakes are sorted out each evening.', 'move', 'un', 'The new way is being tried out.'),
    item('Teams are put together in a new way, and everyone tries out their new role.', 'move', 're', 'People are on the way from the old to the new.'),
    item('Nurses now enter all data on tablets, with a coach on each ward.', 'move', 'un', 'The new way is being introduced.'),
    item('The new steps are written into the handbook, and pay is tied to them.', 're', 'move', 'Rules and rewards make the new way firm.'),
    item('A year later the old forms are destroyed, and new staff learn only the new way.', 're', 'un', 'The new way has become the normal state.'),
    item('The firm celebrates that the new method has become daily habit, and makes it part of each yearly review.', 're', 'move', 'What was new is being anchored.'),
    item('Now that the new timetable works, the manager fixes it in the contracts with drivers.', 're', 'move', 'The new state is made lasting.'),
    item('A press still sets its books by hand as in 1970, and nobody has raised the matter.', 'none', 'un', 'The old state is not even questioned.'),
    item('Orders have been falling for years, but the owner tells nobody, and work goes on as ever.', 'none', 'un', 'As long as nobody knows of it, nothing has been loosened.'),
    item('A consultant’s report on the old store lies unread in a drawer.', 'none', 'un', 'No one has begun to think about a change.'),
  ],
});

type Kotter = 'create' | 'build' | 'form' | 'enlist' | 'enable' | 'wins' | 'sustain' | 'institute';
const KOTTER: Record<Kotter, { label: string; means: string }> = {
  create: { label: 'Create a sense of urgency', means: 'The first step makes people feel that something must happen now.' },
  build: { label: 'Build a guiding coalition', means: 'The second step brings together a group that has the weight to lead the change.' },
  form: { label: 'Form a vision and initiatives', means: 'The third step makes clear how the future will differ from the past and by which projects.' },
  enlist: { label: 'Enlist a volunteer army', means: 'The fourth step wins many people who want to help of their own accord.' },
  enable: { label: 'Enable action by removing barriers', means: 'The fifth step clears away rules and habits that stand in the way.' },
  wins: { label: 'Generate short-term wins', means: 'The sixth step makes early successes happen and shows them.' },
  sustain: { label: 'Sustain acceleration', means: 'The seventh step presses on after the first success instead of resting.' },
  institute: { label: 'Institute the change', means: 'The eighth step ties the new ways to success until they replace the old habits.' },
};
const slip = (k: Kotter) => [KOTTER[k].label, `Chose “${KOTTER[k].label}”.`, KOTTER[k].means] as const;
const kotterItem = (text: string, is: Kotter, near: Kotter, [b, c]: [Kotter, Kotter], why: string): Scene => scene(text, KOTTER[is].label, why, slip(near), slip(b), slip(c));
export const KOTTER_SCENES: Scene[] = [
  kotterItem('The head of a port shows a film of an empty quay and says: “This will be us in three years if we wait.”', 'create', 'form', ['wins', 'enlist'], 'The film makes people feel that time is short.'),
  kotterItem('A paper mill puts the figures of its shrinking orders on the wall for all to see and calls everyone together the same day.', 'create', 'enable', ['build', 'institute'], 'It makes the need to act felt.'),
  kotterItem('The chair picks nine respected people from all levels, from the crane driver to the head of finance, to lead the change.', 'build', 'enlist', ['form', 'enable'], 'A small group with weight is formed to guide the change.'),
  kotterItem('Before going to the public, a hospital head wins the chief nurse, the oldest surgeon and the union leader as partners who steer the plan.', 'build', 'create', ['enlist', 'sustain'], 'A coalition of people with influence comes together.'),
  kotterItem('The leading group describes on one page how the bank will look in 2030, and names the three projects that lead there.', 'form', 'create', ['wins', 'build'], 'The picture of the future and the way there are being shaped.'),
  kotterItem('A school group agrees on what its new way of teaching should be, and which programmes will bring it about.', 'form', 'institute', ['build', 'enlist'], 'Vision and initiatives are laid down.'),
  kotterItem('At a dairy, 200 of 900 workers sign up of their own accord to help with the new system after work.', 'enlist', 'build', ['wins', 'create'], 'Many people join in because they want to.'),
  kotterItem('The call for helpers is open to all, and week by week more people from every department come along.', 'enlist', 'build', ['enable', 'sustain'], 'A movement of volunteers arises.'),
  kotterItem('Three old rules had forced teams to ask for five signatures for each trial. The head strikes them out.', 'enable', 'form', ['wins', 'create'], 'A barrier is taken out of the way.'),
  kotterItem('Teams could not test the new method because their machines were booked. The firm frees one machine for them each day.', 'enable', 'sustain', ['enlist', 'build'], 'The obstacle to action is removed.'),
  kotterItem('After five weeks, the first ward has halved its waiting time. The hospital shows this to everyone and thanks the team.', 'wins', 'institute', ['create', 'enable'], 'An early success is made visible.'),
  kotterItem('The plan is laid out so that one small shop can show better results before the end of the first quarter.', 'wins', 'form', ['enlist', 'sustain'], 'A success is sought early on purpose.'),
  kotterItem('The first results are good, and many want to rest. The leaders start four further projects at once.', 'sustain', 'wins', ['create', 'institute'], 'They press on after the first success.'),
  kotterItem('Backed by its early successes, the firm now tackles pay and training, which it had not dared to touch before.', 'sustain', 'wins', ['build', 'form'], 'The gained trust is used for further change.'),
  kotterItem('Two years on, promotion depends on the new way of working, and it is explained at each opportunity how it led to success.', 'institute', 'sustain', ['wins', 'form'], 'The new way takes the place of old habits.'),
  kotterItem('The new method has proved itself. It is now a part of the training of each beginner and of the choice of new leaders.', 'institute', 'enlist', ['create', 'enable'], 'The change is anchored for good.'),
];
const kotter = sceneTemplate({ id: 'S03.which-step-of-kotter', conceptId: 'c5', difficulty: 'medium', scenes: KOTTER_SCENES.map((s) => ({ ...s, stem: `${s.stem}\n\nWhich of the eight steps of Kotter’s model is this?` })), hints: ['Urgency, coalition, vision, volunteers, barriers, early wins, pressing on, anchoring: that is the order.'] });

interface Model { name: string; steps: readonly string[] }
export const MODELS: readonly Model[] = [
  { name: 'Lewin’s model', steps: ['Unfreeze', 'Change', 'Refreeze'] },
  { name: 'ADKAR', steps: ['Awareness', 'Desire', 'Knowledge', 'Ability', 'Reinforcement'] },
  { name: 'Kotter’s eight steps', steps: ['Create', 'Build', 'Form', 'Enlist', 'Enable', 'Generate', 'Sustain', 'Institute'] },
  { name: 'Satir’s model', steps: ['Late status quo', 'Resistance', 'Chaos', 'Integration', 'New status quo'] },
  { name: 'Bridges’ transition model', steps: ['Ending', 'Neutral zone', 'New beginning'] },
];
const arrow = (steps: readonly string[]) => steps.join(', ').toLowerCase();
/** A stretch of three steps in a row: the right order against the first two swapped, the last two swapped, and the whole reversed. */
const order = computedTextTemplate({
  id: 'S03.steps-in-the-right-order',
  conceptId: 'c5',
  difficulty: 'medium',
  build(rng) {
    const m = rng.pick(MODELS);
    const from = rng.int(0, m.steps.length - 3);
    const [a, b, c] = m.steps.slice(from, from + 3) as [string, string, string];
    return {
      text: `The steps below come from **${m.name}**. In which order do they follow one another?`,
      tables: [table(['Step'], rng.shuffle([a, b, c]).map((x) => [x]))],
      hints: ['Which of them is needed before the others make sense?'],
      working: [{ title: 'The whole model', text: m.steps.join(', then ').toLowerCase().replace(/^./, (x) => x.toUpperCase()) }],
      explanation: `In ${m.name} the order is: ${arrow(m.steps)}.`,
      correct: arrow([a, b, c]),
      errors: [
        err(arrow([b, a, c]), 'Swapped the first two.', `${a} comes before ${b.toLowerCase()} in this model.`, true),
        err(arrow([a, c, b]), 'Swapped the last two.', `${b} comes before ${c.toLowerCase()} in this model.`),
        err(arrow([c, b, a]), 'Read the model backwards.', `${a} is the first of the three, not the last.`),
      ],
    };
  },
  check(q: McqQuestion) {
    const m = MODELS.find((x) => q.prompt.text.includes(`**${x.name}**`));
    const shown = (q.prompt.tables?.[0]?.rows ?? []).map((r) => r[0] ?? '');
    return arrow((m?.steps ?? []).filter((x) => shown.includes(x)));
  },
});

export const CHANGE: Fact[] = [
  fact('Lewin’s model has three stages: unfreeze, change and refreeze.', 'Lewin’s model has three stages: freeze, change and unfreeze.', 'The old state must be loosened first. At the end the new one is made firm.'),
  fact('Kotter’s model begins with a sense of urgency.', 'Kotter’s model begins with the anchoring of new habits.', 'Without urgency few people leave their old ways. Anchoring comes at the very end.'),
  fact('In the 7-S framework, shared values stand in the centre.', 'In the 7-S framework, structure stands in the centre.', 'Structure is one of six elements around the shared values.'),
  fact('The 7-S framework looks at whether seven elements of a firm fit together.', 'The 7-S framework lists seven steps that a firm takes one after the other.', 'Strategy, structure, systems, staff, skills, style and shared values are elements and not steps.'),
  fact('ADKAR looks at change from the side of the individual person.', 'ADKAR looks at change from the side of the machines.', 'Awareness, desire, knowledge, ability and reinforcement are things that a person needs.'),
  fact('In Bridges’ model, a transition begins with an ending.', 'In Bridges’ model, a transition begins with a new beginning.', 'People must first let go of the old. A neutral zone follows, and then the new beginning.'),
  fact('In Satir’s model, chaos lies between resistance and integration.', 'In Satir’s model, chaos comes only after the new status quo.', 'Things get worse for a while before the new way takes hold.'),
  fact('The Kübler-Ross model describes how people come to accept a loss.', 'The Kübler-Ross model describes how a firm chooses between two projects.', 'Anger, bargaining and depression can come before acceptance.'),
  fact('No single model of change is right for every organisation.', 'Only one model of change is right, whatever the organisation.', 'The choice depends on the organisation and on what its people need.'),
  fact('Change management should involve employees from start to finish.', 'Change management should involve employees only after the change is complete.', 'Without their support even a well-planned change can fail.'),
  fact('To check the impact of a change and the readiness for it comes before the plans.', 'To check the impact of a change and the readiness for it comes after the plans are carried out.', 'A plan has to know who is affected and how well prepared they are.'),
  fact('A change can fail because leaders or the staff department are not prepared.', 'A change can fail only because employees resist it.', 'Unprepared leaders and an ill-equipped staff department are causes as well.'),
  fact('Early successes help to keep a change going.', 'Early successes should be kept quiet so that nobody relaxes.', 'They show doubters that the effort is worth it.'),
];
const changeStatements = statementsTemplate({ id: 'S03.statements-on-change', conceptId: 'c5', difficulty: 'complex', about: 'models of change', facts: CHANGE, hints: ['Go through the first and the last step of each model.'] });

const words = matchTemplate({
  id: 'S03.match-the-models',
  conceptId: 'c5',
  difficulty: 'easy',
  intro: 'Match each model or framework with what it is about.',
  heads: ['Model', 'What it is about'],
  pairs: [
    ['Lewin’s model', 'Loosen the old, change, make the new firm'],
    ['Kotter’s model', 'Eight steps, from urgency to anchoring'],
    ['7-S framework', 'Fit of seven elements around shared values'],
    ['ADKAR', 'What each person needs, from awareness to reinforcement'],
    ['Bridges’ model', 'Ending, neutral zone, new beginning'],
    ['Kübler-Ross model', 'Feelings on the way to accepting a loss'],
    ['Satir’s model', 'From the old status quo through chaos to a new one'],
    ['SMART', 'Qualities of a well-worded goal'],
    ['FAST', 'Goals that are often discussed and open to all'],
    ['Management by objectives', 'Employee and superior agree on goals for the year'],
  ],
  hints: ['Look for the number of steps or for the central idea.'],
});

// ---------------------------------------------------------------- c6

type Adkar = 'aware' | 'desire' | 'know' | 'able' | 'keep';
const adkar = classifyTemplate<Adkar>({
  id: 'S03.what-the-person-still-lacks',
  conceptId: 'c6',
  difficulty: 'medium',
  cats: {
    aware: { label: 'Awareness', means: 'Awareness is missing when a person does not see why a change is needed.' },
    desire: { label: 'Desire', means: 'Desire is missing when a person sees the reason but does not want to take part.' },
    know: { label: 'Knowledge', means: 'Knowledge is missing when a person is willing but has not been taught how.' },
    able: { label: 'Ability', means: 'Ability is missing when a person knows how but cannot yet do it in practice.' },
    keep: { label: 'Reinforcement', means: 'Reinforcement is missing when a person has made the change but nothing keeps it alive.' },
  },
  ask: 'According to the ADKAR model, what is the first thing that is still missing here?',
  hints: ['Go through the five in order and stop at the first gap: why, want, how, can, keep.'],
  items: [
    item('The clerks ask: “What is wrong with the paper files?” Nobody has told them of the lost ones.', 'aware', 'desire', 'They do not see the reason for the change.'),
    item('A packer hears of the new belt and says: “I had no idea that we had a problem.”', 'aware', 'know', 'The reason for the change has not reached the packer.'),
    item('Drivers find a new device in the van one morning. No one has said what it is for or why it is there.', 'aware', 'know', 'First they need to know why anything changes.'),
    item('“I understand why the bank needs the app,” says the cashier, “but I see nothing in it for me and will not join in.”', 'desire', 'aware', 'The reason is understood, but the will is missing.'),
    item('The foremen know that customers leave because of late deliveries. Still, they want to keep the old shifts.', 'desire', 'know', 'They see the need and do not want the change.'),
    item('A senior weaver admits that the old looms cannot compete, but hopes to retire before the new ones come.', 'desire', 'able', 'The weaver does not wish to take part.'),
    item('The nurses look forward to the tablets. There has been no training so far.', 'know', 'able', 'They want to, but have not been shown how.'),
    item('The whole team is for the new bookkeeping and asks: “Where do we click?”', 'know', 'desire', 'The will is there. The teaching is missing.'),
    item('Shop staff are keen to advise buyers on solar lamps, but have never learnt how these work.', 'know', 'able', 'They need to be taught first.'),
    item('A welder is keen, has taken the course and passed the written test, but the seams at the machine are still crooked.', 'able', 'know', 'The welder knows how, and now needs practice.'),
    item('Willing clerks can explain each step of the new program, yet take an hour for what should take ten minutes.', 'able', 'know', 'They have the knowledge. Practice and help are lacking.'),
    item('A teacher wants to teach online and has read all about it, but freezes before the camera.', 'able', 'desire', 'What is known cannot yet be put into practice.'),
    item('For three months all worked well by the new method. As nobody asked about it any more, people slid back.', 'keep', 'desire', 'The change was made, but nothing kept it alive.'),
    item('The new safety check ran smoothly until spring. No one ever praised it or looked at the results, and now it is skipped.', 'keep', 'able', 'Praise and follow-up would have held the change in place.'),
    item('Everyone used the new form with ease. The bonus, however, still goes to those who work the old way, and the form is fading out.', 'keep', 'know', 'Rewards must back the new way, or it will not last.'),
  ],
});

export const RESIST: Scene[] = [
  scene('A mill announces on Friday that all work plans will change on Monday. The union calls a strike, though the new plans are better for most. What was the main mistake?',
    'Those concerned were neither asked nor prepared', 'People resist what falls upon them. Those who take part from the start tend to support a change.',
    ['The new plans should have been worse for the staff', 'Drew an odd conclusion.', 'The trouble is how it was done, and not the plans.'],
    ['The news should have been kept secret for longer', 'Wanted still less information.', 'Then the shock on Monday would have been even greater.'],
    ['A strike shows that the staff never accept change', 'Blamed the staff as such.', 'They were given two days. Nothing shows that they would refuse any change.']),
  scene('Three weeks after a new system starts, output falls, tempers are short, and some call for the old system. The head knows Satir’s model. What will the head conclude?',
    'That chaos is a stage on the way, and help is due', 'In this model things get worse before the new way takes hold. Support matters most in this phase.',
    ['That the system has failed and must be removed', 'Took a stage for the end.', 'Going back now would throw away the effort and bring no peace.'],
    ['That the staff have reached the new status quo', 'Placed the last stage too early.', 'In a new status quo, work runs smoothly again.'],
    ['That nothing is to be done, as chaos ends by itself', 'Took a stage for something automatic.', 'Without help, a team can get stuck in it.']),
  scene('After a merger, the staff of the smaller firm still use their old logo and speak of “us” and “them”. Which question from Bridges’ model should the management ask first?',
    'What have these people lost? Can they let go?', 'The model starts with an ending. Who has not parted from the old cannot arrive in the new.',
    ['How quickly can we hold a party for the new start?', 'Skipped the ending.', 'A new beginning cannot be celebrated by people who still mourn the old.'],
    ['Which of them should be the first to be dismissed?', 'Answered grief with threats.', 'It would confirm the feeling of “us” and “them”.'],
    ['How large must the new logo be on each door?', 'Looked at signs.', 'The logo is a sign of the trouble and not its cause.']),
  scene('The department of a manager is to be dissolved. The manager first shouts at the board, and later offers: “Let me keep half of it.” Which model describes such a sequence?',
    'Kübler-Ross: anger, then bargaining', 'The model describes feelings on the way to accepting a loss. More may follow before acceptance.',
    ['Lewin: unfreeze, then refreeze', 'Took a model of the organisation for one of feelings.', 'Lewin’s stages describe how a change is led and not how a person feels.'],
    ['Kotter: urgency, then a coalition', 'Took a plan for leaders for one of feelings.', 'Kotter’s steps tell leaders what to do.'],
    ['7-S: style, then structure', 'Took elements for stages.', 'The 7-S framework has no sequence at all.']),
  scene('A new store system works well. The project team is dissolved the next day. Half a year later the old lists are back. Which advice from Lewin’s model was overlooked?',
    'To refreeze: make the new way firm in the rules', 'A change that is not anchored tends to slide back.',
    ['To unfreeze: show why the old way cannot go on', 'Chose the first stage.', 'The system was already in use, so the old way had been left.'],
    ['To change: train people in the use of the new system', 'Chose the middle stage.', 'It worked well at first, so people had learnt it.'],
    ['To freeze the old lists before the new system starts', 'Turned the model around.', 'To make the old firm would have hindered the change.']),
  scene('A bank wants its branches to give advice instead of only paying out cash. It changes strategy and structure. The staff still have no training in advice, and bonuses reward quick service. What would the 7-S framework show?',
    'Skills and systems do not fit the new strategy', 'The elements must support one another. Changing two of them is not enough.',
    ['The strategy must be wrong if others do not fit', 'Blamed the one element that is new.', 'It may be sound. The others have to follow.'],
    ['Structure is the only thing that ever matters', 'Took one element for the whole.', 'The structure has been changed, and still it does not work.'],
    ['Seven steps have been taken in the wrong order', 'Took the elements for steps.', 'The framework has no fixed order.']),
  scene('A manager wants to change ten things at once and asks for patience: “You will see results in four years.” After ten months the support is gone. Which of Kotter’s steps would have helped most?',
    'Generate short-term wins', 'Early, visible success gives strength to go on and silences doubt.',
    ['Institute the change', 'Chose the last step.', 'There is nothing yet that could be anchored.'],
    ['Create a sense of urgency', 'Chose the first step.', 'Support was there at first. It faded for lack of visible results.'],
    ['Sustain acceleration', 'Chose to press on.', 'One can press on only after a first success.']),
  scene('Before planning a change, a hospital asks: who will be affected, how strongly, and are they ready? Why does this step come first?',
    'The plans must fit those who are affected', 'Impact and readiness decide how much talk, training and time are needed.',
    ['The law asks for such a survey in every firm', 'Made up a rule.', 'It is good practice and not a matter of law.'],
    ['It can replace the plans if the results are good', 'Took the survey for the plan.', 'Knowing the starting point does not yet show the way.'],
    ['It shows who should be blamed if things go wrong', 'Looked for a culprit.', 'Its aim is to prepare and not to blame.']),
  scene('An owner says: “I have paid for the best software. If people do not use it, that is their fault.” What does the owner leave out?',
    'That a change succeeds only if people join in', 'Tools do nothing by themselves. People need reasons, training and support.',
    ['That software should always be the cheapest there is', 'Looked at the price.', 'A cheaper program would be left unused as well.'],
    ['That people need no reason if the tool is good', 'Shared the owner’s mistake.', 'Even a good tool has to be explained and learnt.'],
    ['That the software should be bought twice for safety', 'Looked at the tool.', 'Two unused programs are no better than one.']),
  scene('The leaders of a change speak of nothing but gains. The staff see that some jobs will go, and stop believing anything. What would have been better?',
    'To name the losses too, and the help on offer', 'Honest news keeps trust. Trust is what a change lives on.',
    ['To speak of the gains even more often and louder', 'Repeated what had failed.', 'The staff do not doubt the gains. They miss the rest of the truth.'],
    ['To deny that any jobs will go until the last day', 'Chose a lie.', 'When it comes out, trust is gone for good.'],
    ['To leave the news to the talk at the tea stall', 'Left the field to rumours.', 'Rumours make losses look larger than they are.']),
  scene('A works asks its staff in a survey what they fear about the new line. It then changes two points of the plan and says so. Why does this help?',
    'People see that their voice counts in the plan', 'Involvement brings better plans and the support of those who carry them out.',
    ['The survey lets the staff decide in place of the board', 'Took a voice for the whole decision.', 'The board still decides, but it decides with better knowledge.'],
    ['The survey keeps people busy until the line is ready', 'Saw a trick in it.', 'People notice a trick at once, and it does harm.'],
    ['The survey shows who is against it and has to leave', 'Saw a trap in it.', 'After that, nobody would ever answer honestly again.']),
  scene('A change was well planned, and the staff wanted it. It failed because the heads of department could answer no questions and the staff department had no trainers. What does this show?',
    'Leaders and the staff department must be prepared too', 'Resistance is not the only cause of failure. Those who lead the change must be able to do so.',
    ['Staff who want a change are always disappointed', 'Drew too wide a conclusion.', 'With prepared leaders their good will would have borne fruit.'],
    ['Plans are useless, as something always goes wrong', 'Gave up on planning.', 'The plan had a gap: nobody had prepared the leaders.'],
    ['A change should be led without heads of department', 'Drew the wrong lesson.', 'People ask their own superior first. So superiors have to be ready.']),
];
const resist = sceneTemplate({ id: 'S03.when-people-resist', conceptId: 'c6', difficulty: 'complex', scenes: RESIST, hints: ['What do the people in the scene need at this moment?'] });

// ---------------------------------------------------------------- c7

type Measure = 'act' | 'out';
const measures = pickTemplate<Measure>({
  id: 'S03.pick-activity-or-outcome',
  conceptId: 'c7',
  difficulty: 'easy',
  cats: {
    act: { label: 'Activity-based', means: 'An activity-based measure counts what a person does.', chosen: 'Took an activity for an outcome.' },
    out: { label: 'Outcome-based', means: 'An outcome-based measure counts what comes of it.', chosen: 'Took an outcome for an activity.' },
  },
  asks: { act: 'Which of these goals of an employee is **activity-based**, that is, counts what the person does?', out: 'Which of these goals of an employee is **outcome-based**, that is, counts what comes of the work?' },
  hints: ['Does the figure count the effort or its result?'],
  items: [
    item('Make 40 calls to customers each week', 'act', 'out', 'It counts calls, whether or not anyone buys.'),
    item('Visit 12 dealers a month', 'act', 'out', 'It counts visits and not orders.'),
    item('Inspect every lift twice a year', 'act', 'out', 'It counts inspections and not accidents.'),
    item('Hold six training days in 2027', 'act', 'out', 'It counts days and not what people can do afterwards.'),
    item('Write two articles a week for the website', 'act', 'out', 'It counts articles and not readers won.'),
    item('Send 500 letters to former donors by May', 'act', 'out', 'It counts letters and not gifts.'),
    item('Check 30 bills each day', 'act', 'out', 'It counts checks and not the errors avoided.'),
    item('Close sales of ₹ 6 lakh a month', 'out', 'act', 'It counts what is sold.'),
    item('Win ten new dealers by June', 'out', 'act', 'It counts the dealers who have been won.'),
    item('Bring lift failures down to two a year', 'out', 'act', 'It counts what the inspections are for.'),
    item('See 90% of trainees pass the trade test', 'out', 'act', 'It counts what the training has achieved.'),
    item('Gain 2,000 regular readers by March', 'out', 'act', 'It counts readers and not articles.'),
    item('Raise ₹ 8 lakh in gifts by May', 'out', 'act', 'It counts the money that comes in.'),
    item('Cut wrong payments to one in a thousand', 'out', 'act', 'It counts the effect of the checks.'),
  ],
});

export const PERSONAL: Scene[] = [
  scene('Seema, who sells pumps, has one goal: 60 calls a week. It is met each week, yet hardly a pump is sold. How should the goals be changed?',
    'Add an outcome, such as pumps sold in a month', 'A mix shows both the effort and what comes of it.',
    ['Raise the number of calls to 90 a week', 'Asked for more of the same.', 'More calls without effect do not sell a pump.'],
    ['Drop all goals, as they have not worked', 'Gave up on goals.', 'The goal steered behaviour. It just steered towards calls.'],
    ['Count calls each day instead of each week', 'Changed the period.', 'It still counts activity only.']),
  scene('A manager gives a clerk 23 goals for the year. In March the clerk works on none of them properly. What would help most?',
    'To agree on a handful, about five to seven', 'With a few goals, a person can see what matters and keep it in mind.',
    ['To add two more goals about working faster', 'Added to the load.', 'The number is the trouble.'],
    ['To put the 23 goals in the order of the alphabet', 'Tidied up the list.', 'The order does not make the list shorter.'],
    ['To keep the goals secret until the end of the year', 'Hid them.', 'Whoever does not know the goals cannot work towards them.']),
  scene('The firm wants long ties with its buyers. The goal of each seller is “as many new buyers as possible”, and old buyers are neglected. What is the trouble?',
    'The personal goal does not fit the goal of the firm', 'Each seller does what is asked, and the firm still moves away from its aim.',
    ['The sellers lack drive and should be paid less', 'Blamed the people.', 'They show drive, but towards the wrong goal.'],
    ['The goal is too hard, as buyers cannot be counted', 'Looked at the measuring.', 'New buyers can be counted easily.'],
    ['The firm should follow the sellers and drop its aim', 'Let the goal of the part rule the whole.', 'Personal goals are derived from the aim of the firm, not the other way round.']),
  scene('A tester is told: “Test 100 lamps an hour.” The count is met, but faulty lamps pass. Which kind of objective is missing?',
    'One on quality beside the one on productivity', 'Speed alone tempts people to be careless. Quality and quantity belong together.',
    ['A second one on productivity, with 120 lamps', 'Pushed speed further.', 'Then even more faulty lamps would pass.'],
    ['One on the number of testers in the hall', 'Changed the subject.', 'It is not something that a single tester can reach.'],
    ['One on the colour and shape of the lamps', 'Looked at the product.', 'The tester does not decide on that.']),
  scene('An accountant’s goals have all been met for years. The accountant is bored and thinks of leaving. Which objective could the superior suggest?',
    'To learn a new field beside an expert', 'Objectives for education and self-development serve the person and the firm.',
    ['To do the same work with a fifth more bills', 'Added more of the same.', 'It would add to the boredom.'],
    ['To write down each evening what was done', 'Added control.', 'It brings neither learning nor joy.'],
    ['To have no goals, as all have been reached', 'Took reached goals for the end.', 'Without a goal, the boredom would grow.']),
  scene('In January, goals were agreed with each person. The next talk about them is in December. What is likely to happen?',
    'Goals drift out of sight and help comes too late', 'Regular reviews show progress and allow a change of course in time.',
    ['Goals are met more surely, as nobody disturbs', 'Took silence for trust.', 'Most people need feedback on the way.'],
    ['Goals turn into a vision by the end of the year', 'Mixed up the terms.', 'A personal goal does not become a vision by waiting.'],
    ['Goals lose their date, as talks set the deadline', 'Mixed up review and deadline.', 'The date remains. The support on the way is missing.']),
  scene('Two people do the same work. One was told the goals, the other helped to work them out and signed them. Who is more likely to feel bound by them, and why?',
    'The second, who had a share in the goals', 'Whoever takes part in setting goals accepts them more easily.',
    ['The first, as an order binds more than a talk', 'Trusted in orders.', 'An order can be obeyed without any inner support.'],
    ['The first, as signing causes distrust', 'Saw distrust in a signature.', 'After an open talk, it shows that both sides mean it.'],
    ['Both alike, as goals have no effect on people', 'Denied any effect.', 'Clear and accepted goals do guide behaviour.']),
  scene('A nurse asks: “Why should I fill in this list?” The head answers: “It cuts infections by a third, and that is the aim of our hospital this year.” What does this answer achieve?',
    'It ties the task to the aim of the hospital', 'People who see what their work contributes are more willing and more careful.',
    ['It turns the list into an outcome-based goal', 'Mixed up task and result.', 'Filling in the list remains an activity.'],
    ['It takes the responsibility from the nurse', 'Took a reason for relief.', 'It strengthens the sense of responsibility.'],
    ['It replaces training in the use of the list', 'Took a reason for skill.', 'The nurse may still need to be shown how.']),
  scene('Each of five sellers has a goal of their own. They hide good contacts from one another. What could the manager add?',
    'A goal for the team as a whole', 'A shared goal makes it worthwhile to help each other.',
    ['A prize for the best seller only', 'Heightened the rivalry.', 'Then contacts would be hidden even better.'],
    ['A higher goal for each seller', 'Raised the pressure.', 'Nothing in it calls for sharing.'],
    ['A rule that forbids talk at work', 'Cut off all exchange.', 'The aim is more exchange, not less.']),
  scene('An employee has three urgent tasks and time for one. The firm’s first aim this year is safe products. How do aligned goals help the employee?',
    'They show which task to do first', 'When personal goals come from the aim of the firm, people can set priorities by themselves.',
    ['They make each of the tasks shorter', 'Took a direction for a saving of time.', 'The tasks take as long as before.'],
    ['They allow all three to be dropped', 'Took alignment for a release.', 'At least the one for safe products has to be done.'],
    ['They leave the choice to pure chance', 'Overlooked the link.', 'The aim of the firm gives an order of importance.']),
  scene('A call centre measures only how short each call is. Callers ring again and again, as their trouble is not solved. Which measure would fit the aim “satisfied customers” better?',
    'Share of callers whose trouble is solved at once', 'It measures the outcome that the firm wants.',
    ['Number of calls that one person takes per hour', 'Chose another measure of speed.', 'It would lead to the same behaviour.'],
    ['Number of minutes that each person is logged in', 'Chose a measure of presence.', 'Being there does not solve any trouble.'],
    ['Share of callers who hang up before an answer', 'Chose a measure of something else.', 'It tells about waiting and not about solving.']),
  scene('Goals in a firm are written down and signed, but bonuses go to the friends of the owner. What will happen to the goals?',
    'They lose their force, as other things are rewarded', 'People watch what is rewarded. Goals and rewards must fit together.',
    ['They keep their force, as they carry a signature', 'Trusted in paper.', 'A signature does not help if effort is not seen.'],
    ['They gain in force, as people want to be friends', 'Took favour for a spur.', 'People will court the owner and not the goals.'],
    ['They turn into values that everyone lives by', 'Mixed up goals and values.', 'Unfair rewards do not create any good value.']),
];
const personal = sceneTemplate({ id: 'S03.goals-of-one-person', conceptId: 'c7', difficulty: 'complex', scenes: PERSONAL, hints: ['What does the goal make this person do, and does that help the firm?'] });

// ---------------------------------------------------------------- c8

type Fast = 'often' | 'bold' | 'spec' | 'open';
const fast = classifyTemplate<Fast>({
  id: 'S03.which-letter-of-fast',
  conceptId: 'c8',
  difficulty: 'medium',
  cats: {
    often: { label: 'F: frequently discussed', means: 'Frequently discussed means that goals come up in regular talks and guide decisions.' },
    bold: { label: 'A: ambitious', means: 'Ambitious means that goals are hard, but not impossible, to reach.' },
    spec: { label: 'S: specific', means: 'Specific means that goals are turned into metrics and milestones.' },
    open: { label: 'T: transparent', means: 'Transparent means that goals and results are open to everyone in the organisation.' },
  },
  ask: 'Which letter of the FAST framework does this practice belong to?',
  hints: ['Talks, height of the goal, metrics, or openness to all?'],
  items: [
    item('Each Monday, the team compares its work with its goals and shifts people to where they are needed.', 'often', 'spec', 'The goals are talked about each week.'),
    item('Goals are not filed away in January. They are on the table at each monthly meeting.', 'often', 'open', 'They come up again and again.'),
    item('In short talks every two weeks, the superior gives feedback on the goals, and the course is corrected.', 'often', 'spec', 'Regular talks keep the goals alive.'),
    item('Whenever a big decision comes up, the head first opens the list of goals and discusses it with the group.', 'often', 'open', 'Goals guide decisions in constant discussion.'),
    item('The laboratory aims at half the weight for its battery. That is hard, and nobody knows yet how to do it.', 'bold', 'spec', 'The goal calls for new ideas.'),
    item('A team that reaches 80% of a very high goal is praised, because it has gone further than ever.', 'bold', 'often', 'The goal is set high on purpose.'),
    item('Rather than 2% more, the shop aims at a third more, so that it must think in new ways.', 'bold', 'spec', 'A high aim calls for new ways.'),
    item('The head warns against low goals that are set only so as to be sure of meeting them.', 'bold', 'open', 'Goals that are too low hold back performance.'),
    item('“Better service” becomes “answer in two hours, solve in two days”, with a milestone for each quarter.', 'spec', 'bold', 'The goal is turned into metrics and milestones.'),
    item('For each goal, the team lists three figures that show whether it is on course.', 'spec', 'often', 'Figures make the goal concrete.'),
    item('The goal “grow in the east” is broken down into shops, sales and dates.', 'spec', 'open', 'A broad goal gets its metrics.'),
    item('Every employee can look up the goals of any other on the firm’s own network, those of the chair included.', 'open', 'often', 'Goals can be seen by all.'),
    item('A board in the canteen shows the goals of all teams and how far they have come.', 'open', 'spec', 'Goals and progress are public within the firm.'),
    item('Because the goals of all are open, two teams find out that they are working on the same thing.', 'open', 'often', 'Openness reveals double work.'),
  ],
});

export const GOALS: Fact[] = [
  fact('In SMART, the A stands for attainable: a goal should be within reach.', 'In SMART, the A stands for automatic: a goal should reach itself.', 'A goal calls for effort, but it has to be possible with the tools and time at hand.'),
  fact('In FAST, the T stands for transparent: goals are open to all.', 'In FAST, the T stands for time-bound: each goal has a date.', 'Time-bound is the T of SMART.'),
  fact('SMART looks at how a single goal is worded.', 'SMART looks at how often a goal is discussed.', 'Frequent discussion is the F of FAST.'),
  fact('FAST goals are to be discussed often throughout the year.', 'FAST goals are set once a year and then left alone.', 'Regular talks are the first of its four principles.'),
  fact('Both SMART and FAST ask for specific goals.', 'Neither SMART nor FAST asks for specific goals.', 'The S stands for “specific” in both.'),
  fact('Management by objectives lets superior and employee agree on goals.', 'Management by objectives lets the superior alone set the goals in secret.', 'Agreement is the heart of the approach.'),
  fact('Management by objectives was made known by Peter Drucker.', 'Management by objectives was made known by Kurt Lewin.', 'Drucker described it in a book of 1954. Lewin is known for the three stages of change.'),
  fact('Open goals help people to see double work.', 'Open goals make it impossible to see double work.', 'Whoever can see what others are aiming at notices the overlap.'),
  fact('The goals of a person should serve the goals of the organisation.', 'The goals of a person should be set without regard to the organisation.', 'Otherwise a person may work hard and still not help the whole.'),
  fact('People stay motivated longer if they see what their work contributes.', 'People stay motivated longer if they do not know what their work contributes.', 'A link with the larger aim gives meaning to daily work.'),
  fact('Learning a new skill can be an objective for an employee.', 'Learning a new skill can never be an objective for an employee.', 'Education and self-development stand beside productivity and quality.'),
  fact('Personal goals should be reviewed at regular times.', 'Personal goals need no review once they are signed.', 'Reviews show progress and allow help in time.'),
  fact('A good set of personal goals mixes measures of activity and of outcome.', 'A good set of personal goals counts activity only.', 'Counting calls alone rewards effort that may lead nowhere.'),
];
const goalTf = tfTemplate({ id: 'S03.tf-goals', conceptId: 'c8', difficulty: 'medium', facts: GOALS, hints: ['Keep SMART (wording of one goal) and FAST (living with goals) apart.'] });
const goalStatements = statementsTemplate({ id: 'S03.statements-on-goals', conceptId: 'c8', difficulty: 'complex', about: 'goals of employees', facts: GOALS, hints: ['Spell out SMART and FAST letter by letter.'] });

export const changeTemplates: Template[] = atTwoMarks([lewin, kotter, order, changeStatements, words, adkar, resist, measures, personal, fast, goalTf, goalStatements]);
