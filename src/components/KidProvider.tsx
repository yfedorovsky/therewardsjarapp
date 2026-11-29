import { type ReactNode, useCallback, useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, getBalances } from '@/lib/db';
import { HOUSEHOLD_ID } from '@/lib/constants';
import { readSetting, writeSetting } from '@/lib/storage';
import { KidContext, type KidContextValue } from '@/hooks/useKids';

const SELECTED_KID_KEY = 'selectedKidId';

interface KidProviderProps {
  children: ReactNode;
  /** Rendered until the first read from the database completes. */
  fallback: ReactNode;
}

export default function KidProvider({ children, fallback }: KidProviderProps) {
  const [preferredKidId, setPreferredKidId] = useState(() => readSetting(SELECTED_KID_KEY));

  // Live queries: both re-run automatically whenever the underlying tables change.
  const kids = useLiveQuery(
    () => db.kids.where('householdId').equals(HOUSEHOLD_ID).sortBy('order'),
    [],
  );
  const balances = useLiveQuery(getBalances, []);

  const selectKid = useCallback((id: string) => {
    setPreferredKidId(id);
    writeSetting(SELECTED_KID_KEY, id);
  }, []);

  const value = useMemo<KidContextValue | null>(() => {
    if (!kids || !balances) return null;
    // Falls back to the first kid if the remembered one was deleted.
    const selectedKid = kids.find((k) => k.id === preferredKidId) ?? kids[0] ?? null;
    return {
      kids,
      selectedKid,
      selectKid,
      balances,
      balance: selectedKid ? (balances[selectedKid.id] ?? 0) : 0,
    };
  }, [kids, balances, preferredKidId, selectKid]);

  if (!value) return fallback;
  return <KidContext.Provider value={value}>{children}</KidContext.Provider>;
}
