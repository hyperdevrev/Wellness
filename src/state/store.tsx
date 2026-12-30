import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { Leave, Role, StepId } from '@/data/types';

export interface AppState {
  signedIn: boolean;
  role: Role;
  done: Record<StepId, boolean>;
  /** Signature strokes as SVG paths. Empty with `typedName` when the name was used instead. */
  signature: string[];
  typedName: boolean;
  ppe: boolean[];
  busReminder: boolean;
  /** True after onboarding, when the sample data moves to the first Friday. */
  firstFriday: boolean;
  leave: Leave | null;
  read: Record<string, boolean>;
  reminded: Record<string, boolean>;
}

const START: AppState = {
  signedIn: false,
  role: 'employee',
  done: { offer: false, stay: false, bus: false, area: false, induction: false },
  signature: [],
  typedName: false,
  ppe: [false, false, false, false, false],
  busReminder: true,
  firstFriday: false,
  leave: null,
  read: {},
  reminded: {},
};

const KEY = 'exone1.state.v1';
type Patch = Partial<AppState> | ((s: AppState) => Partial<AppState>);
interface Store { s: AppState; ready: boolean; set: (p: Patch) => void; finish: (id: StepId, value?: boolean) => void; reset: () => void }

const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [s, setS] = useState(START);
  const [ready, setReady] = useState(false);
  const loaded = useRef(false);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => raw && setS({ ...START, ...JSON.parse(raw) }))
      .catch(() => {})
      .finally(() => {
        loaded.current = true;
        setReady(true);
      });
  }, []);
  useEffect(() => {
    if (loaded.current) AsyncStorage.setItem(KEY, JSON.stringify(s)).catch(() => {});
  }, [s]);

  const set = useCallback((p: Patch) => setS((old) => ({ ...old, ...(typeof p === 'function' ? p(old) : p) })), []);
  const finish = useCallback((id: StepId, value = true) => setS((old) => ({ ...old, done: { ...old.done, [id]: value } })), []);
  const reset = useCallback(() => setS(START), []);
  const value = useMemo(() => ({ s, ready, set, finish, reset }), [s, ready, set, finish, reset]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useStore must be used inside StoreProvider');
  return v;
}
