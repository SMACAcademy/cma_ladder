import type { PaperId } from './courseMap';

/**
 * Which topics teach each module of a paper, in teaching order, written or not. A topic id is a subject letter and
 * two digits, and is permanent: learners' progress and every question's seed hang on it. If the syllabus moves a
 * topic to another paper or module, only this map changes. Subjects: A accounting, B business communication,
 * C costing, E economics, L law, M management, Q mathematics and statistics.
 *
 * A module with no entry has no plan yet and shows as "Not written yet".
 */
export type PlannedTopic = readonly [id: string, title: string];

export const PLACEMENT: Partial<Record<PaperId, Record<number, readonly PlannedTopic[]>>> = {
  P01: {
    1: [
      ['L01', 'Sources of law and the legal system'],
      ['L21', 'How law is made: Acts, rules and regulations'],
      ['L22', 'Courts, tribunals and settling disputes'],
    ],
    2: [
      ['L02', 'Nature of contracts: offer and acceptance'],
      ['L03', 'Consideration'],
      ['L04', 'Capacity, free consent, legality and void agreements'],
      ['L05', 'Performance and discharge of contract'],
      ['L06', 'Breach and remedies'],
      ['L07', 'Contingent and quasi contracts'],
      ['L08', 'Indemnity and guarantee'],
      ['L09', 'Bailment and pledge'],
      ['L10', 'Agency'],
      ['L23', 'E-contracts and electronic signatures'],
    ],
    3: [
      ['L11', 'Sale of goods: formation of the contract'],
      ['L12', 'Conditions and warranties'],
      ['L13', 'Transfer of ownership and delivery'],
      ['L14', 'Unpaid seller and auction sale'],
    ],
    4: [
      ['L20', 'Negotiable instruments: notes, bills and cheques'],
      ['L24', 'Crossing of cheques'],
      ['L25', 'Dishonour of cheques: Section 138'],
    ],
    5: [
      ['B01', 'Communication: features and process'],
      ['B02', 'Types of communication and barriers'],
      ['B03', 'Writing and drafting for business'],
      ['B04', 'Internet, social media and intercultural communication'],
      ['B05', 'Legal aspects, graphics and references'],
    ],
  },
  P02: {
    1: [
      ['A25', 'Four frameworks of accounting and forms of organisation'],
      ['A01', 'Meaning and scope of accounting; concepts, principles and conventions'],
      ['A02', 'Capital and revenue'],
      ['A03', 'Accounting cycle and journal entries'],
      ['A04', 'Ledger and trial balance'],
      ['A05', 'Subsidiary books and cash book including petty cash'],
      ['A07', 'Bank reconciliation statement'],
      ['A06', 'Rectification of errors'],
      ['A09', 'Depreciation: straight line and diminishing balance'],
      ['A26', 'Bad debts and provision for doubtful debts'],
    ],
    2: [
      ['A27', 'Consignment'],
      ['A28', 'Joint venture'],
      ['A10', 'Bills of exchange'],
    ],
    3: [
      ['A11', 'Final accounts of a sole proprietor'],
      ['A13', 'Financial statements of not-for-profit organisations'],
    ],
    4: [
      ['C01', 'Cost accounting: meaning, purpose and use in decisions'],
      ['C02', 'Cost, cost centre, cost unit and cost driver'],
      ['C03', 'Classification of costs'],
      ['C04', 'Cost sheet: building up the cost'],
      ['C05', 'Cost sheet: stocks, profit and quotations'],
    ],
  },
  P03: {
    1: [
      ['Q01', 'Ratio, proportion and variation'],
      ['Q05', 'Simple and compound interest; effective rate'],
      ['Q06', 'Annuities, present and future value'],
      ['Q10', 'Arithmetic and geometric progressions'],
      ['Q27', 'Time and distance'],
    ],
    2: [
      ['Q11', 'Sets and Venn diagrams'],
      ['Q02', 'Indices and logarithms'],
      ['Q08', 'Permutations'],
      ['Q09', 'Combinations'],
      ['Q03', 'Quadratic equations'],
    ],
    3: [['Q13', 'Differentiation, revenue and cost functions, optimisation']],
    4: [['Q19', 'Tables, diagrams and frequency distributions']],
    5: [
      ['Q20', 'Measures of central tendency'],
      ['Q21', 'Measures of dispersion'],
      ['Q28', 'Skewness'],
    ],
    6: [
      ['Q24', 'Correlation'],
      ['Q25', 'Regression'],
    ],
    7: [['Q22', 'Probability']],
    8: [
      ['Q26', 'Index numbers'],
      ['Q29', 'Time series and moving averages'],
    ],
  },
  P04: {
    1: [
      ['E01', 'Nature and scope of economics'],
      ['E02', 'Basic problems, wealth and production'],
      ['E03', 'Demand and its elasticity'],
      ['E24', 'Demand forecasting'],
      ['E04', 'Utility and consumer behaviour'],
      ['E05', 'Supply and equilibrium'],
      ['E06', 'Theory of production'],
      ['E07', 'Theory of cost'],
    ],
    2: [
      ['E08', 'Forms of market and revenue'],
      ['E09', 'Perfect competition'],
      ['E10', 'Monopoly and price discrimination'],
      ['E11', 'Monopolistic competition, oligopoly and duopoly'],
    ],
    3: [
      ['E17', 'Money: types, features and functions'],
      ['E25', 'Commercial banks and credit creation'],
      ['E26', 'The central bank and the money market'],
      ['E18', 'Credit control'],
    ],
    4: [
      ['E27', 'PESTEL analysis'],
      ['E28', 'VUCAFU: six conditions of a changing environment'],
    ],
    5: [
      ['M01', 'Introduction to management; stewardship and agency theory'],
      ['M02', 'Planning and decision-making'],
      ['M03', 'Organising: structure, authority and delegation'],
      ['M04', 'Staffing and leading; leadership and motivation'],
      ['M05', 'Communication, coordination and collaboration'],
      ['M06', 'Monitoring and control'],
    ],
  },
  P08: {
    1: [['C06', 'Cost terms, classification and the full cost sheet']],
    2: [
      ['C07', 'Material: buying, stock levels and order size'],
      ['C08', 'Material: issue prices, stock checks and losses'],
      ['C09', 'Employee cost: time, wages, incentives and turnover'],
      ['C11', 'Direct expenses and sharing overheads'],
      ['C12', 'Absorbing overheads: rates, and over- or under-absorption'],
    ],
    3: [
      ['C13', 'Cost Accounting Standards 1 to 12'],
      ['C14', 'Cost Accounting Standards 13 to 24'],
    ],
    4: [
      ['C15', 'Cost ledgers and control accounts'],
      ['C16', 'Reconciling costing and financial profit'],
      ['C17', 'Integrated accounts'],
    ],
    5: [
      ['C18', 'Job and batch costing'],
      ['C19', 'Contract costing'],
      ['C10', 'Process costing: losses, gains and equivalent units'],
      ['C20', 'Joint products and by-products'],
      ['C21', 'Operating costing: transport, hotels and healthcare'],
    ],
    6: [
      ['C22', 'Marginal and absorption costing'],
      ['C23', 'Cost, volume and profit; margin of safety'],
      ['C24', 'Marginal costing in decisions'],
      ['C25', 'Standard costing and material variances'],
      ['C26', 'Labour variances'],
      ['C27', 'Budgets, budgetary control and flexible budgets'],
      ['C28', 'Functional budgets and the cash budget'],
    ],
  },
  P12: {
    1: [['C29', 'Management accounting and the management accountant']],
    2: [
      ['C30', 'Activity based costing: pools, drivers and product cost'],
      ['C31', 'Activity based costing in decisions'],
    ],
    3: [
      ['C32', 'Break-even with several products, stepped costs and charts'],
      ['C33', 'Differential cost; marginal and absorption costing in depth'],
    ],
    4: [
      ['C34', 'Pricing decisions and special orders'],
      ['C35', 'Make or buy, and subcontracting'],
      ['C36', 'Limiting factors and the best product mix'],
      ['C37', 'Replace, expand, shut down: choosing between plans'],
    ],
    5: [
      ['C38', 'Transfer prices: methods and goal congruence'],
      ['C39', 'Setting a transfer price, at home and abroad'],
    ],
    6: [
      ['C40', 'Variable overhead variances'],
      ['C41', 'Fixed overhead variances'],
      ['C42', 'Sales variances: value and margin'],
      ['C43', 'Reconciling profit, working back and reading variances'],
    ],
    7: [
      ['C44', 'Forecasts, budgets and the budget process'],
      ['C45', 'Flexible, functional and master budgets'],
    ],
    8: [
      ['C46', 'Divisions: DuPont analysis, ROI and residual income'],
      ['C47', 'Economic value added and the balanced scorecard'],
      ['C48', 'The learning curve'],
    ],
    9: [['C49', 'Responsibility centres and reports']],
    10: [
      ['C50', 'Decisions under certainty and uncertainty'],
      ['C51', 'Decisions under risk: expected values'],
      ['C52', 'Decision trees'],
    ],
  },
};
