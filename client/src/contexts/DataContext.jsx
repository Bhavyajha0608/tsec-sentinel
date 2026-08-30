import React, { createContext, useContext, useState, useEffect } from 'react';

const DataContext = createContext();

export function DataProvider({ children }) {
  const [refreshKey, setRefreshKey] = useState(0);

  const triggerDataRefresh = () => {
    setRefreshKey(prev => prev + 1);
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('sentinel_data_updated', { detail: { timestamp: Date.now() } }));
    }
  };

  useEffect(() => {
    const handleUpdate = () => {
      setRefreshKey(prev => prev + 1);
    };

    window.addEventListener('sentinel_data_updated', handleUpdate);
    return () => window.removeEventListener('sentinel_data_updated', handleUpdate);
  }, []);

  return (
    <DataContext.Provider value={{ refreshKey, triggerDataRefresh }}>
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  const context = useContext(DataContext);
  if (!context) {
    return { refreshKey: 0, triggerDataRefresh: () => {} };
  }
  return context;
}
