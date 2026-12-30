/**
 * Personalization rules. In the POC these run in the app with sample data.
 * Later, move them to a shared service so the app and the desktop website get the same answer.
 */
import type { StepId } from './types';

export const STEPS: StepId[] = ['offer', 'stay', 'bus', 'area', 'induction'];

export function nextStep(done: Record<StepId, boolean>): StepId | null {
  return STEPS.find((s) => !done[s]) ?? null;
}

/** Hours each employee completes in a week, and the Friday limit for the nudge. */
export const WEEK = { targetMinutes: 49 * 60, fridayLimitMinutes: 9 * 60 };

export function minutesLeft(completed: number) {
  return Math.max(0, WEEK.targetMinutes - completed);
}
/** Nudge only when more than the limit is left. Exactly 9 hours does not trigger it. */
export function needsFridayNudge(completed: number) {
  return minutesLeft(completed) > WEEK.fridayLimitMinutes;
}

export function duration(min: number) {
  const h = Math.floor(min / 60);
  const m = min % 60;
  return m ? `${h} h ${m} min` : `${h} h`;
}
export function clock(min: number) {
  const h = Math.floor(min / 60);
  return `${h % 12 || 12}:${String(min % 60).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
}
