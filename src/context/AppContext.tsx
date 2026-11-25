import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { hydrateCatalog, getCatalogRevision } from '@/data/catalog';
import { listOffers, listProducts } from '@/services/firestore';

interface AppState {
  ready: boolean;
  loading: boolean;
  error: string | null;
  revision: number;
  source: 'firestore' | 'seed';
  refresh: () => Promise<void>;
}

const AppContext = createContext<AppState | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [revision, setRevision] = useState(getCatalogRevision());
  const [source, setSource] = useState<'firestore' | 'seed'>('seed');

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const [products, offers] = await Promise.all([listProducts(), listOffers()]);

      if (products.length > 0 && offers.length > 0) {
        const nextRevision = hydrateCatalog(products, offers);
        setRevision(nextRevision);
        setSource('firestore');
      } else {
        setSource('seed');
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'No se pudo cargar Firestore';
      setError(message);
      setSource('seed');
    } finally {
      setReady(true);
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const value = useMemo(
    () => ({ ready, loading, error, revision, source, refresh }),
    [ready, loading, error, revision, source, refresh]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
