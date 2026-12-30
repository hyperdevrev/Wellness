/**
 * The only place where the app talks to other systems.
 * Today every call returns sample data. To connect a real system, replace the body of one function;
 * the screens do not change.
 */
import type { Leave, LeaveStatus } from '@/data/types';

const wait = (ms = 450) => new Promise<void>((r) => setTimeout(r, ms));

export const api = {
  /** Later: company sign-in (SSO). Never send or store the password anywhere else. */
  async signIn(staffId: string, secret: string): Promise<{ ok: boolean; error?: string }> {
    await wait(600);
    if (!/^\d{4,}$/.test(staffId)) return { ok: false, error: 'Enter your staff ID, numbers only.' };
    if (!secret) return { ok: false, error: 'Enter your password to continue.' };
    return { ok: true };
  },
  /** Later: e-sign service, such as DocuSign through Liferay. */
  async signOffer(): Promise<void> {
    await wait();
  },
  /** Later: attendance system. Minutes completed for each day, and today's in-time in minutes. */
  async week() {
    return { days: [['Mon', 590], ['Tue', 605], ['Wed', 585], ['Thu', 590]] as [string, number][], inTime: 8 * 60 + 45 };
  },
  /** Later: Liferay object API, which also starts the approval workflow. */
  async submitLeave(l: Omit<Leave, 'status'>): Promise<Leave> {
    await wait();
    return { ...l, status: 'With manager' };
  },
  /** Later: Liferay approval workflow, then the HR system. */
  async decideLeave(l: Leave, status: LeaveStatus, note?: string): Promise<Leave> {
    await wait();
    return { ...l, status, note };
  },
  /** Later: attendance, compliance and certification systems. */
  team: { total: 42, present: 36, home: 3, leave: 3, compliancePending: 7, certificatesPending: 5 },
};
