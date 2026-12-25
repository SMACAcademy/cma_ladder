/** Pieces of the written questions of R12: firms, and sums in ₹ lakh. A million dollars at ₹ 90 is ₹ 900 lakh. */
import { toDecimals } from '@/engine/math/round';
import type { Checkpoint } from '../types';
import { plainCheck } from '../P11/finance.kit';
import { inr, num } from './kit';

export const FIRMS = [
  { name: 'Malaprabha Steels', plan: 'a rolling mill' }, { name: 'Tapti Textiles', plan: 'a dyeing works' }, { name: 'Bhadra Bearings', plan: 'a second works' }, { name: 'Koyna Chemicals', plan: 'a chlorine plant' },
  { name: 'Ajanta Tiles', plan: 'three kilns' }, { name: 'Kaveri Cables', plan: 'an extrusion line' }, { name: 'Nilgiri Foods', plan: 'a freezing plant' }, { name: 'Suryamukhi Solar', plan: 'a cell factory' },
] as const;
export const lakh = (x: number): string => `${inr(x)} lakh`;
export const two = (x: number): string => toDecimals(x, 2);
/** 9.25% is 925 hundredths of a per cent: figures to be typed are whole numbers. */
export const hundredths = (pct: number): number => Math.round(pct * 100 + 1e-7);
export const rateCheck = (id: string, label: string, pct: number, look: string, tolerance: number, fromOwn?: Checkpoint['fromOwn']): Checkpoint =>
  plainCheck(id, `${label}, in hundredths of a per cent (1.25% is 125)`, hundredths(pct), look, fromOwn, tolerance);
/** The rate as it is written, and as it is typed. */
export const typed = (pct: number): string => `**${two(pct)}%** (typed as ${num(hundredths(pct))})`;
