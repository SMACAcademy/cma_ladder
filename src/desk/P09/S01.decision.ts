/** S01.d1: a strategic decision of a firm: four of its marks, then the levels of strategy, the parts of a good one, or the words for being ahead and behind. */
import { sceneUnit, type Part } from './S01.kit';

interface Firm {
  name: string;
  opening: string;
  /** How each mark shows in this firm. */
  long: string;
  scope: string;
  advantage: string;
  change: string;
  /** The three levels. */
  corp: string;
  bus: string;
  func: string;
  /** The three parts of a good strategy. */
  diag: string;
  policy: string;
  action: string;
}

const FIRMS: Firm[] = [
  {
    name: 'Kumaon Woollens', opening: 'Kumaon Woollens makes cheap blankets. Mills with larger machines now sell below its cost. The board decides to give up cheap blankets within three years and to weave fine shawls for buyers abroad.',
    long: 'the change takes three years, and nobody can be sure what buyers abroad will want by then', scope: 'cheap blankets go, and fine shawls and foreign markets come in', advantage: 'it leaves a field in which larger mills are cheaper, and turns to one in which skill counts', change: 'new looms, trained weavers and an export office are needed, and old machines must go',
    corp: 'whether the owners stay in woollen goods at all or put money into another trade as well', bus: 'to win buyers of shawls by fine work and not by price', func: 'the staff department trains sixty weavers in fine patterns',
    diag: 'larger mills make plain blankets more cheaply than Kumaon ever can', policy: 'compete by skill and not by price', action: 'buy small looms, train the weavers, open an export office, and close the blanket line step by step',
  },
  {
    name: 'Deccan Tiffins', opening: 'Deccan Tiffins delivers cooked lunches to offices. More and more people work from home, and orders fall each month. The board decides to leave the offices and to supply hospitals with meals for patients.',
    long: 'contracts with hospitals run for years, and the firm cannot simply go back afterwards', scope: 'offices are given up, and hospitals become the new field', advantage: 'its kitchens can cook for many diets, which rivals in the office trade never learnt', change: 'dieticians, new kitchens and strict rules of hygiene must be paid for',
    corp: 'whether the group should also go into cleaning services for hospitals', bus: 'to win hospitals by meals made for each illness', func: 'the purchase department signs contracts for fresh goods with daily checks',
    diag: 'office workers now eat at home, so the old demand will not come back', policy: 'serve those who cannot cook for themselves and need special meals', action: 'hire dieticians, rebuild two kitchens, and sign the first four hospitals by March',
  },
  {
    name: 'Nandi Cycles', opening: 'Nandi Cycles sells bicycles through 900 small shops. Two online sellers offer similar bicycles for less. The board decides to sell no more through shops and to run its own repair and hire stations in ten cities.',
    long: 'stations are built for ten or more years, and their success is uncertain', scope: 'the firm moves from selling bicycles to hiring and mending them, in ten cities only', advantage: 'online sellers cannot mend a flat tyre at the next corner', change: 'money must be found for the stations, and shops of long standing are lost as partners',
    corp: 'whether the owners should keep the bicycle works or buy from other makers', bus: 'to be the nearest and quickest station for people who ride to work', func: 'the technical department sets up a stock of parts in each city',
    diag: 'online sellers undercut a bicycle that looks like any other', policy: 'win by being close to the rider and not by a cheaper bicycle', action: 'open three stations a year, train mechanics, and give notice to the shops in good time',
  },
  {
    name: 'Malwa Seeds', opening: 'Malwa Seeds has sold wheat seed for forty years. Rain has become unsteady, and farmers lose crops. The board decides to put a tenth of its sales into research on seeds that stand drought.',
    long: 'research needs six to eight years before the first seed is sold, and it may fail', scope: 'the firm adds research and a new class of seeds to its trade', advantage: 'a seed that stands drought would set the firm apart from sellers of common seed', change: 'laboratories, scientists and a steady flow of money are needed for years',
    corp: 'how much of the money of the group goes to seeds and how much to its fertiliser company', bus: 'to be the first choice of farmers in dry districts', func: 'the finance department plans for years in which research costs money and brings none',
    diag: 'common seed fails when rain is late, and farmers then buy less the next year', policy: 'make the harvest safer instead of the seed cheaper', action: 'set up test fields in four dry districts and hire twelve scientists',
  },
  {
    name: 'Konkan Ferries', opening: 'Konkan Ferries carries cars across a river mouth. A bridge will open in two years. The board decides to sell half of the ferries and to rebuild the rest as floating restaurants and stages for concerts.',
    long: 'the bridge will change traffic for good, and nobody knows yet how many guests will come', scope: 'the firm leaves transport and enters food and entertainment', advantage: 'it owns boats and landing places that no restaurant on shore has', change: 'ferries are sold, cooks and stage staff are hired, and boats are rebuilt',
    corp: 'whether the owners keep all their money on this river or buy a hotel as well', bus: 'to draw guests by an evening on the water that no other place can offer', func: 'the staff department retrains deck hands as hosts',
    diag: 'once the bridge is open, hardly anyone will pay for the crossing', policy: 'sell time on the water instead of the way across it', action: 'sell four boats now, rebuild the first of the others by next summer, and test it with ten concerts',
  },
  {
    name: 'Shanti Schools', opening: 'Shanti Schools runs six schools that compete for the same children in one city. Fees have not risen for four years. The board decides to close three of them and to open boarding schools in small towns that have none.',
    long: 'a boarding school is planned for decades, and its first pupils leave after ten years', scope: 'three city schools go, and small towns and boarding come in', advantage: 'in these towns no other school offers boarding, while the city is full of rivals', change: 'land, hostels and wardens are needed, and teachers must be willing to move',
    corp: 'whether the trust should stay with schools or found a college too', bus: 'to be the school that parents in small towns trust with their children', func: 'the staff department builds a plan for housing and rewards, so that good teachers move',
    diag: 'too many schools fight for the same children in the city, so fees cannot rise', policy: 'go where good schools are missing', action: 'close one city school a year and open the first boarding school in the second year',
  },
];

const marks = (f: Firm): Part => ({
  ask: `(a) Show by four characteristics that this decision of ${f.name} is a strategic one. (4 marks)`,
  title: '(a) Four marks of a strategic decision',
  points: [
    `**Long term and uncertain.** A strategic decision binds the firm for years, and its result cannot be known in advance. Here ${f.long}.`,
    `**Scope.** It settles in which fields the firm works and in which it does not. Here ${f.scope}.`,
    `**Advantage.** It is meant to give the firm a better place than its rivals. Here ${f.advantage}.`,
    `**Change of resources.** It often calls for large changes in money, people and plant, and shapes daily work afterwards. Here ${f.change}.`,
  ],
  guide: ['Long term and uncertain, with a fact from the case', 'Scope of activities, with a fact from the case', 'Advantage over rivals, with a fact from the case', 'Change of resources and daily work, with a fact from the case'],
});

const levels = (f: Firm): Part => ({
  ask: '(b) Distinguish corporate, business and functional strategy, with an example for this firm of each. (3 marks)',
  title: '(b) Three levels of strategy',
  points: [
    `**Corporate strategy** settles in which businesses the owners want to be and how money is shared among them. Example: ${f.corp}.`,
    `**Business strategy** settles how one business competes in its own market. Example: ${f.bus}.`,
    `**Functional strategy** settles how a department supports the business. Example: ${f.func}.`,
  ],
  guide: ['Corporate strategy: which businesses, with an example', 'Business strategy: how to compete, with an example', 'Functional strategy: how a department supports the business, with an example'],
});

const parts = (f: Firm): Part => ({
  ask: '(b) A good strategy has a diagnosis, a guiding policy and coherent actions. Explain each and state it for this firm. (3 marks)',
  title: '(b) Three parts of a good strategy',
  points: [
    `**Diagnosis.** It explains the challenge and its cause. Here: ${f.diag}.`,
    `**Guiding policy.** It names the general approach and so rules other ways out. Here: ${f.policy}.`,
    `**Coherent actions.** They are concrete steps that support one another and carry the approach out. Here: ${f.action}.`,
  ],
  guide: ['Diagnosis explained and stated for the firm', 'Guiding policy explained and stated for the firm', 'Coherent actions explained and stated for the firm'],
});

const ahead = (f: Firm): Part => ({
  ask: `(b) After some years, ${f.name} wants to know whether it has a competitive advantage. Explain how this is judged, and tell a sustained advantage from parity and from a disadvantage. (3 marks)`,
  title: '(b) Judging an advantage',
  points: [
    `**An advantage is relative.** The results of ${f.name}, for example its return on capital, are held against those of rivals or against the average of the industry. Its own profit alone does not answer the question.`,
    '**Sustained advantage.** The firm does better than the others not in one good year but over a long period. This is likely where rivals find it hard to copy what the firm does.',
    '**Parity and disadvantage.** At parity the firm is level with the others. With a disadvantage it is behind them, and this is possible even if it makes a profit.',
  ],
  guide: ['Comparison with rivals or the industry average, not own profit alone', 'Sustained: better over a long period, hard to copy', 'Parity: level. Disadvantage: behind, even with a profit'],
});

export const decisionUnit = sceneUnit<Firm>('S01', 1, {
  title: 'A strategic decision and its marks',
  asks: 'Four characteristics shown in a case, then three points on levels, on a good strategy or on advantage',
  scenes: FIRMS,
  opening: (f) => f.opening,
  first: marks,
  seconds: [levels, parts, ahead],
  own: (f) => [f.long, f.scope, f.advantage, f.change],
  watch: [
    'Name the characteristic first, then the fact from the case that shows it. A list of characteristics alone earns only a part of the marks.',
    'Do not tell the case again. Each sentence of it should serve one of your points.',
    'Keep the levels apart: corporate asks **where** to compete, business asks **how**, functional asks how a department **helps**.',
  ],
});
