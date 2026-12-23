/** C14.d3: theory. Short notes on two of standards 13 to 24, and one longer point. */
import { notesUnit, type Longer, type Note } from './C13.notes';

const NOTES: Note[] = [
  {
    name: 'CAS 15: Selling and distribution overheads',
    measure: 'It covers the cost of winning orders, and of moving goods from the time they are ready to leave until they reach the buyer. Cost after the sale, such as warranty, is estimated. A campaign with a lasting benefit is spread. Demurrage, detention charges, penalties and imputed cost stay out.',
    assign: 'A cost that can be traced goes to the product sold, and freight follows CAS 5. The rest is shared by cause and effect or by benefits received. It is shown as a separate head in the cost of sales, and may be called marketing overheads.',
    guide: ['CAS 15: cost of winning orders and of delivery; warranty estimated, campaigns spread', 'CAS 15: traced or shared by the two principles; a separate head in the cost of sales'],
  },
  {
    name: 'CAS 16: Depreciation and amortisation',
    measure: 'It covers the spreading of the cost of an asset, less its residual value, over its useful life. The charge starts when the asset is available for use, and the method follows the pattern of benefit. Extra depreciation from a revaluation and an impairment loss stay out of the cost of production.',
    assign: 'The charge goes to the cost object that uses the asset, or is shared by cause and effect or by benefits received. For the months in which an asset lies idle, it is an abnormal cost. If material, it is shown as a separate item of cost.',
    guide: ['CAS 16: cost less residual value over the useful life; revaluation and impairment left out', 'CAS 16: traced or shared; idle months are abnormal; a separate item if material'],
  },
  {
    name: 'CAS 17: Interest and financing charges',
    measure: 'It covers the cost of borrowed money: interest, bank fees and the finance part of a finance lease. A subsidy on interest is deducted. Penal interest, interest for investments and interest assumed on own capital are left out.',
    assign: 'Interest that is directly caused by building a qualifying asset joins the cost of that asset. Other interest is shared by cause and effect or by benefits received, for example by the funds each product uses. It is shown as a separate item of the cost of sales.',
    guide: ['CAS 17: cost of borrowing, net of subsidy; penal and imputed interest left out', 'CAS 17: qualifying asset or a separate item of the cost of sales'],
  },
  {
    name: 'CAS 19: Joint costs',
    measure: 'It covers the cost of a process from which two or more products come out together, up to the split-off point. The elements are measured as in the other standards. The value of scrap, net of its disposal cost, is deducted. Cost after split-off belongs to the product that caused it.',
    assign: 'Joint cost is shared by physical units, by net realisable value at split-off, or by technical estimates. A by-product is valued at its net realisable value or by a technical estimate, and this value reduces the joint cost. The statement shows the cost of each joint product and the value given to by-products.',
    guide: ['CAS 19: cost up to split-off, less net scrap; later cost to its own product', 'CAS 19: three methods of sharing; value of a by-product taken off'],
  },
  {
    name: 'CAS 21: Quality control',
    measure: 'It covers the cost of conformance to quality. This is prevention, such as training, and appraisal, such as inspection and tests. Repairing or replacing faulty goods is not in it. Finance cost, imputed cost, penalties and any abnormal part stay out.',
    assign: 'A cost that can be traced goes to its product. The rest is shared by benefits received, for example by the number of tests. If material, it is shown as a separate head.',
    guide: ['CAS 21: prevention and appraisal, and not the cost of defects', 'CAS 21: shared by benefits, such as tests; a separate head if material'],
  },
];

const LONGER: Longer[] = [
  {
    ask: 'How does CAS 24 treat net sales, by-products and scrap, and other income?',
    title: 'Revenue under CAS 24',
    points: [
      '**Net sales.** Revenue is taken at net sales realisation, after discounts and indirect taxes. A subsidy linked with the goods sold is a part of revenue from operations.',
      '**By-products and scrap.** What they bring, less further cost, is not added to the sales of the main goods. It reduces the cost of those goods.',
      '**Other income.** Dividends, rent and profit on the sale of an asset do not come from operations. They are left out of the profit as per cost accounts, and explain a part of the gap from the profit in the books.',
    ],
    guide: ['net sales realisation, after discounts and indirect taxes', 'by-products and scrap reduce the cost of the main goods', 'other income left out of the costing profit'],
  },
  {
    ask: 'How does CAS 18 treat research and development that improves a present product, that creates a distinctly new product, and that has no link with any product?',
    title: 'Research and development under CAS 18',
    points: [
      '**Improving a present product or process.** The cost is a part of the cost of production, because present output gains from it.',
      '**A distinctly new product.** If the work lasts for more than one period, its cost is collected. It is spread over the expected years of production once commercial output begins.',
      '**No link with a product.** The cost is not a part of any product cost. It is shown in the reconciliation statement.',
    ],
    guide: ['improvement of a present product: cost of production', 'new product: collected and spread after commercial output begins', 'no link: reconciliation statement only'],
  },
  {
    ask: 'How does CAS 14 treat pollution control cost of the present, clean-up cost of the future and the social cost of pollution?',
    title: 'Three kinds of pollution cost under CAS 14',
    points: [
      '**Present cost.** What the firm spends on control is recorded as it is incurred, at the cost of the resources used. Fines and damages are left out.',
      '**Future clean-up.** If law or a contract makes it reasonably certain, it is estimated now, by the pollution of each period. If it only may arise from a later law, it is not yet a cost.',
      '**Social cost.** This is harm borne by outsiders. It is hard to measure and stays out of general purpose cost statements.',
    ],
    guide: ['present cost: as incurred, without fines', 'future clean-up: estimated if reasonably certain', 'social cost: left out of general purpose cost statements'],
  },
];

export const notesOfC14 = notesUnit('C14', NOTES, LONGER);
