/** S06 word templates, first half: the nature of the environment (c1), its layers (c2), and competitors and markets (c7). */
import { table } from '@/content/rich';
import type { Template } from '../api';
import { atTwoMarks, classifyTemplate, computedTextTemplate, err, fact, factTemplate, item, matchTemplate, statementsTemplate, type Fact } from './S06.kit';

// ---------------------------------------------------------------- c1

export const ENVIRONMENT: Fact[] = [
  fact('The business environment includes events, conditions and influences that affect a firm.', 'The business environment consists of the buildings and grounds of a firm.', 'The word means everything in and around the firm that acts on it, from laws to the habits of buyers.'),
  fact('One and the same change can be an opportunity for one firm and a threat to another.', 'A change in the environment is either an opportunity for all firms or a threat to all.', 'Rain helps the seller of umbrellas and harms the owner of a garden restaurant.'),
  fact('The environment is easier to understand if it is studied in parts.', 'The environment is easier to understand if it is studied only as a whole.', 'So many influences act together that nobody can take them in at one glance. Layers and headings bring order.'),
  fact('Influences from the environment act on one another.', 'Influences from the environment work apart from one another.', 'A poor harvest, for example, can raise prices, and high prices can change what people eat.'),
  fact('A firm can sometimes influence its environment.', 'A firm can never influence its environment.', 'A trade body may win a hearing before a law is made, and a new product may change habits.'),
  fact('The environment keeps changing, so a study of it has to be repeated.', 'A careful study of the environment stays valid for good.', 'Buyers, rivals, laws and methods move on after the study is finished.'),
  fact('The survival of a firm depends on how it deals with its environment.', 'The survival of a firm depends only on its order and discipline inside.', 'A well-run firm fails too, if nobody wants its goods any longer.'),
  fact('Managers study the environment in order to be ready before a change arrives.', 'Managers study the environment in order to explain a change after it has passed.', 'A change that is seen early leaves time to act. An explanation afterwards comes too late.'),
  fact('How a change is judged depends partly on who looks at it.', 'How a change is judged is the same for all who look at it.', 'Observers see it from the place, the aims and the strengths of their own firm.'),
  fact('New rivals are a part of the business environment.', 'New rivals lie outside the business environment.', 'They act on the firm’s sales and prices, and so they belong to the influences around it.'),
  fact('A change in the environment may touch several departments of a firm.', 'A change in the environment touches one department of a firm at a time.', 'A new fuel rule, say, concerns the vans, the purchases, the prices and the budget at once.'),
  fact('The environment is a source of openings as well as dangers.', 'The environment is a source of dangers only.', 'New needs, new methods and new laws open markets too.'),
];
const nature = factTemplate({ id: 'S06.true-of-the-environment', conceptId: 'c1', difficulty: 'easy', about: 'the business environment', facts: ENVIRONMENT, hints: ['Many influences, always moving, seen differently by different firms.'] });
const natureStatements = statementsTemplate({ id: 'S06.statements-on-the-environment', conceptId: 'c1', difficulty: 'complex', about: 'the business environment', facts: ENVIRONMENT, hints: ['Test each statement with a firm that you know, such as a shop near your home.'] });

type Mark = 'complex' | 'dynamic' | 'multi' | 'far';
export const MARKS = [
  item<Mark>('A tea firm tries to explain its poor year. Rain, the dollar, a strike at the port and a fashion for coffee all played a part, and each made the others worse.', 'complex', 'dynamic', 'Many influences from different sources act on one another at the same time.'),
  item<Mark>('An analyst gives up the search for one single cause. Wages, hide prices, taste and tax all pull on one another.', 'complex', 'far', 'The point is the tangle of many influences, not how strong or how quick they are.'),
  item<Mark>('To get a grip on its surroundings, a bank studies them piece by piece, since nobody can take in the whole at once.', 'complex', 'multi', 'What has too many parts for one glance is called complex.'),
  item<Mark>('A weak rupee met a dry summer. Together they led to a shortage that neither would have caused alone.', 'complex', 'dynamic', 'Two influences joined and produced a new one. That is a mark of complexity.'),
  item<Mark>('A forecast of buyers’ wishes made in June is out of date by September.', 'dynamic', 'complex', 'The environment did not stand still between June and September.'),
  item<Mark>('Within five years a bookshop has had to deal with e-books, audio books and books read aloud by a machine.', 'dynamic', 'far', 'One change follows the other. The scene is about constant movement.'),
  item<Mark>('A mill renews its study of the market each quarter, as no picture of it stays true for long.', 'dynamic', 'complex', 'The study ages because the environment moves on.'),
  item<Mark>('The rules, rivals and fashions that the founder knew are gone, and those of today will not last either.', 'dynamic', 'multi', 'The surroundings take a new shape again and again.'),
  item<Mark>('A long summer delights the maker of fans and worries the maker of blankets.', 'multi', 'dynamic', 'The same event looks good to one firm and bad to another.'),
  item<Mark>('At one meeting, a director of a hotel calls the new airport a blessing, and another director calls it a danger.', 'multi', 'complex', 'One event is seen in two ways. It depends on the observer.'),
  item<Mark>('Cheap solar panels are good news to a firm that fits them and bad news to a seller of diesel generators.', 'multi', 'far', 'The same change has two faces, one for each firm.'),
  item<Mark>('Two schools read the same census. One plans more classrooms, the other plans to close.', 'multi', 'dynamic', 'The figures are the same, but each school sees something else in them.'),
  item<Mark>('When the only mine of a town closed, the hotel beside it lost its guests, its cooks and finally its existence.', 'far', 'dynamic', 'The event outside decided whether the hotel could live on.'),
  item<Mark>('One new rule on packing changed the purchases, the machines, the prices and the profit of a sweet maker.', 'far', 'complex', 'A single influence reached into every part of the firm.'),
  item<Mark>('A dye works with able managers had to close for good when its river dried up.', 'far', 'dynamic', 'The very survival of the works hung on its surroundings.'),
  item<Mark>('Whether a ferry firm grows, shrinks or survives will be settled by a bridge that others build.', 'far', 'multi', 'Growth and survival depend on something outside the firm.'),
];
const marks = classifyTemplate<Mark>({
  id: 'S06.which-characteristic',
  conceptId: 'c1',
  difficulty: 'medium',
  cats: {
    complex: { label: 'It is complex', means: 'Complex means that many influences are tangled up and act on one another.' },
    dynamic: { label: 'It is dynamic', means: 'Dynamic means that the environment keeps changing its shape over time.' },
    multi: { label: 'It is multi-faceted', means: 'Multi-faceted means that the same change looks different to different observers.' },
    far: { label: 'It has a far-reaching impact', means: 'A far-reaching impact means that growth, profit or survival of the firm hangs on what happens outside.' },
  },
  ask: 'Which characteristic of the business environment does this scene show most clearly?',
  hints: ['Is the scene about many causes, about speed, about two views, or about how much is at stake?'],
  items: MARKS,
});

// ---------------------------------------------------------------- c2

type Layer = 'macro' | 'industry' | 'market' | 'inside';
export const LAYER_ITEMS = [
  item<Layer>('Interest rates rise all over the country.', 'macro', 'industry', 'This touches firms of every trade.'),
  item<Layer>('The share of old people in the population grows.', 'macro', 'market', 'It is a broad trend that reaches banks, builders and schools alike.'),
  item<Layer>('A court settles a question of law that concerns all employers.', 'macro', 'industry', 'All employers means firms of every trade.'),
  item<Layer>('Summers become hotter from decade to decade.', 'macro', 'industry', 'The climate acts on almost every firm.'),
  item<Layer>('Any cook can open a food stall within a day, so new stalls appear all the time.', 'industry', 'market', 'Easy entry presses on everyone who sells food from a stall.'),
  item<Layer>('All biscuit makers of a region depend on the same two flour mills.', 'industry', 'market', 'The power of these suppliers is felt by every maker of the product.'),
  item<Layer>('Commuters can take the new metro in place of a bus, whichever company runs the bus.', 'industry', 'macro', 'A substitute threatens all bus companies, but not firms of other trades.'),
  item<Layer>('All makers of school desks sell to the same four large buyers, who dictate the price.', 'industry', 'market', 'The power of the buyers presses on the whole trade.'),
  item<Layer>('Among the hotels of a hill town, three serve the rich and nine serve students.', 'market', 'industry', 'The fact tells the rivals apart: some are close to a given hotel, and others are not.'),
  item<Layer>('Some buyers of paint look at the price, others only at how long it lasts.', 'market', 'macro', 'The fact tells one group of buyers from another.'),
  item<Layer>('Of all the rivals of a shoe maker, only one sells the same range at the same prices in the same towns.', 'market', 'industry', 'The fact shows which rival is close and which are far away.'),
  item<Layer>('Hospitals want rubber gloves within the hour, while factories want them cheap.', 'market', 'industry', 'Two groups of buyers of the same goods want different things.'),
  item<Layer>('The drivers of a courier are trained to mend their own vans.', 'inside', 'market', 'The courier has trained them itself. It is a strength of its own.'),
  item<Layer>('Orders get lost between the sales office and the store of a carpet maker.', 'inside', 'industry', 'The weakness lies in the firm’s own work and not around it.'),
  item<Layer>('A maker of locks has the best workshop for testing in its trade.', 'inside', 'industry', 'The workshop belongs to the firm. Others do not have it.'),
  item<Layer>('The owner and the works manager of a press do not speak to each other.', 'inside', 'market', 'It is a matter between two people within the firm.'),
];
const LAYER_RULE = 'Industry: forces that act on all who make the same product. Competitors and markets: differences among a firm’s rivals, or among groups of its buyers.';
const layer = classifyTemplate<Layer>({
  id: 'S06.which-layer',
  conceptId: 'c2',
  difficulty: 'easy',
  cats: {
    macro: { label: 'The macro-environment', means: 'The macro-environment holds broad forces that reach firms of nearly every trade.' },
    industry: { label: 'The industry', means: 'The industry layer holds forces that press on all makers of one product.' },
    market: { label: 'Competitors and markets', means: 'This layer tells near rivals from distant ones, and one group of buyers from another.' },
    inside: { label: 'Inside the firm itself', means: 'Inside the firm are its own people, machines and ways of working.' },
  },
  ask: 'To which layer does this fact belong?',
  conventions: [LAYER_RULE],
  hints: ['Whom does the fact touch: nearly all firms, one trade, single rivals and buyers, or one firm alone?'],
  items: LAYER_ITEMS,
});

type Tool = 'pestel' | 'forces' | 'groups' | 'segments';
export const TOOL_ITEMS = [
  item<Tool>('“Which broad trends of the next ten years, from climate to law, could change our trade?”', 'pestel', 'forces', 'Broad trends of all kinds belong to the outermost layer.'),
  item<Tool>('“How may a change of government and an ageing population touch us?”', 'pestel', 'segments', 'Both are wide forces outside the industry, one political and one social.'),
  item<Tool>('“What could inflation, new inventions and new habits mean for firms of the whole country?”', 'pestel', 'forces', 'The question goes beyond one trade and covers several headings of the macro-environment.'),
  item<Tool>('“Where may the weather, the exchange rate and new Acts take us, and what futures should we prepare for?”', 'pestel', 'groups', 'Weather, exchange rate and Acts are three headings of the macro-environment.'),
  item<Tool>('“Can one earn well in this trade at all, or do suppliers, buyers and newcomers press all profits down?”', 'forces', 'pestel', 'The question is how attractive the whole industry is.'),
  item<Tool>('“How easily could outsiders start to make what all of us make?”', 'forces', 'groups', 'The threat of newcomers is a force that acts on the whole industry.'),
  item<Tool>('“Could goods of quite another kind take buyers away from everyone in our trade?”', 'forces', 'segments', 'Substitutes press on the whole industry.'),
  item<Tool>('“Why do our suppliers earn so much and all makers of our product so little?”', 'forces', 'pestel', 'The power of suppliers is one of the forces that shape the profit of an industry.'),
  item<Tool>('“Which of our forty rivals are like us in price, range and reach, so that we meet them every day?”', 'groups', 'forces', 'Firms with similar features and a similar approach form one group.'),
  item<Tool>('“Which makers of our trade are so far from us in price and range that they are hardly rivals at all?”', 'groups', 'segments', 'They follow another approach and so stand in another group of rivals.'),
  item<Tool>('“Which firms of our trade follow the same approach as we do, and which follow another?”', 'groups', 'forces', 'The question sorts rivals by the way in which they compete.'),
  item<Tool>('“Who competes with us at close quarters, and who only seems to, as it sells the same kind of goods?”', 'groups', 'segments', 'The question separates close from distant rivals.'),
  item<Tool>('“Do students, families and offices want different things from a printer?”', 'segments', 'groups', 'The question sorts buyers by their needs.'),
  item<Tool>('“Which of our customers care more for service than for price?”', 'segments', 'groups', 'It looks for a group of buyers who value the same thing.'),
  item<Tool>('“Should we offer one insurance to farmers and another to shopkeepers?”', 'segments', 'pestel', 'Two groups of buyers may need two offers.'),
  item<Tool>('“For which travellers does a clean room matter more than a view?”', 'segments', 'forces', 'The question sorts travellers by what they value.'),
];
const tool = classifyTemplate<Tool>({
  id: 'S06.which-tool',
  conceptId: 'c2',
  difficulty: 'medium',
  cats: {
    pestel: { label: 'PESTEL analysis', means: 'PESTEL sorts the broad forces around all firms under six headings.' },
    forces: { label: 'Five forces analysis', means: 'The five forces show how strongly the profit of a whole industry is pressed.' },
    groups: { label: 'Strategic groups', means: 'Strategic groups sort the rivals of one industry by likeness of approach.' },
    segments: { label: 'Market segments', means: 'Market segments sort buyers by what they need and value.' },
  },
  ask: 'Which tool is made for this question of a manager?',
  hints: ['Is the question about broad trends, a whole industry, kinds of rivals or kinds of buyers?'],
  items: TOOL_ITEMS,
});

export const LAYERS: Fact[] = [
  fact('The macro-environment is the outermost layer around a firm.', 'The macro-environment is the layer closest to a firm.', 'Broad forces such as climate, law and growth surround all industries. Rivals and buyers stand closer.'),
  fact('Competitors and markets form the layer closest to a firm.', 'The industry as a whole forms the layer closest to a firm.', 'Certain rivals and buyers are met every day. The industry stands one step further away.'),
  fact('The industry layer lies between the macro-environment and the firm’s own rivals and buyers.', 'The industry layer lies outside the macro-environment.', 'Broad forces surround every industry, and an industry surrounds the single rivals in it.'),
  fact('PESTEL analysis is a tool for the outermost layer.', 'PESTEL analysis is a tool for comparing single rivals.', 'Its six headings gather forces that touch nearly all firms.'),
  fact('An industry is made up of firms that offer the same main product or close substitutes for it.', 'An industry is made up of firms that stand in the same town.', 'What counts is the need that the goods meet, not the address of the maker.'),
  fact('A sector brings together several industries that have much in common.', 'A sector is a part of one industry.', 'Food, soap and medicine are industries that can stand together in one sector of daily goods.'),
  fact('A force in the macro-environment can work on a firm through its industry.', 'A force in the macro-environment stops at the border of an industry.', 'Deregulation, for example, may open an industry to newcomers, and these press on each firm.'),
  fact('The five forces analysis looks at how attractive an industry is.', 'The five forces analysis looks at how well one firm is organised.', 'It asks how much pressure all firms in the trade are under.'),
  fact('Firms in one industry can differ widely in the way they compete.', 'Firms in one industry all compete in the same way.', 'One hotel sells luxury, another a clean bed for little money. This is why close and distant rivals are told apart.'),
  fact('Buyers in one market can have different expectations.', 'Buyers in one market all expect the same.', 'One looks at the price, another at service. Segments bring such groups to light.'),
  fact('The same broad force can matter much to one industry and little to another.', 'The same broad force matters equally to all industries.', 'A hot summer decides the year of an ice cream maker and hardly touches a printer of school books.'),
  fact('An analysis of the layers looks at the future as well as at the present.', 'An analysis of the layers describes the present only.', 'A strategy works in the years to come, so trends count for more than a snapshot.'),
];
const layers = factTemplate({ id: 'S06.true-of-the-layers', conceptId: 'c2', difficulty: 'medium', about: 'the layers of the environment', facts: LAYERS, hints: ['From outside to inside: macro-environment, industry, competitors and markets.'] });

// ---------------------------------------------------------------- c7

export const RIVALS: Fact[] = [
  fact('Firms in one strategic group resemble one another in their approach.', 'Firms in one strategic group belong to the same owner.', 'They are separate firms that compete in a similar way, for example in price, range and reach.'),
  fact('Two firms of the same industry may stand in different strategic groups.', 'Two firms of the same industry always stand in the same strategic group.', 'A maker of cheap pens and a maker of gold pens hardly meet, although both make pens.'),
  fact('Rivalry is often most direct within a strategic group.', 'Rivalry is absent within a strategic group.', 'Firms that offer like goods at like prices to like buyers meet each other all the time.'),
  fact('A market segment is a group of buyers with similar needs.', 'A market segment is a group of rivals with similar goods.', 'Segments sort buyers. Strategic groups sort rivals.'),
  fact('A critical success factor is something that buyers value and in which a firm has to excel.', 'A critical success factor is something that a firm likes to do and buyers do not notice.', 'What buyers do not value cannot bring them to one firm rather than another.'),
  fact('Critical success factors can differ from one segment to another.', 'Critical success factors are the same in every segment.', 'A hospital may prize speed of delivery, and a factory a low price for the same gloves.'),
  fact('A firm that knows its strategic group can tell close rivals from distant ones.', 'A firm that knows its strategic group can stop watching its rivals.', 'The group shows whom to watch first. It does not take the rivals away.'),
  fact('A map of strategic groups can show a space that nobody serves.', 'A map of strategic groups shows the sales of one firm by month.', 'If two features are drawn against each other, an empty corner may be an opening, or a place where nobody can earn.'),
  fact('A small firm can belong to the same strategic group as a large one.', 'Strategic groups are formed by the size of the profit alone.', 'What joins them is a like approach, for instance the same price level, range and region.'),
  fact('A firm may move from one strategic group to another, though this can be costly.', 'A firm stays in the strategic group in which it was founded.', 'A maker of cheap shoes may turn to fine ones, but needs new skills, shops and a new name for it.'),
  fact('Different segments may call for different offers.', 'All segments are served best by one and the same offer.', 'What suits a student may not suit an office, as needs and budgets differ.'),
  fact('Knowing what buyers value helps a firm to decide where to be best.', 'Knowing what buyers value is of no use before the goods are made.', 'Money put into features that nobody asks for is lost, so the wishes come first.'),
];
const rivals = factTemplate({ id: 'S06.true-of-groups-and-segments', conceptId: 'c7', difficulty: 'medium', about: 'strategic groups, segments and critical success factors', facts: RIVALS, hints: ['Groups sort rivals, segments sort buyers.'] });

const NAMES = [['Amrit', 'Bindu', 'Chandan', 'Deepak'], ['Eshwar', 'Firoza', 'Girija', 'Harit'], ['Ishani', 'Jamuna', 'Kesar', 'Lalit'], ['Manik', 'Neelam', 'Omkar', 'Padma']] as const;
const GOODS = ['watches', 'furniture', 'toys', 'shoes', 'saris', 'cameras', 'tea', 'kitchenware'] as const;
const FEATURES = {
  price: ['Low', 'Middle', 'High'],
  range: ['Narrow', 'Wide'],
  reach: ['One state', 'Whole country'],
} as const;
const HEAD = ['Firm', 'Price level', 'Range', 'Reach', 'Sales (₹ crore)'];
const closest = computedTextTemplate({
  id: 'S06.closest-rival',
  conceptId: 'c7',
  difficulty: 'complex',
  build(rng) {
    const own = [rng.pick(FEATURES.price), rng.pick(FEATURES.range), rng.pick(FEATURES.reach)] as [string, string, string];
    const other = (list: readonly string[], v: string) => rng.pick(list.filter((x) => x !== v));
    const sales = 10 * rng.int(12, 60);
    const names = rng.shuffle(rng.pick(NAMES));
    const [twin, size, price, half] = names as [string, string, string, string];
    // The twin differs in size only. `size` has nearly the same sales; `price` shares the price level alone; `half` shares two features of three.
    const drop = rng.int(0, 1);
    const rows: Record<string, [string, string, string, number]> = {
      [twin]: [...own, Math.round((sales * rng.pick([0.3, 0.4, 2.5, 3])) / 10) * 10],
      [size]: [other(FEATURES.price, own[0]), other(FEATURES.range, own[1]), rng.bool() ? own[2] : other(FEATURES.reach, own[2]), sales + 10 * rng.pick([-1, 1])],
      [price]: [own[0], other(FEATURES.range, own[1]), other(FEATURES.reach, own[2]), Math.round((sales * rng.pick([0.6, 1.5])) / 10) * 10],
      [half]: [drop === 0 ? other(FEATURES.price, own[0]) : own[0], own[1], drop === 0 ? own[2] : other(FEATURES.reach, own[2]), Math.round((sales * rng.pick([0.7, 1.4])) / 10) * 10],
    };
    const goods = rng.pick(GOODS);
    return {
      text: `Uttara and four rivals all sell ${goods}. Which rival belongs to the **same strategic group** as Uttara?`,
      tables: [table(HEAD, [['Uttara', ...own, String(sales)], ...[...names].sort().map((nm) => [nm, ...(rows[nm] as [string, string, string, number]).map(String)])])],
      conventions: ['Here, firms form one strategic group if they agree in price level, range and reach.'],
      hints: ['Which columns count for the group, and which does not?', 'Compare Uttara’s row with each rival, column by column.'],
      working: [...names].sort().map((nm) => {
        const r = rows[nm] as [string, string, string, number];
        const same = ['price level', 'range', 'reach'].filter((_, i) => r[i] === own[i]);
        return { title: nm, text: same.length === 3 ? 'Agrees in price level, range and reach' : same.length === 0 ? 'Agrees in none of the three features' : `Agrees only in ${same.join(' and ')}` };
      }),
      explanation: `${twin} agrees with Uttara in all three features. Its size is different, but the size of the sales does not make a strategic group.`,
      correct: twin,
      errors: [
        err(size, 'Chose the rival with nearly the same sales.', `${size} is as large as Uttara, but it does not compete in the same way.`, true),
        err(price, 'Looked at the price level alone.', `${price} has the same price level, but another range and another reach.`),
        err(half, 'Was content with two features out of three.', `${half} differs from Uttara in ${drop === 0 ? 'its price level' : 'its reach'}.`),
      ],
    };
  },
  check(q) {
    const [own = [], ...others] = q.prompt.tables?.[0]?.rows ?? [];
    const same = others.filter((r) => [1, 2, 3].every((i) => r[i] === own[i]));
    return same.length === 1 ? (same[0]?.[0] ?? '') : '';
  },
});

const words = matchTemplate({
  id: 'S06.match-environment-words',
  conceptId: 'c7',
  difficulty: 'easy',
  intro: 'Match each term with its meaning.',
  heads: ['Term', 'Meaning'],
  pairs: [
    ['Macro-environment', 'Broad forces that touch firms of nearly every trade'],
    ['Industry', 'All makers of the same main product'],
    ['Sector', 'Several industries that are closely related'],
    ['Strategic group', 'Rivals with a similar approach'],
    ['Market segment', 'Buyers with similar needs'],
    ['Critical success factor', 'A feature that buyers prize and a firm must do well'],
    ['Key driver of change', 'A force that can decide between success and failure'],
    ['Scenario', 'A picture of one possible future'],
    ['Opportunity', 'A change outside that a firm can put to good use'],
    ['Threat', 'A change outside that can harm a firm'],
  ],
  hints: ['Begin with the pair of which you are sure. Groups sort rivals, segments sort buyers.'],
});

export const layerTemplates: Template[] = atTwoMarks([nature, natureStatements, marks, layer, tool, layers, rivals, closest, words]);
