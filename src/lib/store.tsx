import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { loadAll, saveAll } from './db';
import { clone, emptyData, migrate, type AppData } from './state';

const KEY = 'dh-combat-helper.v1';

interface Store {
  data: AppData;
  toast: string | null;
  purge: boolean;
  /** False when IndexedDB is unavailable: data lives in memory only. */
  storageOk: boolean;
  /** Clone data, run `fn`, persist; a returned string becomes a toast. */
  mutate: (fn: (d: AppData) => string | null | void) => void;
  replace: (d: AppData) => void;
  showToast: (t: string) => void;
  firePurge: () => void;
}

const Ctx = createContext<Store | null>(null);

/** One-time move of the Phase 1 localStorage blob into IndexedDB. */
function legacyLocal(): AppData | null {
  try { const raw = window.localStorage.getItem(KEY); return raw ? migrate(JSON.parse(raw)) : null; }
  catch { return null; }
}
async function load(): Promise<{ data: AppData; ok: boolean }> {
  try {
    const stored = await Promise.race([loadAll(), new Promise<never>((_, rej) => window.setTimeout(() => rej(new Error('timeout')), 4000))]);
    if (stored) return { data: stored, ok: true };
    const legacy = legacyLocal();
    if (legacy) { await saveAll(legacy); try { window.localStorage.removeItem(KEY); } catch { /* ignore */ } return { data: legacy, ok: true }; }
    return { data: emptyData(), ok: true };
  } catch { return { data: legacyLocal() ?? emptyData(), ok: false }; }
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [boot, setBoot] = useState<{ data: AppData; ok: boolean } | null>(null);
  useEffect(() => {
    let live = true;
    load().then((r) => { if (live) setBoot(r); });
    return () => { live = false; };
  }, []);
  if (!boot) return null;
  return <Inner init={boot.data} initOk={boot.ok}>{children}</Inner>;
}

function Inner({ init, initOk, children }: { init: AppData; initOk: boolean; children: ReactNode }) {
  const [data, setData] = useState<AppData>(init);
  const [storageOk, setStorageOk] = useState(initOk);
  const [toast, setToast] = useState<string | null>(null);
  const [purge, setPurge] = useState(false);
  const dataRef = useRef<AppData>(init);
  const writing = useRef<Promise<void>>(Promise.resolve());
  const tt = useRef<number>(0);
  const pt = useRef<number>(0);
  // Another tab/PWA window may have saved meanwhile: reload from DB when this one regains focus.
  useEffect(() => {
    const onVis = () => {
      if (document.visibilityState !== 'visible') return;
      writing.current = writing.current.then(async () => {
        const fresh = await loadAll();
        if (fresh) { dataRef.current = fresh; setData(fresh); }
      }).catch(() => undefined);
    };
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);
  const persist = useCallback((d: AppData) => {
    writing.current = writing.current.then(() => saveAll(d)).catch(() => setStorageOk(false));
  }, []);

  const showToast = useCallback((t: string) => {
    window.clearTimeout(tt.current); setToast(t);
    tt.current = window.setTimeout(() => setToast(null), 2400);
  }, []);
  const replace = useCallback((d: AppData) => { dataRef.current = d; setData(d); persist(d); }, [persist]);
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

  const value = useMemo(() => ({ data, toast, purge, storageOk, mutate, replace, showToast, firePurge }), [data, toast, purge, storageOk, mutate, replace, showToast, firePurge]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore(): Store {
  const s = useContext(Ctx);
  if (!s) throw new Error('StoreProvider missing');
  return s;
}

export function buzz(ms = 8): void { try { if (navigator.vibrate) navigator.vibrate(ms); } catch { /* no haptics */ } }
