/**
 * B05 banks: legal aspects, graphics and references. Law taught: criminal defamation under the Bharatiya
 * Nyaya Sanhita, 2023; the Copyright Act, 1957; and the scheme (roles, consent) of the Digital Personal
 * Data Protection Act, 2023. Its parts take effect in stages under the notification of 13 November 2025
 * (the Board at once, the main duties eighteen months later), so no question says what is already in
 * force. No term, limit or punishment is stated, because those can change.
 */
import type { Category, Claim, Examples, Facts, Item, Scene } from './B01.kit';

// ---------------------------------------------------------------- c1: defamation

export const DEFAMATION_ITEMS: Item[] = [
  {
    q: '{p} writes a false and harmful letter about {q}, addressed to {q}, and only {q} ever reads it. Why is this not defamation of {q}?',
    a: 'No third person has come to know of it',
    w: [
      ['A letter to anyone can never be defamatory', 'Took defamation to be spoken only.', 'Written words can defame as well as spoken ones.'],
      ['{q} is not a company', 'Limited defamation to companies.', 'A person can be defamed as well as a company.'],
      ['The letter is false', 'Took falsity for a defence.', 'A false statement is more dangerous, not less.'],
    ],
    e: 'Reputation is what others think of a person, so the statement must reach someone else.',
    h: 'Whose opinion makes up a reputation?',
  },
  {
    q: '{p} publishes a false story that {f} sells stolen goods. Can {f}, a company, be defamed?',
    a: 'Yes, the law covers a company as well as a person',
    w: [
      ['No, only a human being has a reputation', 'Limited reputation to human beings.', 'A company’s good name can be harmed too.'],
      ['No, a company can only be cheated', 'Mixed up two offences.', 'Cheating is a different matter; the good name is protected as well.'],
      ['Yes, but only if its directors are named in the story', 'Added a condition.', 'A statement about the company itself is enough.'],
    ],
    e: 'The Bharatiya Nyaya Sanhita expressly includes a statement about a company or an association.',
    h: 'Does a business have a good name to lose?',
  },
  {
    q: 'Which law now deals with defamation as a crime in India?',
    a: 'Bharatiya Nyaya Sanhita, 2023',
    w: [
      ['Copyright Act, 1957', 'Mixed up reputation with creative work.', 'It protects works such as books and music.'],
      ['Companies Act, 2013', 'Picked the law on companies.', 'It governs how companies are formed and run.'],
      ['Consumer Protection Act, 2019', 'Picked the law on consumers.', 'It protects buyers of goods and services.'],
    ],
    e: 'The Bharatiya Nyaya Sanhita is the general criminal law, and defamation is one of its offences.',
    h: 'Look for the general criminal law.',
  },
  {
    q: '{f} publishes a cartoon that shows {q} putting the firm’s cash into a private bag. No words are used, and the suggestion is false. Can it be defamatory?',
    a: 'Yes, a picture can make a harmful charge',
    w: [
      ['No, because defamation needs written words', 'Limited it to words.', 'Signs and visible representations are covered too.'],
      ['No, because a cartoon is only a joke', 'Took humour for a defence.', 'A joke that makes a false charge can still harm.'],
      ['Yes, but only if a caption is printed', 'Added a condition.', 'A visible representation is enough without a caption.'],
    ],
    e: 'The law covers spoken words, written words, signs and visible representations.',
    h: 'What does a reader conclude from the cartoon?',
  },
  {
    q: '{p} finds that {q} has taken money and reports it in good faith to the head of {f}, who has authority over {q}. How does the criminal law of defamation treat this?',
    a: 'It is protected as a complaint to authority',
    w: [
      ['It is defamation, because it harms {q}', 'Stopped at the harm.', 'A good-faith complaint to a person in authority is an exception.'],
      ['It is defamation unless {q} agrees to it', 'Added a need for consent.', 'The person complained of need not agree.'],
      ['It is protected only if printed in a newspaper', 'Reversed the effect of publicity.', 'Wide publicity would weaken the protection, not create it.'],
    ],
    e: 'An accusation made in good faith to someone with lawful authority over the person is one of the exceptions.',
    h: 'To whom was it said, and in what spirit?',
  },
  {
    q: 'Under the criminal law, when is a true statement that harms a person’s reputation excused on the ground of truth?',
    a: 'When making it public is for the public good',
    w: [
      ['In every case, since truth is always enough', 'Left out half of the rule.', 'The exception asks for public good as well as truth.'],
      ['When the person who made it was angry', 'Took anger for an excuse.', 'Anger is not part of the exception.'],
      ['When it is written and not spoken', 'Turned on the medium.', 'The same rule applies to both.'],
    ],
    e: 'The exception has two parts: the statement is true, and it is for the public good that it be made.',
    h: 'Truth is one part. What is the other?',
  },
  {
    q: 'A reviewer writes in good faith that a play staged for the public by {f} was dull and badly acted. Why is this not defamation under the criminal law?',
    a: 'It is a fair opinion on a public performance',
    w: [
      ['A play has no owner', 'Gave a false reason.', 'A play does have an owner; that is not the point.'],
      ['Reviews are never published', 'Gave a false reason.', 'Reviews are written to be published.'],
      ['The law protects only the reviewer’s employer', 'Made up a limit.', 'The protection is for the opinion, whoever gives it.'],
    ],
    e: 'One who puts a work before the public invites judgement on it. A good-faith opinion on its merits is an exception.',
    h: 'What had the firm invited the public to do?',
  },
  {
    q: '{p} did not start a false rumour about {q} but posted it again on a public page. What is the position on defamation?',
    a: 'Repeating it can be defamation too',
    w: [
      ['Only the first person can be liable', 'Took repetition to be safe.', 'Each publication can do fresh harm.'],
      ['A post online is outside the law', 'Thought that the law stops at the internet.', 'Written words posted online are published words.'],
      ['It is safe if {p} adds “as heard”', 'Took a label for a defence.', 'The label does not make the charge true or harmless.'],
    ],
    e: 'A person who publishes a harmful charge can be answerable even if someone else said it first.',
    h: 'Does the harm stop with the first speaker?',
  },
];

export const DEFAMATION: Facts = {
  about: 'defamation under the criminal law of India',
  hint: 'Ask: was a harmful charge made, did others learn of it, and does an exception apply?',
  yes: [
    ['It can be committed by signs or pictures as well as words', 'Visible representations are covered.'],
    ['A company can be defamed', 'The law expressly covers a company or an association.'],
    ['A charge made in an ironical way can be defamatory', 'What counts is the charge that is conveyed.'],
    ['A good-faith warning given to protect another may be excused', 'A caution for the good of the person warned is an exception.'],
    ['A true report of a court’s proceedings is excused', 'It is one of the listed exceptions.'],
  ],
  no: [
    ['It can be committed by spoken words only', 'Limited it to speech.', 'Writing, signs and pictures are covered too.'],
    ['Truth alone is enough, even without any public good', 'Left out half of the exception.', 'The statement must also be for the public good.'],
    ['It is complete even if no one but the person concerned learns of it', 'Overlooked publication.', 'It must reach someone else.'],
    ['Nothing said about a dead person can be defamation', 'Took death for the end of the matter.', 'It can be, if it would have harmed the person when alive and is meant to hurt the family.'],
    ['An online post cannot be defamatory', 'Thought that the law stops at the internet.', 'Posted words are published words.'],
  ],
};

// ---------------------------------------------------------------- c2: copyright

export const COPYRIGHT_ITEMS: Item[] = [
  {
    q: '{p} has an idea for a business game but has not written or drawn anything. A rival builds a game on the same idea. Why does copyright not help {p}?',
    a: 'Copyright protects expression and not ideas',
    w: [
      ['Copyright protects only registered ideas', 'Took registration for the test.', 'An idea is not protected even if someone tries to register it.'],
      ['Copyright protects books and nothing else', 'Limited it to books.', 'Music, art, films, software and more are covered.'],
      ['Copyright belongs only to companies', 'Limited the owners.', 'An individual author can own it.'],
    ],
    e: 'Until the idea is expressed in some form, there is no work to protect.',
    h: 'Is there a work, or only a thought?',
  },
  {
    q: '{p} writes an original booklet and does not register it. {f} copies it. What is the position?',
    a: 'Copyright exists, because registration is not compulsory',
    w: [
      ['No copyright exists until it is registered with an office', 'Made registration a condition.', 'Copyright arises when the work is created.'],
      ['Copyright passes to {f}, which was the first to use it', 'Took use for ownership.', 'Copying gives no rights in the work.'],
      ['Copyright exists only if the booklet has been sold', 'Made sale a condition.', 'An unsold work is protected as well.'],
    ],
    e: 'Registration helps as evidence, but the right arises without it.',
    h: 'When does the right arise?',
  },
  {
    q: '{p}, an employee of {f}, writes its product manual as part of the job. There is no agreement on ownership. Who is the first owner of the copyright?',
    a: '{f}, the employer',
    w: [
      ['{p}, the employee', 'Went by who held the pen.', 'For work done in the course of employment the employer is the first owner, unless agreed otherwise.'],
      ['The printer of the manual', 'Took printing for authorship.', 'Printing copies gives no ownership of the work.'],
      ['The first customer to buy it', 'Took a copy for the right.', 'A buyer owns the copy and not the copyright.'],
    ],
    e: 'The work was made in the course of employment and nothing else was agreed.',
    h: 'Was it written as part of the job?',
  },
  {
    q: '{f} puts a photographer’s picture on its packets without permission but prints the photographer’s name below it. Is this enough?',
    a: 'No, credit does not take the place of permission',
    w: [
      ['Yes, naming the author is all that is needed', 'Took credit for permission.', 'Credit avoids plagiarism; copying needs permission as well.'],
      ['Yes, because pictures have no copyright', 'Left pictures out of the law.', 'A photograph is a protected work.'],
      ['No, but only because the name is too small', 'Turned on the size of the name.', 'The fault is the lack of permission.'],
    ],
    e: 'Commercial use of the picture needs a licence from the owner. The name alone is not a licence.',
    h: 'Two questions: who made it, and who allowed its use?',
  },
  {
    q: '{p} finds a drawing through an internet search and wants it for an advertisement of {f}. What should {p} assume?',
    a: 'It is protected unless shown otherwise',
    w: [
      ['It is free because it is online', 'Took access for permission.', 'Being visible online does not make it free to use.'],
      ['It is free if no name is shown', 'Took silence for permission.', 'A missing name does not remove the right.'],
      ['It is free to use after a small change', 'Took a change for a new work.', 'A changed copy can still infringe.'],
    ],
    e: 'The safe course is to find the owner and get a licence, or to use a work that is offered free for such use.',
    h: 'Does being able to see it mean being allowed to use it?',
  },
  {
    q: 'A magazine quotes three lines of a new book in order to review it, and names the author. Under which idea is this allowed?',
    a: 'Fair dealing',
    w: [
      ['Transfer of ownership', 'Took a use for a transfer.', 'The author still owns the book.'],
      ['Compulsory registration', 'Named something that does not apply.', 'Registration is not compulsory and does not allow copying.'],
      ['Defamation', 'Mixed up copyright and reputation.', 'Defamation is about harm to a good name.'],
    ],
    e: 'Fair dealing for criticism or review is one of the exceptions to copyright.',
    h: 'The use is small and is for a review.',
  },
  {
    q: '{p} buys a printed copy of a training book. Which act needs the permission of the copyright owner?',
    a: 'Printing 200 copies for staff',
    w: [
      ['Reading it aloud at home', 'Took private use for copying.', 'Private reading makes no copies.'],
      ['Lending it to one friend', 'Took a loan for copying.', 'Lending the same copy makes no new one.'],
      ['Putting it on an office shelf', 'Took keeping for copying.', 'The buyer owns the copy and may keep it.'],
    ],
    e: 'Buying a copy does not carry the right to make more copies.',
    h: 'Which act makes new copies?',
  },
  {
    q: '{f} wants to use a composer’s tune in an advertisement for a year, with the composer keeping the copyright. What does it need?',
    a: 'A licence from the composer',
    w: [
      ['An assignment from the composer', 'Mixed up a licence with an assignment.', 'An assignment transfers the right itself.'],
      ['A receipt for buying the album', 'Took a copy for the right.', 'Buying an album does not allow its use in an advertisement.'],
      ['A disclaimer at the end', 'Took a notice for permission.', 'A disclaimer does not permit the use.'],
    ],
    e: 'A licence permits a stated use while the owner keeps the right. An assignment transfers it.',
    h: 'Is the right being lent or transferred?',
  },
];

export const COPYRIGHT: Facts = {
  about: 'copyright in India',
  hint: 'Separate the idea, the work, the copy and the right.',
  yes: [
    ['It protects the form in which an idea is expressed', 'The bare idea is free to all.'],
    ['It arises without registration', 'Registration is useful as evidence but is not a condition.'],
    ['Software can be protected by it', 'A computer program is treated as a literary work.'],
    ['Fair dealing allows short quotation for a review', 'It is a listed exception.'],
    ['The owner may permit a use by a licence', 'A licence allows the use without giving up the right.'],
  ],
  no: [
    ['A picture found online may be used freely in business', 'Took access for permission.', 'Work on the internet is protected too.'],
    ['Naming the author always makes copying lawful', 'Took credit for permission.', 'Credit is not a licence.'],
    ['The buyer of a book also gets its copyright', 'Took a copy for the right.', 'The buyer owns only the copy.'],
    ['It protects bare ideas and facts', 'Took ideas for works.', 'Only the expression is protected.'],
    ['It exists only when the “©” sign is printed', 'Took the sign for a condition.', 'The right does not depend on the sign.'],
  ],
};

export const COPYRIGHT_CLAIMS: Claim[] = [
  { a: 'A rival may use the bare idea behind a book.', r: 'Copyright protects expression and not ideas.', is: 'explains', why: 'The idea is free because the law protects only its expression.' },
  { a: 'An unregistered poem can have copyright.', r: 'Registration is not a condition for copyright.', is: 'explains', why: 'The right arises on creation, and that is why the poem is protected without registration.' },
  { a: 'A firm that prints extra copies of a manual it bought may infringe copyright.', r: 'Buying a copy does not transfer the copyright.', is: 'explains', why: 'The firm owns the copy only, and so it has no right to make more.' },
  { a: 'A photograph can have copyright.', r: 'Registration of copyright is not compulsory.', is: 'no link', why: 'Both are true, but a photograph is protected because it is an artistic work, not because registration is optional.' },
  { a: 'Short quotation for a review can be fair dealing.', r: 'A computer program can have copyright.', is: 'no link', why: 'Both are true, but they deal with different points.' },
  { a: 'A firm needs permission to use a tune in its advertisement.', r: 'Tunes are outside copyright.', is: 'reason false', why: 'Musical works have copyright. That is why permission is needed, so the reason is false.' },
  { a: 'An employer is normally the first owner of a manual written by an employee as part of the job.', r: 'An employee can never own copyright in any work.', is: 'reason false', why: 'An employee owns what is made outside the job, or where the agreement says so. The reason is false.' },
  { a: 'Naming the photographer makes it lawful to print a photograph on packets.', r: 'Commercial use of a protected work needs permission.', is: 'assertion false', why: 'Credit is not permission, so the assertion is false and the reason is true.' },
  { a: 'Any picture found online is free for business use.', r: 'Works on the internet can have copyright.', is: 'assertion false', why: 'Because online works are protected, they are not free for all, so the assertion is false.' },
];

// ---------------------------------------------------------------- c3: confidentiality and personal data

export const ROLES: Category[] = [
  { id: 'principal', label: 'Data Principal', means: 'The Data Principal is the person to whom the personal data relates.', near: 'fid', low: 'the Data Principal' },
  { id: 'fid', label: 'Data Fiduciary', means: 'The Data Fiduciary decides why and how personal data is processed.', near: 'proc', low: 'the Data Fiduciary' },
  { id: 'proc', label: 'Data Processor', means: 'A Data Processor processes personal data on behalf of a Data Fiduciary.', near: 'fid', low: 'the Data Processor' },
  { id: 'board', label: 'Data Protection Board', means: 'The Data Protection Board of India inquires into breaches and can impose penalties.', near: 'fid', low: 'the Data Protection Board' },
];

export const ROLE_SCENES: Scene[] = [
  ['{p} gives a name and a phone number to an online shop, {f}, to receive a parcel. What is {p}?', 'principal', 'The data is about {p}.'],
  ['A hospital keeps the test results of its patient {p}. What is {p}?', 'principal', 'The data is about {p}.'],
  ['{f} runs a shopping app and decides which customer details to collect and for what purpose. What is {f}?', 'fid', '{f} decides the purpose and the means.'],
  ['{f} decides to collect the birthdays of its customers in order to send them offers. What is {f}?', 'fid', '{f} decides the purpose and the means.'],
  ['A bank decides the purpose of using customer data and hires {f} only to send messages as the bank directs. What is {f}?', 'proc', '{f} acts on behalf of the bank.'],
  ['{f} stores and sorts the customer records of a hotel strictly on the hotel’s instructions. What is {f}?', 'proc', '{f} acts on behalf of the hotel.'],
  ['A customer’s complaint of a data breach goes to a body that can inquire into it and impose a penalty. What is that body?', 'board', 'It inquires and can penalise.'],
  ['After a leak at {f}, one body is to be told so that it can inquire into the breach. What is that body?', 'board', 'It is the body that inquires into breaches.'],
];

export const ROLE_EX: Examples = {
  principal: ['A customer whose phone number is stored', 'A patient whose test result is on file'],
  fid: ['A shop that decides why to collect birthdays', 'A school that decides which pupil details to use and why'],
  proc: ['A firm that sends messages only as a bank directs', 'A payroll firm that works on an employer’s instructions'],
  board: ['A body that inquires into a data breach', 'A body that can impose a penalty for a breach'],
};

export const CONFIDENCE: Facts = {
  about: 'confidential information in business',
  hint: 'Ask who may know it and what has been agreed.',
  yes: [
    ['A non-disclosure agreement binds a party to keep information secret', 'That is the purpose of the agreement.'],
    ['A trade secret loses its value once it becomes public', 'Rivals can then use it.'],
    ['Staff should share it only with those who need it for their work', 'Each extra reader adds to the risk of a leak.'],
    ['It can leak through a careless email or post', 'Leaks are often made by mistake.'],
  ],
  no: [
    ['It may be told to a friend who promises to keep it secret', 'Took a promise for authority.', 'The friend has no business need and has signed nothing.'],
    ['It stops being confidential when it is sent by email', 'Tied secrecy to the medium.', 'The duty stays whatever the medium.'],
    ['A non-disclosure agreement is a list of a firm’s products', 'Mixed it up with a catalogue.', 'It is an agreement to keep information secret.'],
    ['Only a printed paper can be confidential', 'Tied secrecy to paper.', 'Spoken words and computer files can be confidential too.'],
  ],
};

export const PRIVACY: Facts = {
  about: 'the scheme of the Digital Personal Data Protection Act, 2023',
  hint: 'Think of the person, the purpose and the consent.',
  yes: [
    ['Consent must be free, specific and informed', 'The person must know what is being agreed to and have a real choice.'],
    ['A person can withdraw consent that was given', 'Withdrawing should be as easy as giving it.'],
    ['A request for consent comes with a notice of the purpose', 'A person can judge only if told why the data is wanted.'],
    ['Data collected for a stated purpose should be limited to what it needs', 'Consent covers only data that is necessary for that purpose.'],
    ['The Data Fiduciary stays answerable when it hires a processor', 'Work can be passed on, but the duty cannot.'],
  ],
  no: [
    ['A box ticked in advance by the firm counts as consent', 'Took silence for consent.', 'Consent needs a clear affirmative action by the person.'],
    ['Consent once given can never be taken back', 'Took consent as final.', 'It can be withdrawn.'],
    ['It protects the secret formulas of companies', 'Mixed up trade secrets with personal data.', 'It is about data on individuals.'],
    ['Data given for a delivery may be used for any other purpose', 'Overlooked the limit of purpose.', 'Consent covers only the purpose that was stated.'],
    ['It covers notes kept only on paper and never put into digital form', 'Overlooked the word “digital”.', 'It covers data in digital form or later put into digital form.'],
  ],
};

// ---------------------------------------------------------------- c4: legal care in documents

export const PAPERS: Category[] = [
  { id: 'disc', label: 'Product disclaimer', means: 'A product disclaimer warns of the limits and risks of a product and of the firm’s responsibility.', near: 'mark', low: 'a product disclaimer' },
  { id: 'nda', label: 'Non-disclosure agreement', means: 'A non-disclosure agreement binds the parties to keep stated information secret.', near: 'cont', clash: ['cont'], low: 'a non-disclosure agreement' },
  { id: 'fin', label: 'Financial report', means: 'A financial report tells owners and lenders how the business has done and where it stands.', near: 'min', low: 'a financial report' },
  { id: 'cont', label: 'Contract of sale', means: 'A contract of sale sets out the terms on which the parties are bound to sell and buy.', near: 'disc', low: 'a contract of sale' },
  { id: 'min', label: 'Minutes', means: 'Minutes are the record of what a meeting decided, and they can be used as evidence.', near: 'cont', low: 'minutes' },
  { id: 'mark', label: 'Advertisement', means: 'An advertisement persuades the public to buy, and it must not mislead.', near: 'disc', low: 'an advertisement' },
];

export const PAPER_SCENES: Scene[] = [
  ['A label on a cleaning liquid by {f} says, “Harmful if swallowed. Not for use on marble.”', 'disc', 'It warns of risks and limits.'],
  ['The leaflet with a ladder made by {f} says that it is not safe above 100 kg and that {f} is not responsible for other uses.', 'disc', 'It warns of limits and of the firm’s responsibility.'],
  ['Before {f} shows its new design to a supplier, both sign a paper promising not to reveal it.', 'nda', 'It binds the parties to secrecy.', { key: 'min' }],
  ['{p}, a consultant, signs a promise not to reveal the customer list of {f}, during the work or after it.', 'nda', 'It binds {p} to secrecy.', { key: 'min' }],
  ['{f} publishes its profit for the year and what it owns and owes, for its shareholders.', 'fin', 'It tells owners how the firm stands.'],
  ['Lenders of {f} read a statement that must not hide its losses or show its assets at inflated values.', 'fin', 'It tells lenders how the firm stands.'],
  ['{f} and a buyer sign a paper that fixes the goods, the price, the delivery date and what happens on delay.', 'cont', 'It binds both sides to the terms.'],
  ['By an exchange of emails, {f} offers 500 fans at a price and the dealer accepts. Both are now bound.', 'cont', 'An offer has been accepted, and both sides are bound.'],
  ['Months later, {f} proves what its board decided on 3 May by producing the signed record of that day.', 'min', 'It is the record of a meeting’s decisions.'],
  ['{p} records that the board of {f} approved a loan, who was present and who voted against it.', 'min', 'It is the record of a meeting’s decisions.'],
  ['A poster of {f} claims that its bulb “lasts twice as long”, and {f} must be able to prove it.', 'mark', 'It persuades the public to buy.'],
  ['{f} tells the public on the radio that its soap is made without any added colour, hoping to raise sales.', 'mark', 'It persuades the public to buy.'],
];

export const CARE_ITEMS: Item[] = [
  {
    q: '{f} advertises that its water filter “kills all germs”. No test supports this. What is the legal danger?',
    a: 'It is a misleading advertisement',
    w: [
      ['It is a breach of copyright', 'Mixed up two areas of law.', 'Nothing has been copied from anyone.'],
      ['It is a breach of a confidentiality agreement', 'Mixed up two areas of law.', 'No secret has been revealed.'],
      ['There is none, because all sellers exaggerate', 'Took habit for permission.', 'A false claim of fact about a product is not excused by habit.'],
    ],
    e: 'Consumer law in India acts against false or misleading advertisements. A claim of fact needs proof.',
    h: 'Is the claim a fact that could mislead a buyer?',
  },
  {
    q: 'Just before the year end, {f} times its transactions to make its accounts look better than they are. What is this practice called?',
    a: 'Window dressing',
    w: [
      ['Fair dealing', 'Mixed it up with a copyright term.', 'Fair dealing is an exception in copyright law.'],
      ['Public disclosure', 'Took hiding for showing.', 'Disclosure means telling the facts, not disguising them.'],
      ['Proofreading', 'Mixed it up with a step in writing.', 'Proofreading is the last check of a text.'],
    ],
    e: 'The accounts are dressed up, like a shop window, to mislead those who read them.',
    h: 'What is arranged only for show?',
  },
  {
    q: 'Before talks on a joint product, {f} wants the other firm to be bound not to reveal what it learns. What should be signed first?',
    a: 'A non-disclosure agreement',
    w: [
      ['A press release about the talks', 'Published what was to be hidden.', 'A press release informs the public.'],
      ['A disclaimer of liability', 'Mixed up two documents.', 'A disclaimer limits responsibility; it does not bind anyone to secrecy.'],
      ['The minutes of an earlier meeting', 'Took a record for a promise.', 'Minutes record decisions of a meeting.'],
    ],
    e: 'It should be signed before any secret is shared, because it cannot call back what has already been told.',
    h: 'Which paper is a promise of secrecy?',
  },
  {
    q: 'A manager at {f} says, “Our internal emails can never be used in a court case.” What is the correct position?',
    a: 'They can be evidence, so they need care',
    w: [
      ['They are safe if marked “private”', 'Took a label for protection.', 'A label does not keep a record out of a case.'],
      ['They are safe once they are deleted', 'Took deletion for removal.', 'Copies may remain with others or on a server.'],
      ['Only letters on paper can be evidence', 'Tied evidence to paper.', 'Electronic records can be evidence too.'],
    ],
    e: 'Indian law accepts electronic records as evidence. Staff should write nothing they could not defend.',
    h: 'Is an email a record?',
  },
  {
    q: '{p} at {f} is not sure whether a press statement about a rival is lawful. What should {p} do first?',
    a: 'Have it checked by a legal adviser before release',
    w: [
      ['Release it and correct it later if anyone objects', 'Put speed before safety.', 'The harm is done once it is published.'],
      ['Release it without naming the writer of it', 'Took a missing name for safety.', '{f} is still answerable for it.'],
      ['Send it to a few reporters as a rumour', 'Changed the route and not the risk.', 'A rumour that harms is still a harmful statement.'],
    ],
    e: 'A check before release costs little; a case after release costs much.',
    h: 'When is a mistake still cheap?',
  },
  {
    q: 'What is a product disclaimer able to do for {f}?',
    a: 'Warn users of risks and limits',
    w: [
      ['Excuse the firm from every law', 'Gave it too much power.', 'It does not remove duties laid down by law.'],
      ['Make a false claim true', 'Gave it too much power.', 'A false claim stays false.'],
      ['Replace a safety test', 'Took words for safety.', 'The product must still be safe for normal use.'],
    ],
    e: 'A clear warning reduces misuse and disputes, but it does not cancel legal duties.',
    h: 'What does the user learn from it?',
  },
  {
    q: 'In a reference letter, {p} wants to say that a former worker of {f} was “probably a thief”. There is no proof. What is the sound course?',
    a: 'Leave it out and state only facts on record',
    w: [
      ['Write it, but mark the letter confidential', 'Took a label for a defence.', 'The new employer would still read the charge.'],
      ['Write it, but say that it is only a guess', 'Took a label for a defence.', 'A guess can still harm a reputation.'],
      ['Say it by telephone and not in the letter', 'Changed the medium and not the risk.', 'Spoken words can defame too.'],
    ],
    e: 'An unproved charge that reaches a third person can be defamation. Facts on record can be defended.',
    h: 'Could the statement be proved?',
  },
  {
    q: 'A dealer accepts the offer of {f} by email, and nothing is signed on paper. Is there a contract, if the other conditions of a contract are met?',
    a: 'Yes, a contract can be made by email',
    w: [
      ['No, a contract needs ink on paper', 'Took paper for a condition.', 'The law recognises contracts made electronically.'],
      ['No, an email is only an informal chat', 'Judged by the medium.', 'What counts is the offer and its acceptance.'],
      ['Yes, but only if it is printed in a day', 'Added a condition.', 'Printing has no effect on the contract.'],
    ],
    e: 'The law does not refuse a contract merely because it was made electronically. So staff must take care what they “accept” by email.',
    h: 'Are an offer and an acceptance enough, whatever the medium?',
  },
];

export const CARE_CLAIMS: Claim[] = [
  { a: 'Staff should write every business email with care.', r: 'An email can be produced as evidence later.', is: 'explains', why: 'The possible use as evidence is a reason for care.' },
  { a: 'A non-disclosure agreement should be signed before secrets are shared.', r: 'What has already been told cannot be called back.', is: 'explains', why: 'Because a secret cannot be called back, the promise must come first.' },
  { a: 'Accurate minutes should be kept.', r: 'Minutes may be needed to prove what a meeting decided.', is: 'explains', why: 'Their use as proof is the reason for accuracy.' },
  { a: 'An advertisement should make only claims that can be proved.', r: 'Minutes record the decisions of a meeting.', is: 'no link', why: 'Both are true, but minutes have nothing to do with the claims in an advertisement.' },
  { a: 'Window dressing misleads those who read the accounts.', r: 'A disclaimer warns users of the limits of a product.', is: 'no link', why: 'Both are true, but they are about different documents.' },
  { a: 'A contract may be formed by email.', r: 'The law recognises only contracts written on paper.', is: 'reason false', why: 'The law also recognises contracts made electronically, so the reason is false.' },
  { a: 'A firm should have its safety warnings checked.', r: 'A disclaimer frees a firm from every legal duty.', is: 'reason false', why: 'A disclaimer does not remove duties laid down by law, so the reason is false.' },
  { a: 'A false claim is harmless if it is made in an advertisement.', r: 'Buyers may act on what an advertisement says.', is: 'assertion false', why: 'Buyers rely on the claim, so a false one does harm. The assertion is false.' },
  { a: 'Marking an email “private” keeps it out of any court case.', r: 'Electronic records can be used as evidence.', is: 'assertion false', why: 'A label does not stop its use as evidence, so the assertion is false.' },
];

// ---------------------------------------------------------------- c5: graphics

export const CHARTS: Category[] = [
  { id: 'line', label: 'Line graph', means: 'A line graph shows how a quantity moves over time.', near: 'bar', low: 'a line graph' },
  { id: 'bar', label: 'Bar chart', means: 'A bar chart compares the sizes of separate items.', near: 'pie', low: 'a bar chart' },
  { id: 'pie', label: 'Pie chart', means: 'A pie chart shows how one whole is divided into parts.', near: 'bar', low: 'a pie chart' },
  { id: 'table', label: 'Table', means: 'A table gives exact figures in rows and columns, to be looked up.', near: 'bar', low: 'a table' },
  { id: 'flow', label: 'Flowchart', means: 'A flowchart shows the steps of a process and the order in which they take place.', near: 'org', low: 'a flowchart' },
  { id: 'org', label: 'Organisation chart', means: 'An organisation chart shows posts and who reports to whom.', near: 'flow', low: 'an organisation chart' },
];

export const CHART_SCENES: Scene[] = [
  ['{f} wants to show how its sales rose and fell, month by month, over the last five years.', 'line', 'It is one quantity moving over many points in time.', { key: 'pie', not: ['bar'] }],
  ['{p} wants to show how the price of cotton moved from day to day through the year.', 'line', 'It is one quantity moving over many points in time.', { key: 'pie', not: ['bar'] }],
  ['{f} wants to show at a glance which of its seven branches had the highest number of complaints and which had the lowest.', 'bar', 'Separate items are being compared by size.'],
  ['{p} wants to compare the average height of trees in five separate parks.', 'bar', 'Separate items are compared, and they do not add up to a whole.'],
  ['{f} wants to show how each rupee of its cost is divided among materials, wages and other expenses.', 'pie', 'One whole is divided into a few parts.', { key: 'line', not: ['bar'] }],
  ['{p} wants to show what part of the total budget went to each of four heads, together making 100%.', 'pie', 'One whole is divided into a few parts.', { key: 'line', not: ['bar'] }],
  ['Dealers of {f} must be able to look up the exact price, to the paisa, of each of 90 spare parts.', 'table', 'Exact figures are to be looked up.'],
  ['{p} has to give the exact number of units, the rate and the amount for 40 items on one page.', 'table', 'Exact figures of several kinds are to be looked up.'],
  ['{f} wants to show new staff the steps from the receipt of an order to the despatch of goods, with a “yes/no” check on stock.', 'flow', 'It is a process with steps and a decision.'],
  ['{p} wants to show, step by step, how a complaint moves from the counter to a final reply.', 'flow', 'It is a process with steps in order.'],
  ['{f} wants to show who reports to the works manager and to whom the works manager reports.', 'org', 'It is about posts and reporting lines.'],
  ['A new employee asks {p} for a picture of all the posts in {f}, from the managing director down.', 'org', 'It is about posts and reporting lines.'],
];

export const CHART_EX: Examples = {
  line: ['The daily gold price through a whole year', 'Monthly sales over the last five years'],
  bar: ['The number of complaints at each of seven branches', 'The average marks of five separate classes'],
  pie: ['How each rupee of cost is divided', 'How a full budget is split among four heads'],
  table: ['Exact prices of 90 spare parts to look up', 'Exact units, rates and amounts of 40 items'],
  flow: ['The steps from an order to its despatch', 'The path of a complaint from counter to reply'],
  org: ['Who reports to the works manager', 'All the posts in a firm, from the top down'],
};

export const GRAPHICS: Facts = {
  about: 'graphics in a business document',
  hint: 'Would the reader understand it correctly without help?',
  yes: [
    ['Every chart needs a title and labels', 'Without them the reader cannot tell what is shown.'],
    ['The parts of a pie chart add up to the whole', 'It shows shares of one total.'],
    ['Cutting off the foot of a bar chart’s scale can mislead', 'Small gaps then look large.'],
    ['The source of the figures should be stated', 'The reader can then check them.'],
    ['Colours should carry the same meaning all through a report', 'A change of colour code confuses the reader.'],
    ['A chart should be explained in the text', 'The reader should be told what to see in it.'],
  ],
  no: [
    ['A pie chart is suited to daily prices over a year', 'Used shares for a trend.', 'A movement over time needs a line graph.'],
    ['More colours and effects always make a chart clearer', 'Took decoration for clarity.', 'Decoration distracts from the figures.'],
    ['A table shows a trend faster than a line graph', 'Reversed the strengths.', 'A table gives exact figures; the line shows the trend at a glance.'],
    ['A flowchart shows the shares of a total', 'Mixed it up with a pie chart.', 'A flowchart shows the steps of a process.'],
    ['Units may be left out if the figures are large', 'Dropped what the reader needs.', '“48” means nothing until one knows whether it is rupees, tonnes or people.'],
    ['A chart removes the need for true figures', 'Took a picture for proof.', 'A chart is only as true as its figures.'],
  ],
};

// ---------------------------------------------------------------- c6: sources

export const SOURCES: Category[] = [
  { id: 'cite', label: 'Citation', means: 'A citation is the short note, inside the text, that points to a source.', near: 'list', low: 'a citation' },
  { id: 'list', label: 'Reference list', means: 'A reference list gives full details of the sources that are cited in the text, and only those.', near: 'bib', low: 'a reference list' },
  { id: 'bib', label: 'Bibliography', means: 'A bibliography lists the works consulted, whether or not they are cited in the text.', near: 'list', low: 'a bibliography' },
  { id: 'plag', label: 'Plagiarism', means: 'Plagiarism is presenting another’s words or ideas as one’s own.', near: 'para', low: 'plagiarism' },
  { id: 'para', label: 'Paraphrase', means: 'A paraphrase puts another’s idea into one’s own words, and the source is still named.', near: 'quote', low: 'a paraphrase' },
  { id: 'quote', label: 'Direct quotation', means: 'A direct quotation repeats another’s exact words inside quotation marks, with the source.', near: 'para', low: 'a direct quotation' },
];

export const SOURCE_SCENES: Scene[] = [
  ['After a figure in a sentence, {p} puts “(Rao, 2024)” in brackets.', 'cite', 'It is a short pointer inside the text.'],
  ['Beside a statement in the report of {f} stands a small “[7]” that leads to the seventh source.', 'cite', 'It is a short pointer inside the text.'],
  ['At the end of a report, {p} gives full details of the nine sources cited in it, and of no others.', 'list', 'It holds the cited sources and only those.'],
  ['The last page of a report by {f} lists author, year, title and publisher for each work that the text cites, and nothing else.', 'list', 'It holds the cited sources and only those.'],
  ['{p} lists all the 30 works read for a report, although only 12 of them are cited in it.', 'bib', 'It includes works that were read but not cited.'],
  ['The end list of a report by {f} includes background reading that the text never cites.', 'bib', 'It includes works that were read but not cited.'],
  ['{p} copies two paragraphs from a website into a report and lets readers think that they are {p}’s own.', 'plag', 'Another’s words are passed off as one’s own.'],
  ['A report by {f} rewords another’s finding and says nothing of where it came from.', 'plag', 'Another’s idea is passed off as one’s own.'],
  ['{p} explains an author’s idea in new words and names the author.', 'para', 'The words are new, and the source is named.', { not: ['cite'] }],
  ['A report by {f} restates a researcher’s finding in simpler language and adds the source.', 'para', 'The words are new, and the source is named.', { not: ['cite'] }],
  ['{p} repeats one sentence of an expert word for word, within quotation marks, and names the expert.', 'quote', 'The exact words are repeated and marked.', { not: ['cite'] }],
  ['A report by {f} reproduces a line of a speech exactly, in quotation marks, with the speaker’s name.', 'quote', 'The exact words are repeated and marked.', { not: ['cite'] }],
];

export const REFERENCING: Facts = {
  about: 'citing sources in a business report',
  hint: 'What does the reader need in order to trust and trace a fact?',
  yes: [
    ['A citation in the text leads to full details at the end', 'The short note and the list work together.'],
    ['It lets the reader trace and check a fact', 'A trail to the source is the main gain.'],
    ['An idea put into new words still needs its source', 'The idea belongs to someone else.'],
    ['One style should be followed all through the report', 'A mix of styles confuses the reader.'],
    ['A web source should carry its address and the date it was seen', 'Web pages can change or vanish.'],
  ],
  no: [
    ['A source is needed only when exact words are copied', 'Left out borrowed ideas and figures.', 'Ideas and figures need a source too.'],
    ['It weakens a report by showing that others were consulted', 'Took borrowing for weakness.', 'Good sources add to its credibility.'],
    ['A reference list holds works that were never cited', 'Mixed it up with a bibliography.', 'A reference list holds only what is cited.'],
    ['Changing a few words makes a passage one’s own', 'Took rewording for authorship.', 'It is still plagiarism if the source is not named.'],
    ['Figures from a government site need no source', 'Took public for one’s own.', 'The reader must know where the figures come from.'],
  ],
};
