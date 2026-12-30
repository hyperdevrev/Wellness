export type Role = 'employee' | 'manager';
export type StepId = 'offer' | 'stay' | 'bus' | 'area' | 'induction';
export type LeaveStatus = 'With manager' | 'Approved' | 'Rejected';

export interface Leave {
  type: string;
  /** ISO dates, for example 2027-01-28 */
  from: string;
  to: string;
  reason: string;
  status: LeaveStatus;
  /** True when the manager changed the dates. */
  changed?: boolean;
  note?: string;
}
