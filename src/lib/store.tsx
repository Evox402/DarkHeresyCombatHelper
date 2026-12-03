import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { clone, emptyData, migrate, type AppData } from './state';

const KEY = 'dh-combat-helper.v1';

interface Store {
  data: AppData;
  toast: string | null;
  purge: boolean;
  /** Clone data, run `fn`, persist; a returned string becomes a toast. */
  mutate: (fn: (d: AppData) => string | null | void) => void;
  replace: (d: AppData) => void;
  showToast: (t: string) => void;
  firePurge: () => void;
}

const Ctx = createContext<Store | null>(null);

function load(): AppData {
  try { const raw = window.localStorage.getItem(KEY); return raw ? migrate(JSON.parse(raw)) : emptyData(); }
  catch { return emptyData(); }
}
function persist(d: AppData): void {
  try { window.localStorage.setItem(KEY, JSON.stringify(d)); } catch { /* storage unavailable: keep in memory */ }
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<AppData>(load);
  const [toast, setToast] = useState<string | null>(null);
  const [purge, setPurge] = useState(false);
  const dataRef = useRef(data);
  const tt = useRef<number>(0);
  const pt = useRef<number>(0);
  useEffect(() => { dataRef.current = data; }, [data]);

  const showToast = useCallback((t: string) => {
    window.clearTimeout(tt.current); setToast(t);
    tt.current = window.setTimeout(() => setToast(null), 2400);
  }, []);
  const replace = useCallback((d: AppData) => { dataRef.current = d; setData(d); persist(d); }, []);
  const mutate = useCallback((fn: (d: AppData) => string | null | void) => {
    const d = clone(dataRef.current);
    const msg = fn(d);
    replace(d);
    if (msg) showToast(msg);
  }, [replace, showToast]);
  const firePurge = useCallback(() => {
    setPurge(true); window.clearTimeout(pt.current);
    pt.current = window.setTimeout(() => setPurge(false), 520);
  }, []);

  const value = useMemo(() => ({ data, toast, purge, mutate, replace, showToast, firePurge }), [data, toast, purge, mutate, replace, showToast, firePurge]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore(): Store {
  const s = useContext(Ctx);
  if (!s) throw new Error('StoreProvider missing');
  return s;
}

export function buzz(ms = 8): void { try { if (navigator.vibrate) navigator.vibrate(ms); } catch { /* no haptics */ } }
