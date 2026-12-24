/** S10.d1: the steps of strategic planning in a firm, then objections to the formal model, scenario planning, or ways to find alternatives. */
import { sceneUnit, type Part } from './S01.kit';

interface Firm {
  name: string;
  opening: string;
  outer: string;
  inner: string;
  choice: string;
  action: string;
  /** For the second part. */
  event: string;
  below: string;
  luck: string;
  bright: string;
  dark: string;
  sign: string;
  /** Who should sit in a joint team. */
  own: string;
}

const FIRMS: Firm[] = [
  {
    name: 'Mandira Cycles', opening: 'Mandira Cycles builds bicycles in Ludhiana. It has settled its mission, “a sound cycle for every worker”, and the goal of doubling its sales in eight years. City councils begin to build cycle lanes, and cheap cycles arrive from abroad. The firm has a loyal net of dealers, but its paint shop is out of date.',
    outer: 'cycle lanes are an opportunity and cheap imports a threat', inner: 'the loyal dealers are a strength and the old paint shop is a weakness', choice: 'sell a sturdy city cycle through the dealers, or fight the imports with a lower price', action: 'renew the paint shop, train the dealers and start the sale in the first cities',
    event: 'a sudden tax on steel could void its figures overnight', below: 'a dealer may find out first that nurses want cycles with a lamp and a basket', luck: 'a paint mixed wrongly may turn out to glow in the dark, and buyers may love it',
    bright: 'every large city has cycle lanes', dark: 'electric scooters become so cheap that workers give up cycling', sign: 'the kilometres of new lanes and the price of the cheapest electric scooter',
    own: 'an engineer, a dealer and the head of the paint shop',
  },
  {
    name: 'Kamala Weavers', opening: 'Kamala Weavers makes hand-woven saris in Chanderi. Its mission is “to keep the craft alive and feed its weavers”, and its goal is to give work to 500 families. Young women in the cities look for handmade cloth, while machine-made copies are sold as genuine. The weavers’ skill is famous, but nobody in the firm knows how to sell on the internet.',
    outer: 'the wish for handmade cloth is an opportunity and the copies are a threat', inner: 'the famous skill is a strength and the lack of internet sales a weakness', choice: 'sell directly to city buyers with a proof of origin, or supply a large chain', action: 'set up a page, sew a label of origin into each sari and train two people to answer buyers',
    event: 'a flood in the silk region could cut off its yarn for a season', below: 'a weaver may try a lighter sari that office workers like', luck: 'a wrong thread may give a shimmer for which buyers begin to ask',
    bright: 'city buyers pay well for proven handwork', dark: 'copies become so good that nobody sees the difference', sign: 'the price that buyers pay for labelled handwork and the number of copies found in shops',
    own: 'a master weaver, the bookkeeper and a young seller',
  },
  {
    name: 'Arogya Labs', opening: 'Arogya Labs tests blood in Nagpur. Its mission is “a sound result for everyone on the same day”, and its goal is to reach every town of the region by 2034. Insurance now pays for many tests, but a national chain is opening branches. Its results are more exact than those of others. Its drivers, however, often come too late.',
    outer: 'the payments of insurance are an opportunity and the national chain is a threat', inner: 'its exact results are a strength and its late drivers a weakness', choice: 'open small rooms for taking blood in the towns, or join hands with village doctors', action: 'rent rooms, plan the routes of the drivers anew and check each day how many results are late',
    event: 'new rules for laboratories could make its rooms unfit within weeks', below: 'a driver may suggest that samples travel on the early bus', luck: 'a test made by mistake may show something for which doctors gladly pay',
    bright: 'insurance pays for a yearly test for everybody', dark: 'patients test their blood at home with a small device', sign: 'the number of people with insurance and the sales of home devices',
    own: 'a doctor, a driver and the head of the front desk',
  },
  {
    name: 'Utsav Caterers', opening: 'Utsav Caterers cooks for weddings in Jaipur. Its mission is “a feast without worry”, and its goal is to be the first name in the state within six years. More and more families from abroad marry in Jaipur, while other families hold smaller weddings. The cooks are the best in the city, but orders are still noted on slips of paper that get lost.',
    outer: 'weddings of families from abroad are an opportunity and smaller weddings a threat', inner: 'the excellent cooks are a strength and the lost slips a weakness', choice: 'offer complete feasts to families from abroad, or small menus for home weddings', action: 'bring in a simple order system, train the cooks in new dishes and visit hotels that host such weddings',
    event: 'a sudden ban on large gatherings could empty its calendar', below: 'a cook may offer leftover sweets in gift boxes and so start a trade', luck: 'a burnt sugar sauce may become the dish that all guests ask for',
    bright: 'Jaipur becomes the first choice for weddings of families from abroad', dark: 'most weddings have fewer than fifty guests', sign: 'the bookings of large hotels and the average number of guests',
    own: 'a head cook, a planner and the person who takes the orders',
  },
  {
    name: 'Setu Bridges', opening: 'Setu Bridges builds small bridges in Assam. Its mission is “no village cut off by water”, and its goal is 300 bridges in ten years. The state has set aside money for village roads, but steel becomes dearer each year. The firm can put up a bridge in nine days, faster than any other. Yet it has only one crane.',
    outer: 'the money for village roads is an opportunity and dearer steel a threat', inner: 'its speed is a strength and the single crane a weakness', choice: 'bid for whole districts together with a partner, or build bridges of bamboo and steel', action: 'lease a second crane, sign the agreement with the partner and train three more teams',
    event: 'an early flood could wash away the year’s work and its plan', below: 'a foreman may find a way to put up the frame without a crane', luck: 'a beam cut too short may show that a lighter frame is strong enough',
    bright: 'the state doubles the money for village roads', dark: 'a change of government stops all such work', sign: 'the state budget and the number of bids that are invited each quarter',
    own: 'a foreman, an engineer and the person who buys the steel',
  },
];

const stages = (f: Firm): Part => ({
  ask: `(a) The mission and the major goal of ${f.name} are settled. Explain the four steps of strategic planning that follow, with the facts of the case. (4 marks)`,
  title: '(a) The four steps after mission and goals',
  points: [
    `**External analysis** looks for opportunities and threats in the industry, the country and the wider world. Here ${f.outer}.`,
    `**Internal analysis** reviews resources, skills and abilities in search of strengths and weaknesses. Here ${f.inner}.`,
    `**Choice of strategies** compares several courses of action and picks what fits the mission and joins inside with outside. The firm could ${f.choice}.`,
    `**Implementation** puts the choice into action, with people, structure and controls that suit it. The firm would, for example, ${f.action}. The results are then fed back into the next round.`,
  ],
  guide: ['External analysis, with opportunity and threat from the case', 'Internal analysis, with strength and weakness from the case', 'Choice among several strategies that fit the mission, with an example', 'Implementation with an example, and feedback into the next round'],
});

const critics = (f: Firm): Part => ({
  ask: `(b) “With such a plan ${f.name} has its future in hand.” Give three objections that critics of formal planning would raise. (3 marks)`,
  title: '(b) Three objections to the formal model',
  points: [
    `**The world cannot be foretold.** Even a careful plan rests on assumptions that may fail. For example, ${f.event}.`,
    `**Ideas also come from below.** Those who meet buyers and machines every day often see chances before the top does. For example, ${f.below}.`,
    `**Luck plays a part.** Many a success was found while people were looking for something else. For example, ${f.luck}. A firm should notice such finds and use them.`,
  ],
  guide: ['Unpredictable world, with an example', 'Role of people below the top, with an example', 'Lucky finds (serendipity), with an example'],
});

const scenarios = (f: Firm): Part => ({
  ask: `(b) Show in three steps how ${f.name} could plan with scenarios. (3 marks)`,
  title: '(b) Planning with scenarios',
  points: [
    `**Write “what if” futures.** Some should be bright and some dark. A bright one: ${f.bright}. A dark one: ${f.dark}. Nobody claims to know which will come.`,
    '**Work out a strategy for each.** Teams of managers ask what the firm would do in that future. A strategy that does fairly well in all of them is worth more than one that needs a single future.',
    `**Choose signposts.** These are signs that show early which future is on its way. Here the firm could watch ${f.sign}.`,
  ],
  guide: ['Optimistic and pessimistic “what if” scenarios, with examples', 'A strategy for each scenario, and a look for what works in all', 'Signposts that show which scenario is coming, with an example'],
});

const ways = (f: Firm): Part => ({
  ask: `(b) By which means could ${f.name} find more alternatives before it chooses? Explain three. (3 marks)`,
  title: '(b) Three ways to find alternatives',
  points: [
    '**Brainstorming.** Managers first collect ideas without judging them. Only afterwards is each idea looked at closely, and the promising ones are studied further.',
    '**A special meeting away from work.** The top people leave the office for some days, so that daily business does not disturb them. Each brings a picture of the future and a course of action.',
    `**A joint team with a consultant.** The consultant brings fresh and unbiased ideas, and the firm’s own people know what can be done. Here ${f.own} could take part.`,
  ],
  guide: ['Brainstorming: collect first, judge later', 'Special meeting: away from interruptions', 'Consultant together with own people: fresh and workable ideas'],
});

export const stepsUnit = sceneUnit<Firm>('S10', 1, {
  title: 'The steps of strategic planning in a firm',
  asks: 'Four steps shown with a case, then objections to formal planning, scenario planning, or ways to find alternatives',
  scenes: FIRMS,
  opening: (f) => f.opening,
  first: stages,
  seconds: [critics, scenarios, ways],
  own: (f) => [f.outer, f.inner, f.choice, f.action],
  watch: [
    'Keep outside and inside apart: opportunities and threats belong to the external, strengths and weaknesses to the internal analysis.',
    'To choose means to compare. Name more than one course of action.',
    'Do not end with the implementation. Say that the results are fed back.',
  ],
});
