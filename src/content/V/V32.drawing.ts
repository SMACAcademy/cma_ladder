/** V32: the security market line with the two shares of the lesson, one above it and one below. */
const [LEFT, BASE] = [50, 220];
/** The line of the lesson: 6% without risk, 14% for the market. */
export const LINE = { free: 6, market: 14 };
export const SPOTS = { hot: { beta: 1.75, ret: 17 }, calm: { beta: 0.5, ret: 11 } } as const;
const x = (beta: number) => LEFT + 95 * beta;
const y = (ret: number) => BASE - 8 * ret;
const need = (beta: number) => LINE.free + beta * (LINE.market - LINE.free);
const text = (px: number, py: number, words: string, extra = '') => `<text x="${px}" y="${py}"${extra}>${words}</text>`;
const [middle, end, bold] = [' text-anchor="middle"', ' text-anchor="end"', ' font-weight="700"'];
const spot = (p: { beta: number; ret: number }) => `<circle cx="${x(p.beta)}" cy="${y(p.ret)}" r="4.5" fill="currentColor"/>`;
const drop = (p: { beta: number; ret: number }) => `M${x(p.beta)} ${y(p.ret)}V${y(need(p.beta))}`;

export const marketLine =
  '<svg viewBox="0 0 360 256" role="img" xmlns="http://www.w3.org/2000/svg">' +
  `<g fill="none" stroke="currentColor"><path d="M${LEFT} 34V${BASE}H252" stroke-width="1.5"/><path d="M${LEFT} ${y(14)}H${x(1)}V${BASE}" stroke-width="1" stroke-dasharray="3 4" stroke-opacity="0.45"/><path d="M${x(0)} ${y(need(0))}L${x(2)} ${y(need(2))}" stroke-width="2"/><path d="${drop(SPOTS.hot)}${drop(SPOTS.calm)}" stroke-width="1.5"/></g>` +
  `${spot({ beta: 1, ret: 14 })}${spot(SPOTS.hot)}${spot(SPOTS.calm)}` +
  `<g fill="currentColor" font-size="12">${text(8, 22, 'Expected return')}${text(44, y(14) + 4, '14%', end)}${text(44, y(6) + 4, '6%', end)}${text(x(0), 238, '0', middle)}${text(x(1), 238, '1', middle)}${text(x(2), 238, '2', middle)}${text(260, 224, 'Beta')}${text(247, 38, 'Security market', bold)}${text(247, 53, 'line', bold)}${text(154, 125, 'Market')}${text(57, 80, 'Namak Foods:')}${text(57, 96, '1 point above')}${text(228, 100, 'Toofan Cycles:')}${text(228, 116, '3 points below')}</g></svg>`;
