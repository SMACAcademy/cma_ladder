/**
 * B02 Types of communication and barriers: the topic pack. "Verbal" is taught as communication in words,
 * spoken or written, and "oral" as spoken words only.
 */
import { cardsLevel, definePack, lessonLevel, questionLevel } from '../pack';
import type { Concept, LessonBlock } from '../types';
import { packTools } from './B01.kit';

const T = 'B02';
const { card, hand, check, hwIds } = packTools(T);

const concepts: Concept[] = [
  { id: 'c1', title: 'Oral, written and non-verbal', oneLiner: 'Speech is quick and brings a reply at once; writing leaves a record; non-verbal signs carry meaning without words.', links: ['c2', 'c3'] },
  { id: 'c2', title: 'The codes of non-verbal communication', oneLiner: 'Kinesics (body), haptics (touch), proxemics (space), chronemics (time), paralanguage (voice) and artifacts (appearance).', links: ['c1'] },
  { id: 'c3', title: 'Formal channels and the grapevine', oneLiner: 'Formal messages follow the chain of command; the grapevine follows friendship, fast but unreliable, in four kinds of chain.', links: ['c1', 'c4'] },
  { id: 'c4', title: 'The direction of flow', oneLiner: 'Down or up a reporting line is vertical; between equals is horizontal; across levels and departments is diagonal.', links: ['c3', 'c5'] },
  { id: 'c5', title: 'Barriers to communication', oneLiner: 'Physical (surroundings), semantic (words), psychological (mind) and organisational (rules and levels).', links: ['c4', 'c6'] },
  { id: 'c6', title: 'Removing the barriers', oneLiner: 'Name the barrier first, then use the cure that fits it, and check the result through feedback.', links: ['c5', 'c7'] },
  { id: 'c7', title: 'Listening', oneLiner: 'Hearing receives sound; listening is a conscious effort to understand, without having to agree.', links: ['c6'] },
];

const lessonChecks = [
  check({
    n: 1, concept: 'c4', difficulty: 'easy', at: 'd',
    text: 'The accounts manager asks a junior storekeeper directly for a stock figure. The storekeeper reports to the stores manager. What is the direction of this communication?',
    answer: 'Diagonal',
    wrong: [
      ['Downward', 'Looked only at the difference in rank.', 'Downward needs a reporting line between the two, and there is none here.'],
      ['Horizontal', 'Looked only at the difference in department.', 'The two are not at the same level.'],
      ['Upward', 'Reversed the ranks.', 'The accounts manager is senior to the storekeeper.'],
    ],
    hint: 'Same level? Same line?',
    why: 'They differ in level and in department and have no reporting link, so the flow is diagonal.',
  }),
  check({
    n: 2, concept: 'c5', difficulty: 'easy', at: 'a',
    text: 'A doctor tells a patient “your BP is labile”, and the patient goes home puzzled. What type of barrier is this?',
    answer: 'Semantic',
    wrong: [
      ['Psychological', 'Took a puzzled patient for an unwilling one.', 'The patient wanted to understand but did not know the word.'],
      ['Physical', 'Took not understanding for not hearing.', 'Nothing disturbed the sound.'],
      ['Organisational', 'Looked for a rule.', 'No rule or level caused the trouble.'],
    ],
    hint: 'What exactly did the patient not understand?',
    why: 'The trouble is a word the listener does not know, so the barrier is in the language: a semantic barrier.',
  }),
];

const lesson: LessonBlock[] = [
  {
    type: 'text',
    md: [
      '**With words or without**',
      'Verbal communication uses words. Spoken words are oral communication; written words are written communication. Some texts use “verbal” in a narrow sense, for spoken words only, and list written communication beside it. In either sense writing is never non-verbal, and here “verbal” covers both. Speech is quick and the reply comes at once, but an ordinary talk leaves no record. Writing is slower, but it can be kept, checked and shown as evidence.',
      '',
      'Non-verbal communication uses no words. Its codes have names worth learning, because the exam asks for them:',
      '- Kinesics: body movement, posture and expression',
      '- Haptics: touch',
      '- Proxemics: distance and space',
      '- Chronemics: time',
      '- Paralanguage: volume, pitch and tone of voice',
      '- Artifacts: clothes, badges and appearance',
      '',
      'Signs may also be visual, such as a traffic light, or audio, such as a siren.',
    ].join('\n'),
  },
  {
    type: 'table',
    table: {
      caption: 'Formal communication and the grapevine',
      head: ['Point', 'Formal', 'Grapevine'],
      rows: [
        ['Origin', 'Set up by the organisation', 'Grows out of social contact'],
        ['Route', 'Chain of command', 'Any direction, across levels'],
        ['Speed', 'Slower', 'Faster'],
        ['Record', 'Usually kept', 'Usually none'],
        ['Reliability', 'Source is known', 'May turn into rumour'],
      ],
    },
  },
  {
    type: 'text',
    md: [
      '**How news travels on the grapevine**',
      'Look at how each teller picks the listeners. One to one along a line: single strand. One person to everyone: gossip. By chance: probability. A few chosen and trusted people, who tell a few of their own: cluster.',
      '',
      '**Which way does it flow?**',
      'Ask two questions. Are the two people at the same level? If yes, it is horizontal, also called lateral. If no, does one report to the other? If yes, it is vertical: downward from the senior, upward from the subordinate. If there is no reporting line and they are in different departments, it is diagonal, also called crosswise.',
    ].join('\n'),
  },
  { type: 'check', question: lessonChecks[0]! },
  {
    type: 'steps',
    title: 'Worked example: name the barrier, then cure it',
    steps: [
      { title: 'The facts', md: 'At Kaveri Pumps, a safety officer reads a two-hour circular in technical English over a crackling speaker. Workers who speak Tamil at home look blank, and one has already decided that “safety talks are useless”.' },
      { title: 'Physical', md: 'The crackling speaker is in the equipment. Cure: repair it or speak in a quiet hall.' },
      { title: 'Semantic', md: 'Technical English is in the words. Cure: plain words, in Tamil.' },
      { title: 'Psychological', md: 'The made-up mind and the tired listeners are in the mind. Cure: show why it matters, and split two hours into short sessions.' },
      { title: 'Check', md: 'Ask two workers to show the drill. Their action is feedback: it proves what was understood.' },
      { title: 'The slip to avoid', md: 'Speaking louder cures only the first barrier. A word that is not known stays unknown at any volume.' },
    ],
  },
  {
    type: 'why',
    md: [
      '**Why do organisations themselves become barriers?**',
      'Rules and levels exist to keep order, but each one adds a stop on the road. A query that must pass through six desks arrives late and changed. A junior who fears a superior hides bad news, so the top hears only good news. The cure is not to remove all rules. It is to let departments deal with each other directly on routine matters, and to give staff a safe way to speak up, such as an ombudsperson who takes their concerns to top management.',
    ].join('\n'),
  },
  { type: 'check', question: lessonChecks[1]! },
  {
    type: 'text',
    md: [
      '**Listening closes the loop**',
      'Hearing happens by itself; listening takes effort. An active listener attends, asks, and says the point back: “So you need the parts by Friday?” That is not agreement. It is a check on meaning.',
      '',
      'Three habits spoil listening: planning the reply while the other person speaks, judging before the end (premature evaluation), and letting one trait of the speaker colour everything (the halo effect).',
    ].join('\n'),
  },
];

const cards = [
  card(1, 'c1', 'Verbal, oral and written: what is the difference?', 'Verbal means in words. Oral is the spoken part of it and written is the other part. Non-verbal uses no words. Some texts say “verbal” and mean spoken only, so see whether “written” is listed separately.', 'An email is verbal and written; a phone call is verbal and oral; a nod is non-verbal.', 'Calling an email non-verbal because nobody speaks.'),
  card(2, 'c1', 'When is writing the better medium?', 'When you need a record, exact figures, the same words for many readers, or time for the reader to think.', 'A price list for 300 dealers.', 'Choosing writing in an emergency, where speed matters most.'),
  card(3, 'c1', 'When is speech the better medium?', 'When you need a quick answer, want to clear doubts on the spot or must act at once.', 'Shouting a warning when a crate slips.', 'Relying on a phone call for terms that may be disputed later.'),
  card(4, 'c2', 'Kinesics and haptics', 'Kinesics is body language: gesture, posture, expression. Haptics is touch.', 'A nod is kinesics; a pat on the back is haptics.', 'Calling a pat on the back kinesics. Touch has its own name.'),
  card(5, 'c2', 'Proxemics and chronemics', 'Proxemics is the use of space and distance. Chronemics is the use of time.', 'Sitting close is proxemics; coming early is chronemics.', 'Swapping them. “Prox” is as in “proximity”; “chron” is as in “chronology”.'),
  card(6, 'c2', 'Paralanguage and artifacts', 'Paralanguage is how words are spoken: volume, pitch, tone. Artifacts are clothes, badges and other parts of appearance.', 'A flat “fine” that means “not fine” is paralanguage; a formal suit is an artifact.', 'Taking tone of voice as verbal. The words are verbal; the tone is not.'),
  card(7, 'c3', 'Formal communication', 'Official messages along routes fixed by the organisation. Reliable and recorded, but slow when there are many levels.', 'A transfer order from the personnel department.', 'Thinking formal always means written. A formal meeting is spoken.'),
  card(8, 'c3', 'The grapevine', 'Informal communication that grows out of social contact. Fast and free, but it can spread rumours and leaves no record.', 'News of a new canteen heard at the tea stall.', 'Thinking the grapevine is always false or can be banned.'),
  card(9, 'c3', 'Four grapevine chains', 'Single strand: one tells one. Gossip: one tells all. Probability: at random. Cluster: a few trusted people tell a few more.', 'Three close friends are told and two of them tell their own friends: a cluster.', 'Mixing up cluster (chosen listeners) and probability (chance listeners).'),
  card(10, 'c4', 'Downward and upward communication', 'Downward: senior to subordinate, such as orders and policies. Upward: subordinate to senior, such as reports, suggestions and complaints. Both are vertical.', 'A target for the week goes down; a progress report goes up.', 'Naming the direction by who is more important and not by who is sending.'),
  card(11, 'c4', 'Horizontal communication', 'Between people at the same level, in one department or two. It is also called lateral.', 'Two foremen of equal rank share a crane.', 'Thinking that different departments make it diagonal. Equal rank makes it horizontal.'),
  card(12, 'c4', 'Diagonal communication', 'Between different levels of different departments, outside the reporting line. It is also called crosswise. It is quick but may leave a superior feeling bypassed.', 'The finance head phones a production foreman.', 'Calling it downward because one person is senior.'),
  card(13, 'c5', 'Four types of barrier', 'Physical: surroundings, distance, equipment. Semantic: language. Psychological: emotions, prejudice, inattention. Organisational: rules, levels, structure.', 'A dead line is physical; jargon is semantic; anger is psychological; six approvals are organisational.', 'Calling every misunderstanding psychological.'),
  card(14, 'c5', 'Halo effect', 'Letting one trait of a person colour the judgement of everything else about that person.', 'A fluent speaker is assumed to be good at accounts as well.', 'Thinking it means praising someone who deserves it.'),
  card(15, 'c5', 'Information overload', 'More is given at one time than a person can take in, so the main point is lost. It is treated as a psychological barrier.', '140 slides in one hour.', 'Trying to cure it by adding more explanation.'),
  card(16, 'c6', 'Matching the cure to the barrier', 'Noise: change the place or the equipment. Unknown words: plain language or a translator. Strong feelings: pause first. Too many levels: allow direct contact.', 'Speaking louder helps with noise but not with jargon.', 'Using one cure for every barrier.'),
  card(17, 'c6', 'Checking that a message was understood', 'Ask the receiver to say it back or to act on it. That response is the feedback you need.', '“Please tell me how you will pack it.”', 'Accepting a polite “yes” as proof of understanding.'),
  card(18, 'c7', 'Hearing and listening', 'Hearing is receiving sound. Listening is a conscious effort to understand, including tone and gesture.', 'You hear a radio in the next room but do not take in the news.', 'Thinking a listener must agree with the speaker.'),
  card(19, 'c7', 'Signs of active listening', 'Attend, do not interrupt, ask questions, and restate the point in your own words.', '“So the part arrived broken, is that right?”', 'Planning a reply while the other person is still speaking.'),
];

const handwritten = [
  hand({
    n: 1, concept: 'c4', difficulty: 'medium', at: 'b',
    text: 'At Nilgiri Foods, the packing supervisor and the transport supervisor are of equal rank but in different departments. They agree on a loading time. A learner calls this diagonal “because two departments are involved”. What is the right direction, and why?',
    answer: 'Horizontal, because the two are at the same level',
    wrong: [
      ['Diagonal, because the two are in different departments', 'Looked only at the departments.', 'Diagonal needs a difference in level as well.'],
      ['Downward, because the time binds the workers below', 'Looked at who is affected later.', 'The direction depends on who is talking to whom.'],
      ['Upward, because both will report it later', 'Looked at a later message.', 'A later report would be a separate message.'],
    ],
    hint: 'Compare the levels first.',
    why: 'Equal rank makes it horizontal, or lateral, whether the departments are the same or different.',
  }),
  hand({
    n: 2, concept: 'c5', difficulty: 'medium', at: 'c',
    text: 'An office manager writes, “We will table the proposal on Monday.” The head office takes this as “put it up for discussion”, but the overseas partner takes it as “put it aside”. Everyone reads the email carefully and calmly. Which barrier is this?',
    answer: 'Semantic, because one word has two meanings',
    wrong: [
      ['Psychological, because the partner is prejudiced', 'Added a fact that is not given.', 'Everyone read it carefully and calmly.'],
      ['Physical, because the partner is far away', 'Blamed the distance.', 'The email arrived; its word was understood in two ways.'],
      ['Organisational, because two offices are involved', 'Blamed the structure.', 'No rule or level caused the trouble.'],
    ],
    hint: 'What differs between the two readers?',
    why: '“Table” has opposite meanings for the two readers. A fault in the meaning of words is a semantic barrier.',
  }),
  hand({
    n: 3, concept: 'c3', difficulty: 'medium', at: 'a',
    text: 'Rumours of job losses spread at Tapti Plastics. The managing director wants to act on the grapevine in the way that works best. Which step is it?',
    answer: 'Give the full facts early through official channels',
    wrong: [
      ['Issue an order banning all informal talk', 'Thought the grapevine can be banned.', 'People will go on talking, and a ban makes the rumour look true.'],
      ['Say nothing until the rumour dies', 'Left the gap unfilled.', 'Silence feeds a rumour.'],
      ['Start a second rumour to confuse the first', 'Used the weak channel to cure itself.', 'It destroys trust in management.'],
    ],
    hint: 'What makes people turn to rumours?',
    why: 'Rumours fill a gap in information. Prompt facts from a known source close the gap.',
  }),
  hand({
    n: 4, concept: 'c2', difficulty: 'complex', at: 'd',
    text: 'During an interview Arjun (1) sits very close to the panel, (2) speaks in a trembling voice and (3) wears a creased shirt. Which codes of non-verbal communication are these, in order?',
    answer: 'Proxemics, paralanguage, artifacts',
    wrong: [
      ['Proxemics, kinesics, artifacts', 'Took the voice for body language.', 'The way words are spoken is paralanguage.'],
      ['Haptics, paralanguage, artifacts', 'Took closeness for touch.', 'Sitting close is about space; no one is touched.'],
      ['Chronemics, paralanguage, kinesics', 'Took space for time and dress for movement.', 'Distance is proxemics and clothing is an artifact.'],
    ],
    hint: 'Space, voice, dress: which name goes with each?',
    why: 'Distance is proxemics, a trembling voice is paralanguage and clothing is an artifact.',
  }),
  hand({
    n: 5, concept: 'c6', difficulty: 'complex', at: 'c',
    text: 'After a merger, clerks of Aravali Cycles still send each query through the old seven-step route. The language is plain, the phones work and nobody is upset, yet replies take three weeks. Which change deals with the cause?',
    answer: 'Shortening the route for routine queries',
    wrong: [
      ['Training the clerks to write more simply', 'Cured a semantic barrier that is not there.', 'The facts say that the language is plain.'],
      ['Buying new phones for every desk', 'Cured a physical barrier that is not there.', 'The facts say that the phones work.'],
      ['Holding a session on handling stress', 'Cured a psychological barrier that is not there.', 'The facts say that nobody is upset.'],
    ],
    hint: 'Strike out the barriers that the facts rule out.',
    why: 'Only the route is left as a cause. It is an organisational barrier, so the procedure has to change.',
  }),
];

const ladder = [
  lessonLevel(T, 1, 'Lesson: routes, signs and obstacles'),
  cardsLevel(T, 2, 'Cards: codes, chains, flows and barriers'),
  questionLevel(T, 3, 'recognition', 'Name the type', 8, 0.8, { templateIds: ['B02.nonverbal-code', 'B02.grapevine-chain', 'B02.flow-direction', 'B02.barrier-type'] }),
  questionLevel(T, 4, 'practice', 'First practice', 8, 0.7, { kinds: ['mcq'], difficulty: ['easy'] }),
  questionLevel(T, 5, 'guided', 'Guided practice', 8, 0.7, { kinds: ['mcq'], difficulty: ['medium'], handwrittenIds: hwIds(1, 3) }, { hintsOpen: true }),
  questionLevel(T, 6, 'medium', 'Barriers and cures', 10, 0.7, { templateIds: ['B02.flow-at-work', 'B02.named-barrier', 'B02.barrier-remedy', 'B02.listening-facts'], handwrittenIds: hwIds(2) }),
  questionLevel(T, 7, 'complex', 'Match and judge', 10, 0.7, { kinds: ['mcq'], difficulty: ['complex'], handwrittenIds: hwIds(4, 5) }),
  questionLevel(T, 8, 'mixed', 'Mixed review', 12, 0.7, { kinds: ['mcq'], difficulty: ['easy', 'medium', 'complex'], handwrittenIds: hwIds(2, 4) }),
  questionLevel(T, 9, 'challenge', 'Challenge: exam pace', 15, 0.6, { kinds: ['mcq'], difficulty: ['medium', 'complex'] }, { timerSeconds: 72 }),
];

const glossary = [
  { term: 'Verbal communication', definition: 'Communication in words, spoken or written.' },
  { term: 'Kinesics', definition: 'Body language: gestures, posture and facial expression.' },
  { term: 'Haptics', definition: 'Communication by touch.' },
  { term: 'Proxemics', definition: 'The use of distance and space in communication.' },
  { term: 'Chronemics', definition: 'The use of time in communication.' },
  { term: 'Paralanguage', definition: 'The volume, pitch and tone in which words are spoken; also called vocalics.' },
  { term: 'Artifacts', definition: 'Clothes, ornaments and other parts of appearance that carry a meaning.' },
  { term: 'Grapevine', definition: 'Informal communication that grows out of social contact at work.' },
  { term: 'Chain of command', definition: 'The line of authority from the top level to the bottom level.' },
  { term: 'Lateral communication', definition: 'Communication between people at the same level; the same as horizontal.' },
  { term: 'Crosswise communication', definition: 'Another name for diagonal communication.' },
  { term: 'Ombudsperson', definition: 'A person appointed to carry employees’ concerns to top management.' },
  { term: 'Semantic barrier', definition: 'A barrier caused by words that the two sides understand differently or not at all.' },
  { term: 'Jargon', definition: 'The special language of a trade, unknown to outsiders.' },
  { term: 'Halo effect', definition: 'One trait of a person colouring the judgement of all the rest.' },
];

export const pack = definePack({
  topic: {
    id: T,
    courseId: 'P01',
    unitId: 'P01-M5',
    unitTitle: 'Business communication',
    title: 'Types of communication and barriers',
    summary: 'Oral, written and non-verbal communication, formal channels and the grapevine, the four directions of flow, the four types of barrier and their cures, and active listening.',
  },
  concepts,
  lesson,
  cards,
  handwritten,
  ladder,
  glossary,
});
