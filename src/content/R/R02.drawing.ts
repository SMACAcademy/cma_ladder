/** R02: futures prices above and below the spot price run towards it until the day of delivery. */
const [X0, END, SPOT] = [40, 316, 112];
const text = (px: number, py: number, words: string, extra = '') => `<text x="${px}" y="${py}"${extra}>${words}</text>`;
const [middle, bold] = [' text-anchor="middle"', ' font-weight="700"'];

export const meetingAtTheEnd =
  '<svg viewBox="0 0 360 216" role="img" xmlns="http://www.w3.org/2000/svg">' +
  `<g fill="none" stroke="currentColor"><path d="M${X0} 24V184H346" stroke-width="1.5"/><path d="M${END} 40V184" stroke-width="1" stroke-dasharray="3 4" stroke-opacity="0.45"/><path d="M${X0} ${SPOT}H${END}" stroke-width="2.5"/><path d="M${X0} 56L${END} ${SPOT}" stroke-width="2" stroke-dasharray="7 4"/><path d="M${X0} 168L${END} ${SPOT}" stroke-width="2" stroke-dasharray="2 4"/></g>` +
  `<circle cx="${END}" cy="${SPOT}" r="4" fill="currentColor"/>` +
  `<g fill="currentColor" font-size="12">${text(8, 16, 'Price')}${text(120, 58, 'Contango: futures above spot')}${text(48, 105, 'Spot price', bold)}${text(118, 172, 'Backwardation: futures below')}${text(X0 + 4, 204, 'Today', middle)}${text(END - 6, 204, 'Delivery', middle)}</g></svg>`;
