/** R03: goods and sold futures against the price at the end. Together they make an almost level line. */
const [X0, X1, ZERO] = [46, 300, 108];
const text = (px: number, py: number, words: string, extra = '') => `<text x="${px}" y="${py}"${extra}>${words}</text>`;
const [middle, bold] = [' text-anchor="middle"', ' font-weight="700"'];

export const goodsAndFutures =
  '<svg viewBox="0 0 360 230" role="img" xmlns="http://www.w3.org/2000/svg">' +
  `<g fill="none" stroke="currentColor"><path d="M${X0} 26V196H346" stroke-width="1.5"/><path d="M${X0} ${ZERO}H346" stroke-width="1" stroke-dasharray="3 4" stroke-opacity="0.45"/><path d="M${X0} 180L${X1} 36" stroke-width="2"/><path d="M${X0} 28L${X1} 172" stroke-width="2" stroke-dasharray="7 4"/><path d="M${X0} 100H${X1}" stroke-width="3"/></g>` +
  `<g fill="currentColor" font-size="12">${text(8, 16, 'Gain')}${text(8, 214, 'Loss')}${text(206, 30, 'Goods')}${text(196, 184, 'Futures sold')}${text(X0 + 6, 92, 'Both', bold)}${text(210, 216, 'Price at the end', middle)}</g></svg>`;
