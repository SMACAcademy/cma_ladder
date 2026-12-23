/**
 * B03 banks: letters, internal papers, emails, reports and the writing process. The date and the subject
 * line are left out of every question on order, because sound layouts place them differently.
 */
import type { Category, Claim, Examples, Facts, Item, Scene, Sequence } from './B01.kit';

// ---------------------------------------------------------------- c1: parts of a letter

export const PARTS: Category[] = [
  { id: 'head', label: 'Letterhead', means: 'The letterhead (heading) gives the sender’s name and address.', near: 'inside', low: 'the letterhead' },
  { id: 'inside', label: 'Inside address', means: 'The inside address is the name and address of the receiver, written in the letter.', near: 'head', low: 'the inside address' },
  { id: 'sal', label: 'Salutation', means: 'The salutation is the greeting that opens the letter.', near: 'close', low: 'the salutation' },
  { id: 'subject', label: 'Subject line', means: 'The subject line tells in a few words what the letter is about.', near: 'sal', low: 'the subject line' },
  { id: 'close', label: 'Complimentary close', means: 'The complimentary close is the polite ending just above the signature.', near: 'sal', low: 'the complimentary close' },
  { id: 'encl', label: 'Enclosure note', means: 'The enclosure note, at the foot, lists the papers sent with the letter.', near: 'subject', low: 'the enclosure note' },
];

export const PART_EX: Examples = {
  head: ['“From: Kaveri Pumps, 14 Mill Road, Coimbatore” printed at the top', '“Konark Tools, Cuttack” printed at the top of its own letter'],
  inside: ['“To: The Purchase Manager, Nilgiri Foods, Ooty”', '“To: Ms Lakshmi Iyer, Himadri Paints, Siliguri”'],
  sal: ['“Dear Sir or Madam”', '“Dear Ms Iyer”'],
  subject: ['“Your order no. 418: delay in delivery”', '“Request for a price list of steel racks”'],
  close: ['“Yours faithfully”', '“Yours sincerely”'],
  encl: ['“Encl.: invoice no. 77 and test report”', '“Encl.: two catalogues”'],
};

export const LETTER: Sequence[] = [
  {
    of: 'a business letter',
    unit: 'part',
    steps: [
      ['Letterhead', 'The sender’s name and address stand at the top of the page.'],
      ['Inside address', 'The receiver’s name and address come below the sender’s own.'],
      ['Salutation', 'The greeting comes after the receiver has been named in the inside address.'],
      ['Body', 'The message begins only after the greeting.'],
      ['Complimentary close', 'The polite ending comes after the message is over.'],
      ['Signature', 'The writer signs below the complimentary close.'],
      ['Enclosure note', 'The list of papers sent along stands at the foot, below the signature.'],
    ],
    hint: 'Run down the page: who writes, to whom, greeting, message, ending.',
  },
];

// ---------------------------------------------------------------- c2: kinds of letter

export const LETTERS: Category[] = [
  { id: 'enq', label: 'Enquiry letter', means: 'In an enquiry letter a buyer asks for details such as price, quality and terms.', near: 'quo', low: 'an enquiry letter' },
  { id: 'quo', label: 'Quotation letter', means: 'In a quotation letter a seller answers an enquiry with prices and terms.', near: 'enq', low: 'a quotation letter' },
  { id: 'ord', label: 'Order letter', means: 'In an order letter a buyer asks the seller to supply stated goods.', near: 'enq', low: 'an order letter' },
  { id: 'com', label: 'Complaint letter', means: 'In a complaint letter a buyer reports a fault and asks for it to be put right.', near: 'rec', low: 'a complaint letter' },
  { id: 'rec', label: 'Recovery letter', means: 'In a recovery (collection) letter a seller asks for money that is due.', near: 'com', low: 'a recovery letter' },
];

export const LETTER_SCENES: Scene[] = [
  ['{f} writes to a rack maker to ask for its prices, sizes and delivery terms before deciding to buy.', 'enq', 'The buyer is only asking for details.'],
  ['{p}, who runs a school canteen, asks a dealer whether steel plates are in stock and wants a sample.', 'enq', 'The buyer is only asking for details.'],
  ['A paint firm tells {f} its price per litre, the discount and the date until which the price holds, as {f} had asked.', 'quo', 'The seller is replying to a request for prices.'],
  ['In answer to a buyer’s questions, {f} sends a letter listing prices, taxes and delivery charges.', 'quo', 'The seller is replying to a request for prices.'],
  ['{f} asks a supplier to send 200 cartons at the agreed price by 10 July.', 'ord', 'The buyer asks for stated goods to be supplied.'],
  ['Having compared three offers, {p} writes to the chosen seller asking it to supply 12 fans.', 'ord', 'The buyer asks for stated goods to be supplied.'],
  ['{f} writes that 40 of the 500 bottles received were cracked and asks for new ones.', 'com', 'The buyer reports a fault and wants it put right.'],
  ['{p} writes to a seller that only 9 of the 15 chairs ordered have come and asks for the rest.', 'com', 'The buyer reports a shortage and wants it put right.'],
  ['{f} reminds a customer that ₹ 48,000 for goods supplied in May is still unpaid.', 'rec', 'The seller asks for money that is due.'],
  ['For the second time, {f} politely asks a dealer to clear a bill that is two months overdue.', 'rec', 'The seller asks for money that is due.'],
];

export const LETTER_EX: Examples = {
  enq: ['“Please let us know your price for 50 desks”', '“Do you supply cotton tape, and at what rate?”'],
  quo: ['“Our price is ₹ 2,400 a desk, valid until 30 June”', '“As you asked, we list our rates below”'],
  ord: ['“Please supply 50 desks at ₹ 2,400 each by 5 July”', '“Kindly send us 30 rolls of tape as per your offer”'],
  com: ['“Six of the desks arrived with broken legs”', '“You have sent red tape and not white”'],
  rec: ['“Your bill of ₹ 1,20,000 has been due since 1 May”', '“This is our second reminder for the unpaid amount”'],
};

// ---------------------------------------------------------------- c3: layout and forms of address

export const LAYOUTS: Category[] = [
  { id: 'full', label: 'Full block', means: 'In full block every line starts at the left margin.', near: 'mod' },
  { id: 'mod', label: 'Modified block', means: 'In modified block the date and the close start near the centre or right, and paragraphs are not indented.', near: 'semi' },
  { id: 'semi', label: 'Semi-block', means: 'Semi-block is like modified block, but the first line of each paragraph is indented.', near: 'mod' },
  { id: 'simple', label: 'Simplified', means: 'The simplified layout starts at the left margin and leaves out the salutation and the complimentary close.', near: 'full', low: 'the simplified layout' },
];

export const LAYOUT_SCENES: Scene[] = [
  ['In a letter from {f}, the date, the greeting, each paragraph and the close all start at the left margin.', 'full', 'All the parts, the close included, start at the left.'],
  ['{p} types a letter with a greeting and a close and never moves away from the left margin.', 'full', 'Nothing is moved or indented, and the greeting and close are there.'],
  ['In a letter from {f}, only the date and the close stand to the right of centre. Paragraphs start flush at the left.', 'mod', 'The date and the close move; the paragraphs do not.'],
  ['{p} moves the date and “Yours faithfully” towards the right but gives no paragraph an indent.', 'mod', 'The date and the close move; the paragraphs do not.'],
  ['In a letter from {f}, the date and the close stand to the right, and the first line of each paragraph is set in by five spaces.', 'semi', 'The paragraphs are indented as well.'],
  ['{p} moves the date and the close to the right and also indents every paragraph.', 'semi', 'The paragraphs are indented as well.'],
  ['{f} sends a letter that starts at the left margin and has neither “Dear Sir” nor “Yours faithfully”.', 'simple', 'There is no salutation and no complimentary close.'],
  ['{p} replaces the greeting with a subject line in capitals and ends with only a name, all at the left margin.', 'simple', 'There is no salutation and no complimentary close.'],
];

export const CLOSE_ITEMS: Item[] = [
  {
    q: 'A letter opens with “Dear Sir or Madam”. By the usual convention, which complimentary close goes with it?',
    a: '“Yours faithfully”',
    w: [
      ['“Yours sincerely”', 'Used the close for a reader greeted by name.', '“Yours sincerely” goes with a greeting such as “Dear Ms Iyer”.'],
      ['“With love”', 'Used a private ending.', 'It belongs in a letter to family.'],
      ['“See you soon”', 'Used a casual ending.', 'It is not a close for a formal letter.'],
    ],
    e: 'When the reader is not named, the usual close is “Yours faithfully”.',
    h: 'Has the reader been greeted by name?',
  },
  {
    q: 'A letter opens with “Dear Ms Iyer”. By the usual convention, which complimentary close goes with it?',
    a: '“Yours sincerely”',
    w: [
      ['“Yours faithfully”', 'Used the close for a reader who is not named.', '“Yours faithfully” goes with “Dear Sir or Madam”.'],
      ['“To whom it may concern”', 'Took an opening for a close.', 'It is used to open a letter with no particular reader.'],
      ['“Encl.: as above”', 'Took the enclosure note for a close.', 'It lists papers sent with the letter.'],
    ],
    e: 'When the reader is greeted by name, the usual close is “Yours sincerely”.',
    h: 'Has the reader been greeted by name?',
  },
  {
    q: '{p} is writing to the head of a company whose name is not known. Which salutation fits?',
    a: '“Dear Sir or Madam”',
    w: [
      ['“Dear Friend”', 'Used a casual greeting.', 'The two do not know each other.'],
      ['“Yours faithfully”', 'Took the close for the greeting.', 'It stands at the end, not at the start.'],
      ['“Dear Ms”', 'Guessed a title and gave no name.', 'A title alone is not a form of address.'],
    ],
    e: 'It greets a reader whose name is not known without a guess.',
    h: 'The name is unknown. What greeting needs no name?',
  },
  {
    q: 'What does “Encl.” at the foot of a letter tell the reader?',
    a: 'Other papers are sent with it',
    w: [
      ['Copies have gone to others', 'Mixed it up with “cc”.', 'Copies sent to others are shown by “cc”.'],
      ['The letter is confidential', 'Took it for a marking of secrecy.', 'That is shown by the word “Confidential”.'],
      ['The letter runs to a second page', 'Took it for a page note.', 'It is about papers sent along.'],
    ],
    e: '“Encl.” is short for enclosure. It lets the reader check that every paper has arrived.',
    h: '“Encl.” is short for “enclosure”.',
  },
  {
    q: 'What does “cc: The Accounts Manager” at the foot of a letter tell the reader?',
    a: 'A copy has gone to the accounts manager',
    w: [
      ['The accounts manager has written the letter', 'Took the copy line for the signature.', 'The writer is the one who signs.'],
      ['A cheque is sent with the letter', 'Mixed it up with “Encl.”', 'Papers sent along are listed after “Encl.”'],
      ['The reader must reply to the accounts manager', 'Read an instruction into it.', 'It only says who else has received the letter.'],
    ],
    e: '“cc” shows openly who else has been sent a copy.',
    h: 'It is an open list of other readers.',
  },
  {
    q: 'A clerk at {f} writes the subject line “Letter”. Which subject line does its job for a letter about a late refund on order 512?',
    a: '“Order 512: refund not received”',
    w: [
      ['“Regarding the matter known to you”', 'Relied on the reader to recall the matter.', 'It does not say what the matter is.'],
      ['“Urgent!!!”', 'Showed urgency but not the topic.', 'The reader still does not know what it is about.'],
      ['“Refund”', 'Stopped at one word.', 'It does not say which order or what went wrong.'],
    ],
    e: 'A subject line should tell the reader the topic and the case at a glance.',
    h: 'Could the reader find the right file from it?',
  },
  {
    q: 'In which layout does the complimentary close start at the left margin, directly in line with the paragraphs?',
    a: 'Full block',
    w: [
      ['Modified block', 'Mixed up the two block layouts.', 'In modified block the close stands near the centre or right.'],
      ['Semi-block', 'Took the layout with the most indents.', 'In semi-block the close is to the right and the paragraphs are indented.'],
      ['Simplified', 'Forgot that this layout has no close.', 'The simplified layout leaves out the complimentary close.'],
    ],
    e: 'In full block every part, the close included, starts at the left.',
    h: 'Which layout never leaves the left margin but still has a close?',
  },
  {
    q: 'Which feature separates semi-block from modified block?',
    a: 'Paragraphs are indented',
    w: [
      ['The date is on the right', 'Named something they share.', 'In both, the date stands near the centre or right.'],
      ['There is no salutation', 'Mixed it up with the simplified layout.', 'Both have a salutation.'],
      ['The close is on the left', 'Mixed it up with full block.', 'In both, the close stands near the centre or right.'],
    ],
    e: 'The two look alike except that semi-block sets in the first line of each paragraph.',
    h: 'Look at the paragraphs, not at the date.',
  },
];

export const LAYOUT: Facts = {
  about: 'the layout of a business letter',
  hint: 'Picture the page: what stands at the left and what has moved?',
  yes: [
    ['Full block has no indented paragraphs', 'Every line starts at the left margin.'],
    ['Semi-block indents the first line of each paragraph', 'That indent is what sets it apart from modified block.'],
    ['Modified block moves the date and the close away from the left', 'They start near the centre or right.'],
    ['The simplified layout has no salutation', 'It leaves out both the greeting and the complimentary close.'],
    ['“Yours sincerely” goes with a greeting by name', 'It is the usual pair for “Dear Ms Iyer”.'],
  ],
  no: [
    ['Full block places the date at the right', 'Mixed it up with modified block.', 'In full block the date is at the left margin too.'],
    ['Modified block indents every paragraph', 'Mixed it up with semi-block.', 'Its paragraphs start at the left margin.'],
    ['The simplified layout ends with “Yours faithfully”', 'Forgot what this layout leaves out.', 'It has no complimentary close.'],
    ['“Yours faithfully” goes with “Dear Ms Iyer”', 'Swapped the two closes.', 'A greeting by name takes “Yours sincerely”.'],
    ['The inside address is the address of the sender', 'Mixed up the two addresses.', 'The inside address is that of the receiver.'],
  ],
};

// ---------------------------------------------------------------- c4: internal papers

export const PAPERS: Category[] = [
  { id: 'memo', label: 'Memorandum', means: 'A memorandum (memo) is a short written note used inside an organisation.', near: 'letter', clash: ['circ'], low: 'a memorandum' },
  { id: 'notice', label: 'Notice', means: 'A notice announces a coming event, such as a meeting, with its day, time and place.', near: 'agenda', clash: ['circ'], low: 'a notice' },
  { id: 'circ', label: 'Circular', means: 'A circular gives the same information to a large number of people.', near: 'letter', low: 'a circular' },
  { id: 'agenda', label: 'Agenda', means: 'An agenda is the list of items to be taken up at a meeting, in order.', near: 'min', low: 'an agenda' },
  { id: 'min', label: 'Minutes', means: 'Minutes are the written record of what was decided at a meeting.', near: 'agenda', low: 'minutes' },
  { id: 'letter', label: 'Business letter', means: 'A business letter is a formal message, usually to someone outside the organisation.', near: 'memo', low: 'a business letter' },
];

export const PAPER_SCENES: Scene[] = [
  ['{p}, a department head at {f}, sends one officer a short written note with “To, From, Date, Re” at the top and no greeting.', 'memo', 'The four headings and the missing greeting mark a memo.'],
  ['The managing director of {f} sends the sales manager a brief internal note about late reports.', 'memo', 'It is a short written note inside the organisation.'],
  ['A sheet on the board at {f} says that the annual meeting will be held on 12 August at 3 p.m. in the main hall.', 'notice', 'It announces a coming meeting with its day, time and place.'],
  ['{f} informs members, well before the day, when and where the general meeting will be held.', 'notice', 'It announces a coming meeting.'],
  ['{f} sends the same printed sheet on new prices to all 700 of its dealers.', 'circ', 'The same information goes to a large number of people.'],
  ['{f} tells all its customers of a change of address by one identical printed message.', 'circ', 'The same information goes to a large number of people.'],
  ['A numbered list reads: 1. Apologies. 2. Last month’s sales. 3. New warehouse. 4. Date of the next meeting. It is sent out before the meeting.', 'agenda', 'It lists the items to be taken up.', { not: ['notice'] }],
  ['{p} draws up the order in which the committee will take its five topics next Friday.', 'agenda', 'It fixes the items and their order.'],
  ['After the meeting {p} writes: “It was resolved to buy a second lorry. Action: transport head.”', 'min', 'It records a decision that has been taken.'],
  ['{p} keeps the signed record of who attended the committee meeting at {f} and what it decided.', 'min', 'It is the record of the meeting.'],
  ['{f} writes to its insurance company, with “Dear Sir or Madam” at the top and a signature at the end, about a claim.', 'letter', 'It is a formal message to an outsider.'],
  ['{p} writes formally on the letterhead of {f} to a supplier in another city.', 'letter', 'It is a formal message to an outsider.'],
];

export const MEMO: Facts = {
  about: 'a memorandum',
  hint: 'A memo stays inside the organisation.',
  yes: [
    ['It has no salutation and no complimentary close', 'The “To” and “From” lines do that work.'],
    ['It is meant for use inside the organisation', 'Outsiders are sent letters.'],
    ['Its plural may be written “memoranda”', 'The word is Latin; “memorandums” is also used.'],
    ['It states the subject after the word “Re” or “Subject”', 'This tells the reader the topic at once.'],
    ['It can be sent to one person or to many', 'A memo may go to one officer or to a whole department.'],
  ],
  no: [
    ['It must end with “Yours faithfully”', 'Gave a memo a part of a letter.', 'A memo has no complimentary close.'],
    ['It is the usual way to write to a customer', 'Used an internal paper for an outsider.', 'A customer is sent a letter or an email.'],
    ['It must carry the inside address of the reader', 'Gave a memo a part of a letter.', 'The name or post after “To” is enough within one organisation.'],
    ['It is a record of the decisions of a meeting', 'Mixed it up with minutes.', 'Decisions of a meeting are recorded in minutes.'],
    ['It has to be at least two pages long', 'Took it for a report.', 'A memo is short.'],
  ],
};

export const MEETING: Facts = {
  about: 'the papers of a meeting',
  hint: 'Before the meeting, or after it?',
  yes: [
    ['The agenda is prepared before the meeting', 'It tells members what will be taken up.'],
    ['Minutes record the decisions taken', 'They are the proof of what was agreed.'],
    ['A notice of a meeting gives its day, time and place', 'Members need these in order to attend.'],
    ['Minutes are written in the past tense', 'They describe what has already taken place.'],
    ['Minutes name those who were present', 'The record shows who took part.'],
    ['An agenda lists items in the order of business', 'The meeting follows that order.'],
  ],
  no: [
    ['Minutes are sent out to say when the meeting will be held', 'Mixed up minutes with the notice.', 'The notice calls the meeting; minutes record it.'],
    ['The agenda records how each member voted', 'Mixed up the agenda with minutes.', 'Voting takes place at the meeting, after the agenda is written.'],
    ['Minutes should give the note-taker’s own opinions', 'Took a record for a comment.', 'Minutes are a neutral record of what was decided.'],
    ['A notice of a meeting is sent after the meeting', 'Reversed the timing.', 'It must reach members in time for them to attend.'],
    ['An agenda is needed only if members disagree', 'Limited it to disputes.', 'Every meeting needs a clear list of items.'],
    ['Minutes must repeat every word that was spoken', 'Took minutes for a full transcript.', 'They give the main points and the decisions.'],
  ],
};

// ---------------------------------------------------------------- c5: email

export const EMAIL_ITEMS: Item[] = [
  {
    q: '{p} emails 60 customers at once and must not reveal their addresses to one another. Where should the 60 addresses go?',
    a: 'In the Bcc line',
    w: [
      ['In the Cc line', 'Mixed up Cc and Bcc.', 'Everyone can see the addresses in Cc.'],
      ['In the To line', 'Used the open line.', 'Everyone can see the addresses in To.'],
      ['In the subject line', 'Used the line for the topic.', 'The subject line does not send mail to anyone.'],
    ],
    e: 'Bcc means blind carbon copy: the readers do not see who else is on that line.',
    h: 'The B in one of these stands for “blind”.',
  },
  {
    q: '{p} writes to a supplier and wants the stores head to be kept informed, openly. In which line does the stores head’s address go?',
    a: 'The Cc line',
    w: [
      ['The Bcc line', 'Hid a copy that was meant to be open.', 'The supplier would not see that the stores head has a copy.'],
      ['The subject line', 'Used the line for the topic.', 'The subject line does not send mail to anyone.'],
      ['The signature', 'Took the sender’s details for an address line.', 'A name in the signature receives nothing.'],
    ],
    e: 'Cc is for people who should know but need not act, and everyone can see it.',
    h: 'For information, and visible to all.',
  },
  {
    q: 'Which subject line best helps a busy reader at {f}?',
    a: '“Approval needed by 5 July: hire of a van”',
    w: [
      ['“Please read this mail when you have some time”', 'Asked for attention without giving the topic.', 'It says nothing about the content.'],
      ['“HELLO!!!”', 'Used capitals and marks in place of content.', 'It gives no topic and looks like shouting.'],
      ['“Re: Re: Fwd: Re: your old mail of last month”', 'Left an old subject on a new matter.', 'It does not tell what is wanted now.'],
    ],
    e: 'It gives the topic, the action wanted and the date.',
    h: 'Topic, action, date.',
  },
  {
    q: '{p} writes “the rate list is attached” and presses send, but the list does not go. What would have prevented this?',
    a: 'Checking the attachment before sending',
    w: [
      ['Marking the email as urgent', 'Added a flag, not the file.', 'A flag does not attach a file.'],
      ['Copying the email to several more people', 'Spread the mistake.', 'More people would get an email with no file.'],
      ['Writing the subject in capitals', 'Changed the look.', 'Capitals do not attach a file.'],
    ],
    e: 'A last look before sending catches missing files, wrong addresses and spelling slips.',
    h: 'When is the last chance to notice?',
  },
  {
    q: '{f} wants dealers to send stock figures by email. Which closing line makes the action clearest?',
    a: '“Please send your 30 June stock figures by 4 July.”',
    w: [
      ['“We hope to hear from you at some time about this.”', 'Hoped for a reply but asked for nothing definite.', 'It names neither the thing wanted nor the date.'],
      ['“Stock figures are always useful to a business.”', 'Made a comment in place of a request.', 'The dealer is not asked to do anything.'],
      ['“Kindly do the needful at the earliest.”', 'Used a set phrase that names no action.', 'The dealer must guess what is wanted.'],
    ],
    e: 'It says what is wanted and by when.',
    h: 'What, and by when?',
  },
  {
    q: 'What belongs in the signature block of a business email?',
    a: 'The sender’s name, post, firm and contact details',
    w: [
      ['The receiver’s name, post, firm and postal address', 'Mixed up the sender and the receiver.', 'That would be the inside address of a letter.'],
      ['A list of the files that have been attached', 'Mixed it up with a list of enclosures.', 'The signature tells who the sender is.'],
      ['The full text of the earlier emails', 'Mixed it up with the email thread.', 'The signature is a few lines on the sender.'],
    ],
    e: 'The block tells the reader who is writing and how to reach that person.',
    h: 'It takes the place of a signed name on paper.',
  },
  {
    q: 'In which situation at {f} should {p} use “Reply” and not “Reply all”?',
    a: 'Telling the organiser alone that {p} cannot attend',
    w: [
      ['Telling the whole team that the venue has changed', 'Left out people who need the news.', 'Everyone needs a change of venue.'],
      ['Correcting a wrong date sent to the full group', 'Left a mistake with the others.', 'All who got the wrong date need the right one.'],
      ['Answering a question that all members asked', 'Left out people who are waiting.', 'All the members need the answer.'],
    ],
    e: 'Only the organiser needs to know, so a reply to all would clutter other inboxes.',
    h: 'Who needs this information?',
  },
  {
    q: 'A video file for a client is too large for {p}’s mail system to send. What should {p} do?',
    a: 'Share a link to the file, with access for the client',
    w: [
      ['Keep pressing send until it goes through', 'Repeated an act that cannot work.', 'The size limit does not change.'],
      ['Send the email without the file and say nothing', 'Hid the problem.', 'The client would be left without the file.'],
      ['Paste the name of the file into the subject line', 'Took a name for the file itself.', 'A name does not deliver the content.'],
    ],
    e: 'A file-sharing link gets round the size limit and keeps the inbox light.',
    h: 'If the file cannot travel, what can?',
  },
];

export const EMAIL: Facts = {
  about: 'a business email',
  hint: 'Think of the address lines, the subject and the tone.',
  yes: [
    ['Addresses in Bcc are hidden from the other readers', 'That is what “blind” copy means.'],
    ['Addresses in Cc can be seen by all the readers', 'Cc is an open copy.'],
    ['It can be used later as a record of what was said', 'An email is a written document and can be kept.'],
    ['Writing it all in capitals reads as shouting', 'By convention capitals stand for a raised voice.'],
    ['It can be forwarded without the sender’s knowledge', 'The sender has no control once it is sent.'],
  ],
  no: [
    ['People in Cc are hidden from the person in To', 'Mixed up Cc and Bcc.', 'Cc is visible; only Bcc is hidden.'],
    ['It needs no subject line if it is short', 'Judged the need by the length.', 'The subject helps the reader to sort and find it.'],
    ['It is private, so any secret may be put in it', 'Trusted that no one else will see it.', 'It can be forwarded, copied or sent to a wrong address.'],
    ['It has no value as evidence, since it is not on paper', 'Tied evidence to paper.', 'Electronic records can be used as evidence.'],
    ['It should always be sent to all the staff', 'Took more readers for better communication.', 'It should go only to those who need it.'],
  ],
};

export const EMAIL_CLAIMS: Claim[] = [
  { a: 'A mass email to customers should list them in Bcc.', r: 'Bcc hides the addresses from the other readers.', is: 'explains', why: 'Hiding the addresses protects each customer’s privacy, and that is the reason for using Bcc.' },
  { a: 'A business email should have a definite subject line.', r: 'The subject line helps the reader to sort and find the message.', is: 'explains', why: 'The help it gives to the reader is the reason for having it.' },
  { a: 'Secrets should not be put in an ordinary email.', r: 'An email can be forwarded to others without the sender knowing.', is: 'explains', why: 'The risk of forwarding is the reason for caution.' },
  { a: 'A business email should be checked for errors before it is sent.', r: 'Addresses in Cc can be seen by all the readers.', is: 'no link', why: 'Both are true, but the visibility of Cc does not explain the need to check for errors.' },
  { a: 'An angry email should be held back until the writer has calmed down.', r: 'A signature block gives the sender’s contact details.', is: 'no link', why: 'Both are true, but the signature block has nothing to do with holding back an angry email.' },
  { a: 'Very large files are better shared by a link.', r: 'A file sent by link takes more space in the reader’s inbox.', is: 'reason false', why: 'A link takes hardly any space. The advice is right because attachments fill the inbox.' },
  { a: 'A message in all capitals should be avoided.', r: 'Capitals are read as a sign of a soft tone.', is: 'reason false', why: 'Capitals are read as shouting, not as a soft tone, so the reason is false.' },
  { a: 'Everyone in the firm should be copied on every email.', r: 'Needless emails take up the reader’s time.', is: 'assertion false', why: 'Only those who need an email should get it, so the assertion is false.' },
  { a: 'People in Cc cannot be seen by the person in To.', r: 'People in Bcc cannot be seen by the person in To.', is: 'assertion false', why: 'Cc is open and Bcc is hidden, so only the reason is true.' },
];

// ---------------------------------------------------------------- c6: reports

export const REPORTS: Category[] = [
  { id: 'info', label: 'Information report', means: 'An information report gives facts only, with no comment or suggestion.', near: 'ana', clash: ['routine', 'special'], low: 'an information report' },
  { id: 'ana', label: 'Analytical report', means: 'An analytical report gives facts and explains what they mean.', near: 'info', clash: ['special', 'res'], low: 'an analytical report' },
  { id: 'res', label: 'Research report', means: 'A research report sets out the results of a study of a stated problem.', near: 'info', low: 'a research report' },
  { id: 'stat', label: 'Statutory report', means: 'A statutory report is one that the law requires.', near: 'special', clash: ['routine'], low: 'a statutory report' },
  { id: 'routine', label: 'Routine report', means: 'A routine report is submitted at regular intervals.', near: 'special', low: 'a routine report' },
  { id: 'special', label: 'Special report', means: 'A special report is called for once, on a particular matter.', near: 'routine', low: 'a special report' },
];

export const REPORT_SCENES: Scene[] = [
  ['{p} lists the number of visitors to a trade fair, stall by stall, and adds no comment or advice.', 'info', 'It gives facts and nothing more.'],
  ['A report at {f} gives only the names, sizes and rents of ten vacant shops, with no opinion.', 'info', 'It gives facts and nothing more.'],
  ['{p} not only gives the sales figures but also explains why sales in the south fell and what it means.', 'ana', 'It explains the facts.'],
  ['A report at {f} sets out the costs of two machines and reasons which one is cheaper to run.', 'ana', 'It weighs and explains the facts.'],
  ['A team studies for a year how farmers store grain, tests its idea on 400 farms and writes up the results.', 'res', 'It sets out the results of a study.', { not: ['special'] }],
  ['{p} frames a problem, collects data from 600 homes, and reports the findings and the method.', 'res', 'It sets out the results of a study.', { not: ['special'] }],
  ['Company law requires the board of {f} to attach a report to its yearly financial statements.', 'stat', 'The law requires it.'],
  ['{f} files a report with a government office because an Act says that it must.', 'stat', 'The law requires it.'],
  ['Every Monday {p} sends the manager last week’s attendance.', 'routine', 'It comes at regular intervals.'],
  ['The stores section of {f} gives the plant head a stock report on the last day of each month.', 'routine', 'It comes at regular intervals.'],
  ['After a fire, the head of {f} asks {p} for a one-time report on the damage.', 'special', 'It is called for once, on one matter.'],
  ['The lift at {f} broke down yesterday, and {p} is asked for a one-off report on it.', 'special', 'It is called for once, on one matter.'],
];

export const FORMAL_REPORT: Facts = {
  about: 'a formal report',
  hint: 'Think of a long report for the top management.',
  yes: [
    ['It follows a set structure with headings', 'A prescribed form makes it easy to follow and to check.'],
    ['It is written in an impersonal style', 'It says “it was found” and not “I feel”.'],
    ['It usually deals with a complex and unusual matter', 'Routine matters are left to short informal reports.'],
    ['It normally ends with recommendations', 'It is meant to help top management to decide.'],
    ['It may go to readers outside the organisation', 'Owners, lenders and officials may read it.'],
  ],
  no: [
    ['It is written every day by each worker', 'Mixed it up with a routine note.', 'A formal report is written only now and then.'],
    ['It avoids charts and tables', 'Reversed its use of visual aids.', 'Formal reports use charts and tables freely.'],
    ['It is always shorter than an informal report', 'Reversed the lengths.', 'It is usually the longer of the two.'],
    ['It has no fixed form', 'Mixed it up with an informal report.', 'A prescribed form is its mark.'],
    ['It uses a chatty and personal style', 'Mixed it up with an informal report.', 'Its style is impersonal.'],
  ],
};

export const INFORMAL_REPORT: Facts = {
  about: 'an informal report',
  hint: 'Think of a short note on the day’s work.',
  yes: [
    ['It is usually short', 'It deals with one simple matter.'],
    ['It is often written by a subordinate for a superior', 'It reports on day-to-day work.'],
    ['It normally stays inside the organisation', 'It helps managers with everyday decisions.'],
    ['It may use a direct and personal style', '“I checked the lock at 9 p.m.” is acceptable.'],
    ['It deals mostly with matters that come up often', 'Recurring matters need only a short report.'],
  ],
  no: [
    ['It must have a cover page and an index', 'Gave it the parts of a formal report.', 'A short report needs neither.'],
    ['It is written mainly for outsiders', 'Reversed the readers.', 'It normally stays within the organisation.'],
    ['It must be written by an outside expert', 'Mixed it up with a formal report.', 'It is usually written by a member of the staff.'],
    ['It must end with recommendations', 'Made a rule of what is optional.', 'An informal report may only state facts.'],
    ['It is used for one-time decisions of the board', 'Mixed it up with a formal report.', 'Such decisions call for a formal report.'],
  ],
};

export const REPORT_ORDER: Sequence[] = [
  {
    of: 'a formal business report',
    unit: 'part',
    steps: [
      ['Cover page', 'The title and the writer’s name come before everything else.'],
      ['Executive summary', 'The short summary follows the opening pages, so that a busy reader meets it first.'],
      ['Main sections', 'The detail comes after the summary.'],
      ['Conclusions and recommendations', 'Conclusions rest on the detail, so they follow the main sections.'],
      ['Appendix', 'Supporting papers are placed at the very end.'],
    ],
    hint: 'Title, summary, detail, what follows from it, supporting papers.',
  },
];

// ---------------------------------------------------------------- c7: audience, process, proposal

export const AUDIENCE: Category[] = [
  { id: 'friend', label: 'Friendly audience', means: 'A friendly audience already agrees; the writer needs only to reinforce its view.', near: 'uninf', low: 'a friendly audience' },
  { id: 'uninf', label: 'Uninformed audience', means: 'An uninformed audience does not know the facts; the writer must first explain them.', near: 'apath', low: 'an uninformed audience' },
  { id: 'apath', label: 'Apathetic audience', means: 'An apathetic audience is not interested; the writer must first show why the matter concerns it.', near: 'hostile', low: 'an apathetic audience' },
  { id: 'hostile', label: 'Hostile audience', means: 'A hostile audience disagrees from the start; the writer must meet its objections.', near: 'apath', low: 'a hostile audience' },
];

export const AUDIENCE_SCENES: Scene[] = [
  ['{f} writes to buyers who have bought from it for years and praise it to others.', 'friend', 'They are already on the firm’s side.'],
  ['{p} addresses staff who themselves asked for the new canteen and are pleased with it.', 'friend', 'They already agree with the speaker.'],
  ['{f} writes about its water filter to villagers who have never heard of such a thing.', 'uninf', 'They lack the facts.'],
  ['{p} explains an insurance plan to young workers who do not know what insurance is.', 'uninf', 'They lack the facts.'],
  ['{f} sends a message on fire safety to tenants who know the rules but could not care less.', 'apath', 'They know the facts but are not interested.'],
  ['{p} speaks on saving electricity to a hall of people who are yawning and wish to go home.', 'apath', 'They are not interested.'],
  ['{f} writes to residents who have signed a petition against its new plant.', 'hostile', 'They disagree from the start.'],
  ['{p} must explain a price rise to dealers who have already refused to accept it.', 'hostile', 'They disagree from the start.'],
];

export const WRITING: Sequence[] = [
  {
    of: 'the writing process',
    unit: 'step',
    steps: [
      ['Decide the purpose and the reader', 'What to write depends on why and for whom.'],
      ['Write the first draft', 'A draft needs a purpose and a reader to aim at.'],
      ['Revise and edit the draft', 'There must be a draft before it can be cut and corrected.'],
      ['Proofread the final version', 'The last check is made on the edited text, or new slips stay in.'],
      ['Send it to the reader', 'It should go out only after the last check.'],
    ],
    hint: 'Plan, write, improve, check, send.',
  },
];

export const PROPOSAL_ITEMS: Item[] = [
  {
    q: 'What is the aim of a business proposal from {f} to a possible client?',
    a: 'To win a piece of work from the client',
    w: [
      ['To record what was decided at a meeting', 'Mixed it up with minutes.', 'Minutes record decisions; a proposal seeks business.'],
      ['To demand money that is overdue', 'Mixed it up with a recovery letter.', 'A proposal comes before the work, not after it.'],
      ['To tell all staff of a new rule', 'Mixed it up with a circular.', 'A proposal goes to a possible client.'],
    ],
    e: 'A proposal is a written offer that shows how the firm can meet a need and asks for the work.',
    h: 'What does the writer hope to get?',
  },
  {
    q: 'Which opening suits a proposal by {f} to a school whose water pump often fails?',
    a: '“Your pump failed nine times last year. We can end that.”',
    w: [
      ['“We were founded long ago and have 14 branches in 6 states.”', 'Started with the writer.', 'The client wants to know about its own problem first.'],
      ['“Our price is firm, and it cannot be changed for anyone.”', 'Started with the price.', 'A price means little before the need and the solution are shown.'],
      ['“This proposal has many pages, so please be patient.”', 'Started with an apology.', 'It gives the client no reason to read on.'],
    ],
    e: 'A proposal should start from the client’s problem and lead to a solution.',
    h: 'Whose problem should come first?',
  },
  {
    q: '{f} wants a client to believe that it can do the job. What should its proposal include for this purpose?',
    a: 'Samples and results of similar work done before',
    w: [
      ['Stronger words such as “best” and “unmatched”', 'Took praise for proof.', 'Claims without evidence do not build trust.'],
      ['A longer list of the client’s faults', 'Attacked the reader.', 'It hurts the relation and proves nothing about the firm.'],
      ['A promise that no questions will be needed', 'Closed the door on doubts.', 'A client who cannot ask will not trust.'],
    ],
    e: 'Evidence of past work gives the proposal credibility.',
    h: 'Proof or praise?',
  },
  {
    q: '{p} finishes a draft and wants to know what to do at the revising and editing stage. Which task belongs there?',
    a: 'Cutting needless words and mending sentences',
    w: [
      ['Deciding who the reader is', 'Went back to planning.', 'The reader is fixed before the draft is written.'],
      ['Sending the text to the reader', 'Jumped ahead.', 'The text has still to be corrected and proofread.'],
      ['Writing the first version without a stop', 'Named the drafting stage.', 'The draft is already finished.'],
    ],
    e: 'Editing works on an existing draft: it cuts, corrects and clears up.',
    h: 'A draft exists. What is done to it?',
  },
  {
    q: 'Why should {p} not stop to mend each spelling slip while writing a first draft?',
    a: 'It breaks the flow of ideas, and slips can be mended later',
    w: [
      ['Spelling does not matter in business writing at any stage', 'Turned “later” into “never”.', 'Spelling is put right when the draft is edited.'],
      ['The reader will put the spelling right while reading', 'Left the work to the reader.', 'Errors lower the reader’s trust.'],
      ['The first draft is the version that goes to the reader', 'Took the draft for the final text.', 'A first draft is never what is sent.'],
    ],
    e: 'The first draft is for getting the ideas down. Correction has its own stage.',
    h: 'What is a first draft for?',
  },
  {
    q: '{f} sends the same technical proposal, word for word, to an engineer and to a school principal. Which rule of writing does it break?',
    a: 'Suit the text to the reader',
    w: [
      ['Keep a copy of the text', 'Named a rule on filing.', 'Nothing is said about copies.'],
      ['Check the figures', 'Named a rule on accuracy.', 'Nothing suggests that a figure is wrong.'],
      ['Write the date at the top', 'Named a rule on layout.', 'Nothing suggests that the date is missing.'],
    ],
    e: 'The two readers know different things, so the words and the detail should differ.',
    h: 'What differs between the two readers?',
  },
  {
    q: '{p} is writing to a hostile audience about shifting a bus stop. Which approach fits such readers?',
    a: 'Acknowledge their concern first, then give the facts',
    w: [
      ['Tell them that they are wrong in the first line', 'Attacked closed minds head-on.', 'It makes them more hostile.'],
      ['Assume that they agree and give only the date', 'Treated them as a friendly audience.', 'They disagree, and that has to be dealt with.'],
      ['Explain what a bus stop is and how it works', 'Treated them as an uninformed audience.', 'They know the facts; they object to the plan.'],
    ],
    e: 'Hostile readers listen only after their objection has been heard.',
    h: 'What must happen before such readers will listen?',
  },
  {
    q: 'Which part of a formal report should a director with two minutes to spare read?',
    a: 'The executive summary',
    w: [
      ['The appendix', 'Chose the supporting papers.', 'It holds details for those who want to check.'],
      ['The table of contents', 'Took a list of topics for the findings.', 'It names the sections but not the results.'],
      ['The cover page', 'Took the title for the findings.', 'It gives only the title and the writer.'],
    ],
    e: 'The summary gives the purpose, the main findings and the recommendations in brief.',
    h: 'Which part gives the results in brief?',
  },
];
