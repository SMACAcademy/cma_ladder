/** D05 templates, first half: why data are shown (c1), doing it right (c2), aims (c3), and data presentation architecture (c4, c5). */
import type { Template } from '../api';
import {
  classifyTemplate, err, fact, factTemplate, item, orderTemplate, pickTemplate, sceneTemplate, statementsTemplate, tfTemplate, twoMarks,
  type Chain, type Fact, type Scene,
} from './D01.shared';

// ---------------------------------------------------------------- c1

const purpose = pickTemplate({
  id: 'D05.to-tell-or-to-explore',
  conceptId: 'c1',
  difficulty: 'easy',
  cats: {
    tell: { label: 'Declarative', means: 'The finding is known and is to be told to others.', chosen: 'Chose a case in which a known finding is told.' },
    find: { label: 'Exploratory', means: 'The finding is not known yet, and the data are shown to search for it.', chosen: 'Chose a case in which somebody is still searching.' },
  },
  asks: { tell: 'A picture of data can be declarative, to tell a known finding, or exploratory, to search for one. Which of these is declarative?', find: 'A picture of data can be declarative, to tell a known finding, or exploratory, to search for one. Which of these is exploratory?' },
  hints: ['Does the maker of the picture know the answer already?'],
  items: [
    item('A slide that shows the board how profit fell for three years', 'tell', 'find', 'The fall is known, and the slide tells it.'),
    item('A chart in the yearly report that shows sales by region', 'tell', 'find', 'The figures are settled and are shown to the readers.'),
    item('A poster that shows workers how accidents went down after the training', 'tell', 'find', 'The finding is known and is passed on.'),
    item('A bank’s leaflet that compares the interest on two loans', 'tell', 'find', 'The comparison is settled and is shown to customers.'),
    item('An analyst plots sales against rainfall to see whether there is any link', 'find', 'tell', 'The analyst does not know yet what will be seen.'),
    item('An auditor draws all payments by hour of the day, looking for odd times', 'find', 'tell', 'The picture is part of a search.'),
    item('A team tries ten different cuts of the customer data to find groups', 'find', 'tell', 'The groups are not known yet.'),
    item('A planner colours a map by late deliveries to find out where they gather', 'find', 'tell', 'The place of the trouble is still being looked for.'),
  ],
});

const SHOW: Fact[] = [
  fact('A picture of data lets people see patterns quickly that a long table hides.', 'A picture of data contains more figures than the table from which it was made.', 'It holds the same figures or fewer. Its strength is that shapes are seen at once.'),
  fact('A picture of data should be made for its readers and for the decision before them.', 'One picture of data suits all readers equally well.', 'A director and a machine operator ask different questions.'),
  fact('Wrong data give a wrong picture, however well it is drawn.', 'A well-drawn picture makes up for wrong data.', 'Drawing changes the look and not the facts.'),
  fact('A table is better than a chart when readers need the exact figures.', 'A chart is better than a table when readers need the exact figures.', 'A bar shows about 40. A table shows 41.7.'),
  fact('Non-financial data, such as complaints or waiting times, can be shown beside financial data.', 'Only amounts of money can be shown in charts.', 'Often the non-financial figure explains the financial one.'),
  fact('A picture can persuade, so its maker has a duty to be fair.', 'A picture cannot mislead, since it only shows figures.', 'The scale, the period and what is left out all shape what the reader sees.'),
  fact('Too much on one page hides the main point.', 'The more there is on one page, the clearer the main point.', 'The eye does not know where to look first.'),
  fact('Colour should carry meaning, such as red for “below target”.', 'Colour is there to fill the page, so many colours are better than few.', 'If each colour means nothing, the reader searches for a meaning in vain.'),
];
const show = factTemplate({ id: 'D05.true-of-showing-data', conceptId: 'c1', difficulty: 'easy', about: 'showing data in pictures', facts: SHOW, hints: ['Think of a page that you understood at once, and of one that you did not.'] });
const showTf = tfTemplate({ id: 'D05.tf-showing-data', conceptId: 'c3', difficulty: 'easy', facts: SHOW, hints: ['Who reads it, and what for?'] });

// ---------------------------------------------------------------- c2

const RIGHT: Scene[] = [
  {
    stem: 'A plant head has two minutes each morning to decide where to send the repair team. What should the display show?',
    correct: 'The machines that stand still now, the costliest first',
    wrong: [
      err('Stoppages of all machines over five years, by month', 'Gave history where the present is needed.', 'Five years of history do not say where to go today.', true),
      err('The profit of the company and its share price', 'Gave figures for another reader.', 'They do not help to send a repair team.'),
      err('A page of text on the importance of machine repair', 'Gave advice in place of facts.', 'The plant head needs to know which machine.'),
    ],
    why: 'The reader, the decision and the time at hand settle what to show.',
  },
  {
    stem: 'A board of directors meets once a quarter to discuss the direction of the firm. What suits it best?',
    correct: 'A few key figures against the plan, with the reasons for gaps',
    wrong: [
      err('Every sales bill of the quarter, in order of date', 'Gave detail that nobody can use there.', 'The board does not decide on single bills.', true),
      err('A display of machine speeds that changes each second', 'Gave a view for the shop floor.', 'Speeds by the second matter to operators.'),
      err('The formulas that were used in the spreadsheet', 'Gave the workings.', 'The board needs results and reasons. Formulas can be kept at hand for questions.'),
    ],
    why: 'Those who decide on direction need the main results, a yardstick, and the reasons.',
  },
  {
    stem: 'A chart for farmers uses the words “standard deviation of yield”. Few readers know the term. What is the best remedy?',
    correct: 'Say in plain words how far the yields differ',
    wrong: [
      err('Print the formula of the standard deviation below', 'Explained the term by something harder.', 'Those who do not know the term will not read the formula.', true),
      err('Leave out the farmers and send it to experts', 'Changed the readers.', 'It was made for the farmers.'),
      err('Use a larger type for the same words', 'Changed the look and not the words.', 'Large print does not explain a term.'),
    ],
    why: 'The knowledge of the audience decides the words and the kind of picture.',
  },
  {
    stem: 'A firm wants a display that field staff can use on old phones with weak signals. Which choice matters most here?',
    correct: 'A light page that opens on any phone',
    wrong: [
      err('Moving pictures in high quality', 'Chose what the phones cannot carry.', 'They would take minutes to load, or would not load at all.', true),
      err('A wall screen in the head office', 'Chose a screen that field staff never see.', 'They work in the field.'),
      err('A file for a costly program that only the head office has', 'Chose a tool that the readers do not have.', 'They could not open the file.'),
    ],
    why: 'The best picture is of no use if the readers’ devices cannot show it. Technology belongs to the plan from the start.',
  },
  {
    stem: 'An accountant has found that three customers cause 70% of late payments. The credit head must act on it. What should come first on the page?',
    correct: 'The finding: three customers cause 70% of late payments',
    wrong: [
      err('How the data were collected and cleaned', 'Began with the method.', 'It belongs at the end or in a note. The reader wants the finding.', true),
      err('A list of all 900 customers from A to Z', 'Buried the finding.', 'The three names would be lost among 900.'),
      err('Thanks to all who helped with the data', 'Began with courtesy.', 'It does not help the credit head to act.'),
    ],
    why: 'When the finding is known, the page is there to tell it. So it comes first, and the proof follows.',
  },
  {
    stem: 'A small firm wants live charts of everything. It has one accountant, who has never built such charts. What is the wisest start?',
    correct: 'One simple weekly page that the accountant can keep up',
    wrong: [
      err('Twenty live charts, built by an outsider in a week', 'Began with more than the team can keep up.', 'Once the outsider has left, nobody can repair them.', true),
      err('No charts until the firm has a data department', 'Waited for perfect conditions.', 'A simple page helps now and teaches the team.'),
      err('A page of charts copied from a rival firm', 'Copied what fits others.', 'The rival has other goals and other data.'),
    ],
    why: 'The skills of the team are one of the things to weigh. A page that is kept up beats a grand one that falls silent.',
  },
  {
    stem: 'A sales chart is ready, but nobody can say which decision it is meant to help. What should be done?',
    correct: 'Ask what its readers have to decide, then keep or change it',
    wrong: [
      err('Send it to all staff, as somebody may find it useful', 'Spread it without an aim.', 'Pages without an aim teach people to ignore pages.', true),
      err('Add more colours, so that it is noticed by its readers', 'Dressed it up.', 'It would be noticed and still not be useful.'),
      err('Add the figures of ten more years to make it complete', 'Added data without a question.', 'More data do not give it an aim.'),
    ],
    why: 'The objective comes first. Without a question there is no way to tell whether the chart is good.',
  },
  {
    stem: 'A display for a shop shows sales of the day, updated at midnight. The shop head wants to open a third till when queues form. Why does the display not help?',
    correct: 'Its figures come too late for this decision',
    wrong: [
      err('Its figures are not exact enough for this decision', 'Asked for exactness.', 'Exact figures at midnight would help no better.', true),
      err('Its figures are not in rupees, as they should be', 'Raised the unit.', 'For queues, the number of people waiting matters.'),
      err('Its figures should first be checked by an auditor', 'Asked for a check.', 'The queue would have gone home by then.'),
    ],
    why: 'How often data are refreshed must fit the pace of the decision.',
  },
];
const right = sceneTemplate({ id: 'D05.what-suits-the-reader', conceptId: 'c2', difficulty: 'medium', scenes: RIGHT, hints: ['Who reads it? What will they decide? When, and on what device?'] });

const PLAN: Fact[] = [
  fact('Before drawing, one should know which decision the page is to help.', 'It is enough to decide what a page is for once it has been drawn.', 'The decision settles what belongs on the page and what does not.'),
  fact('The knowledge of the readers decides which terms may be used.', 'Technical terms make a page more convincing for every reader.', 'A reader who does not know a term loses the thread.'),
  fact('The devices of the readers should be known before a form of display is chosen.', 'The devices of the readers do not matter, since every page looks the same on all of them.', 'A wide table that suits a wall screen cannot be read on a phone.'),
  fact('A simple page that the team can keep up is better than a grand one that it cannot.', 'A page should be as elaborate as money allows, whoever has to keep it up.', 'A page that is no longer refreshed shows old figures as if they were new.'),
  fact('If the finding is known, the page should lead the eye straight to it.', 'If the finding is known, the page should let the readers search for it.', 'The search is over. The readers want the result and its proof.'),
  fact('If the finding is not known yet, it helps to try several views of the data.', 'If the finding is not known yet, one view of the data is enough.', 'Each view shows another side, and a link may be seen in one of them only.'),
  fact('It helps to show a draft to a few readers before the page is finished.', 'A draft should be kept from the readers until the page is finished.', 'They will say what they do not understand while a change is still cheap.'),
];
const plan = factTemplate({ id: 'D05.true-of-planning-a-display', conceptId: 'c2', difficulty: 'medium', about: 'planning a display of data', facts: PLAN, hints: ['Objective, audience, technology, skills: which one does each statement touch?'] });

// ---------------------------------------------------------------- c3

const aim = classifyTemplate({
  id: 'D05.which-aim-of-presentation',
  conceptId: 'c3',
  difficulty: 'easy',
  cats: {
    decide: { label: 'To support a decision', means: 'Here figures are laid side by side so that somebody can choose.' },
    inform: { label: 'To communicate a message', means: 'Here readers are simply told a fact, so that they know it.' },
    move: { label: 'To influence people', means: 'Here the aim is to win people over to a view or an action.' },
    story: { label: 'To tell a story', means: 'Here events are told in their course: how it was, what went wrong, and how it ended.' },
  },
  ask: 'Which aim of presenting data stands in front here?',
  hints: ['Is somebody to choose, to know, to be won over, or to follow a course of events?'],
  items: [
    item('Costs and lives of three machines stand side by side for the manager who has to buy one.', 'decide', 'inform', 'The manager is to choose, and the page gives the evidence.'),
    item('A page compares two sites for a new plant by rent, power and distance.', 'decide', 'move', 'The figures are laid out so that a site can be chosen.'),
    item('Three bids are set out by price and date of delivery, for the purchase committee.', 'decide', 'inform', 'The committee will choose one of them.'),
    item('A notice shows the new office hours of each branch.', 'inform', 'decide', 'Readers are to know the hours. Nobody is asked to choose.'),
    item('A chart in the lobby shows how many trees the firm has planted so far.', 'inform', 'story', 'A single fact is passed on.'),
    item('The monthly bulletin gives staff the number of visitors.', 'inform', 'move', 'Staff are told a fact.'),
    item('A chart of rescued lives asks drivers to wear their belts.', 'move', 'inform', 'The figures are there to change what people do.'),
    item('A plant head shows the owners what an old boiler costs, to win them over to a new one.', 'move', 'decide', 'The page argues for one side.'),
    item('A charity shows how ₹ 500 feeds a child for a month, and asks for gifts.', 'move', 'story', 'The figures are there to win gifts.'),
    item('Charts lead from the flood of 2024, through the lost months, to the new store on the hill.', 'story', 'inform', 'The reader follows a course of events.'),
    item('A report takes the reader from the first complaints, through the search for the cause, to the cure.', 'story', 'inform', 'Problem, search and solution follow each other.'),
  ],
});

// ---------------------------------------------------------------- c4

const scope = classifyTemplate({
  id: 'D05.which-question-of-the-architect',
  conceptId: 'c4',
  difficulty: 'medium',
  cats: {
    need: { label: 'What the reader needs to know', means: 'This point is about the meaning that matters to a reader.' },
    data: { label: 'Which data to obtain, how far back and in what detail', means: 'This point is about the choice of data.' },
    fresh: { label: 'How often the data must be refreshed', means: 'This point is about how old the data may be.' },
    when: { label: 'When the reader needs to see the page', means: 'This point is about the moment of showing, not about the age of the data.' },
    form: { label: 'Which form of display fits', means: 'This point is about the analysis and the picture.' },
    way: { label: 'By which way the page reaches the reader', means: 'This point is about delivery, by duty, place and device.' },
  },
  ask: 'Which point of data presentation architecture is settled here?',
  hints: ['Is it about the meaning, the data, their age, the moment, the picture, or the way to the reader?'],
  items: [
    item('The store head is to learn which goods will run out this week, and nothing else.', 'need', 'form', 'It settles what matters to this reader.'),
    item('The credit head cares about customers who have begun to pay later than before.', 'need', 'data', 'It settles which meaning the reader looks for.'),
    item('Sales by shop and day are taken for three years, without the names of customers.', 'data', 'need', 'It settles which data, how far back and in what detail.'),
    item('Only bills above ₹ 10,000 since April are drawn from the ledger.', 'data', 'form', 'It settles which data to obtain.'),
    item('Stock figures are renewed every hour, and the prices once a week.', 'fresh', 'when', 'It settles how old each figure may be.'),
    item('Exchange rates on the page may be no more than ten minutes old.', 'fresh', 'data', 'It settles how often they are renewed.'),
    item('The buyer gets the page on Friday morning, an hour before the orders go out.', 'when', 'fresh', 'It settles the moment at which the page is seen.'),
    item('The board sees the page three days before it meets.', 'when', 'way', 'It settles the time for the reader.'),
    item('Late payments are shown as bars from the longest delay to the shortest.', 'form', 'data', 'It settles the picture.'),
    item('Shares of the market are given as a table, because the exact figures matter.', 'form', 'way', 'It settles the form of display.'),
    item('Drivers get a short message on the phone, and the office gets a page on the screen.', 'way', 'form', 'It settles how each group is reached.'),
    item('The night shift finds the page printed at the gate, as it has no computers.', 'way', 'when', 'It settles the way of delivery, by place and device.'),
  ],
});

const DPA: Fact[] = [
  fact('Data presentation architecture is wider than data visualisation.', 'Data presentation architecture is another name for drawing charts.', 'It also settles which data go to whom, when, how fresh and in what form. The picture is one part.'),
  fact('It is a task of data presentation architecture to leave out what a reader does not need.', 'It is a task of data presentation architecture to give every reader all the data.', 'Noise and needless detail hide what matters.'),
  fact('Data presentation architecture asks how fresh the data must be for each use.', 'Data presentation architecture has nothing to do with the age of the data.', 'A price of last week may be useless to a trader and good enough for a yearly plan.'),
  fact('Data presentation architecture joins skill with numbers and an understanding of people.', 'Data presentation architecture is a matter for programmers alone.', 'Figures have to be right, and they have to be understood and acted upon.'),
  fact('Two readers of the same data may need different pages.', 'Two readers of the same data must get the same page, to be fair.', 'A cashier needs single bills, and the finance head needs totals.'),
  fact('The needs of the readers should be known before the tool is chosen.', 'The tool should be chosen first, and the readers will fit in.', 'A tool that cannot show what is needed has to be replaced.'),
  fact('A presentation has to be looked after once it runs, since data and needs change.', 'A presentation needs no care once it runs.', 'A new branch or a new law may make the page wrong or useless.'),
  fact('What is shown should be something that the reader can act upon.', 'What is shown should impress the reader, whether or not it can be acted upon.', 'The aim is better understanding and better decisions.'),
];
const dpa = factTemplate({ id: 'D05.true-of-presentation-architecture', conceptId: 'c4', difficulty: 'medium', about: 'data presentation architecture', facts: DPA, hints: ['It covers all that happens between the data and the reader’s decision.'] });
const dpaMix = statementsTemplate({ id: 'D05.statements-on-presentation', conceptId: 'c4', difficulty: 'complex', about: 'presenting data', facts: [...DPA, ...SHOW.slice(1, 7)], hints: ['Put yourself in the place of the reader.'] });

// ---------------------------------------------------------------- c5

const stepOf = classifyTemplate({
  id: 'D05.which-step-of-the-work',
  conceptId: 'c5',
  difficulty: 'medium',
  cats: {
    need: { label: 'Identify the requirements', means: 'In this step purpose, readers and kinds of data are found out.' },
    data: { label: 'Collect and prepare the data', means: 'In this step data are gathered, cleaned and put in shape.' },
    form: { label: 'Choose the form of display', means: 'In this step the picture that suits the message is chosen.' },
    tool: { label: 'Select the tool', means: 'In this step the software or platform is chosen.' },
    build: { label: 'Build and test', means: 'In this step the parts are put together and tried out.' },
    care: { label: 'Improve and maintain', means: 'In this step a system in use is kept right and adapted.' },
  },
  ask: 'To which step in setting up a presentation of data does this belong?',
  hints: ['Is it before, during or after the building of the page?'],
  items: [
    item('The team asks five managers what they decide every Monday.', 'need', 'care', 'Purpose and readers are being found out.'),
    item('It is settled that the page is for the credit department and has to show late payers.', 'need', 'form', 'The purpose and the readers are fixed.'),
    item('Sales files of all shops are fetched, and double bills are taken out.', 'data', 'build', 'Data are gathered and cleaned.'),
    item('Daily figures are added up to weeks, as the page will show weeks.', 'data', 'form', 'Data are put in shape.'),
    item('The team decides on a line for the trend and a table for the exact dues.', 'form', 'tool', 'The kind of picture is settled.'),
    item('A pie is given up in favour of bars, since there are eleven parts.', 'form', 'care', 'The kind of picture is settled.'),
    item('Two programs are compared by price, and by whether they run on phones.', 'tool', 'form', 'The software is being chosen.'),
    item('The firm settles on the spreadsheet that all staff already know.', 'tool', 'build', 'The platform is settled.'),
    item('Before the page goes live, its totals are compared with the ledger.', 'build', 'data', 'The finished page is tried out.'),
    item('Three users try the new page for a week and report what goes wrong.', 'build', 'care', 'The page is tested before it is given to all.'),
    item('A year later, a chart that nobody opens is taken off the page.', 'care', 'need', 'A page in use is adapted.'),
    item('A new branch has opened, and it is added to the page that has run for two years.', 'care', 'data', 'A page in use is kept up to date.'),
  ],
});

const CHAINS: Chain[] = [
  { scene: 'A hospital wants a page that shows free beds.', steps: ['Ask the admission desk what it has to know', 'Obtain from the wards the facts that the desk has named', 'Clear up contradictions in the facts obtained', 'Draw the page with the facts that have been cleared up', 'Let the desk use the page and say what is missing'], why: 'The need settles which facts are obtained, facts are cleared up before they are drawn, and only a page that exists can be tried.' },
  { scene: 'A dealer wants a page on slow-moving stock.', steps: ['Settle with the buyer from when on an item counts as slow', 'List the items that are slow by this rule', 'Try out whether bars or a table show the list better', 'Choose a program that can show the form picked', 'Build the page with that program'], why: 'The rule makes the list, the form is tried on the list, the program must be able to show the form, and the page is built with the program.' },
  { scene: 'A college wants to show parents how its students do.', steps: ['Find out from parents what they want to see', 'Collect the marks that answer the parents’ questions', 'Remove names from the marks collected', 'Choose a chart that suits the marks without names', 'Print the chart with a line that explains it'], why: 'The questions settle the marks, names must be gone before anything is shown, and only a chart that has been chosen can be printed.' },
  { scene: 'A bank wants to replace a page that nobody reads.', steps: ['Ask the users why they do not read the page', 'Draw a rough sketch that meets their complaints', 'Show the sketch to the users and correct it', 'Build the page from the corrected sketch', 'Count after a month how often the new page is opened'], why: 'The complaints shape the sketch, the sketch is corrected before building, and use can be counted only when the page is there.' },
  { scene: 'A dairy wants a page on milk that turned sour.', steps: ['Agree with the plant head on what the page is to decide', 'Take from the records the cans that were refused', 'Work out the share refused for each route', 'Rank the routes by the share worked out', 'Put the ranked routes on the page, the worst at the top'], why: 'The purpose names the records, the shares come from the records, and the page shows the ranking.' },
];
const order = orderTemplate({ id: 'D05.order-of-the-work', conceptId: 'c5', difficulty: 'complex', chains: CHAINS, hints: ['Which step uses what another step has produced?'] });

export const showTemplates: Template[] = [purpose, show, showTf, right, plan, aim, scope, dpa, dpaMix, stepOf, order].map((t) => twoMarks(t as Template) as Template);
