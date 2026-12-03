import { createContext, useContext, useState, type ReactNode } from 'react';

export type SheetKind = 'tpl' | 'chars' | null;
interface Ui { sheet: SheetKind; setSheet: (s: SheetKind) => void }
const Ctx = createContext<Ui | null>(null);

export function UiProvider({ children }: { children: ReactNode }) {
  const [sheet, setSheet] = useState<SheetKind>(null);
  return <Ctx.Provider value={{ sheet, setSheet }}>{children}</Ctx.Provider>;
}
export function useUi(): Ui {
  const u = useContext(Ctx);
  if (!u) throw new Error('UiProvider missing');
  return u;
}
