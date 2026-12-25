/** S16 templates, first half: innovation and disruption (c1), big data (c2), cloud computing (c3). */
import { table } from '@/content/rich';
import type { Template } from '../api';
import { RUPEES, figureTemplate, rupees, sum, val } from '../C/costing.shared';
import { atTwoMarks, classifyTemplate, err, fact, factTemplate, item, pickTemplate, scene, sceneTemplate, statementsTemplate, type Fact, type Scene } from './S01.kit';

// ---------------------------------------------------------------- c1: innovation and disruption

type Kind = 'disrupt' | 'frugal' | 'platform' | 'improve';
const kinds = classifyTemplate<Kind>({
  id: 'S16.which-kind-of-innovation',
  conceptId: 'c1',
  difficulty: 'easy',
  cats: {
    disrupt: { label: 'Disruptive innovation', means: 'A disruptive innovation makes a whole kind of product or trade superfluous.' },
    frugal: { label: 'Frugal innovation', means: 'A frugal innovation meets a need with few means, so that people with little money can afford it.' },
    platform: { label: 'Platform model', means: 'A platform model earns by bringing two sides together and does not own what is traded.' },
    improve: { label: 'Improvement of an existing product', means: 'An improvement makes a known product a little better for the same customers.' },
  },
  ask: 'Which description fits this case best?',
  hints: ['Is a trade pushed aside, is much done with little, are two sides brought together, or is something known polished?'],
  items: [
    item('Films arrive over the internet. Within a few years, nearly all shops that lent out films have closed.', 'disrupt', 'platform', 'A whole trade has become superfluous.'),
    item('The phone can also take pictures and shine a light. Hardly anyone buys simple cameras and torches any more.', 'disrupt', 'improve', 'One device replaces whole kinds of products.'),
    item('Lamps that last for years push the makers of old bulbs out of the market.', 'disrupt', 'improve', 'The old kind of product disappears.'),
    item('Since maps on the phone show the way, the printing of city maps has all but ended.', 'disrupt', 'frugal', 'A trade loses its reason to exist.'),
    item('A clay cooler keeps vegetables fresh without electricity and costs a tenth of a refrigerator.', 'frugal', 'disrupt', 'A need is met with few means for people with little money.'),
    item('A heart test the size of a book runs on a battery and costs villages ₹ 40 instead of ₹ 900.', 'frugal', 'improve', 'It leaves out what is not needed and makes the test affordable.'),
    item('A water filter of rice husk serves a family for a year at the price of two meals.', 'frugal', 'improve', 'A cheap local material solves the problem.'),
    item('An artificial knee of simple plastic parts lets poor patients walk again at a fraction of the usual price.', 'frugal', 'disrupt', 'The essential is achieved with scarce means.'),
    item('An app brings together people with an empty room and travellers. It owns no house.', 'platform', 'disrupt', 'The firm earns by connecting two sides.'),
    item('Farmers with tractors and farmers without them find each other on a website, which takes a small fee for each hire.', 'platform', 'frugal', 'The website owns no tractor. It connects.'),
    item('Tutors and pupils meet on a page. The operator teaches no lesson but keeps a tenth of each fee.', 'platform', 'improve', 'The income comes from bringing two sides together.'),
    item('Lorries with free space and people with parcels are matched by an exchange that has no lorry of its own.', 'platform', 'frugal', 'It is a go-between for two groups.'),
    item('The new model of a mixer is a little quieter than the old one.', 'improve', 'disrupt', 'The same product for the same buyers has become slightly better.'),
    item('A toothpaste gets a cap that closes more tightly.', 'improve', 'frugal', 'A known product is polished.'),
    item('This year’s bicycle weighs 300 grams less than last year’s.', 'improve', 'disrupt', 'It is a small step on the known path.'),
    item('A biscuit gets a fifth filling, orange, beside the four known ones.', 'improve', 'platform', 'A variety is added to a known range.'),
  ],
});

export const INNOVATION: Fact[] = [
  fact('Innovation often starts from a problem that nobody has solved yet.', 'Innovation always starts from a new machine that looks for a use.', 'A hidden wish or an unsolved problem shows where something new would be welcome.'),
  fact('Innovation should benefit both the customer and the firm.', 'Innovation should benefit the firm at the expense of the customer.', 'Only what helps both sides will last.'),
  fact('A disruptive model can push established firms out of the market.', 'A disruptive model leaves established firms exactly as they were.', 'It changes what customers expect or what a product costs.'),
  fact('Disruption can come from a firm outside the trade.', 'Disruption can come only from the largest firm in the trade.', 'Makers of phones, and not makers of cameras, took over simple photography.'),
  fact('Frugal innovation does much with few means.', 'Frugal innovation means adding as many functions as possible.', 'It leaves out what is not needed, so that people with little money can afford the product.'),
  fact('Scarce means can lead to better ideas.', 'Without a large budget, no innovation is possible.', 'Whoever cannot buy a solution has to find a simpler one.'),
  fact('A platform earns by connecting two groups of users.', 'A platform must own all the goods that are traded on it.', 'Those who offer and those who seek meet there, and the operator takes a fee.'),
  fact('A platform becomes more useful with each new user.', 'A platform becomes less useful with each new user.', 'More drivers mean shorter waits for guests, and more guests mean more work for drivers.'),
  fact('A new business model can matter more than a new device.', 'Only a new device can count as an innovation.', 'To rent out a tractor by the hour uses an old machine in a new way.'),
  fact('Innovation has a cost and may fail.', 'Every innovation pays for itself within a year.', 'Small trials keep the loss small if an idea does not work.'),
  fact('Goods that report their own state allow new business models.', 'Goods that report their own state are of use only to their maker.', 'A pump that reports its hours can be paid for by the hour, and used parts can be taken back in time.'),
  fact('Success with an old model can blind a firm to a new one.', 'Success with an old model protects a firm from every new one.', 'Those who earn well see little reason to change until customers have gone.'),
];
const innovation = factTemplate({ id: 'S16.true-of-innovation', conceptId: 'c1', difficulty: 'easy', about: 'innovation and new business models', facts: INNOVATION, hints: ['Which problem is solved, for whom, and who earns by it?'] });

export const MODEL: Scene[] = [
  scene('A maker of typewriters has 70% of its market and record profits. Computers are still dear and clumsy, but they get better and cheaper each year. What is the wisest course?',
    'Start early with computers beside the old line', 'The profits of today can pay for the business of tomorrow, as long as there are any.',
    ['Go on alone with the machines that sell so well', 'Let success blind the view.', 'The market itself is going to shrink.'],
    ['Close the typewriter works before the month is out', 'Threw away the source of money.', 'It still earns what the new line will cost.'],
    ['Ask typists whether they want to change', 'Asked those who know only the old.', 'Users of today seldom foresee what they will use tomorrow.']),
  scene('A firm wants to sell a refrigerator in villages with little money and long power cuts. Its city model has 14 functions. What does frugal innovation suggest?',
    'Begin with the need and leave out the rest', 'What counts there is to keep food fresh in spite of power cuts, at a low price.',
    ['Sell the city model and explain it in more detail', 'Kept the product and blamed the buyers.', 'Neither price nor power cuts would change.'],
    ['Add a fifteenth function for the villages', 'Added instead of leaving out.', 'It would become still dearer.'],
    ['Wait until the villages have become rich', 'Waited for the market.', 'The need exists today.']),
  scene('A new ride platform has 2,000 guests but only 30 drivers. Guests wait 50 minutes and give up. What should come first?',
    'Win more drivers, for example by a lower fee', 'A platform needs both sides. Here the side that offers rides is too small.',
    ['Win more guests by advertising in the city', 'Strengthened the side that is there.', 'The wait would grow still longer.'],
    ['Raise the fee for drivers, as they are rare', 'Drove away the scarce side.', 'Even fewer would remain.'],
    ['Close the platform to guests on weekdays', 'Drove away the other side.', 'Without guests, the last drivers will leave too.']),
  scene('Newcomers let people hire tools by the hour through an app. A dealer in tools laughs: “Everyone wants to own a drill.” Sales of drills fall by a third. What did the dealer overlook?',
    'People want the hole and not the drill', 'Customers look for a benefit. Whoever gives it more cheaply can push a product aside.',
    ['Drills have become too heavy for most people', 'Guessed at the product.', 'Nothing in the scene speaks of weight.'],
    ['Apps are forbidden for the hire of tools', 'Invented a rule.', 'The newcomers are at work.'],
    ['A lower price always wins against hire', 'Drew a rule from nowhere.', 'The dealer did not even consider hire.']),
  scene('A maker of lifts can (1) sell a lift for ₹ 30 lakh or (2) keep it as its own and charge for each day on which it runs. Sensors report every fault. What does the second model change most?',
    'The maker now gains if the lift never stops', 'With a sale, repairs bring money. With pay by running days, a standstill costs the maker.',
    ['The maker now gains with every repair', 'Described the old model.', 'In the new one, repairs are a cost to the maker.'],
    ['The customer now has to pay more at the start', 'Turned it round.', 'The large sum at the start falls away.'],
    ['Nothing, as the lift itself stays the same', 'Looked at the device only.', 'Who bears the risk and who earns by what is new.']),
  scene('An old taxi firm sees that riders like the new app firms for three things: price known beforehand, map, payment by phone. Which reaction makes the best use of its strength, 900 trained drivers?',
    'Offer the three things with its own drivers', 'It takes over what customers have come to expect and joins it with what newcomers lack.',
    ['Ask the city to forbid all of the apps', 'Relied on protection.', 'The wishes of riders would remain.'],
    ['Lower the pay of the drivers by a third', 'Harmed its own strength.', 'The good drivers would leave.'],
    ['Paint the taxis in a new bright colour', 'Changed the look.', 'Riders like the ease and not the paint.']),
  scene('A cooperative wants to sell yarn from old fishing nets. Yarn from new material is cheaper today, but large buyers will soon have to prove how much old material they use. How should the idea be judged?',
    'A chance, as a new need is arising', 'The proof becomes valuable for buyers, and whoever is early gains experience.',
    ['A mistake, as today’s price is all that counts', 'Looked at today only.', 'The demand is about to change.'],
    ['A mistake, as old nets belong in the sea', 'Overlooked the harm.', 'Nets in the sea are just the problem that is solved.'],
    ['A chance, as old material is always cheaper', 'Gave a wrong reason.', 'The scene says the opposite.']),
  scene('Two brothers have ₹ 5 lakh and an idea for a new cooker. Brother A wants to build 1,000 at once. Brother B wants to build 10, lend them to ten families and improve them. Why is B’s way wiser?',
    'Mistakes show up while they are cheap', 'A small trial teaches the same as a large one and costs a hundredth.',
    ['Ten cookers will bring in more than 1,000', 'Reckoned wrongly.', 'The trial is there to learn and not to earn.'],
    ['Families never tell the truth to a seller', 'Gave a reason against B.', 'If that were so, the trial would be useless.'],
    ['A new cooker needs no money at all', 'Overlooked the cost.', 'Even ten cookers cost something.']),
  scene('A newspaper sees readers go to free news on the internet. It has 40 reporters who know each village. Which new model rests best on this strength?',
    'Paid local news that nobody else can offer', 'What is unique can bring in money even where general news is free.',
    ['Free world news, just as everybody has it', 'Chose what all others have.', 'Its strength lies in the villages.'],
    ['A thicker paper with twice as many pages', 'Offered more of the old.', 'The readers are leaving paper itself.'],
    ['A dismissal of all the 40 local reporters', 'Gave up the strength.', 'Then nothing would set it apart.']),
  scene('A bank rejects an idea for loans by phone: “It would take business away from our branches.” Two years later a newcomer has the business. What is the lesson?',
    'Better to compete with oneself than be overtaken', 'If the old business is going to be lost anyway, it is better lost to a new one of the same firm.',
    ['Branches must always be protected from new ideas', 'Repeated the mistake.', 'Just this protection cost the bank its business.'],
    ['Newcomers succeed only because they break the law', 'Looked for an excuse.', 'Nothing of the kind is said.'],
    ['Ideas should be turned down within a day and not later', 'Looked at the speed of the no.', 'The no itself was the mistake.']),
  scene('A start-up offers “a platform for everything”: rooms, tools, lessons and lorries. After a year, no field has more than 20 offers. What went wrong?',
    'Both sides were too thin in every field', 'A platform is useful only if there are enough offers and seekers. It is better to begin in one field and one town.',
    ['It should have offered ten more fields as well', 'Added to the cause.', 'The few users would be scattered still more.'],
    ['It should have bought rooms and lorries itself', 'Changed the model.', 'A platform lives on the offers of others.'],
    ['It should have asked no fee from anyone ever', 'Looked at the price.', 'Even without a fee, 20 offers draw nobody.']),
  scene('Farm pumps report to their maker when a part is worn. The maker takes back the old parts and builds them into new pumps. What is the gain of this model beyond the sale of pumps?',
    'Material and customers both come back', 'Parts return as raw material, and the contact with the buyer never ends.',
    ['Pumps break down more often than before', 'Took the report for the fault.', 'Worn parts are replaced before they break.'],
    ['Farmers have to look for old parts themselves', 'Overlooked the report.', 'The pump reports, and the maker collects.'],
    ['The maker need not build pumps any more', 'Went too far.', 'New pumps are still built, partly from old parts.']),
];
const model = sceneTemplate({ id: 'S16.choose-the-business-model', conceptId: 'c1', difficulty: 'complex', scenes: MODEL, hints: ['What does the customer really want, and what can this firm do better than others?'] });

// ---------------------------------------------------------------- c2: big data

type V = 'volume' | 'variety' | 'velocity' | 'variability';
const vs = classifyTemplate<V>({
  id: 'S16.which-feature-of-big-data',
  conceptId: 'c2',
  difficulty: 'easy',
  cats: {
    volume: { label: 'Volume', means: 'Volume is about the sheer amount of data.' },
    variety: { label: 'Variety', means: 'Variety is about the many kinds and sources of data.' },
    velocity: { label: 'Velocity', means: 'Velocity is about the speed at which data arise and must be processed.' },
    variability: { label: 'Variability', means: 'Variability is about data that are inconsistent and change their pattern or meaning.' },
  },
  ask: 'Which feature of big data is shown here above all?',
  hints: ['How much, how many kinds, how quick, or how uneven?'],
  items: [
    item('The tills of a chain have stored 40 crore receipts, more than any ordinary table can hold.', 'volume', 'velocity', 'The amount is the difficulty.'),
    item('The telescope leaves behind so much data that whole halls of discs are needed.', 'volume', 'variety', 'It is about sheer size.'),
    item('A power company keeps a reading for each quarter of an hour, for 90 lakh homes and ten years.', 'volume', 'velocity', 'The number of readings is enormous.'),
    item('Nobody can open the file. It is a million times as large as the ones the office works with.', 'volume', 'variability', 'The size exceeds the usual tools.'),
    item('The insurer gets photographs, letters, voice messages and tables for one and the same claim.', 'variety', 'volume', 'Many kinds of data come together.'),
    item('Besides numbers, the clinic wants to use X-ray pictures, notes by hand and heart sounds.', 'variety', 'variability', 'The forms of the data differ.'),
    item('A town joins data from cameras, sensors, mails and maps.', 'variety', 'volume', 'The sources and kinds are many.'),
    item('Film, text and tables have to be studied together, and each needs another tool.', 'variety', 'velocity', 'It is about different kinds of data.'),
    item('A card payment has to be checked for fraud before the buyer has put the card away.', 'velocity', 'volume', 'The data must be processed at once.'),
    item('The jet engine sends new readings every second, and a warning must come within the same second.', 'velocity', 'volume', 'Speed of arrival and of answer is what counts.'),
    item('Prices at the exchange change in the blink of an eye, and the program has to keep pace.', 'velocity', 'variability', 'The stream is quick and never stops.'),
    item('News spreads within minutes. A report on last week’s mood is of no use.', 'velocity', 'variety', 'Data have to be used while they are fresh.'),
    item('The word “sick” means praise in one message and illness in the next.', 'variability', 'variety', 'The meaning of the same data changes.'),
    item('A sensor sends its value ten times a second by day and not at all on some nights, without a rule.', 'variability', 'velocity', 'The flow is uneven and hard to handle.'),
    item('The same customer appears with three birthdays in three lists.', 'variability', 'variety', 'The data contradict one another.'),
    item('On festival days, the pattern of the calls is so different that the usual rules fail.', 'variability', 'velocity', 'The pattern does not stay the same.'),
  ],
});

type Form = 'fixed' | 'free';
const forms = pickTemplate<Form>({
  id: 'S16.pick-structured-or-not',
  conceptId: 'c2',
  difficulty: 'easy',
  cats: {
    fixed: { label: 'Structured data', means: 'They have a fixed form known in advance.', chosen: 'Took data with a fixed form for data without one.' },
    free: { label: 'Unstructured data', means: 'They have no fixed form.', chosen: 'Took data without a fixed form for data with one.' },
  },
  asks: { fixed: 'Which of these is an example of **structured** data?', free: 'Which of these is an example of **unstructured** data?' },
  hints: ['Would it fit straight into the columns of a table?'],
  items: [
    item('A table of roll numbers and marks', 'fixed', 'free', 'Each value has its column.'),
    item('A list of account numbers with balances', 'fixed', 'free', 'The form is the same for each account.'),
    item('Hourly temperatures with date and place', 'fixed', 'free', 'Every reading has the same three fields.'),
    item('A price list with article number and rate', 'fixed', 'free', 'It fits into columns.'),
    item('A register of birthdays by employee number', 'fixed', 'free', 'Number and date have a fixed form.'),
    item('A stock table with part number and quantity', 'fixed', 'free', 'Each line is built in the same way.'),
    item('Train times by station and platform number', 'fixed', 'free', 'All entries follow one scheme.'),
    item('Recorded calls with customers', 'free', 'fixed', 'Speech has no columns.'),
    item('Holiday photographs sent in by guests', 'free', 'fixed', 'Pictures do not fit into the fields of a table.'),
    item('Films from the camera at the gate', 'free', 'fixed', 'Moving pictures have no fixed fields.'),
    item('Letters of complaint in the writers’ own words', 'free', 'fixed', 'Free text follows no scheme.'),
    item('Notes that a doctor scribbled in the margin', 'free', 'fixed', 'They have neither a fixed place nor a fixed form.'),
    item('Voice messages from drivers on the road', 'free', 'fixed', 'Sound is not a table.'),
    item('Drawings that children sent to a contest', 'free', 'fixed', 'Each one is different, and none has fields.'),
  ],
});

// ---------------------------------------------------------------- c3: cloud computing

type Cloud = 'infra' | 'plat' | 'soft' | 'own';
const cloud = classifyTemplate<Cloud>({
  id: 'S16.which-cloud-service',
  conceptId: 'c3',
  difficulty: 'medium',
  cats: {
    infra: { label: 'Infrastructure as a service (IaaS)', means: 'With IaaS, one hires computing power and storage and installs one’s own programs there.' },
    plat: { label: 'Platform as a service (PaaS)', means: 'With PaaS, developers hire a ready workshop of tools in which they build and run their own programs.' },
    soft: { label: 'Software as a service (SaaS)', means: 'With SaaS, one uses a finished program over the internet.' },
    own: { label: 'No cloud service', means: 'It is no cloud service if the firm runs its own machines and programs on its own premises.' },
  },
  ask: 'Which kind of service is used here?',
  hints: ['Bare machines, a workshop for developers, a finished program, or nothing hired at all?'],
  items: [
    item('A studio hires 200 virtual computers for a night, installs its own drawing program on them and gives them back in the morning.', 'infra', 'soft', 'Bare computing power is hired.'),
    item('A bank rents storage space on far-away servers and decides itself what runs there.', 'infra', 'plat', 'It hires the machine and not a program.'),
    item('An online shop adds more virtual servers in the festive week. Its own team looks after the system on them.', 'infra', 'plat', 'The firm hires capacity and manages the rest.'),
    item('A laboratory hires virtual machines by the hour and sets up everything on them itself.', 'infra', 'soft', 'Only the infrastructure comes from the provider.'),
    item('Three programmers write a new app with tools that stand ready on the internet. The provider takes care of servers and system.', 'plat', 'infra', 'They hire a ready workshop for building programs.'),
    item('A start-up loads up its program code. Everything below it, from the database to the server, is run by the provider.', 'plat', 'infra', 'The firm only brings its own code.'),
    item('Developers in two towns build a booking app together in a hired environment for programmers.', 'plat', 'soft', 'What is hired are tools for development.'),
    item('A school for programmers hires an online workshop in which pupils write and test programs.', 'plat', 'soft', 'It is an environment for making programs.'),
    item('A tailor writes bills with an accounting program that runs in the browser. There is nothing to install.', 'soft', 'plat', 'A finished program is used over the internet.'),
    item('All teachers of a college use the same mail program on any device, for a monthly fee.', 'soft', 'infra', 'It is a finished application.'),
    item('A clinic keeps its calendar in a web program. New versions come by themselves.', 'soft', 'plat', 'The provider delivers the ready program.'),
    item('Sellers enter customers into a hired sales program on the phone and never see a server.', 'soft', 'infra', 'They use an application and not a machine.'),
    item('A mill keeps its server in the cellar, and its own staff write and look after the programs.', 'own', 'infra', 'Nothing is delivered over the internet by a provider.'),
    item('An accountant installs a bought program from a disc on the office computer. There is no connection to the internet.', 'own', 'soft', 'The program runs on the office’s own machine.'),
    item('A press works on its own computers with programs that it bought once and runs in its own building.', 'own', 'soft', 'Neither machine nor program is hired.'),
    item('A works steers its kiln by a computer beside it that belongs to the works and is linked with nothing.', 'own', 'infra', 'The machine is its own and has no network.'),
  ],
});

export const CLOUD: Fact[] = [
  fact('Cloud computing delivers computing power and programs over the internet.', 'Cloud computing means that a firm keeps its servers on the roof.', 'The machines stand with a provider, and the user hires what is needed.'),
  fact('With the cloud, a firm need not buy large machines at the start.', 'With the cloud, a firm has to buy larger machines at the start.', 'Large spending on equipment turns into a running fee.'),
  fact('In the cloud, capacity can grow and shrink with demand.', 'In the cloud, capacity is fixed for years.', 'More can be hired for a festive week and given back afterwards.'),
  fact('Cloud bills can be hard to foresee.', 'Cloud bills are always the same each month.', 'Whoever pays by use pays more when use goes up.'),
  fact('A public cloud is open to any customer.', 'A public cloud may be used only by the state.', 'The provider sells its services to everyone on the internet.'),
  fact('A private cloud serves a limited group with fixed rights of access.', 'A private cloud is open to everyone on the internet.', 'It can serve a single firm, which keeps a closer hold on its data.'),
  fact('Changing from one cloud provider to another can be costly.', 'Changing from one cloud provider to another takes a mouse click and costs nothing.', 'Data have to be moved, and systems may not fit. This is called lock-in.'),
  fact('Data in the cloud can survive a fire in the office.', 'Data in the cloud are lost when the office burns down.', 'They lie elsewhere, so work can go on from another place.'),
  fact('A firm remains responsible for how its data are protected in the cloud.', 'A firm has no duty of care for its data once they are in the cloud.', 'It must choose the provider with care and settle who may see what.'),
  fact('Without an internet connection, most cloud services cannot be reached.', 'Cloud services work best without an internet connection.', 'A plan for outages is therefore needed.'),
  fact('With software as a service, the provider sees to new versions.', 'With software as a service, each user has to write the new versions.', 'The user simply opens the program in the browser.'),
  fact('Structured data have a form that is known in advance.', 'Structured data are pictures and recorded speech.', 'Tables with fixed columns are the typical case.'),
  fact('Semi-structured data carry marks but fit into no fixed table.', 'Semi-structured data are data of which half has been lost.', 'A file with tags around each entry is an example.'),
];
const cloudFacts = factTemplate({ id: 'S16.true-of-cloud-and-data', conceptId: 'c3', difficulty: 'medium', about: 'cloud computing and data', facts: CLOUD, hints: ['Whose machines are they, who pays when, and what if the line breaks?'] });
const cloudStatements = statementsTemplate({ id: 'S16.statements-on-cloud-and-data', conceptId: 'c3', difficulty: 'complex', about: 'cloud computing and data', facts: CLOUD, hints: ['Whose machines are they, who pays when, and what if the line breaks?'] });

const USERS = ['An online shop', 'A school portal', 'A ticket seller', 'A tax adviser', 'A travel portal', 'A sports channel'] as const;
const hire = figureTemplate({
  id: 'S16.hire-by-need-or-own-the-peak',
  conceptId: 'c3',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const normal = rng.int(3, 8);
    const peak = normal * rng.pick([3, 4, 5]);
    const months = rng.int(1, 4);
    const own = rng.step(60, 120, 10) * 1000;
    const hireRate = rng.step(8, 14, 1) * 1000;
    const cloudCost = (normal * (12 - months) + peak * months) * hireRate;
    const ownCost = peak * own;
    const answer = ownCost - cloudCost;
    if (answer < 100_000) return null;
    return {
      text: `${rng.pick(USERS)} needs ${normal} servers in ordinary months and ${peak} in ${months === 1 ? 'one month' : `${months} months`} of the year. It can own enough servers for the peak or hire what it needs each month from a cloud provider. How much does it save in a year by hiring?`,
      tables: [table(['Item', 'Figure'], [['Own server: cost for a year', rupees(own)], ['Hired server: fee for a month', rupees(hireRate)]])],
      conventions: ['Own servers cost the same whether they are used or not.', 'Hired servers are paid for only in the months in which they are needed.'],
      hints: ['How many servers must it own?', 'Count the hired servers month by month.'],
      working: [
        { title: 'Own servers', text: `${peak} × ${rupees(own)} = ${rupees(ownCost)}` },
        { title: 'Server months to hire', text: `${normal} × ${12 - months} + ${peak} × ${months} = ${normal * (12 - months) + peak * months}` },
        { title: 'Hired servers', text: `${normal * (12 - months) + peak * months} × ${rupees(hireRate)} = ${rupees(cloudCost)}` },
        { title: 'Saving', text: `${rupees(ownCost)} − ${rupees(cloudCost)} = ${rupees(answer)}` },
      ],
      explanation: `Own servers must be enough for the peak and stand idle for the rest of the year. If ${peak} servers were needed all year, hiring would cost ${rupees(peak * 12 * hireRate)}.`,
      answer,
      errors: [
        err(ownCost - normal * 12 * hireRate, 'Forgot the additional servers in the peak months.', `In the peak, ${peak} servers have to be hired.`, true),
        err(cloudCost, 'Gave the cost of hiring.', 'The question asks for the saving against own servers.'),
        err(ownCost, 'Gave the cost of own servers.', 'The cost of hiring has to be taken off.'),
        err(Math.abs(ownCost - (normal * 12 + peak * months) * hireRate), 'Counted the ordinary servers twice in the peak months.', `In the peak months, ${peak} servers are needed in all.`),
        err(answer + (peak - normal) * hireRate, 'Counted one peak month too few.', 'Go through all twelve months.'),
        err(answer - (peak - normal) * hireRate, 'Counted one peak month too many.', 'Go through all twelve months.'),
      ].filter((e) => e.value > 0 || e.key),
    };
  },
  check: (q) => {
    const t = q.prompt.text;
    const normal = Number(/needs (\d+) servers/.exec(t)?.[1]);
    const peak = Number(/and (\d+) in/.exec(t)?.[1]);
    const months = Number(/in (\d+) months of/.exec(t)?.[1] ?? 1);
    const need = Array.from({ length: 12 }, (_, i) => (i < months ? peak : normal));
    return peak * val(q, 'Own server: cost for a year') - sum(need) * val(q, 'Hired server: fee for a month');
  },
});

export const ideaTemplates: Template[] = atTwoMarks([kinds, innovation, vs, forms, cloud, cloudFacts, hire, model, cloudStatements]);
