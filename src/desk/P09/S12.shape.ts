/** S12.d3: what divisions give a firm; then the case for functions, a transnational structure, or three tests of good design. */
import { sceneUnit, type Part } from './S01.kit';

interface Group {
  name: string;
  opening: string;
  /** Four advantages of divisions, each with a fact. */
  change: string;
  measure: string;
  owner: string;
  focus: string;
  /** Functions: hands-on top, clear roles, concentrated knowledge. */
  small: string;
  role: string;
  experts: string;
  /** Transnational: local wish, country that does something for all, head who spreads or joins. */
  local: string;
  centre: string;
  spread: string;
  /** Tests: a strained link, a needless layer, an unclear duty. */
  link: string;
  layer: string;
  duty: string;
}

const GROUPS: Group[] = [
  {
    name: 'Narmada Paints', opening: 'Narmada Paints has divisions for house paints, ship paints and artists’ colours. The new chairperson complains: “Three sales offices, three laboratories! Let us go back to one department for each function.” The firm also sells in Kenya, Vietnam and Nepal, where walls, weather and tastes differ.',
    change: 'the division for wallpaper was sold last year, and the other three hardly noticed it', measure: 'the board sees each month what ship paints earn and need not ask about single orders', owner: 'the head of artists’ colours has built up a line of chalks of which nobody at the centre had thought', focus: 'the chemists for ship paints think about salt water all day and nothing else',
    small: 'a firm with house paints only could be led by one person who knows each tank', role: 'one head answers for all buying, and another for all sales', experts: 'all chemists would sit in one laboratory and could solve hard cases together',
    local: 'walls in Vietnam stay damp for months, so paint there must resist mould', centre: 'the works in Kenya could make all paints for hot and dry places', spread: 'the head of finance carries a good way of collecting debts from Nepal to the other countries',
    link: 'the central laboratory and three heads who are paid by this year’s profit', layer: 'a regional office that only passes on reports between works and board', duty: 'late deliveries of tins, for which buying and works blame each other',
  },
  {
    name: 'Himachal Fruit', opening: 'Himachal Fruit has divisions for fresh fruit, juice and jam. A consultant suggests: “Dissolve the divisions. One head for production, one for sales, one for finance, and the costs will fall.” The firm has units in Bhutan, Oman and Poland as well, and each country likes its juice in another way.',
    change: 'a division for dried fruit was added in one winter without touching the others', measure: 'the board can compare what juice and jam earn on the capital they use', owner: 'the head of jam has found a use for small fruit that used to be thrown away', focus: 'the people in fresh fruit know everything about cold stores and nothing has to be explained to them',
    small: 'a firm that sells jam only could be steered from one desk', role: 'each head has one field, and nobody asks who is in charge of the machines', experts: 'all food experts would work side by side and train one another',
    local: 'buyers in Poland want sour juice, and buyers in Oman want it sweet', centre: 'the unit in Bhutan could develop drinks from berries for the whole firm', spread: 'the head of IT brings the stock program that works well in Oman to all other units',
    link: 'the central buyers of fruit and the heads of juice and jam, who both want the best lots', layer: 'a deputy for each head who signs what the head has signed', duty: 'spoilt fruit, for which cold store and transport blame each other',
  },
  {
    name: 'Karakoram Tiles', opening: 'Karakoram Tiles has divisions for homes, hospitals and swimming pools. The finance head says: “Why do we need three marketing teams? A tile is a tile.” The firm also has works in Turkey, Ghana and Chile. Each sells tiles in its own country and knows little of the others.',
    change: 'the division for garden tiles was merged with the one for homes within a month', measure: 'the board can see at once that pools earn less than hospitals', owner: 'the head of hospital tiles has brought out a tile without joints and fights for it', focus: 'the sellers for pools speak the language of pool builders and know their worries',
    small: 'a maker of one kind of tile could have the owner on the kiln floor each morning', role: 'it is clear who answers for kilns, for sales and for the books', experts: 'all designers would work in one studio and learn from one another',
    local: 'homes in Ghana need cool floors, and homes in Chile need tiles that bear earthquakes', centre: 'the works in Turkey could design patterns for all countries', spread: 'the head of production takes a way to save gas in the kilns from Chile to the other works',
    link: 'the common kilns and three divisions that all want their tiles first', layer: 'an area manager with only one works to look after', duty: 'broken tiles, for which packing and carriers blame each other',
  },
  {
    name: 'Periyar Learning', opening: 'Periyar Learning has divisions for school books, language courses and training of nurses. “We are one house of learning,” says the founder, “so let us have one department for writing, one for sales and one for teaching.” The firm teaches in Sri Lanka, Tanzania and Fiji too, each time with other exams.',
    change: 'a division for driving lessons was closed, and no other part had to change', measure: 'the board can judge language courses by the number of learners and their fees', owner: 'the head of training for nurses has won over twelve hospitals in person', focus: 'the writers for school books know every syllabus and need not think of hospitals',
    small: 'a house with school books only could be led by a founder who reads each page', role: 'writers write, sellers sell, and everybody knows whom to ask', experts: 'all authors would share one editorial office with the same high standard',
    local: 'exams in Tanzania differ from those in Fiji, so lessons have to be adapted', centre: 'the unit in Sri Lanka could make all films for nurses', spread: 'the head of teaching sees that small groups work well in Fiji and shows the others how',
    link: 'the common film studio and three heads who each need it before the exams', layer: 'a coordinator who only sends on the mails of the heads', duty: 'mistakes in a book, for which author and printer blame each other',
  },
  {
    name: 'Aravali Bicycles', opening: 'Aravali Bicycles has divisions for city, children’s and racing bicycles. A director has reckoned that one common department each for design, works and sales would save forty posts. The firm also builds bicycles in Peru, Egypt and Laos, where roads and purses differ greatly.',
    change: 'a division for electric bicycles could be added beside the others in half a year', measure: 'the board sees which division earns its capital and which one does not', owner: 'the head of children’s bicycles calls on parents and changes the seat after each talk', focus: 'the engineers for racing bicycles count grams and do nothing else',
    small: 'a maker of one bicycle could be led by a person who rides each new model', role: 'design, works and sales each have one head who answers for the whole field', experts: 'all engineers would work together and share costly test stands',
    local: 'riders in Laos carry sacks of rice, and riders in Peru climb steep roads', centre: 'the works in Egypt could make all wheels for hot and sandy roads', spread: 'the head of staff takes a good training course for welders from Peru to the other countries',
    link: 'the central test stand and three divisions that are paid by speed', layer: 'a group leader who leads two group leaders', duty: 'loose brakes, for which works and dealers blame each other',
  },
  {
    name: 'Palash Textiles', opening: 'Palash Textiles has divisions for school uniforms, curtains and medical fabric. The owner’s son has read that functions are cheaper than divisions and wants to change the whole firm by the summer. Three units abroad, in Brazil, Mauritius and Finland, work for their own markets and seldom hear of one another.',
    change: 'the division for carpets was given to another owner without a day of standstill elsewhere', measure: 'the board sees that curtains sell well but tie up too much stock', owner: 'the head of medical fabric has fought for a clean room and now fills it with orders', focus: 'the sellers of uniforms know the dates of all schools by heart',
    small: 'a firm with uniforms only could be led from the cutting table', role: 'one person answers for all looms and another for all sellers', experts: 'all weavers and dyers would pool what they know about yarn',
    local: 'curtains in Finland have to darken bright summer nights, and in Mauritius they have to let the wind through', centre: 'the unit in Brazil could develop light fabrics for all hot countries', spread: 'the head of quality carries a quick test for dyes from Finland to the other units',
    link: 'the common dye works and three heads who quarrel about the order of colours', layer: 'an office that only collects figures which the program shows anyway', duty: 'faded curtains, for which weaving and dyeing blame each other',
  },
];

const divisions = (g: Group): Part => ({
  ask: `(a) Before ${g.name} gives up its divisions, explain four advantages of a divisional structure with facts from the case or likely examples. (4 marks)`,
  title: '(a) What divisions give a firm',
  points: [
    `**Easy to change.** Divisions can be added, closed, sold or merged as markets change, and the rest of the firm goes on working. For example, ${g.change}.`,
    `**Control from a distance.** Each division has income and costs of its own, so the centre can judge it by results and need not meddle in daily work. For example, ${g.measure}.`,
    `**Heads who feel like owners.** Whoever leads a whole business takes its strategy to heart and learns to see the whole, which is good training for the top. For example, ${g.owner}.`,
    `**A clear focus.** People in a division concentrate on one group of products, customers or techniques and become very good at it. For example, ${g.focus}.`,
  ],
  guide: ['Divisions can be added, closed or merged', 'Judging by results from a distance', 'Ownership of the strategy, and training for the top', 'Special skill through focus on one product or group of customers'],
});

const functions = (g: Group): Part => ({
  ask: `(b) The proposal is not without merit. When does a functional structure suit a firm, and which two advantages would ${g.name} gain from it? (3 marks)`,
  title: '(b) What speaks for functions',
  points: [
    `**When it suits.** People are grouped by the kind of work they do. This suits a small firm or one with a narrow range, where the top can take part in the work. For example, ${g.small}.`,
    `**Clear roles.** Each department has one task and one head, so duties are plain and people can be held to them. Here ${g.role}.`,
    `**Knowledge in one place.** Specialists of one kind learn from one another, and costly people and tools are used well. Here ${g.experts}. With products so different, though, the drawbacks are likely to weigh more.`,
  ],
  guide: ['Grouping by kind of work; suits a small firm or a narrow range', 'Clear roles and control from the top', 'Specialist knowledge in one place and used well'],
});

const abroad = (g: Group): Part => ({
  ask: `(b) The units of ${g.name} abroad are to become a transnational structure. Explain its aim, the role of the units in each country, and the role of the managers. (3 marks)`,
  title: '(b) A transnational structure',
  points: [
    `**Aim.** It seeks two things at once: to meet local wishes and to work together across the world. Here ${g.local}. A purely global plan would overlook this, and purely local units would share nothing.`,
    `**Role of the units.** Each country works on its own but is also a source of ideas and skills for all, and may do one task for the whole firm. Here ${g.centre}.`,
    `**Role of the managers.** Business heads think of the world market, and country heads report local needs. Heads of functions spread good practice, and the centre joins it all. For example, ${g.spread}. This asks much of everyone, and duties can blur.`,
  ],
  guide: ['Local response and worldwide coordination together', 'Units as sources of skill for the whole firm, with an example', 'Roles of business, country, functional or corporate managers; high demands'],
});

const tests = (g: Group): Part => ({
  ask: `(b) Michael Goold and Andrew Campbell propose nine tests of a structure. Apply three of them to ${g.name}: difficult links, redundant hierarchy and accountability. (3 marks)`,
  title: '(b) Three tests of good design',
  points: [
    `**Difficult links test.** Does the structure create links that matter but are bound to be strained? Here this concerns ${g.link}. Such a link needs a rule, a mediator or a common target.`,
    `**Redundant hierarchy test.** Are there layers that cost money and time without adding anything? Here this could be ${g.layer}. Such a layer can be taken out.`,
    `**Accountability test.** Is it clear for each result who answers for it? Here it is not clear for ${g.duty}. One person must be given both the duty and the power to act.`,
  ],
  guide: ['Important but strained link, with an example and a remedy', 'Needless layer, with an example', 'Unclear duty, with one person to answer for it'],
});

export const shapeUnit = sceneUnit<Group>('S12', 3, {
  title: 'Should the divisions go?',
  asks: 'Four advantages of divisions in a case, then three points on when functions suit better, on a transnational structure or on three tests of good design',
  scenes: GROUPS,
  opening: (g) => g.opening,
  first: divisions,
  seconds: [functions, abroad, tests],
  own: (g) => [g.change, g.measure, g.owner, g.focus],
  watch: [
    'Give an example for each advantage. A bare list earns only a part of the marks.',
    'No structure is the best for every firm. Say for which firm it suits.',
    'A transnational structure is more than having units abroad: they work for one another.',
  ],
});
