/** S06.d2: the four characteristics of the environment shown in a case, then rivals and buyers, or three economic forces. */
import { sceneUnit, type Part } from './S01.kit';

interface Firm {
  name: string;
  opening: string;
  complex: string;
  dynamic: string;
  multi: string;
  far: string;
  /** Close rivals, groups of buyers, and where to excel. */
  group: string;
  segments: string;
  factor: string;
  /** Effects of growth, interest and the exchange rate on this firm. */
  growth: string;
  interest: string;
  rupee: string;
}

const FIRMS: Firm[] = [
  {
    name: 'Nilima Tiles', opening: 'Nilima Tiles makes floor tiles in Morbi. In two years it has seen dear gas, a boom in flats, cheap tiles from abroad and a fashion for wooden floors, each pushing the others. Last year’s forecast is already useless. The boom pleases Nilima, while makers of tents for building workers say it will soon end their trade. A sister firm that lived on a single builder had to close when the builder failed.',
    complex: 'dear gas, the boom, imports and fashion work together, so that no single one of them explains the sales', dynamic: 'the forecast of last year is already useless', multi: 'the boom in flats is good news for Nilima and bad news for the makers of tents', far: 'the sister firm lost its whole existence when one builder outside it failed',
    group: 'makers of tiles at the same price level that sell in the same states, but not the workshop that paints tiles by hand for palaces', segments: 'builders want many tiles by a fixed day, while families want a pattern of their own', factor: 'for builders it is delivery on the day, so more vans will help more than new patterns',
    growth: 'more flats are built, all makers of tiles can sell more, and price wars are rarer', interest: 'families with dearer home loans put off a new flat, and with it the tiles', rupee: 'tiles from abroad become dearer, which helps Nilima at home, while gas bought in dollars costs more',
  },
  {
    name: 'Tista Tea Rooms', opening: 'Tista Tea Rooms runs thirty cafés. Rents, milk prices, health fashions and home working all act on its sales, and on one another. The menu that was modern in spring looks old in autumn. That offices stay empty on Fridays is called a disaster by the café in the business quarter and a gift by the one beside the housing estate. Two cafés had to close for good when a new road led all walkers past them on another street.',
    complex: 'rents, milk prices, fashions and home working act on the sales and on one another', dynamic: 'a menu that was modern in spring looks old in autumn', multi: 'empty offices on Fridays are a disaster for one café and a gift for another', far: 'a new road, which the firm did not decide, ended the life of two cafés',
    group: 'chains with similar prices and seats in the same cities, but not the tea seller at the corner', segments: 'students stay for hours over one cup, while office workers want their tea in two minutes', factor: 'for office workers it is speed at the counter, so a second till matters more than soft chairs',
    growth: 'people with rising incomes go out more often, and every chain can gain guests without taking them from others', interest: 'loans for new cafés cost more, so the chain will open fewer of them', rupee: 'coffee machines from abroad cost more, while tourists from abroad find a cup cheaper',
  },
  {
    name: 'Betwa Bearings', opening: 'Betwa Bearings supplies steel bearings to makers of motors. Steel duties, a shortage of chips at its customers, new electric motors and a strike at the port came together in one year, and nobody can say which of them cut the orders. Its list of important customers has changed three times since 2023. Electric motors need fewer bearings: the engineer calls them the end, the sales head sees a chance for finer bearings at a better price. A neighbour that lived on parts for diesel pumps has shut its gates.',
    complex: 'duties, missing chips, new motors and a strike came together, and their effects cannot be separated', dynamic: 'the list of important customers has changed three times since 2023', multi: 'the engineer and the sales head see the end and a chance in the same electric motor', far: 'the neighbour did not survive the decline of diesel pumps',
    group: 'firms that make bearings of the same precision for large works, but not the shops that cast cheap wheels for carts', segments: 'car works ask for no fault in a million pieces, while makers of fans ask for the lowest price', factor: 'for car works it is precision, so money should go into measuring machines before advertising',
    growth: 'makers of motors get more orders, and all their suppliers can grow side by side', interest: 'households buy fewer cars and washing machines on credit, so fewer bearings are ordered', rupee: 'bearings from abroad become dearer, and Betwa can win back customers at home',
  },
  {
    name: 'Sharavati Prints', opening: 'Sharavati Prints makes school books. New lesson plans, the price of paper, tablets in class and fewer births all bear on its orders, and one often sets off another. Each year the state changes the list of approved books. A plan to give tablets to all pupils frightens the head of printing and delights the young editor, who would like to sell lessons for the screen. A rival that printed only telephone books no longer exists.',
    complex: 'lesson plans, paper, tablets and births all bear on the orders, and one sets off another', dynamic: 'the list of approved books changes each year', multi: 'the same plan for tablets frightens the head of printing and delights the editor', far: 'the rival with telephone books was wiped out by a change that it could not stop',
    group: 'printers of school books at similar prices for the same states, but not the maker of picture books for collectors', segments: 'state schools buy the cheapest approved book, while private schools pay for extra exercises', factor: 'for state schools it is a place on the approved list, so the firm must know the lesson plan better than others',
    growth: 'the state and families spend more on schools, and all printers get more work', interest: 'a new press bought with a loan costs more each year, so the firm may keep the old one', rupee: 'paper from abroad becomes dearer, and so does each book',
  },
  {
    name: 'Aravind Agro', opening: 'Aravind Agro sells drip pipes to farmers. Rain, crop prices, the cost of plastic and the wages of farm hands act together on its sales. What farmers asked for two seasons ago now fills a corner of the store. A dry year is a misfortune for its customers with rice and a good year for the firm itself. In the next district a seller of canal pumps gave up when the canal was closed.',
    complex: 'rain, crop prices, plastic and wages act together on the sales', dynamic: 'goods that farmers asked for two seasons ago now lie in the store', multi: 'a dry year is a misfortune for rice farmers and a good year for the seller of drip pipes', far: 'the seller of canal pumps had to give up when the canal was closed',
    group: 'sellers of drip pipes of similar quality in the same districts, but not the maker of golden garden fountains', segments: 'large farms want a system planned for them, while small farmers want a kit that they can lay themselves', factor: 'for small farmers it is easy laying, so a clear picture guide is worth more than another colour of pipe',
    growth: 'farmers with better incomes invest more, and all sellers of pipes can grow', interest: 'fewer farmers take a loan for a drip system, as each instalment is higher', rupee: 'plastic that is priced in dollars costs more, and the pipes get dearer',
  },
];

const marks = (f: Firm): Part => ({
  ask: `(a) Explain four characteristics of the business environment and show each of them in the case of ${f.name}. (4 marks)`,
  title: '(a) Four characteristics of the environment',
  points: [
    `**Complex.** Many influences from different sources act at the same time and on one another, so the environment is best studied in parts. In the case, ${f.complex}.`,
    `**Dynamic.** The environment keeps changing its shape, so every study of it grows old and must be repeated. In the case, ${f.dynamic}.`,
    `**Multi-faceted.** The same change can be an opportunity to one observer and a threat to another. In the case, ${f.multi}.`,
    `**Far-reaching impact.** Growth, profit and even survival depend on what happens outside the firm. In the case, ${f.far}.`,
  ],
  guide: ['Complex, explained and shown in the case', 'Dynamic, explained and shown in the case', 'Multi-faceted, explained and shown in the case', 'Far-reaching impact, explained and shown in the case'],
});

const near = (f: Firm): Part => ({
  ask: `(b) Explain strategic group, market segment and critical success factor, with an example of each for ${f.name}. (3 marks)`,
  title: '(b) Close rivals, groups of buyers, and where to excel',
  points: [
    `**Strategic group.** It joins firms of one industry with a similar approach, for example in price, range and reach. Rivalry is most direct there. For ${f.name} it means ${f.group}.`,
    `**Market segment.** It is a group of buyers with similar needs, and each segment may call for its own offer. Here ${f.segments}.`,
    `**Critical success factor.** It is something that a group of buyers prizes and in which a firm must therefore excel to beat its rivals. Here, ${f.factor}.`,
  ],
  guide: ['Strategic group: similar approach, with an example', 'Market segment: similar needs of buyers, with an example', 'Critical success factor: prized by buyers, firm must excel, with an example'],
});

const forces = (f: Firm): Part => ({
  ask: `(b) Explain how growth of the economy, higher interest rates and a weaker rupee can each affect ${f.name}. (3 marks)`,
  title: '(b) Three economic forces and the firm',
  points: [
    `**Growth of the economy.** Growth raises spending and usually eases rivalry, since a firm can sell more without taking buyers from others. Here ${f.growth}.`,
    `**Higher interest rates.** They make purchases on credit dearer and raise the firm’s own cost of capital. Here ${f.interest}.`,
    `**A weaker rupee.** It makes goods from abroad dearer in rupees and Indian goods cheaper for buyers abroad. Here ${f.rupee}.`,
  ],
  guide: ['Growth: more spending, less rivalry, applied to the firm', 'Interest: credit of buyers or cost of capital, applied to the firm', 'Weaker rupee: dearer imports, cheaper exports, applied to the firm'],
});

export const surroundingsUnit = sceneUnit<Firm>('S06', 2, {
  title: 'Characteristics of the business environment',
  asks: 'Four characteristics found in a case, then close rivals and buyers, or three economic forces',
  scenes: FIRMS,
  opening: (f) => f.opening,
  first: marks,
  seconds: [near, forces],
  own: (f) => [f.complex, f.dynamic, f.multi, f.far],
  watch: [
    'Complex and dynamic are not the same: complex means **many** influences at once, dynamic means that they **keep changing**.',
    'Define the term in one sentence and then point to the words of the case that show it.',
    'Groups sort rivals, segments sort buyers. Mixing them up costs both marks.',
  ],
});
