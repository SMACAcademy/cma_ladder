/** D09 templates, first half: XML (c1), XBRL (c2), cloud computing (c3) and business intelligence (c4). */
import { toDecimals } from '@/engine/math/round';
import { table } from '@/content/rich';
import type { Template } from '../api';
import {
  PERCENT_1, RUPEES, classifyTemplate, computedTextTemplate, count, err, exact, fact, factTemplate, figureTemplate, item, pickTemplate, rupees, sceneTemplate, statementsTemplate, twoMarks,
  type Fact, type Scene,
} from './D01.shared';

// ---------------------------------------------------------------- c1

const XML: Fact[] = [
  fact('XML is a language for storing and exchanging data in a form that people and machines can read.', 'XML is a program for working out profit and loss.', 'It describes data. Calculating is left to other programs.'),
  fact('In XML, a tag tells what a piece of data means.', 'In XML, a tag tells in which colour a piece of data is shown.', '<amount>450</amount> says that 450 is an amount. How it looks is settled elsewhere.'),
  fact('An XML document is well-formed if it keeps the basic rules of XML.', 'An XML document is well-formed if all its figures are true.', 'The rules are about form: each tag is closed, and tags do not cross. The figures may still be wrong.'),
  fact('An XML document is valid if it also follows its schema.', 'An XML document is valid if a director has signed it.', 'The schema lays down which tags must appear, and what they may contain.'),
  fact('A valid XML document is well-formed as well.', 'A valid XML document need not be well-formed.', 'It has to keep the basic rules first, and then those of its schema.'),
  fact('With XML, two different systems can exchange data if they agree on the tags.', 'With XML, two systems can exchange data only if they come from the same maker.', 'An agreed text format is what makes the exchange independent of the maker.'),
  fact('Users of XML can make up the tags that their field needs.', 'XML has a short, fixed list of tags to which nobody can add.', '“Extensible” means that tags can be added. Banks, hospitals and publishers have tags of their own.'),
];
const xml = factTemplate({ id: 'D09.true-of-xml', conceptId: 'c1', difficulty: 'easy', about: 'XML', facts: XML, hints: ['A tag names a piece of data.'] });

const DOCS = [['bill', 'number', 'amount'], ['loan', 'account', 'rate'], ['claim', 'policy', 'sum'], ['item', 'code', 'price']] as const;
const formed = computedTextTemplate({
  id: 'D09.which-is-well-formed',
  conceptId: 'c1',
  difficulty: 'medium',
  build(rng) {
    const [r, a, b] = rng.pick(DOCS);
    const [x, y] = [rng.int(11, 99), rng.int(101, 999)];
    const good = `<${r}><${a}>${x}</${a}><${b}>${y}</${b}></${r}>`;
    const crossed = `<${r}><${a}>${x}<${b}></${a}>${y}</${b}></${r}>`;
    const open = `<${r}><${a}>${x}</${a}><${b}>${y}<${b}></${r}>`;
    const loose = `<${r}><${a}>${x}</${a}><${b}>${y}</${b}><${r}>`;
    const early = `<${r}><${a}>${x}</${a}></${r}><${b}>${y}</${b}></${r}>`;
    const bad = [
      err(crossed, 'Overlooked tags that cross.', `The tag “${b}” is opened inside “${a}” and closed outside it.`, true),
      ...rng.shuffle([
        err(open, 'Overlooked a tag that is not closed.', `The second tag “${b}” lacks its stroke, so nothing closes “${b}”.`),
        err(loose, 'Overlooked that the outer tag is not closed.', `The last tag “${r}” lacks its stroke.`),
        err(early, 'Overlooked a tag that is closed twice.', `The outer tag “${r}” is opened once and closed twice.`),
      ]).slice(0, 2),
    ];
    return {
      text: 'In well-formed XML each opened tag is closed by a tag with a stroke, and a tag opened inside another one is closed inside it. One outer tag holds everything. Which of these is well-formed?',
      hints: ['Go from left to right. What was opened last has to be closed first.'],
      working: [{ title: 'Outer tag', text: `“${r}” is opened first and closed last` }, { title: 'Inner tags', text: `“${a}” is opened and closed, then “${b}” is opened and closed` }],
      explanation: 'Each tag is closed, none of them cross, and one outer tag holds everything.',
      correct: good,
      errors: bad,
    };
  },
  check: (q) => {
    const fine = (s: string) => {
      const open: string[] = [];
      const tags = [...s.matchAll(/<(\/?)(\w+)>/g)];
      for (const [i, t] of tags.entries()) {
        if (t[1] === '') open.push(t[2] as string);
        else if (open.pop() !== t[2]) return false;
        if (open.length === 0 && i < tags.length - 1) return false;
      }
      return open.length === 0;
    };
    const ok = q.options.filter((o) => fine(o.text));
    return ok.length === 1 ? (ok[0]?.text ?? '') : '';
  },
});

// ---------------------------------------------------------------- c2

const XBRL: Fact[] = [
  fact('XBRL is built on XML and made for business reports.', 'XBRL is an older language from which XML was made.', 'XML came first. XBRL uses its rules for financial data.'),
  fact('In XBRL, a tag links a figure with a fixed meaning, such as revenue.', 'In XBRL, a tag hides a figure from the readers.', 'The tag tells a program what the figure stands for.'),
  fact('In XBRL, a figure also carries its period and its unit.', 'In XBRL, a figure stands alone, without period or unit.', '45,00,000 says little. “Revenue, year to March 2026, in rupees” says what is meant.'),
  fact('A taxonomy is the agreed list of tags with their meanings.', 'A taxonomy is the tax that a company pays for its report.', 'All who report by the same taxonomy mean the same by the same tag.'),
  fact('With XBRL, figures typed once can be used in many reports.', 'With XBRL, each report has to be typed again.', 'Fewer entries by hand mean fewer slips and less cost.'),
  fact('With XBRL, reports of many companies can be compared by a program.', 'With XBRL, reports can be compared only by reading them one by one.', 'The same tag marks the same item in all of them.'),
  fact('A figure with a proper XBRL tag can still be wrong.', 'A figure with an XBRL tag is sure to be correct.', 'The tag tells what the figure means. It does not check the books.'),
  fact('The choice of a wrong tag makes a correct figure misleading.', 'The choice of the tag is of no importance if the figure is correct.', 'If wages are tagged as revenue, each program will read them as revenue.'),
  fact('In India, companies file the cost audit report with the Central Government in XBRL.', 'In India, XBRL is used for financial statements only, and never for the cost audit report.', 'The report goes in with Form CRA-4, tagged by a costing taxonomy.'),
];
const xbrl = factTemplate({ id: 'D09.true-of-xbrl', conceptId: 'c2', difficulty: 'medium', about: 'XBRL', facts: XBRL, hints: ['XBRL stands for eXtensible Business Reporting Language.'] });
const tagMix = statementsTemplate({ id: 'D09.statements-on-tagging', conceptId: 'c2', difficulty: 'complex', about: 'XML and XBRL', facts: [...XBRL, ...XML], hints: ['Tags give meaning. They do not vouch for the figure.'] });

const ITEMS = [['Material cost', 'material cost'], ['Employee cost', 'employee cost'], ['Other expenses', 'other expenses']] as const;
const readTag = computedTextTemplate({
  id: 'D09.read-the-tagged-report',
  conceptId: 'c2',
  difficulty: 'medium',
  build(rng) {
    const [one, two] = rng.shuffle([...ITEMS]).slice(0, 2) as [typeof ITEMS[number], typeof ITEMS[number]];
    const v = [rng.step(410, 640, 10), rng.step(650, 900, 10), rng.step(110, 240, 10), rng.step(250, 390, 10)];
    if (rng.int(0, 1) === 1) v.reverse();
    const [a26, a25, b26, b25] = v as [number, number, number, number];
    const rows = rng.shuffle([[one[0], 'Year to March 2026', a26], [one[0], 'Year to March 2025', a25], [two[0], 'Year to March 2026', b26], [two[0], 'Year to March 2025', b25]] as const);
    const late = rng.int(0, 1) === 1;
    const [ans, year] = late ? [a26, 2026] : [a25, 2025];
    const money = (x: number) => rupees(x * 1_00_000);
    return {
      text: `A program reads these tagged figures from the report of a company. Each has a tag, a period and a unit. Which figure does it give for the ${one[1]} of the year to March ${year}?`,
      tables: [table(['Tag', 'Period', 'Unit', 'Figure'], rows.map((r) => [r[0], r[1], 'Indian rupee', count(r[2] * 1_00_000)]))],
      hints: ['Two things have to fit: the tag and the period.'],
      working: [{ title: 'Tag', text: one[0] }, { title: 'Period', text: `Year to March ${year}` }, { title: 'Figure', text: money(ans) }],
      explanation: `Only one line has both the tag “${one[0]}” and the year to March ${year}. The program does not guess: tag, period and unit tell it what ${count(ans * 1_00_000)} means.`,
      correct: money(ans),
      errors: [
        err(money(late ? a25 : a26), 'Took the right tag with the wrong period.', `This is the figure for the year to March ${late ? 2025 : 2026}.`, true),
        err(money(late ? b26 : b25), 'Took the right period with the wrong tag.', `This figure is tagged “${two[0]}”.`),
        err(money(late ? b25 : b26), 'Took a line in which neither tag nor period fits.', `This figure is tagged “${two[0]}”, for the other year.`),
      ],
    };
  },
  check: (q) => {
    const m = /give for the ([a-z ]+) of the (year to March \d+)\?/.exec(q.prompt.text);
    const r = (q.prompt.tables?.[0]?.rows ?? []).find((x) => x[0]?.toLowerCase() === m?.[1] && x[1]?.toLowerCase() === m?.[2]?.toLowerCase());
    return `₹ ${r?.[3] ?? ''}`;
  },
});

// ---------------------------------------------------------------- c3

const cloud = pickTemplate({
  id: 'D09.which-kind-of-cloud',
  conceptId: 'c3',
  difficulty: 'easy',
  cats: {
    own: { label: 'Private cloud', means: 'One firm alone uses the cloud, on its own premises or at a provider’s.', chosen: 'Chose a cloud that one firm has to itself.' },
    shared: { label: 'Public cloud', means: 'Many customers share a provider’s machines over the internet and pay for what they use.', chosen: 'Chose a cloud shared by many customers.' },
    both: { label: 'Hybrid cloud', means: 'Private and public cloud are used together.', chosen: 'Chose a mixture of private and public cloud.' },
  },
  asks: { own: 'Which of these firms uses a private cloud only?', shared: 'Which of these firms uses a public cloud only?', both: 'Which of these firms uses a hybrid cloud?' },
  hints: ['Is the cloud there for one firm, for many customers, or is there a mixture?'],
  items: [
    item('A bank runs a cloud in its own building, for its own staff alone', 'own', 'shared', 'Nobody else uses these machines.'),
    item('A provider keeps a set of machines apart for one hospital, and nobody else uses them', 'own', 'shared', 'It stands at a provider’s, but it serves one customer only.'),
    item('A ministry offers computing to its own offices over an inner network', 'own', 'both', 'It serves one organisation only.'),
    item('A new firm rents space on a provider’s shared machines, and pays by use', 'shared', 'own', 'Many customers share the machines.'),
    item('A web shop takes more shared capacity before a festival and gives it back afterwards', 'shared', 'both', 'Shared capacity is taken and returned as needed.'),
    item('A school keeps all its files with a provider that serves thousands of customers of all kinds on the same machines', 'shared', 'own', 'Many customers share the machines.'),
    item('An insurer keeps patient files on its own cloud and runs heavy calculations on shared machines', 'both', 'own', 'Private and public cloud work together.'),
    item('A maker uses its own cloud all year, and rents shared capacity at the year end', 'both', 'shared', 'Private and public cloud work together.'),
    item('A bank holds accounts on machines of its own and its public website with a shared provider', 'both', 'own', 'Private and public cloud work together.'),
  ],
});

const service = pickTemplate({
  id: 'D09.which-cloud-service',
  conceptId: 'c3',
  difficulty: 'easy',
  cats: {
    infra: { label: 'Infrastructure as a service', means: 'Machines, storage and networks are rented, and the customer runs the software on them.', chosen: 'Chose a firm that rents bare machines and runs the software on them itself.' },
    platform: { label: 'Platform as a service', means: 'A ready place is rented in which the customer builds and runs programs of its own.', chosen: 'Chose a firm that builds its own program on a ready platform.' },
    soft: { label: 'Software as a service', means: 'A finished program is used over the internet, and the provider runs it.', chosen: 'Chose a firm that uses a finished program.' },
  },
  asks: { infra: 'Cloud services differ in what is rented. Which firm uses infrastructure as a service (IaaS)?', platform: 'Cloud services differ in what is rented. Which firm uses platform as a service (PaaS)?', soft: 'Cloud services differ in what is rented. Which firm uses software as a service (SaaS)?' },
  hints: ['Is it bare machines, a place for programs of one’s own, or a finished program?'],
  items: [
    item('A firm rents bare machines and disks, and installs the operating system itself', 'infra', 'platform', 'Machines and storage are rented, and the rest is the firm’s own work.'),
    item('A bank’s computer team rents virtual servers and looks after all the software on them', 'infra', 'soft', 'Only the servers come from the provider.'),
    item('A maker rents storage and computing power, on which its own staff set up every program', 'infra', 'platform', 'Only storage and computing power come from the provider.'),
    item('A team writes its own app and loads it up. The provider looks after system and database', 'platform', 'infra', 'The program is the firm’s own, and all below it comes from the provider.'),
    item('Programmers build a booking app with a provider’s tools and never see a server', 'platform', 'soft', 'The firm builds its own program in a ready place.'),
    item('A start-up runs the program it has written on a ready system that the provider maintains', 'platform', 'infra', 'The program is the firm’s own, and the system below it is rented.'),
    item('Staff log in to a finished payroll program over the internet, at a fee for each user', 'soft', 'platform', 'A finished program is used.'),
    item('A shop does its books in ready-made software in the browser, and installs nothing', 'soft', 'infra', 'A finished program is used.'),
    item('An office uses an e-mail program that the provider runs, updates and repairs', 'soft', 'platform', 'A finished program is used, and the provider looks after it.'),
  ],
});

const idle = figureTemplate({
  id: 'D09.idle-share-of-own-servers',
  conceptId: 'c3',
  difficulty: 'medium',
  format: PERCENT_1,
  build(rng) {
    const peak = rng.step(400, 2000, 100);
    const reserve = rng.pick([20, 25, 50]);
    const cap = (peak * (100 + reserve)) / 100;
    const used = rng.step(20, 70, 5);
    const avg = (cap * used) / 100;
    const ans = 100 - used;
    if (!exact(avg) || avg >= peak * 0.9) return null;
    return {
      text: `A firm buys its own servers. They have to carry the peak of ${count(peak)} users at a time and a reserve of ${reserve}% on top. On average, only ${count(avg)} users are at work. What percentage of the capacity lies idle on average?`,
      hints: ['How many users could the servers carry?'],
      working: [{ title: 'Capacity', text: `${count(peak)} × ${100 + reserve}% = ${count(cap)}` }, { title: 'In use', text: `${count(avg)} ÷ ${count(cap)} = ${used}%` }, { title: 'Idle', text: `100% - ${used}% = ${toDecimals(ans, 1)}%` }],
      explanation: `The servers could carry ${count(cap)} users, and on average ${used}% of this is used. So ${toDecimals(ans, 1)}% lies idle. In a public cloud the firm would pay for what it uses.`,
      answer: ans,
      errors: [
        err((1 - avg / peak) * 100, 'Left out the reserve.', 'The servers carry the peak and the reserve.', true),
        err(used, 'Gave the share in use.', 'The idle share is asked for.'),
        err((avg / peak) * 100, 'Gave the average as a share of the peak.', 'The question is about the capacity that lies idle.'),
        err(((cap - avg) / peak) * 100, 'Divided the idle capacity by the peak.', 'The whole capacity is the base.'),
        err(((peak - avg) / cap) * 100, 'Took only the gap between average and peak.', 'The reserve lies idle too.'),
      ],
    };
  },
  check: (q) => { const [p, r, a] = [/peak of ([\d,]+) users/, /reserve of (\d+)%/, /only ([\d,]+) users/].map((re) => Number((re.exec(q.prompt.text)?.[1] ?? '').replace(/,/g, ''))) as [number, number, number]; return 100 - (a * 10_000) / (p * (100 + r)); },
});

const own = figureTemplate({
  id: 'D09.own-server-or-cloud',
  conceptId: 'c3',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const years = rng.pick([3, 4, 5]);
    const months = years * 12;
    const buy = rng.step(6_00_000, 15_00_000, 50_000);
    const run = rng.step(8_000, 20_000, 1_000);
    const fee = rng.step(18_000, 40_000, 1_000);
    const [o, c] = [buy + run * months, fee * months];
    const ans = o - c;
    if (ans < 1_00_000 || ans > buy * 0.9) return null;
    return {
      text: `A firm needs a server for ${years} years. It can buy one for ${rupees(buy)}, which then costs ${rupees(run)} a month to run and has no value at the end. Or it can use a public cloud for ${rupees(fee)} a month. How much does it save with the cloud over the ${years} years? Leave interest and taxes out.`,
      hints: [`How many months are ${years} years?`, 'Own server: price and running cost together.'],
      working: [
        { title: 'Own server', text: `${rupees(buy)} + ${months} × ${rupees(run)} = ${rupees(o)}` },
        { title: 'Cloud', text: `${months} × ${rupees(fee)} = ${rupees(c)}` },
        { title: 'Saved', text: `${rupees(o)} - ${rupees(c)} = ${rupees(ans)}` },
      ],
      explanation: `The own server costs ${rupees(o)} and the cloud ${rupees(c)}, so ${rupees(ans)} is saved. With longer use, the monthly fees would catch up with the price of the server.`,
      answer: ans,
      errors: [
        err(Math.abs(c - buy), 'Forgot the running cost of the own server.', `It costs ${rupees(run)} in each month as well.`, true),
        err(buy - (fee - run) * 12, 'Counted the monthly amounts for one year only.', `They run for ${months} months.`),
        err(o, 'Gave the whole cost of the own server.', 'The cost of the cloud has to be taken off.'),
        err(c, 'Gave the whole cost of the cloud.', 'The question asks for the difference.'),
        err(run * months, 'Gave the running cost only.', 'The price of the server and the fees belong to the comparison.'),
        err(buy + (fee - run) * months, 'Added the extra fees in place of taking them off.', 'The higher monthly fee lessens what is saved.'),
      ],
    };
  },
  check: (q) => {
    const [y, b, r, f] = [/for (\d+) years\. It/, /buy one for ₹ ([\d,]+),/, /costs ₹ ([\d,]+) a month to run/, /cloud for ₹ ([\d,]+) a month/].map((re) => Number((re.exec(q.prompt.text)?.[1] ?? '').replace(/,/g, ''))) as [number, number, number, number];
    return b - (f - r) * y * 12;
  },
});

const CLOUD: Scene[] = [
  {
    stem: 'A hospital must keep patient files under its own control. For one week each year it needs huge computing power for research on data without names. Which set-up fits best?',
    correct: 'A hybrid cloud: files on its own, research on shared machines',
    wrong: [
      err('A private cloud alone, bought large enough for that one week', 'Paid all year for one week.', 'The machines would lie idle for the other 51 weeks.', true),
      err('A public cloud alone, with the patient files on it as well', 'Overlooked the need for control.', 'The hospital wants to keep these files in its own hands.'),
      err('No cloud, with the research done by hand on paper forms', 'Gave up the computing power.', 'The research needs it.'),
    ],
    why: 'Sensitive data stay in the private part. Heavy work for a short time goes to the public part, paid by use.',
  },
  {
    stem: 'A firm moves its books to a public cloud. The manager says, “Now security is the provider’s matter, not ours.” What is the best reply?',
    correct: '“The provider guards the machines. Who may log in is still up to us.”',
    wrong: [
      err('“True. From now on, nothing that happens to the data is our concern.”', 'Handed over what cannot be handed over.', 'Weak passwords and too many rights are the firm’s own doing.', true),
      err('“False. A provider does nothing at all for the safety of the data.”', 'Went too far.', 'Providers guard buildings, machines and networks.'),
      err('“True, as long as the monthly fee is paid on the first of the month.”', 'Thought of the bill.', 'Paying on time does not set the access rights.'),
    ],
    why: 'Security is shared. The firm stays answerable for its data and for who gets at them.',
  },
  {
    stem: 'A shop with a steady load all year has a server that is paid for and will run for five more years. A seller urges it to move to the cloud “because everybody does”. What should decide?',
    correct: 'The cost and risk of both ways over the coming years',
    wrong: [
      err('What most other shops of the same street have done lately', 'Followed the crowd.', 'Their load and their machines may be quite different.', true),
      err('The price once paid for the server, which must not be lost', 'Counted money that is gone.', 'It has been spent in either case.'),
      err('The rule that a cloud is cheaper for each and every firm', 'Made up a rule.', 'With a steady load and a paid server, it may well be dearer.'),
    ],
    why: 'The cloud pays above all when the load swings or when servers would have to be bought. Here neither is so.',
  },
  {
    stem: 'The internet line of a branch fails for a day. All its programs run in a public cloud. What does this show?',
    correct: 'A cloud depends on the line, so a second way in is needed',
    wrong: [
      err('Data in a cloud are lost as soon as the line fails', 'Took no access for loss.', 'The data are still with the provider.', true),
      err('Programs in a cloud run on the computers of the branch', 'Misunderstood the cloud.', 'They run on the provider’s machines, and the branch reaches them by the line.'),
      err('A cloud should be used by firms without branches only', 'Made up a rule.', 'With a second line, branches can work well with it.'),
    ],
    why: 'What is reached over the internet needs the internet. A second line or a plan for such days belongs to the move.',
  },
  {
    stem: 'A firm’s cloud bill has doubled in a year, though it has as many customers as before. What is the first thing to look at?',
    correct: 'Which services run, and whether anybody still uses them',
    wrong: [
      err('Whether the customers could pay twice as much as well', 'Passed the cost on.', 'The reason for the rise is not known yet.', true),
      err('Whether the provider has more customers than last year', 'Looked at the provider’s trade.', 'It does not set the firm’s use.'),
      err('Whether the firm should give up computers altogether', 'Went to the extreme.', 'The reason may be a few forgotten services.'),
    ],
    why: 'Paying by use also means paying for what was forgotten. Tests that nobody switched off go on costing money.',
  },
  {
    stem: 'Before signing with a cloud provider, a firm asks, “How do we get our data back if we leave?” Why is this a good question?',
    correct: 'Without a way out, the firm depends on one provider',
    wrong: [
      err('It is not, since nobody ever leaves a provider', 'Counted on things staying as they are.', 'Prices, needs and providers change.', true),
      err('Because data in a cloud belong to the provider', 'Gave the data away.', 'They are the firm’s. The question is how to fetch them.'),
      err('Because data in a cloud wear out after some years', 'Made up a fact.', 'Data do not wear out.'),
    ],
    why: 'Form, cost and time of the return should be in the contract, before it is needed.',
  },
  {
    stem: 'A maker of games expects between 1,000 and 10,00,000 players on the first day. Nobody can say how many. Why does a public cloud suit it?',
    correct: 'Capacity can grow and shrink within a short time',
    wrong: [
      err('In a public cloud each player gets a separate machine', 'Misunderstood sharing.', 'Players and firms share the machines.', true),
      err('A public cloud tells beforehand how many will come', 'Expected a forecast.', 'It only makes it easier to react.'),
      err('A public cloud costs the same for any number of players', 'Overlooked paying by use.', 'More players mean a higher bill.'),
    ],
    why: 'With servers of its own, the firm would buy either far too many or far too few.',
  },
  {
    stem: 'Two firms use the same public cloud. One of them fears that the other can read its files, as both are on the same machines. What is right?',
    correct: 'The files are kept apart, but access must be set with care',
    wrong: [
      err('All customers of a public cloud can read all files on it', 'Took shared machines for shared files.', 'Each customer sees only its own part.', true),
      err('The two firms are on different machines in every case', 'Denied the sharing.', 'In a public cloud machines are shared, and the parts are kept apart by software.'),
      err('Files in a public cloud cannot be read by anybody at all', 'Went too far.', 'Those who have the access rights can read them.'),
    ],
    why: 'Providers keep customers apart. Most leaks come from access rights that a customer has set too wide.',
  },
];
const cloudT = sceneTemplate({ id: 'D09.what-fits-in-the-cloud', conceptId: 'c3', difficulty: 'complex', scenes: CLOUD, hints: ['Control, load, cost, line and way out: which one matters here?'] });

// ---------------------------------------------------------------- c4

const bi = classifyTemplate({
  id: 'D09.which-method-of-bi',
  conceptId: 'c4',
  difficulty: 'easy',
  cats: {
    mine: { label: 'Data mining', means: 'Data mining searches large sets of data for patterns.' },
    report: { label: 'Reporting', means: 'Reporting passes results on to those who decide.' },
    bench: { label: 'Benchmarking', means: 'Benchmarking compares present figures with targets, past figures or others.' },
    ask: { label: 'Querying', means: 'Querying gets the answer to one exact question out of the data.' },
    prep: { label: 'Data preparation', means: 'Data preparation joins sources and puts data into shape before the analysis.' },
  },
  ask: 'Which method of business intelligence is this?',
  hints: ['A search for patterns, a message, a comparison, one exact question, or work beforehand?'],
  items: [
    item('A program searches two years of bills for goods that are bought together.', 'mine', 'ask', 'Unknown patterns are searched for.'),
    item('Groups of like customers are looked for in a huge file.', 'mine', 'bench', 'Unknown patterns are searched for.'),
    item('Each Monday the branch heads get a page with the results of the week.', 'report', 'bench', 'Results are passed on.'),
    item('The board receives the figures of the quarter with a short text.', 'report', 'prep', 'Results are passed on to those who decide.'),
    item('Delivery times are set against the target and against last year.', 'bench', 'report', 'Present figures are compared with a yardstick.'),
    item('A hotel compares its share of empty rooms with that of other hotels.', 'bench', 'mine', 'Present figures are compared with those of others.'),
    item('A clerk asks the system, “Which bills above ₹ 1 lakh are more than 60 days old?”', 'ask', 'mine', 'One exact question gets its answer.'),
    item('The buyer wants to know how many units of one item lie in store 4, and the system tells.', 'ask', 'report', 'One exact question gets its answer.'),
    item('Files from the tills and the web shop are joined and brought into one form.', 'prep', 'mine', 'This is done before any analysis.'),
    item('It is settled which columns are measures, such as sales, and which are features, such as town.', 'prep', 'bench', 'The data are put into shape for the analysis.'),
  ],
});

const FITS: Scene[] = [
  {
    stem: 'A clerk copies 300 bank entries a day from one screen into another. The rules never vary. Which technology fits best?',
    correct: 'Robotic process automation, which repeats steps by rules',
    wrong: [
      err('Reinforcement learning, which finds its way by trial and reward', 'Took a cannon for a fly.', 'The rules are known. Nothing has to be found out by trial.', true),
      err('XBRL, which gives fixed meanings to the figures of a report', 'Chose a language for reports.', 'It does not copy entries from screen to screen.'),
      err('A dashboard, which shows key figures against their targets', 'Chose a display.', 'It shows work, but does not do it.'),
    ],
    why: 'Many repetitions, clear rules, no judgement: this is what software robots are made for.',
  },
  {
    stem: 'An authority wants to compare the reports of thousands of companies without typing a single figure. What helps most?',
    correct: 'Reports in XBRL, with the same tags for the same items',
    wrong: [
      err('Scanned pictures of all reports, kept in one large store', 'Stored pictures in place of data.', 'A program cannot simply compare figures in pictures.', true),
      err('A hybrid cloud, in which each company has its own corner', 'Chose a place, not a meaning.', 'The figures would still be named in thousands of ways.'),
      err('A letter that asks all companies to write more clearly', 'Hoped for good will.', 'Words would still differ from report to report.'),
    ],
    why: 'Comparison by a program needs an agreed meaning for each figure. A common taxonomy gives it.',
  },
  {
    stem: 'A bank has 2 lakh old loans, each marked “repaid” or “not repaid”. It wants to rate new applicants. Which approach fits?',
    correct: 'Supervised learning, as the outcomes are known',
    wrong: [
      err('Unsupervised learning, as nobody watches the program', 'Misread the word.', '“Supervised” means that the examples carry the right answer.', true),
      err('A software robot that copies the loans into a new file', 'Chose copying.', 'A copy does not rate anybody.'),
      err('A public cloud, as it holds more loans than a private one', 'Chose a place.', 'Where the data lie does not rate an applicant.'),
    ],
    why: 'With known outcomes as examples, a program can learn to sort new cases.',
  },
  {
    stem: 'A sales head keeps waiting for the computer department to make reports. Which feature of modern business intelligence helps most?',
    correct: 'Self-service: users put their own views together',
    wrong: [
      err('Larger printers, so that reports come out faster', 'Thought of the printer.', 'The waiting comes before the printing.', true),
      err('Fewer data, so that there is less to report on', 'Cut the data.', 'The question of the sales head would stay open.'),
      err('Stronger passwords, so that nobody else can look', 'Thought of access.', 'It would not make any report faster.'),
    ],
    why: 'With checked data on a common platform, users can answer everyday questions themselves.',
  },
  {
    stem: 'With self-service, two departments show the board two different figures for “sales of May”. What was forgotten?',
    correct: 'One agreed source and one meaning for each measure',
    wrong: [
      err('That self-service should be forbidden in all firms', 'Threw out the whole idea.', 'It works well on common, checked data.', true),
      err('That the board should take the average of the two', 'Mixed two meanings.', 'One may count orders and the other bills. An average means nothing.'),
      err('That the month of May has thirty-one days in it', 'Guessed at a side matter.', 'Both departments know the calendar.'),
    ],
    why: 'Freedom in the views needs order in the data: somebody has to look after sources and meanings.',
  },
  {
    stem: 'Customers send thousands of e-mails in their own words. A firm wants them sorted by subject. Fixed rules have failed. What is worth a try?',
    correct: 'Machine learning from e-mails that people have sorted',
    wrong: [
      err('A software robot with the same fixed rules as before', 'Repeated what has failed.', 'The words of customers do not keep to fixed rules.', true),
      err('XML, in which all customers must write from now on', 'Shifted the work to the customers.', 'Nobody writes a complaint with tags.'),
      err('A bar chart that shows the number of e-mails a day', 'Counted in place of sorting.', 'The number does not tell the subject.'),
    ],
    why: 'When rules are hard to write down but examples are at hand, a program can learn from the examples.',
  },
  {
    stem: 'A robot in a store room learns to pick boxes. It gets a point for each box picked well and loses one for each box dropped. Which approach is this?',
    correct: 'Reinforcement learning, driven by reward',
    wrong: [
      err('Supervised learning, driven by known answers', 'Took a reward for an answer.', 'Nobody shows the robot the right movement. It only learns how well it did.', true),
      err('Clustering, driven by likeness', 'Chose a way to form groups.', 'No groups are formed here.'),
      err('Benchmarking, driven by targets', 'Chose a comparison.', 'Comparing figures does not teach a movement.'),
    ],
    why: 'The program tries, gets a reward or a loss, and prefers what brought more reward.',
  },
  {
    stem: 'A firm asks why its costs rose, and a seller offers it “the best AI on the market”. The firm’s cost files are in twelve systems that do not fit together. What comes first?',
    correct: 'Joining and checking the data of the twelve systems',
    wrong: [
      err('Buying the program, since AI needs no data of its own', 'Turned the matter round.', 'It lives on data more than any other method.', true),
      err('Buying the program for one system and guessing the rest', 'Covered the gap by guessing.', 'The answer may lie in the other eleven.'),
      err('Waiting until the costs go down again by themselves', 'Did nothing.', 'The reason would stay unknown.'),
    ],
    why: 'Data preparation is a part of business intelligence that no program can skip.',
  },
];
const fits = sceneTemplate({ id: 'D09.which-technology-fits', conceptId: 'c4', difficulty: 'complex', scenes: FITS, hints: ['What is the task: repeat, compare, learn, show or prepare?'] });

export const taggingTemplates: Template[] = [xml, formed, xbrl, tagMix, readTag, cloud, service, idle, own, cloudT, bi, fits].map((t) => twoMarks(t as Template) as Template);
