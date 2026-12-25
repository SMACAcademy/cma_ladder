/** R13: a two-way quotation on a line of prices, seen from the bank and from the customer. */
const text = (x: number, y: number, words: string, extra = '') => `<text x="${x}" y="${y}" text-anchor="middle"${extra}>${words}</text>`;
const line = (x1: number, y1: number, x2: number, y2: number, w = 1.5, extra = '') => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke-width="${w}"${extra}/>`;
const bold = ' font-weight="700"';
const [BID, ASK, Y] = [95, 265, 108];

export const twoSides =
  '<svg viewBox="0 0 360 200" role="img" xmlns="http://www.w3.org/2000/svg">' +
  `<g stroke="currentColor" fill="none">${line(20, Y, 340, Y)}${line(340, Y, 331, Y - 5)}${line(340, Y, 331, Y + 5)}${line(BID, Y - 9, BID, Y + 9, 3)}${line(ASK, Y - 9, ASK, Y + 9, 3)}${line(BID, 74, ASK, 74, 1, ' stroke-opacity="0.7"')}${line(BID, 69, BID, 79, 1, ' stroke-opacity="0.7"')}${line(ASK, 69, ASK, 79, 1, ' stroke-opacity="0.7"')}</g>` +
  `<g fill="currentColor" font-size="12">${text(180, 20, 'Rupees for one US dollar', bold)}${text(BID, 48, 'Bank buys')}${text(ASK, 48, 'Bank sells')}${text(180, 64, 'Spread 0.25')}${text(BID, 138, 'Bid 92.30', bold)}${text(ASK, 138, 'Ask 92.55', bold)}${text(BID, 162, 'You sell dollars:')}${text(BID, 180, 'you get 92.30')}${text(ASK, 162, 'You buy dollars:')}${text(ASK, 180, 'you pay 92.55')}</g></svg>`;
