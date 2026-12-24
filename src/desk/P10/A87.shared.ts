/** Shared by the written questions of A87: a checkpoint for a sum per share. */
import type { Checkpoint } from '../types';

/** A sum per share in rupees. It is small, so little rounding is allowed. */
export const perShare = (id: string, label: string, value: number, look: string, fromOwn?: Checkpoint['fromOwn']): Checkpoint => ({
  id, label, unit: 'rupees', value, tolerance: 0.05, look, ...(fromOwn ? { fromOwn } : {}),
});
