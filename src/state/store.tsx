import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { runLive, runSample, type Check, type LiveConfig, type RunResult } from '@/api/client';
import { SAMPLE_LIST_QUERY } from '@/api/sample';
import type { Appt, CallLog, Report } from '@/api/types';

type Mode = 'sample' | 'live';
interface Saved { signedIn: boolean; staffId: string; mode: Mode; live: Omit<LiveConfig, 'password'>; appts: Appt[] }
interface State extends Saved {
  ready: boolean; password: string; running: boolean; reports: Report[]; log: CallLog[]; checks: Check[]; error: string; ranAt: Date | null;
}
interface Store {
  s: State;
  signIn: (staffId: string) => void; signOut: () => void;
  setMode: (m: Mode) => void; setLive: (p: Partial<LiveConfig>) => void; run: () => Promise<RunResult>;
  report: (id: string) => Report | undefined;
  book: (a: Omit<Appt, 'id' | 'status'>) => Appt; cancel: (id: string) => void;
}

const KEY = 'msil.wellness.v1';
/** Employee shown in the pilot. Name and code are the sample used in the Employee Wellness journey map. */
export const EMPLOYEE = { name: 'Arun Sharma', first: 'Arun', code: 'MSIL-48217', relation: 'Self' };

const START: Saved = {
  signedIn: false, staffId: '', mode: 'sample', appts: [],
  live: { baseUrl: '', userName: '', registrationNo: SAMPLE_LIST_QUERY.registrationNo, fromDate: '', toDate: '', encounterType: SAMPLE_LIST_QUERY.encounterType, encounterId: SAMPLE_LIST_QUERY.encounterId },
};
const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [s, setS] = useState<State>({ ...START, ready: false, password: '', running: false, reports: [], log: [], checks: [], error: '', ranAt: null });
  const loaded = useRef(false);

  const apply = useCallback((r: RunResult) => setS((x) => ({ ...x, running: false, reports: r.ok ? r.reports : x.reports, log: r.log, checks: r.ok ? r.checks : x.checks, error: r.error ?? '', ranAt: new Date() })), []);
  const latest = useRef(s);
  useEffect(() => { latest.current = s; }, [s]);

  const run = useCallback(async (): Promise<RunResult> => {
    const o = latest.current;
    const cfg: LiveConfig = { ...o.live, password: o.password };
    setS((x) => ({ ...x, running: true, error: '', log: [] }));
    const r = o.mode === 'live' ? await runLive(cfg, (log) => setS((x) => ({ ...x, log }))) : await runSample();
    apply(r);
    return r;
  }, [apply]);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((v) => {
        const p = v ? (JSON.parse(v) as Partial<Saved>) : {};
        setS((o) => ({ ...o, ...p, live: { ...o.live, ...(p.live ?? {}) }, ready: true }));
        // Open on report screens straight away when signed in with sample data.
        if (p.signedIn && (p.mode ?? 'sample') === 'sample') runSample().then(apply);
      })
      .catch(() => setS((o) => ({ ...o, ready: true })))
      .finally(() => { loaded.current = true; });
  }, [apply]);
  useEffect(() => {
    if (!loaded.current) return;
    const keep: Saved = { signedIn: s.signedIn, staffId: s.staffId, mode: s.mode, live: s.live, appts: s.appts };
    AsyncStorage.setItem(KEY, JSON.stringify(keep)).catch(() => {});
  }, [s.signedIn, s.staffId, s.mode, s.live, s.appts]);

  const store = useMemo<Store>(() => ({
    s,
    signIn: (staffId) => { setS((o) => ({ ...o, signedIn: true, staffId })); if (s.mode === 'sample') runSample().then(apply); },
    signOut: () => setS((o) => ({ ...o, signedIn: false, password: '', reports: [], log: [], checks: [] })),
    setMode: (mode) => setS((o) => ({ ...o, mode, error: '' })),
    setLive: (p) => setS((o) => { const { password, ...rest } = p; return { ...o, password: password ?? o.password, live: { ...o.live, ...rest } }; }),
    run,
    report: (id) => s.reports.find((r) => r.id === id),
    book: (a) => { const appt: Appt = { ...a, id: `A${Date.now()}`, status: 'booked' }; setS((o) => ({ ...o, appts: [appt, ...o.appts] })); return appt; },
    cancel: (id) => setS((o) => ({ ...o, appts: o.appts.map((x) => (x.id === id ? { ...x, status: 'cancelled' } : x)) })),
  }), [s, run, apply]);
  return <Ctx.Provider value={store}>{children}</Ctx.Provider>;
}
export function useStore() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useStore outside StoreProvider');
  return v;
}
