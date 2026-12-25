/** V37: three answers of a price to good news on Day 0: at once, too slowly, and too far. */
const [X0, NEWS, END] = [70, 160, 345];
/** Price before and after the news, as in the lesson. */
export const STEP = { before: 240, after: 258 } as const;
const y = (price: number) => 160 - (price - STEP.before) * 5;
const [low, high] = [y(STEP.before), y(STEP.after)];
const text = (px: number, py: number, words: string, extra = '') => `<text x="${px}" y="${py}"${extra}>${words}</text>`;
const [middle, end, bold] = [' text-anchor="middle"', ' text-anchor="end"', ' font-weight="700"'];

export const answersToNews =
  '<svg viewBox="0 0 360 236" role="img" xmlns="http://www.w3.org/2000/svg">' +
  `<g fill="none" stroke="currentColor"><path d="M${X0} 26V200H${END}" stroke-width="1.5"/><path d="M${NEWS} 40V200" stroke-width="1" stroke-dasharray="3 4" stroke-opacity="0.45"/><path d="M${X0} ${low}H${NEWS}V${high}H${END}" stroke-width="2.5"/><path d="M${NEWS} ${low}L300 ${high}" stroke-width="1.5" stroke-dasharray="6 4"/><path d="M${NEWS} ${high}V40L270 ${high}" stroke-width="1.5" stroke-dasharray="2 3"/></g>` +
  `<g fill="currentColor" font-size="12">${text(8, 18, 'Price of the share')}${text(X0 - 8, low + 4, `₹ ${STEP.before}`, end)}${text(X0 - 8, high + 4, `₹ ${STEP.after}`, end)}${text(NEWS, 218, 'News on Day 0', middle)}${text(300, 218, 'Days')}${text(182, 38, 'Too far, then back')}${text(282, 62, 'At once', bold)}${text(262, 122, 'Too slowly')}</g></svg>`;
