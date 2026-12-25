/** Shared by the written questions of V21 and V22: rates in basis points, prices in paise, and factors printed in the question. */
import { formatRupees } from '@/engine/math/money';
import { roundTo, toDecimals } from '@/engine/math/round';
import type { Checkpoint, DeskSheet } from '../types';
import { plainCheck } from './V01.kit';
import { num } from './kit';

export const BP = 'One basis point is 0.01%, so 8.25% is 825 basis points.';
/** 8.2517 becomes 825. */
export const points = (rate: number): number => roundTo(rate * 100, 0);
/** '8.25%, or **825** basis points', for 8.2517. */
export const inPoints = (rate: number): string => `${toDecimals(points(rate) / 100, 2)}%, or **${num(points(rate))}** basis points`;
export const pc = (rate: number, dp = 2): string => `${toDecimals(rate, dp)}%`;
/** The box takes whole basis points, so the label shows how a rate is typed. */
export const rateCheck = (id: string, label: string, rate: number, look: string, fromOwn?: Checkpoint['fromOwn'], tolerance = 2): Checkpoint =>
  plainCheck(id, `${label}, in basis points (1.25% is 125)`, points(rate), look, fromOwn, tolerance);
export const paise = (x: number): string => formatRupees(x, { paise: true });
export const cents = (x: number): number => roundTo(x, 2);

/** The printed factor of a rate ('10%') under a heading that starts with these words. */
export function factorOf(s: DeskSheet, rate: number, head: string, table = 0): number {
  const t = s.prompt.tables?.[table];
  return Number(t?.rows.find((r) => r[0] === `${rate}%`)?.[t.head.findIndex((h) => h === head)]);
}
