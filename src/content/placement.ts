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
  P06: {
    1: [
      ['A29', 'Accounting frameworks, principles, and capital against revenue'],
      ['A30', 'Accounting cycle, codes of accounts, journal, ledger and trial balance'],
      ['A31', 'Cash book, and bank reconciliation with an amended cash book'],
      ['A32', 'Rectification of errors: suspense account and effect on profit'],
      ['A33', 'Depreciation and amortisation: changes, disposals and part years'],
      ['A34', 'Bad debts and provisions, with discount on debtors and creditors'],
    ],
    2: [
      ['A35', 'Bills of exchange: renewal, retirement, accommodation and insolvency'],
      ['A36', 'Consignment: invoice price, losses and commission'],
      ['A37', 'Joint venture: every method of keeping the accounts'],
    ],
    3: [
      ['A38', 'Final accounts of a trader or manufacturer with adjustments'],
      ['A39', 'Not-for-profit organisations: all three statements'],
      ['A40', 'Incomplete records: profit from statements of affairs'],
      ['A41', 'Incomplete records: building the final accounts'],
    ],
    4: [
      ['A42', 'Partnership: appropriation, capitals, guarantee and past adjustments'],
      ['A43', 'Goodwill, and admission of a partner'],
      ['A44', 'Retirement of a partner'],
      ['A45', 'Death of a partner, and joint life policy'],
      ['A46', 'Dissolution of a firm, and insolvency of partners'],
      ['A47', 'Piecemeal distribution of cash'],
      ['A48', 'Amalgamation of firms'],
      ['A49', 'Conversion or sale of a firm to a company'],
      ['A50', 'Accounts of a limited liability partnership'],
    ],
    5: [
      ['A51', 'Lease accounting under AS 19, compared with Ind AS 116'],
    ],
    6: [
      ['A52', 'Dependent branches: debtors, stock and debtors, and final accounts systems'],
      ['A53', 'Independent branches and foreign branches'],
      ['A54', 'Departmental accounts and transfers between departments'],
    ],
    7: [
      ['A55', 'Insurance claim for loss of stock'],
      ['A56', 'Insurance claim for loss of profit'],
    ],
    8: [
      ['A57', 'Hire purchase: cash price, interest and the accounts of both parties'],
      ['A58', 'Repossession, hire purchase trading, and instalment sales'],
    ],
    9: [
      ['A59', 'GAAP, accounting standards and Ind AS; AS 1 on accounting policies'],
      ['A60', 'AS 10: property, plant and equipment'],
      ['A61', 'AS 11: changes in foreign exchange rates'],
      ['A62', 'AS 12: government grants'],
      ['A63', 'AS 16: borrowing costs'],
      ['A64', 'AS 22: taxes on income'],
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
  P10: {
    1: [
      ['A65', 'Issue of shares: applications, calls, forfeiture and reissue'],
      ['A66', 'Rights issue, bonus issue and sweat equity'],
      ['A67', 'Employee stock options and stock purchase schemes'],
      ['A68', 'Buy-back of shares'],
      ['A69', 'Redemption of preference shares'],
      ['A70', 'Debentures: every kind of issue, interest and discount'],
      ['A71', 'Redemption of debentures'],
      ['A72', 'Underwriting of shares and debentures'],
    ],
    2: [
      ['A73', 'Statement of Profit and Loss under Schedule III'],
      ['A74', 'Balance Sheet under Schedule III, with its notes'],
      ['A75', 'Division II of Schedule III, for companies on Ind AS'],
    ],
    3: [
      ['A76', 'Cash flows under AS 3 and Ind AS 7: what goes where'],
      ['A77', 'Cash flow statement of a company'],
    ],
    4: [
      ['A78', 'Final accounts of a banking company'],
      ['A79', 'Bank assets: income recognition, provisions and capital'],
      ['A80', 'Accounts of an electricity company'],
      ['A81', 'Accounts of a general insurance company'],
      ['A82', 'Accounts of a life insurance company'],
    ],
    5: [
      ['A83', 'Conceptual framework, and presentation under Ind AS 1'],
      ['A84', 'Inventories: Ind AS 2 and AS 2'],
      ['A85', 'Events after the reporting period: Ind AS 10 and AS 4'],
      ['A86', 'Employee benefits: Ind AS 19 and AS 15'],
      ['A87', 'Earnings per share: Ind AS 33 and AS 20'],
      ['A88', 'Provisions and contingencies: Ind AS 37 and AS 29'],
    ],
    6: [
      ['U01', 'Auditing: nature, scope, aims and kinds'],
      ['U02', 'Standards on Auditing'],
      ['U03', 'Engagement, audit programme, documents and evidence'],
      ['U04', 'Audit risk, internal control and internal check'],
      ['U05', 'Internal audit, and internal financial controls'],
      ['U06', 'Sampling, techniques and analytical procedures'],
      ['U07', 'Technology in audit, and the audit trail'],
    ],
    7: [
      ['U08', 'Who may be an auditor: eligibility and disqualification'],
      ['U09', 'Appointing, rotating, paying and removing the auditor'],
      ['U10', 'Rights, duties and liabilities of the auditor'],
      ['U11', 'Branch audit, joint audit and the audit committee'],
      ['U12', 'Cost audit'],
      ['U13', 'Secretarial audit'],
      ['U14', 'Audit of income and expenses'],
      ['U15', 'Audit of inventory and of property, plant and equipment'],
      ['U16', 'Audit of other assets, liabilities and equity'],
      ['U17', 'The audit report, and modified opinions'],
      ['U18', 'Reporting under the Companies Act, and CARO'],
      ['U19', 'Reporting on internal financial controls, and the NFRA'],
    ],
    8: [
      ['U20', 'Audit of schools, hospitals and hotels'],
      ['U21', 'Audit of banks'],
      ['U22', 'Audit of co-operative societies and local bodies'],
    ],
  },
  P11: {
    1: [
      ['F01', 'Financial management: goals, functions and the finance head'],
      ['F02', 'Time value of money, and growth rates'],
      ['F03', 'Risk, return and the capital asset pricing model'],
    ],
    2: [
      ['F04', 'Reserve Bank, banks, NBFCs, insurers and pension funds'],
      ['F05', 'Alternative investment funds, and the rules of SEBI'],
      ['F06', 'Capital market: instruments and ways to issue them'],
      ['F07', 'Trading, depositories, insider trading and credit rating'],
      ['F08', 'Money market and its instruments'],
    ],
    3: [
      ['F09', 'Comparative and common-size statements, and trends'],
      ['F10', 'Ratios: meaning, working and reading'],
      ['F11', 'Statements built from ratios'],
      ['F12', 'Financial scores: Altman, Beneish and Piotroski'],
      ['F13', 'Fund flow statement'],
      ['F14', 'Cash flow statement and its analysis'],
    ],
    4: [
      ['F15', 'Sources of finance, and money for a start-up'],
      ['F16', 'Cost of debt, preference shares, equity and retained earnings'],
      ['F17', 'Weighted average and marginal cost of capital'],
    ],
    5: [
      ['F18', 'Capital budgeting: the process and the cash flows'],
      ['F19', 'Payback and accounting rate of return'],
      ['F20', 'NPV, IRR, profitability index and discounted payback'],
      ['F21', 'Choosing projects: conflicts, rationing, lives and hurdle rates'],
    ],
    6: [
      ['F22', 'Working capital: policy, operating cycle and cash cycle'],
      ['F23', 'Estimating the working capital needed'],
      ['F24', 'Managing receivables and payables'],
      ['F25', 'Managing inventory'],
      ['F26', 'Managing cash: motives and models'],
      ['F27', 'Financing working capital: bank limits, commercial paper and exports'],
    ],
    7: [
      ['F28', 'Capital stack, collateral and covenants'],
      ['F29', 'Capital structure theories'],
      ['F30', 'Leverage and EBIT-EPS analysis'],
      ['F31', 'Dividend decisions and theories'],
    ],
    8: [
      ['D01', 'Data: nature, kinds, digitisation and use in decisions'],
      ['D02', 'Doubting data, and using it ethically'],
    ],
    9: [
      ['D03', 'Data processing and organisation'],
      ['D04', 'Data cleaning and validation'],
    ],
    10: [
      ['D05', 'Presenting data: purpose, architecture and dashboards'],
      ['D06', 'Choosing and reading charts, and the tools'],
    ],
    11: [
      ['D07', 'Data analysis and data mining'],
      ['D08', 'Analytics and model building'],
      ['D09', 'XBRL, cloud, business intelligence, AI and automation'],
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
