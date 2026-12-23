/** B02 banks: media, non-verbal codes, formal and informal flow, directions, barriers and listening. */
import type { Category, Claim, Examples, Facts, Item, Scene } from './B01.kit';

// ---------------------------------------------------------------- c1: verbal, written and non-verbal

export const MEDIA_ITEMS: Item[] = [
  {
    q: '{f} needs proof, a year from now, of exactly what it told a supplier. Which medium meets this need?',
    a: 'A letter, because it leaves a permanent record',
    w: [
      ['A phone call, because it is quick', 'Looked at speed, not at proof.', 'An ordinary call leaves nothing to show later.'],
      ['A face-to-face talk, because it is friendly', 'Looked at warmth, not at proof.', 'The words of a talk can be disputed later.'],
      ['A nod at a meeting, because all can see it', 'Took a gesture for a record.', 'A nod leaves no lasting record of the terms.'],
    ],
    e: 'Written communication leaves a record that can be produced later.',
    h: 'What will still exist after a year?',
  },
  {
    q: 'A fire starts in the packing room of {f}. Why is a written memo the wrong medium for the warning?',
    a: 'It is too slow for an emergency',
    w: [
      ['It leaves no record', 'Reversed a strength of writing.', 'A memo does leave a record; the trouble is the time it takes.'],
      ['It cannot be sent to many people', 'Reversed a strength of writing.', 'A memo can go to everyone; the trouble is the time it takes.'],
      ['It cannot carry an instruction', 'Overlooked what memos are for.', 'Memos often carry instructions; the trouble is the time it takes.'],
    ],
    e: 'Writing, sending and reading take time. In an emergency a spoken warning or an alarm works at once.',
    h: 'What matters most when there is a fire?',
  },
  {
    q: 'During a talk {p} sees puzzled faces and explains the point again at once. Which strength of face-to-face oral communication does this show?',
    a: 'Feedback comes immediately',
    w: [
      ['A permanent record is kept', 'Gave speech a strength of writing.', 'Unless it is recorded, speech leaves no permanent record.'],
      ['The receiver has days to think', 'Gave speech a strength of writing.', 'A listener has to follow at the speaker’s pace.'],
      ['Long tables of figures are easy to follow', 'Gave speech a strength of writing.', 'Long lists of figures are hard to follow by ear.'],
    ],
    e: 'In a face-to-face talk the speaker sees the response and can clear a doubt on the spot.',
    h: 'What told the speaker to explain again?',
  },
  {
    q: 'Which of these is verbal communication, meaning communication in words, whether spoken or written?',
    a: 'A printed price list with item names',
    w: [
      ['A pat on the shoulder', 'Took touch for words.', 'Touch is non-verbal: no word is used.'],
      ['A raised thumb', 'Took a gesture for words.', 'A gesture is non-verbal.'],
      ['A siren on a passing ambulance van', 'Took any sound for words.', 'A siren is an audio sign and uses no words.'],
    ],
    e: 'The list uses words, so it is verbal, although nobody speaks.',
    h: 'Look for words, not for sound.',
  },
  {
    q: 'Which of these is non-verbal communication?',
    a: 'A red traffic light',
    w: [
      ['A text message', 'Took silence for absence of words.', 'A text message is in words, so it is verbal.'],
      ['A recorded speech', 'Took a recording for a sign.', 'The speech is in words, so it is verbal.'],
      ['A handwritten note', 'Took writing for non-verbal.', 'Writing uses words, so it is verbal.'],
    ],
    e: 'The light gives its message by colour, with no word used.',
    h: 'Which one uses no words at all?',
  },
  {
    q: '{p} says “I am not angry” in a sharp voice with clenched fists. {q} believes the fists and the voice. What does this show?',
    a: 'Non-verbal signals can contradict the words',
    w: [
      ['Non-verbal signals always repeat the words', 'Ruled out a clash between the two.', 'Here the voice and the fists say the opposite of the words.'],
      ['Only written words can be trusted', 'Drew a rule that does not follow.', 'Nothing here is about writing.'],
      ['Tone of voice carries no meaning', 'Ignored the voice.', 'The sharp voice is part of what {q} believed.'],
    ],
    e: 'Body language and tone can support words or contradict them, and people often trust them more.',
    h: 'Do the words and the body agree?',
  },
  {
    q: 'A warning siren tells workers at {f} to leave the building. What kind of non-verbal sign is it?',
    a: 'An audio sign',
    w: [
      ['A visual sign', 'Mixed up the ear and the eye.', 'A siren is heard, not seen.'],
      ['A sign by touch', 'Chose the wrong sense.', 'A siren is heard, not felt by touch.'],
      ['A verbal sign', 'Took sound for words.', 'A siren uses no words.'],
    ],
    e: 'Sirens, horns and alarms are audio signs: they give a meaning by sound without words.',
    h: 'Which sense picks it up?',
  },
  {
    q: '{p} wants 300 dealers to have the same table of 60 prices to refer to all year. Which medium suits this?',
    a: 'A written price circular',
    w: [
      ['A speech to the dealers', 'Overlooked how hard figures are to recall.', 'Nobody can hold 60 prices in mind from a speech.'],
      ['A phone call to each dealer', 'Overlooked the record needed.', 'Reading out 60 prices 300 times leaves no table to refer to.'],
      ['A talk at the tea stall', 'Chose an informal talk for exact data.', 'Figures passed on by talk are easily changed or forgotten.'],
    ],
    e: 'Writing suits figures, reaches many people in the same words and stays for later reference.',
    h: 'Figures, many people, later use.',
  },
];

export const ORAL: Facts = {
  about: 'oral communication',
  hint: 'Think of an ordinary talk that is not recorded.',
  yes: [
    ['It lets a doubt be cleared at once', 'The listener can ask and be answered on the spot.'],
    ['It usually leaves no record for later use', 'Unless recorded, spoken words are gone once said.'],
    ['It saves time when a quick answer is needed', 'Speaking and replying take moments.'],
    ['It depends on how well the listener listens', 'A spoken point missed by the listener is lost.'],
  ],
  no: [
    ['It gives better proof in a dispute than a letter', 'Gave speech a strength of writing.', 'Spoken words can be denied; a letter can be produced.'],
    ['It is the best way to pass on long tables of figures', 'Gave speech a strength of writing.', 'Long lists of figures need to be seen.'],
    ['It takes longer to get a reply than a letter does', 'Reversed the speed of reply.', 'In speech the reply comes at once.'],
    ['It includes notices and circulars', 'Put written forms under speech.', 'Notices and circulars are written.'],
  ],
};

export const WRITTEN: Facts = {
  about: 'written communication',
  hint: 'Think of a letter or a report.',
  yes: [
    ['It can serve as evidence later', 'The document can be produced to show what was said.'],
    ['It gives the reader time to think before replying', 'The reader can go back to it and answer later.'],
    ['It can carry the same words to many readers', 'Copies are identical, so everyone gets the same text.'],
    ['It suits statistical data and charts', 'Figures and charts need to be seen and checked.'],
  ],
  no: [
    ['It always brings an instant response', 'Gave writing a strength of speech.', 'A reader may answer much later, or not at all.'],
    ['It is the quickest medium in an emergency', 'Gave writing a strength of speech.', 'Writing and reading take time that an emergency does not allow.'],
    ['It is a form of non-verbal communication', 'Took “verbal” to mean only spoken.', 'Writing uses words, so it is verbal in the wide sense.'],
    ['It lets the writer see the reader’s face', 'Gave writing a strength of a face-to-face talk.', 'The writer is not there when the text is read.'],
  ],
};

export const NONVERBAL: Facts = {
  about: 'non-verbal communication',
  hint: 'It is communication without words.',
  yes: [
    ['It can support or contradict spoken words', 'A smile may back up a kind word; a frown may undo it.'],
    ['It includes posture, touch and tone of voice', 'These carry meaning although they are not words.'],
    ['It can be misread if the receiver does not know the sign', 'A sign works only when both sides share its meaning.'],
    ['It includes signs that are seen and signs that are heard', 'Traffic lights are seen and sirens are heard.'],
  ],
  no: [
    ['It includes emails, because nobody speaks', 'Took silence for the absence of words.', 'An email is written in words, so it is verbal.'],
    ['It is used only by people who cannot speak', 'Limited it to one group.', 'Everyone uses gestures, tone and expression.'],
    ['It means exactly the same in every country', 'Took signs to be universal.', 'Many gestures change meaning from place to place.'],
    ['It has no place in a business meeting', 'Kept it out of business.', 'Posture, eye contact and tone matter in every meeting.'],
  ],
};

// ---------------------------------------------------------------- c2: non-verbal codes

export const CODES: Category[] = [
  { id: 'kin', label: 'Kinesics', means: 'Kinesics is body language: gestures, posture and facial expression.', near: 'hap' },
  { id: 'hap', label: 'Haptics', means: 'Haptics is communication by touch.', near: 'kin' },
  { id: 'prox', label: 'Proxemics', means: 'Proxemics is the use of distance and space between people.', near: 'chron' },
  { id: 'chron', label: 'Chronemics', means: 'Chronemics is the use of time, such as being early or late.', near: 'prox' },
  { id: 'para', label: 'Paralanguage', means: 'Paralanguage is how words are spoken: volume, pitch and tone.', near: 'kin' },
  { id: 'art', label: 'Artifacts', means: 'Artifacts are clothes, ornaments and other things that make up appearance.', near: 'kin' },
];

export const CODE_SCENES: Scene[] = [
  ['{p} leans forward and nods while a customer speaks.', 'kin', 'Leaning and nodding are movements of the body.'],
  ['{p} folds both arms and frowns when the new rule is read out.', 'kin', 'Folded arms and a frown are posture and expression.'],
  ['{p} gives {q} a pat on the back for a finished audit.', 'hap', 'The praise is given by touch.'],
  ['{p} greets a visiting client with a firm handshake; think of the grip itself.', 'hap', 'The grip speaks by touch.', { key: 'prox', not: ['kin'] }],
  ['At a first meeting, {p} stands two metres from a stranger, but later stands close to an old friend. Think of the gap.', 'prox', 'The gap between people carries the meaning.'],
  ['The head of {f} has all chairs placed in a circle so that nobody sits far from the rest.', 'prox', 'Space is being used to show equality.'],
  ['{p} arrives ten minutes early for every client meeting, and clients take this as respect.', 'chron', 'The use of time carries the meaning.'],
  ['A manager keeps {p} waiting for an hour, and {p} takes it as a sign of low regard.', 'chron', 'Time spent waiting carries the meaning.'],
  ['{p} says “fine” in a low, flat voice, and {q} knows that it is not fine. Think of the voice.', 'para', 'The tone, not the word, carries the meaning.'],
  ['{p} raises the volume on one word so that the team notices the deadline.', 'para', 'Loudness is part of how words are spoken.'],
  ['{p} wears a dark formal suit to a bank meeting to look professional.', 'art', 'Clothing carries the meaning.'],
  ['Staff of {f} at a trade fair wear the same badge and jacket so that visitors can spot them.', 'art', 'The badge and the jacket are part of appearance.'],
];

export const CODE_EX: Examples = {
  kin: ['A shrug of the shoulders', 'A smile at a visitor', 'A thumb held up'],
  hap: ['A pat on the back', 'A hand laid on a friend’s arm'],
  prox: ['Standing an arm’s length away', 'Moving one’s chair closer'],
  chron: ['Turning up an hour late', 'Ending a meeting on the dot'],
  para: ['A rise in the pitch of voice', 'Speaking in a whisper'],
  art: ['A formal suit and tie', 'A company badge on a jacket'],
};

// ---------------------------------------------------------------- c3: formal, informal, grapevine

export const CHAINS: Category[] = [
  { id: 'single', label: 'Single strand chain', means: 'In a single strand chain each person tells just one other, like links in a line.', near: 'cluster' },
  { id: 'gossip', label: 'Gossip chain', means: 'In a gossip chain one person tells everyone around, without picking whom to tell.', near: 'prob' },
  { id: 'prob', label: 'Probability chain', means: 'In a probability chain people pass the news on at random, to whoever they happen to meet.', near: 'gossip' },
  { id: 'cluster', label: 'Cluster chain', means: 'In a cluster chain a person tells a few chosen, trusted people, and some of them do the same.', near: 'prob' },
];

export const CHAIN_SCENES: Scene[] = [
  ['{p} tells only {q}, who tells only one colleague, who tells only one more.', 'single', 'Each person tells one other.'],
  ['News of a transfer at {f} moves from desk to desk, each clerk telling just the next one.', 'single', 'The news passes along a line, one to one.'],
  ['By the sixth person a story has changed completely, because each heard it from only the one before.', 'single', 'One-to-one passing along a line is a single strand.'],
  ['{p} walks into the canteen and tells the whole room about a new canteen contract.', 'gossip', 'One person tells everyone, with no choice of listeners.'],
  ['One driver at {f} tells every other driver the same story about the new route.', 'gossip', 'One person is the source for all the rest.'],
  ['{p} announces to all the trainees in the hostel what was overheard in the office.', 'gossip', 'A single person spreads it to all.'],
  ['{p} mentions a mildly interesting bit of news to whoever shares the lift that day, and they do the same.', 'prob', 'The listeners are a matter of chance.'],
  ['News at {f} spreads by chance: people mention it to anyone they bump into and forget to tell the rest.', 'prob', 'Who hears it depends on chance.'],
  ['A piece of small news goes round with no pattern, passed on at random by those who hear it.', 'prob', 'Random passing is the mark of a probability chain.'],
  ['{p} tells three trusted friends about a planned merger, and two of them each tell a few they trust.', 'cluster', 'Listeners are chosen because they are trusted.'],
  ['At {f}, a secretary shares news with four close colleagues only; two of them then tell their own close friends.', 'cluster', 'Chosen groups form around each teller.'],
  ['News spreads through small circles of trusted people, each circle started by a member of the one before.', 'cluster', 'Circles of chosen people are clusters.'],
];

export const FORMAL: Facts = {
  about: 'formal communication',
  hint: 'Formal messages follow the lines laid down by the organisation.',
  yes: [
    ['It follows channels fixed by the organisation', 'Formal messages move along official routes.'],
    ['It can be slow when the chain of command is long', 'Each level takes time to pass the message on.'],
    ['It usually leaves documents that can be checked later', 'Official messages are normally recorded.'],
    ['It is more reliable than the grapevine', 'The source is known and answers for the message.'],
    ['It respects levels of authority', 'It moves along the chain of command.'],
  ],
  no: [
    ['It is also called the grapevine', 'Swapped formal with informal.', 'The grapevine is informal communication.'],
    ['It grows out of friendships at work', 'Gave it the origin of the grapevine.', 'It is set up by the organisation, not by friendship.'],
    ['It has no known source', 'Gave it a trait of rumour.', 'The sender of a formal message is known.'],
    ['It is always faster than informal communication', 'Reversed the speed of the two.', 'Informal news skips levels and is usually faster.'],
    ['It can only be spoken, never written', 'Limited it to one medium, and the wrong one.', 'Formal messages are often written.'],
  ],
};

export const INFORMAL: Facts = {
  about: 'the grapevine',
  hint: 'The grapevine is informal communication among people who know one another.',
  yes: [
    ['It grows out of social relations at work', 'People talk because they know one another, not because a chart says so.'],
    ['It can spread rumours', 'Nobody checks the news, so errors travel with it.'],
    ['It usually moves faster than official channels', 'It skips levels and needs no approval.'],
    ['It can show managers how staff feel', 'What people say informally shows their worries.'],
    ['It cuts across levels and departments', 'It follows friendship, not the organisation chart.'],
  ],
  no: [
    ['It is laid down in the organisation chart', 'Gave it the structure of formal communication.', 'No chart lays it down; it grows by itself.'],
    ['It always carries false news', 'Took “may be wrong” for “always wrong”.', 'Grapevine news is often partly or wholly true.'],
    ['It can be ended by a written order', 'Thought it can be banned.', 'It exists wherever people meet; it can be guided, not abolished.'],
    ['It leaves a clear paper trail', 'Gave it a strength of formal communication.', 'It is mostly spoken and leaves no record.'],
    ['It keeps secrets better than a sealed memo', 'Reversed its weak point.', 'Secrecy is hard to keep once news is on the grapevine.'],
  ],
};

// ---------------------------------------------------------------- c4: directions

export const FLOWS: Category[] = [
  { id: 'down', label: 'Downward', means: 'Downward communication goes from a senior to a subordinate in the same line.', near: 'up', low: 'downward communication' },
  { id: 'up', label: 'Upward', means: 'Upward communication goes from a subordinate to a senior in the same line.', near: 'down', low: 'upward communication' },
  { id: 'side', label: 'Horizontal', means: 'Horizontal (lateral) communication is between people at the same level.', near: 'diag', low: 'horizontal communication' },
  { id: 'diag', label: 'Diagonal', means: 'Diagonal (crosswise) communication is between different levels of different departments, outside the reporting line.', near: 'side', low: 'diagonal communication' },
];

export const FLOW_SCENES: Scene[] = [
  ['The plant manager of {f} gives the foremen of the plant their targets for the week.', 'down', 'A senior speaks to subordinates in the same line.'],
  ['The managing director of {f} issues a circular on leave rules to all employees.', 'down', 'It goes from the top to those below.'],
  ['{p}, a supervisor, explains a job to the workers who report to {p}.', 'down', 'It goes from a senior to those who report to that senior.'],
  ['{p}, a clerk, sends a monthly progress report to the officer {p} reports to.', 'up', 'It goes from a subordinate to a senior.'],
  ['Workers at {f} put ideas for saving power in a suggestion box read by the plant head.', 'up', 'Suggestions move up to a senior.'],
  ['{p} takes a complaint about overtime to {p}’s own supervisor.', 'up', 'A complaint goes up the reporting line.'],
  ['The purchase manager and the sales manager of {f}, who are of equal rank, agree on stock levels.', 'side', 'Both are at the same level.'],
  ['{p} and {q}, two foremen of the same rank, plan who will use the crane.', 'side', 'Both are at the same level.'],
  ['The production and finance vice-presidents of {f}, equal in rank, settle a dispute on costs.', 'side', 'Both are at the same level.'],
  ['The finance manager of {f} phones a foreman in production directly to ask about scrap.', 'diag', 'They differ in level and in department.'],
  ['{p}, a junior sales officer, writes straight to the head of the stores department about a delay.', 'diag', 'They differ in level and in department.'],
  ['The quality manager of {f} asks a junior clerk in accounts for an invoice, without going through the accounts manager.', 'diag', 'They differ in level and in department.'],
];

export const FLOW_FACTS: Facts = {
  about: 'the directions of communication in an organisation',
  hint: 'Picture the organisation chart and draw the arrow.',
  yes: [
    ['Vertical communication covers both upward and downward flow', 'Both run along the line between senior and subordinate.'],
    ['Lateral is another name for horizontal communication', 'Both words mean “between equals in level”.'],
    ['Reports, suggestions and complaints from staff flow upward', 'They go from subordinates to seniors.'],
    ['Diagonal communication may leave a superior feeling bypassed', 'It cuts across the reporting line, so the immediate superior may not be told.'],
    ['Orders and policies normally flow downward', 'They go from those in authority to those who carry them out.'],
    ['Diagonal communication is also called crosswise communication', 'It crosses both levels and departments.'],
  ],
  no: [
    ['Horizontal communication is between a manager and that manager’s own clerk', 'Mixed up horizontal with vertical.', 'A manager and a clerk are at different levels in one line, so it is vertical.'],
    ['Diagonal communication is between two people of equal rank', 'Mixed up diagonal with horizontal.', 'Equal rank means horizontal; diagonal crosses levels.'],
    ['A complaint to one’s supervisor is downward communication', 'Reversed the direction.', 'It goes from a subordinate to a senior, so it is upward.'],
    ['Upward communication is used to give orders', 'Reversed the direction.', 'Orders come down; reports and suggestions go up.'],
    ['Lateral communication always needs the approval of the board', 'Added a rule that does not exist.', 'People at the same level can deal with each other directly.'],
    ['An ombudsperson exists to pass orders down the line', 'Reversed the role.', 'An ombudsperson carries employees’ concerns to top management, which helps upward flow.'],
  ],
};

export const FLOW_ITEMS: Item[] = [
  {
    q: '{f} appoints an ombudsperson. What is this person’s main task in communication?',
    a: 'To carry employees’ concerns to top management',
    w: [
      ['To pass the board’s orders down to the workers', 'Reversed the direction.', 'Orders already have the chain of command; the ombudsperson speaks for employees.'],
      ['To write advertisements for the firm', 'Mixed it up with marketing.', 'The role is about employees and management.'],
      ['To check the firm’s accounts every year', 'Mixed it up with an auditor.', 'Checking accounts is the work of an auditor.'],
    ],
    e: 'An ombudsperson is a link between employees and top management and so promotes upward communication.',
    h: 'Whose voice needs help to reach the top?',
  },
  {
    q: 'Which of these is most likely to weaken upward communication at {f}?',
    a: 'Managers who punish staff for bringing bad news',
    w: [
      ['A suggestion box that is opened every week', 'Took an aid for a barrier.', 'A box that is really read encourages upward flow.'],
      ['A monthly open meeting with the plant head', 'Took an aid for a barrier.', 'It gives staff a chance to speak to a senior.'],
      ['A manager who thanks staff for their ideas', 'Took an aid for a barrier.', 'Thanks encourage staff to speak up.'],
    ],
    e: 'If speaking up brings punishment, subordinates stay silent and problems stay hidden.',
    h: 'What would make a subordinate keep quiet?',
  },
  {
    q: 'A message from the board of {f} passes through five levels before it reaches the workers. What is the main risk?',
    a: 'It may be delayed or changed on the way',
    w: [
      ['It becomes horizontal communication', 'Thought that levels change the direction.', 'It moves from top to bottom, so it stays downward.'],
      ['It turns into upward communication', 'Reversed the direction.', 'It starts at the top and goes down.'],
      ['It becomes part of the grapevine', 'Mixed up formal and informal.', 'It follows the official line, so it is formal.'],
    ],
    e: 'Each level takes time and may add, drop or alter a point.',
    h: 'What happens each time a message is handed on?',
  },
  {
    q: '{p} in stores and {q} in dispatch hold the same rank. They settle a loading problem between themselves. What is the main gain?',
    a: 'Quick coordination between departments',
    w: [
      ['Tighter control of both by top management', 'Named the opposite effect.', 'Direct dealing between equals is harder for the top to control.'],
      ['A longer chain of command', 'Named something that does not happen.', 'The chain of command is not changed.'],
      ['Fewer departments in the firm', 'Named something that does not happen.', 'The departments stay as they are.'],
    ],
    e: 'Lateral communication saves time and makes it easier to fit tasks together.',
    h: 'They did not have to go up and down the chain.',
  },
  {
    q: 'Which pair of messages at {f} are both upward?',
    a: 'A sales report to the manager and a grievance to the supervisor',
    w: [
      ['A job order to a worker and a policy circular to staff', 'Picked the downward pair.', 'Both go from a senior to subordinates.'],
      ['A sales report to the manager and a job order to a worker', 'Accepted a pair that is only half right.', 'The report goes up but the job order goes down.'],
      ['A talk between two foremen and a chat between two clerks', 'Picked the horizontal pair.', 'Both are between people of the same level.'],
    ],
    e: 'Reports and grievances both go from a subordinate to a senior.',
    h: 'Check both messages in the pair.',
  },
  {
    q: 'What is a “chain of command”?',
    a: 'The line of authority from top level to bottom level',
    w: [
      ['The path that a rumour takes through an office', 'Mixed it up with a grapevine chain.', 'Rumours follow friendship, not authority.'],
      ['The set of machines that carry messages', 'Took “chain” for equipment.', 'It is about who reports to whom.'],
      ['The group of managers in a firm who are equal in rank', 'Mixed up a line with a level.', 'A chain runs through levels, not along one.'],
    ],
    e: 'It shows who reports to whom, from the top level down.',
    h: 'Think of who reports to whom.',
  },
  {
    q: '{p}, a machine operator, wants a leaking pipe repaired. By the chain of command, whom should {p} tell first?',
    a: 'The immediate supervisor',
    w: [
      ['The managing director', 'Skipped every level between.', 'A problem should be settled at the lowest level that can deal with it.'],
      ['A friend in another department', 'Used the grapevine.', 'A friend has no authority to order the repair.'],
      ['The firm’s customers', 'Went outside the organisation.', 'A repair is an internal matter.'],
    ],
    e: 'The chain of command starts with the person one reports to directly.',
    h: 'Who is one step above?',
  },
  {
    q: 'The finance head of {f} asks a production clerk for data without telling the production head. The production head objects. What is the objection most likely to be?',
    a: 'That the reporting line has been bypassed',
    w: [
      ['That the message went between equals', 'Overlooked the difference in rank.', 'A head and a clerk are not equal in rank.'],
      ['That the message went outside the firm', 'Took another department for an outsider.', 'Both work for the same firm.'],
      ['That the message moved too slowly', 'Reversed the effect.', 'A direct request is usually quicker.'],
    ],
    e: 'Diagonal communication saves time, but a superior who is not told may feel passed over.',
    h: 'Who was left out?',
  },
];

// ---------------------------------------------------------------- c5: barriers

export const BARRIERS: Category[] = [
  { id: 'phys', label: 'Physical barrier', means: 'A physical barrier lies in the surroundings, the distance or the equipment.', near: 'sem', low: 'a physical barrier' },
  { id: 'sem', label: 'Semantic barrier', means: 'A semantic barrier lies in the language: words the two sides do not understand in the same way.', near: 'psy', low: 'a semantic barrier' },
  { id: 'psy', label: 'Psychological barrier', means: 'A psychological barrier lies in the mind: emotions, prejudice or lack of attention.', near: 'sem', low: 'a psychological barrier' },
  { id: 'org', label: 'Organisational barrier', means: 'An organisational barrier lies in the rules, levels or structure of the organisation.', near: 'psy', low: 'an organisational barrier' },
];

export const BARRIER_SCENES: Scene[] = [
  ['{p} cannot follow a video call because the connection keeps breaking.', 'phys', 'The trouble is in the equipment.'],
  ['The noise of the looms at {f} drowns out the supervisor’s instructions.', 'phys', 'The trouble is in the surroundings.'],
  ['The printer at {f} jams, and the notice does not reach the shop floor in time.', 'phys', 'The trouble is in the equipment.'],
  ['An engineer uses the word “tolerance” for a measurement; the customer takes it to mean patience.', 'sem', 'One word has two meanings.'],
  ['{p} tells a foreign buyer that a deal is “a piece of cake”, and the buyer looks for the cake.', 'sem', 'An idiom has been taken word for word.'],
  ['{p} explains a loan to a farmer in banking jargon, and the farmer does not know the terms.', 'sem', 'The words are not known to the listener.'],
  ['{p} is so upset after a quarrel that nothing said in the meeting is taken in.', 'psy', 'Emotion shuts out the message.'],
  ['{q} dislikes {p} and so rejects every idea {p} puts forward without weighing it.', 'psy', 'Prejudice stops a fair hearing.'],
  ['{p} is certain of being right and stops listening as soon as anyone disagrees.', 'psy', 'A closed mind blocks the message.'],
  ['At {f} a rule says that every query must pass through six offices, so answers come weeks late.', 'org', 'The rules of the firm cause the delay.'],
  ['The rulebook of {f} forbids one department to write to another except through the head office.', 'org', 'The structure keeps departments apart.'],
  ['{f} has so many levels that a worker’s suggestion is lost before it reaches anyone who can act.', 'org', 'The number of levels is the obstacle.'],
];

export const BARRIER_EX: Examples = {
  phys: ['A crackling phone line', 'A hall where the back row cannot hear', 'A server that is down'],
  sem: ['An idiom taken word for word', 'Technical terms a customer does not know', 'A word with two meanings'],
  psy: ['A listener lost in worry', 'A mind already made up', 'Distrust of the speaker'],
  org: ['A rule that sends each query through six desks', 'Too many levels of approval', 'A ban on writing to other departments'],
};

export const NAMED: Category[] = [
  { id: 'halo', label: 'Halo effect', means: 'In the halo effect one trait of a person colours the judgement of everything else about that person.', near: 'early' },
  { id: 'load', label: 'Information overload', means: 'Information overload is being given more at one time than a person can take in.', near: 'jargon' },
  { id: 'jargon', label: 'Use of jargon', means: 'Jargon is the special language of a trade, which outsiders do not follow.', near: 'load', low: 'the use of jargon' },
  { id: 'early', label: 'Premature evaluation', means: 'Premature evaluation is judging a message before hearing all of it.', near: 'halo' },
  { id: 'status', label: 'Fear of a superior', means: 'Difference in rank can make a subordinate afraid to speak openly to a superior.', near: 'halo', low: 'fear of a superior' },
];

export const NAMED_SCENES: Scene[] = [
  ['{p} speaks fluent English, so {q} assumes that {p} must also be good at accounts.', 'halo', 'One trait has coloured the judgement of another.'],
  ['{p} is well dressed, and the panel at {f} rates {p}’s weak answers highly because of it.', 'halo', 'Appearance has coloured the judgement of the answers.'],
  ['Because {p} once won a prize for sales, everyone accepts {p}’s views on machine repair.', 'halo', 'Success in one area is taken as proof in another.'],
  ['A trainer at {f} goes through 140 slides in an hour, and the trainees recall almost nothing.', 'load', 'More was given than could be taken in.'],
  ['{p} receives 200 emails a day and misses the one that matters.', 'load', 'The important message is lost in the mass.'],
  ['New recruits at {f} are handed ten manuals on day one and remember none of the rules.', 'load', 'Too much came at one time.'],
  ['A technician tells a customer that “the SMPS is gone”, and the customer has no idea what that means.', 'jargon', 'A trade term was used with an outsider.'],
  ['A tax officer’s letter to a small trader is full of technical terms the trader has never met.', 'jargon', 'The terms belong to a trade the reader does not know.'],
  ['{q} says “that will never work” after hearing only the first sentence of {p}’s plan.', 'early', 'The plan was judged before it was heard in full.'],
  ['Two minutes into a customer’s story, {p} decides who is at fault and stops listening.', 'early', 'The judgement came before the facts.'],
  ['{p} knows of a mistake in the accounts of {f} but does not tell the strict department head.', 'status', 'The difference in rank keeps the subordinate silent.'],
  ['Junior staff at {f} say “all is well” whenever the managing director asks, whatever the truth.', 'status', 'They are afraid to speak openly to a senior.'],
];

// ---------------------------------------------------------------- c6: removing barriers

export const REMEDY_ITEMS: Item[] = [
  {
    q: 'A software seller’s talk to farmers fails because of its technical terms. Which step deals with this barrier directly?',
    a: 'Use plain words the farmers already know',
    w: [
      ['Speak the same terms more loudly and slowly', 'Treated a language barrier as a noise barrier.', 'Loudness does not explain an unknown word.'],
      ['Move the talk to a quieter hall', 'Treated a language barrier as a physical one.', 'The farmers can hear; they cannot follow the terms.'],
      ['Send the same talk by email the next day', 'Changed the channel, not the words.', 'The unknown terms stay unknown in writing.'],
    ],
    e: 'The barrier is semantic, so the cure lies in the choice of words.',
    h: 'First name the barrier; then find the cure that fits.',
  },
  {
    q: 'Workers at {f} cannot hear instructions over the machines. Which step deals with this barrier directly?',
    a: 'Give the instructions away from the machines',
    w: [
      ['Use shorter words in every instruction', 'Treated a physical barrier as a language one.', 'Short words are drowned out too.'],
      ['Ask the workers to keep an open mind at work', 'Treated a physical barrier as one of the mind.', 'The workers are willing; they cannot hear.'],
      ['Reduce the number of managers', 'Treated a physical barrier as an organisational one.', 'The trouble is noise, not structure.'],
    ],
    e: 'Noise is a physical barrier, so change the surroundings.',
    h: 'First name the barrier; then find the cure that fits.',
  },
  {
    q: '{p} has given a long instruction and wants to be sure it was understood. What should {p} do?',
    a: 'Ask the listener to explain it back',
    w: [
      ['Ask “Is that clear?” and accept a “yes”', 'Trusted a polite yes.', 'People often say yes without having understood.'],
      ['Repeat it in exactly the same words', 'Took repetition for a check.', 'Repeating does not show what the listener has understood.'],
      ['Assume silence means it was understood', 'Read silence as proof.', 'Silence may hide confusion.'],
    ],
    e: 'A restatement in the listener’s words is feedback that shows the meaning received.',
    h: 'Which one shows what is in the listener’s mind?',
  },
  {
    q: 'At {f}, a query passes through six desks before it is answered. Which step deals with this barrier directly?',
    a: 'Let departments answer one another directly',
    w: [
      ['Ask staff to write all queries in simpler language', 'Treated an organisational barrier as a language one.', 'The words are not the trouble; the route is.'],
      ['Buy a faster printer', 'Treated an organisational barrier as a physical one.', 'The delay is at the desks, not at the printer.'],
      ['Ask staff to be calm and patient', 'Treated an organisational barrier as one of the mind.', 'Patience does not shorten the route.'],
    ],
    e: 'The delay comes from the rules, so the rule has to change.',
    h: 'Where does the delay arise?',
  },
  {
    q: '{f} sends a circular in English to a village where few people read it. Which step deals with the barrier directly?',
    a: 'Have it translated into the local language',
    w: [
      ['Print it on better paper with a border', 'Worked on the look.', 'Paper does not change the language.'],
      ['Send the same circular twice', 'Took repetition for a cure.', 'A text that cannot be read once cannot be read twice.'],
      ['Print it in larger letters on bigger sheets', 'Treated a language barrier as one of eyesight.', 'The readers do not know the language, whatever the size.'],
    ],
    e: 'Where the two sides do not share a language, a translator or a translation is needed.',
    h: 'What is it that the readers lack?',
  },
  {
    q: 'Trainees at {f} forget most of a four-hour lecture. Which step deals with information overload directly?',
    a: 'Split it into short sessions with breaks',
    w: [
      ['Add more slides to explain every point', 'Added to the load.', 'More material makes the overload worse.'],
      ['Speak faster so as to finish an hour early', 'Kept the load and cut the time.', 'The same amount in less time is harder to take in.'],
      ['Use a louder microphone', 'Treated overload as noise.', 'The trainees hear well; they cannot hold so much.'],
    ],
    e: 'Overload is cured by giving less at one time.',
    h: 'How much is given at one time?',
  },
  {
    q: '{p} is furious with a supplier. What should {p} do about the reply that must be sent today?',
    a: 'Draft it after cooling down',
    w: [
      ['Write at once while the anger is fresh', 'Let emotion choose the words.', 'Words written in anger are often regretted.'],
      ['Ask a rival of the supplier to write it for you', 'Gave the task to an outsider.', 'An outsider has no part in the matter.'],
      ['Send only an angry face symbol', 'Replaced the message with a mood.', 'It tells the supplier nothing about what is wanted.'],
    ],
    e: 'Emotion is a psychological barrier. A pause keeps it out of the message.',
    h: 'What does anger do to the choice of words?',
  },
  {
    q: 'Staff of {f} in two countries must agree on a design. The time zones overlap for only one hour a day. Which step helps directly?',
    a: 'Send a brief first; use the hour for questions',
    w: [
      ['Use the shared hour to read out the whole design', 'Wasted the shared time on one-way reading.', 'Reading can be done alone; questions need both sides.'],
      ['Wait until both offices share one time zone', 'Waited for something that will not happen.', 'Time zones do not change to suit the firm.'],
      ['Use more technical terms to save time', 'Added a second barrier.', 'Unknown terms would slow things down.'],
    ],
    e: 'The time gap is a physical barrier. Writing works across it, and the shared hour is kept for two-way talk.',
    h: 'What can be done alone and what needs both sides?',
  },
];

export const REMEDY: Facts = {
  about: 'overcoming barriers to communication',
  hint: 'A cure works only if it fits the cause.',
  yes: [
    ['Asking for feedback helps to find a misunderstanding early', 'The response shows what was understood.'],
    ['The medium should suit the message and the urgency', 'A long table needs paper; a fire needs a shout.'],
    ['Plain words reduce semantic barriers', 'Words known to both sides leave less room for a wrong meaning.'],
    ['Flexible rules can reduce organisational barriers', 'Fewer compulsory steps let messages move freely.'],
    ['An open mind helps against psychological barriers', 'It lets a message be weighed before it is judged.'],
    ['Follow-up helps to catch points that were missed', 'A later check finds what was forgotten.'],
  ],
  no: [
    ['Jargon makes a message clearer to outsiders', 'Took technical language for precise language.', 'Outsiders do not know the terms.'],
    ['A louder voice removes a semantic barrier', 'Treated a language barrier as noise.', 'The listener hears the word but does not know it.'],
    ['More levels of approval speed up a message', 'Reversed the effect.', 'Each level adds delay.'],
    ['Giving all the facts at once prevents overload', 'Named the cause as the cure.', 'Too much at one time is what overload means.'],
    ['One medium is best for every kind of message', 'Ignored the fit between message and medium.', 'The right medium depends on length, urgency and importance.'],
    ['A message needs no checking if the sender finds it clear', 'Judged clarity from the sender’s side.', 'What counts is what the receiver understands.'],
  ],
};

// ---------------------------------------------------------------- c7: listening

export const LISTENING_ITEMS: Item[] = [
  {
    q: 'What is the difference between hearing and listening?',
    a: 'Hearing is only receiving sound; listening is an effort to understand',
    w: [
      ['Hearing is an effort to understand; listening is only receiving sound', 'Swapped the two.', 'Listening is the one that takes effort.'],
      ['Hearing is for speech; listening is for music and other sounds', 'Split them by the kind of sound.', 'Both can be used with any sound; the difference is the effort.'],
      ['There is none, because both use the ears and need no effort', 'Treated them as the same.', 'Listening needs attention and thought.'],
    ],
    e: 'A person can hear every word and take in nothing. Listening adds attention and understanding.',
    h: 'Which one needs a conscious effort?',
  },
  {
    q: 'While {q} explains a problem, {p} is already planning a reply and misses half of it. What has gone wrong?',
    a: '{p} is preparing to speak and not listening',
    w: [
      ['{p} is listening actively and with interest', 'Took thinking about a reply for listening.', 'An active listener attends to the speaker first.'],
      ['{q} has chosen the wrong channel for the talk', 'Blamed the medium.', 'The talk itself is fine; the attention is missing.'],
      ['{q} has not encoded the message', 'Blamed the speaker.', '{q} did put the problem into words.'],
    ],
    e: 'Planning a reply takes attention away from the speaker, so part of the message is lost.',
    h: 'Where is {p}’s attention?',
  },
  {
    q: 'Which act by {p} shows active listening to a customer?',
    a: 'Saying “So the part arrived broken, is that right?”',
    w: [
      ['Saying “I know, I know” before the customer ends', 'Took interruption for interest.', 'It cuts the customer short.'],
      ['Reading an email while the customer speaks', 'Took being present for attention.', 'The attention is elsewhere.'],
      ['Telling a longer story of one’s own', 'Turned the talk to oneself.', 'The customer’s point is pushed aside.'],
    ],
    e: 'Restating the point checks the understanding and shows that the listener has paid attention.',
    h: 'Which act checks the meaning?',
  },
  {
    q: 'A listener wants to encourage a nervous speaker at {f}. Which act helps?',
    a: 'Nodding and keeping eye contact',
    w: [
      ['Looking at the phone now and then', 'Took a distraction for ease.', 'It tells the speaker that the listener is bored.'],
      ['Finishing the speaker’s sentences', 'Took interruption for help.', 'It takes the words away from the speaker.'],
      ['Pointing out each slip in grammar', 'Took correction for support.', 'It makes a nervous speaker more nervous.'],
    ],
    e: 'Simple non-verbal signs show attention without breaking in.',
    h: 'Which act shows attention without interrupting?',
  },
  {
    q: 'After hearing a long instruction, {p} is not sure of one step. What should an active listener do?',
    a: 'Ask a question about that step',
    w: [
      ['Guess the step and start the work', 'Preferred a guess to a question.', 'A wrong guess costs more than a question.'],
      ['Stay silent so as not to seem slow', 'Let pride block the message.', 'Silence leaves the doubt in place.'],
      ['Ask a friend who was not present', 'Went to someone who did not hear it.', 'The speaker is the one who knows what was meant.'],
    ],
    e: 'Asking clears the doubt at the source and gives the speaker useful feedback.',
    h: 'Who can clear the doubt best?',
  },
  {
    q: 'Which of these is the listener’s part in making a talk succeed?',
    a: 'Giving a response that shows what was understood',
    w: [
      ['Choosing the words of the message', 'Gave the listener the speaker’s task.', 'The speaker encodes the message.'],
      ['Agreeing at once with everything that is said', 'Took listening for agreement.', 'One can listen well and still disagree.'],
      ['Speaking for at least half of the time', 'Measured it by talking time.', 'Listening is not measured by how much one speaks.'],
    ],
    e: 'The listener’s response is the feedback that completes two-way communication.',
    h: 'What does the speaker need back?',
  },
  {
    q: '{p} listens fully to a complaint, notes the facts and only then forms a view. Which fault does {p} avoid?',
    a: 'Premature evaluation',
    w: [
      ['Information overload', 'Named a fault in the amount of content.', 'Nothing suggests that too much was said.'],
      ['Use of jargon', 'Named a fault in the choice of words.', 'Nothing suggests that technical terms were used.'],
      ['A breakdown of the channel', 'Named a fault in the equipment.', 'Nothing suggests a technical fault.'],
    ],
    e: 'Judging before hearing everything is premature evaluation; waiting for the facts avoids it.',
    h: 'When was the view formed?',
  },
  {
    q: 'Which habit would make {p} a poorer listener?',
    a: 'Deciding that the topic is dull before it starts',
    w: [
      ['Noting the key points while the speaker talks', 'Took an aid for a fault.', 'Short notes help one to remember.'],
      ['Putting the phone on silent before the talk', 'Took an aid for a fault.', 'It removes a distraction.'],
      ['Facing the speaker', 'Took an aid for a fault.', 'It keeps attention on the speaker.'],
    ],
    e: 'A mind made up in advance closes itself to the message.',
    h: 'Which habit closes the mind?',
  },
];

export const LISTENING: Facts = {
  about: 'listening',
  hint: 'Listening is an active effort, not just the use of the ears.',
  yes: [
    ['It needs a conscious effort', 'Sound reaches the ear by itself; understanding does not.'],
    ['It includes noticing tone and gestures', 'Part of the meaning is in how a thing is said.'],
    ['A good listener may disagree with the speaker', 'Understanding a view is not the same as accepting it.'],
    ['Asking a question can be part of it', 'A question clears a doubt and shows attention.'],
    ['Restating the speaker’s point is a way to check it', 'It lets the speaker correct a wrong understanding.'],
  ],
  no: [
    ['It is the same as hearing', 'Took sound for understanding.', 'Hearing is receiving sound; listening is making sense of it.'],
    ['It means agreeing with what is said', 'Took attention for agreement.', 'One can understand fully and still disagree.'],
    ['It is a passive act that needs no attention', 'Left out the effort.', 'Without attention the meaning is lost.'],
    ['It is the duty of juniors only', 'Limited it to one level.', 'Leaders who do not listen miss problems.'],
    ['It is best done while planning one’s reply', 'Split the attention.', 'Planning a reply takes attention from the speaker.'],
  ],
};

export const LISTENING_CLAIMS: Claim[] = [
  { a: 'A person may hear every word of a talk and still not understand it.', r: 'Hearing is receiving sound, while understanding needs attention.', is: 'explains', why: 'Sound alone does not give meaning; that is why hearing is not enough.' },
  { a: 'An active listener restates the speaker’s point.', r: 'A restatement lets a wrong understanding be corrected at once.', is: 'explains', why: 'The restatement is made in order to check the meaning.' },
  { a: 'Planning a reply while the other person speaks harms listening.', r: 'Attention given to the reply is taken away from the speaker.', is: 'explains', why: 'Attention is limited, and that is why planning a reply spoils listening.' },
  { a: 'Judging a message before it is complete is a barrier to listening.', r: 'Eye contact shows a speaker that the listener is attentive.', is: 'no link', why: 'Both are true, but eye contact does not explain why early judgement is harmful.' },
  { a: 'Good listening helps in solving problems.', r: 'Listening may also be done over the phone.', is: 'no link', why: 'Both are true, but the use of a phone does not explain the help in solving problems.' },
  { a: 'Listening is an active process.', r: 'Listening needs no effort on the part of the listener.', is: 'reason false', why: 'Listening is active because it does need effort, so the reason is false.' },
  { a: 'A listener should give feedback to the speaker.', r: 'Feedback is needed only when the listener disagrees.', is: 'reason false', why: 'Feedback is useful whether the listener agrees or not, so the reason is false.' },
  { a: 'A good listener must agree with the speaker.', r: 'A listener can understand a view without accepting it.', is: 'assertion false', why: 'Listening is about understanding, not agreement, so the assertion is false.' },
  { a: 'A spoken message succeeds as soon as it has been said aloud.', r: 'A spoken message that is not listened to is lost.', is: 'assertion false', why: 'A message succeeds only when it is taken in, so saying it aloud is not enough.' },
];
