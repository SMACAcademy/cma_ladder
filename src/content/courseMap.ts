/**
 * The whole qualification under Syllabus 2022: three levels, their groups, 22 papers and 231 modules with the study
 * weight of each. The facts (paper names, module names, weights) follow the institute's published syllabus structure;
 * checked on 23 December 2026. A weight given to several modules together is kept as one block, never split by guess.
 */
export type LevelId = 'foundation' | 'intermediate' | 'final';
export type GroupId = 'F' | 'I' | 'II' | 'III' | 'IV';

export type PaperId =
  | 'P01' | 'P02' | 'P03' | 'P04'
  | 'P05' | 'P06' | 'P07' | 'P08' | 'P09' | 'P10' | 'P11' | 'P12'
  | 'P13' | 'P14' | 'P15' | 'P16' | 'P17' | 'P18' | 'P19' | 'P20A' | 'P20B' | 'P20C';

/** Modules that carry one weight between them. */
export interface WeightBlock {
  weight: number;
  modules: readonly (readonly [no: number, title: string])[];
}

export interface PaperSection {
  id: string;
  title: string;
  weight: number;
  blocks: readonly WeightBlock[];
}

export interface Paper {
  id: PaperId;
  /** As printed: "5", "20A". */
  number: string;
  code: string;
  title: string;
  level: LevelId;
  group: GroupId;
  /** One of three papers a Final student picks from. */
  elective?: true;
  sections: readonly PaperSection[];
}

export const PAPER_IDS = [
  'P01', 'P02', 'P03', 'P04', 'P05', 'P06', 'P07', 'P08', 'P09', 'P10', 'P11', 'P12',
  'P13', 'P14', 'P15', 'P16', 'P17', 'P18', 'P19', 'P20A', 'P20B', 'P20C',
] as const satisfies readonly PaperId[];

const b = (weight: number, ...modules: (readonly [number, string])[]): WeightBlock => ({ weight, modules });
const s = (id: string, title: string, weight: number, ...blocks: WeightBlock[]): PaperSection => ({ id, title, weight, blocks });

export const PAPERS: readonly Paper[] = [
  // Foundation
  {
    id: 'P01', number: '1', code: 'FBLC', title: 'Fundamentals of Business Laws and Business Communication', level: 'foundation', group: 'F',
    sections: [
      s('A', 'Fundamentals of Business Laws', 80,
        b(10, [1, 'Introduction to law and the legal system']),
        b(30, [2, 'Indian Contract Act, 1872']),
        b(20, [3, 'Sale of Goods Act, 1930']),
        b(20, [4, 'Negotiable Instruments Act, 1881'])),
      s('B', 'Business Communication', 20, b(20, [5, 'Business communication'])),
    ],
  },
  {
    id: 'P02', number: '2', code: 'FFCA', title: 'Fundamentals of Financial and Cost Accounting', level: 'foundation', group: 'F',
    sections: [
      s('A', 'Fundamentals of Financial Accounting', 70,
        b(30, [1, 'Accounting fundamentals']),
        b(15, [2, 'Accounting for special transactions']),
        b(25, [3, 'Preparation of final accounts'])),
      s('B', 'Fundamentals of Cost Accounting', 30, b(30, [4, 'Fundamentals of cost accounting'])),
    ],
  },
  {
    id: 'P03', number: '3', code: 'FBMS', title: 'Fundamentals of Business Mathematics and Statistics', level: 'foundation', group: 'F',
    sections: [
      s('A', 'Fundamentals of Business Mathematics', 40,
        b(15, [1, 'Arithmetic']),
        b(20, [2, 'Algebra']),
        b(5, [3, 'Calculus: application in business'])),
      s('B', 'Fundamentals of Business Statistics', 60,
        b(5, [4, 'Statistical representation of data']),
        b(15, [5, 'Measures of central tendency and dispersion']),
        b(15, [6, 'Correlation and regression']),
        b(15, [7, 'Probability']),
        b(10, [8, 'Index numbers and time series'])),
    ],
  },
  {
    id: 'P04', number: '4', code: 'FBEM', title: 'Fundamentals of Business Economics and Management', level: 'foundation', group: 'F',
    sections: [
      s('A', 'Fundamentals of Business Economics', 70,
        b(15, [1, 'Basic concepts']),
        b(20, [2, 'Forms of market']),
        b(20, [3, 'Money and banking']),
        b(15, [4, 'Economic and business environment'])),
      s('B', 'Fundamentals of Management', 30, b(30, [5, 'Fundamentals of management'])),
    ],
  },

  // Intermediate, Group I
  {
    id: 'P05', number: '5', code: 'BLE', title: 'Business Laws and Ethics', level: 'intermediate', group: 'I',
    sections: [
      s('A', 'Commercial Laws', 30,
        b(5, [1, 'Introduction to law and the legal system in India']),
        b(10, [2, 'Indian Contract Act, 1872']),
        b(5, [3, 'Sale of Goods Act, 1930']),
        b(5, [4, 'Negotiable Instruments Act, 1881']),
        b(5, [5, 'Indian Partnership Act, 1932'], [6, 'Limited Liability Partnership Act, 2008'])),
      s('B', 'Industrial Laws', 15,
        b(10, [7, 'Factories Act, 1948'], [8, 'Payment of Gratuity Act, 1972'], [9, 'Employees Provident Fund and Miscellaneous Provisions Act, 1952'], [10, 'Employees State Insurance Act, 1948']),
        b(5, [11, 'The Code on Wages, 2019'])),
      s('C', 'Corporate Laws', 40, b(40, [12, 'Companies Act, 2013'])),
      s('D', 'Business Ethics', 15, b(15, [13, 'Business ethics and emotional intelligence'])),
    ],
  },
  {
    id: 'P06', number: '6', code: 'FA', title: 'Financial Accounting', level: 'intermediate', group: 'I',
    sections: [
      s('A', 'Accounting Fundamentals', 15, b(15, [1, 'Accounting fundamentals'])),
      s('B', 'Accounting for Special Transactions', 10, b(10, [2, 'Bills of exchange, consignment and joint venture'])),
      s('C', 'Preparation of Financial Statements', 20, b(20, [3, 'Final accounts: commercial, not-for-profit and incomplete records'])),
      s('D', 'Partnership Accounting', 20, b(20, [4, 'Partnership accounting'])),
      s('E', 'Lease, Branch and Departmental Accounts etc.', 15,
        b(15, [5, 'Lease accounting'], [6, 'Branch (including foreign branch) and departmental accounts'], [7, 'Insurance claim for loss of stock and loss of profit'], [8, 'Hire purchase and instalment sale'])),
      s('F', 'Accounting Standards', 20, b(20, [9, 'Accounting standards'])),
    ],
  },
  {
    id: 'P07', number: '7', code: 'DITX', title: 'Direct and Indirect Taxation', level: 'intermediate', group: 'I',
    sections: [
      s('A', 'Direct Taxation', 50,
        b(10, [1, 'Basics of the Income-tax Act']),
        b(25, [2, 'Heads of income']),
        b(15, [3, 'Total income and tax liability of individuals and HUF'])),
      s('B', 'Indirect Taxation', 50,
        b(5, [4, 'Concept of indirect taxes']),
        b(35, [5, 'Goods and Services Tax (GST) laws']),
        b(10, [6, 'Customs Act and rules'])),
    ],
  },
  {
    id: 'P08', number: '8', code: 'CA', title: 'Cost Accounting', level: 'intermediate', group: 'I',
    sections: [
      s('A', 'Introduction to Cost Accounting', 40,
        b(5, [1, 'Introduction to cost accounting']),
        b(15, [2, 'Cost ascertainment: elements of cost']),
        b(10, [3, 'Cost Accounting Standards (CAS 1 to CAS 24)']),
        b(10, [4, 'Cost book keeping'])),
      s('B', 'Methods of Costing', 30, b(30, [5, 'Methods of costing'])),
      s('C', 'Cost Accounting Techniques', 30, b(30, [6, 'Cost accounting techniques'])),
    ],
  },

  // Intermediate, Group II
  {
    id: 'P09', number: '9', code: 'OMSM', title: 'Operations Management and Strategic Management', level: 'intermediate', group: 'II',
    sections: [
      s('A', 'Operations Management', 60,
        b(5, [1, 'Introduction to operations management']),
        b(5, [2, 'Operations planning']),
        b(5, [3, 'Designing of operational system and control']),
        b(20, [4, 'Production planning and control']),
        b(5, [5, 'Productivity management and quality management']),
        b(15, [6, 'Project management']),
        b(5, [7, 'Economics of maintenance and spares management'])),
      s('B', 'Strategic Management', 40,
        b(10, [8, 'Introduction to strategic management']),
        b(10, [9, 'Strategic analysis and strategic planning']),
        b(10, [10, 'Formulation and implementation of strategy']),
        b(10, [11, 'Digital strategy'])),
    ],
  },
  {
    id: 'P10', number: '10', code: 'CAA', title: 'Corporate Accounting and Auditing', level: 'intermediate', group: 'II',
    sections: [
      s('A', 'Corporate Accounting', 50,
        b(10, [1, 'Accounting for shares and debentures']),
        b(10, [2, 'Statement of profit and loss and balance sheet (Schedule III)']),
        b(10, [3, 'Cash flow statement']),
        b(10, [4, 'Accounts of banking, electricity and insurance companies']),
        b(10, [5, 'Accounting standards'])),
      s('B', 'Auditing', 50,
        b(10, [6, 'Basic concepts of auditing']),
        b(30, [7, 'Audit under the Companies Act, 2013']),
        b(10, [8, 'Auditing of different types of undertakings'])),
    ],
  },
  {
    id: 'P11', number: '11', code: 'FMDA', title: 'Financial Management and Business Data Analytics', level: 'intermediate', group: 'II',
    sections: [
      s('A', 'Financial Management', 80,
        b(5, [1, 'Fundamentals of financial management']),
        b(10, [2, 'Institutions and instruments in financial markets']),
        b(15, [3, 'Tools for financial analyses']),
        b(10, [4, 'Sources of finance and cost of capital']),
        b(15, [5, 'Capital budgeting']),
        b(15, [6, 'Working capital management']),
        b(10, [7, 'Financing decision of a firm'])),
      s('B', 'Business Data Analytics', 20,
        b(5, [8, 'Introduction to data science for business decision-making']),
        b(5, [9, 'Data processing, organisation, cleaning and validation']),
        b(5, [10, 'Data presentation: visualisation and graphs']),
        b(5, [11, 'Data analysis and modelling'])),
    ],
  },
  {
    id: 'P12', number: '12', code: 'MA', title: 'Management Accounting', level: 'intermediate', group: 'II',
    sections: [
      s('A', 'Introduction to Management Accounting', 5, b(5, [1, 'Introduction to management accounting'])),
      s('B', 'Activity Based Costing', 10, b(10, [2, 'Activity based costing'])),
      s('C', 'Decision Making Tools', 30,
        b(30, [3, 'Marginal costing'], [4, 'Marginal costing in short-term decisions'], [5, 'Transfer pricing'])),
      s('D', 'Standard Costing and Variance Analysis', 15, b(15, [6, 'Standard costing and variance analysis'])),
      s('E', 'Forecasting, Budgeting and Budgetary Control', 15, b(15, [7, 'Forecasting, budgeting and budgetary control'])),
      s('F', 'Divisional Performance Measurement', 10, b(10, [8, 'Divisional performance measurement'])),
      s('G', 'Responsibility Accounting', 5, b(5, [9, 'Responsibility accounting'])),
      s('H', 'Decision Theory', 10, b(10, [10, 'Decision theory'])),
    ],
  },

  // Final, Group III
  {
    id: 'P13', number: '13', code: 'CEL', title: 'Corporate and Economic Laws', level: 'final', group: 'III',
    sections: [
      s('A', 'Corporate Laws', 60,
        b(40, [1, 'The Companies Act, 2013']),
        b(10, [2, 'Insolvency and Bankruptcy Code, 2016']),
        b(10, [3, 'Corporate governance, social responsibility and sustainability'])),
      s('B', 'Economic Laws and Regulations', 40,
        b(10, [4, 'SEBI laws and regulations']),
        b(5, [5, 'The Competition Act, 2002']),
        b(5, [6, 'Foreign Exchange Management Act, 1999']),
        b(5, [7, 'Laws for the banking sector'], [8, 'Laws for the insurance sector']),
        b(5, [9, 'Legal provisions for the MSME sector']),
        b(5, [10, 'Laws on cyber security and data privacy']),
        b(5, [11, 'Laws on anti-money laundering'])),
    ],
  },
  {
    id: 'P14', number: '14', code: 'SFM', title: 'Strategic Financial Management', level: 'final', group: 'III',
    sections: [
      s('A', 'Investment Decisions', 25,
        b(10, [1, 'Investment decisions, project planning and control']),
        b(10, [2, 'Evaluation of risky proposals']),
        b(5, [3, 'Leasing decisions'], [4, 'Securitisation'])),
      s('B', 'Security Analysis and Portfolio Management', 35,
        b(5, [5, 'Introduction to security analysis']),
        b(15, [6, 'Equity and bond valuation and evaluation of performance'], [7, 'Mutual funds']),
        b(15, [8, 'Portfolio theory and practice'], [9, 'Asset pricing theories'], [10, 'Portfolio performance evaluation and revision'], [11, 'Efficient market hypothesis'])),
      s('C', 'Financial Risk Management', 20,
        b(20, [12, 'Risks in the financial market'], [13, 'Financial derivatives for risk management'])),
      s('D', 'International Financial Management', 15,
        b(5, [14, 'The international financial environment']),
        b(10, [15, 'Foreign exchange market'], [16, 'Foreign exchange risk management'])),
      s('E', 'Digital Finance', 5, b(5, [17, 'Digital finance'])),
    ],
  },
  {
    id: 'P15', number: '15', code: 'DIT', title: 'Direct Tax Laws and International Taxation', level: 'final', group: 'III',
    sections: [
      s('A', 'Direct Tax Laws', 60,
        b(60,
          [1, 'Assessment of income and tax liability of various entities'],
          [2, 'Tax management, return and assessment procedure'],
          [3, 'Grievance redressal'],
          [4, 'Penalties and prosecutions'],
          [5, 'Business restructuring'],
          [6, 'Different aspects of tax planning'],
          [7, 'CBDT and other authorities'],
          [8, 'E-commerce transactions and liability in special cases'],
          [9, 'Income Computation and Disclosure Standards (ICDS)'],
          [10, 'Black Money Act, 2015'],
          [11, 'Case study'])),
      s('B', 'International Taxation', 40,
        b(40, [12, 'Double taxation relief and avoidance agreements'], [13, 'Transfer pricing'], [14, 'General Anti-Avoidance Rules (GAAR)'])),
    ],
  },
  {
    id: 'P16', number: '16', code: 'SCM', title: 'Strategic Cost Management', level: 'final', group: 'III',
    sections: [
      s('A', 'Strategic Cost Management for Decision Making', 60,
        b(5, [1, 'Introduction to strategic cost management']),
        b(5, [2, 'Quality cost management']),
        b(25, [3, 'Decision making techniques']),
        b(10, [4, 'Activity based management and just in time (JIT)']),
        b(15, [5, 'Evaluating performance'])),
      s('B', 'Quantitative Techniques in Decision Making', 40,
        b(15, [6, 'Linear programming'], [7, 'Transportation'], [8, 'Assignment']),
        b(15, [9, 'Game theory'], [10, 'Simulation'], [11, 'Network analysis: PERT and CPM'], [12, 'Learning curve']),
        b(10, [13, 'Business application of maxima and minima'], [14, 'Business forecasting: time series and regression'], [15, 'Introduction to tools for data analytics'])),
    ],
  },

  // Final, Group IV
  {
    id: 'P17', number: '17', code: 'CMAD', title: 'Cost and Management Audit', level: 'final', group: 'IV',
    sections: [
      s('A', 'Cost Audit', 50,
        b(5, [1, 'Basics of cost audit']),
        b(10, [2, 'Companies (Cost Records and Audit) Rules, 2014']),
        b(10, [3, 'Cost auditor']),
        b(10, [4, 'Overview of Cost Accounting Standards and GACAP'], [5, 'Cost auditing and assurance standards']),
        b(5, [6, 'Cost audit programme']),
        b(5, [7, 'Cost audit documentation, process and execution']),
        b(5, [8, 'Preparation and filing of the cost audit report'])),
      s('B', 'Management Audit', 25,
        b(5, [9, 'Basics of management audit']),
        b(5, [10, 'Management reporting issues and analysis']),
        b(5, [11, 'Management audit in different functions']),
        b(5, [12, 'Evaluation of corporate image']),
        b(5, [13, 'Information systems security audit'])),
      s('C', 'Internal Control, Internal Audit, Operational Audit and Related Issues', 15,
        b(5, [14, 'Internal control and internal audit']),
        b(5, [15, 'Operational audit, and internal audit under the Companies Act, 2013']),
        b(5, [16, 'Audit of different service organisations'])),
      s('D', 'Forensic Audit and Anti-Money Laundering', 10, b(5, [17, 'Forensic audit']), b(5, [18, 'Anti-money laundering'])),
    ],
  },
  {
    id: 'P18', number: '18', code: 'CFR', title: 'Corporate Financial Reporting', level: 'final', group: 'IV',
    sections: [
      s('A', 'Indian Accounting Standards', 25, b(25, [1, 'Specific accounting standards'])),
      s('B', 'Valuation of Shares, Financial Instruments and NBFCs', 15,
        b(15, [2, 'Valuation of shares, goodwill and other assets'], [3, 'Accounting of financial instruments'], [4, 'NBFCs: provisioning norms, accounting and reporting'])),
      s('C', 'Business Combination and Restructuring', 20, b(20, [5, 'Accounting for business combinations and restructuring'])),
      s('D', 'Consolidated and Separate Financial Statements', 20, b(20, [6, 'Consolidated and separate financial statements'])),
      s('E', 'Recent Developments in Financial Reporting', 10, b(10, [7, 'Recent developments in financial reporting'])),
      s('F', 'Government Accounting in India', 10, b(10, [8, 'Government accounting in India'])),
    ],
  },
  {
    id: 'P19', number: '19', code: 'ITLP', title: 'Indirect Tax Laws and Practice', level: 'final', group: 'IV',
    sections: [
      s('A', 'Goods and Services Tax Act and Rules', 70,
        b(70,
          [1, 'Supply under GST: a refresher'],
          [2, 'Time of supply (advanced)'],
          [3, 'Place of supply'],
          [4, 'Valuation (advanced)'],
          [5, 'Input tax credit (advanced)'],
          [6, 'Zero-rated supplies and deemed exports'],
          [7, 'TDS and TCS under GST'],
          [8, 'E-way bill'],
          [9, 'GST refunds: inverted duty and zero-rated supplies'],
          [10, 'GST returns'],
          [11, 'Accounts and records'],
          [12, 'GST annual return and reconciliation'],
          [13, 'Transition to GST'],
          [14, 'Dispute resolution under GST'],
          [15, 'Inspection, search, seizure, arrest and prosecution'],
          [16, 'Anti-profiteering'],
          [17, 'Walkthrough of the GSTN portal'])),
      s('B', 'Customs Act and Rules', 30,
        b(30,
          [18, 'Valuation and related party transactions'],
          [19, 'Customs procedures: baggage, courier and post'],
          [20, 'Manufacture in bond'],
          [21, 'Duty drawback'],
          [22, 'Import of goods at concessional rate of duty'],
          [23, 'Remission of duties'],
          [24, 'Refund'],
          [25, 'Trade facilitation measures'],
          [26, 'Export promotion schemes under the Foreign Trade Policy'],
          [27, 'Special Economic Zone scheme'])),
    ],
  },
  {
    id: 'P20A', number: '20A', code: 'SPMBV', title: 'Strategic Performance Management and Business Valuation', level: 'final', group: 'IV', elective: true,
    sections: [
      s('A', 'Strategic Performance Management', 50,
        b(10, [1, 'Introduction to performance management']),
        b(15, [2, 'Performance measurement, evaluation and improvement tools']),
        b(10, [3, 'Economic efficiency of the firm: performance analysis']),
        b(15, [4, 'Enterprise risk management'])),
      s('B', 'Business Valuation', 50,
        b(5, [5, 'Fundamentals of business valuation']),
        b(5, [6, 'Laws and compliance in business valuation']),
        b(10, [7, 'Business valuation methods and approaches']),
        b(15, [8, 'Valuation of assets and liabilities']),
        b(15, [9, 'Valuation in mergers and acquisitions'])),
    ],
  },
  {
    id: 'P20B', number: '20B', code: 'RMBI', title: 'Risk Management in Banking and Insurance', level: 'final', group: 'IV', elective: true,
    sections: [
      s('A', 'Risk Management in Banking', 60,
        b(5, [1, 'Introduction to risk management']),
        b(15, [2, 'Interest rate risk and market risk']),
        b(15, [3, 'Credit risk and liquidity risk']),
        b(10, [4, 'Sovereign risk and insolvency risk']),
        b(15, [5, 'Operational risk and off-balance sheet risk'])),
      s('B', 'Risk Management in Insurance', 40,
        b(10, [6, 'Introduction to insurance business']),
        b(15, [7, 'Insurance intermediaries, general and health insurance']),
        b(15, [8, 'Managing risk in insurance business'])),
    ],
  },
  {
    id: 'P20C', number: '20C', code: 'ENTS', title: 'Entrepreneurship and Start Up', level: 'final', group: 'IV', elective: true,
    sections: [
      s('A', 'Entrepreneurial Skill Sets', 15, b(15, [1, 'Entrepreneurial skill sets'])),
      s('B', 'The Entrepreneurial Eco-system', 15, b(15, [2, 'The entrepreneurial eco-system'])),
      s('C', 'Idea to Action', 15, b(15, [3, 'Idea to action'])),
      s('D', 'Value Addition', 15, b(15, [4, 'Value addition'])),
      s('E', 'Scale up', 10, b(10, [5, 'Scaling up and stabilising a sustainable business'])),
      s('F', 'Risk Management Strategies', 10, b(10, [6, 'Risk management strategies'])),
      s('G', 'Leadership', 10, b(10, [7, 'Leadership'])),
      s('H', 'Types of New Age Business', 10, b(10, [8, 'Types of new age business'])),
    ],
  },
];
