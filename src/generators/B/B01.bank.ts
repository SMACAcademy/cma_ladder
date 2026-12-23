/** B01 banks: the categories, scenes, examples and statements the B01 templates draw from. */
import type { Category, Claim, Examples, Facts, Item, Scene, Sequence } from './B01.kit';

// ---------------------------------------------------------------- c2: elements

export const ELEMENTS: Category[] = [
  { id: 'sender', label: 'Sender', means: 'The sender is the one who has the idea and starts the message.', near: 'encoding', low: 'the sender' },
  { id: 'encoding', label: 'Encoding', means: 'Encoding is turning an idea into words, pictures or signs.', near: 'decoding' },
  { id: 'message', label: 'Message', means: 'The message is the content that is sent.', near: 'channel', low: 'the message', clash: ['feedback'] },
  { id: 'channel', label: 'Channel', means: 'The channel is the route or medium that carries the message.', near: 'message', low: 'the channel' },
  { id: 'receiver', label: 'Receiver', means: 'The receiver is the one the message is meant for.', near: 'sender', low: 'the receiver' },
  { id: 'decoding', label: 'Decoding', means: 'Decoding is the receiver working out the meaning of what arrived.', near: 'encoding' },
  { id: 'feedback', label: 'Feedback', means: 'Feedback is the response that goes back to the sender.', near: 'decoding' },
  { id: 'noise', label: 'Noise', means: 'Noise is anything that disturbs the message on its way or in the mind.', near: 'channel' },
];

export const ELEMENT_SCENES: Scene[] = [
  ['{p}, a stores manager, thinks about a stock shortage and picks simple words and a small sketch to express it. Think of the act of choosing them.', 'encoding', 'An idea is being put into words and a picture.', { not: ['message'] }],
  ['{p} opens an email from head office, reads it twice and works out that the deadline has moved.', 'decoding', 'The reader is working out the meaning.', { not: ['receiver'] }],
  ['At {f}, a notice about new shift timings goes out by the office messaging app. Think of the app itself.', 'channel', 'The app is the medium that carries the notice.'],
  ['{p} replies, “Understood, I will send the figures by Friday.” Think of what this reply is to the manager who asked.', 'feedback', 'It is the response that tells the manager the request was understood.', { not: ['message'] }],
  ['During a phone call, a drill outside the window drowns out half of what {p} says. Think of the drill.', 'noise', 'The drill disturbs the message on its way.'],
  ['The finance head of {f} has an idea for cutting travel costs and starts the exchange by writing to all branches. Think of the finance head.', 'sender', 'The exchange begins with this person’s idea.'],
  ['A circular is addressed to the drivers of {f}. Think of the drivers.', 'receiver', 'The circular is meant for them.'],
  ['“The canteen will stay closed on Monday.” Think of this content, whichever way it is sent.', 'message', 'It is the content that is being passed on.'],
  ['{p} turns a sales target into a bar chart before showing it to the team. Think of the act of turning it into a chart.', 'encoding', 'The idea is being given a form that can be sent.'],
  ['{p} hears “the shipment is in” and takes it to mean that the goods have reached the warehouse. Think of the act of taking a meaning from the words.', 'decoding', 'A meaning is being drawn from the words heard.'],
  ['After a safety talk, the trainer at {f} looks at the answers workers gave in a short quiz. Think of what the answers are to the trainer.', 'feedback', 'The answers show the trainer how the talk was understood.', { not: ['message'] }],
  ['{p} must choose between a letter and a phone call to pass on the same news. Think of what is being chosen.', 'channel', 'The choice is between two media for one message.'],
];

export const ELEMENT_EX: Examples = {
  sender: ['A manager who writes to the staff', 'A supplier who mails a price list'],
  encoding: ['Putting an idea into words', 'Turning a plan into a diagram'],
  message: ['The news that prices rise on Monday', 'The instruction to switch off machines'],
  channel: ['A telephone line', 'An email system'],
  receiver: ['Customers for whom an offer is meant', 'The clerk to whom a memo is addressed'],
  decoding: ['Working out what a chart means', 'Making sense of the words heard'],
  feedback: ['A nod that shows the point is clear', 'A reply that confirms the order'],
  noise: ['Crackling that drowns words on a call', 'Loud machines near a meeting room'],
};

// ---------------------------------------------------------------- c3: process

export const PROCESS: Sequence[] = [
  {
    of: 'the communication process',
    unit: 'step',
    steps: [
      ['The sender forms an idea', 'Nothing can be sent until there is something to say.'],
      ['The idea is encoded', 'An idea has to exist before it can be put into words or signs.'],
      ['The message is sent through a channel', 'Only an encoded message can travel through a channel.'],
      ['The receiver gets the message', 'The message has to be sent before it can arrive.'],
      ['The message is decoded', 'The receiver can work out the meaning only after the message has arrived.'],
      ['Feedback goes to the sender', 'The receiver can respond only after understanding the message.'],
    ],
    hint: 'Follow the message from the sender’s mind to the receiver’s mind and back.',
  },
];

export const ONE_WAY: Facts = {
  about: 'one-way communication',
  hint: 'In one-way communication nothing comes back from the receiver.',
  yes: [
    ['The sender does not learn how the message was understood', 'With no response, the sender cannot tell whether the meaning got through.'],
    ['It works like a monologue', 'Only one side speaks, which is what a monologue is.'],
    ['Its path is a straight line from sender to receiver', 'It is a linear model: the message moves one way and stops.'],
    ['A recorded announcement is an example of it', 'The listener cannot answer a recording.'],
    ['It still includes encoding and decoding', 'The sender must still express the idea and the receiver must still interpret it.'],
  ],
  no: [
    ['It ends with feedback to the sender', 'Added feedback to the one-way model.', 'Feedback is exactly what the one-way model leaves out.'],
    ['It works like a conversation between equals', 'Took it for a dialogue.', 'A dialogue is two-way; here only one side speaks.'],
    ['A job interview is an example of it', 'Overlooked that both sides speak in an interview.', 'Questions and answers flow both ways in an interview.'],
    ['Its path is a circle that returns to the sender', 'Gave it the cyclic path of the two-way model.', 'The circle belongs to two-way communication.'],
    ['It has a sender but no receiver', 'Took “one-way” to mean only one party.', 'There is still a receiver; the receiver just does not respond.'],
  ],
};

export const TWO_WAY: Facts = {
  about: 'two-way communication',
  hint: 'In two-way communication the receiver responds.',
  yes: [
    ['The receiver can ask for doubts to be cleared', 'The return path lets the receiver ask and answer.'],
    ['The sender can check that the meaning got through', 'The response shows how the message was understood.'],
    ['It works like a dialogue', 'Both sides speak and listen in turn.'],
    ['Its path is a cycle, not a straight line', 'The response returns to the sender and may start a new message.'],
    ['An interview is an example of it', 'Both the interviewer and the candidate speak and respond.'],
  ],
  no: [
    ['It leaves feedback out of the process', 'Swapped the two models.', 'Feedback is what makes the process two-way.'],
    ['Watching a recorded video is an example of it', 'Overlooked that a recording cannot be answered.', 'The viewer cannot respond to a recording, so that is one-way.'],
    ['It needs no decoding, because both sides speak', 'Thought speaking replaces interpretation.', 'Each side must still decode what the other says.'],
    ['It can take place only face to face', 'Tied the model to one channel.', 'A phone call or an exchange of emails is also two-way.'],
    ['The receiver stays silent throughout', 'Gave the receiver a passive role.', 'A silent receiver would make it one-way.'],
  ],
};

export const STEPS: Facts = {
  about: 'the steps of the communication process',
  hint: 'Keep apart what the sender does and what the receiver does.',
  yes: [
    ['Encoding is done by the sender', 'The sender turns the idea into words or signs.'],
    ['Decoding is done by the receiver', 'The receiver works out the meaning of what arrives.'],
    ['The process begins with an idea in the sender’s mind', 'There is nothing to encode until the sender has an idea.'],
    ['The channel is chosen before the message is sent', 'A message needs a medium to travel through.'],
    ['Noise can affect any step of the process', 'Disturbance may arise in the words, the channel or the mind.'],
  ],
  no: [
    ['Encoding is done by the receiver', 'Swapped encoding and decoding.', 'The receiver decodes; it is the sender who encodes.'],
    ['Decoding takes place before the message is sent', 'Put decoding on the sender’s side.', 'The receiver decodes, and only after the message arrives.'],
    ['Feedback is the first step of the process', 'Reversed the order.', 'Feedback is the response, so it comes last.'],
    ['The channel is the content of the message', 'Mixed up the medium and the content.', 'The channel only carries the content.'],
    ['The process is complete once the message is written', 'Stopped at encoding.', 'The message has still to be sent, received and understood.'],
  ],
};

// ---------------------------------------------------------------- c4: feedback

export const FEEDBACK_KINDS: Category[] = [
  { id: 'pf', label: 'Positive feedback', means: 'Positive feedback affirms something done in the past.', near: 'pff' },
  { id: 'nf', label: 'Negative feedback', means: 'Negative feedback corrects something done in the past.', near: 'nff' },
  { id: 'pff', label: 'Positive feedforward', means: 'Positive feedforward affirms what should be done in the future.', near: 'pf' },
  { id: 'nff', label: 'Negative feedforward', means: 'Negative feedforward corrects what is to be done in the future.', near: 'nf' },
];

export const FEEDBACK_SCENES: Scene[] = [
  ['“The report you sent last week was well arranged.”', 'pf', 'It praises work already done.'],
  ['“You handled yesterday’s angry customer very well, {p}.”', 'pf', 'It affirms past conduct.'],
  ['“Your quick replies helped us win the March order.”', 'pf', 'It affirms something that has happened.'],
  ['“The invoice you made on Tuesday left out the tax.”', 'nf', 'It points out an error already made.'],
  ['“You interrupted the client three times in this morning’s call.”', 'nf', 'It corrects past conduct.'],
  ['“Last month’s stock count was two days late.”', 'nf', 'It points out a past fault.'],
  ['“In your next talk, keep opening with a story as you plan to; it will hold the audience.”', 'pff', 'It affirms what is to be done next time.'],
  ['“For the coming audit, go ahead with your checklist; it is the right way to work.”', 'pff', 'It affirms a future action.'],
  ['“When you meet the bank next week, do carry the cash forecast as you intend; it will help.”', 'pff', 'It affirms a plan for the future.'],
  ['“In the next report, do not leave out the page numbers.”', 'nff', 'It corrects future conduct.'],
  ['“When you call the supplier tomorrow, avoid quoting a price first.”', 'nff', 'It warns against a future action.'],
  ['“From next month, stop sending the statement without a covering note.”', 'nff', 'It corrects what is to be done from now on.'],
];

export const FEEDBACK: Facts = {
  about: 'feedback',
  hint: 'Feedback is the response that travels back to the sender.',
  yes: [
    ['A frown or a nod can be feedback', 'Feedback need not be in words; any response that reaches the sender counts.'],
    ['It lets the sender find and correct a misunderstanding', 'The response shows how the message was understood.'],
    ['It comes from the receiver', 'The receiver responds to the message received.'],
    ['It is what makes communication two-way', 'Without a response the message moves in one direction only.'],
    ['It follows the decoding of the message', 'The receiver responds after working out a meaning.'],
    ['It can be critical and still be useful', 'Correcting a past error helps the next attempt.'],
  ],
  no: [
    ['It is always given in writing', 'Tied feedback to one medium.', 'Feedback may be spoken, written or a gesture.'],
    ['It is another name for encoding', 'Mixed up the sender’s step with the receiver’s response.', 'Encoding is putting an idea into words; feedback is the response to it.'],
    ['It is given by the sender before the message goes out', 'Reversed who gives it and when.', 'It comes from the receiver, after the message has been decoded.'],
    ['It is needed only when the receiver disagrees', 'Took feedback to mean objection.', 'Agreement and confirmation are feedback too.'],
    ['It is a part of one-way communication', 'Placed it in the wrong model.', 'One-way communication is the model with no feedback.'],
    ['It means the same as noise', 'Mixed up a response with a disturbance.', 'Noise disturbs a message; feedback answers it.'],
  ],
};

export const FEEDFORWARD: Facts = {
  about: 'feedback and feedforward comments',
  hint: 'Ask two things: past or future, affirming or correcting?',
  yes: [
    ['A feedforward comment is about future conduct', '“Forward” points to what is still to be done.'],
    ['A feedback comment is about past conduct', '“Back” points to what has already been done.'],
    ['Negative feedback corrects something already done', 'Negative means correcting, and feedback looks at the past.'],
    ['Positive feedforward affirms a future action', 'Positive means affirming, and feedforward looks ahead.'],
  ],
  no: [
    ['Negative feedback warns about future conduct only', 'Mixed up negative feedback with negative feedforward.', 'A correction about the future is negative feedforward.'],
    ['Positive feedforward praises work done last month', 'Mixed up positive feedforward with positive feedback.', 'Praise for past work is positive feedback.'],
    ['Feedforward and feedback look at the same period', 'Missed the difference in time.', 'Feedback looks back and feedforward looks ahead.'],
    ['“Negative” means the comment is rude', 'Took negative to describe the tone.', 'Here “negative” means correcting, not impolite.'],
  ],
};

// ---------------------------------------------------------------- c5: the Cs

export const CS: Category[] = [
  { id: 'clear', label: 'Clarity', means: 'Clarity means plain words that can be read in only one way.', near: 'correct', clash: ['concrete', 'coherent', 'complete'] },
  { id: 'concise', label: 'Conciseness', means: 'Conciseness means saying it in as few words as the point needs.', near: 'complete' },
  { id: 'concrete', label: 'Concreteness', means: 'Concreteness means definite facts and figures in place of vague words.', near: 'correct', clash: ['clear', 'complete'] },
  { id: 'correct', label: 'Correctness', means: 'Correctness means right facts, spelling and grammar.', near: 'clear' },
  { id: 'complete', label: 'Completeness', means: 'Completeness means giving every fact the receiver needs in order to act.', near: 'concise', clash: ['concrete', 'clear'] },
  { id: 'courteous', label: 'Courtesy', means: 'Courtesy means a polite and respectful tone.', near: 'correct', clash: ['consider'] },
  { id: 'consider', label: 'Consideration', means: 'Consideration means seeing the message from the receiver’s side.', near: 'complete', clash: ['courteous'] },
  { id: 'coherent', label: 'Coherence', means: 'Coherence means ideas in a logical order, each linked to the next.', near: 'complete', clash: ['clear'] },
];

export const CS_SCENES: Scene[] = [
  ['A letter from {f} says, “We thank you for you’re order of 5 Januery.”', 'correct', 'The spelling and the word “you’re” are wrong.'],
  ['A notice reads, “There will be a staff meeting on Thursday.” It gives neither time nor place.', 'complete', 'Staff cannot attend without the time and the place.'],
  ['A two-page email from {p} repeats one request five times. Every line is polite, right and easy to follow.', 'concise', 'The request needed one or two lines.'],
  ['{p} writes to a supplier, “Your careless people have wasted our time again.”', 'courteous', 'The tone is insulting.'],
  ['A report to the directors of {f} says that sales “went up quite a bit” and gives no figure anywhere.', 'concrete', 'A definite figure should replace the vague words.'],
  ['A memo at {f} jumps from leave rules to parking and back to leave, with no link between the points.', 'coherent', 'The ideas are not in a logical order.'],
  ['“Send the bill to the manager with the cheque.” The reader cannot tell whether the manager has the cheque or the bill goes with it.', 'clear', 'The sentence can be read in two ways.'],
  ['A bank writes to first-time savers in technical language that only its own staff know, thinking of its own needs and not of theirs.', 'consider', 'The writer has not looked at it from the readers’ side.', { not: ['clear'] }],
  ['An invoice from {f} is polite and short, but the total is added up wrongly.', 'correct', 'A figure in the message is wrong.'],
  ['An order asks for “60 blue chairs” but does not say where or by when they should be delivered.', 'complete', 'The seller lacks facts needed to carry out the order.'],
  ['{p} writes, “At this point in time, owing to the fact that it is raining, we are at present unable to deliver.” The words “It is raining, so we cannot deliver now” would do.', 'concise', 'The same point fits in far fewer words.'],
  ['A reply to a customer’s query says only, “Read the manual before you bother us.”', 'courteous', 'The reply shows no respect for the customer.'],
];

export const CS_EX: Examples = {
  clear: ['“I saw the driver with the binoculars” (who had the binoculars?)', '“Visiting suppliers can be tiring” (who is visiting whom?)'],
  concise: ['“In the event that it should so happen that it rains, we will close”', '“We are writing this letter to write to you to say thank you”'],
  concrete: ['“Costs have gone up a lot lately”', '“Many buyers liked the product”'],
  correct: ['“The goods was sent yesterday”', '“Please find the recipt attached”'],
  complete: ['“Come to the training session tomorrow”, with no time or place', '“Please send us some chairs”, with no number or address'],
  courteous: ['“Pay up now or stop wasting our time”', '“Anyone with sense would have read the notice”'],
  coherent: ['“The price is fixed. Our office is painted. So the price may change.”', '“First, sign the form. Tea is at 4. Before that, get the form.”'],
};

export const CS_ITEMS: Item[] = [
  {
    q: '{p} wants this line to be more concrete: “Production has fallen sharply.” Which version does that?',
    a: '“Production fell from 900 to 720 units in June.”',
    w: [
      ['“Production has fallen in a very, very sharp way.”', 'Took stronger words for definite facts.', 'It is still vague; no figure or period is given.'],
      ['“We regret to say that production has fallen.”', 'Improved the politeness instead.', 'This adds courtesy, not a definite fact.'],
      ['“Production fell.”', 'Shortened the line instead.', 'This is more concise but even less definite.'],
    ],
    e: 'Concreteness means definite facts: the units and the month are now stated.',
    h: 'Look for definite facts and figures.',
  },
  {
    q: '{p} wants this line to be more concise: “We would like to request that you should kindly send us the bill.” Which version does that and keeps the meaning?',
    a: '“Please send us the bill.”',
    w: [
      ['“Bill.”', 'Cut so much that the meaning is lost.', 'Conciseness removes waste, not the message itself.'],
      ['“We would like to request you to be so kind as to send the bill to us.”', 'Rearranged the words without cutting any waste.', 'It is as long as before.'],
      ['“Please send us the bill at the earliest possible date and time.”', 'Added a new point.', 'It adds words and a demand that was not in the original.'],
    ],
    e: 'Five words now carry the whole request, politely.',
    h: 'Fewest words, same meaning.',
  },
  {
    q: 'Which version of a notice at {f} is complete, so that staff can act on it without asking anything?',
    a: '“Fire drill: Friday, 10 July, 11 a.m., main gate. All staff to attend.”',
    w: [
      ['“Fire drill this week. All staff to attend.”', 'Overlooked the missing date, time and place.', 'Staff would still have to ask when and where.'],
      ['“Fire drill: Friday, 10 July. All staff to attend.”', 'Stopped at the date.', 'The time and the place are still missing.'],
      ['“Fire drill at 11 a.m. at the main gate. All staff to attend.”', 'Missed that no day is given.', 'Staff would still have to ask which day.'],
    ],
    e: 'It answers what, when, where and who.',
    h: 'Check what, when, where and who.',
  },
  {
    q: 'A customer of {f} complains of a late parcel. Which reply best shows consideration, that is, looks at it from the customer’s side?',
    a: '“You needed the parcel for Diwali, so we are sending a new one by air today.”',
    w: [
      ['“We have had a very busy season, and our packing staff are tired and overworked.”', 'Wrote from the sender’s side.', 'It speaks of the firm’s troubles, not the customer’s need.'],
      ['“Our rules allow us seven working days for the delivery of any parcel.”', 'Relied on the firm’s rules.', 'It is about the firm’s position, not the customer’s need.'],
      ['“We process 400 parcels a day with care.”', 'Gave a fact about the firm.', 'A definite fact is concrete but does not meet the customer’s need.'],
    ],
    e: 'It starts from what the customer needed and what the firm will do about it.',
    h: 'Whose need does the reply start from?',
  },
  {
    q: 'A trainee at {f} checks a letter only for spelling, grammar and wrong figures. Which quality is being checked?',
    a: 'Correctness',
    w: [
      ['Courtesy', 'Mixed up accuracy with tone.', 'Courtesy is about a polite tone.'],
      ['Conciseness', 'Mixed up accuracy with length.', 'Conciseness is about using no more words than needed.'],
      ['Consideration', 'Mixed up accuracy with viewpoint.', 'Consideration is about the receiver’s point of view.'],
    ],
    e: 'Right language and right facts are what correctness covers.',
    h: 'Is it the tone, the length or the accuracy?',
  },
  {
    q: '{p} cuts a message to one line, and now the reader cannot act on it because the delivery address has gone. Which quality was lost by cutting too much?',
    a: 'Completeness',
    w: [
      ['Conciseness', 'Named the quality that was being chased.', 'The line is short; what it lacks is a needed fact.'],
      ['Courtesy', 'Brought in the tone.', 'Nothing impolite was said.'],
      ['Correctness', 'Took a missing fact for a wrong one.', 'What remains is right; it is just not enough.'],
    ],
    e: 'A message is complete only when the receiver has every fact needed to act.',
    h: 'Something the reader needs has gone.',
  },
  {
    q: 'Which pair of sentences is coherent, with the second following from the first?',
    a: '“The road is closed. Deliveries will therefore start a day late.”',
    w: [
      ['“The road is closed. Our logo is therefore blue.”', 'Took a linking word for a logical link.', '“Therefore” does not help when the ideas are unrelated.'],
      ['“The road is closed. The canteen serves lunch at one.”', 'Accepted two correct sentences with no link.', 'Each is fine alone, but nothing connects them.'],
      ['“The road is closed. Deliveries will therefore not be affected.”', 'Missed that the second contradicts the first.', 'The conclusion does not follow from the reason.'],
    ],
    e: 'The closed road is the reason for the late deliveries, so the ideas connect.',
    h: 'Does the second sentence follow from the first?',
  },
  {
    q: '{p} must refuse a request from {q}. Which reply is both courteous and definite?',
    a: '“Thank you for asking, {q}. I cannot approve leave on 31 March, as accounts close that day.”',
    w: [
      ['“No. You should know better than to ask for leave on a day like 31 March.”', 'Kept the refusal but lost the courtesy.', 'It is definite but disrespectful.'],
      ['“Thank you for asking, {q}. Leave on 31 March is a big thing to ask, so let us see how it goes.”', 'Kept the courtesy but lost the answer.', 'It is polite but does not say yes or no.'],
      ['“Leave is a matter on which many views are possible.”', 'Avoided the answer.', 'It neither refuses nor explains.'],
    ],
    e: 'It thanks the person, states the refusal and gives the reason.',
    h: 'Look for politeness and a clear answer together.',
  },
];

export const CS_CLAIMS: Claim[] = [
  { a: 'A concise message may still be incomplete.', r: 'A short message can leave out a fact the receiver needs.', is: 'explains', why: 'Length and completeness are separate: a fact dropped to save words leaves the message incomplete.' },
  { a: 'A business letter should be checked for spelling before it goes out.', r: 'Spelling errors reduce the trust a reader places in the letter.', is: 'explains', why: 'Correctness matters because errors make the reader doubt the message.' },
  { a: '“Sales rose by 12% in May” is more concrete than “Sales rose well”.', r: 'Definite figures leave less room for guessing.', is: 'explains', why: 'The figure and the month are definite, and that is what makes the line concrete.' },
  { a: 'Courtesy calls for a polite tone even in a refusal.', r: 'A concise message uses no more words than are needed.', is: 'no link', why: 'Both are true, but the second is about conciseness and does not explain the need for courtesy.' },
  { a: 'A coherent message presents its ideas in a logical order.', r: 'A complete message gives every fact the receiver needs.', is: 'no link', why: 'Both are true, but completeness does not explain coherence.' },
  { a: 'Consideration means looking at a message from the receiver’s side.', r: 'The receiver’s needs should not affect the wording of a message.', is: 'reason false', why: 'Consideration is right as stated. The reason is wrong: the wording should be shaped by the receiver’s needs.' },
  { a: 'A message must be clear to the receiver.', r: 'Clarity is judged only by whether the sender understands the message.', is: 'reason false', why: 'Clarity matters, but it is judged by what the receiver understands.' },
  { a: 'Long and rare words make a business message clearer.', r: 'Plain words are understood by more readers.', is: 'assertion false', why: 'Rare words make a message harder to follow; plain words are understood more widely.' },
  { a: 'Conciseness means leaving out facts the reader needs.', r: 'Conciseness removes words that add nothing.', is: 'assertion false', why: 'Conciseness cuts waste, never the needed facts.' },
];

// ---------------------------------------------------------------- c1: nature

export const MEANING_ITEMS: Item[] = [
  {
    q: 'The word “communication” comes from the Latin word “communicare”. What does “communicare” mean?',
    a: 'To share',
    w: [
      ['To speak', 'Took communication to be only speech.', 'Speech is one way to communicate; the root word is about sharing.'],
      ['To command', 'Took it for giving orders.', 'Orders are one kind of message; the root word is about sharing.'],
      ['To write', 'Took it to be only writing.', 'Writing is one medium; the root word is about sharing.'],
    ],
    e: '“Communicare” means to share: communication shares ideas, facts or feelings.',
    h: 'Think of “common”: something held together.',
  },
  {
    q: '{p} speaks to a visitor in a language the visitor does not know. The visitor hears every word but understands nothing. Has communication succeeded?',
    a: 'No, because no meaning was shared',
    w: [
      ['Yes, because every word was heard', 'Took hearing for understanding.', 'Communication needs the meaning to get across, not only the sound.'],
      ['Yes, because a message was sent', 'Stopped at sending.', 'Sending is only one step; the receiver must understand.'],
      ['No, because it was not in writing', 'Thought communication must be written.', 'Speech is a valid medium; the trouble is the lack of understanding.'],
    ],
    e: 'The aim is shared understanding, and here none was reached.',
    h: 'What is the aim of communication?',
  },
  {
    q: 'A production head at {f} shares output figures with the sales head. What kind of business communication is this?',
    a: 'Internal, because both work for the same organisation',
    w: [
      ['External, because they are in different departments', 'Took another department for an outside party.', 'Two departments of one organisation are both inside it.'],
      ['External, because figures are shared', 'Judged by the content.', 'What matters is who the parties are, not what is shared.'],
      ['Neither, because it is only information', 'Thought information is not communication.', 'Sharing information is communication.'],
    ],
    e: 'Communication between people within one organisation is internal.',
    h: 'Are both people inside the organisation?',
  },
  {
    q: '{f} writes to its bank to ask for a loan. What kind of business communication is this?',
    a: 'External, because the bank is outside the organisation',
    w: [
      ['Internal, because it is about the firm’s own finance', 'Judged by the subject.', 'The bank is an outside party, whatever the subject is.'],
      ['Internal, because the firm wrote it', 'Looked only at the sender.', 'The receiver is outside the organisation.'],
      ['Neither, because banks have their own rules', 'Brought in a point that does not matter.', 'A letter to any outside party is external communication.'],
    ],
    e: 'Communication with an outside party such as a bank is external.',
    h: 'Who is the receiver?',
  },
  {
    q: 'What makes communication “business” communication?',
    a: 'It serves the goals of an organisation',
    w: [
      ['It takes place inside an office', 'Judged by the place.', 'A sales call at a customer’s home is also business communication.'],
      ['It is always in writing', 'Judged by the medium.', 'Meetings and calls are business communication too.'],
      ['It is always between a manager and a worker', 'Limited it to one pair of people.', 'It also covers colleagues, customers, suppliers and others.'],
    ],
    e: 'Business communication is the exchange of information within and outside an organisation to reach its goals.',
    h: 'Look at the purpose, not the place.',
  },
  {
    q: 'At a meeting {p} says nothing but looks at the clock again and again. {q} understands that {p} wants to leave. What does this show?',
    a: 'Communication can take place without words',
    w: [
      ['Communication needs at least one spoken word', 'Missed the message sent by behaviour.', 'A meaning passed without a word being spoken.'],
      ['Communication needs only a sender', 'Overlooked the person who understood.', '{q} received and understood the signal.'],
      ['Silence always means agreement', 'Read a rule into the silence.', 'Here the silence came with a sign of impatience.'],
    ],
    e: 'A gesture can carry meaning, so communication is not limited to words.',
    h: 'Was a meaning passed? How?',
  },
  {
    q: 'What is the least number of parties needed for communication between people?',
    a: 'Two: a sender and a receiver',
    w: [
      ['One: a sender', 'Left out the receiver.', 'A message that reaches no one shares nothing.'],
      ['Three: a sender, a receiver and a manager', 'Added a party that is not needed.', 'No manager is needed for an exchange between two people.'],
      ['Three: a sender, a channel and a receiver', 'Counted the channel as a party.', 'The channel is a medium, not a party.'],
    ],
    e: 'Something is shared only when one party sends and another receives.',
    h: 'Who has to be there for something to be shared?',
  },
  {
    q: 'A firm has sent one circular on safety and says, “Our communication on safety is finished for ever.” Which feature of communication does it forget?',
    a: 'Communication is a continuous process',
    w: [
      ['Communication is always in writing', 'Named something that is not a feature.', 'Communication may be spoken, written or without words.'],
      ['Communication is always from top to bottom', 'Named something that is not a feature.', 'It flows in every direction.'],
      ['Communication needs a formal order', 'Named something that is not a feature.', 'Much communication is informal.'],
    ],
    e: 'Communication goes on as long as the organisation works; it does not stop with one message.',
    h: 'Think about time.',
  },
];

export const NATURE: Facts = {
  about: 'the nature of communication',
  hint: 'The aim is a meaning shared between two sides.',
  yes: [
    ['It can take place without any words', 'Gestures, signs and pictures also carry meaning.'],
    ['It succeeds when the receiver gets the meaning intended', 'Shared understanding is the aim, not mere sending.'],
    ['It needs at least a sender and a receiver', 'There must be someone to share with.'],
    ['It is a continuous process in an organisation', 'Work goes on, so messages keep flowing.'],
    ['It can carry feelings as well as facts', 'People share ideas, facts, feelings and experience.'],
    ['It takes place at every level of an organisation', 'Every level sends and receives messages.'],
  ],
  no: [
    ['It is complete once the message has been sent', 'Took sending for communicating.', 'The message must also be received and understood.'],
    ['It takes place only through speech and writing', 'Left out communication without words.', 'Gestures, pictures and signals also communicate.'],
    ['It is a task for managers alone', 'Limited it to one level.', 'Everyone in an organisation sends and receives messages.'],
    ['It means giving orders and nothing more', 'Took one kind of message for the whole.', 'Orders are one kind; information, requests and feelings are also shared.'],
    ['It needs a machine such as a phone or a computer', 'Took the tools for the process.', 'Two people talking face to face need no machine.'],
    ['It is needed only when a firm is in trouble', 'Took it to be an emergency tool.', 'It is needed all the time for ordinary work.'],
  ],
};

// ---------------------------------------------------------------- c6: business uses

export const MARKETING: Category[] = [
  { id: 'ad', label: 'Advertising', means: 'Advertising is a paid, non-personal message to a mass audience.', near: 'pr' },
  { id: 'direct', label: 'Direct marketing', means: 'Direct marketing contacts chosen customers one by one by mail, phone or electronic message.', near: 'ad' },
  { id: 'promo', label: 'Sales promotion', means: 'Sales promotion uses short-term offers such as coupons and samples to speed up buying.', near: 'ad' },
  { id: 'personal', label: 'Personal selling', means: 'Personal selling is face-to-face talk with a buyer to close a sale.', near: 'direct' },
  { id: 'pr', label: 'Public relations', means: 'Public relations builds goodwill between an organisation and its public.', near: 'ad' },
];

export const MARKETING_SCENES: Scene[] = [
  ['{f} pays for a 30-second spot on a national television channel.', 'ad', 'It is paid for and goes to a mass audience with no personal contact.'],
  ['{f} puts up hoardings beside the highway.', 'ad', 'A hoarding is paid space seen by everyone who passes.'],
  ['A salesperson from {f} sits with a buyer, shows how a pump works, answers questions and takes the order.', 'personal', 'The talk is face to face and ends in a sale.'],
  ['{p} visits a shopkeeper, meets each objection as it comes and closes the deal on the spot.', 'personal', 'The seller and the buyer meet face to face.'],
  ['{f} puts a coupon for ₹ 20 off in each pack for one month.', 'promo', 'A short-term offer gives a reason to buy now.'],
  ['{f} hands out free samples of a new biscuit for a week.', 'promo', 'Free samples are a short-term push to try and buy.'],
  ['{f} sends a text message with a new price list to 300 past customers chosen from its records.', 'direct', 'Chosen customers are contacted one by one.'],
  ['{f} telephones customers whose service contracts end this month and offers a renewal.', 'direct', 'Chosen customers are contacted by phone.'],
  ['After a fire at its plant, {f} holds a press conference to explain what it is doing for the people nearby.', 'pr', 'The aim is the trust of the public, not a sale.'],
  ['{f} helps to run a health camp in the village near its factory and briefs the local press on it.', 'pr', 'It builds goodwill with the community.'],
];

export const MARKETING_EX: Examples = {
  ad: ['A paid page in a newspaper', 'A paid spot on the radio'],
  direct: ['A catalogue mailed to chosen customers', 'A phone call to each past buyer'],
  promo: ['A coupon inside the pack', 'A free sample for one week'],
  personal: ['A face-to-face sales talk with a buyer', 'A seller closing a deal across the counter'],
  pr: ['A press conference after an accident', 'A company magazine for the community'],
};

export const FORMATS: Category[] = [
  { id: 'gd', label: 'Group discussion', means: 'In a group discussion, a small group explores a topic together and looks for ideas or a solution.', near: 'debate' },
  { id: 'debate', label: 'Debate', means: 'In a debate, each speaker argues for or against a motion.', near: 'gd' },
  { id: 'speech', label: 'Speech', means: 'In a speech, one speaker addresses an audience.', near: 'pres', clash: ['pres'] },
  { id: 'pres', label: 'Presentation', means: 'A presentation explains a subject to an audience in a planned way, often with visual aids.', near: 'gd', clash: ['speech'] },
  { id: 'interview', label: 'Interview', means: 'An interview is a planned exchange of questions and answers, often to choose a candidate.', near: 'gd' },
];

export const FORMAT_SCENES: Scene[] = [
  ['Eight candidates sit in a circle for 15 minutes and share ideas on reducing food waste, while assessors watch.', 'gd', 'A group works on one topic together.'],
  ['Six trainees at {f} are given a problem and must talk it over and reach a common answer.', 'gd', 'The group looks for a solution together.'],
  ['{p} speaks for the motion “Offices should work four days a week” and {q} speaks against it.', 'debate', 'Each speaker takes a side on a motion.'],
  ['Two teams take fixed opposite sides on a topic, and a jury picks the winner.', 'debate', 'Fixed opposite sides mark a debate.'],
  ['The chairperson of {f} addresses 2,000 employees from a stage on the company’s foundation day.', 'speech', 'One speaker addresses a large audience.', { key: 'debate' }],
  ['{p} explains the half-year results to the board with charts on a screen.', 'pres', 'A subject is explained in a planned way with visual aids.'],
  ['{p} shows a new filing system to the staff of {f} with a set of slides.', 'pres', 'It is a planned explanation with visual aids.'],
  ['A panel at {f} asks {p} about past work and answers {p}’s questions about the post.', 'interview', 'Planned questions and answers are used to judge a candidate.'],
  ['The head of {f} speaks from the dais at a retirement function, with everyone else listening.', 'speech', 'One person speaks and the audience listens.', { key: 'debate' }],
];

export const IMPORTANCE_ITEMS: Item[] = [
  {
    q: 'Managers at {f} plan well, but supervisors never hear of the plans, so nothing is carried out. What does this show about communication?',
    a: 'Management functions cannot work without it',
    w: [
      ['It is needed only at the planning stage', 'Limited it to the stage that went well.', 'The plan failed because it was not passed on for action.'],
      ['It can take the place of planning', 'Overstated its role.', 'It carries plans to those who act; it does not replace them.'],
      ['It matters only to outside parties', 'Overlooked communication inside the firm.', 'The gap here is inside the organisation.'],
    ],
    e: 'Planning, organising, directing and controlling all depend on passing information to the people who act.',
    h: 'Why did a good plan fail?',
  },
  {
    q: 'Workers at {f} hear of every decision only through rumours. Which result follows most directly?',
    a: 'Trust between workers and management weakens',
    w: [
      ['Workers become more loyal to the firm', 'Reversed the effect.', 'Being left out lowers loyalty.'],
      ['Decisions reach workers without distortion', 'Overlooked how rumours change a message.', 'Rumours change as they pass from person to person.'],
      ['Managers no longer need to explain decisions', 'Took rumours for explanation.', 'The lack of explanation is the cause of the trouble.'],
    ],
    e: 'Open communication builds mutual trust; keeping people in the dark breaks it.',
    h: 'How do people feel when they are kept in the dark?',
  },
  {
    q: 'The directors of {f} approve a new plant using sales figures that left out half the branches. Which benefit of good communication was missing?',
    a: 'Better decisions based on full information',
    w: [
      ['Better service to customers and dealers', 'Named a benefit that this case does not test.', 'The fault was in the information used for a decision.'],
      ['A clear chain of command', 'Named a matter of structure.', 'Nothing suggests confusion over who reports to whom.'],
      ['Quicker recruitment and training of staff', 'Named an unrelated benefit.', 'No hiring is involved.'],
    ],
    e: 'A decision is only as good as the information that reaches those who decide.',
    h: 'What were the directors relying on?',
  },
  {
    q: '{f} answers every customer question within a day and explains each repair. Which result of good communication is this most directly aimed at?',
    a: 'Satisfied customers and a better reputation',
    w: [
      ['Fewer levels of management in the firm', 'Named a matter of structure.', 'Answering customers does not change the levels.'],
      ['A shorter chain of command for the staff', 'Named a matter of structure.', 'The chain of command is about who reports to whom.'],
      ['Lower wages for staff', 'Named something that does not follow.', 'Nothing here affects wages.'],
    ],
    e: 'Answering questions and solving problems improves service and the firm’s name.',
    h: 'Who is at the other end?',
  },
  {
    q: 'In a group discussion for a job at {f}, which act counts against a candidate?',
    a: 'Quoting a figure known to be made up',
    w: [
      ['Inviting a quiet member to speak', 'Took a leadership act for a fault.', 'Drawing others in shows leadership.'],
      ['Keeping eye contact with the group', 'Took good body language for a fault.', 'Eye contact is positive body language.'],
      ['Summing up the points made so far', 'Took a helpful act for a fault.', 'A summary helps the group to move ahead.'],
    ],
    e: 'False statements should never be made in a group discussion.',
    h: 'Which act is dishonest?',
  },
  {
    q: '{p} says, “A presentation cannot be given without slides.” What is the right reply?',
    a: 'It can: slides are an aid, not a necessity',
    w: [
      ['It cannot: slides are what make it a presentation', 'Took the aid for the thing itself.', 'A presentation is the planned explaining of a subject to an audience.'],
      ['It cannot, unless the audience has the slides on paper', 'Kept slides as a must in another form.', 'No slides are needed in any form.'],
      ['It can, but then it becomes a debate', 'Mixed up the formats.', 'A debate needs speakers for and against a motion.'],
    ],
    e: 'Presentation software is a common aid, but a planned talk without it is still a presentation.',
    h: 'Is the aid the same as the activity?',
  },
  {
    q: 'Which of these is a paid form of communication?',
    a: 'An advertisement on television',
    w: [
      ['A news report about a firm’s award', 'Took publicity for advertising.', 'The firm does not pay for a news report about it.'],
      ['Praise of a product by a happy buyer', 'Took word of mouth for advertising.', 'Word of mouth is free.'],
      ['A question from a reporter to the firm', 'Took a media question for advertising.', 'No space or time is bought.'],
    ],
    e: 'An advertiser pays for the space or time and is named as the sponsor.',
    h: 'For which one does a sponsor buy space or time?',
  },
  {
    q: 'Which of these is broadcast advertising?',
    a: 'A spot between songs on the radio',
    w: [
      ['A banner outside a railway station', 'Took outdoor advertising for broadcast.', 'Banners and billboards are outdoor advertising.'],
      ['A leaflet inside a newspaper', 'Took print for broadcast.', 'Newspapers, magazines and brochures are print media.'],
      ['A poster on the side of a bus', 'Took outdoor advertising for broadcast.', 'Posters on vehicles are outdoor advertising.'],
    ],
    e: 'Television and radio are the broadcast media.',
    h: 'Which one goes over the air?',
  },
];
