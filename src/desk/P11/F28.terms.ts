/** F28.d2: theory. The security and the covenants in a bank's offer, and a cross default clause. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { step, unitsFor } from './kit';

const unitOf = unitsFor('F28');

interface Firm {
  name: string;
  what: string;
  /** Bound by the fixed charge; written so that it can follow “the”. */
  fixed: string;
  /** Bound by the floating charge. */
  stock: string;
}
const FIRMS: Firm[] = [
  { name: 'Satpura Paper', what: 'makes writing paper', fixed: 'paper mill', stock: 'pulp and finished paper' },
  { name: 'Mandovi Boats', what: 'builds fishing boats', fixed: 'shipyard', stock: 'timber and engines' },
  { name: 'Ajmer Glass', what: 'makes bottles', fixed: 'furnace', stock: 'sand and bottles' },
  { name: 'Teesta Tea', what: 'packs tea', fixed: 'packing plant', stock: 'loose and packed tea' },
  { name: 'Vindhya Cables', what: 'makes electric cables', fixed: 'cable factory', stock: 'copper and cables' },
  { name: 'Kaveri Biscuits', what: 'bakes biscuits', fixed: 'bakery', stock: 'flour, sugar and biscuits' },
  { name: 'Chambal Tyres', what: 'makes tyres for tractors', fixed: 'tyre plant', stock: 'rubber and tyres' },
  { name: 'Lonar Ceramics', what: 'makes sinks and tiles', fixed: 'kiln', stock: 'clay and tiles' },
];

interface Case {
  clause: string;
  event: string;
  effect: string;
  ask: string;
  mark: string;
}
const CASES: ((f: Firm) => Case)[] = [
  (f) => ({
    clause: 'If the borrower defaults on any other debt, of whatever amount, this loan shall fall due at once.',
    event: `Two years later ${f.name} disputes a small bill for a leased van and pays it late.`,
    effect: `The clause names no lowest amount. If the late payment counts as a default on a debt, the bank may call back its whole loan, although ${f.name} has paid the bank on time. Other lenders with such clauses may follow.`,
    ask: 'It should have asked for a minimum amount, for some days of grace, and for an exception for bills in dispute.',
    mark: 'the small late payment may bring down the large loan',
  }),
  (f) => ({
    clause: 'If another lender calls back a debt of more than ₹ 2 crore, this loan shall fall due at once.',
    event: `Two years later ${f.name} breaks a covenant on a second loan of ₹ 6 crore. That lender has not called the loan back, and is ready to talk.`,
    effect: `The clause works only once the other lender **calls back** its loan. So the bank cannot act on this clause yet. This narrower form is also called **cross acceleration**. If the talks fail and the ₹ 6 crore is called back, the limit of ₹ 2 crore is passed, and both loans fall due.`,
    ask: 'It should get a written waiver from the second lender quickly, and tell the bank of the talks before it hears of them from others.',
    mark: 'nothing falls due until the other loan is called back, and then both do',
  }),
];

function build(rng: Rng): DeskSheet {
  const f = rng.pick(FIRMS);
  const c = rng.pick(CASES)(f);
  const cover = rng.pick([2, 2.5, 3]);
  return {
    prompt: {
      text: `${f.name} ${f.what}. A bank offers it a loan on these terms:\n- a fixed charge on the ${f.fixed}, and a floating charge on the stock of ${f.stock};\n- the company shall insure all buildings and send in its accounts every quarter;\n- the company shall not sell the ${f.fixed} or pledge it to another lender;\n- profit before interest and tax shall be at least ${cover} times the interest;\n- “${c.clause}”\n\n(a) Explain the two kinds of charge, and why the bank wants one of each. (3 marks)\n(b) Name the kind of each of the three covenants, and say what each does for the bank. (2 marks)\n(c) ${c.event} What does the last clause mean for the company? Say also what it should have asked for at the start, or what it should do now. (2 marks)`,
    },
    conventions: ['No figures are needed. Another sound point, with its reason, earns the mark as well.'],
    checkpoints: [],
    answer: [
      {
        text: [
          '**(a) The two charges**',
          `1. **Fixed charge.** It binds a named asset, here the ${f.fixed}, from the first day. ${f.name} goes on using it, but may not sell it without the consent of the bank.`,
          `2. **Floating charge.** It covers a changing group of assets, here the stock of ${f.stock}. The company may buy, use and sell stock as usual. On a default the charge **crystallises**: it settles on the stock that is there at that moment.`,
          `3. **Why both.** The ${f.fixed} stays in place, so a fixed charge suits it and gives strong security. A fixed charge on stock would stop trade. The floating charge leaves the company free, but it is weaker, since the stock may be low when trouble comes.`,
          '',
          'Both charges have to be registered with the Registrar of Companies. A liquidator does not take an unregistered charge into account.',
        ].join('\n'),
      },
      {
        text: [
          '**(b) The three covenants**',
          '- **Insurance and accounts: positive covenants.** The company must do something. Insurance keeps up the value of the security, and the accounts let the bank see trouble early.',
          `- **No sale and no pledge: a negative covenant.** The company must not do something. The ${f.fixed} stays in place, and no other lender gets a claim on it.`,
          `- **Cover of ${cover} times: a financial covenant.** It sets a level for a ratio. If profit falls, the covenant is broken long before interest goes unpaid, and the bank can step in.`,
        ].join('\n'),
      },
      { text: ['**(c) The last clause: cross default**', 'The clause ties this loan to what happens on other debts.', c.effect, '', `**What to do.** ${c.ask}`].join('\n') },
    ],
    guide: [
      step(1, 'Part (a): fixed charge: a named asset, bound at once, no free sale'),
      step(1, 'Part (a): floating charge: a changing group, free to use, settles on a default'),
      step(1, 'Part (a): why the plant suits the one and the stock the other'),
      step(1, 'Part (b): positive, negative and financial covenants named correctly'),
      step(1, 'Part (b): the use of each to the bank'),
      step(1, `Part (c): cross default explained: ${c.mark}`),
      step(1, 'Part (c): a sensible step for the company'),
    ],
    watch: [
      '“Positive” means a duty to act. It does not mean that the covenant is good for the borrower.',
      'Read the cross default clause word by word. Its limit, and the event that sets it off, decide the answer.',
      'Do not write that stock under a floating charge may not be sold.',
    ],
  };
}

const verify = (s: DeskSheet): boolean => {
  const f = FIRMS.find((x) => s.prompt.text.startsWith(x.name));
  const text = s.answer.map((a) => a.text).join('\n');
  const cover = /at least ([\d.]*\d) times/.exec(s.prompt.text)?.[1];
  return f !== undefined && s.guide.reduce((sum, g) => sum + g.marks, 0) === 7 && s.checkpoints.length === 0 && [f.fixed, f.stock, `Cover of ${cover} times`].every((w) => text.includes(w));
};

export const termsUnit = unitOf(2, 'The terms of a bank loan', 'Theory: fixed and floating charge, three kinds of covenant, and a cross default clause at work', { build, verify });
