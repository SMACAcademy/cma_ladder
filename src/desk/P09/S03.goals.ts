/** S03.d2: the goals of one employee against the aim of the firm; then why to align them, SMART and FAST, or management by objectives. */
import { OWN_FIGURES, sceneUnit, type Part } from './S01.kit';

interface Job {
  name: string;
  who: string;
  opening: string;
  /** The activity that is counted, and an outcome goal to put beside it. */
  act: string;
  out: string;
  /** How the present goals work against the aim, and a goal that fits. */
  clash: string;
  fit: string;
  /** What suffers for lack of a goal on quality, and such a goal. */
  quality: string;
  qGoal: string;
  /** A goal for learning. */
  learn: string;
  /** What this person would see and do if the goals fitted. */
  sees: string;
  first: string;
  team: string;
  /** SMART: one goal in full, and what FAST would add. */
  smart: string;
  fast: string;
}

const JOBS: Job[] = [
  {
    name: 'Ganga Pumps', who: 'Farida, who sells pumps', opening: 'Ganga Pumps wants buyers to stay for many years. Farida sells its pumps. The only goal is 60 visits a week. Many visits last five minutes, old buyers wait in vain for advice, and wrong pumps are sold. The goal was laid down in January and has not been spoken of since.',
    act: '60 visits a week', out: 'sales of ₹ 5 lakh a month', clash: 'the hunt for visits leaves no time for old buyers', fit: 'keep 90% of last year’s buyers', quality: 'wrong pumps are sold in haste', qGoal: 'no more than two pumps in a hundred returned as unsuitable', learn: 'take a course on solar pumps by June',
    sees: 'that each buyer who stays is a step towards the aim of the firm', first: 'the call of an old buyer comes before a quick visit to a stranger', team: 'sellers pass on to one another what they know of a buyer',
    smart: '“Keep 45 of my 50 buyers of last year until 31 March”', fast: 'a talk about lost and kept buyers every two weeks, with a list that all sellers can see',
  },
  {
    name: 'Sahyadri Calls', who: 'Imran, who answers calls', opening: 'Sahyadri Calls wants its clients’ customers to be content. Imran answers calls there. The only goal is 100 calls a day. So calls are cut short, callers ring three times for the same matter, and wrong advice is given. The goal was handed out in writing a year ago, and nobody has asked about it again.',
    act: '100 calls a day', out: 'four callers in five helped at the first call', clash: 'to reach the number, callers are sent away before they have been helped', fit: 'fewer than one caller in ten rings again within a week', quality: 'wrong advice is given in haste', qGoal: 'at least 95 right answers in a check of 100 calls', learn: 'learn the program for bills by May',
    sees: 'that a caller who has been helped is what the firm lives on', first: 'a hard case is solved before the next call is taken', team: 'colleagues share good answers instead of guarding their numbers',
    smart: '“Solve 80 of 100 cases at the first call by the end of June”', fast: 'a short talk each week about cases that went wrong, with the results of all teams on a board',
  },
  {
    name: 'Godavari Looms', who: 'Lakshmi, who weaves', opening: 'Godavari Looms wants to be known for faultless cloth. Lakshmi weaves there. The only goal is 14 hours of loom time in two days. The loom runs even when a thread is broken, faults are hidden, and good cloth has to be sorted out later. The goal has hung on the wall for three years.',
    act: '14 hours of loom time in two days', out: '60 metres of good cloth a day', clash: 'the loom is kept running although faultless cloth is wanted', fit: 'stop the loom at each fault and note the cause', quality: 'faults are hidden and found only later', qGoal: 'fewer than two faults in 100 metres', learn: 'learn to set a pattern by hand by autumn',
    sees: 'that each faultless metre builds the name of the firm', first: 'a broken thread is mended before the loom goes on', team: 'weavers warn the next shift of a loom that causes faults',
    smart: '“Bring faults down from five to two in 100 metres by 30 September”', fast: 'a look at the faults with the foreman each week, and a chart that every weaver can read',
  },
  {
    name: 'Meru Schools', who: 'Daniel, who teaches mathematics', opening: 'Meru Schools wants weak pupils to catch up. Daniel teaches mathematics there. The only goal is to finish 20 chapters by March. Lessons rush ahead, the weak ones give up, and exercise books are not corrected. The goal was set by the office, and the teacher heard of it from a notice.',
    act: '20 chapters by March', out: 'nine pupils in ten pass the test in March', clash: 'the rush through the chapters leaves the weak ones behind', fit: 'the ten weakest pupils gain 15 marks each', quality: 'exercise books are not corrected', qGoal: 'each book corrected within a week', learn: 'spend five days with a teacher for slow learners',
    sees: 'that each weak pupil who catches up is what the school is for', first: 'a chapter that was not understood is repeated before the next one', team: 'teachers tell each other what helped a weak pupil',
    smart: '“Bring 27 of 30 pupils above 40 marks in the test of March”', fast: 'a talk about the weakest pupils every month, and goals that all teachers know of one another',
  },
  {
    name: 'Sutlej Clinics', who: 'Doctor Menon', opening: 'Sutlej Clinics wants patients to need fewer second visits. Doctor Menon works there. The only goal is 50 patients a day. Talks last four minutes, many patients return with the same pain, and notes are full of gaps. The goal comes from the head office, and there has never been a talk about it.',
    act: '50 patients a day', out: 'three patients in four free of pain within a week', clash: 'short talks lead to the very second visits that the clinics want to avoid', fit: 'fewer than one patient in ten comes back with the same pain', quality: 'notes are full of gaps', qGoal: 'complete notes for each patient', learn: 'attend a course on pain in children before December',
    sees: 'that a patient who need not return is a success', first: 'a hard case gets twenty minutes, even if others have to wait', team: 'doctors ask each other for advice instead of comparing numbers',
    smart: '“Lower second visits from 20 to 10 in 100 patients by 31 December”', fast: 'a case talk each fortnight, with figures of all doctors open to one another',
  },
  {
    name: 'Kosi Foods', who: 'Meena, who buys vegetables', opening: 'Kosi Foods wants to be known for fresh soup. Meena buys its vegetables. The only goal is to ask for eight offers for each purchase. The cheapest offer wins, often for goods that are three days old, and the cooks throw much of them away. The goal was set by a former head and never questioned.',
    act: 'eight offers for each purchase', out: 'nine deliveries in ten accepted by the cooks', clash: 'the cheapest goods are often three days old, though the firm lives on freshness', fit: 'vegetables no older than one day', quality: 'much is thrown away by the cooks', qGoal: 'less than 4% thrown away', learn: 'spend a week with growers to learn how freshness is judged',
    sees: 'that each fresh basket makes the name of the soup', first: 'a fresh delivery comes before a further offer', team: 'buyer and cooks plan the week together',
    smart: '“Bring waste of vegetables down from 12% to 4% by 31 July”', fast: 'a talk with the cooks each Monday, with the waste of each kitchen on a board',
  },
];

const improve = (j: Job): Part => ({
  ask: `(a) Look at the goals of ${j.who}. Show four weaknesses and suggest a goal or a step for each. You may assume figures. (4 marks)`,
  title: '(a) Four weaknesses and their remedies',
  points: [
    `**Activity only.** “${j.act.charAt(0).toUpperCase()}${j.act.slice(1)}” counts what a person does and not what comes of it. An outcome-based goal should stand beside it, for example ${j.out}.`,
    `**No link with the aim of the firm.** Here ${j.clash}. A fitting goal would be: ${j.fit}.`,
    `**Quality is missing.** What is not measured suffers, and here ${j.quality}. A suitable goal would be: ${j.qGoal}.`,
    `**No review and no learning.** The goal was never talked about. Goals should be reviewed at regular times, and one of them should serve the growth of the person, for example: ${j.learn}.`,
  ],
  guide: ['Activity-based only: add an outcome-based goal', 'No link with the aim of the firm: goal that fits', 'Quality missing: goal for quality', 'No review, no development: regular talks and a goal for learning'],
});

const reasons = (j: Job): Part => ({
  ask: '(b) Give three reasons why the goals of a person should be aligned with those of the organisation, with reference to this case. (3 marks)',
  title: '(b) Why goals should be aligned',
  points: [
    `**Motivation and responsibility.** People stay keen if they can see what their work brings about. In this job one would see ${j.sees}.`,
    `**Priorities.** Whoever knows the aim can decide what comes first without asking. Here it would be clear that ${j.first}.`,
    `**Working together.** Goals with the same root make it worthwhile to help each other. Here this could mean that ${j.team}.`,
  ],
  guide: ['Motivation and accountability, with the case', 'Setting priorities, with the case', 'Collaboration and cohesion, with the case'],
});

const smartFast = (j: Job): Part => ({
  ask: '(b) Compare the SMART and the FAST approach to goals. Word one SMART goal for this case and say what FAST would add. (3 marks)',
  title: '(b) SMART and FAST',
  points: [
    `**SMART** checks the wording of one goal: specific, measurable, attainable, relevant and time-bound. An example for this case is ${j.smart}.`,
    '**FAST** is about how an organisation lives with its goals: they are frequently discussed, ambitious, specific and transparent. It warns against goals that lie in a drawer or are set low to be safe.',
    `**What FAST would add here.** The goal would be kept alive and open to others, for example by ${j.fast}. The two approaches can be used together, as both ask for specific goals.`,
  ],
  guide: ['SMART spelt out, with a goal that meets all five', 'FAST spelt out, with its purpose', 'What FAST adds in the case, such as regular talks and openness'],
});

const agreed = (j: Job): Part => ({
  ask: `(b) How would “management by objectives” change the way in which goals are set and used at ${j.name}? Give three points. (3 marks)`,
  title: '(b) Management by objectives',
  points: [
    `**Goals are agreed.** Superior and employee work them out together, starting from the aim of the firm. So far there is one goal from above: ${j.act}.`,
    `**A few goals, in writing.** About five to seven goals are written down and signed by both sides. One of them could be ${j.smart}.`,
    '**Results are reviewed and judged by the goals.** During the year both look at the progress and correct the course. At the end, the results are measured by what was agreed and not by personal liking.',
  ],
  guide: ['Agreement between superior and employee', 'A few written goals, with an example', 'Review during the year and appraisal by the goals'],
});

export const goalsUnit = sceneUnit<Job>('S03', 2, {
  title: 'The goals of one employee',
  asks: 'Four weaknesses of a person’s goals and their remedies, then three points on alignment, on SMART and FAST or on management by objectives',
  convention: OWN_FIGURES,
  scenes: JOBS,
  opening: (j) => j.opening,
  first: improve,
  seconds: [reasons, smartFast, agreed],
  own: (j) => [j.out, j.clash, j.quality, j.learn],
  watch: [
    'Do not blame the employee. The person does what the goal asks for. The goal is at fault.',
    'An outcome is what comes of the work. “More visits” is only more activity.',
    'Your own figures are welcome if they are clear and within reach.',
  ],
});
