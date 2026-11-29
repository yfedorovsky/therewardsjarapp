import { createContext, useContext } from 'react';
import type { Kid } from '@/lib/types';

export interface KidContextValue {
  kids: Kid[];
  /** The kid the app is currently focused on. Null only when there are no kids. */
  selectedKid: Kid | null;
  selectKid: (id: string) => void;
  /** Star balance per kid id. Kids with no history yet are absent — read with `?? 0`. */
  balances: Record<string, number>;
  /** The selected kid's balance. */
  balance: number;
}

export const KidContext = createContext<KidContextValue | null>(null);

export function useKids(): KidContextValue {
  const ctx = useContext(KidContext);
  if (!ctx) throw new Error('useKids must be used within KidProvider');
  return ctx;
}
